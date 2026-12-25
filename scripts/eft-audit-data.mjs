// Accuracy audit of the committed EFT data. Offline: every check compares two committed
// snapshots that came from independent sources (eftAudit.js says which), plus each
// category's age against the latest patch. Findings go into data/dataStatus.json (shown on
// /EFTsh/settings) and, inside GitHub Actions, into the run summary.
//
//   node scripts/eft-audit-data.mjs          (or: npm run eft:audit)

import fs from 'node:fs';
import path from 'node:path';
import { DATA, updateStatus } from './eft-status.mjs';
import {
  auditFreshness, auditBarters, auditQuestItems, auditItemNames, auditHideoutSource,
} from '../src/pages/eftShopping/eftAudit.js';

const read = (f) => JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8'));

const status = updateStatus();
const hideout = read('hideoutSnapshot.json');
const barters = read('barterSnapshot.json');
const index = read('questIndex.json');
const findings = [
  ...auditHideoutSource(hideout),
  ...auditFreshness(status),
  ...auditBarters(barters, read('prices/regular.json')),
  ...auditQuestItems(read('questTree.json'), index, 'pve'),
  ...auditItemNames({ hideout, barters, index, itemNames: read('itemNames.json') }),
];

updateStatus((s) => { s.audit = { at: new Date().toISOString(), findings }; });

const mark = { ok: '  ok ', warn: ' WARN', error: 'ERROR' };
const lines = findings.map((f) => `${mark[f.level]}  ${f.message}${(f.samples || []).map((x) => `\n         - ${x}`).join('')}`);
console.log(lines.join('\n'));
const counts = ['error', 'warn'].map((l) => `${findings.filter((f) => f.level === l).length} ${l}`).join(', ');
console.log(`\naudit: ${counts}`);
if (process.env.GITHUB_STEP_SUMMARY) {
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## EFT data audit (${counts})\n\n${findings.map((f) => `- **${f.level}** ${f.message}${(f.samples || []).map((x) => `\n  - ${x}`).join('')}`).join('\n')}\n`);
}
