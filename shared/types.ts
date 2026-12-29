export type GameEdition = 'classic' | 'manga';

export type CalendarSystem =
  | 'gregorian'
  | 'gregorian_reconstructed'
  | 'dragon_ball_age'
  | 'one_piece_kaienreki'
  | 'aot_paradis'
  | 'fma_continental'
  | 'code_geass_atb'
  | 'fairy_tail_x'
  | 'gundam_uc'
  | 'taisho_era'
  | 'mushoku_armored_dragon_era'
  | 'black_clover_reconstructed';

export const CALENDAR_SYSTEM_LABELS: Record<CalendarSystem, string> = {
  gregorian: 'Calendario gregoriano (d. C. / a. C.)',
  gregorian_reconstructed: 'Bleach — Calendario gregoriano reconstruido (no explícito en manga)',
  dragon_ball_age: 'Dragon Ball — Era Age',
  one_piece_kaienreki: 'One Piece — Era de los Mares (Kaienreki)',
  aot_paradis: 'Attack on Titan — Calendario interno de Paradis/Marley',
  fma_continental: 'Fullmetal Alchemist — Continental Year (Amestris)',
  code_geass_atb: 'Code Geass — Ascension Throne Britannia (A.T.B.)',
  fairy_tail_x: 'Fairy Tail — Calendario X de Earth Land',
  gundam_uc: 'Mobile Suit Gundam — Universal Century (U.C.)',
  taisho_era: 'Japón histórico — Período Taishō (1912–1926)',
  mushoku_armored_dragon_era: 'Mushoku Tensei — Armored Dragon Era',
  black_clover_reconstructed: 'Black Clover — Cronología interna reconstruida (no oficial, no gregoriana)',
};

export type CardCategory =
  | 'inventos'
  | 'ciencia'
  | 'arte'
  | 'hitos'
  | 'manga_historia'
  | 'manga_scifi'
  | 'manga_sobrenatural'
  | 'manga_misterio'
  | 'manga_guerra'
  | 'manga_accion';

export type AvatarId =
  | 'explorer'
  | 'inventor'
  | 'artist'
  | 'scientist'
  | 'chrononaut'
  | 'detective';

export type GamePhase = 'LOBBY' | 'PLAYING' | 'TIEBREAKER' | 'FINISHED';

export type FinishReason = 'NORMAL' | 'TIEBREAKER' | 'TIEBREAKER_DECK_EXHAUSTED';

export type TiebreakerOutcome = 'PENDING' | 'CORRECT' | 'FAILED' | null;

export type DateCertaintyLevel =
  | 'exacta'
  | 'aproximada'
  | 'intervalo'
  | 'primera_referencia'
  | 'atribucion_discutida';

/**
 * Strictly sanitized card payload sent to clients while a card is in any player's hand.
 * NEVER includes `year`, `calendarSystem`, `nativeDateLabel`, `dateApproximate`,
 * `dateCertainty`, `dateRange`, `source`, `sourceUrl`, `primaryReference`, `continuityNotes`,
 * `historicalQualification`, `referenceYearRationale`, or `workOrContinuity`.
 */
export interface PublicCard {
  id: string;
  title: string;
  description: string;
  category: CardCategory;
  illustrationId: string;
  edition?: GameEdition;
  /** Safe franchise label shown on unrevealed Manga cards without exposing era or year. */
  franchise?: string;
}

/**
 * Card whose chronological year has been officially revealed by the authoritative server
 * after being placed on the timeline or discarded after a failed guess.
 */
export interface RevealedCard extends PublicCard {
  /** Sole chronological source of truth: original numeric year of the event in its universe/calendar. */
  year: number;
  source: string;
  dateApproximate?: boolean;
  dateCertainty?: DateCertaintyLevel;
  dateRange?: string;
  sourceUrl?: string;
  primaryReference?: string;
  continuityNotes?: string;
  historicalQualification?: string;
  referenceYearRationale?: string;
  workOrContinuity?: string;
  calendarSystem?: CalendarSystem;
  /** Human-readable date expression in the original continuity calendar (e.g. "Kaienreki 1522, aproximadamente febrero"). */
  nativeDateLabel?: string;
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
  edition: GameEdition;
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
  tiedWinnerIds?: string[];
  finishReason?: FinishReason | null;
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

/**
 * Formats a chronological year for visual display without altering its numeric value.
 * Unified presentation rule: EVERY negative year displays as "<abs> a. C." (or "c. <abs> a. C."
 * when approximate) regardless of calendarSystem (Gregorian, reconstructed, or fictional).
 * Positive years never receive the "a. C." suffix. Internal `year` values, `calendarSystem`,
 * and chronological comparisons remain completely unchanged.
 */
export function formatHistoricalYear(
  year: number,
  approximate = false,
  _calendarSystem?: CalendarSystem
): string {
  const prefix = approximate ? 'c. ' : '';
  if (year < 0) {
    return `${prefix}${Math.abs(year)} a. C.`;
  }
  return `${prefix}${year}`;
}
