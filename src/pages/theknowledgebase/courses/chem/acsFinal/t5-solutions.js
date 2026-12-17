// ACS guide, Chapter 5 Solutions and Aqueous Reactions Part 1, pages 57-68: SQ-1..SQ-11, PQ-1..PQ-30.
// Key (p. 68): SQ 1C 2D 3B 4C 5B 6A 7A 8C 9C 10A 11A. PQ 1A 2C 3C 4B 5B 6A 7C 8C 9A 10B 11C 12A 13D 14D 15A
// 16B 17C 18D 19A 20C 21D 22C 23B 24D 25D 26D 27B 28B 29A 30B.
// SQ-2 (2.79 vs 2.78 g) and SQ-3 (0.87 vs 0.86 g) were keyed after rounding mid-calculation; they carry written
// explanations. The particle drawings (SQ-5, SQ-8, PQ-2) are figure data; the weak-acid, molarity (compare) and
// excess-ions styles draw their own.

import { acsMolar, acsMass, parseFormula, sub, sf, sci, fx, pickN, shuffled, cap, CATIONS, ANIONS, ionicFormula, cationName, soluble, chg, el } from './common.js';

const M = (f) => acsMolar(f);

// ------------------------------------------------------------------------------------------------
// Electrolytes and acids

const STRONG_ACIDS = ['HCl', 'HBr', 'HI', 'HNO3', 'H2SO4', 'HClO4', 'HClO3'];
const WEAK_ACIDS = ['HF', 'HCN', 'HNO2', 'HC2H3O2', 'H2CO3', 'HClO', 'H2S', 'H3PO4', 'HCOOH', 'HClO2', 'H2SO3', 'HBrO'];
const STRONG_BASES = ['NaOH', 'KOH', 'LiOH', 'Ba(OH)2', 'Sr(OH)2', 'RbOH'];
const WEAK_BASES = ['NH3', 'CH3NH2'];
const SALTS = ['NaNO3', 'KCl', 'NaCl', 'CaCl2', 'K2SO4', 'MgBr2', 'NH4Cl', 'LiNO3', 'Na2CO3', 'KBr'];
const NONELEC = ['C6H12O6', 'C12H22O11', 'CH3OH', 'C2H5OH', 'CO(NH2)2', 'C3H8O3'];
const NAMES = { C6H12O6: 'glucose', C12H22O11: 'sucrose', CH3OH: 'methanol', C2H5OH: 'ethanol', 'CO(NH2)2': 'urea', C3H8O3: 'glycerol', HCOOH: 'formic acid', HC2H3O2: 'acetic acid', CH3NH2: 'methylamine' };
const show = (f) => (f === 'HCOOH' ? 'HCOOH' : f === 'CH3NH2' ? 'CH₃NH₂' : sub(f));
const classOf = (f) => (STRONG_ACIDS.includes(f) || STRONG_BASES.includes(f) || SALTS.includes(f) ? 'strong' : WEAK_ACIDS.includes(f) || WEAK_BASES.includes(f) ? 'weak' : 'non');
const why = (f) => (STRONG_ACIDS.includes(f) ? 'a strong acid (ionizes completely)' : STRONG_BASES.includes(f) ? 'a strong base (dissociates completely)' : SALTS.includes(f) ? 'a soluble ionic compound (dissociates completely)'
  : WEAK_ACIDS.includes(f) ? 'a weak acid (only partly ionized)' : WEAK_BASES.includes(f) ? 'a weak base (only partly ionized)' : 'a molecular compound that dissolves without forming ions');

const styleElectrolyte = {
  id: 'electrolyte', title: 'Strong, weak and nonelectrolytes',
  ladder: [
    'You need the meaning of strong, weak and nonelectrolyte, and the short list of strong acids and strong bases.',
    'Strong electrolytes break up completely into ions: soluble ionic compounds, the strong acids (HCl, HBr, HI, HNO₃, H₂SO₄, HClO₄, HClO₃) and the strong bases (group 1 hydroxides, Ba(OH)₂, Sr(OH)₂).',
    'Weak electrolytes ionize only partly: weak acids (HF, HCN, HNO₂, acetic acid ...) and weak bases (NH₃).',
    'Nonelectrolytes are molecular compounds that are not acids or bases (sugars, alcohols, urea).',
  ],
  gen(h, p) {
    const want = p?.want ?? h.pick(['weak', 'weak', 'strong', 'non', 'strongest']);
    const pools = { strong: [...STRONG_ACIDS, ...STRONG_BASES, ...SALTS], weak: [...WEAK_ACIDS, ...WEAK_BASES], non: NONELEC };
    if (want === 'strongest') {
      const r = h.pick(STRONG_ACIDS.concat(SALTS.slice(0, 4)));
      const w = pickN(h, [...WEAK_ACIDS, ...WEAK_BASES, ...NONELEC], 3);
      return {
        stem: 'What is the strongest electrolyte in dilute aqueous solution?', right: show(r), wrong: w.map(show),
        explanation: `${show(r)} is ${why(r)}, so it gives the most ions. ${w.map((f) => `${show(f)} is ${why(f)}`).join('; ')}.`,
      };
    }
    const r = h.pick(pools[want]);
    const others = shuffled(h, Object.entries(pools).filter(([k]) => k !== want).flatMap(([, v]) => v)).slice(0, 3);
    const word = { weak: 'a weak electrolyte', strong: 'a strong electrolyte', non: 'a nonelectrolyte' }[want];
    return {
      stem: `Which compound is ${word} when dissolved in water?`, right: show(r), wrong: others.map(show),
      explanation: `${show(r)}${NAMES[r] ? ` (${NAMES[r]})` : ''} is ${why(r)}.\n${others.map((f) => `${show(f)} is ${why(f)}`).join('; ')}.`,
    };
  },
};

// Particle pictures. Dissolved species are labelled circles (a cation small, an anion large), as in the guide.
const ionSp = (label) => ({ parts: [{ r: /⁺$/.test(label) ? 10 : 13, fill: /^NO₃/.test(label) ? 'hatch' : 'light', t: label, size: 8 }] });
const WATER = { parts: [{ dx: -7, dy: -5, r: 4.5, fill: 'light' }, { dx: 7, dy: -5, r: 4.5, fill: 'light' }, { dy: 3, r: 6.5, fill: 'dark' }] };
const SOLUTE = { parts: [{ r: 7, fill: 'dark' }, { r: 2, fill: 'light' }] };
/** A circular beaker with s solute particles among w water molecules. */
const beaker = (s, w) => ({
  kind: 'particles', W: 120, H: 120, species: { solute: SOLUTE, water: WATER },
  boxes: [{ frame: 'circle', items: [{ sp: 'solute', n: s }, { sp: 'water', n: w }].filter((x) => x.n > 0) }],
});
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const beakerText = (s, w) => `${plural(s, 'solute particle', 'solute particles')} among ${plural(w, 'water molecule', 'water molecules')}`;

// The weak acid HA as molecules and ions (water not shown): the H is a shaded circle, A a labelled open one.
function acidBox(a, an, counts) {
  const aLab = a.slice(1), rA = [...aLab].length > 1 ? 11 : 9;
  const A = { parts: [{ r: rA, fill: 'light', t: aLab, size: 9 }] }, H = { parts: [{ r: 7, fill: 'hatch', t: 'H', size: 9 }] };
  const species = {
    HA: { parts: [{ dx: -5, dy: 5, r: rA, fill: 'light', t: aLab, size: 9 }, { dx: 7, dy: -5, r: 7, fill: 'hatch', t: 'H', size: 9 }] },
    Hion: { parts: [{ r: 7, fill: 'hatch', t: 'H⁺', size: 9 }] }, Aion: { parts: [{ r: rA + 1, fill: 'light', t: an, size: 9 }] },
    H2: { parts: [{ dx: -6, r: 7, fill: 'hatch', t: 'H', size: 9 }, { dx: 6, r: 7, fill: 'hatch', t: 'H', size: 9 }] },
    A2: { parts: [{ dx: -(rA - 1), r: rA, fill: 'light', t: aLab, size: 9 }, { dx: rA - 1, r: rA, fill: 'light', t: aLab, size: 9 }] },
    Hat: H, Aat: A,
  };
  return {
    kind: 'particles', W: 120, H: 104, species,
    boxes: [{ items: Object.entries(counts).filter(([, n]) => n > 0).map(([sp, n]) => ({ sp, n })) }],
  };
}

const styleWeakAcid = {
  id: 'weak-acid', title: 'Weak acids and bases in water: which ones, and what particles are present',
  ladder: [
    'You need the list of strong acids (HCl, HBr, HI, HNO₃, H₂SO₄, HClO₄, HClO₃); every other acid is weak.',
    'A weak acid or base ionizes only a little: the solution is MOSTLY un-ionized molecules.',
    'So a picture of a weak acid shows mostly intact HA molecules with a few H⁺ (H₃O⁺) and A⁻ ions; a strong acid shows only ions.',
    'NH₃ is a weak base: mostly NH₃ molecules with a small number of NH₄⁺ and OH⁻ ions.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['which', 'which', 'particles', 'picture']);
    if (mode === 'which') {
      if (h.rng() < 0.3) {
        const wb = h.pick(['NH3', 'CH3NH2']), others = pickN(h, STRONG_BASES, 3);
        return { stem: 'Which is a weak base in water?', right: show(wb), wrong: others.map(show), explanation: `${show(wb)} accepts H⁺ from water only partly, so it is a weak base. Group 1 hydroxides, Ba(OH)₂ and Sr(OH)₂ are strong bases (they dissociate completely).` };
      }
      const strong = h.rng() < 0.3;
      const r = strong ? h.pick(STRONG_ACIDS) : h.pick(WEAK_ACIDS);
      const others = pickN(h, strong ? WEAK_ACIDS : STRONG_ACIDS, 3);
      return { stem: `What is a ${strong ? 'strong' : 'weak'} acid in water?`, right: show(r), wrong: others.map(show), explanation: `${show(r)} is ${strong ? 'one of the strong acids' : 'not on the strong-acid list, so it is weak'}. The strong acids are HCl, HBr, HI, HNO₃, H₂SO₄, HClO₄ and HClO₃.${r === 'HF' ? ' HF is weak even though HCl, HBr and HI are strong.' : ''}` };
    }
    if (mode === 'particles') {
      const [f, ion1, ion2, kind] = h.pick([['NH3', 'NH₄⁺', 'OH⁻', 'base'], ['HF', 'H₃O⁺', 'F⁻', 'acid'], ['HC2H3O2', 'H₃O⁺', 'C₂H₃O₂⁻', 'acid'], ['HCN', 'H₃O⁺', 'CN⁻', 'acid'], ['HNO2', 'H₃O⁺', 'NO₂⁻', 'acid']]);
      return {
        stem: `What particles would be present in ${show(f)}(aq)?`,
        right: `water molecules and ${show(f)} molecules and a small number of ${ion1} ions and ${ion2} ions`,
        wrong: [`water molecules, ${ion1} ions and ${ion2} ions`, `water molecules and ${show(f)} molecules`, kind === 'base' ? 'water molecules, H₃O⁺ ions and NH₂⁻ ions' : `water molecules, ${ion1} ions, ${ion2} ions and H₂ molecules`],
        explanation: `${show(f)} is a weak ${kind}: only a small fraction reacts with water to give ${ion1} and ${ion2}. So the solution holds mostly ${show(f)} molecules plus a few ions. "Only ions" would be a strong ${kind}; "no ions" would be a nonelectrolyte.`,
      };
    }
    const [a, an] = h.pick([['HF', 'F⁻'], ['HCN', 'CN⁻'], ['HNO₂', 'NO₂⁻'], ['HClO', 'ClO⁻']]);
    return {
      choiceFigs: {
        [`mostly intact ${a} molecules with a few H⁺ and ${an} ions`]: acidBox(a, an, { HA: 3, Hion: 1, Aion: 1 }),
        [`only H⁺ and ${an} ions, no ${a} molecules`]: acidBox(a, an, { Hion: 4, Aion: 4 }),
        [`only intact ${a} molecules, no ions`]: acidBox(a, an, { HA: 4 }),
        [`H₂ molecules and ${an.replace('⁻', '₂')} molecules`]: acidBox(a, an, { H2: 2, A2: 2 }),
        [`equal numbers of intact ${a} molecules and of ions`]: acidBox(a, an, { HA: 2, Hion: 2, Aion: 2 }),
      },
      stem: `Which description best illustrates how the weak acid ${a} exists in aqueous solution (water molecules not shown)?`,
      right: `mostly intact ${a} molecules with a few H⁺ and ${an} ions`,
      wrong: [`only H⁺ and ${an} ions, no ${a} molecules`, `only intact ${a} molecules, no ions`, `H₂ molecules and ${an.replace('⁻', '₂')} molecules`, `equal numbers of intact ${a} molecules and of ions`],
      explanation: `A weak acid ionizes only partly, so most of it stays as ${a} molecules and only a few H⁺ (H₃O⁺) and ${an} ions form. Complete ionization would be a strong acid; no ions at all would be a nonelectrolyte.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// Molarity, ion concentration and dilution

const SOLUTES = [['Mg(NO3)2', 'magnesium nitrate'], ['Li3PO4', 'lithium phosphate'], ['MgSO4', 'magnesium sulfate'], ['NaC2H3O2', 'sodium acetate'], ['KCl', 'potassium chloride'],
  ['CuSO4', 'copper(II) sulfate'], ['Na2CO3', 'sodium carbonate'], ['CaCl2', 'calcium chloride'], ['KMnO4', 'potassium permanganate'], ['NaOH', 'sodium hydroxide'], ['C6H12O6', 'glucose'], ['K2Cr2O7', 'potassium dichromate'], ['AgNO3', 'silver nitrate'], ['NH4Cl', 'ammonium chloride']];
const styleMolarity = {
  id: 'molarity', title: 'Molarity: mass, volume or concentration of a solution',
  ladder: [
    'You need the definition M = moles of solute ÷ liters of SOLUTION, and molar mass.',
    'Convert mL to L (÷ 1000) before using M.',
    'Moles = M × L; mass = moles × molar mass. Rearrange for whichever quantity is missing.',
    'A solution is made by dissolving the solute and adding water UP TO the final volume, not by adding that volume of water.',
  ],
  gen(h, p) {
    const [f, name] = p ? SOLUTES.find((x) => x[0] === p.f) : h.pick(SOLUTES);
    const mode = p?.mode ?? h.pick(p ? ['mass', 'mass', 'volume', 'conc', 'procedure'] : ['mass', 'mass', 'volume', 'conc', 'procedure', 'compare']);
    if (mode === 'compare') {
      const most = h.rng() < 0.7;
      for (let t = 0; t < 40; t++) {
        const opts = Array.from({ length: 4 }, () => [h.int(0, 6), h.int(1, 6)]);
        const frac = opts.map(([x, y]) => x / (x + y));
        if (new Set(opts.map((o) => o.join())).size < 4 || frac.some((a, i) => frac.some((b, j) => i < j && Math.abs(a - b) < 1e-9))) continue;
        const best = opts[frac.indexOf(most ? Math.max(...frac) : Math.min(...frac))];
        const txt = ([x, y]) => beakerText(x, y);
        return {
          stem: `Which diagram represents the ${most ? 'most' : 'least'} concentrated solution?`,
          choiceFigs: Object.fromEntries(opts.map((o) => [txt(o), beaker(...o)])),
          right: txt(best), wrong: opts.filter((o) => o !== best).map(txt),
          explanation: `Concentration is the amount of solute per amount of solution, so compare the fraction of all the particles that are solute: ${opts.map((o, i) => `${txt(o)} is ${o[0]}/${o[0] + o[1]} = ${fx(frac[i], 2)}`).join('; ')}.\nThe ${most ? 'largest' : 'smallest'} fraction is ${txt(best)}.`,
        };
      }
      return null;
    }
    const V = p?.V ?? h.pick([250.0, 500.0, 100.0, 750.0, 50.00, 200.0]);
    const Mv = p?.Mc ?? h.pick([0.0750, 0.200, 0.110, 0.150, 0.500, 0.0250, 1.25]);
    const mol = (V / 1000) * Mv;
    const g = mol * M(f);
    if (mode === 'mass') {
      const fmt = (v) => `${sf(v, 3)} g`;
      return {
        stem: `What mass (in g) of ${name}, ${sub(f)}, is required to produce ${fx(V, V < 100 ? 2 : 1)} mL of a ${sf(Mv, 3)} M solution?`,
        right: fmt(g), wrong: [fmt(mol), fmt(V * Mv / M(f)), fmt(g * 1000), fmt(mol * (M(f) - (f.includes('(') ? M(f) / 3 : 10))), fmt(Mv * M(f))],
        explanation: `Moles = ${sf(Mv, 3)} mol/L × ${fx(V / 1000, 4)} L = ${sf(mol, 3)} mol. Mass = ${sf(mol, 3)} mol × ${fx(M(f), 2)} g·mol⁻¹ = ${fmt(g)}.\n\nStopping at moles, or forgetting mL → L, gives the wrong choices.`,
      };
    }
    if (mode === 'volume') {
      const gg = Number(sf(g, 3));
      const L = gg / M(f) / Mv;
      const fmt = (v) => (v < 0.01 ? `${sci(v, 3)} L` : `${sf(v, 3)} L`);
      return {
        stem: `What solution volume is needed to prepare a ${sf(Mv, 3)} M solution of ${sub(f)} using ${gg} g of the compound? The molar mass of ${sub(f)} is ${fx(M(f), 2)} g·mol⁻¹.`,
        right: fmt(L), wrong: [fmt(gg / M(f) * Mv), fmt(1 / L), fmt(gg / Mv / 1000 * 10), fmt(L * 1000 / 100)].filter((x) => x !== fmt(L)),
        explanation: `Moles = ${gg} ÷ ${fx(M(f), 2)} = ${sf(gg / M(f), 3)} mol. V = mol ÷ M = ${sf(gg / M(f), 3)} ÷ ${sf(Mv, 3)} = ${fmt(L)}.`,
      };
    }
    if (mode === 'conc') {
      const gg = Number(sf(g, 3));
      const c = gg / M(f) / (V / 1000);
      const fmt = (v) => `${sf(v, 3)} M`;
      return {
        stem: `What is the molar concentration of a solution made by dissolving ${gg} g of ${name} in water and diluting to ${fx(V, 1)} mL? The molar mass of ${sub(f)} is ${fx(M(f), 2)} g·mol⁻¹.`,
        right: fmt(c), wrong: [fmt(c * 1000 / V * (V / 1000) * (1000 / V) * V / 1000 * 0 + gg / V), fmt(gg / M(f)), fmt(c * (V / 1000) * (V / 1000)), fmt(M(f) / gg / (V / 1000) / 100)].filter((x) => x !== fmt(c)),
        explanation: `Moles = ${gg} ÷ ${fx(M(f), 2)} = ${sf(gg / M(f), 3)} mol; volume = ${fx(V / 1000, 4)} L. M = ${sf(gg / M(f), 3)} ÷ ${fx(V / 1000, 4)} = ${fmt(c)}.`,
      };
    }
    const fmtg = sf(g, 3), dbl = sf(g * 2, 3);
    const Lt = fx(V / 1000, 3);
    return {
      stem: `What is the best procedure to prepare ${Lt} L of a ${sf(Mv, 3)} M solution of ${sub(f)}? The molar mass of ${sub(f)} is ${fx(M(f), 1)} g·mol⁻¹.`,
      right: `Weigh ${fmtg} g of solute and add sufficient water to obtain a final volume of ${Lt} L.`,
      wrong: [`Weigh ${fmtg} g of solute and add ${Lt} L of water.`, `Weigh ${dbl} g of solute and add ${Lt} L of water.`, `Weigh ${dbl} g of solute and add sufficient water to obtain a final volume of ${Lt} L.`],
      explanation: `Moles = ${sf(Mv, 3)} × ${Lt} = ${sf(mol, 3)} mol × ${fx(M(f), 1)} = ${fmtg} g.\nMolarity is per liter of SOLUTION, so you dissolve the solute and add water up to ${Lt} L total; adding ${Lt} L of water would give a larger final volume.`,
    };
  },
};

const ION_SALTS = [['CaCl2', 'Cl', 'chloride', 2], ['AlBr3', 'Br', 'bromide', 3], ['Na2SO3', 'Na', 'sodium', 2], ['Na2SO4', 'Na', 'sodium', 2], ['K3PO4', 'K', 'potassium', 3], ['MgCl2', 'Cl', 'chloride', 2],
  ['Fe(NO3)3', 'NO3', 'nitrate', 3], ['Al2(SO4)3', 'SO4', 'sulfate', 3], ['Ca(NO3)2', 'NO3', 'nitrate', 2], ['Li2CO3', 'Li', 'lithium', 2], ['BaCl2', 'Cl', 'chloride', 2], ['NaCl', 'Cl', 'chloride', 1]];
const styleIonConc = {
  id: 'ion-conc', title: 'Concentration or mass of one ion in a solution',
  ladder: [
    'You need the formula of the compound to count ions per formula unit, and M = mol/L.',
    'A soluble ionic compound dissociates completely: [ion] = [compound] × (number of that ion in the formula).',
    'For a mass of an ion, find moles of the compound (M × L), multiply by the ion count, then by the ion\'s molar mass.',
    'When two solutions are mixed, add the MOLES of the ion from each, then divide by the TOTAL volume.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['conc', 'conc', 'mass', 'mix']);
    const [f, ion, ionName, k] = p ? ION_SALTS.find((x) => x[0] === p.f) : h.pick(ION_SALTS.filter(([, , , kk]) => kk > 1 || mode === 'mix'));
    const c = p?.c ?? h.pick([3.0, 0.50, 0.25, 1.2, 0.75, 0.150]);
    if (mode === 'conc') {
      const fmt = (v) => `${sf(v, 2)} M`;
      return {
        stem: `What is the molar concentration of the ${ionName} ion in a ${sf(c, 2)} M ${sub(f)} solution?`, right: fmt(c * k),
        wrong: [fmt(c), fmt(c / k), fmt(c * k * 2), fmt(c * (k + 1))].filter((w) => w !== fmt(c * k)),
        explanation: `${sub(f)} gives ${k} ${ionName} ion${k > 1 ? 's' : ''} per formula unit, so [${ionName}] = ${k} × ${sf(c, 2)} M = ${fmt(c * k)}.`,
      };
    }
    if (mode === 'mass') {
      const V = p?.V ?? h.pick([25, 50, 100, 10.0, 250]);
      const g = (V / 1000) * c * k * (ion === 'NO3' || ion === 'SO4' ? M(ion) : acsMass(ion));
      const fmt = (v) => (v < 0.1 ? `${sf(v, 2)} g` : `${sf(v, 2)} g`);
      return {
        stem: `What mass (in g) of ${ionName} ions are there in ${V} mL of ${sf(c, 2)} M ${sub(f)}? (Molar mass / g·mol⁻¹: ${sub(f)} ${fx(M(f), 1)})`,
        right: fmt(g), wrong: [fmt(g / k), fmt((V / 1000) * c * M(f)), fmt(g * 1000 / V / 10), fmt(g * 2), fmt((V / 1000) * c)].filter((w) => w !== fmt(g)),
        explanation: `Moles of ${sub(f)} = ${fx(V / 1000, 3)} L × ${sf(c, 2)} M = ${sf((V / 1000) * c, 3)} mol; × ${k} = ${sf((V / 1000) * c * k, 3)} mol ${ionName} × its molar mass = ${fmt(g)}.`,
      };
    }
    const partners = { Cl: ['NaCl', 1], Br: ['NaBr', 1], NO3: ['KNO3', 1], Na: ['NaCl', 1], SO4: ['K2SO4', 1], K: ['KCl', 1], Li: ['LiCl', 1] };
    const [f2, k2] = partners[ion] ?? ['NaCl', 1];
    const [v1, v2] = p ? [p.v1, p.v2] : [h.pick([25.0, 50.0, 20.0, 30.0]), h.pick([40.0, 25.0, 75.0, 50.0])];
    const c2 = p?.c2 ?? h.pick([0.35, 0.20, 0.10, 0.60]);
    const mol = (v1 / 1000) * c * k + (v2 / 1000) * c2 * k2;
    const ans = mol / ((v1 + v2) / 1000);
    const fmt = (v) => (v < 0.01 ? `${sci(v, 2)} mol·L⁻¹` : `${sf(v, 2)} mol·L⁻¹`);
    return {
      stem: `What is the concentration of the ${ionName} ion if ${fx(v1, 1)} mL of a ${sf(c, 2)} M ${sub(f)} solution combines with ${fx(v2, 1)} mL of a ${sf(c2, 2)} M ${sub(f2)} solution? Assume volumes are additive.`,
      right: fmt(ans), wrong: [fmt(((v1 / 1000) * c + (v2 / 1000) * c2) / ((v1 + v2) / 1000)), fmt(mol), fmt(c * k + c2 * k2), fmt(mol / ((v1 + v2)))].filter((w) => w !== fmt(ans)),
      explanation: `Moles of ${ionName}: ${fx(v1 / 1000, 4)} L × ${sf(c, 2)} M × ${k} + ${fx(v2 / 1000, 4)} L × ${sf(c2, 2)} M × ${k2} = ${sf(mol, 3)} mol.\nTotal volume ${fx((v1 + v2) / 1000, 4)} L → ${fmt(ans)}.\n\nForgetting the ${k} ${ionName} per ${sub(f)}, or adding concentrations directly, gives the wrong choices.`,
    };
  },
};

const styleDilution = {
  id: 'dilution', title: 'Dilution: what changes, and new concentration or volume',
  ladder: [
    'You need M₁V₁ = M₂V₂: diluting adds water, not solute.',
    'The MOLES of solute stay the same; the volume increases, so the molarity decreases.',
    'Rearrange for the unknown, keeping both volumes in the same unit.',
    'The answer for a diluted solution must be LESS concentrated than the stock.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? (p ? 'calc' : h.pick(['calc', 'calc', 'concept', 'make']));
    if (mode === 'concept') {
      const [what, dir] = h.pick([['water is being added to a concentrated NaOH solution', 'add'], ['water is being added to a concentrated HCl solution', 'add'], ['water slowly evaporates from an open beaker of NaCl solution', 'evap'], ['a KNO₃ solution is diluted with distilled water', 'add']]);
      const opts = ['the moles of solute are decreasing, and the molarity is decreasing.', 'the moles of solute are decreasing, and the volume is increasing.', 'the volume of the solution is increasing, and the molarity is decreasing.', 'the volume of the solution is increasing and the molarity is increasing.', 'the volume of the solution is decreasing, and the molarity is increasing.', 'the moles of solute are increasing, and the molarity is increasing.'];
      const right = dir === 'add' ? opts[2] : opts[4];
      return { stem: `As ${what},`, right, wrong: opts.filter((o) => o !== right).slice(0, 4), explanation: `${dir === 'add' ? 'Adding water increases the volume' : 'Losing water decreases the volume'} while the moles of solute stay the same, so the molarity (mol ÷ L) ${dir === 'add' ? 'decreases' : 'increases'}.` };
    }
    if (mode === 'make') {
      const stockG = p?.stockG ?? h.pick([60, 40, 20, 80]), stockV = p?.stockV ?? h.pick([300, 200, 500]);
      const stockM = stockG / 40 / (stockV / 1000);
      const target = p?.target ?? h.pick([1, 0.5, 2].filter((x) => x < stockM));
      if (!(target < stockM)) return null;
      const tot = p?.tot ?? h.pick([100, 50, 200]);
      const vs = (tot * target) / stockM;
      if (Math.abs(vs - Math.round(vs)) > 1e-9) return null;
      const row = (a, b) => `${a} mL stock solution and ${b} mL distilled water`;
      return {
        stem: `A solution is made by dissolving ${stockG} g of NaOH (molar mass = 40 g·mol⁻¹) in enough distilled water to make ${stockV} mL of a stock solution. What volumes of this solution and distilled water, when mixed, will result in a solution that is approximately ${target} M NaOH?`,
        right: row(vs, tot - vs), wrong: [row(vs, tot), row(tot - vs, vs), row(vs * 3, tot - vs), row(vs, (tot - vs) * 2), row(vs / 2, tot - vs / 2), row(vs * 2, tot - vs * 2)].filter((w) => w !== row(vs, tot - vs) && !/-|NaN/.test(w)),
        explanation: `Stock: ${stockG} ÷ 40 = ${stockG / 40} mol in ${stockV / 1000} L = ${sf(stockM, 2)} M. To reach ${target} M you dilute ${sf(stockM / target, 2)}-fold: ${vs} mL of stock made up to ${tot} mL total, i.e. ${tot - vs} mL of water.`,
      };
    }
    const ask = p?.ask ?? h.pick(['M2', 'M2', 'V1', 'V2']);
    const M1 = p?.M1 ?? h.pick([11.8, 3.25, 6.00, 12.0, 18.0, 2.50, 0.850]);
    const V1 = p?.V1 ?? h.pick([28.2, 7.00, 10.0, 25.0, 15.0, 50.0]);
    const V2 = p?.V2 ?? h.pick([100.0, 25.00, 250.0, 500.0, 75.0]);
    if (V2 <= V1) return null;
    const M2 = (M1 * V1) / V2;
    if (ask === 'M2') {
      const fmt = (v) => `${sf(v, 3)} M`;
      return {
        stem: `What is the final concentration when ${sf(V1, 3)} mL of a ${sf(M1, 3)} M solution is diluted to ${fx(V2, 1)} mL?`, right: fmt(M2),
        wrong: [fmt((M1 * V2) / V1), fmt((V1 * V2) / M1 / 1000), fmt(M2 * 10), fmt(M1 * V1 / (V1 + V2) * 0.5), fmt((M1 * V1) / (V2 + V1))].filter((w) => w !== fmt(M2)),
        explanation: `M₂ = M₁V₁ ÷ V₂ = ${M1} M × ${V1} mL ÷ ${fx(V2, 1)} mL = ${fmt(M2)}. It must be smaller than ${M1} M.`,
      };
    }
    const fmt = (v) => `${sf(v, 3)} mL`;
    if (ask === 'V1') {
      return {
        stem: `What volume of ${sf(M1, 3)} M stock solution is needed to make ${fx(V2, 1)} mL of ${sf(M2, 3)} M solution?`, right: fmt(V1),
        wrong: [fmt((M1 * V2) / Number(sf(M2, 3))), fmt(V2 - V1), fmt((Number(sf(M2, 3)) * M1) / V2 * 1000), fmt(V1 * 10)].filter((w) => w !== fmt(V1)),
        explanation: `V₁ = M₂V₂ ÷ M₁ = ${sf(M2, 3)} × ${fx(V2, 1)} ÷ ${M1} = ${fmt(V1)} of stock, diluted to ${fx(V2, 1)} mL.`,
      };
    }
    return {
      stem: `To what final volume must ${sf(V1, 3)} mL of ${sf(M1, 3)} M solution be diluted to give a ${sf(M2, 3)} M solution?`, right: fmt(V2),
      wrong: [fmt(V2 - V1), fmt((V1 * Number(sf(M2, 3))) / M1), fmt(V2 + V1), fmt(V2 / 10)].filter((w) => w !== fmt(V2)),
      explanation: `V₂ = M₁V₁ ÷ M₂ = ${M1} × ${V1} ÷ ${sf(M2, 3)} = ${fmt(V2)} total (that is ${fmt(V2 - V1)} of added water).`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// Solution stoichiometry and titrations

const ACIDS = [['HCl', 1], ['HNO3', 1], ['H2SO4', 2], ['HBr', 1], ['HClO4', 1], ['H3PO4', 3]];
const BASES = [['NaOH', 1], ['KOH', 1], ['Ba(OH)2', 2], ['Sr(OH)2', 2], ['Ca(OH)2', 2], ['LiOH', 1]];
const styleTitration = {
  id: 'titration', title: 'Solution stoichiometry: volume to neutralize or react completely',
  ladder: [
    'You need M = mol/L and the balanced equation (for acid-base: moles of H⁺ = moles of OH⁻).',
    'Find the moles of the substance you know: M × V(in L).',
    'Use the mole ratio (count the H⁺ per acid and OH⁻ per base, or the coefficients).',
    'Volume of the other solution = moles needed ÷ its molarity; convert to mL.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['acid-base', 'acid-base', 'rxn']);
    if (mode === 'rxn') {
      const RX = [['Fe(NO3)3', 2, 'K2C2O4', 3, '2Fe(NO₃)₃ + 3K₂C₂O₄ → Fe₂(C₂O₄)₃ + 6KNO₃'], ['AgNO3', 2, 'K2CrO4', 1, '2AgNO₃ + K₂CrO₄ → Ag₂CrO₄ + 2KNO₃'], ['Pb(NO3)2', 1, 'KI', 2, 'Pb(NO₃)₂ + 2KI → PbI₂ + 2KNO₃'], ['BaCl2', 1, 'Na2SO4', 1, 'BaCl₂ + Na₂SO₄ → BaSO₄ + 2NaCl'], ['AlCl3', 1, 'NaOH', 3, 'AlCl₃ + 3NaOH → Al(OH)₃ + 3NaCl']];
      const [a, ca, b, cb, eq] = h.pick(RX);
      const Va = h.pick([30.0, 25.0, 20.0, 50.0]), Ma = h.pick([0.100, 0.200, 0.150]), Mb = h.pick([0.200, 0.100, 0.300]);
      const Vb = (Va * Ma * cb) / ca / Mb;
      const fmt = (v) => `${sf(v, 3)} mL`;
      return {
        stem: `What volume of ${sf(Mb, 3)} M ${sub(b)} is required to react completely with ${fx(Va, 1)} mL of ${sf(Ma, 3)} M ${sub(a)}?\n${eq}`,
        right: fmt(Vb), wrong: [fmt((Va * Ma) / Mb), fmt((Va * Ma * ca) / cb / Mb), fmt(Vb * 2), fmt(Va), fmt(Vb / 2), fmt(Vb * 3), fmt(Va + Vb)].filter((w) => w !== fmt(Vb)),
        explanation: `${sub(a)}: ${fx(Va, 1)} mL × ${sf(Ma, 3)} M = ${sf(Va * Ma, 3)} mmol. × ${cb}/${ca} = ${sf((Va * Ma * cb) / ca, 3)} mmol ${sub(b)} ÷ ${sf(Mb, 3)} M = ${fmt(Vb)}.`,
      };
    }
    const [a, nh] = p ? ACIDS.find((x) => x[0] === p.a) : h.pick(ACIDS);
    const [b, noh] = p ? BASES.find((x) => x[0] === p.b) : h.pick(BASES);
    const solveFor = p?.solveFor ?? h.pick(['acid', 'base']);
    const Vk = p?.Vk ?? h.pick([25.0, 36.4, 20.0, 15.0, 40.0]);
    const Mk = p?.Mk ?? h.pick([0.100, 0.0750, 0.150, 0.200]);
    const Mu = p?.Mu ?? h.pick([0.100, 0.0557, 0.125, 0.250]);
    const known = solveFor === 'acid' ? [b, noh] : [a, nh];
    const unknown = solveFor === 'acid' ? [a, nh] : [b, noh];
    const molK = Vk * Mk * known[1];
    const V = molK / unknown[1] / Mu;
    const fmt = (v) => `${sf(v, 3)} mL`;
    return {
      stem: `What volume (in mL) of ${sf(Mu, 3)} M ${sub(unknown[0])} is needed to neutralize ${fx(Vk, 1)} mL of ${sf(Mk, 3)} M ${sub(known[0])}?`,
      right: fmt(V), wrong: [fmt((Vk * Mk) / Mu), fmt((Vk * Mk * unknown[1]) / known[1] / Mu), fmt(V * 2), fmt(V / 2), fmt(Vk / 100)].filter((w) => w !== fmt(V)),
      explanation: `${solveFor === 'acid' ? 'OH⁻' : 'H⁺'} from ${sub(known[0])}: ${fx(Vk, 1)} mL × ${sf(Mk, 3)} M × ${known[1]} = ${sf(molK, 3)} mmol.\nEach ${sub(unknown[0])} supplies ${unknown[1]} ${solveFor === 'acid' ? 'H⁺' : 'OH⁻'}: ${sf(molK / unknown[1], 3)} mmol ÷ ${sf(Mu, 3)} M = ${fmt(V)}.\n\nIgnoring the 2 OH⁻ in a hydroxide like Ba(OH)₂ (or the 2 H⁺ in H₂SO₄) is the usual slip.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// Precipitation and net ionic equations

const PCAT = CATIONS.filter((c) => ['Na', 'K', 'NH4', 'Ag', 'Pb', 'Ba', 'Ca', 'Mg', 'Cu', 'Fe', 'Zn', 'Sr', 'Ni', 'Al', 'Li', 'Co', 'Mn'].includes(c.f) && !(c.f === 'Pb' && c.q === 4) && !(c.f === 'Cu' && c.q === 1) && !(c.f === 'Mn' && c.q === 4) && !(c.f === 'Co' && c.q === 3));
const PAN = ANIONS.filter((a) => ['Cl', 'Br', 'I', 'NO3', 'SO4', 'CO3', 'PO4', 'OH', 'S', 'C2H3O2', 'CrO4'].includes(a.f));
const redoxPair = (c, a) => a.f === 'I' && ((c.f === 'Cu' && c.q === 2) || (c.f === 'Fe' && c.q === 3));
const sol = (c, a) => (redoxPair(c, a) ? null : soluble(c, a));
const ionStr = (ion) => `${ion.poly && ion.f.length > 2 ? sub(ion.f) : sub(ion.f)}${chg(ion.q)}`;
const cnt = (c, a) => { const g = (x, y) => (y ? g(y, x % y) : x); const k = g(c.q, -a.q); return [-a.q / k, c.q / k]; };
function balanceSwap(c1, a1, c2, a2) {
  const [n11c, n11a] = cnt(c1, a1), [n22c, n22a] = cnt(c2, a2), [n12c, n12a] = cnt(c1, a2), [n21c, n21a] = cnt(c2, a1);
  for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) for (let u = 1; u <= 6; u++) for (let v = 1; v <= 6; v++) {
    if (x * n11c === u * n12c && y * n22a === u * n12a && y * n22c === v * n21c && x * n11a === v * n21a) return [x, y, u, v];
  }
  return null;
}
function swapPair(h) {
  for (let t = 0; t < 200; t++) {
    const [c1, c2] = pickN(h, PCAT, 2), [a1, a2] = pickN(h, PAN, 2);
    if (c1.f === c2.f) continue;
    if (!sol(c1, a1) || !sol(c2, a2)) continue;
    const p1 = sol(c1, a2), p2 = sol(c2, a1);
    if (p1 === null || p2 === null) continue;
    if (p1 === false && p2 === true) return { c1, a1, c2, a2 };
    if (p1 === true && p2 === false) return { c1: c2, a1: a2, c2: c1, a2: a1 };
  }
  return null;
}
const salt = (c, a) => sub(ionicFormula(c, a));
const coefT = (n, s) => `${n > 1 ? n : ''}${s}`;
const styleNetIonic = {
  id: 'net-ionic', title: 'Net ionic equations and spectator ions',
  ladder: [
    'You need the solubility rules and the steps: molecular equation → complete ionic equation → cancel spectators.',
    'Swap partners to find the products, and use the solubility rules to see which product is the solid.',
    'Write every soluble strong electrolyte as separate ions; keep solids, liquids (H₂O), gases and weak electrolytes together.',
    'Cancel ions that appear unchanged on both sides (spectator ions). What is left is the net ionic equation.',
    'For an acid-base reaction of a strong acid and strong base the net ionic equation is H⁺ + OH⁻ → H₂O; a weak acid stays as molecules.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['net', 'net', 'spectator', 'acid-base']);
    if (mode === 'acid-base') {
      const opts = [
        ['2HClO₄(aq) + Ba(OH)₂(aq) → 2H₂O(l) + Ba(ClO₄)₂(aq)', true], ['HNO₃(aq) + KOH(aq) → H₂O(l) + KNO₃(aq)', true], ['2HBr(aq) + Sr(OH)₂(aq) → 2H₂O(l) + SrBr₂(aq)', true], ['HCl(aq) + LiOH(aq) → H₂O(l) + LiCl(aq)', true],
        ['H₂SO₄(aq) + 2NH₃(aq) → (NH₄)₂SO₄(aq)', false], ['HCN(aq) + KOH(aq) → H₂O(l) + KCN(aq)', false], ['3HBr(aq) + Fe(OH)₃(s) → 3H₂O(l) + FeBr₃(aq)', false], ['HF(aq) + NaOH(aq) → H₂O(l) + NaF(aq)', false], ['HC₂H₃O₂(aq) + NaOH(aq) → H₂O(l) + NaC₂H₃O₂(aq)', false],
      ];
      const r = h.pick(opts.filter((o) => o[1])), w = pickN(h, opts.filter((o) => !o[1]), 3);
      return {
        stem: 'Which molecular equation would give this net ionic equation?\nH⁺(aq) + OH⁻(aq) → H₂O(l)', right: r[0], wrong: w.map((x) => x[0]),
        explanation: `${r[0]}: a strong acid and a soluble strong base, so both break into ions and the salt ions are spectators, leaving H⁺ + OH⁻ → H₂O.\nWith a weak acid (HCN, HF, acetic acid), a weak base (NH₃) or an insoluble hydroxide (Fe(OH)₃), that species stays as a molecule or solid in the net ionic equation.`,
      };
    }
    if (mode === 'spectator') {
      const cases = [
        ['HC₂H₃O₂(aq) + NaOH(aq) → NaC₂H₃O₂(aq) + H₂O(l)', 'Na⁺ only', ['C₂H₃O₂⁻ only', 'H⁺ and OH⁻', 'Na⁺ and C₂H₃O₂⁻'], 'Acetic acid is weak, so it is written as HC₂H₃O₂ molecules; the acetate ion appears only on the product side. Only Na⁺ is unchanged on both sides.'],
        ['HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)', 'Na⁺ and Cl⁻', ['Na⁺ only', 'H⁺ and OH⁻', 'Cl⁻ only'], 'HCl and NaOH are strong, so Na⁺ and Cl⁻ appear as ions on both sides: both are spectators.'],
        ['HF(aq) + KOH(aq) → KF(aq) + H₂O(l)', 'K⁺ only', ['F⁻ only', 'K⁺ and F⁻', 'H⁺ and OH⁻'], 'HF is a weak acid (molecules), so F⁻ is not on the reactant side as an ion. Only K⁺ is a spectator.'],
        ['NH₃(aq) + HNO₃(aq) → NH₄NO₃(aq)', 'NO₃⁻ only', ['NH₄⁺ only', 'NH₄⁺ and NO₃⁻', 'H⁺ and NO₃⁻'], 'NH₃ is a weak base written as molecules; it becomes NH₄⁺. Only NO₃⁻ is unchanged.'],
      ];
      const sw = swapPair(h);
      if (sw && h.rng() < 0.5) {
        const { c1, a1, c2, a2 } = sw;
        const right = `${ionStr(c2)} and ${ionStr(a1)}`;
        return {
          stem: `What is/are the spectator ion(s) when aqueous ${salt(c1, a1)} and aqueous ${salt(c2, a2)} are mixed?`,
          right, wrong: [`${ionStr(c1)} and ${ionStr(a2)}`, `${ionStr(c2)} only`, `${ionStr(a1)} only`, `${ionStr(c1)} and ${ionStr(a1)}`].filter((w) => w !== right),
          explanation: `The solid is ${salt(c1, a2)} (${cationName(c1)} with ${a2.name}). ${ionStr(c2)} and ${ionStr(a1)} stay dissolved on both sides: they are the spectators.`,
        };
      }
      const [eq, right, wrong, ex] = h.pick(cases);
      return { stem: `What is/are the spectator ion(s) in this reaction?\n${eq}`, right, wrong, explanation: ex };
    }
    const sw = p ? { c1: CATIONS.find((c) => c.f === 'Pb' && c.q === 2), a1: ANIONS.find((a) => a.f === 'NO3'), c2: CATIONS.find((c) => c.f === 'Na'), a2: ANIONS.find((a) => a.f === 'S') } : swapPair(h);
    if (!sw) return null;
    const { c1, a1, c2, a2 } = sw;
    const bal = balanceSwap(c1, a1, c2, a2);
    if (!bal) return null;
    const [x, y, u, v] = bal;
    const [nc, na] = cnt(c1, a2);
    const g = (aa, bb) => (bb ? g(bb, aa % bb) : aa);
    const k = g(g(u * nc, u * na), u);
    const pc = (u * nc) / k, pa = (u * na) / k, pu = u / k;
    const solid = `${coefT(pu, salt(c1, a2))}(s)`;
    const net = `${coefT(pc, ionStr(c1))}(aq) + ${coefT(pa, ionStr(a2))}(aq) → ${solid}`;
    const mol = `${coefT(x, salt(c1, a1))}(aq) + ${coefT(y, salt(c2, a2))}(aq) → ${coefT(u, salt(c1, a2))}(s) + ${coefT(v, salt(c2, a1))}(aq)`;
    const [n1c, n1a] = cnt(c1, a1), [n2c, n2a] = cnt(c2, a2);
    const specA1 = x * n1a, specC2 = y * n2c;
    const total = `${coefT(x * n1c, ionStr(c1))}(aq) + ${coefT(specA1, ionStr(a1))}(aq) + ${coefT(specC2, ionStr(c2))}(aq) + ${coefT(y * n2a, ionStr(a2))}(aq) → ${coefT(u, salt(c1, a2))}(s) + ${coefT(v * cnt(c2, a1)[0], ionStr(c2))}(aq) + ${coefT(v * cnt(c2, a1)[1], ionStr(a1))}(aq)`;
    const half = `${coefT(pc, ionStr(c1))}(aq) + ${coefT(pa, ionStr(a2))}(aq) + ${coefT(specA1, ionStr(a1))}(aq) → ${coefT(specA1, ionStr(a1))}(aq) + ${solid}`;
    return {
      stem: `What is the net ionic equation for the reaction between ${salt(c2, a2)}(aq) and ${salt(c1, a1)}(aq)?`,
      right: net, wrong: [mol, half, total, `${coefT(pc, ionStr(c2))}(aq) + ${coefT(pa, ionStr(a1))}(aq) → ${coefT(pu, salt(c2, a1))}(s)`],
      explanation: `Molecular: ${mol}. ${salt(c1, a2)} is insoluble; ${salt(c2, a1)} is soluble.\nCancel the spectators (${ionStr(c2)} and ${ionStr(a1)}): ${net}.\n\nThe molecular and complete ionic equations still contain the spectators; cancelling only one of them is not finished.`,
    };
  },
};

const stylePrecip = {
  id: 'precipitate', title: 'Will a precipitate form, and which one',
  ladder: [
    'You need the solubility rules (the ACS exam may not give a table: know them).',
    'Always soluble: group 1 and NH₄⁺ compounds, nitrates, acetates. Chlorides, bromides and iodides are soluble except with Ag⁺, Pb²⁺, Hg₂²⁺. Sulfates are soluble except Ba²⁺, Sr²⁺, Pb²⁺, Ca²⁺.',
    'Usually insoluble: carbonates, phosphates, sulfides, hydroxides and chromates, except with group 1 and NH₄⁺.',
    'Swap the partners of the two reactants and test each new combination.',
    'A reaction with no insoluble product, gas or water simply leaves a mixture of ions.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['which-rxn', 'which-rxn', 'which-solid', 'order']);
    if (mode === 'order') {
      return {
        stem: 'An aqueous solution contains Mg²⁺, Ag⁺, and Fe³⁺ cations. Aqueous solutions of K₂S, NaOH, and HCl are available. In what order should the reagents be added to precipitate each cation one at a time? (All sulfides are insoluble except those of group 1, NH₄⁺, Mg²⁺, Ca²⁺, Sr²⁺ and Ba²⁺; hydroxides are insoluble except group 1, with Ca²⁺ and Ba²⁺ slightly soluble.)',
        right: 'HCl, then K₂S, then NaOH', wrong: ['HCl, then NaOH, then K₂S', 'K₂S, then HCl, then NaOH', 'NaOH, then K₂S, then HCl'],
        explanation: 'HCl first: only Ag⁺ forms an insoluble chloride (AgCl). Then K₂S: Fe³⁺ forms an insoluble sulfide but Mg²⁺ does not. Last NaOH precipitates Mg(OH)₂. Adding NaOH or K₂S early would bring down more than one cation at once.',
      };
    }
    const pairOf = () => {
      for (let t = 0; t < 200; t++) {
        const [c1, c2] = pickN(h, PCAT, 2), [a1, a2] = pickN(h, PAN, 2);
        if (c1.f === c2.f || !sol(c1, a1) || !sol(c2, a2)) continue;
        const s1 = sol(c1, a2), s2 = sol(c2, a1);
        if (s1 === null || s2 === null) continue;
        return { c1, a1, c2, a2, ppt: s1 === false ? salt(c1, a2) : s2 === false ? salt(c2, a1) : null };
      }
      return null;
    };
    if (mode === 'which-solid') {
      let pr;
      for (let t = 0; t < 50; t++) { pr = pairOf(); if (pr?.ppt) break; }
      if (!pr?.ppt) return null;
      const { c1, a1, c2, a2, ppt } = pr;
      const third = h.pick(['NaNO₃', 'KNO₃', 'NaC₂H₃O₂']);
      const wrong = [salt(c1, a1), salt(c2, a2), ppt === salt(c1, a2) ? salt(c2, a1) : salt(c1, a2)].filter((w) => w !== ppt);
      return {
        stem: `When 1.0 M aqueous solutions of ${salt(c1, a1)} and ${salt(c2, a2)} are mixed together, what precipitate forms?`,
        right: ppt, wrong: [...wrong, third],
        explanation: `Swap partners: ${salt(c1, a2)} and ${salt(c2, a1)}. By the solubility rules ${ppt} is insoluble, so it precipitates; the other product stays dissolved.`,
      };
    }
    const yes = [];
    const no = [];
    for (let t = 0; t < 300 && (yes.length < 1 || no.length < 3); t++) {
      const pr = pairOf();
      if (!pr) continue;
      const line = `${salt(pr.c1, pr.a1)}(aq) + ${salt(pr.c2, pr.a2)}(aq) →`;
      if (pr.ppt && !yes.length) yes.push([line, pr]);
      else if (!pr.ppt && no.length < 3 && !no.some((x) => x[0] === line)) no.push([line, pr]);
    }
    const acidBase = h.pick(['H₂SO₄(aq) + NaOH(aq) →', 'HNO₃(aq) + KOH(aq) →', 'HCl(aq) + NaOH(aq) →']);
    if (!yes.length || no.length < 2) return null;
    return {
      stem: 'Which reaction will result in a precipitate?', right: yes[0][0], wrong: [...no.map((x) => x[0]).slice(0, 2), acidBase],
      explanation: `${yes[0][0]} gives ${yes[0][1].ppt}, which is insoluble.\n${no.map(([l, pr]) => `${l} ${salt(pr.c1, pr.a2)} + ${salt(pr.c2, pr.a1)}: both soluble`).join('\n')}\nAn acid + base gives water and a soluble salt, not a precipitate.`,
    };
  },
};

// The beaker after a precipitation: the solid's ions in a row along the bottom (cation and anion alternating),
// the ions still free in solution scattered above. Null when there are too many circles to read.
function afterReaction(h, solid, free) {
  if (solid.length > 22 || free.length > 22) return null;
  const W = 300, H = 170;
  const cations = solid.filter((l) => /⁺$/.test(l)), anions = solid.filter((l) => !/⁺$/.test(l));
  const order = [];
  for (let i = 0; cations[i] || anions[i]; i++) order.push(...[cations[i], anions[i]].filter(Boolean));
  const rOf = (l) => (/⁺$/.test(l) ? 10 : 13);
  const rows = [[]];
  let used = 0;
  for (const l of order) {
    if (used + 2 * rOf(l) > W - 16) { rows.push([]); used = 0; }
    rows[rows.length - 1].push(l);
    used += 2 * rOf(l);
  }
  const placed = [];
  rows.forEach((row, ri) => {
    let x = (W - row.reduce((t, l) => t + 2 * rOf(l), 0)) / 2;
    row.forEach((l) => { placed.push({ sp: l, x: Math.round(x + rOf(l)), y: H - 15 - ri * 25 }); x += 2 * rOf(l); });
  });
  const floor = H - 15 - rows.length * 25 - 6;
  const cols = Math.max(1, Math.ceil(Math.sqrt((free.length * W) / Math.max(floor, 30))));
  const rowsN = Math.ceil(free.length / cols);
  const slots = shuffled(h, Array.from({ length: cols * rowsN }, (_, i) => i)).slice(0, free.length);
  const at = free.map((_, i) => [Math.round(((slots[i] % cols) + 0.5 + (h.rng() - 0.5) * 0.4) * (W / cols)), Math.round(((Math.floor(slots[i] / cols)) + 0.5 + (h.rng() - 0.5) * 0.4) * (floor / rowsN)) + 2]);
  const labels = [...new Set([...solid, ...free])];
  return {
    kind: 'particles', W, H, species: Object.fromEntries(labels.map((l) => [l, ionSp(l)])),
    boxes: [{ label: 'after the reaction', items: free.map((l) => ({ sp: l, n: 1 })), at, solid: placed }],
  };
}

const styleExcessIons = {
  id: 'excess-ions', title: 'Which ions are left over after a precipitation reaction',
  ladder: [
    'You need the balanced equation and which product is the solid.',
    'Count each ion you start with; the precipitate removes cation and anion in its formula ratio.',
    'The spectator ions are still in solution, but they are not "excess reactant": they belong to the soluble product.',
    'Whatever is left of the limiting reactant\'s partner, beyond the soluble product, is the excess.',
  ],
  gen(h) {
    const cases = [
      ['CaCl₂(aq) + 2AgNO₃(aq) → Ca(NO₃)₂(aq) + 2AgCl(s)', 3, 4, 'CaCl₂', 'AgNO₃', 'Ca²⁺', 'Cl⁻', 'Ag⁺', 'NO₃⁻', 1, 2, 1, 1],
      ['BaCl₂(aq) + Na₂SO₄(aq) → BaSO₄(s) + 2NaCl(aq)', 4, 3, 'BaCl₂', 'Na₂SO₄', 'Ba²⁺', 'Cl⁻', 'Na⁺', 'SO₄²⁻', 1, 2, 2, 1],
      ['Pb(NO₃)₂(aq) + 2KI(aq) → PbI₂(s) + 2KNO₃(aq)', 3, 4, 'Pb(NO₃)₂', 'KI', 'Pb²⁺', 'NO₃⁻', 'K⁺', 'I⁻', 1, 2, 1, 1],
      ['MgCl₂(aq) + 2NaOH(aq) → Mg(OH)₂(s) + 2NaCl(aq)', 2, 6, 'MgCl₂', 'NaOH', 'Mg²⁺', 'Cl⁻', 'Na⁺', 'OH⁻', 1, 2, 1, 1],
    ];
    const [eq, , , A, B, ca, aa, cb, ab, kca, kaa] = h.pick(cases);
    // Reactant side only: BaCl₂ + Na₂SO₄ has no coefficient there, and the product's "+ 2NaCl" must not be read as one.
    const coefB = Number((eq.split('→')[0].match(/\+ (\d)/) ?? [0, 1])[1]);
    const nA = h.int(2, 6);
    // A whole number of reaction units of B, so exactly one reactant is left over and the key is never ambiguous.
    let nB = coefB * h.int(1, Math.floor(10 / coefB));
    if (nA * coefB === nB) nB += coefB;
    const ext = Math.min(nA, Math.floor(nB / coefB));
    const leftA = nA - ext, leftB = nB - ext * coefB;
    const ex = leftA > 0 ? `${ca} and ${aa}` : leftB > 0 ? `${cb} and ${ab}` : 'none';
    const right = ex;
    const PICT = [[['Ag⁺', 2], ['Cl⁻', 2]], [['Ba²⁺', 1], ['SO₄²⁻', 1]], [['Pb²⁺', 1], ['I⁻', 2]], [['Mg²⁺', 1], ['OH⁻', 2]]];
    const AQ = [[['Ca²⁺', 1], ['NO₃⁻', 2]], [['Na⁺', 2], ['Cl⁻', 2]], [['K⁺', 2], ['NO₃⁻', 2]], [['Na⁺', 2], ['Cl⁻', 2]]];
    const ci = cases.findIndex((c) => c[0] === eq);
    const kcb = cases[ci][11], kab = cases[ci][12];
    const fig = leftA > 0 && leftB > 0 ? null : afterReaction(h, [...PICT[ci].flatMap(([l, n]) => Array(n * ext).fill(l))], [...AQ[ci].flatMap(([l, n]) => Array(n * ext).fill(l)), ...Array(kca * leftA).fill(ca), ...Array(kaa * leftA).fill(aa), ...Array(kcb * leftB).fill(cb), ...Array(kab * leftB).fill(ab)]);
    return {
      ...(fig && { figure: fig }),
      stem: `${nA} formula units of ${A} and ${nB} formula units of ${B} are mixed in water.\n${eq}\nWhich species is/are present in excess?`,
      right, wrong: [leftA > 0 ? `${aa} only` : `${ab} only`, `${cb} and ${ab}` === right ? `${ca} and ${aa}` : `${cb} and ${ab}`, `${ca}, ${aa} and ${ab}`, 'none'].filter((w) => w !== right),
      explanation: `The equation uses 1 ${A} for every ${coefB} ${B}, so ${ext} reaction units can run (limited by ${leftA > 0 ? B : A}). Left over: ${leftA > 0 ? `${leftA} ${A}, as ${kca * leftA} ${ca} and ${kaa * leftA} ${aa}` : `${leftB} ${B}, as ${kcb * leftB} ${cb} and ${kab * leftB} ${ab}`}.\nThe other ions in solution belong to the soluble product (spectators), not to an excess reactant.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// Oxidation numbers and redox

// [species shown, element asked, its oxidation number]. Values are standard and hand-checked.
const OXN = [
  ['MoO₄²⁻', 'Mo', 6], ['NaClO₂', 'Cl', 3], ['Na₂Cr₂O₇', 'Cr', 6], ['KMnO₄', 'Mn', 7], ['VO', 'V', 2], ['V₂O₅', 'V', 5], ['V₂O₃', 'V', 3], ['VO₂', 'V', 4],
  ['SO₃²⁻', 'S', 4], ['H₂SO₄', 'S', 6], ['S₂O₃²⁻', 'S', 2], ['NO₃⁻', 'N', 5], ['NO₂', 'N', 4], ['N₂O', 'N', 1], ['NH₄⁺', 'N', -3], ['HNO₂', 'N', 3],
  ['PO₄³⁻', 'P', 5], ['ClO₄⁻', 'Cl', 7], ['ClO⁻', 'Cl', 1], ['IO₃⁻', 'I', 5], ['CrO₄²⁻', 'Cr', 6], ['H₂O₂', 'O', -1], ['Fe₂O₃', 'Fe', 3], ['MnO₂', 'Mn', 4],
  ['K₂Cr₂O₇', 'Cr', 6], ['NaH', 'H', -1], ['CH₄', 'C', -4], ['CO₂', 'C', 4], ['C₂O₄²⁻', 'C', 3], ['HCOOH', 'C', 2], ['SF₆', 'S', 6], ['PCl₅', 'P', 5], ['Cu₂O', 'Cu', 1], ['N₂H₄', 'N', -2],
];
const fmtOx = (n) => (n > 0 ? `+${n}` : String(n).replace('-', '−'));
const styleOxNumber = {
  id: 'ox-number', title: 'Oxidation numbers',
  ladder: [
    'You need the rules for oxidation numbers.',
    'Elements alone are 0; a monatomic ion equals its charge; F is −1; O is usually −2 (−1 in peroxides); H is +1 with nonmetals (−1 in metal hydrides).',
    'Group 1 metals are +1 and group 2 metals are +2 in compounds.',
    'The oxidation numbers must add up to the overall charge (0 for a compound).',
    'Solve for the one unknown: (charge) − (sum of the known ones), divided by how many atoms of it there are.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['value', 'value', 'value', 'lowest']);
    if (mode === 'lowest') {
      const fam = h.pick([['V', ['VO', 'V₂O₃', 'VO₂', 'V₂O₅']], ['Mn', ['MnO', 'Mn₂O₃', 'MnO₂', 'KMnO₄']], ['N', ['NH₃', 'N₂O', 'NO₂', 'HNO₃']], ['S', ['H₂S', 'SO₂', 'SO₃', 'Na₂S₂O₃']], ['Cl', ['HCl', 'HClO', 'HClO₂', 'HClO₄']], ['Cr', ['CrO', 'Cr₂O₃', 'CrO₃', 'K₂Cr₂O₇']]]);
      const vals = { VO: 2, 'V₂O₃': 3, 'VO₂': 4, 'V₂O₅': 5, MnO: 2, 'Mn₂O₃': 3, 'MnO₂': 4, 'KMnO₄': 7, 'NH₃': -3, 'N₂O': 1, 'NO₂': 4, 'HNO₃': 5, 'H₂S': -2, 'SO₂': 4, 'SO₃': 6, 'Na₂S₂O₃': 2, HCl: -1, HClO: 1, 'HClO₂': 3, 'HClO₄': 7, CrO: 2, 'Cr₂O₃': 3, 'CrO₃': 6, 'K₂Cr₂O₇': 6 };
      const low = h.rng() < 0.6;
      const pick = fam[1].reduce((a, b) => ((vals[b] < vals[a]) === low ? b : a));
      return {
        stem: `In which compound does ${el(fam[0]).name} have the ${low ? 'lowest' : 'highest'} oxidation state?`, right: pick, wrong: fam[1].filter((x) => x !== pick),
        explanation: `${fam[1].map((x) => `${x}: ${fam[0]} ${fmtOx(vals[x])}`).join('; ')}. The ${low ? 'lowest' : 'highest'} is ${pick}.`,
      };
    }
    const [sp, x, n] = p ? OXN.find((o) => o[0] === p.sp) : h.pick(OXN);
    const pool = [...new Set([n - 2, n + 2, -n, n * 2, n + 1, n - 1, n + 3])].filter((v) => v !== n && v >= -4 && v <= 8);
    return {
      stem: `What is the oxidation number of ${x === 'O' ? 'oxygen' : x === 'H' ? 'hydrogen' : x === 'C' ? 'carbon' : el(x).name} in ${sp}?`.replace(/of (\w+) in/, (m, w) => (p?.sym ? `of ${x} in` : m)),
      right: fmtOx(n), wrong: pickN(h, pool, 4).map(fmtOx),
      explanation: `Set the sum of oxidation numbers equal to the charge on ${sp}, using the fixed values for the other elements, and solve: ${x} is ${fmtOx(n)}.`,
    };
  },
};

// [equation, species oxidized, species reduced, element oxidized change, element reduced change]
const REDOX = [
  ['Cu(s) + Zn²⁺(aq) → Zn(s) + Cu²⁺(aq)', 'Cu', 'Zn²⁺', 'Cu 0 → +2', 'Zn +2 → 0'],
  ['Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)', 'Zn', 'Cu²⁺', 'Zn 0 → +2', 'Cu +2 → 0'],
  ['Mg(s) + 2H⁺(aq) → Mg²⁺(aq) + H₂(g)', 'Mg', 'H⁺', 'Mg 0 → +2', 'H +1 → 0'],
  ['Fe(s) + 2Ag⁺(aq) → Fe²⁺(aq) + 2Ag(s)', 'Fe', 'Ag⁺', 'Fe 0 → +2', 'Ag +1 → 0'],
  ['2Al(s) + 3Ni²⁺(aq) → 2Al³⁺(aq) + 3Ni(s)', 'Al', 'Ni²⁺', 'Al 0 → +3', 'Ni +2 → 0'],
  ['Cl₂(g) + 2Br⁻(aq) → 2Cl⁻(aq) + Br₂(l)', 'Br⁻', 'Cl₂', 'Br −1 → 0', 'Cl 0 → −1'],
  ['Sn²⁺(aq) + 2Fe³⁺(aq) → Sn⁴⁺(aq) + 2Fe²⁺(aq)', 'Sn²⁺', 'Fe³⁺', 'Sn +2 → +4', 'Fe +3 → +2'],
  ['Pb(s) + Cu²⁺(aq) → Pb²⁺(aq) + Cu(s)', 'Pb', 'Cu²⁺', 'Pb 0 → +2', 'Cu +2 → 0'],
  ['2Na(s) + Cl₂(g) → 2NaCl(s)', 'Na', 'Cl₂', 'Na 0 → +1', 'Cl 0 → −1'],
  ['Ni(s) + 2Ag⁺(aq) → Ni²⁺(aq) + 2Ag(s)', 'Ni', 'Ag⁺', 'Ni 0 → +2', 'Ag +1 → 0'],
  ['Cu(s) + 2Ag⁺(aq) → Cu²⁺(aq) + 2Ag(s)', 'Cu', 'Ag⁺', 'Cu 0 → +2', 'Ag +1 → 0'], ['Zn(s) + 2H⁺(aq) → Zn²⁺(aq) + H₂(g)', 'Zn', 'H⁺', 'Zn 0 → +2', 'H +1 → 0'],
  ['2Fe³⁺(aq) + 2I⁻(aq) → 2Fe²⁺(aq) + I₂(s)', 'I⁻', 'Fe³⁺', 'I −1 → 0', 'Fe +3 → +2'], ['Fe(s) + Cu²⁺(aq) → Fe²⁺(aq) + Cu(s)', 'Fe', 'Cu²⁺', 'Fe 0 → +2', 'Cu +2 → 0'],
  ['Br₂(l) + 2I⁻(aq) → 2Br⁻(aq) + I₂(s)', 'I⁻', 'Br₂', 'I −1 → 0', 'Br 0 → −1'], ['Ca(s) + 2H₂O(l) → Ca²⁺(aq) + 2OH⁻(aq) + H₂(g)', 'Ca', 'H₂O', 'Ca 0 → +2', 'H +1 → 0'],
  ['Sn(s) + 2Ag⁺(aq) → Sn²⁺(aq) + 2Ag(s)', 'Sn', 'Ag⁺', 'Sn 0 → +2', 'Ag +1 → 0'], ['Mg(s) + Zn²⁺(aq) → Mg²⁺(aq) + Zn(s)', 'Mg', 'Zn²⁺', 'Mg 0 → +2', 'Zn +2 → 0'],
];
const AGENTS = [
  ['2AuCl₃(aq) + 3H₂(g) → 2Au(s) + 6HCl(aq)', 'AuCl₃', 'H₂', 'Au +3 → 0 (reduced)', 'H 0 → +1 (oxidized)', ['Au', 'HCl']],
  ['Cu(NO₃)₂(aq) + 2V(NO₃)₂(aq) → Cu(s) + 2V(NO₃)₃(aq)', 'Cu(NO₃)₂', 'V(NO₃)₂', 'Cu +2 → 0 (reduced)', 'V +2 → +3 (oxidized)', ['Cu', 'V(NO₃)₃']],
  ['Pt²⁺(aq) + CH₃CH₂OH(aq) → CH₃CHO(aq) + Pt(s) + 2H⁺(aq)', 'Pt²⁺(aq)', 'CH₃CH₂OH(aq)', 'Pt +2 → 0 (reduced)', 'C in ethanol is oxidized', ['Pt(s)', 'H⁺(aq)']],
  ['Fe₂O₃(s) + 3CO(g) → 2Fe(s) + 3CO₂(g)', 'Fe₂O₃', 'CO', 'Fe +3 → 0 (reduced)', 'C +2 → +4 (oxidized)', ['Fe', 'CO₂']],
  ['2Al(s) + 3CuSO₄(aq) → Al₂(SO₄)₃(aq) + 3Cu(s)', 'CuSO₄', 'Al', 'Cu +2 → 0 (reduced)', 'Al 0 → +3 (oxidized)', ['Cu', 'Al₂(SO₄)₃']],
  ['2MnO₄⁻(aq) + 5H₂O₂(aq) + 6H⁺(aq) → 2Mn²⁺(aq) + 5O₂(g) + 8H₂O(l)', 'MnO₄⁻', 'H₂O₂', 'Mn +7 → +2 (reduced)', 'O −1 → 0 (oxidized)', ['O₂', 'Mn²⁺']],
  ['Zn(s) + 2HCl(aq) → ZnCl₂(aq) + H₂(g)', 'HCl', 'Zn', 'H +1 → 0 (reduced)', 'Zn 0 → +2 (oxidized)', ['H₂', 'ZnCl₂']],
  ['CuO(s) + H₂(g) → Cu(s) + H₂O(g)', 'CuO', 'H₂', 'Cu +2 → 0 (reduced)', 'H 0 → +1 (oxidized)', ['Cu', 'H₂O']],
  ['Cl₂(g) + 2KI(aq) → 2KCl(aq) + I₂(s)', 'Cl₂', 'KI', 'Cl 0 → −1 (reduced)', 'I −1 → 0 (oxidized)', ['KCl', 'I₂']],
];
const NOT_REDOX = ['HCl(aq) + RbOH(aq) → H₂O(l) + RbCl(aq)', '(NH₄)₂CO₃(s) → 2NH₃(g) + CO₂(g) + H₂O(g)', 'Pb(NO₃)₂(aq) + Na₂SO₄(aq) → PbSO₄(s) + 2NaNO₃(aq)', 'CaCO₃(s) → CaO(s) + CO₂(g)',
  'NaHCO₃(s) + HCl(aq) → NaCl(aq) + CO₂(g) + H₂O(l)', '2Pb²⁺(aq) + Cr₂O₇²⁻(aq) + H₂O(l) → 2PbCrO₄(s) + 2H⁺(aq)', 'CO₂(g) + H₂O(l) → H₂CO₃(aq)', 'AgNO₃(aq) + NaCl(aq) → AgCl(s) + NaNO₃(aq)', 'BaO(s) + H₂O(l) → Ba(OH)₂(aq)'];
const IS_REDOX = ['Pb(s) + PbO₂(s) + 2H₂SO₄(aq) → 2PbSO₄(s) + 2H₂O(l)', '2H₂O₂(aq) → O₂(g) + 2H₂O(l)', 'CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(l)', 'Zn(s) + 2HCl(aq) → ZnCl₂(aq) + H₂(g)', '2Mg(s) + O₂(g) → 2MgO(s)', '2KClO₃(s) → 2KCl(s) + 3O₂(g)', 'Cl₂(g) + 2NaBr(aq) → 2NaCl(aq) + Br₂(l)', 'N₂(g) + 3H₂(g) → 2NH₃(g)'];
const styleRedoxId = {
  id: 'redox-id', title: 'What is oxidized and what is reduced; recognizing redox reactions',
  ladder: [
    'You need the definitions: oxidation is LOSS of electrons (oxidation number goes up); reduction is GAIN (oxidation number goes down).',
    'Assign oxidation numbers to every element on both sides.',
    'The species whose oxidation number rises is oxidized; the one whose number falls is reduced.',
    'A reaction is redox only if some oxidation number changes. Acid-base, precipitation and many decompositions change none.',
    'An element appearing alone (O₂, H₂, a metal) on one side is a quick sign of redox.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? (p ? 'which' : h.pick(['which', 'which', 'is-redox', 'carbon']));
    if (mode === 'is-redox') {
      const r = h.pick(IS_REDOX), w = pickN(h, NOT_REDOX, 3);
      return { stem: 'Which is an example of an oxidation-reduction reaction?', right: r, wrong: w, explanation: `${r}: an oxidation number changes (look for an element alone on one side, or a metal changing charge).\nThe others swap ions, transfer H⁺, or break a compound into oxides with every oxidation number unchanged.` };
    }
    if (mode === 'carbon') {
      const reduced = h.rng() < 0.5;
      const red = ['C₂H₂(g) + H₂(g) → C₂H₄(g)', 'CO₂(g) + 4H₂(g) → CH₄(g) + 2H₂O(g)', 'CO(g) + 2H₂(g) → CH₃OH(l)'];
      const ox = ['CO(g) + O₂(g) → CO₂(g)', 'CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(l)', 'C(s) + O₂(g) → CO₂(g)'];
      const none = ['CO₂(g) + H₂O(l) → H₂CO₃(aq)', 'CaCO₃(s) → CaO(s) + CO₂(g)', 'Na₂CO₃(aq) + 2HCl(aq) → 2NaCl(aq) + H₂O(l) + CO₂(g)'];
      const r = h.pick(reduced ? red : ox);
      return {
        stem: `In which reaction is carbon ${reduced ? 'reduced' : 'oxidized'}?`, right: r, wrong: [...pickN(h, reduced ? ox : red, 2), h.pick(none)],
        explanation: `${r}: carbon's oxidation number ${reduced ? 'falls (it gains hydrogen or loses oxygen)' : 'rises (it gains oxygen)'}. Adding O to carbon oxidizes it; adding H reduces it; CO₂ + H₂O → H₂CO₃ changes nothing (C stays +4).`,
      };
    }
    const [eq, ox, red, oc, rc] = p ? REDOX[0] : h.pick(REDOX);
    const pair = (a, b) => `oxidized: ${a}; reduced: ${b}`;
    const prodOx = eq.split('→')[1].trim().split(' + ').map((s) => s.replace(/^\d/, '').replace(/\(.*?\)$/, ''));
    const wrong = [pair(red, ox), pair(prodOx[0], prodOx[1] ?? ox), pair(prodOx[1] ?? red, prodOx[0])].filter((w) => w !== pair(ox, red));
    return {
      stem: `Which combination is correct for the reaction represented by this equation?\n${eq}`,
      right: pair(ox, red), wrong,
      explanation: `${oc}: oxidation number rises, so ${ox} is oxidized. ${rc}: it falls, so ${red} is reduced.\nOnly reactants are "oxidized" or "reduced"; the products are what they become.`,
    };
  },
};

const styleAgents = {
  id: 'agents', title: 'Oxidizing and reducing agents',
  ladder: [
    'You need the definitions: the oxidizing agent is the reactant that is REDUCED; the reducing agent is the reactant that is OXIDIZED.',
    'Assign oxidation numbers to each element in the reactants and products.',
    'Find the reactant containing the element whose number falls: that whole reactant is the oxidizing agent.',
    'Agents are always reactants, never products.',
  ],
  gen(h, p) {
    const [eq, oa, ra, rc, oc, prods] = p ? AGENTS[p.k] : h.pick(AGENTS);
    const mode = p?.mode ?? h.pick(['both', 'both', 'oxidizing', 'reducing', 'statement']);
    if (mode === 'statement') {
      const right = h.pick([`${oa} acts as an oxidizing agent.`, `${ra} acts as a reducing agent.`]);
      return {
        stem: `Which statement about this redox reaction is correct?\n${eq}`, right,
        wrong: [`${ra} acts as an oxidizing agent.`, `${oa} acts as a reducing agent.`, `${prods[0]} acts as the oxidant in this reaction.`, 'Only oxidation has taken place.'].filter((w) => w !== right),
        explanation: `${rc}: so ${oa} is reduced, which makes it the oxidizing agent. ${oc}: ${ra} is oxidized, so it is the reducing agent. Oxidation and reduction always happen together.`,
      };
    }
    if (mode !== 'both') {
      const want = mode === 'oxidizing' ? oa : ra;
      return {
        stem: `What is the ${mode} agent in this reaction?\n${eq}`, right: want, wrong: [mode === 'oxidizing' ? ra : oa, ...prods],
        explanation: `${rc}; ${oc}. The oxidizing agent is the reactant that is reduced (${oa}); the reducing agent is the reactant that is oxidized (${ra}).`,
      };
    }
    const pr = (a, b) => `oxidizing agent: ${a}; reducing agent: ${b}`;
    return {
      stem: `For this reaction, what are the oxidizing and reducing agents?\n${eq}`, right: pr(oa, ra), wrong: [pr(ra, oa), pr(prods[0], prods[1]), pr(prods[1], prods[0])],
      explanation: `${rc}, so ${oa} is the oxidizing agent. ${oc}, so ${ra} is the reducing agent.\nProducts are never the agents.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------

export const TOPICS_T5 = [
  {
    id: 't5-electrolytes', acs: 5, sq: 'SQ-1', title: 'Electrolytes (strong, weak, non)', sections: ['4-3'],
    styles: [styleElectrolyte],
    items: [
      { ref: 'SQ-1', stem: 'Which compound is a weak electrolyte when dissolved in water?', choices: ['HNO₃', 'KOH', 'NH₃', 'NaNO₃'], answer: 'C', style: 'electrolyte', explanation: 'NH₃ is a weak base: it ionizes only partly, so it is a weak electrolyte.\nHNO₃ is a strong acid, KOH a strong base and NaNO₃ a soluble ionic compound: all strong electrolytes.' },
      { ref: 'PQ-1', stem: 'What is the strongest electrolyte in dilute aqueous solution?', choices: ['HClO₄', 'HCN', 'HF', 'HNO₂'], answer: 'A', style: 'electrolyte', explanation: 'HClO₄ is a strong acid (ionizes completely). HCN, HF and HNO₂ are weak acids that ionize only partly.' },
    ],
  },
  {
    id: 't5-molarity', acs: 5, sq: 'SQ-2', title: 'Molarity: making solutions and finding mass, volume or concentration', sections: ['3-4'],
    styles: [styleMolarity],
    items: [
      { ref: 'SQ-2', stem: 'What mass (in g) of magnesium nitrate, Mg(NO₃)₂, are required to produce 250.0 mL of a 0.0750 M solution?', choices: ['0.0188 g', '0.0445 g', '1.61 g', '2.79 g'], answer: 'D', style: 'molarity', explanation: '0.0750 mol/L × 0.2500 L = 0.0188 mol Mg(NO₃)₂. × 148.33 g·mol⁻¹ = 2.78 g (the guide rounds the moles first and gets 2.79 g).\n0.0188 g stops at moles; 1.61 g uses the molar mass of "MgNO₃".' },
      { ref: 'PQ-2', stem: 'Which diagram represents the most concentrated solution?',
        choiceFigures: [beaker(3, 5), beaker(0, 5), beaker(5, 2), beaker(1, 3)],
        choices: ['3 solute particles among 5 water molecules', '0 solute particles among 5 water molecules', '5 solute particles among 2 water molecules', '1 solute particle among 3 water molecules'], answer: 'C', style: 'molarity', explanation: 'Concentration is the amount of solute per amount of solution, so compare the fraction of the particles that are solute: A is 3/8, B is 0/5, C is 5/7 and D is 1/4. C, with 5 solute particles among only 2 water molecules, is the most concentrated.' },
      { ref: 'PQ-3', stem: 'What is the best procedure to prepare 0.500 L of a 0.200 M solution of Li₃PO₄? The molar mass of Li₃PO₄ is 115.8 g·mol⁻¹.', choices: ['Weigh 11.6 g of solute and add 0.500 L of water.', 'Weigh 23.2 g of solute and add 0.500 L of water.', 'Weigh 11.6 g of solute and add sufficient water to obtain a final volume of 0.500 L.', 'Weigh 23.2 g of solute and add sufficient water to obtain a final volume of 0.500 L.'], answer: 'C', style: 'molarity', explanation: '0.200 M × 0.500 L = 0.100 mol × 115.8 g·mol⁻¹ = 11.6 g. Molarity is per liter of SOLUTION, so you add water up to a final volume of 0.500 L, not 0.500 L of water.' },
      { ref: 'PQ-4', stem: 'What solution volume is needed to prepare a 0.110 M solution of MgSO₄ using 10.3 g of the compound? The molar mass of MgSO₄ is 120.366 g·mol⁻¹.', choices: ['9.41×10⁻³ L', '0.778 L', '1.11 L', '93.6 L'], answer: 'B', style: 'molarity', explanation: '10.3 g ÷ 120.366 = 0.0856 mol. V = 0.0856 mol ÷ 0.110 mol/L = 0.778 L.' },
      { ref: 'PQ-5', stem: 'What is the molar concentration of a solution made by dissolving 8.56 g of sodium acetate in water and diluting to 750.0 mL? The molar mass of NaC₂H₃O₂ is 82.03 g·mol⁻¹.', choices: ['5.30 M', '0.139 M', '0.104 M', '0.0783 M'], answer: 'B', style: 'molarity', explanation: '8.56 ÷ 82.03 = 0.1044 mol; ÷ 0.7500 L = 0.139 M. 0.104 M forgets to divide by the volume.' },
    ],
  },
  {
    id: 't5-ion-conc', acs: 5, sq: 'SQ-3', title: 'Concentration or mass of an ion in solution', sections: ['3-4'],
    styles: [styleIonConc],
    items: [
      { ref: 'SQ-3', stem: 'What mass (in g) of sodium ions, Na⁺, are there in 25 mL of 0.75 M Na₂SO₃?\nMolar mass / g·mol⁻¹: Na⁺ 22.99 · Na₂SO₃ 126.1', choices: ['0.019 g', '0.87 g', '2.4 g', '4.8 g'], answer: 'B', style: 'ion-conc', explanation: '0.025 L × 0.75 M = 0.019 mol Na₂SO₃; × 2 Na⁺ = 0.0375 mol Na⁺ × 22.99 = 0.86 g (keyed 0.87 g).\n0.019 g stops at moles; 2.4 g uses the molar mass of Na₂SO₃.' },
      { ref: 'PQ-6', stem: 'What is the molar concentration of the chloride ion in a 3.0 M CaCl₂ solution?', choices: ['6.0 M', '3.0 M', '1.5 M', '1.0 M'], answer: 'A', style: 'ion-conc', p: { mode: 'conc', f: 'CaCl2', c: 3.0 } },
      { ref: 'PQ-7', stem: 'What is the concentration of the bromide ion if 25.0 mL of a 0.50 M AlBr₃ solution combines with 40.0 mL of a 0.35 M NaBr solution? Assume volumes are additive.', choices: ['7.9×10⁻⁴ mol·L⁻¹', '0.41 mol·L⁻¹', '0.79 mol·L⁻¹', '2.1 mol·L⁻¹'], answer: 'C', style: 'ion-conc', p: { mode: 'mix', f: 'AlBr3', c: 0.50, v1: 25.0, v2: 40.0, c2: 0.35 } },
    ],
  },
  {
    id: 't5-dilution', acs: 5, sq: 'SQ-4', title: 'Dilution', sections: ['3-4'],
    styles: [styleDilution],
    items: [
      { ref: 'SQ-4', stem: 'As water is being added to a concentrated NaOH solution', choices: ['the moles of solute are decreasing, and the molarity is decreasing.', 'the moles of solute are decreasing, and the volume is increasing.', 'the volume of the solution is increasing, and the molarity is decreasing.', 'the volume of the solution is increasing and the molarity is increasing.'], answer: 'C', style: 'dilution', explanation: 'Adding water increases the volume; the moles of NaOH stay the same, so molarity (mol ÷ L) decreases.',
        clone: {
          frame: 'As water is being added to a concentrated {solute} solution',
          slots: { solute: { pool: ['NaOH', 'HCl', 'KNO₃', 'NaCl', 'KOH', 'HNO₃', 'CuSO₄', 'H₂SO₄', 'NH₄Cl', 'KBr'], why: 'Any dissolved solute: adding water raises the volume while the moles of solute stay the same, so the molarity falls. The guide\'s four choices fit every one.' } },
          guide: { solute: 'NaOH' },
          explain: (v) => `Adding water increases the volume; the moles of ${v.solute} stay the same, so molarity (mol ÷ L) decreases.`,
        } },
      { ref: 'PQ-8', stem: 'What is the final concentration when 28.2 mL of an 11.8 M solution is diluted to 100.0 mL?', choices: ['0.333 M', '2.82 M', '3.33 M', '4.18 M'], answer: 'C', style: 'dilution', p: { ask: 'M2', M1: 11.8, V1: 28.2, V2: 100.0 },
        clone: {
          frame: 'What is the final concentration when {V1} mL of {a} {M1} M solution is diluted to {V2} mL?',
          slots: {
            V1: { num: [10.0, 49.9, 1], why: 'A stock volume a fifth to a half of the final volume, as in the guide, so the guide\'s three mistakes stay believable.' },
            M1: { num: [1.0, 18.0, 1], why: 'Any stock molarity: the same one-step M₁V₁ = M₂V₂.' },
            V2: { pool: ['50.0', '100.0'], why: 'A volumetric-flask volume larger than the stock volume, as in the guide.' },
            a: { from: (v) => (/^(8|11|18)\./.test(v.M1) ? 'an' : 'a'), why: 'Grammar only: "an" before eight, eleven and eighteen.' },
          },
          guide: { V1: '28.2', a: 'an', M1: '11.8', V2: '100.0' },
          solve: (v, h) => {
            const g = styleDilution.gen(h, { ask: 'M2', M1: Number(v.M1), V1: Number(v.V1), V2: Number(v.V2) });
            const [M1, V1, V2] = [v.M1, v.V1, v.V2].map(Number);
            const fmt = (x) => `${sf(x, 3)} M`;
            return { ...g, wrong: [fmt((M1 * V1) / V2 / 10), fmt((V1 / V2) * 10), fmt((M1 * V2) / V1 / 10)] };
          },
        } },
      { ref: 'PQ-9', stem: 'A solution is made by dissolving 60 g of NaOH (molar mass = 40 g·mol⁻¹) in enough distilled water to make 300 mL of a stock solution. What volumes of this solution and distilled water, when mixed, will result in a solution that is approximately 1 M NaOH?', choices: ['20 mL stock solution and 80 mL distilled water', '20 mL stock solution and 100 mL distilled water', '60 mL stock solution and 30 mL distilled water', '60 mL stock solution and 90 mL distilled water'], answer: 'A', style: 'dilution', explanation: 'Stock: 60 ÷ 40 = 1.5 mol in 0.300 L = 5 M. A 5-fold dilution gives 1 M: 20 mL of stock made up to 100 mL total, so 20 mL stock + 80 mL water.',
        clone: {
          frame: 'A solution is made by dissolving {g} g of NaOH (molar mass = 40 g·mol⁻¹) in enough distilled water to make {V} mL of a stock solution. What volumes of this solution and distilled water, when mixed, will result in a solution that is approximately {M} M NaOH?',
          slots: {
            g: { pool: ['20', '40', '60', '80'], why: 'A whole-gram NaOH mass, as in the guide: stock molarity, then a dilution to 100 mL total.' },
            V: { pool: ['200', '300', '500'], why: 'A round stock volume, as in the guide.' },
            M: { pool: ['0.5', '1', '2'], why: 'A round target below the stock molarity; draws whose stock volume is not a whole number of mL are skipped.' },
          },
          guide: { g: '60', V: '300', M: '1' },
          ownDistractors: 'The guide\'s C and D (60 mL + 30 mL, 60 mL + 90 mL) follow no rule that carries to other numbers, so versions use named mistakes: total volume taken as the water, stock and water swapped, three times the stock.',
          solve: (v, h) => styleDilution.gen(h, { mode: 'make', stockG: Number(v.g), stockV: Number(v.V), target: Number(v.M), tot: 100 }),
        } },
      { ref: 'PQ-10', stem: 'What is the molar concentration of a solution when 7.00 mL of a 3.25 M aqueous solution is diluted to 25.00 mL?', choices: ['0.280 M', '0.910 M', '1.10 M', '2.15 M'], answer: 'B', style: 'dilution', p: { ask: 'M2', M1: 3.25, V1: 7.00, V2: 25.00 },
        clone: {
          frame: 'What is the molar concentration of a solution when {V1} mL of {a} {M1} M aqueous solution is diluted to {V2} mL?',
          slots: {
            V1: { num: [2.00, 9.99, 2], why: 'Any stock volume smaller than the final volume: the same one-step M₁V₁ = M₂V₂.' },
            M1: { num: [1.00, 9.99, 2], why: 'Any stock molarity: the same one-step M₁V₁ = M₂V₂.' },
            V2: { pool: ['25.00', '50.00', '100.00'], why: 'A volumetric-flask volume larger than the stock volume, as in the guide.' },
            a: { from: (v) => (/^8\./.test(v.M1) ? 'an' : 'a'), why: 'Grammar only: "an" before eight.' },
          },
          guide: { V1: '7.00', a: 'a', M1: '3.25', V2: '25.00' },
          solve: (v, h) => {
            const g = styleDilution.gen(h, { ask: 'M2', M1: Number(v.M1), V1: Number(v.V1), V2: Number(v.V2) });
            const [M1, V1, V2] = [v.M1, v.V1, v.V2].map(Number);
            const M2 = (M1 * V1) / V2;
            const fmt = (x) => `${sf(x, 3)} M`;
            return { ...g, wrong: [fmt(V1 / V2), fmt(1 / M2), fmt(M1 - 1 / M2)].filter((w) => !w.startsWith('-')) };
          },
        } },
    ],
  },
  {
    id: 't5-solution-stoich', acs: 5, sq: 'SQ-5', title: 'Solution stoichiometry, titrations and excess ions', sections: ['4-6', '4-3'],
    styles: [styleTitration, styleExcessIons],
    items: [
      { ref: 'SQ-5', stem: 'The figure shows a particulate representation of the resultant solution and solid product after aqueous calcium chloride and aqueous silver nitrate react.\nCaCl₂(aq) + 2AgNO₃(aq) → Ca(NO₃)₂(aq) + 2AgCl(s)\nWhich species is/are present in excess?',
        figure: {
          kind: 'particles', W: 280, H: 150,
          species: { 'Cl⁻': ionSp('Cl⁻'), 'Ca²⁺': ionSp('Ca²⁺'), 'NO₃⁻': ionSp('NO₃⁻'), 'Ag⁺': ionSp('Ag⁺') },
          boxes: [{
            items: [{ sp: 'Cl⁻', n: 2 }, { sp: 'Ca²⁺', n: 3 }, { sp: 'NO₃⁻', n: 4 }],
            at: [[68, 29], [243, 37], [123, 35], [77, 96], [186, 88], [176, 33], [29, 76], [119, 78], [244, 90]],
            solid: [['Ag⁺', 58], ['Cl⁻', 81], ['Ag⁺', 104], ['Cl⁻', 127], ['Ag⁺', 150], ['Cl⁻', 173], ['Ag⁺', 196], ['Cl⁻', 219]].map(([sp, x]) => ({ sp, x, y: 135 })),
          }],
        },
        choices: ['Cl⁻ only', 'Ca²⁺ and Cl⁻', 'Ag⁺ and NO₃⁻', 'Ca²⁺, Cl⁻ and NO₃⁻'], answer: 'B', style: 'excess-ions', explanation: 'The product Ca(NO₃)₂ accounts for 2 Ca²⁺ and 4 NO₃⁻. What is left beyond the products, 1 Ca²⁺ and 2 Cl⁻, is unreacted CaCl₂: Ca²⁺ and Cl⁻ are in excess.' },
      { ref: 'PQ-11', stem: 'What volume of 0.200 M K₂C₂O₄ is required to react completely with 30.0 mL of 0.100 M Fe(NO₃)₃?\n2Fe(NO₃)₃ + 3K₂C₂O₄ → Fe₂(C₂O₄)₃ + 6KNO₃', choices: ['10.0 mL', '15.0 mL', '22.5 mL', '30.0 mL'], answer: 'C', style: 'titration', explanation: '30.0 mL × 0.100 M = 3.00 mmol Fe(NO₃)₃ × 3/2 = 4.50 mmol K₂C₂O₄ ÷ 0.200 M = 22.5 mL.' },
      { ref: 'PQ-12', stem: 'What volume (in mL) of a 0.0557 M Sr(OH)₂ solution is needed to neutralize 36.4 mL of a 0.0750 M HNO₃ solution?', choices: ['24.5 mL', '36.4 mL', '49.0 mL', '98.0 mL'], answer: 'A', style: 'titration', p: { a: 'HNO3', b: 'Sr(OH)2', solveFor: 'base', Vk: 36.4, Mk: 0.0750, Mu: 0.0557 } },
      { ref: 'PQ-13', stem: 'What volume of 0.100 M HCl is needed to neutralize 25.0 mL of 0.100 M Ba(OH)₂?\n2HCl + Ba(OH)₂ → BaCl₂ + 2H₂O', choices: ['0.250 mL', '12.5 mL', '25.0 mL', '50.0 mL'], answer: 'D', style: 'titration', p: { a: 'HCl', b: 'Ba(OH)2', solveFor: 'acid', Vk: 25.0, Mk: 0.100, Mu: 0.100 } },
    ],
  },
  {
    id: 't5-precipitation', acs: 5, sq: 'SQ-6', title: 'Precipitation reactions and solubility rules', sections: ['4-3'],
    styles: [stylePrecip],
    items: [
      { ref: 'SQ-6', stem: 'Which reaction will result in a precipitate?', choices: ['FeCl₂(aq) + Na₂S(aq) →', 'H₂SO₄(aq) + NaOH(aq) →', 'KCl(aq) + CaBr₂(aq) →', 'Zn(NO₃)₂(aq) + HI(aq) →'], answer: 'A', style: 'precipitate', explanation: 'FeCl₂ + Na₂S gives FeS (insoluble sulfide) and NaCl. The acid-base reaction gives water and soluble Na₂SO₄; KCl + CaBr₂ swaps to KBr + CaCl₂ (both soluble); Zn(NO₃)₂ + HI gives HNO₃ + ZnI₂ (both soluble).' },
      { ref: 'PQ-14', stem: 'When 1.0 M aqueous solutions of KI, NaC₂H₃O₂, and Pb(NO₃)₂ are mixed together, what precipitate forms?', choices: ['KC₂H₃O₂', 'NaNO₃', 'Pb(C₂H₃O₂)₂', 'PbI₂'], answer: 'D', style: 'precipitate', explanation: 'Pb²⁺ with I⁻ forms insoluble PbI₂. Group 1 compounds, nitrates and acetates are all soluble.' },
      { ref: 'PQ-15', stem: 'An aqueous solution contains Mg²⁺, Ag⁺, and Fe³⁺ cations. Aqueous solutions of K₂S, NaOH, and HCl are available. In what order should the reagents be added to precipitate each cation one at a time?\nGeneral Solubility Rule\nCl⁻, Br⁻, I⁻: All are soluble except Ag⁺, Pb²⁺, and Hg₂²⁺\nOH⁻: All hydroxides are insoluble except those of Na⁺, K⁺; hydroxides of Ba²⁺ and Ca²⁺ are slightly soluble\nS²⁻: All sulfides are insoluble except those of Na⁺, K⁺, NH₄⁺ and Mg²⁺, Ca²⁺, Sr²⁺, Ba²⁺\nPlease note, you may not be provided with a solubility table on an ACS exam.', choices: ['HCl, then K₂S, then NaOH', 'HCl, then NaOH, then K₂S', 'K₂S, then HCl, then NaOH', 'NaOH, then K₂S, then HCl'], answer: 'A', style: 'precipitate', p: { mode: 'order' } },
      { ref: 'PQ-16', stem: 'Which combination will result in a precipitate forming?', choices: ['NaOH(aq) and HCl(aq)', 'NaOH(aq) and FeCl₃(aq)', 'NaNO₃(aq) and FeCl₃(aq)', 'Zn(s) and HCl(aq)'], answer: 'B', style: 'precipitate', explanation: 'NaOH + FeCl₃ gives Fe(OH)₃, an insoluble hydroxide. NaOH + HCl gives water; NaNO₃ + FeCl₃ makes no insoluble product; Zn + HCl gives H₂ gas, not a solid.' },
    ],
  },
  {
    id: 't5-net-ionic', acs: 5, sq: 'SQ-7', title: 'Net ionic equations and spectator ions', sections: ['4-3'],
    styles: [styleNetIonic],
    items: [
      { ref: 'SQ-7', stem: 'What is the net ionic equation for the reaction between Na₂S(aq) and Pb(NO₃)₂(aq)?', choices: ['S²⁻(aq) + Pb²⁺(aq) → PbS(s)', 'Na₂S(aq) + Pb(NO₃)₂(aq) → 2NaNO₃(aq) + PbS(s)', 'S²⁻(aq) + Pb²⁺(aq) + 2NO₃⁻(aq) → 2NO₃⁻(aq) + PbS(s)', '2Na⁺(aq) + S²⁻(aq) + Pb²⁺(aq) + 2NO₃⁻(aq) → 2Na⁺(aq) + 2NO₃⁻(aq) + PbS(s)'], answer: 'A', style: 'net-ionic', explanation: 'PbS is insoluble; NaNO₃ is soluble. Write the soluble compounds as ions and cancel the spectators (Na⁺ and NO₃⁻): S²⁻ + Pb²⁺ → PbS(s).\nB is the molecular equation, D the complete ionic equation, and C cancels only Na⁺.' },
      { ref: 'PQ-17', stem: 'What is/are the spectator ion(s) in this reaction?\nHC₂H₃O₂(aq) + NaOH(aq) → NaC₂H₃O₂(aq) + H₂O(l)', choices: ['C₂H₃O₂⁻ only', 'H⁺ and OH⁻', 'Na⁺ only', 'Na⁺ and C₂H₃O₂⁻'], answer: 'C', style: 'net-ionic', explanation: 'Acetic acid is weak, so it is written as HC₂H₃O₂ molecules; acetate appears as an ion only among the products. Only Na⁺ is unchanged on both sides.' },
      { ref: 'PQ-18', stem: 'Which molecular equation would give this net ionic equation?\nH⁺(aq) + OH⁻(aq) → H₂O(l)', choices: ['H₂SO₄(aq) + 2NH₃(aq) → (NH₄)₂SO₄(aq)', 'HCN(aq) + KOH(aq) → H₂O(l) + KCN(aq)', '3HBr(aq) + Fe(OH)₃(s) → 3H₂O(l) + FeBr₃(aq)', '2HClO₄(aq) + Ba(OH)₂(aq) → 2H₂O(l) + Ba(ClO₄)₂(aq)'], answer: 'D', style: 'net-ionic', explanation: 'HClO₄ is a strong acid and Ba(OH)₂ a soluble strong base: everything else is a spectator, leaving H⁺ + OH⁻ → H₂O. NH₃ and HCN are weak, and Fe(OH)₃ is a solid, so those net ionic equations keep them.' },
      { ref: 'PQ-19', stem: 'What is the balanced net ionic equation for the reaction of CuCl₂(aq) and H₂(g)?', choices: ['Cu²⁺(aq) + H₂(g) → Cu(s) + 2H⁺(aq)', 'CuCl₂(aq) + H₂(g) → Cu(s) + 2HCl(aq)', 'Cu²⁺(aq) + Cl₂(aq) + H₂(g) → Cu(s) + 2H⁺(aq) + 2Cl⁻(aq)', 'Cu²⁺(aq) + 2Cl⁻(aq) + H₂(g) → Cu(s) + 2H⁺(aq) + 2Cl⁻(aq)'], answer: 'A', style: 'net-ionic', explanation: 'CuCl₂ and HCl are strong electrolytes, so Cl⁻ is a spectator. Removing it: Cu²⁺ + H₂ → Cu + 2H⁺ (balanced in atoms and charge).' },
    ],
  },
  {
    id: 't5-weak-acids', acs: 5, sq: 'SQ-8', title: 'Weak acids and bases in solution', sections: ['4-3'],
    styles: [styleWeakAcid],
    items: [
      { ref: 'SQ-8', stem: 'Which best illustrates how the weak acid, HF, exists in aqueous solution (water molecules not shown)?',
        choiceFigures: [acidBox('HF', 'F⁻', { HA: 4 }), acidBox('HF', 'F⁻', { HA: 3, Hat: 1, Aat: 1 }), acidBox('HF', 'F⁻', { HA: 3, Hion: 1, Aion: 1 }), acidBox('HF', 'F⁻', { Hion: 4, Aion: 4 })],
        choices: ['only intact HF molecules, no ions', 'intact HF molecules and some H and F atoms, all neutral', 'mostly intact HF molecules with a few H⁺ and F⁻ ions', 'only H⁺ and F⁻ ions, no HF molecules'], answer: 'C', style: 'weak-acid', explanation: 'HF is weak: it ionizes only partly, so the solution is mostly HF molecules with a few H⁺ (H₃O⁺) and F⁻ ions. Only ions would be a strong acid; no ions would be a nonelectrolyte.' },
      { ref: 'PQ-20', stem: 'What is a weak acid in water?', choices: ['HBr', 'HCl', 'HF', 'HI'], answer: 'C', style: 'weak-acid', explanation: 'HCl, HBr and HI are strong acids. HF is not on the strong-acid list: it is weak.' },
      { ref: 'PQ-21', stem: 'What particles would be present in NH₃(aq)?', choices: ['water molecules, NH₄⁺ ions and OH⁻ ions', 'water molecules, H₃O⁺ ions and NH₂⁻ ions', 'water molecules and NH₃ molecules', 'water molecules and NH₃ molecules and a small number of NH₄⁺ ions and OH⁻ ions'], answer: 'D', style: 'weak-acid', explanation: 'NH₃ is a weak base: a small fraction reacts with water to give NH₄⁺ and OH⁻, and most stays as NH₃ molecules.' },
    ],
  },
  {
    id: 't5-ox-number', acs: 5, sq: 'SQ-9', title: 'Oxidation numbers', sections: ['5-2'],
    styles: [styleOxNumber],
    items: [
      { ref: 'SQ-9', stem: 'What is the oxidation number of Mo in MoO₄²⁻?', choices: ['+2', '+4', '+6', '+8'], answer: 'C', style: 'ox-number', p: { sp: 'MoO₄²⁻', sym: true } },
      { ref: 'PQ-22', stem: 'What is the oxidation number of chlorine in NaClO₂?', choices: ['−1', '+1', '+3', '+5'], answer: 'C', style: 'ox-number', p: { sp: 'NaClO₂' } },
      { ref: 'PQ-23', stem: 'What is the oxidation number of chromium in Na₂Cr₂O₇?', choices: ['+12', '+6', '+3', '−2'], answer: 'B', style: 'ox-number', p: { sp: 'Na₂Cr₂O₇' } },
      { ref: 'PQ-24', stem: 'In which compound does vanadium have the lowest oxidation state?', choices: ['V₂O₅', 'V₂O₃', 'VO₂', 'VO'], answer: 'D', style: 'ox-number', explanation: 'O is −2. V₂O₅: V +5; V₂O₃: +3; VO₂: +4; VO: +2. The lowest is VO.' },
    ],
  },
  {
    id: 't5-redox', acs: 5, sq: 'SQ-10', title: 'Oxidized and reduced species; recognizing redox reactions', sections: ['5-2'],
    styles: [styleRedoxId],
    items: [
      { ref: 'SQ-10', stem: 'Which combination is correct for the reaction represented by this equation?\nCu(s) + Zn²⁺(aq) → Zn(s) + Cu²⁺(aq)', choices: ['oxidized: Cu; reduced: Zn²⁺', 'oxidized: Cu²⁺; reduced: Zn', 'oxidized: Zn; reduced: Cu²⁺', 'oxidized: Zn²⁺; reduced: Cu'], answer: 'A', style: 'redox-id', p: {} },
      { ref: 'PQ-25', stem: 'Which is an example of an oxidation-reduction reaction?', choices: ['HCl(aq) + RbOH(aq) → H₂O(l) + RbCl(aq)', '(NH₄)₂CO₃(s) → 2NH₃(g) + CO₂(g) + H₂O(g)', 'Pb(NO₃)₂(aq) + Na₂SO₄(aq) → PbSO₄(s) + 2NaNO₃(aq)', 'Pb(s) + PbO₂(s) + 2H₂SO₄(aq) → 2PbSO₄(s) + 2H₂O(l)'], answer: 'D', style: 'redox-id', explanation: 'In D, Pb goes from 0 to +2 (oxidized) and Pb in PbO₂ from +4 to +2 (reduced). A is acid-base, B a decomposition with no changes, C a precipitation.' },
      { ref: 'PQ-26', stem: 'In which reaction is carbon reduced?', choices: ['CO(g) + O₂(g) → CO₂(g)', 'CO₂(g) + H₂O(l) → H₂CO₃(aq)', 'CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(l)', 'C₂H₂(g) + H₂(g) → C₂H₄(g)'], answer: 'D', style: 'redox-id', explanation: 'In C₂H₂ carbon is −1; in C₂H₄ it is −2: its oxidation number falls, so it is reduced. A and C oxidize carbon; B leaves it at +4.' },
      { ref: 'PQ-27', stem: 'Which is an example of an oxidation-reduction reaction?', choices: ['CaCO₃(s) → CaO(s) + CO₂(g)', '2H₂O₂(aq) → O₂(g) + 2H₂O(l)', 'NaHCO₃(s) + HCl(aq) → NaCl(aq) + CO₂(g) + H₂O(l)', '2Pb²⁺(aq) + Cr₂O₇²⁻(aq) + H₂O(l) → 2PbCrO₄(s) + 2H⁺(aq)'], answer: 'B', style: 'redox-id', explanation: 'In H₂O₂, oxygen is −1; it goes to 0 in O₂ (oxidized) and to −2 in H₂O (reduced). The others change no oxidation numbers (Cr stays +6 in D).' },
    ],
  },
  {
    id: 't5-agents', acs: 5, sq: 'SQ-11', title: 'Oxidizing and reducing agents', sections: ['5-2'],
    styles: [styleAgents],
    items: [
      { ref: 'SQ-11', stem: 'For this reaction, what are the oxidizing and reducing agents?\n2AuCl₃(aq) + 3H₂(g) → 2Au(s) + 6HCl(aq)', choices: ['oxidizing agent: AuCl₃; reducing agent: H₂', 'oxidizing agent: H₂; reducing agent: AuCl₃', 'oxidizing agent: Au; reducing agent: HCl', 'oxidizing agent: HCl; reducing agent: Au'], answer: 'A', style: 'agents', p: { k: 0, mode: 'both' } },
      { ref: 'PQ-28', stem: 'What are the oxidizing agent and the reducing agent in this reaction?\nCu(NO₃)₂(aq) + 2V(NO₃)₂(aq) → Cu(s) + 2V(NO₃)₃(aq)', choices: ['oxidizing agent: V(NO₃)₂; reducing agent: Cu(NO₃)₂', 'oxidizing agent: Cu(NO₃)₂; reducing agent: V(NO₃)₂', 'oxidizing agent: Cu; reducing agent: V(NO₃)₂', 'oxidizing agent: V(NO₃)₂; reducing agent: Cu'], answer: 'B', style: 'agents', p: { k: 1, mode: 'both' } },
      { ref: 'PQ-29', stem: 'What is the oxidizing agent in this reaction?\nPt²⁺(aq) + CH₃CH₂OH(aq) → CH₃CHO(aq) + Pt(s) + 2H⁺(aq)', choices: ['Pt²⁺(aq)', 'Pt(s)', 'H⁺(aq)', 'CH₃CH₂OH(aq)'], answer: 'A', style: 'agents', p: { k: 2, mode: 'oxidizing' } },
      { ref: 'PQ-30', stem: 'Which statement about this redox reaction is correct?\n2MnO₄⁻(aq) + 5H₂O₂(aq) + 6H⁺(aq) → 2Mn²⁺(aq) + 5O₂(g) + 8H₂O(l)', choices: ['O₂ acts as the oxidant in this reaction.', 'H₂O₂ acts as a reducing agent.', 'H₂O₂ acts as an oxidizing agent.', 'Only oxidation has taken place.'], answer: 'B', style: 'agents', explanation: 'Mn goes from +7 to +2 (reduced), so MnO₄⁻ is the oxidizing agent. O in H₂O₂ goes from −1 to 0 in O₂ (oxidized), so H₂O₂ is the reducing agent. O₂ is a product, and oxidation always comes with reduction.' },
    ],
  },
];

// ------------------------------------------------------------------------------------------------
// Exact versions of the guide questions (ACS-FOUNDATION-PLAN.md section 5; schema in clone.js).
// Written here and attached at the end so the item list above stays the plain guide transcription.

/** A solve result, or null when two of the four choices would read the same. */
const four = (right, wrong, explanation) => (new Set([right, ...wrong]).size === 4 ? { right, wrong, explanation } : null);
const gram = (x) => `${sf(x, 3)} g`;

// [formula as shown, code, name]
const SALT3 = [['Li₃PO₄', 'Li3PO4', 'lithium phosphate'], ['KNO₃', 'KNO3', 'potassium nitrate'], ['CuSO₄', 'CuSO4', 'copper(II) sulfate'], ['Na₂CO₃', 'Na2CO3', 'sodium carbonate'],
  ['K₂SO₄', 'K2SO4', 'potassium sulfate'], ['NaCl', 'NaCl', 'sodium chloride'], ['CaCl₂', 'CaCl2', 'calcium chloride'], ['MgSO₄', 'MgSO4', 'magnesium sulfate'],
  ['NaC₂H₃O₂', 'NaC2H3O2', 'sodium acetate'], ['KCl', 'KCl', 'potassium chloride']];
const saltRow = (f) => SALT3.find((r) => r[0] === f);
// [formula as shown, code, name, the formula read without its parentheses]
const PAREN = [['Mg(NO₃)₂', 'Mg(NO3)2', 'magnesium nitrate', 'MgNO3'], ['Ca(NO₃)₂', 'Ca(NO3)2', 'calcium nitrate', 'CaNO3'], ['Cu(NO₃)₂', 'Cu(NO3)2', 'copper(II) nitrate', 'CuNO3'],
  ['Zn(NO₃)₂', 'Zn(NO3)2', 'zinc nitrate', 'ZnNO3'], ['Fe(NO₃)₃', 'Fe(NO3)3', 'iron(III) nitrate', 'FeNO3'], ['Al₂(SO₄)₃', 'Al2(SO4)3', 'aluminum sulfate', 'Al2SO4'], ['Ba(OH)₂', 'Ba(OH)2', 'barium hydroxide', 'BaOH']];
const parenRow = (f) => PAREN.find((r) => r[0] === f);
// [salt as shown, ion name, ion, ions per formula unit, ion molar mass, salt molar mass] (molar masses as the guide prints them)
const ION_MASS = [['Na₂SO₃', 'sodium', 'Na⁺', 2, '22.99', '126.1'], ['Na₂SO₄', 'sodium', 'Na⁺', 2, '22.99', '142.0'], ['K₂SO₄', 'potassium', 'K⁺', 2, '39.10', '174.3'],
  ['K₃PO₄', 'potassium', 'K⁺', 3, '39.10', '212.3'], ['Na₃PO₄', 'sodium', 'Na⁺', 3, '22.99', '163.9'], ['Li₂CO₃', 'lithium', 'Li⁺', 2, '6.94', '73.89'],
  ['CaCl₂', 'chloride', 'Cl⁻', 2, '35.45', '111.0'], ['MgCl₂', 'chloride', 'Cl⁻', 2, '35.45', '95.21']];
const ionMassRow = (f) => ION_MASS.find((r) => r[0] === f);
// [salt as shown, ion name, ions per formula unit, a salt with one of the same ion]
const ION_CONC = [['CaCl₂', 'chloride', 2, 'NaCl'], ['MgCl₂', 'chloride', 2, 'KCl'], ['BaCl₂', 'chloride', 2, 'NaCl'], ['Na₂SO₄', 'sodium', 2, 'NaNO₃'], ['K₂SO₄', 'potassium', 2, 'KNO₃'],
  ['AlBr₃', 'bromide', 3, 'NaBr'], ['FeCl₃', 'chloride', 3, 'NaCl'], ['K₃PO₄', 'potassium', 3, 'KCl'], ['BaBr₂', 'bromide', 2, 'KBr']];
const ionConcRow = (f) => ION_CONC.find((r) => r[0] === f);
const molL = (x) => `${x < 0.01 ? sci(x, 2) : sf(x, 2)} mol·L⁻¹`;

// Reactions as the guide writes them, each with the reason a student needs.
const PPT_RXN = { 'FeCl₂(aq) + Na₂S(aq) →': 'gives FeS, an insoluble sulfide', 'AgNO₃(aq) + NaCl(aq) →': 'gives AgCl, an insoluble chloride', 'BaCl₂(aq) + Na₂SO₄(aq) →': 'gives BaSO₄, an insoluble sulfate',
  'Pb(NO₃)₂(aq) + KI(aq) →': 'gives PbI₂, an insoluble iodide', 'CuSO₄(aq) + NaOH(aq) →': 'gives Cu(OH)₂, an insoluble hydroxide', 'CaCl₂(aq) + Na₂CO₃(aq) →': 'gives CaCO₃, an insoluble carbonate', 'NiCl₂(aq) + K₂S(aq) →': 'gives NiS, an insoluble sulfide' };
const AB_RXN = { 'H₂SO₄(aq) + NaOH(aq) →': 'gives water and soluble Na₂SO₄', 'HNO₃(aq) + KOH(aq) →': 'gives water and soluble KNO₃', 'HCl(aq) + LiOH(aq) →': 'gives water and soluble LiCl', 'HBr(aq) + NaOH(aq) →': 'gives water and soluble NaBr' };
const SWAP_RXN = { 'KCl(aq) + CaBr₂(aq) →': 'swaps to KBr and CaCl₂, both soluble', 'NaNO₃(aq) + KCl(aq) →': 'swaps to NaCl and KNO₃, both soluble', 'LiBr(aq) + Mg(NO₃)₂(aq) →': 'swaps to LiNO₃ and MgBr₂, both soluble', 'NH₄Cl(aq) + NaNO₃(aq) →': 'swaps to NH₄NO₃ and NaCl, both soluble' };
const ACID_SWAP = { 'Zn(NO₃)₂(aq) + HI(aq) →': 'gives HNO₃ and ZnI₂, both soluble', 'Cu(NO₃)₂(aq) + HCl(aq) →': 'gives HNO₃ and CuCl₂, both soluble', 'Mg(NO₃)₂(aq) + HBr(aq) →': 'gives HNO₃ and MgBr₂, both soluble', 'Fe(NO₃)₃(aq) + HCl(aq) →': 'gives HNO₃ and FeCl₃, both soluble' };
const P16_PPT = { 'NaOH(aq) and FeCl₃(aq)': 'gives Fe(OH)₃, an insoluble hydroxide', 'KOH(aq) and CuCl₂(aq)': 'gives Cu(OH)₂, an insoluble hydroxide', 'NaOH(aq) and MgCl₂(aq)': 'gives Mg(OH)₂, an insoluble hydroxide',
  'Na₂CO₃(aq) and CaCl₂(aq)': 'gives CaCO₃, an insoluble carbonate', 'K₂SO₄(aq) and BaCl₂(aq)': 'gives BaSO₄, an insoluble sulfate', 'AgNO₃(aq) and KBr(aq)': 'gives AgBr, an insoluble bromide' };
const P16_AB = { 'NaOH(aq) and HCl(aq)': 'gives water and soluble NaCl', 'KOH(aq) and HNO₃(aq)': 'gives water and soluble KNO₃', 'LiOH(aq) and HBr(aq)': 'gives water and soluble LiBr' };
const P16_NONE = { 'NaNO₃(aq) and FeCl₃(aq)': 'would swap to NaCl and Fe(NO₃)₃, both soluble', 'KNO₃(aq) and CuCl₂(aq)': 'would swap to KCl and Cu(NO₃)₂, both soluble', 'NaCl(aq) and MgBr₂(aq)': 'would swap to NaBr and MgCl₂, both soluble' };
const P16_GAS = { 'Zn(s) and HCl(aq)': 'gives H₂ gas and dissolved ZnCl₂, not a solid', 'Mg(s) and HCl(aq)': 'gives H₂ gas and dissolved MgCl₂, not a solid', 'Na₂CO₃(aq) and HCl(aq)': 'gives CO₂ gas, water and dissolved NaCl, not a solid', 'Fe(s) and H₂SO₄(aq)': 'gives H₂ gas and dissolved FeSO₄, not a solid' };
// PQ-14: [potassium salt, metal nitrate] -> the precipitate. Only pairs the solubility rules settle cleanly.
const PQ14_PPT = { 'KI|Pb(NO₃)₂': 'PbI₂', 'KCl|Pb(NO₃)₂': 'PbCl₂', 'KBr|Pb(NO₃)₂': 'PbBr₂', 'K₂SO₄|Pb(NO₃)₂': 'PbSO₄', 'K₂CO₃|Pb(NO₃)₂': 'PbCO₃', 'K₂SO₄|Ba(NO₃)₂': 'BaSO₄', 'K₂CO₃|Ba(NO₃)₂': 'BaCO₃',
  'K₂CO₃|Ca(NO₃)₂': 'CaCO₃', 'K₂CO₃|Mg(NO₃)₂': 'MgCO₃', 'KOH|Mg(NO₃)₂': 'Mg(OH)₂', 'K₂CO₃|Cu(NO₃)₂': 'CuCO₃', 'KOH|Cu(NO₃)₂': 'Cu(OH)₂' };
const ACETATE = { Pb: 'Pb(C₂H₃O₂)₂', Ba: 'Ba(C₂H₃O₂)₂', Ca: 'Ca(C₂H₃O₂)₂', Mg: 'Mg(C₂H₃O₂)₂', Cu: 'Cu(C₂H₃O₂)₂' };
const P18_RIGHT = ['2HClO₄(aq) + Ba(OH)₂(aq) → 2H₂O(l) + Ba(ClO₄)₂(aq)', 'HCl(aq) + NaOH(aq) → H₂O(l) + NaCl(aq)', '2HNO₃(aq) + Ba(OH)₂(aq) → 2H₂O(l) + Ba(NO₃)₂(aq)', 'HBr(aq) + KOH(aq) → H₂O(l) + KBr(aq)', 'HNO₃(aq) + LiOH(aq) → H₂O(l) + LiNO₃(aq)'];
const P18_WEAK_BASE = ['H₂SO₄(aq) + 2NH₃(aq) → (NH₄)₂SO₄(aq)', 'HCl(aq) + NH₃(aq) → NH₄Cl(aq)', 'HNO₃(aq) + NH₃(aq) → NH₄NO₃(aq)'];
const P18_WEAK_ACID = ['HCN(aq) + KOH(aq) → H₂O(l) + KCN(aq)', 'HF(aq) + NaOH(aq) → H₂O(l) + NaF(aq)', 'HC₂H₃O₂(aq) + KOH(aq) → H₂O(l) + KC₂H₃O₂(aq)'];
const P18_SOLID = ['3HBr(aq) + Fe(OH)₃(s) → 3H₂O(l) + FeBr₃(aq)', '2HCl(aq) + Mg(OH)₂(s) → 2H₂O(l) + MgCl₂(aq)', '2HNO₃(aq) + Cu(OH)₂(s) → 2H₂O(l) + Cu(NO₃)₂(aq)'];
const P25_AB = ['HCl(aq) + RbOH(aq) → H₂O(l) + RbCl(aq)', 'HNO₃(aq) + KOH(aq) → H₂O(l) + KNO₃(aq)', 'HBr(aq) + NaOH(aq) → H₂O(l) + NaBr(aq)'];
const P25_DEC = ['(NH₄)₂CO₃(s) → 2NH₃(g) + CO₂(g) + H₂O(g)', '2NaHCO₃(s) → Na₂CO₃(s) + CO₂(g) + H₂O(g)', 'NH₄Cl(s) → NH₃(g) + HCl(g)'];
const P25_PPT = ['Pb(NO₃)₂(aq) + Na₂SO₄(aq) → PbSO₄(s) + 2NaNO₃(aq)', 'AgNO₃(aq) + NaCl(aq) → AgCl(s) + NaNO₃(aq)', 'BaCl₂(aq) + K₂SO₄(aq) → BaSO₄(s) + 2KCl(aq)'];
const P25_RED = { 'Pb(s) + PbO₂(s) + 2H₂SO₄(aq) → 2PbSO₄(s) + 2H₂O(l)': 'Pb goes from 0 to +2 (oxidized) and the Pb in PbO₂ from +4 to +2 (reduced)', 'Zn(s) + 2HCl(aq) → ZnCl₂(aq) + H₂(g)': 'Zn goes from 0 to +2 (oxidized) and H from +1 to 0 (reduced)',
  '2Mg(s) + O₂(g) → 2MgO(s)': 'Mg goes from 0 to +2 (oxidized) and O from 0 to −2 (reduced)', 'Cl₂(g) + 2NaBr(aq) → 2NaCl(aq) + Br₂(l)': 'Br goes from −1 to 0 (oxidized) and Cl from 0 to −1 (reduced)', 'Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s)': 'Fe goes from 0 to +2 (oxidized) and Cu from +2 to 0 (reduced)' };
const P27_DEC = ['CaCO₃(s) → CaO(s) + CO₂(g)', 'MgCO₃(s) → MgO(s) + CO₂(g)', 'Ca(OH)₂(s) → CaO(s) + H₂O(g)'];
const P27_RED = { '2H₂O₂(aq) → O₂(g) + 2H₂O(l)': 'oxygen goes from −1 in H₂O₂ to 0 in O₂ (oxidized) and to −2 in H₂O (reduced)', '2KClO₃(s) → 2KCl(s) + 3O₂(g)': 'Cl goes from +5 to −1 (reduced) and O from −2 to 0 (oxidized)',
  '2HgO(s) → 2Hg(l) + O₂(g)': 'Hg goes from +2 to 0 (reduced) and O from −2 to 0 (oxidized)', '2H₂O(l) → 2H₂(g) + O₂(g)': 'H goes from +1 to 0 (reduced) and O from −2 to 0 (oxidized)' };
const P27_GAS = ['NaHCO₃(s) + HCl(aq) → NaCl(aq) + CO₂(g) + H₂O(l)', 'Na₂CO₃(aq) + 2HCl(aq) → 2NaCl(aq) + CO₂(g) + H₂O(l)', 'CaCO₃(s) + 2HCl(aq) → CaCl₂(aq) + CO₂(g) + H₂O(l)'];
const P27_CR = ['2Pb²⁺(aq) + Cr₂O₇²⁻(aq) + H₂O(l) → 2PbCrO₄(s) + 2H⁺(aq)', 'Ba²⁺(aq) + CrO₄²⁻(aq) → BaCrO₄(s)', '2Ag⁺(aq) + CrO₄²⁻(aq) → Ag₂CrO₄(s)'];
const C_RED = { 'C₂H₂(g) + H₂(g) → C₂H₄(g)': 'carbon goes from −1 in C₂H₂ to −2 in C₂H₄', 'C₂H₄(g) + H₂(g) → C₂H₆(g)': 'carbon goes from −2 in C₂H₄ to −3 in C₂H₆',
  'CO₂(g) + 4H₂(g) → CH₄(g) + 2H₂O(g)': 'carbon goes from +4 in CO₂ to −4 in CH₄', 'CO(g) + 2H₂(g) → CH₃OH(l)': 'carbon goes from +2 in CO to −2 in CH₃OH' };
const C_OX = ['CO(g) + O₂(g) → CO₂(g)', 'CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(l)', 'C(s) + O₂(g) → CO₂(g)', '2C₂H₆(g) + 7O₂(g) → 4CO₂(g) + 6H₂O(l)'];
const C_NONE = ['CO₂(g) + H₂O(l) → H₂CO₃(aq)', 'CaO(s) + CO₂(g) → CaCO₃(s)'];
const choiceWhy = (kind) => `A ${kind} written the way the guide writes its choice of that kind; the right answer and the trap stay the same kind.`;

// Oxidation-number rows: [species, element as asked, its oxidation number, atoms of it, O atoms, charge or metal part]
const OX_ION = [['MoO₄²⁻', 'Mo', 6, 1, 4], ['CrO₄²⁻', 'Cr', 6, 1, 4], ['SO₄²⁻', 'S', 6, 1, 4], ['WO₄²⁻', 'W', 6, 1, 4], ['SeO₄²⁻', 'Se', 6, 1, 4], ['SO₃²⁻', 'S', 4, 1, 3], ['SeO₃²⁻', 'Se', 4, 1, 3],
  ['CO₃²⁻', 'C', 4, 1, 3], ['SiO₃²⁻', 'Si', 4, 1, 3], ['C₂O₄²⁻', 'C', 3, 2, 4], ['S₂O₃²⁻', 'S', 2, 2, 3], ['Cr₂O₇²⁻', 'Cr', 6, 2, 7]];
const OX_HALO = [['NaClO₂', 'chlorine', 3, 2], ['NaClO', 'chlorine', 1, 1], ['NaClO₃', 'chlorine', 5, 3], ['KClO₂', 'chlorine', 3, 2], ['KClO₃', 'chlorine', 5, 3], ['KBrO₃', 'bromine', 5, 3],
  ['NaBrO', 'bromine', 1, 1], ['NaBrO₂', 'bromine', 3, 2], ['NaIO₃', 'iodine', 5, 3], ['KIO', 'iodine', 1, 1]];
const OX_DI = [['Na₂Cr₂O₇', 'chromium', 6, 7], ['K₂Cr₂O₇', 'chromium', 6, 7], ['K₂S₂O₇', 'sulfur', 6, 7], ['Na₂S₂O₃', 'sulfur', 2, 3], ['Na₂S₂O₅', 'sulfur', 4, 5], ['K₂S₂O₅', 'sulfur', 4, 5]];
const OX_LOW = { vanadium: [['V₂O₅', 5], ['V₂O₃', 3], ['VO₂', 4], ['VO', 2]], manganese: [['Mn₂O₇', 7], ['Mn₂O₃', 3], ['MnO₂', 4], ['MnO', 2]], chromium: [['CrO₃', 6], ['Cr₂O₃', 3], ['CrO₂', 4], ['CrO', 2]], nitrogen: [['N₂O₅', 5], ['N₂O₃', 3], ['NO₂', 4], ['NO', 2]] };
const METALS2 = ['Cu', 'Zn', 'Ni', 'Fe', 'Pb', 'Mg', 'Sn'];
const agentRow = (eq) => AGENTS.findIndex((r) => r[0] === eq);

const CLONES_T5 = {
  't5-electrolytes/SQ-1': { clone: {
    frame: 'Which compound is a weak electrolyte when dissolved in water?',
    slots: {
      weak: { pool: ['NH3', 'HF', 'HC2H3O2', 'HNO2', 'HCN', 'CH3NH2', 'HClO', 'HCOOH', 'H2S'], choice: true, why: 'The right answer: a weak acid or weak base, as NH₃ is in the guide.' },
      acid: { pool: ['HNO3', 'HCl', 'HBr', 'HI', 'HClO4'], choice: true, why: 'The guide\'s choice A: a strong acid (HNO₃).' },
      base: { pool: ['KOH', 'NaOH', 'LiOH', 'Ba(OH)2'], choice: true, why: 'The guide\'s choice B: a strong base (KOH).' },
      salt: { pool: ['NaNO3', 'KCl', 'NaCl', 'CaCl2', 'K2SO4', 'KBr', 'LiNO3'], choice: true, why: 'The guide\'s choice D: a soluble ionic compound (NaNO₃).' },
    },
    guide: { weak: 'NH3', acid: 'HNO3', base: 'KOH', salt: 'NaNO3' },
    solve: (v) => four(show(v.weak), [v.acid, v.base, v.salt].map(show),
      `${show(v.weak)}${NAMES[v.weak] ? ` (${NAMES[v.weak]})` : ''} is ${why(v.weak)}, so it is a weak electrolyte.\n${[v.acid, v.base, v.salt].map((f) => `${show(f)} is ${why(f)}`).join('; ')}: all strong electrolytes.`),
  } },
  't5-electrolytes/PQ-1': { clone: {
    frame: 'What is the strongest electrolyte in dilute aqueous solution?',
    slots: {
      strong: { pool: ['HClO4', 'HCl', 'HBr', 'HI', 'HNO3', 'HClO3', 'NaOH', 'KOH', 'LiOH', 'NaCl', 'KNO3', 'CaCl2'], choice: true, why: 'The right answer: a strong acid like the guide\'s HClO₄, or another substance that ionizes completely (a strong base or soluble salt).' },
      weak3: { pool: ['HCN,HF,HNO2', 'HF,HC2H3O2,HNO2', 'HCN,HClO,HF', 'HNO2,HC2H3O2,HCN', 'HF,HClO,HC2H3O2', 'HCOOH,HCN,HF'], choice: true, why: 'Three weak acids, as in the guide (HCN, HF, HNO₂): each ionizes only partly.' },
    },
    guide: { strong: 'HClO4', weak3: 'HCN,HF,HNO2' },
    solve: (v) => { const w = v.weak3.split(','); return four(show(v.strong), w.map(show), `${show(v.strong)} is ${why(v.strong)}, so it gives the most ions. ${w.map((f) => `${show(f)} is ${why(f)}`).join('; ')}.`); },
  } },

  't5-molarity/SQ-2': { clone: {
    frame: 'What mass (in g) of {name}, {f}, are required to produce {V} mL of a {Mc} M solution?',
    slots: {
      f: { pool: PAREN.map((r) => r[0]), why: 'A compound with parentheses in its formula, as Mg(NO₃)₂ is: the guide\'s trap is the molar mass of the formula read without them.' },
      name: { from: (v) => parenRow(v.f)?.[2], why: 'The name of that compound.' },
      V: { pool: ['100.0', '250.0', '500.0'], why: 'A volumetric-flask volume in mL, as in the guide.' },
      Mc: { num: [0.0100, 0.0999, 4], why: 'A dilute molarity written to three significant figures, as 0.0750 M is.' },
    },
    guide: { name: 'magnesium nitrate', f: 'Mg(NO₃)₂', V: '250.0', Mc: '0.0750' },
    ownDistractors: 'The guide\'s choice C (1.61 g) names the molar mass of MgNO₃, but that error gives 1.62 g with the guide\'s numbers; versions compute the named error exactly. The other two (moles only; mL not changed to L) follow their rules.',
    solve: (v) => {
      const [, code, , wrongF] = parenRow(v.f);
      // The guide rounds the moles to three significant figures before multiplying (0.0188 mol × 148.33 = 2.79 g).
      const mol = Number(sf((Number(v.V) / 1000) * Number(v.Mc), 3));
      return four(gram(mol * M(code)), [gram(mol), gram((Number(v.Mc) * M(code)) / Number(v.V)), gram(mol * M(wrongF))],
        `Moles = ${v.Mc} mol/L × ${fx(Number(v.V) / 1000, 4)} L = ${sf(mol, 3)} mol ${v.f}. Mass = ${sf(mol, 3)} mol × ${fx(M(code), 2)} g·mol⁻¹ = ${gram(mol * M(code))}.\n${gram(mol)} stops at moles; ${gram(mol * M(wrongF))} uses the molar mass of ${sub(wrongF)}, the formula read without its parentheses.`);
    },
  } },
  't5-molarity/PQ-2': { clone: {
    frame: 'Which diagram represents the most concentrated solution?',
    slots: {
      set: { pool: ['3/5,0/5,5/2,1/3', '2/6,4/4,1/5,6/2', '4/3,2/5,0/4,3/6', '1/4,5/3,3/3,2/6', '6/4,2/2,3/5,1/6', '2/5,5/4,1/2,0/6'], choice: true, why: 'Four drawings given as counts of solute particles and water molecules, with one clearly highest ratio, as in the guide.' },
    },
    guide: { set: '3/5,0/5,5/2,1/3' },
    solve: (v) => {
      const pairs = v.set.split(',').map((p) => p.split('/').map(Number));
      const say = ([s, w]) => `${s} solute particle${s === 1 ? '' : 's'} among ${w} water molecules`;
      const best = pairs.reduce((a, b) => (b[0] / b[1] > a[0] / a[1] ? b : a));
      return four(say(best), pairs.filter((p) => p !== best).map(say), `Concentration is the amount of solute per amount of solution. ${say(best)} is the highest ratio (${best[0]} to ${best[1]}).`);
    },
  } },
  't5-molarity/PQ-3': { clone: {
    frame: 'What is the best procedure to prepare {L} L of a {Mc} M solution of {f}? The molar mass of {f} is {MM} g·mol⁻¹.',
    slots: {
      L: { pool: ['0.500', '0.250', '0.750', '2.00'], why: 'A final volume other than 1 L, so the mass for one liter is a different, wrong number, as in the guide.' },
      Mc: { num: [0.100, 0.500, 3], why: 'A molarity written to three significant figures, as 0.200 M is.' },
      f: { pool: SALT3.slice(0, 8).map((r) => r[0]), why: 'A solid salt weighed out to make the solution, as Li₃PO₄ is.' },
      MM: { from: (v) => fx(M(saltRow(v.f)[1]), 1), why: 'The molar mass of that compound to one decimal place, as the guide gives it.' },
    },
    guide: { L: '0.500', Mc: '0.200', f: 'Li₃PO₄', MM: '115.8' },
    solve: (v) => {
      const g = sf(Number(v.Mc) * Number(v.L) * Number(v.MM), 3), g1 = sf(Number(v.Mc) * Number(v.MM), 3);
      const add = (m) => `Weigh ${m} g of solute and add ${v.L} L of water.`, upTo = (m) => `Weigh ${m} g of solute and add sufficient water to obtain a final volume of ${v.L} L.`;
      return four(upTo(g), [add(g), add(g1), upTo(g1)], `${v.Mc} M × ${v.L} L = ${sf(Number(v.Mc) * Number(v.L), 3)} mol × ${v.MM} g·mol⁻¹ = ${g} g. Molarity is per liter of SOLUTION, so you add water up to a final volume of ${v.L} L, not ${v.L} L of water. ${g1} g is the mass for 1 L.`);
    },
  } },
  't5-molarity/PQ-4': { clone: {
    frame: 'What solution volume is needed to prepare a {Mc} M solution of {f} using {g} g of the compound? The molar mass of {f} is {MM} g·mol⁻¹.',
    slots: {
      Mc: { num: [0.100, 0.500, 3], why: 'A molarity written to three significant figures, as 0.110 M is.' },
      f: { pool: SALT3.slice(0, 8).map((r) => r[0]), why: 'A solid salt, as MgSO₄ is: grams to moles, then moles ÷ molarity.' },
      g: { num: [10.0, 30.0, 1], why: 'A mass to one decimal place, as 10.3 g is.' },
      MM: { from: (v) => (v.f === 'MgSO₄' ? '120.366' : fx(M(saltRow(v.f)[1]), 3)), why: 'The molar mass to three decimal places, as the guide gives 120.366 for MgSO₄.' },
    },
    guide: { Mc: '0.110', f: 'MgSO₄', g: '10.3', MM: '120.366' },
    ownDistractors: 'The guide\'s choice C (1.11 L) follows no rule found from its numbers; versions use the molarity divided the wrong way (molarity × molar mass ÷ mass) beside the guide\'s other two mistakes (moles × molarity; mass ÷ molarity).',
    solve: (v) => {
      const [Mc, g, MM] = [v.Mc, v.g, v.MM].map(Number);
      const L = (x) => (x < 0.01 ? `${sci(x, 3)} L` : `${sf(x, 3)} L`);
      return four(L(g / MM / Mc), [L((g / MM) * Mc), L((Mc * MM) / g), L(g / Mc)], `${g} g ÷ ${MM} g·mol⁻¹ = ${sf(g / MM, 3)} mol. V = ${sf(g / MM, 3)} mol ÷ ${v.Mc} mol/L = ${L(g / MM / Mc)}.`);
    },
  } },
  't5-molarity/PQ-5': { clone: {
    frame: 'What is the molar concentration of a solution made by dissolving {g} g of {name} in water and diluting to {V} mL? The molar mass of {f} is {MM} g·mol⁻¹.',
    slots: {
      g: { num: [2.00, 9.99, 2], why: 'A mass to two decimal places, as 8.56 g is.' },
      f: { pool: SALT3.slice(4).map((r) => r[0]), why: 'A solid salt named in words, as sodium acetate is.' },
      name: { from: (v) => saltRow(v.f)[2], why: 'The name of that compound.' },
      V: { pool: ['250.0', '500.0', '750.0'], why: 'A final volume in mL other than 1 L, as 750.0 mL is, so forgetting the volume is a different number.' },
      MM: { from: (v) => fx(M(saltRow(v.f)[1]), 2), why: 'The molar mass to two decimal places, as the guide gives 82.03.' },
    },
    guide: { g: '8.56', name: 'sodium acetate', V: '750.0', f: 'NaC₂H₃O₂', MM: '82.03' },
    ownDistractors: 'The guide\'s choice A (5.30 M) follows no rule found from its numbers; versions use the inverted ratio (liters ÷ moles) beside the guide\'s other two mistakes (moles not divided by the volume; moles × liters).',
    solve: (v) => {
      const mol = Number(v.g) / Number(v.MM), Lt = Number(v.V) / 1000;
      const m = (x) => `${sf(x, 3)} M`;
      return four(m(mol / Lt), [m(Lt / mol), m(mol), m(mol * Lt)], `${v.g} g ÷ ${v.MM} g·mol⁻¹ = ${sf(mol, 4)} mol; ÷ ${fx(Lt, 4)} L = ${m(mol / Lt)}. ${m(mol)} forgets to divide by the volume.`);
    },
  } },

  't5-ion-conc/SQ-3': { clone: {
    frame: 'What mass (in g) of {ionName} ions, {ion}, are there in {V} mL of {c} M {f}?\nMolar mass / g·mol⁻¹: {ion} {ionMM} · {f} {fMM}',
    slots: {
      f: { pool: ION_MASS.map((r) => r[0]), why: 'A salt with two or three of the asked ion per formula unit, as Na₂SO₃ has two Na⁺: the ratio step is the trap.' },
      ionName: { from: (v) => ionMassRow(v.f)?.[1], why: 'The name of that ion.' },
      ion: { from: (v) => ionMassRow(v.f)?.[2], why: 'The symbol of that ion.' },
      ionMM: { from: (v) => ionMassRow(v.f)?.[4], why: 'Its molar mass, given in the table as the guide does.' },
      fMM: { from: (v) => ionMassRow(v.f)?.[5], why: 'The salt\'s molar mass, given in the table as the guide does (the trap choices use it).' },
      V: { pool: ['10', '20', '25', '40', '50'], why: 'A small volume in mL, written as the guide writes 25.' },
      c: { num: [0.10, 0.95, 2], why: 'A molarity to two significant figures, as 0.75 M is.' },
    },
    guide: { ionName: 'sodium', ion: 'Na⁺', V: '25', c: '0.75', f: 'Na₂SO₃', ionMM: '22.99', fMM: '126.1' },
    solve: (v) => {
      const [, , , k] = ionMassRow(v.f);
      // The guide rounds the moles to two significant figures first (0.019 mol): its 0.87, 2.4 and 4.8 g all come from that.
      const mol = Number(sf((Number(v.V) / 1000) * Number(v.c), 2));
      const g = (x) => `${sf(x, 2)} g`;
      return four(g(mol * k * Number(v.ionMM)), [g(mol), g(mol * Number(v.fMM)), g(mol * k * Number(v.fMM))],
        `${v.V} mL × ${v.c} M = ${sf(mol, 2)} mol ${v.f}; × ${k} ${v.ion} per formula unit × ${v.ionMM} g·mol⁻¹ = ${g(mol * k * Number(v.ionMM))}.\n${g(mol)} is the moles of ${v.f}; ${g(mol * Number(v.fMM))} is the mass of ${v.f}; ${g(mol * k * Number(v.fMM))} uses the right ratio with the wrong molar mass.`);
    },
  } },
  't5-ion-conc/PQ-6': { clone: {
    frame: 'What is the molar concentration of the {ionName} ion in a {c} M {f} solution?',
    slots: {
      f: { pool: ION_CONC.map((r) => r[0]), why: 'A salt with two or three of the asked ion per formula unit, as CaCl₂ has two Cl⁻.' },
      ionName: { from: (v) => ionConcRow(v.f)?.[1], why: 'The name of that ion.' },
      c: { num: [1.0, 4.9, 1], why: 'A molarity to two significant figures, as 3.0 M is.' },
    },
    guide: { ionName: 'chloride', c: '3.0', f: 'CaCl₂' },
    solve: (v) => {
      const k = ionConcRow(v.f)[2], c = Number(v.c), m = (x) => `${sf(x, 2)} M`;
      return four(m(c * k), [m(c), m(c / k), m(c / (k + 1))], `${v.f} gives ${k} ${v.ionName} ions per formula unit: ${k} × ${v.c} M = ${m(c * k)}.\n${m(c)} forgets the ${k}; ${m(c / k)} divides instead of multiplying; ${m(c / (k + 1))} divides by all ${k + 1} ions.`);
    },
  } },
  't5-ion-conc/PQ-7': { clone: {
    frame: 'What is the concentration of the {ionName} ion if {v1} mL of a {c} M {f} solution combines with {v2} mL of a {c2} M {f2} solution? Assume volumes are additive.',
    slots: {
      f: { pool: ION_CONC.map((r) => r[0]), why: 'A salt with two or three of the ion, as AlBr₃ has three Br⁻: forgetting that count is the guide\'s trap.' },
      ionName: { from: (v) => ionConcRow(v.f)?.[1], why: 'The name of that ion.' },
      f2: { from: (v) => ionConcRow(v.f)?.[3], why: 'A second salt with ONE of the same ion, as NaBr is in the guide.' },
      v1: { num: [10.0, 60.0, 1], why: 'A volume in mL to one decimal place, as 25.0 mL is.' },
      v2: { num: [10.0, 60.0, 1], why: 'A volume in mL to one decimal place, as 40.0 mL is.' },
      c: { num: [0.10, 0.99, 2], why: 'A molarity to two significant figures, as 0.50 M is.' },
      c2: { num: [0.10, 0.99, 2], why: 'A molarity to two significant figures, as 0.35 M is.' },
    },
    guide: { ionName: 'bromide', v1: '25.0', c: '0.50', f: 'AlBr₃', v2: '40.0', c2: '0.35', f2: 'NaBr' },
    solve: (v) => {
      const k = ionConcRow(v.f)[2];
      const [v1, v2, c, c2] = [v.v1, v.v2, v.c, v.c2].map(Number);
      const mol = (v1 / 1000) * c * k + (v2 / 1000) * c2;
      return four(molL(mol / ((v1 + v2) / 1000)), [molL(mol / (v1 + v2)), molL(((v1 / 1000) * c + (v2 / 1000) * c2) / ((v1 + v2) / 1000)), molL(mol / (v1 / 1000))],
        `Moles of ${v.ionName}: ${fx(v1 / 1000, 4)} L × ${v.c} M × ${k} + ${fx(v2 / 1000, 4)} L × ${v.c2} M = ${sf(mol, 3)} mol. Total volume ${fx((v1 + v2) / 1000, 4)} L, so ${molL(mol / ((v1 + v2) / 1000))}.\nForgetting the ${k} per ${v.f}, dividing by mL instead of L, or dividing by only the first volume gives the wrong choices.`);
    },
  } },

  't5-solution-stoich/SQ-5': { clone: null, cloneWhy: 'The question is about one particle drawing; new counts would be a picture the guide never drew, so the guide question is used as it is.' },
  't5-solution-stoich/PQ-11': { clone: {
    frame: 'What volume of {Mu} M K₂C₂O₄ is required to react completely with {Vk} mL of {Mk} M Fe(NO₃)₃?\n2Fe(NO₃)₃ + 3K₂C₂O₄ → Fe₂(C₂O₄)₃ + 6KNO₃',
    slots: {
      Mu: { num: [0.100, 0.300, 3], why: 'A molarity to three significant figures, as 0.200 M is.' },
      Vk: { num: [10.0, 50.0, 1], why: 'A volume in mL to one decimal place, as 30.0 mL is.' },
      Mk: { num: [0.100, 0.200, 3], why: 'A molarity to three significant figures, as 0.100 M is.' },
    },
    guide: { Mu: '0.200', Vk: '30.0', Mk: '0.100' },
    solve: (v) => {
      const mm = Number(v.Vk) * Number(v.Mk), Mu = Number(v.Mu), mL = (x) => `${sf(x, 3)} mL`;
      return four(mL((mm * 3) / 2 / Mu), [mL((mm * 2) / 3 / Mu), mL(mm / Mu), mL((mm * 2) / Mu)],
        `${v.Vk} mL × ${v.Mk} M = ${sf(mm, 3)} mmol Fe(NO₃)₃ × 3/2 = ${sf((mm * 3) / 2, 3)} mmol K₂C₂O₄ ÷ ${v.Mu} M = ${mL((mm * 3) / 2 / Mu)}.\nThe ratio upside down (2/3), no ratio (1:1), or multiplying by 2 give the wrong choices.`);
    },
  } },
  't5-solution-stoich/PQ-12': { clone: {
    frame: 'What volume (in mL) of a {Mu} M {b} solution is needed to neutralize {Vk} mL of a {Mk} M {a} solution?',
    slots: {
      b: { pool: ['Sr(OH)₂', 'Ba(OH)₂', 'Ca(OH)₂'], why: 'A base with two OH⁻, as Sr(OH)₂ is: the 2 is the trap.' },
      a: { pool: ['HNO₃', 'HCl', 'HBr', 'HClO₄'], why: 'A strong acid with one H⁺, as HNO₃ is.' },
      Mu: { num: [0.0400, 0.0999, 4], why: 'A molarity to three significant figures, as 0.0557 M is.' },
      Vk: { num: [20.0, 50.0, 1], why: 'A volume in mL to one decimal place, as 36.4 mL is.' },
      Mk: { num: [0.0500, 0.0999, 4], why: 'A molarity to three significant figures, as 0.0750 M is.' },
    },
    guide: { Mu: '0.0557', b: 'Sr(OH)₂', Vk: '36.4', Mk: '0.0750', a: 'HNO₃' },
    solve: (v) => {
      const mm = Number(v.Vk) * Number(v.Mk), Mu = Number(v.Mu), mL = (x) => `${sf(x, 3)} mL`;
      return four(mL(mm / 2 / Mu), [mL(Number(v.Vk)), mL(mm / Mu), mL((mm * 2) / Mu)],
        `H⁺: ${v.Vk} mL × ${v.Mk} M = ${sf(mm, 3)} mmol. Each ${v.b} gives 2 OH⁻, so ${sf(mm / 2, 3)} mmol ${v.b} ÷ ${v.Mu} M = ${mL(mm / 2 / Mu)}.\nIgnoring the 2 OH⁻ gives ${mL(mm / Mu)}; multiplying by 2 instead of dividing gives ${mL((mm * 2) / Mu)}; ${mL(Number(v.Vk))} assumes equal volumes.`);
    },
  } },
  't5-solution-stoich/PQ-13': { clone: {
    frame: 'What volume of {Mu} M {a} is needed to neutralize {Vk} mL of {Mk} M {b}?\n2{a} + {b} → {salt} + 2H₂O',
    slots: {
      a: { pool: ['HCl', 'HNO₃', 'HBr'], why: 'A strong acid with one H⁺, as HCl is: two are needed per base.' },
      b: { pool: ['Ba(OH)₂', 'Sr(OH)₂', 'Ca(OH)₂'], why: 'A base with two OH⁻, as Ba(OH)₂ is.' },
      salt: { from: (v) => `${v.b.slice(0, 2)}${{ HCl: 'Cl₂', 'HNO₃': '(NO₃)₂', HBr: 'Br₂' }[v.a]}`, why: 'The salt the balanced equation makes from that acid and base.' },
      Mu: { num: [0.100, 0.200, 3], why: 'A molarity to three significant figures, as 0.100 M is.' },
      Vk: { num: [10.0, 50.0, 1], why: 'A volume in mL to one decimal place, as 25.0 mL is.' },
      Mk: { num: [0.100, 0.200, 3], why: 'A molarity to three significant figures, as 0.100 M is.' },
    },
    guide: { Mu: '0.100', a: 'HCl', Vk: '25.0', Mk: '0.100', b: 'Ba(OH)₂', salt: 'BaCl₂' },
    solve: (v) => {
      const mm = Number(v.Vk) * Number(v.Mk), Mu = Number(v.Mu), mL = (x) => `${sf(x, 3)} mL`;
      return four(mL((mm * 2) / Mu), [mL(mm * Mu), mL(mm / 2 / Mu), mL(mm / Mu)],
        `${v.Vk} mL × ${v.Mk} M = ${sf(mm, 3)} mmol ${v.b}; the equation needs 2 ${v.a} each: ${sf(mm * 2, 3)} mmol ÷ ${v.Mu} M = ${mL((mm * 2) / Mu)}.\nHalving, a 1:1 ratio, or multiplying by the molarity instead of dividing give the wrong choices.`);
    },
  } },

  't5-precipitation/SQ-6': { clone: {
    frame: 'Which reaction will result in a precipitate?',
    slots: {
      ppt: { pool: Object.keys(PPT_RXN), choice: true, why: 'The right answer: two soluble salts whose swap makes one insoluble product, as FeCl₂ + Na₂S does.' },
      ab: { pool: Object.keys(AB_RXN), choice: true, why: choiceWhy('strong acid + strong base (choice B)') },
      swap: { pool: Object.keys(SWAP_RXN), choice: true, why: choiceWhy('pair of salts whose swap stays soluble (choice C)') },
      acid: { pool: Object.keys(ACID_SWAP), choice: true, why: choiceWhy('salt + strong acid whose swap stays soluble (choice D)') },
    },
    guide: { ppt: 'FeCl₂(aq) + Na₂S(aq) →', ab: 'H₂SO₄(aq) + NaOH(aq) →', swap: 'KCl(aq) + CaBr₂(aq) →', acid: 'Zn(NO₃)₂(aq) + HI(aq) →' },
    solve: (v) => four(v.ppt, [v.ab, v.swap, v.acid], `${v.ppt} ${PPT_RXN[v.ppt]}.\n${v.ab} ${AB_RXN[v.ab]}; ${v.swap} ${SWAP_RXN[v.swap]}; ${v.acid} ${ACID_SWAP[v.acid]}.`),
  } },
  't5-precipitation/PQ-14': { clone: {
    frame: 'When 1.0 M aqueous solutions of {k}, NaC₂H₃O₂, and {m} are mixed together, what precipitate forms?',
    slots: {
      k: { pool: ['KI', 'KCl', 'KBr', 'K₂SO₄', 'K₂CO₃', 'KOH'], why: 'A potassium salt whose anion makes one insoluble product with the metal, as KI does with Pb²⁺.' },
      m: { pool: ['Pb(NO₃)₂', 'Ba(NO₃)₂', 'Ca(NO₃)₂', 'Mg(NO₃)₂', 'Cu(NO₃)₂'], why: 'A metal nitrate; pairs the solubility rules do not settle cleanly (slightly soluble ones) are skipped.' },
    },
    guide: { k: 'KI', m: 'Pb(NO₃)₂' },
    solve: (v) => {
      const ppt = PQ14_PPT[`${v.k}|${v.m}`];
      if (!ppt) return null;
      const metal = v.m.split('(')[0];
      return four(ppt, ['KC₂H₃O₂', 'NaNO₃', ACETATE[metal]], `${metal} with the anion of ${v.k} forms insoluble ${ppt}. Potassium and sodium compounds, nitrates and acetates are all soluble, so KC₂H₃O₂, NaNO₃ and ${ACETATE[metal]} stay dissolved.`);
    },
  } },
  't5-precipitation/PQ-15': { clone: {
    frame: 'An aqueous solution contains Mg²⁺, {ag}, and {fe} cations. Aqueous solutions of {s}, {oh}, and {cl} are available. In what order should the reagents be added to precipitate each cation one at a time?\nGeneral Solubility Rule\nCl⁻, Br⁻, I⁻: All are soluble except Ag⁺, Pb²⁺, and Hg₂²⁺\nOH⁻: All hydroxides are insoluble except those of Na⁺, K⁺; hydroxides of Ba²⁺ and Ca²⁺ are slightly soluble\nS²⁻: All sulfides are insoluble except those of Na⁺, K⁺, NH₄⁺ and Mg²⁺, Ca²⁺, Sr²⁺, Ba²⁺\nPlease note, you may not be provided with a solubility table on an ACS exam.',
    slots: {
      ag: { pool: ['Ag⁺', 'Pb²⁺'], why: 'The one cation the table says forms an insoluble chloride, as Ag⁺ is.' },
      fe: { pool: ['Fe³⁺', 'Cu²⁺', 'Ni²⁺', 'Zn²⁺'], why: 'A cation whose sulfide and hydroxide are both insoluble by the table, as Fe³⁺ is.' },
      s: { pool: ['K₂S', 'Na₂S'], why: 'A soluble sulfide reagent, as K₂S is.' },
      oh: { pool: ['NaOH', 'KOH'], why: 'A soluble hydroxide reagent, as NaOH is.' },
      cl: { pool: ['HCl', 'NaCl'], why: 'A soluble chloride reagent, as HCl is.' },
    },
    guide: { ag: 'Ag⁺', fe: 'Fe³⁺', s: 'K₂S', oh: 'NaOH', cl: 'HCl' },
    solve: (v) => four(`${v.cl}, then ${v.s}, then ${v.oh}`, [`${v.cl}, then ${v.oh}, then ${v.s}`, `${v.s}, then ${v.cl}, then ${v.oh}`, `${v.oh}, then ${v.s}, then ${v.cl}`],
      `${v.cl} first: only ${v.ag} forms an insoluble chloride. Then ${v.s}: ${v.fe} forms an insoluble sulfide but Mg²⁺ does not. Last ${v.oh} precipitates Mg(OH)₂. Adding ${v.oh} or ${v.s} earlier would bring down more than one cation at once.`),
  } },
  't5-precipitation/PQ-16': { clone: {
    frame: 'Which combination will result in a precipitate forming?',
    slots: {
      ppt: { pool: Object.keys(P16_PPT), choice: true, why: 'The right answer: two solutions that make an insoluble product, as NaOH and FeCl₃ do.' },
      ab: { pool: Object.keys(P16_AB), choice: true, why: choiceWhy('strong base and strong acid (choice A)') },
      none: { pool: Object.keys(P16_NONE), choice: true, why: choiceWhy('pair whose swap stays soluble (choice C)') },
      gas: { pool: Object.keys(P16_GAS), choice: true, why: choiceWhy('pair that gives a gas, not a solid (choice D)') },
    },
    guide: { ppt: 'NaOH(aq) and FeCl₃(aq)', ab: 'NaOH(aq) and HCl(aq)', none: 'NaNO₃(aq) and FeCl₃(aq)', gas: 'Zn(s) and HCl(aq)' },
    solve: (v) => four(v.ppt, [v.ab, v.none, v.gas], `${v.ppt} ${P16_PPT[v.ppt]}.\n${v.ab} ${P16_AB[v.ab]}; ${v.none} ${P16_NONE[v.none]}; ${v.gas} ${P16_GAS[v.gas]}.`),
  } },

  't5-net-ionic/SQ-7': { clone: {
    frame: 'What is the net ionic equation for the reaction between {s}(aq) and {p}(aq)?',
    slots: {
      s: { pool: ['Na₂S', 'K₂S', 'Na₂CO₃', 'K₂CO₃'], why: 'A soluble sodium or potassium salt of a 2− anion, as Na₂S is, so every equation keeps the guide\'s coefficients.' },
      p: { pool: ['Pb(NO₃)₂', 'Cu(NO₃)₂', 'Zn(NO₃)₂', 'Ni(NO₃)₂', 'Ca(NO₃)₂', 'Ba(NO₃)₂'], why: 'A 2+ metal nitrate whose product with that anion is insoluble; calcium and barium sulfides (soluble) are skipped.' },
    },
    guide: { s: 'Na₂S', p: 'Pb(NO₃)₂' },
    solve: (v) => {
      const A = v.s.startsWith('Na') ? 'Na' : 'K', sulfide = v.s.endsWith('S'), Mt = v.p.split('(')[0];
      if (sulfide && (Mt === 'Ca' || Mt === 'Ba')) return null;
      const X = sulfide ? 'S²⁻' : 'CO₃²⁻', solid = `${Mt}${sulfide ? 'S' : 'CO₃'}(s)`;
      return four(`${X}(aq) + ${Mt}²⁺(aq) → ${solid}`, [`${v.s}(aq) + ${v.p}(aq) → 2${A}NO₃(aq) + ${solid}`, `${X}(aq) + ${Mt}²⁺(aq) + 2NO₃⁻(aq) → 2NO₃⁻(aq) + ${solid}`, `2${A}⁺(aq) + ${X}(aq) + ${Mt}²⁺(aq) + 2NO₃⁻(aq) → 2${A}⁺(aq) + 2NO₃⁻(aq) + ${solid}`],
        `${solid.replace('(s)', '')} is insoluble; ${A}NO₃ is soluble. Write the soluble compounds as ions and cancel the spectators (${A}⁺ and NO₃⁻): ${X} + ${Mt}²⁺ → ${solid}.\nThe molecular equation and the complete ionic equation still hold the spectators; cancelling only NO₃⁻ is not finished.`);
    },
  } },
  't5-net-ionic/PQ-17': { clone: {
    frame: 'What is/are the spectator ion(s) in this reaction?\n{acid}(aq) + {base}(aq) → {salt}(aq) + H₂O(l)',
    slots: {
      acid: { pool: ['HC₂H₃O₂', 'HF', 'HNO₂', 'HCN', 'HClO'], why: 'A weak acid, as acetic acid is: it is written as molecules, so its anion is not a spectator.' },
      base: { pool: ['NaOH', 'KOH', 'LiOH'], why: 'A strong base with a group 1 cation, as NaOH is: the cation is the only spectator.' },
      salt: { from: (v) => `${v.base.slice(0, -2)}${v.acid.slice(1)}`, why: 'The salt that acid and base make.' },
    },
    guide: { acid: 'HC₂H₃O₂', base: 'NaOH', salt: 'NaC₂H₃O₂' },
    solve: (v) => {
      const cat = `${v.base.slice(0, -2)}⁺`, an = `${v.acid.slice(1)}⁻`;
      return four(`${cat} only`, [`${an} only`, 'H⁺ and OH⁻', `${cat} and ${an}`], `${v.acid} is a weak acid, so it is written as molecules; ${an} appears as an ion only among the products. Only ${cat} is unchanged on both sides.`);
    },
  } },
  't5-net-ionic/PQ-18': { clone: {
    frame: 'Which molecular equation would give this net ionic equation?\nH⁺(aq) + OH⁻(aq) → H₂O(l)',
    slots: {
      right: { pool: P18_RIGHT, choice: true, why: 'The right answer: a strong acid with a soluble strong base, as HClO₄ with Ba(OH)₂ is.' },
      wb: { pool: P18_WEAK_BASE, choice: true, why: choiceWhy('strong acid with the weak base NH₃ (choice A)') },
      wa: { pool: P18_WEAK_ACID, choice: true, why: choiceWhy('weak acid with a strong base (choice B)') },
      solid: { pool: P18_SOLID, choice: true, why: choiceWhy('strong acid with an insoluble hydroxide (choice C)') },
    },
    guide: { right: '2HClO₄(aq) + Ba(OH)₂(aq) → 2H₂O(l) + Ba(ClO₄)₂(aq)', wb: 'H₂SO₄(aq) + 2NH₃(aq) → (NH₄)₂SO₄(aq)', wa: 'HCN(aq) + KOH(aq) → H₂O(l) + KCN(aq)', solid: '3HBr(aq) + Fe(OH)₃(s) → 3H₂O(l) + FeBr₃(aq)' },
    solve: (v) => four(v.right, [v.wb, v.wa, v.solid], `${v.right}: a strong acid and a soluble strong base, so everything else is a spectator, leaving H⁺ + OH⁻ → H₂O.\nNH₃ is a weak base and the weak acid stays as molecules; a solid hydroxide stays as a solid. Those net ionic equations keep them.`),
  } },
  't5-net-ionic/PQ-19': { clone: {
    frame: 'What is the balanced net ionic equation for the reaction of {s}(aq) and H₂(g)?',
    slots: { s: { pool: ['CuCl₂', 'CuBr₂', 'PdCl₂'], why: 'A soluble 2+ metal halide that H₂ reduces to the metal, as CuCl₂ is.' } },
    guide: { s: 'CuCl₂' },
    solve: (v) => {
      const Mt = v.s.slice(0, 2), X = v.s.slice(2, 4);
      return four(`${Mt}²⁺(aq) + H₂(g) → ${Mt}(s) + 2H⁺(aq)`, [`${v.s}(aq) + H₂(g) → ${Mt}(s) + 2H${X}(aq)`, `${Mt}²⁺(aq) + ${X}₂(aq) + H₂(g) → ${Mt}(s) + 2H⁺(aq) + 2${X}⁻(aq)`, `${Mt}²⁺(aq) + 2${X}⁻(aq) + H₂(g) → ${Mt}(s) + 2H⁺(aq) + 2${X}⁻(aq)`],
        `${v.s} and H${X} are strong electrolytes, so ${X}⁻ is a spectator. Removing it: ${Mt}²⁺ + H₂ → ${Mt} + 2H⁺ (balanced in atoms and charge).`);
    },
  } },

  't5-weak-acids/SQ-8': { clone: null, cloneWhy: 'The choices describe H and F atoms; HF is the only weak acid whose anion is one atom, so no other acid keeps the guide\'s four descriptions.' },
  't5-weak-acids/PQ-20': { clone: {
    frame: 'What is a weak acid in water?',
    slots: {
      weak: { pool: ['HF', 'HNO₂', 'HCN', 'HC₂H₃O₂', 'HClO', 'HCOOH', 'HClO₂'], choice: true, why: 'The right answer: an acid not on the strong-acid list, as HF is.' },
      strong3: { pool: ['HBr,HCl,HI', 'HCl,HNO₃,HI', 'HBr,HClO₄,HCl', 'HI,HNO₃,HClO₄', 'HCl,HBr,HNO₃'], choice: true, why: 'Three strong acids, as HBr, HCl and HI are in the guide.' },
    },
    guide: { weak: 'HF', strong3: 'HBr,HCl,HI' },
    solve: (v) => four(v.weak, v.strong3.split(','), `${v.strong3.split(',').join(', ')} are strong acids. ${v.weak} is not on the strong-acid list (HCl, HBr, HI, HNO₃, H₂SO₄, HClO₄, HClO₃): it is weak.`),
  } },
  't5-weak-acids/PQ-21': { clone: {
    frame: 'What particles would be present in {b}(aq)?',
    slots: { b: { pool: ['NH₃', 'CH₃NH₂'], why: 'A weak base that takes H⁺ from water, as NH₃ does.' } },
    guide: { b: 'NH₃' },
    solve: (v) => {
      const [acid, base] = v.b === 'NH₃' ? ['NH₄⁺', 'NH₂⁻'] : ['CH₃NH₃⁺', 'CH₃NH⁻'];
      return four(`water molecules and ${v.b} molecules and a small number of ${acid} ions and OH⁻ ions`, [`water molecules, ${acid} ions and OH⁻ ions`, `water molecules, H₃O⁺ ions and ${base} ions`, `water molecules and ${v.b} molecules`],
        `${v.b} is a weak base: a small fraction reacts with water to give ${acid} and OH⁻, and most stays as ${v.b} molecules.`);
    },
  } },

  't5-ox-number/SQ-9': { clone: {
    frame: 'What is the oxidation number of {el} in {sp}?',
    slots: {
      sp: { pool: OX_ION.map((r) => r[0]), why: 'An oxyanion with a 2− charge, as MoO₄²⁻ is: O is −2 and the sum must equal the charge.' },
      el: { from: (v) => OX_ION.find((r) => r[0] === v.sp)?.[1], why: 'The element symbol, as the guide writes Mo.' },
    },
    guide: { el: 'Mo', sp: 'MoO₄²⁻' },
    solve: (v) => {
      const [, e, x, n, m] = OX_ION.find((r) => r[0] === v.sp);
      return four(fmtOx(x), [x - 4, x - 2, x + 2].map(fmtOx), `O is −2. ${n > 1 ? `${n}x` : 'x'} + ${m}(−2) = −2, so ${e} is ${fmtOx(x)}. ${fmtOx(x + 2)} forgets the 2− charge.`);
    },
  } },
  't5-ox-number/PQ-22': { clone: {
    frame: 'What is the oxidation number of {el} in {sp}?',
    slots: {
      sp: { pool: OX_HALO.map((r) => r[0]), why: 'A sodium or potassium salt of a halogen oxyanion, as NaClO₂ is: +1 for the metal, −2 per O.' },
      el: { from: (v) => OX_HALO.find((r) => r[0] === v.sp)?.[1], why: 'The halogen\'s name, as the guide writes chlorine.' },
    },
    guide: { el: 'chlorine', sp: 'NaClO₂' },
    solve: (v) => {
      const [, e, x, m] = OX_HALO.find((r) => r[0] === v.sp);
      return four(fmtOx(x), [x - 4, x - 2, x + 2].map(fmtOx), `The metal is +1 and each O is −2: +1 + x + ${m}(−2) = 0, so ${e} is ${fmtOx(x)}.`);
    },
  } },
  't5-ox-number/PQ-23': { clone: {
    frame: 'What is the oxidation number of {el} in {sp}?',
    slots: {
      sp: { pool: OX_DI.map((r) => r[0]), why: 'A salt with TWO atoms of the element, as Na₂Cr₂O₇ is: the trap is giving the total for both atoms.' },
      el: { from: (v) => OX_DI.find((r) => r[0] === v.sp)?.[1], why: 'The element\'s name, as the guide writes chromium.' },
    },
    guide: { el: 'chromium', sp: 'Na₂Cr₂O₇' },
    solve: (v) => {
      const [, e, x, m] = OX_DI.find((r) => r[0] === v.sp);
      return four(fmtOx(x), [fmtOx(2 * x), fmtOx(x / 2), '−2'], `2(+1) + 2x + ${m}(−2) = 0, so 2x = ${fmtOx(2 * x)} and each ${e} atom is ${fmtOx(x)}. ${fmtOx(2 * x)} is the total for both atoms.`);
    },
  } },
  't5-ox-number/PQ-24': { clone: {
    frame: 'In which compound does {el} have the lowest oxidation state?',
    slots: { el: { pool: Object.keys(OX_LOW), why: 'An element with four oxides at four different oxidation states, as vanadium has; "lowest" is kept.' } },
    guide: { el: 'vanadium' },
    solve: (v) => {
      const rows = OX_LOW[v.el], low = rows.reduce((a, b) => (b[1] < a[1] ? b : a));
      return four(low[0], rows.filter((r) => r !== low).map((r) => r[0]), `O is −2. ${rows.map(([f, n]) => `${f}: ${fmtOx(n)}`).join('; ')}. The lowest is ${low[0]}.`);
    },
  } },

  't5-redox/SQ-10': { clone: {
    frame: 'Which combination is correct for the reaction represented by this equation?\n{A}(s) + {B}²⁺(aq) → {B}(s) + {A}²⁺(aq)',
    slots: {
      A: { pool: METALS2, why: 'A metal that becomes a 2+ ion, as Cu does.' },
      B: { pool: METALS2, why: 'A different 2+ metal ion that becomes the metal, as Zn²⁺ does; the same metal twice is skipped.' },
    },
    guide: { A: 'Cu', B: 'Zn' },
    solve: (v) => {
      if (v.A === v.B) return null;
      const pair = (a, b) => `oxidized: ${a}; reduced: ${b}`;
      return four(pair(v.A, `${v.B}²⁺`), [pair(`${v.A}²⁺`, v.B), pair(v.B, `${v.A}²⁺`), pair(`${v.B}²⁺`, v.A)], `${v.A} goes from 0 to +2: oxidized. ${v.B}²⁺ goes from +2 to 0: reduced.\nOnly reactants are oxidized or reduced; the products are what they become.`);
    },
  } },
  't5-redox/PQ-25': { clone: {
    frame: 'Which is an example of an oxidation-reduction reaction?',
    slots: {
      red: { pool: Object.keys(P25_RED), choice: true, why: 'The right answer: a reaction where oxidation numbers change, as the lead-acid reaction is.' },
      ab: { pool: P25_AB, choice: true, why: choiceWhy('acid-base reaction (choice A)') },
      dec: { pool: P25_DEC, choice: true, why: choiceWhy('decomposition with no oxidation-number change (choice B)') },
      ppt: { pool: P25_PPT, choice: true, why: choiceWhy('precipitation reaction (choice C)') },
    },
    guide: { red: 'Pb(s) + PbO₂(s) + 2H₂SO₄(aq) → 2PbSO₄(s) + 2H₂O(l)', ab: 'HCl(aq) + RbOH(aq) → H₂O(l) + RbCl(aq)', dec: '(NH₄)₂CO₃(s) → 2NH₃(g) + CO₂(g) + H₂O(g)', ppt: 'Pb(NO₃)₂(aq) + Na₂SO₄(aq) → PbSO₄(s) + 2NaNO₃(aq)' },
    solve: (v) => four(v.red, [v.ab, v.dec, v.ppt], `In ${v.red}, ${P25_RED[v.red]}. The acid-base reaction, the decomposition and the precipitation change no oxidation numbers.`),
  } },
  't5-redox/PQ-26': { clone: {
    frame: 'In which reaction is carbon reduced?',
    slots: {
      red: { pool: Object.keys(C_RED), choice: true, why: 'The right answer: carbon gains hydrogen or loses oxygen, as in C₂H₂ + H₂ → C₂H₄; "reduced" is kept.' },
      ox1: { pool: C_OX, choice: true, why: choiceWhy('reaction that oxidizes carbon (choice A)') },
      ox2: { pool: C_OX, choice: true, why: choiceWhy('second reaction that oxidizes carbon (choice C); the same one twice is skipped') },
      none: { pool: C_NONE, choice: true, why: choiceWhy('reaction that leaves carbon at +4 (choice B)') },
    },
    guide: { red: 'C₂H₂(g) + H₂(g) → C₂H₄(g)', ox1: 'CO(g) + O₂(g) → CO₂(g)', ox2: 'CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(l)', none: 'CO₂(g) + H₂O(l) → H₂CO₃(aq)' },
    solve: (v) => (v.ox1 === v.ox2 ? null : four(v.red, [v.ox1, v.none, v.ox2], `In ${v.red}, ${C_RED[v.red]}: its oxidation number falls, so it is reduced. Burning in O₂ oxidizes carbon; ${v.none} leaves it at +4.`)),
  } },
  't5-redox/PQ-27': { clone: {
    frame: 'Which is an example of an oxidation-reduction reaction?',
    slots: {
      red: { pool: Object.keys(P27_RED), choice: true, why: 'The right answer: a one-reactant reaction that is still redox, as 2H₂O₂ → O₂ + 2H₂O is.' },
      dec: { pool: P27_DEC, choice: true, why: choiceWhy('decomposition with no oxidation-number change (choice A)') },
      gas: { pool: P27_GAS, choice: true, why: choiceWhy('acid-carbonate reaction that makes a gas (choice C)') },
      cr: { pool: P27_CR, choice: true, why: choiceWhy('chromate precipitation where Cr stays +6 (choice D)') },
    },
    guide: { red: '2H₂O₂(aq) → O₂(g) + 2H₂O(l)', dec: 'CaCO₃(s) → CaO(s) + CO₂(g)', gas: 'NaHCO₃(s) + HCl(aq) → NaCl(aq) + CO₂(g) + H₂O(l)', cr: '2Pb²⁺(aq) + Cr₂O₇²⁻(aq) + H₂O(l) → 2PbCrO₄(s) + 2H⁺(aq)' },
    solve: (v) => four(v.red, [v.dec, v.gas, v.cr], `In ${v.red}, ${P27_RED[v.red]}. The others change no oxidation numbers (Cr stays +6 in the chromate reaction).`),
  } },

  't5-agents/SQ-11': { clone: {
    frame: 'For this reaction, what are the oxidizing and reducing agents?\n{eq}',
    slots: { eq: { pool: AGENTS.map((r) => r[0]), why: 'A redox reaction with one reactant reduced and one oxidized, and two products, as the AuCl₃ + H₂ reaction has.' } },
    guide: { eq: '2AuCl₃(aq) + 3H₂(g) → 2Au(s) + 6HCl(aq)' },
    solve: (v, h) => { const g = styleAgents.gen(h, { k: agentRow(v.eq), mode: 'both' }); return four(g.right, g.wrong, g.explanation); },
  } },
  't5-agents/PQ-28': { clone: {
    frame: 'What are the oxidizing agent and the reducing agent in this reaction?\n{eq}',
    slots: { eq: { pool: AGENTS.map((r) => r[0]), why: 'A redox reaction with one reactant reduced and one oxidized, as the Cu(NO₃)₂ + V(NO₃)₂ reaction has.' } },
    guide: { eq: 'Cu(NO₃)₂(aq) + 2V(NO₃)₂(aq) → Cu(s) + 2V(NO₃)₃(aq)' },
    solve: (v) => {
      const [, oa, ra, rc, oc, prods] = AGENTS[agentRow(v.eq)];
      const pr = (a, b) => `oxidizing agent: ${a}; reducing agent: ${b}`;
      return four(pr(oa, ra), [pr(ra, oa), pr(prods[0], ra), pr(ra, prods[0])], `${rc}, so ${oa} is the oxidizing agent. ${oc}, so ${ra} is the reducing agent.\nProducts are never the agents.`);
    },
  } },
  't5-agents/PQ-29': { clone: {
    frame: 'What is the oxidizing agent in this reaction?\n{eq}',
    slots: { eq: { pool: AGENTS.map((r) => r[0]), why: 'A redox reaction with one reactant reduced, as Pt²⁺ is in the guide.' } },
    guide: { eq: 'Pt²⁺(aq) + CH₃CH₂OH(aq) → CH₃CHO(aq) + Pt(s) + 2H⁺(aq)' },
    solve: (v, h) => { const g = styleAgents.gen(h, { k: agentRow(v.eq), mode: 'oxidizing' }); return four(g.right, g.wrong, g.explanation); },
  } },
  't5-agents/PQ-30': { clone: null, cloneWhy: 'The four statements are written about this one reaction (choice A names O₂, its product); another reaction would need statements the guide never wrote.' },
};
for (const t of TOPICS_T5) for (const it of t.items) Object.assign(it, CLONES_T5[`${t.id}/${it.ref}`] ?? {});
