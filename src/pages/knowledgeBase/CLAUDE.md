# CLAUDE.md — TheKnowledgeBase (TKB) / AFOQT

Folder-local rules for `src/pages/knowledgeBase/`. The root `CLAUDE.md` still applies on top of this.
This file holds the rules every session needs. The full text and the reasons live in the files below; read the one that
matches your work BEFORE you start it (2026-12-23: this file had grown to ~16k tokens per request).

| Before you touch | Read first |
|---|---|
| Any AFOQT template, engine, figure, word bank, QC script, voice, or the Barron's/Trivium books | `docs/afoqt/AGENT-RULES.md` |
| Any question generator, template, bank or drill (AFOQT, CHEM and every course engine) | `.claude/skills/question-engine-quality/SKILL.md`. Acceptance test: `npm run afoqt:concept-audit -- --concept=<id> --n=100` (read the output); scoreboard `docs/afoqt/ENGINE-AUDIT.md` |
| Generating a single AFOQT question | `docs/afoqt/QUESTION-DOCTRINE.md` |
| `engine/drill.js`, `generator.js`, `bank.js`, `words.js`, or any "how many words" question | `docs/afoqt/QUESTION-SELECTION.md` |
| Building a course bank, or a course test screen | `courses/COURSE-RULES.md` |
| Ingesting new course material from Drive | `courses/AGENT-PROMPT.md` (binding manual, read in full) |
| Reading Drive files, PDFs, HEIC photos; writing docs or regexes from a script | `docs/AGENT-TOOLING.md` |
| What AFOQT has built, flagged, or deliberately scoped out | `docs/afoqt/HANDOFF.md` (engine history: `HANDOFF-ARCHIVE.md`) |
| Live state | AFOQT: `docs/afoqt/PLAN.md`. Courses: `courses/PLAN.md` then `courses/DATA-MODEL.md`. Update at the end of every block. |

## What lives here
| Route | What |
|---|---|
| `/TKB` | General-knowledge rapid-review flashcards (the original tool) |
| `/TKB/review`, `/TKB/decks`, `/TKB/settings` | Original tool — **do not redesign, additive changes only** |
| (naming) | A flashcard set is a **Deck** on screen (was "Subject", too close to Courses; Trey, 2026-12-25). Code and stored data keep `subject`/`subjectId`: never rename those keys. `/TKB/subjects` redirects. |
| `/TKB/asvab` | Parked ASVAB module, read-only entry onto the existing deck |
| `/TKB/afoqt/*` | AFOQT training module (MK, AR, TR, AI, IC, BC live) |
| `/TKB/afoqt/subtest/:code` | One page per subtest. Anything owned by ONE subtest lives here, not on the dashboard (`OWNED` in `views/SubtestHub.jsx`). |
| `/TKB/courses/*` | Courses module: per-course docs, real-question capture, zero-AI generation feeding TKB's spaced review |

**AFROTC is NOT part of TKB** (moved 2026-10-25). Never add anything AFROTC under this folder; it lives in `src/pages/afrotc/`
(rules in its `CLAUDE.md`). Old `/TKB/afoqt/afrotc` links redirect via `AfrotcMoved` in `AfoqtApp.jsx`.

## 🔴🔴 YOU ARE THE TEST CREATOR. A THIN SUBTEST IS YOUR FAILURE, NOT A FACT YOU REPORT. (Trey, 2026-09-18)
1. Before reporting any count, ask "is this actually enough", not "does the structural check pass". `afoqt:selftest` proves a
   template can't emit a broken question, never that the bank is deep or good.
2. A low number is a task, not a caveat: fix it in the same session if reasonably scoped, or say exactly what fixing it needs and ask.
3. "Templates" (shapes), "distinct questions" and "answer choices" are different units. Name the unit every time. Shuffling five
   fixed choices is never a new question.
4. A hand-authored bank (Reading Comprehension) needs MORE content over time; "we built the engine" is not "the bank is deep enough".
5. When asked to expand a subtest, research and write real content yourself, calibrated to the ruler books and the distractor bar
   in `docs/afoqt/RC-AUTHORING-SPEC.md` §2/§4a/§4b. Don't wait to be told the words.
6. A template is a GENERATOR: model the subject as data, vary the figure, orientation, hidden part, labels and wording, and cover
   different KINDS of question. Print a 20-question drill and read it; pin variety in a test. Applies to EVERY subtest.
   Run `npm run afoqt:audit-all` before saying any subtest is filled out.
Never claim false "100% complete" or pad with weak filler; report real gaps with specifics.

## 🔴 Counts and depth
- **NEVER state a content count from memory, a doc or a grep.** Call `subtestInventory(code)` in `engine/inventory.js` and quote it.
  If an agent's claim disagrees with the subtest hub screen, the screen is right.
- **Depth, not bank size, is readiness:** `nonRepeatingRuns(code)`. Reading Comprehension is the thinnest subtest that counts.

## THE TWO RULES THAT MATTER MOST (full text: `docs/afoqt/QUESTION-DOCTRINE.md`)
1. **Iterate at the SAME difficulty.** `2 + 2` iterates to `3 + 4`, never to `2 × 354`; a harder question is a different
   template with its own `band`. **Distractors are error-modes** (sign error, forgot to halve), never random noise.
2. **No orphan concepts.** No lesson teaches what nothing tests; no question tests what no chapter taught. `npm run afoqt:coverage`.
   OVERPREPARE intelligently: edge cases a real question might veer into are welcome, paid for in questions.

`ingestion/` (mmluAdapter, openTdbAdapter, triviaApiAdapter) polluted the ASVAB deck: slated for deletion, never revive or extend
it (story in `LESSONS.md`).

## Hard constraints
1. **The ASVAB deck is READ-ONLY.** `asvabQuestions.json`, `asvabSubject.js` and `subj-asvab` questions in user storage stay
   exactly as they are: no retiring, re-filing, difficulty re-derivation or `CONTENT_SYNC_VERSION` bump. Junk and misfiled
   questions are filtered out of the COPY that feeds AFOQT only.
2. **Never ship verbatim commercial question text in the AFOQT deck.** Barron's, Trivium and the Complete Study Guide are a ruler,
   not a corpus. Only official AF material (OATTS, AFPC pamphlet) ships verbatim, as `provenance.kind: 'real'`.
   🔴 **Not in `courses/`:** there, quoting definitions and his real quiz questions exactly is REQUIRED
   (`courses/AGENT-PROMPT.md` §2 rule 5). The repo is PUBLIC (checked 2026-12-18); the rule stands on the licence reason.
3. **CSS prefix `afq-`** for AFOQT, `tkb-` for everything else. Inherit `--tkb-*` tokens; no new palette.
4. **Lessons are markdown** rendered with `react-markdown`.
5. Mastery is tracked **per template, not per instance**; `(templateId, seed)` regenerates byte-identically. One Firestore doc:
   `users/{uid}/afoqt/progress`.

## AFOQT traps that need no file open (details in `docs/afoqt/AGENT-RULES.md`)
- **Form T is current.** Rotated Blocks, Hidden Figures, General Science, Mechanical Comprehension are gone; anything listing them is Form S.
- No calculus or trig in MK. No guessing penalty. IC has 4 options, every other subtest 5.
- Composite count is DISPUTED (six vs seven with Situational Judgment): never state "six" as settled.
- 400 selftest samples is not enough: run `npm run afoqt:selftest -- --samples=8000` before declaring a batch done.
- Every knowledge, word-problem and voice defect so far passed every structural check and was found by READING the output
  (`npm run afoqt:sample`, `afoqt:speech`). Reading it is not optional.
- AFOQT engine imports carry explicit `.js` extensions (QC scripts run on plain node).

## Tooling traps that need no file open (details in `docs/AGENT-TOOLING.md`)
- The Drive letter is `G:` OR `H:` depending on the machine. Resolve it at runtime; never hardcode it, never "fix" docs to one letter.
- PDF pages render with `pdf-parse` v2 `getScreenshot` (the Read tool can't open a PDF); look at figures yourself before asking Trey.
- HEIC: `sharp` can't decode it; use Windows' WIC codec. `convert` on Windows is NOT ImageMagick.
- **Edit files with the Edit/Write tools, never heredocs or sed** (a heredoc turns `\b` into a backspace byte). On Windows,
  commit with `git commit -F msgfile`. Report results, don't echo shell commands into chat.
- **NEVER truncate a doc to write it:** build the content, write a temp file, then replace. Keep doc scripts re-runnable.
- Extracted book text goes to the scratchpad, never the repo.
- Before overwriting scraped or extracted data, check the new result is non-empty; if it is empty, abort instead of writing it.

## 🔴 Every quiz/test REUSES the shared runner. Never build one from scratch. (Trey, 2026-11-02; story in `LESSONS.md`)
Every new quiz runs on `quiz/QuizRunner.jsx`; its features are flags in `quiz/quizDefaults.js` (a quiz names only its overrides).
Every question carries a `topic` and a `source` (`quiz/questionFormat.js`). Without being asked, every quiz/test/drill has:
- Back / Next (buttons and arrow keys), answers changeable until finished.
- A hint ladder per question (5-7 steps; the first names the constants/equations needed WITHOUT values; no hint states the answer).
- **No letter hotkeys for answering** (tap or click only); no hotkey fires on a Ctrl/Cmd/Alt chord; hotkeys ignored while typing in an input or Notes.
- (2026-12-08) **No key ever ends, finishes or quits a test.** Esc may close a panel, nothing more; ending is a button only.
- A results screen with every question, his answer, the right answer and the explanation.
- The course reference sheet openable mid-run where the course has one.
- A direct, obvious START button where he will look for it (a study page listing templates with no start button is a dead end).
- Works on his iPhone in Safari at phone width (tap targets, no hover-only controls).
Before claiming a feature "doesn't exist", search the whole repo AND his Drive. Batch fixes into ONE push.
(2026-12-06) CHEM tests: a HELP ME button on every question opens Perplexity in a new tab with the question, its choices and a
4-sentence ask to be taught it (foundations first, then the steps, never just the answer): `helpUrl` in `ChemDrillRunner.jsx`.
A plain link, not `window.open`, so iPhone Safari never blocks it. Not on AFOQT runners unless he asks. Course test preferences (check on tap, copy buttons, "Stuck? Practice this", practice exam order,
ACS final proof): `courses/COURSE-RULES.md`.

## Course banks (full text: `courses/COURSE-RULES.md`)
- **Build order: textbook chapters → instructor material → ACS, never ACS-first.**
- An instructor's review handout is an exam blueprint; map each template to its numbered question.
- His Canvas quiz PDFs are the best source; no text layer, and the questions start on PAGE 3.
- **NEVER default a study surface to chapters the class has not reached:** `STUDIED_THROUGH_CHAPTER` in
  `courses/chem/syllabusMap.js` is the single source of truth. Scope by BOOK SECTION, not ACS chapter.

## 📚 Public sources: the `public-curriculum` skill (2026-11-01)
For a curriculum or "where to read more", link real university/professional pages from his database at
`G:\My Drive\SupplementalCourseDocs\_LearningSources\` instead of writing the lesson. The professor's own material stays first.
- (2026-12-20) **AFOQT lessons are curricula built from public sources, not lessons Claude writes.** Each chapter is real material
  (FAA handbook sections and figures, courses, YouTube clips with exact start and end times); Claude adds only order and one-line
  framing. **Never use a term before the lesson has taught it.** Story: `LESSONS.md`, 2026-12-20.

## Output and personal data (Trey adopted these 2026-12-23; parked as drafts since 2026-12-01)
- Schedules, study plans and finals plans: ALWAYS a calendar grid (weeks as rows, days as columns), never a day-by-day table
  or list unless he asks for one.
- Build exactly what he asks for. Names asked for = names only: no extra columns, PDFs or files. Offer extras in one line at the end.
- Fitness results he gives (run times, PFRA scores, 2-mile times, paces): log them right away, with the date, in MFT's
  `src/pages/fitnessTracker/runningworkouts/training.md` (rules: `fitnesstracker/CLAUDE.md`); read it before any training or pace advice.
- Sanity-check a number that looks implausible against his logged history (a 2-mile time far off his trend): ask about it
  instead of computing from it.
- Only write rules or notes to memory/STATE.md when he asks for it.
- When he says to assume something ("assume 7:50 pace is achievable"), take it as given; don't build tests or time trials to check it.
- ROTC emails and homework: check sources first and use his BYU sign-in flow (`courses/SCHOOL-OPS-RULES.md`, "Accuracy").
