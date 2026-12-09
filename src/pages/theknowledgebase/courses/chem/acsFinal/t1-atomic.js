// ACS guide, Chapter 1 Atomic Structure, pages 15-23: SQ-1..SQ-9, PQ-1..PQ-30.
// Key (p. 23): SQ 1B 2A 3C 4A 5C 6C 7C 8D 9A. PQ 1C 2B 3A 4C 5D 6D 7B 8D 9B 10A 11C 12A 13B 14D 15C 16C
// 17A 18C 19B 20C 21B 22D 23C 24A 25B 26D 27B 28B 29B 30D. The guide's particle drawings (SQ-1 atom models,
// PQ-16 ten-atom boxes) are figure data; the isotope-concept style draws its atom models while every particle
// has at most 20 nucleons (a bigger nucleus cannot be counted by eye), and enriched-sample draws its ten-atom boxes.

import { el, ELEMENTS, BY_SYM, nuc, chg, sub, pickN, shuffled, acsMass, cap, fx, supDigits as supD, subDigits as subD } from './common.js';

const Z = (sym) => BY_SYM[sym]?.z ?? { Np: 93, Pu: 94 }[sym];
const nameOf = (sym) => BY_SYM[sym]?.name ?? { Np: 'neptunium', Pu: 'plutonium' }[sym];
const symOfZ = (z) => ELEMENTS.find((e) => e.z === z)?.sym;
const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

// Real isotopes (mass numbers), for isotope pairs and nuclear symbols.
const ISOTOPES = {
  H: [1, 2, 3], Li: [6, 7], B: [10, 11], C: [12, 13, 14], N: [14, 15], O: [16, 17, 18], Ne: [20, 21, 22], Mg: [24, 25, 26],
  Si: [28, 29, 30], S: [32, 33, 34, 36], Cl: [35, 37], Ar: [36, 38, 40], K: [39, 40, 41], Ca: [40, 42, 44, 48], Cr: [50, 52, 53, 54],
  Fe: [54, 56, 57, 58], Ni: [58, 60, 62, 64], Cu: [63, 65], Zn: [64, 66, 68], Ga: [69, 71], Br: [79, 81], Rb: [85, 87], Sr: [84, 86, 88, 90],
  Ag: [107, 109], Cd: [112, 114, 116], Sn: [116, 118, 120], Sb: [121, 123], I: [127, 131], Ba: [135, 137, 138], Pb: [204, 206, 207, 208],
  U: [234, 235, 238], Co: [59, 60], Ti: [46, 47, 48], Se: [78, 80], Kr: [84, 86], Xe: [129, 132],
};
// Same mass number, different elements (isobars): the classic trap pair.
const ISOBARS = [[['Cr', 54], ['Fe', 54]], [['Cd', 116], ['Sn', 116]], [['Np', 239], ['Pu', 239]], [['C', 14], ['N', 14]], [['Ar', 40], ['K', 40]],
  [['K', 40], ['Ca', 40]], [['Ni', 64], ['Zn', 64]], [['Rb', 87], ['Sr', 87]], [['H', 3], ['He', 3]], [['Fe', 58], ['Ni', 58]], [['Se', 78], ['Kr', 78]]];
const nucOf = (sym, A, q = 0) => nuc(A, Z(sym), sym, q);

// ------------------------------------------------------------------------------------------------
// Isotopes

const styleIsotopePair = {
  id: 'isotope-pair', title: 'Which pair of nuclear symbols are isotopes?',
  ladder: [
    'You need the definition of isotopes and how to read a nuclear symbol (mass number on top, atomic number below).',
    'Isotopes are the SAME element: same atomic number (same number of protons).',
    'They differ only in the number of neutrons, so their mass numbers differ.',
    'Two symbols with the same mass number but different atomic numbers are different elements, not isotopes.',
    'Check the atomic number first; the element symbol must match too.',
  ],
  gen(h) {
    const elems = Object.keys(ISOTOPES);
    const sym = h.pick(elems);
    const [a1, a2] = pickN(h, ISOTOPES[sym], 2).sort((x, y) => x - y);
    const isobars = pickN(h, ISOBARS, 2).map(([[s1, A1], [s2, A2]]) => `${nucOf(s1, A1)} and ${nucOf(s2, A2)}`);
    const s2 = h.pick(elems.filter((x) => x !== sym));
    const mixed = `${nucOf(sym, a1)} and ${nucOf(s2, h.pick(ISOTOPES[s2]))}`;
    return {
      stem: 'Which pair represents isotopes?',
      right: `${nucOf(sym, a1)} and ${nucOf(sym, a2)}`, wrong: [...isobars, mixed],
      explanation: `Isotopes have the same atomic number (same element, same number of protons) but different mass numbers (different numbers of neutrons).\n${nucOf(sym, a1)} and ${nucOf(sym, a2)} are both ${nameOf(sym)} (Z = ${Z(sym)}) with ${a1 - Z(sym)} and ${a2 - Z(sym)} neutrons.\n\nA pair with the same mass number but different atomic numbers is two different elements.`,
    };
  },
};

const RELATIONS = [
  ['hydrogen (¹H)', 'deuterium (²H)', 'isotopes'], ['carbon-12', 'carbon-14', 'isotopes'], ['uranium-235', 'uranium-238', 'isotopes'], ['chlorine-35', 'chlorine-37', 'isotopes'],
  ['oxygen (O₂)', 'ozone (O₃)', 'allotropes'], ['diamond', 'graphite', 'allotropes'], ['white phosphorus', 'red phosphorus', 'allotropes'],
  ['ethanol (CH₃CH₂OH)', 'dimethyl ether (CH₃OCH₃)', 'isomers'], ['butane', 'isobutane (2-methylpropane)', 'isomers'],
  ['ethylene (C₂H₄)', 'polyethylene', 'a monomer and its polymer'],
];
// Particle pictures. Atom models: a packed nucleus of open circles (protons) and grey circles (neutrons) with
// electron dots scattered around it, as in the guide's key. Isotope mixtures: dark and open circles in a box.
const dot = (x, y, r, fill) => ({ dx: x, dy: y, r, fill });
const E_DOT = { parts: [dot(0, 0, 2.6, 'dark')] };
const KEY_PANEL = {
  kind: 'particles', boxes: [], species: { e: E_DOT, n: { parts: [dot(0, 0, 7, 'hatch')] }, p: { parts: [dot(0, 0, 7, 'bold')] } },
  legend: [['e', 'electron'], ['n', 'neutron'], ['p', 'proton']],
};
// A nucleus of p protons and n neutrons packed on a hexagonal grid, the two kinds interleaved.
function nucleus(p, n) {
  const N = p + n, rn = N <= 8 ? 7 : N <= 14 ? 5 : N <= 20 ? 4 : 3.5, d = 2 * rn * 0.95;
  const pts = [[0, 0]];
  for (let k = 1; pts.length < N; k++) {
    for (let side = 0; side < 6 && pts.length < N; side++) {
      const c0 = [Math.cos(side * Math.PI / 3), Math.sin(side * Math.PI / 3)], c1 = [Math.cos((side + 1) * Math.PI / 3), Math.sin((side + 1) * Math.PI / 3)];
      for (let i = 0; i < k && pts.length < N; i++) pts.push([k * d * (c0[0] + (c1[0] - c0[0]) * i / k), k * d * (c0[1] + (c1[1] - c0[1]) * i / k)]);
    }
  }
  const kinds = pts.map((_, i) => (Math.floor(((i + 1) * p) / N) > Math.floor((i * p) / N) ? 'p' : 'n'));
  const part = (i) => dot(Number(pts[i][0].toFixed(1)) + 0, Number(pts[i][1].toFixed(1)) + 0, rn, kinds[i] === 'p' ? 'bold' : 'hatch');
  const idx = pts.map((_, i) => i);
  return { parts: [...idx.filter((i) => kinds[i] === 'n'), ...idx.filter((i) => kinds[i] === 'p')].map(part), big: N > 20 };
}
const electronsAround = (e, big, phase = 0.6) => Array.from({ length: e }, (_, i) => {
  const t = phase + i * 2.399963, R = (big ? 38 : 32) + ((i * 5) % 3) * 4;
  return [Math.round(60 + R * 1.2 * Math.cos(t)), Math.round(52 + R * Math.sin(t))];
});
const atomModel = (x) => {
  const { parts, big } = nucleus(x.p, x.n);
  return { kind: 'particles', W: 120, H: 104, species: { N: { parts }, e: E_DOT }, boxes: [{ items: [{ sp: 'N', n: 1 }, { sp: 'e', n: x.e }], at: [[60, 52], ...electronsAround(x.e, big)] }] };
};
const modelPanels = (parts) => ({
  kind: 'panels',
  items: [...parts.map((x, i) => ({ label: `particle ${i + 1}`, fig: atomModel(x) })), { fig: KEY_PANEL }],
});
const tenAtoms = (na, nb) => ({
  kind: 'particles', W: 120, H: 104,
  species: { a: { parts: [dot(0, 0, 5, 'dark')] }, b: { parts: [dot(0, 0, 5, 'light')] } },
  boxes: [{ items: [{ sp: 'a', n: na }, { sp: 'b', n: nb }] }],
});
const isoKey = (a, b) => ({
  kind: 'particles', boxes: [], species: { a: { parts: [dot(0, 0, 5, 'dark')] }, b: { parts: [dot(0, 0, 5, 'light')] } },
  legend: [['a', a], ['b', b]],
});
const PARTICLE_SETS = [[3, 3, 4], [6, 6, 7, 8], [8, 8, 9, 10], [5, 5, 6], [7, 7, 8], [4, 4, 5], [11, 12, 13], [12, 12, 13, 14], [9, 10], [10, 10, 12]];
const styleIsotopeConcept = {
  id: 'isotope-concept', title: 'What isotopes are (definitions, terms, particle models)',
  ladder: [
    'You need the definitions of isotope, ion, allotrope and isomer.',
    'Isotopes: same number of protons, different number of neutrons. Electrons do not matter.',
    'Ions: same protons, different number of electrons. Allotropes: different forms of one ELEMENT. Isomers: same formula, different structure.',
    'For particle models, count protons first: different proton counts are different elements.',
    'Then compare neutrons: isotopes must differ in neutrons.',
  ],
  gen(h, p) {
    const kind = p?.kind ?? h.pick(['define', 'term', 'term', 'particles', 'particles']);
    if (kind === 'define') {
      return {
        stem: 'A pair of isotopes has',
        right: 'the same number of protons and a different number of neutrons.',
        wrong: ['the same number of protons and neutrons but a different number of electrons.', 'the same number of protons and the same number of neutrons.', 'the same number of neutrons and the same number of electrons.', 'the same mass number and a different number of protons.'],
        explanation: 'Isotopes are atoms of the same element (same number of protons) with different numbers of neutrons, and so different mass numbers.\n\nSame protons but different electrons describes ions; the same mass number with different protons describes two different elements.',
      };
    }
    if (kind === 'term') {
      const [a, b, rel] = h.pick(RELATIONS);
      const all = ['allotropes', 'isomers', 'isotopes', 'polymers', 'a monomer and its polymer', 'ions'];
      return {
        stem: `Which term best describes the relation of ${a} to ${b}?`, right: rel, wrong: all.filter((x) => x !== rel && !(rel.includes('polymer') && x === 'polymers')),
        explanation: `${cap(a)} and ${b}: ${rel === 'isotopes' ? 'same element, same protons, different numbers of neutrons, so they are isotopes' : rel === 'allotropes' ? 'two different structural forms of the same element, so they are allotropes' : rel === 'isomers' ? 'the same molecular formula with the atoms connected differently, so they are isomers' : 'the small molecule links into the long chain, so they are a monomer and its polymer'}.\n\nIsotopes differ in neutrons; allotropes are forms of an element; isomers are compounds with the same formula.`,
      };
    }
    const set = h.pick(PARTICLE_SETS);
    const zp = set[0];
    const [n1, n2] = pickN(h, set.slice(1).concat([zp]), 2).sort((x, y) => x - y);
    if (n1 === n2) return null;
    const parts = shuffled(h, [
      { p: zp, n: n1, e: zp, iso: 'a' },
      { p: zp, n: n2, e: zp - h.pick([0, 1]), iso: 'b' },
      { p: zp, n: n1, e: zp - 1, iso: 'ion' },
      { p: zp + 1, n: n2, e: zp + 1, iso: 'other' },
    ]);
    const label = (i) => `particle ${i + 1}`;
    const ia = parts.findIndex((x) => x.iso === 'a'), ib = parts.findIndex((x) => x.iso === 'b');
    const right = [ia, ib].sort().map(label).join(' and ');
    const pairs = [];
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) pairs.push(`${label(i)} and ${label(j)}`);
    return {
      ...(Math.max(...parts.map((x) => x.p + x.n)) <= 20 && { figure: modelPanels(parts) }),
      stem: `Using the descriptions of these particles, which are isotopes of the same element?\n${parts.map((x, i) => `${cap(label(i))}: ${x.p} protons, ${x.n} neutrons, ${x.e} electrons`).join('\n')}`,
      right, wrong: pairs.filter((x) => x !== right),
      explanation: `Isotopes have the same number of PROTONS and different numbers of NEUTRONS; electrons do not matter.\n${parts.map((x, i) => `${cap(label(i))}: ${x.p} p, ${x.n} n.`).join(' ')}\nOnly ${right} have the same protons and different neutrons.\n\nTwo particles with the same protons AND the same neutrons are the same isotope (one may be an ion); a different proton count is a different element.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// Nuclear symbols: protons, neutrons, electrons

const NUCLIDES = Object.entries(ISOTOPES).flatMap(([s, As]) => As.map((A) => [s, A]));
const ION_Q = { Li: [1], Na: [1], K: [1], Mg: [2], Ca: [2], Sr: [2], Ba: [2], Al: [3], Ti: [2, 3, 4], Cr: [2, 3], Fe: [2, 3], Co: [2, 3], Ni: [2], Cu: [1, 2], Zn: [2], Ag: [1], Cd: [2], Sn: [2, 4], Pb: [2, 4], O: [-2], S: [-2], Se: [-2], N: [-3], F: [-1], Cl: [-1], Br: [-1], I: [-1], Ga: [3], Rb: [1], H: [1, -1], U: [4, 6], B: [3], Si: [4] };
const stylePNE = {
  id: 'pne', title: 'Protons, neutrons and electrons from a nuclear symbol',
  ladder: [
    'You need to read a nuclear symbol: mass number A on top, atomic number Z below, charge at the upper right.',
    'Protons = Z, the atomic number.',
    'Neutrons = A − Z. The mass number itself is NOT the number of neutrons.',
    'Electrons = Z − charge: a positive ion has LOST electrons, a negative ion has GAINED them.',
    'Read which particle the question asks for before you answer.',
  ],
  gen(h, p) {
    const [s, A] = p ? [p.s, p.A] : h.pick(NUCLIDES.filter(([x]) => x !== 'H'));
    const z = Z(s), n = A - z;
    const mode = p?.mode ?? h.pick(['atom', 'ion', 'neutrons', 'neutrons', 'electrons']);
    const q = mode === 'atom' ? 0 : p?.q ?? (mode === 'neutrons' && h.rng() < 0.5 ? 0 : ION_Q[s] ? h.pick(ION_Q[s]) : 0);
    const e = z - q;
    if (!p && (mode === 'atom' || mode === 'ion') && (n === z || n === A - n)) return null;
    const sym = nuc(A, z, s, q);
    if (mode === 'atom') {
      const t = (ee, pp, nn) => `${ee} electrons, ${pp} protons, ${nn} neutrons.`;
      return {
        stem: `An atom of ${nameOf(s)}-${A}, ${sym}, contains`,
        right: t(z, z, n), wrong: [t(z, z, A), t(n, n, z), t(n, z, z), t(z, n, z), t(A, z, n)],
        explanation: `${sym}: atomic number ${z} = ${z} protons; mass number ${A}, so neutrons = ${A} − ${z} = ${n}. A neutral atom has as many electrons as protons: ${z}.\n\nThe mass number is protons + neutrons, never the neutron count alone.`,
      };
    }
    if (mode === 'ion') {
      if (!q) return null;
      const t = (pp, nn, ee) => `${pp} p⁺, ${nn} n°, ${ee} e⁻`;
      return {
        stem: `How many protons (p⁺), neutrons (n°), and electrons (e⁻) are present in ${sym}?`,
        right: t(z, n, e), wrong: [t(z, n, z + q), t(n, z, e), t(n, z, z + q), t(z, A, e), t(z, n, z)],
        explanation: `${sym}: Z = ${z}, so ${z} protons. Neutrons = ${A} − ${z} = ${n}.\nCharge ${q > 0 ? '+' : ''}${q}: electrons = protons − charge = ${z} − (${q}) = ${e}. ${q > 0 ? 'A positive ion has LOST electrons.' : 'A negative ion has GAINED electrons.'}\n\nAdding electrons for a positive charge, or swapping Z with the neutron count, are the usual errors.`,
      };
    }
    const ask = mode;
    const right = ask === 'neutrons' ? n : e;
    return {
      stem: `How many ${ask} are in ${sym}?`, right: String(right),
      wrong: [z, A, n, e, z + q, A + z, n + 1].filter((x) => x !== right && x > 0).map(String),
      explanation: ask === 'neutrons'
        ? `Neutrons = mass number − atomic number = ${A} − ${z} = ${n}. The charge does not change the nucleus.`
        : `Electrons = atomic number − charge = ${z} − (${q}) = ${e}.${q ? ` A ${q > 0 ? 'positive ion has lost' : 'negative ion has gained'} ${Math.abs(q)} electron${Math.abs(q) > 1 ? 's' : ''}.` : ' A neutral atom has as many electrons as protons.'}`,
    };
  },
};

const styleWhichElement = {
  id: 'which-element', title: 'Which element a nuclear symbol represents',
  ladder: [
    'You need to read a nuclear symbol and find an element by its atomic number on the periodic table.',
    'The element is fixed by the ATOMIC NUMBER (the bottom number), never by the mass number.',
    'A mass number that matches another element\'s atomic mass is a trap: isotopes of one element have many mass numbers.',
    'Find Z on the periodic table and read off the element.',
  ],
  gen(h, p) {
    const pool = NUCLIDES.filter(([s, A]) => { const z = Z(s); return z >= 3 && A <= 92 && symOfZ(A) && symOfZ(A - z) && A - z !== z; });
    const [s, A] = p ? [p.s, p.A] : h.pick(pool);
    const z = Z(s);
    const massTwin = ELEMENTS.find((x) => Math.round(x.mass) === A && x.z !== z);
    const wrong = [...new Set([massTwin?.name, nameOf(symOfZ(A - z)), nameOf(symOfZ(A)), nameOf(symOfZ(z + 1)), nameOf(symOfZ(z - 1)), nameOf(symOfZ(z + 2))].filter((x) => x && x !== nameOf(s)))];
    return {
      stem: `Which element is represented by ${supD(A)}${subD(z)}X?`,
      right: nameOf(s), wrong,
      explanation: `The bottom number is the atomic number, ${z}, and element ${z} is ${nameOf(s)}.\nThe mass number ${A} only counts protons + neutrons (${A - z} neutrons here).\n\nPicking the element whose atomic number is ${A}, or ${A - z}, or whose average mass is near ${A}, reads the wrong number.`,
    };
  },
};

const TRUE_ATOM = [
  'Protons and neutrons have nearly the same mass; an electron is far lighter.', 'The number of protons identifies the element.', 'Atoms of the same element can have different mass numbers.', 'An anion has more electrons than protons.',
  'The atomic number of an element is the number of protons in one atom.', 'Isotopes of an element have different numbers of neutrons.',
  'The mass number is the number of protons plus the number of neutrons.', 'Almost all of the mass of an atom is in its nucleus.',
  'The electrons of an atom are found outside the nucleus.', 'A neutral atom has the same number of electrons as protons.',
];
const FALSE_ATOM = [
  'Electrons and protons have nearly the same mass.', 'A cation has more electrons than protons.', 'Neutrons carry a negative charge.', 'Isotopes of an element have different chemical symbols.',
  'The nucleus of an atom contains neutrons and electrons.', 'The mass number of an atom is the number of protons in the nucleus plus the number of electrons outside.',
  'The number of electrons outside the nucleus is the same as the number of neutrons in the nucleus.', 'Isotopes of an element have different numbers of protons.',
  'The atomic number of an element is the number of neutrons in one atom.', 'Most of the volume of an atom is taken up by its nucleus.',
  'An ion has a different number of protons from its neutral atom.',
];
const ION_ATOM = [['barium', 'Ba', 2], ['bromide', 'Br', -1], ['nitride', 'N', -3], ['iodide', 'I', -1], ['sodium', 'Na', 1], ['potassium', 'K', 1], ['magnesium', 'Mg', 2], ['calcium', 'Ca', 2], ['aluminum', 'Al', 3], ['chloride', 'Cl', -1], ['oxide', 'O', -2], ['sulfide', 'S', -2], ['fluoride', 'F', -1], ['lithium', 'Li', 1]];
const styleAtomStatements = {
  id: 'atom-statements', title: 'True statements about atoms and ions',
  ladder: [
    'You need the basic structure of an atom: protons and neutrons in the nucleus, electrons outside.',
    'Atomic number = protons; mass number = protons + neutrons; a neutral atom has equal protons and electrons.',
    'Forming an ion changes only the number of electrons, never the nucleus.',
    'Test each statement against those definitions one at a time.',
    'Watch for statements that swap electrons for neutrons or count electrons in the mass number.',
  ],
  gen(h, p) {
    const kind = p?.kind ?? h.pick(['equal', 'true', 'true', 'not', 'ion', 'ion']);
    if (kind === 'equal') {
      return {
        stem: 'In all neutral atoms, there are equal numbers of', right: 'electrons and protons.',
        wrong: ['protons and neutrons.', 'positrons and electrons.', 'neutrons and electrons.', 'neutrons and protons and electrons.'],
        explanation: 'A neutral atom has no net charge, so its positive protons and negative electrons must be equal in number. Neutrons are neutral and can be any number (they vary between isotopes).',
      };
    }
    if (kind === 'ion') {
      const [nm, s, q] = h.pick(ION_ATOM);
      const atom = el(s).name;
      return {
        stem: `A${/^[aeiou]/.test(nm) ? 'n' : ''} ${nm} ion differs from a${/^[aeiou]/.test(atom) ? 'n' : ''} ${atom} atom in that the ${nm} ion`,
        right: q > 0 ? 'has fewer electrons.' : 'has more electrons.',
        wrong: [q > 0 ? 'has more electrons.' : 'has fewer electrons.', `is an isotope of ${atom}.`, 'exists only in solution.', `has ${q > 0 ? 'more' : 'fewer'} protons.`, 'has a negative charge on its nucleus.'],
        explanation: `${sub(s)}${chg(q)} has the same nucleus (${el(s).z} protons) as the atom but ${Math.abs(q)} ${q > 0 ? 'fewer' : 'more'} electron${Math.abs(q) > 1 ? 's' : ''}: ${q > 0 ? 'cations form by losing' : 'anions form by gaining'} electrons.\n\nAn ion is not an isotope (that would be different neutrons), and ions exist in solids too.`,
      };
    }
    if (kind === 'not') {
      const t = pickN(h, TRUE_ATOM, 3), f = h.pick(FALSE_ATOM);
      return { stem: 'Which statement is NOT true?', right: f, wrong: t, explanation: `"${f}" is false. The others are true: ${t.join(' ')}` };
    }
    const r = h.pick(TRUE_ATOM), f = pickN(h, FALSE_ATOM, 3);
    return { stem: 'Which statement is true?', right: r, wrong: f, explanation: `"${r}" is true.\nThe others are false: protons and neutrons are in the nucleus, electrons are outside, the mass number counts protons and neutrons only, and isotopes differ only in neutrons.` };
  },
};

// ------------------------------------------------------------------------------------------------
// Ions: atomic number from charge and electrons; counting neutrons

const styleIonZ = {
  id: 'ion-z', title: 'Atomic number (or charge, or electrons) of an ion',
  ladder: [
    'You need the relationship: charge = protons − electrons, and atomic number = protons.',
    'A positive ion has MORE protons than electrons; a negative ion has FEWER.',
    'Rearrange: protons = electrons + charge (use the sign of the charge).',
    'Check: a +1 ion with N electrons must have N + 1 protons.',
  ],
  gen(h, p) {
    const pool = Object.entries(ION_Q).flatMap(([s, qs]) => qs.map((q) => [s, q])).filter(([s]) => s !== 'H');
    const [s, q] = p ? [p.s, p.q] : h.pick(pool);
    const z = Z(s), e = z - q;
    const ask = p?.ask ?? h.pick(['z', 'z', 'charge', 'element']);
    const qs = `${q > 0 ? '+' : '−'}${Math.abs(q)}`;
    if (ask === 'charge') {
      const fmtq = (x) => (x === 0 ? '0' : `${x > 0 ? '+' : '−'}${Math.abs(x)}`);
      return {
        stem: `An ion contains ${z} protons and ${e} electrons. What is its charge?`, right: fmtq(q), wrong: [fmtq(-q), fmtq(q + (q > 0 ? 1 : -1)), fmtq(0), fmtq(q - (q > 0 ? 1 : -1) || 2 * q)],
        explanation: `Charge = protons − electrons = ${z} − ${e} = ${fmtq(q)}.`,
      };
    }
    if (ask === 'element') {
      return {
        stem: `Which ion has ${z} protons and ${e} electrons?`, right: `${s}${chg(q)}`,
        wrong: [`${symOfZ(e)}${chg(q)}`, `${s}${chg(-q)}`, `${symOfZ(e)}${chg(-q)}`, `${symOfZ(z + q) ?? symOfZ(z + 1)}${chg(q)}`].filter((x) => !x.startsWith('undefined')),
        explanation: `${z} protons makes it element ${z}, ${nameOf(s)} (${s}). Charge = ${z} − ${e} = ${qs}: ${s}${chg(q)}.\n\nThe element is set by the protons, never by the electrons.`,
      };
    }
    return {
      stem: `What is the atomic number for an ion that has a charge of ${qs} and contains ${e} electrons?`,
      right: String(z), wrong: [e - q, e, z + (q > 0 ? 1 : -1), e - 2 * q, z + 2].filter((x) => x !== z && x > 0).map(String),
      explanation: `Charge = protons − electrons, so protons = electrons + charge = ${e} + (${q}) = ${z}. The atomic number is the number of protons: ${z}.\n\n${q > 0 ? 'A positive ion must have more protons than electrons' : 'A negative ion must have fewer protons than electrons'}; equal numbers would mean no charge.`,
    };
  },
};

const styleMostNeutrons = {
  id: 'most-neutrons', title: 'Which atom or ion has the most (or fewest) neutrons?',
  ladder: [
    'You need the atomic numbers from the periodic table and neutrons = mass number − atomic number.',
    'Work out the neutrons for every choice; do not just pick the largest mass number.',
    'An element with a larger atomic number uses more of its mass number on protons.',
    'Ignore any charge: ions change electrons, not neutrons.',
  ],
  gen(h, p) {
    if (p) {
      const list = p.list.map(([s, A]) => ({ s, A, n: A - Z(s) }));
      const best = list.reduce((a, b) => (b.n > a.n ? b : a));
      return { stem: 'Which atom has the most neutrons?', right: `${nameOf(best.s)}-${best.A}`, wrong: list.filter((x) => x !== best).map((x) => `${nameOf(x.s)}-${x.A}`), explanation: `Neutrons = A − Z: ${list.map((x) => `${nameOf(x.s)}-${x.A}: ${x.A} − ${Z(x.s)} = ${x.n}`).join('; ')}. The most is ${nameOf(best.s)}-${best.A}.` };
    }
    const most = h.rng() < 0.7;
    for (let t = 0; t < 30; t++) {
      const [s0, A0] = h.pick(NUCLIDES.filter(([x]) => x !== 'H'));
      const near = NUCLIDES.filter(([x, A]) => x !== s0 && x !== 'H' && Math.abs(A - A0) <= 6);
      if (near.length < 3) continue;
      const list = [[s0, A0], ...pickN(h, near, 3)].map(([s, A]) => ({ s, A, n: A - Z(s) }));
      if (new Set(list.map((x) => x.s)).size < 4) continue;
      const ns = list.map((x) => x.n);
      const target = most ? Math.max(...ns) : Math.min(...ns);
      if (ns.filter((x) => x === target).length !== 1) continue;
      const best = list.find((x) => x.n === target);
      const maxA = Math.max(...list.map((x) => x.A));
      if (most && best.A === maxA && list.filter((x) => x.A === maxA).length === 1 && h.rng() < 0.6) continue;
      const fmt = (x) => `${nameOf(x.s)}-${x.A}`;
      return {
        stem: `Which atom has the ${most ? 'most' : 'fewest'} neutrons?`, right: fmt(best), wrong: list.filter((x) => x !== best).map(fmt),
        explanation: `Neutrons = mass number − atomic number: ${list.map((x) => `${fmt(x)}: ${x.A} − ${Z(x.s)} = ${x.n}`).join('; ')}.\nThe ${most ? 'most' : 'fewest'}: ${fmt(best)}.\n\nThe largest mass number is not automatically the most neutrons: the atomic number matters too.`,
      };
    }
    return null;
  },
};

// ------------------------------------------------------------------------------------------------
// Isoelectronic species

const SPECIES = [
  ...Object.entries(ION_Q).flatMap(([s, qs]) => qs.map((q) => ({ s, q }))),
  ...['He', 'Ne', 'Ar', 'Kr', 'Xe', 'Na', 'Mg', 'Al', 'Cl', 'S', 'P', 'Se', 'Br', 'Ca', 'K', 'Fe', 'Cu', 'Zn'].map((s) => ({ s, q: 0 })),
  { s: 'P', q: -3 }, { s: 'Mn', q: 2 }, { s: 'Sc', q: 3 }, { s: 'V', q: 3 }, { s: 'Ga', q: 3 },
].filter((x) => x.s !== 'U' && !(x.s === 'H' && x.q === 1)).filter((x, i, all) => all.findIndex((y) => y.s === x.s && y.q === x.q) === i);
const eOf = (x) => Z(x.s) - x.q;
const sp = (x) => `${x.s}${chg(x.q)}`;
const styleIsoelectronic = {
  id: 'isoelectronic', title: 'Counting electrons in ions (same number of electrons)',
  ladder: [
    'You need atomic numbers from the periodic table and electrons = atomic number − charge.',
    'Work out the electron count for EVERY species in the choices.',
    'A positive charge means fewer electrons than the atom; a negative charge means more.',
    'Species with the same number of electrons are isoelectronic (for example, many ions match a noble gas).',
  ],
  gen(h, p) {
    const kind = p?.kind ?? h.pick(['pair', 'count', 'like']);
    if (kind === 'pair') {
      for (let t = 0; t < 40; t++) {
        const a = h.pick(SPECIES.filter((x) => x.q !== 0 || h.rng() < 0.3));
        const mates = SPECIES.filter((x) => x !== a && x.s !== a.s && eOf(x) === eOf(a));
        if (!mates.length) continue;
        const b = h.pick(mates);
        const wrongs = [];
        for (let k = 0; k < 40 && wrongs.length < 4; k++) {
          const [c, d] = pickN(h, SPECIES, 2);
          if (c.s === d.s || eOf(c) === eOf(d)) continue;
          wrongs.push(`${sp(c)}, ${sp(d)}`);
        }
        return {
          stem: 'Which pair of particles has the same number of electrons?', right: `${sp(a)}, ${sp(b)}`, wrong: wrongs,
          explanation: `Electrons = Z − charge. ${sp(a)}: ${Z(a.s)} − (${a.q}) = ${eOf(a)}; ${sp(b)}: ${Z(b.s)} − (${b.q}) = ${eOf(b)}. Same count.\n\nWork every pair out: two neighbouring noble gases, or an ion and an unrelated atom, almost never match.`,
        };
      }
      return null;
    }
    if (kind === 'count') {
      const ions = SPECIES.filter((x) => x.q !== 0);
      const a = p ? { s: p.s, q: p.q } : h.pick(ions);
      const n = eOf(a);
      const others = ions.filter((x) => eOf(x) !== n && Math.abs(eOf(x) - n) <= 8);
      if (!p && others.length < 3) return null;
      const wrong = p ? p.wrong : pickN(h, others, 3).map(sp);
      const w = n <= 10 ? words[n] : n === 26 ? 'twenty-six' : String(n);
      return {
        stem: `Which ion has ${w} electrons?`, right: sp(a), wrong,
        explanation: `Electrons = atomic number − charge. ${sp(a)}: ${Z(a.s)} − (${a.q}) = ${n}.\n\nCheck every choice the same way; a +2 ion has two electrons fewer than its atom.`,
      };
    }
    const nobles = SPECIES.filter((x) => ['Ne', 'Ar', 'Kr'].includes(x.s) && x.q === 0);
    const g = p ? { s: p.s, q: 0 } : h.pick(nobles);
    const n = eOf(g);
    const yes = SPECIES.filter((x) => x.q !== 0 && eOf(x) === n);
    const a = h.pick(yes);
    const no = SPECIES.filter((x) => eOf(x) !== n && x.s !== g.s);
    return {
      stem: `Which ion has the same number of electrons as ${/^[AEIOU]/.test(nameOf(g.s)) ? 'an' : 'a'} ${nameOf(g.s)} atom?`, right: sp(a), wrong: pickN(h, no.filter((x) => Math.abs(eOf(x) - n) <= 8), 3).map(sp),
      explanation: `${cap(nameOf(g.s))} has ${n} electrons. ${sp(a)}: ${Z(a.s)} − (${a.q}) = ${n}.\n\nCount electrons for each choice; an atom listed in the choices is neutral, so its electrons equal its atomic number.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// Average atomic mass and abundance

// [symbol, light isotope A, its mass, heavy isotope A, its mass, % of the light isotope in nature]
const TWO_ISO = [
  ['Cl', 35, 34.97, 37, 36.97, 75.76], ['Li', 6, 6.015, 7, 7.016, 7.59], ['B', 10, 10.01, 11, 11.01, 19.9], ['Cu', 63, 62.93, 65, 64.93, 69.15],
  ['Br', 79, 78.92, 81, 80.92, 50.69], ['Ga', 69, 68.93, 71, 70.92, 60.11], ['Ag', 107, 106.91, 109, 108.90, 51.84], ['Rb', 85, 84.91, 87, 86.91, 72.17],
  ['Sb', 121, 120.90, 123, 122.90, 57.21], ['N', 14, 14.003, 15, 15.000, 99.64],
  ['Re', 185, 184.95, 187, 186.96, 37.40], ['Ir', 191, 190.96, 193, 192.96, 37.30], ['Tl', 203, 202.97, 205, 204.97, 29.52], ['In', 113, 112.90, 115, 114.90, 4.29],
];
const pct = (x, d) => `${fx(x, d)}%`;
const mass = (x) => fx(x, x < 10 ? 3 : 2);
const styleAbundance = {
  id: 'abundance', title: 'Relative abundances of two isotopes from the average atomic mass',
  ladder: [
    'You need the average atomic mass from the periodic table and the weighted-average formula.',
    'Let x be the fraction of one isotope; the other is 1 − x, because the two abundances add to 100%.',
    'Write: mass₁·x + mass₂·(1 − x) = average atomic mass, and solve for x.',
    'Check: the more abundant isotope is the one whose mass is CLOSER to the average.',
    'Then convert the fractions to percents and match the order the question asks for.',
  ],
  gen(h, p) {
    const [s, A1, m1, A2, m2] = p ? TWO_ISO.find((x) => x[0] === p.s) : h.pick(TWO_ISO.filter((x) => x[0] !== 'N'));
    const avg = acsMass(s);
    const x2 = (avg - m1) / (m2 - m1), x1 = 1 - x2;
    const d = p ? p.d : Math.abs(x1 - 0.5) < 0.06 ? h.pick([1, 2]) : h.pick([0, 1, 2]);
    const style = p?.style ?? h.pick(['plain', 'labelled']);
    const pair = (a, b) => (style === 'plain' ? `${pct(a * 100, d)} and ${pct(b * 100, d)}` : `${supD(A1)}${s} = ${fx(a * 100, d)} % and ${supD(A2)}${s} = ${fx(b * 100, d)} %`);
    const ratio = m1 / m2, byA = (avg - A1) / (A2 - A1);
    return {
      stem: style === 'plain'
        ? `${cap(nameOf(s))} occurs naturally as a mixture of two isotopes with atomic masses of ${mass(m1)} amu and ${mass(m2)} amu. What are the relative abundances of these isotopes?`
        : `${cap(nameOf(s))} has two naturally occurring isotopes, ${supD(A1)}${s} and ${supD(A2)}${s}, with masses of ${mass(m1)} amu and ${mass(m2)} amu, respectively. What is the relative abundance of each isotope?`,
      right: pair(x1, x2), wrong: [pair(x2, x1), pair(0.5, 0.5), pair(ratio, 1 - ratio), pair(1 - byA, byA), pair(byA, 1 - byA)],
      explanation: `The periodic table gives ${s} = ${avg} amu. Let x = fraction of the heavier isotope:\n${m1}(1 − x) + ${m2}x = ${avg}\nx = (${avg} − ${m1}) ÷ (${m2} − ${m1}) = ${fx(x2, 4)}, so ${pct(x2 * 100, d)} of the heavier and ${pct(x1 * 100, d)} of the lighter isotope.\n\nSanity check: ${avg} is closer to ${x1 > x2 ? m1 : m2}, so that isotope is the more abundant one. Swapping the two, assuming 50/50, or dividing the masses are the traps.`,
    };
  },
};

const styleOtherIsotope = {
  id: 'other-isotope', title: 'Identify the second isotope from one isotope and the average mass',
  space: 20, // real elements only: from either isotope when the light one is the major one, else from the major one
  ladder: [
    'You need the average atomic mass from the periodic table and the weighted-average formula.',
    'The two abundances add to 100%, so the second isotope\'s abundance is 100% minus the first.',
    'Solve the weighted average for the unknown mass, then round it to a mass number.',
    'The other isotope is the SAME element, so its atomic number is unchanged.',
  ],
  gen(h, p) {
    const row = p ? TWO_ISO.find((x) => x[0] === p.s) : h.pick(TWO_ISO.filter((x) => x[0] !== 'N'));
    const [s, A1, m1, A2, m2, f1] = row;
    const heavyFirst = p ? false : f1 < 50 || h.rng() < 0.3;
    const [Ag, mg, fg, Au] = heavyFirst ? [A2, m2, 100 - f1, A1] : [A1, m1, f1, A2];
    const z = Z(s);
    const given = nuc(Ag, z, s);
    const wrong = [nuc(Au, z + 1, s), nuc(Ag, z + 1, s), nuc(Math.round((Ag + Au) / 2), z, s), nuc(Au + (Au - Ag), z, s), nuc(Au, Au - z, s)].filter((w) => w !== given);
    return {
      stem: `${cap(nameOf(s))} has two naturally occurring isotopes. The ${fg > 50 ? 'most abundant' : 'less abundant'} isotope (${fx(fg, 2)}%) is ${nuc(Ag, z, s)} of mass ${mass(heavyFirst ? m2 : m1)} amu. What is the other isotope?`,
      right: nuc(Au, z, s), wrong,
      explanation: `Average from the periodic table: ${acsMass(s)} amu. The other isotope is ${fx(100 - fg, 2)}%:\n${fx(fg / 100, 4)}(${mg}) + ${fx(1 - fg / 100, 4)}(m) = ${acsMass(s)}, so m ≈ ${fx((acsMass(s) - (fg / 100) * mg) / (1 - fg / 100), 2)} amu → mass number ${Au}.\nSame element, so the atomic number stays ${z}: ${nuc(Au, z, s)}.\n\nChanging the atomic number makes a different element, not an isotope.`,
    };
  },
};

const styleAbundanceCompare = {
  id: 'abundance-compare', title: 'Which isotope is more abundant (no calculation)',
  space: TWO_ISO.length, // one question per real two-isotope element
  ladder: [
    'You need the average atomic mass from the periodic table and what a weighted average means.',
    'Compare the average mass to the two isotope mass numbers.',
    'The average sits CLOSER to the more abundant isotope.',
    'If the average were exactly halfway, the abundances would be equal; with only two isotopes there is always enough information.',
  ],
  gen(h, p) {
    const rows = TWO_ISO.map((x) => [x[0], x[1], x[3]]);
    const [s, a, b] = p ? rows.find((x) => x[0] === p.s) : h.pick(rows);
    const avg = acsMass(s);
    const mid = (a + b) / 2;
    if (Math.abs(avg - mid) < 0.05) return null;
    const A = `${supD(a)}${s}`, B = `${supD(b)}${s}`;
    const opts = [`% abundance of ${A} > % abundance of ${B}`, `% abundance of ${A} = % abundance of ${B}`, `% abundance of ${A} < % abundance of ${B}`, 'Not enough information is provided to determine the relationship.'];
    const right = avg < mid ? opts[0] : opts[2];
    return {
      stem: `The element ${nameOf(s)}, ${s}, has two stable isotopes, ${A} and ${B}. Which statement correctly describes the relationship between the relative abundances of these two isotopes?`,
      right, wrong: opts.filter((o) => o !== right),
      explanation: `The periodic table gives ${s} = ${avg} amu. The two mass numbers are ${a} and ${b}, halfway is ${mid}.\n${avg} is closer to ${avg < mid ? a : b}, so ${avg < mid ? A : B} is the more abundant isotope.\n\nEqual abundances would put the average at ${mid}; with only two isotopes the average is enough to decide.`,
    };
  },
};

const HYPO = [[100, 101], [50, 52], [20, 22], [64, 66], [120, 123], [30, 31]];
const styleAvgMass = {
  id: 'avg-mass', title: 'Average atomic mass from isotope abundances',
  ladder: [
    'You need the weighted-average formula for average atomic mass.',
    'Convert each percent abundance to a decimal.',
    'Multiply each isotope mass by its decimal abundance, then add the products.',
    'Check: the answer must lie between the isotope masses, closer to the more abundant one.',
  ],
  gen(h, p) {
    const [a, b] = p ? [100, 101] : h.pick(HYPO);
    const fa = p ? 30 : h.pick([10, 15, 20, 25, 30, 35, 40, 60, 65, 70, 75, 80, 85, 90]);
    const fb = 100 - fa;
    const avg = (a * fa + b * fb) / 100;
    const d = b - a === 1 ? 1 : 1;
    return {
      stem: `Two isotopes of hypothetical element X exist with abundances of ${fx(fa, 2)}% ${supD(a)}X and ${fx(fb, 2)}% ${supD(b)}X. What is the approximate atomic mass of X (in atomic units, amu)?`,
      right: fx(avg, d), wrong: [fx((a * fb + b * fa) / 100, d), fx((a + b) / 2, d), fx(fa > fb ? a : b, d), fx(fa > fb ? b : a, d)],
      explanation: `Weighted average = ${fx(fa / 100, 2)}(${a}) + ${fx(fb / 100, 2)}(${b}) = ${fx(avg, 2)} amu.\n\nIt lands nearer ${fa > fb ? a : b} because that isotope is more abundant. Swapping the abundances or taking a simple average are the usual errors.`,
    };
  },
};

const ENRICH = [['carbon', 'C', 12, 13], ['boron', 'B', 10, 11], ['lithium', 'Li', 6, 7], ['chlorine', 'Cl', 35, 37], ['nitrogen', 'N', 14, 15], ['uranium', 'U', 235, 238], ['copper', 'Cu', 63, 65]];
const styleEnriched = {
  id: 'enriched-sample', title: 'Picture of an isotope mixture from its percentages',
  ladder: [
    'You need the meaning of percent abundance: the percent of the ATOMS that are each isotope.',
    'For a 10-atom drawing, each 10% is one atom.',
    'Convert each percentage to a number of atoms out of the total shown.',
    'Read the key carefully: which symbol is which isotope.',
  ],
  gen(h, p) {
    const [nm, sy, a, b] = p ? ENRICH[0] : h.pick(ENRICH);
    const pa = p ? 20 : h.pick([10, 20, 30, 40, 60, 70, 80, 90]);
    const na = pa / 10, nb = 10 - na;
    const box = (x, y) => `${x} ${supD(a)}${sy} and ${y} ${supD(b)}${sy} atoms`;
    const pics = {};
    const all = [[na, nb], [nb, na], [5, 5], [0, 10], [10, 0], [na + 1, nb - 1]].filter(([x, y]) => y >= 0 && x <= 10);
    all.forEach(([x, y]) => { pics[box(x, y)] = tenAtoms(x, y); });
    return {
      figure: isoKey(`${supD(a)}${sy}`, `${supD(b)}${sy}`),
      choiceFigs: pics,
      stem: `An enriched sample of ${nm} contains ${fx(pa, 1)}% ${supD(a)}${sy} and ${fx(100 - pa, 1)}% ${supD(b)}${sy}. Which ten-atom drawing shows this sample?`,
      right: box(na, nb), wrong: [box(nb, na), box(5, 5), box(0, 10), box(10, 0), box(na + 1, nb - 1)].filter((x) => !x.includes('-')),
      explanation: `${pa}% of 10 atoms is ${na} atoms of ${supD(a)}${sy}; the other ${100 - pa}% is ${nb} atoms of ${supD(b)}${sy}.\n\nPercent abundance counts atoms, so the drawing must show the same ratio.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// Periodic table: groups, diatomics, element types

const DIATOMIC = ['H', 'N', 'O', 'F', 'Cl', 'Br', 'I'];
const FAMILY = [['The halogens', 17], ['The alkali metals', 1], ['The alkaline earth metals', 2], ['The noble gases', 18], ['The chalcogens', 16]];
const styleGroups = {
  id: 'groups', title: 'Groups of the periodic table, diatomic elements, main-group elements',
  ladder: [
    'You need the group numbers (1-18) and the named families: alkali metals, alkaline earth metals, halogens, noble gases.',
    'The seven diatomic elements are H₂, N₂, O₂, F₂, Cl₂, Br₂ and I₂ (four of them in one group).',
    'Main-group elements are groups 1, 2 and 13-18; transition metals are groups 3-12; lanthanides and actinides sit below the table.',
    'The metal / nonmetal staircase runs through groups 13-16, so some of those groups contain all three kinds.',
  ],
  gen(h, p) {
    const kind = p?.kind ?? h.pick(['diatomic', 'family', 'mixed', 'main', 'group-metal', 'diatomic-el']);
    if (kind === 'diatomic') return { stem: 'Which group number contains the most diatomic molecular elements?', right: 'Group 17', wrong: ['Group 1', 'Group 16', 'Group 18', 'Group 15'], explanation: 'The diatomic elements are H₂, N₂, O₂, F₂, Cl₂, Br₂ and I₂. Four of them (F, Cl, Br, I) are in Group 17.\nGroup 1 has only H₂, Group 16 only O₂, Group 15 only N₂, and the Group 18 noble gases are single atoms.' };
    if (kind === 'diatomic-el') {
      const yes = h.pick(DIATOMIC.filter((x) => x !== 'H'));
      const no = pickN(h, ['P', 'S', 'C', 'Ne', 'Ar', 'Na', 'Si', 'He', 'Se', 'Kr'], 3);
      return { stem: 'Which element exists as diatomic molecules at room temperature?', right: nameOf(yes), wrong: no.map(nameOf), explanation: `${cap(nameOf(yes))} exists as ${yes}₂. The diatomic elements are H₂, N₂, O₂, F₂, Cl₂, Br₂ and I₂. Phosphorus (P₄) and sulfur (S₈) form larger molecules; noble gases are single atoms.` };
    }
    if (kind === 'family') {
      const [f, g] = h.pick(FAMILY);
      return { stem: `${f} are found in group`, right: `${g}.`, wrong: [1, 2, 15, 16, 17, 18].filter((x) => x !== g).map((x) => `${x}.`), explanation: `${f} are Group ${g}. Alkali metals 1, alkaline earth metals 2, chalcogens 16, halogens 17, noble gases 18.` };
    }
    if (kind === 'mixed') {
      const right = h.pick([14, 15]);
      return { stem: 'Which group contains nonmetals, metalloids, and metals?', right: String(right), wrong: ['1', '13', '18', '2', '17'].filter((x) => x !== String(29 - right)), explanation: `Group ${right} runs ${right === 14 ? 'C (nonmetal), Si and Ge (metalloids), Sn and Pb (metals)' : 'N and P (nonmetals), As and Sb (metalloids), Bi (metal)'}. Group 13 has no nonmetal (B is a metalloid), Group 1 is metals except H, Group 18 is all nonmetals.` };
    }
    if (kind === 'main') {
      const right = h.pick(['Mg', 'Na', 'Al', 'Ca', 'Sn', 'Ba', 'K', 'Ga']);
      return { stem: 'What is a main group element?', right, wrong: pickN(h, ['Pu', 'Sc', 'Fe', 'Cu', 'Ni', 'U', 'Ti', 'Zn', 'Cr'], 3), explanation: `${right} is in group ${el(right).group}, one of the main groups (1, 2, 13-18). Transition metals (groups 3-12) and the lanthanides/actinides are not main-group elements.` };
    }
    const g = h.pick([14, 2, 1, 13]);
    const metals = { 14: ['SnCl₂', 'PbO₂', 'SnO₂'], 2: ['MgCl₂', 'CaO', 'BaSO₄'], 1: ['KCl', 'NaF', 'LiBr'], 13: ['AlCl₃', 'Ga₂O₃', 'Al₂S₃'] }[g];
    const traps = { 14: ['CCl₄', 'GeF₄', 'SiO₂', 'ZnCl₂', 'CO₂'], 2: ['ZnCl₂', 'KCl', 'AlCl₃', 'FeO'], 1: ['HCl', 'CuCl', 'AgBr', 'MgO'], 13: ['BF₃', 'ScCl₃', 'FeCl₃', 'NH₃'] }[g];
    return { stem: `Which compound contains a Group ${g} metal?`, right: h.pick(metals), wrong: pickN(h, traps, 3), explanation: `Group ${g} metals: ${{ 14: 'Sn and Pb (C is a nonmetal; Si and Ge are metalloids; Zn is Group 12)', 2: 'Mg, Ca, Sr, Ba (Zn is Group 12; K is Group 1)', 1: 'Li, Na, K, Rb, Cs (H is a nonmetal; Cu and Ag are transition metals)', 13: 'Al, Ga, In (B is a metalloid; Sc and Fe are transition metals)' }[g]}.` };
  },
};

const TYPE_OF = (s) => { const e = el(s); return e.metal === 'metalloid' ? 'metalloid' : e.metal === 'nonmetal' ? 'nonmetal' : 'metal'; };
const styleElementType = {
  id: 'element-type', title: 'Metal, nonmetal or metalloid; alkali, transition, actinide',
  ladder: [
    'You need the layout of the periodic table: the metal/nonmetal staircase and the named blocks and families.',
    'Metals are left of the staircase, nonmetals right of it; the metalloids (B, Si, Ge, As, Sb, Te) touch it.',
    'Transition metals are groups 3-12; the lanthanides and actinides are the two rows set below the table.',
    '"Semiconductor" is a use of metalloids, not a type of element.',
  ],
  gen(h, p) {
    const kind = p?.kind ?? h.pick(['classify', 'statement', 'transition', 'family-el', 'family-el']);
    if (kind === 'classify') {
      const s = p?.s ?? h.pick(['S', 'P', 'Si', 'Ge', 'As', 'Mg', 'Fe', 'Br', 'B', 'Sb', 'Ca', 'Se', 'Al', 'C', 'Sn', 'Te', 'N', 'Na']);
      const t = TYPE_OF(s);
      return { stem: `What is the classification of ${nameOf(s)}?`, right: t, wrong: ['metal', 'metalloid', 'semiconductor', 'nonmetal', 'transition metal'].filter((x) => x !== t), explanation: `${cap(nameOf(s))} (${s}) is in period ${[2, 10, 18, 36, 54, 86].findIndex((x) => el(s).z <= x) + 1}, group ${el(s).group}, ${t === 'metal' ? 'to the left of the staircase line' : t === 'nonmetal' ? 'above and to the right of the staircase line' : 'right on the staircase line'}: a ${t}.\n\n"Semiconductor" is a property metalloids are used for, not an element type.` };
    }
    if (kind === 'statement') {
      const pool = ['Cl', 'O', 'Na', 'P', 'Si', 'Fe', 'S', 'K', 'Ge', 'N', 'Ca', 'Cu', 'B', 'Br', 'Mg', 'C'];
      const pickTrue = h.pick(pool);
      const kinds = ['a transition metal', 'a metal', 'a metalloid', 'a nonmetal', 'an alkali metal', 'a halogen'];
      const truth = (s) => { const e = el(s); const t = TYPE_OF(s); return [t === 'metalloid' ? 'a metalloid' : t === 'nonmetal' ? 'a nonmetal' : 'a metal', e.kind === 'transition metal' ? 'a transition metal' : null, e.group === 1 && s !== 'H' ? 'an alkali metal' : null, e.group === 17 ? 'a halogen' : null].filter(Boolean); };
      const right = `${cap(nameOf(pickTrue))} is ${h.pick(truth(pickTrue))}.`;
      const wrong = [];
      for (const s of shuffled(h, pool.filter((x) => x !== pickTrue))) {
        if (wrong.length >= 4) break;
        const lie = h.pick(kinds.filter((k) => !truth(s).includes(k) && !(k === 'a metal' && truth(s).includes('a transition metal'))));
        wrong.push(`${cap(nameOf(s))} is ${lie}.`);
      }
      return { stem: 'Which statement below is correct?', right, wrong, explanation: `${right}\nThe others misplace their element: check each one's position against the staircase line and the named groups.` };
    }
    if (kind === 'transition') {
      const tm = h.pick(['VO₂', 'FeCl₃', 'CuSO₄', 'TiO₂', 'MnO₂', 'CrCl₃', 'NiO', 'Co(NO₃)₂', 'ZnS']);
      const no = pickN(h, ['NaF', 'AlCl₃', 'BF₃', 'MgO', 'KBr', 'CaCO₃', 'SnCl₄', 'PbO', 'Li₂O', 'GaN'], 3);
      return { stem: 'Which compound below contains a transition metal?', right: tm, wrong: no, explanation: `${tm} contains ${tm.match(/^[A-Z][a-z]?/)[0]}, a transition metal (groups 3-12). The others contain only main-group elements (Sn, Pb, Al and Ga are main-group metals).` };
    }
    const fams = [['an alkali metal', ['K', 'Na', 'Li', 'Rb', 'Cs'], ['Mg', 'Ca', 'V', 'Fe', 'Ag', 'H']], ['an actinide', ['U', 'Th'], ['Rb', 'Mo', 'Ga', 'Sm', 'Ce', 'W']],
      ['an alkaline earth metal', ['Mg', 'Ca', 'Sr', 'Ba'], ['K', 'Na', 'Zn', 'Al', 'Fe']], ['a halogen', ['Cl', 'Br', 'I', 'F'], ['O', 'S', 'Ne', 'N', 'Ar']],
      ['a noble gas', ['Ne', 'Ar', 'Kr', 'Xe'], ['N', 'O', 'Cl', 'H', 'F']], ['a lanthanide', ['Ce', 'Nd', 'Sm', 'Eu', 'Gd'], ['U', 'Th', 'Hf', 'Ba', 'Y']],
      ['a transition metal', ['Fe', 'V', 'Cr', 'Ni', 'Cu', 'Zn', 'Ti'], ['Al', 'Ca', 'Sn', 'Pb', 'Ga', 'K']]];
    const [nm, yes, no] = p ? fams.find((f) => f[0] === p.fam) : h.pick(fams);
    const right = p ? p.right : h.pick(yes);
    return { stem: `Which element is ${nm}?`, right, wrong: p ? p.wrong : pickN(h, no, 3), explanation: `${right} (${nameOf(right)}) is ${nm}. ${{ 'an alkali metal': 'Alkali metals are Group 1 below H.', 'an actinide': 'Actinides are the lower row set below the table (Th through Lr).', 'an alkaline earth metal': 'Alkaline earth metals are Group 2.', 'a halogen': 'Halogens are Group 17.', 'a noble gas': 'Noble gases are Group 18.', 'a lanthanide': 'Lanthanides are the upper row set below the table (Ce through Lu).', 'a transition metal': 'Transition metals are groups 3-12.' }[nm]}` };
  },
};

// ------------------------------------------------------------------------------------------------
// Predicting ionic formulas from the periodic table

const GROUP_Q = { 1: 1, 2: 2, 13: 3, 15: -3, 16: -2, 17: -1 };
const MET = ['Li', 'Na', 'K', 'Rb', 'Cs', 'Mg', 'Ca', 'Sr', 'Ba', 'Al', 'Ga'];
const NON = ['N', 'P', 'O', 'S', 'Se', 'F', 'Cl', 'Br', 'I'];
const ANION_NAME = { N: 'nitride', P: 'phosphide', O: 'oxide', S: 'sulfide', Se: 'selenide', F: 'fluoride', Cl: 'chloride', Br: 'bromide', I: 'iodide' };
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const notNaN = (w) => w !== 'NaN' && w !== 'NaN₂' && w !== 'NaN₃';
const binF = (m, qm, x, qx) => { const g = gcd(qm, -qx); const nm = -qx / g, nx = qm / g; return `${m}${nm > 1 ? nm : ''}${x}${nx > 1 ? nx : ''}`; };
const styleIonFormula = {
  id: 'ion-formula', title: 'Predicting the formula of an ionic compound from the periodic table',
  ladder: [
    'You need the usual ion charges by group: 1 → +1, 2 → +2, 13 → +3, 15 → −3, 16 → −2, 17 → −1.',
    'Write each ion with its charge first.',
    'Combine them so the total positive charge equals the total negative charge (lowest whole-number ratio).',
    'If you are given one compound of an unknown element, use it to work out that element\'s charge first.',
    'Subscripts go after the symbol they count; the metal is written first.',
  ],
  gen(h, p) {
    const kind = p?.kind ?? h.pick(['oxide-to-chloride', 'formula-of', 'combine-z', 'which-ion', 'group-charge', 'plus-one', 'name']);
    const m = p?.m ?? h.pick(MET), x = p?.x ?? h.pick(NON);
    const qm = GROUP_Q[el(m).group], qx = GROUP_Q[el(x).group];
    const right = binF(m, qm, x, qx);
    const alts = (mm, xx) => [binF(mm, 1, xx, -1), binF(mm, 2, xx, -1), binF(mm, 1, xx, -2), binF(mm, 3, xx, -2), binF(mm, 2, xx, -3), binF(mm, 3, xx, -1), binF(mm, 1, xx, -3), binF(mm, 2, xx, -2)].map(sub).filter(notNaN);
    if (kind === 'oxide-to-chloride') {
      const q = p?.q ?? h.pick([1, 2, 3, 4]);
      const [given, ask] = p ? [['O', -2], ['Cl', -1]] : h.pick([[['O', -2], ['Cl', -1]], [['Cl', -1], ['O', -2]], [['O', -2], ['N', -3]], [['F', -1], ['S', -2]], [['S', -2], ['Br', -1]]]);
      const gF = binF('X', q, given[0], given[1]), aF = binF('X', q, ask[0], ask[1]);
      return {
        stem: `If the formula of an ionic ${ANION_NAME[given[0]]} of element X is ${sub(gF)}, what is the formula of the ${ANION_NAME[ask[0]]} of X?`,
        right: sub(aF), wrong: alts('X', ask[0]).concat(sub(`X${ask[0]}${q * 2}`), sub(`X${q > 1 ? q : ''}${ask[0]}`)).filter((w) => w !== sub(aF)),
        explanation: `${ANION_NAME[given[0]]} is ${given[0]}${chg(given[1])}. In ${sub(gF)} the negative total must be cancelled, so each X is X${chg(q)}.\n${ANION_NAME[ask[0]]} is ${ask[0]}${chg(ask[1])}: combine X${chg(q)} with ${ask[0]}${chg(ask[1])} → ${sub(aF)}.`,
      };
    }
    if (kind === 'which-ion') {
      const mm = p?.m ?? h.pick(['Mg', 'Ca', 'Na', 'Al', 'Ba', 'K']);
      const q = GROUP_Q[el(mm).group];
      const ratio = p?.ratio ?? h.pick(q === 1 ? ['MX', 'M2X', 'M3X'] : q === 2 ? ['MX', 'MX2'] : ['MX', 'MX3', 'M2X3']);
      const needQ = { MX: -q, M2X: -2 * q, M3X: -3 * q, MX2: -q / 2, MX3: -q / 3, M2X3: -2 * q / 3 }[ratio];
      const ions = [['Br', -1], ['Cl', -1], ['F', -1], ['S', -2], ['O', -2], ['Se', -2], ['P', -3], ['N', -3], ['C', -4]];
      const yes = ions.filter((i) => i[1] === needQ);
      if (!yes.length) return null;
      const r = h.pick(yes);
      const shown = ratio.replace('M', mm).replace(/(\d)/g, (d) => sub(`X${d}`).slice(1));
      return {
        stem: `${cap(nameOf(mm))} forms an ionic compound with an element with the formula ${shown}. Which ion could be X?`,
        right: `${r[0]}${chg(r[1])}`, wrong: shuffled(h, ions.filter((i) => i[1] !== needQ)).slice(0, 4).map((i) => `${i[0]}${chg(i[1])}`),
        explanation: `${cap(nameOf(mm))} forms ${mm}${chg(q)}. In ${shown} the charges must cancel, so X must be ${needQ}: ${r[0]}${chg(r[1])} works.`,
      };
    }
    if (kind === 'group-charge') {
      const [f, g] = h.pick([['Alkaline earth metals', 2], ['Alkali metals', 1], ['Halogens', 17], ['Group 16 nonmetals', 16], ['Group 13 metals such as aluminum', 13], ['Group 15 nonmetals', 15]]);
      const opts = ['+1 ions.', '+2 ions.', '+3 ions.', '-1 ions.', '-2 ions.', '-3 ions.'];
      const q = GROUP_Q[g];
      const right = `${q > 0 ? '+' : '-'}${Math.abs(q)} ions.`;
      return { stem: `${f} form`, right, wrong: pickN(h, opts.filter((o) => o !== right), 3), explanation: `Group ${g} ${q > 0 ? `atoms lose ${q}` : `atoms gain ${-q}`} electron${Math.abs(q) > 1 ? 's' : ''} to reach a noble-gas configuration: ${right.replace('.', '')}.` };
    }
    if (kind === 'plus-one') {
      const q1 = h.pick(['KCl', 'NaBr', 'Li₂O', 'K₂S', 'NaF', 'Rb₂O']);
      const no = pickN(h, ['MgO', 'NO', 'AlP', 'CaCl₂', 'CO', 'BaS', 'AlN', 'SO₂'], 3);
      return { stem: 'Which compound contains a +1 ion?', right: q1, wrong: no, explanation: `${q1} contains a Group 1 metal, which forms +1 ions. MgO, CaCl₂ and BaS contain +2 ions, AlP and AlN contain Al³⁺, and NO, CO and SO₂ are molecular compounds of two nonmetals with no ions at all.` };
    }
    if (kind === 'combine-z') {
      return {
        stem: `If ${nameOf(m)}, atomic number ${el(m).z}, combines with ${nameOf(x)}, atomic number ${el(x).z}, what is the most likely formula based on your knowledge of the periodic nature of the elements?`,
        right: sub(right), wrong: alts(m, x).filter((w) => w !== sub(right)),
        explanation: `Element ${el(m).z} is in group ${el(m).group}, so it forms ${m}${chg(qm)}; element ${el(x).z} is in group ${el(x).group}, so it forms ${x}${chg(qx)}.\nBalance the charges: ${sub(right)}.`,
      };
    }
    if (kind === 'name') {
      return {
        stem: `What is the formula of ${nameOf(m)} ${ANION_NAME[x]}?`, right: sub(right), wrong: alts(m, x).filter((w) => w !== sub(right)),
        explanation: `The name gives the two ions; their charges come from the periodic table, not from memory of this compound.\n${cap(nameOf(m))} (group ${el(m).group}) → ${m}${chg(qm)}. ${cap(ANION_NAME[x])} (group ${el(x).group}) → ${x}${chg(qx)}.\nBalance the charges: ${sub(right)}.`,
      };
    }
    return {
      stem: `What is the formula for the compound formed when ${/^[aeiou]/.test(nameOf(m)) ? 'an' : 'a'} ${nameOf(m)} ion, ${m}${chg(qm)}, combines with ${/^[aeiou]/.test(ANION_NAME[x]) ? 'an' : 'a'} ${ANION_NAME[x]} ion, ${x}${chg(qx)}?`,
      right: sub(right), wrong: alts(m, x).filter((w) => w !== sub(right)),
      explanation: `Total positive charge must equal total negative charge. ${m}${chg(qm)} and ${x}${chg(qx)} combine in the ratio that cancels: ${sub(right)}.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------

export const TOPICS_T1 = [
  {
    id: 't1-isotopes', acs: 1, sq: 'SQ-1', title: 'Isotopes', sections: ['2-3'],
    styles: [styleIsotopeConcept, styleIsotopePair, stylePNE],
    items: [
      { ref: 'SQ-1', stem: 'Using the models of particles below, which are isotopes of the same element?',
        figure: { kind: 'panels', items: [
          { label: 'particle 1', fig: { kind: 'particles', W: 120, H: 104, species: { N: { parts: [dot(-13, -10, 7, 'hatch'), dot(12, -11, 7, 'hatch'), dot(0, 11, 7, 'hatch'), dot(0, -5, 7, 'bold'), dot(-12, 5, 7, 'bold'), dot(12, 5, 7, 'bold')] }, e: E_DOT }, boxes: [{ items: [{ sp: 'N', n: 1 }, { sp: 'e', n: 3 }], at: [[58,40], [10,10], [108,34], [42,92]] }] } },
          { label: 'particle 2', fig: { kind: 'particles', W: 120, H: 104, species: { N: { parts: [dot(-12, -11, 7, 'hatch'), dot(12, -11, 7, 'hatch'), dot(0, 9, 7, 'hatch'), dot(0, -5, 7, 'bold'), dot(-11, 4, 7, 'bold'), dot(11, 4, 7, 'bold')] }, e: E_DOT }, boxes: [{ items: [{ sp: 'N', n: 1 }, { sp: 'e', n: 2 }], at: [[58,32], [20,6], [49,85]] }] } },
          { label: 'particle 3', fig: { kind: 'particles', W: 120, H: 104, species: { N: { parts: [dot(0, -14, 7, 'hatch'), dot(-13, -6, 7, 'hatch'), dot(12, -6, 7, 'hatch'), dot(0, 13, 7, 'hatch'), dot(0, 0, 7, 'bold'), dot(-12, 9, 7, 'bold'), dot(12, 8, 7, 'bold')] }, e: E_DOT }, boxes: [{ items: [{ sp: 'N', n: 1 }, { sp: 'e', n: 3 }], at: [[53,36], [14,12], [107,31], [43,81]] }] } },
          { label: 'particle 4', fig: { kind: 'particles', W: 120, H: 104, species: { N: { parts: [dot(-12, -6, 7, 'hatch'), dot(12, -6, 7, 'hatch'), dot(0, 14, 7, 'hatch'), dot(0, -14, 7, 'bold'), dot(0, 0, 7, 'bold'), dot(-11, 9, 7, 'bold'), dot(11, 8, 7, 'bold')] }, e: E_DOT }, boxes: [{ items: [{ sp: 'N', n: 1 }, { sp: 'e', n: 2 }], at: [[51,38], [10,17], [108,36]] }] } },
          { fig: KEY_PANEL },
        ] },
        choices: ['particle 1 and particle 2', 'particle 1 and particle 3', 'particle 2 and particle 4', 'particle 3 and particle 4'], answer: 'B', style: 'isotope-concept',
        explanation: 'Isotopes have the same number of protons and different numbers of neutrons; electrons do not matter.\nParticles 1, 2 and 3 have 3 protons (same element). Particles 1 and 2 both have 3 neutrons (same mass), so they are not isotopes: particle 2 is just an ion of particle 1. Particle 3 has 4 neutrons, so 1 and 3 (or 2 and 3) are isotopes. Particle 4 has 4 protons: a different element.' },
      { ref: 'PQ-1', stem: 'Which term best describes the relation of hydrogen (¹H) to deuterium (²H)?', choices: ['allotropes', 'isomers', 'isotopes', 'polymers'], answer: 'C', style: 'isotope-concept', explanation: '¹H and ²H are both hydrogen (1 proton) with 0 and 1 neutrons: isotopes.\nAllotropes are different forms of an element (O₂/O₃), isomers are compounds with the same formula, polymers are long chains.' },
      { ref: 'PQ-2', stem: 'Which pair represents isotopes?', choices: ['⁵⁴₂₄Cr and ⁵⁴₂₆Fe', '²³⁵₉₂U and ²³⁸₉₂U', '¹¹⁶₄₈Cd and ¹¹⁶₅₀Sn', '²³⁹₉₃Np and ²³⁹₉₄Pu'], answer: 'B', style: 'isotope-pair', explanation: 'Isotopes have the same atomic number and different mass numbers: ²³⁵₉₂U and ²³⁸₉₂U are both uranium (Z = 92) with 143 and 146 neutrons.\nThe other pairs share a mass number but have different atomic numbers: different elements.' },
      { ref: 'PQ-3', stem: 'A pair of isotopes has', choices: ['the same number of protons and a different number of neutrons.', 'the same number of protons and neutrons but a different number of electrons.', 'the same number of protons and the same number of neutrons.', 'the same number of neutrons and the same number of electrons.'], answer: 'A', style: 'isotope-concept', p: { kind: 'define' } },
      { ref: 'PQ-4', stem: 'How many neutrons are in ¹⁴₆C?', choices: ['6', '7', '8', '20'], answer: 'C', style: 'pne', p: { s: 'C', A: 14, mode: 'neutrons', q: 0 } },
    ],
  },
  {
    id: 't1-nuclear-symbols', acs: 1, sq: 'SQ-2', title: 'Nuclear symbols and the structure of the atom', sections: ['2-3'],
    styles: [stylePNE, styleWhichElement, styleAtomStatements],
    items: [
      { ref: 'SQ-2', stem: 'An atom of strontium-90, ⁹⁰₃₈Sr, contains', choices: ['38 electrons, 38 protons, 52 neutrons.', '38 electrons, 38 protons, 90 neutrons.', '52 electrons, 52 protons, 38 neutrons.', '52 electrons, 38 protons, 38 neutrons.'], answer: 'A', style: 'pne', p: { s: 'Sr', A: 90, mode: 'atom' } },
      { ref: 'PQ-5', stem: 'In all neutral atoms, there are equal numbers of', choices: ['protons and neutrons.', 'positrons and electrons.', 'neutrons and electrons.', 'electrons and protons.'], answer: 'D', style: 'atom-statements', p: { kind: 'equal' } },
      { ref: 'PQ-6', stem: 'Which element is represented by ⁵⁶₂₄X?', choices: ['iron', 'germanium', 'barium', 'chromium'], answer: 'D', style: 'which-element', p: { s: 'Cr', A: 56 } },
      { ref: 'PQ-7', stem: 'Which statement is true?', choices: ['The nucleus of an atom contains neutrons and electrons.', 'The atomic number of an element is the number of protons in one atom.', 'The mass number of an atom is the number of protons in the nucleus plus the number of electrons outside.', 'The number of electrons outside the nucleus is the same as the number of neutrons in the nucleus.'], answer: 'B', style: 'atom-statements', explanation: 'The atomic number is the number of protons. The nucleus holds protons and neutrons (not electrons); the mass number counts protons + neutrons; electrons equal protons in a neutral atom, not neutrons.' },
    ],
  },
  {
    id: 't1-ion-counts', acs: 1, sq: 'SQ-3', title: 'Ions: atomic number, charge and neutrons', sections: ['2-3'],
    styles: [styleIonZ, styleMostNeutrons, stylePNE],
    items: [
      { ref: 'SQ-3', stem: 'What is the atomic number for an ion that has a charge of +1 and contains 18 electrons?', choices: ['17', '18', '19', '20'], answer: 'C', style: 'ion-z', p: { s: 'K', q: 1, ask: 'z' } },
      { ref: 'PQ-8', stem: 'Which atom has the most neutrons?', choices: ['neon-20', 'phosphorus-32', 'chlorine-35', 'sulfur-35'], answer: 'D', style: 'most-neutrons', p: { list: [['Ne', 20], ['P', 32], ['Cl', 35], ['S', 35]] } },
      { ref: 'PQ-9', stem: 'How many neutrons are in ³⁷₁₇Cl⁻?', choices: ['17', '20', '21', '37'], answer: 'B', style: 'pne', p: { s: 'Cl', A: 37, mode: 'neutrons', q: -1 } },
    ],
  },
  {
    id: 't1-ion-electrons', acs: 1, sq: 'SQ-4', title: 'Protons, neutrons and electrons in ions; isoelectronic species', sections: ['2-3'],
    styles: [stylePNE, styleIsoelectronic, styleAtomStatements],
    items: [
      { ref: 'SQ-4', stem: 'How many protons (p⁺), neutrons (n°), and electrons (e⁻) are present in ⁴⁷₂₂Ti³⁺?', choices: ['22 p⁺, 25 n°, 19 e⁻', '22 p⁺, 25 n°, 25 e⁻', '25 p⁺, 22 n°, 19 e⁻', '25 p⁺, 22 n°, 25 e⁻'], answer: 'A', style: 'pne', p: { s: 'Ti', A: 47, mode: 'ion', q: 3 } },
      { ref: 'PQ-10', stem: 'Which pair of particles has the same number of electrons?', choices: ['F⁻, Mg²⁺', 'Ne, Ar', 'Br⁻, Se', 'Al³⁺, P³⁻'], answer: 'A', style: 'isoelectronic', explanation: 'Electrons = Z − charge. F⁻: 9 + 1 = 10; Mg²⁺: 12 − 2 = 10. Same.\nNe 10 vs Ar 18; Br⁻ 36 vs Se 34; Al³⁺ 10 vs P³⁻ 18.' },
      { ref: 'PQ-11', stem: 'Which ion has twenty-six electrons?', choices: ['Cr²⁺', 'Fe²⁺', 'Ni²⁺', 'Cu²⁺'], answer: 'C', style: 'isoelectronic', p: { kind: 'count', s: 'Ni', q: 2, wrong: ['Cr²⁺', 'Fe²⁺', 'Cu²⁺'] } },
      { ref: 'PQ-12', stem: 'A sodium ion differs from a sodium atom in that the sodium ion', choices: ['has fewer electrons.', 'is an isotope of sodium.', 'exists only in solution.', 'has a negative charge on its nucleus.'], answer: 'A', style: 'atom-statements', explanation: 'Na⁺ has the same nucleus as Na (11 protons) but one fewer electron: cations form by losing electrons.\nAn ion is not an isotope (that would be different neutrons), ions exist in solids too, and a nucleus is always positive.' },
      { ref: 'PQ-13', stem: 'Which ion has the same number of electrons as an argon atom?', choices: ['Mg²⁺', 'Cl⁻', 'Ne', 'Na⁺'], answer: 'B', style: 'isoelectronic', explanation: 'Argon has 18 electrons. Cl⁻: 17 + 1 = 18. Mg²⁺ and Na⁺ have 10 (like neon), and Ne is a neutral atom with 10.' },
    ],
  },
  {
    id: 't1-abundance', acs: 1, sq: 'SQ-5', title: 'Isotope abundance from the average atomic mass', sections: ['2-3'],
    styles: [styleAbundance, styleOtherIsotope],
    items: [
      { ref: 'SQ-5', stem: 'Chlorine occurs naturally as a mixture of two isotopes with atomic masses of 34.97 amu and 36.97 amu. What are the relative abundances of these isotopes?', choices: ['24% and 76%', '50% and 50%', '76% and 24%', '95% and 5%'], answer: 'C', style: 'abundance', p: { s: 'Cl', d: 0, style: 'plain' } },
      { ref: 'PQ-14', stem: 'Bromine has two naturally occurring isotopes. The most abundant isotope (50.69%) is ⁷⁹₃₅Br of mass 78.9183 amu. What is the other isotope?', choices: ['⁷⁹₃₆Br', '⁸¹₃₆Br', '⁸⁰₃₅Br', '⁸¹₃₅Br'], answer: 'D', style: 'other-isotope', p: { s: 'Br' } },
    ],
  },
  {
    id: 't1-avg-mass', acs: 1, sq: 'SQ-6', title: 'Average atomic mass and relative abundance', sections: ['2-3'],
    styles: [styleAbundanceCompare, styleAvgMass, styleEnriched, styleAbundance],
    items: [
      { ref: 'SQ-6', stem: 'The element thallium, Tl, has two stable isotopes, ²⁰³Tl and ²⁰⁵Tl. Which statement correctly describes the relationship between the relative abundances of these two isotopes?', choices: ['% abundance of ²⁰³Tl > % abundance of ²⁰⁵Tl', '% abundance of ²⁰³Tl = % abundance of ²⁰⁵Tl', '% abundance of ²⁰³Tl < % abundance of ²⁰⁵Tl', 'Not enough information is provided to determine the relationship.'], answer: 'C', style: 'abundance-compare', p: { s: 'Tl' } },
      { ref: 'PQ-15', stem: 'Two isotopes of hypothetical element X exist with abundances of 30.00% ¹⁰⁰X and 70.00% ¹⁰¹X. What is the approximate atomic mass of X (in atomic units, amu)?', choices: ['100.3', '100.5', '100.7', '101.0'], answer: 'C', style: 'avg-mass', p: {} },
      { ref: 'PQ-16', stem: 'An enriched sample of carbon contains 20.0% ¹²C and 80.0% ¹³C. Which figure shows this sample?', figure: isoKey('¹²C', '¹³C'), choiceFigures: [tenAtoms(8, 2), tenAtoms(5, 5), tenAtoms(2, 8), tenAtoms(0, 10)], choices: ['8 ¹²C and 2 ¹³C atoms', '5 ¹²C and 5 ¹³C atoms', '2 ¹²C and 8 ¹³C atoms', '0 ¹²C and 10 ¹³C atoms'], answer: 'C', style: 'enriched-sample', p: {} },
      { ref: 'PQ-17', stem: 'Lithium has two naturally occurring isotopes, ⁶Li and ⁷Li, with masses of 6.015 amu and 7.016 amu, respectively. What is the relative abundance of each isotope?', choices: ['⁶Li = 7.49 % and ⁷Li = 92.51 %', '⁶Li = 25.31 % and ⁷Li = 74.69 %', '⁶Li = 46.16 % and ⁷Li = 53.84 %', '⁶Li = 92.51 % and ⁷Li = 7.49 %'], answer: 'A', style: 'abundance', p: { s: 'Li', d: 2, style: 'labelled' } },
    ],
  },
  {
    id: 't1-groups', acs: 1, sq: 'SQ-7', title: 'Groups of the periodic table and diatomic elements', sections: ['2-5'],
    styles: [styleGroups],
    items: [
      { ref: 'SQ-7', stem: 'Which group number contains the most diatomic molecular elements?', choices: ['Group 1', 'Group 16', 'Group 17', 'Group 18'], answer: 'C', style: 'groups', p: { kind: 'diatomic' } },
      { ref: 'PQ-18', stem: 'Which group contains nonmetals, metalloids, and metals?', choices: ['1', '13', '15', '18'], answer: 'C', style: 'groups', explanation: 'Group 15 runs N and P (nonmetals), As and Sb (metalloids), Bi (metal). Group 13 starts with boron, a metalloid, and has no nonmetal; Group 1 is metals (plus H); Group 18 is all nonmetals.' },
      { ref: 'PQ-19', stem: 'What is a main group element?', choices: ['Pu', 'Mg', 'Sc', 'Fe'], answer: 'B', style: 'groups', explanation: 'Mg is in Group 2, a main group (1, 2, 13-18). Sc and Fe are transition metals and Pu is an actinide.' },
      { ref: 'PQ-20', stem: 'The halogens are found in group', choices: ['1.', '15.', '17.', '18.'], answer: 'C', style: 'groups', explanation: 'The halogens (F, Cl, Br, I) are Group 17. Group 1 is the alkali metals, 15 the nitrogen family, 18 the noble gases.' },
      { ref: 'PQ-21', stem: 'Which compound contains a Group 14 metal?', choices: ['CCl₄', 'SnCl₂', 'GeF₄', 'ZnCl₂'], answer: 'B', style: 'groups', explanation: 'Tin is a Group 14 metal. Carbon is a Group 14 nonmetal, germanium a Group 14 metalloid, and zinc is in Group 12.' },
    ],
  },
  {
    id: 't1-element-types', acs: 1, sq: 'SQ-8', title: 'Metals, nonmetals, metalloids and element families', sections: ['2-5'],
    styles: [styleElementType],
    items: [
      { ref: 'SQ-8', stem: 'What is the classification of sulfur?', choices: ['metal', 'metalloid', 'semiconductor', 'nonmetal'], answer: 'D', style: 'element-type', p: { kind: 'classify', s: 'S' } },
      { ref: 'PQ-22', stem: 'Which statement below is correct?', choices: ['Chlorine is a transition metal.', 'Oxygen is a metal.', 'Sodium is a metalloid.', 'Phosphorous is a nonmetal.'], answer: 'D', style: 'element-type', explanation: 'Phosphorus sits right of the staircase line: a nonmetal. Chlorine is a halogen (nonmetal), oxygen a nonmetal, sodium an alkali metal.' },
      { ref: 'PQ-23', stem: 'Which compound below contains a transition metal?', choices: ['NaF', 'AlCl₃', 'VO₂', 'BF₃'], answer: 'C', style: 'element-type', explanation: 'Vanadium (V) is a transition metal (Group 5). Na, Al and B are main-group elements.' },
      { ref: 'PQ-24', stem: 'Which element is an alkali metal?', choices: ['K', 'Mg', 'V', 'Fe'], answer: 'A', style: 'element-type', p: { kind: 'family-el', fam: 'an alkali metal', right: 'K', wrong: ['Mg', 'V', 'Fe'] } },
      { ref: 'PQ-25', stem: 'Which element is an actinide?', choices: ['Rb', 'U', 'Mo', 'Ga'], answer: 'B', style: 'element-type', p: { kind: 'family-el', fam: 'an actinide', right: 'U', wrong: ['Rb', 'Mo', 'Ga'] } },
    ],
  },
  {
    id: 't1-ion-formulas', acs: 1, sq: 'SQ-9', title: 'Predicting ionic formulas (aluminum sulfide type)', sections: ['2-4', '2-6'],
    styles: [styleIonFormula],
    items: [
      { ref: 'SQ-9', stem: 'If the formula of an ionic oxide of element X is X₂O₃, what is the formula of the chloride of X?', choices: ['XCl₃', 'XCl', 'X₃Cl', 'XCl₆'], answer: 'A', style: 'ion-formula', p: { kind: 'oxide-to-chloride', q: 3 } },
      { ref: 'PQ-26', stem: 'Magnesium forms an ionic compound with an element with the formula MgX. Which ion could be X?', choices: ['Br⁻', 'P³⁻', 'C⁴⁻', 'S²⁻'], answer: 'D', style: 'ion-formula', explanation: 'Magnesium forms Mg²⁺. In MgX one X must cancel +2, so X is a 2− ion: S²⁻.' },
      { ref: 'PQ-27', stem: 'Alkaline earth metals form', choices: ['+1 ions.', '+2 ions.', '+3 ions.', '-1 ions.'], answer: 'B', style: 'ion-formula', explanation: 'Alkaline earth metals are Group 2: they lose their two valence electrons to form +2 ions.' },
      { ref: 'PQ-28', stem: 'Which compound contains a +1 ion?', choices: ['MgO', 'KCl', 'NO', 'AlP'], answer: 'B', style: 'ion-formula', explanation: 'K is Group 1: K⁺. MgO has Mg²⁺, AlP has Al³⁺, and NO is a molecular compound of two nonmetals with no ions.' },
      { ref: 'PQ-29', stem: 'What is the formula for the compound formed when an aluminum ion, Al³⁺, combines with an oxide ion, O²⁻?', choices: ['AlO', 'Al₂O₃', 'Al₃O₂', 'AlO₂'], answer: 'B', style: 'ion-formula', p: { kind: 'ions', m: 'Al', x: 'O' } },
      { ref: 'PQ-30', stem: 'If gallium, atomic number 31, combines with selenium, atomic number 34, what is the most likely formula based on your knowledge of the periodic nature of the elements?', choices: ['GaSe', 'GaSe₂', 'Ga₂Se', 'Ga₂Se₃'], answer: 'D', style: 'ion-formula', p: { kind: 'combine-z', m: 'Ga', x: 'Se' } },
    ],
  },
];
