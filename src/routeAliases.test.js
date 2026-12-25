import { describe, it, expect } from 'vitest';
import { canonicalPathFor, RENAMED_PATHS, RENAMED_SEGMENTS, CANONICAL_SEGMENTS } from './routeAliases';
import { SITE_LINKS } from './siteLinks';

describe('renamed pages keep their old addresses working', () => {
  it.each([
    ['/python-game/trials', '/code-trials/trials'],
    ['/planning-tool', '/planning-sheet'],
    ['/POGO-ACCS/megas', '/POGO-RAIDS/megas'],
    ['/pogo-accs', '/POGO-RAIDS'],
    ['/lexicon', '/VV/lexicon'],
  ])('%s -> %s', (from, to) => expect(canonicalPathFor(from)).toBe(to));

  it('maps every renamed path and segment to a page that exists', () => {
    const tos = new Set(SITE_LINKS.map((l) => l.to));
    Object.values(RENAMED_PATHS).forEach((to) => expect(tos.has(to), to).toBe(true));
    const canon = new Set(CANONICAL_SEGMENTS.map((s) => s.toLowerCase()));
    Object.values(RENAMED_SEGMENTS).forEach((seg) => expect(canon.has(seg), seg).toBe(true));
  });

  it('every nav entry is already canonical', () => {
    SITE_LINKS.filter((l) => !l.ext).forEach((l) => expect(canonicalPathFor(l.to), l.to).toBeNull());
  });
});
