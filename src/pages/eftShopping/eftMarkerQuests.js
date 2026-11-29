// Joins mapgenie's quest markers to the CURRENT quest list (questIndex.json, from the wiki).
//
// mapgenie names a quest marker by whatever the quest was called when the marker was drawn, and BSG has
// renamed quests since: Corporate Perks is still "Developer's Secrets - Part 1" there, Paramedic is
// "Ambulances Again", District Patrol is "Gendarmerie - District Patrol". Searching the map for the name the
// game shows you then finds nothing (Trey, 2026-11-27). The wiki keeps no redirects for these old names, so
// the join is derived, and every rule must leave exactly ONE quest on the marker's own map - a wrong quest
// name on a marker is worse than the old name, which is at least what mapgenie says.

const MAP_NAMES = {
  customs: 'Customs', factory: 'Factory', interchange: 'Interchange', lighthouse: 'Lighthouse',
  reserve: 'Reserve', shoreline: 'Shoreline', woods: 'Woods', 'streets-of-tarkov': 'Streets of Tarkov',
  'ground-zero': 'Ground Zero', 'the-lab': 'The Lab', 'the-labyrinth': 'The Labyrinth', terminal: 'Terminal',
};

export const normQuest = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');

/** "**Quest:** [Name](url)" -> "Name". Null when the marker names no quest. */
export function markerQuestName(desc) {
  const m = /\*\*Quest:\*\*\s*([^\n]+)/.exec(desc || '');
  if (!m) return null;
  const name = m[1].replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*+/g, '').replace(/\s+/g, ' ').trim();
  return name || null;
}

const stripPart1 = (s) => s.replace(/\s*-\s*part\s*1\s*$/i, '').trim();
// mapgenie joins quests that share a marker with "/", "," or " _or_ ": "Road Closed/ Green Corridor".
const PIECE_SEP = /\s*(?:\/|,|\s_?or_?\s)\s*/i;
const endsInPart =(s) => /part\s*\d+\s*$/i.test(s);
// The wiki's image files are named after the quest as it was when the screenshots were taken, and a renamed
// quest's page keeps them: Corporate Perks shows "File:Developer's Secrets - Part 1 Map.png". Prose that merely
// MENTIONS another quest ("finish The Cult - Part 2 first") is not evidence, so only file names count.
const fileNames = (guide) => (String(guide || '').match(/File:[^|\n]*?\.(?:png|jpe?g|gif|webp)/gi) || []).map(normQuest);

/**
 * -> [{ quest, id, via }] (one marker can serve two quests) or null.
 * via: 'exact' | 'part-1' (the game dropped "Part 1" from the first of a series) | 'split' (mapgenie wrote
 * several quests in one name: "Road Closed/ Green Corridor") | 'contains' (one name holds the other:
 * "Gendarmerie - District Patrol") | 'guide' (the current quest's wiki images still carry the old name).
 */
export function resolveQuest(oldName, mapSlug, quests, details = {}, nested = false) {
  if (!oldName) return null;
  const n = normQuest(oldName);
  const hit = (q, via) => ({ quest: q.name, id: q.id, via });
  const exact = quests.filter((q) => normQuest(q.name) === n);
  if (exact.length === 1) return [hit(exact[0], 'exact')];
  if (exact.length > 1) return null;

  const mapName = MAP_NAMES[mapSlug];
  // A quest with no map on the wiki (it spans several) still counts as on every map.
  const local = quests.filter((q) => !q.map || q.map === mapName);
  const one = (list, via) => (list.length === 1 ? [hit(list[0], via)] : null);

  const base = normQuest(stripPart1(oldName));
  if (base !== n) {
    const r = one(local.filter((q) => normQuest(q.name) === base), 'part-1');
    if (r) return r;
  }
  if (nested) return null;

  const pieces = oldName.split(PIECE_SEP).filter((x) => normQuest(x).length >= 4);
  if (pieces.length > 1) {
    const found = pieces.flatMap((x) => resolveQuest(x, mapSlug, quests, details, true) || []);
    if (found.length) return found.map((f) => ({ ...f, via: 'split' }));
  }

  if (!endsInPart(oldName)) {
    // "Glory to CPSU - Part 2" containing "Glory to CPSU" says nothing about which part is which, so a name
    // ending in a part number never takes this rule.
    const contained = local.filter((q) => {
      const k = normQuest(q.name);
      return k.length >= 8 && k !== n && n.includes(k);
    });
    if (contained.length && contained.length <= 2) return contained.map((q) => hit(q, 'contains'));
  }

  if (n.length >= 8) {
    const cited = local.filter((q) => fileNames(details[q.id]?.guide).some((f) => f.includes(n)));
    const g = one(cited, 'guide');
    if (g) return g;
  }
  return null;
}

/** -> { [mapSlug]: { [markerId]: { was, quests: [{ quest, id, via }] } } }, plus the names nothing matched. */
export function buildMarkerQuests(maps, quests, details = {}) {
  const out = {};
  const unmatched = [];
  for (const [slug, data] of Object.entries(maps)) {
    const rows = {};
    for (const m of data.markers || []) {
      const was = markerQuestName(m.desc);
      if (!was) continue;
      const r = resolveQuest(was, slug, quests, details);
      if (!r) { unmatched.push({ map: slug, id: m.id, was }); continue; }
      if (r.some((q) => q.via !== 'exact')) rows[m.id] = { was, quests: r.map(({ quest, id, via }) => ({ quest, id, via })) };
    }
    if (Object.keys(rows).length) out[slug] = rows;
  }
  return { maps: out, unmatched };
}
