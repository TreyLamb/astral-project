// ACS guide, Chapter 7 Structure and Bonding, pages 81-96: SQ-1..SQ-13, PQ-1..PQ-30.
// Key (p. 96): SQ 1C 2D 3C 4C 5D 6C 7C 8D 9D 10A 11C 12C 13D. PQ 1B 2C 3B 4D 5C 6A 7C 8C 9C 10B 11A 12B 13B
// 14B 15A 16D 17D 18A 19D 20D 21A 22C 23C 24D 25B 26B 27D 28D 29A 30C.
// Lewis structures, orbital pictures and MO diagrams in the guide are described in words.

import { sub, sf, fx, pickN, shuffled, cap, list, apart } from './common.js';

// One row per species: valence electrons, bonded atoms and lone pairs on the central atom, shape, ideal angle,
// polarity (null for ions), hybridization of the central atom, whether its bonds are polar.
const MOL = [
  ['CO₂', 16, 2, 0, 'linear', 180, false, 'sp', true], ['SO₂', 18, 2, 1, 'bent', 119, true, 'sp²', true], ['H₂O', 8, 2, 2, 'bent', 104.5, true, 'sp³', true],
  ['H₂S', 8, 2, 2, 'bent', 92, true, 'sp³', true], ['NH₃', 8, 3, 1, 'trigonal pyramidal', 107, true, 'sp³', true], ['PH₃', 8, 3, 1, 'trigonal pyramidal', 94, true, 'sp³', true],
  ['PF₃', 26, 3, 1, 'trigonal pyramidal', 97, true, 'sp³', true], ['NF₃', 26, 3, 1, 'trigonal pyramidal', 102, true, 'sp³', true], ['CH₄', 8, 4, 0, 'tetrahedral', 109.5, false, 'sp³', false],
  ['CCl₄', 32, 4, 0, 'tetrahedral', 109.5, false, 'sp³', true], ['CH₂Cl₂', 20, 4, 0, 'tetrahedral', 109.5, true, 'sp³', true], ['CHCl₃', 26, 4, 0, 'tetrahedral', 109.5, true, 'sp³', true],
  ['BF₃', 24, 3, 0, 'trigonal planar', 120, false, 'sp²', true], ['SO₃', 24, 3, 0, 'trigonal planar', 120, false, 'sp²', true], ['CO₃²⁻', 24, 3, 0, 'trigonal planar', 120, null, 'sp²', true],
  ['NO₃⁻', 24, 3, 0, 'trigonal planar', 120, null, 'sp²', true], ['H₂CO', 12, 3, 0, 'trigonal planar', 120, true, 'sp²', true], ['PCl₅', 40, 5, 0, 'trigonal bipyramidal', 90, false, 'sp³d', true],
  ['SF₄', 34, 4, 1, 'seesaw', 90, true, 'sp³d', true], ['ClF₃', 28, 3, 2, 'T-shaped', 90, true, 'sp³d', true], ['I₃⁻', 22, 2, 3, 'linear', 180, null, 'sp³d', false],
  ['XeF₂', 22, 2, 3, 'linear', 180, false, 'sp³d', true], ['SF₆', 48, 6, 0, 'octahedral', 90, false, 'sp³d²', true], ['BrF₅', 42, 5, 1, 'square pyramidal', 90, true, 'sp³d²', true],
  ['XeF₄', 36, 4, 2, 'square planar', 90, false, 'sp³d²', true], ['SCl₂', 20, 2, 2, 'bent', 103, true, 'sp³', true], ['HCN', 10, 2, 0, 'linear', 180, true, 'sp', true],
  ['BeCl₂', 16, 2, 0, 'linear', 180, false, 'sp', true], ['SiF₄', 32, 4, 0, 'tetrahedral', 109.5, false, 'sp³', true], ['NH₄⁺', 8, 4, 0, 'tetrahedral', 109.5, null, 'sp³', true],
  ['ClO₃⁻', 26, 3, 1, 'trigonal pyramidal', 107, null, 'sp³', true], ['SO₄²⁻', 32, 4, 0, 'tetrahedral', 109.5, null, 'sp³', true], ['GeCl₂', 18, 2, 1, 'bent', 117, true, 'sp²', true],
  ['IF₅', 42, 5, 1, 'square pyramidal', 90, true, 'sp³d²', true], ['NO₂⁻', 18, 2, 1, 'bent', 115, null, 'sp²', true], ['PCl₃', 26, 3, 1, 'trigonal pyramidal', 100, true, 'sp³', true],
  ['O₂', 12, 1, 2, 'linear', 180, false, 'sp²', false], ['N₂', 10, 1, 1, 'linear', 180, false, 'sp', false], ['CS₂', 16, 2, 0, 'linear', 180, false, 'sp', true],
  ['AsF₅', 40, 5, 0, 'trigonal bipyramidal', 90, false, 'sp³d', true], ['ICl₄⁻', 36, 4, 2, 'square planar', 90, null, 'sp³d²', true], ['H₃O⁺', 8, 3, 1, 'trigonal pyramidal', 107, null, 'sp³', true],
].map(([f, ve, b, lp, geo, ang, polar, hyb, polarBonds]) => ({ f, ve, b, lp, geo, ang, polar, hyb, polarBonds }));
const molOf = (f) => MOL.find((m) => m.f === f);
const poly = MOL.filter((m) => m.b >= 2);

// ------------------------------------------------------------------------------------------------
// Lattice energy

// Lattice energies (kJ·mol⁻¹, magnitude) from standard tables.
const LAT = [['LiF', 1037], ['NaF', 923], ['NaCl', 786], ['NaBr', 747], ['NaI', 704], ['KF', 821], ['KCl', 715], ['KBr', 682], ['KI', 649], ['RbBr', 660], ['CsBr', 632], ['CsCl', 657],
  ['MgO', 3850], ['CaO', 3414], ['SrO', 3217], ['BaO', 3029], ['MgCl₂', 2526], ['CaCl₂', 2258], ['ScN', 7547], ['MgF₂', 2957], ['CaF₂', 2630], ['BaCl₂', 2056], ['Al₂O₃', 15916], ['LiCl', 853]];
const styleLattice = {
  id: 'lattice', title: 'Lattice energy: order by ion charge and size',
  ladder: [
    'You need what lattice energy measures (energy to separate one mole of an ionic solid into gaseous ions) and Coulomb\'s law, E ∝ Q₁Q₂/r.',
    'Find the charges of the ions in each compound first: the product of the charges matters most.',
    'For the same charges, smaller ions (higher in the periodic table) sit closer together and give a larger lattice energy.',
    'Rank by charge product first, then by size; molar mass is not the criterion.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['order', 'order', 'largest']);
    for (let t = 0; t < 30; t++) {
      const picks = pickN(h, LAT, mode === 'order' ? 3 + (h.rng() < 0.5 ? 1 : 0) : 4);
      const vals = picks.map((x) => x[1]);
      const sorted = [...picks].sort((a, b) => a[1] - b[1]);
      if (new Set(vals).size < vals.length || sorted.some((x, i) => i && x[1] - sorted[i - 1][1] < 25)) continue;
      if (mode === 'largest') {
        const big = h.rng() < 0.75;
        const r = big ? sorted[sorted.length - 1] : sorted[0];
        return {
          stem: `Which ionic compound has the ${big ? 'largest' : 'smallest'} magnitude lattice energy?`, right: r[0], wrong: picks.filter((x) => x !== r).map((x) => x[0]),
          explanation: `Lattice energy grows with the product of the ion charges and shrinks as the ions get larger. ${sorted.map((x) => `${x[0]} ≈ ${x[1]}`).join(', ')} kJ·mol⁻¹: the ${big ? 'largest' : 'smallest'} is ${r[0]}.`,
        };
      }
      const o = (xs) => xs.map((x) => x[0]).join(' < ');
      const right = o(sorted);
      const perms = [o([...sorted].reverse()), o([sorted[1], sorted[0], ...sorted.slice(2)]), o([...sorted.slice(0, -2), sorted[sorted.length - 1], sorted[sorted.length - 2]]), o([sorted[0], sorted[2], sorted[1], ...sorted.slice(3)])];
      return {
        stem: `Arrange ${list(shuffled(h, picks).map((x) => x[0]))} in order of increasing magnitude of lattice energy.`, right, wrong: perms.filter((w) => w !== right),
        explanation: `Charges first (a 3+/3− or 2+/2− compound beats a 2+/1− one, which beats a 1+/1− one), then size (smaller ions, larger energy). Approximate values: ${sorted.map((x) => `${x[0]} ${x[1]}`).join(', ')} kJ·mol⁻¹: ${right}.`,
      };
    }
    return null;
  },
};

// ------------------------------------------------------------------------------------------------
// Bond type, ionic bonding, counting covalent bonds

const EN = { H: 2.2, Li: 1.0, Be: 1.6, B: 2.0, C: 2.5, N: 3.0, O: 3.5, F: 4.0, Na: 0.9, Mg: 1.2, Al: 1.5, Si: 1.8, P: 2.1, S: 2.5, Cl: 3.0, K: 0.8, Ca: 1.0, Br: 2.8, I: 2.5, Cs: 0.7, Ba: 0.9 };
const METAL = new Set(['Li', 'Be', 'Na', 'Mg', 'Al', 'K', 'Ca', 'Cs', 'Ba']);
const bondKind = (a, b) => { const d = Math.abs(EN[a] - EN[b]); return d >= 2.0 ? 'ionic bond' : d >= 0.4 ? 'polar covalent bond' : 'nonpolar covalent bond'; };
const COVALENT_COUNT = [['NH₄Cl', 4, 'the four N–H bonds inside NH₄⁺; NH₄⁺ and Cl⁻ are held by an ionic bond'], ['NaOH', 1, 'the O–H bond inside OH⁻'], ['NaBH₄', 4, 'the four B–H bonds inside BH₄⁻'],
  ['(NH₄)₂S', 8, 'four N–H bonds in each of the two NH₄⁺ ions'], ['KOH', 1, 'the O–H bond inside OH⁻'], ['H₂O₂', 3, 'two O–H bonds and one O–O bond'], ['Na₂O₂', 1, 'the O–O bond inside the peroxide ion O₂²⁻'],
  ['NaCl', 0, 'none: it is held together only by ionic attraction'], ['CH₄', 4, 'four C–H bonds'], ['NH₄Br', 4, 'four N–H bonds inside NH₄⁺'], ['LiAlH₄', 4, 'four Al–H bonds inside AlH₄⁻']];
const styleBondType = {
  id: 'bond-type', title: 'Bond type from electronegativity; what ionic and covalent bonds are',
  ladder: [
    'You need electronegativity differences: about 2 or more is ionic, about 0.4-1.6 is polar covalent, under 0.4 is nonpolar covalent.',
    'Subtract the two electronegativities (larger minus smaller).',
    'A metal with a nonmetal is usually ionic; two nonmetals are covalent (polar if their electronegativities differ).',
    'An ionic bond is the electrostatic ATTRACTION between oppositely charged ions; covalent bonds share electrons, including the bonds inside polyatomic ions.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['classify', 'classify', 'count', 'ionic-desc']);
    if (mode === 'count') {
      const [f, n, why] = h.pick(COVALENT_COUNT);
      return {
        stem: `How many covalent bonds are represented in the formula ${f}?`, right: String(n), wrong: [0, 1, 2, 3, 4, 5, 6, 8].filter((x) => x !== n).slice(0, 5).map(String),
        explanation: `${f}: ${why}. Covalent bonds are shared electron pairs between nonmetal atoms, including those inside a polyatomic ion; the attraction between ions is ionic, not covalent.`,
      };
    }
    if (mode === 'ionic-desc') {
      const [m, x, mn, xn] = h.pick([['Li', 'F', 'lithium', 'fluoride'], ['Na', 'Cl', 'sodium', 'chloride'], ['K', 'Br', 'potassium', 'bromide'], ['Mg', 'O', 'magnesium', 'oxide'], ['Ca', 'F', 'calcium', 'fluoride']]);
      return {
        stem: `Which statement best describes ionic bonding in ${mn} ${xn}?`,
        right: `An electrostatic attraction exists between ${mn} ions and ${xn} ions.`,
        wrong: ['The positive and negative charges of the ions cancel out.', `A ${mn} atom shares electrons with a ${xn.replace(/ide$/, xn === 'oxide' ? 'ygen' : 'ine').replace('fluorine', 'fluorine')} atom.`, `An electron is transferred from a ${mn} atom to a ${xn === 'oxide' ? 'oxygen' : xn.replace(/ide$/, 'ine')} atom.`],
        explanation: 'The ionic BOND is the electrostatic attraction between the oppositely charged ions in the solid. Electron transfer is how the ions form, not the bond itself; sharing describes covalent bonding; charges balancing describes the formula, not the bond.',
      };
    }
    for (let t = 0; t < 40; t++) {
      const [a, b] = pickN(h, Object.keys(EN), 2);
      const d = Math.abs(EN[a] - EN[b]);
      if (d > 1.6 && d < 2.0) continue;
      if (METAL.has(a) && METAL.has(b)) continue;
      const right = bondKind(a, b);
      return {
        stem: `The electronegativity of ${a} is ${fx(EN[a], 1)} and that of ${b} is ${fx(EN[b], 1)}. What is the best description of a chemical bond between these two elements?`,
        right, wrong: ['ionic bond', 'metallic bond', 'nonpolar covalent bond', 'polar covalent bond'].filter((x) => x !== right),
        explanation: `ΔEN = ${fx(Math.max(EN[a], EN[b]), 1)} − ${fx(Math.min(EN[a], EN[b]), 1)} = ${fx(d, 1)}: ${d >= 2 ? 'large (2 or more): ionic' : d >= 0.4 ? 'moderate (0.4-1.6): polar covalent' : 'small (under 0.4): nonpolar covalent'}. Metallic bonding exists only between metal atoms.`,
      };
    }
    return null;
  },
};

// ------------------------------------------------------------------------------------------------
// Formal charge and Lewis structures

// Every atom is [name, valence electrons, nonbonding electrons, bond lines] in the best structure,
// so a formal charge is computed (V − N − B), never typed. `ox` is the oxidation number where it
// is the classic wrong answer (SQ-3's +5). `drawn` marks a species whose formal charges depend on
// which structure is drawn (expanded octets): asked only with the drawing named.
const FC_SPECIES = [
  { f: 'HNO₃', name: 'nitric acid, HNO₃', atoms: [['nitrogen', 5, 0, 4, 5]], how: { nitrogen: 'N has one double bond and two single bonds to O and no lone pairs' } },
  { f: 'NO₃⁻', name: 'the nitrate ion, NO₃⁻', atoms: [['nitrogen', 5, 0, 4, 5]], how: { nitrogen: 'N has one double bond and two single bonds and no lone pairs' } },
  { f: 'NO₂⁺', name: 'the nitronium ion, NO₂⁺ (O=N=O)', atoms: [['nitrogen', 5, 0, 4, 5]], how: { nitrogen: 'N has two double bonds and no lone pairs' } },
  { f: 'CO', name: 'carbon monoxide, CO', atoms: [['carbon', 4, 2, 3, 2], ['oxygen', 6, 2, 3, -2]], how: { carbon: 'C≡O with one lone pair on C', oxygen: 'C≡O with one lone pair on O' } },
  { f: 'CO₂', name: 'carbon dioxide, CO₂', atoms: [['carbon', 4, 0, 4, 4], ['oxygen', 6, 4, 2, -2]], how: { carbon: 'O=C=O: C has two double bonds and no lone pairs', oxygen: 'each O has one double bond and two lone pairs' } },
  { f: 'H₂CO', name: 'formaldehyde, H₂CO', atoms: [['carbon', 4, 0, 4, 0], ['oxygen', 6, 4, 2, -2]], how: { carbon: 'C has one C=O and two C–H bonds and no lone pairs', oxygen: 'O has one double bond and two lone pairs' } },
  { f: 'CH₄', name: 'methane, CH₄', atoms: [['carbon', 4, 0, 4, -4]], how: { carbon: 'C has four C–H bonds' } },
  { f: 'HCN', name: 'hydrogen cyanide, HCN', atoms: [['carbon', 4, 0, 4, 2], ['nitrogen', 5, 2, 3, -3]], how: { carbon: 'H–C≡N: C has four bond lines and no lone pairs', nitrogen: 'N has a triple bond and one lone pair' } },
  { f: 'CN⁻', name: 'the cyanide ion, CN⁻', atoms: [['carbon', 4, 2, 3, 2], ['nitrogen', 5, 2, 3, -3]], how: { carbon: 'C≡N with one lone pair on C', nitrogen: 'C≡N with one lone pair on N' } },
  { f: 'NH₄⁺', name: 'the ammonium ion, NH₄⁺', atoms: [['nitrogen', 5, 0, 4, -3]], how: { nitrogen: 'four N–H single bonds, no lone pairs' } },
  { f: 'NH₃', name: 'ammonia, NH₃', atoms: [['nitrogen', 5, 2, 3, -3]], how: { nitrogen: 'three N–H bonds and one lone pair' } },
  { f: 'NH₂⁻', name: 'the amide ion, NH₂⁻', atoms: [['nitrogen', 5, 4, 2, -3]], how: { nitrogen: 'two N–H bonds and two lone pairs' } },
  { f: 'N₂', name: 'nitrogen, N₂', atoms: [['nitrogen', 5, 2, 3, 0]], how: { nitrogen: 'N≡N with one lone pair on each N' } },
  { f: 'N₂O', name: 'dinitrogen monoxide, N₂O drawn as N=N=O', atoms: [['central nitrogen', 5, 0, 4, 2], ['terminal nitrogen', 5, 4, 2, 0]], how: { 'central nitrogen': 'the central N has two double bonds and no lone pairs', 'terminal nitrogen': 'the end N has one double bond and two lone pairs' } },
  { f: 'H₃O⁺', name: 'the hydronium ion, H₃O⁺', atoms: [['oxygen', 6, 2, 3, -2]], how: { oxygen: 'three O–H bonds and one lone pair' } },
  { f: 'H₂O', name: 'water, H₂O', atoms: [['oxygen', 6, 4, 2, -2]], how: { oxygen: 'two O–H bonds and two lone pairs' } },
  { f: 'OH⁻', name: 'the hydroxide ion, OH⁻', atoms: [['oxygen', 6, 6, 1, -2]], how: { oxygen: 'one O–H bond and three lone pairs' } },
  { f: 'O₃', name: 'ozone, O₃', atoms: [['central oxygen', 6, 2, 3, 0]], how: { 'central oxygen': 'the central O has one double bond, one single bond and one lone pair' } },
  { f: 'BF₄⁻', name: 'the tetrafluoroborate ion, BF₄⁻', atoms: [['boron', 3, 0, 4, 3]], how: { boron: 'four B–F single bonds, no lone pairs' } },
  { f: 'BF₃', name: 'boron trifluoride, BF₃', atoms: [['boron', 3, 0, 3, 3]], how: { boron: 'three B–F single bonds and no lone pairs (B has only six electrons)' } },
  { f: 'BH₄⁻', name: 'the borohydride ion, BH₄⁻', atoms: [['boron', 3, 0, 4, 3]], how: { boron: 'four B–H single bonds, no lone pairs' } },
  { f: 'CH₃⁻', name: 'the methyl anion, CH₃⁻', atoms: [['carbon', 4, 2, 3, -4]], how: { carbon: 'three C–H bonds and one lone pair' } },
  { f: 'CO₃²⁻', name: 'the carbonate ion, CO₃²⁻', atoms: [['carbon', 4, 0, 4, 4]], how: { carbon: 'C has one double bond and two single bonds to O and no lone pairs' } },
  { f: 'H₂O₂', name: 'hydrogen peroxide, H₂O₂ (H–O–O–H)', atoms: [['oxygen', 6, 4, 2, -1]], how: { oxygen: 'each O has two single bonds and two lone pairs' } },
  { f: 'PO₄³⁻', name: 'the phosphate ion drawn with one P=O and three P–O⁻', drawn: true, atoms: [['phosphorus', 5, 0, 5, 5]], how: { phosphorus: 'P has one double bond and three single bonds (5 bond lines) and no lone pairs' } },
  { f: 'SO₄²⁻', name: 'the sulfate ion drawn with four S–O single bonds', drawn: true, atoms: [['sulfur', 6, 0, 4, 6]], how: { sulfur: 'S has four single bonds and no lone pairs' } },
  { f: 'ClO₄⁻', name: 'the perchlorate ion drawn with four Cl–O single bonds', drawn: true, atoms: [['chlorine', 7, 0, 4, 7]], how: { chlorine: 'Cl has four single bonds and no lone pairs' } },
];
const fcOf = ([, v, n, b]) => v - n - b;
const fcStr = (n) => (n > 0 ? `+${n}` : n === 0 ? '0' : `−${-n}`);
const elementOf = (atomName) => atomName.split(' ').pop();
const styleFormalCharge = {
  id: 'formal-charge', title: 'Formal charge', space: 24,
  ladder: [
    'You need the formula: formal charge = (valence electrons) − (nonbonding electrons) − (number of bonds).',
    'Draw the best Lewis structure first, or use the one you are shown.',
    'Count each lone pair as 2 nonbonding electrons; count each bond line (single, double or triple lines) once per line.',
    'The formal charges in a structure add up to the overall charge of the species.',
    'Formal charge is not the oxidation number: formal charge shares every bond equally; oxidation number gives all of a bond to the more electronegative atom.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['value', 'value', 'which']);
    if (mode === 'which') {
      const split = (el, sign) => {
        const has = (s) => s.atoms.some((a) => elementOf(a[0]) === el && Math.sign(fcOf(a)) === sign);
        const holds = FC_SPECIES.filter((s) => !s.drawn && s.atoms.some((a) => elementOf(a[0]) === el));
        return { yes: holds.filter(has), no: holds.filter((s) => !has(s)) };
      };
      const combos = ['carbon', 'nitrogen', 'oxygen', 'boron'].flatMap((e) => [-1, 1].map((sg) => [e, sg]))
        .filter(([e, sg]) => { const x = split(e, sg); return x.yes.length && x.no.length >= 3; });
      const [el, sign] = p ? [p.el, p.sign] : h.pick(combos);
      const word = sign < 0 ? 'negative' : 'positive';
      const { yes, no } = split(el, sign);
      const r = p?.right ? FC_SPECIES.find((s) => s.f === p.right) : h.pick(yes);
      const w = p?.wrong ? p.wrong.map((f) => FC_SPECIES.find((s) => s.f === f)) : pickN(h, no, 3);
      const all = [r, ...w];
      const noun = all.some((s) => /[⁺⁻]/.test(s.f)) ? 'species' : 'molecule';
      const line = (s) => `${s.f}: ${s.atoms.filter((a) => elementOf(a[0]) === el).map((a) => `${s.how[a[0]]}, so ${a[0]} is ${a[1]} − ${a[2]} − ${a[3]} = ${fcStr(fcOf(a))}`).join('; ')}`;
      return {
        stem: `Which ${noun} contains ${el} with a ${word} formal charge?`, right: r.f, wrong: w.map((s) => s.f),
        explanation: `Formal charge = valence − nonbonding electrons − bonds.\n${all.map(line).join('.\n')}.`,
      };
    }
    const s = p ? FC_SPECIES.find((x) => x.f === p.f) : h.pick(FC_SPECIES);
    const a = p ? s.atoms.find((x) => x[0] === p.atom) : h.pick(s.atoms);
    const [atom, v, n, b, ox] = a;
    const fc = fcOf(a);
    const wrong = [
      { value: fcStr(ox), error: 'oxidation-number', why: 'gave the oxidation number (treats every bond as ionic)' },
      { value: fcStr(-fc), error: 'inverted', why: 'subtracted the other way round' },
      { value: fcStr(v - n - 2 * b), error: 'both-bond-electrons', why: 'counted both electrons of every bond for this atom' },
      { value: fcStr(v - b), error: 'skipped-lone-pairs', why: 'left out the lone-pair electrons' },
      { value: '0', error: 'assumed-zero', why: 'assumed every formal charge is zero' },
      { value: fcStr(fc + 1), error: 'miscounted-bond', why: 'miscounted one bond' },
      { value: fcStr(fc - 1), error: 'miscounted-bond', why: 'miscounted one bond' },
    ].filter((x) => x.value !== fcStr(fc));
    return {
      stem: `What is the formal charge on the ${atom} atom in ${s.name}?`, right: fcStr(fc), wrong,
      explanation: `In the best structure ${s.how[atom]}. ${cap(elementOf(atom))} has ${v} valence electrons, so formal charge = ${v} − ${n} − ${b} = ${fcStr(fc)}.${ox !== undefined && ox !== fc ? `\n\n${fcStr(ox)} is the oxidation number, a different count: it gives every bond's electrons to the more electronegative atom.` : ''}`,
    };
  },
};

const styleLewis = {
  id: 'lewis', title: 'Lewis structures: valence electrons, lone pairs, best structure',
  ladder: [
    'You need to count valence electrons from the groups (add one per negative charge, subtract one per positive charge).',
    'Put the least electronegative atom in the center, connect the outer atoms with single bonds, and give the outer atoms full octets (H gets 2).',
    'Any electrons left over go on the central atom as lone pairs (elements in period 3 and below can exceed an octet).',
    'If the central atom is short of an octet, move lone pairs from outer atoms into double bonds.',
    'Among several structures, the best one has formal charges closest to zero, with any negative charge on the more electronegative atom.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['lone-pairs', 'lone-pairs', 'valence', 'n2h2']);
    if (mode === 'valence') {
      const m = h.pick(MOL.filter((x) => x.b >= 2));
      const w = [m.ve - 2, m.ve + 2, m.ve - 4, m.ve + 8, m.ve - 1].filter((x) => x > 0 && x !== m.ve);
      return {
        stem: `How many valence electrons are in ${m.f}?`, right: String(m.ve), wrong: pickN(h, w, 3).map(String),
        explanation: `Add the valence electrons of every atom${/[⁺⁻]/.test(m.f) ? ' and adjust for the charge (one extra electron per negative charge, one fewer per positive charge)' : ''}: ${m.ve}.`,
      };
    }
    if (mode === 'n2h2') {
      const cases = [
        ['N₂H₂', 'each nitrogen with one nonbonding electron pair.', ['a nitrogen-nitrogen triple bond.', 'a nitrogen-nitrogen single bond.', 'each nitrogen with two nonbonding electron pairs.'], 'N₂H₂ has 12 valence electrons: H–N=N–H with one lone pair on each N gives every N an octet.'],
        ['N₂H₄', 'a nitrogen-nitrogen single bond.', ['a nitrogen-nitrogen double bond.', 'a nitrogen-nitrogen triple bond.', 'each nitrogen with two nonbonding electron pairs.'], 'N₂H₄ has 14 valence electrons: each N bonds to two H and to the other N, with one lone pair each.'],
        ['C₂H₂', 'a carbon-carbon triple bond.', ['a carbon-carbon double bond.', 'a carbon-carbon single bond.', 'each carbon with one nonbonding electron pair.'], 'C₂H₂ has 10 valence electrons: H–C≡C–H gives each C an octet with no lone pairs.'],
        ['HCN', 'a carbon-nitrogen triple bond.', ['a carbon-nitrogen double bond.', 'a lone pair on the carbon atom.', 'two lone pairs on the nitrogen atom.'], 'HCN has 10 valence electrons: H–C≡N with one lone pair on N.'],
        ['H₂CO', 'a carbon-oxygen double bond.', ['a carbon-oxygen single bond.', 'a lone pair on the carbon atom.', 'a carbon-oxygen triple bond.'], 'H₂CO has 12 valence electrons: C=O with two lone pairs on O and two C–H bonds.'],
      ];
      const [f, right, wrong, ex] = h.pick(cases);
      return { stem: `The best Lewis structure of ${f} shows`, right, wrong, explanation: ex };
    }
    const m = p ? molOf(p.f) : h.pick(MOL.filter((x) => x.b >= 2));
    return {
      stem: `How many lone pairs are on the central atom of ${m.f}?`, right: String(m.lp), wrong: ['0', '1', '2', '3', '4'].filter((x) => x !== String(m.lp)),
      explanation: `${m.f}: ${m.ve} valence electrons. ${m.b} bonds to the outer atoms and full octets on them use ${m.ve - 2 * m.lp} electrons; the remaining ${2 * m.lp} sit on the central atom as ${m.lp} lone pair${m.lp === 1 ? '' : 's'}.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// Resonance, bond order, bond enthalpy, bond strength

const RES = [['the nitrate ion, NO₃⁻', 'N–O', '4/3', 1.333, ['N–O', 222], ['N=O', 590]], ['the carbonate ion, CO₃²⁻', 'C–O', '4/3', 1.333, ['C–O', 358], ['C=O', 799]], ['the nitrite ion, NO₂⁻', 'N–O', '1.5', 1.5, ['N–O', 222], ['N=O', 590]],
  ['ozone, O₃', 'O–O', '1.5', 1.5, ['O–O', 146], ['O=O', 495]], ['the acetate ion, CH₃COO⁻', 'C–O', '1.5', 1.5, ['C–O', 358], ['C=O', 799]], ['benzene, C₆H₆', 'C–C', '1.5', 1.5, ['C–C', 348], ['C=C', 614]], ['the formate ion, HCOO⁻', 'C–O', '1.5', 1.5, ['C–O', 358], ['C=O', 799]],
  ['the benzoate ion, C₆H₅COO⁻', 'C–O', '1.5', 1.5, ['C–O', 358], ['C=O', 799]], ['the propanoate ion, CH₃CH₂COO⁻', 'C–O', '1.5', 1.5, ['C–O', 358], ['C=O', 799]],
  ['the butanoate ion, CH₃CH₂CH₂COO⁻', 'C–O', '1.5', 1.5, ['C–O', 358], ['C=O', 799]], ['the oxalate ion, C₂O₄²⁻ (⁻OOC–COO⁻)', 'C–O', '1.5', 1.5, ['C–O', 358], ['C=O', 799]]];
const styleResonance = {
  id: 'resonance', title: 'Resonance: what it means, bond order and bond energy', space: 21,
  ladder: [
    'You need the meaning of resonance: the real structure is ONE average (hybrid) of the drawn structures; only electrons move between them, never atoms.',
    'Resonance structures keep every atom in place and the same total number of electrons.',
    'Bond order in a resonance hybrid = total bonds shared ÷ number of positions (for NO₃⁻: 4 bonds over 3 N–O positions = 4/3).',
    'A bond of order between 1 and 2 has a length and energy between those of the single and double bonds.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['meaning', 'order', 'order', 'energy']);
    const [sp, bond, ordTxt, ord, single, dbl] = h.pick(RES);
    if (mode === 'meaning') {
      return {
        stem: `The resonance structures for ${sp} indicate that the`, right: `${bond} bonds in ${sp.split(',')[0]} are all identical.`.replace('the the', 'the'),
        wrong: [`${sp.split(',')[0]} exists as several unique structures.`, `${sp.split(',')[0]} alternates rapidly between its resonance forms.`, `${bond} single bonds are longer than the double bonds in it.`],
        explanation: 'No single drawing is the real structure: the electrons are delocalized, so every equivalent bond is identical, with a bond order between single and double. The molecule does not flip between forms, and there are no separate single and double bonds to compare.',
      };
    }
    if (mode === 'order') {
      return {
        stem: `What is the bond order of the ${bond} bond in ${sp}?`, right: ordTxt, wrong: ['1', '2', 'switches between 1 and 2', ordTxt === '1.5' ? '4/3' : '1.5'],
        explanation: `${sp}: the double bond is shared over ${ord === 1.5 ? 'two' : 'three'} equivalent positions, so each bond has order ${ordTxt}. The bonds are all the same; they do not switch.`,
      };
    }
    const e = single[1] + (dbl[1] - single[1]) * (ord - 1);
    return {
      stem: `For ${sp}, predict the bond energy of one ${bond} bond.\nBond enthalpy / kJ·mol⁻¹: ${single[0]} ${single[1]} · ${dbl[0]} ${dbl[1]}`,
      right: `${Math.round(e)} kJ·mol⁻¹`, wrong: [`${single[1]} kJ·mol⁻¹`, `${dbl[1]} kJ·mol⁻¹`, `${single[1] + dbl[1]} kJ·mol⁻¹`],
      explanation: `The bond order is ${ordTxt}, between a single and a double bond, so its energy lies between ${single[1]} and ${dbl[1]}: about ${Math.round(e)} kJ·mol⁻¹.`,
    };
  },
};

const BE = { 'H–H': 436, 'C–H': 413, 'C–C': 348, 'C=C': 614, 'C≡C': 839, 'C–O': 358, 'C=O': 799, 'O–H': 463, 'O=O': 495, 'N–H': 391, 'N≡N': 941, 'F–F': 155, 'Cl–Cl': 242, 'H–Cl': 431, 'H–F': 567, 'C–F': 485, 'C–Cl': 328, 'Br–Br': 193, 'H–Br': 366,
  'O–O': 146, 'N–N': 163, 'C≡O': 1072, 'I–I': 151, 'H–I': 299, 'Cl–F': 253, 'C–Br': 276 };
const BRXN = [
  ['H₂ + Cl₂ → 2HCl', { 'H–H': 1, 'Cl–Cl': 1 }, { 'H–Cl': 2 }], ['H₂ + F₂ → 2HF', { 'H–H': 1, 'F–F': 1 }, { 'H–F': 2 }], ['N₂ + 3H₂ → 2NH₃', { 'N≡N': 1, 'H–H': 3 }, { 'N–H': 6 }],
  ['CH₄ + 2O₂ → CO₂ + 2H₂O', { 'C–H': 4, 'O=O': 2 }, { 'C=O': 2, 'O–H': 4 }], ['C₂H₄ + H₂ → C₂H₆ (H₂C=CH₂ + H–H → H₃C–CH₃)', { 'C=C': 1, 'H–H': 1 }, { 'C–C': 1, 'C–H': 2 }],
  ['C₂H₄ + Cl₂ → C₂H₄Cl₂ (H₂C=CH₂ + Cl–Cl → ClH₂C–CH₂Cl)', { 'C=C': 1, 'Cl–Cl': 1 }, { 'C–C': 1, 'C–Cl': 2 }], ['C₂F₄ + F₂ → C₂F₆ (F₂C=CF₂ + F–F → F₃C–CF₃)', { 'C=C': 1, 'F–F': 1 }, { 'C–C': 1, 'C–F': 2 }],
  ['2H₂ + O₂ → 2H₂O', { 'H–H': 2, 'O=O': 1 }, { 'O–H': 4 }], ['CH₄ + Cl₂ → CH₃Cl + HCl', { 'C–H': 1, 'Cl–Cl': 1 }, { 'C–Cl': 1, 'H–Cl': 1 }], ['H₂ + Br₂ → 2HBr', { 'H–H': 1, 'Br–Br': 1 }, { 'H–Br': 2 }],
  ['C₂H₂ + 2H₂ → C₂H₆ (HC≡CH + 2 H–H → H₃C–CH₃)', { 'C≡C': 1, 'H–H': 2 }, { 'C–C': 1, 'C–H': 4 }], ['C₂H₅OH + 3O₂ → 2CO₂ + 3H₂O (ethanol is H₃C–CH₂–O–H)', { 'C–H': 5, 'C–C': 1, 'C–O': 1, 'O–H': 1, 'O=O': 3 }, { 'C=O': 4, 'O–H': 6 }],
  ['C₂H₄ + 3O₂ → 2CO₂ + 2H₂O', { 'C=C': 1, 'C–H': 4, 'O=O': 3 }, { 'C=O': 4, 'O–H': 4 }],
  ['CH₄ + F₂ → CH₃F + HF', { 'C–H': 1, 'F–F': 1 }, { 'C–F': 1, 'H–F': 1 }], ['2H₂O₂ → 2H₂O + O₂ (H₂O₂ is H–O–O–H)', { 'O–H': 4, 'O–O': 2 }, { 'O–H': 4, 'O=O': 1 }],
  ['2CH₃OH + 3O₂ → 2CO₂ + 4H₂O (methanol is H₃C–O–H)', { 'C–H': 6, 'C–O': 2, 'O–H': 2, 'O=O': 3 }, { 'C=O': 4, 'O–H': 8 }], ['C₃H₈ + 5O₂ → 3CO₂ + 4H₂O (propane is H₃C–CH₂–CH₃)', { 'C–H': 8, 'C–C': 2, 'O=O': 5 }, { 'C=O': 6, 'O–H': 8 }],
  ['C₂H₄ + HCl → C₂H₅Cl (H₂C=CH₂ + H–Cl → H₃C–CH₂Cl)', { 'C=C': 1, 'H–Cl': 1 }, { 'C–C': 1, 'C–H': 1, 'C–Cl': 1 }], ['C₂H₄ + H₂O → C₂H₅OH (H₂C=CH₂ + H–O–H → H₃C–CH₂–O–H)', { 'C=C': 1, 'O–H': 1 }, { 'C–C': 1, 'C–H': 1, 'C–O': 1 }],
  ['C₂H₂ + H₂ → C₂H₄ (HC≡CH + H–H → H₂C=CH₂)', { 'C≡C': 1, 'H–H': 1 }, { 'C=C': 1, 'C–H': 2 }], ['CO + 2H₂ → CH₃OH (C≡O + 2 H–H → H₃C–O–H)', { 'C≡O': 1, 'H–H': 2 }, { 'C–H': 3, 'C–O': 1, 'O–H': 1 }],
  ['N₂H₄ + O₂ → N₂ + 2H₂O (hydrazine is H₂N–NH₂)', { 'N–N': 1, 'N–H': 4, 'O=O': 1 }, { 'N≡N': 1, 'O–H': 4 }], ['Cl₂ + F₂ → 2ClF', { 'Cl–Cl': 1, 'F–F': 1 }, { 'Cl–F': 2 }],
  ['H₂ + I₂ → 2HI', { 'H–H': 1, 'I–I': 1 }, { 'H–I': 2 }], ['2NH₃ → N₂ + 3H₂', { 'N–H': 6 }, { 'N≡N': 1, 'H–H': 3 }],
  ['C₂H₄ + Br₂ → C₂H₄Br₂ (H₂C=CH₂ + Br–Br → BrH₂C–CH₂Br)', { 'C=C': 1, 'Br–Br': 1 }, { 'C–C': 1, 'C–Br': 2 }], ['CH₄ + Br₂ → CH₃Br + HBr', { 'C–H': 1, 'Br–Br': 1 }, { 'C–Br': 1, 'H–Br': 1 }],
  ['2HCl → H₂ + Cl₂', { 'H–Cl': 2 }, { 'H–H': 1, 'Cl–Cl': 1 }], ['C₂H₆ + Cl₂ → C₂H₅Cl + HCl', { 'C–H': 1, 'Cl–Cl': 1 }, { 'C–Cl': 1, 'H–Cl': 1 }],
];
const sumB = (o) => Object.entries(o).reduce((s, [b, n]) => s + n * BE[b], 0);
const styleBondEnthalpy = {
  id: 'bond-enthalpy', title: 'ΔH from bond enthalpies', space: 13,
  ladder: [
    'You need ΔH ≈ Σ(bond enthalpies of bonds BROKEN) − Σ(bond enthalpies of bonds FORMED).',
    'Draw (or picture) every molecule so you can count each kind of bond; multiply by the coefficients.',
    'Breaking bonds costs energy (+); making bonds releases energy (−).',
    'Bonds that appear unchanged on both sides can be left out, as long as you leave them out of both sums.',
  ],
  gen(h, p) {
    const [eq, broken, formed] = p ? BRXN[p.i] : h.pick(BRXN);
    const dH = sumB(broken) - sumB(formed);
    const bonds = [...new Set([...Object.keys(broken), ...Object.keys(formed)])];
    const once = Object.keys(broken).reduce((s, b) => s + BE[b], 0) - Object.keys(formed).reduce((s, b) => s + BE[b], 0);
    const f = (v) => `${v < 0 ? '−' : ''}${Math.abs(Math.round(v))} kJ·mol⁻¹`;
    // The same equation run backwards: ΔH is given and one bond enthalpy is the unknown.
    if (!p && h.rng() < 0.3) {
      const net = (b) => (broken[b] ?? 0) - (formed[b] ?? 0);
      const cands = bonds.filter((b) => net(b) !== 0);
      const b = h.pick(cands);
      const n = net(b);
      const rest = dH - n * BE[b];
      const rest1 = bonds.filter((x) => x !== b && net(x)).reduce((s, x) => s + Math.sign(net(x)) * BE[x], 0);
      const be = (v) => `${Math.round(v)} kJ·mol⁻¹`;
      const right = be(BE[b]);
      const wrong = [
        { value: be((-dH - rest) / n), error: 'sign', why: 'used ΔH with the wrong sign' },
        { value: be(dH - rest), error: 'coefficient', why: `did not divide by the ${Math.abs(n)} ${b} bonds` },
        { value: be((dH - rest1) / n), error: 'coefficients', why: 'ignored how many of each other bond there are' },
        { value: be((dH + rest) / n), error: 'added', why: 'added the other bonds instead of subtracting them' },
      ].filter((w) => Number.parseInt(w.value, 10) > 0 && w.value !== right && apart(Number.parseInt(w.value, 10), BE[b], 0.04));
      const others = bonds.filter((x) => x !== b);
      if (new Set(wrong.map((w) => w.value)).size >= 3) return {
        stem: `${eq}  ΔH = ${f(dH)}\nUsing ΔH and the bond enthalpies given, estimate the ${b} bond enthalpy.\nBond enthalpy / kJ·mol⁻¹: ${others.map((x) => `${x} ${BE[x]}`).join(' · ')}`,
        right, wrong,
        explanation: `ΔH = Σ(bonds broken) − Σ(bonds formed). Net, ${Math.abs(n)} ${b} bond${Math.abs(n) === 1 ? ' is' : 's are'} ${n > 0 ? 'broken' : 'formed'}; every other bond contributes ${Object.entries(broken).filter(([x]) => x !== b).map(([x, k]) => `+${k}×${BE[x]}`).concat(Object.entries(formed).filter(([x]) => x !== b).map(([x, k]) => `−${k}×${BE[x]}`)).join(' ')} = ${rest} kJ.\nSo ${Math.round(dH)} = ${rest} ${n > 0 ? '+' : '−'} ${Math.abs(n)} × E(${b}), and E(${b}) = ${Math.round(BE[b])} kJ·mol⁻¹.`,
      };
    }
    return {
      stem: `Using the bond enthalpies, estimate ΔH for this reaction.\n${eq}\nBond enthalpy / kJ·mol⁻¹: ${bonds.map((b) => `${b} ${BE[b]}`).join(' · ')}`,
      right: f(dH), wrong: [f(-dH), f(once), f(-sumB(formed)), f(sumB(broken) + sumB(formed))].filter((x) => x !== f(dH)),
      explanation: `Broken: ${Object.entries(broken).map(([b, n]) => `${n} ${b} (${n * BE[b]})`).join(' + ')} = ${sumB(broken)} kJ.\nFormed: ${Object.entries(formed).map(([b, n]) => `${n} ${b} (${n * BE[b]})`).join(' + ')} = ${sumB(formed)} kJ.\nΔH = ${sumB(broken)} − ${sumB(formed)} = ${f(dH)}.\n\nFormed minus broken flips the sign; ignoring how many of each bond there are gives a different number.`,
    };
  },
};

// [bond, molecules [name, condensed structure, bond order]]
const STRENGTH = [
  ['C–C', 'carbon-carbon', [['C₂H₆', 'H₃C–CH₃', 1], ['C₂H₄', 'H₂C=CH₂', 2], ['C₂H₂', 'HC≡CH', 3], ['benzene, C₆H₆', 'C₆H₆ (ring of six C, each C–C bond order 1.5)', 1.5]]],
  ['N–N', 'nitrogen-nitrogen', [['N₂H₄', 'H₂N–NH₂', 1], ['N₂H₂', 'HN=NH', 2], ['N₂', 'N≡N', 3]]],
  ['O–O', 'oxygen-oxygen', [['H₂O₂', 'HO–OH', 1], ['O₂', 'O=O', 2], ['O₃', 'O₃ (each O–O bond order 1.5)', 1.5]]],
  ['C–O', 'carbon-oxygen', [['CH₃OH', 'H₃C–OH', 1], ['H₂CO', 'H₂C=O', 2], ['CO', 'C≡O', 3], ['the carbonate ion, CO₃²⁻', 'CO₃²⁻ (each C–O bond order 4/3)', 4 / 3]]],
  ['C–N', 'carbon-nitrogen', [['CH₃NH₂', 'H₃C–NH₂', 1], ['CH₂NH', 'H₂C=NH', 2], ['HCN', 'H–C≡N', 3]]],
  ['N–N', 'nitrogen-nitrogen', [['N₂', 'N≡N', 3], ['azomethane', 'H₃C–N=N–CH₃', 2], ['tetramethylhydrazine', '(H₃C)₂N–N(CH₃)₂', 1]]],
];
// A text-only structure for a figure panel (a condensed formula drawn as one label).
const textFig = (t) => ({ kind: 'mol', atoms: [{ t, x: 0, y: 0 }], bonds: [] });
const styleBondStrength = {
  id: 'bond-strength', title: 'Bond order, bond length and bond strength', space: 26,
  ladder: [
    'You need the link between bond order and bond properties.',
    'More shared electron pairs between the same two atoms pull them closer and hold them tighter.',
    'So: triple bond shortest and strongest, then double, then single (a resonance bond of order 1.5 falls between).',
    'Compare bonds between the SAME two elements.',
  ],
  gen(h) {
    const mode = h.pick(['compare', 'compare', 'which']);
    const ord = (x) => (x === 4 / 3 ? '4/3' : String(x));
    if (mode === 'compare') {
      const [X, Y, orders] = h.pick([['C', 'C', [1, 2, 3]], ['N', 'N', [1, 2, 3]], ['O', 'O', [1, 2]], ['C', 'O', [1, 2, 3]], ['C', 'N', [1, 2, 3]]]);
      const [o1, o2] = pickN(h, orders, 2);
      const sym = ['', '–', '=', '≡'];
      const an = (e) => (e === 'C' ? 'A' : 'An');
      const stronger = o1 > o2;
      const right = stronger ? 'shorter and stronger' : 'longer and weaker';
      return {
        stem: `${an(X)} ${X}${sym[o1]}${Y} bond is ____ than ${an(X).toLowerCase()} ${X}${sym[o2]}${Y} bond.`, right, wrong: ['longer and stronger', 'longer and weaker', 'shorter and stronger', 'shorter and weaker'].filter((x) => x !== right),
        explanation: `Bond order ${o1} vs ${o2}: ${stronger ? 'more' : 'fewer'} shared electron pairs between the same two atoms, so the ${X}${sym[o1]}${Y} bond is ${right}. Strength and shortness go together.`,
      };
    }
    const [, words, set] = h.pick(STRENGTH);
    const ask = h.pick(['strongest', 'shortest', 'weakest', 'longest']);
    const hi = ask === 'strongest' || ask === 'shortest';
    const best = set.reduce((a, b) => ((b[2] > a[2]) === hi ? b : a));
    const why = `${set.map((s) => `${s[0]} (${s[1]}): bond order ${ord(s[2])}`).join('; ')}. The ${hi ? 'highest' : 'lowest'} bond order gives the ${ask} bond.`;
    if (set.length === 3) {
      // PQ-15's frame: three structures labelled I-III, and "all are the same" as the fourth option.
      const order = shuffled(h, set);
      const labels = ['I', 'II', 'III'];
      return {
        stem: `Which molecule has the ${ask} ${words} bond?`,
        figure: { kind: 'panels', items: order.map((s, i) => ({ label: labels[i], fig: textFig(s[1]) })) },
        right: labels[order.indexOf(best)], wrong: [...labels.filter((_, i) => order[i] !== best), 'all are the same'],
        explanation: `${why} That is ${labels[order.indexOf(best)]}, ${best[1]}.`,
      };
    }
    return {
      stem: `Which molecule has the ${ask} ${words} bond?`, right: best[0], wrong: set.filter((s) => s !== best).map((s) => s[0]),
      explanation: `${why} That is ${best[0]}.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// VSEPR: geometry, bond angles, polarity

const GEO = ['linear', 'bent', 'trigonal planar', 'trigonal pyramidal', 'T-shaped', 'tetrahedral', 'seesaw', 'square planar', 'trigonal bipyramidal', 'square pyramidal', 'octahedral'];
const geoOf = (b, lp) => ({ '2,0': 'linear', '2,1': 'bent', '2,2': 'bent', '2,3': 'linear', '3,0': 'trigonal planar', '3,1': 'trigonal pyramidal', '3,2': 'T-shaped', '4,0': 'tetrahedral', '4,1': 'seesaw', '4,2': 'square planar', '5,0': 'trigonal bipyramidal', '5,1': 'square pyramidal', '6,0': 'octahedral' })[`${b},${lp}`];
const styleGeometry = {
  id: 'geometry', title: 'Molecular geometry (VSEPR)',
  ladder: [
    'You need VSEPR: count electron groups (bonded atoms + lone pairs) on the central atom; a double or triple bond counts as ONE group.',
    'The electron groups set the electron geometry (2 linear, 3 trigonal planar, 4 tetrahedral, 5 trigonal bipyramidal, 6 octahedral).',
    'The MOLECULAR shape names only where the atoms are: lone pairs are there but not part of the name.',
    'Common results: 4 groups with 1 lone pair = trigonal pyramidal; 4 with 2 = bent; 5 with 2 = T-shaped; 6 with 2 = square planar.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['species', 'species', 'description', 'atom']);
    if (mode === 'description') {
      const [b, lp] = p ? [p.b, p.lp] : h.pick([[3, 2], [3, 1], [2, 2], [4, 1], [4, 2], [5, 1], [2, 3], [3, 0], [2, 1]]);
      const right = geoOf(b, lp);
      return {
        stem: `A central atom has ${['zero', 'one', 'two', 'three'][lp]} lone pair${lp === 1 ? '' : 's'} and ${['', 'one', 'two', 'three', 'four', 'five'][b]} single bonds. What is the molecular geometry?`,
        right, wrong: pickN(h, ['T-shaped', 'tetrahedral', 'trigonal planar', 'trigonal pyramidal', 'bent', 'seesaw', 'linear', 'square planar'].filter((g) => g !== right), 3),
        explanation: `${b + lp} electron groups → ${{ 2: 'linear', 3: 'trigonal planar', 4: 'tetrahedral', 5: 'trigonal bipyramidal', 6: 'octahedral' }[b + lp]} electron geometry. With ${lp} lone pair${lp === 1 ? '' : 's'}, the atoms form a ${right} shape.`,
      };
    }
    if (mode === 'atom') {
      const cases = [['the N atom in glycine, H₂N–CH₂–COOH', 'trigonal pyramidal', 'N has three single bonds and one lone pair'], ['the carbon of the C=O group in acetic acid, CH₃COOH', 'trigonal planar', 'that C has one double and two single bonds, no lone pairs'], ['the CH₃ carbon in acetic acid', 'tetrahedral', 'that C has four single bonds'], ['the O atom of the O–H group in methanol, CH₃OH', 'bent', 'that O has two single bonds and two lone pairs'], ['each C atom in acetylene, HC≡CH', 'linear', 'each C has one single and one triple bond'], ['the N atom in HCN', 'linear', 'one atom bonded (triple bond) plus a lone pair: two electron groups'].map((x, i) => (i === 2 ? x : x))];
      const [where, right, why] = h.pick(cases.filter((c) => c[2]));
      return { stem: `What is the molecular geometry around ${where}?`, right, wrong: pickN(h, ['T-shaped', 'tetrahedral', 'trigonal planar', 'trigonal pyramidal', 'bent', 'linear'].filter((g) => g !== right), 3), explanation: `${cap(why)}, so the geometry is ${right}.` };
    }
    const m = p ? molOf(p.f) : h.pick(poly);
    return {
      stem: `What is the molecular geometry of ${m.f}?`, right: m.geo, wrong: pickN(h, GEO.filter((g) => g !== m.geo), 3),
      explanation: `${m.f}: ${m.ve} valence electrons; the central atom has ${m.b} bonded atoms and ${m.lp} lone pair${m.lp === 1 ? '' : 's'}, ${m.b + m.lp} electron groups. Shape: ${m.geo}.`,
    };
  },
};

const angLabel = (a) => (a === 180 ? '180°' : a === 120 ? '120°' : a === 109.5 ? '109.5°' : a === 90 ? '90°' : `less than ${a > 109.5 ? '120' : '109.5'}°`);
const styleAngles = {
  id: 'angles', title: 'Bond angles from VSEPR',
  ladder: [
    'You need the ideal angles: linear 180°, trigonal planar 120°, tetrahedral 109.5°, and 90°/120° (or 90°) in the larger geometries.',
    'Find the electron geometry from the number of electron groups on the central atom.',
    'Lone pairs push the bonded atoms closer together, so angles shrink a little below the ideal value (NH₃ about 107°, H₂O about 104.5°).',
    'Some shapes keep exact angles even with lone pairs, because the lone pairs cancel by symmetry (XeF₂ 180°, XeF₄ 90°).',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['which', 'which', 'which', 'xy']);
    if (mode === 'xy') {
      const cases = [['acetaldehyde, CH₃–CHO', 'the H–C–H angle at the CH₃ carbon', 'the H–C=O angle at the C=O carbon', 109.5, 120], ['acetic acid, CH₃COOH', 'an H–C–H angle at the CH₃ carbon', 'the O=C–O angle at the COOH carbon', 109.5, 120], ['propyne, CH₃–C≡CH', 'an H–C–H angle at the CH₃ carbon', 'the C–C≡C angle at the middle carbon', 109.5, 180], ['ethylene, H₂C=CH₂', 'the H–C–H angle', 'the H–C=C angle', 120, 120], ['acetonitrile, CH₃–C≡N', 'an H–C–H angle at the CH₃ carbon', 'the C–C≡N angle', 109.5, 180]];
      const [mol, xs, ys, X, Y] = h.pick(cases);
      const f = (x, y) => `X is ${x}° and Y is ${y}°`;
      const right = f(X, Y);
      return {
        stem: `According to VSEPR, what are the approximate values of these bond angles in ${mol}?\nX: ${xs}\nY: ${ys}`, right, wrong: [f(90, 180), f(90, 120), f(109.5, 180), f(109.5, 120), f(120, 109.5), f(180, 120)].filter((w) => w !== right).slice(0, 4),
        explanation: `X: four electron groups → tetrahedral, about 109.5°${X !== 109.5 ? ' (here three groups: 120°)' : ''}. Y: ${Y === 120 ? 'three electron groups (one double bond counts once) → trigonal planar, 120°' : 'two electron groups (the triple bond counts once) → linear, 180°'}.`,
      };
    }
    const kinds = [['less than 120°', (m) => m.ang < 120 && m.ang !== 90], ['a 120° bond angle', (m) => m.ang === 120], ['a 180° bond angle', (m) => m.ang === 180], ['a 109.5° bond angle', (m) => m.ang === 109.5]];
    const [label, test] = p ? kinds[0] : h.pick(kinds);
    for (let t = 0; t < 30; t++) {
      const yes = poly.filter(test), no = poly.filter((m) => !test(m) && m.ang !== 90);
      if (!yes.length) return null;
      const r = h.pick(yes);
      const w = pickN(h, no, 3);
      return {
        stem: label.startsWith('less') ? 'Which species contains a bond angle less than 120°?' : `Which molecule has ${label}?`, right: r.f, wrong: w.map((m) => m.f),
        explanation: `${r.f}: ${r.b + r.lp} electron groups, ${r.geo}, angle about ${r.ang}°.\n${w.map((m) => `${m.f}: ${m.geo}, about ${m.ang}°`).join('; ')}.`,
      };
    }
    return null;
  },
};

const polarWord = (m) => (m.polar ? 'polar' : 'nonpolar');
const stylePolarity = {
  id: 'polarity', title: 'Molecular polarity (polar bonds vs polar molecules)',
  ladder: [
    'You need bond polarity (different electronegativities) and molecular shape.',
    'Draw the Lewis structure and find the shape first.',
    'Add the bond dipoles as arrows: in a symmetric shape with identical outer atoms (linear, trigonal planar, tetrahedral, square planar...) they cancel.',
    'Lone pairs on the central atom (bent, trigonal pyramidal, seesaw, T-shaped) or different outer atoms usually make the molecule polar.',
  ],
  gen(h, p) {
    const mods = MOL.filter((m) => m.polar !== null && m.b >= 2);
    const mode = p?.mode ?? h.pick(['nonpolar-polar-bonds', 'which-polar', 'which-polar', 'blank', 'pair']);
    if (mode === 'nonpolar-polar-bonds') {
      const r = h.pick(mods.filter((m) => !m.polar && m.polarBonds));
      const w = [...pickN(h, mods.filter((m) => m.polar), 2), h.pick([{ f: 'O₂' }, { f: 'N₂' }, { f: 'Cl₂' }, { f: 'H₂' }])];
      return { stem: 'Which molecule is nonpolar but contains polar bonds?', right: r.f, wrong: w.map((m) => m.f), explanation: `${r.f}: polar bonds arranged ${r.geo}, so the dipoles cancel and the molecule is nonpolar.\n${w.slice(0, 2).map((m) => `${m.f} is polar (${m.geo})`).join('; ')}; ${w[2].f} has a nonpolar bond.` };
    }
    if (mode === 'which-polar') {
      const want = h.rng() < 0.7;
      const r = h.pick(mods.filter((m) => m.polar === want));
      const w = pickN(h, mods.filter((m) => m.polar !== want), 3);
      return { stem: `Which molecule is ${want ? 'polar' : 'nonpolar'}?`, right: r.f, wrong: w.map((m) => m.f), explanation: `${r.f} is ${r.geo}: ${want ? 'the bond dipoles do not cancel' : 'the bond dipoles cancel'}.\n${w.map((m) => `${m.f}: ${m.geo}, ${polarWord(m)}`).join('; ')}.` };
    }
    if (mode === 'blank') {
      const m = h.pick(mods);
      const right = `${m.polarBonds ? 'polar' : 'nonpolar'}, ${polarWord(m)}`;
      return { stem: `${m.f} has ______ bonds and overall the molecule is ______.`, right, wrong: ['polar, polar', 'polar, nonpolar', 'nonpolar, polar', 'nonpolar, nonpolar'].filter((x) => x !== right), explanation: `${m.f}: the bonds join atoms of ${m.polarBonds ? 'different' : 'similar'} electronegativity (${m.polarBonds ? 'polar' : 'nonpolar'}); the shape is ${m.geo}, so the molecule is ${polarWord(m)}.` };
    }
    const [a, b] = pickN(h, mods, 2);
    const row = (x, y) => `${x.f}: ${polarWord(x)}; ${y.f}: ${polarWord(y)}`;
    const opts = [[true, true], [true, false], [false, true], [false, false]].map(([pa, pb]) => `${a.f}: ${pa ? 'polar' : 'nonpolar'}; ${b.f}: ${pb ? 'polar' : 'nonpolar'}`);
    const right = row(a, b);
    return { stem: `What are the polarities of ${a.f} and ${b.f}?`, right, wrong: opts.filter((o) => o !== right), explanation: `${a.f} is ${a.geo} (${polarWord(a)}); ${b.f} is ${b.geo} (${polarWord(b)}).` };
  },
};

// ------------------------------------------------------------------------------------------------
// Hybridization, sigma and pi bonds, MO theory

const HYB = { 2: 'sp', 3: 'sp²', 4: 'sp³', 5: 'sp³d', 6: 'sp³d²' };
const LABELLED = [
  ['H₂N–CH₂–C≡N', 'the CH₂ carbon (C₁, four single bonds)', 'the nitrile carbon (C₂, one single and one triple bond)', 'sp³', 'sp'], ['H₂C=CH–CH₃', 'the CH₂= carbon (C₁, one double and two single bonds)', 'the CH₃ carbon (C₂, four single bonds)', 'sp²', 'sp³'],
  ['HC≡C–CH=CH₂', 'the C≡ carbon (C₁, one triple and one single bond)', 'the =CH₂ carbon (C₂, one double and two single bonds)', 'sp', 'sp²'], ['CH₃–CO–CH₃ (acetone)', 'a CH₃ carbon (C₁, four single bonds)', 'the C=O carbon (C₂, one double and two single bonds)', 'sp³', 'sp²'],
  ['CH₃–C≡C–H', 'the CH₃ carbon (C₁, four single bonds)', 'the middle carbon (C₂, one single and one triple bond)', 'sp³', 'sp'], ['O=C=O', 'the carbon (C₁, two double bonds)', 'an oxygen (O₂, one double bond and two lone pairs)', 'sp', 'sp²'],
];
const styleHybrid = {
  id: 'hybridization', title: 'Hybridization; what a pi bond is',
  ladder: [
    'You need valence bond theory: count electron groups on the atom (bonded atoms + lone pairs; any multiple bond counts once).',
    '2 groups → sp, 3 → sp², 4 → sp³, 5 → sp³d, 6 → sp³d².',
    'A double bond is one σ and one π bond; a triple bond is one σ and two π. Pi bonds use unhybridized p orbitals.',
    'A π bond is SIDE-BY-SIDE overlap of p orbitals (above and below the bond axis); a σ bond is head-on overlap along the axis.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['central', 'central', 'labelled', 'pi']);
    if (mode === 'pi') {
      return {
        stem: 'Which description illustrates a pi (π) bond?', right: 'two parallel p orbitals on neighboring atoms overlapping side by side, above and below the bond axis',
        wrong: ['two orbitals on neighboring carbon atoms overlapping head-on along the bond axis', 'a carbon hybrid orbital overlapping head-on with a hydrogen 1s orbital', 'two hydrogen 1s orbitals overlapping head-on'],
        explanation: 'A π bond forms from sideways overlap of unhybridized p orbitals, so its electron density is above and below the internuclear axis. Every head-on (end-to-end) overlap, including s with s or a hybrid with s, is a σ bond.',
      };
    }
    if (mode === 'labelled') {
      const [mol, c1, c2, h1, h2] = h.pick(LABELLED);
      const f = (a, b) => `C₁ ${a}; ${c2.includes('O₂') ? 'O₂' : 'C₂'} ${b}`;
      const right = f(h1, h2);
      return {
        stem: `What is the hybridization of the two labeled atoms in ${mol}?\nC₁: ${c1}\n${c2.includes('O₂') ? 'O₂' : 'C₂'}: ${c2}`,
        right, wrong: [f(h2, h1), f('sp²', h2 === 'sp²' ? 'sp' : 'sp²'), f('sp³', 'sp³'), f(h1, h1 === 'sp' ? 'sp³' : 'sp')].filter((w) => w !== right),
        explanation: `Count electron groups (a multiple bond counts once): ${c1.replace(/\(.*\)/, '')}→ ${h1}; ${c2.replace(/\(.*\)/, '')}→ ${h2}.`,
      };
    }
    const m = p ? molOf(p.f) : h.pick(poly.filter((x) => !x.f.includes('⁻') || h.rng() < 0.5));
    return {
      stem: `What is the hybridization on the central atom in ${m.f}?`, right: m.hyb, wrong: ['sp', 'sp²', 'sp³', 'sp³d', 'sp³d²'].filter((x) => x !== m.hyb).slice(0, 4),
      explanation: `${m.f}: ${m.b} bonded atoms + ${m.lp} lone pair${m.lp === 1 ? '' : 's'} = ${m.b + m.lp} electron groups → ${m.hyb}.`,
    };
  },
};

// [name, atoms, rings, double bonds, triple bonds]. Every molecule here has π bonds, like the guide's
// three items. σ = atoms − 1 + rings for any connected molecule (each bond, single or multiple,
// has exactly one σ), so σ is computed, not typed; π = doubles + 2 × triples.
const SP = [
  ['benzene, C₆H₆', 12, 1, 3, 0], ['benzoic acid, C₆H₅COOH', 15, 1, 4, 0], ['ethylene, H₂C=CH₂', 6, 0, 1, 0], ['acetylene, HC≡CH', 4, 0, 0, 1],
  ['carbon dioxide, O=C=O', 3, 0, 2, 0], ['hydrogen cyanide, H–C≡N', 3, 0, 0, 1], ['formaldehyde, H₂C=O', 4, 0, 1, 0], ['acetic acid, CH₃COOH', 8, 0, 1, 0],
  ['acrylonitrile, H₂C=CH–C≡N', 7, 0, 1, 1], ['acetone, CH₃COCH₃', 10, 0, 1, 0], ['nitrogen, N≡N', 2, 0, 0, 1], ['propyne, CH₃–C≡CH', 7, 0, 0, 1],
  ['1,3-butadiene, H₂C=CH–CH=CH₂', 10, 0, 2, 0], ['styrene, C₆H₅–CH=CH₂', 16, 1, 4, 0], ['toluene, C₆H₅–CH₃', 15, 1, 3, 0], ['acetaldehyde, CH₃CHO', 7, 0, 1, 0],
  ['urea, (NH₂)₂C=O', 8, 0, 1, 0], ['propene, H₂C=CH–CH₃', 9, 0, 1, 0], ['acrolein, H₂C=CH–CHO', 8, 0, 2, 0], ['ethyl acetate, CH₃COOCH₂CH₃', 14, 0, 1, 0],
  ['acetonitrile, CH₃–C≡N', 6, 0, 0, 1], ['cyanogen, N≡C–C≡N', 4, 0, 0, 2], ['acrylic acid, H₂C=CH–COOH', 9, 0, 2, 0], ['formic acid, HCOOH', 5, 0, 1, 0],
  ['oxalic acid, HOOC–COOH', 8, 0, 2, 0], ['phosgene, Cl₂C=O', 4, 0, 1, 0], ['glycine, H₂N–CH₂–COOH', 10, 0, 1, 0], ['benzaldehyde, C₆H₅CHO', 14, 1, 4, 0],
  ['phenol, C₆H₅OH', 13, 1, 3, 0], ['aniline, C₆H₅NH₂', 14, 1, 3, 0], ['2-butyne, CH₃–C≡C–CH₃', 10, 0, 0, 1], ['vinyl chloride, H₂C=CHCl', 6, 0, 1, 0],
  ['tetrafluoroethylene, F₂C=CF₂', 6, 0, 1, 0], ['carbon disulfide, S=C=S', 3, 0, 2, 0], ['carbon monoxide, C≡O', 2, 0, 0, 1],
].map(([name, atoms, rings, d, t]) => ({ name, s: atoms - 1 + rings, pi: d + 2 * t, m: d + t }));
const styleSigmaPi = {
  id: 'sigma-pi', title: 'Counting σ and π bonds', space: 18,
  ladder: [
    'You need: a single bond is 1 σ; a double bond is 1 σ + 1 π; a triple bond is 1 σ + 2 π.',
    'Draw the full structure, including every C–H bond (they are easy to forget).',
    'Count every bond line once for σ, then add the extra lines of double and triple bonds as π.',
    'A benzene ring drawn with three double bonds has six ring σ bonds plus three π bonds.',
  ],
  gen(h) {
    const { name, s, pi, m } = h.pick(SP);
    const f = (a, b) => `${a} σ and ${b} π`;
    const right = f(s, pi);
    // The guide's SQ-12 error modes: leaving out the σ part of each multiple bond (11 σ), counting a
    // double bond as two π bonds (8 π), and both at once; plus counting each π bond again as a σ.
    const wrong = [
      { value: f(s - m, pi), error: 'no-sigma-in-multiple', why: 'left out the σ bond inside each double or triple bond' },
      { value: f(s, 2 * pi), error: 'double-as-two-pi', why: 'counted each extra bond line twice as π' },
      { value: f(s - m, 2 * pi), error: 'both', why: 'left out the σ in multiple bonds and doubled the π count' },
      { value: f(s + pi, pi), error: 'pi-also-sigma', why: 'counted every π bond as a σ bond as well' },
      { value: f(pi, s), error: 'swapped', why: 'swapped the σ and π counts' },
      { value: f(s + pi, 0), error: 'all-sigma', why: 'counted every bond line as a σ bond' },
    ].filter((w) => !/^0 σ|^-/.test(w.value) && w.value !== right);
    return {
      stem: `How many σ and π bonds are in one molecule of ${name}?`, right, wrong,
      explanation: `Every bond, single or multiple, contains exactly one σ bond: ${name.split(',')[0]} has ${s} bonds in all (C–H bonds included), so ${s} σ. Each double bond adds 1 π and each triple bond adds 2 π: ${pi} π.\n\nLeaving out the σ part of the ${m} multiple bond${m === 1 ? '' : 's'} gives ${s - m} σ; counting a double bond as two π bonds doubles the π count.`,
    };
  },
};

// Period-2 homonuclear diatomics and ions: MO filling with s-p mixing for Li₂-N₂.
function mo(n, mixed) {
  const order = mixed ? [['σ2s', 2, 1], ['σ*2s', 2, -1], ['π2p', 4, 1], ['σ2p', 2, 1], ['π*2p', 4, -1], ['σ*2p', 2, -1]] : [['σ2s', 2, 1], ['σ*2s', 2, -1], ['σ2p', 2, 1], ['π2p', 4, 1], ['π*2p', 4, -1], ['σ*2p', 2, -1]];
  let left = n, b = 0, a = 0, unp = 0;
  for (const [, cap, sgn] of order) {
    const k = Math.min(cap, left); left -= k;
    if (sgn > 0) b += k; else a += k;
    if (cap === 4) unp += k <= 2 ? k : 4 - k; else unp += k === 1 ? 1 : 0;
  }
  return { bo: (b - a) / 2, unp };
}
const DIAT = [['H₂', 2, 0], ['H₂⁺', 1, 0], ['He₂', 4, 0], ['He₂⁺', 3, 0], ['He₂²⁺', 2, 0], ['Li₂', 6, 2], ['B₂', 10, 2], ['C₂', 12, 2], ['N₂', 14, 2], ['N₂⁻', 15, 2], ['N₂⁺', 13, 2], ['O₂', 16, 2], ['O₂⁺', 15, 2], ['O₂⁻', 17, 2], ['O₂²⁻', 18, 2], ['F₂', 18, 2], ['Ne₂', 20, 2]];
function diatomic([f, n, core]) {
  if (core === 0) { const b = Math.min(n, 2), a = Math.max(0, n - 2); return { bo: (b - a) / 2, unp: n % 2 }; }
  return mo(n - 4, ['Li₂', 'B₂', 'C₂', 'N₂', 'N₂⁻', 'N₂⁺'].includes(f));
}
const fmtBO = (x) => (Number.isInteger(x) ? String(x) : String(x));
const styleMO = {
  id: 'mo', title: 'Molecular orbital theory: bond order and magnetism',
  ladder: [
    'You need bond order = ½(bonding electrons − antibonding electrons), and the MO filling order for period-2 diatomics.',
    'Count the valence electrons (add one per negative charge, remove one per positive charge).',
    'Fill the MOs from the bottom, two per orbital, with Hund\'s rule for the paired π orbitals.',
    'Bond order 0 means no stable molecule; unpaired electrons make it paramagnetic, none makes it diamagnetic.',
    'For Li₂ through N₂ the π2p orbitals lie below σ2p; for O₂ and F₂ σ2p lies below π2p.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['bo', 'bo', 'both', 'pair']);
    if (mode === 'pair') {
      const [a, b] = pickN(h, DIAT.filter((d) => d[2] === 0 || h.rng() < 0.5), 2);
      const A = diatomic(a), B = diatomic(b);
      const nA = a[1] - (a[2] ? 4 : 0), nB = b[1] - (b[2] ? 4 : 0);
      const row = (x, y) => `${a[0]}: ${fmtBO(x)}; ${b[0]}: ${fmtBO(y)}`;
      const right = row(A.bo, B.bo);
      // SQ-13's error modes: the electron counts themselves, every electron treated as bonding, and no ½.
      const wrong = [
        { value: row(nA, nB), error: 'electron-count', why: 'gave the number of electrons, not the bond order' },
        { value: row(nA / 2, nB / 2), error: 'no-antibonding', why: 'counted every electron as bonding' },
        { value: row(A.bo * 2, B.bo * 2), error: 'no-half', why: 'left out the ½' },
        { value: row(B.bo, A.bo), error: 'swapped', why: 'swapped the two species' },
      ].filter((w) => w.value !== right);
      if (new Set(wrong.map((w) => w.value)).size < 3) return null;
      return { stem: `What are the bond orders of ${a[0]} and ${b[0]}?`, right, wrong, explanation: `Bond order = ½(bonding electrons − antibonding electrons). ${a[0]}: ${fmtBO(A.bo)}. ${b[0]}: ${fmtBO(B.bo)}.` };
    }
    const d = p ? DIAT.find((x) => x[0] === p.f) : h.pick(DIAT);
    const r = diatomic(d);
    if (mode === 'both') {
      const mag = r.unp ? 'paramagnetic' : 'diamagnetic';
      const f = (bo, m) => `have a bond order of ${fmtBO(bo)} and be ${m}.`;
      const right = f(r.bo, mag);
      const other = r.bo === 1 ? 2 : r.bo === 2 ? 1 : r.bo + 1;
      return { stem: `According to MO theory, ${d[0]} would`, right, wrong: [f(r.bo, r.unp ? 'diamagnetic' : 'paramagnetic'), f(other, mag), f(other, r.unp ? 'diamagnetic' : 'paramagnetic')], explanation: `${d[0]}: bond order ${fmtBO(r.bo)}, ${r.unp} unpaired electron${r.unp === 1 ? '' : 's'} → ${mag}.` };
    }
    const opts = ['0', '0.5', '1', '1.5', '2', '2.5', '3'].filter((x) => x !== fmtBO(r.bo));
    return { stem: `Using a molecular orbital diagram, what is the bond order for ${d[0]}?`, right: fmtBO(r.bo), wrong: pickN(h, opts.filter((x) => Math.abs(Number(x) - r.bo) <= 1.5), 3), explanation: `${d[0]} has ${d[1]} electrons in MOs${d[2] ? ` (count the valence electrons; the 1s electrons cancel)` : ''}. Bond order = ½(bonding − antibonding) = ${fmtBO(r.bo)}.` };
  },
};

// ------------------------------------------------------------------------------------------------
// The guide's own drawings, as figure data (views/ChemFigure.jsx). Lone pairs and bonds are drawn
// exactly as the guide draws them, including where it leaves lone pairs off.

const mol = (atoms, bonds, extra = {}) => ({ kind: 'mol', atoms, bonds, ...extra });
const hexAt = (cx, cy, r = 1.1) => [-90, -30, 30, 90, 150, 210].map((d) => [cx + r * Math.cos(d * Math.PI / 180), cy + r * Math.sin(d * Math.PI / 180)]);
// Benzene ring drawn with C labels and H on every vertex not in `sub`; `dbl` lists the ring bonds
// (by first vertex) drawn double.
function ringAtoms(dbl, sub = []) {
  const v = hexAt(0, 0);
  const atoms = v.map(([x, y]) => ({ t: 'C', x, y }));
  const bonds = v.map((_, i) => [i, (i + 1) % 6, dbl.includes(i) ? 2 : 1]);
  v.forEach(([x, y], i) => {
    if (sub.includes(i)) return;
    atoms.push({ t: 'H', x: x * 1.85, y: y * 1.85 });
    bonds.push([i, atoms.length - 1, 1]);
  });
  return { atoms, bonds };
}
const benzene = (dbl) => { const r = ringAtoms(dbl); return mol(r.atoms, r.bonds, { scale: 30 }); };

// SQ-5: O(top), N, O(bottom), X, Y, O(end). b = bond orders; lp = lone pairs per O, `mid` = the
// second N's drawn lone pairs.
const sq5 = (lab, b, [lpTop, lpBot, mid, lpEnd]) => mol([
  { t: 'O', x: 0, y: 0, lpn: lpTop }, { t: lab[0], x: 0.8, y: 1.1 }, { t: 'O', x: 0, y: 2.2, lpn: lpBot },
  { t: lab[1], x: 2.1, y: 1.1, lp: mid }, { t: lab[2], x: 3.4, y: 1.1 }, { t: 'O', x: 4.7, y: 1.1, lpn: lpEnd },
], [[0, 1, b[0]], [1, 2, b[1]], [1, 3, b[2]], [3, 4, b[3]], [4, 5, b[4]]], { scale: 32 });

const no = (n, o, order) => mol([{ t: 'N', x: 0, y: 0, ...n }, { t: 'O', x: 1.3, y: 0, ...o }], [[0, 1, order]]);
const pf3 = (pLp, dbl, rightLp) => mol([
  { t: 'P', x: 0, y: 0, lp: pLp }, { t: 'F', x: -1.4, y: 0, lpn: 3 }, { t: 'F', x: 1.4, y: 0, ...(rightLp ? { lp: rightLp } : { lpn: 3 }) }, { t: 'F', x: 0, y: 1.2, lpn: 3 },
], [[0, 1, 1], [0, 2, dbl ? 2 : 1], [0, 3, 1]]);

// PQ-14: the oxygen labelled A is the top one; `d` = which oxygen carries the double bond.
const nitrate = (d) => mol([
  { t: 'N', x: 0, y: 0 },
  { t: 'O', x: 0, y: -1.2, lpn: d === 0 ? 2 : 3 }, { t: 'O', x: -1.05, y: 0.65, lpn: d === 1 ? 2 : 3 }, { t: 'O', x: 1.05, y: 0.65, lpn: d === 2 ? 2 : 3 },
], [[0, 1, d === 0 ? 2 : 1], [0, 2, d === 1 ? 2 : 1], [0, 3, d === 2 ? 2 : 1]], { bracket: '−', scale: 34, notes: [{ x: -1.05, y: -1.85, t: 'A', bold: true }], arrows: [[-0.8, -1.85, -0.3, -1.45]] });

const FIG = {
  'SQ-5': sq5(['N', 'N', 'C'], [2, 1, 1, 2, 2], [2, 3, ['S'], 2]),
  'SQ-5-choices': [
    sq5(['N', 'N', 'C'], [2, 1, 2, 2, 2], [2, 3, [], 2]),
    sq5(['N', 'N', 'C'], [1, 2, 1, 3, 2], [3, 2, [], 2]),
    sq5(['C', 'N', 'N'], [2, 1, 1, 2, 2], [2, 3, [], 2]),
    sq5(['N', 'N', 'C'], [1, 1, 2, 2, 2], [3, 3, [], 2]),
  ],
  'SQ-6': mol([
    { t: 'F', x: 0, y: 0 }, { t: 'F', x: 1, y: 0 },
    { t: 'C', x: 3, y: 0 }, { t: 'C', x: 4, y: 0 }, { t: 'F', x: 2.45, y: -0.9 }, { t: 'F', x: 2.45, y: 0.9 }, { t: 'F', x: 4.55, y: -0.9 }, { t: 'F', x: 4.55, y: 0.9 },
    { t: 'F', x: 7.2, y: 0 }, { t: 'C', x: 8.2, y: 0 }, { t: 'C', x: 9.2, y: 0 }, { t: 'F', x: 10.2, y: 0 }, { t: 'F', x: 8.2, y: -1 }, { t: 'F', x: 8.2, y: 1 }, { t: 'F', x: 9.2, y: -1 }, { t: 'F', x: 9.2, y: 1 },
  ], [[0, 1], [2, 3, 2], [2, 4], [2, 5], [3, 6], [3, 7], [8, 9], [9, 10], [10, 11], [9, 12], [9, 13], [10, 14], [10, 15]],
  { scale: 30, notes: [{ x: 1.75, y: 0, t: '+', size: 16 }], arrows: [[5.3, 0, 6.6, 0]] }),
  'PQ-5': mol([
    { t: 'P', x: 0, y: 0 }, { t: 'O', x: 0, y: -1.2 }, { t: 'O', x: -1.4, y: 0, q: '−' }, { t: 'O', x: 1.4, y: 0, q: '−' }, { t: 'O', x: 0, y: 1.2, q: '−' },
  ], [[0, 1, 2], [0, 2], [0, 3], [0, 4]]),
  'PQ-8-choices': [
    no({ lp: ['W'] }, { lp: ['E'] }, 3),
    no({ lp: ['W'], dot: ['N'] }, { dot: ['E'] }, 3),
    no({ lp: ['W'], dot: ['N'] }, { lp: ['N', 'E'] }, 2),
    no({ dot: ['W'], lp: ['N'] }, { dot: ['N'], lp: ['E'] }, 2),
  ],
  'PQ-10-choices': [pf3([], false), pf3(['N'], false), pf3([], true, ['N', 'S']), pf3(['N'], true)],
  'PQ-11': { kind: 'panels', sep: '↔', items: [{ label: 'I', fig: benzene([5, 1, 3]) }, { label: 'II', fig: benzene([0, 2, 4]) }] },
  'PQ-12': mol([
    { t: 'C', x: 0, y: 0 }, { t: 'H', x: -0.9, y: -0.5 }, { t: 'H', x: -0.9, y: 0.5 }, { t: 'H', x: 0, y: 1.05 },
    { t: 'C', x: 0.9, y: -0.5 }, { t: 'O', x: 0.9, y: -1.6 }, { t: 'O', x: 1.8, y: 0 },
  ], [[0, 1], [0, 2], [0, 3], [0, 4], [4, 5, 2], [4, 6]], { bracket: '−' }),
  'PQ-13': mol([
    { t: 'H', x: 0, y: 0 }, { t: 'C', x: 1, y: 0 }, { t: 'C', x: 2, y: 0 }, { t: 'O', x: 3, y: 0, lp: ['N', 'S'] }, { t: 'H', x: 4, y: 0 },
    { t: 'H', x: 1, y: -1 }, { t: 'H', x: 1, y: 1 }, { t: 'H', x: 2, y: -1 }, { t: 'H', x: 2, y: 1 },
  ], [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5], [1, 6], [2, 7], [2, 8]], { scale: 32 }),
  'PQ-14': { kind: 'panels', sep: '↔', items: [{ fig: nitrate(0) }, { fig: nitrate(1) }, { fig: nitrate(2) }] },
  'PQ-15': { kind: 'panels', items: [
    { label: 'I', fig: mol([{ t: 'N', x: 0, y: 0, lp: ['W'] }, { t: 'N', x: 1.3, y: 0, lp: ['E'] }], [[0, 1, 3]]) },
    { label: 'II', fig: mol([{ t: 'H₃C', x: -0.4, y: 1 }, { t: 'N', x: 0.5, y: 0, lpn: 1 }, { t: 'N', x: 1.8, y: 0, lpn: 1 }, { t: 'CH₃', x: 2.7, y: 1 }], [[0, 1], [1, 2, 2], [2, 3]]) },
    { label: 'III', fig: mol([{ t: 'H₃C', x: 0, y: 0 }, { t: 'N', x: 1.4, y: 0, lp: ['N'] }, { t: 'N', x: 2.8, y: 0, lp: ['N'] }, { t: 'CH₃', x: 4.2, y: 0 }, { t: 'CH₃', x: 1.4, y: 1.1 }, { t: 'CH₃', x: 2.8, y: 1.1 }], [[0, 1], [1, 2], [2, 3], [1, 4], [2, 5]]) },
  ] },
  // Ethinyl estradiol as the guide draws it (condensed labels, rings A-D), with its four arrows.
  'PQ-16': mol([
    { t: 'HO', x: 1.08, y: 9.08 }, { t: 'C', x: 2.83, y: 8.17 }, { t: 'CH', x: 4.5, y: 9.08 }, { t: 'C', x: 6.17, y: 8.17 }, { t: 'C', x: 6.17, y: 6.25 }, { t: 'CH', x: 4.5, y: 5.33 }, { t: 'CH', x: 2.83, y: 6.25 },
    { t: 'CH₂', x: 7.83, y: 9.08 }, { t: 'CH₂', x: 9.42, y: 8.17 }, { t: 'CH', x: 9.42, y: 6.25 }, { t: 'CH', x: 7.83, y: 5.33 },
    { t: 'CH₂', x: 7.83, y: 3.5 }, { t: 'CH₂', x: 9.42, y: 2.58 }, { t: 'C', x: 10.92, y: 3.42 }, { t: 'CH₃', x: 11.17, y: 1.58 },
    { t: 'CH', x: 10.92, y: 5.33 }, { t: 'CH₂', x: 12.67, y: 5.92 }, { t: 'CH₂', x: 13.75, y: 4.42 }, { t: 'C', x: 12.67, y: 2.83 }, { t: 'OH', x: 12.92, y: 1.0 },
    { t: 'C', x: 14.58, y: 2.83 }, { t: 'CH', x: 16.67, y: 2.83 },
  ], [
    [0, 1], [1, 2, 2], [2, 3], [3, 4, 2], [4, 5], [5, 6, 2], [6, 1], [3, 7], [7, 8], [8, 9], [9, 10], [10, 4],
    [10, 11], [11, 12], [12, 13], [13, 14], [13, 15], [15, 9], [15, 16], [16, 17], [17, 18], [18, 13], [18, 19], [18, 20], [20, 21, 3],
  ], {
    scale: 24,
    notes: [{ x: 2.0, y: 11.0, t: '(A)', bold: true }, { x: 5.6, y: 3.4, t: '(B)', bold: true }, { x: 8.2, y: 0.6, t: '(C)', bold: true }, { x: 15.7, y: 5.8, t: '(D)', bold: true }],
    arrows: [[2.25, 10.5, 3.2, 8.95], [5.85, 3.85, 6.8, 5.55], [8.4, 1.0, 10.5, 2.25], [15.6, 5.3, 15.6, 3.4]],
  }),
  'PQ-17': mol([
    { t: 'H', x: 0, y: 1 }, { t: 'N', x: 1, y: 1 }, { t: 'C', x: 2, y: 1 }, { t: 'C', x: 3, y: 1 }, { t: 'O', x: 4, y: 1 }, { t: 'H', x: 5, y: 1 },
    { t: 'H', x: 1, y: 0 }, { t: 'H', x: 2, y: 0 }, { t: 'H', x: 2, y: 2 }, { t: 'O', x: 3, y: 0 },
  ], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [1, 6], [2, 7], [2, 8], [3, 9, 2]], { scale: 32 }),
  'PQ-19': mol([
    { t: 'H', x: 0, y: 1 }, { t: 'C', x: 1, y: 1 }, { t: 'C', x: 2, y: 1 }, { t: 'H', x: 3, y: 1 }, { t: 'H', x: 1, y: 0 }, { t: 'H', x: 1, y: 2 }, { t: 'O', x: 2, y: 0 },
  ], [[0, 1], [1, 2], [2, 3], [1, 4], [1, 5], [2, 6, 2]], { notes: [{ x: 0.45, y: 1.6, t: 'X', bold: true }, { x: 2.5, y: 1.6, t: 'Y', bold: true }] }),
  'PQ-24-choices': ['hybrid-hybrid', 'hybrid-s', 's-s', 'p-p'].map((mode) => ({ kind: 'overlap', mode })),
  'PQ-25': mol([
    { t: 'N', x: 0, y: 0, lp: ['NW'] }, { t: 'C', x: 0.85, y: -0.5 }, { t: 'C', x: 1.7, y: 0 }, { t: 'N', x: 1.7, y: 1, lp: ['S'] }, { t: 'C', x: 0.85, y: 1.5 }, { t: 'C', x: 0, y: 1 },
    { t: 'H', x: 0.45, y: -1.35 }, { t: 'H', x: 1.25, y: -1.35 }, { t: 'H', x: 2.1, y: -0.8 }, { t: 'H', x: 2.6, y: -0.2 }, { t: 'H', x: 2.6, y: 1.4 }, { t: 'H', x: 0.45, y: 2.35 }, { t: 'H', x: 1.25, y: 2.35 }, { t: 'H', x: -0.8, y: 1.45 },
  ], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0, 2], [1, 6], [1, 7], [2, 8], [2, 9], [3, 10], [4, 11], [4, 12], [5, 13]], {
    scale: 34, notes: [{ x: -1.7, y: 0, t: 'A', bold: true }, { x: 3.5, y: 0.7, t: 'B', bold: true }], arrows: [[-1.45, 0, -0.4, 0], [3.25, 0.75, 2.1, 1.0]],
  }),
  'PQ-26': mol([{ t: 'Cl', x: 0, y: 0, lpn: 3 }, { t: 'Ge', x: 1.5, y: 0, lp: ['N'] }, { t: 'Cl', x: 3, y: 0, lp: ['N', 'S'] }], [[0, 1], [1, 2, 2]]),
  'PQ-27': benzene([5, 1, 3]),
  'PQ-28': (() => {
    const r = ringAtoms([5, 1, 3], [0, 1, 2]);
    const a = r.atoms, b = r.bonds, add = (t, x, y, from, order = 1) => { a.push({ t, x, y }); b.push([from, a.length - 1, order]); return a.length - 1; };
    const ca = add('C', 0, -2.2, 0), cb = add('C', -0.95, -2.75, ca, 2);
    add('H', 0.95, -2.75, ca); add('H', -0.95, -3.85, cb); add('H', -1.9, -2.2, cb);
    const c1 = add('C', 1.9, -1.1, 1), c2 = add('C', 2.85, -1.65, c1, 3);
    add('H', 3.8, -2.2, c2); add('CH₃', 1.95, 1.1, 2);
    return mol(a, b, { scale: 30 });
  })(),
  'SQ-9-choices': [
    mol([{ t: 'B', x: 0, y: 0 }, { t: 'F', x: 0, y: -1.2, lpn: 3 }, { t: 'F', x: -1.05, y: 0.6, lpn: 3 }, { t: 'F', x: 1.05, y: 0.6, lpn: 3 }], [[0, 1], [0, 2], [0, 3]]),
    { ...nitrate(0), notes: [], arrows: [] },
    mol([{ t: 'I', x: 0, y: 0, lpn: 3 }, { t: 'I', x: 1.3, y: 0, lp: ['NW', 'NE', 'S'] }, { t: 'I', x: 2.6, y: 0, lpn: 3 }], [[0, 1], [1, 2]], { bracket: '−' }),
    mol([{ t: 'S', x: 0, y: 0, lp: ['NW', 'NE'] }, { t: 'H', x: -0.9, y: 0.7 }, { t: 'H', x: 0.9, y: 0.7 }], [[0, 1], [0, 2]]),
  ],
  'SQ-11': mol([
    { t: 'H', x: 0, y: 1 }, { t: 'N', x: 1.1, y: 1, lp: ['N'] }, { t: 'C₁', x: 2.2, y: 1 }, { t: 'C₂', x: 3.3, y: 1 }, { t: 'N', x: 4.4, y: 1, lp: ['E'] },
    { t: 'H', x: 1.1, y: 2 }, { t: 'H', x: 2.2, y: 0 }, { t: 'H', x: 2.2, y: 2 },
  ], [[0, 1], [1, 2], [2, 3], [3, 4, 3], [1, 5], [2, 6], [2, 7]], { scale: 32 }),
  'SQ-12': (() => {
    const r = ringAtoms([0, 2, 4], [1]);
    const a = r.atoms, b = r.bonds, add = (t, x, y, from, order = 1, more = {}) => { a.push({ t, x, y, ...more }); b.push([from, a.length - 1, order]); return a.length - 1; };
    const c = add('C', 1.9, -1.1, 1);
    add('O', 1.9, -2.2, c, 2, { lp: ['W', 'E'] });
    const o = add('O', 2.85, -0.55, c, 1, { lp: ['SW', 'SE'] });
    add('H', 3.8, -1.1, o);
    return mol(a, b, { scale: 30 });
  })(),
  'SQ-13': { kind: 'mo', H: 150, cols: [
    { label: 'He₂²⁺', levels: [{ t: 'σ*1s', y: 40, n: 1, e: 0 }, { t: 'σ1s', y: 100, n: 1, e: 2 }] },
    { label: 'He₂', levels: [{ t: 'σ*1s', y: 40, n: 1, e: 2 }, { t: 'σ1s', y: 100, n: 1, e: 2 }] },
  ] },
  'PQ-29': { kind: 'mo', H: 250, ao: [{ t: '2p', y: 62, n: 3 }, { t: '2s', y: 150, n: 1 }, { t: '1s', y: 215, n: 1 }],
    levels: [{ y: 22, n: 1 }, { y: 44, n: 2 }, { y: 80, n: 2 }, { y: 100, n: 1 }, { y: 130, n: 1 }, { y: 170, n: 1 }, { y: 198, n: 1 }, { y: 234, n: 1 }],
    links: [[62, 22], [62, 100], [150, 130], [150, 170], [215, 198], [215, 234]] },
  'PQ-30': { kind: 'mo', H: 290, ao: [{ t: '2p', y: 118, n: 3 }, { t: '2s', y: 232, n: 1 }],
    levels: [{ t: 'σ*2p', y: 22, n: 1 }, { t: 'π*2p', y: 62, n: 2 }, { t: 'σ2p', y: 150, n: 1 }, { t: 'π2p', y: 178, n: 2 }, { t: 'σ*2s', y: 208, n: 1 }, { t: 'σ2s', y: 268, n: 1 }],
    links: [[118, 22], [118, 178], [232, 208], [232, 268]] },
};

// The t7-resonance topic's own frame: what a resonance structure means, the bond order, and how a resonance
// bond compares with a single bond (its real items ask those). Bond energy belongs to t7-bond-enthalpy.
const styleResonanceFrame = {
  ...styleResonance,
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['meaning', 'order', 'length']);
    if (mode !== 'length') return styleResonance.gen(h, { mode });
    const [sp, bond, ordTxt] = h.pick(RES);
    return {
      stem: `Compared with a pure single ${bond} bond, each ${bond} bond in ${sp} is ____.`,
      right: 'shorter and stronger',
      wrong: ['longer and weaker', 'the same length as a single bond', 'the same length as a double bond'],
      explanation: `${sp} has a bond order of ${ordTxt}, between a single and a double bond. A bond of higher order is shorter and stronger than a single bond, but it is not as short or strong as a double bond.`,
    };
  },
};

export const TOPICS_T7 = [
  {
    id: 't7-lattice', acs: 7, sq: 'SQ-1', title: 'Lattice energy', sections: ['7-3'],
    styles: [styleLattice],
    items: [
      { ref: 'SQ-1', stem: 'What is the order of ScN, MgO, CaCl₂, and NaBr in order of increasing magnitude of lattice energy?', choices: ['CaCl₂ < NaBr < ScN < MgO', 'CaCl₂ < NaBr < MgO < ScN', 'NaBr < CaCl₂ < MgO < ScN', 'NaBr < CaCl₂ < ScN < MgO'], answer: 'C', style: 'lattice', explanation: 'Charge products: ScN (3+, 3−) > MgO (2+, 2−) > CaCl₂ (2+, 1−) > NaBr (1+, 1−). So NaBr < CaCl₂ < MgO < ScN. Ordering by molar mass, or putting CaCl₂ lowest, is not the criterion.' },
      { ref: 'PQ-1', stem: 'Arrange CsBr, NaCl, and RbBr in increasing magnitude of lattice energy.', choices: ['CsBr < NaCl < RbBr', 'CsBr < RbBr < NaCl', 'NaCl < RbBr < CsBr', 'RbBr < CsBr < NaCl'], answer: 'B', style: 'lattice', explanation: 'All are 1+/1−, so size decides: larger ions give smaller lattice energy. Cs⁺ > Rb⁺ > Na⁺ and Br⁻ > Cl⁻, so CsBr < RbBr < NaCl.' },
      { ref: 'PQ-2', stem: 'Which ionic compound has the largest magnitude lattice energy?', choices: ['CaO', 'KBr', 'MgO', 'NaF'], answer: 'C', style: 'lattice', explanation: 'CaO and MgO have 2+/2− ions (larger than KBr and NaF). Mg²⁺ is smaller than Ca²⁺, so MgO has the largest lattice energy.' },
    ],
  },
  {
    id: 't7-bond-type', acs: 7, sq: 'SQ-2', title: 'Bond types (ionic, polar, nonpolar) and ionic bonding', sections: ['7-2', '7-4'],
    styles: [styleBondType],
    items: [
      { ref: 'SQ-2', stem: 'The electronegativity of C is 2.5 and that of F is 4.0. What is the best description of a chemical bond between these two elements?', choices: ['ionic bond', 'metallic bond', 'nonpolar covalent bond', 'polar covalent bond'], answer: 'D', style: 'bond-type', explanation: 'ΔEN = 4.0 − 2.5 = 1.5: too small for ionic (about 2 or more) and too large for nonpolar covalent (under 0.4), so polar covalent. Metallic bonding is between metals.' },
      { ref: 'PQ-3', stem: 'How many covalent bonds are represented in the formula NH₄Cl?', choices: ['5', '4', '1', '0'], answer: 'B', style: 'bond-type', explanation: 'NH₄⁺ contains four N–H covalent bonds; the NH₄⁺ to Cl⁻ attraction is ionic. So 4.' },
      { ref: 'PQ-4', stem: 'Which statement best describes ionic bonding in lithium fluoride?', choices: ['The positive and negative charges of the ions cancel out.', 'A lithium atom shares one electron with a fluorine atom.', 'An electron is transferred from a lithium atom to a fluorine atom.', 'An electrostatic attraction exists between lithium ions and fluoride ions.'], answer: 'D', style: 'bond-type', explanation: 'The ionic bond IS the electrostatic attraction between Li⁺ and F⁻. Electron transfer is how the ions form; sharing is covalent; charges cancelling describes the formula.' },
    ],
  },
  {
    id: 't7-formal-charge', acs: 7, sq: 'SQ-3', title: 'Formal charge', sections: ['7-5'],
    styles: [styleFormalCharge],
    items: [
      { ref: 'SQ-3', stem: 'What is the formal charge on the nitrogen atom in nitric acid, HNO₃?', choices: ['−1', '0', '+1', '+5'], answer: 'C', style: 'formal-charge', p: { mode: 'value', f: 'HNO₃', atom: 'nitrogen' } },
      { ref: 'PQ-5', stem: 'What is the formal charge on the phosphorus atom in the phosphate ion as shown?', figure: FIG['PQ-5'], choices: ['−3', '−1', '0', '+5'], answer: 'C', style: 'formal-charge', explanation: 'As drawn, P has no lone pairs and five bonds (the double bond counts 2, each of the three single bonds counts 1). Formal charge = valence electrons − nonbonding electrons − bonds = 5 − 0 − 5 = 0.\n\nThe ion\'s 3− charge sits on the three single-bonded oxygens (6 − 6 − 1 = −1 each), so −3 is the charge of the whole ion, not of P. +5 is phosphorus\'s oxidation number, a different count.' },
      { ref: 'PQ-6', stem: 'Which molecule contains carbon with a negative formal charge?', choices: ['CO', 'CO₂', 'H₂CO', 'CH₄'], answer: 'A', style: 'formal-charge', p: { mode: 'which', el: 'carbon', sign: -1, right: 'CO', wrong: ['CO₂', 'H₂CO', 'CH₄'] } },
    ],
  },
  {
    id: 't7-lewis', acs: 7, sq: 'SQ-4', title: 'Lewis structures: electrons, lone pairs, best structure', sections: ['7-5'],
    styles: [styleLewis],
    items: [
      { ref: 'SQ-4', stem: 'How many lone pairs are on the central atom of ClF₃?', choices: ['0', '1', '2', '3'], answer: 'C', style: 'lewis', p: { mode: 'lone-pairs', f: 'ClF₃' } },
      { ref: 'PQ-7', stem: 'How many valence electrons are in the carbonate ion, CO₃²⁻?', choices: ['20', '22', '24', '32'], answer: 'C', style: 'lewis', explanation: 'C 4 + 3 O × 6 = 22, plus 2 for the 2− charge = 24.' },
      { ref: 'PQ-8', stem: 'Which is the best Lewis structure for nitrogen monoxide?', choices: ['N≡O triple bond with a lone pair on each atom (10 electrons)', 'N≡O triple bond with a lone pair and an unpaired electron on N and an unpaired electron on O (10 electrons)', 'N=O double bond with a lone pair and an unpaired electron on N and two lone pairs on O (11 electrons)', 'N=O double bond with a lone pair and an unpaired electron on each atom (10 electrons)'], choiceFigures: FIG['PQ-8-choices'], answer: 'C', style: 'lewis', explanation: 'NO has 5 + 6 = 11 valence electrons. That is an odd number, so the best structure shows exactly 11 electrons with one of them unpaired.\n\nOnly (C) shows 11: the N=O double bond (4), a lone pair and one unpaired electron on N (3), and two lone pairs on O (4). O has an octet and both formal charges are 0. (A), (B) and (D) each show only 10 electrons.' },
      { ref: 'PQ-9', stem: 'The best Lewis structure of N₂H₂ shows', choices: ['a nitrogen-nitrogen triple bond.', 'a nitrogen-nitrogen single bond.', 'each nitrogen with one nonbonding electron pair.', 'each nitrogen with two nonbonding electron pairs.'], answer: 'C', style: 'lewis', explanation: 'N₂H₂ has 12 valence electrons: H–N=N–H with one lone pair on each N completes every octet.' },
      { ref: 'PQ-10', stem: 'What is the correct Lewis structure for PF₃?', choices: ['three P–F single bonds, no lone pair on P', 'three P–F single bonds, one lone pair on P', 'one P=F double bond, no lone pair on P', 'one P=F double bond, one lone pair on P'], choiceFigures: FIG['PQ-10-choices'], answer: 'B', style: 'lewis', explanation: 'PF₃ has 5 + 3 × 7 = 26 valence electrons. Three P–F bonds use 6 and three lone pairs on each F use 18, leaving 2 for one lone pair on P. Every atom has an octet and every formal charge is 0.\n\n(A) and (C) show only 24 electrons, and (D) shows 28. A P=F double bond would also give that F a +1 formal charge.' },
    ],
  },
  {
    id: 't7-resonance', acs: 7, sq: 'SQ-5', title: 'Resonance and bond order', sections: ['7-6'],
    styles: [styleResonanceFrame],
    items: [
      { ref: 'SQ-5', stem: 'What is a resonance structure for the molecule shown?', figure: FIG['SQ-5'], choices: ['N=N double bond, with the first N keeping its N=O double bond', 'the N=O double bond moved to the other O, with an N–N single bond and an N≡C triple bond', 'C and N swapped: O=C(–O)–N=N=O', 'both N–O bonds single, with N=N=C=O'], choiceFigures: FIG['SQ-5-choices'], answer: 'D', style: 'resonance', explanation: 'Resonance structures keep every atom in the same place and move only electrons, and every atom must still have a reasonable octet. (D) moves the N=O π electrons into the N–N bond: both oxygens are now single-bonded with three lone pairs, and the chain is N=N=C=O. Every atom keeps an octet.\n\n(A) gives the first nitrogen five bonds, and (B) gives carbon five bonds (N≡C plus C=O); second-period atoms cannot expand their octets. (C) swaps a carbon and a nitrogen, which is a different molecule, not a resonance structure.' },
      { ref: 'PQ-11', stem: 'The resonance structures for benzene indicate that the', figure: FIG['PQ-11'], choices: ['bonds between carbons in benzene are identical.', 'benzene molecule exists as two unique structures.', 'benzene molecule alternates between forms I and II.', 'carbon-carbon single bonds are longer than the double bonds.'], answer: 'A', style: 'resonance', explanation: 'The real molecule is a single hybrid of I and II: all six C–C bonds are identical (bond order 1.5). It does not exist as, or flip between, the two drawings, and it has no separate single and double bonds to compare.' },
      { ref: 'PQ-12', stem: 'What is the bond order of the C–O bond in the acetate ion?', figure: FIG['PQ-12'], choices: ['1', '1.5', '2', 'switches between 1 and 2'], answer: 'B', style: 'resonance', explanation: 'The drawing is one of two resonance structures: the C=O double bond can be drawn to either oxygen. The real ion is the average, so each C–O bond has order (1 + 2) / 2 = 1.5. It does not switch between 1 and 2.' },
    ],
  },
  {
    id: 't7-bond-enthalpy', acs: 7, sq: 'SQ-6', title: 'Bond enthalpies and ΔH', sections: ['8-5', '7-4'],
    styles: [styleBondEnthalpy, styleResonance],
    items: [
      { ref: 'SQ-6', stem: 'Using the bond energies, what is ΔH_rxn for the reaction below?\nBond energy / kJ·mol⁻¹: C–C 347 · C=C 614 · C–F 485 · F–F 154', choices: ['−856 kJ', '−816 kJ', '−549 kJ', '−64 kJ'], answer: 'C', figure: FIG['SQ-6'], style: 'bond-enthalpy', explanation: 'Broken: F–F (154) + C=C (614) = 768 kJ. Formed: C–C (347) + 2 C–F (970) = 1317 kJ. ΔH = 768 − 1317 = −549 kJ (the four C–F bonds already in C₂F₄ are unchanged).' },
      { ref: 'PQ-13', stem: 'The Lewis dot structure of ethanol is given. Estimate the enthalpy of combustion of ethanol (C₂H₅OH) using the bond enthalpies in the table.\nC₂H₅OH + 3O₂ → 2CO₂ + 3H₂O\nBond enthalpy / kJ·mol⁻¹: C–H 413 · C–C 348 · C–O 358 · C=O 799 · O–H 463 · O=O 495', figure: FIG['PQ-13'], choices: ['+1255 kJ·mol⁻¹', '−1255 kJ·mol⁻¹', '−1509 kJ·mol⁻¹', '−2044 kJ·mol⁻¹'], answer: 'B', style: 'bond-enthalpy', p: { i: 11 } },
      { ref: 'PQ-14', stem: 'For the nitrate ion, NO₃⁻, predict the bond energy between nitrogen and the oxygen labeled "A".\nBond enthalpy / kJ·mol⁻¹: N–O 222 · N=O 590', figure: FIG['PQ-14'], choices: ['222 kJ·mol⁻¹', '345 kJ·mol⁻¹', '590 kJ·mol⁻¹', '812 kJ·mol⁻¹'], answer: 'B', style: 'resonance', explanation: 'Oxygen A is double-bonded in one of the three resonance structures and single-bonded in the other two, so its bond order is (2 + 1 + 1) / 3 = 4/3, one-third of the way from a single to a double bond: 222 + (590 − 222) / 3 ≈ 345 kJ·mol⁻¹.\n\n222 and 590 treat the bond as purely single or purely double; 812 adds them.' },
    ],
  },
  {
    id: 't7-bond-strength', acs: 7, sq: 'SQ-7', title: 'Bond order, length and strength', sections: ['8-5', '7-4'],
    styles: [styleBondStrength],
    items: [
      { ref: 'SQ-7', stem: 'An O=O bond is ____ than an O–O bond.', choices: ['longer and stronger', 'longer and weaker', 'shorter and stronger', 'shorter and weaker'], answer: 'C', style: 'bond-strength', explanation: 'A double bond shares two electron pairs: it holds the atoms closer (shorter) and more tightly (stronger) than a single bond.' },
      { ref: 'PQ-15', stem: 'Which molecule has the strongest nitrogen-nitrogen bond?', figure: FIG['PQ-15'], choices: ['I', 'II', 'III', 'all are the same'], answer: 'A', style: 'bond-strength', explanation: 'I (N₂) has an N≡N triple bond (bond order 3), II an N=N double bond, III an N–N single bond. The higher the bond order, the stronger the bond, so I.' },
      { ref: 'PQ-16', stem: 'Ethinyl estradiol (EE) is widely used in oral contraceptive pills. Which arrow points to the shortest carbon-carbon bond in EE?', figure: FIG['PQ-16'], choices: ['arrow (A)', 'arrow (B)', 'arrow (C)', 'arrow (D)'], answer: 'D', style: 'bond-strength', explanation: 'The higher the bond order, the shorter the bond. Arrow (D) points to the C≡C triple bond (bond order 3). Arrow (A) points to a bond in the aromatic ring: drawn as a double bond, but resonance makes it order 1.5. Arrows (B) and (C) point to C–C single bonds (order 1). So (D) is the shortest.' },
    ],
  },
  {
    id: 't7-geometry', acs: 7, sq: 'SQ-8', title: 'Molecular geometry (VSEPR)', sections: ['8-2'],
    styles: [styleGeometry],
    items: [
      { ref: 'SQ-8', stem: 'What is the molecular geometry of CO₃²⁻?', choices: ['bent', 'T-shaped', 'trigonal bipyramidal', 'trigonal planar'], answer: 'D', style: 'geometry', p: { mode: 'species', f: 'CO₃²⁻' } },
      { ref: 'PQ-17', stem: 'What is the molecular geometry around the N atom in the molecule depicted?', figure: FIG['PQ-17'], choices: ['t-shaped', 'tetrahedral', 'trigonal planar', 'trigonal pyramidal'], answer: 'D', style: 'geometry', explanation: 'The drawing leaves the lone pairs off. N has 5 valence electrons and three single bonds, so it also has one lone pair: four electron groups (tetrahedral arrangement), one of them a lone pair → trigonal pyramidal. "Tetrahedral" names the electron-group arrangement, not the molecular shape.' },
      { ref: 'PQ-18', stem: 'A central atom has two lone pairs and three single bonds. What is the molecular geometry?', choices: ['T-shaped', 'tetrahedral', 'trigonal planar', 'trigonal pyramidal'], answer: 'A', style: 'geometry', p: { mode: 'description', b: 3, lp: 2 } },
    ],
  },
  {
    id: 't7-angles', acs: 7, sq: 'SQ-9', title: 'Bond angles', sections: ['8-2'],
    styles: [styleAngles],
    items: [
      { ref: 'SQ-9', stem: 'Which species contains a bond angle less than 120°?', choices: ['BF₃', 'NO₃⁻', 'I₃⁻', 'H₂S'], choiceFigures: FIG['SQ-9-choices'], answer: 'D', style: 'angles', explanation: 'BF₃ and NO₃⁻ have three electron groups and no lone pairs on the center: trigonal planar, 120°. I₃⁻ has five groups (three lone pairs on the central I) and is linear, 180°. H₂S has four groups, two of them lone pairs: bent, with an angle under 109.5°.' },
      { ref: 'PQ-19', stem: 'According to VSEPR, what are the approximate values of the bond angles X and Y?\n(X is the H–C–H angle at the left carbon; Y is the C–C–H angle at the C=O carbon.)', figure: FIG['PQ-19'], choices: ['X is 90° and Y is 180°', 'X is 90° and Y is 120°', 'X is 109.5° and Y is 180°', 'X is 109.5° and Y is 120°'], answer: 'D', style: 'angles', explanation: 'X: the left carbon has four single bonds (four electron groups, tetrahedral), so 109.5°. Y: the C=O carbon has three electron groups (the double bond counts once), trigonal planar, so 120°. 90° comes from drawing the molecule flat on paper; 180° treats the C=O carbon as linear.' },
      { ref: 'PQ-20', stem: 'Which molecule has a 120° bond angle?', choices: ['CO₂', 'NH₃', 'IF₃', 'SO₃'], answer: 'D', style: 'angles', explanation: 'SO₃ is trigonal planar (120°). CO₂ is linear (180°), NH₃ trigonal pyramidal (~107°), IF₃ T-shaped (~90°).' },
    ],
  },
  {
    id: 't7-polarity', acs: 7, sq: 'SQ-10', title: 'Molecular polarity', sections: ['8-3'],
    styles: [stylePolarity],
    items: [
      { ref: 'SQ-10', stem: 'Which molecule is nonpolar but contains polar bonds?', choices: ['CO₂', 'SO₂', 'O₂', 'CH₂Cl₂'], answer: 'A', style: 'polarity', explanation: 'CO₂ has two polar C=O bonds arranged linearly, so the dipoles cancel. SO₂ is bent (polar); O₂ has a nonpolar bond; CH₂Cl₂ is polar.' },
      { ref: 'PQ-21', stem: 'SCl₂ has ______ bonds and overall the molecule is ______.', choices: ['polar, polar', 'polar, nonpolar', 'nonpolar, polar', 'nonpolar, nonpolar'], answer: 'A', style: 'polarity', explanation: 'S–Cl bonds are polar (S 2.5, Cl 3.0). SCl₂ is bent (two lone pairs on S), so the dipoles do not cancel: polar.' },
      { ref: 'PQ-22', stem: 'What are the polarities of XeF₂ and XeF₄?', choices: ['XeF₂: polar; XeF₄: nonpolar', 'XeF₂: polar; XeF₄: polar', 'XeF₂: nonpolar; XeF₄: nonpolar', 'XeF₂: nonpolar; XeF₄: polar'], answer: 'C', style: 'polarity', explanation: 'XeF₂ is linear and XeF₄ square planar: in both, the lone pairs sit symmetrically and the Xe–F dipoles cancel. Both are nonpolar.' },
      { ref: 'PQ-23', stem: 'Which molecule is polar?', choices: ['CCl₄', 'CS₂', 'PH₃', 'PF₅'], answer: 'C', style: 'polarity', explanation: 'PH₃ is trigonal pyramidal (lone pair on P), so it is polar. CCl₄ (tetrahedral), CS₂ (linear) and PF₅ (trigonal bipyramidal) are symmetric and nonpolar.' },
    ],
  },
  {
    id: 't7-hybridization', acs: 7, sq: 'SQ-11', title: 'Hybridization and pi bonds', sections: ['8-4'],
    styles: [styleHybrid],
    items: [
      { ref: 'SQ-11', stem: 'What is the hybridization of the two labeled carbon atoms, C₁ and C₂?', figure: FIG['SQ-11'], choices: ['C₁ sp; C₂ sp³', 'C₁ sp²; C₂ sp', 'C₁ sp³; C₂ sp', 'C₁ sp³; C₂ sp³'], answer: 'C', style: 'hybridization', explanation: 'C₁ makes four single bonds: four σ bonds → four hybrid orbitals → sp³. C₂ makes one single and one triple bond: two σ bonds → two hybrid orbitals → sp; its two π bonds use unhybridized p orbitals.\n\n(A) reverses the two; (B) gives C₁ sp²; (D) gives C₂ sp³.' },
      { ref: 'PQ-24', stem: 'Which figure illustrates a pi (π) bond?', choices: ['two carbon hybrid orbitals overlapping head-on along the bond axis', 'a carbon hybrid orbital overlapping head-on with a hydrogen 1s orbital', 'two hydrogen 1s orbitals overlapping', 'two parallel p orbitals on neighboring atoms overlapping side by side, above and below the bond axis'], choiceFigures: FIG['PQ-24-choices'], answer: 'D', style: 'hybridization', p: { mode: 'pi' } },
      { ref: 'PQ-25', stem: 'What is the hybridization of the indicated nitrogen atoms?', figure: FIG['PQ-25'], choices: ['A is sp; B is sp²', 'A is sp²; B is sp³', 'A is sp²; B is sp²', 'A is sp³; B is sp³'], answer: 'B', style: 'hybridization', explanation: 'Count electron groups (bonded atoms + lone pairs; a double bond counts once). A: two bonded atoms (one of them through the C=N double bond) + one lone pair = three groups → sp². B: three bonded atoms + one lone pair = four groups → sp³.' },
      { ref: 'PQ-26', stem: 'What is the hybridization on the central atom in the molecule GeCl₂?', figure: FIG['PQ-26'], choices: ['sp', 'sp²', 'sp³', 'sp³d'], answer: 'B', style: 'hybridization', p: { mode: 'central', f: 'GeCl₂' } },
    ],
  },
  {
    id: 't7-sigma-pi', acs: 7, sq: 'SQ-12', title: 'Counting σ and π bonds', sections: ['8-4', '8-5'],
    styles: [styleSigmaPi],
    items: [
      { ref: 'SQ-12', stem: 'How many sigma (σ) and pi (π) bonds are in one molecule of benzoic acid?', figure: FIG['SQ-12'], choices: ['11 σ, 4 π', '11 σ, 8 π', '15 σ, 4 π', '15 σ, 8 π'], answer: 'C', style: 'sigma-pi', explanation: '11 single bonds (11 σ) and 4 double bonds (4 σ + 4 π): 15 σ and 4 π. 11 σ leaves out the σ part of the double bonds; 8 π counts each double bond as two π bonds.' },
      { ref: 'PQ-27', stem: 'How many σ and π bonds are shown?', figure: FIG['PQ-27'], choices: ['3 σ and 12 π', '6 σ and 9 π', '9 σ and 6 π', '12 σ and 3 π'], answer: 'D', style: 'sigma-pi', explanation: '6 C–C ring bonds and 6 C–H bonds = 12 bonds, each with one σ: 12 σ. The three double bonds each add 1 π: 3 π.' },
      { ref: 'PQ-28', stem: 'How many σ and π bonds are in the molecule shown?', figure: FIG['PQ-28'], choices: ['5 σ and 6 π', '13 σ and 5 π', '16 σ and 6 π', '21 σ and 6 π'], answer: 'D', style: 'sigma-pi', explanation: 'Every bond has exactly one σ. Ring: 6 C–C + 3 C–H = 9. CH=CH₂ group: ring–C, C=C, 3 C–H = 5. C≡C–H group: ring–C, C≡C, C–H = 3. CH₃ group: ring–C + 3 C–H = 4. Total 21 σ.\nπ: 3 in the ring + 1 in C=C + 2 in C≡C = 6.' },
    ],
  },
  {
    id: 't7-mo', acs: 7, sq: 'SQ-13', title: 'Molecular orbital theory', sections: ['8-5'],
    styles: [styleMO],
    items: [
      { ref: 'SQ-13', stem: 'The molecular orbital diagrams for He₂²⁺ and He₂ are shown. What are the bond orders of He₂²⁺ and He₂?', figure: FIG['SQ-13'], choices: ['He₂²⁺: 2; He₂: 4', 'He₂²⁺: 1; He₂: 2', 'He₂²⁺: 2; He₂: 0', 'He₂²⁺: 1; He₂: 0'], answer: 'D', style: 'mo', explanation: 'Bond order = ½(bonding electrons − antibonding electrons). He₂²⁺: 2 electrons in σ1s → ½(2 − 0) = 1. He₂: 2 in σ1s and 2 in σ*1s → ½(2 − 2) = 0.\n\n(A) gives the electron counts; (B) leaves out the antibonding electrons; (C) leaves out the ½.' },
      { ref: 'PQ-29', stem: 'According to MO theory, F₂ would', figure: FIG['PQ-29'], choices: ['have a bond order of 1 and be diamagnetic.', 'have a bond order of 1 and be paramagnetic.', 'have a bond order of 2 and be diamagnetic.', 'have a bond order of 2 and be paramagnetic.'], answer: 'A', style: 'mo', p: { mode: 'both', f: 'F₂' } },
      { ref: 'PQ-30', stem: 'Using the MO diagram given, what is the bond order for [N₂]⁻?', figure: FIG['PQ-30'], choices: ['1.5', '2', '2.5', '3'], answer: 'C', style: 'mo', p: { mode: 'bo', f: 'N₂⁻' } },
    ],
  },
];
