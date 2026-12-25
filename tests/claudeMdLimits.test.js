// Keeps the instruction files small. Trey (2026-12-02): the root CLAUDE.md had grown to 1,457 lines (about 29,000 tokens
// loaded into every session) and rules were being missed. A rule goes in the file that owns its topic; the story behind it
// goes in a LESSONS.md next to it. See the table in the root CLAUDE.md.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const ROOT = path.resolve(__dirname, '..');
const lines = (p) => fs.readFileSync(p, 'utf8').replace(/\n$/, '').split('\n').length;

// Hard limits: these load in every session.
const HARD = { 'CLAUDE.md': 100, 'PREFERENCES.md': 40 };

// Folder files load only when work touches that folder. Default limit 150. The files listed below were over it when the
// split happened (2026-12-02): they may not grow, and each cap should be LOWERED as its backstories move to LESSONS.md.
const DEFAULT_AREA_LIMIT = 150;
const GRANDFATHERED = {
  'src/pages/eftShopping/map/CLAUDE.md': 160,
};

// Trey (2026-12-25): no CLAUDE.md or SKILL.md anywhere may pass 200 lines. One that reaches it means stopping to talk
// about how to re-organize it: never trim it silently and never raise this number.
const ABSOLUTE = 200;

function instructionFiles(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'dist', '.git', 'worktrees'].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) instructionFiles(p, out);
    else if (e.name === 'CLAUDE.md' || e.name === 'SKILL.md') out.push(p);
  }
  return out;
}

function areaFiles(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'dist', '.git', '.claude', 'worktrees'].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) areaFiles(p, out);
    else if (e.name === 'CLAUDE.md' && dir !== ROOT) out.push(p);
  }
  return out;
}

describe('instruction file sizes', () => {
  for (const [file, max] of Object.entries(HARD)) {
    it(`${file} is at most ${max} lines`, () => {
      expect(lines(path.join(ROOT, file))).toBeLessThanOrEqual(max);
    });
  }

  it('every folder CLAUDE.md stays under its limit', () => {
    const over = [];
    for (const p of areaFiles(path.join(ROOT, 'src'))) {
      const rel = path.relative(ROOT, p).split(path.sep).join('/');
      const max = GRANDFATHERED[rel] ?? DEFAULT_AREA_LIMIT;
      const n = lines(p);
      if (n > max) over.push(`${rel}: ${n} lines, limit ${max}. Move the backstory into a LESSONS.md beside it.`);
    }
    expect(over).toEqual([]);
  });

  it(`no CLAUDE.md or SKILL.md passes ${ABSOLUTE} lines`, () => {
    const over = instructionFiles(ROOT)
      .map((p) => [path.relative(ROOT, p).split(path.sep).join('/'), lines(p)])
      .filter(([, n]) => n > ABSOLUTE)
      .map(([rel, n]) => `${rel}: ${n} lines. Stop and talk to Trey about re-organizing it.`);
    expect(over).toEqual([]);
  });

  it('the global CLAUDE.md is at most 60 lines (checked only where it exists)', () => {
    const g = path.join(os.homedir(), '.claude', 'CLAUDE.md');
    if (!fs.existsSync(g)) return;
    expect(lines(g)).toBeLessThanOrEqual(60);
  });
});
