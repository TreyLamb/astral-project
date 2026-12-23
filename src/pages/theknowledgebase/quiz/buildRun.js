import { shuffle, weightedSampleWithoutReplacement } from '../engine/rng';

// Draws one run from a bank. `weights` ({ chapter: weight }) belongs to an exam's definition, not to the
// runner (Trey, 2026-12-20: chapter weighting "needs to be decided when the exam is created"). So does
// `writtenShare`: the share of the run that is written questions (null = whatever the draw gives). Up to
// `missShare` of the run is questions missed before, so they come back.
export function buildRun({ bank, count, chapters, weights = null, writtenShare = null, missIds = [], missShare = 0, rng }) {
  const pool = chapters?.length ? bank.filter((q) => chapters.includes(q.chapter)) : bank;
  if (writtenShare != null) {
    const written = pool.filter((q) => q.format === 'written');
    const choice = pool.filter((q) => q.format !== 'written');
    const n = Math.min(count, pool.length);
    const w = Math.min(written.length, Math.round(n * writtenShare), n);
    const c = Math.min(choice.length, n - w);
    const part = (b, k) => buildRun({ bank: b, count: k, weights, missIds, missShare, rng });
    return shuffle([...part(written, n - c), ...part(choice, c)], rng);
  }
  const n = Math.min(count, pool.length);
  const missSet = new Set(missIds);
  const missed = shuffle(pool.filter((q) => missSet.has(q.id)), rng).slice(0, Math.floor(n * missShare));
  const taken = new Set(missed.map((q) => q.id));
  const rest = weightedSampleWithoutReplacement(
    pool.filter((q) => !taken.has(q.id)),
    (q) => (weights ? weights[q.chapter] ?? 0 : 1),
    n - missed.length,
    rng,
  );
  return shuffle([...missed, ...rest], rng);
}

export function chaptersIn(bank) {
  return [...new Set(bank.map((q) => q.chapter))].sort((a, b) => a - b);
}
