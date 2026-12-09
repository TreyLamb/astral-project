# ACS final bank (acsFinal/)

Built 2026-12-02 for the CHEM 1210 ACS final (syllabus: Mon 2026-12-07, 1 PM; Trey said on 12-08 it is the next day,
Wed 12-09; ACS first-term exam, 70 questions in 110 minutes).
Trey: every question must be a real ACS study-guide question or a sibling in the identical ACS frame and difficulty;
pick one topic, pick how many questions; hints on every question.

**The standard for every question (Trey, 2026-12-06):** a question is either a real ACS study-guide question, or a version
of one. A version keeps the guide question's wording and its question type, and changes only up to three variables, such
as the element, the substance or the numbers. Wording changes only to fit those variables. Changing the question type or
the point it tests is not allowed, and neither is a style invented for the bank. Examples Trey gave: "Which compound
contains a +1 ion?" (only the compounds change); "Bromine occurs naturally as a mixture of two isotopes..." (the element,
and the two masses, change). Styles with no real guide item behind them were removed on 2026-12-06 (six in t8-states.js).

- Source: Drive `SupplementalCourseDocs/chem/acs exam study guide 2nd edition.pdf`, first-term chapters only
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

- 2026-12-04 (Trey): do not rebuild what exists. Before writing a generator, check `engine/templates/` for the same
  chapter (`ch07-structure-bonding.js` has 13 templates, `ch08-states-of-matter.js` 15, and `acs-ch00/01/03`,
  `acs-exam3-heat/stoich` and `ch09/ch10` already exist). Import and reuse them; add only the ACS-guide items they do not cover.
  `t7-bonding.js` was written as a parallel bank with its own generators and has not been rebuilt on those templates.
- An item can be checked three ways: `p` (the generator reproduces the guide's key), `calc` (the key is recomputed from the
  guide's own givens, within 0.6 % and no other choice fits; used for items whose frame is an engine template), or a written
  `explanation` only (conceptual items, checked by hand against the guide's own worked answer).

## Status
All nine first-term chapters are in and `npx vitest run src/pages/theknowledgebase/courses/chem/acsFinal` is green.

| Chapter | Topics | Guide items | Generators | Built from |
|---|---|---|---|---|
| Toolbox | 7 | 22 | 15 | written for this bank |
| Ch 1 Atomic structure | 9 | 39 | 21 | written for this bank |
| Ch 2 Electronic structure | 11 | 41 | 15 | written for this bank |
| Ch 3 Mole | 8 | 38 | 14 | written for this bank |
| Ch 4 Stoichiometry | 7 | 37 | 10 | written for this bank |
| Ch 5 Solutions | 11 | 41 | 12 | written for this bank |
| Ch 6 Heat | 9 | 39 | 11 | written for this bank |
| Ch 7 Bonding | 13 | 43 | 14 | written for this bank (parallel to `ch07-structure-bonding.js`, not rebuilt on it) |
| Ch 8 States of matter | 11 | 41 | 39 | 27 engine templates reused, 12 written |

Ch 8 (`t8-states.js`, guide pages 97-110): every SQ and PQ is an item with its printed choices and key. Reused from
`engine/templates/` through `reuse()`: 26 from `ch09-*.js` and `ch10-*.js` plus `chem1-08-mole-fraction-pressure`. Not reused:
the other `ch08-states-of-matter.js` templates (they deal 2 or 3 choices, or fewer than 30 different questions). Written (12):
ideal-conditions wording, speed-curve labels, hydrogen-bond picture, dipole-dipole compounds, lowest or highest boiling
point, vapor pressure curves, atoms per unit cell, density from a unit cell, class of a solid, pressure change at constant
temperature, name of a change of state, named point of a phase diagram. Of the 41 items, 12 are pinned to a generator
(`p`), 11 are recomputed (`calc`) and 18 are conceptual with a written explanation. The guide's figures are described in
words (not yet drawn; see Figures below).
- Toolbox-Ch 5: figures added 2026-12-08 to every guide figure item in Toolbox-Ch 5 (Ch 3 and Ch 6 have none); drawing them exposed
  wrong choice texts in t5 PQ-2, t4 SQ-7 and t1 SQ-1 (fixed, keys unchanged). `excess-ions` keyed 4 BaCl₂ + 4 Na₂SO₄
  as an excess (read the product's "+ 2NaCl" as a coefficient); fixed and pinned by an independent-key test.
- Ch 7 Bonding: every item re-checked against guide pp. 88-95 on 2026-12-08; the guide's drawings are figures (`FIG` in `t7-bonding.js`), with picture choices for SQ-5, SQ-9, PQ-8, PQ-10 and PQ-24.

## Figures (2026-12-08)
Trey: *"my test has NO figures. For questions that might have figures, put some in there."* An item may carry
`figure` (drawn above the stem) and `choiceFigures` (one per choice, guide order); a generator may return `figure` and
`choiceFigs: { [choiceText]: fig }`. Figures are plain JSON (saved runs live in localStorage), drawn by
`views/ChemFigure.jsx` (kinds: mol, panels, mb, phase, vp, particles, cell, mo, overlap, levels, boxes, cylinder).
Draw what the guide draws, including lone pairs it leaves off. The test renders every figure of every real item and
25 siblings per style. Preview PNGs before shipping: a figure that renders is not the same as a figure that is right.
Open: Ch 8's figures (Maxwell-Boltzmann curves, vapor pressure curves, unit cells, phase diagram, H-bond picture) are
still words; `ChemFigure` already has the `mb`, `vp`, `cell` and `phase` kinds for them.
