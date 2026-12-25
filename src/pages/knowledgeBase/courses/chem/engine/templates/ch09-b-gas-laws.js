// Chapter 9, section 9-3: the four single-variable gas laws, absolute zero, and the Kelvin trap.
// Built 2026-11-30 for the ACS final. Walked from AcademiQ ch09-gases.md §9-3 "Pressure and Temperature",
// "Volume and Temperature: Charles's Law", "Volume and Pressure", "Moles of Gas and Volume":
//   P ∝ T at constant V and n (Amontons / Gay-Lussac), worked with torr, atm, kPa  -> single-law-final, unknown-condition
//   V ∝ T at constant P and n (Charles), mL or L                                   -> single-law-final, unknown-condition
//   P ∝ 1/V at constant T and n (Boyle), 1/P vs V is a line                         -> single-law-final, graphs-absolute-zero
//   V ∝ n at constant P and T (Avogadro)                                            -> single-law-final, unknown-condition
//   "does not work in Celsius", extrapolation to absolute zero                      -> graphs-absolute-zero, celsius-trap, law-proportional-reasoning
//   "decide what is constant, convert to kelvin, keep units consistent"             -> law-identify-scenario
// The course syllabus's Ch 9 objective also asks for "the origin of the absolute zero concept".
// ACS: SQ-3 (heat at constant P until the volume doubles), PQ-7 (double P and absolute T), PQ-8 (Boyle).

import { registerChemTemplate } from '../generator.js';
import { sig, fix, degC, cToK, factorWords } from './_gases.js';

const CH = 'chem1-08-states-of-matter';
const three = (x) => Number(Number(x).toPrecision(3));
const rnd = (h, lo, hi) => three(lo + h.rng() * (hi - lo));
const up = (v, u) => `${sig(v)} ${u}`;

// ---------------------------------------------------------------------------
// The four laws, each with its own wording scenarios. A scenario draws numbers, then the engine
// computes the answer one way and builds named wrong answers from the mistakes that law invites.
// ---------------------------------------------------------------------------
const BOYLE = [
  { id: 'syringe', uP: 'atm', uV: 'mL', P1: [0.80, 1.30], V1: [20, 60], squeeze: [0.30, 0.70],
    open: (s) => `A sealed syringe holds ${up(s.V1, s.uV)} of air at ${up(s.P1, s.uP)}.`,
    askP: (s) => `The plunger is pushed in until the volume is ${up(s.V2, s.uV)}. The temperature does not change. What is the pressure of the trapped air?`,
    askV: (s) => `The plunger is moved until the pressure of the trapped air is ${up(s.P2, s.uP)}. The temperature does not change. What is its volume?` },
  { id: 'cylinder', uP: 'kPa', uV: 'L', P1: [92, 130], V1: [2.0, 9.0], squeeze: [0.20, 0.55],
    open: (s) => `A cylinder with a movable piston contains ${up(s.V1, s.uV)} of nitrogen at ${up(s.P1, s.uP)}.`,
    askP: (s) => `The piston compresses the gas to ${up(s.V2, s.uV)} at constant temperature. What is the new pressure?`,
    askV: (s) => `The piston is moved, at constant temperature, until the pressure is ${up(s.P2, s.uP)}. What is the new volume?` },
  { id: 'pump', uP: 'torr', uV: 'mL', P1: [740, 770], V1: [400, 900], squeeze: [0.25, 0.50],
    open: (s) => `A bicycle pump barrel holds ${up(s.V1, s.uV)} of air at ${up(s.P1, s.uP)}.`,
    askP: (s) => `The handle is pushed until the air occupies ${up(s.V2, s.uV)}. Assume the temperature stays the same. What is the pressure of the compressed air?`,
    askV: (s) => `The handle is pushed until the pressure of the air is ${up(s.P2, s.uP)}. Assume the temperature stays the same. What volume does the air occupy?` },
  { id: 'expand', uP: 'atm', uV: 'L', P1: [3.0, 6.5], V1: [1.5, 4.0], squeeze: [1.8, 3.4],
    open: (s) => `A gas at ${up(s.P1, s.uP)} fills ${up(s.V1, s.uV)} of a cylinder fitted with a piston.`,
    askP: (s) => `The piston is drawn back, at constant temperature, until the gas fills ${up(s.V2, s.uV)}. What is the new pressure?`,
    askV: (s) => `The gas is allowed to expand at constant temperature until its pressure falls to ${up(s.P2, s.uP)}. What volume does it fill?` },
  { id: 'bubble', uP: 'atm', uV: 'mL', P1: [2.5, 4.6], V1: [4.0, 14.0], squeeze: [2.2, 3.8],
    open: (s) => `An air bubble released by a diver where the pressure is ${up(s.P1, s.uP)} has a volume of ${up(s.V1, s.uV)}.`,
    askP: (s) => `As the bubble rises to a depth where its volume is ${up(s.V2, s.uV)}, what is the water pressure around it? Assume the temperature of the bubble stays the same.`,
    askV: (s) => `As the bubble rises to a depth where the pressure is ${up(s.P2, s.uP)}, what is its volume? Assume the temperature of the bubble stays the same.` },
];

const CHARLES = [
  { id: 'freezer', uV: 'L', V1: [1.50, 6.00], t1: [18, 26], t2: [-25, -8],
    text: (s) => `A balloon holds ${up(s.V1, s.uV)} of air at ${degC(s.t1, 0)}. It is placed in a freezer at ${degC(s.t2, 0)}. The pressure stays at 1.00 atm. What volume does the balloon have in the freezer?` },
  { id: 'sun', uV: 'L', V1: [2.00, 8.00], t1: [14, 24], t2: [45, 75],
    text: (s) => `A flexible bag of air has a volume of ${up(s.V1, s.uV)} at ${degC(s.t1, 0)}. It is left in direct sunlight until its air reaches ${degC(s.t2, 0)}, with the pressure unchanged. What is its new volume?` },
  { id: 'syringe', uV: 'mL', V1: [20.0, 60.0], t1: [20, 25], t2: [55, 95],
    text: (s) => `A syringe with a freely moving plunger holds ${up(s.V1, s.uV)} of air at ${degC(s.t1, 0)} against constant outside pressure. The syringe is lowered into a water bath at ${degC(s.t2, 0)}. What volume does the air now occupy?` },
  { id: 'piston', uV: 'L', V1: [3.0, 7.5], t1: [20, 30], t2: [90, 170],
    text: (s) => `A cylinder with a movable piston holds ${up(s.V1, s.uV)} of nitrogen at ${degC(s.t1, 0)} and constant pressure. The gas is heated to ${degC(s.t2, 0)}. What is its new volume?` },
];

const GAY_LUSSAC = [
  { id: 'can', uP: 'torr', P1: [715, 780], t1: [4, 24], t2: [40, 100],
    text: (s) => `A sealed steel can contains a gas at ${up(s.P1, s.uP)} and ${degC(s.t1, 0)}. The can is warmed to ${degC(s.t2, 0)}. What is the new pressure inside the can?` },
  { id: 'tank', uP: 'atm', P1: [1.5, 8.0], t1: [15, 25], t2: [-20, 5],
    text: (s) => `A rigid tank of oxygen is at ${up(s.P1, s.uP)} and ${degC(s.t1, 0)}. On a winter night the tank cools to ${degC(s.t2, 0)}. What is the pressure in the tank?` },
  { id: 'aerosol', uP: 'atm', P1: [3.0, 5.0], t1: [18, 24], t2: [50, 70],
    text: (s) => `An aerosol can holds gas at ${up(s.P1, s.uP)} and ${degC(s.t1, 0)}. The can is left on the dashboard of a car and reaches ${degC(s.t2, 0)}. What pressure does the gas reach? (The volume is fixed.)` },
  { id: 'thermometer', uP: 'kPa', P1: [95, 125], t1: [0, 0], t2: [60, 100],
    text: (s) => `The bulb of a constant-volume gas thermometer reads ${up(s.P1, s.uP)} when it is in an ice bath at ${degC(s.t1, 0)}. What does it read when the bulb is put in water at ${degC(s.t2, 0)}?` },
];

const AVOGADRO = [
  { id: 'balloon', uV: 'L', V1: [2.00, 7.00], n1: [0.080, 0.300],
    text: (s) => `A helium balloon holds ${sig(s.n1)} mol of gas in ${up(s.V1, s.uV)}.`,
    askV: (s) => `More helium is added, to ${sig(s.n2)} mol, at the same temperature and pressure. What volume does the balloon now have?`,
    askN: (s) => `The balloon is inflated at the same temperature and pressure until it has a volume of ${up(s.V2, s.uV)}. How many moles of helium does it now hold?` },
  { id: 'cylinder', uV: 'L', V1: [4.00, 9.00], n1: [0.180, 0.450],
    text: (s) => `A cylinder with a free-moving piston, kept at constant temperature and pressure, holds ${sig(s.n1)} mol of nitrogen in ${up(s.V1, s.uV)}.`,
    askV: (s) => `Nitrogen is added until the cylinder holds ${sig(s.n2)} mol. What is the new volume?`,
    askN: (s) => `Nitrogen is added until the volume reaches ${up(s.V2, s.uV)}. How many moles of gas are in the cylinder?` },
  { id: 'ball', uV: 'L', V1: [3.0, 7.0], n1: [0.130, 0.320],
    text: (s) => `A flexible ball holds ${sig(s.n1)} mol of air and has a volume of ${up(s.V1, s.uV)}.`,
    askV: (s) => `More air is pumped in, to ${sig(s.n2)} mol, with the ball stretching so the pressure and temperature stay the same. What is the new volume?`,
    askN: (s) => `Air is pumped in until the ball's volume is ${up(s.V2, s.uV)}, with pressure and temperature unchanged. How many moles of air does the ball now contain?` },
];

registerChemTemplate({
  id: 'chem1-09-single-law-final',
  chapterId: CH,
  section: '9-3',
  band: 2,
  name: 'One gas law, one changed condition: the new pressure, volume or amount',
  concepts: ['gas-law-relationships', 'combined-gas-law'],
  generate: (rng, h) => {
    const law = h.pick(['boyle', 'boyle', 'charles', 'gay-lussac', 'gay-lussac', 'avogadro']);
    if (law === 'boyle') {
      const sc = h.pick(BOYLE);
      const P1 = rnd(h, ...sc.P1);
      const V1 = rnd(h, ...sc.V1);
      const kOf = () => sc.squeeze[0] + h.rng() * (sc.squeeze[1] - sc.squeeze[0]);   // volume factor; pressure moves the other way
      const V2 = three(V1 * kOf());
      const solveP = h.rng() < 0.5;
      const P2sol = three(P1 / kOf());
      const s = { ...sc, P1, V1, V2, P2: solveP ? 0 : P2sol };
      if (solveP) {
        const P2 = (P1 * V1) / V2;
        return {
          variant: `boyle-${sc.id}-P`,
          stem: `${sc.open(s)} ${sc.askP(s)}`,
          ...h.choices(up(P2, sc.uP), [
            { value: up((P1 * V2) / V1, sc.uP), error: 'direct-instead-of-inverse', why: 'treated pressure and volume as directly proportional. Squeezing a gas into less volume RAISES the pressure, so P and V are inversely proportional' },
            { value: up(V1 / V2, sc.uP), error: 'dropped-the-starting-pressure', why: 'used only the ratio of the volumes and never multiplied by the starting pressure' },
            { value: up(P1 + (V1 - V2), sc.uP), error: 'added-the-volume-change', why: 'added the change in volume to the pressure. The two quantities have different units, so they cannot be added; the product PV is what stays constant' },
            { value: up(P1 * V1 * V2, sc.uP), error: 'multiplied-by-v2', why: 'multiplied by the new volume instead of dividing by it' },
          ]),
          explanation: `At constant temperature and amount, the product of pressure and volume is constant (Boyle's law): P₁V₁ = P₂V₂.\nSolve for the unknown: P₂ = P₁V₁ ÷ V₂ = (${sig(P1)} ${sc.uP} × ${sig(V1)} ${sc.uV}) ÷ ${sig(V2)} ${sc.uV} = ${sig(P2)} ${sc.uP}.\nThe volume got ${V2 < V1 ? 'smaller' : 'larger'}, so the pressure must get ${V2 < V1 ? 'larger' : 'smaller'}.`,
        };
      }
      const V2s = (P1 * V1) / P2sol;
      return {
        variant: `boyle-${sc.id}-V`,
        stem: `${sc.open(s)} ${sc.askV(s)}`,
        ...h.choices(up(V2s, sc.uV), [
          { value: up((V1 * P2sol) / P1, sc.uV), error: 'direct-instead-of-inverse', why: 'treated pressure and volume as directly proportional. Raising the pressure on a gas SHRINKS it, so V and P are inversely proportional' },
          { value: up(P1 / P2sol, sc.uV), error: 'dropped-the-starting-volume', why: 'used only the ratio of the pressures and never multiplied by the starting volume' },
          { value: up(V1 + (P1 - P2sol), sc.uV), error: 'added-the-pressure-change', why: 'added the change in pressure to the volume. The two quantities have different units, so they cannot be added; the product PV is what stays constant' },
          { value: up(P2sol * V1 * P1, sc.uV), error: 'multiplied-by-p2', why: 'multiplied by the new pressure instead of dividing by it' },
        ]),
        explanation: `At constant temperature and amount, P₁V₁ = P₂V₂ (Boyle's law).\nV₂ = P₁V₁ ÷ P₂ = (${sig(P1)} ${sc.uP} × ${sig(V1)} ${sc.uV}) ÷ ${sig(P2sol)} ${sc.uP} = ${sig(V2s)} ${sc.uV}.\nThe pressure went ${P2sol > P1 ? 'up' : 'down'}, so the volume must go ${P2sol > P1 ? 'down' : 'up'}.`,
      };
    }
    if (law === 'charles') {
      const sc = h.pick(CHARLES);
      const V1 = rnd(h, ...sc.V1);
      const t1 = h.int(...sc.t1);
      const t2 = h.int(...sc.t2);
      const T1 = cToK(t1);
      const T2 = cToK(t2);
      const V2 = (V1 * T2) / T1;
      const s = { ...sc, V1, t1, t2 };
      return {
        variant: `charles-${sc.id}`,
        stem: sc.text(s),
        ...h.choices(up(V2, sc.uV), [
          { value: up((V1 * Math.abs(t2)) / t1, sc.uV), error: 'celsius-not-converted', why: 'used the Celsius temperatures in the ratio (ignoring the sign of a negative one). The relationship V ∝ T only holds for a temperature on the Kelvin scale' },
          { value: up((V1 * T1) / T2, sc.uV), error: 'inverted-ratio', why: 'inverted the temperature ratio, which makes heating shrink the gas and cooling expand it' },
          { value: up((V1 * T2) / t1, sc.uV), error: 'only-one-temperature-converted', why: 'converted the final temperature to kelvin but left the starting temperature in Celsius' },
          { value: up(Math.abs(V1 + (t2 - t1) / 10), sc.uV), error: 'added-the-temperature-change', why: 'added the change in temperature to the volume instead of using the ratio of kelvin temperatures' },
        ]),
        explanation: `At constant pressure and amount, V₁/T₁ = V₂/T₂ (Charles's law), with T in KELVIN.\nT₁ = ${fix(t1, 0)} + 273.15 = ${fix(T1, 2)} K and T₂ = ${fix(t2, 0)} + 273.15 = ${fix(T2, 2)} K.\nV₂ = V₁ × T₂/T₁ = ${sig(V1)} ${sc.uV} × (${fix(T2, 2)} K ÷ ${fix(T1, 2)} K) = ${sig(V2)} ${sc.uV}.\nThe gas was ${t2 > t1 ? 'heated' : 'cooled'}, so the volume ${t2 > t1 ? 'grows' : 'shrinks'}.`,
      };
    }
    if (law === 'gay-lussac') {
      const sc = h.pick(GAY_LUSSAC);
      const P1 = rnd(h, ...sc.P1);
      const t1 = sc.id === 'thermometer' ? 0 : h.int(...sc.t1);
      const t2 = h.int(...sc.t2);
      const T1 = cToK(t1);
      const T2 = cToK(t2);
      const P2 = (P1 * T2) / T1;
      const s = { ...sc, P1, t1, t2 };
      return {
        variant: `gay-lussac-${sc.id}`,
        stem: sc.text(s),
        ...h.choices(up(P2, sc.uP), [
          { value: up((P1 * T1) / T2, sc.uP), error: 'inverted-ratio', why: 'inverted the temperature ratio, which makes heating lower the pressure. At constant volume, pressure and kelvin temperature rise together' },
          t1 !== 0 && { value: up((P1 * Math.abs(t2)) / t1, sc.uP), error: 'celsius-not-converted', why: 'used the Celsius temperatures in the ratio (ignoring the sign of a negative one). P ∝ T only holds on the Kelvin scale' },
          t1 !== 0 && { value: up((P1 * T2) / t1, sc.uP), error: 'only-one-temperature-converted', why: 'converted the final temperature to kelvin but left the starting temperature in Celsius' },
          { value: up(P1 * (t2 / 273.15 + 1), sc.uP), error: 'used-273-as-the-starting-temperature', why: 'treated the starting point as 0 °C for every case instead of using the actual starting temperature in kelvin' },
          { value: up(Math.abs(P1 + (t2 - t1) / 10), sc.uP), error: 'added-the-temperature-change', why: 'added a scaled change in temperature to the pressure; pressure scales by the ratio of kelvin temperatures' },
          { value: up(P1 * (T2 / T1) ** 2, sc.uP), error: 'squared-the-ratio', why: 'squared the temperature ratio; pressure is proportional to T, not T²' },
        ].filter(Boolean)),
        explanation: `At constant volume and amount, P₁/T₁ = P₂/T₂ (Gay-Lussac's or Amontons's law), with T in KELVIN. Pressure units cancel, so ${sc.uP} can stay as it is.\nT₁ = ${fix(t1, 0)} + 273.15 = ${fix(T1, 2)} K and T₂ = ${fix(t2, 0)} + 273.15 = ${fix(T2, 2)} K.\nP₂ = P₁ × T₂/T₁ = ${sig(P1)} ${sc.uP} × (${fix(T2, 2)} K ÷ ${fix(T1, 2)} K) = ${sig(P2)} ${sc.uP}.`,
      };
    }
    const sc = h.pick(AVOGADRO);
    const V1 = rnd(h, ...sc.V1);
    const n1 = rnd(h, ...sc.n1);
    const grow = 1.3 + h.rng() * 1.6;
    const n2 = three(n1 * grow);
    const solveV = h.rng() < 0.5;
    const s = { ...sc, V1, n1, n2 };
    if (solveV) {
      const V2 = (V1 * n2) / n1;
      return {
        variant: `avogadro-${sc.id}-V`,
        stem: `${sc.text(s)} ${sc.askV(s)}`,
        ...h.choices(up(V2, sc.uV), [
          { value: up((V1 * n1) / n2, sc.uV), error: 'inverted-ratio', why: 'inverted the ratio of moles, which makes adding gas shrink the container' },
          { value: up(V1 + (n2 - n1), sc.uV), error: 'added-moles-to-volume', why: 'added the extra moles to the volume as if one mole were one litre' },
          { value: up(V1 * n2, sc.uV), error: 'forgot-to-divide-by-n1', why: 'multiplied by the new moles without dividing by the starting moles' },
          { value: up(V1 * (n2 - n1), sc.uV), error: 'used-the-added-moles', why: 'multiplied by the moles ADDED instead of by the ratio of the new moles to the old' },
        ]),
        explanation: `At constant temperature and pressure, volume is directly proportional to moles (Avogadro's law): V₁/n₁ = V₂/n₂.\nV₂ = V₁ × n₂/n₁ = ${sig(V1)} ${sc.uV} × (${sig(n2)} mol ÷ ${sig(n1)} mol) = ${sig(V2)} ${sc.uV}.`,
      };
    }
    const V2 = three(V1 * grow);
    const n2s = (n1 * V2) / V1;
    const s2 = { ...sc, V1, n1, V2 };
    return {
      variant: `avogadro-${sc.id}-n`,
      stem: `${sc.text(s2)} ${sc.askN(s2)}`,
      ...h.choices(`${sig(n2s)} mol`, [
        { value: `${sig((n1 * V1) / V2)} mol`, error: 'inverted-ratio', why: 'inverted the volume ratio, which makes a bigger volume mean fewer moles' },
        { value: `${sig(n2s - n1)} mol`, error: 'reported-moles-added', why: 'gave the moles that were ADDED instead of the total now in the container' },
        { value: `${sig(n1 + (V2 - V1))} mol`, error: 'added-volume-to-moles', why: 'added the change in volume to the moles' },
        { value: `${sig(n1 * V2)} mol`, error: 'forgot-to-divide-by-v1', why: 'multiplied by the new volume without dividing by the starting volume' },
      ]),
      explanation: `At constant temperature and pressure, V₁/n₁ = V₂/n₂ (Avogadro's law).\nn₂ = n₁ × V₂/V₁ = ${sig(n1)} mol × (${sig(V2)} ${sc.uV} ÷ ${sig(V1)} ${sc.uV}) = ${sig(n2s)} mol (the total now in the container).`,
    };
  },
});

// ---------------------------------------------------------------------------
// Solve for the unknown that is not the final value
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-single-law-unknown-condition',
  chapterId: CH,
  section: '9-3',
  band: 4,
  name: 'One gas law, solving for a final temperature, a starting value or the amount added',
  concepts: ['gas-law-relationships', 'combined-gas-law'],
  generate: (rng, h) => {
    const kind = h.pick(['charles-final-T', 'gay-lussac-final-T', 'boyle-initial-V', 'avogadro-moles-added', 'charles-initial-V', 'gay-lussac-initial-P']);
    if (kind === 'charles-final-T') {
      const V1 = rnd(h, 1.5, 6.0);
      const t1 = h.int(15, 27);
      const ratio = 1.15 + h.rng() * 0.9;
      const V2 = three(V1 * ratio);
      const T2 = (cToK(t1) * V2) / V1;
      const t2 = T2 - 273.15;
      return {
        variant: kind,
        stem: `A balloon holds ${up(V1, 'L')} of air at ${degC(t1, 0)}, and the pressure stays constant. To what temperature, in °C, must the air be heated for the balloon to expand to ${up(V2, 'L')}?`,
        ...h.choices(degC(t2, 0), [
          { value: degC(T2, 0), error: 'left-in-kelvin', why: 'solved correctly for the Kelvin temperature and forgot to subtract 273.15 to get °C' },
          { value: degC((t1 * V2) / V1, 0), error: 'celsius-not-converted', why: 'used the Celsius temperature in the ratio. V ∝ T only holds in kelvin' },
          { value: degC((cToK(t1) * V1) / V2 - 273.15, 0), error: 'inverted-ratio', why: 'inverted the volume ratio, which gives a lower temperature for a bigger balloon' },
          { value: degC(t1 + (V2 - V1) * 100, 0), error: 'added-a-scaled-volume-change', why: 'added a made-up multiple of the volume change to the starting temperature; the volume tracks the ratio of kelvin temperatures' },
        ]),
        explanation: `V₁/T₁ = V₂/T₂ at constant pressure and amount, so T₂ = T₁ × V₂/V₁.\nT₁ = ${fix(t1, 0)} + 273.15 = ${fix(cToK(t1), 2)} K.\nT₂ = ${fix(cToK(t1), 2)} K × (${sig(V2)} L ÷ ${sig(V1)} L) = ${fix(T2, 1)} K.\nBack to Celsius: ${fix(T2, 1)} − 273.15 = ${fix(t2, 0)} °C.`,
      };
    }
    if (kind === 'gay-lussac-final-T') {
      const P1 = rnd(h, 1.0, 3.0);
      const t1 = h.int(15, 27);
      const ratio = 1.15 + h.rng() * 0.8;
      const P2 = three(P1 * ratio);
      const T2 = (cToK(t1) * P2) / P1;
      const t2 = T2 - 273.15;
      return {
        variant: kind,
        stem: `A sealed rigid cylinder holds a gas at ${up(P1, 'atm')} and ${degC(t1, 0)}. A safety valve opens at ${up(P2, 'atm')}. To what temperature, in °C, can the cylinder be heated before the valve opens?`,
        ...h.choices(degC(t2, 0), [
          { value: degC(T2, 0), error: 'left-in-kelvin', why: 'solved correctly for the Kelvin temperature and forgot to subtract 273.15' },
          { value: degC((t1 * P2) / P1, 0), error: 'celsius-not-converted', why: 'used the Celsius temperature in the ratio. P ∝ T only holds in kelvin' },
          { value: degC((cToK(t1) * P1) / P2 - 273.15, 0), error: 'inverted-ratio', why: 'inverted the pressure ratio, which gives a lower temperature for a higher pressure' },
          { value: degC(t1 + (P2 - P1) * 100, 0), error: 'added-a-scaled-pressure-change', why: 'added a made-up multiple of the pressure change to the starting temperature' },
        ]),
        explanation: `P₁/T₁ = P₂/T₂ at constant volume and amount, so T₂ = T₁ × P₂/P₁.\nT₁ = ${fix(t1, 0)} + 273.15 = ${fix(cToK(t1), 2)} K.\nT₂ = ${fix(cToK(t1), 2)} K × (${sig(P2)} atm ÷ ${sig(P1)} atm) = ${fix(T2, 1)} K = ${fix(t2, 0)} °C.`,
      };
    }
    if (kind === 'boyle-initial-V') {
      const P1 = rnd(h, 0.80, 1.40);
      const V2 = rnd(h, 1.0, 4.0);
      const P2 = three(P1 * (1.8 + h.rng() * 2.0));
      const V1 = (P2 * V2) / P1;
      return {
        variant: kind,
        stem: `A gas is compressed at constant temperature from an unknown starting volume to ${up(V2, 'L')}. The pressure rises from ${up(P1, 'atm')} to ${up(P2, 'atm')}. What was the starting volume?`,
        ...h.choices(up(V1, 'L'), [
          { value: up((P1 * V2) / P2, 'L'), error: 'inverted-ratio', why: 'solved for the wrong state: that is the volume that would result from the reverse change, not the starting volume' },
          { value: up(V2 * P1 * P2, 'L'), error: 'multiplied-all', why: 'multiplied the volume by both pressures instead of by a ratio' },
          { value: up(V2 + (P2 - P1), 'L'), error: 'added-pressure-change', why: 'added the pressure change to the volume; the product PV is what stays constant' },
          { value: up((P2 * V2) / (P2 - P1), 'L'), error: 'used-the-pressure-difference', why: 'divided by the DIFFERENCE of the pressures instead of by the starting pressure' },
          { value: up((P2 * V2) / ((P1 + P2) / 2), 'L'), error: 'used-the-average-pressure', why: 'divided by the average of the two pressures instead of by the starting pressure' },
          { value: up(V2 * P1, 'L'), error: 'multiplied-by-the-starting-pressure', why: 'multiplied the final volume by the starting pressure instead of by the pressure ratio' },
        ]),
        explanation: `P₁V₁ = P₂V₂ at constant temperature and amount, so V₁ = P₂V₂ ÷ P₁.\nV₁ = (${sig(P2)} atm × ${sig(V2)} L) ÷ ${sig(P1)} atm = ${sig(V1)} L.\nThe gas was compressed (pressure went up), so the starting volume must be LARGER than ${sig(V2)} L: ${V1 > V2 ? 'it is' : 'check the setup'}.`,
      };
    }
    if (kind === 'avogadro-moles-added') {
      const n1 = rnd(h, 0.100, 0.500);
      const V1 = rnd(h, 2.0, 8.0);
      const V2 = three(V1 * (1.3 + h.rng() * 1.2));
      const n2 = (n1 * V2) / V1;
      return {
        variant: kind,
        stem: `A balloon holds ${sig(n1)} mol of helium in ${up(V1, 'L')}. How many moles of helium must be ADDED, at the same temperature and pressure, to make its volume ${up(V2, 'L')}?`,
        ...h.choices(`${sig(n2 - n1)} mol`, [
          { value: `${sig(n2)} mol`, error: 'reported-total-not-added', why: 'found the total moles needed and stopped. The question asks how many to ADD, so subtract the starting moles' },
          { value: `${sig((n1 * V1) / V2)} mol`, error: 'inverted-ratio', why: 'inverted the volume ratio' },
          { value: `${sig(n1 * (V2 - V1))} mol`, error: 'multiplied-by-volume-change', why: 'multiplied the starting moles by the CHANGE in volume instead of using the ratio of volumes' },
          { value: `${sig(V2 - V1)} mol`, error: 'volume-change-as-moles', why: 'treated the change in volume (litres) as the moles added' },
        ]),
        explanation: `V₁/n₁ = V₂/n₂ at constant T and P.\nTotal moles needed: n₂ = n₁ × V₂/V₁ = ${sig(n1)} × (${sig(V2)} ÷ ${sig(V1)}) = ${sig(n2)} mol.\nMoles to add = n₂ − n₁ = ${sig(n2)} − ${sig(n1)} = ${sig(n2 - n1)} mol.`,
      };
    }
    if (kind === 'charles-initial-V') {
      const t1 = h.int(8, 22);
      const t2 = h.int(55, 95);
      const V2 = rnd(h, 3.0, 8.0);
      const V1 = (V2 * cToK(t1)) / cToK(t2);
      return {
        variant: kind,
        stem: `A cylinder with a movable piston, held at constant pressure, has a volume of ${up(V2, 'L')} after the gas inside is warmed to ${degC(t2, 0)}. What was its volume at ${degC(t1, 0)}?`,
        ...h.choices(up(V1, 'L'), [
          { value: up((V2 * cToK(t2)) / cToK(t1), 'L'), error: 'inverted-ratio', why: 'inverted the ratio, giving the volume you would get by warming further instead of by going back' },
          { value: up((V2 * t1) / t2, 'L'), error: 'celsius-not-converted', why: 'used the Celsius temperatures in the ratio. V ∝ T only holds in kelvin' },
          { value: up(V2 - (t2 - t1) / 10, 'L'), error: 'subtracted-the-temperature-change', why: 'subtracted the change in temperature from the volume instead of using the ratio of kelvin temperatures' },
          { value: up((V2 * cToK(t1)) / t2, 'L'), error: 'only-one-temperature-converted', why: 'converted the starting temperature to kelvin but left the final temperature in Celsius' },
        ]),
        explanation: `V₁/T₁ = V₂/T₂ at constant pressure and amount, so V₁ = V₂ × T₁/T₂.\nT₁ = ${fix(t1, 0)} + 273.15 = ${fix(cToK(t1), 2)} K, T₂ = ${fix(t2, 0)} + 273.15 = ${fix(cToK(t2), 2)} K.\nV₁ = ${sig(V2)} L × (${fix(cToK(t1), 2)} K ÷ ${fix(cToK(t2), 2)} K) = ${sig(V1)} L, smaller than ${sig(V2)} L because the gas was cooler.`,
      };
    }
    const P2 = rnd(h, 0.80, 1.60);
    const t1 = h.int(-15, 10);
    const t2 = h.int(35, 80);
    const P1 = (P2 * cToK(t1)) / cToK(t2);
    return {
      variant: kind,
      stem: `A rigid vessel of gas, heated from ${degC(t1, 0)} to ${degC(t2, 0)}, ends at a pressure of ${up(P2, 'atm')}. What was the pressure at ${degC(t1, 0)}?`,
      ...h.choices(up(P1, 'atm'), [
        { value: up((P2 * cToK(t2)) / cToK(t1), 'atm'), error: 'inverted-ratio', why: 'inverted the ratio, giving the pressure you would get by heating further instead of by going back' },
        { value: up((P2 * Math.abs(t1)) / t2, 'atm'), error: 'celsius-not-converted', why: 'used the Celsius temperatures in the ratio (ignoring the sign of the negative one). P ∝ T only holds in kelvin' },
        { value: up(P2 - (t2 - t1) / 100, 'atm'), error: 'subtracted-the-temperature-change', why: 'subtracted a scaled temperature change from the pressure instead of using the ratio of kelvin temperatures' },
        { value: up((P2 * cToK(t1)) / t2, 'atm'), error: 'only-one-temperature-converted', why: 'converted the starting temperature to kelvin but left the final temperature in Celsius' },
      ]),
      explanation: `P₁/T₁ = P₂/T₂ at constant volume and amount, so P₁ = P₂ × T₁/T₂.\nT₁ = ${fix(t1, 0).replace('-', '−')} + 273.15 = ${fix(cToK(t1), 2)} K, T₂ = ${fix(t2, 0)} + 273.15 = ${fix(cToK(t2), 2)} K.\nP₁ = ${sig(P2)} atm × (${fix(cToK(t1), 2)} K ÷ ${fix(cToK(t2), 2)} K) = ${sig(P1)} atm, lower than ${sig(P2)} atm because the gas was colder.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Proportional reasoning, no arithmetic beyond ratios
// ---------------------------------------------------------------------------
const VARS = {
  P: { name: 'pressure' },
  V: { name: 'volume' },
  T: { name: 'absolute (Kelvin) temperature' },
  n: { name: 'amount of gas (moles)' },
};
const CHANGES = [
  { f: 2, say: (v) => `${v} is doubled` },
  { f: 3, say: (v) => `${v} is tripled` },
  { f: 0.5, say: (v) => `${v} is cut in half` },
  { f: 1 / 3, say: (v) => `${v} is cut to one-third` },
  { f: 4, say: (v) => `${v} is quadrupled` },
];

registerChemTemplate({
  id: 'chem1-09-law-proportional-reasoning',
  mental: true,
  chapterId: CH,
  section: '9-3',
  band: 2,
  name: 'Gas laws as proportions: factors, Celsius traps and which pairs are proportional',
  concepts: ['gas-law-relationships'],
  generate: (rng, h) => {
    const kind = h.pick(['ideal-factor', 'ideal-factor', 'celsius-doubling', 'which-proportional', 'which-proportional']);
    if (kind === 'ideal-factor') {
      const ask = h.pick(['P', 'V', 'T', 'n']);
      // P ∝ nT/V, so the factor on the asked variable follows from the other three.
      const others = ['P', 'V', 'T', 'n'].filter((v) => v !== ask);
      const held = h.pick(others);
      const moving = others.filter((v) => v !== held);
      const [c1, c2] = [h.pick(CHANGES), h.pick(CHANGES)];
      const f = { [moving[0]]: c1.f, [moving[1]]: c2.f };
      // PV/(nT) is constant, so each variable carries exponent +1 (P, V) or −1 (n, T) in that product.
      // The asked variable's factor then follows from the other two; the exponents are ±1, so 1/e = e.
      const exp = { P: 1, V: 1, T: -1, n: -1 };
      let prod = 1;
      for (const v of moving) prod *= f[v] ** exp[v];
      const askFactor = (1 / prod) ** exp[ask];
      const wrongs = [
        factorWords(1 / askFactor),
        factorWords(c1.f * c2.f),
        factorWords(c1.f),
        factorWords(c2.f),
        factorWords(askFactor * askFactor),
        factorWords(c1.f / c2.f),
        factorWords(1 / (c1.f * c2.f)),
        factorWords(c1.f + c2.f),
      ];
      const mult = (x) => (Number.isInteger(x) ? `×${x}` : Number.isInteger(Math.round(1 / x * 1e6) / 1e6) ? `×1/${Math.round(1 / x)}` : `×${sig(x, 3)}`);
      return {
        variant: `ideal-factor-${ask}`,
        stem: `A sample of an ideal gas has its ${VARS[moving[0]].name} changed and its ${VARS[moving[1]].name} changed: ${c1.say(`the ${VARS[moving[0]].name}`)} and ${c2.say(`the ${VARS[moving[1]].name}`)}. The ${VARS[held].name} is held constant. How does the ${VARS[ask].name} compare with its original value?`,
        ...h.choices(factorWords(askFactor), wrongs.map((w, i) => ({ value: w, error: ['inverted-relationship', 'multiplied-the-two-changes', 'used-only-the-first-change', 'used-only-the-second-change', 'squared-the-result', 'one-relationship-backwards', 'inverse-of-the-product', 'added-the-changes'][i], why: 'one of the relationships was applied the wrong way round. In PV = nRT, P and V sit on one side and n and T on the other, so a variable on the same side as the one asked about moves it the opposite way' }))),
        explanation: `PV = nRT, so the product PV divided by nT is constant. Pressure and volume are on one side, moles and temperature on the other.\nWrite the change as a ratio for each variable (${VARS[moving[0]].name}: ${mult(f[moving[0]])}, ${VARS[moving[1]].name}: ${mult(f[moving[1]])}, ${VARS[held].name}: ×1).\nSolving for the ${VARS[ask].name} gives ${mult(askFactor)}, which is ${factorWords(askFactor)}.`,
      };
    }
    if (kind === 'celsius-doubling') {
      const t1 = h.pick([10, 15, 20, 25, 30, 40]);
      const t2 = t1 * 2;
      const law = h.pick([['volume', 'constant pressure'], ['pressure', 'constant volume']]);
      const r = cToK(t2) / cToK(t1);
      const pct = Math.round((r - 1) * 100);
      return {
        variant: kind,
        stem: `A sample of gas at ${law[1]} is warmed from ${degC(t1, 0)} to ${degC(t2, 0)}, so the Celsius temperature doubles. What happens to the ${law[0]} of the gas?`,
        ...h.choices(`It increases by only about ${pct}%`, [
          { value: `It doubles`, error: 'celsius-doubling', why: `used the Celsius numbers as if they were proportional. The ${law[0]} follows the KELVIN temperature, which went from ${fix(cToK(t1), 2)} K to ${fix(cToK(t2), 2)} K, a factor of only ${sig(r, 3)}` },
          { value: `It increases by about ${t2 - t1}%`, error: 'celsius-change-as-percent', why: 'treated the number of degrees Celsius added as a percentage increase' },
          { value: `It decreases by about ${pct}%`, error: 'wrong-direction', why: 'got the size right and the direction wrong. Warming a gas at constant pressure expands it, and at constant volume raises its pressure' },
          { value: 'It does not change, because only the temperature changed', error: 'no-effect', why: 'the temperature is exactly what the volume or pressure responds to' },
        ]),
        explanation: `Gas volume (at constant pressure) and gas pressure (at constant volume) are proportional to the temperature in KELVIN, not Celsius.\n${fix(t1, 0)} °C = ${fix(cToK(t1), 2)} K and ${fix(t2, 0)} °C = ${fix(cToK(t2), 2)} K.\nFactor = ${fix(cToK(t2), 2)} ÷ ${fix(cToK(t1), 2)} = ${sig(r, 4)}, an increase of about ${pct}%, nowhere near doubling.`,
      };
    }
    const PAIRS = [
      { pair: 'the pressure and the volume of a fixed amount of gas at constant temperature', answer: 'inversely proportional', why: 'doubling the pressure halves the volume (Boyle)' },
      { pair: 'the volume and the Kelvin temperature of a fixed amount of gas at constant pressure', answer: 'directly proportional', why: 'doubling the Kelvin temperature doubles the volume (Charles)' },
      { pair: 'the pressure and the Kelvin temperature of a fixed amount of gas at constant volume', answer: 'directly proportional', why: 'doubling the Kelvin temperature doubles the pressure (Gay-Lussac)' },
      { pair: 'the volume and the moles of gas at constant temperature and pressure', answer: 'directly proportional', why: 'doubling the moles doubles the volume (Avogadro)' },
      { pair: 'the volume and the Celsius temperature of a fixed amount of gas at constant pressure', answer: 'not proportional at all, though the graph is a straight line', why: 'the line does not pass through the origin; only the Kelvin scale starts at the true zero' },
      { pair: 'the pressure and 1/V of a fixed amount of gas at constant temperature', answer: 'directly proportional', why: 'P = (nRT)(1/V), a straight line through the origin' },
    ];
    const pair = h.pick(PAIRS);
    const all = ['directly proportional', 'inversely proportional', 'not proportional at all, though the graph is a straight line', 'unrelated: neither one affects the other'];
    return {
      variant: `which-proportional-${pair.answer.split(' ')[0]}`,
      stem: `For an ideal gas, ${pair.pair} are ____.`,
      ...h.choices(pair.answer, all.filter((a) => a !== pair.answer).map((a) => ({ value: a, error: 'proportionality-misjudged', why: `${pair.why}, which is not "${a}"` }))),
      explanation: `${pair.why.charAt(0).toUpperCase()}${pair.why.slice(1)}. Directly proportional means the ratio stays fixed; inversely proportional means the product stays fixed; a Celsius graph has the right shape for a line but the wrong zero.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Graphs, absolute zero and why Kelvin
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-law-graphs-absolute-zero',
  mental: true,
  chapterId: CH,
  section: '9-3',
  band: 2,
  name: 'Gas-law graphs, extrapolating to absolute zero, and why gas laws use kelvin',
  concepts: ['gas-law-relationships'],
  generate: (rng, h) => {
    const kind = h.pick(['straight-line-plot', 'straight-line-plot', 'extrapolate', 'extrapolate', 'why-kelvin', 'at-absolute-zero']);
    if (kind === 'straight-line-plot') {
      const PLOTS = [
        { law: 'a fixed amount of gas at constant temperature (Boyle)', right: 'pressure vs 1/volume', wrong: ['pressure vs volume', 'pressure vs volume squared', 'volume vs 1/pressure squared'], why: 'P = k(1/V), a line through the origin. P vs V is a hyperbola' },
        { law: 'a fixed amount of gas at constant volume (Gay-Lussac)', right: 'pressure vs Kelvin temperature', wrong: ['pressure vs 1/Kelvin temperature', 'volume vs Kelvin temperature', 'pressure vs the square root of the Kelvin temperature'], why: 'P = kT, a line through the origin' },
        { law: 'a fixed amount of gas at constant pressure (Charles)', right: 'volume vs Kelvin temperature', wrong: ['volume vs 1/Kelvin temperature', 'pressure vs Kelvin temperature', 'volume vs the square of the Kelvin temperature'], why: 'V = kT, a line through the origin' },
        { law: 'gas at constant temperature and pressure (Avogadro)', right: 'volume vs moles of gas', wrong: ['volume vs 1/moles of gas', 'volume vs moles squared', 'moles vs 1/volume squared'], why: 'V = kn, a line through the origin' },
      ];
      const p = h.pick(PLOTS);
      return {
        variant: kind,
        stem: `Which graph of data for ${p.law} is a straight line through the origin?`,
        ...h.choices(p.right, p.wrong.map((w) => ({ value: w, error: 'plot-shape-misjudged', why: 'that plot is a curve or a line that does not pass through the origin, so the proportionality is not shown' }))),
        explanation: `${p.why}. If two quantities are directly proportional, plotting one against the other gives a straight line through the origin; for an inverse relationship you plot one against the RECIPROCAL of the other.`,
      };
    }
    if (kind === 'extrapolate') {
      const wording = h.pick(['volume', 'pressure']);
      const unit = wording === 'volume' ? 'L' : 'atm';
      const dp = wording === 'volume' ? 2 : 3;
      // Four-figure data, redrawn until the rounding in the second reading cannot move the answer off −273 °C.
      let V0r;
      let v100;
      let t0;
      for (let tries = 0; tries < 40; tries++) {
        V0r = wording === 'volume' ? Number((10 + h.rng() * 30).toFixed(dp)) : Number((1 + h.rng() * 1.6).toFixed(dp));
        v100 = Number((V0r * (373.15 / 273.15)).toFixed(dp));
        t0 = -(V0r * 100) / (v100 - V0r);
        if (Math.abs(t0 + 273.15) < 0.4) break;
      }
      const t0r = -273;
      return {
        variant: kind,
        stem: `A fixed amount of gas is held at constant ${wording === 'volume' ? 'pressure' : 'volume'}. Its ${wording} is ${V0r.toFixed(dp)} ${unit} at 0.0 °C and ${v100.toFixed(dp)} ${unit} at 100.0 °C. If the straight line through these two points is extended down to a ${wording} of zero, at what temperature does it reach zero?`,
        ...h.choices(`${t0r < 0 ? '−' : ''}${Math.abs(t0r)} °C`, [
          { value: '0 °C', error: 'assumed-proportional-in-celsius', why: 'assumed the line passes through the origin of the Celsius graph. It reaches zero ' + wording + ' far below 0 °C' },
          { value: '−373 °C', error: 'confused-273-with-373', why: 'mixed up the numbers 273 and 373 (the Kelvin values of 0 °C and 100 °C)' },
          { value: '273 °C', error: 'sign-error', why: 'got the size right and the sign wrong. The line reaches zero BELOW 0 °C' },
          { value: '−273 K', error: 'wrong-scale-label', why: 'gave the right size but called it kelvin, which has no negative values; the lowest possible temperature is 0 K' },
        ]),
        explanation: `The two points give the slope: (${v100.toFixed(dp)} − ${V0r.toFixed(dp)}) ${unit} per 100 °C = ${((v100 - V0r) / 100).toFixed(dp + 2)} ${unit}/°C.\nTo go from ${V0r.toFixed(dp)} ${unit} down to zero, the temperature must fall by ${V0r.toFixed(dp)} ÷ ${((v100 - V0r) / 100).toFixed(dp + 2)} = ${(-t0).toFixed(1)} °C below 0 °C.\nSo the line reaches zero at about −273 °C. That temperature is absolute zero, the zero of the Kelvin scale, whichever gas is used.`,
      };
    }
    if (kind === 'why-kelvin') {
      return {
        variant: kind,
        stem: 'Why must a gas-law calculation use temperature in kelvin rather than °C?',
        ...h.choices('Gas volume and pressure are proportional to the temperature measured from absolute zero, and only the Kelvin scale puts its zero there.', [
          { value: 'A Celsius degree is a different size from a kelvin, so the ratios come out wrong.', error: 'degree-size', why: 'a degree Celsius and a kelvin are the same size; the scales differ in where they put zero' },
          { value: 'Gases cannot exist at Celsius temperatures below 0 °C.', error: 'gases-below-zero', why: 'gases exist well below 0 °C; the problem is that a ratio of Celsius numbers is meaningless' },
          { value: 'The gas constant R is defined only for kelvin, so Celsius values would be multiplied by the wrong unit.', error: 'r-unit-only', why: 'R carries kelvin in its units, but the deeper reason is proportionality: a ratio such as T₂/T₁ only means anything when zero means "no thermal motion"' },
          { value: 'Celsius temperatures can be negative, and a gas cannot have a negative volume.', error: 'negative-volume', why: 'it is not the sign that matters; a ratio of two Celsius values is just not the ratio the gas obeys' },
        ]),
        explanation: `V ∝ T and P ∝ T are true only when T = 0 means the lowest possible temperature (absolute zero, where the gas would have zero volume or pressure if it stayed ideal). The Kelvin scale puts its zero there; the Celsius scale puts it at the freezing point of water. A ratio of two Celsius temperatures therefore is not the ratio the gas follows.`,
      };
    }
    const prop = h.pick([['volume', 'constant pressure'], ['pressure', 'constant volume']]);
    return {
      variant: kind,
      stem: `An ideal gas at ${prop[1]} is cooled toward absolute zero (0 K). What would its ${prop[0]} extrapolate to?`,
      ...h.choices('Zero', [
        { value: `Its value at 0 °C`, error: 'confused-0K-with-0C', why: '0 K is −273.15 °C, not 0 °C' },
        { value: `An enormous value, because the particles would be packed together`, error: 'inverse-thinking', why: `${prop[0]} falls toward zero as the temperature falls; it does not blow up` },
        { value: 'A small negative number', error: 'negative-quantity', why: `${prop[0]} cannot be negative; the extrapolation reaches exactly zero at 0 K` },
      ]),
      explanation: `At constant ${prop[1] === 'constant pressure' ? 'pressure' : 'volume'}, ${prop[0]} is directly proportional to Kelvin temperature, V = kT or P = kT. At T = 0 K it reaches zero. Real gases condense before getting there, but the extrapolated line always meets zero at −273.15 °C, which is why that value defines absolute zero.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Which law is it? Constants, formulas and everyday scenes
// ---------------------------------------------------------------------------
const LAW_NAMES = ["Boyle's law", "Charles's law", "Gay-Lussac's (Amontons's) law", "Avogadro's law"];
const LAW_FACTS = [
  { name: LAW_NAMES[0], rel: 'P₁V₁ = P₂V₂', holds: 'temperature and amount of gas', scenes: ['Pushing the plunger of a sealed syringe in makes the air harder to compress.', 'A bubble of air grows as it rises from the bottom of a lake, where the pressure is greater, to the surface.', 'Air in a bicycle pump gets squeezed into a smaller space and the pressure climbs.', 'A sealed bag of chips puffs up on a mountain road where the outside pressure is lower.', 'Covering the end of a syringe and pulling the plunger back makes the trapped air thin out and feel a pull.', 'A scuba diver\'s lungs would expand dangerously if she held her breath while rising, because the pressure around her drops.'] },
  { name: LAW_NAMES[1], rel: 'V₁/T₁ = V₂/T₂', holds: 'pressure and amount of gas', scenes: ['A balloon taken from a warm house into a freezer shrinks.', 'A balloon left in the sun on a hot day grows larger.', 'A syringe with a loose plunger is lowered into hot water and the plunger is pushed out.', 'An inflated ball dunked in cold water gets slightly smaller.', 'A balloon stretched over a flask, open to the air, inflates a little when the flask is set in a pan of hot water.', 'A hot-air balloon rises because heating the air in a fixed-pressure envelope makes the same amount of air occupy more volume.'] },
  { name: LAW_NAMES[2], rel: 'P₁/T₁ = P₂/T₂', holds: 'volume and amount of gas', scenes: ['A sealed aerosol can thrown into a fire bursts.', 'The pressure in a rigid steel cylinder rises on a hot day.', 'The gauge on a sealed, rigid container of gas drops when it is moved into a cold room.', 'A sealed glass jar of gas cracks when heated on a stove.', 'The pressure reading of a car tire, which hardly changes volume, climbs after a long highway drive.', 'A rigid flask of gas dipped in an ice bath shows a lower reading on its attached pressure gauge.'] },
  { name: LAW_NAMES[3], rel: 'V₁/n₁ = V₂/n₂', holds: 'temperature and pressure', scenes: ['Blowing more air into a balloon makes it bigger.', 'A piston at constant pressure rises as more gas is fed into the cylinder under it.', 'A flexible tire pump delivers twice as many molecules and doubles the volume of the bag at the same pressure.', 'Letting some gas escape from a soft-sided container at constant pressure shrinks the container.', 'A balloon filled with twice as many moles of helium has twice the volume at the same temperature and pressure.', 'Doubling the number of molecules in a cylinder with a freely moving piston doubles the cylinder\'s gas volume.'] },
];

registerChemTemplate({
  id: 'chem1-09-law-identify-scenario',
  mental: true,
  chapterId: CH,
  section: '9-3',
  band: 1,
  name: 'Naming the gas law from a scene, a formula, or what is held constant',
  concepts: ['gas-law-relationships'],
  generate: (rng, h) => {
    const kind = h.pick(['scene', 'scene', 'formula', 'held-constant', 'which-scene', 'which-scene']);
    const i = h.int(0, 3);
    const law = LAW_FACTS[i];
    const wrongLaws = (reason) => LAW_NAMES.filter((n) => n !== law.name).map((n) => ({ value: n, error: 'law-misidentified', why: reason(n) }));
    if (kind === 'which-scene') {
      const right = h.pick(law.scenes);
      const others = LAW_FACTS.filter((l) => l !== law).map((l) => ({ value: h.pick(l.scenes), error: 'law-misidentified', why: `this scene follows ${l.name}, which links ${l.rel.replace(/[₁₂]/g, '')} with ${l.holds} held constant` }));
      return {
        variant: `which-scene-${law.name.split(' ')[0]}`,
        stem: `Which of the following is an example of ${law.name}?`,
        ...h.choices(right, others),
        explanation: `${law.name} links the variables in ${law.rel} while ${law.holds} stay constant. The right scene changes exactly those variables and holds the others fixed.`,
      };
    }
    if (kind === 'scene') {
      const scene = h.pick(law.scenes);
      const factFor = (n) => LAW_FACTS.find((l) => l.name === n);
      return {
        variant: `scene-${law.name.split(' ')[0]}`,
        stem: `${scene} Which gas law best describes this?`,
        ...h.choices(law.name, wrongLaws((n) => `${n} holds ${factFor(n).holds} constant and links different variables than this scene does`)),
        explanation: `Ask which variables are changing and which are held constant. Here the variables that change are the ones in ${law.rel}, with ${law.holds} held constant. That is ${law.name}.`,
      };
    }
    if (kind === 'formula') {
      return {
        variant: `formula-${law.name.split(' ')[0]}`,
        stem: `The relationship ${law.rel} is the mathematical statement of which gas law?`,
        ...h.choices(law.name, wrongLaws((n) => `the relationship for ${n} is ${LAW_FACTS.find((l) => l.name === n).rel}`)),
        explanation: `${law.rel} holds when ${law.holds} are held constant: that is ${law.name}.`,
      };
    }
    return {
      variant: `held-${law.name.split(' ')[0]}`,
      stem: `Which gas law applies when ${law.holds} are held constant?`,
      ...h.choices(law.name, wrongLaws((n) => `${n} holds ${LAW_FACTS.find((l) => l.name === n).holds} constant instead`)),
      explanation: `With ${law.holds} held constant, the two variables left to change are linked by ${law.rel}. That is ${law.name}.`,
    };
  },
});

// ---------------------------------------------------------------------------
// The Celsius trap, shown from four angles
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-celsius-trap',
  chapterId: CH,
  section: '9-3',
  band: 3,
  name: 'What goes wrong when Celsius is used in a gas-law calculation',
  concepts: ['gas-law-relationships', 'ideal-gas-law', 'combined-gas-law'],
  generate: (rng, h) => {
    const kind = h.pick(['pvnrt-factor', 'which-setup', 'student-claim', 'ratio-too-big']);
    if (kind === 'pvnrt-factor') {
      const t = h.int(12, 40);
      const f = t / cToK(t);
      return {
        variant: kind,
        stem: `A student calculates a gas volume from PV = nRT but enters ${t} °C directly as T instead of converting to kelvin. Everything else is correct. About what factor is the student's volume of the correct one (V_wrong/V_correct)?`,
        ...h.choices(sig(f, 2), [
          { value: sig(1 / f, 2), error: 'ratio-inverted', why: 'inverted the factor. The student used a SMALLER temperature number, so the student\'s volume is smaller, not bigger' },
          { value: '1.0', error: 'thought-no-effect', why: 'the temperature enters V directly, so the wrong number changes the volume in full' },
          { value: sig(t / 273, 2), error: 'used-273-only', why: 'divided by 273 and then forgot that the correct temperature is 273.15 PLUS the Celsius value' },
          { value: sig(cToK(t) / 298.15, 2), error: 'compared-with-room-temperature', why: 'compared the correct temperature with 298 K instead of dividing the student\'s number by it' },
        ]),
        explanation: `V = nRT/P, so V is proportional to the temperature value entered.\nStudent: T = ${t}. Correct: T = ${t} + 273.15 = ${fix(cToK(t), 2)} K.\nV_wrong/V_correct = ${t} ÷ ${fix(cToK(t), 2)} = ${sig(f, 2)}. The student's volume is only about ${sig(f * 100, 2)}% of the real value.`,
      };
    }
    if (kind === 'which-setup') {
      const V1 = rnd(h, 1.5, 6.0);
      const t1 = h.int(10, 30);
      const t2 = h.int(60, 110);
      const right = `V₂ = (${sig(V1)} L)(${fix(cToK(t2), 2)} K ÷ ${fix(cToK(t1), 2)} K)`;
      return {
        variant: kind,
        stem: `A balloon holds ${up(V1, 'L')} at ${degC(t1, 0)} and constant pressure. It is heated to ${degC(t2, 0)}. Which setup gives its new volume?`,
        ...h.choices(right, [
          { value: `V₂ = (${sig(V1)} L)(${t2} ÷ ${t1})`, error: 'celsius-not-converted', why: 'used the Celsius numbers in the ratio' },
          { value: `V₂ = (${sig(V1)} L)(${fix(cToK(t1), 2)} K ÷ ${fix(cToK(t2), 2)} K)`, error: 'inverted-ratio', why: 'inverted the temperature ratio' },
          { value: `V₂ = ${sig(V1)} L + (${t2} − ${t1})`, error: 'added-the-temperature-change', why: 'added the temperature difference to the volume' },
          { value: `V₂ = (${sig(V1)} L)(${t2} ÷ ${fix(cToK(t1), 2)} K)`, error: 'mixed-scales', why: 'put one temperature in kelvin and the other in Celsius' },
        ]),
        explanation: `At constant pressure V₂ = V₁ × T₂/T₁ with BOTH temperatures in kelvin: ${t1} + 273.15 = ${fix(cToK(t1), 2)} K and ${t2} + 273.15 = ${fix(cToK(t2), 2)} K. Any setup that uses a Celsius number, flips the ratio, or adds a temperature to a volume cannot be right.`,
      };
    }
    if (kind === 'student-claim') {
      const t1 = h.pick([10, 15, 20, 25]);
      const t2 = t1 * 2;
      const r = cToK(t2) / cToK(t1);
      return {
        variant: kind,
        stem: `A student says: "I warmed a balloon from ${t1} °C to ${t2} °C at constant pressure, so its volume doubled." What is the best response?`,
        ...h.choices(`The volume rose by only about ${Math.round((r - 1) * 100)}%, because the ratio must use kelvin: ${fix(cToK(t2), 2)} K ÷ ${fix(cToK(t1), 2)} K.`, [
          { value: 'Correct: the temperature doubled, so the volume doubled.', error: 'celsius-ratio', why: 'a Celsius temperature doubling is not a doubling of the temperature the gas responds to' },
          { value: `The volume fell, because ${t2} °C is a higher temperature and gases contract when heated.`, error: 'gases-contract-on-heating', why: 'gases at constant pressure expand when heated' },
          { value: 'The volume cannot be predicted without knowing the gas.', error: 'depends-on-gas', why: 'for an ideal gas the ratio of volumes depends only on the ratio of Kelvin temperatures, not on the gas' },
        ]),
        explanation: `V₂/V₁ = T₂/T₁ in kelvin. ${t1} °C = ${fix(cToK(t1), 2)} K and ${t2} °C = ${fix(cToK(t2), 2)} K, so V₂/V₁ = ${sig(r, 4)}. The student doubled the Celsius number; the gas responds to the Kelvin number.`,
      };
    }
    const t1 = h.int(15, 30);
    const t2 = h.int(70, 100);
    const wrong = t2 / t1;
    const right = cToK(t2) / cToK(t1);
    return {
      variant: kind,
      stem: `A gas is warmed at constant pressure from ${t1} °C to ${t2} °C. A student uses Celsius temperatures in Charles's law and predicts V₂/V₁ = ${sig(wrong)}. How many times too large is the student's predicted ratio?`,
      ...h.choices(sig(wrong / right, 3), [
        { value: sig(right / wrong, 3), error: 'ratio-inverted', why: 'inverted the comparison. The student\'s ratio is the bigger one, so student ÷ correct is above 1' },
        { value: sig(wrong, 3), error: 'reported-the-student-ratio', why: 'gave the student\'s predicted ratio itself, not how many times too large it is' },
        { value: sig(right, 3), error: 'reported-the-correct-ratio', why: 'gave the correct ratio itself, not the comparison between the two' },
        { value: sig(wrong - right, 3), error: 'subtracted-instead-of-divided', why: 'subtracted the two ratios; "how many times" asks for a quotient' },
      ]),
      explanation: `Student: ${t2} ÷ ${t1} = ${sig(wrong, 4)}.\nCorrect (kelvin): ${fix(cToK(t2), 2)} ÷ ${fix(cToK(t1), 2)} = ${sig(right, 4)}.\nThe student's ratio is ${sig(wrong, 4)} ÷ ${sig(right, 4)} = ${sig(wrong / right, 3)} times too large.`,
    };
  },
});
