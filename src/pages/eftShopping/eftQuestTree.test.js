import { describe, it, expect } from 'vitest';

import snapshot from './data/questTree.json';
import {
  buildQuestTree, questStatuses, prerequisitesOf, tickQuest, untickQuest, searchTreeQuests, layoutQuestLanes,
  lockReasons, counterCount, fillFromActive, NODE_W, NODE_H,
} from './eftQuestTree';
import { readQuestNames } from './map/eftQuestLayer';
import { SHOT_LINES, EXPECTED } from './map/questShotFixture';

const q = (id, after = [], extra = {}) => ({ id, name: id, trader: 'Prapor', level: 1, after, kappa: false, ...extra });
const done = (id) => ({ id, on: 'complete' });

const toy = {
  modes: {
    pve: {
      quests: [
        q('a'),
        q('b', [done('a')]),
        q('c', [done('b')]),
        q('d', [{ id: 'b', on: 'active' }]),
        q('x'),
        { ...q('e'), after: undefined, routes: [[done('a')], [done('x')]] },
        q('f', [done('c')], { faction: 'BEAR', take: [{ items: ['bear-item'], count: 1, fir: true }] }),
        q('f', [done('c')], { faction: 'USEC', take: [{ items: ['usec-item'], count: 1, fir: true }] }),
        q('high', [], { level: 30 }),
        q('ll2', [], { loyalty: [{ trader: 'Prapor', ll: 2 }] }),
        q('p1'),
        q('p2'),
        q('cnt', [], { counter: { group: 'g1', need: 2 } }),
      ],
      counters: { g1: { trader: 'Prapor', ll: 1, groups: [['a'], ['x'], ['p1', 'p2']], sure: true } },
    },
  },
};

describe('quest tree logic', () => {
  const tree = buildQuestTree(toy);

  it('opens only quests whose earlier quest is done, so locked chains stay hidden', () => {
    const s = questStatuses(tree, []);
    expect(s.get('a')).toBe('open');
    expect(s.get('b')).toBe('locked');
    expect(s.get('c')).toBe('locked');
    const after = questStatuses(tree, ['a']);
    expect(after.get('a')).toBe('done');
    expect(after.get('b')).toBe('open');
    expect(after.get('c')).toBe('locked');
  });

  it('treats an "accepted" link as met once the earlier quest is open', () => {
    expect(questStatuses(tree, []).get('d')).toBe('locked');
    expect(questStatuses(tree, ['a']).get('d')).toBe('open');
  });

  it('opens a quest with two routes from either route', () => {
    expect(questStatuses(tree, []).get('e')).toBe('locked');
    expect(questStatuses(tree, ['a']).get('e')).toBe('open');
    expect(questStatuses(tree, ['x']).get('e')).toBe('open');
    expect([...prerequisitesOf(tree, 'e').required]).toEqual([]);
  });

  it('gates by player level only when a level is set', () => {
    expect(questStatuses(tree, [], { level: 0 }).get('high')).toBe('open');
    expect(questStatuses(tree, [], { level: 10 }).get('high')).toBe('locked');
    expect(questStatuses(tree, [], { level: 30 }).get('high')).toBe('open');
  });

  it('gates by trader loyalty, reading a level never set as 1', () => {
    expect(questStatuses(tree, []).get('ll2')).toBe('locked');
    expect(questStatuses(tree, [], { loyalty: { Prapor: 2 } }).get('ll2')).toBe('open');
    const s = questStatuses(tree, []);
    expect(lockReasons(tree, s, [], 'll2')).toEqual(['Needs Prapor loyalty level 2 (you have 1).']);
  });

  it('opens a quest-count gate on any N of the pool, counting a BEAR/USEC pair once', () => {
    expect(questStatuses(tree, ['a']).get('cnt')).toBe('locked');
    expect(questStatuses(tree, ['a', 'x']).get('cnt')).toBe('open');
    expect(questStatuses(tree, ['x', 'p2']).get('cnt')).toBe('open');
    expect(counterCount(tree, new Set(['p1', 'p2']), 'g1')).toBe(1);
    expect(questStatuses(tree, ['p1', 'p2']).get('cnt')).toBe('locked');
    const s = questStatuses(tree, ['a']);
    expect(lockReasons(tree, s, ['a'], 'cnt')).toEqual(["Needs 2 of Prapor's loyalty level 1 quests finished, any of them (1 so far)."]);
  });

  it('never ticks a specific quest for a quest-count gate: it names no quest', () => {
    const { done: next, added, started } = tickQuest(tree, [], 'cnt');
    expect(next).toEqual(['cnt']);
    expect(added).toEqual([]);
    expect(started).toEqual([]);
  });

  it('ticking a deep quest ticks every quest that had to be finished before it', () => {
    const { done: next, added } = tickQuest(tree, [], 'c');
    expect(new Set(next)).toEqual(new Set(['a', 'b', 'c']));
    expect(new Set(added)).toEqual(new Set(['a', 'b']));
  });

  it('offers, but does not tick, a quest that only had to be accepted (it may still be running)', () => {
    expect([...prerequisitesOf(tree, 'd').required]).toEqual(['a']);
    expect([...prerequisitesOf(tree, 'd').started]).toEqual(['b']);
    const { added, started } = tickQuest(tree, [], 'd');
    expect(added).toEqual(['a']);
    expect(started).toEqual(['b']);
  });

  it('unticking a quest unticks the quests that needed it finished', () => {
    const { done: next, removed } = untickQuest(tree, ['a', 'b', 'c', 'x'], 'a');
    expect(next).toEqual(['x']);
    expect(new Set(removed)).toEqual(new Set(['b', 'c']));
  });

  it('keeps one version of a BEAR/USEC quest, the player\'s own', () => {
    expect(buildQuestTree(toy, { faction: 'USEC' }).byId.get('f').take[0].items).toEqual(['usec-item']);
    expect(buildQuestTree(toy, { faction: 'BEAR' }).byId.get('f').take[0].items).toEqual(['bear-item']);
    expect(buildQuestTree(toy).quests.filter((x) => x.id === 'f')).toHaveLength(1);
  });

  it('hides a quest only the other faction gets', () => {
    const one = { ...toy, modes: { pve: { ...toy.modes.pve, quests: [...toy.modes.pve.quests, q('bearonly', [], { faction: 'BEAR' })] } } };
    expect(buildQuestTree(one, { faction: 'USEC' }).byId.has('bearonly')).toBe(false);
    expect(buildQuestTree(one, { faction: 'BEAR' }).byId.has('bearonly')).toBe(true);
  });

  it('finds quests by part of their name, starts-with first', () => {
    expect(searchTreeQuests(tree, 'hig').map((x) => x.id)).toEqual(['high']);
    expect(searchTreeQuests(tree, '')).toEqual([]);
  });

  describe('filling the tree from the quests on his in-game list', () => {
    it('ticks every quest a finished-chain required, never the active quest itself', () => {
      const r = fillFromActive(tree, [], ['c']);
      expect(new Set(r.added)).toEqual(new Set(['a', 'b']));
      expect(r.done).not.toContain('c');
    });

    it('offers, but does not tick, a quest that only had to be accepted', () => {
      const r = fillFromActive(tree, [], ['d']);
      expect(r.added).toEqual(['a']);
      expect(r.started).toEqual(['b']);
    });

    it('does not tick a quest that is itself on the list, even when another listed quest needed it', () => {
      const r = fillFromActive(tree, [], ['b', 'c']);
      expect(r.added).toEqual(['a']);
      expect(r.done).not.toContain('b');
    });

    it('reports a listed quest that is already ticked done, and changes nothing about it', () => {
      const r = fillFromActive(tree, ['a', 'b', 'c'], ['c']);
      expect(r.alreadyDone).toEqual(['c']);
      expect(r.added).toEqual([]);
    });

    it('raises level and loyalty to what the listed quests needed, never lowers them', () => {
      expect(fillFromActive(tree, [], ['high', 'll2'], { level: 10 })).toMatchObject({ raiseLevel: 30, raiseLoyalty: { Prapor: 2 } });
      expect(fillFromActive(tree, [], ['high', 'll2'], { level: 40, loyalty: { Prapor: 3 } }))
        .toMatchObject({ raiseLevel: null, raiseLoyalty: {} });
    });

    it('ticks nothing for a quest-count gate: it names no quest', () => {
      expect(fillFromActive(tree, [], ['cnt']).added).toEqual([]);
    });
  });
});

const MAX_LOYALTY = { Prapor: 4, Therapist: 4, Skier: 4, Peacekeeper: 4, Mechanic: 4, Ragman: 4, Jaeger: 4, Fence: 4,
  Lightkeeper: 4, Ref: 4, 'BTR Driver': 4 };

describe('quest tree data (data/questTree.json)', () => {
  for (const mode of ['pve', 'regular']) {
    for (const faction of ['BEAR', 'USEC']) {
      const tree = buildQuestTree(snapshot, { mode, faction });

      it(`${mode} ${faction}: every quest can be reached from a fresh save by ticking open quests`, () => {
        expect(tree.quests.length).toBeGreaterThan(450);
        let ticked = [];
        for (let round = 0; round < 100; round += 1) {
          const open = [...questStatuses(tree, ticked, { level: 99, loyalty: MAX_LOYALTY })]
            .filter(([, s]) => s === 'open').map(([id]) => id);
          if (!open.length) break;
          ticked = [...ticked, ...open];
        }
        const stuck = tree.quests.filter((x) => !ticked.includes(x.id)).map((x) => x.name);
        expect(stuck).toEqual([]);
      });

      it(`${mode} ${faction}: no quest of the other faction shows`, () => {
        expect(tree.quests.filter((x) => x.faction && x.faction !== faction).map((x) => x.name)).toEqual([]);
      });
    }
  }

  it('reads Trey\'s saved Streets screenshot text straight against the tree, and fills from it', () => {
    const bear = buildQuestTree(snapshot, { mode: 'pve', faction: 'BEAR' });
    const found = readQuestNames(SHOT_LINES, bear.quests);
    expect(found.map((x) => x.name)).toEqual(EXPECTED);
    const ids = found.map((x) => x.id);
    const r = fillFromActive(bear, [], ids, { level: 1 });
    expect(r.done.filter((id) => ids.includes(id))).toEqual([]);
    expect(r.raiseLevel).toBeGreaterThanOrEqual(12);
    expect(r.raiseLoyalty).toMatchObject({ Prapor: 2, Therapist: 2, Skier: 2, Ragman: 2 });
  });

  const tree = buildQuestTree(snapshot, { mode: 'pve', faction: 'USEC' });
  const byName = (n) => tree.quests.find((x) => x.name === n);

  it('every quest-count gate points at a pool that exists, with quests in it', () => {
    for (const x of tree.quests.filter((y) => y.counter)) {
      expect(tree.counters[x.counter.group]?.groups.length, x.name).toBeGreaterThanOrEqual(x.counter.need);
    }
  });

  it('a fresh level 1 save opens only quests with no loyalty or quest-count gate', () => {
    const s = questStatuses(tree, [], { level: 1 });
    const open = tree.quests.filter((x) => s.get(x.id) === 'open');
    expect(open.length).toBeGreaterThan(5);
    for (const x of open) {
      expect(x.counter, x.name).toBeUndefined();
      expect((x.loyalty || []).every((g) => g.ll <= 1), x.name).toBe(true);
    }
  });

  // Trey, 2026-12-18: "I don't have Big Sale finished but this quest tree says that because I've done Fuel Crisis, Big
  // Sale is done." The old game file's pre-1.1 link (Fuel Crisis after Big Sale) is gone.
  it('Fuel Crisis opens without Big Sale, and ticking it never ticks Big Sale', () => {
    const fuel = byName('Fuel Crisis');
    expect(questStatuses(tree, [], { level: 1 }).get(fuel.id)).toBe('open');
    const { added, started } = tickQuest(tree, [], fuel.id);
    expect([...added, ...started]).not.toContain('big-sale');
  });

  // Trey, 2026-12-18: "same with Tarkov Shooter 3 being checked as done just because I'm on the Huntsman Path quest."
  it('ticking a Huntsman Path quest never ticks The Tarkov Shooter', () => {
    for (const hp of tree.quests.filter((x) => x.name.startsWith('The Huntsman Path'))) {
      const { added, started } = tickQuest(tree, [], hp.id);
      expect([...added, ...started].filter((id) => id.startsWith('the-tarkov-shooter')), hp.name).toEqual([]);
    }
  });

  it('Big Sale waits for Ragman loyalty level 2 and two of his level 2 quests, and says so', () => {
    const big = byName('Big Sale');
    const s = questStatuses(tree, [], { level: 15, loyalty: { Ragman: 2 } });
    expect(s.get(big.id)).toBe('locked');
    expect(lockReasons(tree, s, [], big.id, { level: 15, loyalty: { Ragman: 2 } }).join(' ')).toMatch(/2 of Ragman's loyalty level 2 quests/);
  });

  it('ticking The Tarkov Shooter - Part 7 ticks Part 6, and every earlier part is either ticked or offered', () => {
    const p7 = byName('The Tarkov Shooter - Part 7');
    const { added, started } = tickQuest(tree, [], p7.id);
    expect(added).toContain('the-tarkov-shooter-part-6');
    for (let part = 1; part <= 6; part += 1) expect([...added, ...started]).toContain(`the-tarkov-shooter-part-${part}`);
    for (const id of started) expect(added).not.toContain(id);
  });

  it('ticking a Jaeger quest ticks Introduction, the quest that unlocks Jaeger', () => {
    const jaegerQuest = tree.quests.find((x) => x.trader === 'Jaeger' && x.linkSource === 'trader unlock');
    expect(tickQuest(tree, [], jaegerQuest.id).added).toContain('introduction');
  });

  it('lays every quest out once, inside the canvas, with no two boxes overlapping', () => {
    const layout = layoutQuestLanes(tree.quests);
    expect(layout.nodes).toHaveLength(tree.quests.length);
    const seen = new Set();
    for (const n of layout.nodes) {
      const key = `${n.x},${n.y}`;
      expect(seen.has(key)).toBe(false);
      seen.add(key);
      expect(n.x + NODE_W).toBeLessThanOrEqual(layout.width);
      expect(n.y + NODE_H).toBeLessThanOrEqual(layout.height);
    }
    for (const lane of layout.lanes) {
      const inLane = layout.nodes.filter((n) => n.quest.trader === lane.trader);
      for (const n of inLane) {
        expect(n.y).toBeGreaterThanOrEqual(lane.y);
        expect(n.y + NODE_H).toBeLessThanOrEqual(lane.y + lane.height);
      }
    }
    expect(layout.edges.filter((e) => tree.byId.get(e.to).linkSource === 'trader unlock')).toEqual([]);
  });
});
