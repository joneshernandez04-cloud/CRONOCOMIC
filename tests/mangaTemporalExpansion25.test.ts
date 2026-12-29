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
import { MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS } from '../server/data/mangaExpansionBlock1Dated15.ts';
import { MANGA_EXPANSION_BLOCK1_PENDING_3_SOLO_LEVELING } from '../server/data/mangaExpansionBlock1Pending3.ts';
import {
  MANGA_TEMPORAL_EXPANSION_25_PACK,
  MANGA_TEMPORAL_EXPANSION_25_RECORDS,
} from '../server/data/mangaTemporalExpansion25.ts';
import {
  toPublicCard,
  toRevealedCard,
  validateChronologicalPlacement,
} from '../server/engine/gameEngine.ts';

const ROOT_DIR = process.cwd();
const STAGING_ROOT = path.join(
  ROOT_DIR,
  '.aistudio/artifacts/brain/1d9bc257-c4d3-43dd-b154-4230fa3498ac/manga_temporal_expansion_25'
);

const EXPECTED_MANGA_CARDS_SHA256 =
  'cc437c8bf44b771e222174db745ca459240bb2887fd88604dfb1a757398c1c35';
const EXPECTED_HISTORICAL_CARDS_SHA256 =
  '23850a8197b78a0e916b5b12841515f56abd273d65432ef8e6707b930334f607';
const EXPECTED_CATALOG_REGISTRY_SHA256 =
  '5d7102e50b1982574eff2e580ae5917f4bc4a865a69c6521c17920d3b6956bba';

function sha256File(absPath: string): string {
  return crypto.createHash('sha256').update(fs.readFileSync(absPath)).digest('hex');
}

const EXPECTED_25_MANIFEST = [
  { order: 1, tanda: 1, id: 'op_void_century_begins', illustrationId: 'manga_op_void_century_begins', year: 600, proposedYear: 600, yearCorrected: false },
  { order: 2, tanda: 1, id: 'db_saiyans_defeat_tsufuru', illustrationId: 'manga_db_saiyans_defeat_tsufuru', year: 730, proposedYear: 730, yearCorrected: false },
  { order: 3, tanda: 1, id: 'db_planet_vegeta_destroyed', illustrationId: 'manga_db_planet_vegeta_destroyed', year: 737, proposedYear: 737, yearCorrected: false },
  { order: 4, tanda: 1, id: 'mt_laplace_unifies_demon_tribes', illustrationId: 'manga_mt_laplace_unifies_demon_tribes', year: -593, proposedYear: -593, yearCorrected: false },
  { order: 5, tanda: 1, id: 'mt_laplace_central_continent_campaign', illustrationId: 'manga_mt_laplace_central_continent_campaign', year: -93, proposedYear: -93, yearCorrected: false },
  { order: 6, tanda: 1, id: 'mt_seven_heroes_defeat_laplace', illustrationId: 'manga_mt_seven_heroes_defeat_laplace', year: 1, proposedYear: 7, yearCorrected: true },
  { order: 7, tanda: 1, id: 'bleach_original_gotei_defeats_quincy', illustrationId: 'manga_bleach_original_gotei_defeats_quincy', year: 1001, proposedYear: 1001, yearCorrected: false },
  { order: 8, tanda: 2, id: 'bleach_urahara_becomes_captain', illustrationId: 'manga_bleach_urahara_becomes_captain', year: 1891, proposedYear: 1891, yearCorrected: false },
  { order: 9, tanda: 2, id: 'bleach_visored_incident', illustrationId: 'manga_bleach_visored_incident', year: 1900, proposedYear: 1900, yearCorrected: false },
  { order: 10, tanda: 2, id: 'black_clover_elf_massacre', illustrationId: 'manga_black_clover_elf_massacre', year: 1132, proposedYear: 1132, yearCorrected: false },
  { order: 11, tanda: 2, id: 'black_clover_first_wizard_king', illustrationId: 'manga_black_clover_first_wizard_king', year: 1132, proposedYear: 1132, yearCorrected: false },
  { order: 12, tanda: 2, id: 'demon_slayer_muzan_first_demon', illustrationId: 'manga_demon_slayer_muzan_first_demon', year: 919, proposedYear: 919, yearCorrected: false },
  { order: 13, tanda: 2, id: 'jjk_sukuna_heian_era', illustrationId: 'manga_jjk_sukuna_heian_era', year: 1017, proposedYear: 1017, yearCorrected: false },
  { order: 14, tanda: 3, id: 'fma_xerxes_fall', illustrationId: 'manga_fma_xerxes_fall', year: 1514, proposedYear: 1514, yearCorrected: false },
  { order: 15, tanda: 3, id: 'aot_ymir_origin_of_titans', illustrationId: 'manga_aot_ymir_origin_of_titans', year: -1150, proposedYear: -1150, yearCorrected: false },
  { order: 16, tanda: 3, id: 'fairy_tail_400_year_plan_begins', illustrationId: 'manga_fairy_tail_400_year_plan_begins', year: 377, proposedYear: 377, yearCorrected: false },
  { order: 17, tanda: 3, id: 'baccano_advenna_avis_voyage', illustrationId: 'manga_baccano_advenna_avis_voyage', year: 1711, proposedYear: 1711, yearCorrected: false },
  { order: 18, tanda: 3, id: 'hellsing_warsaw_operation', illustrationId: 'manga_hellsing_warsaw_operation', year: 1944, proposedYear: 1944, yearCorrected: false },
  { order: 19, tanda: 3, id: 'cyberpunk_fourth_corporate_war', illustrationId: 'manga_cyberpunk_fourth_corporate_war', year: 2021, proposedYear: 2022, yearCorrected: true },
  { order: 20, tanda: 4, id: 'cyberpunk_arasaka_tower_destroyed', illustrationId: 'manga_cyberpunk_arasaka_tower_destroyed', year: 2023, proposedYear: 2023, yearCorrected: false },
  { order: 21, tanda: 4, id: 'mahouka_third_world_war_begins', illustrationId: 'manga_mahouka_third_world_war_begins', year: 2045, proposedYear: 2045, yearCorrected: false },
  { order: 22, tanda: 4, id: 'mahouka_international_magic_association', illustrationId: 'manga_mahouka_international_magic_association', year: 2046, proposedYear: 2046, yearCorrected: false },
  { order: 23, tanda: 4, id: 'mahouka_great_han_collapse', illustrationId: 'manga_mahouka_great_han_collapse', year: 2064, proposedYear: 2064, yearCorrected: false },
  { order: 24, tanda: 4, id: 'mahouka_third_world_war_ends', illustrationId: 'manga_mahouka_third_world_war_ends', year: 2065, proposedYear: 2065, yearCorrected: false },
  { order: 25, tanda: 4, id: 'sao_yuna_first_live', illustrationId: 'manga_sao_yuna_first_live', year: 2026, proposedYear: 2026, yearCorrected: false },
] as const;

test('Temporal Expansion 25 contains all 25 verified records with exact IDs, years, and documentary corrections', () => {
  assert.equal(MANGA_TEMPORAL_EXPANSION_25_RECORDS.length, 25);
  assert.equal(MANGA_TEMPORAL_EXPANSION_25_PACK.totalCards, 25);
  assert.equal(MANGA_TEMPORAL_EXPANSION_25_PACK.activeInGame, false);
  assert.equal(MANGA_TEMPORAL_EXPANSION_25_PACK.integratedInCandidate100, false);

  MANGA_TEMPORAL_EXPANSION_25_RECORDS.forEach((card, idx) => {
    const exp = EXPECTED_25_MANIFEST[idx];
    assert.equal(card.order, exp.order);
    assert.equal(card.tanda, exp.tanda);
    assert.equal(card.id, exp.id);
    assert.equal(card.illustrationId, exp.illustrationId);
    assert.equal(card.year, exp.year);
    assert.equal(card.proposedYear, exp.proposedYear);
    assert.equal(card.yearCorrected, exp.yearCorrected);
    assert.equal(card.edition, 'manga');
    assert.equal(card.artworkPath, `/assets/manga-temporal-25/${exp.illustrationId}.webp`);
    assert.equal(card.artworkStatus, 'candidate_art_integrated');
    assert.ok(card.calendarSystem in CALENDAR_SYSTEM_LABELS);
    assert.ok(card.sourceUrl.startsWith('https://'));

    if (card.dateClassification === 'aproximada' || card.dateClassification === 'reconstruida') {
      assert.equal(card.dateApproximate, true);
      assert.equal(card.dateCertainty, 'aproximada');
      assert.ok(card.secondarySourceUrl?.startsWith('https://'), `Missing secondary source on ${card.id}`);
      assert.ok(card.referenceYear !== null, `Missing referenceYear on ${card.id}`);
      assert.ok(card.calculationFormula !== null, `Missing calculationFormula on ${card.id}`);
    } else {
      assert.equal(card.dateApproximate, false);
      assert.equal(card.dateCertainty, 'exacta');
    }
  });

  // Verify exactly 3 negative-year records and 2 corrected-year records
  const negativeYears = MANGA_TEMPORAL_EXPANSION_25_RECORDS.filter((c) => c.year < 0).map((c) => c.year);
  assert.deepEqual(negativeYears, [-593, -93, -1150]);

  const corrected = MANGA_TEMPORAL_EXPANSION_25_RECORDS.filter((c) => c.yearCorrected).map((c) => ({
    id: c.id,
    from: c.proposedYear,
    to: c.year,
  }));
  assert.deepEqual(corrected, [
    { id: 'mt_seven_heroes_defeat_laplace', from: 7, to: 1 },
    { id: 'cyberpunk_fourth_corporate_war', from: 2022, to: 2021 },
  ]);
});

test('Zero ID, illustrationId, or title collisions across all 215 records (Classic 72 + Base 72 + Exp28 + Block1 18 + Temporal 25)', () => {
  const combined = [
    ...DEMO_UNIVERSAL_HISTORY_PACK.cards,
    ...MANGA_GREGORIAN_PACK.cards,
    ...MANGA_EXPANSION_28_VERIFIED_RECORDS,
    ...MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS,
    ...MANGA_EXPANSION_BLOCK1_PENDING_3_SOLO_LEVELING,
    ...MANGA_TEMPORAL_EXPANSION_25_RECORDS,
  ];
  assert.equal(combined.length, 105 + 72 + 28 + 18 + 25);

  const ids = new Set(combined.map((c) => c.id));
  const illus = new Set(combined.map((c) => c.illustrationId));
  const titles = new Set(combined.map((c) => c.title.trim().toLowerCase()));

  assert.equal(ids.size, combined.length, 'Duplicate id detected across 215 records');
  assert.equal(illus.size, combined.length, 'Duplicate illustrationId detected across 215 records');
  assert.equal(titles.size, combined.length, 'Duplicate title detected across 215 records');
});

test('Temporal 25 titles, descriptions, and franchises contain zero digits/years and zero calendar normalization keys', () => {
  const forbiddenKeys = [
    'gameYear',
    'normalizationBasis',
    'normalizationAnchor',
    'anchorNativeYear',
    'anchorGameYear',
  ];

  for (const card of MANGA_TEMPORAL_EXPANSION_25_RECORDS) {
    assert.equal(/\d/.test(card.title), false, `Digit in title: ${card.title}`);
    assert.equal(/\d/.test(card.description), false, `Digit in description: ${card.description}`);
    assert.equal(/\d/.test(card.franchise), false, `Digit in franchise: ${card.franchise}`);

    const raw = card as unknown as Record<string, unknown>;
    for (const k of forbiddenKeys) {
      assert.equal(k in raw, false, `Forbidden normalization key ${k} present on ${card.id}`);
    }
  }
});

test('Direct numeric chronological ordering supports negative years (-1150 < -593 < -93 < 1 < ... < 2065) and valid 1132 tie without engine changes', () => {
  const revealed = MANGA_TEMPORAL_EXPANSION_25_RECORDS.map((c) => toRevealedCard(c));
  const sortedUnique = [...revealed]
    .filter((c) => c.id !== 'black_clover_first_wizard_king')
    .sort((a, b) => a.year - b.year);

  assert.equal(sortedUnique[0].id, 'aot_ymir_origin_of_titans');
  assert.equal(sortedUnique[0].year, -1150);
  assert.equal(sortedUnique[1].id, 'mt_laplace_unifies_demon_tribes');
  assert.equal(sortedUnique[1].year, -593);
  assert.equal(sortedUnique[2].id, 'mt_laplace_central_continent_campaign');
  assert.equal(sortedUnique[2].year, -93);
  assert.equal(sortedUnique[3].id, 'mt_seven_heroes_defeat_laplace');
  assert.equal(sortedUnique[3].year, 1);
  assert.equal(sortedUnique[sortedUnique.length - 1].year, 2065);

  for (let i = 1; i < sortedUnique.length; i += 1) {
    assert.ok(sortedUnique[i - 1].year < sortedUnique[i].year);
  }

  // Insert -1150 at index 0 of [-593, -93, 1, 377]
  const baseLine = sortedUnique.slice(1, 5); // [-593, -93, 1, 377]
  assert.equal(validateChronologicalPlacement(baseLine, -1150, 0), true);
  assert.equal(validateChronologicalPlacement(baseLine, -1150, 1), false);
  // Insert -93 between -593 and 1
  const lineNoMinus93 = [sortedUnique[0], sortedUnique[1], sortedUnique[3]]; // [-1150, -593, 1]
  assert.equal(validateChronologicalPlacement(lineNoMinus93, -93, 2), true);
  assert.equal(validateChronologicalPlacement(lineNoMinus93, -93, 1), false);
  assert.equal(validateChronologicalPlacement(lineNoMinus93, -93, 3), false);

  // Valid tie at 1132 between black_clover_elf_massacre and black_clover_first_wizard_king
  const elfIdx = sortedUnique.findIndex((c) => c.id === 'black_clover_elf_massacre');
  assert.ok(elfIdx > 0);
  assert.equal(validateChronologicalPlacement(sortedUnique, 1132, elfIdx), true);
  assert.equal(validateChronologicalPlacement(sortedUnique, 1132, elfIdx + 1), true);
  assert.equal(validateChronologicalPlacement(sortedUnique, 1132, elfIdx - 1), false);
  assert.equal(validateChronologicalPlacement(sortedUnique, 1132, elfIdx + 2), false);
});

test('Temporal 25 cards satisfy strict hidden-card privacy via toPublicCard() and toRevealedCard()', () => {
  const forbiddenPublicKeys = [
    'year',
    'proposedYear',
    'yearCorrected',
    'calendarSystem',
    'nativeDateLabel',
    'dateApproximate',
    'dateCertainty',
    'dateClassification',
    'referenceYear',
    'calculationFormula',
    'source',
    'sourceUrl',
    'secondarySourceUrl',
    'primaryReference',
    'continuityNotes',
    'referenceYearRationale',
    'stagingWebpPath',
    'artworkStatus',
  ];

  for (const card of MANGA_TEMPORAL_EXPANSION_25_RECORDS) {
    const pub = toPublicCard(card) as unknown as Record<string, unknown>;
    assert.equal(pub.id, card.id);
    assert.equal(pub.illustrationId, card.illustrationId);
    assert.equal(pub.title, card.title);
    for (const k of forbiddenPublicKeys) {
      assert.equal(k in pub, false, `Private key "${k}" leaked into PublicCard for ${card.id}`);
    }

    const rev = toRevealedCard(card);
    assert.equal(rev.year, card.year);
    assert.equal(rev.calendarSystem, card.calendarSystem);
    assert.equal(rev.nativeDateLabel, card.nativeDateLabel);
  }
});

test('All 25 staging illustrations, SHA-256 hashes, manifest JSON, contact sheets, and QA reports are complete and valid', () => {
  const manifestPath = path.join(STAGING_ROOT, 'reports/manifest_temporal25.json');
  const shaPath = path.join(STAGING_ROOT, 'reports/SHA256SUMS_25.txt');
  const researchPath = path.join(STAGING_ROOT, 'reports/manga_temporal25_research.md');
  const artQaPath = path.join(STAGING_ROOT, 'reports/manga_temporal25_art_qa.md');
  const fullSheetPath = path.join(STAGING_ROOT, 'qa_sheets/temporal_25_full_qa.jpg');
  const thumbSheetPath = path.join(STAGING_ROOT, 'qa_sheets/temporal_25_136x102_qa.png');

  for (const p of [manifestPath, shaPath, researchPath, artQaPath, fullSheetPath, thumbSheetPath]) {
    assert.equal(fs.existsSync(p), true, `Missing staging deliverable: ${p}`);
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.equal(manifest.integratedIntoApp, false);
  assert.equal(manifest.activeDeckCards, 72);
  assert.equal(manifest.totals.totalCards, 25);
  assert.equal(manifest.totals.approvedCards, 25);
  assert.ok(manifest.totals.maxGoldPct <= 3.5, `Max goldPct exceeded 3.5%: ${manifest.totals.maxGoldPct}`);

  const shaLines = fs.readFileSync(shaPath, 'utf8').trim().split('\n');
  assert.equal(shaLines.length, 25);

  const shaByRel = new Map<string, string>();
  for (const line of shaLines) {
    const [hash, rel] = line.trim().split(/\s+/);
    shaByRel.set(rel, hash);
  }

  for (const rec of MANGA_TEMPORAL_EXPANSION_25_RECORDS) {
    const tandaWebp = path.join(STAGING_ROOT, rec.stagingWebpPath);
    const consolidatedWebp = path.join(STAGING_ROOT, 'webp_q85', `${rec.illustrationId}.webp`);
    const previewPng = path.join(STAGING_ROOT, 'previews_136x102', `${rec.illustrationId}_136x102.png`);

    assert.equal(fs.existsSync(tandaWebp), true, `Missing ${tandaWebp}`);
    assert.equal(fs.existsSync(consolidatedWebp), true, `Missing ${consolidatedWebp}`);
    assert.equal(fs.existsSync(previewPng), true, `Missing ${previewPng}`);

    // Verify WebP RIFF/WEBP magic header
    const header = fs.readFileSync(tandaWebp).subarray(0, 12).toString('ascii');
    assert.ok(header.startsWith('RIFF') && header.endsWith('WEBP'), `Invalid WebP header on ${rec.illustrationId}`);

    const actualSha = sha256File(tandaWebp);
    assert.equal(actualSha, sha256File(consolidatedWebp), `Hash mismatch webp_q85 vs tanda for ${rec.illustrationId}`);
    assert.equal(actualSha, shaByRel.get(rec.stagingWebpPath), `Hash mismatch vs SHA256SUMS_25.txt for ${rec.illustrationId}`);

    const mCard = manifest.cards.find((c: { illustrationId: string }) => c.illustrationId === rec.illustrationId);
    assert.ok(mCard, `Missing manifest entry for ${rec.illustrationId}`);
    assert.equal(mCard.webpSha256, actualSha);
    assert.equal(mCard.width, 1200);
    assert.equal(mCard.height, 900);
    assert.equal(mCard.colorspace, 'sRGB');
    assert.ok(mCard.goldPct <= 3.5, `goldPct > 3.5% on ${rec.illustrationId}`);
  }
});

test('Lote 5 active 152-card deck includes Temporal 25 while frozen source files, candidate 100, and dist bundle remain intact', () => {
  const activeManga = getDeckCardsForEdition('manga');
  const candidate100 = getMangaCandidate100Cards();
  assert.equal(activeManga.length, 152);
  assert.equal(candidate100.length, 100);

  const activeIds = new Set(activeManga.map((c) => c.id));
  const temporalIds = new Set(MANGA_TEMPORAL_EXPANSION_25_RECORDS.map((c) => c.id));
  for (const id of temporalIds) {
    assert.equal(activeIds.has(id), true, `Temporal card ${id} missing from active 152-card deck`);
  }
  for (const c of candidate100) {
    assert.equal(temporalIds.has(c.id), false, `Temporal card ${c.id} leaked into candidate 100-card catalog`);
  }

  assert.equal(sha256File(path.join(ROOT_DIR, 'server/data/mangaCards.ts')), EXPECTED_MANGA_CARDS_SHA256);
  assert.equal(sha256File(path.join(ROOT_DIR, 'server/data/historicalCards.ts')), EXPECTED_HISTORICAL_CARDS_SHA256);

  const baseArtCount = fs
    .readdirSync(path.join(ROOT_DIR, 'public/assets/manga-cards'))
    .filter((f) => f.endsWith('.jpg') || f.endsWith('.webp')).length;
  const candidateArtCount = fs
    .readdirSync(path.join(ROOT_DIR, 'public/assets/manga-expansion-candidate'))
    .filter((f) => f.endsWith('.webp')).length;
  const classicImages = fs.readdirSync(path.join(ROOT_DIR, 'src/assets/images'));

  assert.equal(baseArtCount, 72);
  assert.equal(candidateArtCount, 28);
  assert.equal(classicImages.length, 102);
  assert.equal(classicImages.some((f) => f.startsWith('t25_')), false, 'Staging image leaked into src/assets/images');

  const distAssetsDir = path.join(ROOT_DIR, 'dist/assets');
  if (fs.existsSync(distAssetsDir)) {
    const jsFiles = fs.readdirSync(distAssetsDir).filter((f) => f.endsWith('.js'));
    const forbiddenSentinels = [
      'MANGA_TEMPORAL_EXPANSION_25',
      'c. Kaienreki 600',
      'Comienza el Siglo Vacío',
      'Yuna celebra su primer concierto',
      'Armored Dragon Era K1',
    ];
    for (const f of jsFiles) {
      const code = fs.readFileSync(path.join(distAssetsDir, f), 'utf8');
      for (const s of forbiddenSentinels) {
        assert.equal(code.includes(s), false, `Temporal metadata sentinel ${s} leaked into dist/assets/${f}`);
      }
    }
  }
});
