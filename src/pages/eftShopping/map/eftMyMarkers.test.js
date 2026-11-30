import { describe, it, expect } from 'vitest';
import { withMyMarkers, myMarkerCategory } from './eftMyMarkers';
import { resolveMarkers } from './eftMapFilters';

const record = {
  categories: [{ id: 968, title: 'PC Block', icon: 'pc_block', count: 15 }, { id: 970, title: 'Toolbox', icon: 'toolbox', count: 2 }],
  markers: [{ id: 1, cat: 968, title: 'PC Block', lat: 0.5, lng: -0.5 }],
};

describe('your own markers (Trey, 2026-11-29)', () => {
  it('a waypoint with a category becomes a marker of that category; a plain one does not', () => {
    const out = withMyMarkers(record, [
      { id: 'wp-a', catId: '968', name: 'PC in B2', lat: 0.93, lng: -0.63 },
      { id: 'wp-b', catId: '', name: 'Meet here', lat: 0.1, lng: -0.1 },
    ]);
    const mine = out.markers.filter((m) => m.mine);
    expect(mine).toEqual([expect.objectContaining({ id: 'wp-a', cat: 968, title: 'PC in B2', lat: 0.93, lng: -0.63 })]);
    expect(out.categories.find((c) => c.id === 968).count).toBe(16);
    expect(record.markers).toHaveLength(1);
  });

  it('leaves out the one being moved, and anything with no position or an unknown category', () => {
    const out = withMyMarkers(record, [
      { id: 'wp-a', catId: 968, name: 'x', lat: 0.9, lng: -0.6 },
      { id: 'wp-c', catId: 968, name: 'y', lat: null, lng: null },
      { id: 'wp-d', catId: 4242, name: 'z', lat: 0.2, lng: -0.2 },
    ], 'wp-a');
    expect(out).toBe(record);
    expect(myMarkerCategory(record, { catId: '970' }).title).toBe('Toolbox');
    expect(myMarkerCategory(record, { catId: '' })).toBeNull();
  });

  it('follows its filter tick like any marker of that kind', () => {
    const out = withMyMarkers(record, [{ id: 'wp-a', catId: 968, name: 'PC', lat: 0.93, lng: -0.63 }]);
    const placed = out.markers.map((m) => ({ ...m, y: m.lat, x: m.lng }));
    const on = resolveMarkers(placed, { globalCategories: new Set([968]), zones: [], route: null });
    const off = resolveMarkers(placed, { globalCategories: new Set(), zones: [], route: null });
    expect(on.visible.map((m) => m.id)).toContain('wp-a');
    expect(off.visible.map((m) => m.id)).not.toContain('wp-a');
  });
});
