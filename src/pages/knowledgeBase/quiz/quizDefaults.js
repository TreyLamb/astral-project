// THE one place that decides what every quiz, exam and drill gets (Trey, 2026-12-20: "a set of default
// triggers/features that go into each quiz and then a set of toggle features ... if I want to add or take
// away, I can go into the flags"). To change a default for every quiz, edit DEFAULT_FLAGS here. To change
// it for one course or one quiz, put the flag in that course's or quiz's `flags` and nothing else.
// Decisions and history: docs/QUIZ-RUNNERS.md "Decided".

// House rules. Built into QuizRunner.jsx, never flags, so no quiz can turn them off.
export const LOCKED = [
  'Back / Next buttons and the left and right arrow keys',
  'Change any answer until you finish',
  'No letter hotkeys; no key fires on Ctrl, Cmd or Alt; keys ignored while typing',
  'No key ever ends a quiz; Finish is a button',
  'Results screen: every question, your answer, the right answer, the explanation',
  'Works on iPhone Safari at phone width',
];

// A value is true/false, { practice, exam } (the mode switch decides), or a function of the course
// (course rules: which courses get it).
export const DEFAULT_FLAGS = {
  modeSwitch: true, // Practice / Exam switch on the start screen; it drives the three flags below
  tapFeedback: { practice: true, exam: false }, // the tapped choice turns green or red; the right one is never shown
  hints: { practice: true, exam: false }, // 5-7 step ladder, never states the answer
  timer: { practice: false, exam: true },
  pickCount: true,
  pickChapters: true,
  questionGrid: true, // numbered grid, jump to any question
  flagForLater: true,
  whyWrong: true, // on the results screen, why each wrong choice is wrong
  copy: true, // Copy question on the live question, Copy question and answer on each miss
  source: true, // book, chapter, section, number and link on every question
  missesReturn: true, // a missed question comes back in later runs until right on 3 separate days
  resume: true, // a run survives a refresh
  richContent: true, // figures, superscripts and subscripts
  topicRanking: true, // results rank misses by topic (every question carries a topic)
  referenceSheet: (course) => !!course.science && !!course.Reference, // every science course
  helpMe: { practice: (course) => !!course.college, exam: false }, // every college course, practice only
  stuckPractice: false, // "Stuck? N more on this topic", needs a deep bank
  readAloud: false, // shared voice engine
};

export const FLAG_NAMES = Object.keys(DEFAULT_FLAGS);

export const RUN_DEFAULTS = {
  count: 10,
  examMinutesPerQuestion: 1.5, // until a syllabus gives the real time; a quiz's `minutes` wins
  missShare: 0.3, // at most this share of a run is questions you missed before
  missClearDays: 3,
};

function check(flags, where) {
  for (const k of Object.keys(flags ?? {})) {
    if (!(k in DEFAULT_FLAGS)) throw new Error(`Unknown quiz flag "${k}" in ${where}. Known: ${FLAG_NAMES.join(', ')}`);
  }
}

function settle(v, course, mode) {
  if (typeof v === 'function') return !!v(course);
  if (v && typeof v === 'object') return settle(v[mode], course, mode);
  return !!v;
}

// course.flags, then quiz.flags, override the defaults. With the mode switch off a quiz runs in its
// own `mode` (default practice).
export function resolveFlags(course = {}, quiz = {}, mode = 'practice') {
  check(course.flags, `course ${course.id}`);
  check(quiz.flags, `quiz ${quiz.id}`);
  const merged = { ...DEFAULT_FLAGS, ...course.flags, ...quiz.flags };
  return Object.fromEntries(FLAG_NAMES.map((k) => [k, settle(merged[k], course, mode)]));
}
