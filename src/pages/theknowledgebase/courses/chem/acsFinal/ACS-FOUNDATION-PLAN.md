# Plan: prove that every CHEM 1210 ACS-final question comes from a real ACS guide question

Drafted 2026-12-07, the morning of the CHEM 1210 ACS final (1 PM). **Status: approved and in progress; see the log in
section 9.**

**Trey's decisions (2026-12-07):**
1. No separate interim lock: *"just fix it all and we will push together."* Everything in this plan is built, then pushed
   once, together.
2. A version may NOT change which quantity is unknown (*"the pressure question is different style"*), and may not flip an
   extreme (highest to lowest, increasing to decreasing). Only substances, numbers and the small words that change with
   them.
3. **The practice exam (`practiceExam/`) and Quick Review / Exam prep (the textbook templates in `engine/templates/`) are
   left alone, by Trey's choice:** *"leave practice exam and quick review alone."* This plan covers the ACS final bank only.
4. The check of the 341 real questions (section 6) is done by Haiku agents at extra-high effort, and Opus follows up on
   every finding.
5. Also: *"get rid of the 31% of questions that dont closely match any acs guide"*, done the same day with the frame gate
   (section 9).

Terms used throughout:
- **ACS**: American Chemical Society. **The guide**: *Preparing for Your ACS Examination in General Chemistry*, 2nd edition
  (2018), Drive `SupplementalCourseDocs/CHEM1210/ACS_StudyGuide.pdf`, 209 pages.
- **SQ** is a worked Study Question in the guide and **PQ** is a Practice Question. **MO** means molecular orbital.
- **Real question**: a question transcribed from the guide. **Version**: a question made from one real question by
  changing only its substances or numbers. **Generator**: today's code that makes new questions for a topic.

## What "100% sure" will mean

Nothing will be sampled or estimated. Every claim below is either proven by a test that runs on every build, or checked
by reading and written down item by item, so any line can be re-checked later.

- **Proven by code, on every build:** every question on an ACS screen is a real question or a version of one named real
  question; a version's wording is its parent's wording with only the marked blanks changed; every answer recomputes to
  the guide's key for the guide's own values; no question exists without a parent.
- **Checked by reading and logged per item:** that each of the 341 real questions matches the printed guide page (the
  guide's text layer is a damaged scan, so this needs the page image), and that every substitute substance or number keeps
  the parent question's point. Code cannot judge the second one; section 5.5 says how it is covered.

## 1. Today, before the exam (no code change needed)

These serve only real guide questions:
- **"ACS practice final (70, real first)"** on the ACS final page: 70 of 70 questions are real (checked on three shuffles).
  It takes the first real question of each topic it picks, so a restart repeats most of the same questions in a new order.
- **A topic set no longer than the topic's real count.** The topic list shows "N real" for each topic (2 to 10, median 4),
  with "Guide's real questions first" selected. Anything past that count is generated.

Avoid these until the fix lands, because their questions are generated:
- **"ACS practice final (70)"** and **"ACS half final (35)"**: 0 of 70 questions are real.
- **"ACS practice final, paired (140)"** on the Exam prep page.
- **"Stuck? Practice this"** on any ACS question.

## 2. Decisions for Trey

1. **Interim lock (recommended: yes).** Until section 5 is built and audited, every ACS screen serves real questions only:
   generated versions are switched off, the 70- and 35-question finals draw from the 341 real questions, the paired final
   is hidden, and "Stuck? Practice this" says no guide-based versions exist yet. Cost: 341 questions in all, so a
   70-question final starts repeating after about five sittings. It is a small change and needs your "push" to go live.
2. **What a version may change.** My reading of your rule: only substances, numbers, and the small words that must change
   with them (a/an, is/are, singular/plural). Two cases need your call:
   - Flipping the extreme: "highest" to "lowest", or "increasing" to "decreasing" order.
   - Changing which quantity is unknown: the guide asks for the new volume, and a version asks for the new pressure.
     Today's code allows this (header of `acsFinal/index.js`). Under your rule I would forbid it unless you say otherwise.
3. **Scope.** This plan covers the ACS final bank only. The practice exam (built from your instructor's study guides) and
   Quick Review and Exam prep (built from the textbook chapters) are not ACS-based by design. Do you want the same proof
   there, with each question traced to the real question it came from?
4. **Order (recommended).** Section 6 runs first, because it checks the foundation: the 341 real questions themselves.

## 3. What went wrong

### The question Trey sent
"Using a molecular orbital diagram, what is the bond order for O₂⁺?" The guide has no O₂⁺ question. Its MO questions are:
- SQ-13: He₂²⁺ and He₂, with the diagrams given in the question;
- PQ-29: "According to MO theory, F₂ would …";
- PQ-30: "Using an MO diagram (π2p below σ2p, as for N₂), what is the bond order for [N₂]⁻?"

The generator for that topic made up its own questions. It picked one of three question kinds and one of 17 molecules and
ions, and it left out the orbital order that PQ-30 states. The result was a question the guide never asks, which cannot be
answered without a diagram that was never shown. On 2026-12-07 the generator's stem got the orbital order added
("(σ2p below π2p, as for O₂)") as a stopgap. That does not fix the cause, and the O₂ family would still change the
point of PQ-30.

### The cause in the code
- `siblingQuestion()` in `acsFinal/index.js` calls each generator with no guide question attached (`style.gen(h, null)`).
  The generator chooses its own question kind and substance, and nothing ties the result to a specific guide question.
- The tests (`acsFinal.test.js`) check that generated questions are well formed: four distinct options, no "NaN". They
  also check that the generator reproduces the guide's answer for the 123 real questions that name generator settings.
  **No test compares a generated question's wording with any guide question**, and the other 218 of the 341 real
  questions have no proof that their generator asks the same thing.
- The six generators switched off on 2026-12-06 were found by reading samples by eye. That catches the worst cases, not
  all of them, which is how this one got through.

## 4. How big the problem is (measured 2026-12-07)

To re-run the measurement: `node scripts/chemAcsFrameAudit.mjs`.

- 86 topics, 341 real questions, 145 generators (6 switched off, 139 in use).
- The main "ACS practice final (70)": 0 of 70 questions are real. Ten-question topic sets across all 86 topics: 341 of
  860 questions are real.
- The wording check is a prototype. It takes 300 draws from each generator and compares every generated stem with the
  real questions of the same generator, after blanking substances, numbers and words like highest/lowest. The score runs
  from 0 (nothing shared) to 1 (same). At a 0.6 cutoff there are **17,883 distinct generated questions: 12,291 are close
  to a guide question and 5,592 (31%) are not close to any.**
- Eight generators never produce a close question: t5 excess ions, t8 ideal gas from mass, both t8 single-gas-law
  generators, t8 gas stoichiometry yield, t8 Maxwell-Boltzmann curves, t8 Graham's law ratio, and t8 dispersion reasoning.
- **The prototype is a smoke alarm, not proof.** It passed "Using a molecular orbital diagram, what is the bond order for
  H₂?" at 0.67, the same kind of question that started this. That is why the fix does not rely on a similarity score.

| Real guide question | What the generator asked instead |
|---|---|
| PQ-8: "A sample of gas occupies 3.00 L at 1.00 atm. What volume will it occupy at 1.45 atm and the same temperature?" | "A helium balloon holds 0.256 mol of gas in 2.42 L. More helium is added, to 0.593 mol … What volume does the balloon now have?" (a different gas law) |
| PQ-20: "Why is the boiling point of Br₂ higher than that of Cl₂?" | "The boiling points of the alkanes CH₄, C₂H₆, C₃H₈ and C₄H₁₀ increase steadily … What is the best explanation?" |
| PQ-19: "The radii of the ions in this series decreases because" (Na⁺, Mg²⁺, Al³⁺) | "In which atom does a 4p electron experience the greatest effective nuclear charge, Z_eff?" |
| SQ-13: bond orders of He₂²⁺ and He₂, diagrams given | "What are the bond orders of N₂⁺ and Li₂?" (no diagrams, no orbital order) |
| PQ-16: four gases on one speed plot | "Two curves are drawn for the same amount of C₂H₄ at two temperatures. How do the areas under the two curves compare?" |

## 5. The fix: one real question in, versions of that question out

### 5.1 The rule the code will enforce
Every question on an ACS screen is one of two kinds, and the code can build nothing else:
1. **A real question** exactly as printed: the stem, the four choices in the guide's order, the guide's answer letter, and
   its page number. The only allowed difference is a figure written out in words where the guide prints a drawing. Each
   such description is listed and checked against the page.
2. **A version of one real question** (its *parent*): the parent's stem with only marked blanks (*slots*) filled
   differently. Everything outside the slots is the parent's text, character for character. The choices keep the
   parent's format (four numbers with the same unit, four formulas, four statements), and each wrong choice is a named
   mistake.

### 5.2 Data: a `clone` block on every real question
Each of the 341 real questions gets one of two things. The first is `clone: null` with a one-line reason, meaning no
substitute keeps the point and the question stays real-only. The second is a block like this (an example, not a decided pool):

```js
clone: {
  frame: 'Using an MO diagram (π2p below σ2p, as for N₂), what is the bond order for {species}?',
  slots: {
    species: { pool: ['N₂⁺', 'C₂⁻', 'B₂⁻'], why: 'π2p-below-σ2p diatomic ions: same orbital order, same counting as [N₂]⁻' },
  },
  guide: { species: '[N₂]⁻' },
  solve: (v) => ({ right, wrong: [{ value, error }] }),   // reuses today's generator math where it is correct
}
```

The O₂ family cannot go in that pool, because its orbital order differs. That is the judgment section 5.5 makes per item.

### 5.3 One door
A single function, `makeVersion(item, values)`, is the only code that can create a generated ACS question. It fills the
parent's frame, calls `solve`, and stamps `acs.parent = item.ref` and the page. `siblingQuestion`, `acsVariants`,
`topicQuestions`, `buildAcsFinal`, `buildAcsFinalPaired` and `buildTopicSet` all go through it. Once every real question
has its `clone` block, the free-running generators (`styles` and their modes) and the `OFF_FRAME` list are deleted.

### 5.4 Proof tests (in `npm test`, and run before every build)
1. **Transcription:** every real question has `page` and a `verified` record from section 6. A missing record fails.
2. **Answer key:** every real question's answer letter matches the guide's answer key, with the key's page recorded.
3. **Round trip:** the frame filled with the guide's own values reproduces the guide stem exactly. `solve` with those
   values gives the guide's answer, and its choices match the guide's.
4. **Frame lock:** every screen's builder runs over 500 seeds. Every generated question must have a parent, its stem must
   equal the parent's frame filled with its own slot values, and every slot value must come from that slot's pool.
5. **No orphans:** every question any builder emits is a real question (by `ref`) or a version (by `parent`).
6. **Answerable without a picture:** a stem that mentions a diagram, drawing, plot or "shown" must include a written
   description of the figure or state what it shows, as PQ-30 states the orbital order. This catches the O₂⁺ kind of defect.
7. **Choice format:** a version's four choices take the same form as its parent's.
8. **Review lock:** every `clone` block has a line in `acsFinal/REVIEW-LOG.md` (section 5.5) carrying a hash of the block.
   Editing a block after its review fails until it is reviewed again.

Build gate: `package.json` `prebuild` runs the ACS tests, so a deploy cannot ship a failing bank. Check on the first
deploy that Vercel installs vitest for the build.

### 5.5 What code cannot prove, and how it is covered
Code proves that a version is its parent's text with only the slots changed. It cannot prove that every value in a pool
keeps the parent's point. O₂⁺ in PQ-30's pool would pass every test above and still change the orbital order. So:
- Every slot carries a written `why`.
- Every pool is reviewed once. The reviewer reads the parent and at least 10 versions, or all of them if there are fewer,
  and logs the item, date, reviewer, versions read and verdict in `acsFinal/REVIEW-LOG.md`.
- The runner labels every ACS question "Real ACS question PQ-30, guide page N" or "Version of PQ-30 (guide page N): only
  the species changed", so Trey can check any question against the guide in seconds.

## 6. Check the foundation first: the 341 real questions

The guide's text layer is a damaged scan, for example "cesmm" for cesium, "CI-" for Cl⁻, and choice C missing from PQ-22.
Text matching alone cannot prove a transcription, so:
1. Render each guide page that holds a question or an answer key to an image, with the pdf-parse recipe in
   `src/pages/theknowledgebase/CLAUDE.md`. Images go to the scratchpad, never the repo.
2. For each of the 341 real questions, compare the stem, the four choices, their order and the answer letter with the page
   image. Record `page` and `verified: { date, by }` on the item, fix any transcription error, and list every fix.
3. For each figure written out in words, check the description against the drawing.
4. Check every answer letter against the guide's answer key pages, not against our own explanation.

Done when: every real question carries `page` and `verified`, proof tests 1 and 2 pass, and the list of fixes is in
section 9 of this file.

## 7. Work packages for agents

Limits from Trey's rules: at most two agents at once, normally one. Sonnet builds, and Opus designs and audits. Agents save
to the real file after every item, with the tests passing at every save. Opus audits every line against the real output
before anything is reported done.

| # | Package | Who | Needs | Done when |
|---|---|---|---|---|
| A | Section 6 for the Toolbox and ACS chapters 1-4 | Sonnet agent 1 | Decision 4 | All items there verified, tests 1-2 pass |
| B | Section 6 for ACS chapters 5-8 | Sonnet agent 2 | Decision 4 | Same |
| C | `clone` schema, `makeVersion`, proof tests 3-8, build gate, the parent/page label; pilot on t7-mo and t8-gas-laws | Opus designs, one Sonnet agent builds | A and B for the pilot topics | Pilot passes; Trey reads 20 versions of each pilot and approves |
| D | `clone` blocks for every real question, one ACS chapter per package, one topic at a time | Sonnet, at most two at once | C approved | Every item has `clone` or `clone: null` with a reason, tests green |
| E | Pool review and `REVIEW-LOG.md` | Opus | Each finished D chapter | Every `clone` block logged |
| F | Delete the free generators, `OFF_FRAME` and the interim lock; re-measure depth per item; update docs | Sonnet, audited by Opus | All of D and E | No `style.gen(h, null)` anywhere; counts reported per item |

**Checklist given verbatim to every agent:**
1. Never write a question the guide does not ask. A version changes only slot values; the text outside the slots is the
   guide's text, character for character.
2. A slot pool may hold only values that keep the parent's method, number of steps and trap. Write the reason in `why`.
   If no substitute keeps the point, set `clone: null` and give the reason.
3. Before writing any pool, fill the frame with the guide's own values and confirm it reproduces the guide stem exactly.
4. The answer comes from `solve`, and `solve` with the guide's values must give the guide's key.
5. Wrong choices are named mistakes in the parent's format, never filler.
6. If the stem depends on a figure, the stem states what the figure shows.
7. Save the real topic file after each item. Run `npx vitest run src/pages/theknowledgebase/courses/chem/acsFinal` after
   each topic. Never leave a file failing.
8. Name units every time: "real questions", "items with versions", "distinct versions of PQ-30". Never just "questions".
9. Do not touch the practice exam, Quick Review, Exam prep or anything under AFOQT.

### Builder brief for package D (given verbatim to each building agent)

You are rebuilding real ACS guide questions in the CHEM 1210 ACS-final bank so that every generated question is the
guide's own question with only marked blanks changed. Trey, the student: "I want to know with 100% surety every single
question is based on a real ACS question."

Read first, in full: `acsFinal/clone.js` (the schema in its header), then these finished examples, and copy their style:
- `t5-solutions.js`, topic `t5-dilution`: SQ-4 (same four choices for every version, `explain`), PQ-8 and PQ-10 (numbers;
  the distractor formulas were worked out from the guide's own wrong choices), PQ-9 (`ownDistractors` with a reason).
- `t7-bonding.js`, topics `t7-mo`, `t7-hybridization`, `t7-resonance`: species tables, derived description slots,
  `clone: null` with `cloneWhy`.
- `t8-states.js`, topic `t8-gas-laws`: a grammar slot (`A`/`An`), a fixed number kept out of the slots on purpose.

For every real item of every topic you are given (skip topics where every item already has a `clone` key):
1. Write `frame`: the item's `stem` with ONLY the variable parts replaced by `{slots}`. Every other character stays.
   Allowed slots: substances, numbers, and words that must change with them (a/an, singular/plural, a figure
   description that follows the substance). Never a slot that changes which quantity is unknown, flips an extreme
   (highest/lowest, increasing/decreasing), adds or drops a sentence, or changes the kind of question.
2. Give each slot `pool` (strings), `num: [min, max, decimals]` or `from: (v) => ...`, and a `why` that says why every
   value keeps the guide question's method, number of steps and trap. Keep numbers in the guide's own style and range.
3. `guide`: the values that reproduce the guide stem. The test requires `fillFrame(frame, guide) === stem` exactly.
4. Choices: if the guide's four choices fit every value, omit `solve` and give `explain` when the explanation names the
   substance. Otherwise write `solve(v, h)` returning `{ right, wrong, explanation }`. Reuse the topic's generator math
   (`style.gen(h, { ...item.p, ...values })`) where it is correct, but the wrong choices must REPRODUCE THE GUIDE'S OWN
   FOUR CHOICES for the guide values: work out the formula behind each guide distractor (see PQ-8: 0.333, 2.82 and 4.18
   are M₂ ÷ 10, V₁/V₂ × 10 and M₁V₂/V₁ ÷ 10). Only if a guide distractor follows no rule, set `ownDistractors: '<reason>'`
   and use named mistakes in the guide's format.
5. If no substitute keeps the point (one drawn molecule, one specific diagram, a fact about one named thing), set
   `clone: null` and `cloneWhy: '<one sentence>'`. That is a correct answer, not a failure.
6. Do every item of a topic, save the file, then run `npx vitest run src/pages/theknowledgebase/courses/chem/acsFinal`.
   Never leave a file failing. A topic that honestly cannot deal 20 questions goes into `THIN` in `acsFinal.test.js`
   with a comment giving its numbers (as t7-resonance does); never widen a pool past the guide's point to reach 20.
7. Read your output: `node <scratchpad>/showClones.mjs <topic-id>` prints five versions of each item. Check the chemistry
   of every right answer, the grammar, and that no distractor is absurd. Fix what you find.
8. Do not edit any item's `stem`, `choices` or `answer`, and do not edit `index.js`, `clone.js` or the tests except `THIN`.
   If you think one of them is wrong, say so in your report.
9. Report per topic: items with versions, items with `clone: null` (and why), questions the topic deals when asked for 40,
   and anything you are not sure of. Units every time: "real questions", "versions", never just "questions".

## 8. Keeping it fixed

- Proof tests 1 to 8 run in `npm test` and before every build.
- A new real question cannot be added without `page`, `verified`, and either `clone` or `clone: null` with a reason.
  The tests fail otherwise.
- The rule is one dated line in `src/pages/theknowledgebase/CLAUDE.md`, pointing here.
- The runner's parent/page label lets Trey check any question himself.
- Depth after the fix will drop where pools are restricted. If a topic gets thin, the answer is more guide-faithful slot
  values, never a new kind of question. Depth is reported per real question as "distinct versions".

## 9. Log

- 2026-12-07: plan drafted. Measurement script `scripts/chemAcsFrameAudit.mjs` added. Stopgap: the MO bond-order stem
  in `t7-bonding.js` now states the orbital order (not committed).
- 2026-12-07: **frame gate live in code** (`acsFinal/frame.js`): `siblingQuestion` drops
  any generated question scoring under 0.6 against the real questions of its generator (the 5,592 of 17,883 measured in
  section 4) and records the closest real question as `acs.parent`. "Stuck? Practice this" matches only the parent of the
  question on screen. When a topic runs short, the guide's own questions fill the finals. Topics left under 20 questions:
  t8-gas-laws (3 real, 5 versions), t7-hybridization (4 real, 7 versions), t7-resonance (3 real, 13 versions); they are
  pinned in `acsFinal.test.js` (`THIN`) and come first in the rebuild. A new test checks that every generated question on
  every screen names a parent and passes the gate against it. The gate is a similarity score, not proof: the clone
  rebuild (section 5) replaces it.
- 2026-12-07: section 6 started: two Haiku agents (extra-high effort) checking items against page images; results in the
  session scratchpad as `acscheck/results-A.jsonl` (Toolbox and chapters 1-4, 177 items) and `results-B.jsonl`
  (chapters 5-8, 164 items).
- 2026-12-07: **section 6 done.** All 341 real questions checked against page images: every answer letter matches the
  guide's key. Claude (Opus) re-read every flagged item on the page and fixed 22 real transcription errors. The worst:
  Ch 7 SQ-5, where our choice A described the guide's right answer (D), so the question had two right answers; Ch 4 SQ-7
  choice C (counts that did not conserve nitrogen); Ch 5 PQ-2 (three of four counts wrong); Ch 7 PQ-8 and PQ-10 (lone
  pairs and unpaired electrons misdescribed); Ch 7 PQ-19 (the wrong angle named). The record is `verified.js` (page,
  key page, status `matches` 271 / `fixed` 22 / `accepted` 48, and the quoted difference), and `verified.test.js` fails
  if a real question has no record or its key letter differs. "Accepted" means the only differences are drawings written
  in words, corrected misprints (Plank's, then/than, phosphorous) or punctuation.
- 2026-12-07: **package C finished, D under way.** Schema extended with `choice: true` slots (a fixed stem asked about
  different compounds). Two versions with the same stem and answer count once. All ten remaining chapter 5 topics
  rebuilt by Claude (Opus): 38 of 41 real questions have exact versions; SQ-5 (a particle drawing), SQ-8 (HF's one-atom
  anion) and PQ-30 (statements about one reaction) have none, with reasons. t5-weak-acids is thin (10). Two Sonnet
  builders started on Toolbox-Ch 4 and on the rest of Ch 6-8, with section 7's checklist and brief verbatim.
- 2026-12-07: build gate: `npm run build` now runs `chem:acs-proof` (the acsFinal tests) first. Each runner question
  shows its source above the stem: "Real question: ACS study guide Ch 5 PQ-8, page 70 of the PDF" or "Version of ...".
- 2026-12-07: **PAUSED by Trey. Resume here.** acsFinal suite green (1,583 tests). Nothing committed or pushed.
  - **Done (every real question has `clone` or `clone: null`):** Toolbox, Ch 1, Ch 2, Ch 5, Ch 6, Ch 7, Ch 8.
    Ch 6-8 audited by Claude (Opus): five versions of every question read. Fixed: substances whose numbers did not fit
    them (acetylene and methanol heats, ammonium nitrate's molar heat, ammonia and hydrazine ΔH°f now near the real
    values); ranges that gave two significant figures; "a 11 L vessel"; "The guide draws" / "In the guide's phase
    diagram" in stems shown to students (now "The figure shows" / "In the phase diagram").
  - **Not started:** Ch 3 (`t3-mole.js`) and Ch 4 (`t4-stoich.js`). The builder's notes for Ch 3: PQ-3's 12.1 g follows
    no rule (needs `ownDistractors`); PQ-2 can only give two right answers (H₂, CH₄), so it will be thin; the guide's key
    uses rounder constants on SQ-3 (437.15), SQ-5 (72.0), PQ-5 (6.80×10²³) and PQ-17 (0.9980).
  - **Not yet audited by Claude:** Toolbox, Ch 1 and Ch 2 (Sonnet builder's work). Check its flagged points: t0 SQ-1
    "The product hc is" slot; t0 SQ-6 double rounding; pruned hc / dipole / speed-of-sound pools; Ch 1 isotope masses
    and percents and Ch 2 radii and ionization energies typed from memory; t2 PQ-19 has a wrong choice that may also be
    true; t2 SQ-8 and PQ-16 pools widened. Thin: t1-abundance and t1-groups deal 22 of 40, t2-ion-config 26.
  - **Wording left to fix:** "(The guide shows ...)" still appears in the stems and frames of t0-sigfigs SQ-2 and PQ-3,
    t0-classify SQ-7, PQ-14 and PQ-15, t1-avg-mass PQ-16 and t7-hybridization PQ-24 (scratchpad `guideWords.mjs` lists them).
  - **Then package F** (section 7): delete the free generators, `OFF_FRAME`, the frame gate and `siblingQuestion`;
    re-measure depth; update the docs; run the chem tests and `npx vite build`; push only when Trey says "push".

## Files

- `acsFinal/index.js`: the builders (`siblingQuestion`, `acsVariants`, `topicQuestions`, `buildAcsFinal`,
  `buildAcsFinalPaired`, `buildTopicSet`).
- `acsFinal/t0-toolbox.js` to `t8-states.js`: the real questions and today's generators.
- `acsFinal/acsFinal.test.js`: today's tests.
- `views/ChemAcsFinal.jsx` (final buttons and topic sets), `views/ChemExamPrep.jsx` (paired final button),
  `views/ChemDrillRunner.jsx` (the runner and "Stuck? Practice this").
- `scripts/chemAcsFrameAudit.mjs`: the measurement in section 4.
