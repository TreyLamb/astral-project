import { describe, it, expect } from 'vitest';

import snapshot from './data/hideoutSnapshot.json';
import itemNames from './data/itemNames.json';
import pvePrices from './data/prices/pve.json';
import { priceFieldsFrom } from './eftPrices';
import barterSnapshot from './data/barterSnapshot.json';
import questIndexData from './data/questIndex.json';
import {
  stationKey, maxLevelOf, currentLevelOf, targetLevelOf,
  pendingLevels, buildShoppingList, filterRows, groupRows, sortShoppingRows,
  levelRequirements, upgradeCandidates, suggestedBuildOrder, stationProgress,
  unitCost, traderBeatsFlea, isCurrency, itemReqsOf, CURRENCY_IDS,
  itemNeeds, searchItemNeeds, withTradeableItems, usedByQuestsAndBarters, rarityRank, compareRarity,
  withLaterDefaults, levelSections, levelsInRows, countAtLevel,
} from './eftHideoutLogic';
import { buildCraftIndex } from './eftCraftGraph';

const { stations, items } = snapshot;
const byName = (name) => stations.find((s) => s.name === name);

const base = {
  levels: {}, targets: {}, disabled: [], inventory: {}, profile: { traders: {}, skills: {} },
  items, stations,
};

describe('snapshot integrity', () => {
  it('has every hideout station with ascending levels', () => {
    expect(stations.length).toBeGreaterThan(20);
    for (const s of stations) {
      expect(s.levels.length).toBeGreaterThan(0);
      const nums = s.levels.map((l) => l.level);
      expect(nums).toEqual([...nums].sort((a, b) => a - b));
    }
  });

  it('resolves every item requirement to a known item', () => {
    for (const s of stations) {
      for (const lv of s.levels) {
        for (const req of lv.itemRequirements) {
          expect(items[req.itemId], `${s.name} lv${lv.level} -> ${req.itemId}`).toBeTruthy();
        }
      }
    }
  });

  it('points every station prerequisite at a station that exists', () => {
    const keys = new Set(stations.map(stationKey));
    for (const s of stations) {
      for (const lv of s.levels) {
        for (const req of lv.stationLevelRequirements) {
          expect(keys.has(req.stationKey), `${s.name} lv${lv.level} -> ${req.stationName}`).toBe(true);
        }
      }
    }
  });
});

describe('pendingLevels', () => {
  it('with no explicit target, a fresh account only asks for the next level of each station', () => {
    const pending = pendingLevels(stations, { ...base, scope: 'all' });
    expect(pending).toHaveLength(stations.length);
    expect(pending.every((p) => p.level.level === 1)).toBe(true);
  });

  it('scope "all" returns every level of every station once targets are set to max', () => {
    const targets = Object.fromEntries(stations.map((s) => [stationKey(s), maxLevelOf(s)]));
    const pending = pendingLevels(stations, { ...base, targets, scope: 'all' });
    const totalLevels = stations.reduce((n, s) => n + s.levels.length, 0);
    expect(pending).toHaveLength(totalLevels);
  });

  it('scope "next" returns at most one level per station', () => {
    const targets = Object.fromEntries(stations.map((s) => [stationKey(s), maxLevelOf(s)]));
    const pending = pendingLevels(stations, { ...base, targets, scope: 'next' });
    const perStation = new Map();
    for (const p of pending) {
      const k = stationKey(p.station);
      perStation.set(k, (perStation.get(k) || 0) + 1);
    }
    expect([...perStation.values()].every((n) => n === 1)).toBe(true);
    expect(pending.length).toBeLessThan(
      pendingLevels(stations, { ...base, targets, scope: 'all' }).length,
    );
  });

  it('skips levels at or below the current level', () => {
    const wb = byName('Workbench');
    const levels = { [stationKey(wb)]: maxLevelOf(wb) };
    const pending = pendingLevels(stations, { ...base, levels, scope: 'all' });
    expect(pending.some((p) => p.station.name === 'Workbench')).toBe(false);
  });

  it('respects a target below max', () => {
    const wb = byName('Workbench');
    const key = stationKey(wb);
    const pending = pendingLevels(stations, { ...base, targets: { [key]: 1 }, scope: 'all' });
    const wbLevels = pending.filter((p) => stationKey(p.station) === key).map((p) => p.level.level);
    expect(wbLevels).toEqual([1]);
  });

  it('excludes disabled stations and honours solo', () => {
    const key = stationKey(byName('Workbench'));
    expect(pendingLevels(stations, { ...base, disabled: [key], scope: 'all' })
      .some((p) => stationKey(p.station) === key)).toBe(false);

    const solo = pendingLevels(stations, { ...base, soloStation: key, scope: 'all' });
    expect(solo.every((p) => stationKey(p.station) === key)).toBe(true);
    expect(solo.length).toBeGreaterThan(0);
  });

  it('solo overrides the disabled list rather than colliding with it', () => {
    const key = stationKey(byName('Workbench'));
    const solo = pendingLevels(stations, {
      ...base, disabled: [key], soloStation: key, scope: 'all',
    });
    expect(solo.length).toBeGreaterThan(0);
  });
});

describe('buildShoppingList', () => {
  const pending = pendingLevels(stations, { ...base, scope: 'all' });

  it('collapses duplicate requirements into one row per item', () => {
    const { rows } = buildShoppingList(pending, items, {});
    const ids = rows.map((r) => r.itemId);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('sums counts across every station that wants the item', () => {
    const { rows } = buildShoppingList(pending, items, {});
    for (const row of rows) {
      expect(row.needed).toBe(row.sources.reduce((n, s) => n + s.count, 0));
    }
  });

  it('nets inventory out of the shortfall without going negative', () => {
    const { rows } = buildShoppingList(pending, items, {});
    const target = rows.find((r) => r.needed > 3);
    const withStock = buildShoppingList(pending, items, { [target.itemId]: target.needed + 50 });
    const after = withStock.rows.find((r) => r.itemId === target.itemId);
    expect(after.short).toBe(0);
    expect(after.done).toBe(true);
    expect(after.remainingCost).toBe(0);
  });

  it('reports 100% only when nothing is short', () => {
    const empty = buildShoppingList(pending, items, {});
    expect(empty.totals.percent).toBeLessThan(100);

    const everything = Object.fromEntries(empty.rows.map((r) => [r.itemId, r.needed]));
    const full = buildShoppingList(pending, items, everything);
    expect(full.totals.unitsShort).toBe(0);
    expect(full.totals.percent).toBe(100);
  });

  it('produces an empty list when nothing is pending', () => {
    const { rows, totals } = buildShoppingList([], items, {});
    expect(rows).toHaveLength(0);
    expect(totals.percent).toBe(100);
  });
});

describe('filterRows / groupRows', () => {
  const pending = pendingLevels(stations, { ...base, scope: 'all' });
  const { rows } = buildShoppingList(pending, items, {});

  it('search matches on name', () => {
    const hit = filterRows(rows, { search: rows[0].name.slice(0, 6) });
    expect(hit.length).toBeGreaterThan(0);
    expect(filterRows(rows, { search: 'zzzzzznotathing' })).toHaveLength(0);
  });

  it('hideOwned drops completed rows', () => {
    const inventory = Object.fromEntries(rows.slice(0, 3).map((r) => [r.itemId, r.needed]));
    const netted = buildShoppingList(pending, items, inventory).rows;
    expect(filterRows(netted, { hideOwned: true }).every((r) => !r.done)).toBe(true);
  });

  it('grouping by station never loses an item', () => {
    const grouped = groupRows(rows, 'station');
    const seen = new Set();
    for (const [, groupItems] of grouped) for (const r of groupItems) seen.add(r.itemId);
    expect(seen.size).toBe(rows.length);
  });

  it('grouping by item yields a single group', () => {
    expect(groupRows(rows, 'item')).toHaveLength(1);
  });
});

describe('sortShoppingRows', () => {
  const targets = Object.fromEntries(stations.map((s) => [stationKey(s), maxLevelOf(s)]));
  const pending = pendingLevels(stations, { ...base, targets, scope: 'all' });
  const { rows } = buildShoppingList(pending, items, {});

  it('tags every row with the lowest station level that wants it', () => {
    for (const r of rows) expect(r.minLevel).toBe(Math.min(...r.sources.map((s) => s.level)));
  });

  it('defaults to lowest level first, ranking a multi-level item by its earliest level', () => {
    const sorted = sortShoppingRows(rows);
    const lv = sorted.map((r) => r.minLevel);
    expect(lv).toEqual([...lv].sort((a, b) => a - b));
    expect(lv[0]).toBe(1);
    const spread = rows.find((r) => new Set(r.sources.map((s) => s.level)).size > 1);
    expect(spread).toBeTruthy();
    const firstAbove = sorted.findIndex((r) => r.minLevel > spread.minLevel);
    expect(sorted.indexOf(spread)).toBeLessThan(firstAbove === -1 ? Infinity : firstAbove);
  });

  it('sinks what you already have whatever the sort', () => {
    const level1 = rows.find((r) => r.minLevel === 1);
    const netted = buildShoppingList(pending, items, { [level1.itemId]: level1.needed }).rows;
    for (const sort of ['level', 'rare', 'common', 'cost', 'name']) {
      const sorted = sortShoppingRows(netted, sort);
      expect(sorted.at(-1).done, sort).toBe(true);
      expect(sorted.findIndex((r) => r.done)).toBe(sorted.length - 1);
    }
  });

  it('inside a station group, ranks by that station\'s own level', () => {
    for (const [, groupItems] of groupRows(rows, 'station')) {
      const lv = sortShoppingRows(groupItems).map((r) => r.contextLevel);
      expect(lv).toEqual([...lv].sort((a, b) => a - b));
    }
  });

  it('falls back to level for an unknown sort key', () => {
    expect(sortShoppingRows(rows, 'nonsense').map((r) => r.itemId))
      .toEqual(sortShoppingRows(rows, 'level').map((r) => r.itemId));
  });
});

// Trey, 2026-12-17: the hideout list is one summed list, split by level only where levels do not overlap.
describe('levelSections', () => {
  const levels = Object.fromEntries(stations.map((s) => [stationKey(s), 1]));
  const targets = Object.fromEntries(stations.map((s) => [stationKey(s), Math.min(3, maxLevelOf(s))]));
  const pending = pendingLevels(stations, { ...base, levels, targets, scope: 'all' });
  const { rows } = buildShoppingList(pending, items, {});
  const sections = levelSections(rows);

  it('puts every item in exactly one section, once', () => {
    const ids = sections.flatMap((s) => s.rows.map((r) => r.itemId));
    expect(ids).toHaveLength(rows.length);
    expect(new Set(ids).size).toBe(rows.length);
  });

  it('Total holds exactly the items more than one level wants, at their summed count', () => {
    const total = sections.find((s) => s.key === 'total');
    expect(total.rows.length).toBeGreaterThan(0);
    for (const r of total.rows) {
      expect(levelsInRows([r]).length).toBeGreaterThan(1);
      expect(levelsInRows([r]).reduce((n, lv) => n + countAtLevel(r, lv), 0)).toBe(r.needed);
    }
  });

  // Trey, 2026-12-17: "it should be total, level 2, level 3", never a Level 1 (his real save has
  // unbuilt stations, which the level-1-start case above could not show) and never a Level 4+.
  it('never has a column besides Total, Level 2 and Level 3, even from a fresh save to max level', () => {
    for (const aim of [3, 99]) {
      const fresh = Object.fromEntries(stations.map((s) => [stationKey(s), 0]));
      const to = Object.fromEntries(stations.map((s) => [stationKey(s), Math.min(aim, maxLevelOf(s))]));
      const p = pendingLevels(stations, { ...base, levels: fresh, targets: to, scope: 'all' });
      const all = buildShoppingList(p, items, {}).rows;
      expect(levelsInRows(all)).toContain(1);
      const secs = levelSections(all);
      expect(secs.map((s) => s.title)).toEqual(['Total', 'Level 2', 'Level 3']);
      expect(secs.flatMap((s) => s.rows)).toHaveLength(all.length);
      for (const r of secs[0].rows) {
        const lv = levelsInRows([r]);
        expect(lv.length > 1 || ![2, 3].includes(lv[0])).toBe(true);
      }
    }
  });

  it('a level section holds only items no other level wants, and comes after Total in level order', () => {
    expect(sections.map((s) => s.title)).toEqual(['Total', 'Level 2', 'Level 3']);
    for (const s of sections.filter((x) => x.level)) {
      for (const r of s.rows) expect(levelsInRows([r])).toEqual([s.level]);
    }
  });

  it('has no Total section when no item spans two levels', () => {
    const single = rows.filter((r) => levelsInRows([r]).length === 1);
    expect(levelSections(single).map((s) => s.key)).toEqual(['level-2', 'level-3']);
    expect(levelSections([])).toEqual([]);
  });
});

describe('levelRequirements', () => {
  it('flags a prerequisite station level as unmet from scratch', () => {
    const bc = byName('Bitcoin Farm');
    const reqs = levelRequirements(bc, bc.levels[0], base);
    const stationReq = reqs.find((r) => r.kind === 'station');
    expect(stationReq).toBeTruthy();
    expect(stationReq.met).toBe(false);
  });

  // Gear Rack L1 needs Ragman LL2. (Solar Power's Peacekeeper LL4 gate is gone from the game data as of 2026-12.)
  it('treats an unset trader as loyalty 1, matching the game and the settings UI', () => {
    const rack = byName('Gear Rack');
    const req = levelRequirements(rack, rack.levels[0], base).find((r) => r.kind === 'trader');
    expect(req.have).toBe(1);
  });

  it('marks a trader requirement met once the profile reaches it', () => {
    const rack = byName('Gear Rack');
    const req = levelRequirements(rack, rack.levels[0], {
      ...base, profile: { traders: { ragman: 2 }, skills: {} },
    }).find((r) => r.kind === 'trader');
    expect(req.met).toBe(true);
  });

  it('marks a skill requirement met once the profile reaches it', () => {
    const wc = byName('Water Collector');
    const lv2 = wc.levels.find((l) => l.level === 2);
    const req = levelRequirements(wc, lv2, {
      ...base, profile: { traders: {}, skills: { Attention: 5 } },
    }).find((r) => r.kind === 'skill');
    expect(req.met).toBe(true);
  });

  it('adds a sequence blocker when skipping a level', () => {
    const wb = byName('Workbench');
    const reqs = levelRequirements(wb, wb.levels[2], base);
    expect(reqs.some((r) => r.kind === 'sequence' && !r.met)).toBe(true);
  });
});

describe('upgradeCandidates', () => {
  it('offers exactly one candidate per unfinished station', () => {
    const candidates = upgradeCandidates(stations, base);
    expect(candidates).toHaveLength(stations.length);
    expect(candidates.every((c) => c.level.level === 1)).toBe(true);
  });

  it('separates hard gates from item shortfalls', () => {
    const candidates = upgradeCandidates(stations, base);
    for (const c of candidates) {
      const hasNonItem = c.blockers.some((b) => b.kind !== 'item');
      expect(c.hardBlocked).toBe(hasNonItem);
    }
  });

  it('reports ready once every requirement is satisfied', () => {
    const stash = byName('Stash');
    const lv1 = stash.levels[0];
    const inventory = Object.fromEntries(lv1.itemRequirements.map((r) => [r.itemId, r.count]));
    const candidate = upgradeCandidates(stations, { ...base, inventory })
      .find((c) => c.station.name === 'Stash');
    if (!candidate.hardBlocked) expect(candidate.ready).toBe(true);
  });
});

describe('suggestedBuildOrder', () => {
  const maxTargets = Object.fromEntries(stations.map((s) => [stationKey(s), maxLevelOf(s)]));
  const { order, stranded } = suggestedBuildOrder(
    stations, { ...base, targets: maxTargets, disabled: [] }, { limit: 200 },
  );

  it('never places a level before its own predecessor', () => {
    const seen = new Map();
    for (const step of order) {
      const key = stationKey(step.station);
      const prev = seen.get(key) ?? 0;
      expect(step.level.level).toBe(prev + 1);
      seen.set(key, step.level.level);
    }
  });

  it('never places a level before a prerequisite station reaches its level', () => {
    const built = {};
    for (const step of order) {
      for (const req of step.level.stationLevelRequirements) {
        expect(built[req.stationKey] ?? 0).toBeGreaterThanOrEqual(req.level);
      }
      built[stationKey(step.station)] = step.level.level;
    }
  });

  it('accounts for every pending level between the order and the stranded list', () => {
    const total = stations.reduce((n, s) => n + s.levels.length, 0);
    const strandedCount = stranded.reduce((n, s) => n + s.levels.length, 0);
    expect(order.length + strandedCount).toBe(total);
  });
});

describe('stationProgress', () => {
  it('is complete when current meets the target', () => {
    const wb = byName('Workbench');
    const p = stationProgress(wb, { levels: { [stationKey(wb)]: maxLevelOf(wb) }, targets: {}, inventory: {} });
    expect(p.complete).toBe(true);
    expect(p.maxed).toBe(true);
    expect(p.percent).toBe(100);
  });

  it('reaching a deliberately-lower target is complete but not maxed', () => {
    const wb = byName('Workbench');
    const key = stationKey(wb);
    const max = maxLevelOf(wb);
    if (max < 2) return;
    const p = stationProgress(wb, { levels: { [key]: 1 }, targets: { [key]: 1 }, inventory: {} });
    expect(p.complete).toBe(true);
    expect(p.maxed).toBe(false);
  });

  it('scales with what is stocked', () => {
    const wb = byName('Workbench');
    const zero = stationProgress(wb, { levels: {}, targets: {}, inventory: {} });
    expect(zero.percent).toBe(0);
    expect(zero.itemsNeeded).toBeGreaterThan(0);
  });
});

describe('currency is kept out of every derived list', () => {
  it('the snapshot really does carry currency requirements', () => {
    const rows = stations.flatMap((s) => s.levels.flatMap((lv) => lv.itemRequirements))
      .filter((r) => CURRENCY_IDS.has(r.itemId));
    expect(rows.length).toBeGreaterThan(10);
  });

  it('names the three in-game currencies', () => {
    for (const id of CURRENCY_IDS) {
      expect(['Roubles', 'Dollars', 'Euros']).toContain(items[id].name);
    }
    expect(isCurrency('5449016a4bdc2d6f028b456f')).toBe(true);
    expect(isCurrency('5d0375ff86f774186372f685')).toBe(false);
  });

  it('itemReqsOf strips cash and keeps everything else', () => {
    const solar = byName('Solar Power');
    const lv1 = solar.levels[0];
    expect(lv1.itemRequirements.some((r) => isCurrency(r.itemId))).toBe(true);
    expect(itemReqsOf(lv1).some((r) => isCurrency(r.itemId))).toBe(false);
    expect(itemReqsOf(lv1).length).toBe(lv1.itemRequirements.length - 1);
  });

  it('no shopping-list row is a currency', () => {
    const pending = pendingLevels(stations, { ...base, scope: 'all' });
    const { rows } = buildShoppingList(pending, items, {});
    expect(rows.some((r) => isCurrency(r.itemId))).toBe(false);
    expect(rows.length).toBeGreaterThan(50);
  });

  it('no station-level requirement row is a currency', () => {
    const solar = byName('Solar Power');
    const reqs = levelRequirements(solar, solar.levels[0], base);
    expect(reqs.some((r) => r.kind === 'item' && isCurrency(r.itemId))).toBe(false);
  });

  it('stationProgress does not count cash toward "stocked"', () => {
    const solar = byName('Solar Power');
    const key = stationKey(solar);
    const cash = solar.levels[0].itemRequirements.find((r) => isCurrency(r.itemId));
    const withCash = stationProgress(solar, {
      levels: { [key]: 0 }, targets: {}, inventory: { [cash.itemId]: cash.count },
    });
    const without = stationProgress(solar, { levels: { [key]: 0 }, targets: {}, inventory: {} });
    expect(withCash.percent).toBe(without.percent);
    expect(withCash.itemsNeeded).toBe(without.itemsNeeded);
  });
});

describe('"do I need this?" search', () => {
  // Something wanted by more than one station level, so now/later both appear.
  const findShared = () => {
    const count = new Map();
    for (const s of stations) {
      for (const lv of s.levels) {
        for (const r of itemReqsOf(lv)) count.set(r.itemId, (count.get(r.itemId) || 0) + 1);
      }
    }
    return [...count.entries()].sort((a, b) => b[1] - a[1])[0][0];
  };
  const sharedId = findShared();
  const state = { levels: {}, targets: {}, inventory: {} };

  it('finds every station level that wants an item', () => {
    const needs = itemNeeds(stations, sharedId, state);
    expect(needs.length).toBeGreaterThan(1);
    for (const n of needs) {
      expect(n.stationName).toBeTruthy();
      expect(n.count).toBeGreaterThan(0);
    }
  });

  it('splits now from later off the current level', () => {
    const wb = byName('Workbench');
    const key = stationKey(wb);
    const lv2 = wb.levels.find((l) => l.level === 2);
    const id = itemReqsOf(lv2)[0].itemId;

    const fresh = itemNeeds(stations, id, { levels: {}, targets: {} });
    const atLv1 = itemNeeds(stations, id, { levels: { [key]: 1 }, targets: {} });
    const atLv2 = itemNeeds(stations, id, { levels: { [key]: 2 }, targets: {} });

    const at = (list, lvl) => list.find((n) => n.stationKey === key && n.level === lvl);
    expect(at(fresh, 2).when).toBe('later');
    expect(at(atLv1, 2).when).toBe('now');
    expect(at(atLv2, 2).when).toBe('built');
  });

  it('still reports an item wanted only by an excluded station', () => {
    const solar = byName('Solar Power');
    const id = itemReqsOf(solar.levels[0])[0].itemId;
    // `disabled` is deliberately not consulted — you must not vendor it either way.
    const needs = itemNeeds(stations, id, { levels: {}, targets: {} });
    expect(needs.some((n) => n.stationKey === stationKey(solar))).toBe(true);
  });

  it('flags requirements past your current target rather than hiding them', () => {
    const wb = byName('Workbench');
    const key = stationKey(wb);
    const id = itemReqsOf(wb.levels.find((l) => l.level === 3))[0].itemId;
    const needs = itemNeeds(stations, id, { levels: {}, targets: { [key]: 1 } });
    const row = needs.find((n) => n.stationKey === key && n.level === 3);
    expect(row.beyondTarget).toBe(true);
  });

  it('ignores a one-character query but answers a real one', () => {
    expect(searchItemNeeds(stations, items, state, 'a')).toEqual([]);
    const hits = searchItemNeeds(stations, items, state, 'wrench');
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0].name.toLowerCase()).toContain('wrench');
  });

  it('matches on short name too', () => {
    const withShort = Object.values(items).find((i) => i.shortName && i.shortName.length > 3
      && !i.name.toLowerCase().includes(i.shortName.toLowerCase()));
    if (!withShort) return;
    const hits = searchItemNeeds(stations, items, state, withShort.shortName);
    expect(hits.some((h) => h.itemId === withShort.id)).toBe(true);
  });

  // Trey, 2026-11-27: "I CANT GET THIS ITEM TO Be searched" - the Golden 1GPhone is a barter and quest
  // item with a sale price that no station wants, so the hideout-only pool could never find it.
  // Then: "EVERY item used for quest or barter should be in our database of items" (reverses the old
  // rule that kept quest-only items out of this search).
  it('finds every item a quest or barter uses and every priced item, not only what the hideout uses', () => {
    const { byItem } = priceFieldsFrom(pvePrices);
    const used = usedByQuestsAndBarters(questIndexData.quests, barterSnapshot.barters);
    const pool = withTradeableItems(items, itemNames.rows, (id) => byItem.get(id) || null, used);
    const phone = searchItemNeeds(stations, items, state, '1gphone');
    expect(phone).toEqual([]);                                   // the old pool: the bug
    const hits = searchItemNeeds(stations, pool, state, 'golden 1gphone');
    expect(hits.map((h) => h.name)).toContain('Golden 1GPhone smartphone');
    expect(searchItemNeeds(stations, pool, state, '1GPhone').length).toBeGreaterThan(0);   // short name
    expect(searchItemNeeds(stations, pool, state, 'secure folder 0048').length).toBe(1);  // quest-only, no price
    for (const [id, name] of used) {
      if (/^\(off\)|do.?not.?use/i.test(name || '')) continue;
      expect(pool[id], `${name} (${id}) is used by a quest or barter`).toBeTruthy();
    }
    expect(searchItemNeeds(stations, pool, state, 'medicine case').length).toBeGreaterThan(0);   // flea-banned
    expect(Object.values(pool).some((i) => /^\(off\)|do.?not.?use/i.test(i.name))).toBe(false);
    for (const [id, item] of Object.entries(items)) expect(pool[id]).toBe(item);       // hideout items untouched
    expect(Object.keys(pool).length).toBeGreaterThan(Object.keys(items).length * 5);
  });

  it('never offers a currency as a result', () => {
    for (const q of ['roubles', 'euros', 'dollars']) {
      expect(searchItemNeeds(stations, items, state, q)).toEqual([]);
    }
  });

  it('totals what is still owed and what is already spent', () => {
    const wb = byName('Workbench');
    const key = stationKey(wb);
    const id = itemReqsOf(wb.levels[0])[0].itemId;
    const name = items[id].name;

    const fresh = searchItemNeeds(stations, items, { ...state, levels: {} }, name)
      .find((r) => r.itemId === id);
    const built = searchItemNeeds(stations, items, { ...state, levels: { [key]: 1 } }, name)
      .find((r) => r.itemId === id);

    expect(fresh.totalOutstanding).toBeGreaterThan(built.totalOutstanding);
    expect(built.spent).toBeGreaterThan(0);
    expect(fresh.needNow + fresh.needLater).toBe(fresh.totalOutstanding);
  });

  it('ranks things you still owe above things you do not', () => {
    const rows = searchItemNeeds(stations, items, state, 'ca', { limit: 50 });
    expect(rows.length).toBeGreaterThan(1);
    const firstUnwanted = rows.findIndex((r) => !r.wanted);
    if (firstUnwanted > -1) {
      expect(rows.slice(firstUnwanted).every((r) => !r.wanted)).toBe(true);
    }
  });

  it('answers "used in a recipe" when a craft index is supplied', () => {
    const craftIndex = buildCraftIndex(snapshot);
    const [ingredientId] = [...craftIndex.byInput.keys()];
    const name = items[ingredientId]?.name;
    if (!name) return;
    const row = searchItemNeeds(stations, items, state, name, { craftIndex })
      .find((r) => r.itemId === ingredientId);
    expect(row.usedInCrafts + row.madeByCrafts).toBeGreaterThan(0);
    expect(row.wanted).toBe(true);
  });

  it('reports honestly when nothing wants an item', () => {
    const craftIndex = buildCraftIndex(snapshot);
    const idle = Object.values(items).find((i) => {
      const needs = itemNeeds(stations, i.id, state);
      return needs.length === 0 && !craftIndex.byInput.has(i.id);
    });
    if (!idle) return;
    const row = searchItemNeeds(stations, items, state, idle.name, { craftIndex })
      .find((r) => r.itemId === idle.id);
    expect(row.wanted).toBe(false);
    expect(row.totalOutstanding).toBe(0);
  });
});

describe('helpers', () => {
  it('targetLevelOf clamps to the levels that exist', () => {
    const wb = byName('Workbench');
    expect(targetLevelOf(wb, { [stationKey(wb)]: 99 })).toBe(maxLevelOf(wb));
  });

  it('targetLevelOf with no explicit target defaults to just the next level, not max', () => {
    const wb = byName('Workbench');
    const key = stationKey(wb);
    expect(targetLevelOf(wb, {}, {})).toBe(1);
    expect(targetLevelOf(wb, {}, { [key]: 2 })).toBe(3);
    // Already maxed with nothing chosen: next level clamps to max, not past it.
    expect(targetLevelOf(wb, {}, { [key]: maxLevelOf(wb) })).toBe(maxLevelOf(wb));
  });

  it('currentLevelOf clamps out-of-range saved values', () => {
    const wb = byName('Workbench');
    expect(currentLevelOf(wb, { [stationKey(wb)]: -5 })).toBe(0);
    expect(currentLevelOf(wb, { [stationKey(wb)]: 99 })).toBe(maxLevelOf(wb));
  });

  it('rarityRank puts a violet-background item ahead of everything else', () => {
    const violet = { backgroundColor: 'violet', basePrice: 1 };
    const grey = { backgroundColor: 'grey', basePrice: 999999 };
    expect(rarityRank(violet).tier).toBeLessThan(rarityRank(grey).tier);
    expect(compareRarity(violet, grey, 1)).toBeLessThan(0);
    expect(compareRarity(violet, grey, -1)).toBeGreaterThan(0);
  });

  it('compareRarity falls back to price when neither item is violet', () => {
    const expensive = { backgroundColor: 'default', basePrice: 500000 };
    const cheap = { backgroundColor: 'default', basePrice: 100 };
    expect(compareRarity(expensive, cheap, 1)).toBeLessThan(0);
    expect(compareRarity(expensive, cheap, -1)).toBeGreaterThan(0);
  });

  it('unitCost falls back down the price chain and never returns null', () => {
    expect(unitCost(null)).toBe(0);
    expect(unitCost({ basePrice: 500 })).toBe(500);
    expect(unitCost({ basePrice: 500, avg24hPrice: 900 })).toBe(900);
    expect(unitCost({ basePrice: 500, avg24hPrice: 900, fleaBuy: { price: 700 } })).toBe(700);
  });

  it('traderBeatsFlea only fires when the trader is genuinely cheaper', () => {
    expect(traderBeatsFlea({ bestTraderBuy: { price: 900 }, avg24hPrice: 500 })).toBeNull();
    expect(traderBeatsFlea({ avg24hPrice: 500 })).toBeNull();
    const win = traderBeatsFlea({ bestTraderBuy: { price: 300, vendor: 'Prapor' }, avg24hPrice: 500 });
    expect(win.saving).toBe(200);
  });
});

describe('withLaterDefaults', () => {
  const stations = snapshot.stations;
  const wb = stations.find((s) => stationKey(s) === 'workbench');
  const gym = stations.find((s) => stationKey(s) === 'gym');

  it('gives a later-tagged station its max level when no goal is set', () => {
    const out = withLaterDefaults({}, [stationKey(wb)], stations);
    expect(out[stationKey(wb)]).toBe(maxLevelOf(wb));
    expect(targetLevelOf(wb, out, {})).toBe(maxLevelOf(wb));
  });

  it('never overrides a goal you set yourself', () => {
    const out = withLaterDefaults({ [stationKey(wb)]: 1 }, [stationKey(wb)], stations);
    expect(out[stationKey(wb)]).toBe(1);
  });

  it('leaves untagged stations on the next-level default', () => {
    const out = withLaterDefaults({}, [stationKey(wb)], stations);
    expect(out[stationKey(gym)]).toBeUndefined();
    expect(targetLevelOf(gym, out, { [stationKey(gym)]: 0 })).toBe(1);
  });

  it('returns the same object when nothing is tagged', () => {
    const t = { x: 2 };
    expect(withLaterDefaults(t, [], stations)).toBe(t);
  });
});
