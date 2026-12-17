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
      { ref: 'SQ-3', stem: 'A 10.0 g sample of silver is heated to 100.0 °C and then added to 20.0 g of water at 23.0 °C in an insulated calorimeter. At thermal equilibrium, the temperature of the system was measured as 25.0 °C. What is the specific heat of silver?\nSpecific heat / J·g⁻¹·°C⁻¹: H₂O(l) 4.184', choices: ['0.053 J·g⁻¹·°C⁻¹', '0.22 J·g⁻¹·°C⁻¹', '4.5 J·g⁻¹·°C⁻¹', '8.4 J·g⁻¹·°C⁻¹'], answer: 'B', style: 'calorimetry', p: { ask: 'c', mM: 10.0, mW: 20.0, TiM: 100.0, TiW: 23.0, Tf: 25.0 } },
      { ref: 'PQ-5', stem: 'A piece of iron is heated to 95.0 °C and then placed in an insulated vessel containing 250. g of water at 25.0 °C. When the system comes to equilibrium the temperature of the system is 35.0 °C. What is the mass (in g) of the iron? Assume no heat is lost to the surroundings.\nSpecific heat / J·g⁻¹·K⁻¹: iron 0.450 · water 4.184', choices: ['4.48 g', '41.7 g', '387 g', '612 g'], answer: 'C', style: 'calorimetry', explanation: 'q(water) = 250. × 4.184 × (35.0 − 25.0) = 10,460 J. The iron lost that much: m = 10,460 ÷ (0.450 × (95.0 − 35.0)) = 387 g.' },
      { ref: 'PQ-6', stem: 'When a 45.0 g sample of an alloy at 100.0 °C is dropped into 100.0 g of water at 25.0 °C, the final temperature is 37.0 °C. What is the specific heat of the alloy?\nSpecific heat / J·g⁻¹·°C⁻¹: H₂O(l) 4.184', choices: ['0.423 J·g⁻¹·°C⁻¹', '1.77 J·g⁻¹·°C⁻¹', '9.88 J·g⁻¹·°C⁻¹', '48.8 J·g⁻¹·°C⁻¹'], answer: 'B', style: 'calorimetry', explanation: 'q(water) = 100.0 × 4.184 × 12.0 = 5021 J. c(alloy) = 5021 ÷ (45.0 × 63.0) = 1.77 J·g⁻¹·°C⁻¹.' },
      { ref: 'PQ-7', stem: 'When 68.00 J of energy are added to a sample of gallium that is initially at 25.0 °C, the temperature rises to 38.0 °C. What is the volume of the sample?\nData for Gallium, Ga: specific heat 0.372 J·g⁻¹·°C⁻¹ · density 5.904 g·cm⁻³', choices: ['2.38 cm³', '4.28 cm³', '14.1 cm³', '31.0 cm³'], answer: 'A', style: 'heat-scale', p: { mode: 'volume' } },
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
      { ref: 'SQ-9', stem: 'Use the enthalpies of formation, ΔH°f, in the table to determine ΔH for this reaction.\n2C₂H₂(g) + 5O₂(g) → 4CO₂(g) + 2H₂O(g)\nΔH°f / kJ·mol⁻¹: C₂H₂(g) 227 · H₂O(g) −242 · CO₂(g) −393', choices: ['−2510 kJ·mol⁻¹', '−2283 kJ·mol⁻¹', '−862 kJ·mol⁻¹', '2510 kJ·mol⁻¹'], answer: 'A', style: 'dh-formation', explanation: 'Products: 4(−393) + 2(−242) = −2056. Reactants: 2(227) + 5(0) = 454. ΔH = −2056 − 454 = −2510 kJ·mol⁻¹.\n−2283 adds the reactants; −862 ignores the coefficients; +2510 is reactants minus products.' },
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

// ------------------------------------------------------------------------------------------------
// Real guide items rebuilt as versions (ACS-FOUNDATION-PLAN.md): each frame is the guide's own stem with only the
// marked values replaced, and `solve` reproduces the guide's four choices from the guide's own values.

// Plain digits, n significant figures, trailing zeros kept (sf() would print 1.18e3 for 1175).
const sig = (x, n = 3) => { const t = Math.abs(x).toPrecision(n); return t.includes('e') ? String(Number(t)) : t; };
const neg = (v, n, unit = '') => `${v < 0 ? '−' : ''}${sig(v, n)}${unit}`;
const whole = (v) => `${v < 0 ? '−' : ''}${Math.round(Math.abs(v))}`;
const four = (right, wrong, explanation) => (new Set([right, ...wrong]).size === 4 ? { right, wrong, explanation } : null);
const kJw = (v) => `${v < 0 ? '−' : ''}${Math.abs(v)} kJ`;
// The guide rounds a value ending in .5 to the even digit (−283.5 → −284, −722.5 → −722), so versions do too.
const rhe = (x) => { const f = Math.floor(x); return Math.abs(x - f - 0.5) < 1e-9 ? (f % 2 === 0 ? f : f + 1) : Math.round(x); };
const kjm = (x, d = 0) => { const r = d === 0 ? rhe(x) : Number(x.toFixed(d)); return `${r < 0 ? '−' : ''}${Math.abs(r).toFixed(d)} kJ·mol⁻¹`; };
const kj = (x, n = 3) => `${x < 0 ? '−' : ''}${sig(x, n)} kJ`;

const HEAT_PAIRS = { carbon: ['copper', '0.709', '0.385'], aluminum: ['iron', '0.897', '0.450'], iron: ['silver', '0.450', '0.235'], copper: ['lead', '0.385', '0.129'], titanium: ['tin', '0.523', '0.227'], nickel: ['gold', '0.444', '0.129'], zinc: ['lead', '0.388', '0.129'], magnesium: ['nickel', '1.02', '0.444'] };
const SPEC = { silver: 0.235, copper: 0.385, iron: 0.450, aluminum: 0.897, zinc: 0.388, nickel: 0.444, tin: 0.227, lead: 0.129, gold: 0.129 };
const SPEC_S = { silver: '0.235', copper: '0.385', iron: '0.450', aluminum: '0.897', zinc: '0.388', nickel: '0.444' };
// [symbol, specific heat, density] (the guide's gallium row and common metals)
const GAL = { gallium: ['Ga', '0.372', '5.904'], aluminum: ['Al', '0.897', '2.70'], copper: ['Cu', '0.385', '8.96'], iron: ['Fe', '0.450', '7.87'], zinc: ['Zn', '0.388', '7.14'], nickel: ['Ni', '0.444', '8.91'], silver: ['Ag', '0.235', '10.5'], tin: ['Sn', '0.227', '7.31'] };
const BASE_ACID = { NaOH: 'HCl', KOH: 'HNO₃', LiOH: 'HBr' };
// [formation equation from the element and 2 Cl₂(g), published ΔH°f of the liquid tetrachloride in kJ·mol⁻¹, magnitude]
const CHLORIDES = { carbon: ['C(s) + 2Cl₂(g) → CCl₄(l)', '135.4'], silicon: ['Si(s) + 2Cl₂(g) → SiCl₄(l)', '687.0'], tin: ['Sn(s) + 2Cl₂(g) → SnCl₄(l)', '511.3'], titanium: ['Ti(s) + 2Cl₂(g) → TiCl₄(l)', '804.2'] };
// Combustion equations written with 2 mol of the substance, as the guide's CH₂O₂ one is.
const TWO_MOL = { 'CH₂O₂': '2CH₂O₂ + O₂ → 2CO₂ + 2H₂O', 'H₂': '2H₂ + O₂ → 2H₂O', CO: '2CO + O₂ → 2CO₂', 'CH₃OH': '2CH₃OH + 3O₂ → 2CO₂ + 4H₂O', 'C₂H₂': '2C₂H₂ + 5O₂ → 4CO₂ + 2H₂O' };
// Published heat of combustion per mole (kJ, water as liquid), so a version's heat fits its substance.
const TWO_MOL_HEAT = { 'CH₂O₂': 254.6, 'H₂': 285.8, CO: 283.0, 'CH₃OH': 726.1, 'C₂H₂': 1299.6 };
// [formula with state, heat of combustion magnitude in kJ·g⁻¹]
const FUEL_G = { benzene: ['C₆H₆(l)', '41.9'], ethanol: ['C₂H₅OH(l)', '29.7'], methanol: ['CH₃OH(l)', '22.7'], octane: ['C₈H₁₈(l)', '47.9'], hexane: ['C₆H₁₄(l)', '48.3'] };
// [formula, molar mass, heat of combustion magnitude in thousands of kJ·mol⁻¹]
const SOLID_FUEL = { glucose: ['C₆H₁₂O₆', '180.2', '2.83'], sucrose: ['C₁₂H₂₂O₁₁', '342.3', '5.64'], 'benzoic acid': ['C₇H₆O₂', '122.1', '3.23'], naphthalene: ['C₁₀H₈', '128.2', '5.16'] };
// [decomposition of 2 mol into the elements, published ΔH°f in kJ·mol⁻¹]
const DOUBLE_DECOMP = {
  'H₂O(l)': ['2H₂O(l) → 2H₂(g) + O₂(g)', '−285.8'], 'H₂O(g)': ['2H₂O(g) → 2H₂(g) + O₂(g)', '−241.8'], 'HF(g)': ['2HF(g) → H₂(g) + F₂(g)', '−273.3'],
  'HCl(g)': ['2HCl(g) → H₂(g) + Cl₂(g)', '−92.3'], 'HBr(g)': ['2HBr(g) → H₂(g) + Br₂(l)', '−36.3'], 'NO(g)': ['2NO(g) → N₂(g) + O₂(g)', '90.3'],
  'CO(g)': ['2CO(g) → 2C(s) + O₂(g)', '−110.5'], 'HI(g)': ['2HI(g) → H₂(g) + I₂(s)', '26.5'], 'NO₂(g)': ['2NO₂(g) → N₂(g) + 2O₂(g)', '33.2'],
  'CO₂(g)': ['2CO₂(g) → 2C(s) + 2O₂(g)', '−393.5'],
};
// Halides by family, most exothermic first: [formula, published ΔH°f in kJ·mol⁻¹]
const HALIDES = {
  silver: [['silver fluoride', 'AgF(s)', '−204.6'], ['silver chloride', 'AgCl(s)', '−127.1'], ['silver bromide', 'AgBr(s)', '−100.4'], ['silver iodide', 'AgI(s)', '−61.8']],
  sodium: [['sodium fluoride', 'NaF(s)', '−573.6'], ['sodium chloride', 'NaCl(s)', '−411.2'], ['sodium bromide', 'NaBr(s)', '−361.1'], ['sodium iodide', 'NaI(s)', '−287.8']],
  potassium: [['potassium chloride', 'KCl(s)', '−436.5'], ['potassium bromide', 'KBr(s)', '−393.8'], ['potassium iodide', 'KI(s)', '−327.9']],
};
const HAL = Object.fromEntries(Object.values(HALIDES).flatMap((fam) => fam.map(([n, f, h], i) => [n, { f, h, partners: fam.slice(i + 1) }])));
const HAL_FIRST = Object.keys(HAL).filter((n) => HAL[n].partners.length);
const halPartner = (v) => { const ps = HAL[v.a].partners; return ps[Number(v.k) % ps.length]; };
// [right, gaseous atoms, another compound, a compound plus O₂ (or its relative), the elements in words]
const FORM_CHOICES = {
  'NO₂': ['½N₂(g) + O₂(g) → NO₂(g)', 'N(g) + 2O(g) → NO₂(g)', '½N₂O₄(g) → NO₂(g)', 'NO(g) + ½O₂(g) → NO₂(g)', 'N₂(g) and O₂(g)'],
  'SO₂': ['S(s) + O₂(g) → SO₂(g)', 'S(g) + 2O(g) → SO₂(g)', 'SO₃(g) → SO₂(g) + ½O₂(g)', 'SO(g) + ½O₂(g) → SO₂(g)', 'S(s) and O₂(g)'],
  'CO₂': ['C(s) + O₂(g) → CO₂(g)', 'C(g) + 2O(g) → CO₂(g)', 'CaCO₃(s) → CaO(s) + CO₂(g)', 'CO(g) + ½O₂(g) → CO₂(g)', 'C(s) and O₂(g)'],
  'H₂O': ['H₂(g) + ½O₂(g) → H₂O(g)', '2H(g) + O(g) → H₂O(g)', 'H₂O₂(g) → H₂O(g) + ½O₂(g)', 'OH(g) + ½H₂(g) → H₂O(g)', 'H₂(g) and O₂(g)'],
  'NH₃': ['½N₂(g) + ³⁄₂H₂(g) → NH₃(g)', 'N(g) + 3H(g) → NH₃(g)', 'NH₄Cl(s) → NH₃(g) + HCl(g)', 'NH₂(g) + ½H₂(g) → NH₃(g)', 'N₂(g) and H₂(g)'],
  'CH₄': ['C(s) + 2H₂(g) → CH₄(g)', 'C(g) + 4H(g) → CH₄(g)', 'CH₃OH(l) + H₂(g) → CH₄(g) + H₂O(l)', 'CH₂(g) + H₂(g) → CH₄(g)', 'C(s) and H₂(g)'],
  'HCl': ['½H₂(g) + ½Cl₂(g) → HCl(g)', 'H(g) + Cl(g) → HCl(g)', 'NH₄Cl(s) → NH₃(g) + HCl(g)', 'H(g) + ½Cl₂(g) → HCl(g)', 'H₂(g) and Cl₂(g)'],
  'SO₃': ['S(s) + ³⁄₂O₂(g) → SO₃(g)', 'S(g) + 3O(g) → SO₃(g)', 'H₂SO₄(l) → SO₃(g) + H₂O(l)', 'SO₂(g) + ½O₂(g) → SO₃(g)', 'S(s) and O₂(g)'],
  CO: ['C(s) + ½O₂(g) → CO(g)', 'C(g) + O(g) → CO(g)', 'CO₂(g) → CO(g) + ½O₂(g)', 'COCl₂(g) → CO(g) + Cl₂(g)', 'C(s) and O₂(g)'],
};
// SQ-9: [equation with 2 mol of the fuel burning to CO₂(g) and H₂O(g), ΔH°f of the fuel, mol CO₂, mol H₂O]
const FUEL_G2 = {
  'C₂H₂': ['2C₂H₂(g) + 5O₂(g) → 4CO₂(g) + 2H₂O(g)', '227', 4, 2], 'C₂H₄': ['2C₂H₄(g) + 6O₂(g) → 4CO₂(g) + 4H₂O(g)', '52', 4, 4],
  'C₂H₆': ['2C₂H₆(g) + 7O₂(g) → 4CO₂(g) + 6H₂O(g)', '−85', 4, 6], 'C₃H₆': ['2C₃H₆(g) + 9O₂(g) → 6CO₂(g) + 6H₂O(g)', '20', 6, 6],
  'CH₃OH': ['2CH₃OH(g) + 3O₂(g) → 2CO₂(g) + 4H₂O(g)', '−201', 2, 4], 'C₂H₅OH': ['2C₂H₅OH(g) + 6O₂(g) → 4CO₂(g) + 6H₂O(g)', '−235', 4, 6],
};
// PQ-25: [name, formula, equation with 1 mol of the fuel burning to CO₂(g) and H₂O(l), published ΔH°f(g), mol CO₂, mol H₂O]
const FUEL_L1 = {
  ethylene: ['C₂H₄', 'C₂H₄(g) + 3O₂(g) → 2CO₂(g) + 2H₂O(l)', '52.3', 2, 2], methane: ['CH₄', 'CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(l)', '−74.6', 1, 2],
  propane: ['C₃H₈', 'C₃H₈(g) + 5O₂(g) → 3CO₂(g) + 4H₂O(l)', '−104.7', 3, 4], ethanol: ['C₂H₅OH', 'C₂H₅OH(g) + 3O₂(g) → 2CO₂(g) + 3H₂O(l)', '−234.8', 2, 3],
  formaldehyde: ['CH₂O', 'CH₂O(g) + O₂(g) → CO₂(g) + H₂O(l)', '−108.6', 1, 1], 'dimethyl ether': ['C₂H₆O', 'C₂H₆O(g) + 3O₂(g) → 2CO₂(g) + 3H₂O(l)', '−184.1', 2, 3],
  acetone: ['C₃H₆O', 'C₃H₆O(g) + 4O₂(g) → 3CO₂(g) + 3H₂O(l)', '−217.1', 3, 3],
};
// PQ-28: metal → [state of the element, published ΔH°f of the aqueous M²⁺ ion in kJ·mol⁻¹]
const M2PLUS = { Hg: ['l', '171.1'], Cu: ['s', '64.8'], Zn: ['s', '−153.9'], Cd: ['s', '−75.9'], Fe: ['s', '−89.1'], Pb: ['s', '−1.7'], Ni: ['s', '−54.0'], Sn: ['s', '−8.9'] };
// PQ-30: metal → published ΔH°f of the aqueous chloride MCl₂ (the guide's −641.6 for magnesium)
const MCL2 = { Mg: '−641.6', Zn: '−488.2', Fe: '−423.4', Ca: '−877.1', Mn: '−555.1' };
const hNum = (s) => Number(s.replace('−', '-'));
const cJ = (x) => `${sig(x, 2)} J·g⁻¹·°C⁻¹`;
const cJ3 = (x) => `${sig(x, 3)} J·g⁻¹·°C⁻¹`;
const gm = (x, n = 3) => `${sig(x, n)} g`;

const CLONES_T6 = {
  't6-first-law/SQ-1': { clone: {
    frame: 'What is the energy change for a system that releases {q} kJ of heat to its surroundings and has {w} kJ of work done on it?',
    slots: {
      q: { pool: ['100.', '150.', '200.', '250.', '300.', '350.', '400.'], why: 'Heat released, written to three significant figures like 100.; always larger than the work so the energy change stays negative as in the guide.' },
      w: { num: [15, 95, 0], why: 'Work done ON the system, a whole number of kJ below every heat value, so the signs (q negative, w positive) and the four sign traps are the guide\'s.' },
    },
    guide: { q: '100.', w: '25' },
    solve: (v) => {
      const q = Number(v.q), w = Number(v.w);
      return four(kJw(-q + w), [kJw(q + w), kJw(q - w), kJw(-q - w)],
        `Heat released: q = −${q} kJ. Work done on the system: w = +${w} kJ. ΔE = q + w = ${kJw(-q + w)}. The wrong choices flip the sign of q, of w, or of both.`);
    },
  } },
  't6-first-law/PQ-1': { clone: {
    frame: "If a system's internal energy increases by {dE} kJ after the addition of {q} kJ of energy as heat, what was the value of the work in the process?",
    slots: {
      dE: { num: [100, 300, 0], why: 'An increase in internal energy as a whole number of kJ, always below the heat added so the work stays negative as in the guide.' },
      q: { num: [310, 500, 0], why: 'Heat added to the system, above every internal energy increase, so w = ΔE − q is negative and the guide\'s four sign traps stay distinct.' },
    },
    guide: { dE: '250', q: '375' },
    solve: (v) => {
      const dE = Number(v.dE), q = Number(v.q);
      return four(kJw(dE - q), [kJw(q - dE), kJw(dE + q), kJw(-(dE + q))],
        `ΔE = q + w, so w = ΔE − q = ${dE} − ${q} = ${kJw(dE - q)}. The system did work on its surroundings. The wrong choices flip the sign of w or add ΔE and q instead of subtracting.`);
    },
  } },
  't6-first-law/PQ-2': { clone: {
    frame: 'If {q} kJ of energy is transferred to a system as heat while the system does {w} kJ of work, what will be the change in internal energy of the system after the processes are complete?',
    slots: {
      q: { num: [100, 500, 0], why: 'Heat absorbed, a whole number of kJ above every work value so the energy change stays positive as in the guide.' },
      w: { num: [10, 90, 0], why: 'Work done BY the system (w negative), a whole number of kJ, the same sign trap as the guide.' },
    },
    guide: { q: '345', w: '42' },
    solve: (v) => {
      const q = Number(v.q), w = Number(v.w);
      return four(kJw(q - w), [kJw(-(q - w)), kJw(-(q + w)), kJw(q + w)],
        `q = +${q} kJ (heat into the system) and w = −${w} kJ (work done by the system). ΔE = q + w = ${q} − ${w} = ${kJw(q - w)}. The wrong choices flip the sign of ΔE or add the work instead of subtracting it.`);
    },
  } },

  't6-specific-heat/SQ-2': { clone: {
    frame: 'One-gram samples of {hi} and {lo}, originally at room temperature, reach equilibrium after being placed in 200 mL of boiling water. Which statement is correct?\nSpecific heat / J·g⁻¹·K⁻¹: {hi} {chi} · {lo} {clo}',
    slots: {
      hi: { pool: Object.keys(HEAT_PAIRS), why: 'The metal with the higher specific heat, listed first as carbon is; the pair always has clearly different values so the lower-specific-heat sample absorbs less energy.' },
      lo: { from: (v) => HEAT_PAIRS[v.hi][0], why: 'The partner with the clearly lower specific heat, as copper is to carbon.' },
      chi: { from: (v) => HEAT_PAIRS[v.hi][1], why: 'The first metal\'s specific heat as the guide prints it.' },
      clo: { from: (v) => HEAT_PAIRS[v.hi][2], why: 'The second metal\'s specific heat as the guide prints it.' },
    },
    guide: { hi: 'carbon', lo: 'copper', chi: '0.709', clo: '0.385' },
    solve: (v) => four(`${cap(v.lo)} would absorb less energy than ${v.hi} and attain the same final temperature as ${v.hi}.`,
      [`${cap(v.lo)} would absorb the same amount of energy as ${v.hi} and attain the same final temperature as ${v.hi}.`, `${cap(v.lo)} would absorb the same amount of energy as ${v.hi} and attain a higher final temperature than ${v.hi}.`, `${cap(v.lo)} would absorb more energy than ${v.hi} and attain the same final temperature as ${v.hi}.`],
      `Both samples end at the temperature of the boiling water: same mass, same ΔT. q = mcΔT, so ${v.lo}, with the lower specific heat (${v.clo}), absorbs less energy than ${v.hi}.`),
  } },
  't6-specific-heat/PQ-3': { clone: {
    frame: 'Two metal samples, of the same mass and initially at 25.0 °C, are heated so that each metal receives the same amount of thermal energy. Which metal will have the highest final temperature?\nSpecific heat / J·g⁻¹·K⁻¹: X {cx} · Z {cz}',
    slots: {
      cx: { num: [0.100, 1.000, 3], why: 'A specific heat to three decimals, as 0.350 is; either metal may have the lower value, so the method (the lower c gets hotter) is the guide\'s.' },
      cz: { num: [0.100, 1.000, 3], why: 'A second specific heat to three decimals, as 0.895 is; pairs closer than 0.1 are skipped so the lower one is clear.' },
    },
    guide: { cx: '0.350', cz: '0.895' },
    solve: (v) => {
      const x = Number(v.cx), z = Number(v.cz);
      if (Math.abs(x - z) < 0.1) return null;
      const hi = x < z ? 'X' : 'Z';
      return four(hi, [hi === 'X' ? 'Z' : 'X', 'Both will have the same final temperature.', 'It cannot be determined.'],
        `ΔT = q ÷ (mc). Same q and m, so the metal with the lower specific heat (${hi === 'X' ? v.cx : v.cz}) changes temperature more and ends with the higher final temperature: ${hi}.`);
    },
  } },
  't6-specific-heat/PQ-4': { clone: {
    frame: 'When a cold block of {metal} at 0 °C is placed in room temperature water at {Tw} °C in an insulated cup, the water and the {metal} end up at a final temperature of {Tf} °C. Assuming there was no heat loss to the surroundings, which statement best describes the energy exchanged in this process?',
    slots: {
      metal: { pool: ['aluminum', 'copper', 'iron', 'lead', 'silver', 'zinc', 'nickel', 'tin'], why: 'Any common metal: the energy-conservation answer does not depend on which metal it is.' },
      Tw: { pool: ['20', '21', '22', '23', '24', '25'], why: 'A room-temperature water value in whole degrees, as 21 is.' },
      Tf: { from: (v) => String(Number(v.Tw) - 2), why: 'A final temperature two degrees below the water\'s start, as 19 is for 21, so it lies between the block\'s and the water\'s temperatures.' },
    },
    guide: { metal: 'aluminum', Tw: '21', Tf: '19' },
    solve: (v) => four(`The block of ${v.metal} gained the energy that the water lost.`,
      [`The block of ${v.metal} lost the energy that the water gained.`, `The block of ${v.metal} gained less energy compared to the energy lost by the water.`, `The block of ${v.metal} gained more energy compared to the energy lost by the water.`],
      `Heat flows from the warmer water to the colder ${v.metal}, and in an insulated cup energy is conserved: the ${v.metal} gains exactly what the water loses, even though their temperature changes differ.`),
  } },

  't6-calorimetry/SQ-3': { clone: {
    frame: 'A {mM} g sample of {metal} is heated to {TiM} °C and then added to {mW} g of water at {TiW} °C in an insulated calorimeter. At thermal equilibrium, the temperature of the system was measured as {Tf} °C. What is the specific heat of {metal}?\nSpecific heat / J·g⁻¹·°C⁻¹: H₂O(l) 4.184',
    slots: {
      metal: { pool: Object.keys(SPEC), why: 'A metal whose real specific heat is on a table, as silver is; the final temperature below is built from it so the numbers stay physically consistent.' },
      mM: { num: [10.0, 50.0, 1], why: 'The metal sample mass in grams to one decimal, as 10.0 g is.' },
      TiM: { num: [85.0, 100.0, 1], why: 'A hot start close to boiling, as 100.0 °C is.' },
      mW: { num: [20.0, 50.0, 1], why: 'The water mass in grams to one decimal, as 20.0 g is.' },
      TiW: { num: [20.0, 25.0, 1], why: 'A room-temperature water start, as 23.0 °C is.' },
      Tf: { from: (v) => { const c = SPEC[v.metal]; const t = (Number(v.mM) * c * Number(v.TiM) + Number(v.mW) * 4.184 * Number(v.TiW)) / (Number(v.mM) * c + Number(v.mW) * 4.184); return (Math.round(t * 2) / 2).toFixed(1); }, why: 'The equilibrium temperature of that metal and that water, rounded to the nearest half degree as the guide\'s 25.0 °C is, so the data are consistent with the real specific heat.' },
    },
    guide: { mM: '10.0', metal: 'silver', TiM: '100.0', mW: '20.0', TiW: '23.0', Tf: '25.0' },
    solve: (v) => {
      const [mM, TiM, mW, TiW, Tf] = [v.mM, v.TiM, v.mW, v.TiW, v.Tf].map(Number);
      const dW = Tf - TiW, dM = TiM - Tf;
      if (dW < 1.5 || dM < 20) return null;
      const c = (mW * 4.184 * dW) / (mM * dM);
      return four(cJ(c), [cJ(c / 4.184), cJ((mM * dM) / (mW * 4.184 * dW)), cJ((mW * 4.184) / mM)],
        `Heat gained by the water = ${v.mW} × 4.184 × (${v.Tf} − ${v.TiW}) = ${sig(mW * 4.184 * dW, 3)} J. The ${v.metal} lost the same: c = ${sig(mW * 4.184 * dW, 3)} ÷ [${v.mM} × (${v.TiM} − ${v.Tf})] = ${cJ(c)}.\n${cJ(c / 4.184)} divides by the specific heat of water; ${cJ((mM * dM) / (mW * 4.184 * dW))} inverts the ratio; ${cJ((mW * 4.184) / mM)} uses the water's temperature change for the metal.`);
    },
  } },
  't6-calorimetry/PQ-5': { clone: {
    frame: 'A piece of {metal} is heated to {TiM} °C and then placed in an insulated vessel containing {mW} g of water at {TiW} °C. When the system comes to equilibrium the temperature of the system is {Tf} °C. What is the mass (in g) of the {metal}? Assume no heat is lost to the surroundings.\nSpecific heat / J·g⁻¹·K⁻¹: {metal} {c} · water 4.184',
    slots: {
      metal: { pool: Object.keys(SPEC_S), why: 'A metal with a tabulated specific heat, as iron is.' },
      TiM: { num: [90.0, 100.0, 1], why: 'A hot start, as 95.0 °C is.' },
      mW: { pool: ['100.', '150.', '200.', '250.', '300.'], why: 'The water mass written to three significant figures with a final point, as 250. g is.' },
      TiW: { pool: ['20.0', '22.0', '25.0'], why: 'A room-temperature water start to one decimal, as 25.0 °C is.' },
      Tf: { num: [30.0, 45.0, 1], why: 'An equilibrium temperature above the water\'s start and below the metal\'s, as 35.0 °C is.' },
      c: { from: (v) => SPEC_S[v.metal], why: 'The metal\'s specific heat to three decimals, as 0.450 is.' },
    },
    guide: { metal: 'iron', TiM: '95.0', mW: '250.', TiW: '25.0', Tf: '35.0', c: '0.450' },
    solve: (v) => {
      const [TiM, mW, TiW, Tf, c] = [v.TiM, v.mW, v.TiW, v.Tf, v.c].map(Number);
      const dW = Tf - TiW, dM = TiM - Tf;
      const m = (mW * 4.184 * dW) / (c * dM);
      if (m < 5 || m > 900) return null;
      return four(gm(m), [gm((mW * c * dW) / (4.184 * dM)), gm((mW * dW) / dM), gm((mW * 4.184 * TiW) / (c * TiM))],
        `q(water) = ${sig(mW, 3)} × 4.184 × (${v.Tf} − ${v.TiW}) = ${sig(mW * 4.184 * dW, 4)} J. The ${v.metal} lost that much: m = ${sig(mW * 4.184 * dW, 4)} ÷ (${v.c} × (${v.TiM} − ${v.Tf})) = ${gm(m)}.\n${gm((mW * c * dW) / (4.184 * dM))} swaps the two specific heats; ${gm((mW * dW) / dM)} ignores the specific heats; ${gm((mW * 4.184 * TiW) / (c * TiM))} uses the starting temperatures instead of the temperature changes.`);
    },
  } },
  't6-calorimetry/PQ-6': { clone: {
    frame: 'When a {mM} g sample of an alloy at {TiM} °C is dropped into {mW} g of water at {TiW} °C, the final temperature is {Tf} °C. What is the specific heat of the alloy?\nSpecific heat / J·g⁻¹·°C⁻¹: H₂O(l) 4.184',
    slots: {
      mM: { num: [25.0, 75.0, 1], why: 'The alloy mass in grams to one decimal, as 45.0 g is.' },
      TiM: { pool: ['100.0', '95.0', '90.0'], why: 'A hot start in the guide\'s 100.0 °C style.' },
      mW: { pool: ['100.0', '150.0', '200.0', '50.0'], why: 'The water mass to one decimal, as 100.0 g is.' },
      TiW: { pool: ['25.0', '22.0', '20.0'], why: 'A room-temperature water start, as 25.0 °C is.' },
      Tf: { num: [30.0, 45.0, 1], why: 'A final temperature between the two starting temperatures, as 37.0 °C is.' },
    },
    guide: { mM: '45.0', TiM: '100.0', mW: '100.0', TiW: '25.0', Tf: '37.0' },
    solve: (v) => {
      const [mM, TiM, mW, TiW, Tf] = [v.mM, v.TiM, v.mW, v.TiW, v.Tf].map(Number);
      const dW = Tf - TiW, dM = TiM - Tf;
      const c = (mW * 4.184 * dW) / (mM * dM);
      if (c < 0.15 || c > 2.0) return null;
      return four(cJ3(c), [cJ3(c / 4.184), cJ3((mM * 4.184 * dM) / (mW * dW)), cJ3((mW * 4.184 * dM) / (mM * dW))],
        `q(water) = ${v.mW} × 4.184 × ${sig(dW, 3)} = ${sig(mW * 4.184 * dW, 4)} J. c(alloy) = ${sig(mW * 4.184 * dW, 4)} ÷ (${v.mM} × ${sig(dM, 3)}) = ${cJ3(c)}.\n${cJ3(c / 4.184)} divides by the specific heat of water; the other two wrong choices swap the temperature changes (and the masses) between the alloy and the water.`);
    },
  } },
  't6-calorimetry/PQ-7': { clone: {
    frame: 'When {q} J of energy are added to a sample of {metal} that is initially at {T1} °C, the temperature rises to {T2} °C. What is the volume of the sample?\nData for {Metal}, {sym}: specific heat {c} J·g⁻¹·°C⁻¹ · density {d} g·cm⁻³',
    slots: {
      metal: { pool: Object.keys(GAL), why: 'A metal with a tabulated specific heat and density, as gallium is: the route is energy to mass to volume.' },
      Metal: { from: (v) => cap(v.metal), why: 'The same metal name capitalized, as the guide\'s data line writes Gallium.' },
      sym: { from: (v) => GAL[v.metal][0], why: 'The metal\'s symbol.' },
      c: { from: (v) => GAL[v.metal][1], why: 'The specific heat as printed in the metal\'s data line.' },
      d: { from: (v) => GAL[v.metal][2], why: 'The density as printed in the metal\'s data line.' },
      q: { num: [40.0, 99.99, 2], why: 'An energy in joules written to four significant figures, as 68.00 J is.' },
      T1: { pool: ['20.0', '25.0'], why: 'A room-temperature start, as 25.0 °C is.' },
      T2: { num: [30.0, 50.0, 1], why: 'A final temperature above the start, so the temperature change is positive as in the guide.' },
    },
    guide: { q: '68.00', metal: 'gallium', T1: '25.0', T2: '38.0', Metal: 'Gallium', sym: 'Ga', c: '0.372', d: '5.904' },
    solve: (v) => {
      const [q, T1, T2, c, d] = [v.q, v.T1, v.T2, v.c, v.d].map(Number);
      const m = q / (c * (T2 - T1)), V = m / d, cm3 = (x) => `${sig(x, 3)} cm³`;
      return four(cm3(V), [cm3(m), cm3((q * c) / d), cm3(V * (T2 - T1))],
        `m = q ÷ (cΔT) = ${v.q} ÷ (${v.c} × ${sig(T2 - T1, 3)}) = ${sig(m, 3)} g. V = m ÷ d = ${sig(m, 3)} ÷ ${v.d} = ${cm3(V)}.\n${cm3(m)} stops at the mass; ${cm3((q * c) / d)} multiplies by the specific heat instead of dividing by c × ΔT; ${cm3(V * (T2 - T1))} multiplies the volume by the temperature change.`);
    },
  } },
  't6-calorimetry/PQ-8': { clone: {
    frame: 'A student mixes 100 mL of {c} M {base} with 100 mL of {c} M {acid} in a Styrofoam® cup and observes a temperature increase of ΔT₁. When she repeats the experiment using {V} mL of each solution, she observes a temperature change of ΔT₂. If no heat is lost to the surroundings or absorbed by the Styrofoam® cup, what is the relationship between ΔT₁ and ΔT₂?',
    slots: {
      c: { pool: ['0.50', '0.25', '1.0'], why: 'A concentration used for both solutions, so they still neutralize each other exactly.' },
      base: { pool: Object.keys(BASE_ACID), why: 'A strong base, as NaOH is: a one-to-one neutralization with a strong acid.' },
      acid: { from: (v) => BASE_ACID[v.base], why: 'A strong monoprotic acid that neutralizes that base one to one, as HCl does NaOH.' },
      V: { pool: ['200', '400', '500', '800'], why: 'A whole-number multiple of the 100 mL, so doubling-type scaling is exact: the temperature change stays the same, as in the guide.' },
    },
    guide: { c: '0.50', base: 'NaOH', acid: 'HCl', V: '200' },
    solve: (v) => {
      const k = Number(v.V) / 100;
      return four('ΔT₂ = ΔT₁', [`ΔT₂ = ${k * k}ΔT₁`, `ΔT₂ = ${k}ΔT₁`, `ΔT₂ = ${1 / k}ΔT₁`],
        `Using ${v.V} mL of each solution reacts ${k} times as many moles, releasing ${k} times the heat, but there is also ${k} times the mass of solution to warm. ΔT = q ÷ (mc) is unchanged: ΔT₂ = ΔT₁.`);
    },
  } },

  't6-thermo-stoich/SQ-4': { clone: {
    frame: 'What mass of Cl₂(g) is needed to release {q} kJ of energy as heat during the reaction of {el} and chlorine gas?\n{eq}    ΔH°rxn = −{dH} kJ·mol⁻¹',
    slots: {
      q: { num: [20.0, 90.0, 1], why: 'Heat released in kJ to one decimal, as 45.2 kJ is; the route is kJ to moles of reaction to moles of Cl₂ to grams.' },
      el: { pool: Object.keys(CHLORIDES), why: 'An element that forms its liquid tetrachloride from 2 mol of Cl₂, as carbon does, so the equation keeps the 2 Cl₂ trap.' },
      eq: { from: (v) => CHLORIDES[v.el][0], why: 'The formation equation of that tetrachloride from its element and two Cl₂(g).' },
      dH: { from: (v) => CHLORIDES[v.el][1], why: 'The standard enthalpy of formation of that tetrachloride (a published value), written to one decimal like the guide\'s 135.4.' },
    },
    guide: { q: '45.2', el: 'carbon', eq: 'C(s) + 2Cl₂(g) → CCl₄(l)', dH: '135.4' },
    solve: (v) => {
      const q = Number(v.q), dH = Number(v.dH), n = q / dH;
      const g = (x, k) => `${sig(x, k)} g`;
      return four(g(2 * n * 70.90, 3), [g(2 * n, 2), g(n * 70.90, 3), g(n * 35.45, 3)],
        `${v.q} ÷ ${v.dH} = ${sig(n, 3)} mol of reaction. Each uses 2 mol Cl₂: ${sig(2 * n, 3)} mol × 70.90 g·mol⁻¹ = ${g(2 * n * 70.90, 3)}.\n${g(2 * n, 2)} stops at moles; ${g(n * 70.90, 3)} forgets the 2 Cl₂ per reaction; ${g(n * 35.45, 3)} also uses the atomic mass of chlorine.`);
    },
  } },
  't6-thermo-stoich/PQ-9': { clone: {
    frame: 'Iron can be converted to Fe₂O₃ according to the reaction below. How much heat (in kJ) is required to convert {m} g of iron to Fe₂O₃?\n2Fe(s) + 3CO(g) → Fe₂O₃(s) + 3CO₂(g)    ΔH = {dH} kJ·mol⁻¹',
    slots: {
      m: { num: [10.0, 40.0, 1], why: 'Mass of iron in grams to three significant figures, as 10.5 g is; the route is grams to moles of Fe to moles of reaction (÷2) to kJ.' },
      dH: { num: [24.0, 29.9, 1], why: 'A positive reaction enthalpy to one decimal close to the guide\'s 26.8, because the reaction is fixed and its enthalpy is a property of it.' },
    },
    guide: { m: '10.5', dH: '26.8' },
    solve: (v) => {
      const m = Number(v.m), dH = Number(v.dH), nFe = m / 55.85;
      return four(kj(nFe / 2 * dH), [kj(nFe * dH), kj(dH / 2), kj((m / 159.69) * dH)],
        `${v.m} g ÷ 55.85 g·mol⁻¹ = ${sig(nFe, 3)} mol Fe ÷ 2 (its coefficient) = ${sig(nFe / 2, 3)} mol of reaction × ${v.dH} kJ = ${kj(nFe / 2 * dH)}.\n${kj(nFe * dH)} forgets to divide by 2; ${kj(dH / 2)} ignores the mass; ${kj((m / 159.69) * dH)} uses the molar mass of Fe₂O₃ instead of Fe.`);
    },
  } },
  't6-thermo-stoich/PQ-10': { clone: {
    frame: 'A {n}-mol sample of {sub} reacted completely according to the reaction shown, and {q} kJ of heat was released. What is ΔH° for this reaction?\n{eq}',
    slots: {
      n: { num: [0.150, 0.500, 3], why: 'Moles of the substance to three decimals, as 0.152 is.' },
      sub: { pool: Object.keys(TWO_MOL), why: 'A substance whose equation is written with a coefficient of 2, as CH₂O₂ is, so the per-mole value must be doubled.' },
      q: { from: (v) => sig(Number(v.n) * TWO_MOL_HEAT[v.sub], 3), why: 'Heat released in kJ to three significant figures, as 38.7 is: the moles times the published heat of combustion per mole of that substance, so ΔH° comes out true to the substance (the guide\'s 0.152 × 254.6 = 38.7).' },
      eq: { from: (v) => TWO_MOL[v.sub], why: 'The balanced combustion equation of that substance, written with 2 mol of it as in the guide.' },
    },
    guide: { n: '0.152', sub: 'CH₂O₂', q: '38.7', eq: '2CH₂O₂ + O₂ → 2CO₂ + 2H₂O' },
    solve: (v) => {
      const n = Number(v.n), q = Number(v.q), per = q / n, X = 2 * per, e3 = 10 ** (Math.floor(Math.log10(per)) - 2), t = Math.round(Math.floor(per / e3 + 1e-9) * e3);
      const f = (x) => `${x < 0 ? '−' : ''}${sig(Math.abs(x), 3)} kJ·mol⁻¹`;
      return four(f(-X), [f(X), `${t} kJ·mol⁻¹`, `−${t} kJ·mol⁻¹`],
        `${v.q} kJ ÷ ${v.n} mol = ${sig(per, 3)} kJ per mole of ${v.sub}. The equation has 2 mol, so ${f(X)} per reaction as written; heat was released, so ΔH° = ${f(-X)}.\nThe wrong choices keep the per-mole value (${t}) with either sign or give the right size with a positive sign.`);
    },
  } },

  't6-bomb/SQ-5': { clone: {
    frame: 'What mass of {name}, {f}, must be burned in a bomb calorimeter to raise its temperature by {dT} °C?\nΔH_combustion({f}) −{dH} kJ·g⁻¹ · calorimeter constant {C} kJ·°C⁻¹',
    slots: {
      name: { pool: Object.keys(FUEL_G), why: 'A liquid fuel with a tabulated heat of combustion per gram, as benzene is.' },
      f: { from: (v) => FUEL_G[v.name][0], why: 'The formula of that fuel, with its state.' },
      dT: { num: [5, 40, 0], why: 'A whole-number temperature rise, as 15 °C is.' },
      dH: { from: (v) => FUEL_G[v.name][1], why: 'The heat of combustion per gram of that fuel (a published value), to three significant figures like 41.9.' },
      C: { num: [1.000, 9.999, 3], why: 'A calorimeter constant to four significant figures, as 1.259 is.' },
    },
    guide: { name: 'benzene', f: 'C₆H₆(l)', dT: '15', dH: '41.9', C: '1.259' },
    solve: (v) => {
      const dT = Number(v.dT), dH = Number(v.dH), C = Number(v.C), heat = C * dT;
      const g = (x) => `${sig(x, 2)} g`;
      return four(g(heat / dH), [g(dH / heat), `${sig(heat, 2)} g`, g((dH * dT) / C)],
        `Heat needed = ${v.C} kJ·°C⁻¹ × ${v.dT} °C = ${sig(heat, 3)} kJ. Each gram releases ${v.dH} kJ: ${sig(heat, 3)} ÷ ${v.dH} = ${g(heat / dH)}.\n${g(dH / heat)} inverts the division; ${sig(heat, 2)} is the heat in kJ; ${g((dH * dT) / C)} swaps the two constants.`);
    },
  } },
  't6-bomb/PQ-11': { clone: {
    frame: 'A {m} g sample of NH₄NO₃ is decomposed in a bomb calorimeter. The temperature increases by {dT} °C. What is the molar heat of decomposition of NH₄NO₃?\nNH₄NO₃ 80.0 g·mol⁻¹ · calorimeter constant {C} kJ·°C⁻¹',
    slots: {
      m: { num: [0.80, 3.00, 2], why: 'Sample mass in grams to three significant figures, as 1.00 g is.' },
      dT: { num: [3.00, 9.99, 2], why: 'A temperature rise to three significant figures, as 6.12 °C is.' },
      C: { num: [1.00, 2.50, 2], why: 'A calorimeter constant to three significant figures, as 1.23 is.' },
    },
    guide: { m: '1.00', dT: '6.12', C: '1.23' },
    ownDistractors: 'The guide\'s choice 164 kJ·mol⁻¹ follows no rule found from its numbers; versions use the positive sign of the right answer beside the guide\'s other two mistakes (the constant divided instead of multiplied; the heat in kJ with no conversion to moles).',
    solve: (v) => {
      const m = Number(v.m), dT = Number(v.dT), C = Number(v.C), heat = C * dT, mol = m / 80.0, H = heat / mol;
      // One substance has one molar heat: keep versions near the guide's 602 so the same salt never shows four different values.
      if (H < 540 || H > 660) return null;
      const f = (x) => `${x < 0 ? '−' : ''}${sig(Math.abs(x), 3)} kJ·mol⁻¹`;
      return four(f(-H), [f(-(dT / C) * 80.0 / m), f(heat), f(H)],
        `Heat absorbed by the calorimeter = ${v.C} × ${v.dT} = ${sig(heat, 3)} kJ, released by ${v.m} g ÷ 80.0 = ${sig(mol, 3)} mol. ΔH = −${sig(heat, 3)} ÷ ${sig(mol, 3)} = ${f(-H)}.\n${f(-(dT / C) * 80.0 / m)} divides by the calorimeter constant instead of multiplying; ${f(heat)} stops at the heat in kJ; ${f(H)} drops the sign (heat was released).`);
    },
  } },
  't6-bomb/PQ-12': { clone: {
    frame: 'A {m} g sample of {name}, {f}, is burned in a bomb calorimeter, the temperature of the calorimeter rises by {dT} °C. What is the heat capacity of the calorimeter?\n{f}(s) {M} g·mol⁻¹ · ΔH_combustion −{dH}×10³ kJ·mol⁻¹',
    slots: {
      m: { num: [0.50, 2.00, 2], why: 'Sample mass in grams to three significant figures, as 1.00 g is.' },
      name: { pool: Object.keys(SOLID_FUEL), why: 'A solid whose heat of combustion is tabulated, as glucose is; the route is grams to moles to kJ to kJ per °C.' },
      f: { from: (v) => SOLID_FUEL[v.name][0], why: 'The formula of that solid.' },
      dT: { num: [3.00, 15.00, 2], why: 'A temperature rise to three significant figures, as 9.40 °C is.' },
      M: { from: (v) => SOLID_FUEL[v.name][1], why: 'The molar mass of that solid as the guide prints it (one decimal).' },
      dH: { from: (v) => SOLID_FUEL[v.name][2], why: 'The heat of combustion of that solid (a published value) in thousands of kJ, to three significant figures like 2.83.' },
    },
    guide: { m: '1.00', name: 'glucose', f: 'C₆H₁₂O₆', dT: '9.40', M: '180.2', dH: '2.83' },
    solve: (v) => {
      const m = Number(v.m), dT = Number(v.dT), M = Number(v.M), H = Number(v.dH) * 1000, heat = (m / M) * H, C = heat / dT;
      const u = (x) => `${x < 0 ? '−' : ''}${sig(Math.abs(x), 3)} kJ·°C⁻¹`;
      return four(u(C), [u(-C), u(H / dT), u(-H / dT)],
        `${v.m} g ÷ ${v.M} = ${sig(m / M, 3)} mol × ${Math.round(H)} kJ·mol⁻¹ = ${sig(heat, 3)} kJ released. C = ${sig(heat, 3)} ÷ ${v.dT} = ${u(C)} (positive: a heat capacity).\n${u(H / dT)} forgets to convert grams to moles; the negative choices carry the sign of the heat released.`);
    },
  } },

  't6-formation-def/SQ-6': { clone: {
    frame: 'What is ΔH°f for {x}(g)?\n2{x}(g) → H₂(g) + {y}    ΔH°rxn',
    slots: {
      x: { pool: ['HF', 'HCl', 'HBr', 'HI'], why: 'A hydrogen halide gas: the reaction is 2 mol decomposing into H₂ and the halogen, so ΔH°f = ½(−ΔH°rxn) as for HF.' },
      y: { from: (v) => ({ HF: 'F₂(g)', HCl: 'Cl₂(g)', HBr: 'Br₂(l)', HI: 'I₂(s)' })[v.x], why: 'The halogen in its standard state, which follows the hydrogen halide.' },
    },
    guide: { x: 'HF', y: 'F₂(g)' },
    explain: (v) => `The reaction as written makes 2 mol of ${v.x} disappear, so it is the formation of ${v.x} reversed and doubled: ΔH°rxn = −2ΔH°f. Then ΔH°f = ½(−ΔH°rxn).`,
  } },
  't6-formation-def/PQ-13': { clone: {
    frame: 'The molar enthalpy of formation for {sub} is {hf} kJ·mol⁻¹. Which expression describes the enthalpy change for the reaction?\n{eq}    ΔH° = ?',
    slots: {
      sub: { pool: Object.keys(DOUBLE_DECOMP), why: 'A compound whose decomposition into its elements is written with 2 mol of it, as for 2H₂O(l), so the answer stays −2(ΔH°f).' },
      hf: { from: (v) => DOUBLE_DECOMP[v.sub][1], why: 'The published molar enthalpy of formation of that compound.' },
      eq: { from: (v) => DOUBLE_DECOMP[v.sub][0], why: 'Two moles of that compound decomposing into its elements in their standard states.' },
    },
    guide: { sub: 'H₂O(l)', hf: '−285.8', eq: '2H₂O(l) → 2H₂(g) + O₂(g)' },
    explain: (v) => `The reaction is the formation of ${v.sub} reversed (flip the sign) and doubled (2 mol): ΔH° = −2 × ΔH°f = ${kjm(-2 * Number(v.hf.replace('−', '-')), 1)}.`,
  } },
  't6-formation-def/PQ-14': { clone: {
    frame: 'The standard enthalpy change for the formation of {a} from its elements is ____ than the enthalpy change for the formation of {b}.\nΔH°f / kJ·mol⁻¹: {fa} {va} · {fb} {vb}',
    slots: {
      a: { pool: HAL_FIRST, why: 'A halide with a less exothermic halide of the same metal below it in the family, as silver chloride has silver bromide, so the first is always the more exothermic.' },
      k: { choice: true, pool: ['0', '1', '2'], why: 'Picks which less exothermic halide of the same metal is the partner; used only to choose b.' },
      b: { from: (v) => halPartner(v)[0], why: 'The partner halide of the same metal, with a less negative ΔH°f than the first, as silver bromide is.' },
      fa: { from: (v) => HAL[v.a].f, why: 'The formula with state of the first compound.' },
      va: { from: (v) => HAL[v.a].h, why: 'Its published ΔH°f, negative.' },
      fb: { from: (v) => halPartner(v)[1], why: 'The formula with state of the partner.' },
      vb: { from: (v) => halPartner(v)[2], why: 'Its published ΔH°f, negative and less negative than the first.' },
    },
    guide: { a: 'silver chloride', k: '0', b: 'silver bromide', fa: 'AgCl(s)', va: '−127.1', fb: 'AgBr(s)', vb: '−100.4' },
    solve: (v) => {
      const p = halPartner(v);
      return four('more exothermic', ['less exothermic', 'more endothermic', 'less endothermic'],
        `Both are negative (exothermic); ${HAL[v.a].f} (${HAL[v.a].h}) is more negative than ${p[1]} (${p[2]}), so forming ${v.a} is more exothermic.`);
    },
  } },

  't6-formation-rxn/SQ-7': { clone: null, cloneWhy: 'The two given equations and the answer set belong to sulfur: SO₂ splitting into S and O₂, and 2SO₂ with O₂ making 2SO₃. No other element has a dioxide and a trioxide that are both gases in this exact pattern, so a substituted version would name chemistry that does not exist; the guide question stays as the only one.' },
  't6-formation-rxn/PQ-15': { clone: {
    frame: 'Which reaction represents ΔH°f for {ox}(s)?',
    slots: {
      ox: { pool: ['Al₂O₃', 'Fe₂O₃', 'Cr₂O₃', 'B₂O₃', 'Ga₂O₃', 'Sc₂O₃', 'In₂O₃', 'La₂O₃', 'Bi₂O₃', 'Sb₂O₃'], why: 'A solid metal(III) oxide M₂O₃, which has the same formation reaction shape as Al₂O₃, so the doubled, atomic and wrong-formula traps stay.' },
      el: { choice: true, from: (v) => v.ox.replace('₂O₃', ''), why: 'The element symbol, used only to write the four equations.' },
    },
    guide: { ox: 'Al₂O₃', el: 'Al' },
    solve: (v) => {
      const e = v.el, o = v.ox;
      return {
        right: `2${e}(s) + ³⁄₂O₂(g) → ${o}(s)`,
        wrong: [`4${e}(s) + 3O₂(g) → 2${o}(s)`, `2${e}(s) + 3O(g) → ${o}(s)`, `${e}₂(s) + O₃(g) → ${o}(s)`],
        explanation: `A formation reaction makes exactly 1 mol of ${o} from its elements in their standard states: 2 ${e}(s) and ³⁄₂ O₂(g). The doubled equation makes 2 mol, O(g) is not the standard state of oxygen, and ${e}₂ and O₃ are not the elements as they exist.`,
      };
    },
  } },
  't6-formation-rxn/PQ-16': { clone: {
    frame: 'The standard enthalpy of formation, ΔH°f, for {x}(g) is the enthalpy change for which reaction?',
    slots: {
      x: { pool: Object.keys(FORM_CHOICES), why: 'A small gaseous compound, as NO₂ is; each has one reaction from its elements in standard states and three tempting wrong ones of the guide\'s kinds (gaseous atoms, another compound, a compound plus O₂).' },
    },
    guide: { x: 'NO₂' },
    solve: (v) => {
      const [right, atoms, other, plus, why] = FORM_CHOICES[v.x];
      return { right, wrong: [atoms, other, plus], explanation: `A formation reaction makes 1 mol of ${v.x} from its elements in their standard states: ${why}. Gaseous atoms are not standard states, and a reaction starting from another compound is not a formation reaction.` };
    },
  } },

  't6-hess/SQ-8': { clone: {
    frame: 'Given this thermochemical data, what is ΔH°rxn for CO(g) + ½O₂(g) → CO₂(g)?\nC(s) + O₂(g) → CO₂(g)    ΔH° = −{a} kJ·mol⁻¹\n2C(s) + O₂(g) → 2CO(g)    ΔH° = −{b} kJ·mol⁻¹',
    slots: {
      a: { num: [380, 410, 0], why: 'The enthalpy of burning carbon to CO₂ as a whole number of kJ, always the larger of the two so the steps (keep 1, reverse and halve 2) and the signs are the guide\'s.' },
      b: { num: [200, 240, 0], why: 'The enthalpy of making 2 mol of CO, a whole number of kJ, always smaller than the first.' },
    },
    guide: { a: '394', b: '221' },
    solve: (v) => {
      const a = Number(v.a), b = Number(v.b);
      return four(kjm(-a + b / 2), [kjm(-a - b), kjm(-a + b), kjm(a - b)],
        `Keep equation 1 (−${a}). Reverse and halve equation 2 to put CO on the left: CO → C + ½O₂, +${b / 2}. Sum: −${a} + ${b / 2} = ${-a + b / 2} ≈ ${kjm(-a + b / 2)}.\nThe other choices add the equations as given, forget to halve, or flip the sign of the whole result.`);
    },
  } },
  't6-hess/PQ-17': { clone: {
    frame: 'What is the standard enthalpy change for the reaction 2NH₃(g) → N₂H₄(l) + H₂(g)?\nN₂H₄(l) + O₂(g) → N₂(g) + 2H₂O(g)    ΔH°₁ = −{a} kJ·mol⁻¹\n2H₂(g) + O₂(g) → 2H₂O(g)    ΔH°₂ = −{b} kJ·mol⁻¹\nN₂(g) + 3H₂(g) → 2NH₃(g)    ΔH°₃ = −{c} kJ·mol⁻¹',
    slots: {
      a: { num: [500, 600, 0], why: 'The combustion enthalpy of hydrazine, a whole number of kJ near the guide\'s 543.' },
      b: { num: [450, 500, 0], why: 'The enthalpy of making 2 mol of water vapour, a whole number of kJ near the guide\'s 484.' },
      c: { num: [70, 110, 0], why: 'The enthalpy of making 2 mol of ammonia, a whole number of kJ near the guide\'s 92.' },
    },
    guide: { a: '543', b: '484', c: '92' },
    solve: (v) => {
      const A = Number(v.a), B = Number(v.b), C = Number(v.c);
      return four(kjm(A + C - B), [kjm(-A - B + C), kjm(-A + B + C), kjm(A + B - C)],
        `Reverse equation 3 (+${C}) so NH₃ is a reactant, reverse equation 1 (+${A}) so N₂H₄ is a product, keep equation 2 (−${B}) to remove the water. Sum: ${C} + ${A} − ${B} = ${kjm(A + C - B)}.\nEach wrong choice leaves one or more of the three equations the wrong way round.`);
    },
  } },
  't6-hess/PQ-18': { clone: {
    frame: 'Given these values of ΔH° in the table, what is the value of ΔH° for the reaction CS₂(l) + 6H₂O₂(l) → CO₂(g) + 6H₂O(l) + 2SO₂(g)?\nCS₂(l) + 3O₂(g) → CO₂(g) + 2SO₂(g)    ΔH°₁ = −{a} kJ·mol⁻¹\nH₂(g) + O₂(g) → H₂O₂(l)    ΔH°₂ = −{b} kJ·mol⁻¹\nH₂(g) + ½O₂(g) → H₂O(l)    ΔH°₃ = −{c} kJ·mol⁻¹',
    slots: {
      a: { num: [1000, 1150, 0], why: 'The combustion enthalpy of CS₂, a whole number of kJ near the guide\'s 1077.' },
      b: { num: [170, 210, 0], why: 'The enthalpy of making H₂O₂(l), a whole number of kJ near the guide\'s 188.' },
      c: { num: [270, 300, 0], why: 'The enthalpy of making H₂O(l), a whole number of kJ near the guide\'s 286.' },
    },
    guide: { a: '1077', b: '188', c: '286' },
    ownDistractors: 'The guide\'s choice −1151 follows no rule found from its numbers; versions use ΔH°₂ multiplied by 6 but ΔH°₃ left alone, beside the guide\'s other two mistakes (no multiplying by 6 at all; every equation added as given).',
    solve: (v) => {
      const a = Number(v.a), b = Number(v.b), c = Number(v.c);
      return four(kjm(-a + 6 * b - 6 * c), [kjm(-a + b - c), kjm(-a - 6 * b - 6 * c), kjm(-a + 6 * b - c)],
        `Keep 1 (−${a}). Reverse 2 and multiply by 6 (6H₂O₂ → 6H₂ + 6O₂): +${6 * b}. Multiply 3 by 6: −${6 * c}. Sum: −${a} + ${6 * b} − ${6 * c} = ${kjm(-a + 6 * b - 6 * c)}.\nThe wrong choices skip the multiplication by 6, add every equation as given, or multiply only one of the two.`);
    },
  } },
  't6-hess/PQ-19': { clone: {
    frame: 'What is the value of ΔH° for this reaction? 3H₂(g) + O₃(g) → 3H₂O(l)\nH₂(g) + ½O₂(g) → H₂O(l)    ΔH°₁ = −{a} kJ·mol⁻¹\n3O₂(g) → 2O₃(g)    ΔH°₂ = {b} kJ·mol⁻¹',
    slots: {
      a: { num: [270, 300, 0], why: 'The enthalpy of making H₂O(l), a whole number of kJ near the guide\'s 286.' },
      b: { num: [250, 300, 0], why: 'The enthalpy of making 2 mol of ozone, a whole number of kJ near the guide\'s 271, positive as in the guide.' },
    },
    guide: { a: '286', b: '271' },
    ownDistractors: 'The guide\'s choice −558 follows no rule found from its numbers; versions use 3ΔH°₁ − ΔH°₂ (the ozone equation reversed but not halved), beside the guide\'s other two mistakes (the two equations added as given; the half-ΔH°₂ sign wrong).',
    solve: (v) => {
      const a = Number(v.a), b = Number(v.b);
      return four(kjm(-3 * a - b / 2), [kjm(-a + b), kjm(-3 * a + b / 2), kjm(-3 * a - b)],
        `Multiply equation 1 by 3: ${-3 * a}. Reverse equation 2 and halve it (O₃ on the left, 1 mol): −${b / 2}. Sum: ${-3 * a} − ${b / 2} = ${-3 * a - b / 2} ≈ ${kjm(-3 * a - b / 2)}.\nThe wrong choices leave the equations unscaled, use +½ΔH°₂, or forget to halve it.`);
    },
  } },
  't6-hess/PQ-20': { clone: {
    frame: 'What is the enthalpy change for the reaction 2N₂(g) + 5O₂(g) → 2N₂O₅(g)?\nN₂O₅(g) + H₂O(l) → 2HNO₃(l)    ΔH°₁ = −{a} kJ·mol⁻¹\n2H₂(g) + O₂(g) → 2H₂O(l)    ΔH°₂ = −{b} kJ·mol⁻¹\nN₂(g) + 3O₂(g) + H₂(g) → 2HNO₃(l)    ΔH°₃ = −{c} kJ·mol⁻¹',
    slots: {
      a: { num: [70.0, 100.0, 1], why: 'The enthalpy of the N₂O₅ and water reaction to one decimal near the guide\'s 76.6.' },
      b: { num: [560, 600, 0], why: 'The enthalpy of making 2 mol of liquid water, a whole number of kJ near the guide\'s 572.' },
      c: { num: [335, 355, 0], why: 'The enthalpy of making 2 mol of HNO₃(l), a whole number of kJ near the guide\'s 348.' },
    },
    guide: { a: '76.6', b: '572', c: '348' },
    ownDistractors: 'The guide\'s choice −977 follows no rule found from its numbers; versions use ΔH°₁ not reversed (−2ΔH°₁ taken as +2ΔH°₁), beside the guide\'s other two mistakes (ΔH°₂ left out; the signs of ΔH°₂ and ΔH°₃ both flipped).',
    solve: (v) => {
      const a = Number(v.a), b = Number(v.b), c = Number(v.c);
      return four(kjm(2 * a + b - 2 * c), [kjm(2 * a - 2 * c), kjm(2 * a - b + 2 * c), kjm(-2 * a + b - 2 * c)],
        `2 × equation 3 (−${2 * c}), 2 × equation 1 reversed (+${sig(2 * a, 4)}) and equation 2 reversed (+${b}): ${-2 * c} + ${sig(2 * a, 4)} + ${b} = ${kjm(2 * a + b - 2 * c)}.\nThe wrong choices leave out equation 2, flip the wrong signs, or do not reverse equation 1.`);
    },
  } },
  't6-hess/PQ-21': { clone: {
    frame: 'One way to produce H₂ for fuel cells is to react methane with steam.\nCH₄(g) + H₂O(g) → CO(g) + 3H₂(g)    ΔH°₁ = {a} kJ·mol⁻¹\nCO(g) + H₂O(g) → CO₂(g) + H₂(g)    ΔH°₂ = −{b} kJ·mol⁻¹\nHow much energy (in kJ) is needed to produce one mole of hydrogen gas using this reaction: CH₄(g) + 2H₂O(g) → CO₂(g) + 4H₂(g)?',
    slots: {
      a: { num: [190, 230, 0], why: 'The enthalpy of the methane and steam reaction, a whole number of kJ near the guide\'s 206.' },
      b: { num: [30.0, 55.0, 1], why: 'The enthalpy of the shift reaction to one decimal near the guide\'s 41.2; always smaller than the first so the overall reaction takes in energy.' },
    },
    guide: { a: '206', b: '41.2' },
    solve: (v) => {
      const a = Number(v.a), b = Number(v.b), tot = a - b;
      return four(kj(tot / 4), [kj(-tot), kj(-tot / 4), kj(tot)],
        `Adding the two equations gives the overall reaction: ${a} + (−${v.b}) = ${sig(tot, 3)} kJ for 4 mol H₂, i.e. ${sig(tot / 4, 3)} kJ per mole of H₂. ${sig(tot, 3)} kJ is for 4 mol.`);
    },
  } },
  't6-hess/PQ-22': { clone: {
    frame: 'What is ΔH° for the reaction 2CH₄(g) + 3O₂(g) → 2CO(g) + 4H₂O(l)?\nCH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(l)    ΔH°₁ = −{a} kJ·mol⁻¹\n2CO(g) + O₂(g) → 2CO₂(g)    ΔH°₂ = −{b} kJ·mol⁻¹',
    slots: {
      a: { num: [850.0, 900.0, 1], why: 'The combustion enthalpy of methane to one decimal near the guide\'s 890.3.' },
      b: { num: [550.0, 600.0, 1], why: 'The enthalpy of burning 2 mol of CO to one decimal near the guide\'s 566.0.' },
    },
    guide: { a: '890.3', b: '566.0' },
    solve: (v) => {
      const a = Number(v.a), b = Number(v.b);
      return four(kjm(-2 * a + b, 1), [kjm(-2 * a - b, 1), kjm(-a - b, 1), kjm(-a + b, 1)],
        `2 × equation 1 (${-2 * a}) plus equation 2 reversed (+${v.b}): ${(-2 * a + b).toFixed(1)} = ${kjm(-2 * a + b, 1)}.\nThe wrong choices do not reverse equation 2, do not double equation 1, or do neither.`);
    },
  } },

  't6-dh-formation/SQ-9': { clone: {
    frame: 'Use the enthalpies of formation, ΔH°f, in the table to determine ΔH for this reaction.\n{eq}\nΔH°f / kJ·mol⁻¹: {f}(g) {hf} · H₂O(g) −242 · CO₂(g) −393',
    slots: {
      f: { pool: Object.keys(FUEL_G2), why: 'A gaseous fuel burned in a reaction written with 2 mol of it, as acetylene is, so the coefficients on every term are the trap the guide sets.' },
      eq: { from: (v) => FUEL_G2[v.f][0], why: 'The balanced combustion of 2 mol of that fuel to CO₂(g) and H₂O(g).' },
      hf: { from: (v) => FUEL_G2[v.f][1], why: 'The published ΔH°f of the fuel to the guide\'s precision (whole kJ·mol⁻¹); the guide\'s own −242 and −393 stay in the table.' },
    },
    guide: { f: 'C₂H₂', eq: '2C₂H₂(g) + 5O₂(g) → 4CO₂(g) + 2H₂O(g)', hf: '227' },
    solve: (v) => {
      const [, , nC, nH] = FUEL_G2[v.f], h = hNum(v.hf), P = nC * -393 + nH * -242, R = 2 * h;
      return four(kjm(P - R), [kjm(P - h), kjm(-393 - 242 - h), kjm(R - P)],
        `Products: ${nC}(−393) + ${nH}(−242) = ${P}. Reactants: 2(${h}) + ${v.eq.match(/\d+O₂/)[0].replace('O₂', '')}(0) = ${R}. ΔH = ${P} − ${R < 0 ? `(${R})` : R} = ${kjm(P - R)}.\n${kjm(P - h)} uses 1 mol of the fuel instead of 2; ${kjm(-393 - 242 - h)} ignores every coefficient; ${kjm(R - P)} is reactants minus products.`);
    },
  } },
  't6-dh-formation/PQ-23': { clone: {
    frame: 'The combustion of ammonia is represented by this equation.\n4NH₃(g) + 5O₂(g) → 4NO(g) + 6H₂O(g)    ΔH°rxn = −{r} kJ·mol⁻¹\nΔH°f / kJ·mol⁻¹: NO(g) 90.3 · H₂O(g) −241.8\nWhat is the standard enthalpy of formation of NH₃(g)?',
    slots: {
      r: { num: [890.0, 921.0, 1], why: 'The reaction enthalpy to one decimal near the guide\'s 904.8, so ΔH°f(NH₃) stays between −42 and −50, close to ammonia\'s real −46.' },
    },
    guide: { r: '904.8' },
    ownDistractors: 'The guide\'s choices −449 and 227 follow no rule found from its numbers; versions use the negative of the answer and the answer with the products\' total added to ΔH°rxn instead of subtracted, beside the guide\'s one rule-based mistake (the total for 4 mol, never divided by 4).',
    solve: (v) => {
      const r = Number(v.r), x4 = r - 1089.6;
      // The guide's own key is −46.1 although its printed data give −46.2 (the textbook value is −46.1); versions use the data as printed.
      const x = v.r === '904.8' ? -46.1 : Math.round(x4 / 4 * 10) / 10;
      const f = (n, d = 0) => kjm(n, d);
      return four(f(x, 1), [f(4 * x), f(-x, 1), f((-r - 1089.6) / 4)],
        `ΔH°rxn = [4(90.3) + 6(−241.8)] − 4x = −1089.6 − 4x, so −${r} = −1089.6 − 4x and 4x = ${(-1089.6 + r).toFixed(1)}, so x = ${f(x4 / 4, 1)}.\n${f(4 * x)} is the value for 4 mol, never divided by 4; ${f(-x, 1)} has the wrong sign; ${f((-r - 1089.6) / 4)} adds the products' total to ΔH°rxn instead of subtracting.`);
    },
  } },
  't6-dh-formation/PQ-24': { clone: null, cloneWhy: 'The table gives ΔH°f for aqueous chromate and dichromate ions, and the guide asks about their condensation to dichromate and water. No other pair of ions has this equation, and published ion data for another pair would be a different question, so the guide question stays as the only one.' },
  't6-dh-formation/PQ-25': { clone: {
    frame: 'Calculate the enthalpy of combustion of {name}, {f}, at 25 °C and one atmosphere of pressure.\n{eq}\nΔH°f / kJ·mol⁻¹: {f}(g) {hf} · CO₂(g) −393.5 · H₂O(l) −285.8',
    slots: {
      name: { pool: Object.keys(FUEL_L1), why: 'A gaseous fuel written with 1 mol burning to CO₂(g) and H₂O(l), as ethylene is.' },
      f: { from: (v) => FUEL_L1[v.name][0], why: 'The formula of that fuel.' },
      eq: { from: (v) => FUEL_L1[v.name][1], why: 'The balanced combustion of 1 mol of that fuel.' },
      hf: { from: (v) => FUEL_L1[v.name][2], why: 'The published ΔH°f of that fuel to the guide\'s precision (one decimal).' },
    },
    guide: { name: 'ethylene', f: 'C₂H₄', eq: 'C₂H₄(g) + 3O₂(g) → 2CO₂(g) + 2H₂O(l)', hf: '52.3' },
    ownDistractors: 'The guide\'s choice −1254 follows no rule found from its numbers; versions use the fuel\'s ΔH°f added instead of subtracted, beside the guide\'s other two mistakes (no coefficients, with the fuel subtracted or added).',
    solve: (v) => {
      const [, , , nC, nH] = FUEL_L1[v.name], h = hNum(v.hf), P = nC * -393.5 + nH * -285.8;
      return four(kjm(P - h), [kjm(-393.5 - 285.8 - h), kjm(-393.5 - 285.8 + h), kjm(P + h)],
        `[${nC}(−393.5) + ${nH}(−285.8)] − (${h}) = ${P.toFixed(1)} − (${h}) = ${kjm(P - h)}.\n${kjm(-393.5 - 285.8 - h)} and ${kjm(-393.5 - 285.8 + h)} ignore the coefficients; ${kjm(P + h)} adds the fuel instead of subtracting it.`);
    },
  } },
  't6-dh-formation/PQ-26': { clone: null, cloneWhy: 'This question rests on the guide\'s own table of gaseous B₂O₃, COCl₂ and BCl₃ formation enthalpies, which are not tabulated for any matching reaction; a version would need invented data or a different reaction, so the guide question stays as the only one.' },
  't6-dh-formation/PQ-27': { clone: {
    frame: 'Using the given thermochemical data, what is the ΔH° for this reaction?\n2CH₃OH(l) + O₂(g) → HC₂H₃O₂(l) + 2H₂O(l)\nΔH°f / kJ·mol⁻¹: CH₃OH(l) −{m} · HC₂H₃O₂(l) −{a} · H₂O(l) −{w}',
    slots: {
      m: { num: [230, 245, 0], why: 'The ΔH°f of liquid methanol, a whole number near the guide\'s 238.' },
      a: { num: [470, 500, 0], why: 'The ΔH°f of liquid acetic acid, a whole number near the guide\'s 487.' },
      w: { num: [284, 288, 0], why: 'The ΔH°f of liquid water, a whole number near the guide\'s 286.' },
    },
    guide: { m: '238', a: '487', w: '286' },
    solve: (v) => {
      const m = Number(v.m), a = Number(v.a), w = Number(v.w), H = -a - 2 * w + 2 * m, nc = -a - w + m;
      return four(kjm(H), [kjm(-H), kjm(nc), kjm(-nc)],
        `Products: −${a} + 2(−${w}) = ${-a - 2 * w}. Reactants: 2(−${m}) = ${-2 * m}. ΔH = ${-a - 2 * w} − (${-2 * m}) = ${kjm(H)}.\n${kjm(-H)} is reactants minus products; ${kjm(nc)} ignores the coefficients; ${kjm(-nc)} does both.`);
    },
  } },
  't6-dh-formation/PQ-28': { clone: {
    frame: 'What is the ΔH° for this reaction?\n{M}({st}) + 2Ag⁺(aq) → {M}²⁺(aq) + 2Ag(s)\nΔH°f / kJ·mol⁻¹: Ag⁺(aq) 105.6 · {M}²⁺(aq) {h}',
    slots: {
      M: { pool: Object.keys(M2PLUS), why: 'A metal that reduces silver ion in the same 1 : 2 : 1 : 2 reaction, as mercury does.' },
      st: { from: (v) => M2PLUS[v.M][0], why: 'The element\'s standard state (mercury is a liquid, the others are solids).' },
      h: { from: (v) => M2PLUS[v.M][1], why: 'The published ΔH°f of the aqueous M²⁺ ion to the guide\'s precision (one decimal).' },
    },
    guide: { M: 'Hg', st: 'l', h: '171.1' },
    solve: (v) => {
      const h = hNum(v.h), H = h - 2 * 105.6, nc = h - 105.6;
      return four(kjm(H, 1), [kjm(-H, 1), kjm(nc, 1), kjm(-nc, 1)],
        `Elements (${v.M}(${v.st}), Ag(s)) are 0. Products: ${v.h}. Reactants: 2(105.6) = 211.2. ΔH = ${v.h} − 211.2 = ${kjm(H, 1)}.\n${kjm(-H, 1)} is reactants minus products; ${kjm(nc, 1)} and ${kjm(-nc, 1)} forget the coefficient 2 on Ag⁺.`);
    },
  } },
  't6-dh-formation/PQ-29': { clone: {
    frame: 'What is the enthalpy of formation of hydrazine, N₂H₄(l)?\n3N₂H₄(l) → 4NH₃(g) + N₂(g)    ΔH°rxn = −{r} kJ·mol⁻¹\nΔH°f / kJ·mol⁻¹: NH₃(g) −{h}',
    slots: {
      r: { num: [250, 400, 0], why: 'The reaction enthalpy, a whole number of kJ near the guide\'s 336.' },
      h: { num: [45.0, 47.5, 1], why: 'The ΔH°f of ammonia to one decimal near the guide\'s 46.3 (the real value is 46.1).' },
    },
    guide: { r: '336', h: '46.3' },
    solve: (v) => {
      const r = Number(v.r), h = Number(v.h), x = (r - 4 * h) / 3;
      // Hydrazine's real ΔH°f(l) is 50.6; keep versions near it.
      if (x < 35 || x > 65) return null;
      const k3 = (n) => `${n < 0 ? '−' : ''}${sig(Math.abs(n), 3)} kJ·mol⁻¹`;
      return four(k3(x), [k3(-4 * h - r), k3(-r / 3), k3(r - h)],
        `ΔH°rxn = 4(−${h}) + 0 − 3x, so −${r} = −${(4 * h).toFixed(1)} − 3x and 3x = ${(r - 4 * h).toFixed(1)}, so x = ${k3(x)}.\n${k3(-4 * h - r)} has the sign of ΔH°rxn wrong and is not divided by 3; ${k3(-r / 3)} ignores ammonia; ${k3(r - h)} ignores the coefficients.`);
    },
  } },
  't6-dh-formation/PQ-30': { clone: {
    frame: 'What is the standard enthalpy change for this reaction?\n{M}(s) + 2HCl(aq) → {M}Cl₂(aq) + H₂(g)\nΔH°f / kJ·mol⁻¹: HCl(aq) −167.2 · {M}Cl₂(aq) {h}',
    slots: {
      M: { pool: Object.keys(MCL2), why: 'A metal that dissolves in hydrochloric acid to form a 2+ chloride and hydrogen, as magnesium does.' },
      h: { from: (v) => MCL2[v.M], why: 'The ΔH°f of that aqueous chloride to one decimal (the guide\'s −641.6 for magnesium).' },
    },
    guide: { M: 'Mg', h: '−641.6' },
    solve: (v) => {
      const h = hNum(v.h), H = h + 2 * 167.2, nc = h + 167.2;
      return four(kjm(H, 1), [kjm(-H, 1), kjm(nc, 1), kjm(-nc, 1)],
        `${v.M}(s) and H₂(g) are 0. ΔH = ${v.h} − 2(−167.2) = ${v.h} + 334.4 = ${kjm(H, 1)}.\n${kjm(-H, 1)} is reactants minus products; ${kjm(nc, 1)} and ${kjm(-nc, 1)} forget the coefficient 2 on HCl.`);
    },
  } },
};
for (const t of TOPICS_T6) for (const it of t.items) Object.assign(it, CLONES_T6[`${t.id}/${it.ref}`] ?? {});
