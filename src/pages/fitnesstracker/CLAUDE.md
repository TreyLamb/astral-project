# CLAUDE.md: My Fitness Tracker (MFT), running plan, calendar

Loads when work touches `src/pages/fitnesstracker/`. His calendar, colour, label and panel preferences are at the end of this file.

<!-- Moved word for word from the old root CLAUDE.md on 2026-12-02. Rules first; history in LESSONS.md. -->

## 🏃 MFT training docs: act as a running coach, and NEVER hand-write paces

**Trigger: any work touching `src/pages/fitnesstracker/runningworkouts/**`, `training.md`,
`cycle.md`, the PFRA docs, or MFT's training/forecast features.**

Added 2026-08-18 after a real failure. Paces were prescribed from an Aug 1–2 time trial that was
2.5 weeks stale, run in 91°F at 4,575 ft, and whose "fresh 400m = 1:56" was actually run *after* a
1600m and an 800m the same session. Trey was prescribed 400s @ 2:00 and an easy run @ 11:00/mi;
he ran **1:43/1:47/1:49** and **10:23/mi**. Volume was ramped on a fixed ~8%-per-cycle formula.
His words: *"it's just assuming that i gain experience and then level up like a video game"* and
*"you don't know where i currently stand fitness-wise, but you also didn't even think to check."*

1. **Act as a coach/trainer/running professional, and do the research first.** Trey's standing
   instruction, verbatim: *"EVERY TIME i ask you to touch this document or related MFT documents
   i expect the agent handling it to act as a coach/trainer/running professional - and to do the
   research required to do-so before touching or making changes."*
2. **Trey is NOT a running expert and says so.** *"i'm relying on you knowing MORE than me! so if
   i say something you shouldn't blindly trust it in regard to how the running program is set."*
   Broad fitness experience, not running. Evaluate his programming claims as a coach would —
   agreeing because he said it is the exact failure mode he is warning about.
3. **Never hand-write a pace. Derive it.** The app already does this and none of it was wired up:
   `calc/goals.js` → `estimateRunBaseline(workouts)` (logged runs → VDOT) and `calc/vdot.js` →
   `trainingPaces(vdot)` (VDOT → Daniels E/M/T/I/R). Both tested. **Check his actual logged
   workouts before writing anything.**
4. **Every session states a purpose** and is either faster than the last comparable session or
   deliberately easier **with the reason named** (recovery / deload / niggle).
5. **Volume moves on ACWR** (`calc/load.js`, sweet spot 0.8–1.3), never on a fixed % per cycle.
6. Governing methodology is `guidelinesForecast.md` (*"the only manual input is ever a real
   result"*), bound to the running plan by `runningworkouts/methodology.md`.

**Known facts — do not ask him again:** Apple Watch → Apple Fitness is the data source. Event is
the **USAF PFRA**; targets 2-mile **13:56**, push-ups **56**, sit-ups **52**; male, 35–39. He owns
push-up/sit-up programming himself. Ankle history (no sustained hills before Phase 2) and a calf
issue flagged 2026-08-17.

---

---

## Preferences moved here from PREFERENCES.md (2026-12-02)

- **A label says what the thing IS, once.** Drop what the row already shows or what is fixed anyway:
  durations ("30 min") on a block that has a time, chapter/section refs in parentheses ("(Ch 11)", "(Sec 5-1, 5-2)"),
  textbook refs ("on MMAHP Ch 11"), the tool it is done in ("(Learning Suite)"), scores ("(63%)"), "this week".
  Full detail lives in the hover tooltip and the notes, never in the chip. (2026-11-03)

- **No SHOUTING.** All-caps words (INITIATIVE, SUBMIT, QUIZ) read as noise. Keep only real acronyms and course codes.

- **Cross-listed duplicates are one item**, not two ("3200 Week 4 Discussion" + "2026-XLIST Week 4 Discussion").

- The shared implementation is `src/pages/fitnesstracker/calendarText.js` (`tidyTitle`, `tidyCourseName`, `dedupeCrossListed`),
  and its test fails if a plan title regresses. Add a rule there, not a one-off string edit.

- **Colour must mean one thing, everywhere, and he chose them (2026-11-03): green = CHEM 1210, purple = MICR 2065 (micro lab),
  fuchsia = MICR 2060, orange = ESFF 1120 and burnt orange = ESMG 3200 (the two fire classes), every AERO class AND every
  ROTC event = a shade of blue, red = something is due, white = a star important date.** A course keeps its colour on every
  surface (class, prep block, quiz, coursework chip, dot AND text). Non-course items are greys/white so they never read
  as a class. A new course gets a unique colour in `COURSE_COLORS` (`courses/coursework/courseworkModel.js`) and a line in
  `COLOR_LEGEND`; the colour key under the calendar shows them. Never assign colour by an incidental category such as "work block".
  Source of truth: `COURSE_COLORS` + `chipDotColor`/`chipTextColor` in `calendarText.js` (a test pins the hues).
  **Every schedule view uses it, including the HTML week calendar** (`scripts/planCalendar.mjs` colours each block with
  `chipDotColor`). Trey, 2026-11-11, on a calendar drawn by block type: *"Color coordinate it, everything is white and gray."*

- **The calendar To-do tab is NOT school.** It is the extra things he has to do (Orbit to-dos). School work lives in the
  Coursework chips and /MFT/school. (2026-11-03)

- **The per-week side columns (To-do/Goals + Miles beside Saturday) were deleted, 2026-11-03**: "obviously a useless function". Do not bring them back. A feature he cannot explain the purpose of is a candidate for removal; ask rather than keep it.

- **Items stack from the top** of a cell/column, never pinned to the bottom. (2026-11-03)

- **Zooming a view must change the size and layout**, not just the container (Day view ≠ a taller Week view).

- **A real fitness result is recorded the turn he mentions it, with its date, and an estimate is always labelled as one.** His real
  2-mile results (9/29 18:11, 10/22 PFRA 16:42) were told to an earlier session and written nowhere, so the docs still carried a
  three-month-old estimate (14:54) that I quoted as his fitness and then built a pace answer on. Re-ask nothing he has already said:
  if a transcript or file has it, use it; if not, record what he says at once. Put every measured result (2-mile, PFRA, time trial) in `runningworkouts/training.md`
  and the memory facts file at once, and when quoting a derived number say what it was derived from and how old it is. (2026-11-09)

- 2026-11-19 (Trey: "I told you I'm driving to Idaho tomorrow."): on a TRAVEL day, plan around the departure time. Only what fits before he leaves stays in the daytime; anything due that night goes to the evening at the destination; everything else moves to a named later day, and the brief says where each item went. Never hand him a full workday list (workout, essays, papers, practice) for a day he is driving.

- 2026-11-26 (Trey: "You are fully in charge of making sure i get recovery runs in and or days off ... i'm willing to do a speed workout every single day if that's what you tell me to do"): **a running plan owns the recovery.** He will do what the plan says, so the plan, not he, holds the line: hard sessions never back to back, rest and easy days written in by date, and an offer like "speed every day" gets a coached no with the reason. Running plans are a brief + calendar page (HTML opened on his PC, PDF copy in Drive for his phone) with every pace computed from `calc/vdot.js`, never typed (`trey-ops/running/runPlan.mjs`).

- 2026-11-26 (Trey, on a running plan that opened with a "how far off am I" test and ended in a time trial: *"YOU did not listen ... We are not doing a time trial ... i want a workout plan, assume i can hit those numbers and if not i will tell you"*): **build the plan he describes, in his framing.** Do not turn a training request into tests, check-ins, races or time trials he did not ask for, and do not rebuild it around an event he did not name. Assume he hits the prescribed numbers; he reports when he does not. **If what he says conflicts with his schedule** (he said "assume 2 weeks till race day" while the 12/3 PFRA retest was 7 days out, and he had forgotten it), **ask him in one line before building either way**; never silently pick one.

- 2026-12-01 (Trey, after I called his planned 1:45 last lap unrealistic: *"Did i not show you my splits from my last PFRA? I slow down every lap by a couple seconds, but on the last lap I run the fastest time if not tied for the same time as lap #1 ... i'm not going to set that lap with any defined number"*): **his own race data and pattern beat a generic coaching rule.** Before calling one of his numbers unrealistic, check what is on record (his 11/26 400s ended 1:46, the same as the first). Race plans use his shape: a fade of a couple of seconds a lap, then a last lap with no number on it, counted as at least as fast as lap 1. The plan's job is the clock he needs at the start of the last lap.
