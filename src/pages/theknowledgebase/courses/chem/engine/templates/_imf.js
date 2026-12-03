// Substance data for the Chapter 10 (Intermolecular Forces) generators. Boiling and melting points are the
// ordinary handbook values at 1 atm, rounded to the degree. Nothing here is invented to make a question work:
// a ranking question only uses a combination whose order is BOTH what the intermolecular-force rules predict AND
// what the real boiling points say, and the test file checks that over every pair.

/** type: 'nonpolar' (dispersion only), 'polar' (adds dipole-dipole), 'hbond' (adds hydrogen bonding), 'ionic' (a lattice, not an IMF). */
const S = (f, name, M, bp, type, extra = {}) => ({ f, name, M, bp, type, ...extra });

export const SUBSTANCES = [
  // noble gases and simple nonpolar molecules
  S('He', 'helium', 4.003, -269, 'nonpolar', { family: 'noble' }),
  S('Ne', 'neon', 20.18, -246, 'nonpolar', { family: 'noble' }),
  S('Ar', 'argon', 39.95, -186, 'nonpolar', { family: 'noble' }),
  S('Kr', 'krypton', 83.80, -153, 'nonpolar', { family: 'noble' }),
  S('Xe', 'xenon', 131.3, -108, 'nonpolar', { family: 'noble' }),
  S('H₂', 'hydrogen', 2.016, -253, 'nonpolar'),
  S('N₂', 'nitrogen', 28.01, -196, 'nonpolar'),
  S('O₂', 'oxygen', 32.00, -183, 'nonpolar'),
  S('F₂', 'fluorine', 38.00, -188, 'nonpolar', { family: 'halogen' }),
  S('Cl₂', 'chlorine', 70.90, -34, 'nonpolar', { family: 'halogen' }),
  S('Br₂', 'bromine', 159.8, 59, 'nonpolar', { family: 'halogen', mp: -7 }),
  S('I₂', 'iodine', 253.8, 184, 'nonpolar', { family: 'halogen', mp: 114 }),
  // group 14 hydrides and alkanes (nonpolar)
  S('CH₄', 'methane', 16.04, -162, 'nonpolar', { family: 'alkane' }),
  S('SiH₄', 'silane', 32.12, -112, 'nonpolar'),
  S('GeH₄', 'germane', 76.7, -88, 'nonpolar'),
  S('SnH₄', 'stannane', 122.7, -52, 'nonpolar'),
  S('C₂H₆', 'ethane', 30.07, -89, 'nonpolar', { family: 'alkane' }),
  S('C₃H₈', 'propane', 44.10, -42, 'nonpolar', { family: 'alkane' }),
  S('C₄H₁₀', 'butane', 58.12, -1, 'nonpolar', { family: 'alkane' }),
  S('C₅H₁₂', 'pentane', 72.15, 36, 'nonpolar', { family: 'alkane', mp: -130 }),
  S('C₆H₁₄', 'hexane', 86.18, 69, 'nonpolar', { family: 'alkane', mp: -95 }),
  S('C₈H₁₈', 'octane', 114.2, 126, 'nonpolar', { family: 'alkane', mp: -57 }),
  S('CF₄', 'carbon tetrafluoride', 88.00, -128, 'nonpolar'),
  S('CCl₄', 'carbon tetrachloride', 153.8, 77, 'nonpolar', { mp: -23 }),
  S('CS₂', 'carbon disulfide', 76.14, 46, 'nonpolar', { mp: -112 }),
  S('SiCl₄', 'silicon tetrachloride', 169.9, 58, 'nonpolar', { mp: -69 }),
  // polar molecules without hydrogen bonding
  S('CO', 'carbon monoxide', 28.01, -192, 'polar'),
  S('NO', 'nitric oxide', 30.01, -152, 'polar'),
  S('HCl', 'hydrogen chloride', 36.46, -85, 'polar', { family: 'hhalide' }),
  S('HBr', 'hydrogen bromide', 80.91, -67, 'polar', { family: 'hhalide' }),
  S('HI', 'hydrogen iodide', 127.9, -35, 'polar', { family: 'hhalide' }),
  S('ICl', 'iodine monochloride', 162.4, 97, 'polar'),
  S('H₂S', 'hydrogen sulfide', 34.08, -60, 'polar'),
  S('SO₂', 'sulfur dioxide', 64.07, -10, 'polar'),
  S('PH₃', 'phosphine', 34.00, -88, 'polar'),
  S('CH₃F', 'fluoromethane', 34.03, -78, 'polar'),
  S('CH₃Cl', 'chloromethane', 50.49, -24, 'polar'),
  S('CH₃Br', 'bromomethane', 94.94, 4, 'polar'),
  S('CH₂Cl₂', 'dichloromethane', 84.93, 40, 'polar', { mp: -97 }),
  S('CH₃OCH₃', 'dimethyl ether', 46.07, -25, 'polar'),
  S('(CH₃)₂CO', 'acetone', 58.08, 56, 'polar', { mp: -95 }),
  S('(C₂H₅)₂O', 'diethyl ether', 74.12, 35, 'polar', { mp: -116 }),
  S('(CH₃)₃N', 'trimethylamine', 59.11, 3, 'polar'),
  S('PCl₃', 'phosphorus trichloride', 137.3, 76, 'polar', { mp: -94 }),
  // molecules with H on N, O or F
  S('HF', 'hydrogen fluoride', 20.01, 20, 'hbond', { family: 'hhalide' }),
  S('H₂O', 'water', 18.02, 100, 'hbond', { mp: 0 }),
  S('NH₃', 'ammonia', 17.03, -33, 'hbond'),
  S('H₂O₂', 'hydrogen peroxide', 34.01, 150, 'hbond', { mp: 0 }),
  S('CH₃OH', 'methanol', 32.04, 65, 'hbond', { mp: -98 }),
  S('C₂H₅OH', 'ethanol', 46.07, 78, 'hbond', { mp: -114 }),
  S('C₃H₇OH', '1-propanol', 60.10, 97, 'hbond', { mp: -126 }),
  S('C₄H₉OH', '1-butanol', 74.12, 118, 'hbond', { mp: -90 }),
  S('CH₃NH₂', 'methylamine', 31.06, -6, 'hbond'),
  S('CH₃COOH', 'acetic acid', 60.05, 118, 'hbond', { mp: 17 }),
  // ionic compounds (melting and boiling break the lattice, not IMFs)
  S('NaCl', 'sodium chloride', 58.44, 1413, 'ionic', { mp: 801 }),
  S('KBr', 'potassium bromide', 119.0, 1435, 'ionic', { mp: 734 }),
  S('LiF', 'lithium fluoride', 25.94, 1676, 'ionic', { mp: 845 }),
  S('NaF', 'sodium fluoride', 41.99, 1704, 'ionic', { mp: 993 }),
  S('MgO', 'magnesium oxide', 40.30, 3600, 'ionic', { mp: 2852 }),
];

export const bySymbol = (f) => SUBSTANCES.find((s) => s.f === f);
export const molecular = SUBSTANCES.filter((s) => s.type !== 'ionic');

export const TYPE_RANK = { nonpolar: 0, polar: 1, hbond: 2, ionic: 3 };
export const FORCE_LIST = {
  nonpolar: 'dispersion forces only',
  polar: 'dispersion forces and dipole-dipole attractions',
  hbond: 'dispersion forces, dipole-dipole attractions and hydrogen bonding',
  ionic: 'ionic bonds (a lattice of ions, not an intermolecular force at all)',
};
export const STRONGEST = { nonpolar: 'dispersion forces', polar: 'dipole-dipole attractions', hbond: 'hydrogen bonding', ionic: 'ionic bonding' };

/**
 * Which of two substances should have the higher boiling point, by the rules a first-term student is taught? Returns the
 * winner and the reason, or null when the rules do not decide it (similar type and similar size, or a large substance
 * with weaker forces against a small one with stronger forces).
 */
export function predict(a, b) {
  const ra = TYPE_RANK[a.type];
  const rb = TYPE_RANK[b.type];
  if (ra === rb) {
    if (a.type === 'ionic') return null;
    const r = Math.log(a.M / b.M);
    if (Math.abs(r) < 0.25) return null;
    const [w, l] = r > 0 ? [a, b] : [b, a];
    return { winner: w, loser: l, kind: 'size', reason: `both have ${FORCE_LIST[a.type]}, but ${w.f} is larger (${w.M.toFixed(1)} g/mol against ${l.M.toFixed(1)}), so its electron cloud is more polarizable and its dispersion forces are stronger` };
  }
  const [hi, lo] = ra > rb ? [a, b] : [b, a];
  if (hi.type === 'ionic') return { winner: hi, loser: lo, kind: 'ionic', reason: `${hi.f} is an ionic solid held by ionic bonds, which are far stronger than any intermolecular force` };
  if (hi.M < lo.M * 0.5) return null;
  return { winner: hi, loser: lo, kind: 'type', reason: `${hi.f} has ${FORCE_LIST[hi.type]} while ${lo.f} has ${FORCE_LIST[lo.type]}, and the molar masses (${hi.M.toFixed(1)} and ${lo.M.toFixed(1)} g/mol) are not far apart` };
}

/** True when `predict` agrees with the real boiling points. */
export const agrees = (a, b) => {
  const p = predict(a, b);
  return !!p && (p.winner.bp > p.loser.bp);
};

/** Room-temperature state (25 °C, 1 atm) from the boiling point and, when the boiling point is above 25 °C, the melting point. */
export function stateAt25(s) {
  if (s.bp < 25) return 'gas';
  if (s.mp === undefined) return null;
  return s.mp > 25 ? 'solid' : 'liquid';
}

export const HYDRIDE_GROUPS = [
  { group: 14, members: [['CH₄', 16.04, -162], ['SiH₄', 32.12, -112], ['GeH₄', 76.7, -88], ['SnH₄', 122.7, -52]], anomaly: null },
  { group: 15, members: [['NH₃', 17.03, -33], ['PH₃', 34.00, -88], ['AsH₃', 77.95, -62], ['SbH₃', 124.8, -17]], anomaly: 'NH₃' },
  { group: 16, members: [['H₂O', 18.02, 100], ['H₂S', 34.08, -60], ['H₂Se', 80.98, -41], ['H₂Te', 129.6, -2]], anomaly: 'H₂O' },
  { group: 17, members: [['HF', 20.01, 20], ['HCl', 36.46, -85], ['HBr', 80.91, -67], ['HI', 127.9, -35]], anomaly: 'HF' },
];

/** Isomers: real boiling points. More branching means a more compact molecule, less surface contact, lower boiling point. */
export const ISOMER_FAMILIES = [
  { formula: 'C₄H₁₀', members: [['butane', 'the straight chain', -1], ['isobutane (2-methylpropane)', 'one branch', -12]] },
  { formula: 'C₅H₁₂', members: [['pentane', 'the straight chain', 36], ['isopentane (2-methylbutane)', 'one branch', 28], ['neopentane (2,2-dimethylpropane)', 'a compact, almost spherical shape', 10]] },
  { formula: 'C₆H₁₄', members: [['hexane', 'the straight chain', 69], ['3-methylpentane', 'one branch', 63], ['2,2-dimethylbutane', 'a compact, heavily branched shape', 50]] },
  // Larger families (CRC boiling points, °C). The template draws two or three members that are at least 6 °C apart.
  { formula: 'C₆H₁₄', members: [['hexane', 'the straight chain', 69], ['2-methylpentane', 'one methyl branch near the end of the chain', 60], ['2,3-dimethylbutane', 'two methyl branches', 58], ['2,2-dimethylbutane', 'two methyl branches on the same carbon, the most compact shape', 50]] },
  { formula: 'C₇H₁₆', members: [['heptane', 'the straight chain', 98], ['2-methylhexane', 'one methyl branch', 90], ['2,2-dimethylpentane', 'two methyl branches on the same carbon', 79]] },
  { formula: 'C₈H₁₈', members: [['octane', 'the straight chain', 126], ['2-methylheptane', 'one methyl branch', 118], ['2,2,4-trimethylpentane (isooctane)', 'three methyl branches, a compact shape', 99]] },
];

/** Families of substances of nearly the same molar mass whose boiling points differ because their forces do. */
export const MATCH_FAMILIES = [
  ['C₃H₈', 'CH₃OCH₃', 'C₂H₅OH'],
  ['C₄H₁₀', '(CH₃)₂CO', 'C₃H₇OH'],
  ['O₂', 'H₂S', 'CH₃OH'],
  ['SiH₄', 'CH₃F', 'H₂O₂'],
];
