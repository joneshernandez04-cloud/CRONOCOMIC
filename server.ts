import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import compression from 'compression';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import { WebSocket, WebSocketServer } from 'ws';
import type { RoomPublicState, ServerWSMessage } from './shared/types.ts';
import { GameRuleError } from './server/engine/gameEngine.ts';
import { RoomManager } from './server/roomManager.ts';
import { checkNeonHealth, createNeonPool, type SqlPool } from './server/persistence/neonDb.ts';
import { NeonStatsStore } from './server/persistence/neonStatsStore.ts';
import { NeonRoomRepository } from './server/persistence/roomRepository.ts';
import {
  isOriginAllowed,
  loadSecurityConfig,
  type SecurityConfig,
} from './server/security/config.ts';
import {
  createDefaultTokenVerifier,
  createOptionalFirebaseAuth,
  createRequireFirebaseAuth,
  type AuthenticatedRequest,
  type TokenVerifier,
} from './server/security/firebaseAdmin.ts';
import {
  clientWSMessageSchema,
  createRoomBodySchema,
  joinRoomBodySchema,
  roomCodeParamSchema,
  sessionBodySchema,
  updateProfileBodySchema,
} from './server/security/validation.ts';
import { WsTicketStore } from './server/security/wsTickets.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

interface ConnectedClient {
  ws: WebSocket;
  ip: string;
  roomCode: string | null;
  playerId: string | null;
  isAlive: boolean;
  msgCount: number;
  windowStart: number;
  authTimer: NodeJS.Timeout | null;
}

const HASHED_VITE_ASSET_RE =
  /^(?:assets\/[^/]+-[A-Za-z0-9_-]{8,}\.(?:js|mjs|css|woff2?|ttf|otf|png|jpe?g|webp|avif|svg)|assets\/classic-optimized\/[a-z0-9_]+-\d+w-[a-f0-9]{8}\.(?:avif|webp))$/;

/**
 * Computes the HTTP Cache-Control header for files served from `dist/` in production:
 * - HTML entrypoints: `no-cache, must-revalidate` so new deployments are picked up immediately.
 * - Vite content-hashed bundles (`dist/assets/<name>-<hash>.(js|css|...)`): 1-year `immutable`.
 * - Stable unversioned static assets (card illustrations, UI images, SVGs): `public, max-age=0, must-revalidate`
 *   paired with ETag/Last-Modified so unchanged files return 304 and updated assets are never served stale.
 */
export function getStaticCacheControl(relativePath: string): string {
  const normalized = relativePath.replace(/\\/g, '/').replace(/^\/+/, '');
  if (normalized.endsWith('.html')) {
    return 'no-cache, must-revalidate';
  }
  if (HASHED_VITE_ASSET_RE.test(normalized)) {
    return 'public, max-age=31536000, immutable';
  }
  return 'public, max-age=0, must-revalidate';
}

export function mountProductionStaticAssets(app: express.Express, distDir: string): void {
  app.use(
    express.static(distDir, {
      etag: true,
      lastModified: true,
      setHeaders: (res, filePath) => {
        const rel = path.relative(distDir, filePath);
        res.setHeader('Cache-Control', getStaticCacheControl(rel));
        if (filePath.endsWith('.avif')) {
          res.setHeader('Content-Type', 'image/avif');
        } else if (filePath.endsWith('.webp')) {
          res.setHeader('Content-Type', 'image/webp');
        }
      },
    })
  );

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path === '/api' || req.path === '/ws') {
      next();
      return;
    }
    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

export interface GameServerOptions {
  security?: Partial<SecurityConfig>;
  tokenVerifier?: TokenVerifier;
  wsTickets?: WsTicketStore;
  dbPool?: SqlPool | null;
  neonStatsStore?: NeonStatsStore | null;
  /**
   * When true, legacy AUTH_ROOM with playerId+sessionToken is accepted (disabled by default in production).
   */
  allowLegacySessionTokenWsAuth?: boolean;
}

function getClientIp(req: http.IncomingMessage, trustProxy: number | boolean): string {
  if (trustProxy) {
    const xff = req.headers['x-forwarded-for'];
    if (typeof xff === 'string' && xff.trim().length > 0) {
      const parts = xff.split(',').map((s) => s.trim()).filter(Boolean);
      if (parts.length > 0) {
        const hopIndex = typeof trustProxy === 'number' ? Math.max(0, parts.length - trustProxy) : 0;
        return parts[hopIndex] || parts[0];
      }
    }
  }
  return req.socket.remoteAddress || 'unknown';
}

export function createGameServer(
  roomManager: RoomManager = new RoomManager(),
  options: GameServerOptions = {}
) {
  const security = loadSecurityConfig(options.security);
  const tokenVerifier = options.tokenVerifier ?? createDefaultTokenVerifier();
  const optionalAuth = createOptionalFirebaseAuth(tokenVerifier);
  const requireAuth = createRequireFirebaseAuth(tokenVerifier);
  const dbPool = options.dbPool ?? null;
  const neonStatsStore = options.neonStatsStore ?? (dbPool ? new NeonStatsStore(dbPool) : null);
  const wsTickets =
    options.wsTickets ?? new WsTicketStore({ ttlMs: security.wsTicketTtlMs });
  const allowLegacyWsAuth = options.allowLegacySessionTokenWsAuth ?? false;

  const app = express();
  app.set('trust proxy', security.trustProxy);
  app.disable('x-powered-by');
  app.use(compression());

  // Security headers via Helmet (CSP tuned for React, Google/Firebase Auth, local art, and WebSockets)
  app.use(
    helmet({
      crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
      contentSecurityPolicy: {
        useDefaults: false,
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", 'https://apis.google.com', 'https://www.gstatic.com'],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com'],
          imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
          connectSrc: [
            "'self'",
            'ws:',
            'wss:',
            'https://*.googleapis.com',
            'https://*.firebaseio.com',
            'https://*.firebaseapp.com',
            'https://identitytoolkit.googleapis.com',
            'https://securetoken.googleapis.com',
            'https://firestore.googleapis.com',
          ],
          frameSrc: [
            "'self'",
            'https://*.firebaseapp.com',
            'https://accounts.google.com',
          ],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
        },
      },
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    })
  );

  app.use(express.json({ limit: '16kb' }));

  const createRoomLimiter = rateLimit({
    windowMs: security.rateLimitWindowMs,
    limit: security.rateLimitCreateRoomMax,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { code: 'RATE_LIMITED', message: 'Demasiadas solicitudes para crear salas. Intenta más tarde.' },
  });

  const joinRoomLimiter = rateLimit({
    windowMs: security.rateLimitWindowMs,
    limit: security.rateLimitJoinRoomMax,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { code: 'RATE_LIMITED', message: 'Demasiados intentos para unirse a salas. Intenta más tarde.' },
  });

  const sessionLimiter = rateLimit({
    windowMs: security.rateLimitWindowMs,
    limit: security.rateLimitSessionMax,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { code: 'RATE_LIMITED', message: 'Demasiadas validaciones de sesión. Intenta más tarde.' },
  });

  const server = http.createServer(app);
  server.headersTimeout = Math.max(5_000, security.wsHandshakeTimeoutMs);
  const wss = new WebSocketServer({
    server,
    path: '/ws',
    maxPayload: security.maxWsPayloadBytes,
    verifyClient: (info, done) => {
      if (!isOriginAllowed(info.origin, security)) {
        done(false, 403, 'Origin not allowed');
        return;
      }
      if (clients.size >= security.maxWsConnections) {
        done(false, 503, 'Too many connections');
        return;
      }
      const ip = getClientIp(info.req, security.trustProxy);
      if ((connectionsByIp.get(ip) ?? 0) >= security.maxWsConnectionsPerIp) {
        done(false, 429, 'Too many connections from IP');
        return;
      }
      done(true);
    },
  });

  const clients = new Set<ConnectedClient>();
  const connectionsByIp = new Map<string, number>();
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

  // Native WebSocket Ping/Pong heartbeat to detect and close dead sockets
  const heartbeatTimer = setInterval(() => {
    for (const client of clients) {
      if (!client.isAlive) {
        client.ws.terminate();
        continue;
      }
      client.isAlive = false;
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.ping();
      }
    }
  }, security.wsHeartbeatIntervalMs);
  heartbeatTimer.unref();

  wss.on('close', () => {
    clearInterval(heartbeatTimer);
    for (const client of clients) {
      if (client.authTimer) {
        clearTimeout(client.authTimer);
        client.authTimer = null;
      }
    }
  });

  // REST API routes (never cached by browsers or shared proxies; never return secret card dates)
  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'private, no-store, max-age=0');
    next();
  });

  app.get('/api/health', async (_req, res) => {
    const db = await checkNeonHealth(dbPool);
    res.json({ ok: true, activeRooms: roomManager.getRoomCount(), db });
  });

  app.get('/api/me/profile', requireAuth, async (req: AuthenticatedRequest, res) => {
    if (!neonStatsStore) {
      res.status(503).json({ code: 'DB_NOT_CONFIGURED', message: 'Base de datos no configurada.' });
      return;
    }
    try {
      const profile = await neonStatsStore.getUserProfile(req.authUser!.uid);
      res.json({ profile });
    } catch {
      res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Error al cargar el perfil.' });
    }
  });

  app.patch('/api/me/profile', requireAuth, async (req: AuthenticatedRequest, res) => {
    if (!neonStatsStore) {
      res.status(503).json({ code: 'DB_NOT_CONFIGURED', message: 'Base de datos no configurada.' });
      return;
    }
    const parsed = updateProfileBodySchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({ code: 'INVALID_PAYLOAD', message: 'Datos de perfil inválidos.' });
      return;
    }
    try {
      const profile = await neonStatsStore.updateUserProfile(
        req.authUser!.uid,
        parsed.data.nickname,
        parsed.data.avatarId
      );
      res.json({ profile });
    } catch {
      res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Error al actualizar el perfil.' });
    }
  });

  app.get('/api/me/matches', requireAuth, async (req: AuthenticatedRequest, res) => {
    if (!neonStatsStore) {
      res.status(503).json({ code: 'DB_NOT_CONFIGURED', message: 'Base de datos no configurada.' });
      return;
    }
    const limitParam = Number.parseInt(String(req.query.limit ?? '10'), 10);
    const safeLimit = Number.isFinite(limitParam) ? Math.max(1, Math.min(50, limitParam)) : 10;
    try {
      const matches = await neonStatsStore.getRecentMatches(req.authUser!.uid, safeLimit);
      res.json({ matches });
    } catch {
      res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Error al cargar el historial.' });
    }
  });

  app.post('/api/rooms', createRoomLimiter, optionalAuth, async (req: AuthenticatedRequest, res) => {
    const parsed = createRoomBodySchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({ code: 'INVALID_PAYLOAD', message: 'Datos para crear la sala inválidos.' });
      return;
    }
    try {
      const result = await roomManager.createRoom({
        nickname: parsed.data.nickname,
        avatarId: parsed.data.avatarId,
        edition: parsed.data.edition,
        verifiedFirebaseUid: req.authUser?.uid ?? null,
      });
      const { ticket, expiresAt } = wsTickets.issue({
        roomCode: result.state.roomCode,
        playerId: result.credentials.playerId,
        firebaseUid: req.authUser?.uid ?? null,
      });
      res.status(201).json({ ...result, wsTicket: ticket, wsTicketExpiresAt: expiresAt });
    } catch (err) {
      if (err instanceof GameRuleError) {
        const status = err.code === 'SERVER_CAPACITY' ? 503 : 400;
        res.status(status).json({ code: err.code, message: err.message });
        return;
      }
      res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Error al crear la sala.' });
    }
  });

  app.post('/api/rooms/:code/join', joinRoomLimiter, optionalAuth, async (req: AuthenticatedRequest, res) => {
    const codeParsed = roomCodeParamSchema.safeParse(req.params.code);
    if (!codeParsed.success) {
      res.status(400).json({ code: 'INVALID_ROOM_CODE', message: 'El código de sala debe tener 6 caracteres alfanuméricos.' });
      return;
    }
    const bodyParsed = joinRoomBodySchema.safeParse(req.body ?? {});
    if (!bodyParsed.success) {
      res.status(400).json({ code: 'INVALID_PAYLOAD', message: 'Datos para unirse a la sala inválidos.' });
      return;
    }
    try {
      const result = await roomManager.joinRoom({
        roomCode: codeParsed.data,
        nickname: bodyParsed.data.nickname,
        avatarId: bodyParsed.data.avatarId,
        verifiedFirebaseUid: req.authUser?.uid ?? null,
      });
      const { ticket, expiresAt } = wsTickets.issue({
        roomCode: result.state.roomCode,
        playerId: result.credentials.playerId,
        firebaseUid: req.authUser?.uid ?? null,
      });
      broadcastRoomState(result.state.roomCode, result.state);
      res.status(200).json({ ...result, wsTicket: ticket, wsTicketExpiresAt: expiresAt });
    } catch (err) {
      if (err instanceof GameRuleError) {
        const status = err.code === 'ROOM_NOT_FOUND' ? 404 : 400;
        res.status(status).json({ code: err.code, message: err.message });
        return;
      }
      res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Error al unirse a la sala.' });
    }
  });

  app.post('/api/rooms/:code/session', sessionLimiter, async (req, res) => {
    const codeParsed = roomCodeParamSchema.safeParse(req.params.code);
    if (!codeParsed.success) {
      res.status(400).json({ code: 'INVALID_ROOM_CODE', message: 'El código de sala debe tener 6 caracteres alfanuméricos.' });
      return;
    }
    const bodyParsed = sessionBodySchema.safeParse(req.body ?? {});
    if (!bodyParsed.success) {
      res.status(400).json({ code: 'INVALID_PAYLOAD', message: 'Credenciales de sesión inválidas.' });
      return;
    }
    try {
      const verified = await roomManager.verifySessionWithRehydration(
        codeParsed.data,
        bodyParsed.data.playerId,
        bodyParsed.data.sessionToken
      );
      const { ticket, expiresAt } = wsTickets.issue({
        roomCode: verified.roomCode,
        playerId: verified.playerId,
        firebaseUid: verified.firebaseUid,
      });
      res.status(200).json({ state: verified.state, wsTicket: ticket, wsTicketExpiresAt: expiresAt });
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
  wss.on('connection', (ws, req) => {
    const ip = getClientIp(req, security.trustProxy);
    const client: ConnectedClient = {
      ws,
      ip,
      roomCode: null,
      playerId: null,
      isAlive: true,
      msgCount: 0,
      windowStart: Date.now(),
      authTimer: null,
    };

    clients.add(client);
    connectionsByIp.set(ip, (connectionsByIp.get(ip) ?? 0) + 1);

    // Close unauthenticated sockets that fail to complete AUTH_ROOM within timeout
    client.authTimer = setTimeout(() => {
      if (!client.roomCode || !client.playerId) {
        sendWS(ws, {
          type: 'ACTION_ERROR',
          code: 'AUTH_TIMEOUT',
          message: 'Tiempo de autenticación agotado.',
        });
        ws.close(1008, 'Auth timeout');
      }
    }, security.wsAuthTimeoutMs);
    client.authTimer.unref();

    ws.on('pong', () => {
      client.isAlive = true;
    });

    ws.on('error', () => {
      // Prevent malformed/oversized WS frame errors (e.g. maxPayload exceeded) from crashing the process
    });

    ws.on('message', async (raw) => {
      const now = Date.now();
      if (now - client.windowStart >= security.wsRateLimitWindowMs) {
        client.windowStart = now;
        client.msgCount = 0;
      }
      client.msgCount += 1;
      if (client.msgCount > security.wsRateLimitMaxMessages) {
        sendWS(ws, {
          type: 'ACTION_ERROR',
          code: 'RATE_LIMITED',
          message: 'Demasiados mensajes enviados. Intenta más tarde.',
        });
        ws.close(1008, 'Rate limit exceeded');
        return;
      }

      let rawJson: unknown;
      try {
        rawJson = JSON.parse(raw.toString());
      } catch {
        sendWS(ws, { type: 'ACTION_ERROR', code: 'BAD_JSON', message: 'Mensaje inválido.' });
        return;
      }

      const parsed = clientWSMessageSchema.safeParse(rawJson);
      if (!parsed.success) {
        sendWS(ws, { type: 'ACTION_ERROR', code: 'BAD_MESSAGE', message: 'Formato de evento inválido.' });
        return;
      }
      const msg = parsed.data;

      if (msg.type === 'PING') {
        sendWS(ws, { type: 'PONG' });
        return;
      }

      try {
        if (msg.type === 'AUTH_ROOM') {
          let verifiedRoomCode: string;
          let verifiedPlayerId: string;
          let verifiedState: RoomPublicState;

          if (msg.wsTicket) {
            const claims = wsTickets.consume(msg.wsTicket, msg.roomCode);
            if (!claims) {
              throw new GameRuleError('INVALID_WS_TICKET', 'Ticket de conexión inválido o expirado.');
            }
            const seat = roomManager.verifyActiveSeat(claims.roomCode, claims.playerId);
            verifiedRoomCode = seat.roomCode;
            verifiedPlayerId = seat.playerId;
            verifiedState = seat.state;
          } else if (allowLegacyWsAuth && msg.playerId && msg.sessionToken) {
            const verified = roomManager.verifySession(msg.roomCode, msg.playerId, msg.sessionToken);
            verifiedRoomCode = verified.roomCode;
            verifiedPlayerId = verified.playerId;
            verifiedState = verified.state;
          } else {
            throw new GameRuleError('WS_TICKET_REQUIRED', 'Se requiere un ticket de conexión válido.');
          }

          if (client.authTimer) {
            clearTimeout(client.authTimer);
            client.authTimer = null;
          }

          client.playerId = verifiedPlayerId;
          attachSocketToRoom(client, verifiedRoomCode);
          const updated = await roomManager.setPlayerConnected(verifiedRoomCode, verifiedPlayerId, true);
          if (updated) {
            broadcastRoomState(verifiedRoomCode, updated);
          } else {
            sendWS(ws, { type: 'ROOM_STATE', state: verifiedState });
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
          const state = await roomManager.setReady(roomCode, playerId, msg.ready);
          broadcastRoomState(roomCode, state);
          return;
        }

        if (msg.type === 'SET_STARTING_PLAYER') {
          const state = await roomManager.setStartingPlayer(roomCode, playerId, msg.targetPlayerId);
          broadcastRoomState(roomCode, state);
          return;
        }

        if (msg.type === 'START_GAME') {
          const state = await roomManager.startGame(roomCode, playerId, msg.actionId);
          broadcastRoomState(roomCode, state);
          return;
        }

        if (msg.type === 'PLAY_CARD') {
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
          const state = await roomManager.rematch(roomCode, playerId, msg.actionId);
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
        const actionId = 'actionId' in msg ? msg.actionId : undefined;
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
      if (client.authTimer) {
        clearTimeout(client.authTimer);
        client.authTimer = null;
      }
      clients.delete(client);
      const nextCount = (connectionsByIp.get(client.ip) ?? 1) - 1;
      if (nextCount <= 0) {
        connectionsByIp.delete(client.ip);
      } else {
        connectionsByIp.set(client.ip, nextCount);
      }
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

  return { app, server, wss, roomManager, wsTickets, security };
}

function parseCliArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) {
    return process.argv[idx + 1];
  }
  const prefixed = process.argv.find((arg) => arg.startsWith(`${flag}=`));
  return prefixed ? prefixed.slice(flag.length + 1) : undefined;
}

const CLI_PORT = parseCliArg('--port');
const RESOLVED_PORT = Number(CLI_PORT || (IS_PROD ? process.env.PORT || PORT : 3000));
const RESOLVED_HOST = parseCliArg('--host') || '0.0.0.0';

async function startServer() {
  const dbPool = createNeonPool(process.env.DATABASE_URL);
  let statsStore;
  let roomRepository;
  if (dbPool) {
    statsStore = new NeonStatsStore(dbPool);
    roomRepository = new NeonRoomRepository(dbPool);
  } else {
    const { FirestoreAdminStatsStore } = await import('./server/persistence/statsStore.ts');
    statsStore = new FirestoreAdminStatsStore(process.env.FIREBASE_FIRESTORE_DATABASE_ID);
  }

  const roomManager = new RoomManager(undefined, undefined, { statsStore, roomRepository });
  if (dbPool) {
    await roomManager.rehydrateAllActiveRooms().catch((err) => {
      console.error('[rooms] Startup rehydration failed:', err instanceof Error ? err.message : 'UNKNOWN');
    });
  }
  const { app, server, wss } = createGameServer(roomManager, { dbPool });
  roomManager.startCleanupLoop(5 * 60 * 1000, (expiredCode) => {
    for (const socket of wss.clients) {
      if (socket.readyState === WebSocket.OPEN) {
        void expiredCode;
      }
    }
  });
  let viteServer: { close: () => Promise<void> } | null = null;

  const gracefulShutdown = () => {
    roomManager.stopCleanupLoop();
    for (const socket of wss.clients) {
      if (socket.readyState === WebSocket.OPEN) {
        socket.close(1012, 'Service restarting');
      }
    }
    wss.close();
    server.close(() => {
      Promise.allSettled([
        Promise.resolve(viteServer?.close()),
        dbPool ? dbPool.end() : Promise.resolve(),
      ]).finally(() => process.exit(0));
    });
    setTimeout(() => process.exit(0), 2500).unref();
  };

  if (IS_PROD) {
    const directDist = path.resolve(__dirname, 'dist');
    const distDir = fs.existsSync(directDist) ? directDist : path.resolve(__dirname, '../dist');
    mountProductionStaticAssets(app, distDir);
  } else {
    // DEV-ONLY isolated preview route for Tanda 1 staging art (never mounted in production;
    // keeps public/assets/manga-cards/ frozen at 72 and src/assets/images/ frozen at 69).
    const TANDA1_ART_DIR = path.resolve(
      __dirname,
      '.aistudio/artifacts/brain/1d9bc257-c4d3-43dd-b154-4230fa3498ac/manga_expansion_art_v1'
    );
    const TANDA1_ALLOWED_REL_RE =
      /^(?:webp_q85\/[a-z0-9_]+\.webp|previews_136x102\/[a-z0-9_]+\.png|qa_sheets\/[a-z0-9_]+\.png|manifest_tanda_1\.json|SHA256SUMS_TANDA_1\.txt)$/;

    app.get('/__dev/manga-expansion-tanda1/*', (req, res) => {
      const relPath = (req.params as Record<string, string>)[0] ?? '';
      if (!TANDA1_ALLOWED_REL_RE.test(relPath)) {
        res.status(404).end();
        return;
      }
      const resolved = path.resolve(TANDA1_ART_DIR, relPath);
      if (!resolved.startsWith(`${TANDA1_ART_DIR}${path.sep}`)) {
        res.status(403).end();
        return;
      }
      res.setHeader('Cache-Control', 'no-store');
      res.sendFile(resolved, (err) => {
        if (err && !res.headersSent) {
          res.status(404).end();
        }
      });
    });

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

    process.once('SIGTERM', gracefulShutdown);
    process.once('SIGINT', gracefulShutdown);
    return;
  }

  server.listen(RESOLVED_PORT, RESOLVED_HOST, () => {
    console.log(`CRONOCOMIC server listening on http://${RESOLVED_HOST}:${RESOLVED_PORT}`);
  });

  process.once('SIGTERM', gracefulShutdown);
  process.once('SIGINT', gracefulShutdown);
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
