// Builds src/pages/eftShopping/data/questTree.json: which quest unlocks which, what each quest takes from your stash,
// and what it hands you when you accept it, for PvE and for regular PvP. Free sources only, no keys:
//
// - json.tarkov.dev/{pve,regular}/tasks (+ _en, traders): the static files tarkov.dev's API serves from. The source for
//   which quests exist, their real "after quest X" links, hand-ins (counts, alternatives, found-in-raid) and start items.
// - TarkovTracker's data overlay (dist/overlay.json; Copyright (c) 2026 TarkovTracker.org, code MIT, data CC BY-NC 4.0,
//   read from the public MIT fork github.com/miwidot/stammtisch-tracker-overlay because the original repo is no longer
//   public). Its corrections to tarkov.dev (missing trader-loyalty gates, disabled event quests, quests tarkov.dev lacks
//   such as Lightkeeper's) and, above all, its `progressionCounters`: since patch 1.1.0 (August 2026) most side quests
//   open when you have finished N quests of one trader's loyalty-level pool, which tarkov.dev shows only as an unnamed
//   "global variable". The overlay names the pool. Its docs/GLOBAL_VARIABLE_MECHANICS.md is the evidence.
// - The Fandom wiki (questIndex.json): quest ids (so a tick here is the same tick everywhere on /EFTsh) and Kappa flags.
//
// Not used any more: SP-Tushonka's copy of the game's quests.json. It predates patch 1.1.0, so its links are the OLD
// chains (it said Fuel Crisis waits for Big Sale; in the game it does not). See LESSONS.md, 2026-12-18.
//
// Usage: npm run eft:questtree

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EFT = path.join(ROOT, 'src/pages/eftShopping');
const OUT = path.join(EFT, 'data/questTree.json');
const UA = 'astral-project eft quest tree builder';
const OVERLAY = 'https://raw.githubusercontent.com/miwidot/stammtisch-tracker-overlay/main/dist/overlay.json';
const MODES = ['pve', 'regular'];
const CURRENCY = new Set(['5449016a4bdc2d6f028b456f', '5696686a4bdc2da3298b456a', '569668774bdc2da2298b4568']);

async function getJson(url) {
  const r = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!r.ok) throw new Error(`${url} -> ${r.status}`);
  return r.json();
}

const wikiKey = (url) => decodeURIComponent(url || '').toLowerCase();
const norm = (s) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const idOfRef = (x) => (typeof x === 'string' ? x : x?.id);

// The overlay's documented merge (docs/INTEGRATION.md): shared fields, then the mode's, each replacing the field it
// names; objectives are patched by id, objectivesRemove drops, objectivesAdd appends.
function applyOverride(task, ...overrides) {
  let out = task;
  for (const o of overrides) {
    if (!o) continue;
    const { objectives, objectivesAdd, objectivesRemove, ...fields } = o;
    out = { ...out, ...fields };
    if (objectives) out.objectives = (out.objectives || []).map((obj) => (objectives[obj.id] ? { ...obj, ...objectives[obj.id] } : obj));
    if (objectivesRemove) out.objectives = (out.objectives || []).filter((obj) => !objectivesRemove.includes(obj.id));
    if (objectivesAdd) out.objectives = [...(out.objectives || []), ...objectivesAdd];
  }
  return out;
}

function buildMode({ mode, tasksRaw, en, traders, overlay, wiki }) {
  const name = (k) => en.data?.[k] || null;
  const modeLayer = overlay.modes?.[mode] || {};
  const byTaskId = new Map();
  for (const t of [
    ...Object.values(tasksRaw.data.tasks),
    ...Object.values(overlay.tasksAdd || {}),
    ...Object.values(modeLayer.tasksAdd || {}),
  ]) if (!byTaskId.has(t.id)) byTaskId.set(t.id, t);
  // Prestige quests (New Beginning) exist only after a prestige reset, so they are not part of a wipe's tree.
  const tasks = [...byTaskId.values()]
    .map((t) => applyOverride(t, overlay.tasks?.[t.id], modeLayer.tasks?.[t.id]))
    .filter((t) => !t.disabled && !(t.requiredPrestige?.prestigeLevel > 0));

  const wikiByUrl = new Map(wiki.map((q) => [wikiKey(q.wikiUrl), q]));
  const wikiByName = new Map(wiki.map((q) => [norm(q.name), q]));
  const titleOf = (t) => name(t.name) || t.name;
  const wikiOf = (t) => wikiByUrl.get(wikiKey(t.wikiLink)) || wikiByName.get(norm(titleOf(t)));
  const traderOf = (t) => traders.get(idOfRef(t.trader))?.name || t.trader?.name || 'Other';

  const idOf = new Map();
  const unmatched = [];
  for (const t of tasks) {
    const w = wikiOf(t);
    if (!w) unmatched.push(titleOf(t) || t.id);
    idOf.set(t.id, w ? w.id : `td-${t.id}`);
  }

  // Pools: which quests count toward each trader loyalty-level counter. A group is one point however many of its
  // quests are done (BEAR and USEC versions of one quest count once).
  const counters = {};
  for (const [groupId, c] of Object.entries(overlay.progressionCounters?.[mode] || {})) {
    const d = c.derivation || {};
    const groups = d.type === 'taskGroupCompletions'
      ? d.groups.map((g) => (Array.isArray(g) ? g : g.anyOf))
      : (d.taskIds || []).map((id) => [id]);
    counters[groupId] = {
      trader: traders.get(c.pool?.traderId)?.name || 'Other',
      ll: c.pool?.loyaltyLevel || 0,
      groups: groups.map((g) => [...new Set(g.filter((id) => idOf.has(id)).map((id) => idOf.get(id)))]).filter((g) => g.length),
      sure: c.verification === 'verified',
    };
  }

  const tiers = overlay.traderTaskGroups?.[mode] || {};
  const unknownGates = [];
  const quests = tasks.map((t) => {
    const w = wikiOf(t);
    const links = new Map();
    for (const r of t.taskRequirements || []) {
      const target = idOfRef(r.task);
      if (!idOf.has(target)) continue;
      const id = idOf.get(target);
      if (!links.has(id)) links.set(id, new Set());
      for (const s of r.status || []) links.get(id).add(s);
    }

    const quest = {
      id: idOf.get(t.id),
      tdId: t.id,
      name: titleOf(t) || w?.name || t.id,
      trader: traderOf(t),
      level: t.minPlayerLevel || 0,
      after: [...links].map(([id, on]) => ({ id, on: [...on].sort().join('+') || 'complete' })),
      kappa: w ? !!w.kappa : !!t.kappaRequired,
    };
    if (tiers[t.id] !== undefined) quest.tier = tiers[t.id];
    const loyalty = (t.traderRequirements || []).filter((r) => r.requirementType === 'level' || r.requirementType === undefined)
      .map((r) => ({ trader: traders.get(idOfRef(r.trader))?.name || r.trader?.name, ll: r.value }));
    if (loyalty.length) quest.loyalty = loyalty;
    const rep = (t.traderRequirements || []).filter((r) => r.requirementType === 'reputation')
      .map((r) => ({ trader: traders.get(idOfRef(r.trader))?.name || r.trader?.name, cmp: r.compareMethod, value: r.value }));
    if (rep.length) quest.rep = rep;

    for (const o of t.otherRequirements || []) {
      if (o.type === 'globalVariable' && counters[o.variableId] && (o.compareMethod || '>=') === '>=') {
        quest.counter = { group: o.variableId, need: o.value };
      } else if (o.type === 'storyObjective') {
        (quest.story ||= []).push(`${o.storyChapter?.name || 'Story'}: ${o.objective?.name || 'a story step'}`);
      } else {
        // A gate the static data cannot evaluate (dialogue choices, a story counter with no named pool). It shows as a
        // tag and does not lock the quest, because nothing the player can tick would ever open it.
        quest.unknownGate = true;
        unknownGates.push(`${quest.name} (${o.type})`);
      }
    }

    const take = [];
    for (const o of t.objectives || []) {
      if ((o.type !== 'giveItem' && o.type !== 'plantItem') || o.optional) continue;
      const ids = (o.items || []).map((i) => (typeof i === 'string' ? i : i.id)).filter(Boolean);
      if (ids.length) take.push({ items: ids, count: o.count || 1, fir: !!o.foundInRaid, plant: o.type === 'plantItem' });
    }
    const given = (t.startRewards?.items || [])
      .map((r) => ({ itemId: typeof r.item === 'string' ? r.item : r.item?.id, count: r.count || 1 }))
      .filter((r) => r.itemId && !CURRENCY.has(r.itemId));

    if (t.factionName && t.factionName !== 'Any') quest.faction = t.factionName;
    if (take.length) quest.take = take;
    if (given.length) quest.given = given;
    if (t.wikiLink) quest.wiki = t.wikiLink;
    return quest;
  });

  const merged = mergeRoutes(quests);
  const fromTrader = linkTraderUnlocks(merged, tasks, idOf, traders);
  return { quests: merged, counters, unmatched, unknownGates, fromTrader };
}

// A trader you have to unlock (Jaeger, after Introduction) gates every one of their quests, but the game keeps that as
// the unlocking quest's reward, not as a link on each quest. Each of that trader's quests with no link of its own gets
// the unlocking quest as one, so ticking any Jaeger quest also ticks Introduction.
function linkTraderUnlocks(quests, tasks, idOf, traders) {
  const unlockers = new Map();
  for (const t of tasks) {
    for (const u of t.finishRewards?.traderUnlock || []) {
      const trader = traders.get(idOfRef(u.trader) || idOfRef(u))?.name;
      if (!trader) continue;
      if (!unlockers.has(trader)) unlockers.set(trader, new Set());
      unlockers.get(trader).add(idOf.get(t.id));
    }
  }
  let linked = 0;
  for (const q of quests) {
    const by = [...(unlockers.get(q.trader) || [])].filter((id) => id !== q.id);
    if (by.length !== 1 || q.routes || q.after.length) continue;
    q.after = [{ id: by[0], on: 'complete' }];
    q.linkSource = 'trader unlock';
    linked += 1;
  }
  return linked;
}

// The game keeps two task records for a few quests. BEAR and USEC versions stay apart (the page shows the one for the
// player's faction). Any other pair is one quest reached by different routes, so it becomes one record whose `routes`
// are alternatives: any one unlocks it.
function mergeRoutes(quests) {
  const groups = new Map();
  for (const q of quests) {
    const key = `${q.id}|${q.faction || ''}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(q);
  }
  const out = [];
  for (const group of groups.values()) {
    const [first] = group;
    const routes = [...new Map(group.map((q) => [JSON.stringify(q.after), q.after])).values()];
    if (routes.length > 1) {
      delete first.after;
      first.routes = routes;
    }
    first.level = Math.min(...group.map((q) => q.level));
    out.push(first);
  }
  return out;
}

async function main() {
  const wiki = JSON.parse(fs.readFileSync(path.join(EFT, 'data/questIndex.json'), 'utf8')).quests;
  const [tradersRaw, tradersEn, overlay] = await Promise.all([
    getJson('https://json.tarkov.dev/regular/traders'),
    getJson('https://json.tarkov.dev/regular/traders_en'),
    getJson(OVERLAY),
  ]);
  if (!overlay.progressionCounters?.pve) throw new Error('overlay has no progressionCounters; refusing to build without them');
  const traders = new Map(Object.values(tradersRaw.data.traders || tradersRaw.data).map((t) => [t.id, {
    name: tradersEn.data?.[t.name] || t.name,
  }]));

  const out = {
    generatedAt: new Date().toISOString(),
    source: 'json.tarkov.dev {pve,regular}/tasks; TarkovTracker data overlay'
      + ` v${overlay.$meta?.version} (${overlay.$meta?.generated}, CC BY-NC 4.0); Fandom wiki (ids, Kappa flags)`,
    modes: {},
  };
  for (const mode of MODES) {
    const [tasksRaw, en] = await Promise.all([
      getJson(`https://json.tarkov.dev/${mode}/tasks`),
      getJson(`https://json.tarkov.dev/${mode}/tasks_en`),
    ]);
    const built = buildMode({ mode, tasksRaw, en, traders, overlay, wiki });
    const { quests, counters } = built;
    if (quests.length < 300) throw new Error(`${mode}: only ${quests.length} quests, refusing to overwrite the snapshot`);
    out.modes[mode] = { quests, counters };
    console.log(`${mode}: ${quests.length} quests; ${quests.filter((q) => q.routes || q.after.length).length} with an unlock link,`
      + ` ${quests.filter((q) => q.counter).length} opened by a trader quest count, ${quests.filter((q) => q.loyalty).length} with a loyalty gate,`
      + ` ${quests.filter((q) => q.given).length} hand you items at the start, ${quests.filter((q) => q.kappa).length} Kappa`);
    console.log(`  ${Object.keys(counters).length} quest-count pools (${Object.values(counters).filter((c) => !c.sure).length} not verified);`
      + ` trader-unlock links added: ${built.fromTrader}`);
    if (built.unknownGates.length) console.log(`  gates the data cannot check (${built.unknownGates.length}): ${built.unknownGates.join(', ')}`);
    if (built.unmatched.length) console.log(`  not on the wiki list (kept with a tarkov.dev id): ${built.unmatched.join(', ')}`);
  }
  fs.writeFileSync(OUT, `${JSON.stringify(out)}\n`);
  console.log(`wrote ${path.relative(ROOT, OUT)} (${Math.round(fs.statSync(OUT).size / 1024)} KB)`);
}

main().catch((err) => { console.error(err); process.exit(1); });
