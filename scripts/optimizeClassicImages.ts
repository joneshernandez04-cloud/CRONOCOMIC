import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT_DIR = process.cwd();
const ARTWORK_TSX = path.join(ROOT_DIR, 'src/components/ComicArtwork.tsx');
const OUT_DIR = path.join(ROOT_DIR, 'public/assets/classic-optimized');
const MANIFEST_PATH = path.join(OUT_DIR, 'manifest.json');
const CLIENT_REGISTRY_PATH = path.join(ROOT_DIR, 'src/lib/classicOptimizedArt.ts');

const TARGET_WIDTHS = [320, 640, 960, 1200] as const;

const ENCODING_PARAMS = {
  avif: { quality: 58, effort: 4, chromaSubsampling: '4:4:4' as const },
  webp: { quality: 82, effort: 4, smartSubsample: true },
};

interface VariantEntry {
  width: number;
  height: number;
  bytes: number;
  sha256: string;
  fileName: string;
  publicPath: string;
}

interface OptimizedCardEntry {
  id: string;
  masterPath: string;
  masterBytes: number;
  masterSha256: string;
  masterWidth: number;
  masterHeight: number;
  avif: VariantEntry[];
  webp: VariantEntry[];
}

function sha256(buf: Buffer): string {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function parseRasterCardArtMap(tsxSource: string): { id: string; masterSrc: string }[] {
  const startIdx = tsxSource.indexOf('const RASTER_CARD_ART:');
  if (startIdx === -1) throw new Error('Could not locate RASTER_CARD_ART in ComicArtwork.tsx');
  const endIdx = tsxSource.indexOf('export function getCardArtAsset', startIdx);
  if (endIdx === -1) throw new Error('Could not locate end of RASTER_CARD_ART');
  const block = tsxSource.slice(startIdx, endIdx);

  const re = /^\s{2}([a-z0-9_]+):\s*\{\s*src:\s*'([^']+)'/gm;
  const results: { id: string; masterSrc: string }[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(block)) !== null) {
    results.push({ id: m[1], masterSrc: m[2] });
  }
  return results;
}

async function run() {
  const artworkSource = fs.readFileSync(ARTWORK_TSX, 'utf8');
  const entries = parseRasterCardArtMap(artworkSource);
  if (entries.length !== 102) {
    throw new Error(`Expected 102 Classic JPG entries in RASTER_CARD_ART, found ${entries.length}`);
  }

  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const cards: OptimizedCardEntry[] = [];
  let totalMasterBytes = 0;
  let totalAvifBytes = 0;
  let totalWebpBytes = 0;

  // Deterministic processing in small concurrent batches
  const CONCURRENCY = 4;
  for (let i = 0; i < entries.length; i += CONCURRENCY) {
    const batch = entries.slice(i, i + CONCURRENCY);
    const processed = await Promise.all(
      batch.map(async ({ id, masterSrc }) => {
        const relMaster = masterSrc.replace(/^\/+/, '');
        const absMaster = path.join(ROOT_DIR, relMaster);
        const masterBuf = fs.readFileSync(absMaster);
        const masterSha = sha256(masterBuf);
        const meta = await sharp(masterBuf).metadata();
        if (!meta.width || !meta.height) {
          throw new Error(`Invalid image dimensions for ${relMaster}`);
        }

        const widths: number[] = TARGET_WIDTHS.filter((w) => w <= meta.width!);
        if (widths.length === 0) widths.push(meta.width);

        const avif: VariantEntry[] = [];
        const webp: VariantEntry[] = [];

        for (const w of widths) {
          const resized = sharp(masterBuf)
            .resize({ width: w, withoutEnlargement: true })
            .toColorspace('srgb');

          const avifRes = await resized
            .clone()
            .avif(ENCODING_PARAMS.avif)
            .toBuffer({ resolveWithObject: true });
          const avifSha = sha256(avifRes.data);
          const avifFile = `${id}-${avifRes.info.width}w-${avifSha.slice(0, 8)}.avif`;
          fs.writeFileSync(path.join(OUT_DIR, avifFile), avifRes.data);
          avif.push({
            width: avifRes.info.width,
            height: avifRes.info.height,
            bytes: avifRes.data.length,
            sha256: avifSha,
            fileName: avifFile,
            publicPath: `/assets/classic-optimized/${avifFile}`,
          });

          const webpRes = await resized
            .clone()
            .webp(ENCODING_PARAMS.webp)
            .toBuffer({ resolveWithObject: true });
          const webpSha = sha256(webpRes.data);
          const webpFile = `${id}-${webpRes.info.width}w-${webpSha.slice(0, 8)}.webp`;
          fs.writeFileSync(path.join(OUT_DIR, webpFile), webpRes.data);
          webp.push({
            width: webpRes.info.width,
            height: webpRes.info.height,
            bytes: webpRes.data.length,
            sha256: webpSha,
            fileName: webpFile,
            publicPath: `/assets/classic-optimized/${webpFile}`,
          });
        }

        // Verify master was NOT modified
        const verifySha = sha256(fs.readFileSync(absMaster));
        if (verifySha !== masterSha) {
          throw new Error(`Master file hash changed unexpectedly: ${relMaster}`);
        }

        return {
          id,
          masterPath: relMaster,
          masterBytes: masterBuf.length,
          masterSha256: masterSha,
          masterWidth: meta.width,
          masterHeight: meta.height,
          avif,
          webp,
        } satisfies OptimizedCardEntry;
      })
    );

    for (const card of processed) {
      cards.push(card);
      totalMasterBytes += card.masterBytes;
      totalAvifBytes += card.avif.reduce((s, v) => s + v.bytes, 0);
      totalWebpBytes += card.webp.reduce((s, v) => s + v.bytes, 0);
    }
    console.log(`[optimize] Processed ${Math.min(i + CONCURRENCY, entries.length)} / ${entries.length} Classic masters`);
  }

  cards.sort((a, b) => a.id.localeCompare(b.id));

  const manifest = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    totalCards: cards.length,
    targetWidths: [...TARGET_WIDTHS],
    encoding: ENCODING_PARAMS,
    totals: {
      masterBytes: totalMasterBytes,
      avifBytes: totalAvifBytes,
      webpBytes: totalWebpBytes,
      avifVariantCount: cards.reduce((s, c) => s + c.avif.length, 0),
      webpVariantCount: cards.reduce((s, c) => s + c.webp.length, 0),
    },
    cards,
  };

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  const registryEntries = cards.map((c) => {
    const avifSrcSet = c.avif.map((v) => `${v.publicPath} ${v.width}w`).join(', ');
    const webpSrcSet = c.webp.map((v) => `${v.publicPath} ${v.width}w`).join(', ');
    return `  ${c.id}: { avif: '${avifSrcSet}', webp: '${webpSrcSet}' },`;
  });

  const registryTs = `// Auto-generated by scripts/optimizeClassicImages.ts — do not edit manually.
// Strictly visual srcSet references (zero dates, zero secrets).

export interface OptimizedClassicSrcSet {
  avif: string;
  webp: string;
}

export const CLASSIC_OPTIMIZED_ART: Readonly<Record<string, OptimizedClassicSrcSet>> = Object.freeze({
${registryEntries.join('\n')}
});
`;
  fs.writeFileSync(CLIENT_REGISTRY_PATH, registryTs, 'utf8');

  console.log(
    `[optimize] DONE! Masters=${(totalMasterBytes / 1024 / 1024).toFixed(2)} MB | ` +
      `AVIF (all widths)=${(totalAvifBytes / 1024 / 1024).toFixed(2)} MB | ` +
      `WebP (all widths)=${(totalWebpBytes / 1024 / 1024).toFixed(2)} MB`
  );
}

run().catch((err) => {
  console.error('[optimize] Failed:', err);
  process.exit(1);
});
