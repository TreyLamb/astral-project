// ACS final bank: every real item matches the guide's key, every generator stays well-formed, every
// topic can deal 20 distinct questions, and every question has a 5+ step hint ladder.
import { describe, it, expect } from 'vitest';
import { mulberry32 } from '../../../engine/rng.js';
import { makeHelpers } from '../engine/generator.js';
import { norm } from '../practiceExam/index.js';
import { chemHints } from '../engine/hints.js';
import { TOPICS, realQuestion, topicQuestions, buildAcsFinal, buildAcsFinalPaired, buildTopicSet, acsStyleOf } from './index.js';

// NaN only as a bare token: NaNO₃ and NaN₃ are real formulas.
const BAD = /NaN(?![A-Za-z₀-₉])|undefined|Infinity|\[object|\$\{/;
const SAMPLES = Number(process.env.ACS_SAMPLES ?? 400);

describe('ACS final bank', () => {
  it('topic ids are unique and every topic has items and styles', () => {
    expect(new Set(TOPICS.map((t) => t.id)).size).toBe(TOPICS.length);
    for (const t of TOPICS) {
      expect(t.items.length, t.id).toBeGreaterThan(0);
      expect(t.styles.length, t.id).toBeGreaterThan(0);
      expect(new Set(t.styles.map((s) => s.id)).size, t.id).toBe(t.styles.length);
      expect(t.sections.length, t.id).toBeGreaterThan(0);
    }
  });

  for (const topic of TOPICS) {
    describe(topic.id, () => {
      for (const item of topic.items) {
        it(`${item.ref}: real item is well-formed and its generator reproduces the guide's key`, () => {
          expect(item.choices).toHaveLength(4);
          const idx = 'ABCD'.indexOf(item.answer);
          expect(idx).toBeGreaterThanOrEqual(0);
          const q = realQuestion(topic, item);
          expect(BAD.test(`${q.stem} ${q.choices.join(' ')} ${q.explanation}`)).toBe(false);
          if (item.p) {
            const style = topic.styles.find((s) => s.id === item.style);
            const g = style.gen(makeHelpers(mulberry32(1), 1), item.p);
            expect(norm(g.right), `${item.ref}: generator says ${g.right}, guide says ${item.choices[idx]}`).toBe(norm(item.choices[idx]));
          }
          if (item.calc) {
            const got = item.calc();
            if (typeof got === 'string') expect(norm(got), `${item.ref}: recomputed ${got}`).toBe(norm(item.choices[idx]));
            else {
              const near = (c) => Math.abs(got - parseFloat(c.replace('−', '-'))) <= 0.006 * Math.abs(got);
              expect(near(item.choices[idx]), `${item.ref}: recomputed ${got}, guide key ${item.choices[idx]}`).toBe(true);
              item.choices.forEach((c, i) => { if (i !== idx) expect(near(c), `${item.ref}: recomputed ${got} also fits ${c}`).toBe(false); });
            }
          }
        });
      }

      for (const style of topic.styles) {
        it(`${style.id}: siblings stay well-formed over ${SAMPLES} draws`, () => {
          const stems = new Set();
          let made = 0;
          for (let seed = 1; seed <= SAMPLES; seed++) {
            const h = makeHelpers(mulberry32(seed * 977), seed);
            const g = style.gen(h, null);
            if (!g) continue;
            made++;
            const c = h.choices(g.right, g.wrong);
            expect(c.choices.length, `${style.id} seed ${seed}: ${g.stem} -> ${c.choices.join(' | ')}`).toBeGreaterThanOrEqual(4);
            expect(BAD.test(`${g.stem} | ${c.choices.join(' | ')} | ${g.explanation}`), `${style.id} seed ${seed}: ${g.stem} ${c.choices} ${g.explanation}`).toBe(false);
            stems.add(`${g.stem}|${g.right}`);
          }
          expect(made).toBeGreaterThan(SAMPLES * 0.8);
          expect(stems.size, `${style.id} distinct questions`).toBeGreaterThanOrEqual(Math.min(style.space ?? 30, 30, SAMPLES / 10));
        });
      }

      it('deals 20 distinct questions with 5+ hints each', () => {
        const qs = topicQuestions(topic, 20, { seed: 42 });
        expect(qs).toHaveLength(20);
        expect(new Set(qs.map((q) => `${norm(q.stem)}|${norm(q.choices[q.correctIndex])}`)).size).toBe(20);
        for (const q of qs) {
          expect(q.choices.length).toBeGreaterThanOrEqual(4);
          expect(new Set(q.choices).size).toBe(q.choices.length);
          expect(chemHints(q).length, `${q.templateId}`).toBeGreaterThanOrEqual(5);
        }
      });
    });
  }

  it('a practice final is 70 questions', () => {
    expect(buildAcsFinal({ n: 70, seed: 7 })).toHaveLength(70);
  });

  it('a mixed topic set splits the count across topics', () => {
    const ids = TOPICS.slice(0, 3).map((t) => t.id);
    expect(buildTopicSet({ topicIds: ids, n: 10, seed: 3 })).toHaveLength(10);
  });

  it('paired practice final: 140 questions, each pair is one topic and one kind, with a fresh second version', () => {
    const qs = buildAcsFinalPaired({ n: 70, seed: 5 });
    expect(qs).toHaveLength(140);
    for (let i = 0; i < qs.length; i += 2) {
      const a = qs[i], b = qs[i + 1];
      expect(b.acs.topic, `pair ${i / 2 + 1} topic`).toBe(a.acs.topic);
      expect(acsStyleOf(b).style.id, `pair ${i / 2 + 1} kind`).toBe(acsStyleOf(a).style.id);
      // Some kinds keep the same stem and vary the choices, so compare the whole question, not the stem alone.
      expect([b.stem, ...b.choices].join('|'), `pair ${i / 2 + 1} is a fresh version`).not.toBe([a.stem, ...a.choices].join('|'));
    }
  });

  it('asking for fewer questions than topics still gives every topic one question', () => {
    const ids = TOPICS.slice(0, 9).map((t) => t.id);
    const qs = buildTopicSet({ topicIds: ids, n: 5, seed: 3 });
    expect(qs).toHaveLength(9);
    expect(new Set(qs.map((q) => q.acs.topic))).toEqual(new Set(ids));
  });
});
