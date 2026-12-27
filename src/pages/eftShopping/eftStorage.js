// localStorage layer for EFT Shopping.
//
// Stations are keyed by `normalizedName`, never by id: the live tarkov.dev
// station ids and the snapshot's BSG area ids are not guaranteed to be the
// same value, and a saved hideout that silently resets when the tool falls
// back to snapshot data would be worse than no persistence at all. Item
// counts ARE keyed by item id — those are BSG template ids and identical in
// both sources.

import {
  SEED_RAID_KITS, SEED_MED_BASELINE, SEED_AMMO_GROUPS, SEED_AMMO_NOTES,
  SEED_FRUGAL, SEED_MED_NOTES, SEED_WATCHLIST, SEED_FOOD_TIER,
  SEED_LOOT_CALC, SEED_SIGHTS, SEED_MY_LIST, SEED_MY_CRAFTS, SEED_MY_BARTERS,
} from './data/eftSeeds';

const P = 'eftsh_';

export const STORE_KEYS = {
  levels: `${P}levels_v1`,
  targets: `${P}targets_v1`,
  disabled: `${P}disabled_v1`,
  inventory: `${P}inventory_v1`,
  profile: `${P}profile_v1`,
  prefs: `${P}prefs_v1`,
  watchlist: `${P}watchlist_v1`,
  raidKits: `${P}raidkits_v1`,
  medBaseline: `${P}medbaseline_v1`,
  raidChecks: `${P}raidchecks_v1`,
  ammo: `${P}ammo_v1`,
  ammoNotes: `${P}ammonotes_v1`,
  frugal: `${P}frugal_v1`,
  medNotes: `${P}mednotes_v1`,
  foodTier: `${P}foodtier_v1`,
  lootCalc: `${P}lootcalc_v1`,
  sights: `${P}sights_v1`,
  craftGraph: `${P}craftgraph_v1`,
  questsDone: `${P}questsdone_v1`,
  myList: `${P}mylist_v1`,
  myCrafts: `${P}mycrafts_v1`,
  myBarters: `${P}mybarters_v1`,
  sellSaves: `${P}sellsaves_v1`,
  stars: `${P}stars_v1`,
  stash: `${P}stash_v1`,
};

export const DEFAULTS = {
  // { [stationNormalizedName]: currentLevel }
  levels: {},
  // { [stationNormalizedName]: targetLevel } — absent means "go to max"
  targets: {},
  // [stationNormalizedName] excluded from the shopping list
  disabled: [],
  // { [itemId]: countOnHand }
  inventory: {},
  profile: {
    playerLevel: 1,
    // 'BEAR' | 'USEC' | null. A few quests differ by faction; the quest tree shows the player's own version.
    faction: null,
    // { [traderNormalizedName]: loyaltyLevel }
    traders: {},
    // { [skillName]: level }
    skills: {},
  },
  prefs: {
    gameMode: 'pve',
    // 'all' = every remaining level, 'next' = only each station's next level
    scope: 'all',
    groupBy: 'item',
    soloStation: null,
    // Which station cards the hideout grid draws, and the predicate filter over
    // them. Separate from `disabled`, which is about the shopping list.
    hiddenStations: [],
    stationView: 'all',
    // Cards folded to a one-line strip at the bottom of the grid, by hand.
    // Persisted on purpose: a station you have parked stays parked next visit.
    minimizedStations: [],
    // Stations you tagged "later" (their goal defaults to max, see withLaterDefaults in eftHideoutLogic.js).
    laterStations: [],
    // Drops item rows already collected (have >= need) from every station card.
    hideDoneItems: false,
    hideOwned: false,
    showFirOnly: false,
    search: '',
    // Shopping list presentation. 'grid' is the in-raid quick-reference —
    // picture and quantity, nothing else competing for the glance you get
    // between fights. 'table' is the full detail, 'order' is the build order.
    listMode: 'mine',
    // Tile size for the grid, so the same list works on a second monitor and
    // on a phone propped against the keyboard.
    tileSize: 'md',
    // How the hideout list is ordered — see sortShoppingRows. 'level' (lowest
    // station level first) replaced the old rare/common-only `raritySort`.
    listSort: 'level',
    // Shopping-list panels minimized by hand ('ongoing', 'raid', 'value', 'hideout'). Persisted, like
    // minimizedStations: a panel you closed stays closed next visit.
    listClosed: [],
    // Quest tree (/EFTsh/quests): show quests still locked behind ones you have not done, and the trader filter.
    questTreeLocked: false,
    questTreeTrader: 'all',
    // Sell page: hold back Collector's and the Lightkeeper's hand-ins (Trey: Collector "toggle it ON early").
    sellCollector: true,
    sellLightkeeper: true,
  },
  watchlist: SEED_WATCHLIST,
  raidKits: SEED_RAID_KITS,
  medBaseline: SEED_MED_BASELINE,
  // { [kitId]: { [lineText]: true } } — which lines are ticked for the run
  raidChecks: {},
  ammo: SEED_AMMO_GROUPS,
  ammoNotes: SEED_AMMO_NOTES,
  frugal: SEED_FRUGAL,
  medNotes: SEED_MED_NOTES,
  foodTier: SEED_FOOD_TIER,
  lootCalc: SEED_LOOT_CALC,
  sights: SEED_SIGHTS,
  craftGraph: {
    mode: 'overview',        // 'overview' | 'station' | 'item'
    overview: 'chains',      // 'chains' | 'final' | 'intermediate' | 'all'
    stationKey: null,
    itemId: null,
    direction: 'up',         // 'up' = ingredients, 'down' = used in
    includeTools: true,
    craftableOnly: false,
    autoDepth: 3,
    limit: 12,
    zoom: 1,
    controlsOpen: true,
    detailOpen: true,
    // Node keys the user folded. A leading '!' means "expanded on purpose",
    // which is what overrides the auto-fold depth — see eftCraftGraph.
    collapsed: [],
    // { [nodeKey]: recipeIndex } — which recipe a multi-recipe item is showing.
    recipeChoice: {},
  },
  // Quest ids the user has finished. Ticking one here is what turns
  // "Used in 3 quests" into "Used in quests 1/3" the next time an item comes up.
  questsDone: [],
  // The hand-built list — the opposite of the derived hideout one. `ongoing`
  // carries across raids, `raid` is wiped between them, and `value` is the
  // separate right-hand column of "what is this worth".
  myList: SEED_MY_LIST,
  // The crafts and barters he runs: [{ id, runs, from? }] (barters also carry `sig`, see eftKeepLists.js).
  // runs = how many runs' worth of ingredients to keep; null = keep all of them.
  myCrafts: SEED_MY_CRAFTS,
  myBarters: SEED_MY_BARTERS,
  // { [itemId]: copies } he typed on the Sell page to save on top of everything else that page holds back.
  // Old Save x numbers from the Sell page; moved into `stars` on first load (see eftStars.js), then left empty.
  sellSaves: {},
  // Starred items (Trey, 2026-12-27): { [itemId]: { keep, from } }. keep = copies the Sell page holds back (null = all),
  // from = 'craft' when starred in the station picker on My Crafts, 'site' anywhere else.
  stars: {},
  // The last stash scan the bag scanner sent: { at, mode, shots, rows: [{ itemId, count, fir, sure }], receivedAt,
  // haveFill: { changed, prev, undone? } } (see eftSellLogic.js). null until the first scan arrives.
  stash: null,
};

/**
 * Same trap as the map's prefs: `prefs` is persisted, so changing a default
 * does nothing for anyone who has already used the tool, and localStorage is
 * per-origin so localhost and the deployed site disagree. Bumping PREFS_REV
 * re-applies the listed keys once. Only list a key whose DEFAULT moved.
 */
const PREFS_REV = 2;
const PREFS_REV_RESETS = {
  1: ['listMode'],
  // PVE became its own permanent economy alongside PVP; PVP was only ever the
  // default because it existed first. Force everyone already on 'regular' onto
  // the new default once.
  2: ['gameMode'],
};

function applyPrefsRev(prefs) {
  const from = Number(prefs.__rev) || 0;
  if (from >= PREFS_REV) return prefs;
  const next = { ...prefs };
  for (let rev = from + 1; rev <= PREFS_REV; rev++) {
    for (const key of PREFS_REV_RESETS[rev] || []) next[key] = structuredClone(DEFAULTS.prefs[key]);
  }
  next.__rev = PREFS_REV;
  return next;
}

export function read(name) {
  const fallback = DEFAULTS[name];
  try {
    const raw = localStorage.getItem(STORE_KEYS[name]);
    if (raw === null) return structuredClone(fallback);
    const parsed = JSON.parse(raw);
    if (parsed === null || parsed === undefined) return structuredClone(fallback);
    // Objects get their defaults backfilled so a key added in a later version
    // does not read as undefined against saved data from an earlier one.
    if (!Array.isArray(fallback) && typeof fallback === 'object') {
      const merged = { ...structuredClone(fallback), ...parsed };
      if (name !== 'prefs') return merged;
      const migrated = applyPrefsRev(merged);
      if (migrated !== merged) write('prefs', migrated);
      return migrated;
    }
    return parsed;
  } catch {
    return structuredClone(fallback);
  }
}

export function write(name, value) {
  try {
    localStorage.setItem(STORE_KEYS[name], JSON.stringify(value));
  } catch {
    /* quota or private mode — the session still works, it just won't persist */
  }
}

function readAll() {
  return Object.fromEntries(Object.keys(DEFAULTS).map((k) => [k, read(k)]));
}

// --- Backup / restore ----------------------------------------------------

export function exportAll() {
  return JSON.stringify(
    { format: 'eftsh-backup', version: 1, exportedAt: new Date().toISOString(), data: readAll() },
    null,
    2,
  );
}

/** @returns {{ok:true, keys:string[]} | {ok:false, error:string}} */
export function importAll(json) {
  let parsed;
  try {
    parsed = JSON.parse(json);
  } catch {
    return { ok: false, error: 'That is not valid JSON.' };
  }
  const data = parsed?.data;
  if (parsed?.format !== 'eftsh-backup' || !data || typeof data !== 'object') {
    return { ok: false, error: 'Not an EFT Shopping backup file.' };
  }
  const keys = [];
  for (const name of Object.keys(DEFAULTS)) {
    if (data[name] === undefined) continue;
    write(name, data[name]);
    keys.push(name);
  }
  return { ok: true, keys };
}

export function resetAll() {
  for (const key of Object.values(STORE_KEYS)) {
    try { localStorage.removeItem(key); } catch { /* nothing to do */ }
  }
}
