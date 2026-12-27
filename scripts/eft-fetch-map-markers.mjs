// Bakes per-map marker data into src/pages/eftShopping/map/data/markers/<key>.json
//
//   node scripts/eft-fetch-map-markers.mjs              # every calibrated map, into the holding folder
//   node scripts/eft-fetch-map-markers.mjs woods customs
//   node scripts/eft-fetch-map-markers.mjs --apply woods # replace the committed Woods with the held copy
//   node scripts/eft-fetch-map-markers.mjs --apply assets # replace the sprite sheet + icon font too
//
// 🔴 A refresh never overwrites the committed maps (Trey, 2026-11-29: "we should be referencing their changes
// first and if its worth REPLACING the map completely then yes do it, but not blindly replacing"). It writes to
// .cache/eft-map-incoming/ and prints what would change against what is committed (eftMarkerDiff.js): basemap
// version, markers added / removed / moved / renamed, categories. Read it, open the map if the basemap changed,
// and only then --apply the maps that are worth taking. The 10-19 run silently put Ground Zero's broken basemap
// back, and the 11-23 Pro-map change would have emptied five maps; both were straight overwrites.
//
// Same reliability model as the hideout snapshot: fetch once, commit the JSON,
// runtime never calls anything. A wipe or a marker update means re-running this.
//
// Two requests per map, both public and unauthenticated:
//   - the map page, for the category taxonomy (group/category names, icons,
//     colours) which is inlined as `mapData` and is NOT in the API response.
//   - /api/v1/maps/{id}/data, for the locations themselves.
//
// Five maps are Pro-only and their page is unreachable, so they take a second
// path — see PRO_MAPS below. Terminal takes a third: mapgenie has an entry for
// it (id 73) but it is `enabled: false` with zero locations and no tiles at any
// zoom, so it ships as a basemap-only record — see basemapOnlyRecord().
//
// Coordinates are stored EXACTLY as the source gives them, and no conversion
// is needed: the tile pyramid is standard EPSG:3857 Web Mercator, so the
// lat/lngs drop straight onto it under Leaflet's default CRS. Calibration only
// enters the picture for the alternate tarkov.dev SVG basemap, which lives in
// an unrelated coordinate space.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { diffMapRecords, describeDiff } from '../src/pages/eftShopping/map/eftMarkerDiff.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MAP_DIR = path.join(HERE, '..', 'src', 'pages', 'eftShopping', 'map', 'data');
const CONFIG = path.join(MAP_DIR, 'mapConfig.json');
const OUT_DIR = path.join(MAP_DIR, 'markers');
const ASSET_DIR = path.join(MAP_DIR, 'assets');
const SPRITE_JSON = path.join(MAP_DIR, 'markerSprites.json');
const INCOMING = path.join(HERE, '..', '.cache', 'eft-map-incoming');
const INCOMING_ASSETS = path.join(INCOMING, 'assets');

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126 Safari/537.36';
const MG_TILE_BASE = 'https://tiles.mapgenie.io';
const ICON_CSS = 'https://mapgenie.io/game-icons/tarkov/icons.css?v=3.4';
const ICON_WOFF = 'https://mapgenie.io/game-icons/tarkov/icons.woff?v=3';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Since 2026-12-16 mapgenie.io answers a bare script with a "Client Challenge" page (a JavaScript bot check), on the
// data API and, after a few requests, on the map pages too. A real headless Chromium runs the check the way Trey's
// browser does (about 3 s), and every mapgenie.io request then goes out from inside that page with its cookies.
// The tile server (tiles.mapgenie.io) is not challenged and stays on plain fetch.
let browser = null;
let mgPage = null;
const viaBrowser = (url) => url.startsWith('https://mapgenie.io/');

async function mapgeniePage() {
  if (mgPage) return mgPage;
  const { chromium } = await import('playwright');
  browser = await chromium.launch({ headless: true });
  mgPage = await (await browser.newContext({ userAgent: UA })).newPage();
  await mgPage.goto('https://mapgenie.io/tarkov/maps/customs', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await mgPage.waitForFunction(() => !!window.mapData, null, { timeout: 60000 });
  return mgPage;
}

async function browserFetch(url, { binary = false } = {}) {
  const page = await mapgeniePage();
  return page.evaluate(async ({ url, binary }) => {
    const r = await fetch(url, { credentials: 'include' });
    const out = { ok: r.ok, status: r.status, url: r.url };
    if (binary) {
      const b = new Uint8Array(await r.arrayBuffer());
      let s = '';
      for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
      out.body = btoa(s);
    } else out.body = await r.text();
    return out;
  }, { url, binary });
}

async function closeBrowser() {
  if (browser) await browser.close();
  browser = null;
  mgPage = null;
}

// Pulling every map back to back trips mapgenie's rate limiter, and it fails in
// two different ways: a bare 429, or a 200 serving the generic landing page with
// no payload in it. The second is the nastier one — without `soft`, that reads
// as "this map has no data" instead of "ask again in a minute".
async function getText(url, { soft = null, tries = 5 } = {}) {
  let wait = 4000;
  for (let attempt = 1; ; attempt++) {
    const res = viaBrowser(url) ? await browserFetch(url)
      : await fetch(url, { headers: { 'User-Agent': UA, Referer: 'https://mapgenie.io/tarkov' } });
    const body = res.ok ? (typeof res.body === 'string' ? res.body : await res.text()) : '';
    if (res.ok && (!soft || soft(body))) return body;
    if (attempt >= tries) {
      throw new Error(res.ok ? `${url} kept returning a throttled page` : `${res.status} ${url}`);
    }
    process.stdout.write(`(throttled, retrying in ${wait / 1000}s) `);
    await sleep(wait);
    wait *= 2;
  }
}

async function getBinary(url) {
  if (viaBrowser(url)) {
    const r = await browserFetch(url, { binary: true });
    if (!r.ok) throw new Error(`${r.status} ${url}`);
    return Buffer.from(r.body, 'base64');
  }
  const res = await fetch(url, { headers: { 'User-Agent': UA, Referer: 'https://mapgenie.io/tarkov' } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

// Pulls a top-level `<name> = {...}` / `[...]` literal out of inline page JS by
// bracket matching, since the payload is not wrapped in a parseable script tag.
function inlineLiteral(html, name) {
  const at = html.indexOf(`${name} =`);
  if (at < 0) return null;
  const eq = html.indexOf('=', at);
  let start = -1;
  for (let i = eq + 1; i < html.length; i++) {
    if (html[i] === '{' || html[i] === '[') { start = i; break; }
    if (!/\s/.test(html[i])) return null;
  }
  if (start < 0) return null;
  let depth = 0;
  for (let i = start; i < html.length; i++) {
    const c = html[i];
    if (c === '{' || c === '[') depth++;
    else if (c === '}' || c === ']') {
      depth--;
      if (!depth) return JSON.parse(html.slice(start, i + 1));
    }
  }
  return null;
}

// The category taxonomy off a map page: which categories exist, what group they
// belong to, and how each one is drawn.
function pageCategories(mapData) {
  const categories = [];
  for (const group of mapData.groups || []) {
    for (const cat of group.categories || []) {
      categories.push({
        id: cat.id,
        title: cat.title,
        group: group.title,
        groupId: group.id,
        icon: cat.icon || null,
        color: cat.color || group.color || null,
        // How the source draws this category, and the reason Location renders
        // as a place name rather than a pin. Seen values: 'marker', 'text',
        // 'text|marker', 'circle', 'features|marker', 'features|text'.
        displayType: cat.display_type || 'marker',
        circle: cat.display_type === 'circle' ? {
          color: cat.circle_color || null,
          strokeColor: cat.circle_stroke_color || null,
          opacity: cat.circle_opacity ?? null,
          radius: cat.circle_radius ?? null,
        } : null,
        premium: !!cat.premium,
        count: cat.locations_count ?? 0,
      });
    }
  }
  return categories;
}

// A free map page: everything comes off it directly.
async function fetchOpenTaxonomy(slug) {
  // A Pro map answers 302 -> /tarkov/upgrade. Checking for that up front is
  // what keeps the retry loop below meaning "throttled" and only "throttled";
  // without it, every Pro map burns the full backoff before giving up.
  const url = `https://mapgenie.io/tarkov/maps/${slug}`;
  const probe = await browserFetch(url);
  if (/\/upgrade/.test(probe.url || '')) throw new Error('pro map');

  const html = probe.ok && probe.body.includes('mapData =') ? probe.body : await getText(url, {
    soft: (body) => body.includes('mapData ='),
  });
  const mapData = inlineLiteral(html, 'mapData');
  if (!mapData) throw new Error('could not read the inline mapData payload');

  // The tile pyramid is plain, open, unauthenticated Web Mercator — verified by
  // refetching a real tile with no headers at all. Because it is standard
  // EPSG:3857, the marker lat/lngs land on it with no calibration whatsoever;
  // Leaflet's default CRS is already the right projection.
  //
  // The live URL inserts a `/games/` segment that the stored pattern omits, so
  // it is composed here rather than at render time — getting that wrong is what
  // made the tiles look locked in the first place.
  const tileSet = (mapData.mapConfig?.tile_sets || [])
    .slice()
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))[0] || null;

  return {
    categories: pageCategories(mapData),
    taxonomySource: 'page',
    tiles: tileSet ? {
      url: `${MG_TILE_BASE}/games/${tileSet.pattern}`,
      minZoom: tileSet.min_zoom ?? 8,
      maxZoom: tileSet.max_zoom ?? 16,
      name: tileSet.name || null,
    } : null,
    view: {
      lat: mapData.mapConfig?.start_lat ?? null,
      lng: mapData.mapConfig?.start_lng ?? null,
      zoom: mapData.mapConfig?.initial_zoom ?? null,
    },
    // The marker artwork itself, rather than a stand-in. `MARKER_SPRITE_POSITIONS_V3`
    // is inlined on every map page and keys a sprite-sheet rectangle by category id;
    // the sheet is one open PNG. Drawing a coloured circle instead was the one place
    // this tool was re-inventing something the source already publishes.
    spritePositions: inlineLiteral(html, 'MARKER_SPRITE_POSITIONS_V3') || {},
    spriteUrl: (html.match(/https?:\/\/[^"'\s)]*markers@2x\.png[^"'\s)]*/) || [])[0] || null,
  };
}

// Ground Zero, Icebreaker, Lighthouse, Reserve and Streets are Pro maps, so
// their /tarkov/maps/<slug> page 302s to /tarkov/upgrade and the taxonomy that
// is inlined there is unreachable. Every OTHER piece is still served openly and
// unauthenticated to an anonymous client — the locations API, the map metadata
// endpoint and the tile CDN — so the map is reassembled from those instead:
//
//   category taxonomy  <- the free maps' pages (ids are game-wide)
//   tile pattern       <- probed against the open CDN, since the version suffix
//                         is per map (default-v1 … default-v7) and unguessable
//   initial view       <- /api/v1/maps/{id}
//
// Two categories are used ONLY by Pro maps and so never appear on a free page.
// They are the one thing here that cannot be read from anywhere, so they are
// written down, derived from their own locations' titles and from the unused
// glyphs left over in mapgenie's own icon font.
const PRO_MAPS = new Set(['ground-zero', 'icebreaker', 'lighthouse', 'reserve', 'streets']);

const PRO_ONLY_CATEGORIES = {
  4736: { title: 'Rogue', group: 'Enemies', groupId: 201, icon: 'rogue', color: '9c3443' },
  4738: { title: 'Lightkeeper', group: 'Locations', groupId: 202, icon: 'raid_dealer', color: '453A49' },
};

function tileXY(lat, lng, z) {
  const n = 2 ** z;
  const r = (lat * Math.PI) / 180;
  return [
    Math.floor(((lng + 180) / 360) * n),
    Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n),
  ];
}

// A missing tile answers 403, not 404, so "exists" means exactly 200.
async function tileExists(url) {
  const res = await fetch(url, { method: 'HEAD', headers: { 'User-Agent': UA, Referer: 'https://mapgenie.io/tarkov' } });
  return res.status === 200;
}

const MAX_TILE_VERSION = 20;

async function probeTiles(slug, lat, lng, zoom) {
  const z0 = Math.max(9, Math.round(zoom));
  const [x0, y0] = tileXY(lat, lng, z0);
  const at = (pattern, z, x, y) => `${MG_TILE_BASE}/games/${pattern.replace('{z}', z).replace('{x}', x).replace('{y}', y)}`;

  // COUNT DOWN, NOT UP. mapgenie redraws a map every wipe or so and bumps
  // `default-vN`, but the superseded pyramids stay on the CDN forever — Woods
  // is on v11 and v5 still answers 200. Walking up and taking the first hit
  // therefore finds the OLDEST surviving basemap every time, which is exactly
  // the bug this replaced: four of five maps shipped on stale imagery, Streets
  // on v1 when v10 was current. Measured against the free maps, where mapgenie
  // publishes the real answer: ascending 4/7, descending 7/7.
  let hit = null;
  for (let v = MAX_TILE_VERSION; v >= 1 && !hit; v--) {
    for (const ext of ['jpg', 'png']) {
      const pattern = `tarkov/${slug}/default-v${v}/{z}/{x}/{y}.${ext}`;
      if (await tileExists(at(pattern, z0, x0, y0))) { hit = { pattern, v, ext }; break; }
      await sleep(120);
    }
  }
  if (!hit) return null;

  // The pyramid is not a square, so the column through the map's centre can
  // have gaps — Lighthouse has no tile at z10 there but does at z9 and z11.
  // Stopping at the first miss reported minZoom 9 for a map that starts at 8,
  // so every level gets its own probe.
  const zooms = [];
  for (let z = 6; z <= 18; z++) {
    const [x, y] = tileXY(lat, lng, z);
    if (await tileExists(at(hit.pattern, z, x, y))) zooms.push(z);
    await sleep(120);
  }
  if (!zooms.length) zooms.push(z0);

  return {
    url: `${MG_TILE_BASE}/games/${hit.pattern}`,
    minZoom: zooms[0],
    maxZoom: zooms[zooms.length - 1],
    name: null,
  };
}

// The deepest zoom the tile server REALLY has. A free map's range is mapgenie's declared one, and Shoreline declares
// z16 while every z16 tile answers 403 (found 2026-11-30 by the eft:tiles backup: 0 of 41,968). With maxNativeZoom
// at 16, zooming all the way in drew blank tiles. Checked at up to 8 markers spread across the map, from the top
// down; the map still zooms to maxZoom, enlarging the last real level.
async function nativeMaxZoom(tiles, markers) {
  const pts = (markers || []).filter((m) => Number.isFinite(m.lat) && Number.isFinite(m.lng));
  const sample = Array.from({ length: Math.min(8, pts.length) }, (_, i) => pts[Math.floor((i * pts.length) / Math.min(8, pts.length))]);
  for (let z = tiles.maxZoom; z >= tiles.minZoom; z--) {
    for (const m of sample) {
      const [x, y] = tileXY(m.lat, m.lng, z);
      if (await tileExists(tiles.url.replace('{z}', z).replace('{x}', x).replace('{y}', y))) return z;
      await sleep(120);
    }
  }
  return null;
}

async function fetchProTaxonomy(slug, id, locations, sharedCategories) {
  const meta = JSON.parse(await getText(`https://mapgenie.io/api/v1/maps/${id}`));
  const lat = Number(meta.initial_latitude);
  const lng = Number(meta.initial_longitude);

  const used = [...new Set(locations.map((l) => l.category_id))];
  const counts = new Map();
  for (const l of locations) counts.set(l.category_id, (counts.get(l.category_id) || 0) + 1);

  const categories = [];
  for (const catId of used) {
    const shared = sharedCategories.get(catId);
    const fallback = PRO_ONLY_CATEGORIES[catId];
    if (!shared && !fallback) continue;
    categories.push({
      ...(shared || { id: catId, displayType: 'marker', circle: null, premium: false, ...fallback }),
      id: catId,
      count: counts.get(catId) || 0,
    });
  }

  return {
    categories,
    taxonomySource: 'derived',
    tiles: await probeTiles(slug, lat, lng, meta.initial_zoom),
    view: { lat, lng, zoom: meta.initial_zoom ?? null },
    spritePositions: {},
    spriteUrl: null,
  };
}

// Terminal. mapgenie has an entry for it (id 73) but it is `enabled: false`
// with zero locations and no tiles rendered at any zoom, and the only other
// source with real marker coordinates is tarkov.dev, which is down. So it gets
// no markers — that is what the player base has too.
//
// It does have an SVG basemap already sitting in mapConfig.json, so it ships as
// a basemap-only record rather than a scaffold notice: the map opens, and zones
// and routes work on it. Emitting the file is what flips MapView off the
// "markers are not imported yet" branch.
function basemapOnlyRecord(map) {
  return {
    key: map.key,
    source: 'tarkov.dev-svg',
    sourceMapId: null,
    fetchedAt: new Date().toISOString(),
    sourceBounds: map.bounds || null,
    // Null tiles is the signal MapView reads to fall back to the SVG overlay.
    tiles: null,
    view: { lat: null, lng: null, zoom: null },
    speeds: [],
    distanceScale: null,
    useHaversine: false,
    presets: [],
    taxonomySource: 'none',
    categories: [],
    markers: [],
    orphanCategories: [],
    spritePositions: {},
    spriteUrl: null,
  };
}

async function fetchMap(map, sharedCategories) {
  if (!map.mapgenie.id) return basemapOnlyRecord(map);

  const { slug, id } = map.mapgenie;
  const api = JSON.parse(await getText(`https://mapgenie.io/api/v1/maps/${id}/data`));
  const locations = api.locations || [];

  let taxonomy;
  try {
    taxonomy = await fetchOpenTaxonomy(slug);
  } catch (err) {
    if (!/pro map|kept returning a throttled page|inline mapData/.test(err.message)) throw err;
    process.stdout.write('(Pro map, rebuilding from the open endpoints) ');
    taxonomy = await fetchProTaxonomy(slug, id, locations, sharedCategories);
  }

  const { categories, taxonomySource, tiles, view, spritePositions, spriteUrl } = taxonomy;
  if (!tiles) throw new Error('no tile pyramid found');

  const known = new Set(categories.map((c) => c.id));
  const markers = locations
    .filter((l) => Number.isFinite(Number(l.latitude)) && Number.isFinite(Number(l.longitude)))
    .map((l) => ({
      id: l.id,
      cat: l.category_id,
      title: l.title || '',
      // Descriptions are the genuinely useful part ("Behind the sand bags") and
      // are what a bare coordinate dump would lose.
      desc: l.description || '',
      lat: Number(l.latitude),
      lng: Number(l.longitude),
    }));

  // A marker whose category is missing from the taxonomy would silently vanish
  // behind every filter, so surface it rather than dropping it.
  const orphans = [...new Set(markers.filter((m) => !known.has(m.cat)).map((m) => m.cat))];

  return {
    key: map.key,
    source: 'mapgenie',
    sourceMapId: id,
    fetchedAt: new Date().toISOString(),
    // The source's own coordinate extent. Mapping this rectangle onto the
    // SVG's bounds gives a usable first-guess projection, which the in-app
    // calibration tool then refines against real landmarks.
    sourceBounds: api.styles?.mapStyle?.bounds || null,
    tiles,
    view,
    // Movement speeds let the route manifest report time, not just distance.
    speeds: api.distanceToolConfig?.speeds || [],
    // Projected metres per in-game metre, from the source's own distance tool.
    distanceScale: api.distanceToolConfig?.scale ?? null,
    useHaversine: api.distanceToolConfig?.useHaversine ?? false,
    presets: (api.presets || []).map((p) => ({ id: p.id, title: p.title, categories: p.categories })),
    // 'page' = read off the map's own page; 'derived' = a Pro map reassembled
    // from the open endpoints, so the category names came from the free maps.
    taxonomySource,
    categories,
    markers,
    orphanCategories: orphans,
    spritePositions,
    spriteUrl,
  };
}

/**
 * Sprite sheet + icon font, both shared across every map because mapgenie's
 * category ids are game-wide. Written once per run rather than per map.
 *
 * The font is what their own sidebar uses, so the filter list ends up showing
 * the same glyph next to "Ammo Box" that their site does.
 */
async function writeSharedAssets(positions, spriteUrl, assetDir = INCOMING_ASSETS) {
  fs.mkdirSync(assetDir, { recursive: true });
  const written = [];

  // A run of Pro maps alone never sees a sprite URL, because that only appears
  // on a map page. Falling back to null there would blank out the sheet size
  // the renderer measures against and hide every marker.
  const prior = fs.existsSync(SPRITE_JSON) ? JSON.parse(fs.readFileSync(SPRITE_JSON, 'utf8')) : {};
  let sheetWidth = prior.sheetWidth ?? null;
  let sheetHeight = prior.sheetHeight ?? null;
  if (spriteUrl) {
    const png = await getBinary(spriteUrl);
    if (png.subarray(1, 4).toString('latin1') !== 'PNG') throw new Error('the sprite sheet is not a PNG (a challenge page?)');
    fs.writeFileSync(path.join(assetDir, 'markers.png'), png);
    // IHDR is always the first chunk, so the dimensions sit at a fixed offset.
    sheetWidth = png.readUInt32BE(16);
    sheetHeight = png.readUInt32BE(20);
    written.push(`markers.png ${sheetWidth}x${sheetHeight}, ${(png.length / 1024).toFixed(0)} KB`);
  }

  let glyphs = {};
  try {
    const css = await getText(ICON_CSS);
    // .icon-ammo_box:before { content: "\e900"; ... }
    for (const m of css.matchAll(/\.icon-([a-z0-9_]+):before\s*\{\s*content:\s*"\\([0-9a-f]+)"/gi)) {
      glyphs[m[1]] = m[2];
    }
    const woff = await getBinary(ICON_WOFF);
    // The 2026-12-16 run without a browser saved mapgenie's 3 KB bot-check page here as if it were the font.
    if (woff.subarray(0, 4).toString('latin1') !== 'wOFF') throw new Error('icons.woff is not a WOFF font (a challenge page?)');
    fs.writeFileSync(path.join(assetDir, 'icons.woff'), woff);
    written.push(`icons.woff ${(woff.length / 1024).toFixed(0)} KB, ${Object.keys(glyphs).length} glyphs`);
  } catch (err) {
    console.warn(`  icon font skipped — ${err.message}`);
    glyphs = {};
  }

  const sizes = new Set(Object.values(positions).map((p) => `${p.width}x${p.height}@${p.pixelRatio}`));
  fs.writeFileSync(path.join(assetDir, 'markerSprites.json'), JSON.stringify({
    source: 'mapgenie',
    fetchedAt: new Date().toISOString(),
    sheet: 'assets/markers.png',
    sheetWidth,
    sheetHeight,
    // Every cell is the same size in practice, but the sheet is addressed
    // per-entry so a future re-fetch with mixed sizes still renders.
    cellSizes: [...sizes],
    positions,
    glyphs,
  }));
  written.push(`markerSprites.json ${Object.keys(positions).length} positions`);
  console.log(`  assets: ${written.join(' · ')}`);
}

/** --apply: copy held maps (and, with `assets`, the sprite sheet + font) over the committed ones. */
function applyIncoming(keys) {
  if (!fs.existsSync(INCOMING)) { console.error('Nothing held. Run a refresh first.'); process.exit(1); }
  const held = fs.readdirSync(INCOMING).filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, ''));
  const take = keys.filter((k) => k !== 'assets');
  if (!take.length && !keys.includes('assets')) {
    console.error(`Name the maps to apply (held: ${held.join(', ') || 'none'}), or "assets".`);
    process.exit(1);
  }
  for (const key of take) {
    const src = path.join(INCOMING, `${key}.json`);
    if (!fs.existsSync(src)) { console.log(`${key}: nothing held`); continue; }
    fs.copyFileSync(src, path.join(OUT_DIR, `${key}.json`));
    fs.rmSync(src);
    console.log(`${key}: applied`);
  }
  if (keys.includes('assets')) {
    for (const f of ['markers.png', 'icons.woff']) {
      const src = path.join(INCOMING_ASSETS, f);
      if (fs.existsSync(src)) { fs.copyFileSync(src, path.join(ASSET_DIR, f)); console.log(`${f}: applied`); }
    }
    const sj = path.join(INCOMING_ASSETS, 'markerSprites.json');
    if (fs.existsSync(sj)) { fs.copyFileSync(sj, SPRITE_JSON); console.log('markerSprites.json: applied'); }
  }
}

async function main() {
  const config = JSON.parse(fs.readFileSync(CONFIG, 'utf8'));
  const argv = process.argv.slice(2);
  if (argv.includes('--apply')) { applyIncoming(argv.filter((a) => a !== '--apply')); return; }
  const wanted = argv;
  const targets = config.maps
    // A map with no mapgenie id but an SVG still gets a basemap-only record.
    .filter((m) => (m.mapgenie.id || m.svgPath) && (wanted.length ? wanted.includes(m.key) : true))
    // Pro maps borrow their category names from the free ones, so on a clean
    // checkout the free maps have to be fetched first. Only an ordering hint —
    // being wrong about which is which costs nothing.
    .sort((a, b) => Number(PRO_MAPS.has(a.mapgenie.slug)) - Number(PRO_MAPS.has(b.mapgenie.slug)));

  if (!targets.length) {
    console.error('No matching maps with a mapgenie id or an SVG basemap. Known keys:');
    console.error('  ' + config.maps.map((m) => m.key).join(', '));
    process.exit(1);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  let failures = 0;

  // Merged across maps: any one page only inlines the categories it uses, so a
  // partial run would otherwise shrink the shared sheet.
  const existing = fs.existsSync(SPRITE_JSON)
    ? JSON.parse(fs.readFileSync(SPRITE_JSON, 'utf8')).positions || {}
    : {};
  const allPositions = { ...existing };
  let spriteUrl = null;

  // Category ids are game-wide, so a Pro map whose own page is unreachable can
  // still be named from the free maps'. Seeded from what is already committed
  // so that re-running a single Pro map on its own still works, then topped up
  // as this run goes.
  const sharedCategories = new Map();
  for (const file of fs.existsSync(OUT_DIR) ? fs.readdirSync(OUT_DIR) : []) {
    if (!file.endsWith('.json')) continue;
    const prev = JSON.parse(fs.readFileSync(path.join(OUT_DIR, file), 'utf8'));
    if (prev.taxonomySource === 'derived') continue;
    for (const cat of prev.categories || []) sharedCategories.set(cat.id, cat);
  }

  for (const [i, map] of targets.entries()) {
    if (i) await sleep(3000);
    process.stdout.write(`→ ${map.key} … `);
    try {
      const { spritePositions, spriteUrl: url, ...data } = await fetchMap(map, sharedCategories);
      if (data.taxonomySource === 'page') {
        for (const cat of data.categories) sharedCategories.set(cat.id, cat);
      }
      Object.assign(allPositions, spritePositions);
      spriteUrl = spriteUrl || url;
      const file = path.join(OUT_DIR, `${map.key}.json`);
      // Found 2026-11-23: /api/v1/maps/{id}/data started answering 200 with `locations: []` for every
      // Pro map (Lighthouse, Streets, Reserve, Ground Zero, Icebreaker) while `locations_count` still
      // reads 1,209 for Lighthouse. A re-run would have overwritten five good snapshots with empty maps.
      // An empty answer for a map we already hold markers for is a gate, not news; keep what we have.
      const prevCount = fs.existsSync(file)
        ? (JSON.parse(fs.readFileSync(file, 'utf8')).markers || []).length : 0;
      if (!data.markers.length && prevCount) {
        throw new Error(`mapgenie returned 0 markers; kept the committed ${prevCount}`);
      }
      // A basemap version pinned by hand stays pinned. Ground Zero's default-v2 answers 200 for every tile and is
      // four broken fragments; it was pinned to v1 on 2026-09-11, and the 10-19 re-run wrote v2 straight back
      // because the pin lived only in the record this script overwrites (Trey, 2026-11-29: "Ground zeros map is
      // completely broken ... I thought this was an old bug?").
      const prevTiles = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')).tiles : null;
      if (prevTiles?.pinnedVersion && data.tiles?.url) {
        data.tiles = {
          ...data.tiles,
          url: data.tiles.url.replace(/default-v\d+/, prevTiles.pinnedVersion),
          pinnedVersion: prevTiles.pinnedVersion,
          pinnedReason: prevTiles.pinnedReason,
        };
      }
      if (data.tiles?.url) {
        const native = await nativeMaxZoom(data.tiles, data.markers);
        if (native != null && native < data.tiles.maxZoom) data.tiles = { ...data.tiles, nativeMaxZoom: native };
      }
      fs.mkdirSync(INCOMING, { recursive: true });
      fs.writeFileSync(path.join(INCOMING, `${map.key}.json`), JSON.stringify(data));
      const prev = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
      const changes = prev ? describeDiff(diffMapRecords(prev, data)) : ['new map, nothing committed yet'];
      console.log(
        `${data.markers.length} markers, ${data.categories.length} categories, held for review`
        + (data.orphanCategories.length ? `  ! orphan categories: ${data.orphanCategories.join(', ')}` : ''),
      );
      for (const line of changes.length ? changes : ['no changes']) console.log(`    ${line}`);
    } catch (err) {
      failures += 1;
      console.log(`FAILED — ${err.message}`);
    }
  }

  if (Object.keys(allPositions).length) {
    try {
      await writeSharedAssets(allPositions, spriteUrl);
    } catch (err) {
      console.warn(`  shared assets FAILED — ${err.message}`);
      failures += 1;
    }
  }

  console.log(failures ? `\n${failures} map(s) failed.` : '\nHeld in .cache/eft-map-incoming/. Nothing committed was changed.');
  console.log('Read the changes above, then: npm run eft:markers -- --apply <map> [<map>...] [assets]');
  process.exitCode = failures ? 1 : 0;
}

main().then(closeBrowser, async (err) => { console.error(err); await closeBrowser(); process.exit(1); });
