// Regenerates src/pages/eftShopping/data/hideoutSnapshot.json.
//
//   node scripts/eft-fetch-hideout.mjs          (or: npm run eft:snapshot)
//
// Two sources, in order:
//   1. json.tarkov.dev (hideout, crafts, items, traders + their _en files). Current through
//      every patch; tarkov.dev's GraphQL API was retired in July 2026 and is no longer tried.
//   2. SPT game-file mirror. It froze in August 2026, so it predates patch 1.3.0 (Oct 29).
//      Used only when json.tarkov.dev fails, and also read (optionally) for the three recipe
//      flags tarkov.dev does not carry: continuous, locked, per-run limit.
//
// KNOWN_CRAFT_ERRATA (eftTarkovDevJson.js) is applied to whichever source built the file.
// Prices are not taken from here: the app overlays data/prices/<mode>.json.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { td, getJson, mustHave } from './eft-sources.mjs';
import {
  itemTable, traderTable, mapHideout, applyCraftErrata, allCrafts, keepStationKeys,
} from '../src/pages/eftShopping/eftTarkovDevJson.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, '..', 'src', 'pages', 'eftShopping', 'data', 'hideoutSnapshot.json');

const SPT = 'https://raw.githubusercontent.com/sp-tarkov/server/master/project/assets/database';
// Fields the SPT fallback cannot fill, surfaced in the snapshot so the app can
// say why something is blank rather than looking broken.
//
// 'crafts' used to be on this list. It isn't any more: BSG's own
// hideout/production.json carries every recipe, so crafts are now built from the
// game files like everything else and no longer depend on tarkov.dev being up.
const FALLBACK_GAPS = ['prices', 'bonusNames', 'itemSize', 'backgroundColor'];

// SPT areas.json keys stations by a numeric enum. tarkov.dev keys them by name.
// src/models/enums/HideoutAreas.ts
const AREA_NAMES = {
  0: 'Vents', 1: 'Security', 2: 'Lavatory', 3: 'Stash', 4: 'Generator',
  5: 'Heating', 6: 'Water Collector', 7: 'Medstation', 8: 'Nutrition Unit',
  9: 'Rest Space', 10: 'Workbench', 11: 'Intelligence Center', 12: 'Shooting Range',
  13: 'Library', 14: 'Scav Case', 15: 'Illumination', 16: 'Hall of Fame',
  17: 'Air Filtering Unit', 18: 'Solar Power', 19: 'Booze Generator',
  20: 'Bitcoin Farm', 21: 'Christmas Tree', 22: 'Emergency Wall', 23: 'Gym',
  24: 'Weapon Rack', 25: 'Weapon Rack (secondary)', 26: 'Equipment Presets Stand',
  27: 'Cultist Circle',
};

const TRADER_NAMES = {
  '54cb50c76803fa8b248b4571': 'Prapor',
  '54cb57776803fa99248b456e': 'Therapist',
  '579dc571d53a0658a154fbec': 'Fence',
  '58330581ace78e27b8b10cee': 'Skier',
  '5935c25fb3acc3127c3d8cd9': 'Peacekeeper',
  '5a7c2eca46aef81a7ca2145d': 'Mechanic',
  '5ac3b934156ae10c4430e83c': 'Ragman',
  '5c0647fdd443bc2504c2d371': 'Jaeger',
  '638f541a29ffd1183d187f57': 'Lightkeeper',
  '656f0f98d80a697f855d34b1': 'BTR Driver',
  '6617beeaa9cfa777ca915b7c': 'Ref',
};

const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---------------------------------------------------------------------------
// Source 1 — json.tarkov.dev
// ---------------------------------------------------------------------------

// The three recipe flags tarkov.dev does not carry, from the frozen SPT table, by BSG recipe id.
async function sptFlags() {
  try {
    const production = await getJson(`${SPT}/hideout/production.json`);
    return new Map((production.recipes || []).map((r) => [r._id, {
      continuous: !!r.continuous,
      locked: !!r.locked,
      limitPerRun: r.productionLimitCount || 0,
      areaType: (r.requirements || []).find((q) => q.type === 'Area')?.areaType ?? r.areaType,
    }]));
  } catch (err) {
    console.warn(`  SPT recipe flags skipped: ${err.message}`);
    return new Map();
  }
}

async function fromTarkovDevJson(mode = 'regular') {
  const [hideout, hideoutEn, crafts, itemsFile, itemsEn, tradersFile, tradersEn, flags] = await Promise.all([
    td(mode, 'hideout'), td(mode, 'hideout', { en: true }), td(mode, 'crafts'),
    td(mode, 'items'), td(mode, 'items', { en: true }), td(mode, 'traders'), td(mode, 'traders', { en: true }),
    sptFlags(),
  ]);
  const items = itemTable(itemsFile, itemsEn);
  const traders = traderTable(tradersFile, tradersEn);
  // Area 25 is the Weapon Rack's hidden secondary stand: not something you build (see fromSpt).
  hideout.data = Object.fromEntries(Object.entries(hideout.data || {}).filter(([, st]) => st.areaType !== 25));
  const mapped = mapHideout({ hideout, hideoutEn, crafts, items, traders, sptFlags: flags, areaNames: AREA_NAMES });
  mustHave('stations', mapped.stations.length, 20);
  mustHave('crafts', allCrafts(mapped).length, 150);
  mustHave('items', items.size, 3000);
  const nameOf = (id) => items.get(id)?.name || id;
  return {
    source: 'tarkov.dev-json',
    sourceNote: `json.tarkov.dev/${mode} hideout, crafts, items, traders; recipe flags from the SPT mirror where the recipe existed in Aug 2026`,
    gaps: ['prices'],
    ...mapped,
    traders,
    ammo: [],
    provisions: [],
    nameOf,
  };
}

// ---------------------------------------------------------------------------
// Source 2 — SPT game-file mirror (frozen August 2026; used only when json.tarkov.dev fails)
// ---------------------------------------------------------------------------

async function fromSpt() {
  const [areas, locale, handbook, production] = await Promise.all([
    getJson(`${SPT}/hideout/areas.json`),
    getJson(`${SPT}/locales/global/en.json`),
    getJson(`${SPT}/templates/handbook.json`),
    getJson(`${SPT}/hideout/production.json`),
  ]);

  const hbPrice = new Map((handbook.Items || []).map((i) => [i.Id, i.Price]));
  const items = {};
  const keepItem = (templateId) => {
    if (!items[templateId]) {
      const name = locale[`${templateId} Name`] || locale[`${templateId} ShortName`] || templateId;
      items[templateId] = {
        id: templateId,
        name,
        shortName: locale[`${templateId} ShortName`] || name,
        basePrice: hbPrice.get(templateId) ?? 0,
        width: 1, height: 1, slots: 1,
        backgroundColor: 'default',
        wikiLink: null,
        category: null,
        types: [],
        fleaAvailable: true,
        avg24hPrice: null,
        lastLowPrice: null,
        bestTraderSell: null,
        bestTraderBuy: null,
        fleaBuy: null,
      };
    }
    return templateId;
  };

  // --- Crafts, straight from BSG's production table -------------------------
  //
  // A recipe is `requirements[]` -> one `endProduct` x `count`, run in
  // `areaType` at `requiredLevel`. Four requirement kinds matter to us:
  //   Item          consumed input
  //   Tool          needed in the stash but NOT consumed — the distinction is
  //                 the whole point of a crafting graph, so it is kept separate
  //   Area          which station, and at what level
  //   QuestComplete recipe is locked until a quest is done
  // `Resource` (fuel/filter durability) and `GameVersion` (Edge of Darkness
  // exclusives) are carried through as flags rather than dropped.
  const craftsByArea = new Map();
  for (const r of production.recipes || []) {
    const reqs = r.requirements || [];
    const area = reqs.find((q) => q.type === 'Area');
    const areaType = area?.areaType ?? r.areaType;
    if (!AREA_NAMES[areaType]) continue;

    const craft = {
      id: r._id,
      level: area?.requiredLevel ?? 1,
      duration: Math.round(r.productionTime || 0),
      requiredItems: reqs
        .filter((q) => q.type === 'Item' && q.templateId)
        .map((q) => ({
          itemId: keepItem(q.templateId),
          name: locale[`${q.templateId} Name`] || q.templateId,
          count: q.count || 1,
          foundInRaid: !!q.isSpawnedInSession,
        })),
      rewardItems: [{
        itemId: keepItem(r.endProduct),
        name: locale[`${r.endProduct} Name`] || r.endProduct,
        count: r.count || 1,
      }],
      tools: reqs
        .filter((q) => q.type === 'Tool' && q.templateId)
        .map((q) => ({
          itemId: keepItem(q.templateId),
          name: locale[`${q.templateId} Name`] || q.templateId,
        })),
      resources: reqs
        .filter((q) => q.type === 'Resource' && q.templateId)
        .map((q) => ({
          itemId: keepItem(q.templateId),
          name: locale[`${q.templateId} Name`] || q.templateId,
          resource: q.resource ?? q.count ?? 0,
        })),
      questIds: reqs.filter((q) => q.type === 'QuestComplete').map((q) => q.questId),
      gameVersion: reqs.find((q) => q.type === 'GameVersion')?.gameVersion ?? null,
      continuous: !!r.continuous,
      locked: !!r.locked,
      limitPerRun: r.productionLimitCount || 0,
    };

    if (!craftsByArea.has(areaType)) craftsByArea.set(areaType, []);
    craftsByArea.get(areaType).push(craft);
  }

  // Area 25 is the Weapon Rack's hidden SECONDARY stand. SPT lists it first, so it used to take the
  // plain name "Weapon Rack" while the real one (area 24 - the one with the costs, times and trader
  // requirements) became "Weapon Rack 2": the blank stub was shown as THE weapon rack. Checked against
  // live areas.json 2026-10-04: 25 has no build cost and no construction time, its only requirement is
  // "Weapon Rack (24) at the same level", nothing requires it, and it has no crafts. It is not
  // something you build, so it is not a station.
  const HIDDEN_AREAS = new Set([25]);
  const stations = areas
    .filter((a) => AREA_NAMES[a.type] && !HIDDEN_AREAS.has(a.type))
    .map((a) => {
      const name = AREA_NAMES[a.type];
      const levels = Object.keys(a.stages || {})
        .map(Number)
        .filter((n) => n > 0)
        .sort((x, y) => x - y)
        .map((n) => {
          const st = a.stages[String(n)];
          const reqs = st.requirements || [];
          return {
            level: n,
            constructionTime: Math.round(st.constructionTime || 0),
            description: locale[`hideout_area_${a.type}_stage_${n}_description`] || '',
            itemRequirements: reqs
              .filter((r) => r.type === 'Item')
              .map((r) => ({
                itemId: keepItem(r.templateId),
                count: r.count || 1,
                foundInRaid: !!r.isSpawnedInSession,
              })),
            stationLevelRequirements: reqs
              .filter((r) => r.type === 'Area')
              .map((r) => ({
                stationId: null,
                stationName: AREA_NAMES[r.areaType] || `Area ${r.areaType}`,
                stationKey: slug(AREA_NAMES[r.areaType] || `Area ${r.areaType}`),
                level: r.requiredLevel,
              })),
            skillRequirements: reqs
              .filter((r) => r.type === 'Skill')
              .map((r) => ({ name: r.skillName || '', level: r.skillLevel ?? r.requiredLevel ?? 0 })),
            traderRequirements: reqs
              .filter((r) => r.type === 'TraderLoyalty')
              .map((r) => ({
                traderId: r.traderId,
                traderName: TRADER_NAMES[r.traderId] || 'Trader',
                level: r.loyaltyLevel,
              })),
            bonuses: (st.bonuses || []).map((b) => ({
              type: b.type, name: b.type, value: b.value,
              passive: b.passive, production: b.production, skillName: b.skillName || null,
            })),
          };
        });
      return {
        id: a._id, name, normalizedName: slug(name),
        imageLink: null, levels,
        crafts: (craftsByArea.get(a.type) || []).sort((x, y) => x.level - y.level),
      };
    });

  // Two areas share the "Weapon Rack" name (primary + secondary). Merging them
  // would lose a real, separately-levelled station, so they are disambiguated
  // instead.
  const seen = new Map();
  for (const st of stations) {
    const n = (seen.get(st.name) || 0) + 1;
    seen.set(st.name, n);
    if (n > 1) { st.name = `${st.name} ${n}`; st.normalizedName = slug(st.name); }
  }

  // The Christmas Tree (areaType 21) has recipes but no entry in areas.json —
  // it is a seasonal area with no build stages. Dropping its 17 recipes on the
  // floor would silently lose real craft data, so anything whose area has no
  // station is carried here instead and picked up by the crafting graph.
  const attached = new Set(stations.flatMap((s) => s.crafts.map((c) => c.id)));
  const extraCrafts = [...craftsByArea.entries()]
    .map(([areaType, list]) => ({
      stationName: AREA_NAMES[areaType],
      stationKey: slug(AREA_NAMES[areaType]),
      crafts: list.filter((c) => !attached.has(c.id)),
    }))
    .filter((g) => g.crafts.length);

  return {
    source: 'game-files',
    gaps: FALLBACK_GAPS,
    stations,
    extraCrafts,
    items,
    traders: Object.entries(TRADER_NAMES).map(([id, name]) => ({
      id, name, normalizedName: slug(name), imageLink: null,
    })),
    ammo: [],
    provisions: [],
  };
}


async function main() {
  let data;
  console.log('→ json.tarkov.dev (primary) …');
  try {
    data = await fromTarkovDevJson('regular');
  } catch (err) {
    console.warn(`  failed: ${err.message}`);
    console.log('→ SPT game files (fallback, frozen Aug 2026) …');
    data = await fromSpt();
    data.sourceNote = `json.tarkov.dev failed (${err.message}); SPT mirror, frozen before patch 1.3.0`;
  }
  const nameOf = data.nameOf || ((id) => data.items[id]?.name || id);
  delete data.nameOf;
  const previous = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : null;
  const renamed = keepStationKeys(data, previous);
  if (renamed.length) console.log(`  kept saved station keys: ${renamed.join(', ')}`);
  const errata = applyCraftErrata(data, nameOf);
  for (const e of errata) console.log(`  erratum ${e.id}: ${e.found ? (e.changed ? 'applied' : 'already correct upstream') : 'recipe not found'}`);

  const snapshot = { generatedAt: new Date().toISOString(), ...data, errata };
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(snapshot));
  const kb = (fs.statSync(OUT).size / 1024).toFixed(0);
  console.log(
    `\nwrote ${path.relative(path.join(HERE, '..'), OUT)}  (${kb} KB)\n`
    + `  source     ${snapshot.source}\n`
    + `  stations   ${snapshot.stations.length}\n`
    + `  levels     ${snapshot.stations.reduce((n, s) => n + s.levels.length, 0)}\n`
    + `  items      ${Object.keys(snapshot.items).length}\n`
    + `  crafts     ${allCrafts(snapshot).length}`,
  );
}

main().catch((err) => { console.error(err); process.exit(1); });
