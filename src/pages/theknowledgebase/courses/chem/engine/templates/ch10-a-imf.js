// Chapter 10, section 10-2 "Intermolecular Forces". Built 2026-11-30 for the ACS final.
// Walked from AcademiQ ch10-intermolecular-forces.md §10-1 and §10-2:
//   phase = competition between IMFs and kinetic energy; heating adds KE                    -> ke-vs-imf-phase
//   dipole-dipole (HCl vs F₂: 188 K against 85 K); dispersion (F₂ and Cl₂ gases, Br₂ liquid,
//     I₂ solid; polarizability; CH₄ < SiH₄ < GeH₄ < SnH₄; pentane isomers; N₂ vs CO; ICl vs Br₂)
//                                                                                          -> force-types, dispersion-*, bp-*, isomer-shape, state-at-room-temperature
//   hydrogen bonding = H on N, O or F; hydride boiling points; propane / dimethyl ether /
//     ethanol; ethane vs methylamine; ~410-460 kJ/mol covalent against 0.5-40 kJ/mol IMF    -> h-bond-requirement, hydride-trends, match-boiling-points, bond-vs-imf
// ACS guide (layer 3): SQ-7/8 (H-bond picture; NaCl, Br₂, ICl order), PQ-18..23 (which exhibit dipole-dipole,
// forces in ethanol, Br₂ vs Cl₂, LiF/HCl/HF/F₂ order). The ionic compounds enter the ranking items because the
// ACS guide ranks them against molecular substances; chapter 7 taught what ionic bonding is.
//
// Every ranking is built from _imf.js, where a pair is only used if the textbook rules AND the real boiling
// points agree. The data model is substances with a type, a molar mass and a real boiling point.

import { registerChemTemplate } from '../generator.js';
import { sig, shuffled, pickN, minusFixed } from './_gases.js';
import { SUBSTANCES, molecular, bySymbol, TYPE_RANK, FORCE_LIST, STRONGEST, predict, agrees, HYDRIDE_GROUPS, ISOMER_FAMILIES, MATCH_FAMILIES, stateAt25 } from './_imf.js';

const CH = 'chem1-08-states-of-matter';
const register = (t) => registerChemTemplate(Object.assign({}, t, { generate: minusFixed(t.generate) }));
const nm = (s) => `${s.name} (${s.f})`;
const cap = (s) => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
const ALL_FORCES = [
  'dispersion forces only',
  'dispersion forces and dipole-dipole attractions',
  'dispersion forces, dipole-dipole attractions and hydrogen bonding',
  'dispersion forces and ion-dipole attractions',
];

// ---------------------------------------------------------------------------
// Which forces does a substance have?
// ---------------------------------------------------------------------------
register({
  id: 'chem1-10-imf-force-types',
  mental: true,
  chapterId: CH,
  section: '10-2',
  band: 2,
  name: 'Which intermolecular forces act in a substance, and which is the strongest',
  concepts: ['intermolecular-force-types', 'hydrogen-bonding', 'intermolecular-vs-intramolecular'],
  generate: (rng, h) => {
    const kind = h.pick(['list-forces', 'list-forces', 'strongest-force', 'only-dispersion', 'dipole-not-hbond', 'can-hbond']);
    const mol = molecular;
    if (kind === 'list-forces') {
      const s = h.pick(mol);
      const right = FORCE_LIST[s.type];
      return {
        variant: `${kind}-${s.type}`,
        stem: `Which intermolecular forces are present in a pure sample of ${nm(s)}?`,
        ...h.choices(right, ALL_FORCES.filter((f) => f !== right).map((f) => ({ value: f, error: f.includes('ion-dipole') ? 'ion-dipole-applied-to-a-pure-molecular-substance' : TYPE_RANK[s.type] > ALL_FORCES.indexOf(f) ? 'left-out-a-force' : 'added-a-force-that-is-not-there', why: f.includes('ion-dipole') ? 'ion-dipole attractions need ions, and a pure molecular substance has none' : TYPE_RANK[s.type] > ALL_FORCES.indexOf(f) ? `${s.f} has more kinds of intermolecular force than this` : `${s.f} does not have this: ${s.type === 'nonpolar' ? 'it is nonpolar, so there is no dipole-dipole attraction' : 'it has no H on N, O or F, so there is no hydrogen bonding'}` }))),
        explanation: `Every substance has dispersion forces. ${s.type === 'nonpolar' ? `${s.f} is nonpolar, so dispersion forces are all there is.` : s.type === 'polar' ? `${s.f} is polar, so molecules also attract through dipole-dipole forces. It has no H bonded to N, O or F, so no hydrogen bonds.` : `${s.f} is polar and has H bonded directly to N, O or F, so it also forms hydrogen bonds (an unusually strong dipole-dipole attraction).`}\nPresent: ${right}.`,
      };
    }
    if (kind === 'strongest-force') {
      const s = h.pick(mol);
      const right = STRONGEST[s.type];
      const all = ['dispersion forces', 'dipole-dipole attractions', 'hydrogen bonding', 'the covalent bonds inside each molecule'];
      return {
        variant: `${kind}-${s.type}`,
        stem: `What is the strongest intermolecular force between molecules of ${nm(s)}?`,
        ...h.choices(right, all.filter((f) => f !== right).map((f) => ({ value: f, error: f.includes('covalent') ? 'intramolecular-bond-named' : 'wrong-force-for-the-type', why: f.includes('covalent') ? 'covalent bonds are INTRAmolecular; the question asks about forces BETWEEN molecules' : `${s.f} ${s.type === 'nonpolar' ? 'is nonpolar and has only dispersion forces' : s.type === 'polar' ? 'is polar with no H on N, O or F, so its strongest force is dipole-dipole' : 'has H bonded to N, O or F, so hydrogen bonding is its strongest force'}` }))),
        explanation: `Order of strength: dispersion < dipole-dipole < hydrogen bonding. ${nm(s)}: ${s.type === 'nonpolar' ? 'nonpolar, so only dispersion' : s.type === 'polar' ? 'polar but no H on N/O/F, so dipole-dipole is the strongest' : 'H on N/O/F, so hydrogen bonding is the strongest'}.`,
      };
    }
    if (kind === 'only-dispersion') {
      const right = h.pick(mol.filter((s) => s.type === 'nonpolar'));
      const wrong = [...pickN(h, mol.filter((s) => s.type === 'polar'), 2), ...pickN(h, mol.filter((s) => s.type === 'hbond'), 1)];
      return {
        variant: kind,
        stem: 'Which of these substances has ONLY dispersion forces between its molecules?',
        ...h.choices(nm(right), wrong.map((s) => ({ value: nm(s), error: 'overlooked-a-permanent-dipole', why: `${s.f} is ${s.type === 'polar' ? 'polar, so it also has dipole-dipole attractions' : 'polar with H on N, O or F, so it also has dipole-dipole attractions and hydrogen bonds'}` }))),
        explanation: `${right.f} is nonpolar, so the only attraction between its molecules is dispersion. The others are polar and add dipole-dipole forces (${wrong.map((s) => s.f).join(', ')}).`,
      };
    }
    if (kind === 'dipole-not-hbond') {
      const right = h.pick(mol.filter((s) => s.type === 'polar'));
      const wrong = [...pickN(h, mol.filter((s) => s.type === 'nonpolar'), 1), ...pickN(h, mol.filter((s) => s.type === 'hbond'), 2)];
      return {
        variant: kind,
        stem: 'Which of these substances has dipole-dipole attractions but CANNOT form hydrogen bonds with its own molecules?',
        ...h.choices(nm(right), wrong.map((s) => ({ value: nm(s), error: s.type === 'nonpolar' ? 'no-dipole' : 'forms-hydrogen-bonds', why: s.type === 'nonpolar' ? `${s.f} is nonpolar, so it has no dipole-dipole attractions at all` : `${s.f} has H bonded to N, O or F, so it CAN form hydrogen bonds` }))),
        explanation: `${right.f} is polar (dipole-dipole) with no H bonded to N, O or F (no hydrogen bonds). The others: ${wrong.map((s) => `${s.f} ${s.type === 'nonpolar' ? 'is nonpolar' : 'forms hydrogen bonds'}`).join('; ')}.`,
      };
    }
    const right = h.pick(mol.filter((s) => s.type === 'hbond'));
    const wrong = [...pickN(h, mol.filter((s) => s.type === 'polar'), 2), ...pickN(h, mol.filter((s) => s.type === 'nonpolar'), 1)];
    return {
      variant: kind,
      stem: 'Which of these substances can form hydrogen bonds with other molecules of its own kind?',
      ...h.choices(nm(right), wrong.map((s) => ({ value: nm(s), error: 'no-H-on-N-O-F', why: `${s.f} has no hydrogen bonded directly to N, O or F${s.type === 'polar' ? '; it is polar, so it has dipole-dipole attractions, but they are not hydrogen bonds' : ''}` }))),
      explanation: `Hydrogen bonding needs H bonded directly to N, O or F. ${nm(right)} has it. ${wrong.map((s) => s.f).join(', ')} ${wrong.length > 1 ? 'do' : 'does'} not.`,
    };
  },
});

// ---------------------------------------------------------------------------
// The H on N, O or F rule, including look-alikes and "with water"
// ---------------------------------------------------------------------------
const LOOKALIKES = [
  ['CH₃OH', 'CH₃OCH₃'], ['CH₃NH₂', '(CH₃)₃N'], ['HF', 'HCl'], ['H₂O', 'H₂S'], ['NH₃', 'PH₃'], ['C₂H₅OH', 'CH₃OCH₃'], ['CH₃COOH', '(CH₃)₂CO'], ['H₂O₂', 'H₂S'], ['CH₃OH', 'CH₃Cl'],
];
const WITH_WATER_YES = ['NH₃', 'CH₃OH', 'C₂H₅OH', 'CH₃OCH₃', '(CH₃)₂CO', 'CH₃NH₂', '(CH₃)₃N', 'HF'];
const WITH_WATER_NO = ['CH₄', 'C₂H₆', 'CCl₄', 'N₂', 'Ar', 'Br₂', 'CF₄', 'Ne'];

register({
  id: 'chem1-10-h-bond-requirement',
  mental: true,
  chapterId: CH,
  section: '10-2',
  band: 2,
  name: 'Hydrogen bonding: H directly on N, O or F, look-alikes, and bonding with water',
  concepts: ['hydrogen-bonding', 'intermolecular-force-types'],
  generate: (rng, h) => {
    const kind = h.pick(['lookalike', 'lookalike', 'with-water', 'with-water', 'where-the-bond-is']);
    if (kind === 'lookalike') {
      const [yes, no] = h.pick(LOOKALIKES).map(bySymbol);
      const [A, B] = h.rng() < 0.5 ? [yes, no] : [no, yes];
      return {
        variant: kind,
        stem: `Pure ${A.name} (${A.f}) and pure ${B.name} (${B.f} ) look similar on paper. Which statement is correct?`.replace(' )', ')'),
        ...h.choices(`${yes.f} can form hydrogen bonds between its molecules; ${no.f} cannot, because it has no H bonded to N, O or F.`, [
          { value: `${no.f} can form hydrogen bonds between its molecules; ${yes.f} cannot.`, error: 'lookalike-swapped', why: `${yes.f} is the one with H bonded directly to N, O or F` },
          { value: `Both can form hydrogen bonds, because both contain hydrogen and a highly electronegative atom.`, error: 'any-H-and-electronegative-atom', why: 'the H must be bonded DIRECTLY to N, O or F; having both somewhere in the molecule is not enough' },
          { value: `Neither can, because hydrogen bonds only form with water.`, error: 'only-with-water', why: 'hydrogen bonds form between any molecules that have H on N, O or F, water or not' },
        ]),
        explanation: `A hydrogen bond needs a hydrogen atom bonded DIRECTLY to N, O or F. ${yes.f} has it (${yes.f.includes('OH') ? 'an O–H' : yes.f.includes('NH') ? 'an N–H' : yes.f === 'HF' ? 'an H–F' : 'an O–H or N–H'} bond). ${no.f} does not: its hydrogens are on carbon or on a larger atom, or its O/N/F has no H attached.`,
      };
    }
    if (kind === 'with-water') {
      const right = bySymbol(h.pick(WITH_WATER_YES));
      const wrong = pickN(h, WITH_WATER_NO, 3).map(bySymbol);
      return {
        variant: kind,
        stem: h.pick(['Which of these substances can form hydrogen bonds with water molecules?', 'Which of the following can act as a hydrogen-bonding partner for water?', 'Which substance can hydrogen-bond with H₂O?', `When dissolved in water, which of these can form hydrogen bonds with the water molecules (${shuffled(h, WITH_WATER_NO).slice(0, 1)[0]} is not an option)?`]),
        ...h.choices(nm(right), wrong.map((s) => ({ value: nm(s), error: 'nonpolar-cannot-hydrogen-bond', why: `${s.f} has no N, O or F with a lone pair to accept a hydrogen bond from water, and no H on N/O/F to offer one` }))),
        explanation: `A hydrogen bond forms when an H on N, O or F in one molecule is attracted to a lone pair on N, O or F in another. ${right.f} has ${['CH₃OCH₃', '(CH₃)₂CO', '(CH₃)₃N'].includes(right.f) ? 'an O or N with a lone pair, so water\'s H can bond to it (it cannot hydrogen bond with ITSELF, but it can with water)' : 'both an H on N/O/F and a lone pair'}, so it can bond with water. The others are nonpolar with no such atoms.`,
      };
    }
    const s = bySymbol(h.pick(['H₂O', 'NH₃', 'HF', 'CH₃OH', 'C₂H₅OH', 'CH₃NH₂']));
    return {
      variant: kind,
      stem: `A hydrogen bond between two molecules of ${nm(s)} is best described as an attraction between ____.`,
      ...h.choices('the δ+ hydrogen of one molecule and a lone pair on the N, O or F of a neighboring molecule', [
        { value: 'the two hydrogen atoms of neighboring molecules', error: 'H-to-H', why: 'two δ+ hydrogens repel; the attraction is between a δ+ H and a δ− N, O or F' },
        { value: 'the hydrogen and the atom it is covalently bonded to inside the same molecule', error: 'intramolecular-bond', why: 'that is the covalent bond itself, which is INTRAmolecular and much stronger' },
        { value: 'the nuclei of neighboring molecules', error: 'nuclei', why: 'nuclei repel one another; the hydrogen bond is between a δ+ hydrogen and a lone pair' },
      ]),
      explanation: `In ${s.f}, the H on N/O/F is δ+ because the bond is highly polar. It is attracted to a lone pair on the N, O or F (δ−) of a neighboring molecule. That is a hydrogen bond: an intermolecular force, about 10 to 40 kJ/mol, far weaker than the covalent bond.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Hydride boiling-point trends, including the anomalies
// ---------------------------------------------------------------------------
register({
  id: 'chem1-10-hydride-trends',
  chapterId: CH,
  section: '10-2',
  band: 4,
  name: 'Boiling points of the hydrides of groups 14 to 17, and the first-row anomaly',
  concepts: ['hydrogen-bonding', 'intermolecular-forces-boiling-point', 'intermolecular-force-types', 'dispersion-forces-polarizability'],
  generate: (rng, h) => {
    const g = h.pick(HYDRIDE_GROUPS);
    const kind = h.pick(['rank', 'rank', 'which-anomalous', 'why-increase-down']);
    // A ranking uses the whole group or any three of its four members, so the same group does not give the same question each time.
    const mem = kind === 'rank' && h.rng() < 0.5 ? pickN(h, g.members, 3) : g.members;
    const byBp = [...mem].sort((a, b) => a[2] - b[2]);
    const byMass = [...mem].sort((a, b) => a[1] - b[1]);
    const hasAnomaly = g.anomaly && mem.some((m) => m[0] === g.anomaly);
    const text = (arr) => arr.map((m) => m[0]).join(' < ');
    if (kind === 'rank') {
      const right = text(byBp);
      const swapAt = (i) => { const c = [...byBp]; [c[i], c[i + 1]] = [c[i + 1], c[i]]; return text(c); };
      const anomalyFirst = hasAnomaly ? text([byMass.find((m) => m[0] === g.anomaly), ...byMass.filter((m) => m[0] !== g.anomaly)]) : null;
      const cands = [
        hasAnomaly && { value: text(byMass), error: 'ranked-by-molar-mass-only', why: `ranked purely by molar mass. ${g.anomaly} has hydrogen bonding, which lifts its boiling point far above the trend` },
        hasAnomaly && { value: anomalyFirst, error: 'put-the-hydrogen-bonded-hydride-lowest', why: `${g.anomaly} is the smallest molecule, but it hydrogen-bonds and boils highest, not lowest` },
        { value: text([...byBp].reverse()), error: 'order-reversed', why: 'put the highest boiling point first; "increasing" means lowest first' },
        { value: swapAt(1), error: 'swapped-two-neighbors', why: 'swapped two neighbors: boiling points rise with size within the hydrides that do not hydrogen-bond' },
        { value: swapAt(0), error: 'swapped-the-bottom-two', why: 'swapped the two lowest: the larger molecule has the stronger dispersion forces' },
        mem.length > 3 && { value: swapAt(2), error: 'swapped-the-top-two', why: 'swapped the two highest: check which has the higher boiling point, noting any hydrogen bonding' },
        { value: text([...mem].sort((a, b) => b[1] - a[1])), error: 'ranked-heaviest-first', why: 'ranked heaviest first, which is the order of DEcreasing molar mass' },
        { value: text([byBp[2], byBp[0], byBp[1], ...byBp.slice(3)]), error: 'misplaced-the-largest-of-the-three', why: 'moved one hydride out of place; check each against its neighbors' },
      ].filter((c) => c && c.value && c.value !== right);
      return {
        variant: `rank-g${g.group}-${mem.length}`,
        stem: `${h.pick(['Arrange', 'Rank', 'Put in order'])} the group ${g.group} hydrides ${mem.map((m) => m[0]).join(', ').replace(/, ([^,]+)$/, ' and $1')} ${h.pick(['in order of INCREASING boiling point.', 'from lowest to highest boiling point.', 'by INCREASING normal boiling point.'])}`,
        ...h.choices(right, cands),
        explanation: `${hasAnomaly ? `Down the group, dispersion forces grow with size, so the boiling points of the heavier hydrides rise (${byMass.filter((m) => m[0] !== g.anomaly).map((m) => `${m[0]} ${m[2]} °C`).join(', ')}). ${g.anomaly} is the exception: it has H bonded to N, O or F, so it hydrogen-bonds and boils at ${g.members.find((m) => m[0] === g.anomaly)[2]} °C, higher than all the rest.` : g.anomaly ? `None of these molecules can hydrogen-bond (the hydrogen-bonded one, ${g.anomaly}, is not among them), so dispersion forces decide and the boiling point rises with size: ${byBp.map((m) => `${m[0]} ${m[2]} °C`).join(', ')}.` : 'These are all nonpolar tetrahedral molecules with only dispersion forces, so the boiling point rises steadily with molar mass.'}\nIncreasing: ${right}.`,
      };
    }
    if (kind === 'which-anomalous') {
      const target = g.anomaly ?? null;
      if (!target) {
        const gg = HYDRIDE_GROUPS.filter((x) => x.anomaly);
        const g2 = h.pick(gg);
        const opts = g2.members.map((m) => m[0]);
        return {
          variant: `which-anomalous-g${g2.group}`,
          stem: `Among the group ${g2.group} hydrides ${opts.join(', ').replace(/, ([^,]+)$/, ' and $1')}, which has an unusually HIGH boiling point for its molar mass, and why?`,
          ...h.choices(`${g2.anomaly}, because its molecules hydrogen-bond`, opts.filter((o) => o !== g2.anomaly).map((o) => ({ value: `${o}, because its molecules hydrogen-bond`, error: 'wrong-hydride', why: `${o} has H on a larger atom, not on N, O or F, so it does not hydrogen-bond` })).concat([{ value: `${g2.anomaly}, because its covalent bonds are the strongest`, error: 'covalent-bond-strength', why: 'boiling overcomes intermolecular forces, not covalent bonds' }])),
          explanation: `Boiling points of ${g2.members.map((m) => `${m[0]} ${m[2]} °C`).join(', ')}: ${g2.anomaly} is far higher than the trend predicts because H bonded to the small, highly electronegative ${g2.anomaly[0] === 'N' ? 'N' : g2.anomaly[0] === 'H' && g2.anomaly[1] === '₂' ? 'O' : 'F'} atom makes hydrogen bonds, a much stronger force than the dispersion forces that dominate the others.`,
        };
      }
      const opts = g.members.map((m) => m[0]);
      return {
        variant: `which-anomalous-g${g.group}`,
        stem: `Among the group ${g.group} hydrides ${opts.join(', ').replace(/, ([^,]+)$/, ' and $1')}, which has an unusually HIGH boiling point for its molar mass, and why?`,
        ...h.choices(`${target}, because its molecules hydrogen-bond`, opts.filter((o) => o !== target).map((o) => ({ value: `${o}, because its molecules hydrogen-bond`, error: 'wrong-hydride', why: `${o} has H on a larger atom, not on N, O or F, so it does not hydrogen-bond` })).concat([{ value: `${target}, because its covalent bonds are the strongest`, error: 'covalent-bond-strength', why: 'boiling overcomes intermolecular forces, not covalent bonds' }])),
        explanation: `Boiling points: ${g.members.map((m) => `${m[0]} ${m[2]} °C`).join(', ')}. ${target} stands far above the trend because it can hydrogen-bond, which is much stronger than the dispersion forces that set the others.`,
      };
    }
    const gg = h.pick([HYDRIDE_GROUPS[0], HYDRIDE_GROUPS[1], HYDRIDE_GROUPS[2], HYDRIDE_GROUPS[3]]);
    const heavy = gg.members.filter((m) => m[0] !== gg.anomaly);
    return {
      variant: `why-increase-down-g${gg.group}`,
      stem: `The boiling points of ${heavy.map((m) => m[0]).join(', ').replace(/, ([^,]+)$/, ' and $1')} rise as the central atom gets larger, even though the molecules become slightly LESS polar. What best explains this?`,
      ...h.choices('Dispersion forces grow with size and polarizability enough to outweigh the small drop in polarity.', [
        { value: 'The covalent bonds get stronger as the central atom gets larger.', error: 'covalent-bond-strength', why: 'covalent bonds get WEAKER with larger atoms, and boiling does not break them anyway' },
        { value: 'Hydrogen bonding gets stronger as the central atom gets larger.', error: 'hydrogen-bonding-where-there-is-none', why: 'these hydrides do not hydrogen-bond; the H is on a large, less electronegative atom' },
        { value: 'Dipole-dipole attractions get stronger as the central atom gets larger.', error: 'polarity-misjudged', why: 'the molecules become LESS polar down the group, so dipole-dipole forces do not grow' },
      ]),
      explanation: `Down a group the molecules get larger and their electron clouds more polarizable, so dispersion forces rise sharply. The dipole-dipole attractions weaken a little, but dispersion wins, and the boiling points rise: ${heavy.map((m) => `${m[0]} ${m[2]} °C`).join(', ')}.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Ranking boiling points by forces (the rules, checked against real data)
// ---------------------------------------------------------------------------
function validSet(h, n) {
  const pool = SUBSTANCES;
  for (let attempt = 0; attempt < 600; attempt++) {
    const picks = pickN(h, pool, n);
    const types = new Set(picks.map((s) => s.type));
    if (types.size < 2) continue;
    let ok = true;
    for (let i = 0; i < picks.length && ok; i++) for (let j = i + 1; j < picks.length; j++) if (!agrees(picks[i], picks[j]) && !agrees(picks[j], picks[i])) { ok = false; break; }
    if (ok) return picks;
  }
  return ['CH₄', 'HCl', 'H₂O'].map(bySymbol);
}

register({
  id: 'chem1-10-bp-rank-from-forces',
  chapterId: CH,
  section: '10-2',
  band: 4,
  name: 'Ranking boiling points from the intermolecular forces (molecular and ionic substances)',
  concepts: ['intermolecular-forces-boiling-point', 'intermolecular-force-types', 'dispersion-forces-polarizability'],
  generate: (rng, h) => {
    const n = h.pick([3, 3, 4]);
    const set = validSet(h, n);
    const order = [...set].sort((a, b) => a.bp - b.bp);
    const text = (arr) => arr.map((s) => s.f).join(' < ');
    const right = text(order);
    const byMass = text([...set].sort((a, b) => a.M - b.M));
    const reversed = text([...order].reverse());
    const swaps = [];
    for (let i = 0; i < order.length - 1; i++) { const c = [...order]; [c[i], c[i + 1]] = [c[i + 1], c[i]]; swaps.push({ v: text(c), a: order[i], b: order[i + 1] }); }
    const rotated = text([order[order.length - 1], ...order.slice(0, -1)]);
    const cands = [
      { v: byMass, error: 'ranked-by-molar-mass-only', why: 'ranked by molar mass alone. Molar mass only decides between substances with the same TYPE of force; a stronger kind of force can outweigh a bigger molecule' },
      { v: reversed, error: 'order-reversed', why: 'gave decreasing order instead of increasing' },
      ...swaps.map((s) => ({ v: s.v, error: `swapped-${s.a.f}-and-${s.b.f}`, why: `placed ${s.a.f} and ${s.b.f} in the wrong order: ${predict(s.a, s.b).winner.f} has the higher boiling point (${predict(s.a, s.b).reason})` })),
      { v: rotated, error: 'put-the-strongest-first', why: 'put the substance with the strongest attractions at the lowest boiling point' },
    ].filter((c) => c.v !== right);
    const pairs = [];
    for (let i = 0; i < order.length - 1; i++) { const p = predict(order[i], order[i + 1]); if (p) pairs.push(`${p.winner.f} above ${p.loser.f}: ${p.reason}`); }
    return {
      variant: `rank-${n}`,
      stem: `Arrange ${set.map((s) => s.f).join(', ').replace(/, ([^,]+)$/, ' and $1')} in order of INCREASING normal boiling point.`,
      ...h.choices(right, cands.map((c) => ({ value: c.v, error: c.error, why: c.why }))),
      explanation: `Boiling requires overcoming the attractions between particles, so stronger attractions mean a higher boiling point. Strongest attraction in each: ${order.map((s) => `${s.f}, ${STRONGEST[s.type]} (${s.M.toFixed(1)} g/mol)`).join('; ')}.\n${pairs.join('. ')}.\nIncreasing: ${right}.`,
    };
  },
});

register({
  id: 'chem1-10-bp-which-higher',
  mental: true,
  chapterId: CH,
  section: '10-2',
  band: 2,
  name: 'Which has the higher boiling point, and why',
  concepts: ['intermolecular-forces-boiling-point', 'hydrogen-bonding', 'intermolecular-force-types'],
  generate: (rng, h) => {
    let a; let b; let p;
    for (let i = 0; i < 600; i++) {
      [a, b] = pickN(h, SUBSTANCES, 2);
      if (agrees(a, b) || agrees(b, a)) { p = predict(a, b); if (p) break; }
    }
    if (!p) { a = bySymbol('N₂'); b = bySymbol('CO'); p = predict(a, b); }
    const w = p.winner;
    const l = p.loser;
    const reasonFor = (kind, X, Y) => (kind === 'type'
      ? `${X.f} has stronger intermolecular forces (${FORCE_LIST[X.type].replace('dispersion forces, ', '').replace('dispersion forces and ', '')}) than ${Y.f}`
      : kind === 'ionic'
        ? `${X.f} is ionic, held together by far stronger forces than the attractions between molecules`
        : `${X.f} is larger, with a more polarizable electron cloud and stronger dispersion forces`);
    const right = `${w.f}, because ${reasonFor(p.kind, w, l)}.`;
    const wrongReason = p.kind === 'size' ? `${w.f} has stronger covalent bonds` : p.kind === 'type' ? `${w.f} has the larger molar mass` : `${w.f} has the stronger covalent bonds`;
    return {
      variant: `${p.kind}`,
      stem: `Which has the higher normal boiling point, ${nm(a)} or ${nm(b)}?`,
      ...h.choices(right, [
        { value: `${l.f}, because it has the stronger intermolecular attractions.`, error: 'the-weaker-one-chosen', why: `${w.f} is the one with the higher boiling point: ${p.reason}` },
        { value: `${w.f}, because ${wrongReason}.`, error: 'right-substance-wrong-reason', why: p.kind === 'type' ? 'the molar masses are close; what separates them is the TYPE of intermolecular force' : 'boiling does not break covalent bonds; it overcomes the attractions BETWEEN particles' },
        { value: 'They have the same boiling point, because they have similar molar masses.', error: 'same-molar-mass-same-bp', why: 'similar molar masses give similar dispersion forces, but any other force present still raises the boiling point' },
      ]),
      explanation: `${p.reason.charAt(0).toUpperCase()}${p.reason.slice(1)}. Boiling points: ${w.f} ${w.bp} °C, ${l.f} ${l.bp} °C. ${w.f} is higher.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Matching compounds to boiling points
// ---------------------------------------------------------------------------
register({
  id: 'chem1-10-match-boiling-points',
  chapterId: CH,
  section: '10-2',
  band: 4,
  name: 'Matching compounds of similar molar mass to their boiling points',
  concepts: ['intermolecular-forces-boiling-point', 'hydrogen-bonding', 'intermolecular-force-types'],
  generate: (rng, h) => {
    const fam = h.pick(MATCH_FAMILIES).map(bySymbol);
    const bps = fam.map((s) => s.bp).sort((a, b) => a - b);
    const asc = [...fam].sort((a, b) => a.bp - b.bp);
    const shuffledFam = shuffled(h, fam);
    // perm[i] is the boiling point assigned to the i-th substance in ascending-force order.
    const assign = (perm) => shuffledFam.map((s) => `${s.f} ${perm[asc.indexOf(s)]} °C`).join(', ');
    const correctPerm = bps;
    const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((ix) => ix.map((i) => bps[i]));
    const right = assign(correctPerm);
    const label = (perm) => {
      const same = perm.map((v, i) => v === correctPerm[i]);
      return same.filter(Boolean).length === 1 ? { error: 'two-swapped', why: `swapped the boiling points of ${asc.filter((_, i) => !same[i]).map((s) => s.f).join(' and ')}` } : perm[0] === bps[2] && perm[2] === bps[0] ? { error: 'order-reversed', why: 'put the strongest forces at the lowest boiling point (the order reversed)' } : { error: 'forces-misranked', why: 'ranked the forces incorrectly: the substance with the strongest attractions has the highest boiling point' };
    };
    const molarMass = `${fam.map((s) => `${s.f} (${s.M.toFixed(1)} g/mol)`).join(', ')}`;
    const wrongs = perms.filter((p) => p.join() !== correctPerm.join()).map((p) => ({ value: assign(p), ...label(p) }));
    return {
      variant: fam.map((s) => s.f).join('/'),
      stem: `The compounds ${molarMass} have similar molar masses. Their normal boiling points, in no particular order, are ${shuffled(h, bps).map((b) => `${b} °C`).join(', ')}. Which assignment of boiling points is correct?`,
      ...h.choices(right, wrongs.map((w) => ({ value: w.value, error: w.error, why: w.why }))),
      explanation: `With nearly equal molar masses the dispersion forces are alike, so the boiling points are set by the other forces: ${asc.map((s) => `${s.f} has ${FORCE_LIST[s.type].replace('dispersion forces, ', '').replace('dispersion forces and ', '').replace(' only', '')}${s.type === 'nonpolar' ? ' (dispersion only)' : ''}`).join('; ')}.\nWeakest to strongest: ${asc.map((s) => s.f).join(' < ')}, so the boiling points rise in that order: ${asc.map((s) => `${s.f} ${s.bp} °C`).join(', ')}.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Dispersion forces: where they come from and how they scale
// ---------------------------------------------------------------------------
const DISPERSION_SERIES = [
  { id: 'halogens', members: [['F₂', 38.00], ['Cl₂', 70.90], ['Br₂', 159.8], ['I₂', 253.8]], property: 'melting and boiling points', label: 'the halogens F₂, Cl₂, Br₂ and I₂' },
  { id: 'noble', members: [['He', 4.003], ['Ne', 20.18], ['Ar', 39.95], ['Kr', 83.80], ['Xe', 131.3]], property: 'boiling points', label: 'the noble gases' },
  { id: 'alkanes', members: [['CH₄', 16.04], ['C₂H₆', 30.07], ['C₃H₈', 44.10], ['C₄H₁₀', 58.12]], property: 'boiling points', label: 'the alkanes CH₄, C₂H₆, C₃H₈ and C₄H₁₀' },
  { id: 'tetrachloro', members: [['CF₄', 88.00], ['CCl₄', 153.8], ['CBr₄', 331.6]], property: 'boiling points', label: 'CF₄, CCl₄ and CBr₄' },
];

register({
  id: 'chem1-10-dispersion-reasoning',
  mental: true,
  chapterId: CH,
  section: '10-2',
  band: 2,
  name: 'Dispersion forces: temporary dipoles, size and polarizability',
  concepts: ['dispersion-forces-polarizability', 'intermolecular-forces-boiling-point', 'intermolecular-force-types'],
  generate: (rng, h) => {
    const kind = h.pick(['why-trend', 'why-trend', 'why-exist', 'strongest-in-series', 'polarizability']);
    if (kind === 'why-trend') {
      const s = h.pick(DISPERSION_SERIES);
      const first = s.members[0][0];
      const last = s.members[s.members.length - 1][0];
      return {
        variant: `${kind}-${s.id}`,
        stem: `The ${s.property} of ${s.label} increase steadily from ${first} to ${last}. What is the best explanation?`,
        ...h.choices('Larger atoms and molecules have more easily distorted electron clouds, so their dispersion forces are stronger.', [
          { value: 'The covalent bonds get stronger from top to bottom.', error: 'covalent-bond-strength', why: 'covalent bonds are not broken when a substance melts or boils, and in many of these series the bonds actually get weaker' },
          { value: 'The molecules become more polar, so dipole-dipole forces dominate.', error: 'polarity-increases', why: 'these substances are nonpolar (or become no more polar); the increase is in the dispersion forces' },
          { value: 'The molecules form hydrogen bonds that get stronger with size.', error: 'hydrogen-bonding-where-there-is-none', why: 'none of these molecules has H on N, O or F, so no hydrogen bonds form' },
          { value: 'The molecules become less reactive, so they cluster together.', error: 'reactivity', why: 'reactivity has nothing to do with the attractions between molecules' },
        ]),
        explanation: `${s.label.charAt(0).toUpperCase()}${s.label.slice(1)} are nonpolar and have only dispersion forces. Going from ${first} (${s.members[0][1]} g/mol) to ${last} (${s.members[s.members.length - 1][1]} g/mol) the molecules get larger and their outer electrons sit farther from the nuclei, so the electron cloud is easier to distort (more polarizable). Temporary dipoles form more easily and attract more strongly, which raises the ${s.property}.`,
      };
    }
    if (kind === 'why-exist') {
      return {
        variant: kind,
        stem: h.pick([
          'Nonpolar molecules such as N₂ still attract each other and can be liquefied. Which statement best explains why?',
          `${cap(h.pick(['argon', 'methane', 'oxygen', 'hydrogen', 'neon']))} has no permanent dipole, yet it can be condensed to a liquid at low temperature. Which statement best explains why?`,
          'Which statement best accounts for the existence of dispersion forces between nonpolar molecules?',
          'Why do nonpolar atoms and molecules attract one another at all?',
        ]),
        ...h.choices('Electron motion can briefly make the charge uneven, creating temporary dipoles that attract nearby molecules.', [
          { value: 'Nonpolar molecules have permanent dipoles that line up.', error: 'permanent-dipole-claimed', why: 'nonpolar molecules have no permanent dipole; that is what nonpolar means' },
          { value: 'Nonpolar molecules contain ionic bonds that create full charges.', error: 'ionic-bonds-claimed', why: 'nonpolar covalent molecules contain no ions' },
          { value: 'Nonpolar molecules always boil higher than polar molecules of similar mass.', error: 'bp-reversed', why: 'a polar molecule has the same dispersion forces PLUS dipole-dipole attractions, so it normally boils higher' },
        ]),
        explanation: `The electrons in any atom or molecule are in constant motion. At an instant they can crowd to one side, giving a temporary (instantaneous) dipole. It induces a dipole in a neighbor, and the two attract. These dispersion (London) forces act between ALL particles, nonpolar ones included, though they are weak.`,
      };
    }
    if (kind === 'strongest-in-series') {
      const s = h.pick(DISPERSION_SERIES.filter((x) => x.members.length >= 3));
      const picks = pickN(h, s.members, Math.min(3, s.members.length)).sort((a, b) => b[1] - a[1]);
      const biggest = h.rng() < 0.7;
      const right = biggest ? picks[0] : picks[picks.length - 1];
      return {
        variant: `${kind}-${s.id}`,
        stem: `Which of ${picks.map((m) => m[0]).join(', ').replace(/, ([^,]+)$/, ' and $1')} has the ${biggest ? 'STRONGEST' : 'WEAKEST'} dispersion forces?`,
        ...h.choices(right[0], picks.filter((m) => m !== right).map((m) => ({ value: m[0], error: biggest ? 'picked-a-smaller-particle' : 'picked-a-larger-particle', why: `${m[0]} has a molar mass of ${m[1]} g/mol, ${biggest ? 'smaller' : 'larger'} than ${right[0]} (${right[1]}), so its electron cloud is ${biggest ? 'less' : 'more'} polarizable` })).concat([{ value: 'They are all equal, because all are nonpolar.', error: 'nonpolar-means-equal', why: 'dispersion forces differ with size even among nonpolar substances' }])),
        explanation: `Dispersion forces grow with the size of the particle and the number of electrons, because a bigger electron cloud is more easily distorted. Among ${picks.map((m) => `${m[0]} (${m[1]} g/mol)`).join(', ')}, ${right[0]} is the ${biggest ? 'largest' : 'smallest'}.`,
      };
    }
    return {
      variant: kind,
      stem: h.pick(['What does the polarizability of an atom or molecule measure?', 'In the discussion of dispersion forces, what is meant by the polarizability of a particle?', 'Which statement correctly defines the polarizability of an atom or molecule?']),
      ...h.choices('How easily its electron cloud can be distorted by a nearby charge', [
        { value: 'How strongly its nucleus attracts electrons in a covalent bond', error: 'electronegativity', why: 'that describes electronegativity, not polarizability' },
        { value: 'How many hydrogen bonds it can form', error: 'hydrogen-bonding', why: 'hydrogen bonding is a separate effect that needs H on N, O or F' },
        { value: 'How large the permanent charge on its ends is', error: 'permanent-dipole', why: 'that is the size of a permanent dipole; polarizability is about TEMPORARY distortion' },
      ]),
      explanation: `Polarizability is the ease with which a particle's electron cloud can be distorted by a nearby charge. It is higher for larger particles with outer electrons farther from the nucleus, and higher polarizability means stronger dispersion forces.`,
    };
  },
});

register({
  id: 'chem1-10-isomer-shape',
  chapterId: CH,
  section: '10-2',
  band: 4,
  name: 'Isomers: shape, surface contact and boiling point',
  concepts: ['dispersion-forces-polarizability', 'intermolecular-forces-boiling-point'],
  generate: (rng, h) => {
    const full = h.pick(ISOMER_FAMILIES);
    // A big family gives a different set of two or three isomers each time; neighbours stay at least 6 °C apart so the order is not a coin flip.
    const wellSpaced = (ms) => { const s = [...ms].sort((a, b) => a[2] - b[2]); return s.every((m, i) => i === 0 || m[2] - s[i - 1][2] >= 6); };
    let picked = full.members;
    if (full.members.length > 3) {
      const size = h.pick([2, 3, 3]);
      picked = null;
      for (let i = 0; i < 40 && !picked; i++) {
        const cand = pickN(h, full.members, size);
        if (wellSpaced(cand)) picked = cand;
      }
      if (!picked) { const s = [...full.members].sort((a, b) => a[2] - b[2]); picked = [s[0], s[Math.floor(s.length / 2)], s[s.length - 1]]; }
    }
    const fam = { formula: full.formula, members: shuffled(h, picked) };
    const kind = fam.members.length < 3
      ? h.pick(['highest', 'lowest', 'vapor', 'weakest', 'reason'])
      : h.pick(['highest', 'lowest', 'order', 'order', 'vapor', 'weakest', 'reason']);
    const sorted = [...fam.members].sort((a, b) => a[2] - b[2]);
    const reasonText = 'a more elongated molecule has more surface area in contact with its neighbors, so its dispersion forces are stronger; a compact, branched molecule touches less';
    if (kind === 'reason') {
      const hiM = sorted[sorted.length - 1];
      const loM = sorted[0];
      return {
        variant: `${kind}-${fam.formula}`,
        stem: `${hiM[0]} boils at ${hiM[2]} °C, but its isomer ${loM[0]} boils at only ${loM[2]} °C. Which statement best explains the difference?`,
        ...h.choices(`${loM[0]} is more compact, so it has less surface contact with its neighbors and weaker dispersion forces.`, [
          { value: `${loM[0]} has weaker covalent bonds, which break more easily.`, error: 'bonds-instead-of-forces', why: 'boiling overcomes the attractions between molecules, not the covalent bonds inside them' },
          { value: `${loM[0]} has the smaller molar mass.`, error: 'molar-mass-of-isomers', why: 'isomers have the same formula and so the same molar mass' },
          { value: `${loM[0]} is polar and ${hiM[0]} is nonpolar.`, error: 'invented-polarity', why: 'both are hydrocarbons and nonpolar; the difference is shape' },
        ]),
        explanation: `The two molecules have the same formula, so the same molar mass, and both are nonpolar hydrocarbons. What differs is shape: ${reasonText}. ${loM[0]} (${loM[1]}) touches its neighbors over less surface than ${hiM[0]} (${hiM[1]}).`,
      };
    }
    if (kind === 'vapor' || kind === 'weakest') {
      const right = sorted[0];
      const others = fam.members.filter((m) => m !== right);
      const vp = kind === 'vapor';
      return {
        variant: `${kind}-${fam.formula}`,
        stem: `${fam.members.length === 2 ? 'Two isomers' : 'Three isomers'} of ${fam.formula} are ${fam.members.map((m) => `${m[0]} (${m[1]})`).join(', ').replace(/, ([^,]+)$/, ' and $1')}. Which has the ${vp ? 'HIGHEST vapor pressure at 25 °C' : 'WEAKEST intermolecular forces'}?`,
        ...h.choices(right[0], others.map((m) => ({ value: m[0], error: 'picked-the-more-elongated-isomer', why: `${m[0]} is more elongated than ${right[0]}, so it has more surface contact, stronger dispersion forces${vp ? ' and a LOWER vapor pressure' : ''}` })).concat(others.length < 3 ? [{ value: 'They are identical, because they have the same formula.', error: 'same-formula-same-forces', why: 'the formula fixes the molar mass, not the shape, and the shape changes the contact between molecules' }, { value: 'It cannot be known without the molar masses.', error: 'needs-molar-mass', why: 'the molar masses are identical (same formula); the shape decides' }] : [])),
        explanation: `Same formula, same molar mass, all nonpolar: only the shape differs. ${reasonText.charAt(0).toUpperCase()}${reasonText.slice(1)}. The most compact isomer, ${right[0]} (${right[1]}), has the weakest forces, the lowest boiling point (${right[2]} °C)${vp ? ' and so the highest vapor pressure' : ''}.`,
      };
    }
    if (kind === 'order') {
      const text = (arr) => arr.map((m) => m[0].split(' ')[0]).join(' < ');
      const right = text(sorted);
      const wrongs = [
        [...sorted].reverse(),
        [sorted[1], sorted[0], sorted[2]],
        [sorted[0], sorted[2], sorted[1]],
        [sorted[2], sorted[0], sorted[1]],
        [sorted[1], sorted[2], sorted[0]],
      ];
      return {
        variant: `${kind}-${fam.formula}`,
        stem: `The ${fam.members.length} isomers of ${fam.formula} are ${fam.members.map((m) => `${m[0]} (${m[1]})`).join(', ').replace(/, ([^,]+)$/, ' and $1')}. Rank them by INCREASING boiling point.`,
        ...h.choices(right, wrongs.map((w) => ({ value: text(w), error: 'shape-effect-reversed', why: 'misjudged the effect of branching: more branching means a more compact molecule and a LOWER boiling point' })).filter((c) => c.value !== right)),
        explanation: `All have the same formula and molar mass, and all are nonpolar, so dispersion forces decide. ${reasonText.charAt(0).toUpperCase()}${reasonText.slice(1)}.\nIncreasing boiling point: ${sorted.map((m) => `${m[0]} (${m[2]} °C)`).join(' < ')}.`,
      };
    }
    const hi = kind === 'highest';
    const right = hi ? sorted[sorted.length - 1] : sorted[0];
    const others = fam.members.filter((m) => m !== right);
    return {
      variant: `${kind}-${fam.formula}`,
      stem: `${fam.members.length === 2 ? 'Two molecules' : 'Three molecules'} with the formula ${fam.formula} differ only in shape: ${fam.members.map((m) => `${m[0]}, with ${m[1]}`).join('; ')}. Which has the ${hi ? 'HIGHEST' : 'LOWEST'} boiling point?`,
      ...h.choices(right[0], others.map((m) => ({ value: m[0], error: hi ? 'picked-a-more-compact-isomer' : 'picked-a-less-compact-isomer', why: `${m[0]} is ${hi ? 'more compact' : 'more elongated'} than ${right[0]}, so it has ${hi ? 'less' : 'more'} surface contact and ${hi ? 'weaker' : 'stronger'} dispersion forces` })).concat(others.length < 3 ? [{ value: 'They have the same boiling point, because they have the same formula.', error: 'same-formula-same-bp', why: 'the formula fixes the molar mass, not the shape, and the shape changes the contact between molecules' }, { value: 'It cannot be known without the molar masses.', error: 'needs-molar-mass', why: 'the molar masses are identical (same formula); the shape decides' }] : [])),
      explanation: `Isomers have the same molar mass, so only the shape differs. ${reasonText.charAt(0).toUpperCase()}${reasonText.slice(1)}. Boiling points: ${sorted.map((m) => `${m[0]} ${m[2]} °C`).join(', ')}, so ${right[0]} is ${hi ? 'highest' : 'lowest'}.`,
    };
  },
});

// ---------------------------------------------------------------------------
// States at room temperature
// ---------------------------------------------------------------------------
register({
  id: 'chem1-10-room-temperature-state',
  mental: true,
  chapterId: CH,
  section: '10-2',
  band: 2,
  name: 'Gas, liquid or solid at room temperature, from the forces between the particles',
  concepts: ['dispersion-forces-polarizability', 'intermolecular-forces-boiling-point'],
  generate: (rng, h) => {
    const known = SUBSTANCES.filter((s) => stateAt25(s));
    const want = h.pick(['gas', 'liquid', 'solid', 'liquid']);
    const pool = known.filter((s) => stateAt25(s) === want);
    const right = h.pick(pool);
    // One of each of the other two states first, so the options always span the possibilities, then any other non-matching substance.
    const wrong = [];
    for (const st of ['gas', 'liquid', 'solid'].filter((x) => x !== want)) wrong.push(h.pick(known.filter((s) => stateAt25(s) === st)));
    wrong.push(h.pick(known.filter((s) => stateAt25(s) !== want && !wrong.includes(s))));
    const why = (s) => `${s.f} has a boiling point of ${s.bp} °C${s.mp !== undefined ? ` and a melting point of ${s.mp} °C` : ''}, so at 25 °C it is a ${stateAt25(s)}`;
    return {
      variant: `${want}`,
      stem: `Which of ${[right, ...wrong.filter((s) => s !== right)].map((s) => s.f).sort().join(', ').replace(/, ([^,]+)$/, ' and $1')} is a ${want} at 25 °C and 1 atm?`,
      ...h.choices(nm(right), wrong.filter((s) => s !== right).map((s) => ({ value: nm(s), error: `${stateAt25(s)}-mistaken-for-${want}`, why: why(s) }))),
      explanation: `Compare the temperature with the melting and boiling points, which reflect the strength of the forces between particles: below the melting point a substance is solid, between melting and boiling it is liquid, above boiling it is gas. ${nm(right)}: ${why(right)}.`,
    };
  },
});

// ---------------------------------------------------------------------------
// What is overcome: bonds or forces between molecules
// ---------------------------------------------------------------------------
register({
  id: 'chem1-10-bond-vs-imf',
  mental: true,
  chapterId: CH,
  section: '10-2',
  band: 2,
  name: 'Intramolecular bonds versus intermolecular forces: what a phase change breaks',
  concepts: ['intermolecular-vs-intramolecular', 'intermolecular-forces-boiling-point'],
  generate: (rng, h) => {
    const kind = h.pick(['what-is-overcome', 'what-is-overcome', 'compare-strength', 'classify', 'ratio']);
    if (kind === 'what-is-overcome') {
      const EVENTS = [
        { text: 'liquid water boils', answer: 'hydrogen bonds and other attractions BETWEEN H₂O molecules', wrong: 'the O–H covalent bonds INSIDE each H₂O molecule' },
        { text: 'solid iodine, I₂, sublimes', answer: 'dispersion forces between I₂ molecules', wrong: 'the I–I covalent bonds inside each I₂ molecule' },
        { text: 'liquid ethanol evaporates', answer: 'hydrogen bonding and other attractions between ethanol molecules', wrong: 'the C–C and C–O covalent bonds inside each ethanol molecule' },
        { text: 'liquid bromine, Br₂, boils', answer: 'dispersion forces between Br₂ molecules', wrong: 'the Br–Br covalent bonds inside each Br₂ molecule' },
        { text: 'solid carbon tetrachloride, CCl₄, melts', answer: 'dispersion forces between CCl₄ molecules', wrong: 'the C–Cl covalent bonds inside each molecule' },
        { text: 'liquid ammonia boils', answer: 'hydrogen bonding and other attractions between NH₃ molecules', wrong: 'the N–H covalent bonds inside each NH₃ molecule' },
      ];
      const e = h.pick(EVENTS);
      return {
        variant: kind,
        stem: `When ${e.text}, which interactions are overcome?`,
        ...h.choices(e.answer, [
          { value: e.wrong, error: 'broke-the-covalent-bonds', why: 'a phase change moves whole molecules apart; the covalent bonds inside them stay intact, and they are 10 to 100 times stronger than the forces between molecules' },
          { value: 'both the covalent bonds inside the molecules and the forces between them', error: 'broke-both', why: 'only the forces between the molecules are overcome; the molecules themselves remain whole' },
          { value: 'the nuclei of the atoms, which are pulled apart', error: 'nuclear', why: 'nothing happens to the nuclei in a phase change' },
        ]),
        explanation: `A change of state separates whole molecules from one another, so the forces between them (intermolecular) are overcome. The covalent bonds inside each molecule (intramolecular) are not broken; breaking those is a chemical change. Typical energies: covalent bonds a few hundred kJ/mol, intermolecular forces a few to a few tens of kJ/mol.`,
      };
    }
    if (kind === 'compare-strength') {
      const pairs = [
        { q: 'a typical covalent bond (such as O–H, about 460 kJ/mol)', r: 'a hydrogen bond (about 10 to 40 kJ/mol)', answer: 'the covalent bond, by roughly a factor of ten or more' },
        { q: 'a hydrogen bond (about 10 to 40 kJ/mol)', r: 'a London dispersion interaction between small nonpolar molecules (about 0.5 to 5 kJ/mol)', answer: 'the hydrogen bond' },
        { q: 'a dipole-dipole interaction (about 5 to 25 kJ/mol)', r: 'a C–H covalent bond (about 410 kJ/mol)', answer: 'the C–H covalent bond' },
      ];
      const c = h.pick(pairs);
      return {
        variant: kind,
        stem: `Which is stronger, ${c.q} or ${c.r}?`,
        ...h.choices(c.answer, [
          { value: `${c.q.startsWith('a hydrogen') ? 'the dispersion interaction' : c.q.startsWith('a dipole') ? 'the dipole-dipole interaction' : 'the hydrogen bond'}, because it is a "bond" with a charge`, error: 'ranked-in-reverse', why: 'the stronger interaction is the covalent bond in the first and third comparisons, and the hydrogen bond in the second' },
          { value: 'they are about the same strength', error: 'treated-as-equal', why: 'they differ by an order of magnitude or more' },
          { value: 'it depends only on the temperature', error: 'temperature-only', why: 'the strengths are properties of the interactions themselves' },
        ]),
        explanation: `Typical strengths: covalent bonds ~400 to 460 kJ/mol; hydrogen bonds ~10 to 40; dipole-dipole ~5 to 25; dispersion ~0.5 to 5. Even a "strong" intermolecular force like hydrogen bonding is at least about ten times weaker than a covalent bond, which is why intermolecular forces control melting and boiling while bonds control chemical reactions.`,
      };
    }
    if (kind === 'classify') {
      const items = [
        { text: 'The O–H bond inside a water molecule', answer: 'intramolecular (a covalent bond)' },
        { text: 'The attraction between the H of one water molecule and the O of another', answer: 'intermolecular (a hydrogen bond)' },
        { text: 'The attraction between two argon atoms', answer: 'intermolecular (a dispersion force)' },
        { text: 'The N≡N bond inside a nitrogen molecule', answer: 'intramolecular (a covalent bond)' },
        { text: 'The attraction between the δ+ end of one HCl molecule and the δ− end of the next', answer: 'intermolecular (a dipole-dipole attraction)' },
      ];
      const it = h.pick(items);
      const all = ['intramolecular (a covalent bond)', 'intermolecular (a hydrogen bond)', 'intermolecular (a dispersion force)', 'intermolecular (a dipole-dipole attraction)'];
      return {
        variant: kind,
        stem: `${it.text} is best classified as ____.`,
        ...h.choices(it.answer, all.filter((a) => a !== it.answer).map((a) => ({ value: a, error: a.startsWith('intramolecular') ? 'bond-between-molecules' : 'wrong-force', why: `that is not the kind of interaction described: ${it.answer}` }))),
        explanation: `Intramolecular means INSIDE a molecule (covalent bonds); intermolecular means BETWEEN molecules (dispersion, dipole-dipole, hydrogen bonding). ${it.text}: ${it.answer}.`,
      };
    }
    const E = h.pick([{ n: 'O–H', e: 460, mol: 'H₂O', vap: 40.7 }, { n: 'C–H', e: 410, mol: 'CH₄', vap: 8.2 }, { n: 'H–Cl', e: 430, mol: 'HCl', vap: 16.2 }]);
    const r = E.e / E.vap;
    return {
      variant: kind,
      stem: `Breaking one mole of ${E.n} bonds takes about ${E.e} kJ. Vaporizing one mole of liquid ${E.mol} takes about ${E.vap} kJ. About how many times more energy does it take to break the ${E.n} bonds than to vaporize the liquid?`,
      ...h.choices(`about ${sig(r, 2)} times`, [
        { value: `about ${sig(1 / r, 2)} times`, error: 'ratio-inverted', why: 'inverted the ratio. The bond energy is the LARGER number' },
        { value: 'about 1 time, because both involve the same molecules', error: 'treated-as-equal', why: 'the energies are very different; vaporizing leaves the molecules intact' },
        { value: `about ${sig(E.e + E.vap, 2)} times`, error: 'added-instead-of-divided', why: 'added the energies instead of dividing them' },
      ]),
      explanation: `${E.e} kJ ÷ ${E.vap} kJ = ${sig(r, 3)}. The covalent bonds take many times more energy to break than the forces between the molecules, which is why boiling a liquid leaves its molecules whole.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Kinetic energy against intermolecular forces: why a substance is a solid, liquid or gas
// ---------------------------------------------------------------------------
register({
  id: 'chem1-10-ke-vs-imf-phase',
  mental: true,
  chapterId: CH,
  section: '10-2',
  band: 2,
  name: 'Phase as a competition between kinetic energy and intermolecular forces',
  concepts: ['intermolecular-vs-intramolecular', 'intermolecular-forces-boiling-point'],
  generate: (rng, h) => {
    const kind = h.pick(['hcl-vs-f2', 'cool-or-compress', 'bp-as-indicator', 'evaluate-claim', 'same-ke']);
    if (kind === 'hcl-vs-f2') {
      const [A, B] = h.pick([['HCl', 'F₂'], ['CO', 'N₂'], ['ICl', 'Br₂'], ['CH₃Cl', 'C₂H₆']]).map(bySymbol);
      return {
        variant: kind,
        stem: `${A.f} and ${B.f} have nearly the same molar mass (${A.M.toFixed(1)} and ${B.M.toFixed(1)} g/mol). At a temperature where both are present as vapor, ${A.f} condenses to a liquid more easily than ${B.f}. Why?`,
        ...h.choices(`${A.f} molecules are polar and attract each other through dipole-dipole forces in addition to dispersion forces; ${B.f} molecules have dispersion forces only.`, [
          { value: `${A.f} has the stronger covalent bond, so its molecules stay together.`, error: 'covalent-bond-strength', why: 'condensing does not involve the covalent bonds inside molecules; it is the attractions between molecules that matter' },
          { value: `${B.f} molecules move more slowly, so they cannot condense.`, error: 'kinetic-energy-misjudged', why: 'at the same temperature the molecules have the same average kinetic energy; the difference is the attractions' },
          { value: `${B.f} has a larger permanent dipole than ${A.f}.`, error: 'dipole-reversed', why: `${B.f} is nonpolar, with no permanent dipole` },
        ]),
        explanation: `At the same temperature both have the same average kinetic energy and similar dispersion forces. ${A.f} is polar, so it has dipole-dipole attractions in addition, which are enough to hold molecules together when they cool, while ${B.f}'s weaker dispersion-only forces are not. Boiling points: ${A.f} ${A.bp} °C, ${B.f} ${B.bp} °C.`,
      };
    }
    if (kind === 'cool-or-compress') {
      const change = h.pick([
        { text: 'lowering the temperature', answer: 'The molecules have less kinetic energy, so the attractions between them can hold them together.' },
        { text: 'raising the pressure', answer: 'The molecules are pushed closer together, so the attractions between them become stronger.' },
      ]);
      return {
        variant: kind,
        stem: `Which statement best explains why ${change.text} can turn a liquid into a solid?`,
        ...h.choices(change.answer, [
          { value: change.text === 'lowering the temperature' ? 'The molecules gain kinetic energy and lock into place.' : 'The molecules gain kinetic energy as they are squeezed and lock into place.', error: 'kinetic-energy-direction-reversed', why: 'cooling REMOVES kinetic energy; squeezing does not add the kind of energy that frees molecules' },
          { value: 'The covalent bonds inside each molecule strengthen.', error: 'covalent-bonds-change', why: 'freezing does not change the covalent bonds; it changes how the molecules pack' },
          { value: 'The molecules lose mass, so they settle.', error: 'mass-changes', why: 'the molecules keep their mass' },
        ]),
        explanation: `Whether a substance is a solid, liquid or gas depends on the competition between intermolecular attractions, which pull particles together, and kinetic energy, which lets them separate. Cooling lowers the kinetic energy; compressing moves the particles close enough for the attractions to act strongly. Either way the attractions win and a solid forms.`,
      };
    }
    if (kind === 'bp-as-indicator') {
      return {
        variant: kind,
        stem: h.pick([
          'Why can the boiling point of a molecular substance be used as an indicator of the strength of its intermolecular forces?',
          `${cap(h.pick(['hexane', 'ethanol', 'water', 'chloroform', 'acetone']))} boils at a higher temperature than ${h.pick(['propane', 'methane', 'neon', 'ethane'])}. Why does a higher boiling point point to stronger intermolecular forces?`,
          'What is the connection between the boiling point of a liquid and the strength of the attractions between its molecules?',
        ]),
        ...h.choices('Boiling happens when molecules have enough kinetic energy to overcome the attractions between them, so stronger attractions need a higher temperature.', [
          { value: 'Boiling breaks the covalent bonds, so a higher boiling point means stronger bonds.', error: 'broke-the-covalent-bonds', why: 'the covalent bonds stay intact during boiling' },
          { value: 'Boiling requires the molar mass to increase, so a higher boiling point means a larger molar mass.', error: 'molar-mass-only', why: 'molar mass affects dispersion forces, but it is the total strength of ALL the attractions that sets the boiling point' },
          { value: 'Boiling occurs when the polarity falls, so a higher boiling point means lower polarity.', error: 'polarity-reversed', why: 'higher polarity adds dipole-dipole attractions, raising the boiling point' },
        ]),
        explanation: `A liquid boils when its molecules have enough kinetic energy to escape the attractions that hold them together. The stronger those attractions, the higher the temperature needed, so comparing boiling points compares intermolecular force strength (for substances of similar type).`,
      };
    }
    if (kind === 'evaluate-claim') {
      return {
        variant: kind,
        stem: 'A student says: "Going down group 16, the hydrides H₂S, H₂Se and H₂Te get less polar, so their boiling points must decrease." Which response is best?',
        ...h.choices('The claim is incomplete: the molecules get larger, which strengthens dispersion forces enough to raise the boiling points even as the polarity falls slightly.', [
          { value: 'The claim is correct, because polarity is always the main factor in boiling points.', error: 'polarity-always-dominates', why: 'size and polarizability can outweigh a small drop in polarity' },
          { value: 'The claim is correct only for H₂Te.', error: 'half-right', why: 'the trend is the same for all three: boiling points rise down the group' },
          { value: 'The claim is incorrect because the molecules get MORE polar down the group.', error: 'polarity-direction-wrong', why: 'the molecules do get slightly less polar; the error is in what that implies' },
        ]),
        explanation: `H₂S −60 °C, H₂Se −41 °C, H₂Te −2 °C: the boiling points rise. Dispersion forces grow strongly with size, and that outweighs the slight loss of dipole-dipole strength.`,
      };
    }
    const [lo, hi] = [bySymbol(h.pick(['HCl', 'CH₃OH', 'H₂O'])), bySymbol(h.pick(['Ar', 'N₂', 'CH₄']))];
    return {
      variant: kind,
      stem: `Samples of ${lo.f} and ${hi.f} vapor are both at the same temperature. Which statement is correct?`,
      ...h.choices('Their molecules have the same average kinetic energy, but the stronger attractions in one make it easier to condense.', [
        { value: 'The heavier molecules have more kinetic energy.', error: 'kinetic-energy-follows-mass', why: 'average kinetic energy depends only on temperature' },
        { value: 'The molecules of one have no kinetic energy because the other is a stronger attractor.', error: 'absurd', why: 'all gas molecules move; attractions do not remove kinetic energy' },
        { value: 'Their molecules must also have the same speed.', error: 'same-ke-same-speed', why: 'the same kinetic energy means different speeds for different masses' },
      ]),
      explanation: `At one temperature all molecules have the same average kinetic energy. What differs is the strength of the attractions, which decides how easily the vapor condenses on cooling.`,
    };
  },
});
