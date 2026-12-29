import type { CalendarSystem } from '../../shared/types.ts';
import {
  MANGA_GREGORIAN_PACK,
  type MangaCardRecord,
} from './mangaCards.ts';
import {
  MANGA_BASE_PUBLIC_BASE_PATH,
  MANGA_EXPANSION_28_VERIFIED_RECORDS,
  MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH,
  type ExpansionArtworkStatus,
} from './mangaCardsExpansion28.ts';
import { MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS } from './mangaExpansionBlock1Dated15.ts';
import { MANGA_TEMPORAL_EXPANSION_25_RECORDS } from './mangaTemporalExpansion25.ts';
import { MANGA_HISTORICAL_EXPANSION_12_RECORDS } from './mangaHistoricalExpansion12.ts';

/**
 * CRONOCOMIC MANGA — CATÁLOGO UNIFICADO CANDIDATO DE 152 CARTAS (INACTIVO)
 *
 * Compone por referencia directa, sin mutar los módulos fuente, las cinco colecciones
 * aprobadas con datación numérica defendible e ilustración WebP q85 verificada:
 *   1. Mazo original base (`server/data/mangaCards.ts`)                    — 72 cartas
 *   2. Expansión inicial (`server/data/mangaCardsExpansion28.ts`)          — 28 cartas
 *   3. Bloque 1.0 fechado (`server/data/mangaExpansionBlock1Dated15.ts`)   — 15 cartas
 *   4. Expansión temporal (`server/data/mangaTemporalExpansion25.ts`)      — 25 cartas
 *   5. Expansión histórica (`server/data/mangaHistoricalExpansion12.ts`)   — 12 cartas
 *   TOTAL CANDIDATO                                                        — 152 cartas
 *
 * REGLAS DE AISLAMIENTO Y CRONOLOGÍA:
 * - Excluye por completo las 3 cartas pendientes de Solo Leveling (`year: null`).
 * - `year` es la única fuente de verdad cronológica numérica directa; sin `gameYear`,
 *   sin normalización de calendarios ni anclas artificiales.
 * - Estrictamente CANDIDATO (`activeInGame: false`): NO conectado a `catalogRegistry.ts`.
 *   El juego en vivo continúa usando exclusivamente las 72 cartas originales de MANGA.
 */

export type MangaUnifiedCollectionId =
  | 'base72'
  | 'expansion28'
  | 'block1Dated15'
  | 'temporal25'
  | 'historical12';

export const MANGA_UNIFIED_CANDIDATE_152_PUBLIC_PATHS: Readonly<
  Record<MangaUnifiedCollectionId, string>
> = Object.freeze({
  base72: MANGA_BASE_PUBLIC_BASE_PATH,
  expansion28: MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH,
  block1Dated15: '/assets/manga-block1-15',
  temporal25: '/assets/manga-temporal-25',
  historical12: '/assets/manga-historical-12',
});

export interface MangaUnifiedCandidateCardRecord extends MangaCardRecord {
  readonly sourceCollection: MangaUnifiedCollectionId;
  readonly nativeDateLabel?: string;
  readonly secondarySourceUrl?: string;
  readonly artworkPath: string;
  readonly artworkStatus: 'integrated_v1_2' | ExpansionArtworkStatus;
}

export interface MangaUnifiedCollectionSummary {
  readonly collection: MangaUnifiedCollectionId;
  readonly label: string;
  readonly sourceModule: string;
  readonly publicArtworkBasePath: string;
  readonly expectedCount: number;
  readonly count: number;
  readonly activeInGame: boolean;
}

export interface MangaUnifiedCandidate152Pack {
  readonly packId: string;
  readonly edition: 'manga';
  readonly name: string;
  readonly version: string;
  readonly activeInGame: false;
  readonly status: 'unified_candidate_152_inactive';
  readonly targetTotalCards: 152;
  readonly totalCards: number;
  readonly excludedPendingSoloLevelingCount: 3;
  readonly countsByCollection: Readonly<Record<MangaUnifiedCollectionId, number>>;
  readonly collections: readonly MangaUnifiedCollectionSummary[];
  readonly cards: readonly MangaUnifiedCandidateCardRecord[];
}

export interface MangaUnifiedCandidate152ValidationReport {
  readonly valid: boolean;
  readonly totalCards: number;
  readonly countsByCollection: Readonly<Record<MangaUnifiedCollectionId, number>>;
  readonly uniqueIdsCount: number;
  readonly uniqueIllustrationIdsCount: number;
  readonly uniqueNormalizedTitlesCount: number;
  readonly duplicateIds: readonly string[];
  readonly duplicateIllustrationIds: readonly string[];
  readonly duplicateNormalizedTitles: readonly string[];
  readonly missingOrInvalidYears: readonly string[];
  readonly missingOrMismatchedArtworkPaths: readonly string[];
  readonly forbiddenNormalizationKeys: readonly string[];
  readonly calendarSystemCounts: Readonly<Partial<Record<CalendarSystem, number>>>;
  readonly errors: readonly string[];
}

const FORBIDDEN_CHRONOLOGY_KEYS = [
  'gameYear',
  'comparableYear',
  'normalizedYear',
  'anchorYear',
  'gregorianEquivalentYear',
] as const;

function normalizeTitleForAudit(title: string): string {
  return title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function freezeCandidateRecord(
  record: MangaUnifiedCandidateCardRecord
): MangaUnifiedCandidateCardRecord {
  return Object.freeze(record);
}

/**
 * Composes all 152 verified MANGA cards from the 5 definitive source modules
 * without mutating any source array or source record.
 */
export function buildMangaUnifiedCandidate152Pack(): MangaUnifiedCandidate152Pack {
  const base72Cards: readonly MangaUnifiedCandidateCardRecord[] = MANGA_GREGORIAN_PACK.cards.map(
    (card) =>
      freezeCandidateRecord({
        ...card,
        artworkPath:
          card.artworkPath ??
          `${MANGA_UNIFIED_CANDIDATE_152_PUBLIC_PATHS.base72}/${card.illustrationId}.webp`,
        artworkStatus: 'integrated_v1_2',
        sourceCollection: 'base72',
      })
  );

  const expansion28Cards: readonly MangaUnifiedCandidateCardRecord[] =
    MANGA_EXPANSION_28_VERIFIED_RECORDS.map((card) =>
      freezeCandidateRecord({
        ...card,
        artworkPath:
          card.artworkPath ??
          `${MANGA_UNIFIED_CANDIDATE_152_PUBLIC_PATHS.expansion28}/${card.illustrationId}.webp`,
        sourceCollection: 'expansion28',
      })
    );

  const block1Dated15Cards: readonly MangaUnifiedCandidateCardRecord[] =
    MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS.map((card) =>
      freezeCandidateRecord({
        ...card,
        artworkPath:
          card.artworkPath ??
          `${MANGA_UNIFIED_CANDIDATE_152_PUBLIC_PATHS.block1Dated15}/${card.illustrationId}.webp`,
        sourceCollection: 'block1Dated15',
      })
    );

  const temporal25Cards: readonly MangaUnifiedCandidateCardRecord[] =
    MANGA_TEMPORAL_EXPANSION_25_RECORDS.map((card) =>
      freezeCandidateRecord({
        ...card,
        artworkPath:
          card.artworkPath ??
          `${MANGA_UNIFIED_CANDIDATE_152_PUBLIC_PATHS.temporal25}/${card.illustrationId}.webp`,
        sourceCollection: 'temporal25',
      })
    );

  const historical12Cards: readonly MangaUnifiedCandidateCardRecord[] =
    MANGA_HISTORICAL_EXPANSION_12_RECORDS.map((card) =>
      freezeCandidateRecord({
        ...card,
        artworkPath:
          card.artworkPath ??
          `${MANGA_UNIFIED_CANDIDATE_152_PUBLIC_PATHS.historical12}/${card.illustrationId}.webp`,
        sourceCollection: 'historical12',
      })
    );

  const combined = Object.freeze([
    ...base72Cards,
    ...expansion28Cards,
    ...block1Dated15Cards,
    ...temporal25Cards,
    ...historical12Cards,
  ]);

  const countsByCollection = Object.freeze({
    base72: base72Cards.length,
    expansion28: expansion28Cards.length,
    block1Dated15: block1Dated15Cards.length,
    temporal25: temporal25Cards.length,
    historical12: historical12Cards.length,
  });

  const collections: readonly MangaUnifiedCollectionSummary[] = Object.freeze([
    Object.freeze({
      collection: 'base72',
      label: 'Mazo original MANGA',
      sourceModule: 'server/data/mangaCards.ts',
      publicArtworkBasePath: MANGA_UNIFIED_CANDIDATE_152_PUBLIC_PATHS.base72,
      expectedCount: 72,
      count: base72Cards.length,
      activeInGame: true,
    }),
    Object.freeze({
      collection: 'expansion28',
      label: 'Expansión inicial 28',
      sourceModule: 'server/data/mangaCardsExpansion28.ts',
      publicArtworkBasePath: MANGA_UNIFIED_CANDIDATE_152_PUBLIC_PATHS.expansion28,
      expectedCount: 28,
      count: expansion28Cards.length,
      activeInGame: false,
    }),
    Object.freeze({
      collection: 'block1Dated15',
      label: 'Bloque 1.0 fechado (15)',
      sourceModule: 'server/data/mangaExpansionBlock1Dated15.ts',
      publicArtworkBasePath: MANGA_UNIFIED_CANDIDATE_152_PUBLIC_PATHS.block1Dated15,
      expectedCount: 15,
      count: block1Dated15Cards.length,
      activeInGame: false,
    }),
    Object.freeze({
      collection: 'temporal25',
      label: 'Expansión temporal 25',
      sourceModule: 'server/data/mangaTemporalExpansion25.ts',
      publicArtworkBasePath: MANGA_UNIFIED_CANDIDATE_152_PUBLIC_PATHS.temporal25,
      expectedCount: 25,
      count: temporal25Cards.length,
      activeInGame: false,
    }),
    Object.freeze({
      collection: 'historical12',
      label: 'Expansión histórica 12',
      sourceModule: 'server/data/mangaHistoricalExpansion12.ts',
      publicArtworkBasePath: MANGA_UNIFIED_CANDIDATE_152_PUBLIC_PATHS.historical12,
      expectedCount: 12,
      count: historical12Cards.length,
      activeInGame: false,
    }),
  ]);

  return Object.freeze({
    packId: 'cronocomic_manga_unified_candidate_152_v2_0',
    edition: 'manga',
    name: 'CRONOCOMIC MANGA — Catálogo Unificado Candidato (152 cartas · inactivo)',
    version: '2.0.0-candidate.1',
    activeInGame: false,
    status: 'unified_candidate_152_inactive',
    targetTotalCards: 152,
    totalCards: combined.length,
    excludedPendingSoloLevelingCount: 3,
    countsByCollection,
    collections,
    cards: combined,
  });
}

export const MANGA_UNIFIED_CANDIDATE_152_PACK: MangaUnifiedCandidate152Pack =
  buildMangaUnifiedCandidate152Pack();

export const MANGA_UNIFIED_CANDIDATE_152: readonly MangaUnifiedCandidateCardRecord[] =
  MANGA_UNIFIED_CANDIDATE_152_PACK.cards;

const CANDIDATE_152_BY_ID = new Map<string, MangaUnifiedCandidateCardRecord>(
  MANGA_UNIFIED_CANDIDATE_152.map((card) => [card.id, card])
);

const CANDIDATE_152_BY_ILLUSTRATION_ID = new Map<string, MangaUnifiedCandidateCardRecord>(
  MANGA_UNIFIED_CANDIDATE_152.map((card) => [card.illustrationId, card])
);

/**
 * Returns a fresh shallow array copy of the 152 unified candidate cards.
 * Never mutates the underlying frozen sources and does NOT activate the deck in live play.
 */
export function getMangaUnifiedCandidate152Cards(): MangaUnifiedCandidateCardRecord[] {
  return [...MANGA_UNIFIED_CANDIDATE_152];
}

export function getMangaUnifiedCandidate152CardById(
  id: string
): MangaUnifiedCandidateCardRecord | undefined {
  return CANDIDATE_152_BY_ID.get(id);
}

export function getMangaUnifiedCandidate152ByIllustrationId(
  illustrationId: string
): MangaUnifiedCandidateCardRecord | undefined {
  return CANDIDATE_152_BY_ILLUSTRATION_ID.get(illustrationId);
}

export function getMangaUnifiedCandidate152ByCollection(
  collection: MangaUnifiedCollectionId
): readonly MangaUnifiedCandidateCardRecord[] {
  return MANGA_UNIFIED_CANDIDATE_152.filter((card) => card.sourceCollection === collection);
}

/**
 * Validates structural, chronological, documentary, and asset-path integrity of the
 * 152-card unified candidate catalog.
 */
export function validateMangaUnifiedCandidate152(
  cards: readonly MangaUnifiedCandidateCardRecord[] = MANGA_UNIFIED_CANDIDATE_152
): MangaUnifiedCandidate152ValidationReport {
  const countsByCollection: Record<MangaUnifiedCollectionId, number> = {
    base72: 0,
    expansion28: 0,
    block1Dated15: 0,
    temporal25: 0,
    historical12: 0,
  };
  const seenIds = new Set<string>();
  const seenIllustrationIds = new Set<string>();
  const seenNormalizedTitles = new Set<string>();
  const duplicateIds: string[] = [];
  const duplicateIllustrationIds: string[] = [];
  const duplicateNormalizedTitles: string[] = [];
  const missingOrInvalidYears: string[] = [];
  const missingOrMismatchedArtworkPaths: string[] = [];
  const forbiddenNormalizationKeys: string[] = [];
  const calendarSystemCounts: Partial<Record<CalendarSystem, number>> = {};
  const errors: string[] = [];

  for (const card of cards) {
    countsByCollection[card.sourceCollection] += 1;

    if (seenIds.has(card.id)) {
      duplicateIds.push(card.id);
    } else {
      seenIds.add(card.id);
    }

    if (seenIllustrationIds.has(card.illustrationId)) {
      duplicateIllustrationIds.push(card.illustrationId);
    } else {
      seenIllustrationIds.add(card.illustrationId);
    }

    const normalizedTitle = normalizeTitleForAudit(card.title);
    if (seenNormalizedTitles.has(normalizedTitle)) {
      duplicateNormalizedTitles.push(`${card.id}:${card.title}`);
    } else {
      seenNormalizedTitles.add(normalizedTitle);
    }

    if (typeof card.year !== 'number' || !Number.isInteger(card.year) || !Number.isFinite(card.year)) {
      missingOrInvalidYears.push(card.id);
    }

    const expectedPrefix = MANGA_UNIFIED_CANDIDATE_152_PUBLIC_PATHS[card.sourceCollection];
    const expectedArtworkPath = `${expectedPrefix}/${card.illustrationId}.webp`;
    if (card.artworkPath !== expectedArtworkPath) {
      missingOrMismatchedArtworkPaths.push(
        `${card.id} (got=${card.artworkPath}, expected=${expectedArtworkPath})`
      );
    }

    for (const forbiddenKey of FORBIDDEN_CHRONOLOGY_KEYS) {
      if (forbiddenKey in card) {
        forbiddenNormalizationKeys.push(`${card.id}.${forbiddenKey}`);
      }
    }

    calendarSystemCounts[card.calendarSystem] =
      (calendarSystemCounts[card.calendarSystem] ?? 0) + 1;
  }

  if (cards.length !== 152) {
    errors.push(`Expected exactly 152 candidate cards, got ${cards.length}`);
  }
  if (countsByCollection.base72 !== 72) {
    errors.push(`Expected 72 base72 cards, got ${countsByCollection.base72}`);
  }
  if (countsByCollection.expansion28 !== 28) {
    errors.push(`Expected 28 expansion28 cards, got ${countsByCollection.expansion28}`);
  }
  if (countsByCollection.block1Dated15 !== 15) {
    errors.push(`Expected 15 block1Dated15 cards, got ${countsByCollection.block1Dated15}`);
  }
  if (countsByCollection.temporal25 !== 25) {
    errors.push(`Expected 25 temporal25 cards, got ${countsByCollection.temporal25}`);
  }
  if (countsByCollection.historical12 !== 12) {
    errors.push(`Expected 12 historical12 cards, got ${countsByCollection.historical12}`);
  }
  if (duplicateIds.length > 0) {
    errors.push(`Duplicate IDs detected: ${duplicateIds.join(', ')}`);
  }
  if (duplicateIllustrationIds.length > 0) {
    errors.push(`Duplicate illustrationIds detected: ${duplicateIllustrationIds.join(', ')}`);
  }
  if (duplicateNormalizedTitles.length > 0) {
    errors.push(`Duplicate normalized titles detected: ${duplicateNormalizedTitles.join(', ')}`);
  }
  if (missingOrInvalidYears.length > 0) {
    errors.push(`Missing or non-integer years: ${missingOrInvalidYears.join(', ')}`);
  }
  if (missingOrMismatchedArtworkPaths.length > 0) {
    errors.push(
      `Missing or mismatched artwork paths: ${missingOrMismatchedArtworkPaths.join(', ')}`
    );
  }
  if (forbiddenNormalizationKeys.length > 0) {
    errors.push(
      `Forbidden normalization keys present: ${forbiddenNormalizationKeys.join(', ')}`
    );
  }

  return Object.freeze({
    valid: errors.length === 0,
    totalCards: cards.length,
    countsByCollection: Object.freeze(countsByCollection),
    uniqueIdsCount: seenIds.size,
    uniqueIllustrationIdsCount: seenIllustrationIds.size,
    uniqueNormalizedTitlesCount: seenNormalizedTitles.size,
    duplicateIds: Object.freeze(duplicateIds),
    duplicateIllustrationIds: Object.freeze(duplicateIllustrationIds),
    duplicateNormalizedTitles: Object.freeze(duplicateNormalizedTitles),
    missingOrInvalidYears: Object.freeze(missingOrInvalidYears),
    missingOrMismatchedArtworkPaths: Object.freeze(missingOrMismatchedArtworkPaths),
    forbiddenNormalizationKeys: Object.freeze(forbiddenNormalizationKeys),
    calendarSystemCounts: Object.freeze(calendarSystemCounts),
    errors: Object.freeze(errors),
  });
}
