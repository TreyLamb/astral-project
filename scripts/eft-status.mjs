// Writes src/pages/eftShopping/data/dataStatus.json: when each kind of EFT data was built,
// from which source, how its last automatic refresh went, the newest detected patch, and the
// accuracy audit's findings. Offline and quick; every eft:* fetch script chains into it, so
// the Settings page and the top-bar dot always describe the files actually committed.
//
//   node scripts/eft-status.mjs                     (or: npm run eft:status)
//
// Other scripts merge their part in with updateStatus() instead of writing the file whole.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DATA_CATEGORIES, builtAt } from '../src/pages/eftShopping/eftDataStatus.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const DATA = path.join(HERE, '..', 'src', 'pages', 'eftShopping', 'data');
export const STATUS = path.join(DATA, 'dataStatus.json');
export const WATCH = path.join(DATA, 'patchWatch.json');

const readJson = (file) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null);

/** Merge `patch(status)` into dataStatus.json and recompute every category's build time. */
export function updateStatus(patch = () => {}) {
  const status = readJson(STATUS) || { categories: {} };
  patch(status);
  for (const c of DATA_CATEGORIES) {
    const rec = status.categories[c.key] || {};
    const files = c.files.map((f) => readJson(path.join(DATA, f)));
    const times = files.map(builtAt).filter(Boolean);
    rec.generatedAt = times.length ? new Date(Math.min(...times)).toISOString() : null;
    rec.source = files.map((f) => f?.source).filter(Boolean)[0] || rec.source || null;
    status.categories[c.key] = rec;
  }
  const hideout = readJson(path.join(DATA, 'hideoutSnapshot.json'));
  status.errata = (hideout?.errata || []).map(({ id, note, found, changed }) => ({ id, note, found, changed }));
  const watch = readJson(WATCH);
  if (watch?.lastPatch) status.lastPatch = watch.lastPatch;
  fs.writeFileSync(STATUS, `${JSON.stringify(status, null, 1)}\n`);
  return status;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const s = updateStatus();
  for (const c of DATA_CATEGORIES) console.log(`${c.key.padEnd(11)} ${s.categories[c.key].generatedAt || '-'}  ${s.categories[c.key].source || ''}`);
}
