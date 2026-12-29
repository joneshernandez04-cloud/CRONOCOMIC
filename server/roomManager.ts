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

export class RoomManager {
  private readonly rooms = new Map<string, ServerRoomState>();
  private readonly locks = new Map<string, Promise<unknown>>();
  private readonly deckProvider: (edition: GameEdition) => DeckCardRecord[];
  private readonly rng: RngFn;

  constructor(
    deckProvider: (edition: GameEdition) => DeckCardRecord[] = getDeckCardsForEdition,
    rng: RngFn = Math.random
  ) {
    this.deckProvider = deckProvider;
    this.rng = rng;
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
    firebaseUid?: unknown;
  }): Promise<{ credentials: SessionCredentials; state: RoomPublicState }> {
    const nickname = sanitizeNickname(params.nickname);
    const avatarId = sanitizeAvatarId(params.avatarId);
    const edition = sanitizeEdition(params.edition);
    const firebaseUid =
      typeof params.firebaseUid === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(params.firebaseUid)
        ? params.firebaseUid
        : null;

    const roomCode = this.generateRoomCode();
    const playerId = this.generateId('pl');
    const sessionToken = this.generateToken();

    return this.withRoomLock(roomCode, () => {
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
        edition
      );
      this.rooms.set(roomCode, room);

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
    firebaseUid?: unknown;
  }): Promise<{ credentials: SessionCredentials; state: RoomPublicState }> {
    const roomCode = normalizeRoomCode(params.roomCode);
    const nickname = sanitizeNickname(params.nickname);
    const avatarId = sanitizeAvatarId(params.avatarId);
    const firebaseUid =
      typeof params.firebaseUid === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(params.firebaseUid)
        ? params.firebaseUid
        : null;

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

      return {
        credentials: { roomCode, playerId, sessionToken },
        state: sanitizeRoomForClient(room),
      };
    });
  }

  public verifySession(roomCodeRaw: unknown, playerIdRaw: unknown, tokenRaw: unknown): {
    roomCode: string;
    playerId: string;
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
    const expectedBuf = Buffer.from(player.sessionToken);
    const actualBuf = Buffer.from(tokenRaw);
    if (expectedBuf.length !== actualBuf.length || !crypto.timingSafeEqual(expectedBuf, actualBuf)) {
      throw new GameRuleError('UNAUTHORIZED', 'Token de sesión inválido.');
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
      return sanitizeRoomForClient(room);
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
    return this.withRoomLock(roomCode, () => {
      const room = this.rooms.get(roomCode);
      if (!room) throw new GameRuleError('ROOM_NOT_FOUND', 'La sala ya no existe.');
      const move = playCard(room, playerId, cardId, insertIndex, actionId, this.rng);
      return {
        state: sanitizeRoomForClient(room),
        move,
      };
    });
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
        return { closed: true, state: null };
      }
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
