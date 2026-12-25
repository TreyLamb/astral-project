// Trey (2026-12-22): "Dont touch the files/folders of pokemonOG pokered etc. they are a game file they cant be messed with."
import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { PROTECTED, MANIFEST, fingerprint } from '../../../scripts/protected-stamp.mjs';

let hasGit = true;
try { execFileSync('git', ['rev-parse', '--git-dir'], { stdio: 'ignore' }); } catch { hasGit = false; }

describe.skipIf(!hasGit)('protected game files are unchanged', () => {
  const recorded = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
  for (const p of PROTECTED) {
    it(p, () => {
      expect(fingerprint(p), `${p} changed. Undo it, or after Trey's yes run npm run protected:stamp`).toEqual(recorded[p]);
    });
  }
});
