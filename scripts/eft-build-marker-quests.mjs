// Builds src/pages/eftShopping/data/markerQuests.json: every mapgenie quest marker whose quest has been
// RENAMED since mapgenie drew it, joined to the quest's current name (Corporate Perks was still
// "Developer's Secrets - Part 1" on Streets, so a search for the quest you actually have found nothing).
//
// Derives, never fetches: `npm run eft:markers` and `npm run eft:quests` own the inputs. Re-run after either.
//
//   node scripts/eft-build-marker-quests.mjs           build + write + summary
//   node scripts/eft-build-marker-quests.mjs --audit   print every join and every unmatched name, write nothing

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildMarkerQuests } from '../src/pages/eftShopping/eftMarkerQuests.js';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EFT = path.join(repo, 'src/pages/eftShopping');
const MARKER_DIR = path.join(EFT, 'map/data/markers');
const OUT = path.join(EFT, 'data/markerQuests.json');
const audit = process.argv.includes('--audit');

const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const index = readJson(path.join(EFT, 'data/questIndex.json'));
const detail = readJson(path.join(EFT, 'data/questDetail.json'));
const quests = Array.isArray(index) ? index : Object.values(index.quests || {});
const maps = {};
for (const f of fs.readdirSync(MARKER_DIR).filter((x) => x.endsWith('.json')).sort()) {
  maps[f.slice(0, -5)] = readJson(path.join(MARKER_DIR, f));
}

const { maps: joined, unmatched } = buildMarkerQuests(maps, quests, detail.quests || detail);
const markers = Object.values(joined).reduce((n, rows) => n + Object.keys(rows).length, 0);

if (audit) {
  for (const [slug, rows] of Object.entries(joined)) {
    for (const [id, r] of Object.entries(rows)) {
      console.log(`${slug} ${id}  "${r.was}" -> ${r.quests.map((q) => `${q.quest} (${q.via})`).join(' + ')}`);
    }
  }
  console.log('\nunmatched (still searchable under the old name):');
  for (const u of unmatched) console.log(`  ${u.map} ${u.id}  "${u.was}"`);
} else {
  fs.writeFileSync(OUT, `${JSON.stringify({ generatedAt: new Date().toISOString(), maps: joined }, null, 1)}\n`);
  console.log(`wrote ${path.relative(repo, OUT)}: ${markers} renamed-quest markers joined, ${unmatched.length} old names unmatched`);
}
