// Template registry barrel. Every template module self-registers on import, so this file
// is the single place that decides what exists.
//
// 🔴 OWNERSHIP: this file's import list IS the bank. If a subtest looks thin from here, that is
// your task to fix or flag, not a neutral fact to report - see "YOU ARE THE TEST CREATOR" in the
// folder CLAUDE.md before adding or auditing anything below.
//
// READ docs/afoqt/QUESTION-DOCTRINE.md BEFORE ADDING ONE.
//   - `band` (1-5) is the difficulty rule made structural: a template emits instances only
//     inside its own band. A harder question needs a DIFFERENT template.
//   - Distractors must be ERROR-MODES (sign slip, forgot to halve, radius-vs-diameter),
//     never random numbers. Random distractors are trivially eliminable and teach nothing.
//   - `concepts` must match ids declared by a curriculum chapter, or afoqt:coverage fails.
//
// One file per curriculum chapter, so "what does chapter 7 test?" is answered by opening
// chapter 7. Phases 4-13 add the remaining subtests alongside these.

// --- Math Knowledge (Phase 3) ----------------------------------------------
import './mk/ch01-fluency.js';
import './mk/ch02-ratios.js';
import './mk/ch03-percent.js';
import './mk/ch04-linear.js';
import './mk/ch05-exponents.js';
import './mk/ch06-polynomials.js';
import './mk/ch07-quadratics.js';
import './mk/ch08-functions.js';
import './mk/ch09-geometry-foundations.js';
import './mk/ch10-geometry-measurement.js';
import './mk/ch11-right-triangles-solids.js';
import './mk/ch12-coordinate.js';
import './mk/ch12b-coordinate-shapes.js';
import './mk/ch13-probability-stats.js';

// --- Arithmetic Reasoning (Phase 8) ----------------------------------------
// 69.6s per question, the most generous clock on the test - so difficulty here is reading and
// setting up, never arithmetic weight. Chapter 1 is the translation spine deferred from the
// Math Knowledge build; chapters 2-6 are the prose families the official items actually use.
// Concepts are `ar-` prefixed because Math Knowledge already owns the bare names.
import './ar/ch01-translation.js';
import './ar/ch02-rates.js';
import './ar/ch03-proportion.js';
import './ar/ch04-percent-context.js';
import './ar/ch05-averages.js';
import './ar/ch06-counting-measure.js';
import './ar/ch07-work.js';

// --- Word Knowledge (Phase 9) ----------------------------------------------
// 12.0 s/question, and pure recall - the most improvable subtest in the project. Two engines:
// engine/words.js (vocabulary rows, each declaring its own four error-mode distractors) and
// engine/morphology.js (roots, affixes and the sound-alike pairs every official item names).
import './wk/ch01-method.js';
import './wk/ch02-roots.js';
import './wk/ch03-affixes.js';
import './wk/ch04-confusables.js';
import './wk/ch05-people-speech.js';
import './wk/ch06-change-degree.js';
// High-tier vocabulary, added 2026-09-02. Chapters 7-12 are band 4-5 ONLY and are sourced from
// `data/wordCandidates.csv` at hardListHits >= 3 - words appearing in three or more of the five
// curated hard GRE lists. Trey's ruling: new Word Knowledge questions are authored from the
// highest tier only, because the medium tier (SAT / ASVAB / OATTS / band 3) is material he
// already half-knows and studying it buys speed, not new words.
// Rationale, sourcing and tier math: docs/afoqt/WORD-BANK-EXPANSION.md
import './wk/ch07-deception-truth.js';
import './wk/ch08-praise-blame.js';
import './wk/ch09-temperament-mood.js';
import './wk/ch10-clarity-expression.js';
import './wk/ch11-abundance-harm.js';
import './wk/ch12-rigor-pace.js';
import './wk/ch13-power-defiance.js';
// --- the word pool (chapter wk-20-vocab-pool) ---------------------------------
// Word files first, the registrar LAST - it reads what they registered. Add a new pool batch by
// adding its import here, above pool-zz-register.js, and nothing else.
import './wk/pool-01.js';
import './wk/pool-02.js';
import './wk/pool-03.js';
import './wk/pool-04.js';
import './wk/pool-05.js';
import './wk/pool-06.js';
import './wk/pool-07.js';
import './wk/pool-08.js';
import './wk/pool-zz-register.js';

// --- Table Reading (Phase 4) -----------------------------------------------
// One chapter, because the subtest is one skill performed 40 times. Difficulty is scan
// distance across the real 33x33 grid, never a smaller grid - see the file header.
import './tr/ch01-table-reading.js';

// --- Aviation Information (Phase 5) ----------------------------------------
// Fact-driven: each chapter registers its facts, then builds two question frames per band.
// See engine/facts.js for why distractors are declared confusions rather than generated.
import './av/ch01-anatomy.js';
import './av/ch02-forces.js';
import './av/ch02c-controls.js';
import './av/ch03-stalls.js';
import './av/ch04-instruments.js';
import './av/ch05-powerplant.js';
import './av/ch06-airports.js';
import './av/ch07-airspace.js';
import './av/ch08-weather.js';
import './av/ch09-vspeeds-rotary.js';
import './av/ch10-aircraft-type.js';
import './av/ch11-navigation.js';
// Applied Aviation Information, added 2026-12-20 (Pilot composite 29 on the real test): scenarios, cause and effect and
// quick calculations on top of the definition bank above. Shared builder: ./av/applied.js.
import './av/ch01b-controls.js';
import './av/ch01c-axes-parts.js';
import './av/ch02b-forces.js';
import './av/ch03b-maneuvers.js';
import './av/ch04b-instruments.js';
import './av/ch05b-powerplant.js';
import './av/ch06b-airports.js';
import './av/ch07b-airspace.js';
import './av/ch08b-weather.js';
import './av/ch09b-arcs-rotary.js';
import './av/ch10b-mds.js';
import './av/ch11b-navigation.js';

// --- Instrument Comprehension (Phase 6) ------------------------------------
// The only subtest with FOUR options. Bank is inverted and the viewer always looks north -
// see engine/attitude.js, which carries the geometry and the official distractor formula.
import './ic/ch01-instruments.js';

// --- Block Counting (Phase 7) -----------------------------------------------
// 9.0 s/question, the tightest clock on the test. Corner contacts do not count, and the
// answer key shifts range every question and can run descending - see engine/blocks.js.
import './bc/ch01-block-counting.js';

// --- Verbal Analogies (Phase 10) --------------------------------------------
// Relation-pair rows against engine/analogy.js. Format 2 ("pick the matching pair") is the
// primary frame - it outnumbers format 1 roughly 3:1 in the sourced sample.
import './va/ch02-structure.js';
import './va/ch03-cause-consequence.js';
import './va/ch04-meaning-degree.js';
import './va/ch05-defining-traits.js';

// --- Reading Comprehension (Phase 11) ---------------------------------------
// Sheet mode: one passage stays on screen for a run of consecutive questions - see the header
// comment in engine/passage.js. Set A covers bands 2-3; ch02-passages-set-B.js (PART 16) covers
// bands 4-5 of the same three chapters.
import './rc/ch01-passages-set-A.js';
import './rc/ch02-passages-set-B.js';
import './rc/ch03-passages-set-C.js';
import './rc/ch04-passages-set-D.js';
import './rc/ch05-passages-set-E.js';
import './rc/ch06-passages-set-F.js';
import './rc/zz-register.js';   // MUST be last of the rc/ files - see its header

// --- Physical Science (Phase 12) --------------------------------------------
// Fact-driven, same engine/facts.js as Aviation Information - see PART 19's design record in
// docs/afoqt/HANDOFF.md for why no new engine was needed.
import './ps/ch01-astronomy.js';
import './ps/ch02-atomic-physics.js';
import './ps/ch03-chemistry.js';
import './ps/ch04-electrical.js';
import './ps/ch05-light.js';
import './ps/ch06-mechanics.js';
import './ps/ch07-sound.js';
import './ps/ch08-thermodynamics.js';

// --- Situational Judgment (Phase 13) ----------------------------------------
// Scenario rows against engine/judgment.js (PART 24). Each scenario answers two questions -
// MOST and LEAST effective action - via the sheet mechanism, matching the real subtest's own
// back-to-back numbering.
import './sjt/ch02-integrity-professionalism.js';
import './sjt/ch03-leadership.js';
import './sjt/ch04-resource-management.js';
import './sjt/ch05-communication.js';
import './sjt/ch06-innovation.js';
import './sjt/ch07-mentoring.js';
// LAST of the sjt imports on purpose - it pools rows the chapters above register.
import './sjt/ch99-pooled-bands.js';
