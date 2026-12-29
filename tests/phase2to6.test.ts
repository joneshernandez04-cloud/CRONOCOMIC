import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import { createGameServer } from '../server.ts';
import { RoomManager } from '../server/roomManager.ts';
import { NeonStatsStore } from '../server/persistence/neonStatsStore.ts';
import type { SqlPool } from '../server/persistence/neonDb.ts';
import { hashSessionToken } from '../server/persistence/roomRepository.ts';
import { sha256CanonicalTextString } from './helpers/canonicalHash.ts';

function startTestServer(
  options: Parameters<typeof createGameServer>[1] = {},
  roomManager?: RoomManager
) {
  const created = createGameServer(roomManager, options);
  return new Promise<{ baseUrl: string; close: () => Promise<void> }>((resolve) => {
    created.server.listen(0, '127.0.0.1', () => {
      const addr = created.server.address() as AddressInfo;
      resolve({
        baseUrl: `http://127.0.0.1:${addr.port}`,
        close: () =>
          new Promise<void>((done) => {
            created.wss.close(() => created.server.close(() => done()));
          }),
      });
    });
  });
}

test('Phase 2: NeonStatsStore records match transactionally with idempotency_key and supports profile/history reads', async () => {
  const executedSql: string[] = [];
  const insertedKeys = new Set<string>();

  const fakeClient = {
    async query(sql: string, params?: unknown[]) {
      const normalized = sql.replace(/\s+/g, ' ').trim();
      executedSql.push(normalized);
      if (normalized.startsWith('INSERT INTO matches')) {
        const key = String(params?.[1]);
        if (insertedKeys.has(key)) return { rowCount: 0, rows: [] };
        insertedKeys.add(key);
        return { rowCount: 1, rows: [{ id: params?.[0] }] };
      }
      return { rowCount: 1, rows: [] };
    },
    release() {},
  };

  const fakePool = {
    async connect() {
      return fakeClient;
    },
    async query(sql: string) {
      const normalized = sql.replace(/\s+/g, ' ').trim();
      if (normalized.includes('FROM users')) {
        return {
          rowCount: 1,
          rows: [
            {
              firebase_uid: 'uid_alice',
              nickname: 'Alice',
              avatar_id: 'explorer',
              games_played: 3,
              games_won: 2,
            },
          ],
        };
      }
      if (normalized.includes('INSERT INTO users')) {
        return {
          rowCount: 1,
          rows: [
            {
              firebase_uid: 'uid_alice',
              nickname: 'AliceNew',
              avatar_id: 'artist',
              games_played: 3,
              games_won: 2,
            },
          ],
        };
      }
      if (normalized.includes('FROM matches')) {
        return {
          rowCount: 1,
          rows: [
            {
              id: 'm1',
              room_code: 'ABC123',
              edition: 'classic',
              winner_nickname: 'Alice',
              player_count: 2,
              rounds_played: 4,
              timeline_count: 5,
              had_tiebreaker: false,
              finished_at: new Date('2026-12-29T12:00:00Z'),
            },
          ],
        };
      }
      return { rowCount: 1, rows: [] };
    },
    async end() {},
  } as unknown as SqlPool;

  const store = new NeonStatsStore(fakePool);
  const match = {
    matchId: 'm_ABC123_1_1',
    roomCode: 'ABC123',
    edition: 'classic' as const,
    winnerNickname: 'Alice',
    finishReason: 'NORMAL' as const,
    playerCount: 2,
    roundsPlayed: 4,
    timelineCount: 5,
    hadTiebreaker: false,
    participants: [
      { firebaseUid: 'uid_alice', nickname: 'Alice', avatarId: 'explorer' as const, won: true },
      { firebaseUid: null, nickname: 'Guest', avatarId: 'artist' as const, won: false },
    ],
  };

  const first = await store.recordFinishedMatch(match);
  assert.equal(first.recorded, true);
  assert.ok(executedSql.some((s) => s === 'BEGIN'));
  assert.ok(executedSql.some((s) => s === 'COMMIT'));

  // Replaying same matchId is idempotent (no duplicate stats)
  const second = await store.recordFinishedMatch(match);
  assert.equal(second.recorded, false);

  const profile = await store.getUserProfile('uid_alice');
  assert.equal(profile?.gamesWon, 2);

  const updated = await store.updateUserProfile('uid_alice', 'AliceNew', 'artist');
  assert.equal(updated.nickname, 'AliceNew');

  const history = await store.getRecentMatches('uid_alice', 5);
  assert.equal(history.length, 1);
  assert.equal(history[0].roomCode, 'ABC123');
});

test('Phase 2: /api/me/* requires valid Firebase Bearer token and rejects unauthenticated requests with 401', async () => {
  const fakePool = {
    async query() {
      return { rowCount: 1, rows: [] };
    },
    async connect() {
      return { query: async () => ({ rowCount: 1, rows: [] }), release() {} };
    },
    async end() {},
  } as unknown as SqlPool;

  const verifier = async (token: string) => {
    if (token === 'ok-token') return { uid: 'uid_ok', emailVerified: true };
    throw new Error('BAD');
  };

  const srv = await startTestServer({ dbPool: fakePool, tokenVerifier: verifier });
  try {
    const h = await fetch(`${srv.baseUrl}/api/health`);
    const hJson = await h.json();
    assert.equal(h.status, 200);
    assert.equal(hJson.db, 'ok');

    const unauth = await fetch(`${srv.baseUrl}/api/me/profile`);
    assert.equal(unauth.status, 401);

    const authOk = await fetch(`${srv.baseUrl}/api/me/profile`, {
      headers: { Authorization: 'Bearer ok-token' },
    });
    assert.equal(authOk.status, 200);

    // Client cannot inject gamesWon on PATCH /api/me/profile
    const cheatPatch = await fetch(`${srv.baseUrl}/api/me/profile`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ok-token',
      },
      body: JSON.stringify({ nickname: 'Alice', avatarId: 'explorer', gamesWon: 999 }),
    });
    assert.equal(cheatPatch.status, 400);
  } finally {
    await srv.close();
  }
});

test('Phase 3: RoomManager enforces MAX_ROOMS (HTTP 503), TTL expiration, and SHA-256 hashed session tokens in snapshots', async () => {
  let now = 1_000_000;
  const snapshots: Record<string, unknown>[] = [];
  const expiredCodes: string[] = [];

  const rm = new RoomManager(undefined, undefined, {
    maxRooms: 2,
    lobbyTtlMs: 5_000,
    now: () => now,
    roomRepository: {
      async saveSnapshot(snap) {
        snapshots.push(snap.stateJson);
      },
      async loadSnapshot() {
        return null;
      },
      async loadActiveSnapshots() {
        return [];
      },
      async markExpired(code) {
        expiredCodes.push(code);
      },
      async deleteExpiredBefore() {
        return expiredCodes.length;
      },
    },
  });

  const srv = await startTestServer({}, rm);
  try {
    const r1 = await fetch(`${srv.baseUrl}/api/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname: 'Host1', avatarId: 'explorer' }),
    });
    assert.equal(r1.status, 201);
    const r1Data = await r1.json();

    // Ensure sessionToken is NEVER stored plaintext in snapshot
    const serialized = JSON.stringify(snapshots[0]);
    assert.equal(serialized.includes(r1Data.credentials.sessionToken), false);
    assert.equal(serialized.includes(hashSessionToken(r1Data.credentials.sessionToken)), true);

    const r2 = await fetch(`${srv.baseUrl}/api/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname: 'Host2', avatarId: 'artist' }),
    });
    assert.equal(r2.status, 201);

    // 3rd room exceeds MAX_ROOMS -> 503 SERVER_CAPACITY
    const r3 = await fetch(`${srv.baseUrl}/api/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname: 'Host3', avatarId: 'inventor' }),
    });
    assert.equal(r3.status, 503);

    // Advance clock past lobby TTL -> rooms expire cleanly and capacity frees up
    now += 6_000;
    const expired = rm.cleanupExpiredRooms();
    assert.equal(expired.length, 2);
    assert.equal(rm.getRoomCount(), 0);
  } finally {
    await srv.close();
  }
});

test('Phase 4-6: render.yaml, CI workflow, migration SQL, and ComicCard lazy loading are present', () => {
  assert.ok(fs.existsSync(path.resolve('render.yaml')));
  assert.ok(fs.existsSync(path.resolve('.github/workflows/ci.yml')));
  assert.ok(fs.existsSync(path.resolve('db/migrations/0001_initial_schema.sql')));
  assert.ok(fs.existsSync(path.resolve('.gitattributes')));
  const comicCard = fs.readFileSync(path.resolve('src/components/ComicCard.tsx'), 'utf8');
  assert.match(comicCard, /eager=\{variant === 'hand'\}/);
});

test('Phase 7: canonical text SHA-256 produces identical hashes for LF and CRLF inputs and manifest declares 105/102', () => {
  const lf = 'line 1\nline 2\nline 3\n';
  const crlf = 'line 1\r\nline 2\r\nline 3\r\n';
  assert.equal(sha256CanonicalTextString(lf), sha256CanonicalTextString(crlf));

  const manifest = JSON.parse(fs.readFileSync(path.resolve('CRONOCOMIC_4.0_MANIFEST.json'), 'utf8'));
  assert.equal(manifest.summary.totalCards, 105);
  assert.equal(manifest.summary.jpgCount, 102);
  assert.equal(manifest.summary.svgCount, 3);
  assert.equal(manifest.summary.previousRelease72Summary.totalCards, 72);
});
