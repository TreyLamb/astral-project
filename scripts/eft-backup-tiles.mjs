// npm run eft:tiles [-- <map key>...] — our own copy of every EFT basemap image (Trey, 2026-11-30: "Our whole site should
// be as independent as possible for the things we can control"). The map loads its images from mapgenie's tile server;
// if they block, delete or change them, our maps go blank. This crawls each map's tile pyramid ONCE, slowly, into one
// MBTiles file per map (the standard single-file tile archive, SQLite inside) under .cache/eft-tiles/, then copies the
// finished file to Google Drive. The plan for serving it (Cloudflare R2 + a Worker, as PMTiles) is in Drive
// _StoragePlan/Cloudflare-Site-Independence-Plan.md.
//
// How tiles are found: a tile only exists under a parent that exists, so each zoom level probes the four children of every
// tile found one level up, never the whole square. Lighthouse has a hole at z10 under real z11 tiles, so a MISSING tile
// with two or more found neighbours has its children probed too. A missing tile answers 403 (not 404).
// Resumable: every probe (found or missing) is recorded, so a re-run skips straight to what is left.
// The full Icebreaker run (before the filler rule) took 9 minutes at about 40 tiles a second with 6 requests in flight.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MARKERS = path.join(ROOT, 'src/pages/eftShopping/map/data/markers');
const OUT = path.join(ROOT, '.cache/eft-tiles');
const DRIVE = ['G', 'H'].map((d) => `${d}:/My Drive`).find((p) => fs.existsSync(p));
const BACKUP = DRIVE && path.join(DRIVE, '_SiteBackups/eft-map-tiles');
const CONCURRENCY = 6;

const tileOf = (lat, lng, z) => {
  const n = 2 ** z;
  const clamp = (v) => Math.max(0, Math.min(n - 1, v));
  const r = (Math.max(-85, Math.min(85, lat)) * Math.PI) / 180;
  return [clamp(Math.floor(((lng + 180) / 360) * n)), clamp(Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n))];
};
const pct = (arr, p) => { const s = [...arr].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function openDb(file) {
  const db = new DatabaseSync(file);
  db.exec(`CREATE TABLE IF NOT EXISTS metadata (name TEXT PRIMARY KEY, value TEXT);
    CREATE TABLE IF NOT EXISTS tiles (zoom_level INTEGER, tile_column INTEGER, tile_row INTEGER, tile_data BLOB);
    CREATE UNIQUE INDEX IF NOT EXISTS tile_index ON tiles (zoom_level, tile_column, tile_row);
    CREATE TABLE IF NOT EXISTS probed (z INTEGER, x INTEGER, y INTEGER, ok INTEGER, PRIMARY KEY (z, x, y));`);
  return db;
}

async function getTile(url) {
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
      if (res.status === 403 || res.status === 404) return null;
      if (res.ok) {
        const type = res.headers.get('content-type') || '';
        if (!type.startsWith('image/')) throw new Error(`not an image (${type}); throttled?`);
        return Buffer.from(await res.arrayBuffer());
      }
      throw new Error(`HTTP ${res.status}`);
    } catch (err) {
      if (attempt === 5) throw new Error(`${url}: ${err.message}`);
      await sleep(2000 * 2 ** attempt);
    }
  }
  return null;
}

async function backupMap(key) {
  const rec = JSON.parse(fs.readFileSync(path.join(MARKERS, `${key}.json`), 'utf8'));
  if (!rec.tiles?.url) { console.log(`${key}: no tile basemap, skipped`); return; }
  const { url, minZoom, maxZoom } = rec.tiles;
  const file = path.join(OUT, `${key}.mbtiles`);
  const db = openDb(file);
  const meta = db.prepare('INSERT OR REPLACE INTO metadata (name, value) VALUES (?, ?)');
  const format = url.endsWith('.png') ? 'png' : 'jpg';
  for (const [k, v] of Object.entries({ name: key, format, minzoom: minZoom, maxzoom: maxZoom, source: url, type: 'baselayer', scheme: 'tms' })) meta.run(k, String(v));

  const seen = db.prepare('SELECT ok FROM probed WHERE z = ? AND x = ? AND y = ?');
  const mark = db.prepare('INSERT OR REPLACE INTO probed (z, x, y, ok) VALUES (?, ?, ?, ?)');
  const put = db.prepare('INSERT OR REPLACE INTO tiles (zoom_level, tile_column, tile_row, tile_data) VALUES (?, ?, ?, ?)');

  // Seed: every slot at the top zoom inside the markers' middle 98%, padded by the box's own size on each side.
  const la = rec.markers.map((m) => m.lat), ln = rec.markers.map((m) => m.lng);
  const [s, n, w, e] = [pct(la, 0.01), pct(la, 0.99), pct(ln, 0.01), pct(ln, 0.99)];
  const [x0, y0] = tileOf(n + (n - s), w - (e - w), minZoom);
  const [x1, y1] = tileOf(s - (n - s), e + (e - w), minZoom);
  let candidates = [];
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) candidates.push([x, y]);

  let found = 0, bytes = 0, probes = 0;
  const t0 = Date.now();
  for (let z = minZoom; z <= maxZoom; z++) {
    const here = new Map();
    const todo = [];
    for (const [x, y] of candidates) {
      const k = `${x},${y}`;
      if (here.has(k)) continue;
      const row = seen.get(z, x, y);
      if (row) here.set(k, row.ok === 1);
      else { here.set(k, null); todo.push([x, y]); }
    }
    let i = 0;
    await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
      while (i < todo.length) {
        const [x, y] = todo[i++];
        const buf = await getTile(url.replace('{z}', z).replace('{x}', x).replace('{y}', y));
        probes++;
        if (buf) { put.run(z, x, 2 ** z - 1 - y, buf); found++; bytes += buf.length; }
        mark.run(z, x, y, buf ? 1 : 0);
        here.set(`${x},${y}`, !!buf);
      }
    }));
    const ok = [...here].filter(([, v]) => v).map(([k]) => k.split(',').map(Number));
    const okSet = new Set(ok.map(([x, y]) => `${x},${y}`));
    // Filler: mapgenie pads every map out to a full square with ONE repeated image (73% of Icebreaker's tiles). Every
    // child of a filler tile is filler too (checked on Icebreaker: 3,928 filler parents, all 15,712 children filler), so
    // the crawl does not descend under it, and the filler image is kept once in metadata to stand in for any tile the
    // archive does not have. Detected as the most common image at a level once it repeats 16+ times.
    const hashes = new Map();
    for (const r of db.prepare('SELECT tile_column AS x, tile_row AS tr, tile_data AS d FROM tiles WHERE zoom_level = ?').iterate(z)) {
      hashes.set(`${r.x},${2 ** z - 1 - r.tr}`, createHash('md5').update(r.d).digest('hex'));
    }
    let filler = db.prepare("SELECT value FROM metadata WHERE name = 'filler_md5'").get()?.value;
    if (!filler) {
      const counts = new Map();
      for (const h of hashes.values()) counts.set(h, (counts.get(h) || 0) + 1);
      const [top, n] = [...counts].sort((a, b) => b[1] - a[1])[0] || [];
      if (n >= 16) {
        filler = top;
        const sample = [...hashes].find(([, h]) => h === top)[0].split(',').map(Number);
        const img = db.prepare('SELECT tile_data AS d FROM tiles WHERE zoom_level = ? AND tile_column = ? AND tile_row = ?')
          .get(z, sample[0], 2 ** z - 1 - sample[1]).d;
        meta.run('filler_md5', filler);
        meta.run('filler_base64', Buffer.from(img).toString('base64'));
      }
    }
    const parents = ok.filter(([x, y]) => hashes.get(`${x},${y}`) !== filler);
    for (const [k, v] of here) {
      if (v) continue;
      const [x, y] = k.split(',').map(Number);
      const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => okSet.has(`${x + dx},${y + dy}`)).length;
      if (nb >= 2) parents.push([x, y]);
    }
    candidates = parents.flatMap(([x, y]) => [[2 * x, 2 * y], [2 * x + 1, 2 * y], [2 * x, 2 * y + 1], [2 * x + 1, 2 * y + 1]]);
    const total = db.prepare('SELECT COUNT(*) AS n FROM tiles WHERE zoom_level = ?').get(z).n;
    console.log(`${key} z${z}: ${total} tiles (${todo.length} new probes) | ${((Date.now() - t0) / 60000).toFixed(1)} min`);
  }
  const sum = db.prepare('SELECT COUNT(*) AS n, SUM(LENGTH(tile_data)) AS b FROM tiles').get();
  db.close();
  console.log(`${key}: DONE ${sum.n} tiles, ${(sum.b / 1048576).toFixed(0)} MB (${found} fetched this run, ${probes} probes)`);
  if (BACKUP) {
    fs.mkdirSync(BACKUP, { recursive: true });
    fs.copyFileSync(file, path.join(BACKUP, `${key}.mbtiles`));
    console.log(`${key}: copied to ${BACKUP}`);
  }
}

fs.mkdirSync(OUT, { recursive: true });
const asked = process.argv.slice(2);
const keys = asked.length ? asked : fs.readdirSync(MARKERS).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));
for (const key of keys) {
  try { await backupMap(key); } catch (err) { console.log(`${key}: FAILED ${err.message} (re-run to resume)`); }
}
console.log('ALL DONE');
