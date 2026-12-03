// Barrel: every chapter's templates self-register on import. Mirrors afoqt/templates/index.js.
import './toolbox.js';
import './ch01-atomic-structure.js';
import './ch02-electronic-structure.js';
import './ch03-mole-calculations.js';
import './ch04-stoichiometry.js';
import './ch05-solutions-aqueous-1.js';
import './ch06-heat-enthalpy.js';
import './ch07-structure-bonding.js';
import './ch08-states-of-matter.js';

// Exam 1 review sheet from the instructor (2026-09-09): the gaps his own Ch 1-2 Review
// surfaced that nothing in the bank could ask. See rev1-ch00-toolbox.js's header.
import './rev1-ch00-toolbox.js';
import './rev1-ch01-atomic-structure.js';

// Gaps found by auditing the bank against his ACTUAL assigned textbook (AcademiQ), rather than
// against the ACS study guide the first 88 templates were built from.
import './academiq-ch01-essential-ideas.js';

// Built from his OWN GRADED QUIZZES (Canvas attempt reviews). Highest-fidelity source there
// is - his instructor's actual wording, distractors and marked answers. Read that file's header
// before opening those PDFs: they have no text layer and the questions start on page 3.
import './quiz-ch01-observed.js';

// Exam 2 (ch 1-4): AcademiQ ch 3-4 end-of-section exercises with CORRECTED keys, plus generated
// templates for the ch 3-4 skills nothing could ask. Read that file's header before trusting a
// book answer key.
import './academiq-ch03-ch04.js';

// His REAL Ch 1-2 items (graded AcademiQ quizzes, the professor's review sheet, the book's Ch 2
// exercises), recovered from an unpushed 2026-09-08 session. See that file's header.
import './real-items-ch01-ch02.js';

// ACS-level (bands 4-5) companions for toolbox, atomic structure and the mole. Written 2026-09 but
// never imported until 2026-10-27, so Exam prep and the ACS gate could not draw a single one.
import './acs-ch00-toolbox.js';
import './acs-ch01-atomic-structure.js';
import './acs-ch03-mole-calculations.js';

// Exam 3 (ch 1-6, cumulative), 2026-10-27: ACS-level heat math (his named weak spot) and ACS-level
// ch 3-4 review. The national exam is the bar; his professor's quizzes are the floor.
import './acs-exam3-heat.js';
import './acs-exam3-stoich.js';

// Exam 3, 2026-11-02: generators modelled on his graded Quiz 19 (6-3/6-4) and Quiz 20 (6-5),
// new elements/numbers/wording every draw, never the quiz items themselves.
import './quiz-ch06-observed.js';

// Course chapters 9 (Gases) and 10 (Intermolecular Forces), 2026-11-30, for the ACS final. Walked section by
// section from AcademiQ ch09/ch10, then the syllabus's Ch 9 lecture objectives, then the ACS States of Matter
// chapter. Each file's header lists the textbook operations it covers. All register under
// chem1-08-states-of-matter (the ACS chapter that holds both course chapters).
import './ch09-a-pressure.js';
import './ch09-b-gas-laws.js';
import './ch09-c-ideal-gas.js';
import './ch09-d-density.js';
import './ch09-e-mixtures-stoich.js';
import './ch09-f-kmt-effusion-real.js';
import './ch10-a-imf.js';
import './ch10-b-heating-curves.js';
import './ch10-c-phases.js';
