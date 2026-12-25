import { describe, it, expect } from 'vitest';
import { normalizeHistory, saleEpisodes, summarize, stockUp, MIN_SAMPLES } from './priceStats.js';

// A weekly sample of one product with the store's regular price: on sale in weeks 3, 9 and 15.
const weekly = Array.from({ length: 18 }, (_, w) => {
  const date = new Date(Date.UTC(2026, 0, 1 + w * 7)).toISOString().slice(0, 10);
  const sale = w === 3 || w === 9 || w === 15;
  return { date, price: sale ? (w === 15 ? 20 : 22) : 28, regularPrice: 28 };
});

describe('normalizeHistory', () => {
  it('keeps the last sample per day, drops junk, sorts oldest first', () => {
    const h = normalizeHistory([
      { date: '2026-02-02', price: 5 },
      { date: '2026-02-01', price: 4 },
      { date: '2026-02-02', price: 6 },
      { date: null, price: 1 },
      { date: '2026-02-03', price: NaN },
    ]);
    expect(h.map((o) => [o.date, o.price])).toEqual([['2026-02-01', 4], ['2026-02-02', 6]]);
  });
});

describe('saleEpisodes', () => {
  it("uses the store's regular price when it is given", () => {
    const eps = saleEpisodes(normalizeHistory(weekly), 28);
    expect(eps).toHaveLength(3);
    expect(eps[2]).toMatchObject({ low: 20 });
    expect(eps[2].depth).toBeCloseTo(1 - 20 / 28, 6);
  });
  it('infers a sale from the history when there is no regular price', () => {
    const h = normalizeHistory([10, 10, 8.5, 8.5, 10, 10].map((price, i) => ({ date: `2026-03-0${i + 1}`, price })));
    expect(saleEpisodes(h, 10)).toEqual([{ start: '2026-03-03', end: '2026-03-04', low: 8.5, depth: expect.closeTo(0.15, 6) }]);
  });
});

describe('summarize', () => {
  it('answers lowest ever, sale frequency, depth and the next likely sale', () => {
    const s = summarize(weekly);
    expect(s.lowest).toEqual({ price: 20, date: weekly[15].date });
    expect(s.sales.count).toBe(3);
    expect(s.sales.typicalGapDays).toBe(42);
    expect(s.sales.nextLikely).toBe(new Date(Date.UTC(2026, 0, 1 + 21 * 7)).toISOString().slice(0, 10));
    expect(s.onSaleNow).toBe(false);
    expect(s.verdict).toBe('high');
  });
  it('calls the lowest price ever "lowest" and refuses a verdict on too little data', () => {
    const atLow = [...weekly, { date: '2026-05-10', price: 19.9, regularPrice: 28 }];
    expect(summarize(atLow).verdict).toBe('lowest');
    expect(summarize(atLow).onSaleNow).toBe(true);
    expect(summarize(weekly.slice(0, MIN_SAMPLES - 1)).verdict).toBe('not-enough-data');
    expect(summarize([]).verdict).toBe('no-data');
  });
});

describe('stockUp', () => {
  it('covers you to the next sale, capped by shelf life, minus what you have', () => {
    expect(stockUp({ usePerWeek: 1, daysToNextSale: 42 })).toBe(6);
    expect(stockUp({ usePerWeek: 1, daysToNextSale: 42, shelfLifeDays: 14 })).toBe(2);
    expect(stockUp({ usePerWeek: 1, daysToNextSale: 42, onHand: 4 })).toBe(2);
    expect(stockUp({ usePerWeek: 0, daysToNextSale: 42 })).toBe(0);
  });
});
