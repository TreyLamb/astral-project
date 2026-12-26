// Reads stash screenshots in the browser for the Sell page (Trey, 2026-12-25: "the sell page also needs a method to
// just opload screenshots en-mass the same as the quest page"). Same idea as the PC bag scanner
// (trey-ops/eft/eftscan/labels.py): an item is found by the short name the game prints in its top-right corner, read
// by the same text model the scanner uses (PaddleOCR PP-OCRv4, run by stashOcr.js). This file is the pure part:
// finding the cell grid, cutting the label strips, turning the model's output into labels, and labels into scan rows.
// Same rule as the scanner: anything not sure stays unsure, and the Sell page never sells an unsure row.

export const REC_HEIGHT = 48;         // the recognition model reads lines 48 px high
const LABEL_BAND = 0.25;              // the printed name sits in the top quarter of a cell
const SURE_CONF = 0.7;                // a read under this is never sure
const MIN_PREFIX = 5;                 // the game cuts long names to the cell ("Flash driv"); a cut read needs this many letters

export function toGray({ width, height, data }) {
  const g = new Float32Array(width * height);
  for (let i = 0, p = 0; i < g.length; i += 1, p += 4) g[i] = (data[p] + data[p + 1] + data[p + 2]) / 3;
  return g;
}

// A thin dark line is drawn on every cell boundary: a pixel darker than the pixels 2 px either side of it.
function lineProfiles(g, w, h) {
  const col = new Float32Array(w);
  const row = new Float32Array(h);
  for (let y = 2; y < h - 2; y += 1) {
    for (let x = 2; x < w - 2; x += 1) {
      const v = g[y * w + x];
      if ((g[y * w + x - 2] + g[y * w + x + 2]) / 2 - v > 5) col[x] += 1;
      if ((g[(y - 2) * w + x] + g[(y + 2) * w + x]) / 2 - v > 5) row[y] += 1;
    }
  }
  for (let x = 0; x < w; x += 1) col[x] /= h;
  for (let y = 0; y < h; y += 1) row[y] /= w;
  return { col, row };
}

// How much line a comb of teeth `cell` apart lands on, less what it would land on by chance (`base` per tooth), so
// a comb twice the real size (every other line) and one half the size (a tooth between every pair) both score lower.
function combScore(prof, cell, off, base) {
  let s = 0;
  let n = 0;
  for (let p = off; p < prof.length - 1; p += cell) {
    const i = Math.round(p);
    s += Math.max(prof[i], prof[i - 1] || 0, prof[i + 1] || 0) - base;
    n += 1;
  }
  return n >= 2 ? s : 0;
}

function bestOffset(prof, cell, base) {
  let best = { off: 0, score: 0 };
  for (let off = 0; off < cell; off += 0.5) {
    const score = combScore(prof, cell, off, base);
    if (score > best.score) best = { off, score };
  }
  return best;
}

/**
 * The cell grid of a stash screenshot: cell size in px (63 at 1080p), the first line on each axis, and how many whole
 * cells fit. Every size from 40 to 130 px is tried.
 */
export function findGrid(g, w, h) {
  const { col, row } = lineProfiles(g, w, h);
  // Chance level: what a tooth 1 px either side would catch anywhere (the max of three neighbours).
  const chance = (prof) => {
    let s = 0;
    for (let i = 1; i < prof.length - 1; i += 1) s += Math.max(prof[i - 1], prof[i], prof[i + 1]);
    return s / Math.max(1, prof.length - 2);
  };
  const bx = chance(col);
  const by = chance(row);
  let pick = null;
  for (let cell = 40; cell <= 130; cell += 0.25) {
    const x = bestOffset(col, cell, bx);
    const y = bestOffset(row, cell, by);
    const score = x.score + y.score;
    if (!pick || score > pick.score) pick = { cell, ox: x.off, oy: y.off, score };
  }
  if (!(pick?.score > 0.2)) return null;
  const cols = Math.floor((w - pick.ox - 1) / pick.cell);
  const rows = Math.floor((h - pick.oy - 1) / pick.cell);
  if (cols < 1 || rows < 1) return null;
  return { cell: pick.cell, ox: pick.ox, oy: pick.oy, cols, rows };
}

// Light text pixels in the right part of a cell's label strip: a cell with none has no label (an empty slot, or the
// lower part of a tall item), so the model is not run on it.
function hasText(g, w, x0, y0, x1, y1) {
  let n = 0;
  for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) if (g[y * w + x] > 120) n += 1;
  return n >= 4;
}

// Share of a cell edge that is drawn as a thin dark line (either polarity: a light outline round a highlighted item
// counts too). A label cell is an item's top-right cell, so its top and right edges are the item's outline.
function edge(g, w, h, x0, y0, x1, y1) {
  let on = 0;
  let n = 0;
  const vertical = x0 === x1;
  for (let t = vertical ? y0 : x0; t <= (vertical ? y1 : x1); t += 1) {
    let hit = false;
    for (let d = -1; d <= 1 && !hit; d += 1) {
      const x = vertical ? x0 + d : t;
      const y = vertical ? t : y0 + d;
      if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) continue;
      const v = g[y * w + x];
      const a = vertical ? g[y * w + x - 2] : g[(y - 2) * w + x];
      const b = vertical ? g[y * w + x + 2] : g[(y + 2) * w + x];
      if (Math.abs((a + b) / 2 - v) > 5) hit = true;
    }
    on += hit ? 1 : 0;
    n += 1;
  }
  return n ? on / n : 0;
}

/**
 * The strips to read: for every cell that shows text in its top-right corner, the label strip of the cell alone, and
 * of the cell and the two to its left (a long name runs over neighbouring cells).
 */
export function labelCrops(grid, g, w, h = g.length / w) {
  const out = [];
  const { cell, ox, oy, cols, rows } = grid;
  const lh = Math.max(8, Math.round(cell * LABEL_BAND));
  for (let r = 0; r < rows; r += 1) {
    const top = Math.round(oy + r * cell) + 1;
    for (let c = 0; c < cols; c += 1) {
      const right = Math.round(ox + (c + 1) * cell) - 1;
      if (!hasText(g, w, Math.round(right - cell * 0.45), top, right, top + lh)) continue;
      // Text outside the inventory (menus, headings, the character screen) has no cell outline round it.
      const lineX = Math.round(ox + (c + 1) * cell);
      const lineY = top - 1;
      if (edge(g, w, h, lineX, lineY + 2, lineX, Math.round(lineY + cell) - 2) < 0.5
        || edge(g, w, h, Math.round(lineX - cell) + 2, lineY, lineX - 2, lineY) < 0.5) continue;
      const left = Math.round(ox + Math.max(0, c - 2) * cell) + 1;
      // A little past the cell line on the right: the model drops text that touches the edge of what it reads.
      const pad = Math.round(cell * 0.12);
      out.push({
        r, c,
        label: { x: left, y: top, width: right - left + pad, height: lh + 3, line: right },
        cell: { x: Math.round(right - cell) + 2, y: top, width: Math.round(cell) - 3 + pad, height: lh + 3, line: right },
      });
    }
  }
  return out;
}

/**
 * A strip of the picture as the recognition model's input: scaled to 48 px high, BGR, (v/255 - 0.5) / 0.5, CHW.
 * @returns {{data: Float32Array, width: number, height: number, scale: number}}
 */
export function bandTensor(img, band) {
  const scale = REC_HEIGHT / band.height;
  const W = Math.max(8, Math.round(band.width * scale));
  const H = REC_HEIGHT;
  const out = new Float32Array(3 * W * H);
  const { width: iw, height: ih, data } = img;
  for (let y = 0; y < H; y += 1) {
    const sy = Math.min(ih - 1, Math.max(0, band.y + (y + 0.5) / scale - 0.5));
    const y0 = Math.floor(sy);
    const y1 = Math.min(ih - 1, y0 + 1);
    const fy = sy - y0;
    for (let x = 0; x < W; x += 1) {
      const sx = Math.min(iw - 1, Math.max(0, band.x + (x + 0.5) / scale - 0.5));
      const x0 = Math.floor(sx);
      const x1 = Math.min(iw - 1, x0 + 1);
      const fx = sx - x0;
      for (let c = 0; c < 3; c += 1) {
        const a = data[(y0 * iw + x0) * 4 + c];
        const b = data[(y0 * iw + x1) * 4 + c];
        const d = data[(y1 * iw + x0) * 4 + c];
        const e = data[(y1 * iw + x1) * 4 + c];
        const v = (a * (1 - fx) + b * fx) * (1 - fy) + (d * (1 - fx) + e * fx) * fy;
        out[(2 - c) * W * H + y * W + x] = (v / 255 - 0.5) / 0.5;
      }
    }
  }
  return { data: out, width: W, height: H, scale };
}

/**
 * The model's output (CTC, [1, T, classes]) as words, each with where it ends on the screenshot.
 * @param probs   Float32Array, T * classes
 * @param dict    class index -> character (index 0 is the CTC blank)
 * @returns {{text, conf, left, right}[]}
 */
export function decodeWords(probs, T, classes, dict, band, scale, inputWidth) {
  const step = inputWidth / T / scale;
  const chars = [];
  let prev = 0;
  for (let t = 0; t < T; t += 1) {
    let best = 0;
    let p = -Infinity;
    for (let k = 0; k < classes; k += 1) {
      const v = probs[t * classes + k];
      if (v > p) { p = v; best = k; }
    }
    if (best !== 0 && best !== prev) chars.push({ ch: dict[best] ?? '', p, x: band.x + (t + 0.5) * step });
    else if (best !== 0 && chars.length) chars[chars.length - 1].x2 = band.x + (t + 0.5) * step;
    prev = best;
  }
  const words = [];
  let cur = null;
  const flush = () => {
    if (cur && cur.text.trim()) words.push({ text: cur.text.trim(), conf: cur.sum / cur.n, left: cur.left - step, right: cur.right + step });
    cur = null;
  };
  for (const c of chars) {
    const end = c.x2 ?? c.x;
    if (c.ch === ' ' || (cur && c.x - cur.right > 4 * step)) {
      flush();
      if (c.ch === ' ') continue;
    }
    if (!cur) cur = { text: '', sum: 0, n: 0, left: c.x, right: end };
    cur.text += c.ch;
    cur.sum += c.p;
    cur.n += 1;
    cur.right = end;
  }
  flush();
  return words;
}

// Cyrillic letters that look like Latin ones, and accents dropped, as the scanner's labels.norm does.
const LOOKALIKE = { а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', у: 'y', х: 'x', к: 'k', м: 'm', т: 't', в: 'b', н: 'h' };
export const norm = (s) => String(s || '').normalize('NFKD').toLowerCase()
  .replace(/[а-я]/g, (ch) => LOOKALIKE[ch] || ch).replace(/[^a-z0-9]/g, '');
// Letters the text model mixes up made the same (labels.fold): i/l/1 -> l, 0 -> o, rn -> m, e -> c.
export const fold = (k) => k.replace(/rn/g, 'm').replace(/[i1]/g, 'l').replace(/0/g, 'o').replace(/e/g, 'c');

// Strength of a read, as the scanner's NameIndex.lookup scores it. Only the first three can be sure.
export const HOW = { exact: 1, folded: 0.95, cut: 0.9, tagged: 0.88, slip: 0.85 };
const SURE_HOW = new Set(['exact', 'folded', 'cut']);

/**
 * Short name (and full name) -> items, for exact, look-alike, cut-short and near-miss lookups.
 * @param rows  itemNames.json rows: [id, name, shortName?]
 */
export function buildNameIndex(rows) {
  const exact = new Map();
  const add = (map, k, it) => { if (!map.has(k)) map.set(k, []); if (!map.get(k).includes(it)) map.get(k).push(it); };
  for (const [id, name, shortName] of rows) {
    const short = shortName || name;   // a row without a short name prints its full name
    if (!short || String(name).startsWith('!!!')) continue;
    const it = { id, name, short };
    for (const k of new Set([norm(short), norm(name)])) if (k) add(exact, k, it);
  }
  const folded = new Map();
  for (const [k, items] of exact) for (const it of items) add(folded, fold(k), it);
  return { exact, folded, keys: [...exact.keys()] };
}

function lcsRatio(a, b) {
  const dp = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i += 1) {
    let diag = 0;
    for (let j = 1; j <= b.length; j += 1) {
      const up = dp[j];
      dp[j] = a[i - 1] === b[j - 1] ? diag + 1 : Math.max(dp[j], dp[j - 1]);
      diag = up;
    }
  }
  return (2 * dp[b.length]) / (a.length + b.length);
}

/**
 * The items a label could be, and how it was matched (see HOW).
 * @returns {{how: string, items: {id, name, short}[]} | null}
 */
export function lookupLabel(index, text) {
  const t = norm(text);
  if (t.length < 2 || /^\d+$/.test(t)) return null;
  const exact = index.exact.get(t);
  if (exact) {
    // Two items can differ only by capitals (CAT tourniquet, Cat figurine); the game prints its own capitals.
    const letters = String(text).replace(/[^A-Za-z0-9]/g, '');
    const same = exact.filter((it) => it.short.replace(/[^A-Za-z0-9]/g, '') === letters);
    return { how: 'exact', items: same.length ? same : exact };
  }
  const folded = index.folded.get(fold(t));
  if (folded) return { how: 'folded', items: folded };
  const collect = (test) => {
    const items = [];
    for (const k of index.keys) if (test(k)) for (const it of index.exact.get(k)) if (!items.includes(it)) items.push(it);
    return items;
  };
  // The game cuts a long name to fit the tile ("Flash driv"); a cut read keeps at least 80% of the name.
  if (t.length >= MIN_PREFIX) {
    const items = collect((k) => k.length > t.length && k.startsWith(t) && t.length >= 0.8 * k.length);
    if (items.length) return { how: 'cut', items };
  }
  // A slot's number tag covers the start of the name: "CALOK-B" reads "ALOK-B".
  if (t.length >= 4) {
    const items = collect((k) => k.length > t.length && k.endsWith(t) && k.length - t.length <= 3);
    if (items.length) return { how: 'tagged', items };
  }
  // An OCR slip: a letter wrong, dropped or doubled.
  if (t.length >= 4) {
    const items = collect((k) => Math.abs(k.length - t.length) <= 2 && k[0] === t[0] && lcsRatio(t, k) >= 0.84);
    if (items.length) return { how: 'slip', items };
  }
  return null;
}

// Labels are right-aligned to the item's top-right corner, so a label's last word ends just inside a cell line.
const endsNear = (right, line, cell) => right > line - cell * 0.2 && right < line + cell * 0.12;

/**
 * The label printed in one cell's top-right corner, from the words read across that cell and the two to its left.
 * Words join backwards from the one that ends at the cell's line ("CPU" + "fan", "Weapon" + "repair kit" over two
 * cells) while the joined text is a name; the strongest match wins. `left` is where the label starts, so a word it
 * took from a cell to the left is not also read as that cell's own label (dropOverlapped).
 * @returns {{text, conf, lookup, left} | null}
 */
export function cellLabel(words, crop, cell, index) {
  const { line } = crop;
  const at = words.findLastIndex((w) => endsNear(w.right, line, cell) && w.conf >= 0.5);
  if (at < 0) return null;
  let best = { text: words[at].text, conf: words[at].conf, lookup: lookupLabel(index, words[at].text), left: words[at].left };
  let crossed = false;
  for (let i = at - 1; i >= 0; i -= 1) {
    if (words[i].right < line - 3 * cell) break;
    // A word that ends at an earlier cell line is most likely that cell's own label: only an exact name may take it.
    crossed = crossed || [1, 2].some((k) => endsNear(words[i].right, line - k * cell, cell));
    const run = words.slice(i, at + 1);
    const text = run.map((x) => x.text).join(' ');
    const lookup = lookupLabel(index, text);
    if (!lookup || (crossed && !['exact', 'folded'].includes(lookup.how))) continue;
    if (!best.lookup || HOW[lookup.how] >= HOW[best.lookup.how]) {
      best = { text, conf: Math.min(...run.map((x) => x.conf)), lookup, left: words[i].left };
    }
  }
  return best;
}

/**
 * One screenshot's cell labels with the ones another label swallowed taken out: "Weapon" read in its own cell is the
 * start of "Weapon repair kit" in the next cell, not an item of its own.
 * @param cells  [{r, c, line, label}] — `line` is the x of the cell's right line
 */
export function dropOverlapped(cells, cell) {
  return cells.filter((a) => !cells.some((b) => b !== a && b.r === a.r && b.c > a.c && b.c - a.c <= 2
    && b.label.lookup && b.label.left < a.line - cell * 0.1));
}

/**
 * Labels from every screenshot -> the Sell page's scan rows ({itemId, count, fir, sure}), plus the labels that name
 * no item. One label is one item, as on the scanner (only money stacks are counted there, and the Sell page skips
 * money). Found in raid is not read here, so it is unknown (null). A row is sure only when the name was read cleanly
 * and names one item. A name several items print ("Bandage" is the Army and the Aseptic bandage, "FMJ" a dozen
 * calibres) stays unsure, with the items it could be in `maybe`: the scanner tells those apart by the picture. Where
 * only one of them is on the market, that one is listed (as the scanner breaks a tie), still unsure.
 * @param labels  [{text, conf, lookup}]
 * @param known   (id) => true for an item on the market
 * @returns {{rows: {itemId, count, fir, sure, maybe?: string[]}[], unread: string[]}}
 */
export function toScanRows(labels, known = () => true) {
  const groups = new Map();
  const unread = [];
  for (const label of labels) {
    let items = label.lookup?.items || [];
    if (!items.length) { unread.push(label.text); continue; }
    const shared = items.length > 1;
    if (shared && items.some((it) => known(it.id))) items = items.filter((it) => known(it.id));
    const one = items.length === 1 && !shared;
    const sure = one && SURE_HOW.has(label.lookup.how) && label.conf >= SURE_CONF;
    // Sure and unsure copies of one item are separate rows: one poor read does not make the other copies unsure.
    const key = `${sure ? '' : '?'}${items.map((it) => it.id).sort().join(',')}`;
    const g = groups.get(key) || { itemId: items[0].id, count: 0, fir: null, sure };
    if (items.length > 1) g.maybe = [...new Set(items.map((it) => it.name))];
    g.count += 1;
    groups.set(key, g);
  }
  return { rows: [...groups.values()], unread };
}

const isClean = (l) => !!l?.lookup && SURE_HOW.has(l.lookup.how) && l.conf >= SURE_CONF;
const better = (a, b) => !!a && (!b || (!!a.lookup && (!b.lookup || HOW[a.lookup.how] > HOW[b.lookup.how]
  || (HOW[a.lookup.how] === HOW[b.lookup.how] && a.conf > b.conf))));

/**
 * Every item label in one screenshot.
 * @param img        {width, height, data} RGBA, as canvas getImageData gives it
 * @param recognize  async (tensor from bandTensor) => {data, T, classes}: the text model's output for that strip
 * @param dict       class index -> character
 * @returns {Promise<{grid, labels: {r, c, text, conf, lookup}[]} | null>}  null when no inventory grid was found
 */
export async function readShot(img, recognize, dict, index) {
  const g = toGray(img);
  const grid = findGrid(g, img.width, img.height);
  if (!grid) return null;
  const read = async (crop) => {
    const t = bandTensor(img, crop);
    const out = await recognize(t);
    const words = decodeWords(out.data, out.T, out.classes, dict, crop, t.scale, t.width);
    return cellLabel(words, crop, grid.cell, index);
  };
  const cells = [];
  for (const crop of labelCrops(grid, g, img.width, img.height)) {
    // Most names fit their cell, so the cell alone is read first; the wider strip as well when that read is not a clean
    // name or its text runs into the cell's left edge (a long name that started in the cell to the left).
    let label = await read(crop.cell);
    if (!isClean(label) || label.left < crop.cell.x + grid.cell * 0.08) {
      const wide = await read(crop.label);
      if (better(wide, label)) label = wide;
    }
    if (label) cells.push({ r: crop.r, c: crop.c, line: crop.label.line, label });
  }
  return { grid, labels: dropOverlapped(cells, grid.cell).map(({ r, c, label }) => ({ r, c, ...label })) };
}
