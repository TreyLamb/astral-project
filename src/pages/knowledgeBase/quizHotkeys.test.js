// House quiz rules (TKB CLAUDE.md): no hotkey ever fires on a Ctrl/Cmd/Alt chord, and no screen tells you to press a
// letter to answer. Ctrl+C answered questions twice (AFOQT Drill 2026-11-02, AFOQT Diagnostic until 2026-12-14) because
// each runner wrote its own key handler. This scans every quiz, drill and card tool so a new one cannot skip the guard.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const PAGES = path.resolve(__dirname, '..');
const AREAS = ['knowledgeBase', 'afrotc', '../shared', 'vocabVault', 'dlab'];

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) { if (ent.name !== 'node_modules') walk(p, out); }
    else if (/\.(jsx?|html)$/.test(ent.name) && !/\.test\.js$/.test(ent.name)) out.push(p);
  }
  return out;
}

const files = AREAS.flatMap((a) => walk(path.join(PAGES, a)));
const rel = (f) => path.relative(PAGES, f).split(path.sep).join('/');

describe('quiz hotkeys', () => {
  it('every global keydown listener in a quiz area ignores Ctrl, Cmd and Alt chords', () => {
    const missing = files.filter((f) => {
      const src = fs.readFileSync(f, 'utf8');
      if (!/addEventListener\(\s*['"]keydown['"]/.test(src)) return false;
      return !(src.includes('ctrlKey') && src.includes('metaKey') && src.includes('altKey'));
    }).map(rel);
    expect(missing).toEqual([]);
  });

  it('no screen tells you to press a letter to answer', () => {
    const offenders = files.filter((f) => /Press \{LETTERS/.test(fs.readFileSync(f, 'utf8'))).map(rel);
    expect(offenders).toEqual([]);
  });
});
