import { CH01 } from './bank/ch01';

export const BANK = [...CH01];

// Each quiz names only what differs from the defaults (quiz/quizDefaults.js). An exam that weights new
// chapters sets `weights` here when it is defined (Phase 3), not in the runner.
export const QUIZZES = [
  { id: 'ch1-sample', title: 'Chapter 1 sample', chapters: [1], count: 7 },
];

export const quizById = (id) => QUIZZES.find((q) => q.id === id) ?? null;
