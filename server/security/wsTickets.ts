import crypto from 'node:crypto';

export interface WsTicketClaims {
  roomCode: string;
  playerId: string;
  firebaseUid: string | null;
}

interface StoredTicket extends WsTicketClaims {
  expiresAt: number;
}

/**
 * Short-lived, single-use WebSocket connection ticket store.
 * Stores ONLY the SHA-256 hash of each ticket so raw secrets never sit in memory or logs.
 */
export class WsTicketStore {
  private readonly tickets = new Map<string, StoredTicket>();
  private readonly ttlMs: number;
  private readonly maxTickets: number;
  private readonly now: () => number;

  constructor(options: { ttlMs?: number; maxTickets?: number; now?: () => number } = {}) {
    this.ttlMs = options.ttlMs ?? 30_000;
    this.maxTickets = options.maxTickets ?? 5_000;
    this.now = options.now ?? Date.now;
  }

  private hashTicket(rawTicket: string): string {
    return crypto.createHash('sha256').update(rawTicket).digest('hex');
  }

  private purgeExpired(ts: number): void {
    for (const [hash, entry] of this.tickets) {
      if (entry.expiresAt <= ts) {
        this.tickets.delete(hash);
      }
    }
  }

  public issue(claims: WsTicketClaims): { ticket: string; expiresAt: number } {
    const ts = this.now();
    if (this.tickets.size >= this.maxTickets) {
      this.purgeExpired(ts);
      if (this.tickets.size >= this.maxTickets) {
        throw new Error('WS_TICKET_CAPACITY');
      }
    }
    const rawTicket = crypto.randomBytes(32).toString('base64url');
    const hash = this.hashTicket(rawTicket);
    const expiresAt = ts + this.ttlMs;
    this.tickets.set(hash, {
      roomCode: claims.roomCode,
      playerId: claims.playerId,
      firebaseUid: claims.firebaseUid,
      expiresAt,
    });
    return { ticket: rawTicket, expiresAt };
  }

  /**
   * Atomically consumes a ticket once. Rejects expired, unknown, reused, or wrong-room tickets.
   */
  public consume(rawTicket: string, expectedRoomCode: string): WsTicketClaims | null {
    const hash = this.hashTicket(rawTicket);
    const entry = this.tickets.get(hash);
    if (!entry) return null;
    // Atomic single-use removal regardless of validation outcome
    this.tickets.delete(hash);
    if (entry.expiresAt <= this.now()) return null;
    if (entry.roomCode !== expectedRoomCode) return null;
    return {
      roomCode: entry.roomCode,
      playerId: entry.playerId,
      firebaseUid: entry.firebaseUid,
    };
  }

  public size(): number {
    return this.tickets.size;
  }
}
