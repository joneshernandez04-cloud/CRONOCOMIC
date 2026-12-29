import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { getStaticCacheControl } from '../server.ts';
import { getDeckCardsForEdition } from '../server/data/catalogRegistry.ts';
import { CLASSIC_OPTIMIZED_ART } from '../src/lib/classicOptimizedArt.ts';
import { sha256ExactBytes } from './helpers/canonicalHash.ts';

const ROOT_DIR = process.cwd();
const OUT_DIR = path.join(ROOT_DIR, 'public/assets/classic-optimized');
const MANIFEST_PATH = path.join(OUT_DIR, 'manifest.json');

interface VariantMeta {
  width: number;
  height: number;
  bytes: number;
  sha256: string;
  fileName: string;
  publicPath: string;
}

interface ManifestCard {
  id: string;
  masterPath: string;
  masterBytes: number;
  masterSha256: string;
  masterWidth: number;
  masterHeight: number;
  avif: VariantMeta[];
  webp: VariantMeta[];
}

test('Phase 8: all 102 Classic JPG masters remain intact, all AVIF/WebP derivatives exist with valid hashes, no upscaling, no orphans', async () => {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8')) as {
    totalCards: number;
    cards: ManifestCard[];
  };

  assert.equal(manifest.totalCards, 102);
  assert.equal(manifest.cards.length, 102);
  assert.equal(Object.keys(CLASSIC_OPTIMIZED_ART).length, 102);

  const referencedFiles = new Set<string>(['manifest.json']);

  for (const card of manifest.cards) {
    // Master untouched
    const masterAbs = path.join(ROOT_DIR, card.masterPath);
    assert.equal(fs.existsSync(masterAbs), true, `Missing master: ${card.masterPath}`);
    assert.equal(sha256ExactBytes(masterAbs), card.masterSha256, `Master modified: ${card.id}`);

    // Registry entry present
    assert.ok(CLASSIC_OPTIMIZED_ART[card.id], `Missing registry entry for ${card.id}`);
    assert.ok(card.avif.length >= 1, `Missing AVIF variants for ${card.id}`);
    assert.ok(card.webp.length >= 1, `Missing WebP variants for ${card.id}`);

    const masterAspect = card.masterWidth / card.masterHeight;

    for (const v of [...card.avif, ...card.webp]) {
      referencedFiles.add(v.fileName);
      const abs = path.join(OUT_DIR, v.fileName);
      assert.equal(fs.existsSync(abs), true, `Missing derivative: ${v.fileName}`);
      assert.equal(v.width <= card.masterWidth, true, `Upscaled variant: ${v.fileName}`);
      const aspect = v.width / v.height;
      assert.ok(Math.abs(aspect - masterAspect) < 0.02, `Aspect drift on ${v.fileName}`);
      assert.equal(sha256ExactBytes(abs), v.sha256, `Derivative hash mismatch: ${v.fileName}`);
    }
  }

  // Zero orphan files in public/assets/classic-optimized/
  const diskFiles = fs.readdirSync(OUT_DIR);
  for (const f of diskFiles) {
    assert.equal(referencedFiles.has(f), true, `Orphan file in classic-optimized: ${f}`);
  }

  // Verify sample AVIF and WebP actually decode with sharp
  const sample = manifest.cards[0];
  const avifMeta = await sharp(path.join(OUT_DIR, sample.avif[0].fileName)).metadata();
  const webpMeta = await sharp(path.join(OUT_DIR, sample.webp[0].fileName)).metadata();
  assert.equal(avifMeta.format, 'heif');
  assert.equal(webpMeta.format, 'webp');

  // Verify catalog counts untouched
  assert.equal(getDeckCardsForEdition('classic').length, 105);
  assert.equal(getDeckCardsForEdition('manga').length, 152);
});

test('Phase 8: getStaticCacheControl grants immutable ONLY to content-hashed classic-optimized assets', () => {
  assert.equal(
    getStaticCacheControl('assets/classic-optimized/apolo_11-320w-abcdef12.avif'),
    'public, max-age=31536000, immutable'
  );
  assert.equal(
    getStaticCacheControl('assets/classic-optimized/apolo_11-640w-12345678.webp'),
    'public, max-age=31536000, immutable'
  );
  assert.equal(
    getStaticCacheControl('assets/classic-optimized/manifest.json'),
    'public, max-age=0, must-revalidate'
  );
  assert.equal(
    getStaticCacheControl('src/assets/images/pilot_apolo_11_1797296138341.jpg'),
    'public, max-age=0, must-revalidate'
  );
});
