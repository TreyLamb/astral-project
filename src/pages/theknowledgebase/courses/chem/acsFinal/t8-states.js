// ACS guide, Chapter 8 States of Matter, pages 97-110: SQ-1..SQ-11, PQ-1..PQ-30.
// Key (p. 109): SQ 1D 2C 3C 4D 5B 6C 7B 8A 9C 10C 11D. PQ 1B 2A 3C 4B 5A 6B 7D 8A 9B 10B 11D 12A 13B 14C 15C 16B 17C
// 18C 19D 20D 21A 22B 23A 24C 25B 26C 27D 28C 29C 30D.
// Figures in the guide (particle pictures, speed curves, structures, phase diagrams) are described in words.
//
// REUSE FIRST (Trey, 2026-12-04). The course already has generators for these two chapters in engine/templates/
// (ch09-*.js and ch10-*.js; the ch08-states-of-matter.js ones deal 2 or 3 choices or only a handful of different questions,
// so they are used only where they are deep enough). `reuse()` wraps one as a style, so the engine's generator, its named
// wrong answers and its worked explanation are the ones used here.
// A style is written below only where no engine template has the guide's frame: the speed-curve labelling (SQ-6), the
// hydrogen-bond picture (SQ-7), "which of these has dipole-dipole forces" (PQ-18), the lowest or highest boiling point of
// four (PQ-21, PQ-23), the pair of vapor pressure curves (SQ-9), atoms per unit cell (PQ-26), the density from a unit cell
// (SQ-10), the class of a solid (PQ-27), the phase-diagram questions (SQ-11, PQ-28 to PQ-30) and the ideal-conditions
// wording (SQ-1, PQ-2).
// An item reproduced by a style carries `p` (the test checks the generator's answer equals the guide's key). An item whose
// frame is an engine template cannot be pinned to the guide's numbers, so numeric ones carry `calc`, which recomputes the
// answer from the guide's own givens and is checked against the printed key. The rest carry a written explanation only.

import '../engine/templates/ch08-states-of-matter.js';
import '../engine/templates/ch09-b-gas-laws.js';
import '../engine/templates/ch09-c-ideal-gas.js';
import '../engine/templates/ch09-d-density.js';
import '../engine/templates/ch09-e-mixtures-stoich.js';
import '../engine/templates/ch09-f-kmt-effusion-real.js';
import '../engine/templates/ch10-a-imf.js';
import '../engine/templates/ch10-c-phases.js';
import { getChemTemplate } from '../engine/generator.js';
import { GASES, gasById, pickSpread } from '../engine/templates/_gases.js';
import { SUBSTANCES, FORCE_LIST, predict } from '../engine/templates/_imf.js';
import { acsMass, parseFormula, pickN, shuffled, list, cap, sf, fx } from './common.js';

const R = 0.08206;
const K = (c) => c + 273.15;

function reuse(id, ladder, extra = {}) {
  const t = getChemTemplate(id);
  if (!t) throw new Error(`acsFinal t8: no engine template ${id}`);
  return {
    id: id.replace(/^chem1-\d+-/, ''), title: t.name, ladder, ...extra,
    gen(h) {
      for (let k = 0; k < 6; k++) {
        const r = t.generate(h.rng, h);
        if (!r || r.choices.length < 4) continue;
        const wrong = r.choices.flatMap((value, i) => (i === r.correctIndex ? [] : [{ value, error: r.errors?.[i] ?? null, why: r.whys?.[i] ?? null }]));
        return { stem: r.stem, right: r.choices[r.correctIndex], wrong, explanation: r.explanation ?? '' };
      }
      return null;
    },
  };
}

// ------------------------------------------------------------------------------------------------
// Hint ladders. Rules and definitions only; the step that applies them to the question is the student's.

const LADDER_IDEAL = [
  'You need the two assumptions of the ideal gas model: the molecules take up no space of their own, and they do not attract one another.',
  'Ask what makes each assumption fail. Squeezing the molecules close together (high pressure, high density) makes their own volume matter. Slowing them down (low temperature) lets the attractions matter.',
  'A gas at high pressure is at high density and a gas at low pressure is at low density, so pressure and density can be treated as one variable.',
  'Look at BOTH variables in every choice; a choice that gets only one of them right is a trap.',
  'When two real gases are compared, the one with weaker attractions and smaller molecules (helium and hydrogen are the usual examples) stays closer to ideal under the same conditions.',
];
const LADDER_GAS_MASS = [
  'You need the ideal gas law, PV = nRT, and the gas constant in the units of the pressure and volume you are given.',
  'Convert the temperature to kelvin first (K = °C + 273) and, if the gas constant needs it, the pressure to atm.',
  'Density is mass per volume and moles are mass ÷ molar mass, so the density of a gas is d = (molar mass × P) ÷ (R × T).',
  'Density is an intensive property: assume a convenient sample, such as 1.00 L or 1.00 mol, and the same density comes out.',
  'To compare gases at the same T and P, the larger molar mass is the denser gas; to identify an unknown gas, find its molar mass and match it to the choices.',
  'A choice that comes from using Celsius instead of kelvin, or from leaving out R, is the usual trap.',
];
const LADDER_GAS_LAW = [
  'You need the combined gas law, P₁V₁/T₁ = P₂V₂/T₂, and the fact that temperature must be in kelvin.',
  'Cross out whatever is constant in this question: constant pressure leaves V₁/T₁ = V₂/T₂, constant temperature leaves P₁V₁ = P₂V₂.',
  'Convert every temperature to kelvin (K = °C + 273) before it goes into a ratio.',
  'Rearrange for the unknown first, then put in numbers; if the answer is asked in °C, convert back at the end.',
  'Before you calculate, say which way the answer should move (more pressure means less volume, more temperature means more volume); a result that moves the wrong way means the ratio is upside down.',
];
const LADDER_GAS_STOICH = [
  'You need the ideal gas law, PV = nRT, the molar mass of each substance given, and the mole ratio from the balanced equation.',
  'Plan the route first: given mass → moles (molar mass) → moles of the other substance (mole ratio) → the volume or mass asked for.',
  'Use PV = nRT only where a gas volume has to become moles, or moles of gas have to become a volume; put T in kelvin and match R to the units.',
  'Keep track of which substance each number belongs to: the molar mass is for the solid or liquid reactant, and the mole ratio links it to the gas.',
  'For a percent yield, the amount from the equation is the theoretical yield: divide the measured amount by it, in the same units.',
  'A choice that comes from skipping the mole ratio, or from using °C instead of kelvin, is the usual trap.',
];
const LADDER_PARTIAL = [
  "You need the definition of partial pressure, the pressure a gas would exert if it filled the container alone, and Dalton's law.",
  "At the same temperature and volume, pressure is directly proportional to the number of moles (Avogadro's law), so more particles of a gas means a larger partial pressure.",
  'Partial pressure = mole fraction × total pressure, and the mole fraction is moles of that gas ÷ total moles.',
  'A particle picture counts as moles: count each kind of particle in the diagram.',
  'The molar masses of the gases do not change a partial pressure; only the number of moles does.',
];
const LADDER_KMT = [
  'You need kinetic molecular theory: the average kinetic energy of a gas depends only on its kelvin temperature, never on what the gas is.',
  'Kinetic energy is ½mv², so at one temperature a lighter molecule must move faster than a heavier one: speed goes as 1/√(molar mass).',
  'On a Maxwell-Boltzmann plot the peak is the most common speed. The lighter the gas, the farther right and the lower and broader its curve; the heavier the gas, the farther left and the taller and narrower.',
  "Diffusion and effusion rates follow the same law (Graham's law): rate₁/rate₂ = √(molar mass₂ ÷ molar mass₁).",
  'For a pressure argument, pressure comes from how often the molecules hit the wall and how hard each hit is; ask how a change in temperature affects each.',
  'Use the molar mass of the whole molecule (a diatomic gas such as F₂ or Cl₂ counts both atoms).',
];
const LADDER_IMF = [
  'You need the three kinds of intermolecular force and what each requires: dispersion (every particle), dipole-dipole (a permanent dipole, so a polar molecule) and hydrogen bonding (H bonded directly to N, O or F).',
  'Draw the Lewis structure and find the shape; a molecule is polar only if its bond dipoles do not cancel.',
  'A hydrogen bond is an attraction BETWEEN molecules: from the N, O or F of one molecule to an H that is bonded to N, O or F in another. It is never a bond inside a molecule.',
  'Every substance has dispersion forces, and a molecule that can hydrogen bond also has dipole-dipole forces.',
  'Ion-dipole forces need an ion, so they do not appear in a pure molecular substance.',
];
const LADDER_BP = [
  'You need the link between boiling point and intermolecular forces: stronger attractions take more energy to overcome, so the boiling point is higher.',
  'List the forces each substance has, then rank by TYPE first: dispersion only < dipole-dipole < hydrogen bonding, with ionic compounds above all of them.',
  'Compare size second: for the same kind of force, a larger and more polarizable electron cloud gives stronger dispersion forces.',
  'Apply type-then-size only to molecules of similar size; a much heavier molecule can outweigh a stronger kind of force.',
  'Find each structure before ranking: is it polar, is there an H on N, O or F, is it ionic?',
];
const LADDER_VP = [
  'You need the meaning of vapor pressure: the pressure of the vapor in equilibrium with a liquid at a given temperature.',
  'Stronger intermolecular forces hold molecules in the liquid, so fewer escape: lower vapor pressure, higher boiling point and higher enthalpy of vaporization.',
  'Weaker forces do the opposite: more molecules in the vapor and a higher vapor pressure.',
  'Vapor pressure rises with temperature for every liquid, and at any one temperature the curve of the substance with the weaker forces lies above the other.',
  'If the forces are of the same kind, compare molar masses: the larger molecule has the stronger dispersion forces.',
];
const LADDER_CELL = [
  'You need to know how atoms are shared in a cubic unit cell: a corner atom is shared by 8 cells (1/8 of it is inside), a face atom by 2 cells (1/2 inside), and an atom in the center belongs wholly to the cell.',
  'Count each kind of position: corners (8 of them), faces (6), body center (1).',
  'Add the fractions for the lattice named: simple cubic has only corners, body-centered adds the center, face-centered adds the faces.',
  'For a density, convert the edge length to cm (1 pm = 10⁻¹⁰ cm), cube it for the cell volume, and get the mass in one cell from the atoms per cell, the molar mass and Avogadro\'s number.',
  "Density = (atoms per cell × molar mass ÷ Avogadro's number) ÷ cell volume.",
];
const LADDER_SOLID = [
  'You need the four classes of solid and what each looks like: ionic, metallic, molecular and covalent-network.',
  'Check the electrical behavior: a solid that conducts electricity is metallic; an ionic solid conducts only when molten or dissolved.',
  'Check the melting point: molecular solids melt low (usually below about 300 °C), ionic solids high (several hundred to 3000 °C), and covalent-network solids highest and are extremely hard.',
  'Check solubility: an ionic solid dissolves in water to give a conducting solution; a molecular solid that dissolves gives a nonconducting solution (unless it reacts with the water); metals and network solids do not dissolve.',
  'Choose the class that fits every observation, not just one.',
];
const LADDER_PD = [
  'You need the layout of a phase diagram of pressure against temperature: solid at low temperature and high pressure, gas at high temperature and low pressure, liquid between them, with three lines that meet at the triple point.',
  'Find the starting point and the ending point and name the region each one is in.',
  'Name the change from the regions crossed: solid to liquid is melting, liquid to solid freezing, liquid to gas vaporization (evaporation or boiling), gas to liquid condensation, solid to gas sublimation, gas to solid deposition.',
  'Moving right at constant pressure is heating; moving up at constant temperature is raising the pressure.',
  'The normal boiling point is where the liquid-gas line crosses 1 atm; the normal melting point is where the solid-liquid line crosses 1 atm.',
  'In a particle picture, widely separated moving particles are a gas, particles touching but disordered are a liquid, and particles in a regular array are a solid.',
];

// ------------------------------------------------------------------------------------------------
// SQ-1, PQ-1, PQ-2: when a gas behaves ideally

const styleIdeal = {
  id: 'ideal-conditions', title: 'When a gas behaves ideally', space: 8, ladder: LADDER_IDEAL,
  gen(h, p) {
    const x = p?.x ?? h.pick(['pressure', 'density']);
    const ask = p?.ask ?? h.pick(['most', 'approach', 'least', 'accurate']);
    const lead = { most: 'A gas behaves most ideally at', approach: 'All gases approach ideal behavior under conditions of', least: 'A real gas deviates the most from ideal behavior at', accurate: 'The ideal gas law is most accurate at' }[ask];
    const [xw, tw] = x === 'pressure' ? ['pressures', 'temperatures'] : ['density', 'temperature'];
    const combo = (a, b) => `${a} ${xw} and ${b} ${tw}.`;
    const ideal = ask !== 'least';
    const right = ideal ? combo('low', 'high') : combo('high', 'low');
    return {
      stem: lead, right,
      wrong: [combo('high', 'low'), combo('high', 'high'), combo('low', 'low'), combo('low', 'high')].filter((w) => w !== right),
      explanation: `The ideal gas model assumes the molecules take up no space and do not attract one another. Low ${x} keeps the molecules far apart, so their own volume does not matter, and high temperature keeps them moving fast, so attractions have little effect. ${ideal ? 'Any other combination breaks one of the two assumptions.' : `High ${x} crowds the molecules and low temperature lets the attractions act, so both assumptions fail at once.`}`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// SQ-6: which gas is which curve

const styleMbLabel = {
  id: 'mb-label', title: 'Maxwell-Boltzmann curves: label every curve', ladder: LADDER_KMT,
  gen(h, p) {
    const gases = p ? p.ids.map(gasById) : pickSpread(h, GASES, 4, 0.12);
    const heavy = [...gases].sort((a, b) => b.M - a.M);
    const row = (xs) => xs.map((g, i) => `${['I', 'II', 'III', 'IV'][i]} ${g.f}`).join(', ');
    const atoms = (g) => Object.values(parseFormula(g.id)).reduce((s, n) => s + n, 0);
    const right = row(heavy);
    const wrong = [
      { value: row([...heavy].reverse()), error: 'speed-order-reversed', why: 'put the heaviest gas on the fastest curve; the heaviest molecules are the slowest' },
      { value: row([...gases].sort((a, b) => atoms(b) - atoms(a) || a.M - b.M)), error: 'ordered-by-atom-count', why: 'ordered the gases by the number of atoms in the molecule instead of by molar mass' },
      { value: row([...gases].sort((a, b) => b.M / atoms(b) - a.M / atoms(a))), error: 'atomic-not-molecular-mass', why: 'used the mass of one atom for a diatomic gas instead of the mass of the molecule' },
      { value: row([heavy[1], heavy[0], heavy[2], heavy[3]]), error: 'two-curves-swapped', why: 'swapped the two slowest curves' },
      { value: row([heavy[0], heavy[1], heavy[3], heavy[2]]), error: 'two-curves-swapped', why: 'swapped the two fastest curves' },
    ].filter((w) => w.value !== right);
    return {
      stem: `The graph represents four different gases at the same temperature. Curve I peaks at the lowest speed and is the tallest and narrowest; curve IV peaks at the highest speed and is the lowest and broadest. Which are the correct labels for curves I-IV?\nGases: ${list(shuffled(h, gases).map((g) => g.f))}`,
      right, wrong,
      explanation: `All gases at one temperature have the same average kinetic energy, so the heavier the molecule the slower it moves (u_rms = √(3RT/molar mass)). Molar masses: ${heavy.map((g) => `${g.f} ${g.M}`).join(', ')} g·mol⁻¹. The heaviest gas gives the slowest, tallest curve (I) and the lightest the fastest, broadest curve (IV): ${right}.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// SQ-7: a hydrogen bond between two molecules, drawn as a dashed line

const HB_MOL = [
  ['methanol', 'oxygen', true], ['ethanol', 'oxygen', true], ['1-propanol', 'oxygen', true], ['2-propanol', 'oxygen', true], ['water', 'oxygen', false],
  ['hydrogen peroxide', 'oxygen', false], ['ammonia', 'nitrogen', false], ['methylamine', 'nitrogen', true], ['ethylamine', 'nitrogen', true], ['hydrogen fluoride', 'fluorine', false],
];
const styleHBond = {
  id: 'h-bond-picture', title: 'Where the hydrogen bond is drawn between two molecules', space: HB_MOL.length, ladder: LADDER_IMF,
  gen(h, p) {
    const [name, X, hasC] = p ? HB_MOL.find((m) => m[0] === p.name) : h.pick(HB_MOL);
    const right = `The dashed line joins the ${X} atom of one molecule to the hydrogen bonded to the ${X} atom of the other molecule.`;
    const wrong = hasC ? [
      { value: `The dashed line joins the hydrogen on the ${X} of one molecule to the carbon atom of the other molecule.`, error: 'h-to-carbon', why: 'joined the correct hydrogen to a carbon, which has no lone pair to attract it' },
      { value: `The dashed line joins the ${X} atom of one molecule to a hydrogen bonded to carbon in the other molecule.`, error: 'wrong-hydrogen', why: 'used a hydrogen bonded to carbon; the hydrogen must be the one bonded to the N, O or F' },
      { value: 'The dashed line joins a hydrogen of one molecule to a hydrogen of the other molecule.', error: 'h-to-h', why: 'joined two hydrogen atoms, which carry the same partial charge and repel' },
    ] : [
      { value: `The dashed line joins the ${X} atom of one molecule to the ${X} atom of the other molecule.`, error: 'x-to-x', why: 'joined two atoms with the same partial charge, which repel' },
      { value: 'The dashed line joins a hydrogen of one molecule to a hydrogen of the other molecule.', error: 'h-to-h', why: 'joined two hydrogen atoms, which carry the same partial charge and repel' },
      { value: `The dashed line lies inside one molecule, along its own ${X}-hydrogen bond.`, error: 'covalent-bond-not-imf', why: 'drew a bond within a molecule, but a hydrogen bond is an attraction between molecules' },
    ];
    return {
      stem: `Which correctly describes a hydrogen bond between two molecules of ${name}? The hydrogen bond is represented as a dashed line.`,
      right, wrong,
      explanation: `A hydrogen bond is an attraction between molecules, not a covalent bond within one. It forms between the ${X} (with its lone pair, partial negative charge) of one molecule and the hydrogen that is bonded to ${X} (partial positive charge) in a neighbor. A hydrogen on carbon does not qualify, and two atoms with the same partial charge repel.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// PQ-18: which of these compounds have dipole-dipole forces

const POLAR_TABLE = [
  ['NF₃', true, 'trigonal pyramidal'], ['Cl₂O', true, 'bent'], ['SO₂', true, 'bent'], ['NH₃', true, 'trigonal pyramidal'], ['H₂O', true, 'bent'], ['PCl₃', true, 'trigonal pyramidal'],
  ['CH₃Cl', true, 'tetrahedral with one different outer atom'], ['CH₂Cl₂', true, 'tetrahedral with two different outer atoms'], ['SF₄', true, 'seesaw'], ['HCl', true, 'diatomic with two different atoms'],
  ['ClF₃', true, 'T-shaped'], ['H₂S', true, 'bent'], ['CHCl₃', true, 'tetrahedral with one different outer atom'], ['HCN', true, 'linear with two different ends'], ['SCl₂', true, 'bent'], ['BrF₅', true, 'square pyramidal'],
  ['BCl₃', false, 'trigonal planar'], ['XeF₂', false, 'linear'], ['CO₂', false, 'linear'], ['CH₄', false, 'tetrahedral'], ['CCl₄', false, 'tetrahedral'], ['BF₃', false, 'trigonal planar'],
  ['SF₆', false, 'octahedral'], ['CS₂', false, 'linear'], ['XeF₄', false, 'square planar'], ['PCl₅', false, 'trigonal bipyramidal'], ['BeCl₂', false, 'linear'], ['SiF₄', false, 'tetrahedral'], ['SO₃', false, 'trigonal planar'],
].map(([f, polar, shape]) => ({ f, polar, shape }));
const ROMAN4 = ['I', 'II', 'III', 'IV'];
const romanSet = (idx) => (idx.length === 1 ? `${ROMAN4[idx[0]]} only` : list(idx.map((i) => ROMAN4[i])));
const styleDipole = {
  id: 'dipole-which', title: 'Which of these compounds have dipole-dipole forces', ladder: LADDER_IMF,
  gen(h, p) {
    let four;
    if (p) four = p.fs.map((f) => POLAR_TABLE.find((m) => m.f === f));
    else {
      const nPolar = h.pick([1, 2, 2, 3]);
      four = shuffled(h, [...pickN(h, POLAR_TABLE.filter((m) => m.polar), nPolar), ...pickN(h, POLAR_TABLE.filter((m) => !m.polar), 4 - nPolar)]);
    }
    const yes = four.flatMap((m, i) => (m.polar ? [i] : []));
    const subsets = [];
    for (let mask = 1; mask < 16; mask++) subsets.push([0, 1, 2, 3].filter((i) => mask & (1 << i)));
    const dist = (s) => [0, 1, 2, 3].filter((i) => s.includes(i) !== yes.includes(i)).length;
    const right = romanSet(yes);
    const wrong = shuffled(h, subsets.filter((s) => romanSet(s) !== right)).sort((a, b) => dist(a) - dist(b)).slice(0, 4).map(romanSet);
    return {
      stem: `Which compound(s) exhibit(s) dipole-dipole forces?\n${four.map((m, i) => `${ROMAN4[i]}  ${m.f}`).join('    ')}`,
      right, wrong,
      explanation: `Dipole-dipole forces need a permanent dipole, so a polar molecule. ${four.map((m, i) => `${ROMAN4[i]} ${m.f}: ${m.shape}, ${m.polar ? 'the bond dipoles do not cancel, so it is polar' : 'the bond dipoles cancel, so it is nonpolar'}`).join('; ')}.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// PQ-21, PQ-23: the lowest or highest boiling point of four substances (real boiling points; the forces rule must agree)

const styleBpExtreme = {
  id: 'bp-extreme', title: 'Which substance has the lowest (or highest) boiling point', ladder: LADDER_BP,
  gen(h) {
    const lowest = h.rng() < 0.7;
    for (let t = 0; t < 80; t++) {
      const four = pickN(h, SUBSTANCES, 4).sort((a, b) => a.bp - b.bp);
      const ext = lowest ? four[0] : four[3];
      const next = lowest ? four[1] : four[2];
      if (Math.abs(next.bp - ext.bp) < 20) continue;
      const others = four.filter((s) => s !== ext);
      if (!others.every((o) => predict(ext, o)?.winner === (lowest ? o : ext))) continue;
      return {
        stem: `Which substance has the ${lowest ? 'lowest' : 'highest'} boiling point?`, right: ext.f, wrong: others.map((o) => o.f),
        explanation: `Stronger attractions give a higher boiling point.\n${four.map((s) => `${s.f} (${s.name}): ${FORCE_LIST[s.type]}; ${s.M.toFixed(1)} g·mol⁻¹; boils at ${String(s.bp).replace('-', '−')} °C`).join('\n')}\nThe ${lowest ? 'weakest' : 'strongest'} attractions, and so the ${lowest ? 'lowest' : 'highest'} boiling point, belong to ${ext.f}.`,
      };
    }
    return null;
  },
};

// ------------------------------------------------------------------------------------------------
// SQ-9: two vapor pressure curves, which is which

const VP_FAMILIES = [
  [['methanol', 'CH₃OH', 65], ['ethanol', 'CH₃CH₂OH', 78], ['1-propanol', 'CH₃CH₂CH₂OH', 97], ['1-butanol', 'CH₃CH₂CH₂CH₂OH', 118], ['1-pentanol', 'CH₃CH₂CH₂CH₂CH₂OH', 138], ['1-hexanol', 'CH₃CH₂CH₂CH₂CH₂CH₂OH', 157]],
  [['pentane', 'CH₃CH₂CH₂CH₂CH₃', 36], ['hexane', 'CH₃CH₂CH₂CH₂CH₂CH₃', 69], ['heptane', 'CH₃CH₂CH₂CH₂CH₂CH₂CH₃', 98], ['octane', 'CH₃CH₂CH₂CH₂CH₂CH₂CH₂CH₃', 126]],
  [['acetone', 'CH₃COCH₃', 56], ['2-butanone', 'CH₃COCH₂CH₃', 80], ['2-pentanone', 'CH₃COCH₂CH₂CH₃', 102], ['2-hexanone', 'CH₃COCH₂CH₂CH₂CH₃', 128]],
  [['methylamine', 'CH₃NH₂', -6], ['ethylamine', 'CH₃CH₂NH₂', 17], ['propylamine', 'CH₃CH₂CH₂NH₂', 48], ['butylamine', 'CH₃CH₂CH₂CH₂NH₂', 78]],
];
const styleVpCurves = {
  id: 'vp-curves', title: 'Two vapor pressure curves: which curve is which substance', ladder: LADDER_VP,
  gen(h, p) {
    let small, big;
    if (p) {
      const fam = VP_FAMILIES.find((f) => f.some((m) => m[0] === p.a));
      [small, big] = [fam.find((m) => m[0] === p.a), fam.find((m) => m[0] === p.b)];
    } else {
      const fam = h.pick(VP_FAMILIES);
      [small, big] = pickN(h, fam, 2).sort((a, b) => a[2] - b[2]);
    }
    const upper = p ? p.upper : h.rng() < 0.5;
    const T = p?.T ?? h.pick([25, 30, 35, 40, 45]);
    const [a, b] = p || h.rng() < 0.5 ? [small, big] : [big, small];
    // The smaller molecule has the weaker forces and so the higher vapor pressure: it is the upper curve.
    const curveA = upper ? small : big;
    const other = curveA === small ? big : small;
    const sentence = (m, o, weaker) => `curve A is ${m[0]} because ${m[0]} has ${weaker ? 'weaker' : 'stronger'} intermolecular forces than ${o[0]}.`;
    const right = sentence(curveA, other, curveA === small);
    return {
      stem: `Two vapor pressure curves, A and B, are shown. One is for ${a[0]}, ${a[1]}, and the other is for ${b[0]}, ${b[1]}. At ${T} °C, curve A is the ${upper ? 'upper' : 'lower'} curve (the ${upper ? 'higher' : 'lower'} vapor pressure). Which statement correctly completes the sentence?\nAt T = ${T} °C,`,
      right,
      wrong: [sentence(other, curveA, other === small), sentence(curveA, other, curveA !== small), sentence(other, curveA, other !== small)],
      explanation: `${small[0]} and ${big[0]} have the same kinds of intermolecular force, so the larger molecule (${big[0]}) has the stronger dispersion forces. Stronger forces mean fewer molecules in the vapor and a lower vapor pressure, so ${big[0]} gives the lower curve and ${small[0]} the upper curve. Curve A is the ${upper ? 'upper' : 'lower'} one: ${right}`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// PQ-26: how many atoms are in one unit cell

const CELLS = {
  'simple cubic': { n: 1, wrong: [[8, 'counted each of the 8 corner atoms as a whole atom'], [2, 'used the count for a body-centered cell'], [4, 'used the count for a face-centered cell'], [9, 'counted the corners and a center atom']] },
  'body-centered cubic': { n: 2, wrong: [[9, 'counted all 8 corner atoms and the center atom as whole atoms'], [1, 'counted only the center atom, or only the corners'], [4, 'used the count for a face-centered cell'], [8, 'counted the corners as whole atoms and left out the center']] },
  'face-centered cubic': { n: 4, wrong: [[14, 'counted all 8 corner atoms and all 6 face atoms as whole atoms'], [7, 'counted the corners as one atom and the 6 face atoms as whole atoms'], [2, 'used the count for a body-centered cell'], [6, 'counted only the 6 face atoms, each as a whole atom']] },
};
const CELL_METALS = [
  ['aluminum', 'face-centered cubic'], ['copper', 'face-centered cubic'], ['silver', 'face-centered cubic'], ['gold', 'face-centered cubic'], ['nickel', 'face-centered cubic'], ['lead', 'face-centered cubic'],
  ['platinum', 'face-centered cubic'], ['calcium', 'face-centered cubic'], ['iron', 'body-centered cubic'], ['chromium', 'body-centered cubic'], ['vanadium', 'body-centered cubic'], ['tungsten', 'body-centered cubic'],
  ['sodium', 'body-centered cubic'], ['potassium', 'body-centered cubic'], ['molybdenum', 'body-centered cubic'], ['barium', 'body-centered cubic'], ['polonium', 'simple cubic'],
];
const styleUnitCell = {
  id: 'unit-cell-count', title: 'Atoms in one unit cell', ladder: LADDER_CELL,
  gen(h, p) {
    const [metal, lattice] = p ? CELL_METALS.find((m) => m[0] === p.metal) : h.pick(CELL_METALS);
    const c = CELLS[lattice];
    const form = p?.form ?? h.pick([0, 1, 2]);
    const stem = [
      `${cap(metal)} metal crystallizes in a ${lattice} unit cell. How many ${metal} atoms are in one unit cell?`,
      `The unit cell of ${metal} is ${lattice}. How many ${metal} atoms belong to one unit cell?`,
      `A ${lattice} unit cell of ${metal} contains how many atoms of ${metal}?`,
    ][form];
    const parts = { 'simple cubic': '8 corners × 1/8 = 1', 'body-centered cubic': '8 corners × 1/8 + 1 center = 2', 'face-centered cubic': '8 corners × 1/8 + 6 faces × 1/2 = 4' }[lattice];
    return {
      stem, right: String(c.n),
      wrong: c.wrong.map(([v, why]) => ({ value: String(v), error: 'unit-cell-count', why })),
      explanation: `A ${lattice} cell: ${parts} atoms per unit cell. Atoms at corners are shared by 8 cells and atoms on faces by 2, so they count as fractions; only an atom wholly inside counts as 1.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// PQ-27: classify a solid from its observed properties

const SOLIDS = [
  ['molecular solid', 'Osmium(VIII) oxide', 'OsO₄', 'a pale-yellow solid with a melting point of 40 °C and a boiling point of 130 °C. It is an electrical insulator. It is soluble in water, but the resulting solution is not conducting'],
  ['molecular solid', 'Iodine', 'I₂', 'a dark purple-black solid with a melting point of 114 °C and a boiling point of 184 °C. It is an electrical insulator, and it dissolves in hexane to give a solution that does not conduct'],
  ['molecular solid', 'Naphthalene', 'C₁₀H₈', 'a soft white solid that melts at 80 °C. It does not conduct electricity, it is insoluble in water, and it dissolves in hexane to give a nonconducting solution'],
  ['molecular solid', 'White phosphorus', 'P₄', 'a waxy solid with a melting point of 44 °C and a boiling point of 281 °C. It is an electrical insulator and it is insoluble in water'],
  ['molecular solid', 'Sulfur', 'S₈', 'a yellow, brittle solid that melts at 115 °C. It does not conduct electricity and it is insoluble in water'],
  ['molecular solid', 'Sucrose', 'C₁₂H₂₂O₁₁', 'a white crystalline solid that melts near 186 °C. It does not conduct electricity, and it dissolves in water to give a solution that does not conduct'],
  ['molecular solid', 'Dry ice', 'CO₂', 'a white solid that sublimes at −78 °C at 1 atm. It is an electrical insulator and it is soft'],
  ['ionic solid', 'Sodium chloride', 'NaCl', 'a white, brittle solid with a melting point of 801 °C. It does not conduct electricity as a solid but does when molten, and it dissolves in water to give a solution that conducts'],
  ['ionic solid', 'Potassium bromide', 'KBr', 'a colorless, brittle crystal with a melting point of 734 °C. The solid is an electrical insulator, the molten liquid conducts, and the aqueous solution conducts'],
  ['ionic solid', 'Lithium fluoride', 'LiF', 'a hard, brittle white solid with a melting point of 845 °C. It is an insulator as a solid, the melt conducts electricity, and it is slightly soluble in water to give a conducting solution'],
  ['ionic solid', 'Magnesium oxide', 'MgO', 'a hard, brittle white solid with a melting point of 2852 °C. It is an electrical insulator as a solid, and the molten oxide conducts electricity'],
  ['ionic solid', 'Calcium fluoride', 'CaF₂', 'a hard, brittle crystal with a melting point of 1418 °C. It does not conduct electricity as a solid but does when molten'],
  ['ionic solid', 'Barium chloride', 'BaCl₂', 'a white, brittle solid with a melting point of 962 °C. It is an electrical insulator as a solid, and its solution in water conducts electricity'],
  ['metallic solid', 'Copper', 'Cu', 'a reddish solid with a melting point of 1085 °C. It conducts electricity as a solid, can be drawn into wire, and is insoluble in water'],
  ['metallic solid', 'Iron', 'Fe', 'a gray solid with a melting point of 1538 °C. It is malleable, conducts electricity as a solid and is insoluble in water'],
  ['metallic solid', 'Sodium', 'Na', 'a soft, silvery solid that melts at 98 °C. It is a good electrical conductor and can be cut with a knife'],
  ['metallic solid', 'Tungsten', 'W', 'a gray solid with a melting point of 3422 °C. It is ductile, has a bright luster, and conducts electricity as a solid'],
  ['metallic solid', 'Silver', 'Ag', 'a lustrous, malleable solid with a melting point of 962 °C. It conducts electricity better than any other element and is insoluble in water'],
  ['metallic solid', 'Zinc', 'Zn', 'a bluish-white solid with a melting point of 420 °C. It conducts electricity as a solid, is malleable when warm, and is insoluble in water'],
  ['covalent-network solid', 'Diamond', 'C', 'a transparent solid that does not melt below 3500 °C and is the hardest known natural material. It is an electrical insulator and is insoluble in every common solvent', 'diamond'],
  ['covalent-network solid', 'Quartz', 'SiO₂', 'a hard, clear solid with a melting point of 1710 °C. It is an electrical insulator and is insoluble in water'],
  ['covalent-network solid', 'Silicon carbide', 'SiC', 'an extremely hard solid used as an abrasive, which does not melt below 2700 °C. It is insoluble in water and does not conduct electricity well'],
  ['covalent-network solid', 'Cubic boron nitride', 'BN', 'an extremely hard solid that is stable above 2500 °C. It is an electrical insulator and is insoluble in water'],
].map(([kind, name, f, facts, called]) => ({ kind, name, f, facts, called: called ?? f }));
const SOLID_KINDS = ['covalent-network solid', 'ionic solid', 'metallic solid', 'molecular solid'];
const SOLID_WHY = {
  'molecular solid': 'Low melting and boiling points, no conduction, and a nonconducting solution all point to separate molecules held by weak intermolecular forces.',
  'ionic solid': 'A brittle solid that conducts only when molten or dissolved is a lattice of ions: ionic.',
  'metallic solid': 'A solid that conducts electricity, is malleable or ductile and does not dissolve is a metal.',
  'covalent-network solid': 'Extreme hardness and a very high melting point in an insulator that dissolves in nothing mean one giant network of covalent bonds.',
};
const styleSolid = {
  id: 'solid-type', title: 'Classifying a solid from its properties', space: SOLIDS.length, ladder: LADDER_SOLID,
  gen(h, p) {
    const s = p ? SOLIDS.find((x) => x.f === p.f) : h.pick(SOLIDS);
    return {
      stem: `${s.name}, ${s.f}, is ${s.facts}. Based on these observations what is the most appropriate classification of ${s.called}?`,
      right: s.kind, wrong: SOLID_KINDS.filter((k) => k !== s.kind),
      explanation: `${SOLID_WHY[s.kind]} The other classes each contradict at least one observation: ionic solids are brittle and conduct only when molten or dissolved, metals conduct as solids, molecular solids melt low, and covalent-network solids are extremely hard with very high melting points.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// SQ-10: density of a metal from its cubic unit cell

const DENSITY_METALS = [
  ['aluminum', 'Al', 'face-centered cubic', 405], ['copper', 'Cu', 'face-centered cubic', 362], ['silver', 'Ag', 'face-centered cubic', 409], ['gold', 'Au', 'face-centered cubic', 408],
  ['nickel', 'Ni', 'face-centered cubic', 352], ['lead', 'Pb', 'face-centered cubic', 495], ['platinum', 'Pt', 'face-centered cubic', 392],
  ['iron', 'Fe', 'body-centered cubic', 287], ['chromium', 'Cr', 'body-centered cubic', 291], ['vanadium', 'V', 'body-centered cubic', 305], ['tungsten', 'W', 'body-centered cubic', 317],
  ['sodium', 'Na', 'body-centered cubic', 429], ['potassium', 'K', 'body-centered cubic', 533], ['molybdenum', 'Mo', 'body-centered cubic', 315], ['barium', 'Ba', 'body-centered cubic', 503],
];
const gcm3 = (x) => `${sf(x, 3)} g·cm⁻³`;
const styleCellDensity = {
  id: 'cell-density', title: 'Density of a metal from its cubic unit cell', ladder: LADDER_CELL,
  gen(h, p) {
    const [metal, sym, lattice, edge] = p ? DENSITY_METALS.find((m) => m[0] === p.metal) : h.pick(DENSITY_METALS);
    const n = CELLS[lattice].n;
    const M = acsMass(sym);
    const cm = edge * 1e-10;
    const rho = (n * M) / (6.022e23 * cm ** 3);
    const stem = [
      `${cap(metal)} (${sym}) crystallizes in a ${lattice} lattice with a unit cell edge length of ${edge} pm. What is the density of ${metal}?`,
      `The unit cell of ${metal} is ${lattice}, with an edge length of ${edge} pm. What is the density of ${metal} in g·cm⁻³?`,
      `A ${lattice} unit cell of ${metal} has an edge length of ${edge} pm. Calculate the density of the metal.`,
    ][p?.form ?? h.pick([0, 1, 2])];
    const at = (k) => (rho * k) / n;
    const wrong = [
      [1, 'counted one atom per unit cell'], [4, 'counted four atoms per unit cell, as in a face-centered cell'], [2, 'counted two atoms per unit cell, as in a body-centered cell'], [8, 'counted all 8 corner atoms as whole atoms'],
    ].filter(([k]) => k !== n).map(([k, why]) => ({ value: gcm3(at(k)), error: 'atoms-per-cell', why }));
    wrong.splice(2, 0, { value: gcm3(rho / (n * n)), error: 'atoms-per-cell-inverted', why: 'inverted the number of atoms per unit cell' });
    return {
      stem, right: gcm3(rho), wrong,
      explanation: `A ${lattice} cell holds ${n} atoms. Edge ${edge} pm = ${edge}×10⁻¹⁰ cm, so the cell volume is (${edge}×10⁻¹⁰ cm)³ = ${sf(cm ** 3, 3)} cm³. Mass in one cell = ${n} atoms × ${fx(M, 2)} g·mol⁻¹ ÷ 6.022×10²³ atoms·mol⁻¹ = ${sf((n * M) / 6.022e23, 3)} g. Density = ${sf((n * M) / 6.022e23, 3)} g ÷ ${sf(cm ** 3, 3)} cm³ = ${gcm3(rho)}.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// PQ-29, PQ-30: the name of a change of state, from two regions of a phase diagram or from a particle picture

const CHANGES = [
  { from: 'solid', to: 'liquid', name: 'melting' },
  { from: 'liquid', to: 'solid', name: 'freezing' },
  { from: 'liquid', to: 'gas', name: 'evaporation' },
  { from: 'gas', to: 'liquid', name: 'condensation' },
  { from: 'solid', to: 'gas', name: 'sublimation' },
  { from: 'gas', to: 'solid', name: 'deposition' },
];
const PARTICLES = { gas: 'a few widely separated particles moving freely', liquid: 'particles touching one another but arranged at random', solid: 'particles packed in a regular repeating array' };
const stylePdMove = {
  id: 'pd-move-name', title: 'Naming the change of state between two regions of a phase diagram', space: 36, ladder: LADDER_PD,
  gen(h, p) {
    const c = p ? CHANGES.find((x) => x.from === p.from && x.to === p.to) : h.pick(CHANGES);
    const reverse = CHANGES.find((x) => x.from === c.to && x.to === c.from);
    const frame = p?.frame ?? h.pick(['points', 'picture']);
    const form = p?.form ?? h.pick([0, 1, 2]);
    const stem = frame === 'points' ? [
      `On the phase diagram of a pure substance, point A lies in the ${c.from} region and point B lies in the ${c.to} region. The process described by changing the system from point A to point B is ____.`,
      `A pure substance is at point A in the ${c.from} region of its phase diagram. It is changed to point B in the ${c.to} region. What is this process called?`,
      `Point A on a phase diagram is in the ${c.from} region and point B is in the ${c.to} region. Moving the system from A to B is an example of ____.`,
    ][form] : [
      `A particle-level picture shows ${PARTICLES[c.from]} changing to ${PARTICLES[c.to]}. What is the name of this change of state?`,
      `The particle diagrams show a sample going from ${PARTICLES[c.from]} to ${PARTICLES[c.to]}. This change of state is called ____.`,
      `A sample changes so that ${PARTICLES[c.from]} become ${PARTICLES[c.to]}. Which term describes this process?`,
    ][form];
    return {
      stem, right: c.name,
      wrong: [{ value: reverse.name, error: 'reversed-process', why: `named the opposite change, ${reverse.name}, which goes ${c.to} to ${c.from}` }, ...pickN(h, CHANGES.filter((x) => x !== c && x !== reverse), 2).map((o) => o.name)],
      explanation: `${cap(c.from)} to ${c.to} is ${c.name}; the reverse, ${reverse.name}, goes ${c.to} to ${c.from}. The six changes: solid to liquid is melting, liquid to solid freezing, liquid to gas evaporation (boiling), gas to liquid condensation, solid to gas sublimation, gas to solid deposition. Widely separated moving particles are a gas, particles touching at random a liquid, and a regular array a solid.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// PQ-28: which labelled point of a phase diagram is a named feature

const PD_FEATURES = [
  { id: 'triple', name: 'triple point', at: ['where the solid-liquid, liquid-gas and solid-gas lines meet', 'the point where all three lines of the diagram meet'] },
  { id: 'melt', name: 'normal melting point', at: ['where the solid-liquid line crosses the 1 atm line', 'on the solid-liquid line at a pressure of 1 atm'] },
  { id: 'boil', name: 'normal boiling point', at: ['where the liquid-gas line crosses the 1 atm line', 'on the liquid-gas line at a pressure of 1 atm'] },
  { id: 'crit', name: 'critical point', at: ['the upper end of the liquid-gas line', 'the point where the liquid-gas line ends'] },
];
const stylePdPoint = {
  id: 'pd-feature-point', title: 'Which labelled point of a phase diagram is a named feature', ladder: LADDER_PD,
  gen(h, p) {
    const order = p ? p.order.map((id) => PD_FEATURES.find((f) => f.id === id)) : shuffled(h, PD_FEATURES);
    const ask = p ? PD_FEATURES.find((f) => f.id === p.ask) : h.pick(PD_FEATURES);
    const labels = ['A', 'B', 'C', 'D'];
    const parts = order.map((f, i) => `point ${labels[i]} is ${f.at[p?.forms?.[i] ?? h.pick([0, 1])]}`);
    const right = `Point ${labels[order.indexOf(ask)]}`;
    return {
      stem: `A phase diagram of pressure against temperature has four labelled points: ${parts.slice(0, 3).join('; ')}; and ${parts[3]}. Which point corresponds to the ${ask.name} of the substance?`,
      right, wrong: labels.map((l) => `Point ${l}`).filter((v) => v !== right),
      explanation: `The ${ask.name} is ${ask.at[0]}. ${order.map((f, i) => `Point ${labels[i]} is the ${f.name}`).join('; ')}.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// SQ-11: what happens when the pressure changes at constant temperature, from the vapor pressure at that temperature

const stylePressureChange = {
  id: 'pd-pressure-change', title: 'What happens when the pressure changes at constant temperature', ladder: LADDER_PD,
  gen(h, p) {
    const T = p?.T ?? 5 * h.int(57, 96);
    const vp = p?.vp ?? 10 * h.int(30, 70);
    const up = p ? p.up : h.rng() < 0.5;
    const P1 = p?.P1 ?? (up ? vp - 10 * h.int(4, 15) : vp + 10 * h.int(4, 15));
    const P2 = p?.P2 ?? (up ? vp + 8 * h.int(3, 12) : vp - 8 * h.int(3, 12));
    const start = up ? 'gas' : 'liquid';
    const right = up ? 'The substance condenses and becomes a liquid.' : 'The substance boils and becomes a gas.';
    const wrong = up
      ? ['The substance boils and becomes a gas.', 'The substance melts and becomes a liquid.', 'The substance sublimes and becomes a gas.']
      : ['The substance condenses and becomes a liquid.', 'The substance freezes and becomes a solid.', 'The substance sublimes and becomes a gas.'];
    return {
      stem: `A pure substance is initially at ${T} K and ${P1} torr, in the ${start} region of its phase diagram. At ${T} K the vapor pressure of its liquid is ${vp} torr. What happens to the substance when the pressure is ${up ? 'increased' : 'decreased'} to ${P2} torr at constant temperature?`,
      right, wrong,
      explanation: `At ${T} K the liquid-gas line is at ${vp} torr: above it the stable phase is liquid, below it gas. The start, ${P1} torr, is ${P1 < vp ? 'below' : 'above'} ${vp} torr (${start}); the end, ${P2} torr, is ${P2 < vp ? 'below' : 'above'} ${vp} torr (${up ? 'liquid' : 'gas'}). Only the liquid-gas line is crossed, so the change is ${up ? 'condensation' : 'boiling'}; no solid is involved.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// Topics. An engine template with fewer than 30 different instances declares how many it has (`space`).

export const TOPICS_T8 = [
  {
    id: 't8-ideal-gas', acs: 8, sq: 'SQ-1', title: 'When a gas behaves ideally', sections: ['9-3'],
    styles: [styleIdeal, reuse('chem1-09-real-gas-conditions', LADDER_IDEAL)],
    items: [
      { ref: 'SQ-1', stem: 'A gas behaves most ideally at', choices: ['high pressures and low temperatures.', 'high pressures and high temperatures.', 'low pressures and low temperatures.', 'low pressures and high temperatures.'], answer: 'D', style: 'ideal-conditions', p: { x: 'pressure', ask: 'most' } },
      { ref: 'PQ-1', stem: 'Which sample deviates most from ideal gas behavior?', choices: ['Xe at 1 atm and −50 °C', 'Xe at 200 atm and −50 °C', 'He at 200 atm and −50 °C', 'Xe at 200 atm and 1000 °C'], answer: 'B', style: 'real-gas-conditions', explanation: 'A real gas departs most from the ideal model when the molecules are crowded (high pressure), slow (low temperature) and strongly attracted to one another (a large, easily distorted atom such as Xe). Xe at 200 atm and −50 °C has all three. At 1 atm the molecules are far apart, at 1000 °C they move too fast for attractions to matter, and He is the closest of all gases to ideal.' },
      { ref: 'PQ-2', stem: 'All gases approach ideal behavior under conditions of', choices: ['low density and high temperature.', 'low density and low temperature.', 'high density and high temperature.', 'high density and low temperature.'], answer: 'A', style: 'ideal-conditions', p: { x: 'density', ask: 'approach' } },
    ],
  },
  {
    id: 't8-gas-density', acs: 8, sq: 'SQ-2', title: 'Density and molar mass of a gas (ideal gas law)', sections: ['9-3', '9-4'],
    styles: [
      reuse('chem1-09-density-forward', LADDER_GAS_MASS), reuse('chem1-09-density-comparison', LADDER_GAS_MASS),
      reuse('chem1-09-molar-mass-from-sample', LADDER_GAS_MASS), reuse('chem1-09-ideal-gas-from-mass', LADDER_GAS_MASS),
    ],
    items: [
      {
        ref: 'SQ-2', stem: 'What is the density of Xe gas at 70 °C and 2.50 atm?', choices: ['1.87 g·L⁻¹', '4.69 g·L⁻¹', '11.7 g·L⁻¹', '57.1 g·L⁻¹'], answer: 'C', style: 'density-forward',
        calc: () => (acsMass('Xe') * 2.5) / (R * K(70)),
        explanation: 'Density is intensive, so take 1.00 L: n = PV/RT = (2.50 atm)(1.00 L) ÷ (0.08206 L·atm·mol⁻¹·K⁻¹ × 343 K) = 0.0889 mol, and 0.0889 mol × 131.29 g·mol⁻¹ = 11.7 g, so d = 11.7 g·L⁻¹ (equivalently d = ℳP/RT). Choice A divides by P instead of multiplying, B leaves out R and uses 70 °C, and D uses 70 °C instead of 343 K.',
      },
      {
        ref: 'PQ-3', stem: 'What is the density of F₂(g) at 1.00 atm and 25.0 °C?', choices: ['0.776 g·L⁻¹', '0.850 g·L⁻¹', '1.55 g·L⁻¹', '1.70 g·L⁻¹'], answer: 'C', style: 'density-forward',
        calc: () => (2 * acsMass('F') * 1.0) / (R * K(25.0)),
        explanation: 'd = ℳP/RT = (38.00 g·mol⁻¹ × 1.00 atm) ÷ (0.08206 L·atm·mol⁻¹·K⁻¹ × 298 K) = 1.55 g·L⁻¹. F₂ is diatomic, so ℳ = 38.00, not 19.00 (which gives 0.776).',
      },
      {
        ref: 'PQ-4', stem: 'A 14.0 g sample of N₂(g) occupies what volume at 0 °C and 1.00 atm?', choices: ['5.60 L', '11.2 L', '14.0 L', '22.4 L'], answer: 'B', style: 'ideal-gas-from-mass',
        calc: () => ((14.0 / (2 * acsMass('N'))) * R * K(0)) / 1.0,
        explanation: 'N₂ is 28.02 g·mol⁻¹, so 14.0 g is 0.500 mol. At 0 °C and 1 atm one mole occupies about 22.4 L, so 0.500 mol occupies 11.2 L (PV = nRT gives the same). 22.4 L would be a full mole.',
      },
      { ref: 'PQ-5', stem: 'Which gas is most dense at 2 atm and 400 K?', choices: ['F₂', 'N₂', 'Ne', 'O₂'], answer: 'A', style: 'density-comparison', explanation: 'At one temperature and pressure d = ℳP/RT, so the gas with the largest molar mass is the densest: F₂ 38.0, O₂ 32.0, N₂ 28.0, Ne 20.2 g·mol⁻¹. Ne is atomic, so its mass is 20.18, not doubled.' },
      {
        ref: 'PQ-6', stem: 'In a 10.0 L vessel at 100.0 °C, 10.0 grams of an unknown gas exert a pressure of 1.13 atm. What is the gas?\nMolar mass / g·mol⁻¹: NH₃ 17, HCN 27, NO 39, NO₂ 46', choices: ['NH₃', 'HCN', 'NO', 'NO₂'], answer: 'B', style: 'molar-mass-from-sample',
        calc: () => {
          const M = (10.0 * R * K(100.0)) / (1.13 * 10.0);
          return Object.entries({ 'NH₃': 17, HCN: 27, NO: 39, 'NO₂': 46 }).sort((a, b) => Math.abs(a[1] - M) - Math.abs(b[1] - M))[0][0];
        },
        explanation: 'n = PV/RT = (1.13 atm)(10.0 L) ÷ (0.08206 × 373 K) = 0.369 mol, so ℳ = 10.0 g ÷ 0.369 mol = 27.1 g·mol⁻¹, which matches HCN (27). The guide prints 39 g·mol⁻¹ for NO as given here; the real molar mass of NO is 30.01, which does not change the answer.',
      },
    ],
  },
  {
    id: 't8-gas-laws', acs: 8, sq: 'SQ-3', title: 'Combined gas law: one gas in two conditions', sections: ['9-3'],
    styles: [
      reuse('chem1-09-single-law-unknown-condition', LADDER_GAS_LAW), reuse('chem1-09-single-law-final', LADDER_GAS_LAW),
      reuse('chem1-09-law-proportional-reasoning', LADDER_GAS_LAW),
    ],
    items: [
      {
        ref: 'SQ-3', stem: 'A 10.0 L sample of an ideal gas at 25.0 °C is heated at constant pressure until the volume has doubled. What is the final temperature of the gas?', choices: ['50.0 °C', '149 °C', '323 °C', '596 °C'], answer: 'C', style: 'single-law-unknown-condition',
        calc: () => 2 * K(25.0) - 273.15,
        explanation: 'At constant pressure V₁/T₁ = V₂/T₂ (Charles\'s law) with T in kelvin: T₂ = V₂T₁/V₁ = (20.0 L)(298 K) ÷ (10.0 L) = 596 K = 323 °C. Choice A skips the kelvin conversion, B inverts the ratio and stays in kelvin, and D is the answer in kelvin.',
        clone: {
          frame: '{A} {V} L sample of an ideal gas at {T} °C is heated at constant pressure until the volume has {change}. What is the final temperature of the gas?',
          slots: {
            V: { num: [2.0, 50.0, 1], why: 'The starting volume does not enter the answer, as in the guide.' },
            A: { from: (v) => (/^(8|11|18)\./.test(v.V) ? 'An' : 'A'), why: 'Grammar only: "An" before eight, eleven and eighteen.' },
            T: { num: [10.0, 45.0, 1], why: 'A room-range Celsius start, so skipping the kelvin conversion stays the trap.' },
            change: { pool: ['doubled', 'tripled'], why: 'A whole-number volume growth at constant pressure: the same Charles\'s-law step with kelvin.' },
          },
          guide: { A: 'A', V: '10.0', T: '25.0', change: 'doubled' },
          solve: (v) => {
            const f = v.change === 'doubled' ? 2 : 3, T = Number(v.T), Tk = K(T);
            const c = (x) => `${sf(x, 3)} °C`;
            return {
              right: c(f * Tk - 273.15),
              wrong: [c(f * T), c(Tk / f), c(f * Tk)],
              explanation: `At constant pressure V₁/T₁ = V₂/T₂ (Charles's law) with T in kelvin: T₂ = ${f} × ${sf(Tk, 3)} K = ${sf(f * Tk, 3)} K = ${sf(f * Tk - 273.15, 3)} °C. Skipping the kelvin conversion gives ${c(f * T)}, inverting the ratio gives ${c(Tk / f)}, and ${c(f * Tk)} is the kelvin value.`,
            };
          },
        },
      },
      { ref: 'PQ-7', stem: 'What happens to the volume of a fixed amount of gas if both the pressure and absolute temperature are doubled?', choices: ['halved', 'doubles', 'quadruples', 'no change'], answer: 'D', style: 'law-proportional-reasoning', explanation: 'For a fixed amount V ∝ T/P. Doubling T doubles V and doubling P halves it, so the two changes cancel: V does not change.',
        clone: {
          frame: 'What happens to the volume of a fixed amount of gas if both the pressure and absolute temperature are {change}?',
          slots: { change: { pool: ['doubled', 'tripled', 'halved'], why: 'Both changed by the same factor, so the effects still cancel: the guide\'s point.' } },
          guide: { change: 'doubled' },
          solve: (v) => {
            const sets = {
              doubled: ['halved', 'doubles', 'quadruples'],
              tripled: ['one-third as large', 'triples', 'nine times as large'],
              halved: ['doubles', 'halved', 'one-fourth as large'],
            };
            return { right: 'no change', wrong: sets[v.change], explanation: `For a fixed amount V ∝ T/P. The temperature change alone and the pressure change alone are equal and opposite, so the two cancel: V does not change. The wrong choices apply only the pressure change, only the temperature change, or both in the same direction.` };
          },
        } },
      { ref: 'PQ-8', stem: 'A sample of gas occupies 3.00 L at 1.00 atm. What volume will it occupy at 1.45 atm and the same temperature?', choices: ['2.07 L', '4.35 L', '2280 L', '1572.4 L'], answer: 'A', style: 'single-law-final', calc: () => (3.0 * 1.0) / 1.45, explanation: 'At constant temperature P₁V₁ = P₂V₂ (Boyle\'s law): V₂ = (1.00 atm)(3.00 L) ÷ 1.45 atm = 2.07 L. The pressure went up, so the volume must go down; 4.35 L multiplies instead of dividing.',
        clone: {
          frame: 'A sample of gas occupies {V1} L at 1.00 atm. What volume will it occupy at {P2} atm and the same temperature?',
          slots: {
            V1: { num: [1.00, 9.99, 2], why: 'Any starting volume: the same one-step Boyle\'s law.' },
            P2: { num: [0.50, 2.50, 2], why: 'A new pressure other than 1.00 atm; the start stays at 1.00 atm so the guide\'s torr mistakes (× 760) carry over.' },
          },
          guide: { V1: '3.00', P2: '1.45' },
          solve: (v) => {
            const V1 = Number(v.V1), P2 = Number(v.P2);
            if (P2 === 1) return null;
            return {
              right: `${sf(V1 / P2, 3)} L`,
              wrong: [`${sf(V1 * P2, 3)} L`, `${Math.round(V1 * 760)} L`, `${((V1 * 760) / P2).toFixed(1)} L`],
              explanation: `At constant temperature P₁V₁ = P₂V₂ (Boyle's law): V₂ = (1.00 atm)(${v.V1} L) ÷ ${v.P2} atm = ${sf(V1 / P2, 3)} L. Multiplying instead of dividing gives ${sf(V1 * P2, 3)} L; the two large choices bring in 760 torr where atm belongs.`,
            };
          },
        } },
    ],
  },
  {
    id: 't8-gas-stoich', acs: 8, sq: 'SQ-4', title: 'Stoichiometry with gases', sections: ['9-4'],
    styles: [
      reuse('chem1-09-gas-stoich-mass-to-volume', LADDER_GAS_STOICH), reuse('chem1-09-gas-stoich-volume-to-mass', LADDER_GAS_STOICH),
      reuse('chem1-09-gas-stoich-yield-pressure', LADDER_GAS_STOICH),
    ],
    items: [
      {
        ref: 'SQ-4', stem: 'What volume of CO₂(g), measured at 0.993 atm and 28 °C, must react in order to completely consume 59.0 g of Al₂O₃(s)?\nAl₂O₃(s) + 3CO₂(g) → Al₂(CO₃)₃(s)\nMolar mass Al₂O₃ = 101.96 g·mol⁻¹', choices: ['1.34 L', '4.03 L', '14.4 L', '43.3 L'], answer: 'D', style: 'gas-stoich-mass-to-volume',
        calc: () => (((59.0 / 101.96) * 3 * R * K(28)) / 0.993),
        explanation: 'Grams to moles to moles of the other reactant to volume: 59.0 g ÷ 101.96 g·mol⁻¹ = 0.579 mol Al₂O₃; × 3 mol CO₂ per mol Al₂O₃ = 1.74 mol CO₂; V = nRT/P = (1.74)(0.08206)(301 K) ÷ 0.993 atm = 43.3 L. Choice C leaves out the 3:1 mole ratio, B uses 28 °C instead of 301 K, and A does both.',
      },
      {
        ref: 'PQ-9', stem: 'What volume of oxygen gas, measured at 27 °C and 0.987 atm, is produced from the decomposition of 67.5 g of HgO(s)?\n2HgO(s) → 2Hg(l) + O₂(g)\nMolar mass HgO = 216.59 g·mol⁻¹', choices: ['3.49 L', '3.89 L', '6.98 L', '7.77 L'], answer: 'B', style: 'gas-stoich-mass-to-volume',
        calc: () => (((67.5 / 216.59) / 2) * R * K(27)) / 0.987,
        explanation: '67.5 g ÷ 216.59 g·mol⁻¹ = 0.3116 mol HgO; the equation gives 1 mol O₂ per 2 mol HgO, so 0.1558 mol O₂; V = nRT/P = (0.1558)(0.08206)(300 K) ÷ 0.987 atm = 3.89 L. Skipping the 2:1 ratio gives 7.77 L.',
      },
      {
        ref: 'PQ-10', stem: 'What mass of solid aluminum is needed to react with excess H₂SO₄(aq) to produce 20.0 L of H₂(g) at 1.0 atm and 298 K?\n2Al(s) + 3H₂SO₄(aq) → Al₂(SO₄)₃(aq) + 3H₂(g)\nMolar mass Al = 26.98 g·mol⁻¹', choices: ['0.545 g', '14.7 g', '22.0 g', '33.1 g'], answer: 'B', style: 'gas-stoich-volume-to-mass',
        calc: () => (((1.0 * 20.0) / (R * K(25.0))) * (2 / 3) * 26.98),
        explanation: 'Moles of H₂ first, from PV = nRT: n = (1.0 atm)(20.0 L) ÷ (0.08206 × 298 K) = 0.818 mol. The equation gives 2 mol Al per 3 mol H₂: 0.818 × 2/3 = 0.545 mol Al, and 0.545 mol × 26.98 g·mol⁻¹ = 14.7 g. The value 0.545 is the moles, not the mass.',
      },
      {
        ref: 'PQ-11', stem: 'What is the percent yield when 1.72 g of H₂O₂ decomposes and produces 375 mL of O₂ gas measured at 42 °C and 1.52 atm?\n2H₂O₂(aq) → 2H₂O(l) + O₂(g)\nMolar mass H₂O₂ = 34.02 g·mol⁻¹', choices: ['15.3%', '30.7%', '43.7%', '87.2%'], answer: 'D', style: 'gas-stoich-yield-pressure',
        calc: () => (100 * ((1.52 * 0.375) / (R * K(42)))) / (1.72 / 34.02 / 2),
        explanation: 'Actual O₂: n = PV/RT = (1.52 atm)(0.375 L) ÷ (0.08206 × 315 K) = 0.0220 mol. Theoretical O₂: 1.72 g ÷ 34.02 g·mol⁻¹ = 0.0506 mol H₂O₂, and the equation gives 1 mol O₂ per 2 mol H₂O₂, so 0.0253 mol. Percent yield = 0.0220 ÷ 0.0253 × 100 = 87.2%.',
      },
    ],
  },
  {
    id: 't8-partial-pressure', acs: 8, sq: 'SQ-5', title: 'Gas mixtures and partial pressure', sections: ['9-4'],
    styles: [
      reuse('chem1-09-dalton-particle-picture', LADDER_PARTIAL), reuse('chem1-08-mole-fraction-pressure', LADDER_PARTIAL),
    ],
    items: [
      { ref: 'SQ-5', stem: 'If the diagram shown is representative of the particles in a sample of ideal gases, which statement is true? (The diagram shows 4 particles of gas A, 5 particles of gas B and 3 particles of gas C.)', choices: ['A has the largest partial pressure.', 'B has the largest partial pressure.', 'C has the largest partial pressure.', 'All partial pressures are equal.'], answer: 'B', style: 'dalton-particle-picture', explanation: 'Count the particles: 4 of A, 5 of B, 3 of C, which stand for moles. The partial pressure is the pressure a gas would exert alone in the container, and by Avogadro\'s law pressure is proportional to moles, so the gas with the most particles (B) has the largest partial pressure.' },
      { ref: 'PQ-12', stem: 'Suppose a gas mixture contains equal moles of He(g) and O₂(g). Which is true?', choices: ['The partial pressure of each gas is the same.', 'The partial pressure of He(g) is four times the partial pressure of O₂(g).', 'The partial pressure of O₂(g) is two times the partial pressure of He(g).', 'The partial pressure of O₂(g) is eight times the partial pressure of He(g).'], answer: 'A', style: 'dalton-particle-picture', explanation: 'Partial pressure depends on moles, not on molar mass: Pᵢ = (nᵢ/n_total) × P_total. Equal moles mean equal mole fractions, so the partial pressures are equal. The molar masses (4.00 and 32.00) are a distraction.' },
      { ref: 'PQ-13', stem: 'A mixture of 3.25 moles of oxygen gas and 2.75 moles of nitrogen gas exert a total pressure of 22.4 atm. What is the partial pressure of oxygen?', choices: ['72.8 atm', '12.1 atm', '11.2 atm', '10.3 atm'], answer: 'B', style: 'mole-fraction-pressure', calc: () => (22.4 * 3.25) / (3.25 + 2.75), explanation: 'Mole fraction of oxygen = 3.25 ÷ (3.25 + 2.75) = 0.542. P(O₂) = 0.542 × 22.4 atm = 12.1 atm. The answer must be smaller than the total pressure (72.8 atm multiplies by the moles instead).' },
    ],
  },
  {
    id: 't8-kmt', acs: 8, sq: 'SQ-6', title: 'Kinetic molecular theory and molecular speeds', sections: ['9-5'],
    styles: [
      styleMbLabel, reuse('chem1-09-mb-curves', LADDER_KMT), reuse('chem1-09-kmt-reasoning', LADDER_KMT),
      reuse('chem1-09-graham-rate-ratio', LADDER_KMT),
    ],
    items: [
      { ref: 'SQ-6', stem: 'The graph represents four different gases at the same temperature. Which are the correct labels for curves I-IV? (Curve I peaks at the lowest speed and is the tallest and narrowest; curves II and III peak at higher and higher speeds and are lower and broader; curve IV peaks at the highest speed and is the lowest and broadest.)', choices: ['I CO₂, II F₂, III Cl₂, IV Kr', 'I Kr, II CO₂, III Cl₂, IV F₂', 'I Kr, II Cl₂, III CO₂, IV F₂', 'I F₂, II CO₂, III Cl₂, IV Kr'], answer: 'C', style: 'mb-label', p: { ids: ['Kr', 'Cl2', 'CO2', 'F2'] } },
      { ref: 'PQ-14', stem: 'According to kinetic-molecular theory, why does pressure increase as the temperature of an ideal gas increases?\nI  The gas molecules collide more frequently with the wall.\nII  The gas molecules collide more energetically with the wall.', choices: ['Only I', 'Only II', 'Both I and II', 'Neither I nor II'], answer: 'C', style: 'kmt-reasoning', explanation: 'A higher temperature means a higher average kinetic energy, so the molecules move faster. Faster molecules reach the wall more often (I) and hit it harder (II). Both effects raise the pressure.' },
      { ref: 'PQ-15', stem: 'For a gas sample containing equimolar amounts of nitrogen and hydrogen at 300 K, hydrogen has ___ average speed and ___ average kinetic energy compared to nitrogen.', choices: ['lower; the same', 'the same; the same', 'higher; the same', 'higher; higher'], answer: 'C', style: 'kmt-reasoning', explanation: 'At one temperature every gas has the same average kinetic energy (½mv²). Hydrogen molecules are lighter than nitrogen molecules, so to carry the same energy they must move faster: higher speed, the same kinetic energy.' },
      { ref: 'PQ-16', stem: 'The gases F₂, H₂, N₂ and O₂ at STP are represented in the plot of molecules against speed. (Curve I peaks at the lowest speed and is the tallest and narrowest; curves II and III peak at higher and higher speeds and are lower and broader; curve IV peaks at the highest speed and is the lowest and broadest.) Which gas corresponds to curve III?', choices: ['O₂', 'N₂', 'H₂', 'F₂'], answer: 'B', style: 'mb-curves', explanation: 'The heavier the molecule, the slower its average speed and the taller and narrower its curve. Molar masses: F₂ 38.0, O₂ 32.0, N₂ 28.0, H₂ 2.0 g·mol⁻¹. From slowest to fastest the curves are I F₂, II O₂, III N₂, IV H₂, so curve III is N₂.' },
      { ref: 'PQ-17', stem: 'Under the same conditions of temperature and pressure, hydrogen (H₂) diffuses ___ than oxygen (O₂).', choices: ['two times slower', 'eight times slower', 'four times faster', 'sixteen times faster'], answer: 'C', style: 'graham-rate-ratio', explanation: 'Graham\'s law: rate(H₂)/rate(O₂) = √(ℳ(O₂)/ℳ(H₂)) = √(32.00 ÷ 2.016) = 3.98, about 4. The lighter gas diffuses faster, so hydrogen diffuses four times faster.' },
    ],
  },
  {
    id: 't8-imf-forces', acs: 8, sq: 'SQ-7', title: 'Intermolecular forces and hydrogen bonding', sections: ['10-2'],
    styles: [styleHBond, styleDipole, reuse('chem1-10-imf-force-types', LADDER_IMF), reuse('chem1-10-dispersion-reasoning', LADDER_IMF)],
    items: [
      { ref: 'SQ-7', stem: 'Which correctly shows a hydrogen bond between two molecules of methanol? The hydrogen bond is represented as a dashed line. (The figure shows four pairs of methanol molecules; here they are in words.)', choices: ['The dashed line joins the hydrogen on the oxygen of one molecule to the carbon atom of the other molecule.', 'The dashed line joins the oxygen atom of one molecule to the hydrogen bonded to the oxygen atom of the other molecule.', 'The dashed line joins the oxygen atom of one molecule to a hydrogen bonded to carbon in the other molecule.', 'The dashed line joins a hydrogen of one molecule to a hydrogen of the other molecule.'], answer: 'B', style: 'h-bond-picture', p: { name: 'methanol' } },
      { ref: 'PQ-18', stem: 'Which compound(s) exhibit(s) dipole-dipole forces?\nI  BCl₃    II  XeF₂    III  NF₃    IV  Cl₂O', choices: ['I and II', 'III only', 'III and IV', 'II, III and IV'], answer: 'C', style: 'dipole-which', p: { fs: ['BCl₃', 'XeF₂', 'NF₃', 'Cl₂O'] } },
      { ref: 'PQ-19', stem: 'What intermolecular forces are present in a pure sample of ethanol (C₂H₅OH)?', choices: ['dispersion and ion-dipole', 'dispersion and dipole-dipole', 'hydrogen bonding and ion-dipole', 'dispersion, dipole-dipole and hydrogen bonding'], answer: 'D', style: 'imf-force-types', explanation: 'Every substance has dispersion forces. Ethanol is polar, so it also has dipole-dipole forces, and it has an H bonded to O with lone pairs on O, so it hydrogen bonds. Ion-dipole forces need an ion, which a pure molecular liquid does not have.' },
      { ref: 'PQ-20', stem: 'Why is the boiling point of Br₂ higher than that of Cl₂?', choices: ['Br₂ has greater molar mass and is therefore easier to vaporize.', 'Br is less electronegative and therefore its bonding is more ionic.', 'Br is more electronegative and therefore has greater dipole-dipole forces.', 'Br₂ is more polarizable and therefore has greater London dispersion forces.'], answer: 'D', style: 'dispersion-reasoning', explanation: 'Br₂ and Cl₂ are both nonpolar, so each has only dispersion forces. Br₂ is larger with more electrons, so its electron cloud is more polarizable and the dispersion forces are stronger, which raises the boiling point. A larger mass does not make a liquid easier to vaporize, and neither molecule has dipole-dipole forces or ionic bonding.' },
    ],
  },
  {
    id: 't8-boiling-point', acs: 8, sq: 'SQ-8', title: 'Boiling point and intermolecular forces', sections: ['10-2'],
    styles: [reuse('chem1-10-bp-rank-from-forces', LADDER_BP), styleBpExtreme],
    items: [
      { ref: 'SQ-8', stem: 'What is the correct order of increasing normal boiling point of NaCl, Br₂ and ICl?', choices: ['Br₂ < ICl < NaCl', 'ICl < Br₂ < NaCl', 'NaCl < Br₂ < ICl', 'NaCl < ICl < Br₂'], answer: 'A', style: 'bp-rank-from-forces', explanation: 'Stronger attractions mean a higher boiling point. NaCl is ionic (the strongest). ICl is polar, so it has dispersion and dipole-dipole forces. Br₂ is nonpolar with dispersion forces only, so it is lowest: Br₂ < ICl < NaCl. (These rules compare molecules of similar size, as Br₂ and ICl are.)' },
      { ref: 'PQ-21', stem: 'Which substance has the lowest boiling point?', choices: ['CH₄', 'CCl₄', 'CBr₄', 'CI₄'], answer: 'A', style: 'bp-extreme', explanation: 'All four are nonpolar tetrahedral molecules with only dispersion forces, so size decides. CH₄ (16 g·mol⁻¹) is the smallest, so it has the weakest dispersion forces and the lowest boiling point; CCl₄ is 154, CBr₄ 332 and CI₄ 520 g·mol⁻¹.' },
      { ref: 'PQ-22', stem: 'Arrange LiF, HCl, HF, and F₂ in order of increasing normal boiling point.', choices: ['F₂ < HF < HCl < LiF', 'F₂ < HCl < HF < LiF', 'F₂ < HCl < LiF < HF', 'HF < LiF < HCl < F₂'], answer: 'B', style: 'bp-rank-from-forces', explanation: 'LiF is ionic, the strongest attraction. HF hydrogen bonds, HCl has dipole-dipole forces only, and F₂ is nonpolar with dispersion forces only. Increasing: F₂ < HCl < HF < LiF.' },
      { ref: 'PQ-23', stem: 'Which pure substance has the lowest boiling point? (The figure shows four amines.)', choices: ['trimethylamine, (CH₃)₃N, 59 g·mol⁻¹', 'triethylamine, (C₂H₅)₃N, 101 g·mol⁻¹', 'propylamine, CH₃CH₂CH₂NH₂, 59 g·mol⁻¹', 'ethylenediamine, H₂NCH₂CH₂NH₂, 60 g·mol⁻¹'], answer: 'A', style: 'bp-extreme', explanation: 'Propylamine and ethylenediamine have N–H bonds, so they hydrogen bond. Trimethylamine and triethylamine have no H on N: dispersion and dipole-dipole forces only. Of those two, trimethylamine is much smaller (59 against 101 g·mol⁻¹), so it has the weakest forces and the lowest boiling point.' },
    ],
  },
  {
    id: 't8-vapor-pressure', acs: 8, sq: 'SQ-9', title: 'Vapor pressure and intermolecular forces', sections: ['10-4'],
    styles: [styleVpCurves, reuse('chem1-10-vp-rank', LADDER_VP), reuse('chem1-10-vp-relationships', LADDER_VP, { space: 21 })],
    items: [
      { ref: 'SQ-9', stem: 'Two vapor pressure curves, A and B, are shown. One is for methanol, CH₃OH, and the other is for 1-hexanol, CH₃CH₂CH₂CH₂CH₂CH₂OH. At 35 °C curve A is the upper curve (the higher vapor pressure). Which statement correctly completes the sentence?\nAt T = 35 °C,', choices: ['curve A is 1-hexanol because 1-hexanol has weaker intermolecular forces than methanol.', 'curve A is 1-hexanol because 1-hexanol has stronger intermolecular forces than methanol.', 'curve A is methanol because methanol has weaker intermolecular forces than 1-hexanol.', 'curve A is methanol because methanol has stronger intermolecular forces than 1-hexanol.'], answer: 'C', style: 'vp-curves', p: { a: 'methanol', b: '1-hexanol', T: 35, upper: true } },
      { ref: 'PQ-24', stem: 'Which pure substance has the lowest vapor pressure at 25 °C?', choices: ['CO₂', 'H₂S', 'H₂O', 'O₂'], answer: 'C', style: 'vp-rank', explanation: 'The lowest vapor pressure belongs to the substance with the strongest intermolecular forces. H₂O hydrogen bonds; H₂S has dipole-dipole forces; CO₂ and O₂ are nonpolar with only dispersion forces. So H₂O has the lowest vapor pressure.' },
      { ref: 'PQ-25', stem: 'As intermolecular forces increase, enthalpy of vaporization ___ and vapor pressure ___.', choices: ['increases; increases', 'increases; decreases', 'decreases; increases', 'decreases; decreases'], answer: 'B', style: 'vp-relationships', explanation: 'Stronger forces take more energy to pull molecules apart, so the enthalpy of vaporization increases. They also hold molecules in the liquid, so fewer enter the vapor and the vapor pressure decreases.' },
    ],
  },
  {
    id: 't8-solids', acs: 8, sq: 'SQ-10', title: 'Crystal structures and kinds of solid', sections: ['10-4'],
    styles: [styleCellDensity, styleUnitCell, styleSolid],
    items: [
      { ref: 'SQ-10', stem: 'Vanadium (V) crystallizes in a body-centered cubic lattice with a unit cell edge length of 305 pm. What is the density of vanadium?', choices: ['1.49 g·cm⁻³', '2.98 g·cm⁻³', '5.96 g·cm⁻³', '11.9 g·cm⁻³'], answer: 'C', style: 'cell-density', p: { metal: 'vanadium', form: 0 } },
      { ref: 'PQ-26', stem: 'Aluminum metal crystallizes in a face-centered cubic unit cell. How many aluminum atoms are in one unit cell?', choices: ['14', '7', '4', '2'], answer: 'C', style: 'unit-cell-count', p: { metal: 'aluminum', form: 0 } },
      { ref: 'PQ-27', stem: 'Osmium(VIII) oxide, OsO₄, is a pale-yellow solid with a melting point of 40 °C and a boiling point of 130 °C. It is an electrical insulator. It is soluble in water, but the resulting solution is not conducting. Based on these observations what is the most appropriate classification of OsO₄?', choices: ['covalent-network solid', 'ionic solid', 'metallic solid', 'molecular solid'], answer: 'D', style: 'solid-type', p: { f: 'OsO₄' } },
    ],
  },
  {
    id: 't8-phase-diagrams', acs: 8, sq: 'SQ-11', title: 'Phase diagrams and changes of state', sections: ['10-4'],
    styles: [stylePressureChange, stylePdMove, stylePdPoint],
    items: [
      { ref: 'SQ-11', stem: 'A pure substance is initially at 365 K and 545 torr. What happens to the substance when the pressure is increased to 760 torr at constant temperature? (In the phase diagram the starting point lies in the gas region and the end point, at the same temperature, lies in the liquid region.)', choices: ['The substance boils and becomes a gas.', 'The substance melts and becomes a liquid.', 'The substance sublimes and becomes a gas.', 'The substance condenses and becomes a liquid.'], answer: 'D', style: 'pd-pressure-change', p: { T: 365, P1: 545, P2: 760, vp: 650, up: true } },
      { ref: 'PQ-28', stem: 'Which point corresponds to the normal boiling point of a substance? (In the phase diagram, point A is where the three lines meet, point B is where the solid-liquid line crosses the 1 atm line, point C is where the liquid-gas line crosses the 1 atm line, and point D is the upper end of the liquid-gas line.)', choices: ['Point A', 'Point B', 'Point C', 'Point D'], answer: 'C', style: 'pd-feature-point', p: { order: ['triple', 'melt', 'boil', 'crit'], ask: 'boil', forms: [0, 0, 0, 0] } },
      { ref: 'PQ-29', stem: 'The process described by changing the system from point A to point B is ____. (In the phase diagram point A is in the solid region and point B is in the liquid region, at the same pressure.)', choices: ['condensation', 'evaporation', 'melting', 'sublimation'], answer: 'C', style: 'pd-move-name', p: { frame: 'points', from: 'solid', to: 'liquid', form: 0 } },
      { ref: 'PQ-30', stem: 'Which arrow on the phase diagram corresponds to the particle-level phase change shown? (The picture shows a few widely separated particles becoming particles packed in a regular array: a gas becoming a solid. Arrow 1 goes from solid to liquid, arrow 2 from liquid to solid, arrow 3 from liquid to gas and arrow 4 from gas to solid.)', choices: ['1', '2', '3', '4'], answer: 'D', style: 'pd-move-name', explanation: 'Widely separated moving particles are a gas; particles in a regular array are a solid. Gas to solid is deposition, which on a phase diagram is a move from the gas region straight into the solid region, across the solid-gas line below the triple point: arrow 4. Arrow 1 is melting, arrow 2 freezing and arrow 3 evaporation.' },
    ],
  },
];

// ------------------------------------------------------------------------------------------------
// Real guide items rebuilt as versions (ACS-FOUNDATION-PLAN.md): each frame is the guide's own stem with only the
// marked values replaced, and `solve` reproduces the guide's four choices from the guide's own values (or says why not).
// (t8-gas-laws was finished earlier and keeps its clones inline above.)

const four = (right, wrong, explanation) => (new Set([right, ...wrong]).size === 4 ? { right, wrong, explanation } : null);
const sig = (x, n = 3) => { const t = Math.abs(x).toPrecision(n); return t.includes('e') ? String(Number(t)) : t; };
const trunc3 = (x) => { const e = Math.floor(Math.log10(x)); const f = 10 ** (e - 2); return (Math.floor(x / f + 1e-9) * f).toFixed(Math.max(0, 2 - e)); };
const combos4 = (arr) => {
  const out = [];
  for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) for (let k = j + 1; k < arr.length; k++) for (let l = k + 1; l < arr.length; l++) out.push([arr[i], arr[j], arr[k], arr[l]]);
  return out;
};
const NUMW = { 2: 'two', 4: 'four', 8: 'eight', 16: 'sixteen' };

// Molar masses in g/mol for the gases that turn up in the speed, density and diffusion items
const GAS_M = { He: 4.00, Ne: 20.18, Ar: 39.95, Kr: 83.80, Xe: 131.29, 'H₂': 2.02, 'N₂': 28.01, 'O₂': 32.00, 'F₂': 38.00, 'Cl₂': 70.90, 'CO₂': 44.01, 'CH₄': 16.04, 'NH₃': 17.03, 'SO₂': 64.07 };
const MONATOMIC = ['He', 'Ne', 'Ar', 'Kr', 'Xe'];
// Four gases, heaviest first, with no two molar masses within 10% of each other so every curve or density has a clear place
const GAS_SETS = combos4(Object.keys(GAS_M)).map((s) => s.sort((a, b) => GAS_M[b] - GAS_M[a])).filter((s) => s.every((g, i) => i === 0 || GAS_M[s[i - 1]] / GAS_M[g] >= 1.1));
const GAS_SET_KEYS = GAS_SETS.map((s) => s.join('|'));
const DENSE_SET_KEYS = GAS_SETS.filter((s) => s.some((g) => MONATOMIC.includes(g))).map((s) => s.join('|'));
const alphaKey = (g) => g.replace(/[₀-₉]/g, '');
const SPEED_LIST = GAS_SETS.map((s) => [...s].sort((a, b) => (alphaKey(a) < alphaKey(b) ? -1 : 1))).map((s) => `${s.slice(0, 3).join(', ')} and ${s[3]}`);
const ROMAN_CURVES = ['I', 'II', 'III', 'IV'];

const DIATOMIC_SYM = { 'F₂': 'F', 'Cl₂': 'Cl', 'N₂': 'N', 'O₂': 'O' };
const NOBLE_SYM = ['Xe', 'Kr', 'Ar', 'Ne', 'He'];

// Oxygen-producing decompositions: [equation, molar mass, name, mol O₂ per mol of the reactant]
const O2_SOURCES = {
  'HgO(s)': ['2HgO(s) → 2Hg(l) + O₂(g)', '216.59', 'HgO', 1 / 2],
  'KClO₃(s)': ['2KClO₃(s) → 2KCl(s) + 3O₂(g)', '122.55', 'KClO₃', 3 / 2],
  'H₂O₂(aq)': ['2H₂O₂(aq) → 2H₂O(l) + O₂(g)', '34.02', 'H₂O₂', 1 / 2],
  'Ag₂O(s)': ['2Ag₂O(s) → 4Ag(s) + O₂(g)', '231.74', 'Ag₂O', 1 / 2],
  'NaNO₃(s)': ['2NaNO₃(s) → 2NaNO₂(s) + O₂(g)', '85.00', 'NaNO₃', 1 / 2],
};

const UNKNOWN_M = { 'NH₃': 17, HCN: 27, NO: 39, 'NO₂': 46 };

const MIX_GASES = ['oxygen', 'nitrogen', 'helium', 'neon', 'argon', 'hydrogen', 'methane', 'krypton'];
const MIX_PAIRS = MIX_GASES.flatMap((a) => MIX_GASES.filter((b) => b !== a).map((b) => `${a}|${b}`));
// [lighter, heavier, ratio of molar masses] for equal moles of two gases
const EQUAL_MOLES = { 'He|O₂': 8, 'H₂|CH₄': 8, 'H₂|O₂': 16, 'He|SO₂': 16 };

// [heavier gas, lighter gas] at one temperature
const SPEED_PAIRS = ['nitrogen|hydrogen', 'oxygen|hydrogen', 'oxygen|helium', 'nitrogen|helium', 'argon|helium', 'argon|neon', 'carbon dioxide|helium', 'nitrogen|methane', 'oxygen|methane', 'krypton|argon', 'carbon dioxide|hydrogen', 'chlorine|oxygen'];
// [lighter, heavier, speed ratio (a whole number, from the molar masses)]
const GRAHAM_PAIRS = {
  'hydrogen (H₂)|oxygen (O₂)': 4, 'helium (He)|sulfur dioxide (SO₂)': 4, 'helium (He)|methane (CH₄)': 2, 'methane (CH₄)|sulfur dioxide (SO₂)': 2, 'neon (Ne)|krypton (Kr)': 2,
};

const HB_PAIRS = { methanol: ['oxygen', 'the carbon atom'], methylamine: ['nitrogen', 'the carbon atom'], ethanol: ['oxygen', 'a carbon atom'], ethylamine: ['nitrogen', 'a carbon atom'] };

// Dipole-dipole: nonpolar without lone pairs, nonpolar with lone pairs on the central atom, polar pyramidal, polar bent
const NONPOLAR_A = ['BCl₃', 'BF₃', 'CO₂', 'CCl₄', 'SF₆', 'CS₂', 'BeCl₂', 'SiF₄', 'SO₃', 'PCl₅', 'CH₄'];
const NONPOLAR_B = ['XeF₂', 'XeF₄'];
const POLAR_A = ['NF₃', 'PCl₃', 'PF₃', 'PBr₃'];
const POLAR_B = ['Cl₂O', 'SO₂', 'H₂S', 'SCl₂', 'OF₂'];
const SHAPE_OF = Object.fromEntries([
  ...POLAR_TABLE.map((m) => [m.f, m.shape]),
  ['PF₃', 'trigonal pyramidal'], ['PBr₃', 'trigonal pyramidal'], ['OF₂', 'bent'],
]);
const POLAR_PATTERNS = ['12', '13', '14', '23', '24', '34'];

const PAIR_FORCES = ['ethanol (C₂H₅OH)', 'methanol (CH₃OH)', '1-propanol (C₃H₇OH)', '2-propanol (C₃H₇OH)', 'water (H₂O)', 'ammonia (NH₃)', 'hydrogen fluoride (HF)', 'acetic acid (CH₃COOH)', 'methylamine (CH₃NH₂)'];
const HALOGEN_PAIRS = ['Br₂|Cl₂', 'I₂|Br₂', 'Cl₂|F₂', 'I₂|Cl₂', 'Br₂|F₂', 'I₂|F₂'];

// Boiling-point order items: [nonpolar, polar] molecules of similar size, plus an ionic compound
const MOLECULE_PAIRS = ['Br₂|ICl', 'F₂|HCl', 'Ar|HCl', 'C₃H₈|CH₃CHO', 'O₂|H₂S'];
const IONIC_BP = ['NaCl', 'KBr', 'LiF', 'CsCl', 'MgO', 'KCl', 'NaF', 'CaF₂', 'KI'];
// Series of nonpolar molecules in order of increasing boiling point
const BP_FAMILIES = [
  ['CH₄', 'CF₄', 'CCl₄', 'CBr₄', 'CI₄'], ['He', 'Ne', 'Ar', 'Kr', 'Xe'], ['F₂', 'Cl₂', 'Br₂', 'I₂'],
  ['CH₄', 'C₂H₆', 'C₃H₈', 'C₄H₁₀', 'C₅H₁₂', 'C₆H₁₄'], ['CH₄', 'SiH₄', 'GeH₄', 'SnH₄'],
];
const LOWEST_SETS = BP_FAMILIES.flatMap((f) => combos4(f).map((s) => s.join('|')));
// Real boiling points in °C only decide which four-amine sets are allowed; they are never shown
const AMINES_BP = {
  trimethylamine: ['(CH₃)₃N', 59, false, 3], dimethylethylamine: ['(CH₃)₂NC₂H₅', 73, false, 37], diethylmethylamine: ['(C₂H₅)₂NCH₃', 87, false, 64], triethylamine: ['(C₂H₅)₃N', 101, false, 89], tripropylamine: ['(C₃H₇)₃N', 143, false, 156],
  propylamine: ['CH₃CH₂CH₂NH₂', 59, true, 48], butylamine: ['CH₃CH₂CH₂CH₂NH₂', 73, true, 78], pentylamine: ['CH₃CH₂CH₂CH₂CH₂NH₂', 87, true, 104], ethylenediamine: ['H₂NCH₂CH₂NH₂', 60, true, 117], '1,3-diaminopropane': ['H₂NCH₂CH₂CH₂NH₂', 74, true, 140],
};
const AMINE_SETS = (() => {
  const names = Object.keys(AMINES_BP);
  return combos4(names).filter((s) => {
    const t = s.filter((n) => !AMINES_BP[n][2]), p = s.filter((n) => AMINES_BP[n][2]);
    if (t.length !== 2 || p.length !== 2) return false;
    const low = t.reduce((a, b) => (AMINES_BP[a][3] < AMINES_BP[b][3] ? a : b));
    return AMINES_BP[low][1] < AMINES_BP[t.find((n) => n !== low)][1] && p.every((n) => AMINES_BP[n][3] > AMINES_BP[low][3] + 10);
  }).map((s) => s.join('|'));
})();
const amineText = (n) => `${n}, ${AMINES_BP[n][0]}, ${AMINES_BP[n][1]} g·mol⁻¹`;

const ALCOHOL = (n) => `CH₃${'CH₂'.repeat(n - 1)}OH`;
const ALKANE = (n) => `CH₃${'CH₂'.repeat(n - 2)}CH₃`;
// [weaker-forces substance, stronger-forces substance] as 'name|formula|name|formula'
const VP_PAIRS = [
  ['methanol', ALCOHOL(1), '1-hexanol', ALCOHOL(6)], ['methanol', 'CH₃OH', '1-butanol', ALCOHOL(4)], ['ethanol', ALCOHOL(2), '1-hexanol', ALCOHOL(6)],
  ['methanol', 'CH₃OH', '1-octanol', ALCOHOL(8)], ['ethanol', ALCOHOL(2), '1-butanol', ALCOHOL(4)], ['pentane', ALKANE(5), 'octane', ALKANE(8)], ['hexane', ALKANE(6), 'decane', ALKANE(10)],
  ['butane', ALKANE(4), 'heptane', ALKANE(7)],
].map((p) => p.join('|'));
// [property, direction as intermolecular forces increase] pairs
const FORCE_TRENDS = [
  ['enthalpy of vaporization', 'increases', 'vapor pressure', 'decreases'], ['vapor pressure', 'decreases', 'enthalpy of vaporization', 'increases'],
  ['normal boiling point', 'increases', 'vapor pressure', 'decreases'], ['vapor pressure', 'decreases', 'normal boiling point', 'increases'],
];

const LOW_VP_STRONG = ['H₂O', 'CH₃OH', 'C₂H₅OH', 'NH₃'];
const LOW_VP_POLAR = ['H₂S', 'HCl'];
const LOW_VP_NONPOLAR = ['CO₂', 'O₂', 'N₂', 'CH₄', 'Ar', 'Ne'];

const REGION_PAIRS = ['solid|liquid', 'liquid|gas', 'gas|liquid', 'solid|gas'];
const REGION_NAME = { 'solid|liquid': 'melting', 'liquid|gas': 'evaporation', 'gas|liquid': 'condensation', 'solid|gas': 'sublimation' };
const ARROWS = { 1: ['solid', 'liquid'], 2: ['liquid', 'solid'], 3: ['liquid', 'gas'], 4: ['gas', 'solid'] };
const PIC = { gas: 'a few widely separated particles', liquid: 'particles touching one another but arranged at random', solid: 'particles packed in a regular array' };
const PD_POINTS = { 'normal boiling point': 'C', 'normal melting point': 'B', 'triple point': 'A', 'critical point': 'D' };

// Which entry of [nonpolar 1, nonpolar 2, polar 1, polar 2] sits in position `pos` when the polar ones are the positions in `o` (e.g. '34')
const posOf = (o, pos) => {
  const polar = [...o].map((d) => Number(d) - 1);
  return polar.includes(pos) ? 2 + polar.indexOf(pos) : [0, 1, 2, 3].filter((i) => !polar.includes(i)).indexOf(pos);
};

const CLONES_T8 = {
  // ---------------------------------------------------------------- t8-ideal-gas
  't8-ideal-gas/SQ-1': { clone: {
    frame: '{lead}',
    slots: {
      lead: { pool: ['A gas behaves most ideally at', 'All gases approach ideal behavior under conditions of'], why: 'The guide\'s own two wordings of this one question (SQ-1 and PQ-2); both ask for the conditions of ideal behavior.' },
      x: { choice: true, pool: ['pressure', 'density'], why: 'The guide words the choices in pressure (SQ-1) or in density (PQ-2); high pressure and high density are the same condition.' },
    },
    guide: { lead: 'A gas behaves most ideally at', x: 'pressure' },
    solve: (v) => {
      const [xw, tw] = v.x === 'pressure' ? ['pressures', 'temperatures'] : ['density', 'temperature'];
      const c = (a, b) => `${a} ${xw} and ${b} ${tw}.`;
      return four(c('low', 'high'), [c('high', 'low'), c('high', 'high'), c('low', 'low')], `The ideal gas model assumes the molecules take up no space and do not attract one another. Low ${v.x} keeps the molecules far apart, so their own volume does not matter, and high temperature keeps them moving fast, so attractions have little effect. Any other combination breaks one of the two assumptions.`);
    },
  } },
  't8-ideal-gas/PQ-1': { clone: {
    frame: 'Which sample deviates most from ideal gas behavior?',
    slots: {
      heavy: { choice: true, pool: ['Xe', 'Kr', 'Ar'], why: 'A large, easily distorted atom with strong dispersion forces, as Xe is in the guide.' },
      light: { choice: true, pool: ['He', 'Ne', 'H₂'], why: 'A very small gas with weak attractions, the closest to ideal, as He is in the guide.' },
      pl: { choice: true, pool: ['1', '0.5', '2', '5'], why: 'A low pressure: far apart molecules, as the guide\'s 1 atm.' },
      ph: { choice: true, pool: ['200', '100', '150', '300', '500'], why: 'A high pressure: crowded molecules, as the guide\'s 200 atm.' },
      tl: { choice: true, pool: ['−50', '−100', '−150', '−20'], why: 'A low temperature in °C, as the guide\'s −50 °C.' },
      th: { choice: true, pool: ['1000', '800', '1200', '600'], why: 'A high temperature in °C, as the guide\'s 1000 °C.' },
    },
    guide: { heavy: 'Xe', light: 'He', pl: '1', ph: '200', tl: '−50', th: '1000' },
    solve: (v) => four(`${v.heavy} at ${v.ph} atm and ${v.tl} °C`, [`${v.heavy} at ${v.pl} atm and ${v.tl} °C`, `${v.light} at ${v.ph} atm and ${v.tl} °C`, `${v.heavy} at ${v.ph} atm and ${v.th} °C`],
      `A real gas departs most from the ideal model when the molecules are crowded (high pressure), slow (low temperature) and strongly attracted to one another (a large, easily distorted atom such as ${v.heavy}). ${v.heavy} at ${v.ph} atm and ${v.tl} °C has all three. At ${v.pl} atm the molecules are far apart, at ${v.th} °C they move too fast for attractions to matter, and ${v.light} is among the closest of all gases to ideal.`),
  } },
  't8-ideal-gas/PQ-2': { clone: {
    frame: '{lead}',
    slots: {
      lead: { pool: ['All gases approach ideal behavior under conditions of', 'A gas behaves most ideally at'], why: 'The guide\'s own two wordings of this one question (PQ-2 and SQ-1); both ask for the conditions of ideal behavior.' },
      x: { choice: true, pool: ['density', 'pressure'], why: 'The guide words the choices in density (PQ-2) or in pressure (SQ-1); high pressure and high density are the same condition.' },
    },
    guide: { lead: 'All gases approach ideal behavior under conditions of', x: 'density' },
    solve: (v) => {
      const [xw, tw] = v.x === 'pressure' ? ['pressures', 'temperatures'] : ['density', 'temperature'];
      const c = (a, b) => `${a} ${xw} and ${b} ${tw}.`;
      return four(c('low', 'high'), [c('high', 'low'), c('high', 'high'), c('low', 'low')], `The ideal gas model assumes the molecules take up no space and do not attract one another. Low ${v.x} keeps the molecules far apart, so their own volume does not matter, and high temperature keeps them moving fast, so attractions have little effect. Any other combination breaks one of the two assumptions.`);
    },
  } },

  // ---------------------------------------------------------------- t8-gas-density
  't8-gas-density/SQ-2': { clone: {
    frame: 'What is the density of {g} gas at {T} °C and {P} atm?',
    slots: {
      g: { pool: ['Xe', 'Kr', 'Ar', 'Ne', 'He'], why: 'A monatomic gas, as Xe is: its molar mass is the atomic mass, with no doubling.' },
      T: { num: [10, 150, 0], why: 'A Celsius temperature that must become kelvin; both Celsius traps stay.' },
      P: { num: [0.50, 5.00, 2], why: 'Any pressure in atm: the same d = ℳP/RT.' },
    },
    guide: { g: 'Xe', T: '70', P: '2.50' },
    solve: (v) => {
      const M = acsMass(v.g), T = Number(v.T), P = Number(v.P), Tk = K(T);
      const u = (x) => `${sig(x)} g·L⁻¹`;
      return four(u((M * P) / (R * Tk)), [u(M / (R * Tk * P)), u((M * P) / T), u((M * P) / (R * T))],
        `Density is intensive, so take 1.00 L: n = PV/RT = (${v.P} atm)(1.00 L) ÷ (0.08206 L·atm·mol⁻¹·K⁻¹ × ${sig(Tk)} K) = ${sig((P) / (R * Tk))} mol, and ${sig(P / (R * Tk))} mol × ${M.toFixed(2)} g·mol⁻¹ = ${sig((M * P) / (R * Tk))} g, so d = ${u((M * P) / (R * Tk))} (equivalently d = ℳP/RT). Dividing by P instead of multiplying gives ${u(M / (R * Tk * P))}, leaving out R and using ${v.T} °C gives ${u((M * P) / T)}, and using ${v.T} °C instead of ${sig(Tk)} K gives ${u((M * P) / (R * T))}.`);
    },
  } },
  't8-gas-density/PQ-3': { clone: {
    frame: 'What is the density of {g}(g) at {P} atm and {T} °C?',
    slots: {
      g: { pool: ['F₂', 'Cl₂', 'N₂', 'O₂'], why: 'A diatomic gas, as F₂ is: the molar mass must be doubled from the atomic mass.' },
      P: { num: [0.50, 3.00, 2], why: 'Any pressure in atm: the same d = ℳP/RT.' },
      T: { num: [10.0, 50.0, 1], why: 'A Celsius temperature that is not 0 °C, so using 273 K stays a mistake.' },
    },
    guide: { g: 'F₂', P: '1.00', T: '25.0' },
    ownDistractors: 'The guide\'s 0.850 g·L⁻¹ is not what the rule that fits its other choices gives (19.00 g·mol⁻¹ at 273 K is 0.848), and its 0.776 is 0.777 at R = 0.08206 and 298.15 K; versions use the three named mistakes: atomic mass instead of the molecule\'s, 273 K instead of the given temperature, and both.',
    solve: (v) => {
      const M = 2 * acsMass(DIATOMIC_SYM[v.g]), P = Number(v.P), Tk = K(Number(v.T));
      const u = (x) => `${sig(x)} g·L⁻¹`;
      return four(u((M * P) / (R * Tk)), [u((M / 2 * P) / (R * Tk)), u((M * P) / (R * 273.15)), u((M / 2 * P) / (R * 273.15))],
        `d = ℳP/RT = (${M.toFixed(2)} g·mol⁻¹ × ${v.P} atm) ÷ (0.08206 L·atm·mol⁻¹·K⁻¹ × ${sig(Tk)} K) = ${u((M * P) / (R * Tk))}. ${v.g} is diatomic, so ℳ = ${M.toFixed(2)}, not ${(M / 2).toFixed(2)} (which gives ${u((M / 2 * P) / (R * Tk))}); using 273 K instead of ${sig(Tk)} K gives ${u((M * P) / (R * 273.15))}.`);
    },
  } },
  't8-gas-density/PQ-4': { clone: {
    frame: 'A {m} g sample of {g}(g) occupies what volume at 0 °C and 1.00 atm?',
    slots: {
      m: { num: [10.0, 40.0, 1], why: 'Any mass of gas to three significant figures, as 14.0 g is: the same grams to moles to volume at 0 °C and 1.00 atm.' },
      g: { pool: ['N₂', 'O₂', 'F₂', 'Cl₂'], why: 'A diatomic gas, as N₂ is.' },
    },
    guide: { m: '14.0', g: 'N₂' },
    solve: (v) => {
      const M = 2 * acsMass(DIATOMIC_SYM[v.g]), m = Number(v.m), mol = m / M, Vm = R * 273.15;
      const L = (x) => `${sig(x)} L`;
      return four(L(mol * Vm), [L(Vm), L(m), L((mol / 2) * Vm)],
        `${v.g} is ${M.toFixed(2)} g·mol⁻¹, so ${v.m} g is ${sig(mol)} mol. At 0 °C and 1 atm one mole occupies about 22.4 L, so ${sig(mol)} mol occupies ${L(mol * Vm)} (PV = nRT gives the same). ${L(Vm)} would be a full mole, and ${L(m)} just repeats the mass.`);
    },
  } },
  't8-gas-density/PQ-5': { clone: {
    frame: 'Which gas is most dense at {P} atm and {T} K?',
    slots: {
      P: { num: [1, 5, 0], why: 'Any pressure: for every gas at one T and P, density is ℳP/RT, so the molar masses decide.' },
      T: { num: [250, 600, 0], why: 'Any temperature: it does not change which gas is densest.' },
      set: { choice: true, pool: DENSE_SET_KEYS, why: 'Four gases, at least one monatomic (as Ne is), no two within 10% in molar mass; the densest is the one with the largest molar mass.' },
    },
    guide: { P: '2', T: '400', set: 'F₂|O₂|N₂|Ne' },
    solve: (v) => {
      const s = v.set.split('|');
      return four(s[0], s.slice(1), `At one temperature and pressure d = ℳP/RT, so the gas with the largest molar mass is the densest: ${s.map((g) => `${g} ${GAS_M[g].toFixed(1)}`).join(', ')} g·mol⁻¹. A monatomic gas has the atomic mass, not a doubled one.`);
    },
  } },
  't8-gas-density/PQ-6': { clone: {
    frame: 'In a {V} L vessel at {T} °C, {m} grams of an unknown gas exert a pressure of {P} atm. What is the gas?\nMolar mass / g·mol⁻¹: NH₃ 17, HCN 27, NO 39, NO₂ 46',
    slots: {
      V: { num: [10.0, 17.9, 1], why: 'A vessel volume to three significant figures, as 10.0 L is (11.0 to 11.9 are skipped because the stem reads "a" before the number).' },
      T: { num: [20.0, 150.0, 1], why: 'A Celsius temperature that becomes kelvin in M = mRT/PV.' },
      m: { num: [10.0, 15.0, 1], why: 'A mass of gas to three significant figures, as 10.0 grams is.' },
      ans: { choice: true, pool: ['NH₃', 'HCN', 'NO₂'], why: 'Which of the guide\'s four listed gases the sample is (NO is left out because the guide prints a wrong molar mass for it); the pressure is worked out from it.' },
      P: { from: (v) => (((Number(v.m) / UNKNOWN_M[v.ans]) * R * K(Number(v.T))) / Number(v.V)).toFixed(2), why: 'The pressure that the chosen gas would give, to three significant figures.' },
    },
    guide: { V: '10.0', T: '100.0', m: '10.0', ans: 'HCN', P: '1.13' },
    solve: (v) => {
      const P = Number(v.P);
      if (P < 0.4 || P > 4 || Math.floor(Number(v.V)) === 11) return null;
      const M = (Number(v.m) * R * K(Number(v.T))) / (P * Number(v.V));
      const best = Object.entries(UNKNOWN_M).sort((a, b) => Math.abs(a[1] - M) - Math.abs(b[1] - M))[0][0];
      return four(best, Object.keys(UNKNOWN_M).filter((g) => g !== best),
        `n = PV/RT = (${v.P} atm)(${v.V} L) ÷ (0.08206 × ${sig(K(Number(v.T)))} K) = ${sig((P * Number(v.V)) / (R * K(Number(v.T))))} mol, so ℳ = ${v.m} g ÷ that = ${sig(M)} g·mol⁻¹, which matches ${best} (${UNKNOWN_M[best]}). The molar masses are the ones printed in the question.`);
    },
  } },

  // ---------------------------------------------------------------- t8-gas-stoich
  't8-gas-stoich/SQ-4': { clone: {
    frame: 'What volume of CO₂(g), measured at {P} atm and {T} °C, must react in order to completely consume {m} g of Al₂O₃(s)?\nAl₂O₃(s) + 3CO₂(g) → Al₂(CO₃)₃(s)\nMolar mass Al₂O₃ = 101.96 g·mol⁻¹',
    slots: {
      P: { num: [0.900, 1.100, 3], why: 'A pressure near 1 atm: the same nRT/P step.' },
      T: { num: [15, 35, 0], why: 'A Celsius temperature, so the trap of using °C instead of kelvin stays.' },
      m: { num: [10.0, 99.9, 1], why: 'Any mass of Al₂O₃: the same grams to moles, 3:1 ratio, volume route.' },
    },
    guide: { P: '0.993', T: '28', m: '59.0' },
    solve: (v) => {
      const P = Number(v.P), T = Number(v.T), Tk = T + 273, n = Number(sig(Number(v.m) / 101.96)), nC = Number(sig(3 * n));
      const L = (x) => `${sig(x)} L`;
      return four(L((nC * R * Tk) / P), [L((n * R * Tk) / P), L((nC * R * T) / P), L((n * R * T) / P)],
        `Grams to moles to moles of the other reactant to volume: ${v.m} g ÷ 101.96 g·mol⁻¹ = ${sig(n)} mol Al₂O₃; × 3 mol CO₂ per mol Al₂O₃ = ${sig(nC)} mol CO₂; V = nRT/P = (${sig(nC)})(0.08206)(${Tk} K) ÷ ${v.P} atm = ${L((nC * R * Tk) / P)}. Leaving out the 3:1 mole ratio gives ${L((n * R * Tk) / P)}, using ${v.T} °C instead of ${Tk} K gives ${L((nC * R * T) / P)}, and doing both gives ${L((n * R * T) / P)}.`);
    },
  } },
  't8-gas-stoich/PQ-9': { clone: {
    frame: 'What volume of oxygen gas, measured at {T} °C and {P} atm, is produced from the decomposition of {m} g of {sub}?\n{eq}\nMolar mass {name} = {M} g·mol⁻¹',
    slots: {
      T: { num: [15, 40, 0], why: 'A Celsius temperature that must become kelvin.' },
      P: { num: [0.900, 1.100, 3], why: 'A pressure near 1 atm.' },
      m: { num: [10.0, 99.9, 1], why: 'Any mass of the solid or solution: the same grams to moles, mole ratio, volume route.' },
      sub: { pool: Object.keys(O2_SOURCES), why: 'A real reaction that makes O₂ from one reactant with a mole ratio other than 1:1, as 2HgO → O₂ does; the equation and molar mass follow it.' },
      eq: { from: (v) => O2_SOURCES[v.sub][0], why: 'The balanced equation of the chosen reaction.' },
      name: { from: (v) => O2_SOURCES[v.sub][2], why: 'The reactant\'s formula without its state.' },
      M: { from: (v) => O2_SOURCES[v.sub][1], why: 'The molar mass of the chosen reactant, to the guide\'s two decimals.' },
    },
    guide: { T: '27', P: '0.987', m: '67.5', sub: 'HgO(s)', eq: '2HgO(s) → 2Hg(l) + O₂(g)', name: 'HgO', M: '216.59' },
    solve: (v) => {
      const [, Ms, name, ratio] = O2_SOURCES[v.sub], P = Number(v.P), Tk = Number(v.T) + 273, n = Number(v.m) / Number(Ms), nO = n * ratio;
      const L = (x) => `${sig(x)} L`;
      return four(L((nO * R * Tk) / P), [L(nO * 22.4), L((n * R * Tk) / P), L(n * 22.4)],
        `${v.m} g ÷ ${Ms} g·mol⁻¹ = ${sig(n)} mol ${name}; the equation gives ${ratio} mol O₂ per mol ${name}, so ${sig(nO)} mol O₂; V = nRT/P = (${sig(nO)})(0.08206)(${Tk} K) ÷ ${v.P} atm = ${L((nO * R * Tk) / P)}. Skipping the mole ratio gives ${L((n * R * Tk) / P)}, and using 22.4 L per mole (which holds only at 0 °C and 1 atm) gives ${L(nO * 22.4)}.`);
    },
  } },
  't8-gas-stoich/PQ-10': { clone: {
    frame: 'What mass of solid aluminum is needed to react with excess H₂SO₄(aq) to produce {V} L of H₂(g) at {P} atm and {T} K?\n2Al(s) + 3H₂SO₄(aq) → Al₂(SO₄)₃(aq) + 3H₂(g)\nMolar mass Al = 26.98 g·mol⁻¹',
    slots: {
      V: { num: [5.0, 50.0, 1], why: 'Any volume of H₂: the same PV = nRT, 2:3 ratio, grams route.' },
      P: { num: [0.5, 2.5, 1], why: 'Any pressure in atm.' },
      T: { num: [273, 350, 0], why: 'A temperature already in kelvin, as in the guide.' },
    },
    guide: { V: '20.0', P: '1.0', T: '298' },
    ownDistractors: 'The guide\'s 22.0 g is the no-ratio mass cut off rather than rounded (22.07 g); versions show the same three named mistakes (the moles instead of the mass, no 2:3 ratio, the ratio upside down) with the no-ratio value cut off after three figures the way the guide cut it.',
    solve: (v) => {
      const n = (Number(v.P) * Number(v.V)) / (R * Number(v.T)), nAl = (n * 2) / 3, g = (x) => `${sig(x)} g`;
      return four(g(nAl * 26.98), [g(nAl), `${trunc3(n * 26.98)} g`, g(n * 1.5 * 26.98)],
        `Moles of H₂ first, from PV = nRT: n = (${v.P} atm)(${v.V} L) ÷ (0.08206 × ${v.T} K) = ${sig(n)} mol. The equation gives 2 mol Al per 3 mol H₂: ${sig(n)} × 2/3 = ${sig(nAl)} mol Al, and ${sig(nAl)} mol × 26.98 g·mol⁻¹ = ${g(nAl * 26.98)}. The value ${sig(nAl)} is the moles, not the mass.`);
    },
  } },
  't8-gas-stoich/PQ-11': { clone: {
    frame: 'What is the percent yield when {m} g of H₂O₂ decomposes and produces {V} mL of O₂ gas measured at {T} °C and {P} atm?\n2H₂O₂(aq) → 2H₂O(l) + O₂(g)\nMolar mass H₂O₂ = 34.02 g·mol⁻¹',
    slots: {
      m: { num: [0.50, 5.00, 2], why: 'Any mass of H₂O₂: the same theoretical moles of O₂ from the 2:1 ratio.' },
      V: { num: [50, 900, 0], why: 'The measured volume of O₂ in mL; a version is kept only when the yield comes out between 25% and 97%.' },
      T: { num: [15, 50, 0], why: 'A Celsius temperature that must become kelvin.' },
      P: { num: [0.90, 1.60, 2], why: 'Any pressure in atm.' },
    },
    guide: { m: '1.72', V: '375', T: '42', P: '1.52' },
    ownDistractors: 'The guide\'s 43.7% is the no-ratio yield (43.6%), but its 30.7% and 15.3% follow no rule found; versions show three named mistakes: no 2:1 ratio, the ratio the wrong way round, and the percent lost (100 minus the yield) instead of the yield.',
    solve: (v) => {
      const nAct = (Number(v.P) * (Number(v.V) / 1000)) / (R * K(Number(v.T))), nHyd = Number(v.m) / 34.02, nTh = nHyd / 2, y = (100 * nAct) / nTh;
      if (y < 25 || y > 97) return null;
      const pc = (x) => `${sig(x)}%`;
      return four(pc(y), [pc((100 * nAct) / nHyd), pc((100 * nAct) / (nHyd * 2)), pc(100 - y)],
        `Actual O₂: n = PV/RT = (${v.P} atm)(${(Number(v.V) / 1000).toFixed(3)} L) ÷ (0.08206 × ${sig(K(Number(v.T)))} K) = ${sig(nAct)} mol. Theoretical O₂: ${v.m} g ÷ 34.02 g·mol⁻¹ = ${sig(nHyd)} mol H₂O₂, and the equation gives 1 mol O₂ per 2 mol H₂O₂, so ${sig(nTh)} mol. Percent yield = ${sig(nAct)} ÷ ${sig(nTh)} × 100 = ${pc(y)}.`);
    },
  } },

  // ---------------------------------------------------------------- t8-partial-pressure
  't8-partial-pressure/SQ-5': { clone: {
    frame: 'If the diagram shown is representative of the particles in a sample of ideal gases, which statement is true? (The diagram shows {a} particles of gas A, {b} particles of gas B and {c} particles of gas C.)',
    slots: {
      a: { num: [2, 9, 0], why: 'The number of particles of gas A in the picture.' },
      b: { num: [2, 9, 0], why: 'The number of particles of gas B in the picture.' },
      c: { num: [2, 9, 0], why: 'The number of particles of gas C in the picture.' },
    },
    guide: { a: '4', b: '5', c: '3' },
    solve: (v) => {
      const n = { A: Number(v.a), B: Number(v.b), C: Number(v.c) }, top = Math.max(...Object.values(n)), lead = Object.keys(n).filter((k) => n[k] === top);
      if (lead.length !== 1) return null;
      const say = (k) => `${k} has the largest partial pressure.`;
      return four(say(lead[0]), ['A', 'B', 'C'].filter((k) => k !== lead[0]).map(say).concat('All partial pressures are equal.'),
        `Count the particles: ${v.a} of A, ${v.b} of B, ${v.c} of C, which stand for moles. The partial pressure is the pressure a gas would exert alone in the container, and by Avogadro's law pressure is proportional to moles, so the gas with the most particles (${lead[0]}) has the largest partial pressure.`);
    },
  } },
  't8-partial-pressure/PQ-12': { clone: {
    frame: 'Suppose a gas mixture contains equal moles of {g1}(g) and {g2}(g). Which is true?',
    slots: {
      pr: { choice: true, pool: Object.keys(EQUAL_MOLES), why: 'Two gases whose molar masses are about 8 or 16 times apart, as He and O₂ are, so the guide\'s mass-ratio mistakes can be written with whole numbers.' },
      ord: { choice: true, pool: ['0', '1'], why: 'Which of the two gases is named first; the answer is the same either way.' },
      g1: { from: (v) => v.pr.split('|')[Number(v.ord)], why: 'The first gas named.' },
      g2: { from: (v) => v.pr.split('|')[1 - Number(v.ord)], why: 'The second gas named.' },
    },
    guide: { pr: 'He|O₂', ord: '0', g1: 'He', g2: 'O₂' },
    solve: (v) => {
      const [L, H] = v.pr.split('|'), k = EQUAL_MOLES[v.pr];
      return four('The partial pressure of each gas is the same.', [
        `The partial pressure of ${L}(g) is ${NUMW[k / 2]} times the partial pressure of ${H}(g).`,
        `The partial pressure of ${H}(g) is ${NUMW[k / 4]} times the partial pressure of ${L}(g).`,
        `The partial pressure of ${H}(g) is ${NUMW[k]} times the partial pressure of ${L}(g).`,
      ], `Partial pressure depends on moles, not on molar mass: Pᵢ = (nᵢ/n_total) × P_total. Equal moles mean equal mole fractions, so the partial pressures are equal. The molar masses (${GAS_M[L].toFixed(2)} and ${GAS_M[H].toFixed(2)}) are a distraction.`);
    },
  } },
  't8-partial-pressure/PQ-13': { clone: {
    frame: 'A mixture of {n1} moles of {g1} gas and {n2} moles of {g2} gas exert a total pressure of {P} atm. What is the partial pressure of {g1}?',
    slots: {
      pr: { choice: true, pool: MIX_PAIRS, why: 'Two gases of a mixture, the first being the one asked about.' },
      g1: { from: (v) => v.pr.split('|')[0], why: 'The gas whose partial pressure is asked.' },
      g2: { from: (v) => v.pr.split('|')[1], why: 'The other gas.' },
      n1: { num: [0.50, 6.00, 2], why: 'Moles of the first gas.' },
      n2: { num: [0.50, 6.00, 2], why: 'Moles of the second gas.' },
      P: { num: [10.0, 30.0, 1], why: 'A total pressure to three significant figures, as 22.4 atm is: the same mole-fraction step.' },
    },
    guide: { pr: 'oxygen|nitrogen', g1: 'oxygen', g2: 'nitrogen', n1: '3.25', n2: '2.75', P: '22.4' },
    solve: (v) => {
      const n1 = Number(v.n1), n2 = Number(v.n2), P = Number(v.P), a = (x) => `${sig(x)} atm`;
      return four(a((P * n1) / (n1 + n2)), [a(P * n1), a(P / 2), a((P * n2) / (n1 + n2))],
        `Mole fraction of ${v.g1} = ${v.n1} ÷ (${v.n1} + ${v.n2}) = ${sig(n1 / (n1 + n2))}. P(${v.g1}) = ${sig(n1 / (n1 + n2))} × ${v.P} atm = ${a((P * n1) / (n1 + n2))}. The answer must be smaller than the total pressure (${a(P * n1)} multiplies by the moles instead).`);
    },
  } },

  // ---------------------------------------------------------------- t8-kmt
  't8-kmt/SQ-6': { clone: {
    frame: 'The graph represents four different gases at the same temperature. Which are the correct labels for curves I-IV? (Curve I peaks at the lowest speed and is the tallest and narrowest; curves II and III peak at higher and higher speeds and are lower and broader; curve IV peaks at the highest speed and is the lowest and broadest.)',
    slots: { set: { choice: true, pool: GAS_SET_KEYS, why: 'Four gases with no two molar masses within 10% of each other, listed heaviest first; the heavier the gas the slower the peak, so the labels follow the molar masses.' } },
    guide: { set: 'Kr|Cl₂|CO₂|F₂' },
    solve: (v) => {
      const d = v.set.split('|'), lab = (o) => o.map((i, k) => `${ROMAN_CURVES[k]} ${d[i]}`).join(', ');
      return four(lab([0, 1, 2, 3]), [lab([0, 2, 1, 3]), lab([3, 2, 1, 0]), lab([2, 3, 1, 0])],
        `At one temperature every gas has the same average kinetic energy, so the heavier the molecule the slower it moves and the taller and narrower its curve. Molar masses: ${d.map((g) => `${g} ${GAS_M[g].toFixed(1)}`).join(', ')} g·mol⁻¹. From slowest to fastest the curves are ${d.map((g, k) => `${ROMAN_CURVES[k]} ${g}`).join(', ')}.`);
    },
  } },
  't8-kmt/PQ-14': { clone: null, cloneWhy: 'One reasoning question with two fixed statements about why pressure rises with temperature; both statements are true and the answer is "both". Any other pair of statements would be a different question, not this one with other values.' },
  't8-kmt/PQ-15': { clone: {
    frame: 'For a gas sample containing equimolar amounts of {heavy} and {light} at {T} K, {light} has ___ average speed and ___ average kinetic energy compared to {heavy}.',
    slots: {
      pr: { choice: true, pool: SPEED_PAIRS, why: 'Two gases, the heavier named first as nitrogen is; the lighter gas is the subject.' },
      heavy: { from: (v) => v.pr.split('|')[0], why: 'The heavier gas.' },
      light: { from: (v) => v.pr.split('|')[1], why: 'The lighter gas.' },
      T: { num: [200, 500, 0], why: 'Any temperature: both gases are at the same one, so the kinetic energies are equal.' },
    },
    guide: { pr: 'nitrogen|hydrogen', heavy: 'nitrogen', light: 'hydrogen', T: '300' },
    solve: (v) => four('higher; the same', ['lower; the same', 'the same; the same', 'higher; higher'],
      `At one temperature every gas has the same average kinetic energy (½mv²). ${cap(v.light)} molecules are lighter than ${v.heavy} molecules, so to carry the same energy they must move faster: higher speed, the same kinetic energy.`),
  } },
  't8-kmt/PQ-16': { clone: {
    frame: 'The gases {gs} at STP are represented in the plot of molecules against speed. (Curve I peaks at the lowest speed and is the tallest and narrowest; curves II and III peak at higher and higher speeds and are lower and broader; curve IV peaks at the highest speed and is the lowest and broadest.) Which gas corresponds to curve {c}?',
    slots: {
      gs: { pool: SPEED_LIST, why: 'Four gases (listed in alphabetical order as the guide lists them) with no two molar masses within 10% of each other.' },
      c: { pool: ROMAN_CURVES, why: 'Which of the four curves is asked about; curve III in the guide.' },
    },
    guide: { gs: 'F₂, H₂, N₂ and O₂', c: 'III' },
    solve: (v) => {
      const names = v.gs.split(/, | and /), d = [...names].sort((a, b) => GAS_M[b] - GAS_M[a]), i = ROMAN_CURVES.indexOf(v.c);
      return four(d[i], d.filter((g, k) => k !== i),
        `The heavier the molecule, the slower its average speed and the taller and narrower its curve. Molar masses: ${d.map((g) => `${g} ${GAS_M[g].toFixed(1)}`).join(', ')} g·mol⁻¹. From slowest to fastest the curves are ${d.map((g, k) => `${ROMAN_CURVES[k]} ${g}`).join(', ')}, so curve ${v.c} is ${d[i]}.`);
    },
  } },
  't8-kmt/PQ-17': { clone: {
    frame: 'Under the same conditions of temperature and pressure, {a} diffuses ___ than {b}.',
    slots: {
      pr: { choice: true, pool: Object.keys(GRAHAM_PAIRS), why: 'A lighter and a heavier gas whose molar masses are about 4 or 16 times apart, so the Graham\'s-law ratio comes out as a whole number, as 16 gives 4 for H₂ and O₂.' },
      a: { from: (v) => v.pr.split('|')[0], why: 'The lighter gas, named first as hydrogen is.' },
      b: { from: (v) => v.pr.split('|')[1], why: 'The heavier gas.' },
    },
    guide: { pr: 'hydrogen (H₂)|oxygen (O₂)', a: 'hydrogen (H₂)', b: 'oxygen (O₂)' },
    ownDistractors: 'The guide\'s "two times slower" and "eight times slower" follow no rule found; versions use three named mistakes: the direction reversed, the square root forgotten (the molar-mass ratio itself), and both.',
    solve: (v) => {
      const r = GRAHAM_PAIRS[v.pr], nm = v.pr.split('|');
      return four(`${NUMW[r]} times faster`, [`${NUMW[r]} times slower`, `${NUMW[r * r]} times faster`, `${NUMW[r * r]} times slower`],
        `Graham's law: rate(${nm[0]})/rate(${nm[1]}) = √(ℳ(${nm[1]})/ℳ(${nm[0]})) = √${r * r}, about ${r}. The lighter gas diffuses faster, so ${nm[0]} diffuses ${NUMW[r]} times faster. Forgetting the square root gives ${NUMW[r * r]} times.`);
    },
  } },

  // ---------------------------------------------------------------- t8-imf-forces
  't8-imf-forces/SQ-7': { clone: {
    frame: 'Which correctly shows a hydrogen bond between two molecules of {m}? The hydrogen bond is represented as a dashed line. (The figure shows four pairs of {m} molecules; here they are in words.)',
    slots: { m: { pool: Object.keys(HB_PAIRS), why: 'A small molecule with an O–H or N–H bond and a carbon chain, so the same four kinds of dashed line can be drawn (methanol in the guide).' } },
    guide: { m: 'methanol' },
    solve: (v) => {
      const [X, C] = HB_PAIRS[v.m], line = (t) => `The dashed line joins ${t}.`;
      return four(line(`the ${X} atom of one molecule to the hydrogen bonded to the ${X} atom of the other molecule`), [
        line(`the hydrogen on the ${X} of one molecule to ${C} of the other molecule`),
        line(`the ${X} atom of one molecule to a hydrogen bonded to carbon in the other molecule`),
        line('a hydrogen of one molecule to a hydrogen of the other molecule'),
      ], `A hydrogen bond is the attraction between a hydrogen bonded to ${X} and a lone pair on the ${X} of a neighbouring molecule. In ${v.m} the ${X} carries the lone pairs and the O–H or N–H hydrogen is the partly positive one, so the dashed line runs from the ${X} of one molecule to the H on the ${X} of the other. A hydrogen on carbon is not partly positive enough to hydrogen bond.`);
    },
  } },
  't8-imf-forces/PQ-18': { clone: {
    frame: 'Which compound(s) exhibit(s) dipole-dipole forces?\nI  {c1}    II  {c2}    III  {c3}    IV  {c4}',
    slots: {
      o: { choice: true, pool: POLAR_PATTERNS, why: 'Which two of the four positions hold the polar molecules (III and IV in the guide).' },
      n1: { choice: true, pool: NONPOLAR_A, why: 'A nonpolar molecule whose polar bonds cancel by symmetry, as BCl₃ is.' },
      n2: { choice: true, pool: NONPOLAR_B, why: 'A nonpolar molecule that has lone pairs on its central atom and is still symmetric, as XeF₂ is.' },
      p1: { choice: true, pool: POLAR_A, why: 'A polar pyramidal molecule, as NF₃ is.' },
      p2: { choice: true, pool: POLAR_B, why: 'A polar bent molecule, as Cl₂O is.' },
      c1: { from: (v) => [v.n1, v.n2, v.p1, v.p2][posOf(v.o, 0)], why: 'The compound in position I.' },
      c2: { from: (v) => [v.n1, v.n2, v.p1, v.p2][posOf(v.o, 1)], why: 'The compound in position II.' },
      c3: { from: (v) => [v.n1, v.n2, v.p1, v.p2][posOf(v.o, 2)], why: 'The compound in position III.' },
      c4: { from: (v) => [v.n1, v.n2, v.p1, v.p2][posOf(v.o, 3)], why: 'The compound in position IV.' },
    },
    guide: { o: '34', n1: 'BCl₃', n2: 'XeF₂', p1: 'NF₃', p2: 'Cl₂O', c1: 'BCl₃', c2: 'XeF₂', c3: 'NF₃', c4: 'Cl₂O' },
    solve: (v) => {
      const four4 = [v.c1, v.c2, v.c3, v.c4], polar = [...v.o].map((d) => Number(d) - 1), non = [0, 1, 2, 3].filter((i) => !polar.includes(i));
      const plusOne = [...polar, non[non.length - 1]].sort();
      return four(romanSet(polar), [romanSet(non), romanSet(polar.slice(0, 1)), romanSet(plusOne)],
        `Dipole-dipole forces need a permanent dipole, so a polar molecule. ${four4.map((f, i) => `${ROMAN4[i]} ${f}: ${SHAPE_OF[f]}, ${polar.includes(i) ? 'the bond dipoles do not cancel, so it is polar' : 'the bond dipoles cancel, so it is nonpolar'}`).join('; ')}.`);
    },
  } },
  't8-imf-forces/PQ-19': { clone: {
    frame: 'What intermolecular forces are present in a pure sample of {s}?',
    slots: { s: { pool: PAIR_FORCES, why: 'A polar molecular liquid or gas with an H bonded to O, N or F, so it has all three of dispersion, dipole-dipole and hydrogen bonding, as ethanol does.' } },
    guide: { s: 'ethanol (C₂H₅OH)' },
    explain: (v) => `Every substance has dispersion forces. ${cap(v.s.split(' (')[0])} is polar, so it also has dipole-dipole forces, and it has an H bonded to O, N or F with lone pairs on that atom, so it hydrogen bonds. Ion-dipole forces need an ion, which a pure molecular substance does not have.`,
  } },
  't8-imf-forces/PQ-20': { clone: {
    frame: 'Why is the boiling point of {a} higher than that of {b}?',
    slots: {
      pr: { choice: true, pool: HALOGEN_PAIRS, why: 'Two halogens, the heavier named first; the boiling points rise F₂ < Cl₂ < Br₂ < I₂.' },
      a: { from: (v) => v.pr.split('|')[0], why: 'The heavier halogen.' },
      b: { from: (v) => v.pr.split('|')[1], why: 'The lighter halogen.' },
    },
    guide: { pr: 'Br₂|Cl₂', a: 'Br₂', b: 'Cl₂' },
    solve: (v) => {
      const [a, b] = v.pr.split('|'), s = a.replace('₂', '');
      return four(`${a} is more polarizable and therefore has greater London dispersion forces.`, [
        `${a} has greater molar mass and is therefore easier to vaporize.`,
        `${s} is less electronegative and therefore its bonding is more ionic.`,
        `${s} is more electronegative and therefore has greater dipole-dipole forces.`,
      ], `${a} and ${b} are both nonpolar, so each has only dispersion forces. ${a} is larger with more electrons, so its electron cloud is more polarizable and the dispersion forces are stronger, which raises the boiling point. A larger mass does not make a liquid easier to vaporize, and neither molecule has dipole-dipole forces or ionic bonding.`);
    },
  } },

  // ---------------------------------------------------------------- t8-boiling-point
  't8-boiling-point/SQ-8': { clone: {
    frame: 'What is the correct order of increasing normal boiling point of {i}, {n} and {p}?',
    slots: {
      pr: { choice: true, pool: MOLECULE_PAIRS, why: 'A nonpolar and a polar molecule of similar size (Br₂ and ICl in the guide), so the polar one boils higher.' },
      i: { pool: IONIC_BP, why: 'An ionic compound, which boils far above any molecular substance, as NaCl does.' },
      n: { from: (v) => v.pr.split('|')[0], why: 'The nonpolar molecule.' },
      p: { from: (v) => v.pr.split('|')[1], why: 'The polar molecule.' },
    },
    guide: { pr: 'Br₂|ICl', i: 'NaCl', n: 'Br₂', p: 'ICl' },
    solve: (v) => {
      const o = (a, b, c) => `${a} < ${b} < ${c}`;
      return four(o(v.n, v.p, v.i), [o(v.p, v.n, v.i), o(v.i, v.n, v.p), o(v.i, v.p, v.n)],
        `Stronger attractions mean a higher boiling point. ${v.i} is ionic (the strongest). ${v.p} is polar, so it has dispersion and dipole-dipole forces. ${v.n} is nonpolar with dispersion forces only, so it is lowest: ${o(v.n, v.p, v.i)}. (These rules compare molecules of similar size, as ${v.n} and ${v.p} are.)`);
    },
  } },
  't8-boiling-point/PQ-21': { clone: {
    frame: 'Which substance has the lowest boiling point?',
    slots: { set: { choice: true, pool: LOWEST_SETS, why: 'Four members of one series of nonpolar substances (CH₄, CCl₄, CBr₄, CI₄ in the guide); they have only dispersion forces, so size decides and the smallest has the lowest boiling point.' } },
    guide: { set: 'CH₄|CCl₄|CBr₄|CI₄' },
    solve: (v) => {
      const s = v.set.split('|');
      return four(s[0], s.slice(1), `All four are nonpolar with only dispersion forces, so size decides. ${s[0]} is the smallest, so it has the weakest dispersion forces and the lowest boiling point; the larger ones (${s.slice(1).join(', ')}) have more electrons, stronger dispersion forces and higher boiling points.`);
    },
  } },
  't8-boiling-point/PQ-22': { clone: {
    frame: 'Arrange {i}, {p}, {h}, and {n} in order of increasing normal boiling point.',
    slots: {
      i: { pool: ['LiF', 'NaCl', 'NaF', 'KF', 'MgO', 'KBr'], why: 'An ionic compound, the strongest attraction, as LiF is.' },
      p: { pool: ['HCl', 'H₂S'], why: 'A polar molecule with dipole-dipole forces only, as HCl is.' },
      h: { pool: ['HF', 'H₂O', 'NH₃'], why: 'A molecule that hydrogen bonds, as HF does; it boils above the polar molecule.' },
      n: { pool: ['F₂', 'O₂', 'Ar', 'N₂'], why: 'A small nonpolar substance with dispersion forces only, as F₂ is.' },
    },
    guide: { i: 'LiF', p: 'HCl', h: 'HF', n: 'F₂' },
    solve: (v) => {
      const o = (a, b, c, d) => `${a} < ${b} < ${c} < ${d}`;
      return four(o(v.n, v.p, v.h, v.i), [o(v.n, v.h, v.p, v.i), o(v.n, v.p, v.i, v.h), o(v.h, v.i, v.p, v.n)],
        `${v.i} is ionic, the strongest attraction. ${v.h} hydrogen bonds, ${v.p} has dipole-dipole forces only, and ${v.n} is nonpolar with dispersion forces only. Increasing: ${o(v.n, v.p, v.h, v.i)}.`);
    },
  } },
  't8-boiling-point/PQ-23': { clone: {
    frame: 'Which pure substance has the lowest boiling point? (The figure shows four amines.)',
    slots: { set: { choice: true, pool: AMINE_SETS, why: 'Two amines with no H on the nitrogen and two with N–H bonds, where the smaller N–H-free amine boils below the other three, as trimethylamine does.' } },
    guide: { set: 'trimethylamine|triethylamine|propylamine|ethylenediamine' },
    solve: (v) => {
      const s = v.set.split('|'), t = s.filter((n) => !AMINES_BP[n][2]).sort((a, b) => AMINES_BP[a][1] - AMINES_BP[b][1]), p = s.filter((n) => AMINES_BP[n][2]);
      return four(amineText(t[0]), [amineText(t[1]), ...p.map(amineText)],
        `${p.join(' and ')} have N–H bonds, so they hydrogen bond. ${t.join(' and ')} have no H on N: dispersion and dipole-dipole forces only. Of those two, ${t[0]} is much smaller (${AMINES_BP[t[0]][1]} against ${AMINES_BP[t[1]][1]} g·mol⁻¹), so it has the weakest forces and the lowest boiling point.`);
    },
  } },

  // ---------------------------------------------------------------- t8-vapor-pressure
  't8-vapor-pressure/SQ-9': { clone: {
    frame: 'Two vapor pressure curves, A and B, are shown. One is for {n1}, {f1}, and the other is for {n2}, {f2}. At {T} °C curve A is the upper curve (the higher vapor pressure). Which statement correctly completes the sentence?\nAt T = {T} °C,',
    slots: {
      pr: { choice: true, pool: VP_PAIRS, why: 'Two members of one family (two alcohols or two alkanes) of different chain length, as methanol and 1-hexanol; the longer chain has the stronger forces.' },
      ord: { choice: true, pool: ['0', '1'], why: 'Which of the two substances is named first; the answer is the one with the weaker forces either way.' },
      n1: { from: (v) => v.pr.split('|')[2 * Number(v.ord)], why: 'The first substance named.' },
      f1: { from: (v) => v.pr.split('|')[2 * Number(v.ord) + 1], why: 'Its formula.' },
      n2: { from: (v) => v.pr.split('|')[2 - 2 * Number(v.ord)], why: 'The second substance named.' },
      f2: { from: (v) => v.pr.split('|')[3 - 2 * Number(v.ord)], why: 'Its formula.' },
      T: { num: [20, 55, 0], why: 'Any temperature at which both are liquids: the upper curve is still the weaker-forces substance.' },
    },
    guide: { pr: 'methanol|CH₃OH|1-hexanol|CH₃CH₂CH₂CH₂CH₂CH₂OH', ord: '0', n1: 'methanol', f1: 'CH₃OH', n2: '1-hexanol', f2: 'CH₃CH₂CH₂CH₂CH₂CH₂OH', T: '35' },
    solve: (v) => {
      const [w, , s] = v.pr.split('|'), say = (x, y, how) => `curve A is ${x} because ${x} has ${how} intermolecular forces than ${y}.`;
      return four(say(w, s, 'weaker'), [say(s, w, 'weaker'), say(s, w, 'stronger'), say(w, s, 'stronger')],
        `The curve with the higher vapor pressure at a given temperature belongs to the substance with the weaker intermolecular forces, because fewer of its molecules are held in the liquid. ${cap(s)} is larger, so it has stronger dispersion forces (and the same hydrogen bonding if both are alcohols), and ${w} has the weaker forces. So the upper curve, A, is ${w}.`);
    },
  } },
  't8-vapor-pressure/PQ-24': { clone: {
    frame: 'Which pure substance has the lowest vapor pressure at {T} °C?',
    slots: {
      T: { num: [15, 35, 0], why: 'Any temperature near room temperature: the order of the vapor pressures does not change.' },
      st: { choice: true, pool: LOW_VP_STRONG, why: 'A substance that hydrogen bonds, as H₂O does, which has the strongest forces and so the lowest vapor pressure.' },
      po: { choice: true, pool: LOW_VP_POLAR, why: 'A polar molecule with dipole-dipole forces only, as H₂S is.' },
      na: { choice: true, pool: LOW_VP_NONPOLAR, why: 'A nonpolar substance with dispersion forces only, as CO₂ is.' },
      nb: { choice: true, pool: LOW_VP_NONPOLAR, why: 'A second nonpolar substance, as O₂ is.' },
    },
    guide: { T: '25', st: 'H₂O', po: 'H₂S', na: 'CO₂', nb: 'O₂' },
    solve: (v) => {
      if (v.na === v.nb) return null;
      return four(v.st, [v.po, v.na, v.nb], `The lowest vapor pressure belongs to the substance with the strongest intermolecular forces. ${v.st} hydrogen bonds; ${v.po} has dipole-dipole forces; ${v.na} and ${v.nb} are nonpolar with only dispersion forces. So ${v.st} has the lowest vapor pressure.`);
    },
  } },
  't8-vapor-pressure/PQ-25': { clone: {
    frame: 'As intermolecular forces increase, {p1} ___ and {p2} ___.',
    slots: {
      k: { choice: true, pool: ['0', '1', '2', '3'], why: 'Which two properties are named and in which order: the enthalpy of vaporization and the normal boiling point rise with the forces, and the vapor pressure falls.' },
      p1: { from: (v) => FORCE_TRENDS[Number(v.k)][0], why: 'The first property.' },
      p2: { from: (v) => FORCE_TRENDS[Number(v.k)][2], why: 'The second property.' },
    },
    guide: { k: '0', p1: 'enthalpy of vaporization', p2: 'vapor pressure' },
    solve: (v) => {
      const [p1, d1, p2, d2] = FORCE_TRENDS[Number(v.k)], right = `${d1}; ${d2}`;
      const all = ['increases; increases', 'increases; decreases', 'decreases; increases', 'decreases; decreases'];
      return four(right, all.filter((x) => x !== right), `Stronger forces take more energy to pull molecules apart, so the enthalpy of vaporization and the normal boiling point increase. They also hold molecules in the liquid, so fewer enter the vapor and the vapor pressure decreases. Here ${p1} ${d1} and ${p2} ${d2}.`);
    },
  } },

  // ---------------------------------------------------------------- t8-solids
  't8-solids/SQ-10': { clone: {
    frame: '{Metal} ({sym}) crystallizes in a {lattice} lattice with a unit cell edge length of {edge} pm. What is the density of {metal}?',
    slots: {
      metal: { pool: DENSITY_METALS.map((m) => m[0]), why: 'A metal that really crystallizes in a body-centered or face-centered cubic lattice, with its measured edge length from the course table (vanadium, 305 pm, in the guide).' },
      Metal: { from: (v) => cap(v.metal), why: 'The same name with a capital letter.' },
      sym: { from: (v) => DENSITY_METALS.find((m) => m[0] === v.metal)[1], why: 'Its symbol.' },
      lattice: { from: (v) => DENSITY_METALS.find((m) => m[0] === v.metal)[2], why: 'Its lattice.' },
      edge: { from: (v) => String(DENSITY_METALS.find((m) => m[0] === v.metal)[3]), why: 'Its edge length in pm.' },
    },
    guide: { metal: 'vanadium', Metal: 'Vanadium', sym: 'V', lattice: 'body-centered cubic', edge: '305' },
    solve: (v) => {
      const e = DENSITY_METALS.find((m) => m[0] === v.metal), n = CELLS[v.lattice].n, M = acsMass(e[1]), cm = e[3] * 1e-10, rho = (n * M) / (6.022e23 * cm ** 3);
      const at = (k) => (rho * k) / n;
      const wrong = [
        [1, 'counted one atom per unit cell'], [4, 'counted four atoms per unit cell'], [2, 'counted two atoms per unit cell'], [8, 'counted all 8 corner atoms as whole atoms'],
      ].filter(([k]) => k !== n).map(([k]) => gcm3(at(k)));
      wrong.splice(2, 0, gcm3(rho / (n * n)));
      return four(gcm3(rho), wrong.slice(0, 3),
        `A ${v.lattice} cell holds ${n} atoms. Edge ${v.edge} pm = ${v.edge}×10⁻¹⁰ cm, so the cell volume is (${v.edge}×10⁻¹⁰ cm)³ = ${sf(cm ** 3, 3)} cm³. Mass in one cell = ${n} atoms × ${fx(M, 2)} g·mol⁻¹ ÷ 6.022×10²³ atoms·mol⁻¹ = ${sf((n * M) / 6.022e23, 3)} g. Density = ${sf((n * M) / 6.022e23, 3)} g ÷ ${sf(cm ** 3, 3)} cm³ = ${gcm3(rho)}.`);
    },
  } },
  't8-solids/PQ-26': { clone: {
    frame: '{Metal} metal crystallizes in a {lattice} unit cell. How many {metal} atoms are in one unit cell?',
    slots: {
      metal: { pool: CELL_METALS.map((m) => m[0]), why: 'A metal with a known cubic unit cell (aluminum, face-centered cubic, in the guide).' },
      Metal: { from: (v) => cap(v.metal), why: 'The same name with a capital letter.' },
      lattice: { from: (v) => CELL_METALS.find((m) => m[0] === v.metal)[1], why: 'Its real unit cell.' },
    },
    guide: { metal: 'aluminum', Metal: 'Aluminum', lattice: 'face-centered cubic' },
    solve: (v) => {
      const c = CELLS[v.lattice], parts = { 'simple cubic': '8 corners × 1/8 = 1', 'body-centered cubic': '8 corners × 1/8 + 1 center = 2', 'face-centered cubic': '8 corners × 1/8 + 6 faces × 1/2 = 4' }[v.lattice];
      return four(String(c.n), c.wrong.slice(0, 3).map(([x]) => String(x)),
        `A ${v.lattice} cell: ${parts} atoms per unit cell. Atoms at corners are shared by 8 cells and atoms on faces by 2, so they count as fractions; only an atom wholly inside counts as 1.`);
    },
  } },
  't8-solids/PQ-27': { clone: null, cloneWhy: 'The question gives one named substance, osmium(VIII) oxide, with its measured melting point, boiling point, appearance and conductivity. Another substance would need melting and boiling points and solution behavior the guide does not give, so the guide question stays as it is.' },

  // ---------------------------------------------------------------- t8-phase-diagrams
  't8-phase-diagrams/SQ-11': { clone: {
    frame: "A pure substance is initially at {T} K and {P1} torr. What happens to the substance when the pressure is increased to {P2} torr at constant temperature? (In the phase diagram the starting point lies in the gas region and the end point, at the same temperature, lies in the liquid region.)",
    slots: {
      T: { num: [300, 450, 0], why: 'Any temperature: the figure sentence, not the number, says the change runs from gas to liquid.' },
      P1: { num: [100, 650, 0], why: 'A starting pressure below the end pressure.' },
      P2: { num: [700, 1200, 0], why: 'A higher pressure, as the stem says it is increased.' },
    },
    guide: { T: '365', P1: '545', P2: '760' },
    explain: (v) => `The substance starts as a gas at ${v.P1} torr and ${v.T} K. Raising the pressure at constant temperature moves the point straight up the diagram out of the gas region into the liquid region, so the gas condenses and becomes a liquid.`,
  } },
  't8-phase-diagrams/PQ-28': { clone: {
    frame: "Which point corresponds to the {feat} of a substance? (In the phase diagram, point A is where the three lines meet, point B is where the solid-liquid line crosses the 1 atm line, point C is where the liquid-gas line crosses the 1 atm line, and point D is the upper end of the liquid-gas line.)",
    slots: { feat: { pool: Object.keys(PD_POINTS), why: 'One of the four special points the stem names (normal boiling point in the guide); the stem describes all four, so each has one answer.' } },
    guide: { feat: 'normal boiling point' },
    solve: (v) => {
      const L = PD_POINTS[v.feat], text = { A: 'where the solid, liquid and gas lines meet', B: 'where the solid-liquid line crosses the 1 atm line', C: 'where the liquid-gas line crosses the 1 atm line', D: 'the upper end of the liquid-gas line' };
      return four(`Point ${L}`, ['A', 'B', 'C', 'D'].filter((x) => x !== L).map((x) => `Point ${x}`), `The ${v.feat} is ${text[L]}: point ${L}.`);
    },
  } },
  't8-phase-diagrams/PQ-29': { clone: {
    frame: "The process described by changing the system from point A to point B is ____. (In the phase diagram point A is in the {from} region and point B is in the {to} region, at the same pressure.)",
    slots: {
      pr: { choice: true, pool: REGION_PAIRS, why: 'Two neighbouring regions whose change has one of the guide\'s four listed names; solid to liquid in the guide.' },
      from: { from: (v) => v.pr.split('|')[0], why: 'The starting region.' },
      to: { from: (v) => v.pr.split('|')[1], why: 'The end region.' },
    },
    guide: { pr: 'solid|liquid', from: 'solid', to: 'liquid' },
    solve: (v) => {
      const right = REGION_NAME[v.pr];
      return four(right, ['condensation', 'evaporation', 'melting', 'sublimation'].filter((x) => x !== right), `Going from the ${v.from} region to the ${v.to} region is ${right}.`);
    },
  } },
  't8-phase-diagrams/PQ-30': { clone: {
    frame: 'Which arrow on the phase diagram corresponds to the particle-level phase change shown? (The picture shows {pic}. Arrow 1 goes from solid to liquid, arrow 2 from liquid to solid, arrow 3 from liquid to gas and arrow 4 from gas to solid.)',
    slots: {
      ar: { choice: true, pool: ['1', '2', '3', '4'], why: 'Which of the four arrows the particle picture stands for (arrow 4 in the guide).' },
      pic: { from: (v) => { const [a, b] = ARROWS[v.ar]; return `${PIC[a]} becoming ${PIC[b]}: a ${a} becoming a ${b}`; }, why: 'The particle picture that goes with the chosen arrow, worded as the guide words it.' },
    },
    guide: { ar: '4', pic: 'a few widely separated particles becoming particles packed in a regular array: a gas becoming a solid' },
    solve: (v) => {
      const [a, b] = ARROWS[v.ar];
      return four(v.ar, ['1', '2', '3', '4'].filter((x) => x !== v.ar), `The picture goes from ${a === 'gas' ? 'widely separated moving particles, a gas' : a === 'liquid' ? 'touching but disordered particles, a liquid' : 'particles in a regular array, a solid'} to ${b === 'gas' ? 'widely separated moving particles, a gas' : b === 'liquid' ? 'touching but disordered particles, a liquid' : 'particles in a regular array, a solid'}, which is a change from ${a} to ${b}: arrow ${v.ar}.`);
    },
  } },
};
for (const t of TOPICS_T8) for (const it of t.items) Object.assign(it, CLONES_T8[`${t.id}/${it.ref}`] ?? {});
