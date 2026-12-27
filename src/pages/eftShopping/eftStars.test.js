import { describe, it, expect } from 'vitest';
import { setStar, wipeStars, starsFromSaves, parseKeep } from './eftStars';

describe('stars', () => {
  it('stars, changes and removes an item, keeping where it was starred', () => {
    let s = setStar({}, 'a', { keep: null, from: 'craft' });
    expect(s).toEqual({ a: { keep: null, from: 'craft' } });
    s = setStar(s, 'a', { keep: 3 });
    expect(s.a).toEqual({ keep: 3, from: 'craft' });
    expect(setStar(s, 'a', null)).toEqual({});
  });

  it('wipes only the station picker stars, or all of them', () => {
    const s = { a: { keep: 1, from: 'craft' }, b: { keep: null, from: 'site' } };
    expect(wipeStars(s, 'craft')).toEqual({ b: { keep: null, from: 'site' } });
    expect(wipeStars(s)).toEqual({});
  });

  it('turns the old Save x numbers into stars without overwriting one', () => {
    const s = starsFromSaves({ a: { keep: null, from: 'craft' } }, { a: 4, b: 2, c: 0 });
    expect(s).toEqual({ a: { keep: null, from: 'craft' }, b: { keep: 2, from: 'site' } });
  });

  it('reads a blank keep box as keep all', () => {
    expect(parseKeep('')).toBe(null);
    expect(parseKeep(' 5 ')).toBe(5);
    expect(parseKeep('-2')).toBe(0);
  });
});
