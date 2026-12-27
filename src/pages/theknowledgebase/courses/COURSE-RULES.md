# Course rules (reference)

Read before you build or extend a course question bank, or change a course test screen.
Moved word for word from `src/pages/theknowledgebase/CLAUDE.md` on 2026-12-23 to cut what loads on every request.

---

## Course docs and instructor handouts

**Full Courses docs live IN the courses folder, not under `docs/`:**
`courses/PLAN.md` (live handoff state) and `courses/DATA-MODEL.md` (architecture/reasoning) —
read `PLAN.md` first. Unlike AFOQT, these sit next to the code they describe rather than in a
sibling `docs/courses/` folder (that folder still exists only for the unused `repo-doc` content
convention — see `DATA-MODEL.md`'s Content Strategy section).

ℹ️ **An instructor's own review handout is the highest-value document in the folder — treat it
as an exam blueprint, not as more notes.** Added 2026-09-09 after CHEM 1210's "Ch 1-2 Review"
(`SupplementalCourseDocs/CHEM1210/IMG_0008.jpg`, `IMG_0009.jpg`) turned out to surface **fifteen skills
the 88-template chem bank could not ask at all** — acid nomenclature, accuracy vs. precision,
counting significant figures, squared-unit conversion, the law of definite proportions, ionic
vs. molecular classification, and more. A bank built from a textbook's chapter structure will
look complete and still miss most of what one instructor actually asks. Work an item at a time,
map each new template back to its numbered question in a header comment (see
`courses/chem/engine/templates/rev1-ch00-toolbox.js`), and check every item against the bank
before assuming it is covered. Figures on such a sheet can be asked in prose — Trey, 2026-09-09:
*"dont worry about making particle diagrams. questions related to mixtures, pure substances,
etc replace those."*

## 🔴 BUILD ORDER: textbook → instructor material → ACS. Never ACS-first.

Trey's standing instruction, 2026-10-06. Build a course bank in three layers, **in this order**:

1. **The textbook chapters, alone.** He has **two versions of the book**. That is enough on its
   own to enumerate the skills and build a test — do it *before* opening anything else. Verbatim:
   *"even without info from the ACS study guide or my instructor you HAVE the chapters from two
   versions of the book, you SHOULD be able to build your own test."*
2. **Instructor material** — his quizzes, exams, review handouts. These **fine-tune and build on**
   layer 1: they calibrate wording, emphasis and difficulty. They do not define the territory.
3. **The ACS study guide, LAST.** Only once layers 1–2 have established the real subject/skill map
   can ACS content be layered on *"without adding things that are unrelated."*

**Why the order is the whole point.** The first 88 chem templates were built ACS-first and it
failed twice over: **(a)** the ACS study guide's chapter numbering **does not match his course's
chapters**, so the bank was scoped to the wrong chapters outright (see "Scope by BOOK SECTION, not
ACS chapter" above); **(b)** with no text-derived skill map to judge against, there was no basis
for deciding whether an ACS topic was even relevant. An instructor review handout later surfaced
**15 skills the 88-template bank could not ask at all**. Trey's verdict: that is a **failure of the
build method**, not an interesting fact about handouts. A topic list names *domains*; only the
chapter text enumerates the *operations* a student performs — and an operation is what a question
actually tests.

**ACS is still the highest source of truth for the FINAL**, which really is an ACS exam. ACS
content is not unwelcome — it is just last. For each chapter test he wants to be
**OVER-prepared**: ready for the instructor's version *and* an ACS version of the same material.

**The mechanical method for layer 1:** walk the assigned text section by section and list every
operation the student is asked to perform. Worked examples and end-of-section exercises are the
highest-signal source — they are literally the question shapes the instructor writes from. Diff
that list against the bank; every uncovered operation is a gap by construction rather than by luck.

⚠️ **A bank built from a STANDARDIZED-exam study guide is not aligned to the
instructor's own midterms, even when the course ends in that standardized exam.** Found
2026-09-09 auditing chem. CHEM 1210's final really is an ACS exam, so building the first 88
templates from the ACS study guide's topic lists was defensible — but the four midterms are
written by the instructor against **his own textbook** (AcademiQ, exported to
`SupplementalCourseDocs/CHEM1210/_academiq/`, 10 chapters / 55 sections / 748k chars), and
nobody had ever checked the bank against it. Reading ONE section of it (§1-6) against the bank
turned up three more untested skills, one of which (`reading an instrument to one estimated
digit`) was **taught by our own lesson and tested by nothing** — an orphan under Doctrine rule 2
that hid because it shares the `significant-figures` concept id with the arithmetic rules.
Audit against the actual assigned text, section by section, before believing a coverage number.

🔴 **His Canvas quiz PDFs ARE the best source in the project — and the questions start on
PAGE 3.** Six graded attempt-reviews in `SupplementalCourseDocs/CHEM1210/`, carrying the
instructor's exact wording, his exact distractors, the marked correct answer AND per-distractor
feedback. Two traps stack, and hitting both got them written off as empty on 2026-09-09:

1. **There is no text layer.** `extractBook.mjs` returns ~8 characters per page. That looks like
   a broken extraction, not a scanned page.
2. **Pages 1-2 really are empty.** They are the Canvas quiz header plus an unrendered `<iframe>`
   onto `learn-ai-DanielScott26.replit.app`, complete with an "if the embed is blocked, open it
   here" link. Rendering only the first pages — and then generalising from one file to all six —
   produces a confident, wrong "these contain no questions".

**Read them as images from page 3:** `PDFParse().getScreenshot({first, last, scale: 2})`, write
each page to a PNG, then Read the PNGs (the recipe in the "PDF pages DO render" section below).
An ink-coverage check is a cheap triage — header pages sit near 1%, question pages 2.5-7%.
The filenames mislead too: `q3.1-3.pdf` is **Quiz 3 covering Sec 1-6**, not chapter 3. All six
are Exam 1 material (Sec 1-4 through 1-7). Everything harvested from them lives in
`courses/chem/engine/templates/quiz-ch01-observed.js`, mapped question by question.

**The wider lesson:** “this source is empty/unavailable” needs the same standard as the root
CLAUDE.md’s external-data rule — check every page of every file before saying it, and never
generalise from one sample.

🔴 **NEVER default a study surface to material the class has not reached.** Trey,
2026-09-09, after Quick Review served him a mole question the week of an exam on chapters 1-2:
*"quick-review should ONLY be chapters i've studied. make a note or something. i'm so tired of
repeating this."* He had said it before, in effect, and it kept coming back because each surface
was scoped separately.

- **`STUDIED_THROUGH_CHAPTER` in `courses/chem/syllabusMap.js` is the single source of truth.**
  Bump it as the term moves; `currentExamId()`, `isAheadOfClass()` and `studiedChapters()` all
  derive from it. Do not add a second place that decides this.
- **Every new study surface must default through it.** Quick Review defaults to
  `currentExamId()`; Exam prep is explicitly scoped by the user. A surface that defaults to "all
  chapters" is a bug, not a neutral choice.
- **Ahead-of-class material stays reachable, always labelled, never default.** Nothing is
  censored - the options are there, marked "not covered yet", under their own opt-in group.
- **Scope by BOOK SECTION, not by ACS chapter.** The ACS chapter list does not line up with his
  course's chapters, so "chapter 1" in the curriculum map is not his chapter 1. `sectionsForExam()`
  is the correct filter.

⚠️ **A misfiled concept is invisible to both QC scripts.** `mole-definition` sat under
`chem1-02-electronic-structure` at section 6-4 (Electron Configurations) until 2026-09-09 - the
mole is book section 3-2. `chem:selftest` and `chem:coverage` only ask whether a concept has SOME
chapter and SOME section, never whether it is the RIGHT one, so it passed everything for weeks
and leaked into runs scoped near chapter 2. When a question shows up somewhere it does not
belong, suspect the concept's coordinates before suspecting the drill logic.

🔴 **`courses/AGENT-PROMPT.md` is the binding manual for ingesting new course material** —
notes, slides, quizzes, exams, textbook chapters that Trey drops into
`G:\My Drive\SupplementalCourseDocs\`. Read it in full before processing a single document.
It carries the intake pipeline, the paragraph-classification taxonomy (what becomes a
question vs. what gets dropped), the required formats for the schedule / chapter guide /
exam guide, the template + fact-row contracts, the per-course dossiers (CHEM's two-audience
ACS-vs-instructor split, MICR's missing answer keys), and the dated format traps — including
that **`.gdoc` files cannot be read at all** and must be exported first. A short pointer copy
sits in the Drive folder as `README-FOR-AGENTS.md`.

## Preferences moved here from PREFERENCES.md (2026-12-02)

- (2026-11-17) **A test built from his study guides is organised by QUESTION STYLE, not by guide.** His exams are cumulative, so
  the same kind of question shows up on several guides. Each distinct style gets exactly 3 questions (his real one + 2 of the
  identical frame with new numbers/substances), no matter how many guides asked it. Trey: *"if 2 exams cover the same topic, just
  give me 3 questions for that, so 3 questions instead of 6."* Implemented in `courses/chem/practiceExam/` (one style = one
  generator; its test pins every style to 3 questions and the real question's answer).
- (2026-12-06) **A course test shows right or wrong the moment he taps an answer, and stays on that question.** Only the tapped
  choice lights up (green right, red wrong); the right answer is never revealed when he is wrong. `courses/chem/views/ChemDrillRunner.jsx`,
  the "Check each answer" switch (on by default); answers stay changeable. His words: `LESSONS.md` here.
- (2026-12-06) **Mid-test reference sheet: about 80% of the screen, centred, closes on a tap outside, periodic table first** (`chq-ref-panel`).
- (2026-12-06) **Every test has one-click "Copy question" on the live question and "Copy question and answer" on each missed question
  in the results** (the AFOQT pattern). Chem: `ChemDrillRunner.jsx` (`questionText`).
- (2026-12-06) **"Stuck? Practice this" (5 or 10 versions) on every question a template can generate**, ACS final and practice exam
  included; a shortfall shows on the label. Fixed real questions (Exam 2 review) say they have no generator. `ChemDrillRunner.jsx`, `ChemResources.jsx`.
- (2026-12-06) **Periodic table alternates:** one entry each in `PERIODIC_TABLES` (`ChemResources.jsx`), file in `public/chem/`; an outside
  table shows its licence `credit` (CC BY-SA needs it); only ship a table whose licence is confirmed on its file page, else ask first.
- (2026-12-07) **Practice exam order:** every style's a/b/c questions stay together, in a/b/c order, and the styles are shuffled
  as blocks on each restart (`practiceExam/index.js`). Enforced by `practiceExam/order.test.js`. Trey: *"it definitely does not have
  the first 2 questions paired. they are not the same type of question at all."*
- (2026-12-07) **ACS final: every question is a real guide question or a version of ONE named guide question with only its
  marked slots changed, proven by tests on every build, never by sampling.** Trey: *"I want to know with 100% surety every
  single question is based on a real ACS question."* Plan and status: `courses/chem/acsFinal/ACS-FOUNDATION-PLAN.md`.
  Until it is built, treat every generated ACS question as unproven. A version never changes which quantity is unknown and
  never flips highest/lowest. **Trey's choice (2026-12-07): the practice exam and Quick Review / Exam prep are left alone**
  (*"leave practice exam and quick review alone"*); this standard is for the ACS final bank only.
