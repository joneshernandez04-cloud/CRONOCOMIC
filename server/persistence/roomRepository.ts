import crypto from 'node:crypto';
import type { GameEdition, GamePhase } from '../../shared/types.ts';
import type { SqlPool } from './neonDb.ts';

export interface PersistedRoomSnapshot {
  roomCode: string;
  edition: GameEdition;
  phase: GamePhase | 'EXPIRED';
  version: number;
  stateJson: Record<string, unknown>;
  expiresAt: Date;
}

export interface RoomRepository {
  saveSnapshot(snapshot: PersistedRoomSnapshot): Promise<void>;
  loadSnapshot(roomCode: string, now?: Date): Promise<PersistedRoomSnapshot | null>;
  loadActiveSnapshots(now?: Date): Promise<PersistedRoomSnapshot[]>;
  markExpired(roomCode: string): Promise<void>;
  deleteExpiredBefore(now: Date): Promise<number>;
}

export function hashSessionToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export class NoopRoomRepository implements RoomRepository {
  public async saveSnapshot(_snapshot: PersistedRoomSnapshot): Promise<void> {}
  public async loadSnapshot(_roomCode: string, _now?: Date): Promise<PersistedRoomSnapshot | null> {
    return null;
  }
  public async loadActiveSnapshots(_now?: Date): Promise<PersistedRoomSnapshot[]> {
    return [];
  }
  public async markExpired(_roomCode: string): Promise<void> {}
  public async deleteExpiredBefore(_now: Date): Promise<number> {
    return 0;
  }
}

/**
 * Optimistic-versioned room snapshot repository backed by Neon PostgreSQL.
 * Callers MUST hash session tokens (SHA-256) before putting player data into stateJson.
 */
export class NeonRoomRepository implements RoomRepository {
  private readonly pool: SqlPool;

  constructor(pool: SqlPool) {
    this.pool = pool;
  }

  public async saveSnapshot(snapshot: PersistedRoomSnapshot): Promise<void> {
    await this.pool.query(
      `INSERT INTO active_rooms (room_code, edition, phase, version, state_json, last_activity_at, expires_at, updated_at)
       VALUES ($1, $2, $3, $4, $5::jsonb, NOW(), $6, NOW())
       ON CONFLICT (room_code) DO UPDATE
       SET phase = EXCLUDED.phase,
           version = EXCLUDED.version,
           state_json = EXCLUDED.state_json,
           last_activity_at = NOW(),
           expires_at = EXCLUDED.expires_at,
           updated_at = NOW()
       WHERE active_rooms.version <= EXCLUDED.version`,
      [
        snapshot.roomCode,
        snapshot.edition,
        snapshot.phase,
        snapshot.version,
        JSON.stringify(snapshot.stateJson),
        snapshot.expiresAt.toISOString(),
      ]
    );
  }

  public async loadSnapshot(
    roomCode: string,
    now: Date = new Date()
  ): Promise<PersistedRoomSnapshot | null> {
    const res = await this.pool.query(
      `SELECT room_code, edition, phase, version, state_json, expires_at
       FROM active_rooms
       WHERE room_code = $1
         AND phase IN ('LOBBY', 'PLAYING', 'TIEBREAKER')
         AND expires_at > $2
       LIMIT 1`,
      [roomCode, now.toISOString()]
    );
    if (!res.rows || res.rows.length === 0) return null;
    const row = res.rows[0];
    return {
      roomCode: String(row.room_code).trim(),
      edition: row.edition === 'manga' ? 'manga' : 'classic',
      phase: row.phase as GamePhase,
      version: Number(row.version),
      stateJson: (row.state_json ?? {}) as Record<string, unknown>,
      expiresAt: row.expires_at instanceof Date ? row.expires_at : new Date(String(row.expires_at)),
    };
  }

  public async loadActiveSnapshots(now: Date = new Date()): Promise<PersistedRoomSnapshot[]> {
    const res = await this.pool.query(
      `SELECT room_code, edition, phase, version, state_json, expires_at
       FROM active_rooms
       WHERE phase IN ('LOBBY', 'PLAYING', 'TIEBREAKER')
         AND expires_at > $1
       ORDER BY last_activity_at DESC`,
      [now.toISOString()]
    );
    return (res.rows || []).map((row) => ({
      roomCode: String(row.room_code).trim(),
      edition: row.edition === 'manga' ? 'manga' : 'classic',
      phase: row.phase as GamePhase,
      version: Number(row.version),
      stateJson: (row.state_json ?? {}) as Record<string, unknown>,
      expiresAt: row.expires_at instanceof Date ? row.expires_at : new Date(String(row.expires_at)),
    }));
  }

  public async markExpired(roomCode: string): Promise<void> {
    await this.pool.query(
      `UPDATE active_rooms
       SET phase = 'EXPIRED', updated_at = NOW()
       WHERE room_code = $1`,
      [roomCode]
    );
  }

  public async deleteExpiredBefore(now: Date): Promise<number> {
    const res = await this.pool.query(
      `DELETE FROM active_rooms WHERE expires_at <= $1`,
      [now.toISOString()]
    );
    return res.rowCount ?? 0;
  }
}
