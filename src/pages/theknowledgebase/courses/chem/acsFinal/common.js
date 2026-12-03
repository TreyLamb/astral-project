// Shared helpers for the ACS final bank (acsFinal/). Every number a generator prints goes through
// these, so the formatting matches the ACS guide: scientific notation as "6.63 × 10⁻³⁴" (the engine's
// tidy() turns a JS exponent into that form), trailing zeros kept, units with a middle dot.

export { el, BY_SYM, ELEMENTS, molarMass, parseFormula, sub, sup, chargeSup, CATIONS, ANIONS, cationName, ionicName, ionicFormula, ionCounts, molecularName, PREFIX, ROMAN, AVOGADRO, soluble } from '../practiceExam/data.js';

import { el as elBase, parseFormula as parseBase } from '../practiceExam/data.js';

// The ACS exam's own periodic table (guide p. 11) where it differs from the course table. The guide's
// worked answers use these (PQ-17's 7.49 % ⁶Li needs Li = 6.941), so every ACS calculation does too.
const ACS_MASS = { Li: 6.941, S: 32.07, Ti: 47.88, Zn: 65.39, Ge: 72.61, Se: 78.96, Mo: 95.94 };
export const acsMass = (sym) => ACS_MASS[sym] ?? elBase(sym).mass;
export const acsMolar = (f) => Object.entries(parseBase(f)).reduce((s, [k, n]) => s + acsMass(k) * n, 0);
const SUBD = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };
const SUPD = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻' };
export const subDigits = (n) => String(n).split('').map((c) => SUBD[c] ?? c).join('');
export const supDigits = (n) => String(n).split('').map((c) => SUPD[c] ?? c).join('');
/** Ion charge as written: 2 -> "²⁺", -1 -> "⁻". */
export const chg = (q) => (q ? supDigits(`${Math.abs(q) === 1 ? '' : Math.abs(q)}${q > 0 ? '+' : '-'}`) : '');
/** Nuclear symbol ᴬ_Z X with optional charge, e.g. nuc(47, 22, 'Ti', 3) -> ⁴⁷₂₂Ti³⁺. */
export const nuc = (A, Z, sym, q = 0) => `${supDigits(A)}${subDigits(Z)}${sym}${chg(q)}`;

/** n significant figures; scientific notation only when a plain number would be awkward (ACS style). */
export function sf(x, n = 3) {
  if (!Number.isFinite(x)) return String(x);
  if (x === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)));
  if (e >= 5 || e <= -4) return x.toExponential(n - 1).replace('e+', 'e');
  return Number(Number(x * (1 + 1e-12)).toPrecision(n)).toPrecision(n).replace(/e\+?/, 'e');
}
/** Always scientific notation with n significant figures. */
export const sci = (x, n = 3) => Number(x * (1 + 1e-12)).toExponential(n - 1).replace('e+', 'e');
/** Fixed decimal places. */
export const fx = (x, d) => Number(x).toFixed(d);
/** Random number in [lo, hi] rounded to `d` decimals. */
export const rnd = (h, lo, hi, d = 2) => Math.round((lo + h.rng() * (hi - lo)) * 10 ** d) / 10 ** d;
/** n distinct picks. */
export function pickN(h, arr, n) {
  const pool = [...arr];
  const out = [];
  while (out.length < n && pool.length) out.push(pool.splice(Math.floor(h.rng() * pool.length), 1)[0]);
  return out;
}
export const shuffled = (h, arr) => pickN(h, arr, arr.length);
/** Relative difference test, so a distractor never sits on top of the answer after rounding. */
export const apart = (a, b, tol = 0.02) => Math.abs(a - b) > tol * Math.max(Math.abs(a), Math.abs(b));
/** "a, b and c" */
export const list = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
export const cap = (s) => s[0].toUpperCase() + s.slice(1);
