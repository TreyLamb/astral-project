import { CH01 } from './bank/ch01';
import { CH02 } from './bank/ch02';
import { CH03 } from './bank/ch03';
import { CH04 } from './bank/ch04';
import { CH05 } from './bank/ch05';
import { CH06 } from './bank/ch06';
import { CH07 } from './bank/ch07';
import { CH08 } from './bank/ch08';
import { CH09 } from './bank/ch09';
import { CH10 } from './bank/ch10';
import { CH11 } from './bank/ch11';
import { CH12 } from './bank/ch12';
import { CH13 } from './bank/ch13';
import { CH14 } from './bank/ch14';
import { CH15 } from './bank/ch15';
import { CH16 } from './bank/ch16';
import { CH17 } from './bank/ch17';
import { CH19 } from './bank/ch19';

export const BANK = [
  ...CH01, ...CH02, ...CH03, ...CH04, ...CH05, ...CH06, ...CH07, ...CH08, ...CH09, ...CH10,
  ...CH11, ...CH12, ...CH13, ...CH14, ...CH15, ...CH16, ...CH17, ...CH19,
];

export const CHAPTER_TITLES = {
  1: 'The Study of Life',
  2: 'The Chemical Foundation of Life',
  3: 'Biological Macromolecules',
  4: 'Cell Structure',
  5: 'Structure and Function of Plasma Membranes',
  6: 'Metabolism',
  7: 'Cellular Respiration',
  8: 'Photosynthesis',
  9: 'Cell Communication',
  10: 'Cell Reproduction',
  11: 'Meiosis and Sexual Reproduction',
  12: 'Mendel’s Experiments and Heredity',
  13: 'Modern Understandings of Inheritance',
  14: 'DNA Structure and Function',
  15: 'Genes and Proteins',
  16: 'Gene Expression',
  17: 'Biotechnology and Genomics',
  19: 'The Evolution of Populations',
};

// Chapters the skeleton says may be covered but are on no exam (PROJECT.md): chapter quizzes only, labelled, never
// drawn into an exam or the final.
export const NOT_COVERED = [9, 16, 17, 19];

// The exam skeleton in PROJECT.md, in course order (exam 2 before exam 3, though its chapters are later in the book).
const EXAM1 = [1, 2, 3, 4, 5];
const EXAM2 = [14, 15];
const EXAM3 = [6, 7, 8];
const EXAM4 = [10, 11, 12, 13];
const ALL = [...EXAM1, ...EXAM2, ...EXAM3, ...EXAM4];
const double = (newChapters, all) => Object.fromEntries(all.map((c) => [c, newChapters.includes(c) ? 2 : 1]));

// Each quiz names only what differs from the defaults (quiz/quizDefaults.js). An exam is 50 questions, a fifth of
// them written (`writtenShare` 0.2), a default until the syllabus gives the real format. Exam 1 is the first
// exam, so its "these chapters only" and "cumulative" versions are the same set. A cumulative exam weights its
// new chapters double (PROJECT.md section C) through `weights`.
const exam = (id, title, chapters, extra = {}) => ({ id, title, chapters, count: 50, writtenShare: 0.2, ...extra });

export const QUIZZES = [
  ...Object.entries(CHAPTER_TITLES).map(([n, title]) => ({
    id: `ch${n}`,
    title: `Chapter ${n}: ${title}${NOT_COVERED.includes(Number(n)) ? ' (not covered yet)' : ''}`,
    chapters: [Number(n)],
    // Chapter 13 has 14 questions (one is left out), so its quiz is the whole chapter.
    count: Math.min(15, BANK.filter((q) => q.chapter === Number(n)).length),
    notCovered: NOT_COVERED.includes(Number(n)),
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
  exam('exam4', 'Exam 4: division and inheritance (chapters 10-13 only)', EXAM4),
  exam('exam4-cumulative', 'Exam 4, cumulative (chapters 1-8 and 10-15, new chapters weighted double)',
    ALL, { weights: double(EXAM4, ALL) }),
  // The final weights every exam chapter the same. Its "Exam 4 chapters only" version (the skeleton's "last unit
  // only" final) is 80, not 100: chapters 10-13 hold 71 multiple-choice questions.
  exam('final', 'Final: cumulative (chapters 1-8 and 10-15)', ALL, { count: 100 }),
  exam('final-exam4', 'Final, Exam 4 chapters only (chapters 10-13)', EXAM4, { count: 80 }),
];

export const quizById = (id) => QUIZZES.find((q) => q.id === id) ?? null;
