import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  createGameServer,
  getStaticCacheControl,
  mountProductionStaticAssets,
} from '../server.ts';

function rawHttpGet(
  urlStr: string,
  headers: Record<string, string> = {}
): Promise<{ status: number; headers: http.IncomingHttpHeaders; body: string }> {
  const url = new URL(urlStr);
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: url.hostname,
        port: url.port,
        path: url.pathname + url.search,
        method: 'GET',
        headers,
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
        res.on('end', () => {
          resolve({
            status: res.statusCode ?? 0,
            headers: res.headers,
            body: Buffer.concat(chunks).toString('utf8'),
          });
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

async function withTempProdServer(
  run: (ctx: { baseUrl: string; distDir: string }) => Promise<void>
): Promise<void> {
  const distDir = await fs.mkdtemp(path.join(os.tmpdir(), 'cronocomic-lote-a-'));
  await fs.mkdir(path.join(distDir, 'assets', 'manga-cards'), { recursive: true });
  await fs.mkdir(path.join(distDir, 'assets', 'cards'), { recursive: true });
  await fs.mkdir(path.join(distDir, 'src', 'assets', 'images'), { recursive: true });

  await fs.writeFile(path.join(distDir, 'index.html'), '<!doctype html><html><body>OK</body></html>');
  await fs.writeFile(path.join(distDir, 'assets', 'index-BMm18Ynw.js'), 'console.log("v1");');
  await fs.writeFile(path.join(distDir, 'assets', 'index-C266ymvu.css'), 'body{color:#111}');
  await fs.writeFile(
    path.join(distDir, 'assets', 'manga-cards', 'manga_test_card.webp'),
    Buffer.from('WEBP-V1-PAYLOAD')
  );
  await fs.writeFile(
    path.join(distDir, 'src', 'assets', 'images', 'classic_test_card.jpg'),
    Buffer.from('JPG-V1-PAYLOAD')
  );
  await fs.writeFile(
    path.join(distDir, 'assets', 'cards', 'classic_vector.svg'),
    '<svg xmlns="http://www.w3.org/2000/svg"></svg>'
  );

  const { app, server, wss } = createGameServer();
  mountProductionStaticAssets(app, distDir);

  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve());
  });

  const addr = server.address();
  assert.ok(addr && typeof addr === 'object');
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  try {
    await run({ baseUrl, distDir });
  } finally {
    await new Promise<void>((resolve) => {
      wss.close(() => {
        server.close(() => resolve());
      });
    });
    await fs.rm(distDir, { recursive: true, force: true });
  }
}

test('P2-2: getStaticCacheControl classifies HTML, hashed Vite bundles, and unversioned assets correctly', () => {
  assert.equal(getStaticCacheControl('index.html'), 'no-cache, must-revalidate');
  assert.equal(getStaticCacheControl('/index.html'), 'no-cache, must-revalidate');

  assert.equal(
    getStaticCacheControl('assets/index-BMm18Ynw.js'),
    'public, max-age=31536000, immutable'
  );
  assert.equal(
    getStaticCacheControl('assets/index-C266ymvu.css'),
    'public, max-age=31536000, immutable'
  );

  // Unversioned stable URLs MUST revalidate so replaced images are never served stale
  assert.equal(
    getStaticCacheControl('assets/manga-cards/manga_akira_neo_tokio.webp'),
    'public, max-age=0, must-revalidate'
  );
  assert.equal(
    getStaticCacheControl('src/assets/images/r5_cine_lumiere_clean.jpg'),
    'public, max-age=0, must-revalidate'
  );
  assert.equal(
    getStaticCacheControl('assets/cards/wheel.svg'),
    'public, max-age=0, must-revalidate'
  );
  assert.equal(
    getStaticCacheControl('assets/ui/table.png'),
    'public, max-age=0, must-revalidate'
  );
});

test('P2-2: production HTTP server serves exact Cache-Control headers for hashed assets, HTML, unversioned images, and /api/*', async () => {
  await withTempProdServer(async ({ baseUrl }) => {
    // 1. Hashed JS & CSS -> immutable 1 year
    const jsRes = await rawHttpGet(`${baseUrl}/assets/index-BMm18Ynw.js`);
    assert.equal(jsRes.status, 200);
    assert.equal(jsRes.headers['cache-control'], 'public, max-age=31536000, immutable');

    const cssRes = await rawHttpGet(`${baseUrl}/assets/index-C266ymvu.css`);
    assert.equal(cssRes.status, 200);
    assert.equal(cssRes.headers['cache-control'], 'public, max-age=31536000, immutable');

    // 2. HTML root and SPA deep route -> no-cache, must-revalidate
    const rootRes = await rawHttpGet(`${baseUrl}/`);
    assert.equal(rootRes.status, 200);
    assert.equal(rootRes.headers['cache-control'], 'no-cache, must-revalidate');

    const spaRes = await rawHttpGet(`${baseUrl}/sala/ABC123`);
    assert.equal(spaRes.status, 200);
    assert.equal(spaRes.headers['cache-control'], 'no-cache, must-revalidate');

    // 3. Unversioned images -> revalidatable with ETag & Last-Modified
    const webpRes = await rawHttpGet(`${baseUrl}/assets/manga-cards/manga_test_card.webp`);
    assert.equal(webpRes.status, 200);
    assert.equal(webpRes.headers['cache-control'], 'public, max-age=0, must-revalidate');
    assert.ok(webpRes.headers['etag'], 'WebP must include ETag');
    assert.ok(webpRes.headers['last-modified'], 'WebP must include Last-Modified');

    const jpgRes = await rawHttpGet(`${baseUrl}/src/assets/images/classic_test_card.jpg`);
    assert.equal(jpgRes.status, 200);
    assert.equal(jpgRes.headers['cache-control'], 'public, max-age=0, must-revalidate');
    assert.ok(jpgRes.headers['etag']);

    const svgRes = await rawHttpGet(`${baseUrl}/assets/cards/classic_vector.svg`);
    assert.equal(svgRes.status, 200);
    assert.equal(svgRes.headers['cache-control'], 'public, max-age=0, must-revalidate');

    // 4. API endpoints -> private, no-store, max-age=0 (and unknown /api/* returns 404, not SPA HTML)
    const healthRes = await rawHttpGet(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.headers['cache-control'], 'private, no-store, max-age=0');

    const notFoundApiRes = await rawHttpGet(`${baseUrl}/api/does-not-exist`);
    assert.equal(notFoundApiRes.status, 404);
    assert.equal(notFoundApiRes.headers['cache-control'], 'private, no-store, max-age=0');
  });
});

test('P2-2: unversioned images return 304 when unchanged and fresh 200 immediately after content update (never stale)', async () => {
  await withTempProdServer(async ({ baseUrl, distDir }) => {
    const url = `${baseUrl}/assets/manga-cards/manga_test_card.webp`;
    const filePath = path.join(distDir, 'assets', 'manga-cards', 'manga_test_card.webp');

    // Initial request
    const r1 = await rawHttpGet(url);
    assert.equal(r1.status, 200);
    const etag1 = r1.headers['etag'];
    assert.ok(typeof etag1 === 'string' && etag1.length > 0);
    assert.equal(r1.body, 'WEBP-V1-PAYLOAD');

    // Revalidation while unchanged -> 304 Not Modified (0 payload bytes)
    const r2 = await rawHttpGet(url, { 'If-None-Match': etag1 });
    assert.equal(r2.status, 304);
    assert.equal(r2.headers['cache-control'], 'public, max-age=0, must-revalidate');
    assert.equal(r2.body, '');

    // Update image content under the exact same stable URL
    await fs.writeFile(filePath, Buffer.from('WEBP-V2-UPDATED-ARTWORK-CONTENT'));

    // Revalidation with stale ETag -> 200 OK with new bytes and new ETag
    const r3 = await rawHttpGet(url, { 'If-None-Match': etag1 });
    assert.equal(r3.status, 200);
    assert.equal(r3.headers['cache-control'], 'public, max-age=0, must-revalidate');
    const etag3 = r3.headers['etag'];
    assert.ok(typeof etag3 === 'string' && etag3 !== etag1, 'ETag must change after updating unversioned image');
    assert.equal(r3.body, 'WEBP-V2-UPDATED-ARTWORK-CONTENT');
  });
});
