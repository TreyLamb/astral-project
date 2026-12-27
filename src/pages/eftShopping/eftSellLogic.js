// The Sell page (/EFTsh/sell): what in a scanned stash is safe to sell. Trey, 2026-12-17: "take a picture of my
// tarkov stash and have the website give me a list of things I can comfortably sell. It should take into account
// future quests, a list of items I frequently barter, items I use in crafting, items I need for hideout upgrade."
//
// The bag scanner (trey-ops/eft/eftscan) sends the stash as `#scan=<base64url JSON>` on this page's URL; the format
// is fixed in decodeScan below and in the scanner's own payload builder, so change both or neither.
//
// Copies are held back in this order: hideout levels you still have to build, single-item quest hand-ins, the keep
// numbers on My Crafts / My Barters, then "any one of these" quest hand-ins, which take your cheapest matching item.
// Found in raid matters twice: a found-in-raid requirement only takes found-in-raid copies, and only found-in-raid
// copies can be sold on the flea, so the rest are valued at the best trader price.

import { isCurrency } from './eftHideoutLogic';

const COLLECTOR = 'Collector';
const LIGHTKEEPER = 'Lightkeeper';

/**
 * @param {string} hash  location.hash ("#scan=..."), or the bare payload
 * @returns {{ok: true, scan: {at, mode, shots, rows: {itemId, count, fir, sure}[]}} | {ok: false, error: string}}
 */
export function decodeScan(hash) {
  const raw = String(hash || '').replace(/^#/, '').replace(/^scan=/, '');
  if (!raw) return { ok: false, error: 'No scan in the link.' };
  let parsed;
  try {
    const b64 = raw.replace(/-/g, '+').replace(/_/g, '/');
    const bytes = Uint8Array.from(atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4)), (c) => c.charCodeAt(0));
    parsed = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return { ok: false, error: 'The scan in the link could not be read.' };
  }
  if (parsed?.v !== 1 || !Array.isArray(parsed.rows)) return { ok: false, error: 'This scan format is not one this page knows.' };
  const rows = [];
  for (const r of parsed.rows) {
    if (!Array.isArray(r) || typeof r[0] !== 'string' || !(Number(r[1]) > 0)) continue;
    rows.push({
      itemId: r[0],
      count: Math.floor(Number(r[1])),
      fir: r[2] == null ? null : Math.max(0, Math.min(Math.floor(Number(r[2])), Math.floor(Number(r[1])))),
      sure: r[3] === 1,
    });
  }
  return {
    ok: true,
    scan: { at: String(parsed.at || ''), mode: parsed.mode === 'regular' ? 'regular' : 'pve', shots: Number(parsed.shots) || 1, rows },
  };
}

/**
 * The hand-ins of every quest not done yet, less what a quest gives you when you start it (Trey: "some quests GIVE
 * the required items when you start them. If the item is given it shouldn't be marked as required").
 *
 * @param quests  quest-tree quests not done (buildQuestTree, faction already applied)
 * @returns {{questId, questName, trader, items: string[], count, fir, plant}[]}
 */
export function questHandIns(quests, { collector = true, lightkeeper = true } = {}) {
  const out = [];
  for (const q of quests) {
    if (!collector && q.name === COLLECTOR) continue;
    if (!lightkeeper && q.trader === LIGHTKEEPER) continue;
    const given = new Map();
    for (const g of q.given || []) given.set(g.itemId, (given.get(g.itemId) || 0) + (g.count || 1));
    for (const t of q.take || []) {
      let count = t.count || 1;
      for (const id of t.items) {
        const g = given.get(id) || 0;
        const used = Math.min(g, count);
        if (used) { given.set(id, g - used); count -= used; }
      }
      if (count > 0) out.push({ questId: q.id, questName: q.name, trader: q.trader, items: t.items, count, fir: !!t.fir, plant: !!t.plant });
    }
  }
  return out;
}

const KIND_BY_CAT = { Backpack: 'bag', Vest: 'rig', SimpleContainer: 'case' };
const KIND_BY_GEAR = { backpack: 'bag', rig: 'rig', secureContainer: 'case' };
const KIND_WORDS = [[/\bbackpack\b/i, 'bag'], [/\b(chest|armored) rig\b/i, 'rig'], [/\bdogtag case\b/i, 'case']];

/**
 * Bags, rigs and cases are never on the sell list (Trey, 2026-12-21: his Dogtag case was offered at 158,100).
 * The item's category decides: BSG's own template class in spaceSnapshot.json, then gearCatalog.json's types. Both
 * snapshots predate some items (6B45 armored rigs, the 2026 copies of the Item / Documents / Weapon cases), so an
 * item in neither falls back to its name: the same name as a known one, or "backpack", "chest rig", "armored rig" or
 * "dogtag case" in it. Not every name ending in "case" ("Sealed weapon case" is a crate you open, "Stolen weapon
 * case" a quest item), so the names a case could have are not guessed at.
 *
 * @param containers  loadSpaceIndex().containers ({id, name, cat})
 * @param gearItems   gearCatalog.json `items`
 * @returns {(itemId: string, name?: string) => 'bag' | 'rig' | 'case' | null}
 */
export function storageKindOf(containers = [], gearItems = {}) {
  const byId = new Map();
  const byName = new Map();
  const add = (id, name, kind) => {
    if (!kind) return;
    byId.set(id, kind);
    if (name) byName.set(name.toLowerCase(), kind);
  };
  for (const c of containers) add(c.id, c.name, KIND_BY_CAT[c.cat]);
  for (const [id, g] of Object.entries(gearItems)) add(id, g.name, (g.types || []).map((t) => KIND_BY_GEAR[t]).find(Boolean));
  return (itemId, name = '') => {
    if (byId.has(itemId)) return byId.get(itemId);
    const n = name.toLowerCase();
    if (!n) return null;
    if (byName.has(n)) return byName.get(n);
    return KIND_WORDS.find(([re]) => re.test(n))?.[1] || null;
  };
}

/** Best sale per copy: a found-in-raid copy can go to the flea or a trader, any other copy only to a trader. */
function unitPrices(price) {
  const flea = price && !price.fleaBuildPriced && price.avg24hPrice ? price.avg24hPrice : 0;
  const trader = price?.bestTraderSell?.price || 0;
  return { flea, trader, vendor: price?.bestTraderSell?.vendor || null, best: Math.max(flea, trader) };
}

/**
 * @param {object} args
 * @param args.stash        scan rows ({itemId, count, fir, sure})
 * @param args.hideoutRows  buildShoppingList(...).rows: {itemId, sources: [{stationName, level, count, foundInRaid}]}
 * @param args.questRows    questHandIns(...)
 * @param args.keeps        keepCounts(...) from eftKeepLists.js (keyed by item id)
 * @param args.priceOf      (itemId) => price fields
 * @param args.nameOf       (itemId) => display name
 * @param args.storageKind  storageKindOf(...): bags, rigs and cases are left out entirely
 * @param args.stars        { [itemId]: { keep } } starred items: never sell below keep copies (null = keep every copy)
 * @returns {{sell: object[], keep: object[], unsure: object[], skipped: object[], total: number}}
 */
export function planSale({
  stash = [], hideoutRows = [], questRows = [], keeps = new Map(), priceOf = () => null, nameOf = (id) => id,
  storageKind = () => null, stars = {},
}) {
  const state = new Map();
  const unsure = [];
  const skipped = [];
  for (const row of stash) {
    if (isCurrency(row.itemId)) continue;
    const kind = storageKind(row.itemId, nameOf(row.itemId));
    if (kind) { skipped.push({ itemId: row.itemId, name: nameOf(row.itemId), kind, count: row.count }); continue; }
    if (!row.sure) { unsure.push({ ...row, name: nameOf(row.itemId) }); continue; }
    const known = row.fir != null;
    state.set(row.itemId, {
      itemId: row.itemId,
      name: nameOf(row.itemId),
      have: row.count,
      fir: row.fir,
      any: known ? 0 : row.count,
      firLeft: known ? row.fir : 0,
      plainLeft: known ? row.count - row.fir : 0,
      price: unitPrices(priceOf(row.itemId)),
      reasons: [],
    });
  }

  const take = (itemId, want, needFir, reason) => {
    const s = state.get(itemId);
    if (!s || want <= 0) return 0;
    let got;
    if (s.fir == null) {
      got = Math.min(want, s.any);
      s.any -= got;
    } else if (needFir) {
      got = Math.min(want, s.firLeft);
      s.firLeft -= got;
    } else {
      const plain = Math.min(want, s.plainLeft);
      s.plainLeft -= plain;
      const fir = Math.min(want - plain, s.firLeft);
      s.firLeft -= fir;
      got = plain + fir;
    }
    if (got > 0) s.reasons.push({ ...reason, count: got });
    else if (needFir && s.fir === 0) s.reasons.push({ ...reason, count: 0, note: 'needs found in raid; yours are not' });
    return got;
  };

  for (const row of hideoutRows) {
    for (const src of [...row.sources].sort((a, b) => a.level - b.level)) {
      take(row.itemId, src.count, src.foundInRaid, { kind: 'hideout', label: `${src.stationName} ${src.level}` });
    }
  }
  for (const q of questRows) {
    if (q.items.length === 1) take(q.items[0], q.count, q.fir, { kind: 'quest', label: q.questName, plant: q.plant });
  }
  for (const [itemId, k] of keeps) {
    if (!itemId || itemId.startsWith('name:')) continue;
    const labels = [...new Set(k.for.map((f) => f.label))];
    take(itemId, k.keep, false, { kind: k.for[0]?.kind || 'craft', label: labels.join(', '), all: k.keep === Infinity });
  }
  for (const q of questRows) {
    if (q.items.length < 2) continue;
    let want = q.count;
    const held = q.items.filter((id) => state.has(id)).sort((a, b) => state.get(a).price.best - state.get(b).price.best);
    for (const id of held) {
      if (want <= 0) break;
      want -= take(id, want, q.fir, { kind: 'quest', label: `${q.questName} (any of ${q.items.length} items)` });
    }
  }

  const leftOf = (s) => (s.fir == null ? s.any : s.firLeft + s.plainLeft);
  for (const [itemId, star] of Object.entries(stars)) {
    const s = state.get(itemId);
    if (!s) continue;
    const held = s.have - leftOf(s);
    take(itemId, star.keep == null ? Infinity : star.keep - held, false, { kind: 'saved', label: 'Starred' });
  }

  const sell = [];
  const keep = [];
  for (const s of state.values()) {
    const left = leftOf(s);
    const value = s.fir == null
      ? left * s.price.best
      : s.firLeft * s.price.best + s.plainLeft * s.price.trader;
    const row = {
      itemId: s.itemId, name: s.name, have: s.have, fir: s.fir, sell: left, keep: s.have - left,
      sellFir: s.fir == null ? null : s.firLeft, sellPlain: s.fir == null ? null : s.plainLeft,
      price: s.price, value, reasons: s.reasons,
    };
    (left > 0 ? sell : keep).push(row);
  }
  sell.sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
  keep.sort((a, b) => a.name.localeCompare(b.name));
  skipped.sort((a, b) => a.name.localeCompare(b.name));
  return { sell, keep, unsure, skipped, total: sell.reduce((n, r) => n + r.value, 0) };
}

/**
 * Hideout "have" counts from a scan (Trey: "if the scanner is not making mistakes it should fill my have counts for
 * me"): only items the scanner was sure of, only items a hideout level still needs. Where a level needs found-in-raid
 * copies and the scan knows which are, the count is the found-in-raid copies.
 */
export function haveCountsFromScan(scan, hideoutRows, inventory = {}) {
  const needs = new Map(hideoutRows.map((r) => [r.itemId, r.sources.some((s) => s.foundInRaid)]));
  const next = { ...inventory };
  const changed = [];
  for (const row of scan.rows) {
    if (!row.sure || !needs.has(row.itemId)) continue;
    const to = needs.get(row.itemId) && row.fir != null ? row.fir : row.count;
    const from = Number(inventory[row.itemId] ?? 0);
    if (to === from) continue;
    next[row.itemId] = to;
    changed.push({ itemId: row.itemId, from, to });
  }
  return { next, changed };
}
