import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as SharedTypes from '../shared/types.ts';
import { formatHistoricalYear, type CalendarSystem } from '../shared/types.ts';
import {
  EDITION_CATALOG_INFO,
  getDeckCardsForEdition,
} from '../server/data/catalogRegistry.ts';
import { DEMO_UNIVERSAL_HISTORY_PACK } from '../server/data/historicalCards.ts';
import { MANGA_GREGORIAN_PACK } from '../server/data/mangaCards.ts';
import { MANGA_EXPANSION_28_VERIFIED_RECORDS } from '../server/data/mangaCardsExpansion28.ts';
import { MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS } from '../server/data/mangaExpansionBlock1Dated15.ts';
import { MANGA_EXPANSION_BLOCK1_PENDING_3_SOLO_LEVELING } from '../server/data/mangaExpansionBlock1Pending3.ts';
import { MANGA_TEMPORAL_EXPANSION_25_RECORDS } from '../server/data/mangaTemporalExpansion25.ts';
import { MANGA_HISTORICAL_EXPANSION_12_RECORDS } from '../server/data/mangaHistoricalExpansion12.ts';
import {
  MANGA_UNIFIED_CANDIDATE_152,
  MANGA_UNIFIED_CANDIDATE_152_PACK,
  MANGA_UNIFIED_CANDIDATE_152_PUBLIC_PATHS,
  getMangaUnifiedCandidate152ByCollection,
  getMangaUnifiedCandidate152CardById,
  getMangaUnifiedCandidate152Cards,
  validateMangaUnifiedCandidate152,
} from '../server/data/mangaUnifiedCandidate152.ts';
import {
  MATCH_DECK_SIZE,
  addPlayerToRoom,
  createRoomState,
  sanitizeRoomForClient,
  setPlayerReady,
  startGame,
  toPublicCard,
  toRevealedCard,
  validateChronologicalPlacement,
} from '../server/engine/gameEngine.ts';
import { resolveMangaArtAsset } from '../src/lib/mangaExpansionCandidateArtRegistry.ts';

const ROOT = process.cwd();

function makeDeterministicRng(seedInput: number): () => number {
  let seed = seedInput >>> 0;
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

test('Lote 5: Unified catalog composes exactly 152 cards (72+28+15+25+12) without mutating sources', () => {
  assert.equal(MANGA_UNIFIED_CANDIDATE_152.length, 152);
  assert.equal(MANGA_UNIFIED_CANDIDATE_152_PACK.totalCards, 152);
  assert.equal(MANGA_UNIFIED_CANDIDATE_152_PACK.excludedPendingSoloLevelingCount, 3);

  assert.deepEqual(MANGA_UNIFIED_CANDIDATE_152_PACK.countsByCollection, {
    base72: 72,
    expansion28: 28,
    block1Dated15: 15,
    temporal25: 25,
    historical12: 12,
  });

  assert.equal(getMangaUnifiedCandidate152ByCollection('base72').length, 72);
  assert.equal(getMangaUnifiedCandidate152ByCollection('expansion28').length, 28);
  assert.equal(getMangaUnifiedCandidate152ByCollection('block1Dated15').length, 15);
  assert.equal(getMangaUnifiedCandidate152ByCollection('temporal25').length, 25);
  assert.equal(getMangaUnifiedCandidate152ByCollection('historical12').length, 12);

  // Fresh copy returned by helper does not expose internal mutable array
  const copy = getMangaUnifiedCandidate152Cards();
  assert.equal(copy.length, 152);
  assert.notEqual(copy, MANGA_UNIFIED_CANDIDATE_152);

  // Original frozen Base 72 source objects remain unmutated (artworkPath stays null)
  for (const baseCard of MANGA_GREGORIAN_PACK.cards) {
    assert.equal(baseCard.artworkPath, null, `Base 72 source mutated for ${baseCard.id}`);
  }
});

test('Lote 5: Field-by-field reconciliation of all 152 active MANGA records against their 5 source modules', () => {
  const sourceEntries = [
    ...MANGA_GREGORIAN_PACK.cards.map((source) => ({
      collection: 'base72' as const,
      source,
      expectedArtworkPath: `${MANGA_UNIFIED_CANDIDATE_152_PUBLIC_PATHS.base72}/${source.illustrationId}.webp`,
      expectedArtworkStatus: 'integrated_v1_2' as const,
    })),
    ...MANGA_EXPANSION_28_VERIFIED_RECORDS.map((source) => ({
      collection: 'expansion28' as const,
      source,
      expectedArtworkPath: source.artworkPath,
      expectedArtworkStatus: source.artworkStatus,
    })),
    ...MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS.map((source) => ({
      collection: 'block1Dated15' as const,
      source,
      expectedArtworkPath: source.artworkPath,
      expectedArtworkStatus: source.artworkStatus,
    })),
    ...MANGA_TEMPORAL_EXPANSION_25_RECORDS.map((source) => ({
      collection: 'temporal25' as const,
      source,
      expectedArtworkPath: source.artworkPath,
      expectedArtworkStatus: source.artworkStatus,
    })),
    ...MANGA_HISTORICAL_EXPANSION_12_RECORDS.map((source) => ({
      collection: 'historical12' as const,
      source,
      expectedArtworkPath: source.artworkPath,
      expectedArtworkStatus: source.artworkStatus,
    })),
  ];

  assert.equal(sourceEntries.length, 152);

  for (let i = 0; i < sourceEntries.length; i += 1) {
    const { collection, source, expectedArtworkPath, expectedArtworkStatus } = sourceEntries[i];
    const candidate = MANGA_UNIFIED_CANDIDATE_152[i];

    assert.equal(candidate.sourceCollection, collection);
    assert.equal(candidate.id, source.id);
    assert.equal(candidate.illustrationId, source.illustrationId);
    assert.equal(candidate.edition, 'manga');
    assert.equal(candidate.title, source.title);
    assert.equal(candidate.description, source.description);
    assert.equal(candidate.category, source.category);
    assert.equal(candidate.year, source.year);
    assert.equal(candidate.calendarSystem, source.calendarSystem);
    assert.equal(candidate.franchise, source.franchise);
    assert.equal(candidate.workOrContinuity, source.workOrContinuity);
    assert.equal(candidate.dateApproximate, source.dateApproximate);
    assert.equal(candidate.dateCertainty, source.dateCertainty);
    assert.equal(candidate.dateRange, source.dateRange);
    assert.equal(candidate.primaryReference, source.primaryReference);
    assert.equal(candidate.source, source.source);
    assert.equal(candidate.sourceUrl, source.sourceUrl);
    assert.equal(candidate.referenceYearRationale, source.referenceYearRationale);
    assert.equal(candidate.continuityNotes, source.continuityNotes);
    assert.equal(candidate.historicalQualification, source.historicalQualification);
    assert.equal(
      candidate.nativeDateLabel,
      'nativeDateLabel' in source ? source.nativeDateLabel : undefined
    );
    assert.equal(
      candidate.secondarySourceUrl,
      'secondarySourceUrl' in source ? source.secondarySourceUrl : undefined
    );
    assert.equal(candidate.artworkPath, expectedArtworkPath);
    assert.equal(candidate.artworkStatus, expectedArtworkStatus);
  }
});

test('Lote 5: Zero duplicates, zero Solo Leveling pending cards, 152/152 resolvable WebP assets, and zero normalization', () => {
  const report = validateMangaUnifiedCandidate152();
  assert.equal(report.valid, true, `Validation errors: ${report.errors.join('; ')}`);
  assert.equal(report.totalCards, 152);
  assert.equal(report.uniqueIdsCount, 152);
  assert.equal(report.uniqueIllustrationIdsCount, 152);
  assert.equal(report.uniqueNormalizedTitlesCount, 152);
  assert.deepEqual(report.duplicateIds, []);
  assert.deepEqual(report.duplicateIllustrationIds, []);
  assert.deepEqual(report.duplicateNormalizedTitles, []);
  assert.deepEqual(report.missingOrInvalidYears, []);
  assert.deepEqual(report.missingOrMismatchedArtworkPaths, []);
  assert.deepEqual(report.forbiddenNormalizationKeys, []);

  // Strictly exclude all 3 Solo Leveling records (year: null)
  const pendingIds = new Set(MANGA_EXPANSION_BLOCK1_PENDING_3_SOLO_LEVELING.map((r) => r.id));
  assert.equal(pendingIds.size, 3);
  for (const card of MANGA_UNIFIED_CANDIDATE_152) {
    assert.equal(pendingIds.has(card.id), false, `Pending card leaked into active catalog: ${card.id}`);
    assert.notEqual(card.franchise.toLowerCase(), 'solo leveling');
    assert.equal(typeof card.year, 'number');
    assert.equal(Number.isInteger(card.year), true);

    // Every illustration resolves through the unified registry and exists on disk
    const asset = resolveMangaArtAsset(card.illustrationId);
    assert.ok(asset, `Missing registry entry for ${card.illustrationId}`);
    assert.equal(asset.src, card.artworkPath, `Artwork path mismatch for ${card.id}`);
    const diskPath = path.join(ROOT, 'public', card.artworkPath.replace(/^\//, ''));
    assert.equal(fs.existsSync(diskPath), true, `Missing WebP file on disk: ${diskPath}`);
  }

  // Zero collisions with Classic 72
  const classicIds = new Set(DEMO_UNIVERSAL_HISTORY_PACK.cards.map((c) => c.id));
  const classicIllustrations = new Set(
    DEMO_UNIVERSAL_HISTORY_PACK.cards.map((c) => c.illustrationId)
  );
  for (const card of MANGA_UNIFIED_CANDIDATE_152) {
    assert.equal(classicIds.has(card.id), false);
    assert.equal(classicIllustrations.has(card.illustrationId), false);
  }

  // No forbidden calendar normalization helpers in shared/types.ts
  assert.equal('getMangaComparableYear' in SharedTypes, false);
  assert.equal('isNormalizedCalendarCard' in SharedTypes, false);
});

test('Lote 5: Unified negative-year formatting shows a. C. across ALL calendars while preserving exact internal numeric years and chronological ordering', () => {
  // 1. Negative Gregorian years (exact and approximate) -> "a. C."
  assert.equal(formatHistoricalYear(-245, false, 'gregorian'), '245 a. C.');
  assert.equal(formatHistoricalYear(-241, false, 'gregorian'), '241 a. C.');
  assert.equal(formatHistoricalYear(-9500, true, 'gregorian'), 'c. 9500 a. C.');
  assert.equal(formatHistoricalYear(-100, false, 'gregorian_reconstructed'), '100 a. C.');
  assert.equal(formatHistoricalYear(-100, true, 'gregorian_reconstructed'), 'c. 100 a. C.');

  // 2. Attack on Titan negative years (aot_paradis) -> "a. C." (internal year unchanged)
  assert.equal(formatHistoricalYear(-850, false, 'aot_paradis'), '850 a. C.');
  const aotYmir = getMangaUnifiedCandidate152CardById('aot_ymir_origin_of_titans');
  assert.ok(aotYmir);
  assert.equal(aotYmir.calendarSystem, 'aot_paradis');
  assert.equal(aotYmir.year, -1150);
  assert.equal(aotYmir.dateApproximate, true);
  assert.equal(
    formatHistoricalYear(aotYmir.year, aotYmir.dateApproximate, aotYmir.calendarSystem),
    'c. 1150 a. C.'
  );
  assert.equal(formatHistoricalYear(-1150, false, 'aot_paradis'), '1150 a. C.');

  // 3. Mushoku Tensei negative years (mushoku_armored_dragon_era) -> "a. C." (internal years unchanged)
  const mtUnifies = getMangaUnifiedCandidate152CardById('mt_laplace_unifies_demon_tribes');
  const mtCampaign = getMangaUnifiedCandidate152CardById('mt_laplace_central_continent_campaign');
  assert.ok(mtUnifies);
  assert.ok(mtCampaign);
  assert.equal(mtUnifies.calendarSystem, 'mushoku_armored_dragon_era');
  assert.equal(mtCampaign.calendarSystem, 'mushoku_armored_dragon_era');
  assert.equal(mtUnifies.year, -593);
  assert.equal(mtCampaign.year, -93);
  assert.equal(formatHistoricalYear(-593, false, 'mushoku_armored_dragon_era'), '593 a. C.');
  assert.equal(formatHistoricalYear(-93, false, 'mushoku_armored_dragon_era'), '93 a. C.');
  assert.equal(
    formatHistoricalYear(mtUnifies.year, mtUnifies.dateApproximate, mtUnifies.calendarSystem),
    'c. 593 a. C.'
  );
  assert.equal(
    formatHistoricalYear(mtCampaign.year, mtCampaign.dateApproximate, mtCampaign.calendarSystem),
    'c. 93 a. C.'
  );

  // 4. Positive Gregorian and fictional years NEVER receive "a. C."
  assert.equal(formatHistoricalYear(1669, false, 'gregorian'), '1669');
  assert.equal(formatHistoricalYear(200, true, 'gregorian'), 'c. 200');
  assert.equal(formatHistoricalYear(5738, false, 'gregorian'), '5738');
  assert.equal(formatHistoricalYear(749, false, 'dragon_ball_age'), '749');
  assert.equal(formatHistoricalYear(600, true, 'one_piece_kaienreki'), 'c. 600');
  assert.equal(formatHistoricalYear(845, false, 'aot_paradis'), '845');
  assert.equal(formatHistoricalYear(407, false, 'mushoku_armored_dragon_era'), '407');
  assert.equal(formatHistoricalYear(1912, false, 'taisho_era'), '1912');

  // 5. All CalendarSystem variants render negative years with "a. C."
  const allCalendars: CalendarSystem[] = [
    'gregorian',
    'gregorian_reconstructed',
    'dragon_ball_age',
    'one_piece_kaienreki',
    'aot_paradis',
    'fma_continental',
    'code_geass_atb',
    'fairy_tail_x',
    'gundam_uc',
    'taisho_era',
    'mushoku_armored_dragon_era',
    'black_clover_reconstructed',
  ];
  for (const cal of allCalendars) {
    assert.equal(formatHistoricalYear(-50, false, cal), '50 a. C.');
    assert.equal(formatHistoricalYear(-50, true, cal), 'c. 50 a. C.');
    assert.equal(formatHistoricalYear(50, false, cal), '50');
    assert.equal(formatHistoricalYear(50, true, cal), 'c. 50');
  }

  // 6. Backward compatibility with existing 1-arg and 2-arg calls
  assert.equal(formatHistoricalYear(-245), '245 a. C.');
  assert.equal(formatHistoricalYear(-245, false), '245 a. C.');
  assert.equal(formatHistoricalYear(-9500, true), 'c. 9500 a. C.');
  assert.equal(formatHistoricalYear(1969), '1969');
  assert.equal(formatHistoricalYear(200, true), 'c. 200');

  // 7. Real Kingdom cards & exhaustive negative-year check across all 152 active cards
  const kingdomCampaign = getMangaUnifiedCandidate152CardById('manga_kingdom_inicio_campana')!;
  const kingdomCoalition = getMangaUnifiedCandidate152CardById('manga_kingdom_coalicion_kankoku')!;
  assert.equal(kingdomCampaign.year, -245);
  assert.equal(kingdomCoalition.year, -241);
  assert.equal(
    formatHistoricalYear(kingdomCampaign.year, kingdomCampaign.dateApproximate, kingdomCampaign.calendarSystem),
    '245 a. C.'
  );
  assert.equal(
    formatHistoricalYear(kingdomCoalition.year, kingdomCoalition.dateApproximate, kingdomCoalition.calendarSystem),
    '241 a. C.'
  );

  const negativeMangaCards = MANGA_UNIFIED_CANDIDATE_152.filter((c) => c.year < 0);
  assert.equal(negativeMangaCards.length, 5);
  for (const card of negativeMangaCards) {
    const label = formatHistoricalYear(card.year, card.dateApproximate, card.calendarSystem);
    assert.equal(label.endsWith(' a. C.'), true, `Expected " a. C." for ${card.id}: ${label}`);
    assert.equal(label.includes('-'), false, `Unexpected minus sign for ${card.id}: ${label}`);
    if (card.dateApproximate) {
      assert.equal(label.startsWith('c. '), true, `Missing "c. " prefix for ${card.id}: ${label}`);
    }
  }

  // 8. Chronological engine ordering uses internal numeric years unchanged:
  //    -1150 < -593 < -245 < -241 < -93 < 1
  const timeline = [aotYmir, mtUnifies, kingdomCampaign, kingdomCoalition, mtCampaign];
  assert.equal(validateChronologicalPlacement(timeline, -1200, 0), true);
  assert.equal(validateChronologicalPlacement(timeline, -600, 1), true);
  assert.equal(validateChronologicalPlacement(timeline, -300, 2), true);
  assert.equal(validateChronologicalPlacement(timeline, -241, 3), true);
  assert.equal(validateChronologicalPlacement(timeline, -100, 4), true);
  assert.equal(validateChronologicalPlacement(timeline, 1, 5), true);
  assert.equal(validateChronologicalPlacement(timeline, -100, 1), false);
});

test('Lote 5: Active 152-card catalog activation, metadata, 55-card match selection, Classic 72 preservation, privacy, and dist integrity', () => {
  // 1. Active catalog metadata & deck counts
  const activeManga = getDeckCardsForEdition('manga');
  const activeClassic = getDeckCardsForEdition('classic');
  assert.equal(activeManga.length, 152);
  assert.equal(activeClassic.length, 105);
  assert.equal(EDITION_CATALOG_INFO.manga.totalCards, 152);
  assert.equal(
    EDITION_CATALOG_INFO.manga.subtitle,
    'Acontecimientos históricos de anime y manga (calendarios originales)'
  );
  assert.equal(EDITION_CATALOG_INFO.classic.totalCards, 105);
  assert.equal(EDITION_CATALOG_INFO.classic.subtitle, 'Historia y cultura universal');
  assert.equal(MATCH_DECK_SIZE, 55);

  // 2. Active MANGA deck contains exact 152 unique IDs and excludes all 3 Solo Leveling cards
  const activeMangaIds = new Set(activeManga.map((c) => c.id));
  assert.equal(activeMangaIds.size, 152);
  const pendingSoloIds = new Set(MANGA_EXPANSION_BLOCK1_PENDING_3_SOLO_LEVELING.map((r) => r.id));
  for (const id of pendingSoloIds) {
    assert.equal(activeMangaIds.has(id), false, `Solo Leveling card leaked into active MANGA: ${id}`);
  }

  // 3. Simulate 30 real MANGA matches (2..6 players): always 55 unique cards from 152, covering all 5 collections
  const collectionByCardId = new Map(
    MANGA_UNIFIED_CANDIDATE_152.map((c) => [c.id, c.sourceCollection])
  );
  const seenCollections = new Set<string>();
  const rng = makeDeterministicRng(202605);

  for (let run = 0; run < 30; run += 1) {
    const playerCount = 2 + (run % 5); // 2..6 players
    const room = createRoomState(
      `L5${String(run).padStart(2, '0')}`,
      { id: 'p1', nickname: 'Host', avatarId: 'chrononaut', firebaseUid: null, sessionToken: 't1' },
      getDeckCardsForEdition('manga'),
      'manga'
    );
    assert.equal(room.deckTemplate.length, 152);
    for (let p = 2; p <= playerCount; p += 1) {
      addPlayerToRoom(room, {
        id: `p${p}`,
        nickname: `Player${p}`,
        avatarId: 'explorer',
        firebaseUid: null,
        sessionToken: `t${p}`,
      });
      setPlayerReady(room, `p${p}`, true);
    }

    startGame(room, 'p1', `lote5_start_${run}`, rng);

    const matchCards = [
      ...room.timeline,
      ...room.players.flatMap((p) => p.hand),
      ...room.drawPile,
      ...room.discardPile,
    ];
    assert.equal(matchCards.length, MATCH_DECK_SIZE);
    assert.equal(new Set(matchCards.map((c) => c.id)).size, MATCH_DECK_SIZE);

    for (const c of matchCards) {
      assert.equal(activeMangaIds.has(c.id), true);
      assert.equal(pendingSoloIds.has(c.id), false);
      const col = collectionByCardId.get(c.id);
      assert.ok(col);
      seenCollections.add(col);
    }

    // Hidden-card privacy on sanitized client state
    const pubState = sanitizeRoomForClient(room);
    for (const player of pubState.players) {
      for (const card of player.hand) {
        assert.equal('year' in card, false);
        assert.equal('calendarSystem' in card, false);
        assert.equal('nativeDateLabel' in card, false);
        assert.equal('dateApproximate' in card, false);
      }
    }
  }

  // All 5 collections appear organically in live matches
  assert.deepEqual(
    [...seenCollections].sort(),
    ['base72', 'block1Dated15', 'expansion28', 'historical12', 'temporal25']
  );

  // 4. Hidden-card privacy strictly preserved across all 152 active cards
  const forbiddenPublicFields = [
    'year',
    'calendarSystem',
    'nativeDateLabel',
    'dateApproximate',
    'dateCertainty',
    'dateRange',
    'source',
    'sourceUrl',
    'primaryReference',
    'continuityNotes',
    'historicalQualification',
    'referenceYearRationale',
    'workOrContinuity',
  ] as const;

  for (const card of activeManga) {
    const pub = toPublicCard(card);
    for (const key of forbiddenPublicFields) {
      assert.equal(key in pub, false, `Public card leaked ${key} for ${card.id}`);
    }
    const rev = toRevealedCard(card);
    assert.equal(rev.year, card.year);
    assert.equal(rev.calendarSystem, card.calendarSystem);
    assert.equal(rev.nativeDateLabel, card.nativeDateLabel);
    assert.equal(rev.dateApproximate, card.dateApproximate);
  }

  // 5. Production dist bundle (if built) contains zero leaks of Solo Leveling or DEV audit pages
  const distAssetsDir = path.join(ROOT, 'dist/assets');
  if (fs.existsSync(distAssetsDir)) {
    const jsFiles = fs.readdirSync(distAssetsDir).filter((f) => f.endsWith('.js'));
    for (const file of jsFiles) {
      const content = fs.readFileSync(path.join(distAssetsDir, file), 'utf8');
      assert.equal(
        content.includes('solo_leveling_double_dungeon'),
        false,
        `dist bundle ${file} leaked excluded Solo Leveling record`
      );
      assert.equal(
        content.includes('VisualAuditPage'),
        false,
        `dist bundle ${file} leaked DEV VisualAuditPage`
      );
    }
  }
});
