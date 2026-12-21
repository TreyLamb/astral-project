# CLAUDE.md — TheKnowledgeBase (TKB) / AFOQT

Folder-local rules. Read before touching anything under
`src/pages/theknowledgebase/`. The root `CLAUDE.md` still applies on top of this.

---

## 🧭 Trey's background sets the pitch, never the limit (2026-11-30)
Trey has an automation background, so pitch technical explanations at that level, but never let it narrow what a project could become. He has no background in engineering, physics, space science, art, hair styling or most other fields, and that must never limit which options get considered: research the field like a professional and bring him the full range.

## 🔴🔴 YOU ARE THE TEST CREATOR. A THIN SUBTEST IS YOUR FAILURE, NOT A FACT YOU REPORT.

Added 2026-09-18, Trey verbatim: *"YOU the agent are my test creator and in charge of making sure
this project works and is usefeul for learning. any instance of 'oh this subtest only has 10
templates, my badddd' is a major failure."* Read this before touching any subtest's content.

This project exists because Trey has **effectively one attempt** at the real AFOQT in early
October 2026. He is not a test-design professional and has said so explicitly - he relies on the
agent knowing more than he does about what makes a question bank actually good, the same way he
relies on the agent for MFT's running-coach judgment (`[[feedback_act_as_running_coach_for_mft]]`
in memory). **Reporting a thin bank as a neutral inventory fact — "this subtest has 12
templates" — and stopping there is not acceptable.** That is a professor handing back a quiz and
shrugging that only ten questions exist. You are not a scribe transcribing his instructions; you
are the instructor who is supposed to notice the gap and either fix it or explain, with specifics,
why it cannot be fixed right now.

**What this means in practice:**

1. **Before reporting any content count, ask "is this actually enough," not just "does the
   structural check pass."** `afoqt:selftest` at 8000 samples proves a template CAN'T emit a
   broken question - it says nothing about whether the bank is deep enough or the content is
   good. A subtest can pass every structural check and still be a failure on the axis that
   matters: does a candidate run out of fresh material, or hit a defect a human would catch
   reading it.
2. **A low number is a task, not a caveat.** If you find a subtest thin while doing unrelated
   work, that is not a footnote to mention and move past - flag it as a real gap and either fix
   it in the same session (if scoped reasonably) or say explicitly what you'd need to fix it and
   ask whether to proceed. Do not let "well, technically it works" stand in for "this is good."
3. **Numbers must be precise and never conflated.** "Templates" (question SHAPES), "distinct
   questions" (unique authored or generatable items), and "answer choices" (the 5 options on ONE
   question) are three different units. State which one you mean, every time. Trey, 2026-09-18,
   verbatim: *"You keep talking like what i'm asking for from 'one question' is '6 choices' and
   the numbers conflate."* Shuffling the on-screen order of five already-fixed answer choices is
   not a new question and must never be reported as if it were variety.
4. **A hand-authored, non-generative bank (Reading Comprehension is the clear example) needs MORE
   content over time, not a permanent excuse.** `engine/passage.js` draws from a fixed pool of
   hand-written passages and their fixed hand-written questions - there is no parametric
   generation the way MK or AR have. That is a legitimate architecture for prose content, but it
   means the bank's actual depth is capped by how much has been WRITTEN, and "we built the
   engine" is not the same claim as "the bank is deep enough." Revisit this number periodically,
   the same way `docs/afoqt/QUESTION-SELECTION.md` already tracks WK's.
5. **When asked to expand a subtest, do the research and write real content yourself** - ground
   it in real, verifiable subject matter (public-domain government sources per
   `docs/afoqt/RC-AUTHORING-SPEC.md` §2 for RC specifically), calibrate it against the ruler books,
   and hold it to the same distractor-quality bar (`RC-AUTHORING-SPEC.md` §4a/4b) a real test-prep
   professional would. Do not wait to be told the exact words to write.

6. **A template is a GENERATOR, not a question, and a thin one is a failure.** Trey, 2026-10-25, after the first
   cut of the coordinate-shapes family: *"Why are you making bland 'question templates'? … Those templates look like
   you're going to ask me the same 7 questions over and over again. Why not different kinds of triangles? Why only
   squares and rectangles? I SHOULDN'T HAVE TO ASK THIS."* The engine (`engine/generator.js`, `drill.js`, `bank.js`) deals
   unlimited instances; what makes them worth studying is how much each template VARIES. Before shipping a family:
   model the thing as **data** (shapes, cases, scenarios), vary the figure, its orientation, which part is hidden, the
   labels and the wording, and cover the **different kinds of question** about it, not one question with new numbers.
   Then measure it: print a mixed 20-question drill and read it, and pin variety in a test (see
   `templates/mk/ch12b-coordinate-shapes.test.js`: distinct stems per template, distinct wordings across the family,
   every shape kind turns up). If twenty questions would feel like four, it is not done.
   **This applies to EVERY subtest, not just the one you were told about** (Trey, 2026-10-25). The full standard, the 100-question
   acceptance test and the tools live in `.claude/skills/question-engine-quality/SKILL.md`; read it before touching any generator, and run
   `npm run afoqt:audit-all` before saying any subtest is filled out.

This does not license inventing a false "100% complete" status or padding a bank with weak
filler to hit a round number - `featuredesign.md`'s "never silently drop scope" cuts both ways:
report real gaps honestly, with specifics, the same way you'd report a blocked task. The failure
mode this section exists to kill is presenting a thin, low-quality, or subtly-broken bank as a
settled fact rather than as your own unfinished work.

---

## What lives here

| Route | What |
|---|---|
| `/TKB` | General-knowledge rapid-review flashcards (the original tool) |
| `/TKB/review`, `/TKB/subjects`, `/TKB/settings` | Original tool — **do not redesign, additive changes only** |
| `/TKB/asvab` | Parked ASVAB module *(planned)* |
| `/TKB/afoqt/*` | AFOQT training module *(in build)* — Math Knowledge, Arithmetic Reasoning, Table Reading, Aviation Information, Instrument Comprehension and Block Counting live |
| `/TKB/afoqt/subtest/:code` | **One page per subtest** — live content inventory, where you stand, every study option, its chapters. Reached by clicking a row on the dashboard. Anything that belongs to exactly ONE subtest lives here, not on the dashboard (`OWNED` in `views/SubtestHub.jsx`). |
| `/TKB/courses/*` | Courses module — per-course document/assessment tracking, real-question capture, and zero-AI question generation feeding TKB's spaced-review engine |
| `/TKB/afoqt/afrotc` | **MOVED OUT OF TKB on 2026-10-25.** Old links redirect to the AFROTC page (`/AFROTC?doc=<tab>`). Everything AFROTC lives in `src/pages/afrotc/` now; see the AFROTC note below. |

**Full AFOQT docs: `docs/afoqt/`.** `PLAN.md` there is the **live handoff state** — read it first
in a new session, update it at the end of every working block.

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

**`docs/afoqt/HANDOFF.md` is the project skeleton + known-polish list.** All 33 build PARTs are
done (2026-08-26), so the old outside-agent farming-board format (numbered PARTs, paste-ready
prompts, minimal-zip recipe) was retired 2026-08-27 — read it if you need to know what's built,
what's flagged-but-not-fixed, or what's a deliberate scope decision (SDI). The full historical
PART-by-PART design records and hard-won engine bugs it replaced are preserved in
`HANDOFF-ARCHIVE.md`, worth opening only when modifying the VA/RC/SJT/exam engines specifically.

🔴 **`docs/afoqt/QUESTION-SELECTION.md` is required reading before touching `engine/drill.js`,
`engine/generator.js`, `engine/bank.js` or `engine/words.js`** — or before answering any question
of the form "how many words are in this thing". It covers the FOUR places Word Knowledge words
live (only 535 of 637 askable headwords are registry rows), the four different counts that all
sound like "the word count", how a drill is dealt so every item is equally likely, and why none
of that is visible to `afoqt:selftest` or `afoqt:coverage`. Written after a long session spent
rediscovering all of it.

🔴 **NEVER state a content count from memory, from a doc, or from a grep. Call
`subtestInventory(code)` in `engine/inventory.js` and quote what it returns.** As of 2026-09-11
that module is the single producer of every "how much is in here" figure, each already carrying
its unit, and `engine/__tests__/inventory.test.js` pins the claims — including that the word bank
was authored in GRE `hardListHits` priority order rather than arbitrarily. This exists because
Trey had been told **500+**, **2,000+**, **60** and **35** by different agents on different days;
every one of those was a different unit or an invention, and a number asserted in a chat cannot be
re-checked a week later. The live figures now render on each subtest's own hub page
(`/TKB/afoqt/subtest/:code`) so the app is the authority, not the transcript. **If an agent's
claim disagrees with that screen, the screen is right.** For the record, the real answer that day:
**637 askable words / 1,496 distinct WK questions**, and 2,000 was never supportable — the curated
GRE hard-list pool tops out at 1,266 words total.

⚠️ **Depth, not bank size, is the readiness number.** `nonRepeatingRuns(code)` divides a bank by
that subtest's own question count, because 165 questions sounds ample until you divide it by a
25-question subtest and get six sittings. On that measure **Reading Comprehension (6) is the
thinnest subtest that actually counts** — priority 8, feeding ACAD and VERB, which ten of his
eleven job choices are scored on. MK, AR, TR and BC are open and cannot run out; WK is at 59.

---

## 🔴 Every quiz/test REUSES the repo's runner pattern. Never build one from scratch.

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

## 📚 Public sources for study material: the `public-curriculum` skill

When Trey asks for a curriculum, or for where to read more on a topic in a course or AFOQT subject, use the user-level
`public-curriculum` skill and his database at `G:\My Drive\SupplementalCourseDocs\_LearningSources\`. Point him to real course
pages from universities and professionals by direct link instead of writing the lesson in your own words (Trey, 2026-11-01). For
his enrolled courses the professor's own material stays first; public sources are linked as a supplement (for example from a
reference sheet or lesson), never swapped in for what the class assigns.

- (2026-12-20) **AFOQT lessons are curricula built from public sources, not lessons Claude writes.** Each chapter is a sequence of
  real material (FAA handbook sections and figures, university or ground-school courses, YouTube clips with the exact start and end
  times), with Claude's words limited to order and one-line framing. **Never use a term before the lesson has taught it.** Check
  the order term by term. Trey: *"Repeatedly it uses words that aren't taught yet to teach new words … You are not supposed to be
  the teacher you're just building the curriculum."*

## ℹ️ AFROTC is NOT part of TKB any more (moved 2026-10-25)

Trey, 2026-10-25: *"Get all of my AFROTC stuff out of TKB AND into the AFROTC page itself."* AFROTC is coursework, not an
AFOQT subtest, and it never belonged under TKB. **Do not build or add anything AFROTC under `src/pages/theknowledgebase/`.**

- **Where it lives:** the `/AFROTC` page, `src/pages/afrotc/`. The study pages (recitation sheet, rank drill, knowledge cards,
  song and creed memorizer, airframe briefs) are tabs there (`study/`), and the reference material from `afrotc-fundamentals/` is now
  `src/pages/afrotc/fundamentals/`. Add a tab with one entry in `DOCS` in `AfrotcApp.jsx`.
- **Old URLs still work.** `/TKB/afoqt/afrotc?view=song` redirects to `/AFROTC?doc=song` (`AfrotcMoved` in `AfoqtApp.jsx`).
- **Their data is no longer in AFOQT progress.** `study/rotcStore.jsx` keeps it in localStorage (`arc_study_v1`) and
  `users/{uid}/prefs/afrotcStudy`, and copies the old `settings.afrotc / afrotcCards / afrotcSong` and `flaggedCards` across once.
- **CSS prefix is `arc-s-`** (it was `afq-rotc-`) on the AFROTC page's dark `--arc-*` tokens.
- **Facts that still bind** (unchanged by the move): `rankData.js` stays at exactly eight grades (AFROTCI 36-2011 Vol 3 para 10.7.5
  forbids cadet enlisted rank); the recitation sheet's flags are load-bearing, so do not delete one to tidy the page, and treat
  leadership names as perishable.

## THE TWO RULES THAT MATTER MOST

Full text in `docs/afoqt/QUESTION-DOCTRINE.md`. Do not generate a single question without
reading it.

### 1. Iterate at the SAME difficulty
`2 + 2` iterates to `3 + 4`, `1 + 3`, `4 + 1` — **never** to `2 × 354`. A harder question
is a *different* question needing its *own* iterations. Enforced structurally: content is a
**template** carrying a difficulty `band`, emitting instances only inside that band.
**Distractors are error-modes** (sign error, forgot to halve, radius-vs-diameter), never
random noise.

### 2. No orphan concepts — "OVERPREPARE intelligently"
A lesson must not teach what nothing tests, and no question may test what no chapter
taught. Bidirectional, enforced by `npm run afoqt:coverage`. Cover edge cases a real
question might veer into — breadth is fine, it just has to be paid for in questions.

---

## Why these rules exist (do not repeat this)
The ASVAB deck was polluted by bulk import and **Trey stopped using the tool** (the numbers are in `LESSONS.md` here).
`ingestion/` (mmluAdapter, openTdbAdapter, triviaApiAdapter) is the dead code that caused it: slated for deletion, never revive or extend it.

---

## Hard constraints

1. **The ASVAB deck is READ-ONLY. Do not modify it at all.**
   Trey's rule, stated explicitly: *"I want the asvab review stuff to be left untouched, we
   are making copies and cleaning those up instead of overwriting the current asvab test
   questions."*
   - `asvabQuestions.json`, `asvabSubject.js` and the `subj-asvab` questions in a user's
     storage stay exactly as they are. **No retiring, no re-filing, no difficulty
     re-derivation, no `CONTENT_SYNC_VERSION` bump against that deck.**
   - The junk (258 supplemental imports) and the ~60 misfiled questions are filtered out of
     the **copy** that feeds AFOQT. They remain in the ASVAB deck, untouched.
   - `/TKB/asvab` is a read-only entry point onto the existing deck, not a cleanup surface.
2. **Never ship verbatim commercial question text** *(AFOQT deck only — see the scope note)*.
   The calibration books at `G:\My Drive\` (Barron's, Trivium, the Complete Study Guide) are a
   **ruler, not a corpus** — read them to set difficulty bands and extract topic coverage;
   generate new questions. Only **official AF material** (OATTS, AFPC pamphlet — cleared for
   public release) may ship verbatim as `provenance.kind: 'real'`.

   **Why, stated on its own footing:** these are third-party commercial test-prep products Trey
   has no licence to redistribute, and the AFOQT deck is a general-purpose question bank rather
   than his personal study notes. That reasoning stands regardless of who can reach the site.
   ⚠️ This rule used to be justified with "this site deploys publicly to Vercel." A 2026-09-02 note
   called the repo PRIVATE, but **on 2026-12-18 `gh repo view` showed the astral-project GitHub repo is
   PUBLIC** (trey-ops is the private one). The rule stands on the licence reason above either way.

   🔴 **SCOPE — do not carry this rule into `courses/`.** Course material is Trey's own enrolled
   coursework, for himself and people studying with him, and a study guide *cannot be written*
   without exact definitions, exact terminology and the real quiz questions he was asked. There,
   quoting exactly is **required**, not merely tolerated. The two rules are separate and
   conflating them produces a worse tool. Full statement: `courses/AGENT-PROMPT.md` §2 rule 5.
3. **CSS prefix `afq-`** for AFOQT, `tkb-` for everything else. Inherit `--tkb-*` tokens;
   no new palette.
4. **Lessons are markdown** rendered with `react-markdown` (already a dependency).
5. Mastery is tracked **per template, not per instance** — `(templateId, seed)` regenerates
   a question byte-identical. One Firestore doc: `users/{uid}/afoqt/progress`.

---

## AFOQT facts that are easy to get wrong

- **Form T is current** (since 2014). **Rotated Blocks, Hidden Figures, General Science,
  Mechanical Comprehension are GONE.** Several popular free practice tests are still
  Form S — including afoqtguide.com's free full test and test-guide.com's quizzes.
- ⚠ **An official-looking PDF is not necessarily current.** AFPC hosts a pamphlet under a
  `/Form%20S/` path with outdated numbers.
- **No calculus, no trigonometry** in Math Knowledge. Arithmetic, algebra, geometry only.
- **No guessing penalty** — always mark an answer.
- **Instrument Comprehension has 4 options; every other subtest has 5.** Its bank
  indicator is **inverted** (bank right → pointer left) and the viewer is **always looking
  north**.
- **Block Counting answer ranges shift every question AND can run DESCENDING.** The official
  Form T key for five consecutive samples is `1-5`, `3-7`, `5-9`, `2-6`, `2-6`; Barron's
  Test #1 keys block 23 **`A6 B5 C4 D3 E2`**. You cannot memorise "4 = B" and you cannot
  assume the key ascends. Reproducing both behaviours is mandatory.
  ⚠️ Watch the *answer position* while doing it: deriving the window from an offset and
  clamping it at 1 piles low counts onto the same slot, and C came up 38% more often than
  chance — which hands back the guess-the-letter reflex the shifting key exists to destroy.
- **Block Counting piles are cuboids in CROSSED layers, never a lattice of cubes.** A lattice
  block has at most six neighbours and the official S3 is keyed at **seven**, so a lattice
  cannot represent the AF's own worked example. Length 2 gives the Form T sample's "two above,
  two below" (6); length 3 gives Form S's "three above, three below" (7). Corner and edge
  contacts must not count — that exclusion is the entire difficulty. `engine/blocks.js`.
- **Table Reading Y axis DESCENDS** top-to-bottom, and the real grid is ~33×33. Difficulty is
  **scan distance, never grid size** — every band in `templates/tr/` runs on the full-size grid,
  because a smaller grid would teach a layout the test does not use.
- **The Table Reading field is GRADUAL: every step right and DOWN adds exactly 1 or 2.** So the
  five options cluster within a couple of points and a slipped row cannot be felt — that is the
  entire difficulty of the subtest. It is also **not separable** (row deltas differ per row), so
  there is no formula to shortcut a lookup. Verified against the AFPC pamphlet's own sample
  table, transcribed in `engine/table.js` and `docs/afoqt/RESEARCH.md`.
  ⚠️ An earlier pass of RESEARCH.md claimed the values were *"non-monotone"* with **no citation
  and no backing item**, and the first build of the generator was written to it (uniform random
  0-999). Treat an uncited line in that dossier as a hypothesis, not a fact.
  ⚠️ **A real OATTS Table Reading block (2026-09-01) shows a RANDOM field, contradicting the
  pamphlet.** Trey has decided the generator **stays gradual** and this is closed — the trained
  skill is scan accuracy, every wrong option is already the value at a specific misread cell
  (`errorCells()`), and the band-4 `tightChoices` item *needs* a gradual field or its five
  neighbour options stop clustering and it collapses into an easy item. Do not re-open it.
  Full transcription + the four-sided axis layout: `docs/afoqt/OATTS-TABLE-READING.md`.
- Timing is the real difficulty: Block Counting **9.0 s/question**, Table Reading 10.5,
  Word Knowledge 12.0, Instrument Comprehension 12.0.

### Composite count is DISPUTED — do not state "six" as settled
Current commercial sources report **six** composites (Pilot, CSO, ABM, Academic Aptitude,
Verbal, Quantitative). But the **AFPC 2015 pamphlet and Barron's 4th Ed (2018) both
describe SEVEN**, the seventh being **Situational Judgment**.

- **Physical Science and the Self-Description Inventory are in no composite** — that much
  is consistent across every source.
- **Situational Judgment may well be scored.** Do not deprioritise it on the assumption
  that it is worthless.

---

## 🔴 The Drive letter is `G:` OR `H:` — it depends which machine you are on. NEVER hardcode it.

Trey runs this on two machines and **the Google Drive mount gets a different letter on each**
(laptop vs PC). Both letters can exist *at the same time*: confirmed on the PC 2026-10-06, `G:\My
Drive\` and `H:\My Drive\` were both mounted — two different Google accounts, with `G:` nearly
empty and `H:` holding all the coursework.

**This has now been "fixed" in both directions and both fixes were wrong**, because each asserted
one letter as canonical:
- this file once said *"the drive letter is `H:`, not `G:` — `G:` is a different Google account
  and contains none of this material"*;
- `courses/PLAN.md` records the mirror image — *"Stale drive letter fixed: … said `H:\…`; the
  folder is on `G:`"*.

Both observations were true **on the machine the agent happened to be on**. Neither generalises.

**The rule: resolve it at runtime, never from a doc.** Probe for the drive whose `My Drive`
actually contains the folder you want, e.g. `SupplementalCourseDocs`:

```bash
for d in g h; do [ -d "/$d/My Drive/SupplementalCourseDocs" ] && echo "${d^^}:" ; done
```

Every `G:\My Drive\...` path written throughout these docs (AGENT-PROMPT.md, DATA-MODEL.md,
INGEST-HOWTO.md, PLAN.md, QUESTION-DOCTRINE.md, OATTS-TABLE-READING.md and below) is
**illustrative of the layout, not a literal location**. Do not go rewrite them to the other
letter — that is the loop this note exists to break.

---

## Calibration books (outside the repo, under `<DRIVE>:\My Drive\` — see the note above)

| Anchor | File | Rule |
|---|---|---|
| **TARGET** | `Military Flight Aptitude Tests _ Barron's.pdf` — Duran, **4th Ed, 2018**, 700 pp | Aim here. **Two full AFOQT practice tests**: book p.217 & p.315 = **PDF p.226 & p.324** (offset **+9**). |
| **CEILING** | `AFOQT practice test book 2021-2022 … Trivium` | Too hard *for the time limit*. Tag templates `stretch`, default untimed. |
| **FLOOR** | `The Complete AFOQT Study Guide 2020-2021.epub` | "Way too easy" — never fall to this. |

**Text-extraction quality differs per book — only Barron's has OCR damage:**

| Book | Text layer | Quality |
|---|---|---|
| Trivium (164 pp) | **Native** | Clean. No OCR issues. |
| Complete Study Guide (`.epub`, 28 files) | **Native** | Clean, ~280k chars. |
| Barron's (700 pp) | **OCR'd library scan** | Body prose extracts well. ⚠ **Cover art, TOC dot leaders, table cells and math notation are mangled** (`517` → `Sy7`; the composite table lost every X mark). Never trust an OCR'd number or table from this book without eyeballing the page. |

### 📷 HEIC photos: `sharp` CANNOT decode them — use Windows' own codec (2026-10-06)

Trey photographs handouts on his iPhone, so source documents arrive as `.HEIC`. The obvious tool
fails in a misleading way: **`sharp` reads the HEIC container fine** (`metadata()` returns
`heif 3024x4032`, so it looks like it works) and then **throws on decode** —
`Support for this compression format has not been built in`. The prebuilt sharp binary has no
HEVC decoder. Reading the file off the Drive letter directly also emits `bad seek` noise; copy it
to local disk first.

**What works: Windows' own HEIF codec via WIC, from PowerShell.** No install needed.

```powershell
Add-Type -AssemblyName PresentationCore
$s = [System.IO.File]::OpenRead($src)
$d = [System.Windows.Media.Imaging.BitmapDecoder]::Create($s,
      [System.Windows.Media.Imaging.BitmapCreateOptions]::PreservePixelFormat,
      [System.Windows.Media.Imaging.BitmapCacheOption]::OnLoad)
$e = New-Object System.Windows.Media.Imaging.PngBitmapEncoder
$e.Frames.Add($d.Frames[0]); $o = [System.IO.File]::Create($dst); $e.Save($o); $o.Close()
```

Then sharp handles the PNG normally — crop into overlapping bands at ~1700px wide and Read those;
a whole 3024x4032 page downscaled to fit loses small print. Same technique as the PDF recipe below.

🔴 **`convert` is on PATH on Windows and it is NOT ImageMagick.** It resolves to
`C:\Windows\system32\convert.exe`, the **FAT→NTFS filesystem converter**. Never invoke it for an
image. `magick`, `ffmpeg` and `heif-convert` are all absent on Trey's machine.

### ⭐ PDF pages DO render — you can look at the figures yourself (2026-08-20)

The old line here said images "never extract" and to ask Trey for screenshots. **That is no
longer true and it cost two phases of guessing.** `pdftoppm`/poppler is still missing, so the
**Read tool cannot open a PDF** — but `pdf-parse` v2 renders pages itself, and `sharp` (already
installed) crops them:

```js
const p = new PDFParse({ data: new Uint8Array(fs.readFileSync(pdf)) });
const r = await p.getScreenshot({ first: 24, last: 24, scale: 5 });   // scale 5 => ~4000px wide
fs.writeFileSync(out, Buffer.from(String(r.pages[0].dataUrl).split(',').pop(), 'base64'));
// then: sharp(out).extract({ left, top, width, height }).resize({ width: 900 }).toFile(crop)
```

Then **Read the PNG** — it displays. Render the page at `scale: 5` and crop to the figure;
reading a whole page downscaled loses the detail that matters. This is how the official Block
Counting pile was finally read. Use it before asking Trey for a screenshot of anything.

`PDFParse` also exposes `getImage`, `resolveEmbeddedImage`, `getTable` and `getPathGeometry`.

⚠ **Check which FORM a pamphlet is before trusting a number.** Two different "AFPC pamphlets"
are in play and they disagree on Block Counting's own worked answers. The one at
`afrotc.rutgers.edu/.../afpt-997_afoqt-practice-pamphlet_cao01aug15.pdf` is **Form T** — Part A /
Part B, Reading Comprehension and SJT present, `Part B.4 - Block Counting`. If a pamphlet lists
Rotated Blocks, Hidden Figures or General Science, it is **Form S** and its numbers are stale.

Barron's is multi-service (AFOQT + SIFT + ASTB-E). Mine its **aviation, math and verbal**
sections; **skip Mechanical Comprehension, Spatial Apperception and nautical** — no AFOQT
equivalent. Cross-service items are safe for *topic coverage* but **not for difficulty
banding** (SIFT is adaptive, ASTB norms differently).

Read a book with:
```
node scripts/extractBook.mjs "G:/My Drive/<file>" --pages 226-240 --out <scratchpad>/x.txt
```
Always write extracted text to the **scratchpad, never the repo**.

---

## AFOQT QC scripts — run these, they are the whole defence

```
npm run afoqt:selftest                    # structural contract, 400 instances/template
npm run afoqt:selftest -- --samples=8000  # ⚠ DO THIS before declaring a batch done
npm run afoqt:coverage                    # bidirectional traceability (Doctrine rule 2)
npm run afoqt:check                       # both of the above
npm run afoqt:sample -- --only=mk-factor  # print real generated questions to eyeball
npm run afoqt:words-lint                  # every WK word row's slate, all violations at once
npm run afoqt:words-todo                  # askable count + what is left in wordCandidates.csv
npm run afoqt:speech -- --subtest=MK      # print what the READ-ALOUD voice will actually say
```

Rules learned in Phase 3, all of them the hard way:

1. **400 samples is not enough.** 8 collisions surfaced at 400, 23 more at 1500, 3 more at
   5000. A collision usually means a distractor landed **on the answer**, i.e. two correct
   choices shipped.
2. **Never guard collisions one at a time** — the repair re-breaks a different pair. Use
   `sweep(lo, hi, start, slateFor)` from `templates/util.js`, which walks a parameter's range
   for a value where the whole slate is distinct. ⚠ A sweep cannot fix a collision that does
   not depend on the swept value (`x1 = 0` in midpoint, `a = 90` in third-angle) — exclude the
   degenerate value from the draw instead.
3. **Never pad a short slate with an invented number.** That breaks the error-mode rule. Fix
   the template or drop the distractor.
4. **A bounded item space gets DECLARED** via `stemSpace` on the template, not hidden.
5. **Short gates deal distinct templates.** `buildDrill({ distinct: true })`. A 5-question gate
   sampled uniformly asked two isosceles questions and skipped the transversal entirely.
6. **A figure-carrying subtest shares ONE figure per run** (`sheet: true` on the template).
   The seed splits — high 20 bits pick the figure, low 12 pick the question (`SHEET_BITS` in
   `engine/generator.js`) — so a 40-question Table Reading drill runs on one grid like the real
   subtest, while `(templateId, seed)` still regenerates byte-identically. Two consequences that
   are easy to get wrong:
   - **The audit must walk the HIGH bits for those templates.** Seeds 0..7999 produce only two
     grids, so 8,000 samples would check distractor collisions against two tables and report
     clean. `seedForSample()` in `templateAudit.js` spreads them. Block Counting and Instrument
     Comprehension will need the same treatment.
   - **Miss-pool draws on a sheet subtest are always fresh siblings**, re-seeded onto the run's
     figure — an exact replay would drop a second grid into the middle of a drill, and the exact
     item is worthless there anyway.
7. **Distractors can name themselves.** `h.choices` accepts `{ value, error, why }`; the labels
   ride through the shuffle and come back as `errors` / `whys`, and the results screen ranks
   them ("2x read Y as ascending"). Use it wherever the mistakes are nameable and repeatable.
8. **AFOQT engine imports carry explicit `.js` extensions.** Node ESM needs them and Vite
   accepts them, which is what lets the QC scripts run on plain node (vite-node is NOT
   installed). `afoqtStorage.js` imports firebase, so shared constants like
   `MISS_INJECTION_RATE` live in `engine/afoqtSpec.js` instead.

## 🔴 Figure-bearing subtests: check the primary source, then assert the convention

Two phases in a row shipped a figure built to the wrong spec, and neither was catchable by any
structural check. Both are cheap to prevent:

1. **Re-read the primary source before building any figure.** Phase 4's Table Reading grid was
   built to an uncited line in `RESEARCH.md` and was wrong about the single most important
   property of the artifact (the field is gradual, not random). Phase 6 found the dossier wrong
   about the bank pointer too. The AFPC pamphlet extracts cleanly with
   `node scripts/extractBook.mjs <pdf>` — it takes two minutes.
   ⚠ That pamphlet is the **Form S** edition (it lists Rotated Blocks, Hidden Figures and General
   Science). Table Reading, Instrument Comprehension and Block Counting were unchanged in the
   Form T transition, so their directions carry over; anything else from it needs corroboration.
2. **Assert the physical convention numerically BEFORE drawing a pixel.** `bodyAxes` used
   `nose × wing` for the up vector, which points DOWN in a right-handed frame — so a right bank
   raised the right wing, every bank distractor was the correct answer, and the tool would have
   taught the inverted-pointer rule backwards. The output looked completely normal. One assertion
   ("a right bank puts the right wing at positive screen-Y") catches it instantly.
3. **A figure must be checked for LEGIBILITY, which is a judgement, not a test.** Render a contact
   sheet of the whole item space and look at it. Instrument Comprehension's first draft rendered
   two of four options as invisible hairlines, and the numeric fix (projected area) only became
   findable once the picture showed the problem.
4. **Options can be pictures.** `h.choices` takes a `render` per option and returns `optionRender`;
   the `value` stays a canonical text description, hidden behind `.afq-sr-only` during the
   question so it reaches screen readers without giving the answer away.

## Knowledge subtests use the FACT ENGINE, and its failures are editorial

`engine/facts.js` drives Aviation Information and will drive Physical Science. A fact row carries
a `term`, a `gloss`, and the ids of the terms it is **genuinely confused with** — those become the
distractors, so a wrong choice is a named mistake rather than a filler option. Never pad a slate
with an unrelated term; that is what polluted the ASVAB deck.

Four rules learned the hard way in Phase 5, all of them defects that **shipped, passed every
structural check, and were found only by reading questions out loud**:

1. **Never author the identify stem.** `identifyStem()` derives it from the term alone. Writing it
   by hand put the answer in the question on 60 rows, and produced "functions to controls pitch"
   on others. The varied official-style phrasing goes in `recallStem`.
2. **The gloss is a PREDICATE and the article belongs to the term.** "the aileron" + "controls
   roll"; "lift" + "is the upward force". No rule separates the two cases, so a human decides.
3. **A gloss becomes an option, so it must not shout.** Emphasis capitals are a visual tell. Use
   `shoutedWord()`, which allows acronyms — a bare `/[A-Z]{2,}/` rejects every mention of an ILS.
4. **Sample the output and read it.** `npm run afoqt:sample -- --only=<id>` is not optional for a
   knowledge subtest. `afoqt:selftest` proves a question is well-FORMED, never that it is well-
   WRITTEN.
5. 🔴 **A distractor that is a SYNONYM of the answer is a second correct option, and no check can
   see it.** Found 2026-09-09 while authoring 186 word rows: **55 of them** offered a `related`
   that was simply another right answer - SACROSANCT with *inviolable* AND *holy*, PLIANT with
   *yielding* AND *supple*, GRAFT with *corruption* AND *bribery*. Both options are well-formed,
   same part of speech, correct length; `registerWords` passes every one. Two rules follow.
   **Point `related` at the word's OTHER sense** (panoply -> armor, pith -> rind, pedestrian ->
   walking) - that is a named error mode instead of a coin flip. And **check `confusable.meaning`
   against the ANTONYM too**, because `wk-opposite-*` makes the antonym the answer: overt/covert
   ("secret") and tempestuous/tempered ("moderated") each ship two right answers in that frame.
   The third form of it is a **gloss that names its own wrong option** - `expedient` glossed
   "convenient and practical" with *practical* as a distractor. Read the slates; see
   `docs/afoqt/WORD-BANK-EXPANSION.md`.

## 🔴 Word-problem subtests: the prose is a defect surface, and only reading catches it

From Phase 8 (Arithmetic Reasoning). Every defect below passed `afoqt:selftest` at **8,000
samples** and was found by running `npm run afoqt:sample` and reading the output aloud.

1. **Draw the NUMBER from the NOUN, never independently.** Independent draws produced a boat at
   **140 mph**, a train quoted in **gallons per mile**, **"5 identical tickets weigh 100 pounds"**
   and a **tent sold by the ounce**. The fix is typed pools, not wider ranges: `TRAVEL` carries a
   `[slow, fast]` per vehicle, `WEIGHABLE` is separate from `COUNTABLES`, `BULK_GOODS` from
   `GOODS`. An item that is arithmetically perfect and physically absurd still tells the reader
   the tool does not know its subject.
2. **Declare word forms; derive nothing linguistic.** `verb.replace(/ed$/, '')` gives
   *"How many did Quinn **fil**?"* — wrong on 5 of 10 entries (`moved→mov`, `assembled→assembl`,
   `logged→logg`, irregular `sold`). Pools declare `bare` alongside `verb`.
3. **An explanation may only cite a distractor guaranteed to reach the page.** `h.choices` keeps
   the first `need - 1` DISTINCT distractors and drops the rest, so a distractor listed fifth may
   not exist when the text names it. Order the slate by teaching value and cite from the front.
4. **Never let a rounded value carry a worked step.** `num()` rounds to 2 dp, so an explanation
   printed `1/10 + 1/40 = 0.13` and then `1 / 0.13 = 8 hours` — false arithmetic on a page
   teaching arithmetic. Work in fractions, or in a quantity that is exact by construction.
5. **Write distractors in ONE canonical form so identities are visible.** `ar-average-raise`
   failed 8,000/8,000: two distractors were the same expression written differently, and a third
   expanded to the correct answer. Rewriting them all as `base + <multiple of gap>` made both
   obvious. **A slate is a set — check it as one.**
6. **More degenerate draws a sweep cannot rescue** (the Phase 3 rule, four more instances):
   reference height == its own shadow; a 50/50 population split; a 100-question test; a 50%
   discount. In each the collision holds for EVERY swept value, so `sweep()` silently returns its
   `start` and ships the broken item. Exclude the value from the draw.
7. **The official answer key is a distractor SPEC.** OATTS items ship full solution walkthroughs;
   its wrong options are named error modes and its numbers are deliberately whole. **A distractor
   carrying a decimal among integers is eliminable without doing the problem.**

## 🔴 NEVER write a regex through a shell heredoc

`\b` written through a bash heredoc becomes a literal **0x08 backspace byte**. This has now bitten
this project **four times**, and in Phase 5 it silently disabled a validation guard for an entire
phase — the regex compiled to `/<BS>[A-Z]{2,}<BS>/` and matched nothing while reporting clean.

- Use the **Write or Edit tool** for any file containing a backslash escape.
- Scan before declaring a phase done:
  `LC_ALL=C grep -rn $'[\001-\010\013\014\016-\037]' src/pages/theknowledgebase/afoqt/`
- **Test a new guard against input that should FAIL it.** A guard that has never rejected anything
  is indistinguishable from a dead one.

## 🔴 NEVER truncate a doc to write it, and keep doc scripts re-runnable

`PLAN.md` was reduced to **zero bytes twice** in Phase 7, and it is untracked, so git had
nothing to restore. Both times the cause was the same: a script did `io.open(PLAN, 'w')` and
*then* hit a `UnicodeEncodeError`. Opening for write truncates immediately, so the exception
destroyed the file before writing a byte.

- **Encode first, replace last.** Build the whole string, `.encode('utf-8')` it, write a temp
  file, then `os.replace()`. Never open the target until the new content exists.
- **Never write an emoji as an escape.** `🔴` in a Python literal is a lone surrogate
  pair and UTF-8 cannot encode it. Write the character, or use `\U0001F534`. Better: keep prose
  in a `.md` file written with the Write tool and have the script only splice it.
- **A doc script that edits two files is not re-runnable.** Replaying the recovery re-applied
  the `CLAUDE.md` half and duplicated three whole sections here. Split per file, or make the
  edit idempotent.
- **Recovery exists but is not a plan.** A full `Read` of a file survives in the session
  transcript at `~/.claude/projects/<project>/<session>.jsonl`, and the tool calls that wrote
  each section survive too. That is what rebuilt PLAN.md. `docs/afoqt/` is still untracked —
  committing it is the actual fix.

## One figure per run is a SPAN, not a constant (`sheetSpan`)

`sheet: true` shares one figure across a drill. How many questions that figure can carry differs
per subtest, and getting it wrong is invisible to every structural check:

- **Table Reading**: no `sheetSpan`. A 33×33 grid has 1,089 cells and genuinely serves all 40
  questions, which is what the real test does.
- **Block Counting**: `sheetSpan: 6`. A pile numbers six blocks, and the real test rotates piles
  ("one pile image serves 5-13 numbered questions"). Without it a **30-question exam asked six
  questions and repeated the other 24** — every one of them perfectly well formed.

Two things that go with it: index the item off `h.item` rather than drawing at random (retrying
on collision is coupon-collecting, and it duplicated on some rng seeds but not others), and note
that `assembleDrill` shuffles the queue, so `groupByFigure` keeps one figure's questions
contiguous instead of scattering them across the run.

## 🔊 Voice: reading a question aloud is a DATA problem, not an API problem

Built 2026-09-03. Full record: `docs/afoqt/VOICE.md`. Read it before touching `afoqt/voice/` or
`engine/speech.js`.

- **The normalizer was built from an inventory of what the bank actually emits** — every
  non-alphanumeric character and every all-caps token across all 354 templates — not from a guess
  at what a math stem looks like. Do the same before extending it.
- **SUBSTITUTION ORDER IS THE CORRECTNESS.** Three separate defects were pure ordering: signs must
  run *before* the comparison operators (or `12 - 8` reads "twelve negative eight", because once
  `<` is the word "than" you can no longer tell a minus from a negative); implicit multiplication
  must run *before* exponents (or `14x^3(4x + 8)` reads "14 x cubedthe quantity"); function
  application must be settled before either (or `f(x)` reads "fthe quantity x"). All three have
  regression tests naming the exact string.
- **A synthesiser SPELLS an all-caps run**, so `BENEVOLENT most nearly means:` is unanswerable by
  ear until it is lowercased. Real acronyms are an explicit list; geometry labels are detected by
  a rule (strictly ascending letters from A-H) that accepts `AB`/`ABC`/`DEF` and rejects every
  all-caps English word in the bank.
- **The mic must be ABORTED while the synthesiser talks**, not merely ignored — the recogniser
  buffers audio and hands it over afterwards, so the tool answers its own questions.
- 🔴 **NEVER use `speechSynthesis.pause()`/`resume()` as a keepalive.** It is the accepted fix for
  Chrome's ~15s desktop cutoff and it **destroys the audio on a phone** — several mobile TTS
  engines restart the utterance on `resume()` instead of continuing it, so a long question comes
  out as overlapping, half-repeated speech. Trey's report was "a haunted house, scary, evil robot
  voice", which was a BROKEN voice, not a bad one. Short segments plus a per-segment watchdog
  cover the cutoff with none of that.
- **TTS is `src/pages/shared/ttsEngine.js`, and it is SHARED with DLAB** — Web Speech, Piper and
  Kokoro behind one API, both neural models behind a dynamic `import()`. Do not build a fourth
  TTS path; this repo already had one before AFOQT needed it. Web Speech quality is whatever the
  device shipped and no setting improves it, which is why the picker exists.
- **An AudioContext created outside a user gesture starts suspended and never plays.** Synthesis
  is async, so a context built at playback time is always outside the gesture — silent audio, no
  error. `primeAudio()` on the toggle's click, reused everywhere.
- **Kokoro sounds excellent and is ~0.5x real time** (measured: 4s of compute for 7s of speech on
  a desktop CPU). Trey picked `af_heart` by ear and it is the default. **Never synthesise on
  demand** — `shared/ttsCache.js` caches clips by provider+voice+exact text in IndexedDB, the
  next three questions are prefetched while the current one is on screen, and "Prepare all"
  walks a whole run up front. Prefetch is deliberately NOT cancelled by `stop()`.
- ⚠️ **Trey cannot use API keys right now**, so cloud TTS is off the table however much better it
  would be. Offered 2026-09-04 and declined; don't re-propose it unopened.
- 🔴 **SAFARI HAS NO ASYNC ITERATION ON `ReadableStream`**, and it broke Kokoro outright on his
  iPhone — `for await (const B of M)` inside the espeak bundle's module-scope init, so the module
  never evaluated and nothing downstream could help. `ensureStreamAsyncIterator()` in
  `shared/ttsEngine.js` polyfills it (it is a real standard feature Safari has not shipped).
  **Trey's device is an iPhone — assume Safari, not Chrome, when a web API "should" work.**
- **Read the committed build when a minified third-party stack trace arrives.** `dist/assets/` had
  the exact chunk and offset from his error report, which turned a guess into a two-minute lookup.
  The error banner's build id is what makes the local chunk trustworthy.
- **Every defect above passed structurally and was found by reading the output aloud.** Same
  lesson as the knowledge and word-problem subtests above. `node <scratch>/sayit.mjs <SUBTEST>`
  style dumping of `speechFor()` over real instances is the pass that catches them.

---

## Tooling already available (do not re-install or re-derive)

`pdf-parse` v2 (ESM, `new PDFParse({data})` → `.getText({first,last})`) · `jszip` (epub is
a zip) · `react-markdown` + `remark-gfm` · `vitest` · `playwright` · `firebase`.

Existing engine code worth reusing rather than rewriting: `engine/rng.js`
(`mulberry32`, `shuffle`, `weightedSampleWithoutReplacement`), `engine/selection.js`
(`largestRemainderAllocate`), `engine/queue.js` (`reinsertRetry`), `engine/cycle.js`
(active/rest cycler), `engine/dedup.js` (currently dead — wire it up for import dedup).

⚠ `engine/*.selftest.mjs` are plain `node:assert` scripts **not run by `npm test`**. Wire
them into vitest.


## ⏸️ PARKED (Trey, 2026-12-01): the four "Add under..." blocks below are NOT in force
Ignore them: do not follow them and do not move them anywhere. They appeared here uncommitted and Trey has not
decided what to do with them. Remind him about them about once a week (see the memory note
`project_parked_tkb_claude_blocks`). Delete this header only when he decides.

Add near the top of CLAUDE.md under a new ## Output formats section, so it applies before any HTML or document generation.\n\n## Output formats
- Schedules, study plans and finals plans: ALWAYS use a calendar grid (weeks as rows, days as columns). Never use a day-by-day table or list unless I ask for one.
- Build exactly what I ask for. If I ask for names, give names only, with no extra columns, PDFs or files. Offer extras in one line at the end instead of building them.
Add under a ## Memory & personal data section, next to any existing STATE.md conventions.\n\n## Persist personal data immediately
- Whenever I give fitness results (run times, PFRA scores, 2-mile times, paces), log them right away to fitness/LOG.md with the date. Read that log before giving any training or pace advice.
- Sanity-check numbers that look implausible against my logged history, such as a 2-mile time far off my trend. Ask about the number instead of computing from it.
- Only write rules or notes to memory/STATE.md when I ask for it.
Add under a ## Accuracy section near the top of CLAUDE.md.\n\n## Accuracy over guessing
- For military writing (signature blocks, memos, OPORDs), check the Tongue and Quill / AFH 33-337 or the relevant AFI before answering. Cite the section you used.
- For science and coursework facts (micro tests, lab procedures), verify the fact before stating it. Say so if you're unsure.
- When I tell you to assume something (e.g., 'assume 7:50 pace is achievable'), take it as given. Don't build tests or time trials to check it.
- For login/sign-in steps (Teams, Canvas, Learning Suite), use my BYU account flow and don't guess at other schools' flows.
Add under a ## Environment / Tooling section.\n\n## Shell & editing on this machine (Windows)
- Use the Edit/Write tools for file changes. Never use heredocs or sed for edits.
- For git commits, write the message to a temp file and run `git commit -F msgfile`, because PowerShell mangles inline messages.
- Don't echo bash/PowerShell commands into chat. Just report results.
- Before overwriting scraped or extracted data (e.g., mapgenie extracts), check that the new result is non-empty. If it's empty, abort instead of writing it.

---

## Quiz and test rules (moved here from the old root CLAUDE.md, 2026-12-02)

<!-- Moved word for word from the old root CLAUDE.md on 2026-12-02. Rules first; history in LESSONS.md. -->

**Every quiz / test / drill, without being asked**
6. Back / Next between questions (buttons and arrow keys), and answers can be changed until it is finished.
7. A hint ladder per question (5-7 steps). The first hints name what you need to know (constants, equations) WITHOUT values;
   no hint ever states the answer.
8. **No letter hotkeys for answering.** Tap or click only. No hotkey ever fires on a Ctrl/Cmd/Alt chord (Ctrl+C was answering
   questions).
9. Hotkeys are ignored while typing in an input or the Notes panel.
9a. (2026-12-08) **No key ever ends, finishes or quits a test.** Esc may close an open panel, nothing more; ending a run is
   a button only. Trey hit Esc mid-test and lost the run: *"NOT SUPPOSED TO HAPPEN. REMOVE THAT NOW."*
10. A results screen that shows every question, his answer, the right answer and the explanation.
11. The course reference sheet opens mid-run where the course has one.
12. A direct, obvious way to START a test from the place he will look for it. A study page that lists templates with no start
   button is a dead end.
13. Works on his iPhone in Safari at phone width: tap targets, no hover-only controls.
14. (2026-12-20) **Every new quiz runs on the shared runner `quiz/QuizRunner.jsx`; its features are flags in `quiz/quizDefaults.js`**
   (a course or quiz names only its overrides). Every question carries a `topic` and a `source` (`quiz/questionFormat.js`).

(2026-12-06) **CHEM tests: a HELP ME button on every question** opens Perplexity in a new tab with the question, its choices
and a 4-sentence ask to be taught it (foundations first, then the steps, never just the answer): `helpUrl` in
`courses/chem/views/ChemDrillRunner.jsx`. It is a plain link, not `window.open`, so iPhone Safari never blocks it. Not on the
AFOQT runners unless he asks.

## 🧪 Question engines (AFOQT, course engines, every future test): read the skill FIRST

Trey, 2026-10-25: *"The engine and the templates being bad: this is reoccurring. I've brought it up a dozen times now. I'm tired of
agents building shallow flimsy templates. I should be able to say 'I want a 100 question test on ONLY this one thing' and get 100
questions that never repeat and vary as much as possible, questions that would be seen on a real test, not garbage worded weird to
make '1 more' unique question … a general comment for every single section of my AFOQT and future tests we build with engines."*

**Before you create, extend, audit or report on ANY question generator, template, bank or drill, read
`.claude/skills/question-engine-quality/SKILL.md`.** It is the standard: a generator is a data model with many variants and many
kinds of question, never one sentence with new numbers; the acceptance test is `npm run afoqt:concept-audit -- --concept=<id> --n=100`
(read the output); `npm run afoqt:audit-all` ranks every topic in every subtest. Live scoreboard:
`src/pages/theknowledgebase/docs/afoqt/ENGINE-AUDIT.md`. This applies to AR, MK, AI, WK, VA, RC, PS, SJ, IC, BC, TR and the CHEM and other course engines alike.

---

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
