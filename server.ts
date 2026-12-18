import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { WebSocket, WebSocketServer } from 'ws';
import type { ClientWSMessage, RoomPublicState, ServerWSMessage } from './shared/types.ts';
import { GameRuleError } from './server/engine/gameEngine.ts';
import { RoomManager } from './server/roomManager.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

interface ConnectedClient {
  ws: WebSocket;
  roomCode: string | null;
  playerId: string | null;
}

export function createGameServer(roomManager: RoomManager = new RoomManager()) {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  const clients = new Set<ConnectedClient>();
  const roomSockets = new Map<string, Set<ConnectedClient>>();

  function sendWS(ws: WebSocket, msg: ServerWSMessage): void {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg));
    }
  }

  function broadcastRoomState(roomCode: string, state: RoomPublicState): void {
    const sockets = roomSockets.get(roomCode);
    if (!sockets) return;
    const payload = JSON.stringify({ type: 'ROOM_STATE', state } satisfies ServerWSMessage);
    for (const client of sockets) {
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(payload);
      }
    }
  }

  function attachSocketToRoom(client: ConnectedClient, roomCode: string): void {
    if (client.roomCode && client.roomCode !== roomCode) {
      detachSocketFromRoom(client);
    }
    let set = roomSockets.get(roomCode);
    if (!set) {
      set = new Set();
      roomSockets.set(roomCode, set);
    }
    set.add(client);
    client.roomCode = roomCode;
  }

  function detachSocketFromRoom(client: ConnectedClient): void {
    if (!client.roomCode) return;
    const set = roomSockets.get(client.roomCode);
    if (set) {
      set.delete(client);
      if (set.size === 0) {
        roomSockets.delete(client.roomCode);
      }
    }
    client.roomCode = null;
  }

  function hasOtherOpenSocket(roomCode: string, playerId: string, exclude: ConnectedClient): boolean {
    const set = roomSockets.get(roomCode);
    if (!set) return false;
    for (const c of set) {
      if (c !== exclude && c.playerId === playerId && c.ws.readyState === WebSocket.OPEN) {
        return true;
      }
    }
    return false;
  }

  // REST API routes (never return secret card dates)
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, activeRooms: roomManager.getRoomCount() });
  });

  app.post('/api/rooms', async (req, res) => {
    try {
      const { nickname, avatarId, firebaseUid } = req.body ?? {};
      const result = await roomManager.createRoom({ nickname, avatarId, firebaseUid });
      res.status(201).json(result);
    } catch (err) {
      if (err instanceof GameRuleError) {
        res.status(400).json({ code: err.code, message: err.message });
        return;
      }
      res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Error al crear la sala.' });
    }
  });

  app.post('/api/rooms/:code/join', async (req, res) => {
    try {
      const { nickname, avatarId, firebaseUid } = req.body ?? {};
      const result = await roomManager.joinRoom({
        roomCode: req.params.code,
        nickname,
        avatarId,
        firebaseUid,
      });
      broadcastRoomState(result.state.roomCode, result.state);
      res.status(200).json(result);
    } catch (err) {
      if (err instanceof GameRuleError) {
        const status = err.code === 'ROOM_NOT_FOUND' ? 404 : 400;
        res.status(status).json({ code: err.code, message: err.message });
        return;
      }
      res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Error al unirse a la sala.' });
    }
  });

  app.post('/api/rooms/:code/session', (req, res) => {
    try {
      const { playerId, sessionToken } = req.body ?? {};
      const verified = roomManager.verifySession(req.params.code, playerId, sessionToken);
      res.status(200).json({ state: verified.state });
    } catch (err) {
      if (err instanceof GameRuleError) {
        const status = err.code === 'ROOM_NOT_FOUND' ? 404 : 401;
        res.status(status).json({ code: err.code, message: err.message });
        return;
      }
      res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Error al validar la sesión.' });
    }
  });

  // WebSocket real-time synchronization
  wss.on('connection', (ws) => {
    const client: ConnectedClient = { ws, roomCode: null, playerId: null };
    clients.add(client);

    ws.on('message', async (raw) => {
      let msg: ClientWSMessage;
      try {
        msg = JSON.parse(raw.toString()) as ClientWSMessage;
      } catch {
        sendWS(ws, { type: 'ACTION_ERROR', code: 'BAD_JSON', message: 'Mensaje inválido.' });
        return;
      }

      if (!msg || typeof msg.type !== 'string') {
        sendWS(ws, { type: 'ACTION_ERROR', code: 'BAD_MESSAGE', message: 'Formato de evento inválido.' });
        return;
      }

      if (msg.type === 'PING') {
        sendWS(ws, { type: 'PONG' });
        return;
      }

      try {
        if (msg.type === 'AUTH_ROOM') {
          const verified = roomManager.verifySession(msg.roomCode, msg.playerId, msg.sessionToken);
          client.playerId = verified.playerId;
          attachSocketToRoom(client, verified.roomCode);
          const updated = await roomManager.setPlayerConnected(verified.roomCode, verified.playerId, true);
          if (updated) {
            broadcastRoomState(verified.roomCode, updated);
          } else {
            sendWS(ws, { type: 'ROOM_STATE', state: verified.state });
          }
          return;
        }

        if (!client.roomCode || !client.playerId) {
          sendWS(ws, {
            type: 'ACTION_ERROR',
            code: 'NOT_AUTHENTICATED',
            message: 'Debes conectarte a una sala antes de realizar acciones.',
          });
          return;
        }

        const roomCode = client.roomCode;
        const playerId = client.playerId;

        if (msg.type === 'SET_READY') {
          const state = await roomManager.setReady(roomCode, playerId, Boolean(msg.ready));
          broadcastRoomState(roomCode, state);
          return;
        }

        if (msg.type === 'SET_STARTING_PLAYER') {
          if (typeof msg.targetPlayerId !== 'string') {
            throw new GameRuleError('INVALID_TARGET', 'Jugador objetivo no válido.');
          }
          const state = await roomManager.setStartingPlayer(roomCode, playerId, msg.targetPlayerId);
          broadcastRoomState(roomCode, state);
          return;
        }

        if (msg.type === 'START_GAME') {
          const actionId =
            typeof msg.actionId === 'string' && msg.actionId.length > 0
              ? msg.actionId
              : `start_${Date.now()}`;
          const state = await roomManager.startGame(roomCode, playerId, actionId);
          broadcastRoomState(roomCode, state);
          return;
        }

        if (msg.type === 'PLAY_CARD') {
          if (
            typeof msg.cardId !== 'string' ||
            typeof msg.insertIndex !== 'number' ||
            typeof msg.actionId !== 'string' ||
            msg.actionId.length === 0
          ) {
            throw new GameRuleError('INVALID_PAYLOAD', 'Datos de jugada incompletos.');
          }
          const { state } = await roomManager.playCard(
            roomCode,
            playerId,
            msg.cardId,
            msg.insertIndex,
            msg.actionId
          );
          broadcastRoomState(roomCode, state);
          return;
        }

        if (msg.type === 'REMATCH') {
          const actionId =
            typeof msg.actionId === 'string' && msg.actionId.length > 0
              ? msg.actionId
              : `rematch_${Date.now()}`;
          const state = await roomManager.rematch(roomCode, playerId, actionId);
          broadcastRoomState(roomCode, state);
          return;
        }

        if (msg.type === 'LEAVE_ROOM') {
          detachSocketFromRoom(client);
          client.playerId = null;
          const result = await roomManager.leaveRoom(roomCode, playerId);
          if (!result.closed && result.state) {
            broadcastRoomState(roomCode, result.state);
          }
          return;
        }
      } catch (err) {
        const actionId = 'actionId' in msg && typeof msg.actionId === 'string' ? msg.actionId : undefined;
        if (err instanceof GameRuleError) {
          sendWS(ws, {
            type: 'ACTION_ERROR',
            code: err.code,
            message: err.message,
            actionId,
          });
          return;
        }
        sendWS(ws, {
          type: 'ACTION_ERROR',
          code: 'SERVER_ERROR',
          message: 'Error interno al procesar la acción.',
          actionId,
        });
      }
    });

    ws.on('close', async () => {
      clients.delete(client);
      const roomCode = client.roomCode;
      const playerId = client.playerId;
      detachSocketFromRoom(client);
      if (roomCode && playerId && !hasOtherOpenSocket(roomCode, playerId, client)) {
        const updated = await roomManager.setPlayerConnected(roomCode, playerId, false);
        if (updated) {
          broadcastRoomState(roomCode, updated);
        }
      }
    });
  });

  return { app, server, wss, roomManager };
}

function parseCliArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) {
    return process.argv[idx + 1];
  }
  const prefixed = process.argv.find((arg) => arg.startsWith(`${flag}=`));
  return prefixed ? prefixed.slice(flag.length + 1) : undefined;
}

const RESOLVED_PORT = Number(parseCliArg('--port') || process.env.PORT || PORT || 3000);
const RESOLVED_HOST = parseCliArg('--host') || '0.0.0.0';

async function startServer() {
  const { app, server, wss } = createGameServer();
  let viteServer: { close: () => Promise<void> } | null = null;

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    let vitePromise: Promise<{
      middlewares: express.RequestHandler;
      close: () => Promise<void>;
    }> | null = null;

    const getVite = () => {
      if (!vitePromise) {
        vitePromise = import('vite')
          .then(({ createServer: createViteServer }) =>
            createViteServer({
              server: {
                middlewareMode: true,
                hmr: false,
                watch: null,
              },
              appType: 'spa',
            })
          )
          .then((vite) => {
            viteServer = vite;
            return vite;
          });

        vitePromise.catch((err) => {
          console.error('Failed to initialize Vite dev middleware:', err);
          process.exit(1);
        });
      }
      return vitePromise;
    };

    app.use((req, res, next) => {
      getVite()
        .then((vite) => vite.middlewares(req, res, next))
        .catch(next);
    });

    server.listen(RESOLVED_PORT, RESOLVED_HOST, () => {
      console.log(`CRONOCOMIC server listening on http://${RESOLVED_HOST}:${RESOLVED_PORT}`);
      // Warm up Vite middleware right after port 3000 is bound so startup probes succeed immediately
      setImmediate(() => {
        void getVite();
      });
    });

    const shutdown = () => {
      wss.close();
      server.close(() => {
        Promise.resolve(viteServer?.close())
          .catch(() => {})
          .finally(() => process.exit(0));
      });
      setTimeout(() => process.exit(0), 2000).unref();
    };

    process.once('SIGTERM', shutdown);
    process.once('SIGINT', shutdown);
    return;
  }

  server.listen(RESOLVED_PORT, RESOLVED_HOST, () => {
    console.log(`CRONOCOMIC server listening on http://${RESOLVED_HOST}:${RESOLVED_PORT}`);
  });

  const shutdown = () => {
    wss.close();
    server.close(() => {
      Promise.resolve(viteServer?.close())
        .catch(() => {})
        .finally(() => process.exit(0));
    });
    setTimeout(() => process.exit(0), 2000).unref();
  };

  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}

// Only auto-start when executed directly (not when imported in automated tests)
const isEntryPoint =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isEntryPoint) {
  startServer().catch((err) => {
    console.error('Failed to start CRONOCOMIC server:', err);
    process.exit(1);
  });
}
