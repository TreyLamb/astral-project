import { describe, expect, it } from 'vitest';
import {
  findGrid, labelCrops, toGray, decodeWords, buildNameIndex, lookupLabel, cellLabel, dropOverlapped, toScanRows,
} from './eftStashRead';
import itemNames from './data/itemNames.json';

const index = buildNameIndex(itemNames.rows);

// A dark stash: a cell line every 63 px from (5, 30), light "text" in the top-right corner of the given cells.
function stash({ cols = 6, rows = 4, text = [] } = {}) {
  const width = 5 + cols * 63 + 10;
  const height = 30 + rows * 63 + 10;
  const data = new Uint8ClampedArray(width * height * 4);
  const put = (x, y, v) => { const p = (y * width + x) * 4; data[p] = data[p + 1] = data[p + 2] = v; data[p + 3] = 255; };
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) put(x, y, 60);
  for (let k = 0; k <= cols; k += 1) for (let y = 30; y <= 30 + rows * 63; y += 1) put(5 + k * 63, y, 20);
  for (let k = 0; k <= rows; k += 1) for (let x = 5; x <= 5 + cols * 63; x += 1) put(x, 30 + k * 63, 20);
  for (const [r, c] of text) {
    for (let y = 33; y < 42; y += 1) for (let x = 40; x < 60; x += 2) put(5 + c * 63 + x, 30 + r * 63 + y - 30, 200);
  }
  return { width, height, data };
}

describe('findGrid', () => {
  it('finds the 63 px cell and where the first line is', () => {
    const img = stash();
    const grid = findGrid(toGray(img), img.width, img.height);
    expect(grid.cell).toBeCloseTo(63, 0);
    expect(Math.abs(grid.ox - 5)).toBeLessThanOrEqual(1);
    expect(Math.abs(grid.oy - 30)).toBeLessThanOrEqual(1);
    expect([grid.cols, grid.rows]).toEqual([6, 4]);
  });

  it('gives null for a picture with no grid', () => {
    const img = { width: 200, height: 200, data: new Uint8ClampedArray(200 * 200 * 4).fill(80) };
    expect(findGrid(toGray(img), 200, 200)).toBeNull();
  });
});

describe('labelCrops', () => {
  it('only reads cells with text in their top-right corner and an outline round them', () => {
    const img = stash({ text: [[0, 1], [2, 4]] });
    const g = toGray(img);
    const crops = labelCrops(findGrid(g, img.width, img.height), g, img.width, img.height);
    expect(crops.map((c) => [c.r, c.c])).toEqual([[0, 1], [2, 4]]);
    expect(crops[1].label.width).toBeGreaterThan(crops[1].cell.width);   // the wide read covers the cells to the left
  });
});

describe('decodeWords', () => {
  it('turns the model output into words with where each ends', () => {
    const dict = ['', 'A', 'B', ' '];
    const steps = [1, 1, 0, 2, 3, 0, 0, 2, 2, 0];   // A A _ B space _ _ B B _
    const probs = new Float32Array(steps.length * 4);
    steps.forEach((k, t) => { probs[t * 4 + k] = 0.9; });
    const band = { x: 100, y: 0, width: 80, height: 16 };
    const words = decodeWords(probs, steps.length, 4, dict, band, 3, 240);   // 8 px of input per step = 8/3 px of picture
    expect(words.map((w) => w.text)).toEqual(['AB', 'B']);
    expect(words[1].right).toBeGreaterThan(words[0].right);
    expect(words[1].right).toBeLessThanOrEqual(100 + 80 + 3);
  });
});

describe('lookupLabel', () => {
  const names = (t) => lookupLabel(index, t)?.items.map((i) => i.name);
  it('reads exact names, look-alike letters and names the game cut short', () => {
    expect(lookupLabel(index, 'Salewa')).toMatchObject({ how: 'exact' });
    expect(names('Salewa')).toEqual(['Salewa first aid kit']);
    expect(lookupLabel(index, 'V0G-17')).toMatchObject({ how: 'folded' });
    expect(lookupLabel(index, 'Weapon repairkit')).toMatchObject({ how: 'exact' });
    expect(lookupLabel(index, 'Matehes')).toMatchObject({ how: 'folded' });
    expect(lookupLabel(index, 'Flash driv')).toMatchObject({ how: 'cut' });
  });
  it('keeps capitals apart where two items differ only by them', () => {
    expect(names('CAT')).not.toContain('Cat figurine');
  });
  it('reads nothing from numbers or a single letter', () => {
    expect(lookupLabel(index, '100')).toBeNull();
    expect(lookupLabel(index, 'o')).toBeNull();
  });
});

describe('cellLabel', () => {
  const cell = 63;
  const crop = { x: 5, width: 3 * cell, line: 5 + 3 * cell };
  const w = (text, right, conf = 0.95) => ({ text, conf, left: right - text.length * 7, right });
  it('joins a two-word name back from the word at the cell line', () => {
    expect(cellLabel([w('CPU', crop.line - 30), w('fan', crop.line - 3)], crop, cell, index).text).toBe('CPU fan');
  });
  it('joins a long name that runs over the cell line on its left', () => {
    const label = cellLabel([w('Weapon', crop.line - cell - 2), w('repair kit', crop.line - 3)], crop, cell, index);
    expect(label.text).toBe('Weapon repair kit');
  });
  it('does not let a stray letter take the next cell label', () => {
    const label = cellLabel([w('Flash driv', crop.line - cell - 3), w('o', crop.line - 3, 0.9)], crop, cell, index);
    expect(label.text).toBe('o');
    expect(label.lookup).toBeNull();
  });
  it('skips a word read with little confidence at the line', () => {
    expect(cellLabel([w('Salewa', crop.line - 3, 0.3)], crop, cell, index)).toBeNull();
  });
});

describe('dropOverlapped', () => {
  it('drops the first word of a long name read as its own cell', () => {
    const own = { r: 0, c: 3, line: 257, label: { text: 'Weapon', left: 210, lookup: null } };
    const long = { r: 0, c: 4, line: 320, label: { text: 'Weapon repair kit', left: 210, lookup: { how: 'exact', items: [] } } };
    expect(dropOverlapped([own, long], 63)).toEqual([long]);
  });
});

describe('toScanRows', () => {
  const label = (text, conf = 0.95) => ({ text, conf, lookup: lookupLabel(index, text) });
  it('counts one item per label and keeps a poor read apart from the clean ones', () => {
    const { rows } = toScanRows([label('Salewa'), label('Salewa'), label('Salewa', 0.5)]);
    expect(rows.map((r) => [r.count, r.sure, r.fir])).toEqual([[2, true, null], [1, false, null]]);
  });
  it('leaves a name several items print unsure, with what it could be', () => {
    const { rows } = toScanRows([label('Bandage')]);
    expect(rows[0].sure).toBe(false);
    expect(rows[0].maybe).toEqual(expect.arrayContaining(['Army bandage', 'Aseptic bandage']));
  });
  it('never makes a near-miss read or a cut name with doubt sure, and lists labels that name nothing', () => {
    const { rows, unread } = toScanRows([label('Nals'), label('Zzqx')]);
    expect(rows).toHaveLength(1);
    expect(rows[0].sure).toBe(false);
    expect(unread).toEqual(['Zzqx']);
  });
});
