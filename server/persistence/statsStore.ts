import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import type { AvatarId, FinishReason, GameEdition } from '../../shared/types.ts';
import { getFirebaseAdminApp } from '../security/firebaseAdmin.ts';

export interface OfficialParticipantOutcome {
  firebaseUid: string | null;
  nickname: string;
  avatarId: AvatarId;
  won: boolean;
}

export interface OfficialMatchResult {
  /** Deterministic idempotency key derived strictly by the server */
  matchId: string;
  roomCode: string;
  edition: GameEdition;
  winnerNickname: string;
  finishReason: FinishReason;
  playerCount: number;
  roundsPlayed: number;
  timelineCount: number;
  hadTiebreaker: boolean;
  participants: OfficialParticipantOutcome[];
}

/**
 * Pluggable server-authoritative persistence boundary.
 * Phase 1 uses FirestoreAdminStatsStore; Phase 2 swaps this for NeonStatsStore
 * without changing gameEngine or client components.
 */
export interface StatsStore {
  recordFinishedMatch(result: OfficialMatchResult): Promise<{ recorded: boolean }>;
}

export class NoopStatsStore implements StatsStore {
  public async recordFinishedMatch(_result: OfficialMatchResult): Promise<{ recorded: boolean }> {
    return { recorded: false };
  }
}

export class FirestoreAdminStatsStore implements StatsStore {
  private readonly databaseId: string | undefined;

  constructor(databaseId?: string) {
    this.databaseId = databaseId;
  }

  public async recordFinishedMatch(result: OfficialMatchResult): Promise<{ recorded: boolean }> {
    const app = getFirebaseAdminApp();
    if (!app) {
      return { recorded: false };
    }

    const db = this.databaseId ? getFirestore(app, this.databaseId) : getFirestore(app);
    const authenticated = result.participants.filter(
      (p): p is OfficialParticipantOutcome & { firebaseUid: string } => Boolean(p.firebaseUid)
    );
    if (authenticated.length === 0) {
      return { recorded: false };
    }

    // Deduplicate participants by uid so one user can never be double-counted
    const uniqueByUid = new Map<string, OfficialParticipantOutcome & { firebaseUid: string }>();
    for (const p of authenticated) {
      if (!uniqueByUid.has(p.firebaseUid)) {
        uniqueByUid.set(p.firebaseUid, p);
      }
    }

    const matchLockRef = db.collection('officialMatches').doc(result.matchId);

    const recorded = await db.runTransaction(async (tx) => {
      const existing = await tx.get(matchLockRef);
      if (existing.exists) {
        return false; // Idempotent replay protection
      }

      tx.set(matchLockRef, {
        matchId: result.matchId,
        roomCode: result.roomCode,
        edition: result.edition,
        winnerNickname: result.winnerNickname.slice(0, 24),
        finishReason: result.finishReason,
        playerCount: Math.max(2, Math.min(6, result.playerCount)),
        roundsPlayed: Math.max(1, Math.min(100, result.roundsPlayed)),
        timelineCount: Math.max(1, Math.min(55, result.timelineCount)),
        hadTiebreaker: Boolean(result.hadTiebreaker),
        participantUids: Array.from(uniqueByUid.keys()),
        createdAt: FieldValue.serverTimestamp(),
      });

      for (const participant of uniqueByUid.values()) {
        const userRef = db.collection('users').doc(participant.firebaseUid);
        const userSnap = await tx.get(userRef);
        if (!userSnap.exists) {
          tx.set(userRef, {
            uid: participant.firebaseUid,
            nickname: participant.nickname.slice(0, 24),
            avatarId: participant.avatarId,
            gamesPlayed: 1,
            gamesWon: participant.won ? 1 : 0,
            createdAt: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp(),
          });
        } else {
          tx.update(userRef, {
            gamesPlayed: FieldValue.increment(1),
            ...(participant.won ? { gamesWon: FieldValue.increment(1) } : {}),
            updatedAt: FieldValue.serverTimestamp(),
          });
        }

        const historyDocId = `${result.matchId}_${participant.firebaseUid}`.slice(0, 128);
        const historyRef = db.collection('matchHistory').doc(historyDocId);
        tx.set(historyRef, {
          matchId: historyDocId,
          ownerUid: participant.firebaseUid,
          roomCode: result.roomCode,
          edition: result.edition,
          winnerNickname: result.winnerNickname.slice(0, 24),
          playerCount: Math.max(2, Math.min(6, result.playerCount)),
          roundsPlayed: Math.max(1, Math.min(100, result.roundsPlayed)),
          timelineCount: Math.max(1, Math.min(55, result.timelineCount)),
          hadTiebreaker: Boolean(result.hadTiebreaker),
          createdAt: FieldValue.serverTimestamp(),
        });
      }

      return true;
    });

    return { recorded };
  }
}
