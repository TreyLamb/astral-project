// "Every course has a different version of the test" must not come back (Trey, 2026-12-14;
// courses/biol1610/PROJECT.md section E). Any screen that shows a question's answer choices
// (it reads correctIndex) has to be the shared runner in quiz/. The runners built before it are listed
// below until each is moved onto it; delete a line when its runner is migrated.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PAGES = fileURLToPath(new URL('..', import.meta.url));
const AREAS = ['theknowledgebase', 'afrotc', 'shared', 'lang', 'dlab'];
const KNOWN_OLD_RUNNERS = [
  'theknowledgebase/afoqt/views/DiagnosticRunner.jsx',
  'theknowledgebase/afoqt/views/DrillRunner.jsx',
  'theknowledgebase/afoqt/views/ExamRunner.jsx',
  'theknowledgebase/courses/chem/views/ChemDrillRunner.jsx',
  'theknowledgebase/courses/chem/views/ChemQuickReview.jsx',
];

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) { if (ent.name !== 'node_modules') walk(p, out); }
    else if (/\.(jsx|html)$/.test(ent.name)) out.push(p);
  }
  return out;
}
const rel = (f) => path.relative(PAGES, f).split(path.sep).join('/');
const surfaces = AREAS.flatMap((a) => walk(path.join(PAGES, a)))
  .filter((f) => /correctIndex/.test(fs.readFileSync(f, 'utf8')))
  .map(rel);

describe('one quiz runner', () => {
  it('no new quiz screen is built outside the shared runner', () => {
    const outside = surfaces.filter((f) => !f.startsWith('theknowledgebase/quiz/') && !KNOWN_OLD_RUNNERS.includes(f));
    expect(outside).toEqual([]);
  });

  it('the list of old runners only shrinks (remove a runner once it is migrated)', () => {
    expect(KNOWN_OLD_RUNNERS.filter((f) => !surfaces.includes(f))).toEqual([]);
  });

  it('Biology 1610 quizzes run on the shared runner', () => {
    const src = fs.readFileSync(path.join(PAGES, 'theknowledgebase/courses/biol1610/Biol1610Quiz.jsx'), 'utf8');
    expect(src).toMatch(/from '\.\.\/\.\.\/quiz\/QuizRunner'/);
  });
});
