# Every quiz, exam and drill on the site, side by side (2026-12-14)

**Why this exists.** Trey, 2026-12-14: *"every course has a different version of the test! That's a problem that needs fixed
because ALL quizzes/exams across everything in the TKB/AFOQT should have 90% similar style of quizzes/exams. So I want each
quiz/exam type to be documented with all their different features so we can decide which features should go into a default
quiz."* This file is that record. The last column of the big table is my proposal for the default quiz; **Trey decides**.
When he has, the decisions go in "Decided" at the bottom and the shared runner is built to them (plan:
`courses/biol1610/PROJECT.md` section E).

**How it was made.** A Haiku agent read every runner's code and cited line numbers; I re-checked the main claims against the
code (the hotkey defects, the false "Press A / B / C" text, the hint ladders, the CHEM "Check each answer" default). Nothing
was run in a browser. Line numbers are as of 2026-12-14.

## 1. The runners

**Question-and-answer quizzes and exams** (the ones the default quiz would replace):

| Short name | What it is | File | Reached at |
|---|---|---|---|
| AFOQT Drill | Air Force Officer Qualifying Test practice drill, any subtest | `afoqt/views/DrillRunner.jsx` (831 lines) | `/TKB/afoqt/drill/run` |
| AFOQT Exam | Full 14-part AFOQT practice exam, timed, one way only | `afoqt/views/ExamRunner.jsx` (434) | `/TKB/afoqt/exam/run` |
| AFOQT Diagnostic | Six questions per scored subtest, to find weak areas | `afoqt/views/DiagnosticRunner.jsx` (259) | `/TKB/afoqt/diagnostic` |
| CHEM test | Every CHEM 1210 quiz, chapter test, practice exam and ACS (American Chemical Society) final | `courses/chem/views/ChemDrillRunner.jsx` (494) | `/TKB/courses/chem/drill/run` |
| CHEM Quick Review | Endless one-question-at-a-time stream, nothing saved | `courses/chem/views/ChemQuickReview.jsx` (216) | `/TKB/courses/chem/quick` |
| CHEM Exam 2 Sweep | Standalone page from the night before CHEM Exam 2 | Drive `CHEM1210\Exam2_Skill_Sweep.html` | opened as a file |

**Flashcards and other drills** (different jobs; listed so nothing is missed, not proposed for replacement):
TKB card review (`TkbReview.jsx`, `/TKB/review`), AFOQT word cards (`afoqt/views/CardsView.jsx`), the shared flip deck
(`src/pages/shared/FlipDeck.jsx`, used by the AFROTC knowledge cards and rank drill), AFROTC rank drill
(`afrotc/study/RankDrill.jsx`), AFROTC song memorizer (`afrotc/study/SongMemorizer.jsx`), the language vocabulary quiz
(`lang/LangQuiz.jsx`), the DLAB (Defense Language Aptitude Battery) test (`dlab/views/TestView.jsx`), and three standalone
Drive pages (AFROTC `Cadet_Rank_Quiz.html`, MICR 2065 `Blood_Flashcards.html`). Microbiology 2060 never had a quiz runner on
the site (its quizzes were study-guide PDFs and worksheets).

## 2. Feature by feature

Y = has it, N = does not, P = partly. "House rule" marks rules already in the TKB CLAUDE.md that every quiz owes.

| Feature | AFOQT Drill | AFOQT Exam | AFOQT Diagnostic | CHEM test | CHEM Quick Review | Proposed default |
|---|---|---|---|---|---|---|
| **Moving around** | | | | | | |
| Back / Next buttons (house rule) | Y | N | N | Y | Next only | **Yes** |
| Arrow keys move between questions (house rule) | Y | N | N | Y | N | **Yes** |
| Change an answer until finished (house rule) | Y | N | N | Y | N | **Yes** |
| Numbered question grid, jump to any question | Y | N | N | N | N | **Yes** |
| Flag a question to come back to | Y | N | N | N | N | **Yes** |
| **Answering** | | | | | | |
| No letter hotkeys for answering (house rule) | Y, but screen falsely says "Press A / B / C" | Y, same false text | **N: letters answer** | Y | Y | **Yes** |
| Nothing fires on Ctrl / Cmd / Alt (house rule) | Y | Y | **N: Ctrl+C answers C** | Y | **N** | **Yes** |
| Keys ignored while typing in Notes (house rule) | Y | Y | Y | Y | Y | **Yes** |
| Right / wrong shown the moment you tap | N | N | N | Y (switch, on by default) | Y | **Yes, as a switch, on in practice, off in exam mode** |
| Shows the right answer when you are wrong | N (results only) | N | N | N (on purpose, Trey 12-06) | Y | **No during the run; yes on the results screen** |
| **Help during a question** | | | | | | |
| Hint ladder, 5-7 steps, never states the answer (house rule) | **N** | N | N | Y (up to 7) | N | **Yes in practice; off in exam mode** |
| Reference sheet opens mid-run (house rule, where the course has one) | N | N | N | Y | Y | **Yes, when the course has one** |
| Copy question button | Y | N | N | Y | N | **Yes** |
| HELP ME button (opens Perplexity to teach the question) | N | N | N | Y | N | **Yes in practice** (Trey 12-06 said CHEM only unless he asks: needs his yes) |
| "Stuck? Practice this" (5 or 10 more like it) | N | N | N | Y | N | **Yes; for a real-question bank it means "more real questions from the same section"** |
| Read the question aloud | Y | Y | Y | N | N | **Yes (shared voice engine)** |
| Figures and pictures in questions or choices | Y | Y | Y | N | N | **Yes (Biology needs figures)** |
| Math and chemistry notation | Y | Y | Y | Y (own notation) | Y | **Yes** |
| **Timing and modes** | | | | | | |
| Timer, time limit, pace check | Y | Y | Y | N | N | **Yes, off by default in practice, on in exam mode** |
| Practice mode and exam mode | Y | exam only | exam only | P | practice only | **Yes, one switch** |
| Pick how many questions and which chapters | Y | N | N | Y | Y | **Yes** |
| **After the run** | | | | | | |
| Results: every question, your answer, right answer, explanation (house rule) | Y | P (summary only) | P | Y | N | **Yes** |
| Why each wrong choice is wrong | P (results) | P (summary) | P | P (results) | Y | **Yes, on the results screen** |
| Mistakes ranked by kind ("2x read Y as ascending") | Y | Y | P | Y | N | **Yes, where the questions name their mistakes** |
| Copy question and answer for each miss | Y | N | N | Y | N | **Yes** |
| Where each question came from (book, chapter, number) | Y | N | N | N | N | **Yes (required for public-book questions)** |
| Missed questions come back later | Y | P | N | N | N | **Yes** |
| **Saving** | | | | | | |
| A run survives a refresh, with "Resume it" | **N** | Y | N | Y | N | **Yes** |
| Works on iPhone Safari at phone width (house rule) | Y | Y | Y | Y | Y | **Yes** |

**Kept per subtest or per course, not in the default:** AFOQT Word Knowledge "cheat mode" and add-to-word-bank; AFOQT chapter
test-out and mastery gates; CHEM's chapter weighting for exams (new chapters count double; Biology 1610 will want this too, so
it may move into the default).

## 3. Defects found while reading (code only, not run)

**All fixed 2026-12-14** (Trey: "yes fix them all"), not pushed. Checked: `quizHotkeys.test.js` (new) fails if any key
listener in TKB, AFROTC, shared, lang or DLAB lacks a Ctrl/Cmd/Alt guard or if a screen says "Press A / B / C"; the full
TKB and AFROTC test suites pass; the drill's refresh-and-resume was run in a headless browser (same questions, same place,
answer kept, "Start a fresh one" clears it). The test found three more files the first audit missed (AFROTC song
memorizer, knowledge list, `fundamentals/rank-quiz.html`). Item 5 was a false alarm: flashcard mode runs only the flip deck.
The original list:

1. **AFOQT Diagnostic answers on a letter key with no Ctrl guard**: Ctrl+C answers C, Ctrl+A answers A
   (`DiagnosticRunner.jsx` 165-172). The same bug was fixed in the AFOQT Drill on 2026-11-02.
2. **AFOQT Drill and AFOQT Exam tell you "Press A / B / C … to answer" and those keys do nothing**
   (`DrillRunner.jsx` 793-794, `ExamRunner.jsx` 431). The text should go.
3. **No Ctrl guard** in TKB card review (Ctrl+A locks in, Ctrl+F flags), AFOQT word cards, CHEM Quick Review (Ctrl+Enter
   advances), AFROTC rank drill (Ctrl+1-4 answers; Ctrl+R restarts as the page reloads), and the two standalone Drive pages
   (CHEM Exam 2 Sweep, Cadet Rank Quiz).
4. **AFOQT Drill ends the run on Escape with no "are you sure"** (`DrillRunner.jsx` 444), and **does not save a run in
   progress**, so a refresh loses every answer.
5. **AFROTC rank drill, flash mode, probably handles Space and R twice** (its own listener and the flip deck's). Needs a
   browser check.

## 4. Copied code that a shared runner would replace

The same keyboard guard is written about 12 times (which is how the missing Ctrl guards happened); copy-to-clipboard three
times with two different question formatters; the countdown and auto-guess three times; the results and mistake ranking
three times; three separate hint systems; and a separate save layer per area. The only shared quiz piece today is the flip
deck.

## Decided

- 2026-12-14: fix every defect in section 3 (done).
- 2026-12-20: Trey decided the default quiz (his words: *"a set of default triggers/features that go into each quiz and then a
  set of toggle features so that the ability is hardcoded and if I want to add or take away, I can go into the flags"*).
  Built as the shared runner `quiz/QuizRunner.jsx`; the defaults are ONE file, `quiz/quizDefaults.js`.
  - **Locked, not flags:** Back/Next and arrow keys; change any answer until finished; no letter hotkeys, nothing on
    Ctrl/Cmd/Alt, keys off while typing; no key ends a quiz; results with every question, his answer, the right answer
    and the explanation; iPhone Safari at phone width.
  - **Default on, a flag can turn each off:** Practice/Exam switch, which drives right/wrong on tap (practice on, exam
    off), the 5-7 step hint ladder (practice on, exam off) and the timer (practice off, exam on); pick question count and
    chapters; question grid; flag for later; why each wrong choice is wrong (results); Copy question and Copy question and
    answer on misses; source on every question; missed questions come back (until right on 3 separate days); resume after
    a refresh; figures and super/subscript notation; **misses ranked by topic** (Trey: *"That's how we track progress ...
    every engine should build around that"*, so `topic` is a required field in `quiz/questionFormat.js`, with an optional
    mistake type per choice); **reference sheet for every science course** (Biology included); **HELP ME for every college
    course**, in practice mode.
  - **Off by default, a quiz turns each on:** "Stuck? N more on this topic", read aloud (shared voice engine).
  - **Not runner features:** new-chapter weighting is set when an exam is defined (a quiz's `weights`), not a flag
    (Trey: *"an architectural choice that needs to be decided when the exam is created"*). AFOQT extras (Word Knowledge
    cheat mode, word bank, test-out and mastery gates) stay in AFOQT code.
  - **How to change a feature:** for every quiz, edit `DEFAULT_FLAGS`; for one course or quiz, add the flag to its
    `flags` (a misspelt flag throws). Tests: `quiz/quiz.test.js`; `quizSurfaces.test.js` fails if a new quiz screen is
    built outside `quiz/` (the five runners in section 1 are listed as known exceptions until each is moved).
  - First user: Biology 1610 (`courses/biol1610/`). CHEM, AFOQT and the rest move over later, one at a time.
