import { describe, it, expect } from 'vitest';
import {
  itemTable, traderTable, mapHideout, mapBarters, mapGear, applyCraftErrata, keepStationKeys, diffCrafts, allCrafts,
} from './eftTarkovDevJson';

// Shapes as json.tarkov.dev serves them (2026-12-22): translation keys, bare-id references.
const itemsFile = { data: { items: {
  a1: { id: 'a1', name: 'a1 Name', shortName: 'a1 ShortName', width: 2, height: 1, types: ['barter'], basePrice: 100 },
  a2: { id: 'a2', name: 'a2 Name', shortName: 'a2 ShortName', width: 1, height: 1, types: ['noFlea'] },
  filt: { id: 'filt', name: 'filt Name', shortName: 'filt ShortName', types: [] },
  tool: { id: 'tool', name: 'tool Name', shortName: 'tool ShortName', types: [] },
  out: { id: 'out', name: 'out Name', shortName: 'out ShortName', types: [] },
  vest: { id: 'vest', name: 'vest Name', shortName: 'vest ShortName', types: ['armor', 'wearable'], armorClass: 4 },
  preset: { id: 'preset', name: 'preset Name', types: ['preset', 'armor'], properties: { baseItem: 'vest' } },
  '5449016a4bdc2d6f028b456f': { id: '5449016a4bdc2d6f028b456f', name: 'r Name', types: [] },
} } };
const itemsEn = { data: {
  'a1 Name': 'Bolts', 'a1 ShortName': 'Bolts', 'a2 Name': 'Golden egg', 'a2 ShortName': 'Egg',
  'filt Name': 'Water filter', 'tool Name': 'Multitool', 'out Name': 'Purified water', 'vest Name': 'Plate carrier', 'r Name': 'Roubles',
} };
const items = itemTable(itemsFile, itemsEn);
const traders = traderTable({ data: { t1: { id: 't1', name: 't1 Nickname', normalizedName: 'prapor' } } }, { data: { 't1 Nickname': 'Prapor' } });

const hideout = { data: {
  s1: { id: 's1', name: 'hideout_area_6_name', normalizedName: 'water-collector', areaType: 6, levels: [
    { id: 'l1', level: 1, constructionTime: 3600, description: 'hideout_area_6_stage_1_description',
      itemRequirements: [{ id: 'r', item: 'a1', count: 3, attributes: { foundInRaid: true } }],
      stationLevelRequirements: [{ id: 'q', station: 's2', level: 2 }],
      skillRequirements: [{ id: 'k', skill: 'Endurance', level: 3 }],
      traderRequirements: [{ id: 'tr', trader: 't1', value: 2, requirementType: 'loyaltyLevel' }],
      bonuses: [{ type: 'WaterCollectorSpeed', name: 'hideout_WaterCollectorSpeed', value: 10, passive: true, production: false }] },
  ] },
  s2: { id: 's2', name: 'hideout_area_4_name', normalizedName: 'generator', areaType: 4, levels: [] },
} };
const hideoutEn = { data: { hideout_area_6_name: 'Water Collector', hideout_area_4_name: 'Generator', hideout_area_6_stage_1_description: 'Collects water', hideout_WaterCollectorSpeed: 'Water speed' } };
const crafts = { data: [
  { id: 'c1', station: 's1', level: 1, duration: 19500, requiredItems: [
    { item: 'filt', count: 0.66, attributes: {} },
    { item: 'tool', count: 1, attributes: { tool: true } },
    { item: 'a1', count: 2, attributes: {} },
  ], productItem: { item: 'out', count: 1, attributes: {} }, taskUnlock: 'task9', gameEditions: [] },
  { id: 'c2', station: 'tree', level: 1, duration: 60, requiredItems: [{ item: 'a2', count: 1, attributes: {} }], productItem: { item: 'a1', count: 1 } },
] };

describe('mapHideout', () => {
  const out = mapHideout({
    hideout, hideoutEn, crafts, items, traders,
    sptFlags: new Map([['c1', { continuous: true, limitPerRun: 1 }], ['c2', { areaType: 21 }]]),
    areaNames: { 21: 'Christmas Tree' },
  });
  const wc = out.stations.find((s) => s.id === 's1');

  it('translates names and resolves every reference', () => {
    expect(wc.name).toBe('Water Collector');
    const lv = wc.levels[0];
    expect(lv.description).toBe('Collects water');
    expect(lv.itemRequirements[0]).toEqual({ itemId: 'a1', count: 3, foundInRaid: true });
    expect(lv.stationLevelRequirements[0]).toMatchObject({ stationName: 'Generator', stationKey: 'generator', level: 2 });
    expect(lv.traderRequirements[0]).toMatchObject({ traderName: 'Prapor', level: 2 });
    expect(lv.bonuses[0].name).toBe('Water speed');
    expect(out.items.a1).toMatchObject({ name: 'Bolts', width: 2, slots: 2 });
  });

  it('splits a craft into consumed inputs, tools and fuel/filter resources', () => {
    const c = wc.crafts[0];
    expect(c.requiredItems.map((r) => r.itemId)).toEqual(['a1']);
    expect(c.tools.map((r) => r.itemId)).toEqual(['tool']);
    expect(c.resources).toEqual([{ itemId: 'filt', name: 'Water filter', resource: 66 }]);
    expect(c.questIds).toEqual(['task9']);
    expect(c).toMatchObject({ continuous: true, limitPerRun: 1, locked: false });
  });

  it('keeps crafts whose station is not buildable', () => {
    expect(out.extraCrafts).toEqual([expect.objectContaining({ stationName: 'Christmas Tree', stationKey: 'christmas-tree' })]);
    expect(allCrafts(out).length).toBe(2);
  });

  it('marks a noFlea item as not on the flea', () => {
    expect(out.items.a2.fleaAvailable).toBe(false);
    expect(out.items.a1.fleaAvailable).toBe(true);
  });
});

describe('keepStationKeys', () => {
  it('keeps the saved key of a station that already existed', () => {
    const snap = mapHideout({ hideout, hideoutEn, crafts, items, traders });
    const renamed = keepStationKeys(snap, { stations: [{ id: 's2', normalizedName: 'power-generator' }] });
    expect(renamed).toEqual(['generator -> power-generator']);
    expect(snap.stations.find((s) => s.id === 's1').levels[0].stationLevelRequirements[0].stationKey).toBe('power-generator');
  });
});

describe('mapBarters', () => {
  const barters = { data: [
    { id: 'b1', trader: 't1', minTraderLevel: 2, taskUnlock: null, buyLimit: 3, requiredItems: [{ item: 'a1', count: 2, attributes: {} }], offeredItem: { item: 'out', count: 1 } },
    { id: 'b2', trader: 't1', minTraderLevel: 1, requiredItems: [{ item: '5449016a4bdc2d6f028b456f', count: 155.1 }], offeredItem: { item: 'a1', count: 1 } },
  ] };
  it('names dogtag payments with their minimum level', () => {
    const out = mapBarters({ barters: { data: [{ trader: 't1', minTraderLevel: 3, requiredItems: [{ item: 'customdogtags12345678910', count: 20, attributes: { minLevel: 39 } }], offeredItem: { item: 'out', count: 1 } }] }, items, traders });
    expect(out[0].give).toEqual([{ itemId: 'customdogtags12345678910', name: 'Any dogtag (level 39+)', count: 20 }]);
  });
  it('names an assembled preset by the item it is built on', () => {
    const out = mapBarters({ barters: { data: [{ trader: 't1', minTraderLevel: 1, requiredItems: [{ item: 'a1', count: 1 }], offeredItem: { item: 'preset', count: 1 } }] }, items, traders });
    expect(out[0].get).toEqual({ itemId: 'vest', name: 'Plate carrier', count: 1 });
  });
  it('maps barters and drops cash-only offers', () => {
    const out = mapBarters({ barters, items, traders });
    expect(out).toEqual([{
      id: 'prapor-ll2-purified-water-0', trader: 'Prapor', level: 2, buyLimit: 3,
      give: [{ itemId: 'a1', name: 'Bolts', count: 2 }], get: { itemId: 'out', name: 'Purified water', count: 1 },
    }]);
  });
});

describe('mapGear', () => {
  it('keeps worn gear with its armour class and skips presets', () => {
    expect(mapGear(items)).toEqual({ vest: { id: 'vest', name: 'Plate carrier', shortName: 'vest ShortName', types: ['armor', 'wearable'], armorClass: 4 } });
  });
});

describe('applyCraftErrata', () => {
  const craft = (id, level, inputs) => ({ id, level, requiredItems: inputs.map(([itemId, count]) => ({ itemId, name: itemId, count })), rewardItems: [{ itemId: 'x', count: 1 }], tools: [] });
  it('fixes the Zarya recipe when a source has it wrong, and reports it as already right otherwise', () => {
    const wrong = { stations: [{ crafts: [craft('5e37f15386f774299f112a2e', 2, [['fuze', 5], ['5a2a57cfc4a2826c6e06d44a', 1]])] }] };
    expect(applyCraftErrata(wrong)[0]).toMatchObject({ found: true, changed: true });
    expect(wrong.stations[0].crafts[0]).toMatchObject({ level: 1, requiredItems: [{ itemId: 'fuze', count: 5 }] });
    expect(applyCraftErrata(wrong)[0]).toMatchObject({ found: true, changed: false });
  });
  it('diffCrafts finds changed, added and removed recipes', () => {
    const a = [craft('1', 1, [['p', 1]]), craft('2', 1, [['p', 1]])];
    const b = [craft('1', 2, [['p', 1]]), craft('3', 1, [['p', 1]])];
    expect(diffCrafts(a, b).map((d) => `${d.id}:${d.kind}`)).toEqual(['1:changed', '2:only-first', '3:only-second']);
  });
});
