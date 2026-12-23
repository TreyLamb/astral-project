// json.tarkov.dev -> the shapes the committed EFT snapshots already use.
//
// tarkov.dev's GraphQL API was retired in July 2026. Its static JSON export
// (json.tarkov.dev/<mode>/<file>) is the same data the data manager builds every
// few minutes, so it is current through every patch, unlike the SPT mirror, which
// froze in August 2026. Shape of that export (read 2026-12-22):
//   - every file is { data, translations? }; display strings are translation
//     keys, resolved through the matching `<file>_en` file ({ data: { key: text } })
//   - every reference (item, station, trader, task) is a bare id
//   - hideout: data is keyed by station id; crafts and barters: data is an array
//   - a craft's fuel/filter requirement is a requiredItems row with a fractional
//     count (0.66 = 66 resource), and `attributes.tool` marks a tool, not consumed
//
// Pure: plain data in, plain data out. Used by the fetch scripts and the audit.

const CURRENCIES = new Set([
  '5449016a4bdc2d6f028b456f', // RUB
  '5696686a4bdc2da3298b456a', // USD
  '569668774bdc2da2298b4568', // EUR
]);

export const slug = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const entries = (data) => (Array.isArray(data) ? data : Object.values(data || {}));

/** A lookup that turns a translation key into English, or returns the key when the file has no entry. */
export function translator(...files) {
  const maps = files.map((f) => f?.data || f || {});
  return (key) => {
    if (key == null) return key;
    for (const m of maps) if (typeof m[key] === 'string') return m[key];
    return key;
  };
}

export function itemTable(itemsFile, itemsEn) {
  const tr = translator(itemsEn);
  const raw = itemsFile?.data?.items || itemsFile?.data || {};
  const out = new Map();
  for (const it of entries(raw)) {
    if (!it?.id) continue;
    out.set(it.id, { ...it, name: tr(it.name), shortName: tr(it.shortName) });
  }
  return out;
}

export function traderTable(tradersFile, tradersEn) {
  const tr = translator(tradersEn);
  const raw = tradersFile?.data?.traders || tradersFile?.data || {};
  return entries(raw).filter((t) => t?.id).map((t) => {
    const name = tr(t.name);
    return { id: t.id, name, normalizedName: t.normalizedName || slug(name), imageLink: t.imageLink || null };
  });
}

/** The hideout snapshot's per-item record, static fields only (prices come from the price snapshot). */
export function snapshotItem(it, fallbackName) {
  const w = it?.width ?? 1;
  const h = it?.height ?? 1;
  const name = it?.name || fallbackName || it?.id;
  return {
    id: it.id,
    name,
    shortName: it?.shortName || name,
    basePrice: it?.basePrice ?? 0,
    width: w,
    height: h,
    slots: w * h,
    backgroundColor: it?.backgroundColor || 'default',
    wikiLink: it?.wikiLink || null,
    category: it?.categoryName || null,
    types: it?.types || [],
    fleaAvailable: !(it?.types || []).includes('noFlea'),
    avg24hPrice: null,
    lastLowPrice: null,
    bestTraderSell: null,
    bestTraderBuy: null,
    fleaBuy: null,
  };
}

/**
 * Hideout stations + crafts in the hideoutSnapshot.json shape.
 *
 * `sptFlags` (optional) is a Map of recipe id -> { continuous, locked, limitPerRun, areaType }
 * from the frozen SPT production table. tarkov.dev does not carry those flags; recipe ids are
 * BSG's own on both sides, so a recipe that existed in August keeps them and a newer one gets
 * the safe defaults.
 */
export function mapHideout({ hideout, hideoutEn, crafts, items, traders, sptFlags = new Map(), areaNames = {} }) {
  const tr = translator(hideoutEn);
  const traderName = new Map(traders.map((t) => [t.id, t.name]));
  const used = {};
  const keep = (id) => {
    if (!used[id]) used[id] = snapshotItem(items.get(id) || { id }, id);
    return id;
  };
  const nameOf = (id) => items.get(id)?.name || id;

  const rawStations = entries(hideout?.data);
  const stationById = new Map(rawStations.map((s) => [s.id, s]));
  const stationName = (s) => {
    const n = tr(s.name);
    return n === s.name && areaNames[s.areaType] ? areaNames[s.areaType] : n;
  };

  const craftsByStation = new Map();
  for (const c of entries(crafts?.data)) {
    const flags = sptFlags.get(c.id) || {};
    const req = c.requiredItems || [];
    const isResource = (r) => !r.attributes?.tool && r.count > 0 && !Number.isInteger(r.count) && r.count < 1;
    const craft = {
      id: c.id,
      level: c.level ?? 1,
      duration: Math.round(c.duration || 0),
      requiredItems: req.filter((r) => !r.attributes?.tool && !isResource(r)).map((r) => ({
        itemId: keep(r.item), name: nameOf(r.item), count: r.count || 1, foundInRaid: !!r.attributes?.foundInRaid,
      })),
      rewardItems: [{ itemId: keep(c.productItem?.item), name: nameOf(c.productItem?.item), count: c.productItem?.count || 1 }],
      tools: req.filter((r) => r.attributes?.tool).map((r) => ({ itemId: keep(r.item), name: nameOf(r.item) })),
      resources: req.filter(isResource).map((r) => ({
        itemId: keep(r.item), name: nameOf(r.item), resource: Math.round(r.count * 100),
      })),
      questIds: c.taskUnlock ? [c.taskUnlock] : [],
      gameVersion: c.gameEditions?.length ? c.gameEditions.join(',') : null,
      continuous: !!flags.continuous,
      locked: !!flags.locked,
      limitPerRun: flags.limitPerRun || 0,
    };
    if (!craftsByStation.has(c.station)) craftsByStation.set(c.station, []);
    craftsByStation.get(c.station).push({ craft, areaType: flags.areaType });
  }

  const stations = rawStations.map((s) => {
    const name = stationName(s);
    return {
      id: s.id,
      name,
      normalizedName: s.normalizedName || slug(name),
      imageLink: s.imageLink || null,
      levels: [...(s.levels || [])].filter((lv) => lv.level > 0).sort((a, b) => a.level - b.level).map((lv) => ({
        level: lv.level,
        constructionTime: Math.round(lv.constructionTime || 0),
        description: tr(lv.description) || '',
        itemRequirements: (lv.itemRequirements || []).map((r) => ({
          itemId: keep(r.item), count: r.count ?? r.quantity ?? 1, foundInRaid: !!r.attributes?.foundInRaid,
        })),
        stationLevelRequirements: (lv.stationLevelRequirements || []).map((r) => {
          const other = stationById.get(r.station);
          const otherName = other ? stationName(other) : String(r.station);
          return { stationId: r.station, stationName: otherName, stationKey: other?.normalizedName || slug(otherName), level: r.level };
        }),
        skillRequirements: (lv.skillRequirements || []).map((r) => ({ name: tr(r.skill || r.name) || '', level: r.level })),
        traderRequirements: (lv.traderRequirements || []).map((r) => ({
          traderId: r.trader, traderName: traderName.get(r.trader) || 'Trader', level: r.value ?? r.level,
        })),
        bonuses: (lv.bonuses || []).map((b) => ({
          type: b.type, name: tr(b.name) || b.type, value: b.value,
          passive: b.passive, production: b.production, skillName: b.skill ? tr(b.skill) : null,
        })),
      })),
      crafts: (craftsByStation.get(s.id) || []).map((x) => x.craft).sort((a, b) => a.level - b.level),
    };
  });

  // Crafts whose station is not a buildable area (the seasonal Christmas Tree) still exist.
  const extraCrafts = [...craftsByStation.entries()]
    .filter(([id]) => !stationById.has(id))
    .map(([id, list]) => {
      const name = areaNames[list[0].areaType] || `Station ${id}`;
      return { stationName: name, stationKey: slug(name), crafts: list.map((x) => x.craft) };
    });

  return { stations, extraCrafts, items: used };
}

/** Barters in the barterSnapshot.json shape. Offers paid only in roubles, dollars or euros are cash offers, not barters. */
export function mapBarters({ barters, items, traders }) {
  const traderName = new Map(traders.map((t) => [t.id, t.name]));
  // A barter that hands over an assembled preset (a helmet with its visor) names the preset;
  // the rest of the app, and the trader scan, know it by the item it is built on.
  const base = (id) => {
    const it = items.get(id);
    const root = (it?.types || []).includes('preset') ? it.properties?.baseItem : null;
    return (typeof root === 'string' ? root : root?.id) || id;
  };
  const nameOf = (id) => items.get(id)?.name || id;
  const seen = new Map();
  const out = [];
  for (const b of entries(barters?.data)) {
    const give = (b.requiredItems || []).filter((r) => r.item);
    if (!give.length || give.every((r) => CURRENCIES.has(r.item))) continue;
    const trader = traderName.get(b.trader) || b.trader;
    const level = b.minTraderLevel ?? b.level ?? 1;
    const getId = b.offeredItem?.item ? base(b.offeredItem.item) : null;
    const getName = nameOf(getId);
    const key = `${slug(trader)}-ll${level}-${slug(getName)}`;
    const n = seen.get(key) || 0;
    seen.set(key, n + 1);
    const row = {
      id: `${key}-${n}`,
      trader,
      level,
      // Dogtag payments carry a minimum level, and tarkov.dev writes "any dogtag" as a made-up id.
      give: give.map((r) => ({
        itemId: r.item,
        name: `${r.item.startsWith('customdogtags') ? 'Any dogtag' : nameOf(r.item)}${r.attributes?.minLevel ? ` (level ${r.attributes.minLevel}+)` : ''}`,
        count: r.count,
      })),
      get: { itemId: getId, name: getName, count: b.offeredItem?.count || 1 },
    };
    if (b.taskUnlock) row.taskUnlock = b.taskUnlock;
    if (b.buyLimit) row.buyLimit = b.buyLimit;
    out.push(row);
  }
  return out;
}

const GEAR_BY_TYPE = {
  armor: 'armor', armorPlate: 'armorPlate', backpack: 'backpack', glasses: 'glasses',
  headphones: 'headphones', helmet: 'helmet', rig: 'rig', wearable: 'wearable',
};

/** Gear in the gearCatalog.json shape: everything tarkov.dev types as worn or protective. */
export function mapGear(items) {
  const out = {};
  for (const it of items.values()) {
    const types = (it.types || []).filter((t) => GEAR_BY_TYPE[t]);
    if (!types.length || (it.types || []).includes('preset')) continue;
    const cls = it.armorClass ?? it.properties?.class ?? null;
    out[it.id] = { id: it.id, name: it.name, shortName: it.shortName || null, types, armorClass: cls || null };
  }
  return out;
}

/** True when two craft lists differ in anything the craft graph uses. Returns a list of differences. */
export function diffCrafts(a, b) {
  const key = (c) => JSON.stringify({
    level: c.level,
    in: [...c.requiredItems].map((r) => `${r.itemId}x${r.count}`).sort(),
    tools: [...(c.tools || [])].map((r) => r.itemId).sort(),
    out: c.rewardItems.map((r) => `${r.itemId}x${r.count}`),
  });
  const byId = (list) => new Map(list.map((c) => [c.id, c]));
  const A = byId(a);
  const B = byId(b);
  const out = [];
  for (const [id, c] of A) {
    if (!B.has(id)) out.push({ id, kind: 'only-first', name: c.rewardItems[0]?.name });
    else if (key(c) !== key(B.get(id))) out.push({ id, kind: 'changed', name: c.rewardItems[0]?.name });
  }
  for (const [id, c] of B) if (!A.has(id)) out.push({ id, kind: 'only-second', name: c.rewardItems[0]?.name });
  return out;
}

export const allCrafts = (snap) => [
  ...(snap.stations || []).flatMap((s) => s.crafts || []),
  ...(snap.extraCrafts || []).flatMap((g) => g.crafts || []),
];

// Recipes a source has had wrong, written against the snapshot's own craft shape so the same
// fix holds whichever source built the file. Each entry states the correct recipe; applying it
// to a recipe that is already correct changes nothing, and `applyCraftErrata` reports which ones
// still changed something so the audit can say when an upstream has caught up. Stories:
// src/pages/eftShopping/CLAUDE.md and LESSONS.md (2026-08-28 Zarya, 2026-09-19 Surv12).
export const KNOWN_CRAFT_ERRATA = [
  {
    id: '5e37f15386f774299f112a2e',
    note: 'Zarya stun grenade: Workbench level 1, no RDG-2B input (SPT had level 2 with an RDG-2B)',
    fix(c) {
      c.level = 1;
      c.requiredItems = c.requiredItems.filter((r) => r.itemId !== '5a2a57cfc4a2826c6e06d44a');
    },
  },
  {
    id: '5ede0053879619077751cff1',
    note: 'Surv12: Aluminum splint x1 and a CMS kit, not Immobilizing splint x2 and a Surv12 (SPT)',
    fix(c, nameOf) {
      for (const r of c.requiredItems) {
        if (r.itemId === '544fb3364bdc2d34748b456a') Object.assign(r, { itemId: '5af0454c86f7746bf20992e8', name: nameOf('5af0454c86f7746bf20992e8'), count: 1 });
        if (r.itemId === '5d02797c86f774203f38e30a') Object.assign(r, { itemId: '5d02778e86f774203e7dedbe', name: nameOf('5d02778e86f774203e7dedbe') });
      }
    },
  },
];

export function applyCraftErrata(snapshot, nameOf = (id) => id) {
  const byId = new Map(allCrafts(snapshot).map((c) => [c.id, c]));
  return KNOWN_CRAFT_ERRATA.map((e) => {
    const c = byId.get(e.id);
    if (!c) return { id: e.id, note: e.note, found: false, changed: false };
    const before = JSON.stringify(c);
    e.fix(c, nameOf);
    return { id: e.id, note: e.note, found: true, changed: JSON.stringify(c) !== before };
  });
}

/**
 * Saved hideout progress is keyed by a station's normalizedName (eftStorage.js), so a station
 * that already exists keeps the key it had, whatever the new source calls it. Matched by id,
 * which is BSG's area id in every source. Station-level requirements are re-pointed too.
 */
export function keepStationKeys(snapshot, previous) {
  const old = new Map((previous?.stations || []).map((s) => [s.id, s.normalizedName]));
  const renamed = new Map();
  for (const st of snapshot.stations) {
    const key = old.get(st.id);
    if (key && key !== st.normalizedName) {
      renamed.set(st.normalizedName, key);
      st.normalizedName = key;
    }
  }
  for (const st of snapshot.stations) {
    for (const lv of st.levels) {
      for (const r of lv.stationLevelRequirements) if (renamed.has(r.stationKey)) r.stationKey = renamed.get(r.stationKey);
    }
  }
  return [...renamed].map(([from, to]) => `${from} -> ${to}`);
}
