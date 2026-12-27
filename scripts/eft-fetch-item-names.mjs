// npm run eft:items
//
// The COMPLETE item-name table: every item in the game, id -> name + short name.
//
// WHY THIS EXISTS. Trey, 2026-09-09, after the Aybolit mask returned nothing on /EFTsh/uses:
// "even if an item doesn't have a usage it needs to be in there or i'll just assume our data
// isn't complete." That is the right call and it is the whole point of this file. Before it,
// the Item Uses index was built ONLY from items some other snapshot happened to mention —
// hideout requirements, craft rows, quest needs, barter sides, the gear catalog — roughly 700
// of the game's ~4,100 items. Searching for any of the other 3,400 returned silence, which is
// indistinguishable from "our data is broken". An item with no known uses is a real, useful
// answer; an empty result is not.
//
// SOURCE: SPT's `locales/global/en.json`. This is the same file scripts/eft-fetch-gear-catalog.mjs
// already resolves wiki page titles through, and it is the one SPT path unaffected by the
// Git-LFS problem that blocks `templates/items.json` (see the root CLAUDE.md's EFT notes) —
// it is plain JSON on the raw endpoint, ~2.7 MB.
//
// ⚠ "IS IT AN ITEM" IS DECIDED BY WHETHER IT HAS A ShortName. The locale keys every localizable
// string by template id, so a bare `<id> Name` scan returns 4,760 entries and those include
// factions (BEAR, United Security), maps (Customs, Woods, Streets of Tarkov) and organisations
// (TERRAGROUP, TerraGroup Labs PLC) — none of which belong in an item search. Every one of those
// lacks a `<id> ShortName`, and every real inventory item has one, because the short name is what
// the game prints on the inventory tile. That cut leaves 4,137 and is exact, not a heuristic
// threshold. If a future wipe adds an item with no short name it will be missed — the printed
// count is the canary, same rule the gear catalog's per-type counts follow.
//
// FORMAT is a compact array of [id, name, shortName] triples rather than an object of objects:
// 285 KB against 354 KB, on a file the search needs on the first keystroke. shortName is omitted
// when it equals the name.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { td, mustHave } from './eft-sources.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, '..', 'src', 'pages', 'eftShopping', 'data', 'itemNames.json');

// 2026-12-14: the live game's names. sp-tarkov/server master still printed the Daniel Defense grip as "DD M-LOK"
// where the game now prints "DD VFG", so the bag scanner could not read it. Same source as trey-ops/eft/eftscan/modrank.py.
const SPT = 'https://raw.githubusercontent.com/SP-Tushonka/server-csharp/5.0x-dev/Libraries/'
  + 'SPTushonka.Server.Assets/SPT_Data/database';
const LFS = 'https://lfs.sp-tushonka.com/sp-tushonka/server-csharp/objects';
const UA = { 'User-Agent': 'astral-project-eftsh (personal hideout planner)' };

async function getJson(url) {
  const res = await fetch(url, { headers: UA });
  if (!res.ok) throw new Error(`${url} HTTP ${res.status}`);
  const text = await res.text();
  if (!text.startsWith('version https://git-lfs')) return JSON.parse(text);
  const oid = text.split('oid sha256:')[1].split(/\s/)[0];
  const big = await fetch(`${LFS}/${oid}`, { headers: UA });
  if (!big.ok) throw new Error(`LFS ${oid} HTTP ${big.status}`);
  return big.json();
}

const NAME_KEY = /^([0-9a-f]{24}) Name$/;
const SHORT_KEY = /^([0-9a-f]{24}) ShortName$/;

async function main() {
  // Two locales, merged: SP-Tushonka's full BSG locale (every template id, quest items and
  // dev items included) and json.tarkov.dev's items_en (BSG's live item names, rebuilt every
  // few minutes). tarkov.dev wins on a name both have; an id only one of them has is kept.
  // Either one alone is enough to write the file.
  const sources = [];
  const locale = {};
  try {
    console.log('→ SPT locale (locales/global/en.json) …');
    Object.assign(locale, await getJson(`${SPT}/locales/global/en.json`));
    sources.push('SP-Tushonka/server-csharp 5.0x-dev locales/global/en.json');
  } catch (err) { console.warn(`  skipped: ${err.message}`); }
  try {
    console.log('→ json.tarkov.dev items_en …');
    const en = await td('regular', 'items', { en: true });
    Object.assign(locale, en.data || {});
    sources.push('json.tarkov.dev/regular/items_en');
  } catch (err) { console.warn(`  skipped: ${err.message}`); }
  if (!sources.length) throw new Error('no item locale reachable; keeping the committed file');

  // Quest items (a flash drive, a letter) are items, but BSG's locale often gives them no short
  // name, which the "has a ShortName" test below reads as not-an-item. tarkov.dev's tasks name
  // every quest item a quest asks for, so those ids are kept whatever their short name says.
  // Their names are not always in the item locale (run of 2026-12-23: 104 quest items, none
  // named there), so each takes the first name found: tarkov.dev's tasks file or its _en file,
  // then the wiki quest index, which reads quest item ids off the wiki's own item pages.
  const questItems = new Map();
  const DATA = path.dirname(OUT);
  const readData = (f) => { try { return JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8')); } catch { return {}; } };
  const wikiName = new Map();
  for (const q of readData('questIndex.json').quests || []) for (const i of q.items || []) if (i.itemId && i.name) wikiName.set(i.itemId, i.name);
  try {
    console.log('→ json.tarkov.dev tasks (quest items) …');
    const [tasks, tasksEn] = await Promise.all([td('regular', 'tasks'), td('regular', 'tasks', { en: true })]);
    const en = tasksEn.data || {};
    const tr = (k) => (typeof en[k] === 'string' ? en[k] : null);
    const defs = tasks.data?.questItems || {};
    const list = tasks.data?.tasks || tasks.data || {};
    for (const t of Array.isArray(list) ? list : Object.values(list)) {
      for (const o of t.objectives || []) {
        const id = typeof o.questItem === 'string' ? o.questItem : o.questItem?.id;
        if (!id) continue;
        const def = defs[id] || (typeof o.questItem === 'object' ? o.questItem : {});
        const name = tr(`${id} Name`) || tr(`${id} name`) || (def.name && (tr(def.name) || (/^[0-9a-f]{24} /.test(def.name) ? null : def.name)))
          || locale[`${id} Name`] || wikiName.get(id) || null;
        const short = tr(`${id} ShortName`) || (def.shortName && tr(def.shortName)) || null;
        if (name) questItems.set(id, { name, short });
      }
    }
    console.log(`  ok — ${questItems.size} named quest items`);
  } catch (err) { console.warn(`  quest items skipped: ${err.message}`); }

  // Ids that recipes, barters or quests point at but that are not items (a category such as
  // "Face cover" in "hand over 15 face covers"), so the audit can tell them from a gap.
  const referenced = new Set();
  for (const q of readData('questIndex.json').quests || []) for (const i of q.items || []) if (i.itemId) referenced.add(i.itemId);
  for (const b of readData('barterSnapshot.json').barters || []) for (const g of b.give || []) referenced.add(g.itemId);

  const names = new Map();
  const shorts = new Map();
  for (const [key, value] of Object.entries(locale)) {
    if (typeof value !== 'string' || !value.trim()) continue;
    const n = key.match(NAME_KEY);
    if (n) { names.set(n[1], value.trim()); continue; }
    const s = key.match(SHORT_KEY);
    if (s) shorts.set(s[1], value.trim());
  }
  console.log(`  ok — ${names.size} named template ids, ${shorts.size} with a short name`);

  const rows = [];
  const notItems = [];
  let skipped = 0;
  for (const [id, q] of questItems) if (!names.has(id)) names.set(id, q.name);
  // A quest item the wiki names off its own item page but that neither locale has (run of
  // 2026-12-23: Encrypted drive, Sanitar's letter, the TerraGroup Trail drives and seven more).
  // An id the locale does know (a category such as "Face cover") is left to the rules above.
  let wikiOnly = 0;
  for (const [id, name] of wikiName) {
    if (names.has(id) || !/^[0-9a-f]{24}$/.test(id)) continue;
    names.set(id, name);
    questItems.set(id, { name, short: null });
    wikiOnly += 1;
  }
  console.log(`  ${wikiOnly} quest items named only by the wiki`);
  for (const [id, name] of names) {
    const short = shorts.get(id) || (questItems.has(id) ? questItems.get(id).short || name : null);
    if (!short) {   // a faction / map / org / category, not an item
      skipped += 1;
      if (referenced.has(id)) notItems.push([id, name]);
      continue;
    }
    rows.push(short === name ? [id, name] : [id, name, short]);
  }
  rows.sort((a, b) => a[1].localeCompare(b[1]));
  mustHave('items', rows.length, 4000);

  const payload = {
    generatedAt: new Date().toISOString(),
    source: sources.join(' + '),
    sourceNote:
      'Every template id carrying both a Name and a ShortName. Entries without a ShortName are '
      + 'factions, maps and organisations rather than items, and are excluded — see the file '
      + 'header in scripts/eft-fetch-item-names.mjs.',
    itemCount: rows.length,
    nonItemsSkipped: skipped,
    notItems,
    rows,
  };

  fs.writeFileSync(OUT, `${JSON.stringify(payload)}\n`);
  const kb = (fs.statSync(OUT).size / 1024).toFixed(0);
  console.log(`\nwrote ${path.relative(process.cwd(), OUT)} — ${rows.length} items, ${skipped} non-items skipped, ${kb} KB`);

  // Canary: this is the item the whole change came from. If SPT drops it, say so loudly rather
  // than silently shipping a table that cannot answer the question that prompted the file.
  const canary = rows.find(([, name]) => name === 'Aybolit mask');
  console.log(canary ? '  canary ok — "Aybolit mask" present' : '  ⚠ canary MISSING — "Aybolit mask" not in the locale');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
