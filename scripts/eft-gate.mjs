// The gate before the EFT data refresh commits: the EFT tests and a full build.
//
//   node scripts/eft-gate.mjs
//
// If the fresh pull fails it, the new price files are put back to the committed ones and the
// gate runs again. Prices are the one upstream that goes bad on its own (a stale flea scan once
// left 34% of the craft graph priced), and before this one bad price day held back every other
// category with it, new craft recipes included (2026-12-26). Whatever is committed has always
// passed the full gate. Exit 1 only when even the committed prices fail.

import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { updateStatus } from './eft-status.mjs';

const run = (cmd) => spawnSync(cmd, { shell: true, stdio: 'inherit' }).status === 0;
const gate = () => run('npx vitest run src/pages/eftShopping') && run('npm run build');

if (gate()) process.exit(0);

// Importing STEPS from eft-refresh.mjs would run the refresh, so the two files are named here.
const priceFiles = ['prices/pve.json', 'prices/regular.json'].map((f) => `src/pages/eftShopping/data/${f}`);
if (!run(`git diff --quiet HEAD -- ${priceFiles.join(' ')}`)) {
  console.log('\n=== gate failed with the new prices: retrying with the committed prices');
  run(`git checkout HEAD -- ${priceFiles.join(' ')}`);
  updateStatus((status) => {
    const rec = status.categories.prices || {};
    rec.lastRun = { ...(rec.lastRun || {}), ok: false, changed: false, error: 'held back: the EFT tests failed with this pull' };
    status.categories.prices = rec;
  });
  if (gate()) {
    if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, 'held=prices\n');
    console.log('\n=== gate passed with the committed prices; the new prices are held back');
    process.exit(0);
  }
}
process.exit(1);
