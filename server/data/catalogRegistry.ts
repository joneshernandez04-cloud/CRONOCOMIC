import type { CalendarSystem, GameEdition } from '../../shared/types.ts';
import {
  DEMO_UNIVERSAL_HISTORY_PACK,
  getMasterDeckCards,
  type HistoricalCardRecord,
} from './historicalCards.ts';
import {
  MANGA_UNIFIED_CANDIDATE_152,
  MANGA_UNIFIED_CANDIDATE_152_PACK,
  getMangaUnifiedCandidate152Cards,
} from './mangaUnifiedCandidate152.ts';

export type DeckCardRecord = HistoricalCardRecord & {
  edition?: GameEdition;
  franchise?: string;
  workOrContinuity?: string;
  calendarSystem?: CalendarSystem;
  nativeDateLabel?: string;
  dateRange?: string;
  primaryReference?: string;
  continuityNotes?: string;
  artworkPath?: string | null;
};

export interface EditionCatalogInfo {
  edition: GameEdition;
  packId: string;
  name: string;
  shortLabel: string;
  subtitle: string;
  calendarSystem: CalendarSystem;
  totalCards: number;
}

export const EDITION_CATALOG_INFO: Record<GameEdition, EditionCatalogInfo> = {
  classic: {
    edition: 'classic',
    packId: DEMO_UNIVERSAL_HISTORY_PACK.packId,
    name: 'CRONOCOMIC',
    shortLabel: 'Clásico',
    subtitle: 'Historia y cultura universal',
    calendarSystem: 'gregorian',
    totalCards: DEMO_UNIVERSAL_HISTORY_PACK.cards.length,
  },
  manga: {
    edition: 'manga',
    packId: MANGA_UNIFIED_CANDIDATE_152_PACK.packId,
    name: 'CRONOCOMIC MANGA',
    shortLabel: 'Manga',
    subtitle: 'Acontecimientos históricos de anime y manga (calendarios originales)',
    calendarSystem: 'gregorian',
    totalCards: MANGA_UNIFIED_CANDIDATE_152.length,
  },
};

export function getDeckCardsForEdition(edition: GameEdition): DeckCardRecord[] {
  if (edition === 'manga') {
    return getMangaUnifiedCandidate152Cards();
  }
  return getMasterDeckCards().map((c) => ({
    ...c,
    edition: 'classic' as const,
    calendarSystem: 'gregorian' as const,
  }));
}
