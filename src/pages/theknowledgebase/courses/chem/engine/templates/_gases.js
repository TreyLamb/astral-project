// Shared data and number helpers for the Chapter 9 (Gases) and Chapter 10 (Intermolecular Forces)
// generators. Underscore-prefixed like _numeric.js: a helper module, never registered, never a barrel entry.
//
// Everything a question can draw lives here as DATA (gases, scenarios, unit tables), so a template picks a
// case instead of repeating one sentence with new numbers.

/** Gas constants, each with the unit set that makes it valid. */
export const R_ATM = 0.08206;   // L·atm/(mol·K)
export const R_KPA = 8.314;     // L·kPa/(mol·K)
export const R_BAR = 0.08314;   // L·bar/(mol·K)
export const R_TORR = 62.36;    // L·torr/(mol·K)
export const R_J = 8.314;       // J/(mol·K)

export const cToK = (c) => c + 273.15;
export const kToC = (k) => k - 273.15;

/**
 * n significant figures as text. 1000 and up (and below 0.001) come out in scientific notation, because
 * 1020 with three significant figures is not how a chemist writes it; the generator's tidy pass turns
 * "1.02e+3" into "1.02 × 10³".
 */
export function sig(x, n = 3) {
  if (!Number.isFinite(x)) return String(x);
  if (x === 0) return '0';
  const rounded = Number(x.toPrecision(n));
  const a = Math.abs(rounded);
  const text = a >= 1000 || a < 0.001 ? rounded.toExponential(n - 1) : rounded.toFixed(Math.max(0, n - 1 - Math.floor(Math.log10(a))));
  return text.replace(/^-/, '−');       // a real minus sign, never a hyphen
}

/** Fixed decimals, for temperatures and other quantities that are not significant-figure driven. */
export const fix = (x, d = 1) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d).replace(/^-/, '−');

/**
 * Wrap a generate() so a hyphen written before a number ("-85 °C") comes out as a real minus sign ("−85 °C") in the stem,
 * every option and the explanation. Only a hyphen after whitespace, "(", "," or "=" and directly before a digit is touched, so
 * names like "1-propanol" and "2,2-dimethylpropane" are left alone.
 */
export function minusFixed(generate) {
  const fixText = (s) => (typeof s === 'string' ? s.replace(/(^|[\s(,=])-(?=\d)/g, '$1−') : s);
  return (rng, h) => {
    const r = generate(rng, h);
    if (!r) return r;
    return { ...r, stem: fixText(r.stem), explanation: fixText(r.explanation), choices: r.choices?.map(fixText) };
  };
}

/** True when a wrong option is not within `tol` of the right one, so it cannot be argued as a rounding variant. */
export const far = (right, wrong, tol = 0.03) => Math.abs(right - wrong) > tol * Math.abs(right);

/** A signed Celsius value written with a real minus sign. */
export const degC = (c, d = 1) => `${fix(c, d).replace('-', '−')} °C`;

/** A factor as a phrase: 2 -> "twice as large", 0.25 -> "one-fourth as large", 1 -> "unchanged". */
const ONE_OVER = { 3: 'one-third', 4: 'one-fourth', 5: 'one-fifth', 6: 'one-sixth', 8: 'one-eighth', 9: 'one-ninth', 12: 'one-twelfth', 16: 'one-sixteenth' };
export function factorWords(f) {
  const r = Math.round(f * 1e6) / 1e6;
  if (r === 1) return 'unchanged';
  if (r > 1 && Number.isInteger(r)) return r === 2 ? 'twice as large' : `${r} times as large`;
  if (r < 1) {
    const d = Math.round(1 / r);
    if (Math.abs(1 / r - d) < 1e-6) return d === 2 ? 'half as large' : `${ONE_OVER[d] ?? `1/${d}`} as large`;
  }
  for (let d = 2; d <= 12; d++) {
    const n = Math.round(r * d);
    if (n > 0 && Math.abs(r * d - n) < 1e-6) return `${n}/${d} as large`;
  }
  return `${sig(r, 3)} times as large`;
}

/** Two different integers in [lo, hi]. */
export function twoDifferent(h, lo, hi) {
  const a = h.int(lo, hi);
  let b = h.int(lo, hi);
  while (b === a) b = h.int(lo, hi);
  return [a, b];
}

/** `n` distinct picks from an array. */
export function pickN(h, arr, n) {
  const pool = [...arr];
  const out = [];
  while (out.length < n && pool.length) out.push(pool.splice(Math.floor(h.rng() * pool.length), 1)[0]);
  return out;
}

/**
 * `n` picks whose molar masses all differ by at least `minRel` (relative). N₂ and CO are both 28.01 g/mol, and
 * CO₂ and C₃H₈ are 44.01 and 44.10, so a question that ranks gases by molar mass must never draw both of a pair.
 */
export function pickSpread(h, arr, n, minRel = 0.08) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const picks = pickN(h, arr, n);
    let ok = true;
    for (let i = 0; i < picks.length && ok; i++) {
      for (let j = i + 1; j < picks.length; j++) {
        if (Math.abs(Math.log(picks[i].M / picks[j].M)) < minRel) { ok = false; break; }
      }
    }
    if (ok) return picks;
  }
  return pickN(h, arr, n);
}

/** Shuffle a copy with the question's own rng so the order is reproducible from the seed. */
export function shuffled(h, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(h.rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------------------------------------------------------------------------------------------
// Gases. Molar masses to the precision a periodic table gives. `f` is the printed formula.
// ---------------------------------------------------------------------------------------------
export const GASES = [
  { id: 'H2', f: 'H₂', name: 'hydrogen', M: 2.016 },
  { id: 'He', f: 'He', name: 'helium', M: 4.003 },
  { id: 'CH4', f: 'CH₄', name: 'methane', M: 16.04 },
  { id: 'NH3', f: 'NH₃', name: 'ammonia', M: 17.03 },
  { id: 'Ne', f: 'Ne', name: 'neon', M: 20.18 },
  { id: 'C2H2', f: 'C₂H₂', name: 'acetylene', M: 26.04 },
  { id: 'N2', f: 'N₂', name: 'nitrogen', M: 28.01 },
  { id: 'CO', f: 'CO', name: 'carbon monoxide', M: 28.01 },
  { id: 'C2H4', f: 'C₂H₄', name: 'ethylene', M: 28.05 },
  { id: 'C2H6', f: 'C₂H₆', name: 'ethane', M: 30.07 },
  { id: 'NO', f: 'NO', name: 'nitric oxide', M: 30.01 },
  { id: 'O2', f: 'O₂', name: 'oxygen', M: 32.00 },
  { id: 'H2S', f: 'H₂S', name: 'hydrogen sulfide', M: 34.08 },
  { id: 'HCl', f: 'HCl', name: 'hydrogen chloride', M: 36.46 },
  { id: 'F2', f: 'F₂', name: 'fluorine', M: 38.00 },
  { id: 'Ar', f: 'Ar', name: 'argon', M: 39.95 },
  { id: 'CO2', f: 'CO₂', name: 'carbon dioxide', M: 44.01 },
  { id: 'C3H8', f: 'C₃H₈', name: 'propane', M: 44.10 },
  { id: 'NO2', f: 'NO₂', name: 'nitrogen dioxide', M: 46.01 },
  { id: 'SO2', f: 'SO₂', name: 'sulfur dioxide', M: 64.07 },
  { id: 'Cl2', f: 'Cl₂', name: 'chlorine', M: 70.90 },
  { id: 'Kr', f: 'Kr', name: 'krypton', M: 83.80 },
  { id: 'Xe', f: 'Xe', name: 'xenon', M: 131.3 },
];
/** Gases whose molar mass no other gas in the table is within about 7% of, so "which gas is it?" has one answer. */
export const UNIQUE_MASS_GASES = GASES.filter((g) => GASES.every((o) => o === g || Math.abs(Math.log(o.M / g.M)) > 0.07));
export const gasById = (id) => GASES.find((g) => g.id === id);
export const gasesOf = (ids) => ids.map(gasById);

/** Gases a student can reasonably meet in a lab or at home, for scenario stems. */
export const COMMON_GASES = gasesOf(['He', 'Ne', 'Ar', 'N2', 'O2', 'CO2', 'CH4', 'NH3', 'H2', 'C3H8', 'SO2', 'Cl2']);

/**
 * Gases that stay gases at the pressures a cylinder or tank question reaches (several atm and up). Propane,
 * ammonia, chlorine and sulfur dioxide liquefy at a few atmospheres at room temperature, so a stem that squeezes
 * them to 10 atm would describe a liquid. Use this pool whenever the pressure can climb.
 */
export const PERMANENT_GASES = gasesOf(['He', 'Ne', 'Ar', 'N2', 'O2', 'H2', 'CH4', 'CO2']);

/**
 * Van der Waals constants (a in L²·atm/mol², b in L/mol) and critical temperatures (°C), the usual general-chemistry
 * table values. `a` tracks the strength of attractions, `b` the size of the molecule.
 */
export const REAL_GASES = [
  { id: 'He', f: 'He', name: 'helium', a: 0.0341, b: 0.0237, tc: -268 },
  { id: 'H2', f: 'H₂', name: 'hydrogen', a: 0.244, b: 0.0266, tc: -240 },
  { id: 'Ne', f: 'Ne', name: 'neon', a: 0.211, b: 0.0171, tc: -229 },
  { id: 'N2', f: 'N₂', name: 'nitrogen', a: 1.39, b: 0.0391, tc: -147 },
  { id: 'O2', f: 'O₂', name: 'oxygen', a: 1.36, b: 0.0318, tc: -118 },
  { id: 'Ar', f: 'Ar', name: 'argon', a: 1.35, b: 0.0322, tc: -122 },
  { id: 'CH4', f: 'CH₄', name: 'methane', a: 2.25, b: 0.0428, tc: -83 },
  { id: 'Kr', f: 'Kr', name: 'krypton', a: 2.32, b: 0.0398, tc: -63 },
  { id: 'CO2', f: 'CO₂', name: 'carbon dioxide', a: 3.59, b: 0.0427, tc: 31 },
  { id: 'Xe', f: 'Xe', name: 'xenon', a: 4.19, b: 0.0510, tc: 17 },
  { id: 'NH3', f: 'NH₃', name: 'ammonia', a: 4.17, b: 0.0371, tc: 132 },
  { id: 'H2O', f: 'H₂O', name: 'water vapor', a: 5.46, b: 0.0305, tc: 374 },
  { id: 'Cl2', f: 'Cl₂', name: 'chlorine', a: 6.49, b: 0.0562, tc: 144 },
];

/** 1 atm in each pressure unit. */
export const ATM_IN = { atm: 1, torr: 760, mmHg: 760, kPa: 101.325, bar: 1.01325, psi: 14.7 };

/** Standard-condition constants used by the book. */
export const STP = { T: 273.15, Patm: 1, molarVolume: 22.4 };
