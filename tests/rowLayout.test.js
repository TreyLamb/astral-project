import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// webdesign.md §1d (Trey, 2026-12-17): a list row whose ONLY stretchy column is the first one throws
// every number to the far right of a wide screen and leaves a gap in the middle. The stretchy column
// goes last (or the row gets more columns). This scans every stylesheet for a "row" class built the
// banned way. Phone-width media blocks are exempt: there is no gap at 400px.

const SRC = fileURLToPath(new URL('../src', import.meta.url));

// Allowed on purpose. Say why when you add one.
const ALLOWED = new Set([
  // Value list rows: an item and one short value box, and the list sits in a narrow side column.
  'src/pages/eftShopping/EftShopping.css .eft-vrow',
  // Hideout list rows live inside one section column (.eft-hcol, about a quarter of the screen), so
  // the need number and counter sit right beside the name. This is the layout Trey picked.
  'src/pages/eftShopping/EftShopping.css .eft-hcol .eft-hrow',
]);

const FLEX = /^(\d*\.?\d*fr|minmax\([^,]+,\s*\d*\.?\d*fr\))$/;
const FIXED = /^(\d*\.?\d+(px|rem|em|ch)|auto|max-content|min-content|minmax\([^,]+,\s*\d*\.?\d+(px|rem|em|ch)\))$/;

function tracks(value) {
  const out = [];
  let depth = 0;
  let cur = '';
  for (const ch of value.trim()) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (/\s/.test(ch) && depth === 0) {
      if (cur) out.push(cur);
      cur = '';
    } else cur += ch;
  }
  if (cur) out.push(cur);
  return out;
}

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (!['node_modules', 'AiCompressionAssist'].includes(e.name)) walk(p, out);
    } else if (e.name.endsWith('.css')) out.push(p);
  }
  return out;
}

function offenders() {
  const found = [];
  for (const file of walk(SRC)) {
    const css = fs.readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const rel = path.relative(path.resolve(SRC, '..'), file).replace(/\\/g, '/');
    // Drop phone-width blocks: @media (max-width: N) with N under 900px.
    const desktop = css.replace(/@media[^{]*max-width:\s*(\d+)px[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g,
      (block, w) => (Number(w) < 900 ? '' : block));
    for (const m of desktop.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const cols = m[2].match(/grid-template-columns:\s*([^;]+)/);
      if (!cols) continue;
      const t = tracks(cols[1]);
      if (t.length < 2 || !FLEX.test(t[0]) || !t.slice(1).every((x) => FIXED.test(x))) continue;
      for (const sel of m[1].split(',').map((s) => s.trim())) {
        const last = sel.split(/[\s>+~]+/).pop();
        if (!/row/i.test(last)) continue;
        if (!ALLOWED.has(`${rel} ${sel}`)) found.push(`${rel} ${sel}  { grid-template-columns: ${cols[1].trim()} }`);
      }
    }
  }
  return found;
}

describe('list rows keep their numbers next to their names (webdesign.md §1d)', () => {
  it('no row puts its only stretchy column first', () => {
    expect(offenders()).toEqual([]);
  });

  it('the scan catches the banned shape (so a clean result means something)', () => {
    const t = tracks('minmax(0, 1fr) 58px 118px 196px');
    expect(FLEX.test(t[0]) && t.slice(1).every((x) => FIXED.test(x))).toBe(true);
    const ok = tracks('minmax(260px, 390px) 52px 116px minmax(0, 1fr)');
    expect(FLEX.test(ok[0])).toBe(false);
  });
});
