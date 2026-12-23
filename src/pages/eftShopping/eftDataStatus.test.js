import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { DATA_CATEGORIES, builtAt, freshness, statusRows } from './eftDataStatus';
import { auditBarters, auditQuestItems, auditHideoutSource } from './eftAudit';
import status from './data/dataStatus.json';

const DAY = 86400000;
const DATA = path.join(path.dirname(new URL(import.meta.url).pathname), 'data');

describe('freshness', () => {
  const cat = { maxAgeDays: 8 };
  const now = Date.parse('2026-12-22T00:00:00Z');
  it('is fresh inside the limit, old past it', () => {
    expect(freshness(cat, now - 2 * DAY, null, now).state).toBe('fresh');
    expect(freshness(cat, now - 9 * DAY, null, now).state).toBe('old');
  });
  it('marks anything built before the latest patch as patched, whatever its age', () => {
    expect(freshness(cat, now - DAY, now - DAY / 2, now).state).toBe('patched');
    expect(freshness(cat, now - DAY / 4, now - DAY / 2, now).state).toBe('fresh');
  });
  it('reads ISO strings, unix seconds and fetchedAt', () => {
    expect(builtAt({ generatedAt: '2026-12-01T00:00:00Z' })).toBe(Date.parse('2026-12-01T00:00:00Z'));
    expect(builtAt({ generatedAt: 1791154356 })).toBe(1791154356000);
    expect(builtAt({ fetchedAt: '2026-12-17T02:49:41.990Z' })).toBe(Date.parse('2026-12-17T02:49:41.990Z'));
  });
});

// dataStatus.json is what the Settings page and the top-bar dot show. If a snapshot is
// rebuilt without it, the page would describe files that are no longer there.
describe('committed dataStatus.json', () => {
  it('states the build time of every committed snapshot (run npm run eft:status if this fails)', () => {
    for (const c of DATA_CATEGORIES) {
      const times = c.files.map((f) => builtAt(JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8')))).filter(Boolean);
      expect(status.categories[c.key]?.generatedAt, c.key).toBe(new Date(Math.min(...times)).toISOString());
    }
  });
  it('has a row for every category', () => {
    expect(statusRows(status).map((r) => r.key)).toEqual(DATA_CATEGORIES.map((c) => c.key));
  });
});

describe('audits', () => {
  const prices = {
    traders: ['Prapor', 'Mechanic'],
    offers: [
      ['gun', 0, 1, 1, 1, 1, [['bolts', 2]]],
      ['ammo', 0, 1, 1, 1, 1, [['5449016a4bdc2d6f028b456f', 300]]],
    ],
  };
  it('matches barters against the trader scan', () => {
    const [f] = auditBarters({ barters: [
      { trader: 'Prapor', level: 1, give: [{ itemId: 'bolts', count: 2 }], get: { itemId: 'gun', name: 'Gun' } },
      { trader: 'Prapor', level: 1, give: [{ itemId: 'bolts', count: 3 }], get: { itemId: 'gun', name: 'Gun' } },
      { trader: 'Mechanic', level: 2, give: [{ itemId: 'x', count: 1 }], get: { itemId: 'y', name: 'Y' } },
    ] }, prices);
    expect(f.message).toContain('1 of 3 match; 1 have different inputs, 1 are not in the scan');
    expect(f.level).toBe('warn');
  });
  it('compares quest hand-ins and skips "any of" hand-ins', () => {
    const tree = { modes: { pve: { quests: [
      { name: 'Gunsmith', take: [{ items: ['a'], count: 2 }] },
      { name: 'Medic', take: [{ items: ['m1', 'm2', 'm3'], count: 3 }] },
      { name: 'Newer', take: [] },
    ] } } };
    const index = { quests: [{ name: 'Gunsmith', items: [{ itemId: 'a', name: 'A', count: 1 }] }, { name: 'Medic', items: [] }] };
    const [f] = auditQuestItems(tree, index);
    expect(f.message).toContain('0 of 1 agree, 1 "any of"');
    expect(f.samples[0]).toBe('Gunsmith: A x1 on the wiki, x2 on tarkov.dev');
  });
  it('calls the frozen SPT source an error', () => {
    expect(auditHideoutSource({ source: 'game-files' })[0].level).toBe('error');
    expect(auditHideoutSource({ source: 'tarkov.dev-json' })[0].level).toBe('ok');
  });
});

describe('auditItemNames', () => {
  it('counts category and placeholder references apart from real gaps', async () => {
    const { auditItemNames } = await import('./eftAudit');
    const [f] = auditItemNames({
      itemNames: { rows: [['aaaaaaaaaaaaaaaaaaaaaaaa', 'Bolts']], notItems: [['bbbbbbbbbbbbbbbbbbbbbbbb', 'Face cover']] },
      barters: { barters: [{ trader: 'Ragman', give: [{ itemId: 'customdogtags12345678910', name: 'Any dogtag' }], get: { itemId: 'aaaaaaaaaaaaaaaaaaaaaaaa' } }] },
      index: { quests: [{ name: 'Scavenger', items: [{ itemId: 'bbbbbbbbbbbbbbbbbbbbbbbb' }, { itemId: 'cccccccccccccccccccccccc', name: 'Letter' }] }] },
    });
    expect(f.message).toBe('1 items used by recipes, barters or quests are missing from the item table. 2 references are to a category or "any dogtag", not one item.');
    expect(f.samples).toEqual(['Letter (Scavenger)']);
  });
});
