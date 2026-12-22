import { CH01 } from './bank/ch01';
import { CH02 } from './bank/ch02';
import { CH03 } from './bank/ch03';
import { CH04 } from './bank/ch04';
import { CH05 } from './bank/ch05';

export const BANK = [...CH01, ...CH02, ...CH03, ...CH04, ...CH05];

export const CHAPTER_TITLES = {
  1: 'The Study of Life',
  2: 'The Chemical Foundation of Life',
  3: 'Biological Macromolecules',
  4: 'Cell Structure',
  5: 'Structure and Function of Plasma Membranes',
};

// Each quiz names only what differs from the defaults (quiz/quizDefaults.js). Exam 1 is the first exam, so its
// "these chapters only" and "cumulative" versions are the same set; from Exam 2 on, the cumulative version
// sets `weights` (new chapters about double, PROJECT.md section C). Exam 1 is 50 questions, 10 of them written
// (`writtenShare` 0.2), a default until the syllabus gives the real format; chapter quizzes draw both kinds as
// the bank holds them.
export const QUIZZES = [
  ...Object.entries(CHAPTER_TITLES).map(([n, title]) => ({
    id: `ch${n}`, title: `Chapter ${n}: ${title}`, chapters: [Number(n)], count: 15,
  })),
  { id: 'exam1', title: 'Exam 1: chemistry of life and the cell (chapters 1-5)', chapters: [1, 2, 3, 4, 5], count: 50, writtenShare: 0.2 },
];

export const quizById = (id) => QUIZZES.find((q) => q.id === id) ?? null;
