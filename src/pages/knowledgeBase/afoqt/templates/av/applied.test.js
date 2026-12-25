import { describe, it, expect } from 'vitest';
import '../index.js';
import { generateInstance, allTemplates } from '../../engine/generator.js';
import { ERROR_LABELS } from '../../engine/errorModes.js';

// The applied Aviation Information families (added 2026-12-20). The fact engine alone left every AI topic at 8-22 recall
// questions; these pin that the applied generators stay varied, report what kind of question they dealt, and only ever
// name a wrong answer with a labelled error mode.
const APPLIED = allTemplates().filter((t) => t.subtest === 'AI' && t.id.startsWith('ai-'));
const SEEDS = 400;

describe('Aviation Information: applied question families', () => {
  it('has at least 48 applied generators', () => {
    expect(APPLIED.length).toBeGreaterThanOrEqual(48);
  });

  it.each(APPLIED.map((t) => t.id))('%s: varied, well formed, every wrong answer named', (id) => {
    const t = APPLIED.find((x) => x.id === id);
    const stems = new Set();
    const variants = new Set();
    for (let seed = 1; seed <= SEEDS; seed++) {
      const q = generateInstance(id, seed * 7919);
      expect(q.choices).toHaveLength(5);
      expect(new Set(q.choices).size).toBe(5);
      expect(q.variant, `${id} reports no variant`).toBeTruthy();
      expect(q.explanation?.length ?? 0).toBeGreaterThan(20);
      for (const e of q.errors ?? []) if (e) expect(ERROR_LABELS[e], `${id}: unlabelled error ${e}`).toBeTruthy();
      stems.add(q.stem);
      variants.add(q.variant);
    }
    expect(stems.size, `${id} distinct stems`).toBeGreaterThanOrEqual(Math.min(t.stemSpace ?? 40, 40));
    expect(variants.size, `${id} distinct kinds`).toBeGreaterThanOrEqual(3);
  });

  it('gives the thin topics several applied generators each', () => {
    const count = (c) => APPLIED.filter((t) => t.concepts.includes(c)).length;
    expect(count('flight-maneuvers')).toBeGreaterThanOrEqual(5);
    expect(count('load-factor')).toBeGreaterThanOrEqual(2);
    expect(count('propeller-effects')).toBeGreaterThanOrEqual(2);
    expect(count('density-altitude')).toBeGreaterThanOrEqual(2);
    expect(count('cruising-altitudes')).toBeGreaterThanOrEqual(2);
    expect(count('right-of-way')).toBeGreaterThanOrEqual(2);
  });
});
