// ACS guide, Chapter 2 Electronic Structure, pages 25-35: SQ-1..SQ-11, PQ-1..PQ-30.
// Key (p. 35): SQ 1C 2D 3B 4C 5D 6B 7A 8C 9C 10A 11A. PQ 1A 2B 3D 4A 5A 6A 7A 8C 9A 10D 11B 12D 13B 14D 15A
// 16C 17A 18A 19B 20B 21D 22A 23D 24A 25C 26B 27D 28B 29C 30B.
// Constants are the ACS datasheet's: h = 6.626×10⁻³⁴ J·s, c = 2.998×10⁸ m·s⁻¹, R_H = 2.18×10⁻¹⁸ J.
// Figures drawn from the guide: SQ-2 energy-level diagram, PQ-6 early (Bohr) atom, PQ-16 orbital-diagram pairs;
// the transition style also deals diagram questions and the hund style draws its orbital pairs.

import { el, BY_SYM, sci, sf, fx, pickN, shuffled, chg, cap, supDigits } from './common.js';

const H = 6.626e-34, C = 2.998e8, RH = 2.18e-18;

// ------------------------------------------------------------------------------------------------
// Real periodic data (first ionization energy kJ/mol, Pauling electronegativity, covalent radius pm)
const PDATA = {
  H: [1312, 2.20, 37], Li: [520, 0.98, 134], Be: [899, 1.57, 90], B: [801, 2.04, 82], C: [1086, 2.55, 77], N: [1402, 3.04, 75], O: [1314, 3.44, 73], F: [1681, 3.98, 71],
  Ne: [2081, null, 69], Na: [496, 0.93, 154], Mg: [738, 1.31, 130], Al: [578, 1.61, 118], Si: [786, 1.90, 111], P: [1012, 2.19, 106], S: [1000, 2.58, 102], Cl: [1251, 3.16, 99],
  Ar: [1521, null, 97], K: [419, 0.82, 196], Ca: [590, 1.00, 174], Ga: [579, 1.81, 126], Ge: [762, 2.01, 122], As: [947, 2.18, 119], Se: [941, 2.55, 116], Br: [1140, 2.96, 114],
  Kr: [1351, null, 110], Rb: [403, 0.82, 211], Sr: [550, 0.95, 192], In: [558, 1.78, 144], Sn: [709, 1.96, 141], Sb: [834, 2.05, 138], Te: [869, 2.10, 135], I: [1008, 2.66, 133],
  Xe: [1170, null, 130], Cs: [376, 0.79, 225], Ba: [503, 0.89, 198], He: [2372, null, 32],
};
const IE = (s) => PDATA[s][0], EN = (s) => PDATA[s][1], RAD = (s) => PDATA[s][2];
const MAIN = Object.keys(PDATA);
const period = (s) => [2, 10, 18, 36, 54, 86].findIndex((x) => el(s).z <= x) + 1;
const group = (s) => el(s).group;
const name = (s) => el(s).name;

// ------------------------------------------------------------------------------------------------
// Electron configurations

const ORDER = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s', '4d', '5p', '6s', '4f', '5d', '6p'];
const CAP = { s: 2, p: 6, d: 10, f: 14 };
const EXCEPT = { Cr: { '4s': 1, '3d': 5 }, Cu: { '4s': 1, '3d': 10 }, Mo: { '5s': 1, '4d': 5 }, Ag: { '5s': 1, '4d': 10 } };
const NOBLE = [['He', 2], ['Ne', 10], ['Ar', 18], ['Kr', 36], ['Xe', 54]];
/** Ground-state occupancy { '1s': 2, ... } for a neutral atom or an ion (electrons removed highest n first). */
function config(sym, q = 0) {
  const z = el(sym).z;
  const occ = {};
  let left = z;
  for (const o of ORDER) { if (left <= 0) break; const n = Math.min(CAP[o[1]], left); occ[o] = n; left -= n; }
  if (EXCEPT[sym]) Object.assign(occ, EXCEPT[sym]);
  for (let k = 0; k < q; k++) {
    // Remove from the highest n; within it, p before s (d is lower n, so a transition metal loses s first).
    const keys = Object.keys(occ).filter((o) => occ[o] > 0).sort((a, b) => Number(b[0]) - Number(a[0]) || 'fdps'.indexOf(a[1]) - 'fdps'.indexOf(b[1]));
    occ[keys[0]]--;
  }
  for (let k = 0; k < -q; k++) {
    const o = ORDER.find((x) => (occ[x] ?? 0) < CAP[x[1]]);
    occ[o] = (occ[o] ?? 0) + 1;
  }
  for (const o of Object.keys(occ)) if (!occ[o]) delete occ[o];
  return occ;
}
const sup = (n) => supDigits(n);
const fmtOcc = (occ, keys) => keys.filter((o) => occ[o]).map((o) => `${o}${sup(occ[o])}`).join('');
/** Full configuration, in fill order. */
const fullConfig = (occ) => fmtOcc(occ, ORDER);
/** Noble-gas core notation, e.g. [Kr] 5s²4d². */
function coreConfig(occ) {
  const total = Object.values(occ).reduce((a, b) => a + b, 0);
  let core = null;
  for (const [g, n] of NOBLE) {
    const c = config(g);
    if (n <= total && Object.entries(c).every(([o, k]) => occ[o] === k)) core = [g, c];
  }
  if (!core) return fullConfig(occ);
  const rest = ORDER.filter((o) => occ[o] && core[1][o] !== occ[o]);
  return `[${core[0]}] ${fmtOcc(occ, rest)}`.trim() || `[${core[0]}]`;
}
function unpaired(occ) {
  return Object.entries(occ).reduce((u, [o, n]) => { const c = CAP[o[1]]; return u + (n <= c / 2 ? n : c - n); }, 0);
}
/** Valence configuration of a main-group atom: highest-n s and p only. */
function valence(sym) {
  const occ = config(sym);
  const n = period(sym);
  return fmtOcc(occ, [`${n}s`, `${n}p`]);
}

// ------------------------------------------------------------------------------------------------
// Light: Rydberg transitions and E = hν = hc/λ

const styleRydberg = {
  id: 'rydberg', title: 'Wavelength of the light from a hydrogen-atom transition',
  ladder: [
    'You need the Rydberg relationship for hydrogen, ΔE = R_H(1/n_i² − 1/n_f²), and E = hc/λ.',
    'Find ΔE between the two levels first, using the SQUARES of the n values.',
    'The photon carries the size of ΔE (drop the sign).',
    'Rearrange E = hc/λ to λ = hc/E, then convert meters to nanometers (× 10⁹).',
    'Check: transitions down to n = 2 give visible light (400-700 nm); down to n = 1 give ultraviolet; down to n = 3 give infrared.',
  ],
  gen(h, p) {
    const [hi, lo] = p ? [p.hi, p.lo] : h.pick([[3, 2], [4, 2], [5, 2], [6, 2], [2, 1], [3, 1], [4, 1], [4, 3], [5, 3], [6, 3], [5, 4], [7, 2]]);
    const dE = RH * (1 / lo ** 2 - 1 / hi ** 2);
    const lam = (x) => (H * C) / x * 1e9;
    const right = lam(dE);
    const noSq = RH * (1 / lo - 1 / hi);
    const ask = p ? 'wavelength' : h.pick(['wavelength', 'wavelength', 'energy', 'frequency']);
    const word = p ? 'produced by' : h.pick(['produced by', 'emitted in', 'absorbed in']);
    const [a, b] = word === 'absorbed in' ? [lo, hi] : [hi, lo];
    if (ask === 'energy') {
      return {
        stem: `What is the energy of the photon ${word} the electronic transition from n = ${a} to n = ${b} in a hydrogen atom? R_H = 2.18×10⁻¹⁸ J`,
        right: `${sci(dE, 3)} J`, wrong: [`${sci(noSq, 3)} J`, `${sci(RH / lo ** 2, 3)} J`, `${sci(RH * (1 / lo ** 2 + 1 / hi ** 2), 3)} J`, `${sci(RH / hi ** 2, 3)} J`],
        explanation: `ΔE = R_H(1/${lo}² − 1/${hi}²) = 2.18×10⁻¹⁸ J × (${fx(1 / lo ** 2, 4)} − ${fx(1 / hi ** 2, 4)}) = ${sci(dE, 3)} J.\n\nForgetting to square n, or using only one level, are the usual slips.`,
      };
    }
    if (ask === 'frequency') {
      const nu = dE / H;
      return {
        stem: `What is the frequency of the light ${word} the electronic transition between levels ${a} and ${b} of a hydrogen atom?`,
        right: `${sci(nu, 3)} s⁻¹`, wrong: [`${sci(noSq / H, 3)} s⁻¹`, `${sci(dE * H, 3)} s⁻¹`, `${sci(RH / lo ** 2 / H, 3)} s⁻¹`, `${sci(H / dE, 3)} s⁻¹`],
        explanation: `ΔE = R_H(1/${lo}² − 1/${hi}²) = ${sci(dE, 3)} J. Then ν = E/h = ${sci(dE, 3)} ÷ 6.626×10⁻³⁴ = ${sci(nu, 3)} s⁻¹.`,
      };
    }
    return {
      stem: `What is the wavelength of light (in nm) ${word} the electronic transition between levels ${a} and ${b} of a hydrogen atom?`,
      right: `${sf(right, 3)} nm`, wrong: [`${sf(lam(noSq), 3)} nm`, `${sf(lam(RH / lo ** 2), 3)} nm`, `${sf(lam(RH * (1 / lo ** 2 + 1 / hi ** 2)), 3)} nm`, `${sf(right * 3, 3)} nm`, `${sf(lam(RH / hi ** 2), 3)} nm`],
      explanation: `ΔE = R_H(1/${lo}² − 1/${hi}²) = 2.18×10⁻¹⁸ J × (${fx(1 / lo ** 2, 4)} − ${fx(1 / hi ** 2, 4)}) = ${sci(dE, 3)} J.\nλ = hc/E = (6.626×10⁻³⁴ J·s)(2.998×10⁸ m·s⁻¹) ÷ ${sci(dE, 3)} J = ${sci(right * 1e-9, 3)} m = ${sf(right, 3)} nm.\n\nUsing 1/n instead of 1/n², or using only one energy level, gives the wrong ΔE.`,
    };
  },
};

const stylePhoton = {
  id: 'photon', title: 'Photon energy, wavelength and frequency (E = hν = hc/λ)',
  ladder: [
    'You need E = hν, c = λν and so E = hc/λ, with h and c from the data sheet.',
    'Convert the wavelength to meters first (1 nm = 10⁻⁹ m).',
    'Energy and wavelength are INVERSELY related: a longer wavelength means less energy.',
    'Rearrange for the unknown before you put numbers in, and check the units cancel.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['E-from-lambda', 'lambda-from-E', 'E-from-nu', 'nu-from-lambda']);
    if (mode === 'E-from-lambda') {
      const nm = p?.nm ?? h.pick([656, 486, 434, 410, 589, 532, 650, 405, 254, 1064, 780, 121.6, 700, 450]);
      const E = (H * C) / (nm * 1e-9);
      return {
        stem: `What is the energy of a photon with a wavelength (λ) of ${nm} nm?`, right: `${sci(E, 3)} J`,
        wrong: [`${sci((H * C) / nm, 3)} J`, `${sci(H * nm, 3)} J`, `${sci(H * nm * 1e-9, 3)} J`, `${sci(E * 1e9, 3)} J`],
        explanation: `E = hc/λ with λ in meters: ${nm} nm = ${sci(nm * 1e-9, 3)} m.\nE = (6.626×10⁻³⁴ J·s)(2.998×10⁸ m·s⁻¹) ÷ ${sci(nm * 1e-9, 3)} m = ${sci(E, 3)} J.\n\nLeaving λ in nm, or multiplying h by λ, are the traps in the choices.`,
      };
    }
    if (mode === 'lambda-from-E') {
      const E = p ? p.E : Number(sci(h.pick([2.5, 3.03, 3.37, 4.09, 4.58, 5.45, 6.51, 7.86, 9.94]) * 1e-19, 3));
      const lam = (H * C) / E;
      return {
        stem: `What is the wavelength of a photon with an energy of ${sci(E, 3)} J?`, right: `${sf(lam * 1e9, 3)} nm`,
        wrong: [`${sci(lam * 1e-2, 3)} nm`, `${sci(E / H, 3)} nm`, `${sci(E / (H * C) * 1e9, 3)} nm`, `${sf(lam * 1e6, 3)} nm`],
        explanation: `λ = hc/E = (6.626×10⁻³⁴)(2.998×10⁸) ÷ ${sci(E, 3)} = ${sci(lam, 3)} m = ${sf(lam * 1e9, 3)} nm (1 m = 10⁹ nm).`,
      };
    }
    if (mode === 'E-from-nu') {
      const nu = p ? p.nu : Number((h.pick([5.09, 4.57, 6.17, 7.31, 3.85, 1.20, 2.47, 9.15]) * 1e14).toPrecision(4));
      const atom = p ? 'a sodium atom' : h.pick(['a sodium atom', 'a lithium atom', 'a mercury atom', 'a hydrogen atom', 'a neon atom']);
      return {
        stem: `When excited, ${atom} emits a photon of frequency ${sci(nu, 4)} s⁻¹. What is the energy associated with this emission?`, right: `${sci(H * nu, 3)} J`,
        wrong: [`${sci(H / nu, 3)} J`, `${sci((H * nu) / C, 3)} J`, `${sci(H * nu * C, 3)} J`, `${sci(nu / H, 3)} J`],
        explanation: `E = hν = (6.626×10⁻³⁴ J·s)(${sci(nu, 4)} s⁻¹) = ${sci(H * nu, 3)} J. No speed of light is needed when you are given the frequency.`,
      };
    }
    const nm = h.pick([656, 486, 589, 532, 405, 254, 700, 450, 1064]);
    const nu = C / (nm * 1e-9);
    return {
      stem: `What is the frequency of light with a wavelength of ${nm} nm?`, right: `${sci(nu, 3)} s⁻¹`,
      wrong: [`${sci(C / nm, 3)} s⁻¹`, `${sci(nm * 1e-9 / C, 3)} s⁻¹`, `${sci(C * nm * 1e-9, 3)} s⁻¹`, `${sci(nu / 1e9, 3)} s⁻¹`],
      explanation: `ν = c/λ = (2.998×10⁸ m·s⁻¹) ÷ (${nm}×10⁻⁹ m) = ${sci(nu, 3)} s⁻¹.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// Absorption and emission

// The guide's early atom model: a nucleus and three circular orbits (the n = 3 orbit is the frame, labelled beneath).
const BOHR = {
  kind: 'particles', W: 130, H: 130, species: {
    bohr: { parts: [{ r: 40, fill: 'light' }, { r: 14, fill: 'light' }, { r: 1.8, fill: 'dark' }, { dy: 24, r: 0.01, fill: 'light', t: 'n = 1', size: 10 }, { dy: 52, r: 0.01, fill: 'light', t: 'n = 2', size: 10 }] },
  },
  boxes: [{ frame: 'circle', label: 'n = 3', items: [{ sp: 'bohr', n: 1 }], at: [[65, 65]] }],
};
const dEn = (a, b) => (1 / Math.min(a, b) ** 2 - 1 / Math.max(a, b) ** 2);

// SQ-2's frame: three drawn levels E1 < E2 < E3 and four arrows between them; the gaps are read off the drawing.
const DIAGRAM_WANTS = [
  ['the absorption of the shortest wavelength of light', 'up', 'max'], ['the absorption of the longest wavelength of light', 'up', 'min'],
  ['the emission of the shortest wavelength of light', 'down', 'max'], ['the emission of the longest wavelength of light', 'down', 'min'],
  ['the absorption of the highest energy photon', 'up', 'max'], ['the emission of the lowest energy photon', 'down', 'min'],
  ['the emission of the highest frequency light', 'down', 'max'], ['the absorption of the lowest frequency light', 'up', 'min'],
];
const LV = ['', '₁', '₂', '₃'];
function diagramTransition(h) {
  const [want, dir, ext] = h.pick(DIAGRAM_WANTS);
  const y2 = h.pick([0.25, 0.3, 0.35, 0.4, 0.6, 0.65, 0.7, 0.75]);
  const yOf = [0, 1, y2, 0];
  const gap = ([a, b]) => Math.abs(yOf[a] - yOf[b]);
  const all = [[1, 2], [1, 3], [2, 3], [2, 1], [3, 1], [3, 2]];
  for (let t = 0; t < 40; t++) {
    const arrows = pickN(h, all, 4);
    const ok = arrows.filter(([a, b]) => (dir === 'up' ? a < b : a > b));
    if (ok.length < 2) continue;
    const vals = ok.map(gap);
    const target = ext === 'max' ? Math.max(...vals) : Math.min(...vals);
    if (vals.filter((v) => Math.abs(v - target) < 1e-9).length > 1) continue;
    const best = ok[vals.findIndex((v) => Math.abs(v - target) < 1e-9)];
    const f = ([a, b]) => `E${LV[a]} to E${LV[b]}`;
    return {
      stem: `In the energy diagram, transitions between energy levels are denoted by arrows. Which transition corresponds to ${want}?`,
      figure: { kind: 'levels', levels: [{ t: 'E₃', y: 0 }, { t: 'E₂', y: y2 }, { t: 'E₁', y: 1 }], arrows: arrows.map(([a, b]) => ({ from: 3 - a, to: 3 - b })), caption: 'Energy increases upward.' },
      right: f(best), wrong: arrows.filter((x) => x !== best).map(f),
      explanation: `${dir === 'up' ? 'Absorption means the electron moves UP (an upward arrow)' : 'Emission means the electron moves DOWN (a downward arrow)'}, so only ${ok.map(f).join(' and ')} qualify.\nThe photon's energy is the length of the arrow: the ${ext === 'max' ? 'LONGEST' : 'SHORTEST'} qualifying arrow is ${f(best)}. A higher energy means a higher frequency and a SHORTER wavelength; a lower energy means a LONGER wavelength.\n\nThe arrows of the wrong direction are the other kind of transition, whatever their length.`,
    };
  }
  return null;
}
const styleTransition = {
  id: 'transition', title: 'Comparing electron transitions (absorption vs emission, energy, wavelength)',
  ladder: [
    'You need the difference between absorption (electron moves UP, n increases) and emission (electron moves DOWN).',
    'The energy of the photon is the energy gap between the two levels; in hydrogen the gaps shrink as n gets larger.',
    'Higher energy means higher frequency and SHORTER wavelength (E = hν = hc/λ).',
    'First keep only the transitions in the right direction, then compare the size of their gaps.',
    'A drop all the way to n = 1 is a bigger gap than any drop that ends at n = 2 or higher.',
  ],
  gen(h, p) {
    if (!p && h.rng() < 0.3) return diagramTransition(h);
    const kinds = [
      ['the largest emission of energy', 'down', 'max'], ['the highest frequency emission line', 'down', 'max'], ['the longest wavelength emission line', 'down', 'min'],
      ['the absorption of the shortest wavelength of light', 'up', 'max'], ['the absorption of the lowest energy photon', 'up', 'min'], ['the smallest emission of energy', 'down', 'min'],
    ];
    const [want, dir, ext] = p ? kinds.find((k) => k[0] === p.want) : h.pick(kinds);
    for (let t = 0; t < 40; t++) {
      const pairs = p ? p.pairs : Array.from({ length: 4 }, () => { const a = h.int(1, 6), b = h.int(1, 6); return a === b ? null : [a, b]; }).filter(Boolean);
      if (pairs.length < 4) continue;
      if (new Set(pairs.map((x) => x.join())).size < 4) continue;
      const ok = pairs.filter(([a, b]) => (dir === 'down' ? a > b : a < b));
      if (ok.length < (p ? 1 : 2)) continue;
      const vals = ok.map((x) => dEn(...x));
      const target = ext === 'max' ? Math.max(...vals) : Math.min(...vals);
      if (vals.filter((v) => Math.abs(v - target) < 1e-9).length > 1) continue;
      // The best one in the wrong direction must not beat it, or the trap is too weak; keep it as is.
      const best = ok[vals.findIndex((v) => Math.abs(v - target) < 1e-9)];
      const f = ([a, b]) => `n = ${a} to n = ${b}`;
      return {
        stem: `Which electronic transition in a hydrogen atom is associated with ${want}?`,
        right: f(best), wrong: pairs.filter((x) => x !== best).map(f),
        explanation: `${dir === 'down' ? 'Emission means the electron drops to a LOWER level' : 'Absorption means the electron rises to a HIGHER level'}, so only ${ok.map(f).join(', ')} qualify.\nThe gap is proportional to 1/n_low² − 1/n_high²: ${ok.map((x) => `${f(x)}: ${fx(dEn(...x), 3)}`).join('; ')}.\n${cap(want.replace(/^the /, ''))} needs the ${ext === 'max' ? 'LARGEST' : 'SMALLEST'} gap: ${f(best)}.`,
      };
    }
    return null;
  },
};

// ------------------------------------------------------------------------------------------------
// Quantum numbers and orbitals

const L = ['s', 'p', 'd', 'f'];
const qset = (n, l, ml, ms) => `n = ${n}, ℓ = ${l}, mℓ = ${ml}, ms = ${ms > 0 ? '+½' : '−½'}`;
const styleQuantum = {
  id: 'quantum-numbers', title: 'Allowed sets of quantum numbers',
  ladder: [
    'You need the rules for the four quantum numbers.',
    'n is a positive whole number; ℓ runs from 0 up to n − 1.',
    'mℓ runs from −ℓ to +ℓ in whole numbers; ms is only +½ or −½.',
    'Check every number in each set against the one before it: ℓ against n, then mℓ against ℓ.',
  ],
  gen(h, p) {
    const not = p ? p.not : h.rng() < 0.6;
    const good = () => { const n = h.int(1, 5); const l = h.int(0, Math.min(3, n - 1)); return [n, l, h.int(-l, l), h.pick([1, -1])]; };
    const bad = () => h.pick([
      () => { const n = h.int(1, 4); return [n, n, 0, 1]; },
      () => { const n = h.int(2, 5); const l = h.int(0, Math.min(2, n - 1)); return [n, l, l + 1, -1]; },
      () => { const n = h.int(2, 5); return [n, 0, h.pick([-1, 1]), 1]; },
      () => { const n = h.int(2, 4); return [n, -1, 0, -1]; },
      () => { const n = h.int(1, 3); return [n, n + 1, 1, 1]; },
    ])();
    const ok = (s) => s[0] >= 1 && s[1] >= 0 && s[1] <= s[0] - 1 && Math.abs(s[2]) <= s[1];
    let rows;
    for (let t = 0; t < 30; t++) {
      rows = not ? [bad(), good(), good(), good()] : [good(), bad(), bad(), bad()];
      if (new Set(rows.map((r) => r.join())).size === 4 && ok(rows[0]) !== not && rows.slice(1).every((r) => ok(r) === not)) break;
    }
    const why = (s) => (s[1] > s[0] - 1 ? `ℓ = ${s[1]} is not allowed when n = ${s[0]} (ℓ must be 0 to ${s[0] - 1})` : s[1] < 0 ? 'ℓ cannot be negative' : `mℓ = ${s[2]} is not allowed when ℓ = ${s[1]} (mℓ runs from −${s[1]} to +${s[1]})`);
    const target = rows[0];
    return {
      stem: not ? 'Which set is NOT an allowed set of quantum numbers?' : 'Which set of quantum numbers is allowed?',
      right: qset(...target), wrong: rows.slice(1).map((r) => qset(...r)),
      explanation: not
        ? `${qset(...target)}: ${why(target)}. Every other set obeys ℓ ≤ n − 1 and −ℓ ≤ mℓ ≤ +ℓ.`
        : `${qset(...target)} obeys every rule (ℓ ≤ n − 1, −ℓ ≤ mℓ ≤ +ℓ).\n${rows.slice(1).map((r) => `${qset(...r)}: ${why(r)}.`).join('\n')}`,
    };
  },
};

const styleConsistentN = {
  id: 'consistent-n', title: 'Which set of quantum numbers fits a given n (or describes an orbital)',
  ladder: [
    'You need the rules: ℓ = 0 to n − 1, mℓ = −ℓ to +ℓ, ms = ±½, and the letters s, p, d, f for ℓ = 0, 1, 2, 3.',
    'Fix n first; any ℓ equal to n or more is impossible.',
    'For each ℓ, the allowed mℓ values stop at ±ℓ.',
    'ms can only be +½ or −½, never 1 or 0.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['fit-n', 'label', 'label', 'max-e']);
    if (mode === 'label') {
      const n = p?.n ?? h.int(2, 5), l = p?.l ?? h.int(1, Math.min(3, n - 1));
      const ml = h.int(-l, l);
      return {
        stem: `Which type of electron is described by the quantum numbers n = ${n}, ℓ = ${l}, mℓ = ${ml}, and ms = +½?`,
        right: `${n}${L[l]}`, wrong: [`${n - 1}${L[l]}`, `${n}${L[l - 1]}`, `${n}${L[l + 1] ?? 'g'}`, `${l}${L[n - 1] ?? 'f'}`, `${n + 1}${L[l]}`].filter((x) => !/g$/.test(x)),
        explanation: `n gives the energy level (${n}) and ℓ gives the subshell letter: ℓ = 0 s, 1 p, 2 d, 3 f. So n = ${n}, ℓ = ${l} is a ${n}${L[l]} electron.`,
      };
    }
    if (mode === 'max-e') {
      const what = h.pick([['an orbital labeled d_xy', 2], ['an orbital labeled p_z', 2], ['a 3d subshell', 10], ['a 4p subshell', 6], ['the n = 2 energy level', 8], ['the n = 3 energy level', 18], ['a 4f subshell', 14], ['a single 5s orbital', 2]]);
      const all = ['1', '2', '3', '4', '6', '8', '10', '14', '18', '32'];
      return {
        stem: `What is the maximum number of electrons that can occupy ${what[0]}?`, right: String(what[1]), wrong: pickN(h, all.filter((x) => x !== String(what[1])), 4),
        explanation: `Every orbital holds at most 2 electrons (opposite spins). A subshell has 1 (s), 3 (p), 5 (d) or 7 (f) orbitals; energy level n holds 2n² electrons. So ${what[0]} holds ${what[1]}.`,
      };
    }
    const n = p?.n ?? h.int(2, 5);
    for (let t = 0; t < 30; t++) {
      const l = h.int(0, Math.min(3, n - 1)), ml = h.int(-l, l);
      const right = [n, l, ml, h.pick([0.5, -0.5])];
      const f = ([a, b, c, d]) => `ℓ = ${b}, mℓ = ${c > 0 ? '+' : ''}${c}, ms = ${d === 1 ? '+1' : d > 0 ? '+½' : '−½'}`;
      const wrong = [[n, n, h.int(-1, 1), 0.5], [n, Math.min(n - 1, 2), Math.min(n - 1, 2) + 1, -0.5], [n, Math.min(3, n - 1), -Math.min(3, n - 1), 1], [n, 0, 1, 0.5]];
      if (wrong.some((w) => f(w) === f(right))) continue;
      return {
        stem: `Which set of quantum numbers is correct and consistent with n = ${n}?`, right: f(right), wrong: wrong.map(f),
        explanation: `For n = ${n}: ℓ can be 0 to ${n - 1}; mℓ runs from −ℓ to +ℓ; ms is +½ or −½. Only ${f(right)} obeys all three.`,
      };
    }
    return null;
  },
};

// ------------------------------------------------------------------------------------------------
// Configurations of atoms and ions

const CONFIG_ATOMS = ['Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'K', 'Ca', 'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Rb', 'Sr', 'Y', 'Zr', 'Nb', 'In', 'Sn', 'Sb', 'Te', 'I', 'Ba'];
const MAINP = ['B', 'C', 'N', 'O', 'F', 'Al', 'Si', 'P', 'S', 'Cl', 'Ga', 'Ge', 'As', 'Se', 'Br', 'In', 'Sn', 'Sb', 'Te', 'I', 'Na', 'Mg', 'K', 'Ca', 'Rb', 'Sr', 'Ba'];
const styleValence = {
  id: 'valence-config', title: 'Valence electron configuration from the periodic table',
  ladder: [
    'You need to read electron configurations from the periodic table (s-block, p-block, d-block) and the definition of valence electrons.',
    'Valence electrons are the ones in the HIGHEST energy level n, which is the period number for a main-group element.',
    'Count across the period: the group tells you how many s and p electrons are in that level.',
    'Filled d subshells are not valence electrons for a main-group element.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['element', 'element', 'period-group', 'which-species', 'possible']);
    if (mode === 'element' || mode === 'period-group') {
      const s = p?.s ?? h.pick(MAINP);
      const n = period(s), g = group(s);
      const pe = g >= 13 ? g - 12 : 0;
      const right = valence(s);
      const occ = config(s);
      const d = occ[`${n - 1}d`];
      const wrong = [
        pe ? `${n}p${sup(pe)}` : `${n}s${sup(g)}${n}p${sup(1)}`,
        d ? `${n}s${sup(2)}${n - 1}d${sup(10)}${n}p${sup(pe)}` : `${n - 1}s${sup(2)}${n - 1}p${sup(Math.max(pe, 1))}`,
        d ? `${n - 1}d${sup(10)}${n}p${sup(pe)}` : `${n}s${sup(1)}${n}p${sup(pe + 1)}`,
        `${n - 1}s${sup(2)}${n - 1}p${sup(pe ? pe : 1)}`, `${n}s${sup(2)}${n}p${sup(Math.min(6, pe + 2))}`,
      ].filter((w) => w !== right);
      if (mode === 'period-group') {
        const gA = g >= 13 ? `${g - 10}A` : `${g}A`;
        return { stem: `What is the valence electron configuration for the element in Period ${n}, Group ${h.rng() < 0.5 ? gA : g}?`, right, wrong, explanation: `Period ${n} means the valence electrons are in n = ${n}. Group ${g} (${gA}) has ${g >= 13 ? g - 10 : g} valence electrons: ${right}.` };
      }
      return { stem: `What is the electron configuration of the valence electrons for a ground-state ${s} atom?`, right, wrong, explanation: `${s} (Z = ${el(s).z}) is in period ${n}, group ${g}. Its full configuration is ${coreConfig(occ)}.\nValence electrons are those with the highest n = ${n}: ${right}.${d ? ` The filled ${n - 1}d¹⁰ is a lower level and does not count.` : ''}` };
    }
    if (mode === 'which-species') {
      const s = p?.s ?? h.pick(['Zn', 'Ni', 'Fe', 'Cu', 'Co', 'Ca', 'K', 'Ga', 'Ti', 'Cr', 'Mn']);
      const q = p?.q ?? h.pick([2, 3, 1].filter((x) => !(s === 'K' && x > 1)));
      const occ = config(s, q);
      const right = `${s}${chg(q)}`;
      const total = Object.values(occ).reduce((a, b) => a + b, 0);
      const sameE = ['Zn', 'Ni', 'Fe', 'Cu', 'Co', 'Ga', 'Ge', 'Cr', 'Mn', 'Ti', 'V', 'Ca', 'K', 'Sc', 'Ar'].map((x) => [x, el(x).z - total]).filter(([x, qq]) => x !== s && qq >= 0 && qq <= 3);
      const wrong = [s, `${s}${chg(q + 1)}`, ...sameE.map(([x, qq]) => `${x}${chg(qq)}`), `${s}${chg(q - 1)}`].filter((w) => w !== right);
      return {
        stem: `Which species has this ground-state electron arrangement?\n${fullConfig(occ)}`, right, wrong,
        explanation: `The arrangement holds ${total} electrons. ${s} has ${el(s).z}; removing ${q} gives ${total}, and a transition-metal ion loses its 4s electrons FIRST, so ${right} has no 4s electrons left${occ['3d'] ? ` and keeps 3d${sup(occ['3d'])}` : ''}.\nAn atom with ${total} electrons would still have its 4s electrons.`,
      };
    }
    const per = p?.per ?? h.pick([2, 3]);
    const pool = per === 2 ? ['Li', 'Be', 'B', 'C', 'N', 'O', 'F'] : ['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl'];
    const s = h.pick(pool);
    const right = fullConfig(config(s));
    const wrong = per === 2
      ? ['1s²2s¹2p¹'.replace('2s¹2p¹', '2s¹2p¹'), `1s²2s²2d¹`, `1s²2p${sup(h.int(1, 5))}`, `1s²2s²3s¹`, `1s¹2s²2p${sup(2)}`]
      : [`1s²2s²2p⁶3s²3d¹`, `1s²2s²2p⁶3p${sup(h.int(1, 4))}`, `1s²2s²2p⁵3s²`, `1s²2s²2p⁶4s¹`];
    return {
      stem: `Which ground state electron configuration is possible for an atom in the ${per === 2 ? 'second' : 'third'} period?`, right, wrong: wrong.filter((w) => w !== right),
      explanation: `${right} is ${s}: lower orbitals fill completely before the next one starts (1s, 2s, 2p, 3s, 3p). There is no 2d or 3d in the ${per === 2 ? 'second' : 'third'} period's valence level, and a ground state never skips an unfilled lower orbital.`,
    };
  },
};

const styleIonConfig = {
  id: 'ion-config', title: 'Ground-state configurations of ions and transition metals; impossible configurations',
  ladder: [
    'You need to write configurations from the periodic table, and the rule for forming cations.',
    'Write the NEUTRAL atom first, using the noble-gas core before it.',
    'A cation loses electrons from the highest n first: for a transition metal the ns electrons go before any (n − 1)d electrons.',
    'An anion adds electrons to the next open orbital.',
    'Impossible configurations use subshells that do not exist (2d, 1p, 3f) or put more electrons in a subshell than it holds.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? (p ? 'ion' : h.pick(['ion', 'ion', 'atom', 'impossible']));
    if (mode === 'impossible') {
      const bad = h.pick(['1s²2s²2p⁶2d²', '1s²2s²1p⁶', '1s²2s²2p⁶3s²3p⁶3f²', '1s³2s²2p¹', '1s²2s²2p⁷3s²', '1s²2s²2p⁶3s²3d¹¹']);
      const good = pickN(h, ['1s²2s²2p⁶3s²3p⁶4s²4d⁵'.replace('4d', '3d'), '1s²2s²2p⁶3s²3p⁶', '1s²2s²2p⁵3s¹', '1s²2s²2p⁶3s¹', '1s²2s¹2p¹', '1s²2s²2p⁶3s²3p⁴4s¹'], 3);
      return { stem: 'Which electron configuration is impossible?', right: bad, wrong: good, explanation: `${bad} is impossible: ${/2d|1p|3f/.test(bad) ? 'that subshell does not exist (n = 1 has only s; n = 2 has s and p; n = 3 has s, p and d)' : 'a subshell holds at most 2 (s), 6 (p) or 10 (d) electrons'}.\nThe others are possible, although some are excited states (an electron promoted early).` };
    }
    if (mode === 'atom') {
      const s = p?.s ?? h.pick(['Mn', 'Fe', 'Co', 'Ni', 'V', 'Ti', 'Sc', 'Zn', 'Cr', 'Cu']);
      const occ = config(s);
      const d = occ['3d'];
      const right = `1s²2s²2p⁶3s²3p⁶3d${sup(d)}4s${sup(occ['4s'])}`;
      const wrong = [`1s²2s²2p⁶3s²3p⁶4s²4d${sup(d)}`, `1s²2s²2p⁶3s²3p⁶3d${sup(d + 2)}`, `1s²2s²2p⁶3s²3p⁶4s²4p${sup(Math.min(6, d))}`, s === 'Cr' || s === 'Cu' ? `1s²2s²2p⁶3s²3p⁶3d${sup(d - 1)}4s²` : `1s²2s²2p⁶3s²3p⁶3d${sup(d + 1)}4s¹`];
      return { stem: `What is the ground-state electron configuration of the ${name(s)} atom, ${s}?`, right, wrong, explanation: `${s} has ${el(s).z} electrons: [Ar] 4s${sup(occ['4s'])}3d${sup(d)}, which written in order of n is ${right}.${s === 'Cr' || s === 'Cu' ? ` ${s} is one of the exceptions: a half-filled or filled d subshell is more stable, so one 4s electron moves into 3d.` : ''}\n\nThe fourth-period d electrons are 3d, not 4d, and 4p fills only after 3d is full.` };
    }
    const pool = [['Zr', 2], ['Ti', 2], ['Fe', 2], ['Fe', 3], ['Co', 2], ['Co', 3], ['Ni', 2], ['Cu', 1], ['Cu', 2], ['Mn', 2], ['Cr', 3], ['V', 3], ['Zn', 2], ['Sc', 3], ['Y', 3], ['Nb', 3], ['Sn', 2], ['Sn', 4], ['Ga', 3], ['Ag', 1]];
    const [s, q] = p ? [p.s, p.q] : h.pick(pool);
    const occ = config(s, q), atom = config(s);
    const right = coreConfig(occ);
    // Wrong: removing d electrons instead of s; the neutral atom; removing too few.
    const dKey = Object.keys(atom).filter((o) => o[1] === 'd').pop();
    const sKey = Object.keys(atom).filter((o) => o[1] === 's').pop();
    const wrongOcc = [];
    if (dKey && atom[dKey] >= q) wrongOcc.push({ ...atom, [dKey]: atom[dKey] - q });
    wrongOcc.push(atom);
    if (dKey) wrongOcc.push({ ...atom, [sKey]: 0, [dKey]: atom[dKey] + atom[sKey] - q });
    if (dKey && atom[dKey] + 2 <= 10) wrongOcc.push({ ...atom, [dKey]: atom[dKey] + 2 });
    wrongOcc.push(config(s, q - 1));
    if (dKey) { const d2 = atom[dKey] + atom[sKey] - 2 - q; if (d2 >= 0 && d2 <= 10) wrongOcc.push({ ...atom, [sKey]: 2, [dKey]: d2 }); }
    wrongOcc.push(config(s, q + 1));
    return {
      stem: `What is the ground state electron configuration for the ${s}${chg(q)} ion?`, right, wrong: wrongOcc.map(coreConfig).filter((w) => w !== right),
      explanation: `Neutral ${s} (${el(s).z} electrons): ${coreConfig(atom)}.\n${s}${chg(q)} has ${q} fewer electrons, taken from the highest n first${dKey ? ` (the ${sKey} electrons go before any ${dKey})` : ''}: ${right}.\n\nRemoving d electrons first, or leaving the configuration of the neutral atom, are the usual mistakes.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// Paramagnetism and orbital diagrams

// Two three-box p diagrams, one above the other: each box a line with its arrows above it, as the guide draws them.
function orbitalPair(top, bottom) {
  const atoms = [], bonds = [], notes = [];
  [top, bottom].forEach((cells, r) => cells.forEach((c, k) => {
    const y = r * 2.4, x0 = k * 2.1;
    atoms.push({ x: x0, y }, { x: x0 + 1.8, y });
    bonds.push([atoms.length - 2, atoms.length - 1, 1]);
    if (c) notes.push({ x: x0 + 0.9, y: y - 0.75, t: c, size: 17 });
  }));
  return { kind: 'mol', scale: 20, atoms, bonds, notes, alt: 'two orbital diagrams' };
}

const PARA = ['Fe', 'Co', 'Ni', 'Cu', 'Zn', 'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Ca', 'Mg', 'Na', 'K', 'O', 'N', 'C', 'F', 'Ne', 'Ar', 'Al', 'P', 'S', 'Cl'];
const PARA_IONS = [['Fe', 3], ['Fe', 2], ['Sc', 3], ['Zn', 2], ['Cu', 1], ['Cu', 2], ['Ti', 4], ['Ti', 3], ['Co', 3], ['Co', 2], ['Ni', 2], ['Mn', 2], ['Cr', 3], ['V', 3], ['Ca', 2], ['Mg', 2], ['K', 1], ['Na', 1], ['Al', 3], ['O', -2], ['N', -3], ['Cl', -1]];
const styleParamagnetic = {
  id: 'paramagnetic', title: 'Unpaired electrons and paramagnetism',
  ladder: [
    'You need orbital diagrams, Hund\'s rule, and the definition of paramagnetic (at least one unpaired electron).',
    'Write each configuration first; for a transition-metal ion, remove the ns electrons before any d electrons.',
    'Fill each orbital of a subshell singly before pairing (Hund\'s rule): p has 3 orbitals, d has 5.',
    'Only partly filled subshells can have unpaired electrons; filled subshells (s², p⁶, d¹⁰) and empty ones have none.',
    'Draw the partly filled subshell as a row of boxes, put arrows in, and count the boxes that hold a single arrow.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['which', 'count', 'count', 'set']);
    const sp = ([s, q]) => `${s}${chg(q)}`;
    const u = ([s, q]) => unpaired(config(s, q));
    const all = [...PARA_IONS, ...PARA.map((s) => [s, 0])];
    if (mode === 'count') {
      const x = p?.x ?? h.pick(all.filter((y) => y[0] !== 'Ne'));
      const n = u(x);
      const W = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];
      return {
        stem: `How many unpaired electrons are there in ${x[1] ? `the ${sp(x)} ion` : `a ground-state ${name(x[0])} atom`}?`,
        right: W[n], wrong: W.filter((w, i) => i !== n && Math.abs(i - n) <= 3),
        explanation: `${sp(x)}: ${coreConfig(config(...x))}. Spread the electrons of the partly filled subshell one per orbital before pairing: ${n} unpaired.${x[1] > 0 && el(x[0]).kind === 'transition metal' ? ' The 4s electrons were removed first.' : ''}`,
      };
    }
    if (mode === 'set') {
      const picks = pickN(h, all, 3);
      const paras = picks.filter((x) => u(x) > 0);
      const lab = (xs) => (xs.length === 0 ? 'none of them' : xs.length === 3 ? 'all three' : xs.length === 1 ? `${sp(xs[0])} only` : `${sp(xs[0])} and ${sp(xs[1])} only`);
      const right = lab(paras);
      const opts = new Set([right]);
      for (const sub of [[picks[0]], [picks[1]], [picks[2]], [picks[0], picks[1]], [picks[0], picks[2]], [picks[1], picks[2]], picks, []]) opts.add(lab(sub));
      return {
        stem: `Which of these species (is/are) paramagnetic?\n${picks.map(sp).join('     ')}`, right, wrong: [...opts].filter((o) => o !== right),
        explanation: `${picks.map((x) => `${sp(x)}: ${coreConfig(config(...x))}, ${u(x)} unpaired`).join('\n')}\nParamagnetic means at least one unpaired electron: ${right}.`,
      };
    }
    for (let t = 0; t < 40; t++) {
      const picks = pickN(h, all, 4);
      const paras = picks.filter((x) => u(x) > 0);
      const dias = picks.filter((x) => u(x) === 0);
      const wantPara = h.rng() < 0.65;
      if (wantPara ? paras.length !== 1 : dias.length !== 1) continue;
      const r = wantPara ? paras[0] : dias[0];
      return {
        stem: `Which atom or ion is ${wantPara ? 'paramagnetic' : 'diamagnetic'} in the ground state?`, right: sp(r), wrong: picks.filter((x) => x !== r).map(sp),
        explanation: `${picks.map((x) => `${sp(x)}: ${coreConfig(config(...x))} (${u(x)} unpaired)`).join('\n')}\n${wantPara ? 'Paramagnetic = at least one unpaired electron' : 'Diamagnetic = every electron paired'}: only ${sp(r)}.`,
      };
    }
    return null;
  },
};

const styleHund = {
  id: 'hund', title: 'Equivalent orbital diagrams (Hund\'s rule)',
  space: 6, // one question per p-block atom with 2, 3 or 4 p electrons (C, Si, N, P, O, S)
  ladder: [
    'You need Hund\'s rule: electrons in a subshell occupy separate orbitals with parallel spins before any pairing.',
    'Two diagrams are equivalent if they have the same number of unpaired electrons with parallel spins; which box you start in does not matter.',
    'All spins up or all spins down describe the same ground state.',
    'A paired box, or two unpaired electrons with opposite spins, is not the ground state.',
  ],
  gen(h) {
    const [at, n] = h.pick([['carbon', 2], ['silicon', 2], ['nitrogen', 3], ['phosphorus', 3], ['oxygen', 4], ['sulfur', 4]]);
    const box = (arr) => `[${arr.map((b) => b || '  ').join('][')}]`;
    const ground = (dir) => (n <= 3 ? Array.from({ length: 3 }, (_, i) => (i < n ? dir : '')) : ['↑↓', dir, dir]);
    const aA = ground('↑'), aB = n <= 3 ? ground('↓') : ['↓↑', '↓', '↓'];
    const aPaired = n <= 3 ? ['↑↓', n === 3 ? '↑' : '', ''] : ['↑↓', '↑↓', ''];
    const aOpposite = n <= 3 ? ['↑', '↓', n === 3 ? '↑' : ''] : ['↑↓', '↑', '↓'];
    const aLopsided = n <= 3 ? ['', '↑', n >= 2 ? '↑' : ''] : ['↑↓', '', '↑↓'];
    const rightA = box(aA), rightB = box(aB), paired = box(aPaired), opposite = box(aOpposite), lopsided = box(aLopsided);
    const slate = [[aA, aB], [aPaired, aA], [aOpposite, aA], [aB, aPaired], [aLopsided, aPaired]];
    return {
      stem: `Which pair of orbital diagrams are equivalent for the ground state p valence electrons of ${at}?`,
      choiceFigs: Object.fromEntries(slate.map(([x, y]) => [`${box(x)} and ${box(y)}`, orbitalPair(x, y)])),
      right: `${rightA} and ${rightB}`, wrong: [`${paired} and ${rightA}`, `${opposite} and ${rightA}`, `${rightB} and ${paired}`, `${lopsided} and ${paired}`].filter((w) => w !== `${rightA} and ${rightB}`),
      explanation: `${cap(at)} has ${n} p valence electrons. Hund's rule: one electron per orbital with parallel spins before pairing${n > 3 ? ' (the fourth electron must pair)' : ''}. All-up and all-down are the same arrangement, so ${rightA} and ${rightB} are equivalent ground states.\n\nPairing early or giving the single electrons opposite spins raises the energy.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// Periodic trends

const dominates = (a, b, bigger) => (bigger ? period(a) >= period(b) && group(a) <= group(b) : period(a) <= period(b) && group(a) >= group(b)) && a !== b;
const TREND_EL = MAIN.filter((s) => !['H', 'He', 'Ne', 'Ar', 'Kr', 'Xe'].includes(s));
function trendPick(h, bigger) {
  for (let t = 0; t < 60; t++) {
    const a = h.pick(TREND_EL);
    const others = TREND_EL.filter((b) => dominates(a, b, bigger) && Math.abs(period(a) - period(b)) <= 2);
    if (others.length < 3) continue;
    return [a, pickN(h, others, 3)];
  }
  return null;
}
const styleRadius = {
  id: 'atomic-radius', title: 'Atomic radius trend',
  ladder: [
    'You need the periodic trend for atomic radius and the reason for it (effective nuclear charge and energy levels).',
    'Down a group, atoms get LARGER: each period adds an energy level.',
    'Across a period (left to right), atoms get SMALLER: Z_eff increases and pulls the same level in tighter.',
    'So the largest atom is the one furthest down and to the left; the smallest is furthest up and to the right.',
  ],
  gen(h, p) {
    const bigger = p ? p.bigger : h.rng() < 0.5;
    if (p?.list) {
      const best = p.right;
      return { stem: `Which ${p.atoms ? 'of these atoms will be' : 'atom has'} the ${bigger ? 'largest atomic radius' : 'smallest'}?`, right: best, wrong: p.list.filter((x) => x !== best), explanation: `${best} is the furthest ${bigger ? 'down and to the left' : 'up and to the right'} of the choices.` };
    }
    const r = trendPick(h, bigger);
    if (!r) return null;
    const [a, others] = r;
    const fmt = h.rng() < 0.5 ? (s) => s : (s) => name(s);
    return {
      stem: `Which ${h.rng() < 0.5 ? 'element' : 'atom'} has the ${bigger ? 'largest' : 'smallest'} atomic radius?`,
      right: fmt(a), wrong: others.map(fmt),
      explanation: `${[a, ...others].map((s) => `${s}: period ${period(s)}, group ${group(s)}`).join('; ')}.\nRadius grows DOWN a group and shrinks ACROSS a period, so the ${bigger ? 'largest' : 'smallest'} atom is ${name(a)}: it is ${bigger ? 'at least as far down and as far left' : 'at least as far up and as far right'} as every other choice.`,
    };
  },
};

const styleZeff = {
  id: 'zeff', title: 'Effective nuclear charge and why the trends happen',
  ladder: [
    'You need the definition of effective nuclear charge: Z_eff ≈ Z − (number of core, inner-shell electrons).',
    'Across a period the number of protons rises while the core stays the same, so Z_eff on the valence electrons rises.',
    'Down a group Z_eff on the valence electrons stays roughly the same, but the electrons are in a higher, larger level.',
    'A larger Z_eff pulls electrons closer: smaller radius, higher ionization energy.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['zeff', 'zeff', 'zeff', 'estimate', 'statement', 'why']);
    const ROWS = { 2: ['Li', 'Be', 'B', 'C', 'N', 'O', 'F'], 3: ['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl'], 4: ['K', 'Ca', 'Ga', 'Ge', 'As', 'Se', 'Br'], 5: ['Rb', 'Sr', 'In', 'Sn', 'Sb', 'Te', 'I'] };
    const CORE = { 2: '1s²', 3: '[Ne]', 4: '[Ar] 3d¹⁰', 5: '[Kr] 4d¹⁰' };
    if (mode === 'zeff') {
      const per = h.pick([2, 3, 4, 5]);
      const sub = h.pick(['p', 's', 'valence']);
      const pool = sub === 'p' ? ROWS[per].slice(2) : ROWS[per];
      const opts = pickN(h, pool, 4);
      const most = h.rng() < 0.7;
      const best = opts.reduce((a, b) => ((el(b).z > el(a).z) === most ? b : a));
      const what = sub === 'valence' ? 'a valence electron' : `a ${per}${sub} electron`;
      return {
        stem: `In which atom does ${what} experience the ${most ? 'greatest' : 'smallest'} effective nuclear charge, Z_eff?`,
        right: best, wrong: opts.filter((x) => x !== best),
        explanation: `All of these are in period ${per}, so their ${per}s and ${per}p electrons are shielded by the same core (${CORE[per]}). Each step to the right adds a proton but no core electron, so Z_eff ${most ? 'is greatest for the element furthest right' : 'is smallest for the element furthest left'}: ${best}.`,
      };
    }
    if (mode === 'estimate') {
      const per = h.pick([2, 3]);
      const s = h.pick(ROWS[per].slice(2));
      const z = el(s).z, core = per === 2 ? 2 : 10;
      return {
        stem: `Using Z_eff ≈ Z − (number of core electrons), what is the approximate effective nuclear charge felt by a valence electron of ${name(s)}?`,
        right: `+${z - core}`, wrong: [`+${z}`, `+${core}`, `+${z - core + 1}`, `+${z - core + 2}`, `+${z + core}`, `+${z - 2}`, `+${Math.max(1, z - core - 1)}`].filter((x) => x !== `+${z - core}`),
        explanation: `${cap(name(s))}: Z = ${z}, core = ${per === 2 ? '1s² (2 electrons)' : '1s²2s²2p⁶ (10 electrons)'}. Z_eff ≈ ${z} − ${core} = +${z - core}, which is also its number of valence electrons for a main-group atom.`,
      };
    }
    if (mode === 'statement') {
      const right = h.pick(['generally increases progressively from top to bottom in a group in the periodic table.', 'generally decreases from left to right across a period.', 'decreases when the atom loses electrons to form a cation.']);
      return {
        stem: 'The size of metal atoms', right,
        wrong: ['generally increases progressively from left to right in a period.', 'are smaller than those of the corresponding ions.', 'do not change upon losing electrons.', 'generally decreases from top to bottom in a group.'],
        explanation: 'Atoms grow down a group (more energy levels) and shrink across a period (higher Z_eff). A metal atom is LARGER than its cation, because losing electrons lets the nucleus pull the rest in.',
      };
    }
    const series = h.pick([[['Na', 1], ['Mg', 2], ['Al', 3]], [['N', -3], ['O', -2], ['F', -1]], [['K', 1], ['Ca', 2], ['Sc', 3]], [['S', -2], ['Cl', -1], ['K', 1]]]);
    return {
      stem: `The radii of the ions in the series ${series.map(([s, q]) => `${s}${chg(q)}`).join(', ')} decrease because`,
      right: 'the effective nuclear charge is increasing.',
      wrong: ['the elements are in the same period.', `the atomic radius of ${series[0][0]} decreases from ${series[0][0]} to ${series[2][0]}.`, `the first ionization energies increase from ${series[0][0]} to ${series[2][0]}.`, 'the number of electrons is decreasing.'],
      explanation: `These ions are isoelectronic (same number of electrons). The only difference is the nuclear charge: ${series.map(([s]) => `${s} ${el(s).z}`).join(', ')} protons. More protons pulling the same electrons = higher effective nuclear charge = smaller ion.\n\nThe other statements may be true facts, but they do not explain the trend.`,
    };
  },
};

const IONS_R = [['Li', 1, 76], ['Na', 1, 102], ['K', 1, 138], ['Rb', 1, 152], ['Be', 2, 45], ['Mg', 2, 72], ['Ca', 2, 100], ['Sr', 2, 118], ['Ba', 2, 135], ['Al', 3, 54], ['Ga', 3, 62],
  ['F', -1, 133], ['Cl', -1, 181], ['Br', -1, 196], ['I', -1, 220], ['O', -2, 140], ['S', -2, 184], ['Se', -2, 198], ['N', -3, 146], ['Cu', 2, 73], ['Fe', 3, 65], ['Zn', 2, 74]];
const ionStr = ([s, q]) => `${s}${chg(q)}`;
const styleIonSize = {
  id: 'ion-size', title: 'Sizes of ions compared with atoms and with each other',
  ladder: [
    'You need the trends for ionic radius: X⁻ > X > X⁺ for one element, and the usual group and period trends.',
    'A cation is SMALLER than its atom (fewer electrons, same nucleus); an anion is LARGER.',
    'For ions with the same number of electrons (isoelectronic), more protons means a smaller ion.',
    'Down a group, ions of the same charge get larger.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['pair', 'iso-order', 'extreme', 'extreme', 'bromide']);
    if (mode === 'bromide') {
      const [atom, ion, q] = h.pick([['bromine', 'bromide', -1], ['chlorine', 'chloride', -1], ['oxygen', 'oxide', -2], ['sodium', 'sodium', 1], ['magnesium', 'magnesium', 2], ['sulfur', 'sulfide', -2]]);
      const right = q < 0 ? `The ${ion} ion is then larger than the ${atom} atom.` : `The ${ion} ion is then smaller than the ${atom} atom.`;
      return {
        stem: `What happens when a${/^[aeiou]/.test(atom) ? 'n' : ''} ${atom} atom becomes a${/^[aeiou]/.test(ion) ? 'n' : ''} ${ion} ion?`, right,
        wrong: [q < 0 ? 'A positive ion is formed.' : 'A negative ion is formed.', `The ${atom} nucleus acquires a ${q < 0 ? 'negative' : 'positive'} charge.`, `The atomic number of ${atom} is ${q < 0 ? 'decreased' : 'increased'} by ${Math.abs(q) === 1 ? 'one' : 'two'}.`, q < 0 ? `The ${ion} ion is then smaller than the ${atom} atom.` : `The ${ion} ion is then larger than the ${atom} atom.`],
        explanation: `${q < 0 ? `Gaining ${-q} electron${q < -1 ? 's' : ''} makes a negative ion; the extra electron-electron repulsion spreads the cloud out, so the anion is LARGER` : `Losing ${q} electron${q > 1 ? 's' : ''} makes a positive ion; the same nucleus pulls fewer electrons in, so the cation is SMALLER`}.\nThe nucleus and atomic number never change when an ion forms.`,
      };
    }
    if (mode === 'iso-order') {
      const sets = [[['F', -1], ['Mg', 2], ['Na', 1]], [['O', -2], ['F', -1], ['Na', 1]], [['N', -3], ['O', -2], ['Mg', 2]], [['Cl', -1], ['K', 1], ['Ca', 2]], [['S', -2], ['Cl', -1], ['K', 1]], [['Na', 1], ['Mg', 2], ['Al', 3]], [['Br', -1], ['Rb', 1], ['Sr', 2]]];
      const set = p?.set ?? h.pick(sets);
      const sorted = [...set].sort((a, b) => el(a[0]).z - el(b[0]).z);
      const order = (xs) => xs.map(ionStr).join(' > ');
      const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((pp) => pp.map((i) => sorted[i]));
      const right = order(sorted);
      return {
        stem: `The species ${set.map(ionStr).join(', ')} all have the same number of electrons. Which is the predicted order when they are arranged in order of decreasing size (largest first)?`,
        right, wrong: perms.map(order).filter((o) => o !== right),
        explanation: `Same electrons, so size depends only on protons: ${sorted.map(([s]) => `${s} ${el(s).z}`).join(', ')}. More protons pull the electrons in more: ${right}.`,
      };
    }
    if (mode === 'pair') {
      const cands = [
        [['Li', 1], ['Be', 2]], [['Na', 1], ['Mg', 2]], [['K', 1], ['Ca', 2]], [['Na', 1], ['Li', 1]], [['K', 1], ['Na', 1]], [['Cl', -1], ['F', -1]], [['S', -2], ['O', -2]], [['O', -2], ['F', -1]],
      ].map(([a, b]) => `${ionStr(a)} > ${ionStr(b)}`);
      const atomIon = ['Li', 'Na', 'K', 'Mg', 'Ca', 'Al'].map((s) => `${s} > ${s}${chg(s === 'Al' ? 3 : ['Mg', 'Ca'].includes(s) ? 2 : 1)}`).concat(['S²⁻ > S', 'Cl⁻ > Cl', 'O²⁻ > O', 'Br⁻ > Br']);
      const right = h.pick([...cands, ...atomIon]);
      const flip = (x) => x.split(' > ').reverse().join(' > ');
      const wrong = pickN(h, [...cands, ...atomIon].filter((x) => x !== right), 3).map(flip);
      return {
        stem: 'Which pair correctly shows the size difference between the species?', right, wrong,
        explanation: `${right} is correct. Rules: X⁻ > X > X⁺; for ions of one charge, size grows down a group; for the same number of electrons, more protons means smaller.\nThe other choices are each written the wrong way round.`,
      };
    }
    const smallest = p?.smallest ?? h.rng() < 0.5;
    for (let t = 0; t < 40; t++) {
      const picks = pickN(h, IONS_R, 4);
      const rs = picks.map((x) => x[2]);
      const target = smallest ? Math.min(...rs) : Math.max(...rs);
      const sorted = [...rs].sort((a, b) => a - b);
      if ((smallest ? sorted[1] - sorted[0] : sorted[3] - sorted[2]) < 12) continue;
      const best = picks.find((x) => x[2] === target);
      return {
        stem: `Which ion ${smallest ? 'is the smallest' : 'has the largest radius'}?`, right: ionStr(best), wrong: picks.filter((x) => x !== best).map(ionStr),
        explanation: `${picks.map((x) => `${ionStr(x)} ≈ ${x[2]} pm`).join('; ')}.\n${smallest ? 'Small, highly charged cations from early periods are smallest' : 'Large anions from lower periods are largest'}: ${ionStr(best)}.`,
      };
    }
    return null;
  },
};

const styleIonization = {
  id: 'ionization', title: 'Ionization energy, electronegativity and electron affinity',
  ladder: [
    'You need the definitions of first ionization energy, electronegativity and electron affinity, and their periodic trends.',
    'Ionization energy and electronegativity both INCREASE up a group and to the right across a period (small atoms hold electrons tightly).',
    'Watch the two exceptions in ionization energy: group 2 > group 13 and group 15 > group 16 in the same period.',
    'A big jump between successive ionization energies shows that a core (noble-gas) electron is being removed.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['order', 'order', 'en', 'en-between', 'pair-ie', 'successive', 'ea', 'species-ie']);
    if (mode === 'order') {
      const set = p?.set ?? pickN(h, ['Li', 'Na', 'K', 'Ne', 'Ar', 'F', 'Cl', 'Mg', 'Ca', 'O', 'S', 'N', 'P', 'C', 'Be', 'Br'], 4);
      const asc = [...set].sort((a, b) => IE(a) - IE(b));
      if (new Set(asc.map(IE)).size < 4) return null;
      const o = (xs) => xs.join(' < ');
      const swap = (i, j) => { const c = [...asc]; [c[i], c[j]] = [c[j], c[i]]; return c; };
      return {
        stem: `Arrange the elements ${set.join(', ')} in increasing order of first ionization energy.`,
        right: o(asc), wrong: [o(swap(0, 1)), o(swap(2, 3)), o([...asc].reverse()), o(swap(1, 2))],
        explanation: `First ionization energies (kJ/mol): ${asc.map((s) => `${s} ${IE(s)}`).join(', ')}.\nIt is lowest down and to the left (large atoms) and highest up and to the right (small atoms, noble gases highest in each period).`,
      };
    }
    if (mode === 'en') {
      const opts = pickN(h, Object.keys(PDATA).filter((s) => EN(s) != null && s !== 'H'), 4);
      const top = h.rng() < 0.7;
      const ens = opts.map(EN);
      const best = opts[ens.indexOf(top ? Math.max(...ens) : Math.min(...ens))];
      if (ens.filter((e) => e === EN(best)).length > 1) return null;
      return {
        stem: `Which element has the ${top ? 'highest' : 'lowest'} electronegativity?`, right: name(best), wrong: opts.filter((x) => x !== best).map(name),
        explanation: `Electronegativity rises toward fluorine (up and to the right). Pauling values: ${opts.map((s) => `${name(s)} ${EN(s)}`).join(', ')}.`,
      };
    }
    if (mode === 'en-between') {
      for (let t = 0; t < 40; t++) {
        const [a, b] = pickN(h, Object.keys(PDATA).filter((s) => EN(s) != null), 2).sort((x, y) => EN(x) - EN(y));
        if (EN(b) - EN(a) < 0.15 || EN(b) - EN(a) > 0.9) continue;
        const mid = Object.keys(PDATA).filter((s) => EN(s) != null && EN(s) > EN(a) && EN(s) < EN(b) && s !== a && s !== b);
        if (!mid.length) continue;
        const r = h.pick(mid);
        const out = pickN(h, Object.keys(PDATA).filter((s) => EN(s) != null && (EN(s) < EN(a) - 0.1 || EN(s) > EN(b) + 0.1)), 3);
        return {
          stem: `Which element is more electronegative than ${name(a)} and less electronegative than ${name(b)}?`, right: name(r), wrong: out.map(name),
          explanation: `Pauling values: ${name(a)} ${EN(a)}, ${name(b)} ${EN(b)}; ${name(r)} ${EN(r)} sits between them. ${out.map((s) => `${name(s)} ${EN(s)}`).join(', ')} fall outside that range.`,
        };
      }
      return null;
    }
    if (mode === 'pair-ie') {
      const pairs = [['Na', 'Mg'], ['Mg', 'Al'], ['Al', 'Si'], ['Si', 'P'], ['P', 'S'], ['S', 'Cl'], ['Be', 'B'], ['N', 'O'], ['B', 'C'], ['C', 'N'], ['Li', 'Be'], ['O', 'F'], ['Ca', 'Ga'], ['As', 'Se']];
      const dec = pairs.filter(([a, b]) => IE(a) > IE(b));
      const inc = pairs.filter(([a, b]) => IE(a) < IE(b));
      const right = h.pick(dec);
      const wrong = pickN(h, inc, 3);
      return {
        stem: 'Which pair of elements is listed in order of decreasing first ionization energy?', right: right.join(', '), wrong: wrong.map((x) => x.join(', ')),
        explanation: `Across a period ionization energy usually rises, so most neighbours are in INCREASING order. The exceptions: group 2 > group 13 (the p electron is easier to remove) and group 15 > group 16 (the first paired p electron is easier to remove).\n${right.join(', ')}: ${IE(right[0])} > ${IE(right[1])} kJ/mol.`,
      };
    }
    if (mode === 'successive') {
      const rows = [['X⁺', [496, 4562, 6910]], ['X²⁺', [590, 1145, 4912]], ['X³⁺', [578, 1817, 2745, 11577]], ['X²⁺', [738, 1451, 7733]], ['X⁺', [419, 3052, 4420]], ['X³⁺', [579, 1979, 2963, 6180]], ['X²⁺', [550, 1064, 4138]]];
      const [right, ies] = h.pick(rows);
      return {
        stem: `The first ${ies.length === 3 ? 'three' : 'four'} ionization energies of an element X are ${ies.join(', ')} kJ·mol⁻¹. What is the most likely formula for the stable ion of X?`,
        right, wrong: ['X⁺', 'X²⁺', 'X³⁺', 'X⁻', 'X²⁻'].filter((x) => x !== right),
        explanation: `Look for the big jump: ${ies.map((v, i) => `IE${i + 1} = ${v}`).join(', ')}. The jump comes after electron ${['X⁺', 'X²⁺', 'X³⁺'].indexOf(right) + 1}, where X would have to lose a core electron. So X loses ${['X⁺', 'X²⁺', 'X³⁺'].indexOf(right) + 1} electrons: ${right}.`,
      };
    }
    if (mode === 'species-ie') {
      const sets = [[['F', -1], ['Ne', 0], ['Na', 1]], [['O', -2], ['F', -1], ['Ne', 0]], [['Cl', -1], ['Ar', 0], ['K', 1]], [['Ne', 0], ['Na', 1], ['Mg', 2]]];
      const set = h.pick(sets);
      const asc = [...set].sort((a, b) => el(a[0]).z - el(b[0]).z);
      const o = (xs) => xs.map(ionStr).join(' < ');
      const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((pp) => pp.map((i) => asc[i]));
      return {
        stem: `When the species ${shuffled(h, set).map(ionStr).join(', ')} are arranged in order of increasing energy for the removal of an electron, what is the correct order?`,
        right: o(asc), wrong: perms.map(o).filter((x) => x !== o(asc)),
        explanation: `They are isoelectronic, so the one with the most protons holds its electrons hardest: ${asc.map(([s]) => `${s} ${el(s).z}`).join(', ')} protons → ${o(asc)}.`,
      };
    }
    const x = h.pick([['Cl', 'chlorine'], ['F', 'fluorine'], ['Br', 'bromine'], ['O', 'oxygen'], ['S', 'sulfur']]);
    const ie = h.rng() < 0.4;
    const opts = [`${x[0]}⁻(g) → ${x[0]}(g) + e⁻`, `${x[0]}₂(g) + e⁻ → ${x[0]}₂⁻(g)`, `${x[0]}(g) → ${x[0]}⁺(g) + e⁻`, `${x[0]}(g) + e⁻ → ${x[0]}⁻(g)`, `${x[0]}(s) → ${x[0]}⁺(g) + e⁻`];
    const right = ie ? opts[2] : opts[3];
    return {
      stem: `Which equation corresponds to the ${ie ? 'first ionization energy' : 'electron affinity'} of ${x[1]}?`, right, wrong: opts.filter((o) => o !== right),
      explanation: ie
        ? 'Ionization energy: an electron is REMOVED from one gaseous atom: X(g) → X⁺(g) + e⁻.'
        : 'Electron affinity: an electron is ADDED to one gaseous ATOM (not the molecule): X(g) + e⁻ → X⁻(g).',
    };
  },
};

// ------------------------------------------------------------------------------------------------

// ------------------------------------------------------------------------------------------------
// Clone data (ACS-FOUNDATION-PLAN.md): the slot pools the versions of the real items draw from.

/** Hydrogen level pairs written higher level first, like the guide's "between levels 4 and 2". */
const RYD_PAIRS = [];
for (let lo = 1; lo <= 4; lo++) for (let hi = lo + 1; hi <= 7; hi++) RYD_PAIRS.push(`${hi} and ${lo}`);
/** A wavelength to 3 significant figures; `cut` truncates the way the guide's wrong choices do (1458 shows as 1450). */
const nm3 = (x, cut) => { const e = Math.floor(Math.log10(x)) - 2; return String(Number((cut ? Math.floor(x * (1 + 1e-9) / 10 ** e) * 10 ** e : x).toPrecision(3))); };
/** Lower levels of four equal-drop emission lines, smallest first, as in the guide's 1, 2, 5, 8. */
const LOWER_LEVELS = [];
for (let lo0 = 1; lo0 <= 4; lo0++) for (const inc of [[1, 3, 3], [2, 3, 3], [1, 2, 3], [2, 2, 3], [3, 3, 3], [1, 3, 4]]) LOWER_LEVELS.push(inc.reduce((a, d) => [...a, a[a.length - 1] + d], [lo0]).join(','));
/** A quantum-number set written like the guide: mℓ with its sign, ms as ±½. */
const qn = (n, l, ml, ms) => `n = ${n}, ℓ = ${l}, mℓ = ${ml > 0 ? '+' : ml < 0 ? '−' : ''}${Math.abs(ml)}, ms = ${ms}`;
const QN_OK = [];
const QN_BAD = new Map();
for (let n = 1; n <= 5; n++) for (let l = 0; l <= Math.min(3, n - 1); l++) for (const ms of ['+½', '−½']) {
  for (let ml = -l; ml <= l; ml++) QN_OK.push(qn(n, l, ml, ms));
  for (const ml of [-(l + 1), l + 1]) QN_BAD.set(qn(n, l, ml, ms), { l, ml });
}
/** Quantum numbers of one electron in a p or d subshell, as the guide writes them: n = 3, ℓ = 2, mℓ = 1. */
const ELECTRON_QN = new Map();
for (let l = 1; l <= 2; l++) for (let n = l + 1; n <= 5; n++) for (let ml = -l; ml <= l; ml++) ELECTRON_QN.set(`n = ${n}, ℓ = ${l}, mℓ = ${ml < 0 ? '−' : ''}${Math.abs(ml)}`, [n, l]);
/** Main-group elements below period 3 that carry a filled d subshell, so "not a valence electron" has a trap to spring. */
const FILLED_D_ATOMS = ['Ga', 'Ge', 'As', 'Se', 'Br', 'In', 'Sn', 'Sb', 'Te', 'I'];
const PERIOD2 = ['Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'];
/** Transition-metal ions whose 4s electrons are gone, written 'Zn 2' for Zn²⁺, with an atom of the same electron count that is NOT the same arrangement. */
const D_ION_POOL = ['Zn 2', 'Cu 1', 'Cu 2', 'Ni 2', 'Co 2', 'Co 3', 'Fe 2', 'Fe 3', 'Mn 2', 'Mn 3', 'Cr 3', 'Ti 2'].filter((x) => {
  const [m, q] = x.split(' '), total = el(m).z - Number(q), twin = Object.keys(BY_SYM).find((s) => BY_SYM[s].z === total);
  return twin && fullConfig(config(twin)) !== fullConfig(config(m, Number(q)));
});
/** Transition-metal cations that keep d electrons, written like the guide ('Zr²⁺'): the 4s/5s electrons go first. */
const D_CATIONS = new Map([['Zr', 2], ['Ti', 2], ['Fe', 2], ['Fe', 3], ['Co', 2], ['Co', 3], ['Ni', 2], ['Cu', 1], ['Cu', 2], ['Mn', 2], ['Cr', 3], ['V', 3], ['Zn', 2], ['Ag', 1]].map(([s, q]) => [`${s}${chg(q)}`, [s, q]]));
const IMPOSSIBLE_CFG = ['1s²2s²2p⁶2d²', '1s²2s²2p⁶2d¹', '1s²2s²2p⁶2d⁴', '1s²2s²1p⁶', '1s²2s²2p⁶3s²1p²', '1s²2s²2p⁶3s²3p⁶3f²', '1s²2s²2p⁶3s²3p⁶3f¹', '1s²2s²2p⁶3s²3p⁶4s²3f⁴'];
const POSSIBLE_CFG = ['1s²2s²2p⁶3s²3p⁶', '1s²2s²2p⁵3s¹', '1s²2s²2p⁶3s¹', '1s²2s¹2p¹', '1s²2s²2p⁶3s²3p⁶4s²4d⁵', '1s²2s²2p⁶3s²3p⁶3d⁵4s²', '1s²2s²2p⁶3s²3p⁴4s¹', '1s²2s²2p⁶3s²3p¹', '1s²2s²2p⁴', '1s²2s²2p⁶3s²3p⁵', '1s²2s²2p⁶3s²3p⁶4s¹', '1s²2s²2p⁶3s²3p⁶3d²4s²', '1s²2s²2p⁵3p¹', '1s²2s²2p⁶3s¹3p¹'];
const D_ATOMS = ['scandium atom, Sc', 'titanium atom, Ti', 'vanadium atom, V', 'manganese atom, Mn', 'iron atom, Fe', 'cobalt atom, Co', 'nickel atom, Ni'];
/** Species written like the guide (Fe²⁺, Zn), sorted by whether the ground state has an unpaired electron. */
const SPECIES = new Map([['Fe', 2], ['Fe', 3], ['Co', 2], ['Co', 3], ['Ni', 2], ['Mn', 2], ['Cr', 3], ['Cu', 2], ['V', 3], ['Ti', 3], ['Ti', 4], ['Sc', 3], ['Zn', 0], ['Zn', 2], ['Cu', 1], ['Ca', 0], ['Ca', 2], ['Mg', 0], ['K', 1]].map(([s, q]) => [`${s}${chg(q)}`, [s, q]]));
const PARAMAGNETIC_SPECIES = [...SPECIES].filter(([, [s, q]]) => unpaired(config(s, q)) > 0).map(([k]) => k);
const DIAMAGNETIC_SPECIES = [...SPECIES].filter(([, [s, q]]) => unpaired(config(s, q)) === 0).map(([k]) => k);
const speciesLine = (k) => { const [s, q] = SPECIES.get(k); return `${k}: ${coreConfig(config(s, q))}, ${unpaired(config(s, q))} unpaired`; };
/** First-row and second-row d-block atoms with two 4s electrons: name -> d electrons, for "two 4s electrons and six 3d electrons". */
const FOUR_S2 = { Ti: 2, V: 3, Mn: 5, Fe: 6, Co: 7, Ni: 8 };
const COUNT_WORD = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
/** 2p electrons across period 2 and 3p across period 3: any four atoms, written alphabetically like the guide. */
const ZEFF_ATOMS = {
  '2p': ['B', 'C', 'N', 'O', 'F', 'Ne'], '3p': ['Al', 'Si', 'P', 'S', 'Cl', 'Ar'], '4p': ['Ga', 'Ge', 'As', 'Se', 'Br', 'Kr'], '5p': ['In', 'Sn', 'Sb', 'Te', 'I', 'Xe'],
  '2s': ['Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'], '3s': ['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar'],
};
/** For each subshell and each possible right answer (the 4th atom onward): one run of four neighbours ending there and one set that skips atoms, like the guide's B, C, F, N. */
const ZEFF_SETS = [];
for (const [orb, list] of Object.entries(ZEFF_ATOMS)) {
  for (let k = 3; k < list.length; k++) {
    for (const idx of new Set([[k - 3, k - 2, k - 1, k].join(), [0, 1, 2, k].join()])) ZEFF_SETS.push(`${orb}|${idx.split(',').map((i) => list[i]).sort().join(',')}`);
  }
}
/** Largest atomic radius: the element, the element above it (same group), and two elements to its right (same period). */
const ABOVE_OF = { Na: 'Li', Mg: 'Be', Al: 'B', K: 'Na', Ca: 'Mg', Ga: 'Al', Rb: 'K', Sr: 'Ca', In: 'Ga' };
const PERIOD_ATOMS = { 3: ['Cl', 'S', 'P', 'Si', 'Al'], 4: ['Br', 'Se', 'As', 'Ge', 'Ga'], 5: ['I', 'Te', 'Sb', 'Sn', 'In'] };
const LARGEST_SETS = [];
for (const [r, above] of Object.entries(ABOVE_OF)) {
  const list = PERIOD_ATOMS[period(r)].filter((x) => x !== r && RAD(x) < RAD(r));
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) LARGEST_SETS.push(`${r},${above},${list[i]},${list[j]}`);
}
/** Smallest radius: four elements of one group, top first. */
const GROUP_FAMILIES = new Map([['fluorine,chlorine,bromine,iodine', 17], ['lithium,sodium,potassium,rubidium', 1], ['oxygen,sulfur,selenium,tellurium', 16], ['nitrogen,phosphorus,arsenic,antimony', 15], ['carbon,silicon,germanium,tin', 14], ['beryllium,magnesium,calcium,strontium', 2], ['boron,aluminum,gallium,indium', 13]]);
/** Isoelectronic series with the radii (nm) the guide prints: Pauling crystal radii. */
const ION_SERIES = new Map([
  ['Na⁺ 0.095 nm, Mg²⁺ 0.065 nm, Al³⁺ 0.050 nm', ['Na', 'Al']], ['Li⁺ 0.060 nm, Be²⁺ 0.031 nm, B³⁺ 0.020 nm', ['Li', 'B']],
  ['N³⁻ 0.171 nm, O²⁻ 0.140 nm, F⁻ 0.136 nm', ['N', 'F']], ['P³⁻ 0.212 nm, S²⁻ 0.184 nm, Cl⁻ 0.181 nm', ['P', 'Cl']],
]);
/** Smallest atom: a pair of neighbours in one period and the two directly below them, written 'Si,P'. */
const BELOW = (s) => MAIN.find((x) => group(x) === group(s) && period(x) === period(s) + 1);
const NEIGHBOUR_PAIRS = [['B', 'C'], ['C', 'N'], ['N', 'O'], ['O', 'F'], ['Al', 'Si'], ['Si', 'P'], ['P', 'S'], ['S', 'Cl'], ['Ga', 'Ge'], ['Ge', 'As'], ['As', 'Se'], ['Se', 'Br']].filter(([a, b]) => BELOW(a) && BELOW(b)).map((x) => x.join(','));
const withZ = (s) => `${s} (Z = ${el(s).z})`;
/** Isoelectronic species by atomic number, anions to cations around the noble gas atom (10, 18 and 36 electrons). */
const ISO_CORES = [
  [['N', -3], ['O', -2], ['F', -1], ['Ne', 0], ['Na', 1], ['Mg', 2], ['Al', 3]],
  [['P', -3], ['S', -2], ['Cl', -1], ['Ar', 0], ['K', 1], ['Ca', 2], ['Sc', 3]],
  [['As', -3], ['Se', -2], ['Br', -1], ['Kr', 0], ['Rb', 1], ['Sr', 2], ['Y', 3]],
];
const spec = ([s, q]) => `${s}${chg(q)}`;
const ION_CORES = ISO_CORES.map((c) => c.filter(([, q]) => q !== 0));
/** Three ions of one core, written 'F⁻, Mg²⁺, and Na⁺' (lowest Z, highest Z, middle), with the three in order of atomic number. */
const ION_TRIPLES = new Map();
for (const core of ION_CORES) for (let a = 0; a < core.length; a++) for (let b = a + 1; b < core.length; b++) for (let c = b + 1; c < core.length; c++) ION_TRIPLES.set(`${spec(core[a])}, ${spec(core[c])}, and ${spec(core[b])}`, [spec(core[a]), spec(core[b]), spec(core[c])]);
/** The same for neighbours that include the noble gas atom: 'F⁻, Na⁺, and Ne'. */
const NOBLE_TRIPLES = new Map();
for (const core of ISO_CORES) for (let i = 1; i <= 3; i++) NOBLE_TRIPLES.set(`${spec(core[i])}, ${spec(core[i + 2])}, and ${spec(core[i + 1])}`, [spec(core[i]), spec(core[i + 1]), spec(core[i + 2])]);
/** Four isoelectronic ions, highest atomic number first like the guide's Al³⁺, Na⁺, F⁻, O²⁻; one run of neighbours and one that skips an ion for each possible smallest ion. */
const SMALLEST_ION_SETS = [];
for (const core of ION_CORES) for (let k = 3; k < core.length; k++) for (const idx of new Set([[k - 3, k - 2, k - 1, k].join(), k >= 4 ? [k - 4, k - 3, k - 2, k].join() : ''])) if (idx) SMALLEST_ION_SETS.push(idx.split(',').map(Number).reverse().map((i) => spec(core[i])).join(','));
/** Size of ions across a pair of neighbours: Li⁺ > Be²⁺, its lower neighbour Na⁺ and its atom Li, and a nonmetal X > X⁻. */
const SIZE_PAIRS = ['Li|1|Be|2|Na', 'Na|1|Mg|2|K', 'K|1|Ca|2|Rb', 'Mg|2|Al|3|Ca', 'Ca|2|Sc|3|Sr', 'Rb|1|Sr|2|Cs', 'Sr|2|Y|3|Ba'];
const NONMETAL_ANIONS = ['S|2', 'O|2', 'Cl|1', 'Br|1', 'Se|2', 'I|1', 'F|1'];
/** Largest ion: an anion, the cation with the same electrons, the anion one period up the same group. */
const LARGEST_ION_FAMILIES = ['Cl|1|K|1|F', 'Br|1|Rb|1|Cl', 'S|2|Ca|2|O', 'I|1|Cs|1|Br', 'Se|2|Sr|2|S'];
/** Ionization energy ordering: two groups across two neighbouring periods, written like the guide's 'Li, Ne, Na, and Ar'. */
const IE_GROUPS = { alkali: ['Li', 'Na', 'K', 'Rb'], 'alkaline earth': ['Be', 'Mg', 'Ca', 'Sr'], halogen: ['F', 'Cl', 'Br', 'I'], 'noble gas': ['Ne', 'Ar', 'Kr', 'Xe'] };
const IE_ORDER_SETS = new Map();
for (const ag of ['alkali', 'alkaline earth']) for (const bg of ['noble gas', 'halogen']) for (let i = 0; i < 3; i++) {
  const [Ap, Aq, Bp, Bq] = [IE_GROUPS[ag][i], IE_GROUPS[ag][i + 1], IE_GROUPS[bg][i], IE_GROUPS[bg][i + 1]];
  if (IE(Aq) < IE(Ap) && IE(Ap) < IE(Bq) && IE(Bq) < IE(Bp)) IE_ORDER_SETS.set(`${Ap}, ${Bp}, ${Aq}, and ${Bq}`, [Ap, Bp, Aq, Bq, ag, bg]);
}
const ELEMENT_SYMBOL = { arsenic: 'As', sulfur: 'S', phosphorus: 'P', selenium: 'Se', antimony: 'Sb', tellurium: 'Te', bromine: 'Br', chlorine: 'Cl', nitrogen: 'N', oxygen: 'O', fluorine: 'F', tin: 'Sn', aluminum: 'Al', magnesium: 'Mg', lithium: 'Li', sodium: 'Na', calcium: 'Ca', potassium: 'K', iodine: 'I', cesium: 'Cs', rubidium: 'Rb', barium: 'Ba' };
const ENEG = (name) => EN(ELEMENT_SYMBOL[name]);
/** Between two elements: 'arsenic|sulfur|phosphorus' means the right answer is more electronegative than the first and less than the second. */
const BETWEEN_ROWS = ['arsenic|sulfur|phosphorus', 'arsenic|selenium|phosphorus', 'antimony|selenium|arsenic', 'tellurium|bromine|selenium', 'selenium|chlorine|bromine', 'phosphorus|nitrogen|sulfur'].filter((r) => { const [x, y, z] = r.split('|'); return ENEG(x) < ENEG(z) && ENEG(z) < ENEG(y); });
const ABOVE_POOL = ['chlorine', 'oxygen', 'fluorine', 'nitrogen', 'bromine'];
const BELOW_POOL = ['tin', 'aluminum', 'magnesium', 'lithium', 'sodium', 'calcium', 'potassium'];
const BIGGEST_EN = ['fluorine', 'oxygen', 'chlorine', 'nitrogen', 'bromine'];
const NONMETAL_LOW_EN = ['iodine', 'tellurium', 'selenium'];
const METAL_LOW_EN = ['lithium', 'cesium', 'sodium', 'potassium', 'rubidium', 'barium', 'calcium', 'magnesium'];
const AFFINITY_ELEMENTS = { chlorine: 'Cl', fluorine: 'F', bromine: 'Br', iodine: 'I', oxygen: 'O' };
/** Four consecutive same-period neighbours with exactly one pair where the first ionization energy falls. */
const IE_DECREASE_WINDOWS = ['Na,Mg|Mg,Al|Al,Si|Si,P', 'Al,Si|Si,P|P,S|S,Cl', 'Li,Be|Be,B|B,C|C,N', 'B,C|C,N|N,O|O,F'].filter((w) => w.split('|').filter((p) => { const [a, b] = p.split(','); return IE(a) > IE(b); }).length === 1);
/** First three ionization energies (kJ/mol) of real elements, and the charge of the stable ion. */
const IE_TRIPLES = new Map([['590, 1145, and 4912', 2], ['496, 4562, and 6910', 1], ['419, 3052, and 4420', 1], ['520, 7298, and 11815', 1], ['403, 2633, and 3860', 1], ['738, 1451, and 7733', 2], ['900, 1757, and 14849', 2], ['550, 1064, and 4138', 2]]);
const D_CATIONS_SMALL =['Cu²⁺', 'Zn²⁺', 'Ni²⁺', 'Co²⁺', 'Fe²⁺', 'Mn²⁺'];
const ANION_NAMES = new Map([['bromine', ['bromide', 'Br⁻']], ['chlorine', ['chloride', 'Cl⁻']], ['fluorine', ['fluoride', 'F⁻']], ['iodine', ['iodide', 'I⁻']], ['oxygen', ['oxide', 'O²⁻']], ['sulfur', ['sulfide', 'S²⁻']], ['selenium', ['selenide', 'Se²⁻']], ['nitrogen', ['nitride', 'N³⁻']], ['phosphorus', ['phosphide', 'P³⁻']]]);
const distinct4 = (out) => new Set([out.right, ...out.wrong.slice(0, 3).map((w) => (typeof w === 'object' ? w.value : w))]).size === 4;

export const TOPICS_T2 = [
  {
    id: 't2-photons', acs: 2, sq: 'SQ-1', title: 'Light: Rydberg transitions and photon energy (E = hν = hc/λ)', sections: ['6-2'],
    styles: [styleRydberg, stylePhoton],
    items: [
      { ref: 'SQ-1', stem: 'What is the wavelength of light (in nm) produced by the electronic transition between levels 4 and 2 of a hydrogen atom?', choices: ['182 nm', '364 nm', '486 nm', '1450 nm'], answer: 'C',
        clone: {
          frame: 'What is the wavelength of light (in nm) produced by the electronic transition between levels {pair} of a hydrogen atom?',
          slots: { pair: { pool: RYD_PAIRS, why: 'Any two hydrogen levels, higher level first like the guide: the method is the same two steps (energy gap from 1/n², then λ = hc/E in nm) and the choices are the same three slips plus the answer.' } },
          guide: { pair: '4 and 2' },
          solve: (v) => {
            const [hi, lo] = v.pair.split(' and ').map(Number);
            const nm = (x) => (H * C) / x * 1e9;
            const dE = RH * (1 / lo ** 2 - 1 / hi ** 2);
            // The guide's wrong choices are cut to 3 figures (364.5 shows as 364, 1458 as 1450); its answer is rounded.
            const out = {
              right: `${nm3(nm(dE))} nm`,
              wrong: [
                { value: `${nm3(nm(RH * (1 / lo - 1 / hi)), 1)} nm`, error: 'used 1/n instead of 1/n²' },
                { value: `${nm3(nm(RH / lo), 1)} nm`, error: 'used only the lower level, and not squared' },
                { value: `${nm3(nm(RH / hi ** 2), 1)} nm`, error: 'used only the upper level' },
              ],
              explanation: `ΔE = R_H(1/${lo}² − 1/${hi}²) = 2.18×10⁻¹⁸ J × (${fx(1 / lo ** 2, 4)} − ${fx(1 / hi ** 2, 4)}) = ${sci(dE, 3)} J.\nλ = hc/E = (6.626×10⁻³⁴ J·s)(2.998×10⁸ m·s⁻¹) ÷ ${sci(dE, 3)} J = ${sci(nm(dE) * 1e-9, 3)} m = ${nm3(nm(dE))} nm.\n\nUsing 1/n instead of 1/n², or using only one energy level, gives the other choices.`,
            };
            return distinct4(out) ? out : null;
          },
        },
        style: 'rydberg', p: { hi: 4, lo: 2 } },
      { ref: 'PQ-1', stem: 'What is the energy of a photon with a wavelength (λ) of 656 nm?', choices: ['3.03×10⁻¹⁹ J', '3.03×10⁻²⁸ J', '4.35×10⁻³¹ J', '4.35×10⁻⁴⁰ J'], answer: 'A',
        clone: {
          frame: 'What is the energy of a photon with a wavelength (λ) of {nm} nm?',
          slots: { nm: { num: [250, 1100, 0], why: 'Any whole-number wavelength from ultraviolet to near infrared: E = hc/λ with λ converted to meters is the same one-step method, and the wrong choices are the same unit slips.' } },
          guide: { nm: '656' },
          solve: (v, h) => {
            const out = stylePhoton.gen(h, { mode: 'E-from-lambda', nm: Number(v.nm) });
            return distinct4(out) ? out : null;
          },
        },
        style: 'photon', p: { mode: 'E-from-lambda', nm: 656 } },
      { ref: 'PQ-2', stem: 'What is the wavelength of a photon with an energy of 6.51×10⁻¹⁹ J?', choices: ['3.05×10⁻⁹ nm', '305 nm', '1.00×10¹⁵ nm', '4.52×10²⁶ nm'], answer: 'B',
        clone: {
          frame: 'What is the wavelength of a photon with an energy of {m}×10⁻¹⁹ J?',
          slots: { m: { num: [2.00, 9.90, 2], why: 'Any energy between 2.00×10⁻¹⁹ and 9.90×10⁻¹⁹ J, which keeps the wavelength between about 200 and 1000 nm: λ = hc/E with the answer converted from meters to nm, as in the guide.' } },
          guide: { m: '6.51' },
          ownDistractors: 'The guide\'s 1.00×10¹⁵ and 4.52×10²⁶ nm follow no rule that carries to other energies (E/h is 9.83×10¹⁴, not 1.00×10¹⁵), so versions use named mistakes in the guide format: the power-of-ten slip it also has (3.05×10⁻⁹), E divided by h only, and E divided by hc.',
          solve: (v, h) => {
            const out = stylePhoton.gen(h, { mode: 'lambda-from-E', E: Number(v.m) * 1e-19 });
            return distinct4(out) ? out : null;
          },
        },
        style: 'photon', p: { mode: 'lambda-from-E', E: 6.51e-19 } },
      { ref: 'PQ-3', stem: 'When excited, a sodium atom emits a photon of frequency 5.090×10¹⁴ s⁻¹. What is the energy associated with this emission?', choices: ['3.90×10⁻⁵⁰ J', '3.90×10⁻⁴⁸ J', '3.37×10⁻²⁸ J', '3.37×10⁻¹⁹ J'], answer: 'D',
        clone: {
          frame: 'When excited, {atom} emits a photon of frequency {nu}×10¹⁴ s⁻¹. What is the energy associated with this emission?',
          slots: {
            atom: { pool: ['a sodium atom', 'a lithium atom', 'a mercury atom', 'a hydrogen atom', 'a neon atom', 'a potassium atom', 'a calcium atom'], why: 'Only names the emitting atom: the frequency is given, so E = hν needs nothing about the atom.' },
            nu: { num: [1.200, 9.900, 3], why: 'Any frequency from 1.2×10¹⁴ to 9.9×10¹⁴ s⁻¹ written to four figures like the guide: one multiplication, E = hν, no c needed.' },
          },
          guide: { atom: 'a sodium atom', nu: '5.090' },
          ownDistractors: 'The guide\'s 3.90×10⁻⁵⁰ and 3.90×10⁻⁴⁸ J are hc/ν (3.90×10⁻⁴⁰) shifted by powers of ten that match no unit slip, so versions use named mistakes in the guide format: h divided by ν, E divided by c, and hνc.',
          solve: (v, h) => {
            const out = stylePhoton.gen(h, { mode: 'E-from-nu', nu: Number(v.nu) * 1e14 });
            return distinct4(out) ? out : null;
          },
        },
        style: 'photon', p: { mode: 'E-from-nu', nu: 5.090e14 } },
    ],
  },
  {
    id: 't2-transitions', acs: 2, sq: 'SQ-2', title: 'Absorption and emission: comparing transitions', sections: ['6-2'],
    styles: [styleTransition],
    items: [
      { ref: 'SQ-2', stem: 'In the energy diagram, transitions between energy levels are denoted by arrows. Which transition corresponds to the absorption of the shortest wavelength of light?',
        figure: { kind: 'levels', levels: [{ t: 'E₃', y: 0 }, { t: 'E₂', y: 0.36 }, { t: 'E₁', y: 1 }], arrows: [{ from: 2, to: 0 }, { from: 1, to: 0 }, { from: 0, to: 1 }, { from: 1, to: 2 }], caption: 'Energy increases upward.' },
        choices: ['E₂ to E₁', 'E₂ to E₃', 'E₃ to E₂', 'E₁ to E₃'], answer: 'D', style: 'transition', explanation: 'Absorption means the electron moves UP (an upward arrow): only E₂ to E₃ and E₁ to E₃ qualify.\nThe shortest wavelength is the highest energy, the biggest gap: E₁ to E₃.\nE₂ to E₁ and E₃ to E₂ are emissions (downward).',
        clone: null, cloneWhy: 'The stem describes one diagram of three labelled levels and asks for the biggest upward jump; it has no number or substance to change, and rewording the diagram or flipping what is asked (longest wavelength, emission) would be a different question with a different answer.' },
      { ref: 'PQ-4', stem: 'Which electronic transition in a hydrogen atom is associated with the largest emission of energy?', choices: ['n = 2 to n = 1', 'n = 2 to n = 3', 'n = 2 to n = 4', 'n = 3 to n = 2'], answer: 'A',
        clone: {
          frame: 'Which electronic transition in a hydrogen atom is associated with the largest emission of energy?',
          slots: { s: { pool: ['2 to 1', '3 to 1', '4 to 1', '5 to 1', '6 to 1', '3 to 2', '4 to 2', '5 to 2', '6 to 2', '4 to 3', '5 to 3', '6 to 3'], choice: true, why: 'The right transition: a drop (emission) from a higher level to n = 1, 2 or 3, which is the one emission with the biggest gap among the choices. The three wrong choices are built from it exactly as in the guide: two upward jumps from the same level (absorptions) and the smaller drop one level up.' } },
          guide: { s: '2 to 1' },
          solve: (v) => {
            const [a, b] = v.s.split(' to ').map(Number);
            const f = (x, y) => `n = ${x} to n = ${y}`;
            return {
              right: f(a, b),
              wrong: [
                { value: f(a, a + 1), error: 'an absorption: the electron goes UP, so no energy is emitted' },
                { value: f(a, a + 2), error: 'an absorption: the electron goes UP, so no energy is emitted' },
                { value: f(a + 1, a), error: 'an emission, but across a much smaller gap' },
              ],
              explanation: `Emission means the electron drops to a LOWER level, so only ${f(a, b)} and ${f(a + 1, a)} qualify; ${f(a, a + 1)} and ${f(a, a + 2)} are absorptions.\nThe gap is proportional to 1/n_low² − 1/n_high²: ${f(a, b)} is ${fx(dEn(a, b), 3)}, ${f(a + 1, a)} is ${fx(dEn(a, a + 1), 3)}. The bigger gap is ${f(a, b)}.`,
            };
          },
        },
        style: 'transition', p: { want: 'the largest emission of energy', pairs: [[2, 1], [2, 3], [2, 4], [3, 2]] } },
      { ref: 'PQ-5', stem: 'Which emission line in the hydrogen spectrum occurs at the highest frequency?', choices: ['n = 3 to n = 1', 'n = 4 to n = 2', 'n = 7 to n = 5', 'n = 10 to n = 8'], answer: 'A',
        clone: {
          frame: 'Which emission line in the hydrogen spectrum occurs at the highest frequency?',
          slots: {
            los: { pool: LOWER_LEVELS, choice: true, why: 'The four lower levels of the four emission lines, smallest first (1, 2, 5, 8 in the guide): each line drops by the same number of levels, so the smallest lower level is the largest energy gap.' },
            d: { pool: ['1', '2', '3', '4'], choice: true, why: 'How many levels every line drops (2 in the guide). Because all four drop the same number, the trap stays: bigger n values look bigger but are the smallest gaps.' },
          },
          guide: { los: '1,2,5,8', d: '2' },
          solve: (v) => {
            const d = Number(v.d), los = v.los.split(',').map(Number);
            const f = (l) => `n = ${l + d} to n = ${l}`;
            const gaps = los.map((l) => dEn(l, l + d));
            if (gaps.some((g, i) => i && g >= gaps[i - 1])) return null;
            return {
              right: f(los[0]),
              wrong: los.slice(1).map((l) => ({ value: f(l), error: 'higher n values do not mean a bigger gap: the gap shrinks as n grows' })),
              explanation: `Highest frequency = highest energy = biggest gap. The gap is proportional to 1/n_low² − 1/n_high²: ${los.map((l) => `${l + d}→${l} is ${fx(dEn(l, l + d), 3)}`).join(', ')}. So ${f(los[0])}.`,
            };
          },
        },
        style: 'transition', explanation: 'Highest frequency = highest energy = biggest gap. The gap is proportional to 1/n_low² − 1/n_high²: 3→1 is 0.889, 4→2 is 0.188, 7→5 is 0.020, 10→8 is 0.006. So n = 3 to n = 1.' },
    ],
  },
  {
    id: 't2-quantum-numbers', acs: 2, sq: 'SQ-3', title: 'Quantum numbers and the quantum model of the atom', sections: ['6-3'],
    styles: [styleQuantum, styleConsistentN],
    items: [
      { ref: 'SQ-3', stem: 'Which set is NOT an allowed set of quantum numbers?', choices: ['n = 3, ℓ = 2, mℓ = −1, ms = +½', 'n = 4, ℓ = 0, mℓ = −1, ms = +½', 'n = 3, ℓ = 1, mℓ = −1, ms = −½', 'n = 4, ℓ = 0, mℓ = 0, ms = −½'], answer: 'B',
        clone: {
          frame: 'Which set is NOT an allowed set of quantum numbers?',
          slots: {
            bad: { pool: [...QN_BAD.keys()], choice: true, why: 'The right answer: a set that breaks ONE rule, mℓ larger than ℓ (as in the guide, where ℓ = 0 is given mℓ = −1), with n and ℓ otherwise in range.' },
            g1: { pool: QN_OK, choice: true, why: 'A wrong choice: a set that obeys ℓ ≤ n − 1 and −ℓ ≤ mℓ ≤ +ℓ, so it IS allowed, in the guide\'s format.' },
            g2: { pool: QN_OK, choice: true, why: 'A wrong choice: another allowed set, in the guide\'s format.' },
            g3: { pool: QN_OK, choice: true, why: 'A wrong choice: another allowed set, in the guide\'s format.' },
          },
          guide: { bad: 'n = 4, ℓ = 0, mℓ = −1, ms = +½', g1: 'n = 3, ℓ = 2, mℓ = −1, ms = +½', g2: 'n = 3, ℓ = 1, mℓ = −1, ms = −½', g3: 'n = 4, ℓ = 0, mℓ = 0, ms = −½' },
          solve: (v) => {
            if (new Set([v.bad, v.g1, v.g2, v.g3]).size < 4) return null;
            const { l, ml } = QN_BAD.get(v.bad);
            return {
              right: v.bad,
              wrong: [v.g1, v.g2, v.g3].map((value) => ({ value, error: 'an allowed set (every rule is obeyed)' })),
              explanation: `ℓ = ${l} allows only mℓ from −${l} to +${l}, so ${v.bad} is not allowed (mℓ = ${ml > 0 ? '+' : '−'}${Math.abs(ml)} is too large). The other three sets obey ℓ ≤ n − 1 and −ℓ ≤ mℓ ≤ +ℓ.`,
            };
          },
        },
        style: 'quantum-numbers', explanation: 'ℓ = 0 allows only mℓ = 0 (mℓ runs from −ℓ to +ℓ), so n = 4, ℓ = 0, mℓ = −1 is not allowed. The other three sets obey ℓ ≤ n − 1 and −ℓ ≤ mℓ ≤ +ℓ.' },
      { ref: 'PQ-6', stem: 'The picture at the right is an early model for the atom. This model differs from the current model because in the current model',
        figure: BOHR,
        choices: ['electrons do not move in orbits.', 'energy levels are not quantized.', 'electron orbits are ellipses, not circles.', 'electrons exhibit only particle-like behavior.'], answer: 'A', style: 'consistent-n', explanation: 'The Bohr model puts electrons on fixed circular orbits. The quantum-mechanical model keeps quantized energy levels but describes electrons as waves occupying orbitals (probability regions), not paths, and electrons show both wave and particle behavior.',
        clone: null, cloneWhy: 'A conceptual comparison of the early orbit model with the current model: no number or substance appears in the stem or the choices, and the figure (three orbits) does not follow any value, so any other wording would be a different question.' },
      { ref: 'PQ-7', stem: 'Which set of quantum numbers is correct and consistent with n = 4?', choices: ['ℓ = 3, mℓ = −3, ms = +½', 'ℓ = 4, mℓ = +2, ms = −½', 'ℓ = 2, mℓ = +3, ms = +½', 'ℓ = 3, mℓ = −3, ms = +1'], answer: 'A',
        clone: {
          frame: 'Which set of quantum numbers is correct and consistent with n = {n}?',
          slots: {
            n: { num: [2, 5, 0], why: 'Any principal quantum number from 2 to 5: ℓ runs 0 to n − 1, so the right set always has the largest ℓ and the edge mℓ, and the three wrong choices break one rule each (ℓ too big, mℓ too big, ms not ±½).' },
            ms: { pool: ['+½', '−½'], choice: true, why: 'The spin of the right set (+½ in the guide).' },
            sg: { pool: ['−', '+'], choice: true, why: 'Whether the right set sits at the lowest or the highest mℓ for its ℓ (−ℓ in the guide).' },
          },
          guide: { n: '4', ms: '+½', sg: '−' },
          solve: (v) => {
            const n = Number(v.n), l = n - 1, ml = v.sg === '−' ? -l : l;
            const f = (a, b, s) => `ℓ = ${a}, mℓ = ${b > 0 ? '+' : b < 0 ? '−' : ''}${Math.abs(b)}, ms = ${s}`;
            const other = v.ms === '+½' ? '−½' : '+½';
            return {
              right: f(l, ml, v.ms),
              wrong: [
                { value: f(n, 2, other), error: 'ℓ = n is not allowed (ℓ stops at n − 1)' },
                { value: f(n - 2, n - 1, v.ms), error: 'mℓ larger than ℓ' },
                { value: f(l, ml, '+1'), error: 'ms must be +½ or −½' },
              ],
              explanation: `For n = ${n}, ℓ can be 0-${n - 1}; mℓ runs from −ℓ to +ℓ; ms is ±½. ${f(l, ml, v.ms)} obeys all three. ℓ = ${n} is too big, mℓ = +${n - 1} needs ℓ ≥ ${n - 1}, and ms cannot be +1.`,
            };
          },
        },
        style: 'consistent-n', explanation: 'For n = 4, ℓ can be 0-3; mℓ runs from −ℓ to +ℓ; ms is ±½. ℓ = 3, mℓ = −3, ms = +½ obeys all three. ℓ = 4 is too big, mℓ = +3 needs ℓ ≥ 3, and ms cannot be +1.' },
    ],
  },
  {
    id: 't2-orbitals', acs: 2, sq: 'SQ-4', title: 'Orbital labels from quantum numbers; electrons per orbital', sections: ['6-3'],
    styles: [styleConsistentN],
    items: [
      { ref: 'SQ-4', stem: 'Which type of electron is described by the quantum numbers, n = 3, ℓ = 2, mℓ = 1, and ms = +½?', choices: ['2p', '3p', '3d', '3f'], answer: 'C',
        clone: {
          frame: 'Which type of electron is described by the quantum numbers, {q}, and ms = {ms}?',
          slots: {
            q: { pool: [...ELECTRON_QN.keys()], why: 'A real set of n, ℓ and mℓ for a p or d electron (ℓ below n, mℓ between −ℓ and +ℓ), written like the guide: the method is the same, n gives the level and ℓ the letter, and mℓ and ms are there to be ignored.' },
            ms: { pool: ['+½', '−½'], why: 'Either spin: ms plays no part in naming the subshell.' },
          },
          guide: { q: 'n = 3, ℓ = 2, mℓ = 1', ms: '+½' },
          solve: (v) => {
            const [n, l] = ELECTRON_QN.get(v.q);
            const lab = (a, b) => `${a}${L[b]}`;
            return {
              right: lab(n, l),
              wrong: [
                { value: lab(n, l - 1), error: 'letter one too low (ℓ − 1)' },
                { value: lab(n, l + 1), error: 'letter one too high (ℓ + 1)' },
                { value: lab(n - 1, l - 1), error: 'subtracted one from both n and ℓ' },
              ],
              explanation: `n gives the energy level (${n}) and ℓ gives the subshell letter: ℓ = 0 s, 1 p, 2 d, 3 f. So n = ${n}, ℓ = ${l} is a ${lab(n, l)} electron; mℓ and ms do not change the label.`,
            };
          },
        },
        style: 'consistent-n', p: { mode: 'label', n: 3, l: 2 } },
      { ref: 'PQ-13', stem: 'What is the maximum number of electrons that can occupy an orbital labeled d_xy?', choices: ['1', '2', '3', '4'], answer: 'B',
        clone: {
          frame: 'What is the maximum number of electrons that can occupy an orbital labeled {orb}?',
          slots: { orb: { pool: ['d_xy', 'd_xz', 'd_yz', 'd_z²', 'd_x²−y²', 'p_x', 'p_y', 'p_z'], why: 'Any single named p or d orbital: one orbital holds at most two electrons whatever its shape, so the same four choices and the same answer fit.' } },
          guide: { orb: 'd_xy' },
          explain: (v) => `Any single orbital holds at most two electrons, with opposite spins (Pauli exclusion principle). ${v.orb} is one of the ${v.orb[0] === 'd' ? 'five d' : 'three p'} orbitals, so it holds 2.`,
        },
        style: 'consistent-n', explanation: 'Any single orbital holds at most two electrons, with opposite spins (Pauli exclusion principle). d_xy is one of the five d orbitals, so it holds 2.' },
    ],
  },
  {
    id: 't2-valence-config', acs: 2, sq: 'SQ-5', title: 'Electron configurations and valence electrons', sections: ['6-4'],
    styles: [styleValence],
    items: [
      { ref: 'SQ-5', stem: 'What is the electron configuration of the valence electrons for a ground-state Ge atom?', choices: ['4p²', '4s²3d¹⁰4p²', '3d¹⁰4p²', '4s²4p²'], answer: 'D',
        clone: {
          frame: 'What is the electron configuration of the valence electrons for a ground-state {atom} atom?',
          slots: { atom: { pool: FILLED_D_ATOMS, why: 'A p-block element from period 4 or below with a filled d subshell (Ga to Br, In to I): the point is that the filled d is NOT valence, and the three wrong choices are the same three slips (p only, with the d, d and p without the s).' } },
          guide: { atom: 'Ge' },
          solve: (v, h) => {
            const out = styleValence.gen(h, { mode: 'element', s: v.atom });
            return distinct4(out) ? out : null;
          },
        },
        style: 'valence-config', p: { mode: 'element', s: 'Ge' } },
      { ref: 'PQ-8', stem: 'Which ground state electron configuration is possible for an atom in the second period?', choices: ['1s²2s¹2p¹', '1s²2s²2d¹', '1s²2s¹', '1s²2p⁴'], answer: 'C',
        clone: {
          frame: 'Which ground state electron configuration is possible for an atom in the second period?',
          slots: {
            r: { pool: PERIOD2, choice: true, why: 'The right answer: the ground-state configuration of any second-period element (lithium in the guide).' },
            w1: { pool: ['1s²2s¹2p¹', '1s²2s¹2p²', '1s²2s¹2p³', '1s²2s¹2p⁴'], choice: true, why: 'Wrong choice 1 in the guide: an electron promoted into 2p while 2s is not full, an excited state, never the ground state.' },
            w2: { pool: ['1s²2s²2d¹', '1s²2s²2d²', '1s²2s²2d³', '1s²2s¹2d¹'], choice: true, why: 'Wrong choice 2 in the guide: uses a 2d subshell, which does not exist.' },
            w3: { pool: ['1s²2p¹', '1s²2p²', '1s²2p³', '1s²2p⁴', '1s²2p⁵', '1s²2p⁶'], choice: true, why: 'Wrong choice 3 in the guide: puts electrons in 2p and skips 2s.' },
          },
          guide: { r: 'Li', w1: '1s²2s¹2p¹', w2: '1s²2s²2d¹', w3: '1s²2p⁴' },
          solve: (v) => {
            const right = fullConfig(config(v.r));
            return {
              right,
              wrong: [
                { value: v.w1, error: 'an electron promoted to 2p before 2s is full (an excited state)' },
                { value: v.w2, error: 'there is no 2d subshell' },
                { value: v.w3, error: 'skips 2s' },
              ],
              explanation: `${right} is ${name(v.r)} in its ground state. ${v.w1} promotes an electron before 2s is full (an excited state), there is no 2d subshell in ${v.w2}, and ${v.w3} skips 2s.`,
            };
          },
        },
        style: 'valence-config', explanation: '1s²2s¹ is lithium in its ground state. 1s²2s¹2p¹ promotes an electron before 2s is full (an excited state), there is no 2d subshell, and 1s²2p⁴ skips 2s.' },
      { ref: 'PQ-9', stem: 'What is the valence electron configuration for the element in Period 5, Group 3A?', choices: ['5s²5p¹', '3s²3p⁵', '3s²3p³', '5s²5p³'], answer: 'A',
        clone: {
          frame: 'What is the valence electron configuration for the element in Period {P}, Group {x}A?',
          slots: {
            P: { num: [2, 6, 0], why: 'Any period from 2 to 6: the valence level is n = the period number.' },
            x: { num: [3, 6, 0], why: 'Any p-block A group from 3A to 6A: the valence configuration is s² plus (group number − 2) p electrons, and the group is never equal to the period so the wrong choices stay distinct.' },
          },
          guide: { P: '5', x: '3' },
          solve: (v) => {
            const P = Number(v.P), x = Number(v.x);
            if (P === x) return null;
            return {
              right: `${P}s²${P}p${sup(x - 2)}`,
              wrong: [
                { value: `${x}s²${x}p${sup(P)}`, error: 'swapped the period and the group number' },
                { value: `${x}s²${x}p${sup(x)}`, error: 'used the group number for the level and for the p electrons' },
                { value: `${P}s²${P}p${sup(x)}`, error: 'put the whole group number in p and forgot the 2 s electrons' },
              ],
              explanation: `Period ${P} means the valence level is n = ${P}. Group ${x}A has ${x} valence electrons: ${P}s²${P}p${sup(x - 2)}.`,
            };
          },
        },
        style: 'valence-config', explanation: 'Period 5 means the valence level is n = 5. Group 3A (13) has three valence electrons: 5s²5p¹ (indium).' },
      { ref: 'PQ-10', stem: 'Which species has this ground-state electron arrangement?\n1s²2s²2p⁶3s²3p⁶3d¹⁰', choices: ['Ni', 'Ni²⁺', 'Zn', 'Zn²⁺'], answer: 'D',
        clone: {
          frame: 'Which species has this ground-state electron arrangement?\n{cfg}',
          slots: {
            ion: { pool: D_ION_POOL, choice: true, why: 'A transition-metal ion that has lost its 4s electrons (Zn²⁺ in the guide), written metal then charge: the arrangement ends in 3dᵏ with no 4s, so the atom of the same metal (4s kept) and the other element with the same number of electrons are the traps.' },
            cfg: { from: (v) => { const [m, q] = v.ion.split(' '); return fullConfig(config(m, Number(q))); }, why: 'The ground-state arrangement of that ion, written out in full like the guide.' },
          },
          guide: { ion: 'Zn 2', cfg: '1s²2s²2p⁶3s²3p⁶3d¹⁰' },
          solve: (v) => {
            const [m, qs] = v.ion.split(' '), q = Number(qs), total = el(m).z - q;
            const twin = Object.keys(BY_SYM).find((s) => BY_SYM[s].z === total);
            return {
              right: `${m}${chg(q)}`,
              wrong: [
                { value: twin, error: 'an atom with the same number of electrons but a different arrangement (it keeps 4s)' },
                { value: `${twin}${chg(q)}`, error: 'the other element, with the charge copied but the wrong electron count' },
                { value: m, error: 'the neutral atom, which still has its 4s electrons' },
              ],
              explanation: `The arrangement holds ${total} electrons and no 4s electrons. ${m} has ${el(m).z}; removing ${q} gives ${total}, and a transition-metal ion loses its 4s electrons FIRST, so ${m}${chg(q)} is left with ${v.cfg.slice(v.cfg.indexOf('3d'))}.\n${twin} also has ${total} electrons, but as an atom it keeps its 4s electrons, and the neutral ${m} has ${el(m).z}.`,
            };
          },
        },
        style: 'valence-config', p: { mode: 'which-species', s: 'Zn', q: 2 } },
    ],
  },
  {
    id: 't2-ion-config', acs: 2, sq: 'SQ-6', title: 'Configurations of ions and transition metals', sections: ['6-4'],
    styles: [styleIonConfig],
    items: [
      { ref: 'SQ-6', stem: 'What is the ground state electron configuration for the Zr²⁺ ion?', choices: ['[Kr] 5s²', '[Kr] 4d²', '[Kr] 5s² 4d²', '[Kr] 5s² 4d⁴'], answer: 'B',
        clone: {
          frame: 'What is the ground state electron configuration for the {ion} ion?',
          slots: { ion: { pool: [...D_CATIONS.keys()], why: 'A common transition-metal cation that keeps d electrons, written like the guide: the ns electrons leave before any (n − 1)d, and the wrong choices are the same slips (d removed first, neutral atom, extra d electrons).' } },
          guide: { ion: 'Zr²⁺' },
          solve: (v, h) => {
            const [s, q] = D_CATIONS.get(v.ion);
            const out = styleIonConfig.gen(h, { s, q });
            return distinct4(out) ? out : null;
          },
        },
        style: 'ion-config', p: { s: 'Zr', q: 2 } },
      { ref: 'PQ-11', stem: 'Which electron configuration is impossible?', choices: ['1s²2s²2p⁶3s²3p⁶4s²4d⁵', '1s²2s²2p⁶2d²', '1s²2s²2p⁶3s²3p⁶', '1s²2s²2p⁵3s¹'], answer: 'B',
        clone: {
          frame: 'Which electron configuration is impossible?',
          slots: {
            bad: { pool: IMPOSSIBLE_CFG, choice: true, why: 'The right answer: a configuration that uses a subshell that does not exist (2d in the guide; 1p and 3f are the other nonexistent ones), so it is impossible whatever the electron count.' },
            g1: { pool: POSSIBLE_CFG, choice: true, why: 'A wrong choice: a real, possible configuration (ground state or an excited state with every subshell real and none overfull).' },
            g2: { pool: POSSIBLE_CFG, choice: true, why: 'A wrong choice: another possible configuration.' },
            g3: { pool: POSSIBLE_CFG, choice: true, why: 'A wrong choice: another possible configuration.' },
          },
          guide: { bad: '1s²2s²2p⁶2d²', g1: '1s²2s²2p⁶3s²3p⁶4s²4d⁵', g2: '1s²2s²2p⁶3s²3p⁶', g3: '1s²2s²2p⁵3s¹' },
          solve: (v) => {
            if (new Set([v.g1, v.g2, v.g3]).size < 3) return null;
            const sub = v.bad.match(/(2d|1p|3f)/)[1];
            return {
              right: v.bad,
              wrong: [v.g1, v.g2, v.g3].map((value) => ({ value, error: 'possible: every subshell exists and none is overfull (an excited state still counts as possible)' })),
              explanation: `There is no ${sub} subshell (n = 1 has only s; n = 2 has s and p; n = 3 has s, p and d), so ${v.bad} is impossible. The other choices use only real subshells with room for their electrons; some are excited states (an electron promoted early), which are possible.`,
            };
          },
        },
        style: 'ion-config', explanation: 'There is no 2d subshell (n = 2 has only s and p), so 1s²2s²2p⁶2d² is impossible. The 4d and 3s¹ choices are excited states but possible; 1s²2s²2p⁶3s²3p⁶ is argon.' },
      { ref: 'PQ-12', stem: 'What is the ground-state electron configuration of the manganese atom, Mn?', choices: ['1s²2s²2p⁶3s²3p⁶4s²4d⁵', '1s²2s²2p⁶3s²3p⁶3d⁷', '1s²2s²2p⁶3s²3p⁶4s²4p⁵', '1s²2s²2p⁶3s²3p⁶3d⁵4s²'], answer: 'D',
        clone: {
          frame: 'What is the ground-state electron configuration of the {at}?',
          slots: { at: { pool: D_ATOMS, why: 'A first-row d-block atom from scandium to nickel with no exception to the filling order (chromium and copper are excluded): the same written order 3d before 4s, and the same three slips (4d for 3d, two extra d electrons, 4p for 3d).' } },
          guide: { at: 'manganese atom, Mn' },
          solve: (v, h) => {
            const out = styleIonConfig.gen(h, { mode: 'atom', s: v.at.split(', ')[1] });
            return distinct4(out) ? out : null;
          },
        },
        style: 'ion-config', p: { mode: 'atom', s: 'Mn' } },
    ],
  },
  {
    id: 't2-paramagnetism', acs: 2, sq: 'SQ-7', title: 'Unpaired electrons, paramagnetism and Hund\'s rule', sections: ['6-4'],
    styles: [styleParamagnetic, styleHund],
    items: [
      { ref: 'SQ-7', stem: 'Which atom or ion is paramagnetic in the ground state?', choices: ['Fe³⁺', 'Sc³⁺', 'Zn²⁺', 'Ca'], answer: 'A',
        clone: {
          frame: 'Which atom or ion is paramagnetic in the ground state?',
          slots: {
            r: { pool: PARAMAGNETIC_SPECIES, choice: true, why: 'The right answer: a transition-metal ion (Fe³⁺ in the guide) whose ground state has unpaired d electrons.' },
            w1: { pool: DIAMAGNETIC_SPECIES, choice: true, why: 'A wrong choice: an atom or ion with every electron paired (an empty d, a filled d¹⁰ or a filled s²), as the three wrong choices in the guide.' },
            w2: { pool: DIAMAGNETIC_SPECIES, choice: true, why: 'A wrong choice: another atom or ion with every electron paired.' },
            w3: { pool: DIAMAGNETIC_SPECIES, choice: true, why: 'A wrong choice: another atom or ion with every electron paired.' },
          },
          guide: { r: 'Fe³⁺', w1: 'Sc³⁺', w2: 'Zn²⁺', w3: 'Ca' },
          solve: (v) => {
            if (new Set([v.w1, v.w2, v.w3]).size < 3) return null;
            return {
              right: v.r,
              wrong: [v.w1, v.w2, v.w3].map((value) => ({ value, error: 'every electron is paired (diamagnetic)' })),
              explanation: `${[v.r, v.w1, v.w2, v.w3].map(speciesLine).join('\n')}\nParamagnetic means at least one unpaired electron: only ${v.r}.`,
            };
          },
        },
        style: 'paramagnetic', explanation: 'Fe³⁺ = [Ar] 3d⁵: five unpaired electrons (paramagnetic). Sc³⁺ = [Ar], Zn²⁺ = [Ar] 3d¹⁰, Ca = [Ar] 4s²: all electrons paired.' },
      { ref: 'PQ-14', stem: 'An atom of Fe has two 4s electrons and six 3d electrons. How many unpaired electrons would there be in a Fe²⁺ ion?', choices: ['one', 'two', 'three', 'four'], answer: 'D',
        clone: {
          frame: 'An atom of {m} has two 4s electrons and {dw} 3d electrons. How many unpaired electrons would there be in a {ion} ion?',
          slots: {
            m: { pool: Object.keys(FOUR_S2), why: 'A first-row d-block atom with two 4s electrons (titanium to nickel; chromium and copper are excluded because they have one): the same method, remove the 4s electrons first, then spread the 3d electrons one per orbital.' },
            dw: { from: (v) => COUNT_WORD[FOUR_S2[v.m]], why: 'The number of 3d electrons of that atom, written as a word like the guide.' },
            q: { pool: ['2', '3'], choice: true, why: 'The charge of the ion (2+ in the guide; 3+ takes one 3d electron as well, still after the 4s).' },
            ion: { from: (v) => `${v.m}${chg(Number(v.q))}`, why: 'The ion named in the stem: the metal with the charge above.' },
          },
          guide: { m: 'Fe', dw: 'six', q: '2', ion: 'Fe²⁺' },
          solve: (v) => {
            const s = v.m, q = Number(v.q), n = unpaired(config(s, q)), d = FOUR_S2[s];
            const lo = n >= 4 ? n - 3 : n === 0 ? 0 : 1;
            const dFirst = unpaired({ '3d': d - q, '4s': 2 });
            const why = (c) => (c === unpaired(config(s, 0)) ? 'counted the neutral atom, with nothing removed' : c === dFirst ? 'removed 3d electrons before the 4s electrons' : 'miscounted the electrons in the five 3d orbitals');
            const words = [0, 1, 2, 3].map((i) => lo + i);
            return {
              right: COUNT_WORD[n],
              wrong: words.filter((c) => c !== n).map((c) => ({ value: COUNT_WORD[c], error: why(c) })),
              explanation: `${v.ion} loses the two 4s electrons first${q === 3 ? ' and then one 3d electron' : ''}, keeping 3d${sup(d - (q - 2))}. Five d orbitals: one electron each, then the next ones pair → ${COUNT_WORD[n]} unpaired.`,
            };
          },
        },
        style: 'paramagnetic', explanation: 'Fe²⁺ loses the two 4s electrons first, keeping 3d⁶. Five d orbitals: one electron each, then the sixth pairs → four unpaired.' },
      { ref: 'PQ-15', stem: 'Which of these species (is/are) paramagnetic?\nTi⁴⁺     Fe²⁺     Zn', choices: ['Fe²⁺ only', 'Zn only', 'Ti⁴⁺ and Fe²⁺ only', 'Fe²⁺ and Zn only'], answer: 'A',
        clone: {
          frame: 'Which of these species (is/are) paramagnetic?\n{a}     {b}     {c}',
          slots: {
            a: { pool: DIAMAGNETIC_SPECIES, why: 'First listed species: one with every electron paired (Ti⁴⁺ in the guide).' },
            b: { pool: PARAMAGNETIC_SPECIES, why: 'Second listed species: the one paramagnetic species, a transition-metal ion with unpaired d electrons (Fe²⁺ in the guide).' },
            c: { pool: DIAMAGNETIC_SPECIES, why: 'Third listed species: another with every electron paired (Zn in the guide), so exactly one of the three is paramagnetic as in the guide.' },
          },
          guide: { a: 'Ti⁴⁺', b: 'Fe²⁺', c: 'Zn' },
          solve: (v) => {
            if (v.a === v.c) return null;
            return {
              right: `${v.b} only`,
              wrong: [
                { value: `${v.c} only`, error: 'picked a species with every electron paired' },
                { value: `${v.a} and ${v.b} only`, error: 'counted a species with no unpaired electrons as paramagnetic' },
                { value: `${v.b} and ${v.c} only`, error: 'counted a species with no unpaired electrons as paramagnetic' },
              ],
              explanation: `${[v.a, v.b, v.c].map(speciesLine).join('\n')}\nParamagnetic means at least one unpaired electron: only ${v.b}.`,
            };
          },
        },
        style: 'paramagnetic', explanation: 'Ti⁴⁺ = [Ar] (no unpaired), Fe²⁺ = [Ar] 3d⁶ (four unpaired), Zn = [Ar] 4s²3d¹⁰ (none). Only Fe²⁺.' },
      { ref: 'PQ-16', choiceFigures: [orbitalPair(['↑↓', '', ''], ['↑↑', '', '']), orbitalPair(['↑', '↓', ''], ['↑↑', '', '']), orbitalPair(['↓', '↓', ''], ['↑', '↑', '']), orbitalPair(['↑', '↑', ''], ['↑↓', '', ''])], stem: 'Which of these orbital diagram pairs are equivalent for the ground state p valence electrons of carbon? (Each diagram shows the three 2p boxes.)', choices: ['[↑↓][  ][  ] and [↑↑][  ][  ]', '[↑][↓][  ] and [↑↑][  ][  ]', '[↓][↓][  ] and [↑][↑][  ]', '[↑][↑][  ] and [↑↓][  ][  ]'], answer: 'C',
        clone: {
          frame: 'Which of these orbital diagram pairs are equivalent for the ground state p valence electrons of {at}? (Each diagram shows the three {sh} boxes.)',
          slots: {
            at: { pool: ['carbon', 'silicon', 'nitrogen', 'phosphorus'], why: 'A p-block atom with two or three p valence electrons (carbon in the guide): with one electron per box and parallel spins, all-up and all-down are the equivalent ground states, and the wrong pairs are built the same three ways (a pair in one box, opposite spins, two same-spin electrons in one box).' },
            sh: { from: (v) => (['carbon', 'nitrogen'].includes(v.at) ? '2p' : '3p'), why: 'The p subshell of that atom (2p for period 2, 3p for period 3); it only names the boxes.' },
          },
          guide: { at: 'carbon', sh: '2p' },
          solve: (v) => {
            const n = ['carbon', 'silicon'].includes(v.at) ? 2 : 3;
            const box = (arr) => `[${arr.map((b) => b || '  ').join('][')}]`;
            const third = n === 3 ? '↑' : '';
            const up = box(['↑', '↑', third]), down = box(['↓', '↓', n === 3 ? '↓' : '']);
            const paired = box(['↑↓', third ? '↑' : '', '']), dbl = box(['↑↑', third ? '↑' : '', '']), opp = box(['↑', '↓', third]);
            return {
              right: `${down} and ${up}`,
              wrong: [
                { value: `${paired} and ${dbl}`, error: 'electrons paired in one box before the other boxes are used' },
                { value: `${opp} and ${dbl}`, error: 'opposite spins in separate boxes, and two same-spin electrons in one box' },
                { value: `${up} and ${paired}`, error: 'an electron pair in one box is not equivalent to the single electrons' },
              ],
              explanation: `${cap(v.at)} has ${COUNT_WORD[n]} ${v.sh} electrons. Hund's rule puts them in separate orbitals with parallel spins; all-down and all-up are the same ground state, so ${down} and ${up} are equivalent.\nA paired box, opposite spins, or two electrons with the same spin in one box are not the ground state.`,
            };
          },
        },
        style: 'hund', explanation: 'Carbon has two 2p electrons. Hund\'s rule puts them in separate orbitals with parallel spins; both-down and both-up are the same ground state, so [↓][↓][ ] and [↑][↑][ ] are equivalent.\nA paired box, opposite spins, or two electrons with the same spin in one box are not the ground state.' },
    ],
  },
  {
    id: 't2-zeff', acs: 2, sq: 'SQ-8', title: 'Effective nuclear charge', sections: ['6-5'],
    styles: [styleZeff],
    items: [
      { ref: 'SQ-8', stem: 'In which atom does a 2p electron experience the greatest effective nuclear charge, Z_eff?', choices: ['B', 'C', 'F', 'N'], answer: 'C',
        clone: {
          frame: 'In which atom does a {orb} electron experience the greatest effective nuclear charge, Z_eff?',
          slots: {
            set: { pool: ZEFF_SETS, choice: true, why: 'A subshell and four atoms of one period that have electrons in it (2p: B to Ne; 3p, 4p, 5p likewise; 2s and 3s: Li to Ne and Na to Ar), the atoms written alphabetically like the guide: all four share the same core that shields that subshell, so Z_eff is largest for the one with the most protons.' },
            orb: { from: (v) => v.set.split('|')[0], why: 'The subshell named in the stem (2p in the guide): it only says which electron is meant, the same core shields it in all four atoms.' },
          },
          guide: { set: '2p|B,C,F,N', orb: '2p' },
          solve: (v) => {
            const atoms = v.set.split('|')[1].split(','), right = atoms.reduce((a, b) => (el(a).z > el(b).z ? a : b));
            return {
              right,
              wrong: atoms.filter((a) => a !== right).map((value) => ({ value, error: 'fewer protons, so a smaller Z_eff for the same shielding' })),
              explanation: `All four have their ${v.orb} electrons shielded by the same core. Across the period each step adds a proton, so Z_eff is greatest for ${name(right)} (${el(right).z} protons).`,
            };
          },
        },
        style: 'zeff', explanation: 'All four have their 2p electrons shielded by the same 1s² core. Across period 2 each step adds a proton, so Z_eff is greatest for fluorine (9 protons).' },
      { ref: 'PQ-17', stem: 'The size of metal atoms', choices: ['generally increases progressively from top to bottom in a group in the periodic table.', 'generally increases progressively from left to right in a period.', 'are smaller than those of the corresponding ions.', 'do not change upon losing electrons.'], answer: 'A',
        clone: null, cloneWhy: 'A conceptual statement about the size of metal atoms with four general claims as the choices: there is no number, element or substance to change, and the other claims would have to be rewritten (for nonmetals, an atom is smaller than its ion, which reverses one of the wrong choices).',
        style: 'zeff', explanation: 'Atoms grow down a group (more energy levels). They shrink across a period, and a metal atom is larger than its cation.' },
    ],
  },
  {
    id: 't2-radius', acs: 2, sq: 'SQ-9', title: 'Atomic radius trend', sections: ['6-5'],
    styles: [styleRadius, styleZeff],
    items: [
      { ref: 'SQ-9', stem: 'Which atom has the largest atomic radius?', choices: ['K', 'I', 'Rb', 'Sn'], answer: 'C',
        clone: {
          frame: 'Which atom has the largest atomic radius?',
          slots: { set: { pool: LARGEST_SETS, choice: true, why: 'The right answer first, then the three wrong choices as in the guide: the element one period above it in the same group, and two elements further right in its own period. Every set was checked against real radii so the first is the largest, and it is below and to the left of the other three.' } },
          guide: { set: 'Rb,K,I,Sn' },
          solve: (v) => {
            const [r, above, x, y] = v.set.split(',');
            return {
              right: r,
              wrong: [
                { value: above, error: 'same group but one period higher, so one fewer energy level' },
                { value: x, error: 'same period but further right, so a larger Z_eff pulls it in' },
                { value: y, error: 'same period but further right, so a larger Z_eff pulls it in' },
              ],
              explanation: `Radius grows down a group and shrinks across a period. ${r} is below ${above} (same group) and to the left of ${x} and ${y} (same period), so it has the largest radius.`,
            };
          },
        },
        style: 'atomic-radius', p: { bigger: true, list: ['K', 'I', 'Rb', 'Sn'], right: 'Rb' } },
      { ref: 'PQ-18', stem: 'Which of these elements has the smallest atomic radius?', choices: ['fluorine', 'chlorine', 'bromine', 'iodine'], answer: 'A',
        clone: {
          frame: 'Which of these elements has the smallest atomic radius?',
          slots: { fam: { pool: [...GROUP_FAMILIES.keys()], choice: true, why: 'Four elements of one A group, top element first (the halogens in the guide): radius grows down a group, so the smallest is always the top one.' } },
          guide: { fam: 'fluorine,chlorine,bromine,iodine' },
          solve: (v) => {
            const [first, ...rest] = v.fam.split(',');
            return {
              right: first,
              wrong: rest.map((value) => ({ value, error: 'lower in the group, so more energy levels and a larger radius' })),
              explanation: `All four are Group ${GROUP_FAMILIES.get(v.fam)}. Radius grows down a group, so the smallest is the top one: ${first}.`,
            };
          },
        },
        style: 'atomic-radius', explanation: 'All four are Group 17. Radius grows down a group, so the smallest is the top one: fluorine.' },
      { ref: 'PQ-19', stem: 'The radii of the ions in this series decreases because\nNa⁺ 0.095 nm, Mg²⁺ 0.065 nm, Al³⁺ 0.050 nm', choices: ['the elements are in the same period.', 'the effective nuclear charge is increasing.', 'the atomic radius of Na decreases from Na to Al.', 'the first ionization energies increase from Na to Al.'], answer: 'B',
        clone: {
          frame: 'The radii of the ions in this series decreases because\n{ser}',
          slots: { ser: { pool: [...ION_SERIES.keys()], why: 'An isoelectronic series of three ions with the radii printed (Pauling crystal radii), each ion one proton above the last (Na⁺ to Al³⁺ in the guide; Li⁺ to B³⁺, N³⁻ to F⁻, P³⁻ to Cl⁻): the reason is always the rising effective nuclear charge, and the first and last element name the two choices that mention them.' } },
          guide: { ser: 'Na⁺ 0.095 nm, Mg²⁺ 0.065 nm, Al³⁺ 0.050 nm' },
          solve: (v) => {
            const [a, b] = ION_SERIES.get(v.ser);
            return {
              right: 'the effective nuclear charge is increasing.',
              wrong: [
                { value: 'the elements are in the same period.', error: 'true of the elements, but it does not explain why the ions shrink' },
                { value: `the atomic radius of ${a} decreases from ${a} to ${b}.`, error: 'true of the atoms, but it does not explain why the ions shrink' },
                { value: `the first ionization energies increase from ${a} to ${b}.`, error: 'not a trend that holds across these elements, and not the cause' },
              ],
              explanation: `The ions in the series all have the same number of electrons. The only difference is the nuclear charge (one more proton at each step): rising effective nuclear charge pulls the same electrons in tighter.`,
            };
          },
        },
        style: 'zeff', explanation: 'Na⁺, Mg²⁺ and Al³⁺ all have 10 electrons. The only difference is the nuclear charge (11, 12, 13 protons): rising effective nuclear charge pulls the same electrons in tighter.' },
      { ref: 'PQ-20', stem: 'Which of these atoms will be the smallest?', choices: ['Si (Z = 14)', 'P (Z = 15)', 'Ge (Z = 32)', 'As (Z = 33)'], answer: 'B',
        clone: {
          frame: 'Which of these atoms will be the smallest?',
          slots: { pair: { pool: NEIGHBOUR_PAIRS, choice: true, why: 'Two neighbouring elements of one period (Si, P in the guide) and the two directly below them in the next period: the smallest is the right-hand neighbour, furthest up and to the right.' } },
          guide: { pair: 'Si,P' },
          solve: (v) => {
            const [a, b] = v.pair.split(','), a2 = BELOW(a), b2 = BELOW(b);
            return {
              right: withZ(b),
              wrong: [
                { value: withZ(a), error: 'its neighbour on the left in the same period is larger' },
                { value: withZ(a2), error: 'one period lower, so one more energy level' },
                { value: withZ(b2), error: 'one period lower, so one more energy level' },
              ],
              explanation: `Smallest = furthest up and to the right. ${b} is in period ${period(b)} (above ${a2} and ${b2}) and to the right of ${a}.`,
            };
          },
        },
        style: 'atomic-radius', explanation: 'Smallest = furthest up and to the right. P is in period 3 (above Ge and As) and to the right of Si.' },
    ],
  },
  {
    id: 't2-ion-size', acs: 2, sq: 'SQ-10', title: 'Sizes of ions', sections: ['6-5'],
    styles: [styleIonSize],
    items: [
      { ref: 'SQ-10', stem: 'Which pair correctly shows the size difference between the species?', choices: ['Li⁺ > Be²⁺', 'Li⁺ > Na⁺', 'Li⁺ > Li', 'S > S²⁻'], answer: 'A',
        clone: {
          frame: 'Which pair correctly shows the size difference between the species?',
          slots: {
            iso: { pool: SIZE_PAIRS, choice: true, why: 'The right pair: two cations with the same number of electrons, the one with fewer protons larger (Li⁺ > Be²⁺ in the guide), plus the same-charge ion one period down for wrong choice 1 (Li⁺ > Na⁺ reverses the group trend) and the atom for wrong choice 2 (Li⁺ > Li reverses cation versus atom).' },
            an: { pool: NONMETAL_ANIONS, choice: true, why: 'Wrong choice 3 in the guide: a nonmetal atom written larger than its own anion (S > S²⁻), which reverses atom versus anion.' },
          },
          guide: { iso: 'Li|1|Be|2|Na', an: 'S|2' },
          solve: (v) => {
            const [a, qa, b, qb, lower] = v.iso.split('|'), [x, qx] = v.an.split('|');
            const A = `${a}${chg(Number(qa))}`, B = `${b}${chg(Number(qb))}`, Lw = `${lower}${chg(Number(qa))}`, X = `${x}${chg(-Number(qx))}`;
            return {
              right: `${A} > ${B}`,
              wrong: [
                { value: `${A} > ${Lw}`, error: 'compared with the ion one period down, which is larger' },
                { value: `${A} > ${a}`, error: 'a cation is smaller than its atom' },
                { value: `${x} > ${X}`, error: 'an anion is larger than its atom' },
              ],
              explanation: `${A} and ${B} have the same number of electrons; ${B} has more protons, so it is smaller: ${A} > ${B}.\n${A} is smaller than ${Lw} (fewer levels), a cation is smaller than its atom, and an anion is larger than its atom.`,
            };
          },
        },
        style: 'ion-size', explanation: 'Li⁺ and Be²⁺ both have 2 electrons; Be²⁺ has more protons, so it is smaller: Li⁺ > Be²⁺.\nLi⁺ is smaller than Na⁺ (fewer levels), a cation is smaller than its atom, and an anion is larger than its atom.' },
      { ref: 'PQ-21', stem: 'The species F⁻, Mg²⁺, and Na⁺ all have the same number of electrons. Which is the predicted order when they are arranged in order of decreasing size (largest first)?', choices: ['F⁻ > Mg²⁺ > Na⁺', 'Na⁺ > Mg²⁺ > F⁻', 'Mg²⁺ > F⁻ > Na⁺', 'F⁻ > Na⁺ > Mg²⁺'], answer: 'D',
        clone: {
          frame: 'The species {ser} all have the same number of electrons. Which is the predicted order when they are arranged in order of decreasing size (largest first)?',
          slots: { ser: { pool: [...ION_TRIPLES.keys()], why: 'Three ions of one isoelectronic set (10, 18 or 36 electrons) listed lowest atomic number, highest, then middle like the guide: with the same electrons, more protons means a smaller ion, so the order is by atomic number, and the three wrong choices are the other orderings the guide uses.' } },
          guide: { ser: 'F⁻, Mg²⁺, and Na⁺' },
          solve: (v) => {
            const [lo, mid, hi] = ION_TRIPLES.get(v.ser);
            return {
              right: `${lo} > ${mid} > ${hi}`,
              wrong: [
                { value: `${lo} > ${hi} > ${mid}`, error: 'the two cations in the wrong order' },
                { value: `${mid} > ${hi} > ${lo}`, error: 'the anion put last, but it has the fewest protons and is largest' },
                { value: `${hi} > ${lo} > ${mid}`, error: 'ordered by charge size, not by protons' },
              ],
              explanation: `All three have the same number of electrons, so the more protons, the stronger the pull and the smaller the ion: ${lo} (fewest protons) is largest and ${hi} (most) is smallest: ${lo} > ${mid} > ${hi}.`,
            };
          },
        },
        style: 'ion-size', p: { mode: 'iso-order', set: [['F', -1], ['Mg', 2], ['Na', 1]] } },
      { ref: 'PQ-22', stem: 'Which ion is the smallest?', choices: ['Al³⁺', 'Na⁺', 'F⁻', 'O²⁻'], answer: 'A',
        clone: {
          frame: 'Which ion is the smallest?',
          slots: { set: { pool: SMALLEST_ION_SETS, choice: true, why: 'Four ions with the same number of electrons (the 10-, 18- and 36-electron sets), listed highest atomic number first like the guide: the smallest is the one with the most protons.' } },
          guide: { set: 'Al³⁺,Na⁺,F⁻,O²⁻' },
          solve: (v) => {
            const ions = v.set.split(','), [s, q] = ISO_CORES.flat().find((x) => spec(x) === ions[0]);
            return {
              right: ions[0],
              wrong: ions.slice(1).map((value) => ({ value, error: 'fewer protons for the same electrons, so a larger ion' })),
              explanation: `All four have ${el(s).z - q} electrons. ${ions[0]} has the most protons (${el(s).z}), so it pulls the electrons in tightest.`,
            };
          },
        },
        style: 'ion-size', explanation: 'All four have 10 electrons. Al³⁺ has the most protons (13), so it pulls the electrons in tightest.' },
      { ref: 'PQ-23', stem: 'What happens when a bromine atom becomes a bromide ion?', choices: ['A positive ion is formed.', 'The bromine nucleus acquires a negative charge.', 'The atomic number of bromine is decreased by one.', 'The bromide ion is then larger than the bromine atom.'], answer: 'D',
        clone: {
          frame: 'What happens when {a} {atom} atom becomes {a} {ion} ion?',
          slots: {
            atom: { pool: [...ANION_NAMES.keys()], why: 'A nonmetal that forms a simple anion (bromine, chlorine, fluorine, iodine, oxygen, sulfur, selenium, nitrogen, phosphorus): in every case the atom gains electrons, the nucleus and atomic number do not change, and the ion is larger, so the same four choices fit.' },
            ion: { from: (v) => ANION_NAMES.get(v.atom)[0], why: 'The name of the anion that atom forms (bromine to bromide).' },
            a: { from: (v) => ('aeiou'.includes(v.atom[0]) ? 'an' : 'a'), why: 'Grammar only: a or an before the name (both names start with the same kind of letter).' },
          },
          guide: { atom: 'bromine', ion: 'bromide', a: 'a' },
          solve: (v) => {
            const [, sym] = ANION_NAMES.get(v.atom);
            return {
              right: `The ${v.ion} ion is then larger than the ${v.atom} atom.`,
              wrong: [
                { value: 'A positive ion is formed.', error: 'an anion is negative: the atom gains electrons' },
                { value: `The ${v.atom} nucleus acquires a negative charge.`, error: 'the nucleus does not change; the extra charge is electrons' },
                { value: `The atomic number of ${v.atom} is decreased by one.`, error: 'the atomic number (protons) does not change' },
              ],
              explanation: `${cap(v.ion)} is ${sym}: the atom GAINS ${/[²³]/.test(sym) ? 'electrons' : 'an electron'}, so the ion is negative and larger than the atom. The nucleus and atomic number do not change.`,
            };
          },
        },
        style: 'ion-size', explanation: 'Bromide is Br⁻: the atom GAINS an electron, so the ion is negative and larger than the atom. The nucleus and atomic number do not change.' },
      { ref: 'PQ-24', stem: 'Which ion has the largest radius?', choices: ['Cl⁻', 'F⁻', 'K⁺', 'Cu²⁺'], answer: 'A',
        clone: {
          frame: 'Which ion has the largest radius?',
          slots: {
            fam: { pool: LARGEST_ION_FAMILIES, choice: true, why: 'The right answer is an anion (Cl⁻ in the guide); the cation with the same electrons and more protons (K⁺) and the anion one period higher in the same group (F⁻) are the first two wrong choices.' },
            tm: { pool: D_CATIONS_SMALL, choice: true, why: 'The third wrong choice in the guide: a small transition-metal cation (Cu²⁺), far smaller than any anion.' },
          },
          guide: { fam: 'Cl|1|K|1|F', tm: 'Cu²⁺' },
          solve: (v) => {
            const [x, qx, cat, qc, up] = v.fam.split('|');
            const X = `${x}${chg(-Number(qx))}`, Up = `${up}${chg(-Number(qx))}`, Ca = `${cat}${chg(Number(qc))}`;
            return {
              right: X,
              wrong: [
                { value: Up, error: 'one period higher in the group, so one fewer energy level' },
                { value: Ca, error: 'same electrons as the anion but more protons, so it is smaller' },
                { value: v.tm, error: 'a small cation: it has lost electrons' },
              ],
              explanation: `${X} and ${Ca} have ${el(x).z + Number(qx)} electrons; ${X} has fewer protons, so it is larger. ${Up} is one period higher (smaller), and ${v.tm} is a small cation.`,
            };
          },
        },
        style: 'ion-size', explanation: 'Cl⁻ and K⁺ have 18 electrons; Cl⁻ has fewer protons, so it is larger. F⁻ is one period higher (smaller), and Cu²⁺ is a small cation.' },
    ],
  },
  {
    id: 't2-ionization', acs: 2, sq: 'SQ-11', title: 'Ionization energy, electronegativity and electron affinity', sections: ['6-5'],
    styles: [styleIonization],
    items: [
      { ref: 'SQ-11', stem: 'Arrange the elements Li, Ne, Na, and Ar in increasing order of first ionization energy.', choices: ['Na < Li < Ar < Ne', 'Li < Na < Ar < Ne', 'Na < Li < Ne < Ar', 'Ar < Ne < Na < Li'], answer: 'A',
        clone: {
          frame: 'Arrange the elements {els} in increasing order of first ionization energy.',
          slots: { els: { pool: [...IE_ORDER_SETS.keys()], why: 'Two elements of one group in neighbouring periods and two of another (a metal group and a noble-gas or halogen group, as Li, Na and Ne, Ar in the guide), written like the guide; each set was checked against real first ionization energies, so the order is down-a-group lower and across-a-period higher, with the same three wrong orders.' } },
          guide: { els: 'Li, Ne, Na, and Ar' },
          solve: (v) => {
            const [Ap, Bp, Aq, Bq, ag, bg] = IE_ORDER_SETS.get(v.els);
            return {
              right: `${Aq} < ${Ap} < ${Bq} < ${Bp}`,
              wrong: [
                { value: `${Ap} < ${Aq} < ${Bq} < ${Bp}`, error: 'the group trend reversed: ionization energy falls down a group' },
                { value: `${Aq} < ${Ap} < ${Bp} < ${Bq}`, error: 'the group trend reversed for the second group' },
                { value: `${Bq} < ${Bp} < ${Aq} < ${Ap}`, error: 'the whole order reversed' },
              ],
              explanation: `First ionization energy falls down a group (${Aq} < ${Ap}, ${Bq} < ${Bp}) and rises across a period, so the ${ag} metals ${Aq} and ${Ap} are lowest and the ${bg}s ${Bq} and ${Bp} are highest: ${Aq} < ${Ap} < ${Bq} < ${Bp}.`,
            };
          },
        },
        style: 'ionization', p: { mode: 'order', set: ['Li', 'Ne', 'Na', 'Ar'] } },
      { ref: 'PQ-25', stem: 'Which element has the highest electronegativity?', choices: ['cesium', 'iodine', 'oxygen', 'lithium'], answer: 'C',
        clone: {
          frame: 'Which element has the highest electronegativity?',
          slots: {
            r: { pool: BIGGEST_EN, choice: true, why: 'The right answer: an element in the top right of the table (fluorine, oxygen, chlorine, nitrogen, bromine; oxygen in the guide).' },
            w1: { pool: NONMETAL_LOW_EN, choice: true, why: 'Wrong choice 1 in the guide: a nonmetal far down its group (iodine), clearly lower in electronegativity.' },
            w2: { pool: METAL_LOW_EN, choice: true, why: 'Wrong choice 2 in the guide: a metal from the far left of the table (lithium, cesium), which holds electrons weakly.' },
            w3: { pool: METAL_LOW_EN, choice: true, why: 'Wrong choice 3 in the guide: another metal from the far left of the table.' },
          },
          guide: { r: 'oxygen', w1: 'iodine', w2: 'lithium', w3: 'cesium' },
          solve: (v) => {
            if (v.w2 === v.w3 || ![v.w1, v.w2, v.w3].every((w) => ENEG(w) < ENEG(v.r))) return null;
            return {
              right: v.r,
              wrong: [
                { value: v.w1, error: 'a nonmetal, but far down its group, so lower' },
                { value: v.w2, error: 'a metal at the far left, which holds electrons weakly' },
                { value: v.w3, error: 'a metal at the far left, which holds electrons weakly' },
              ],
              explanation: `Electronegativity rises toward fluorine (up and right). ${cap(v.r)} (${fx(ENEG(v.r), 2)}) is above ${v.w1} (${fx(ENEG(v.w1), 2)}), ${v.w2} (${fx(ENEG(v.w2), 2)}) and ${v.w3} (${fx(ENEG(v.w3), 2)}).`,
            };
          },
        },
        style: 'ionization', explanation: 'Electronegativity rises toward fluorine (up and right). Oxygen (3.44) is far above iodine (2.66), lithium (0.98) and cesium (0.79).' },
      { ref: 'PQ-26', stem: 'Which element is more electronegative than arsenic and less electronegative than sulfur?', choices: ['chlorine', 'phosphorous', 'tin', 'oxygen'], answer: 'B',
        clone: {
          frame: 'Which element is more electronegative than {X} and less electronegative than {Y}?',
          slots: {
            row: { pool: BETWEEN_ROWS, choice: true, why: 'Three elements with real electronegativities in the order below, between, above (arsenic, phosphorus, sulfur in the guide): exactly one element lies between the two named, so the right answer is unique.' },
            X: { from: (v) => v.row.split('|')[0], why: 'The lower of the two named elements.' },
            Y: { from: (v) => v.row.split('|')[1], why: 'The higher of the two named elements.' },
            a1: { pool: ABOVE_POOL, choice: true, why: 'Wrong choice in the guide: an element more electronegative than the upper named element (chlorine), so too high.' },
            a2: { pool: ABOVE_POOL, choice: true, why: 'Wrong choice in the guide: another element more electronegative than the upper named element (oxygen).' },
            b: { pool: BELOW_POOL, choice: true, why: 'Wrong choice in the guide: a metal less electronegative than the lower named element (tin), so too low.' },
          },
          guide: { row: 'arsenic|sulfur|phosphorus', X: 'arsenic', Y: 'sulfur', a1: 'chlorine', a2: 'oxygen', b: 'tin' },
          solve: (v) => {
            const [x, y, r] = v.row.split('|');
            if (v.a1 === v.a2 || ENEG(v.a1) <= ENEG(y) || ENEG(v.a2) <= ENEG(y) || ENEG(v.b) >= ENEG(x)) return null;
            // The guide prints 'phosphorous' for the element; versions spell it phosphorus.
            const right = v.row === 'arsenic|sulfur|phosphorus' && v.a1 === 'chlorine' && v.a2 === 'oxygen' && v.b === 'tin' ? 'phosphorous' : r;
            return {
              right,
              wrong: [
                { value: v.a1, error: 'more electronegative than the upper element' },
                { value: v.a2, error: 'more electronegative than the upper element' },
                { value: v.b, error: 'less electronegative than the lower element' },
              ],
              explanation: `${cap(x)} ${fx(ENEG(x), 2)} < ${r} ${fx(ENEG(r), 2)} < ${y} ${fx(ENEG(y), 2)}. ${cap(v.a1)} and ${v.a2} are above ${y}; ${v.b} is below ${x}.`,
            };
          },
        },
        style: 'ionization', explanation: 'Arsenic 2.18 < phosphorus 2.19 < sulfur 2.58 (phosphorus is above As and left of S). Chlorine and oxygen are above sulfur; tin is below arsenic.' },
      { ref: 'PQ-27', stem: 'Which equation corresponds to the electron affinity of chlorine?', choices: ['Cl⁻(g) → Cl(g) + e⁻', 'Cl₂(g) + e⁻ → Cl₂⁻(g)', 'Cl(g) → Cl⁺(g) + e⁻', 'Cl(g) + e⁻ → Cl⁻(g)'], answer: 'D',
        clone: {
          frame: 'Which equation corresponds to the electron affinity of {el}?',
          slots: { el: { pool: Object.keys(AFFINITY_ELEMENTS), why: 'A nonmetal that gains one electron as a gaseous atom (chlorine in the guide; fluorine, bromine, iodine and oxygen too): the right equation is the atom gaining one electron, and the wrong ones are the same three slips (the reverse, the diatomic molecule, losing an electron).' } },
          guide: { el: 'chlorine' },
          solve: (v) => {
            const X = AFFINITY_ELEMENTS[v.el];
            return {
              right: `${X}(g) + e⁻ → ${X}⁻(g)`,
              wrong: [
                { value: `${X}⁻(g) → ${X}(g) + e⁻`, error: 'the reverse: removing an electron from the anion' },
                { value: `${X}₂(g) + e⁻ → ${X}₂⁻(g)`, error: 'a molecule gaining an electron: electron affinity is for a single gaseous atom' },
                { value: `${X}(g) → ${X}⁺(g) + e⁻`, error: 'losing an electron is ionization energy, not electron affinity' },
              ],
              explanation: `Electron affinity is the energy change when one gaseous ATOM gains an electron: ${X}(g) + e⁻ → ${X}⁻(g). ${X}(g) → ${X}⁺(g) + e⁻ is ionization energy, ${X}⁻(g) → ${X}(g) + e⁻ is the reverse, and ${X}₂ is a molecule, not an atom.`,
            };
          },
        },
        style: 'ionization', explanation: 'Electron affinity is the energy change when one gaseous ATOM gains an electron: Cl(g) + e⁻ → Cl⁻(g). Cl(g) → Cl⁺(g) + e⁻ is ionization energy.' },
      { ref: 'PQ-28', stem: 'Which pair of elements is listed in order of decreasing first ionization energy?', choices: ['Na, Mg', 'Mg, Al', 'Al, Si', 'Si, P'], answer: 'B',
        clone: {
          frame: 'Which pair of elements is listed in order of decreasing first ionization energy?',
          slots: { win: { pool: IE_DECREASE_WINDOWS, choice: true, why: 'Four neighbouring pairs from one period (Na to P in the guide), written like the guide: ionization energy rises from each element to the next except for exactly one pair, which falls. Checked against real first ionization energies.' } },
          guide: { win: 'Na,Mg|Mg,Al|Al,Si|Si,P' },
          solve: (v) => {
            const pairs = v.win.split('|').map((p) => p.split(',')), drop = pairs.find(([a, b]) => IE(a) > IE(b));
            const f = (p) => p.join(', ');
            const why = { Al: 'aluminum\'s 3p electron is higher in energy and easier to remove than magnesium\'s 3s', B: 'boron\'s 2p electron is higher in energy and easier to remove than beryllium\'s 2s', O: 'oxygen\'s fourth 2p electron has to pair up, and the repulsion makes it easier to remove', S: 'sulfur\'s fourth 3p electron has to pair up, and the repulsion makes it easier to remove' }[drop[1]];
            return {
              right: f(drop),
              wrong: pairs.filter((p) => p !== drop).map((p) => ({ value: f(p), error: 'ionization energy rises from the first element to the second, as the general trend says' })),
              explanation: `Ionization energy usually rises across a period, but ${drop[0]} (${IE(drop[0])} kJ/mol) > ${drop[1]} (${IE(drop[1])}): ${why}.`,
            };
          },
        },
        style: 'ionization', explanation: 'Ionization energy usually rises across a period, but Mg (738 kJ/mol) > Al (578): aluminum\'s 3p electron is higher in energy and easier to remove than magnesium\'s 3s.' },
      { ref: 'PQ-29', stem: 'When the species F⁻, Na⁺, and Ne are arranged in order of increasing energy for the removal of an electron, what is the correct order?', choices: ['F⁻ < Na⁺ < Ne', 'Na⁺ < Ne < F⁻', 'F⁻ < Ne < Na⁺', 'Ne < F⁻ < Na⁺'], answer: 'C',
        clone: {
          frame: 'When the species {ser} are arranged in order of increasing energy for the removal of an electron, what is the correct order?',
          slots: { ser: { pool: [...NOBLE_TRIPLES.keys()], why: 'Three neighbouring isoelectronic species that include the noble gas atom (F⁻, Ne, Na⁺ in the guide; 10, 18 and 36 electrons), listed lowest atomic number, highest, then middle like the guide: with the same electrons, more protons hold them harder, so the order is by atomic number.' } },
          guide: { ser: 'F⁻, Na⁺, and Ne' },
          solve: (v) => {
            const [lo, mid, hi] = NOBLE_TRIPLES.get(v.ser);
            return {
              right: `${lo} < ${mid} < ${hi}`,
              wrong: [
                { value: `${lo} < ${hi} < ${mid}`, error: 'the two with the most protons in the wrong order' },
                { value: `${hi} < ${mid} < ${lo}`, error: 'the order reversed: the most protons hold the electrons hardest' },
                { value: `${mid} < ${lo} < ${hi}`, error: 'the first two in the wrong order' },
              ],
              explanation: `All three have the same number of electrons. More protons hold them harder: ${lo} (fewest) < ${mid} < ${hi} (most).`,
            };
          },
        },
        style: 'ionization', explanation: 'All three have 10 electrons. More protons hold them harder: F⁻ (9) < Ne (10) < Na⁺ (11).' },
      { ref: 'PQ-30', stem: 'The first three ionization energies of an element X are 590, 1145, and 4912 kJ·mol⁻¹. What is the most likely formula for the stable ion of X?', choices: ['X⁺', 'X²⁺', 'X³⁺', 'X⁻'], answer: 'B',
        clone: {
          frame: 'The first three ionization energies of an element X are {ie} kJ·mol⁻¹. What is the most likely formula for the stable ion of X?',
          slots: { ie: { pool: [...IE_TRIPLES.keys()], why: 'The first three ionization energies of a real alkali or alkaline earth metal (calcium in the guide), in kJ per mole: the big jump after the first or second one marks the core, so the ion charge is the number of electrons before the jump, and the choices are the same four formulas.' } },
          guide: { ie: '590, 1145, and 4912' },
          solve: (v) => {
            const k = IE_TRIPLES.get(v.ie), nums = v.ie.replace('and ', '').split(', ').map(Number);
            const formulas = ['X⁺', 'X²⁺', 'X³⁺', 'X⁻'], right = formulas[k - 1];
            return {
              right,
              wrong: formulas.filter((f) => f !== right).map((value) => ({ value, error: value === 'X⁻' ? 'ionization energies describe losing electrons, so the ion is a cation' : 'a different number of electrons removed than the big jump shows' })),
              explanation: `The big jump is between IE${k} (${nums[k - 1]}) and IE${k + 1} (${nums[k]}): the next electron would come from the noble-gas core. X loses ${k === 1 ? 'one electron' : 'two electrons'} and forms ${right}.`,
            };
          },
        },
        style: 'ionization', explanation: 'The big jump is between IE2 (1145) and IE3 (4912): the third electron would come from the noble-gas core. X loses two electrons: X²⁺ (this is calcium).' },
    ],
  },
];
