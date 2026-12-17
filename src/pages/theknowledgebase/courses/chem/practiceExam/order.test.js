import { describe, it, expect } from 'vitest';
import { buildPracticeExam } from './index.js';

const baseOf = (q) => q.templateId.replace(/-[abc]$/, '');
const letterOf = (q) => q.templateId.slice(-1);

describe('practice exam order', () => {
  it('keeps each style\'s a/b/c triple together, in order, for every seed tested', () => {
    for (const seed of [1, 12345, 99991]) {
      const qs = buildPracticeExam({ seed });
      expect(qs.length % 3).toBe(0);
      for (let i = 0; i < qs.length; i += 3) {
        const group = qs.slice(i, i + 3);
        expect(new Set(group.map(baseOf)).size).toBe(1);
        expect(group.map(letterOf)).toEqual(['a', 'b', 'c']);
      }
    }
  });

  it('still randomizes the order of styles between seeds', () => {
    const firstStyle = (seed) => baseOf(buildPracticeExam({ seed })[0]);
    const firsts = new Set([1, 2, 3, 4, 5, 6, 7, 8].map(firstStyle));
    expect(firsts.size).toBeGreaterThan(1);
  });
});
