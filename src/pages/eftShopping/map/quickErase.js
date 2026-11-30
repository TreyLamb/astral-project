// Quick erase (Trey, 2026-11-24): "click it and then have it ask me if i want to erase zones, routes, and
// anything else that may have been changed in the session, then hit yes or no."
//
// What counts as "changed in the session" is the map's scratch layer: zones and routes (held in memory
// only, see scratchRead in eftMapStorage.js), the filter ticks and the search box. Pinned markers persist
// between sessions, so they are offered but not ticked. Things he built on purpose to keep (waypoints,
// saved routes, presets, favorites, found marks) are never erased here and the dialog says so.

export const KEPT = ['your waypoints', 'saved routes', 'presets', 'favorites', 'found marks'];

function sameSet(a, b) {
  if (a.size !== b.size) return false;
  for (const v of a) if (!b.has(v)) return false;
  return true;
}

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * The rows of the dialog, in order. Only rows with something to erase are returned, so an empty list
 * means there is nothing to do.
 */
export function eraseItems({ zones = 0, routes = 0, visibleCats, defaultCats, search = '', pinned = 0, hot = 0 }) {
  const items = [];
  if (zones) items.push({ key: 'zones', label: 'Zones', detail: plural(zones, 'zone'), checked: true });
  if (routes) items.push({ key: 'routes', label: 'Routes', detail: plural(routes, 'route'), checked: true });
  if (visibleCats && defaultCats && !sameSet(visibleCats, defaultCats)) {
    items.push({
      key: 'filters',
      label: 'Filters',
      detail: `back to your starred default (${defaultCats.size} on, now ${visibleCats.size})`,
      checked: true,
    });
  }
  if (search.trim()) items.push({ key: 'search', label: 'Search', detail: `clear “${search.trim()}”`, checked: true });
  if (pinned) {
    items.push({
      key: 'pinned',
      label: 'Pinned markers',
      detail: `${plural(pinned, 'marker')} kept on screen; these carry over between sessions`,
      checked: false,
    });
  }
  if (hot) {
    items.push({
      key: 'hot',
      label: 'Super-highlights',
      detail: `${plural(hot, 'marker')} drawn red on top; these carry over between sessions`,
      checked: false,
    });
  }
  return items;
}

/** "zones, routes and filters" */
export function describeErased(keys, items) {
  const names = items.filter((i) => keys.includes(i.key)).map((i) => i.label.toLowerCase());
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}
