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
