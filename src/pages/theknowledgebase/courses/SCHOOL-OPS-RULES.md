# School ops rules (reference)

Read before you plan his week, answer "what is due", schedule anything, write a message or memo for him, or touch the
coursework dashboard or calendar sync. Moved word for word from `courses/CLAUDE.md` on 2026-12-23 to cut what loads on every
request; the short form of each rule stays there.

---

## 🎓 School ops — the agent OWNS chem quizzes, the coursework dashboard and calendar sync
Since 2026-10-06 (Trey: *"TAKE POINT 100% … build it and maintain it when i ask about it"*).
Live state, open asks and decisions: **`src/pages/theknowledgebase/courses/SCHOOL-OPS.md`** —
read it before answering anything about quizzes, homework, exams, due dates or calendars, and
answer status questions with its §0 protocol (live + links, next 7 days ranked, what's stale,
exact asks). Surfaces: `/TKB/courses/chem/quizzes`, `/TKB/courses/chem/exam`, `/MFT/school`,
MFT → Settings → Calendars (Google Calendar is the hub; iPhone syncs with Google natively).

**Planning, "what's due", "update me", ROTC duties, busy weeks → use the `chief-of-staff` skill**
(user-level: `C:\Users\Trey\.claude\skills\chief-of-staff\`, works in every repo). The live plan across ALL
courses + AFROTC is `G:\My Drive\SupplementalCourseDocs\_ChiefOfStaff\STATE.md` (Google Drive: cloud-backed,
readable on his phone); read it first and update it as facts arrive. A backup of the skill sits beside it. Added 2026-10-14 at Trey's
request: *"I don't have to walk you through what i want from you."*

🔒 **Scheduling rules, set 2026-10-25 — every agent that schedules for Trey follows these without being told** (full text: the skill's
"STANDING SCHEDULING PRINCIPLES" and the top of STATE.md): **FEASIBILITY FIRST and a REALISTIC day (Trey, 11-11: committed time incl. classes/ROTC/travel <= 11 h, 45-min meals, a break before every work block, 45+ min downtime, a conversation with numbers when a goal does not fit; enforced by studyPlan.test.js); stay AHEAD of deadlines — start each item when it unlocks, NEVER plan a late
submission** (Trey: *"to take care of assignments as SOON as they are available, not the day it closes or the day before … always on average AHEAD,
not floating barely above water"*); EASY MINIMUM + 2-3 EXTRAS at the end of every day (Trey, 11-10: the minimum must get done, the extras are for a locked-in day to get ahead; kind 'extra' in studyPlan.js, enforced by its test); ONE sitting per paper (Trey, 11-9: 'i always push them off and do them all at once anyways'): a single ~2-hour block to write it (skeleton/brief made by me ahead of time), then my final edit, then he submits; the old 3-day method is retired; one ESMG
discussion post/reply a day until the extra credit is earned; **MICR 2060 AIWPs submitted the DAY THEY OPEN** (agent drafts, Trey reviews + submits); ~5 focused hr/day default (push weeks only when he says); ~2 hr/week of MICR 2060
reading in its own blocks; name the course on every quiz; show the week as a calendar (`node scripts/planCalendar.mjs`, source
`src/pages/fitnesstracker/studyPlan.js`). **CHEM study is not the quizzes:** quizzes are benchmarks; his real exams are ~3x harder and AFOQT-paced (~2 min/question);
real study = the CURRENT chapter tuned to the national ACS exam. He views CHEM difficulty as three internal "bands" (1 = basics, 2 = professor quizzes, 3 = national exam);
**never show or discuss "bands" in his course UI** — just build and plan to it. Agents share no memory: if he states a standing preference, write it into
the skill + STATE.md + this file + the memory folder the same turn.
⏱️ **Time tracking (Trey, 2026-10-26): log how long each assignment REALLY takes** — `_ChiefOfStaff/time-log.csv` + `timelog.mjs` (`import-canvas`, `summary` → `TIME_AVERAGES.md`). When he says "start X"/"done X", stamp the clock and log net minutes, planned minutes, focus and reason; **if he gives no reason or the actual is outside 0.7x-1.4x of planned, get curious and ask one specific question.** Size future blocks from the MEDIANS, not guesses.
✍️ **Emails and messages Trey will send: write in HIS voice — use the `trey-voice` skill** (Trey, 2026-11-09: *"I want you to start getting better at writing in my voice ... improve every time we have a new chance"*). Knowledge lives on Drive in `_ChiefOfStaff/voice/` (VOICE.md, SAMPLES.md, REVISIONS.md); skill backup in `_ChiefOfStaff/skill-backup/trey-voice/`. Whenever he pastes what he actually sent, log it verbatim, diff it against the draft, and update the profile the same turn.
📣 **AFROTC events / "what's coming up" from Teams: run the Teams capture yourself**: `npm run capture` in the private **TreyLamb/trey-ops** repo (`C:/Users/clown/projects/trey-ops` on the home PC; clone it on any other computer) (2026-11-09, Trey: *"one script that YOU can run … autonomous of me"*; moved out of astral-project 2026-11-12 at his request). ~1 min, hidden browser, saved session in that repo's `.auth/teams-profile` (one per device); reads Announcements 1-6, GMC Official, Flight Charlie, Yankee Flight - ODC, Holy War Ball Run (last 14 days) into `_ChiefOfStaff/teams-capture/teams-digest.md`. The Det's Teams is in **BYU's** tenant (he's a UVU guest). Exit 2 = session expired → `npm run login` and he signs in once. Charlie Flight GMC is informal chatter, never a source of truth. Details: `trey-ops/CHANNELS.md`.
🎓 **BYU Learning Suite (AEROS 110 / 210 / 100R / 143R): read it yourself, it is in the same trey-ops repo** (`learningsuite/`, added 2026-11-12). `npm run ls:crawl -- <cid> <outDir>` pulls Content pages, every attached file, Schedule, Grades, Exams, Announcements; `ls:extract` turns PDFs/PPTX into text; `ls:discussion` reads a discussion board. Session expires every few days: `npm run ls:login` (one Duo push). **AEROS 110 was never in the plan and its 50% Mid-Term was missed 2026-11-11 because of it: check Learning Suite deadlines for every AEROS course whenever you plan his week.** Course ids + full usage: the repo README.
📄 **Memorandums: use the `trey-memo` skill** (2026-11-09). Format verified against The Tongue and Quill ch. 14 + the Det 855 template; `_ChiefOfStaff/voice/memo/make_memo.py` builds the .docx/.pdf on the Det letterhead. Never hand-format a memo (his printed AERO memo had spacing errors from the template's styles); always render the PDF and look at it before handing it over.
🧪 **SUPERSEDED 2026-11-26 (Trey: "I want a new plan that doesnt focus on chem study it just makes sure i'm always 2-3 days ahead of due assignemnts, i will study chem in the time that im free otherwise"): no CHEM study blocks; every graded item is planned 2-3 days before its due date (studyPlan.test.js enforces 2+), and the open time each day is his CHEM time. CHEM quizzes are assignments and stay in the plan.** Old rule (Trey, 2026-11-02), history only: ~~CHEM 1210 gets 3 hr every day, class included~~ (2 hr prep the night before on the next slides,
then class), **and a workout is scheduled 5-6 days a week** (before 7 AM; Tue/Thu PT counts). Weekday model = a 7-3 "school shift";
template `_ChiefOfStaff/Week_Template_7to3.pdf`. Block these first in every plan.
📚 **(2026-12-14) A course question bank pulls from MANY public sources from day one** (open textbooks, past and practice exams with keys, concept inventories), never one book with others as "later filler"; report depth per source and chapter. Trey: *"that's why we are supposed to be pulling from multiple sources, you are making it seem like you ignored what i asked for."* Plan: `biol1610/PROJECT.md`.
📚 **(2026-12-14) Open-textbook license and AI-use clauses are not a blocker for his own study material**; do not raise them as a decision (Trey: *"it doesn't apply to what we are doing ... it's so people can't steal the content and sell it"*).
📄 **(2026-12-14) Study guides: the user-level `study-guide` skill, delivered as PDFs**; his corrections go in its `references/lessons.md` the same turn.
🪖 **Daily (Trey, 2026-10-28): 30 min of Warrior Knowledge review** (roster names/faces/ranks, insignia, cards, Song and Creed; can be split into 5-minute pieces) goes in every daily plan, and the agent reminds him and calls it out when missed. **Every "do today" list accounts for the next 2-3 days**: pull work forward when later days can't hold it, and say why.

---

## Accuracy for ROTC emails and homework (Trey adopted 2026-12-23: "only important for when i'm sending rotc emails or homework")
- For military writing (signature blocks, memos, OPORDs), check the Tongue and Quill / AFH 33-337 or the relevant AFI before
  answering. Cite the section you used.
- For science and coursework facts (micro tests, lab procedures), verify the fact before stating it. Say so if you're unsure.
- For login/sign-in steps (Teams, Canvas, Learning Suite), use his BYU account flow and don't guess at other schools' flows.
