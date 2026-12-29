import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { CALENDAR_SYSTEM_LABELS } from '../shared/types.ts';
import { DEMO_UNIVERSAL_HISTORY_PACK } from '../server/data/historicalCards.ts';
import { MANGA_GREGORIAN_PACK } from '../server/data/mangaCards.ts';
import { getDeckCardsForEdition } from '../server/data/catalogRegistry.ts';
import { MANGA_EXPANSION_28_VERIFIED_RECORDS } from '../server/data/mangaCardsExpansion28.ts';
import { getMangaCandidate100Cards } from '../server/data/mangaCardsCandidate100.ts';
import {
  MANGA_EXPANSION_BLOCK1_15_DATING_AUDIT,
  MANGA_EXPANSION_BLOCK1_DATED_15_PACK,
  MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS,
} from '../server/data/mangaExpansionBlock1Dated15.ts';
import {
  MANGA_EXPANSION_BLOCK1_PENDING_3_PACK,
  MANGA_EXPANSION_BLOCK1_PENDING_3_SOLO_LEVELING,
} from '../server/data/mangaExpansionBlock1Pending3.ts';
import {
  toPublicCard,
  toRevealedCard,
  validateChronologicalPlacement,
} from '../server/engine/gameEngine.ts';

const ROOT_DIR = process.cwd();

const EXPECTED_MANGA_CARDS_SHA256 =
  'cc437c8bf44b771e222174db745ca459240bb2887fd88604dfb1a757398c1c35';
const EXPECTED_HISTORICAL_CARDS_SHA256 =
  '23850a8197b78a0e916b5b12841515f56abd273d65432ef8e6707b930334f607';
const EXPECTED_CATALOG_REGISTRY_SHA256 =
  '5d7102e50b1982574eff2e580ae5917f4bc4a865a69c6521c17920d3b6956bba';

import { sha256CanonicalText, sha256ExactBytes } from './helpers/canonicalHash.ts';

function sha256File(relPath: string): string {
  const absPath = path.join(ROOT_DIR, relPath);
  if (absPath.endsWith('.ts') || absPath.endsWith('.json') || absPath.endsWith('.txt')) {
    return sha256CanonicalText(absPath);
  }
  return sha256ExactBytes(absPath);
}

const EXPECTED_DATED_15_MANIFEST = [
  { id: 'mushoku_rudeus_born', illustrationId: 'manga_mushoku_rudeus_born', franchise: 'Mushoku Tensei', year: 407 },
  { id: 'mushoku_displacement_incident', illustrationId: 'manga_mushoku_displacement_incident', franchise: 'Mushoku Tensei', year: 417 },
  { id: 'mushoku_ruquag_mercenary_band', illustrationId: 'manga_mushoku_ruquag_mercenary_band', franchise: 'Mushoku Tensei', year: 417 },
  { id: 'mushoku_magic_university_graduation', illustrationId: 'manga_mushoku_magic_university_graduation', franchise: 'Mushoku Tensei', year: 419 },
  { id: 'mushoku_biheiril_seventh_power', illustrationId: 'manga_mushoku_biheiril_seventh_power', franchise: 'Mushoku Tensei', year: 430 },
  { id: 'bleach_ichigo_shinigami_powers', illustrationId: 'manga_bleach_ichigo_shinigami_powers', franchise: 'Bleach', year: 2001 },
  { id: 'bleach_rescue_rukia', illustrationId: 'manga_bleach_rescue_rukia', franchise: 'Bleach', year: 2001 },
  { id: 'bleach_aizen_defeat', illustrationId: 'manga_bleach_aizen_defeat', franchise: 'Bleach', year: 2001 },
  { id: 'bleach_fullbring_restored', illustrationId: 'manga_bleach_fullbring_restored', franchise: 'Bleach', year: 2003 },
  { id: 'bleach_wandenreich_invasion', illustrationId: 'manga_bleach_wandenreich_invasion', franchise: 'Bleach', year: 2003 },
  { id: 'black_clover_five_leaf_grimoire', illustrationId: 'manga_black_clover_five_leaf_grimoire', franchise: 'Black Clover', year: 1632 },
  { id: 'black_clover_joins_black_bulls', illustrationId: 'manga_black_clover_joins_black_bulls', franchise: 'Black Clover', year: 1632 },
  { id: 'black_clover_dungeon_mars_defeat', illustrationId: 'manga_black_clover_dungeon_mars_defeat', franchise: 'Black Clover', year: 1632 },
  { id: 'black_clover_royal_knights_selection', illustrationId: 'manga_black_clover_royal_knights_selection', franchise: 'Black Clover', year: 1633 },
  { id: 'black_clover_elf_reincarnation_crisis', illustrationId: 'manga_black_clover_elf_reincarnation_crisis', franchise: 'Black Clover', year: 1633 },
] as const;

const EXPECTED_PENDING_3_MANIFEST = [
  { id: 'solo_leveling_double_dungeon', illustrationId: 'manga_solo_leveling_double_dungeon', franchise: 'Solo Leveling' },
  { id: 'solo_leveling_shadow_monarch_class', illustrationId: 'manga_solo_leveling_shadow_monarch_class', franchise: 'Solo Leveling' },
  { id: 'solo_leveling_jeju_ant_king', illustrationId: 'manga_solo_leveling_jeju_ant_king', franchise: 'Solo Leveling' },
] as const;

test('Block 1.0 manifest has exactly 15 dated records and 3 separate pending Solo Leveling records (18 total)', () => {
  assert.equal(MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS.length, 15);
  assert.equal(MANGA_EXPANSION_BLOCK1_15_DATING_AUDIT.length, 15);
  assert.equal(MANGA_EXPANSION_BLOCK1_PENDING_3_SOLO_LEVELING.length, 3);
  assert.equal(
    MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS.length + MANGA_EXPANSION_BLOCK1_PENDING_3_SOLO_LEVELING.length,
    18
  );

  assert.equal(MANGA_EXPANSION_BLOCK1_DATED_15_PACK.activeInGame, false);
  assert.equal(MANGA_EXPANSION_BLOCK1_DATED_15_PACK.integratedInCandidate100, false);
  assert.equal(MANGA_EXPANSION_BLOCK1_DATED_15_PACK.artworkReady, true);
  assert.equal(MANGA_EXPANSION_BLOCK1_DATED_15_PACK.status, 'candidate_art_integrated_inactive');

  assert.equal(MANGA_EXPANSION_BLOCK1_PENDING_3_PACK.activeInGame, false);
  assert.equal(MANGA_EXPANSION_BLOCK1_PENDING_3_PACK.eligibleForTypedGameCatalog, false);
  assert.equal(MANGA_EXPANSION_BLOCK1_PENDING_3_PACK.status, 'pending_absolute_year');

  MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS.forEach((card, idx) => {
    const expected = EXPECTED_DATED_15_MANIFEST[idx];
    assert.equal(card.id, expected.id);
    assert.equal(card.illustrationId, expected.illustrationId);
    assert.equal(card.franchise, expected.franchise);
    assert.equal(card.year, expected.year);
    assert.equal(card.edition, 'manga');
    assert.equal(card.artworkPath, `/assets/manga-block1-15/${expected.illustrationId}.webp`);
    assert.equal(card.artworkStatus, 'candidate_art_integrated');
    assert.ok(card.calendarSystem in CALENDAR_SYSTEM_LABELS);
  });

  MANGA_EXPANSION_BLOCK1_PENDING_3_SOLO_LEVELING.forEach((rec, idx) => {
    const expected = EXPECTED_PENDING_3_MANIFEST[idx];
    assert.equal(rec.id, expected.id);
    assert.equal(rec.illustrationId, expected.illustrationId);
    assert.equal(rec.franchise, expected.franchise);
    assert.equal(rec.year, null);
    assert.equal(rec.calendarSystem, null);
    assert.equal(rec.datingStatus, 'pending_absolute_year');
    assert.equal(rec.certaintyStatus, 'año_absoluto_no_disponible');
    assert.equal(rec.eligibleForTypedGameCatalog, false);
    assert.equal(rec.artworkPath, null);
    assert.equal(rec.artworkStatus, 'pending_illustration');
  });

  // Never include any Solo Leveling card in the typed dated pack
  assert.equal(
    MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS.some((c) => c.franchise === 'Solo Leveling'),
    false
  );
});

test('Block 1.0 has zero ID, illustrationId, or title collisions across all 190 Classic + Manga records', () => {
  const allExisting = [
    ...DEMO_UNIVERSAL_HISTORY_PACK.cards,
    ...MANGA_GREGORIAN_PACK.cards,
    ...MANGA_EXPANSION_28_VERIFIED_RECORDS,
  ];
  const allBlock1 = [
    ...MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS,
    ...MANGA_EXPANSION_BLOCK1_PENDING_3_SOLO_LEVELING,
  ];
  const combined = [...allExisting, ...allBlock1];
  assert.equal(combined.length, 105 + 72 + 28 + 18);

  const ids = new Set(combined.map((c) => c.id));
  const illustrationIds = new Set(combined.map((c) => c.illustrationId));
  const normalizedTitles = new Set(combined.map((c) => c.title.trim().toLowerCase()));

  assert.equal(ids.size, combined.length, 'Duplicate id detected across catalogs');
  assert.equal(illustrationIds.size, combined.length, 'Duplicate illustrationId detected across catalogs');
  assert.equal(normalizedTitles.size, combined.length, 'Duplicate title detected across catalogs');
});

test('Block 1.0 IDs, illustrationIds, titles, descriptions, and franchises contain zero years or digits', () => {
  const allBlock1 = [
    ...MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS,
    ...MANGA_EXPANSION_BLOCK1_PENDING_3_SOLO_LEVELING,
  ];

  for (const item of allBlock1) {
    assert.equal(/\d/.test(item.id), false, `Digit found in id: ${item.id}`);
    assert.equal(/\d/.test(item.illustrationId), false, `Digit found in illustrationId: ${item.illustrationId}`);
    assert.equal(/\d/.test(item.title), false, `Digit found in title: ${item.title}`);
    assert.equal(/\d/.test(item.description), false, `Digit found in description: ${item.description}`);
    assert.equal(/\d/.test(item.franchise), false, `Digit found in franchise: ${item.franchise}`);

    const visibleText = `${item.title} ${item.description}`.toLowerCase();
    assert.equal(visibleText.includes('armored dragon era'), false);
    assert.equal(visibleText.includes('gregoriano'), false);
    assert.equal(visibleText.includes('siglo'), false);
  }
});

test('Block 1.0 strictly enforces franchise calendar systems, certainty levels, and zero calendar normalization', () => {
  const forbiddenNormalizationKeys = [
    'gameYear',
    'normalizationBasis',
    'normalizationAnchor',
    'anchorNativeYear',
    'anchorGameYear',
  ];

  for (const card of MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS) {
    const raw = card as unknown as Record<string, unknown>;
    for (const key of forbiddenNormalizationKeys) {
      assert.equal(key in raw, false, `Forbidden normalization key ${key} present on ${card.id}`);
    }

    if (card.franchise === 'Mushoku Tensei') {
      assert.equal(card.calendarSystem, 'mushoku_armored_dragon_era');
      assert.equal(card.dateApproximate, false);
      assert.equal(card.dateCertainty, 'exacta');
    } else if (card.franchise === 'Bleach') {
      assert.equal(card.calendarSystem, 'gregorian_reconstructed');
      assert.equal(card.dateApproximate, true);
      assert.equal(card.dateCertainty, 'aproximada');
    } else if (card.franchise === 'Black Clover') {
      assert.equal(card.calendarSystem, 'black_clover_reconstructed');
      assert.notEqual(card.calendarSystem, 'gregorian');
      assert.equal(card.dateApproximate, true);
      assert.equal(card.dateCertainty, 'aproximada');
      assert.ok(
        card.referenceYearRationale.toLowerCase().includes('reconstrucción'),
        `Black Clover card ${card.id} must document community reconstruction in referenceYearRationale`
      );
    }
  }

  // Dating audit entries match 1:1 with the 15 dated cards
  MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS.forEach((card, idx) => {
    const audit = MANGA_EXPANSION_BLOCK1_15_DATING_AUDIT[idx];
    assert.equal(audit.cardId, card.id);
    assert.equal(audit.illustrationId, card.illustrationId);
    assert.equal(audit.franchise, card.franchise);
    assert.ok(audit.eventSourceUrl.startsWith('https://'));
    assert.ok(audit.datingSourceUrl.startsWith('https://'));
    if (card.franchise === 'Mushoku Tensei') {
      assert.equal(audit.datingBasis, 'official_explicit');
    } else {
      assert.equal(audit.datingBasis, 'secondary_reconstruction');
    }
  });
});

test('Block 1.0 dated 15 records work with direct numeric chronological comparison and valid ties', () => {
  const revealed = MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS.map((c) => toRevealedCard(c));

  const rudeusBorn = revealed.find((c) => c.id === 'mushoku_rudeus_born')!;
  const displacement = revealed.find((c) => c.id === 'mushoku_displacement_incident')!;
  const ruquag = revealed.find((c) => c.id === 'mushoku_ruquag_mercenary_band')!;
  const graduation = revealed.find((c) => c.id === 'mushoku_magic_university_graduation')!;
  const seventhPower = revealed.find((c) => c.id === 'mushoku_biheiril_seventh_power')!;
  const grimoire = revealed.find((c) => c.id === 'black_clover_five_leaf_grimoire')!;
  const royalKnights = revealed.find((c) => c.id === 'black_clover_royal_knights_selection')!;
  const ichigo = revealed.find((c) => c.id === 'bleach_ichigo_shinigami_powers')!;
  const wandenreich = revealed.find((c) => c.id === 'bleach_wandenreich_invasion')!;

  // Cross-franchise direct numeric ordering: 407 < 417 == 417 < 419 < 430 < 1632 < 1633 < 2001 < 2003
  const timeline = [rudeusBorn, displacement, graduation, seventhPower, grimoire, royalKnights, ichigo, wandenreich];
  for (let i = 1; i < timeline.length; i += 1) {
    assert.ok(timeline[i - 1].year < timeline[i].year);
  }

  const rescueRukia = revealed.find((c) => c.id === 'bleach_rescue_rukia')!;
  const joinsBlackBulls = revealed.find((c) => c.id === 'black_clover_joins_black_bulls')!;

  // Tie in 417 (Mushoku Tensei): inserting ruquag (417) immediately before OR after displacement (417) is valid
  assert.equal(validateChronologicalPlacement(timeline, ruquag.year, 1), true);
  assert.equal(validateChronologicalPlacement(timeline, ruquag.year, 2), true);
  // Inserting ruquag (417) before 407 or after 419 is invalid
  assert.equal(validateChronologicalPlacement(timeline, ruquag.year, 0), false);
  assert.equal(validateChronologicalPlacement(timeline, ruquag.year, 3), false);

  // Valid tie in 1632 (Black Clover) and 2001 (Bleach)
  assert.equal(validateChronologicalPlacement(timeline, joinsBlackBulls.year, 4), true);
  assert.equal(validateChronologicalPlacement(timeline, joinsBlackBulls.year, 5), true);
  assert.equal(validateChronologicalPlacement(timeline, rescueRukia.year, 6), true);
  assert.equal(validateChronologicalPlacement(timeline, rescueRukia.year, 7), true);
});

test('Block 1.0 dated 15 records satisfy strict hidden-card privacy via toPublicCard() and toRevealedCard()', () => {
  const forbiddenPublicKeys = [
    'year',
    'calendarSystem',
    'nativeDateLabel',
    'dateApproximate',
    'dateCertainty',
    'dateRange',
    'source',
    'sourceUrl',
    'secondarySourceUrl',
    'primaryReference',
    'continuityNotes',
    'referenceYearRationale',
    'workOrContinuity',
    'artworkPath',
    'artworkStatus',
  ];

  for (const card of MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS) {
    const pub = toPublicCard(card) as unknown as Record<string, unknown>;
    assert.equal(pub.id, card.id);
    assert.equal(pub.illustrationId, card.illustrationId);
    assert.equal(pub.title, card.title);
    assert.equal(pub.franchise, card.franchise);

    for (const key of forbiddenPublicKeys) {
      assert.equal(key in pub, false, `Private key "${key}" leaked into PublicCard for ${card.id}`);
    }

    const rev = toRevealedCard(card);
    assert.equal(rev.year, card.year);
    assert.equal(rev.calendarSystem, card.calendarSystem);
    assert.equal(rev.nativeDateLabel, card.nativeDateLabel);
    assert.equal(rev.dateApproximate, card.dateApproximate);
    assert.equal(rev.dateCertainty, card.dateCertainty);
    assert.equal(rev.sourceUrl, card.sourceUrl);
  }
});

test('Lote 5 active 152-card deck includes Block 1 dated 15, excludes Solo Leveling pending 3, and preserves frozen sources', () => {
  const activeManga = getDeckCardsForEdition('manga');
  const candidate100 = getMangaCandidate100Cards();
  assert.equal(activeManga.length, 152);
  assert.equal(candidate100.length, 100);

  const activeIds = new Set(activeManga.map((c) => c.id));
  const block1DatedIds = new Set(MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS.map((c) => c.id));
  const pendingSoloIds = new Set(MANGA_EXPANSION_BLOCK1_PENDING_3_SOLO_LEVELING.map((c) => c.id));

  for (const id of block1DatedIds) {
    assert.equal(activeIds.has(id), true, `Block 1 dated card ${id} missing from active 152-card deck`);
  }
  for (const id of pendingSoloIds) {
    assert.equal(activeIds.has(id), false, `Pending Solo Leveling card ${id} leaked into active 152-card deck`);
  }
  for (const card of candidate100) {
    assert.equal(block1DatedIds.has(card.id), false, `Block 1 card ${card.id} leaked into candidate 100-card catalog`);
    assert.equal(pendingSoloIds.has(card.id), false, `Solo Leveling card ${card.id} leaked into candidate 100-card catalog`);
  }

  assert.equal(sha256File('server/data/mangaCards.ts'), EXPECTED_MANGA_CARDS_SHA256);
  assert.equal(sha256File('server/data/historicalCards.ts'), EXPECTED_HISTORICAL_CARDS_SHA256);

  const baseArtCount = fs
    .readdirSync(path.join(ROOT_DIR, 'public/assets/manga-cards'))
    .filter((f) => f.endsWith('.jpg') || f.endsWith('.webp')).length;
  const candidateArtCount = fs
    .readdirSync(path.join(ROOT_DIR, 'public/assets/manga-expansion-candidate'))
    .filter((f) => f.endsWith('.webp')).length;
  assert.equal(baseArtCount, 72);
  assert.equal(candidateArtCount, 28);
});

test('Documentary research manifest reports/manga_expansion_18_research.md exists and covers all 18 events and sources', () => {
  const reportPath = path.join(ROOT_DIR, 'reports/manga_expansion_18_research.md');
  assert.equal(fs.existsSync(reportPath), true, 'Missing reports/manga_expansion_18_research.md');
  const content = fs.readFileSync(reportPath, 'utf8');

  const allIds = [
    ...EXPECTED_DATED_15_MANIFEST.map((e) => e.id),
    ...EXPECTED_PENDING_3_MANIFEST.map((e) => e.id),
  ];
  const allIllusIds = [
    ...EXPECTED_DATED_15_MANIFEST.map((e) => e.illustrationId),
    ...EXPECTED_PENDING_3_MANIFEST.map((e) => e.illustrationId),
  ];

  for (const id of allIds) {
    assert.ok(content.includes(id), `Research manifest missing id ${id}`);
  }
  for (const illusId of allIllusIds) {
    assert.ok(content.includes(illusId), `Research manifest missing illustrationId ${illusId}`);
  }

  const requiredUrls = [
    'https://fliphtml5.com/XxyeetYT/unzv/Mushoku_Tensei_Jobless_Reincarnation_Volume_26/136/',
    'https://fliphtml5.com/utpiy/yjix/Mushoku_Tensei%2C_Vol_26/147/',
    'https://bleach-anime.com/en/story/story.html',
    'https://fictionhorizon.com/bleach-timeline-of-events-explained/',
    'https://specterscans.me/series/bleach/wiki/timeline-of-events',
    'https://www.bleach-bravesouls.com/en/campaign/thousand_year_blood_war/',
    'https://www.reddit.com/r/BlackClover/comments/efpszp/a_timeline_from_chapter_1/',
    'https://www.youtube.com/watch?v=5BCoBo2tXJo',
    'https://www.youtube.com/watch?v=7ZQW7st6PjM',
    'https://ch.netmarble.com/Eng/Games/Detail?bbs_code=1018&post_seq=5430',
    'https://www.oricon-group.com/news/3678/',
    'https://www.youtube.com/watch?v=JRXcbcEnqEs',
  ];

  for (const url of requiredUrls) {
    assert.ok(content.includes(url), `Research manifest missing source URL ${url}`);
  }
});

test('Production client bundle dist/assets/*.js contains zero leaks of Block 1.0 catalog metadata or Solo Leveling records', () => {
  const distAssetsDir = path.join(ROOT_DIR, 'dist/assets');
  if (!fs.existsSync(distAssetsDir)) {
    return;
  }
  const jsFiles = fs.readdirSync(distAssetsDir).filter((f) => f.endsWith('.js'));
  const forbiddenSentinels = [
    'MANGA_EXPANSION_BLOCK1_DATED_15',
    'MANGA_EXPANSION_BLOCK1_PENDING_3',
    'Armored Dragon Era 407',
    'Nacimiento de Rudeus Greyrat',
    'solo_leveling_double_dungeon',
    'solo_leveling_shadow_monarch_class',
    'solo_leveling_jeju_ant_king',
  ];

  for (const file of jsFiles) {
    const code = fs.readFileSync(path.join(distAssetsDir, file), 'utf8');
    for (const sentinel of forbiddenSentinels) {
      assert.equal(
        code.includes(sentinel),
        false,
        `Block 1 metadata sentinel ${sentinel} leaked into production bundle dist/assets/${file}`
      );
    }
  }
});
