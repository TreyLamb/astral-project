// ACS guide, Chapter 4 Stoichiometry, pages 47-56: SQ-1..SQ-7, PQ-1..PQ-30.
// Key (p. 56): SQ 1B 2D 3D 4C 5A 6A 7A. PQ 1D 2B 3C 4C 5B 6A 7C 8C 9A 10D 11B 12C 13A 14C 15C 16C 17A 18C 19C
// 20D 21B 22B 23C 24D 25A 26B 27A 28C 29A 30B.
// PQ-1 (limiting-reagent definition) is listed under SQ-1 in the guide; it is filed with the limiting-reactant
// topic here so a balancing drill stays a balancing drill. PQ-6 (a full set of coefficients) sits with SQ-1 for the same reason. The particle pictures (SQ-7, PQ-30) are drawn as figure data, and the particle-after style draws its own.

import { acsMolar, parseFormula, sub, sci, sf, fx, pickN, shuffled, cap, AVOGADRO } from './common.js';

const NA = AVOGADRO;
const M = (f) => acsMolar(f);

// [coef, formula] lists. Every reaction is checked for balance below, so a typo throws at import.
const R = (re, pr, name) => ({ re, pr, name });
const RXNS = [
  R([[2, 'AgI'], [1, 'Na2S']], [[1, 'Ag2S'], [2, 'NaI']]), R([[3, 'CaCl2'], [2, 'Na3PO4']], [[1, 'Ca3(PO4)2'], [6, 'NaCl']]),
  R([[2, 'C7H14O2'], [19, 'O2']], [[14, 'CO2'], [14, 'H2O']]), R([[2, 'NaBr'], [1, 'Cl2']], [[2, 'NaCl'], [1, 'Br2']]),
  R([[2, 'N2H4'], [1, 'N2O4']], [[3, 'N2'], [4, 'H2O']]), R([[2, 'ZnS'], [3, 'O2']], [[2, 'ZnO'], [2, 'SO2']]),
  R([[1, 'CH4'], [2, 'O2']], [[1, 'CO2'], [2, 'H2O']]), R([[3, 'O2'], [4, 'Fe']], [[2, 'Fe2O3']]), R([[1, 'O3'], [1, 'NO']], [[1, 'O2'], [1, 'NO2']]),
  R([[1, 'Ba3N2'], [6, 'H2O']], [[3, 'Ba(OH)2'], [2, 'NH3']]), R([[1, 'PCl5'], [4, 'H2O']], [[1, 'H3PO4'], [5, 'HCl']]),
  R([[3, 'CCl4'], [2, 'SbF3']], [[3, 'CCl2F2'], [2, 'SbCl3']]), R([[1, 'Al2(SO4)3'], [3, 'BaCl2']], [[3, 'BaSO4'], [2, 'AlCl3']]),
  R([[4, 'KO2'], [4, 'CO2'], [2, 'H2O']], [[4, 'KHCO3'], [3, 'O2']]), R([[2, 'KO2'], [2, 'H2O']], [[2, 'KOH'], [1, 'O2'], [1, 'H2O2']]),
  R([[1, 'C3H8'], [5, 'O2']], [[3, 'CO2'], [4, 'H2O']]), R([[2, 'N2O5']], [[4, 'NO2'], [1, 'O2']]), R([[1, 'SnO2'], [2, 'H2']], [[1, 'Sn'], [2, 'H2O']]),
  R([[4, 'FeS'], [7, 'O2']], [[2, 'Fe2O3'], [4, 'SO2']]), R([[3, 'F2'], [1, 'S']], [[1, 'SF6']]), R([[1, 'N2'], [3, 'H2']], [[2, 'NH3']]),
  R([[1, 'CS2'], [3, 'O2']], [[1, 'CO2'], [2, 'SO2']]), R([[4, 'NH3'], [5, 'O2']], [[4, 'NO'], [6, 'H2O']]), R([[2, 'Al'], [1, 'Fe2O3']], [[1, 'Al2O3'], [2, 'Fe']]),
  R([[6, 'Li'], [1, 'N2']], [[2, 'Li3N']]), R([[2, 'C3H8O'], [9, 'O2']], [[6, 'CO2'], [8, 'H2O']]), R([[2, 'PbO'], [1, 'PbS']], [[3, 'Pb'], [1, 'SO2']]),
  R([[3, 'Zn'], [2, 'P']], [[1, 'Zn3P2']]), R([[1, 'TiCl4'], [2, 'H2O']], [[1, 'TiO2'], [4, 'HCl']]), R([[1, 'C2H6O'], [3, 'O2']], [[2, 'CO2'], [3, 'H2O']]),
  R([[1, 'O2'], [2, 'F2']], [[2, 'OF2']]), R([[2, 'H2'], [1, 'O2']], [[2, 'H2O']]), R([[2, 'C2H6'], [7, 'O2']], [[4, 'CO2'], [6, 'H2O']]),
  R([[1, 'C6H12O6'], [6, 'O2']], [[6, 'CO2'], [6, 'H2O']]), R([[2, 'KClO3']], [[2, 'KCl'], [3, 'O2']]), R([[1, 'Fe2O3'], [3, 'CO']], [[2, 'Fe'], [3, 'CO2']]),
  R([[2, 'Al'], [6, 'HCl']], [[2, 'AlCl3'], [3, 'H2']]), R([[4, 'Al'], [3, 'O2']], [[2, 'Al2O3']]), R([[1, 'Mg'], [2, 'HCl']], [[1, 'MgCl2'], [1, 'H2']]),
  R([[1, 'P4'], [5, 'O2']], [[1, 'P4O10']]), R([[2, 'NO'], [1, 'O2']], [[2, 'NO2']]), R([[2, 'C4H10'], [13, 'O2']], [[8, 'CO2'], [10, 'H2O']]),
  R([[3, 'NO2'], [1, 'H2O']], [[2, 'HNO3'], [1, 'NO']]), R([[2, 'SO2'], [1, 'O2']], [[2, 'SO3']]), R([[1, 'CaC2'], [2, 'H2O']], [[1, 'Ca(OH)2'], [1, 'C2H2']]),
  R([[2, 'NaN3']], [[2, 'Na'], [3, 'N2']]), R([[2, 'Fe'], [3, 'Cl2']], [[2, 'FeCl3']]), R([[1, 'Cu'], [2, 'AgNO3']], [[1, 'Cu(NO3)2'], [2, 'Ag']]),
  R([[1, 'Pb(NO3)2'], [2, 'KI']], [[1, 'PbI2'], [2, 'KNO3']]), R([[1, 'Ca3(PO4)2'], [3, 'H2SO4']], [[3, 'CaSO4'], [2, 'H3PO4']]),
  R([[2, 'C8H18'], [25, 'O2']], [[16, 'CO2'], [18, 'H2O']]), R([[1, 'H2'], [1, 'Cl2']], [[2, 'HCl']]), R([[2, 'CO'], [1, 'O2']], [[2, 'CO2']]),
  R([[1, 'Fe3O4'], [4, 'H2']], [[3, 'Fe'], [4, 'H2O']]), R([[1, 'Na2CO3'], [2, 'HCl']], [[2, 'NaCl'], [1, 'H2O'], [1, 'CO2']]),
];
function atoms(side) {
  const t = {};
  for (const [c, f] of side) for (const [k, n] of Object.entries(parseFormula(f))) t[k] = (t[k] ?? 0) + c * n;
  return t;
}
for (const r of RXNS) {
  const a = atoms(r.re), b = atoms(r.pr);
  if (Object.keys(a).length !== Object.keys(b).length || Object.keys(a).some((k) => a[k] !== b[k])) throw new Error(`acsFinal t4: unbalanced ${JSON.stringify(r)}`);
}
const term = ([c, f], show1 = false) => `${c > 1 || show1 ? c : ''}${sub(f)}`;
const eqn = (r) => `${r.re.map((x) => term(x)).join(' + ')} → ${r.pr.map((x) => term(x)).join(' + ')}`;
const blank = (r) => `__${r.re.map(([, f]) => sub(f)).join(' + __')} → __${r.pr.map(([, f]) => sub(f)).join(' + __')}`;
const all = (r) => [...r.re, ...r.pr];
const coefOf = (r, f) => all(r).find((x) => x[1] === f)[0];

// ------------------------------------------------------------------------------------------------
// Balancing

const styleBalance = {
  id: 'balance', title: 'Balancing an equation: the full set of coefficients, or one coefficient',
  ladder: [
    'You need to balance an equation by counting atoms of each element on both sides.',
    'Start with the element that appears in the fewest formulas (often a metal); leave H, O and free elements (O₂, H₂) for last.',
    'Change only COEFFICIENTS, never subscripts. Treat a polyatomic ion that stays intact (PO₄, SO₄) as one unit.',
    'If you end with a fraction (½ O₂), multiply every coefficient by 2.',
    'Finish by checking every element and that the coefficients cannot all be divided by a common number.',
  ],
  gen(h, p) {
    const r = p ? RXNS[p.i] : h.pick(RXNS.filter((x) => all(x).length >= 3));
    const coefs = all(r).map((x) => x[0]);
    const one = p?.one ?? (this.one ?? h.rng() < 0.45);
    if (one) {
      const target = p ? all(r)[p.k] : h.pick(all(r));
      const c = target[0];
      const pool = [...new Set([...coefs, c * 2, c + 1, Math.max(1, c - 1), 1, 2, 3, 4, 6])].filter((x) => x !== c);
      return {
        stem: `What is the coefficient for ${sub(target[1])} when the reaction below is balanced with the smallest whole number coefficients?\n${blank(r)}`,
        right: String(c), wrong: pickN(h, pool.slice(0, 6), 4).map(String),
        explanation: `Balanced: ${all(r).map((x) => term(x, true)).join(', ')}, i.e. ${eqn(r)}. The coefficient for ${sub(target[1])} is ${c}.\nCheck: ${Object.entries(atoms(r.re)).map(([k, n]) => `${k} ${n}`).join(', ')} on each side.`,
      };
    }
    const listOf = (cs) => cs.join(', ');
    const halved = coefs.every((x) => x % 2 === 0) ? null : listOf(coefs.map((x) => (x / 2).toString()));
    const atomsAsCoef = all(r).map(([, f]) => Math.max(...Object.values(parseFormula(f))));
    const wrong = [listOf(coefs.map((x) => x * 2)), halved, listOf(atomsAsCoef), listOf(coefs.map((x, i) => (i === coefs.length - 1 ? x + 1 : x))), listOf(coefs.map((x, i) => (i === 1 ? x + 1 : x)))].filter((w) => w && w !== listOf(coefs));
    return {
      stem: `What are the smallest whole number coefficients for each substance (respectively) in the chemical equation when balanced?\n${blank(r)}`,
      right: listOf(coefs), wrong,
      explanation: `${eqn(r)}.\nAtoms per side: ${Object.entries(atoms(r.re)).map(([k, n]) => `${k} ${n}`).join(', ')}.\n\nA set with fractions is not whole numbers; a set that can be divided by 2 is not the smallest; copying subscripts into coefficients does not balance anything.`,
    };
  },
};

const styleBalanceAll = { ...styleBalance, id: 'balance-all', title: 'Balancing an equation: the full set of coefficients', one: false };
const styleBalanceOne = { ...styleBalance, id: 'balance-one', title: 'Balancing an equation: the coefficient of one substance', one: true };

// ------------------------------------------------------------------------------------------------
// Mole, mass and particle stoichiometry

const ratioLine = (r, a, b) => `${coefOf(r, b)} mol ${sub(b)} per ${coefOf(r, a)} mol ${sub(a)}`;
const styleMoleRatio = {
  id: 'mole-ratio', title: 'Moles of one substance from moles of another',
  ladder: [
    'You need the coefficients of the balanced equation: they are MOLE ratios.',
    'Write the ratio as (coefficient of what you want) ÷ (coefficient of what you have).',
    'Multiply the moles you are given by that ratio.',
    'Sanity check: if the wanted substance has the larger coefficient, the answer must be larger.',
  ],
  gen(h, p) {
    for (let t = 0; t < 30; t++) {
      const r = p ? RXNS[p.i] : h.pick(RXNS);
      const [a, b] = p ? [p.a, p.b] : pickN(h, all(r).map((x) => x[1]), 2);
      if (coefOf(r, a) === coefOf(r, b) && !p) continue;
      const n = p ? p.n : h.pick([0.50, 1.25, 1.75, 2.50, 3.60, 0.340, 8.0, 1.5, 4.20, 0.875]);
      const ans = (n * coefOf(r, b)) / coefOf(r, a);
      const isRe = (f) => r.re.some((x) => x[1] === f);
      const A = `${sf(n, 3)} mol of ${sub(a)}`, B = sub(b);
      const stem = isRe(a) && isRe(b) ? `How many moles of ${B} are necessary to react completely with ${A}?`
        : isRe(a) ? `How many moles of ${B} are formed when ${A} reacts completely?`
          : isRe(b) ? `How many moles of ${B} are needed to produce ${A}?`
            : `How many moles of ${B} are formed along with ${A}?`;
      const fmt = (v) => `${sf(v, 3)} mol`;
      return {
        stem: `${stem}\n${eqn(r)}`,
        right: fmt(ans), wrong: [fmt((n * coefOf(r, a)) / coefOf(r, b)), fmt(n), fmt(n * coefOf(r, b)), fmt(n / coefOf(r, a)), fmt(n * coefOf(r, a) * coefOf(r, b)), fmt(ans * 2), fmt(ans / 2)].filter((w) => w !== fmt(ans)),
        explanation: `${ratioLine(r, a, b)}: ${sf(n, 3)} mol ${sub(a)} × ${coefOf(r, b)}/${coefOf(r, a)} = ${fmt(ans)} ${sub(b)}.\n\nFlipping the ratio, or assuming 1:1, are the two common errors.`,
      };
    }
    return null;
  },
};

const styleMassStoich = {
  id: 'mass-stoich', title: 'Mass of one substance from the mass or moles of another',
  ladder: [
    'You need molar masses (given in a table on the exam), and the coefficients as mole ratios.',
    'Convert what you are given to MOLES first (grams ÷ molar mass of THAT substance).',
    'Use the coefficient ratio to get moles of the substance you want.',
    'Convert to grams with the molar mass of the WANTED substance.',
    'Check the size: a heavier product from the same moles weighs more.',
  ],
  gen(h, p) {
    for (let t = 0; t < 40; t++) {
      const r = p ? RXNS[p.i] : h.pick(RXNS);
      const [a, b] = p ? [p.a, p.b] : pickN(h, all(r).map((x) => x[1]), 2);
      const mode = p?.mode ?? h.pick(['g-g', 'g-g', 'mol-g', 'g-mol']);
      if (!p && (coefOf(r, a) === coefOf(r, b) && h.rng() < 0.5)) continue;
      const amt = p ? p.amt : mode.startsWith('mol') ? h.pick([0.340, 1.75, 2.00, 6.00, 0.125, 0.0500]) : h.pick([1.00, 7.5, 25.0, 365.5, 1.08, 0.476, 12.0, 50.0]);
      const molA = mode.startsWith('mol') ? amt : amt / M(a);
      const molB = (molA * coefOf(r, b)) / coefOf(r, a);
      const wantMol = mode.endsWith('mol');
      const out = (mol) => (wantMol ? mol : mol * M(b));
      const fmt = (v) => (wantMol ? `${sf(v, 3)} mol` : v < 0.1 ? `${sci(v, 3)} g` : `${sf(v, 3)} g`);
      const right = out(molB);
      const wrong = [out(molA), out((molA * coefOf(r, a)) / coefOf(r, b)), wantMol ? (molB * M(b)) : molB, out(molB) * (M(a) / M(b)), mode.startsWith('mol') ? out(molB) / M(b) : out(amt * coefOf(r, b) / coefOf(r, a))].filter((v) => Number.isFinite(v));
      if (wrong.some((v) => Math.abs(v - right) / right < 0.02) && !p) continue;
      const isRe = (f) => r.re.some((x) => x[1] === f);
      const tbl = `Molar mass / g·mol⁻¹: ${[...new Set([a, b])].map((f) => `${sub(f)} ${fx(M(f), M(f) > 100 ? 1 : 2)}`).join(' · ')}`;
      const given = mode.startsWith('mol') ? `${sf(amt, 3)} mol ${sub(a)}` : `${sf(amt, amt >= 100 ? 4 : 3)} g ${sub(a)}`;
      const stem = isRe(b)
        ? `What ${wantMol ? 'amount (mol)' : 'mass (in g)'} of ${sub(b)} is necessary to ${isRe(a) ? `react completely with ${given}` : `produce ${given}`}?`
        : `What ${wantMol ? 'amount (mol)' : 'mass (in g)'} of ${sub(b)} is formed ${isRe(a) ? `by the complete reaction of ${given}` : `along with ${given}`}?`;
      return {
        stem: `${stem} Assume any other reactant is in excess.\n${eqn(r)}\n${tbl}`,
        right: fmt(right), wrong: wrong.map(fmt).filter((w) => w !== fmt(right)),
        explanation: `${mode.startsWith('mol') ? `${sf(molA, 3)} mol ${sub(a)}` : `${given} ÷ ${fx(M(a), 2)} g·mol⁻¹ = ${sf(molA, 4)} mol ${sub(a)}`}.\nRatio ${coefOf(r, b)} ${sub(b)} : ${coefOf(r, a)} ${sub(a)} → ${sf(molB, 4)} mol ${sub(b)}${wantMol ? '' : ` × ${fx(M(b), 2)} g·mol⁻¹ = ${fmt(right)}`}.\n\nSkipping the mole ratio, flipping it, or using the wrong molar mass gives the other choices.`,
      };
    }
    return null;
  },
};

const styleParticleStoich = {
  id: 'particle-stoich', title: 'Number of molecules formed in a reaction',
  ladder: [
    'You need the coefficients as mole ratios and Avogadro\'s number.',
    'Convert what you are given to moles (grams ÷ molar mass).',
    'Use the coefficient ratio to get moles of the product.',
    'Multiply by 6.022 × 10²³ to turn moles into molecules.',
  ],
  gen(h, p) {
    const r = p ? RXNS[p.i] : h.pick(RXNS.filter((x) => x.pr.some(([, f]) => !/^(Fe|Al|Pb|Sn|Cu|Ag|Na)$/.test(f))));
    const b = p ? p.b : h.pick(r.pr.map((x) => x[1]).filter((f) => !/^(Fe|Al|Pb|Sn|Cu|Ag|Na)$/.test(f)));
    const a = p ? p.a : h.pick(r.re.map((x) => x[1]));
    const byMass = p ? p.byMass : h.rng() < 0.5;
    const amt = p ? p.amt : byMass ? h.pick([0.0468, 0.250, 1.50, 3.20, 0.100]) : h.pick([0.34, 0.125, 1.20, 0.0600, 2.5]);
    const molA = byMass ? amt / M(a) : amt;
    const n = ((molA * coefOf(r, b)) / coefOf(r, a)) * NA;
    const f = (v) => `${sci(v, 2)} molecules`;
    return {
      stem: `How many molecules of ${sub(b)} are produced from ${byMass ? `${sf(amt, 3)} g` : `${sf(amt, 2)} mol`} of ${sub(a)} with the other reactants in excess?\n${eqn(r)}${byMass ? `\nMolar mass / g·mol⁻¹: ${sub(a)} ${fx(M(a), 2)}` : ''}`,
      right: f(n), wrong: [f(molA * NA), f((molA * coefOf(r, a) / coefOf(r, b)) * NA), f(n * 2), f(n / 10), f(amt * NA), f(n * 10), f(n * 3)].filter((w) => w !== f(n)),
      explanation: `${byMass ? `${sf(amt, 3)} g ÷ ${fx(M(a), 2)} = ${sci(molA, 3)} mol ${sub(a)}. ` : ''}× ${coefOf(r, b)}/${coefOf(r, a)} = ${sci((molA * coefOf(r, b)) / coefOf(r, a), 3)} mol ${sub(b)}; × 6.022 × 10²³ = ${sci(n, 2)} molecules.`,
    };
  },
};

const HYDRATES = [['Na2SO4', 10], ['CuSO4', 5], ['MgSO4', 7], ['BaCl2', 2], ['CaSO4', 2], ['Na2CO3', 10], ['CoCl2', 6], ['FeSO4', 7], ['ZnSO4', 7], ['NiCl2', 6]];
const styleHydrate = {
  id: 'hydrate', title: 'Water of hydration from the mass lost on heating',
  ladder: [
    'You need molar masses and the idea that heating a hydrate drives off only the water.',
    'Mass of water = mass of hydrate − mass of the anhydrous solid left.',
    'Convert both the water and the anhydrous solid to moles.',
    'n = moles of water ÷ moles of anhydrous solid, rounded to a whole number.',
  ],
  gen(h, p) {
    const [salt, n] = p ? ['Na2SO4', 5] : h.pick(HYDRATES);
    const molS = p ? 0.01 : h.pick([0.0100, 0.0150, 0.0080, 0.0200, 0.0120]);
    const mS = p ? 1.42 : Number((molS * M(salt)).toPrecision(3));
    const mW = p ? 0.90 : Number((molS * n * 18.02).toPrecision(3));
    const total = p ? 2.32 : Number((mS + mW).toFixed(2));
    const right = Math.round((total - mS) / 18.02 / (mS / M(salt)));
    return {
      stem: `A ${fx(total, 2)} g sample of ${sub(salt)}·nH₂O yields ${fx(mS, 2)} g ${sub(salt)} upon heating.\n${sub(salt)}·nH₂O(s) → ${sub(salt)}(s) + nH₂O(g)\nMolar mass / g·mol⁻¹: ${sub(salt)} ${fx(M(salt), 1)}\nWhat is the value of n?`,
      right: String(right), wrong: [2, 3, 4, 5, 6, 7, 8, 10, 12].filter((x) => x !== right && Math.abs(x - right) <= 5).map(String),
      explanation: `Water lost = ${fx(total, 2)} − ${fx(mS, 2)} = ${fx(total - mS, 2)} g = ${fx((total - mS) / 18.02, 4)} mol H₂O.\n${sub(salt)}: ${fx(mS, 2)} ÷ ${fx(M(salt), 1)} = ${fx(mS / M(salt), 4)} mol.\nn = ${fx((total - mS) / 18.02, 4)} ÷ ${fx(mS / M(salt), 4)} ≈ ${right}.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// Limiting reactant

const TWO_RE = RXNS.filter((r) => r.re.length === 2);
function limiting(r, molA, molB) {
  const [[ca, a], [cb, b]] = r.re;
  const extentA = molA / ca, extentB = molB / cb;
  return extentA <= extentB ? { lim: a, ex: b, extent: extentA } : { lim: b, ex: a, extent: extentB };
}
const styleLimitingMoles = {
  id: 'limiting-moles', title: 'Theoretical yield (moles) and excess reactant left over',
  ladder: [
    'You need the balanced equation and the idea of a limiting reactant (the one used up first).',
    'For each reactant, divide its moles by its coefficient: the SMALLER result is the limiting reactant.',
    'Theoretical yield = (moles of limiting reactant) × (product coefficient ÷ limiting coefficient).',
    'Excess left = moles of excess reactant at the start − moles it needs to react with all of the limiting reactant.',
    'The limiting reactant is not always the one with fewer moles: the coefficients decide.',
  ],
  gen(h, p) {
    for (let t = 0; t < 40; t++) {
      const r = p ? RXNS[p.i] : h.pick(TWO_RE);
      const [[ca, a], [cb, b]] = r.re;
      const prod = p ? p.prod : h.pick(r.pr.map((x) => x[1]));
      const molA = p ? p.ma : Number((h.pick([0.30, 0.35, 0.50, 1.5, 2.0, 3.0, 3.50, 4.0, 9.0, 0.90]) * (0.8 + 0.4 * h.rng())).toPrecision(2));
      const molB = p ? p.mb : Number((molA * (cb / ca) * h.pick([0.6, 0.75, 0.8, 1.2, 1.33, 1.5, 1.8])).toPrecision(3));
      const L = limiting(r, molA, molB);
      const ask = p?.ask ?? h.pick(['yield', 'yield', 'excess']);
      const fmt = (v, f) => `${sf(v, 2)} mol${f ? ` ${sub(f)}` : ''}`;
      const yieldOf = (lim) => { const c = coefOf(r, lim); return (r.re.find((x) => x[1] === lim) ? (lim === a ? molA : molB) : 0) * coefOf(r, prod) / c; };
      if (ask === 'yield') {
        const right = L.extent * coefOf(r, prod);
        const wrong = [yieldOf(L.ex), molA * coefOf(r, prod), molB, (L.lim === a ? molA : molB), right * 2, molA + molB, right / 2].filter((v, i, arr) => arr.findIndex((x) => Math.abs(x - v) < 1e-9) === i);
        if (wrong.slice(0, 2).some((v) => Math.abs(v - right) / right < 0.05)) { if (p) break; continue; }
        return {
          stem: `What is the theoretical yield of ${sub(prod)} that can be produced from the reaction of ${sf(molA, 3)} mol ${sub(a)} and ${sf(molB, 3)} mol ${sub(b)}?\n${eqn(r)}`,
          right: fmt(right), wrong: wrong.filter((v) => Math.abs(v - right) / right >= 0.05).map((v) => fmt(v)),
          explanation: `Divide moles by coefficients: ${sub(a)} ${sf(molA, 3)}/${ca} = ${sf(molA / ca, 3)}; ${sub(b)} ${sf(molB, 3)}/${cb} = ${sf(molB / cb, 3)}. The smaller belongs to ${sub(L.lim)}: it is limiting.\nYield = ${sf(L.extent, 3)} × ${coefOf(r, prod)} = ${fmt(right)} ${sub(prod)}.\n\nThe yield from ${sub(L.ex)} would be larger, which is exactly why ${sub(L.ex)} is not limiting.`,
        };
      }
      const need = L.extent * coefOf(r, L.ex);
      const have = L.ex === a ? molA : molB;
      const left = have - need;
      if (left <= 0.001) continue;
      const wrongs = [fmt(left, L.lim), fmt(need, L.ex), fmt(have - L.extent, L.ex), fmt((L.lim === a ? molA : molB) - left > 0 ? (L.lim === a ? molA : molB) - left : left * 2, L.lim), fmt(left * 2, L.ex), fmt(have, L.ex), fmt(need, L.lim)];
      return {
        stem: `What amount of the excess reagent remains when ${sf(molA, 3)} mol ${sub(a)} reacts with ${sf(molB, 3)} mol ${sub(b)}?\n${eqn(r)}`,
        right: fmt(left, L.ex), wrong: wrongs.filter((w) => w !== fmt(left, L.ex)),
        explanation: `Limiting: ${sub(a)} ${sf(molA / ca, 3)} vs ${sub(b)} ${sf(molB / cb, 3)} (moles ÷ coefficient) → ${sub(L.lim)} runs out first.\n${sub(L.ex)} needed = ${sf(L.extent, 3)} × ${coefOf(r, L.ex)} = ${sf(need, 3)} mol; left = ${sf(have, 3)} − ${sf(need, 3)} = ${fmt(left)} ${sub(L.ex)}.`,
      };
    }
    return null;
  },
};

const styleLimitingConcept = {
  id: 'limiting-concept', title: 'Limiting reactant ideas (definition, equimolar mixtures, counting molecules)',
  ladder: [
    'You need the meaning of limiting reactant: the reactant that is used up first and so stops the reaction.',
    'It is NOT simply the reactant with the smallest mass, coefficient or number of moles.',
    'For equal moles of reactants, the one with the LARGER coefficient runs out first.',
    'A substance that does not appear in the equation (an inert gas) never limits anything.',
    'When counting molecules, count what is left of each reactant AND every product molecule made.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['define', 'equimolar', 'equimolar', 'total']);
    if (mode === 'define') {
      return {
        stem: 'The limiting reagent for a given reaction can be recognized because it is the reagent that',
        right: 'would be used up first.', wrong: ['has the smallest coefficient in the balanced equation for the reaction.', 'has the smallest mass in the reaction mixture.', 'is present in the smallest molar quantity.', 'has the largest molar mass.'],
        explanation: 'The limiting reagent is whichever reactant runs out first, which stops the reaction. Smallest mass, smallest coefficient or fewest moles can each point to the wrong reactant once the mole ratio is taken into account.',
      };
    }
    if (mode === 'equimolar') {
      const r = h.pick(TWO_RE.filter((x) => x.re[0][0] !== x.re[1][0]));
      const [[ca, a], [cb, b]] = r.re;
      const inert = h.pick(['argon', 'helium', 'neon']);
      const lim = ca > cb ? a : b;
      const nameF = (f) => sub(f);
      return {
        stem: `Equimolar amounts of ${nameF(a)}, ${nameF(b)} and ${inert} are placed in a reaction chamber. The amount of which substance(s) will determine the amount of ${sub(r.pr[0][1])} produced if the reaction goes to completion?\n${eqn(r)}`,
        right: nameF(lim), wrong: [inert, nameF(lim === a ? b : a), `${nameF(a)} and ${nameF(b)}`],
        explanation: `With equal moles of each, the reactant that needs MORE per reaction (the larger coefficient, ${Math.max(ca, cb)}) runs out first: ${nameF(lim)}. ${cap(inert)} does not react at all.`,
      };
    }
    const r = h.pick(RXNS.filter((x) => x.re.length === 2 && [...x.re, ...x.pr].every(([, f]) => /\d|^[A-Z][a-z]?[A-Z]/.test(f) || f.length > 2)));
    const [[ca, a], [cb, b]] = r.re;
    const k = h.pick([1000, 2000, 5000]);
    const exact = h.rng() < 0.5;
    const na = ca * k, nb = exact ? cb * k : cb * k + h.pick([1, 2]) * k;
    const ext = Math.min(na / ca, nb / cb);
    const leftA = na - ext * ca, leftB = nb - ext * cb;
    const prodTotal = r.pr.reduce((s, [c]) => s + c * ext, 0);
    const total = leftA + leftB + prodTotal;
    const f = (v) => v.toLocaleString('en-US');
    return {
      stem: `How many total molecules will be present when the reaction of ${f(na)} molecules of ${sub(a)} with ${f(nb)} molecules of ${sub(b)} goes to completion?\n${eqn(r)}`,
      right: f(total), wrong: [f(prodTotal), f(na + nb), f(total + k), f(ext), f(prodTotal + na), f(total - k), f(total * 2), f(nb)].filter((w) => w !== f(total)),
      explanation: `Reaction units possible: ${sub(a)} ${f(na)}/${ca} = ${f(na / ca)}, ${sub(b)} ${f(nb)}/${cb} = ${f(nb / cb)}; the smaller, ${f(ext)}, happens.\nProducts: ${r.pr.map(([c, pf]) => `${f(c * ext)} ${sub(pf)}`).join(' + ')}. Left over: ${f(leftA)} ${sub(a)}, ${f(leftB)} ${sub(b)}.\nTotal = ${f(total)} molecules.`,
    };
  },
};

const styleLimitingMass = {
  id: 'limiting-mass', title: 'Limiting reactant from masses: theoretical yield and excess left',
  ladder: [
    'You need molar masses (from the table) and the balanced equation.',
    'Convert EACH reactant mass to moles.',
    'Work out how much product each reactant could make (or divide moles by coefficients): the smaller amount comes from the limiting reactant.',
    'Theoretical yield in grams = moles of product from the limiting reactant × molar mass of the product.',
    'Excess left = starting amount of the other reactant − the amount the limiting reactant uses up.',
  ],
  gen(h, p) {
    for (let t = 0; t < 40; t++) {
      const r = p ? RXNS[p.i] : h.pick(TWO_RE.filter((x) => !x.re.some(([, f]) => f === 'O2' && h.rng() < 0.3)));
      const [[ca, a], [cb, b]] = r.re;
      const prod = p ? p.prod : h.pick(r.pr.map((x) => x[1]));
      const gA = p ? p.ga : Number((h.pick([0.476, 3.00, 4.0, 57.33, 10.0, 25.0, 1.20, 6.50]) * (0.85 + 0.3 * h.rng())).toPrecision(3));
      const molA = gA / M(a);
      const molB0 = molA * (cb / ca) * h.pick([0.55, 0.7, 0.8, 1.25, 1.4, 1.7]);
      const gB = p ? p.gb : Number((molB0 * M(b)).toPrecision(3));
      const molB = gB / M(b);
      const L = limiting(r, molA, molB);
      const ask = p?.ask ?? h.pick(['yield', 'yield', 'excess']);
      const tbl = `Molar mass / g·mol⁻¹: ${[a, b, prod].map((f) => `${sub(f)} ${fx(M(f), M(f) < 100 ? 2 : 1)}`).join(' · ')}`;
      const sA = p ? String(gA) : sf(gA, 3), sB = p ? (p.sf ? gB.toFixed(2) : String(gB)) : sf(gB, 3);
      if (ask === 'yield') {
        const right = L.extent * coefOf(r, prod) * M(prod);
        const other = ((L.lim === a ? molB / cb : molA / ca)) * coefOf(r, prod) * M(prod);
        const oneToOne = (L.lim === a ? molA : molB) * M(prod);
        const sfOf = (x) => String(x).replace('.', '').replace(/^0+/, '').length;
        const nSf = p?.sf ?? 3;
        const fmt = (v) => `${sf(v, nSf)} g`;
        const wrong = [other, oneToOne, right * 2, right / 2, (gA + gB)];
        if (wrong.some((v) => Math.abs(v - right) / right < 0.04)) { if (p) break; continue; }
        return {
          stem: `What is the theoretical yield (in g) of ${sub(prod)} that can be obtained by the reaction of ${sA} g ${sub(a)} and ${sB} g ${sub(b)}?\n${eqn(r)}\n${tbl}`,
          right: fmt(right), wrong: wrong.map(fmt),
          explanation: `${sub(a)}: ${sA} ÷ ${fx(M(a), 2)} = ${sf(molA, 4)} mol (÷ ${ca} = ${sf(molA / ca, 3)}). ${sub(b)}: ${sB} ÷ ${fx(M(b), 2)} = ${sf(molB, 4)} mol (÷ ${cb} = ${sf(molB / cb, 3)}).\n${sub(L.lim)} gives the smaller number: it is limiting.\n${sub(prod)} = ${sf(L.extent, 4)} × ${coefOf(r, prod)} × ${fx(M(prod), 1)} = ${fmt(right)}.\n\nThe yield calculated from ${sub(L.ex)} is the trap: that reactant does not run out.`,
        };
      }
      const need = L.extent * coefOf(r, L.ex);
      const have = L.ex === a ? molA : molB;
      const leftMol = have - need;
      if (leftMol <= 0) continue;
      const molesFirst = h.rng() < 0.5;
      const fmt = (v, f) => (molesFirst ? `${sf(v, 2)} mol ${sub(f)}` : `${sf(v * M(f), 2)} g ${sub(f)}`);
      return {
        stem: `When ${sA} g ${sub(a)} and ${sB} g ${sub(b)} are combined, what is the excess reagent and how much of it remains${molesFirst ? ' (in moles)' : ' (in grams)'}?\n${eqn(r)}\n${tbl}`,
        right: fmt(leftMol, L.ex), wrong: [fmt(leftMol, L.lim), fmt(leftMol * 10, L.ex), fmt(need, L.ex), fmt(have - L.extent, L.ex)],
        explanation: `Moles ÷ coefficients: ${sub(a)} ${sf(molA / ca, 3)}, ${sub(b)} ${sf(molB / cb, 3)} → ${sub(L.lim)} is limiting and ${sub(L.ex)} is in excess.\n${sub(L.ex)} used = ${sf(need, 3)} mol; left = ${sf(have, 4)} − ${sf(need, 4)} = ${sf(leftMol, 2)} mol${molesFirst ? '' : ` = ${sf(leftMol * M(L.ex), 2)} g`}.`,
      };
    }
    return null;
  },
};

// Particle pictures: every molecule is a few touching circles, one fill per element (dark / open), drawn from its formula.
const ASCII_F = (f) => f.replace(/[₀-₉]/g, (c) => String(c.charCodeAt(0) - 0x2080));
function molParts(formula, fillOf) {
  const cnt = parseFormula(ASCII_F(formula));
  const els = Object.keys(cnt);
  const atom = (dx, dy, e) => ({ dx, dy, r: 4.5, fill: fillOf[e] });
  if (Object.values(cnt).reduce((a, b) => a + b, 0) === 2) {
    const two = els.flatMap((e) => Array(cnt[e]).fill(e));
    return [atom(-4, 0, two[0]), atom(4, 0, two[1])];
  }
  const c = els.find((e) => cnt[e] === 1), o = els.find((e) => e !== c);
  const outer = cnt[o] === 3 ? [[0, -6.5], [-7, 3.5], [7, 3.5]] : c === 'C' ? [[-8.5, 0], [8.5, 0]] : [[-6, 5], [6, 5]];
  return [...outer.map(([x, y]) => atom(x, y, o)), atom(0, cnt[o] === 3 ? 0 : -3, c)];
}
const turn = (parts) => parts.map((q) => ({ ...q, dx: q.dy, dy: q.dx }));
/** One box of molecules; counts is [formula, n, parts?] and each kind is dealt half upright, half turned. */
function mixFig(counts, fillOf, W = 150, H = 130) {
  const species = {}, items = [];
  for (const [f, n, custom] of counts) {
    if (n < 1) continue;
    const parts = custom ?? molParts(f, fillOf);
    species[f] = { parts };
    items.push({ sp: f, n: Math.ceil(n / 2) });
    if (n > 1) { species[`${f}|v`] = { parts: turn(parts) }; items.push({ sp: `${f}|v`, n: Math.floor(n / 2) }); }
  }
  return { kind: 'particles', W, H, species, boxes: [{ items }] };
}
const keyFig = (formulas, fillOf, custom = {}) => ({
  kind: 'particles', boxes: [], species: Object.fromEntries(formulas.map((f) => [f, { parts: custom[f] ?? molParts(f, fillOf) }])),
  legend: formulas.map((f) => [f, f]),
});

const NH3_FILL = { N: 'dark', H: 'light' };
const OF_FILL = { O: 'light', F: 'dark' };
// The guide's O₂F₄ picture: two bonded open (O) atoms, each carrying two dark (F) atoms.
const O2F4 = [-9, 9].flatMap((x) => [-8, 8].map((y) => ({ dx: x, dy: y, r: 5, fill: 'dark' }))).concat([-5, 5].map((x) => ({ dx: x, dy: 0, r: 5, fill: 'light' })));
const PARTICLE_RXNS = [
  ['N₂', 'H₂', 'NH₃', 1, 3, 2], ['O₂', 'F₂', 'OF₂', 1, 2, 2], ['O₂', 'H₂', 'H₂O', 1, 2, 2], ['O₂', 'CO', 'CO₂', 1, 2, 2], ['H₂', 'Cl₂', 'HCl', 1, 1, 2],
  ['O₂', 'NO', 'NO₂', 1, 2, 2], ['N₂', 'O₂', 'NO', 1, 1, 2], ['O₂', 'SO₂', 'SO₃', 1, 2, 2], ['Cl₂', 'F₂', 'ClF₃', 1, 3, 2],
];
const styleParticleAfter = {
  id: 'particle-after', title: 'What a particle mixture contains after the reaction is complete',
  ladder: [
    'You need to read a balanced equation as a recipe in molecules.',
    'Count the molecules of each reactant you start with.',
    'Find how many complete "recipes" you can make: each reactant count ÷ its coefficient; the smallest number wins.',
    'Products made = recipes × product coefficient; leftovers = start − what the recipes used.',
    'A correct picture after completion shows the leftover reactant plus the products, with every atom accounted for.',
  ],
  gen(h, p) {
    const [A, B, P, ca, cb, cp] = p ? PARTICLE_RXNS[0] : h.pick(PARTICLE_RXNS);
    for (let t = 0; t < 30; t++) {
      const nA = p ? p.nA : h.int(2, 6), nB = p ? p.nB : h.int(2, 8);
      const k = Math.min(Math.floor(nA / ca), Math.floor(nB / cb));
      if (k < 1 || (nA - k * ca === 0 && nB - k * cb === 0 && h.rng() < 0.7)) continue;
      const lA = nA - k * ca, lB = nB - k * cb, nP = k * cp;
      const desc = (x, y, z) => [z ? `${z} ${P}` : null, x ? `${x} ${A}` : null, y ? `${y} ${B}` : null].filter(Boolean).join(', ') || 'nothing';
      const right = desc(lA, lB, nP);
      const slate = [[lA + ca, lB + cb, nP - cp], [0, 0, nP + (lA ? lA * cp / ca : lB * cp / cb)], [lA, lB, nP / 2], [nA, nB, nP], [lB, lA, nP]];
      const wrong = slate.map((x) => desc(...x)).filter((w) => w !== right && !w.includes('.'));
      const fillOf = { [Object.keys(parseFormula(ASCII_F(A)))[0]]: 'dark', [Object.keys(parseFormula(ASCII_F(B)))[0]]: 'light' };
      const draw = ([x, y, z]) => mixFig([[P, z], [A, x], [B, y]], fillOf);
      const choiceFigs = Object.fromEntries([[right, draw([lA, lB, nP])], ...slate.filter((x) => x.every(Number.isInteger)).map((x) => [desc(...x), draw(x)])]);
      return {
        figure: { kind: 'panels', items: [{ label: 'initial mixture', fig: mixFig([[A, nA], [B, nB]], fillOf) }, { fig: keyFig([A, B, P], fillOf) }] },
        choiceFigs,
        stem: `A reaction mixture starts with ${nA} molecules of ${A} and ${nB} molecules of ${B}.\n${ca > 1 ? ca : ''}${A}(g) + ${cb > 1 ? cb : ''}${B}(g) → ${cp > 1 ? cp : ''}${P}(g)\nWhich mixture would be present after the reaction is complete?`,
        right, wrong,
        explanation: `Each "recipe" uses ${ca} ${A} and ${cb} ${B} and makes ${cp} ${P}. ${A}: ${nA}/${ca} = ${fx(nA / ca, 1)} recipes; ${B}: ${nB}/${cb} = ${fx(nB / cb, 1)}. Only ${k} complete recipes can run.\nMade: ${nP} ${P}. Left: ${lA} ${A} and ${lB} ${B}.\n\nA picture that keeps unreacted molecules of both reactants is not "complete"; one with no leftovers ignores the limiting reactant.`,
      };
    }
    return null;
  },
};

// ------------------------------------------------------------------------------------------------

const idx = (re0, pr0) => RXNS.findIndex((r) => r.re[0][1] === re0 && r.pr[0][1] === pr0);

export const TOPICS_T4 = [
  {
    id: 't4-balance', acs: 4, sq: 'SQ-1', title: 'Balancing equations: the full set of coefficients', sections: ['4-2'],
    styles: [styleBalanceAll],
    items: [
      { ref: 'SQ-1', stem: 'What are the smallest whole number coefficients for each substance (respectively) in the chemical equation when balanced?\n__AgI + __Na₂S → __Ag₂S + __NaI', choices: ['1, 0.5, 0.5, 1', '2, 1, 1, 2', '2, 3, 3, 2', '4, 2, 2, 4'], answer: 'B', style: 'balance-all', p: { i: idx('AgI', 'Ag2S'), one: false } },
      { ref: 'PQ-2', stem: 'What are the coefficients for each substance (respectively) in the chemical reaction when balanced?\n__C₇H₁₄O₂ + __O₂ → __CO₂ + __H₂O', choices: ['2, 21, 14, 14', '2, 19, 14, 14', '2, 19, 7, 7', '1, 10, 7, 7'], answer: 'B', style: 'balance-all', p: { i: idx('C7H14O2', 'CO2'), one: false } },
      { ref: 'PQ-3', stem: 'What are the smallest whole number coefficients for each substance (respectively) in the chemical reaction when balanced?\n__NaBr + __Cl₂ → __NaCl + __Br₂', choices: ['1, 1, 2, 2', '1, 2, 2, 2', '2, 1, 2, 1', '2, 4, 2, 4'], answer: 'C', style: 'balance-all', p: { i: idx('NaBr', 'NaCl'), one: false } },
      { ref: 'PQ-6', stem: 'What are the smallest whole number coefficients for each substance (respectively) in the chemical reaction when balanced?\n__CH₄ + __O₂ → __CO₂ + __H₂O', choices: ['1, 2, 1, 2', '1, 3, 1, 2', '2, 4, 2, 4', '4, 2, 2, 2'], answer: 'A', style: 'balance-all', p: { i: idx('CH4', 'CO2'), one: false } },
    ],
  },
  {
    id: 't4-coefficient', acs: 4, sq: 'SQ-2', title: 'Balancing equations: one coefficient', sections: ['4-2'],
    styles: [styleBalanceOne],
    items: [
      { ref: 'SQ-2', stem: 'What is the coefficient for NaCl when the reaction below is balanced with the smallest whole number coefficients?\n__CaCl₂ + __Na₃PO₄ → __Ca₃(PO₄)₂ + __NaCl', choices: ['1', '2', '3', '6'], answer: 'D', style: 'balance-one', p: { i: idx('CaCl2', 'Ca3(PO4)2'), one: true, k: 3 } },
      { ref: 'PQ-4', stem: 'When this equation is balanced with the smallest set of whole numbers, what is the coefficient for N₂?\n__N₂H₄(g) + __N₂O₄(g) → __N₂(g) + __H₂O(g)', choices: ['1', '2', '3', '4'], answer: 'C', style: 'balance-one', explanation: '2N₂H₄ + N₂O₄ → 3N₂ + 4H₂O. Balance H first (8 H → 4 H₂O), then O (4 O from one N₂O₄), then N: 4 + 2 = 6 N atoms = 3 N₂.' },
      { ref: 'PQ-5', stem: 'What is the coefficient for ZnO when the reaction is balanced with smallest whole number coefficients?\n__ZnS + __O₂ → __ZnO + __SO₂', choices: ['1', '2', '3', '4'], answer: 'B', style: 'balance-one', p: { i: idx('ZnS', 'ZnO'), one: true, k: 2 } },
    ],
  },
  {
    id: 't4-mole-ratio', acs: 4, sq: 'SQ-3', title: 'Mole-to-mole stoichiometry', sections: ['4-4'],
    styles: [styleMoleRatio],
    items: [
      { ref: 'SQ-3', stem: 'Determine the number of moles of carbon dioxide (CO₂) formed when 2.50 mol ethanol (C₂H₆O) undergoes combustion in excess oxygen.\nC₂H₆O(l) + 3O₂(g) → 2CO₂(g) + 3H₂O(g)', choices: ['1.25 mol', '1.67 mol', '2.50 mol', '5.00 mol'], answer: 'D', style: 'mole-ratio', explanation: '2 mol CO₂ form per 1 mol C₂H₆O: 2.50 mol × 2 = 5.00 mol CO₂. 1.25 inverts the ratio; 2.50 assumes 1:1; 1.67 uses the O₂ or H₂O coefficient.' },
      { ref: 'PQ-7', stem: 'How many moles of iron are necessary to react completely with 1.75 mol of oxygen gas?\n3O₂(g) + 4Fe(s) → 2Fe₂O₃(s)', choices: ['1.31 mol', '1.75 mol', '2.33 mol', '5.25 mol'], answer: 'C', style: 'mole-ratio', p: { i: idx('O2', 'Fe2O3'), a: 'O2', b: 'Fe', n: 1.75 } },
      { ref: 'PQ-8', stem: 'What mass of NO₂ is formed by the complete reaction of 2 mol O₃ with excess NO?\nO₃ + NO → O₂ + NO₂\nMolar mass / g·mol⁻¹: O₃ 48.0 · NO₂ 46.0', choices: ['23.0 g', '46.0 g', '92.0 g', '96.0 g'], answer: 'C', style: 'mole-ratio', explanation: '1 mol NO₂ per 1 mol O₃: 2 mol O₃ → 2 mol NO₂ × 46.0 g·mol⁻¹ = 92.0 g. 96.0 g uses the molar mass of O₃.' },
      { ref: 'PQ-9', stem: 'How many moles of Ba₃N₂ are necessary to react completely with 1.5 mol of water?\nBa₃N₂ + 6H₂O → 3Ba(OH)₂ + 2NH₃', choices: ['0.25 mol', '1 mol', '6 mol', '9 mol'], answer: 'A', style: 'mole-ratio', explanation: '1 mol Ba₃N₂ per 6 mol H₂O: 1.5 ÷ 6 = 0.25 mol Ba₃N₂. 9 mol multiplies by 6 instead of dividing.' },
      { ref: 'PQ-10', stem: 'How many moles of water are necessary to react completely with 8.0 mol PCl₅?\nPCl₅ + 4H₂O → H₃PO₄ + 5HCl', choices: ['2.0 mol', '8.0 mol', '16 mol', '32 mol'], answer: 'D', style: 'mole-ratio', explanation: '4 mol H₂O per 1 mol PCl₅: 8.0 × 4 = 32 mol H₂O. 2.0 divides by 4 instead.' },
    ],
  },
  {
    id: 't4-mass-stoich', acs: 4, sq: 'SQ-4', title: 'Mass stoichiometry (grams to grams, moles to grams, molecules)', sections: ['4-4'],
    styles: [styleMassStoich, styleParticleStoich, styleHydrate],
    items: [
      { ref: 'SQ-4', stem: 'What is the mass (in g) of ammonia (NH₃) necessary to produce 0.340 mol NO in the presence of excess oxygen?\n4NH₃ + 5O₂ → 4NO + 6H₂O\nMolar mass / g·mol⁻¹: H₂O 18.02 · NH₃ 17.03 · NO 30.01 · O₂ 32.00', choices: ['1.45 g', '5.21 g', '5.79 g', '10.2 g'], answer: 'C', style: 'mass-stoich', p: { i: idx('NH3', 'NO'), a: 'NO', b: 'NH3', mode: 'mol-g', amt: 0.340 } },
      { ref: 'PQ-11', stem: 'What mass of SbF₃ (179 g·mol⁻¹) is needed to produce 1.00 g of Freon-12, CCl₂F₂ (molar mass = 121 g·mol⁻¹)?\n3CCl₄ + 2SbF₃ → 3CCl₂F₂ + 2SbCl₃', choices: ['0.667 g', '0.986 g', '1.48 g', '2.22 g'], answer: 'B', style: 'mass-stoich', explanation: '1.00 g ÷ 121 = 8.26×10⁻³ mol CCl₂F₂. × 2 SbF₃/3 CCl₂F₂ = 5.51×10⁻³ mol SbF₃ × 179 = 0.986 g.\n1.48 g uses a 1:1 ratio; 2.22 g flips the ratio.' },
      { ref: 'PQ-12', stem: 'What is the theoretical yield of aluminum chloride that could be obtained from 6.00 mol of barium chloride and excess aluminum sulfate?\nAl₂(SO₄)₃ + 3BaCl₂ → 3BaSO₄ + 2AlCl₃\nMolar mass / g·mol⁻¹: AlCl₃ 133.3 · BaCl₂ 208.23 · Al₂(SO₄)₃ 342.15', choices: ['1250 g', '801 g', '534 g', '134 g'], answer: 'C', style: 'mass-stoich', explanation: '6.00 mol BaCl₂ × 2 AlCl₃/3 BaCl₂ = 4.00 mol AlCl₃ × 133.3 g·mol⁻¹ = 533 g (keyed 534 g).\n801 g uses a 1:1 ratio; 1250 g uses the molar mass of BaCl₂.' },
      { ref: 'PQ-13', stem: 'A self-contained breathing apparatus uses potassium superoxide, KO₂, to convert the carbon dioxide and water in exhaled air into oxygen.\n4KO₂(s) + 4CO₂(g) + 2H₂O(g) → 4KHCO₃(s) + 3O₂(g)\nMolar mass / g·mol⁻¹: CO₂ 44.01\nHow many molecules of oxygen gas will be produced from 0.0468 g of carbon dioxide exhaled in a typical breath in excess KO₂ and water?', choices: ['4.8×10²⁰ molecules', '6.4×10²⁰ molecules', '8.5×10²⁰ molecules', '1.9×10²¹ molecules'], answer: 'A', style: 'particle-stoich', p: { i: idx('KO2', 'KHCO3'), a: 'CO2', b: 'O2', byMass: true, amt: 0.0468 } },
      { ref: 'PQ-14', stem: 'If 365.5 g H₂O(l) is combined with excess KO₂, what mass of O₂(g) is expected to be produced?\n2KO₂(s) + 2H₂O(l) → 2KOH(s) + O₂(g) + H₂O₂(l)\nMolar mass / g·mol⁻¹: H₂O 18.02 · O₂ 32.00', choices: ['11.42 g', '162.4 g', '324.7 g', '659.4 g'], answer: 'C', style: 'mass-stoich', explanation: '365.5 g ÷ 18.02 = 20.28 mol H₂O. × 1 O₂/2 H₂O = 10.14 mol O₂ × 32.00 = 324.5 g (keyed 324.7 g).\n659.4 g uses a 1:1 ratio; 162.4 g halves twice.' },
      { ref: 'PQ-15', stem: 'How many water molecules are produced if 0.34 mol of propane, C₃H₈, combusts in excess oxygen?\nC₃H₈(g) + 5O₂(g) → 3CO₂(g) + 4H₂O(g)', choices: ['5.1×10²²', '2.1×10²³', '8.2×10²³', '2.4×10²⁴'], answer: 'C', style: 'particle-stoich', explanation: '0.34 mol C₃H₈ × 4 H₂O/1 C₃H₈ = 1.36 mol H₂O × 6.022×10²³ = 8.2×10²³ molecules.' },
      { ref: 'PQ-16', stem: 'What is the maximum mass (in g) of NO₂ formed when 7.5 g of N₂O₅ are consumed?\n2N₂O₅(g) → 4NO₂(g) + O₂(g)\nMolar mass / g·mol⁻¹: N₂O₅ 108.0 · NO₂ 46.0', choices: ['1.6 g', '3.2 g', '6.4 g', '15 g'], answer: 'C', style: 'mass-stoich', explanation: '7.5 ÷ 108.0 = 0.0694 mol N₂O₅ × 4/2 = 0.139 mol NO₂ × 46.0 = 6.4 g.' },
      { ref: 'PQ-17', stem: 'What mass of Sn is formed by the complete reaction of 1.75 mol H₂ with excess SnO₂?\nSnO₂ + 2H₂ → Sn + 2H₂O\nMolar mass / g·mol⁻¹: Sn 118.7', choices: ['104 g', '527 g', '151 g', '301 g'], answer: 'A', style: 'mass-stoich', explanation: '1.75 mol H₂ × 1 Sn/2 H₂ = 0.875 mol Sn × 118.7 = 104 g. 208 g would use 1:1; 527 g doubles twice.' },
      { ref: 'PQ-18', stem: 'What mass of FeS is necessary to form 1.08 g Fe₂O₃ with excess O₂?\n4FeS + 7O₂ → 2Fe₂O₃ + 4SO₂\nMolar mass / g·mol⁻¹: FeS 87.92 · Fe₂O₃ 159.7', choices: ['0.0136 g', '0.298 g', '1.19 g', '2.16 g'], answer: 'C', style: 'mass-stoich', p: { i: idx('FeS', 'Fe2O3'), a: 'Fe2O3', b: 'FeS', mode: 'g-g', amt: 1.08 } },
      { ref: 'PQ-19', stem: 'A 2.32 g sample of Na₂SO₄·nH₂O yields 1.42 g Na₂SO₄ upon heating.\nNa₂SO₄·nH₂O(s) → Na₂SO₄(s) + nH₂O(g)\nMolar mass / g·mol⁻¹: Na₂SO₄ 142\nWhat is the value of n?', choices: ['2', '3', '5', '10'], answer: 'C', style: 'hydrate', explanation: 'Water lost = 2.32 − 1.42 = 0.90 g ÷ 18.02 = 0.0499 mol. Na₂SO₄: 1.42 ÷ 142 = 0.0100 mol. n = 0.0499 ÷ 0.0100 = 5.' },
    ],
  },
  {
    id: 't4-limiting', acs: 4, sq: 'SQ-5', title: 'Limiting reactant with moles; excess left over', sections: ['4-5'],
    styles: [styleLimitingMoles, styleLimitingConcept],
    items: [
      { ref: 'SQ-5', stem: 'What is the theoretical yield of NO that can be produced from the reaction of 3.50 mol NH₃ and 4.01 mol O₂?\n4NH₃ + 5O₂ → 4NO + 6H₂O', choices: ['3.21 mol', '3.50 mol', '4.46 mol', '5.01 mol'], answer: 'A', style: 'limiting-moles', explanation: 'Moles ÷ coefficient: NH₃ 3.50/4 = 0.875; O₂ 4.01/5 = 0.802. O₂ is limiting.\nNO = 4.01 mol O₂ × 4/5 = 3.21 mol. 3.50 mol is the yield from NH₃ (not limiting).' },
      { ref: 'PQ-1', stem: 'The limiting reagent for a given reaction can be recognized because it is the reagent that', choices: ['has the smallest coefficient in the balanced equation for the reaction.', 'has the smallest mass in the reaction mixture.', 'is present in the smallest molar quantity.', 'would be used up first.'], answer: 'D', style: 'limiting-concept', p: { mode: 'define' } },
      { ref: 'PQ-20', stem: 'A mixture of 9 mol F₂ and 4 mol S are allowed to react.\n3F₂ + S → SF₆\nHow many moles of F₂ remain after 3 mol of S have reacted?', choices: ['3', '2', '1', '0'], answer: 'D', style: 'limiting-moles', explanation: '3 mol S uses 3 × 3 = 9 mol F₂, all of it: 0 mol F₂ remain (1 mol S is left over).' },
      { ref: 'PQ-21', stem: 'What is the maximum amount of ammonia that can be produced when 0.35 mol N₂ reacts with 0.90 mol H₂?\nN₂(g) + 3H₂(g) → 2NH₃(g)', choices: ['0.18 mol NH₃', '0.60 mol NH₃', '0.70 mol NH₃', '1.4 mol NH₃'], answer: 'B', style: 'limiting-moles', explanation: 'N₂ 0.35/1 = 0.35; H₂ 0.90/3 = 0.30: H₂ is limiting. NH₃ = 0.90 × 2/3 = 0.60 mol. 0.70 mol uses N₂, which is in excess.' },
      { ref: 'PQ-22', stem: 'Equimolar amounts of nitrogen, hydrogen, and argon are placed in a reaction chamber. The amount of which substance(s) will determine the amount of ammonia produced in the reaction below if the reaction goes to completion?\nN₂(g) + 3H₂(g) → 2NH₃(g)', choices: ['argon', 'hydrogen', 'nitrogen', 'nitrogen and hydrogen'], answer: 'B', style: 'limiting-concept', explanation: 'With equal moles, hydrogen runs out first because the reaction needs 3 H₂ for every N₂. Argon does not react.' },
      { ref: 'PQ-23', stem: 'How many total molecules will be present when the reaction of 5,000 molecules of CS₂ with 15,000 molecules of O₂ goes to completion?\nCS₂(l) + 3O₂(g) → CO₂(g) + 2SO₂(g)', choices: ['5,000', '10,000', '15,000', '20,000'], answer: 'C', style: 'limiting-concept', explanation: '5,000 CS₂ and 15,000 O₂ are exactly in the 1:3 ratio, so both are used up. Products: 5,000 CO₂ + 10,000 SO₂ = 15,000 molecules.' },
      { ref: 'PQ-24', stem: 'What amount of the excess reagent remains when 0.30 mol NH₃ reacts with 0.40 mol O₂ to produce NO and H₂O?\n4NH₃ + 5O₂ → 4NO + 6H₂O', choices: ['0.10 mol NH₃', '0.10 mol O₂', '0.025 mol NH₃', '0.025 mol O₂'], answer: 'D', style: 'limiting-moles', p: { i: idx('NH3', 'NO'), ma: 0.30, mb: 0.40, prod: 'NO', ask: 'excess' } },
      { ref: 'PQ-25', stem: 'What amount of Al₂O₃ is produced from the reaction of 3.0 mol Al with 2.0 mol Fe₂O₃?\n2Al + Fe₂O₃ → Al₂O₃ + 2Fe', choices: ['1.5 mol', '2.0 mol', '3.0 mol', '6.0 mol'], answer: 'A', style: 'limiting-moles', explanation: 'Al 3.0/2 = 1.5; Fe₂O₃ 2.0/1 = 2.0: Al is limiting. Al₂O₃ = 3.0 × 1/2 = 1.5 mol.' },
      { ref: 'PQ-26', stem: 'What amount of the excess reagent remains when 0.500 mol Li reacts with 0.350 mol N₂?\n6Li(s) + N₂(g) → 2Li₃N(s)', choices: ['0.0833 mol N₂', '0.267 mol N₂', '0.150 mol Li', '0.417 mol Li'], answer: 'B', style: 'limiting-moles', explanation: 'Li 0.500/6 = 0.0833; N₂ 0.350/1 = 0.350: Li is limiting. N₂ used = 0.0833 mol, so 0.350 − 0.0833 = 0.267 mol N₂ remain.' },
    ],
  },
  {
    id: 't4-limiting-mass', acs: 4, sq: 'SQ-6', title: 'Limiting reactant with masses; theoretical yield in grams', sections: ['4-5'],
    styles: [styleLimitingMass],
    items: [
      { ref: 'SQ-6', stem: 'What is the mass (in g) of TiO₂ formed when 0.476 g TiCl₄ are reacted with 0.0501 g H₂O?\nTiCl₄ + 2H₂O → TiO₂ + 4HCl\nMolar mass / g·mol⁻¹: H₂O 18.02 · HCl 36.46 · TiCl₄ 189.7 · TiO₂ 79.88', choices: ['0.111 g', '0.200 g', '0.222 g', '1.13 g'], answer: 'A', style: 'limiting-mass', explanation: 'TiCl₄: 0.476 ÷ 189.7 = 2.51×10⁻³ mol → 0.200 g TiO₂ if it were limiting. H₂O: 0.0501 ÷ 18.02 = 2.78×10⁻³ mol ÷ 2 = 1.39×10⁻³ mol TiO₂ × 79.88 = 0.111 g.\nWater gives less, so it is limiting: 0.111 g. 0.222 g forgets the 2:1 ratio; 0.200 g uses TiCl₄.' },
      { ref: 'PQ-27', stem: 'The combustion of C₃H₈O with O₂ is represented by this equation.\n2C₃H₈O + 9O₂ → 6CO₂ + 8H₂O\nMolar mass / g·mol⁻¹: C₃H₈O 60.1 · O₂ 32.0\nWhen 3.00 g C₃H₈O and 7.38 g O₂ are combined, what is the excess reagent and how many moles of that reagent remain?', choices: ['0.006 mol O₂', '0.24 mol O₂', '0.024 mol C₃H₈O', '0.18 mol C₃H₈O'], answer: 'A', style: 'limiting-mass', explanation: 'C₃H₈O 3.00 ÷ 60.1 = 0.0499 mol (÷ 2 = 0.0250); O₂ 7.38 ÷ 32.0 = 0.2306 mol (÷ 9 = 0.0256). C₃H₈O is limiting.\nO₂ needed = 0.0499 × 9/2 = 0.2246 mol; left = 0.2306 − 0.2246 = 0.006 mol O₂.' },
      { ref: 'PQ-28', stem: 'Consider this reaction for the production of lead.\n2PbO(s) + PbS(s) → 3Pb(s) + SO₂(g)\nMolar mass / g·mol⁻¹: Pb 207.2 · PbO 223.2 · PbS 239.3\nWhat is the theoretical yield of lead that can be obtained by the reaction of 57.33 g PbO and 33.80 g of PbS?', choices: ['43.48 g', '72.75 g', '79.83 g', '87.80 g'], answer: 'C', style: 'limiting-mass', p: { i: idx('PbO', 'Pb'), ga: 57.33, gb: 33.80, prod: 'Pb', ask: 'yield', sf: 4 } },
      { ref: 'PQ-29', stem: 'What amount of excess reagent remains when 4.0 g zinc react with 2.0 g phosphorus?\n3Zn + 2P → Zn₃P₂\nMolar mass / g·mol⁻¹: P 30.97 · Zn 63.39 · Zn₃P₂ 258.1', choices: ['0.70 g P', '1.3 g P', '0.22 g Zn', '4.2 g Zn'], answer: 'A', style: 'limiting-mass', explanation: 'Using the table\'s Zn value (63.39, as printed): Zn 4.0 ÷ 63.39 = 0.0631 mol (÷ 3 = 0.0210); P 2.0 ÷ 30.97 = 0.0646 mol (÷ 2 = 0.0323). Zn is limiting.\nP used = 0.0631 × 2/3 = 0.0421 mol; left = 0.0225 mol × 30.97 = 0.70 g P. (With Zn = 65.39 it is 0.74 g; still the closest choice.)' },
    ],
  },
  {
    id: 't4-particle-limiting', acs: 4, sq: 'SQ-7', title: 'Limiting reactant in particle pictures', sections: ['4-5'],
    styles: [styleParticleAfter],
    items: [
      { ref: 'SQ-7', stem: 'An initial reaction mixture of N₂ and H₂ is shown to the right. Which representation shows what would be present after the reaction is complete?\nN₂(g) + 3H₂(g) → 2NH₃(g)',
        figure: { kind: 'panels', items: [{ label: 'initial mixture', fig: mixFig([['N₂', 6], ['H₂', 8]], NH3_FILL) }, { fig: keyFig(['N₂', 'H₂', 'NH₃'], NH3_FILL) }] },
        choiceFigures: [mixFig([['N₂', 4], ['H₂', 2], ['NH₃', 4]], NH3_FILL), mixFig([['N₂', 5], ['H₂', 5], ['NH₃', 2]], NH3_FILL), mixFig([['N₂', 3], ['NH₃', 5], ['NH', 1]], NH3_FILL), mixFig([['NH₃', 8]], NH3_FILL)],
        choices: ['4 NH₃, 4 N₂, 2 H₂', '2 NH₃, 5 N₂, 5 H₂', '5 NH₃, 3 N₂ and 1 NH molecule', '8 NH₃ and nothing else'], answer: 'A', style: 'particle-after', explanation: 'Each "recipe" uses 1 N₂ + 3 H₂. 8 H₂ makes only 2 complete recipes (6 H₂), using 2 N₂ and making 4 NH₃. Left: 4 N₂ and 2 H₂.\n2 NH₃ with lots of both reactants is not complete; 5 NH₃ would need 15 H₂ and NH is not a product of this reaction; 8 NH₃ ignores the limiting H₂.' },
      { ref: 'PQ-30', stem: 'An initial reaction mixture of O₂ and F₂ is shown to the right. Which representation shows what would be present after the reaction is complete?\nO₂ + 2F₂ → 2OF₂',
        figure: { kind: 'panels', items: [{ label: 'initial mixture', fig: mixFig([['O₂', 4], ['F₂', 4]], OF_FILL) }, { fig: keyFig(['O₂', 'F₂'], OF_FILL) }] },
        choiceFigures: [mixFig([['O₂F₄', 2, O2F4]], OF_FILL), mixFig([['OF₂', 4], ['O₂', 2]], OF_FILL), mixFig([['O₂F₄', 2, O2F4], ['O₂', 2]], OF_FILL), mixFig([['OF₂', 4]], OF_FILL)],
        choices: ['2 large molecules, each with 2 O and 4 F atoms', '4 OF₂ and 2 O₂', '2 large molecules, each with 2 O and 4 F atoms, plus 2 O₂', '4 OF₂ and nothing else'], answer: 'B', style: 'particle-after', explanation: '4 F₂ can make 2 recipes (each uses 2 F₂ and 1 O₂), giving 4 OF₂ and using 2 O₂. 2 O₂ are left over.\nThe "large molecule" pictures have the wrong product formula; "4 OF₂ only" loses the leftover oxygen.' },
    ],
  },
];
