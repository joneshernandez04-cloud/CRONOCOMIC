import crypto from 'node:crypto';
import type {
  AvatarId,
  GameEdition,
  LastMoveResult,
  RoomPublicState,
  SessionCredentials,
} from '../shared/types.ts';
import { getDeckCardsForEdition, type DeckCardRecord } from './data/catalogRegistry.ts';
import {
  addPlayerToRoom,
  createRoomState,
  GameRuleError,
  playCard,
  removePlayerFromLobby,
  resetRoomForRematch,
  sanitizeRoomForClient,
  setPlayerReady,
  setStartingPlayer,
  startGame,
  type RngFn,
  type ServerRoomState,
} from './engine/gameEngine.ts';
import { NoopStatsStore, type OfficialMatchResult, type StatsStore } from './persistence/statsStore.ts';
import {
  hashSessionToken,
  NoopRoomRepository,
  type PersistedRoomSnapshot,
  type RoomRepository,
} from './persistence/roomRepository.ts';
import { ActionIdLedger } from './security/actionLedger.ts';

const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ALLOWED_AVATARS: ReadonlySet<string> = new Set([
  'explorer',
  'inventor',
  'artist',
  'scientist',
  'chrononaut',
  'detective',
]);

export function sanitizeNickname(raw: unknown): string {
  if (typeof raw !== 'string') {
    throw new GameRuleError('INVALID_NICKNAME', 'El apodo es obligatorio.');
  }
  const trimmed = raw.trim().replace(/\s+/g, ' ');
  if (trimmed.length < 2 || trimmed.length > 24) {
    throw new GameRuleError('INVALID_NICKNAME', 'El apodo debe tener entre 2 y 24 caracteres.');
  }
  return trimmed;
}

export function sanitizeAvatarId(raw: unknown): AvatarId {
  if (typeof raw === 'string' && ALLOWED_AVATARS.has(raw)) {
    return raw as AvatarId;
  }
  return 'explorer';
}

export function normalizeRoomCode(raw: unknown): string {
  if (typeof raw !== 'string') {
    throw new GameRuleError('INVALID_ROOM_CODE', 'El código de sala no es válido.');
  }
  const normalized = raw.trim().toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(normalized)) {
    throw new GameRuleError('INVALID_ROOM_CODE', 'El código de sala debe tener 6 caracteres alfanuméricos.');
  }
  return normalized;
}

export function sanitizeEdition(raw: unknown): GameEdition {
  if (raw === undefined || raw === null || raw === '') {
    return 'classic';
  }
  if (raw === 'classic' || raw === 'manga') {
    return raw;
  }
  throw new GameRuleError(
    'INVALID_EDITION',
    'La edición seleccionada no es válida. Elige CRONOCOMIC o CRONOCOMIC MANGA.'
  );
}

export interface RoomManagerOptions {
  statsStore?: StatsStore;
  roomRepository?: RoomRepository;
  ledgerOptions?: { maxEntries?: number; ttlMs?: number };
  maxRooms?: number;
  lobbyTtlMs?: number;
  disconnectedActiveTtlMs?: number;
  finishedTtlMs?: number;
  now?: () => number;
}

export class RoomManager {
  private readonly rooms = new Map<string, ServerRoomState>();
  private readonly lastActivity = new Map<string, number>();
  private readonly locks = new Map<string, Promise<unknown>>();
  private readonly deckProvider: (edition: GameEdition) => DeckCardRecord[];
  private readonly rng: RngFn;
  private readonly statsStore: StatsStore;
  private readonly roomRepository: RoomRepository;
  private readonly ledgerOptions?: { maxEntries?: number; ttlMs?: number };
  private readonly maxRooms: number;
  private readonly lobbyTtlMs: number;
  private readonly disconnectedActiveTtlMs: number;
  private readonly finishedTtlMs: number;
  private readonly now: () => number;
  private cleanupTimer: NodeJS.Timeout | null = null;

  constructor(
    deckProvider: (edition: GameEdition) => DeckCardRecord[] = getDeckCardsForEdition,
    rng: RngFn = Math.random,
    options: RoomManagerOptions = {}
  ) {
    this.deckProvider = deckProvider;
    this.rng = rng;
    this.statsStore = options.statsStore ?? new NoopStatsStore();
    this.roomRepository = options.roomRepository ?? new NoopRoomRepository();
    this.ledgerOptions = options.ledgerOptions;
    this.maxRooms = options.maxRooms ?? (Number.parseInt(process.env.MAX_ROOMS || '500', 10) || 500);
    this.lobbyTtlMs = options.lobbyTtlMs ?? 30 * 60 * 1000;
    this.disconnectedActiveTtlMs = options.disconnectedActiveTtlMs ?? 30 * 60 * 1000;
    this.finishedTtlMs = options.finishedTtlMs ?? 15 * 60 * 1000;
    this.now = options.now ?? Date.now;
  }

  private touch(roomCode: string): number {
    const ts = this.now();
    this.lastActivity.set(roomCode, ts);
    return ts;
  }

  private getRoomTtlMs(room: ServerRoomState): number {
    if (room.phase === 'LOBBY') return this.lobbyTtlMs;
    if (room.phase === 'FINISHED') return this.finishedTtlMs;
    return this.disconnectedActiveTtlMs;
  }

  private persistSnapshotAsync(room: ServerRoomState): void {
    const ts = this.touch(room.roomCode);
    const expiresAt = new Date(ts + this.getRoomTtlMs(room));
    const safePlayers = room.players.map((p) => ({
      id: p.id,
      nickname: p.nickname,
      avatarId: p.avatarId,
      firebaseUid: p.firebaseUid,
      sessionTokenHash: hashSessionToken(p.sessionToken),
      ready: p.ready,
      connected: p.connected,
      leftVoluntarily: p.leftVoluntarily,
      eliminated: p.eliminated,
      seatIndex: p.seatIndex,
      handIds: p.hand.map((c) => c.id),
      tiebreakerOutcome: p.tiebreakerOutcome,
    }));
    void this.roomRepository
      .saveSnapshot({
        roomCode: room.roomCode,
        edition: room.edition,
        phase: room.phase,
        version: room.version,
        expiresAt,
        stateJson: {
          roomCode: room.roomCode,
          edition: room.edition,
          version: room.version,
          phase: room.phase,
          hostId: room.hostId,
          startingPlayerId: room.startingPlayerId,
          roundTurnOrder: room.roundTurnOrder,
          turnPointer: room.turnPointer,
          roundNumber: room.roundNumber,
          tiebreakerRound: room.tiebreakerRound,
          timelineIds: room.timeline.map((c) => c.id),
          drawPileIds: room.drawPile.map((c) => c.id),
          discardPileIds: room.discardPile.map((c) => c.id),
          winnerId: room.winnerId,
          tiedWinnerIds: room.tiedWinnerIds,
          finishReason: room.finishReason,
          hadTiebreaker: room.hadTiebreaker,
          matchSequence: room.matchSequence,
          players: safePlayers,
          createdAt: room.createdAt,
        },
      })
      .catch((err) => {
        console.error('[rooms] Snapshot persist failed:', err instanceof Error ? err.message : 'UNKNOWN');
      });
  }

  public cleanupExpiredRooms(onExpire?: (roomCode: string) => void): string[] {
    const ts = this.now();
    const expired: string[] = [];
    for (const [code, room] of this.rooms) {
      const last = this.lastActivity.get(code) ?? room.createdAt;
      const idleMs = ts - last;
      if (room.phase === 'LOBBY' && idleMs >= this.lobbyTtlMs) {
        expired.push(code);
      } else if (room.phase === 'FINISHED' && idleMs >= this.finishedTtlMs) {
        expired.push(code);
      } else if (
        (room.phase === 'PLAYING' || room.phase === 'TIEBREAKER') &&
        room.players.every((p) => !p.connected) &&
        idleMs >= this.disconnectedActiveTtlMs
      ) {
        expired.push(code);
      }
    }
    for (const code of expired) {
      this.rooms.delete(code);
      this.lastActivity.delete(code);
      onExpire?.(code);
      void this.roomRepository.markExpired(code).catch(() => {});
    }
    if (expired.length > 0) {
      void this.roomRepository.deleteExpiredBefore(new Date(ts)).catch(() => {});
    }
    return expired;
  }

  public startCleanupLoop(intervalMs = 5 * 60 * 1000, onExpire?: (roomCode: string) => void): void {
    if (this.cleanupTimer) return;
    this.cleanupTimer = setInterval(() => {
      this.cleanupExpiredRooms(onExpire);
    }, intervalMs);
    this.cleanupTimer.unref();
  }

  public stopCleanupLoop(): void {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
      this.cleanupTimer = null;
    }
  }

  private generateRoomCode(): string {
    for (let attempt = 0; attempt < 50; attempt++) {
      let code = '';
      const bytes = crypto.randomBytes(6);
      for (let i = 0; i < 6; i++) {
        code += ROOM_CODE_ALPHABET[bytes[i] % ROOM_CODE_ALPHABET.length];
      }
      if (!this.rooms.has(code)) {
        return code;
      }
    }
    throw new GameRuleError('ROOM_CODE_EXHAUSTED', 'No se pudo generar un código de sala único.');
  }

  private generateId(prefix: string): string {
    return `${prefix}_${crypto.randomBytes(8).toString('hex')}`;
  }

  private generateToken(): string {
    return crypto.randomBytes(24).toString('hex');
  }

  /**
   * Serializes mutations on a specific room atomically so concurrent player actions
   * cannot interleave or execute out of order.
   */
  public async withRoomLock<T>(roomCode: string, task: () => T | Promise<T>): Promise<T> {
    const prev = this.locks.get(roomCode) ?? Promise.resolve();
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const chained = prev.then(() => gate);
    this.locks.set(roomCode, chained);

    await prev;
    try {
      return await task();
    } finally {
      release();
      if (this.locks.get(roomCode) === chained) {
        this.locks.delete(roomCode);
      }
    }
  }

  public async createRoom(params: {
    nickname: unknown;
    avatarId: unknown;
    edition?: unknown;
    /** Strictly derived by backend auth middleware from a verified Firebase ID token, never req.body. */
    verifiedFirebaseUid?: string | null;
  }): Promise<{ credentials: SessionCredentials; state: RoomPublicState }> {
    const nickname = sanitizeNickname(params.nickname);
    const avatarId = sanitizeAvatarId(params.avatarId);
    const edition = sanitizeEdition(params.edition);
    const firebaseUid = params.verifiedFirebaseUid ?? null;

    const roomCode = this.generateRoomCode();
    const playerId = this.generateId('pl');
    const sessionToken = this.generateToken();

    return this.withRoomLock(roomCode, () => {
      if (this.rooms.size >= this.maxRooms) {
        this.cleanupExpiredRooms();
        if (this.rooms.size >= this.maxRooms) {
          throw new GameRuleError(
            'SERVER_CAPACITY',
            'El servidor alcanzó el límite máximo de salas activas. Intenta más tarde.'
          );
        }
      }
      const room = createRoomState(
        roomCode,
        {
          id: playerId,
          nickname,
          avatarId,
          firebaseUid,
          sessionToken,
        },
        this.deckProvider(edition),
        edition,
        this.ledgerOptions
      );
      this.rooms.set(roomCode, room);
      this.persistSnapshotAsync(room);

      return {
        credentials: { roomCode, playerId, sessionToken },
        state: sanitizeRoomForClient(room),
      };
    });
  }

  public async joinRoom(params: {
    roomCode: unknown;
    nickname: unknown;
    avatarId: unknown;
    /** Strictly derived by backend auth middleware from a verified Firebase ID token, never req.body. */
    verifiedFirebaseUid?: string | null;
  }): Promise<{ credentials: SessionCredentials; state: RoomPublicState }> {
    const roomCode = normalizeRoomCode(params.roomCode);
    const nickname = sanitizeNickname(params.nickname);
    const avatarId = sanitizeAvatarId(params.avatarId);
    const firebaseUid = params.verifiedFirebaseUid ?? null;

    return this.withRoomLock(roomCode, () => {
      const room = this.rooms.get(roomCode);
      if (!room) {
        throw new GameRuleError('ROOM_NOT_FOUND', `No existe ninguna sala activa con el código ${roomCode}.`);
      }

      const playerId = this.generateId('pl');
      const sessionToken = this.generateToken();
      addPlayerToRoom(room, {
        id: playerId,
        nickname,
        avatarId,
        firebaseUid,
        sessionToken,
      });
      this.persistSnapshotAsync(room);

      return {
        credentials: { roomCode, playerId, sessionToken },
        state: sanitizeRoomForClient(room),
      };
    });
  }

  public verifySession(roomCodeRaw: unknown, playerIdRaw: unknown, tokenRaw: unknown): {
    roomCode: string;
    playerId: string;
    firebaseUid: string | null;
    state: RoomPublicState;
  } {
    const roomCode = normalizeRoomCode(roomCodeRaw);
    const room = this.rooms.get(roomCode);
    if (!room) {
      throw new GameRuleError('ROOM_NOT_FOUND', 'La sala ya no existe.');
    }
    if (typeof playerIdRaw !== 'string' || typeof tokenRaw !== 'string') {
      throw new GameRuleError('UNAUTHORIZED', 'Credenciales de sesión inválidas.');
    }
    const player = room.players.find((p) => p.id === playerIdRaw);
    if (!player || player.leftVoluntarily) {
      throw new GameRuleError('PLAYER_NOT_FOUND', 'Tu asiento ya no está en esta sala.');
    }
    const expectedHash = player.sessionTokenHash ?? hashSessionToken(player.sessionToken);
    const actualHash = hashSessionToken(tokenRaw);
    const expectedBuf = Buffer.from(expectedHash, 'hex');
    const actualBuf = Buffer.from(actualHash, 'hex');
    if (expectedBuf.length !== actualBuf.length || !crypto.timingSafeEqual(expectedBuf, actualBuf)) {
      throw new GameRuleError('UNAUTHORIZED', 'Token de sesión inválido.');
    }
    return {
      roomCode,
      playerId: player.id,
      firebaseUid: player.firebaseUid,
      state: sanitizeRoomForClient(room),
    };
  }

  private reconstructRoomFromSnapshot(snapshot: PersistedRoomSnapshot): ServerRoomState | null {
    if (
      snapshot.phase !== 'LOBBY' &&
      snapshot.phase !== 'PLAYING' &&
      snapshot.phase !== 'TIEBREAKER'
    ) {
      return null;
    }
    if (snapshot.expiresAt.getTime() <= this.now()) {
      return null;
    }
    const raw = snapshot.stateJson;
    if (!raw || typeof raw !== 'object') return null;

    const edition = raw.edition === 'manga' ? 'manga' : raw.edition === 'classic' ? 'classic' : null;
    if (!edition || edition !== snapshot.edition) return null;

    const deckTemplate = this.deckProvider(edition);
    const cardById = new Map<string, DeckCardRecord>();
    for (const c of deckTemplate) {
      cardById.set(c.id, { ...c });
    }

    const resolveIds = (value: unknown): DeckCardRecord[] | null => {
      if (!Array.isArray(value)) return null;
      const out: DeckCardRecord[] = [];
      for (const id of value) {
        if (typeof id !== 'string') return null;
        const found = cardById.get(id);
        if (!found) return null;
        out.push({ ...found });
      }
      return out;
    };

    if (!Array.isArray(raw.players) || raw.players.length === 0 || raw.players.length > 6) {
      return null;
    }

    const players: ServerRoomState['players'] = [];
    for (const p of raw.players) {
      if (!p || typeof p !== 'object') return null;
      const rec = p as Record<string, unknown>;
      if (
        typeof rec.id !== 'string' ||
        typeof rec.nickname !== 'string' ||
        typeof rec.sessionTokenHash !== 'string' ||
        !/^[a-f0-9]{64}$/i.test(rec.sessionTokenHash)
      ) {
        return null;
      }
      const hand = resolveIds(rec.handIds ?? []);
      if (!hand) return null;
      players.push({
        id: rec.id,
        nickname: sanitizeNickname(rec.nickname),
        avatarId: sanitizeAvatarId(rec.avatarId),
        firebaseUid: typeof rec.firebaseUid === 'string' ? rec.firebaseUid : null,
        // Never keep or expose plaintext tokens on rehydrated seats
        sessionToken: '',
        sessionTokenHash: rec.sessionTokenHash.toLowerCase(),
        ready: Boolean(rec.ready),
        // Require fresh WebSocket authentication after restart
        connected: false,
        leftVoluntarily: Boolean(rec.leftVoluntarily),
        eliminated: Boolean(rec.eliminated),
        seatIndex: typeof rec.seatIndex === 'number' ? rec.seatIndex : players.length,
        hand,
        tiebreakerOutcome:
          rec.tiebreakerOutcome === 'PENDING' ||
          rec.tiebreakerOutcome === 'CORRECT' ||
          rec.tiebreakerOutcome === 'FAILED'
            ? rec.tiebreakerOutcome
            : null,
      });
    }

    const timeline = resolveIds(raw.timelineIds ?? []);
    const drawPile = resolveIds(raw.drawPileIds ?? []);
    const discardPile = resolveIds(raw.discardPileIds ?? []);
    if (!timeline || !drawPile || !discardPile) return null;

    const roundTurnOrder = Array.isArray(raw.roundTurnOrder)
      ? raw.roundTurnOrder.filter((id): id is string => typeof id === 'string')
      : [];
    const turnPointer =
      typeof raw.turnPointer === 'number' && Number.isInteger(raw.turnPointer) && raw.turnPointer >= 0
        ? raw.turnPointer
        : 0;

    if (
      typeof raw.hostId !== 'string' ||
      typeof raw.startingPlayerId !== 'string' ||
      !players.some((p) => p.id === raw.hostId) ||
      !players.some((p) => p.id === raw.startingPlayerId)
    ) {
      return null;
    }

    return {
      roomCode: snapshot.roomCode,
      edition,
      version: Math.max(1, Number(raw.version ?? snapshot.version)),
      phase: snapshot.phase,
      hostId: raw.hostId,
      startingPlayerId: raw.startingPlayerId,
      players,
      roundTurnOrder,
      turnPointer,
      roundNumber: typeof raw.roundNumber === 'number' ? raw.roundNumber : 0,
      tiebreakerRound: typeof raw.tiebreakerRound === 'number' ? raw.tiebreakerRound : 0,
      timeline,
      drawPile,
      discardPile,
      lastDiscardedCard: null,
      lastMove: null,
      winnerId: null,
      tiedWinnerIds: [],
      finishReason: null,
      hadTiebreaker: Boolean(raw.hadTiebreaker),
      matchSequence: typeof raw.matchSequence === 'number' ? raw.matchSequence : 0,
      processedActionIds: new ActionIdLedger(this.ledgerOptions),
      deckTemplate,
      createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : this.now(),
    };
  }

  /**
   * Safely rehydrates a single active room from persistent storage if NOT already active in memory.
   * Never overwrites live in-memory rooms and ignores expired, finished, or corrupt snapshots.
   */
  public async rehydrateRoom(roomCodeRaw: unknown): Promise<boolean> {
    let roomCode: string;
    try {
      roomCode = normalizeRoomCode(roomCodeRaw);
    } catch {
      return false;
    }
    if (this.rooms.has(roomCode)) {
      return false;
    }
    return this.withRoomLock(roomCode, async () => {
      if (this.rooms.has(roomCode)) {
        return false;
      }
      const snapshot = await this.roomRepository.loadSnapshot(roomCode, new Date(this.now()));
      if (!snapshot) return false;
      let restored: ServerRoomState | null = null;
      try {
        restored = this.reconstructRoomFromSnapshot(snapshot);
      } catch {
        return false;
      }
      if (!restored) return false;
      this.rooms.set(roomCode, restored);
      this.lastActivity.set(roomCode, this.now());
      return true;
    });
  }

  public async rehydrateAllActiveRooms(): Promise<number> {
    const snapshots = await this.roomRepository.loadActiveSnapshots(new Date(this.now()));
    let restoredCount = 0;
    for (const snapshot of snapshots) {
      if (this.rooms.has(snapshot.roomCode)) continue;
      if (this.rooms.size >= this.maxRooms) break;
      let restored: ServerRoomState | null = null;
      try {
        restored = this.reconstructRoomFromSnapshot(snapshot);
      } catch {
        continue;
      }
      if (!restored) continue;
      this.rooms.set(snapshot.roomCode, restored);
      this.lastActivity.set(snapshot.roomCode, this.now());
      restoredCount += 1;
    }
    return restoredCount;
  }

  public async verifySessionWithRehydration(
    roomCodeRaw: unknown,
    playerIdRaw: unknown,
    tokenRaw: unknown
  ): Promise<{
    roomCode: string;
    playerId: string;
    firebaseUid: string | null;
    state: RoomPublicState;
  }> {
    const roomCode = normalizeRoomCode(roomCodeRaw);
    if (!this.rooms.has(roomCode)) {
      await this.rehydrateRoom(roomCode).catch(() => false);
    }
    return this.verifySession(roomCode, playerIdRaw, tokenRaw);
  }

  public verifyActiveSeat(roomCodeRaw: unknown, playerIdRaw: unknown): {
    roomCode: string;
    playerId: string;
    state: RoomPublicState;
  } {
    const roomCode = normalizeRoomCode(roomCodeRaw);
    const room = this.rooms.get(roomCode);
    if (!room) {
      throw new GameRuleError('ROOM_NOT_FOUND', 'La sala ya no existe.');
    }
    const player = room.players.find((p) => p.id === playerIdRaw);
    if (!player || player.leftVoluntarily) {
      throw new GameRuleError('PLAYER_NOT_FOUND', 'Tu asiento ya no está en esta sala.');
    }
    return {
      roomCode,
      playerId: player.id,
      state: sanitizeRoomForClient(room),
    };
  }

  public async setPlayerConnected(
    roomCode: string,
    playerId: string,
    connected: boolean
  ): Promise<RoomPublicState | null> {
    return this.withRoomLock(roomCode, () => {
      const room = this.rooms.get(roomCode);
      if (!room) return null;
      const player = room.players.find((p) => p.id === playerId);
      if (!player || player.leftVoluntarily) return null;
      if (player.connected !== connected) {
        player.connected = connected;
        room.version += 1;
      }
      return sanitizeRoomForClient(room);
    });
  }

  public async setReady(
    roomCode: string,
    playerId: string,
    ready: boolean
  ): Promise<RoomPublicState> {
    return this.withRoomLock(roomCode, () => {
      const room = this.rooms.get(roomCode);
      if (!room) throw new GameRuleError('ROOM_NOT_FOUND', 'La sala ya no existe.');
      setPlayerReady(room, playerId, Boolean(ready));
      const state = sanitizeRoomForClient(room);
      this.persistSnapshotAsync(room);
      return state;
    });
  }

  public async setStartingPlayer(
    roomCode: string,
    requesterId: string,
    targetPlayerId: string
  ): Promise<RoomPublicState> {
    return this.withRoomLock(roomCode, () => {
      const room = this.rooms.get(roomCode);
      if (!room) throw new GameRuleError('ROOM_NOT_FOUND', 'La sala ya no existe.');
      setStartingPlayer(room, requesterId, targetPlayerId);
      return sanitizeRoomForClient(room);
    });
  }

  public async startGame(
    roomCode: string,
    requesterId: string,
    actionId: string
  ): Promise<RoomPublicState> {
    return this.withRoomLock(roomCode, () => {
      const room = this.rooms.get(roomCode);
      if (!room) throw new GameRuleError('ROOM_NOT_FOUND', 'La sala ya no existe.');
      startGame(room, requesterId, actionId, this.rng);
      this.persistSnapshotAsync(room);
      return sanitizeRoomForClient(room);
    });
  }

  public async playCard(
    roomCode: string,
    playerId: string,
    cardId: string,
    insertIndex: number,
    actionId: string
  ): Promise<{ state: RoomPublicState; move: LastMoveResult }> {
    let finishedResult: OfficialMatchResult | null = null;
    const output = await this.withRoomLock(roomCode, () => {
      const room = this.rooms.get(roomCode);
      if (!room) throw new GameRuleError('ROOM_NOT_FOUND', 'La sala ya no existe.');
      const phaseBefore = room.phase;
      const move = playCard(room, playerId, cardId, insertIndex, actionId, this.rng);
      this.persistSnapshotAsync(room);
      if (phaseBefore !== 'FINISHED' && room.phase === 'FINISHED') {
        const winner = room.players.find((p) => p.id === room.winnerId);
        const tiedNames = room.tiedWinnerIds
          .map((id) => room.players.find((p) => p.id === id)?.nickname)
          .filter((n): n is string => Boolean(n));
        const winnerSet = new Set(
          room.winnerId ? [room.winnerId] : room.tiedWinnerIds
        );
        finishedResult = {
          matchId: `m_${room.roomCode}_${room.createdAt}_${room.matchSequence}`,
          roomCode: room.roomCode,
          edition: room.edition,
          winnerNickname:
            winner?.nickname ??
            (tiedNames.length >= 2 ? `Empate: ${tiedNames.join(' y ')}` : 'Campeón'),
          finishReason: room.finishReason ?? 'NORMAL',
          playerCount: room.players.length,
          roundsPlayed: Math.max(1, room.roundNumber),
          timelineCount: Math.max(1, room.timeline.length),
          hadTiebreaker: room.hadTiebreaker,
          participants: room.players.map((p) => ({
            firebaseUid: p.firebaseUid,
            nickname: p.nickname,
            avatarId: p.avatarId,
            won: winnerSet.has(p.id),
          })),
        };
      }
      return {
        state: sanitizeRoomForClient(room),
        move,
      };
    });

    if (finishedResult) {
      await this.statsStore.recordFinishedMatch(finishedResult).catch((err) => {
        console.error('[stats] Failed to record official match:', err instanceof Error ? err.message : 'UNKNOWN');
      });
    }

    return output;
  }

  public async rematch(
    roomCode: string,
    requesterId: string,
    actionId: string
  ): Promise<RoomPublicState> {
    return this.withRoomLock(roomCode, () => {
      const room = this.rooms.get(roomCode);
      if (!room) throw new GameRuleError('ROOM_NOT_FOUND', 'La sala ya no existe.');
      resetRoomForRematch(room, requesterId, actionId);
      return sanitizeRoomForClient(room);
    });
  }

  public async leaveRoom(
    roomCode: string,
    playerId: string
  ): Promise<{ closed: boolean; state: RoomPublicState | null }> {
    return this.withRoomLock(roomCode, () => {
      const room = this.rooms.get(roomCode);
      if (!room) return { closed: true, state: null };
      const empty = removePlayerFromLobby(room, playerId);
      if (empty) {
        this.rooms.delete(roomCode);
        this.lastActivity.delete(roomCode);
        void this.roomRepository.markExpired(roomCode).catch(() => {});
        return { closed: true, state: null };
      }
      this.persistSnapshotAsync(room);
      return { closed: false, state: sanitizeRoomForClient(room) };
    });
  }

  public getPublicState(roomCode: string): RoomPublicState | null {
    const room = this.rooms.get(roomCode);
    return room ? sanitizeRoomForClient(room) : null;
  }

  public getRoomCount(): number {
    return this.rooms.size;
  }
}
