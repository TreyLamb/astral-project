import { useState, useEffect, useMemo, useCallback, useRef } from 'react';

import MapCanvas from '../map/MapCanvas';
import mapConfigFile from '../map/data/mapConfig.json';
import { MapStore } from '../map/eftMapStorage';
import {
  autoFit, solveFromPairs, calibrationError, project,
  metresPerMapUnit, metresPerSourceUnit,
} from '../map/eftMapProject';
import { resolveMarkers, routeManifest, needsKey, isExtractCategory, isMineCategory, isBtrCategory } from '../map/eftMapFilters';
import { markerSearchText, searchMatcher } from '../map/eftMapSearch';
import { readQuestNames, questSpots, buildLayer } from '../map/eftQuestLayer';
import { withGameSpots } from '../map/eftGameSpots';
import { withMyMarkers, myMarkerCategory } from '../map/eftMyMarkers';
import { readScreenshotLines, imageFrom } from '../map/questScreenshot';
import QuestLayerPanel from '../map/QuestLayerPanel';
import { useMapDrawing, routePolyline } from '../map/useMapDrawing';
import { isLiveMap, withMap } from '../map/mapSafety';
import { ZonePanel, RoutePanel, ManifestPanel, CatIcon } from '../map/MapSidePanels';
import FloatingShoppingList from '../map/FloatingShoppingList';
import QuickEraseDialog from '../map/QuickEraseDialog';
import { eraseItems, describeErased } from '../map/quickErase';
import {
  fetchWaypoints, saveWaypoint, deleteWaypoint, pushWaypoints, mergeWaypoints,
  fetchSavedRoutes, pushSavedRoutes, fetchQuestLayer, saveQuestLayer,
} from '../map/eftMapFirestore';
import { mergeSaved } from '../map/eftRouteLibrary';
import { useAuth } from '../../../AuthContext';
import { Panel, Stat, Seg } from '../EftBits';
import { useEft } from '../eftContext';

// Marker files are committed per map and code-split, so only the map you open
// is ever downloaded. Maps without a file are scaffolded placeholders.
const MARKER_FILES = import.meta.glob('../map/data/markers/*.json');
const markerLoader = (key) => MARKER_FILES[`../map/data/markers/${key}.json`];

const MAPS = mapConfigFile.maps;

// Which key opens which door, keyed by the same marker ids as the file above. One file for
// every map (170 KB) rather than 12, because it is small next to a single map's markers and
// the join it carries is built across all of them at once — see `npm run eft:locks`.
// Dynamically imported so it stays out of the app shell.
let lockIndexPromise = null;
const loadLockIndex = () => {
  if (!lockIndexPromise) {
    lockIndexPromise = import('../data/lockIndex.json')
      .then((mod) => mod.default || mod)
      .catch(() => ({ maps: {} }));
  }
  return lockIndexPromise;
};

// Quest markers whose quest BSG has renamed since mapgenie drew them, joined to the current name
// (`npm run eft:markerquests`). Same shape and loading as the lock index above.
// BTR stops and quest zones that only exist in game coordinates, converted onto mapgenie's basemaps
// (`npm run eft:gamespots`, map/eftGameSpots.js). A failed load just means the map shows what mapgenie has.
let gameSpotsPromise = null;
const loadGameSpots = () => {
  if (!gameSpotsPromise) {
    gameSpotsPromise = import('../data/gameSpots.json')
      .then((mod) => mod.default || mod)
      .catch(() => ({ maps: {} }));
  }
  return gameSpotsPromise;
};

let markerQuestsPromise = null;
const loadMarkerQuests = () => {
  if (!markerQuestsPromise) {
    markerQuestsPromise = import('../data/markerQuests.json')
      .then((mod) => mod.default || mod)
      .catch(() => ({ maps: {} }));
  }
  return markerQuestsPromise;
};

// Every quest's name and map, for reading a quest-list screenshot. ~330 KB, so only fetched once the
// "My Quests" layer is in use.
let questIndexPromise = null;
const loadQuestIndex = () => {
  if (!questIndexPromise) {
    questIndexPromise = import('../data/questIndex.json')
      .then((mod) => mod.default || mod)
      .then((qi) => (Array.isArray(qi) ? qi : Object.values(qi.quests || {})))
      .catch(() => []);
  }
  return questIndexPromise;
};

// Which maps each quest's objectives name (~90 KB), so a two-map quest says what it needs on this one.
let questMapsPromise = null;
const loadQuestMaps = () => {
  if (!questMapsPromise) {
    questMapsPromise = import('../data/questMaps.json')
      .then((mod) => (mod.default || mod).quests || {})
      .catch(() => ({}));
  }
  return questMapsPromise;
};

// Opening a map with all ~40 categories on is an unreadable wall of pins. Extraction and
// Location are the orientation layer and seed the starter preset. BTR Stop and Locked Door
// were added to this list in September and Trey did not want them auto-on — see NEVER_SEEDED.
//
// Trey, 2026-09-22: these were never supposed to live as a hardcoded JS constant that only an
// agent could change — "the only filters that are auto-selected should be ones that are set
// within a preset." So this list is ONLY the seed data now: it seeds the starter preset for a
// first-time user (below). Nothing is ever folded into a preset the user already has.
// What actually auto-applies on load is `defaultVisibleFromPresets` — the union of every
// preset with `isDefault: true` — which the user can see, edit, and turn off entirely from the
// Presets panel (the ★ on each preset row). visibleCats itself is still never persisted
// directly: anything turned on ad hoc during a session is gone on the next reload, same as
// before.
const DEFAULT_ON = new Set(['Extraction', 'Location']);

// Trey, 2026-10-13: BTR Stop and Locked Door were still switching themselves on at load, against
// his rule that only what a preset holds auto-selects. The 09-22 migration had copied them into
// his stored "Default view" preset. They are removed from that seed preset once (migration v2) and
// the migration no longer folds any category in — an existing preset is never added to by us.
const NEVER_SEEDED = new Set(['BTR Stop', 'Locked Door']);
const MIGRATION_VERSION = 2;

/**
 * The Mine category is the one place on this map where trusting the pins can actually get you
 * killed, so it is labelled rather than left to look complete.
 *
 * Trey, 2026-09-11: "on streets of tarkov we have '3' map pins and around one building on the map
 * there's a lot of 'red' warning symbols that are static ON the map. those are the real mines...
 * there's TONS of mines around this building and they aren't marked by pins."
 *
 * He is right, and it was verified: our snapshot matches mapgenie's own declared count exactly on
 * every map, so nothing is being dropped on our side - mapgenie simply publishes 3 mine pins for
 * Streets against 63 for Shoreline, 15 for Lighthouse and 8 for Ground Zero. Fetching the basemap
 * tile underneath the Streets pins shows four red-and-white hazard triangles in that single tile
 * with the nearest pin ~150px away from any of them. The pins mark individual devices somebody
 * bothered to plot; the drawn triangles are the actual minefield.
 *
 * No better source exists right now: tarkov.dev (whose `maps.hazards` field is the natural home
 * for this) is still returning "GraphQL server unavailable", and SPT's location base.json carries
 * no minefield keys at all on tarkovstreets, lighthouse or shoreline - the colliders live in the
 * Unity scene, which SPT does not mirror. If tarkov.dev comes back, wire `hazards` in and delete
 * this note.
 */
const MINE_WARNING = 'INCOMPLETE - do not trust the pin count. These are individual mines mapgenie '
  + 'happened to plot, not the minefield boundary, and its coverage is wildly uneven (Shoreline 63 '
  + 'pins, Streets 3). The real extent is the red-and-white hazard triangles DRAWN INTO the map '
  + 'imagery. Trust those, not these pins. Checked 2026-09-11: tarkov.dev is down and SPT has no '
  + 'minefield data, so there is no better source yet.';
const defaultVisible = (categories) => new Set(
  (categories || []).filter((c) => DEFAULT_ON.has(c.title)).map((c) => c.id),
);

// The union of every preset flagged `isDefault` is what actually auto-applies when the map
// loads — see the comment on DEFAULT_ON above. Filtered against this map's real category ids
// so a stale id from a preset saved under a different snapshot never sneaks in silently.
// Mines are ALWAYS on at load, on every map, preset or not (Trey, 2026-11-29: "Just make mines always default
// to on for every filter"), the one exception to "only what a preset holds auto-selects". None still clears them.
const defaultVisibleFromPresets = (presetList, categories) => {
  const validIds = new Set((categories || []).map((c) => c.id));
  const ids = new Set((categories || []).filter(isMineCategory).map((c) => c.id));
  for (const p of presetList || []) {
    if (!p.isDefault) continue;
    for (const id of p.categories || []) if (validIds.has(id)) ids.add(id);
  }
  return ids;
};

// Presets are ours, not the source's. mapgenie ships exactly one per map
// ("Extracts + PMC Spawns") and spawn points are not what this map gets opened
// for, so the starter preset is the same set the filters used to hardcode as
// defaults — now living as an ordinary, editable, isDefault-flagged preset.
const seedPresets = (categories) => [{
  id: 'seed-extract-location',
  title: 'Default view',
  categories: [...defaultVisible(categories)],
  isDefault: true,
}];

// One-time backfill for a map the user already had presets on before `isDefault` existed:
// fold the categories that used to be hardcoded into whichever preset used to play that role
// (matched by the seed's own id), or add a fresh one if that preset was renamed/deleted, then
// flag it default. Gated on MapStore's per-map `presetsDefaultMigrated` flag rather than "does
// any preset already have isDefault" — a user who deliberately un-defaults every preset (to
// mean "nothing auto-selects") must have that choice survive a reload, not get re-migrated.
const migrateDefaultPreset = (stored, categories) => {
  const strip = new Set((categories || []).filter((c) => NEVER_SEEDED.has(c.title)).map((c) => c.id));
  if (!strip.size) return stored;
  return stored.map((p) => (p.id === 'seed-extract-location'
    ? { ...p, categories: (p.categories || []).filter((id) => !strip.has(id)) }
    : p));
};

const uid = () => `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

// Same soft, client-side gate as QATracker: it keeps the page from being
// stumbled into, nothing more, and is not pretending to be security.
//
// localStorage, not session: it is a speed bump, not a secret, and re-typing it
// every time the tab was reopened on the same machine was pure friction.
const PASSWORD = 'trogdor';

// The pseudo-group the filter list draws first. Its rows are the same categories
// that still appear in their own group below, so ticking one ticks both.
const FAVORITES_GROUP = '★ Favorites';
const UNLOCK_KEY = 'eftmap-unlocked';

// Belt and braces, because the failure mode is silent: if localStorage.setItem
// throws — private mode, quota, a strict privacy setting, a partitioned
// context — the old code caught it and did nothing, so you stayed unlocked for
// that session and were asked again on every future one, with no clue why.
// A plain cookie is written alongside; between them, anything that keeps ANY
// client-side state keeps this.
const readUnlock = () => {
  try { if (localStorage.getItem(UNLOCK_KEY) === '1') return true; } catch { /* blocked */ }
  try { if (sessionStorage.getItem(UNLOCK_KEY) === '1') return true; } catch { /* blocked */ }
  return document.cookie.split('; ').some((c) => c === `${UNLOCK_KEY}=1`);
};

const writeUnlock = () => {
  let stored = false;
  try { localStorage.setItem(UNLOCK_KEY, '1'); stored = localStorage.getItem(UNLOCK_KEY) === '1'; } catch { /* blocked */ }
  try {
    // One year, root path, so it is the same answer on every page of the site.
    document.cookie = `${UNLOCK_KEY}=1; path=/; max-age=31536000; SameSite=Lax`;
  } catch { /* blocked */ }
  return stored || document.cookie.includes(`${UNLOCK_KEY}=1`);
};

function PasswordGate({ onUnlock }) {
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);

  const attempt = () => {
    if (input.trim().toLowerCase() === PASSWORD) onUnlock();
    else { setError(true); setInput(''); }
  };

  return (
    <div className="eft-map-gate">
      <div className="eft-map-gate-box">
        <div className="eft-label" style={{ marginBottom: 10 }}>enter the secret password</div>
        <input
          className="eft-input"
          type="password"
          value={input}
          placeholder="password"
          autoFocus
          onChange={(e) => { setInput(e.target.value); setError(false); }}
          onKeyDown={(e) => { if (e.key === 'Enter') attempt(); }}
          style={{ width: '100%', marginBottom: 8 }}
        />
        {error ? <div className="eft-note" style={{ color: 'var(--eft-red)', marginBottom: 8 }}>incorrect</div> : null}
        <button type="button" className="eft-btn eft-is-primary" onClick={attempt} style={{ width: '100%' }}>
          Enter
        </button>
      </div>
    </div>
  );
}

export default function MapView() {
  const { showToast } = useEft();

  const [unlocked, setUnlocked] = useState(readUnlock);
  const [prefs, setPrefsState] = useState(() => MapStore.getPrefs());
  // The map as published (mapgenie + game data). `data` below adds your own markers on top.
  const [baseData, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [activeFloor, setActiveFloor] = useState(null);
  const [visibleCats, setVisibleCats] = useState(() => new Set());
  const [found, setFound] = useState({});
  // { [markerId]: true } — pins held on the map whatever the category filters say.
  const [pinned, setPinned] = useState({});
  // { [markerId]: true } — super-highlighted: red with a cyan outline, on top of every icon, never filtered away.
  const [hot, setHot] = useState({});
  // { x, y, marker } while a marker's right-click menu is open.
  const [markerMenu, setMarkerMenu] = useState(null);
  // marker id -> lockIndex record, for the map currently open.
  const [locks, setLocks] = useState(null);
  // marker id -> markerQuests record (the quest's current name), for the map currently open.
  const [questRenames, setQuestRenames] = useState(null);
  // The user's own pins, and the one being placed right now. The list itself
  // is derived from storage rather than mirrored into state — `wpVersion` is
  // just the "storage changed" nudge, which keeps the map-switch case from
  // needing a setState inside an effect.
  const [wpVersion, setWpVersion] = useState(0);
  const [draft, setDraft] = useState(null);
  const [calibration, setCalibrationState] = useState(null);
  const [calMode, setCalMode] = useState(false);
  const [calPairs, setCalPairs] = useState([]);
  const [pendingMarker, setPendingMarker] = useState(null);
  const [search, setSearch] = useState('');
  const [presets, setPresetsState] = useState([]);
  // { x, y, cat } while a filter's right-click menu is open.
  const [ctxMenu, setCtxMenu] = useState(null);
  // Category ids, drawn as a "Favorites" group at the top of the filter list.
  const [favorites, setFavoritesState] = useState(() => MapStore.getFavorites());
  // Deliberately NOT persisted. It was a stored pref, so opening it once left
  // it open on every future visit and reload — the map is the point of this
  // page, and a panel covering a third of it should never be the state you
  // arrive in. The side panels stay persisted; this one always starts shut.
  const [mapMenuOpen, setMapMenuOpen] = useState(false);
  // 'tiles' = mapgenie's own pyramid, exact and calibration-free.
  // 'svg'   = tarkov.dev's open vector map, needs calibrating.
  const [base, setBase] = useState('tiles');
  const [eraseOpen, setEraseOpen] = useState(false);
  // What the last quick erase removed, for its one-step undo. Dropped on a map switch.
  const [eraseBackup, setEraseBackup] = useState(null);

  const mapRef = useRef(null);

  const mapKey = prefs.lastMap;
  const mapConfig = useMemo(() => MAPS.find((m) => m.key === mapKey) || MAPS[0], [mapKey]);
  const hasMarkers = !!markerLoader(mapKey);

  const setPanel = useCallback((name, open) => {
    setPrefsState((prev) => {
      const next = { ...prev, panels: { ...prev.panels, [name]: open } };
      MapStore.setPrefs(next);
      return next;
    });
  }, []);

  const setPresets = useCallback((next) => {
    setPresetsState((prev) => {
      const value = typeof next === 'function' ? next(prev) : next;
      MapStore.setPresets(mapKey, value);
      return value;
    });
  }, [mapKey]);

  const setPrefs = useCallback((patch) => {
    setPrefsState((prev) => {
      const next = { ...prev, ...patch };
      MapStore.setPrefs(next);
      return next;
    });
  }, []);

  // Screen-relative snapping: a 12 px grab radius has to mean a different
  // number of map units at every zoom level.
  const getUnitsPerPixel = useCallback(() => {
    const map = mapRef.current;
    // `isLiveMap`, not just `map`, and not just `map._loaded` either — see
    // map/mapSafety.js. There are TWO unsafe windows and this guard has now been
    // wrong for both of them in turn:
    //
    //   2026-08-19: mapRef is assigned the instant L.map() is constructed, but the
    //   map pane has no position until the first setView(). Projecting in that gap
    //   throws "Cannot read properties of undefined (reading '_leaflet_pos')" and
    //   blanked the whole site. `_loaded` was added, and it fixes that window.
    //
    //   2026-09-11: it does NOT fix the other one. Leaflet's remove() deletes
    //   `_mapPane` and leaves `_loaded` true, so a torn-down map passes the check
    //   and throws the identical error. Toggling the basemap is what tears it down.
    //
    // The window only opens over a network: useMapDrawing's `mergeTolerance` runs on
    // every render and falls through to this function whenever metresPerUnit is
    // falsy, which is true while the async marker `data` is still loading.
    if (!isLiveMap(map)) return 1;
    const a = map.containerPointToLatLng([0, 0]);
    const b = map.containerPointToLatLng([0, 1]);
    return Math.abs(b.lat - a.lat) || 1;
  }, []);

  // Metres per map unit. On tiles this is mapgenie's own distance-tool
  // constant; on the vector basemap it comes from tarkov.dev's transform.
  // Computed up here because the drawing hook needs it: whether two waypoints
  // are the same place is a question about ground distance.
  const usingTilesForScale = base === 'tiles' && !!baseData?.tiles?.url;
  const metresPerUnit = usingTilesForScale ? metresPerSourceUnit(baseData) : metresPerMapUnit(mapConfig);
  const unitsPerMetre = metresPerUnit ? 1 / metresPerUnit : null;

  const draw = useMapDrawing({ mapKey, getUnitsPerPixel, metresPerUnit, onToast: showToast });

  useEffect(() => { setEraseBackup(null); setEraseOpen(false); }, [mapKey]);

  // --- load the selected map ---------------------------------------------
  useEffect(() => {
    let cancelled = false;
    setData(null);
    setLoadError(null);
    setCalMode(false);
    setCalPairs([]);
    setActiveFloor(null);

    const loader = markerLoader(mapKey);
    if (!loader) return undefined;

    setLocks(null);
    loadLockIndex().then((index) => {
      if (cancelled) return;
      const rows = index.maps?.[mapKey] || [];
      setLocks(rows.length ? new Map(rows.map((row) => [row.id, row])) : null);
    });
    setQuestRenames(null);
    loadMarkerQuests().then((index) => {
      if (cancelled) return;
      const rows = Object.entries(index.maps?.[mapKey] || {});
      setQuestRenames(rows.length ? new Map(rows.map(([id, row]) => [Number(id), row])) : null);
    });

    setLoading(true);
    Promise.all([loader(), loadGameSpots()]).then(([mod, spots]) => {
      if (cancelled) return;
      const d = withGameSpots(mod.default || mod, spots.maps?.[mapKey]);
      setData(d);

      const storedPresets = MapStore.getPresets(mapKey);
      const migratedAt = Number(MapStore.getPresetsDefaultMigrated(mapKey)) || 0;
      const resolvedPresets = storedPresets == null
        ? seedPresets(d.categories)
        : migratedAt >= MIGRATION_VERSION ? storedPresets : migrateDefaultPreset(storedPresets, d.categories);
      if (migratedAt < MIGRATION_VERSION) MapStore.setPresetsDefaultMigrated(mapKey, MIGRATION_VERSION);
      setPresets(resolvedPresets);
      setVisibleCats(defaultVisibleFromPresets(resolvedPresets, d.categories));

      setFound(MapStore.getFound(mapKey));
      setPinned(MapStore.getPinned(mapKey));
      setHot(MapStore.getHot(mapKey));
      setMarkerMenu(null);
      setCalibrationState(MapStore.getCalibration(mapKey) || autoFit(d.markers, mapConfig.bounds));
      setBase(d.tiles?.url ? 'tiles' : 'svg');
      setLoading(false);
    }).catch((err) => {
      if (cancelled) return;
      setLoadError(err.message);
      setLoading(false);
    });

    return () => { cancelled = true; };
  }, [mapKey, mapConfig]);

  // --- waypoints ----------------------------------------------------------
  // localStorage is the source of truth so the map still works signed out; the
  // Firestore copy is what makes a pin placed on the desktop show up on the
  // laptop. On sign-in the two are merged rather than one overwriting the
  // other, so points made while signed out are not stranded.
  const { user } = useAuth() || {};
  const userId = user?.uid || null;

  const waypoints = useMemo(() => {
    // Read purely so the memo re-runs after a write: MapStore is localStorage
    // and not reactive, so bumping a counter is what invalidates this.
    void wpVersion;
    return MapStore.getWaypoints(mapKey);
  }, [mapKey, wpVersion]);

  // A waypoint given a category is a marker of that category (map/eftMyMarkers.js): icon, filter tick, routes,
  // zones and search all treat it like the rest. The one being moved is left out; its draggable draft stands in.
  const data = useMemo(() => withMyMarkers(baseData, waypoints, draft?.id), [baseData, waypoints, draft?.id]);

  useEffect(() => {
    if (!userId) return undefined;
    let cancelled = false;
    fetchWaypoints(userId).then((remote) => {
      if (cancelled) return;
      const mine = remote.filter((w) => w.mapKey === mapKey);
      const local = MapStore.getWaypoints(mapKey);
      const merged = mergeWaypoints(local, mine);
      MapStore.setWaypoints(mapKey, merged);
      setWpVersion((v) => v + 1);
      // Anything local the server has never seen goes up once.
      const known = new Set(mine.map((w) => w.id));
      pushWaypoints(userId, merged.filter((w) => !known.has(w.id))).catch(() => {});
    }).catch(() => { /* offline — the local copy is already on screen */ });
    return () => { cancelled = true; };
  }, [userId, mapKey]);

  // The saved-route library rides the same rails as waypoints: local copy is
  // primary, the account copy is what carries it between machines, and the two
  // are merged on sign-in rather than one clobbering the other.
  useEffect(() => {
    if (!userId) return undefined;
    let cancelled = false;
    fetchSavedRoutes(userId).then((remote) => {
      if (cancelled) return;
      const local = MapStore.getSavedRoutes();
      const merged = mergeSaved(local, remote);
      MapStore.setSavedRoutes(merged);
      draw.setSavedRoutes(merged);
      const known = new Set(remote.map((r) => r.id));
      pushSavedRoutes(userId, merged.filter((r) => !known.has(r.id))).catch(() => {});
    }).catch(() => { /* offline — the local library is already on screen */ });
    return () => { cancelled = true; };
    // draw.setSavedRoutes is stable; re-running on every draw change would
    // refetch the whole library on each edit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  // --- "My Quests" layer (Trey, 2026-11-27) --------------------------------
  // A list of quest ids read off a screenshot of the in-game quest list. Flipping the layer on shows only
  // those quests' spots on the map, numbered; every other setting is left exactly as it was.
  const [questList, setQuestList] = useState(() => MapStore.getQuestLayer());
  const [allQuests, setAllQuests] = useState(null);
  // quest id -> { [map]: [objective text] }, from questMaps.json.
  const [questMaps, setQuestMaps] = useState(null);
  const [questStatus, setQuestStatus] = useState(null);

  const writeQuestList = useCallback((ids) => {
    const next = { ids, at: Date.now() };
    setQuestList(next);
    MapStore.setQuestLayer(next);
    if (userId) saveQuestLayer(userId, next).catch(() => {});
  }, [userId]);

  // Newest copy wins between this device and the account.
  useEffect(() => {
    if (!userId) return undefined;
    let cancelled = false;
    fetchQuestLayer(userId).then((remote) => {
      if (cancelled) return;
      const local = MapStore.getQuestLayer();
      if (remote && (remote.at || 0) > (local.at || 0)) {
        MapStore.setQuestLayer(remote);
        setQuestList(remote);
      } else if ((local.at || 0) > (remote?.at || 0)) {
        saveQuestLayer(userId, local).catch(() => {});
      }
    }).catch(() => { /* offline: the local list is already on screen */ });
    return () => { cancelled = true; };
  }, [userId]);

  const questsWanted = questList.ids.length > 0 || !!prefs.panels?.quests;
  useEffect(() => {
    if (!questsWanted || allQuests) return undefined;
    let cancelled = false;
    loadQuestIndex().then((list) => { if (!cancelled) setAllQuests(list); });
    return () => { cancelled = true; };
  }, [questsWanted, allQuests]);
  useEffect(() => {
    if (!questsWanted || questMaps) return undefined;
    let cancelled = false;
    loadQuestMaps().then((m) => { if (!cancelled) setQuestMaps(m); });
    return () => { cancelled = true; };
  }, [questsWanted, questMaps]);

  const readQuestImage = useCallback(async (file) => {
    setPanel('quests', true);
    setQuestStatus({ reading: true, label: 'Loading the text reader…', progress: 0 });
    try {
      const quests = allQuests || await loadQuestIndex();
      if (!allQuests) setAllQuests(quests);
      const lines = await readScreenshotLines(file, ({ status, progress }) => {
        setQuestStatus({
          reading: true,
          label: /recogni/i.test(status) ? 'Reading the screenshot…' : 'Loading the text reader…',
          progress,
        });
      });
      const found = readQuestNames(lines, quests);
      if (!found.length) {
        setQuestStatus({ error: true, message: 'No quest names found in that picture. Is it the in-game quest list?' });
        return;
      }
      const current = MapStore.getQuestLayer().ids;
      const added = found.map((q) => q.id).filter((id) => !current.includes(id));
      writeQuestList([...current, ...added]);
      const unsure = found.filter((q) => q.couldBe)
        .map((q) => ` Could not read which part "${q.line.trim()}" is, so I added ${q.name}; it could be ${q.couldBe.join(' or ')}.`);
      setQuestStatus({
        message: `Read ${found.length} quest${found.length === 1 ? '' : 's'}`
          + (added.length < found.length ? `, ${added.length} new` : '')
          + '. Remove any that are wrong with ×.' + unsure.join(''),
      });
    } catch (err) {
      setQuestStatus({ error: true, message: `Could not read that image (${err?.message || err}).` });
    }
  }, [allQuests, setPanel, writeQuestList]);

  // Ctrl+V anywhere on the map page takes a screenshot straight off the clipboard.
  useEffect(() => {
    const onPaste = (e) => {
      const file = imageFrom(e.clipboardData);
      if (!file) return;
      e.preventDefault();
      readQuestImage(file);
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [readQuestImage]);

  // Any change to the library goes up as a whole. It is a handful of documents,
  // not a hot path, and a full push means a delete cannot leave an orphan.
  useEffect(() => {
    if (!userId || !draw.allSavedRoutes.length) return;
    pushSavedRoutes(userId, draw.allSavedRoutes).catch(() => {});
  }, [userId, draw.allSavedRoutes]);

  const writeWaypoints = useCallback((next) => {
    MapStore.setWaypoints(mapKey, next);
    setWpVersion((v) => v + 1);
  }, [mapKey]);

  // A new pin has no position until the next click on the map puts it there
  // (Trey, 2026-11-29: it used to start at the centre of the view, which sat under
  // a side panel often enough to read as "some random place"). While the form is
  // open, any further map click moves it, and it can still be dragged.
  const startWaypoint = useCallback((catId = '') => {
    setPrefs({ railOpen: true });
    setPanel('waypoints', true);
    setDraft({
      id: `wp-${uid()}`,
      mapKey,
      name: '',
      catId: String(catId || ''),
      lat: null,
      lng: null,
    });
  }, [mapKey, setPrefs, setPanel]);

  const commitWaypoint = useCallback(() => {
    if (!draft || draft.lat == null) return;
    const cat = (data?.categories || []).find((c) => String(c.id) === String(draft.catId));
    const wp = {
      ...draft,
      name: draft.name.trim() || cat?.title || 'Waypoint',
      color: cat?.color ? `#${cat.color}` : '#e0c07a',
      updatedAt: Date.now(),
    };
    writeWaypoints([...waypoints.filter((w) => w.id !== wp.id), wp]);
    setDraft(null);
    if (userId) saveWaypoint(userId, wp).catch(() => showToast('Saved here, but the cloud copy failed'));
    showToast(userId ? `${wp.name} saved to your account` : `${wp.name} saved on this device`);
  }, [draft, waypoints, writeWaypoints, userId, data, showToast]);

  // Double-click a waypoint (on the map or in the list) to rename it: opens its form with the name selected.
  const renameWaypoint = useCallback((wp) => {
    setPrefs({ railOpen: true });
    setPanel('waypoints', true);
    setDraft({ ...wp });
  }, [setPrefs, setPanel]);

  const removeWaypoint = useCallback((id) => {
    writeWaypoints(waypoints.filter((w) => w.id !== id));
    if (userId) deleteWaypoint(userId, id).catch(() => {});
  }, [waypoints, writeWaypoints, userId]);

  // The offered thresholds have moved twice. A stored value that is not on the
  // current list would leave the control showing nothing selected, so anything
  // unrecognised falls to the nearest behaviour instead of going blank.
  const detailChoice = [14, 15, 16].includes(prefs.detailZoom) ? String(prefs.detailZoom)
    : prefs.detailZoom >= 90 ? '99' : '15';

  const savedCalibration = MapStore.getCalibration(mapKey);
  const isCalibrated = !!savedCalibration;
  const usingTiles = usingTilesForScale;

  // On the tile basemap the source coordinates ARE the map coordinates.
  const toPoint = useCallback(
    (m) => (usingTiles ? [m.lat, m.lng] : (calibration ? project(calibration, m.lat, m.lng) : null)),
    [usingTiles, calibration],
  );

  // Everything downstream works in map units, so project once here rather than
  // re-projecting inside every filter pass.
  // Search is NOT one of these filters any more: it reaches every marker (see searchHits).
  // Locked-door marker ids, so a marker that links to one (or names a key) can be left out of a route.
  const lockedDoorIds = useMemo(() => {
    if (!data) return new Set();
    const doorCats = new Set(data.categories.filter((c) => c.icon === 'locked_door').map((c) => c.id));
    return new Set(data.markers.filter((m) => doorCats.has(m.cat)).map((m) => Number(m.id)));
  }, [data]);

  const placed = useMemo(() => {
    if (!data) return [];
    const out = [];
    for (const m of data.markers) {
      if (!prefs.showFound && found[m.id]) continue;
      const pt = toPoint(m);
      if (!pt) continue;
      const renamed = questRenames?.get(m.id);
      const locked = !lockedDoorIds.has(Number(m.id)) && needsKey(m, lockedDoorIds);
      out.push({ ...m, y: pt[0], x: pt[1], ...(renamed ? { questNow: renamed } : {}), ...(locked ? { locked } : {}) });
    }
    return out;
  }, [data, toPoint, prefs.showFound, found, questRenames, lockedDoorIds]);

  // What each marker can be found by, built once per map rather than on every keystroke.
  const searchIndex = useMemo(() => {
    if (!data) return new Map();
    const cats = new Map(data.categories.map((c) => [c.id, c]));
    return new Map(data.markers.map((m) => [m.id, markerSearchText(m, cats.get(m.cat), questRenames?.get(m.id))]));
  }, [data, questRenames]);

  // Trey, 2026-11-27: every quest location "should be searchable" even when its category is off. A search
  // therefore shows every match on the map whatever is ticked (zones and routes too), highlighted, plus pins.
  const searchHits = useMemo(() => {
    const hit = searchMatcher(search);
    if (!hit) return null;
    return new Set(placed.filter((m) => hit(searchIndex.get(m.id))).map((m) => m.id));
  }, [search, placed, searchIndex]);

  const activeRoute = draw.activeRoute;

  // The route in charge of the map is the one switched ON once you are done editing it (Trey, 2026-11-29: "if i
  // stop editing the route ALL ICONS come back" and then "i dont want the route to start hiding other icons until
  // it's saved. in editing mode, everything should show as if there's no route filter"). So while any route is
  // open for editing the map has no route tier at all; Done or Save hands the map to it. With several ON, the one
  // opened most recently governs; OFF releases the map.
  const [lastRouteId, setLastRouteId] = useState(null);
  useEffect(() => { if (draw.activeRouteId) setLastRouteId(draw.activeRouteId); }, [draw.activeRouteId]);
  const routeEditing = !!draw.activeRouteId;
  const governingRoute = useMemo(() => {
    const on = (r) => r && !r.hidden && r.waypoints?.length >= 2;
    if (on(activeRoute)) return activeRoute;
    const last = draw.routes.find((r) => r.id === lastRouteId);
    if (on(last)) return last;
    return [...draw.routes].reverse().find(on) || null;
  }, [activeRoute, draw.routes, lastRouteId]);

  // The route tier exists whenever the governing route has a line, at ANY width: a 0 m corridor has nothing
  // inside it but still hides the outside (Trey, 2026-11-29: "0m corridor doesn't work right. it defaults to
  // showing everything"). It used to switch the whole route off at 0 m.
  const routeFilter = useMemo(() => {
    const route = governingRoute;
    if (!route) return null;
    const polyline = routePolyline(route);
    if (polyline.length < 2) return null;
    // The slider is in metres; the geometry is in map units.
    const radius = unitsPerMetre ? route.radius * unitsPerMetre : route.radius;
    return {
      polyline, radius, rule: route.rule, outside: route.outside, locked: route.locked,
      clickedIds: route.clickedIds, hideClicked: route.hideClicked,
    };
  }, [governingRoute, unitsPerMetre]);
  // What the map obeys. While editing it is nothing; `routeFilter` itself still feeds the corridor count and the
  // Along route list, which preview what the route will do once it is done.
  const mapRouteFilter = routeEditing ? null : routeFilter;

  // "Right-click hides icons" on the governing route: a right-click toggles that icon in its list. Not while
  // editing, because nothing hides then and a right-click that changed nothing on screen would look broken.
  const clickHideOn = !routeEditing && !!governingRoute?.clickHide;
  const toggleClicked = useCallback((marker) => {
    const r = governingRoute;
    if (!r) return;
    const ids = new Set(r.clickedIds || []);
    if (ids.has(marker.id)) ids.delete(marker.id); else ids.add(marker.id);
    draw.updateRoute(r.id, { clickedIds: [...ids] });
  }, [governingRoute, draw]);

  // Extracts, transits, BTR stops and mines answer to the map filter ticks only, whatever a route or zone says.
  const mapOnlyCategories = useMemo(
    () => new Set((data?.categories || []).filter((c) => isExtractCategory(c) || isMineCategory(c) || isBtrCategory(c)).map((c) => c.id)),
    [data],
  );

  const resolverOpts = useMemo(() => ({
    globalCategories: visibleCats,
    zones: draw.zones,
    route: mapRouteFilter,
    mapOnlyCategories,
  }), [visibleCats, draw.zones, mapRouteFilter, mapOnlyCategories]);
  const previewOpts = useMemo(
    () => (mapRouteFilter === routeFilter ? resolverOpts : { ...resolverOpts, route: routeFilter }),
    [resolverOpts, mapRouteFilter, routeFilter],
  );

  const { visible: filteredMarkers, hidden } = useMemo(
    () => resolveMarkers(placed, resolverOpts),
    [placed, resolverOpts],
  );
  const preview = useMemo(
    () => (previewOpts === resolverOpts ? { visible: filteredMarkers, hidden } : resolveMarkers(placed, previewOpts)),
    [previewOpts, resolverOpts, filteredMarkers, hidden, placed],
  );

  // Pins skip every filter — category, zone, route and the text search — which is
  // the whole point of one. They still honour "show found", so a pin you have
  // ticked off goes away with the rest of the done markers.
  // The quests on the list, numbered, with their spots on THIS map.
  const questLayer = useMemo(() => {
    if (!data || !allQuests || !questList.ids.length) return [];
    return buildLayer(questList.ids, allQuests, questSpots(data.markers, allQuests, questRenames));
  }, [data, allQuests, questList, questRenames]);

  // marker id -> its quest's number. A marker shared by two listed quests keeps the first number.
  const questBadges = useMemo(() => {
    const out = new Map();
    for (const l of questLayer) for (const m of l.markers) if (!out.has(m.id)) out.set(m.id, l.n);
    return out;
  }, [questLayer]);
  const layerOn = !!prefs.questLayerOn && questBadges.size > 0;

  const shownMarkers = useMemo(() => {
    // The quest layer is a different picture of the same map: only the listed quests' spots, no pins. The
    // search box still narrows it.
    if (layerOn) return placed.filter((m) => questBadges.has(m.id) && (!searchHits || searchHits.has(m.id)));
    const base = searchHits ? placed.filter((m) => searchHits.has(m.id)) : prefs.pinsOnly ? [] : filteredMarkers;
    if (!data || (!Object.keys(pinned).length && !Object.keys(hot).length)) return base;
    const shown = new Set(base.map((m) => m.id));
    // An icon right-clicked away stays away even when it is pinned; only a search brings it back to un-hide it.
    const clicked = mapRouteFilter && mapRouteFilter.hideClicked !== false
      ? new Set(mapRouteFilter.clickedIds || []) : null;
    const extra = [];
    for (const m of data.markers) {
      if (!(pinned[m.id] || hot[m.id]) || shown.has(m.id) || clicked?.has(m.id)) continue;
      if (!prefs.showFound && found[m.id]) continue;
      const pt = toPoint(m);
      if (pt) extra.push({ ...m, y: pt[0], x: pt[1] });
    }
    return extra.length ? [...base, ...extra] : base;
  }, [data, filteredMarkers, placed, searchHits, pinned, hot, found, prefs.showFound, prefs.pinsOnly, toPoint, layerOn,
    questBadges, mapRouteFilter]);

  const jumpToQuest = useCallback((markers) => {
    const pts = markers.map((m) => toPoint(m)).filter(Boolean);
    if (!pts.length) return;
    withMap(mapRef.current, (map) => {
      if (pts.length === 1) map.panTo(pts[0]);
      else map.fitBounds(pts, { padding: [80, 80], maxZoom: Math.max(map.getZoom(), 13) });
    });
  }, [toPoint]);

  const manifest = useMemo(
    () => (routeFilter
      ? routeManifest(placed, previewOpts, { metresPerUnit, speeds: data?.speeds || [] })
      : { rows: [], totalUnits: 0, totalMetres: null, times: [] }),
    [placed, previewOpts, routeFilter, metresPerUnit, data],
  );

  const groups = useMemo(() => {
    if (!data) return [];
    const byGroup = new Map();
    for (const c of data.categories) {
      if (!byGroup.has(c.group)) byGroup.set(c.group, []);
      byGroup.get(c.group).push(c);
    }
    const favs = favorites
      .map((id) => data.categories.find((c) => c.id === id))
      .filter(Boolean);
    return [...(favs.length ? [[FAVORITES_GROUP, favs]] : []), ...byGroup.entries()];
  }, [data, favorites]);

  // The filter box ends exactly where its first group (Loot; Favorites above it too) ends, so at the top of the
  // box nothing of Enemies or later shows and the panels below stay in view; scroll inside the box for the rest
  // (Trey, 2026-11-29). Measured, not a fixed height, because every map's first group is a different length.
  const filtersBoxRef = useRef(null);
  useEffect(() => {
    const box = filtersBoxRef.current;
    if (!box) return undefined;
    const fit = () => {
      const all = [...box.querySelectorAll(':scope > .eft-map-group')];
      const first = all.find((g) => !g.classList.contains('eft-map-group-fav'));
      if (!first || all.length < 2) { box.style.maxHeight = ''; return; }
      const end = first.getBoundingClientRect().bottom - box.getBoundingClientRect().top + box.scrollTop;
      box.style.maxHeight = `min(${Math.ceil(end) + 2}px, 62vh)`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    for (const g of box.children) ro.observe(g);
    window.addEventListener('resize', fit);
    return () => { ro.disconnect(); window.removeEventListener('resize', fit); };
  }, [groups, prefs.railOpen]);

  const toggleCat = (id) => setVisibleCats((prev) => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  });

  const setGroup = (cats, on) => setVisibleCats((prev) => {
    const next = new Set(prev);
    for (const c of cats) {
      if (on) next.add(c.id);
      else next.delete(c.id);
    }
    return next;
  });

  // A preset is "on" when everything in it is showing. Clicking then turns it
  // off rather than re-applying the same set, so a second click does something.
  // Additive on purpose: two presets can be on at once.
  const presetActive = (preset) => !!preset.categories?.length
    && preset.categories.every((id) => visibleCats.has(id));

  const togglePreset = (preset) => setVisibleCats((prev) => {
    const next = new Set(prev);
    const on = preset.categories?.length && preset.categories.every((id) => next.has(id));
    for (const id of preset.categories || []) {
      if (on) next.delete(id);
      else next.add(id);
    }
    return next;
  });

  const addToPreset = (presetId, catId) => {
    setPresets((prev) => prev.map((p) => (
      p.id === presetId && !p.categories.includes(catId)
        ? { ...p, categories: [...p.categories, catId] }
        : p
    )));
    setCtxMenu(null);
    showToast(`Added to ${presets.find((p) => p.id === presetId)?.title}`);
  };

  const newPresetFrom = (cat) => {
    setPresets((prev) => [...prev, { id: uid(), title: cat.title, categories: [cat.id] }]);
    setCtxMenu(null);
    showToast(`New preset "${cat.title}"`);
  };

  const isFavorite = (catId) => favorites.includes(catId);
  const toggleFavorite = (cat) => {
    const next = favorites.includes(cat.id)
      ? favorites.filter((id) => id !== cat.id)
      : [...favorites, cat.id];
    setFavoritesState(next);
    MapStore.setFavorites(next);
    setCtxMenu(null);
    showToast(next.includes(cat.id) ? `★ ${cat.title} added to Favorites` : `${cat.title} removed from Favorites`);
  };

  const removePreset = (id) => setPresets((prev) => prev.filter((p) => p.id !== id));

  // Whether this preset's categories auto-apply the next time the map loads.
  // Doesn't touch the CURRENT visibleCats — it's "remember for next time",
  // not "apply now". More than one preset can be default at once, same as
  // more than one can be active at once.
  const toggleDefault = (id) => setPresets((prev) => prev.map((p) => (
    p.id === id ? { ...p, isDefault: !p.isDefault } : p
  )));

  const toggleFound = (marker) => {
    setFound((prev) => {
      const next = { ...prev };
      if (next[marker.id]) delete next[marker.id];
      else next[marker.id] = true;
      MapStore.setFound(mapKey, next);
      return next;
    });
  };

  // --- calibration --------------------------------------------------------
  // Two clicks per landmark: pick a marker whose real position you recognise,
  // then click where it actually belongs on the image.
  const togglePin = (marker) => {
    setPinned((prev) => {
      const next = { ...prev };
      if (next[marker.id]) delete next[marker.id];
      else next[marker.id] = true;
      MapStore.setPinned(mapKey, next);
      return next;
    });
  };

  // Every marker of one category that is on the map right now. Load "Quest
  // Item", pin the lot, switch the category off, and they stay.
  const pinCategory = (catId) => {
    setPinned((prev) => {
      const next = { ...prev };
      for (const m of shownMarkers) if (m.cat === catId) next[m.id] = true;
      MapStore.setPinned(mapKey, next);
      return next;
    });
  };

  const clearPins = () => {
    setPinned({});
    MapStore.setPinned(mapKey, {});
  };

  const toggleHot = (marker) => {
    setHot((prev) => {
      const next = { ...prev };
      if (next[marker.id]) delete next[marker.id];
      else next[marker.id] = true;
      MapStore.setHot(mapKey, next);
      return next;
    });
  };

  const clearHot = () => {
    setHot({});
    MapStore.setHot(mapKey, {});
  };

  // --- quick erase ----------------------------------------------------------
  const eraseList = eraseOpen ? eraseItems({
    zones: draw.zones.length,
    routes: draw.routes.length,
    visibleCats,
    defaultCats: defaultVisibleFromPresets(presets, data?.categories),
    search,
    pinned: Object.keys(pinned).length,
    hot: Object.keys(hot).length,
  }) : [];

  const confirmErase = (keys) => {
    const has = (k) => keys.includes(k);
    const drawn = draw.eraseDrawings({ zones: has('zones'), routes: has('routes') });
    setEraseBackup({
      keys,
      drawn,
      visibleCats: new Set(visibleCats),
      search,
      pinned,
      hot,
    });
    if (has('filters')) setVisibleCats(defaultVisibleFromPresets(presets, data?.categories));
    if (has('search')) setSearch('');
    if (has('pinned')) clearPins();
    if (has('hot')) clearHot();
    setEraseOpen(false);
    showToast(`Erased ${describeErased(keys, eraseList)}. Undo erase brings it back.`);
  };

  const undoErase = () => {
    const b = eraseBackup;
    if (!b) return;
    const has = (k) => b.keys.includes(k);
    draw.restoreDrawings(b.drawn, { zones: has('zones'), routes: has('routes') });
    if (has('filters')) setVisibleCats(b.visibleCats);
    if (has('search')) setSearch(b.search);
    if (has('pinned')) { setPinned(b.pinned); MapStore.setPinned(mapKey, b.pinned); }
    if (has('hot')) { setHot(b.hot); MapStore.setHot(mapKey, b.hot); }
    setEraseBackup(null);
    showToast('Quick erase undone');
  };

  const handleMarkerClick = (marker) => {
    if (calMode) { setPendingMarker(marker); return; }
    toggleFound(marker);
  };

  const applyCalibration = () => {
    const res = solveFromPairs(calPairs);
    if (!res.ok) { showToast(res.error); return; }
    MapStore.setCalibration(mapKey, res.calibration);
    setCalibrationState(res.calibration);
    setCalMode(false);
    const err = calibrationError(res.calibration, calPairs);
    showToast(`Calibrated — worst residual ${err.worst.toFixed(1)} map units`);
  };

  const resetCalibration = () => {
    MapStore.clearCalibration(mapKey);
    setCalibrationState(autoFit(data?.markers || [], mapConfig.bounds));
    setCalPairs([]);
    showToast('Calibration reset to auto-fit');
  };

  // --- pointer routing ----------------------------------------------------
  const drawing = !!draw.tool;

  const onMapClick = (point) => {
    if (draft && !calMode) {
      setDraft((d) => (d ? { ...d, lat: point[0], lng: point[1] } : d));
      return;
    }
    if (calMode) {
      if (!pendingMarker) return;
      setCalPairs((prev) => [...prev, {
        lat: pendingMarker.lat, lng: pendingMarker.lng, y: point[0], x: point[1],
        label: pendingMarker.title || `#${pendingMarker.id}`,
      }]);
      setPendingMarker(null);
      return;
    }
    draw.handleClick(point);
  };

  const onMapMove = (point) => {
    draw.handleMove(point);
  };

  // The context menu closes on the next click anywhere, or on Escape — a menu
  // you cannot dismiss without picking something is worse than no menu.
  useEffect(() => {
    if (!ctxMenu && !markerMenu) return undefined;
    const close = () => { setCtxMenu(null); setMarkerMenu(null); };
    const key = (e) => { if (e.key === 'Escape') close(); };
    window.addEventListener('click', close);
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('click', close);
      window.removeEventListener('keydown', key);
    };
  }, [ctxMenu, markerMenu]);

  // A drag that starts on a route handle must move the handle, so panning is
  // suspended while one is under the cursor.
  useEffect(() => {
    const map = mapRef.current;
    if (!isLiveMap(map) || !map.dragging) return;
    if (draw.editTarget || draw.drag) map.dragging.disable();
    else map.dragging.enable();
  }, [draw.editTarget, draw.drag]);

  const onMapDown = (point, e) => { draw.handleDown(point, e); };
  const onMapUp = () => { draw.handleUp(); };

  // --- overlays -----------------------------------------------------------
  const editingPinId = draft?.id;
  const overlays = useMemo(() => {
    const out = [];

    // The user's own pins sit on top of everything: they are the one thing on
    // this map that nobody else published.
    // The pin being moved is skipped: its draggable draft IS it, and drawing the
    // saved copy too left a ghost at the old spot for the whole edit.
    for (const wp of waypoints) {
      if (wp.id === editingPinId || myMarkerCategory(data, wp)) continue;
      out.push({ kind: 'pin', point: [wp.lat, wp.lng], label: wp.name || 'Waypoint', color: wp.color || '#e0c07a' });
    }

    // A game quest zone that is an area (the Butcher's stash is ~70 m across) draws its outline while its marker
    // is on the map.
    for (const m of shownMarkers) {
      if (m.ring?.length >= 3) out.push({ kind: 'polygon', ring: m.ring, color: '#22e6ff', dashed: true, active: true, fillOpacity: 0.16 });
    }

    for (const z of draw.zones) {
      if (z.hidden || !z.ring?.length) continue;
      out.push({
        kind: 'polygon',
        ring: z.ring,
        color: z.color,
        active: z.id === draw.activeZoneId,
        fillOpacity: z.id === draw.activeZoneId ? 0.18 : 0.1,
      });
    }

    if (draw.previewRing) {
      out.push({ kind: 'polygon', ring: draw.previewRing, color: '#e0c07a', dashed: true, fillOpacity: 0.08, active: true });
    }

    for (const r of draw.routes) {
      if (r.hidden) continue;
      const pts = routePolyline(r);
      if (pts.length < 2) continue;
      const isActive = r.id === draw.activeRouteId;
      out.push({
        kind: 'line',
        points: pts,
        color: r.color,
        active: isActive,
      });
      if (isActive) {
        // Handles you cannot see are handles you cannot grab. When the route is
        // open for editing these are drawn at roughly small-marker size with a
        // dark ring, rather than the 4px pip that vanished into the line.
        const editing = draw.tool !== 'route';
        for (const w of r.waypoints) {
          out.push({
            kind: 'vertex',
            point: [w.y, w.x],
            color: r.color,
            radius: editing ? 7 : 4,
            fill: editing ? '#0d0d0b' : undefined,
          });
        }
      }
    }

    if (draw.previewSegment) {
      out.push({ kind: 'line', points: draw.previewSegment, color: '#e0c07a', dashed: true });
    }

    if (draw.snapTarget) {
      out.push({
        kind: 'vertex',
        point: draw.snapTarget.point,
        color: draw.snapTarget.closes ? '#7a9a5c' : '#e0c07a',
        fill: draw.snapTarget.closes ? '#7a9a5c' : '#0d0d0b',
        radius: 9,
      });
    }

    if (draw.editTarget) {
      // A segment hover means "a click inserts a point HERE", which is a
      // different promise from "this point moves". Same circle in a slightly
      // different colour said neither, so the insert never read as one.
      out.push(draw.editTarget.kind === 'vertex'
        ? { kind: 'vertex', point: draw.editTarget.point, color: '#e0c07a', radius: 8 }
        : { kind: 'insert', point: draw.editTarget.point, color: '#7cd65a' });
    }

    if (calMode && calibration) {
      for (const p of calPairs) {
        out.push({ kind: 'pin', point: [p.y, p.x], label: p.label, color: '#7a9a5c' });
        out.push({ kind: 'vertex', point: project(calibration, p.lat, p.lng), color: '#b4544a', radius: 4 });
      }
      if (pendingMarker) {
        out.push({
          kind: 'vertex',
          point: project(calibration, pendingMarker.lat, pendingMarker.lng),
          color: '#e0c07a',
          radius: 8,
        });
      }
    }

    return out;
  }, [draw.zones, draw.routes, draw.activeZoneId, draw.activeRouteId, draw.previewRing,
    draw.previewSegment, draw.snapTarget, draw.editTarget,
    calMode, calPairs, pendingMarker, calibration, waypoints, editingPinId, draw.tool, data, shownMarkers]);

  if (!unlocked) {
    return (
      <PasswordGate onUnlock={() => {
        // If nothing would stick, say so rather than silently asking again
        // next time — that is indistinguishable from the feature being broken.
        if (!writeUnlock()) showToast('Unlocked, but this browser is blocking storage — you will be asked again');
        setUnlocked(true);
      }}
      />
    );
  }


  const hint = (() => {
    if (calMode) return null;
    if (draw.tool === 'zone-rect') return <>Click one corner, then the opposite corner. <kbd>Esc</kbd> cancels.</>;
    if (draw.tool === 'zone-poly') {
      return (
        <>Click each corner. Click the <b>first point</b> again — or press <kbd>Enter</kbd> — to close it.
          {' '}<kbd>Backspace</kbd> removes the last, <kbd>Esc</kbd> cancels.</>
      );
    }
    if (draw.tool === 'route') {
      return draw.curveArmed ? (
        <><b>Curve armed</b> — scroll to bend, scroll past centre to flip it the other way.
          {' '}Click to commit this point. Bulge {draw.pendingBulge.toFixed(2)}.</>
      ) : (
        <>Click to place a point. Hold <kbd>C</kbd> and scroll to curve the next segment.
          {' '}Click the <b>first point</b> to link back and close the loop.
          {' '}<kbd>Backspace</kbd> undoes a point, <kbd>Enter</kbd> finishes.</>
      );
    }
    // Having a route open and no tool running IS edit mode. This used to be
    // gated on a `routeMode` that nothing ever set, so the one line telling you
    // a mid-route point exists never rendered and the feature looked missing.
    if (activeRoute?.waypoints.length >= 2) {
      return draw.editTarget?.kind === 'segment' ? (
        <><b>Drag here to insert a point</b> between those two points — it stays in order and follows the cursor.</>
      ) : draw.editTarget?.kind === 'vertex' ? (
        <>Drag to move this point · <kbd>Shift</kbd>+click deletes it{draw.editTarget.index === activeRoute.waypoints.length - 1 ? ' · click it to carry on drawing' : ''}.</>
      ) : (
        <>Editing <b>{activeRoute.name}</b> — drag a point to move it, drag the <b>line</b> to insert one mid-route, <kbd>Shift</kbd>+click to delete. <kbd>Ctrl</kbd>+<kbd>Z</kbd> undoes.</>
      );
    }
    return null;
  })();

  const panelOpen = (name) => prefs.panels?.[name] ?? false;

  return (
    <div className="eft-map-full">
      <div className="eft-map-stage">
        {loadError ? (
          <div className="eft-empty">Could not load markers for {mapConfig.name} — {loadError}</div>
        ) : !hasMarkers ? (
          <div className="eft-empty">
            <strong>{mapConfig.name}</strong> is scaffolded but its markers are not imported yet.
            <div className="eft-note" style={{ marginTop: 8 }}>
              {mapConfig.mapgenie.id
                ? <>Run <code>npm run eft:markers {mapConfig.key}</code> to pull them in.</>
                : 'No marker source is wired up for this map yet.'}
            </div>
          </div>
        ) : loading ? (
          <div className="eft-empty">Loading {mapConfig.name}…</div>
        ) : (
          <MapCanvas
            key={`${mapKey}-${base}`}
            base={usingTiles ? 'tiles' : 'svg'}
            mapConfig={mapConfig}
            tiles={data?.tiles}
            view={data?.view}
            markers={shownMarkers}
            categories={data?.categories}
            toPoint={null}
            activeFloor={activeFloor}
            found={found}
            pinned={pinned}
            hot={hot}
            highlighted={layerOn ? questBadges : searchHits}
            badges={layerOn ? questBadges : null}
            locks={locks}
            markerSize={prefs.markerSize}
            detailZoom={prefs.detailZoom}
            markersInteractive={!drawing && !draw.editTarget && !draft}
            overlays={overlays}
            cursor={drawing || calMode || draft ? 'crosshair'
              : draw.editTarget?.kind === 'segment' ? 'copy'
                : draw.editTarget ? 'move' : ''}
            draftWaypoint={draft}
            onDraftMove={({ lat, lng }) => setDraft((d) => (d ? { ...d, lat, lng } : d))}
            onMarkerClick={handleMarkerClick}
            rightClickHides={clickHideOn && !calMode}
            onMarkerRightClick={(marker, ev) => {
              // Mid-calibration a right-click is not a menu gesture.
              if (calMode) return;
              if (clickHideOn) { toggleClicked(marker); return; }
              const box = ev?.currentTarget?.getBoundingClientRect?.();
              setCtxMenu(null);
              setMarkerMenu({ x: ev?.clientX ?? box?.left ?? 0, y: ev?.clientY ?? box?.top ?? 0, marker });
            }}
            onMapClick={onMapClick}
            onMapMove={onMapMove}
            onMapDown={onMapDown}
            onMapUp={onMapUp}
            onMapRightClick={() => {
              // Cancels a waypoint placement too — same "I'm done" gesture.
              if (draft) { setDraft(null); return; }
              draw.handleRightClick();
            }}
            onMapDoubleClick={(cp) => {
              const map = mapRef.current;
              if (!isLiveMap(map)) return false;
              let best = null;
              for (const wp of waypoints) {
                const p = map.latLngToContainerPoint([wp.lat, wp.lng]);
                const d = Math.hypot(p.x - cp.x, p.y - cp.y);
                if (d <= 14 && (!best || d < best.d)) best = { wp, d };
              }
              if (!best) return false;
              renameWaypoint(best.wp);
              return true;
            }}
            onReady={(map) => { mapRef.current = map; }}
          />
        )}
      </div>

      {/* Floating chrome. Everything here overlays the map rather than
          shrinking it, so the canvas keeps the whole window. */}
      {/* Both sides fold away behind a single arrow on their own edge, the way
          mapgenie does it. One arrow per side takes the whole side with it —
          the map is the point of this page and everything else is furniture.
          The map menu sits RIGHT and the filter rail LEFT. */}
      {prefs.toolbarOpen ? (
        <div className="eft-map-toolbar">
          <button
            type="button"
            className={`eft-btn eft-btn-sm${mapMenuOpen ? ' eft-is-on' : ''}`}
            onClick={() => setMapMenuOpen((v) => !v)}
            aria-expanded={mapMenuOpen}
          >
            {mapMenuOpen ? '▾' : '▸'} {mapConfig.name}
          </button>
          <button
            type="button"
            className={`eft-btn eft-btn-sm${prefs.shoppingListOpen ? ' eft-is-on' : ''}`}
            onClick={() => setPrefs({ shoppingListOpen: !prefs.shoppingListOpen })}
            aria-expanded={prefs.shoppingListOpen}
            title={prefs.shoppingListOpen ? 'Hide the shopping list' : 'Show the shopping list'}
          >
            {prefs.shoppingListOpen ? '▾' : '▸'} List
          </button>
          <button
            type="button"
            className={`eft-btn eft-btn-sm eft-ql-toggle${layerOn ? ' eft-is-on' : ''}`}
            onClick={() => {
              // With nothing listed there is no layer to show yet, so the button opens the panel to add one.
              if (!questList.ids.length) { setPrefs({ railOpen: true }); setPanel('quests', true); return; }
              setPrefs({ questLayerOn: !prefs.questLayerOn });
            }}
            aria-pressed={layerOn}
            title={questList.ids.length
              ? (layerOn ? 'Back to the normal map' : 'Show only the spots for your listed quests')
              : 'Paste a screenshot of your quest list to make a quest layer'}
          >
            My quests{questList.ids.length ? ` (${questList.ids.length})` : ''}
          </button>
          <button
            type="button"
            className={`eft-btn eft-btn-sm eft-ql-toggle${prefs.pinsOnly ? ' eft-is-on' : ''}`}
            onClick={() => setPrefs({ pinsOnly: !prefs.pinsOnly })}
            aria-pressed={!!prefs.pinsOnly}
            title={prefs.pinsOnly
              ? 'Back to your filters'
              : 'Show only your pinned markers, waypoints, zones and routes. Your filter ticks are kept; a search still shows its hits.'}
          >
            Pins only{Object.keys(pinned).length ? ` (${Object.keys(pinned).length})` : ''}
          </button>
          {eraseBackup ? (
            <button type="button" className="eft-btn eft-btn-sm eft-is-on" onClick={undoErase}
              title="Put back what the last quick erase removed">
              ↶ Undo erase
            </button>
          ) : null}
          <button type="button" className="eft-btn eft-btn-sm eft-erase-btn" onClick={() => setEraseOpen(true)}
            title="Erase this session's zones, routes, filters and search on this map. Asks first.">
            Quick erase
          </button>
        </div>
      ) : (
        // The toolbar hides itself entirely when collapsed — that's the whole
        // point of the arrow below — but the shopping-list toggle is a control
        // the user reaches for on its own, not "map furniture", so it gets its
        // own always-visible tab rather than disappearing along with the rest.
        <button
          type="button"
          className={`eft-btn eft-btn-sm eft-map-toolbar-standalone${prefs.shoppingListOpen ? ' eft-is-on' : ''}`}
          onClick={() => setPrefs({ shoppingListOpen: !prefs.shoppingListOpen })}
          aria-expanded={prefs.shoppingListOpen}
          title={prefs.shoppingListOpen ? 'Hide the shopping list' : 'Show the shopping list'}
        >
          {prefs.shoppingListOpen ? '▾' : '▸'} List
        </button>
      )}

      {eraseOpen ? (
        <QuickEraseDialog
          mapName={mapConfig.name}
          items={eraseList}
          onConfirm={confirmErase}
          onCancel={() => setEraseOpen(false)}
        />
      ) : null}

      <FloatingShoppingList
        open={prefs.shoppingListOpen}
        tab={prefs.shoppingListTab}
        onTabChange={(v) => setPrefs({ shoppingListTab: v })}
        initialPos={prefs.shoppingListPos}
        initialSize={prefs.shoppingListSize}
        onPosChange={(p) => setPrefs({ shoppingListPos: p })}
        onSizeChange={(s) => setPrefs({ shoppingListSize: s })}
        onClose={() => setPrefs({ shoppingListOpen: false })}
      />

      {/* Right edge: the map menu. */}
      <button
        type="button"
        className={`eft-railtab eft-railtab-right${prefs.toolbarOpen ? '' : ' eft-is-closed'}`}
        onClick={() => { setPrefs({ toolbarOpen: !prefs.toolbarOpen }); setMapMenuOpen(false); }}
        aria-expanded={prefs.toolbarOpen}
        title={prefs.toolbarOpen ? 'Hide the map menu' : 'Show the map menu'}
      >
        {prefs.toolbarOpen ? '❯' : '❮'}
      </button>

      {/* Left edge (Trey, 2026-11-29): filters, routes, my waypoints, my quests, zones, along route, presets. */}
      <button
        type="button"
        className={`eft-railtab eft-railtab-left${prefs.railOpen ? '' : ' eft-is-closed'}`}
        onClick={() => setPrefs({ railOpen: !prefs.railOpen })}
        aria-expanded={prefs.railOpen}
        title={prefs.railOpen ? 'Hide filters, zones and routes' : 'Show filters, zones and routes'}
      >
        {prefs.railOpen ? '❮' : '❯'}
      </button>

      {mapMenuOpen ? (
        <div className="eft-map-menu">
          <div className="eft-map-menu-head">
            <span className="eft-label">Map</span>
            <button type="button" className="eft-btn eft-btn-sm"
              onClick={() => setMapMenuOpen(false)}>✕</button>
          </div>

          <div className="eft-map-picker">
            {MAPS.map((m) => {
              const ready = !!markerLoader(m.key);
              // A map with no mapgenie id ships as basemap only: it opens and
              // takes zones and routes, but nobody publishes pins for it, so
              // it draws on the vector basemap with its known rough edges.
              const basemapOnly = ready && !m.mapgenie.id;
              const title = !ready ? `${m.name} — scaffolded, markers not imported yet`
                : basemapOnly ? `${m.name} — basemap only, no marker source exists yet. Draw your own zones and routes.`
                  : `${m.name} — markers imported`;
              return (
                <button
                  key={m.key}
                  type="button"
                  className={`eft-btn eft-btn-sm${m.key === mapKey ? ' eft-is-on' : ''}`}
                  onClick={() => setPrefs({ lastMap: m.key })}
                  title={title}
                >
                  {m.name}
                  {!ready ? <span className="eft-added-flag" style={{ marginLeft: 6 }}>soon</span> : null}
                  {basemapOnly ? <span className="eft-added-flag" style={{ marginLeft: 6 }}>no pins</span> : null}
                </button>
              );
            })}
          </div>

          <div className="eft-controls" style={{ marginTop: 10 }}>
            <div className="eft-field">
              <span className="eft-label">Marker size</span>
              <Seg
                value={prefs.markerSize}
                onChange={(v) => setPrefs({ markerSize: v })}
                options={[
                  { value: 'small', label: 'S' },
                  { value: 'normal', label: 'M' },
                  { value: 'large', label: 'L' },
                ]}
              />
            </div>

            <div className="eft-field">
              <span className="eft-label">Detail zoom</span>
              <Seg
                value={detailChoice}
                onChange={(v) => setPrefs({ detailZoom: Number(v) })}
                options={[
                  { value: '14', label: '14', title: 'Swap to dots and names a step earlier' },
                  { value: '15', label: '15', title: 'Default — swap once you are well zoomed in' },
                  { value: '16', label: '16', title: 'Keep pins until you are all the way in' },
                  { value: '99', label: 'Off', title: 'Always use pins' },
                ]}
              />
              <div className="eft-note">
                Past this zoom, pins become a red dot on the exact spot plus the marker name.
              </div>
            </div>

            {/* No basemap toggle. Vector is parked, so offering the choice was
                offering a worse map. A map with tiles uses them; one without
                (Terminal) falls back to the SVG on its own — see the load
                effect, which is now the only thing that sets `base`. */}
            {!usingTiles && mapConfig.floors.length ? (
              <div className="eft-field">
                <span className="eft-label">Floor</span>
                <Seg
                  value={activeFloor || '__base'}
                  onChange={(v) => setActiveFloor(v === '__base' ? null : v)}
                  options={[
                    { value: '__base', label: 'Ground' },
                    ...mapConfig.floors.map((f) => ({ value: f.name, label: f.name })),
                  ]}
                />
              </div>
            ) : null}
          </div>

          <div className="eft-controls" style={{ marginTop: 10 }}>
            <label className="eft-checkline">
              <input type="checkbox" checked={prefs.showFound}
                onChange={(e) => setPrefs({ showFound: e.target.checked })} />
              Show found markers
            </label>
            <div className="eft-note" title="Right-click any marker to pin it. Pins stay on the map when their category is switched off.">
              {Object.keys(pinned).length
                ? `${Object.keys(pinned).length} pinned on ${mapConfig.name}`
                : 'Right-click a marker to pin it'}
              {Object.keys(pinned).length ? (
                <button type="button" className="eft-btn eft-btn-sm" style={{ marginLeft: 8 }} onClick={clearPins}>
                  Clear pins
                </button>
              ) : null}
            </div>
            <label className="eft-checkline">
              <input type="checkbox" checked={prefs.showStats}
                onChange={(e) => setPrefs({ showStats: e.target.checked })} />
              Show stats overlay
            </label>
            {/* Tiles need no calibration, and with the toggle gone this would
                otherwise be a permanently disabled button on every map. */}
            {usingTiles ? null : (
              <button type="button" className={`eft-btn eft-btn-sm${calMode ? ' eft-is-on' : ''}`}
                onClick={() => { setCalMode((v) => !v); setCalPairs([]); setPendingMarker(null); }}
                disabled={!data}
                title="Place two landmarks to solve the projection">
                {calMode ? 'Cancel calibration' : 'Calibrate'}
              </button>
            )}
          </div>

          {!usingTiles ? (
            <div className="eft-note" style={{ marginTop: 8, color: 'var(--eft-orange)' }}>
              No tile basemap exists for {mapConfig.name}, so it draws on the vector map —
              which is known to be rough and is not being worked on.
            </div>
          ) : null}
        </div>
      ) : null}

      {prefs.showStats ? (
        <div className="eft-map-stats">
          <Stat label="Map" value={mapConfig.name}
            sub={usingTiles ? 'mapgenie tiles' : 'tarkov.dev vector'} />
          <Stat label="Shown" value={shownMarkers.length}
            sub={data ? `of ${data.markers.length}` : '—'} />
          <Stat label="Hidden" value={hidden.total}
            sub={hidden.total
              ? `${hidden.byScope.route} route · ${hidden.byScope.outside} outside route · ${hidden.byScope.picked} right-clicked · ${hidden.byScope.zone} zone · ${hidden.byScope.global} map`
              : 'nothing filtered'} />
          <Stat label="Found" value={Object.keys(found).length} tone="green" />
          <Stat label="Scale" value={metresPerUnit ? `${Math.round(metresPerUnit)} m/u` : '—'}
            tone={metresPerUnit ? 'green' : 'red'}
            sub={metresPerUnit ? 'mapgenie distance tool' : 'no scale'} />
        </div>
      ) : null}

      {calMode ? (
        <div className="eft-map-callout">
          <strong>Calibration — {calPairs.length} landmark{calPairs.length === 1 ? '' : 's'} placed.</strong>{' '}
          {pendingMarker
            ? `Now click where "${pendingMarker.title || pendingMarker.id}" actually belongs.`
            : 'Click a marker you can place confidently, then click its true position.'}
          <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="eft-btn eft-btn-sm eft-is-primary"
              onClick={applyCalibration} disabled={calPairs.length < 2}>
              Solve &amp; save ({calPairs.length}/2)
            </button>
            <button type="button" className="eft-btn eft-btn-sm" onClick={() => setCalPairs([])}
              disabled={!calPairs.length}>Clear landmarks</button>
            {isCalibrated ? (
              <button type="button" className="eft-btn eft-btn-sm eft-is-danger" onClick={resetCalibration}>
                Reset to auto-fit
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {hint ? <div className="eft-map-hint">{hint}</div> : null}

      {markerMenu ? (() => {
        const mk = markerMenu.marker;
        const cat = (data?.categories || []).find((c) => c.id === mk.cat);
        const isPinned = !!pinned[mk.id];
        const sameCat = shownMarkers.filter((m) => m.cat === mk.cat);
        const unpinnedSame = sameCat.filter((m) => !pinned[m.id]).length;
        const pinCount = Object.keys(pinned).length;
        const hotCount = Object.keys(hot).length;
        return (
          <div
            className="eft-ctxmenu"
            style={{ left: markerMenu.x, top: markerMenu.y }}
            onClick={(e) => e.stopPropagation()}
            onContextMenu={(e) => e.preventDefault()}
          >
            <div className="eft-ctxmenu-head">
              {cat ? <CatIcon icon={cat.icon} color={cat.color} /> : null}
              <span className="eft-line-text">{mk.title || cat?.title}</span>
            </div>
            {mk.mine ? (
              <>
                <button type="button" className="eft-ctxmenu-item"
                  onClick={() => { const wp = waypoints.find((w) => w.id === mk.id); if (wp) renameWaypoint(wp); setMarkerMenu(null); }}>
                  Move, rename or change my marker
                </button>
                <button type="button" className="eft-ctxmenu-item"
                  onClick={() => { removeWaypoint(mk.id); setMarkerMenu(null); }}>
                  Delete my marker
                </button>
              </>
            ) : null}
            {cat && !mk.mine ? (
              <button type="button" className="eft-ctxmenu-item"
                onClick={() => { startWaypoint(cat.id); setMarkerMenu(null); }}>
                + Add my own {cat.title} (click the map to place it)
              </button>
            ) : null}
            <button
              type="button"
              className="eft-ctxmenu-item eft-ctxmenu-hot"
              onClick={() => { toggleHot(mk); setMarkerMenu(null); }}
            >
              {hot[mk.id] ? 'Remove super-highlight' : 'Super-highlight: bright red, on top of every icon'}
            </button>
            <button
              type="button"
              className="eft-ctxmenu-item"
              onClick={() => { togglePin(mk); setMarkerMenu(null); }}
            >
              {isPinned ? 'Unpin from map' : 'Pin to map — keep when filter is off'}
            </button>
            {cat && unpinnedSame > 1 ? (
              <button
                type="button"
                className="eft-ctxmenu-item"
                onClick={() => { pinCategory(mk.cat); setMarkerMenu(null); }}
              >
                Pin all {unpinnedSame} shown “{cat.title}”
              </button>
            ) : null}
            <button
              type="button"
              className="eft-ctxmenu-item"
              onClick={() => { toggleFound(mk); setMarkerMenu(null); }}
            >
              {found[mk.id] ? 'Mark not found' : 'Mark found'}
            </button>
            {pinCount ? (
              <button
                type="button"
                className="eft-ctxmenu-item"
                onClick={() => { clearPins(); setMarkerMenu(null); }}
              >
                Clear all {pinCount} pin{pinCount === 1 ? '' : 's'} on {mapConfig.name}
              </button>
            ) : null}
            {hotCount ? (
              <button
                type="button"
                className="eft-ctxmenu-item"
                onClick={() => { clearHot(); setMarkerMenu(null); }}
              >
                Clear all {hotCount} super-highlight{hotCount === 1 ? '' : 's'} on {mapConfig.name}
              </button>
            ) : null}
          </div>
        );
      })() : null}

      {ctxMenu ? (
        <div
          className="eft-ctxmenu"
          style={{
            left: Math.max(4, Math.min(ctxMenu.x, window.innerWidth - 270)),
            top: Math.max(4, Math.min(ctxMenu.y, window.innerHeight - 150 - presets.length * 32)),
          }}
          onClick={(e) => e.stopPropagation()}
          onContextMenu={(e) => e.preventDefault()}
        >
          <div className="eft-ctxmenu-head">
            <CatIcon icon={ctxMenu.cat.icon} color={ctxMenu.cat.color} />
            <span className="eft-line-text">{ctxMenu.cat.title}</span>
          </div>
          <button type="button" className="eft-ctxmenu-item"
            onClick={() => { startWaypoint(ctxMenu.cat.id); setCtxMenu(null); }}>
            + Add my own {ctxMenu.cat.title} (click the map to place it)
          </button>
          <button type="button" className="eft-ctxmenu-item eft-is-fav"
            onClick={() => toggleFavorite(ctxMenu.cat)}>
            {isFavorite(ctxMenu.cat.id) ? '☆ Remove from Favorites' : '★ Add to Favorites'}
          </button>
          <div className="eft-ctxmenu-label">Add to preset</div>
          {presets.length ? presets.map((p) => {
            const already = p.categories.includes(ctxMenu.cat.id);
            return (
              <button
                key={p.id}
                type="button"
                className="eft-ctxmenu-item"
                disabled={already}
                onClick={() => addToPreset(p.id, ctxMenu.cat.id)}
              >
                {p.title}
                {already ? <span className="eft-note"> already in</span> : null}
              </button>
            );
          }) : <div className="eft-note" style={{ padding: '3px 10px' }}>No presets yet.</div>}
          <button type="button" className="eft-ctxmenu-item eft-is-new"
            onClick={() => newPresetFrom(ctxMenu.cat)}>
            + New preset from this
          </button>
        </div>
      ) : null}

      {prefs.railOpen ? (
        <aside className="eft-map-rail">
          {/* Search sits with the filters but overrides them: it finds a marker in a switched-off
              category too, and its matches are highlighted cyan on the map. */}
          <div className="eft-map-search">
            <input
              className="eft-input eft-input-sm"
              placeholder="Search markers…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search ? (
              <button type="button" className="eft-iconbtn" title="Clear search"
                onClick={() => setSearch('')}>✕</button>
            ) : null}
          </div>
          {searchHits ? (
            <div className="eft-map-search-count">
              {searchHits.size
                ? `${searchHits.size} match${searchHits.size === 1 ? '' : 'es'} on this map, shown whatever the filters`
                : 'No marker on this map matches'}
            </div>
          ) : null}

          <Panel
            title="Filters"
            className="eft-panel-filters"
            flush
            collapsible
            open={panelOpen('filters')}
            onToggle={(v) => setPanel('filters', v)}
            help={(
              <>
                <p>
                  The map-wide layer — the bottom of three tiers. Zones override it inside their
                  outline, and a route&apos;s corridor overrides both.
                </p>
                <p>
                  <b>Right-click any category</b> to add it to your <b>Favorites</b> (pinned at the top of
                  this list, on every map) or drop it into a preset.
                </p>
              </>
            )}
            actions={(
              <>
                <button type="button" className="eft-btn eft-btn-sm"
                  onClick={() => setVisibleCats(new Set((data?.categories || []).map((c) => c.id)))}>
                  All
                </button>
                <button type="button" className="eft-btn eft-btn-sm"
                  title="Back to whatever preset(s) are starred as default"
                  onClick={() => setVisibleCats(defaultVisibleFromPresets(presets, data?.categories))}>
                  Reset
                </button>
                <button type="button" className="eft-btn eft-btn-sm" onClick={() => setVisibleCats(new Set())}>
                  None
                </button>
              </>
            )}
          >
            <div className="eft-map-filters" ref={filtersBoxRef}>
              {groups.map(([groupName, cats]) => {
                const on = cats.filter((c) => visibleCats.has(c.id)).length;
                return (
                  <div key={groupName}
                    className={`eft-map-group${groupName === FAVORITES_GROUP ? ' eft-map-group-fav' : ''}`}>
                    <div className="eft-map-group-head">
                      <span>{groupName}</span>
                      <span className="eft-note">{on}/{cats.length}</span>
                      <button type="button" className="eft-btn eft-btn-sm"
                        onClick={() => setGroup(cats, on < cats.length)}>
                        {on < cats.length ? 'All' : 'None'}
                      </button>
                    </div>
                    {cats.map((c) => (
                      <label
                        key={c.id}
                        className="eft-checkline eft-map-cat"
                        onContextMenu={(e) => {
                          e.preventDefault();
                          setCtxMenu({ x: e.clientX, y: e.clientY, cat: c });
                        }}
                      >
                        <input type="checkbox" checked={visibleCats.has(c.id)} onChange={() => toggleCat(c.id)} />
                        <CatIcon icon={c.icon} color={c.color} />
                        <span className="eft-line-text">{c.title}</span>
                        {groupName !== FAVORITES_GROUP && isFavorite(c.id) ? (
                          <span className="eft-cat-fav" title="In your Favorites">★</span>
                        ) : null}
                        {c.icon === 'minefield' ? (
                          <span className="eft-cat-warn" title={MINE_WARNING} aria-label={MINE_WARNING}>!</span>
                        ) : null}
                        <span className="eft-note">{c.count}</span>
                      </label>
                    ))}
                  </div>
                );
              })}
              {!data ? <div className="eft-empty">No categories loaded.</div> : null}
            </div>
          </Panel>

          <RoutePanel
            routes={draw.routes}
            categories={data?.categories || []}
            visibleCats={visibleCats}
            activeRouteId={draw.activeRouteId}
            tool={draw.tool}
            metresPerUnit={metresPerUnit}
            corridorCount={routeFilter
              ? preview.visible.filter((m) => m.along !== undefined).length + preview.hidden.byScope.route : null}
            routeEditing={routeEditing}
            governingRouteId={governingRoute?.id || null}
            mergeTolerance={draw.mergeTolerance}
            minMergePoints={draw.minMergePoints}
            canUndo={draw.canUndo}
            canRedo={draw.canRedo}
            open={panelOpen('routes')}
            onToggleOpen={(v) => setPanel('routes', v)}
            onNew={() => draw.newRoute([...visibleCats])}
            onSelect={(id) => {
              // Clearing the tool is the fix for "clicking edit made me start a
              // new line": `tool` is global, so it stayed on 'route' from the
              // last route you drew and the next map click extended this one.
              draw.setTool(null);
              draw.setActiveRouteId(id);
            }}
            onUpdate={draw.updateRoute}
            onRemove={draw.removeRoute}
            onClear={draw.clearRoute}
            onSetTool={draw.setTool}
            onUndo={draw.undo}
            onRedo={draw.redo}
            onJoin={draw.joinTo}
            savedRoutes={draw.savedRoutes}
            // Saving finishes the edit, so the route starts filtering the map; a loaded route is already saved,
            // so it comes back filtering instead of opening for editing.
            onSaveAs={(id, name) => { draw.saveRouteAs(id, name); draw.setTool(null); draw.setActiveRouteId(null); }}
            onUpdateSaved={(sid, id) => { draw.updateSavedFrom(sid, id); draw.setTool(null); draw.setActiveRouteId(null); }}
            onRenameSaved={draw.renameSavedRoute}
            onDeleteSaved={draw.deleteSavedRoute}
            onLoadSaved={(sid) => {
              const id = draw.loadSavedRoute(sid);
              if (!id) return;
              setLastRouteId(id);
              draw.setActiveRouteId(null);
            }}
          />

          <Panel
            title={`My waypoints${waypoints.length ? ` (${waypoints.length})` : ''}`}
            collapsible
            open={panelOpen('waypoints')}
            onToggle={(v) => setPanel('waypoints', v)}
            help={(
              <>
                <p>
                  Your own pins, separate from the points of a route. Press <b>+ Waypoint</b>,
                  then click the map where you want it. Click again (or drag the dot) to move it,
                  name it, save it. Zoom in for a finer placement.
                </p>
                <p>
                  <b>Your own markers:</b> give a waypoint a category (PC Block, Toolbox...) and it becomes a marker of
                  that kind, with its icon, shown by its filter tick, on routes and in search. Quickest way: right-click
                  a category in Filters, or any marker of that kind, and pick <b>+ Add my own</b>.
                </p>
                <p>Click a name to centre the map on it.</p>
                <p>
                  {userId
                    ? 'Synced to your account — the same points on any computer you sign in on.'
                    : 'Saved on this device only. Sign in on the hub to sync them.'}
                </p>
              </>
            )}
            actions={(
              <button type="button" className="eft-btn eft-btn-sm eft-is-primary"
                onClick={() => startWaypoint()} disabled={!!draft}>
                + Waypoint
              </button>
            )}
          >
            {draft ? (
              <div className="eft-wp-form">
                <div className="eft-note eft-note-tight" style={{ marginBottom: 6 }}>
                  {draft.lat == null
                    ? 'Click the map where you want this waypoint.'
                    : 'Click the map again or drag the dot to move it, then name it.'}
                </div>
                <input
                  className="eft-input"
                  autoFocus
                  onFocus={(e) => e.target.select()}
                  placeholder="Name this spot…"
                  value={draft.name}
                  onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                  onKeyDown={(e) => { if (e.key === 'Enter') commitWaypoint(); if (e.key === 'Escape') setDraft(null); }}
                  style={{ width: '100%', marginBottom: 6 }}
                />
                <select
                  className="eft-select"
                  value={draft.catId}
                  onChange={(e) => setDraft((d) => ({ ...d, catId: e.target.value }))}
                  style={{ width: '100%', marginBottom: 6 }}
                >
                  <option value="">No category: a plain pin, always shown</option>
                  {(data?.categories || []).map((c) => (
                    <option key={c.id} value={c.id}>{c.group} — {c.title}</option>
                  ))}
                </select>
                <div className="eft-note eft-note-tight" style={{ marginBottom: 6 }}>
                  {myMarkerCategory(baseData, draft)
                    ? `Saved as your own ${myMarkerCategory(baseData, draft).title} marker: its icon, its filter tick, routes and search.`
                    : 'A plain pin that always shows. Pick a category to make it a marker of that kind instead.'}
                </div>
                <div className="eft-controls">
                  <button type="button" className="eft-btn eft-btn-sm eft-is-primary" onClick={commitWaypoint}
                    disabled={draft.lat == null}>Save</button>
                  <button type="button" className="eft-btn eft-btn-sm" onClick={() => setDraft(null)}>Cancel</button>
                </div>
              </div>
            ) : null}

            {!waypoints.length && !draft ? (
              <div className="eft-empty">No waypoints on {mapConfig.name} yet.</div>
            ) : null}

            {waypoints.length ? (
              <ul className="eft-linelist">
                {waypoints.map((wp) => (
                  <li key={wp.id}>
                    <span className="eft-swatch" style={{ background: wp.color || '#e0c07a' }} />
                    <button
                      type="button"
                      className="eft-line-text eft-wp-jump"
                      title="Centre the map on this waypoint · double-click to rename"
                      onClick={() => withMap(mapRef.current, (m) => m.panTo([wp.lat, wp.lng]))}
                      onDoubleClick={() => renameWaypoint(wp)}
                    >
                      {wp.name}
                    </button>
                    <button type="button" className="eft-iconbtn" title="Move or rename"
                      onClick={() => setDraft({ ...wp })}>✎</button>
                    <button type="button" className="eft-iconbtn" title="Delete this waypoint"
                      onClick={() => removeWaypoint(wp.id)}>×</button>
                  </li>
                ))}
              </ul>
            ) : null}

            {waypoints.length && !userId ? (
              <div className="eft-note eft-note-tight" style={{ marginTop: 8 }}>
                This device only — sign in on the hub to sync.
              </div>
            ) : null}
          </Panel>

          <QuestLayerPanel
            layer={questLayer.length || !questList.ids.length ? questLayer
              : questList.ids.map((id, i) => ({ n: i + 1, id, name: id, map: null, markers: [] }))}
            mapName={mapConfig.name}
            on={!!prefs.questLayerOn}
            onToggleOn={(v) => setPrefs({ questLayerOn: v })}
            open={panelOpen('quests')}
            onToggleOpen={(v) => setPanel('quests', v)}
            status={questStatus}
            onImage={readQuestImage}
            onRemove={(id) => writeQuestList(questList.ids.filter((x) => x !== id))}
            onClear={() => { writeQuestList([]); setQuestStatus(null); setPrefs({ questLayerOn: false }); }}
            onAdd={(id) => writeQuestList([...questList.ids, id])}
            allQuests={allQuests}
            questMaps={questMaps}
            mapKey={mapKey}
            maps={MAPS}
            onSwitchMap={(key) => setPrefs({ lastMap: key })}
            onJump={jumpToQuest}
          />

          <ZonePanel
            zones={draw.zones}
            categories={data?.categories || []}
            visibleCats={visibleCats}
            activeZoneId={draw.activeZoneId}
            tool={draw.tool}
            hiddenByZone={hidden.byScope.zone}
            open={panelOpen('zones')}
            onToggleOpen={(v) => setPanel('zones', v)}
            onSetTool={draw.setTool}
            onSelect={draw.setActiveZoneId}
            onUpdate={draw.updateZone}
            onRemove={draw.removeZone}
            onMove={draw.moveZone}
          />

          {routeFilter ? (
            <ManifestPanel
              manifest={manifest}
              categories={data?.categories || []}
              route={governingRoute}
              metresPerUnit={metresPerUnit}
              open={panelOpen('manifest')}
              onToggleOpen={(v) => setPanel('manifest', v)}
              onFocus={(pin) => withMap(mapRef.current, (m) => m.panTo([pin.y, pin.x]))}
            />
          ) : null}

          <Panel
            title={`Presets${presets.length ? ` (${presets.length})` : ''}`}
            collapsible
            open={panelOpen('presets')}
            onToggle={(v) => setPanel('presets', v)}
            help={(
              <p>
                A preset is a bundle of filter categories. <b>Right-click a category</b> in Filters
                to add it to one. A preset adds and removes only its own categories, so more than
                one can be on at a time. <b>★ a preset</b> to have it auto-select when the map
                loads — nothing else does. Everything else you turn on this session is gone on
                the next reload.
              </p>
            )}
          >
            {presets.length ? presets.map((p) => (
              <div key={p.id} className="eft-preset-row">
                <button
                  type="button"
                  className={`eft-iconbtn${p.isDefault ? ' eft-is-on' : ''}`}
                  onClick={() => toggleDefault(p.id)}
                  aria-pressed={!!p.isDefault}
                  title={p.isDefault
                    ? 'Default — auto-selected every time the map loads. Click to unset.'
                    : 'Not default — click to auto-select this preset every time the map loads.'}
                >
                  {p.isDefault ? '★' : '☆'}
                </button>
                <button
                  type="button"
                  className={`eft-btn eft-btn-sm${presetActive(p) ? ' eft-is-on' : ''}`}
                  onClick={() => togglePreset(p)}
                  aria-pressed={presetActive(p)}
                  title={`${presetActive(p) ? 'Hide' : 'Show'} ${p.categories.length} categories`}
                  style={{ flex: 1, textAlign: 'left' }}
                >
                  {presetActive(p) ? '■' : '□'} {p.title}
                  <span className="eft-note" style={{ marginLeft: 6 }}>{p.categories.length}</span>
                </button>
                <button type="button" className="eft-btn eft-btn-sm eft-is-danger"
                  onClick={() => removePreset(p.id)} title="Delete this preset">×</button>
              </div>
            )) : (
              <div className="eft-empty">
                No presets. Right-click any filter to start one.
              </div>
            )}
          </Panel>
        </aside>
      ) : null}
    </div>
  );
}
