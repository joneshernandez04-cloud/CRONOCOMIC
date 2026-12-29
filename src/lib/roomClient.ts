import type {
  AvatarId,
  ClientWSMessage,
  GameEdition,
  RoomPublicState,
  ServerWSMessage,
  SessionCredentials,
} from '../../shared/types';

export type ConnectionStatus = 'DISCONNECTED' | 'CONNECTING' | 'CONNECTED' | 'RECONNECTING';

export interface ApiUserProfile {
  uid: string;
  nickname: string;
  avatarId: AvatarId;
  gamesPlayed: number;
  gamesWon: number;
}

export interface ApiMatchRecord {
  matchId: string;
  roomCode: string;
  edition: GameEdition;
  winnerNickname: string;
  playerCount: number;
  roundsPlayed: number;
  timelineCount: number;
  hadTiebreaker: boolean;
}

export async function apiGetMyProfile(idToken: string): Promise<ApiUserProfile | null> {
  const res = await fetch('/api/me/profile', {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { profile?: ApiUserProfile | null };
  return data.profile ?? null;
}

export async function apiUpdateMyProfile(
  idToken: string,
  nickname: string,
  avatarId: AvatarId
): Promise<ApiUserProfile | null> {
  const res = await fetch('/api/me/profile', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ nickname, avatarId }),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { profile?: ApiUserProfile | null };
  return data.profile ?? null;
}

export async function apiGetMyMatches(
  idToken: string,
  limit = 6
): Promise<ApiMatchRecord[]> {
  const res = await fetch(`/api/me/matches?limit=${encodeURIComponent(String(limit))}`, {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (!res.ok) return [];
  const data = (await res.json()) as { matches?: ApiMatchRecord[] };
  return Array.isArray(data.matches) ? data.matches : [];
}

export async function apiCreateRoom(params: {
  nickname: string;
  avatarId: AvatarId;
  edition: GameEdition;
  idToken?: string | null;
}): Promise<{ credentials: SessionCredentials; state: RoomPublicState; wsTicket?: string }> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (params.idToken) {
    headers.Authorization = `Bearer ${params.idToken}`;
  }
  const res = await fetch('/api/rooms', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      nickname: params.nickname,
      avatarId: params.avatarId,
      edition: params.edition,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'No se pudo crear la sala.');
  }
  return data;
}

export async function apiJoinRoom(params: {
  roomCode: string;
  nickname: string;
  avatarId: AvatarId;
  idToken?: string | null;
}): Promise<{ credentials: SessionCredentials; state: RoomPublicState; wsTicket?: string }> {
  const code = encodeURIComponent(params.roomCode.trim().toUpperCase());
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (params.idToken) {
    headers.Authorization = `Bearer ${params.idToken}`;
  }
  const res = await fetch(`/api/rooms/${code}/join`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      nickname: params.nickname,
      avatarId: params.avatarId,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'No se pudo entrar en la sala.');
  }
  return data;
}

export class ApiRequestError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
    this.name = 'ApiRequestError';
  }
}

const ACTIVE_SESSION_STORAGE_KEY = 'cronocomic_active_session';

export function saveActiveSession(creds: SessionCredentials): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(
      ACTIVE_SESSION_STORAGE_KEY,
      JSON.stringify({
        roomCode: creds.roomCode,
        playerId: creds.playerId,
        sessionToken: creds.sessionToken,
      })
    );
  } catch {
    // Ignore storage unavailability
  }
}

export function loadActiveSession(): SessionCredentials | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(ACTIVE_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SessionCredentials> | null;
    if (
      !parsed ||
      typeof parsed.roomCode !== 'string' ||
      typeof parsed.playerId !== 'string' ||
      typeof parsed.sessionToken !== 'string'
    ) {
      clearActiveSession();
      return null;
    }
    const roomCode = parsed.roomCode.trim().toUpperCase();
    const playerId = parsed.playerId.trim();
    const sessionToken = parsed.sessionToken.trim();
    if (!/^[A-Z0-9]{6}$/.test(roomCode) || !playerId || !sessionToken) {
      clearActiveSession();
      return null;
    }
    return { roomCode, playerId, sessionToken };
  } catch {
    clearActiveSession();
    return null;
  }
}

export function clearActiveSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage unavailability
  }
}

export async function apiVerifySession(
  creds: SessionCredentials
): Promise<{ state: RoomPublicState; wsTicket?: string }> {
  const code = encodeURIComponent(creds.roomCode.trim().toUpperCase());
  const res = await fetch(`/api/rooms/${code}/session`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      playerId: creds.playerId,
      sessionToken: creds.sessionToken,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiRequestError(
      res.status,
      typeof data.code === 'string' ? data.code : 'SESSION_ERROR',
      typeof data.message === 'string' ? data.message : 'No se pudo recuperar la sesión de sala.'
    );
  }
  return data;
}

export function generateActionId(prefix = 'act'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

interface RoomSocketCallbacks {
  onState: (state: RoomPublicState) => void;
  onError: (code: string, message: string) => void;
  onStatusChange: (status: ConnectionStatus) => void;
}

/**
 * Manages real-time WebSocket connection to the authoritative room server
 * with automatic exponential-backoff reconnection and heartbeat pings.
 */
export class RoomSocketClient {
  private ws: WebSocket | null = null;
  private creds: SessionCredentials | null = null;
  private initialTicket: string | null = null;
  private callbacks: RoomSocketCallbacks;
  private reconnectTimer: number | null = null;
  private pingTimer: number | null = null;
  private attempt = 0;
  private manuallyClosed = false;

  constructor(callbacks: RoomSocketCallbacks) {
    this.callbacks = callbacks;
  }

  public connect(creds: SessionCredentials, wsTicket?: string | null): void {
    this.creds = creds;
    this.initialTicket = wsTicket ?? null;
    this.manuallyClosed = false;
    this.attempt = 0;
    void this.openSocket();
  }

  private getWsUrl(): string {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${protocol}//${window.location.host}/ws`;
  }

  private async openSocket(): Promise<void> {
    if (!this.creds || this.manuallyClosed) return;
    this.cleanupTimers();
    this.callbacks.onStatusChange(this.attempt === 0 ? 'CONNECTING' : 'RECONNECTING');

    let ticket = this.initialTicket;
    this.initialTicket = null;
    if (!ticket) {
      try {
        const res = await apiVerifySession(this.creds);
        ticket = res.wsTicket ?? null;
      } catch {
        if (!this.manuallyClosed) {
          this.scheduleReconnect();
        }
        return;
      }
    }
    if (!ticket || this.manuallyClosed || !this.creds) {
      if (!this.manuallyClosed) this.scheduleReconnect();
      return;
    }

    const socket = new WebSocket(this.getWsUrl());
    this.ws = socket;

    socket.addEventListener('open', () => {
      if (this.ws !== socket || !this.creds) return;
      this.attempt = 0;
      this.callbacks.onStatusChange('CONNECTED');
      this.send({
        type: 'AUTH_ROOM',
        roomCode: this.creds.roomCode,
        wsTicket: ticket,
      });

      this.pingTimer = window.setInterval(() => {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
          this.send({ type: 'PING' });
        }
      }, 25000);
    });

    socket.addEventListener('message', (event) => {
      try {
        const msg = JSON.parse(String(event.data)) as ServerWSMessage;
        if (msg.type === 'ROOM_STATE') {
          this.callbacks.onState(msg.state);
        } else if (msg.type === 'ACTION_ERROR') {
          this.callbacks.onError(msg.code, msg.message);
        } else if (msg.type === 'ROOM_CLOSED') {
          this.callbacks.onError('ROOM_CLOSED', msg.reason);
        }
      } catch {
        // Ignore malformed messages
      }
    });

    socket.addEventListener('close', () => {
      if (this.ws !== socket) return;
      this.cleanupTimers();
      this.ws = null;
      if (this.manuallyClosed) {
        this.callbacks.onStatusChange('DISCONNECTED');
        return;
      }
      this.scheduleReconnect();
    });

    socket.addEventListener('error', () => {
      // Close event handles reconnect
    });
  }

  private scheduleReconnect(): void {
    if (this.manuallyClosed || !this.creds) return;
    this.attempt += 1;
    const delayMs = Math.min(6000, 600 * Math.pow(1.6, Math.min(this.attempt - 1, 5)));
    this.callbacks.onStatusChange('RECONNECTING');
    this.reconnectTimer = window.setTimeout(() => {
      this.openSocket();
    }, delayMs);
  }

  private cleanupTimers(): void {
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.pingTimer !== null) {
      window.clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  public send(msg: ClientWSMessage): boolean {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      return false;
    }
    this.ws.send(JSON.stringify(msg));
    return true;
  }

  public disconnect(sendLeave = false): void {
    this.manuallyClosed = true;
    this.cleanupTimers();
    if (sendLeave && this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.send({ type: 'LEAVE_ROOM' });
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.creds = null;
    this.callbacks.onStatusChange('DISCONNECTED');
  }
}
