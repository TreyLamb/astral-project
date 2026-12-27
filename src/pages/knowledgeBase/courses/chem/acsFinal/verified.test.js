// Every real ACS guide question in the bank has a page-checked record, and its key matches the guide's
// (ACS-FOUNDATION-PLAN.md section 6). A new real question cannot be added without checking it against the page.
import { describe, it, expect } from 'vitest';
import { TOPICS } from './index.js';
import records from './verified.js';

describe('ACS guide questions are checked against the page', () => {
  const items = TOPICS.flatMap((t) => t.items.map((it) => [`${t.id}/${it.ref}`, t, it]));

  it('every real question has a record, and every record is a real question', () => {
    expect(items.map(([k]) => k).filter((k) => !records[k]), 'real questions with no page check').toEqual([]);
    expect(Object.keys(records).filter((k) => !items.some(([key]) => key === k)), 'records with no question').toEqual([]);
  });

  it('every record names its pages and a status, and its key letter is ours', () => {
    for (const [k, t, it] of items) {
      const r = records[k];
      expect(r.chapter, k).toBe(t.acs);
      expect(r.questionPage, k).toBeGreaterThan(0);
      expect(r.keyPage, k).toBeGreaterThanOrEqual(r.questionPage);
      expect(['matches', 'fixed', 'accepted'], k).toContain(r.status);
      expect(r.guideAnswer, `${k}: guide key ${r.guideAnswer}, ours ${it.answer}`).toBe(it.answer);
      if (r.status === 'fixed') expect(String(r.fix ?? ''), k).toMatch(/^\d{4}-\d{2}-\d{2}/);
      if (r.status === 'accepted') expect(String(r.difference ?? '').length, k).toBeGreaterThan(10);
    }
  });
});
