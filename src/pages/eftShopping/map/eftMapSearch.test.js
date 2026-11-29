import { describe, it, expect } from 'vitest';
import fs from 'node:fs';

import { markerSearchText, searchMatcher } from './eftMapSearch';
import { buildMarkerQuests, markerQuestName, resolveQuest } from '../eftMarkerQuests';
import { tipModel } from './eftMarkerTip';

const read = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const streets = read('./data/markers/streets-of-tarkov.json');
const index = read('../data/questIndex.json');
const detail = read('../data/questDetail.json');
const quests = Array.isArray(index) ? index : Object.values(index.quests || {});
const cats = new Map(streets.categories.map((c) => [c.id, c]));
const joined = buildMarkerQuests({ 'streets-of-tarkov': streets }, quests, detail.quests || detail).maps['streets-of-tarkov'];

const find = (query) => {
  const hit = searchMatcher(query);
  return streets.markers.filter((m) => hit(markerSearchText(m, cats.get(m.cat), joined[m.id])));
};

describe('map search (Trey, 2026-11-27)', () => {
  it('finds Corporate Perks, which mapgenie still calls "Developer\'s Secrets - Part 1"', () => {
    expect(find('corporate perks').map((m) => m.id)).toContain(316405);
  });

  it('finds the Urban Medicine lab by "chemical laboratory" although mapgenie spells it "Labotary"', () => {
    expect(find('chemical laboratory').map((m) => m.id)).toContain(249506);
    expect(find('urban medicine').map((m) => m.id)).toContain(249506);
  });

  it('tolerates a typo without matching a different word', () => {
    expect(find('apartment').some((m) => /department/i.test(m.title) && !/apartment/i.test(`${m.title} ${m.desc}`))).toBe(false);
  });

  it('needs every word, and short words exactly', () => {
    expect(find('corporate zzzz')).toEqual([]);
    expect(searchMatcher('  ')).toBeNull();
    expect(find('lab').every((m) => markerSearchText(m, cats.get(m.cat), joined[m.id]).text.includes('lab'))).toBe(true);
  });

  it('never matches on a link target', () => {
    const m = { title: 'Door', desc: '[Key](https://mapgenie.io/tarkov/maps/streets?locationIds=1)' };
    expect(searchMatcher('mapgenie')(markerSearchText(m))).toBe(false);
  });
});

describe('renamed quests on markers', () => {
  it('the tooltip shows the current quest name, with mapgenie\'s in brackets', () => {
    const m = streets.markers.find((x) => x.id === 316405);
    const model = tipModel({ ...m, questNow: joined[316405] }, cats.get(m.cat));
    expect(model.rows.find((r) => r.label === 'Quest').lines)
      .toEqual(["Corporate Perks (mapgenie: Developer's Secrets - Part 1)"]);
  });

  it('reads the quest name out of the markdown', () => {
    expect(markerQuestName('**Quest:** [Ambulances Again](https://x)  \n**Quest Giver:** Therapist')).toBe('Ambulances Again');
    expect(markerQuestName('no quest here')).toBeNull();
  });

  it('joins the Streets renames to the quests the game shows now', () => {
    const now = (id) => joined[id]?.quests.map((q) => q.quest);
    expect(now(316405)).toEqual(['Corporate Perks']);
    expect(now(314856)).toEqual(['Paramedic']);
    expect(now(498045)).toEqual(['District Patrol']);
    expect(now(249478)).toEqual(['Road Closed', 'Green Corridor']);
  });

  it('never guesses which part of a series a "Part 2" marker is', () => {
    expect(resolveQuest('Glory to CPSU - Part 2', 'streets-of-tarkov', quests, detail.quests || detail)).toBeNull();
  });

  it('does not take a quest that only MENTIONS the old name in its guide prose', () => {
    const qs = [{ id: 'a', name: 'Alpha', map: 'Woods' }];
    const det = { a: { guide: 'Finish Old Quest Name first, then go to the sawmill.' } };
    expect(resolveQuest('Old Quest Name', 'woods', qs, det)).toBeNull();
    det.a.guide = 'File:Old Quest Name Map.png|the spot';
    expect(resolveQuest('Old Quest Name', 'woods', qs, det)).toEqual([{ quest: 'Alpha', id: 'a', via: 'guide' }]);
  });
});
