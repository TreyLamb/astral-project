import { describe, it, expect } from 'vitest';
import { eraseItems, describeErased, KEPT } from './quickErase.js';

const set = (...v) => new Set(v);

describe('quick erase', () => {
  it('offers only what has something to erase', () => {
    expect(eraseItems({ visibleCats: set(1, 2), defaultCats: set(1, 2) })).toEqual([]);
  });

  it('ticks the session layer, leaves pinned markers unticked', () => {
    const items = eraseItems({
      zones: 2, routes: 1, visibleCats: set(1), defaultCats: set(1, 2), search: 'key', pinned: 3, hot: 2,
    });
    expect(items.map((i) => [i.key, i.checked])).toEqual([
      ['zones', true], ['routes', true], ['filters', true], ['search', true], ['pinned', false], ['hot', false],
    ]);
  });

  it('filters count as changed when the ticks differ from the starred default, not just the count', () => {
    expect(eraseItems({ visibleCats: set(1, 3), defaultCats: set(1, 2) }).map((i) => i.key)).toEqual(['filters']);
  });

  it('never offers the things he keeps on purpose', () => {
    const keys = eraseItems({ zones: 1, routes: 1, visibleCats: set(), defaultCats: set(1), search: 'x', pinned: 1 })
      .map((i) => i.key);
    for (const k of ['waypoints', 'savedRoutes', 'presets', 'favorites', 'found']) expect(keys).not.toContain(k);
    expect(KEPT).toContain('your waypoints');
  });

  it('describes what was erased in plain words', () => {
    const items = eraseItems({ zones: 1, routes: 1, visibleCats: set(), defaultCats: set(1) });
    expect(describeErased(['zones', 'routes', 'filters'], items)).toBe('zones, routes and filters');
    expect(describeErased(['zones'], items)).toBe('zones');
  });
});
