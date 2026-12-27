// Starred items (Trey, 2026-12-27): "a little icon somewhere that i can click to 'star' the item so it will be saved in
// my sell page", with the limit set when he stars it. A star is { keep, from }: keep is how many copies the Sell page
// holds back (null = every copy), from says where he starred it so "wipe all craft items" clears only the station
// picker's stars. Plain data in and out, no React.

export const keepLabel = (keep) => (keep == null ? 'all' : String(keep));

/** Stars with one item starred, its number changed, or (star null) taken off. */
export function setStar(stars, itemId, star) {
  const next = { ...(stars || {}) };
  if (star) next[itemId] = { keep: star.keep ?? null, from: star.from || next[itemId]?.from || 'site' };
  else delete next[itemId];
  return next;
}

/** Stars with every star from one place taken off (from omitted: all of them). */
export function wipeStars(stars, from) {
  if (!from) return {};
  return Object.fromEntries(Object.entries(stars || {}).filter(([, s]) => s.from !== from));
}

/** The old Sell page Save x numbers as stars, without touching a star he already set. */
export function starsFromSaves(stars, saves) {
  const next = { ...(stars || {}) };
  for (const [itemId, n] of Object.entries(saves || {})) {
    if (!next[itemId] && n > 0) next[itemId] = { keep: n, from: 'site' };
  }
  return next;
}

/** A keep number typed into a box: blank means keep all (null), anything else a whole number of 0 or more. */
export const parseKeep = (text) => (String(text).trim() === '' ? null : Math.max(0, Math.floor(Number(text)) || 0));
