// The quest tree: which quests are open, which are still locked, and what ticking one done means for the quests
// before it. Pure, like eftQuestLogic.js: plain data in, plain data out, so it is testable without a DOM.
//
// Data: data/questTree.json (npm run eft:questtree): tarkov.dev plus TarkovTracker's data overlay. Quest ids are the
// wiki slugs eftQuestLogic.js uses, so the done-list is one list shared by every EFT tab.
//
// Since patch 1.1.0 a quest opens on up to four kinds of gate, all of which must be met:
// - a LINK to an earlier quest: `complete` (it must be finished), `failed`, or `active` (it only has to be accepted);
// - a trader LOYALTY level;
// - a COUNT: "finish N of this trader's loyalty-level quests", any N of them (quest.counter, tree.counters);
// - the player's level.
// Only a link names a specific earlier quest, so only a link is ever ticked for you. A count says "some 2 of these 10",
// never which 2, and an `active` link proves the earlier quest was accepted, not finished (Trey, 2026-12-18: ticking
// Fuel Crisis had ticked Big Sale, and The Huntsman Path had ticked The Tarkov Shooter Part 3).

const norm = (s) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** Quests are drawn in one lane per trader, in this order; any trader not named here follows. */
export const TRADER_ORDER = ['Prapor', 'Therapist', 'Skier', 'Peacekeeper', 'Mechanic', 'Ragman', 'Jaeger', 'Fence',
  'Lightkeeper', 'Ref', 'BTR Driver'];

/** Every route to a quest; a quest opens when every link on any ONE route is met. */
export const routesOf = (quest) => quest.routes || [quest.after || []];

const onlyStarted = (link) => link.on.split('+').includes('active');

/**
 * @param {object} snapshot  data/questTree.json
 * @param {{ mode?: string, faction?: 'BEAR'|'USEC'|null }} opts
 */
export function buildQuestTree(snapshot, { mode = 'pve', faction = null } = {}) {
  const data = snapshot?.modes?.[mode] || snapshot?.modes?.pve || {};
  const all = data.quests || [];
  const byId = new Map();
  for (const quest of all) {
    const held = byId.get(quest.id);
    if (!held || (faction && quest.faction === faction && held.faction !== faction)) byId.set(quest.id, quest);
  }
  // 36 quests exist for one faction only (Green Corridor is BEAR's); the other faction never gets them.
  const quests = [...byId.values()].filter((q) => !faction || !q.faction || q.faction === faction);
  for (const id of [...byId.keys()]) if (!quests.includes(byId.get(id))) byId.delete(id);
  const unlocks = new Map(quests.map((q) => [q.id, []]));
  for (const q of quests) {
    for (const id of new Set(routesOf(q).flat().map((r) => r.id))) unlocks.get(id)?.push(q.id);
  }
  const factionQuests = new Set(all.filter((q) => q.faction).map((q) => q.id)).size;
  return { quests, byId, unlocks, factionQuests, counters: data.counters || {}, behind: new Map() };
}

/** How many points a trader quest-count has: one per group (a BEAR/USEC pair is one group) with a quest done. */
export function counterCount(tree, doneSet, groupId) {
  const counter = tree.counters[groupId];
  if (!counter) return 0;
  return counter.groups.filter((g) => g.some((id) => doneSet.has(id))).length;
}

/**
 * What ticking `id` done says about the quests before it, followed back to the start.
 * `required`: quests that must be finished (ticked for you). `started`: quests a link only needed accepted, so they
 * may still be running; the page offers them instead of ticking them. Their own requirements are in `required`,
 * because accepting them needed those. When a quest has several routes, only the quests on all of them count.
 */
export function prerequisitesOf(tree, id, visiting = new Set()) {
  if (tree.behind.has(id)) return tree.behind.get(id);
  const empty = { required: new Set(), started: new Set() };
  const quest = tree.byId.get(id);
  if (!quest || visiting.has(id)) return empty;
  visiting.add(id);
  const perRoute = routesOf(quest).map((route) => {
    const required = new Set();
    const started = new Set();
    for (const link of route) {
      if (!tree.byId.has(link.id)) continue;
      const sub = prerequisitesOf(tree, link.id, visiting);
      for (const x of sub.required) required.add(x);
      for (const x of sub.started) started.add(x);
      if (onlyStarted(link)) started.add(link.id);
      else required.add(link.id);
    }
    return { required, started };
  });
  visiting.delete(id);
  const common = (key) => {
    const [first = new Set(), ...rest] = perRoute.map((r) => r[key]);
    return new Set([...first].filter((x) => rest.every((s) => s.has(x))));
  };
  const required = common('required');
  const result = { required, started: new Set([...common('started')].filter((x) => !required.has(x))) };
  tree.behind.set(id, result);
  return result;
}

/** A gate is met when the player's value is at least the quest's; a loyalty level never set reads as 1. */
const loyaltyOf = (loyalty, trader) => Number(loyalty?.[trader]) || 1;

/**
 * 'done' | 'open' | 'locked' for every quest. Open means not done and every gate met. A level of 0 or less means
 * "not set" and gates nothing. `loyalty` is { [trader name]: loyalty level }.
 */
export function questStatuses(tree, done = [], { level = 0, loyalty = {} } = {}) {
  const doneSet = done instanceof Set ? done : new Set(done);
  const status = new Map();
  const visiting = new Set();

  const statusOf = (id) => {
    if (status.has(id)) return status.get(id);
    const quest = tree.byId.get(id);
    if (!quest) return 'done';
    if (doneSet.has(id)) { status.set(id, 'done'); return 'done'; }
    if (visiting.has(id)) return 'locked';
    visiting.add(id);
    const met = (link) => {
      if (!tree.byId.has(link.id)) return true;
      const s = statusOf(link.id);
      return s === 'done' || (onlyStarted(link) && s === 'open');
    };
    const ok = (!(level > 0) || (quest.level || 0) <= level)
      && (quest.loyalty || []).every((g) => loyaltyOf(loyalty, g.trader) >= g.ll)
      && (!quest.counter || counterCount(tree, doneSet, quest.counter.group) >= quest.counter.need)
      && routesOf(quest).some((route) => route.every(met));
    const result = ok ? 'open' : 'locked';
    visiting.delete(id);
    status.set(id, result);
    return result;
  };

  for (const q of tree.quests) statusOf(q.id);
  return status;
}

/** Why a quest is locked, one plain sentence per unmet gate, for the box's tooltip. */
export function lockReasons(tree, status, done, id, { level = 0, loyalty = {} } = {}) {
  const quest = tree.byId.get(id);
  if (!quest || status.get(id) !== 'locked') return [];
  const doneSet = done instanceof Set ? done : new Set(done);
  const out = [];
  if (level > 0 && (quest.level || 0) > level) out.push(`Needs player level ${quest.level}.`);
  for (const g of quest.loyalty || []) {
    const have = loyaltyOf(loyalty, g.trader);
    if (have < g.ll) out.push(`Needs ${g.trader} loyalty level ${g.ll} (you have ${have}).`);
  }
  if (quest.counter) {
    const c = tree.counters[quest.counter.group];
    const have = counterCount(tree, doneSet, quest.counter.group);
    if (c && have < quest.counter.need) {
      out.push(`Needs ${quest.counter.need} of ${c.trader}'s loyalty level ${c.ll} quests finished, any of them (${have} so far).`);
    }
  }
  const routes = routesOf(quest);
  const routeOk = (route) => route.every((link) => {
    const s = status.get(link.id);
    return !tree.byId.has(link.id) || s === 'done' || (onlyStarted(link) && s === 'open');
  });
  if (!routes.some(routeOk)) {
    const names = (route) => route.filter((l) => tree.byId.has(l.id) && status.get(l.id) !== 'done')
      .map((l) => `${tree.byId.get(l.id).name}${onlyStarted(l) ? ' (started or finished)' : ''}`);
    out.push(routes.length > 1
      ? `Needs one of: ${routes.map((r) => names(r).join(' and ')).join('; or ')}.`
      : `Needs ${names(routes[0]).join(' and ')} first.`);
  }
  return out;
}

/**
 * Ticks a quest done and every quest that had to be finished before it. `added` lists only the extra ones; `started`
 * lists quests before it that only had to be accepted, which the page offers to tick.
 */
export function tickQuest(tree, done = [], id) {
  const have = new Set(done);
  const { required, started } = prerequisitesOf(tree, id);
  const added = [...required].filter((x) => !have.has(x) && x !== id);
  const next = [...done];
  if (!have.has(id)) next.push(id);
  next.push(...added);
  return { done: next, added, started: [...started].filter((x) => !have.has(x) && x !== id) };
}

/** Unticks a quest and every ticked quest that could not have been finished without it. */
export function untickQuest(tree, done = [], id) {
  const removed = done.filter((x) => x !== id && prerequisitesOf(tree, x).required.has(id));
  const drop = new Set([id, ...removed]);
  return { done: done.filter((x) => !drop.has(x)), removed };
}

/**
 * What the quests on his in-game list prove (Trey, 2026-12-22: "all the quests that I would have had to have finished
 * in order to be actively on those given quests"). The active quests are never ticked themselves. `added` are the
 * quests a "complete" link chain required; `started` only had to be accepted, so the page asks; `alreadyDone` are
 * active quests ticked done by mistake. Level and loyalty only ever go up: each active quest's own gate was met to
 * accept it, and so was every gate of the quests it required. Counters ("any 2 of these 10") name no quest, so they
 * tick nothing.
 */
export function fillFromActive(tree, done = [], activeIds = [], { level = 0, loyalty = {} } = {}) {
  const have = new Set(done);
  const active = [...new Set(activeIds)].filter((id) => tree.byId.has(id));
  const isActive = new Set(active);
  const required = new Set();
  const started = new Set();
  for (const id of active) {
    const p = prerequisitesOf(tree, id);
    for (const x of p.required) required.add(x);
    for (const x of p.started) started.add(x);
  }
  const added = [...required].filter((x) => !have.has(x) && !isActive.has(x));
  const gated = [...active, ...required].map((id) => tree.byId.get(id)).filter(Boolean);
  const needLevel = Math.max(0, ...gated.map((q) => q.level || 0));
  const raiseLoyalty = {};
  for (const q of gated) {
    for (const g of q.loyalty || []) {
      if (g.ll > loyaltyOf(loyalty, g.trader) && g.ll > (raiseLoyalty[g.trader] || 0)) raiseLoyalty[g.trader] = g.ll;
    }
  }
  return {
    done: [...done, ...added],
    added,
    started: [...started].filter((x) => !have.has(x) && !required.has(x) && !isActive.has(x)),
    alreadyDone: active.filter((id) => have.has(id)),
    raiseLevel: needLevel > (Number(level) || 0) ? needLevel : null,
    raiseLoyalty,
  };
}

export function searchTreeQuests(tree, query, limit = 12) {
  const q = norm(query);
  if (!q) return [];
  const starts = [];
  const contains = [];
  for (const quest of tree.quests) {
    const n = norm(quest.name);
    if (n.startsWith(q)) starts.push(quest);
    else if (n.includes(q)) contains.push(quest);
  }
  return [...starts, ...contains].slice(0, limit);
}

// --- Layout -------------------------------------------------------------------------------------------------------
// Adapted from TarkovKappaNavi's TaskFlowView `computeSwimlaneLayout` (github.com/marlho/TarkovKappaNavi,
// src/components/tasks/TaskFlowView.tsx, MIT License, Copyright (c) 2026 marlho): one lane per trader, a column per
// unlock depth (Kahn's topological sort), and each quest placed on the row of the quest that unlocks it where that row
// is free. Changed here: plain JS, our trader list, room for a checkbox, pure so it can be tested, and a quest's
// loyalty level and quest-count wave set its earliest column, because since 1.1.0 most quests have no link to place
// them by. A count is never drawn as arrows: it names no specific quest. Nor is a trader-unlock link (all 44 Jaeger
// quests would fan out of Introduction).

export const NODE_W = 250;
export const NODE_H = 80;
const LAYER_GAP = 300;
const NODE_GAP = 22;
export const LANE_LABEL_W = 150;
const LANE_PAD = 12;
const LANE_GAP = 6;
const WAVES_PER_TIER = 4;

/** Earliest column for a quest: its loyalty level, then which quest-count wave inside that level. */
function baseColumns(quests) {
  const needs = new Map();
  for (const q of quests) {
    if (!q.counter) continue;
    if (!needs.has(q.counter.group)) needs.set(q.counter.group, new Set());
    needs.get(q.counter.group).add(q.counter.need);
  }
  const waveOf = (q) => (q.counter ? 1 + [...needs.get(q.counter.group)].sort((a, b) => a - b).indexOf(q.counter.need) : 0);
  const tierOf = (q) => q.tier || Math.max(0, ...(q.loyalty || []).map((g) => g.ll));
  return new Map(quests.map((q) => {
    const tier = tierOf(q);
    return [q.id, (tier > 0 ? (tier - 1) * WAVES_PER_TIER : 0) + Math.min(waveOf(q), WAVES_PER_TIER - 1)];
  }));
}

export function layoutQuestLanes(quests) {
  const ids = new Set(quests.map((q) => q.id));
  const before = new Map(quests.map((q) => [q.id, q.linkSource === 'trader unlock' ? []
    : [...new Set(routesOf(q).flat().map((r) => r.id))].filter((id) => ids.has(id))]));

  const inDegree = new Map(quests.map((q) => [q.id, 0]));
  const next = new Map(quests.map((q) => [q.id, []]));
  const edges = [];
  for (const q of quests) {
    for (const from of before.get(q.id)) {
      next.get(from).push(q.id);
      inDegree.set(q.id, inDegree.get(q.id) + 1);
      edges.push({ from, to: q.id });
    }
  }

  const layer = baseColumns(quests);
  const queue = quests.filter((q) => inDegree.get(q.id) === 0).map((q) => q.id);
  while (queue.length) {
    const id = queue.shift();
    const l = layer.get(id);
    for (const to of next.get(id)) {
      layer.set(to, Math.max(layer.get(to), l + 1));
      inDegree.set(to, inDegree.get(to) - 1);
      if (inDegree.get(to) === 0) queue.push(to);
    }
  }
  // Close up columns nothing landed in, so the canvas is no wider than the quests on it.
  const used = [...new Set(layer.values())].sort((a, b) => a - b);
  const compact = new Map(used.map((l, i) => [l, i]));
  for (const [id, l] of layer) layer.set(id, compact.get(l));

  const byTrader = new Map();
  for (const q of quests) {
    if (!byTrader.has(q.trader)) byTrader.set(q.trader, new Map());
    const cols = byTrader.get(q.trader);
    const l = layer.get(q.id);
    if (!cols.has(l)) cols.set(l, []);
    cols.get(l).push(q);
  }
  for (const cols of byTrader.values()) {
    for (const col of cols.values()) col.sort((a, b) => (a.level || 0) - (b.level || 0) || a.name.localeCompare(b.name));
  }

  const row = new Map();
  const placeLane = (cols) => {
    let rows = 0;
    const layers = [...cols.keys()].sort((a, b) => a - b);
    for (const l of layers) {
      const taken = new Set();
      const wants = [];
      const free = [];
      for (const q of cols.get(l)) {
        const from = before.get(q.id).find((id) => row.has(id) && layer.get(id) < l);
        if (from !== undefined) wants.push({ q, at: row.get(from) });
        else free.push(q);
      }
      wants.sort((a, b) => a.at - b.at);
      for (const { q, at } of wants) {
        let r = at;
        for (let step = 1; taken.has(r); step += 1) {
          if (at - step >= 0 && !taken.has(at - step)) { r = at - step; break; }
          if (!taken.has(at + step)) { r = at + step; break; }
        }
        taken.add(r);
        row.set(q.id, r);
      }
      let slot = 0;
      for (const q of free) {
        while (taken.has(slot)) slot += 1;
        taken.add(slot);
        row.set(q.id, slot);
      }
      for (const r of taken) rows = Math.max(rows, r + 1);
    }
    return rows;
  };

  const traders = [...byTrader.keys()].sort((a, b) => {
    const ia = TRADER_ORDER.indexOf(a);
    const ib = TRADER_ORDER.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
  });

  const lanes = [];
  const nodes = [];
  let y = 0;
  for (const trader of traders) {
    const cols = byTrader.get(trader);
    const rows = placeLane(cols);
    const height = LANE_PAD * 2 + rows * (NODE_H + NODE_GAP) - NODE_GAP;
    lanes.push({ trader, y, height, count: [...cols.values()].reduce((n, c) => n + c.length, 0) });
    for (const col of cols.values()) {
      for (const q of col) {
        nodes.push({ id: q.id, quest: q, x: LANE_LABEL_W + layer.get(q.id) * LAYER_GAP + 20, y: y + LANE_PAD + row.get(q.id) * (NODE_H + NODE_GAP) });
      }
    }
    y += height + LANE_GAP;
  }

  const maxLayer = Math.max(0, ...layer.values());
  return {
    nodes,
    edges,
    lanes,
    width: LANE_LABEL_W + (maxLayer + 1) * LAYER_GAP + 40,
    height: Math.max(y, 200),
  };
}
