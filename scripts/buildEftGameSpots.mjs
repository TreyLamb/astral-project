// npm run eft:gamespots [-- --audit]
//
// Places spots that only exist in GAME coordinates onto mapgenie's basemaps: BTR stops and quest zones.
// Writes src/pages/eftShopping/data/gameSpots.json, merged into each map at load (map/eftGameSpots.js).
//
// Sources (2026-11-29), all public, no key:
//   - json.tarkov.dev/regular/{tasks,tasks_en,maps}: the files tarkov.dev's own API serves from. They stay up
//     while api.tarkov.dev answers "GraphQL server unavailable". Quest zones + BTR stops (Woods, Streets).
//   - json.tarkov.dev/regular/maps also lists every static loot container (type id + game position); names come
//     from SPT's locale. Only containers with no mapgenie marker of the same kind nearby are written, which on
//     Lighthouse is most of the 1.1.5 water treatment plant (mapgenie never redrew it).
//   - tarkovquestie.com/tarkov-tools/btr-tracker/<map>: BTR stops in game coordinates, including the 8
//     Lighthouse stops added in 1.1.5 that tarkov.dev, SPT's globals and mapgenie all lack. Verified against
//     the game files on Woods/Streets (same coordinates to within 2 m).
// Game -> mapgenie is fitted per map from anchors present in both (locked doors joined by key id, BTR stops
// joined by name); the leave-one-out error is printed and written into every zone's tooltip.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fitGameToMap, toLatLng, unitsPerMetre, normStop, CONTAINER_ICON } from '../src/pages/eftShopping/map/eftGameSpots.js';
import { questSpots } from '../src/pages/eftShopping/map/eftQuestLayer.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EFT = path.join(ROOT, 'src/pages/eftShopping');
const OUT = path.join(EFT, 'data/gameSpots.json');
const AUDIT = process.argv.includes('--audit');
const MAX_ERR_M = 20;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
async function getJson(url) {
  const r = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!r.ok) throw new Error(`${url} -> ${r.status}`);
  return r.json();
}
async function getText(url) {
  const r = await fetch(url, { headers: { 'User-Agent': UA } });
  return r.ok ? r.text() : '';
}

// Our map key -> tarkov.dev normalizedName(s). Night Factory and Ground Zero 21+ share their map's geometry.
const TD_NAMES = {
  factory: ['factory', 'night-factory'], customs: ['customs'], woods: ['woods'], lighthouse: ['lighthouse'],
  shoreline: ['shoreline'], reserve: ['reserve'], interchange: ['interchange'],
  'streets-of-tarkov': ['streets-of-tarkov'], 'the-lab': ['the-lab'], 'ground-zero': ['ground-zero', 'ground-zero-21'],
  'the-labyrinth': ['the-labyrinth'], icebreaker: ['icebreaker'],
};

function questieStops(html) {
  const out = new Map();
  const re = /\\"(p\d+)\\":\{\\"x\\":(-?[\d.]+),\\"z\\":(-?[\d.]+),\\"name\\":\\"([^\\]+)\\"/g;
  for (const m of html.matchAll(re)) out.set(m[1], { point: m[1], x: Number(m[2]), z: Number(m[3]), name: m[4] });
  return [...out.values()];
}

// "Klimov Street [PMC]" (mapgenie) and "Klimov Street (Flare)" (tarkov.dev) are the same exit.
const normPlace = (s) => String(s || '').toLowerCase().replace(/\(.*?\)|\[.*?\]/g, ' ')
  .replace(/\b(?:extract|exfil)\b/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();

function idFor(s) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return 2_000_000_000 + (h % 100_000_000);
}

const zoneRadius = (z) => {
  const o = z.outline || [];
  if (o.length < 2) return z.size ? Math.hypot(z.size.x, z.size.z) / 2 : 0;
  const xs = o.map((p) => p.x);
  const zs = o.map((p) => p.z);
  return Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)) / 2;
};

const VERB = { visit: 'Go to', mark: 'Mark', plantItem: 'Plant', plantQuestItem: 'Plant', shoot: 'Kill here',
  findQuestItem: 'Find', useItem: 'Use an item here', extract: 'Extract' };

async function main() {
  console.log('fetching json.tarkov.dev tasks, strings and maps...');
  const [tasksRaw, en, mapsRaw] = await Promise.all([
    getJson('https://json.tarkov.dev/regular/tasks'),
    getJson('https://json.tarkov.dev/regular/tasks_en'),
    getJson('https://json.tarkov.dev/regular/maps'),
  ]);
  const t = (k) => en.data?.[k] || null;
  const tasks = Object.values(tasksRaw.data.tasks);
  const tdMaps = Object.values(mapsRaw.data.maps);
  const tdByName = new Map(tdMaps.map((m) => [m.normalizedName, m]));
  const mapsEn = await getJson('https://json.tarkov.dev/regular/maps_en').catch(() => ({ data: {} }));
  const locale = await getJson('https://raw.githubusercontent.com/sp-tarkov/server/master/project/assets/database/locales/global/en.json');

  const quests = readJson(path.join(EFT, 'data/questIndex.json')).quests;
  const lockIndex = readJson(path.join(EFT, 'data/lockIndex.json')).maps;
  const renamesAll = readJson(path.join(EFT, 'data/markerQuests.json')).maps;
  const byUrl = new Map(quests.map((q) => [decodeURIComponent(q.wikiUrl || '').toLowerCase(), q]));

  const out = { generatedAt: new Date().toISOString(), sources: ['json.tarkov.dev', 'tarkovquestie.com'], maps: {} };
  for (const [key, names] of Object.entries(TD_NAMES)) {
    const file = path.join(EFT, `map/data/markers/${key}.json`);
    if (!fs.existsSync(file)) continue;
    const record = readJson(file);
    const td = tdByName.get(names[0]);
    const tdIds = new Set(names.map((n) => tdByName.get(n)?.id).filter(Boolean));
    const report = [key.padEnd(18)];

    // BTR stops from both sources, by name; tarkov.dev's coordinates win where both have one.
    const stops = new Map();
    const html = await getText(`https://tarkovquestie.com/tarkov-tools/btr-tracker/${key}`);
    for (const s of questieStops(html)) stops.set(normStop(s.name), { ...s, sources: ['tarkovquestie.com'] });
    for (const s of td?.btrStops || []) {
      const name = mapsEn.data?.[s.name] || s.name.split('/').slice(-2, -1)[0];
      const k = normStop(name);
      const prev = stops.get(k);
      stops.set(k, { name: prev?.name || name, x: s.x, z: s.z, sources: [...(prev?.sources || []), 'tarkov.dev'] });
    }

    // Anchors: locked doors whose key opens exactly one lock on both sides, and mapgenie's own BTR stops.
    const anchors = [];
    const ours = Object.values(lockIndex[key] || {}).filter((l) => l.itemId);
    const count = (arr, f) => arr.reduce((m, x) => m.set(f(x), (m.get(f(x)) || 0) + 1), new Map());
    const oc = count(ours, (l) => l.itemId);
    const tc = count(td?.locks || [], (l) => l.key);
    for (const l of ours) {
      if (oc.get(l.itemId) !== 1 || tc.get(l.itemId) !== 1) continue;
      const g = td.locks.find((x) => x.key === l.itemId);
      anchors.push({ x: g.position.x, z: g.position.z, lat: l.lat, lng: l.lng, name: `lock ${l.itemName}` });
    }
    const btrCat = record.categories.find((c) => c.icon === 'btr_stop');
    for (const m of record.markers) {
      if (!btrCat || m.cat !== btrCat.id) continue;
      const s = stops.get(normStop(m.title));
      if (s) anchors.push({ x: s.x, z: s.z, lat: m.lat, lng: m.lng, name: `BTR ${s.name}` });
    }
    // Second anchor set: extracts, transits and BTR stops, joined by name. On Streets the locked doors put the fit
    // 82 m off while these put it 4 m off (2026-11-29): the doors were never the art's fault, mapgenie's lock
    // markers there sit loosely or join to the wrong lock. Customs 41 -> 8 m, Reserve 68 -> 5 m, Ground Zero 4 m.
    // Whichever set fits better wins, per map.
    const landmarks = [];
    const cats = new Map(record.categories.map((c) => [c.id, c]));
    const exits = record.markers.filter((m) => cats.get(m.cat)?.icon === 'exit');
    for (const e of td?.extracts || []) {
      const name = mapsEn.data?.[e.name] || e.name;
      if (!e.position || landmarks.some((a) => a.name === `extract ${name}`)) continue;
      const m = exits.find((x) => normPlace(x.title) === normPlace(name));
      if (m) landmarks.push({ x: e.position.x, z: e.position.z, lat: m.lat, lng: m.lng, name: `extract ${name}` });
    }
    for (const m of record.markers) {
      if (!btrCat || m.cat !== btrCat.id) continue;
      const s = stops.get(normStop(m.title));
      if (s) landmarks.push({ x: s.x, z: s.z, lat: m.lat, lng: m.lng, name: `BTR ${s.name}` });
    }
    for (const t of td?.transits || []) {
      const name = String(mapsEn.data?.[t.description] || t.description || '');
      const dest = normPlace(name.replace(/^transit to /i, ''));
      const hits = record.markers.filter((x) => cats.get(x.cat)?.icon === 'transit' && dest && normPlace(x.title).includes(dest));
      if (hits.length === 1 && t.position) landmarks.push({ x: t.position.x, z: t.position.z, lat: hits[0].lat, lng: hits[0].lng, name: `transit ${name}` });
    }
    const byDoors = anchors.length >= 5 ? fitGameToMap(anchors) : null;
    const byLandmarks = landmarks.length >= 5 ? fitGameToMap(landmarks) : null;
    const fit = [byDoors, byLandmarks].filter((f) => f && f.kept >= 5)
      .sort((x, y) => x.errMedian - y.errMedian)[0] || byDoors || byLandmarks;
    if (fit) fit.source = fit === byLandmarks ? 'extracts, transits and BTR stops' : 'locked doors and BTR stops';
    if (!fit) {
      console.log(`${report[0]} SKIPPED: ${anchors.length} anchors, need 5 (no shared locked doors or BTR stops)`);
      continue;
    }
    // A spot drawn 60 m from where it is in the game is worse than no spot. mapgenie's Customs, Shoreline,
    // Reserve, Interchange and Streets art is not to scale (one fit cannot place their doors better than
    // 35-80 m), so nothing converted is drawn there until a better warp exists.
    if (fit.errMedian > MAX_ERR_M) {
      out.maps[key] = { fit: { anchors: fit.anchors, kept: fit.kept, errMedian: fit.errMedian, errP90: fit.errP90 },
        btr: [], questZones: [], skipped: `fit error ${fit.errMedian} m is over ${MAX_ERR_M} m` };
      console.log(`${report[0]} NOT PLACED (${fit.source}): anchors ${fit.kept}/${fit.anchors}, error median ${fit.errMedian} m p90 ${fit.errP90} m (limit ${MAX_ERR_M} m)`);
      continue;
    }
    const upm = unitsPerMetre(fit);
    const near = fit.errMedian <= 10 ? 'within a few metres' : `usually within about ${fit.errMedian} m`;

    const btr = [...stops.values()].map((s) => {
      const [lat, lng] = toLatLng(fit, s.x, s.z);
      return {
        id: idFor(`${key}|btr|${s.name}`), name: s.name, lat, lng, x: s.x, z: s.z, sources: s.sources,
        desc: `**Note:** A BTR taxi stop. Placed from the game's own coordinates (${s.sources.join(', ')}), ${near}.`,
      };
    });

    // Quest zones, only for quests mapgenie has no spot for on this map.
    const renames = new Map(Object.entries(renamesAll[key] || {}).map(([id, r]) => [Number(id), r]));
    const covered = questSpots(record.markers, quests, renames);
    const questZones = [];
    const seenQuests = new Set();
    for (const task of tasks) {
      const q = byUrl.get(decodeURIComponent(task.wikiLink || '').toLowerCase());
      if (!q || covered.has(q.id)) continue;
      task.objectives.forEach((o, oi) => {
        const pts = [];
        for (const z of o.zones || []) if (tdIds.has(z.map)) pts.push({ ...z.position, r: zoneRadius(z), outline: z.outline });
        for (const pl of o.possibleLocations || []) if (tdIds.has(pl.map)) for (const p of pl.positions) pts.push({ ...p, r: 0 });
        const uniq = pts.filter((p, i) => pts.findIndex((o2) => Math.hypot(o2.x - p.x, o2.z - p.z) < 3) === i);
        const text = t(o.description) || `${VERB[o.type] || o.type}`;
        uniq.forEach((p, pi) => {
          const [lat, lng] = toLatLng(fit, p.x, p.z);
          const lines = [`**Quest:** ${q.name}`, `**Objective:** ${text}`];
          if (uniq.length > 1) lines.push(`**Location:** ${o.type === 'findQuestItem' ? 'one of' : 'spot'} ${pi + 1} of ${uniq.length}`);
          lines.push(`**Note:** From the game's own quest zone (tarkov.dev), not mapgenie; ${near}${p.r >= 8 ? `; the zone is about ${Math.round(p.r * 2)} m across` : ''}.`);
          // The zone's own outline, so a 70 m stash area reads as an area, not one pin (The Tarkov Butcher).
          const ring = p.outline?.length >= 3 && p.r >= 8
            ? p.outline.map((v) => toLatLng(fit, v.x, v.z).map((n) => Math.round(n * 1e6) / 1e6)) : undefined;
          questZones.push({ id: idFor(`${key}|${task.id}|${oi}|${pi}`), title: q.name, desc: lines.join('\n'), lat, lng, r: Math.round(p.r * upm * 1e6) / 1e6, ring });
          seenQuests.add(q.id);
        });
      });
    }

    // Loot containers. A game container within reach of a mapgenie marker of the same kind is that marker; the
    // reach grows with the fit error so a loose fit cannot double every container.
    const reach = Math.max(8, fit.errMedian * 2) * upm;
    const catByIcon = new Map(record.categories.map((c) => [c.icon, c]));
    const containers = [];
    const unnamed = new Set();
    // A desk is three or four drawers at one spot; same-kind containers within 1.5 m become one marker "x N".
    const piles = [];
    for (const c of td?.lootContainers || []) {
      const name = locale[`${c.lootContainer} Name`];
      const p = c.position;
      const pile = piles.find((q) => q.name === name && Math.hypot(q.p.x - p.x, q.p.z - p.z) < 1.5 && Math.abs(q.p.y - p.y) < 1.5);
      if (pile) pile.n += 1; else piles.push({ name, p, n: 1, type: c.lootContainer });
    }
    for (const { name, p: position, n, type } of piles) {
      const c = { lootContainer: type, position };
      const icon = name && CONTAINER_ICON[name];
      if (!icon) { unnamed.add(name || c.lootContainer); continue; }
      const [lat, lng] = toLatLng(fit, c.position.x, c.position.z);
      const cat = catByIcon.get(icon);
      if (cat && record.markers.some((m) => m.cat === cat.id && Math.hypot(m.lat - lat, m.lng - lng) < reach)) continue;
      containers.push({
        id: idFor(`${key}|box|${name}|${c.position.x.toFixed(1)}|${c.position.y.toFixed(1)}|${c.position.z.toFixed(1)}`),
        icon, title: n > 1 ? `${name} x${n}` : name, lat, lng,
        desc: `**Note:** From the game's own loot container list (tarkov.dev); mapgenie has no ${name.toLowerCase()} here${n > 1 ? ` (${n} at this spot)` : ''}. Placed ${near}.`,
      });
    }

    out.maps[key] = {
      fit: { source: fit.source, anchors: fit.anchors, kept: fit.kept, dropped: fit.dropped, errMedian: fit.errMedian, errP90: fit.errP90 },
      btr,
      questZones,
      containers,
    };
    report.push(`${fit.source}: anchors ${fit.kept}/${fit.anchors}, error median ${fit.errMedian} m p90 ${fit.errP90} m`,
      `BTR ${btr.length}`, `containers added ${containers.length}${unnamed.size ? ` (no category: ${[...unnamed].join(', ')})` : ''}`, `quest zones ${questZones.length} for ${seenQuests.size} quests without a mapgenie spot`);
    console.log(report.join(' | '));
    if (AUDIT) {
      if (fit.dropped.length) console.log('   dropped anchors:', fit.dropped.join('; '));
      for (const s of btr) console.log(`   BTR ${s.name} (${s.sources.join('+')}) game ${s.x},${s.z} -> ${s.lat.toFixed(5)},${s.lng.toFixed(5)}`);
    }
  }
  const tmp = `${OUT}.tmp`;
  fs.writeFileSync(tmp, `${JSON.stringify(out)}\n`);
  fs.renameSync(tmp, OUT);
  console.log(`wrote ${path.relative(ROOT, OUT)} (${(fs.statSync(OUT).size / 1024).toFixed(0)} KB)`);
}

main().catch((err) => { console.error(err); process.exit(1); });
