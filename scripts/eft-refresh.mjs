// Refreshes every EFT snapshot that can refresh without a person, then runs the audit.
//
//   node scripts/eft-refresh.mjs                  (or: npm run eft:refresh)
//   node scripts/eft-refresh.mjs --only=hideout,barters
//
// Each step runs on its own. A step that fails, or throws its own "refusing to overwrite"
// guard, gets its files put back exactly as they were, so one broken upstream never costs
// the others their refresh and never ships a half-written file. The outcome of every step
// goes into data/dataStatus.json. The exit code is 0 unless every step failed.
//
// Map markers are not here: mapgenie answers scripts with a bot check, and Trey reviews
// marker changes before they replace a map (map/CLAUDE.md). The audit reports their age.

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { DATA, updateStatus } from './eft-status.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));

export const STEPS = [
  { category: 'hideout', script: 'eft-fetch-hideout.mjs', files: ['hideoutSnapshot.json'] },
  { category: 'barters', script: 'eft-fetch-barters.mjs', files: ['barterSnapshot.json'] },
  { category: 'items', script: 'eft-fetch-item-names.mjs', files: ['itemNames.json'] },
  { category: 'gear', script: 'eft-fetch-gear-catalog.mjs', files: ['gearCatalog.json'] },
  { category: 'prices', script: 'eft-fetch-prices.mjs', files: ['prices/pve.json', 'prices/regular.json'] },
  { category: 'quests', script: 'eft-fetch-quests.mjs', files: ['questIndex.json', 'questDetail.json'] },
  { category: 'questTree', script: 'eft-build-quest-tree.mjs', files: ['questTree.json'] },
  { category: 'ammo', script: 'eft-fetch-ammo.mjs', files: ['ammoSnapshot.json'] },
  { category: 'space', script: 'eft-fetch-space.mjs', files: ['spaceSnapshot.json'] },
  { category: 'gameSpots', script: 'eft-build-game-spots.mjs', files: ['gameSpots.json'] },
  { category: 'gameSpots', script: 'eft-build-quest-maps.mjs', files: ['questMaps.json'] },
];

const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',');
const steps = STEPS.filter((s) => !only || only.includes(s.category));
const runs = {};

for (const step of steps) {
  const files = step.files.map((f) => path.join(DATA, f));
  const before = files.map((f) => (fs.existsSync(f) ? fs.readFileSync(f) : null));
  const started = Date.now();
  console.log(`\n=== ${step.category}: ${step.script} ${(step.args || []).join(' ')}`);
  const res = spawnSync(process.execPath, [path.join(HERE, step.script), ...(step.args || [])], {
    stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8', timeout: 15 * 60 * 1000,
  });
  process.stdout.write(res.stdout || '');
  process.stderr.write(res.stderr || '');
  const ok = res.status === 0;
  if (!ok) files.forEach((f, i) => (before[i] ? fs.writeFileSync(f, before[i]) : fs.rmSync(f, { force: true })));
  const changed = ok && files.some((f, i) => !before[i] || !before[i].equals(fs.readFileSync(f)));
  const error = ok ? null : ((res.stderr || '').trim().split('\n').filter(Boolean).pop() || `exit ${res.status}`).slice(0, 300);
  const prev = runs[step.category];
  runs[step.category] = {
    at: new Date().toISOString(),
    ok: prev ? prev.ok && ok : ok,
    changed: (prev?.changed || false) || changed,
    seconds: Math.round((Date.now() - started) / 1000) + (prev?.seconds || 0),
    error: prev?.error || error,
  };
  console.log(`--- ${step.category}: ${ok ? (changed ? 'updated' : 'unchanged') : `FAILED, files restored (${error})`}`);
}

updateStatus((status) => {
  for (const [key, run] of Object.entries(runs)) status.categories[key] = { ...(status.categories[key] || {}), lastRun: run };
  status.lastRefreshAt = new Date().toISOString();
});

const failed = Object.entries(runs).filter(([, r]) => !r.ok).map(([k]) => k);
console.log(`\nrefresh done: ${Object.keys(runs).length - failed.length} ok, ${failed.length} failed${failed.length ? ` (${failed.join(', ')})` : ''}`);
if (failed.length === Object.keys(runs).length) process.exit(1);
