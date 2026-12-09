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

export const TOPICS_T2 = [
  {
    id: 't2-photons', acs: 2, sq: 'SQ-1', title: 'Light: Rydberg transitions and photon energy (E = hν = hc/λ)', sections: ['6-2'],
    styles: [styleRydberg, stylePhoton],
    items: [
      { ref: 'SQ-1', stem: 'What is the wavelength of light (in nm) produced by the electronic transition between levels 4 and 2 of a hydrogen atom?', choices: ['182 nm', '364 nm', '486 nm', '1450 nm'], answer: 'C', style: 'rydberg', p: { hi: 4, lo: 2 } },
      { ref: 'PQ-1', stem: 'What is the energy of a photon with a wavelength (λ) of 656 nm?', choices: ['3.03×10⁻¹⁹ J', '3.03×10⁻²⁸ J', '4.35×10⁻³¹ J', '4.35×10⁻⁴⁰ J'], answer: 'A', style: 'photon', p: { mode: 'E-from-lambda', nm: 656 } },
      { ref: 'PQ-2', stem: 'What is the wavelength of a photon with an energy of 6.51×10⁻¹⁹ J?', choices: ['3.05×10⁻⁹ nm', '305 nm', '1.00×10¹⁵ nm', '4.52×10²⁶ nm'], answer: 'B', style: 'photon', p: { mode: 'lambda-from-E', E: 6.51e-19 } },
      { ref: 'PQ-3', stem: 'When excited, a sodium atom emits a photon of frequency 5.090×10¹⁴ s⁻¹. What is the energy associated with this emission?', choices: ['3.90×10⁻⁵⁰ J', '3.90×10⁻⁴⁸ J', '3.37×10⁻²⁸ J', '3.37×10⁻¹⁹ J'], answer: 'D', style: 'photon', p: { mode: 'E-from-nu', nu: 5.090e14 } },
    ],
  },
  {
    id: 't2-transitions', acs: 2, sq: 'SQ-2', title: 'Absorption and emission: comparing transitions', sections: ['6-2'],
    styles: [styleTransition],
    items: [
      { ref: 'SQ-2', stem: 'In the energy diagram, transitions between energy levels are denoted by arrows. Which transition corresponds to the absorption of the shortest wavelength of light?',
        figure: { kind: 'levels', levels: [{ t: 'E₃', y: 0 }, { t: 'E₂', y: 0.36 }, { t: 'E₁', y: 1 }], arrows: [{ from: 2, to: 0 }, { from: 1, to: 0 }, { from: 0, to: 1 }, { from: 1, to: 2 }], caption: 'Energy increases upward.' },
        choices: ['E₂ to E₁', 'E₂ to E₃', 'E₃ to E₂', 'E₁ to E₃'], answer: 'D', style: 'transition', explanation: 'Absorption means the electron moves UP (an upward arrow): only E₂ to E₃ and E₁ to E₃ qualify.\nThe shortest wavelength is the highest energy, the biggest gap: E₁ to E₃.\nE₂ to E₁ and E₃ to E₂ are emissions (downward).' },
      { ref: 'PQ-4', stem: 'Which electronic transition in a hydrogen atom is associated with the largest emission of energy?', choices: ['n = 2 to n = 1', 'n = 2 to n = 3', 'n = 2 to n = 4', 'n = 3 to n = 2'], answer: 'A', style: 'transition', p: { want: 'the largest emission of energy', pairs: [[2, 1], [2, 3], [2, 4], [3, 2]] } },
      { ref: 'PQ-5', stem: 'Which emission line in the hydrogen spectrum occurs at the highest frequency?', choices: ['n = 3 to n = 1', 'n = 4 to n = 2', 'n = 7 to n = 5', 'n = 10 to n = 8'], answer: 'A', style: 'transition', explanation: 'Highest frequency = highest energy = biggest gap. The gap is proportional to 1/n_low² − 1/n_high²: 3→1 is 0.889, 4→2 is 0.188, 7→5 is 0.020, 10→8 is 0.006. So n = 3 to n = 1.' },
    ],
  },
  {
    id: 't2-quantum-numbers', acs: 2, sq: 'SQ-3', title: 'Quantum numbers and the quantum model of the atom', sections: ['6-3'],
    styles: [styleQuantum, styleConsistentN],
    items: [
      { ref: 'SQ-3', stem: 'Which set is NOT an allowed set of quantum numbers?', choices: ['n = 3, ℓ = 2, mℓ = −1, ms = +½', 'n = 4, ℓ = 0, mℓ = −1, ms = +½', 'n = 3, ℓ = 1, mℓ = −1, ms = −½', 'n = 4, ℓ = 0, mℓ = 0, ms = −½'], answer: 'B', style: 'quantum-numbers', explanation: 'ℓ = 0 allows only mℓ = 0 (mℓ runs from −ℓ to +ℓ), so n = 4, ℓ = 0, mℓ = −1 is not allowed. The other three sets obey ℓ ≤ n − 1 and −ℓ ≤ mℓ ≤ +ℓ.' },
      { ref: 'PQ-6', stem: 'The picture at the right is an early model for the atom. This model differs from the current model because in the current model',
        figure: BOHR,
        choices: ['electrons do not move in orbits.', 'energy levels are not quantized.', 'electron orbits are ellipses, not circles.', 'electrons exhibit only particle-like behavior.'], answer: 'A', style: 'consistent-n', explanation: 'The Bohr model puts electrons on fixed circular orbits. The quantum-mechanical model keeps quantized energy levels but describes electrons as waves occupying orbitals (probability regions), not paths, and electrons show both wave and particle behavior.' },
      { ref: 'PQ-7', stem: 'Which set of quantum numbers is correct and consistent with n = 4?', choices: ['ℓ = 3, mℓ = −3, ms = +½', 'ℓ = 4, mℓ = +2, ms = −½', 'ℓ = 2, mℓ = +3, ms = +½', 'ℓ = 3, mℓ = −3, ms = +1'], answer: 'A', style: 'consistent-n', explanation: 'For n = 4, ℓ can be 0-3; mℓ runs from −ℓ to +ℓ; ms is ±½. ℓ = 3, mℓ = −3, ms = +½ obeys all three. ℓ = 4 is too big, mℓ = +3 needs ℓ ≥ 3, and ms cannot be +1.' },
    ],
  },
  {
    id: 't2-orbitals', acs: 2, sq: 'SQ-4', title: 'Orbital labels from quantum numbers; electrons per orbital', sections: ['6-3'],
    styles: [styleConsistentN],
    items: [
      { ref: 'SQ-4', stem: 'Which type of electron is described by the quantum numbers, n = 3, ℓ = 2, mℓ = 1, and ms = +½?', choices: ['2p', '3p', '3d', '3f'], answer: 'C', style: 'consistent-n', p: { mode: 'label', n: 3, l: 2 } },
      { ref: 'PQ-13', stem: 'What is the maximum number of electrons that can occupy an orbital labeled d_xy?', choices: ['1', '2', '3', '4'], answer: 'B', style: 'consistent-n', explanation: 'Any single orbital holds at most two electrons, with opposite spins (Pauli exclusion principle). d_xy is one of the five d orbitals, so it holds 2.' },
    ],
  },
  {
    id: 't2-valence-config', acs: 2, sq: 'SQ-5', title: 'Electron configurations and valence electrons', sections: ['6-4'],
    styles: [styleValence],
    items: [
      { ref: 'SQ-5', stem: 'What is the electron configuration of the valence electrons for a ground-state Ge atom?', choices: ['4p²', '4s²3d¹⁰4p²', '3d¹⁰4p²', '4s²4p²'], answer: 'D', style: 'valence-config', p: { mode: 'element', s: 'Ge' } },
      { ref: 'PQ-8', stem: 'Which ground state electron configuration is possible for an atom in the second period?', choices: ['1s²2s¹2p¹', '1s²2s²2d¹', '1s²2s¹', '1s²2p⁴'], answer: 'C', style: 'valence-config', explanation: '1s²2s¹ is lithium in its ground state. 1s²2s¹2p¹ promotes an electron before 2s is full (an excited state), there is no 2d subshell, and 1s²2p⁴ skips 2s.' },
      { ref: 'PQ-9', stem: 'What is the valence electron configuration for the element in Period 5, Group 3A?', choices: ['5s²5p¹', '3s²3p⁵', '3s²3p³', '5s²5p³'], answer: 'A', style: 'valence-config', explanation: 'Period 5 means the valence level is n = 5. Group 3A (13) has three valence electrons: 5s²5p¹ (indium).' },
      { ref: 'PQ-10', stem: 'Which species has this ground-state electron arrangement?\n1s²2s²2p⁶3s²3p⁶3d¹⁰', choices: ['Ni', 'Ni²⁺', 'Zn', 'Zn²⁺'], answer: 'D', style: 'valence-config', p: { mode: 'which-species', s: 'Zn', q: 2 } },
    ],
  },
  {
    id: 't2-ion-config', acs: 2, sq: 'SQ-6', title: 'Configurations of ions and transition metals', sections: ['6-4'],
    styles: [styleIonConfig],
    items: [
      { ref: 'SQ-6', stem: 'What is the ground state electron configuration for the Zr²⁺ ion?', choices: ['[Kr] 5s²', '[Kr] 4d²', '[Kr] 5s² 4d²', '[Kr] 5s² 4d⁴'], answer: 'B', style: 'ion-config', p: { s: 'Zr', q: 2 } },
      { ref: 'PQ-11', stem: 'Which electron configuration is impossible?', choices: ['1s²2s²2p⁶3s²3p⁶4s²4d⁵', '1s²2s²2p⁶2d²', '1s²2s²2p⁶3s²3p⁶', '1s²2s²2p⁵3s¹'], answer: 'B', style: 'ion-config', explanation: 'There is no 2d subshell (n = 2 has only s and p), so 1s²2s²2p⁶2d² is impossible. The 4d and 3s¹ choices are excited states but possible; 1s²2s²2p⁶3s²3p⁶ is argon.' },
      { ref: 'PQ-12', stem: 'What is the ground-state electron configuration of the manganese atom, Mn?', choices: ['1s²2s²2p⁶3s²3p⁶4s²4d⁵', '1s²2s²2p⁶3s²3p⁶3d⁷', '1s²2s²2p⁶3s²3p⁶4s²4p⁵', '1s²2s²2p⁶3s²3p⁶3d⁵4s²'], answer: 'D', style: 'ion-config', p: { mode: 'atom', s: 'Mn' } },
    ],
  },
  {
    id: 't2-paramagnetism', acs: 2, sq: 'SQ-7', title: 'Unpaired electrons, paramagnetism and Hund\'s rule', sections: ['6-4'],
    styles: [styleParamagnetic, styleHund],
    items: [
      { ref: 'SQ-7', stem: 'Which atom or ion is paramagnetic in the ground state?', choices: ['Fe³⁺', 'Sc³⁺', 'Zn²⁺', 'Ca'], answer: 'A', style: 'paramagnetic', explanation: 'Fe³⁺ = [Ar] 3d⁵: five unpaired electrons (paramagnetic). Sc³⁺ = [Ar], Zn²⁺ = [Ar] 3d¹⁰, Ca = [Ar] 4s²: all electrons paired.' },
      { ref: 'PQ-14', stem: 'An atom of Fe has two 4s electrons and six 3d electrons. How many unpaired electrons would there be in a Fe²⁺ ion?', choices: ['one', 'two', 'three', 'four'], answer: 'D', style: 'paramagnetic', explanation: 'Fe²⁺ loses the two 4s electrons first, keeping 3d⁶. Five d orbitals: one electron each, then the sixth pairs → four unpaired.' },
      { ref: 'PQ-15', stem: 'Which of these species (is/are) paramagnetic?\nTi⁴⁺     Fe²⁺     Zn', choices: ['Fe²⁺ only', 'Zn only', 'Ti⁴⁺ and Fe²⁺ only', 'Fe²⁺ and Zn only'], answer: 'A', style: 'paramagnetic', explanation: 'Ti⁴⁺ = [Ar] (no unpaired), Fe²⁺ = [Ar] 3d⁶ (four unpaired), Zn = [Ar] 4s²3d¹⁰ (none). Only Fe²⁺.' },
      { ref: 'PQ-16', stem: 'Which of these orbital diagram pairs are equivalent for the ground state p valence electrons of carbon?',
        choiceFigures: [orbitalPair(['↑↓', '', ''], ['↑↑', '', '']), orbitalPair(['↑', '↓', ''], ['↑↑', '', '']), orbitalPair(['↓', '↓', ''], ['↑', '↑', '']), orbitalPair(['↑', '↑', ''], ['↑↓', '', ''])],
        choices: ['[↑↓][  ][  ] and [↑↑][  ][  ]', '[↑][↓][  ] and [↑↑][  ][  ]', '[↓][↓][  ] and [↑][↑][  ]', '[↑][↑][  ] and [↑↓][  ][  ]'], answer: 'C', style: 'hund', explanation: 'Carbon has two 2p electrons. Hund\'s rule puts them in separate orbitals with parallel spins; both-down and both-up are the same ground state, so [↓][↓][ ] and [↑][↑][ ] are equivalent.\nA paired box, opposite spins, or two electrons with the same spin in one box are not the ground state.' },
    ],
  },
  {
    id: 't2-zeff', acs: 2, sq: 'SQ-8', title: 'Effective nuclear charge', sections: ['6-5'],
    styles: [styleZeff],
    items: [
      { ref: 'SQ-8', stem: 'In which atom does a 2p electron experience the greatest effective nuclear charge, Z_eff?', choices: ['B', 'C', 'F', 'N'], answer: 'C', style: 'zeff', explanation: 'All four have their 2p electrons shielded by the same 1s² core. Across period 2 each step adds a proton, so Z_eff is greatest for fluorine (9 protons).' },
      { ref: 'PQ-17', stem: 'The size of metal atoms', choices: ['generally increases progressively from top to bottom in a group in the periodic table.', 'generally increases progressively from left to right in a period.', 'are smaller than those of the corresponding ions.', 'do not change upon losing electrons.'], answer: 'A', style: 'zeff', explanation: 'Atoms grow down a group (more energy levels). They shrink across a period, and a metal atom is larger than its cation.' },
    ],
  },
  {
    id: 't2-radius', acs: 2, sq: 'SQ-9', title: 'Atomic radius trend', sections: ['6-5'],
    styles: [styleRadius, styleZeff],
    items: [
      { ref: 'SQ-9', stem: 'Which atom has the largest atomic radius?', choices: ['K', 'I', 'Rb', 'Sn'], answer: 'C', style: 'atomic-radius', p: { bigger: true, list: ['K', 'I', 'Rb', 'Sn'], right: 'Rb' } },
      { ref: 'PQ-18', stem: 'Which of these elements has the smallest atomic radius?', choices: ['fluorine', 'chlorine', 'bromine', 'iodine'], answer: 'A', style: 'atomic-radius', explanation: 'All four are Group 17. Radius grows down a group, so the smallest is the top one: fluorine.' },
      { ref: 'PQ-19', stem: 'The radii of the ions in this series decreases because\nNa⁺ 0.095 nm, Mg²⁺ 0.065 nm, Al³⁺ 0.050 nm', choices: ['the elements are in the same period.', 'the effective nuclear charge is increasing.', 'the atomic radius of Na decreases from Na to Al.', 'the first ionization energies increase from Na to Al.'], answer: 'B', style: 'zeff', explanation: 'Na⁺, Mg²⁺ and Al³⁺ all have 10 electrons. The only difference is the nuclear charge (11, 12, 13 protons): rising effective nuclear charge pulls the same electrons in tighter.' },
      { ref: 'PQ-20', stem: 'Which of these atoms will be the smallest?', choices: ['Si (Z = 14)', 'P (Z = 15)', 'Ge (Z = 32)', 'As (Z = 33)'], answer: 'B', style: 'atomic-radius', explanation: 'Smallest = furthest up and to the right. P is in period 3 (above Ge and As) and to the right of Si.' },
    ],
  },
  {
    id: 't2-ion-size', acs: 2, sq: 'SQ-10', title: 'Sizes of ions', sections: ['6-5'],
    styles: [styleIonSize],
    items: [
      { ref: 'SQ-10', stem: 'Which pair correctly shows the size difference between the species?', choices: ['Li⁺ > Be²⁺', 'Li⁺ > Na⁺', 'Li⁺ > Li', 'S > S²⁻'], answer: 'A', style: 'ion-size', explanation: 'Li⁺ and Be²⁺ both have 2 electrons; Be²⁺ has more protons, so it is smaller: Li⁺ > Be²⁺.\nLi⁺ is smaller than Na⁺ (fewer levels), a cation is smaller than its atom, and an anion is larger than its atom.' },
      { ref: 'PQ-21', stem: 'The species F⁻, Mg²⁺, and Na⁺ all have the same number of electrons. Which is the predicted order when they are arranged in order of decreasing size (largest first)?', choices: ['F⁻ > Mg²⁺ > Na⁺', 'Na⁺ > Mg²⁺ > F⁻', 'Mg²⁺ > F⁻ > Na⁺', 'F⁻ > Na⁺ > Mg²⁺'], answer: 'D', style: 'ion-size', p: { mode: 'iso-order', set: [['F', -1], ['Mg', 2], ['Na', 1]] } },
      { ref: 'PQ-22', stem: 'Which ion is the smallest?', choices: ['Al³⁺', 'Na⁺', 'F⁻', 'O²⁻'], answer: 'A', style: 'ion-size', explanation: 'All four have 10 electrons. Al³⁺ has the most protons (13), so it pulls the electrons in tightest.' },
      { ref: 'PQ-23', stem: 'What happens when a bromine atom becomes a bromide ion?', choices: ['A positive ion is formed.', 'The bromine nucleus acquires a negative charge.', 'The atomic number of bromine is decreased by one.', 'The bromide ion is then larger than the bromine atom.'], answer: 'D', style: 'ion-size', explanation: 'Bromide is Br⁻: the atom GAINS an electron, so the ion is negative and larger than the atom. The nucleus and atomic number do not change.' },
      { ref: 'PQ-24', stem: 'Which ion has the largest radius?', choices: ['Cl⁻', 'F⁻', 'K⁺', 'Cu²⁺'], answer: 'A', style: 'ion-size', explanation: 'Cl⁻ and K⁺ have 18 electrons; Cl⁻ has fewer protons, so it is larger. F⁻ is one period higher (smaller), and Cu²⁺ is a small cation.' },
    ],
  },
  {
    id: 't2-ionization', acs: 2, sq: 'SQ-11', title: 'Ionization energy, electronegativity and electron affinity', sections: ['6-5'],
    styles: [styleIonization],
    items: [
      { ref: 'SQ-11', stem: 'Arrange the elements Li, Ne, Na, and Ar in increasing order of first ionization energy.', choices: ['Na < Li < Ar < Ne', 'Li < Na < Ar < Ne', 'Na < Li < Ne < Ar', 'Ar < Ne < Na < Li'], answer: 'A', style: 'ionization', p: { mode: 'order', set: ['Li', 'Ne', 'Na', 'Ar'] } },
      { ref: 'PQ-25', stem: 'Which element has the highest electronegativity?', choices: ['cesium', 'iodine', 'oxygen', 'lithium'], answer: 'C', style: 'ionization', explanation: 'Electronegativity rises toward fluorine (up and right). Oxygen (3.44) is far above iodine (2.66), lithium (0.98) and cesium (0.79).' },
      { ref: 'PQ-26', stem: 'Which element is more electronegative than arsenic and less electronegative than sulfur?', choices: ['chlorine', 'phosphorous', 'tin', 'oxygen'], answer: 'B', style: 'ionization', explanation: 'Arsenic 2.18 < phosphorus 2.19 < sulfur 2.58 (phosphorus is above As and left of S). Chlorine and oxygen are above sulfur; tin is below arsenic.' },
      { ref: 'PQ-27', stem: 'Which equation corresponds to the electron affinity of chlorine?', choices: ['Cl⁻(g) → Cl(g) + e⁻', 'Cl₂(g) + e⁻ → Cl₂⁻(g)', 'Cl(g) → Cl⁺(g) + e⁻', 'Cl(g) + e⁻ → Cl⁻(g)'], answer: 'D', style: 'ionization', explanation: 'Electron affinity is the energy change when one gaseous ATOM gains an electron: Cl(g) + e⁻ → Cl⁻(g). Cl(g) → Cl⁺(g) + e⁻ is ionization energy.' },
      { ref: 'PQ-28', stem: 'Which pair of elements is listed in order of decreasing first ionization energy?', choices: ['Na, Mg', 'Mg, Al', 'Al, Si', 'Si, P'], answer: 'B', style: 'ionization', explanation: 'Ionization energy usually rises across a period, but Mg (738 kJ/mol) > Al (578): aluminum\'s 3p electron is higher in energy and easier to remove than magnesium\'s 3s.' },
      { ref: 'PQ-29', stem: 'When the species F⁻, Na⁺, and Ne are arranged in order of increasing energy for the removal of an electron, what is the correct order?', choices: ['F⁻ < Na⁺ < Ne', 'Na⁺ < Ne < F⁻', 'F⁻ < Ne < Na⁺', 'Ne < F⁻ < Na⁺'], answer: 'C', style: 'ionization', explanation: 'All three have 10 electrons. More protons hold them harder: F⁻ (9) < Ne (10) < Na⁺ (11).' },
      { ref: 'PQ-30', stem: 'The first three ionization energies of an element X are 590, 1145, and 4912 kJ·mol⁻¹. What is the most likely formula for the stable ion of X?', choices: ['X⁺', 'X²⁺', 'X³⁺', 'X⁻'], answer: 'B', style: 'ionization', explanation: 'The big jump is between IE2 (1145) and IE3 (4912): the third electron would come from the noble-gas core. X loses two electrons: X²⁺ (this is calcium).' },
    ],
  },
];
