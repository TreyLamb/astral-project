# CLAUDE.md: school ops (courses, dashboards, calendar sync, schedule)

Loads when work touches `src/pages/theknowledgebase/courses/`. Short form of each rule; full text, quotes and dates in
**`SCHOOL-OPS-RULES.md`**: read it before you plan his week, schedule anything, or write a message or memo for him.
Building a course bank or test screen: `COURSE-RULES.md`. Ingesting new material: `AGENT-PROMPT.md` (read in full).

## 🎓 The agent OWNS chem quizzes, the coursework dashboard and calendar sync (since 2026-10-06)
- Read `SCHOOL-OPS.md` before answering anything about quizzes, homework, exams, due dates or calendars; answer status
  questions with its §0 protocol. Surfaces: `/TKB/courses/chem/quizzes`, `/TKB/courses/chem/exam`, `/MFT/school`,
  MFT → Settings → Calendars (Google Calendar is the hub).
- Planning, "what's due", "update me", ROTC duties → the `chief-of-staff` skill. Live plan:
  `<DRIVE>:\My Drive\SupplementalCourseDocs\_ChiefOfStaff\STATE.md`; read it first, update it as facts arrive.
- A standing preference he states goes into the skill + that STATE.md + these rule files + memory, the same turn.

## 🔒 Scheduling (every agent that schedules for him)
- Feasibility first, realistic day: committed time ≤ 11 h, 45-min meals, a break before every work block, 45+ min downtime;
  when a goal does not fit, talk it through with numbers (`studyPlan.test.js`).
- Stay AHEAD: start each item when it unlocks, never plan a late submission. Every graded item is planned 2-3 days before
  it is due (test enforces 2+); open time is his CHEM time. No CHEM study blocks (superseded 2026-11-26); CHEM quizzes stay
  in the plan as assignments.
- Each day: an easy minimum + 2-3 extras (kind `'extra'` in `studyPlan.js`). Every "do today" list accounts for the next 2-3 days.
- One sitting per paper (~2 h, skeleton made ahead, my final edit, he submits). One ESMG discussion post/reply a day until
  the extra credit is earned. MICR 2060 AIWPs submitted the day they open. ~2 h/week MICR 2060 reading in its own blocks.
- ~5 focused h/day by default. Name the course on every quiz. Show the week as a calendar (`node scripts/planCalendar.mjs`).
- Daily 30 min of Warrior Knowledge review goes in every plan; remind him and call it out when missed.
- Workout and weekday-shift lines sit under the old CHEM rule in `SCHOOL-OPS-RULES.md`; read them there before planning.
- CHEM difficulty "bands" exist in planning only: never show or discuss them in his course UI.
- Check Learning Suite deadlines for EVERY AEROS course whenever you plan his week.

## ⏱️ Time tracking
Log how long each assignment really takes (`_ChiefOfStaff/time-log.csv`, `timelog.mjs`). With no reason given, or an actual
outside 0.7x-1.4x of planned, ask one specific question. Size future blocks from the medians.

## ✍️ Writing for him
- Emails and messages he will send: the `trey-voice` skill. When he pastes what he actually sent, log it, diff it, update the profile.
- Memorandums: the `trey-memo` skill; never hand-format; render the PDF and look at it before handing it over.
- ROTC emails and homework: check the Tongue and Quill / AFIs for military writing (cite the section), verify science facts,
  use his BYU sign-in flow (`SCHOOL-OPS-RULES.md`, "Accuracy").
- Study guides: the `study-guide` skill, as PDFs; his corrections go in its `references/lessons.md` the same turn.

## 📣 Reading his sources (both tools live in the private `TreyLamb/trey-ops` repo)
- AFROTC events from Teams: run `npm run capture` yourself; exit 2 = session expired → `npm run login`. Charlie Flight GMC
  chatter is never a source of truth.
- BYU Learning Suite (AEROS courses): `npm run ls:crawl`, `ls:extract`, `ls:discussion`; expired session → `npm run ls:login`.

## 📚 Course banks
- Pull from MANY public sources from day one; report depth per source and chapter.
- Open-textbook license and AI-use clauses are not a blocker for his own study material; don't raise them as a decision.
