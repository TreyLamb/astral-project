// Marker visibility. THE ROUTE SPEC IS TREY'S, RESTATED 2026-11-29 AFTER IT HAD DRIFTED; DO NOT REDESIGN IT.
//
// Trey, verbatim: "When no route exists, the map filters are the source. When a route exists, the map filters
// stay the same, but i have the sub filters i can change if i want. When a route exists i want the rest of the
// map to not show anything outside the range of my route ... i want a setting that will show everything
// regardless of if the route exists (a setting within the route ...) so i can choose any combination of these
// settings. 'minimal' is a useless setting [name]. Maximal is the same as inherit. I will never use a real
// maximal, so inherit is the only one i would use, and that's the map FILTERS."
//
// The route switched ON governs the map, being edited or not (with several ON, the one opened most recently;
// OFF releases the map). At any width, 0 m included (nothing is inside). Its settings, each independent:
//
//   Inside the route   'only'    = "Custom" (DEFAULT, Trey 2026-11-29): the route's own category picks decide;
//                      a new route's picks start as a copy of the map ticks. The map ticks are untouched.
//                      'inherit' = "Map filters": the map-wide category ticks decide.
//   Outside the route  'hide' (DEFAULT): nothing is shown outside the corridor.
//                      'show': outside the corridor the map works as if there were no route (zones, then the
//                      map-wide ticks).
//   Locked doors       'exclude' = "Leave out" (DEFAULT) or 'include': inside the corridor, leave out markers behind a locked
//                      door / needing a key (Trey, 2026-11-29: "another setting within the route, to include
//                      icons behind locked doors"). Known from mapgenie's descriptions only; see needsKey().
//
// EXTRACTS (Extraction + Transit), BTR STOPS and MINES are ALWAYS decided by the map filter ticks alone, route or not, zone or not
// (Trey, 2026-11-29: "Extracts should ALWAYS show regardless of route filter. that's going to be ALWAYS
// controlled by map filter"). `isExtractCategory()` names them; MapView passes their ids as `mapOnlyCategories`.
// Pins and search hits are shown whatever these say (MapView). No route or a hidden (OFF) route: the map
// filters (and zones) are the source, exactly as before. A route stored with the retired 'all'
// ("maximal") mode is read as 'inherit'.
//
// Zones are a separate, lower tier: inside a zone, 'inherit' = map filters, 'only' = the zone's own picks,
// 'all' = every category. The route beats the zone inside its corridor.
//
// Resolution is per marker and returns WHICH tier decided, so the UI can
// explain why something is hidden rather than leaving the user guessing.

import {
  pointInPolygon, distanceToPolyline, ringBounds, inBounds,
} from './eftMapGeometry';

export const ZONE_MODES = [
  { value: 'inherit', label: 'Map filters', hint: 'Inside this zone, show what the map filters show' },
  { value: 'only', label: 'Custom', hint: 'Inside this zone, show only the categories picked below' },
  { value: 'all', label: 'Everything', hint: 'Inside this zone, show every category, ignoring the map filters' },
];

export const ROUTE_MODES = [
  { value: 'inherit', label: 'Map filters', hint: 'Inside the route, show what the map filters show' },
  { value: 'only', label: 'Custom', hint: 'Inside the route, show only the categories picked below. The map filters are not changed.' },
];

export const ROUTE_OUTSIDE = [
  { value: 'hide', label: 'Hide', hint: 'Show nothing outside the route (pins and search hits still show)' },
  { value: 'show', label: 'Show', hint: 'Outside the route, the map works as if there were no route' },
];

export const ROUTE_LOCKED = [
  { value: 'include', label: 'Include', hint: 'Markers behind a locked door or needing a key show like any other' },
  { value: 'exclude', label: 'Leave out', hint: 'Inside the route, hide markers behind a locked door or needing a key' },
];

/** Extraction and Transit categories, matched on mapgenie's icon (ids are mapgenie's and have moved before). */
export const isExtractCategory = (category) => category?.icon === 'exit' || category?.icon === 'transit';

/** Mines: like extracts, never hidden by a route or zone, and always on at load (Trey, 2026-11-29). */
export const isMineCategory = (category) => category?.icon === 'minefield';

/**
 * BTR stops: a way off the map like an extract, so a route never hides them; the map filter tick alone decides
 * (Trey, 2026-11-29, on Lighthouse: "either BTR stops still aren't programmed in or they aren't showing up along
 * my route even though they should"). They are ordinary categories to a route's Custom picks no longer.
 */
export const isBtrCategory = (category) => category?.icon === 'btr_stop';

/** A stored route's settings, with the defaults and the retired 'all' mode folded in. */
export function routeSettings(route) {
  // A stored 'inherit' or the retired 'all' is Map filters; no mode at all takes the default, Custom.
  const stored = route?.rule?.mode;
  const mode = stored === 'inherit' || stored === 'all' ? 'inherit' : 'only';
  return {
    rule: { ...(route?.rule || {}), mode, categories: route?.rule?.categories || [] },
    outside: route?.outside === 'show' ? 'show' : 'hide',
    locked: route?.locked === 'include' ? 'include' : 'exclude',
  };
}

/**
 * Is a marker behind a locked door / does it need a key (Trey, 2026-11-29)? mapgenie says so in two ways: the
 * description links to the locked-door marker itself ("Inside the [Locked Room](...locationIds=25092)"), or it
 * names a key ("Requires the Machinery Key", "**Key Required:** RB-ORB1"). "Key Required: No/None/??" is not.
 * Partial by nature: loot in a locked room that mapgenie never described as such cannot be known.
 */
export function needsKey(marker, lockedDoorIds) {
  const d = marker?.desc || '';
  if (!d) return false;
  for (const m of d.matchAll(/locationIds=(\d+)/g)) if (lockedDoorIds.has(Number(m[1]))) return true;
  if (/\*\*Key Required:\*\*\s*(no|none|n\/a|-|\?+)?\s*(\n|$)/i.test(d)) return false;
  return /\*\*Key Required:\*\*\s*\S/i.test(d) || /\brequires?\b[^.\n]{0,40}\bkey(card)?\b/i.test(d);
}

const asSet = (v) => (v instanceof Set ? v : new Set(v || []));

function applyRule(rule, catId, globalVisible) {
  if (!rule || rule.mode === 'inherit') return globalVisible.has(catId);
  if (rule.mode === 'all') return true;
  return asSet(rule.categories).has(catId);
}

/**
 * Precomputes the per-zone bounding boxes and the route polyline once, so the
 * per-marker loop stays a handful of arithmetic ops. With ~900 markers and a
 * few zones this runs comfortably inside a single render.
 */
export function makeResolver({ globalCategories, zones, route, mapOnlyCategories }) {
  const globalVisible = asSet(globalCategories);
  const mapOnly = asSet(mapOnlyCategories);

  // Reversed so the LAST zone in the list is tested first: the list is shown
  // top-down in the UI and the topmost zone wins an overlap, which matches how
  // layers behave everywhere else.
  const activeZones = [...(zones || [])]
    .filter((z) => z.ring?.length >= 3 && !z.hidden)
    .reverse()
    .map((z) => ({ ...z, bounds: ringBounds(z.ring) }));

  const corridor = route?.polyline?.length && route.radius >= 0
    ? { polyline: route.polyline, radius: route.radius, ...routeSettings(route) }
    : null;

  return function resolve(point, catId, locked = false) {
    if (mapOnly.has(catId)) {
      // Still placed along the route when it is in the corridor, so the "what you pass" list keeps it.
      const hit = corridor ? distanceToPolyline(point, corridor.polyline) : null;
      const onRoute = hit && hit.distance <= corridor.radius;
      return {
        visible: globalVisible.has(catId),
        scope: onRoute ? 'route' : 'global',
        ...(onRoute ? { along: hit.along, offRoute: hit.distance } : {}),
      };
    }
    if (corridor) {
      const hit = distanceToPolyline(point, corridor.polyline);
      if (hit && hit.distance <= corridor.radius) {
        return {
          visible: !(locked && corridor.locked === 'exclude') && applyRule(corridor.rule, catId, globalVisible),
          scope: 'route',
          along: hit.along,
          offRoute: hit.distance,
        };
      }
      if (corridor.outside === 'hide') return { visible: false, scope: 'outside' };
    }

    for (const zone of activeZones) {
      if (!inBounds(point, zone.bounds)) continue;
      if (!pointInPolygon(point, zone.ring)) continue;
      return {
        visible: applyRule(zone.rule, catId, globalVisible),
        scope: 'zone',
        zoneId: zone.id,
        zoneName: zone.name,
      };
    }

    return { visible: globalVisible.has(catId), scope: 'global' };
  };
}

/**
 * Runs every marker through the resolver.
 *
 * Hidden markers are counted rather than returned — the counts drive the "42
 * hidden by this zone" hints that stop the nested filters from feeling like
 * things are silently disappearing.
 */
export function resolveMarkers(markers, opts) {
  const resolve = makeResolver(opts);
  const visible = [];
  const hidden = { total: 0, byScope: { route: 0, outside: 0, zone: 0, global: 0, picked: 0 } };
  // Icons right-clicked away on the governing route (Trey, 2026-11-29). All or nothing: while `hideClicked` is
  // on every one of them is hidden, whatever its category, extracts and mines included (he chose each one).
  const picked = opts?.route && opts.route.hideClicked !== false ? new Set(opts.route.clickedIds || []) : null;

  for (const m of markers || []) {
    if (picked?.has(m.id)) { hidden.total += 1; hidden.byScope.picked += 1; continue; }
    const point = [m.y, m.x];
    const r = resolve(point, m.cat, !!m.locked);
    if (r.visible) {
      visible.push(r.scope === 'route' ? { ...m, along: r.along, offRoute: r.offRoute } : m);
    } else {
      hidden.total += 1;
      hidden.byScope[r.scope] += 1;
    }
  }

  return { visible, hidden };
}

/**
 * Everything the route passes, ordered by when you reach it rather than by how
 * close it is. This is the part neither the wiki nor mapgenie offers.
 *
 * `metresPerUnit` converts map units to in-game metres; when the map has no
 * transform it stays null and the caller must present distances as unitless
 * rather than inventing metres.
 */
export function routeManifest(markers, opts, { metresPerUnit = null, speeds = [] } = {}) {
  const { visible } = resolveMarkers(markers, opts);
  const onRoute = visible
    .filter((m) => m.along !== undefined)
    .sort((a, b) => a.along - b.along);

  const toM = (u) => (metresPerUnit == null ? null : u * metresPerUnit);

  const rows = onRoute.map((m) => ({
    ...m,
    alongMetres: toM(m.along),
    offRouteMetres: toM(m.offRoute),
  }));

  const totalUnits = opts.route?.polyline?.length
    ? opts.route.polyline.reduce((sum, p, i, arr) => (
      i ? sum + Math.hypot(p[0] - arr[i - 1][0], p[1] - arr[i - 1][1]) : 0
    ), 0)
    : 0;
  const totalMetres = toM(totalUnits);

  return {
    rows,
    totalUnits,
    totalMetres,
    // Speeds come straight from the source's own movement table, so the
    // estimates match what the game actually does rather than a guess.
    times: totalMetres == null ? [] : speeds.map((s) => ({
      name: s.name,
      seconds: s.speedMps ? totalMetres / s.speedMps : null,
    })),
  };
}

/** Category ids present in a set of markers, for "only what's actually here". */
export function categoriesPresent(markers) {
  return new Set((markers || []).map((m) => m.cat));
}
