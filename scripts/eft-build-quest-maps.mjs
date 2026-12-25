// npm run eft:questmaps — data/questMaps.json: for every quest, the maps its objectives name and how many spots it
// has on EACH map (mapgenie markers + the game's own quest zones, joined exactly as the map's quest layer joins them).
// The "My quests" list uses it to account for every spot of a quest, not just the ones on the map on screen
// (Needle in a Haystack: 6 spots on 4 maps). Re-run after eft:quests, eft:markers, eft:markerquests or eft:gamespots.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { objectiveMaps } from '../src/pages/eftShopping/map/eftQuestMaps.js';
import { questSpots } from '../src/pages/eftShopping/map/eftQuestLayer.js';
import { withGameSpots } from '../src/pages/eftShopping/map/eftGameSpots.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EFT = path.join(ROOT, 'src/pages/eftShopping');
const read = (p) => JSON.parse(fs.readFileSync(path.join(EFT, p), 'utf8'));
const detail = read('data/questDetail.json').quests;
const index = read('data/questIndex.json').quests;
const gameSpots = read('data/gameSpots.json').maps;
const markerQuests = read('data/markerQuests.json').maps;
const config = read('map/data/mapConfig.json').maps;

const quests = {};
const row = (id) => (quests[id] ||= { objectives: {}, spots: {} });

for (const q of index) {
  const byMap = objectiveMaps(detail[q.id]?.objectives);
  if (Object.keys(byMap).length) row(q.id).objectives = byMap;
}

let spotTotal = 0;
for (const m of config) {
  const file = path.join(EFT, `map/data/markers/${m.key}.json`);
  if (!fs.existsSync(file)) continue;
  const rec = withGameSpots(JSON.parse(fs.readFileSync(file, 'utf8')), gameSpots[m.key]);
  const renames = new Map(Object.entries(markerQuests[m.key] || {}).map(([id, r]) => [Number(id), r]));
  for (const [id, markers] of questSpots(rec.markers, index, renames)) {
    row(id).spots[m.key] = markers.length;
    spotTotal += markers.length;
  }
}

const multi = Object.values(quests).filter((r) => Object.keys(r.spots).length > 1).length;
const out = path.join(EFT, 'data/questMaps.json');
fs.writeFileSync(out, JSON.stringify({
  generatedAt: new Date().toISOString(),
  source: 'questDetail.json objectives (Fandom wiki); spots from the committed map markers + gameSpots.json',
  quests,
}));
console.log(`${Object.keys(quests).length} quests; ${spotTotal} spots; ${multi} quests have spots on more than one map.`
  + ` ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
