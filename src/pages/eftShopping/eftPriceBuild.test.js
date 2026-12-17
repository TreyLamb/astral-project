import { describe, it, expect } from 'vitest';
import { buildPriceSnapshot, deriveFx, medianSampleEpoch } from './eftPriceBuild';

const USD = '5696686a4bdc2da3298b456a';
const overview = {
  items: [
    { tarkovId: 'bolts', latestPriceSample: { robustAvgPrice: 42872.4, minPrice: 40000, listingCount: 9, sampleTimeEpoch: 1000 }, handbook: [{ name: 'Barter items' }], traderPrices: [] },
    { tarkovId: 'gun', latestPriceSample: { robustAvgPrice: 900000, minPrice: 1 }, handbook: [{ name: 'Weapons' }], traderPrices: [{ nickname: 'Peacekeeper', loyalties: [{ level: 2, price_rub: 500 }, { level: 4, price_rub: 700 }] }] },
    { tarkovId: 'nosample', handbook: [], traderPrices: [] },
    // Real shape, 2026-12-16: the latest pass saw no offers, the one before it saw 16.
    { tarkovId: 'herring', latestPriceSample: { robustAvgPrice: null, minPrice: null, listingCount: 0, sampleTimeEpoch: 1000 },
      lastValid30dPriceSample: { robustAvgPrice: 80079.8, minPrice: 47777, listingCount: 16, sampleTimeEpoch: 900 }, handbook: [], traderPrices: [] },
  ],
};
const assort = {
  lastScannedEpoch: 2000,
  data: [
    { items: [{ _tpl: 'bolts', upd: { StackObjectsCount: 1 } }], user: { id: 't1' }, requirements: [{ _tpl: USD, count: 2 }], requirementsCost: 340, loyaltyLevel: 2, unlimitedCount: true },
  ],
};

describe('buildPriceSnapshot', () => {
  const snap = buildPriceSnapshot({ mode: 'pve', overview, assort, traderName: new Map([['t1', 'Peacekeeper']]) });

  it('derives FX from the offers and stamps the upstream scan times', () => {
    expect(snap.fx.USD).toBe(170);
    expect(snap.scannedAt).toEqual({ flea: 1000, traders: 2000 });
  });

  describe('medianSampleEpoch', () => {
    const sample = (e) => ({ latestPriceSample: { sampleTimeEpoch: e } });

    it('ignores a dead item that has not sold in months', () => {
      // Real shape of a PVE pull: a live scan, with one item last seen long ago.
      const items = [sample(1), sample(1000), sample(1010), sample(1020), sample(1030)];
      expect(medianSampleEpoch(items)).toBe(1010);
    });

    it('does not depend on which item happens to come first', () => {
      const items = [sample(1000), sample(1010), sample(1020)];
      expect(medianSampleEpoch([...items].reverse())).toBe(medianSampleEpoch(items));
    });

    it('is null when nothing carries a sample', () => {
      expect(medianSampleEpoch([{}, { latestPriceSample: {} }])).toBeNull();
      expect(medianSampleEpoch([])).toBeNull();
      expect(medianSampleEpoch(undefined)).toBeNull();
    });
  });

  it('flags weapon flea averages as build-priced and keeps the best trader sell-back', () => {
    expect(snap.flea.gun[3] & 4).toBe(4);
    expect(snap.flea.bolts).toEqual([42872, 40000, 9, 0, 0]);
    expect(snap.vendor.gun).toEqual([700, 'Peacekeeper', 4]);
    expect(snap.counts.noFleaSample).toBe(1);
  });

  it('uses the last sample that saw offers when the latest pass came back empty', () => {
    expect(snap.flea.herring).toEqual([80080, 47777, 16, 0, 0]);
  });

  it('rejects an empty payload rather than writing an empty snapshot', () => {
    expect(() => buildPriceSnapshot({ mode: 'pve', overview: { items: [] }, assort: { data: [] }, traderName: new Map() })).toThrow();
  });

  it('leaves a currency without a cash offer unrated', () => {
    expect(deriveFx([]).USD).toBeUndefined();
  });
});
