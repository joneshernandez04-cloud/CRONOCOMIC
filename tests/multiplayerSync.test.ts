import test from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { WebSocket } from 'ws';
import type { RoomPublicState, ServerWSMessage, SessionCredentials } from '../shared/types.ts';
import { createGameServer } from '../server.ts';
import type { ServerRoomState } from '../server/engine/gameEngine.ts';
import { RoomManager } from '../server/roomManager.ts';

function connectWS(url: string): Promise<{
  ws: WebSocket;
  waitFor: (predicate: (msg: ServerWSMessage) => boolean, timeoutMs?: number) => Promise<ServerWSMessage>;
}> {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    const queue: ServerWSMessage[] = [];
    const waiters: {
      predicate: (msg: ServerWSMessage) => boolean;
      resolve: (msg: ServerWSMessage) => void;
    }[] = [];

    ws.on('message', (raw) => {
      const msg = JSON.parse(raw.toString()) as ServerWSMessage;
      const waiterIdx = waiters.findIndex((w) => w.predicate(msg));
      if (waiterIdx !== -1) {
        const [waiter] = waiters.splice(waiterIdx, 1);
        waiter.resolve(msg);
      } else {
        queue.push(msg);
      }
    });

    ws.on('open', () => {
      const waitFor = (predicate: (msg: ServerWSMessage) => boolean, timeoutMs = 4000) => {
        const existingIdx = queue.findIndex(predicate);
        if (existingIdx !== -1) {
          const [found] = queue.splice(existingIdx, 1);
          return Promise.resolve(found);
        }
        return new Promise<ServerWSMessage>((res, rej) => {
          const timer = setTimeout(() => {
            rej(new Error('Timeout esperando evento WebSocket'));
          }, timeoutMs);
          waiters.push({
            predicate,
            resolve: (m) => {
              clearTimeout(timer);
              res(m);
            },
          });
        });
      };
      resolve({ ws, waitFor });
    });

    ws.on('error', reject);
  });
}

test('Sincronización multijugador real (3 clientes WS), concurrencia, reconexión y protección de fechas en red', async () => {
  const manager = new RoomManager();
  const { server, wss } = createGameServer(manager);

  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });

  const { port } = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;
  const wsUrl = `ws://127.0.0.1:${port}/ws`;

  const openSockets: WebSocket[] = [];

  try {
    // 1. Host creates room via REST
    const createRes = await fetch(`${baseUrl}/api/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname: 'Sofía', avatarId: 'explorer' }),
    });
    assert.equal(createRes.status, 201);
    const created = (await createRes.json()) as {
      credentials: SessionCredentials;
      state: RoomPublicState;
      wsTicket: string;
    };
    const roomCode = created.credentials.roomCode;

    // 2. Two friends join via REST
    const join2Res = await fetch(`${baseUrl}/api/rooms/${roomCode}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname: 'Mateo', avatarId: 'inventor' }),
    });
    assert.equal(join2Res.status, 200);
    const joined2 = (await join2Res.json()) as {
      credentials: SessionCredentials;
      state: RoomPublicState;
      wsTicket: string;
    };

    const join3Res = await fetch(`${baseUrl}/api/rooms/${roomCode}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname: 'Lucía', avatarId: 'artist' }),
    });
    assert.equal(join3Res.status, 200);
    const joined3 = (await join3Res.json()) as {
      credentials: SessionCredentials;
      state: RoomPublicState;
      wsTicket: string;
    };

    // 3. All 3 authenticate over live WebSockets using single-use wsTicket
    const c1 = await connectWS(wsUrl);
    const c2 = await connectWS(wsUrl);
    const c3 = await connectWS(wsUrl);
    openSockets.push(c1.ws, c2.ws, c3.ws);

    c1.ws.send(JSON.stringify({ type: 'AUTH_ROOM', roomCode, wsTicket: created.wsTicket }));
    c2.ws.send(JSON.stringify({ type: 'AUTH_ROOM', roomCode, wsTicket: joined2.wsTicket }));
    c3.ws.send(JSON.stringify({ type: 'AUTH_ROOM', roomCode, wsTicket: joined3.wsTicket }));

    await c3.waitFor((m) => m.type === 'ROOM_STATE' && m.state.players.length === 3);

    // 4. Mark ready & host selects Mateo (p2) as youngest starting player
    c2.ws.send(JSON.stringify({ type: 'SET_READY', ready: true }));
    c3.ws.send(JSON.stringify({ type: 'SET_READY', ready: true }));
    c1.ws.send(
      JSON.stringify({
        type: 'SET_STARTING_PLAYER',
        targetPlayerId: joined2.credentials.playerId,
      })
    );
    await c1.waitFor(
      (m) =>
        m.type === 'ROOM_STATE' &&
        m.state.startingPlayerId === joined2.credentials.playerId &&
        m.state.players.every((p) => p.ready)
    );

    // 5. Host starts the match
    c1.ws.send(JSON.stringify({ type: 'START_GAME', actionId: 'start_live_1' }));

    const [s1, s2, s3] = await Promise.all([
      c1.waitFor((m) => m.type === 'ROOM_STATE' && m.state.phase === 'PLAYING'),
      c2.waitFor((m) => m.type === 'ROOM_STATE' && m.state.phase === 'PLAYING'),
      c3.waitFor((m) => m.type === 'ROOM_STATE' && m.state.phase === 'PLAYING'),
    ]);

    assert.equal(s1.type, 'ROOM_STATE');
    assert.equal(s2.type, 'ROOM_STATE');
    assert.equal(s3.type, 'ROOM_STATE');
    assert.equal(s1.state.currentTurnPlayerId, joined2.credentials.playerId);
    assert.equal(s1.state.version, s2.state.version);
    assert.equal(s2.state.version, s3.state.version);

    // 6. Verify 55-card inclusive match pool AND ZERO hidden documentary fields leaked in live WebSocket payload
    const totalVisiblePlusDraw =
      s1.state.timeline.length +
      s1.state.players.reduce((acc, p) => acc + p.hand.length, 0) +
      s1.state.drawPileCount +
      s1.state.discardPileCount;
    assert.equal(
      totalVisiblePlusDraw,
      55,
      'La partida en vivo debe usar exactamente 55 cartas (semilla + manos + mazo de robo)'
    );

    const forbiddenHiddenFields = [
      'year',
      'dateApproximate',
      'dateCertainty',
      'source',
      'sourceUrl',
      'historicalQualification',
      'referenceYearRationale',
    ];
    for (const p of s1.state.players) {
      assert.equal(p.hand.length, 4);
      for (const card of p.hand) {
        for (const field of forbiddenHiddenFields) {
          assert.equal(field in card, false, `WebSocket no debe filtrar ${field} en manos`);
        }
      }
    }

    // 7. Out-of-turn concurrent action rejected while active player's move succeeds once (idempotent)
    const p1Card = s1.state.players[0].hand[0].id;
    const p2Card = s2.state.players[1].hand[0].id;

    // Sofía tries to play out of turn
    c1.ws.send(
      JSON.stringify({
        type: 'PLAY_CARD',
        cardId: p1Card,
        insertIndex: 0,
        actionId: 'illegal_move_1',
      })
    );
    const errMsg = await c1.waitFor((m) => m.type === 'ACTION_ERROR');
    assert.equal(errMsg.type, 'ACTION_ERROR');
    assert.equal(errMsg.code, 'NOT_YOUR_TURN');

    // Mateo sends same actionId TWICE simultaneously -> atomic lock processes once!
    const movePayload = JSON.stringify({
      type: 'PLAY_CARD',
      cardId: p2Card,
      insertIndex: 0,
      actionId: 'mateo_move_1',
    });
    c2.ws.send(movePayload);
    c2.ws.send(movePayload);

    const afterMove = await c3.waitFor(
      (m) => m.type === 'ROOM_STATE' && m.state.lastMove?.actionId === 'mateo_move_1'
    );
    assert.equal(afterMove.type, 'ROOM_STATE');
    assert.equal(afterMove.state.currentTurnPlayerId, joined3.credentials.playerId);
    assert.equal(typeof afterMove.state.lastMove?.card.year, 'number');

    const snapshotTimelineIds = afterMove.state.timeline.map((c) => c.id);
    const snapshotDrawCount = afterMove.state.drawPileCount;
    const snapshotMateoHandIds =
      afterMove.state.players
        .find((p) => p.id === joined2.credentials.playerId)
        ?.hand.map((c) => c.id) ?? [];

    // 8. Reconnection via REST POST /session AND WebSocket restores exact same 55-card deck & leaks ZERO hidden fields
    const sessionRes = await fetch(`${baseUrl}/api/rooms/${roomCode}/session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        playerId: joined2.credentials.playerId,
        sessionToken: joined2.credentials.sessionToken,
      }),
    });
    assert.equal(sessionRes.status, 200);
    const sessionBody = (await sessionRes.json()) as { state: RoomPublicState };
    assert.deepEqual(
      sessionBody.state.timeline.map((c) => c.id),
      snapshotTimelineIds
    );
    assert.equal(sessionBody.state.drawPileCount, snapshotDrawCount);
    for (const p of sessionBody.state.players) {
      for (const card of p.hand) {
        for (const field of forbiddenHiddenFields) {
          assert.equal(field in card, false, `Reconexión REST no debe filtrar ${field} en manos`);
        }
      }
    }

    c2.ws.close();
    const afterDisconnect = await c1.waitFor(
      (m) =>
        m.type === 'ROOM_STATE' &&
        m.state.players.find((p) => p.id === joined2.credentials.playerId)?.connected === false
    );
    assert.equal(afterDisconnect.type, 'ROOM_STATE');

    const c2Reconnected = await connectWS(wsUrl);
    openSockets.push(c2Reconnected.ws);
    const reTicketRes = await fetch(`${baseUrl}/api/rooms/${roomCode}/session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        playerId: joined2.credentials.playerId,
        sessionToken: joined2.credentials.sessionToken,
      }),
    });
    const reTicketData = (await reTicketRes.json()) as { wsTicket: string };
    c2Reconnected.ws.send(
      JSON.stringify({ type: 'AUTH_ROOM', roomCode, wsTicket: reTicketData.wsTicket })
    );

    const afterReconnect = await c2Reconnected.waitFor(
      (m) =>
        m.type === 'ROOM_STATE' &&
        m.state.players.find((p) => p.id === joined2.credentials.playerId)?.connected === true
    );
    assert.equal(afterReconnect.type, 'ROOM_STATE');
    assert.equal(afterReconnect.state.players.length, 3);
    assert.equal(afterReconnect.state.currentTurnPlayerId, joined3.credentials.playerId);
    assert.deepEqual(
      afterReconnect.state.timeline.map((c) => c.id),
      snapshotTimelineIds,
      'La reconexión WS debe restaurar exactamente la misma línea temporal'
    );
    assert.equal(
      afterReconnect.state.drawPileCount,
      snapshotDrawCount,
      'La reconexión WS debe conservar exactamente el mismo mazo de 55 cartas'
    );
    assert.deepEqual(
      afterReconnect.state.players
        .find((p) => p.id === joined2.credentials.playerId)
        ?.hand.map((c) => c.id),
      snapshotMateoHandIds,
      'La reconexión WS debe restaurar la misma mano del jugador'
    );
    for (const p of afterReconnect.state.players) {
      for (const card of p.hand) {
        for (const field of forbiddenHiddenFields) {
          assert.equal(field in card, false, `Reconexión WS no debe filtrar ${field} en manos`);
        }
      }
    }

    // 9. Rematch selects a fresh independent 55-card match pool
    const liveRoom = (manager as unknown as { rooms: Map<string, ServerRoomState> }).rooms.get(
      roomCode
    )!;
    assert.ok(liveRoom);
    const match1PoolIds = new Set([
      ...liveRoom.timeline.map((c) => c.id),
      ...liveRoom.players.flatMap((p) => p.hand.map((c) => c.id)),
      ...liveRoom.drawPile.map((c) => c.id),
      ...liveRoom.discardPile.map((c) => c.id),
    ]);
    assert.equal(match1PoolIds.size, 55);

    liveRoom.phase = 'FINISHED';
    liveRoom.winnerId = created.credentials.playerId;

    const preRematchVersion = afterReconnect.state.version;
    c1.ws.send(JSON.stringify({ type: 'REMATCH', actionId: 'rematch_live_1' }));
    const lobbyAfterRematch = await c1.waitFor(
      (m) =>
        m.type === 'ROOM_STATE' &&
        m.state.version > preRematchVersion &&
        m.state.phase === 'LOBBY'
    );
    assert.equal(lobbyAfterRematch.type, 'ROOM_STATE');
    const lobbyVersion = lobbyAfterRematch.state.version;

    c2Reconnected.ws.send(JSON.stringify({ type: 'SET_READY', ready: true }));
    c3.ws.send(JSON.stringify({ type: 'SET_READY', ready: true }));
    const readyAfterRematch = await c1.waitFor(
      (m) =>
        m.type === 'ROOM_STATE' &&
        m.state.version > lobbyVersion &&
        m.state.phase === 'LOBBY' &&
        m.state.players.every((p) => p.ready)
    );
    assert.equal(readyAfterRematch.type, 'ROOM_STATE');
    const readyVersion = readyAfterRematch.state.version;

    c1.ws.send(JSON.stringify({ type: 'START_GAME', actionId: 'start_live_2' }));
    const rematchStarted = await c1.waitFor(
      (m) =>
        m.type === 'ROOM_STATE' &&
        m.state.version > readyVersion &&
        m.state.phase === 'PLAYING'
    );
    assert.equal(rematchStarted.type, 'ROOM_STATE');

    const match2PoolIds = new Set([
      ...liveRoom.timeline.map((c) => c.id),
      ...liveRoom.players.flatMap((p) => p.hand.map((c) => c.id)),
      ...liveRoom.drawPile.map((c) => c.id),
      ...liveRoom.discardPile.map((c) => c.id),
    ]);
    assert.equal(match2PoolIds.size, 55);
    assert.equal(liveRoom.deckTemplate.length, 105);
    let diffCount = 0;
    for (const id of match2PoolIds) {
      if (!match1PoolIds.has(id)) diffCount++;
    }
    assert.ok(diffCount > 0, 'La revancha en vivo debe elegir un nuevo subconjunto de 55 cartas');
  } finally {
    for (const sock of openSockets) {
      if (sock.readyState === WebSocket.OPEN) sock.close();
    }
    await new Promise<void>((resolve) => wss.close(() => resolve()));
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
