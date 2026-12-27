// The day-by-day plan for Fri 10-23 to Sat 10-31 (2026): ROTC fixed events, classes, travel and the work
// blocks that get every deadline done. ONE source, two views: the MFT calendar draws these as read-only
// chips (CalendarView merges PLAN_BY_DATE with the Google overlay), and `npm run`-free script
// `scripts/plan-to-html.mjs` prints the same data as a list page.
//
// Maintained by the agent from what Trey has said (STATE.md in Drive is the source of truth for WHY).
// Rules it was built to: the 5 hr/day cap he set is LIFTED for the 10-26 to 10-30 catch-up push (2026-10-25: he
// will do more than 5 hours a day "if I need to"), so those days run 6-7.5 hours and are named in the test;
// nothing is due before it is scheduled; each paper is ONE ~2-hour sitting (Trey, 11-9); from 11-10 every day is an EASY minimum plus 2-3 'extra' blocks at the end (kind 'extra', not counted as work hours) he can pick up on a good day (Trey, 11-10); one ESMG discussion post a day Mon-Thu; every day has the
// Air Force Song / Airman's Creed slot. Times he has not given are marked with a note and are guesses.

const pad = (n) => String(n).padStart(2, '0');
let seq = 0;
const REVEILLE_NOTE = 'You signed up on the Reveille and Retreat (Winter 2027) sheet. PT ends 7:20 AM, so go straight there. How long a detail takes is not confirmed; 30 minutes is blocked.';
const REVEILLE_EVE = 'The sign-up post asks every cadet to set a reminder one full day ahead so nothing gets double-booked.';
const E = (date, start, end, kind, title, extra = {}) => ({ id: `p${++seq}`, date, start, end, kind, title, ...extra });
const ALL = (date, kind, title, extra = {}) => ({ id: `p${++seq}`, date, start: null, end: null, kind, title, ...extra });

const D = {
  fri: '2026-10-23', sat: '2026-10-24', sun: '2026-10-25', mon: '2026-10-26', tue: '2026-10-27',
  wed: '2026-10-28', thu: '2026-10-29', fri2: '2026-10-30', sat2: '2026-10-31', sun2: '2026-11-01', mon2: '2026-11-02', tue2: '2026-11-03',
  wed2: '2026-11-04', thu2: '2026-11-05', fri3: '2026-11-06', sat3: '2026-11-07', sun3: '2026-11-08',
  mon3: '2026-11-09', tue3: '2026-11-10', wed3: '2026-11-11', thu3: '2026-11-12', fri4: '2026-11-13', sat4: '2026-11-14', sun4: '2026-11-15',
  mon5: '2026-11-16', tue5: '2026-11-17',
};

export const PLAN = [
  // ── Fri 10-23: run, reveille, one assignment before the physical, the rest before leaving ──
  E(D.fri, '06:00', '07:00', 'fixed', 'Run'),
  E(D.fri, '07:15', '07:45', 'fixed', 'Reveille (helping)', { course: 'AFROTC', note: 'Walmart pharmacy does not open until 9 AM (Orem store), so it moves to after the physical.' }),
  E(D.fri, '07:50', '08:05', 'fixed', 'Det: print the recommendation letter', { note: 'The Det is a 3 minute drive from the flag. Open the file on your phone after the run (around 6:45) to see if it will print.' }),
  E(D.fri, '08:15', '08:40', 'fixed', 'Home: shower'),
  E(D.fri, '08:50', '09:00', 'work', 'Honor Points', { note: '10 minutes in the car at the physical.' }),
  E(D.fri, '09:00', '10:00', 'fixed', 'Physical (bring the DoDMERB form)', { note: 'End time not known: 10:00 is a guess.' }),
  E(D.fri, '10:15', '11:45', 'work', 'MICR OLQ 9 (reading + quiz)', { course: 'MICR 2060', note: 'Due Sat 11:59 PM, 20 pts. Done before the drive so Saturday has no homework. Study guide: MICR 2060 folder.' }),
  E(D.fri, '11:45', '12:30', 'work', 'MICR Post-Lab #6', { course: 'MICR 2065', note: 'Due tonight 11:59 PM.' }),
  E(D.fri, '12:30', '12:50', 'fixed', 'Lunch / buffer', { note: 'Skip it to leave about 20 minutes earlier.' }),
  E(D.fri, '12:50', '13:50', 'work', 'MICR Lab Notebook #6', { course: 'MICR 2065', note: 'Due tonight 11:59 PM, 30 pts with the Post-Lab.' }),
  E(D.fri, '13:50', '14:20', 'work', 'AERO 2100 DB6', { course: 'AERO 2100', note: 'Due tonight 11:59 PM. If you are running late, this is the one to do in Idaho tonight.' }),
  E(D.fri, '14:20', '14:45', 'fixed', 'Walmart pharmacy pickup (on your way out of town)', { note: 'The prescription is already called in and ready. Skip it and pick it up Sunday if you are running late.' }),
  E(D.fri, '14:45', '18:45', 'travel', 'Drive to Paris, ID', { note: 'About 4 hours, arriving around 6:45.' }),
  E(D.fri, '23:59', null, 'due', 'DUE: Notebook, Post-Lab #6, DB6'),

  // ── Sat 10-24: Idaho, no homework ──
  ALL(D.sat, 'fixed', 'Idaho (all day, no homework planned)'),

  // ── Sun 10-25: home ~4 PM and rest first. Day 1 of the 3-day method (sources + skeleton + AI brief) for A2 ──
  E(D.sun, '16:00', '18:00', 'rest', 'Home from Idaho: unpack, dinner, rest', { note: 'Back around 4 PM. Nothing scheduled until 6.' }),
  E(D.sun, '18:00', '19:00', 'work', 'ESMG 3200 Assignment 2 Day 1: sources + skeleton + AI brief', { course: 'ESMG 3200', note: 'Already late: a one-time rest-week exception (Trey, 10-25). Finish it as early as possible and do not plan late again. The research brief already exists in the ESMG 3200 Drive folder (A2_VEHICLE_CRASHES_BRIEF).' }),
  E(D.sun, '19:15', '20:15', 'work', 'CHEM 1210 Quiz 18 prep (Sec 6-1, 6-2)', { course: 'CHEM 1210', note: 'Learn the section first. Take the quiz Mon 8:15 AM, due Mon 2:30 PM.' }),
  E(D.sun, '20:30', '21:15', 'work', 'ODC prep: ORI (Wed 10-28, Service Dress)', { course: 'AFROTC', note: 'ORI Procedures tab on /AFROTC.' }),
  E(D.sun, '21:15', '21:45', 'work', 'AERO 2100 group presentation: your slide', { course: 'AERO 2100', note: 'Group project: contribute before Tuesday.' }),
  E(D.sun, '21:45', '22:05', 'work', 'Air Force Song + Airman’s Creed', { course: 'AFROTC' }),

  // ── Mon 10-26: on campus at UVU early, appointment at 10:00, CHEM class at 1:00 ──
  E(D.mon, '08:00', '08:15', 'work', 'OPORD check (Teams): Tue PT, Thu LLAB', { course: 'AFROTC', note: 'OPORDs usually post Sunday evening or Monday morning. Resize the Wed LLAB prep block once you see it.' }),
  E(D.mon, '09:45', '10:00', 'travel', 'Walk to the appointment', { note: 'About 10 minutes plus a buffer.' }),
  E(D.mon, '10:00', '10:30', 'fixed', 'Appointment (UVU campus)', { note: 'About 30 minutes.' }),
  E(D.mon, '10:45', '11:45', 'work', 'ESFF 1120 Initiatives 3+4 Day 1: sources + skeleton + AI brief', { course: 'ESFF 1120', note: 'ONE combined paper (Dr. L announcement 10-22): submit ONLY in the Initiative 3 portal, nothing in Initiative 4. 500-700 words TOTAL (headings and references excluded), 100 pts. Initiative 3 section then Initiative 4 section, each with the 4 bold headings (Explain / Apply / Organizational Impact / Professional Reflection), a personal example, and ONE academic citation each (different sources; journals or books, no wikis or magazines; earlier papers lost 7.5 pts on this). References at the bottom. Word, double spaced, pasted into the text box, one attempt. Due Wed 11:59 PM.' }),
  E(D.mon, '11:45', '12:30', 'work', 'ESMG 3200 W3 discussion post: write + POST', { course: 'ESMG 3200', note: 'Due tonight 11:59 PM; post before class. Must start with an open-ended question and cite one credible source. Discussion day 1 of 4.' }),
  E(D.mon, '12:30', '13:00', 'rest', 'Lunch'),
  E(D.mon, '13:00', '14:00', 'class', 'CHEM 1210 class'),
  E(D.mon, '14:00', '15:45', 'travel', 'Drive to Eagle Mountain and back + Air Force Song/Airman’s Creed loop in the car', { note: 'Letter of recommendation signed there. About 90 min driving plus ~10 min. The Song and Creed loop in the car is today’s memorizing.' }),
  E(D.mon, '16:00', '18:30', 'work', 'ESMG 3200 Assignment 2 Day 2: bulk writing to ~90% draft', { course: 'ESMG 3200', note: 'NOT started as of Mon morning (Trey). Late by choice; week-1 penalty window ends Thu 10-29 11:59 PM.' }),
  E(D.mon, '18:30', '19:15', 'rest', 'Dinner'),
  E(D.mon, '19:15', '20:15', 'work', 'CHEM 1210 Quiz 18 prep (Sec 6-1, 6-2)', { course: 'CHEM 1210', note: 'Learn the section first. Canvas due is Tue 2:30 PM; taking it tonight keeps you ahead. CHEM real study moves to Thu/Fri this week.' }),
  E(D.mon, '20:15', '20:45', 'work', 'CHEM 1210 Quiz 18 take', { course: 'CHEM 1210', note: '30-minute time limit.' }),
  E(D.mon, '21:00', '21:30', 'work', 'ODC prep: ORI (Wed 10-28, Service Dress)', { course: 'AFROTC', note: 'ORI Procedures tab on /AFROTC.' }),
  E(D.mon, '23:59', null, 'due', 'DUE: ESMG 3200 W3 discussion post'),

  // ── Tue 10-27 (rebuilt 4:10 PM): ESFF draft around Retreat; W3 reply #2 done 4:08 PM ──
  E(D.tue, '15:50', '16:08', 'work', 'ESMG 3200 W3 discussion reply #2 (DONE 4:08 PM)', { course: 'ESMG 3200', prio: 'done' }),
  E(D.tue, '16:10', '16:55', 'work', 'ESFF 1120 Init 3+4 combined paper: start the draft', { course: 'ESFF 1120', prio: 'must', note: 'Real due date Wed 11:59 PM. Brief with verified sources: ESFF 1120/ESFF1120_Init3+4_BRIEF_2026-10-27.md.' }),
  E(D.tue, '16:55', '17:30', 'travel', 'To Retreat (be early)'),
  E(D.tue, '17:30', '18:00', 'fixed', 'RETREAT 1730', { course: 'AFROTC', prio: 'fixed' }),
  E(D.tue, '18:00', '19:00', 'travel', 'Home + dinner'),
  E(D.tue, '19:00', '19:30', 'work', 'ODC prep: ORI tomorrow 6 AM + lay out Service Dress', { course: 'AFROTC', prio: 'must', note: 'Last slot before the 6 AM ORI.' }),
  E(D.tue, '19:30', '21:30', 'work', 'ESFF 1120 Init 3+4: finish the draft (~95%)', { course: 'ESFF 1120', prio: 'must', note: '500-700 words; Init 3 section then Init 4, 4 bold headings each, 1 academic source each, personal examples.' }),
  E(D.tue, '21:30', '21:50', 'work', 'Air Force Song + Airman\u2019s Creed', { course: 'AFROTC', prio: 'habit' }),

  // ── Wed 10-28 (rebuilt 6 PM): morning blocks were missed; run 5:15-6. Q20 pulled to tonight because Thu 6 AM-1 PM is all ROTC ──
  E(D.wed, '06:00', '07:00', 'fixed', 'ODC: ORI (Service Dress, RB-134)', { course: 'AFROTC', prio: 'fixed' }),
  E(D.wed, '12:30', null, 'due', 'MISSED: CHEM 1210 Quiz 19 (make-up Fri)'),
  E(D.wed, '18:15', '19:00', 'fixed', 'Run (own)', { prio: 'fixed' }),
  E(D.wed, '19:00', '20:15', 'work', 'MICR 2060 OLQ 10: Ch 10 + take', { course: 'MICR 2060', prio: 'deadline', note: 'Due tonight 11:59 PM.' }),
  E(D.wed, '20:15', '21:00', 'work', 'AERO 2100 group presentation: your 2 slides (weaknesses of management by exception)', { course: 'AERO 2100', prio: 'deadline', note: 'Group needs them tonight. Brief: AERO 2100/AERO2100_MBE_BRIEF_2026-10-27.pdf.' }),
  E(D.wed, '21:00', '21:30', 'work', 'AERO 1100 mini presentation (Memo #2): prep', { course: 'AERO 1100', prio: 'must', note: 'You present Thu morning.' }),
  E(D.wed, '21:30', '21:40', 'work', 'LLAB OPORD (Thu = Career Day, Wilk Center Garden Court, Duty uniform)', { course: 'AFROTC', prio: 'must' }),
  E(D.wed, '21:40', '22:00', 'work', 'CHEM 1210 Quiz 20 prep (Sec 6-5)', { course: 'CHEM 1210', prio: 'must', note: 'Due Thu 1:30 PM, but Thu 6 AM-1 PM is all ROTC, so it has to be tonight.' }),
  E(D.wed, '22:00', '22:30', 'work', 'CHEM 1210 Quiz 20 take (30 min)', { course: 'CHEM 1210', prio: 'must' }),
  E(D.wed, '23:59', null, 'due', 'DUE: MICR 2060 OLQ 10'),

  // ── Thu 10-29: 6 AM-1 PM ALL ROTC (classes, presentation, LLAB Career Day). Nothing scheduled there. ──
  ALL(D.thu, 'fixed', 'LLAB = Career Day, Wilk Center Garden Court, Duty uniform', { course: 'AFROTC', prio: 'fixed' }),
  E(D.thu, '06:00', '13:00', 'fixed', 'ROTC (6 AM-1 PM): AERO 1100 (present Memo #2) + AERO 2100 + LLAB', { course: 'AFROTC', prio: 'fixed', note: 'About a 1 hr break inside; it stays a break.' }),
  E(D.thu, '13:00', '13:30', 'travel', 'To UVU + lunch', { note: 'CHEM class (1-2 PM) is missed: ROTC runs to 1.' }),
  E(D.thu, '13:30', null, 'due', 'MISSED: CHEM 1210 Quiz 20 (make-up Fri)'),
  E(D.thu, '13:30', '15:00', 'work', 'MICR 2065 Pre-Lab #7 + Module 7 Case Study', { course: 'MICR 2065', prio: 'deadline', note: 'Both due 4 PM today.' }),
  E(D.thu, '15:00', '15:15', 'work', 'ESMG 3200 Assignment 2: start writing', { course: 'ESMG 3200', prio: 'deadline' }),
  E(D.thu, '15:15', '15:25', 'fixed', 'ROTC mentor phone call (~10 min)', { course: 'AFROTC', prio: 'fixed', note: 'Mentor is free 3:15-4 PM.' }),
  E(D.thu, '15:25', '15:55', 'work', 'ESMG 3200 Assignment 2: keep writing', { course: 'ESMG 3200', prio: 'deadline' }),
  E(D.thu, '16:00', null, 'due', 'DUE: MICR 2065 Pre-Lab #7 + Module 7 Case Study'),
  E(D.thu, '16:00', '18:00', 'class', 'MICR 2065 lab'),
  E(D.thu, '18:00', '18:30', 'rest', 'Dinner'),
  E(D.thu, '18:30', '20:00', 'work', 'ESMG 3200 Assignment 2: finish + SUBMIT', { course: 'ESMG 3200', prio: 'deadline', note: 'Last day before the penalty grows (Thu 11:59 PM). Brief: ESMG 3200/ESMG3200_A2_BRIEF_2026-10-27.pdf.' }),
  E(D.thu, '20:00', '23:00', 'work', 'ESMG 3200 Assignment 3: write + SUBMIT', { course: 'ESMG 3200', prio: 'deadline', note: 'Due tonight 11:59 PM. Brief: ESMG 3200/ESMG3200_A3_BRIEF_2026-10-27.pdf. If the night runs out: A2 and A3 cost the same 5 pts each if late; finish whichever is closer first.' }),
  ALL(D.thu, 'work', 'ESMG 3200 W3 discussion: final reply (done, ~6:50 PM)', { course: 'ESMG 3200', prio: 'done', note: 'W3: 4 replies over 4 days, graded 26/20.' }),
  E(D.thu, '23:59', null, 'due', 'DUE: ESMG 3200 Assignment 3 (+ A2 penalty step)'),

  // ── Fri 10-30 (rebuilt Thu 11:59 PM): AIWP 3 already SUBMITTED, so everything moves up an hour and a
  //    second Exam 3 block takes the evening. MICR + AERO due tonight. ──
  E(D.fri2, '11:45', '12:30', 'travel', "Drive to the Det (day starts late)", {"course":"AFROTC","note":"Trey, 10-30: just starting the day."}),
  E(D.fri2, '12:30', '13:30', 'fixed', "At the Det: pick up OCPs for Saturday’s game", {"course":"AFROTC","prio":"fixed","note":"Homework can’t start until ~1:30."}),
  E(D.fri2, '13:30', '13:50', 'work', "MICR 2060 AIWP 3: read the draft + SUBMIT", {"course":"MICR 2060","prio":"deadline","note":"Locks tonight 11:59 PM, no grace. Draft: MICR 2060/Lamb_AIWP3_Problem2_DRAFT.docx."}),
  E(D.fri2, '13:50', '15:00', 'work', "MICR 2065 Lab Notebook #7 (Lab 6: PCR): start", {"course":"MICR 2065","prio":"deadline","note":"Due tonight 11:59 PM. ~1.75 h total. Submit the copy ending in \"_\"."}),
  E(D.fri2, '15:00', '16:00', 'fixed', "Flight meeting (1500)", {"course":"AFROTC","prio":"fixed","note":"End time is a guess (1 hr)."}),
  E(D.fri2, '16:00', '16:35', 'work', "MICR 2065 Lab Notebook #7: finish + SUBMIT", {"course":"MICR 2065","prio":"deadline"}),
  E(D.fri2, '16:35', '16:55', 'work', "MICR 2065 Post-Lab #7 + Post-Lab #1 make-up (Handwashing, Lab 0)", {"course":"MICR 2065","prio":"deadline","note":"Remotely proctored: needs a quiet spot with the camera. ~7 min each."}),
  E(D.fri2, '16:55', '17:25', 'work', "AERO 2100 DB7", {"course":"AERO 2100","prio":"deadline","note":"Due tonight 11:59 PM (Learning Suite)."}),
  E(D.fri2, '17:25', '18:00', 'rest', "Dinner"),
  E(D.fri2, '18:00', '19:00', 'work', "CHEM 1210 Quiz 18 make-up (Sec 6-1, 6-2): prep + take", {"course":"CHEM 1210","prio":"deadline","note":"Late quizzes accepted. Ch 6 is on Monday’s exam."}),
  E(D.fri2, '19:00', '20:00', 'work', "CHEM 1210 Quiz 19 make-up (Sec 6-3, 6-4): prep + take", {"course":"CHEM 1210","prio":"deadline"}),
  E(D.fri2, '20:00', '20:30', 'work', "Warrior Knowledge: final review + TAKE this week’s Warrior Knowledge Quiz", {"course":"AFROTC","prio":"deadline","note":"Due Sat 4 PM; Saturday is the game 10:30-6, so tonight."}),
  E(D.fri2, '20:30', '21:30', 'work', "CHEM 1210 Quiz 20 make-up (Sec 6-5): prep + take", {"course":"CHEM 1210","prio":"deadline","note":"If the night runs out, this one moves to Sunday morning before the practice exam."}),
  E(D.fri2, '23:59', null, 'due', 'DUE: MICR 2065 Lab Notebook #7 + Post-Lab #7, AERO 2100 DB7'),

  // ── Sat 10-31: Warrior Knowledge, CHEM make-ups inside Exam 3 prep, MICR reading, stadium cleanup ~4:20 PM ──
  E(D.sat2, '08:00', '09:30', 'work', 'CHEM 1210 Quiz 15 + Quiz 16 make-ups (Sec 5-1 to 5-4)', { course: 'CHEM 1210', prio: 'deadline', note: 'Already late (late quizzes accepted). Ch 5 = the heat math Exam 3 leans on.' }),
  E(D.sat2, '09:30', '09:50', 'work', 'MICR 2060 AIWP 4: read the agent draft + submit', { course: 'MICR 2060', prio: 'must', note: 'Opens today; drafted by the agent this morning. Rule: submit the day it opens. Real due date Wed 11/4.' }),
  E(D.sat2, '10:00', '10:30', 'travel', 'To the game (OCPs)'),
  E(D.sat2, '10:30', '18:00', 'fixed', 'ROTC at the BYU game: push-ups (OCPs)', { course: 'AFROTC', prio: 'fixed', note: 'Trey, 10-29: 10:30 to about 6.' }),
  E(D.sat2, '18:00', '19:00', 'rest', 'Home + dinner'),
  E(D.sat2, '19:00', '19:30', 'work', 'Warrior Knowledge (daily 30 min)', { course: 'AFROTC', prio: 'habit' }),
  E(D.sat2, '19:30', '20:30', 'work', 'MICR 2060 reading: MMAHP Ch 12 (OLQ 12, due Sat 11/7)', { course: 'MICR 2060', prio: 'must', note: 'Hour 2 of your 2 hr/week MICR reading. Light on purpose after a long day.' }),

  // ── Sun 11-1: Trey's plan (9:30 AM): CHEM make-up quizzes in hour-on / hour-off blocks, ESMG W4 post ──
  E(D.sun2, '10:00', '11:00', 'work', "CHEM 1210 Quiz 15 make-up (Sec 5-1, 5-2)", {"course":"CHEM 1210","prio":"must","note":"Hour on, hour off (Trey, 11-1). Late quizzes accepted; doubles as Exam 3 warm-up."}),
  E(D.sun2, '12:00', '13:00', 'work', "CHEM 1210 Quiz 16 make-up (Sec 5-3, 5-4)", {"course":"CHEM 1210","prio":"must"}),
  E(D.sun2, '14:00', '15:00', 'work', "CHEM 1210 Quiz 18 make-up (Sec 6-1, 6-2)", {"course":"CHEM 1210","prio":"must"}),
  E(D.sun2, '16:00', '17:00', 'work', "CHEM 1210 Quiz 19 make-up (Sec 6-3, 6-4)", {"course":"CHEM 1210","prio":"must"}),
  E(D.sun2, '17:00', '17:30', 'work', "Warrior Knowledge (daily 30 min; fine in 5-min pieces during the off hours)", {"course":"AFROTC","prio":"habit"}),
  E(D.sun2, '18:00', '19:00', 'work', "CHEM 1210 Quiz 20 make-up (Sec 6-5)", {"course":"CHEM 1210","prio":"must"}),
  E(D.sun2, '20:00', '21:00', 'work', "ESMG 3200 Week 4 discussion: initial post", {"course":"ESMG 3200","prio":"must","note":"Real due date Mon 11/2 11:59 PM; Monday is the 6 AM practice + exam, so it goes up today."}),

  // ── Mon 11-2: CHEM Exam 3 at 1 PM ──
  E(D.mon2, '06:00', '07:00', 'fixed', "Presidential Review practice (0600, PTGs)", {"course":"AFROTC","prio":"fixed","note":"End time is a guess."}),
  E(D.mon2, '07:30', '11:30', 'work', "CHEM 1210 Exam 3 prep: library block, timed Ch 1-6 practice exam (~2 min/question), then rework the misses", {"course":"CHEM 1210","prio":"must","note":"Trey, 11-1: big library block before the exam. /TKB/courses/chem/exam -> Exam 3."}),
  E(D.mon2, '11:30', '12:30', 'rest', 'Lunch + get to class'),
  E(D.mon2, '13:00', '14:00', 'fixed', 'CHEM 1210 EXAM 3 (cumulative Ch 1-6)', { course: 'CHEM 1210', prio: 'deadline' }),
  E(D.mon2, '15:00', '15:20', 'work', 'ESMG 3200 Week 4 reply #1', { course: 'ESMG 3200', prio: 'must', note: '2 replies are REQUIRED (6 of 20 pts); real due date Thu 11/5.' }),
  E(D.mon2, '15:30', '17:30', 'work', 'ESFF 1120 Init 5+6: sources + skeleton + start the draft', { course: 'ESFF 1120', prio: 'must', note: 'Real due date Wed 11/4.' }),
  E(D.mon2, '19:00', '19:30', 'work', 'CHEM 1210 Quiz 21 prep (Sec 7-1 to 7-3)', { course: 'CHEM 1210', prio: 'must', note: 'Quiz 21 is due Tue 11/3 12:30 PM; take it Tue 8:00 AM after PT.' }),
  E(D.mon2, '19:30', '19:50', 'work', 'Air Force Song + Airman\u2019s Creed', { course: 'AFROTC', prio: 'habit' }),
  E(D.mon2, '23:59', null, 'due', 'DUE: ESMG 3200 Week 4 initial post (posted Sunday night)'),

  // ── Tue 11-3: PT cancelled all week (Presidential Review practices). Everything due Thu moves to Tue/Wed,
  //    because Thursday morning is the review. CHEM 3 hr/day + workout + Warrior Knowledge (standing, 11-2). ──
  E(D.tue2, '09:45', '09:55', 'work', 'AEROS 210: check Learning Suite for DB8 (one Duo approval)', { course: 'AERO 2100', prio: 'must', note: 'Not on Canvas. DB7 was due Fri, so DB8 is probably Fri 11-6.' }),
  E(D.tue2, '09:55', '10:55', 'work', 'MICR 2060 reading: MMAHP Ch 11', { course: 'MICR 2060', prio: 'must', note: 'For OLQ 11 (due Wed 11:59 PM). Hour 1 of the 2 hr/week MICR reading.' }),
  E(D.tue2, '11:15', '12:15', 'work', 'MICR 2060 OLQ 11 (Ch 11)', { course: 'MICR 2060', prio: 'must', note: 'Due Wed 11/4. Study guide: /TKB/courses/worksheets/mmahp-ch10-12 (Trey, 11-3: with the guide these are ~1 hr at the PC, little prep).' }),
  E(D.tue2, '12:15', '12:55', 'work', 'MICR 2060 OLQ 12 (Ch 12) + eat', { course: 'MICR 2060', prio: 'must', note: 'Due Fri 11/7; done early. Same study guide. Finish after CHEM if it runs over.' }),
  E(D.tue2, '13:00', '14:00', 'class', 'CHEM 1210 class', { course: 'CHEM 1210' }),
  E(D.tue2, '14:15', '17:00', 'fixed', 'Run + pick up dinner on the way back', { note: 'Trey, 11-3: ran early instead of 4:30, back ~5 PM with dinner.' }),
  E(D.tue2, '17:00', '20:40', 'fixed', 'AFROTC duties (ran long)', { note: 'Trey, 11-3 evening.' }),
  E(D.tue2, '20:45', '22:45', 'work', 'ESFF 1120 Init 5+6: write the whole paper + SUBMIT', { course: 'ESFF 1120', prio: 'must', note: 'Due Wed 11:59 PM, one attempt. Skeleton: ESFF 1120/Lamb_Initiatives5and6_SKELETON.docx. Dr. L outline: Explanation/Implementation/Impact/Reflection/Reference(s) FOR INITIATIVE N.' }),
  E(D.tue2, '22:45', '23:05', 'work', 'Read the ODC OPORD (Lesson 10, GLPs) + lay out Duty uniform', { course: 'AFROTC', prio: 'must', note: 'ODC is 6 AM Wed.' }),

  // ── Wed 11-4: ODC, then clear everything due Wed AND Thu ──
  E(D.wed2, '06:00', '07:00', 'fixed', 'ODC Lesson 10: GLPs (Duty uniform)', { course: 'AFROTC', note: 'Confirm it is on this week; PT is cancelled for the review practices.' }),
  E(D.wed2, '07:00', '07:10', 'fixed', 'After ODC: ask cadre to schedule the TBAS for next week', { course: 'AFROTC', note: 'For the PCSM (RPA pilot on the OTS list). Allow 7-10 days to get a slot.' }),
  E(D.wed2, '07:15', '12:30', 'rest', 'Slept after ODC', { note: 'Trey, 11-4: slept through the morning blocks; everything re-planned after CHEM class.' }),
  E(D.wed2, '13:00', '14:00', 'class', 'CHEM 1210 class', { course: 'CHEM 1210' }),
  E(D.wed2, '14:15', '16:45', 'work', 'ESFF 1120 Initiatives 5+6: write + SUBMIT', { course: 'ESFF 1120', prio: 'must', note: 'Due TONIGHT 11:59 PM, one attempt. Skeleton: ESFF 1120/Lamb_Initiatives5and6_SKELETON.docx; brief: ESFF1120_Init5+6_BRIEF_2026-11-03.pdf. Check 500-700 words, one source cited per initiative, Reference(s) after each initiative.' }),
  E(D.wed2, '16:45', '17:45', 'work', 'CHEM 1210 review 7-1 to 7-3 for Quiz 21', { course: 'CHEM 1210', prio: 'must', note: 'Slides: CHEM 1210/slides/CHEM1210_Ch7_Slides_Bonding_and_Molecular_Geometry.pdf.' }),
  E(D.wed2, '17:45', '18:15', 'work', 'CHEM 1210 Quiz 21 (7-1 to 7-3)', { course: 'CHEM 1210', prio: 'must', note: 'Due Thu 11/5 12:30 PM; Thursday morning is the Presidential Review.' }),
  E(D.wed2, '18:15', '18:45', 'rest', 'Dinner'),
  E(D.wed2, '18:45', '19:45', 'work', 'MICR 2065 Pre-Lab #8 + Module 8 Case Study', { course: 'MICR 2065', prio: 'must', note: 'Due Thu 11/5 4:00 PM. Fallback: Thu 2-4 PM.' }),
  E(D.wed2, '19:45', '21:15', 'work', 'ESMG 3200 Assignment 4: prompt, rubric, topic, sources, skeleton', { course: 'ESMG 3200', prio: 'must', note: 'Due Thu 11/5 11:59 PM. 1,500-2,000 words, 50 pts. Done today so Thursday is not overloaded.' }),
  E(D.wed2, '21:15', '21:30', 'fixed', 'Lay out review uniform (khakis, polo, Happy Jacket)', { course: 'AFROTC', note: 'Rehearsal 6 AM. Warrior Knowledge and CHEM prep for Thursday dropped today (slept); WK resumes Thu.' }),
  E(D.wed2, '21:30', '21:45', 'work', 'ESMG 3200 Week 4 discussion reply to Ashley Davis (done, 10:47 PM)', { course: 'ESMG 3200', prio: 'done', note: 'Posted 10:47 PM. That is three replies on two separate days, which is more than the two required (Week 1 earned extra credit the same way).' }),
  E(D.wed2, '23:59', null, 'due', 'DUE: ESFF 1120 Initiatives 5+6 paper (one attempt)'),

  // ── Thu 11-5: Presidential Review ──
  E(D.thu2, '06:00', '07:00', 'fixed', 'Presidential Review dress rehearsal at the Det', { course: 'AFROTC' }),
  E(D.thu2, '07:15', '08:00', 'work', 'CHEM 1210 Quiz 21 (7-1 to 7-3)', { course: 'CHEM 1210', prio: 'must', note: 'Due today 12:30 PM, and this is the only free time before then. Bring the laptop. Slides: CHEM 1210/slides/CHEM1210_Ch7_Slides_Bonding_and_Molecular_Geometry.pdf.' }),
  E(D.thu2, '08:00', '09:00', 'class', 'AERO 1100 class', { course: 'AERO 1100', note: 'Trey, 11-5: both morning classes are on today despite the Presidential Review.' }),
  E(D.thu2, '09:00', '09:45', 'class', 'AERO 2100 class, then first formation at the Det', { course: 'AERO 2100', note: 'Trey, 11-5: AERO 2100 is on today. The Presidential Review timeline has first formation at 0915 at the Det, so follow cadre on when class breaks for it.' }),
  E(D.thu2, '09:45', '10:00', 'fixed', 'March to the Presidential Review', { course: 'AFROTC' }),
  E(D.thu2, '10:00', '11:00', 'fixed', 'Presidential Review ceremony (BYU Brigham Square)', { course: 'AFROTC' }),
  E(D.thu2, '11:00', '12:00', 'fixed', 'Reception, Wilkinson Center Garden Court', { course: 'AFROTC', note: 'Trey will probably skip this or the 12:00 Q&A. Use the hour you skip for AEROS 210 DB8 (15 minutes) and 45 minutes of ESMG 3200 Assignment 4. The 8:00 Assignment 4 block was lost to AERO 1100, so this hour matters.' }),
  E(D.thu2, '12:00', '13:00', 'fixed', 'Optional Q&A with LTG Taylor, JKB 1102', { course: 'AFROTC', note: 'Optional. Trey will probably skip this or the 11:00 reception. It ends at 1:00, when CHEM 1210 class starts at UVU: to make class, leave by about 12:40.' }),
  E(D.thu2, '13:00', '14:00', 'class', 'CHEM 1210 class', { course: 'CHEM 1210' }),
  E(D.thu2, '14:00', '15:30', 'work', 'MICR 2065 Pre-Lab #8 + Module 8 Case Study (done)', { course: 'MICR 2065', prio: 'done', note: 'Trey, 11-5: about 1.5 hours for both, as usual. The plan had 1 hour; future weeks get 1.5 hours.' }),
  E(D.thu2, '15:30', '16:00', 'rest', 'Get to MICR 2065 lab', { note: 'The 2-mile run did not happen: the plan gave no time to change into PT gear after the homework or to change back before lab. Tomorrow’s Holy War leg is your run.' }),
  E(D.thu2, '16:00', '18:00', 'class', 'MICR 2065 lab', { course: 'MICR 2065' }),
  E(D.thu2, '18:00', '18:30', 'rest', 'Dinner'),
  E(D.thu2, '18:30', '18:45', 'work', 'ESMG 3200 Week 4 discussion reply to Danielle Peck (done, 10:19 PM)', { course: 'ESMG 3200', prio: 'done', note: 'Extra credit needs posts on 3 separate days. You have Monday (post + 2 replies) and Wednesday (Ashley Davis, 10:47 PM); today is day 3, reply 4. Replies close tonight 11:59 PM. Ideas: ESMG 3200/ESMG3200_W4_REPLY_BRAINSTORM_2026-11-02.md, Reply D.' }),
  E(D.thu2, '18:45', '19:00', 'work', 'AEROS 210 DB8 (Learning Suite), if not done at noon', { course: 'AERO 2100', prio: 'must', note: 'Trey, 11-4: about 15 minutes. Due Friday 11:59 PM if it follows DB7 (check Learning Suite).' }),
  E(D.thu2, '19:00', '22:00', 'work', 'ESMG 3200 Assignment 4: not done, moved to Friday', { course: 'ESMG 3200', prio: 'habit', note: 'Due tonight 11:59 PM. Word count 1,500-2,000 (excluding title + reference pages). Skeleton: ESMG 3200/A4 Program Proposal.docx; every section has its facts and citations in the gray notes. Lengthened to 3 hours because the morning block became AERO 1100. Tell me when done and I will do the final edit.' }),
  E(D.thu2, '23:59', null, 'due', 'DUE: CHEM 1210 Quiz 21 (12:30 PM) · MICR 2065 Pre-Lab #8 + Module 8 Case Study (4 PM) · ESMG 3200 Assignment 4 (11:59 PM)'),

  // ── Fri 11-6: Holy War run (Trey, 11-3: back on the list; ready by 0600 he believes, his leg 0845-0935) ──
  E(D.fri3, '06:00', '08:45', 'fixed', 'Holy War run: report by 0600 (CONFIRM time, place, uniform, ride)', { course: 'AFROTC', note: 'Details still missing: where to report, uniform, transport, when you are back. Downtime before your leg: optional, draft the ESMG 3200 Week 5 post on your phone (brief in the ESMG 3200 folder).' }),
  E(D.fri3, '08:45', '09:35', 'fixed', 'Holy War run: YOUR LEG (0845-0935)', { course: 'AFROTC' }),
  E(D.fri3, '09:35', '10:30', 'travel', 'Back from the run (end time unknown)'),
  E(D.fri3, '10:30', '11:00', 'rest', 'Shower and change'),
  E(D.fri3, '11:00', '11:30', 'work', 'Charlie Flight: update the workout homework', { course: 'AFROTC', prio: 'must', note: 'Trey, 11-5: after the run and 100% before the 1500 flight meeting. Length assumed 30 minutes.' }),
  E(D.fri3, '11:30', '13:15', 'work', 'Studied for the Warrior Knowledge Week 9 quiz (done)', { course: 'AFROTC', prio: 'done', note: 'Trey, 11-6: studied for the quiz after the run instead of the MICR 2065 work, which moves to tonight.' }),
  E(D.fri3, '13:15', '13:45', 'rest', 'Lunch'),
  E(D.fri3, '13:45', '14:30', 'work', 'Studied for the Warrior Knowledge Week 9 quiz (done)', { course: 'AFROTC', prio: 'done' }),
  E(D.fri3, '14:30', '15:00', 'travel', 'To the flight meeting'),
  E(D.fri3, '15:00', '16:00', 'fixed', 'Flight meeting, 1500', { course: 'AFROTC', note: 'Trey, 11-5: going to try to make it; the morning run is a possible excuse, but probably going. Length and place assumed (1 hour); tell me if different.' }),
  E(D.fri3, '16:00', '16:30', 'travel', 'Back from the flight meeting'),
  E(D.fri3, '16:30', '17:45', 'rest', 'Break'),
  E(D.fri3, '17:45', '18:30', 'work', 'TBAS practice session 1 (done)', { course: 'AFROTC', prio: 'done' }),
  E(D.fri3, '18:30', '20:35', 'fixed', 'ROTC emergency (home about 8:45 PM)', { course: 'AFROTC', note: 'Trey, 11-6. The Warrior Knowledge quiz moved to Saturday morning.' }),
  E(D.fri3, '20:50', '22:25', 'work', 'MICR 2065 Lab Notebook #8 + Post-Lab #8 (done: Notebook 10:13 PM, Post-Lab 10:24 PM)', { course: 'MICR 2065', prio: 'done', note: 'Notebook started 8:51 PM and submitted 10:13 PM (82 minutes, mostly photos); Post-Lab submitted 10:24 PM (Canvas). Notebook is pending review.' }),
  E(D.fri3, '20:35', '20:50', 'work', 'AEROS 210 DB8 (Learning Suite): read the article, brainstorm, post', { course: 'AERO 2100', prio: 'must', note: 'Posted status not visible from Canvas; confirm on Learning Suite.' }),
  E(D.fri3, '22:35', '23:00', 'rest', 'Bed (leave for the game about 7:30 AM)'),
  // CHEM 1210 on Friday: Quiz 22 (due Mon 11/9 2:30 PM) moves to Monday morning and the never-taken make-ups (Quiz 5-8)
  // move to next week, because Assignment 4 took the afternoon (Trey, 11-5: not done Thursday).
  E(D.fri3, '23:59', null, 'due', 'DUE: MICR 2065 Lab Notebook #8 + Post-Lab #8 (11:59 PM) · AEROS 210 DB8 (check Learning Suite)'),

  // ── Sat 11-7 + Sun 11-8 (re-planned 11-5, Trey: probably going to the Holy War game Saturday, which takes the first
  // half of the day; must finish the OTS application essays (two sections, about 1,000 words each) this weekend; TBAS
  // practice so he is comfortable testing by Mon, Tue or Wed). Game: BYU at Utah, Rice-Eccles Stadium, 10 AM kickoff.
  // Moved to next week: ESFF 1120 Initiatives 7+8 (Mon/Tue, due Wed 11/11), ESMG 3200 Assignment 5 finish (due Thu 11/12), ESFF 7+8 is submitted only after Dr. L grades 5+6 (Trey, 11-5) and must follow the 11-5 module post.
  // ESMG 3200 Assignment 6 (next weekend, due Thu 11/19), CHEM 1210 Quiz 9 and retakes of Quiz 11 and Quiz 14.
  // ESMG 3200 Assignment 4 (already late, 0/50 until submitted): later this weekend if there is downtime, otherwise next week (Trey, 11-6: "not sweating it tonight").
  // ESMG 3200 Assignment 5 pick-and-read (due Thu 11/12) moved from Sunday to Monday so both OTS essay sections fit on Sunday (11-7, game ran late).
  E(D.sat3, '06:45', '07:15', 'work', 'Honor Points + Warrior Knowledge Week 9 quiz, before you leave', { course: 'AFROTC', prio: 'must', note: 'Closes 4 PM, which is during the game. If you cannot do it before you leave, do it on your phone at the game.' }),
  E(D.sat3, '07:30', '17:30', 'fixed', 'Holy War game: BYU at Utah, 10 AM kickoff (Rice-Eccles Stadium, Salt Lake City)', { note: 'Trey, 11-5: probably going. Home about 5:30 PM (Trey, 5 PM: almost home).' }),
  E(D.sat3, '17:30', '17:45', 'rest', 'Change into running gear'),
  E(D.sat3, '17:45', '18:30', 'fixed', 'Easy run', { note: 'Trey asked for a run and some downtime after the game. Keep it conversational; no workout logged since the Holy War leg Friday.' }),
  E(D.sat3, '18:30', '19:00', 'rest', 'Shower and change'),
  E(D.sat3, '19:00', '19:30', 'rest', 'Dinner'),
  E(D.sat3, '19:30', '20:00', 'work', 'TBAS practice (daily until the test)', { course: 'AFROTC', prio: 'must' }),
  E(D.sat3, '20:00', '20:30', 'work', 'CHEM 1210 Quiz 21 (not taken, moved to Sunday 7:30 PM)', { course: 'CHEM 1210', prio: 'must', note: 'Canvas on Sun 4:30 AM still shows 0/8, missing. It has no lock date and unlimited attempts, so it can still be taken. The 11-5 check wrongly called it done.' }),
  E(D.sat3, '20:30', '21:00', 'work', 'TBAS paperwork: Candidate Worksheet, transcript, ID + SOCIAL SECURITY CARD', { course: 'AFROTC', prio: 'must', note: 'Worksheet: access.afpc.af.mil/pcsmdmz/Candidate Worksheet.pdf (a copy is in AFROTC/PCSM_TBAS_official/). Flight logs only if any, fully totaled. Have it ready in case Capt Malone can test you Monday.' }),
  E(D.sat3, '21:00', '22:00', 'rest', 'Evening off', { note: 'Done: MICR 2060 OLQ 12 retake taken 10:37 PM, 19/20 (up from 16.5; Canvas keeps the highest).' }),

  E(D.sun3, '08:30', '09:15', 'work', 'ESMG 3200 Week 5 discussion post (not posted, moved to Monday 9:30 AM)', { course: 'ESMG 3200', prio: 'must', note: 'Due Mon 11/9 11:59 PM. Open-ended question + one credible source. Replies Mon-Thu for the extra credit. Brief: ESMG 3200/ESMG3200_W5_DISCUSSION_BRIEF_2026-11-05.pdf (three question options with sources). Draft in ESMG3200_W5_Discussion_SKELETON.docx.' }),
  E(D.sun3, '09:30', '11:45', 'work', 'OTS application: first essay section (not written, moved to Monday)', { course: 'AFROTC', prio: 'must', note: 'Moved from Saturday afternoon (the game ran until about 5:30 PM). Tell me the two section prompts and I will build a skeleton with word targets.' }),
  E(D.sun3, '11:45', '12:30', 'rest', 'Lunch'),
  E(D.sun3, '12:30', '13:00', 'work', 'TBAS practice (30 min, daily until the test)', { course: 'AFROTC', prio: 'must' }),
  E(D.sun3, '13:00', '15:15', 'work', 'OTS application: second essay section (not written, moved to Monday)', { course: 'AFROTC', prio: 'must', note: 'Then reread the first section with fresh eyes. Tell me when both are done and I will check grammar, length and any character limits on the form.' }),
  E(D.sun3, '15:15', '15:45', 'work', 'Warrior Knowledge (30 min)', { course: 'AFROTC', prio: 'habit' }),
  E(D.sun3, '16:00', '19:00', 'fixed', 'With friends', { note: 'Trey, 11-4: around 4-7 PM.' }),
  E(D.sun3, '19:30', '20:00', 'work', 'CHEM 1210 Quiz 21 take (late): not taken, moved to Monday 9:00 AM', { course: 'CHEM 1210', prio: 'must', note: 'Missed Thursday and not taken Saturday: Canvas still shows 0/8, missing. No lock date, unlimited attempts, 8 points back.' }),
  E(D.sun3, '20:00', '20:45', 'work', 'CHEM 1210 prep for Monday’s class (Ch 7)', { course: 'CHEM 1210', prio: 'must', note: 'Cut to 45 minutes so Quiz 21 fits and Sunday stays at 7.5 hours of work.' }),

  // ── Mon 11-9: workout, CHEM Quiz 22 before class, ESMG A5 start + W5 reply, TBAS, ESMG A4 (late), PTGs for Tue PT ──
  // ESFF 7+8 (due Wed 11/11): brief + skeleton already exist, so it starts with the bulk draft Tuesday and is polished Wednesday.
  // MICR 2060 Exam 3 (Ch 9, 11, 12; window through Sat 11-14) review starts Tuesday.
  E(D.mon3, '05:45', '06:00', 'rest', 'Change into workout gear'),
  E(D.mon3, '06:00', '06:45', 'fixed', 'Workout before 7 AM (lift or easy run)'),
  E(D.mon3, '06:45', '07:15', 'rest', 'Shower and change'),
  E(D.mon3, '07:15', '07:45', 'rest', 'Breakfast'),
  // Trey, 8:40 AM: Det drop-off around 9, then UVU; OTS essays not written Sunday and promised to the recruiter, so they are today's
  // top priority. He asked for plenty of slack between blocks and to drop the lowest-priority work. Moved off today: CHEM Quiz 21
  // (late, no lock), ESMG W5 reply #1 (Tuesday), ESMG A4 bulk (late; penalty step after Thu 11-12), Warrior Knowledge (skipped today).
  E(D.mon3, '08:45', '09:30', 'travel', 'Drive to the Det: drop-off', { course: 'AFROTC', note: 'Trey, 8:40 AM. Length assumed.' }),
  // 10:40 AM (Trey): at the Det at BYU; rock painting there 2-5 PM. Plan: stay at BYU, skip in-person CHEM class, watch the lecture recording tonight. CHEM attendance is -5 points (of 1,100) per absence unless excused. TBAS kept (30 min, 9:15 PM); Tuesday's CHEM prep folded into the recording.
  E(D.mon3, '09:30', '10:45', 'rest', 'At the Det (BYU): drop-off done, settle in', { course: 'AFROTC' }),
  E(D.mon3, '10:45', '11:15', 'work', 'CHEM 1210 Quiz 22 prep (Sec 7-4, 7-5): not done', { course: 'CHEM 1210', prio: 'must', note: 'Due today 2:30 PM. Do it first: rock painting starts at 2.' }),
  E(D.mon3, '11:15', '11:45', 'work', 'CHEM 1210 Quiz 22: not taken (0/8 missing at 7:15 PM; no lock, take it late this week)', { course: 'CHEM 1210', prio: 'must', note: '30-minute time limit. Due 2:30 PM.' }),
  E(D.mon3, '12:00', '13:30', 'work', 'OTS application: first essay section (about 1,000 words)', { course: 'AFROTC', prio: 'must', note: 'Promised to the recruiter for Sunday; finish today. Get a full rough draft down; it gets finished tonight. Tell me the two section prompts and I will build a skeleton with word targets.' }),
  E(D.mon3, '13:30', '14:00', 'rest', 'Lunch, walk to rock painting'),
  E(D.mon3, '14:00', '17:00', 'fixed', 'AFROTC rock painting (BYU)', { course: 'AFROTC', note: 'Trey: 1400 to about 1700. Instead of CHEM 1210 class (1 PM, UVU).' }),
  E(D.mon3, '17:00', '17:45', 'rest', 'Home + dinner'),
  E(D.mon3, '17:45', '18:00', 'work', 'Lay out PTGs for Tuesday physical training (6 AM)', { course: 'AFROTC', prio: 'must', note: 'Check the Teams OPORD for Tuesday physical training and Wednesday ODC (Morale PT, PTG uniform).' }),
  E(D.mon3, '19:30', '20:15', 'work', 'ESMG 3200 Week 5 discussion post: write + post (DUE TONIGHT)', { course: 'ESMG 3200', prio: 'must', note: 'Not posted Sunday (Canvas 4:32 AM Monday: no entry from you). Due 11:59 PM tonight, 20 pts. Open-ended question + one credible source. Brief: ESMG 3200/ESMG3200_W5_DISCUSSION_BRIEF_2026-11-05.pdf; draft in ESMG3200_W5_Discussion_SKELETON.docx. Discussion day 1 of 3.' }),
  E(D.mon3, '20:15', '22:00', 'work', 'OTS application: second essay section + finish the first', { course: 'AFROTC', prio: 'must', note: 'Then reread both. Tell me when they are done and I will check grammar, length and any character limits on the form before you send them.' }),
  E(D.mon3, '22:00', '22:30', 'work', 'TBAS practice (30 min, daily until the test)', { course: 'AFROTC', prio: 'must' }),
  E(D.mon3, '23:59', null, 'due', 'DUE: ESMG 3200 Week 5 discussion post, 11:59 PM (planned 7:30 PM)'),

  // ── Tue 11-10: PT, ESMG A5 start (moved from Monday) + W5 reply #2, ESFF 7+8 bulk draft, MICR 2060 Exam 3 review (Ch 9), CHEM Quiz 23 early ──
  E(D.tue3, '05:30', '05:45', 'rest', 'Change into PTGs'),
  E(D.tue3, '06:00', '07:00', 'fixed', 'AFROTC PT (AERO 1430R)', { course: 'AFROTC', note: 'Speed day. Workout: Medal of Honor "Chappy", 10 rounds of 3 burpees, 16 walking lunges and a 200m run. There is no rest between rounds, so aim for about 54 seconds per 200m on every round (acceptable 52 to 57). Start at that pace, never faster than 52, and hold the effort if two in a row go over about 58. Gold is under 27:00, which is 2:42 per round. Aim per round: 0:54 for the 200m plus about 1:30 for burpees and lunges (2:24). Clock at the end of round 3: aim 7:12, gold limit 8:06. Round 5: aim 12:00, limit 13:30. Round 8: aim 19:12, limit 21:36. Finish: aim 24:00, limit 27:00.' }),
  E(D.tue3, '07:00', '07:45', 'rest', 'Home, shower and change'),
  E(D.tue3, '07:45', '08:00', 'rest', 'Breakfast'),
  E(D.tue3, '08:00', '09:00', 'work', 'MICR 2060 reading: Exam 3 review, MMAHP Ch 11', { course: 'MICR 2060', prio: 'must', note: 'Exam 3 (Ch 9, 11, 12, 149.99 pts) closes Sat 11-14 11:59 PM. ESMG A5 moved to one 2-hour block Thursday (Trey, 11-9: papers in one sitting).' }),
  E(D.tue3, '14:45', '16:15', 'work', 'ESFF 1120 Init 7+8: written, final-edited and SUBMITTED (9:43 PM)', { course: 'ESFF 1120', prio: 'must', note: 'Due Wed 11/11 11:59 PM, one attempt. Brief: ESFF 1120/ESFF1120_Init7+8_BRIEF_2026-11-05.pdf; skeleton: Lamb_Initiatives7and8_SKELETON.docx. 500-700 words for both. Use Dr. L outline headings; 5+6 scored 100/100 that way.' }),
  E(D.tue3, '16:15', '16:35', 'work', 'ESMG 3200 W5 reply #2', { course: 'ESMG 3200', prio: 'must', note: 'Canvas 11:10 AM: Monday night you posted AND replied once (day 1, reply 1). The 9 AM reply had not posted, so it moved here. Today = day 2 of 3, reply 2 of 3+. Use Kales et al. (2007) if it fits a classmate post.' }),
  E(D.tue3, '16:35', '16:55', 'rest', 'Break: gas station', { note: 'Trey, 11-10 2:40 PM.' }),
  E(D.tue3, '16:55', '17:25', 'work', 'CHEM 1210 Quiz 23 prep (Sec 7-6): not done, moved to Wednesday 11:15 AM', { course: 'CHEM 1210', prio: 'must', note: 'Due Wed 12:30 PM; Wednesday morning is ODC, so take it tonight.' }),
  E(D.tue3, '17:25', '17:55', 'work', 'CHEM 1210 Quiz 23 take: not done, moved to Wednesday 11:15 AM', { course: 'CHEM 1210', prio: 'must', note: '30-minute time limit.' }),
  E(D.tue3, '17:55', '18:25', 'work', 'Warrior Knowledge: memorize a jodie for ODC first, then customs and courtesies cards', { course: 'AFROTC', prio: 'habit', note: 'Trey, 11-10: needs a jodie for Wednesday morale PT. "I Can Run to California" (backups: "Everywhere We Go", "Mama, Mama"); the words are in AFROTC/Jodies.docx. Say it out loud at running pace, then the rest of the block is customs and courtesies cards for the Week 9 quiz.' }),
  E(D.tue3, '18:30', '19:30', 'fixed', 'AEROS 210 Yes-Men group meeting', { course: 'AERO 2100', note: 'Trey, 11-10 2:40 PM: moved from about 3 PM to 6:30 PM (length assumed one hour). Settle who presents what and put the slides in one place; presented Thu 9 AM.' }),
  E(D.tue3, '19:30', '20:00', 'rest', 'Dinner'),
  E(D.tue3, '20:00', '20:30', 'work', 'TBAS practice (30 min, daily until the test)', { course: 'AFROTC', prio: 'must' }),
  E(D.tue3, '11:45', '12:45', 'rest', 'Lunch + get to class'),
  E(D.tue3, '13:00', '14:00', 'class', 'CHEM 1210 class', { course: 'CHEM 1210' }),
  E(D.tue3, '21:00', '21:15', 'work', 'Read the ODC OPORD + lay out PTGs for Wednesday Morale physical training (6 AM) + say your jodie twice out loud', { course: 'AFROTC', prio: 'must', note: 'OPLAN: ODC 11 Nov is Morale PT, PTG uniform.' }),
  // Trey, 11-10 12:30 PM: 'easy' schedule from now on = the minimum he must do, then 2-3 extras at the end of the day for a good day.
  E(D.tue3, '21:15', '21:45', 'extra', 'Extra if you have time: CHEM 1210: Monday’s lecture recording at 1.5x', { course: 'CHEM 1210', note: 'Moved out of the minimum (Trey, 11-10: CHEM will stay behind this week).' }),
  E(D.tue3, '21:45', '22:15', 'extra', 'Extra if you have time: CHEM 1210 Quiz 21 (late)', { course: 'CHEM 1210', note: '0/8 now, no lock, unlimited attempts.' }),
  E(D.tue3, '22:15', '22:45', 'extra', 'Extra if you have time: OTS application: start essay 1 (objectives and reasons for a commission)', { course: 'AFROTC', note: '2,000 characters; AFROTC/OTS_Application_Objectives.docx has the prompt and helper text.' }),
  // Trey, 11-9 7:30 PM: ESMG A4 finished this week at -10% (option B), as ONE 2-hour block; papers are written in one sitting from now on.
  E(D.wed3, '05:30', '05:45', 'rest', 'Change into PTGs'),
  E(D.wed3, '06:00', '07:00', 'fixed', 'ODC: Veterans Day morale PT (PTGs, bring Jodies)', { course: 'AFROTC', note: 'From Teams: read the OPORD beforehand.' }),
  E(D.wed3, '07:00', '07:45', 'rest', 'Ask Capt Malone for a TBAS date, then home, shower and change', { course: 'AFROTC', note: 'Trey, 11-10: follow up on TBAS scheduling. The OTS application cannot be submitted until the TBAS is taken (and both essays are in); then the commander’s interview. Emailed him 11-5, no reply yet. Ask in person after ODC; if he is not there, send the short follow-up email today.' }),
  E(D.wed3, '07:45', '08:00', 'rest', 'Breakfast'),
  E(D.wed3, '08:15', '09:15', 'work', 'CHEM 1210 Quiz 23 prep + take (Sec 7-6, due 12:30 PM)', { course: 'CHEM 1210', prio: 'must', note: '30-minute time limit. Not taken Tuesday night.' }),
  // ── 2026-11-11 REALISTIC REBUILD (Trey: "This schedule is INSANELY packed ... it has to be realistic") ──
  // GOAL OF THIS STRETCH (Wed 11-11 to Sun 11-15): (1) nothing new goes late, (2) CHEM 1210 Exam 4 (probably Tue 11-17)
  // gets about 4 hours of prep before Monday, (3) get ahead where it fits: ESFF 1120 Initiatives 9+10 on Sunday (3 days
  // early); ESMG 3200 Assignment 6 is the Saturday lock-in extra (5 days early if he takes it, on time if not).
  // REALISM RULES (enforced in studyPlan.test.js): committed time (work + class + ROTC + travel) <= 11 h a day; lunch and
  // dinner 45+ min; a break or transition before every work block; no block over about 2 h; 45+ min of downtime every day;
  // the night before a 6 AM PT/ODC the must-do list ends by 9:30 PM.
  E(D.wed3, '09:15', '09:30', 'rest', 'Break'),
  E(D.wed3, '09:30', '11:30', 'work', 'ESMG 3200 Assignment 4 (late): write it (one sitting)', { course: 'ESMG 3200', prio: 'must', note: 'Late (0/50 now; -10% through Thu 11:59 PM, then -20%). Write into ESMG 3200/A4 Program Proposal.docx with ESMG3200_A4_BRIEF_by-section_2026-11-11.docx open beside it. Write "(citation)" wherever you use a source; tell me when done and I do the final edit while you are in class.' }),
  E(D.wed3, '11:30', '11:45', 'rest', 'Break'),
  E(D.wed3, '11:45', '12:45', 'rest', 'Lunch + get to class'),
  E(D.wed3, '13:00', '14:00', 'class', 'CHEM 1210 class', { course: 'CHEM 1210', note: 'Ask whether Exam 4 really is Tuesday 11-17.' }),
  E(D.wed3, '14:00', '14:15', 'rest', 'Break (walk, bathroom)'),
  E(D.wed3, '14:15', '15:00', 'work', 'CHEM 1210 Quiz 24 prep + take (8-1 to 8-3)', { course: 'CHEM 1210', prio: 'must', note: 'Due Thursday 2:30 PM, but Thursday has no realistic slot (PT, two AERO classes, LLAB, CHEM, lab). Today, fresh out of class, is the best time.' }),
  E(D.wed3, '15:00', '15:15', 'work', 'ESMG 3200 W5 reply #3 (done, posted before bed)', { course: 'ESMG 3200', prio: 'done', note: 'Day 3 of 3: this one earns the discussion extra credit. Trey, 11-11 night: posted.' }),
  E(D.wed3, '15:15', '15:25', 'rest', 'Break'),
  E(D.wed3, '15:25', '17:10', 'work', 'MICR 2065 Pre-Lab #9 + Module 9 Case Study', { course: 'MICR 2065', prio: 'must', note: 'Due Thu 4 PM. Rosie (11-9): this case study takes longer than the others and needs Google for some answers; NO AI allowed, so this one is yours alone. Start with the case study. If it runs long, Thursday 2:45-3:40 is held open to finish it.' }),
  E(D.wed3, '17:10', '18:15', 'fixed', 'Pick up Mom (5:30 PM)', { note: 'Trey, 11-11: pickup at 5:30. Where from and how long she is staying are still unknown.' }),
  E(D.wed3, '18:15', '18:30', 'rest', 'Settle Mom in'),
  E(D.wed3, '18:30', '19:00', 'travel', 'Drive to the BYU Det'),
  E(D.wed3, '19:00', '19:30', 'fixed', 'AEROS 210 Yes-Men project at the BYU Det', { course: 'AERO 2100', note: 'Trey, 11-11: group work 7:00-7:30 PM. Bring your part; presented Thursday 9 AM.' }),
  E(D.wed3, '19:30', '20:00', 'travel', 'Home'),
  E(D.wed3, '20:00', '20:45', 'rest', 'Dinner (with Mom)'),
  E(D.wed3, '20:45', '21:00', 'work', 'Thursday prep: PTGs, LLAB OPORD, Happy Jacket in the car, your Yes-Men part + ESMG 3200 W5 reply #3 before bed', { course: 'AFROTC', prio: 'must', note: 'Fact sheet is printed at the Det tomorrow (Trey, 11-11). W5 reply #3 was not posted during the day; Trey posts it before bed (day 3). Trey, 11-11 ~9:20 PM: no papers tonight, so ESMG A4 is not submitted today.' }),
  E(D.wed3, '21:00', '21:15', 'extra', 'Extra if you have time: Warrior Knowledge cards (15 minutes)', { course: 'AFROTC', note: 'No Warrior Knowledge or TBAS block fit today without cutting meals or sleep.' }),
  E(D.wed3, '21:15', '21:45', 'extra', 'Extra if you have time: CHEM 1210 Quiz 22 (late)', { course: 'CHEM 1210', note: 'Only if you are not tired. Late quizzes still count.' }),
  E(D.thu3, '05:30', '05:45', 'rest', 'Change into PTGs'),
  E(D.thu3, '06:00', '07:00', 'fixed', 'AFROTC PT (AERO 1430R): Group 2, Track/Grey: threshold pyramid + push-up ladder', { course: 'AFROTC', note: 'Threshold pace about 9:00 per mile (from your 16:42 test): hard breathing, short phrases, never a sprint, even on the 1-minute reps. Then the push-up / push-press ladder 1 to 10 and back.' }),
  E(D.thu3, '07:00', '07:40', 'rest', 'Home, shower and change'),
  E(D.thu3, '07:40', '08:00', 'rest', 'Breakfast'),
  E(D.thu3, '08:00', '09:00', 'class', 'AERO 1100 class', { course: 'AERO 1100' }),
  E(D.thu3, '09:00', '10:00', 'class', 'AERO 2100 class: Yes-Men group presentation', { course: 'AERO 2100' }),
  E(D.thu3, '10:00', '10:15', 'rest', 'Break, walk to the Det'),
  E(D.thu3, '10:15', '10:35', 'fixed', 'Det: return the Happy Jacket, PRINT the MICR 2065 Biochemical Fact Sheet, talk to Capt Malone (TBAS date), get your Det patch', { course: 'AFROTC', note: 'Trey, 11-12: talk to Capt Malone (TBAS date; your 11-5 email got no reply; if he is not in, catch him around LLAB). Det patch: you expect to get it today; if not, buy it on your next Det visit. Trey, 11-11: print the fact sheet at the Det. Canvas: MICR 2065, Module 9: Dichotomous Key/Flow Chart Information. Rosie wants it on paper; no laptops in lab. Happy Jacket window is 1 hour before and after LLAB.' }),
  E(D.thu3, '10:35', '11:00', 'rest', 'Downtime before LLAB (arrive early, decompress)'),
  E(D.thu3, '11:00', '13:00', 'fixed', 'LLAB (AERO 2000): Intro to GLP, Duty uniform, Crabtree 214', { course: 'AFROTC', note: 'From the OPLAN (11-12 row): Intro to GLP, Duty uniform, Crabtree 214. Read the LLAB OPORD on Teams if one was posted.' }),
  E(D.thu3, '13:00', '14:00', 'class', 'CHEM 1210 class (may skip: LLAB runs to 1)', { course: 'CHEM 1210', note: 'Trey, 11-11: may miss CHEM class for LLAB. If you skip, eat lunch 1:00-1:45 (no other meal slot until dinner) and start the Case Study at 1:45.' }),
  E(D.thu3, '14:00', '14:15', 'rest', 'Break'),
  E(D.thu3, '14:15', '15:40', 'work', 'Email Lt Col Smith (AEROS 110 midterm makeup, 5 min, unless already sent), then MICR 2065 Module 9 Case Study + Pre-Lab #9 (both due 4 PM), then skim the biochemical assay protocol', { course: 'MICR 2065', prio: 'must', note: 'Lt Col Smith: corbanjs@byu.edu; the AEROS 110 midterm closed Wed 11-11 11:59 PM and is 0/33; ask for a makeup. Not done Wednesday (Canvas 11-11 9:17 PM: both unsubmitted), so this uses the slot held open for exactly that. Case Study first (yours alone, no AI; Google allowed), Pre-Lab second; skip the walkthrough video if short on time. Rosie (11-9): you get your unknown and inoculate the biochemical assays right away; you also pass off a quadrant streak and pipetting into a DNA gel.' }),
  E(D.thu3, '15:40', '16:00', 'rest', 'Get to MICR 2065 lab: PRINT the Biochemical Fact Sheet at a UVU printer on the way', { note: 'Trey, 11-12: not printed at the Det this morning. Canvas: MICR 2065, Module 9: Dichotomous Key/Flow Chart Information. Rosie wants it on paper; no laptops in lab.' }),
  E(D.thu3, '16:00', '18:00', 'class', 'MICR 2065 lab', { course: 'MICR 2065' }),
  E(D.thu3, '18:00', '18:20', 'travel', 'Home'),
  E(D.thu3, '18:20', '19:05', 'rest', 'Dinner'),
  // Trey, 11-11 ~9:30 PM: no papers Wednesday. Thursday night = Post-Lab #9 right after lab, then both papers; no early Friday, so he stays up.
  // A5 first (due 11:59 PM, still on time). A4 is late: -10% through 11:59 PM tonight, -20% after, so it most likely lands at -20%.
  E(D.thu3, '19:05', '19:40', 'work', 'MICR 2065 Lab Notebook #9 (Blood Microscopy, Lab 8): about half', { course: 'MICR 2065', prio: 'must', note: 'Trey, 11-12: about half tonight, the Post-Lab #9 quiz tomorrow. Both due Fri 11:59 PM.' }),
  E(D.thu3, '19:40', '19:50', 'rest', 'Break'),
  E(D.thu3, '19:50', '21:50', 'work', 'ESMG 3200 Assignment 5: write it (one sitting)', { course: 'ESMG 3200', prio: 'must', note: 'Due tonight 11:59 PM, 1,000-1,500 words. Topic: hazmat, the 2020 Satartia CO2 pipeline rupture. Skeleton: ESMG 3200/A5 Case Analysis HAZMAT SKELETON.docx; brief: ESMG3200_A5_HAZMAT_BRIEF_by-section_2026-11-11.docx. Tell me when done; I do the final edit while you take a break.' }),
  E(D.thu3, '21:50', '22:05', 'rest', 'Break while I do the A5 final edit'),
  E(D.thu3, '22:05', '22:15', 'work', 'ESMG 3200 Assignment 5: SUBMIT (moved to Monday)', { course: 'ESMG 3200', prio: 'must', note: 'Due 11:59 PM.' }),
  E(D.thu3, '22:15', '22:30', 'rest', 'Break'),
  E(D.thu3, '22:30', '23:59', 'work', 'ESMG 3200 Assignment 4 (late): write it (one sitting, finishes after midnight)', { course: 'ESMG 3200', prio: 'must', note: 'Topic: cardiovascular health and fitness. Skeleton: ESMG 3200/A4 Program Proposal - CARDIOVASCULAR SKELETON.docx; brief: ESMG3200_A4_CARDIO_BRIEF_by-section_2026-11-11.docx. Submitted after 11:59 PM it is -20% instead of -10% (about 5 more points of 50). Tell me when done; I do the final edit.' }),
  // Thursday ends after midnight (Trey's call), so Friday starts late and the run moves to the afternoon. Post-Lab #9 quiz is Friday afternoon.
  // 11-13 morning check (Canvas 9:12 AM): A4 submitted 12:56 AM; ESMG A5 was NOT written Thursday night (0/50 missing, late
  // -10% through Thu 11-19; Trey, 11-13 00:50: A5 is Friday). Trey, 11-13 ~10 AM: nothing starts until noon, and the
  // STANDING Friday 1500 flight meeting was missing from this day (it was only ever planned week by week; now a test).
  E(D.fri4, '00:00', '00:30', 'work', 'ESMG 3200 Assignment 4: SUBMITTED 12:56 AM (late)', { course: 'ESMG 3200', prio: 'done', note: 'Final edit 12:50 AM: 1,988 body words, 13 references. Late tier -20%.' }),
  E(D.fri4, '11:15', '12:00', 'rest', 'Lunch (eat before you start: the exam runs past 2)'),
  E(D.fri4, '12:00', '14:15', 'work', 'MICR 2060 Exam 3: take it (did not happen Friday; moved to Saturday 9:45 AM)', { course: 'MICR 2060', prio: 'must', note: 'One attempt, 125 minutes, about 50 questions + a reading comprehension; the study guide may be open. You scored 19-20/20 on OLQs 9-12. Closes Sat 11:59 PM; Saturday has no open slot for it, so do it now.' }),
  E(D.fri4, '14:15', '14:30', 'rest', 'Break'),
  E(D.fri4, '14:30', '15:00', 'travel', 'To the flight meeting'),
  E(D.fri4, '15:00', '16:00', 'fixed', 'Charlie Flight meeting (1500, every Friday): workout homework up to date first', { course: 'AFROTC', note: 'Standing weekly meeting. Trey, 11-13: the Charlie Flight workout homework is not required but they like it current; you update it daily, so just check it is up to date before you go. Length is not set and can run past an hour; planned as 1 hour with 30 minutes of travel each way.' }),
  E(D.fri4, '16:00', '16:30', 'travel', 'Back from the flight meeting (later if it runs long)'),
  E(D.fri4, '16:30', '16:40', 'rest', 'Break'),
  E(D.fri4, '16:40', '17:55', 'work', 'DONE: MICR 2065 Lab Notebook #9 (11:20 PM) + Post-Lab #9 (11:41 PM, 12.83/15)', { course: 'MICR 2065', prio: 'done', note: 'Both due tonight 11:59 PM. Both cover Blood Microscopy (Lab 8). Notebook has 2 attempts; the Post-Lab has one.' }),
  E(D.fri4, '17:55', '18:05', 'rest', 'Break'),
  E(D.fri4, '18:05', '18:20', 'work', 'To-do list (15 min): message Capt Malone to book TBAS + ask for the right Form 48; email Kellie Lake for a Form 48 signature; react to the cadre PFRA post', { course: 'AFROTC', prio: 'must', note: 'Trey, 11-12: no-deadline items that keep slipping. (1) Capt Malone: TBAS on Mon 11-16 or Wed 11-18 after ODC (avoid Tue 11-17: PT 2-mile + CHEM Exam 4 + your final retreat); in the same message ask which Form 48 template he wants (or save it from the Holm Center Form 048 page). (2) Form 48: tell me your Spring 2027 classes (12+ credit hours) and your graduation term; email your advisor Kellie Lake to re-sign. (3) Lt Col Smith: emailed (Trey, 11-13); watch for his reply. (4) 10 seconds: react to the cadre PFRA final-chance post on Teams (due Mon 11-23 0800).' }),
  E(D.fri4, '18:20', '18:30', 'rest', 'Break'),
  E(D.fri4, '18:30', '19:00', 'work', 'Yankee Flight: assign the new flight roles and post them (TODAY)', { course: 'AFROTC', prio: 'must', note: 'Trey, 11-13: roles need to go out today. Your call who goes where; the Yankee GMC roster (19) is in STATE.md (11-12). Post it to the Yankee Flight ODC chat.' }),
  E(D.fri4, '19:00', '19:45', 'rest', 'Dinner'),
  E(D.fri4, '19:45', '21:45', 'work', 'ESMG 3200 Assignment 5 (late): did not happen Friday (moved to Monday)', { course: 'ESMG 3200', prio: 'must', note: 'Not written Thursday (Canvas 11-13 9:12 AM: 0/50, missing). Late: -10% through Thu 11-19, so if tonight runs long it can slide to Sunday with no extra loss. 1,000-1,500 words. Topic: hazmat, the 2020 Satartia CO2 pipeline rupture. Skeleton: ESMG 3200/A5 Case Analysis HAZMAT SKELETON.docx; brief: ESMG3200_A5_HAZMAT_BRIEF_by-section_2026-11-11.docx. Write "(citation)" wherever you use a source; tell me when done and I do the final edit during your break.' }),
  E(D.fri4, '21:45', '22:00', 'rest', 'Break (I do the A5 final edit)'),
  E(D.fri4, '22:00', '22:15', 'work', 'ESMG 3200 Assignment 5: SUBMIT', { course: 'ESMG 3200', prio: 'must', note: 'Upload Lamb_ESMG3200_A5_FINAL.docx.' }),
  E(D.fri4, '22:15', '23:00', 'rest', 'Downtime'),
  E(D.fri4, '23:00', '23:30', 'extra', 'Extra if you have time: Warrior Knowledge review (roster, insignia, Song and Creed)', { course: 'AFROTC', note: 'Week 9 quiz DONE (Trey, Fri 11-13). This is the daily review only.' }),
  E(D.fri4, '23:30', '23:59', 'extra', 'Extra if you have time: MICR 2065 Pre-Lab #9 (late, 10 points, 30 min)', { course: 'MICR 2065', note: 'Trey, 11-13: not done; allot 30 minutes. Canvas: unsubmitted, no lock. 300+ word synopsis of the Unknown Part 1 videos. If skipped, it moves to Saturday.' }),
  // The easy run moved to Sunday 7:45 AM: a noon start plus the flight meeting leaves no room for it on Friday.
  // Sat 11-14 rebuilt 11-11 (Trey): UVU Resource Fair 12:30-1:30 (signing up) + stadium cleanup at the BYU vs Baylor home game
  // (kickoff 1:30 PM Mountain per the AP preview, not officially confirmed; cleanup is announced only as "after halftime", so plan
  // on being there ~30 min before the estimated end, as on 10/31). Three trips out, so the gym workout is dropped (it was workout 6
  // of the week) and CHEM moves to the morning. ESMG A6 is no longer a Saturday extra: it goes to Tuesday night after Exam 4.
  E(D.sat4, '08:30', '09:00', 'rest', 'Breakfast'),
  // 11-14 morning check (Canvas 9:31 AM): MICR 2060 Exam 3 was NEVER STARTED (no attempt on Canvas) and it closes TONIGHT 11:59 PM,
  // 150 points, one attempt. It takes the morning, before the fair, so cleanup running long can't cost it. CHEM Quiz 24 + 22 move
  // to after dinner; honor points ride with TBAS after lunch (due 4 PM).
  E(D.sat4, '09:35', '09:45', 'rest', 'Set up for the exam: Ch 9, 11, 12 + OLQ 9-12 open, access code from your proctor (same as Exams 1 and 2)'),
  E(D.sat4, '09:45', '11:50', 'work', 'DONE: MICR 2060 Exam 3 (10:22 AM-12:22 PM, 93.39/150)', { course: 'MICR 2060', prio: 'done', note: 'Canvas 11-15: complete, 93.39 of 149.99 (62%).' }),
  E(D.sat4, '11:50', '11:55', 'rest', 'Break'),
  E(D.sat4, '11:55', '12:00', 'work', 'Honor points: submit + DM the Deputy your count (due 4 PM). Pack running gear', { course: 'AFROTC', prio: 'must', note: 'Trey, 11-14: remind him. Warrior Knowledge Week 9 quiz is DONE (Friday).' }),
  E(D.sat4, '12:00', '12:30', 'travel', 'Drive to UVU, park, walk to the Sorensen Center'),
  E(D.sat4, '12:30', '13:30', 'fixed', 'UVU Resource Fair, Sorensen Center (set-up 12:30-12:55, fair 12:55-1:30)', { note: 'Trey signing up, 11-11. Other dates: Tue 12/15, Wed 1/6, Fri 1/8, same times.' }),
  // Trey, 11-14: run right after the fair, changing on campus. As coach: EASY effort (conversational), not a workout:
  // the PT 2-mile is Tuesday, so this replaces Sunday's easy run and Sunday + Monday stay off running.
  E(D.sat4, '13:30', '13:45', 'rest', 'Change into running gear at UVU'),
  E(D.sat4, '13:45', '14:30', 'fixed', 'Easy run from campus (conversational effort, about 30-40 minutes)', { note: 'Workout 5 of the week (replaces Sunday). Easy, not a test: the PT 2-mile is Tuesday.' }),
  E(D.sat4, '14:30', '14:45', 'rest', 'Cool down, change'),
  E(D.sat4, '14:45', '15:05', 'travel', 'Home'),
  E(D.sat4, '15:05', '15:20', 'rest', 'Shower and change'),
  E(D.sat4, '15:20', '16:05', 'rest', 'Lunch (late: have a snack before running)'),
  E(D.sat4, '16:05', '16:50', 'rest', 'Downtime'),
  E(D.sat4, '16:50', '17:20', 'work', 'Yankee Flight: assign the new flight roles and post them (overdue from Friday)', { course: 'AFROTC', prio: 'must', note: 'Trey, 11-14: not done Friday. Your call who goes where; the Yankee GMC roster (19) is in STATE.md (11-12). Post it to the Yankee Flight ODC chat.' }),
  E(D.sat4, '17:20', '17:30', 'rest', 'Break'),
  E(D.sat4, '17:30', '18:00', 'work', 'TBAS practice (30 min)', { course: 'AFROTC', prio: 'must' }),
  E(D.sat4, '18:00', '18:15', 'rest', 'Break'),
  E(D.sat4, '18:15', '19:00', 'rest', 'Dinner'),
  E(D.sat4, '19:00', '19:15', 'rest', 'Change for stadium cleanup (warm, waterproof)'),
  E(D.sat4, '19:15', '19:45', 'travel', 'To LaVell Edwards Stadium (leave 7:00-7:30; game-day traffic and parking)'),
  E(D.sat4, '19:45', '21:45', 'fixed', 'Stadium cleanup, BYU vs Baylor (starts about 8 PM; kickoff moved to about 5 PM)', { course: 'AFROTC', note: 'Trey, 11-14 ~10 AM: the game now kicks off around 5 PM, so cleanup starts around 8 PM; leave 7:00-7:30. End time unknown: planned to 9:45.' }),
  E(D.sat4, '21:45', '22:15', 'travel', 'Home'),
  E(D.sat4, '22:15', '22:45', 'extra', 'Extra if you have time: Warrior Knowledge review (roster, insignia, Song and Creed)', { course: 'AFROTC' }),
  E(D.sat4, '22:45', '23:15', 'extra', 'Extra if you have time: MICR 2065 Pre-Lab #9 (late, 10 points, 30 min)', { course: 'MICR 2065', note: 'Canvas 11-14: still unsubmitted, no lock. 300+ word synopsis of the Unknown Part 1 videos.' }),
  E(D.sun4, '08:45', '09:15', 'rest', 'Breakfast'),
  E(D.sun4, '09:30', '11:30', 'work', 'CHEM 1210 Quiz 24 + Quiz 22 + Exam 4 prep: not done (Canvas 11-16: both still 0/8), moved to Monday 7:55 AM and Tuesday 8:25 AM', { course: 'CHEM 1210', prio: 'must', note: 'Moved to the morning 11-15 (the ESFF brief was not ready). Canvas 11-15: Quiz 24 + 22 still 0/8, no lock. Quiz 25 (8-4, 8-5) is due Monday 12:30 PM; Exam 4 probably Tuesday.' }),
  E(D.sun4, '11:30', '11:45', 'rest', 'Break'),
  E(D.sun4, '11:45', '12:15', 'work', 'TBAS practice (30 min)', { course: 'AFROTC', prio: 'must' }),
  E(D.sun4, '12:15', '13:15', 'rest', 'Lunch'),
  E(D.sun4, '13:15', '15:15', 'work', 'ESFF 1120 Initiatives 9+10: not written (the skeleton is unchanged since 9:15 AM Sunday), moved to Tuesday 2:10 PM', { course: 'ESFF 1120', prio: 'must', note: 'Due Wed 11-18, so this is 3 days AHEAD. Brief + skeleton READY 11-15 9:20 AM (a day late, my miss): ESFF 1120/ESFF1120_Init9+10_BRIEF_by-section_2026-11-15.pdf and Lamb_Initiatives9and10_SKELETON.docx. Headings follow the rubric: Explain the Initiative, Apply the Initiative, Organizational Impact, Professional Reflection. Tell me when done; final edit, then you submit.' }),
  E(D.sun4, '15:15', '15:25', 'rest', 'Break'),
  E(D.sun4, '15:25', '15:55', 'work', 'Warrior Knowledge (30 min)', { course: 'AFROTC', prio: 'habit' }),
  E(D.sun4, '15:55', '16:05', 'rest', 'Break'),
  E(D.sun4, '16:05', '16:20', 'work', 'To-do list (15 min): message Capt Malone (TBAS date + which Form 48 template); email Kellie Lake for a Form 48 signature', { course: 'AFROTC', prio: 'must', note: 'Status unknown; repeated Monday 10:15 AM (skip it there if it is done). Trey, 11-14: not done Friday (the day was too tight). TBAS: ask for Wed 11-18 after ODC or later; avoid Tue 11-17 (PT 2-mile + CHEM Exam 4 + your final retreat). PFRA post reaction: DONE days ago.' }),
  E(D.sun4, '16:20', '17:10', 'rest', 'Downtime'),
  E(D.sun4, '17:10', '17:45', 'travel', 'Service Dress on, to the BYU Conference Center'),
  E(D.sun4, '18:00', '19:00', 'fixed', 'Veterans Day Devotional (BYU Conference Center 2254)', { course: 'AFROTC', note: 'Service Dress or Sunday dress, 40 honor points (+100 flight bonus at 90%). React to the Wing Bulletins post for the headcount; plus-ones welcome (Mom?).' }),
  E(D.sun4, '19:00', '19:30', 'travel', 'Home'),
  E(D.sun4, '19:30', '20:15', 'rest', 'Dinner'),
  E(D.sun4, '20:15', '21:30', 'work', 'OTS application: both Objectives essays: not written (the file is unchanged since 11-9), moved to Wednesday after CHEM Exam 4', { course: 'AFROTC', prio: 'must', note: 'Moved from Saturday night (cleanup moved to ~8 PM, Trey 11-14). Trey, 11-12: a must now, not an extra. Promised to the recruiter and already late; once TBAS is booked, these are the only thing left before you can submit the OTS application. File: AFROTC/OTS_Application_Objectives.docx. Box 1: your objectives and reasons for wanting a commission. Box 2: the leadership attributes that would make you a good officer. 2,000 characters each (about 300-350 words). Tell me when done: I check the character count and grammar.' }),
  E(D.sun4, '21:35', '22:05', 'extra', 'Extra if you have time: CHEM 1210 Quiz 25: take it early (due Monday 12:30 PM)', { course: 'CHEM 1210' }),
  E(D.sun4, '22:05', '22:50', 'extra', 'Extra if you have time: CHEM 1210 Exam 4: one timed practice set (Ch 1-6 review)', { course: 'CHEM 1210' }),
  // ── Mon 11-16: CHEM Exam 4 is WEDNESDAY (Supplemental Instruction post 11-12), so today is quizzes + the 2-hour review; ESMG A5 tonight ──
  // Mon 11-16, re-planned at 10:35 AM: Trey was not up at 6, and he wants to HYPERFOCUS on CHEM Exam 4 (Trey: "tomorrow").
  // Only hard deadlines due tonight or Tuesday morning stay; everything else moved past the exam.
  E(D.mon5, '10:40', '11:10', 'work', 'CHEM 1210 Quiz 25 (8-4 to 8-5): take it NOW, before you leave (due 12:30 PM)', { course: 'CHEM 1210', prio: 'must', note: 'Due 12:30 PM and the review runs past that, so it has to be done before you go. Chapter 8 is on the exam: write down every miss and bring the list.' }),
  E(D.mon5, '11:10', '11:30', 'travel', 'To UVU (Science Building, room SB 074)'),
  E(D.mon5, '11:30', '13:00', 'class', 'CHEM 1210 Exam 4 review (Supplemental Instruction), SB 074: join late, stay to the end', { course: 'CHEM 1210', note: 'Runs 11 AM to 1 PM. Bring your Quiz 25 misses and a snack: lunch is after class. Ask the leader for the review problems and the answer key.' }),
  E(D.mon5, '13:00', '14:00', 'class', 'CHEM 1210 class: confirm the Exam 4 day, time and room with Dr. Scott', { course: 'CHEM 1210', note: 'The Supplemental Instruction post (11-12) says Wednesday; Dr. Scott said "probably" Tuesday on 11-11 and you are planning for Tuesday. Tell me which.' }),
  E(D.mon5, '14:00', '14:45', 'rest', 'Lunch (on campus)'),
  E(D.mon5, '14:45', '15:05', 'travel', 'Home'),
  E(D.mon5, '15:05', '15:15', 'rest', 'Break'),
  E(D.mon5, '15:15', '16:00', 'work', 'ESMG 3200 Week 6 discussion post: write + post it (due tonight 11:59 PM), then it is off your plate', { course: 'ESMG 3200', prio: 'must', note: 'The only non-chemistry item left today: it closes tonight. Day 1 of 3 for the extra credit. Prompt "Who Owns Safety?": OPEN your post with an open-ended question about how responsibility for responder health and safety is shared (the responder, the supervisor, the safety officer, the administrators). Your cardiovascular topic fits: who owns a firefighter\'s heart health?' }),
  E(D.mon5, '16:00', '16:15', 'rest', 'Break'),
  E(D.mon5, '16:15', '18:15', 'work', 'CHEM 1210 Exam 4 study 1: Quiz 24 (8-1 to 8-3, late), then rework every review problem you missed today', { course: 'CHEM 1210', prio: 'must', note: 'Quiz 24 is still 0/8 with no lock, and Chapter 8 is on the exam, so it is study and points at once. Then the review problems, cold, without looking at the key first.' }),
  E(D.mon5, '18:15', '19:05', 'rest', 'Dinner (lay out PTGs and running shoes first: 2-mile at 6 AM)'),
  E(D.mon5, '19:05', '19:15', 'rest', 'Break'),
  E(D.mon5, '19:15', '20:15', 'work', 'CHEM 1210 Exam 4 study 2: Quiz 22 (7-4 to 7-5, late), then write every miss on one sheet', { course: 'CHEM 1210', prio: 'must', note: 'Exam 4 is WEDNESDAY (Trey, 11-16), so tonight is quizzes and misses; the timed sets are tomorrow. Use /TKB/courses/chem/exam.' }),
  E(D.mon5, '20:15', '20:25', 'rest', 'Break'),
  E(D.mon5, '20:25', '21:10', 'work', 'ODC review 1 (Wednesday 0600 = Lesson 12, Impromptu Briefings, Duty uniform)', { course: 'AFROTC', prio: 'must', note: 'Trey, 11-16: needs a lot of ODC review today and tomorrow. OPLAN-F26: ODC 18 Nov, Lesson 12 Impromptu Briefings, objectives 8.1-8.2 and 9.1-9.2, Duty uniform, BYU Wells Building. The OPORD is not posted yet. Tell me what the review covers so the next block is aimed right.' }),
  E(D.mon5, '21:10', '21:55', 'rest', 'Downtime, then bed (2-mile at 6 AM)'),
  E(D.mon5, '21:55', '22:05', 'extra', 'Extra if you have time: CHEM 1210: one read-through of the reference sheet', { course: 'CHEM 1210' }),
  E(D.mon5, '22:05', '22:15', 'extra', 'Extra if you have time: Warrior Knowledge (10 min)', { course: 'AFROTC' }),

  // Tue 11-17: CHEM Exam 4 is WEDNESDAY (Trey, 11-16), so today is the full study day plus ODC review.
  E(D.tue5, '05:30', '05:45', 'rest', 'Change into PTGs'),
  E(D.tue5, '06:00', '07:00', 'fixed', 'AFROTC PT (AERO 1430R): 2 minutes of push-ups + 2-mile run (your checkpoint) + 20-minute superset', { course: 'AFROTC', note: 'Group 2, Weight Room (Trey, 11-11). Run the 2-mile as a PFRA rehearsal; the plan is in runningworkouts/training.md. Send me the time (and lap splits if you have them): every training pace gets re-derived from it. Superset: front-rack dumbbell march + pike push-ups (your pick).' }),
  E(D.tue5, '07:00', '07:45', 'rest', 'Home, shower and change'),
  E(D.tue5, '07:45', '08:15', 'rest', 'Breakfast'),
  E(D.tue5, '08:25', '10:25', 'work', 'CHEM 1210 Exam 4 study 3: Quiz 25 (8-4 to 8-5, late, still open), then the review problems with their answer key, then a timed mixed Chapter 1-8 set', { course: 'CHEM 1210', prio: 'must', note: 'Canvas 11-17 4:32 AM: Quiz 25 was not taken Monday (0/8, no lock), and Chapter 8 is on the exam. The study session leader posted the Exam 4 review problems + answer key on Canvas (announcement 11-16, "Supplemental Exam 4 Review Questions"): work them, then check. Timed set at about 2 minutes a question; add every miss to the sheet.' }),
  E(D.tue5, '10:25', '10:40', 'rest', 'Break'),
  E(D.tue5, '10:40', '11:40', 'work', 'ODC review 2 (Impromptu Briefings, Wednesday 0600): read the ODC 11 PDF, then practice briefs out loud', { course: 'AFROTC', prio: 'must', note: 'The OPORD is out: AFROTC/ODC11_Impromptu_Briefings_2026-11-18.pdf (page 1 is my half-page brief, the 25-topic list is on OPORD page 4, the Briefing Evaluation Guide is pages 6-13). Practice: pick a topic from the list, 1 minute to think, a 2-minute brief out loud (bottom line first, 2-3 main points, close).' }),
  E(D.tue5, '11:40', '12:25', 'rest', 'Lunch'),
  E(D.tue5, '12:25', '12:40', 'rest', 'Pack: calculator, the miss sheet, and the retreat uniform (you go straight to the Det from campus)'),
  E(D.tue5, '12:40', '13:00', 'travel', 'To UVU'),
  E(D.tue5, '13:00', '14:00', 'class', 'CHEM 1210 class (last class before Exam 4)', { course: 'CHEM 1210' }),
  E(D.tue5, '14:00', '14:15', 'rest', 'Break'),
  E(D.tue5, '14:15', '15:00', 'work', 'CHEM 1210 Exam 4 study 4: rework the miss sheet cold, on campus', { course: 'CHEM 1210', prio: 'must' }),
  E(D.tue5, '15:00', '16:00', 'class', 'CHEM 1210 last Supplemental Instruction session before Exam 4, SB 138 (leave by 4:10 for the retreat)', { course: 'CHEM 1210', note: 'Per the SI announcement (11-12): Tuesday 3 PM, SB 138. End time not stated: if it runs past 4:10, leave anyway; the retreat is not optional.' }),
  E(D.tue5, '16:10', '16:45', 'travel', 'UVU to the Det (BYU)'),
  E(D.tue5, '16:45', '17:00', 'rest', 'Change into uniform at the Det'),
  E(D.tue5, '17:00', '17:45', 'fixed', 'Retreat (your FINAL one): be there AT 1700 for the 1730 retreat', { course: 'AFROTC', note: 'Trey, 11-13: arrive 1700 so you are not late for 1730. The uniform is not on file: check the Teams retreat post.' }),
  E(D.tue5, '17:45', '18:30', 'travel', 'Home'),
  E(D.tue5, '18:30', '19:15', 'rest', 'Dinner'),
  E(D.tue5, '19:15', '19:30', 'rest', 'Break'),
  E(D.tue5, '19:30', '20:15', 'work', 'ODC review 3 (two more practice briefs) + lay out the Duty uniform, backpack and laptop for 0600', { course: 'AFROTC', prio: 'must', note: 'OPORD: Wed 18 Nov, Wells ROTC Building, Duty uniform or civilian equivalent; form up in the lot behind the building WITH backpacks; Yankee Flight goes to the Cadet Lounge; bring a laptop. Yankee roles are done (posted 11-16).' }),
  E(D.tue5, '20:15', '20:25', 'rest', 'Break'),
  E(D.tue5, '20:25', '20:55', 'work', 'TBAS practice (30 min)', { course: 'AFROTC', prio: 'must', note: 'Trey, 11-16: needs more practice.' }),
  E(D.tue5, '20:55', '21:40', 'rest', 'Downtime, then bed (ODC at 0600)'),
  E(D.tue5, '21:40', '21:55', 'extra', 'Extra if you have time: CHEM 1210: reference sheet, formulas and units (the full final pass is Wednesday morning after ODC)', { course: 'CHEM 1210' }),
  E(D.tue5, '21:55', '22:10', 'extra', 'Extra if you have time: Warrior Knowledge (15 min)', { course: 'AFROTC' }),
  E(D.tue5, '22:10', '22:40', 'extra', 'Extra if you have time: ESMG 3200 Week 6 discussion post (late)', { course: 'ESMG 3200', note: 'Canvas 11-17: not posted (0/20, -10% a week late). Posting tonight keeps the 3-different-days extra credit alive (post Tue, reply Wed, reply Thu). If not, it is first thing after the exam Wednesday.' }),
  // Wed 11-18 evening, rebuilt 3:45 PM (Trey: back from his run at 6:30, eats, then works; none of the open items were done).
  ALL('2026-11-18', 'work', 'CHEM 1210 Exam 4 (done, taken in class)', { course: 'CHEM 1210', prio: 'done' }),
  ALL('2026-11-18', 'work', 'Form 48: signed by Kellie Lake and uploaded to AEROS 100R on Learning Suite (done)', { course: 'AFROTC', prio: 'must', note: 'Form 48 is 39.6% of the AEROS 100R grade and overdue since Oct 23. She signs page 1 twice: Block 4 INSTITUTION OFFICIALS SIGNATURE/DATE, and the Fall 2026 REMARKS line Term Reevaluation Complete.' }),
  E('2026-11-18', '18:30', '19:15', 'rest', 'Dinner'),
  E('2026-11-18', '19:15', '21:15', 'work', 'ESFF 1120 Initiatives 9+10: write it in the skeleton, one sitting (due 11:59 PM tonight, one attempt)', { course: 'ESFF 1120', prio: 'must', note: 'Files in ESFF 1120/: Lamb_Initiatives9and10_SKELETON.docx + ESFF1120_Init9+10_BRIEF_by-section_2026-11-15.pdf. Tell me when done; I do the final edit while you take OLQ 13, then you submit.' }),
  E('2026-11-18', '21:15', '21:25', 'rest', 'Break'),
  E('2026-11-18', '21:25', '22:15', 'work', 'MICR 2060 OLQ 13 (MMAHP Ch 13; due 11:59 PM tonight), then submit ESFF 9+10 after my final edit', { course: 'MICR 2060', prio: 'must', note: 'Study guide: MICR 2060/OLQ13_Study_Guide_MMAHP_Ch13.pdf (62 practice questions from his Ch 13 file, 59 starred by him, answers in bold). OpenStax material is not in it.' }),
  E('2026-11-18', '22:15', '22:25', 'rest', 'Break'),
  E('2026-11-18', '22:25', '22:55', 'work', 'ESMG 3200 Week 6 discussion post (late, 20 points): write it from the brief, paste it to me, I check it and post it', { course: 'ESMG 3200', prio: 'must', note: 'Brief: ESMG 3200/ESMG3200_W6_DISCUSSION_BRIEF_2026-11-18.pdf, Option 1. CHEM Quiz 26 moved to Saturday (Trey, 11-18: late CHEM quizzes lose no points).' }),
  E('2026-11-18', '22:55', '23:40', 'rest', 'Downtime, then bed'),
  ALL('2026-11-20', 'work', 'DoDMERB pharmacy records: Walgreens CONFIRMED by email 11-18 (done); Walmart fax to 479-273-4505 if it did not go out 11-18', { course: 'AFROTC', prio: 'must', note: 'CVS: request 5905201; visit a store to confirm the address on file, then call 1-800-287-2414, option 3 then option 5.' }),
  ALL('2026-11-19', 'work', 'After AEROS 110 class: ask Lt Col Smith in person to reopen the midterm (his first email said no)', { course: 'AFROTC', prio: 'must', note: 'Short and respectful: own the miss, ask once, offer to take it any time this week. If he says yes, get the close time and tell me.' }),
  ALL('2026-11-19', 'work', 'ESMG 3200 Week 6 discussion post (late, -10%) + replies #1 and #2 (due tonight), after lab', { course: 'ESMG 3200', prio: 'must', note: 'The 3-day extra credit is gone this week; the two required replies still count.' }),
  // ── Fri 11-13 to Sun 11-15: easy minimum + extras (Trey, 11-10). Mom is visiting from Wed evening (length unknown: ask).
  E('2026-11-13', '23:59', null, 'due', 'DONE: AEROS 210 DB9 (posted Thursday)'),
  E('2026-11-20', '23:59', null, 'due', 'DUE: AEROS 210 DB10 (Learning Suite; opens Sat 11-14) · MICR 2065 Lab Notebook #11 (Unknown Part 2), 11:59 PM'),
  E('2026-11-21', '23:59', null, 'due', 'DUE: MICR 2060 OLQ 14 (MMAHP Ch 14), 11:59 PM'),
  // AEROS (BYU Learning Suite) graded items, with their weight, so none is a surprise (Trey, 11-18: "you act like its no big deal").
  E('2026-12-03', '09:00', null, 'due', 'DUE: AEROS 210 Official Memorandum on paper in class, 9 AM (one page; it also goes on Learning Suite by Wed 4 PM)'),
  E('2026-12-03', '10:59', null, 'due', 'DUE: AEROS 110 Official Memorandum (final AFSC memo), 10:59 AM: 8.33% of the AEROS 110 grade'),
  E('2026-12-11', '23:59', null, 'due', 'DUE: GMC end-of-semester survey (about 20 minutes)'),
  E('2026-12-12', '18:00', null, 'due', 'DUE: AEROS 210 Final Exam, 6:00 PM: 24.75% of the AEROS 210 grade'),
  E('2026-12-15', '23:59', null, 'due', 'DUE: AEROS 110 Final Exam, 11:59 PM: 35% of the AEROS 110 grade per the syllabus (not posted in Learning Suite as of 11-30)'),
  E('2026-11-14', '16:00', null, 'due', 'DUE: honor points, 4 PM (Warrior Knowledge Week 9 quiz DONE)'),
  E('2026-11-16', '23:59', null, 'due', 'MISSED: ESMG 3200 Week 6 discussion post, 11:59 PM (not posted; late, -10% a week)'),
  E('2026-11-18', '23:59', null, 'due', 'DUE: ESFF 1120 Initiatives 9+10 · MICR 2060 OLQ 13, 11:59 PM'),
  E('2026-11-19', '12:30', null, 'due', 'DUE: CHEM 1210 Quiz 26 (9-1 to 9-3), 12:30 PM: planned Saturday (late quizzes lose no points)'),
  E('2026-11-19', '16:00', null, 'due', 'DUE: MICR 2065 Lab Notebook #10 (4 PM) · ESMG 3200 Assignment 6 (11:59 PM)'),
  E('2026-11-12', '23:59', null, 'due', 'DUE: ESMG 3200 Assignment 4 (late), last day at -10%, 11:59 PM (planned Wednesday)'),
  E('2026-11-11', '23:59', null, 'due', 'DONE: ESFF 1120 Initiatives 7+8 (submitted Tue 9:43 PM)'),
  E('2026-11-12', '09:00', null, 'due', 'DUE: AEROS 210 Yes-Men group presentation, 9 AM in class (followership: the yes-man follower type)'),
  E('2026-11-12', '16:00', null, 'due', 'DUE: MICR 2065 Pre-Lab #9 + Module 9 Case Study (4 PM) · ESMG 3200 Assignment 5 + Week 5 replies (11:59 PM)'),
  E('2026-11-13', '23:59', null, 'due', 'DONE: MICR 2065 Lab Notebook #9 + Post-Lab #9 · ESMG 3200 Assignment 5 not submitted (late, moved to Monday)'),
  E('2026-11-14', '23:59', null, 'due', 'DONE: MICR 2060 Exam 3 (93.39/150)'),
  E('2026-11-07', '16:00', null, 'due', 'DUE: Warrior Knowledge quiz (4 PM) · Honor Points (EOD) · MICR 2060 OLQ 12 retake (11:59 PM)'),
  // CHEM quizzes under 90% (Trey, 11-3: take/retake every one, ~30 min each) were planned Sat 9-12 + Sun 9-10.
  // 11-4 writing marathon: Quiz 9, 11, 14 stay (Sat 4:15); retakes of Quiz 10, 12, 20, 1 and 4 move to next week.
  E('2026-11-09', '14:30', null, 'due', 'DUE: CHEM 1210 Quiz 22 (7-4, 7-5), 2:30 PM'),
  E('2026-11-11', '12:30', null, 'due', 'DUE: CHEM 1210 Quiz 23 (7-6), 12:30 PM'),
  E('2026-11-12', '14:30', null, 'due', 'DUE: CHEM 1210 Quiz 24 (8-1 to 8-3), 2:30 PM'),
  E('2026-11-16', '12:30', null, 'due', 'MISSED: CHEM 1210 Quiz 25 (8-4 to 8-5), 12:30 PM (still open late: Tuesday 8:25 AM)'),  // ── Thu 11-19 to Thu 12-31: the rest of the term and winter break (built 11-18 at Trey's request: "Planned out until the end of December ... Include everything not just school").
  // Fixed events carry times; each day's work is an easy MINIMUM list (prio must) plus extras, and the hour-by-hour blocks are
  // built 2-3 days ahead as usual, because most of these assignments are not open yet. Dates verified 11-18: UVU fall
  // calendar (Thanksgiving break for students Mon-Sun 11-23 to 11-29, classes end Fri 12-4, finals 12-7 to 12-11), the Canvas
  // capture of 11-17, Learning Suite (AEROS) and OPLAN-F26 (ODC 13 Wargame 12-2, ODC 14 Hot Seat 12-9, LLAB 13 Change of Command 12-3).
  // Workouts follow runningworkouts/pfra-full-calendar.md: last hard session Sat 11-28, easy only 11-29 to 12-2, PFRA 12-1 + 12-3.

  // Thu 11-19: heaviest day of the week (PT, two AERO classes, ORI, CHEM, lab).
  E('2026-11-19', '06:00', '07:00', 'fixed', 'AFROTC PT: death by burpees + gorilla plank', { course: 'AFROTC', note: 'Trey, 11-18: going; keeping the PT pass.' }),
  E('2026-11-19', '08:00', '09:00', 'class', 'AEROS 110 (DAF Professionalism): read the Student Primer first. After class: ask Lt Col Smith about the midterm', { course: 'AFROTC' }),
  E('2026-11-19', '09:00', '10:00', 'class', 'AEROS 210 (Team and Leadership Fundamentals)', { course: 'AFROTC' }),
  E('2026-11-19', '11:00', '13:00', 'fixed', 'LLAB 12: ORI I, Duty uniform, BYU Conference Center 2258-2260', { course: 'AFROTC', note: 'Uniform is Duty (Trey, 11-18; the OPLAN said Service Dress). Read the required material and the OPORD first; flight competition, Warrior Knowledge may be quizzed.' }),
  E('2026-11-19', '13:00', '14:00', 'class', 'CHEM 1210 class', { course: 'CHEM 1210' }),
  E('2026-11-19', '16:00', '18:00', 'class', 'MICR 2065 Lab 10: Unknown identification Part 2 (read your biochemical tests)', { course: 'MICR 2065', note: 'Print the Biochemical Fact Sheet: no laptops in lab.' }),
  ALL('2026-11-19', 'work', 'ESMG 3200 Assignment 5 (late, -10% if in by 11:59 PM tonight), finish and submit tonight; Assignment 6 moves to Saturday', { course: 'ESMG 3200', prio: 'must', note: 'Trey chose A5 first (11-19 evening). Points come out the same either way: A5 tonight (-5) + A6 by Thu 11-26 (-5) = A6 tonight + A5 later (-10). Final edit by me before he submits.' }),
  ALL('2026-11-19', 'work', 'MICR 2065 Lab Notebook #10 (Unknown Part 1) before 4 PM', { course: 'MICR 2065', prio: 'must' }),
  // Thursday before Micro lab is travel + lab prep (Trey, 11-18): nothing else goes in that time.

  // Fri 11-20
  E('2026-11-20', '10:00', '11:45', 'fixed', 'TBAS exam at the Det (be there by 10 AM). Bring: the Candidate Information Worksheet, printed and filled out; photo ID; Social Security card; current college transcript', { course: 'AFROTC', note: 'Trey, 11-20 12 AM. The test runs about an hour and a quarter (AFPC).Worksheet: SupplementalCourseDocs/AFROTC/PCSM_TBAS_official/TBAS Candidate Worksheet (AFPC).pdf (also https://access.afpc.af.mil/pcsmdmz/Candidate%20Worksheet.pdf). Bring list from AFPC TBAS info page. Print it BEFORE leaving for the Det.' }),
  ALL('2026-11-20', 'work', "Before noon: your appointments and the key from your friend's", { course: 'Personal', prio: 'must', note: 'Trey, 11-19: finishing all appointments before noon, then driving to Idaho. The TBAS (10 AM at the Det) is one of them.' }),
  E('2026-11-20', '15:00', '16:00', 'fixed', 'Charlie Flight meeting, 1500: SKIPPING this week (driving to Idaho). Tell your flight commander before you leave, and keep the Charlie Flight workout homework up to date', { course: 'AFROTC', note: 'Trey, 11-19: skipping this week. The meeting is weekly; this is a one-time absence.' }),
  E('2026-11-20', '12:00', '13:00', 'travel', 'Leave for Idaho at noon: Skaggs in West Valley on the way (OCP name tapes; open until 5 PM)', { course: 'AFROTC', note: 'Skaggs Utah: 801-261-4400, Mon-Fri 8-5. Check the tapes before leaving the store: Spice Brown on OCP, Velcro, name tapes + U.S. AIR FORCE tapes. Plan changed 11-19 (Trey): leaving at noon and skipping the 1500 flight meeting.' }),
  ALL('2026-11-20', 'work', 'Due 11:59 PM: MICR 2065 Lab Notebook #11 (photos of the Unknown Part 2 pages; before you leave if there is a gap) and AEROS 210 Discussion Board 10. Whatever is left: Friday night in Idaho', { course: 'Personal', prio: 'must' }),
  ALL('2026-11-20', 'fixed', 'Workout before 7 AM: strength (upper body), no hard running', { course: 'Fitness' }),
  ALL('2026-11-20', 'work', 'Warrior Knowledge (30 min), Friday night in Idaho', { course: 'AFROTC', prio: 'must' }),
  ALL('2026-11-20', 'extra', 'Extra if you have time: MICR 2060 reading, MMAHP Ch 14 (1 hr) for OLQ 14', { course: 'MICR 2060' }),

  // Sat 11-21: no event in town (checked 11-13: BYU plays at Kansas).
  ALL('2026-11-21', 'fixed', 'Workout before 7 AM: quality run per the PFRA plan (send me the result)', { course: 'Fitness' }),
  ALL('2026-11-21', 'work', 'MICR 2060 OLQ 14 (MMAHP Ch 14; due 11:59 PM)', { course: 'MICR 2060', prio: 'must' }),
  ALL('2026-11-21', 'work', 'Warrior Knowledge quiz + honor points before 4 PM (if there is one this week)', { course: 'AFROTC', prio: 'must' }),
  ALL('2026-11-21', 'work', 'ESMG 3200 Assignment 6 (late, -10% until Thu 11-26), one sitting', { course: 'ESMG 3200', prio: 'must', note: 'Moved from Thursday night: A5 went first (Trey 11-19). Skeleton + brief: ESMG 3200/A6 Advocacy Brief CARDIOVASCULAR SKELETON.docx and ESMG3200_A6_CARDIO_BRIEF_by-section_2026-11-18.pdf. My job before Saturday: re-size the A6 word targets the way A5 was re-sized.' }),
  ALL('2026-11-21', 'work', 'TBAS practice (30 min)', { course: 'AFROTC', prio: 'must' }),
  ALL('2026-11-21', 'extra', 'Extra if you have time: ESMG 3200 Assignment 1 resubmission (unlimited attempts; 12 gray spots)', { course: 'ESMG 3200' }),

  // Sun 11-22
  ALL('2026-11-22', 'rest', 'Rest day: no workout. Lay out PTGs for Tuesday PT', { course: 'Fitness' }),
  ALL('2026-11-22', 'work', 'TBAS practice (30 min): last full session before the test', { course: 'AFROTC', prio: 'must' }),
  ALL('2026-11-22', 'work', 'OTS application: both Objectives essays, one sitting (promised to the recruiter, overdue)', { course: 'AFROTC', prio: 'must', note: 'Moved off Friday (the drive, Trey 11-19).' }),
  ALL('2026-11-22', 'work', 'CHEM 1210: late Quizzes 21, 5 and 6 (30 minutes each, about 1.5 hours; still open, no late penalty)', { course: 'CHEM 1210', prio: 'must', note: 'Quizzes 7, 8 and 9 moved to Fri 11-27 to make room for the OTS essays (11-19). 8 points each.' }),
  ALL('2026-11-22', 'work', 'Plan Thanksgiving week with me (10 min): Community Engagement project, presentation, papers, family plans', { course: 'Planning', prio: 'must' }),
  ALL('2026-11-22', 'extra', 'Extra if you have time: Warrior Knowledge (30 min) · MICR 2060 reading, MMAHP Ch 15 (1 hr)', { course: 'AFROTC' }),

  // Mon 11-23 to Sun 11-29: UVU Thanksgiving break (no CHEM class). BYU has no class Wed-Thu; Tuesday PT still runs.
  ALL('2026-11-23', 'fixed', 'Workout before 7 AM: easy run', { course: 'Fitness' }),
  ALL('2026-11-23', 'work', 'CHEM 1210 final prep 1 (2 hr): ACS-style mixed set, Chapters 1-4, then the miss sheet', { course: 'CHEM 1210', prio: 'must', note: 'The ACS final is Mon 12-7, 1 PM, no makeup, 25% of the grade. Real exams run about 3x harder than the quizzes.' }),
  ALL('2026-11-23', 'work', 'ESFF 1120 Module 12 Public Education paper (removed from Canvas by the instructor; found 11-24)', { course: 'ESFF 1120', prio: 'must', note: 'Four bold headings: Explain the Initiative, Apply the Initiative, Organizational Impact, Professional Reflection. My job: the brief before you sit down.' }),
  ALL('2026-11-23', 'work', 'TBAS practice (30 min) + Warrior Knowledge (30 min)', { course: 'AFROTC', prio: 'must' }),
  ALL('2026-11-23', 'work', "Master's programs (30 min): email or call the UVU and SUU graduate advisors (contacts in STATE.md, 11-18)", { course: 'Personal', prio: 'must', note: 'SUU MS Sports Conditioning & Performance (online): Kassie Dunnell (last names A-L) 435-865-8653, or the graduate advisors at onlineoutreach@suu.edu. UVU has no exercise science master\'s; each program has its own contact (for example Kim Sparks, MPA, 801-863-7790; Keri Hensley, Physician Assistant, 801-863-7982). Ask about prerequisites, application deadlines, and whether it can be done while commissioned.' }),
  ALL('2026-11-23', 'extra', 'Extra if you have time: MICR 2065 final presentation, first pass: fill the background slides in the skeleton', { course: 'MICR 2065', note: 'Skeleton: MICR 2065/MICR2065_Presentation_SKELETON_Bacillus_pumilus.pptx (9 slides, headers and gray prompts, photo boxes). Facts and sources per slide: MICR2065_Presentation_Outline_Bacillus_pumilus.pdf. Instructions: files/Micro 2065 Presentation Instructions_Fall 2026.docx.' }),
  ALL('2026-11-23', 'extra', 'Extra if you have time: photograph the presentation evaluation form at the back of the printed Microbiology Lab Manual and send it to me (it is the real rubric; it is not on Canvas)', { course: 'MICR 2065' }),

  // Tue 11-24 to Sun 11-29, rebuilt 11-24 (Trey: "3 priorities: 1 my esmg papers, i want to get ahead and get the over due ones
  // done, ANY overdue homework, chem study x100000"). Canvas 11-24 1:17 PM and Learning Suite: nothing due until Mon 11-30.
  // No PT this week (11-21). CHEM sits at 49.6 percent: the ten zeroed quizzes are 80 points, the cheapest grade on the table.
  // Rebuilt again 11-24 ~3:30 PM as a PUSH WEEK in two versions (Trey: "yes but i need to see two plans, one if i go to idaho
  // thur/fri ... so i need to see what its like if i miss 2 days"). The calendar shows PLAN A (home all week). Each Thursday to
  // Sunday entry's note says what PLAN B (Idaho Thu-Fri, no study those two days) does instead. Tuesday and Wednesday are the
  // same in both plans on purpose, so the decision can wait until Wednesday night.
  E('2026-11-24', '12:30', '14:30', 'fixed', 'TBAS test, 12:30 PM: taken. No CHEM class: UVU is on Thanksgiving break', { course: 'AFROTC' }),
  ALL('2026-11-24', 'work', 'ESMG 3200 Assignment 6, one sitting (overdue since 11-19; get it in before Thanksgiving)', { course: 'ESMG 3200', prio: 'must', note: 'About 2.5 hours. Fisher: minus 10 percent per late week (he has not deducted so far). Brief: ESMG 3200/ESMG3200_A6_CARDIO_BRIEF_by-section_2026-11-18.pdf. Skeleton: A6 Advocacy Brief CARDIOVASCULAR SKELETON.docx; its minimums now add up to 1,000 words (assignment: about 1,000-1,500). Close the file when done; I do the final edit.' }),
  ALL('2026-11-24', 'work', 'MICR 2065 Lab Notebook 11 (overdue; half credit until Thu 11:59 PM, zero after)', { course: 'MICR 2065', prio: 'must', note: 'About 30 minutes. 15 points, so 7.5 at most now (late work: half credit, nothing after 6 days late). 9-question quiz, 2 attempts, no time limit, about Lab 10 (identifying the unknown). Plan B leaves Thursday, so tonight is the safe slot.' }),
  ALL('2026-11-24', 'work', 'CHEM 1210: late Quizzes 25 and 24, Chapter 8', { course: 'CHEM 1210', prio: 'must', note: 'About 1 hour. No late penalty, open book, 3 attempts, highest kept: aim for full marks. Each 8-point quiz is about 0.7 percent of the course grade.' }),
  ALL('2026-11-24', 'work', 'ESMG 3200 Week 7 discussion post (day 1 of 3 for the extra credit)', { course: 'ESMG 3200', prio: 'must', note: 'About 45 minutes. Tonight in both plans: if you go to Idaho, the three separate days are Tue, Wed and Sat. Brief: ESMG 3200/ESMG3200_W7_DISCUSSION_BRIEF_2026-11-18.pdf. Your words only (AI is not allowed for discussion writing).' }),
  ALL('2026-11-24', 'work', 'Warrior Knowledge', { course: 'AFROTC', prio: 'must', note: '30 minutes.' }),
  ALL('2026-11-24', 'extra', 'Extra if you have time: ESMG 3200 Student Rating of Instruction (10 points)', { course: 'ESMG 3200', note: 'About 5 minutes. Due Thu 12-3.' }),

  ALL('2026-11-25', 'fixed', 'Workout before 7 AM: strength (lower body); no ODC this week', { course: 'Fitness' }),
  ALL('2026-11-25', 'work', 'CHEM 1210: late Quizzes 22 and 21, Chapter 7', { course: 'CHEM 1210', prio: 'must', note: 'About 1 hour. No late penalty. Same in both plans.' }),
  ALL('2026-11-25', 'work', 'CHEM 1210: late Quizzes 5, 6 and 7, Chapter 2', { course: 'CHEM 1210', prio: 'must', note: 'About 1.5 hours. No late penalty. Moved up from Friday so Wednesday is the same in both plans.' }),
  ALL('2026-11-25', 'work', 'CHEM 1210 final prep: ACS-style mixed set, Chapters 7 and 8, then the miss sheet', { course: 'CHEM 1210', prio: 'must', note: 'About 2 hours. Real study, not the quizzes. Final: Mon 12-7, 1 PM, 275 points, Chapters 1-10, no makeup.' }),
  ALL('2026-11-25', 'work', 'MICR 2060 OLQ 14: read MMAHP Chapter 14, then take it (overdue; minus 1 percent a day)', { course: 'MICR 2060', prio: 'must', note: 'About 1.5 hours. 20 points; it closes Fri 12-11.' }),
  ALL('2026-11-25', 'work', 'ESMG 3200 Week 7 reply (day 2 of 3), or the post if it did not go up Tuesday', { course: 'ESMG 3200', prio: 'must', note: 'About 20 minutes.' }),
  ALL('2026-11-25', 'work', 'OTS application: finish both Commissioning Objectives essays and send them to your recruiter (overdue; the TBAS is done, so these are the last step before the application goes in)', { course: 'AFROTC', prio: 'must', note: 'About 1 hour. Same in both plans. Essay 1 is 1,946 of 2,000 characters and stops mid-sentence at "but I want": finish it in about 50 characters or cut elsewhere. Essay 2 is 1,998 of 2,000: rewrite the flagged part after "Introspection and self-analysis are important to me:" without making it longer. Paste each into the form and trust the form\'s own character counter. File: AFROTC/Commissioning_Essays.docx. Dropped from the plan by mistake in the 11-24 rebuild (Trey caught it).' }),
  ALL('2026-11-25', 'work', 'Warrior Knowledge', { course: 'AFROTC', prio: 'must', note: '30 minutes. Tonight: decide Plan A (home) or Plan B (Idaho Thu-Fri) and tell me.' }),
  ALL('2026-11-25', 'extra', 'Extra if you have time: ESMG 3200 Student Rating of Instruction, if not done', { course: 'ESMG 3200' }),
  ALL('2026-11-25', 'extra', 'Extra if you have time: MICR 2060 Community Engagement: set up the Thanksgiving session (who, where, when)', { course: 'MICR 2060', note: '50 points, due Fri 12-11. Teach applied microbiology (hand washing, vaccines, infection prevention) to family or a church group in person or on Zoom; a community representative signs the 1-2 page report with phone and email. Works in either plan: Idaho family counts as the audience.' }),

  // Thu 11-26 to Tue 12-15, REBUILT 11-26 (Trey: "No idaho at all. I want a new plan that doesnt focus on chem study it just
  // makes sure i'm always 2-3 days ahead of due assignemnts, i will study chem in the time that im free otherwise"). Plan B is
  // gone. Every graded item carries `due` and lands at least 2 days before it (test: 'plans every deadline at least 2 days
  // early'). No CHEM study blocks: the CHEM quizzes are assignments and stay; the open time each day is his CHEM time.
  // `mins` is the estimate the brief adds up. Sources: Canvas 11-26 2:42 PM; Learning Suite as of 11-24 (the saved session
  // has expired and a re-read needs a Duo push); running from _ChiefOfStaff/Running Plan - CURRENT (retest week).
  ALL('2026-11-26', 'rest', 'Thanksgiving: family first', { course: 'Personal' }),
  ALL('2026-11-26', 'fixed', 'Workout: 8 x 400 meters at 1:57 with 90 seconds rest (running plan)', { course: 'Fitness' }),
  ALL('2026-11-26', 'work', 'MICR 2065 Lab Notebook 11 before 11:59 PM tonight (overdue; last night for half credit)', { course: 'MICR 2065', prio: 'must', due: '2026-11-20', mins: 30, note: 'About 30 minutes. Worth up to 7.5 of 15 points tonight; zero after midnight (the syllabus gives nothing more than 6 days late). It covers Lab 10, Unknown Part 2.' }),
  ALL('2026-11-26', 'work', 'Warrior Knowledge', { course: 'AFROTC', prio: 'must', mins: 30, note: '30 minutes.' }),
  ALL('2026-11-26', 'extra', 'Extra if you have time: ESMG 3200 Assignment 6 tonight saves 5 points (overdue)', { course: 'ESMG 3200', due: '2026-11-19', mins: 120, note: 'About 2 hours, one sitting. The syllabus takes 10 percent for each week late: in by 11:59 PM tonight it is out of 45, from Friday out of 40. Skeleton: ESMG 3200/A6 Advocacy Brief CARDIOVASCULAR SKELETON.docx, brief beside it. If not tonight, it is the first must on Friday.' }),
  ALL('2026-11-26', 'extra', 'Extra if you have time: MICR 2060 Community Engagement session with family today, and get the report signed before they leave', { course: 'MICR 2060', due: '2026-12-11', mins: 60, note: '50 points. Teach one topic from the list (hand washing, masks, vaccines for older adults, exercise and nutrition). Write the one-paragraph report right after so the family member can sign it with their phone number. If not today, Saturday.' }),
  ALL('2026-11-26', 'extra', 'Extra if you have time: ESMG 3200 Student Rating of Instruction', { course: 'ESMG 3200', due: '2026-12-03', mins: 5, note: 'About 5 minutes, 10 points.' }),

  ALL('2026-11-27', 'rest', 'Charlie Flight meeting 1500: probably cancelled for the holiday, confirm in Teams (have the Charlie Flight workout homework up to date)', { course: 'AFROTC' }),
  ALL('2026-11-27', 'fixed', 'Workout: easy run, 2.5 miles (running plan)', { course: 'Fitness' }),
  ALL('2026-11-27', 'work', 'ESMG 3200 Assignment 6, one sitting, if it did not go in Thursday (overdue)', { course: 'ESMG 3200', prio: 'must', due: '2026-11-19', mins: 120, note: 'About 2 hours. Out of 40 from today (10 percent per week late). Skeleton and brief in ESMG 3200/. I do the final edit; you submit.' }),
  ALL('2026-11-27', 'work', 'OTS application: finish both Commissioning Objectives essays and paste them into the online application (overdue, promised to your recruiter)', { course: 'AFROTC', prio: 'must', mins: 60, note: 'About 1 hour. Essay 1 is 1,946 of 2,000 characters: finish the sentence at "but I want" (about 50 characters left). Essay 2 is 1,998: rewrite the flagged line after "Introspection and self-analysis are important to me:" without making it longer. You paste them into the online form yourself (Trey, 11-26), so trust the form counter. File: AFROTC/Commissioning_Essays.docx.' }),
  ALL('2026-11-27', 'work', 'MICR 2060 OLQ 14: read MMAHP Chapter 14, then take it (overdue)', { course: 'MICR 2060', prio: 'must', due: '2026-11-21', mins: 90, note: 'About 1.5 hours. Minus 1 percent a day until it locks 12-11. Guide: MICR 2060/OLQ14_Study_Guide_MMAHP_Ch14.pdf. This is also your first pass on Chapter 14 for Exam 4.' }),
  ALL('2026-11-27', 'work', 'ESMG 3200 Week 7 discussion post (day 1 of 3 for the extra credit)', { course: 'ESMG 3200', prio: 'must', due: '2026-11-30', mins: 45, note: 'About 45 minutes. Due Mon 11:59 PM: 3 days early. Open with an open-ended question about an emerging responder health or safety issue, answer it with course concepts and one credible reference.' }),
  ALL('2026-11-27', 'work', 'Warrior Knowledge', { course: 'AFROTC', prio: 'must', mins: 30, note: '30 minutes.' }),
  ALL('2026-11-27', 'extra', 'Extra if you have time: ESMG 3200 Student Rating of Instruction, if not done', { course: 'ESMG 3200', due: '2026-12-03', mins: 5 }),
  ALL('2026-11-27', 'extra', 'Extra if you have time: CHEM 1210 late Quizzes 25 and 24, Chapter 8', { course: 'CHEM 1210', mins: 60, note: 'About 1 hour. Open, no late penalty, 8 points each.' }),
  ALL('2026-11-27', 'extra', 'Extra if you have time: photograph the presentation evaluation form at the back of the printed lab manual and send it to me', { course: 'MICR 2065', mins: 5, note: 'It is the real rubric and it is not on Canvas.' }),

  ALL('2026-11-28', 'fixed', 'Workout: 4 x 800 meters at 3:54 with 2 minutes rest, the last hard session before the retest', { course: 'Fitness' }),
  ALL('2026-11-28', 'fixed', 'Stadium cleanup after the BYU home game vs Cincinnati (kickoff time unknown: check Teams; an absence needs a memo)', { course: 'AFROTC' }),
  ALL('2026-11-28', 'work', 'AEROS 210 Official Memorandum, one sitting, then submit it on Learning Suite after my final edit (one page maximum)', { course: 'AFROTC', prio: 'must', due: '2026-12-02', mins: 90, note: 'About 1.5 hours. Due Wed 12-2 4 PM on Learning Suite (in class Thursday for your section): 4 days early. 24.75 percent of the AEROS 210 grade. Your leadership and followership in AFROTC this semester, tied to class lessons, and how your 16Personalities type helps or hurts both. AI may not write it: I give you the brief and a one-page letterhead skeleton Friday night, then the one-page check and the final edit.' }),
  ALL('2026-11-28', 'work', 'MICR 2065 final presentation: finish your part of the slides and send Gabi hers', { course: 'MICR 2065', prio: 'must', due: '2026-12-03', mins: 90, note: 'About 1.5 hours. Skeleton: MICR 2065/MICR2065_Presentation_SKELETON_Bacillus_pumilus.pptx; facts and sources per slide: MICR2065_Presentation_Outline_Bacillus_pumilus.pdf. 8 minutes plus 2 questions: agree with Gabi Sala who presents which slides. Result photos (Gram stain, mannitol salt agar, triple sugar iron): use your own where you have them; a missing one can be a published image labelled as a reference image with its source in the bibliography (not Wikipedia), and say what your own result was. At least 18-point font, the species name on every slide.' }),
  ALL('2026-11-28', 'work', 'CHEM 1210 Quiz 26, sections 9-1 to 9-3', { course: 'CHEM 1210', prio: 'must', due: '2026-11-30', mins: 45, note: 'About 45 minutes. Due Mon 12:30 PM: 2 days early.' }),
  ALL('2026-11-28', 'work', 'MICR 2060 Community Engagement session and signed report, if it did not happen Thursday', { course: 'MICR 2060', prio: 'must', due: '2026-12-11', mins: 60, note: 'About 1 hour, 50 points. Do it while family is still around: a representative has to sign it with a phone number. Upload the signed report the same day.' }),
  ALL('2026-11-28', 'work', 'Warrior Knowledge quiz and honor points before 4 PM (if there is one this week), then Warrior Knowledge review', { course: 'AFROTC', prio: 'must', mins: 30 }),
  ALL('2026-11-28', 'extra', 'Extra if you have time: CHEM 1210 late Quizzes 25 and 24, if not done Friday', { course: 'CHEM 1210', mins: 60 }),
  ALL('2026-11-28', 'extra', 'Extra if you have time: MICR 2060 Exam 4 study, start the Chapter 13 part of the study guide', { course: 'MICR 2060', mins: 60 }),

  ALL('2026-11-29', 'rest', 'Rest day: no workout. Haircut before Thursday (Change of Command in Service Dress)', { course: 'Personal' }),
  ALL('2026-11-29', 'work', 'ESFF 1120 Initiatives 11 and 12 paper, one sitting', { course: 'ESFF 1120', prio: 'must', due: '2026-12-02', mins: 120, note: 'About 2 hours. Due Wed 12-2: 3 days early. Initiatives 9 and 10 are graded (100), so this pair can go in. I send the brief and skeleton Saturday night and do the final edit; you submit.' }),
  ALL('2026-11-29', 'work', 'MICR 2060 OLQ 15: read MMAHP Chapter 15, then take it', { course: 'MICR 2060', prio: 'must', due: '2026-12-02', mins: 90, note: 'About 1.5 hours. Due Wed 12-2: 3 days early. Also your first pass on Chapter 15 for Exam 4.' }),
  ALL('2026-11-29', 'work', 'CHEM 1210 Quiz 27, sections 9-4 and 9-5', { course: 'CHEM 1210', prio: 'must', due: '2026-12-02', mins: 45, note: 'About 45 minutes. Due Wed 12:30 PM: 3 days early.' }),
  ALL('2026-11-29', 'work', 'ESMG 3200 Week 7 reply (day 2 of 3)', { course: 'ESMG 3200', prio: 'must', due: '2026-12-03', mins: 20, note: 'About 20 minutes. Two substantive replies are due by Thursday.' }),
  ALL('2026-11-29', 'work', 'Warrior Knowledge', { course: 'AFROTC', prio: 'must', mins: 30, note: '30 minutes.' }),
  ALL('2026-11-29', 'extra', 'Extra if you have time: MICR 2065 presentation, first practice run out loud with a timer', { course: 'MICR 2065', mins: 30 }),
  ALL('2026-11-29', 'extra', 'Extra if you have time: CHEM 1210 late Quizzes 22 and 21, Chapter 7', { course: 'CHEM 1210', mins: 60 }),

  // Mon 11-30 to Tue 12-15, REBUILT 11-30 ~11 AM (Trey: "i had a long thanskgiving break ... I'm behind on everything. This is
  // not a routine schedule ... we can't miss assignments"). Canvas 11-30 10:33 AM: nothing submitted since 11-26. Learning Suite
  // read 10:34 AM (Duo approved). CATCH-UP WEEK: everything due by Sat 12-5 lands on or before its due date (most of it 1 day
  // early, never late); from Sun 12-6 the 2-3 days ahead rule is back. Release valves, in order, if a day slips: OTS essays to
  // Friday (no grade), ESMG Assignment 6 to Thursday night (still out of 40) then Friday (out of 35), OLQ 14 and the CHEM late
  // quizzes (no penalty) slide inside Fri-Sun. The CHEM late quizzes sit Fri-Sun on purpose: they are free points AND review
  // for the Monday final (Chapters 2, 3, 7 and 8).
  ALL('2026-11-30', 'fixed', 'Workout: 2 x 800 meters at 3:54 (2 minutes between), then 4 x 200 meters at 52 seconds (running plan)', { course: 'Fitness', note: 'Saturday\'s 4 x 800 was missed (Trey, 11-30): two of the 800s replace the 400s here; the other two are dropped 3 days before the retest.' }),
  E('2026-11-30', '13:00', '14:00', 'class', 'CHEM 1210 class', { course: 'CHEM 1210' }),
  ALL('2026-11-30', 'work', 'CHEM 1210 Quiz 26, sections 9-1 to 9-3: take it NOW (due 12:30 PM today)', { course: 'CHEM 1210', prio: 'must', due: '2026-11-30', mins: 45, note: 'About 45 minutes, 8 points. It closes at 12:30 PM, before class.' }),
  ALL('2026-11-30', 'work', 'ESMG 3200 Student Rating of Instruction', { course: 'ESMG 3200', prio: 'must', due: '2026-12-03', mins: 5, note: 'About 5 minutes for 10 points: the cheapest points on the list.' }),
  ALL('2026-11-30', 'work', 'ESMG 3200 Week 7 discussion post (due tonight; day 1 of 3 for the extra credit)', { course: 'ESMG 3200', prio: 'must', due: '2026-11-30', mins: 45, note: 'About 45 minutes, 20 points. Brief: ESMG 3200/ESMG3200_W7_DISCUSSION_BRIEF_2026-11-18.pdf (3 options; recommended: what administrators do before a rule exists).' }),
  ALL('2026-11-30', 'work', 'OTS Commissioning Objectives essays: the last 30 minutes of work, then paste both into the online application (Trey, 11-30: today)', { course: 'AFROTC', prio: 'must', mins: 30, note: 'About 30 minutes. Essay 1 ends mid-sentence at "but I want"; Essay 2 has one flagged line. The form counter decides. Send me the text and I tidy grammar only.' }),
  ALL('2026-11-30', 'work', 'ESMG 3200 Assignment 6, one sitting (overdue; out of 40 until Thursday night)', { course: 'ESMG 3200', prio: 'must', due: '2026-11-19', mins: 120, note: 'About 2 hours. Skeleton: ESMG 3200/A6 Advocacy Brief CARDIOVASCULAR SKELETON.docx; research: ESMG3200_A6_CARDIO_BRIEF_by-section_2026-11-18.pdf. The syllabus takes 10 percent a week: in by Thursday 11:59 PM it is out of 40, from Friday out of 35. My final edit, then you submit. If today runs out, this is the item that moves (to Thursday night).' }),
  ALL('2026-11-30', 'work', 'Warrior Knowledge', { course: 'AFROTC', prio: 'must', mins: 30, note: '30 minutes. Done by 9:30 PM: the PFRA weigh-in is 6 AM tomorrow.' }),
  ALL('2026-11-30', 'extra', 'Extra if you have time: MICR 2060 OLQ 14, read MMAHP Chapter 14 with its guide, then take it (overdue, minus 1 percent a day)', { course: 'MICR 2060', mins: 90 }),
  ALL('2026-11-30', 'extra', 'Extra if you have time: MICR 2060 OLQ 15, read MMAHP Chapter 15 with my study guide, then take it (otherwise Wednesday)', { course: 'MICR 2060', due: '2026-12-02', mins: 90 }),

  E('2026-12-01', '06:00', '07:00', 'fixed', 'PSP/Rated Board PFRA day 1: height, weight, waist (Smith Fieldhouse, PT time)', { course: 'AFROTC', note: 'Also counts toward AEROS 143R PT attendance: 22 of 28 (78.6%) today, and 80% is needed to pass.' }),
  E('2026-12-01', '13:00', '14:00', 'class', 'CHEM 1210 class', { course: 'CHEM 1210' }),
  ALL('2026-12-01', 'fixed', 'Workout after the weigh-in: easy 2 miles plus 4 strides (running plan)', { course: 'Fitness' }),
  ALL('2026-12-01', 'work', 'AEROS 210 Official Memorandum, one sitting (one page maximum), then send it to me for the final edit', { course: 'AFROTC', prio: 'must', due: '2026-12-02', mins: 90, note: 'About 1.5 hours. 24.75 percent of the AEROS 210 grade: the heaviest item this week. Due on Learning Suite Wed 12-2 4 PM, and on paper in class Thursday. Brief and a one-page letterhead skeleton from me tonight (Monday).' }),
  ALL('2026-12-01', 'work', 'ESFF 1120 Initiatives 11 and 12, one sitting', { course: 'ESFF 1120', prio: 'must', due: '2026-12-02', mins: 120, note: 'About 2 hours, 100 points. Skeleton: ESFF 1120/Lamb_Initiatives11and12_SKELETON.docx; research by section: ESFF1120_Init11+12_BRIEF_by-section_2026-11-18.pdf. 500 to 700 words for both, one academic source cited in each. My final edit, then you submit by Wed 11:59 PM.' }),
  ALL('2026-12-01', 'work', 'CHEM 1210 Quiz 27, sections 9-4 and 9-5', { course: 'CHEM 1210', prio: 'must', due: '2026-12-02', mins: 45, note: 'About 45 minutes. Due Wed 12:30 PM.' }),
  ALL('2026-12-01', 'work', 'ESMG 3200 Week 7 reply (day 2 of 3)', { course: 'ESMG 3200', prio: 'must', due: '2026-12-03', mins: 20, note: 'About 20 minutes. Two substantive replies are due by Thursday.' }),
  ALL('2026-12-01', 'work', 'MICR 2065 final presentation: your part of the slides (Gabi does hers today too), then send her the file', { course: 'MICR 2065', prio: 'must', due: '2026-12-03', mins: 90, note: 'About 1.5 hours (Trey, 11-30: both of you build slides Tuesday). Skeleton: MICR 2065/MICR2065_Presentation_SKELETON_Bacillus_pumilus.pptx; facts and a source for every slide: MICR2065_Presentation_Outline_Bacillus_pumilus.pdf. Your own Gram stain, mannitol salt agar and triple sugar iron photos where you have them; otherwise a labelled reference image with its source (not Wikipedia). At least 18-point font, species name on every slide. Agree who presents which slides.' }),
  ALL('2026-12-01', 'work', 'Warrior Knowledge', { course: 'AFROTC', prio: 'must', mins: 30, note: '30 minutes. Done by 9:30 PM: ODC is 6 AM.' }),
  ALL('2026-12-01', 'extra', 'Extra if you have time: ESMG 3200 Final Critical Reflection, start it', { course: 'ESMG 3200', due: '2026-12-03', mins: 60 }),
  ALL('2026-12-01', 'extra', 'Extra if you have time: MICR 2060 OLQ 15 (due Wednesday), so Wednesday is lighter', { course: 'MICR 2060', due: '2026-12-02', mins: 90 }),
  ALL('2026-12-01', 'extra', 'Extra if you have time: read the ODC 13 OPORD (posted 11-30 in Announcements 6 ODC)', { course: 'AFROTC', mins: 10 }),
  ALL('2026-12-01', 'work', 'Sign up for the Saturday Christmas social on the Box sheet (link in GMC Official, 11-30), even if not bringing food', { course: 'AFROTC', prio: 'must', mins: 5 }),

  E('2026-12-02', '06:00', '07:00', 'fixed', 'ODC 13: Squadron GLP / Wargame, Duty uniform', { course: 'AFROTC', note: 'Luke Allen, Announcements 6 ODC, 11-30: Yankee Flight starts at the RB and ends at the Det. Drop your backpack at the Det first or carry it. Read the attached OPORD in Teams for the time and uniform.' }),
  E('2026-12-02', '13:00', '14:00', 'class', 'CHEM 1210 class', { course: 'CHEM 1210' }),
  ALL('2026-12-02', 'fixed', 'Workout: rest day before the retest (running plan)', { course: 'Fitness' }),
  ALL('2026-12-02', 'work', 'AEROS 210 memo: after my final edit, submit it on Learning Suite before 4 PM and print one page for Thursday class', { course: 'AFROTC', prio: 'must', due: '2026-12-02', mins: 20, note: 'Check the printout is one page: over one page loses credit.' }),
  ALL('2026-12-02', 'work', 'MICR 2060 OLQ 15: read MMAHP Chapter 15 with my study guide, then take it (if not done Monday or Tuesday)', { course: 'MICR 2060', prio: 'must', due: '2026-12-02', mins: 90, note: 'About 1.5 hours, 20 points, due tonight 11:59 PM. Guide: MICR 2060/OLQ15_Study_Guide_MMAHP_Ch15.pdf (same format as OLQ 14). Also your first pass on Chapter 15 for Exam 4.' }),
  ALL('2026-12-02', 'work', 'AEROS 110 Official Memorandum: fix the graded draft and expand it, then submit on Learning Suite', { course: 'AFROTC', prio: 'must', due: '2026-12-03', mins: 60, note: 'About 1 hour (time unknown; Trey, 11-30). Due Thu 10:59 AM, 8.33 percent of the AEROS 110 grade. The outline and draft each scored 5 of 5. Bring me the draft and its feedback and I check the final.' }),
  ALL('2026-12-02', 'work', 'CHEM 1210 Quiz 28, sections 10-1 to 10-4', { course: 'CHEM 1210', prio: 'must', due: '2026-12-03', mins: 45, note: 'About 45 minutes, 9 points. Due Thu 12:30 PM.' }),
  ALL('2026-12-02', 'work', 'MICR 2065 presentation: merge with Gabi, upload to Canvas, one timed practice run', { course: 'MICR 2065', prio: 'must', due: '2026-12-03', mins: 45, note: 'About 45 minutes. Upload due Thu 4 PM, 60 points. Hard limit 8 minutes, then 2 questions; the outline has 4 likely questions with answers.' }),
  ALL('2026-12-02', 'work', 'ESMG 3200 Week 7 reply (day 3 of 3: earns the extra credit)', { course: 'ESMG 3200', prio: 'must', due: '2026-12-03', mins: 20, note: 'About 20 minutes.' }),
  ALL('2026-12-02', 'work', 'Project Honor/Warrior: get your points submitted before 4 PM today (last week of the competition; winners are announced at Change of Command)', { course: 'AFROTC', prio: 'must', mins: 10, note: 'Wing post, Mon 11-30 9:46 AM: all points and submissions NLT Wednesday 1600.' }),
  ALL('2026-12-02', 'work', 'Read the LLAB 13 OPORD (posted Mon 11-30 11:24 AM in Teams, Announcements 3 LLAB), especially how to receive an award. Lay out PTGs (PFRA at 6 AM) and your Duty uniform (Change of Command; the OPORD says Duty or civilian equivalent, not Service Dress). Pack the lab manual and the printed memo. Done by 9:30 PM', { course: 'AFROTC', prio: 'must', mins: 30 }),
  ALL('2026-12-02', 'work', 'Warrior Knowledge', { course: 'AFROTC', prio: 'must', mins: 30, note: '30 minutes.' }),
  ALL('2026-12-02', 'extra', 'Extra if you have time: ESMG 3200 Final Critical Reflection, start it so Thursday night is only the finish', { course: 'ESMG 3200', due: '2026-12-03', mins: 60 }),
  ALL('2026-12-02', 'extra', 'Extra if you have time: MICR 2060 OLQ 14, read MMAHP Chapter 14 with its guide, then take it (overdue, minus 1 percent a day)', { course: 'MICR 2060', mins: 90 }),
  ALL('2026-12-02', 'extra', 'Extra if you have time: MICR 2060 OLQ 16, MMAHP Chapter 16', { course: 'MICR 2060', due: '2026-12-05', mins: 60 }),

  E('2026-12-03', '06:00', '07:00', 'fixed', 'PSP/Rated Board PFRA day 2: push-ups, sit-ups, 2-mile (Smith Fieldhouse)', { course: 'AFROTC', note: 'Target 2-mile 15:40: 1:57 every lap, then whatever is left over the last 2 laps. Do not open faster than 1:57. Board uses the most recent score.' }),
  E('2026-12-03', '08:00', '09:00', 'class', 'AEROS 110 class', { course: 'AFROTC' }),
  E('2026-12-03', '09:00', '10:00', 'class', 'AEROS 210 class: hand in the printed memo', { course: 'AFROTC' }),
  E('2026-12-03', '11:00', '13:00', 'fixed', 'LLAB 13: Change of Command and Awards Ceremony, Duty uniform or civilian equivalent, CTB 214', { course: 'AFROTC', note: 'Per the LLAB 13 OPORD (Learning Suite, 11-30): UOD is Duty/civilian equivalent, location CTB 214 (Crabtree). Awards: shake, take, salute. Backpacks under your seat. The OPORD gives no start time; 11 AM is from the term schedule.' }),
  E('2026-12-03', '13:00', '14:00', 'class', 'CHEM 1210 class', { course: 'CHEM 1210' }),
  E('2026-12-03', '16:00', '18:00', 'class', 'MICR 2065 last lab: final presentations. Bring the PowerPoint and your lab manual; fill in the evaluations and hand the manual in', { course: 'MICR 2065' }),
  ALL('2026-12-03', 'work', 'Between CHEM and lab: one last practice run, then check everything due today is in (AEROS 110 memo, CHEM Quiz 28, the upload, ESMG SRI)', { course: 'MICR 2065', prio: 'must', mins: 30 }),
  ALL('2026-12-03', 'work', 'Tonight after lab: ESMG 3200 Final Critical Reflection, one sitting, submit by 11:59 PM', { course: 'ESMG 3200', prio: 'must', due: '2026-12-03', mins: 120, note: 'About 2 hours, 50 points, due tonight. Moved here because Monday to Wednesday cannot hold it (Trey, 11-30: about 4 real work hours a day). Skeleton: ESMG 3200/ESMG3200 Final Reflection SKELETON.docx; brief with your full course record and Dr. Fisher\'s comments: ESMG3200_FINAL_REFLECTION_BRIEF_2026-11-18.pdf. DEAL model. If you start it Wednesday (extra), tonight is shorter. Also check the evaluations are in.' }),
  ALL('2026-12-03', 'work', 'Warrior Knowledge', { course: 'AFROTC', prio: 'must', mins: 30, note: '30 minutes. Send me your 2-mile time and I build the next running block.' }),
  ALL('2026-12-03', 'extra', 'Extra if you have time: ESMG 3200 Assignment 6, last night it is out of 40 (only if Monday did not happen)', { course: 'ESMG 3200', mins: 120 }),
  ALL('2026-12-03', 'extra', 'Extra if you have time: MICR 2060 OLQ 14, if not done Wednesday (overdue)', { course: 'MICR 2060', mins: 90 }),

  E('2026-12-04', '15:00', '16:00', 'fixed', 'Charlie Flight meeting, 1500 (have the Charlie Flight workout homework up to date)', { course: 'AFROTC' }),
  ALL('2026-12-04', 'rest', 'UVU: last day of classes. Recovery day after the PFRA: walk or easy spin only', { course: 'Personal' }),
  ALL('2026-12-04', 'work', 'MICR 2065 Lab Notebook 11 (overdue; you are submitting it anyway)', { course: 'MICR 2065', prio: 'must', due: '2026-11-20', mins: 30, note: 'About 30 minutes. Due 11-20; the syllabus gives no credit after 6 days late, so it may score 0, but Canvas still accepts it.' }),
  ALL('2026-12-04', 'work', 'MICR 2060 OLQ 14: read MMAHP Chapter 14 with its guide, then take it (overdue), if not done', { course: 'MICR 2060', prio: 'must', due: '2026-11-21', mins: 90, note: 'About 1.5 hours. Minus 1 percent a day until it locks 12-11: about 17 of 20 at best by now. Guide: MICR 2060/OLQ14_Study_Guide_MMAHP_Ch14.pdf.' }),
  ALL('2026-12-04', 'work', 'MICR 2060 OLQ 16: read MMAHP Chapter 16, then take it', { course: 'MICR 2060', prio: 'must', due: '2026-12-05', mins: 60, note: 'About 1 hour, 20 points. Due Sat 11:59 PM. Chapter 16 is also the reading part of Exam 4.' }),
  ALL('2026-12-04', 'work', 'CHEM 1210 late Quizzes 5, 6 and 7, Chapter 2 (also review for Monday\'s final)', { course: 'CHEM 1210', prio: 'must', mins: 90, note: 'About 1.5 hours, 24 points, no late penalty.' }),
  ALL('2026-12-04', 'work', 'Warrior Knowledge', { course: 'AFROTC', prio: 'must', mins: 30, note: '30 minutes.' }),
  ALL('2026-12-04', 'extra', 'Extra if you have time: MICR 2065 extra credit closes 11:59 PM tonight (Cells at Work, vaccine interview)', { course: 'MICR 2065', due: '2026-12-04', mins: 60 }),
  ALL('2026-12-04', 'extra', 'Extra if you have time: ESMG 3200 Assignment 6, only if it is still not in (out of 35 from today)', { course: 'ESMG 3200', mins: 120 }),
  ALL('2026-12-04', 'extra', 'Extra if you have time: MICR 2060 Community Engagement at the Charlie Flight meeting (5 minutes of CDC hand washing; the flight commander signs the report)', { course: 'MICR 2060', due: '2026-12-11', mins: 30 }),

  ALL('2026-12-05', 'fixed', 'Workout: easy run (the next running block starts after the retest)', { course: 'Fitness' }),
  ALL('2026-12-05', 'work', 'CHEM 1210 late Quizzes 8 and 9, Chapter 3 (review for Monday)', { course: 'CHEM 1210', prio: 'must', mins: 60, note: 'About 1 hour, 16 points, no late penalty.' }),
  ALL('2026-12-05', 'work', 'CHEM 1210 late Quizzes 21 and 22, Chapter 7 (review for Monday)', { course: 'CHEM 1210', prio: 'must', mins: 60, note: 'About 1 hour, 16 points, no late penalty.' }),
  ALL('2026-12-05', 'work', 'MICR 2065 practical review 1: the Media and Tests database', { course: 'MICR 2065', prio: 'must', due: '2026-12-08', mins: 60, note: 'About 1 hour. MICR 2065/ has the media and tests database and the 22 lab procedures (printable PDF from me by Thursday).' }),
  ALL('2026-12-05', 'work', 'MICR 2060 Exam 4 study 1: the Chapter 13 part of the study guide', { course: 'MICR 2060', prio: 'must', due: '2026-12-11', mins: 90, note: 'About 1.5 hours, with the open-book answered guide I build from the professor\'s study guide (ready Friday).' }),
  ALL('2026-12-05', 'work', 'Warrior Knowledge quiz and honor points before 4 PM (if there is one), then Warrior Knowledge review', { course: 'AFROTC', prio: 'must', mins: 30 }),
  ALL('2026-12-05', 'extra', 'Extra if you have time: MICR 2065 practical, start the identification flow chart', { course: 'MICR 2065', mins: 45 }),
  ALL('2026-12-05', 'extra', 'Extra if you have time: AEROS 210 final review', { course: 'AFROTC', mins: 45 }),
  E('2026-12-05', '11:00', null, 'fixed', 'Last GMC Academy at the Det (marching, flight drill evaluations, campus march), lunch after. Duty uniform or blue polo and khakis', { course: 'AFROTC', note: 'Isaac Hale, GMC Official, 12-1 9:15 AM. No points this time. No end time posted.' }),
  E('2026-12-05', '18:00', null, 'fixed', 'Detachment Christmas social, 945 E 700 North, Provo (potluck; optional white elephant gift, 10 dollar limit)', { course: 'AFROTC', note: 'Ammon Shearer, GMC Official, 11-30 1:23 PM. Bring food to share. Spouses and significant others invited. No uniform or end time posted.' }),

  ALL('2026-12-06', 'rest', 'Rest day: no workout. CHEM final tomorrow at 1 PM: early night', { course: 'Personal' }),
  ALL('2026-12-06', 'work', 'CHEM 1210 late Quizzes 24 and 25, Chapter 8 (review for tomorrow)', { course: 'CHEM 1210', prio: 'must', mins: 60, note: 'About 1 hour, 16 points, no late penalty. The last of the late quizzes.' }),
  ALL('2026-12-06', 'work', 'MICR 2065 practical review 2: the identification flow chart and the 3x5 card (handwritten, hand-drawn diagrams only)', { course: 'MICR 2065', prio: 'must', due: '2026-12-08', mins: 90, note: 'About 1.5 hours.' }),
  ALL('2026-12-06', 'work', 'MICR 2060 Exam 4 study 2: the Chapter 14 part of the study guide', { course: 'MICR 2060', prio: 'must', due: '2026-12-11', mins: 90, note: 'About 1.5 hours.' }),
  ALL('2026-12-06', 'work', 'MICR 2060 Community Engagement: teach one topic, write the report, get it signed, upload it (if not done Friday)', { course: 'MICR 2060', prio: 'must', due: '2026-12-11', mins: 60, note: 'About 1 hour, 50 points, part of the final. Teach applied microbiology to people in your community, in person or by Zoom or Teams: e.g. CDC hand washing and why it prevents infection, wearing a mask properly, why older adults need flu, shingles and whooping cough shots, exercise and nutrition, preventing sexually transmitted infections. Report on the form in the Canvas instructions: title, community served and its address, one large paragraph on what you taught; a representative signs with name and phone number (email optional); photo recommended. Upload the signed form as a PDF or photo.' }),
  ALL('2026-12-06', 'work', 'Warrior Knowledge', { course: 'AFROTC', prio: 'must', mins: 30, note: '30 minutes.' }),
  ALL('2026-12-06', 'extra', 'Extra if you have time: MICR 2060, the answered-and-explained key opens today: skim it', { course: 'MICR 2060', mins: 30 }),
  ALL('2026-12-06', 'extra', 'Extra if you have time: MICR 2065 practical, Gram stain steps from memory', { course: 'MICR 2065', mins: 20 }),

  E('2026-12-07', '13:00', '15:00', 'class', 'CHEM 1210 FINAL (ACS), 1:00 PM, no makeup (2 hours assumed)', { course: 'CHEM 1210' }),
  ALL('2026-12-07', 'work', 'Before the final: CHEM 1210 study (your open time, 6:00 to about 10:45 AM with breaks)', { course: 'CHEM 1210', prio: 'must', mins: 240, note: 'Up at 5 AM; a short run first is optional. Print the Community Engagement report before you leave (MICR 2060/Lamb_Community_Engagement_Report.docx) so Craig can sign it.' }),
  ALL('2026-12-07', 'work', 'After the final: MICR 2060 Community Engagement talk with Craig, then get the report signed and upload it', { course: 'MICR 2060', prio: 'must', due: '2026-12-11', mins: 75, note: 'About 1 hour 15 minutes. Craig signs and writes his name and phone number (email optional). Photograph the signed form and upload it to Canvas right away, not by email. 50 points.' }),
  ALL('2026-12-07', 'work', 'MICR 2065 practical study: Gram stain steps, the identification flow chart, biochemical test results for each organism', { course: 'MICR 2065', prio: 'must', mins: 90, note: 'About 1.5 hours, about 5:00 to 6:30 PM. MICR 2065/MICR2065_Final_Study_Guide_Slides_Lab_Notes.pdf.' }),
  ALL('2026-12-07', 'work', 'MICR 2065 3x5 note card: fill the Notecard Builder, then handwrite the front', { course: 'MICR 2065', prio: 'must', mins: 120, note: 'About 2 hours, about 7:15 to 9:15 PM. MICR 2065/Notecard_Builder.html, 28 rows of about 80 characters a side; hand-drawn diagrams only.' }),
  ALL('2026-12-07', 'work', 'Warrior Knowledge', { course: 'AFROTC', prio: 'must', mins: 30, note: '30 minutes, splittable (lunch, the drive in parked).' }),

  E('2026-12-08', '15:00', '17:00', 'class', 'MICR 2065 PRACTICAL EXAM, 3:00 PM (written 75 + practical 90 points; 3x5 handwritten card)', { course: 'MICR 2065' }),
  ALL('2026-12-08', 'work', 'Morning: finish the 3x5 card (handwrite the back)', { course: 'MICR 2065', prio: 'must', mins: 60, note: 'About 1 hour, from about 7:30 AM. No PT for the rest of the semester.' }),
  ALL('2026-12-08', 'work', 'Morning: MICR 2065 practical, last review with the card (Gram stain and the tests to identify two unknowns)', { course: 'MICR 2065', prio: 'must', mins: 150, note: 'About 2.5 hours in two blocks before lunch, then a light 1-hour pass after lunch. Leave by about 2:15 PM.' }),
  ALL('2026-12-08', 'work', 'Evening: MICR 2060 Exam 4 study (Chapters 13 to 15 study guide)', { course: 'MICR 2060', prio: 'must', due: '2026-12-11', mins: 90, note: 'About 1.5 hours, about 7:00 to 8:30 PM. Exam 4 is planned for Friday. If you decide to go to ODC Wednesday, stop by 9:30 PM.' }),
  ALL('2026-12-08', 'work', 'Warrior Knowledge', { course: 'AFROTC', prio: 'must', mins: 30, note: '30 minutes.' }),
  ALL('2026-12-08', 'work', 'Evening, after the practical: write your 10 Infection Control sentences and send them to me to post as written', { course: 'MICR 2060', prio: 'must', due: '2026-12-10', mins: 20, note: 'Your goal: Tuesday evening, Wednesday at the latest. Open now; due Thu 12-10 11:59 PM. One sentence per system: integumentary, surface wounds, nervous, muscular, skeletal, digestive, respiratory, circulatory, urinary, reproductive.' }),
  ALL('2026-12-08', 'extra', 'Extra if you have time: read the ODC 14 OPORD (posted Monday; about 90% you skip ODC this week)', { course: 'AFROTC', mins: 15 }),

  E('2026-12-09', '06:00', '07:00', 'fixed', 'ODC 14 (probably skipping, decide after reading the OPORD): Hot Seat, Duty uniform', { course: 'AFROTC' }),
  ALL('2026-12-09', 'work', 'Pick up your name tapes at Skaggs West Valley (8 AM to 5 PM weekdays)', { course: 'AFROTC', prio: 'must', mins: 120, note: 'About 2 hours round trip from Orem. Tuesday only works before about 1 PM (the store closes at 5, the same time the practical ends), so it is here unless you choose Tuesday morning. Check them before you leave: Spice Brown letters on OCP fabric, Velcro backed, 2 name tapes + 1 U.S. AIR FORCE tape per uniform. Skaggs 801-261-4400.' }),
  ALL('2026-12-09', 'work', 'MICR 2060 Exam 4 study 4: the answered key against your OLQ misses, then skim Chapter 16 for the reading', { course: 'MICR 2060', prio: 'must', due: '2026-12-11', mins: 60, note: 'About 1 hour.' }),
  ALL('2026-12-09', 'work', 'MICR 2060 Exam 4, one sitting, open book: MMAHP Chapters 13 to 15 plus a reading on Chapter 16', { course: 'MICR 2060', prio: 'must', due: '2026-12-11', mins: 125, note: '125 minutes, about 50 questions, one attempt, 150 points. Open 12-7 to 12-11 11:59 PM. Have the study guide, the OLQ guides and my answered guide open.' }),
  ALL('2026-12-09', 'work', 'Warrior Knowledge', { course: 'AFROTC', prio: 'must', mins: 30, note: '30 minutes.' }),
  ALL('2026-12-09', 'work', 'GMC end-of-semester survey (about 20 minutes; Tue, Wed or Thu is fine, it only has to be in by Friday)', { course: 'AFROTC', prio: 'must', due: '2026-12-11', mins: 20, note: 'Trey, 12-7: "I just can\'t forget to do it." Wednesday is the planned slot so it is not crowded by the Thursday deadline. Survey name and link still to confirm (the Teams GMC channel).' }),
  ALL('2026-12-09', 'extra', 'Extra if you have time: AEROS 210 final review', { course: 'AFROTC', mins: 45 }),
  ALL('2026-12-09', 'extra', 'Extra if you have time: AEROS 110 final, read the course material once', { course: 'AFROTC', mins: 45 }),

  E('2026-12-10', '06:00', '07:00', 'fixed', 'AFROTC PT (last of the term)', { course: 'AFROTC' }),
  E('2026-12-10', '09:00', '10:00', 'class', 'AEROS 210 class (last day)', { course: 'AFROTC' }),
  ALL('2026-12-10', 'work', 'AEROS 210 Final Exam, one sitting', { course: 'AFROTC', prio: 'must', due: '2026-12-12', mins: 90, note: 'Due Sat 12-12 6 PM: 2 days early. 24.75 percent of the AEROS 210 grade. Study guide: AEROS 210 (BYU Learning Suite)/AEROS 210 - Full Verbatim Study Guide.pdf' }),
  ALL('2026-12-10', 'work', 'AEROS 110 final review 1 (course material PDF)', { course: 'AFROTC', prio: 'must', due: '2026-12-15', mins: 60, note: 'About 1 hour. AEROS 110 (BYU Learning Suite)/AEROS 110 - Full Verbatim Study Guide.pdf. The final is 35 percent in the syllabus but is not posted in Learning Suite yet (11-30).' }),
  ALL('2026-12-10', 'work', 'Warrior Knowledge', { course: 'AFROTC', prio: 'must', mins: 30, note: '30 minutes.' }),
  ALL('2026-12-10', 'extra', 'Extra if you have time: AEROS 110 final review 2', { course: 'AFROTC', mins: 60 }),
  ALL('2026-12-10', 'extra', 'Extra if you have time: AFOQT, one timed Table Reading set', { course: 'AFOQT', mins: 30 }),

  ALL('2026-12-11', 'rest', 'Charlie Flight meeting 1500: confirm whether it meets during finals', { course: 'AFROTC' }),
  ALL('2026-12-11', 'fixed', 'Workout: per the next running block', { course: 'Fitness' }),
  ALL('2026-12-11', 'work', 'Last check: MICR 2060 Exam 4, Community Engagement report and SRI receipt are all in (they close 11:59 PM tonight)', { course: 'MICR 2060', prio: 'must', mins: 10 }),
  ALL('2026-12-11', 'work', 'AEROS 110 final review 2, if not done Thursday', { course: 'AFROTC', prio: 'must', due: '2026-12-15', mins: 60 }),
  ALL('2026-12-11', 'work', 'Warrior Knowledge', { course: 'AFROTC', prio: 'must', mins: 30, note: '30 minutes.' }),
  ALL('2026-12-11', 'extra', 'Extra if you have time: AEROS 110 Final Exam early', { course: 'AFROTC', mins: 90 }),
  ALL('2026-12-11', 'extra', 'Extra if you have time: AEROS 210 Final Exam, if Thursday did not happen (closes Saturday 6 PM)', { course: 'AFROTC', mins: 90 }),

  ALL('2026-12-12', 'work', 'AEROS 110 Final Exam, one sitting', { course: 'AFROTC', prio: 'must', due: '2026-12-15', mins: 90, note: 'Due Tue 12-15 11:59 PM: 3 days early. 35 percent of the AEROS 110 grade; the midterm was 31 of 33.' }),
  ALL('2026-12-12', 'work', 'Warrior Knowledge quiz (if there is one)', { course: 'AFROTC', prio: 'must', mins: 15 }),
  ALL('2026-12-12', 'extra', 'Extra if you have time: AEROS 210 Final Exam by 6 PM, only if it is not in', { course: 'AFROTC', mins: 90 }),
  ALL('2026-12-12', 'extra', 'Extra if you have time: AFOQT, one timed Math Knowledge set', { course: 'AFOQT', mins: 30 }),
  ALL('2026-12-13', 'rest', 'Rest day', { course: 'Personal' }),
  ALL('2026-12-14', 'extra', 'Extra if you have time: AEROS 110 Final Exam, only if Saturday did not happen (closes Tue 11:59 PM)', { course: 'AFROTC', mins: 90 }),
  ALL('2026-12-15', 'rest', 'AEROS 110 Final Exam closes 11:59 PM: should already be in. Then the semester is over', { course: 'AFROTC' }),

  // Wed 12-16 to Thu 12-31: winter break. AFOQT retake target is the first week of January (eligible about 12-22, 90 days
  // after 9-23). Weakest composites on 9-23: ABM 27, Pilot 29, Quantitative 36, so the work is Math Knowledge, Arithmetic
  // Reasoning, Table Reading, Block Counting and Aviation Information (Instrument Comprehension pictures are known broken in the app).
  ALL('2026-12-16', 'work', 'Book the AFOQT retake with Capt Malone (first week of January) · AFOQT: diagnostic, one full timed Math Knowledge + Arithmetic Reasoning set (1 hr)', { course: 'AFOQT', prio: 'must' }),
  ALL('2026-12-17', 'work', 'AFOQT (1 hr): Table Reading + Block Counting, timed', { course: 'AFOQT', prio: 'must' }),
  ALL('2026-12-18', 'work', 'AFOQT (1 hr): Arithmetic Reasoning word problems · DoDMERB: Walgreens records due about today (30 days from 11-18): chase if nothing came', { course: 'AFOQT', prio: 'must' }),
  ALL('2026-12-19', 'work', 'AFOQT (1 hr): Aviation Information', { course: 'AFOQT', prio: 'must' }),
  ALL('2026-12-20', 'rest', 'Rest day', { course: 'Personal' }),
  ALL('2026-12-21', 'work', 'AFOQT (1 hr): Math Knowledge (geometry, missing vertices, algebra)', { course: 'AFOQT', prio: 'must' }),
  ALL('2026-12-22', 'work', 'AFOQT (1 hr): Table Reading + Block Counting, timed. Retake eligibility opens about today', { course: 'AFOQT', prio: 'must' }),
  ALL('2026-12-23', 'work', 'AFOQT (1 hr): mixed timed set across the weak subtests', { course: 'AFOQT', prio: 'must' }),
  ALL('2026-12-24', 'rest', 'CHRISTMAS EVE. Day off', { course: 'Personal' }),
  ALL('2026-12-25', 'rest', 'CHRISTMAS. Day off', { course: 'Personal' }),
  ALL('2026-12-26', 'rest', 'Day off', { course: 'Personal' }),
  ALL('2026-12-27', 'work', 'AFOQT (1 hr): Arithmetic Reasoning + Math Knowledge, timed', { course: 'AFOQT', prio: 'must' }),
  ALL('2026-12-28', 'work', 'AFOQT (1 hr): Aviation Information + Table Reading', { course: 'AFOQT', prio: 'must' }),
  ALL('2026-12-29', 'work', 'AFOQT: full practice test, timed (about 3.5 hr with breaks)', { course: 'AFOQT', prio: 'must' }),
  ALL('2026-12-30', 'work', 'AFOQT (1 hr): review every miss from the practice test', { course: 'AFOQT', prio: 'must' }),
  ALL('2026-12-31', 'rest', 'NEW YEAR\'S EVE. Day off', { course: 'Personal' }),

  // Deadlines (red lines) from the 11-17 Canvas capture and Learning Suite, with points so nothing reads as small.
  E('2026-11-21', '16:00', null, 'due', 'DUE: Warrior Knowledge quiz + honor points, 4 PM (if there is one this week)'),
  E('2026-11-30', '12:30', null, 'due', 'DUE: CHEM 1210 Quiz 26 (9-1 to 9-3), 12:30 PM'),
  E('2026-11-30', '23:59', null, 'due', 'DUE: ESMG 3200 Week 7 discussion post (20 pts), 11:59 PM'),
  E('2026-12-02', '12:30', null, 'due', 'DUE: CHEM 1210 Quiz 27 (9-4, 9-5), 12:30 PM'),
  E('2026-12-02', '16:00', null, 'due', 'DUE: AEROS 210 Official Memorandum on Learning Suite, 4:00 PM (your section also hands it in on paper Thursday): 24.75% of the AEROS 210 grade'),
  E('2026-12-02', '23:59', null, 'due', 'DUE: ESFF 1120 Initiatives 11+12 (100 pts) · MICR 2060 OLQ 15 (20 pts), 11:59 PM'),
  E('2026-12-03', '12:30', null, 'due', 'DUE: CHEM 1210 Quiz 28 (10-1 to 10-4), 12:30 PM'),
  E('2026-12-03', '16:00', null, 'due', 'DUE: MICR 2065 Presentation Upload (60 pts), 4 PM'),
  E('2026-12-03', '23:59', null, 'due', 'DUE: ESMG 3200 Final Critical Reflection (50 pts) + SRI (10 pts) · MICR 2065 Presentation Evaluations (12 pts), 11:59 PM'),
  E('2026-12-04', '23:59', null, 'due', 'DUE: MICR 2065 extra credit (Cells at Work!, vaccine interview, SRI), 11:59 PM'),
  E('2026-12-05', '23:59', null, 'due', 'DUE: MICR 2060 OLQ 16 (20 pts), 11:59 PM · Warrior Knowledge quiz 4 PM (if there is one)'),
  E('2026-12-10', '23:59', null, 'due', 'DUE: MICR 2060 Infection Control for Specific Organ System (5 pts), 11:59 PM'),
  E('2026-12-11', '23:59', null, 'due', 'DUE: MICR 2060 Exam 4 + Community Engagement Report (50 pts) + SRI (5 pts), 11:59 PM. OLQs 13-16 lock tonight too'),
  // Winter-break workouts (no PT until January; times are yours).
  ALL('2026-12-07', 'fixed', 'Workout (optional): short easy run at 5 AM, or go straight to CHEM study', { course: 'Fitness' }),
  ALL('2026-12-12', 'fixed', 'Workout: strength (upper body)', { course: 'Fitness' }),
  ALL('2026-12-14', 'fixed', 'Workout: easy run', { course: 'Fitness' }),
  ALL('2026-12-15', 'fixed', 'Workout: strength (lower body)', { course: 'Fitness' }),
  ALL('2026-12-16', 'fixed', 'Workout: easy run', { course: 'Fitness' }),
  ALL('2026-12-17', 'fixed', 'Workout: strength (upper body)', { course: 'Fitness' }),
  ALL('2026-12-18', 'fixed', 'Workout: quality run per the PFRA plan', { course: 'Fitness' }),
  ALL('2026-12-19', 'fixed', 'Workout: easy run', { course: 'Fitness' }),
  ALL('2026-12-21', 'fixed', 'Workout: strength (lower body)', { course: 'Fitness' }),
  ALL('2026-12-22', 'fixed', 'Workout: easy run', { course: 'Fitness' }),
  ALL('2026-12-23', 'fixed', 'Workout: quality run per the PFRA plan', { course: 'Fitness' }),
  ALL('2026-12-26', 'fixed', 'Workout: easy run', { course: 'Fitness' }),
  ALL('2026-12-28', 'fixed', 'Workout: strength (upper body)', { course: 'Fitness' }),
  ALL('2026-12-29', 'fixed', 'Workout: easy run', { course: 'Fitness' }),
  ALL('2026-12-30', 'fixed', 'Workout: quality run per the PFRA plan', { course: 'Fitness' }),
  ALL('2026-12-31', 'fixed', 'Workout: easy run', { course: 'Fitness' }),

  // Reveille flag duty, Winter 2027 sign-up sheet (Teams, DET 855 Cadets > Announcements 2 Sign-ups), signed 12-22.
  // The sign-up post asks for a reminder one full day ahead, so each duty gets a Wednesday heads-up.
  ALL('2027-01-06', 'fixed', 'Tomorrow: Reveille flag duty 0730 (Thu 1/7). Watch the training video on the sheet\'s Instructions tab tonight', { course: 'AFROTC', note: REVEILLE_EVE }),
  E('2027-01-07', '07:30', '08:00', 'fixed', 'Reveille flag duty, 0730 (straight after PT)', { course: 'AFROTC', note: REVEILLE_NOTE }),
  ALL('2027-01-13', 'fixed', 'Tomorrow: Reveille flag duty 0730 (Thu 1/14)', { course: 'AFROTC', note: REVEILLE_EVE }),
  E('2027-01-14', '07:30', '08:00', 'fixed', 'Reveille flag duty, 0730 (straight after PT)', { course: 'AFROTC', note: REVEILLE_NOTE }),
  ALL('2027-01-27', 'fixed', 'Tomorrow: Reveille flag duty 0730 (Thu 1/28)', { course: 'AFROTC', note: REVEILLE_EVE }),
  E('2027-01-28', '07:30', '08:00', 'fixed', 'Reveille flag duty, 0730 (straight after PT)', { course: 'AFROTC', note: REVEILLE_NOTE }),
  ALL('2027-02-03', 'fixed', 'Tomorrow: Reveille flag duty 0730 (Thu 2/4)', { course: 'AFROTC', note: REVEILLE_EVE }),
  E('2027-02-04', '07:30', '08:00', 'fixed', 'Reveille flag duty, 0730 (straight after PT)', { course: 'AFROTC', note: REVEILLE_NOTE }),
];

// Dates that matter beyond the day-by-day blocks: exams, ROTC events, windows. Drawn on the MFT calendar
// as all-day ★ chips (planOverlayByDate) and included in the phone feed (scripts/schedule-export.mjs). `tbc` marks a date that is a best estimate.
export const IMPORTANT_DATES = [
  { date: '2026-11-05', title: 'Presidential Review (practice 0600, review 1000)', course: 'AFROTC' },
  { date: '2026-11-06', title: 'Holy War run (your leg 0845-0935)', course: 'AFROTC', tbc: true },
  { date: '2026-11-08', end: '2026-11-14', title: 'MICR 2060 Exam 3 window', course: 'MICR 2060' },
  { date: '2026-11-11', title: 'ODC: Morale PT (PTG uniform)', course: 'AFROTC' },
  { date: '2026-11-17', title: 'Retreat, 1730', course: 'AFROTC' },
  { date: '2026-12-02', title: 'ODC 0600: Squadron GLP/Wargame (uniform per OPORD), BYU Wells Building', course: 'AFROTC' },
  { date: '2026-12-03', title: 'LLAB 1100: Change of Command and Awards Ceremony, Duty uniform or civilian equivalent, CTB 214 (Crabtree)', course: 'AFROTC' },
  { date: '2026-11-24', title: 'TBAS test, 12:30 PM (place and length to confirm). No CHEM class that day: UVU is on Thanksgiving break', course: 'AFROTC' },
  { date: '2026-11-19', title: 'ORI I (Duty uniform)', course: 'AFROTC' },
  { date: '2026-11-18', title: 'CHEM 1210 Exam 4 (Ch 1-8), in class (1 PM assumed); confirmed Wednesday by Trey 11-16', course: 'CHEM 1210' },
  { date: '2026-11-18', title: 'ODC Lesson 12: Impromptu Briefings, 0600, Wells ROTC Building, Duty uniform; form up behind the building with backpacks, bring a laptop', course: 'AFROTC' },
  { date: '2026-11-16', title: 'CHEM 1210 Exam 4 review, 11 AM-1 PM, SB 074', course: 'CHEM 1210' },
  { date: '2026-11-23', title: 'PSP/Rated Board PFRA: sign-up deadline 0800. TAKING IT; reacted to the cadre post (DONE, Trey 11-14)', course: 'AFROTC' },
  { date: '2026-12-01', title: 'PSP/Rated Board PFRA day 1: height, weight, waist (Smith Fieldhouse, PT time). Trey is taking it', course: 'AFROTC' },
  { date: '2026-12-03', title: 'PSP/Rated Board PFRA day 2: push-ups, sit-ups, 2-mile run (Smith Fieldhouse, PT time). Trey is taking it', course: 'AFROTC' },
  { date: '2026-12-07', title: 'CHEM 1210 FINAL (ACS), 1:00 PM, no makeup', course: 'CHEM 1210' },  { date: '2026-11-23', end: '2026-11-29', title: 'UVU Thanksgiving break', course: 'Personal' },
  { date: '2026-11-26', title: 'Thanksgiving', course: 'Personal' },
  { date: '2026-11-28', title: 'BYU home game vs Cincinnati: stadium cleanup likely (time unknown)', course: 'AFROTC', tbc: true },
  { date: '2026-12-04', title: 'UVU classes end', course: 'Personal' },
  { date: '2026-12-07', end: '2026-12-11', title: 'UVU finals week · MICR 2060 Exam 4 window (Ch 13-15)', course: 'MICR 2060' },
  { date: '2026-12-08', title: 'MICR 2065 Practical Exam, 3:00 PM', course: 'MICR 2065' },
  { date: '2026-12-09', title: 'ODC 14: Hot Seat, 0600, Duty uniform', course: 'AFROTC' },
  { date: '2026-12-10', title: 'BYU last day of class (AEROS 110, 210, PT)', course: 'AFROTC' },
  { date: '2026-12-12', title: 'AEROS 210 Final Exam due 6:00 PM', course: 'AFROTC' },
  { date: '2026-12-15', title: 'AEROS 110 Final Exam due 11:59 PM: last item of the semester', course: 'AFROTC' },
  { date: '2026-12-22', title: 'AFOQT retake eligibility opens (about 90 days after 9-23; confirm with Capt Malone)', course: 'AFOQT', tbc: true },
  { date: '2026-12-24', end: '2026-12-25', title: 'Christmas Eve and Christmas', course: 'Personal' },
  { date: '2026-12-31', title: "New Year's Eve", course: 'Personal' },
];

// Course colours come from COURSE_COLORS; these are only for items with no course (greys, so they never read as a class).
export const KIND_COLORS = { fixed: '#e2e8f0', work: '#e2e8f0', due: '#f87171', travel: '#9ca3af', class: '#e2e8f0', rest: '#a8a29e', extra: '#7dd3fc' };
export const KIND_LABELS = { fixed: 'Fixed', work: 'Work block', due: 'Deadline', travel: 'Travel', class: 'Class', rest: 'Meal / rest' };

const hm = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
export const minutesOf = (e) => (e.start && e.end ? hm(e.end) - hm(e.start) : 0);

/** "13:30" -> "1:30 PM" (the format the calendar's own chips read). */
export function clock(s) {
  const [h, m] = s.split(':').map(Number);
  return `${h % 12 || 12}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`;
}

/**
 * Finals schedule (Trey, 2026-11-30: "i want a seperate section in the schedule html showing when i have my finals exams
 * scheduled"). One list feeds the finals section of BOTH the brief (trey-ops/briefs/finalsBrief.mjs) and the full calendar
 * (scripts/planCalendar.mjs). `when` is the exam or its deadline; `plan` is when the plan has him take it.
 * ESMG 3200 and ESFF 1120 have no final exam: their last papers are in `noFinal`.
 */
export const FINALS = [
  { date: '2026-12-07', time: '1:00 PM', course: 'CHEM 1210', title: 'CHEM 1210 final (ACS standardized exam)', where: 'In class. No makeup.', weight: '275 points, 25% of the grade', plan: 'Studied in your open time and the late quizzes Fri to Sun. Length assumed 2 hours.', fixed: true },
  { date: '2026-12-08', time: '3:00 PM', course: 'MICR 2065', title: 'MICR 2065 practical exam', where: 'In lab. No laptops; one handwritten 3x5 card (hand-drawn diagrams only).', weight: '165 points (75 written + 90 practical)', plan: 'Four review blocks: Sat 12-5, Sun 12-6, Mon 12-7 after the CHEM final, Tue 12-8 morning.', fixed: true },
  { date: '2026-12-09', time: 'You pick the time (window Mon 12-7 to Fri 12-11, 11:59 PM)', course: 'MICR 2060', title: 'MICR 2060 Exam 4 (MMAHP Chapters 13 to 15, plus a reading on Chapter 16)', where: 'Online on Canvas. One attempt, 125 minutes, open book and open notes.', weight: '150 points, 15% of the grade', plan: 'Planned Wed 12-9, after four study blocks.', fixed: false },
  { date: '2026-12-12', time: '6:00 PM (deadline)', course: 'AEROS 210', title: 'AEROS 210 final exam', where: 'Learning Suite. Opens Thu 12-3.', weight: '24.75% of the grade', plan: 'Planned Thu 12-10, with review from Fri 12-4.', fixed: false },
  { date: '2026-12-15', time: '11:59 PM (deadline)', course: 'AEROS 110', title: 'AEROS 110 final exam', where: 'Learning Suite. Not posted yet (checked 11-30); the syllabus lists it.', weight: '35% of the grade (syllabus)', plan: 'Planned Sat 12-12, with review Thu 12-10 and Fri 12-11.', fixed: false },
];
export const FINALS_NO_EXAM = 'No final exam: ESFF 1120 (last paper, Initiatives 11 and 12, due Wed 12-2) and ESMG 3200 (Final Critical Reflection, due Thu 12-3). AEROS 143R and 100R have no exam; PT attendance counts.';

/** Hours of WORK blocks per day: { 'YYYY-MM-DD': hours }. Classes, travel and fixed events are not work. */
export function workHoursByDay(plan = PLAN) {
  const out = {};
  for (const e of plan) if (e.kind === 'work') out[e.date] = (out[e.date] ?? 0) + minutesOf(e) / 60;
  return out;
}

/** The plan as the calendar overlay's event shape, grouped by day and sorted by start time. */
export function planOverlayByDate(plan = PLAN, important = IMPORTANT_DATES) {
  const map = {};
  for (const e of plan) {
    const timed = Boolean(e.start);
    (map[e.date] ||= []).push({
      id: `plan::${e.id}`, calId: 'plan', calName: 'Plan', color: KIND_COLORS[e.kind] ?? '#94a3b8',
      title: e.title, date: e.date, kind: e.kind, course: e.course ?? null, time: timed ? clock(e.start) : null, sortKey: timed ? e.start : '', allDay: !timed, link: null,
    });
  }
  for (const d of important) {
    (map[d.date] ||= []).push({
      id: `plan::imp::${d.date}::${d.title}`, calId: 'plan', calName: 'Plan', color: '#f472b6',
      title: `★ ${d.title}${d.end ? ` (through ${d.end.slice(5)})` : ''}${d.tbc ? ' (to confirm)' : ''}`,
      date: d.date, kind: 'star', course: d.course ?? null, time: null, sortKey: '', allDay: true, link: null,
    });
  }
  for (const list of Object.values(map)) list.sort((a, b) => a.sortKey.localeCompare(b.sortKey));
  return map;
}

export const PLAN_BY_DATE = planOverlayByDate();
