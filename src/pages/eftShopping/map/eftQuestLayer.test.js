import { describe, it, expect } from 'vitest';
import fs from 'node:fs';

import { readQuestNames, questSpots, buildLayer, nameCoverage } from './eftQuestLayer';

const read = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const index = read('../data/questIndex.json');
const quests = Array.isArray(index) ? index : Object.values(index.quests || {});
const streets = read('./data/markers/streets-of-tarkov.json');
const mq = read('../data/markerQuests.json');
const renames = new Map(Object.entries(mq.maps['streets-of-tarkov'] || {}).map(([k, v]) => [Number(k), v]));

// Exactly what Tesseract.js returned for Trey's two Streets quest-list screenshots (2026-11-27), junk and all.
const SHOT_LINES = [
  'Trader Type Class Task', 'a A', '= P 4) Glory to CPSU', 'iw', 'x A [:] Urban Medicine', 'Pr', '& =',
  '. = * i= Is This a Reference?', 'x A [<] Paramedic', '=', 'EF J B Green Corridor', 'ow', '=',
  'Sigal / @ District Patrol', 'ow', 'x B Revision - SHflBBHE of Tarkov', '. I 19) a Bl \\Amtmbime Ver',
  'Trader Type Class Task', 'x EA B Revision - [SHiBBHE of Tarkov', 'S Le) " Watching You',
  'x Le [-] Corporate Perks', '. 3 I] Cease Firel', '~', 'x 2 B Beyond the Red Meat', 'x A B Population Census',
  'N pl New Paths', '| 4 bl', 'N \\ [+] Audit', "id ', | | 4 bl", 'N \\ es Dandies', '3.5.0.4894', 'PVE',
];

const EXPECTED = [
  'Glory to CPSU', 'Urban Medicine', 'Is This a Reference?', 'Paramedic', 'Green Corridor', 'District Patrol',
  'Revision - Streets of Tarkov', 'Watching You', 'Corporate Perks', 'Cease Fire!', 'Beyond the Red Meat',
  'Population Census', 'New Paths', 'Audit', 'Dandies',
];

describe('reading a quest-list screenshot', () => {
  it('finds all fifteen of Trey\'s Streets quests, in screen order, and nothing else', () => {
    expect(readQuestNames(SHOT_LINES, quests).map((q) => q.name)).toEqual(EXPECTED);
  });

  it('does not turn the column header into a quest ("Trader" ~ "Tracker")', () => {
    expect(readQuestNames(['Trader Type Class Task'], quests)).toEqual([]);
  });

  it('prefers the exact quest over a longer sibling, and the longer one when its words are there', () => {
    expect(readQuestNames(['Glory to CPSU'], quests).map((q) => q.name)).toEqual(['Glory to CPSU']);
    expect(nameCoverage('Glory to CPSU - Part 1', 'Glory to CPSU')).toBeLessThan(1);
  });

  it('reads a name whose first word came back with l for I ("ls This a Reference?", 2026-11-29)', () => {
    for (const line of ['ls This a Reference?', '. = * |s Thls a Reference?', 'x A 1s This a Reference?']) {
      expect(readQuestNames([line], quests).map((q) => q.name)).toEqual(['Is This a Reference?']);
    }
  });

  it('finds the four Lighthouse spots for Is This a Reference? (its index map says Customs)', () => {
    const lighthouse = read('./data/markers/lighthouse.json');
    const spots = questSpots(lighthouse.markers, quests, new Map());
    expect(spots.get('is-this-a-reference')?.length).toBe(4);
  });

  it('reads the part number even when it is glued to "Part" (Broadcast - Part 2 read as Part 1, 2026-11-29)', () => {
    // Exactly what Tesseract.js returned for Trey's screenshot of the row.
    const names = (line) => readQuestNames([line], quests).map((q) => q.name);
    expect(names('x (C] ® = Broadcast- Part2 RHEE activel oe')).toEqual(['Broadcast - Part 2']);
    expect(names('Broadcast - Part 3')).toEqual(['Broadcast - Part 3']);
    expect(names('Broadcast - Part 1')).toEqual(['Broadcast - Part 1']);
    expect(names('Broadcast - Partl')).toEqual(['Broadcast - Part 1']);
    expect(names('x A 1s This a Reference?')).toEqual(['Is This a Reference?']);
  });

  it('every quest reads back as itself, with the part number spaced or glued on', () => {
    // Before the fix, 160 multi-part quests read as their Part 1 when the number was glued on.
    const wrong = [];
    for (const q of quests) {
      for (const text of new Set([q.name, q.name.replace(/Part (\d+)/, 'Part$1')])) {
        const got = readQuestNames([text], quests)[0];
        if (got?.id !== q.id) wrong.push(`${text} -> ${got?.name}`);
      }
    }
    expect(wrong).toEqual([]);
  });

  it('says so when the part number could not be read, instead of guessing quietly', () => {
    const [hit] = readQuestNames(['Broadcast - Part'], quests);
    expect(hit.couldBe).toEqual(expect.arrayContaining(['Broadcast - Part 2', 'Broadcast - Part 5']));
    expect(readQuestNames(['Broadcast - Part 2'], quests)[0].couldBe).toBeUndefined();
  });

  it('survives the in-game search highlight wrecking one word', () => {
    expect(readQuestNames(['x B Revision - SHflBBHE of Tarkov'], quests).map((q) => q.name))
      .toEqual(['Revision - Streets of Tarkov']);
  });
});

describe('the layer', () => {
  const layer = buildLayer(
    readQuestNames(SHOT_LINES, quests).map((q) => q.id),
    quests,
    questSpots(streets.markers, quests, renames),
  );
  const spots = Object.fromEntries(layer.map((l) => [l.name, l.markers.map((m) => m.id)]));

  it('numbers the quests in the order of the screenshot', () => {
    expect(layer.map((l) => l.n)).toEqual(EXPECTED.map((_, i) => i + 1));
  });

  it('finds spots through exact names and through renamed ones', () => {
    expect(spots['Urban Medicine']).toEqual([249506]);
    expect(spots['Corporate Perks']).toEqual([316405]);       // "Developer's Secrets - Part 1" on mapgenie
    expect(spots.Paramedic).toHaveLength(11);                // "Ambulances Again": ten ambulances and the exfil
    expect(spots['Green Corridor']).toEqual(expect.arrayContaining([249478, 249480]));
  });

  it('leaves a quest with no safe marker empty rather than guessing (Glory to CPSU - Part 2 on mapgenie)', () => {
    expect(spots['Glory to CPSU']).toEqual([]);
  });
});
