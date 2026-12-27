// Names for the /EFTsh/idk box as you type (the same ranking as the bag scanner's fix box, trey-ops eftscan idk.py
// suggest): an exact name first, then one that starts with what you typed, then one that only contains it; shorter
// names first. rows: itemNames.json rows [id, name, short].
export function suggest(rows, text, limit = 8) {
  const t = String(text || '').toLowerCase().split(/\s+/).filter(Boolean).join(' ');
  if (!t) return [];
  const hits = [];
  for (const [id, name, short] of rows) {
    let best = null;
    for (const n of [name, short]) {
      if (!n) continue;
      const low = n.toLowerCase();
      const r = low === t ? 0 : low.startsWith(t) ? 1 : low.includes(t) ? 2 : null;
      if (r !== null && (best === null || r < best)) best = r;
    }
    if (best !== null) hits.push({ id, name, r: best });
  }
  hits.sort((a, b) => a.r - b.r || a.name.length - b.name.length || a.name.localeCompare(b.name));
  return hits.slice(0, limit).map(({ id, name }) => ({ id, name }));
}
