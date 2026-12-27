import { describe, it, expect } from 'vitest';

import snapshot from './data/questTree.json';
import spaceSnapshot from './data/spaceSnapshot.json';
import gearCatalog from './data/gearCatalog.json';
import { buildSpaceIndex } from './eftSpaceLogic';
import { buildQuestTree } from './eftQuestTree';
import { keepCounts } from './eftKeepLists';
import { decodeScan, questHandIns, planSale, haveCountsFromScan, storageKindOf } from './eftSellLogic';

// The scanner's side of the hand-off (trey-ops/eft/eftscan) builds exactly this; keep the two in step.
const encode = (obj) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(obj))))
  .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ROUBLES = '5449016a4bdc2d6f028b456f';

describe('decodeScan', () => {
  it('reads the scanner hand-off from the link', () => {
    const r = decodeScan(`#scan=${encode({ v: 1, at: '2026-12-18T21:00:00', mode: 'pve', shots: 3, rows: [['a', 5, 2, 1], ['b', 1, null, 0]] })}`);
    expect(r.ok).toBe(true);
    expect(r.scan.shots).toBe(3);
    expect(r.scan.rows).toEqual([
      { itemId: 'a', count: 5, fir: 2, sure: true },
      { itemId: 'b', count: 1, fir: null, sure: false },
    ]);
  });

  it('refuses a broken link or an unknown format instead of guessing', () => {
    expect(decodeScan('#scan=%%%').ok).toBe(false);
    expect(decodeScan(`#scan=${encode({ v: 2, rows: [] })}`).ok).toBe(false);
    expect(decodeScan('').ok).toBe(false);
  });

  it('never trusts more found-in-raid copies than copies', () => {
    expect(decodeScan(`scan=${encode({ v: 1, rows: [['a', 2, 9, 1]] })}`).scan.rows[0].fir).toBe(2);
  });
});

describe('questHandIns', () => {
  const q = (over) => ({ id: 'q', name: 'Q', trader: 'Prapor', take: [], given: [], ...over });

  it('an item the quest hands you is not required', () => {
    const rows = questHandIns([q({ take: [{ items: ['m'], count: 3, fir: false }], given: [{ itemId: 'm', count: 2 }] })]);
    expect(rows).toEqual([expect.objectContaining({ items: ['m'], count: 1 })]);
    expect(questHandIns([q({ take: [{ items: ['m'], count: 2 }], given: [{ itemId: 'm', count: 2 }] })])).toEqual([]);
  });

  it('Collector and Lightkeeper are switches', () => {
    const quests = [q({ name: 'Collector', trader: 'Fence', take: [{ items: ['c'], count: 1 }] }),
      q({ trader: 'Lightkeeper', take: [{ items: ['l'], count: 1 }] })];
    expect(questHandIns(quests).length).toBe(2);
    expect(questHandIns(quests, { collector: false, lightkeeper: false })).toEqual([]);
  });

  it('on the real data: given items come off Trey\'s quest needs', () => {
    const tree = buildQuestTree(snapshot, { mode: 'pve', faction: 'USEC' });
    const withGift = tree.quests.find((x) => x.given?.some((g) => x.take?.some((t) => t.items.includes(g.itemId))));
    expect(withGift).toBeTruthy();
    const all = withGift.take.reduce((n, t) => n + t.count, 0);
    const left = questHandIns([withGift]).reduce((n, t) => n + t.count, 0);
    expect(left).toBeLessThan(all);
  });
});

describe('planSale', () => {
  const prices = {
    a: { avg24hPrice: 10000, bestTraderSell: { price: 4000, vendor: 'Therapist' } },
    b: { avg24hPrice: 2000, bestTraderSell: { price: 1000, vendor: 'Jaeger' } },
    c: { avg24hPrice: 500, bestTraderSell: { price: 300, vendor: 'Fence' } },
    d: { avg24hPrice: 900, bestTraderSell: { price: 100, vendor: 'Fence' } },
  };
  const base = { priceOf: (id) => prices[id], nameOf: (id) => id.toUpperCase() };

  it('sells what nothing needs and keeps what something does', () => {
    const plan = planSale({
      ...base,
      stash: [{ itemId: 'a', count: 5, fir: null, sure: true }],
      hideoutRows: [{ itemId: 'a', sources: [{ stationName: 'Lavatory', level: 2, count: 2, foundInRaid: false }] }],
      questRows: [{ questName: 'Debut', items: ['a'], count: 1, fir: false }],
    });
    expect(plan.sell[0]).toMatchObject({ itemId: 'a', sell: 2, keep: 3, value: 2 * 10000 });
    expect(plan.sell[0].reasons.map((r) => r.label)).toEqual(['Lavatory 2', 'Debut']);
  });

  it('a starred item is never sold below its keep number, counting what else holds it back', () => {
    const plan = planSale({
      ...base,
      stash: [
        { itemId: 'a', count: 5, fir: null, sure: true },
        { itemId: 'b', count: 6, fir: null, sure: true },
        { itemId: 'c', count: 2, fir: null, sure: true },
      ],
      hideoutRows: [{ itemId: 'a', sources: [{ stationName: 'Lavatory', level: 2, count: 2, foundInRaid: false }] }],
      stars: { a: { keep: 3 }, b: { keep: 1 }, c: { keep: null } },
    });
    expect(plan.sell.find((r) => r.itemId === 'a')).toMatchObject({ sell: 2, keep: 3 });
    expect(plan.sell.find((r) => r.itemId === 'b')).toMatchObject({ sell: 5, keep: 1 });
    expect(plan.keep.map((r) => r.itemId)).toEqual(['c']);
  });

  it('a star below what the hideout already holds back changes nothing', () => {
    const plan = planSale({
      ...base,
      stash: [{ itemId: 'a', count: 5, fir: null, sure: true }],
      hideoutRows: [{ itemId: 'a', sources: [{ stationName: 'Lavatory', level: 2, count: 3, foundInRaid: false }] }],
      stars: { a: { keep: 1 } },
    });
    expect(plan.sell[0]).toMatchObject({ sell: 2, keep: 3 });
  });

  it('a found-in-raid hand-in takes only found-in-raid copies; the rest sell to a trader only', () => {
    const plan = planSale({
      ...base,
      stash: [{ itemId: 'a', count: 4, fir: 1, sure: true }],
      questRows: [{ questName: 'Shortage', items: ['a'], count: 2, fir: true }],
    });
    const a = plan.sell[0];
    expect(a.keep).toBe(1);
    expect(a.sellFir).toBe(0);
    expect(a.sellPlain).toBe(3);
    expect(a.value).toBe(3 * 4000);
  });

  it('a craft with a blank keep number keeps every copy', () => {
    const craft = { stationName: 'Medstation', level: 1, inputs: [{ itemId: 'b', name: 'B', count: 1 }], tools: [], outputs: [{ name: 'Salewa' }] };
    const plan = planSale({ ...base, stash: [{ itemId: 'b', count: 7, fir: null, sure: true }], keeps: keepCounts({ crafts: [{ craft, runs: null }] }) });
    expect(plan.sell).toEqual([]);
    expect(plan.keep[0]).toMatchObject({ itemId: 'b', keep: 7 });
  });

  it('"any one of these" hand-ins give up your cheapest match', () => {
    const plan = planSale({
      ...base,
      stash: [{ itemId: 'a', count: 1, fir: null, sure: true }, { itemId: 'c', count: 1, fir: null, sure: true }],
      questRows: [{ questName: 'First in Line', items: ['a', 'c', 'zzz'], count: 1, fir: false }],
    });
    expect(plan.keep.map((r) => r.itemId)).toEqual(['c']);
    expect(plan.sell.map((r) => r.itemId)).toEqual(['a']);
  });

  it('money is never on the list and an item the scanner was unsure of is only listed for you to check', () => {
    const plan = planSale({
      ...base,
      stash: [{ itemId: ROUBLES, count: 500000, fir: null, sure: true }, { itemId: 'd', count: 2, fir: null, sure: false }],
    });
    expect(plan.sell).toEqual([]);
    expect(plan.keep).toEqual([]);
    expect(plan.unsure.map((r) => r.itemId)).toEqual(['d']);
  });

  it('sorts by what the sale is worth', () => {
    const plan = planSale({
      ...base,
      stash: ['c', 'a', 'b'].map((itemId) => ({ itemId, count: 1, fir: null, sure: true })),
    });
    expect(plan.sell.map((r) => r.itemId)).toEqual(['a', 'b', 'c']);
    expect(plan.total).toBe(10000 + 2000 + 500);
  });
});

describe('haveCountsFromScan', () => {
  const hideoutRows = [
    { itemId: 'a', sources: [{ foundInRaid: false }] },
    { itemId: 'f', sources: [{ foundInRaid: true }] },
  ];
  it('fills only items a hideout level needs, only rows the scanner was sure of', () => {
    const scan = { rows: [
      { itemId: 'a', count: 3, fir: null, sure: true },
      { itemId: 'f', count: 4, fir: 1, sure: true },
      { itemId: 'x', count: 9, fir: null, sure: true },
      { itemId: 'a2', count: 1, fir: null, sure: false },
    ] };
    const { next, changed } = haveCountsFromScan(scan, [...hideoutRows, { itemId: 'a2', sources: [{}] }], { a: 1 });
    expect(next).toEqual({ a: 3, f: 1 });
    expect(changed).toEqual([{ itemId: 'a', from: 1, to: 3 }, { itemId: 'f', from: 0, to: 1 }]);
  });
});

describe('storageKindOf: bags, rigs and cases never go on the sell list', () => {
  const kindOf = storageKindOf(buildSpaceIndex(spaceSnapshot).containers, gearCatalog.items);

  it('decides by category on the real data', () => {
    expect(kindOf('5c093e3486f77430cb02e593')).toBe('case'); // Dogtag case, offered at 158,100 on 2026-12-21
    expect(kindOf('56e33634d2720bd8058b456b')).toBe('bag'); // Duffle bag (a backpack)
    expect(kindOf('544a5caa4bdc2d1a388b4568')).toBe('rig'); // Crye AVS plate carrier, a rig with pockets
    expect(kindOf('5857a8bc2459772bad15db29')).toBe('case'); // Secure container Gamma (gearCatalog only)
    expect(kindOf('5733279d245977289b77ec24')).toBe(null); // Car battery
  });

  it('an item newer than both snapshots falls back to its name', () => {
    expect(kindOf('68948b118c57a8a52301d7ae', '6B45 armored rig (Assault, EMR)')).toBe('rig');
    expect(kindOf('6a997ccf7343f4360100abe6', 'Item case')).toBe('case');
    expect(kindOf('6937ecc3dbdccab44605fcf0', 'Twitch rare dogtag case')).toBe('case');
    expect(kindOf('x', 'Mystery Ranch Terraplane backpack')).toBe('bag');
  });

  it('a name with "case" or "rig" in it is not enough', () => {
    expect(kindOf('6489c8dba53c8c047c3dc36d', 'Sealed weapon case')).toBe(null);
    expect(kindOf('671a406a6d315b526708f103', 'Stolen weapon case')).toBe(null);
    expect(kindOf('67f924b1b07831a6ef0ce317', 'Unusual leather rig poster')).toBe(null);
    expect(kindOf('x')).toBe(null);
  });

  it('planSale leaves them out entirely, even when the scanner was unsure', () => {
    const plan = planSale({
      stash: [
        { itemId: '5c093e3486f77430cb02e593', count: 1, fir: null, sure: true },
        { itemId: '56e33634d2720bd8058b456b', count: 2, fir: 0, sure: false },
        { itemId: 'a', count: 1, fir: null, sure: true },
      ],
      priceOf: () => ({ avg24hPrice: 158100, bestTraderSell: { price: 50000, vendor: 'Therapist' } }),
      nameOf: (id) => ({ '5c093e3486f77430cb02e593': 'Dogtag case', '56e33634d2720bd8058b456b': 'Duffle bag' })[id] || id,
      storageKind: kindOf,
    });
    expect(plan.sell.map((r) => r.itemId)).toEqual(['a']);
    expect(plan.keep).toEqual([]);
    expect(plan.unsure).toEqual([]);
    expect(plan.skipped.map((r) => [r.name, r.kind])).toEqual([['Dogtag case', 'case'], ['Duffle bag', 'bag']]);
    expect(plan.total).toBe(158100);
  });
});
