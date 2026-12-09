# ACS final bank (acsFinal/)

Built 2026-12-02 for the CHEM 1210 ACS final (syllabus: Mon 2026-12-07, 1 PM; Trey said on 12-08 it is the next day,
Wed 12-09; ACS first-term exam, 70 questions in 110 minutes).
Trey: every question must be a real ACS study-guide question or a sibling in the identical ACS frame and difficulty;
pick one topic, pick how many questions; hints on every question.

- Source: Drive `SupplementalCourseDocs/CHEM1210/ACS_StudyGuide.pdf`, first-term chapters only
  (Toolbox + Ch 1-8 = course chapters 1-10). PDF page = printed page + 6 or + 7 (check the page footer).
- One file per ACS chapter (`t0-toolbox.js` ... `t8-*.js`). A TOPIC = one worked Study Question + the Practice
  Questions the guide lists under it. Each topic: `items` (real questions, guide order, guide's A-D order and key)
  and `styles` (generators, `gen(h, p)` -> `{ stem, right, wrong, explanation }`, plus `ladder`).
- An item with `p` is reproduced by its generator; `acsFinal.test.js` checks the generator's answer equals the guide's
  key. Items whose keyed value used rounder constants than the exam table carry a written `explanation` instead.
- Numbers use the ACS exam's periodic table (`acsMass`/`acsMolar` in common.js), not the course table.
- A style with a bounded real-data space declares `space: n` (never padded with invented facts).
- UI: `views/ChemAcsFinal.jsx` at `/TKB/courses/chem/final`; runner sheets `acs-topic` and `acs-final` in ChemDrillRunner.

Checks: `npx vitest run src/pages/theknowledgebase/courses/chem/acsFinal` (real keys, 400 sibling draws per style,
20 distinct questions per topic, 5+ hints per question, 70-question final).

## Status
- Done: Toolbox (7 topics), Ch 1 (9), Ch 2 (11), Ch 3 (8), Ch 4 (7), Ch 5 Solutions (11), Ch 6 Heat (9).
  Figures added 2026-12-08 to every guide figure item in Toolbox-Ch 5 (Ch 3 and Ch 6 have none); drawing them exposed
  wrong choice texts in t5 PQ-2, t4 SQ-7 and t1 SQ-1 (fixed, keys unchanged). `excess-ions` keyed 4 BaCl₂ + 4 Na₂SO₄
  as an excess (read the product's "+ 2NaCl" as a coefficient); fixed and pinned by an independent-key test.
- Ch 7 Bonding (13 topics): done and wired in 2026-12-08. Every item re-checked against guide pp. 88-95; the guide's
  drawings are figures (`FIG` in `t7-bonding.js`), with picture choices for SQ-5, SQ-9, PQ-8, PQ-10 and PQ-24.

## Figures (2026-12-08)
Trey: *"my test has NO figures. For questions that might have figures, put some in there."* An item may carry
`figure` (drawn above the stem) and `choiceFigures` (one per choice, guide order); a generator may return `figure` and
`choiceFigs: { [choiceText]: fig }`. Figures are plain JSON (saved runs live in localStorage), drawn by
`views/ChemFigure.jsx` (kinds: mol, panels, mb, phase, vp, particles, cell, mo, overlap, levels, boxes, cylinder).
Draw what the guide draws, including lone pairs it leaves off. The test renders every figure of every real item and
25 siblings per style. Preview PNGs before shipping: a figure that renders is not the same as a figure that is right.
- Ch 8 States of Matter (course ch 9-10): no file yet. Until it exists, gases/IMF/phases are only in the course engine
  (`engine/templates/ch08-*`, `ch09-*`, `ch10-*`), reached from Exam prep with the Final scope.
