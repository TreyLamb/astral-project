# Chem 1 curriculum — live handoff state

🔒 **Read first: how Trey sees the difficulty (2026-10-25, INTERNAL: never surface "bands" in the UI or discuss them in his courses).** Band 1 = basics needed for
Band 2; **Band 2 = the professor's quizzes; Band 3 = the national (ACS) exam level.** Real exams are ~3x harder than most quiz questions, AFOQT-paced (~2 min/question;
some fast logic, some heavy math). **Quizzes are benchmarks that feed this question engine; they are not the real study.** His real chem study = the CURRENT
chapter's topics tuned to the national test, timed. When extending banks, drills or the exam tool, target Band 3 content and pacing, and keep Band 2 coverage honest to the quizzes.

**2026-11-17, study-guide practice exam (`practiceExam/`), built the day before Exam 4.** Trey: a test based fully on the
practice exams handed out before every chem exam, organised by QUESTION STYLE across all of them (not per guide): each style
gets 3 questions, his real one first and 2 generated siblings of the identical frame (rule in PREFERENCES.md). Sources:
`ch12` Ch 1-2 Review (examReviewItems.js), `ex1` Exam 1 Review (Drive `CHEM 1210/IMG_8423-8425.jpg`, never transcribed before),
`ex2` professor's Exam 2 sheet (examReview2Items.js), `si2` Supplemental Instruction Exam 2 Review (+ key, docx), `prep` Canvas
"Exam 2 Prep Quiz Practice" (112 slots, many repeats; same-frame repeats merged into one style), `sample2` Exam 2 sample-exam
screenshots (`chem/exam3 review/`, only Q1-7, 16, 17 visible), `ex4` Exam 4 review Ch 1-8 (Drive `CHEM 1210/Exam4_Review_page1-4`,
41 questions -> 35 styles), `ex3` Exam 3 Review Ch 1-6 (Drive `CHEM 1210/Exam3_Review_page1-4`, sent the same evening:
42 questions; 9 new styles in `styles-exam3.js`, the rest mapped onto existing styles in `EXTRA_ASKED` in index.js). Total
113 styles / 339 questions. Exam 3 data flags: Q31's combustion numbers do not close (O comes out 1.10, intended answer is
almost certainly CH₂O); Q33's ΔH = -5470 kJ/mol is keyed per equation as written (2 octane) = 8.66 × 10⁴ g CO₂, half that if
he means per mole of octane; Q23 gives an unrealistic 6.9 J/g°C (that is what the numbers give). Files: `data.js` (elements, ions, formula parser, solubility),
`styles-ch1/ch2/ch3-4/ch5-8.js` (one generator per style; `real` reproduces his question and the test checks its answer),
`ladders.js` (5+ step hint ladder per style; engine/hints.js accepts a `ladder`), `index.js` (`buildPracticeExam`). Runner:
`?sheet=practice-exam` (`&only=ex4`, `&chapters=5,6,7,8`); start buttons on Exam prep. Flags raised to Trey: SO₃ pi bonds (3 by
formal charge vs 1 by octet), Pb⁴⁺ valence electrons (0 vs 18), As vs Xe size order, Exam 4 Q18 unbalanced as printed, two wrong
keys on the Supplemental Instruction Exam 2 key (KBr -> Br₂ is 0.336 mol, not 0.67; the MgSO₄ hydrate data give ·4H₂O, not ·7H₂O).

**2026-10-27, Exam 3 (Mon 11-2, ch 1-6 cumulative) bank build.** Trey: heat math is the weak spot, ch 3-4 needs heavy review, ch 6 is
easy, and the national (ACS) exam is now the bar for every chapter (AGENT-PROMPT §9). Done: (1) wired `acs-ch00/01/03-*.js` into the barrel:
33 ACS-level templates had been committed in an unrelated AFOQT commit (73c1643) and NEVER imported, so no exam or gate could draw one;
sections assigned by `chem:tag-sections`, 8 ambiguous ones decided by hand. (2) `acs-exam3-heat.js`: 11 band-4/5 templates (metal-into-water
final T / initial T / specific heat, coffee-cup neutralization, bomb with water + bomb, thermochemical stoichiometry incl. limiting reactant,
ΔH°rxn from ΔH°f, ΔH°f back-solve, Hess from combustion data, reading a thermochemical equation), skill list from AcademiQ §5-3..5-6 worked
examples. New concepts `thermal-equilibrium-heat-transfer`, `coffee-cup-calorimetry` (5-4), `thermochemical-stoichiometry` (5-5), plus lesson
sections. (3) `acs-exam3-stoich.js`: 5 band-4/5 ch 3-4 templates. (4) `STUDIED_THROUGH_CHAPTER` 4 → 6. (5) selftest now FAILS a question
with fewer than 4 choices: `h.choices` silently drops duplicate distractors, and a 3-option item passed 8000 samples before. That surfaced 23
pre-existing templates that sometimes ship 3 options; they are on a dated `KNOWN_SHORT` ratchet list in `selftest.mjs` (19 more are 3-way by
design and allowed). Exam 3 pool: 223 templates, 49 ACS-level (was 0 ACS-level in ch 3-6). **Still thin at ACS level:** 5-3, 4-2, 4-3, 3-4
(one), all of ch 6 (Trey says ch 6 is easy, so deliberately last), 5-2 redox (course-only, no ACS equivalent).

Built 2026-08-28 at Trey's request: "Build a curriculum based on chem 1 for now, and then build
the repeatable quizzes for each curriculum, and then the base for the mass-review mass-study
version of tests." Mirrors AFOQT's proven gate → lesson → drill → mastery pattern (see
`afoqt/HANDOFF.md` and `afoqt/afoqtStorage.js`'s header), scoped to CHEM 1210 / Chem 1
(first-term general chemistry). Full architectural reasoning: `courses/PLAN.md`'s 2026-08-28
entry and the plan file this was built from.

## Why a separate module from AFOQT

AFOQT's real engine (`afoqt/engine/generator.js`, `drill.js`, `afoqtStorage.js`) carries a lot
of AFOQT-only machinery Chem doesn't need — figure-sharing (`SHEET_BITS`), `stretch`/ceiling
bands, miss-pool sibling/exact resurfacing, bank-mixing, composite/exam pacing. Bolting a fake
"CHEM" subtest onto AFOQT's registry would also corrupt `afoqt:coverage`/`afoqt:selftest`,
which are hardcoded to the 12 real AFOQT subtests. So this is a parallel, smaller module that
copies the *pattern*, not the code — same relationship Courses' Tier 2 generator already has to
AFOQT's (see `courses/DATA-MODEL.md`).

## Answering the "does AFOQT already have this" question

**Yes, and it was never a gap.** `afoqt/views/ChapterView.jsx`'s step 3 ("Drill") is explicitly
unlimited and untethered from the test-out gate — failing the gate never locks the Lesson or
Drill steps, both stay reachable and repeatable indefinitely. Chem's `ChemChapterView.jsx`
copies this exactly. No AFOQT change was needed; this was confirmed by reading the code, not
assumed.

## Folder map

```
courses/chem/
  PLAN.md                 — this file
  curriculum.js            — pure data: 9 chapters (Toolbox + Ch1-8), concepts, prereqs.
                             Concepts are grounded in the ACS study guide's own "Knowledge
                             Required" tags per Study Question — never the question text itself.
  lessons.js + lessons/*.md — one original lesson per chapter, ?raw-imported (mirrors
                             afoqt/curriculum/lessons.js)
  chemStorage.js           — progress: chapterState/recordTestOut/recordMastery/
                             MASTERY_THRESHOLD (0.80), local + Firestore (users/{uid}/chem/progress)
  ChemApp.jsx              — shell, context provider (mutate/recordRun), nested <Routes>
  engine/
    generator.js           — registerChemTemplate/generateChemInstance/h.choices — ported
                             subset of afoqt/engine/generator.js, 4-choice only, no sheet/
                             stretch/stemSpace/provenance
    drill.js                — buildChemDrill: distinct round-dealing + stem-dedup retry, no
                             miss-pool/bank-mixing/figures
    selftest.mjs            — plain-node QC: per-template sample check (valid/distinct choices)
                             + bidirectional concept coverage, mirrors afoqt:selftest/:coverage
    templates/<chapter>.js  — one file per chapter, self-registering; templates/index.js is
                             the barrel
  views/
    ChemCurriculumMap.jsx  — chapter list, lock/progress (mirrors CurriculumMap.jsx)
    ChemChapterView.jsx    — gate → lesson → drill → mastery (mirrors ChapterView.jsx)
    ChemDrillRunner.jsx    — runs one session; `chapter` param absent = cross-chapter (mirrors
                             DrillRunner.jsx, stripped of AFOQT pacing/sweep/composite bits)
    ChemPractice.jsx       — the "mass review" base: no chapter scoping, pulls from every
                             registered template. Deliberately NOT a timed exam simulator —
                             that's real scope for later, layered on top the way AFOQT's
                             ExamRunner sits on top of DrillRunner
  Chem.css                 — prefix chq-, inherits --tkb-* tokens (ported subset of Afoqt.css)
```

Routes (under `/TKB/courses/chem`, wired into `CoursesApp.jsx`): `/` (map), `/:chapterId`
(chapter), `/drill/run` (runner), `/practice` (mass-review config). Reachable from
`CourseDetail.jsx`'s "Study & quiz material" section when `course.code === 'CHEM 1210'`.

## STATUS BOARD

| Piece | Status |
|---|---|
| Engine (generator.js, drill.js, selftest.mjs) | ✅ DONE, verified against Toolbox chapter |
| Curriculum data (9 chapters, concepts grounded in the ACS guide) | ✅ DONE |
| Storage (chemStorage.js, local + Firestore) | ✅ DONE |
| Views + routes + CourseDetail link | ✅ DONE, manually click-tested (Playwright) end to end: link → map → chapter → lesson → drill → summary → mass review |
| Toolbox chapter content (8 templates + lesson) | ✅ DONE, authored directly, selftest-clean |
| Ch 1-8 content (templates + lessons) | ✅ **DONE 2026-08-28** — 88 templates total across all 9 chapters, selftest-clean at 10,000 samples/template, every concept covered both directions, verified end-to-end in a real browser (chapter view, lesson, drill, mastery, mass review). See "Content authoring notes" below. |

## Content authoring notes (2026-08-28)

All 9 chapters (Toolbox + Ch 1-8) are built: 88 templates, 9 lessons, every curriculum concept
tested by at least one template and every template's concepts declared by its chapter (no
orphans either direction — `selftest.mjs` enforces this structurally, same as `afoqt:coverage`).

**How it was built:** Toolbox authored directly first, to prove the pipeline end-to-end. The
remaining 8 chapters were dispatched to 8 parallel `sonnet`-model agents, each given: the exact
`Template`/`h.choices` contract, the worked Toolbox example, its chapter's real concept list
(grounded in the ACS study guide's own "Knowledge Required" tags — never the guide's question
text), and the same-difficulty/named-error-distractor/no-verbatim doctrine. **3 of 8 agents were
cut off mid-run by an account-level session usage cap** (unrelated to this task — a shared
resource limit, not a bug). Ch3, Ch4, Ch5, Ch7, Ch1 landed cleanly from their agents. Ch6 had a
complete, correct template file from its agent but no lesson (written directly afterward). Ch2
and Ch8 hadn't started writing at all when cut off — both were authored directly afterward,
same standard as everything else, then run through the same self-verification.

**A real, recurring bug worth flagging for future template authoring:** several early submissions
(both agent-written and hand-written) built a "wrong" distractor by taking the correct answer
string and mutating it with a regex — e.g. swapping which subshell owns a superscript, or
stripping `4s²` out of an electron configuration with a pattern keyed to ASCII `\d` digits. Two
concrete failures this produced, both caught only by actually printing generated instances and
reading them, never by the structural selftest:
1. A regex that consumed part of a Unicode superscript run but not all of it produced a visibly
   garbled string (`...4s²⁶`) — not a plausible wrong answer, just a typo-looking string.
2. A regex keyed to ASCII `\d` silently failed to match the Unicode superscript digits actually
   used (⁶⁷⁸...), so the "mutation" was a no-op — the distractor came out identical to the correct
   answer and got silently deduped away by `h.choices`, permanently losing that error-mode with
   no visible symptom (fewer choices than intended, not a crash).

**The fix, applied everywhere it was found:** hand-write the wrong string as its own explicit
value alongside the correct one, rather than deriving it by mutating the correct string at
runtime. This is slightly more typing per template but eliminates the entire bug class — a
selftest can confirm choices are *structurally* distinct, but it cannot tell a garbled string
from a real one, or notice that two strings that look different in source are byte-identical
once template-literal interpolation runs. **Read the actual generated output, not just the
selftest's exit code, before trusting a template that builds a distractor by transforming the
correct answer's string rather than stating it directly** — this cost real review time across
three separate templates in this one session.

## Known content gaps / deliberate scope cuts (✂️)

- **No figures.** All questions are text-only. Lewis structures, VSEPR geometry, phase
  diagrams etc. are described in words rather than drawn — a real constraint of the current
  engine, not an oversight. AFOQT's `render`/`Figure` system could be ported later if this
  becomes a real limitation, but wasn't built now (no request for it, and it's a genuinely
  separate chunk of work — see `afoqt/CLAUDE.md`'s figure-rendering notes for what that took).
- **Mass review has no timed-exam mode.** `ChemPractice.jsx` is deliberately just "the base" —
  question count + cross-chapter mixing, no clock, no per-subtest pacing simulation. Trey's own
  words: "the base for the mass-review mass-study version of tests." A stricter simulator is
  real, separate scope if he asks for it later.
- **Chem 2 (second-term material, Ch 9-16) is not built.** Trey scoped this explicitly to
  "chem 1 for now." The ACS guide's own chapter split (confirmed, `courses/PLAN.md`'s
  2026-08-28 entry) makes extending this to Chem 2 later a repeat of the same pattern, not a
  redesign.
- **No real captured questions (a "bank"), unlike AFOQT's 89 official OATTS items.** Every Chem
  question is procedurally generated from a template; there is no equivalent of AFOQT's
  hand-transcribed official-question bank. Not asked for, and the ACS guide's own SQ/PQ items
  are copyrighted commercial content — see courses/PLAN.md's 2026-08-28 entry for the "ruler,
  not corpus" handling that applies if this is ever revisited.

## Practice mode and the depth it needs (2026-11-02)

Trey asked for a "practice this" mode: from any test question, a set of 5 or 10 where the first half is the same
generator (starting with the exact question) and the second half tests the SAME SKILL with DIFFERENT generators.
Built: `engine/practice.js` (`buildPracticeSet`, `practiceDepth`), wired into `views/ChemDrillRunner.jsx` (the test
stays mounted underneath; "Back to the test" returns to the same question). Shortfalls are shown on screen, never hidden.

**Depth audit, Exam 3 scope (229 generators):** 72 have fewer than 5 sibling generators for their skill, so a
10-question set cannot fill its "different kind" half. Thinnest, all chapter 5-6 (siblings in brackets):
valence electrons (0), cation electron removal (0), paramagnetism (0), Zeff (0), oxidation number (0), first law (0),
absorption/emission (1), quantum numbers (1), electron configuration (1), atomic radius (1), ionic radius (1),
ionization energy (1), redox definitions (1), oxidizing/reducing agents (1), specific heat (1), q = mcΔT (1),
bomb calorimetry (1), Hess (1), then the 2-sibling heat skills (thermal equilibrium, coffee cup, thermochemical
stoichiometry, enthalpy of formation, energy per mole). Re-run with:
`node -e` over `practiceDepth(sectionsForExam('exam-3').map(s => s.section))`, or the vitest in `engine/practice.test.js`.

**Worklist (in order):** for each thin skill, map the family of question kinds a real exam asks (forward, inverse,
compare, classify, find-the-error, multi-step), then write generators to the question-engine-quality bar until every
Exam 3 skill has at least 5 sibling generators of genuinely different kinds. Never pad with reworded copies.

## Course chapters 9 (Gases) and 10 (Intermolecular Forces): built 2026-11-30

**Correction to the brief that started this:** the bank was NOT empty for these chapters. The ACS guide's "States of
Matter" chapter (`chem1-08-states-of-matter`) is course chapters 9 and 10, and `ch08-states-of-matter.js` already held
15 thin templates for it. Course chapters 9-10 are sections 9-2 to 10-4 in `syllabusMap.js`; those sections were just
under-filled (17 of 45 course gates fillable before, 24 after; ACS gates 1 before, 3 after).

Added 73 templates in `engine/templates/ch09-a-pressure.js` ... `ch09-f-kmt-effusion-real.js` (9-2 to 9-5, 45 templates)
and `ch10-a-imf.js`, `ch10-b-heating-curves.js`, `ch10-c-phases.js` (10-2 to 10-4, 28 templates), on three data modules
(`_gases.js` gas table and unit sets, `_reactions.js` balance-checked equations, `_imf.js` substances with real boiling
points and a rule predictor that is filtered by `agrees()`). Ten new concepts in `curriculum.js`, registered against the
sections in `syllabusMap.js`. Hints: `engine/hints.js` has new constants, relations and ladders for every new concept.
Lesson: `lessons/ch08-states-of-matter.md` gained a section for each. Pinned by `engine/templates/ch09-ch10-variety.test.js`
(tables balanced, distinct stems per generator, no NaN/Infinity, answer position moves).

**Method:** textbook first (AcademiQ ch09/ch10 section walk), the instructor's quizzes second, the ACS guide last and only for
operations the book teaches. Book answer keys that were wrong were flagged, not copied. The book's own phase-diagram
temperature readings disagree with real data, so phase questions are built only from the vapor-pressure data printed in the stem.

**Known gaps:** solids and unit cells (the book has no section on them; `chem1-08-bcc-density` stays the only one, 0 siblings),
gas collected over water (not in the book), the ACS gate for 9-2 (the ACS guide has no manometer item), ACS-band depth in
9-4, 10-2, 10-3 and 10-4 (5, 4, 5, 5 of the 6 needed), and the Maxwell-Boltzmann and vapor-pressure legacy templates still
have only 4 practice siblings. `STUDIED_THROUGH_CHAPTER` raised 6 -> 10 on 2026-12-06 (class finished ch 10; final 12-07),
so Exam prep and Quick Review now default to the Final. Not pushed as of that date.
