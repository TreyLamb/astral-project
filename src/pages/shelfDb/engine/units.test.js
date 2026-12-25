import { describe, it, expect } from 'vitest';
import { parseSize, convert, unitPrice, rankOffers } from './units.js';

describe('parseSize', () => {
  it('reads plain, multipack and sold-by-weight sizes', () => {
    expect(parseSize('5 qt')).toEqual({ qty: 5, unit: 'qt' });
    expect(parseSize('6 x 1 qt')).toEqual({ qty: 6, unit: 'qt' });
    expect(parseSize('24 x 16.9 fl oz')).toEqual({ qty: 24 * 16.9, unit: 'fl_oz' });
    expect(parseSize('1.5 L')).toEqual({ qty: 1.5, unit: 'l' });
    expect(parseSize('12 ct')).toEqual({ qty: 12, unit: 'each' });
    expect(parseSize('per lb')).toEqual({ qty: 1, unit: 'lb' });
    expect(parseSize('200 sq ft')).toEqual({ qty: 200, unit: 'sq_ft' });
    expect(parseSize('110 loads')).toEqual({ qty: 110, unit: 'load' });
  });
  it('reads a bare "oz" as fluid ounces only when the item is a liquid', () => {
    expect(parseSize('32 oz', 'volume')).toEqual({ qty: 32, unit: 'fl_oz' });
    expect(parseSize('32 oz', 'weight')).toEqual({ qty: 32, unit: 'oz' });
  });
  it('refuses a size with no fixed amount instead of guessing', () => {
    expect(parseSize('6 rolls')).toBeNull();
    expect(parseSize('family size')).toBeNull();
  });
});

describe('convert / unitPrice', () => {
  it('converts within a dimension and refuses across dimensions', () => {
    expect(convert(1, 'gal', 'qt')).toBe(4);
    expect(convert(2, 'lb', 'oz')).toBe(32);
    expect(convert(1, 'lb', 'qt')).toBeNull();
  });
  it('prices a 5 qt jug and a 1 qt bottle per quart', () => {
    expect(unitPrice(27.97, '5 qt', 'qt')).toBeCloseTo(5.594, 3);
    expect(unitPrice(8.47, '1 qt', 'qt')).toBeCloseTo(8.47, 2);
    expect(unitPrice(5, '18 ct', 'dozen')).toBeCloseTo(3.333, 3);
  });
  it('prices a concentrate by what it makes', () => {
    expect(unitPrice(16, '1 gal', 'gal', { yieldFactor: 2 })).toBe(8);
  });
});

describe('rankOffers: is the bulk size actually cheaper?', () => {
  it('ranks per unit, reports how much more each costs, and keeps unreadable offers at the end', () => {
    const ranked = rankOffers(
      [
        { store: 'A', price: 8.47, size: '1 qt' },
        { store: 'B', price: 27.97, size: '5 qt' },
        { store: 'C', price: 31.99, size: '6 x 1 qt' },
        { store: 'D', price: 9.99, size: 'big jug' },
      ],
      'qt',
    );
    expect(ranked.map((o) => o.store)).toEqual(['C', 'B', 'A', 'D']);
    expect(ranked[0].overCheapest).toBe(0);
    expect(ranked[2].overCheapest).toBeCloseTo(8.47 / (31.99 / 6) - 1, 6);
    expect(ranked[3].unitPrice).toBeNull();
  });
});
