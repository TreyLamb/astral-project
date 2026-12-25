// Proof that every rebuilt ACS item's versions are the guide's own question with only declared slots changed
// (ACS-FOUNDATION-PLAN.md section 5.4, tests 3, 4, 5 and 7).
import { describe, it, expect } from 'vitest';
import { mulberry32 } from '../../../engine/rng.js';
import { makeHelpers, tidy } from '../engine/generator.js';
import { norm } from '../practiceExam/index.js';
import { TOPICS, cloneQuestion, buildAcsFinal, buildAcsFinalPaired, buildTopicSet, acsVariants, realQuestion } from './index.js';
import { fillFrame, frameSlots, slotAllows } from './clone.js';

const guideRight = (item) => item.choices['ABCD'.indexOf(item.answer)];
const kinds = (s) => ['pool', 'num', 'from'].filter((k) => k in s);

function expectExactVersion(q) {
  const topic = TOPICS.find((t) => t.id === q.acs.topic);
  const parent = topic.items.find((it) => it.ref === q.acs.parent);
  expect(parent?.clone, `${q.templateId}: parent ${q.acs.parent} has no clone`).toBeTruthy();
  expect(q.stem, `${q.templateId}`).toBe(tidy({ stem: fillFrame(parent.clone.frame, q.acs.values) }).stem);
  for (const [k, spec] of Object.entries(parent.clone.slots)) {
    expect(slotAllows(spec, q.acs.values[k], q.acs.values), `${q.templateId}: ${k} = ${q.acs.values[k]}`).toBe(true);
  }
}

describe('ACS clone items', () => {
  const rebuilt = TOPICS.flatMap((t) => t.items.filter((it) => 'clone' in it).map((item) => [t, item]));

  it('a topic is rebuilt as a whole: if any item has a clone entry, every item does', () => {
    for (const t of TOPICS) {
      const n = t.items.filter((it) => 'clone' in it).length;
      if (n) expect(n, t.id).toBe(t.items.length);
    }
  });

  for (const [topic, item] of rebuilt) {
    describe(`${topic.id} ${item.ref}`, () => {
      if (item.clone === null) {
        it('says why it has no versions', () => expect(String(item.cloneWhy ?? '').length).toBeGreaterThan(20));
        return;
      }
      const { clone } = item;

      it('declares every slot of its frame once, each with a reason and one kind of value', () => {
        const inStem = Object.keys(clone.slots).filter((k) => !clone.slots[k].choice);
        expect(new Set(frameSlots(clone.frame))).toEqual(new Set(inStem));
        if (inStem.length < Object.keys(clone.slots).length) expect(clone.solve, 'choice slots need solve').toBeTruthy();
        for (const [k, s] of Object.entries(clone.slots)) {
          expect(kinds(s), k).toHaveLength(1);
          expect(String(s.why ?? '').length, `${k} why`).toBeGreaterThan(10);
        }
      });

      it('the frame filled with the guide values is the guide question, word for word', () => {
        expect(fillFrame(clone.frame, clone.guide)).toBe(item.stem);
        for (const [k, s] of Object.entries(clone.slots)) expect(slotAllows(s, clone.guide[k], clone.guide), `${k} = ${clone.guide[k]}`).toBe(true);
      });

      it('the guide values give the guide answer', () => {
        if (!clone.solve) {
          expect(typeof (clone.explain ?? item.explanation)).not.toBe('undefined');
          return;
        }
        const out = clone.solve(clone.guide, makeHelpers(mulberry32(1), 1));
        expect(norm(out.right), `solve says ${out.right}, guide says ${guideRight(item)}`).toBe(norm(guideRight(item)));
        if (clone.ownDistractors) expect(clone.ownDistractors.length).toBeGreaterThan(20);
        else {
          const wrong = out.wrong.map((w) => norm(typeof w === 'object' ? w.value : w)).slice(0, 3);
          expect(new Set([norm(out.right), ...wrong]), 'the guide values must give the guide\'s four choices').toEqual(new Set(item.choices.map(norm)));
        }
      });

      it('every version is the frame filled from the declared slots, with four distinct choices', () => {
        const avoid = new Set([`${norm(item.stem)}|${norm(guideRight(item))}`]);
        let made = 0;
        for (let seed = 1; seed <= 60; seed++) {
          const q = cloneQuestion(topic, item, seed, avoid);
          if (!q) continue;
          made++;
          expectExactVersion(q);
          expect(new Set(q.choices).size, q.stem).toBe(4);
          // A guide question asked about different compounds keeps its stem and changes its answer.
          expect(`${norm(q.stem)}|${norm(q.choices[q.correctIndex])}`).not.toBe([...avoid][0]);
        }
        expect(made, 'versions made').toBeGreaterThan(0);
      });
    });
  }

  it('every rebuilt-item version any screen deals is exact', () => {
    const qs = [];
    for (const seed of [1, 2, 3]) {
      qs.push(...buildAcsFinal({ n: 70, seed }), ...buildAcsFinalPaired({ n: 70, seed }));
      qs.push(...buildTopicSet({ topicIds: TOPICS.map((t) => t.id), n: 400, real: false, seed }));
    }
    for (const [topic, item] of rebuilt) if (item.clone) qs.push(...acsVariants(realQuestion(topic, item), 10, 7));
    const exact = qs.filter((q) => q.acs.values);
    for (const q of exact) expectExactVersion(q);
    if (rebuilt.some(([, it]) => it.clone)) expect(exact.length).toBeGreaterThan(0);
  });
});
