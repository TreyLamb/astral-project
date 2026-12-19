import { describe, it, expect } from 'vitest';

import snapshot from './data/questTree.json';
import {
  buildQuestTree, questStatuses, prerequisitesOf, tickQuest, untickQuest, searchTreeQuests, layoutQuestLanes,
  NODE_W, NODE_H,
} from './eftQuestTree';

const q = (id, after = [], extra = {}) => ({ id, name: id, trader: 'Prapor', level: 1, after, kappa: false, ...extra });
const done = (id) => ({ id, on: 'complete' });

const toy = {
  modes: {
    pve: [
      q('a'),
      q('b', [done('a')]),
      q('c', [done('b')]),
      q('d', [{ id: 'b', on: 'active' }]),
      q('x'),
      { ...q('e'), after: undefined, routes: [[done('a')], [done('x')]] },
      q('f', [done('c')], { faction: 'BEAR', take: [{ items: ['bear-item'], count: 1, fir: true }] }),
      q('f', [done('c')], { faction: 'USEC', take: [{ items: ['usec-item'], count: 1, fir: true }] }),
      q('high', [], { level: 30 }),
    ],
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
    expect([...prerequisitesOf(tree, 'e')]).toEqual([]);
  });

  it('gates by player level only when a level is set', () => {
    expect(questStatuses(tree, [], 0).get('high')).toBe('open');
    expect(questStatuses(tree, [], 10).get('high')).toBe('locked');
    expect(questStatuses(tree, [], 30).get('high')).toBe('open');
  });

  it('ticking a deep quest ticks every quest before it', () => {
    const { done: next, added } = tickQuest(tree, [], 'c');
    expect(new Set(next)).toEqual(new Set(['a', 'b', 'c']));
    expect(new Set(added)).toEqual(new Set(['a', 'b']));
  });

  it('ticks a quest that only had to be accepted, since a later quest being done puts it behind you', () => {
    expect(new Set(prerequisitesOf(tree, 'd'))).toEqual(new Set(['a', 'b']));
  });

  it('unticking a quest unticks the quests that needed it', () => {
    const { done: next, removed } = untickQuest(tree, ['a', 'b', 'c', 'x'], 'a');
    expect(next).toEqual(['x']);
    expect(new Set(removed)).toEqual(new Set(['b', 'c']));
  });

  it('keeps one version of a BEAR/USEC quest, the player\'s own', () => {
    expect(buildQuestTree(toy, { faction: 'USEC' }).byId.get('f').take[0].items).toEqual(['usec-item']);
    expect(buildQuestTree(toy, { faction: 'BEAR' }).byId.get('f').take[0].items).toEqual(['bear-item']);
    expect(buildQuestTree(toy).quests.filter((x) => x.id === 'f')).toHaveLength(1);
  });

  it('finds quests by part of their name, starts-with first', () => {
    expect(searchTreeQuests(tree, 'hig').map((x) => x.id)).toEqual(['high']);
    expect(searchTreeQuests(tree, '')).toEqual([]);
  });
});

describe('quest tree data (data/questTree.json)', () => {
  for (const mode of ['pve', 'regular']) {
    for (const faction of ['BEAR', 'USEC']) {
      const tree = buildQuestTree(snapshot, { mode, faction });

      it(`${mode} ${faction}: every quest can be reached from a fresh save by ticking open quests`, () => {
        expect(tree.quests.length).toBeGreaterThan(450);
        let ticked = [];
        for (let round = 0; round < 100; round += 1) {
          const open = [...questStatuses(tree, ticked, 99)].filter(([, s]) => s === 'open').map(([id]) => id);
          if (!open.length) break;
          ticked = [...ticked, ...open];
        }
        const stuck = tree.quests.filter((x) => !ticked.includes(x.id)).map((x) => x.name);
        expect(stuck).toEqual([]);
      });
    }
  }

  const tree = buildQuestTree(snapshot, { mode: 'pve', faction: 'USEC' });

  it('starts a fresh save with open quests at the main traders and nothing done', () => {
    const s = questStatuses(tree, [], 1);
    expect([...s.values()].includes('done')).toBe(false);
    for (const trader of ['Prapor', 'Therapist', 'Skier']) {
      expect(tree.quests.some((x) => x.trader === trader && s.get(x.id) === 'open')).toBe(true);
    }
  });

  it('a fresh level 1 save opens the 1.0 starting quests and only a handful of others', () => {
    // Before the game file's unlock order was used, tarkov.dev's story counters left 168 quests open at level 1.
    const s = questStatuses(tree, [], 1);
    const open = tree.quests.filter((x) => s.get(x.id) === 'open').map((x) => x.name);
    for (const n of ['First in Line', 'Shooting Cans', 'Burning Rubber', 'Saving the Mole']) expect(open).toContain(n);
    expect(open.length).toBeLessThan(30);
  });

  it('ticking Collector ticks the chains behind it and nothing after it', () => {
    const collector = tree.quests.find((x) => x.name === 'Collector');
    expect(collector.take).toHaveLength(44);
    const { done: next } = tickQuest(tree, [], collector.id);
    for (const id of ['shooter-born-in-heaven', 'sew-it-good-part-1', 'chemical-part-1', 'the-tarkov-shooter-part-1',
      'acquaintance', 'introduction']) expect(next).toContain(id);
    for (const id of next) expect(prerequisitesOf(tree, id).has(collector.id)).toBe(false);
  });

  it('ticking The Tarkov Shooter - Part 7 ticks Parts 1 to 6, even across a link that only needed Part 5 accepted', () => {
    const p7 = tree.quests.find((x) => x.name === 'The Tarkov Shooter - Part 7');
    const { added } = tickQuest(tree, [], p7.id);
    for (let part = 1; part <= 6; part += 1) expect(added).toContain(`the-tarkov-shooter-part-${part}`);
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
  });
});
