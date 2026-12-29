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
import { MANGA_TEMPORAL_EXPANSION_25_RECORDS } from '../server/data/mangaTemporalExpansion25.ts';
import {
  MANGA_HISTORICAL_EXPANSION_12_PACK,
  MANGA_HISTORICAL_EXPANSION_12_RECORDS,
} from '../server/data/mangaHistoricalExpansion12.ts';
import {
  toPublicCard,
  toRevealedCard,
  validateChronologicalPlacement,
} from '../server/engine/gameEngine.ts';

const ROOT_DIR = process.cwd();
const STAGING_ROOT = path.join(
  ROOT_DIR,
  '.aistudio/artifacts/brain/1d9bc257-c4d3-43dd-b154-4230fa3498ac/manga_historical_expansion_12'
);

const EXPECTED_MANGA_CARDS_SHA256 =
  'cc437c8bf44b771e222174db745ca459240bb2887fd88604dfb1a757398c1c35';
const EXPECTED_HISTORICAL_CARDS_SHA256 =
  '23850a8197b78a0e916b5b12841515f56abd273d65432ef8e6707b930334f607';
const EXPECTED_CATALOG_REGISTRY_SHA256 =
  '5d7102e50b1982574eff2e580ae5917f4bc4a865a69c6521c17920d3b6956bba';
const EXPECTED_EXPANSION_28_SHA256 =
  '2ee39703049d880ae94b20b0da6e75fd013189ede146647e099618a29ec22350';
const EXPECTED_TEMPORAL_25_SHA256 =
  'e37f2f6d9aa1c623db3eff8159f4557ace574b4a5a9c189c79533ba8b3258cac';

function sha256File(absPath: string): string {
  return crypto.createHash('sha256').update(fs.readFileSync(absPath)).digest('hex');
}

const EXPECTED_12_MANIFEST = [
  { order: 1, tanda: 1, id: 'fairy_tail_guild_founded', illustrationId: 'manga_fairy_tail_guild_founded', year: 686, classification: 'confirmada', calendar: 'fairy_tail_x' },
  { order: 2, tanda: 1, id: 'fairy_tail_trade_war_ends', illustrationId: 'manga_fairy_tail_trade_war_ends', year: 690, classification: 'confirmada', calendar: 'fairy_tail_x' },
  { order: 3, tanda: 1, id: 'aot_karl_fritz_walls', illustrationId: 'manga_aot_karl_fritz_walls', year: 743, classification: 'reconstruida', calendar: 'aot_paradis' },
  { order: 4, tanda: 1, id: 'vinland_erik_red_greenland', illustrationId: 'manga_vinland_erik_red_greenland', year: 986, classification: 'aproximada', calendar: 'gregorian' },
  { order: 5, tanda: 1, id: 'vinland_leif_erikson_vinland', illustrationId: 'manga_vinland_leif_erikson_vinland', year: 1000, classification: 'aproximada', calendar: 'gregorian' },
  { order: 6, tanda: 1, id: 'inuyasha_naraku_separates_kikyo', illustrationId: 'manga_inuyasha_naraku_separates_kikyo', year: 1515, classification: 'reconstruida', calendar: 'gregorian' },
  { order: 7, tanda: 2, id: 'vagabond_musashi_kojiro_duel', illustrationId: 'manga_vagabond_musashi_kojiro_duel', year: 1612, classification: 'confirmada', calendar: 'gregorian' },
  { order: 8, tanda: 2, id: 'vagabond_five_rings_completed', illustrationId: 'manga_vagabond_five_rings_completed', year: 1645, classification: 'confirmada', calendar: 'gregorian' },
  { order: 9, tanda: 2, id: '20th_century_boys_osaka_expo', illustrationId: 'manga_20th_century_boys_osaka_expo', year: 1970, classification: 'confirmada', calendar: 'gregorian' },
  { order: 10, tanda: 2, id: 'tokyo_revengers_toman_founded', illustrationId: 'manga_tokyo_revengers_toman_founded', year: 2003, classification: 'confirmada', calendar: 'gregorian' },
  { order: 11, tanda: 2, id: 'evangelion_fuyutsuki_joins_gehirn', illustrationId: 'manga_evangelion_fuyutsuki_joins_gehirn', year: 2003, classification: 'confirmada', calendar: 'gregorian' },
  { order: 12, tanda: 2, id: 'evangelion_yui_unit01_contact', illustrationId: 'manga_evangelion_yui_unit01_contact', year: 2004, classification: 'confirmada', calendar: 'gregorian' },
] as const;

test('Historical Expansion 12 contains exactly 12 verified records with exact IDs, calendars, years, and certainty classifications', () => {
  assert.equal(MANGA_HISTORICAL_EXPANSION_12_RECORDS.length, 12);
  assert.equal(MANGA_HISTORICAL_EXPANSION_12_PACK.totalCards, 12);
  assert.equal(MANGA_HISTORICAL_EXPANSION_12_PACK.activeInGame, false);
  assert.equal(MANGA_HISTORICAL_EXPANSION_12_PACK.integratedInCandidate100, false);

  MANGA_HISTORICAL_EXPANSION_12_RECORDS.forEach((card, idx) => {
    const exp = EXPECTED_12_MANIFEST[idx];
    assert.equal(card.order, exp.order);
    assert.equal(card.tanda, exp.tanda);
    assert.equal(card.id, exp.id);
    assert.equal(card.illustrationId, exp.illustrationId);
    assert.equal(card.year, exp.year);
    assert.equal(card.calendarSystem, exp.calendar);
    assert.equal(card.dateClassification, exp.classification);
    assert.equal(card.edition, 'manga');
    assert.equal(card.artworkPath, `/assets/manga-historical-12/${exp.illustrationId}.webp`);
    assert.equal(card.artworkStatus, 'candidate_art_integrated');
    assert.ok(card.calendarSystem in CALENDAR_SYSTEM_LABELS);
    assert.ok(card.sourceUrl.startsWith('https://'));
    assert.ok(card.secondarySourceUrl.startsWith('https://'));

    if (card.dateClassification === 'aproximada' || card.dateClassification === 'reconstruida') {
      assert.equal(card.dateApproximate, true);
      assert.equal(card.dateCertainty, 'aproximada');
    } else {
      assert.equal(card.dateApproximate, false);
      assert.equal(card.dateCertainty, 'exacta');
    }
  });
});

test('Zero ID, illustrationId, or title collisions across all 227 records (Classic 72 + Base 72 + Exp28 + Block1 18 + Temporal 25 + Historical 12)', () => {
  const combined = [
    ...DEMO_UNIVERSAL_HISTORY_PACK.cards,
    ...MANGA_GREGORIAN_PACK.cards,
    ...MANGA_EXPANSION_28_VERIFIED_RECORDS,
    ...MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS,
    ...MANGA_EXPANSION_BLOCK1_PENDING_3_SOLO_LEVELING,
    ...MANGA_TEMPORAL_EXPANSION_25_RECORDS,
    ...MANGA_HISTORICAL_EXPANSION_12_RECORDS,
  ];
  assert.equal(combined.length, 105 + 72 + 28 + 18 + 25 + 12);

  const ids = new Set(combined.map((c) => c.id));
  const illus = new Set(combined.map((c) => c.illustrationId));
  const titles = new Set(combined.map((c) => c.title.trim().toLowerCase()));

  assert.equal(ids.size, combined.length, 'Duplicate id detected across 227 records');
  assert.equal(illus.size, combined.length, 'Duplicate illustrationId detected across 227 records');
  assert.equal(titles.size, combined.length, 'Duplicate title detected across 227 records');
});

test('Historical 12 titles and descriptions contain zero digits/years and zero calendar normalization keys', () => {
  const forbiddenKeys = [
    'gameYear',
    'normalizationBasis',
    'normalizationAnchor',
    'anchorNativeYear',
    'anchorGameYear',
  ];

  for (const card of MANGA_HISTORICAL_EXPANSION_12_RECORDS) {
    assert.equal(/\d/.test(card.title), false, `Digit in title: ${card.title}`);
    assert.equal(/\d/.test(card.description), false, `Digit in description: ${card.description}`);

    const raw = card as unknown as Record<string, unknown>;
    for (const k of forbiddenKeys) {
      assert.equal(k in raw, false, `Forbidden normalization key ${k} present on ${card.id}`);
    }
  }
});

test('Direct numeric chronological ordering works cleanly across all 12 cards including valid tie at 2003', () => {
  const revealed = MANGA_HISTORICAL_EXPANSION_12_RECORDS.map((c) => toRevealedCard(c));
  const uniqueTimeline = revealed.filter((c) => c.id !== 'evangelion_fuyutsuki_joins_gehirn');

  for (let i = 1; i < uniqueTimeline.length; i += 1) {
    assert.ok(uniqueTimeline[i - 1].year < uniqueTimeline[i].year);
  }

  // Valid tie at 2003 between tokyo_revengers_toman_founded (index 9) and evangelion_fuyutsuki_joins_gehirn
  const tomanIdx = uniqueTimeline.findIndex((c) => c.id === 'tokyo_revengers_toman_founded');
  assert.equal(tomanIdx, 9);
  assert.equal(validateChronologicalPlacement(uniqueTimeline, 2003, tomanIdx), true);
  assert.equal(validateChronologicalPlacement(uniqueTimeline, 2003, tomanIdx + 1), true);
  assert.equal(validateChronologicalPlacement(uniqueTimeline, 2003, tomanIdx - 1), false);
  assert.equal(validateChronologicalPlacement(uniqueTimeline, 2003, tomanIdx + 2), false);
});

test('Historical 12 cards enforce strict hidden-card privacy via toPublicCard() and toRevealedCard()', () => {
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

  for (const card of MANGA_HISTORICAL_EXPANSION_12_RECORDS) {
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

test('All 12 staging illustrations, SHA-256 hashes, manifest JSON, contact sheets, and QA reports are complete and valid', () => {
  const manifestPath = path.join(STAGING_ROOT, 'reports/manifest_historical12.json');
  const shaPath = path.join(STAGING_ROOT, 'reports/SHA256SUMS_12.txt');
  const researchPath = path.join(STAGING_ROOT, 'reports/manga_historical12_research.md');
  const artQaPath = path.join(STAGING_ROOT, 'reports/manga_historical12_art_qa.md');
  const fullSheetPath = path.join(STAGING_ROOT, 'qa_sheets/historical_12_full_qa.jpg');
  const thumbSheetPath = path.join(STAGING_ROOT, 'qa_sheets/historical_12_136x102_qa.png');

  for (const p of [manifestPath, shaPath, researchPath, artQaPath, fullSheetPath, thumbSheetPath]) {
    assert.equal(fs.existsSync(p), true, `Missing staging deliverable: ${p}`);
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.equal(manifest.integratedIntoApp, false);
  assert.equal(manifest.activeDeckCards, 72);
  assert.equal(manifest.totals.totalCards, 12);
  assert.equal(manifest.totals.approvedCards, 12);
  assert.equal(manifest.warnings.length, 0);
  assert.ok(manifest.totals.maxGoldPct <= 3.5);

  const shaLines = fs.readFileSync(shaPath, 'utf8').trim().split('\n');
  assert.equal(shaLines.length, 12);
  const shaByRel = new Map<string, string>();
  for (const line of shaLines) {
    const [hash, rel] = line.trim().split(/\s+/);
    shaByRel.set(rel, hash);
  }

  for (const rec of MANGA_HISTORICAL_EXPANSION_12_RECORDS) {
    const tandaWebp = path.join(STAGING_ROOT, rec.stagingWebpPath);
    const consolidatedWebp = path.join(STAGING_ROOT, 'webp_q85', `${rec.illustrationId}.webp`);
    const previewPng = path.join(STAGING_ROOT, 'previews_136x102', `${rec.illustrationId}_136x102.png`);

    assert.equal(fs.existsSync(tandaWebp), true, `Missing ${tandaWebp}`);
    assert.equal(fs.existsSync(consolidatedWebp), true, `Missing ${consolidatedWebp}`);
    assert.equal(fs.existsSync(previewPng), true, `Missing ${previewPng}`);

    const header = fs.readFileSync(tandaWebp).subarray(0, 12).toString('ascii');
    assert.ok(header.startsWith('RIFF') && header.endsWith('WEBP'), `Invalid WebP header on ${rec.illustrationId}`);

    const actualSha = sha256File(tandaWebp);
    assert.equal(actualSha, sha256File(consolidatedWebp));
    assert.equal(actualSha, shaByRel.get(rec.stagingWebpPath));

    const mCard = manifest.cards.find((c: { illustrationId: string }) => c.illustrationId === rec.illustrationId);
    assert.ok(mCard);
    assert.equal(mCard.webpSha256, actualSha);
    assert.equal(mCard.width, 1200);
    assert.equal(mCard.height, 900);
    assert.equal(mCard.colorspace, 'sRGB');
    assert.equal(mCard.borderStatus, 'FULL_BLEED_OK');
    assert.ok(mCard.goldPct <= 3.5);
  }
});

test('Lote 5 active 152-card deck includes Historical 12 while frozen sources, candidate 100, and dist bundle remain intact', () => {
  const activeManga = getDeckCardsForEdition('manga');
  const candidate100 = getMangaCandidate100Cards();
  assert.equal(activeManga.length, 152);
  assert.equal(candidate100.length, 100);

  const activeIds = new Set(activeManga.map((c) => c.id));
  const histIds = new Set(MANGA_HISTORICAL_EXPANSION_12_RECORDS.map((c) => c.id));
  for (const id of histIds) {
    assert.equal(activeIds.has(id), true, `Historical card ${id} missing from active 152-card deck`);
  }
  for (const c of candidate100) {
    assert.equal(histIds.has(c.id), false, `Historical card ${c.id} leaked into candidate 100-card catalog`);
  }

  assert.equal(sha256File(path.join(ROOT_DIR, 'server/data/mangaCards.ts')), EXPECTED_MANGA_CARDS_SHA256);
  assert.equal(sha256File(path.join(ROOT_DIR, 'server/data/historicalCards.ts')), EXPECTED_HISTORICAL_CARDS_SHA256);
  assert.equal(sha256File(path.join(ROOT_DIR, 'server/data/mangaCardsExpansion28.ts')), EXPECTED_EXPANSION_28_SHA256);
  assert.equal(sha256File(path.join(ROOT_DIR, 'server/data/mangaTemporalExpansion25.ts')), EXPECTED_TEMPORAL_25_SHA256);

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
  assert.equal(classicImages.some((f) => f.startsWith('h12_')), false, 'Staging image leaked into src/assets/images');

  const distAssetsDir = path.join(ROOT_DIR, 'dist/assets');
  if (fs.existsSync(distAssetsDir)) {
    const jsFiles = fs.readdirSync(distAssetsDir).filter((f) => f.endsWith('.js'));
    const forbiddenSentinels = [
      'MANGA_HISTORICAL_EXPANSION_12',
      'Abril de X686',
      'Mavis Vermillion funda el gremio Fairy Tail',
      'Yui Ikari desaparece en el experimento',
    ];
    for (const f of jsFiles) {
      const code = fs.readFileSync(path.join(distAssetsDir, f), 'utf8');
      for (const s of forbiddenSentinels) {
        assert.equal(code.includes(s), false, `Historical metadata sentinel ${s} leaked into dist/assets/${f}`);
      }
    }
  }
});
