import { describe, it, expect } from 'vitest';
import { resolveFlags, DEFAULT_FLAGS, FLAG_NAMES } from './quizDefaults';
import { questionErrors, bankErrors } from './questionFormat';
import { buildRun } from './buildRun';
import { updateMisses } from './quizStore';
import { richText } from './notation';
import { mulberry32 } from '../engine/rng';
import { BIOL1610 } from '../courses/biol1610/course';
import { BANK, QUIZZES, NOT_COVERED } from '../courses/biol1610/quizzes';
import { CH12_LEFT_OUT } from '../courses/biol1610/bank/ch12';
import { CH13_LEFT_OUT } from '../courses/biol1610/bank/ch13';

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
  it('a written question needs a model answer and no choices', () => {
    const w = BANK.find((q) => q.format === 'written');
    expect(questionErrors(w)).toEqual([]);
    expect(questionErrors({ ...w, answer: '' })).toContain('written question needs a model answer');
    expect(questionErrors({ ...w, choices: ['a', 'b'] })).toContain('written question has no choices');
    expect(questionErrors({ ...good, format: 'essay' })).toContain('unknown format "essay"');
  });
});

describe('Biology 1610 on the shared runner', () => {
  it('every question in the bank is well formed', () => {
    expect(bankErrors(BANK)).toEqual([]);
  });
  it('built chapters hold every Visual Connection, Review and Critical Thinking question of Biology 2e', () => {
    // Numbers as printed on openstax.org (2026-12-22): [visual connection count, review first-last, critical thinking first-last].
    const BOOK = {
      1: [3, 4, 15, 16, 23], 2: [3, 4, 13, 14, 19], 3: [3, 4, 20, 21, 35], 4: [3, 4, 24, 25, 43], 5: [3, 4, 20, 21, 34],
      6: [3, 4, 15, 16, 24], 7: [3, 4, 17, 18, 27], 8: [3, 4, 20, 21, 33], 9: [4, 5, 22, 23, 36], 10: [2, 3, 27, 28, 45],
      11: [1, 2, 18, 19, 29], 12: [4, 5, 21, 22, 34], 13: [3, 4, 13, 14, 15], 14: [3, 4, 20, 21, 37], 15: [3, 4, 18, 19, 29],
      16: [3, 4, 22, 23, 40], 17: [3, 4, 21, 22, 31], 19: [3, 4, 15, 16, 23],
    };
    const leftOut = [...CH12_LEFT_OUT, ...CH13_LEFT_OUT];
    for (const [ch, [vc, r1, r2, c1, c2]] of Object.entries(BOOK)) {
      const ids = new Set(BANK.filter((q) => q.chapter === Number(ch)).map((q) => q.id));
      const want = [
        ...Array.from({ length: vc }, (_, i) => `vc${i + 1}`),
        ...Array.from({ length: r2 - r1 + 1 }, (_, i) => `rq${r1 + i}`),
        ...Array.from({ length: c2 - c1 + 1 }, (_, i) => `ct${c1 + i}`),
      ].map((k) => `bio2e-${ch}-${k}`).filter((id) => !leftOut.includes(id));
      expect(want.filter((id) => !ids.has(id))).toEqual([]);
      expect(ids.size).toBe(want.length);
    }
  });
  it('every exam and final draws its full count, a fifth of it written, from its own chapters', () => {
    for (const exam of QUIZZES.filter((q) => !q.id.startsWith('ch'))) {
      const run = buildRun({ bank: BANK, count: exam.count, chapters: exam.chapters, weights: exam.weights ?? null, writtenShare: exam.writtenShare, rng: mulberry32(5) });
      expect(run.length).toBe(exam.count);
      expect(new Set(run.map((q) => q.id)).size).toBe(exam.count);
      expect(run.filter((q) => q.format === 'written').length).toBe(exam.count / 5);
      expect(run.every((q) => exam.chapters.includes(q.chapter))).toBe(true);
    }
  });
  it('a cumulative exam draws its new chapters more often than their share of the bank', () => {
    const exam = QUIZZES.find((q) => q.id === 'exam3-cumulative');
    const pool = BANK.filter((q) => exam.chapters.includes(q.chapter));
    const isNew = (q) => [6, 7, 8].includes(q.chapter);
    let drawn = 0;
    for (let seed = 1; seed <= 20; seed++) {
      drawn += buildRun({ bank: BANK, count: 50, chapters: exam.chapters, weights: exam.weights, writtenShare: exam.writtenShare, rng: mulberry32(seed) }).filter(isNew).length;
    }
    expect(drawn / (20 * 50)).toBeGreaterThan(pool.filter(isNew).length / pool.length);
  });
  it('chapters on no exam keep their quizzes, labelled, and are drawn into no exam', () => {
    for (const ch of NOT_COVERED) expect(QUIZZES.find((q) => q.id === `ch${ch}`).title).toMatch(/not covered yet/);
    for (const q of QUIZZES.filter((x) => !x.id.startsWith('ch'))) expect(q.chapters.some((c) => NOT_COVERED.includes(c))).toBe(false);
  });
  it('every quiz and exam can fill a run without repeats', () => {
    for (const q of QUIZZES) expect(BANK.filter((x) => q.chapters.includes(x.chapter)).length).toBeGreaterThanOrEqual(q.count);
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
