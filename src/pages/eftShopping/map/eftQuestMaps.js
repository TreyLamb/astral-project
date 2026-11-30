// Which maps a quest happens on, and how many spots it has on each (Trey, 2026-11-29).
//
// Two failures led here. "tarkov butcher is a 2 part quest, its just saying its on ground zero instead of listing the
// 2nd part location which is on streets": questIndex.json carries ONE map per quest, the wiki infobox's. Then
// "the quest needle in a haystack is like 6-7 locations and the script only put ONE waypoint down": it has six spots
// on four maps, and the list showed the one on the map he was on and said nothing about the other five. A quest row
// must account for EVERY spot of the quest, wherever it is.

// Canonical name -> how objectives write it. A map is only taken when a preposition leads into it ("on Customs",
// "in the Factory"), so a key or a place named after a map ("Abandoned factory marked key") is not read as one.
const MAP_WORDS = {
  'Streets of Tarkov': 'streets(?: of tarkov)?',
  'Ground Zero': 'ground zero',
  Customs: 'customs',
  Woods: 'woods',
  Shoreline: 'shoreline',
  Interchange: 'interchange',
  Reserve: 'reserve',
  Lighthouse: 'lighthouse',
  'The Lab': '(?:the )?lab(?:s|oratory)?',
  Factory: '(?:the )?factory',
  'The Labyrinth': '(?:the )?labyrinth',
  Icebreaker: 'icebreaker',
  Terminal: 'terminal',
};
const MAP_RES = Object.entries(MAP_WORDS)
  .map(([name, words]) => [name, new RegExp(`\\b(?:on|in|at|from|to)\\s+(?:the\\s+)?${words}\\b`, 'i')]);

/** Objectives (strings or { text }) -> { [map name]: [objective text...] }, maps in first-mentioned order. */
export function objectiveMaps(objectives) {
  const out = {};
  for (const o of objectives || []) {
    const text = typeof o === 'string' ? o : o?.text;
    if (!text) continue;
    for (const [name, re] of MAP_RES) {
      if (!re.test(text)) continue;
      (out[name] ||= []).push(text);
    }
  }
  return out;
}

const norm = (s) => String(s || '').toLowerCase();

/**
 * Where a listed quest happens, as seen from one map.
 *   quest     its questIndex row ({ map })
 *   entry     its questMaps.json row: { objectives: { [map name]: [text] }, spots: { [map key]: count } }
 *   mapKey    the map on screen
 *   maps      mapConfig's [{ key, name }]
 * -> { here: [objective text on this map], onThisMap, elsewhere: [{ key, name, spots, objectives, outdated }] }
 */
export function questWhere(quest, entry, mapKey, maps) {
  const keyOf = (name) => (maps || []).find((m) => norm(m.name) === norm(name))?.key || null;
  const byKey = new Map();
  const at = (key, name) => {
    if (!key) return null;
    if (!byKey.has(key)) byKey.set(key, { key, name: (maps || []).find((m) => m.key === key)?.name || name, spots: 0, objectives: [] });
    return byKey.get(key);
  };
  at(keyOf(quest?.map), quest?.map);
  for (const [name, texts] of Object.entries(entry?.objectives || {})) {
    const row = at(keyOf(name), name);
    if (row) row.objectives.push(...texts);
  }
  for (const [key, n] of Object.entries(entry?.spots || {})) {
    const row = at(key, key);
    if (row) row.spots = n;
  }
  // A mapgenie spot on a map the quest's current objectives never name is left over from an older version of the
  // quest (mapgenie still has The Tarkov Butcher's stash on Shoreline; the game and the wiki moved it to Streets).
  // It is still shown, marked, never hidden.
  const named = Object.keys(entry?.objectives || {}).length > 0;
  for (const r of byKey.values()) r.outdated = named && r.spots > 0 && !r.objectives.length && keyOf(quest?.map) !== r.key;
  const here = byKey.get(mapKey);
  return {
    here: here?.objectives || [],
    onThisMap: !!here,
    elsewhere: [...byKey.values()].filter((r) => r.key !== mapKey),
  };
}
