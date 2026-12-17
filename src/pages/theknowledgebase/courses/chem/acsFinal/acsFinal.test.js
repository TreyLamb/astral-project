// ACS final bank: every real item matches the guide's key, every generator stays well-formed, every
// topic can deal 20 distinct questions, and every question has a 5+ step hint ladder.
import { describe, it, expect } from 'vitest';
import { mulberry32 } from '../../../engine/rng.js';
import { makeHelpers } from '../engine/generator.js';
import { norm } from '../practiceExam/index.js';
import { chemHints } from '../engine/hints.js';
import { TOPICS, realQuestion, topicQuestions, buildAcsFinal, buildAcsFinalPaired, buildTopicSet, acsStyleOf } from './index.js';
import { nearestItem, FRAME_MIN } from './frame.js';

// NaN only as a bare token: NaNO₃ and NaN₃ are real formulas.
const BAD = /NaN(?![A-Za-z₀-₉])|undefined|Infinity|\[object|\$\{/;
const SAMPLES = Number(process.env.ACS_SAMPLES ?? 400);
// Topics that cannot deal 20 questions that are all guide questions or exact versions of them, 2026-12-07.
// t7-resonance: 3 real questions, SQ-5 has no versions (one drawn molecule), 13 versions from PQ-11 and PQ-12.
// t5-weak-acids: 3 real questions, SQ-8 has no versions (HF's one-atom anion), 6 versions of PQ-20 (one per other weak
// acid), 1 of PQ-21 (methylamine); 10 in all.
// A topic not listed here must still deal 20.
const THIN = new Set(['t7-resonance', 't5-weak-acids']);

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

      it('deals 20 distinct questions with 5+ hints each (the known-thin topics: every real question plus what passes the frame gate)', () => {
        const qs = topicQuestions(topic, 20, { seed: 42 });
        if (THIN.has(topic.id)) expect(qs.length).toBeGreaterThan(topic.items.length);
        else expect(qs).toHaveLength(20);
        expect(new Set(qs.map((q) => `${norm(q.stem)}|${norm(q.choices[q.correctIndex])}`)).size).toBe(qs.length);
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
    for (const q of qs) if (!q.acs.real) expect(q.acs.parent, q.templateId).toBeTruthy();
    for (let i = 0; i < qs.length; i += 2) {
      const a = qs[i], b = qs[i + 1];
      expect(b.acs.topic, `pair ${i / 2 + 1} topic`).toBe(a.acs.topic);
      expect(acsStyleOf(b).style.id, `pair ${i / 2 + 1} kind`).toBe(acsStyleOf(a).style.id);
      // Some kinds keep the same stem and vary the choices, so compare the whole question, not the stem alone.
      expect([b.stem, ...b.choices].join('|'), `pair ${i / 2 + 1} is a fresh version`).not.toBe([a.stem, ...a.choices].join('|'));
    }
  });

  it('every generated question on every screen names a real parent and passes the frame gate against it', () => {
    const qs = [];
    for (const seed of [1, 2, 3]) {
      qs.push(...buildAcsFinal({ n: 70, seed }), ...buildAcsFinalPaired({ n: 70, seed }));
      qs.push(...buildTopicSet({ topicIds: TOPICS.map((t) => t.id), n: 400, real: false, seed }));
    }
    let versions = 0;
    for (const q of qs) {
      if (q.acs.real) continue;
      versions++;
      const parent = TOPICS.find((t) => t.id === q.acs.topic).items.find((it) => it.ref === q.acs.parent);
      expect(parent, `${q.templateId} has no parent`).toBeTruthy();
      // Exact versions (clone.js) are proven word for word in clone.test.js; the similarity gate is for the rest.
      if (!q.acs.values) expect(nearestItem(q.stem, [parent]).score, `${q.templateId}: ${q.stem}`).toBeGreaterThanOrEqual(FRAME_MIN);
    }
    expect(versions).toBeGreaterThan(500);
  });

  it('asking for fewer questions than topics still gives every topic one question', () => {
    const ids = TOPICS.slice(0, 9).map((t) => t.id);
    const qs = buildTopicSet({ topicIds: ids, n: 5, seed: 3 });
    expect(qs).toHaveLength(9);
    expect(new Set(qs.map((q) => q.acs.topic))).toEqual(new Set(ids));
  });
});
