import { describe, it, expect } from 'vitest';
import { withGameSpots } from './eftGameSpots';
import fs from 'node:fs';

import {
  makeResolver, resolveMarkers, routeManifest, routeSettings, needsKey, isExtractCategory, isMineCategory, isBtrCategory,
} from './eftMapFilters';
import {
  pointInPolygon, distanceToPolyline, nearestVertex, nearestSegment,
  nearestRouteSegment, routeHops, splitBulge,
  arcBetween, routeToPolyline, boxRing, polylineLength,
} from './eftMapGeometry';
import { autoFit, solveFromPairs, project, calibrationError } from './eftMapProject';
import { keepRouteSettings } from './useMapDrawing';

// A..E as five categories, laid out along a horizontal line so a route drawn
// along it is easy to reason about.
const CATS = ['A', 'B', 'C', 'D', 'E'];
const ALL = new Set(CATS);

// One marker of each category at three x positions: inside the corridor,
// inside the zone but off the corridor, and out in open map.
const markers = [];
let id = 0;
for (const [label, y] of [['corridor', 0], ['zoneOnly', 60], ['outside', 500]]) {
  for (const cat of CATS) markers.push({ id: id++, cat, y, x: id * 10, where: label });
}

// Zone covers y in [-200, 200] and x in [-1000, 1000] — contains the corridor
// and zoneOnly rows, excludes the outside row.
const zone = {
  id: 'z1', name: 'SE corner', ring: boxRing([-200, -1000], [200, 1000]),
  rule: { mode: 'only', categories: new Set(['A', 'B', 'C']) },
};

// Route runs along y = 0 with a 40-unit corridor, so only the y=0 row is on it.
const route = {
  polyline: [[0, -1000], [0, 1000]],
  radius: 40,
  rule: { mode: 'only', categories: new Set(['A']) },
  outside: 'show',
};

const visibleAt = (where, opts) => resolveMarkers(markers, opts).visible
  .filter((m) => m.where === where).map((m) => m.cat).sort();

describe("Trey's worked example — route > zone > map-wide", () => {
  const opts = { globalCategories: ALL, zones: [zone], route };

  it('shows only A inside the route corridor', () => {
    expect(visibleAt('corridor', opts)).toEqual(['A']);
  });

  it('shows A B C inside the zone but outside the corridor', () => {
    expect(visibleAt('zoneOnly', opts)).toEqual(['A', 'B', 'C']);
  });

  it('shows all of A B C D E everywhere else', () => {
    expect(visibleAt('outside', opts)).toEqual(['A', 'B', 'C', 'D', 'E']);
  });

  it('reports which tier decided each marker', () => {
    const resolve = makeResolver(opts);
    expect(resolve([0, 0], 'A').scope).toBe('route');
    expect(resolve([60, 0], 'A').scope).toBe('zone');
    expect(resolve([500, 0], 'A').scope).toBe('global');
  });
});

// Trey's spec, 2026-11-29 (the top of eftMapFilters.js): map filters A B C; a route's three settings in every
// combination. "I have a route ... when i open the route all other icons on the map disappear except for within
// my route, and then i want to be able to toggle every different combination."
describe('route settings, every combination', () => {
  const MAP = new Set(['A', 'B', 'C']);
  const lockedMarkers = markers.map((m) => (m.cat === 'B' ? { ...m, locked: true } : m));
  const at = (where, r, ms = markers) => resolveMarkers(ms, { globalCategories: MAP, zones: [], route: r })
    .visible.filter((m) => m.where === where).map((m) => m.cat).sort();
  const base = { polyline: [[0, -1000], [0, 1000]], radius: 40 };

  it('no route: the map filters are the source', () => {
    expect(at('corridor', null)).toEqual(['A', 'B', 'C']);
    expect(at('outside', null)).toEqual(['A', 'B', 'C']);
  });

  it('defaults (Trey, 2026-11-29): Custom, Hide, Leave out', () => {
    expect(routeSettings({}).rule.mode).toBe('only');
    expect(routeSettings({}).outside).toBe('hide');
    expect(routeSettings({}).locked).toBe('exclude');
    // A stored Map-filters route keeps its choice.
    expect(routeSettings({ rule: { mode: 'inherit' } }).rule.mode).toBe('inherit');
    const r = { ...base, rule: { categories: ['A', 'B'] } };
    expect(at('corridor', r, lockedMarkers)).toEqual(['A']);
    expect(at('zoneOnly', r)).toEqual([]);
    expect(at('outside', r)).toEqual([]);
  });

  it('undo and redo never change a route\'s settings, only its drawing', () => {
    const before = [{ id: 'r1', waypoints: [{ y: 0, x: 0 }], radius: 100, outside: 'hide', rule: { mode: 'only' } }];
    const now = [{ id: 'r1', waypoints: [{ y: 0, x: 0 }, { y: 5, x: 5 }], radius: 5, outside: 'show', rule: { mode: 'inherit' } }];
    const back = keepRouteSettings(before, now)[0];
    expect(back.waypoints).toHaveLength(1);
    expect([back.radius, back.outside, back.rule.mode]).toEqual([5, 'show', 'inherit']);
  });

  for (const mode of ['inherit', 'only']) {
    for (const outside of ['hide', 'show']) {
      for (const locked of ['include', 'exclude']) {
        it(`inside=${mode} outside=${outside} locked=${locked}`, () => {
          const r = { ...base, rule: { mode, categories: ['A', 'B', 'D'] }, outside, locked };
          let inside = mode === 'inherit' ? ['A', 'B', 'C'] : ['A', 'B', 'D'];
          if (locked === 'exclude') inside = inside.filter((c) => c !== 'B');
          expect(at('corridor', r, lockedMarkers)).toEqual(inside);
          expect(at('outside', r, lockedMarkers)).toEqual(outside === 'hide' ? [] : ['A', 'B', 'C']);
        });
      }
    }
  }

  it('a 0 m corridor still hides the outside; nothing is inside it (Trey, 2026-11-29)', () => {
    const r = { ...base, radius: 0, outside: 'hide' };
    expect(at('outside', r)).toEqual([]);
    expect(at('zoneOnly', r)).toEqual([]);
    expect(at('outside', { ...r, outside: 'show' })).toEqual(['A', 'B', 'C']);
  });

  it('reads the retired "maximal" route mode as map filters', () => {
    expect(routeSettings({ rule: { mode: 'all' } }).rule.mode).toBe('inherit');
    expect(at('corridor', { ...base, rule: { mode: 'all' } })).toEqual(['A', 'B', 'C']);
  });

  it('extracts follow the map filter ticks only, whatever the route says (Trey, 2026-11-29)', () => {
    // E stands in for Extraction: off in the map ticks -> hidden everywhere; on -> shown everywhere.
    const r = { ...base, rule: { mode: 'only', categories: ['A'] }, outside: 'hide', locked: 'exclude' };
    const lockedE = markers.map((m) => (m.cat === 'E' ? { ...m, locked: true } : m));
    const atE = (where, ticks) => resolveMarkers(lockedE, { globalCategories: ticks, zones: [zone], route: r,
      mapOnlyCategories: ['E'] }).visible.filter((m) => m.where === where && m.cat === 'E').length;
    for (const where of ['corridor', 'zoneOnly', 'outside']) {
      expect(atE(where, new Set(['A', 'E']))).toBe(1);
      expect(atE(where, new Set(['A']))).toBe(0);
    }
    const onRoute = resolveMarkers(lockedE, { globalCategories: new Set(['E']), zones: [], route: r, mapOnlyCategories: ['E'] })
      .visible.find((m) => m.where === 'corridor' && m.cat === 'E');
    expect(onRoute.along).toBeDefined();
  });

  it('only Extraction and Transit count as extracts, never stairs ("Transition")', () => {
    expect([{ icon: 'exit' }, { icon: 'transit' }, { icon: 'transition' }].map(isExtractCategory))
      .toEqual([true, true, false]);
  });

  it('a route never hides Lighthouse BTR stops; the map tick alone decides (Trey, 2026-11-29)', () => {
    const rec = withGameSpots(
      JSON.parse(fs.readFileSync(new URL('./data/markers/lighthouse.json', import.meta.url), 'utf8')),
      JSON.parse(fs.readFileSync(new URL('../data/gameSpots.json', import.meta.url), 'utf8')).maps.lighthouse,
    );
    const btr = rec.categories.find(isBtrCategory);
    const stops = rec.markers.filter((m) => m.cat === btr.id).map((m) => ({ ...m, y: m.lat, x: m.lng }));
    expect(stops).toHaveLength(8);
    // A short Custom route with nothing picked and the outside hidden, nowhere near most stops.
    const route = { polyline: [[stops[0].y, stops[0].x], [stops[0].y + 0.001, stops[0].x]], radius: 0.0001,
      rule: { mode: 'only', categories: [] }, outside: 'hide', locked: 'exclude' };
    const on = resolveMarkers(stops, { globalCategories: new Set([btr.id]), zones: [], route, mapOnlyCategories: [btr.id] });
    expect(on.visible).toHaveLength(8);
    const off = resolveMarkers(stops, { globalCategories: new Set(), zones: [], route, mapOnlyCategories: [btr.id] });
    expect(off.visible).toHaveLength(0);
  });

  it('mines are recognised on every map that has them (Trey, 2026-11-29: a route must not hide mines)', () => {
    for (const key of ['lighthouse', 'shoreline', 'streets-of-tarkov', 'ground-zero']) {
      const rec = JSON.parse(fs.readFileSync(new URL(`./data/markers/${key}.json`, import.meta.url), 'utf8'));
      expect([key, rec.categories.some(isMineCategory)]).toEqual([key, true]);
    }
  });

  it('right-clicked icons hide all together, or come back all together (Trey, 2026-11-29)', () => {
    const extract = markers.find((m) => m.where === 'corridor' && m.cat === 'E');
    const a = markers.find((m) => m.where === 'corridor' && m.cat === 'A');
    const r = { ...base, rule: { mode: 'inherit' }, clickedIds: [a.id, extract.id] };
    const ids = (route) => resolveMarkers(markers, { globalCategories: ALL, zones: [], route, mapOnlyCategories: ['E'] })
      .visible.map((m) => m.id);
    expect(ids(r)).not.toContain(a.id);
    expect(ids(r)).not.toContain(extract.id); // he picked it himself, so even an extract goes
    expect(ids({ ...r, hideClicked: false })).toEqual(expect.arrayContaining([a.id, extract.id]));
    const { hidden } = resolveMarkers(markers, { globalCategories: ALL, zones: [], route: r });
    expect(hidden.byScope.picked).toBe(2);
  });

  it('counts what the hidden outside held', () => {
    const { hidden } = resolveMarkers(markers, { globalCategories: MAP, zones: [], route: base });
    expect(hidden.byScope.outside).toBe(10);
  });
});

describe('what needs a key', () => {
  const doors = new Set([25092]);
  it('a link to the locked-door marker, or a named key', () => {
    expect(needsKey({ desc: 'Inside the [Locked Room](https://mapgenie.io/tarkov/maps/factory?locationIds=25092)' }, doors)).toBe(true);
    expect(needsKey({ desc: 'Inside the truck. Requires the [Machinery Key](https://x)' }, doors)).toBe(true);
    expect(needsKey({ desc: '**Key Required:** USEC first safe key (Jackets)' }, doors)).toBe(true);
  });
  it('not "Key Required: None", not a link to an ordinary marker', () => {
    expect(needsKey({ desc: '**Location:** behind the SUV\n**Key Required:** None' }, doors)).toBe(false);
    expect(needsKey({ desc: '**Key Required:** No' }, doors)).toBe(false);
    expect(needsKey({ desc: 'Next to the [Bus](https://mapgenie.io/tarkov/maps/customs?locationIds=111)' }, doors)).toBe(false);
  });
});

describe('tier behaviour', () => {
  it('a maximal zone overrides a restrictive map-wide filter', () => {
    const opts = {
      globalCategories: new Set(['A']),
      zones: [{ ...zone, rule: { mode: 'all' } }],
      route: null,
    };
    expect(visibleAt('zoneOnly', opts)).toEqual(['A', 'B', 'C', 'D', 'E']);
    expect(visibleAt('outside', opts)).toEqual(['A']);
  });

  it('an inherit zone changes nothing', () => {
    const base = { globalCategories: new Set(['A', 'B']), zones: [], route: null };
    const withZone = { ...base, zones: [{ ...zone, rule: { mode: 'inherit' } }] };
    expect(visibleAt('zoneOnly', withZone)).toEqual(visibleAt('zoneOnly', base));
  });

  it('the topmost overlapping zone wins', () => {
    const lower = { ...zone, id: 'lower', rule: { mode: 'only', categories: new Set(['A', 'B', 'C']) } };
    const upper = { ...zone, id: 'upper', rule: { mode: 'only', categories: new Set(['E']) } };
    const opts = { globalCategories: ALL, zones: [lower, upper], route: null };
    expect(visibleAt('zoneOnly', opts)).toEqual(['E']);
  });

  it('a hidden zone is ignored', () => {
    const opts = { globalCategories: ALL, zones: [{ ...zone, hidden: true }], route: null };
    expect(visibleAt('zoneOnly', opts)).toEqual(['A', 'B', 'C', 'D', 'E']);
  });

  it('a 0 m route with outside Show leaves the tiers below in charge', () => {
    const opts = { globalCategories: ALL, zones: [zone], route: { ...route, radius: 0 } };
    expect(visibleAt('zoneOnly', opts)).toEqual(['A', 'B', 'C']);
  });

  it('counts what each tier hid', () => {
    const { hidden } = resolveMarkers(markers, { globalCategories: ALL, zones: [zone], route });
    expect(hidden.byScope.route).toBe(4);
    expect(hidden.byScope.zone).toBe(2);
    expect(hidden.byScope.global).toBe(0);
    expect(hidden.total).toBe(6);
  });
});

describe('route manifest', () => {
  it('orders by distance along the route, not by proximity', () => {
    const spread = [
      { id: 1, cat: 'A', y: 0, x: 900 },
      { id: 2, cat: 'A', y: 0, x: -900 },
      { id: 3, cat: 'A', y: 10, x: 0 },
    ];
    const { rows } = routeManifest(spread, {
      globalCategories: ALL, zones: [], route,
    }, { metresPerUnit: 1 });
    expect(rows.map((r) => r.id)).toEqual([2, 3, 1]);
  });

  it('reports metres and per-speed times when the map has a scale', () => {
    const m = routeManifest(markers, { globalCategories: ALL, zones: [], route },
      { metresPerUnit: 0.5, speeds: [{ name: 'Walking', speedMps: 2 }] });
    expect(m.totalMetres).toBe(1000);
    expect(m.times[0]).toEqual({ name: 'Walking', seconds: 500 });
  });

  it('leaves distances unitless rather than inventing metres', () => {
    const m = routeManifest(markers, { globalCategories: ALL, zones: [], route }, {});
    expect(m.totalMetres).toBeNull();
    expect(m.rows.every((r) => r.alongMetres === null)).toBe(true);
  });
});

describe('geometry', () => {
  it('point-in-polygon handles a simple box', () => {
    const ring = boxRing([0, 0], [10, 10]);
    expect(pointInPolygon([5, 5], ring)).toBe(true);
    expect(pointInPolygon([15, 5], ring)).toBe(false);
  });

  it('distanceToPolyline measures perpendicular distance and travel', () => {
    const line = [[0, 0], [0, 100]];
    const hit = distanceToPolyline([10, 50], line);
    expect(hit.distance).toBeCloseTo(10);
    expect(hit.along).toBeCloseTo(50);
  });

  it('nearestVertex finds a vertex to LINK to instead of duplicating it', () => {
    const pts = [[0, 0], [0, 50], [50, 50]];
    expect(nearestVertex([2, 1], pts, 10)).toBe(0);
    expect(nearestVertex([25, 25], pts, 10)).toBe(-1);
  });

  it('nearestSegment finds the segment to insert into', () => {
    const pts = [[0, 0], [0, 100]];
    expect(nearestSegment([3, 50], pts, 10)).toBe(0);
    expect(nearestSegment([80, 50], pts, 10)).toBe(-1);
  });

  it('arcBetween bulges to opposite sides for opposite signs', () => {
    const a = [0, 0];
    const b = [0, 100];
    const mid = (arc) => arc[Math.floor(arc.length / 2)];
    expect(mid(arcBetween(a, b, 0.25))[0]).toBeGreaterThan(0);
    expect(mid(arcBetween(a, b, -0.25))[0]).toBeLessThan(0);
  });

  it('a zero bulge is a straight segment', () => {
    expect(arcBetween([0, 0], [0, 10], 0)).toEqual([[0, 0], [0, 10]]);
  });

  it('routeToPolyline mixes straight and curved segments in one route', () => {
    const wps = [{ y: 0, x: 0 }, { y: 0, x: 50 }, { y: 0, x: 100, bulge: 0.3 }];
    const line = routeToPolyline(wps);
    expect(line[0]).toEqual([0, 0]);
    expect(line.length).toBeGreaterThan(3);
    // The curved tail makes the drawn line longer than the straight chord.
    expect(polylineLength(line)).toBeGreaterThan(100);
  });
});

describe('inserting a waypoint into a curved route', () => {
  // A single hop bowing well clear of its own chord: the chord runs along
  // y = 0, the drawn arc peaks near y = 30.
  const curved = { waypoints: [{ y: 0, x: 0 }, { y: 0, x: 100, bulge: 0.3 }] };

  it('hits a click on the DRAWN bend, which the chord test could not', () => {
    const onArc = arcBetween([0, 0], [0, 100], 0.3)[12];
    expect(nearestSegment(onArc, [[0, 0], [0, 100]], 6)).toBe(-1);
    expect(nearestRouteSegment(onArc, curved, 6)).not.toBeNull();
  });

  it('does not hit empty ground where only the invisible chord runs', () => {
    expect(nearestRouteSegment([0, 50], curved, 6)).toBeNull();
  });

  it('still hits a straight segment, and reports the point on the line', () => {
    const straight = { waypoints: [{ y: 0, x: 0 }, { y: 0, x: 100 }] };
    const hit = nearestRouteSegment([3, 50], straight, 10);
    expect(hit.index).toBe(0);
    expect(hit.point[0]).toBeCloseTo(0, 6);
    expect(hit.point[1]).toBeCloseTo(50, 6);
    expect(nearestRouteSegment([80, 50], straight, 10)).toBeNull();
  });

  it('puts the inserted point ON the curve, not at the cursor', () => {
    const cursor = arcBetween([0, 0], [0, 100], 0.3)[12];
    const hit = nearestRouteSegment([cursor[0] + 2, cursor[1]], curved, 6);
    expect(distanceToPolyline(hit.point, routeToPolyline(curved.waypoints)).distance)
      .toBeLessThan(0.5);
  });

  // How far the drawn line moves when a 100-unit hop is split, worst case over
  // every split position. Guards the numbers quoted on splitBulge.
  const worstShift = (bulge, halves) => {
    const before = routeToPolyline([{ y: 0, x: 0 }, { y: 0, x: 100, bulge }], 128);
    let worst = 0;
    for (let t = 0.05; t <= 0.95; t += 0.025) {
      const { point, first, second } = halves
        ? halves(t)
        : splitBulge([0, 0], [0, 100], bulge, t);
      const after = routeToPolyline([
        { y: 0, x: 0 },
        { y: point[0], x: point[1], bulge: first },
        { y: 0, x: 100, bulge: second },
      ], 128);
      worst = Math.max(worst, ...before.map((p) => distanceToPolyline(p, after).distance));
    }
    return worst;
  };

  it('splitting an ordinary bend barely moves the line', () => {
    expect(worstShift(0.1)).toBeLessThan(0.2);
    expect(worstShift(0.2)).toBeLessThan(1);
    expect(worstShift(0.3)).toBeLessThan(2);
  });

  it('beats the old insert, which straightened half the arc', () => {
    // What it used to do: new point straight, arriving waypoint keeps the
    // whole original bulge over half the distance.
    const old = (t) => ({ point: splitBulge([0, 0], [0, 100], 0.3, t).point, first: 0, second: 0.3 });
    expect(worstShift(0.3)).toBeLessThan(worstShift(0.3, old) / 10);
  });

  it('a deep bend is the limit of what a bulge can hold, and stays bounded', () => {
    // Half a symmetric arc is not symmetric about its own half-chord, so no
    // split is exact. This pins the known ceiling so a change that makes it
    // worse is visible.
    expect(worstShift(0.8)).toBeLessThan(17);
    expect(worstShift(0.5)).toBeLessThan(6);
  });

  it('a split at the midpoint gives both halves the same bend', () => {
    const { first, second } = splitBulge([0, 0], [0, 100], 0.3, 0.5);
    expect(first).toBeCloseTo(second, 9);
    // Each half bends less than the whole: it spans a smaller arc.
    expect(Math.abs(first)).toBeLessThan(0.3);
  });

  it('splitting a straight segment leaves both halves straight', () => {
    expect(splitBulge([0, 0], [0, 100], 0, 0.25))
      .toEqual({ point: [0, 25], first: 0, second: 0 });
  });

  it('finds the closing hop of a loop, which had no insert point at all', () => {
    const loop = {
      waypoints: [{ y: 0, x: 0 }, { y: 0, x: 100 }, { y: 100, x: 100 }],
      closed: true,
      closeBulge: 0,
    };
    const hit = nearestRouteSegment([50, 50], loop, 6);
    expect(hit.closing).toBe(true);
    expect(hit.index).toBe(2);
  });

  it('routeHops skips the closing hop when the route is open', () => {
    const open = { waypoints: [{ y: 0, x: 0 }, { y: 0, x: 100 }, { y: 100, x: 100 }] };
    expect(routeHops(open)).toHaveLength(2);
    expect(routeHops({ ...open, closed: true })).toHaveLength(3);
  });
});

describe('calibration', () => {
  const pts = [{ lat: 0, lng: 0 }, { lat: 1, lng: 2 }];

  it('autoFit maps the marker extent onto the image bounds', () => {
    const cal = autoFit(pts, [[100, 0], [200, 40]]);
    expect(project(cal, 0, 0)).toEqual([100, 0]);
    expect(project(cal, 1, 2)).toEqual([200, 40]);
  });

  it('solveFromPairs recovers an exact transform from two landmarks', () => {
    const truth = { sx: 3, tx: -7, sy: -2, ty: 11 };
    const pairs = pts.map((p) => {
      const [y, x] = project(truth, p.lat, p.lng);
      return { ...p, y, x };
    });
    const res = solveFromPairs(pairs);
    expect(res.ok).toBe(true);
    expect(res.calibration.sx).toBeCloseTo(3);
    expect(res.calibration.sy).toBeCloseTo(-2);
    expect(calibrationError(res.calibration, pairs).worst).toBeLessThan(1e-6);
  });

  it('refuses a degenerate landmark pair instead of returning nonsense', () => {
    const bad = solveFromPairs([{ lat: 1, lng: 5, y: 0, x: 0 }, { lat: 2, lng: 5, y: 9, x: 9 }]);
    expect(bad.ok).toBe(false);
    expect(bad.error).toMatch(/longitude/i);
  });

  it('needs at least two landmarks', () => {
    expect(solveFromPairs([{ lat: 0, lng: 0, y: 0, x: 0 }]).ok).toBe(false);
  });
});
