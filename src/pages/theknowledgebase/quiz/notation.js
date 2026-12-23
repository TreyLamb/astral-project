import { mathText } from '../afoqt/render/mathText';

const SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };

// Caret superscripts (x^2, 10^(-3)) through the AFOQT mathText, plus underscore subscripts (H_2O,
// C_6H_12O_6) for formulas typed in plain text. Display only; the bank keeps its own text.
export function richText(s) {
  if (typeof s !== 'string') return s;
  return mathText(s).replace(/(?<=[A-Za-z)\]])_\{?(\d+)\}?/g, (_, d) => d.split('').map((c) => SUB[c]).join(''));
}
