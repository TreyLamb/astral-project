import { describe, it, expect } from 'vitest';
import fs from 'node:fs';

import { objectiveMaps, questWhere } from './eftQuestMaps';

const read = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const questMaps = read('../data/questMaps.json').quests;
const maps = read('./data/mapConfig.json').maps;

describe('which maps a quest happens on, and every spot it has (Trey, 2026-11-29)', () => {
  it('reads every map its objectives name, not only the infobox map', () => {
    expect(objectiveMaps([
      { text: 'Locate and obtain the chemical container on Ground Zero' },
      { text: 'Stash the container by the police station on Streets of Tarkov' },
    ])).toEqual({
      'Ground Zero': ['Locate and obtain the chemical container on Ground Zero'],
      'Streets of Tarkov': ['Stash the container by the police station on Streets of Tarkov'],
    });
  });

  it('does not read a key or a place named after a map as the map', () => {
    expect(objectiveMaps(['Obtain the Abandoned factory marked key', 'Find the Customs office key'])).toEqual({});
    expect(Object.keys(objectiveMaps(['Eliminate 5 Scavs in the Factory']))).toEqual(['Factory']);
  });

  it('Needle in a Haystack accounts for all six spots on four maps, from whichever map you are on', () => {
    const q = { id: 'needle-in-a-haystack', map: 'Ground Zero' };
    const fromGz = questWhere(q, questMaps[q.id], 'ground-zero', maps);
    expect(fromGz.onThisMap).toBe(true);
    expect(fromGz.elsewhere.every((o) => !o.outdated)).toBe(true);
    const others = Object.fromEntries(fromGz.elsewhere.map((o) => [o.key, o.spots]));
    expect(others).toEqual({ interchange: 2, 'streets-of-tarkov': 1, shoreline: 2 });
    expect(questMaps[q.id].spots['ground-zero']).toBe(1);
    const fromStreets = questWhere(q, questMaps[q.id], 'streets-of-tarkov', maps);
    expect(fromStreets.elsewhere.map((o) => o.key).sort()).toEqual(['ground-zero', 'interchange', 'shoreline']);
  });

  it('on Streets, The Tarkov Butcher says what it needs there and points to its Ground Zero spot', () => {
    const butcher = { id: 'the-tarkov-butcher', map: 'Ground Zero' };
    const streets = questWhere(butcher, questMaps['the-tarkov-butcher'], 'streets-of-tarkov', maps);
    expect(streets.onThisMap).toBe(true);
    expect(streets.here).toEqual(['Stash the container by the police station on Streets of Tarkov']);
    expect(streets.elsewhere).toEqual([
      expect.objectContaining({ key: 'ground-zero', name: 'Ground Zero', spots: 1, outdated: false }),
      // mapgenie's stash marker is still on Shoreline; the game and wiki moved it to Streets.
      expect.objectContaining({ key: 'shoreline', spots: 1, outdated: true }),
    ]);
  });

  it('every quest with spots on several maps lists each of them from every one of those maps', () => {
    for (const [id, row] of Object.entries(questMaps)) {
      const keys = Object.keys(row.spots);
      for (const k of keys) {
        const w = questWhere({ id }, row, k, maps);
        const listed = new Set(w.elsewhere.filter((o) => o.spots).map((o) => o.key));
        for (const other of keys) if (other !== k) expect(listed.has(other), `${id} from ${k} misses ${other}`).toBe(true);
      }
    }
  });

  it('a quest with nothing in questMaps falls back to its index map', () => {
    expect(questWhere({ map: 'Woods' }, undefined, 'customs', maps)).toEqual(
      { here: [], onThisMap: false, elsewhere: [{ key: 'woods', name: 'Woods', spots: 0, objectives: [], outdated: false }] },
    );
  });
});
