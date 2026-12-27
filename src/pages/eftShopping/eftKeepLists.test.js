import { describe, it, expect } from 'vitest';

import snapshot from './data/hideoutSnapshot.json';
import barterData from './data/barterSnapshot.json';
import { buildCraftIndex } from './eftCraftGraph';
import { SEED_MY_CRAFTS, SEED_MY_BARTERS } from './data/eftSeeds';
import {
  barterSig, resolveCraft, resolveBarter, searchCrafts, searchBarters, keepCounts, usesByItem,
} from './eftKeepLists';

const index = buildCraftIndex(snapshot);
const barters = barterData.barters;

describe('My Crafts / My Barters seeds', () => {
  it('every seeded craft is a real craft in the current hideout data', () => {
    expect(SEED_MY_CRAFTS.filter((e) => !resolveCraft(index, e)).map((e) => e.from)).toEqual([]);
  });

  it('the seeded barter is hydrogen peroxide for water at Therapist', () => {
    const b = resolveBarter(barters, SEED_MY_BARTERS[0]);
    expect(b.trader).toBe('Therapist');
    expect(b.give[0].name).toMatch(/hydrogen peroxide/i);
    expect(b.get.name).toMatch(/water/i);
  });

  it('a barter whose wiki id moved is still found by trader, level and reward', () => {
    const entry = { ...SEED_MY_BARTERS[0], id: 'gone-after-a-rescrape' };
    expect(resolveBarter(barters, entry)?.get.itemId).toBe('5448fee04bdc2dbc018b4567');
    expect(barterSig(resolveBarter(barters, entry))).toBe(entry.sig);
  });
});

describe('search', () => {
  it('finds a craft by what it makes before crafts that only use it', () => {
    const hits = searchCrafts(index, 'propital');
    expect(hits[0].outputs.some((o) => /propital/i.test(o.name))).toBe(true);
  });

  it('finds a barter by its reward and by a payment item', () => {
    const seeded = resolveBarter(barters, SEED_MY_BARTERS[0]).id;
    expect(searchBarters(barters, 'bottle of water').some((b) => b.id === seeded)).toBe(true);
    expect(searchBarters(barters, 'hydrogen').some((b) => b.id === seeded)).toBe(true);
  });

  it('needs two letters', () => {
    expect(searchCrafts(index, 'p')).toEqual([]);
  });
});

describe('keepCounts', () => {
  const craft = {
    stationName: 'Medstation', level: 2,
    inputs: [{ itemId: 'a', name: 'A', count: 2 }, { itemId: 'b', name: 'B', count: 1 }],
    tools: [{ itemId: 't', name: 'Tool', count: 1 }],
    outputs: [{ itemId: 'o', name: 'Out', count: 1 }],
  };
  const craft2 = { ...craft, inputs: [{ itemId: 'a', name: 'A', count: 1 }], outputs: [{ itemId: 'p', name: 'Other' }] };
  const barter = { trader: 'Therapist', level: 1, give: [{ itemId: 'b', name: 'B', count: 3 }], get: { itemId: 'w', name: 'Water' } };

  it('keeps each ingredient per run and one tool however many crafts share it', () => {
    const k = keepCounts({ crafts: [{ craft, runs: 3 }, { craft: craft2, runs: 2 }], barters: [{ barter, runs: 1 }] });
    expect(k.get('a').keep).toBe(3 * 2 + 2 * 1);
    expect(k.get('b').keep).toBe(3 + 3);
    expect(k.get('t').keep).toBe(1);
    expect(k.get('b').for.map((f) => f.kind)).toEqual(['craft', 'barter']);
  });

  it('a blank keep number keeps every copy', () => {
    expect(keepCounts({ crafts: [{ craft, runs: null }] }).get('a').keep).toBe(Infinity);
  });

  it('zero runs keeps nothing, not even the tool', () => {
    const k = keepCounts({ crafts: [{ craft, runs: 0 }] });
    expect(k.get('a').keep).toBe(0);
    expect(k.get('t').keep).toBe(0);
  });
});

describe('usesByItem (Sell page "Save for")', () => {
  const uses = usesByItem(index, barters);
  const peroxide = resolveBarter(barters, SEED_MY_BARTERS[0]).give[0].itemId;

  it('lists the hydrogen peroxide barter under hydrogen peroxide', () => {
    expect(uses.get(peroxide).barters.some((u) => u.barter.trader === 'Therapist' && /water/i.test(u.barter.get.name))).toBe(true);
  });

  it('lists every seeded craft under each of its ingredients and tools', () => {
    for (const e of SEED_MY_CRAFTS) {
      const craft = resolveCraft(index, e);
      for (const i of [...craft.inputs, ...craft.tools].filter((x) => x.itemId)) {
        expect(uses.get(i.itemId).crafts.some((u) => u.craft === craft)).toBe(true);
      }
    }
  });

  it('marks a tool as a tool and counts an ingredient once per craft', () => {
    const craft = index.crafts.find((c) => c.tools.some((t) => t.itemId));
    const tool = craft.tools.find((t) => t.itemId);
    expect(uses.get(tool.itemId).crafts.find((u) => u.craft === craft).tool).toBe(true);
    for (const rows of uses.values()) {
      expect(new Set(rows.crafts.map((u) => u.craft)).size).toBe(rows.crafts.length);
      expect(new Set(rows.barters.map((u) => u.barter)).size).toBe(rows.barters.length);
    }
  });
});
