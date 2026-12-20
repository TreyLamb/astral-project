import { describe, it, expect } from 'vitest';
import { resolveFlags, DEFAULT_FLAGS, FLAG_NAMES } from './quizDefaults';
import { questionErrors, bankErrors } from './questionFormat';
import { buildRun } from './buildRun';
import { updateMisses } from './quizStore';
import { richText } from './notation';
import { mulberry32 } from '../engine/rng';
import { BIOL1610 } from '../courses/biol1610/course';
import { BANK, QUIZZES } from '../courses/biol1610/quizzes';

const Ref = () => null;

describe('quiz defaults and flags', () => {
  it('the mode switch drives tap feedback, hints and the timer', () => {
    const p = resolveFlags({}, {}, 'practice');
    const e = resolveFlags({}, {}, 'exam');
    expect([p.tapFeedback, p.hints, p.timer]).toEqual([true, true, false]);
    expect([e.tapFeedback, e.hints, e.timer]).toEqual([false, false, true]);
  });

  it('reference sheet is on for every science course that has one, HELP ME for every college course in practice', () => {
    expect(resolveFlags({ science: true, Reference: Ref }).referenceSheet).toBe(true);
    expect(resolveFlags({ science: false, Reference: Ref }).referenceSheet).toBe(false);
    expect(resolveFlags({ college: true }, {}, 'practice').helpMe).toBe(true);
    expect(resolveFlags({ college: true }, {}, 'exam').helpMe).toBe(false);
    expect(resolveFlags({ college: false }, {}, 'practice').helpMe).toBe(false);
  });

  it('mistakes by topic is a default; Stuck and read aloud are off until a quiz turns them on', () => {
    const d = resolveFlags();
    expect(d.topicRanking).toBe(true);
    expect([d.stuckPractice, d.readAloud]).toEqual([false, false]);
    expect(resolveFlags({}, { flags: { stuckPractice: true } }).stuckPractice).toBe(true);
    expect(resolveFlags({ flags: { copy: false } }, {}).copy).toBe(false);
    expect(resolveFlags({ flags: { copy: false } }, { flags: { copy: true } }).copy).toBe(true);
  });

  it('a misspelt flag fails loudly instead of being ignored', () => {
    expect(() => resolveFlags({}, { id: 'x', flags: { hint: false } })).toThrow(/Unknown quiz flag "hint"/);
  });

  it('chapter weighting is not a runner flag', () => {
    expect(FLAG_NAMES.some((k) => /weight/i.test(k))).toBe(false);
    expect(Object.keys(DEFAULT_FLAGS)).toEqual(FLAG_NAMES);
  });
});

describe('question format', () => {
  const good = BANK[0];
  it('topic and source are required', () => {
    expect(questionErrors({ ...good, topic: '' })).toContain('no topic');
    expect(questionErrors({ ...good, source: { book: 'x' } }).some((e) => e.startsWith('source needs'))).toBe(true);
  });
  it('a hint may never state the answer', () => {
    const hints = [...good.hints.slice(0, 4), `It is ${good.choices[good.correctIndex]}.`];
    expect(questionErrors({ ...good, hints })).toContain('a hint states the answer');
  });
});

describe('Biology 1610 on the shared runner', () => {
  it('every question in the bank is well formed', () => {
    expect(bankErrors(BANK)).toEqual([]);
  });
  it('every quiz resolves its flags and has questions', () => {
    for (const q of QUIZZES) {
      expect(() => resolveFlags(BIOL1610, q, 'practice')).not.toThrow();
      expect(BANK.filter((x) => !q.chapters || q.chapters.includes(x.chapter)).length).toBeGreaterThan(0);
    }
  });
  it('gets the reference sheet and HELP ME', () => {
    const f = resolveFlags(BIOL1610, QUIZZES[0], 'practice');
    expect([f.referenceSheet, f.helpMe, f.topicRanking]).toEqual([true, true, true]);
  });
});

describe('building a run', () => {
  const bank = Array.from({ length: 30 }, (_, i) => ({ id: `q${i}`, chapter: 1 + (i % 3) }));
  it('keeps to the chosen chapters and never repeats a question', () => {
    const run = buildRun({ bank, count: 8, chapters: [2], rng: mulberry32(1) });
    expect(run.length).toBe(8);
    expect(run.every((q) => q.chapter === 2)).toBe(true);
    expect(new Set(run.map((q) => q.id)).size).toBe(8);
  });
  it('caps at the pool size', () => {
    expect(buildRun({ bank, count: 99, chapters: [1], rng: mulberry32(2) }).length).toBe(10);
  });
  it('brings back missed questions, up to the share', () => {
    const missIds = bank.filter((q) => q.chapter === 1).map((q) => q.id);
    const run = buildRun({ bank, count: 10, chapters: [1, 2, 3], missIds, missShare: 0.3, rng: mulberry32(3) });
    expect(run.filter((q) => missIds.includes(q.id)).length).toBeGreaterThanOrEqual(3);
  });
  it('an exam weight of 0 leaves a chapter out', () => {
    const run = buildRun({ bank, count: 20, chapters: [1, 2, 3], weights: { 1: 0, 2: 1, 3: 1 }, rng: mulberry32(4) });
    expect(run.filter((q) => q.chapter === 1).length).toBe(0);
  });
});

describe('miss pool', () => {
  const qs = [{ id: 'a' }];
  it('a miss stays until it is right on three separate days', () => {
    let pool = updateMisses({}, qs, [{ correct: false }], 3, '2027-01-01');
    pool = updateMisses(pool, qs, [{ correct: true }], 3, '2027-01-02');
    pool = updateMisses(pool, qs, [{ correct: true }], 3, '2027-01-02');
    pool = updateMisses(pool, qs, [{ correct: true }], 3, '2027-01-03');
    expect(pool.a.rightDays).toEqual(['2027-01-02', '2027-01-03']);
    pool = updateMisses(pool, qs, [{ correct: true }], 3, '2027-01-04');
    expect(pool.a).toBeUndefined();
  });
});

it('notation turns carets and underscores into super- and subscripts', () => {
  expect(richText('C_6H_12O_6 and 10^(-3)')).toBe('C₆H₁₂O₆ and 10⁻³');
});
