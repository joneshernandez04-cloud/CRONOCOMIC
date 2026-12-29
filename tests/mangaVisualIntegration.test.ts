import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { getMasterDeckCards } from '../server/data/historicalCards.ts';
import { getMangaDeckCards, MANGA_GREGORIAN_PACK } from '../server/data/mangaCards.ts';
import {
  MANGA_ART_ASSETS,
  MANGA_ART_IDS,
  MANGA_ART_PUBLIC_BASE_PATH,
  getMangaArtAsset,
} from '../src/lib/mangaArtRegistry.ts';
import {
  MANGA_ART_MANIFEST_BY_ID,
  MANGA_FINAL_BATCH_7_IDS,
  MANGA_PRODUCTION_BATCHES,
} from '../src/audit/mangaArtManifestData.ts';

const WORKSPACE_ROOT = process.cwd();
const PUBLIC_MANGA_DIR = path.join(WORKSPACE_ROOT, 'public', 'assets', 'manga-cards');
const CLASSIC_IMAGES_DIR = path.join(WORKSPACE_ROOT, 'src', 'assets', 'images');
const CLASSIC_SVG_DIR = path.join(WORKSPACE_ROOT, 'public', 'assets', 'cards');

const FROZEN_BASELINES = {
  classicAssetsCompositeSha256:
    'cfbddcdc353b3b10d1b4ad39ca3acf0f7e9ad7ae148ab326f2bf7cdcdc7f6bef',
  mangaCardsSha256: 'cc437c8bf44b771e222174db745ca459240bb2887fd88604dfb1a757398c1c35',
  historicalCardsSha256: '23850a8197b78a0e916b5b12841515f56abd273d65432ef8e6707b930334f607',
} as const;

import { sha256CanonicalText, sha256ExactBytes } from './helpers/canonicalHash.ts';

function sha256File(filePath: string): string {
  if (filePath.endsWith('.ts') || filePath.endsWith('.svg') || filePath.endsWith('.json')) {
    return sha256CanonicalText(filePath);
  }
  return sha256ExactBytes(filePath);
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
    // Keyframe starts with 0x9d 0x01 0x2a at offset 23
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

test('CRONOCOMIC MANGA Integración Visual 1.0: correspondencia exacta 72/72, dimensiones 1200×900 WebP y hashes SHA-256 intactos', () => {
  const mangaCards = getMangaDeckCards();
  assert.equal(mangaCards.length, 72);
  assert.equal(MANGA_GREGORIAN_PACK.cards.length, 72);
  assert.equal(MANGA_ART_IDS.length, 72);
  assert.equal(Object.keys(MANGA_ART_MANIFEST_BY_ID).length, 72);
  assert.equal(MANGA_FINAL_BATCH_7_IDS.size, 7);

  // Verify exact 72 WebP files on disk, no extras, no missing
  const diskFiles = fs
    .readdirSync(PUBLIC_MANGA_DIR)
    .filter((f) => !f.startsWith('.'))
    .sort();
  assert.equal(diskFiles.length, 72, `Se esperaban 72 archivos WebP, hay ${diskFiles.length}`);

  const diskSet = new Set(diskFiles);
  const seenIds = new Set<string>();
  const batchCounts = new Map<string, number>();

  let finalBatch7Verified = 0;
  let prior65Verified = 0;

  for (const card of mangaCards) {
    assert.equal(seenIds.has(card.id), false, `ID duplicado en catálogo: ${card.id}`);
    seenIds.add(card.id);
    assert.equal(card.id, card.illustrationId, `id !== illustrationId en ${card.id}`);

    const asset = getMangaArtAsset(card.illustrationId);
    assert.ok(asset, `Falta entrada en MANGA_ART_ASSETS para ${card.id}`);
    assert.equal(asset.src, `${MANGA_ART_PUBLIC_BASE_PATH}/${card.id}.webp`);
    assert.equal(asset.imgClass, 'object-cover object-center');

    const fileName = `${card.id}.webp`;
    assert.equal(diskSet.has(fileName), true, `Falta archivo físico WebP: ${fileName}`);

    const filePath = path.join(PUBLIC_MANGA_DIR, fileName);
    const buf = fs.readFileSync(filePath);
    assert.ok(buf.length > 20_000, `Archivo WebP sospechosamente pequeño: ${fileName}`);

    // Verify true WebP binary header and exact 1200x900 (4:3) dimensions
    const dims = parseWebpDimensions(buf);
    assert.deepEqual(
      dims,
      { width: 1200, height: 900 },
      `Dimensiones WebP inválidas en ${fileName}: ${JSON.stringify(dims)}`
    );

    // Verify exact SHA-256 against production manifest (byte-for-byte copy, zero recompression)
    const meta = MANGA_ART_MANIFEST_BY_ID[card.id];
    assert.ok(meta, `Falta entrada en MANGA_ART_MANIFEST_BY_ID para ${card.id}`);
    assert.equal(meta.verified, true);
    const actualSha = crypto.createHash('sha256').update(buf).digest('hex');
    assert.equal(
      actualSha,
      meta.webpSha256,
      `Hash SHA-256 no coincide en ${fileName} (esperado ${meta.webpSha256}, actual ${actualSha})`
    );

    batchCounts.set(meta.batch, (batchCounts.get(meta.batch) ?? 0) + 1);
    if (MANGA_FINAL_BATCH_7_IDS.has(card.id)) {
      assert.equal(meta.batch, 'Tanda 6');
      assert.equal(meta.isFinalBatch7, true);
      finalBatch7Verified++;
    } else {
      assert.equal(meta.isFinalBatch7, false);
      prior65Verified++;
    }
  }

  assert.equal(finalBatch7Verified, 7, 'Las 7 ilustraciones finales de Tanda 6 deben verificarse');
  assert.equal(prior65Verified, 65, 'Las 65 ilustraciones anteriores deben preservarse byte a byte');

  // Verify batch distribution matches 6 pilots + 6 batches of 11 = 72
  assert.equal(MANGA_PRODUCTION_BATCHES.length, 7);
  assert.equal(batchCounts.get('Piloto v1.1'), 6);
  for (let i = 1; i <= 6; i++) {
    assert.equal(batchCounts.get(`Tanda ${i}`), 11, `Tanda ${i} debe tener 11 cartas`);
  }
});

test('Separación estricta entre ediciones: cero colisiones de IDs o rutas y CRONOCOMIC 4.0 intacto byte a byte', () => {
  const classicCards = getMasterDeckCards();
  const mangaCards = getMangaDeckCards();

  assert.equal(classicCards.length, 105);
  assert.equal(mangaCards.length, 72);

  // Classic cards must NEVER resolve through MANGA_ART_ASSETS
  for (const c of classicCards) {
    assert.equal(
      getMangaArtAsset(c.illustrationId),
      null,
      `Carta clásica resolvió erróneamente en registro Manga: ${c.id}`
    );
    assert.equal(
      Object.prototype.hasOwnProperty.call(MANGA_ART_ASSETS, c.id),
      false,
      `Colisión de ID en MANGA_ART_ASSETS con carta clásica: ${c.id}`
    );
  }

  // Manga registry must contain zero date/year metadata (safe for production client bundle)
  const registrySource = fs.readFileSync(
    path.join(WORKSPACE_ROOT, 'src', 'lib', 'mangaArtRegistry.ts'),
    'utf8'
  );
  assert.equal(registrySource.includes('mangaCards'), false);
  assert.equal(/\byear\b/.test(registrySource), false);

  // Classic 69 original JPG + 3 SVG files composite SHA-256 must STILL match frozen baseline, plus 33 c40_ Expansion 33 JPGs (102 total)
  const classicJpgsAll = fs
    .readdirSync(CLASSIC_IMAGES_DIR)
    .filter((f) => !f.startsWith('.'))
    .sort();
  const classicJpgs = classicJpgsAll.filter((f) => !f.startsWith('c40_'));
  const classicExpansion33Jpgs = classicJpgsAll.filter((f) => f.startsWith('c40_'));
  const classicSvgs = fs
    .readdirSync(CLASSIC_SVG_DIR)
    .filter((f) => f.endsWith('.svg'))
    .sort();
  assert.equal(classicJpgsAll.length, 102, 'CRONOCOMIC 4.0 debe contener 102 ilustraciones raster (69 originales + 33 expansión 33)');
  assert.equal(classicJpgs.length, 69, 'CRONOCOMIC 4.0 debe conservar sus 69 ilustraciones raster originales');
  assert.equal(classicExpansion33Jpgs.length, 33, 'CRONOCOMIC 4.0 debe incluir las 33 ilustraciones c40_ aprobadas');
  assert.equal(classicSvgs.length, 3, 'CRONOCOMIC 4.0 debe conservar sus 3 ilustraciones SVG');

  const relativeClassicPaths = [
    ...classicJpgs.map((f) => `src/assets/images/${f}`),
    ...classicSvgs.map((f) => `public/assets/cards/${f}`),
  ].sort();
  const lines = relativeClassicPaths.map(
    (relPath) => `${sha256File(path.join(WORKSPACE_ROOT, relPath))}  ${relPath}`
  );
  const compositeSha = crypto
    .createHash('sha256')
    .update(lines.join('\n') + '\n')
    .digest('hex');
  assert.equal(
    compositeSha,
    FROZEN_BASELINES.classicAssetsCompositeSha256,
    'Los archivos visuales de CRONOCOMIC 4.0 han sido alterados'
  );

  // Master catalogs must remain byte-exact
  assert.equal(
    sha256File(path.join(WORKSPACE_ROOT, 'server', 'data', 'mangaCards.ts')),
    FROZEN_BASELINES.mangaCardsSha256,
    'server/data/mangaCards.ts no debe modificarse en la fase de integración visual'
  );
  assert.equal(
    sha256File(path.join(WORKSPACE_ROOT, 'server', 'data', 'historicalCards.ts')),
    FROZEN_BASELINES.historicalCardsSha256,
    'server/data/historicalCards.ts es intocable'
  );

  // If production dist/ exists, confirm DEV gallery & manifest metadata are excluded and all 72 WebP are bundled
  const distMangaDir = path.join(WORKSPACE_ROOT, 'dist', 'assets', 'manga-cards');
  const distAssetsDir = path.join(WORKSPACE_ROOT, 'dist', 'assets');
  if (fs.existsSync(distMangaDir) && fs.existsSync(distAssetsDir)) {
    const distWebps = fs.readdirSync(distMangaDir).filter((f) => f.endsWith('.webp'));
    assert.equal(distWebps.length, 72, 'dist/assets/manga-cards debe incluir las 72 WebP');
    const jsBundles = fs.readdirSync(distAssetsDir).filter((f) => f.endsWith('.js'));
    for (const jsFile of jsBundles) {
      const content = fs.readFileSync(path.join(distAssetsDir, jsFile), 'utf8');
      assert.equal(content.includes('VisualAuditPage'), false, `DEV VisualAuditPage filtrado en ${jsFile}`);
      assert.equal(
        content.includes('MANGA_ART_MANIFEST_BY_ID'),
        false,
        `DEV MANGA_ART_MANIFEST_BY_ID filtrado en ${jsFile}`
      );
      assert.equal(
        content.includes('MANGA_GREGORIAN_PACK'),
        false,
        `Catálogo maestro MANGA filtrado en ${jsFile}`
      );
    }
  }
});
