/**
 * Your own markers: a waypoint given a category IS a marker of that category.
 *
 * Trey, 2026-11-29, standing by two PC blocks mapgenie did not have: "guess its time to add a way for me to add
 * my own icons that will be saved into the database permanently". Waypoints already save to his account
 * (users/{uid}/eft_waypoints, plus localStorage) and already carried a category, but the category only coloured the
 * pin. Now a waypoint with a category joins the map data as an ordinary marker: drawn with that category's icon,
 * shown and hidden by its filter tick, inside routes and zones, found by search, pinnable, markable as found.
 * A waypoint with no category stays a plain pin that always shows.
 */

export const MY_MARKER_NOTE = '**Note:** Your own marker, saved to your account.';

/** The category a waypoint belongs to on this map, or null for a plain pin. */
export function myMarkerCategory(record, waypoint) {
  if (!record || !waypoint?.catId) return null;
  return record.categories.find((c) => String(c.id) === String(waypoint.catId)) || null;
}

/**
 * The map record with every categorised waypoint added as a marker. `skipId` leaves out the one being moved,
 * whose draggable draft stands in for it. Never mutates the record.
 */
export function withMyMarkers(record, waypoints, skipId = null) {
  if (!record) return record;
  const added = new Map();
  const markers = [];
  for (const wp of waypoints || []) {
    if (wp.id === skipId || wp.lat == null || wp.lng == null) continue;
    const cat = myMarkerCategory(record, wp);
    if (!cat) continue;
    markers.push({
      id: wp.id, cat: cat.id, title: wp.name || cat.title, desc: MY_MARKER_NOTE, lat: wp.lat, lng: wp.lng, mine: true,
    });
    added.set(cat.id, (added.get(cat.id) || 0) + 1);
  }
  if (!markers.length) return record;
  return {
    ...record,
    categories: record.categories.map((c) => (added.has(c.id) ? { ...c, count: (c.count || 0) + added.get(c.id) } : c)),
    markers: [...record.markers, ...markers],
  };
}
