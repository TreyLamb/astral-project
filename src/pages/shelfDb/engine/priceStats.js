// One product at one store, over time -> the SteamDB-style answers: lowest ever, how often it goes
// on sale and how deep, when the next sale is likely, and whether today's price is worth buying at.
//
// Observations are point samples ({ date: 'YYYY-MM-DD', price, regularPrice? }), already in one
// size or already converted to a unit price. The store's own regular price is trusted when given
// (Kroger's API returns regular AND promo); without it a sale is inferred from the price history.

export const MIN_SAMPLES = 5;
const SALE_VS_REGULAR = 0.98;
const SALE_VS_MEDIAN = 0.9;
const DAY = 86400000;

const dayNum = (iso) => Math.round(Date.parse(`${iso}T00:00:00Z`) / DAY);
const isoOf = (n) => new Date(n * DAY).toISOString().slice(0, 10);

function median(xs) {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

/** Same-day samples collapse to the last one; output is sorted oldest first. */
export function normalizeHistory(observations) {
  const byDay = new Map();
  for (const o of observations ?? []) {
    if (!o?.date || !(o.price >= 0)) continue;
    byDay.set(o.date, o);
  }
  return [...byDay.values()].sort((a, b) => a.date.localeCompare(b.date));
}

/** Contiguous runs of on-sale samples. A regular-price sample between two sale samples ends a run. */
export function saleEpisodes(history, baseline) {
  const episodes = [];
  let cur = null;
  for (const o of history) {
    const onSale = o.regularPrice > 0 ? o.price < o.regularPrice * SALE_VS_REGULAR : baseline != null && o.price <= baseline * SALE_VS_MEDIAN;
    if (onSale) {
      const ref = o.regularPrice > 0 ? o.regularPrice : baseline;
      if (!cur) cur = { start: o.date, end: o.date, low: o.price, depth: 0 };
      cur.end = o.date;
      cur.low = Math.min(cur.low, o.price);
      cur.depth = Math.max(cur.depth, 1 - o.price / ref);
    } else if (cur) {
      episodes.push(cur);
      cur = null;
    }
  }
  if (cur) episodes.push(cur);
  return episodes;
}

export function summarize(observations) {
  const history = normalizeHistory(observations);
  const n = history.length;
  if (!n) return { samples: 0, verdict: 'no-data' };

  const prices = history.map((o) => o.price);
  const current = history[n - 1];
  const lowIdx = prices.indexOf(Math.min(...prices));
  const highIdx = prices.indexOf(Math.max(...prices));
  const med = median(prices);
  const regular = median(history.filter((o) => o.regularPrice > 0).map((o) => o.regularPrice));
  const baseline = regular ?? med;
  const episodes = saleEpisodes(history, baseline);
  const starts = episodes.map((e) => dayNum(e.start));
  const gaps = starts.slice(1).map((d, i) => d - starts[i]);
  const gap = median(gaps);
  const spanDays = dayNum(current.date) - dayNum(history[0].date);
  const percentile = prices.filter((p) => p <= current.price).length / n;

  let verdict;
  if (n < MIN_SAMPLES) verdict = 'not-enough-data';
  else if (current.price <= prices[lowIdx] * 1.02) verdict = 'lowest';
  else if (percentile <= 0.25) verdict = 'good';
  else if (percentile >= 0.75) verdict = 'high';
  else verdict = 'typical';

  return {
    samples: n,
    firstDate: history[0].date,
    spanDays,
    current: current.price,
    currentDate: current.date,
    lowest: { price: prices[lowIdx], date: history[lowIdx].date },
    highest: { price: prices[highIdx], date: history[highIdx].date },
    median: med,
    regular: baseline,
    percentile,
    verdict,
    onSaleNow: episodes.length > 0 && episodes[episodes.length - 1].end === current.date,
    sales: {
      count: episodes.length,
      perYear: spanDays >= 60 ? (episodes.length * 365) / spanDays : null,
      typicalDepth: median(episodes.map((e) => e.depth)),
      typicalGapDays: gap,
      last: episodes[episodes.length - 1] ?? null,
      nextLikely: gap != null ? isoOf(starts[starts.length - 1] + gap) : null,
    },
  };
}

/**
 * How many to buy now so you are covered until the next likely sale, never more than will keep.
 * Every input is in the item's own units (bottles, jugs, dozens).
 */
export function stockUp({ usePerWeek, daysToNextSale, shelfLifeDays = Infinity, onHand = 0 }) {
  if (!(usePerWeek > 0) || !(daysToNextSale > 0)) return 0;
  const days = Math.min(daysToNextSale, shelfLifeDays);
  return Math.max(0, Math.ceil((usePerWeek / 7) * days - onHand));
}
