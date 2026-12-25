// Chapter 9, section 9-2 "Gas Pressure". Built 2026-11-30 for the ACS final (course chapters 1-10).
//
// SOURCE ORDER (theknowledgebase/CLAUDE.md): the textbook first. Walked from AcademiQ ch09-gases.md §9-2:
//   P = F/A (and why a gas pushes at all)           -> chem1-09-pressure-force-area, chem1-09-pressure-concepts
//   barometer: a liquid column held up by the air   -> chem1-09-closed-manometer-barometer, chem1-09-pressure-concepts
//   open-end manometer, add vs subtract by side     -> chem1-09-manometer-open, chem1-09-manometer-find-h
//   closed-end manometer, P = hρg                   -> chem1-09-closed-manometer-barometer
//   atm / torr / kPa / bar / psi (used all through) -> chem1-09-pressure-unit-convert
// The syllabus lecture objective adds "convert commonly used units". The ACS guide has no manometer item,
// so nothing here is ACS-band: 9-2 is course level by design.
//
// None of the book's numbers are reused. The direction rule is the thing the book flags: decide add vs
// subtract by which arm is higher. Higher on the GAS side means the gas pushes less, so P_gas < P_atm.

import { registerChemTemplate } from '../generator.js';
import { sig, fix, ATM_IN, factorWords, shuffled } from './_gases.js';

const CH = 'chem1-08-states-of-matter';
const toAtm = (x, u) => x / ATM_IN[u];
const unitText = (u) => (u === 'mmHg' ? 'mm Hg' : u);
const withUnit = (x, u) => `${sig(x)} ${unitText(u)}`;
/** A value with exactly three significant figures, so what the stem prints is what the answer is built from. */
const three = (x) => Number(Number(x).toPrecision(3));

// ---------------------------------------------------------------------------
// Unit conversion
// ---------------------------------------------------------------------------
const PRESSURE_RANGES = { atm: [0.45, 3.4], torr: [320, 980], mmHg: [520, 790], kPa: [48, 320], bar: [0.6, 4.2], psi: [12, 62] };
const CONVERT_PAIRS = [
  ['atm', 'torr'], ['torr', 'atm'], ['atm', 'kPa'], ['kPa', 'atm'], ['mmHg', 'kPa'], ['kPa', 'mmHg'],
  ['torr', 'kPa'], ['kPa', 'torr'], ['bar', 'atm'], ['atm', 'bar'], ['psi', 'atm'], ['atm', 'psi'], ['psi', 'kPa'], ['bar', 'torr'],
];
const SOURCE_SENTENCE = {
  atm: (x) => `A gas cylinder's regulator is set to ${x}.`,
  torr: (x) => `A vacuum pump brings a chamber down to ${x}.`,
  mmHg: (x) => `Today's barometric pressure in the lab is ${x}.`,
  kPa: (x) => `A weather station reports an air pressure of ${x}.`,
  bar: (x) => `The gauge on a scuba tank reads ${x}.`,
  psi: (x) => `A bicycle tire is pumped up to ${x}.`,
};

registerChemTemplate({
  id: 'chem1-09-pressure-unit-convert',
  chapterId: CH,
  section: '9-2',
  band: 2,
  name: 'Converting between pressure units',
  concepts: ['pressure-units-manometer'],
  generate: (rng, h) => {
    const [from, to] = h.pick(CONVERT_PAIRS);
    const [lo, hi] = PRESSURE_RANGES[from];
    const x = three(lo + h.rng() * (hi - lo));
    const p1 = ATM_IN[from];
    const p2 = ATM_IN[to];
    const answer = (x / p1) * p2;
    const needsPsi = from === 'psi' || to === 'psi';
    const ask = h.pick([`What is this pressure in ${unitText(to)}?`, `Express this pressure in ${unitText(to)}.`, `Convert this pressure to ${unitText(to)}.`]);
    const stem = `${SOURCE_SENTENCE[from](`${sig(x)} ${unitText(from)}`)} ${ask}${needsPsi ? ' (1 atm = 14.7 psi)' : ''}`;
    const others = ['kPa', 'bar', 'psi'].filter((u) => u !== from && u !== to);
    const wrongFactor = (u) => ({ num: (x / p1) * ATM_IN[u], error: 'wrong-units-factor', why: `used the 1 atm = ${ATM_IN[u]} ${u} factor, which belongs to a different unit than the one asked for` });
    const raw = [
      { num: (x / p2) * p1, error: 'inverted-conversion-factor', why: 'used the conversion factor upside down, so the number moved the wrong way (a unit that is larger should give a smaller number)' },
      from !== 'atm' && to !== 'atm' && { num: x / p1, error: 'stopped-at-atm', why: `converted to atmospheres but never converted on to ${unitText(to)}` },
      from !== 'atm' && { num: x * p2, error: 'skipped-first-conversion', why: `applied only the ${unitText(to)} factor and forgot to divide out the ${unitText(from)}` },
      ...others.map(wrongFactor),
    ].filter(Boolean);
    // An option within 2% of the right answer would be argued as a rounding variant, not a named error.
    const cands = raw.filter((c) => Math.abs(c.num - answer) / answer > 0.02).map((c) => ({ value: withUnit(c.num, to), error: c.error, why: c.why }));
    const first = from === 'atm' ? null : `${sig(x)} ${unitText(from)} ÷ ${p1} ${unitText(from)}/atm = ${sig(x / p1, 4)} atm`;
    const second = to === 'atm' ? null : `${from === 'atm' ? sig(x) : sig(x / p1, 4)} atm × ${p2} ${unitText(to)}/atm = ${sig(answer)} ${unitText(to)}`;
    return {
      variant: `${from}->${to}`,
      stem,
      ...h.choices(withUnit(answer, to), cands),
      explanation: `Go through atmospheres, the unit all the others are defined from: 1 atm = 760 torr = 760 mm Hg = 101.325 kPa = 1.01325 bar = 14.7 psi.\n${[first, second].filter(Boolean).join('\n')}.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Open-end manometer: gas pressure from the height difference
// ---------------------------------------------------------------------------
const ARM_SENTENCES = {
  gasHigher: (hh, hu) => `The mercury in the arm connected to the gas is ${hh} ${hu} higher than the mercury in the arm open to the air.`,
  openHigher: (hh, hu) => `The mercury in the arm open to the air is ${hh} ${hu} higher than the mercury in the arm connected to the gas.`,
};
const OPEN_SETUPS = [
  { patmUnit: 'torr', patmRange: [728, 772], dp: 0, ansUnit: 'torr' },
  { patmUnit: 'atm', patmRange: [0.955, 1.025], dp: 3, ansUnit: 'atm' },
  { patmUnit: 'torr', patmRange: [728, 772], dp: 0, ansUnit: 'atm' },
  { patmUnit: 'kPa', patmRange: [95.0, 102.5], dp: 1, ansUnit: 'kPa' },
];

registerChemTemplate({
  id: 'chem1-09-manometer-open',
  chapterId: CH,
  section: '9-2',
  band: 2,
  name: 'Open-end manometer: gas pressure from the height difference',
  concepts: ['pressure-units-manometer'],
  generate: (rng, h) => {
    const setup = h.pick(OPEN_SETUPS);
    const patm = Number((setup.patmRange[0] + h.rng() * (setup.patmRange[1] - setup.patmRange[0])).toFixed(setup.dp));
    const inCm = h.rng() < 0.35;
    const hMm = inCm ? h.int(3, 14) * 10 : h.int(18, 150);
    const shown = inCm ? hMm / 10 : hMm;
    const hu = inCm ? 'cm' : 'mm';
    const gasHigher = h.rng() < 0.5;
    const unitIn = setup.ansUnit;
    const hAns = (hMm / 760) * ATM_IN[unitIn];                      // mm Hg -> answer unit
    const patmAns = toAtm(patm, setup.patmUnit) * ATM_IN[unitIn];
    const combine = (a, b, minus) => (minus ? a - b : a + b);
    const answer = combine(patmAns, hAns, gasHigher);
    const slip = inCm ? hAns * 10 : hAns / 10;                      // cm read as mm, or mm read as cm
    const stem = `An open-end manometer containing mercury is connected to a flask of gas. The atmospheric pressure is ${patm.toFixed(setup.dp)} ${setup.patmUnit}. ${(gasHigher ? ARM_SENTENCES.gasHigher : ARM_SENTENCES.openHigher)(shown, hu)} What is the pressure of the gas, in ${unitIn}?`;
    const a = (v) => withUnit(v, unitIn);
    const cands = [
      { value: a(combine(patmAns, hAns, !gasHigher)), error: gasHigher ? 'added-instead-of-subtracted' : 'subtracted-instead-of-added', why: gasHigher ? 'added h to atmospheric pressure. Mercury sitting higher on the gas side means the gas pushes LESS than the air does, so h is subtracted' : 'subtracted h from atmospheric pressure. Mercury sitting higher on the open side means the gas pushes MORE than the air does, so h is added' },
      { value: a(combine(patmAns, slip, gasHigher)), error: inCm ? 'cm-read-as-mm' : 'mm-read-as-cm', why: inCm ? 'used the centimetre reading as if it were millimetres of mercury; 1 cm Hg is 10 mm Hg' : 'treated the millimetre reading as centimetres and divided by ten; the reading is already in mm Hg' },
      { value: a(hAns), error: 'reported-h-as-the-pressure', why: 'reported the height difference itself. An open-end manometer measures the gas pressure relative to the atmosphere, so h is combined with the atmospheric pressure' },
      { value: a(patmAns), error: 'ignored-h', why: 'gave the atmospheric pressure and never applied the height difference' },
      unitIn === 'atm' && { value: a(combine(patmAns, hMm / 1000, gasHigher)), error: 'used-1000-mm-per-atm', why: 'converted millimetres of mercury to atmospheres with 1 atm = 1000 mm Hg. It is 760 mm Hg' },
      unitIn === 'kPa' && { value: a(combine(patmAns, hMm / 10, gasHigher)), error: 'mm-hg-read-as-mm-of-kpa', why: 'subtracted/added the mm Hg number as if it were already kilopascals. Convert it first (760 mm Hg = 101.325 kPa)' },
    ].filter(Boolean);
    const num4 = (v) => (unitIn === 'torr' ? String(Math.round(v)) : sig(v, 4));
    const lines = [
      gasHigher ? 'Mercury is higher on the gas side, so the gas pushes down LESS than the atmosphere: P_gas < P_atm and P_gas = P_atm − h.' : 'Mercury is higher on the open side, so the gas pushes down MORE than the atmosphere: P_gas > P_atm and P_gas = P_atm + h.',
      inCm ? `h = ${shown} cm Hg = ${hMm} mm Hg = ${hMm} torr.` : `h = ${hMm} mm Hg = ${hMm} torr.`,
      setup.patmUnit === unitIn && unitIn === 'torr' ? null : `Put both pressures in ${unitIn} first: P_atm = ${num4(patmAns)} ${unitIn}, h = ${num4(hAns)} ${unitIn}.`,
      `P_gas = ${num4(patmAns)} ${gasHigher ? '−' : '+'} ${num4(hAns)} = ${sig(answer)} ${unitIn}.`,
    ].filter(Boolean);
    return {
      variant: `${setup.patmUnit}->${unitIn}-${gasHigher ? 'gas-higher' : 'open-higher'}-${hu}`,
      stem,
      ...h.choices(a(answer), cands),
      explanation: `Decide add or subtract by which arm is higher. ${lines.join('\n')}`,
    };
  },
});

// ---------------------------------------------------------------------------
// Open-end manometer, inverse: find h and say which arm is higher
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-manometer-find-h',
  chapterId: CH,
  section: '9-2',
  band: 3,
  name: 'Open-end manometer: height difference and which arm is higher',
  concepts: ['pressure-units-manometer'],
  generate: (rng, h) => {
    const patmTorr = h.int(728, 772);
    const deltaTorr = h.int(18, 150);
    const gasPushesHarder = h.rng() < 0.5;
    const pgasTorr = gasPushesHarder ? patmTorr + deltaTorr : patmTorr - deltaTorr;
    const unit = h.pick(['atm', 'kPa', 'torr']);
    // The stem prints a rounded value, so every later step starts from what the student can actually read.
    const pgasShown = unit === 'torr' ? pgasTorr : unit === 'atm' ? Number((pgasTorr / 760).toFixed(3)) : Number(((pgasTorr / 760) * 101.325).toFixed(1));
    const pgasExact = unit === 'torr' ? pgasShown : unit === 'atm' ? pgasShown * 760 : (pgasShown / 101.325) * 760;
    const diff = Math.abs(pgasExact - patmTorr);
    const hMm = Math.round(diff);
    const higherArm = pgasExact > patmTorr ? 'open' : 'gas';
    const otherArm = higherArm === 'open' ? 'gas' : 'open';
    const label = (mag, arm) => `${mag} mm Hg; the mercury is higher in the ${arm === 'open' ? 'arm open to the air' : 'arm connected to the gas'}`;
    const shownText = unit === 'atm' ? pgasShown.toFixed(3) : unit === 'kPa' ? pgasShown.toFixed(1) : String(pgasShown);
    const wrongConv = unit === 'atm'
      ? { mag: Math.round(Math.abs(pgasShown * 1000 - patmTorr)), error: 'used-1000-mm-per-atm', why: 'converted atmospheres to mm Hg with 1 atm = 1000 mm Hg. It is 760 mm Hg' }
      : unit === 'kPa'
        ? { mag: Math.round(Math.abs(pgasShown * 7.5 - patmTorr)), error: 'rounded-conversion-factor', why: 'converted kPa to torr with a rough 7.5 torr/kPa, and the small error is a large share of a small difference. Use 760 torr = 101.325 kPa' }
        : { mag: Math.round((diff * 101.325) / 760), error: 'converted-to-kpa-by-mistake', why: 'converted the difference from torr to kilopascals. The answer is asked in mm Hg, and 1 torr is already 1 mm Hg' };
    const cands = [
      { value: label(hMm, otherArm), error: 'higher-arm-reversed', why: pgasExact > patmTorr ? 'put the higher mercury on the gas side. A gas pushing harder than the air depresses its own arm, so the mercury is higher on the OPEN side' : 'put the higher mercury on the open side. A gas pushing less than the air lets the air push mercury up the gas arm, so the mercury is higher on the GAS side' },
      { value: label(hMm * 10, higherArm), error: 'cm-mm-slip', why: 'was off by a factor of ten between centimetres and millimetres of mercury' },
      wrongConv.mag !== hMm && wrongConv.mag > 0 && { value: label(wrongConv.mag, higherArm), error: wrongConv.error, why: wrongConv.why },
      { value: label(Math.max(1, Math.round(hMm / 10)), otherArm), error: 'two-errors', why: 'reversed the arms and also slipped a factor of ten' },
      { value: label(Math.round(pgasExact), higherArm), error: 'reported-gas-pressure-as-h', why: 'reported the gas pressure in torr as if it were the height difference' },
    ].filter(Boolean);
    return {
      variant: `${unit}-${higherArm}`,
      stem: `An open-end mercury manometer is connected to a gas sample. The atmospheric pressure is ${patmTorr} torr and the gas pressure is ${shownText} ${unit}. What is the difference in mercury levels, and which arm of the manometer has the higher mercury level?`,
      ...h.choices(label(hMm, higherArm), cands),
      explanation: `Put both pressures in torr (1 torr = 1 mm Hg).\nGas pressure: ${unit === 'torr' ? `${pgasShown} torr` : unit === 'atm' ? `${shownText} atm × 760 torr/atm = ${fix(pgasExact, 1)} torr` : `${shownText} kPa × 760 torr / 101.325 kPa = ${fix(pgasExact, 1)} torr`}.\nDifference: |${fix(pgasExact, unit === 'torr' ? 0 : 1)} − ${patmTorr}| = ${hMm} torr = ${hMm} mm Hg.\n${pgasExact > patmTorr ? 'The gas pressure is HIGHER than atmospheric, so the gas pushes its own arm down and the mercury is higher in the arm open to the air.' : 'The gas pressure is LOWER than atmospheric, so the air pushes mercury up the gas arm and the mercury is higher in the arm connected to the gas.'}`,
    };
  },
});

// ---------------------------------------------------------------------------
// Closed-end manometer and barometers
// ---------------------------------------------------------------------------
const BAROMETER_LIQUIDS = [
  { name: 'water', rho: 1.00 },
  { name: 'ethanol', rho: 0.789 },
  { name: 'glycerol', rho: 1.26 },
  { name: 'seawater', rho: 1.025 },
  { name: 'olive oil', rho: 0.92 },
];

registerChemTemplate({
  id: 'chem1-09-closed-manometer-barometer',
  chapterId: CH,
  section: '9-2',
  band: 2,
  name: 'Closed-end manometers and barometer liquid columns',
  concepts: ['pressure-units-manometer'],
  generate: (rng, h) => {
    const kind = h.pick(['closed-manometer', 'closed-manometer', 'barometer-column', 'mercury-height', 'liquid-column-to-mercury']);
    if (kind === 'closed-manometer') {
      const unit = h.pick(['torr', 'atm', 'kPa']);
      const hMm = h.int(120, 700);
      const patm = h.int(728, 772);
      const conv = (mmHg) => (mmHg / 760) * ATM_IN[unit];
      const answer = conv(hMm);
      return {
        variant: `closed-${unit}`,
        stem: `The sealed arm of a closed-end mercury manometer is a vacuum. The mercury in that arm stands ${hMm} mm higher than the mercury in the arm connected to the gas, and the barometric pressure in the room is ${patm} torr. What is the pressure of the gas in ${unit}?`,
        ...h.choices(withUnit(answer, unit), [
          { value: withUnit(conv(patm - hMm), unit), error: 'subtracted-from-atmospheric-pressure', why: 'subtracted h from the barometric pressure. A closed-end manometer has a vacuum on the sealed side, so the height of the column IS the gas pressure and the room pressure does not enter' },
          { value: withUnit(conv(patm + hMm), unit), error: 'added-atmospheric-pressure', why: 'added the barometric pressure, which is the open-end rule. The sealed arm is a vacuum, so nothing is added' },
          { value: withUnit(conv(hMm / 10), unit), error: 'cm-mm-slip', why: 'slipped a factor of ten between millimetres and centimetres of mercury' },
          { value: withUnit(conv(hMm * 10), unit), error: 'mm-cm-slip', why: 'slipped a factor of ten the other way' },
        ]),
        explanation: `With a vacuum above the mercury in the sealed arm, the column's height is the pressure of the gas: P = h. No atmospheric term appears (that is the open-end rule), so the ${patm} torr is a distraction.\nh = ${hMm} mm Hg = ${hMm} torr.${unit === 'torr' ? '' : `\n${hMm} torr ÷ 760 torr/atm = ${sig(hMm / 760, 4)} atm${unit === 'kPa' ? `; × 101.325 kPa/atm = ${sig(answer)} kPa.` : '.'}`}`,
      };
    }
    if (kind === 'barometer-column') {
      const liq = h.pick(BAROMETER_LIQUIDS);
      const p = h.int(720, 780);
      const hLiq = (p * 13.6) / liq.rho / 1000;
      return {
        variant: `column-${liq.name}`,
        stem: `A simple barometer is built the same way as a mercury barometer but filled with ${liq.name} (density ${liq.rho} g/mL) instead of mercury (density 13.6 g/mL). On a day when a mercury barometer reads ${p} mm Hg, how tall is the column of ${liq.name}?`,
        ...h.choices(`${sig(hLiq)} m`, [
          { value: `${sig((p * liq.rho) / 13.6 / 1000, 3)} m`, error: 'density-ratio-inverted', why: 'inverted the density ratio. A less dense liquid needs a TALLER column to balance the same pressure, never a shorter one' },
          { value: `${sig(hLiq * 1000)} m`, error: 'mm-m-slip', why: 'left the answer in millimetres but labelled it metres' },
          { value: `${sig(p / 1000, 3)} m`, error: 'same-height-as-mercury', why: 'kept the height of the mercury column. The liquid is a different density, so the height must change' },
          { value: `${sig(hLiq / 10)} m`, error: 'decimal-slip', why: 'slipped a factor of ten converting units' },
        ]),
        explanation: `The air presses the same on either barometer, so the liquid column must supply the same pressure: pressure = hρg, and g is the same, so h × ρ is the same for both.\nh(${liq.name}) = h(Hg) × ρ(Hg) / ρ(${liq.name}) = ${p} mm × 13.6 / ${liq.rho} = ${sig(hLiq * 1000, 4)} mm = ${sig(hLiq)} m.\nA liquid ${sig(13.6 / liq.rho, 3)} times less dense stands ${sig(13.6 / liq.rho, 3)} times taller; that is why barometers use mercury.`,
      };
    }
    if (kind === 'mercury-height') {
      const place = h.pick([{ n: 'a mountain town', lo: 0.70, hi: 0.86 }, { n: 'the shore of the Dead Sea', lo: 1.02, hi: 1.06 }, { n: 'a lab at sea level during a storm', lo: 0.96, hi: 0.99 }, { n: 'a high plateau', lo: 0.60, hi: 0.78 }]);
      const patm = Number((place.lo + h.rng() * (place.hi - place.lo)).toFixed(3));
      const hHg = patm * 760;
      return {
        variant: 'mercury-height',
        stem: `The air pressure in ${place.n} is ${patm.toFixed(3)} atm. How high would the mercury column stand in a mercury barometer there?`,
        ...h.choices(`${sig(hHg)} mm`, [
          { value: `${sig(760 / patm)} mm`, error: 'inverted-ratio', why: 'divided 760 by the pressure; a lower pressure must give a SHORTER column' },
          { value: `${sig(hHg + 760)} mm`, error: 'added-standard-column', why: 'added the standard 760 mm to the column' },
          { value: `${sig(hHg / 10)} mm`, error: 'cm-mm-slip', why: 'slipped a factor of ten between centimetres and millimetres' },
          { value: `${sig(hHg / 100)} mm`, error: 'm-mm-slip', why: 'slipped a factor of 100 converting units' },
        ]),
        explanation: `1 atm supports 760 mm of mercury, and the column height is proportional to the pressure.\nh = ${patm.toFixed(3)} atm × 760 mm Hg/atm = ${sig(hHg)} mm Hg.`,
      };
    }
    const liq = h.pick(BAROMETER_LIQUIDS);
    const target = h.int(700, 790);
    const hLiq = Number(((target * 13.6) / liq.rho / 1000).toFixed(1));
    const pHg = (hLiq * 1000 * liq.rho) / 13.6;
    return {
      variant: `liquid-to-hg-${liq.name}`,
      stem: `A barometer filled with ${liq.name} (density ${liq.rho} g/mL) has a column ${hLiq.toFixed(1)} m tall. What is the air pressure in mm Hg? (The density of mercury is 13.6 g/mL.)`,
      ...h.choices(`${sig(pHg)} mm Hg`, [
        { value: `${sig((hLiq * 1000 * 13.6) / liq.rho)} mm Hg`, error: 'density-ratio-inverted', why: 'inverted the density ratio, which finds how tall the column would be if the roles were reversed' },
        { value: `${sig(hLiq * 1000)} mm Hg`, error: 'height-read-as-pressure', why: `treated the ${liq.name} column's height in mm as mm of mercury without correcting for density` },
        { value: `${sig(pHg / 1000)} mm Hg`, error: 'mm-slip', why: 'slipped a factor of 1000 converting units' },
        { value: `${sig(pHg * 10)} mm Hg`, error: 'decimal-slip', why: 'slipped a factor of ten' },
      ]),
      explanation: `Compare the same pressure on two liquids: h × ρ is the same. Equivalent mercury height = h(${liq.name}) × ρ(${liq.name}) / ρ(Hg) = ${Math.round(hLiq * 1000)} mm × ${liq.rho} / 13.6 = ${sig(pHg)} mm Hg.`,
    };
  },
});

// ---------------------------------------------------------------------------
// P = F/A
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-pressure-force-area',
  chapterId: CH,
  section: '9-2',
  band: 2,
  name: 'Pressure from force and area (P = F/A)',
  concepts: ['pressure-units-manometer'],
  generate: (rng, h) => {
    const g = 9.81;
    const kind = h.pick(['person-foot', 'heel', 'piston-radius', 'atmosphere-window', 'area-from-force']);
    if (kind === 'person-foot' || kind === 'heel') {
      const m = kind === 'heel' ? h.int(45, 75) : h.int(50, 95);
      const A = kind === 'heel' ? h.int(8, 40) / 10 : h.int(120, 260);
      const F = m * g;
      const P = F / (A * 1e-4);
      const what = kind === 'heel' ? `A ${m}-kg dancer balances on one narrow heel that touches the floor over ${A.toFixed(1)} cm²` : `A ${m}-kg hiker stands on one boot whose sole has a contact area of ${A} cm²`;
      return {
        variant: kind,
        stem: `${what}. What pressure does it exert on the ground, in kilopascals? (Use g = 9.81 m/s².)`,
        ...h.choices(`${sig(P / 1000)} kPa`, [
          { value: `${sig(m / (A * 1e-4) / 1000)} kPa`, error: 'used-mass-as-force', why: 'used the mass in kilograms as the force. Force is mass × g, in newtons' },
          { value: `${sig(F / (A * 1e-2) / 1000)} kPa`, error: 'cm2-to-m2-not-squared', why: 'converted cm² to m² using 100 cm = 1 m once, without squaring it. 1 m² is 10⁴ cm²' },
          { value: `${sig(F / A / 10)} kPa`, error: 'n-per-cm2-read-as-kpa', why: 'divided newtons by cm² and called the result kPa. A pressure in N/cm² is 10 times smaller than the same pressure in kPa' },
          { value: `${sig(P)} kPa`, error: 'pa-labelled-kpa', why: 'left the answer in pascals but labelled it kilopascals' },
        ]),
        explanation: `P = F/A. Force: F = mg = ${m} kg × 9.81 m/s² = ${sig(F, 4)} N.\nArea in m²: ${A} cm² × (1 m / 100 cm)² = ${A} × 10⁻⁴ m² = ${sig(A * 1e-4, 3)} m².\nP = ${sig(F, 4)} N ÷ ${sig(A * 1e-4, 3)} m² = ${sig(P)} Pa = ${sig(P / 1000)} kPa.`,
      };
    }
    if (kind === 'piston-radius') {
      const F = h.int(120, 900);
      const r = h.int(10, 60) / 10;       // cm
      const A = Math.PI * (r * 1e-2) ** 2;
      const P = F / A;
      return {
        variant: 'piston-radius',
        stem: `A force of ${F} N is applied to a piston with a circular face of radius ${r.toFixed(1)} cm. What pressure does it produce in the fluid, in kilopascals?`,
        ...h.choices(`${sig(P / 1000)} kPa`, [
          { value: `${sig(F / (Math.PI * (r * 1e-2)) / 1000)} kPa`, error: 'radius-not-squared', why: 'used πr instead of πr² for the area of the circle' },
          { value: `${sig(F / (Math.PI * (2 * r * 1e-2) ** 2) / 1000)} kPa`, error: 'diameter-for-radius', why: 'used the diameter in place of the radius in πr²' },
          { value: `${sig(F / (Math.PI * r ** 2))} kPa`, error: 'n-per-cm2-read-as-kpa', why: 'divided newtons by cm² and called the result kPa. N/cm² is 10 times smaller than kPa' },
          { value: `${sig(F / (Math.PI * (r * 1e-1) ** 2) / 1000)} kPa`, error: 'cm-to-m-slip', why: 'converted the radius with 1 cm = 0.1 m instead of 0.01 m' },
        ]),
        explanation: `P = F/A with a circular face: A = πr². Convert the radius first: ${r.toFixed(1)} cm = ${(r * 1e-2).toFixed(3)} m.\nA = π(${(r * 1e-2).toFixed(3)} m)² = ${sig(A, 3)} m².\nP = ${F} N ÷ ${sig(A, 3)} m² = ${sig(P)} Pa = ${sig(P / 1000)} kPa.`,
      };
    }
    if (kind === 'atmosphere-window') {
      const w = h.int(40, 120);
      const l = h.int(60, 200);
      const A = w * l * 1e-4;
      const F = 101325 * A;
      return {
        variant: 'atmosphere-force',
        stem: `Air at 1.00 atm (101,325 Pa) presses on the outside of a window that measures ${w} cm by ${l} cm. What is the total force of the air on the glass? Assume the pressure on the inside is zero, as in a vacuum chamber.`,
        ...h.choices(`${sig(F)} N`, [
          { value: `${sig(101325 * w * l * 1e-2)} N`, error: 'cm2-to-m2-not-squared', why: 'converted cm² to m² using 100 cm = 1 m once, without squaring it. 1 m² is 10⁴ cm²' },
          { value: `${sig(F / 1000)} N`, error: 'kn-slip', why: 'slipped a factor of 1000, as if the answer were in kilonewtons' },
          { value: `${sig(101325 * (w + l) * 2 * 1e-2 * 1e-2 * 100)} N`, error: 'perimeter-for-area', why: 'used the perimeter of the window instead of its area' },
          { value: `${sig(101325 * w * l)} N`, error: 'cm2-not-converted', why: 'used the area in cm² with a pressure in pascals (N/m²). The area must be in m²' },
        ]),
        explanation: `P = F/A, so F = P × A.\nArea: ${w} cm × ${l} cm = ${w * l} cm² = ${w * l} × 10⁻⁴ m² = ${sig(A, 3)} m².\nF = 101,325 N/m² × ${sig(A, 3)} m² = ${sig(F)} N (about ${sig(F / 9.81, 2)} kg of weight, so thick glass is needed).`,
      };
    }
    const F = h.int(200, 1500);
    const P = h.int(150, 900);
    const A = F / (P * 1000);
    return {
      variant: 'area-from-force',
      stem: `A hydraulic press must exert a force of ${F} N while keeping the pressure on its seal at ${P} kPa. What contact area is needed, in cm²?`,
      ...h.choices(`${sig(A * 1e4)} cm²`, [
        { value: `${sig(A * 1e4 * 1000)} cm²`, error: 'kpa-pa-slip', why: 'used kilopascals as if they were pascals, which makes the area 1000 times too large' },
        { value: `${sig(A * 100)} cm²`, error: 'm2-to-cm2-not-squared', why: 'converted m² to cm² using 100 once instead of 10⁴' },
        { value: `${sig(A)} cm²`, error: 'm2-labelled-cm2', why: 'left the area in m² but labelled it cm²' },
        { value: `${sig(A * 1e4 / 1000)} cm²`, error: 'pa-kpa-slip', why: 'divided by a factor of 1000 too many' },
      ]),
      explanation: `P = F/A, so A = F/P. Convert the pressure to pascals: ${P} kPa = ${P * 1000} Pa.\nA = ${F} N ÷ ${P * 1000} Pa = ${sig(A, 3)} m².\nIn cm²: ${sig(A, 3)} m² × 10⁴ cm²/m² = ${sig(A * 1e4)} cm².`,
    };
  },
});

// ---------------------------------------------------------------------------
// Pressure concepts, no arithmetic
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-pressure-concepts',
  mental: true,
  chapterId: CH,
  section: '9-2',
  band: 1,
  name: 'Gas pressure, barometers and manometers: reasoning',
  concepts: ['pressure-units-manometer'],
  generate: (rng, h) => {
    const kind = h.pick(['why-pressure', 'force-area-factor', 'force-area-factor', 'manometer-direction', 'barometer-change', 'which-manometer', 'why-mercury', 'weather-effect', 'unit-equalities']);
    if (kind === 'weather-effect') {
      const setups = [
        { gear: 'an open-end manometer whose mercury is higher on the gas side', change: 'rises', result: 'The height difference between the arms increases.', wrong: ['The height difference between the arms decreases.', 'The height difference between the arms does not change.'], why: 'the gas pressure is below atmospheric and stays fixed, so a bigger atmospheric pressure widens the gap' },
        { gear: 'an open-end manometer whose mercury is higher on the open side', change: 'rises', result: 'The height difference between the arms decreases.', wrong: ['The height difference between the arms increases.', 'The height difference between the arms does not change.'], why: 'the gas pressure is above atmospheric and stays fixed, so a bigger atmospheric pressure narrows the gap' },
        { gear: 'an open-end manometer whose mercury is higher on the open side', change: 'falls', result: 'The height difference between the arms increases.', wrong: ['The height difference between the arms decreases.', 'The height difference between the arms does not change.'], why: 'the gas pressure is above atmospheric and stays fixed, so a smaller atmospheric pressure widens the gap' },
        { gear: 'a closed-end manometer', change: 'rises', result: 'The reading does not change.', wrong: ['The reading increases.', 'The reading decreases.'], why: 'there is a vacuum above the sealed mercury, so the air pressure never enters the reading' },
        { gear: 'a closed-end manometer', change: 'falls', result: 'The reading does not change.', wrong: ['The reading increases.', 'The reading decreases.'], why: 'there is a vacuum above the sealed mercury, so the air pressure never enters the reading' },
      ];
      const s = h.pick(setups);
      return {
        variant: kind,
        stem: `A sealed flask of gas holds a fixed amount at a fixed temperature, and its pressure is read on ${s.gear}. A weather change makes the atmospheric pressure ${s.change}. What happens to the manometer reading?`,
        ...h.choices(s.result, [
          ...s.wrong.map((w) => ({ value: w, error: 'weather-effect-misjudged', why: s.why })),
          { value: 'The gas pressure changes to match the new atmospheric pressure.', error: 'gas-follows-atmosphere', why: 'a sealed gas keeps its own pressure; only the air side of the manometer changed' },
        ]),
        explanation: `The gas is sealed, so its pressure does not change. In an open-end manometer the reading is the difference between the gas pressure and the air pressure, so it moves when the air pressure moves. In a closed-end manometer the reading is the gas pressure itself and ignores the air. Here: ${s.why}.`,
      };
    }
    if (kind === 'unit-equalities') {
      const TRUE_EQ = ['760 torr', '760 mm Hg', '101.325 kPa', '1.01325 bar', '14.7 psi'];
      const FALSE_EQ = ['76 torr', '1013 kPa', '10.1 bar', '147 psi', '7.60 mm Hg', '10 kPa', '1.00 psi'];
      const askNot = h.rng() < 0.5;
      const trues = TRUE_EQ;
      if (askNot) {
        const bad = h.pick(FALSE_EQ);
        const [t1, t2, t3] = shuffled(h, trues);
        return {
          variant: `${kind}-not`,
          stem: 'Which of these is NOT equal to a pressure of 1 atm?',
          ...h.choices(bad, [t1, t2, t3].map((t) => ({ value: t, error: 'recalled-wrongly', why: `${t} IS equal to 1 atm; it is not the exception` }))),
          explanation: `1 atm = 760 torr = 760 mm Hg = 101.325 kPa = 1.01325 bar = 14.7 psi. ${bad} is not on that list: it is off by a power of ten or belongs to a different unit.`,
        };
      }
      const good = h.pick(trues);
      const [f1, f2, f3] = shuffled(h, FALSE_EQ);
      return {
        variant: `${kind}-is`,
        stem: 'Which of these is equal to a pressure of 1 atm?',
        ...h.choices(good, [f1, f2, f3].map((f) => ({ value: f, error: 'unit-equality-misremembered', why: `${f} is not 1 atm; it is off by a power of ten or belongs to a different unit` }))),
        explanation: `1 atm = 760 torr = 760 mm Hg = 101.325 kPa = 1.01325 bar = 14.7 psi. ${good} is one of those equalities.`,
      };
    }
    if (kind === 'why-pressure') {
      const gas = h.pick(['helium', 'nitrogen', 'argon', 'oxygen', 'carbon dioxide']);
      return {
        variant: kind,
        stem: `Which statement best explains why ${gas} sealed in a rigid tank exerts pressure on the walls?`,
        ...h.choices('Gas particles collide with the walls, and the force of all those collisions divided by the wall area is the pressure.', [
          { value: 'The gas particles are heavy and rest on the walls the way a pile of sand rests on a floor.', error: 'weight-of-gas', why: 'gas particles are in constant motion, not resting. Pressure comes from collisions, not from the weight of a pile' },
          { value: 'Gas particles repel each other, and that pushes them outward against the walls.', error: 'repulsion', why: 'an ideal gas has no forces between particles at all; the force on the wall comes from the particles hitting it' },
          { value: 'The walls attract the gas particles, so the particles pull on the walls.', error: 'wall-attraction', why: 'pressure does not come from attraction. The particles bounce off the walls, and the bounces push' },
          { value: 'Gas particles stick to the walls and then push away from them.', error: 'sticking', why: 'particles rebound elastically; they do not stick' },
        ]),
        explanation: `Gas pressure is force per unit area (P = F/A). The force is the combined effect of countless collisions of the particles with the container walls. Each collision is tiny, but there are billions every second, so the push is steady.`,
      };
    }
    if (kind === 'force-area-factor') {
      const fF = h.pick([1, 2, 3, 4, 0.5]);
      const fA = h.pick([1, 2, 3, 0.5, 0.25].filter((x) => x !== fF));
      const factor = fF / fA;
      const fForceTxt = fF === 0.5 ? 'cut in half' : `multiplied by ${fF}`;
      const fAreaTxt = fA === 0.5 ? 'cut in half' : fA === 0.25 ? 'cut to one-fourth' : `multiplied by ${fA}`;
      const setting = h.pick([
        ['the force pushing a thumbtack into a board', 'the area of its point'],
        ['the weight of a hiker on a snowshoe', 'the area of the snowshoe'],
        ['the force of a knife blade on a cutting board', 'the area of the blade edge touching it'],
        ['the force of a piston on the gas in a cylinder', 'the area of the piston face'],
        ['the force of a person standing on a floor', 'the area of the shoe soles touching the floor'],
        ['the force of the atmosphere on a window', 'the area of the window'],
      ]);
      return {
        variant: kind,
        stem: `Think about ${setting[0]} and ${setting[1]}. The force is ${fForceTxt} while the area is ${fAreaTxt}. How does the pressure compare with the original?`,
        ...h.choices(factorWords(factor), [
          { value: factorWords(1 / factor), error: 'ratio-inverted', why: 'inverted the relationship. Pressure is force DIVIDED BY area, so more area lowers it and more force raises it' },
          { value: factorWords(fF * fA), error: 'multiplied-force-and-area', why: 'multiplied the two factors together instead of dividing force by area' },
          { value: factorWords(fF), error: 'ignored-area', why: 'accounted for the change in force and ignored the area' },
          { value: factorWords(fA), error: 'ignored-force', why: 'accounted for the change in area and ignored the force' },
          { value: factorWords(1 / (fF * fA)), error: 'inverse-of-both', why: 'treated pressure as inversely proportional to both force and area' },
          { value: factorWords(fF + fA), error: 'added-the-factors', why: 'added the two factors instead of dividing one by the other' },
          { value: factorWords(factor * factor), error: 'squared-the-ratio', why: 'squared the ratio. Pressure changes by exactly the ratio of the force factor to the area factor' },
        ]),
        explanation: `P = F/A. The new pressure is (${fF} × F) / (${fA} × A) = ${sig(factor, 3)} × the original, so it is ${factorWords(factor)}.`,
      };
    }
    if (kind === 'manometer-direction') {
      const mode = h.pick(['gas-higher', 'open-higher', 'level']);
      const text = mode === 'level' ? 'The mercury levels in the two arms are exactly equal.' : mode === 'gas-higher' ? 'The mercury level in the arm attached to the gas is higher than in the open arm.' : 'The mercury level in the open arm is higher than in the arm attached to the gas.';
      const answer = mode === 'level' ? 'P_gas = P_atm' : mode === 'gas-higher' ? 'P_gas < P_atm' : 'P_gas > P_atm';
      const whyFor = {
        'P_gas < P_atm': 'the gas arm is the higher one, so the gas is pushing mercury down LESS than the air is',
        'P_gas > P_atm': 'the open arm is the higher one, so the gas is pushing mercury down MORE than the air is',
        'P_gas = P_atm': 'equal pressures give equal levels, and these levels differ',
      };
      const pool = ['P_gas < P_atm', 'P_gas > P_atm', 'P_gas = P_atm'].filter((v) => v !== answer);
      return {
        variant: kind + '-' + mode,
        stem: `An open-end mercury manometer is attached to a flask of gas. ${text} How does the pressure of the gas compare with atmospheric pressure?`,
        ...h.choices(answer, [
          ...pool.map((v) => ({ value: v, error: v === 'P_gas = P_atm' ? 'assumed-equal' : 'direction-reversed', why: `${v} would mean ${v === 'P_gas = P_atm' ? 'equal levels' : v === 'P_gas > P_atm' ? 'the open arm is higher' : 'the gas arm is higher'}; here ${mode === 'level' ? 'the levels are equal' : mode === 'gas-higher' ? 'the gas arm is higher' : 'the open arm is higher'}` })),
          { value: 'It cannot be known without the height difference in mm Hg.', error: 'needs-a-number', why: 'which pressure is larger follows from which arm is higher; the number only says by how much' },
        ]),
        explanation: `The mercury is pushed down in the arm with the HIGHER pressure and rises in the arm with the lower pressure. ${mode === 'level' ? 'Equal levels mean equal pressures.' : `${whyFor[answer]}: ${answer}.`}`,
      };
    }
    if (kind === 'barometer-change') {
      const scenario = h.pick([
        { text: 'A storm front moves in and the atmospheric pressure drops.', answer: 'The mercury column gets shorter.', wrong: ['The mercury column gets taller.', 'The mercury column stays the same height; only the tube shifts.'] },
        { text: 'A high-pressure weather system arrives and the atmospheric pressure rises.', answer: 'The mercury column gets taller.', wrong: ['The mercury column gets shorter.', 'The mercury column stays the same height; only the room temperature matters.'] },
        { text: 'The barometer is carried up a mountain.', answer: 'The mercury column gets shorter, because the air above is thinner.', wrong: ['The mercury column gets taller, because the air is colder.', 'The mercury column stays the same height, because mercury is dense.'] },
        { text: 'The barometer tube is tilted so it leans, with its open end still under the mercury.', answer: 'The vertical height of the column stays the same; only its length along the tube increases.', wrong: ['The column becomes shorter, because less liquid is pushing down.', 'The column becomes taller, because the tube is longer.'] },
        { text: 'The barometer is replaced with an identical one made from a wider tube.', answer: 'The height of the column stays the same.', wrong: ['The column gets shorter, because the wider tube holds more mercury.', 'The column gets taller, because there is more mercury pushing down on it.'] },
      ]);
      return {
        variant: kind,
        stem: `${scenario.text} What happens to the height of the mercury column in a barometer?`,
        ...h.choices(scenario.answer, [
          ...scenario.wrong.map((w) => ({ value: w, error: 'barometer-reasoning', why: 'the height depends only on the air pressure and the liquid density, not on the tube width or tilt, and it moves in the same direction as the atmospheric pressure' })),
          { value: 'The column disappears, because mercury cannot support air pressure.', error: 'absurd-option', why: 'the column is held up by the air pressure; it does not vanish' },
        ]),
        explanation: `The column height is set by the balance between the pressure of the mercury and the air pressure on the open reservoir: P = hρg. Raise the air pressure and the column rises; lower it and the column falls. The width and tilt of the tube change neither ρ nor the vertical height h.`,
      };
    }
    if (kind === 'which-manometer') {
      return {
        variant: kind,
        stem: 'Which measurement gives the pressure of a sealed gas directly, with no need to know the atmospheric pressure?',
        ...h.choices('The height of the mercury column in a closed-end manometer', [
          { value: 'The height difference in an open-end manometer', error: 'open-end-needs-patm', why: 'an open-end manometer reports the DIFFERENCE from atmospheric pressure, so P_atm is needed' },
          { value: 'The height of the mercury column in a barometer', error: 'barometer-is-air', why: 'a barometer measures the air pressure, not the pressure of a sealed gas' },
          { value: 'The point where the mercury levels in the two arms are equal', error: 'meaningless', why: 'equal levels only say the gas pressure equals atmospheric pressure; they give no number by themselves' },
        ]),
        explanation: `A closed-end manometer has a vacuum above the sealed mercury, so the height of the column alone is the gas pressure (P = hρg). An open-end manometer has air on one side, so the gas pressure is P_atm plus or minus h.`,
      };
    }
    return {
      variant: 'why-mercury',
      stem: 'Why is mercury, rather than water, used in barometers and manometers?',
      ...h.choices('Its high density balances a given pressure with a column only about 0.76 m tall instead of about 10 m.', [
        { value: 'Mercury is a gas at room temperature and so responds to pressure.', error: 'wrong-state', why: 'mercury is a liquid at room temperature' },
        { value: 'Mercury reacts with air and so measures how much air is present.', error: 'reactivity', why: 'the choice has nothing to do with reactivity; it is about density' },
        { value: 'Mercury expands more than water when the pressure rises.', error: 'expansion', why: 'liquids are nearly incompressible; the column moves because of the pressure, not because the liquid expands' },
      ]),
      explanation: `The column height needed is h = P/(ρg). Mercury is about 13.6 times denser than water, so it needs a column 13.6 times shorter: 760 mm instead of about 10,300 mm. That makes a practical instrument.`,
    };
  },
});
