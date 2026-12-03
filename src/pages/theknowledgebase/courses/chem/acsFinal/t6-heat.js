// ACS guide, Chapter 6 Heat and Enthalpy, pages 69-80: SQ-1..SQ-9, PQ-1..PQ-30.
// Key (p. 80): SQ 1C 2C 3B 4D 5A 6B 7B 8B 9A. PQ 1B 2C 3A 4B 5C 6B 7A 8D 9B 10D 11A 12C 13C 14A 15B 16B 17C
// 18C 19D 20C 21C 22C 23B 24C 25A 26C 27C 28C 29C 30A.
// Hess's-law sets are generated from one table of standard enthalpies of formation, so every set of given
// equations is internally consistent (no invented ΔH values).

import { acsMolar, parseFormula, sub, sf, fx, pickN, shuffled, cap } from './common.js';

const M = (f) => acsMolar(f);
const kJ = (v, d = 1) => `${fx(v, d).replace('-', '−')} kJ·mol⁻¹`;
const sgn = (v, d = 0) => `${v > 0 ? '' : ''}${fx(v, d).replace('-', '−')}`;

// ------------------------------------------------------------------------------------------------
// First law

const styleFirstLaw = {
  id: 'first-law', title: 'First law: ΔE = q + w and the sign conventions',
  ladder: [
    'You need the first law, ΔE = q + w, and the signs from the SYSTEM\'s point of view.',
    'Heat absorbed by the system: q positive. Heat released: q negative.',
    'Work done ON the system (compressed): w positive. Work done BY the system (it expands or pushes): w negative.',
    'Put the signs in first, then add. Solve for whichever of ΔE, q or w is missing.',
  ],
  gen(h, p) {
    const ask = p?.ask ?? h.pick(['dE', 'dE', 'w', 'q']);
    const q = p ? p.q : h.pick([1, -1]) * h.pick([100, 375, 345, 250, 150, 520, 85, 60]);
    const w = p ? p.w : h.pick([1, -1]) * h.pick([25, 42, 125, 75, 30, 210, 18]);
    const dE = q + w;
    const qWords = q > 0 ? `absorbs ${Math.abs(q)} kJ of heat from its surroundings` : `releases ${Math.abs(q)} kJ of heat to its surroundings`;
    const wWords = w > 0 ? `has ${Math.abs(w)} kJ of work done on it` : `does ${Math.abs(w)} kJ of work on its surroundings`;
    const f = (v) => `${v < 0 ? '−' : ''}${Math.abs(v)} kJ`;
    if (ask === 'dE') {
      return {
        stem: `What is the energy change for a system that ${qWords} and ${wWords}?`,
        right: f(dE), wrong: [f(-q + w), f(-q - w), f(q - w), f(Math.abs(q) + Math.abs(w))].filter((x) => x !== f(dE)),
        explanation: `q = ${f(q)} (${q > 0 ? 'heat absorbed' : 'heat released'}); w = ${f(w)} (${w > 0 ? 'work done on the system' : 'work done by the system'}).\nΔE = q + w = ${f(q)} + (${f(w)}) = ${f(dE)}.\n\nEach wrong choice flips the sign of q, of w, or of both.`,
      };
    }
    if (ask === 'w') {
      return {
        stem: `If a system's internal energy ${dE >= 0 ? 'increases' : 'decreases'} by ${Math.abs(dE)} kJ after the ${q > 0 ? 'addition' : 'loss'} of ${Math.abs(q)} kJ of energy as heat, what was the value of the work in the process?`,
        right: f(w), wrong: [f(-w), f(dE + q), f(-(dE + q)), f(q)].filter((x) => x !== f(w)),
        explanation: `ΔE = q + w, so w = ΔE − q = ${f(dE)} − (${f(q)}) = ${f(w)}. ${w < 0 ? 'Negative: the system did work on the surroundings.' : 'Positive: work was done on the system.'}`,
      };
    }
    return {
      stem: `A system ${w > 0 ? `has ${Math.abs(w)} kJ of work done on it` : `does ${Math.abs(w)} kJ of work`} and its internal energy ${dE >= 0 ? 'increases' : 'decreases'} by ${Math.abs(dE)} kJ. What is q for the process?`,
      right: f(q), wrong: [f(-q), f(dE + w), f(-(dE + w)), f(w)].filter((x) => x !== f(q)),
      explanation: `q = ΔE − w = ${f(dE)} − (${f(w)}) = ${f(q)}.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// Specific heat and calorimetry

const CS = [['silver', 0.235], ['iron', 0.450], ['aluminum', 0.897], ['copper', 0.385], ['lead', 0.129], ['gold', 0.129], ['zinc', 0.388], ['tin', 0.227], ['nickel', 0.444], ['titanium', 0.523], ['carbon (graphite)', 0.709], ['gallium', 0.372]];
const styleSpecificConcept = {
  id: 'specific-heat-concept', title: 'Specific heat without numbers: who heats faster, who absorbs more',
  ladder: [
    'You need q = mcΔT and what specific heat means (energy to raise 1 g by 1 °C).',
    'Same mass and same heat added: the LOWER specific heat gives the BIGGER temperature change.',
    'Same mass and same temperature change: the HIGHER specific heat absorbs MORE energy.',
    'Two things in contact end at the SAME final temperature; in an insulated container the heat one gains equals the heat the other loses.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['same-heat', 'same-final', 'exchange', 'exchange']);
    const [[a, ca], [b, cb]] = pickN(h, CS, 2);
    if (Math.abs(ca - cb) < 0.05 && mode !== 'exchange') return null;
    if (mode === 'same-heat') {
      const hi = ca < cb ? 'X' : 'Z';
      return {
        stem: `Two metal samples, X and Z, of the same mass and initially at 25.0 °C, are heated so that each metal receives the same amount of thermal energy. Which metal will have the highest final temperature?\nSpecific heat / J·g⁻¹·K⁻¹: X ${ca} · Z ${cb}`,
        right: hi, wrong: [hi === 'X' ? 'Z' : 'X', 'Both will have the same final temperature.', 'It cannot be determined.'],
        explanation: `ΔT = q ÷ (mc). Same q and same m, so the metal with the SMALLER specific heat (${Math.min(ca, cb)}) changes temperature more and ends hotter: ${hi}.`,
      };
    }
    if (mode === 'same-final') {
      const less = ca < cb ? a : b, more = ca < cb ? b : a;
      return {
        stem: `One-gram samples of ${a} and ${b}, originally at room temperature, reach equilibrium after being placed in 200 mL of boiling water. Which statement is correct?\nSpecific heat / J·g⁻¹·K⁻¹: ${a} ${ca} · ${b} ${cb}`,
        right: `${cap(less)} would absorb less energy than ${more} and attain the same final temperature as ${more}.`,
        wrong: [`${cap(less)} would absorb the same amount of energy as ${more} and attain the same final temperature as ${more}.`, `${cap(less)} would absorb the same amount of energy as ${more} and attain a higher final temperature than ${more}.`, `${cap(less)} would absorb more energy than ${more} and attain the same final temperature as ${more}.`],
        explanation: `Both end at the water's temperature (same ΔT, same mass). q = mcΔT, so the one with the lower specific heat (${less}, ${Math.min(ca, cb)}) absorbs less energy.`,
      };
    }
    const [metal, cold] = h.pick([['aluminum', true], ['copper', false], ['iron', true], ['lead', false]]);
    const tw = h.pick([21, 25, 22]);
    const right = cold ? `The block of ${metal} gained the energy that the water lost.` : `The block of ${metal} lost the energy that the water gained.`;
    return {
      stem: `When a ${cold ? 'cold' : 'hot'} block of ${metal} at ${cold ? 0 : 95} °C is placed in room temperature water at ${tw} °C in an insulated cup, the water and the ${metal} end up at a final temperature of ${cold ? tw - 2 : tw + 3} °C. Assuming there was no heat loss to the surroundings, which statement best describes the energy exchanged in this process?`,
      right, wrong: [cold ? `The block of ${metal} lost the energy that the water gained.` : `The block of ${metal} gained the energy that the water lost.`, `The block of ${metal} ${cold ? 'gained less' : 'lost less'} energy compared to the energy ${cold ? 'lost' : 'gained'} by the water.`, `The block of ${metal} ${cold ? 'gained more' : 'lost more'} energy compared to the energy ${cold ? 'lost' : 'gained'} by the water.`],
      explanation: `Heat flows from hot to cold, and in an insulated cup the energy is conserved: q(${metal}) = −q(water). The ${cold ? 'cold block gains exactly what the water loses' : 'hot block loses exactly what the water gains'}, even though their temperature changes differ.`,
    };
  },
};

const styleCalorimetry = {
  id: 'calorimetry', title: 'Calorimetry: a hot metal in water (find c, mass, or temperature)',
  ladder: [
    'You need q = mcΔT for each object and the first law for an insulated container: q(metal) + q(water) = 0.',
    'Write ΔT as (final − initial) for each one: the metal\'s is negative, the water\'s positive.',
    'Set m_metal·c_metal·ΔT_metal = −m_water·c_water·ΔT_water.',
    'Rearrange for the unknown (c, m or a temperature) before putting numbers in.',
    'Check: the final temperature lies between the two starting temperatures, and a metal\'s specific heat is well below water\'s 4.184.',
  ],
  gen(h, p) {
    const ask = p?.ask ?? h.pick(['c', 'c', 'm', 'Tf']);
    const [metal, c] = p ? ['silver', 0.235] : h.pick(CS);
    const mM = p ? p.mM : h.pick([10.0, 25.0, 45.0, 50.0, 75.0, 100.0, 125.0]);
    const mW = p ? p.mW : h.pick([20.0, 50.0, 100.0, 150.0, 250.0]);
    const TiM = p ? p.TiM : h.pick([100.0, 95.0, 85.0, 75.0, 120.0]);
    const TiW = p ? p.TiW : h.pick([20.0, 22.0, 23.0, 25.0]);
    const cw = 4.184;
    const TfExact = (mM * c * TiM + mW * cw * TiW) / (mM * c + mW * cw);
    const Tf = p ? p.Tf : Math.round(TfExact * 10) / 10;
    if (Tf - TiW < 1.0) return null;
    const cCalc = (mW * cw * (Tf - TiW)) / (mM * (TiM - Tf));
    const tbl = `Specific heat / J·g⁻¹·°C⁻¹: water ${cw}${ask === 'c' ? '' : ` · ${metal} ${c}`}`;
    if (ask === 'c') {
      const f = (v) => `${sf(v, 2)} J·g⁻¹·°C⁻¹`;
      return {
        stem: `A ${fx(mM, 1)} g sample of ${p ? 'silver' : 'a metal'} is heated to ${fx(TiM, 1)} °C and then added to ${fx(mW, 1)} g of water at ${fx(TiW, 1)} °C in an insulated calorimeter. At thermal equilibrium, the temperature of the system is ${fx(Tf, 1)} °C. What is the specific heat of the ${p ? 'silver' : 'metal'}?\n${tbl}`,
        right: f(cCalc), wrong: [f((mW * cw * (Tf - TiW)) / (mM * TiM)), f((mM * (TiM - Tf)) / (mW * cw * (Tf - TiW)) * cw * cw), f(cCalc * 20), f((mW * cw * (TiM - Tf)) / (mM * (Tf - TiW)))],
        explanation: `Heat gained by water = ${fx(mW, 1)} × 4.184 × (${fx(Tf, 1)} − ${fx(TiW, 1)}) = ${sf(mW * cw * (Tf - TiW), 3)} J. The metal lost the same: c = ${sf(mW * cw * (Tf - TiW), 3)} ÷ [${fx(mM, 1)} × (${fx(TiM, 1)} − ${fx(Tf, 1)})] = ${f(cCalc)}.`,
      };
    }
    if (ask === 'm') {
      const mCalc = (mW * cw * (Tf - TiW)) / (c * (TiM - Tf));
      const f = (v) => `${sf(v, 3)} g`;
      return {
        stem: `A piece of ${metal} is heated to ${fx(TiM, 1)} °C and then placed in an insulated vessel containing ${fx(mW, 1)} g of water at ${fx(TiW, 1)} °C. When the system comes to equilibrium the temperature is ${fx(Tf, 1)} °C. What is the mass (in g) of the ${metal}? Assume no heat is lost to the surroundings.\n${tbl}`,
        right: f(mCalc), wrong: [f((mW * c * (Tf - TiW)) / (cw * (TiM - Tf))), f((mW * cw * (Tf - TiW)) / (c * TiM)), f(mCalc / 10), f((mW * cw * (TiM - Tf)) / (c * (Tf - TiW)))],
        explanation: `q(water) = ${fx(mW, 1)} × 4.184 × ${fx(Tf - TiW, 1)} = ${sf(mW * cw * (Tf - TiW), 4)} J. m(${metal}) = ${sf(mW * cw * (Tf - TiW), 4)} ÷ (${c} × ${fx(TiM - Tf, 1)}) = ${f(mCalc)}.`,
      };
    }
    const f = (v) => `${fx(v, 1)} °C`;
    return {
      stem: `${fx(mM, 1)} g of ${metal} at ${fx(TiM, 1)} °C is dropped into ${fx(mW, 1)} g of water at ${fx(TiW, 1)} °C in an insulated cup. What is the final temperature?\n${tbl}`,
      right: f(TfExact), wrong: [f((TiM + TiW) / 2), f((mM * TiM + mW * TiW) / (mM + mW)), f(TiW + (TfExact - TiW) * 4), f(TiM - (TfExact - TiW))].filter((x) => x !== f(TfExact)),
      explanation: `m_m c_m (T − ${fx(TiM, 1)}) + m_w c_w (T − ${fx(TiW, 1)}) = 0 → T = (${fx(mM, 1)}×${c}×${fx(TiM, 1)} + ${fx(mW, 1)}×4.184×${fx(TiW, 1)}) ÷ (${fx(mM, 1)}×${c} + ${fx(mW, 1)}×4.184) = ${f(TfExact)}. Water's large specific heat keeps the final temperature close to the water's start.`,
    };
  },
};

const styleHeatScale = {
  id: 'heat-scale', title: 'q = mcΔT: heat, mass, temperature change or volume',
  ladder: [
    'You need q = mcΔT (and density, d = m/V, if a volume is involved).',
    'ΔT = final − initial temperature.',
    'Rearrange for the unknown: m = q ÷ (cΔT), ΔT = q ÷ (mc), c = q ÷ (mΔT).',
    'For a coffee-cup reaction, doubling both solutions doubles the heat AND the mass to be warmed, so ΔT stays the same.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['volume', 'q', 'concept']);
    if (mode === 'concept') {
      const k = h.pick([2, 3, 0.5]);
      const fix = 'both';
      const word = k === 2 ? 'double' : k === 3 ? 'triple' : 'half';
      const right = fix === 'both' ? 'ΔT₂ = ΔT₁' : `ΔT₂ = ${k === 0.5 ? '0.5' : ''}ΔT₁`.replace('ΔT₂ = ΔT₁', 'ΔT₂ = ΔT₁');
      return {
        stem: `A student mixes 100 mL of 0.50 M NaOH with 100 mL of 0.50 M HCl in a Styrofoam cup and observes a temperature increase of ΔT₁. When she repeats the experiment using ${k * 100} mL of each solution, she observes a temperature change of ΔT₂. If no heat is lost to the surroundings or absorbed by the cup, what is the relationship between ΔT₁ and ΔT₂?`,
        right, wrong: [`ΔT₂ = ${k * k}ΔT₁`, `ΔT₂ = ${k}ΔT₁`, `ΔT₂ = ${1 / k}ΔT₁`].map((x) => x.replace('= 1ΔT₁', '= ΔT₁')).filter((x) => x !== right),
        explanation: `With ${word} the volumes, ${word === 'half' ? 'half' : `${k} times`} as many moles react, releasing ${k}× the heat, but there is also ${k}× the mass of solution to warm. ΔT = q ÷ (mc) is unchanged: ΔT₂ = ΔT₁.`,
      };
    }
    const [metal, c, d] = p ? ['gallium', 0.372, 5.904] : h.pick([['gallium', 0.372, 5.904], ['aluminum', 0.897, 2.70], ['copper', 0.385, 8.96], ['iron', 0.450, 7.87], ['lead', 0.129, 11.3], ['silver', 0.235, 10.5]]);
    const q = p ? 68.00 : h.pick([68.00, 125.0, 250.0, 42.50, 500.0]);
    const T1 = p ? 25.0 : 25.0, T2 = p ? 38.0 : h.pick([38.0, 45.0, 31.5, 60.0, 52.0]);
    const m = q / (c * (T2 - T1));
    if (mode === 'volume') {
      const V = m / d;
      const f = (v) => `${sf(v, 3)} cm³`;
      return {
        stem: `When ${fx(q, 2)} J of energy are added to a sample of ${metal} that is initially at ${fx(T1, 1)} °C, the temperature rises to ${fx(T2, 1)} °C. What is the volume of the sample?\nData for ${metal}: specific heat ${c} J·g⁻¹·°C⁻¹ · density ${d} g·cm⁻³`,
        right: f(V), wrong: [f(m), f(m * d), f(q / (c * T2) / d), f(V * 13)],
        explanation: `m = q ÷ (cΔT) = ${fx(q, 2)} ÷ (${c} × ${fx(T2 - T1, 1)}) = ${sf(m, 3)} g. V = m ÷ d = ${sf(m, 3)} ÷ ${d} = ${f(V)}.`,
      };
    }
    const mm = h.pick([25.0, 50.0, 100.0, 200.0]);
    const qq = mm * c * (T2 - T1);
    const f = (v) => `${sf(v, 3)} J`;
    return {
      stem: `How much heat is needed to warm ${fx(mm, 1)} g of ${metal} from ${fx(T1, 1)} °C to ${fx(T2, 1)} °C? (Specific heat of ${metal} = ${c} J·g⁻¹·°C⁻¹)`,
      right: f(qq), wrong: [f(mm * c * T2), f(qq / mm), f(mm * 4.184 * (T2 - T1)), f(qq * 10)],
      explanation: `q = mcΔT = ${fx(mm, 1)} × ${c} × (${fx(T2, 1)} − ${fx(T1, 1)}) = ${f(qq)}.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// Thermochemical stoichiometry and bomb calorimetry

// [equation, ΔH kJ per equation as written, species with coefficients]
const TC = [
  ['C(s) + 2Cl₂(g) → CCl₄(l)', -135.4, [['C', 1], ['Cl2', 2], ['CCl4', 1]]],
  ['2Fe(s) + 3CO(g) → Fe₂O₃(s) + 3CO₂(g)', 26.8, [['Fe', 2], ['CO', 3], ['Fe2O3', 1]]],
  ['2CH₂O₂ + O₂ → 2CO₂ + 2H₂O', -509, [['CH2O2', 2], ['CO2', 2]]],
  ['CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(l)', -890.3, [['CH4', 1], ['O2', 2], ['CO2', 1], ['H2O', 2]]],
  ['C₃H₈(g) + 5O₂(g) → 3CO₂(g) + 4H₂O(l)', -2219.9, [['C3H8', 1], ['O2', 5], ['CO2', 3], ['H2O', 4]]],
  ['N₂(g) + 3H₂(g) → 2NH₃(g)', -92.2, [['N2', 1], ['H2', 3], ['NH3', 2]]],
  ['2H₂(g) + O₂(g) → 2H₂O(l)', -571.6, [['H2', 2], ['O2', 1], ['H2O', 2]]],
  ['CaCO₃(s) → CaO(s) + CO₂(g)', 178.1, [['CaCO3', 1], ['CaO', 1], ['CO2', 1]]],
  ['2Al(s) + Fe₂O₃(s) → Al₂O₃(s) + 2Fe(s)', -851.5, [['Al', 2], ['Fe2O3', 1], ['Al2O3', 1], ['Fe', 2]]],
  ['2SO₂(g) + O₂(g) → 2SO₃(g)', -197.8, [['SO2', 2], ['O2', 1], ['SO3', 2]]],
  ['C₂H₅OH(l) + 3O₂(g) → 2CO₂(g) + 3H₂O(l)', -1366.8, [['C2H6O', 1], ['O2', 3], ['CO2', 2], ['H2O', 3]]],
  ['N₂(g) + O₂(g) → 2NO(g)', 180.6, [['N2', 1], ['O2', 1], ['NO', 2]]],
];
const styleThermoStoich = {
  id: 'thermo-stoich', title: 'Heat from a thermochemical equation (and ΔH from measured heat)',
  ladder: [
    'You need to read a thermochemical equation: ΔH is the heat for the moles shown by the coefficients.',
    'Convert the mass (or moles) of the substance you are given to moles.',
    'Divide by that substance\'s coefficient to get "moles of reaction", then multiply by ΔH.',
    'Negative ΔH: heat is released. To go backwards (heat → mass), divide the heat by ΔH per reaction and multiply by the coefficient.',
    'For ΔH from an experiment: ΔH = heat ÷ moles of reaction, with a minus sign if heat was released.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['heat', 'heat', 'mass', 'dH']);
    const [eq, dH, sp] = p ? TC[p.i] : h.pick(TC);
    const [f, cf] = p ? sp.find((x) => x[0] === p.f) : h.pick(sp);
    if (mode === 'dH') {
      const n = h.pick([0.152, 0.250, 0.0850, 0.400, 0.125]);
      const q = Math.abs(dH) * n / cf;
      const fmt = (v) => `${v < 0 ? '−' : ''}${sf(Math.abs(v), 3)} kJ·mol⁻¹`;
      return {
        stem: `A ${n}-mol sample of ${sub(f)} reacted completely according to the reaction shown, and ${sf(q, 3)} kJ of heat was ${dH < 0 ? 'released' : 'absorbed'}. What is ΔH° for this reaction?\n${eq}`,
        right: fmt(dH), wrong: [fmt(-dH), fmt(dH / cf), fmt(-dH / cf), fmt(dH * cf), fmt(Math.sign(dH) * q), fmt(dH * 2), fmt(-dH * 2), fmt(dH / 2)].filter((x) => x !== fmt(dH)),
        explanation: `Heat per mole of ${sub(f)} = ${sf(q, 3)} ÷ ${n} = ${sf(q / n, 3)} kJ. The equation has ${cf} mol ${sub(f)}, so per reaction as written: ${sf(q / n * cf, 3)} kJ, ${dH < 0 ? 'released, so ΔH is negative' : 'absorbed, so ΔH is positive'}: ${fmt(dH)}.`,
      };
    }
    const g = h.pick([10.5, 25.0, 45.2, 12.0, 5.00, 100.0, 7.50]);
    if (mode === 'heat') {
      const q = (g / M(f) / cf) * Math.abs(dH);
      const fmt = (v) => `${sf(v, 3)} kJ`;
      return {
        stem: `How much heat (in kJ) is ${dH < 0 ? 'released' : 'required'} when ${g} g of ${sub(f)} ${sp[0][0] === f || sp.findIndex((x) => x[0] === f) < 2 ? 'reacts' : 'forms'} according to this equation?\n${eq}    ΔH = ${sgn(dH, 1)} kJ·mol⁻¹`,
        right: fmt(q), wrong: [fmt(q * cf * cf), fmt((g / M(f)) * Math.abs(dH) * cf), fmt(g * Math.abs(dH) / cf / 10), fmt(q / 2), fmt(q * 2), fmt(g * Math.abs(dH))].filter((x) => x !== fmt(q)),
        explanation: `${g} g ÷ ${fx(M(f), 2)} g·mol⁻¹ = ${sf(g / M(f), 3)} mol ${sub(f)}. ÷ ${cf} (its coefficient) = ${sf(g / M(f) / cf, 3)} mol of reaction × ${Math.abs(dH)} kJ = ${fmt(q)}.`,
      };
    }
    const q = h.pick([45.2, 100., 250., 12.6, 500.]);
    const gNeed = (q / Math.abs(dH)) * cf * M(f);
    const fmt = (v) => `${sf(v, 3)} g`;
    if (dH > 0) return null;
    return {
      stem: `What mass of ${sub(f)} is needed to release ${sf(q, 3)} kJ of energy as heat during this reaction?\n${eq}    ΔH = ${sgn(dH, 1)} kJ·mol⁻¹`,
      right: fmt(gNeed), wrong: [fmt((q / Math.abs(dH)) * cf), fmt((q / Math.abs(dH)) * M(f)), fmt((q / Math.abs(dH)) * M(f) / cf), fmt(gNeed * 2), fmt(gNeed / 2), fmt((Math.abs(dH) / q) * M(f))].filter((x) => x !== fmt(gNeed)),
      explanation: `${sf(q, 3)} kJ ÷ ${Math.abs(dH)} kJ per reaction = ${sf(q / Math.abs(dH), 3)} mol of reaction. × ${cf} mol ${sub(f)} per reaction = ${sf((q / Math.abs(dH)) * cf, 3)} mol × ${fx(M(f), 2)} g·mol⁻¹ = ${fmt(gNeed)}.`,
    };
  },
};

const FUELS = [['C6H6', 'benzene', -3267], ['C6H12O6', 'glucose', -2803], ['C12H22O11', 'sucrose', -5644], ['C10H8', 'naphthalene', -5157], ['C7H6O2', 'benzoic acid', -3227], ['C2H6O', 'ethanol', -1367], ['CH4O', 'methanol', -726], ['C8H18', 'octane', -5471]];
const styleBomb = {
  id: 'bomb', title: 'Bomb calorimetry: heat capacity, molar heat, or mass burned',
  ladder: [
    'You need q = C_cal × ΔT for a bomb calorimeter (C_cal is the calorimeter constant, in kJ·°C⁻¹).',
    'The heat the reaction releases is absorbed by the calorimeter: q_rxn = −C_cal ΔT.',
    'For a molar heat, divide that heat by the MOLES burned (grams ÷ molar mass); keep the negative sign for a release.',
    'For the calorimeter constant: C_cal = heat released ÷ ΔT. For a mass: grams = C_cal ΔT ÷ (heat released per gram).',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['molar', 'Ccal', 'mass']);
    const [f, nm, dHm] = h.pick(FUELS);
    const Ccal = h.pick([1.23, 1.259, 2.45, 3.18, 4.80, 10.1]);
    const g = h.pick([1.00, 0.500, 0.750, 1.25, 0.250]);
    const qRel = (g / M(f)) * Math.abs(dHm);
    const dT = qRel / Ccal;
    if (dT > 60 || dT < 1) return null;
    if (mode === 'molar') {
      const dTs = Number(dT.toPrecision(3));
      const molar = -(Ccal * dTs) / (g / M(f));
      const fmt = (v) => `${v < 0 ? '−' : ''}${sf(Math.abs(v), 3)} kJ·mol⁻¹`;
      return {
        stem: `A ${fx(g, 2)} g sample of ${nm} (${sub(f)}, ${fx(M(f), 1)} g·mol⁻¹) is burned in a bomb calorimeter. The temperature increases by ${dTs} °C. The calorimeter constant is ${Ccal} kJ·°C⁻¹. What is the molar heat of combustion of ${nm}?`,
        right: fmt(molar), wrong: [fmt(-molar), fmt(-(Ccal * dTs)), fmt(-(Ccal * dTs) * g), fmt(molar / M(f) * 10)].filter((x) => x !== fmt(molar)),
        explanation: `q_cal = ${Ccal} × ${dTs} = ${sf(Ccal * dTs, 3)} kJ absorbed, so the reaction released ${sf(Ccal * dTs, 3)} kJ. Moles = ${fx(g, 2)} ÷ ${fx(M(f), 1)} = ${sf(g / M(f), 3)} mol. ΔH = −${sf(Ccal * dTs, 3)} ÷ ${sf(g / M(f), 3)} = ${fmt(molar)}.`,
      };
    }
    if (mode === 'Ccal') {
      const dTs = Number(dT.toPrecision(3));
      const C = qRel / dTs;
      const fmt = (v) => `${v < 0 ? '−' : ''}${sf(Math.abs(v), 3)} kJ·°C⁻¹`;
      return {
        stem: `A ${fx(g, 2)} g sample of ${nm}, ${sub(f)}, is burned in a bomb calorimeter, and the temperature of the calorimeter rises by ${dTs} °C. What is the heat capacity of the calorimeter?\n${sub(f)}: ${fx(M(f), 1)} g·mol⁻¹ · ΔH_combustion ${sgn(dHm)} kJ·mol⁻¹`,
        right: fmt(C), wrong: [fmt(-C), fmt(Math.abs(dHm) / dTs), fmt(-Math.abs(dHm) / dTs), fmt(C * M(f) / 10)].filter((x) => x !== fmt(C)),
        explanation: `Heat released = (${fx(g, 2)} ÷ ${fx(M(f), 1)}) mol × ${Math.abs(dHm)} kJ·mol⁻¹ = ${sf(qRel, 3)} kJ. C_cal = ${sf(qRel, 3)} ÷ ${dTs} = ${fmt(C)} (a heat capacity is positive).`,
      };
    }
    const perG = dHm / M(f);
    const dTwant = h.pick([5, 10, 15, 20]);
    const mass = (Ccal * dTwant) / Math.abs(perG);
    const fmt = (v) => `${sf(v, 2)} g`;
    return {
      stem: `What mass of ${nm}, ${sub(f)}, must be burned in a bomb calorimeter to raise its temperature by ${dTwant} °C?\nΔH_combustion(${sub(f)}) ${fx(perG, 1).replace('-', '−')} kJ·g⁻¹ · calorimeter constant ${Ccal} kJ·°C⁻¹`,
      right: fmt(mass), wrong: [fmt(Math.abs(perG) / (Ccal * dTwant)), fmt(Ccal * dTwant), fmt(Math.abs(perG) * dTwant / Ccal * 10)].concat([fmt(mass * 10)]),
      explanation: `Heat needed = ${Ccal} × ${dTwant} = ${sf(Ccal * dTwant, 3)} kJ. Each gram releases ${fx(Math.abs(perG), 1)} kJ: ${sf(Ccal * dTwant, 3)} ÷ ${fx(Math.abs(perG), 1)} = ${fmt(mass)}.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// Enthalpy of formation: definition and formation reactions

const HF = {
  'H2O(l)': -285.8, 'H2O(g)': -241.8, 'CO2(g)': -393.5, 'CO(g)': -110.5, 'CH4(g)': -74.8, 'C2H6(g)': -84.7, 'C3H8(g)': -103.8, 'C2H4(g)': 52.3, 'C2H2(g)': 226.7,
  'C6H6(l)': 49.0, 'CH3OH(l)': -238.7, 'C2H5OH(l)': -277.7, 'NH3(g)': -46.1, 'NO(g)': 90.3, 'NO2(g)': 33.2, 'SO2(g)': -296.8, 'SO3(g)': -395.7, 'H2S(g)': -20.6,
  'HCl(g)': -92.3, 'HF(g)': -271.1, 'Fe2O3(s)': -824.2, 'Al2O3(s)': -1675.7, 'CaO(s)': -635.1, 'CaCO3(s)': -1206.9, 'MgO(s)': -601.7, 'N2H4(l)': 50.6, 'H2O2(l)': -187.8,
  'AgCl(s)': -127.1, 'AgBr(s)': -100.4, 'AgI(s)': -61.8, 'NaCl(s)': -411.2, 'KCl(s)': -436.7, 'C6H12O6(s)': -1273.3, 'HC2H3O2(l)': -484.5,
};
const showSp = (s) => s.replace(/^([^()]+)/, (m) => sub(m));
const FORM = [
  ['Al₂O₃(s)', '2Al(s) + ³⁄₂O₂(g) → Al₂O₃(s)', ['4Al(s) + 3O₂(g) → 2Al₂O₃(s)', '2Al(s) + 3O(g) → Al₂O₃(s)', 'Al₂(s) + O₃(g) → Al₂O₃(s)']],
  ['NO₂(g)', '½N₂(g) + O₂(g) → NO₂(g)', ['N(g) + 2O(g) → NO₂(g)', '½N₂O₄(g) → NO₂(g)', 'NO(g) + ½O₂(g) → NO₂(g)']],
  ['H₂O(l)', 'H₂(g) + ½O₂(g) → H₂O(l)', ['2H₂(g) + O₂(g) → 2H₂O(l)', '2H(g) + O(g) → H₂O(l)', 'H₂(g) + ½O₂(g) → H₂O(g)']],
  ['CO₂(g)', 'C(s, graphite) + O₂(g) → CO₂(g)', ['C(g) + 2O(g) → CO₂(g)', 'CO(g) + ½O₂(g) → CO₂(g)', 'C(s, diamond) + O₃(g) → CO₂(g) + ½O₂(g)']],
  ['NH₃(g)', '½N₂(g) + ³⁄₂H₂(g) → NH₃(g)', ['N₂(g) + 3H₂(g) → 2NH₃(g)', 'N(g) + 3H(g) → NH₃(g)', 'NH₄⁺(aq) → NH₃(g) + H⁺(aq)']],
  ['Fe₂O₃(s)', '2Fe(s) + ³⁄₂O₂(g) → Fe₂O₃(s)', ['4Fe(s) + 3O₂(g) → 2Fe₂O₃(s)', '2Fe(g) + 3O(g) → Fe₂O₃(s)', '2FeO(s) + ½O₂(g) → Fe₂O₃(s)']],
  ['CH₄(g)', 'C(s, graphite) + 2H₂(g) → CH₄(g)', ['C(g) + 4H(g) → CH₄(g)', 'C(s, graphite) + 4H(g) → CH₄(g)', 'CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(l)']],
  ['NaCl(s)', 'Na(s) + ½Cl₂(g) → NaCl(s)', ['2Na(s) + Cl₂(g) → 2NaCl(s)', 'Na(g) + Cl(g) → NaCl(s)', 'Na⁺(g) + Cl⁻(g) → NaCl(s)']],
  ['SO₃(g)', 'S(s) + ³⁄₂O₂(g) → SO₃(g)', ['SO₂(g) + ½O₂(g) → SO₃(g)', 'S(g) + 3O(g) → SO₃(g)', '2S(s) + 3O₂(g) → 2SO₃(g)']],
  ['CaCO₃(s)', 'Ca(s) + C(s, graphite) + ³⁄₂O₂(g) → CaCO₃(s)', ['CaO(s) + CO₂(g) → CaCO₃(s)', 'Ca(s) + C(s, graphite) + 3O(g) → CaCO₃(s)', '2Ca(s) + 2C(s, graphite) + 3O₂(g) → 2CaCO₃(s)']],
  ['HCl(g)', '½H₂(g) + ½Cl₂(g) → HCl(g)', ['H₂(g) + Cl₂(g) → 2HCl(g)', 'H(g) + Cl(g) → HCl(g)', 'H⁺(aq) + Cl⁻(aq) → HCl(g)']],
  ['C₂H₅OH(l)', '2C(s, graphite) + 3H₂(g) + ½O₂(g) → C₂H₅OH(l)', ['C₂H₄(g) + H₂O(l) → C₂H₅OH(l)', '2C(g) + 6H(g) + O(g) → C₂H₅OH(l)', '4C(s) + 6H₂(g) + O₂(g) → 2C₂H₅OH(l)']],
];
const styleFormationDef = {
  id: 'formation-def', title: 'What a heat of formation is, and manipulating ΔH',
  ladder: [
    'You need the definition: ΔH°f is the enthalpy change to make ONE mole of a compound from its elements in their standard states.',
    'Reversing a reaction reverses the sign of ΔH.',
    'Multiplying a reaction by a factor multiplies ΔH by the same factor.',
    'A more negative ΔH°f means a more exothermic formation.',
    'Elements in their standard states (O₂(g), C(s, graphite), Na(s)) have ΔH°f = 0; atoms like O(g) or forms like O₃ do not.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['express', 'express', 'which-rxn', 'compare']);
    if (mode === 'which-rxn') {
      const [nm, right, wrong] = p ? FORM.find((x) => x[0] === p.nm) : h.pick(FORM);
      return {
        stem: `Which reaction represents ΔH°f for ${nm}?`, right, wrong,
        explanation: `A formation reaction makes exactly ONE mole of ${nm} from its elements in their standard states (O₂, N₂, H₂, Cl₂ as diatomic gases; C as graphite; metals as solids): ${right}.\nMaking two moles, starting from atoms, or starting from another compound are not formation reactions.`,
      };
    }
    if (mode === 'compare') {
      const pairs = [['AgCl(s)', 'AgBr(s)'], ['AgBr(s)', 'AgI(s)'], ['NaCl(s)', 'KCl(s)'], ['H2O(l)', 'H2O(g)'], ['CO2(g)', 'CO(g)'], ['SO3(g)', 'SO2(g)'], ['NO2(g)', 'NO(g)'], ['C2H4(g)', 'C2H6(g)']];
      const [a, b] = h.pick(pairs);
      const va = HF[a], vb = HF[b];
      const both = va < 0 && vb < 0;
      const more = va < vb;
      const right = both ? (more ? 'more exothermic' : 'less exothermic') : va < 0 ? 'more exothermic' : vb < 0 ? 'more endothermic' : va > vb ? 'more endothermic' : 'less endothermic';
      return {
        stem: `The standard enthalpy change for the formation of ${showSp(a)} from its elements is ____ than the enthalpy change for the formation of ${showSp(b)}.\nΔH°f / kJ·mol⁻¹: ${showSp(a)} ${sgn(va, 1)} · ${showSp(b)} ${sgn(vb, 1)}`,
        right, wrong: ['more exothermic', 'less exothermic', 'more endothermic', 'less endothermic'].filter((x) => x !== right),
        explanation: `${showSp(a)}: ${sgn(va, 1)} kJ·mol⁻¹; ${showSp(b)}: ${sgn(vb, 1)}. ${va < vb ? `${showSp(a)} is more negative` : `${showSp(a)} is less negative`}, so its formation is ${right}.`,
      };
    }
    const cases = [
      ['HF(g)', '2HF(g) → H₂(g) + F₂(g)', -2, 'ΔH°f = ½(−ΔH°rxn)'],
      ['H₂O(l)', '2H₂O(l) → 2H₂(g) + O₂(g)', -2, null],
      ['NH₃(g)', 'N₂(g) + 3H₂(g) → 2NH₃(g)', 2, 'ΔH°f = ½(ΔH°rxn)'],
      ['NO(g)', '2NO(g) → N₂(g) + O₂(g)', -2, 'ΔH°f = ½(−ΔH°rxn)'],
      ['HCl(g)', 'H₂(g) + Cl₂(g) → 2HCl(g)', 2, 'ΔH°f = ½(ΔH°rxn)'],
      ['CO₂(g)', 'CO₂(g) → C(s) + O₂(g)', -1, 'ΔH°f = −ΔH°rxn'],
      ['SO₃(g)', '2S(s) + 3O₂(g) → 2SO₃(g)', 2, 'ΔH°f = ½(ΔH°rxn)'],
      ['N₂H₄(l)', 'N₂H₄(l) → N₂(g) + 2H₂(g)', -1, null], ['CH₄(g)', 'C(s, graphite) + 2H₂(g) → CH₄(g)', 1, null], ['AgCl(s)', '2AgCl(s) → 2Ag(s) + Cl₂(g)', -2, null],
    ];
    const reverse = !p && h.rng() < 0.4;
    if (reverse) {
      const [sp, eq, k] = h.pick(cases.filter((c) => c[2] < 0));
      const right = `${k === -1 ? '−' : `−${-k} `}(ΔH°f)`.replace('−2 (ΔH°f)', '−2(ΔH°f)').replace('−1 (ΔH°f)', '−(ΔH°f)');
      return {
        stem: `The molar enthalpy of formation for ${sp} is ΔH°f. Which expression describes the enthalpy change for the reaction?\n${eq}    ΔH° = ?`,
        right: `ΔH° = ${k === -1 ? '−(ΔH°f)' : `−${-k}(ΔH°f)`}`, wrong: ['ΔH° = −½(ΔH°f)', 'ΔH° = −(ΔH°f)', 'ΔH° = −2(ΔH°f)', 'ΔH° = 1/(ΔH°f)', 'ΔH° = 2(ΔH°f)'].filter((x) => x !== `ΔH° = ${k === -1 ? '−(ΔH°f)' : `−${-k}(ΔH°f)`}`),
        explanation: `The reaction is the formation reaction reversed (sign flips) and ${-k === 1 ? 'taken once' : `multiplied by ${-k}`} (it ${k === -1 ? 'involves one mole' : `involves ${-k} moles`} of ${sp}): ΔH° = ${k === -1 ? '−ΔH°f' : `−${-k} × ΔH°f`}.`,
      };
    }
    const [sp, eq, k] = p ? cases[0] : h.pick(cases);
    const exprOf = (kk) => (kk === 1 ? 'ΔH°f = ΔH°rxn' : kk === -1 ? 'ΔH°f = −ΔH°rxn' : kk === 2 ? 'ΔH°f = ½(ΔH°rxn)' : 'ΔH°f = ½(−ΔH°rxn)');
    const right = exprOf(k);
    return {
      stem: `What is ΔH°f for ${sp}?\n${eq}    ΔH°rxn`,
      right, wrong: ['ΔH°f = −ΔH°rxn', 'ΔH°f = ½(−ΔH°rxn)', 'ΔH°f = ½(ΔH°rxn)', 'ΔH°f = ΔH°rxn', 'ΔH°f = 2ΔH°rxn'].filter((x) => x !== right),
      explanation: `Write the formation reaction: elements → ONE mole of ${sp}. The given reaction ${k < 0 ? 'runs the other way (flip the sign)' : 'runs the right way'}${Math.abs(k) === 2 ? ' and makes or uses 2 mol (multiply by ½)' : ''}: ${right}.`,
    };
  },
};

const HESS_SYM = [
  { target: 'S(s) + ³⁄₂O₂(g) → SO₃(g) (formation of SO₃)', eq1: 'SO₂(g) → S(s) + O₂(g)', eq2: '2SO₂(g) + O₂(g) → 2SO₃(g)', a: -1, b: 0.5 },
  { target: '½N₂(g) + O₂(g) → NO₂(g) (formation of NO₂)', eq1: 'NO(g) → ½N₂(g) + ½O₂(g)', eq2: '2NO(g) + O₂(g) → 2NO₂(g)', a: -1, b: 0.5 },
  { target: 'C(s) + ½O₂(g) → CO(g) (formation of CO)', eq1: 'C(s) + O₂(g) → CO₂(g)', eq2: '2CO(g) + O₂(g) → 2CO₂(g)', a: 1, b: -0.5 },
  { target: 'C₂H₄(g) + H₂(g) → C₂H₆(g)', eq1: 'C₂H₆(g) → C₂H₄(g) + H₂(g)', eq2: '2C₂H₆(g) + 7O₂(g) → 4CO₂(g) + 6H₂O(l)', a: -1, b: 0 },
  { target: 'H₂(g) + ½O₂(g) → H₂O(l) (formation of H₂O)', eq1: 'H₂O(l) → H₂O(g)', eq2: '2H₂(g) + O₂(g) → 2H₂O(g)', a: -1, b: 0.5 },
  { target: 'Pb(s) + ½O₂(g) → PbO(s) (formation of PbO)', eq1: 'PbO(s) + CO(g) → Pb(s) + CO₂(g)', eq2: '2CO(g) + O₂(g) → 2CO₂(g)', a: -1, b: 0.5 },
  { target: 'H₂O(l) → H₂O(g)', eq1: '2H₂(g) + O₂(g) → 2H₂O(l)', eq2: '2H₂(g) + O₂(g) → 2H₂O(g)', a: -0.5, b: 0.5 },
  { target: 'N₂O₄(g) → 2NO₂(g)', eq1: 'N₂(g) + 2O₂(g) → N₂O₄(g)', eq2: 'N₂(g) + 2O₂(g) → 2NO₂(g)', a: -1, b: 1 },
  { target: '2NO(g) + O₂(g) → 2NO₂(g)', eq1: 'N₂(g) + O₂(g) → 2NO(g)', eq2: '½N₂(g) + O₂(g) → NO₂(g)', a: -1, b: 2 },
  { target: 'C(s, graphite) → C(s, diamond)', eq1: 'C(s, graphite) + O₂(g) → CO₂(g)', eq2: 'C(s, diamond) + O₂(g) → CO₂(g)', a: 1, b: -1 },
  { target: 'Sn(s) + 2Cl₂(g) → SnCl₄(l)', eq1: 'Sn(s) + Cl₂(g) → SnCl₂(s)', eq2: 'SnCl₂(s) + Cl₂(g) → SnCl₄(l)', a: 1, b: 1 },
  { target: '2H₂O₂(l) → 2H₂O(l) + O₂(g)', eq1: 'H₂(g) + O₂(g) → H₂O₂(l)', eq2: 'H₂(g) + ½O₂(g) → H₂O(l)', a: -2, b: 2 },
  { target: 'CaO(s) + CO₂(g) → CaCO₃(s)', eq1: 'CaCO₃(s) → CaO(s) + CO₂(g)', eq2: 'Ca(s) + ½O₂(g) → CaO(s)', a: -1, b: 0 },
];
const termH = (k, n) => (k === 0 ? '' : `${k < 0 ? '−' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k) === 0.5 ? '½ ' : `${Math.abs(k)} `}ΔH°${n}`);
const expr = (a, b) => `ΔH° = ${[termH(a, '₁'), termH(b, '₂')].filter(Boolean).join(' ').replace(/^\+ /, '')}`;
const styleFormationRxn = {
  id: 'hess-symbolic', title: 'Combining two reactions symbolically (Hess\'s law without numbers)',
  space: 11, // one question per worked pair of equations
  ladder: [
    'You need Hess\'s law: if reactions add up to the target, their ΔH values add up the same way.',
    'Write the target reaction first.',
    'Flip any given reaction whose species are on the wrong side (change the sign of its ΔH).',
    'Multiply a reaction so the target species has the coefficient you need (multiply its ΔH too).',
    'Check that everything not in the target cancels when you add.',
  ],
  gen(h, p) {
    const c = p ? HESS_SYM[0] : h.pick(HESS_SYM.filter((x) => x.b !== 0));
    const right = expr(c.a, c.b);
    const wrongs = [expr(-c.a, c.b), expr(c.a, -c.b), expr(-c.a, -c.b), expr(c.a, c.b * 2), expr(c.a * 2, c.b)].filter((w) => w !== right);
    return {
      stem: `Given: Equation 1: ${c.eq1}    ΔH°₁\nEquation 2: ${c.eq2}    ΔH°₂\nUse this information to find ΔH° for ${c.target}.`,
      right, wrong: wrongs,
      explanation: `Target: ${c.target}. Equation 1 is used ${c.a < 0 ? 'reversed' : 'as written'}${Math.abs(c.a) !== 1 ? ` × ${Math.abs(c.a)}` : ''}; equation 2 ${c.b < 0 ? 'reversed' : 'as written'}${Math.abs(c.b) !== 1 ? ` × ${Math.abs(c.b) === 0.5 ? '½' : Math.abs(c.b)}` : ''}. Adding them cancels everything not in the target, so ${right}.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// Hess's law with numbers and ΔH from enthalpies of formation

// Reactions over HF species. [reactants, products] as [coef, 'formula(state)'].
const RXN = [
  [[[1, 'CH4(g)'], [2, 'O2(g)']], [[1, 'CO2(g)'], [2, 'H2O(l)']]], [[[2, 'C2H2(g)'], [5, 'O2(g)']], [[4, 'CO2(g)'], [2, 'H2O(g)']]], [[[1, 'C2H4(g)'], [3, 'O2(g)']], [[2, 'CO2(g)'], [2, 'H2O(l)']]],
  [[[1, 'C3H8(g)'], [5, 'O2(g)']], [[3, 'CO2(g)'], [4, 'H2O(l)']]], [[[4, 'NH3(g)'], [5, 'O2(g)']], [[4, 'NO(g)'], [6, 'H2O(g)']]], [[[2, 'NO(g)'], [1, 'O2(g)']], [[2, 'NO2(g)']]],
  [[[2, 'SO2(g)'], [1, 'O2(g)']], [[2, 'SO3(g)']]], [[[1, 'Fe2O3(s)'], [3, 'CO(g)']], [[2, 'Fe(s)'], [3, 'CO2(g)']]], [[[2, 'Al(s)'], [1, 'Fe2O3(s)']], [[1, 'Al2O3(s)'], [2, 'Fe(s)']]],
  [[[1, 'CaCO3(s)']], [[1, 'CaO(s)'], [1, 'CO2(g)']]], [[[1, 'N2H4(l)'], [1, 'O2(g)']], [[1, 'N2(g)'], [2, 'H2O(l)']]], [[[2, 'H2O2(l)']], [[2, 'H2O(l)'], [1, 'O2(g)']]],
  [[[2, 'H2S(g)'], [3, 'O2(g)']], [[2, 'H2O(l)'], [2, 'SO2(g)']]], [[[1, 'C6H12O6(s)'], [6, 'O2(g)']], [[6, 'CO2(g)'], [6, 'H2O(l)']]], [[[2, 'CH3OH(l)'], [3, 'O2(g)']], [[2, 'CO2(g)'], [4, 'H2O(l)']]],
  [[[1, 'C2H5OH(l)'], [3, 'O2(g)']], [[2, 'CO2(g)'], [3, 'H2O(l)']]], [[[2, 'C6H6(l)'], [15, 'O2(g)']], [[12, 'CO2(g)'], [6, 'H2O(l)']]], [[[1, 'C2H4(g)'], [1, 'H2(g)']], [[1, 'C2H6(g)']]],
  [[[1, 'CO(g)'], [1, 'H2O(g)']], [[1, 'CO2(g)'], [1, 'H2(g)']]], [[[1, 'MgO(s)'], [1, 'CO2(g)']], [[1, 'MgCO3(s)']]], [[[3, 'NO2(g)'], [1, 'H2O(l)']], [[2, 'HNO3(l)'], [1, 'NO(g)']]],
].filter((r) => [...r[0], ...r[1]].every(([, s]) => HF[s] !== undefined || /^(O2|H2|N2|Fe|Al|C)\(/.test(s) || s === 'C(s)'));
const hf = (s) => HF[s] ?? 0;
const side = (xs) => xs.map(([c, s]) => `${c > 1 ? c : ''}${showSp(s)}`).join(' + ');
const eqStr = (r) => `${side(r[0])} → ${side(r[1])}`;
const dHof = (r) => r[1].reduce((t, [c, s]) => t + c * hf(s), 0) - r[0].reduce((t, [c, s]) => t + c * hf(s), 0);
const styleFormationCalc = {
  id: 'dh-formation', title: 'ΔH°rxn from enthalpies of formation (and back-solving a ΔH°f)',
  ladder: [
    'You need ΔH°rxn = Σ n ΔH°f(products) − Σ n ΔH°f(reactants).',
    'Elements in their standard states (O₂, H₂, N₂, Fe(s), C graphite) have ΔH°f = 0.',
    'Multiply each ΔH°f by its coefficient BEFORE adding.',
    'Products minus reactants, never the other way round.',
    'To find one unknown ΔH°f, put the known ΔH°rxn on the left and solve the same equation for it.',
  ],
  gen(h, p) {
    const mode = p?.mode ?? h.pick(['forward', 'forward', 'forward', 'back']);
    const r = p ? RXN[p.i] : h.pick(RXN);
    const dH = dHof(r);
    const species = [...r[0], ...r[1]].filter(([, s]) => HF[s] !== undefined);
    const fmt = (v) => kJ(v, 1);
    if (mode === 'back') {
      const [c, s] = h.pick(species);
      const isProd = r[1].some((x) => x[1] === s);
      const others = species.filter((x) => x[1] !== s);
      return {
        stem: `${eqStr(r)}    ΔH°rxn = ${kJ(dH, 1)}\nΔH°f / kJ·mol⁻¹: ${others.map(([, ss]) => `${showSp(ss)} ${sgn(hf(ss), 1)}`).join(' · ')}\nWhat is the standard enthalpy of formation of ${showSp(s)}?`,
        right: fmt(hf(s)), wrong: [fmt(hf(s) * c), fmt(-hf(s)), fmt(hf(s) * c + (isProd ? -dH : dH)), fmt(hf(s) / 2)].filter((x) => x !== fmt(hf(s))),
        explanation: `ΔH°rxn = Σ products − Σ reactants. Put in every known value and leave ${showSp(s)} as x (with its coefficient ${c}): solving gives ${c > 1 ? `${c}x = ${fx(hf(s) * c, 1)}, so ` : ''}x = ${fmt(hf(s))}.\n\nForgetting to divide by the coefficient ${c} is the usual slip.`,
      };
    }
    const sumP = r[1].reduce((t, [c, s]) => t + c * hf(s), 0), sumR = r[0].reduce((t, [c, s]) => t + c * hf(s), 0);
    const noCoef = r[1].reduce((t, [, s]) => t + hf(s), 0) - r[0].reduce((t, [, s]) => t + hf(s), 0);
    return {
      stem: `Use the standard enthalpies of formation to calculate ΔH°rxn for this reaction.\n${eqStr(r)}\nΔH°f / kJ·mol⁻¹: ${species.map(([, s]) => `${showSp(s)} ${sgn(hf(s), 1)}`).join(' · ')}`,
      right: fmt(dH), wrong: [fmt(-dH), fmt(sumP + sumR), fmt(noCoef), fmt(-(sumP + sumR))].filter((x) => x !== fmt(dH)),
      explanation: `Products: ${r[1].map(([c, s]) => `${c}(${sgn(hf(s), 1)})`).join(' + ')} = ${fx(sumP, 1)}. Reactants: ${r[0].map(([c, s]) => `${c}(${sgn(hf(s), 1)})`).join(' + ')} = ${fx(sumR, 1)}.\nΔH°rxn = ${fx(sumP, 1)} − (${fx(sumR, 1)}) = ${fmt(dH)}.\n\nReactants minus products flips the sign; adding the two sums, or skipping the coefficients, gives the other choices.`,
    };
  },
};

// Numeric Hess: target built from two or three reactions in RXN with multipliers, values from HF (so consistent).
const HESS_NUM = [
  { target: [[[1, 'CO(g)']], [[1, 'C(s)'], [0.5, 'O2(g)']]], name: 'CO(g) + ½O₂(g) → CO₂(g)', parts: [['C(s) + O₂(g) → CO₂(g)', -393.5, 1], ['2C(s) + O₂(g) → 2CO(g)', -221.0, -0.5]] },
  { name: '2CH₄(g) + 3O₂(g) → 2CO(g) + 4H₂O(l)', parts: [['CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(l)', -890.3, 2], ['2CO(g) + O₂(g) → 2CO₂(g)', -566.0, -1]] },
  { name: 'CH₄(g) + 2H₂O(g) → CO₂(g) + 4H₂(g)', parts: [['CH₄(g) + H₂O(g) → CO(g) + 3H₂(g)', 206, 1], ['CO(g) + H₂O(g) → CO₂(g) + H₂(g)', -41.2, 1]] },
  { name: '3H₂(g) + O₃(g) → 3H₂O(l)', parts: [['H₂(g) + ½O₂(g) → H₂O(l)', -286, 3], ['3O₂(g) → 2O₃(g)', 271, -0.5]] },
  { name: 'C₂H₄(g) + H₂(g) → C₂H₆(g)', parts: [['C₂H₄(g) + 3O₂(g) → 2CO₂(g) + 2H₂O(l)', -1411, 1], ['2H₂(g) + O₂(g) → 2H₂O(l)', -571.6, 0.5], ['2C₂H₆(g) + 7O₂(g) → 4CO₂(g) + 6H₂O(l)', -3120, -0.5]] },
  { name: 'C(s) + 2H₂(g) → CH₄(g)', parts: [['C(s) + O₂(g) → CO₂(g)', -393.5, 1], ['2H₂(g) + O₂(g) → 2H₂O(l)', -571.6, 1], ['CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(l)', -890.3, -1]] },
  { name: '2NH₃(g) → N₂H₄(l) + H₂(g)', parts: [['N₂H₄(l) + O₂(g) → N₂(g) + 2H₂O(g)', -543, -1], ['2H₂(g) + O₂(g) → 2H₂O(g)', -484, 1], ['N₂(g) + 3H₂(g) → 2NH₃(g)', -92, -1]] },
  { name: 'N₂(g) + 2O₂(g) → 2NO₂(g)', parts: [['N₂(g) + O₂(g) → 2NO(g)', 180.6, 1], ['2NO(g) + O₂(g) → 2NO₂(g)', -114.2, 1]] },
  { name: 'S(s) + ³⁄₂O₂(g) → SO₃(g)', parts: [['S(s) + O₂(g) → SO₂(g)', -296.8, 1], ['2SO₂(g) + O₂(g) → 2SO₃(g)', -197.8, 0.5]] },
  { name: '2C(s) + H₂(g) → C₂H₂(g)', parts: [['C(s) + O₂(g) → CO₂(g)', -393.5, 2], ['2H₂(g) + O₂(g) → 2H₂O(l)', -571.6, 0.5], ['2C₂H₂(g) + 5O₂(g) → 4CO₂(g) + 2H₂O(l)', -2599, -0.5]] },
  { name: 'Fe₂O₃(s) + 3CO(g) → 2Fe(s) + 3CO₂(g)', parts: [['2Fe(s) + ³⁄₂O₂(g) → Fe₂O₃(s)', -824.2, -1], ['CO(g) + ½O₂(g) → CO₂(g)', -283.0, 3]] },
  { name: '2N₂(g) + 5O₂(g) → 2N₂O₅(g)', parts: [['N₂O₅(g) + H₂O(l) → 2HNO₃(l)', -76.6, -2], ['2H₂(g) + O₂(g) → 2H₂O(l)', -572, -1], ['N₂(g) + 3O₂(g) + H₂(g) → 2HNO₃(l)', -348, 2]] },
  { name: 'C₂H₂(g) + 2H₂(g) → C₂H₆(g)', parts: [['2C₂H₂(g) + 5O₂(g) → 4CO₂(g) + 2H₂O(l)', -2599, 0.5], ['2H₂(g) + O₂(g) → 2H₂O(l)', -571.6, 1], ['2C₂H₆(g) + 7O₂(g) → 4CO₂(g) + 6H₂O(l)', -3120, -0.5]] },
  { name: 'C₂H₄(g) + H₂O(l) → C₂H₅OH(l)', parts: [['C₂H₄(g) + 3O₂(g) → 2CO₂(g) + 2H₂O(l)', -1411, 1], ['C₂H₅OH(l) + 3O₂(g) → 2CO₂(g) + 3H₂O(l)', -1366.8, -1]] },
  { name: 'CO(g) + 2H₂(g) → CH₃OH(l)', parts: [['2CO(g) + O₂(g) → 2CO₂(g)', -566.0, 0.5], ['2H₂(g) + O₂(g) → 2H₂O(l)', -571.6, 1], ['2CH₃OH(l) + 3O₂(g) → 2CO₂(g) + 4H₂O(l)', -1452.8, -0.5]] },
  { name: '2NO₂(g) → N₂O₄(g)', parts: [['N₂(g) + 2O₂(g) → 2NO₂(g)', 66.4, -1], ['N₂(g) + 2O₂(g) → N₂O₄(g)', 9.2, 1]] },
  { name: 'CaO(s) + CO₂(g) → CaCO₃(s)', parts: [['Ca(s) + ½O₂(g) → CaO(s)', -635.1, -1], ['C(s) + O₂(g) → CO₂(g)', -393.5, -1], ['Ca(s) + C(s) + ³⁄₂O₂(g) → CaCO₃(s)', -1206.9, 1]] },
  { name: 'H₂O(l) → H₂O(g)', parts: [['2H₂(g) + O₂(g) → 2H₂O(l)', -571.6, -0.5], ['2H₂(g) + O₂(g) → 2H₂O(g)', -483.6, 0.5]] },
  { name: '2H₂S(g) + 3O₂(g) → 2H₂O(l) + 2SO₂(g)', parts: [['H₂(g) + S(s) → H₂S(g)', -20.6, -2], ['H₂(g) + ½O₂(g) → H₂O(l)', -285.8, 2], ['S(s) + O₂(g) → SO₂(g)', -296.8, 2]] },
  { name: 'C(s, graphite) → C(s, diamond)', parts: [['C(s, graphite) + O₂(g) → CO₂(g)', -393.5, 1], ['C(s, diamond) + O₂(g) → CO₂(g)', -395.4, -1]] },
];
const styleHessNum = {
  id: 'hess', title: 'Hess\'s law with numbers',
  space: 20, // one problem per consistent set of equations (values from one ΔH°f table)
  ladder: [
    'You need Hess\'s law and the two rules: reversing a reaction flips the sign of ΔH; multiplying it multiplies ΔH.',
    'Find each species of the target in exactly one given equation, and decide whether that equation must be reversed and by what factor it must be scaled.',
    'Make those changes to each equation AND its ΔH.',
    'Add the adjusted equations (everything not in the target should cancel) and add the adjusted ΔH values.',
  ],
  gen(h, p) {
    const c = p ? HESS_NUM[p.i] : h.pick(HESS_NUM);
    const right = c.parts.reduce((t, [, v, k]) => t + v * k, 0);
    const noScale = c.parts.reduce((t, [, v, k]) => t + v * Math.sign(k), 0);
    const noFlip = c.parts.reduce((t, [, v, k]) => t + v * Math.abs(k), 0);
    const plain = c.parts.reduce((t, [, v]) => t + v, 0);
    const d = c.parts.some(([, v]) => !Number.isInteger(v)) ? 1 : 0;
    const fmt = (v) => kJ(v, d);
    return {
      stem: `What is ΔH° for the reaction ${c.name}?\n${c.parts.map(([e, v], i) => `${e}    ΔH°${'₁₂₃'[i]} = ${kJ(v, Number.isInteger(v) ? 0 : 1)}`).join('\n')}`,
      right: fmt(right), wrong: [fmt(noScale), fmt(noFlip), fmt(plain), fmt(-right), ...c.parts.map((_, i) => fmt(right - 2 * c.parts[i][1] * c.parts[i][2])), fmt(right * 2)].filter((x) => x !== fmt(right)),
      explanation: `${c.parts.map(([e, v, k], i) => `Equation ${i + 1}${k < 0 ? ' reversed' : ''}${Math.abs(k) !== 1 ? ` × ${Math.abs(k) === 0.5 ? '½' : Math.abs(k)}` : ''}: ${fx(v * k, d)} kJ`).join('\n')}\nSum: ${fmt(right)}.\n\nForgetting to scale, forgetting to flip a sign, or just adding the values as given are the traps.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------

export const TOPICS_T6 = [
  {
    id: 't6-first-law', acs: 6, sq: 'SQ-1', title: 'First law of thermodynamics: ΔE = q + w', sections: ['5-3'],
    styles: [styleFirstLaw],
    items: [
      { ref: 'SQ-1', stem: 'What is the energy change for a system that releases 100. kJ of heat to its surroundings and has 25 kJ of work done on it?', choices: ['125 kJ', '75 kJ', '−75 kJ', '−125 kJ'], answer: 'C', style: 'first-law', p: { ask: 'dE', q: -100, w: 25 } },
      { ref: 'PQ-1', stem: "If a system's internal energy increases by 250 kJ after the addition of 375 kJ of energy as heat, what was the value of the work in the process?", choices: ['−625 kJ', '−125 kJ', '125 kJ', '625 kJ'], answer: 'B', style: 'first-law', p: { ask: 'w', q: 375, w: -125 } },
      { ref: 'PQ-2', stem: 'If 345 kJ of energy is transferred to a system as heat while the system does 42 kJ of work, what will be the change in internal energy of the system after the processes are complete?', choices: ['−303 kJ', '−387 kJ', '303 kJ', '387 kJ'], answer: 'C', style: 'first-law', explanation: 'q = +345 kJ (heat into the system); w = −42 kJ (work done BY the system). ΔE = 345 + (−42) = 303 kJ.' },
    ],
  },
  {
    id: 't6-specific-heat', acs: 6, sq: 'SQ-2', title: 'Specific heat and heat flow (conceptual)', sections: ['5-3'],
    styles: [styleSpecificConcept],
    items: [
      { ref: 'SQ-2', stem: 'One-gram samples of carbon and copper, originally at room temperature, reach equilibrium after being placed in 200 mL of boiling water. Which statement is correct?\nSpecific heat / J·g⁻¹·K⁻¹: carbon 0.709 · copper 0.385', choices: ['Copper would absorb the same amount of energy as carbon and attain the same final temperature as carbon.', 'Copper would absorb the same amount of energy as carbon and attain a higher final temperature than carbon.', 'Copper would absorb less energy than carbon and attain the same final temperature as carbon.', 'Copper would absorb more energy than carbon and attain the same final temperature as carbon.'], answer: 'C', style: 'specific-heat-concept', explanation: 'Both samples end at the temperature of the boiling water: same mass, same ΔT. q = mcΔT, so copper, with the lower specific heat (0.385), absorbs less energy than carbon.' },
      { ref: 'PQ-3', stem: 'Two metal samples, of the same mass and initially at 25.0 °C, are heated so that each metal receives the same amount of thermal energy. Which metal will have the highest final temperature?\nSpecific heat / J·g⁻¹·K⁻¹: X 0.350 · Z 0.895', choices: ['X', 'Z', 'Both will have the same final temperature.', 'It cannot be determined.'], answer: 'A', style: 'specific-heat-concept', explanation: 'ΔT = q ÷ (mc). Same q and m, so the lower specific heat (X, 0.350) gives the larger temperature rise and the higher final temperature.' },
      { ref: 'PQ-4', stem: 'When a cold block of aluminum at 0 °C is placed in room temperature water at 21 °C in an insulated cup, the water and the aluminum end up at a final temperature of 19 °C. Assuming there was no heat loss to the surroundings, which statement best describes the energy exchanged in this process?', choices: ['The block of aluminum lost the energy that the water gained.', 'The block of aluminum gained the energy that the water lost.', 'The block of aluminum gained less energy compared to the energy lost by the water.', 'The block of aluminum gained more energy compared to the energy lost by the water.'], answer: 'B', style: 'specific-heat-concept', explanation: 'Heat flows from the warmer water to the colder aluminum, and in an insulated cup energy is conserved: the aluminum gains exactly what the water loses.' },
    ],
  },
  {
    id: 't6-calorimetry', acs: 6, sq: 'SQ-3', title: 'Calorimetry: q = mcΔT and thermal equilibrium', sections: ['5-4'],
    styles: [styleCalorimetry, styleHeatScale],
    items: [
      { ref: 'SQ-3', stem: 'A 10.0 g sample of silver is heated to 100.0 °C and then added to 20.0 g of water at 23.0 °C in an insulated calorimeter. At thermal equilibrium, the temperature of the system was measured as 25.0 °C. What is the specific heat of silver?\nSpecific heat / J·g⁻¹·°C⁻¹: water 4.184', choices: ['0.053 J·g⁻¹·°C⁻¹', '0.22 J·g⁻¹·°C⁻¹', '4.5 J·g⁻¹·°C⁻¹', '8.4 J·g⁻¹·°C⁻¹'], answer: 'B', style: 'calorimetry', p: { ask: 'c', mM: 10.0, mW: 20.0, TiM: 100.0, TiW: 23.0, Tf: 25.0 } },
      { ref: 'PQ-5', stem: 'A piece of iron is heated to 95.0 °C and then placed in an insulated vessel containing 250. g of water at 25.0 °C. When the system comes to equilibrium the temperature of the system is 35.0 °C. What is the mass (in g) of the iron? Assume no heat is lost to the surroundings.\nSpecific heat / J·g⁻¹·K⁻¹: iron 0.450 · water 4.184', choices: ['4.48 g', '41.7 g', '387 g', '612 g'], answer: 'C', style: 'calorimetry', explanation: 'q(water) = 250. × 4.184 × (35.0 − 25.0) = 10,460 J. The iron lost that much: m = 10,460 ÷ (0.450 × (95.0 − 35.0)) = 387 g.' },
      { ref: 'PQ-6', stem: 'When a 45.0 g sample of an alloy at 100.0 °C is dropped into 100.0 g of water at 25.0 °C, the final temperature is 37.0 °C. What is the specific heat of the alloy?\nSpecific heat / J·g⁻¹·°C⁻¹: H₂O(l) 4.184', choices: ['0.423 J·g⁻¹·°C⁻¹', '1.77 J·g⁻¹·°C⁻¹', '9.88 J·g⁻¹·°C⁻¹', '48.8 J·g⁻¹·°C⁻¹'], answer: 'B', style: 'calorimetry', explanation: 'q(water) = 100.0 × 4.184 × 12.0 = 5021 J. c(alloy) = 5021 ÷ (45.0 × 63.0) = 1.77 J·g⁻¹·°C⁻¹.' },
      { ref: 'PQ-7', stem: 'When 68.00 J of energy are added to a sample of gallium that is initially at 25.0 °C, the temperature rises to 38.0 °C. What is the volume of the sample?\nData for gallium: specific heat 0.372 J·g⁻¹·°C⁻¹ · density 5.904 g·cm⁻³', choices: ['2.38 cm³', '4.28 cm³', '14.1 cm³', '31.0 cm³'], answer: 'A', style: 'heat-scale', p: { mode: 'volume' } },
      { ref: 'PQ-8', stem: 'A student mixes 100 mL of 0.50 M NaOH with 100 mL of 0.50 M HCl in a Styrofoam® cup and observes a temperature increase of ΔT₁. When she repeats the experiment using 200 mL of each solution, she observes a temperature change of ΔT₂. If no heat is lost to the surroundings or absorbed by the Styrofoam® cup, what is the relationship between ΔT₁ and ΔT₂?', choices: ['ΔT₂ = 4ΔT₁', 'ΔT₂ = 2ΔT₁', 'ΔT₂ = 0.5ΔT₁', 'ΔT₂ = ΔT₁'], answer: 'D', style: 'heat-scale', explanation: 'Twice the volume reacts twice as many moles (twice the heat) but also has twice the mass to warm. ΔT = q ÷ (mc) is unchanged.' },
    ],
  },
  {
    id: 't6-thermo-stoich', acs: 6, sq: 'SQ-4', title: 'Thermochemical equations: heat from mass, mass from heat', sections: ['5-5'],
    styles: [styleThermoStoich],
    items: [
      { ref: 'SQ-4', stem: 'What mass of Cl₂(g) is needed to release 45.2 kJ of energy as heat during the reaction of carbon and chlorine gas?\nC(s) + 2Cl₂(g) → CCl₄(l)    ΔH°rxn = −135.4 kJ·mol⁻¹', choices: ['0.67 g', '11.8 g', '23.7 g', '47.3 g'], answer: 'D', style: 'thermo-stoich', explanation: '45.2 ÷ 135.4 = 0.334 mol of reaction. Each uses 2 mol Cl₂: 0.668 mol × 70.90 g·mol⁻¹ = 47.3 g.\n0.67 g stops at moles; 23.7 g forgets the 2 Cl₂ per reaction.' },
      { ref: 'PQ-9', stem: 'Iron can be converted to Fe₂O₃ according to the reaction below. How much heat (in kJ) is required to convert 10.5 g of iron to Fe₂O₃?\n2Fe(s) + 3CO(g) → Fe₂O₃(s) + 3CO₂(g)    ΔH = 26.8 kJ·mol⁻¹', choices: ['1.76 kJ', '2.52 kJ', '5.04 kJ', '13.4 kJ'], answer: 'B', style: 'thermo-stoich', explanation: '10.5 g ÷ 55.85 = 0.188 mol Fe ÷ 2 (its coefficient) = 0.0940 mol of reaction × 26.8 kJ = 2.52 kJ. 5.04 kJ forgets to divide by 2.' },
      { ref: 'PQ-10', stem: 'A 0.152-mol sample of CH₂O₂ reacted completely according to the reaction shown, and 38.7 kJ of heat was released. What is ΔH° for this reaction?\n2CH₂O₂ + O₂ → 2CO₂ + 2H₂O', choices: ['509 kJ·mol⁻¹', '254 kJ·mol⁻¹', '−254 kJ·mol⁻¹', '−509 kJ·mol⁻¹'], answer: 'D', style: 'thermo-stoich', explanation: '38.7 kJ ÷ 0.152 mol = 255 kJ per mol CH₂O₂. The equation has 2 mol, so 509 kJ per reaction as written; heat was released, so ΔH° = −509 kJ·mol⁻¹.' },
    ],
  },
  {
    id: 't6-bomb', acs: 6, sq: 'SQ-5', title: 'Bomb calorimetry', sections: ['5-4'],
    styles: [styleBomb],
    items: [
      { ref: 'SQ-5', stem: 'What mass of benzene, C₆H₆(l), must be burned in a bomb calorimeter to raise its temperature by 15 °C?\nΔH_combustion(C₆H₆(l)) −41.9 kJ·g⁻¹ · calorimeter constant 1.259 kJ·°C⁻¹', choices: ['0.45 g', '2.2 g', '19 g', '500 g'], answer: 'A', style: 'bomb', explanation: 'Heat needed = 1.259 kJ·°C⁻¹ × 15 °C = 18.9 kJ. Each gram releases 41.9 kJ: 18.9 ÷ 41.9 = 0.45 g.\n2.2 g inverts the division; 19 is the heat in kJ; 500 swaps the two constants.' },
      { ref: 'PQ-11', stem: 'A 1.00 g sample of NH₄NO₃ is decomposed in a bomb calorimeter. The temperature increases by 6.12 °C. What is the molar heat of decomposition of NH₄NO₃?\nNH₄NO₃ 80.0 g·mol⁻¹ · calorimeter constant 1.23 kJ·°C⁻¹', choices: ['−602 kJ·mol⁻¹', '−398 kJ·mol⁻¹', '7.53 kJ·mol⁻¹', '164 kJ·mol⁻¹'], answer: 'A', style: 'bomb', explanation: 'Heat absorbed by the calorimeter = 1.23 × 6.12 = 7.53 kJ, released by 1.00 g ÷ 80.0 = 0.0125 mol. ΔH = −7.53 ÷ 0.0125 = −602 kJ·mol⁻¹.' },
      { ref: 'PQ-12', stem: 'A 1.00 g sample of glucose, C₆H₁₂O₆, is burned in a bomb calorimeter, the temperature of the calorimeter rises by 9.40 °C. What is the heat capacity of the calorimeter?\nC₆H₁₂O₆(s) 180.2 g·mol⁻¹ · ΔH_combustion −2.83×10³ kJ·mol⁻¹', choices: ['−301 kJ·°C⁻¹', '−1.67 kJ·°C⁻¹', '1.67 kJ·°C⁻¹', '301 kJ·°C⁻¹'], answer: 'C', style: 'bomb', explanation: '1.00 g ÷ 180.2 = 5.55×10⁻³ mol × 2830 kJ·mol⁻¹ = 15.7 kJ released. C = 15.7 ÷ 9.40 = 1.67 kJ·°C⁻¹ (positive: a heat capacity).' },
    ],
  },
  {
    id: 't6-formation-def', acs: 6, sq: 'SQ-6', title: 'Enthalpy of formation: definition and manipulating ΔH', sections: ['5-6'],
    styles: [styleFormationDef],
    items: [
      { ref: 'SQ-6', stem: 'What is ΔH°f for HF(g)?\n2HF(g) → H₂(g) + F₂(g)    ΔH°rxn', choices: ['ΔH°f = −ΔH°rxn', 'ΔH°f = ½(−ΔH°rxn)', 'ΔH°f = ½(ΔH°rxn)', 'ΔH°f = ΔH°rxn'], answer: 'B', style: 'formation-def', p: { mode: 'express' } },
      { ref: 'PQ-13', stem: 'The molar enthalpy of formation for H₂O(l) is −285.8 kJ·mol⁻¹. Which expression describes the enthalpy change for the reaction?\n2H₂O(l) → 2H₂(g) + O₂(g)    ΔH° = ?', choices: ['−½(ΔH°f)', '−(ΔH°f)', '−2(ΔH°f)', '1/(ΔH°f)'], answer: 'C', style: 'formation-def', explanation: 'The reaction is the formation of water reversed (flip the sign) and doubled (2 mol): ΔH° = −2 × ΔH°f = +571.6 kJ.' },
      { ref: 'PQ-14', stem: 'The standard enthalpy change for the formation of silver chloride from its elements is ____ than the enthalpy change for the formation of silver bromide.\nΔH°f / kJ·mol⁻¹: AgCl(s) −127.1 · AgBr(s) −100.4', choices: ['more exothermic', 'less exothermic', 'more endothermic', 'less endothermic'], answer: 'A', style: 'formation-def', explanation: 'Both are negative (exothermic); AgCl (−127.1) is more negative than AgBr (−100.4), so forming AgCl is more exothermic.' },
    ],
  },
  {
    id: 't6-formation-rxn', acs: 6, sq: 'SQ-7', title: 'Formation reactions and combining equations symbolically', sections: ['5-6'],
    styles: [styleFormationRxn, styleFormationDef],
    items: [
      { ref: 'SQ-7', stem: 'Given: Equation 1: SO₂(g) → S(s) + O₂(g)    ΔH°₁\nEquation 2: 2SO₂(g) + O₂(g) → 2SO₃(g)    ΔH°₂\nUse this information to calculate the enthalpy of formation of SO₃(g).', choices: ['ΔH° = ΔH°₁ + ½ ΔH°₂', 'ΔH° = − ΔH°₁ + ½ ΔH°₂', 'ΔH° = ΔH°₁ + ΔH°₂', 'ΔH° = − ΔH°₁ − ½ ΔH°₂'], answer: 'B', style: 'hess-symbolic', explanation: 'Target: S(s) + ³⁄₂O₂(g) → SO₃(g). Reverse equation 1 (S must be a reactant): −ΔH°₁. Halve equation 2 (one SO₃): +½ΔH°₂. Adding cancels SO₂: ΔH° = −ΔH°₁ + ½ΔH°₂.' },
      { ref: 'PQ-15', stem: 'Which reaction represents ΔH°f for Al₂O₃(s)?', choices: ['4Al(s) + 3O₂(g) → 2Al₂O₃(s)', '2Al(s) + ³⁄₂O₂(g) → Al₂O₃(s)', '2Al(s) + 3O(g) → Al₂O₃(s)', 'Al₂(s) + O₃(g) → Al₂O₃(s)'], answer: 'B', style: 'formation-def', p: { mode: 'which-rxn', nm: 'Al₂O₃(s)' } },
      { ref: 'PQ-16', stem: 'The standard enthalpy of formation, ΔH°f, for NO₂(g) is the enthalpy change for which reaction?', choices: ['N(g) + 2O(g) → NO₂(g)', '½N₂(g) + O₂(g) → NO₂(g)', '½N₂O₄(g) → NO₂(g)', 'NO(g) + ½O₂(g) → NO₂(g)'], answer: 'B', style: 'formation-def', explanation: 'A formation reaction makes 1 mol of NO₂ from its elements in their standard states: N₂(g) and O₂(g). Atoms (N, O) are not standard states, and N₂O₄ or NO are compounds, not elements.' },
    ],
  },
  {
    id: 't6-hess', acs: 6, sq: 'SQ-8', title: 'Hess\'s law with numbers', sections: ['5-6'],
    styles: [styleHessNum],
    items: [
      { ref: 'SQ-8', stem: 'Given this thermochemical data, what is ΔH°rxn for CO(g) + ½O₂(g) → CO₂(g)?\nC(s) + O₂(g) → CO₂(g)    ΔH° = −394 kJ·mol⁻¹\n2C(s) + O₂(g) → 2CO(g)    ΔH° = −221 kJ·mol⁻¹', choices: ['−615 kJ·mol⁻¹', '−284 kJ·mol⁻¹', '−173 kJ·mol⁻¹', '173 kJ·mol⁻¹'], answer: 'B', style: 'hess', explanation: 'Keep equation 1 (−394). Reverse and halve equation 2 to put CO on the left: CO → C + ½O₂, +110.5. Sum: −394 + 110.5 = −283.5 ≈ −284 kJ·mol⁻¹.\n−615 adds them as given; −173 forgets to halve; +173 also flips the wrong one.' },
      { ref: 'PQ-17', stem: 'What is the standard enthalpy change for the reaction 2NH₃(g) → N₂H₄(l) + H₂(g)?\nN₂H₄(l) + O₂(g) → N₂(g) + 2H₂O(g)    ΔH°₁ = −543 kJ·mol⁻¹\n2H₂(g) + O₂(g) → 2H₂O(g)    ΔH°₂ = −484 kJ·mol⁻¹\nN₂(g) + 3H₂(g) → 2NH₃(g)    ΔH°₃ = −92 kJ·mol⁻¹', choices: ['−935 kJ·mol⁻¹', '33 kJ·mol⁻¹', '151 kJ·mol⁻¹', '935 kJ·mol⁻¹'], answer: 'C', style: 'hess', p: { i: 6 } },
      { ref: 'PQ-18', stem: 'Given these values of ΔH° in the table, what is the value of ΔH° for the reaction CS₂(l) + 6H₂O₂(l) → CO₂(g) + 6H₂O(l) + 2SO₂(g)?\nCS₂(l) + 3O₂(g) → CO₂(g) + 2SO₂(g)    ΔH°₁ = −1077 kJ·mol⁻¹\nH₂(g) + O₂(g) → H₂O₂(l)    ΔH°₂ = −188 kJ·mol⁻¹\nH₂(g) + ½O₂(g) → H₂O(l)    ΔH°₃ = −286 kJ·mol⁻¹', choices: ['−1175 kJ·mol⁻¹', '−1151 kJ·mol⁻¹', '−1665 kJ·mol⁻¹', '−3921 kJ·mol⁻¹'], answer: 'C', style: 'hess', explanation: 'Keep 1 (−1077). Reverse 2 and multiply by 6 (6H₂O₂ → 6H₂ + 6O₂): +1128. Multiply 3 by 6: −1716. Sum: −1077 + 1128 − 1716 = −1665 kJ·mol⁻¹.' },
      { ref: 'PQ-19', stem: 'What is the value of ΔH° for this reaction? 3H₂(g) + O₃(g) → 3H₂O(l)\nH₂(g) + ½O₂(g) → H₂O(l)    ΔH°₁ = −286 kJ·mol⁻¹\n3O₂(g) → 2O₃(g)    ΔH°₂ = 271 kJ·mol⁻¹', choices: ['−15 kJ·mol⁻¹', '−558 kJ·mol⁻¹', '−722 kJ·mol⁻¹', '−994 kJ·mol⁻¹'], answer: 'D', style: 'hess', p: { i: 3 } },
      { ref: 'PQ-20', stem: 'What is the enthalpy change for the reaction 2N₂(g) + 5O₂(g) → 2N₂O₅(g)?\nN₂O₅(g) + H₂O(l) → 2HNO₃(l)    ΔH°₁ = −76.6 kJ·mol⁻¹\n2H₂(g) + O₂(g) → 2H₂O(l)    ΔH°₂ = −572 kJ·mol⁻¹\nN₂(g) + 3O₂(g) + H₂(g) → 2HNO₃(l)    ΔH°₃ = −348 kJ·mol⁻¹', choices: ['−977 kJ·mol⁻¹', '−543 kJ·mol⁻¹', '29 kJ·mol⁻¹', '277 kJ·mol⁻¹'], answer: 'C', style: 'hess', explanation: '2 × equation 3 (−696) + 2 × equation 1 reversed (+153.2) + equation 2 reversed (+572) = +29 kJ·mol⁻¹.' },
      { ref: 'PQ-21', stem: 'One way to produce H₂ for fuel cells is to react methane with steam.\nCH₄(g) + H₂O(g) → CO(g) + 3H₂(g)    ΔH°₁ = 206 kJ·mol⁻¹\nCO(g) + H₂O(g) → CO₂(g) + H₂(g)    ΔH°₂ = −41.2 kJ·mol⁻¹\nHow much energy (in kJ) is needed to produce one mole of hydrogen gas using this reaction: CH₄(g) + 2H₂O(g) → CO₂(g) + 4H₂(g)?', choices: ['−165 kJ', '−41.2 kJ', '41.2 kJ', '165 kJ'], answer: 'C', style: 'hess', explanation: 'Adding the two equations gives the overall reaction: 206 + (−41.2) = 164.8 kJ for 4 mol H₂, i.e. 41.2 kJ per mole of H₂. 165 kJ is for 4 mol.' },
      { ref: 'PQ-22', stem: 'What is ΔH° for the reaction 2CH₄(g) + 3O₂(g) → 2CO(g) + 4H₂O(l)?\nCH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(l)    ΔH°₁ = −890.3 kJ·mol⁻¹\n2CO(g) + O₂(g) → 2CO₂(g)    ΔH°₂ = −566.0 kJ·mol⁻¹', choices: ['−2346.6 kJ·mol⁻¹', '−1456.3 kJ·mol⁻¹', '−1214.6 kJ·mol⁻¹', '−324.3 kJ·mol⁻¹'], answer: 'C', style: 'hess', p: { i: 1 } },
    ],
  },
  {
    id: 't6-dh-formation', acs: 6, sq: 'SQ-9', title: 'ΔH°rxn from enthalpies of formation', sections: ['5-6'],
    styles: [styleFormationCalc],
    items: [
      { ref: 'SQ-9', stem: 'Use the enthalpies of formation in the table to determine ΔH for this reaction.\n2C₂H₂(g) + 5O₂(g) → 4CO₂(g) + 2H₂O(g)\nΔH°f / kJ·mol⁻¹: C₂H₂(g) 227 · H₂O(g) −242 · CO₂(g) −393', choices: ['−2510 kJ·mol⁻¹', '−2283 kJ·mol⁻¹', '−862 kJ·mol⁻¹', '2510 kJ·mol⁻¹'], answer: 'A', style: 'dh-formation', explanation: 'Products: 4(−393) + 2(−242) = −2056. Reactants: 2(227) + 5(0) = 454. ΔH = −2056 − 454 = −2510 kJ·mol⁻¹.\n−2283 adds the reactants; −862 ignores the coefficients; +2510 is reactants minus products.' },
      { ref: 'PQ-23', stem: 'The combustion of ammonia is represented by this equation.\n4NH₃(g) + 5O₂(g) → 4NO(g) + 6H₂O(g)    ΔH°rxn = −904.8 kJ·mol⁻¹\nΔH°f / kJ·mol⁻¹: NO(g) 90.3 · H₂O(g) −241.8\nWhat is the standard enthalpy of formation of NH₃(g)?', choices: ['−449 kJ·mol⁻¹', '−46.1 kJ·mol⁻¹', '−184 kJ·mol⁻¹', '227 kJ·mol⁻¹'], answer: 'B', style: 'dh-formation', explanation: '−904.8 = [4(90.3) + 6(−241.8)] − 4x = −1089.6 − 4x, so 4x = −184.8 and x = −46.2 ≈ −46.1 kJ·mol⁻¹. −184 forgets to divide by 4.' },
      { ref: 'PQ-24', stem: 'Use the standard enthalpies of formation in the table to calculate ΔH°rxn for this reaction.\n2CrO₄²⁻(aq) + 2H⁺(aq) → Cr₂O₇²⁻(aq) + H₂O(l)\nΔH°f / kJ·mol⁻¹: CrO₄²⁻(aq) −881.2 · Cr₂O₇²⁻(aq) −1490.3 · H⁺(aq) 0 · H₂O(l) −285.8', choices: ['272.1 kJ·mol⁻¹', '13.7 kJ·mol⁻¹', '−13.7 kJ·mol⁻¹', '−272.1 kJ·mol⁻¹'], answer: 'C', style: 'dh-formation', explanation: 'Products: −1490.3 + (−285.8) = −1776.1. Reactants: 2(−881.2) + 0 = −1762.4. ΔH = −1776.1 − (−1762.4) = −13.7 kJ·mol⁻¹.' },
      { ref: 'PQ-25', stem: 'Calculate the enthalpy of combustion of ethylene, C₂H₄, at 25 °C and one atmosphere of pressure.\nC₂H₄(g) + 3O₂(g) → 2CO₂(g) + 2H₂O(l)\nΔH°f / kJ·mol⁻¹: C₂H₄(g) 52.3 · CO₂(g) −393.5 · H₂O(l) −285.8', choices: ['−1411 kJ·mol⁻¹', '−1254 kJ·mol⁻¹', '−732 kJ·mol⁻¹', '−627 kJ·mol⁻¹'], answer: 'A', style: 'dh-formation', explanation: '[2(−393.5) + 2(−285.8)] − 52.3 = −1358.6 − 52.3 = −1411 kJ·mol⁻¹.' },
      { ref: 'PQ-26', stem: 'Use the given heats of formation to calculate the enthalpy change for this reaction.\nB₂O₃(g) + 3COCl₂(g) → 2BCl₃(g) + 3CO₂(g)\nΔH°f / kJ·mol⁻¹: B₂O₃(g) −1272.8 · COCl₂(g) −218.8 · CO₂(g) −393.5 · BCl₃(g) −403.8', choices: ['649.3 kJ·mol⁻¹', '354.9 kJ·mol⁻¹', '−58.9 kJ·mol⁻¹', '−3917.3 kJ·mol⁻¹'], answer: 'C', style: 'dh-formation', explanation: 'Products: 2(−403.8) + 3(−393.5) = −1988.1. Reactants: −1272.8 + 3(−218.8) = −1929.2. ΔH = −1988.1 − (−1929.2) = −58.9 kJ·mol⁻¹.' },
      { ref: 'PQ-27', stem: 'Using the given thermochemical data, what is the ΔH° for this reaction?\n2CH₃OH(l) + O₂(g) → HC₂H₃O₂(l) + 2H₂O(l)\nΔH°f / kJ·mol⁻¹: CH₃OH(l) −238 · HC₂H₃O₂(l) −487 · H₂O(l) −286', choices: ['583 kJ·mol⁻¹', '535 kJ·mol⁻¹', '−583 kJ·mol⁻¹', '−535 kJ·mol⁻¹'], answer: 'C', style: 'dh-formation', explanation: 'Products: −487 + 2(−286) = −1059. Reactants: 2(−238) = −476. ΔH = −1059 − (−476) = −583 kJ·mol⁻¹.' },
      { ref: 'PQ-28', stem: 'What is the ΔH° for this reaction?\nHg(l) + 2Ag⁺(aq) → Hg²⁺(aq) + 2Ag(s)\nΔH°f / kJ·mol⁻¹: Ag⁺(aq) 105.6 · Hg²⁺(aq) 171.1', choices: ['65.5 kJ·mol⁻¹', '40.1 kJ·mol⁻¹', '−40.1 kJ·mol⁻¹', '−65.5 kJ·mol⁻¹'], answer: 'C', style: 'dh-formation', explanation: 'Elements (Hg(l), Ag(s)) are 0. Products: 171.1. Reactants: 2(105.6) = 211.2. ΔH = 171.1 − 211.2 = −40.1 kJ·mol⁻¹.' },
      { ref: 'PQ-29', stem: 'What is the enthalpy of formation of hydrazine, N₂H₄(l)?\n3N₂H₄(l) → 4NH₃(g) + N₂(g)    ΔH°rxn = −336 kJ·mol⁻¹\nΔH°f / kJ·mol⁻¹: NH₃(g) −46.3', choices: ['−521 kJ·mol⁻¹', '−112 kJ·mol⁻¹', '50.3 kJ·mol⁻¹', '290 kJ·mol⁻¹'], answer: 'C', style: 'dh-formation', explanation: '−336 = 4(−46.3) + 0 − 3x = −185.2 − 3x, so 3x = 150.8 and x = 50.3 kJ·mol⁻¹.' },
      { ref: 'PQ-30', stem: 'What is the standard enthalpy change for this reaction?\nMg(s) + 2HCl(aq) → MgCl₂(aq) + H₂(g)\nΔH°f / kJ·mol⁻¹: HCl(aq) −167.2 · MgCl₂(aq) −641.6', choices: ['−307.2 kJ·mol⁻¹', '307.2 kJ·mol⁻¹', '−474.4 kJ·mol⁻¹', '474.4 kJ·mol⁻¹'], answer: 'A', style: 'dh-formation', explanation: 'Mg(s) and H₂(g) are 0. ΔH = −641.6 − 2(−167.2) = −641.6 + 334.4 = −307.2 kJ·mol⁻¹. −474.4 forgets the coefficient 2.' },
    ],
  },
];
