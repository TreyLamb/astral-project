// How fresh each kind of EFT data is, and whether a patch has landed since it was built.
//
// One list of categories, shared by the refresh scripts (which write data/dataStatus.json),
// the audit, the Settings page and the top-bar dot, so all of them agree on what "stale"
// means. A snapshot built before the newest detected patch is stale whatever its age:
// BSG changes recipes, barters and quests in patches, not on a calendar.

const DAY = 24 * 60 * 60 * 1000;

export const DATA_CATEGORIES = [
  { key: 'hideout', label: 'Hideout and crafts', files: ['hideoutSnapshot.json'], maxAgeDays: 8, auto: true, command: 'eft:snapshot' },
  { key: 'barters', label: 'Barters', files: ['barterSnapshot.json'], maxAgeDays: 8, auto: true, command: 'eft:barters' },
  { key: 'prices', label: 'Flea and trader prices', files: ['prices/pve.json', 'prices/regular.json'], maxAgeDays: 2, auto: true, command: 'eft:prices' },
  { key: 'quests', label: 'Quests (wiki text)', files: ['questIndex.json', 'questDetail.json'], maxAgeDays: 8, auto: true, command: 'eft:quests' },
  { key: 'questTree', label: 'Quest tree (unlock order)', files: ['questTree.json'], maxAgeDays: 8, auto: true, command: 'eft:questtree' },
  { key: 'items', label: 'Item names', files: ['itemNames.json'], maxAgeDays: 8, auto: true, command: 'eft:items' },
  { key: 'gear', label: 'Gear catalog', files: ['gearCatalog.json'], maxAgeDays: 8, auto: true, command: 'eft:gear' },
  { key: 'ammo', label: 'Ammo', files: ['ammoSnapshot.json'], maxAgeDays: 15, auto: true, command: 'eft:ammo' },
  { key: 'space', label: 'Item sizes (stash space)', files: ['spaceSnapshot.json'], maxAgeDays: 31, auto: true, command: 'eft:space' },
  { key: 'gameSpots', label: 'Map quest and BTR spots', files: ['gameSpots.json', 'questMaps.json'], maxAgeDays: 15, auto: true, command: 'eft:gamespots · eft:questmaps' },
  // mapgenie answers scripts with a bot check, and Trey reviews marker changes before they
  // replace a map (map/CLAUDE.md), so markers never refresh on their own.
  { key: 'mapMarkers', label: 'Map markers and locks', files: ['../map/data/markers/customs.json', 'lockIndex.json'], maxAgeDays: 45, auto: false, command: 'eft:markers (reviewed by hand)' },
];

/** The build time a snapshot states about itself, in ms, or null. */
export function builtAt(json) {
  const raw = json?.generatedAt ?? json?.fetchedAt ?? null;
  if (raw == null) return null;
  const t = typeof raw === 'number' ? (raw < 1e12 ? raw * 1000 : raw) : Date.parse(raw);
  return Number.isFinite(t) ? t : null;
}

/**
 * @param {{maxAgeDays:number}} category
 * @param {number|null} generatedAt  oldest build time across the category's files, ms
 * @param {number|null} patchAt      newest detected patch, ms
 * @returns {{state:'fresh'|'old'|'patched'|'unknown', ageDays:number|null}}
 */
export function freshness(category, generatedAt, patchAt, now = Date.now()) {
  if (!generatedAt) return { state: 'unknown', ageDays: null };
  const ageDays = (now - generatedAt) / DAY;
  if (patchAt && generatedAt < patchAt) return { state: 'patched', ageDays };
  return { state: ageDays > category.maxAgeDays ? 'old' : 'fresh', ageDays };
}

/** Every category with its freshness, from a dataStatus.json payload. */
export function statusRows(status, now = Date.now()) {
  const patchAt = status?.lastPatch?.at ? Date.parse(status.lastPatch.at) : null;
  return DATA_CATEGORIES.map((c) => {
    const rec = status?.categories?.[c.key] || {};
    const generatedAt = rec.generatedAt ? Date.parse(rec.generatedAt) : null;
    return { ...c, ...rec, generatedAt, ...freshness(c, generatedAt, patchAt, now) };
  });
}

export const isStale = (row) => row.state === 'old' || row.state === 'patched';
