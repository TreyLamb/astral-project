// Measures how far the CHEM 1210 ACS-final generators drift from the real guide questions.
// A smoke alarm, not proof: see src/pages/theknowledgebase/courses/chem/acsFinal/ACS-FOUNDATION-PLAN.md.
//   node scripts/chemAcsFrameAudit.mjs [--samples=300] [--min=0.6] [--out=<file>]
// Each generated stem is compared with the real items of its own generator after blanking substances,
// numbers and extreme words; the score is the Dice overlap of what is left (0 = nothing shared, 1 = same).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { TOPICS, OFF_FRAME } from '../src/pages/theknowledgebase/courses/chem/acsFinal/index.js';
import { makeHelpers } from '../src/pages/theknowledgebase/courses/chem/engine/generator.js';
import { mulberry32 } from '../src/pages/theknowledgebase/engine/rng.js';
import { frameWords, frameScore } from '../src/pages/theknowledgebase/courses/chem/acsFinal/frame.js';

const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d;
const SAMPLES = Number(arg('samples', 300));
const MIN = Number(arg('min', 0.6));
const OUT = arg('out', path.join(os.tmpdir(), 'chem-acs-frame-audit.txt'));


const line = (s) => s.replace(/\n/g, ' / ').slice(0, 220);
const rows = [];
for (const t of TOPICS) for (const s of t.styles) {
  if (OFF_FRAME.has(`${t.id}/${s.id}`)) continue;
  const items = t.items.filter((it) => (it.style ?? t.styles[0].id) === s.id);
  const frames = items.map((it) => frameWords(it.stem));
  const seen = new Map();
  for (let seed = 1; seed <= SAMPLES; seed++) {
    let g;
    try { g = s.gen(makeHelpers(mulberry32(seed), seed), null); } catch { continue; }
    if (!g || seen.has(g.stem)) continue;
    const scores = frames.map((f) => frameScore(frameWords(g.stem), f));
    const best = Math.max(...scores);
    seen.set(g.stem, { best, near: items[scores.indexOf(best)].ref });
  }
  const all = [...seen.entries()];
  rows.push({
    id: `${t.id}/${s.id}`, items, n: all.length,
    pass: all.filter(([, v]) => v.best >= MIN).sort((a, b) => a[1].best - b[1].best),
    fail: all.filter(([, v]) => v.best < MIN).sort((a, b) => b[1].best - a[1].best),
  });
}

let out = `CHEM 1210 ACS frame audit: ${SAMPLES} draws per generator, cutoff ${MIN}\n`;
for (const r of rows) {
  out += `\n== ${r.id}  distinct ${r.n}, close to a guide question ${r.pass.length}\n`;
  for (const it of r.items) out += `  GUIDE ${it.ref}: ${line(it.stem)}\n`;
  for (const [stem, v] of r.pass.slice(0, 2)) out += `  CLOSE ${v.best.toFixed(2)} ~${v.near}: ${line(stem)}\n`;
  for (const [stem, v] of r.fail.slice(0, 2)) out += `  FAR   ${v.best.toFixed(2)} ~${v.near}: ${line(stem)}\n`;
}
fs.writeFileSync(OUT, out);

const distinct = rows.reduce((a, r) => a + r.n, 0);
const close = rows.reduce((a, r) => a + r.pass.length, 0);
console.log(`topics ${TOPICS.length}, real guide questions ${TOPICS.reduce((a, t) => a + t.items.length, 0)}, generators in use ${rows.length} (switched off ${OFF_FRAME.size})`);
console.log(`distinct generated questions ${distinct}; close to a guide question ${close}; not close ${distinct - close} (${Math.round((100 * (distinct - close)) / distinct)}%)`);
console.log(`generators with nothing close: ${rows.filter((r) => !r.pass.length).map((r) => r.id).join(', ')}`);
console.log(`full listing: ${OUT}`);
