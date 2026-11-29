import { describe, it, expect } from 'vitest';

import { makeResolver, resolveMarkers, routeManifest } from './eftMapFilters';
import {
  pointInPolygon, distanceToPolyline, nearestVertex, nearestSegment,
  nearestRouteSegment, routeHops, splitBulge,
  arcBetween, routeToPolyline, boxRing, polylineLength,
} from './eftMapGeometry';
import { autoFit, solveFromPairs, project, calibrationError } from './eftMapProject';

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

  it('a zero-radius route falls through to the tiers below', () => {
    const opts = { globalCategories: ALL, zones: [zone], route: { ...route, radius: 0 } };
    expect(visibleAt('corridor', opts)).toEqual(['A', 'B', 'C']);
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
