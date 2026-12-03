// ACS guide, Chapter 3 Formula Calculations and the Mole, pages 37-45: SQ-1..SQ-8, PQ-1..PQ-30.
// Key (p. 45): SQ 1D 2D 3D 4C 5B 6C 7D 8C. PQ 1A 2C 3A 4D 5B 6C 7B 8C 9B 10D 11A 12A 13D 14D 15B 16C 17D 18D
// 19D 20A 21C 22B 23D 24C 25D 26C 27B 28C 29B 30B.
// Four keyed values come from rounder constants than the exam table (SQ-3 437.15 vs 437.21, SQ-5 72.0 vs
// 72.06, PQ-5 6.80 vs 6.84 ×10²³, PQ-17 0.9980 vs 1.000 with H = 1.01): those items keep the guide's
// choices and say so in the explanation; every generated sibling uses the exam table (acsMolar).

import { acsMolar, acsMass, parseFormula, sub, sci, sf, fx, pickN, shuffled, cap, list, el, AVOGADRO } from './common.js';

const NA = AVOGADRO;
const M = (f) => acsMolar(f);
const atomsIn = (f) => Object.values(parseFormula(f)).reduce((a, b) => a + b, 0);
const countOf = (f, x) => parseFormula(f)[x] ?? 0;
const mm = (f) => `${fx(M(f), 2)} g·mol⁻¹`;

// Real compounds, named the way a test would name them.
const COMPOUNDS = [
  ['C8H10N4O2', 'caffeine'], ['C8H9NO2', 'acetaminophen'], ['C9H8O4', 'aspirin'], ['C13H18O2', 'ibuprofen'], ['C6H12O6', 'glucose'],
  ['C12H22O11', 'sucrose'], ['C2H6O', 'ethanol'], ['C10H14O4', 'guaifenesin'], ['C10H14N2', 'nicotine'], ['C6H8O6', 'vitamin C (ascorbic acid)'],
  ['CH4N2O', 'urea'], ['C8H18', 'isooctane'], ['C3H8', 'propane'], ['C4H10', 'butane'], ['C8H11N3O3S', '3TC (lamivudine)'],
  ['(NH4)2SO4', 'ammonium sulfate'], ['Na2CO3', 'sodium carbonate'], ['Ca3(PO4)2', 'calcium phosphate'], ['Al2(SO4)3', 'aluminum sulfate'],
  ['Fe2(SO4)3', 'iron(III) sulfate'], ['Ca(NO3)2', 'calcium nitrate'], ['K2Cr2O7', 'potassium dichromate'], ['Mg(OH)2', 'magnesium hydroxide'],
  ['Al2(CO3)3', 'aluminum carbonate'], ['Na3PO4', 'sodium phosphate'], ['(NH4)3PO4', 'ammonium phosphate'], ['K2CO3', 'potassium carbonate'],
  ['H2SO4', 'sulfuric acid'], ['Ca(OH)2', 'calcium hydroxide'], ['NH4NO3', 'ammonium nitrate'], ['CuSO4·5H2O', 'copper(II) sulfate pentahydrate'],
];
const SMALL = [['CO2', 'carbon dioxide'], ['H2O', 'water'], ['NH3', 'ammonia'], ['CH4', 'methane'], ['N2O', 'dinitrogen monoxide'], ['SO2', 'sulfur dioxide'], ['O2', 'oxygen'], ['NO2', 'nitrogen dioxide'], ['C2H6', 'ethane'], ['HCl', 'hydrogen chloride']];
const label = ([f, n]) => `${n} (${sub(f)})`;
const elementsOf = (f) => Object.keys(parseFormula(f));
const isIonic = (f) => /^(\(NH4\)|Na|K|Ca|Mg|Al|Fe|Cu|Li|Ba)/.test(f);
const unitWord = (f) => (isIonic(f) ? 'formula units' : 'molecules');

// ------------------------------------------------------------------------------------------------
// The mole as a counting unit

const styleMoleConcept = {
  id: 'mole-concept', title: 'The mole as a count: same number of particles, different masses',
  ladder: [
    'You need the definition of the mole: 6.022 × 10²³ particles of anything, and molar mass from the periodic table.',
    'A mole is a NUMBER, like a dozen: one mole of anything has the same number of particles.',
    'Different particles have different masses, so one mole of each has a different mass.',
    'To compare atoms in samples of equal mass, convert each to moles (and count atoms per formula).',
    'For "same number of atoms", set the moles equal and convert back to grams of the second element.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['define', 'largest-mass', 'same-atoms', 'same-atoms', 'most-H', 'most-H']);
    if (mode === 'define') {
      const thing = h.pick(['marbles', 'pennies', 'grains of sand', 'oranges']);
      return {
        stem: "Avogadro's number equals the number of",
        right: `atoms in one mole of atoms and ${thing} in one mole of ${thing}.`,
        wrong: ['atoms in one mole of O₂.', 'atoms in one mole of atoms only.', `${thing} in one mole of ${thing} only.`, 'grams in one mole of any substance.'],
        explanation: `Avogadro's number, 6.022 × 10²³, is how many particles are in one mole of ANYTHING: atoms, molecules, or ${thing}.\nOne mole of O₂ molecules contains 2 × 6.022 × 10²³ atoms, so that choice is wrong.`,
      };
    }
    if (mode === 'largest-mass') {
      const big = h.pick(['marshmallows', 'baseballs', 'paper clips', 'grains of rice']);
      const [a, b] = pickN(h, [['Pb', 'lead'], ['Au', 'gold'], ['U', 'uranium'], ['Hg', 'mercury']], 2);
      const mol = h.pick(SMALL);
      return {
        stem: 'Which sample has the largest mass?',
        right: `1 mole of ${big}`, wrong: [`1 mole of ${a[1]} (${a[0]}) atoms`, `1 mole of ${sub(mol[0])} (${mol[1]}) molecules`, 'All of these have the same mass.', `1 mole of ${b[1]} (${b[0]}) atoms`],
        explanation: `Every sample has the same NUMBER of particles (6.022 × 10²³), so the heaviest particle wins. One ${big.replace(/s$/, '')} weighs grams; one atom or molecule weighs about 10⁻²² g. A mole of ${big} has an enormous mass.\nThey are not equal in mass: equal moles means equal numbers, not equal masses.`,
      };
    }
    if (mode === 'same-atoms') {
      const pairs = [['Al', 'Mg'], ['Mg', 'Ca'], ['Na', 'K'], ['Fe', 'Cu'], ['C', 'Si'], ['S', 'O'], ['Ca', 'Fe'], ['Zn', 'Cu'], ['Cu', 'Ag']];
      const [x, y] = p ? [p.x, p.y] : h.pick(pairs);
      const m = p ? p.m : h.pick([4.5, 6.0, 9.0, 10.0, 12.0, 15.0, 18.0, 20.0, 25.0]);
      const right = (m / acsMass(x)) * acsMass(y);
      const f = (v) => `${sf(v, 3)} g of ${y}`;
      return {
        stem: `The number of atoms in ${fx(m, 1)} g of ${el(x).name} is the same as the number of atoms in`,
        right: f(right), wrong: [f(m), f((m / acsMass(y)) * acsMass(x)), f(m * 2), f(m / acsMass(x))],
        explanation: `${fx(m, 1)} g ${x} ÷ ${acsMass(x)} g·mol⁻¹ = ${sf(m / acsMass(x), 4)} mol ${x}. The same number of ${y} atoms is ${sf(m / acsMass(x), 4)} mol × ${acsMass(y)} g·mol⁻¹ = ${sf(right, 3)} g ${y}.\n\nEqual masses do NOT hold equal numbers of atoms: the lighter atom has more of them per gram.`,
      };
    }
    const cands = [['CH4', 'CH₄'], ['HCl', 'HCl'], ['H2', 'H₂'], ['PH3', 'PH₃'], ['NH3', 'NH₃'], ['H2O', 'H₂O'], ['C2H6', 'C₂H₆'], ['H2S', 'H₂S'], ['HF', 'HF'], ['C3H8', 'C₃H₈']];
    const picks = pickN(h, cands, 4);
    const nH = (f) => (10 / M(f)) * countOf(f, 'H');
    const best = picks.reduce((a, b) => (nH(b[0]) > nH(a[0]) ? b : a));
    if (picks.filter((x) => Math.abs(nH(x[0]) - nH(best[0])) / nH(best[0]) < 0.03).length > 1) return null;
    return {
      stem: 'A 10 gram sample of which substance contains the greatest number of hydrogen atoms?',
      right: `10 grams of ${best[1]}`, wrong: picks.filter((x) => x !== best).map((x) => `10 grams of ${x[1]}`),
      explanation: `Moles of H = (10 g ÷ molar mass) × H atoms per formula:\n${picks.map(([f, s]) => `${s}: 10 ÷ ${fx(M(f), 2)} × ${countOf(f, 'H')} = ${fx(nH(f), 3)} mol H`).join('\n')}\nThe most: ${best[1]}. A light molecule rich in hydrogen wins.`,
    };
  },
};

const ATOM_SAMPLES = [['C', 'C'], ['O2', 'O₂'], ['H2', 'H₂'], ['Fe', 'Fe'], ['N2', 'N₂'], ['He', 'He'], ['Cl2', 'Cl₂'], ['Na', 'Na'], ['Al', 'Al'], ['Cu', 'Cu'], ['S', 'S'], ['Ne', 'Ne'], ['Mg', 'Mg'], ['CH4', 'CH₄'], ['H2O', 'H₂O'], ['Pb', 'Pb'], ['Br2', 'Br₂'], ['Li', 'Li']];
const styleCountAtoms = {
  id: 'count-atoms', title: 'Which equal-mass sample has the most (or fewest) atoms',
  ladder: [
    'You need molar masses from the periodic table and that a molecule contains several atoms.',
    'Convert each mass to moles of FORMULA units: grams ÷ molar mass.',
    'Multiply by the number of atoms in one formula (O₂ has 2, CH₄ has 5).',
    'Compare moles of atoms; Avogadro\'s number is the same factor for every sample, so you can skip it.',
  ],
  gen(h, p) {
    const least = p ? p.least : h.rng() < 0.5;
    for (let t = 0; t < 30; t++) {
      const picks = p ? p.picks.map((f) => ATOM_SAMPLES.find((x) => x[1] === f)) : pickN(h, ATOM_SAMPLES, 4);
      const g = p ? 1.00 : h.pick([1.00, 2.00, 5.00, 10.0]);
      const nA = (f) => (g / M(f)) * atomsIn(f);
      const vals = picks.map((x) => nA(x[0]));
      const target = least ? Math.min(...vals) : Math.max(...vals);
      const sorted = [...vals].sort((a, b) => a - b);
      if (!p && (least ? sorted[1] / sorted[0] : sorted[3] / sorted[2]) < 1.15) continue;
      const best = picks[vals.indexOf(target)];
      return {
        stem: `Which sample contains the ${least ? 'least' : 'greatest'} number of atoms?`,
        right: `${fx(g, 2)} g ${best[1]}`, wrong: picks.filter((x) => x !== best).map((x) => `${fx(g, 2)} g ${x[1]}`),
        explanation: `Moles of atoms = (${fx(g, 2)} g ÷ molar mass) × atoms per formula:\n${picks.map(([f, s]) => `${s}: ${fx(g, 2)} ÷ ${fx(M(f), 2)} × ${atomsIn(f)} = ${fx(nA(f), 4)} mol`).join('\n')}\nThe ${least ? 'fewest' : 'most'}: ${best[1]}.${picks.some(([f]) => atomsIn(f) > 1) ? ' Remember a diatomic molecule counts two atoms.' : ''}`,
      };
    }
    return null;
  },
};

// ------------------------------------------------------------------------------------------------
// Mass ↔ moles ↔ particles

const styleParticles = {
  id: 'particles', title: 'Number of atoms, molecules or ions in a mass of substance',
  ladder: [
    'You need molar mass, Avogadro\'s number (6.022 × 10²³ mol⁻¹) and the subscripts in the formula.',
    'Convert the mass to grams if it is given in mg, then divide by the molar mass to get moles of the compound.',
    'Multiply by Avogadro\'s number to get formula units (molecules).',
    'If the question asks for one kind of atom or ion, multiply by how many there are in one formula unit.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['molecules', 'atoms-of', 'ions', 'element-atoms']);
    if (mode === 'element-atoms') {
      const [x, item] = p ? [p.x, p.item] : h.pick([['Al', 'a sample of aluminum foil'], ['Si', 'a typical silicon chip'], ['Cu', 'a copper wire'], ['Au', 'a gold flake'], ['Fe', 'an iron filing'], ['Ag', 'a silver flake']]);
      const g = p ? p.g : Number(sci(h.pick([2.3e-4, 1.50, 5.6e-3, 0.250, 3.8e-5, 12.5]), 2));
      const n = (g / acsMass(x)) * NA;
      return {
        stem: `${cap(item)} has a mass of ${sci(g, 3).replace(/\.0+e/, 'e')} g. Assuming it is pure ${el(x).name}, how many ${el(x).name} atoms are in it?`,
        right: sci(n, 2), wrong: [sci(g / acsMass(x), 2), sci(g * acsMass(x) * NA, 2), sci((g / acsMass(x)) / NA, 2), sci(g * NA, 2)],
        explanation: `${g} g ÷ ${acsMass(x)} g·mol⁻¹ = ${sci(g / acsMass(x), 3)} mol; × 6.022 × 10²³ atoms·mol⁻¹ = ${sci(n, 3)} atoms.`,
      };
    }
    const pool = mode === 'ions' ? COMPOUNDS.filter(([f]) => /^(Na|K|Ca|Mg|Al|Fe|\(NH4\))/.test(f) && !f.includes('·')) : [...COMPOUNDS, ...SMALL];
    const c = p ? [p.f, p.name] : h.pick(pool);
    const [f, nm] = c;
    const useMg = p ? p.mg : h.rng() < 0.4;
    const mass = p ? p.m : useMg ? h.pick([95.0, 200., 325., 500., 81.0, 250.]) : h.pick([1.50, 25.0, 10.0, 4.50, 12.5, 50.0, 3.20]);
    const g = useMg ? mass / 1000 : mass;
    const mol = g / M(f);
    const given = `${useMg ? `${fx(mass, mass % 1 ? 1 : 0)}${mass % 1 ? '' : '.'} mg` : `${fx(mass, mass < 10 ? 2 : 1)} g`}`;
    if (mode === 'molecules') {
      const right = mol * NA;
      return {
        stem: `A sample contains ${given} of ${nm}, ${sub(f)}. How many ${sub(f)} ${unitWord(f)} are in the sample? (Molar mass of ${sub(f)} = ${mm(f)})`,
        right: `${sci(right, 3)} molecules`.replace(' molecules', ''), wrong: [sci(g / M(f) / NA, 3), sci(g * M(f) * NA, 3), sci(mass * NA / M(f), 3), sci((g * NA) / 1, 3)].filter((x) => x !== sci(right, 3)),
        explanation: `${given} = ${sf(g, 3)} g. Moles = ${sf(g, 3)} g ÷ ${fx(M(f), 2)} g·mol⁻¹ = ${sci(mol, 3)} mol.\nMolecules = ${sci(mol, 3)} mol × 6.022 × 10²³ mol⁻¹ = ${sci(right, 3)}.${useMg ? '\n\nForgetting to convert mg to g is the trap: it makes the answer 1000 times too big.' : ''}`,
      };
    }
    if (mode === 'ions') {
      const ion = f.startsWith('(NH4)') ? 'NH4' : f.match(/^[A-Z][a-z]?/)[0];
      const per = ion === 'NH4' ? Number((f.match(/^\(NH4\)(\d)/) ?? [0, 1])[1]) : countOf(f, ion);
      const right = mol * per * NA;
      const ionName = { Na: 'sodium', K: 'potassium', Ca: 'calcium', Mg: 'magnesium', Al: 'aluminum', Fe: 'iron(III)', NH4: 'ammonium' }[ion];
      return {
        stem: `How many ${ionName} ions are in ${given} of ${sub(f)}? (Molar mass of ${sub(f)} = ${mm(f)})`,
        right: `${sci(right, 3)} ions`, wrong: [`${sci(mol * NA, 3)} ions`, `${sci(right / 1000, 3)} ions`, `${sci(mol * per, 3)} ions`, `${sci(right * 2, 3)} ions`].filter((x) => x !== `${sci(right, 3)} ions`),
        explanation: `${sf(g, 3)} g ÷ ${fx(M(f), 2)} g·mol⁻¹ = ${sci(mol, 3)} mol ${sub(f)}. Each formula unit has ${per} ${ionName} ion${per > 1 ? 's' : ''}: ${sci(mol, 3)} × ${per} × 6.022 × 10²³ = ${sci(right, 3)} ions.\n\nForgetting the subscript gives the number of formula units, not ions.`,
      };
    }
    const x = p ? p.x : h.pick(elementsOf(f).filter((e) => countOf(f, e) > 1) .concat(elementsOf(f)).slice(0, 2));
    const per = countOf(f, x);
    const right = mol * per * NA;
    return {
      stem: `${given} of ${nm} contains ____ ${el(x).name} atoms. (Molar mass of ${sub(f)} = ${mm(f)})`,
      right: sci(right, 3), wrong: [sci(mol * NA, 3), sci(right * 2, 3), sci(mol * per, 3), sci(right * atomsIn(f) / per, 3), sci(g * NA * per, 3), sci(right / 2, 3)],
      explanation: `${sf(g, 3)} g ÷ ${fx(M(f), 2)} = ${sci(mol, 3)} mol ${sub(f)}; each contains ${per} ${x}: × ${per} × 6.022 × 10²³ = ${sci(right, 3)} ${x} atoms.`,
    };
  },
};

const styleMolarFromParticles = {
  id: 'molar-from-particles', title: 'Molar mass or identity from the mass of a number of molecules',
  ladder: [
    'You need Avogadro\'s number and the definition of molar mass (grams per mole).',
    'Convert the number of molecules to moles: molecules ÷ 6.022 × 10²³.',
    'Molar mass = grams ÷ moles. For a single molecule, multiply its mass by Avogadro\'s number.',
    'Compare the molar mass you find with the molar masses of the choices (or solve for the unknown subscript).',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['one-molecule', 'identify', 'identify', 'subscript']);
    if (mode === 'one-molecule') {
      const target = h.pick([50, 100, 150, 200, 250, 300]);
      const g1 = Number(((target * (0.97 + 0.06 * h.rng())) / NA).toPrecision(2));
      const choices = [50, 100, 150, 200, 250, 300, 350].filter((x) => x !== target);
      return {
        stem: `A single molecule of a certain compound has a mass of ${sci(g1, 2)} g. Which value comes closest to the mass of a mole of this compound?`,
        right: `${target} g·mol⁻¹`, wrong: pickN(h, choices.filter((x) => Math.abs(x - target) <= 150), 3).map((x) => `${x} g·mol⁻¹`),
        explanation: `Mass of one mole = mass of one molecule × 6.022 × 10²³ = ${sci(g1, 2)} × 6.022 × 10²³ ≈ ${sf(g1 * NA, 3)} g·mol⁻¹, closest to ${target}.`,
      };
    }
    if (mode === 'subscript') {
      const [X, Y, ns, base] = p ? ['Xe', 'F', [2, 4, 6], 'XeF'] : h.pick([['Xe', 'F', [2, 4, 6], 'XeF'], ['S', 'F', [2, 4, 6], 'SF'], ['P', 'Cl', [3, 5], 'PCl'], ['I', 'F', [3, 5, 7], 'IF'], ['Cl', 'F', [1, 3, 5], 'ClF'], ['Br', 'F', [1, 3, 5], 'BrF']]);
      const n = p ? 4 : h.pick(ns);
      const molecules = p ? 9.03e20 : Number(sci(h.pick([9.03, 4.52, 1.20, 6.02, 2.41, 3.61]) * 1e20, 3));
      const mol = molecules / NA;
      const g = p ? 0.311 : Number((mol * M(`${X}${Y}${n}`)).toPrecision(3));
      return {
        stem: `A sample of a compound of ${el(X).name} and ${el(Y).name} contains molecules of a single type; ${base}ₙ, where n is a whole number. If ${sci(molecules, 3)} of these ${base}ₙ molecules have a mass of ${g} g, what is the value of n?`,
        right: String(n), wrong: ['1', '2', '3', '4', '5', '6', '7', '8'].filter((x) => x !== String(n)).slice(0, 4).concat([String(n + 2)]),
        explanation: `Moles = ${sci(molecules, 3)} ÷ 6.022 × 10²³ = ${sci(mol, 3)} mol. Molar mass = ${g} g ÷ ${sci(mol, 3)} mol = ${sf(g / mol, 3)} g·mol⁻¹.\n${sf(g / mol, 3)} − ${acsMass(X)} (${X}) = ${sf(g / mol - acsMass(X), 3)}, and ÷ ${acsMass(Y)} (${Y}) = ${fx((g / mol - acsMass(X)) / acsMass(Y), 1)} ≈ ${n}.`,
      };
    }
    const pool = [...SMALL, ['C2H6O', 'ethanol'], ['C3H8', 'propane'], ['HCN', 'hydrogen cyanide'], ['H2S', 'hydrogen sulfide'], ['CO', 'carbon monoxide'], ['NO', 'nitrogen monoxide'], ['C6H6', 'benzene']];
    const opts = p ? p.opts.map((f) => [f]) : pickN(h, pool, 4);
    const right = p ? [p.right] : h.pick(opts);
    const molecules = p ? 4.67e16 : Number(sci(h.pick([4.67, 2.35, 8.12, 1.06, 6.40]) * 10 ** h.int(15, 19), 3));
    const g = p ? 3.41e-6 : Number(((molecules / NA) * M(right[0])).toPrecision(3));
    if (!p && opts.some((o) => o !== right && Math.abs(M(o[0]) - M(right[0])) < 1.5)) return null;
    return {
      stem: `A ${sci(g, 3)} g sample is known to contain ${sci(molecules, 3)} molecules. What is this compound?`,
      right: sub(right[0]), wrong: opts.filter((o) => o[0] !== right[0]).map((o) => sub(o[0])),
      explanation: `Moles = ${sci(molecules, 3)} ÷ 6.022 × 10²³ = ${sci(molecules / NA, 3)} mol. Molar mass = ${sci(g, 3)} g ÷ ${sci(molecules / NA, 3)} mol = ${sf(g / (molecules / NA), 3)} g·mol⁻¹.\nThat matches ${sub(right[0])} (${fx(M(right[0]), 2)} g·mol⁻¹).`,
    };
  },
};

const styleMolarMass = {
  id: 'molar-mass', title: 'Molar mass of a formula with parentheses or a hydrate',
  ladder: [
    'You need average atomic masses from the periodic table and how to count atoms in a formula.',
    'A subscript after a parenthesis multiplies EVERY atom inside the parentheses.',
    'For a hydrate, add the mass of the water molecules shown after the dot (5H₂O = 5 × 18.02).',
    'Multiply each element\'s count by its atomic mass and add them all.',
  ],
  gen(h) {
    const pool = ['K3Fe(C2O4)3', 'Ca3(PO4)2', 'Al2(SO4)3', 'Fe2(SO4)3', '(NH4)2SO4', 'Mg3(PO4)2', 'Ca(NO3)2', 'Al(NO3)3', '(NH4)3PO4', 'Ba(OH)2', 'Cu(NO3)2', 'Fe(NO3)3', 'Al2(CO3)3', 'Na2Cr2O7', 'K4Fe(CN)6', 'CuSO4·5H2O', 'MgSO4·7H2O', 'Na2CO3·10H2O', 'Co(NO3)2·6H2O', 'Cr2(SO4)3',
      'Ni(NO3)2', 'Zn3(PO4)2', 'Pb(NO3)2', 'Sr(OH)2', 'Mg(ClO4)2', 'Ca(C2H3O2)2', 'NH4H2PO4', '(NH4)2Cr2O7', 'Fe(OH)3', 'Al(OH)3', 'Ba3(PO4)2', 'KAl(SO4)2·12H2O', 'Na2B4O7·10H2O', 'BaCl2·2H2O'];
    const f = h.pick(pool);
    const right = M(f);
    const noParen = M(f.replace(/\(([^)]+)\)\d+/g, '$1').replace(/·.*/, ''));
    const firstOnce = (() => { const c = parseFormula(f); const first = Object.keys(c)[0]; return right - (c[first] - 1) * acsMass(first); })();
    const eachOnce = Object.keys(parseFormula(f)).reduce((s, k) => s + acsMass(k), 0);
    const noWater = f.includes('·') ? M(f.split('·')[0]) : null;
    const lastOnly = M(f.replace(/(([^)]+))(d+)/g, (_, inner, n) => inner + n).replace(/·.*/, ''));
    const wrong = [noParen, firstOnce, eachOnce, noWater, right + 16.00, lastOnly, right - acsMass(Object.keys(parseFormula(f)).pop())].filter((x) => x != null && Math.abs(x - right) > 0.5).map((x) => `${fx(x, 2)} g·mol⁻¹`);
    const c = parseFormula(f);
    return {
      stem: `What is the molar mass of ${sub(f)}?`, right: `${fx(right, 2)} g·mol⁻¹`, wrong,
      explanation: `Count every atom: ${Object.entries(c).map(([k, n]) => `${n} ${k}`).join(', ')}.\n${Object.entries(c).map(([k, n]) => `${n} × ${acsMass(k)}`).join(' + ')} = ${fx(right, 2)} g·mol⁻¹.\n\nForgetting to multiply through the parentheses${f.includes('·') ? ' or leaving out the water of hydration' : ''} gives one of the wrong choices.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// Mass or moles of one element in a compound

const styleElementMass = {
  id: 'element-mass', title: 'Mass or moles of one element in a sample of a compound',
  ladder: [
    'You need molar masses, Avogadro\'s number and the mole ratio of element to compound from the formula.',
    'Get MOLES of the compound first (from grams ÷ molar mass, or molecules ÷ Avogadro\'s number).',
    'Multiply by the subscript of the element: moles of element per mole of compound.',
    'Convert moles of the element to grams with the ELEMENT\'s atomic mass, not the compound\'s molar mass.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['from-moles', 'from-grams', 'from-molecules', 'moles-atoms', 'element-from-element', 'mass-of-element']);
    if (mode === 'mass-of-element') {
      const x = h.pick(['Zn', 'Cu', 'Fe', 'Al', 'Mg', 'Ca', 'Na', 'Ag', 'Pb', 'S']);
      const n = h.pick([1.75, 0.250, 2.40, 0.0625, 3.15, 0.880]);
      return {
        stem: `What is the mass of ${sf(n, 3)} moles of ${x}?`, right: `${sf(n * acsMass(x), 3)} g`,
        wrong: [`${sf(n / acsMass(x), 3)} g`, `${sf(acsMass(x), 3)} g`, `${sf(acsMass(x) / n, 3)} g`, `${sf(n * acsMass(x) * 2, 3)} g`],
        explanation: `Mass = moles × molar mass = ${n} mol × ${acsMass(x)} g·mol⁻¹ = ${sf(n * acsMass(x), 3)} g.`,
      };
    }
    const [f, nm] = p ? [p.f, p.name] : h.pick(COMPOUNDS.filter(([ff]) => !ff.includes('·')));
    const x = p ? p.x : h.pick(elementsOf(f));
    const per = countOf(f, x);
    if (mode === 'moles-atoms') {
      const n = p ? p.n : h.pick([2, 3, 4, 5, 6, 0.5, 1.5, 0.25]);
      const right = n * per;
      return {
        stem: `How many moles of ${el(x).name} atoms are in ${n} moles of ${sub(f)}?`,
        right: String(Number(right.toPrecision(3))), wrong: [n, per, n * atomsIn(f), right * 2, n + per, right / 2].map((v) => String(Number(v.toPrecision(3)))).filter((v) => v !== String(Number(right.toPrecision(3)))),
        explanation: `Each ${sub(f)} contains ${per} ${x}. ${n} mol × ${per} = ${Number(right.toPrecision(3))} mol of ${x} atoms.${f.includes('(') ? ' Count through the parentheses.' : ''}`,
      };
    }
    if (mode === 'element-from-element') {
      const [y] = pickN(h, elementsOf(f).filter((e) => e !== x), 1);
      if (!y) return null;
      const gx = Number(sf(h.pick([1.008, 3.024, 2.50, 12.0, 0.640, 5.00]) * per, 4));
      const molX = gx / acsMass(x);
      const molY = (molX * countOf(f, y)) / per;
      return {
        stem: `A sample of ${nm} (${sub(f)}) contains ${sf(gx, 4)} g of ${el(x).name}. How many moles of ${el(y).name} are in the sample?`,
        right: sf(molY, 4), wrong: [sf(molX, 4), sf((molX * per) / countOf(f, y), 4), sf(gx / M(f), 4), sf(molY * acsMass(y), 4), sf(molX * countOf(f, y), 4), sf(gx / acsMass(y), 4)],
        explanation: `${gx} g ${x} ÷ ${acsMass(x)} = ${sf(molX, 4)} mol ${x}. The formula has ${per} ${x} for every ${countOf(f, y)} ${y}: ${sf(molX, 4)} × ${countOf(f, y)}/${per} = ${sf(molY, 4)} mol ${y}.`,
      };
    }
    let molC, given;
    if (mode === 'from-moles') {
      molC = p ? p.n : h.pick([0.500, 0.250, 1.25, 7.43e-4, 2.40e-3, 0.0800]);
      given = `${molC < 0.01 ? sci(molC, 3) : sf(molC, 3)} mol of ${nm} (${sub(f)})`;
    } else if (mode === 'from-grams') {
      const mg = p ? p.mg : h.rng() < 0.5;
      const m = p ? p.m : mg ? h.pick([200., 325., 500., 81.0, 650.]) : h.pick([25.5, 10.0, 4.50, 50.0, 2.00]);
      molC = (mg ? m / 1000 : m) / M(f);
      given = `${mg ? `${sf(m, 3)} mg` : `${sf(m, 3)} g`} of ${nm} (${sub(f)})`;
    } else {
      const n = p ? p.molecules : Number(sci(h.pick([1.4, 3.6, 8.2, 2.5, 5.0]) * 10 ** h.int(19, 22), 2));
      molC = n / NA;
      given = `${sci(n, 2)} ${unitWord(f)} of ${nm} (${sub(f)})`;
    }
    const g = molC * per * acsMass(x);
    const fmt = (v) => (v < 0.1 || v >= 1e4 ? `${sci(v, 3)} g` : `${sf(v, 3)} g`);
    return {
      stem: `What mass of ${el(x).name} is present in ${given}? (Molar mass of ${sub(f)} = ${mm(f)})`,
      right: fmt(g), wrong: [fmt(molC * acsMass(x)), fmt(molC * M(f)), fmt(g * 1000), fmt(molC * per * M(f) / atomsIn(f)), fmt(g / per / per)],
      explanation: `Moles of ${sub(f)} = ${sci(molC, 3)} mol. Each has ${per} ${x}: ${sci(molC * per, 3)} mol ${x}.\nMass of ${x} = ${sci(molC * per, 3)} mol × ${acsMass(x)} g·mol⁻¹ = ${fmt(g)}.\n\nLeaving out the subscript, or using the compound's molar mass for the element, are the usual errors.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// Percent composition

const stylePercent = {
  id: 'percent', title: 'Mass percent of an element; mass of an element from percent',
  ladder: [
    'You need molar masses and the definition: mass % = (mass of the element in one mole ÷ molar mass of the compound) × 100.',
    'Mass of the element in one mole = its subscript × its atomic mass (count through parentheses).',
    'Divide by the molar mass of the whole compound and multiply by 100.',
    'For a mass of element in a sample, multiply the sample mass by that fraction.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['percent', 'percent', 'mass-in']);
    const [f, nm] = p ? [p.f, p.name ?? ''] : h.pick([...COMPOUNDS.filter(([ff]) => !ff.includes('·')), ...SMALL.filter(([ff]) => atomsIn(ff) > 2)]);
    const x = p ? p.x : h.pick(elementsOf(f));
    const per = countOf(f, x);
    const frac = (per * acsMass(x)) / M(f);
    if (mode === 'mass-in') {
      const m = h.pick([25.5, 10.0, 50.0, 4.80, 125, 7.25]);
      return {
        stem: `What mass (g) of ${el(x).name} does ${sf(m, 3)} g of ${nm}, ${sub(f)}, contain? (Molar mass of ${sub(f)} = ${mm(f)})`,
        right: `${sf(m * frac, 3)} g`, wrong: [`${sf((m * acsMass(x)) / M(f), 3)} g`, `${sf(m * frac * 3, 3)} g`, `${sf(m / per, 3)} g`, `${sf(m * (1 - frac), 3)} g`],
        explanation: `Fraction of ${x} = ${per} × ${acsMass(x)} ÷ ${fx(M(f), 2)} = ${fx(frac, 4)}. ${m} g × ${fx(frac, 4)} = ${sf(m * frac, 3)} g of ${x}.`,
      };
    }
    const d = p?.d ?? h.pick([1, 2]);
    const pc = (v) => `${fx(v * 100, d)}%`;
    return {
      stem: `What is the mass percent of ${el(x).name} in ${sub(f)}?${p?.given ? ` (Molar mass of ${sub(f)} = ${p.given} g·mol⁻¹)` : ''}`,
      right: pc(frac), wrong: [pc(acsMass(x) / M(f)), pc(frac * 2), pc(1 - frac), pc(per / atomsIn(f)), pc(frac / 2)].filter((v) => parseFloat(v) <= 100),
      explanation: `${per} × ${acsMass(x)} = ${fx(per * acsMass(x), 2)} g of ${x} per mole; molar mass of ${sub(f)} = ${fx(M(f), 2)} g·mol⁻¹.\n${fx(per * acsMass(x), 2)} ÷ ${fx(M(f), 2)} × 100 = ${pc(frac)}.\n\nUsing only one ${x} atom instead of ${per} is the most common slip.`,
    };
  },
};

const FAMILIES = [
  ['CO2', 'NO2', 'SO2', 'SiO2', 'CO', 'N2O', 'H2O', 'P4O10'], ['CaCO3', 'CaSO3', 'Li2CO3', 'Li2SO3', 'MgCO3', 'Na2CO3', 'K2CO3', 'CaSO4'],
  ['KNO3', 'KNO2', 'NaNO3', 'NaNO2', 'NH4NO3', 'LiNO3', 'Ca(NO3)2'], ['CH4', 'C2H6', 'C3H8', 'C2H4', 'C6H6', 'C2H2', 'C8H18'],
  ['NaCl', 'KCl', 'LiCl', 'MgCl2', 'CaCl2', 'AlCl3'], ['Fe2O3', 'FeO', 'Fe3O4', 'Cu2O', 'CuO', 'Al2O3'],
];
const stylePercentCompare = {
  id: 'percent-compare', title: 'Which compound (or element) has the largest percent by mass',
  ladder: [
    'You need molar masses and the meaning of mass percent.',
    'Often you can compare without a calculator: the same number of the target atoms attached to LIGHTER partners gives a larger percent.',
    'When the counts differ, work out (count × atomic mass) ÷ molar mass for each choice.',
    'Mass percent does not depend on how big the sample is: every sample of a pure compound has the same composition.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['compound', 'compound', 'element', 'sample']);
    if (mode === 'sample') {
      const [f, nm, x] = h.pick([['H2O', 'water', 'H'], ['CO2', 'carbon dioxide', 'C'], ['NaCl', 'sodium chloride', 'Na'], ['C6H12O6', 'glucose', 'C'], ['NH3', 'ammonia', 'N']]);
      const pcv = (countOf(f, x) * acsMass(x)) / M(f) * 100;
      const [m1, m2] = h.pick([[10.000, 20.000], [5.000, 25.000], [2.500, 7.500], [50.00, 10.00]]);
      return {
        stem: `A ${fx(m1, 3)} g sample of ${nm} contains ${fx(pcv, 2)}% ${x} by mass. What would be the %${x} in a ${fx(m2, 3)} g sample of ${nm}?`,
        right: `${fx(pcv, 2)}%`, wrong: [`${fx((pcv * m2) / m1, 2)}%`, `${fx((pcv * m1) / m2, 2)}%`, `${fx(100 - pcv, 2)}%`, `${fx(pcv / 2, 2)}%`, `${fx((countOf(f, x) / atomsIn(f)) * 100, 2)}%`].filter((v) => parseFloat(v) <= 100),
        explanation: `The law of definite proportions: a pure compound always has the same composition by mass, whatever the sample size. Still ${fx(pcv, 2)}%.`,
      };
    }
    if (mode === 'element') {
      const f = h.pick(['(NH4)2S2O3', 'K2Cr2O7', 'Na2SO4', 'C12H22O11', 'NH4NO3', 'Ca3(PO4)2', 'CH4N2O', 'KMnO4', 'C2H6O', 'H2SO4', 'NaHCO3', 'CuSO4']);
      const xs = elementsOf(f);
      if (xs.length < 3) return null;
      const share = (x) => countOf(f, x) * acsMass(x);
      const best = xs.reduce((a, b) => (share(b) > share(a) ? b : a));
      const others = xs.filter((x) => x !== best);
      return {
        stem: `In the compound ${sub(f)}, which element is present in the largest percent by mass?`, right: best, wrong: others.length >= 3 ? others : [...others, h.pick(['Cl', 'P', 'Fe'].filter((x) => !xs.includes(x)))],
        explanation: `Compare the mass of each element in one formula unit: ${xs.map((x) => `${x}: ${countOf(f, x)} × ${acsMass(x)} = ${fx(share(x), 2)}`).join('; ')}. The largest share is ${best}.\n\nThe element with the most atoms is not necessarily the heaviest share.`,
      };
    }
    const fam = h.pick(FAMILIES);
    const x = h.pick(['O', 'N', 'C', 'H', 'Cl', 'Fe', 'Cu', 'Ca', 'Li', 'Na', 'K'].filter((e) => fam.filter((f) => countOf(f, e) > 0).length >= 4));
    if (!x) return null;
    const picks = pickN(h, fam.filter((f) => countOf(f, x) > 0), 4);
    const pc = (f) => (countOf(f, x) * acsMass(x)) / M(f);
    const most = h.rng() < 0.75;
    const vals = picks.map(pc);
    const target = most ? Math.max(...vals) : Math.min(...vals);
    if (vals.filter((v) => Math.abs(v - target) < 0.004).length > 1) return null;
    const best = picks[vals.indexOf(target)];
    return {
      stem: `Which compound contains the ${most ? 'largest' : 'smallest'} percent by mass of ${el(x).name}?`, right: sub(best), wrong: picks.filter((f) => f !== best).map(sub),
      explanation: `${picks.map((f) => `${sub(f)}: ${countOf(f, x)} × ${acsMass(x)} ÷ ${fx(M(f), 2)} = ${fx(pc(f) * 100, 1)}%`).join('\n')}\nThe ${most ? 'largest' : 'smallest'}: ${sub(best)}.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// Empirical and molecular formulas

const gcdN = (a, b) => (b ? gcdN(b, a % b) : a);
const empiricalOf = (f) => { const c = parseFormula(f); const g = Object.values(c).reduce(gcdN); return Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v / g])); };
const fmtF = (c, order) => sub(order.filter((k) => c[k]).map((k) => `${k}${c[k] > 1 ? c[k] : ''}`).join(''));
const EMP = [
  ['N2O5', ['N', 'O']], ['N2O3', ['N', 'O']], ['Fe2O3', ['Fe', 'O']], ['Fe3O4', ['Fe', 'O']], ['P2O5', ['P', 'O']], ['Cr2O3', ['Cr', 'O']], ['Mn2O7', ['Mn', 'O']],
  ['C13H18O2', ['C', 'H', 'O']], ['C21H30O2', ['C', 'H', 'O']], ['C4H13O2', ['C', 'H', 'O']], ['C3H8', ['C', 'H']], ['C9H8O4', ['C', 'H', 'O']], ['Na3BO3', ['Na', 'B', 'O']],
  ['C3H4O3', ['C', 'H', 'O']], ['C5H4', ['C', 'H']], ['K2Cr2O7', ['K', 'Cr', 'O']], ['C2H5O', ['C', 'H', 'O']], ['C7H6O2', ['C', 'H', 'O']], ['Al2S3', ['Al', 'S']], ['C6H5O2', ['C', 'H', 'O']],
];
function empiricalWrongs(c, order) {
  const ks = order.filter((k) => c[k]);
  const min = Math.min(...ks.map((k) => c[k]));
  const out = [];
  // Rounded the fractional ratio instead of multiplying up.
  out.push(Object.fromEntries(ks.map((k) => [k, Math.max(1, Math.round(c[k] / min))])));
  out.push(Object.fromEntries(ks.map((k) => [k, c[k] * 2])));
  out.push(Object.fromEntries(ks.map((k, i) => [k, c[ks[(i + 1) % ks.length]]])));
  out.push(Object.fromEntries(ks.map((k) => [k, Math.max(1, Math.floor(c[k] / min))])));
  out.push(Object.fromEntries(ks.map((k, i) => [k, i === 0 ? c[k] + 1 : c[k]])));
  return out.map((w) => fmtF(w, order)).filter((w) => w !== fmtF(c, order));
}
const styleEmpirical = {
  id: 'empirical', title: 'Empirical formula from masses or mass percents',
  ladder: [
    'You need average atomic masses and the method: grams → moles → simplest whole-number ratio.',
    'With percents, assume a 100 g sample so each percent becomes grams. A missing element is 100% minus the others; a missing mass is the total minus the others.',
    'Divide each mass by its atomic mass to get moles.',
    'Divide every mole value by the SMALLEST one.',
    'If a ratio ends in about .5, .33 or .25, multiply all of them by 2, 3 or 4. Never round 2.5 to 2.',
  ],
  gen(h, p) {
    const [f, order] = p ? EMP.find((e) => e[0] === p.f) : h.pick(EMP);
    const c = empiricalOf(f);
    const ks = order.filter((k) => c[k]);
    const massOf = (k) => c[k] * acsMass(k);
    const total = ks.reduce((s, k) => s + massOf(k), 0);
    const mode = p?.mode ?? (ks.length === 2 ? h.pick(['masses', 'percent']) : 'percent');
    const right = fmtF(c, order);
    const wrong = empiricalWrongs(c, order);
    if (mode === 'masses') {
      const sample = Number((h.pick([2.5, 4.08, 6.30, 10.0, 1.85, 3.66]) * (p ? 1 : 1)).toFixed(2));
      const [a, b] = ks;
      const mb = Number(((massOf(b) / total) * sample).toFixed(2));
      return {
        stem: `A ${fx(sample, 2)} g sample of a compound of ${el(a).name} and ${el(b).name} contains ${fx(mb, 2)} g of ${el(b).name}. What is the empirical formula?`,
        right, wrong: [...wrong, fmtF({ [a]: 1, [b]: Math.max(1, Math.round(mb / (sample - mb))) }, order)].filter((w) => w !== right),
        explanation: `Mass of ${a} = ${fx(sample, 2)} − ${fx(mb, 2)} = ${fx(sample - mb, 2)} g.\n${a}: ${fx(sample - mb, 2)} ÷ ${acsMass(a)} = ${fx((sample - mb) / acsMass(a), 4)} mol; ${b}: ${fx(mb, 2)} ÷ ${acsMass(b)} = ${fx(mb / acsMass(b), 4)} mol.\nRatio ${b}:${a} = ${fx((mb / acsMass(b)) / ((sample - mb) / acsMass(a)), 2)}${c[b] / c[a] % 1 ? `; multiply up to whole numbers` : ''}: ${right}.\n\nRounding a ratio like 2.5 down to 2, or using the mass ratio as the atom ratio, gives the wrong formula.`,
      };
    }
    const pct = Object.fromEntries(ks.map((k) => [k, (massOf(k) / total) * 100]));
    const hide = ks.length === 3 && h.rng() < 0.4 && !p ? ks.find((k) => k === 'O' || k === 'H') ?? ks[2] : null;
    const name = p?.name ?? h.pick(['a compound', 'a substance', 'an unknown compound']);
    const shown = ks.filter((k) => k !== hide).map((k) => `${fx(pct[k], pct[k] < 10 ? 2 : 1)}% ${el(k).name}`);
    const molRatio = ks.map((k) => `${k} ${fx(pct[k] / acsMass(k), 3)}`).join(', ');
    return {
      stem: `What is the empirical formula of ${name} that contains ${list(shown)}${hide ? ` by mass (the rest is ${el(hide).name})` : ' by mass'}?`,
      right, wrong,
      explanation: `Assume 100 g${hide ? ` (${el(hide).name} = 100 − the others = ${fx(pct[hide], 2)} g)` : ''}. Moles: ${molRatio}.\nDivide by the smallest and clear any fractions: ${right}.\n\nA ratio near x.5 means multiply everything by 2; rounding it instead gives a formula off by one.`,
    };
  },
};

const MOLS = [['C4H8', 'CH2'], ['C6H12', 'CH2'], ['C2H2', 'CH'], ['C3H6O3', 'CH2O'], ['C2H4O2', 'CH2O'], ['P4O6', 'P2O3'], ['C10H8', 'C5H4'], ['C4H4N2', 'C2H2N'], ['C6H14', 'C3H7'], ['N2O4', 'NO2'], ['C6H12O6', 'CH2O'], ['C2H4', 'CH2'], ['C6H6', 'CH'], ['P4O10', 'P2O5'], ['N2H4', 'NH2'], ['C4H10', 'C2H5'], ['B2H6', 'BH3'], ['H2O2', 'HO'], ['C8H8', 'CH'], ['S2Cl2', 'SCl']];
const styleMolecular = {
  id: 'molecular', title: 'Molecular formula or molar mass from composition',
  ladder: [
    'You need the empirical formula method and the relation: molecular formula = (empirical formula) × n.',
    'Find the empirical formula from the percents first.',
    'n = molar mass of the molecule ÷ molar mass of the empirical formula (or use the number of atoms you are told).',
    'Multiply every subscript by n; then the molar mass follows from the molecular formula.',
  ],
  gen(h, p) {
    const [mol, emp] = p ? ['N2O4', 'NO2'] : h.pick(MOLS);
    const c = parseFormula(mol);
    const ks = Object.keys(c);
    const pct = Object.fromEntries(ks.map((k) => [k, (c[k] * acsMass(k) / M(mol)) * 100]));
    const askMass = p ? true : h.rng() < 0.5;
    const anchor = ks[0];
    if (askMass) {
      const right = M(mol);
      const nE = M(emp);
      return {
        stem: `A molecular compound is found to consist of ${list(ks.map((k) => `${fx(pct[k], 1)}% ${el(k).name}`))}. If the molecule contains ${c[anchor]} atoms of ${el(anchor).name}, what is the molar mass of the molecule?`,
        right: `${Math.round(right)} g·mol⁻¹`, wrong: [nE, right * 2, right * 1.5, right / 2].filter((v) => Math.abs(v - right) > 1).map((v) => `${Math.round(v)} g·mol⁻¹`),
        explanation: `Empirical formula from the percents: ${sub(emp)} (${fx(nE, 1)} g·mol⁻¹). It has ${parseFormula(emp)[anchor]} ${anchor}; the molecule has ${c[anchor]}, so it is ${sub(mol)}, molar mass ${fx(right, 1)} ≈ ${Math.round(right)} g·mol⁻¹.`,
      };
    }
    const mmv = Math.round(M(mol));
    const e = parseFormula(emp);
    const k = c[ks[0]] / e[ks[0]];
    const scale = (n) => sub(Object.entries(e).map(([kk, v]) => `${kk}${v * n > 1 ? v * n : ''}`).join(''));
    return {
      stem: `A compound is ${list(ks.map((kk) => `${fx(pct[kk], 1)}% ${el(kk).name}`))} by mass, and its molar mass is about ${mmv} g·mol⁻¹. What is its molecular formula?`,
      right: sub(mol), wrong: [sub(emp), scale(k + 1), scale(k * 2), scale(Math.max(1, k - 1))].filter((w) => w !== sub(mol)),
      explanation: `Empirical formula: ${sub(emp)}, ${fx(M(emp), 1)} g·mol⁻¹. n = ${mmv} ÷ ${fx(M(emp), 1)} ≈ ${k}. Molecular formula = ${sub(emp)} × ${k} = ${sub(mol)}.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------

export const TOPICS_T3 = [
  {
    id: 't3-mole-concept', acs: 3, sq: 'SQ-1', title: 'The mole: Avogadro\'s number as a count', sections: ['3-2'],
    styles: [styleMoleConcept],
    items: [
      { ref: 'SQ-1', stem: "Avogadro's number equals the number of", choices: ['atoms in one mole of O₂.', 'atoms in one mole of atoms.', 'marbles in one mole of marbles.', 'atoms in one mole of atoms and marbles in one mole of marbles.'], answer: 'D', style: 'mole-concept', explanation: "Avogadro's number (6.022 × 10²³) is the number of particles in one mole of anything: atoms, molecules or marbles. So both the atom and the marble statements are true together.\nOne mole of O₂ molecules contains twice Avogadro's number of atoms." },
      { ref: 'PQ-1', stem: 'Which sample has the largest mass?', choices: ['1 mole of marshmallows', '1 mole of Pb (lead) atoms', '1 mole of CO₂ (carbon dioxide) molecules', 'All of these have the same mass.'], answer: 'A', style: 'mole-concept', explanation: 'Each sample has 6.022 × 10²³ particles; the heaviest particle gives the heaviest mole. A marshmallow weighs grams, so a mole of them is enormous; a mole of Pb is 207.2 g and a mole of CO₂ is 44.01 g.' },
      { ref: 'PQ-2', stem: 'A 10 gram sample of which substance contains the greatest number of hydrogen atoms?', choices: ['10 grams of CH₄', '10 grams of HCl', '10 grams of H₂', '10 grams of PH₃'], answer: 'C', style: 'mole-concept', explanation: 'Moles of H = (10 g ÷ molar mass) × H per formula: CH₄ 10/16.04 × 4 = 2.49; HCl 10/36.46 × 1 = 0.27; H₂ 10/2.016 × 2 = 9.92; PH₃ 10/34.0 × 3 = 0.88. H₂ has by far the most.' },
      { ref: 'PQ-3', stem: 'The number of atoms in 9.0 g of aluminum is the same as the number of atoms in', choices: ['8.1 g of Mg.', '9.0 g of Mg.', '12.1 g of Mg.', '18.0 g Mg.'], answer: 'A', style: 'mole-concept', explanation: '9.0 g Al ÷ 26.98 g·mol⁻¹ = 0.334 mol Al. The same number of Mg atoms is 0.334 mol × 24.31 g·mol⁻¹ = 8.1 g Mg.\nEqual masses (9.0 g) do not hold equal numbers of atoms: Mg atoms are lighter, so 9.0 g of Mg has more atoms.' },
    ],
  },
  {
    id: 't3-count-particles', acs: 3, sq: 'SQ-2', title: 'Counting atoms and molecules in a mass', sections: ['3-2'],
    styles: [styleCountAtoms, styleParticles, styleMolarFromParticles],
    items: [
      { ref: 'SQ-2', stem: 'Which sample contains the least number of atoms?', choices: ['1.00 g C', '1.00 g O₂', '1.00 g H₂', '1.00 g Fe'], answer: 'D', style: 'count-atoms', p: { least: true, picks: ['C', 'O₂', 'H₂', 'Fe'] } },
      { ref: 'PQ-4', stem: 'A single molecule of a certain compound has a mass of 3.4×10⁻²² g. Which value comes closest to the mass of a mole of this compound?', choices: ['50 g·mol⁻¹', '100 g·mol⁻¹', '150 g·mol⁻¹', '200 g·mol⁻¹'], answer: 'D', style: 'molar-from-particles', explanation: 'Mass of a mole = mass of one molecule × Avogadro\'s number = 3.4×10⁻²² g × 6.022×10²³ mol⁻¹ = 205 g·mol⁻¹, closest to 200.' },
      { ref: 'PQ-5', stem: '25.0 g of carbon dioxide contains _____ oxygen atoms. (Molar mass of CO₂ = 44.0 g·mol⁻¹)', choices: ['1.00×10²⁴', '6.80×10²³', '6.02×10²³', '3.40×10²³'], answer: 'B', style: 'particles', explanation: '25.0 g ÷ 44.0 g·mol⁻¹ = 0.568 mol CO₂. Each CO₂ has 2 O: 1.136 mol O × 6.022×10²³ = 6.84×10²³ O atoms; the guide keys this as 6.80×10²³ (the closest choice). 3.40×10²³ forgets the 2 O per molecule.' },
      { ref: 'PQ-6', stem: 'How many atoms are in 1.50 g of Al?', choices: ['0.0556', '18.0', '3.35×10²²', '2.44×10²⁵'], answer: 'C', style: 'particles', explanation: '1.50 g ÷ 26.98 g·mol⁻¹ = 0.0556 mol Al; × 6.022×10²³ = 3.35×10²² atoms. 0.0556 is the moles, not the atoms.' },
      { ref: 'PQ-7', stem: 'A cup of coffee contains 95.0 mg of caffeine, C₈H₁₀N₄O₂. How many caffeine molecules are in one cup? (Molar mass of C₈H₁₀N₄O₂ = 194.2 g·mol⁻¹)', choices: ['3.06×10⁻²³ molecules', '2.95×10²⁰ molecules', '1.11×10²⁵ molecules', '1.23×10²⁷ molecules'], answer: 'B', style: 'particles', explanation: '95.0 mg = 0.0950 g. 0.0950 ÷ 194.2 = 4.89×10⁻⁴ mol; × 6.022×10²³ = 2.95×10²⁰ molecules. Forgetting mg → g gives an answer 1000 times too large.' },
    ],
  },
  {
    id: 't3-molar-mass', acs: 3, sq: 'SQ-3', title: 'Molar mass (parentheses, hydrates) and identifying a compound', sections: ['3-2'],
    styles: [styleMolarMass, styleMolarFromParticles],
    items: [
      { ref: 'SQ-3', stem: 'What is the molar mass of K₃Fe(C₂O₄)₃?', choices: ['122.96 g·mol⁻¹', '261.15 g·mol⁻¹', '359.10 g·mol⁻¹', '437.15 g·mol⁻¹'], answer: 'D', style: 'molar-mass', explanation: 'Count every atom: 3 K, 1 Fe, and (C₂O₄)₃ gives 6 C and 12 O.\n3(39.10) + 55.85 + 6(12.01) + 12(16.00) = 117.30 + 55.85 + 72.06 + 192.00 = 437.2 g·mol⁻¹ (the guide prints 437.15).\n261.15 ignores the subscript 3 on (C₂O₄); 359.10 ignores the 3 on K; 122.96 counts each element once.' },
      { ref: 'PQ-8', stem: 'A sample of a compound of xenon and fluorine contains molecules of a single type; XeFₙ, where n is a whole number. If 9.03×10²⁰ of these XeFₙ molecules have a mass of 0.311 g, what is the value of n?', choices: ['2', '3', '4', '6'], answer: 'C', style: 'molar-from-particles', p: { mode: 'subscript' } },
      { ref: 'PQ-9', stem: 'A 3.41×10⁻⁶ g sample is known to contain 4.67×10¹⁶ molecules. What is this compound?', choices: ['CH₄', 'CO₂', 'H₂O', 'NH₃'], answer: 'B', style: 'molar-from-particles', p: { mode: 'identify', opts: ['CH4', 'CO2', 'H2O', 'NH3'], right: 'CO2' } },
    ],
  },
  {
    id: 't3-particles-element', acs: 3, sq: 'SQ-4', title: 'Mass of an element from a number of molecules; ions and atoms in a sample', sections: ['3-2'],
    styles: [styleElementMass, styleParticles],
    items: [
      { ref: 'SQ-4', stem: 'What mass of carbon is present in 1.4×10²⁰ molecules of sucrose (C₁₂H₂₂O₁₁)? (Molar mass of C₁₂H₂₂O₁₁ = 342 g·mol⁻¹)', choices: ['2.0×10²² g', '1.7×10²¹ g', '3.3×10⁻² g', '2.8×10⁻³ g'], answer: 'C', style: 'element-mass', explanation: '1.4×10²⁰ ÷ 6.022×10²³ = 2.32×10⁻⁴ mol sucrose. Each has 12 C: 2.79×10⁻³ mol C. × 12.01 g·mol⁻¹ = 3.3×10⁻² g C.\n2.8×10⁻³ stops at moles of carbon; the huge answers multiply by Avogadro\'s number instead of dividing.' },
      { ref: 'PQ-10', stem: 'How many sodium ions are in 25.0 g of Na₂CO₃? (Molar mass of Na₂CO₃ = 105.99 g·mol⁻¹)', choices: ['1.13×10²⁰ ions', '7.10×10²⁰ ions', '1.42×10²³ ions', '2.84×10²³ ions'], answer: 'D', style: 'particles', p: { mode: 'ions', f: 'Na2CO3', name: 'sodium carbonate', m: 25.0, mg: false } },
      { ref: 'PQ-11', stem: 'A typical silicon chip, such as those in electronic calculators, has a mass of 2.3×10⁻⁴ g. Assuming the chip is pure silicon, how many silicon atoms are in the chip?', choices: ['4.9×10¹⁸', '1.4×10²⁰', '3.9×10²¹', '2.6×10²⁷'], answer: 'A', style: 'particles', p: { mode: 'element-atoms', x: 'Si', item: 'a typical silicon chip', g: 2.3e-4 } },
      { ref: 'PQ-12', stem: 'A single tablet of regular strength Tylenol contains 325. mg of acetaminophen (C₈H₉NO₂). How many moles of acetaminophen are in a single tablet of Tylenol? (Molar mass of C₈H₉NO₂ = 151.2 g·mol⁻¹)', choices: ['2.15×10⁻³', '0.465', '2.15', '465.'], answer: 'A', style: 'particles', explanation: '325. mg = 0.325 g. 0.325 g ÷ 151.2 g·mol⁻¹ = 2.15×10⁻³ mol. Leaving the mass in mg gives 2.15, 1000 times too large.' },
      { ref: 'PQ-13', stem: 'How many moles of hydrogen atoms are in six moles of Ca(OH)₂?', choices: ['2', '6', '8', '12'], answer: 'D', style: 'element-mass', p: { mode: 'moles-atoms', f: 'Ca(OH)2', name: 'calcium hydroxide', x: 'H', n: 6 } },
    ],
  },
  {
    id: 't3-element-mass', acs: 3, sq: 'SQ-5', title: 'Mass of an element in moles or grams of a compound', sections: ['3-2'],
    styles: [styleElementMass],
    items: [
      { ref: 'SQ-5', stem: 'What mass of carbon is present in 0.500 mol of sucrose (C₁₂H₂₂O₁₁)? (Molar mass of C₁₂H₂₂O₁₁ = 342 g·mol⁻¹)', choices: ['6.01 g', '72.0 g', '144 g', '288 g'], answer: 'B', style: 'element-mass', explanation: '0.500 mol sucrose × 12 mol C per mol = 6.00 mol C. × 12.01 g·mol⁻¹ = 72.06 g, keyed as 72.0 g.\n6.01 g uses one carbon per sucrose; 144 and 288 double-count.' },
      { ref: 'PQ-14', stem: 'What is the mass of 1.75 moles of Zn?', choices: ['0.0268 g', '37.4 g', '65.4 g', '114 g'], answer: 'D', style: 'element-mass', explanation: 'Mass = moles × molar mass = 1.75 mol × 65.39 g·mol⁻¹ = 114 g. 0.0268 divides instead of multiplying; 65.4 g is just one mole.' },
      { ref: 'PQ-15', stem: '3TC is a small molecule, antiretroviral medication (C₈H₁₁N₃O₃S). What mass (in g) of nitrogen is in 7.43×10⁻⁴ moles of 3TC? (Molar mass of C₈H₁₁N₃O₃S = 229.26 g·mol⁻¹)', choices: ['3.47×10⁻³ g', '3.12×10⁻² g', '1.70×10⁻¹ g', '5.11×10⁻¹ g'], answer: 'B', style: 'element-mass', p: { mode: 'from-moles', f: 'C8H11N3O3S', name: '3TC', x: 'N', n: 7.43e-4 } },
      { ref: 'PQ-16', stem: 'Guaifenesin (C₁₀H₁₄O₄) is a common over-the-counter expectorant. What mass (in g) of oxygen is in 200. mg dose of Guaifenesin? (Molar mass of C₁₀H₁₄O₄ = 198.2 g·mol⁻¹)', choices: ['0.00403 g', '0.0161 g', '0.0646 g', '3.20 g'], answer: 'C', style: 'element-mass', explanation: '200. mg = 0.200 g ÷ 198.2 = 1.009×10⁻³ mol. × 4 O = 4.04×10⁻³ mol O; × 16.00 = 0.0646 g O.\n0.0161 g forgets the subscript 4; 0.00403 g stops at moles of O.' },
      { ref: 'PQ-17', stem: 'A sample of ethanol (C₂H₆O) contains 3.024 g of hydrogen. How many moles of carbon are in the sample? (Molar mass of C₂H₆O = 46.07 g·mol⁻¹)', choices: ['8.333×10⁻²', '0.1667', '0.2500', '0.9980'], answer: 'D', style: 'element-mass', explanation: '3.024 g H ÷ 1.008 = 3.000 mol H. Ethanol has 2 C for every 6 H: 3.000 × 2/6 = 1.000 mol C (the guide keys 0.9980, from H = 1.01). 0.1667 uses the formula ratio the wrong way.' },
    ],
  },
  {
    id: 't3-percent', acs: 3, sq: 'SQ-6', title: 'Percent composition', sections: ['3-3'],
    styles: [stylePercent, stylePercentCompare],
    items: [
      { ref: 'SQ-6', stem: 'What is the mass percent of oxygen in K₂CO₃? (Molar mass of K₂CO₃ = 138.2 g·mol⁻¹)', choices: ['11.58%', '23.15%', '34.73%', '69.46%'], answer: 'C', style: 'percent', p: { f: 'K2CO3', x: 'O', d: 2, given: '138.2' } },
      { ref: 'PQ-18', stem: 'What mass (g) of oxygen does 25.5 g of aluminum carbonate, Al₂(CO₃)₃, contain? (Molar mass of Al₂(CO₃)₃ = 233.99 g·mol⁻¹)', choices: ['1.59 g', '1.74 g', '5.23 g', '15.7 g'], answer: 'D', style: 'percent', explanation: 'Al₂(CO₃)₃ has 9 O: 9 × 16.00 = 144.00 g per 233.99 g, a fraction of 0.6154. 25.5 g × 0.6154 = 15.7 g O.\n1.74 g uses one O; 5.23 g uses three.' },
      { ref: 'PQ-19', stem: 'In the compound (NH₄)₂S₂O₃, which element is present in the largest percent by mass?', choices: ['H', 'N', 'O', 'S'], answer: 'D', style: 'percent-compare', explanation: 'Mass of each element per formula: H 8 × 1.008 = 8.06; N 2 × 14.01 = 28.02; O 3 × 16.00 = 48.00; S 2 × 32.07 = 64.14. Sulfur has the largest share even though there are more H atoms.' },
      { ref: 'PQ-20', stem: 'Which compound contains the largest percent by mass of oxygen?', choices: ['CO₂', 'NO₂', 'SO₂', 'SiO₂'], answer: 'A', style: 'percent-compare', explanation: 'Each has two O (32.00 g); the lightest partner gives the largest percent. C (12.01) is lighter than N, Si and S: CO₂ is 72.7% O.' },
      { ref: 'PQ-21', stem: 'Which compound has the highest percent composition by mass of oxygen?', choices: ['CaCO₃', 'CaSO₃', 'Li₂CO₃', 'Li₂SO₃'], answer: 'C', style: 'percent-compare', explanation: 'All have three O (48.00 g). The lightest rest of the formula wins: Li₂C (25.89) is lighter than Ca C, Ca S and Li₂S. Li₂CO₃ is 65.0% O.' },
      { ref: 'PQ-22', stem: 'A 10.000 g sample of water contains 11.19% H by mass. What would be the %H in a 20.000 g sample of water?', choices: ['5.560%', '11.19%', '22.38%', '88.81%'], answer: 'B', style: 'percent-compare', explanation: 'Law of definite proportions: every sample of pure water has the same composition, 11.19% H, whatever its mass.' },
      { ref: 'PQ-23', stem: 'What is the mass percent of oxygen in Fe₂(SO₄)₃?', choices: ['15.40%', '18.76%', '30.80%', '48.01%'], answer: 'D', style: 'percent', p: { f: 'Fe2(SO4)3', x: 'O', d: 2 } },
      { ref: 'PQ-24', stem: 'What is the percent by mass of oxygen in Ca(NO₃)₂?', choices: ['29.3%', '47.1%', '58.5%', '94.1%'], answer: 'C', style: 'percent', p: { f: 'Ca(NO3)2', x: 'O', d: 1 } },
      { ref: 'PQ-25', stem: 'Which compound contains the greatest percentage of nitrogen?', choices: ['KNO₃', 'KNO₂', 'NaNO₃', 'NaNO₂'], answer: 'D', style: 'percent-compare', explanation: 'All have one N (14.01 g). The lightest formula gives the largest percent: NaNO₂ (69.00 g·mol⁻¹) is 20.3% N.' },
      { ref: 'PQ-26', stem: 'What is the mass percent of carbon in isooctane (C₈H₁₈), a common component of gasoline?', choices: ['7.743%', '15.88%', '84.12%', '92.26%'], answer: 'C', style: 'percent', p: { f: 'C8H18', x: 'C', d: 2 } },
    ],
  },
  {
    id: 't3-empirical-mass', acs: 3, sq: 'SQ-7', title: 'Empirical formula from masses', sections: ['3-3'],
    styles: [styleEmpirical],
    items: [
      { ref: 'SQ-7', stem: 'A 4.08 g sample of a compound of nitrogen and oxygen contains 3.02 g of oxygen. What is the empirical formula?', choices: ['NO₂', 'NO₃', 'N₃O₂', 'N₂O₅'], answer: 'D', style: 'empirical', explanation: 'N = 4.08 − 3.02 = 1.06 g. Moles: N 1.06/14.01 = 0.0757; O 3.02/16.00 = 0.189. O:N = 2.49 ≈ 2.5, so double: N₂O₅.\nNO₂ rounds 2.5 down; NO₃ uses the mass ratio; N₃O₂ treats 4.08 g as the nitrogen.' },
      { ref: 'PQ-27', stem: 'What is the empirical formula of a compound of carbon, hydrogen, and oxygen that contains 51.56% carbon and 14.09% hydrogen by mass?', choices: ['C₂H₇O', 'C₄H₁₃O₂', 'C₇H₂O₅', 'C₈H₁₃O₂'], answer: 'B', style: 'empirical', explanation: 'O = 100 − 51.56 − 14.09 = 34.35%. In 100 g: C 51.56/12.01 = 4.293; H 14.09/1.008 = 13.98; O 34.35/16.00 = 2.147. Divide by 2.147: C 2.00, H 6.51, O 1. Double: C₄H₁₃O₂.' },
    ],
  },
  {
    id: 't3-empirical-percent', acs: 3, sq: 'SQ-8', title: 'Empirical and molecular formulas from percent composition', sections: ['3-3'],
    styles: [styleEmpirical, styleMolecular],
    items: [
      { ref: 'SQ-8', stem: 'Ibuprofen, a common pain reliever, contains 75.7% carbon, 15.5% oxygen, and 8.80% hydrogen by mass. What is the empirical formula?', choices: ['C₆H₉O', 'C₉HO₂', 'C₁₃H₁₈O₂', 'C₇₆H₉O₁₆'], answer: 'C', style: 'empirical', explanation: 'In 100 g: C 75.7/12.01 = 6.30 mol; O 15.5/16.00 = 0.969; H 8.80/1.008 = 8.73. Divide by 0.969: C 6.50, H 9.01, O 1. Double: C₁₃H₁₈O₂.\nC₆H₉O rounds 6.5 down; C₇₆H₉O₁₆ uses the percents themselves as the ratio.' },
      { ref: 'PQ-28', stem: 'Tetrahydrocannabinol (THC), the active agent in marijuana, contains 80.16% carbon, 9.63% hydrogen, and 10.17% oxygen by mass. What is the empirical formula of THC?', choices: ['C₇H₁₀O', 'C₈HO', 'C₂₁H₃₀O₂', 'C₃₀H₃O₅'], answer: 'C', style: 'empirical', p: { f: 'C21H30O2', mode: 'percent', name: 'THC' } },
      { ref: 'PQ-29', stem: 'What is the empirical formula for a compound that is comprised of 54.0% sodium, 8.50% boron, and 37.5% oxygen by mass?', choices: ['Na₂B₂O₃', 'Na₃BO₃', 'Na₃B₂O₂', 'Na₄BO₄'], answer: 'B', style: 'empirical', explanation: 'In 100 g: Na 54.0/22.99 = 2.35; B 8.50/10.81 = 0.786; O 37.5/16.00 = 2.34. Divide by 0.786: Na 2.99, B 1, O 2.98 → Na₃BO₃.' },
      { ref: 'PQ-30', stem: 'A molecular compound is found to consist of 30.4% nitrogen and 69.6% oxygen. If the molecule contains 2 atoms of nitrogen, what is the molar mass of the molecule?', choices: ['46 g·mol⁻¹', '92 g·mol⁻¹', '154 g·mol⁻¹', '168 g·mol⁻¹'], answer: 'B', style: 'molecular', p: {} },
    ],
  },
];
