// Builds src/pages/eftShopping/data/questTree.json: which quest unlocks which, what each quest takes from your stash,
// and what it hands you when you accept it, for PvE and for regular PvP. Free sources only, no keys:
//
// - json.tarkov.dev/{pve,regular}/tasks (+ _en, traders): the static files tarkov.dev's API serves from, up even while
//   its GraphQL server is down. The source for WHICH quests exist in each mode, their hand-ins (counts, alternatives,
//   found-in-raid) and what each hands you at the start.
// - SP-Tushonka's copy of BSG's quests.json (the server files tarkov.dev's own pipeline reads): the source for the
//   UNLOCK ORDER. Since a 2026 patch tarkov.dev shows most story gates only as an unnamed "global variable" (168 PvE
//   quests), while the game file keeps them as plain "after quest X" links, plus level and trader-loyalty gates.
// - The Fandom wiki (questIndex.json): quest ids (so a tick here is the same tick everywhere on /EFTsh), Kappa flags
//   (tarkov.dev marks only 11), and the earlier quests of the few quests newer than the game file.
//
// Usage: npm run eft:questtree

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EFT = path.join(ROOT, 'src/pages/eftShopping');
const OUT = path.join(EFT, 'data/questTree.json');
const UA = 'astral-project eft quest tree builder';
const SPT_QUESTS = 'https://raw.githubusercontent.com/SP-Tushonka/server-csharp/4.1x-dev/Libraries/SPTushonka.Server.Assets/SPT_Data/database/templates/quests.json';
const MODES = ['pve', 'regular'];
const CURRENCY = new Set(['5449016a4bdc2d6f028b456f', '5696686a4bdc2da3298b456a', '569668774bdc2da2298b4568']);
// BSG quest status codes in a "Quest" start condition.
const STATUS = { 2: 'active', 3: 'active', 4: 'complete', 5: 'failed', 6: 'failed', 7: 'failed' };

async function getJson(url) {
  const r = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!r.ok) throw new Error(`${url} -> ${r.status}`);
  return r.json();
}

const wikiKey = (url) => decodeURIComponent(url || '').toLowerCase();
const norm = (s) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

function buildMode({ tasksRaw, en, traders, spt, wiki }) {
  const name = (k) => en.data?.[k] || null;
  const tasks = Object.values(tasksRaw.data.tasks);
  const wikiByUrl = new Map(wiki.map((q) => [wikiKey(q.wikiUrl), q]));
  const wikiByName = new Map(wiki.map((q) => [norm(q.name), q]));
  const wikiOf = (t) => wikiByUrl.get(wikiKey(t.wikiLink)) || wikiByName.get(norm(name(t.name)));
  const loyaltyLevel = (traderId, ll) => traders.get(traderId)?.levels.get(ll) || 0;
  const traderIdByName = new Map([...traders].map(([id, t]) => [t.name, id]));

  const idOf = new Map();
  const unmatched = [];
  for (const t of tasks) {
    const w = wikiOf(t);
    if (!w) unmatched.push(name(t.name) || t.id);
    idOf.set(t.id, w ? w.id : `td-${t.id}`);
  }

  const requires = new Map();
  const addReq = (a, b) => {
    if (!requires.has(a)) requires.set(a, new Set());
    requires.get(a).add(b);
  };
  for (const t of tasks) for (const r of t.taskRequirements || []) if (idOf.has(r.task)) addReq(idOf.get(t.id), idOf.get(r.task));
  const dependsOn = (a, b, seen = new Set()) => {
    if (a === b) return true;
    if (seen.has(a)) return false;
    seen.add(a);
    for (const x of requires.get(a) || []) if (dependsOn(x, b, seen)) return true;
    return false;
  };
  // Game-file links only where tarkov.dev has none of its own or shows an unnamed story gate, and never one that would
  // close a loop: BSG reordered some chains after the game file was copied (The Survivalist Path), and an old link
  // pointing back up the new chain would lock the whole chain forever.
  const sptLinks = new Map();
  let reversed = 0;
  for (const t of tasks) {
    const storyGate = (t.otherRequirements || []).some((o) => o.type === 'globalVariable');
    if ((t.taskRequirements || []).length && !storyGate) continue;
    const id = idOf.get(t.id);
    for (const c of spt[t.id]?.conditions?.AvailableForStart || []) {
      if (c.conditionType !== 'Quest' || !idOf.has(c.target)) continue;
      const target = idOf.get(c.target);
      if (dependsOn(target, id)) { reversed += 1; continue; }
      addReq(id, target);
      if (!sptLinks.has(t.id)) sptLinks.set(t.id, []);
      sptLinks.get(t.id).push(c);
    }
  }

  const quests = tasks.map((t) => {
    const w = wikiOf(t);
    const start = spt[t.id]?.conditions?.AvailableForStart || [];
    const links = new Map();
    const link = (taskId, statuses) => {
      if (!idOf.has(taskId)) return;
      const id = idOf.get(taskId);
      if (!links.has(id)) links.set(id, new Set());
      for (const s of statuses) if (s) links.get(id).add(s);
    };
    for (const r of t.taskRequirements || []) link(r.task, r.status);
    for (const c of sptLinks.get(t.id) || []) link(c.target, (c.status || []).map((s) => STATUS[s]));

    const level = Math.max(
      t.minPlayerLevel || 0,
      ...start.filter((c) => c.conditionType === 'Level').map((c) => Number(c.value) || 0),
      ...start.filter((c) => c.conditionType === 'TraderLoyalty').map((c) => loyaltyLevel(c.target, Number(c.value))),
      ...(t.traderRequirements || []).filter((r) => r.requirementType === 'level').map((r) => loyaltyLevel(r.trader, r.value)),
      ...(w?.loyalty || []).map((l) => loyaltyLevel(traderIdByName.get(l.trader), l.level)),
    );

    const take = [];
    for (const o of t.objectives || []) {
      if ((o.type !== 'giveItem' && o.type !== 'plantItem') || o.optional) continue;
      const ids = (o.items || []).map((i) => (typeof i === 'string' ? i : i.id)).filter(Boolean);
      if (ids.length) take.push({ items: ids, count: o.count || 1, fir: !!o.foundInRaid, plant: o.type === 'plantItem' });
    }
    const given = (t.startRewards?.items || [])
      .map((r) => ({ itemId: typeof r.item === 'string' ? r.item : r.item?.id, count: r.count || 1 }))
      .filter((r) => r.itemId && !CURRENCY.has(r.itemId));

    const quest = {
      id: idOf.get(t.id),
      tdId: t.id,
      name: name(t.name) || w?.name || t.id,
      trader: traders.get(t.trader)?.name || 'Other',
      level,
      after: [...links].map(([id, on]) => ({ id, on: [...on].sort().join('+') || 'complete' })),
      kappa: w ? !!w.kappa : !!t.kappaRequired,
    };
    if (!spt[t.id]) quest.newerThanGameFile = true;
    if (t.factionName && t.factionName !== 'Any') quest.faction = t.factionName;
    if (take.length) quest.take = take;
    if (given.length) quest.given = given;
    if (t.wikiLink) quest.wiki = t.wikiLink;
    return quest;
  });
  const merged = mergeRoutes(quests);
  const filled = fillMissingLinks(merged, tasks, idOf, traders, wiki);
  const storyGated = new Set(tasks.filter((t) => (t.otherRequirements || []).some((o) => o.type === 'globalVariable')).map((t) => t.id));
  for (const q of merged) if (!q.routes && !q.after.length && storyGated.has(q.tdId)) q.storyGate = true;
  return { quests: merged, unmatched, filled: { ...filled, fromGameFile: sptLinks.size, reversed } };
}

// Only quests with no unlock link at all are filled, in this order:
// 1. For a quest newer than the game file, the earlier quests on its wiki page. Each is one way in, because the wiki
//    lists alternatives side by side.
// 2. The quest that unlocks its trader. Jaeger's quests stay hidden until Introduction is done; the game keeps that as
//    Introduction's reward, not as a link on each Jaeger quest.
function fillMissingLinks(quests, tasks, idOf, traders, wiki) {
  const ids = new Set(quests.map((q) => q.id));
  const wikiById = new Map(wiki.map((q) => [q.id, q]));
  const wikiByName = new Map(wiki.map((q) => [norm(q.name), q]));
  const unlockers = new Map();
  for (const t of tasks) {
    for (const u of t.finishRewards?.traderUnlock || []) {
      const trader = traders.get(u.trader?.id || u.trader || u.id || u)?.name;
      if (!trader) continue;
      if (!unlockers.has(trader)) unlockers.set(trader, new Set());
      unlockers.get(trader).add(idOf.get(t.id));
    }
  }
  const asLinks = (list) => (list.length === 1
    ? { after: [{ id: list[0], on: 'complete' }] }
    : { routes: list.map((id) => [{ id, on: 'complete' }]) });
  let fromWiki = 0;
  let fromTrader = 0;
  for (const q of quests) {
    if (q.routes || q.after.length) continue;
    const wikiPrev = q.newerThanGameFile ? [...new Set((wikiById.get(q.id)?.previous || [])
      .map((n) => wikiByName.get(norm(n))?.id)
      .filter((id) => id && id !== q.id && ids.has(id)))] : [];
    const traderPrev = [...(unlockers.get(q.trader) || [])].filter((id) => id !== q.id && ids.has(id));
    const list = wikiPrev.length ? wikiPrev : traderPrev;
    if (!list.length) continue;
    delete q.after;
    Object.assign(q, asLinks(list), { linkSource: wikiPrev.length ? 'wiki' : 'trader unlock' });
    if (wikiPrev.length) fromWiki += 1;
    else fromTrader += 1;
  }
  return { fromWiki, fromTrader };
}

// The game keeps two task records for a few quests. BEAR and USEC versions stay apart (the page shows the one for the
// player's faction). Any other pair is one quest reached by different routes (Battery Change follows either Stick in
// the Wheel or Stabilize Business), so it becomes one record whose `routes` are alternatives: any one unlocks it.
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
  const [tradersRaw, tradersEn, spt] = await Promise.all([
    getJson('https://json.tarkov.dev/regular/traders'),
    getJson('https://json.tarkov.dev/regular/traders_en'),
    getJson(SPT_QUESTS),
  ]);
  const traders = new Map(Object.values(tradersRaw.data.traders || tradersRaw.data).map((t) => [t.id, {
    name: tradersEn.data?.[t.name] || t.name,
    levels: new Map((t.levels || []).map((l) => [l.level, l.requiredPlayerLevel || 0])),
  }]));

  const out = {
    generatedAt: new Date().toISOString(),
    source: 'json.tarkov.dev {pve,regular}/tasks (quests, hand-ins, start items); SP-Tushonka quests.json (unlock order,'
      + ' level and loyalty gates); Fandom wiki (ids, Kappa flags)',
    modes: {},
  };
  for (const mode of MODES) {
    const [tasksRaw, en] = await Promise.all([
      getJson(`https://json.tarkov.dev/${mode}/tasks`),
      getJson(`https://json.tarkov.dev/${mode}/tasks_en`),
    ]);
    const { quests, unmatched, filled } = buildMode({ tasksRaw, en, traders, spt, wiki });
    if (quests.length < 300) throw new Error(`${mode}: only ${quests.length} quests, refusing to overwrite the snapshot`);
    out.modes[mode] = quests;
    const newer = quests.filter((q) => q.newerThanGameFile);
    console.log(`${mode}: ${quests.length} quests, ${quests.filter((q) => q.routes || q.after.length).length} with an unlock link,`
      + ` ${quests.filter((q) => q.given).length} hand you items at the start, ${quests.filter((q) => q.kappa).length} Kappa`);
    console.log(`  unlock links added from the game file to ${filled.fromGameFile} quests (${filled.reversed} outdated ones`
      + ' skipped because they would loop back up a reordered chain);'
      + ` filled from the wiki: ${filled.fromWiki}, from a trader unlock: ${filled.fromTrader}`);
    console.log(`  newer than the game file (${newer.length}): ${newer.map((q) => q.name).join(', ')}`);
    const story = quests.filter((q) => q.storyGate);
    console.log(`  gated only by an unnamed story counter, unlock quest unknown (${story.length}): ${story.map((q) => q.name).join(', ')}`);
    if (unmatched.length) console.log(`  not on the wiki list (kept with a tarkov.dev id): ${unmatched.join(', ')}`);
  }
  fs.writeFileSync(OUT, `${JSON.stringify(out)}\n`);
  console.log(`wrote ${path.relative(ROOT, OUT)} (${Math.round(fs.statSync(OUT).size / 1024)} KB)`);
}

main().catch((err) => { console.error(err); process.exit(1); });
