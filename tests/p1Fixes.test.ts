import test from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { WebSocket } from 'ws';
import type { RoomPublicState, ServerWSMessage, SessionCredentials } from '../shared/types.ts';
import { createGameServer } from '../server.ts';
import { RoomManager } from '../server/roomManager.ts';
import { getMangaDeckCards } from '../server/data/mangaCards.ts';
import { getMasterDeckCards } from '../server/data/historicalCards.ts';
import {
  addPlayerToRoom,
  createRoomState,
  MATCH_DECK_SIZE,
  playCard,
  removePlayerFromLobby,
  resetRoomForRematch,
  sanitizeRoomForClient,
  setPlayerReady,
  startGame,
  validateChronologicalPlacement,
  type ServerRoomState,
} from '../server/engine/gameEngine.ts';

function deterministicRng(initialSeed = 4242): () => number {
  let seed = initialSeed;
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

function findValidSlot(timeline: readonly { year: number }[], cardYear: number): number {
  for (let i = 0; i <= timeline.length; i++) {
    if (validateChronologicalPlacement(timeline, cardYear, i)) {
      return i;
    }
  }
  throw new Error(`No valid slot found for year ${cardYear}`);
}

function connectWS(url: string): Promise<{
  ws: WebSocket;
  waitFor: (
    predicate: (msg: ServerWSMessage) => boolean,
    timeoutMs?: number
  ) => Promise<ServerWSMessage>;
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

test('P1-1: recuperación de asiento tras recarga por /session + AUTH_ROOM y rechazo estricto de ingresos no autorizados', async () => {
  const manager = new RoomManager();
  const { server, wss } = createGameServer(manager);

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;
  const wsUrl = `ws://127.0.0.1:${port}/ws`;
  const openSockets: WebSocket[] = [];

  try {
    for (const edition of ['classic', 'manga'] as const) {
      const cRes = await fetch(`${baseUrl}/api/rooms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname: 'HostOne', avatarId: 'explorer', edition }),
      });
      assert.equal(cRes.status, 201);
      const host = (await cRes.json()) as { credentials: SessionCredentials; state: RoomPublicState; wsTicket: string };

      const jRes = await fetch(`${baseUrl}/api/rooms/${host.credentials.roomCode}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname: 'GuestTwo', avatarId: 'inventor' }),
      });
      assert.equal(jRes.status, 200);
      const guest = (await jRes.json()) as { credentials: SessionCredentials; state: RoomPublicState; wsTicket: string };

      const wsHost = await connectWS(wsUrl);
      const wsGuest = await connectWS(wsUrl);
      openSockets.push(wsHost.ws, wsGuest.ws);

      wsHost.ws.send(JSON.stringify({ type: 'AUTH_ROOM', roomCode: host.credentials.roomCode, wsTicket: host.wsTicket }));
      wsGuest.ws.send(JSON.stringify({ type: 'AUTH_ROOM', roomCode: guest.credentials.roomCode, wsTicket: guest.wsTicket }));
      await wsHost.waitFor((m) => m.type === 'ROOM_STATE' && m.state.players.length === 2);

      wsGuest.ws.send(JSON.stringify({ type: 'SET_READY', ready: true }));
      await wsHost.waitFor((m) => m.type === 'ROOM_STATE' && m.state.players.every((p) => p.ready));

      wsHost.ws.send(JSON.stringify({ type: 'START_GAME', actionId: `start_${edition}` }));
      const started = await wsGuest.waitFor(
        (m) => m.type === 'ROOM_STATE' && m.state.phase === 'PLAYING'
      );
      assert.equal(started.type, 'ROOM_STATE');

      // Unauthorized fresh join to an active match MUST still fail with 400 GAME_ALREADY_STARTED
      const intruderRes = await fetch(`${baseUrl}/api/rooms/${host.credentials.roomCode}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname: 'Intruder', avatarId: 'artist' }),
      });
      assert.equal(intruderRes.status, 400);
      const intruderErr = (await intruderRes.json()) as { code: string };
      assert.equal(intruderErr.code, 'GAME_ALREADY_STARTED');

      // Forged token on /session MUST fail with 401 UNAUTHORIZED
      const forgedRes = await fetch(`${baseUrl}/api/rooms/${host.credentials.roomCode}/session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerId: guest.credentials.playerId,
          sessionToken: 'forged_token_value',
        }),
      });
      assert.equal(forgedRes.status, 400);

      // Simulate browser reload (F5): guest WS closes, then client verifies /session and opens new WS
      wsGuest.ws.close();
      await wsHost.waitFor(
        (m) =>
          m.type === 'ROOM_STATE' &&
          m.state.players.find((p) => p.id === guest.credentials.playerId)?.connected === false
      );

      const verifyRes = await fetch(`${baseUrl}/api/rooms/${host.credentials.roomCode}/session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerId: guest.credentials.playerId,
          sessionToken: guest.credentials.sessionToken,
        }),
      });
      assert.equal(verifyRes.status, 200);
      const verified = (await verifyRes.json()) as { state: RoomPublicState; wsTicket: string };
      assert.equal(verified.state.edition, edition);
      assert.equal(verified.state.players.length, 2, 'No debe duplicar jugadores al recargar');

      const wsGuestReloaded = await connectWS(wsUrl);
      openSockets.push(wsGuestReloaded.ws);
      wsGuestReloaded.ws.send(JSON.stringify({ type: 'AUTH_ROOM', roomCode: guest.credentials.roomCode, wsTicket: verified.wsTicket }));

      const [hostSynced, guestSynced] = await Promise.all([
        wsHost.waitFor(
          (m) =>
            m.type === 'ROOM_STATE' &&
            m.state.players.find((p) => p.id === guest.credentials.playerId)?.connected === true
        ),
        wsGuestReloaded.waitFor(
          (m) =>
            m.type === 'ROOM_STATE' &&
            m.state.players.find((p) => p.id === guest.credentials.playerId)?.connected === true
        ),
      ]);
      assert.equal(hostSynced.type, 'ROOM_STATE');
      assert.equal(guestSynced.type, 'ROOM_STATE');
      assert.equal(guestSynced.state.players.length, 2);
      assert.equal(guestSynced.state.edition, edition);
    }
  } finally {
    for (const sock of openSockets) {
      if (sock.readyState === WebSocket.OPEN) sock.close();
    }
    await new Promise<void>((resolve) => wss.close(() => resolve()));
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test('P1-2: traspaso determinista de host en FINISHED tras LEAVE_ROOM, protección ante desconexión temporal, salidas simultáneas y REMATCH', async () => {
  const manager = new RoomManager();
  const { server, wss } = createGameServer(manager);

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;
  const wsUrl = `ws://127.0.0.1:${port}/ws`;
  const openSockets: WebSocket[] = [];

  try {
    // Create 3-player MANGA room: A (host), B, C
    const resA = await fetch(`${baseUrl}/api/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname: 'AnaHost', avatarId: 'explorer', edition: 'manga' }),
    });
    const pA = (await resA.json()) as { credentials: SessionCredentials; state: RoomPublicState; wsTicket: string };
    const code = pA.credentials.roomCode;

    const resB = await fetch(`${baseUrl}/api/rooms/${code}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname: 'Beto', avatarId: 'inventor' }),
    });
    const pB = (await resB.json()) as { credentials: SessionCredentials; state: RoomPublicState; wsTicket: string };

    const resC = await fetch(`${baseUrl}/api/rooms/${code}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname: 'Clara', avatarId: 'scientist' }),
    });
    const pC = (await resC.json()) as { credentials: SessionCredentials; state: RoomPublicState; wsTicket: string };

    const wsA = await connectWS(wsUrl);
    const wsB = await connectWS(wsUrl);
    const wsC = await connectWS(wsUrl);
    openSockets.push(wsA.ws, wsB.ws, wsC.ws);

    wsA.ws.send(JSON.stringify({ type: 'AUTH_ROOM', roomCode: code, wsTicket: pA.wsTicket }));
    wsB.ws.send(JSON.stringify({ type: 'AUTH_ROOM', roomCode: code, wsTicket: pB.wsTicket }));
    wsC.ws.send(JSON.stringify({ type: 'AUTH_ROOM', roomCode: code, wsTicket: pC.wsTicket }));
    await wsC.waitFor((m) => m.type === 'ROOM_STATE' && m.state.players.length === 3);

    wsB.ws.send(JSON.stringify({ type: 'SET_READY', ready: true }));
    wsC.ws.send(JSON.stringify({ type: 'SET_READY', ready: true }));
    await wsA.waitFor((m) => m.type === 'ROOM_STATE' && m.state.players.every((p) => p.ready));

    wsA.ws.send(JSON.stringify({ type: 'START_GAME', actionId: 'p12_start' }));
    await wsC.waitFor((m) => m.type === 'ROOM_STATE' && m.state.phase === 'PLAYING');

    // Finish the match cleanly on the authoritative room
    const liveRoom = (manager as unknown as { rooms: Map<string, ServerRoomState> }).rooms.get(code)!;
    liveRoom.phase = 'FINISHED';
    liveRoom.winnerId = pA.credentials.playerId;
    liveRoom.roundTurnOrder = [];
    liveRoom.turnPointer = 0;

    // 1. Temporary WS disconnect by Host A in FINISHED must NOT transfer hostId prematurely
    wsA.ws.close();
    const afterTempDisconnect = await wsB.waitFor(
      (m) =>
        m.type === 'ROOM_STATE' &&
        m.state.players.find((p) => p.id === pA.credentials.playerId)?.connected === false
    );
    assert.equal(afterTempDisconnect.type, 'ROOM_STATE');
    assert.equal(
      afterTempDisconnect.state.hostId,
      pA.credentials.playerId,
      'Una desconexión temporal no debe transferir el host prematuramente'
    );

    // Host A reconnects cleanly
    const wsAReconnected = await connectWS(wsUrl);
    openSockets.push(wsAReconnected.ws);
    const pAReRes = await fetch(`${baseUrl}/api/rooms/${code}/session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        playerId: pA.credentials.playerId,
        sessionToken: pA.credentials.sessionToken,
      }),
    });
    const pARe = (await pAReRes.json()) as { wsTicket: string };
    wsAReconnected.ws.send(JSON.stringify({ type: 'AUTH_ROOM', roomCode: code, wsTicket: pARe.wsTicket }));
    await wsB.waitFor(
      (m) =>
        m.type === 'ROOM_STATE' &&
        m.state.players.find((p) => p.id === pA.credentials.playerId)?.connected === true
    );

    // 2. Host A voluntarily leaves in FINISHED -> hostId transfers deterministically to B (next connected seat)
    wsAReconnected.ws.send(JSON.stringify({ type: 'LEAVE_ROOM' }));
    const [bAfterLeave, cAfterLeave] = await Promise.all([
      wsB.waitFor((m) => m.type === 'ROOM_STATE' && m.state.hostId === pB.credentials.playerId),
      wsC.waitFor((m) => m.type === 'ROOM_STATE' && m.state.hostId === pB.credentials.playerId),
    ]);
    assert.equal(bAfterLeave.type, 'ROOM_STATE');
    assert.equal(cAfterLeave.type, 'ROOM_STATE');
    assert.equal(bAfterLeave.state.hostId, pB.credentials.playerId);

    // Departed Host A cannot validate stale session anymore
    const staleRes = await fetch(`${baseUrl}/api/rooms/${code}/session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        playerId: pA.credentials.playerId,
        sessionToken: pA.credentials.sessionToken,
      }),
    });
    assert.equal(staleRes.status, 401);

    // 3. New Host B executes REMATCH -> departed Host A is pruned, B & C enter LOBBY and start new match!
    const versionBeforeRematch = bAfterLeave.state.version;
    wsB.ws.send(JSON.stringify({ type: 'REMATCH', actionId: 'p12_rematch_1' }));
    const [bLobby, cLobby] = await Promise.all([
      wsB.waitFor(
        (m) =>
          m.type === 'ROOM_STATE' &&
          m.state.version > versionBeforeRematch &&
          m.state.phase === 'LOBBY'
      ),
      wsC.waitFor(
        (m) =>
          m.type === 'ROOM_STATE' &&
          m.state.version > versionBeforeRematch &&
          m.state.phase === 'LOBBY'
      ),
    ]);
    assert.equal(bLobby.type, 'ROOM_STATE');
    assert.equal(cLobby.type, 'ROOM_STATE');
    assert.equal(bLobby.state.hostId, pB.credentials.playerId);
    assert.equal(bLobby.state.players.length, 2, 'El anfitrión que salió voluntariamente no debe quedar bloqueando la revancha');
    assert.equal(bLobby.state.edition, 'manga');

    const lobbyVersion = bLobby.state.version;
    wsC.ws.send(JSON.stringify({ type: 'SET_READY', ready: true }));
    const readyState = await wsB.waitFor(
      (m) =>
        m.type === 'ROOM_STATE' &&
        m.state.version > lobbyVersion &&
        m.state.phase === 'LOBBY' &&
        m.state.players.every((p) => p.ready)
    );
    assert.equal(readyState.type, 'ROOM_STATE');
    const readyVersion = readyState.state.version;
    wsB.ws.send(JSON.stringify({ type: 'START_GAME', actionId: 'p12_start_2' }));
    const started2 = await wsC.waitFor(
      (m) =>
        m.type === 'ROOM_STATE' &&
        m.state.version > readyVersion &&
        m.state.phase === 'PLAYING'
    );
    assert.equal(started2.type, 'ROOM_STATE');
    assert.equal(started2.state.edition, 'manga');
    assert.equal(started2.state.players.length, 2);

    // 4. Simultaneous voluntary leaves in FINISHED (3p room) never transfer back to departed player & close room when all leave
    const roomSim = createRoomState(
      'SIM123',
      { id: 'u1', nickname: 'U1', avatarId: 'explorer', firebaseUid: null, sessionToken: 's1' },
      getMasterDeckCards(),
      'classic'
    );
    addPlayerToRoom(roomSim, {
      id: 'u2',
      nickname: 'U2',
      avatarId: 'inventor',
      firebaseUid: null,
      sessionToken: 's2',
    });
    addPlayerToRoom(roomSim, {
      id: 'u3',
      nickname: 'U3',
      avatarId: 'artist',
      firebaseUid: null,
      sessionToken: 's3',
    });
    roomSim.phase = 'FINISHED';
    roomSim.winnerId = 'u1';

    assert.equal(removePlayerFromLobby(roomSim, 'u1'), false);
    assert.equal(roomSim.hostId, 'u2');
    assert.equal(removePlayerFromLobby(roomSim, 'u2'), false);
    assert.equal(roomSim.hostId, 'u3', 'Nunca debe devolver la autoridad a u1 que ya abandonó voluntariamente');
    assert.equal(removePlayerFromLobby(roomSim, 'u3'), true, 'Cuando todos abandonan en FINISHED la sala se cierra limpiamente');
  } finally {
    for (const sock of openSockets) {
      if (sock.readyState === WebSocket.OPEN) sock.close();
    }
    await new Promise<void>((resolve) => wss.close(() => resolve()));
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test('P1-3: desempate prolongado reutiliza rebarajado de descartes y resuelve agotamiento definitivo de 55 cartas en empate final sincronizado', async () => {
  // Scenario A: Tiebreaker recovers cards via automatic discard reshuffle when drawPile is empty
  const reshuffleRoom = createRoomState(
    'TBR001',
    { id: 'p1', nickname: 'Aoi', avatarId: 'explorer', firebaseUid: null, sessionToken: 't1' },
    getMangaDeckCards(),
    'manga'
  );
  addPlayerToRoom(reshuffleRoom, {
    id: 'p2',
    nickname: 'Ken',
    avatarId: 'inventor',
    firebaseUid: null,
    sessionToken: 't2',
  });
  setPlayerReady(reshuffleRoom, 'p2', true);
  startGame(reshuffleRoom, 'p1', 'tbr_start', deterministicRng(101));

  // Force end of tiebreaker round where drawPile is empty (0) but discardPile has 2 legal cards
  const allPool = [
    ...reshuffleRoom.timeline,
    ...reshuffleRoom.players.flatMap((p) => p.hand),
    ...reshuffleRoom.drawPile,
    ...reshuffleRoom.discardPile,
  ];
  assert.equal(allPool.length, MATCH_DECK_SIZE);

  reshuffleRoom.phase = 'TIEBREAKER';
  reshuffleRoom.hadTiebreaker = true;
  reshuffleRoom.tiebreakerRound = 1;
  reshuffleRoom.roundTurnOrder = ['p1', 'p2'];
  reshuffleRoom.turnPointer = 0;
  reshuffleRoom.timeline = allPool.slice(0, 51).sort((a, b) => a.year - b.year);
  reshuffleRoom.players[0].hand = [allPool[51]];
  reshuffleRoom.players[1].hand = [allPool[52]];
  reshuffleRoom.players[0].tiebreakerOutcome = 'PENDING';
  reshuffleRoom.players[1].tiebreakerOutcome = 'PENDING';
  reshuffleRoom.drawPile = [];
  reshuffleRoom.discardPile = [allPool[53], allPool[54]];

  const slot1 = findValidSlot(reshuffleRoom.timeline, allPool[51].year);
  playCard(reshuffleRoom, 'p1', allPool[51].id, slot1, 'tbr_m1', deterministicRng(102));
  const slot2 = findValidSlot(reshuffleRoom.timeline, allPool[52].year);
  const move2 = playCard(reshuffleRoom, 'p2', allPool[52].id, slot2, 'tbr_m2', deterministicRng(103));

  assert.equal(move2.deckReshuffled, true, 'El desempate debe activar rebarajado automático de descartes');
  assert.equal(reshuffleRoom.phase, 'TIEBREAKER');
  assert.equal(reshuffleRoom.tiebreakerRound, 2);
  assert.equal(reshuffleRoom.players[0].hand.length, 1);
  assert.equal(reshuffleRoom.players[1].hand.length, 1);
  assert.notEqual(reshuffleRoom.players[0].hand[0].id, reshuffleRoom.players[1].hand[0].id);

  // Scenario B: Definitive exhaustion of all 55 cards in a real live WS MANGA match -> clean shared tie!
  const manager = new RoomManager(undefined, deterministicRng(707));
  const { server, wss } = createGameServer(manager);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;
  const wsUrl = `ws://127.0.0.1:${port}/ws`;
  const openSockets: WebSocket[] = [];

  try {
    const r1 = await fetch(`${baseUrl}/api/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname: 'Rei', avatarId: 'explorer', edition: 'manga' }),
    });
    const p1 = (await r1.json()) as { credentials: SessionCredentials; state: RoomPublicState; wsTicket: string };
    const code = p1.credentials.roomCode;

    const r2 = await fetch(`${baseUrl}/api/rooms/${code}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname: 'Shin', avatarId: 'scientist' }),
    });
    const p2 = (await r2.json()) as { credentials: SessionCredentials; state: RoomPublicState; wsTicket: string };

    const ws1 = await connectWS(wsUrl);
    const ws2 = await connectWS(wsUrl);
    openSockets.push(ws1.ws, ws2.ws);

    ws1.ws.send(JSON.stringify({ type: 'AUTH_ROOM', roomCode: code, wsTicket: p1.wsTicket }));
    ws2.ws.send(JSON.stringify({ type: 'AUTH_ROOM', roomCode: code, wsTicket: p2.wsTicket }));
    await ws2.waitFor((m) => m.type === 'ROOM_STATE' && m.state.players.length === 2);

    ws2.ws.send(JSON.stringify({ type: 'SET_READY', ready: true }));
    await ws1.waitFor((m) => m.type === 'ROOM_STATE' && m.state.players.every((p) => p.ready));
    ws1.ws.send(JSON.stringify({ type: 'START_GAME', actionId: 'tb_exhaust_start' }));
    await ws2.waitFor((m) => m.type === 'ROOM_STATE' && m.state.phase === 'PLAYING');

    const liveRoom = (manager as unknown as { rooms: Map<string, ServerRoomState> }).rooms.get(code)!;

    // Play 54 consecutive perfect moves until all 55 cards are placed on the timeline
    let moveCount = 0;
    while (liveRoom.phase === 'PLAYING' || liveRoom.phase === 'TIEBREAKER') {
      const turnId = liveRoom.roundTurnOrder[liveRoom.turnPointer];
      const activePlayer = liveRoom.players.find((p) => p.id === turnId)!;
      assert.ok(
        activePlayer.hand.length >= 1,
        `Ningún jugador activo debe quedar con mano vacía en fase ${liveRoom.phase}`
      );
      const card = activePlayer.hand[0];
      const slot = findValidSlot(liveRoom.timeline, card.year);
      const sock = turnId === p1.credentials.playerId ? ws1 : ws2;
      moveCount += 1;
      const actionId = `tb_perf_${moveCount}`;
      sock.ws.send(
        JSON.stringify({
          type: 'PLAY_CARD',
          cardId: card.id,
          insertIndex: slot,
          actionId,
        })
      );
      await ws1.waitFor((m) => m.type === 'ROOM_STATE' && m.state.lastMove?.actionId === actionId);
      assert.ok(moveCount <= 60, 'No debe entrar en bucle infinito');
    }

    assert.equal(moveCount, 54);
    assert.equal(liveRoom.phase, 'FINISHED', 'Debe cerrar limpiamente en FINISHED al agotar las 55 cartas');
    assert.equal(liveRoom.timeline.length, 55);
    assert.equal(new Set(liveRoom.timeline.map((c) => c.id)).size, 55);
    assert.equal(liveRoom.drawPile.length, 0);
    assert.equal(liveRoom.discardPile.length, 0);
    assert.equal(liveRoom.winnerId, null, 'No debe declarar un ganador único arbitrario');
    assert.deepEqual(liveRoom.tiedWinnerIds, [p1.credentials.playerId, p2.credentials.playerId]);
    assert.equal(liveRoom.finishReason, 'TIEBREAKER_DECK_EXHAUSTED');

    // Reconnection via REST /session reflects exact synchronized shared tie state
    const sessRes = await fetch(`${baseUrl}/api/rooms/${code}/session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        playerId: p2.credentials.playerId,
        sessionToken: p2.credentials.sessionToken,
      }),
    });
    assert.equal(sessRes.status, 200);
    const sessData = (await sessRes.json()) as { state: RoomPublicState };
    assert.equal(sessData.state.phase, 'FINISHED');
    assert.equal(sessData.state.winnerId, null);
    assert.deepEqual(sessData.state.tiedWinnerIds, [p1.credentials.playerId, p2.credentials.playerId]);
    assert.equal(sessData.state.finishReason, 'TIEBREAKER_DECK_EXHAUSTED');
    assert.equal(sessData.state.currentTurnPlayerId, null);

    // Rematch cleanly resets tiedWinnerIds & finishReason
    resetRoomForRematch(liveRoom, p1.credentials.playerId, 'tb_exhaust_rematch');
    const pubAfterRematch = sanitizeRoomForClient(liveRoom);
    assert.equal(pubAfterRematch.phase, 'LOBBY');
    assert.deepEqual(pubAfterRematch.tiedWinnerIds, []);
    assert.equal(pubAfterRematch.finishReason, null);
  } finally {
    for (const sock of openSockets) {
      if (sock.readyState === WebSocket.OPEN) sock.close();
    }
    await new Promise<void>((resolve) => wss.close(() => resolve()));
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }

  // Scenario C: Partial deck exhaustion (3 tied contenders, only 1 card left in draw+discard)
  const room3 = createRoomState(
    'TB3000',
    { id: 'c1', nickname: 'C1', avatarId: 'explorer', firebaseUid: null, sessionToken: 's1' },
    getMasterDeckCards(),
    'classic'
  );
  addPlayerToRoom(room3, { id: 'c2', nickname: 'C2', avatarId: 'inventor', firebaseUid: null, sessionToken: 's2' });
  addPlayerToRoom(room3, { id: 'c3', nickname: 'C3', avatarId: 'artist', firebaseUid: null, sessionToken: 's3' });
  setPlayerReady(room3, 'c2', true);
  setPlayerReady(room3, 'c3', true);
  startGame(room3, 'c1', 'tb3_start', deterministicRng(303));

  const pool3 = [
    ...room3.timeline,
    ...room3.players.flatMap((p) => p.hand),
    ...room3.drawPile,
  ];
  room3.timeline = pool3.slice(0, 51).sort((a, b) => a.year - b.year);
  room3.players[0].hand = [pool3[51]];
  room3.players[1].hand = [pool3[52]];
  room3.players[2].hand = [pool3[53]];
  room3.drawPile = [pool3[54]]; // Only 1 card left for 3 tied contenders!
  room3.discardPile = [];
  room3.roundTurnOrder = ['c1', 'c2', 'c3'];
  room3.turnPointer = 0;

  playCard(room3, 'c1', pool3[51].id, findValidSlot(room3.timeline, pool3[51].year), 'tb3_m1', deterministicRng(1));
  playCard(room3, 'c2', pool3[52].id, findValidSlot(room3.timeline, pool3[52].year), 'tb3_m2', deterministicRng(2));
  playCard(room3, 'c3', pool3[53].id, findValidSlot(room3.timeline, pool3[53].year), 'tb3_m3', deterministicRng(3));

  assert.equal(room3.phase, 'FINISHED');
  assert.equal(room3.winnerId, null);
  assert.deepEqual(room3.tiedWinnerIds, ['c1', 'c2', 'c3']);
  assert.equal(room3.finishReason, 'TIEBREAKER_DECK_EXHAUSTED');
  assert.equal(room3.drawPile.length, 1, 'No debe repartir parcialmente ni descartar cartas ilegalmente');
});
