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
      reuse('chem1-09-combined-any-unknown', LADDER_GAS_LAW), reuse('chem1-09-law-proportional-reasoning', LADDER_GAS_LAW),
    ],
    items: [
      {
        ref: 'SQ-3', stem: 'A 10.0 L sample of an ideal gas at 25.0 °C is heated at constant pressure until the volume has doubled. What is the final temperature of the gas?', choices: ['50.0 °C', '149 °C', '323 °C', '596 °C'], answer: 'C', style: 'single-law-unknown-condition',
        calc: () => 2 * K(25.0) - 273.15,
        explanation: 'At constant pressure V₁/T₁ = V₂/T₂ (Charles\'s law) with T in kelvin: T₂ = V₂T₁/V₁ = (20.0 L)(298 K) ÷ (10.0 L) = 596 K = 323 °C. Choice A skips the kelvin conversion, B inverts the ratio and stays in kelvin, and D is the answer in kelvin.',
      },
      { ref: 'PQ-7', stem: 'What happens to the volume of a fixed amount of gas if both the pressure and absolute temperature are doubled?', choices: ['halved', 'doubles', 'quadruples', 'no change'], answer: 'D', style: 'law-proportional-reasoning', explanation: 'For a fixed amount V ∝ T/P. Doubling T doubles V and doubling P halves it, so the two changes cancel: V does not change.' },
      { ref: 'PQ-8', stem: 'A sample of gas occupies 3.00 L at 1.00 atm. What volume will it occupy at 1.45 atm and the same temperature?', choices: ['2.07 L', '4.35 L', '2280 L', '1572.4 L'], answer: 'A', style: 'single-law-final', calc: () => (3.0 * 1.0) / 1.45, explanation: 'At constant temperature P₁V₁ = P₂V₂ (Boyle\'s law): V₂ = (1.00 atm)(3.00 L) ÷ 1.45 atm = 2.07 L. The pressure went up, so the volume must go down; 4.35 L multiplies instead of dividing.' },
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
      reuse('chem1-09-dalton-mole-fraction-mass', LADDER_PARTIAL),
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
      reuse('chem1-09-kmt-speed-calcs', LADDER_KMT), reuse('chem1-09-graham-rate-ratio', LADDER_KMT),
    ],
    items: [
      { ref: 'SQ-6', stem: 'The graph represents four different gases at the same temperature. Which are the correct labels for curves I-IV? (Curve I peaks at the lowest speed and is the tallest and narrowest; curve IV peaks at the highest speed and is the lowest and broadest.)', choices: ['I CO₂, II F₂, III Cl₂, IV Kr', 'I Kr, II CO₂, III Cl₂, IV F₂', 'I Kr, II Cl₂, III CO₂, IV F₂', 'I F₂, II CO₂, III Cl₂, IV Kr'], answer: 'C', style: 'mb-label', p: { ids: ['Kr', 'Cl2', 'CO2', 'F2'] } },
      { ref: 'PQ-14', stem: 'According to kinetic-molecular theory, why does pressure increase as the temperature of an ideal gas increases?\nI  The gas molecules collide more frequently with the wall.\nII  The gas molecules collide more energetically with the wall.', choices: ['Only I', 'Only II', 'Both I and II', 'Neither I nor II'], answer: 'C', style: 'kmt-reasoning', explanation: 'A higher temperature means a higher average kinetic energy, so the molecules move faster. Faster molecules reach the wall more often (I) and hit it harder (II). Both effects raise the pressure.' },
      { ref: 'PQ-15', stem: 'For a gas sample containing equimolar amounts of nitrogen and hydrogen at 300 K, hydrogen has ___ average speed and ___ average kinetic energy compared to nitrogen.', choices: ['lower; the same', 'the same; the same', 'higher; the same', 'higher; higher'], answer: 'C', style: 'kmt-reasoning', explanation: 'At one temperature every gas has the same average kinetic energy (½mv²). Hydrogen molecules are lighter than nitrogen molecules, so to carry the same energy they must move faster: higher speed, the same kinetic energy.' },
      { ref: 'PQ-16', stem: 'The gases F₂, H₂, N₂ and O₂ at STP are represented in the plot of molecules against speed. (Curve I peaks at the lowest speed and is the tallest and narrowest; curve IV peaks at the highest speed and is the lowest and broadest.) Which gas corresponds to curve III?', choices: ['O₂', 'N₂', 'H₂', 'F₂'], answer: 'B', style: 'mb-curves', explanation: 'The heavier the molecule, the slower its average speed and the taller and narrower its curve. Molar masses: F₂ 38.0, O₂ 32.0, N₂ 28.0, H₂ 2.0 g·mol⁻¹. From slowest to fastest the curves are I F₂, II O₂, III N₂, IV H₂, so curve III is N₂.' },
      { ref: 'PQ-17', stem: 'Under the same conditions of temperature and pressure, hydrogen (H₂) diffuses ___ than oxygen (O₂).', choices: ['two times slower', 'eight times slower', 'four times faster', 'sixteen times faster'], answer: 'C', style: 'graham-rate-ratio', explanation: 'Graham\'s law: rate(H₂)/rate(O₂) = √(ℳ(O₂)/ℳ(H₂)) = √(32.00 ÷ 2.016) = 3.98, about 4. The lighter gas diffuses faster, so hydrogen diffuses four times faster.' },
    ],
  },
  {
    id: 't8-imf-forces', acs: 8, sq: 'SQ-7', title: 'Intermolecular forces and hydrogen bonding', sections: ['10-2'],
    styles: [styleHBond, styleDipole, reuse('chem1-10-imf-force-types', LADDER_IMF), reuse('chem1-10-dispersion-reasoning', LADDER_IMF)],
    items: [
      { ref: 'SQ-7', stem: 'Which correctly shows a hydrogen bond between two molecules of methanol? The hydrogen bond is represented as a dashed line. (The guide draws four pairs of methanol molecules; here they are in words.)', choices: ['The dashed line joins the hydrogen on the oxygen of one molecule to the carbon atom of the other molecule.', 'The dashed line joins the oxygen atom of one molecule to the hydrogen bonded to the oxygen atom of the other molecule.', 'The dashed line joins the oxygen atom of one molecule to a hydrogen bonded to carbon in the other molecule.', 'The dashed line joins a hydrogen of one molecule to a hydrogen of the other molecule.'], answer: 'B', style: 'h-bond-picture', p: { name: 'methanol' } },
      { ref: 'PQ-18', stem: 'Which compound(s) exhibit(s) dipole-dipole forces?\nI  BCl₃    II  XeF₂    III  NF₃    IV  Cl₂O', choices: ['I and II', 'III only', 'III and IV', 'II, III and IV'], answer: 'C', style: 'dipole-which', p: { fs: ['BCl₃', 'XeF₂', 'NF₃', 'Cl₂O'] } },
      { ref: 'PQ-19', stem: 'What intermolecular forces are present in a pure sample of ethanol (C₂H₅OH)?', choices: ['dispersion and ion-dipole', 'dispersion and dipole-dipole', 'hydrogen bonding and ion-dipole', 'dispersion, dipole-dipole and hydrogen bonding'], answer: 'D', style: 'imf-force-types', explanation: 'Every substance has dispersion forces. Ethanol is polar, so it also has dipole-dipole forces, and it has an H bonded to O with lone pairs on O, so it hydrogen bonds. Ion-dipole forces need an ion, which a pure molecular liquid does not have.' },
      { ref: 'PQ-20', stem: 'Why is the boiling point of Br₂ higher than that of Cl₂?', choices: ['Br₂ has greater molar mass and is therefore easier to vaporize.', 'Br is less electronegative and therefore its bonding is more ionic.', 'Br is more electronegative and therefore has greater dipole-dipole forces.', 'Br₂ is more polarizable and therefore has greater London dispersion forces.'], answer: 'D', style: 'dispersion-reasoning', explanation: 'Br₂ and Cl₂ are both nonpolar, so each has only dispersion forces. Br₂ is larger with more electrons, so its electron cloud is more polarizable and the dispersion forces are stronger, which raises the boiling point. A larger mass does not make a liquid easier to vaporize, and neither molecule has dipole-dipole forces or ionic bonding.' },
    ],
  },
  {
    id: 't8-boiling-point', acs: 8, sq: 'SQ-8', title: 'Boiling point and intermolecular forces', sections: ['10-2'],
    styles: [reuse('chem1-10-bp-rank-from-forces', LADDER_BP), styleBpExtreme, reuse('chem1-10-bp-which-higher', LADDER_BP)],
    items: [
      { ref: 'SQ-8', stem: 'What is the correct order of increasing normal boiling point of NaCl, Br₂ and ICl?', choices: ['Br₂ < ICl < NaCl', 'ICl < Br₂ < NaCl', 'NaCl < Br₂ < ICl', 'NaCl < ICl < Br₂'], answer: 'A', style: 'bp-rank-from-forces', explanation: 'Stronger attractions mean a higher boiling point. NaCl is ionic (the strongest). ICl is polar, so it has dispersion and dipole-dipole forces. Br₂ is nonpolar with dispersion forces only, so it is lowest: Br₂ < ICl < NaCl. (These rules compare molecules of similar size, as Br₂ and ICl are.)' },
      { ref: 'PQ-21', stem: 'Which substance has the lowest boiling point?', choices: ['CH₄', 'CCl₄', 'CBr₄', 'CI₄'], answer: 'A', style: 'bp-extreme', explanation: 'All four are nonpolar tetrahedral molecules with only dispersion forces, so size decides. CH₄ (16 g·mol⁻¹) is the smallest, so it has the weakest dispersion forces and the lowest boiling point; CCl₄ is 154, CBr₄ 332 and CI₄ 520 g·mol⁻¹.' },
      { ref: 'PQ-22', stem: 'Arrange LiF, HCl, HF, and F₂ in order of increasing normal boiling point.', choices: ['F₂ < HF < HCl < LiF', 'F₂ < HCl < HF < LiF', 'F₂ < HCl < LiF < HF', 'HF < LiF < HCl < F₂'], answer: 'B', style: 'bp-rank-from-forces', explanation: 'LiF is ionic, the strongest attraction. HF hydrogen bonds, HCl has dipole-dipole forces only, and F₂ is nonpolar with dispersion forces only. Increasing: F₂ < HCl < HF < LiF.' },
      { ref: 'PQ-23', stem: 'Which pure substance has the lowest boiling point? (The guide draws four amines.)', choices: ['trimethylamine, (CH₃)₃N, 59 g·mol⁻¹', 'triethylamine, (C₂H₅)₃N, 101 g·mol⁻¹', 'propylamine, CH₃CH₂CH₂NH₂, 59 g·mol⁻¹', 'ethylenediamine, H₂NCH₂CH₂NH₂, 60 g·mol⁻¹'], answer: 'A', style: 'bp-extreme', explanation: 'Propylamine and ethylenediamine have N–H bonds, so they hydrogen bond. Trimethylamine and triethylamine have no H on N: dispersion and dipole-dipole forces only. Of those two, trimethylamine is much smaller (59 against 101 g·mol⁻¹), so it has the weakest forces and the lowest boiling point.' },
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
    styles: [stylePressureChange, stylePdMove, stylePdPoint, reuse('chem1-10-pd-path-change', LADDER_PD), reuse('chem1-10-pd-features', LADDER_PD, { space: 27 })],
    items: [
      { ref: 'SQ-11', stem: 'A pure substance is initially at 365 K and 545 torr. What happens to the substance when the pressure is increased to 760 torr at constant temperature? (In the guide\'s phase diagram the starting point lies in the gas region and the end point, at the same temperature, lies in the liquid region.)', choices: ['The substance boils and becomes a gas.', 'The substance melts and becomes a liquid.', 'The substance sublimes and becomes a gas.', 'The substance condenses and becomes a liquid.'], answer: 'D', style: 'pd-pressure-change', p: { T: 365, P1: 545, P2: 760, vp: 650, up: true } },
      { ref: 'PQ-28', stem: 'Which point corresponds to the normal boiling point of a substance? (In the guide\'s phase diagram, point A is where the three lines meet, point B is where the solid-liquid line crosses the 1 atm line, point C is where the liquid-gas line crosses the 1 atm line, and point D is the upper end of the liquid-gas line.)', choices: ['Point A', 'Point B', 'Point C', 'Point D'], answer: 'C', style: 'pd-feature-point', p: { order: ['triple', 'melt', 'boil', 'crit'], ask: 'boil', forms: [0, 0, 0, 0] } },
      { ref: 'PQ-29', stem: 'The process described by changing the system from point A to point B is ____. (In the guide\'s phase diagram point A is in the solid region and point B is in the liquid region, at the same pressure.)', choices: ['condensation', 'evaporation', 'melting', 'sublimation'], answer: 'C', style: 'pd-move-name', p: { frame: 'points', from: 'solid', to: 'liquid', form: 0 } },
      { ref: 'PQ-30', stem: 'Which arrow on the phase diagram corresponds to the particle-level phase change shown? (The picture shows a few widely separated particles becoming particles packed in a regular array: a gas becoming a solid. Arrow 1 goes from solid to liquid, arrow 2 from liquid to solid, arrow 3 from liquid to gas and arrow 4 from gas to solid.)', choices: ['1', '2', '3', '4'], answer: 'D', style: 'pd-move-name', explanation: 'Widely separated moving particles are a gas; particles in a regular array are a solid. Gas to solid is deposition, which on a phase diagram is a move from the gas region straight into the solid region, across the solid-gas line below the triple point: arrow 4. Arrow 1 is melting, arrow 2 freezing and arrow 3 evaporation.' },
    ],
  },
];
