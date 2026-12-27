// Chapter 9, section 9-4 continued: mixtures (Dalton) and gas stoichiometry. Built 2026-11-30 for the ACS final.
// Walked from AcademiQ ch09-gases.md §9-4 "The Pressure of a Mixture of Gases: Dalton's Law" and
// "Chemical Stoichiometry and Gases":
//   P_total = ΣPᵢ and Pᴀ = Xᴀ·P_total, Xᴀ = nᴀ/n_total                           -> dalton-*
//   equal-volume cylinders at 300, 450, 600 kPa combined into one of the same volume -> dalton-combine-containers
//   volumes of gases at the same T and P follow the coefficients (propane + 5 O₂,
//     C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O(l), where only 3 volumes of product are gas)      -> gas-stoich-volume-ratio
//   8.88 g Ga + HCl, 1.00 kg S burned at 343 °C and 1.21 atm: grams -> moles -> ratio -> V = nRT/P
//                                                                                   -> gas-stoich-mass-to-volume
// The ACS guide adds: SQ-4 and PQ-9/PQ-10 (the reverse: volume of gas -> mass), PQ-11 (percent yield from a gas
// volume), SQ-5 and PQ-12/13 (partial pressure from particle counts or moles). The limiting-reactant and
// rigid-vessel pressure items combine chapter 4's limiting reactant with the gas relationships taught here.

import { registerChemTemplate } from '../generator.js';
import { sig, fix, degC, cToK, far, R_ATM, PERMANENT_GASES, pickN, pickSpread, shuffled } from './_gases.js';
import { VOLUME_RXNS, GAS_PRODUCT_RXNS, GAS_REACTANT_RXNS, find, gasesOnly } from './_reactions.js';

const CH = 'chem1-08-states-of-matter';
const three = (x) => Number(Number(x).toPrecision(3));
const rnd = (h, lo, hi) => three(lo + h.rng() * (hi - lo));
const rndInt = (h, lo, hi) => h.int(lo, hi);
const up = (v, u) => `${sig(v)} ${u}`;

// ---------------------------------------------------------------------------
// Dalton's law from moles, volume and temperature
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-dalton-from-moles-volume',
  chapterId: CH,
  section: '9-4',
  band: 3,
  name: "Dalton's law with PV = nRT: total and partial pressure from moles, volume and temperature",
  concepts: ['partial-pressure-dalton', 'ideal-gas-law'],
  generate: (rng, h) => {
    const kind = h.pick(['total-pressure', 'partial-of-one', 'moles-from-fraction', 'total-moles-from-partials']);
    const t = rndInt(h, 15, 120);
    const T = cToK(t);
    if (kind === 'total-pressure' || kind === 'partial-of-one') {
      const gases = pickSpread(h, PERMANENT_GASES, h.pick([2, 3]), 0.2);
      let V; let ns; let P;
      for (let i = 0; i < 40; i++) {
        V = rnd(h, 0.50, 8.0);
        ns = gases.map(() => rnd(h, 0.020, 0.60));
        P = (ns.reduce((a, b) => a + b, 0) * R_ATM * T) / V;
        if (P > 0.5 && P < 8) break;
      }
      const nTot = ns.reduce((a, b) => a + b, 0);
      const list = gases.map((g, i) => `${sig(ns[i])} mol of ${g.f}`).join(', ').replace(/, ([^,]+)$/, ' and $1');
      if (kind === 'total-pressure') {
        const wrongs = [
          { num: (ns[0] * R_ATM * T) / V, error: 'counted-only-one-gas', why: `used only the moles of ${gases[0].f}. Every gas in the mixture adds to the total pressure` },
          { num: (nTot * R_ATM * t) / V, error: 'celsius-not-converted', why: 'used the Celsius temperature in PV = nRT' },
          { num: (nTot * R_ATM * T) / V / gases.length, error: 'averaged-the-partial-pressures', why: 'averaged the partial pressures instead of adding them. Dalton\'s law SUMS them' },
          { num: (nTot * R_ATM * T * V), error: 'multiplied-by-v', why: 'multiplied by the volume instead of dividing by it' },
          { num: (ns.reduce((a, b) => a * b, 1) * R_ATM * T) / V, error: 'multiplied-the-moles', why: 'multiplied the amounts of the gases instead of adding them' },
          { num: P * 2, error: 'doubled-the-result', why: 'doubled the correct pressure' },
          { num: P / 2, error: 'halved-the-result', why: 'halved the correct pressure' },
        ];
        return {
          variant: `${kind}-${gases.length}`,
          stem: `A ${sig(V)} L rigid container at ${degC(t, 0)} holds ${list}. What is the total pressure in the container? (R = 0.08206 L·atm/(mol·K))`,
          ...h.choices(up(P, 'atm'), wrongs.filter((c) => c.num > 0 && far(P, c.num, 0.02)).map((c) => ({ value: up(c.num, 'atm'), error: c.error, why: c.why }))),
          explanation: `Each gas fills the whole container and acts as if it were alone, and the total pressure is the SUM of the partial pressures. Equivalent to using the total moles in PV = nRT.\nn_total = ${ns.map((n) => sig(n)).join(' + ')} = ${sig(nTot, 4)} mol; T = ${fix(t, 0)} + 273.15 = ${fix(T, 2)} K.\nP_total = n_total·RT/V = (${sig(nTot, 4)})(0.08206)(${fix(T, 2)}) ÷ ${sig(V)} = ${sig(P)} atm.`,
        };
      }
      const i = h.int(0, gases.length - 1);
      const Pi = (ns[i] * R_ATM * T) / V;
      const wrongs = [
        { num: P, error: 'reported-the-total-pressure', why: 'used the moles of ALL the gases. A partial pressure uses only the moles of the one gas asked about' },
        { num: (ns[i] * R_ATM * t) / V, error: 'celsius-not-converted', why: 'used the Celsius temperature in PV = nRT' },
        { num: P / gases.length, error: 'split-the-total-equally', why: 'split the total pressure equally among the gases, though they are present in different amounts' },
        { num: (ns[i] * R_ATM * T * V), error: 'multiplied-by-v', why: 'multiplied by the volume instead of dividing by it' },
        { num: (ns[i] / nTot) * P * P, error: 'applied-the-fraction-twice', why: 'multiplied by the mole fraction and again by the total pressure' },
        { num: Pi * 2, error: 'doubled-the-result', why: 'doubled the correct partial pressure' },
        { num: Pi / 2, error: 'halved-the-result', why: 'halved the correct partial pressure' },
      ];
      return {
        variant: `${kind}-${gases.length}`,
        stem: `A ${sig(V)} L rigid container at ${degC(t, 0)} holds ${list}. What is the partial pressure of ${gases[i].f}? (R = 0.08206 L·atm/(mol·K))`,
        ...h.choices(up(Pi, 'atm'), wrongs.filter((c) => c.num > 0 && far(Pi, c.num, 0.02)).map((c) => ({ value: up(c.num, 'atm'), error: c.error, why: c.why }))),
        explanation: `A partial pressure is the pressure that gas would exert alone in the same container: P = nRT/V with only ITS moles.\nT = ${fix(t, 0)} + 273.15 = ${fix(T, 2)} K.\nP(${gases[i].f}) = (${sig(ns[i])})(0.08206)(${fix(T, 2)}) ÷ ${sig(V)} = ${sig(Pi)} atm. (Check: this is ${sig(ns[i] / nTot, 3)} of the ${sig(P)} atm total, the same fraction as its share of the moles.)`,
      };
    }
    if (kind === 'moles-from-fraction') {
      const [g1, g2] = pickSpread(h, PERMANENT_GASES, 2, 0.25);
      const X = three(0.15 + h.rng() * 0.7);
      const Ptot = rnd(h, 0.80, 4.00);
      const V = rnd(h, 0.50, 9.0);
      const nTot = (Ptot * V) / (R_ATM * T);
      const n = X * nTot;
      const [first, second] = h.rng() < 0.5 ? [g1, g2] : [g2, g1];
      return {
        variant: kind,
        stem: `A ${sig(V)} L container at ${degC(t, 0)} holds a mixture of ${first.f} and ${second.f} at a total pressure of ${up(Ptot, 'atm')}. The mole fraction of ${first.f} is ${X.toFixed(2)}. How many moles of ${first.f} are in the container? (R = 0.08206 L·atm/(mol·K))`.replace(`${X.toFixed(2)}.`, `${sig(X)}.`),
        ...h.choices(`${sig(n)} mol`, [
          { num: nTot, error: 'used-total-moles', why: 'found the moles of ALL the gas and never applied the mole fraction' },
          { num: (1 - X) * nTot, error: 'used-the-other-gas-fraction', why: `used 1 − X, which is the mole fraction of ${second.f}` },
          { num: (X * Ptot * V) / (R_ATM * t), error: 'celsius-not-converted', why: 'used the Celsius temperature in PV = nRT' },
          { num: (X * Ptot) / (R_ATM * T * V), error: 'inverted-volume', why: 'divided by the volume where PV = nRT multiplies it' },
          { num: n * 2, error: 'doubled-the-result', why: 'doubled the correct number of moles' },
          { num: n / 2, error: 'halved-the-result', why: 'halved the correct number of moles' },
        ].filter((c) => c.num > 0 && far(n, c.num, 0.02)).map((c) => ({ value: `${sig(c.num)} mol`, error: c.error, why: c.why }))),
        explanation: `Partial pressure: P(${first.f}) = X × P_total = ${sig(X)} × ${sig(Ptot)} atm = ${sig(X * Ptot, 4)} atm.\nThen n = PV/(RT) with T = ${fix(t, 0)} + 273.15 = ${fix(T, 2)} K: n = (${sig(X * Ptot, 4)})(${sig(V)}) ÷ ((0.08206)(${fix(T, 2)})) = ${sig(n)} mol.\n(Equivalently, total moles ${sig(nTot, 4)} mol × ${sig(X)}.)`,
      };
    }
    const [g1, g2] = pickSpread(h, PERMANENT_GASES, 2, 0.25);
    const P1 = rnd(h, 0.20, 1.20);
    const P2 = rnd(h, 0.20, 1.20);
    const V = rnd(h, 2.0, 12.0);
    const nTot = ((P1 + P2) * V) / (R_ATM * T);
    return {
      variant: kind,
      stem: `A ${sig(V)} L container at ${degC(t, 0)} holds a mixture of ${g1.f} and ${g2.f}. The partial pressures are P(${g1.f}) = ${sig(P1)} atm and P(${g2.f}) = ${sig(P2)} atm. How many moles of gas are present in total? (R = 0.08206 L·atm/(mol·K))`,
      ...h.choices(`${sig(nTot)} mol`, [
        { num: (P1 * V) / (R_ATM * T), error: 'counted-only-one-gas', why: `used only the partial pressure of ${g1.f}, which counts only its moles` },
        { num: (((P1 + P2) / 2) * V) / (R_ATM * T), error: 'averaged-the-partial-pressures', why: 'averaged the partial pressures; the total pressure is their sum' },
        { num: ((P1 + P2) * V) / (R_ATM * t), error: 'celsius-not-converted', why: 'used the Celsius temperature in PV = nRT' },
        { num: (P1 * P2 * V) / (R_ATM * T), error: 'multiplied-the-pressures', why: 'multiplied the partial pressures instead of adding them' },
        { num: nTot * 2, error: 'doubled-the-result', why: 'doubled the correct number of moles' },
        { num: nTot / 2, error: 'halved-the-result', why: 'halved the correct number of moles' },
      ].filter((c) => c.num > 0 && far(nTot, c.num, 0.02)).map((c) => ({ value: `${sig(c.num)} mol`, error: c.error, why: c.why }))),
      explanation: `Dalton's law: P_total = ${sig(P1)} + ${sig(P2)} = ${sig(P1 + P2, 3)} atm. Then n_total = P·V/(RT) with T = ${fix(t, 0)} + 273.15 = ${fix(T, 2)} K: n = (${sig(P1 + P2, 3)})(${sig(V)}) ÷ ((0.08206)(${fix(T, 2)})) = ${sig(nTot)} mol.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Mole fractions from masses
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-dalton-mole-fraction-mass',
  chapterId: CH,
  section: '9-4',
  band: 3,
  name: 'Partial pressure from the masses of the gases in a mixture',
  concepts: ['partial-pressure-dalton'],
  generate: (rng, h) => {
    const [a, b] = pickSpread(h, PERMANENT_GASES, 2, 0.5);
    const mA = rnd(h, 1.0, 40);
    const mB = rnd(h, 1.0, 40);
    const nA = mA / a.M;
    const nB = mB / b.M;
    const Ptot = rnd(h, 0.80, 5.0);
    const XA = nA / (nA + nB);
    const askX = h.rng() < 0.4;
    const massFrac = mA / (mA + mB);
    const stemBase = `A gas mixture contains ${sig(mA)} g of ${a.f} and ${sig(mB)} g of ${b.f}`;
    if (askX) {
      return {
        variant: 'mole-fraction',
        stem: `${stemBase}. What is the mole fraction of ${a.f}?`,
        ...h.choices(sig(XA), [
          { num: massFrac, error: 'used-mass-fraction', why: 'divided by the total MASS. A mole fraction counts MOLES, so each mass must first be divided by its own molar mass' },
          { num: 1 - XA, error: 'gave-the-other-gas', why: `gave the mole fraction of ${b.f}` },
          { num: nA / nB, error: 'used-a-ratio-of-moles', why: 'divided moles of one gas by moles of the other. A mole fraction divides by the TOTAL moles' },
          { num: 0.5, error: 'assumed-equal-amounts', why: 'assumed equal amounts, but the masses and molar masses differ' },
          { num: XA * XA, error: 'squared-the-fraction', why: 'squared the mole fraction' },
          { num: Math.min(0.99, XA * 1.5), error: 'scaled-the-fraction-wrongly', why: 'scaled the mole fraction by an arbitrary factor' },
        ].filter((c) => far(XA, c.num, 0.02)).map((c) => ({ value: sig(c.num), error: c.error, why: c.why }))),
        explanation: `Moles: n(${a.f}) = ${sig(mA)} g ÷ ${sig(a.M, 4)} g/mol = ${sig(nA, 4)} mol; n(${b.f}) = ${sig(mB)} g ÷ ${sig(b.M, 4)} g/mol = ${sig(nB, 4)} mol.\nX(${a.f}) = ${sig(nA, 4)} ÷ (${sig(nA, 4)} + ${sig(nB, 4)}) = ${sig(XA)}.`,
      };
    }
    const PA = XA * Ptot;
    return {
      variant: 'partial-pressure',
      stem: `${stemBase}, at a total pressure of ${up(Ptot, 'atm')}. What is the partial pressure of ${a.f}?`,
      ...h.choices(up(PA, 'atm'), [
        { num: massFrac * Ptot, error: 'used-mass-fraction', why: 'used the fraction of the total MASS. Partial pressure follows the fraction of MOLES, and a light gas has many more moles per gram' },
        { num: (1 - XA) * Ptot, error: 'gave-the-other-gas', why: `gave the partial pressure of ${b.f}` },
        { num: Ptot / 2, error: 'split-the-total-equally', why: 'split the total pressure equally, though the gases are present in different numbers of moles' },
        { num: (nA / nB) * Ptot, error: 'used-a-ratio-of-moles', why: 'multiplied by a ratio of moles instead of a fraction of the total moles' },
        { num: XA * XA * Ptot, error: 'squared-the-fraction', why: 'squared the mole fraction' },
        { num: Ptot, error: 'reported-the-total-pressure', why: 'gave the total pressure instead of the partial pressure of one gas' },
      ].filter((c) => far(PA, c.num, 0.02)).map((c) => ({ value: up(c.num, 'atm'), error: c.error, why: c.why }))),
      explanation: `Partial pressure = mole fraction × total pressure, and the mole fraction needs MOLES.\nn(${a.f}) = ${sig(mA)} g ÷ ${sig(a.M, 4)} g/mol = ${sig(nA, 4)} mol; n(${b.f}) = ${sig(mB)} g ÷ ${sig(b.M, 4)} g/mol = ${sig(nB, 4)} mol.\nX(${a.f}) = ${sig(nA, 4)} ÷ ${sig(nA + nB, 4)} = ${sig(XA, 4)}.\nP(${a.f}) = ${sig(XA, 4)} × ${sig(Ptot)} atm = ${sig(PA)} atm.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Gases combined from separate containers
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-dalton-combine-containers',
  chapterId: CH,
  section: '9-4',
  band: 4,
  name: 'Gases from separate containers mixed together at constant temperature',
  concepts: ['partial-pressure-dalton'],
  generate: (rng, h) => {
    const kind = h.pick(['connected-flasks', 'into-new-vessel', 'same-volume-cylinders']);
    const [a, b] = pickSpread(h, PERMANENT_GASES, 2, 0.2);
    if (kind === 'same-volume-cylinders') {
      const n = h.pick([2, 3]);
      const Ps = Array.from({ length: n }, () => rndInt(h, 2, 12) * 50);       // kPa, multiples of 50
      const factor = h.pick([1, 1, 0.5, 2]);
      const total = Ps.reduce((s, x) => s + x, 0) / factor;
      const gases = pickSpread(h, PERMANENT_GASES, n, 0.15);
      const where = factor === 1 ? 'into one empty cylinder of the same volume' : factor === 0.5 ? 'into one empty cylinder with half the volume of each original' : 'into one empty cylinder with twice the volume of each original';
      return {
        variant: kind,
        stem: `${n === 2 ? 'Two' : 'Three'} cylinders of equal volume at the same temperature contain ${gases.map((g, i) => `${g.f} at ${Ps[i]} kPa`).join(', ').replace(/, ([^,]+)$/, ' and $1')}. All of the gas is transferred ${where}, at the same temperature. What is the total pressure in the new cylinder?`,
        ...h.choices(`${sig(total)} kPa`, [
          { num: Ps.reduce((s, x) => s + x, 0) / n, error: 'averaged-the-pressures', why: 'averaged the starting pressures. The gases are all squeezed into one container, so their contributions ADD' },
          factor !== 1 && { num: Ps.reduce((s, x) => s + x, 0) * factor, error: 'volume-change-applied-backward', why: 'applied the change in volume the wrong way. A smaller container raises the pressure, a larger one lowers it' },
          factor !== 1 && { num: Ps.reduce((s, x) => s + x, 0), error: 'ignored-the-change-in-volume', why: 'added the starting pressures and ignored that the gases moved into a container of a different volume' },
          { num: Math.max(...Ps), error: 'took-the-largest-pressure', why: 'took the largest starting pressure and ignored the others' },
          { num: Ps.reduce((s, x) => s * x, 1) / 1000, error: 'multiplied-the-pressures', why: 'multiplied the pressures instead of adding them' },
          { num: Ps.reduce((s, x) => s + x, 0) / factor / n, error: 'averaged-after-the-volume-change', why: 'averaged the pressures after correcting for the volume change; the gases add' },
          factor === 1 && { num: Ps.reduce((s, x) => s + x, 0) * n, error: 'multiplied-by-the-number-of-cylinders', why: 'multiplied the total by the number of cylinders, counting the pressure of each gas more than once' },
          factor === 1 && { num: Ps.reduce((s, x) => s + x, 0) / 2, error: 'halved-the-total', why: 'halved the total, as if the gas had moved into a container twice as large' },
        ].filter((c) => c && c.num > 0 && far(total, c.num, 0.02)).map((c) => ({ value: `${sig(c.num)} kPa`, error: c.error, why: c.why }))),
        explanation: `At constant temperature each gas obeys Boyle's law as it spreads into its new volume, and the new total pressure is the sum of the partial pressures (Dalton).\nFor equal volumes each gas keeps its pressure when it moves into a container of the SAME volume, so the partial pressures are ${Ps.join(', ')} kPa and they add: ${Ps.reduce((s, x) => s + x, 0)} kPa.${factor === 1 ? '' : `\nThe new cylinder has ${factor === 0.5 ? 'half' : 'twice'} the volume, so every partial pressure is multiplied by ${factor === 0.5 ? '2' : '1/2'}: ${Ps.reduce((s, x) => s + x, 0)} ÷ ${factor} = ${sig(total)} kPa.`}`,
      };
    }
    const VA = rnd(h, 1.0, 6.0);
    // Flasks of nearly equal size make an averaging mistake land on the right answer, so the two volumes must differ clearly.
    let VB = rnd(h, 1.0, 6.0);
    for (let i = 0; i < 40 && Math.abs(VB - VA) / VA < 0.45; i++) VB = rnd(h, 1.0, 6.0);
    const PA = rnd(h, 0.50, 4.00);
    const PB = rnd(h, 0.50, 4.00);
    if (kind === 'connected-flasks') {
      const Vtot = VA + VB;
      const askPartial = h.rng() < 0.55;
      const PAnew = (PA * VA) / Vtot;
      const PBnew = (PB * VB) / Vtot;
      if (askPartial) {
        return {
          variant: kind,
          stem: `Flask 1 (${sig(VA)} L) holds ${a.f} at ${up(PA, 'atm')}. Flask 2 (${sig(VB)} L) holds ${b.f} at ${up(PB, 'atm')}. The two flasks are at the same temperature. A stopcock between them is opened and the gases mix. What is the partial pressure of ${a.f} afterward?`,
          ...h.choices(up(PAnew, 'atm'), [
            { num: PA, error: 'partial-pressure-unchanged', why: `kept the original pressure. ${a.f} now spreads into a larger volume, so its partial pressure falls (Boyle's law)` },
            { num: (PA * VA) / VA, error: 'forgot-the-new-volume', why: 'divided by the original volume again, so the expansion was ignored' },
            { num: (PA * Vtot) / VA, error: 'inverted-volume-ratio', why: 'multiplied by the volume ratio the wrong way. Spreading into more room LOWERS the pressure' },
            { num: (PA + PB) / 2, error: 'averaged-the-two-pressures', why: 'averaged the two starting pressures, which mixes up different gases and ignores the flask volumes' },
            { num: PA + PB, error: 'added-the-two-pressures', why: `added the two starting pressures. That would be the total only if both gases had been squeezed into a container of the same volume as each started in; and it would not be the partial pressure of ${a.f} alone` },
            { num: (PA * VB) / Vtot, error: 'used-the-wrong-flask-volume', why: `used the volume of the OTHER flask. ${a.f} started in flask 1 and its pressure scales by V₁/(V₁ + V₂)` },
            { num: PAnew * 2, error: 'doubled-the-result', why: 'doubled the correct partial pressure' },
          ].filter((c) => far(PAnew, c.num, 0.02)).map((c) => ({ value: up(c.num, 'atm'), error: c.error, why: c.why }))),
          explanation: `After the stopcock opens, ${a.f} spreads through both flasks: V_final = ${sig(VA)} + ${sig(VB)} = ${sig(Vtot, 3)} L. At constant temperature P₁V₁ = P₂V₂ for ${a.f} alone.\nP(${a.f}) = ${sig(PA)} atm × ${sig(VA)} L ÷ ${sig(Vtot, 3)} L = ${sig(PAnew)} atm.\n(For ${b.f}: ${sig(PBnew)} atm, so the total pressure is ${sig(PAnew + PBnew)} atm.)`,
        };
      }
      const total = PAnew + PBnew;
      return {
        variant: `${kind}-total`,
        stem: `Flask 1 (${sig(VA)} L) holds ${a.f} at ${up(PA, 'atm')}. Flask 2 (${sig(VB)} L) holds ${b.f} at ${up(PB, 'atm')}. The two flasks are at the same temperature. A stopcock between them is opened and the gases mix. What is the total pressure afterward?`,
        ...h.choices(up(total, 'atm'), [
          { num: PA + PB, error: 'added-the-pressures-without-the-volumes', why: 'added the starting pressures. Each gas expands into the larger combined volume, so each partial pressure first drops' },
          { num: (PA + PB) / 2, error: 'averaged-the-two-pressures', why: 'averaged the two starting pressures, ignoring the flask volumes' },
          { num: (PA * VA + PB * VB) / VA, error: 'divided-by-flask-1-only', why: 'divided by the volume of flask 1 only, not the combined volume' },
          { num: (PA * VB + PB * VA) / Vtot, error: 'crossed-the-volumes', why: 'multiplied each pressure by the OTHER flask\'s volume' },
          { num: (PA * VA + PB * VB), error: 'forgot-to-divide-by-the-volume', why: 'added the products P × V and never divided by the final volume' },
          { num: ((PA * VA + PB * VB) * 2) / Vtot, error: 'doubled-the-result', why: 'doubled the correct sum' },
        ].filter((c) => far(total, c.num, 0.02)).map((c) => ({ value: up(c.num, 'atm'), error: c.error, why: c.why }))),
        explanation: `Each gas spreads through both flasks (V = ${sig(VA)} + ${sig(VB)} = ${sig(VA + VB, 3)} L) and its partial pressure follows P₁V₁ = P₂V₂.\nP(${a.f}) = ${sig(PA)} × ${sig(VA)} ÷ ${sig(VA + VB, 3)} = ${sig(PAnew)} atm; P(${b.f}) = ${sig(PB)} × ${sig(VB)} ÷ ${sig(VA + VB, 3)} = ${sig(PBnew)} atm.\nDalton: total = ${sig(PAnew)} + ${sig(PBnew)} = ${sig(total)} atm.`,
      };
    }
    const Vnew = rnd(h, 1.5, 9.0);
    const PAnew = (PA * VA) / Vnew;
    const PBnew = (PB * VB) / Vnew;
    const total = PAnew + PBnew;
    return {
      variant: kind,
      stem: `A ${sig(VA)} L flask holds ${a.f} at ${up(PA, 'atm')} and a ${sig(VB)} L flask holds ${b.f} at ${up(PB, 'atm')}, both at the same temperature. Both gases are transferred into an empty ${sig(Vnew)} L vessel at that same temperature. What is the total pressure in the vessel?`,
      ...h.choices(up(total, 'atm'), [
        { num: PA + PB, error: 'added-the-pressures-without-the-volumes', why: 'added the starting pressures; each gas goes into a vessel of a different size from its own flask' },
        { num: (PA * VA + PB * VB) / (VA + VB), error: 'divided-by-the-sum-of-the-old-volumes', why: 'divided by the sum of the two old volumes, though the gases went into a vessel of a different volume' },
        { num: (PA * Vnew) / VA + (PB * Vnew) / VB, error: 'inverted-volume-ratios', why: 'multiplied by the volume ratios upside down' },
        { num: (PA + PB) / 2, error: 'averaged-the-two-pressures', why: 'averaged the starting pressures' },
        { num: (PA * VA) / Vnew, error: 'counted-only-the-first-gas', why: `found the pressure of ${a.f} only; ${b.f} adds to it` },
        { num: total * 2, error: 'doubled-the-result', why: 'doubled the correct total' },
        { num: total / 2, error: 'halved-the-result', why: 'halved the correct total' },
      ].filter((c) => far(total, c.num, 0.02)).map((c) => ({ value: up(c.num, 'atm'), error: c.error, why: c.why }))),
      explanation: `Each gas ends up alone-in-the-vessel at its own partial pressure, by Boyle's law (P₁V₁ = P₂V₂):\nP(${a.f}) = ${sig(PA)} atm × ${sig(VA)} L ÷ ${sig(Vnew)} L = ${sig(PAnew)} atm.\nP(${b.f}) = ${sig(PB)} atm × ${sig(VB)} L ÷ ${sig(Vnew)} L = ${sig(PBnew)} atm.\nTotal (Dalton) = ${sig(PAnew)} + ${sig(PBnew)} = ${sig(total)} atm.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Mixtures in words and particles, no arithmetic
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-dalton-particle-picture',
  mental: true,
  chapterId: CH,
  section: '9-4',
  band: 2,
  name: "Dalton's law from particle counts, equal moles and added gas",
  concepts: ['partial-pressure-dalton', 'ideal-gas-properties'],
  generate: (rng, h) => {
    const kind = h.pick(['largest-partial', 'ratio-from-counts', 'equal-moles', 'add-a-gas', 'ratio-from-pressures', 'fraction-from-counts']);
    if (kind === 'largest-partial' || kind === 'fraction-from-counts') {
      let counts;
      do { counts = [h.int(1, 8), h.int(1, 8), h.int(1, 8)]; } while (new Set(counts).size < 3);
      const names = ['A', 'B', 'C'];
      const total = counts.reduce((s, x) => s + x, 0);
      const desc = `${counts[0]} particles of gas A, ${counts[1]} of gas B and ${counts[2]} of gas C`;
      if (kind === 'largest-partial') {
        const max = counts.indexOf(Math.max(...counts));
        const min = counts.indexOf(Math.min(...counts));
        return {
          variant: kind,
          stem: `A rigid container holds an ideal-gas mixture of ${desc}. Which gas has the LARGEST partial pressure?`,
          ...h.choices(`Gas ${names[max]}`, [
            ...names.filter((_, i) => i !== max).map((n, j) => ({ value: `Gas ${n}`, error: 'picked-fewer-particles', why: `gas ${n} has fewer particles, so a smaller partial pressure. Partial pressure follows the number of moles (particles)` })),
            { value: 'All three are equal', error: 'assumed-equal', why: 'the partial pressures are equal only if the numbers of particles are equal' },
          ]),
          explanation: `At the same temperature and volume, a gas's partial pressure is proportional to its number of moles (particles). The counts are ${counts.join(', ')}, so gas ${names[max]} (${counts[max]} particles) has the largest partial pressure and gas ${names[min]} (${counts[min]}) the smallest.`,
        };
      }
      const i = h.int(0, 2);
      const Ptot = h.pick([1.2, 2.4, 3.6, 6.0]);
      const PA = (counts[i] / total) * Ptot;
      return {
        variant: kind,
        stem: `A rigid container holds an ideal-gas mixture of ${desc}, at a total pressure of ${Ptot.toFixed(1)} atm. What is the partial pressure of gas ${names[i]}?`,
        ...h.choices(up(PA, 'atm'), [
          { num: Ptot / 3, error: 'split-the-total-equally', why: 'split the total pressure equally among three gases, though they have different numbers of particles' },
          { num: (counts[i] / Math.max(...counts)) * Ptot, error: 'divided-by-the-largest-count', why: 'divided by the largest count instead of by the total number of particles' },
          { num: (counts[i] / (total - counts[i])) * Ptot, error: 'divided-by-the-other-gases', why: 'divided by the particles of the OTHER gases instead of the total' },
          { num: ((total - counts[i]) / total) * Ptot, error: 'gave-the-rest-of-the-pressure', why: `gave the pressure of all the OTHER gases together` },
          { num: (counts[i] / 10) * Ptot, error: 'divided-by-ten', why: 'divided the count by 10 instead of by the total number of particles' },
          { num: (counts[i] / (counts[i] + Math.max(...counts))) * Ptot, error: 'compared-with-the-largest-only', why: 'compared the gas only with the gas that has the most particles' },
          { num: Ptot, error: 'reported-the-total-pressure', why: 'gave the total pressure rather than the partial pressure of one gas' },
          { num: Ptot * (counts[i] / total) ** 2, error: 'squared-the-fraction', why: 'squared the mole fraction' },
          { num: (Ptot * counts[i]) / (total * 2), error: 'halved-the-fraction', why: 'halved the mole fraction, as if the gas were a diatomic molecule counted as two particles' },
        ].filter((c) => far(PA, c.num, 0.02)).map((c) => ({ value: up(c.num, 'atm'), error: c.error, why: c.why }))),
        explanation: `Mole fraction = particles of the gas ÷ total particles = ${counts[i]} ÷ ${total}. Partial pressure = mole fraction × total pressure = (${counts[i]}/${total}) × ${Ptot.toFixed(1)} atm = ${sig(PA)} atm.`,
      };
    }
    if (kind === 'ratio-from-counts') {
      const [x, y] = [h.int(1, 4), h.int(5, 9)];
      const [g1, g2] = pickN(h, ['He', 'Ne', 'Ar', 'N₂', 'O₂', 'CO₂'], 2);
      return {
        variant: kind,
        stem: `A container holds ${x} particles of ${g1} and ${y} particles of ${g2}, all behaving ideally. What is the ratio P(${g1}) : P(${g2})?`,
        ...h.choices(`${x} : ${y}`, [
          { value: `${y} : ${x}`, error: 'ratio-inverted', why: 'inverted the ratio. The gas with fewer particles has the SMALLER partial pressure' },
          { value: '1 : 1', error: 'assumed-equal', why: 'assumed equal partial pressures, which needs equal numbers of particles' },
          { value: `${x} : ${x + y}`, error: 'compared-with-the-total', why: 'compared one gas with the TOTAL; the question asks for the ratio of the two partial pressures' },
          { value: `${x * x} : ${y * y}`, error: 'squared-the-ratio', why: 'squared the counts; partial pressure is proportional to the number of particles itself' },
        ]),
        explanation: `At the same T and V, partial pressure is proportional to moles (particles), so P(${g1}) : P(${g2}) = ${x} : ${y}. The identity of the gas does not matter.`,
      };
    }
    if (kind === 'equal-moles') {
      const [lo, hi] = pickSpread(h, PERMANENT_GASES, 2, 0.5).sort((a, b) => a.M - b.M);
      return {
        variant: kind,
        stem: `A gas mixture contains equal numbers of moles of ${lo.f} and ${hi.f}. Which statement about their partial pressures is true?`,
        ...h.choices('The two partial pressures are the same.', [
          { value: `The partial pressure of ${hi.f} is greater, because it has the greater molar mass.`, error: 'heavier-gas-higher-partial-pressure', why: 'partial pressure depends on the number of moles, not on the molar mass' },
          { value: `The partial pressure of ${lo.f} is greater, because its molecules move faster.`, error: 'faster-gas-higher-partial-pressure', why: 'lighter molecules move faster, but each collision carries less momentum; for equal moles the pressures are equal' },
          { value: `The partial pressure of ${hi.f} is ${sig(hi.M / lo.M, 2)} times that of ${lo.f}, in proportion to the molar masses.`, error: 'used-the-molar-mass-ratio', why: 'the molar mass ratio would compare equal MASSES, not equal moles' },
        ]),
        explanation: `P(gas) = n(gas)RT/V. For equal moles, T and V the partial pressures are equal; the molar mass never appears. The mole fractions are both 0.5, so each gas supplies half the total pressure.`,
      };
    }
    if (kind === 'add-a-gas') {
      const [g1, g2] = pickN(h, ['N₂', 'O₂', 'Ar', 'He', 'CO₂'], 2);
      const P1 = h.pick([1.0, 1.5, 2.0]);
      const add = h.pick([0.5, 1.0, 1.5]);
      return {
        variant: kind,
        stem: `A rigid tank holds ${g1} at ${P1.toFixed(1)} atm. More gas, ${g2}, is pumped in at constant temperature until the total pressure is ${(P1 + add).toFixed(1)} atm. What is the partial pressure of ${g1} now?`,
        ...h.choices(`${P1.toFixed(1)} atm`, [
          { value: `${((P1 + add) / 2).toFixed(2)} atm`, error: 'split-the-total-equally', why: 'split the new total between the two gases. The first gas has not changed: it still fills the same volume at the same temperature' },
          { value: `${(P1 + add).toFixed(1)} atm`, error: 'reported-the-total', why: 'gave the new total pressure instead of the partial pressure of the first gas' },
          { value: `${add.toFixed(1)} atm`, error: 'gave-the-added-pressure', why: `gave the partial pressure of the ${g2} that was added` },
          { value: `${((P1 * P1) / (P1 + add)).toFixed(2)} atm`, error: 'diluted-by-the-added-gas', why: 'assumed the added gas dilutes the first gas and lowers its pressure. Ideal gases do not interact, so each keeps its own pressure' },
        ]),
        explanation: `Each ideal gas acts as if the other were not there. ${g1} has the same moles in the same volume at the same temperature, so its partial pressure stays ${P1.toFixed(1)} atm. The new gas adds ${add.toFixed(1)} atm, and the total is ${P1.toFixed(1)} + ${add.toFixed(1)} = ${(P1 + add).toFixed(1)} atm (Dalton's law).`,
      };
    }
    const [g1, g2] = pickN(h, ['He', 'Ne', 'Ar', 'N₂', 'O₂'], 2);
    const f = h.pick([2, 3, 4]);
    const P1 = h.pick([0.30, 0.40, 0.60]);
    return {
      variant: kind,
      stem: `In a rigid container the partial pressure of ${g1} is ${P1.toFixed(2)} atm and the partial pressure of ${g2} is ${(P1 * f).toFixed(2)} atm. What is the ratio of the moles of ${g2} to the moles of ${g1}?`,
      ...h.choices(`${f} : 1`, [
        { value: `1 : ${f}`, error: 'ratio-inverted', why: 'inverted the ratio. The gas with the larger partial pressure has MORE moles' },
        { value: `${f * f} : 1`, error: 'squared-the-ratio', why: 'squared the pressure ratio; moles are proportional to partial pressure itself' },
        { value: `${f + 1} : 1`, error: 'added-one', why: 'added the total pressure into the ratio instead of comparing the two partial pressures' },
        { value: '1 : 1', error: 'assumed-equal', why: 'equal moles would give equal partial pressures; these differ' },
      ]),
      explanation: `At the same T and V, partial pressure is proportional to moles, so n(${g2}) : n(${g1}) = ${(P1 * f).toFixed(2)} : ${P1.toFixed(2)} = ${f} : 1.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Gas stoichiometry 1: volume to volume at the same T and P
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-gas-stoich-volume-ratio',
  chapterId: CH,
  section: '9-4',
  band: 2,
  name: 'Gas volumes follow the coefficients (same temperature and pressure)',
  concepts: ['gas-stoichiometry'],
  generate: (rng, h) => {
    const rxn = h.pick(VOLUME_RXNS);
    const gasSp = [...rxn.reactants, ...rxn.products].filter((s) => s.state === 'g');
    const kind = h.pick(['volume-to-volume', 'volume-to-volume', 'total-gas-produced']);
    const same = 'All volumes are measured at the same temperature and pressure.';
    if (kind === 'volume-to-volume') {
      // Equal coefficients make every ratio-based mistake land on the right answer, so the pair must differ.
      let [X, Y] = pickN(h, gasSp, 2);
      for (let i = 0; i < 30 && X.coef === Y.coef; i++) [X, Y] = pickN(h, gasSp, 2);
      const V = h.pick([rnd(h, 1.5, 25), rndInt(h, 2, 40), rnd(h, 5, 60)]);
      const ans = (V * Y.coef) / X.coef;
      const xIsReactant = rxn.reactants.includes(X);
      const stemMid = xIsReactant
        ? `${up(V, 'L')} of ${X.f} reacts completely`
        : `${up(V, 'L')} of ${X.f} is formed`;
      const askY = rxn.reactants.includes(Y) ? `What volume of ${Y.f} is consumed?` : `What volume of ${Y.f} is formed?`;
      return {
        variant: `${kind}`,
        stem: `${rxn.equation}\nIn this reaction, ${stemMid}. ${same} ${askY}`,
        ...h.choices(up(ans, 'L'), [
          { num: (V * X.coef) / Y.coef, error: 'ratio-inverted', why: 'inverted the ratio of coefficients. The coefficient of the species you WANT goes on top' },
          { num: V, error: 'assumed-one-to-one', why: 'assumed equal volumes. Volumes follow the coefficients, which are not 1:1 here' },
          { num: (V * Y.M) / X.M, error: 'used-molar-masses', why: 'used the ratio of molar masses. At the same T and P it is the NUMBER of molecules (the coefficients) that sets the volume, not their mass' },
          { num: V * Y.coef, error: 'forgot-to-divide-by-the-coefficient', why: `multiplied by the coefficient of ${Y.f} but did not divide by the coefficient of ${X.f}` },
          { num: V + (Y.coef - X.coef), error: 'added-the-coefficient-difference', why: 'added the difference of the coefficients; volumes scale by a ratio, they are not shifted' },
          { num: (V * Y.coef) / (X.coef + Y.coef), error: 'divided-by-the-sum-of-the-coefficients', why: 'divided by the sum of the two coefficients instead of by the coefficient of the given species' },
          { num: (V * (X.coef + Y.coef)) / X.coef, error: 'used-the-sum-of-the-coefficients', why: 'used the sum of the two coefficients where only the coefficient of the wanted species belongs on top' },
          { num: (V * Y.coef) / (X.coef * 2), error: 'halved-the-ratio', why: 'halved the ratio, for example by treating a diatomic molecule as two separate atoms' },
        ].filter((c) => c.num > 0 && far(ans, c.num, 0.02)).map((c) => ({ value: up(c.num, 'L'), error: c.error, why: c.why }))),
        explanation: `For gases at the same T and P, volume is proportional to moles, so the coefficients are volume ratios: ${X.coef} volume${X.coef === 1 ? '' : 's'} of ${X.f} goes with ${Y.coef} volume${Y.coef === 1 ? '' : 's'} of ${Y.f}.\nV(${Y.f}) = ${sig(V)} L ${X.f} × (${Y.coef} L ${Y.f} ÷ ${X.coef} L ${X.f}) = ${sig(ans)} L.`,
      };
    }
    const gasProd = rxn.products.filter((s) => s.state === 'g');
    const totalCoef = gasProd.reduce((s, x) => s + x.coef, 0);
    const allCoef = rxn.products.reduce((s, x) => s + x.coef, 0);
    // When the gas volume of the products equals the given reactant's, "no change" is the right answer, so pick another reactant.
    const eligible = rxn.reactants.filter((s) => s.coef !== totalCoef);
    const X = h.pick(eligible.length ? eligible : rxn.reactants);
    const V = rnd(h, 2.0, 40);
    const ans = (V * totalCoef) / X.coef;
    const cands = [
      { num: (V * (rxn.reactants.reduce((s, x) => s + x.coef, 0) + allCoef)) / X.coef, error: 'counted-every-species', why: 'added up the coefficients of every species, reactants and products' },
      { num: (V * gasProd.reduce((s, x) => s + x.M, 0)) / X.M, error: 'used-molar-masses', why: 'used the ratio of molar masses. At the same T and P it is the number of molecules (the coefficients) that sets the volume, not their mass' },
      { num: (V * totalCoef) / (2 * X.coef), error: 'halved-the-ratio', why: 'halved the ratio, for example by treating a diatomic molecule as two separate atoms' },
      { num: (V * allCoef) / X.coef, error: 'counted-the-liquid-water', why: 'counted every product, including the liquid. A liquid takes up almost no volume compared with a gas and is not part of the gas volume' },
      { num: (V * gasProd[0].coef) / X.coef, error: 'counted-only-one-product', why: 'counted the volume of only one gaseous product' },
      { num: (V * X.coef) / totalCoef, error: 'ratio-inverted', why: 'inverted the ratio of coefficients' },
      { num: V * totalCoef, error: 'forgot-to-divide-by-the-coefficient', why: `multiplied by the total of the product coefficients without dividing by the coefficient of ${X.f}` },
      { num: V, error: 'assumed-no-change-in-volume', why: 'assumed the volume of gas does not change in the reaction' },
      { num: (V * rxn.reactants.reduce((s, x) => s + x.coef, 0)) / X.coef, error: 'counted-the-reactants', why: 'added up the reactant coefficients instead of the gaseous product coefficients' },
      { num: (V * (totalCoef - X.coef)) / X.coef, error: 'subtracted-the-reactant-coefficient', why: 'subtracted the coefficient of the reactant from the products, which gives the CHANGE in volume, not the volume of the products' },
    ];
    return {
      variant: kind,
      stem: `${rxn.equation}\n${up(V, 'L')} of ${X.f} reacts completely with an excess of the other reactant. ${same} What is the total volume of GASEOUS products formed?`,
      ...h.choices(up(ans, 'L'), cands.filter((c) => c.num > 0 && far(ans, c.num, 0.02)).map((c) => ({ value: up(c.num, 'L'), error: c.error, why: c.why }))),
      explanation: `Only gases count toward the gas volume. Gaseous products: ${gasProd.map((s) => `${s.coef} ${s.f}(g)`).join(' + ')}, a total of ${totalCoef} volumes${allCoef !== totalCoef ? ` (the ${allCoef - totalCoef} volumes of H₂O are liquid and add no gas)` : ''}.\n${X.coef} volume${X.coef === 1 ? '' : 's'} of ${X.f} gives ${totalCoef} volumes of gas, so V = ${sig(V)} L × (${totalCoef} ÷ ${X.coef}) = ${sig(ans)} L.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Gas stoichiometry 2: mass of a solid or liquid to a volume of gas
// ---------------------------------------------------------------------------
function pressureChoice(h) {
  const unit = h.pick(['atm', 'torr', 'kPa']);
  const inAtm = 0.70 + h.rng() * 0.70;
  const shown = unit === 'atm' ? three(inAtm) : unit === 'torr' ? Math.round(inAtm * 760) : three(inAtm * 101.325);
  const atm = unit === 'atm' ? shown : unit === 'torr' ? shown / 760 : shown / 101.325;
  return { unit, shown, atm, text: `${shown} ${unit}` };
}

registerChemTemplate({
  id: 'chem1-09-gas-stoich-mass-to-volume',
  chapterId: CH,
  section: '9-4',
  band: 3,
  name: 'Grams of reactant to the volume of gas produced at a given T and P',
  concepts: ['gas-stoichiometry', 'ideal-gas-law'],
  generate: (rng, h) => {
    const rxn = h.pick(GAS_PRODUCT_RXNS);
    const from = find(rxn, rxn.from);
    const gas = find(rxn, rxn.gas);
    const nFrom = 0.03 + h.rng() * 1.4;
    const m = three(nFrom * from.M);
    const P = pressureChoice(h);
    const t = rndInt(h, 5, 130);
    const T = cToK(t);
    const nFromExact = m / from.M;
    const nGas = (nFromExact * gas.coef) / from.coef;
    const V = (nGas * R_ATM * T) / P.atm;
    const cond = rxn.excess ? `with excess ${rxn.excess}` : 'when it reacts completely';
    const wrongs = [
      { num: (nFromExact * R_ATM * T) / P.atm, error: 'ignored-the-mole-ratio', why: `used the moles of ${from.f} as if they were the moles of ${gas.f}, ignoring the ${gas.coef}:${from.coef} ratio from the balanced equation` },
      { num: (m * R_ATM * T * gas.coef) / (from.coef * P.atm), error: 'skipped-molar-mass', why: 'used the mass in grams in PV = nRT instead of converting to moles' },
      { num: (nGas * 22.4), error: 'used-22.4-away-from-stp', why: '22.4 L/mol applies only at STP, not at the temperature and pressure of this problem' },
      { num: (nGas * R_ATM * t) / P.atm, error: 'celsius-not-converted', why: 'used the Celsius temperature in PV = nRT' },
      P.unit !== 'atm' ? { num: (nGas * R_ATM * T) / P.shown, error: 'pressure-not-converted-to-atm', why: `used the pressure in ${P.unit} with R in L·atm` } : { num: (nFromExact * from.coef * R_ATM * T) / (gas.coef * P.atm), error: 'ratio-inverted', why: 'inverted the mole ratio' },
      { num: (nFromExact * gas.coef * R_ATM * T) / (from.coef * P.atm) * (gas.M / from.M), error: 'used-the-wrong-molar-mass', why: `converted with the molar mass of ${gas.f} instead of ${from.f}` },
    ];
    return {
      variant: `${rxn.from}->${rxn.gas}`,
      stem: `${rxn.equation}\nWhat volume of ${gas.f}(g), measured at ${degC(t, 0)} and ${P.text}, is produced from ${up(m, 'g')} of ${from.f} ${cond}? (R = 0.08206 L·atm/(mol·K))`,
      ...h.choices(up(V, 'L'), wrongs.filter((c) => c.num > 0 && far(V, c.num, 0.02)).map((c) => ({ value: up(c.num, 'L'), error: c.error, why: c.why }))),
      explanation: `Grams to moles of ${from.f}: ${sig(m)} g ÷ ${sig(from.M, 5)} g/mol = ${sig(nFromExact, 4)} mol.\nMole ratio from the equation: ${gas.coef} mol ${gas.f} per ${from.coef} mol ${from.f}: ${sig(nFromExact, 4)} × ${gas.coef}/${from.coef} = ${sig(nGas, 4)} mol ${gas.f}.\nThen PV = nRT with T = ${fix(t, 0)} + 273.15 = ${fix(T, 2)} K${P.unit === 'atm' ? '' : ` and P = ${P.text} = ${sig(P.atm, 4)} atm`}: V = (${sig(nGas, 4)})(0.08206)(${fix(T, 2)}) ÷ ${sig(P.atm, 4)} = ${sig(V)} L.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Gas stoichiometry 3: volume of gas to mass of something else
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-gas-stoich-volume-to-mass',
  chapterId: CH,
  section: '9-4',
  band: 4,
  name: 'A measured volume of gas back to grams of reactant or product',
  concepts: ['gas-stoichiometry', 'ideal-gas-law'],
  generate: (rng, h) => {
    const kind = h.pick(['gas-product-to-reactant-mass', 'gas-reactant-to-solid-mass']);
    const P = pressureChoice(h);
    const t = rndInt(h, 5, 110);
    const T = cToK(t);
    if (kind === 'gas-product-to-reactant-mass') {
      const rxn = h.pick(GAS_PRODUCT_RXNS);
      const from = find(rxn, rxn.from);
      const gas = find(rxn, rxn.gas);
      const nGasTarget = 0.03 + h.rng() * 1.2;
      const V = three((nGasTarget * R_ATM * T) / P.atm);
      const nGas = (P.atm * V) / (R_ATM * T);
      const nFrom = (nGas * from.coef) / gas.coef;
      const m = nFrom * from.M;
      const wrongs = [
        { num: nGas * from.M, error: 'ignored-the-mole-ratio', why: `used the moles of ${gas.f} as if they were the moles of ${from.f}, ignoring the ${from.coef}:${gas.coef} ratio` },
        { num: ((V / 22.4) * from.coef / gas.coef) * from.M, error: 'used-22.4-away-from-stp', why: '22.4 L/mol applies only at STP, not at the temperature and pressure given' },
        { num: ((P.atm * V) / (R_ATM * t)) * (from.coef / gas.coef) * from.M, error: 'celsius-not-converted', why: 'used the Celsius temperature in PV = nRT' },
        { num: (nGas * gas.coef / from.coef) * from.M, error: 'ratio-inverted', why: 'inverted the mole ratio' },
        { num: nFrom * gas.M, error: 'used-the-molar-mass-of-the-gas', why: `converted moles of ${from.f} to grams with the molar mass of ${gas.f}` },
        { num: nFrom, error: 'reported-moles-not-grams', why: `stopped at the moles of ${from.f}; the question asks for a mass in grams` },
        { num: nFrom * from.M * from.coef, error: 'multiplied-by-the-coefficient-twice', why: 'applied the coefficient of the reactant again after the mole ratio was already used' },
        P.unit !== 'atm' ? { num: ((P.shown * V) / (R_ATM * T)) * (from.coef / gas.coef) * from.M, error: 'pressure-not-converted-to-atm', why: `used the pressure in ${P.unit} with R in L·atm` } : null,
      ].filter(Boolean);
      return {
        variant: `${kind}-${rxn.from}`,
        stem: `${rxn.equation}\nWhat mass of ${from.f} is needed to produce ${up(V, 'L')} of ${gas.f}(g) measured at ${degC(t, 0)} and ${P.text}${rxn.excess ? `, with excess ${rxn.excess}` : ''}? (R = 0.08206 L·atm/(mol·K))`,
        ...h.choices(up(m, 'g'), wrongs.filter((c) => c.num > 0 && far(m, c.num, 0.02)).map((c) => ({ value: up(c.num, 'g'), error: c.error, why: c.why }))),
        explanation: `Volume of gas to moles with PV = nRT: T = ${fix(t, 0)} + 273.15 = ${fix(T, 2)} K${P.unit === 'atm' ? '' : `, P = ${P.text} = ${sig(P.atm, 4)} atm`}: n(${gas.f}) = (${sig(P.atm, 4)})(${sig(V)}) ÷ ((0.08206)(${fix(T, 2)})) = ${sig(nGas, 4)} mol.\nMole ratio: ${from.coef} mol ${from.f} per ${gas.coef} mol ${gas.f}: ${sig(nGas, 4)} × ${from.coef}/${gas.coef} = ${sig(nFrom, 4)} mol ${from.f}.\nMass: ${sig(nFrom, 4)} mol × ${sig(from.M, 5)} g/mol = ${sig(m)} g.`,
      };
    }
    const rxn = h.pick(GAS_REACTANT_RXNS);
    const gas = find(rxn, rxn.gas);
    const wantProduct = h.rng() < 0.5;
    const target = find(rxn, wantProduct ? rxn.product : rxn.solid);
    const nGasTarget = 0.05 + h.rng() * 1.0;
    const V = three((nGasTarget * R_ATM * T) / P.atm);
    const nGas = (P.atm * V) / (R_ATM * T);
    const nT = (nGas * target.coef) / gas.coef;
    const m = nT * target.M;
    const verbText = wantProduct ? `What mass of ${target.f} forms when` : `What mass of ${target.f} is needed to react completely with`;
    const wrongs = [
      { num: nGas * target.M, error: 'ignored-the-mole-ratio', why: `used the moles of ${gas.f} as if they were the moles of ${target.f}, ignoring the ${target.coef}:${gas.coef} ratio` },
      { num: ((V / 22.4) * target.coef / gas.coef) * target.M, error: 'used-22.4-away-from-stp', why: '22.4 L/mol applies only at STP, not at the temperature and pressure given' },
      { num: (nGas * gas.coef / target.coef) * target.M, error: 'ratio-inverted', why: 'inverted the mole ratio' },
      { num: ((P.atm * V) / (R_ATM * t)) * (target.coef / gas.coef) * target.M, error: 'celsius-not-converted', why: 'used the Celsius temperature in PV = nRT' },
      { num: nT * gas.M, error: 'used-the-molar-mass-of-the-gas', why: `converted moles of ${target.f} to grams with the molar mass of ${gas.f}` },
      { num: nT * (wantProduct ? find(rxn, rxn.solid).M : find(rxn, rxn.product).M), error: 'used-the-wrong-solid-molar-mass', why: `used the molar mass of ${wantProduct ? rxn.solid : rxn.product} instead of ${target.f}` },
      { num: nT, error: 'reported-moles-not-grams', why: `stopped at the moles of ${target.f}; the question asks for a mass in grams` },
      { num: nGas * target.M, error: 'ignored-the-mole-ratio-and-used-gas-moles', why: `converted the moles of ${gas.f} directly to grams of ${target.f}` },
    ];
    return {
      variant: `${kind}-${rxn.solid}`,
      stem: `${rxn.equation}\n${verbText} ${up(V, 'L')} of ${gas.f}(g), measured at ${degC(t, 0)} and ${P.text}${wantProduct ? ', is consumed with an excess of the solid' : ''}? (R = 0.08206 L·atm/(mol·K))`,
      ...h.choices(up(m, 'g'), wrongs.filter((c) => c.num > 0 && far(m, c.num, 0.02)).map((c) => ({ value: up(c.num, 'g'), error: c.error, why: c.why }))),
      explanation: `Gas to moles: T = ${fix(t, 0)} + 273.15 = ${fix(T, 2)} K${P.unit === 'atm' ? '' : `, P = ${P.text} = ${sig(P.atm, 4)} atm`}; n(${gas.f}) = PV/(RT) = (${sig(P.atm, 4)})(${sig(V)}) ÷ ((0.08206)(${fix(T, 2)})) = ${sig(nGas, 4)} mol.\nMole ratio: ${target.coef} mol ${target.f} per ${gas.coef} mol ${gas.f}: ${sig(nGas, 4)} × ${target.coef}/${gas.coef} = ${sig(nT, 4)} mol ${target.f}.\nMass: ${sig(nT, 4)} mol × ${sig(target.M, 5)} g/mol = ${sig(m)} g.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Gas stoichiometry 4: limiting reactant when both are gases
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-gas-stoich-limiting',
  chapterId: CH,
  section: '9-4',
  band: 4,
  name: 'Two gases mixed: which runs out, and what is left (volumes at the same T and P)',
  concepts: ['gas-stoichiometry'],
  generate: (rng, h) => {
    // A 1:1 reaction makes "subtract the volumes" the right answer for what is left, so those are left out here.
    const rxn = h.pick(VOLUME_RXNS.filter((r) => r.reactants[0].coef !== r.reactants[1].coef));
    const [A, B] = rxn.reactants;
    const prods = gasesOnly(rxn.products);
    const VA = rnd(h, 4.0, 40);
    const exactB = (VA * B.coef) / A.coef;
    const aLimits = h.rng() < 0.5;
    const VB = three(exactB * (aLimits ? 1.3 + h.rng() * 1.0 : 0.45 + h.rng() * 0.35));
    const limiting = aLimits ? A : B;
    const excess = aLimits ? B : A;
    const Vlim = aLimits ? VA : VB;
    const Vexc = aLimits ? VB : VA;
    const used = (Vlim * excess.coef) / limiting.coef;
    const left = Vexc - used;
    const kind = h.pick(['product-volume', 'leftover-volume', 'total-gas-after']);
    const P = h.pick(prods);
    const prodVol = (Vlim * P.coef) / limiting.coef;
    const gasProductsTotal = prods.reduce((s, x) => s + (Vlim * x.coef) / limiting.coef, 0);
    const totalAfter = left + gasProductsTotal;
    const open = `${rxn.equation}\n${up(VA, 'L')} of ${A.f}(g) and ${up(VB, 'L')} of ${B.f}(g), measured at the same temperature and pressure, are mixed and react as completely as possible.`;
    if (kind === 'product-volume') {
      return {
        variant: `${kind}-${aLimits ? 'A' : 'B'}-limits`,
        stem: `${open} What volume of ${P.f}(g) is formed, at that same temperature and pressure?`,
        ...h.choices(up(prodVol, 'L'), [
          { num: (Vexc * P.coef) / excess.coef, error: 'used-the-excess-reactant', why: `based the answer on ${excess.f}, which is in excess. The reactant that runs out sets the amount of product` },
          { num: ((VA + VB) * P.coef) / (A.coef + B.coef), error: 'used-the-total-volume', why: 'divided the total volume by the sum of the reactant coefficients, which assumes the gases were mixed in exact proportion' },
          { num: Math.min(VA, VB), error: 'took-the-smaller-volume', why: 'took the smaller starting volume as the answer. The smaller VOLUME is not necessarily the limiting reactant, because the coefficients differ' },
          { num: (Vlim * limiting.coef) / P.coef, error: 'ratio-inverted', why: 'inverted the coefficient ratio' },
          { num: VA + VB, error: 'added-the-volumes', why: 'added the starting volumes of the two reactants' },
          { num: prodVol * 2, error: 'doubled-the-result', why: 'doubled the correct volume, for example by counting a diatomic reactant as two atoms' },
          { num: prodVol / 2, error: 'halved-the-result', why: 'halved the correct volume' },
        ].filter((c) => c.num > 0 && far(prodVol, c.num, 0.02)).map((c) => ({ value: up(c.num, 'L'), error: c.error, why: c.why }))),
        explanation: `Volumes at the same T and P follow the coefficients. Compare how much of each is needed: ${A.coef} volume${A.coef === 1 ? '' : 's'} of ${A.f} needs ${B.coef} of ${B.f}, so ${sig(VA)} L of ${A.f} needs ${sig(exactB, 4)} L of ${B.f}. There is ${sig(VB)} L, so ${aLimits ? `${B.f} is in excess and ${A.f}` : `there is not enough ${B.f}, and ${B.f}`} is limiting.\nV(${P.f}) = ${sig(Vlim)} L ${limiting.f} × (${P.coef} ÷ ${limiting.coef}) = ${sig(prodVol)} L.`,
      };
    }
    if (kind === 'leftover-volume') {
      return {
        variant: `${kind}-${aLimits ? 'A' : 'B'}-limits`,
        stem: `${open} After the reaction, what volume of the leftover reactant remains, at that same temperature and pressure?`,
        ...h.choices(up(left, 'L'), [
          { num: Vexc, error: 'forgot-the-amount-used', why: `gave the starting volume of ${excess.f} without subtracting the part that reacted` },
          { num: Math.abs(VA - VB), error: 'subtracted-the-volumes-directly', why: 'subtracted one starting volume from the other. The gases react in the ratio of their coefficients, not volume for volume' },
          { num: used, error: 'gave-the-amount-used', why: `gave the volume of ${excess.f} that REACTED instead of what is left` },
          { num: (Vlim * limiting.coef) / excess.coef, error: 'ratio-inverted', why: 'inverted the coefficient ratio when finding how much of the excess reacts' },
          { num: left * 2, error: 'doubled-the-result', why: 'doubled the correct volume' },
          { num: left / 2, error: 'halved-the-result', why: 'halved the correct volume' },
        ].filter((c) => c.num > 0 && far(left, c.num, 0.02)).map((c) => ({ value: up(c.num, 'L'), error: c.error, why: c.why }))),
        explanation: `Find the limiting reactant: ${sig(VA)} L of ${A.f} needs ${sig(exactB, 4)} L of ${B.f}; there is ${sig(VB)} L, so ${limiting.f} runs out first.\nVolume of ${excess.f} that reacts: ${sig(Vlim)} L × (${excess.coef} ÷ ${limiting.coef}) = ${sig(used, 4)} L.\nLeft over: ${sig(Vexc)} − ${sig(used, 4)} = ${sig(left)} L of ${excess.f}.`,
      };
    }
    const liquids = rxn.products.filter((s) => s.state === 'l');
    return {
      variant: `${kind}-${aLimits ? 'A' : 'B'}-limits`,
      stem: `${open} What is the total volume of gas after the reaction, at that same temperature and pressure?${liquids.length ? ' (Any liquid formed takes up negligible volume.)' : ''}`,
      ...h.choices(up(totalAfter, 'L'), [
        { num: VA + VB, error: 'assumed-no-change-in-volume', why: 'assumed the total volume of gas does not change, but the numbers of molecules change in this reaction' },
        { num: gasProductsTotal, error: 'left-out-the-excess-reactant', why: 'counted only the gaseous products and forgot the excess reactant that is still there as a gas' },
        { num: left, error: 'left-out-the-products', why: 'counted only the leftover reactant and forgot the gaseous products' },
        { num: left + rxn.products.reduce((s, x) => s + (Vlim * x.coef) / limiting.coef, 0), error: 'counted-the-liquid', why: 'counted the liquid product as part of the gas volume' },
        { num: left + gasProductsTotal + used, error: 'kept-the-consumed-reactant', why: 'kept the reactant that was used up in the total' },
        { num: totalAfter * 2, error: 'doubled-the-result', why: 'doubled the correct volume' },
        { num: totalAfter / 2, error: 'halved-the-result', why: 'halved the correct volume' },
      ].filter((c) => c.num > 0 && far(totalAfter, c.num, 0.02)).map((c) => ({ value: up(c.num, 'L'), error: c.error, why: c.why }))),
      explanation: `${limiting.f} is limiting (${sig(VA)} L of ${A.f} would need ${sig(exactB, 4)} L of ${B.f}; there is ${sig(VB)} L).\nLeftover ${excess.f}: ${sig(Vexc)} − ${sig(used, 4)} = ${sig(left)} L.\nGaseous products: ${prods.map((x) => `${sig((Vlim * x.coef) / limiting.coef, 4)} L ${x.f}`).join(' + ')} = ${sig(gasProductsTotal, 4)} L.\nTotal gas = ${sig(left)} + ${sig(gasProductsTotal, 4)} = ${sig(totalAfter)} L.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Gas stoichiometry 5: percent yield from a gas volume; final pressure in a rigid vessel
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-gas-stoich-yield-pressure',
  chapterId: CH,
  section: '9-4',
  band: 5,
  name: 'Percent yield from a collected gas volume, and the pressure after a gas reaction in a rigid vessel',
  concepts: ['gas-stoichiometry', 'partial-pressure-dalton'],
  generate: (rng, h) => {
    const kind = h.pick(['percent-yield', 'rigid-final-pressure']);
    if (kind === 'percent-yield') {
      const rxn = h.pick(GAS_PRODUCT_RXNS);
      const from = find(rxn, rxn.from);
      const gas = find(rxn, rxn.gas);
      const m = three((0.05 + h.rng() * 0.9) * from.M);
      const P = pressureChoice(h);
      const t = rndInt(h, 15, 60);
      const T = cToK(t);
      const nTheory = ((m / from.M) * gas.coef) / from.coef;
      const Vtheory = (nTheory * R_ATM * T) / P.atm;
      const yieldFrac = 0.55 + h.rng() * 0.4;
      const Vact = three(Vtheory * yieldFrac);
      const pct = (Vact / Vtheory) * 100;
      const stemVol = Vact < 1 ? `${Math.round(Vact * 1000)} mL` : `${sig(Vact)} L`;
      const VactL = Vact;
      const wrongs = [
        { num: (VactL / (nTheory * 22.4)) * 100, error: 'used-22.4-away-from-stp', why: 'worked out the theoretical volume with 22.4 L/mol, which applies only at STP, not at this temperature and pressure' },
        { num: (VactL / ((m / from.M) * R_ATM * T / P.atm)) * 100, error: 'ignored-the-mole-ratio', why: `used the moles of ${from.f} as the moles of ${gas.f}, ignoring the ${gas.coef}:${from.coef} ratio in the equation` },
        { num: 100 - pct, error: 'gave-the-percent-lost', why: 'gave the percent that was NOT recovered. Percent yield is actual ÷ theoretical' },
        { num: (VactL / ((((m / from.M) * from.coef) / gas.coef) * R_ATM * T / P.atm)) * 100, error: 'ratio-inverted', why: 'inverted the mole ratio when finding the theoretical amount of gas' },
        { num: (VactL / ((((m / gas.M) * gas.coef) / from.coef) * R_ATM * T / P.atm)) * 100, error: 'used-the-molar-mass-of-the-gas', why: `converted the grams of ${from.f} to moles with the molar mass of ${gas.f}` },
        { num: (VactL / ((nTheory * R_ATM * T) / P.atm) / 2) * 100, error: 'halved-the-theoretical-volume', why: 'halved the theoretical volume, for example by using the wrong coefficient' },
        P.unit !== 'atm' ? { num: (VactL / ((nTheory * R_ATM * T) / P.shown)) * 100, error: 'pressure-not-converted-to-atm', why: `used the pressure in ${P.unit} with R in L·atm` } : null,
        { num: (VactL / (nTheory * R_ATM * t / P.atm)) * 100, error: 'celsius-not-converted', why: 'used the Celsius temperature in PV = nRT for the theoretical volume' },
        { num: pct / 2, error: 'halved-the-yield', why: 'halved the percent yield, for example by using the wrong coefficient' },
        { num: pct * 0.8, error: 'scaled-the-yield-wrongly', why: 'scaled the percent yield by an arbitrary factor' },
      ].filter(Boolean);
      return {
        variant: `${kind}-${rxn.from}`,
        stem: `${rxn.equation}\nA ${up(m, 'g')} sample of ${from.f} is reacted${rxn.excess ? ` with excess ${rxn.excess}` : ''}, and ${stemVol} of ${gas.f}(g) is collected at ${degC(t, 0)} and ${P.text}. What is the percent yield of ${gas.f}? (R = 0.08206 L·atm/(mol·K))`,
        ...h.choices(`${sig(pct)}%`, wrongs.filter((c) => c.num > 0 && far(pct, c.num, 0.02)).map((c) => ({ value: `${sig(c.num)}%`, error: c.error, why: c.why }))),
        explanation: `Theoretical yield: n(${from.f}) = ${sig(m)} g ÷ ${sig(from.M, 5)} g/mol = ${sig(m / from.M, 4)} mol; n(${gas.f}) = ${sig(m / from.M, 4)} × ${gas.coef}/${from.coef} = ${sig(nTheory, 4)} mol.\nT = ${fix(t, 0)} + 273.15 = ${fix(T, 2)} K${P.unit === 'atm' ? '' : `; P = ${P.text} = ${sig(P.atm, 4)} atm`}. V = nRT/P = (${sig(nTheory, 4)})(0.08206)(${fix(T, 2)}) ÷ ${sig(P.atm, 4)} = ${sig(Vtheory, 4)} L.\nPercent yield = actual ÷ theoretical × 100 = ${sig(VactL)} L ÷ ${sig(Vtheory, 4)} L × 100 = ${sig(pct)}%.`,
      };
    }
    const rxn = h.pick(VOLUME_RXNS.filter((r) => r.reactants.length === 2));
    const [A, B] = rxn.reactants;
    const t = rndInt(h, 20, 120);
    const PA = rnd(h, 0.40, 2.40);
    const aLimits = h.rng() < 0.5;
    const exactPB = (PA * B.coef) / A.coef;
    const PB = three(exactPB * (aLimits ? 1.3 + h.rng() * 0.9 : 0.5 + h.rng() * 0.3));
    const limiting = aLimits ? A : B;
    const excess = aLimits ? B : A;
    const Plim = aLimits ? PA : PB;
    const Pexc = aLimits ? PB : PA;
    const used = (Plim * excess.coef) / limiting.coef;
    const left = Pexc - used;
    const prods = gasesOnly(rxn.products);
    const prodTotal = prods.reduce((s, x) => s + (Plim * x.coef) / limiting.coef, 0);
    const final = left + prodTotal;
    const initial = PA + PB;
    const liquids = rxn.products.filter((s) => s.state === 'l');
    return {
      variant: `${kind}-${aLimits ? 'A' : 'B'}-limits`,
      stem: `${rxn.equation}\nA rigid vessel at ${degC(t, 0)} holds ${A.f}(g) at ${up(PA, 'atm')} and ${B.f}(g) at ${up(PB, 'atm')}. The reaction goes as far as it can, and the vessel returns to ${degC(t, 0)}${liquids.length ? '. Any liquid formed takes up negligible volume' : ''}. What is the final total pressure?`,
      ...h.choices(up(final, 'atm'), [
        { num: initial, error: 'assumed-no-change-in-pressure', why: 'assumed the pressure is the same as before. The total number of gas molecules changes in this reaction, and at constant V and T pressure follows the moles of gas' },
        { num: prodTotal, error: 'left-out-the-excess-reactant', why: 'counted only the gaseous products and forgot the unreacted gas that is still in the vessel' },
        { num: left, error: 'left-out-the-products', why: 'counted only the leftover reactant and forgot the gaseous products' },
        { num: initial * (prods.reduce((s, x) => s + x.coef, 0) / (A.coef + B.coef)), error: 'ignored-the-limiting-reactant', why: 'scaled the initial pressure by the ratio of product to reactant coefficients, which assumes the gases were mixed in exact proportion' },
        liquids.length ? { num: left + rxn.products.reduce((s, x) => s + (Plim * x.coef) / limiting.coef, 0), error: 'counted-the-liquid', why: 'counted the liquid product as gas' } : { num: initial - used, error: 'subtracted-only-the-used-reactant', why: 'subtracted only the reactant that was used up and did not add the products that formed' },
        { num: final * 2, error: 'doubled-the-result', why: 'doubled the correct pressure' },
        { num: final / 2, error: 'halved-the-result', why: 'halved the correct pressure' },
      ].filter((c) => c.num > 0 && far(final, c.num, 0.02)).map((c) => ({ value: up(c.num, 'atm'), error: c.error, why: c.why }))),
      explanation: `At constant volume and temperature, a gas's partial pressure is proportional to its moles, so the coefficients work for pressures too.\n${sig(PA)} atm of ${A.f} needs ${sig(exactPB, 4)} atm of ${B.f}; there is ${sig(PB)} atm, so ${limiting.f} is limiting.\nUsed: ${sig(used, 4)} atm of ${excess.f}, leaving ${sig(left)} atm.\nProducts (gas only): ${prods.map((x) => `${sig((Plim * x.coef) / limiting.coef, 4)} atm ${x.f}`).join(' + ')}${prods.length > 1 ? ` = ${sig(prodTotal, 4)} atm` : ''}.\nTotal = ${sig(left)} + ${sig(prodTotal, 4)} = ${sig(final)} atm.`,
    };
  },
});
