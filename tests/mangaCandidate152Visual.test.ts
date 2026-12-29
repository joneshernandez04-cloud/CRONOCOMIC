import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DEMO_UNIVERSAL_HISTORY_PACK } from '../server/data/historicalCards.ts';
import { MANGA_GREGORIAN_PACK } from '../server/data/mangaCards.ts';
import { getDeckCardsForEdition } from '../server/data/catalogRegistry.ts';
import { MANGA_EXPANSION_28_VERIFIED_RECORDS } from '../server/data/mangaCardsExpansion28.ts';
import { MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS } from '../server/data/mangaExpansionBlock1Dated15.ts';
import { MANGA_EXPANSION_BLOCK1_PENDING_3_SOLO_LEVELING } from '../server/data/mangaExpansionBlock1Pending3.ts';
import { MANGA_TEMPORAL_EXPANSION_25_RECORDS } from '../server/data/mangaTemporalExpansion25.ts';
import { MANGA_HISTORICAL_EXPANSION_12_RECORDS } from '../server/data/mangaHistoricalExpansion12.ts';
import { MATCH_DECK_SIZE, toPublicCard } from '../server/engine/gameEngine.ts';
import { MANGA_ART_IDS } from '../src/lib/mangaArtRegistry.ts';
import {
  MANGA_ALL_CANDIDATE_152_ART_IDS,
  MANGA_BLOCK1_15_ART_IDS,
  MANGA_BLOCK1_15_PUBLIC_BASE_PATH,
  MANGA_EXPANSION_CANDIDATE_ART_IDS,
  MANGA_HISTORICAL_12_ART_IDS,
  MANGA_HISTORICAL_12_PUBLIC_BASE_PATH,
  MANGA_TEMPORAL_25_ART_IDS,
  MANGA_TEMPORAL_25_PUBLIC_BASE_PATH,
  resolveMangaArtAsset,
} from '../src/lib/mangaExpansionCandidateArtRegistry.ts';
import {
  MANGA_AUDIT_COLLECTIONS,
  MANGA_CANDIDATE_152_AUDIT_CARDS,
  MANGA_CANDIDATE_152_AUDIT_SUMMARY,
  getCandidate152ArtMeta,
} from '../src/audit/mangaCandidate152ManifestData.ts';

const ROOT_DIR = process.cwd();
const ARTIFACTS_ROOT = path.join(ROOT_DIR, 'tests/fixtures');

const PROTECTED_FILE_HASHES = {
  'server/data/mangaCards.ts':
    'cc437c8bf44b771e222174db745ca459240bb2887fd88604dfb1a757398c1c35',
  'server/data/historicalCards.ts':
    '23850a8197b78a0e916b5b12841515f56abd273d65432ef8e6707b930334f607',
  'server/data/mangaCardsExpansion28.ts':
    '2ee39703049d880ae94b20b0da6e75fd013189ede146647e099618a29ec22350',
  'server/data/mangaCardsCandidate100.ts':
    '126cd42032c6ea2a554a1aabcac9261e27b66b76caacd150009174330b4c295c',
  'server/data/mangaExpansionBlock1Pending3.ts':
    '77a14e9e8c9ac2d634cec2b59e190e8dc3c01e99794df6ab54fb838ad98aa280',
  'src/lib/mangaArtRegistry.ts':
    '400372b2327b483b6856ff2cfc6337d938536963a2a5ce3408e7e621c6d02c84',
  'src/audit/mangaArtManifestData.ts':
    'fa31d31056e843bdccd5279df38997e339a75a75737a14c875c849ac5a472782',
} as const;

import { sha256CanonicalText, sha256ExactBytes } from './helpers/canonicalHash.ts';

function sha256File(absPath: string): string {
  if (absPath.endsWith('.ts') || absPath.endsWith('.json') || absPath.endsWith('.txt')) {
    return sha256CanonicalText(absPath);
  }
  return sha256ExactBytes(absPath);
}

function parseWebpDimensions(buf: Buffer): { width: number; height: number } | null {
  if (buf.length < 30) return null;
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') {
    return null;
  }
  const chunk = buf.toString('ascii', 12, 16);
  if (chunk === 'VP8X') {
    const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    return { width, height };
  }
  if (chunk === 'VP8 ') {
    if (buf[23] === 0x9d && buf[24] === 0x01 && buf[25] === 0x2a) {
      const width = buf.readUInt16LE(26) & 0x3fff;
      const height = buf.readUInt16LE(28) & 0x3fff;
      return { width, height };
    }
  }
  if (chunk === 'VP8L') {
    const bits = buf.readUInt32LE(21);
    const width = (bits & 0x3fff) + 1;
    const height = ((bits >> 14) & 0x3fff) + 1;
    return { width, height };
  }
  return null;
}

function readShaMapByFilename(absShaFile: string): Map<string, string> {
  const map = new Map<string, string>();
  const lines = fs
    .readFileSync(absShaFile, 'utf8')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  for (const line of lines) {
    const [hash, rel] = line.split(/\s+/);
    if (hash && rel) {
      map.set(path.basename(rel), hash);
    }
  }
  return map;
}

test('Lote 3: consolidación completa de 152 ilustraciones MANGA (72+28+15+25+12), resolución unificada, SHA-256 byte a byte y exclusión de Solo Leveling', () => {
  // 1. Exact collection counts
  assert.equal(MANGA_ART_IDS.length, 72);
  assert.equal(MANGA_EXPANSION_CANDIDATE_ART_IDS.length, 28);
  assert.equal(MANGA_BLOCK1_15_ART_IDS.length, 15);
  assert.equal(MANGA_TEMPORAL_25_ART_IDS.length, 25);
  assert.equal(MANGA_HISTORICAL_12_ART_IDS.length, 12);
  assert.equal(MANGA_ALL_CANDIDATE_152_ART_IDS.length, 152);
  assert.equal(MANGA_CANDIDATE_152_AUDIT_CARDS.length, 152);
  assert.equal(MANGA_CANDIDATE_152_AUDIT_SUMMARY.totalDatedIllustratedCards, 152);
  assert.equal(MANGA_CANDIDATE_152_AUDIT_SUMMARY.activeGameCards, 72);
  assert.equal(MANGA_CANDIDATE_152_AUDIT_SUMMARY.excludedPendingSoloLevelingCount, 3);
  assert.equal(MANGA_AUDIT_COLLECTIONS.length, 5);

  // 2. Zero duplicates across 152 Manga + 72 Classic
  const classicIds = new Set(DEMO_UNIVERSAL_HISTORY_PACK.cards.map((c) => c.id));
  const classicIllus = new Set(DEMO_UNIVERSAL_HISTORY_PACK.cards.map((c) => c.illustrationId));
  const seenIds = new Set<string>();
  const seenIllus = new Set<string>();
  const seenTitles = new Set<string>();

  for (const card of MANGA_CANDIDATE_152_AUDIT_CARDS) {
    assert.equal(seenIds.has(card.id), false, `ID duplicado en 152: ${card.id}`);
    assert.equal(seenIllus.has(card.illustrationId), false, `illustrationId duplicado en 152: ${card.illustrationId}`);
    const normTitle = card.title.trim().toLowerCase();
    assert.equal(seenTitles.has(normTitle), false, `Título duplicado en 152: ${card.title}`);
    assert.equal(classicIds.has(card.id), false, `Colisión de ID con Clásico: ${card.id}`);
    assert.equal(classicIllus.has(card.illustrationId), false, `Colisión de illustrationId con Clásico: ${card.illustrationId}`);
    seenIds.add(card.id);
    seenIllus.add(card.illustrationId);
    seenTitles.add(normTitle);
  }

  // 3. Strictly exclude the 3 pending Solo Leveling cards (year: null)
  assert.equal(MANGA_EXPANSION_BLOCK1_PENDING_3_SOLO_LEVELING.length, 3);
  for (const pending of MANGA_EXPANSION_BLOCK1_PENDING_3_SOLO_LEVELING) {
    assert.equal(pending.year, null);
    assert.equal(seenIds.has(pending.id), false);
    assert.equal(seenIllus.has(pending.illustrationId), false);
    assert.equal(resolveMangaArtAsset(pending.illustrationId), null);
    assert.equal(MANGA_ALL_CANDIDATE_152_ART_IDS.includes(pending.illustrationId), false);
  }

  // 4. Verify all 5 public directories have exact file counts
  const dirExpectations: Array<{ relDir: string; count: number }> = [
    { relDir: 'public/assets/manga-cards', count: 72 },
    { relDir: 'public/assets/manga-expansion-candidate', count: 28 },
    { relDir: 'public/assets/manga-block1-15', count: 15 },
    { relDir: 'public/assets/manga-temporal-25', count: 25 },
    { relDir: 'public/assets/manga-historical-12', count: 12 },
  ];
  for (const d of dirExpectations) {
    const absDir = path.join(ROOT_DIR, d.relDir);
    assert.equal(fs.existsSync(absDir), true, `Falta directorio público: ${d.relDir}`);
    const webps = fs.readdirSync(absDir).filter((f) => f.endsWith('.webp'));
    assert.equal(webps.length, d.count, `${d.relDir} debe contener exactamente ${d.count} WebP`);
  }

  // 5. Verify 152/152 unified resolution, physical WebP 1200x900, and SHA-256 against audit manifest
  for (const card of MANGA_CANDIDATE_152_AUDIT_CARDS) {
    const resolved = resolveMangaArtAsset(card.illustrationId);
    assert.ok(resolved, `resolveMangaArtAsset() devolvió null para ${card.illustrationId}`);
    assert.equal(resolved.src, card.publicArtworkPath);
    assert.equal(resolved.imgClass, 'object-cover object-center');

    const meta = getCandidate152ArtMeta(card.id, card.illustrationId);
    assert.ok(meta, `Faltan metadatos de auditoría para ${card.id}`);
    assert.equal(meta.collection, card.collection);
    assert.equal(meta.publicPath, resolved.src);
    assert.equal(meta.verified, true);

    const diskPath = path.join(ROOT_DIR, 'public', resolved.src.replace(/^\//, ''));
    assert.equal(fs.existsSync(diskPath), true, `Falta archivo físico: ${diskPath}`);
    const buf = fs.readFileSync(diskPath);
    assert.ok(buf.length > 20_000, `Archivo sospechosamente pequeño: ${diskPath}`);
    assert.deepEqual(
      parseWebpDimensions(buf),
      { width: 1200, height: 900 },
      `Dimensiones WebP inválidas en ${diskPath}`
    );

    const actualSha = crypto.createHash('sha256').update(buf).digest('hex');
    assert.equal(
      actualSha,
      meta.webpSha256,
      `SHA-256 no coincide con manifiesto para ${card.illustrationId}`
    );
  }

  // 6. Cross-verify the 52 newly consolidated public WebPs against staging SHA256SUMS_*.txt
  const stagingChecks = [
    {
      records: MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS,
      publicBase: MANGA_BLOCK1_15_PUBLIC_BASE_PATH,
      shaFile: path.join(ARTIFACTS_ROOT, 'manga_block1_expansion_15/reports/SHA256SUMS_15.txt'),
    },
    {
      records: MANGA_TEMPORAL_EXPANSION_25_RECORDS,
      publicBase: MANGA_TEMPORAL_25_PUBLIC_BASE_PATH,
      shaFile: path.join(ARTIFACTS_ROOT, 'manga_temporal_expansion_25/reports/SHA256SUMS_25.txt'),
    },
    {
      records: MANGA_HISTORICAL_EXPANSION_12_RECORDS,
      publicBase: MANGA_HISTORICAL_12_PUBLIC_BASE_PATH,
      shaFile: path.join(ARTIFACTS_ROOT, 'manga_historical_expansion_12/reports/SHA256SUMS_12.txt'),
    },
  ];

  for (const chk of stagingChecks) {
    const expectedMap = fs.existsSync(chk.shaFile) ? readShaMapByFilename(chk.shaFile) : null;
    for (const rec of chk.records) {
      const expectedPublicPath = `${chk.publicBase}/${rec.illustrationId}.webp`;
      assert.equal(rec.artworkPath, expectedPublicPath, `artworkPath incorrecto en ${rec.id}`);
      assert.equal(resolveMangaArtAsset(rec.illustrationId)?.src, expectedPublicPath);
      if (expectedMap) {
        const diskPath = path.join(ROOT_DIR, 'public', expectedPublicPath.replace(/^\//, ''));
        assert.equal(
          sha256File(diskPath),
          expectedMap.get(`${rec.illustrationId}.webp`),
          `SHA-256 difiere de staging en ${rec.illustrationId}`
        );
      }
    }
  }
});

test('Lote 3/5: activación unificada de 152 cartas MANGA, CRONOCOMIC Clásico intacto en 72, archivos congelados, privacidad y bundle de producción', () => {
  // 1. Unified MANGA deck active at 152; Classic stays at 72; match size stays 55
  const activeManga = getDeckCardsForEdition('manga');
  const activeClassic = getDeckCardsForEdition('classic');
  assert.equal(activeManga.length, 152);
  assert.equal(activeClassic.length, 105);
  assert.equal(MANGA_GREGORIAN_PACK.cards.length, 72);
  assert.equal(MATCH_DECK_SIZE, 55);

  const activeIds = new Set(activeManga.map((c) => c.id));
  for (const expRec of [
    ...MANGA_EXPANSION_28_VERIFIED_RECORDS,
    ...MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS,
    ...MANGA_TEMPORAL_EXPANSION_25_RECORDS,
    ...MANGA_HISTORICAL_EXPANSION_12_RECORDS,
  ]) {
    assert.equal(activeIds.has(expRec.id), true, `Carta de expansión ausente en mazo activo de 152: ${expRec.id}`);
  }
  for (const pending of MANGA_EXPANSION_BLOCK1_PENDING_3_SOLO_LEVELING) {
    assert.equal(activeIds.has(pending.id), false, `Carta Solo Leveling sin año filtrada en mazo activo: ${pending.id}`);
  }

  // 2. All 7 frozen data/registry files match exact pre-Lote-3 SHA-256 hashes
  for (const [relPath, expectedHash] of Object.entries(PROTECTED_FILE_HASHES)) {
    assert.equal(
      sha256File(path.join(ROOT_DIR, relPath)),
      expectedHash,
      `Archivo protegido alterado: ${relPath}`
    );
  }

  // 3. Zero hidden-card chronological leaks across all 152 cards via toPublicCard()
  const forbiddenPublicKeys = [
    'year',
    'calendarSystem',
    'nativeDateLabel',
    'dateApproximate',
    'dateCertainty',
    'source',
    'sourceUrl',
    'primaryReference',
    'referenceYearRationale',
    'artworkPath',
  ];
  for (const card of MANGA_CANDIDATE_152_AUDIT_CARDS) {
    const pub = toPublicCard(card) as unknown as Record<string, unknown>;
    for (const k of forbiddenPublicKeys) {
      assert.equal(k in pub, false, `Clave privada "${k}" filtrada en toPublicCard() para ${card.id}`);
    }
  }

  // 4. Production dist/ check when present: 152 WebPs present, zero DEV audit or catalog leaks in JS
  const distAssetsDir = path.join(ROOT_DIR, 'dist/assets');
  if (fs.existsSync(distAssetsDir)) {
    const distDirExpectations: Array<[string, number]> = [
      ['manga-cards', 72],
      ['manga-expansion-candidate', 28],
      ['manga-block1-15', 15],
      ['manga-temporal-25', 25],
      ['manga-historical-12', 12],
    ];
    for (const [dirName, expectedCount] of distDirExpectations) {
      const absDir = path.join(distAssetsDir, dirName);
      assert.equal(fs.existsSync(absDir), true, `Falta dist/assets/${dirName}`);
      const count = fs.readdirSync(absDir).filter((f) => f.endsWith('.webp')).length;
      assert.equal(count, expectedCount, `dist/assets/${dirName} debe tener ${expectedCount} WebP`);
    }

    const jsFiles = fs.readdirSync(distAssetsDir).filter((f) => f.endsWith('.js'));
    const forbiddenBundleStrings = [
      'VisualAuditPage',
      'MANGA_CANDIDATE_152_AUDIT_CARDS',
      'MANGA_NEW_52_ART_MANIFEST_BY_ID',
      'MANGA_EXPANSION_BLOCK1_DATED_15',
      'MANGA_TEMPORAL_EXPANSION_25',
      'MANGA_HISTORICAL_EXPANSION_12',
      'solo_leveling_double_dungeon',
      'Armored Dragon Era 407',
      'Kaienreki 600',
      'Abril de X686',
    ];
    for (const jsFile of jsFiles) {
      const code = fs.readFileSync(path.join(distAssetsDir, jsFile), 'utf8');
      for (const s of forbiddenBundleStrings) {
        assert.equal(code.includes(s), false, `Filtración prohibida "${s}" en dist/assets/${jsFile}`);
      }
    }
  }
});
