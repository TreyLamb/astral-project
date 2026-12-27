// My crafts and My barters: the crafts and barters Trey actually runs, each with how many runs' worth of ingredients
// to keep (Trey, 2026-12-18: "give me a # place to set a threshold. it will be different per item-craft/barter").
// The Sell page reads keepCounts(); the rest serves the editor on /EFTsh/mycrafts. Plain data in and out, no React.
//
// A blank number (runs: null) means "keep every one" until he sets it, so a craft he starred and never finished
// setting up can never make the Sell page call its ingredients sellable.

const norm = (s) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// Barter ids are built by the wiki scraper and end in the row's position on the trader's page, so a re-scrape can
// shift them. The trader, loyalty level and the item you get survive that, so an entry also stores this and is found
// by it when its id is gone.
export const barterSig = (b) => `${b.trader}|${b.level}|${b.get?.itemId || norm(b.get?.name)}`;

export function resolveCraft(craftIndex, entry) {
  return craftIndex?.byId?.get(entry.id) || null;
}

export function resolveBarter(barters, entry) {
  return barters.find((b) => b.id === entry.id) || (entry.sig ? barters.find((b) => barterSig(b) === entry.sig) : null) || null;
}

function rank(query, primary, secondary) {
  const q = norm(query);
  if (q.length < 2) return -1;
  const main = primary.map(norm);
  if (main.some((n) => n.startsWith(q))) return 0;
  if (main.some((n) => n.includes(q))) return 1;
  if (secondary.map(norm).some((n) => n.includes(q))) return 2;
  return -1;
}

function search(list, query, keysOf, limit) {
  const hits = [];
  for (const row of list) {
    const [primary, secondary, label] = keysOf(row);
    const r = rank(query, primary, secondary);
    if (r >= 0) hits.push({ row, r, label });
  }
  hits.sort((a, b) => a.r - b.r || a.label.length - b.label.length || a.label.localeCompare(b.label));
  return hits.slice(0, limit).map((h) => h.row);
}

/** Crafts whose output (first) or an ingredient or the station matches the query. */
export function searchCrafts(craftIndex, query, limit = 12) {
  return search(craftIndex?.crafts || [], query, (c) => [
    c.outputs.map((o) => o.name),
    [...c.inputs.map((i) => i.name), ...c.tools.map((t) => t.name), c.stationName],
    c.outputs.map((o) => o.name).join(' '),
  ], limit);
}

/** Barters whose reward (first) or a payment item or the trader matches the query. */
export function searchBarters(barters, query, limit = 12) {
  return search(barters || [], query, (b) => [
    [b.get?.name],
    [...(b.give || []).map((g) => g.name), b.trader],
    b.get?.name || '',
  ], limit);
}

/**
 * Every craft and barter that uses each item, for the Sell page's "Save for" list. A craft's tool counts as a use.
 * @returns {Map<string, {crafts: {craft, tool: boolean, count}[], barters: {barter, count}[]}>} keyed by item id
 */
export function usesByItem(craftIndex, barters) {
  const out = new Map();
  const add = (id, list, row) => {
    if (!id) return;
    if (!out.has(id)) out.set(id, { crafts: [], barters: [] });
    const rows = out.get(id)[list];
    const same = rows.find((r) => r.craft === row.craft && r.barter === row.barter);
    if (same) same.count += row.count; else rows.push(row);
  };
  for (const craft of craftIndex?.crafts || []) {
    for (const i of craft.inputs) add(i.itemId, 'crafts', { craft, tool: false, count: i.count || 1 });
    for (const t of craft.tools) add(t.itemId, 'crafts', { craft, tool: true, count: 1 });
  }
  for (const barter of barters || []) {
    for (const g of barter.give || []) add(g.itemId, 'barters', { barter, count: g.count || 1 });
  }
  return out;
}

/**
 * How many of each item the starred crafts and barters keep back from selling.
 * A craft's ingredients count once per run; a tool is needed but not used up, so one is kept however many runs.
 *
 * @param {{crafts: {craft, runs}[], barters: {barter, runs}[]}} lists resolved entries; runs null = keep all
 * @returns {Map<string, {itemId, name, keep: number, for: {kind, label, runs, per}[]}>} keep is Infinity for "all"
 */
export function keepCounts({ crafts = [], barters = [] }) {
  const out = new Map();
  const rowFor = (itemId, name) => {
    const key = itemId || `name:${norm(name)}`;
    if (!out.has(key)) out.set(key, { itemId: itemId || null, name, keep: 0, used: 0, tool: 0, for: [] });
    return out.get(key);
  };
  const times = (runs, per) => (runs == null ? Infinity : runs * per);

  for (const { craft, runs } of crafts) {
    const label = `${craft.outputs.map((o) => o.name).join(' + ')} (${craft.stationName} ${craft.level})`;
    for (const i of craft.inputs) {
      const per = i.count || 1;
      const row = rowFor(i.itemId, i.name);
      row.used += times(runs, per);
      row.for.push({ kind: 'craft', label, runs, per });
    }
    for (const t of craft.tools) {
      const row = rowFor(t.itemId, t.name);
      // One tool serves every craft that needs it, so two starred crafts sharing a tool still keep just one.
      if (runs !== 0) row.tool = 1;
      row.for.push({ kind: 'craft', label, runs, per: 1, tool: true });
    }
  }
  for (const { barter, runs } of barters) {
    const label = `${barter.get?.name} (${barter.trader} LL${barter.level})`;
    for (const g of barter.give || []) {
      const per = g.count || 1;
      const row = rowFor(g.itemId, g.name);
      row.used += times(runs, per);
      row.for.push({ kind: 'barter', label, runs, per });
    }
  }
  for (const row of out.values()) row.keep = row.used + row.tool;
  return out;
}
