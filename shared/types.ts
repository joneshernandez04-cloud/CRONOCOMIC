export type CardCategory = 'inventos' | 'ciencia' | 'arte' | 'hitos';

export type AvatarId =
  | 'explorer'
  | 'inventor'
  | 'artist'
  | 'scientist'
  | 'chrononaut'
  | 'detective';

export type GamePhase = 'LOBBY' | 'PLAYING' | 'TIEBREAKER' | 'FINISHED';

export type TiebreakerOutcome = 'PENDING' | 'CORRECT' | 'FAILED' | null;

export type DateCertaintyLevel =
  | 'exacta'
  | 'aproximada'
  | 'intervalo'
  | 'primera_referencia'
  | 'atribucion_discutida';

/**
 * Strictly sanitized card payload sent to clients while a card is in any player's hand.
 * NEVER includes `year`, `dateApproximate`, `dateCertainty`, `source`, `sourceUrl`,
 * `historicalQualification`, or `referenceYearRationale`.
 */
export interface PublicCard {
  id: string;
  title: string;
  description: string;
  category: CardCategory;
  illustrationId: string;
}

/**
 * Card whose historical year has been officially revealed by the authoritative server
 * after being placed on the timeline or discarded after a failed guess.
 */
export interface RevealedCard extends PublicCard {
  year: number;
  source: string;
  dateApproximate?: boolean;
  dateCertainty?: DateCertaintyLevel;
  sourceUrl?: string;
  historicalQualification?: string;
  referenceYearRationale?: string;
}

export interface PlayerPublicState {
  id: string;
  nickname: string;
  avatarId: AvatarId;
  firebaseUid: string | null;
  ready: boolean;
  connected: boolean;
  eliminated: boolean;
  seatIndex: number;
  hand: PublicCard[];
  tiebreakerOutcome: TiebreakerOutcome;
}

export interface LastMoveResult {
  actionId: string;
  playerId: string;
  playerNickname: string;
  card: RevealedCard;
  insertIndex: number;
  correct: boolean;
  drewReplacement: boolean;
  deckReshuffled: boolean;
  phaseAfter: GamePhase;
  timestamp: number;
}

export interface RoomPublicState {
  roomCode: string;
  version: number;
  phase: GamePhase;
  hostId: string;
  startingPlayerId: string;
  players: PlayerPublicState[];
  currentTurnPlayerId: string | null;
  roundNumber: number;
  tiebreakerRound: number;
  timeline: RevealedCard[];
  drawPileCount: number;
  discardPileCount: number;
  lastDiscardedCard: RevealedCard | null;
  lastMove: LastMoveResult | null;
  winnerId: string | null;
  hadTiebreaker: boolean;
  createdAt: number;
}

export interface SessionCredentials {
  roomCode: string;
  playerId: string;
  sessionToken: string;
}

export type ClientWSMessage =
  | {
      type: 'AUTH_ROOM';
      roomCode: string;
      playerId: string;
      sessionToken: string;
    }
  | {
      type: 'SET_READY';
      ready: boolean;
    }
  | {
      type: 'SET_STARTING_PLAYER';
      targetPlayerId: string;
    }
  | {
      type: 'START_GAME';
      actionId: string;
    }
  | {
      type: 'PLAY_CARD';
      cardId: string;
      insertIndex: number;
      actionId: string;
    }
  | {
      type: 'REMATCH';
      actionId: string;
    }
  | {
      type: 'LEAVE_ROOM';
    }
  | {
      type: 'PING';
    };

export type ServerWSMessage =
  | {
      type: 'ROOM_STATE';
      state: RoomPublicState;
    }
  | {
      type: 'ACTION_ERROR';
      code: string;
      message: string;
      actionId?: string;
    }
  | {
      type: 'ROOM_CLOSED';
      reason: string;
    }
  | {
      type: 'PONG';
    };

export function formatHistoricalYear(year: number, approximate = false): string {
  const prefix = approximate ? 'c. ' : '';
  if (year < 0) {
    return `${prefix}${Math.abs(year)} a. C.`;
  }
  return `${prefix}${year}`;
}
