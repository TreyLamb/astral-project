# BIOL 1610 (College Biology I, Utah Valley University, Spring 2027): project document

**Stage:** Every exam built and merged to main, so it is live (2026-12-22): banks for chapters 1-17 and 19
(555 Biology 2e questions), a quiz for every chapter, Exams 1-4 (each in a chapters-only and a cumulative version) and
the final (cumulative, and an "Exam 4 chapters only" version), on the shared runner. Chapters 9, 16, 17 and 19 are quiz
only, labelled "not covered yet" (Trey, 2026-12-22: "Continue building the rest then merge to main"). Next: the study
guides (section D) and the real syllabus. This file is the plan and the requirement list; read it first in
any session that touches Biology 1610. The orchestrator tracks it in Drive `_Orchestrator\PORTFOLIO.md`.

## What Trey asked for (2026-12-14, his words)

> "This semester I will be taking 'biology 1610'. When we did my coursework for micro2060 and chem 1210 I realized there's
> so much extra coursework/textbooks publicly available. Instead of using our own engines I want you to find those public
> books and use questions from them to build quizzes. I don't have my syllabus yet, so follow whatever openstax or whatever
> the norm looks to be for a class like this to set a skeleton for what chapters I might cover in the semester. The goal will
> be to setup all quizzes, exams, in advance so after every chapter and set of chapters I can continually quiz myself. We
> won't have a curriculum. I do want a study guide made. Common terms/knowledge, things to know that will be on the
> quizzes/finals. The thing I will study BEFORE I take quizzes or exams. The size will need tailored to whatever the next
> size quiz/exam/midterm etc is. I don't know if exams will be cumulative or only certain sections, like microbiology was."
>
> "We should be using the similar layout to the chem quizzes/exams but the problem is every course has a different version
> of the test! That's a problem that needs fixed because ALL quizzes/exams across everything in the TKB/AFOQT should have 90%
> similar style of quizzes/exams. So I want each quiz/exam type to be documented with all their different features so we
> can decide which features should go into a default quiz."

## End point (proposed, waiting for Trey's yes)

Before the first week of Spring 2027 classes: every chapter in the skeleton has a study guide, a chapter quiz, and every
unit exam and the final exist in both a "these chapters only" and a "cumulative" version, all run on the ONE default quiz
runner, all from real published questions with their source shown. **How we check it:** a test lists every chapter and
exam in `syllabusMap` and fails if any has no study guide, no quiz or too few real questions; Trey takes one chapter quiz
on his iPhone and one on his PC.

## Requirements (each one is checked off only against the real output)

### A. Question sources: real published questions, not our engines
- [ ] **Many public sources from the start, never one book.** Every chapter's bank pulls from every source that covers it
      (open textbooks, past exams, practice exams, concept inventories, see "Sources"). Trey, 2026-12-14: *"that's why we
      are supposed to be pulling from multiple sources."* **No AI-written questions and no generated variants** (Trey:
      "instead of using our own engines").
- [ ] Each question carries its provenance: book, edition, chapter, section, question number or page, URL, license.
- [ ] The source is shown on every question and in each study guide (book or exam, and a link).
- [ ] The live openstax.org edition may be used, including its odd-numbered student answers to cross-check keys (Trey,
      2026-12-14: its AI clause *"doesn't apply to what we are doing"*; this is his own study, not resale).
- [ ] Exact wording is kept. Quoting is required for coursework (TKB rule: `courses/AGENT-PROMPT.md` §2 rule 5); the
      AFOQT "no verbatim commercial text" rule does not apply here.
- [ ] **Every answer key is checked against the chapter text before it ships** (CHEM 1210's AcademiQ keys were wrong on 17
      items; Microbiology 2060's derived key was wrong 6 of 39; the Wayne State sample exam's own key is wrong on 2 of 44).
      Questions with no published answer are worked out by agents from the chapter text, cross-checked against OpenStax's
      odd-numbered answers where they exist, and checked by me. A doubtful key is flagged, never shipped silently.
- [ ] **Written-answer questions are saved, not dropped and not built yet** (superseded 2026-12-22 for the book's Critical
      Thinking and Visual Connection questions: they are built as self-marked written questions, see "Exam 1, what was built") (Critical Thinking, MIT and Davidson exam
      questions, AP free response). They go in one list per chapter so Trey can read them and decide whether his tests get
      written questions, or whether they are swapped for multiple choice or another type (Trey, 2026-12-14: *"save these for
      later i want to see them and think about it"*).
- [ ] Questions that need a figure ship with the figure (openly licensed, credited) or are left out and listed.
- [ ] Free and account-free only. A source that needs a free account, an instructor login or a key is listed for Trey to
      decide, never used or dropped silently. $0 a month.
- [ ] Counts are reported in exact units: written bank items per chapter, items per quiz, sittings before a repeat. A
      chapter too thin to fill its quiz without repeats is reported as a gap with a plan to fill it from a second source.

### B. Chapter skeleton (until the syllabus arrives)
- [ ] A chapter list for a first-semester majors biology course, from UVU's own course record where public and from
      comparable schools' syllabi otherwise (section "Chapter skeleton" below).
- [ ] Grouped into units the way such courses usually split their exams (about 4 midterms plus a final).
- [ ] One file decides chapters, units and exam scope (a `syllabusMap.js` like CHEM 1210's), so the real syllabus is a
      one-file change.
- [ ] Never default a study surface to chapters the class has not reached (TKB rule; `STUDIED_THROUGH_CHAPTER`).
      Later chapters stay reachable, labelled "not covered yet".

### C. Quizzes and exams, set up in advance
- [ ] A quiz for every chapter.
- [ ] A unit exam for every group of chapters, in two versions: **these chapters only** and **cumulative** (new chapters
      weighted about double, the CHEM 1210 rule), because we do not know which kind his exams are.
- [ ] A final exam, cumulative, plus a "last unit only" version.
- [ ] Sizes chosen to match the real thing once the syllabus says; until then, defaults stated in the skeleton below.
- [ ] Every quiz and exam can be retaken with a fresh draw where the bank is deep enough, and says so when it is not.
- [ ] A direct, obvious Start button from the Biology 1610 page for every quiz and exam.

### D. Study guide (what he studies BEFORE a quiz or exam)
- [ ] One study guide per chapter: key terms with definitions, the core facts and processes, the figures that matter, and
      the things the questions actually test.
- [ ] **Bidirectional with the questions:** every fact a quiz question tests appears in that chapter's guide, and the
      guide flags which items are tested (TKB doctrine rule 2, no orphans either way).
- [ ] Sized to the next assessment: a chapter guide for a chapter quiz; a unit guide (the chapter guides tightened, not
      just stapled together) for a unit exam; a cumulative guide for the final.
- [ ] Spell out every acronym at first use; full sentences; no shorthand.
- [ ] Delivered as a PDF in Drive `SupplementalCourseDocs\BIOL1610\`, opened on his PC with Start-Process (Trey decided
      2026-12-14: PDFs).
- [ ] Built with the `study-guide` skill (user-level, `C:\Users\Trey\.claude\skills\study-guide\`, started 2026-12-14 at
      Trey's request: *"we need to start a skill builder for making them so they are accurate for what is needed"*). Every
      correction he makes to a guide goes into that skill's `references/lessons.md` the same turn.

### E. One default quiz runner across TKB, AFOQT and every course
- [ ] Every existing quiz, exam and drill surface documented with every feature it has, side by side:
      `src/pages/theknowledgebase/docs/QUIZ-RUNNERS.md`.
- [x] Trey picks which features go into the default quiz from that document. (2026-12-20, `docs/QUIZ-RUNNERS.md` "Decided")
- [x] One shared runner built from the AFOQT `DrillRunner` / `ExamRunner` pattern (root CLAUDE.md rule), with the
      course-specific pieces (reference sheet, HELP ME link) as options, not as forks.
- [x] Biology 1610 is built on the shared runner from day one. CHEM 1210, Microbiology and AFOQT move onto it after, one
      at a time, each with its tests passing (order and timing for Trey to decide).
- [ ] The house rules every runner already owes: Back/Next and arrow keys, change an answer, a 5-7 step hint ladder that
      never states the answer, no letter hotkeys, nothing fires on Ctrl/Cmd/Alt, hotkeys off while typing, a results screen
      with every question, his answer, the right answer and the explanation, works on iPhone Safari at phone width.
- [x] A test that fails if a quiz surface is built outside the shared runner (so "every course has a different test"
      cannot come back).

### F. Process
- [ ] When the syllabus arrives: update `syllabusMap`, re-scope every exam, resize guides and quizzes, record the exam
      format (cumulative or not, question count, time) here.
- [ ] Book entries go into Drive `_LearningSources\sources\biology.md`; the full research goes into
      `_ResearchLibrary\Biology_1610_Public_Sources\`.
- [ ] Batch the work and push only when Trey says "push".

## Chapter skeleton (until his syllabus arrives)

**Basis.** UVU's 2026 BIOL 1610 Master Course Syllabus names OpenStax Biology 2e and lists its topics in this order:
biochemistry, water, the four macromolecules, membranes, cell structure, DNA replication, central dogma, enzymes,
photosynthesis, respiration, mutations, mitosis, meiosis, genetic crosses and pedigrees. It gives no exam count; one 2025 UVU
section had 4 non-cumulative midterms and a cumulative final (search snippet only). Comparable Biology 2e courses run 3-4
unit exams plus a final, usually cumulative. Full research: Drive
`_ResearchLibrary\Biology_1610_Public_Sources\FINDINGS.md`. Chapter numbers are Biology 2e's.

| Assessment | Chapters (Biology 2e) | Default size until the syllabus says |
|---|---|---|
| Chapter quiz, each chapter below | one chapter | 10-15 questions (UVU calls these "module quizzes", 35% of the grade) |
| Exam 1: chemistry of life and the cell | 1 The Study of Life, 2 Chemical Foundation, 3 Macromolecules, 5 Plasma Membranes, 4 Cell Structure | up to 50 (depth permitting) |
| Exam 2: DNA and the central dogma | 14 DNA Structure and Function (replication, repair), 15 Genes and Proteins (transcription, translation, mutations) | up to 50 |
| Exam 3: energy | 6 Metabolism (enzymes, ATP), 8 Photosynthesis, 7 Cellular Respiration | up to 50 |
| Exam 4: division and inheritance | 10 Cell Reproduction, 11 Meiosis, 12 Mendel, 13 Modern Inheritance | up to 50 |
| Final | everything above (cumulative) and an "Exam 4 chapters only" version | up to 100 |
| Possibly covered, labelled, never default | 9 Cell Communication, 16 Gene Expression, 17 Biotechnology, 19 Evolution of Populations (the course description names evolution) | chapter quizzes only |

Each unit exam exists twice: "these chapters only" and "cumulative" (new chapters weighted about double).

**What UVU's outcomes say the questions will look like** (beyond multiple choice): label diagrams (protein structure levels,
replication fork, transcription and translation, pedigrees, membrane parts), fill in a monomer / bond / polymer / function
table for each macromolecule, Punnett squares, and "predict what happens if this part is altered". The study guides must
cover these, and the bank should include the book's Visual Connection questions for the diagram skills.

## Sources

- **Main source: OpenStax Biology 2e, the CC BY 4.0 copy on LibreTexts**
  (`bio.libretexts.org/.../General_Biology_2e_(OpenStax)`). Checked 2026-12-14: every chapter there has Key Terms, Chapter
  Summary, Visual Connection, Review (multiple choice, 4 options) and Critical Thinking questions, with no answers on the page.
  About 10-26 review questions per chapter (agent counts: ch 1 = 12, ch 2 = 10, ch 3 = 17).
- **The live openstax.org edition** is usable too (Trey's decision). It also holds the odd-numbered student answers.
- **Answer keys:** none on the pages. OpenStax gives students the odd-numbered answers; even-numbered ones are
  instructor-only, so agents work those out from the chapter text and I check them.
- **Every other source, all used together** (research 2026-12-14, Drive `_ResearchLibrary\Biology_1610_Public_Sources\`):
  - Past and practice exams with keys: MIT OpenCourseWare 7.012, 7.013, 7.014, 7.016 (written, multi-part, harder);
    Davidson College BIO 111 (Exams 1-3 with keys, 1998-2020, essay style); Wayne State sample exam (44 multiple choice,
    two keys wrong); University of Central Arkansas practice exam (50 multiple choice, non-majors, about 15 in our
    chapters); CLEP Biology sample (9); AP Biology free response with scoring guidelines (2023-2026).
  - Open textbooks (`01_Open_Textbooks.md`): OpenStax Biology 2e (about 288 multiple choice, 216 written, 53 figure
    items, chapters 1-17 and 19); OpenStax Biology for AP Courses (harder; ch 3 alone has 38 multiple choice); OpenStax
    Concepts of Biology; LibreTexts sets with answers printed on the page (Wolfe ch 3 and 11, Aptekar ch 6-8, Holmberg ch 7);
    Thompson Rivers University Human Biology ch 4 answers.
  - To check next: Lumen Learning Biology for Majors I and II banks (620 and 1,268 multiple choice, course-system import
    files; whether they download without an instructor account is unverified); OER Commons "Biology I: Test Bank
    Questions" (100+ items); the OpenStax Student Solution Manual (odd answers).
  - Need an account or request (Trey decides, not used): HHMI BioInteractive Assessment Builder (verified educator, 790+
    items); Meiosis Concept Inventory and Genetics Concept Assessment (request from the authors); LibreTexts ADAPT.
  - Ceiling only: USA Biology Olympiad open exams 2003-2012 with keys.
- **The catch:** the university exams are mostly written answers, so they feed the saved written-question list rather than
  multiple-choice depth. Multiple-choice depth comes mainly from the textbooks.
- Excluded: paid "test bank" uploads ($0 rule); Khan Academy (not copyable).

## Phases

0. **Done 2026-12-14:** research, this requirement list, the quiz-runner comparison (`docs/QUIZ-RUNNERS.md`).
1. **Default quiz runner.** Trey picks the features; build one shared runner; a Biology page with Start buttons.
2. **Question bank.** A script copies each chapter's questions word for word from the CC BY copy into one data file per
   chapter, with provenance. Keys worked out from the chapter text and checked; doubtful keys flagged. Depth report per
   chapter, thin ones filled from the sources above. (Haiku agents may do the copying; I audit every chapter.)
3. **Assessments.** `syllabusMap.js` with the skeleton; chapter quizzes, both versions of every unit exam, the final.
4. **Study guides.** Per chapter, then per exam, then the final; PDF in Drive `BIOL1610\`.
5. **Syllabus day.** Re-map chapters and exams, resize, record the exam format here. Trey takes one quiz on iPhone and PC.
6. **After Biology works:** move CHEM 1210, then AFOQT, onto the shared runner, one at a time (Trey sets the order).

## Decided (Trey, 2026-12-14)

1. **License clause:** not a concern for his own study; use the live openstax.org book and the copies alike.
2. **Answer keys:** agents work out the answers with no published key; cross-check against OpenStax's odd-numbered answers.
3. **Written-answer questions:** saved in a list for him to read; he decides later whether tests get them or replacements.
4. **The lab (BIOL 1615):** he is taking it; built once Canvas opens.
5. **Study guides:** PDFs, built with the new `study-guide` skill.
6. **Fix the runner defects:** done 2026-12-14 (see `docs/QUIZ-RUNNERS.md` section 3).
7. **Default quiz features** (2026-12-20): see `docs/QUIZ-RUNNERS.md` "Decided". Chapter weighting is part of an exam's
   definition (Phase 3), not a runner feature, so the "new chapters weighted about double" lines above become each
   cumulative exam's `weights`.

## Phase 1, what was built (2026-12-20, branch `claude/shared-quiz-runner-bky32o`, not pushed to main)

- `theknowledgebase/quiz/`: `quizDefaults.js` (locked rules, default flags, course rules), `questionFormat.js` (the
  question format; `topic` and `source` required), `buildRun.js`, `quizStore.js` (resume, miss pool), `notation.js`,
  `QuizRunner.jsx` + `.css`, `quiz.test.js`, `QuizRunner.render.test.js` (taps through practice, exam, the start
  screen and resume in jsdom); `theknowledgebase/quizSurfaces.test.js`. Not yet tried by hand on an iPhone or PC.
- `courses/biol1610/`: `course.js` (college + science: HELP ME and the reference sheet), `quizzes.js`, `bank/ch01.js`
  (7 Biology 2e chapter 1 Review Questions, wording checked against the LibreTexts copy; a runner check, not the bank),
  `BiologyReference.jsx` (genetic code and metric prefixes, a starter), `Biol1610Page.jsx`, `Biol1610Quiz.jsx`.
  Routes `/TKB/courses/biol1610` and `/TKB/courses/biol1610/quiz/:quizId`; a Biology 1610 button on the courses page.

## Exam 1, what was built (2026-12-22, branch `claude/project-thread-ea9zqf`, on top of the Phase 1 branch)

Trey, 2026-12-22: *"do up to exam 1 ... in addition to any practice exams we have to work off of it is also built off of
in-chapter 'critical thinking questions' (or similar) and end of chapter questions (or similar)."*

- **Bank:** `bank/ch01.js`-`ch05.js`, every Visual Connection (the in-chapter figure questions), Review and Critical
  Thinking question of Biology 2e chapters 1-5, copied word for word from openstax.org through the browser (the shell
  cannot reach openstax.org or LibreTexts; WebFetch will not quote whole pages). Provenance in `bank/source.js`.
  | Chapter | Review (multiple choice) | Visual Connection | Critical Thinking | Total |
  |---|---|---|---|---|
  | 1 | 12 | 3 (1 multiple choice, 2 written) | 8 | 23 |
  | 2 | 10 | 3 (1 multiple choice, 2 written) | 6 | 19 |
  | 3 | 17 | 3 written | 15 | 35 |
  | 4 | 21 | 3 written | 19 | 43 |
  | 5 | 17 | 3 written | 14 | 34 |
  | All | 77 | 15 (2 multiple choice) | 62 | 154 (79 multiple choice, 75 written) |
- **Written questions are a question type now** (`format: 'written'` in `quiz/questionFormat.js`): he types an answer,
  opens the model answer and marks himself "I had it" or "I missed it"; that mark is the score and feeds the miss pool
  and the topic ranking. This replaces the earlier "save written questions, don't build them" line in section A, on
  Trey's 2026-12-22 ask. The written questions are the book's own words; their model answers are written for this tool.
- **Keys:** worked out from the chapter text (openstax.org prints no answers; the odd-numbered student answers were not
  reachable). Flagged doubtful: ch 4 Review 18 (glycosylation disorders, RER or Golgi), `doubtfulKey: true`.
- **License:** the live openstax.org edition is CC BY-NC-SA 4.0 since its Jul 22, 2026 notice (the LibreTexts copy is
  still CC BY 4.0); the source line says so.
- **Quizzes** (`quizzes.js`): chapter quizzes ch1-ch5, 15 per run; Exam 1 (chapters 1-5), 50 per run, 10 written
  (`writtenShare: 0.2`, an exam-definition setting in `buildRun`, a default until the syllabus says). Exam 1's "these
  chapters only" and "cumulative" versions are the same set, so there is one Exam 1.
- **Practice exams:** none copied yet. The MIT OpenCourseWare exams (CC BY-NC-SA) that touch chapters 2, 3 and 5 are
  multi-part written problems built on drawn structures, and the shell cannot reach ocw.mit.edu. Wayne State, the
  University of Central Arkansas practice exam and CLEP carry no open license, so they stay off this public site.
- **Tests:** `quiz.test.js` checks the bank against the book's numbering (every question present), the written format
  and Exam 1's mix; `QuizRunner.render.test.js` now answers both kinds. Not run in the cloud session: the repo's
  dependencies were not installed there. Data and `buildRun` were checked with plain Node.

## Exams 2 and 3, what was built (2026-12-22, same branch)

Built the same way as Exam 1 (every Visual Connection, Review and Critical Thinking question, copied from openstax.org).
| Chapter | Review (multiple choice) | Visual Connection | Critical Thinking | Total |
|---|---|---|---|---|
| 6 | 12 | 3 written | 9 | 24 |
| 7 | 14 | 3 written | 10 | 27 |
| 8 | 17 | 3 (2 multiple choice, 1 written) | 13 | 33 |
| 14 | 17 | 3 written | 17 | 37 |
| 15 | 15 | 3 written | 11 | 29 |
| Banks so far | 155 | 30 (4 multiple choice) | 119 | 304 (159 multiple choice, 145 written) |

- **Exams:** Exam 2 (chapters 14-15) chapters-only is 40 questions, not 50: the two chapters hold 32 multiple choice, so
  40 keeps the one-fifth written mix; it goes to 50 once a second source deepens them. Exam 2 cumulative (chapters 1-5
  and 14-15), Exam 3 (6-8) and Exam 3 cumulative (1-8, 14-15) are 50, 10 written. Cumulative versions weight their new
  chapters double per question (`weights`), so new chapters fill about 45 percent of a run instead of their share of
  the bank.
- **Doubtful keys added:** ch 14 Review 6 (transformation versus transduction in "all of the above"), ch 14 Review 15
  (DNA pol I or II), ch 15 Review 14 (methylation versus nucleotide modification). Each explanation says why.

## Exam 4, the final and the not-covered chapters, what was built (2026-12-22, same branch, then merged to main)

| Chapter | Review (multiple choice) | Visual Connection | Critical Thinking | Total |
|---|---|---|---|---|
| 9 (not covered yet) | 18 | 4 (2 multiple choice, 2 written) | 14 | 36 |
| 10 | 25 | 2 (1 multiple choice, 1 written) | 18 | 45 |
| 11 | 17 | 1 written | 11 | 29 |
| 12 | 17 | 3 written (Visual Connection 2 left out) | 13 | 33 |
| 13 | 10 | 2 (1 multiple choice, 1 written; Visual Connection 2 left out) | 2 | 14 |
| 16 (not covered yet) | 19 | 3 written | 18 | 40 |
| 17 (not covered yet) | 18 | 3 (1 multiple choice, 2 written) | 10 | 31 |
| 19 (not covered yet) | 12 | 3 written | 8 | 23 |
| All banks | 291 | 51 (9 multiple choice) | 213 | 555 (300 multiple choice, 255 written) |

- **Left out:** ch 12 Visual Connection 2 and ch 13 Visual Connection 2 only work with their figure (a Punnett-square
  drawing and a gene map), which the bank does not carry (`CH12_LEFT_OUT`, `CH13_LEFT_OUT`; the test knows them). Ch 16
  Review 17 points at a pre-mRNA drawing; its exon and intron lengths are written into the stem.
- **Exams:** Exam 4 (chapters 10-13) and Exam 4 cumulative (1-8, 10-15) are 50, 10 written. The final is 100 (20
  written) over every exam chapter, weighted evenly. The final's "Exam 4 chapters only" version is 80, not 100: chapters
  10-13 hold 71 multiple choice. Chapter 13's quiz is 14, the whole chapter. Chapters 9, 16, 17 and 19 have quizzes but
  are on no exam; the page lists them under "Not covered yet".
- **Doubtful keys added:** ch 9 Review 9, ch 10 Visual Connection 2, ch 16 Review 12, ch 17 Review 8, ch 19 Review 6.
  Each explanation says why.

## Open questions for Trey

1. What a Biology reference sheet should hold (the starter has the genetic code and metric prefixes).
