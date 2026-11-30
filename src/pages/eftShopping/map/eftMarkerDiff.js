// What a mapgenie refresh would change, before anything is replaced (Trey, 2026-11-29: "we should be referencing
// their changes first and if its worth REPLACING the map completely then yes do it, but not blindly replacing").
//
// The 10-19 refresh overwrote Ground Zero's pinned basemap with mapgenie's broken one, and the 11-23 Pro-map change
// would have emptied five maps. Both were silent because the script wrote straight over the committed file. Now a
// refresh lands in a holding folder and this summary is what gets read before `--apply`.

// ~5 m on most maps; a marker nudged less than this is the same marker.
const MOVE_EPS = 0.0002;

/** prev / next: two map records. Returns counts plus the examples worth reading. */
export function diffMapRecords(prev, next) {
  const before = new Map((prev?.markers || []).map((m) => [m.id, m]));
  const after = new Map((next?.markers || []).map((m) => [m.id, m]));
  const added = [...after.values()].filter((m) => !before.has(m.id));
  const removed = [...before.values()].filter((m) => !after.has(m.id));
  const moved = [];
  const retitled = [];
  for (const [id, m] of after) {
    const old = before.get(id);
    if (!old) continue;
    if (Math.hypot(m.lat - old.lat, m.lng - old.lng) > MOVE_EPS) moved.push({ id, title: m.title, from: [old.lat, old.lng], to: [m.lat, m.lng] });
    if ((m.title || '') !== (old.title || '')) retitled.push({ id, from: old.title, to: m.title });
  }
  const catIds = (r) => new Set((r?.categories || []).map((c) => c.id));
  const pc = catIds(prev);
  const nc = catIds(next);
  const oldTiles = prev?.tiles?.url || null;
  const newTiles = next?.tiles?.url || null;
  return {
    before: before.size,
    after: after.size,
    added,
    removed,
    moved,
    retitled,
    categoriesAdded: (next?.categories || []).filter((c) => !pc.has(c.id)).map((c) => c.title),
    categoriesRemoved: (prev?.categories || []).filter((c) => !nc.has(c.id)).map((c) => c.title),
    basemap: oldTiles === newTiles ? null : { from: oldTiles, to: newTiles },
  };
}

/** The diff as lines a person reads before deciding. Empty array when nothing changed. */
export function describeDiff(d) {
  const lines = [];
  const few = (list, f) => list.slice(0, 5).map(f).join('; ') + (list.length > 5 ? `; and ${list.length - 5} more` : '');
  if (d.basemap) lines.push(`BASEMAP CHANGES: ${d.basemap.from} -> ${d.basemap.to}. Open both and look before applying.`);
  if (d.after === 0 && d.before > 0) lines.push(`EVERY MARKER WOULD BE DELETED (${d.before} -> 0). Do not apply.`);
  else if (d.removed.length > d.before * 0.2) lines.push(`${d.removed.length} of ${d.before} markers would be removed (over 20%). Check before applying.`);
  if (d.added.length) lines.push(`+${d.added.length} new: ${few(d.added, (m) => m.title || m.id)}`);
  if (d.removed.length) lines.push(`-${d.removed.length} gone: ${few(d.removed, (m) => m.title || m.id)}`);
  if (d.moved.length) lines.push(`${d.moved.length} moved: ${few(d.moved, (m) => m.title || m.id)}`);
  if (d.retitled.length) lines.push(`${d.retitled.length} renamed: ${few(d.retitled, (m) => `${m.from} -> ${m.to}`)}`);
  if (d.categoriesAdded.length) lines.push(`categories added: ${d.categoriesAdded.join(', ')}`);
  if (d.categoriesRemoved.length) lines.push(`categories removed: ${d.categoriesRemoved.join(', ')}`);
  return lines;
}
