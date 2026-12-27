# LESSONS: TheKnowledgeBase (TKB)

The stories behind rules in `CLAUDE.md` next to this file. Read one only when its rule is unclear. Never loaded by itself.

## Why the AFOQT rules exist: the polluted ASVAB deck

The ASVAB deck here was polluted by bulk import and **Trey stopped using the tool**:

- **258 of 786 ASVAB questions are junk**: Open Trivia DB / Trivia API / MMLU imports.
  *"What are male cows called?"* is filed under Physical Science. A **1,199-character AP
  Physics C** oscillator problem is filed under Mechanical Comprehension.
- ~60 core questions are **misfiled** (electronics/biology under `arithmetic-reasoning`);
  12 "arithmetic reasoning" questions contain **no digits**.
- `difficulty` was assigned **per block**, not per question.

`ingestion/` (mmluAdapter, openTdbAdapter, triviaApiAdapter) is the **dead code that caused this**.

## Course test runner rules (2026-12-06), in Trey's words

- Right or wrong on tap: *"I don't want to do the whole exam blindly and then find out at the end."* Then, on the first
  version, which also highlighted the right answer: *"I just want the answer that I clicked on to highlight."*
- Copy buttons: *"the exam doesn't have a button to copy the whole question and answers in one click ... I thought the rest
  of our exams had that."*
- Stuck? Practice this: *"That button should be on nearly every type of question that can have multiple versions created
  from a template. I haven't seen it for ANY of the acs final."*

## 2026-12-08: Esc ended the CHEM test
The CHEM runner bound Esc to "end the run" and advertised it ("Esc to end"). Trey pressed Esc by accident mid-test (the
night before the ACS final) and lost the run: *"I hit esc during the test and it ended the test. NOT SUPPOSED TO HAPPEN.
REMOVE THAT NOW."* Rule 9a in CLAUDE.md: no key ends a test; Esc closes panels only.

## 2026-12-20: the Aviation Information lessons were Claude-written slop
Asked to "finish putting the LEARNING together" for Aviation Information before the January 2027 retake, Claude added more
of its own prose sections to the 11 chapter markdown files. Trey: *"The learning guide is dogshit. Repeatedly it uses words
that aren't taught yet to teach new words. Instead of making up your own guide do research into curriculums or courses that
have these things and teach them. Insert pictures and diagrams. Short clips from YT or vids embedded with what timestamps to
look at etc. You are not supposed to be the teacher you're just building the curriculum and what's there now is badly
organized slop."* The global rule (curricula come from the public-curriculum skill) already said this; the lesson files were
treated as an exception because they live in the app. They are not. Rule line in CLAUDE.md under "Public sources".

## Stories moved from CLAUDE.md (2026-12-23, word for word)
The short rules stay in `CLAUDE.md`; these are the full original sections they came from.

### The CHEM runner built from scratch (2026-11-02)
Trey, 2026-11-02, the morning of CHEM Exam 3: *"ALL MY TESTS ALWAYS HAVE A BACK AND NEXT. IF THE CHEM TEST NEVER HAD IT
ITS BECAUSE THE AGENT WHO BUILT IT DID IT FROM SCRATCH INSTEAD OF FOLLOWING THE PATTERN THAT THE WHOLE ASTRAL PROJECT REPO
FOLLOWS."* `courses/chem/views/ChemDrillRunner.jsx` was written from scratch and shipped without Back/Next, change-answer or
hints, and with A-D answer hotkeys he had already asked to be removed (Ctrl+C answered questions). The pattern is AFOQT's
`afoqt/views/DrillRunner.jsx` / `ExamRunner.jsx`. Every quiz or test surface must have, without being asked:
- **Back / Next** between questions (buttons and arrow keys) and the ability to **change an answer**;
- a **hint ladder** (5-7 steps; the first names the constants and equations needed WITHOUT their values; no hint states the answer);
- **no letter hotkeys for answering**, and no hotkey ever fires on a Ctrl/Cmd/Alt chord;
- the reference sheet openable mid-run where the course has one.
Before claiming a feature "doesn't exist", search the whole repo AND his Drive (the Exam 2 hint ladders lived in
`SupplementalCourseDocs/CHEM1210/Exam2_Skill_Sweep.html`). Batch fixes into ONE push. Open follow-up: rebuild the CHEM runner
on the shared pattern.

### Why verbatim commercial text never ships (hard constraint 2)
   **Why, stated on its own footing:** these are third-party commercial test-prep products Trey
   has no licence to redistribute, and the AFOQT deck is a general-purpose question bank rather
   than his personal study notes. That reasoning stands regardless of who can reach the site.
   ⚠️ This rule used to be justified with "this site deploys publicly to Vercel." A 2026-09-02 note
   called the repo PRIVATE, but **on 2026-12-18 `gh repo view` showed the astral-project GitHub repo is
   PUBLIC** (trey-ops is the private one). The rule stands on the licence reason above either way.

### Question engines: read the skill first (2026-10-25)
Trey, 2026-10-25: *"The engine and the templates being bad: this is reoccurring. I've brought it up a dozen times now. I'm tired of
agents building shallow flimsy templates. I should be able to say 'I want a 100 question test on ONLY this one thing' and get 100
questions that never repeat and vary as much as possible, questions that would be seen on a real test, not garbage worded weird to
make '1 more' unique question … a general comment for every single section of my AFOQT and future tests we build with engines."*

**Before you create, extend, audit or report on ANY question generator, template, bank or drill, read
`.claude/skills/question-engine-quality/SKILL.md`.** It is the standard: a generator is a data model with many variants and many
kinds of question, never one sentence with new numbers; the acceptance test is `npm run afoqt:concept-audit -- --concept=<id> --n=100`
(read the output); `npm run afoqt:audit-all` ranks every topic in every subtest. Live scoreboard:
`src/pages/theknowledgebase/docs/afoqt/ENGINE-AUDIT.md`. This applies to AR, MK, AI, WK, VA, RC, PS, SJ, IC, BC, TR and the CHEM and other course engines alike.

### The ASVAB read-only rule, in his words (hard constraint 1)
   Trey's rule, stated explicitly: *"I want the asvab review stuff to be left untouched, we
   are making copies and cleaning those up instead of overwriting the current asvab test
   questions."*
