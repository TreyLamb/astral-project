// Chapter 9, section 9-3 continued: the combined gas law, moles in the picture, PV = nRT in every unit set,
// mass in and out, STP and molar volume, and comparing samples. Built 2026-11-30 for the ACS final.
// Walked from AcademiQ ch09-gases.md §9-3 "Moles of Gas and Volume", "The Ideal Gas Law", "STP":
//   P₁V₁/(n₁T₁) = P₂V₂/(n₂T₂), a tank that loses gas then warms          -> changing-amount
//   PV = nRT with R = 0.08206 L·atm, 8.314 L·kPa, 0.08314 L·bar            -> ideal-gas-solve-units
//   655 g of CH₄ at 25 °C and 745 torr: grams -> moles -> volume           -> ideal-gas-from-mass
//   scuba tank P₁V₁/T₁ = P₂V₂/T₂, ammonia corrected to 0 °C and 1.00 atm  -> combined-any-unknown, convert-to-stp
//   "1.00 mol at STP occupies 22.4 L", "same volume, same T and P, same number of molecules"
//                                                                           -> molar-volume-stp, ideal-gas-compare
// ACS: SQ-3, PQ-4 (14.0 g N₂ at 0 °C and 1.00 atm), PQ-7 (double P and T), PQ-8 (Boyle).

import { registerChemTemplate } from '../generator.js';
import { sig, fix, degC, cToK, far, R_ATM, R_KPA, R_BAR, GASES, COMMON_GASES, PERMANENT_GASES, pickN, pickSpread } from './_gases.js';

const CH = 'chem1-08-states-of-matter';
const three = (x) => Number(Number(x).toPrecision(3));
const rnd = (h, lo, hi) => three(lo + h.rng() * (hi - lo));
const rndInt = (h, lo, hi) => h.int(lo, hi);
const up = (v, u) => `${sig(v)} ${u}`;
const cap = (s) => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

// ---------------------------------------------------------------------------
// Combined gas law: any one of V2, P2, T2 or V1 unknown
// ---------------------------------------------------------------------------
const COMBINED_SCENES = [
  { id: 'weather-balloon', subject: 'A weather balloon', l1: 'the ground', l2: 'altitude', uP: 'atm', uV: 'L',
    P1: [0.97, 1.03], V1: [700, 2600], t1: [12, 28], P2: [0.20, 0.55], t2: [-58, -28] },
  { id: 'diver-bubble', subject: 'An air bubble from a diver\'s regulator', l1: 'depth', l2: 'the surface', uP: 'atm', uV: 'mL',
    P1: [2.6, 5.2], V1: [3.0, 12.0], t1: [5, 12], P2: [0.98, 1.03], t2: [17, 27] },
  { id: 'cylinder', subject: 'A gas sample in a cylinder with a movable piston', l1: 'the start', l2: 'the end', uP: 'atm', uV: 'L',
    P1: [0.90, 1.60], V1: [2.5, 7.5], t1: [18, 26], P2: [2.2, 5.0], t2: [60, 140] },
  { id: 'syringe', subject: 'A sealed syringe of air, whose plunger is repositioned while it is carried between rooms,', l1: 'the cold room', l2: 'the warm lab', uP: 'torr', uV: 'mL',
    P1: [715, 780], V1: [15, 55], t1: [2, 8], P2: [560, 700], t2: [20, 28] },
];
const UNKNOWN_NAMES = { V2: 'volume', P2: 'pressure', T2: 'temperature', V1: 'volume' };

registerChemTemplate({
  id: 'chem1-09-combined-any-unknown',
  chapterId: CH,
  section: '9-3',
  band: 4,
  name: 'Combined gas law: one unknown in a before-and-after problem',
  concepts: ['combined-gas-law'],
  generate: (rng, h) => {
    const sc = h.pick(COMBINED_SCENES);
    const unknown = h.pick(['V2', 'V2', 'P2', 'T2', 'V1']);
    const P1 = rnd(h, ...sc.P1);
    const V1 = rnd(h, ...sc.V1);
    const t1 = rndInt(h, ...sc.t1);
    const P2 = rnd(h, ...sc.P2);
    const t2 = rndInt(h, ...sc.t2);
    const T1 = cToK(t1);
    const T2 = cToK(t2);
    const V2 = three((P1 * V1 * T2) / (T1 * P2));
    const shown = { P1, V1, t1, P2, V2, t2 };
    // Every unknown is solved from the numbers the student can actually read.
    const ans = {
      V2: (P1 * V1 * T2) / (T1 * P2),
      P2: (P1 * V1 * T2) / (T1 * V2),
      T2: (T1 * P2 * V2) / (P1 * V1),            // kelvin
      V1: (P2 * V2 * T1) / (T2 * P1),
    }[unknown];
    const state1 = (hideV1) => `At ${sc.l1}: pressure ${up(P1, sc.uP)}, temperature ${degC(t1, 0)}${hideV1 ? '' : `, volume ${up(V1, sc.uV)}`}`;
    const state2 = (hideP2, hideT2, hideV2) => `At ${sc.l2}: ${hideP2 ? '' : `pressure ${up(P2, sc.uP)}`}${hideP2 || hideT2 ? '' : ', '}${hideT2 ? '' : `temperature ${degC(t2, 0)}`}${(hideP2 && hideT2) || hideV2 ? '' : ', '}${hideV2 ? '' : `volume ${up(V2, sc.uV)}`}`;
    const s2 = state2(unknown === 'P2', unknown === 'T2', unknown === 'V2').replace(/: , /, ': ').replace(/, $/, '');
    const ask = unknown === 'T2' ? `What is the temperature at ${sc.l2}, in °C?` : unknown === 'P2' ? `What is the pressure at ${sc.l2}?` : unknown === 'V1' ? `What was the volume at ${sc.l1}?` : `What is the volume at ${sc.l2}?`;
    const stem = `${sc.subject} is observed in two states, with the amount of gas unchanged.\n${state1(unknown === 'V1')}.\n${s2}.\n${ask}`;
    const uOf = unknown === 'T2' ? '°C' : unknown === 'P2' ? sc.uP : sc.uV;
    const fmt = (x) => (unknown === 'T2' ? degC(x - 273.15, 0) : up(x, uOf));
    const tt1 = Math.abs(t1) || 1;
    const tt2 = Math.abs(t2) || 1;
    const wrong = {
      V2: [
        { num: (P1 * V1 * tt2) / (tt1 * P2), error: 'celsius-not-converted', why: 'used the Celsius temperatures in the ratio. The combined gas law needs kelvin' },
        { num: (P1 * V1 * T1) / (T2 * P2), error: 'inverted-temperature-ratio', why: 'inverted the temperature ratio, so a colder gas came out bigger' },
        { num: (P2 * V1 * T2) / (T1 * P1), error: 'inverted-pressure-ratio', why: 'inverted the pressure ratio, so a lower pressure shrank the gas instead of expanding it' },
        { num: (P1 * V1) / P2, error: 'ignored-temperature', why: 'used only Boyle\'s law (P₁V₁ = P₂V₂) and ignored the change in temperature' },
        { num: (V1 * T2) / T1, error: 'ignored-pressure', why: 'used only Charles\'s law and ignored the change in pressure' },
      ],
      P2: [
        { num: (P1 * V1 * tt2) / (tt1 * V2), error: 'celsius-not-converted', why: 'used the Celsius temperatures in the ratio. The combined gas law needs kelvin' },
        { num: (P1 * V1 * T1) / (T2 * V2), error: 'inverted-temperature-ratio', why: 'inverted the temperature ratio' },
        { num: (P1 * V2 * T2) / (T1 * V1), error: 'inverted-volume-ratio', why: 'inverted the volume ratio, so squeezing the gas lowered its pressure' },
        { num: (P1 * V1) / V2, error: 'ignored-temperature', why: 'used only Boyle\'s law and ignored the change in temperature' },
        { num: (P1 * T2) / T1, error: 'ignored-volume', why: 'used only Gay-Lussac\'s law and ignored the change in volume' },
      ],
      T2: [
        { num: ((tt1 * P2 * V2) / (P1 * V1)) + 273.15, error: 'celsius-in-the-ratio', why: 'used the starting temperature in °C in the ratio and then added 273.15 at the end. The ratio must be built from kelvin' },
        { num: (T1 * P1 * V1) / (P2 * V2), error: 'inverted-ratio', why: 'inverted the pressure-volume ratio' },
        { num: (T1 * P2) / P1 + 273.15, error: 'ignored-volume', why: 'ignored the change in volume' },
        { num: (T1 * V2) / V1 + 273.15, error: 'ignored-pressure', why: 'ignored the change in pressure' },
      ],
      V1: [
        { num: (P2 * V2 * tt1) / (tt2 * P1), error: 'celsius-not-converted', why: 'used the Celsius temperatures in the ratio. The combined gas law needs kelvin' },
        { num: (P1 * V2 * T2) / (T1 * P2), error: 'solved-for-the-wrong-state', why: 'ran the problem forward instead of backward, giving the volume of the OTHER state' },
        { num: (P2 * V2 * T2) / (T1 * P1), error: 'inverted-temperature-ratio', why: 'inverted the temperature ratio' },
        { num: (P2 * V2) / P1, error: 'ignored-temperature', why: 'used only Boyle\'s law and ignored the change in temperature' },
      ],
    }[unknown];
    const nice = (c) => (unknown === 'T2' ? degC(c.num - 273.15, 0) : up(c.num, uOf));
    const eq = unknown === 'T2' ? 'T₂ = T₁ × (P₂V₂) ÷ (P₁V₁)' : unknown === 'P2' ? 'P₂ = P₁ × (V₁/V₂) × (T₂/T₁)' : unknown === 'V1' ? 'V₁ = V₂ × (P₂/P₁) × (T₁/T₂)' : 'V₂ = V₁ × (P₁/P₂) × (T₂/T₁)';
    const num = {
      V2: `${sig(V1)} ${sc.uV} × (${sig(P1)} ÷ ${sig(P2)}) × (${fix(T2, 2)} K ÷ ${fix(T1, 2)} K)`,
      P2: `${sig(P1)} ${sc.uP} × (${sig(V1)} ÷ ${sig(V2)}) × (${fix(T2, 2)} K ÷ ${fix(T1, 2)} K)`,
      T2: `${fix(T1, 2)} K × (${sig(P2)} × ${sig(V2)}) ÷ (${sig(P1)} × ${sig(V1)})`,
      V1: `${sig(V2)} ${sc.uV} × (${sig(P2)} ÷ ${sig(P1)}) × (${fix(T1, 2)} K ÷ ${fix(T2, 2)} K)`,
    }[unknown];
    return {
      variant: `${sc.id}-${unknown}`,
      stem,
      ...h.choices(fmt(ans), wrong.map((c) => ({ value: nice(c), error: c.error, why: c.why }))),
      explanation: `P₁V₁/T₁ = P₂V₂/T₂ for a fixed amount of gas, with every temperature in KELVIN: T₁ = ${fix(t1, 0)} + 273.15 = ${fix(T1, 2)} K and T₂ = ${fix(t2, 0)} + 273.15 = ${fix(T2, 2)} K. Pressure and volume units only have to match between the two states.\nSolve for the unknown: ${eq}.\n= ${num} = ${unknown === 'T2' ? `${fix(ans, 1)} K = ${fix(ans - 273.15, 0)} °C` : up(ans, uOf)}.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Convert to STP, or from STP
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-convert-to-stp',
  chapterId: CH,
  section: '9-3',
  band: 4,
  name: 'Correcting a gas volume to STP (or back)',
  concepts: ['combined-gas-law'],
  generate: (rng, h) => {
    const toStp = h.rng() < 0.6;
    const gas = h.pick(COMMON_GASES);
    const pUnit = h.pick(['torr', 'atm']);
    const P = pUnit === 'torr' ? rndInt(h, 705, 775) : rnd(h, 0.55, 1.25);
    const t = rndInt(h, 5, 45);
    const T = cToK(t);
    const Patm = pUnit === 'torr' ? P / 760 : P;
    const uV = h.pick(['mL', 'L']);
    const V = uV === 'mL' ? rnd(h, 120, 650) : rnd(h, 1.2, 8.5);
    const stpNote = '(STP is 273.15 K and 1.00 atm, which is 760 torr)';
    const fmtP = `${pUnit === 'torr' ? P : P.toFixed(2)} ${pUnit}`;
    if (toStp) {
      const Vstp = (V * Patm * 273.15) / (1 * T);
      const wrongs = [
        { num: (V * P * 273.15) / (1 * T), error: 'torr-not-converted', why: 'used the pressure in torr against 1 atm, without converting one of them' },
        { num: (V * Patm * 273.15) / 298.15, error: 'used-25-celsius-as-standard', why: 'divided by 298.15 K, treating "standard" as 25 °C. STP is 0 °C (273.15 K)' },
        { num: (V * 1 * T) / (Patm * 273.15), error: 'inverted-ratio', why: 'inverted the whole correction, so the conditions were applied in the wrong direction' },
        { num: (V * Patm * 273.15) / t, error: 'celsius-not-converted', why: 'used the Celsius temperature of the sample in the ratio instead of kelvin' },
        { num: (V * Patm), error: 'ignored-temperature', why: 'corrected only for pressure and ignored the temperature' },
        { num: (V * Patm * T) / 273.15, error: 'inverted-temperature-ratio', why: 'inverted only the temperature ratio, so a warm sample came out smaller at STP instead of larger' },
        { num: (V * 273.15) / (Patm * T), error: 'inverted-pressure-ratio', why: 'inverted only the pressure ratio' },
        { num: V * 2, error: 'doubled-the-volume', why: 'doubled the volume instead of correcting it' },
        { num: V / 2, error: 'halved-the-volume', why: 'halved the volume instead of correcting it' },
      ];
      return {
        variant: 'to-stp',
        stem: `${gas.name.charAt(0).toUpperCase()}${gas.name.slice(1)} gas is collected in a syringe: ${up(V, uV)} at ${fmtP} and ${degC(t, 0)}. What volume would this sample occupy at STP? ${stpNote}`,
        ...h.choices(up(Vstp, uV), wrongs.filter((c) => Number.isFinite(c.num) && far(Vstp, c.num)).map((c) => ({ value: up(c.num, uV), error: c.error, why: c.why }))),
        explanation: `Same sample of gas, two sets of conditions: P₁V₁/T₁ = P₂V₂/T₂.\nPut every value in matching units: P₁ = ${fmtP}${pUnit === 'torr' ? ` = ${sig(Patm, 4)} atm` : ''}, T₁ = ${fix(t, 0)} + 273.15 = ${fix(T, 2)} K; at STP P₂ = 1.00 atm, T₂ = 273.15 K.\nV₂ = V₁ × (P₁/P₂) × (T₂/T₁) = ${sig(V)} ${uV} × (${sig(Patm, 4)} ÷ 1.00) × (273.15 ÷ ${fix(T, 2)}) = ${sig(Vstp)} ${uV}.`,
      };
    }
    const Vs = uV === 'mL' ? rnd(h, 120, 650) : rnd(h, 1.2, 8.5);
    const Vend = (Vs * 1 * T) / (273.15 * Patm);
    const wrongs = [
      { num: (Vs * 273.15 * Patm) / (1 * T), error: 'inverted-ratio', why: 'applied the correction in the wrong direction (going TO STP instead of FROM it)' },
      { num: (Vs * T) / 273.15, error: 'ignored-pressure', why: 'corrected only for temperature and ignored the pressure' },
      { num: (Vs * 1 * 298.15) / (273.15 * Patm), error: 'used-25-celsius-as-the-final-temperature', why: 'used 298.15 K for the final temperature instead of the temperature given in the problem' },
      { num: (Vs * P * T) / 273.15, error: 'torr-not-converted', why: 'used the pressure in torr against 1 atm, without converting one of them' },
      { num: (Vs * 1 * t) / (273.15 * Patm), error: 'celsius-not-converted', why: 'used the Celsius temperature in the ratio instead of kelvin' },
      { num: (Vs * Patm * T) / 273.15, error: 'inverted-pressure-ratio', why: 'inverted only the pressure ratio' },
      { num: (Vs * 273.15) / (Patm * T), error: 'inverted-temperature-ratio', why: 'inverted only the temperature ratio, so warming shrank the gas' },
      { num: Vs * 2, error: 'doubled-the-volume', why: 'doubled the volume instead of correcting it' },
      { num: Vs / 2, error: 'halved-the-volume', why: 'halved the volume instead of correcting it' },
    ];
    return {
      variant: 'from-stp',
      stem: `A sample of ${gas.name} occupies ${up(Vs, uV)} at STP. What volume does it occupy at ${fmtP} and ${degC(t, 0)}? ${stpNote}`,
      ...h.choices(up(Vend, uV), wrongs.filter((c) => far(Vend, c.num)).map((c) => ({ value: up(c.num, uV), error: c.error, why: c.why }))),
      explanation: `P₁V₁/T₁ = P₂V₂/T₂, with STP as state 1 (1.00 atm, 273.15 K) and the new conditions as state 2: P₂ = ${fmtP}${pUnit === 'torr' ? ` = ${sig(Patm, 4)} atm` : ''}, T₂ = ${fix(t, 0)} + 273.15 = ${fix(T, 2)} K.\nV₂ = V₁ × (P₁/P₂) × (T₂/T₁) = ${sig(Vs)} ${uV} × (1.00 ÷ ${sig(Patm, 4)}) × (${fix(T, 2)} ÷ 273.15) = ${sig(Vend)} ${uV}.`,
    };
  },
});

// ---------------------------------------------------------------------------
// The amount of gas changes
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-changing-amount',
  chapterId: CH,
  section: '9-3',
  band: 4,
  name: 'Gas is added or released: P₁V₁/n₁T₁ = P₂V₂/n₂T₂',
  concepts: ['combined-gas-law', 'ideal-gas-law'],
  generate: (rng, h) => {
    const kind = h.pick(['tank-final-moles', 'tank-moles-released', 'tire-pump', 'balloon-more-gas']);
    const gas = h.pick(PERMANENT_GASES);
    if (kind === 'tank-final-moles' || kind === 'tank-moles-released') {
      const P1 = rnd(h, 1.6, 4.5);
      const V = rnd(h, 5.0, 25.0);
      const t1 = rndInt(h, 12, 30);
      const n1 = three((P1 * V) / (R_ATM * cToK(t1)));
      const P2 = three(P1 * (0.35 + h.rng() * 0.4));
      const t2 = rndInt(h, 35, 70);
      const n2 = (n1 * P2 * cToK(t1)) / (P1 * cToK(t2));
      const released = n1 - n2;
      const askReleased = kind === 'tank-moles-released';
      const target = askReleased ? released : n2;
      const wrongs = askReleased
        ? [
          { num: n2, error: 'reported-the-moles-left', why: 'found the moles remaining and stopped. The question asks how many escaped, so subtract from the starting amount' },
          { num: n1 * (1 - P2 / P1), error: 'ignored-temperature', why: 'used only the pressure ratio and ignored that the tank was warmed afterward, which raises the pressure of what remains' },
          { num: n1 - (n1 * P2 * t1) / (P1 * t2), error: 'celsius-not-converted', why: 'used the Celsius temperatures in the ratio' },
          { num: n1 - (n1 * P2 * cToK(t2)) / (P1 * cToK(t1)), error: 'inverted-temperature-ratio', why: 'inverted the temperature ratio' },
        ]
        : [
          { num: (n1 * P2) / P1, error: 'ignored-temperature', why: 'used only the pressure ratio and ignored that the tank was warmed, which raises the pressure of the gas left' },
          { num: (n1 * P2 * t1) / (P1 * t2), error: 'celsius-not-converted', why: 'used the Celsius temperatures in the ratio' },
          { num: (n1 * P2 * cToK(t2)) / (P1 * cToK(t1)), error: 'inverted-temperature-ratio', why: 'inverted the temperature ratio (colder gas holds more at the same pressure, so moles go with T₁/T₂)' },
          { num: n1 - n2, error: 'reported-moles-released', why: 'gave the moles that escaped instead of the moles remaining' },
        ];
      return {
        variant: kind,
        stem: `A rigid ${sig(V)} L tank holds ${gas.name} at ${up(P1, 'atm')} and ${degC(t1, 0)}, which is ${sig(n1)} mol. Some gas is released, and the tank is then warmed to ${degC(t2, 0)}. The final pressure is ${up(P2, 'atm')}. ${askReleased ? 'How many moles of gas were released?' : 'How many moles of gas are in the tank at the end?'}`,
        ...h.choices(`${sig(target)} mol`, wrongs.filter((c) => c.num > 0).map((c) => ({ value: `${sig(c.num)} mol`, error: c.error, why: c.why }))),
        explanation: `Volume is fixed, so V cancels: P₁/(n₁T₁) = P₂/(n₂T₂), so n₂ = n₁ × (P₂/P₁) × (T₁/T₂) with kelvin temperatures.\nT₁ = ${fix(cToK(t1), 2)} K, T₂ = ${fix(cToK(t2), 2)} K.\nn₂ = ${sig(n1)} mol × (${sig(P2)} ÷ ${sig(P1)}) × (${fix(cToK(t1), 2)} ÷ ${fix(cToK(t2), 2)}) = ${sig(n2)} mol.${askReleased ? `\nReleased = ${sig(n1)} − ${sig(n2)} = ${sig(released)} mol.` : ''}`,
      };
    }
    if (kind === 'tire-pump') {
      const t = rndInt(h, 12, 28);
      // Near V = RT (about 24 L) the pressure in atm and the moles are the same number, which makes two wrong options collapse onto each other.
      const V = h.pick([rnd(h, 12, 19), rnd(h, 29, 45)]);
      const P1 = rnd(h, 1.0, 2.2);
      const n1 = three((P1 * V) / (R_ATM * cToK(t)));
      const nAdd = three(n1 * (0.25 + h.rng() * 0.9));
      const n2 = n1 + nAdd;
      const P2 = (P1 * n2) / n1;
      return {
        variant: kind,
        stem: `A tire of fixed volume ${sig(V)} L holds ${sig(n1)} mol of air at ${up(P1, 'atm')}. A pump adds ${sig(nAdd)} mol more air, and the tire stays at the same temperature. What is the pressure afterward?`,
        ...h.choices(up(P2, 'atm'), [
          { value: up(P1 * nAdd / n1, 'atm'), error: 'used-only-the-added-moles', why: 'scaled the pressure by the moles ADDED instead of by the new total moles' },
          { value: up(P1 + nAdd, 'atm'), error: 'added-moles-to-pressure', why: 'added the moles directly to the pressure; the pressure scales by the ratio n₂/n₁' },
          { value: up((P1 * n1) / n2, 'atm'), error: 'inverted-ratio', why: 'inverted the ratio, which lowers the pressure when gas is added' },
          { value: up(P1 * (nAdd / n1) * (nAdd / n1 + 1) , 'atm'), error: 'squared-the-ratio', why: 'applied the ratio twice' },
        ]),
        explanation: `The volume and temperature are fixed, so pressure is proportional to the moles of gas: P₁/n₁ = P₂/n₂.\nTotal moles afterward: n₂ = ${sig(n1)} + ${sig(nAdd)} = ${sig(n2)} mol.\nP₂ = P₁ × n₂/n₁ = ${sig(P1)} atm × (${sig(n2)} ÷ ${sig(n1)}) = ${sig(P2)} atm.`,
      };
    }
    const V1 = rnd(h, 2.0, 6.5);
    const n1 = rnd(h, 0.090, 0.300);
    const t1 = rndInt(h, 15, 25);
    const n2 = three(n1 * (1.3 + h.rng() * 1.2));
    const t2 = rndInt(h, 35, 90);
    const V2 = (V1 * n2 * cToK(t2)) / (n1 * cToK(t1));
    return {
      variant: kind,
      stem: `A balloon holds ${sig(n1)} mol of helium in ${up(V1, 'L')} at ${degC(t1, 0)}. More helium is added, to ${sig(n2)} mol, and the balloon is warmed to ${degC(t2, 0)}. The pressure inside stays constant. What is the new volume?`,
      ...h.choices(up(V2, 'L'), [
        { value: up((V1 * n2) / n1, 'L'), error: 'ignored-temperature', why: 'used only the change in moles and ignored the warming' },
        { value: up((V1 * cToK(t2)) / cToK(t1), 'L'), error: 'ignored-moles', why: 'used only the change in temperature and ignored the added helium' },
        { value: up((V1 * n2 * t2) / (n1 * t1), 'L'), error: 'celsius-not-converted', why: 'used the Celsius temperatures in the ratio' },
        { value: up((V1 * n1 * cToK(t2)) / (n2 * cToK(t1)), 'L'), error: 'inverted-mole-ratio', why: 'inverted the mole ratio, so adding gas shrank the balloon' },
      ]),
      explanation: `At constant pressure, V₁/(n₁T₁) = V₂/(n₂T₂), so V₂ = V₁ × (n₂/n₁) × (T₂/T₁).\nT₁ = ${fix(cToK(t1), 2)} K, T₂ = ${fix(cToK(t2), 2)} K.\nV₂ = ${sig(V1)} L × (${sig(n2)} ÷ ${sig(n1)}) × (${fix(cToK(t2), 2)} ÷ ${fix(cToK(t1), 2)}) = ${sig(V2)} L.`,
    };
  },
});

// ---------------------------------------------------------------------------
// PV = nRT, every unit set the book uses
// ---------------------------------------------------------------------------
const UNIT_SETS = [
  { id: 'kPa', R: R_KPA, Rtext: '8.314 L·kPa/(mol·K)', uP: 'kPa', Pr: [20, 650], Vr: [0.50, 14.0], nr: [0.020, 1.60], flavor: ['a laboratory flask', 'a rigid glass bulb', 'a sealed reaction vessel'] },
  { id: 'bar', R: R_BAR, Rtext: '0.08314 L·bar/(mol·K)', uP: 'bar', Pr: [2.0, 220], Vr: [8.0, 180], nr: [4.0, 900], flavor: ['a steel gas cylinder', 'a compressed-gas storage tank', 'a fuel tank'] },
  { id: 'atm', R: R_ATM, Rtext: '0.08206 L·atm/(mol·K)', uP: 'atm', Pr: [0.40, 12.0], Vr: [0.80, 28.0], nr: [0.030, 9.0], flavor: ['a rigid container', 'a lecture-demonstration flask', 'a gas-collection vessel'] },
];

registerChemTemplate({
  id: 'chem1-09-ideal-gas-solve-units',
  chapterId: CH,
  section: '9-3',
  band: 2,
  name: 'PV = nRT with the right R for the units (kPa, bar and atm)',
  concepts: ['ideal-gas-law'],
  generate: (rng, h) => {
    const set = h.pick(UNIT_SETS);
    const unknown = h.pick(['P', 'V', 'n', 'T', 'P']);
    const gas = h.pick(set.id === 'bar' ? PERMANENT_GASES.filter((g) => g.id !== 'CO2') : PERMANENT_GASES);   // CO2 is not a gas at 100 bar
    const where = h.pick(set.flavor);
    // Draw volume, amount and temperature, then let the pressure fall where physics puts it.
    let V = rnd(h, ...set.Vr);
    let n = rnd(h, ...set.nr);
    const t = rndInt(h, 2, 110);      // not 0 °C: a Celsius-in-the-formula slip would divide by zero and vanish from the options
    let T = cToK(t);
    let P = three((n * set.R * T) / V);
    // Keep the pressure in a plausible range for the container; redraw n if it is not.
    for (let i = 0; i < 20 && (P < set.Pr[0] || P > set.Pr[1]); i++) {
      n = rnd(h, ...set.nr);
      V = rnd(h, ...set.Vr);
      P = three((n * set.R * T) / V);
    }
    const tAsk = h.rng() < 0.5 ? 'C' : 'K';
    const solved = {
      P: (n * set.R * T) / V,
      V: (n * set.R * T) / P,
      n: (P * V) / (set.R * T),
      T: (P * V) / (n * set.R),
    }[unknown];
    const tShown = degC(t, 0);
    const given = {
      P: `${cap(where)} of volume ${sig(V)} L holds ${sig(n)} mol of ${gas.name} at ${tShown}.`,
      V: `In ${where}, ${sig(n)} mol of ${gas.name} at ${tShown} exerts a pressure of ${up(P, set.uP)}.`,
      n: `${cap(where)} of volume ${sig(V)} L holds ${gas.name} at ${up(P, set.uP)} and ${tShown}.`,
      T: `${cap(where)} of volume ${sig(V)} L holds ${sig(n)} mol of ${gas.name} at a pressure of ${up(P, set.uP)}.`,
    }[unknown];
    const askText = { P: `What is the pressure, in ${set.uP}?`, V: 'What is the volume, in L?', n: 'How many moles of gas are present?', T: `What is the temperature, in ${tAsk === 'C' ? '°C' : 'K'}?` }[unknown];
    // R values in atm and bar differ by only 1.3%, so a "wrong R" must come from a set that is far off, or it reads as rounding.
    const other = UNIT_SETS.filter((u) => u.id !== set.id && Math.abs(u.R - set.R) / set.R > 0.2);
    const wrongR = other[h.int(0, other.length - 1)];
    const fmtAns = (x) => (unknown === 'P' ? up(x, set.uP) : unknown === 'V' ? up(x, 'L') : unknown === 'n' ? `${sig(x)} mol` : (tAsk === 'C' ? degC(x - 273.15, 0) : `${fix(x, 0)} K`));
    const tShownC = t;
    const wrongs = {
      P: [
        { num: (n * set.R * tShownC) / V, error: 'celsius-not-converted', why: 'used the Celsius temperature in PV = nRT. T must be in kelvin' },
        { num: (n * wrongR.R * T) / V, error: 'wrong-R-for-the-units', why: `used R = ${wrongR.Rtext}, which belongs to a different pressure unit than the ${set.uP} asked for` },
        { num: (n * set.R * T * V), error: 'multiplied-by-v', why: 'multiplied by the volume instead of dividing by it' },
        { num: (V) / (n * set.R * T), error: 'inverted-formula', why: 'inverted the formula, computing V/(nRT)' },
        { num: (n * set.R * T) / V / 1000, error: 'divided-by-1000', why: 'divided by 1000 as if the answer were wanted in a thousandths unit' },
        { num: (set.R * T) / V, error: 'forgot-n', why: 'left the number of moles out of the formula' },
        { num: (n * set.R * T) / (V * 1000), error: 'litres-treated-as-millilitres', why: 'divided the volume by 1000 as if it were in mL; it is already in litres' },
      ],
      V: [
        { num: (n * set.R * tShownC) / P, error: 'celsius-not-converted', why: 'used the Celsius temperature in PV = nRT. T must be in kelvin' },
        { num: (n * wrongR.R * T) / P, error: 'wrong-R-for-the-units', why: `used R = ${wrongR.Rtext}, which belongs to a different pressure unit than the ${set.uP} given` },
        { num: (n * set.R * T * P), error: 'multiplied-by-p', why: 'multiplied by the pressure instead of dividing by it' },
        { num: (P) / (n * set.R * T), error: 'inverted-formula', why: 'inverted the formula' },
        { num: (set.R * T) / P, error: 'forgot-n', why: 'left the number of moles out of the formula' },
        { num: (n * set.R * T * 1000) / P, error: 'litres-treated-as-millilitres', why: 'multiplied by 1000 as if the answer were in millilitres' },
      ],
      n: [
        { num: (P * V) / (set.R * tShownC), error: 'celsius-not-converted', why: 'used the Celsius temperature in PV = nRT. T must be in kelvin' },
        { num: (P * V) / (wrongR.R * T), error: 'wrong-R-for-the-units', why: `used R = ${wrongR.Rtext}, which belongs to a different pressure unit than the ${set.uP} given` },
        { num: (P * V * set.R * T), error: 'multiplied-by-rt', why: 'multiplied by R and T instead of dividing by them' },
        { num: (set.R * T) / (P * V), error: 'inverted-formula', why: 'inverted the formula, computing RT/(PV)' },
        { num: P / (set.R * T), error: 'forgot-v', why: 'left the volume out of the formula' },
        { num: (P * V) / (set.R * T * 1000), error: 'divided-by-1000', why: 'divided by 1000 as if the volume were in mL' },
      ],
      // For T every number below is a KELVIN value except the two conversion slips, whose `shown` is what the student would write.
      T: [
        tAsk === 'C'
          ? { num: (P * V) / (n * set.R), shown: degC((P * V) / (n * set.R) + 273.15, 0), error: 'added-273-instead-of-subtracting', why: 'added 273.15 to convert the kelvin result to Celsius. To go from K to °C you SUBTRACT 273.15' }
          : { num: (P * V) / (n * set.R), shown: `${fix((P * V) / (n * set.R) - 273.15, 0)} K`, error: 'subtracted-273-from-a-kelvin-answer', why: 'subtracted 273.15 even though the answer is wanted in kelvin; PV = nRT already gives kelvin' },
        { num: (P * V) / (wrongR.R * n), error: 'wrong-R-for-the-units', why: `used R = ${wrongR.Rtext}, which belongs to a different pressure unit than the ${set.uP} given` },
        { num: (P * V) / set.R, error: 'forgot-n', why: 'left the number of moles out of the formula' },
        { num: (P * V * n) / set.R, error: 'multiplied-by-n', why: 'multiplied by n instead of dividing by it' },
      ],
    }[unknown];
    wrongs.push(
      { num: solved * 2, error: 'doubled-the-result', why: 'doubled the correct value, for example by counting a diatomic molecule twice' },
      { num: solved / 2, error: 'halved-the-result', why: 'halved the correct value' },
    );
    const nice = (c) => {
      if (c.shown) return c.shown;
      if (unknown === 'T') return tAsk === 'C' ? degC(c.num - 273.15, 0) : `${fix(c.num, 0)} K`;
      return fmtAns(c.num);
    };
    return {
      variant: `${set.id}-${unknown}`,
      stem: `${given} ${askText} (R = ${set.Rtext})`,
      ...h.choices(fmtAns(solved), wrongs.map((c) => ({ value: nice(c), error: c.error, why: c.why }))),
      explanation: [
        `PV = nRT, with R = ${set.Rtext}: the units of R decide which units P, V and T must be in (${set.uP}, L and K).`,
        unknown === 'T' ? null : `Convert the temperature: ${fix(t, 0)} °C + 273.15 = ${fix(T, 2)} K.`,
        {
          P: `P = nRT/V = (${sig(n)})(${set.R})(${fix(T, 2)}) ÷ ${sig(V)} = ${sig(solved)} ${set.uP}.`,
          V: `V = nRT/P = (${sig(n)})(${set.R})(${fix(T, 2)}) ÷ ${sig(P)} = ${sig(solved)} L.`,
          n: `n = PV/(RT) = (${sig(P)})(${sig(V)}) ÷ ((${set.R})(${fix(T, 2)})) = ${sig(solved)} mol.`,
          T: `T = PV/(nR) = (${sig(P)})(${sig(V)}) ÷ ((${sig(n)})(${set.R})) = ${fix(solved, 1)} K${tAsk === 'C' ? `, and ${fix(solved, 1)} − 273.15 = ${fix(solved - 273.15, 0)} °C` : ''}.`,
        }[unknown],
      ].filter(Boolean).join('\n'),
    };
  },
});

// ---------------------------------------------------------------------------
// Grams in or out: n = m/M comes first or last
// ---------------------------------------------------------------------------
const DIATOMIC = new Set(['H2', 'N2', 'O2', 'F2', 'Cl2']);

registerChemTemplate({
  id: 'chem1-09-ideal-gas-from-mass',
  chapterId: CH,
  section: '9-3',
  band: 4,
  name: 'PV = nRT with grams: mass of a gas to volume or pressure, and back',
  concepts: ['ideal-gas-law'],
  generate: (rng, h) => {
    const kind = h.pick(['mass-to-volume', 'mass-to-volume', 'mass-to-pressure', 'volume-to-mass']);
    const gas = h.pick(kind === 'mass-to-volume' ? COMMON_GASES : PERMANENT_GASES);   // pressures above ~1.5 atm would liquefy propane, ammonia, chlorine, SO₂
    const t = rndInt(h, 5, 45);
    const T = cToK(t);
    const atomic = DIATOMIC.has(gas.id) ? gas.M / 2 : null;
    if (kind === 'mass-to-volume') {
      const m = rnd(h, 8.0, 900);
      const pUnit = h.pick(['torr', 'atm', 'kPa']);
      const P = pUnit === 'torr' ? rndInt(h, 640, 790) : pUnit === 'atm' ? rnd(h, 0.80, 1.40) : rnd(h, 85, 135);
      const Patm = pUnit === 'torr' ? P / 760 : pUnit === 'atm' ? P : P / 101.325;
      const n = m / gas.M;
      const V = (n * R_ATM * T) / Patm;
      const wrongs = [
        { num: (m * R_ATM * T) / Patm, error: 'skipped-molar-mass', why: 'used the mass in grams as if it were moles' },
        pUnit !== 'atm' && { num: (n * R_ATM * T) / P, error: 'pressure-not-converted-to-atm', why: `used the pressure in ${pUnit} with R in L·atm. R = 0.08206 needs the pressure in atm` },
        { num: (n * R_ATM * t) / Patm, error: 'celsius-not-converted', why: 'used the Celsius temperature in PV = nRT' },
        atomic && { num: ((m / atomic) * R_ATM * T) / Patm, error: 'used-atomic-mass-for-a-diatomic-gas', why: `used the molar mass of a single atom (${sig(atomic, 4)} g/mol). ${gas.f} is a diatomic molecule with a molar mass of ${sig(gas.M, 4)} g/mol` },
        { num: (Patm * m) / (n * R_ATM * T) , error: 'inverted-formula', why: 'rearranged PV = nRT incorrectly' },
        { num: (n * R_ATM * T * Patm), error: 'multiplied-by-pressure', why: 'multiplied by the pressure instead of dividing by it' },
      ].filter(Boolean);
      return {
        variant: `${kind}-${pUnit}`,
        stem: `What volume does ${sig(m)} g of ${gas.name} (${gas.f}) occupy at ${t} °C and ${pUnit === 'torr' ? P : sig(P)} ${pUnit}? (R = 0.08206 L·atm/(mol·K))`.replace(`${t} °C`, `${degC(t, 0)}`),
        ...h.choices(up(V, 'L'), wrongs.filter((c) => Number.isFinite(c.num)).map((c) => ({ value: up(c.num, 'L'), error: c.error, why: c.why }))),
        explanation: `Convert everything to the units R needs: moles, atm, K.\nn = m/M = ${sig(m)} g ÷ ${sig(gas.M, 4)} g/mol = ${sig(n, 4)} mol.\n${pUnit === 'atm' ? `P = ${sig(P)} atm.` : pUnit === 'torr' ? `P = ${P} torr × (1 atm ÷ 760 torr) = ${sig(Patm, 4)} atm.` : `P = ${sig(P)} kPa × (1 atm ÷ 101.325 kPa) = ${sig(Patm, 4)} atm.`} T = ${fix(t, 0)} + 273.15 = ${fix(T, 2)} K.\nV = nRT/P = (${sig(n, 4)})(0.08206)(${fix(T, 2)}) ÷ ${sig(Patm, 4)} = ${sig(V)} L.`,
      };
    }
    if (kind === 'mass-to-pressure') {
      const m = rnd(h, 1.0, 40.0);
      const V = rnd(h, 1.5, 12.0);
      const n = m / gas.M;
      const P = (n * R_ATM * T) / V;
      const wrongs = [
        { num: (m * R_ATM * T) / V, error: 'skipped-molar-mass', why: 'used the mass in grams as if it were moles' },
        { num: (n * R_ATM * t) / V, error: 'celsius-not-converted', why: 'used the Celsius temperature in PV = nRT' },
        atomic && { num: ((m / atomic) * R_ATM * T) / V, error: 'used-atomic-mass-for-a-diatomic-gas', why: `used the molar mass of a single atom (${sig(atomic, 4)} g/mol) for the ${gas.f} molecule` },
        { num: (n * R_ATM * T * V), error: 'multiplied-by-v', why: 'multiplied by the volume instead of dividing by it' },
        { num: (n * R_ATM * T) / (V * 760), error: 'unneeded-torr-conversion', why: 'divided by 760 as if the answer were wanted in a different unit; the answer is wanted in atm' },
        { num: (V) / (n * R_ATM * T), error: 'inverted-formula', why: 'inverted the formula' },
      ].filter(Boolean);
      return {
        variant: kind,
        stem: `A ${sig(V)} L container holds ${sig(m)} g of ${gas.name} (${gas.f}) at ${degC(t, 0)}. What is the pressure in atm? (R = 0.08206 L·atm/(mol·K))`,
        ...h.choices(up(P, 'atm'), wrongs.map((c) => ({ value: up(c.num, 'atm'), error: c.error, why: c.why }))),
        explanation: `n = m/M = ${sig(m)} g ÷ ${sig(gas.M, 4)} g/mol = ${sig(n, 4)} mol; T = ${fix(t, 0)} + 273.15 = ${fix(T, 2)} K.\nP = nRT/V = (${sig(n, 4)})(0.08206)(${fix(T, 2)}) ÷ ${sig(V)} = ${sig(P)} atm.`,
      };
    }
    const V = rnd(h, 1.0, 15.0);
    const P = rnd(h, 0.60, 3.0);
    const n = (P * V) / (R_ATM * T);
    const m = n * gas.M;
    const wrongs = [
      { num: n, error: 'reported-moles-not-grams', why: 'stopped at the number of moles. The question asks for a mass in grams, so multiply by the molar mass' },
      { num: (P * V) / (R_ATM * t) * gas.M, error: 'celsius-not-converted', why: 'used the Celsius temperature in PV = nRT' },
      { num: n / gas.M, error: 'divided-by-molar-mass', why: 'divided by the molar mass instead of multiplying. Moles × g/mol gives grams' },
      atomic && { num: n * atomic, error: 'used-atomic-mass-for-a-diatomic-gas', why: `used the molar mass of a single atom (${sig(atomic, 4)} g/mol) for the ${gas.f} molecule` },
      { num: (P * V * gas.M) / (R_ATM * 273.15), error: 'used-0-celsius', why: 'used 273.15 K for the temperature regardless of the temperature given in the problem' },
    ].filter(Boolean);
    return {
      variant: kind,
      stem: `A ${sig(V)} L flask is filled with ${gas.name} (${gas.f}) at ${up(P, 'atm')} and ${degC(t, 0)}. What mass of gas does the flask contain? (R = 0.08206 L·atm/(mol·K))`,
      ...h.choices(up(m, 'g'), wrongs.map((c) => ({ value: up(c.num, 'g'), error: c.error, why: c.why }))),
      explanation: `Find the moles first: n = PV/(RT) = (${sig(P)})(${sig(V)}) ÷ ((0.08206)(${fix(T, 2)})) = ${sig(n, 4)} mol (T = ${fix(t, 0)} + 273.15 = ${fix(T, 2)} K).\nThen convert to grams: ${sig(n, 4)} mol × ${sig(gas.M, 4)} g/mol = ${sig(m)} g.`,
    };
  },
});

// ---------------------------------------------------------------------------
// STP, 22.4 L, and equal volumes holding equal numbers of molecules
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-molar-volume-stp',
  chapterId: CH,
  section: '9-3',
  band: 2,
  name: 'Molar volume: 22.4 L at STP, other conditions, and Avogadro\'s principle',
  concepts: ['ideal-gas-law'],
  generate: (rng, h) => {
    const kind = h.pick(['stp-volume-from-mass', 'stp-moles-from-volume', 'molar-volume-at-conditions', 'equal-volume-molecules', 'molecules-at-stp']);
    const gas = h.pick(COMMON_GASES);
    if (kind === 'stp-volume-from-mass') {
      const m = rnd(h, 3.0, 120);
      const n = m / gas.M;
      const V = n * 22.4;
      return {
        variant: kind,
        stem: `What volume does ${sig(m)} g of ${gas.name} (${gas.f}) occupy at STP? (Take the molar volume of an ideal gas at STP as 22.4 L/mol.)`,
        ...h.choices(up(V, 'L'), [
          { value: up(m * 22.4, 'L'), error: 'skipped-molar-mass', why: 'multiplied the mass in grams by 22.4. 22.4 L goes with one MOLE, so convert grams to moles first' },
          { value: up(n / 22.4, 'L'), error: 'divided-by-22.4', why: 'divided the moles by 22.4 instead of multiplying' },
          { value: up(n * 24.5, 'L'), error: 'used-molar-volume-at-25-celsius', why: 'used 24.5 L/mol, the molar volume at 25 °C. STP is 0 °C, where it is 22.4 L/mol' },
          { value: up((m * gas.M) / 22.4, 'L'), error: 'multiplied-by-molar-mass', why: 'multiplied by the molar mass instead of dividing by it' },
        ]),
        explanation: `At STP one mole of any ideal gas occupies 22.4 L.\nMoles: n = ${sig(m)} g ÷ ${sig(gas.M, 4)} g/mol = ${sig(n, 4)} mol.\nVolume: ${sig(n, 4)} mol × 22.4 L/mol = ${sig(V)} L.`,
      };
    }
    if (kind === 'stp-moles-from-volume') {
      const V = rnd(h, 1.5, 90);
      const n = V / 22.4;
      return {
        variant: kind,
        stem: `How many moles of ${gas.name} are in ${up(V, 'L')} of the gas at STP? (Take the molar volume at STP as 22.4 L/mol.)`,
        ...h.choices(`${sig(n)} mol`, [
          { value: `${sig(V * 22.4)} mol`, error: 'multiplied-instead-of-divided', why: 'multiplied by 22.4 instead of dividing. The volume is larger than a mole\'s volume when more than one mole is present' },
          { value: `${sig(V / 24.5)} mol`, error: 'used-molar-volume-at-25-celsius', why: 'used 24.5 L/mol (25 °C) instead of 22.4 L/mol (0 °C)' },
          { value: `${sig((V / 22.4) * gas.M)} mol`, error: 'reported-grams-as-moles', why: `went one step too far and multiplied by the molar mass, which gives grams (${sig((V / 22.4) * gas.M)} g), not moles` },
          { value: `${sig(V / 22.4 / 273.15)} mol`, error: 'divided-by-temperature', why: 'divided by 273.15 as well. The 22.4 L/mol already includes the STP temperature and pressure' },
        ]),
        explanation: `One mole occupies 22.4 L at STP, so moles = volume ÷ 22.4 L/mol = ${sig(V)} L ÷ 22.4 L/mol = ${sig(n)} mol.`,
      };
    }
    if (kind === 'molar-volume-at-conditions') {
      const t = h.pick([25, 37, 100, 50, -20, 150]);
      const P = h.pick([1.00, 1.00, 0.500, 2.00]);
      const Vm = (R_ATM * cToK(t)) / P;
      return {
        variant: kind,
        stem: `What volume does 1.00 mol of an ideal gas occupy at ${degC(t, 0)} and ${P.toFixed(2)} atm? (R = 0.08206 L·atm/(mol·K))`,
        ...h.choices(up(Vm, 'L'), [
          { value: '22.4 L', error: 'used-22.4-away-from-stp', why: '22.4 L/mol is the molar volume only at STP (0 °C, 1 atm). Other conditions change it' },
          { value: up((R_ATM * t) / P, 'L'), error: 'celsius-not-converted', why: 'used the Celsius temperature in V = nRT/P' },
          P !== 1 && { value: up((22.4 * P * cToK(t)) / 273.15, 'L'), error: 'pressure-in-the-wrong-direction', why: 'let the pressure raise the volume. At fixed T a higher pressure SHRINKS the volume' },
          t !== 0 && P !== 1 && { value: up((R_ATM * 273.15) / P, 'L'), error: 'used-0-celsius', why: 'used 273.15 K regardless of the temperature given' },
          { value: up((R_KPA * cToK(t)) / P, 'L'), error: 'used-R-for-kpa', why: 'used R = 8.314, which is for pressure in kPa, with a pressure in atm' },
          { value: up(P / (R_ATM * cToK(t)), 'L'), error: 'inverted-formula', why: 'inverted the formula, computing P/(RT)' },
        ].filter(Boolean)),
        explanation: `V = nRT/P = (1.00 mol)(0.08206)(${fix(cToK(t), 2)} K) ÷ ${P.toFixed(2)} atm = ${sig(Vm)} L. Only at STP does this give 22.4 L; hotter gas takes more room per mole, and a higher pressure takes less.`,
      };
    }
    if (kind === 'equal-volume-molecules') {
      const three_ = pickSpread(h, COMMON_GASES, 3, 0.15).sort((a, b) => a.M - b.M);
      const ask = h.pick(['molecules', 'mass', 'density']);
      const v = h.pick([1.0, 2.0, 5.0, 10.0]);
      const stem = `Three identical balloons, each with a volume of ${sig(v)} L, are filled at the same temperature and pressure: one with ${three_[0].name}, one with ${three_[1].name}, one with ${three_[2].name}. ${ask === 'molecules' ? 'Which balloon contains the most molecules?' : ask === 'mass' ? 'Which balloon holds the greatest mass of gas?' : 'Which balloon holds the gas with the greatest density?'}`;
      const nameOf = (g) => g.name;
      const right = ask === 'molecules' ? 'All three contain the same number of molecules.' : `The ${nameOf(three_[2])} balloon, because ${three_[2].f} has the largest molar mass.`;
      const wrongs = ask === 'molecules'
        ? [
          { value: `The ${nameOf(three_[2])} balloon, because ${three_[2].f} molecules are the largest.`, error: 'size-matters', why: 'molecule size does not matter for an ideal gas; equal volumes at the same T and P hold equal numbers of molecules' },
          { value: `The ${nameOf(three_[0])} balloon, because ${three_[0].f} molecules are the lightest, so more of them fit.`, error: 'lighter-means-more', why: 'molecular mass does not change how many molecules fit; equal volumes at the same T and P hold equal numbers' },
          { value: 'It cannot be determined without knowing the pressure.', error: 'needs-more-info', why: 'the pressure is the same for all three, and that is all that is needed' },
        ]
        : [
          { value: `The ${nameOf(three_[0])} balloon, because ${three_[0].f} has the smallest molar mass.`, error: 'lightest-chosen', why: 'the number of molecules is the same, so the heaviest molecules make the heaviest, densest gas' },
          { value: 'All three are equal, because the volumes are equal.', error: 'equal-volume-equal-mass', why: 'equal volumes mean equal NUMBERS of molecules, not equal masses; each molecule of a heavier gas weighs more' },
          { value: `The ${nameOf(three_[1])} balloon, because it is in the middle.`, error: 'middle-chosen', why: 'the largest molar mass gives the largest mass for the same number of molecules' },
        ];
      return {
        variant: `${kind}-${ask}`,
        stem,
        ...h.choices(right, wrongs),
        explanation: `At the same temperature and pressure, equal volumes of any ideal gas contain the same number of molecules (Avogadro's principle), so all three balloons hold the same number of moles. The mass of that many molecules is moles × molar mass, so the gas with the largest molar mass (${three_[2].f}, ${sig(three_[2].M, 4)} g/mol) has the greatest mass and density, and the lightest (${three_[0].f}, ${sig(three_[0].M, 4)} g/mol) the least.`,
      };
    }
    const V = rnd(h, 2.0, 45);
    const molecules = (V / 22.4) * 6.022e23;
    return {
      variant: kind,
      stem: `About how many molecules are in ${up(V, 'L')} of ${gas.name} gas at STP? (Molar volume at STP = 22.4 L/mol; Avogadro's number = 6.022 × 10²³.)`,
      ...h.choices(`${sig(molecules)} molecules`, [
        { value: `${sig(V / 22.4)} molecules`, error: 'reported-moles', why: 'stopped at the number of moles and never multiplied by Avogadro\'s number' },
        { value: `${sig(V * 6.022e23)} molecules`, error: 'skipped-molar-volume', why: 'multiplied the litres by Avogadro\'s number. Only a MOLE of molecules goes with 6.022 × 10²³' },
        { value: `${sig((V / 22.4) * 6.022e23 * gas.M)} molecules`, error: 'multiplied-by-molar-mass', why: 'multiplied by the molar mass, which is not needed: the number of molecules does not depend on which gas it is' },
        { value: `${sig((V / 24.5) * 6.022e23)} molecules`, error: 'used-molar-volume-at-25-celsius', why: 'used 24.5 L/mol (25 °C) instead of 22.4 L/mol (STP)' },
      ]),
      explanation: `Moles at STP = ${sig(V)} L ÷ 22.4 L/mol = ${sig(V / 22.4, 4)} mol.\nMolecules = ${sig(V / 22.4, 4)} mol × 6.022 × 10²³ molecules/mol = ${sig(molecules)}. The gas identity does not matter.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Comparing two samples without solving for everything
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-ideal-gas-compare',
  chapterId: CH,
  section: '9-3',
  band: 4,
  name: 'Comparing gas samples: which has more moles, which pushes harder',
  concepts: ['ideal-gas-law'],
  generate: (rng, h) => {
    const kind = h.pick(['equal-mass-same-flask', 'two-flasks-moles', 'identity-irrelevant', 'same-moles-temperature']);
    if (kind === 'equal-mass-same-flask') {
      const [a, b] = pickSpread(h, GASES.filter((g) => g.M < 90), 2, 0.25).sort((x, y) => x.M - y.M);
      const m = h.pick([2.0, 5.0, 10.0, 20.0]);
      const f = b.M / a.M;
      return {
        variant: kind,
        stem: `Two identical rigid flasks at the same temperature each contain ${sig(m)} g of gas: one holds ${a.name} (${a.f}) and the other holds ${b.name} (${b.f}). Which flask has the higher pressure, and by what factor?`,
        ...h.choices(`The ${a.name} flask, by a factor of ${sig(f, 3)}`, [
          { value: `The ${b.name} flask, by a factor of ${sig(f, 3)}`, error: 'heavier-gas-pushes-harder', why: 'picked the heavier gas. Equal MASSES of a heavier gas are fewer MOLES, and pressure follows moles' },
          { value: 'Both flasks have the same pressure, because the masses are equal', error: 'equal-mass-equal-pressure', why: 'pressure depends on the number of moles, and equal masses are different numbers of moles when the molar masses differ' },
          { value: `The ${a.name} flask, by a factor of ${sig(Math.sqrt(f), 3)}`, error: 'square-root-applied', why: 'took a square root, which belongs to Graham\'s law for rates, not to a comparison of moles' },
          { value: `The ${a.name} flask, by a factor of ${sig(f * f, 3)}`, error: 'squared-the-ratio', why: 'squared the molar-mass ratio; moles scale by the plain ratio of molar masses' },
        ]),
        explanation: `Same flask volume, same temperature, so pressure is proportional to the moles (P = nRT/V).\nMoles = mass ÷ molar mass: ${sig(m / a.M, 4)} mol of ${a.f} versus ${sig(m / b.M, 4)} mol of ${b.f}.\nRatio of moles = ratio of pressures = M(${b.f}) ÷ M(${a.f}) = ${sig(b.M, 4)} ÷ ${sig(a.M, 4)} = ${sig(f, 3)}, so the lighter gas, ${a.name}, has the higher pressure.`,
      };
    }
    if (kind === 'two-flasks-moles') {
      let tries = 0;
      let P1; let V1; let t1; let P2; let V2; let t2; let nA; let nB;
      do {
        P1 = rnd(h, 0.60, 3.0); V1 = rnd(h, 1.0, 6.0); t1 = rndInt(h, -10, 60);
        P2 = rnd(h, 0.60, 3.0); V2 = rnd(h, 1.0, 6.0); t2 = rndInt(h, -10, 60);
        nA = (P1 * V1) / cToK(t1); nB = (P2 * V2) / cToK(t2);
        tries++;
      } while (tries < 40 && (nA / nB < 1.2 || nA / nB > 3.5));
      const r = nA / nB;
      const gas = h.pick(COMMON_GASES);
      return {
        variant: kind,
        stem: `Two flasks contain the same gas, ${gas.name}. Flask A holds ${up(V1, 'L')} at ${up(P1, 'atm')} and ${degC(t1, 0)}; flask B holds ${up(V2, 'L')} at ${up(P2, 'atm')} and ${degC(t2, 0)}. Which flask contains more moles of gas, and about how many times as many?`,
        ...h.choices(`Flask A, about ${sig(r, 2)} times as many`, [
          { value: `Flask B, about ${sig(r, 2)} times as many`, error: 'compared-in-the-wrong-direction', why: 'reversed the comparison of the two flasks' },
          { value: `Flask A, about ${sig((P1 * V1) / (P2 * V2), 2)} times as many`, error: 'ignored-temperature', why: 'compared PV only and ignored that the two flasks are at different temperatures' },
          { value: `Flask A, about ${sig(r * r, 2)} times as many`, error: 'squared-the-ratio', why: 'squared the ratio; moles scale by the plain ratio of PV/T' },
          { value: `Flask A, about ${sig((P1 * V1 * Math.abs(t2 || 1)) / (P2 * V2 * Math.abs(t1 || 1)), 2)} times as many`, error: 'celsius-not-converted', why: 'used the Celsius temperatures in the comparison' },
          { value: 'Both contain the same number of moles, because the gas is the same', error: 'same-gas-same-moles', why: 'the same gas can be present in different amounts; the amount follows PV/T, not the identity' },
        ]),
        explanation: `n = PV/(RT), and R is the same for both, so compare PV/T with T in kelvin.\nFlask A: ${sig(P1)} × ${sig(V1)} ÷ ${fix(cToK(t1), 2)} K = ${sig(nA, 4)} (in units of 1/R).\nFlask B: ${sig(P2)} × ${sig(V2)} ÷ ${fix(cToK(t2), 2)} K = ${sig(nB, 4)}.\nA ÷ B = ${sig(r, 3)}, so flask A holds about ${sig(r, 2)} times as many moles.`,
      };
    }
    if (kind === 'identity-irrelevant') {
      const [a, b] = pickN(h, GASES, 2);
      const n = h.pick([0.50, 1.00, 2.00]);
      const V = h.pick([5.0, 10.0, 20.0]);
      const t = h.pick([0, 25, 100]);
      return {
        variant: kind,
        stem: `Two identical ${sig(V)} L rigid flasks are kept at ${degC(t, 0)}. One holds ${n.toFixed(2)} mol of ${a.name} (${a.f}) and the other holds ${n.toFixed(2)} mol of ${b.name} (${b.f}). How do their pressures compare?`,
        ...h.choices('They are equal.', [
          { value: `The ${a.M > b.M ? a.name : b.name} flask has the higher pressure, because its molecules are heavier.`, error: 'heavier-gas-pushes-harder', why: 'for an ideal gas P = nRT/V does not contain the molar mass at all' },
          { value: `The ${a.M > b.M ? b.name : a.name} flask has the higher pressure, because its molecules move faster.`, error: 'faster-gas-pushes-harder', why: 'lighter molecules do move faster, but each hit is lighter too; the effects cancel and only n, T and V matter' },
          { value: 'The pressures cannot be compared without the molar masses.', error: 'needs-molar-mass', why: 'the molar masses are not needed. n, T and V are all equal, so P is equal' },
        ]),
        explanation: `P = nRT/V. Both flasks have the same n (${n.toFixed(2)} mol), the same T and the same V, so they have the same pressure whichever gas is inside. For an ideal gas the identity of the gas never enters PV = nRT.`,
      };
    }
    const gas = h.pick(COMMON_GASES);
    const t1 = h.pick([10, 20, 25]);
    const t2 = h.pick([100, 127, 200, 327]);
    const factor = cToK(t2) / cToK(t1);
    return {
      variant: kind,
      stem: `A rigid sealed flask of ${gas.name} at ${degC(t1, 0)} is heated to ${degC(t2, 0)}. How does the final pressure compare with the starting pressure?`,
      ...h.choices(`It is about ${sig(factor, 3)} times as large.`, [
        { value: `It is about ${sig(t2 / t1, 3)} times as large.`, error: 'celsius-not-converted', why: 'used the Celsius numbers in the ratio' },
        { value: `It is about ${sig(1 / factor, 3)} times as large.`, error: 'inverted-ratio', why: 'inverted the temperature ratio' },
        { value: `It is about ${sig(factor * factor, 3)} times as large.`, error: 'squared-the-ratio', why: 'squared the ratio; pressure is proportional to T, not T²' },
        { value: 'It is unchanged, because the volume and the amount of gas did not change.', error: 'only-looked-at-constants', why: 'volume and moles are fixed, which is exactly why pressure follows the temperature' },
      ]),
      explanation: `Fixed volume and moles: P₁/T₁ = P₂/T₂, with kelvin temperatures.\n${fix(t1, 0)} °C = ${fix(cToK(t1), 2)} K and ${fix(t2, 0)} °C = ${fix(cToK(t2), 2)} K.\nP₂/P₁ = ${fix(cToK(t2), 2)} ÷ ${fix(cToK(t1), 2)} = ${sig(factor, 3)}.`,
    };
  },
});
