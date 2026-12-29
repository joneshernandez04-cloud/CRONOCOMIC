import crypto from 'node:crypto';
import type { AvatarId, GameEdition } from '../../shared/types.ts';
import type { SqlPool } from './neonDb.ts';
import type { OfficialMatchResult, StatsStore } from './statsStore.ts';

export interface UserProfileRecord {
  uid: string;
  nickname: string;
  avatarId: AvatarId;
  gamesPlayed: number;
  gamesWon: number;
}

export interface MatchHistoryRecord {
  matchId: string;
  roomCode: string;
  edition: GameEdition;
  winnerNickname: string;
  playerCount: number;
  roundsPlayed: number;
  timelineCount: number;
  hadTiebreaker: boolean;
  finishedAt: string;
}

/**
 * Server-authoritative PostgreSQL (Neon) implementation of StatsStore.
 * Strictly uses parameterized queries and idempotency_key transactions.
 */
export class NeonStatsStore implements StatsStore {
  private readonly pool: SqlPool;

  constructor(pool: SqlPool) {
    this.pool = pool;
  }

  public async recordFinishedMatch(result: OfficialMatchResult): Promise<{ recorded: boolean }> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      const matchUuid = crypto.randomUUID();
      const insertMatch = await client.query(
        `INSERT INTO matches (
          id, idempotency_key, room_code, edition, finish_reason,
          player_count, rounds_played, timeline_count, had_tiebreaker, winner_nickname
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
        ON CONFLICT (idempotency_key) DO NOTHING
        RETURNING id`,
        [
          matchUuid,
          result.matchId,
          result.roomCode,
          result.edition,
          result.finishReason,
          Math.max(2, Math.min(6, result.playerCount)),
          Math.max(1, Math.min(200, result.roundsPlayed)),
          Math.max(1, Math.min(100, result.timelineCount)),
          Boolean(result.hadTiebreaker),
          result.winnerNickname.slice(0, 64),
        ]
      );

      if (insertMatch.rowCount === 0) {
        await client.query('COMMIT');
        return { recorded: false };
      }

      const seenUids = new Set<string>();
      for (let seatIndex = 0; seatIndex < result.participants.length; seatIndex++) {
        const p = result.participants[seatIndex];
        if (p.firebaseUid) {
          await client.query(
            `INSERT INTO users (firebase_uid, nickname, avatar_id, games_played, games_won)
             VALUES ($1, $2, $3, 0, 0)
             ON CONFLICT (firebase_uid) DO NOTHING`,
            [p.firebaseUid, p.nickname.slice(0, 24), p.avatarId]
          );
          if (!seenUids.has(p.firebaseUid)) {
            seenUids.add(p.firebaseUid);
            await client.query(
              `UPDATE users
               SET games_played = games_played + 1,
                   games_won = games_won + $2,
                   updated_at = NOW()
               WHERE firebase_uid = $1`,
              [p.firebaseUid, p.won ? 1 : 0]
            );
          }
        }

        await client.query(
          `INSERT INTO match_participants (match_id, seat_index, firebase_uid, nickname, avatar_id, won)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [
            matchUuid,
            seatIndex,
            p.firebaseUid,
            p.nickname.slice(0, 24),
            p.avatarId,
            Boolean(p.won),
          ]
        );
      }

      await client.query('COMMIT');
      return { recorded: true };
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  }

  public async getUserProfile(uid: string): Promise<UserProfileRecord | null> {
    const res = await this.pool.query(
      `SELECT firebase_uid, nickname, avatar_id, games_played, games_won
       FROM users
       WHERE firebase_uid = $1`,
      [uid]
    );
    if (!res.rows || res.rows.length === 0) return null;
    const row = res.rows[0];
    return {
      uid: String(row.firebase_uid),
      nickname: String(row.nickname),
      avatarId: row.avatar_id as AvatarId,
      gamesPlayed: Number(row.games_played),
      gamesWon: Number(row.games_won),
    };
  }

  public async updateUserProfile(
    uid: string,
    nickname: string,
    avatarId: AvatarId
  ): Promise<UserProfileRecord> {
    const res = await this.pool.query(
      `INSERT INTO users (firebase_uid, nickname, avatar_id, games_played, games_won)
       VALUES ($1, $2, $3, 0, 0)
       ON CONFLICT (firebase_uid) DO UPDATE
       SET nickname = EXCLUDED.nickname,
           avatar_id = EXCLUDED.avatar_id,
           updated_at = NOW()
       RETURNING firebase_uid, nickname, avatar_id, games_played, games_won`,
      [uid, nickname.slice(0, 24), avatarId]
    );
    const row = res.rows[0];
    return {
      uid: String(row.firebase_uid),
      nickname: String(row.nickname),
      avatarId: row.avatar_id as AvatarId,
      gamesPlayed: Number(row.games_played),
      gamesWon: Number(row.games_won),
    };
  }

  public async getRecentMatches(uid: string, limitRaw = 10): Promise<MatchHistoryRecord[]> {
    const safeLimit = Math.max(1, Math.min(50, Math.floor(limitRaw)));
    const res = await this.pool.query(
      `SELECT m.id, m.room_code, m.edition, m.winner_nickname, m.player_count,
              m.rounds_played, m.timeline_count, m.had_tiebreaker, m.finished_at
       FROM matches m
       INNER JOIN match_participants mp ON mp.match_id = m.id
       WHERE mp.firebase_uid = $1
       ORDER BY m.finished_at DESC
       LIMIT $2`,
      [uid, safeLimit]
    );
    return (res.rows || []).map((row) => ({
      matchId: String(row.id),
      roomCode: String(row.room_code),
      edition: row.edition === 'manga' ? 'manga' : 'classic',
      winnerNickname: String(row.winner_nickname),
      playerCount: Number(row.player_count),
      roundsPlayed: Number(row.rounds_played),
      timelineCount: Number(row.timeline_count),
      hadTiebreaker: Boolean(row.had_tiebreaker),
      finishedAt: row.finished_at instanceof Date ? row.finished_at.toISOString() : String(row.finished_at),
    }));
  }
}
