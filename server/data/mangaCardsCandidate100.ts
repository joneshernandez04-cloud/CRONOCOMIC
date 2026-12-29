import { MANGA_GREGORIAN_PACK } from './mangaCards.ts';
import {
  MANGA_BASE_PUBLIC_BASE_PATH,
  MANGA_CANDIDATE_100_PACK,
  MANGA_EXPANSION_28_VERIFIED_RECORDS,
  MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH,
  buildMangaCandidate100Pack,
  type MangaCandidate100Pack,
  type MangaCandidateCardRecord,
} from './mangaCardsExpansion28.ts';

/**
 * CRONOCOMIC MANGA — CATÁLOGO CANDIDATO DE 100 CARTAS (INACTIVO)
 *
 * Compone por referencia tipada, sin duplicar registros:
 * - 72 cartas originales protegidas de `server/data/mangaCards.ts`
 *   (arte en `/assets/manga-cards/<illustrationId>.webp`).
 * - 28 acontecimientos de expansión de `server/data/mangaCardsExpansion28.ts`
 *   (arte en `/assets/manga-expansion-candidate/<illustrationId>.webp`).
 *
 * IMPORTANTE:
 * - Este módulo es estrictamente CANDIDATO (`activeInGame: false`).
 * - El catálogo activo jugable en `server/data/catalogRegistry.ts` permanece
 *   congelado en las 72 cartas originales de MANGA.
 */

export {
  MANGA_BASE_PUBLIC_BASE_PATH,
  MANGA_CANDIDATE_100_PACK,
  MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH,
  buildMangaCandidate100Pack,
  type MangaCandidate100Pack,
  type MangaCandidateCardRecord,
};

const CANDIDATE_BY_ID = new Map<string, MangaCandidateCardRecord>(
  MANGA_CANDIDATE_100_PACK.cards.map((card) => [card.id, card])
);

const CANDIDATE_BY_ILLUSTRATION_ID = new Map<string, MangaCandidateCardRecord>(
  MANGA_CANDIDATE_100_PACK.cards.map((card) => [card.illustrationId, card])
);

/**
 * Returns a fresh array containing all 100 candidate MANGA cards
 * (72 protected base + 28 integrated expansion).
 * Never mutates the frozen underlying packs and does NOT activate the deck in live play.
 */
export function getMangaCandidate100Cards(): MangaCandidateCardRecord[] {
  return [...MANGA_CANDIDATE_100_PACK.cards];
}

export function getMangaCandidateCardById(
  id: string
): MangaCandidateCardRecord | undefined {
  return CANDIDATE_BY_ID.get(id);
}

export function getMangaCandidateArtworkPath(illustrationId: string): string | null {
  return CANDIDATE_BY_ILLUSTRATION_ID.get(illustrationId)?.artworkPath ?? null;
}

export const MANGA_ACTIVE_VS_CANDIDATE_STATUS = Object.freeze({
  activeCatalogId: MANGA_GREGORIAN_PACK.packId,
  activeCardsCount: MANGA_GREGORIAN_PACK.cards.length,
  expansionCardsCount: MANGA_EXPANSION_28_VERIFIED_RECORDS.length,
  candidateCatalogId: MANGA_CANDIDATE_100_PACK.packId,
  candidateCardsCount: MANGA_CANDIDATE_100_PACK.cards.length,
  candidateActiveInGame: false as const,
  baseArtworkBasePath: MANGA_BASE_PUBLIC_BASE_PATH,
  expansionArtworkBasePath: MANGA_EXPANSION_CANDIDATE_PUBLIC_BASE_PATH,
});
