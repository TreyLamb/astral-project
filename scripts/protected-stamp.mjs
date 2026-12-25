// Records a fingerprint of the protected game-file folders (root CLAUDE.md, "Protected"). The test
// src/pages/shared/protectedPaths.test.js fails when the fingerprint no longer matches. Run this only after Trey says yes
// to a change in one of these paths.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const PROTECTED = ['pokemonOg', 'src/pages/pokeredPage', 'public/pokered', 'tools/extract-pokered.cjs'];
export const MANIFEST = path.join(ROOT, 'src/pages/shared/protectedPaths.json');

// Tracked files only (from git), read from disk, so a local build output that git ignores never trips the test. CRLF is
// read as LF so a Windows checkout gives the same fingerprint as the cloud.
export function fingerprint(target) {
  const files = execFileSync('git', ['ls-files', '-z', '--', target], { cwd: ROOT, maxBuffer: 1 << 26 })
    .toString().split('\0').filter(Boolean).sort();
  const hash = createHash('sha256');
  for (const f of files) {
    const abs = path.join(ROOT, f);
    hash.update(f).update('\0').update(fs.existsSync(abs) ? fs.readFileSync(abs, 'latin1').replaceAll('\r\n', '\n') : 'MISSING', 'latin1').update('\0');
  }
  return { files: files.length, sha256: hash.digest('hex') };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = Object.fromEntries(PROTECTED.map((p) => [p, fingerprint(p)]));
  fs.writeFileSync(MANIFEST, JSON.stringify(out, null, 2) + '\n');
  console.log(out);
}
