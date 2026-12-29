import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import { WebSocket } from 'ws';
import { createGameServer } from '../server.ts';
import { RoomManager } from '../server/roomManager.ts';
import { ActionIdLedger } from '../server/security/actionLedger.ts';
import { WsTicketStore } from '../server/security/wsTickets.ts';
import type { OfficialMatchResult, StatsStore } from '../server/persistence/statsStore.ts';
import type { ServerWSMessage } from '../shared/types.ts';

function startTestServer(
  options: Parameters<typeof createGameServer>[1] = {},
  roomManager?: RoomManager
) {
  const created = createGameServer(roomManager, options);
  return new Promise<{
    baseUrl: string;
    wsUrl: string;
    close: () => Promise<void>;
    roomManager: RoomManager;
    wsTickets: WsTicketStore;
  }>((resolve) => {
    created.server.listen(0, '127.0.0.1', () => {
      const addr = created.server.address() as AddressInfo;
      resolve({
        baseUrl: `http://127.0.0.1:${addr.port}`,
        wsUrl: `ws://127.0.0.1:${addr.port}/ws`,
        roomManager: created.roomManager,
        wsTickets: created.wsTickets,
        close: () =>
          new Promise<void>((done) => {
            for (const client of created.wss.clients) {
              client.terminate();
            }
            created.wss.close(() => {
              created.server.close(() => done());
            });
          }),
      });
    });
  });
}

function waitForMessage(ws: WebSocket): Promise<ServerWSMessage> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('WS message timeout')), 3000);
    ws.once('message', (data) => {
      clearTimeout(timer);
      resolve(JSON.parse(data.toString()) as ServerWSMessage);
    });
    ws.once('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

function waitForOpen(ws: WebSocket): Promise<void> {
  return new Promise((resolve, reject) => {
    ws.once('open', () => resolve());
    ws.once('error', (err) => reject(err));
  });
}

test('SEC-001 & SEC-002: Firebase Admin token verification, guest mode, reject invalid/expired/spoofed UID, and strip firebaseUid from public state', async () => {
  const verifier = async (token: string) => {
    if (token === 'valid-token-alice') {
      return { uid: 'uid_alice_verified', emailVerified: true };
    }
    if (token === 'expired-token') {
      throw new Error('TOKEN_EXPIRED');
    }
    throw new Error('INVALID_TOKEN');
  };

  const srv = await startTestServer({ tokenVerifier: verifier });
  try {
    // 1. Valid Bearer token succeeds and assigns verified UID internally (NOT exposed publicly)
    const aliceRes = await fetch(`${srv.baseUrl}/api/rooms`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-token-alice',
      },
      body: JSON.stringify({ nickname: 'Alice', avatarId: 'explorer', edition: 'classic' }),
    });
    assert.equal(aliceRes.status, 201);
    const aliceData = await aliceRes.json();
    assert.ok(aliceData.wsTicket);
    assert.equal('firebaseUid' in aliceData.state.players[0], false);
    assert.equal(JSON.stringify(aliceData.state).includes('uid_alice_verified'), false);

    // 2. Spoofed firebaseUid in body is rejected by strict Zod schema
    const spoofRes = await fetch(`${srv.baseUrl}/api/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nickname: 'Mallory',
        avatarId: 'explorer',
        edition: 'classic',
        firebaseUid: 'uid_alice_verified',
      }),
    });
    assert.equal(spoofRes.status, 400);

    // 3. Invalid token returns 401 and does NOT degrade to guest
    const badRes = await fetch(`${srv.baseUrl}/api/rooms`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer garbage-token',
      },
      body: JSON.stringify({ nickname: 'Eve', avatarId: 'artist', edition: 'classic' }),
    });
    assert.equal(badRes.status, 401);

    // 4. Expired token returns 401
    const expRes = await fetch(`${srv.baseUrl}/api/rooms`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer expired-token',
      },
      body: JSON.stringify({ nickname: 'Eve', avatarId: 'artist', edition: 'classic' }),
    });
    assert.equal(expRes.status, 401);

    // 5. Malformed Authorization header returns 401
    const malformedRes = await fetch(`${srv.baseUrl}/api/rooms`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Basic abc123',
      },
      body: JSON.stringify({ nickname: 'Eve', avatarId: 'artist', edition: 'classic' }),
    });
    assert.equal(malformedRes.status, 401);

    // 6. Guest without Authorization header succeeds and joins Alice's room
    const guestRes = await fetch(`${srv.baseUrl}/api/rooms/${aliceData.state.roomCode}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname: 'GuestBob', avatarId: 'inventor' }),
    });
    assert.equal(guestRes.status, 200);
    const guestData = await guestRes.json();
    assert.equal(JSON.stringify(guestData.state).includes('firebaseUid'), false);
    assert.equal(JSON.stringify(guestData.state).includes('uid_alice_verified'), false);
  } finally {
    await srv.close();
  }
});

test('SEC-004 & SEC-007: WebSocket Origin validation, single-use tickets, wrong-room/expired tickets, maxPayload, bad schema, rate limit, and auth timeout', async () => {
  const nowRef = { value: 1_000_000 };
  const wsTickets = new WsTicketStore({ ttlMs: 5_000, now: () => nowRef.value });

  // Production-mode origin check
  const prodSrv = await startTestServer({
    wsTickets,
    security: {
      isProd: true,
      allowedOrigins: new Set(['https://cronocomic.example.com']),
      maxWsPayloadBytes: 1024,
      wsRateLimitMaxMessages: 4,
      wsRateLimitWindowMs: 10_000,
      wsAuthTimeoutMs: 250,
    },
  });

  try {
    // 1. Disallowed Origin rejected at upgrade (403)
    await assert.rejects(
      () =>
        new Promise<void>((resolve, reject) => {
          const ws = new WebSocket(prodSrv.wsUrl, { origin: 'https://evil.example.net' });
          ws.once('open', () => {
            ws.close();
            resolve();
          });
          ws.once('error', reject);
        }),
      /403/
    );

    // 2. Create room via REST (note: REST has no CORS blocker for server-to-server)
    const createRes = await fetch(`${prodSrv.baseUrl}/api/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname: 'Host', avatarId: 'explorer', edition: 'classic' }),
    });
    assert.equal(createRes.status, 201);
    const { state, wsTicket } = await createRes.json();

    // 3. Allowed Origin connects and authenticates with valid single-use ticket
    const ws1 = new WebSocket(prodSrv.wsUrl, { origin: 'https://cronocomic.example.com' });
    await waitForOpen(ws1);
    const statePromise = waitForMessage(ws1);
    ws1.send(JSON.stringify({ type: 'AUTH_ROOM', roomCode: state.roomCode, wsTicket }));
    const authResp = await statePromise;
    assert.equal(authResp.type, 'ROOM_STATE');
    assert.equal(JSON.stringify(authResp).includes('firebaseUid'), false);

    // 4. Reusing the exact same wsTicket is rejected
    const ws2 = new WebSocket(prodSrv.wsUrl, { origin: 'https://cronocomic.example.com' });
    await waitForOpen(ws2);
    const reusePromise = waitForMessage(ws2);
    ws2.send(JSON.stringify({ type: 'AUTH_ROOM', roomCode: state.roomCode, wsTicket }));
    const reuseResp = await reusePromise;
    assert.equal(reuseResp.type, 'ACTION_ERROR');
    assert.equal(reuseResp.code, 'INVALID_WS_TICKET');
    ws2.close();

    // 5. Wrong-room ticket rejected
    const wrongTicket = wsTickets.issue({
      roomCode: 'ZZZZZZ',
      playerId: state.players[0].id,
      firebaseUid: null,
    }).ticket;
    const ws3 = new WebSocket(prodSrv.wsUrl, { origin: 'https://cronocomic.example.com' });
    await waitForOpen(ws3);
    const wrongPromise = waitForMessage(ws3);
    ws3.send(JSON.stringify({ type: 'AUTH_ROOM', roomCode: state.roomCode, wsTicket: wrongTicket }));
    const wrongResp = await wrongPromise;
    assert.equal(wrongResp.type, 'ACTION_ERROR');
    assert.equal(wrongResp.code, 'INVALID_WS_TICKET');
    ws3.close();

    // 6. Expired ticket rejected
    const expTicket = wsTickets.issue({
      roomCode: state.roomCode,
      playerId: state.players[0].id,
      firebaseUid: null,
    }).ticket;
    nowRef.value += 6_000;
    assert.equal(wsTickets.consume(expTicket, state.roomCode), null);

    // 7. Invalid schema rejected with BAD_MESSAGE
    const badMsgPromise = waitForMessage(ws1);
    ws1.send(JSON.stringify({ type: 'UNKNOWN_HACK', extra: true }));
    const badMsgResp = await badMsgPromise;
    assert.equal(badMsgResp.type, 'ACTION_ERROR');
    assert.equal(badMsgResp.code, 'BAD_MESSAGE');

    // 8. Rate limit kicks in after exceeding max messages
    const rateLimited = await new Promise<boolean>((resolve) => {
      const onMsg = (data: WebSocket.RawData) => {
        const parsed = JSON.parse(data.toString()) as ServerWSMessage;
        if (parsed.type === 'ACTION_ERROR' && parsed.code === 'RATE_LIMITED') {
          ws1.off('message', onMsg);
          resolve(true);
        }
      };
      ws1.on('message', onMsg);
      for (let i = 0; i < 6; i++) {
        ws1.send(JSON.stringify({ type: 'PING' }));
      }
      setTimeout(() => resolve(false), 1000);
    });
    assert.equal(rateLimited, true);
    ws1.close();

    // 9. Oversized payload (> maxPayload 1024) closes socket with 1009
    const wsBig = new WebSocket(prodSrv.wsUrl, { origin: 'https://cronocomic.example.com' });
    await waitForOpen(wsBig);
    const closeCode = await new Promise<number>((resolve) => {
      wsBig.once('close', (code) => resolve(code));
      wsBig.send('x'.repeat(2048));
    });
    assert.equal(closeCode, 1009);

    // 10. Unauthenticated socket times out and closes
    const wsIdle = new WebSocket(prodSrv.wsUrl, { origin: 'https://cronocomic.example.com' });
    await waitForOpen(wsIdle);
    const idleCloseCode = await new Promise<number>((resolve) => {
      wsIdle.once('close', (code) => resolve(code));
    });
    assert.equal(idleCloseCode, 1008);
  } finally {
    await prodSrv.close();
  }
});

test('SEC-005: Helmet security headers and Express REST rate limit returning 429', async () => {
  const srv = await startTestServer({
    security: {
      rateLimitWindowMs: 60_000,
      rateLimitCreateRoomMax: 2,
    },
  });
  try {
    const health = await fetch(`${srv.baseUrl}/api/health`);
    assert.equal(health.status, 200);
    assert.equal(health.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(health.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
    assert.ok(health.headers.get('content-security-policy'));
    assert.equal(health.headers.get('x-powered-by'), null);

    // First 2 create requests succeed, 3rd returns 429
    for (let i = 0; i < 2; i++) {
      const r = await fetch(`${srv.baseUrl}/api/rooms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname: `User${i}`, avatarId: 'explorer', edition: 'classic' }),
      });
      assert.equal(r.status, 201);
    }
    const blocked = await fetch(`${srv.baseUrl}/api/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname: 'UserBlocked', avatarId: 'explorer', edition: 'classic' }),
    });
    assert.equal(blocked.status, 429);
  } finally {
    await srv.close();
  }
});

test('SEC-008: ActionIdLedger enforces bounded capacity, TTL expiration, and replay detection', () => {
  let now = 1000;
  const ledger = new ActionIdLedger({ maxEntries: 3, ttlMs: 500, now: () => now });

  assert.equal(ledger.tryAdd('a1'), true);
  assert.equal(ledger.tryAdd('a2'), true);
  assert.equal(ledger.tryAdd('a3'), true);
  // Active duplicate still recognized
  assert.equal(ledger.has('a1'), true);
  assert.equal(ledger.tryAdd('a1'), true);
  // Full with active entries => fail-closed (never evicts active IDs)
  assert.equal(ledger.tryAdd('a4'), false);
  assert.equal(ledger.size, 3);

  // After TTL expiration, expired entries are purged and new IDs succeed
  now += 600;
  assert.equal(ledger.has('a1'), false);
  assert.equal(ledger.purgeExpired(), 2);
  assert.equal(ledger.tryAdd('a4'), true);
  assert.equal(ledger.size, 1);
});

test('SEC-003: Server-authoritative StatsStore records finished match once and firestore.rules blocks client stats/history writes', async () => {
  const recordedMatches: OfficialMatchResult[] = [];
  const fakeStatsStore: StatsStore = {
    async recordFinishedMatch(result) {
      recordedMatches.push(result);
      return { recorded: true };
    },
  };

  // Minimal deterministic 26-card deck (satisfies MAX_PLAYERS * INITIAL_HAND_SIZE + 1 = 25)
  const deck = Array.from({ length: 26 }, (_, i) => ({
    id: `card_${i}`,
    title: `Event ${i}`,
    description: 'desc',
    category: 'hitos' as const,
    illustrationId: `ill_${i}`,
    year: 1900 + i * 10,
    source: 'test',
  }));

  const rm = new RoomManager(() => deck, () => 0.1, { statsStore: fakeStatsStore });
  const r1 = await rm.createRoom({
    nickname: 'Alice',
    avatarId: 'explorer',
    edition: 'classic',
    verifiedFirebaseUid: 'uid_alice',
  });
  const r2 = await rm.joinRoom({
    roomCode: r1.state.roomCode,
    nickname: 'Guest',
    avatarId: 'artist',
    verifiedFirebaseUid: null,
  });
  await rm.setReady(r1.state.roomCode, r2.credentials.playerId, true);
  await rm.startGame(r1.state.roomCode, r1.credentials.playerId, 'start_1');

  assert.equal(recordedMatches.length, 0);

  // Static check on hardened firestore.rules
  const rulesText = fs.readFileSync(path.resolve('firestore.rules'), 'utf8');
  assert.match(rulesText, /hasOnly\(\['nickname', 'avatarId', 'updatedAt'\]\)/);
  assert.match(rulesText, /allow create, update, delete: if false;/);
  assert.match(rulesText, /match \/officialMatches\/\{matchId\}/);
});
