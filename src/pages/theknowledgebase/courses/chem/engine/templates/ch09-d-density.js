// Chapter 9, section 9-4: "Gas Density and Molar Mass". Built 2026-11-30 for the ACS final.
// Walked from AcademiQ ch09-gases.md §9-4:
//   d = ℳP/RT, worked at STP and at 17.0 °C and 760 torr                          -> density-forward, density-comparison
//   ℳ = mRT/PV from a sample, used to identify an unknown gas                      -> molar-mass-from-sample, molar-mass-from-density
//   cyclopropane (85.7% C, 14.3% H) then 1.56 g in 1.00 L at 0.984 atm and 50 °C: empirical formula,
//     then molar mass, then ℳ/EM, then molecular formula                           -> empirical-to-molecular-gas
// The ACS guide asks the same things: SQ-2 (density of Xe at 70 °C and 2.50 atm), PQ-3 (density of F₂),
// PQ-5 (which gas is densest at 2 atm and 400 K), PQ-6 (identify a gas from 10.0 g in 10.0 L at 100 °C).

import { registerChemTemplate } from '../generator.js';
import { sig, fix, degC, cToK, far, R_ATM, GASES, COMMON_GASES, shuffled, pickN, pickSpread } from './_gases.js';

const CH = 'chem1-08-states-of-matter';
const three = (x) => Number(Number(x).toPrecision(3));
const rnd = (h, lo, hi) => three(lo + h.rng() * (hi - lo));
const rndInt = (h, lo, hi) => h.int(lo, hi);
const up = (v, u) => `${sig(v)} ${u}`;
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const sub = (n) => (n === 1 ? '' : String(n).split('').map((d) => SUB[Number(d)]).join(''));
const formulaOf = (elements, k) => Object.entries(elements).map(([el, n]) => `${el}${sub(n * k)}`).join('');
const ATOMIC = { H: 1.008, B: 10.81, C: 12.01, N: 14.01, O: 16.00 };

/** A random pressure in a random unit: `shown` is the number as printed, `atm` the same pressure in atmospheres. */
function pressure(h, hi = 1.5) {
  const unit = h.pick(['atm', 'torr', 'kPa']);
  const inAtm = 0.70 + h.rng() * (hi - 0.70);
  const shown = unit === 'atm' ? three(inAtm) : unit === 'torr' ? Math.round(inAtm * 760) : three(inAtm * 101.325);
  const atm = unit === 'atm' ? shown : unit === 'torr' ? shown / 760 : shown / 101.325;
  return { unit, shown, atm, text: `${shown} ${unit}` };
}

// ---------------------------------------------------------------------------
// Density from M, P and T
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-density-forward',
  chapterId: CH,
  section: '9-4',
  band: 2,
  name: 'Density of a gas from its molar mass, pressure and temperature (d = ℳP/RT)',
  concepts: ['gas-density-molar-mass', 'ideal-gas-law'],
  generate: (rng, h) => {
    const kind = h.pick(['at-conditions', 'at-conditions', 'at-stp', 'rescale']);
    const gas = h.pick(COMMON_GASES);
    if (kind === 'at-stp') {
      const d = gas.M / 22.4;
      return {
        variant: kind,
        stem: `What is the density of ${gas.name} (${gas.f}) at STP? (Take the molar volume of an ideal gas at STP as 22.4 L/mol.)`,
        ...h.choices(up(d, 'g/L'), [
          { value: up(gas.M * 22.4, 'g/L'), error: 'multiplied-instead-of-divided', why: 'multiplied the molar mass by 22.4. Density is mass per volume: g/mol ÷ L/mol = g/L' },
          { value: up(22.4 / gas.M, 'g/L'), error: 'inverted-ratio', why: 'inverted the ratio, which gives litres per gram' },
          { value: up(gas.M / 24.5, 'g/L'), error: 'used-molar-volume-at-25-celsius', why: 'used 24.5 L/mol, the molar volume at 25 °C. STP is 0 °C' },
          { value: up(gas.M / 2 / 22.4, 'g/L'), error: 'used-half-the-molar-mass', why: 'used a half-mass, as if the gas were a single atom of a diatomic element' },
        ]),
        explanation: `At STP one mole of an ideal gas occupies 22.4 L, and one mole of ${gas.f} has a mass of ${sig(gas.M, 4)} g.\nDensity = mass ÷ volume = ${sig(gas.M, 4)} g ÷ 22.4 L = ${sig(d)} g/L.`,
      };
    }
    if (kind === 'rescale') {
      const t1 = h.pick([10, 20, 25]);
      const t2 = h.pick([100, 150, 200]);
      const P1 = rnd(h, 0.8, 1.2);
      const d1 = three((gas.M * P1) / (R_ATM * cToK(t1)));
      const sameP = h.rng() < 0.6;
      const P2 = sameP ? P1 : rnd(h, 1.6, 3.2);
      const d2 = d1 * (P2 / P1) * (cToK(t1) / cToK(t2));
      const sameText = sameP ? 'at the same pressure' : `at ${up(P2, 'atm')}`;
      const nums = [
        { num: d1 * (P2 / P1) * (cToK(t2) / cToK(t1)), error: 'temperature-ratio-inverted', why: 'let the density rise with temperature. A hotter gas expands, so the same mass fills more volume and the density FALLS' },
        { num: (d1 * (P2 / P1) * t1) / t2, error: 'celsius-not-converted', why: 'used the Celsius temperatures in the ratio' },
        { num: d1 * (P1 / P2) * (cToK(t1) / cToK(t2)), error: 'pressure-ratio-inverted', why: 'inverted the pressure ratio; density is proportional to pressure' },
        { num: d1, error: 'assumed-unchanged', why: 'assumed the density does not change; d = ℳP/RT changes with both T and P' },
        { num: d1 * (P2 / P1), error: 'ignored-temperature', why: 'corrected only for pressure and ignored the temperature change' },
      ];
      return {
        variant: kind,
        stem: `The density of ${gas.name} is ${up(d1, 'g/L')} at ${degC(t1, 0)} and ${up(P1, 'atm')}. What is its density at ${degC(t2, 0)} ${sameText}?`,
        ...h.choices(up(d2, 'g/L'), nums.filter((c) => far(d2, c.num, 0.02)).map((c) => ({ value: up(c.num, 'g/L'), error: c.error, why: c.why }))),
        explanation: `d = ℳP/RT, so for the same gas d is proportional to P/T (kelvin). Hence d₂ = d₁ × (P₂/P₁) × (T₁/T₂).\nT₁ = ${fix(t1, 0)} + 273.15 = ${fix(cToK(t1), 2)} K, T₂ = ${fix(t2, 0)} + 273.15 = ${fix(cToK(t2), 2)} K.\nd₂ = ${sig(d1)} g/L × (${sig(P2)} ÷ ${sig(P1)}) × (${fix(cToK(t1), 2)} ÷ ${fix(cToK(t2), 2)}) = ${sig(d2)} g/L.`,
      };
    }
    const P = pressure(h);
    const t = rndInt(h, 5, 150);
    const T = cToK(t);
    const d = (gas.M * P.atm) / (R_ATM * T);
    return {
      variant: `${kind}-${P.unit}`,
      stem: `What is the density of ${gas.name} (${gas.f}, molar mass ${sig(gas.M, 4)} g/mol) at ${degC(t, 0)} and ${P.text}? (R = 0.08206 L·atm/(mol·K))`,
      ...h.choices(up(d, 'g/L'), [
        { value: up((gas.M * P.atm) / (R_ATM * t), 'g/L'), error: 'celsius-not-converted', why: 'used the Celsius temperature in d = ℳP/RT. T must be in kelvin' },
        { value: up((R_ATM * T) / (gas.M * P.atm), 'g/L'), error: 'inverted-formula', why: 'inverted the formula, computing RT/(ℳP)' },
        { value: up(gas.M / (R_ATM * T), 'g/L'), error: 'omitted-pressure', why: 'left the pressure out of d = ℳP/RT' },
        P.unit !== 'atm' && { value: up((gas.M * P.shown) / (R_ATM * T), 'g/L'), error: 'pressure-not-converted-to-atm', why: `used the pressure in ${P.unit} with R in L·atm. The pressure must be in atm` },
        { value: up((gas.M * P.atm * T) / R_ATM, 'g/L'), error: 'multiplied-by-t', why: 'multiplied by T instead of dividing by it' },
      ].filter(Boolean)),
      explanation: `d = ℳP/(RT): the density in g/L comes from the molar mass in g/mol, the pressure in atm, and T in kelvin.\nT = ${fix(t, 0)} + 273.15 = ${fix(T, 2)} K${P.unit === 'atm' ? '' : `; P = ${P.text} → ${sig(P.atm, 4)} atm`}.\nd = (${sig(gas.M, 4)})(${sig(P.atm, 4)}) ÷ ((0.08206)(${fix(T, 2)})) = ${sig(d)} g/L.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Molar mass from density
// ---------------------------------------------------------------------------
function nearestGas(M, excludeIds, pool) {
  let best = null;
  for (const g of pool) {
    if (excludeIds.has(g.id)) continue;
    const r = Math.abs(Math.log(g.M / M));
    if (!best || r < best.r) best = { g, r };
  }
  return best && best.r < 0.3 ? best.g : null;
}

registerChemTemplate({
  id: 'chem1-09-molar-mass-from-density',
  chapterId: CH,
  section: '9-4',
  band: 3,
  name: 'Molar mass of a gas from its density (ℳ = dRT/P), or which gas it is',
  concepts: ['gas-density-molar-mass', 'ideal-gas-law'],
  generate: (rng, h) => {
    const identify = h.rng() < 0.5;
    const gas = h.pick(COMMON_GASES);
    const P = pressure(h, 2.2);
    const t = rndInt(h, 15, 130);
    const T = cToK(t);
    const d = three((gas.M * P.atm) / (R_ATM * T));
    const Mcalc = (d * R_ATM * T) / P.atm;
    const stem = `A gas has a density of ${up(d, 'g/L')} at ${degC(t, 0)} and ${P.text}. ${identify ? 'Which gas is it? (R = 0.08206 L·atm/(mol·K))' : 'What is its molar mass? (R = 0.08206 L·atm/(mol·K))'}`;
    const mistakes = [
      { M: (d * R_ATM * t) / P.atm, error: 'celsius-not-converted', why: 'used the Celsius temperature in ℳ = dRT/P' },
      { M: (d * P.atm) / (R_ATM * T), error: 'inverted-formula', why: 'multiplied the density by P and divided by RT, which is the formula for density, not for molar mass' },
      { M: (d * R_ATM * T), error: 'omitted-pressure', why: 'left the pressure out of ℳ = dRT/P' },
      P.unit !== 'atm' && { M: (d * R_ATM * T) / P.shown, error: 'pressure-not-converted-to-atm', why: `used the pressure in ${P.unit} with R in L·atm` },
      { M: d * 22.4, error: 'used-22.4-away-from-stp', why: 'used 22.4 L/mol, which is the molar volume only at STP' },
    ].filter(Boolean);
    if (!identify) {
      return {
        variant: 'numeric-molar-mass',
        stem,
        ...h.choices(up(Mcalc, 'g/mol'), mistakes.map((c) => ({ value: up(c.M, 'g/mol'), error: c.error, why: c.why }))),
        explanation: `From PV = nRT and n = m/ℳ: ℳ = dRT/P.\nT = ${fix(t, 0)} + 273.15 = ${fix(T, 2)} K${P.unit === 'atm' ? '' : `; P = ${P.text} → ${sig(P.atm, 4)} atm`}.\nℳ = (${sig(d)} g/L)(0.08206)(${fix(T, 2)}) ÷ ${sig(P.atm, 4)} atm = ${sig(Mcalc)} g/mol.`,
      };
    }
    // Identify: the right gas by molar mass, wrong gases where the mistakes would land, then far-off fillers.
    const taken = new Set([gas.id]);
    const decoys = [];
    for (const m of mistakes) {
      const g = nearestGas(m.M, taken, GASES);
      if (g && far(gas.M, g.M, 0.12)) { taken.add(g.id); decoys.push({ value: `${g.name} (${g.f})`, error: m.error, why: `${m.why}, which gives about ${sig(m.M, 3)} g/mol and points to ${g.f}` }); }
    }
    for (const g of shuffled(h, GASES)) {
      if (decoys.length >= 4) break;
      if (taken.has(g.id) || !far(gas.M, g.M, 0.2)) continue;
      taken.add(g.id);
      decoys.push({ value: `${g.name} (${g.f})`, error: 'molar-mass-does-not-match', why: `${g.f} has a molar mass of ${sig(g.M, 4)} g/mol, not the ${sig(Mcalc, 3)} g/mol the data give` });
    }
    return {
      variant: 'identify',
      stem,
      ...h.choices(`${gas.name} (${gas.f})`, decoys),
      explanation: `ℳ = dRT/P. T = ${fix(t, 0)} + 273.15 = ${fix(T, 2)} K${P.unit === 'atm' ? '' : `; P = ${P.text} → ${sig(P.atm, 4)} atm`}.\nℳ = (${sig(d)} g/L)(0.08206)(${fix(T, 2)}) ÷ ${sig(P.atm, 4)} atm = ${sig(Mcalc)} g/mol, which matches ${gas.name}, ${gas.f} (${sig(gas.M, 4)} g/mol).`,
    };
  },
});

// ---------------------------------------------------------------------------
// Molar mass from mass, volume, pressure, temperature
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-molar-mass-from-sample',
  chapterId: CH,
  section: '9-4',
  band: 3,
  name: 'Molar mass of an unknown gas from the mass of a measured sample',
  concepts: ['gas-density-molar-mass', 'ideal-gas-law'],
  generate: (rng, h) => {
    const gas = h.pick(COMMON_GASES);
    const P = pressure(h, 1.6);
    const t = rndInt(h, 15, 120);
    const T = cToK(t);
    const V = rnd(h, 0.250, 6.00);
    const m = three((P.atm * V * gas.M) / (R_ATM * T));
    const Mcalc = (m * R_ATM * T) / (P.atm * V);
    const identify = h.rng() < 0.5;
    const stem = `A ${up(V, 'L')} flask holds ${up(m, 'g')} of an unknown gas at ${degC(t, 0)} and ${P.text}. ${identify ? 'Which of these gases is it? (R = 0.08206 L·atm/(mol·K))' : 'What is the molar mass of the gas? (R = 0.08206 L·atm/(mol·K))'}`;
    const mistakes = [
      { M: (m * R_ATM * t) / (P.atm * V), error: 'celsius-not-converted', why: 'used the Celsius temperature in ℳ = mRT/PV' },
      P.unit !== 'atm' && { M: (m * R_ATM * T) / (P.shown * V), error: 'pressure-not-converted-to-atm', why: `used the pressure in ${P.unit} with R in L·atm` },
      { M: (P.atm * V) / (m * R_ATM * T), error: 'inverted-formula', why: 'inverted the formula' },
      { M: (m * R_ATM * T * V) / P.atm, error: 'multiplied-by-v', why: 'multiplied by the volume instead of dividing by it' },
      { M: (m * 22.4) / V, error: 'used-22.4-away-from-stp', why: 'used 22.4 L/mol, which is the molar volume only at STP' },
    ].filter(Boolean);
    if (!identify) {
      return {
        variant: 'numeric-molar-mass',
        stem,
        ...h.choices(up(Mcalc, 'g/mol'), mistakes.map((c) => ({ value: up(c.M, 'g/mol'), error: c.error, why: c.why }))),
        explanation: `n = PV/RT and ℳ = m/n, so ℳ = mRT/(PV).\nT = ${fix(t, 0)} + 273.15 = ${fix(T, 2)} K${P.unit === 'atm' ? '' : `; P = ${P.text} → ${sig(P.atm, 4)} atm`}.\nℳ = (${sig(m)} g)(0.08206)(${fix(T, 2)}) ÷ ((${sig(P.atm, 4)} atm)(${sig(V)} L)) = ${sig(Mcalc)} g/mol.`,
      };
    }
    const taken = new Set([gas.id]);
    const decoys = [];
    for (const mk of mistakes) {
      const g = nearestGas(mk.M, taken, COMMON_GASES);
      if (g && far(gas.M, g.M, 0.12)) { taken.add(g.id); decoys.push({ value: `${g.name} (${g.f})`, error: mk.error, why: `${mk.why}, which gives about ${sig(mk.M, 3)} g/mol and points to ${g.f}` }); }
    }
    for (const g of shuffled(h, COMMON_GASES)) {
      if (decoys.length >= 4) break;
      if (taken.has(g.id) || !far(gas.M, g.M, 0.2)) continue;
      taken.add(g.id);
      decoys.push({ value: `${g.name} (${g.f})`, error: 'molar-mass-does-not-match', why: `${g.f} has a molar mass of ${sig(g.M, 4)} g/mol, not the ${sig(Mcalc, 3)} g/mol the data give` });
    }
    return {
      variant: 'identify',
      stem,
      ...h.choices(`${gas.name} (${gas.f})`, decoys),
      explanation: `ℳ = mRT/(PV). T = ${fix(t, 0)} + 273.15 = ${fix(T, 2)} K${P.unit === 'atm' ? '' : `; P = ${P.text} → ${sig(P.atm, 4)} atm`}.\nℳ = (${sig(m)} g)(0.08206)(${fix(T, 2)}) ÷ ((${sig(P.atm, 4)} atm)(${sig(V)} L)) = ${sig(Mcalc)} g/mol. That matches ${gas.name}, ${gas.f} (${sig(gas.M, 4)} g/mol).`,
    };
  },
});

// ---------------------------------------------------------------------------
// Comparing densities without a calculator
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-density-comparison',
  mental: true,
  chapterId: CH,
  section: '9-4',
  band: 2,
  name: 'Which gas is densest, which floats, and how density changes with T and P',
  concepts: ['gas-density-molar-mass', 'ideal-gas-law'],
  generate: (rng, h) => {
    const kind = h.pick(['densest', 'densest', 'floats-in-air', 'ratio', 'direction']);
    if (kind === 'densest') {
      const four = pickSpread(h, GASES, 4).sort((a, b) => a.M - b.M);
      const hi = h.rng() < 0.5;
      const right = hi ? four[3] : four[0];
      const T = h.pick([300, 350, 400]);
      const P = h.pick([1, 2, 5]);
      return {
        variant: `${kind}-${hi ? 'most' : 'least'}`,
        stem: `Which of these gases is ${hi ? 'MOST' : 'LEAST'} dense at ${P} atm and ${T} K: ${four.map((g) => g.f).join(', ')}?`.replace(/, ([^,]+)\?$/, ', or $1?'),
        ...h.choices(right.f, four.filter((g) => g !== right).map((g) => ({ value: g.f, error: hi ? 'picked-a-lighter-gas' : 'picked-a-heavier-gas', why: `${g.f} has a molar mass of ${sig(g.M, 4)} g/mol, ${hi ? 'smaller' : 'larger'} than ${right.f} (${sig(right.M, 4)} g/mol)` }))),
        explanation: `At the same T and P, d = ℳP/RT is proportional to the molar mass, so the ${hi ? 'heaviest' : 'lightest'} gas is the ${hi ? 'densest' : 'least dense'}.\nMolar masses: ${four.map((g) => `${g.f} ${sig(g.M, 4)}`).join(', ')} g/mol. The answer is ${right.f}.`,
      };
    }
    if (kind === 'floats-in-air') {
      // Exactly one gas lighter than air, three heavier, none within 4 g/mol of air's 29 so nobody argues the margin.
      const lighterPool = GASES.filter((g) => g.M < 25);
      const heavierPool = GASES.filter((g) => g.M > 33);
      const right = h.pick(lighterPool);
      const heavy = pickN(h, heavierPool, 3);
      return {
        variant: kind,
        stem: 'Air has an average molar mass of about 29 g/mol. A balloon is filled with each of these gases in turn, at the same temperature and pressure. Which gas would make the balloon RISE in air?',
        ...h.choices(`${right.name} (${right.f})`, heavy.map((g) => ({ value: `${g.name} (${g.f})`, error: 'heavier-than-air', why: `${g.f} has a molar mass of ${sig(g.M, 4)} g/mol, more than air, so its density is greater and the balloon sinks` }))),
        explanation: `At the same T and P a gas is denser or lighter than air according to its molar mass. ${right.f} has ${sig(right.M, 4)} g/mol, below air's 29 g/mol, so it is less dense than air and floats.`,
      };
    }
    if (kind === 'ratio') {
      const [a, b] = pickSpread(h, GASES, 2, 0.25).sort((x, y) => x.M - y.M);
      const r = b.M / a.M;
      return {
        variant: kind,
        stem: `At the same temperature and pressure, how many times as dense as ${a.name} (${a.f}) is ${b.name} (${b.f})?`,
        ...h.choices(sig(r, 3), [
          { value: sig(1 / r, 3), error: 'ratio-inverted', why: 'inverted the ratio; the heavier gas is the denser one, so heavier ÷ lighter is above 1' },
          { value: sig(Math.sqrt(r), 3), error: 'square-root-applied', why: 'took a square root, which belongs to Graham\'s law for speeds, not to density' },
          { value: sig(b.M - a.M, 3), error: 'subtracted-molar-masses', why: 'subtracted the molar masses. "How many times" asks for a quotient' },
          { value: sig(r * r, 3), error: 'squared-the-ratio', why: 'squared the ratio; density is proportional to molar mass, not its square' },
        ]),
        explanation: `At the same T and P, d = ℳP/RT, so density is proportional to molar mass and d(${b.f})/d(${a.f}) = ℳ(${b.f})/ℳ(${a.f}) = ${sig(b.M, 4)} ÷ ${sig(a.M, 4)} = ${sig(r, 3)}.`,
      };
    }
    const change = h.pick([
      { text: 'the temperature is raised at constant pressure', answer: 'decreases', why: 'a hotter gas expands, so the same mass fills more volume' },
      { text: 'the pressure is raised at constant temperature', answer: 'increases', why: 'a compressed gas packs the same mass into less volume' },
      { text: 'the pressure is halved at constant temperature', answer: 'is cut to half', why: 'density is proportional to pressure at constant temperature' },
      { text: 'the Kelvin temperature is doubled at constant pressure', answer: 'is cut to half', why: 'density is inversely proportional to the Kelvin temperature at constant pressure' },
    ]);
    const all = ['increases', 'decreases', 'is cut to half', 'doubles', 'stays the same'];
    return {
      variant: kind,
      stem: `The density of an ideal gas ____ when ${change.text}.`,
      ...h.choices(change.answer, all.filter((a) => a !== change.answer && !(change.answer === 'increases' && a === 'doubles') && !(change.answer === 'decreases' && a === 'is cut to half')).map((a) => ({ value: a, error: 'density-direction-misjudged', why: `${change.why}, so the density ${change.answer}` }))),
      explanation: `d = ℳP/RT. Pressure is in the numerator and temperature is in the denominator: ${change.why}.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Percent composition + gas data -> molecular formula
// ---------------------------------------------------------------------------
const FORMULA_GASES = [
  { emp: { C: 1, H: 1 }, k: 2, T: [15, 60], name: 'acetylene' },
  { emp: { C: 1, H: 2 }, k: 2, T: [15, 80], name: 'ethylene' },
  { emp: { C: 1, H: 2 }, k: 3, T: [15, 80], name: 'propene' },
  { emp: { C: 1, H: 2 }, k: 4, T: [30, 90], name: 'butene' },
  { emp: { C: 1, H: 3 }, k: 2, T: [15, 80], name: 'ethane' },
  { emp: { C: 2, H: 5 }, k: 2, T: [20, 100], name: 'butane' },
  { emp: { B: 1, H: 3 }, k: 2, T: [15, 60], name: 'diborane' },
  { emp: { C: 1, N: 1 }, k: 2, T: [15, 80], name: 'cyanogen' },
];   // N₂O₄ is left out on purpose: it dissociates to NO₂ near 1 atm, so its gas data would not give the molar mass the formula says.

registerChemTemplate({
  id: 'chem1-09-empirical-to-molecular-gas',
  chapterId: CH,
  section: '9-4',
  band: 4,
  name: 'Percent composition plus a gas sample: the molecular formula',
  concepts: ['gas-density-molar-mass', 'ideal-gas-law'],
  generate: (rng, h) => {
    const g = h.pick(FORMULA_GASES);
    const els = Object.keys(g.emp);
    const EM = els.reduce((s, el) => s + ATOMIC[el] * g.emp[el], 0);
    const Mtrue = EM * g.k;
    const pct = els.map((el) => (ATOMIC[el] * g.emp[el]) / EM * 100);
    const P = rnd(h, 0.80, 1.40);
    const V = rnd(h, 0.400, 2.00);
    const t = rndInt(h, ...g.T);
    const T = cToK(t);
    const m = three((P * V * Mtrue) / (R_ATM * T));
    const Mcalc = (m * R_ATM * T) / (P * V);
    const kCalc = Math.round(Mcalc / EM);
    const correct = formulaOf(g.emp, kCalc);
    const pctText = els.map((el, i) => `${sig(pct[i])}% ${el === 'C' ? 'carbon' : el === 'H' ? 'hydrogen' : el === 'N' ? 'nitrogen' : el === 'O' ? 'oxygen' : 'boron'}`).join(' and ');
    const kCelsius = Math.round(((m * R_ATM * t) / (P * V)) / EM);
    const candidateKs = [
      { k: 1, error: 'gave-the-empirical-formula', why: 'stopped at the empirical formula. The gas data give the molar mass, and the molecular formula is a whole-number multiple of the empirical one' },
      { k: kCalc + 1, error: 'wrong-whole-number-multiple', why: `rounded ℳ/EM to the wrong whole number (it is ${sig(Mcalc / EM, 3)}, so the multiple is ${kCalc})` },
      kCelsius >= 1 ? { k: kCelsius, error: 'celsius-not-converted', why: 'used the Celsius temperature in ℳ = mRT/PV, so the molar mass came out too small' } : null,
      { k: kCalc * 2, error: 'doubled-the-multiple', why: 'doubled the multiple, for example by treating the molar mass of the empirical formula as half its value' },
      { k: Math.max(1, kCalc - 1), error: 'wrong-whole-number-multiple', why: 'rounded ℳ/EM down to the wrong whole number' },
    ].filter((c) => c && c.k !== kCalc);
    return {
      variant: `${formulaOf(g.emp, 1)}-x${kCalc}`,
      stem: `A gaseous compound contains ${pctText} by mass. A ${up(m, 'g')} sample of the gas occupies ${up(V, 'L')} at ${up(P, 'atm')} and ${degC(t, 0)}. What is the molecular formula of the compound? (R = 0.08206 L·atm/(mol·K))`,
      ...h.choices(correct, candidateKs.map((c) => ({ value: formulaOf(g.emp, c.k), error: c.error, why: c.why }))),
      explanation: `Empirical formula: take 100 g, so ${els.map((el, i) => `${sig(pct[i])} g ${el} ÷ ${ATOMIC[el]} g/mol = ${sig(pct[i] / ATOMIC[el], 4)} mol ${el}`).join(', ')}. Dividing by the smallest gives the ratio ${els.map((el) => `${el}${g.emp[el] === 1 ? '' : g.emp[el]}`).join(' ')}, so the empirical formula is ${formulaOf(g.emp, 1)}, with a formula mass of ${sig(EM, 4)} g/mol.\nMolar mass of the gas: ℳ = mRT/(PV) with T = ${fix(t, 0)} + 273.15 = ${fix(T, 2)} K: ℳ = (${sig(m)})(0.08206)(${fix(T, 2)}) ÷ ((${sig(P)})(${sig(V)})) = ${sig(Mcalc)} g/mol.\nMultiple: ℳ ÷ EM = ${sig(Mcalc)} ÷ ${sig(EM, 4)} = ${sig(Mcalc / EM, 3)}, which is ${kCalc}, so the molecular formula is ${correct}.`,
    };
  },
});
