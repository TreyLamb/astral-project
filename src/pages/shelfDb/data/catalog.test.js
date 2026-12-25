import { describe, it, expect } from 'vitest';
import items from './items.json';
import stores from './stores.json';
import { parseSize, convert, dimensionOf } from '../engine/units.js';

describe('items.json', () => {
  const cats = new Set(items.categories.map((c) => c.id));
  it('has unique ids, real categories and a known compare unit on every item', () => {
    const ids = items.items.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const it of items.items) {
      expect(cats.has(it.category), it.id).toBe(true);
      expect(items._compareUnits, it.id).toContain(it.compareUnit);
      expect(it.match.length, it.id).toBeGreaterThan(0);
    }
  });
  it('every typical size converts to its compare unit, except roll counts, which need the label', () => {
    for (const it of items.items) {
      for (const size of it.typicalSizes) {
        if (/rolls?$/.test(size)) continue;
        const p = parseSize(size, dimensionOf(it.compareUnit));
        expect(p && convert(p.qty, p.unit, it.compareUnit), `${it.id}: ${size}`).toBeTruthy();
      }
    }
  });
  it('never carries a price: prices are dated, sourced observations', () => {
    expect(JSON.stringify(items)).not.toMatch(/"price"|\$\d/);
  });
});

describe('stores.json', () => {
  it('has unique ids, and an address only where it was verified', () => {
    const ids = stores.stores.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of stores.stores) {
      if (s.address) expect(s.verified, s.id).toBe(true);
    }
  });
});
