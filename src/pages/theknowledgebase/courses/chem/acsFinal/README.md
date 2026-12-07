# ACS final bank (acsFinal/)

Built 2026-12-02 for the CHEM 1210 ACS final (Mon 2026-12-07, 1 PM; ACS first-term exam, 70 questions in 110 minutes).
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
- Ch 7 Bonding: `t7-bonding.js` is written (13 topics) but NOT imported in `index.js`, because wiring it in fails 9
  checks (2026-12-06): formal-charge PQ-6 generator gives NH₄⁺ where the guide keys CO (a wrong answer); sigma-pi
  deals 2 choices for zero-π molecules (ethanol); mo deals 3 (H₂ / He₂²⁺); formal-charge, resonance, bond-enthalpy and
  bond-strength make 13-26 distinct siblings where 30 are required. Fix those, then import `TOPICS_T7`.
- Ch 8 States of Matter (course ch 9-10): no file yet. Until it exists, gases/IMF/phases are only in the course engine
  (`engine/templates/ch08-*`, `ch09-*`, `ch10-*`), reached from Exam prep with the Final scope.
