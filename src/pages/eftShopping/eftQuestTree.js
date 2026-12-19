// The quest tree: which quests are open, which are still locked, and what ticking one done means for the quests
// before it. Pure, like eftQuestLogic.js: plain data in, plain data out, so it is testable without a DOM.
//
// Data: data/questTree.json (npm run eft:questtree), built from tarkov.dev's structured task files. Quest ids are the
// wiki slugs eftQuestLogic.js uses, so the done-list is one list shared by every EFT tab.
//
// An unlock link carries the game's own condition: `complete` (the earlier quest must be finished), `active` (it only
// has to be accepted), `failed` (the branch you get by failing it), or a combination. The page has one "done" tick per
// quest, so a tick means "finished with it, either way".

const norm = (s) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** Quests are drawn in one lane per trader, in this order; any trader not named here follows. */
export const TRADER_ORDER = ['Prapor', 'Therapist', 'Skier', 'Peacekeeper', 'Mechanic', 'Ragman', 'Jaeger', 'Fence',
  'Lightkeeper', 'Ref', 'BTR Driver'];

/** Every route to a quest; a quest opens when every link on any ONE route is met. */
export const routesOf = (quest) => quest.routes || [quest.after || []];

/**
 * @param {object} snapshot  data/questTree.json
 * @param {{ mode?: string, faction?: 'BEAR'|'USEC'|null }} opts
 */
export function buildQuestTree(snapshot, { mode = 'pve', faction = null } = {}) {
  const all = snapshot?.modes?.[mode] || snapshot?.modes?.pve || [];
  const byId = new Map();
  for (const quest of all) {
    const held = byId.get(quest.id);
    if (!held || (faction && quest.faction === faction && held.faction !== faction)) byId.set(quest.id, quest);
  }
  const quests = [...byId.values()];
  const unlocks = new Map(quests.map((q) => [q.id, []]));
  for (const q of quests) {
    for (const id of new Set(routesOf(q).flat().map((r) => r.id))) unlocks.get(id)?.push(q.id);
  }
  const factionQuests = new Set(all.filter((q) => q.faction).map((q) => q.id)).size;
  return { quests, byId, unlocks, factionQuests, ancestors: new Map() };
}

/**
 * Every quest behind `id`, followed back to the start: what ticking `id` done also ticks. Links that only needed the
 * earlier quest accepted count too, because by the time a later quest is done the earlier one is behind you (The
 * Tarkov Shooter Part 6 opens once Part 5 is accepted, and ticking Part 7 should still tick Parts 1 to 6). The rare
 * exception is what the Undo bar is for. When a quest has several routes, only the quests on all of them count.
 */
export function prerequisitesOf(tree, id, visiting = new Set()) {
  if (tree.ancestors.has(id)) return tree.ancestors.get(id);
  const quest = tree.byId.get(id);
  if (!quest || visiting.has(id)) return new Set();
  visiting.add(id);
  const perRoute = routesOf(quest).map((route) => {
    const set = new Set();
    for (const link of route) {
      if (!tree.byId.has(link.id)) continue;
      set.add(link.id);
      for (const before of prerequisitesOf(tree, link.id, visiting)) set.add(before);
    }
    return set;
  });
  visiting.delete(id);
  const [first = new Set(), ...rest] = perRoute;
  const result = new Set([...first].filter((x) => rest.every((s) => s.has(x))));
  tree.ancestors.set(id, result);
  return result;
}

/**
 * 'done' | 'open' | 'locked' for every quest. Open means not done, the player's level is high enough, and some
 * route is met. A level of 0 or less means "not set" and gates nothing.
 */
export function questStatuses(tree, done = [], level = 0) {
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
      return s === 'done' || (link.on.includes('active') && s === 'open');
    };
    const levelOk = !(level > 0) || (quest.level || 0) <= level;
    const result = levelOk && routesOf(quest).some((route) => route.every(met)) ? 'open' : 'locked';
    visiting.delete(id);
    status.set(id, result);
    return result;
  };

  for (const q of tree.quests) statusOf(q.id);
  return status;
}

/** Ticks a quest done and every quest that had to be finished before it. `added` lists only the extra ones. */
export function tickQuest(tree, done = [], id) {
  const have = new Set(done);
  const added = [...prerequisitesOf(tree, id)].filter((x) => !have.has(x));
  const next = [...done];
  if (!have.has(id)) next.push(id);
  next.push(...added);
  return { done: next, added };
}

/** Unticks a quest and every ticked quest that could not have been finished without it. */
export function untickQuest(tree, done = [], id) {
  const removed = done.filter((x) => x !== id && prerequisitesOf(tree, x).has(id));
  const drop = new Set([id, ...removed]);
  return { done: done.filter((x) => !drop.has(x)), removed };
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
// is free. Changed here: plain JS, our trader list, room for a checkbox, and pure so it can be tested.

export const NODE_W = 250;
export const NODE_H = 80;
const LAYER_GAP = 300;
const NODE_GAP = 22;
export const LANE_LABEL_W = 150;
const LANE_PAD = 12;
const LANE_GAP = 6;

export function layoutQuestLanes(quests) {
  const ids = new Set(quests.map((q) => q.id));
  const before = new Map(quests.map((q) => [q.id, [...new Set(routesOf(q).flat().map((r) => r.id))].filter((id) => ids.has(id))]));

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

  const layer = new Map();
  const queue = quests.filter((q) => inDegree.get(q.id) === 0).map((q) => q.id);
  while (queue.length) {
    const id = queue.shift();
    const l = layer.get(id) ?? 0;
    layer.set(id, l);
    for (const to of next.get(id)) {
      layer.set(to, Math.max(layer.get(to) ?? 0, l + 1));
      inDegree.set(to, inDegree.get(to) - 1);
      if (inDegree.get(to) === 0) queue.push(to);
    }
  }
  for (const q of quests) if (!layer.has(q.id)) layer.set(q.id, 0);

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
        const from = before.get(q.id).find((id) => row.has(id) && layer.get(id) === l - 1);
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
