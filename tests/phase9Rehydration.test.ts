import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomManager } from '../server/roomManager.ts';
import {
  hashSessionToken,
  type PersistedRoomSnapshot,
  type RoomRepository,
} from '../server/persistence/roomRepository.ts';

function createInMemoryRepo(nowRef: { value: number }): {
  repo: RoomRepository;
  store: Map<string, PersistedRoomSnapshot>;
} {
  const store = new Map<string, PersistedRoomSnapshot>();
  const repo: RoomRepository = {
    async saveSnapshot(snapshot) {
      const existing = store.get(snapshot.roomCode);
      if (existing && existing.version > snapshot.version) return;
      store.set(snapshot.roomCode, structuredClone(snapshot));
    },
    async loadSnapshot(roomCode, now = new Date(nowRef.value)) {
      const snap = store.get(roomCode);
      if (!snap) return null;
      if (
        snap.phase !== 'LOBBY' &&
        snap.phase !== 'PLAYING' &&
        snap.phase !== 'TIEBREAKER'
      ) {
        return null;
      }
      if (snap.expiresAt.getTime() <= now.getTime()) return null;
      return structuredClone(snap);
    },
    async loadActiveSnapshots(now = new Date(nowRef.value)) {
      const out: PersistedRoomSnapshot[] = [];
      for (const snap of store.values()) {
        if (
          (snap.phase === 'LOBBY' || snap.phase === 'PLAYING' || snap.phase === 'TIEBREAKER') &&
          snap.expiresAt.getTime() > now.getTime()
        ) {
          out.push(structuredClone(snap));
        }
      }
      return out;
    },
    async markExpired(roomCode) {
      const snap = store.get(roomCode);
      if (snap) snap.phase = 'EXPIRED';
    },
    async deleteExpiredBefore(now) {
      let deleted = 0;
      for (const [k, v] of store) {
        if (v.expiresAt.getTime() <= now.getTime()) {
          store.delete(k);
          deleted += 1;
        }
      }
      return deleted;
    },
  };
  return { repo, store };
}

test('Phase 9A: save snapshot, rehydrate after restart, verify valid & invalid session tokens strictly against SHA-256 hash', async () => {
  const nowRef = { value: 1_000_000 };
  const { repo, store } = createInMemoryRepo(nowRef);

  const rm1 = new RoomManager(undefined, undefined, {
    roomRepository: repo,
    now: () => nowRef.value,
  });

  const host = await rm1.createRoom({
    nickname: 'Alice',
    avatarId: 'explorer',
    edition: 'classic',
    verifiedFirebaseUid: 'uid_alice',
  });
  const guest = await rm1.joinRoom({
    roomCode: host.state.roomCode,
    nickname: 'Bob',
    avatarId: 'inventor',
    verifiedFirebaseUid: null,
  });
  await rm1.setReady(host.state.roomCode, guest.credentials.playerId, true);
  await rm1.startGame(host.state.roomCode, host.credentials.playerId, 's1');

  // Allow microtask persistSnapshotAsync to flush
  await Promise.resolve();
  const snap = store.get(host.state.roomCode);
  assert.ok(snap);
  // Zero plaintext session tokens stored in snapshot
  const serialized = JSON.stringify(snap);
  assert.equal(serialized.includes(host.credentials.sessionToken), false);
  assert.equal(serialized.includes(hashSessionToken(host.credentials.sessionToken)), true);

  // Simulate process restart with brand-new empty RoomManager
  const rm2 = new RoomManager(undefined, undefined, {
    roomRepository: repo,
    now: () => nowRef.value,
  });
  assert.equal(rm2.getRoomCount(), 0);

  // Rehydrate via verifySessionWithRehydration
  const verified = await rm2.verifySessionWithRehydration(
    host.state.roomCode,
    host.credentials.playerId,
    host.credentials.sessionToken
  );
  assert.equal(rm2.getRoomCount(), 1);
  assert.equal(verified.state.phase, 'PLAYING');
  assert.equal(verified.state.players.length, 2);
  // Public state never exposes firebaseUid
  assert.equal(JSON.stringify(verified.state).includes('firebaseUid'), false);
  assert.equal(JSON.stringify(verified.state).includes('uid_alice'), false);
  // All players start disconnected after restart until WS reconnects
  assert.equal(verified.state.players.every((p) => p.connected === false), true);

  // Wrong session token rejected strictly
  await assert.rejects(
    () =>
      rm2.verifySessionWithRehydration(
        host.state.roomCode,
        host.credentials.playerId,
        '0'.repeat(48)
      ),
    /Token de sesión inválido/
  );
});

test('Phase 9A: rehydrateAllActiveRooms restores multiple rooms, skips expired/finished/corrupt, never duplicates or overwrites active rooms', async () => {
  const nowRef = { value: 2_000_000 };
  const { repo, store } = createInMemoryRepo(nowRef);

  const rm1 = new RoomManager(undefined, undefined, {
    roomRepository: repo,
    lobbyTtlMs: 10_000,
    now: () => nowRef.value,
  });
  const rA = await rm1.createRoom({ nickname: 'Alpha', avatarId: 'explorer', edition: 'classic' });
  const rB = await rm1.createRoom({ nickname: 'Beta', avatarId: 'artist', edition: 'manga' });
  await Promise.resolve();

  // Add an expired snapshot
  const expSnap = structuredClone(store.get(rA.state.roomCode)!);
  expSnap.roomCode = 'EXP999';
  expSnap.expiresAt = new Date(nowRef.value - 1000);
  store.set('EXP999', expSnap);

  // Add a FINISHED snapshot (must NOT be restored)
  const finSnap = structuredClone(store.get(rA.state.roomCode)!);
  finSnap.roomCode = 'FIN999';
  finSnap.phase = 'FINISHED';
  store.set('FIN999', finSnap);

  // Add a corrupt snapshot (invalid card id)
  const badSnap = structuredClone(store.get(rA.state.roomCode)!);
  badSnap.roomCode = 'BAD999';
  (badSnap.stateJson as Record<string, unknown>).timelineIds = ['nonexistent_card_xyz'];
  store.set('BAD999', badSnap);

  const rm2 = new RoomManager(undefined, undefined, {
    roomRepository: repo,
    lobbyTtlMs: 10_000,
    now: () => nowRef.value,
  });

  // Pre-populate rA in memory with a newer nickname to ensure rehydration NEVER overwrites active room
  const restoredFirst = await rm2.rehydrateRoom(rA.state.roomCode);
  assert.equal(restoredFirst, true);
  await rm2.setReady(rA.state.roomCode, rA.credentials.playerId, false);
  const vBefore = rm2.getPublicState(rA.state.roomCode)!.version;

  // Duplicate rehydrate call returns false and leaves room untouched
  assert.equal(await rm2.rehydrateRoom(rA.state.roomCode), false);
  assert.equal(rm2.getPublicState(rA.state.roomCode)!.version, vBefore);

  // rehydrateAllActiveRooms restores only rB (skips active rA, expired EXP999, finished FIN999, corrupt BAD999)
  const count = await rm2.rehydrateAllActiveRooms();
  assert.equal(count, 1);
  assert.equal(rm2.getRoomCount(), 2);
  assert.equal(rm2.getPublicState(rB.state.roomCode)?.edition, 'manga');
  assert.equal(rm2.getPublicState('EXP999'), null);
  assert.equal(rm2.getPublicState('FIN999'), null);
  assert.equal(rm2.getPublicState('BAD999'), null);
});
