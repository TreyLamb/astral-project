// Pure 2D geometry for zones, routes and corridors.
//
// Everything works in Leaflet's CRS.Simple [y, x] map units. No Leaflet import,
// no React, no state — so the filter engine and the route manifest can be
// tested without a browser.

const EPS = 1e-9;

export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/**
 * Ray casting. Points exactly on an edge are unreliable either way and are not
 * worth special-casing: a marker sitting on a zone border is ambiguous to the
 * user too.
 */
export function pointInPolygon(p, ring) {
  if (!ring || ring.length < 3) return false;
  const [py, px] = p;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [iy, ix] = ring[i];
    const [jy, jx] = ring[j];
    const straddles = (iy > py) !== (jy > py);
    if (straddles && px < ((jx - ix) * (py - iy)) / (jy - iy + EPS) + ix) inside = !inside;
  }
  return inside;
}

export function polygonArea(ring) {
  if (!ring || ring.length < 3) return 0;
  let sum = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    sum += (ring[j][1] + ring[i][1]) * (ring[j][0] - ring[i][0]);
  }
  return Math.abs(sum / 2);
}

/** Perpendicular distance to a segment, plus how far along it the foot lands. */
export function distanceToSegment(p, a, b) {
  const vy = b[0] - a[0];
  const vx = b[1] - a[1];
  const len2 = vy * vy + vx * vx;
  if (len2 < EPS) return { distance: dist(p, a), t: 0 };
  let t = ((p[0] - a[0]) * vy + (p[1] - a[1]) * vx) / len2;
  t = Math.max(0, Math.min(1, t));
  const foot = [a[0] + t * vy, a[1] + t * vx];
  return { distance: dist(p, foot), t };
}

export function polylineLength(pts) {
  let total = 0;
  for (let i = 1; i < (pts?.length || 0); i++) total += dist(pts[i - 1], pts[i]);
  return total;
}

/**
 * Distance from a point to a polyline, and how far along the line the closest
 * approach happens.
 *
 * `along` is what orders the route manifest: it answers "when do I pass this?"
 * rather than "how near is it?", which is the question you actually have while
 * following a route.
 */
export function distanceToPolyline(p, pts) {
  if (!pts || pts.length === 0) return null;
  if (pts.length === 1) return { distance: dist(p, pts[0]), along: 0, index: 0 };

  let best = { distance: Infinity, along: 0, index: 0 };
  let travelled = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const seg = distanceToSegment(p, a, b);
    if (seg.distance < best.distance) {
      best = { distance: seg.distance, along: travelled + seg.t * dist(a, b), index: i - 1 };
    }
    travelled += dist(a, b);
  }
  return best;
}

/** Index of the first vertex within `threshold`, or -1. */
export function nearestVertex(p, pts, threshold) {
  let bestIdx = -1;
  let bestDist = threshold;
  for (let i = 0; i < (pts?.length || 0); i++) {
    const d = dist(p, pts[i]);
    if (d <= bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  return bestIdx;
}

/**
 * Which segment a click landed on, measured against the straight chords.
 *
 * Only correct for a route with no curves. Route editing goes through
 * `nearestRouteSegment`, which measures against the line as it is DRAWN.
 */
export function nearestSegment(p, pts, threshold) {
  let bestIdx = -1;
  let bestDist = threshold;
  for (let i = 1; i < (pts?.length || 0); i++) {
    const { distance } = distanceToSegment(p, pts[i - 1], pts[i]);
    if (distance <= bestDist) {
      bestDist = distance;
      bestIdx = i - 1;
    }
  }
  return bestIdx;
}

/**
 * Circular arc from a to b, bulging perpendicular to the chord.
 *
 * Backs the hold-C curve mode: `bulge` is a signed fraction of the chord
 * length, so flipping its sign mirrors the curve to the other side and scaling
 * it opens or tightens the bend — which is exactly what a scroll wheel maps to.
 */
/**
 * The quadratic Bézier control point a bulge stands for.
 *
 * The normal is oriented so a positive bulge curves toward increasing y —
 * otherwise scrolling "up" would bend the line downward.
 */
export function bulgeControl(a, b, bulge) {
  const chord = dist(a, b);
  if (chord < EPS) return [a[0], a[1]];
  const ny = (b[1] - a[1]) / chord;
  const nx = -(b[0] - a[0]) / chord;
  const h = bulge * chord;
  return [(a[0] + b[0]) / 2 + ny * h * 2, (a[1] + b[1]) / 2 + nx * h * 2];
}

/**
 * Inverse of `bulgeControl` — the bulge that puts the control point there.
 *
 * Only the component perpendicular to the chord survives, because a bulge can
 * only describe a symmetric arc. That is exact for a half split and a close
 * approximation elsewhere, which is all a split needs.
 */
export function controlToBulge(a, b, control) {
  const chord = dist(a, b);
  if (chord < EPS) return 0;
  const ny = (b[1] - a[1]) / chord;
  const nx = -(b[0] - a[0]) / chord;
  const oy = control[0] - (a[0] + b[0]) / 2;
  const ox = control[1] - (a[1] + b[1]) / 2;
  return (oy * ny + ox * nx) / (2 * chord);
}

export function arcBetween(a, b, bulge, samples = 24) {
  if (!bulge) return [a, b];
  const chord = dist(a, b);
  if (chord < EPS) return [a, b];

  const control = bulgeControl(a, b, bulge);

  // Quadratic Bézier through the offset control point approximates a circular
  // arc closely enough at these scales and stays cheap to re-evaluate on every
  // wheel tick.
  const out = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const u = 1 - t;
    out.push([
      u * u * a[0] + 2 * u * t * control[0] + t * t * b[0],
      u * u * a[1] + 2 * u * t * control[1] + t * t * b[1],
    ]);
  }
  return out;
}

/**
 * Expands a route's waypoints into the drawn line.
 *
 * Each waypoint carries the bulge of the segment that arrives at it, so a
 * single route freely mixes straight and curved segments — the default is
 * straight, and holding C while placing gives that one segment a curve.
 */
export function routeToPolyline(waypoints, samplesPerArc = 24) {
  if (!waypoints?.length) return [];
  const pts = [[waypoints[0].y, waypoints[0].x]];
  for (let i = 1; i < waypoints.length; i++) {
    const a = [waypoints[i - 1].y, waypoints[i - 1].x];
    const b = [waypoints[i].y, waypoints[i].x];
    const bulge = waypoints[i].bulge || 0;
    if (!bulge) {
      pts.push(b);
    } else {
      // arcBetween repeats the start point; drop it to avoid a duplicate.
      pts.push(...arcBetween(a, b, bulge, samplesPerArc).slice(1));
    }
  }
  return pts;
}

/**
 * Every hop of a route as {a, b, bulge}, including the closing hop of a loop.
 *
 * `index` is the waypoint the hop LEAVES, so a hit on hop i inserts at i + 1.
 * The closing hop reports the last index and `closing: true`, because its
 * curve lives on the route as `closeBulge` rather than on a waypoint.
 */
export function routeHops(route) {
  const wps = route?.waypoints || [];
  const hops = [];
  for (let i = 1; i < wps.length; i++) {
    hops.push({
      index: i - 1,
      a: [wps[i - 1].y, wps[i - 1].x],
      b: [wps[i].y, wps[i].x],
      bulge: wps[i].bulge || 0,
      closing: false,
    });
  }
  if (route?.closed && wps.length > 2) {
    const last = wps[wps.length - 1];
    const first = wps[0];
    hops.push({
      index: wps.length - 1,
      a: [last.y, last.x],
      b: [first.y, first.x],
      bulge: route.closeBulge || 0,
      closing: true,
    });
  }
  return hops;
}

/**
 * Splits one hop's arc at Bézier parameter `t`, keeping the shape.
 *
 * De Casteljau subdivision, then each half's control point read back as a
 * bulge. A bulge can only describe a curve SYMMETRIC about its chord, and
 * half of a symmetric arc is NOT symmetric about the half-chord, so no split
 * is exact — the line shifts a little. Measured worst shift over every split
 * position, as a fraction of the chord: bulge 0.1 → 0.1%, 0.2 → 0.5%,
 * 0.3 → 1.5%, 0.5 → 5.5%, 0.8 → 16%. Deep bends split near an end are the bad
 * case; ordinary ones are invisible. Inserting at bulge 0 and leaving the old
 * bulge alone — what this used to do — was 62% at worst, because it
 * straightened one half and left the other bending just as hard over half the
 * distance.
 *
 * Fitting each half through the midpoint of the stretch it replaces gives
 * bit-identical results; it is the same quadratic. Getting below this would
 * mean storing real asymmetric curves, which would change how every route
 * already drawn is rendered.
 */
export function splitBulge(a, b, bulge, t) {
  const lerp = (u, v) => [u[0] + t * (v[0] - u[0]), u[1] + t * (v[1] - u[1])];
  if (!bulge || dist(a, b) < EPS) return { point: lerp(a, b), first: 0, second: 0 };

  const control = bulgeControl(a, b, bulge);
  const q0 = lerp(a, control);
  const q1 = lerp(control, b);
  const point = lerp(q0, q1);
  return {
    point,
    first: controlToBulge(a, point, q0),
    second: controlToBulge(point, b, q1),
  };
}

/**
 * Which route segment a click landed on, measured against the line AS DRAWN.
 *
 * This is the hit test for inserting a waypoint, and it has to walk the arc
 * rather than the chord. A curved hop bows away from its chord by up to the
 * bulge times the chord length, which dwarfs the few map units of click
 * tolerance — so testing chords meant a click on a visible bend missed
 * entirely (no waypoint could be added to a curve at all) while a click on
 * empty ground where the invisible chord ran hit instead.
 *
 * Returns the hop index, the Bézier parameter along it, and the point on the
 * line itself, so the inserted waypoint lands on the curve instead of
 * wherever the cursor happened to be.
 */
export function nearestRouteSegment(p, route, threshold, samplesPerArc = 24) {
  let best = null;
  for (const hop of routeHops(route)) {
    if (!hop.bulge) {
      const { distance, t } = distanceToSegment(p, hop.a, hop.b);
      if (distance <= threshold && (!best || distance < best.distance)) {
        best = { ...splitBulge(hop.a, hop.b, 0, t), distance, index: hop.index, t, closing: hop.closing };
      }
      continue;
    }
    const arc = arcBetween(hop.a, hop.b, hop.bulge, samplesPerArc);
    for (let s = 1; s < arc.length; s++) {
      const { distance, t } = distanceToSegment(p, arc[s - 1], arc[s]);
      if (distance > threshold || (best && distance >= best.distance)) continue;
      // The sampled position converted back to a Bézier parameter, which is
      // what de Casteljau needs. Not arc length — the two differ on a bend,
      // and splitting at the wrong parameter moves the line.
      const bt = (s - 1 + t) / samplesPerArc;
      best = {
        ...splitBulge(hop.a, hop.b, hop.bulge, bt),
        distance,
        index: hop.index,
        t: bt,
        closing: hop.closing,
      };
    }
  }
  return best;
}

/** Catmull-Rom through every waypoint, for the smooth-spline route mode. */
export function catmullRom(points, samplesPerSpan = 16) {
  if (!points || points.length < 3) return points ? [...points] : [];
  const pad = [points[0], ...points, points[points.length - 1]];
  const out = [points[0]];
  for (let i = 1; i < pad.length - 2; i++) {
    const [p0, p1, p2, p3] = [pad[i - 1], pad[i], pad[i + 1], pad[i + 2]];
    for (let s = 1; s <= samplesPerSpan; s++) {
      const t = s / samplesPerSpan;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push([
        0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t
          + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2
          + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t
          + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2
          + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  return out;
}

/** Axis-aligned box as a closed ring, for rectangle zones. */
export function boxRing(a, b) {
  const [y1, y2] = [Math.min(a[0], b[0]), Math.max(a[0], b[0])];
  const [x1, x2] = [Math.min(a[1], b[1]), Math.max(a[1], b[1])];
  return [[y1, x1], [y1, x2], [y2, x2], [y2, x1]];
}

export function ringBounds(ring) {
  if (!ring?.length) return null;
  let yLo = Infinity;
  let yHi = -Infinity;
  let xLo = Infinity;
  let xHi = -Infinity;
  for (const [y, x] of ring) {
    if (y < yLo) yLo = y;
    if (y > yHi) yHi = y;
    if (x < xLo) xLo = x;
    if (x > xHi) xHi = x;
  }
  return { yLo, yHi, xLo, xHi };
}

/** Cheap reject before the real point-in-polygon test. */
export function inBounds(p, b) {
  return !!b && p[0] >= b.yLo && p[0] <= b.yHi && p[1] >= b.xLo && p[1] <= b.xHi;
}

/**
 * The two loose ends of a route, or null for one too short to have ends.
 * A closed loop has none — it is already joined to itself.
 */
export function routeEnds(route) {
  const wps = route?.waypoints || [];
  if (wps.length < 2 || route.closed) return null;
  return {
    start: [wps[0].y, wps[0].x],
    end: [wps[wps.length - 1].y, wps[wps.length - 1].x],
  };
}

/**
 * How many waypoints, counting inward from the two named ends, lie on top of
 * each other.
 *
 * This is the test for "these two routes genuinely share a stretch", as opposed
 * to "their endpoints happen to be near each other". Two ends touching says
 * nothing — every route drawn near another has that. A run of three or more
 * consecutive coincident points is a shared tail, and it is the only case where
 * dropping one route's copy of those points is safe.
 *
 * Index i steps inward from each route's joining end in lockstep, so a shared
 * stretch is found however the two routes are oriented. The count stops at the
 * first pair that is too far apart — the overlap has to be contiguous from the
 * join, not scattered along the line.
 */
export function overlapRun(a, b, aEnd, bEnd, tolerance) {
  const wa = a?.waypoints || [];
  const wb = b?.waypoints || [];
  if (!wa.length || !wb.length || !(tolerance >= 0)) return 0;

  const fromA = (i) => (aEnd === 'end' ? wa[wa.length - 1 - i] : wa[i]);
  const fromB = (i) => (bEnd === 'start' ? wb[i] : wb[wb.length - 1 - i]);

  const max = Math.min(wa.length, wb.length);
  let k = 0;
  while (k < max) {
    const p = fromA(k);
    const q = fromB(k);
    if (dist([p.y, p.x], [q.y, q.x]) > tolerance) break;
    k += 1;
  }
  return k;
}

/**
 * Which pair of loose ends of these two routes are closest together.
 *
 * The panel's "absorb" used to hardcode A's end onto B's start. When it was
 * B's END that lay near A, that spliced the far end of B into the join and the
 * line shot across the map and doubled back — the join looked like it had
 * eaten both routes rather than continuing one. Picking the nearest pair means
 * the absorb always happens where the two lines actually meet.
 *
 * The winner is the pairing with the LONGEST shared run, not the one whose
 * endpoints are nearest: a long overlap is the thing being merged, and two
 * routes can easily have a closer endpoint pair somewhere that shares nothing.
 * Distance breaks a tie, and end→start breaks that — the natural "carry
 * straight on" reading.
 */
export function bestJoin(a, b, tolerance = 0) {
  const ea = routeEnds(a);
  const eb = routeEnds(b);
  if (!ea || !eb) return null;

  let best = null;
  for (const aEnd of ['end', 'start']) {
    for (const bEnd of ['start', 'end']) {
      const distance = dist(ea[aEnd], eb[bEnd]);
      const overlap = overlapRun(a, b, aEnd, bEnd, tolerance);
      const better = !best
        || overlap > best.overlap
        || (overlap === best.overlap && distance < best.distance);
      if (better) best = { aEnd, bEnd, distance, overlap };
    }
  }
  return best;
}

/**
 * Concatenate route B onto route A so the two named ends meet.
 *
 * `merge` is how many of B's leading waypoints A already has — the shared run
 * found by overlapRun. Those are dropped, so the stretch the two routes have in
 * common appears once instead of twice, and A's copies are the ones kept. Pass
 * the run length, not a boolean: merging exactly one point is only right when
 * the overlap really is one point, and blindly swallowing a vertex that is
 * metres from A's last one silently moves the line.
 *
 * A keeps its name, colour, corridor and rule: it is the route being extended,
 * not a new third thing. B is removed.
 *
 * Bulges belong to the segment ARRIVING at a waypoint, so reversing a run has
 * to shift them one place as well as flipping the order — otherwise every
 * curve in the reversed half bends the wrong way.
 */
export function joinRoutes(routes, aId, aEnd, bId, bEnd, { merge = 1 } = {}) {
  const a = routes.find((r) => r.id === aId);
  const b = routes.find((r) => r.id === bId);
  if (!a || !b || a === b) return routes;

  const reverse = (wps) => {
    const flipped = [...wps].reverse();
    return flipped.map((w, i) => ({
      ...w,
      bulge: i === 0 ? 0 : -(flipped[i - 1].bulge || 0),
    }));
  };

  // Orient both so A's joining end is last and B's is first.
  const headA = aEnd === 'end' ? a.waypoints : reverse(a.waypoints);
  const tailB = bEnd === 'start' ? b.waypoints : reverse(b.waypoints);

  // Anything merged away was A's point too, so the first surviving vertex of B
  // arrives over a hop B already had and keeps that hop's curve. With nothing
  // merged the connecting hop is brand new and carries none.
  const kept = Math.max(0, Math.min(merge, tailB.length));
  const rest = tailB.slice(kept).map((w, i) => (
    i === 0 && kept === 0 ? { ...w, bulge: 0 } : { ...w }
  ));

  const waypoints = [...headA, ...rest];

  return routes
    .map((r) => (r.id === aId ? { ...r, waypoints, closed: false } : r))
    .filter((r) => r.id !== bId);
}
