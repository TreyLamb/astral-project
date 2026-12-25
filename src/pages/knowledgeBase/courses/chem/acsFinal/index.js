// ACS final bank: every question is an ACS question or a sibling built in the identical ACS frame.
//
// Trey, 2026-12-02, five days before the CHEM 1210 ACS final: "Base all templates on the ACS
// questions, we don't need any of our own random ones ... if I want 10 questions on sig figs I want
// to look in the topics and select that topic and then select x amount of questions." And: "the
// ultimate goal here is making sure every question in our test exams match ACS exams in style and
// difficulty."
//
// SOURCE: "Preparing for Your ACS Examination in General Chemistry", 2nd ed. (ACS Exams, 2018),
// Drive SupplementalCourseDocs/CHEM1210/ACS_StudyGuide.pdf. First-term chapters only
// (Toolbox + Ch 1-8 = his CHEM 1210 chapters 1-10); chapters 9-16 are second term and are not here.
//
// TOPIC = one worked Study Question (SQ) of the guide plus the Practice Questions (PQ) the guide
// itself lists under it ("Practice Questions Related to This: PQ-5, PQ-6"). So the topic list is the
// guide's own, not ours. Each topic carries:
//   items:  the real ACS questions, transcribed (stem, the four options in the guide's order, answer).
//           `style` + `p` name the generator that reproduces it; the test checks the generator's
//           answer equals the guide's key, so a sibling can never drift from the ACS item's method.
//   styles: one generator per ACS question frame (gen(h, p) -> { stem, right, wrong, explanation }),
//           each with a hint ladder (5+ steps once hints.js adds the worked steps; first step names
//           what you need to know without values; no step states the answer).
// A sibling keeps the frame, the number of steps and the trap of its ACS item, and changes the
// substance, the numbers and which quantity is unknown. That is what "same style and difficulty" means here.

import { mulberry32, shuffle } from '../../../engine/rng.js';
import { makeHelpers, tidy } from '../engine/generator.js';
import { chemHints } from '../engine/hints.js';
import { norm } from '../practiceExam/index.js';
import { nearestItem, FRAME_MIN } from './frame.js';
import { makeVersion } from './clone.js';
import VERIFIED from './verified.js';
import { TOPICS_T0 } from './t0-toolbox.js';
import { TOPICS_T1 } from './t1-atomic.js';
import { TOPICS_T2 } from './t2-electronic.js';
import { TOPICS_T3 } from './t3-mole.js';
import { TOPICS_T4 } from './t4-stoich.js';
import { TOPICS_T5 } from './t5-solutions.js';
import { TOPICS_T6 } from './t6-heat.js';
import { TOPICS_T7 } from './t7-bonding.js';
import { TOPICS_T8 } from './t8-states.js';

export const ACS_CHAPTERS = [
  { acs: 0, title: 'Toolbox (Foundational Concepts)', course: 'Course ch 1-2' },
  { acs: 1, title: 'Atomic Structure', course: 'Course ch 2' },
  { acs: 2, title: 'Electronic Structure', course: 'Course ch 6' },
  { acs: 3, title: 'Formula Calculations and the Mole', course: 'Course ch 3' },
  { acs: 4, title: 'Stoichiometry', course: 'Course ch 4' },
  { acs: 5, title: 'Solutions and Aqueous Reactions', course: 'Course ch 3-5' },
  { acs: 6, title: 'Heat and Enthalpy', course: 'Course ch 5' },
  { acs: 7, title: 'Structure and Bonding', course: 'Course ch 7-8' },
  { acs: 8, title: 'States of Matter', course: 'Course ch 9-10' },
];
const CH_NAME = { 0: 'Toolbox', 1: 'Ch 1', 2: 'Ch 2', 3: 'Ch 3', 4: 'Ch 4', 5: 'Ch 5', 6: 'Ch 6', 7: 'Ch 7', 8: 'Ch 8' };
/** Where the guide question is, so Trey can open the guide and check any question himself. */
function guideRef(topic, ref) {
  const page = VERIFIED[`${topic.id}/${ref}`]?.questionPage;
  return `ACS study guide ${CH_NAME[topic.acs]} ${ref}${page ? `, page ${page} of the PDF` : ''}`;
}

export const TOPICS = [...TOPICS_T0, ...TOPICS_T1, ...TOPICS_T2, ...TOPICS_T3, ...TOPICS_T4, ...TOPICS_T5, ...TOPICS_T6, ...TOPICS_T7, ...TOPICS_T8];
export const topicById = (id) => TOPICS.find((t) => t.id === id);
/** Course chapter a topic belongs to (from its first book section). */
export const courseChapterOf = (topic) => Number(String(topic.sections[0]).split('-')[0]);

const letter = (i) => 'ABCD'[i];

// hints.js drops any ladder step that contains the answer text, which can cut a conceptual ladder
// (answer "nonmetal", "17") below the 5 steps every question must have. Those questions get these
// general steps appended; they never name an answer.
const PROCESS_STEPS = [
  'Read the question again and say in your own words exactly what it asks for before you look at the choices.',
  'Rule out any choice that breaks one of the rules or definitions in the earlier hints.',
  'Compare the choices that are left and find the one detail that makes them different.',
];
function withLadder(q, ladder) {
  const out = { ...q, ladder: ladder ?? null };
  if (chemHints(out).length < 5) out.ladder = [...(ladder ?? []), ...PROCESS_STEPS];
  return out;
}
const styleOf = (topic, id) => {
  const s = topic.styles.find((x) => x.id === id);
  if (!s) throw new Error(`acsFinal: topic ${topic.id} has no style ${id}`);
  return s;
};

/** A real ACS item as a runner question. Options stay in the guide's A-D order, as printed. */
export function realQuestion(topic, item) {
  const style = item.style ? styleOf(topic, item.style) : topic.styles[0];
  const g = item.p ? style.gen(makeHelpers(mulberry32(1), 1), item.p) : null;
  const explanation = item.explanation ?? g?.explanation;
  if (!explanation) throw new Error(`acsFinal: ${topic.id} ${item.ref} has no explanation`);
  const correctIndex = typeof item.answer === 'number' ? item.answer : 'ABCD'.indexOf(item.answer);
  return withLadder(tidy({
    templateId: `sheet-acs-${topic.id}-${item.ref}`,
    section: topic.sections[0],
    stem: item.stem,
    choices: item.choices,
    correctIndex,
    explanation: `${explanation}\n\nThis is the real question from the ACS study guide, ${CH_NAME[topic.acs]} ${item.ref} (answer ${letter(correctIndex)}).`,
    errors: null,
    whys: null,
    figure: item.figure ?? null,
    choiceFigures: item.choiceFigures ?? null,
    acs: { topic: topic.id, real: true, ref: item.ref },
    acsSource: `Real question: ${guideRef(topic, item.ref)}`,
  }), style.ladder);
}

/** One generated sibling of a style; null when the style cannot make one that is new to `avoid`. */
// Styles whose generated versions ask a different kind of question from the guide item they came from
// (read against their items, 2026-12-06). Their real guide items stay; they just get no generated versions,
// so every question a run shows is a real ACS question or a version of one.
export const OFF_FRAME = new Set([
  't1-isotopes/isotope-concept', 't2-photons/rydberg', 't2-quantum-numbers/consistent-n',
  't3-percent/percent-compare', 't3-empirical-percent/molecular', 't4-limiting/limiting-concept',
]);

const itemsOfStyle = (topic, style) => topic.items.filter((it) => (it.style ?? topic.styles[0].id) === style.id);
// Items not yet rebuilt as clones still get gated generator versions; a rebuilt item (clone or clone: null) never does.
const gateParents = (topic, style) => itemsOfStyle(topic, style).filter((it) => !('clone' in it));
const styleIdOf = (topic, item) => item.style ?? topic.styles[0].id;

/** One version of a rebuilt real item (clone.js), or null when it has none new to `avoid`. */
export function cloneQuestion(topic, item, seed, avoid) {
  if (!item.clone) return null;
  const style = styleOf(topic, styleIdOf(topic, item));
  const guideRight = item.choices['ABCD'.indexOf(item.answer)];
  for (let t = 0; t < 30; t++) {
    const h = makeHelpers(mulberry32((seed + t * 7919) >>> 0), seed);
    const v = makeVersion(item, h, guideRight);
    if (!v) return null;
    const c = h.choices(v.right, v.wrong);
    const key = `${norm(v.stem)}|${norm(v.right)}`;
    if (avoid.has(key) || c.choices.length < 4) continue;
    avoid.add(key);
    return withLadder(tidy({
      templateId: `sheet-acs-${topic.id}-${item.ref}-v${seed}-${t}`,
      section: topic.sections[0],
      stem: v.stem,
      ...c,
      explanation: `${v.explanation}\n\nA version of the ACS study guide's ${CH_NAME[topic.acs]} ${item.ref}: the guide's own wording, with only the substances or numbers changed.`,
      acs: { topic: topic.id, real: false, style: style.id, parent: item.ref, values: v.values },
      acsSource: `Version of ${guideRef(topic, item.ref)}: the guide's wording, new substances or numbers`,
    }), style.ladder);
  }
  return null;
}

/**
 * One gated generator version, or null. It must pass the frame gate against `parents` (by default the real items of
 * its style not yet rebuilt as clones) and records the closest one as its parent.
 */
export function siblingQuestion(topic, style, seed, avoid, parents = gateParents(topic, style)) {
  if (OFF_FRAME.has(`${topic.id}/${style.id}`) || !parents.length) return null;
  for (let t = 0; t < 200; t++) {
    const rng = mulberry32((seed + t * 7919) >>> 0);
    const h = makeHelpers(rng, seed);
    const g = style.gen(h, null);
    if (!g) continue;
    const near = nearestItem(g.stem, parents);
    if (!near || near.score < FRAME_MIN) continue;
    const c = h.choices(g.right, g.wrong);
    const key = `${norm(g.stem)}|${norm(g.right)}`;
    if (avoid.has(key) || c.choices.length < 4) continue;
    avoid.add(key);
    return withLadder(tidy({
      templateId: `sheet-acs-${topic.id}-${style.id}-${seed}`,
      section: topic.sections[0],
      stem: g.stem,
      ...c,
      figure: g.figure ?? null,
      // A style whose options are pictures returns `choiceFigs`, keyed by the option's text.
      choiceFigures: g.choiceFigs ? c.choices.map((v) => g.choiceFigs[v] ?? null) : null,
      explanation: `${g.explanation}\n\nA version of the ACS study guide's ${CH_NAME[topic.acs]} ${near.item.ref}, with new substances or numbers.`,
      acs: { topic: topic.id, real: false, style: style.id, parent: near.item.ref },
      acsSource: `Close to ${guideRef(topic, near.item.ref)} (not yet rebuilt word for word)`,
    }), style.ladder);
  }
  return null;
}

/** The topic and generator behind an ACS runner question (real item or sibling), or null. */
export function acsStyleOf(q) {
  const topic = q?.acs && topicById(q.acs.topic);
  if (!topic) return null;
  if (!q.acs.real) return { topic, style: styleOf(topic, q.acs.style) };
  const item = topic.items.find((it) => it.ref === q.acs.ref);
  if (!item) return null;
  return { topic, style: item.style ? styleOf(topic, item.style) : topic.styles[0] };
}

/**
 * Up to `count` fresh versions of an ACS question from the generator behind it, for the runner's
 * "Stuck? Practice this" row. Fewer come back when the generator runs out of distinct ones.
 */
export function acsVariants(q, count, seed = Date.now()) {
  const found = acsStyleOf(q);
  if (!found) return [];
  const parent = found.topic.items.find((it) => it.ref === (q.acs.real ? q.acs.ref : q.acs.parent));
  if (!parent) return [];
  const avoid = new Set([`${norm(q.stem)}|${norm(q.choices[q.correctIndex])}`]);
  const out = [];
  for (let k = 0; out.length < count && k < count * 4; k++) {
    const s2 = (seed * 31 + k * 104729) >>> 0;
    const s = 'clone' in parent ? cloneQuestion(found.topic, parent, s2, avoid) : siblingQuestion(found.topic, found.style, s2, avoid, [parent]);
    if (s) out.push({ ...s, practiceKind: 'same' });
  }
  return out;
}

/**
 * `n` questions on one topic. With `real` on, the guide's own questions come first (in guide order),
 * then siblings dealt round-robin across the topic's styles so no frame dominates.
 */
export function topicQuestions(topic, n, { real = true, seed = Date.now() } = {}) {
  const out = [];
  const avoid = new Set();
  if (real) {
    for (const item of topic.items) {
      if (out.length >= n) break;
      const q = realQuestion(topic, item);
      avoid.add(`${norm(item.stem)}|${norm(q.choices[q.correctIndex])}`);
      out.push(q);
    }
  }
  const rng = mulberry32(seed >>> 0);
  const sources = [
    ...topic.items.filter((it) => it.clone).map((item) => (s) => cloneQuestion(topic, item, s, avoid)),
    ...topic.styles.filter((st) => gateParents(topic, st).length).map((st) => (s) => siblingQuestion(topic, st, s, avoid)),
  ];
  const order = shuffle(sources, rng);
  let k = 0, misses = 0;
  while (out.length < n && misses < order.length) {
    const q = order[k % order.length]((seed * 31 + k * 104729) >>> 0);
    k++;
    if (q) { out.push(q); misses = 0; } else misses++;
  }
  // When the gate leaves too few versions, the guide's own questions fill the rest.
  if (!real) for (const item of shuffle([...topic.items], rng)) {
    if (out.length >= n) break;
    out.push(realQuestion(topic, item));
  }
  return out;
}

/** Largest-remainder split of n across weights. */
function allocate(n, weights) {
  const total = weights.reduce((a, b) => a + b, 0);
  const raw = weights.map((w) => (n * w) / total);
  const base = raw.map(Math.floor);
  let left = n - base.reduce((a, b) => a + b, 0);
  raw.map((r, i) => [r - base[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left-- > 0) base[i]++; });
  return base;
}

/**
 * A set across one or more topics. One topic: real first, then siblings. Several topics: n split
 * evenly, questions kept in guide order by topic (an ACS exam groups questions by topic too).
 */
export function buildTopicSet({ topicIds, n = 10, real = true, seed = Date.now() } = {}) {
  const topics = topicIds.map(topicById).filter(Boolean);
  if (!topics.length) return [];
  // Every chosen topic gets at least one question (Trey, 2026-12-07: 5 questions on 9 topics must not leave 4 topics out).
  const counts = allocate(Math.max(n, topics.length), topics.map(() => 1));
  return shuffle(topics.flatMap((t, i) => topicQuestions(t, counts[i], { real, seed: (seed + i * 7777) >>> 0 })), mulberry32((seed * 11 + 5) >>> 0));
}

/** The real ACS first-term final is 70 questions. */
export const ACS_FINAL_N = 70;

/**
 * A practice ACS final: `n` questions (the real exam is 70 in 110 minutes), split evenly across
 * the nine first-term chapters and across topics inside each chapter, in chapter order.
 * `inClassOnly` leaves out the few ACS topics his course never taught (each is flagged on its topic).
 */
export function buildAcsFinal({ n = 70, seed = Date.now(), real = false, inClassOnly = true } = {}) {
  return shuffle(acsFinalInOrder({ n, seed, real, inClassOnly }), mulberry32((seed * 7 + 3) >>> 0));
}

/**
 * The paired practice final (Trey, 2026-12-07): the same `n` questions as buildAcsFinal, but each
 * one is followed by a fresh version of the same question type, so questions 1-2, 3-4, ... share a
 * topic and a kind. The pairs keep their order; the pairs themselves are shuffled.
 */
export function buildAcsFinalPaired({ n = ACS_FINAL_N, seed = Date.now(), real = false, inClassOnly = true } = {}) {
  const base = acsFinalInOrder({ n, seed, real, inClassOnly });
  const pairs = base.map((q, i) => {
    let second = acsVariants(q, 1, (seed * 13 + i * 2654435) >>> 0)[0];
    if (!second) {
      const { topic, style } = acsStyleOf(q);
      const own = q.acs.real ? q.acs.ref : q.acs.parent;
      const other = itemsOfStyle(topic, style).find((it) => it.ref !== own);
      second = other && realQuestion(topic, other);
    }
    return second ? [q, second] : [];
  });
  return shuffle(pairs, mulberry32((seed * 17 + 9) >>> 0)).flat();
}

function acsFinalInOrder({ n, seed, real, inClassOnly }) {
  const pool = TOPICS.filter((t) => !inClassOnly || t.inClass !== false);
  const chapters = [...new Set(pool.map((t) => t.acs))].sort((a, b) => a - b);
  const perCh = allocate(n, chapters.map(() => 1));
  const rng = mulberry32(seed >>> 0);
  const out = [];
  chapters.forEach((ch, ci) => {
    const topics = shuffle(pool.filter((t) => t.acs === ch), rng);
    const per = allocate(perCh[ci], topics.map(() => 1));
    topics.forEach((t, ti) => {
      if (!per[ti]) return;
      out.push(...topicQuestions(t, per[ti], { real, seed: (seed + ci * 1009 + ti * 97) >>> 0 }));
    });
  });
  return out;
}

/** Counts for the topic page, in real units. */
export function topicCounts(topic) {
  return { real: topic.items.length, styles: topic.styles.length };
}
