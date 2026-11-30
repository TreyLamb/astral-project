/**
 * Spots that come from the GAME's own coordinates (BTR stops, quest zones) placed onto mapgenie's basemaps.
 *
 * Why this exists (2026-11-29): mapgenie never updated Lighthouse for patch 1.1.5, so it has no BTR stops there,
 * and roughly half of all quests have no mapgenie marker at all. tarkov.dev (json.tarkov.dev mirror) and
 * TarkovQuestie publish those in game coordinates (x, z). This module fits game -> mapgenie lat/lng per map from
 * anchors present in both (locked doors joined by key id, BTR stops joined by name) and merges the results into
 * a map record at load time. Built by `npm run eft:gamespots`.
 */

export const BTR_CAT = 4743;
export const QUEST_ZONE_CAT = 990955;
export const DRAWER_CAT = 990956;
/** Category id -> the category whose sprite it borrows. */
export const SPRITE_ALIAS = { [QUEST_ZONE_CAT]: 955, [DRAWER_CAT]: 1017 };
/** Icon name -> the icon whose legend glyph it borrows. */
export const GLYPH_ALIAS = { drawer: 'filing_cabinet' };

/**
 * The game's loot container name (SPT locale) -> the icon of the mapgenie category it is drawn in. Matched on
 * the category ICON, never its id. Drawers have no mapgenie category, so they get their own (off by default).
 * Trey, 2026-11-29: "i'm standing in building 1 on lighthouse and there's 2 pc blocks by me but they aren't on
 * the map" — mapgenie's Lighthouse predates the 1.1.5 rework; the game's own container list has them.
 */
export const CONTAINER_ICON = {
  'PC block': 'pc_block', Toolbox: 'toolbox', 'Weapon box': 'weapon_box', 'Duffle bag': 'duffle_bag',
  Jacket: 'clothes', 'Dead Scav': 'dead_scav', Safe: 'safe', 'Wooden crate': 'crate',
  'Technical supply crate': 'crate', 'Grenade box': 'grenade', 'Wooden ammo box': 'ammo_box',
  'Medbag SMU06': 'meds', Medcase: 'meds', 'Ration supply crate': 'provisions', 'Buried barrel cache': 'cache',
  'Ground cache': 'cache', 'Cash register': 'money', 'Plastic suitcase': 'other_loot', 'Filing cabinet': 'filing_cabinet',
  Drawer: 'drawer', 'Medical supply crate': 'meds', 'Common fund stash': 'cache',
};

function lsq3(rows, b) {
  const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  const v = [0, 0, 0];
  rows.forEach((r, k) => {
    for (let i = 0; i < 3; i++) {
      v[i] += r[i] * b[k];
      for (let j = 0; j < 3; j++) M[i][j] += r[i] * r[j];
    }
  });
  for (let i = 0; i < 3; i++) {
    let p = i;
    for (let k = i + 1; k < 3; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k;
    [M[i], M[p]] = [M[p], M[i]];
    [v[i], v[p]] = [v[p], v[i]];
    if (Math.abs(M[i][i]) < 1e-12) return null;
    for (let k = 0; k < 3; k++) {
      if (k === i) continue;
      const f = M[k][i] / M[i][i];
      for (let j = 0; j < 3; j++) M[k][j] -= f * M[i][j];
      v[k] -= f * v[i];
    }
  }
  return v.map((x, i) => x / M[i][i]);
}

function plainFit(pairs) {
  if (pairs.length < 3) return null;
  const rows = pairs.map((p) => [p.x, p.z, 1]);
  const lat = lsq3(rows, pairs.map((p) => p.lat));
  const lng = lsq3(rows, pairs.map((p) => p.lng));
  return lat && lng ? { lat, lng } : null;
}

export const toLatLng = (T, x, z) => [T.lat[0] * x + T.lat[1] * z + T.lat[2], T.lng[0] * x + T.lng[1] * z + T.lng[2]];

/** Map units (lat/lng) per game metre, from the fit itself. */
export const unitsPerMetre = (T) => Math.sqrt(Math.abs(T.lat[0] * T.lng[1] - T.lat[1] * T.lng[0]));

const miss = (T, p) => {
  const [la, ln] = toLatLng(T, p.x, p.z);
  return Math.hypot(la - p.lat, ln - p.lng);
};

/**
 * Robust affine fit of game (x, z) -> (lat, lng). Anchors that disagree with the rest by more than 3x the median
 * are dropped (a mis-joined key, a door mapgenie placed loosely), and the error is measured leave-one-out over
 * the kept anchors, in metres, so it is an honest "how far off is a NEW point" figure, not a fit to itself.
 */
export function fitGameToMap(pairs) {
  let kept = pairs;
  let T = plainFit(kept);
  if (!T) return null;
  // Each anchor is judged against a fit made WITHOUT it: one far-off anchor drags a plain fit toward itself and
  // hides among the residuals it caused. Drop the worst while it is over 3x the median and over 5 m.
  while (kept.length > 5) {
    const loo = kept.map((p) => {
      const t = plainFit(kept.filter((q) => q !== p));
      return t ? miss(t, p) / unitsPerMetre(t) : Infinity;
    });
    const med = [...loo].sort((a, b) => a - b)[Math.floor(loo.length / 2)];
    const worst = loo.indexOf(Math.max(...loo));
    if (!(loo[worst] > med * 3 && loo[worst] > 5)) break;
    kept = kept.filter((_, i) => i !== worst);
  }
  T = plainFit(kept);
  const upm = unitsPerMetre(T);
  const loo = kept.map((p) => {
    const t = plainFit(kept.filter((q) => q !== p));
    return t ? miss(t, p) / upm : Infinity;
  }).sort((a, b) => a - b);
  return {
    ...T,
    anchors: pairs.length,
    kept: kept.length,
    dropped: pairs.filter((p) => !kept.includes(p)).map((p) => p.name),
    errMedian: Math.round(loo[Math.floor(loo.length / 2)]),
    errP90: Math.round(loo[Math.min(loo.length - 1, Math.floor(loo.length * 0.9))]),
  };
}

export const normStop = (s) => String(s || '').toLowerCase().replace(/^btr\s+/, '').replace(/[^a-z0-9]+/g, ' ').trim();

/**
 * Merge game-coordinate spots into a mapgenie map record. Returns a new record; never mutates the import.
 * BTR stops already drawn by mapgenie (same name) are left as they are; the rest are added in the BTR category,
 * which is created when the map has none (Lighthouse). Quest zones get their own category.
 */
export function withGameSpots(record, spots) {
  if (!record || !spots) return record;
  const categories = [...record.categories];
  const markers = [...record.markers];
  let btr = categories.find((c) => c.icon === 'btr_stop');
  const haveStops = new Set(markers.filter((m) => btr && m.cat === btr.id).map((m) => normStop(m.title)));
  const newStops = (spots.btr || []).filter((s) => !haveStops.has(normStop(s.name)));
  if (newStops.length) {
    if (!btr) {
      btr = { id: BTR_CAT, title: 'BTR Stop', group: 'Locations', groupId: 202, icon: 'btr_stop', color: '453A49',
        displayType: 'marker', circle: null, premium: false, count: 0 };
      categories.push(btr);
    }
    for (const s of newStops) markers.push({ id: s.id, cat: btr.id, title: `BTR ${s.name}`, desc: s.desc, lat: s.lat, lng: s.lng });
    const i = categories.indexOf(btr);
    categories[i] = { ...btr, count: markers.filter((m) => m.cat === btr.id).length };
  }
  const zones = spots.questZones || [];
  if (zones.length) {
    categories.push({ id: QUEST_ZONE_CAT, title: 'Quest Zone (game data)', group: 'Locations', groupId: 202,
      icon: 'quest_item', color: '453A49', displayType: 'marker', circle: null, premium: false, count: zones.length });
    for (const z of zones) {
      markers.push({ id: z.id, cat: QUEST_ZONE_CAT, title: z.title, desc: z.desc, lat: z.lat, lng: z.lng, ...(z.ring ? { ring: z.ring } : {}) });
    }
  }
  // Loot containers the game has and mapgenie does not (the build script already dropped any within reach of a
  // mapgenie marker of the same kind). Each joins the mapgenie category with its icon.
  const containers = spots.containers || [];
  if (containers.length) {
    const byIcon = new Map(categories.map((c) => [c.icon, c]));
    if (!byIcon.has('drawer') && containers.some((c) => c.icon === 'drawer')) {
      const drawer = { id: DRAWER_CAT, title: 'Drawer (game data)', group: 'Loot', groupId: 200, icon: 'drawer',
        color: '386150', displayType: 'marker', circle: null, premium: false, count: 0 };
      categories.push(drawer);
      byIcon.set('drawer', drawer);
    }
    const added = new Map();
    for (const c of containers) {
      const cat = byIcon.get(c.icon);
      if (!cat) continue;
      markers.push({ id: c.id, cat: cat.id, title: c.title, desc: c.desc, lat: c.lat, lng: c.lng });
      added.set(cat.id, (added.get(cat.id) || 0) + 1);
    }
    for (const [id, n] of added) {
      const i = categories.findIndex((c) => c.id === id);
      categories[i] = { ...categories[i], count: (categories[i].count || 0) + n };
    }
  }
  return { ...record, categories, markers };
}
