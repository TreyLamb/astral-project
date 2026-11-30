// Per-map persisted state for the map tab.
//
// Everything is keyed by map (`woods`, `customs`, …) because zones, routes and
// found-markers are meaningless across maps. Calibration lives here too rather
// than in the committed config: it is a correction the user can improve at any
// time, and baking it into the repo would mean a rebuild to nudge a landmark.

const P = 'eftmap_';

const KEY = {
  calibration: (map) => `${P}cal_${map}_v1`,
  zones: (map) => `${P}zones_${map}_v1`,
  routes: (map) => `${P}routes_${map}_v1`,
  found: (map) => `${P}found_${map}_v1`,
  pinned: (map) => `${P}pinned_${map}_v1`,
  hot: (map) => `${P}hot_${map}_v1`,
  waypoints: (map) => `${P}waypoints_${map}_v1`,
  presets: (map) => `${P}presets_${map}_v1`,
  // One-time flag: has this map's presets already been backfilled with the
  // isDefault-flagged preset that replaced the old hardcoded DEFAULT_ON set?
  // See migrateDefaultPreset in MapView.jsx.
  presetsDefaultMigrated: (map) => `${P}presetsdefmig_${map}_v1`,
  prefs: `${P}prefs_v2`,
  // Not per-map: each entry carries its own mapKey, and the common read is
  // "everything I have saved" on sign-in.
  savedRoutes: `${P}savedroutes_v1`,
  // Not per-map either: mapgenie's category ids are game-wide, so a category
  // favourited on Woods is the same favourite on every map that has it.
  favorites: `${P}favorites_v1`,
  // The "My Quests" layer's list: quest ids in screenshot order. Not per-map, because the in-game list is not.
  questLayer: `${P}questlayer_v1`,
};

// v2 reset the key deliberately: the v1 defaults (big markers, every category
// on, stat strip always visible) were the wrong starting point and merging new
// keys into an old object would have left them in place.
export const DEFAULT_PREFS = {
  lastMap: 'woods',
  corridorRadius: 40,
  showFound: true,
  markerSize: 'normal',
  // Zoom at which pins become an exact dot plus a name.
  detailZoom: 15,
  // Off entirely. The strip was permanent furniture on a page whose whole point
  // is the map; it lives behind this switch in case it is ever wanted.
  showStats: false,
  railOpen: true,
  toolbarOpen: true,
  // Per-panel collapse state, so a folded panel stays folded.
  panels: { filters: true, waypoints: false, zones: false, routes: false, manifest: true, presets: false },
  // The floating mini shopping-list window. Starts closed and centred-ish —
  // position/size are then whatever the user last dragged/resized it to.
  shoppingListOpen: false,
  shoppingListTab: 'raid',
  shoppingListPos: { x: 420, y: 60 },
  shoppingListSize: { w: 320, h: 420 },
  // The "My Quests" layer: flipping it on shows only the listed quests' spots; nothing else changes.
  questLayerOn: false,
  // "Pins only" (Trey, 2026-11-29): hide every unpinned marker without touching the category ticks, so the
  // spots he searched for and pinned (plus waypoints, zones and routes) are all that is left. A search still
  // shows its hits so he can keep pinning.
  pinsOnly: false,
};

/**
 * Changing a default is a no-op for anyone who has already used the page: every
 * one of these is persisted, and a stored value always beats a default. That
 * has now silently swallowed three separate default changes, and it is
 * per-origin, so localhost looks correct while the deployed site does not.
 *
 * Bumping PREFS_REV re-applies the listed keys from DEFAULT_PREFS exactly once.
 * Only list a key when the default genuinely moved — this overwrites whatever
 * the user had, which is right for "the default changed under them" and wrong
 * for anything they deliberately chose.
 */
const PREFS_REV = 2;
const REV_RESETS = {
  1: ['markerSize', 'detailZoom'],
  // The band moved 12/13/14 -> 13/14/15 and the default went 13 -> 15. Anyone
  // who used the page on rev 1 has a stored 13, which is a valid value in the
  // new band and so would otherwise look deliberate and never move.
  2: ['detailZoom'],
};

function applyPrefsRev(prefs) {
  const from = Number(prefs.__rev) || 0;
  if (from >= PREFS_REV) return prefs;
  const next = { ...prefs };
  for (let rev = from + 1; rev <= PREFS_REV; rev++) {
    for (const key of REV_RESETS[rev] || []) next[key] = structuredClone(DEFAULT_PREFS[key]);
  }
  next.__rev = PREFS_REV;
  return next;
}

/**
 * The detail-zoom band has moved twice (12/13/14 -> 13/14/15 -> 14/15/16). A
 * stored value below the current band is no longer on the control, so it would
 * leave nothing selected while still taking effect. Raised to the lowest
 * offered step instead of reset through PREFS_REV, which would also stomp Off.
 */
const MIN_DETAIL_ZOOM = 14;

function normalisePrefs(prefs) {
  const z = Number(prefs.detailZoom);
  // >= 90 is the Off sentinel — a deliberate choice, not a stale one.
  if (Number.isFinite(z) && z < MIN_DETAIL_ZOOM) return { ...prefs, detailZoom: MIN_DETAIL_ZOOM };
  return prefs;
}

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return structuredClone(fallback);
    const parsed = JSON.parse(raw);
    if (parsed === null || parsed === undefined) return structuredClone(fallback);
    // `typeof null === 'object'` in JS, so a `null` fallback (getPresets,
    // getCalibration — used to mean "never set" as distinct from "cleared")
    // used to slip through this check too. Spreading a real ARRAY into an
    // object (`{ ...null, ...parsedArray }`) silently turns it into
    // `{"0": ..., "1": ...}` — found via presets doing exactly that on every
    // read after the first write. A `null` fallback has no keys to backfill
    // anyway, so it should just return `parsed` as-is, same as any other
    // non-object fallback.
    if (fallback !== null && !Array.isArray(fallback) && typeof fallback === 'object') {
      return { ...structuredClone(fallback), ...parsed };
    }
    return parsed;
  } catch {
    return structuredClone(fallback);
  }
}

/**
 * Routes and zones are NOT persisted at all — they live in memory and go with
 * the page.
 *
 * They are the plan for the raid you are about to run, not a fixture of the
 * map, and having last week's lines and boxes draped over every visit was
 * clutter. sessionStorage was the first attempt and was wrong for the same
 * reason localStorage was, just at a smaller scale: it survives a reload, and
 * a reload is exactly where you expect a scratch layer to reset.
 *
 * Kept in a module-level store rather than component state so switching map
 * and switching back does not lose anything mid-session. Reloading does.
 *
 * The saved library IS persisted — that is the durable home for a plan worth
 * keeping, and the reason Save exists.
 */
const scratch = new Map();

function scratchRead(key, fallback) {
  return scratch.has(key) ? structuredClone(scratch.get(key)) : structuredClone(fallback);
}

function scratchWrite(key, value) {
  scratch.set(key, structuredClone(value));
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode or quota — the session still works, it just won't persist */
  }
}

export const MapStore = {
  getPrefs: () => {
    const stored = read(KEY.prefs, DEFAULT_PREFS);
    const migrated = normalisePrefs(applyPrefsRev(stored));
    if (migrated !== stored) write(KEY.prefs, migrated);
    return migrated;
  },
  setPrefs: (v) => write(KEY.prefs, { ...v, __rev: PREFS_REV }),

  // null means "never calibrated" — the UI must say so rather than silently
  // presenting an auto-fit as though it were accurate.
  getCalibration: (map) => read(KEY.calibration(map), null),
  setCalibration: (map, v) => write(KEY.calibration(map), v),
  clearCalibration: (map) => {
    try { localStorage.removeItem(KEY.calibration(map)); } catch { /* nothing to do */ }
  },

  // Scratch, not saved: a zone is part of the plan for one raid. Save a route
  // to keep its zones with it.
  getZones: (map) => scratchRead(KEY.zones(map), []),
  setZones: (map, v) => scratchWrite(KEY.zones(map), v),

  // Scratch — see scratchRead above. Save one to the library to keep it.
  getRoutes: (map) => scratchRead(KEY.routes(map), []),
  setRoutes: (map, v) => scratchWrite(KEY.routes(map), v),

  // { [markerId]: true }
  getFound: (map) => read(KEY.found(map), {}),
  setFound: (map, v) => write(KEY.found(map), v),

  // { [markerId]: true } — markers held on the map regardless of their category
  // filter. Persisted per map, like found.
  getPinned: (map) => read(KEY.pinned(map), {}),
  setPinned: (map, v) => write(KEY.pinned(map), v),

  // { [markerId]: true } — super-highlighted markers: drawn bright red with a cyan outline, on top of every
  // other icon, and kept on the map whatever the filters say (Trey, 2026-11-29). Per map, like pinned.
  getHot: (map) => read(KEY.hot(map), {}),
  setHot: (map, v) => write(KEY.hot(map), v),

  // null means "never seeded", which is distinct from "the user deleted them
  // all" — only the first case gets the starter preset.
  getPresets: (map) => {
    const p = read(KEY.presets(map), null);
    if (Array.isArray(p)) return p;
    // An object keyed "0","1",… is an array that was spread into `{}` by an
    // old write; recover it rather than letting `.findIndex` throw on load.
    if (p && typeof p === 'object') {
      const vals = Object.keys(p).filter((k) => /^\d+$/.test(k)).sort((a, b) => a - b).map((k) => p[k]);
      return vals.length ? vals : null;
    }
    return null;
  },
  setPresets: (map, v) => write(KEY.presets(map), v),

  // Category ids in the order they were favourited; drawn as the first group
  // of the filter list.
  getFavorites: () => {
    const v = read(KEY.favorites, []);
    return Array.isArray(v) ? v.filter((id) => Number.isFinite(Number(id))).map(Number) : [];
  },
  setFavorites: (v) => write(KEY.favorites, v),

  getPresetsDefaultMigrated: (map) => read(KEY.presetsDefaultMigrated(map), false),
  setPresetsDefaultMigrated: (map, v) => write(KEY.presetsDefaultMigrated(map), v),

  // The user's own pins. Mirrored to Firestore when signed in (see
  // eftMapFirestore.js) — localStorage stays the offline copy so the map still
  // works signed out, exactly like every other slice here.
  getWaypoints: (map) => read(KEY.waypoints(map), []),
  setWaypoints: (map, v) => write(KEY.waypoints(map), v),

  // The saved-route library. Same deal as waypoints: localStorage is the
  // offline copy, Firestore carries it between machines.
  getSavedRoutes: () => read(KEY.savedRoutes, []),
  setSavedRoutes: (v) => write(KEY.savedRoutes, v),

  // { ids: [quest id...], at: ms }. Firestore mirrors it (eftMapFirestore: questLayer).
  getQuestLayer: () => read(KEY.questLayer, { ids: [], at: 0 }),
  setQuestLayer: (v) => write(KEY.questLayer, v),
};

export function exportMapData(mapKeys) {
  return JSON.stringify({
    format: 'eftmap-backup',
    version: 1,
    exportedAt: new Date().toISOString(),
    prefs: MapStore.getPrefs(),
    maps: Object.fromEntries(mapKeys.map((m) => [m, {
      calibration: MapStore.getCalibration(m),
      zones: MapStore.getZones(m),
      routes: MapStore.getRoutes(m),
      found: MapStore.getFound(m),
      pinned: MapStore.getPinned(m),
      hot: MapStore.getHot(m),
      presets: MapStore.getPresets(m),
      waypoints: MapStore.getWaypoints(m),
    }])),
    savedRoutes: MapStore.getSavedRoutes(),
  }, null, 2);
}

export function importMapData(json) {
  let parsed;
  try {
    parsed = JSON.parse(json);
  } catch {
    return { ok: false, error: 'That is not valid JSON.' };
  }
  if (parsed?.format !== 'eftmap-backup' || !parsed.maps) {
    return { ok: false, error: 'Not an EFT map backup file.' };
  }
  if (parsed.prefs) MapStore.setPrefs(parsed.prefs);
  if (parsed.savedRoutes) MapStore.setSavedRoutes(parsed.savedRoutes);
  const restored = [];
  for (const [map, data] of Object.entries(parsed.maps)) {
    if (data.calibration) MapStore.setCalibration(map, data.calibration);
    if (data.zones) MapStore.setZones(map, data.zones);
    if (data.routes) MapStore.setRoutes(map, data.routes);
    if (data.found) MapStore.setFound(map, data.found);
    if (data.pinned) MapStore.setPinned(map, data.pinned);
    if (data.hot) MapStore.setHot(map, data.hot);
    if (data.presets) MapStore.setPresets(map, data.presets);
    if (data.waypoints) MapStore.setWaypoints(map, data.waypoints);
    restored.push(map);
  }
  return { ok: true, maps: restored };
}
