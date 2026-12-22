import { CH01 } from './bank/ch01';
import { CH02 } from './bank/ch02';
import { CH03 } from './bank/ch03';
import { CH04 } from './bank/ch04';
import { CH05 } from './bank/ch05';
import { CH06 } from './bank/ch06';
import { CH07 } from './bank/ch07';
import { CH08 } from './bank/ch08';
import { CH14 } from './bank/ch14';
import { CH15 } from './bank/ch15';

export const BANK = [...CH01, ...CH02, ...CH03, ...CH04, ...CH05, ...CH06, ...CH07, ...CH08, ...CH14, ...CH15];

export const CHAPTER_TITLES = {
  1: 'The Study of Life',
  2: 'The Chemical Foundation of Life',
  3: 'Biological Macromolecules',
  4: 'Cell Structure',
  5: 'Structure and Function of Plasma Membranes',
  6: 'Metabolism',
  7: 'Cellular Respiration',
  8: 'Photosynthesis',
  14: 'DNA Structure and Function',
  15: 'Genes and Proteins',
};

// The exam skeleton in PROJECT.md, in course order (exam 2 before exam 3, though its chapters are later in the book).
const EXAM1 = [1, 2, 3, 4, 5];
const EXAM2 = [14, 15];
const EXAM3 = [6, 7, 8];
const double = (newChapters, all) => Object.fromEntries(all.map((c) => [c, newChapters.includes(c) ? 2 : 1]));

// Each quiz names only what differs from the defaults (quiz/quizDefaults.js). An exam is 50 questions, a fifth of
// them written (`writtenShare` 0.2), a default until the syllabus gives the real format. Exam 1 is the first
// exam, so its "these chapters only" and "cumulative" versions are the same set. A cumulative exam weights its
// new chapters double (PROJECT.md section C) through `weights`.
const exam = (id, title, chapters, extra = {}) => ({ id, title, chapters, count: 50, writtenShare: 0.2, ...extra });

export const QUIZZES = [
  ...Object.entries(CHAPTER_TITLES).map(([n, title]) => ({
    id: `ch${n}`, title: `Chapter ${n}: ${title}`, chapters: [Number(n)], count: 15,
  })),
  exam('exam1', 'Exam 1: chemistry of life and the cell (chapters 1-5)', EXAM1),
  // Chapters 14-15 hold only 32 multiple-choice questions, so this version is 40 (32 + 8 written) until a second
  // source deepens them; "up to 50, depth permitting" (PROJECT.md).
  exam('exam2', 'Exam 2: DNA and the central dogma (chapters 14-15 only)', EXAM2, { count: 40 }),
  exam('exam2-cumulative', 'Exam 2, cumulative (chapters 1-5 and 14-15, new chapters weighted double)',
    [...EXAM1, ...EXAM2], { weights: double(EXAM2, [...EXAM1, ...EXAM2]) }),
  exam('exam3', 'Exam 3: energy (chapters 6-8 only)', EXAM3),
  exam('exam3-cumulative', 'Exam 3, cumulative (chapters 1-8 and 14-15, new chapters weighted double)',
    [...EXAM1, ...EXAM2, ...EXAM3], { weights: double(EXAM3, [...EXAM1, ...EXAM2, ...EXAM3]) }),
];

export const quizById = (id) => QUIZZES.find((q) => q.id === id) ?? null;
