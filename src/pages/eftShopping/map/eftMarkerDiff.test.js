import { describe, it, expect } from 'vitest';

import { diffMapRecords, describeDiff } from './eftMarkerDiff';

const rec = (markers, url = 'https://tiles/x/default-v1/{z}/{x}/{y}.jpg', categories = [{ id: 1, title: 'Loot' }]) => (
  { tiles: { url }, categories, markers });

describe('a mapgenie refresh is read before it replaces anything (Trey, 2026-11-29)', () => {
  it('names a basemap change, which is how Ground Zero broke on 10-19', () => {
    const d = diffMapRecords(rec([]), rec([], 'https://tiles/x/default-v2/{z}/{x}/{y}.jpg'));
    expect(describeDiff(d)[0]).toMatch(/^BASEMAP CHANGES: .*default-v1.* -> .*default-v2/);
  });

  it('shouts when a refresh would empty a map (the 11-23 Pro-map answer)', () => {
    const d = diffMapRecords(rec([{ id: 1, title: 'a', lat: 0, lng: 0 }]), rec([]));
    expect(describeDiff(d)).toContain('EVERY MARKER WOULD BE DELETED (1 -> 0). Do not apply.');
  });

  it('counts added, removed, moved and renamed markers, ignoring a nudge under ~5 m', () => {
    const before = rec([
      { id: 1, title: 'A', lat: 0.5, lng: -0.5 },
      { id: 2, title: 'B', lat: 0.6, lng: -0.6 },
      { id: 3, title: 'C', lat: 0.7, lng: -0.7 },
      { id: 4, title: 'D', lat: 0.8, lng: -0.8 },
    ]);
    const after = rec([
      { id: 1, title: 'A', lat: 0.50001, lng: -0.5 },
      { id: 2, title: 'B2', lat: 0.6, lng: -0.6 },
      { id: 3, title: 'C', lat: 0.71, lng: -0.7 },
      { id: 4, title: 'D', lat: 0.8, lng: -0.8 },
      { id: 5, title: 'E', lat: 0.9, lng: -0.9 },
    ]);
    const d = diffMapRecords(before, after);
    expect([d.added.length, d.removed.length, d.moved.length, d.retitled.length]).toEqual([1, 0, 1, 1]);
    expect(describeDiff(diffMapRecords(before, before))).toEqual([]);
  });
});
