#!/usr/bin/env node
// Skill-copy test: fails when a universal skill copy is missing or was edited by hand.
// Generated copy of trey-ops/universal/check-universal-skills.mjs: edit it there, never here.
// Run from anywhere: node .claude/check-universal-skills.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const claude = path.dirname(fileURLToPath(import.meta.url));
const hash = (s) => crypto.createHash('sha256').update(s.replace(/\r\n/g, '\n')).digest('hex');
const problems = [];
let skills = {};
try {
  skills = JSON.parse(fs.readFileSync(path.join(claude, 'universal-skills.json'), 'utf8')).skills;
} catch {
  problems.push('.claude/universal-skills.json is missing or broken');
}
for (const [name, files] of Object.entries(skills)) {
  for (const [rel, want] of Object.entries(files)) {
    const p = path.join(claude, 'skills', name, rel);
    if (!fs.existsSync(p)) { problems.push(`missing .claude/skills/${name}/${rel}`); continue; }
    const text = fs.readFileSync(p, 'utf8');
    if (hash(text) !== want) problems.push(`.claude/skills/${name}/${rel} was edited here`);
    if (rel === 'SKILL.md' && !text.includes(`Generated copy of trey-ops/universal/skills/${name}`)) problems.push(`.claude/skills/${name}/SKILL.md lost its stamp`);
  }
}
if (problems.length) {
  for (const p of problems) console.error(`universal skills: ${p}`);
  console.error('Fix: make the change in trey-ops/universal/skills/, then run node <trey-ops>/universal/sync.mjs --repo <this repo>.');
  process.exit(1);
}
console.log(`universal skills ok (${Object.keys(skills).length})`);
