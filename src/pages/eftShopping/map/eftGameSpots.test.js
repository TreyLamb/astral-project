import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { fitGameToMap, toLatLng, withGameSpots, normStop, BTR_CAT, QUEST_ZONE_CAT, DRAWER_CAT } from './eftGameSpots';
import { questSpots } from './eftQuestLayer';

const read = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const spots = read('../data/gameSpots.json');
const quests = read('../data/questIndex.json').quests;

describe('fitting game coordinates onto a basemap', () => {
  it('recovers a known affine map and drops a mis-joined anchor', () => {
    const T = (x, z) => [0.5 + x * 0.0004 - z * 0.0001, -0.7 + x * 0.0001 + z * 0.0004];
    const pts = [[0, 0], [100, 0], [0, 100], [100, 100], [-50, 30], [70, -80], [20, 200]];
    const pairs = pts.map(([x, z], i) => ({ x, z, lat: T(x, z)[0], lng: T(x, z)[1], name: `a${i}` }));
    pairs.push({ x: 300, z: 300, lat: 9, lng: 9, name: 'wrong door' });
    const fit = fitGameToMap(pairs);
    expect(fit.dropped).toEqual(['wrong door']);
    expect(fit.errMedian).toBe(0);
    const [lat, lng] = toLatLng(fit, 40, 40);
    expect(lat).toBeCloseTo(T(40, 40)[0], 9);
    expect(lng).toBeCloseTo(T(40, 40)[1], 9);
  });
});

describe('the committed game spots', () => {
  it('has all eight Lighthouse BTR stops, from a fit good to a few metres (Trey, 2026-11-29)', () => {
    const lh = spots.maps.lighthouse;
    expect(lh.fit.errMedian).toBeLessThanOrEqual(5);
    expect(lh.btr.map((s) => s.name).sort()).toEqual([
      'Construction Site', 'Northern Checkpoint', 'Road to Lighthouse', 'Southern Road', 'UN Checkpoint',
      'Village Crossroads', 'WTP Building 1 Parking', 'WTP Building 2 Parking',
    ]);
  });

  it('never draws converted spots on a map whose fit is worse than 20 m', () => {
    for (const [key, m] of Object.entries(spots.maps)) {
      if (m.fit.errMedian > 20) expect([key, m.btr.length + m.questZones.length]).toEqual([key, 0]);
    }
  });

  it('puts the BTR category on Lighthouse and adds Train Depot to Woods without doubling the other seven', () => {
    const lh = withGameSpots(read('./data/markers/lighthouse.json'), spots.maps.lighthouse);
    const btrCat = lh.categories.find((c) => c.icon === 'btr_stop');
    expect(btrCat.id).toBe(BTR_CAT);
    expect(lh.markers.filter((m) => m.cat === BTR_CAT)).toHaveLength(8);

    const woodsRaw = read('./data/markers/woods.json');
    const woods = withGameSpots(woodsRaw, spots.maps.woods);
    const cat = woods.categories.find((c) => c.icon === 'btr_stop');
    const names = woods.markers.filter((m) => m.cat === cat.id).map((m) => normStop(m.title));
    expect(names).toHaveLength(8);
    expect(new Set(names).size).toBe(8);
    expect(names).toContain('train depot');
    expect(woodsRaw.markers).toHaveLength(read('./data/markers/woods.json').markers.length);
  });

  it('turns quest zones into markers the My quests layer and search can find', () => {
    const lh = withGameSpots(read('./data/markers/lighthouse.json'), spots.maps.lighthouse);
    const zones = lh.markers.filter((m) => m.cat === QUEST_ZONE_CAT);
    expect(zones.length).toBeGreaterThan(0);
    const joined = questSpots(lh.markers, quests, new Map());
    expect(joined.get('ask-for-directions')?.length).toBe(4);
    expect(new Set(lh.markers.map((m) => m.id)).size).toBe(lh.markers.length);
  });

  it('adds the loot containers mapgenie lacks, e.g. the two PC blocks in Lighthouse WTP building 1 (Trey, 2026-11-29)', () => {
    const raw = read('./data/markers/lighthouse.json');
    const lh = withGameSpots(raw, spots.maps.lighthouse);
    const pc = lh.categories.find((c) => c.icon === 'pc_block');
    const added = lh.markers.filter((m) => m.cat === pc.id && !raw.markers.includes(m));
    const stop = spots.maps.lighthouse.btr.find((s) => s.name === 'WTP Building 1 Parking');
    const nearB1 = added.filter((m) => Math.hypot(m.lat - stop.lat, m.lng - stop.lng) < 0.04); // ~100 m at Lighthouse scale
    expect(nearB1.length).toBeGreaterThanOrEqual(2);
    expect(lh.categories.find((c) => c.id === DRAWER_CAT)?.title).toBe('Drawer (game data)');
    expect(new Set(lh.markers.map((m) => m.id)).size).toBe(lh.markers.length);
  });

  it('never adds a container on top of a mapgenie marker of the same kind', () => {
    for (const key of ['lighthouse', 'woods', 'the-lab']) {
      const raw = read(`./data/markers/${key}.json`);
      const byIcon = new Map(raw.categories.map((c) => [c.icon, c.id]));
      for (const c of spots.maps[key].containers) {
        const cat = byIcon.get(c.icon);
        if (!cat) continue;
        const clash = raw.markers.some((m) => m.cat === cat && Math.hypot(m.lat - c.lat, m.lng - c.lng) < 1e-6);
        expect(clash).toBe(false);
      }
    }
  });
});
