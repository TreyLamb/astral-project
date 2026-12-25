// Cross-checks between the EFT snapshots. Each check compares two sources that were built
// independently, so a disagreement points at a real error in one of them rather than at our
// own transform agreeing with itself. Pure; scripts/eft-audit-data.mjs runs it on the
// committed files and writes the findings into data/dataStatus.json.
//
// A finding is { check, level: 'ok'|'warn'|'error', message, samples? }.

import { statusRows, isStale } from './eftDataStatus.js';

const CURRENCY = new Set(['5449016a4bdc2d6f028b456f', '5696686a4bdc2da3298b456a', '569668774bdc2da2298b4568']);
const norm = (s) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const pct = (n, d) => (d ? Math.round((100 * n) / d) : 0);

export function auditFreshness(status, now = Date.now()) {
  return statusRows(status, now).map((r) => {
    const age = r.ageDays == null ? 'unknown age' : `${Math.round(r.ageDays)} days old`;
    if (r.lastRun && !r.lastRun.ok) return { check: `refresh:${r.key}`, level: 'error', message: `${r.label}: the last automatic refresh failed (${r.lastRun.error}); the data is ${age}.` };
    if (r.state === 'patched') return { check: `fresh:${r.key}`, level: 'warn', message: `${r.label}: built before the latest patch (${status.lastPatch?.title || 'patch'}), ${age}.` };
    if (isStale(r)) return { check: `fresh:${r.key}`, level: 'warn', message: `${r.label}: ${age}, older than its ${r.maxAgeDays}-day limit.` };
    return { check: `fresh:${r.key}`, level: 'ok', message: `${r.label}: ${age}.` };
  });
}

/** Every barter against the independent trader-assortment scan in the price snapshot. */
export function auditBarters(barterSnap, prices) {
  const traders = prices?.traders || [];
  const scan = new Map();
  for (const [itemId, ti, ll, , , , pay] of prices?.offers || []) {
    if (!pay?.length || pay.every(([id]) => CURRENCY.has(id))) continue;
    const key = `${norm(traders[ti])}|${ll}|${itemId}`;
    if (!scan.has(key)) scan.set(key, []);
    scan.get(key).push(pay.map(([id, n]) => `${id}x${n}`).sort().join(','));
  }
  if (!scan.size) return [{ check: 'barters', level: 'warn', message: 'No trader scan to check barters against.' }];
  const missing = [];
  const differ = [];
  let matched = 0;
  for (const b of barterSnap?.barters || []) {
    if (!b.get?.itemId || b.give.some((g) => !g.itemId)) continue;
    const pays = scan.get(`${norm(b.trader)}|${b.level}|${b.get.itemId}`);
    const mine = b.give.map((g) => `${g.itemId}x${g.count}`).sort().join(',');
    if (!pays) missing.push(`${b.trader} LL${b.level}: ${b.get.name}`);
    else if (!pays.includes(mine)) differ.push(`${b.trader} LL${b.level}: ${b.get.name}`);
    else matched += 1;
  }
  const total = matched + missing.length + differ.length;
  const bad = missing.length + differ.length;
  return [{
    check: 'barters',
    level: pct(bad, total) > 10 ? 'warn' : 'ok',
    message: `Barters vs the live trader scan: ${matched} of ${total} match; ${differ.length} have different inputs, ${missing.length} are not in the scan (quest-locked or changed).`,
    samples: [...differ.slice(0, 8), ...missing.slice(0, 8)],
  }];
}

/** Quest hand-ins: tarkov.dev's task data (quest tree) against the wiki's text (quest index). */
export function auditQuestItems(tree, index, mode = 'pve') {
  const wiki = new Map((index?.quests || []).map((q) => [norm(q.name), q]));
  const quests = tree?.modes?.[mode]?.quests || [];
  const notOnWiki = [];
  const differ = new Set();
  let checked = 0;
  let anyOf = 0;
  for (const q of quests) {
    const w = wiki.get(norm(q.name));
    if (!w) { notOnWiki.push(q.name); continue; }
    for (const t of q.take || []) {
      if (t.plant) continue;
      const hit = (w.items || []).find((i) => t.items.includes(i.itemId));
      // "Hand over any 3 medical items": the wiki writes a category, not items, so there is nothing to compare.
      if (!hit && t.items.length > 1) { anyOf += 1; continue; }
      checked += 1;
      if (!hit) differ.add(`${q.name}: the wiki does not list the item tarkov.dev asks for (x${t.count})`);
      else if (hit.count !== t.count) differ.add(`${q.name}: ${hit.name} x${hit.count} on the wiki, x${t.count} on tarkov.dev`);
    }
  }
  return [{
    check: 'quests',
    level: pct(differ.size, checked) > 5 ? 'warn' : 'ok',
    message: `Quest hand-ins, tarkov.dev vs the wiki (${mode}): ${checked - differ.size} of ${checked} agree, ${anyOf} "any of" hand-ins not comparable; ${notOnWiki.length} tarkov.dev quests have no wiki page in the snapshot.`,
    samples: [...[...differ].slice(0, 10), ...notOnWiki.slice(0, 5).map((n) => `not on the wiki snapshot: ${n}`)],
  }];
}

/** Every item a recipe, barter or quest needs should have a name in the item table. */
export function auditItemNames({ hideout, barters, index, itemNames }) {
  const known = new Set((itemNames?.rows || []).map((r) => r[0]));
  // A category ("hand over 15 face covers") or tarkov.dev's made-up "any dogtag" id is not an item.
  const notItems = new Set([...(itemNames?.notItems || []).map((r) => r[0])]);
  const missing = new Map();
  let groups = 0;
  const want = (id, name, where) => {
    if (!id || known.has(id) || missing.has(id)) return;
    if (notItems.has(id) || !/^[0-9a-f]{24}$/.test(id)) { groups += 1; return; }
    missing.set(id, `${name || id} (${where})`);
  };
  for (const s of hideout?.stations || []) {
    for (const lv of s.levels || []) for (const r of lv.itemRequirements || []) want(r.itemId, hideout.items?.[r.itemId]?.name, s.name);
    for (const c of s.crafts || []) for (const r of [...c.requiredItems, ...c.rewardItems]) want(r.itemId, r.name, `${s.name} craft`);
  }
  for (const b of barters?.barters || []) for (const r of [...b.give, b.get]) want(r.itemId, r.name, `${b.trader} barter`);
  for (const q of index?.quests || []) for (const r of q.items || []) want(r.itemId, r.name, q.name);
  return [{
    check: 'itemNames',
    level: missing.size ? 'warn' : 'ok',
    message: (missing.size ? `${missing.size} items used by recipes, barters or quests are missing from the item table.` : 'Every item a recipe, barter or quest uses is in the item table.')
      + (groups ? ` ${groups} references are to a category or "any dogtag", not one item.` : ''),
    samples: [...missing.values()].slice(0, 10),
  }];
}

export function auditHideoutSource(hideout) {
  const frozen = hideout?.source === 'game-files';
  const errata = (hideout?.errata || []);
  const fixedUpstream = errata.filter((e) => e.found && !e.changed).length;
  return [
    {
      check: 'hideoutSource',
      level: frozen ? 'error' : 'ok',
      message: frozen
        ? 'Hideout and crafts are built from the SPT mirror, which froze in August 2026 (before patch 1.3.0).'
        : `Hideout and crafts are from ${hideout?.source}.`,
    },
    ...(errata.length ? [{
      check: 'errata',
      level: 'ok',
      message: `${errata.length} hand fixes on file: ${errata.length - fixedUpstream} still needed, ${fixedUpstream} already right upstream.`,
      samples: errata.map((e) => `${e.found ? (e.changed ? 'applied' : 'not needed') : 'recipe gone'}: ${e.note}`),
    }] : []),
  ];
}
