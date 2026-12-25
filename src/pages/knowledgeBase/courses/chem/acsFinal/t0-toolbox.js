// ACS guide, Toolbox (Foundational Concepts), pages 1-8: SQ-1..SQ-7, PQ-1..PQ-15.
// Answer keys from the guide's own key (p. 8): SQ 1D 2B 3B 4C 5C 6C 7B; PQ 1C 2A 3D 4B 5C 6B 7A 8D 9B
// 10D 11A 12A 13B 14C 15D. The guide's figures (SQ-2 and PQ-3 graduated cylinders, SQ-7 / PQ-14 / PQ-15
// particle boxes) are drawn as figure data (figures/geometry.js + views/ChemFigure.jsx); the sibling
// styles carry matching figures built from the same data that fixes their answers.

import { sf, sci, fx, pickN, shuffled, el, CATIONS, ANIONS, cationName, ionicFormula, sub, molecularName, PREFIX, ROMAN, cap, supDigits } from './common.js';

// ------------------------------------------------------------------------------------------------
// T0-1 Metric prefixes and unit conversions

const PRE = { '': 0, k: 3, M: 6, c: -2, m: -3, 'µ': -6, n: -9, p: -12 };
const EXP = { 1: '', 2: '²', 3: '³', '-1': '⁻¹', '-2': '⁻²', '-3': '⁻³' };
const unitText = (units) => units.map((u) => `${u.p}${u.b}${EXP[u.e]}`).join('·');
// Each factor: base, prefix it starts with, exponent, and which prefixes a chemist would convert it to.
const QTY = [
  { what: "Planck's constant", v: 6.626e-34, n: 4, units: [{ b: 'J', p: '', e: 1, to: ['k', 'm', 'M'] }, { b: 's', p: '', e: 1, to: ['m', 'µ', 'n'] }] },
  { what: 'The speed of light', v: 3.0e8, n: 2, units: [{ b: 'm', p: '', e: 1, to: ['n', 'k', 'c', 'µ'] }, { b: 's', p: '', e: -1, to: ['m', 'µ', 'n'] }] },
  { what: 'The speed of sound in air', v: 343, n: 3, units: [{ b: 'm', p: '', e: 1, to: ['k', 'c', 'm'] }, { b: 's', p: '', e: -1, to: ['m', 'µ'] }] },
  { what: 'The acceleration due to gravity', v: 9.81, n: 3, units: [{ b: 'm', p: '', e: 1, to: ['c', 'k', 'm'] }, { b: 's', p: '', e: -2, to: ['m'] }] },
  { what: 'The gas constant', v: 8.314, n: 4, units: [{ b: 'J', p: '', e: 1, to: ['k', 'm'] }, { b: 'mol', p: '', e: -1, to: ['m', 'µ'] }, { b: 'K', p: '', e: -1, to: [] }] },
  { what: 'The Faraday constant', v: 9.649e4, n: 4, units: [{ b: 'C', p: '', e: 1, to: ['k', 'm', 'µ'] }, { b: 'mol', p: '', e: -1, to: ['m', 'µ'] }] },
  { what: 'The specific heat of water', v: 4.184, n: 4, units: [{ b: 'J', p: '', e: 1, to: ['k', 'm'] }, { b: 'g', p: '', e: -1, to: ['m', 'k', 'µ'] }, { b: '°C', p: '', e: -1, to: [] }] },
  { what: 'A measured reaction rate', v: 2.4e-3, n: 2, units: [{ b: 'mol', p: '', e: 1, to: ['m', 'µ'] }, { b: 'L', p: '', e: -1, to: ['m'] }, { b: 's', p: '', e: -1, to: ['m'] }] },
  { what: 'The density of mercury', v: 13.5, n: 3, units: [{ b: 'g', p: '', e: 1, to: ['k', 'm', 'µ'] }, { b: 'L', p: 'm', e: -1, to: ['', 'µ'] }] },
  { what: 'The charge on an electron', v: 1.602e-19, n: 4, units: [{ b: 'C', p: '', e: 1, to: ['µ', 'n', 'p'] }] },
];
const WRONG_POWER = { k: 6, M: 3, c: -3, m: -6, 'µ': -3, n: -6, p: -9, '': 0 };

function convert(v, from, to, override = {}) {
  let x = v;
  from.forEach((u, i) => {
    const tp = override[i]?.power ?? PRE[to[i].p];
    const d = (PRE[u.p] - tp) * u.e * (override[i]?.invert ? -1 : 1);
    x *= 10 ** d;
  });
  return x;
}

const styleUnits = {
  id: 'prefix-compound', title: 'Converting a value with compound metric units',
  ladder: [
    'You need the metric prefixes and their powers of ten (k = 10³, m = 10⁻³, µ = 10⁻⁶, n = 10⁻⁹, c = 10⁻²).',
    'Treat each unit in the compound unit separately; write one conversion factor for each one that changes.',
    'Set each factor up so the old unit cancels. A unit with a negative exponent (s⁻¹, mL⁻¹) sits in the denominator, so its factor goes the other way.',
    'Multiply the powers of ten together and check the direction: a smaller unit on top makes the number bigger.',
  ],
  gen(h, p) {
    const q = p ? QTY.find((x) => x.what === p.what) : h.pick(QTY);
    const from = q.units;
    let to;
    if (p) to = from.map((u, i) => ({ ...u, p: p.to[i] }));
    else {
      for (let t = 0; t < 40; t++) {
        to = from.map((u) => ({ ...u, p: u.to.length ? h.pick(u.to) : u.p }));
        const enough = to.filter((u, i) => u.p !== from[i].p).length >= Math.min(2, from.filter((u) => u.to.length).length);
        if (enough && Math.abs(convert(q.v, from, to) / q.v - 1) > 1e-9) break;
      }
    }
    const right = convert(q.v, from, to);
    const changed = to.map((u, i) => (u.p !== from[i].p ? i : -1)).filter((i) => i >= 0);
    const wrong = [];
    wrong.push(convert(q.v, from, to, Object.fromEntries(changed.map((i) => [i, { invert: true }]))));
    for (const i of changed) wrong.push(convert(q.v, from, to, { [i]: { invert: true } }));
    for (const i of changed) wrong.push(convert(q.v, from, to, { [i]: { power: WRONG_POWER[to[i].p] } }));
    wrong.push(right * 10 ** (changed.length ? 3 : 6));
    const fmt = (x) => `${sci(x, q.n)} ${unitText(to)}`;
    const steps = changed.map((i) => {
      const u = from[i], t = to[i];
      return `${u.p}${u.b} → ${t.p}${t.b}: 1 ${t.p}${t.b} = 10^${PRE[t.p] - PRE[u.p]} ${u.p || ''}${u.b}${u.e < 0 ? ` (this unit is in the denominator, so the factor is flipped)` : ''}`;
    });
    return {
      stem: `${q.what} is ${sci(q.v, q.n)} ${unitText(from)}. What is this value in ${unitText(to)}?`,
      right: fmt(right), wrong: wrong.map(fmt),
      explanation: `Convert each unit on its own.\n${steps.join('\n')}\nMultiplying the factors: ${sci(q.v, q.n)} ${unitText(from)} becomes ${fmt(right)}.\n\nThe wrong choices come from inverting a conversion (dividing where you should multiply), inverting only one of the units, or using the wrong power of ten for a prefix (µ is 10⁻⁶, not 10⁻³).`,
    };
  },
};

const GIVEN = [
  { kind: 'density', what: 'helium', v: 0.164, from: 'kg·m⁻³', to: 'lb·ft⁻³', m: 2.20, mText: '1 kg = 2.20 lb', l: 3.28, lText: '1 m = 3.28 ft', pow: 3, dir: 1 },
  { kind: 'density', what: 'air', v: 1.20, from: 'kg·m⁻³', to: 'lb·ft⁻³', m: 2.20, mText: '1 kg = 2.20 lb', l: 3.28, lText: '1 m = 3.28 ft', pow: 3, dir: 1 },
  { kind: 'density', what: 'carbon dioxide gas', v: 1.84, from: 'kg·m⁻³', to: 'lb·ft⁻³', m: 2.20, mText: '1 kg = 2.20 lb', l: 3.28, lText: '1 m = 3.28 ft', pow: 3, dir: 1 },
  { kind: 'density', what: 'ice', v: 917, from: 'kg·m⁻³', to: 'lb·ft⁻³', m: 2.20, mText: '1 kg = 2.20 lb', l: 3.28, lText: '1 m = 3.28 ft', pow: 3, dir: 1 },
  { kind: 'density', what: 'gasoline', v: 46.0, from: 'lb·ft⁻³', to: 'kg·m⁻³', m: 2.20, mText: '1 kg = 2.20 lb', l: 3.28, lText: '1 m = 3.28 ft', pow: 3, dir: -1 },
  { kind: 'density', what: 'aluminum', v: 2.70, from: 'g·cm⁻³', to: 'lb·in⁻³', m: 453.6, mText: '1 lb = 453.6 g', l: 2.54, lText: '1 in = 2.54 cm', pow: 3, dir: -1 },
  { kind: 'density', what: 'lead', v: 11.3, from: 'g·cm⁻³', to: 'lb·in⁻³', m: 453.6, mText: '1 lb = 453.6 g', l: 2.54, lText: '1 in = 2.54 cm', pow: 3, dir: -1 },
  { kind: 'mass per area', what: 'a sheet of aluminum foil', v: 0.0405, from: 'g·cm⁻²', to: 'oz·in⁻²', m: 28.35, mText: '1 oz = 28.35 g', l: 2.54, lText: '1 in = 2.54 cm', pow: 2, dir: -1 },
  { kind: 'mass per area', what: 'a coat of paint', v: 0.250, from: 'kg·m⁻²', to: 'lb·ft⁻²', m: 2.20, mText: '1 kg = 2.20 lb', l: 3.28, lText: '1 m = 3.28 ft', pow: 2, dir: 1 },
  ...[['nitrogen gas', 1.25], ['oxygen gas', 1.43], ['argon gas', 1.78], ['chlorine gas', 3.21], ['ethanol', 789], ['seawater', 1025], ['olive oil', 918], ['mercury', 1.35e4]]
    .map(([what, v]) => ({ kind: 'density', what, v, from: 'kg·m⁻³', to: 'lb·ft⁻³', m: 2.20, mText: '1 kg = 2.20 lb', l: 3.28, lText: '1 m = 3.28 ft', pow: 3, dir: 1 })),
  ...[['water', 62.4], ['concrete', 150.], ['steel', 490.], ['granite', 168]]
    .map(([what, v]) => ({ kind: 'density', what, v, from: 'lb·ft⁻³', to: 'kg·m⁻³', m: 2.20, mText: '1 kg = 2.20 lb', l: 3.28, lText: '1 m = 3.28 ft', pow: 3, dir: -1 })),
  ...[['copper', 8.96], ['iron', 7.87], ['titanium', 4.51], ['gold', 19.3], ['silver', 10.5]]
    .map(([what, v]) => ({ kind: 'density', what, v, from: 'g·cm⁻³', to: 'lb·in⁻³', m: 453.6, mText: '1 lb = 453.6 g', l: 2.54, lText: '1 in = 2.54 cm', pow: 3, dir: -1 })),
  { kind: 'mass per area', what: 'a sheet of copy paper', v: 75.0, from: 'g·m⁻²', to: 'oz·yd⁻²', m: 28.35, mText: '1 oz = 28.35 g', l: 0.9144, lText: '1 yd = 0.9144 m', pow: 2, dir: -1 },
  { kind: 'mass per area', what: 'a sheet of gold leaf', v: 1.93e-3, from: 'g·cm⁻²', to: 'oz·in⁻²', m: 28.35, mText: '1 oz = 28.35 g', l: 2.54, lText: '1 in = 2.54 cm', pow: 2, dir: -1 },
];
const styleGiven = {
  id: 'given-factors', title: 'Converting a density (or mass per area) with given non-metric factors',
  // Bounded on purpose: one question per real substance, never an invented density.
  space: GIVEN.length,
  ladder: [
    'You need the two conversion factors the question gives you, one for mass and one for length.',
    'The mass unit and the length unit both change: convert each one separately.',
    'The length unit is cubed (for a volume) or squared (for an area), so its conversion factor must be cubed or squared too.',
    'Check the direction: a bigger length unit (ft, in) in the denominator makes the number bigger per unit; set each factor so the old unit cancels.',
  ],
  gen(h, p) {
    const g = p ? GIVEN.find((x) => x.what === p.what) : h.pick(GIVEN);
    const v = g.v;
    // dir 1: mass factor multiplies (kg -> lb), length factor divides (per m^n -> per ft^n).
    const right = g.dir === 1 ? (v * g.m) / g.l ** g.pow : (v / g.m) * g.l ** g.pow;
    const wrong = g.dir === 1
      ? [(v * g.m) / g.l, v * g.m * g.l, v * g.m * g.l ** g.pow, v / g.m / g.l ** g.pow]
      : [(v / g.m) * g.l, v / g.m / g.l ** g.pow, v * g.m * g.l ** g.pow, (v * g.m) / g.l ** g.pow];
    const fmt = (x) => `${sf(x, 3)} ${g.to}`;
    return {
      stem: `The ${g.kind} of ${g.what} is ${sf(v, 3)} ${g.from}. What is this ${g.kind} in ${g.to}? ${g.mText} and ${g.lText}`,
      right: fmt(right), wrong: wrong.map(fmt),
      explanation: `Two units change, so two factors are needed: ${g.mText} for the mass and ${g.lText} for the length.
The length unit is ${g.pow === 3 ? 'cubed' : 'squared'}, so its factor is raised to the power ${g.pow}: (${g.l})^${g.pow} = ${sf(g.l ** g.pow, 4)}.
${sf(v, 3)} ${g.from} → ${fmt(right)}.

The usual slips: using the length factor once instead of ${g.pow === 3 ? 'cubing' : 'squaring'} it, or multiplying by the length factor where you should divide.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// T0-2 Significant figures in measurements

const FRAC = [[0.2, 'about two-tenths'], [0.3, 'about three-tenths'], [0.4, 'about four-tenths'], [0.5, 'halfway'], [0.6, 'about six-tenths'], [0.7, 'about seven-tenths'], [0.8, 'about eight-tenths']];
const INSTR = [
  { kind: 'graduated cylinder', unit: 'mL', steps: [1, 0.1, 0.2], liquid: true, down: false, lo: [10, 90] },
  { kind: 'buret', unit: 'mL', steps: [0.1], liquid: true, down: true, lo: [1, 45] },
  { kind: 'thermometer', unit: '°C', steps: [1, 0.1], liquid: false, down: false, lo: [15, 95] },
  { kind: 'ruler', unit: 'cm', steps: [0.1, 1], liquid: false, down: false, lo: [2, 25] },
];
const dpOf = (step) => (String(step).split('.')[1] ?? '').length;

const styleRead = {
  id: 'read-scale', title: 'Reading an instrument to the correct number of significant figures',
  ladder: [
    'You need the rule for recording a measurement: every digit you can read from the marks, plus ONE estimated digit.',
    'Find the two marks the reading falls between: they give the certain digits.',
    'Estimate how far between those two marks it sits: that estimate is the last digit, one decimal place past the marks.',
    'For a liquid in glass, read the BOTTOM of the meniscus, not where the liquid curves up at the wall. A buret is numbered downward.',
  ],
  gen(h, p) {
    const ins = p ? INSTR.find((x) => x.kind === p.kind) : h.pick(INSTR);
    const step = p ? p.step : h.pick(ins.steps);
    const d = dpOf(step);
    const lo = p ? p.lo : Number((Math.round((ins.lo[0] + h.rng() * (ins.lo[1] - ins.lo[0])) / step) * step).toFixed(d));
    const [f, fText0] = p ? FRAC.find((x) => x[0] === p.f) : h.pick(FRAC);
    const fText = f === 0.5 ? 'halfway' : `${fText0} of the way`;
    const hi = Number((lo + step).toFixed(d));
    const val = (x) => `${fx(x, d + 1)} ${ins.unit}`;
    const right = val(lo + f * step);
    const where = ins.kind === 'graduated cylinder'
      ? `The bottom of the meniscus sits ${fText} up from the ${fx(lo, d)} ${ins.unit} mark to the ${fx(hi, d)} ${ins.unit} mark; where the liquid curves up against the glass it reaches the ${fx(lo + 2 * step, d)} ${ins.unit} mark.`
      : ins.kind === 'buret'
        ? `A buret is numbered from the top down. The bottom of the meniscus sits ${fText} down from the ${fx(lo, d)} ${ins.unit} mark to the ${fx(hi, d)} ${ins.unit} mark.`
        : ins.kind === 'thermometer'
          ? `The top of the liquid column sits ${fText} from the ${fx(lo, d)} ${ins.unit} mark to the ${fx(hi, d)} ${ins.unit} mark.`
          : `One end of a pencil lead is at the 0 mark and the other end sits ${fText} from the ${fx(lo, d)} ${ins.unit} mark to the ${fx(hi, d)} ${ins.unit} mark.`;
    const nearest = f >= 0.5 ? hi : lo;
    const wrong = [
      `${fx(nearest, d)} ${ins.unit}`,
      `${fx(lo + f * step, d + 2)} ${ins.unit}`,
      ...(f !== 0.5 ? [val(lo + (1 - f) * step)] : []),
      ...(ins.liquid && !ins.down ? [`${fx(lo + 2 * step, d)} ${ins.unit}`] : []),
      val(hi + f * step),
    ];
    const cyl = ins.kind === 'graduated cylinder'
      ? { kind: 'cylinder', lo: Number((lo - 4 * step).toFixed(d + 1)), hi: Number((lo + 6 * step).toFixed(d + 1)), step, every: Number((step * 5).toFixed(d + 1)), bottom: Number((lo + f * step).toFixed(d + 2)), edge: Number((lo + 2 * step).toFixed(d + 1)), unit: ins.unit }
      : null;
    return {
      stem: `A ${ins.kind} is marked every ${step} ${ins.unit}. ${where} What is the reading to the correct number of significant figures?`,
      ...(cyl && { figure: cyl }),
      right, wrong,
      explanation: `The marks are ${step} ${ins.unit} apart, so the certain digits come from the marks (${fx(lo, d)} ${ins.unit}) and you estimate ONE more digit between them.\n${cap(fText)} is ${fx(f * step, d + 1)} ${ins.unit} past ${fx(lo, d)} ${ins.unit}, so the reading is ${right}.\n\nReporting only ${fx(nearest, d)} throws away the estimated digit; adding another digit (${fx(lo + f * step, d + 2)}) claims precision the marks cannot give.${ins.liquid ? ' A liquid is read at the bottom of the meniscus.' : ''}`,
    };
  },
};

// Values as [text, decimals] so the arithmetic is exact in integer hundred-thousandths.
const toInt = (t) => Math.round(Number(t) * 1e5);
const fromInt = (i, d) => { const r = Math.round(i / 10 ** (5 - d)); return (r / 10 ** d).toFixed(d); };
const TABLE_KINDS = [
  { kind: 'mass of water', rows: ['Mass of beaker and water', 'Mass of beaker only'], unit: 'g', a: [20, 80], b: [15, 60], dps: [[2, 4], [1, 3], [2, 3], [3, 1], [4, 2]] },
  { kind: 'mass of the salt sample', rows: ['Mass of crucible and salt', 'Mass of empty crucible'], unit: 'g', a: [20, 40], b: [15, 35], dps: [[2, 4], [3, 1], [4, 2], [1, 3]] },
  { kind: 'volume of base delivered', rows: ['Final buret reading', 'Initial buret reading'], unit: 'mL', a: [15, 45], b: [0.5, 10], dps: [[2, 1], [1, 2]] },
  { kind: 'temperature change', rows: ['Final temperature', 'Initial temperature'], unit: '°C', a: [28, 45], b: [18, 25], dps: [[1, 2], [2, 1], [2, 3]] },
];
const styleTable = {
  id: 'report-table', title: 'Reporting a result calculated from measured data',
  ladder: [
    'You need the significant-figure rules for calculations: addition and subtraction keep DECIMAL PLACES; multiplication and division keep SIGNIFICANT FIGURES.',
    'Decide which operation the result comes from.',
    'For a difference, find which measurement has the fewest decimal places: the answer keeps exactly that many.',
    'For a quotient, count the significant figures in each measurement: the answer keeps the fewest.',
    'Round only once, at the end, and keep any trailing zero that is significant.',
  ],
  gen(h, p) {
    if (!p && h.rng() < 0.35) {
      // Division: density from a mass and a volume.
      const dm = h.pick([2, 3, 4]), dv = h.pick([1, 2]);
      const m = fx(5 + h.rng() * 40, dm), v = fx(2 + h.rng() * 20, dv);
      const sfOf = (t) => t.replace('.', '').replace(/^0+/, '').length;
      const n = Math.min(sfOf(m), sfOf(v));
      const d = Number(m) / Number(v);
      return {
        stem: `What is the correctly reported density based on the data in the table?\nMass of sample: ${m} g\nVolume of sample: ${v} mL`,
        right: `${sf(d, n)} g·mL⁻¹`,
        wrong: [`${sf(d, n + 1)} g·mL⁻¹`, `${sf(d, n + 2)} g·mL⁻¹`, `${sf(d, Math.max(1, n - 1))} g·mL⁻¹`, `${fx(d, dv)} g·mL⁻¹`, `${sf(d, n + 3)} g·mL⁻¹`],
        explanation: `Density is a quotient, so it keeps the FEWEST significant figures of the inputs: ${m} g has ${sfOf(m)} and ${v} mL has ${sfOf(v)}, so the answer has ${n}.\n${m} g ÷ ${v} mL = ${d.toPrecision(6)} g·mL⁻¹, reported as ${sf(d, n)} g·mL⁻¹.\n\nKeeping the decimal places of the volume is the addition rule applied to division.`,
      };
    }
    const k = p ? TABLE_KINDS[0] : h.pick(TABLE_KINDS);
    let a, b;
    if (p) [a, b] = [p.a, p.b];
    else {
      const [da, db] = h.pick(k.dps);
      a = fx(k.a[0] + h.rng() * (k.a[1] - k.a[0]), da);
      b = fx(k.b[0] + h.rng() * (k.b[1] - k.b[0]), db);
      if (Number(a) - Number(b) < 1) a = fx(Number(a) + 5, da);
    }
    const da = dpOf(a), db = dpOf(b), dmin = Math.min(da, db), dmax = Math.max(da, db);
    const diff = toInt(a) - toInt(b);
    const right = `${fromInt(diff, dmin)} ${k.unit}`;
    return {
      stem: `What is the correctly reported ${k.kind} based on the data in the table?\n${k.rows[0]}: ${a} ${k.unit}\n${k.rows[1]}: ${b} ${k.unit}`,
      right,
      wrong: [`${fromInt(diff, Math.max(0, dmin - 1))} ${k.unit}`, `${fromInt(diff, dmax - 1 > dmin ? dmax - 1 : dmin + 1)} ${k.unit}`, `${fromInt(diff, dmax)} ${k.unit}`, `${fromInt(diff, dmin + 2)} ${k.unit}`],
      explanation: `The ${k.kind} is a DIFFERENCE, so the addition/subtraction rule applies: keep the fewest decimal places.\n${a} has ${da} decimal places and ${b} has ${db}, so the answer keeps ${dmin}.\n${a} − ${b} = ${fromInt(diff, dmax)}, reported as ${right}.\n\nCounting significant figures here (the multiplication rule) or keeping all the digits of the more precise measurement are the two usual errors.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// T0-3 Ionic nomenclature

const MAIN_CAT = CATIONS.filter((c) => !c.v && ["Li", "Na", "K", "Rb", "Cs", "Mg", "Ca", "Sr", "Ba", "Al"].includes(c.f));
// The transition and post-transition metals a general-chemistry exam actually names.
const VAR_CAT = CATIONS.filter((c) => c.v && ['Fe', 'Cu', 'Co', 'Cr', 'Mn', 'Ni', 'Sn', 'Pb', 'Ti'].includes(c.f));
const POLY = ANIONS.filter((a) => a.poly);
const MONO = ANIONS.filter((a) => !a.poly);
const SWAP = { nitrate: 'nitrite', nitrite: 'nitrate', sulfate: 'sulfite', sulfite: 'sulfate', chlorate: 'chlorite', chlorite: 'chlorate', perchlorate: 'chlorate', hypochlorite: 'chlorite', carbonate: 'bicarbonate', phosphate: 'phosphite', chromate: 'dichromate', dichromate: 'chromate', permanganate: 'manganate', hydroxide: 'oxide', cyanide: 'cyanate', oxide: 'hydroxide', sulfide: 'sulfite', chloride: 'chlorite', nitride: 'nitrite', phosphide: 'phosphate' };
const fml = (c, a) => sub(ionicFormula(c, a));
const ionCountsOf = (c, a) => { const g = (x, y) => (y ? g(y, x % y) : x); const k = g(c.q, -a.q); return { nc: -a.q / k, na: c.q / k }; };
const goodName = (c, a) => `${cationName(c)} ${a.name}`;
/** A wrong name for formula (c, a), with the kind of mistake. */
function badNames(c, a) {
  const out = [];
  if (c.v) out.push(`${c.name} ${a.name}`);
  if (c.v) {
    const other = VAR_CAT.find((x) => x.f === c.f && x.q !== c.q);
    out.push(`${c.name}(${ROMAN[other ? other.q : c.q + 1]}) ${a.name}`);
  }
  if (!c.v) out.push(`${c.name}(${ROMAN[c.q]}) ${a.name}`);
  if (SWAP[a.name]) out.push(`${cationName(c)} ${SWAP[a.name]}`);
  return out;
}
const pairPool = () => [...MAIN_CAT.filter((c) => c.f !== 'NH4'), ...VAR_CAT].flatMap((c) => ANIONS.map((a) => [c, a]));

const styleNamedCorrectly = {
  id: 'named-correctly', title: 'Which ionic compound is named correctly (or NOT)?',
  ladder: [
    'You need the ionic naming rules and the names, formulas and charges of the common polyatomic ions.',
    'For each choice, find the charge on the anion first (polyatomic ions: from memory; monatomic: from the group).',
    'Use charge balance to work out the charge on the metal.',
    'A metal that can have more than one charge (most transition metals, Sn, Pb) needs that charge as a Roman numeral; a main-group metal with one charge never gets one.',
    'Check the anion ending: -ate and -ite are different ions, and -ide is a single atom.',
  ],
  gen(h, p) {
    const not = p ? p.not : h.rng() < 0.5;
    const pairs = shuffled(h, pairPool());
    const picks = [];
    for (const [c, a] of pairs) {
      if (picks.length === 4) break;
      if (picks.some(([x, y]) => x.f === c.f || y.name === a.name)) continue;
      if (badNames(c, a).length === 0) continue;
      picks.push([c, a]);
    }
    const line = (c, a, name) => `${fml(c, a)}, ${name}`;
    const [target, ...rest] = picks;
    const right = not ? line(target[0], target[1], h.pick(badNames(...target))) : line(target[0], target[1], goodName(...target));
    const wrong = rest.map(([c, a]) => (not ? line(c, a, goodName(c, a)) : line(c, a, h.pick(badNames(c, a)))));
    const fix = not ? `${fml(...target)} is ${goodName(...target)}.` : '';
    return {
      stem: not ? 'Which compound is NOT named correctly?' : 'Which compound is named correctly?',
      right, wrong,
      explanation: `Work out each charge from the formula.\n${picks.map(([c, a]) => `${fml(c, a)}: ${a.name} is ${a.q < 0 ? `${-a.q}−` : ''}, so the metal is ${c.q}+ → ${goodName(c, a)}.`).join('\n')}\n${not ? `So "${right}" is the one named wrongly. ${fix}` : `Only "${right}" matches.`}\n\nThe traps are a missing or wrong Roman numeral on a metal with more than one charge, a Roman numeral on a metal that has only one, and -ite/-ate swapped.`,
    };
  },
};

const styleFormulaToName = {
  id: 'formula-name', title: 'Name of an ionic compound from its formula (and back)',
  ladder: [
    'You need the charges of the common anions (including polyatomic ions) and the rule for Roman numerals.',
    'Find the total negative charge: number of anions × charge of one anion.',
    'Divide that total by the number of metal atoms: that is the charge of ONE metal ion.',
    'The Roman numeral is the charge of one metal ion, not the subscript. Ionic names never use Greek prefixes.',
  ],
  gen(h, p) {
    const pool = [...VAR_CAT, ...MAIN_CAT].flatMap((c) => ANIONS.map((a) => [c, a])).filter(([c, a]) => ionicFormula(c, a) !== c.f + a.f);
    const [c, a] = p ? [VAR_CAT.find((x) => x.f === p.c && x.q === p.q), ANIONS.find((x) => x.name === p.a)] : h.pick(pool.filter(([x]) => x.v || h.rng() < 0.6));
    const { nc: nCat, na: nAn } = ionCountsOf(c, a);
    const f = ionicFormula(c, a);
    const reverse = !p && (!c.v || h.rng() < 0.45);
    const good = goodName(c, a);
    if (reverse) {
      const render = (x, y) => (x === nCat && y === nAn ? null : sub(`${cat(c.f, x)}${a.poly ? grp(a.f, y) : cat(a.f, y)}`));
      const wrongF = [render(1, 1), render(c.q, 1), render(1, c.q), render(nAn, nCat), render(-a.q, c.q), render(nCat + 1, nAn), render(nCat, nAn + 1)].filter(Boolean);
      return {
        stem: `What is the formula of ${good}?`,
        right: sub(f), wrong: wrongF,
        explanation: `${cap(good)}: ${c.v ? `the Roman numeral says each ${c.name} ion is ${c.q}+` : `${c.name} is in group ${el(c.f).group} and always forms a ${c.q}+ ion`}, and ${a.name} is ${a.poly ? 'the polyatomic ion' : 'the monatomic ion'} ${sub(a.f)} with charge ${a.q}.\nThe charges must cancel: ${nCat} × (+${c.q}) + ${nAn} × (${a.q}) = 0, so the formula is ${sub(f)}.\n\nA Roman numeral is a charge, not a subscript, and a polyatomic ion taken more than once goes in parentheses.`,
      };
    }
    return {
      stem: `What is the name of ${sub(f)}?`,
      right: good,
      wrong: [`${c.name} ${a.name}`, `${c.name}(${ROMAN[nCat] ?? nCat}) ${a.name}`, `${c.name} ${PREFIX[nAn] ?? ''}${a.name}`, `${c.name}(${ROMAN[nAn] ?? nAn}) ${a.name}`, `${c.name}(${ROMAN[c.q + 1]}) ${a.name}`],
      explanation: `${sub(f)} has ${nAn} ${a.name} ion${nAn > 1 ? 's' : ''} (${a.q} each), a total of ${nAn * a.q}.\nThat is shared by ${nCat} ${c.name} ion${nCat > 1 ? 's' : ''}, so each is +${c.q}: ${good}.\n\n${c.name} can have more than one charge, so the name must carry it as a Roman numeral; the numeral is the ion's charge, not a subscript, and ionic names never take Greek prefixes.`,
    };
  },
};

// Unfamiliar anions given through an example compound (PQ-6 frame).
const ODD = [
  { name: 'hexafluorosilicate', f: 'SiF6', q: -2 }, { name: 'thiosulfate', f: 'S2O3', q: -2 }, { name: 'oxalate', f: 'C2O4', q: -2 },
  { name: 'tetrafluoroborate', f: 'BF4', q: -1 }, { name: 'perrhenate', f: 'ReO4', q: -1 }, { name: 'arsenate', f: 'AsO4', q: -3 },
  { name: 'selenate', f: 'SeO4', q: -2 }, { name: 'tungstate', f: 'WO4', q: -2 }, { name: 'molybdate', f: 'MoO4', q: -2 },
  { name: 'metasilicate', f: 'SiO3', q: -2 }, { name: 'bromate', f: 'BrO3', q: -1 }, { name: 'tetraborate', f: 'B4O7', q: -2 },
];
const ODD_CATS = [
  { f: 'Na', q: 1, name: 'sodium' }, { f: 'K', q: 1, name: 'potassium' }, { f: 'Sr', q: 2, name: 'strontium' }, { f: 'Ca', q: 2, name: 'calcium' },
  { f: 'Ba', q: 2, name: 'barium' }, { f: 'Mg', q: 2, name: 'magnesium' }, { f: 'Al', q: 3, name: 'aluminum' }, { f: 'Li', q: 1, name: 'lithium' },
];
const grp = (f, n) => (n === 1 ? f : `(${f})${n}`);
const cat = (f, n) => (n === 1 ? f : `${f}${n}`);
function oddFormula(c, a) {
  const g = (x, y) => (y ? g(y, x % y) : x);
  const k = g(c.q, -a.q);
  return `${cat(c.f, -a.q / k)}${grp(a.f, c.q / k)}`;
}
const styleAnalog = {
  id: 'analog-formula', title: 'Formula of a compound of an unfamiliar ion, from an example compound',
  ladder: [
    'You need the charges of the common cations (from the group number) and the idea of charge balance.',
    'Use the example compound to find the charge of the unfamiliar anion: its cation charge tells you.',
    'Now combine the new cation with that anion so the total charge is zero.',
    'Keep the anion as one unit: if more than one is needed, put it in parentheses with the subscript outside.',
  ],
  gen(h, p) {
    const a = p ? ODD.find((x) => x.name === p.a) : h.pick(ODD);
    const [c1, c2] = p ? [ODD_CATS.find((x) => x.name === p.c1), ODD_CATS.find((x) => x.name === p.c2)] : ((c) => [c, h.pick(ODD_CATS.filter((x) => x.q !== c.q))])(h.pick(ODD_CATS));
    if (c1.q === c2.q) return null;
    const ex = oddFormula(c1, a), right = oddFormula(c2, a);
    // Every small (cation, anion) count pair, most tempting first: the example's own subscripts,
    // the right counts swapped, the charges copied across uncrossed, then the rest.
    const g = (x, y) => (y ? g(y, x % y) : x);
    const k1 = g(c1.q, -a.q), k2 = g(c2.q, -a.q);
    const rc = [-a.q / k2, c2.q / k2];
    const pairs = [[-a.q / k1, c1.q / k1], [rc[1], rc[0]], [c2.q, -a.q], [1, c2.q], [-a.q, 1], [c2.q, 1], [1, 1], [2, 1], [1, 2], [3, 2], [2, 3], [3, 1], [1, 3]];
    const wrong = pairs.filter(([x, y]) => !(x === rc[0] && y === rc[1])).map(([x, y]) => `${cat(c2.f, x)}${grp(a.f, y)}`).filter((w) => w !== right);
    return {
      stem: `The formula of ${c1.name} ${a.name} is ${sub(ex)}. What is the formula of ${c2.name} ${a.name}?`,
      right: sub(right), wrong: wrong.map(sub),
      explanation: `${c1.name} is always ${c1.f}${c1.q > 1 ? c1.q : ''}+, so in ${sub(ex)} the ${a.name} ion must carry ${a.q}: ${sub(a.f)}${-a.q > 1 ? -a.q : ''}−.\n${c2.name} is ${c2.f}${c2.q > 1 ? c2.q : ''}+. Balancing +${c2.q} against ${a.q}: ${sub(right)}.\n\nCopying the example's subscripts, or forgetting the parentheses around a polyatomic ion, are the usual errors.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// T0-4 Molecular (binary covalent) nomenclature

const MOLS = [
  ['As', 1, 'Cl', 3], ['N', 2, 'O', 4], ['N', 2, 'O', 5], ['N', 2, 'O', 1], ['N', 1, 'O', 2], ['S', 1, 'O', 3], ['S', 1, 'O', 2],
  ['P', 1, 'Cl', 5], ['P', 1, 'Cl', 3], ['P', 4, 'O', 10], ['C', 1, 'O', 1], ['C', 1, 'Cl', 4], ['S', 1, 'F', 6], ['Xe', 1, 'F', 4],
  ['Cl', 2, 'O', 7], ['I', 1, 'F', 5], ['N', 1, 'F', 3], ['Si', 1, 'Cl', 4], ['C', 1, 'S', 2], ['Br', 1, 'F', 3], ['O', 1, 'F', 2],
  ['P', 2, 'S', 5], ['Se', 1, 'O', 2], ['B', 1, 'F', 3], ['Cl', 1, 'O', 2], ['N', 2, 'O', 3],
  ['S', 1, 'Cl', 2], ['N', 2, 'F', 4], ['S', 2, 'Cl', 2], ['P', 1, 'Br', 3], ['N', 1, 'Cl', 3], ['C', 1, 'Br', 4], ['Si', 1, 'F', 4],
  ['Ge', 1, 'Cl', 4], ['Se', 1, 'F', 6], ['Te', 1, 'F', 6], ['I', 1, 'F', 7], ['Xe', 1, 'F', 2], ['Xe', 1, 'F', 6], ['Br', 1, 'F', 5],
  ['Cl', 1, 'F', 3], ['S', 1, 'F', 4], ['As', 2, 'O', 5], ['P', 1, 'I', 3], ['Si', 1, 'Br', 4], ['C', 1, 'I', 4], ['P', 1, 'F', 5],
];
const mf = ([a, na, b, nb]) => sub(`${a}${na > 1 ? na : ''}${b}${nb > 1 ? nb : ''}`);
const mname = ([a, na, b, nb]) => molecularName(a, na, b, nb);

const stylePrefixMeaning = {
  id: 'prefix-meaning', title: 'What a Greek prefix in a molecular name tells you',
  ladder: [
    'You need the naming rules for binary MOLECULAR (covalent) compounds: two nonmetals.',
    'Greek prefixes (mono-, di-, tri-, tetra-, penta-, hexa-) count atoms in the molecule.',
    'Prefixes are used only because two nonmetals can combine in several ratios; they say nothing about charge or shape.',
    'Roman numerals and ion charges belong to IONIC names, which never use Greek prefixes.',
    'A name tells you the formula, nothing about shape: you would need a Lewis structure for that.',
  ],
  gen(h, p) {
    const m = p ? MOLS.find((x) => x[0] === p.a && x[3] === p.nb && x[2] === p.b) : h.pick(MOLS.filter((x) => x[3] > 1));
    const [a, na, b, nb] = m;
    const name = mname(m);
    const WORD = { 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 10: 'ten' };
    const geo = { 3: 'trigonal pyramidal', 4: 'tetrahedral', 5: 'trigonal bipyramidal', 6: 'octahedral', 2: 'bent', 7: 'pentagonal bipyramidal', 10: 'tetrahedral' }[nb] ?? 'linear';
    const ide = el(b).name === 'oxygen' ? 'oxide' : `${el(b).name.replace(/ine$|ogen$|ur$|orus$|on$|ium$/, '')}ide`;
    return {
      stem: `In the name ${name}, the ${PREFIX[nb]}- prefix specifies`,
      right: na === 1
        ? `${el(a).name} is covalently bonded to ${WORD[nb]} ${el(b).name} atoms.`
        : `each molecule contains ${WORD[nb]} covalently bonded ${el(b).name} atoms.`,
      wrong: [
        `${el(a).name} has an oxidation state of +${nb}.`,
        `the geometry of the molecule is ${geo}.`,
        `${el(a).name}(${ROMAN[nb] ?? nb}) is ionically bonded to ${WORD[nb]} ${ide} ions.`,
        `the compound contains ${WORD[nb]} molecules of ${el(b).name}.`,
      ],
      explanation: `${cap(name)} (${mf(m)}) is a molecular compound of two nonmetals. In such names the Greek prefix just counts atoms: ${PREFIX[nb]}- = ${nb}, so each molecule has ${nb} ${el(b).name} atoms covalently bonded${na > 1 ? ` with ${na} ${el(a).name} atoms` : ` to the ${el(a).name} atom`}.\n\nIt does not give an oxidation state (that would be a Roman numeral in an ionic name), it says nothing about shape, and the compound is not ionic.`,
    };
  },
};

const styleMolName = {
  id: 'molecular-name', title: 'Name or formula of a binary molecular compound',
  ladder: [
    'You need the Greek prefixes 1-10 (mono, di, tri, tetra, penta, hexa, hepta, octa, nona, deca).',
    'Check the two elements: two nonmetals means a molecular compound, named with prefixes, never Roman numerals.',
    'The first element gets a prefix only if there is more than one; the second element always gets one and ends in -ide.',
    'Drop the a or o of a prefix before "oxide" (pentoxide, monoxide).',
  ],
  gen(h, p) {
    const m = p ? MOLS.find((x) => x[0] === p.a && x[1] === p.na && x[3] === p.nb && x[2] === p.b) : h.pick(MOLS);
    const [a, na, b, nb] = m;
    const toFormula = p ? p.dir === 'formula' : h.rng() < 0.4;
    const name = mname(m);
    if (toFormula) {
      const ionLike = { 'S,O': ['SO₃²⁻', 'SO₄²⁻'], 'N,O': ['NO₂⁻', 'NO₃⁻'], 'Cl,O': ['ClO₃⁻', 'ClO₄⁻'], 'C,O': ['CO₃²⁻'], 'Se,O': ['SeO₃²⁻'] }[`${a},${b}`] ?? [];
      return {
        stem: `What is the formula of ${name}?`,
        right: mf(m),
        wrong: [mf([a, na, b, nb === 1 ? 2 : nb - 1]), ...ionLike, mf([a, nb, b, na]), mf([a, na, b, nb + 1]), mf([a, na + 1, b, nb])].filter((x) => x !== mf(m)),
        explanation: `In a molecular name the prefixes ARE the subscripts: ${name} = ${na} ${el(a).name} and ${nb} ${el(b).name} → ${mf(m)}.\n\nIt is a neutral molecule, so it carries no charge: an ion with a similar formula (sulfite, sulfate, nitrate) is a different species.`,
      };
    }
    const q = (nb * ({ O: 2, S: 2, Se: 2, N: 3, P: 3 }[b] ?? 1)) / na;
    return {
      stem: `What is the correct name for ${mf(m)}?`,
      right: name,
      wrong: [
        `${el(a).name}(${ROMAN[Math.round(q)] ?? ROMAN[nb]}) ${name.split(' ')[1].replace(/^(mono|di|tri|tetra|tetr|penta|pent|hexa|hex|hepta|hept|octa|oct|nona|non|deca|dec)/, '')}`,
        `${el(a).name}(${ROMAN[nb] ?? nb}) ${name.split(' ')[1].replace(/^(mono|di|tri|tetra|tetr|penta|pent|hexa|hex|hepta|hept|octa|oct|nona|non|deca|dec)/, '')}`,
        `${na > 1 ? PREFIX[na] : ''}${el(a).name} ${name.split(' ')[1].replace(/^(mono|di|tri|tetra|tetr|penta|pent|hexa|hex|hepta|hept|octa|oct|nona|non|deca|dec)/, '')}`,
        `${na > 1 ? '' : 'mono'}${el(a).name} ${name.split(' ')[1]}`,
        molecularName(a, nb, b, na),
      ],
      explanation: `${mf(m)} is two nonmetals, so it is MOLECULAR and is named with Greek prefixes that count atoms: ${na > 1 ? `${PREFIX[na]}- for ${na} ${el(a).name}, ` : `no prefix for a single first atom, `}${PREFIX[nb]}- for ${nb} ${el(b).name}: ${name}.\n\nRoman numerals are only for ionic compounds of metals with more than one charge, and leaving out a prefix loses the ratio.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// T0-5 Acid nomenclature

const HALO = [['Cl', 'chlor'], ['Br', 'brom'], ['I', 'iod']];
// h = H atoms, x = central element, o = oxygens, s = name stem.
const ACIDS = [
  ...HALO.flatMap(([x, s]) => [
    { h: 1, x, o: 0, s, name: `hydro${s}ic acid`, binary: true },
    { h: 1, x, o: 1, s, name: `hypo${s}ous acid` }, { h: 1, x, o: 2, s, name: `${s}ous acid` },
    { h: 1, x, o: 3, s, name: `${s}ic acid` }, { h: 1, x, o: 4, s, name: `per${s}ic acid` },
  ]),
  { h: 1, x: 'N', o: 2, s: 'nitr', name: 'nitrous acid' }, { h: 1, x: 'N', o: 3, s: 'nitr', name: 'nitric acid' },
  { h: 2, x: 'S', o: 3, s: 'sulfur', name: 'sulfurous acid' }, { h: 2, x: 'S', o: 4, s: 'sulfur', name: 'sulfuric acid' }, { h: 2, x: 'S', o: 0, s: 'sulfur', name: 'hydrosulfuric acid', binary: true },
  { h: 3, x: 'P', o: 3, s: 'phosphor', name: 'phosphorous acid' }, { h: 3, x: 'P', o: 4, s: 'phosphor', name: 'phosphoric acid' },
  { h: 2, x: 'C', o: 3, s: 'carbon', name: 'carbonic acid' }, { h: 1, x: 'F', o: 0, s: 'fluor', name: 'hydrofluoric acid', binary: true },
].map((a) => ({ ...a, f: `H${a.h > 1 ? a.h : ''}${a.x}${a.o ? `O${a.o > 1 ? a.o : ''}` : ''}` }));
const acidF = (h, x, o) => `H${h > 1 ? h : ''}${x}${o ? `O${o > 1 ? o : ''}` : ''}`;
/** Real acids of the same element first, then formulas one oxygen or one hydrogen off. */
const familyF = (a) => [...ACIDS.filter((b) => b.x === a.x && b !== a).map((b) => b.f), acidF(a.h, a.x, a.o + 1), acidF(a.h, a.x, Math.max(0, a.o - 1)), acidF(a.h + 1, a.x, a.o), acidF(a.h, a.x, a.o + 2)].filter((f) => f !== a.f);
const familyN = (a) => [...ACIDS.filter((b) => b.x === a.x && b !== a).map((b) => b.name), `${a.s}ic acid`, `${a.s}ous acid`, `hydro${a.s}ic acid`, `per${a.s}ic acid`, `hypo${a.s}ous acid`].filter((n) => n !== a.name);
const styleAcid = {
  id: 'acid-name', title: 'Name or formula of an acid',
  ladder: [
    'You need the acid naming rules and the polyatomic ions they come from.',
    'Binary acids (H + one other element, no oxygen): hydro- + stem + -ic acid.',
    'Oxoacids come from an oxoanion: -ate ion → -ic acid; -ite ion → -ous acid. Per-…-ate and hypo-…-ite keep their prefixes.',
    'Work backwards when given a name: find the ion first (iodate = IO₃⁻), then add enough H⁺ to make it neutral.',
  ],
  gen(h, p) {
    const a = p ? ACIDS.find((x) => x.name === p.name) : h.pick(ACIDS);
    const toFormula = p ? p.dir === 'formula' : h.rng() < 0.5;
    const aq = p?.aq ?? h.rng() < 0.5;
    const F = (f) => `${sub(f)}${aq ? '(aq)' : ''}`;
    const why = a.binary
      ? `${cap(a.name)} has the hydro- prefix, so it is a BINARY acid: hydrogen and a single other element, no oxygen.`
      : `${cap(a.name)} ends in ${/ous acid$/.test(a.name) ? '-ous, so it comes from an -ite ion' : '-ic without hydro-, so it comes from an -ate ion'}; add H⁺ to that ion until it is neutral.`;
    if (toFormula) {
      return {
        stem: `What is the formula of ${a.name}?`, right: F(a.f), wrong: familyF(a).map(F),
        explanation: `${why}\n${a.name} → ${sub(a.f)}.\n\nThe other choices are the other acids of the same element: one oxygen more or fewer changes -ic/-ous and adds per-/hypo-.`,
      };
    }
    return {
      stem: `What is the name of ${F(a.f)}?`, right: a.name, wrong: familyN(a),
      explanation: `${sub(a.f)}: ${a.binary ? 'hydrogen plus a single element (no oxygen) is a binary acid, named hydro-…-ic acid' : 'an oxoacid; name the oxoanion it contains, then change -ate to -ic or -ite to -ous'}.\n${sub(a.f)} is ${a.name}.\n\nCount the oxygens carefully: the halogen series runs hypo-…-ous (1 O), -ous (2), -ic (3), per-…-ic (4).`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// T0-6 Density

const METALS = [['aluminum', 2.70], ['zinc', 7.14], ['iron', 7.87], ['copper', 8.96], ['nickel', 8.91], ['tin', 7.31], ['titanium', 4.51], ['magnesium', 1.74], ['silver', 10.5], ['lead', 11.3], ['an unknown metal', null]];
const styleDisplacement = {
  id: 'displacement-density', title: 'Density of an irregular solid by water displacement',
  ladder: [
    'You need the definition of density (mass ÷ volume) and that 1 mL = 1 cm³.',
    'The volume of the solid is the volume of water it pushes up: final reading − initial reading.',
    'Do NOT use the final reading alone or the starting volume of water.',
    'Divide the mass by the volume of the solid only; check the answer is a sensible metal density (about 2-20 g·cm⁻³).',
  ],
  gen(h, p) {
    let n, mass, v0, v1, what;
    if (p) ({ n, mass, v0, v1, what } = p);
    else {
      const [name, d] = h.pick(METALS);
      const dd = d ?? Number((3 + h.rng() * 8).toFixed(2));
      n = h.pick(['Twenty', 'Twelve', 'Fifteen', 'Ten', 'Eight', 'Several']);
      const vm = Number((1.5 + h.rng() * 6).toFixed(2));
      v0 = Number((5 + h.rng() * 15).toFixed(2));
      v1 = Number((v0 + vm).toFixed(2));
      mass = Number((dd * vm).toFixed(3));
      what = name;
    }
    const vm = v1 - v0;
    const right = mass / vm;
    const unit = 'g·cm⁻³';
    return {
      stem: `${n} irregular pieces of ${what === 'an unknown metal' || !what ? 'an unknown metal' : what} have a collective mass of ${fx(mass, 3)} g. When carefully placed in a graduated cylinder that originally contained ${fx(v0, 2)} mL of water, the final volume read ${fx(v1, 2)} mL. What is the density of the metal (in ${unit})?`,
      right: `${sf(right, 3)} ${unit}`,
      wrong: [`${sf(mass / v1, 3)} ${unit}`, `${sf(mass / v0, 3)} ${unit}`, `${sf(mass * vm, 3)} ${unit}`, `${sf(vm / mass, 3)} ${unit}`],
      explanation: `Volume of the metal = ${fx(v1, 2)} mL − ${fx(v0, 2)} mL = ${fx(vm, 2)} mL = ${fx(vm, 2)} cm³.\nDensity = ${fx(mass, 3)} g ÷ ${fx(vm, 2)} cm³ = ${sf(right, 3)} ${unit}.\n\nUsing the final volume (water + metal) or the starting volume of water gives the wrong volume; multiplying mass by volume is not density.`,
    };
  },
};

const NANO = [['palladium', 12.0], ['gold', 19.3], ['silver', 10.5], ['platinum', 21.4], ['iron oxide', 5.24], ['titanium dioxide', 4.23], ['copper', 8.96]];
const styleMassFromDensity = {
  id: 'mass-from-density', title: 'Mass or volume of a tiny particle from its density',
  ladder: [
    'You need the definition of density, d = m/V.',
    'Rearrange BEFORE substituting: m = d × V, or V = m / d.',
    'Keep the powers of ten together: multiply the numbers, then add the exponents (divide: subtract them).',
    'Check: a nanoparticle has an extremely small mass and volume, and the units must cancel to g or cm³.',
  ],
  gen(h, p) {
    const [name, d] = p ? NANO.find((x) => x[0] === p.name) : h.pick(NANO);
    const askVolume = p ? false : h.rng() < 0.4;
    const e = p ? -21 : -h.int(18, 22);
    const mant = p ? p.v : Number((1.1 + h.rng() * 8.5).toFixed(2));
    const v = mant * 10 ** e;
    if (askVolume) {
      const m = Number((d * v).toPrecision(3));
      return {
        stem: `A ${name} nanoparticle has a density of ${fx(d, d < 10 ? 2 : 1)} g·cm⁻³ and a mass of ${sci(m, 3)} g. What is its volume?`,
        right: `${sci(m / d, 3)} cm³`, wrong: [`${sci(m * d, 3)} cm³`, `${sci(d / m, 3)} cm³`, `${sci((m / d) * 1e3, 3)} cm³`, `${sci((m / d) / 1e3, 3)} cm³`],
        explanation: `V = m / d = ${sci(m, 3)} g ÷ ${d} g·cm⁻³ = ${sci(m / d, 3)} cm³.\n\nMultiplying by the density, or dividing the density by the mass, gives the wrong units.`,
      };
    }
    const right = d * v;
    return {
      stem: `If a ${name} nanoparticle has a density of ${fx(d, d < 10 ? 2 : 1)} g·cm⁻³, what is the mass of a nanoparticle with a volume of ${sci(v, 3)} cm³?`,
      right: `${sci(right, 3)} g`, wrong: [`${sci(v / d, 3)} g`, `${sci((d / mant) * 10 ** e, 3)} g`, `${sci(right * 100, 3)} g`, `${sci(right / 100, 3)} g`, `${sci((d / v) * 10 ** (2 * e), 3)} g`],
      explanation: `m = d × V = ${d} g·cm⁻³ × ${sci(v, 3)} cm³ = ${sci(right, 3)} g.\n\nThe cm³ cancel and leave grams. Dividing V by d (or d by V) is the inverted form of the equation.`,
    };
  },
};

const PAIRS = [[['aluminum', '2.7'], ['copper', '9.0']], [['magnesium', '1.7'], ['lead', '11.3']], [['ice', '0.92'], ['iron', '7.9']], [['ethanol', '0.79'], ['mercury', '13.6']], [['titanium', '4.5'], ['gold', '19.3']], [['water', '1.0'], ['glycerol', '1.26']],
  [['zinc', '7.1'], ['silver', '10.5']], [['olive oil', '0.92'], ['honey', '1.42']], [['cork', '0.24'], ['oak', '0.75']], [['tin', '7.3'], ['platinum', '21.4']], [['acetone', '0.79'], ['chloroform', '1.49']], [['granite', '2.7'], ['nickel', '8.9']]];
const AMTS = [[1.0, 5.0], [2.0, 4.0], [1.0, 3.0], [2.0, 10.0], [5.0, 20.0], [1.5, 6.0]];
const styleCompareDensity = {
  id: 'compare-density', title: 'Which sample has the largest (or smallest) volume or mass?',
  ladder: [
    'You need the definition of density and the rearranged forms V = m/d and m = d × V.',
    'Do not compute everything blindly: compare the samples using the rearranged equation.',
    'For equal masses, the LESS dense substance takes up MORE volume.',
    'Then compare the masses: a larger mass of the same substance has a larger volume.',
    'If the comparison is close, work out m/d (or d × V) for the two strongest candidates and compare the numbers.',
  ],
  gen(h, p) {
    const [[a, dsa], [b, dsb]] = p ? PAIRS[0] : h.pick(PAIRS);
    const da = Number(dsa), db = Number(dsb);
    const ask = p ? 'largest volume' : h.pick(['largest volume', 'smallest volume', 'largest mass', 'smallest mass']);
    const qty = p ? [1.0, 5.0] : h.pick(AMTS);
    const samples = ask.includes('volume')
      ? [[a, qty[0], qty[0] / da], [a, qty[1], qty[1] / da], [b, qty[0], qty[0] / db], [b, qty[1], qty[1] / db]].map(([s, x, val]) => ({ text: `${fx(x, 1)} g ${s}`, val }))
      : [[a, qty[0], qty[0] * da], [a, qty[1], qty[1] * da], [b, qty[0], qty[0] * db], [b, qty[1], qty[1] * db]].map(([s, x, val]) => ({ text: `${fx(x, 1)} cm³ of ${s}`, val }));
    const best = ask.startsWith('largest') ? samples.reduce((x, y) => (y.val > x.val ? y : x)) : samples.reduce((x, y) => (y.val < x.val ? y : x));
    return {
      stem: `Which sample has the ${ask}?\nDensities: ${a}, ${dsa} g·cm⁻³; ${b}, ${dsb} g·cm⁻³`,
      right: best.text, wrong: samples.filter((s) => s !== best).map((s) => s.text),
      explanation: ask.includes('volume')
        ? `V = m/d. The ${ask.startsWith('largest') ? 'larger' : 'smaller'} mass of the ${ask.startsWith('largest') ? 'LESS' : 'MORE'} dense substance gives the ${ask}: ${best.text} (${sf(best.val, 2)} cm³).\n\nA dense substance packs its mass into a small volume.`
        : `m = d × V. The ${ask.startsWith('largest') ? 'larger' : 'smaller'} volume of the ${ask.startsWith('largest') ? 'MORE' : 'LESS'} dense substance gives the ${ask}: ${best.text} (${sf(best.val, 2)} g).`,
    };
  },
};

// ------------------------------------------------------------------------------------------------
// T0-7 Classification of matter (particle pictures described in words)

const BOX = {
  element1: 'separate single atoms, all of one kind',
  element2: 'pairs of identical atoms bonded together (like O₂), all the same',
  compound: 'identical particles, each one made of two different kinds of atoms bonded together',
  compound3: 'identical particles, each one dark atom bonded to two light atoms',
  mixEl: 'single dark atoms and single light atoms scattered together, not bonded to each other',
  mixCmp: 'two different kinds of molecules (one kind made of two dark atoms, the other of a dark and a light atom) evenly scattered',
  mixElCmp: 'single dark atoms evenly scattered among molecules made of one dark and one light atom',
  hetero: 'molecules of one dark and one light atom moving freely above a packed layer of dark atoms sitting together at the bottom',
  hetero2: 'light atoms spread through the top half and a tight cluster of dark atoms in one corner, not mixed',
  element4: 'groups of four identical atoms bonded together (like P₄), all the same',
  compoundB: 'identical particles, each one two light atoms bonded to a dark atom',
  compoundC: 'identical particles, each one made of three different kinds of atoms bonded together',
  mix2El: 'molecules made of two dark atoms mixed evenly with molecules made of two light atoms, the two kinds not bonded to each other',
  heteroLayers: 'two separate layers: molecules of one kind packed in the bottom layer and a different kind of molecule above them',
  mixGas: 'single light atoms evenly scattered among molecules made of two dark atoms',
};
const KIND = {
  element1: 'element', element2: 'element', compound: 'compound', compound3: 'compound', mixEl: 'homogeneous mixture', mixCmp: 'homogeneous mixture',
  mixElCmp: 'homogeneous mixture', hetero: 'heterogeneous mixture', hetero2: 'heterogeneous mixture',
  element4: 'element', compoundB: 'compound', compoundC: 'compound', mix2El: 'homogeneous mixture', heteroLayers: 'heterogeneous mixture', mixGas: 'homogeneous mixture',
};
const short = { element: 'element', compound: 'compound', 'homogeneous mixture': 'mixture', 'heterogeneous mixture': 'mixture' };

// Particle pictures, drawn the way the guide draws them: dark and open circles, bonded atoms touching.
const a = (dx, dy, fill) => ({ dx, dy, r: 6, fill });
const SP = {
  D: { parts: [a(0, 0, 'dark')] }, L: { parts: [a(0, 0, 'light')] }, G: { parts: [a(0, 0, 'grey')] },
  D2: { parts: [a(-5, 0, 'dark'), a(5, 0, 'dark')] }, L2: { parts: [a(-5, 0, 'light'), a(5, 0, 'light')] },
  D3: { parts: [a(-5, 4, 'dark'), a(5, 4, 'dark'), a(0, -5, 'dark')] },
  D3b: { parts: [a(-5, -4, 'dark'), a(5, -4, 'dark'), a(0, 5, 'dark')] },
  D4: { parts: [a(-6.4, -6.4, 'dark'), a(6.4, -6.4, 'dark'), a(-6.4, 6.4, 'dark'), a(6.4, 6.4, 'dark')] },
  DL: { parts: [a(-4, 3, 'dark'), a(4, -3, 'light')] }, DLb: { parts: [a(4, 3, 'dark'), a(-4, -3, 'light')] },
  DL2: { parts: [a(7, 4, 'light'), a(-7, 4, 'light'), a(0, -4, 'dark')] },
  LDL: { parts: [a(-11, 0, 'light'), a(11, 0, 'light'), a(0, 0, 'dark')] },
  DLG: { parts: [a(-10, 3, 'light'), a(10, 3, 'grey'), a(0, -2, 'dark')] },
};
const bottomRow = (n, y, x0, dx = 12) => Array.from({ length: n }, (_, i) => ({ sp: 'D', x: x0 + i * dx, y }));
const SPEC = {
  element1: { items: [['D', 6]] }, element2: { items: [['D2', 4]] }, element4: { items: [['D4', 3]] },
  compound: { items: [['DL', 3], ['DLb', 2]] }, compound3: { items: [['DL2', 4]] }, compoundB: { items: [['LDL', 3]] }, compoundC: { items: [['DLG', 3]] },
  mixEl: { items: [['D', 4], ['L', 4]] }, mixCmp: { items: [['D2', 3], ['DL', 3]] }, mixElCmp: { items: [['D', 4], ['DL', 3]] },
  mix2El: { items: [['D2', 3], ['L2', 3]] }, mixGas: { items: [['L', 5], ['D2', 3]] }, mix2Cmp: { items: [['DL', 3], ['DL2', 3]] },
  hetero: { items: [['DL', 2], ['DLb', 2]], at: [[24, 18], [84, 16], [30, 50], [88, 46]], solid: [...bottomRow(6, 92, 44), ...bottomRow(5, 80, 50)] },
  hetero2: { items: [['L', 5]], at: [[20, 16], [58, 12], [96, 20], [38, 40], [80, 38]], solid: [...bottomRow(3, 92, 14), ...bottomRow(2, 80, 20), ...bottomRow(1, 68, 26)] },
  heteroLayers: { items: [['DL', 5], ['L2', 3]], at: [[14, 92], [36, 92], [58, 92], [80, 92], [102, 92], [24, 30], [62, 22], [94, 40]] },
};
/** A one-box particle picture for a styled box key (or an explicit spec). */
const boxFig = (spec, label) => {
  const s = typeof spec === 'string' ? SPEC[spec] : spec;
  const used = new Set([...s.items.map(([k]) => k), ...(s.solid ?? []).map((x) => x.sp)]);
  return {
    kind: 'particles', W: 120, H: 104,
    species: Object.fromEntries([...used].map((k) => [k, SP[k]])),
    boxes: [{ ...(label && { label }), items: s.items.map(([sp, n]) => ({ sp, n })), ...(s.at && { at: s.at }), ...(s.solid && { solid: s.solid }) }],
  };
};

const styleClassify3 = {
  id: 'classify-three', title: 'Classify three particle pictures as element, compound or mixture',
  ladder: [
    'You need the definitions of element, compound and mixture at the particle level.',
    'One kind of atom only (single or bonded together) = an element.',
    'Every particle identical AND made of two or more kinds of atoms bonded together = a compound.',
    'Two or more different kinds of particles not bonded to each other = a mixture.',
    'Classify each sample on its own first, then find the choice whose order matches I, II, III.',
  ],
  gen(h, p) {
    const pick = p ? p.boxes : [h.pick(['element1', 'element2', 'element4']), h.pick(['mixEl', 'mixCmp', 'mixElCmp', 'mix2El', 'mixGas']), h.pick(['compound', 'compound3', 'compoundB', 'compoundC'])];
    const order = p ? pick : shuffled(h, pick);
    const labels = order.map((k) => short[KIND[k]]);
    const perm = [[0, 1, 2], [0, 2, 1], [2, 1, 0], [1, 0, 2], [1, 2, 0], [2, 0, 1]];
    const names = ['element', 'compound', 'mixture'];
    const rightStr = labels.join(' · ');
    const wrong = perm.map((pp) => pp.map((i) => names[i]).join(' · ')).filter((s) => s !== rightStr);
    return {
      stem: `Three samples are described at the particle level.\nI: ${BOX[order[0]]}.\nII: ${BOX[order[1]]}.\nIII: ${BOX[order[2]]}.\nWhat are the correct classifications for I, II and III?`,
      figure: { kind: 'panels', items: order.map((k, i) => ({ fig: boxFig(k), label: ['I', 'II', 'III'][i] })) },
      right: rightStr, wrong: pickN(h, wrong, 4),
      explanation: `${order.map((k, i) => `${['I', 'II', 'III'][i]}: ${BOX[k]} → ${short[KIND[k]]}.`).join('\n')}\n\nAtoms of one kind, even bonded in pairs, are an element; bonded atoms of DIFFERENT kinds in identical particles are a compound; different particles that are not bonded together are a mixture.`,
    };
  },
};

BOX.mix2Cmp = 'two kinds of molecules evenly mixed: one kind is a dark atom bonded to a light atom, the other is a dark atom bonded to two light atoms';
KIND.mix2Cmp = 'homogeneous mixture';
const TAGS = {
  element1: { pure: 'element', mol: false }, element2: { pure: 'element', mol: true }, element4: { pure: 'element', mol: true },
  compound: { pure: 'compound', mol: true }, compound3: { pure: 'compound', mol: true }, compoundB: { pure: 'compound', mol: true }, compoundC: { pure: 'compound', mol: true },
  mixEl: { mix: 'homo', comp: '2el' }, mixCmp: { mix: 'homo', comp: 'el+cmp' }, mixElCmp: { mix: 'homo', comp: 'el+cmp' }, mix2El: { mix: 'homo', comp: '2el' },
  mixGas: { mix: 'homo', comp: '2el' }, mix2Cmp: { mix: 'homo', comp: '2cmp' }, hetero: { mix: 'hetero', comp: 'el+cmp' }, hetero2: { mix: 'hetero', comp: '2el' },
  heteroLayers: { mix: 'hetero', comp: null },
};
const TARGETS = [
  ['a heterogeneous mixture', (t) => t.mix === 'hetero'], ['a solution (a homogeneous mixture)', (t) => t.mix === 'homo'],
  ['a pure compound', (t) => t.pure === 'compound'], ['an element', (t) => t.pure === 'element'],
  ['a mixture of two elements', (t) => t.comp === '2el'], ['a mixture of an element and a compound', (t) => t.comp === 'el+cmp'],
  ['a mixture of two compounds', (t) => t.comp === '2cmp'], ['an element that exists as molecules', (t) => t.pure === 'element' && t.mol],
  ['a pure substance', (t) => !!t.pure],
];
const COMP = { '2el': 'two elements', 'el+cmp': 'an element and a compound', '2cmp': 'two compounds' };
function describeBox(k) {
  const t = TAGS[k];
  if (t.pure) return `a pure ${t.pure} made of ${t.mol ? 'molecules' : 'single atoms'}`;
  return `a ${t.mix === 'homo' ? 'homogeneous' : 'heterogeneous'} mixture${t.comp ? ` of ${COMP[t.comp]}` : ''}`;
}
const styleWhichBox = {
  id: 'which-box', title: 'Which particle picture shows a given kind of matter?',
  ladder: [
    'You need the particle-level definitions: element, compound, homogeneous mixture (solution), heterogeneous mixture.',
    'Decide first whether the target is a pure substance (one kind of particle) or a mixture (two or more kinds).',
    'For a mixture, ask whether the particles are evenly spread (homogeneous, a solution) or separated into regions (heterogeneous).',
    'An element can be single atoms or molecules of ONE kind of atom; a compound has two kinds of atoms bonded in every particle.',
    'Classify all four samples, then pick the one that matches what is asked.',
  ],
  gen(h, p) {
    const [wording, test] = p ? TARGETS.find((t) => t[0] === p.target) : h.pick(TARGETS);
    const keys = Object.keys(TAGS);
    const yes = keys.filter((k) => test(TAGS[k])), no = keys.filter((k) => !test(TAGS[k]));
    if (!yes.length || no.length < 3) return null;
    const right = h.pick(yes);
    const others = pickN(h, no, 3);
    return {
      stem: `Which sample represents ${wording}?`,
      right: cap(BOX[right]), wrong: others.map((k) => cap(BOX[k])),
      choiceFigs: Object.fromEntries([right, ...others].map((k) => [cap(BOX[k]), boxFig(k)])),
      explanation: `${cap(BOX[right])}: that is ${describeBox(right)}.\n${others.map((k) => `${cap(BOX[k])}: ${describeBox(k)}.`).join('\n')}\n\nA solution has two or more kinds of particles spread evenly; a heterogeneous mixture has regions that differ (a settled layer, a separate cluster). Atoms of one kind, even bonded into molecules, are an element.`,
    };
  },
};

// ------------------------------------------------------------------------------------------------

// ------------------------------------------------------------------------------------------------
// Data the clone blocks below draw from (ACS-FOUNDATION-PLAN.md section 5): each pool holds only values that keep the
// guide item's method, number of steps and trap.

const MU = 'µ';
const SUPCH = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const supInt = (s) => Number(String(s).replace(/⁻/g, '-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (c) => SUPCH.indexOf(c)));
const sci10 = (mant, e) => `${mant}×10${supDigits(e)}`;

// SQ-1: a constant in J·s. (The product hc in J·m and the dipole moment of water in C·m were left out: their extra words
// score under the 0.6 frame gate in acsFinal.test.js.)
const PRODUCT_UNITS = {
  "Planck's constant": { m: '6.626', e: -34, u1: 'J', u2: 's' },
  'The reduced Planck constant': { m: '1.055', e: -34, u1: 'J', u2: 's' },
};
const FIRST_PREFIX = { k: -3, G: -9 };

// PQ-1: a speed in m·s⁻¹ and a target with a length prefix and a time prefix.
const SPEEDS = {
  'The speed of light': { m: '3.0', e: 8 },
  'The speed of sound': { m: '3.43', e: 2 },
  'The speed of Earth': { m: '2.98', e: 4 },
  'The speed of a jet': { m: '2.5', e: 2 },
};
const SPEED_TARGETS = [`nm·ms⁻¹`, `${MU}m·ms⁻¹`, `nm·${MU}s⁻¹`, `km·${MU}s⁻¹`, `cm·ms⁻¹`];
const LEN_PRE = { n: -9, [MU]: -6, c: -2, k: 3 };
const TIME_PRE = { m: -3, [MU]: -6 };

// PQ-2: gas densities in kg·m⁻³ at 0 °C and 1 atm, three significant figures.
const GAS_DENSITY = { helium: '0.164', air: '1.20', 'carbon dioxide gas': '1.84', 'nitrogen gas': '1.25', 'oxygen gas': '1.43', 'argon gas': '1.78', 'chlorine gas': '3.21', 'neon gas': '0.900', methane: '0.717', 'ammonia gas': '0.771', 'krypton gas': '3.75', 'hydrogen gas': '0.0899' };

// PQ-4: the difference of the two masses, to four decimal places, always rounding to a number that ends in zero.
const DIFF_TAILS = ['1.2980', '2.4020', '0.8970', '3.1020', '1.7980', '2.6980', '4.0020', '1.9020', '3.5980', '2.1020'];

// Ionic naming (SQ-3, PQ-5, PQ-6, PQ-7).
const nameInfo = new Map();
const nameLine = (c, a, name) => { const s = `${fml(c, a)}, ${name}`; nameInfo.set(s, { c, a }); return s; };
const crossPairs = (cs, as) => cs.flatMap((c) => as.map((a) => [c, a]));
const noHydrogen = (a) => !/hydrogen/.test(a.name);
const OXO = POLY.filter((a) => /(ate|ite)$/.test(a.name) && noHydrogen(a));
const ATE_ITE = OXO.filter((a) => ['nitrate', 'nitrite', 'sulfate', 'sulfite', 'chlorate', 'chlorite'].includes(a.name));
const otherNumeral = (c) => { const o = VAR_CAT.find((x) => x.f === c.f && x.q !== c.q); return ROMAN[o ? o.q : c.q + 1]; };
const NAMES = {
  correctMainOxo: crossPairs(MAIN_CAT, OXO).map(([c, a]) => nameLine(c, a, goodName(c, a))),
  noNumeral: crossPairs(VAR_CAT, OXO).map(([c, a]) => nameLine(c, a, `${c.name} ${a.name}`)),
  ateIteSwap: crossPairs(MAIN_CAT, ATE_ITE).map(([c, a]) => nameLine(c, a, `${c.name} ${SWAP[a.name]}`)),
  wrongNumeralOxo: crossPairs(VAR_CAT, OXO).map(([c, a]) => nameLine(c, a, `${c.name}(${otherNumeral(c)}) ${a.name}`)),
  wrongNumeralAny: crossPairs(VAR_CAT, ANIONS.filter(noHydrogen)).map(([c, a]) => nameLine(c, a, `${c.name}(${otherNumeral(c)}) ${a.name}`)),
  correctVarAny: crossPairs(VAR_CAT, ANIONS.filter(noHydrogen)).map(([c, a]) => nameLine(c, a, goodName(c, a))),
  correctMainPoly: crossPairs(MAIN_CAT, POLY.filter(noHydrogen)).map(([c, a]) => nameLine(c, a, goodName(c, a))),
  correctMainMono: crossPairs(MAIN_CAT, MONO).map(([c, a]) => nameLine(c, a, goodName(c, a))),
};
const distinctFormulas = (list) => new Set(list.map((s) => fml(nameInfo.get(s).c, nameInfo.get(s).a))).size === list.length;
const checkLines = (list) => list.map((s) => {
  const { c, a } = nameInfo.get(s);
  const good = goodName(c, a);
  return `${fml(c, a)}: ${a.name} is ${-a.q}−, so each metal ion is ${c.q}+ and the correct name is ${good}. ${s.endsWith(`, ${good}`) ? 'The name given is right.' : 'The name given is wrong.'}`;
}).join('\n');
// PQ-5: a variable-charge metal with a polyatomic ion, subscripts on both ions, and the cation subscript not equal to the charge.
const TI_FORMULAS = new Map();
for (const [c, a] of crossPairs(VAR_CAT, OXO.filter((x) => x.name !== 'dichromate' && x.name !== 'acetate' && x.name !== 'perchlorate'))) {
  const { nc, na } = ionCountsOf(c, a);
  if (nc > 1 && na > 1 && nc !== c.q) TI_FORMULAS.set(sub(ionicFormula(c, a)), [c, a]);
}
// PQ-6.
const ODD_NAMES = ODD.map((a) => a.name);
const oddAnion = (name) => ODD.find((x) => x.name === name);
const oddCat = (name) => ODD_CATS.find((x) => x.name === name);

// PQ-8 and PQ-9.
const ROOT_OF = { O: 'oxide', S: 'sulfide', Cl: 'chloride', F: 'fluoride', Br: 'bromide', I: 'iodide', N: 'nitride', P: 'phosphide', Se: 'selenide' };
const ONE_CENTRAL = MOLS.filter((m) => m[1] === 1 && m[3] > 1 && m[3] <= 7);
const NAME_TO_MOL = new Map(MOLS.map((m) => [mname(m), m]));
const TWO_CENTRAL = MOLS.filter((m) => m[1] > 1 && m[1] !== m[3] && m[3] <= 7);
const FORMULA_NAMES = ['sulfur dioxide', 'sulfur trioxide', 'nitrogen dioxide', 'chlorine dioxide'];
const ION_LIKE = { 'S,O': ['SO₃²⁻', 'SO₄²⁻'], 'N,O': ['NO₂⁻', 'NO₃⁻'], 'Cl,O': ['ClO₃⁻', 'ClO₄⁻'] };
const WORD_NUM = { 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven' };
const GEOMETRY = { 3: 'trigonal pyramidal', 4: 'tetrahedral', 5: 'trigonal bipyramidal', 6: 'octahedral', 2: 'bent', 7: 'pentagonal bipyramidal' };

// Acids (SQ-5, PQ-10, PQ-11): the halogen oxoacid series.
const HALO_OXO = ACIDS.filter((a) => ['Cl', 'Br', 'I'].includes(a.x) && !a.binary);
const HALO_BINARY = ACIDS.filter((a) => ['Cl', 'Br', 'I'].includes(a.x) && a.binary);
const oxoSeries = (x) => HALO_OXO.filter((a) => a.x === x).sort((p, q) => p.o - q.o);
const acidByName = (name) => ACIDS.find((a) => a.name === name);
const acidByAqFormula = (s) => HALO_OXO.find((a) => `${sub(a.f)}(aq)` === s);

// Density (SQ-6, PQ-12, PQ-13).
const DENSITY_PAIRS = Object.fromEntries(PAIRS.map(([[a, da], [b, db]]) => [a, { da, b, db }]));
const NANO_D = Object.fromEntries(NANO.map(([n, d]) => [n, d.toFixed(d < 10 ? 2 : 1)]));

// Classification (SQ-7, PQ-14, PQ-15): the particle descriptions, as the guide words them.
const plain = (k) => BOX[k].replace(/ \(like [^)]*\)/, '');
const BOXES = {
  element: ['element1', 'element2', 'element4'].map(plain),
  mixture: ['mixEl', 'mixCmp', 'mixElCmp', 'mix2El', 'mixGas', 'mix2Cmp'].map(plain),
  compound: ['compound', 'compound3', 'compoundB', 'compoundC'].map(plain),
  hetero: ['hetero', 'hetero2', 'heteroLayers'].map((k) => cap(plain(k))),
  homogeneous: ['mixEl', 'mixCmp', 'mixElCmp', 'mix2El', 'mixGas', 'mix2Cmp'].map((k) => cap(plain(k))),
};
const GUIDE_LIGHT_SOLUTION = 'Light atoms evenly scattered among molecules made of one dark and one light atom';

export const TOPICS_T0 = [
  {
    id: 't0-units', acs: 0, sq: 'SQ-1', title: 'Metric prefixes and unit conversions', sections: ['1-5', '1-7'],
    styles: [styleUnits, styleGiven],
    items: [
      { ref: 'SQ-1', stem: "Planck's constant is 6.626×10⁻³⁴ J·s. What is this value in kJ·µs?", choices: ['6.626×10⁻⁴⁰ kJ·µs', '6.626×10⁻³⁷ kJ·µs', '6.626×10⁻³⁴ kJ·µs', '6.626×10⁻³¹ kJ·µs'], answer: 'D',
        clone: {
          frame: '{what} is {v} {unit}. What is this value in {to}?',
          slots: {
            what: { pool: Object.keys(PRODUCT_UNITS), why: 'Planck constant or the reduced Planck constant, both in J·s: the same two-prefix conversion, one unit to a bigger prefix and one to micro.' },
            v: { from: (v) => sci10(PRODUCT_UNITS[v.what].m, PRODUCT_UNITS[v.what].e), why: 'The printed value of that constant.' },
            unit: { from: (v) => `${PRODUCT_UNITS[v.what].u1}·${PRODUCT_UNITS[v.what].u2}`, why: 'The units of that constant.' },
            to: { from: (v) => `${v.pre}${PRODUCT_UNITS[v.what].u1}·${MU}${PRODUCT_UNITS[v.what].u2}`, why: 'The first unit goes to a thousand-times-bigger prefix (kilo or giga) and the second to micro, as in the guide; mega is left out because then inverting both units lands on the right answer.' },
            pre: { pool: ['k', 'G'], choice: true, why: 'The first prefix, kilo (as in the guide) or giga.' },
          },
          guide: { what: "Planck's constant", v: '6.626×10⁻³⁴', unit: 'J·s', to: `kJ·${MU}s`, pre: 'k' },
          solve: (v) => {
            const q = PRODUCT_UNITS[v.what], a = FIRST_PREFIX[v.pre];
            const out = (x) => `${sci10(q.m, q.e + x)} ${v.to}`;
            return {
              right: out(a + 6),
              wrong: [out(a - 3), out(-a - 6), out(a + 3)],
              explanation: `Convert each unit on its own.\n${q.u1} → ${v.pre}${q.u1}: the number gets ${10 ** -a} times smaller (×10${supDigits(a)}).\n${q.u2} → ${MU}${q.u2}: the number gets 10⁶ times bigger (×10⁶).\n${v.what} = ${v.v} ${v.unit} = ${sci10(q.m, q.e + a + 6)} ${v.to}.\n\nThe wrong choices invert both conversions, or read ${MU} as 10⁻³ (milli), with the first conversion in either direction.`,
            };
          },
        },
        style: 'prefix-compound', p: { what: "Planck's constant", to: ['k', 'µ'] } },
      { ref: 'PQ-1', stem: 'The speed of light is 3.0×10⁸ m·s⁻¹. What is this speed in nm·ms⁻¹?', choices: ['3.0×10⁻⁴ nm·ms⁻¹', '3.0×10² nm·ms⁻¹', '3.0×10¹⁴ nm·ms⁻¹', '3.0×10²⁰ nm·ms⁻¹'], answer: 'C',
        clone: {
          frame: '{what} is {v} m·s⁻¹. What is this speed in {to}?',
          slots: {
            what: { pool: Object.keys(SPEEDS), why: 'Any speed in m·s⁻¹, named in three words like the guide: the same two prefixes, one on a numerator unit and one on a denominator unit.' },
            v: { from: (v) => sci10(SPEEDS[v.what].m, SPEEDS[v.what].e), why: 'The printed value of that speed.' },
            to: { pool: SPEED_TARGETS, why: 'A length prefix on the metre and a time prefix on the second, so one conversion goes with the numerator and one with the denominator. Pairs where inverting one unit gives the same result as inverting the other are left out.' },
          },
          guide: { what: 'The speed of light', v: '3.0×10⁸', to: 'nm·ms⁻¹' },
          solve: (v) => {
            const q = SPEEDS[v.what];
            const [lp, tp] = v.to.split('·');
            const L = -LEN_PRE[lp[0]], T = TIME_PRE[tp[0]];
            const out = (x) => `${sci10(q.m, q.e + x)} ${v.to}`;
            return {
              right: out(L + T),
              wrong: [out(-L + T), out(-L - T), out(L - T)],
              explanation: `Convert each unit on its own.\nm → ${lp[0]}m: multiply the number by 10${supDigits(L)}.\ns⁻¹ → ${tp[0]}s⁻¹: the second is in the denominator, so its factor goes the other way: multiply by 10${supDigits(T)}.\n${v.what} = ${v.v} m·s⁻¹ = ${sci10(q.m, q.e + L + T)} ${v.to}.\n\nThe wrong choices invert the length conversion, both conversions, or only the time conversion.`,
            };
          },
        },
        style: 'prefix-compound', p: { what: 'The speed of light', to: ['n', 'm'] } },
      { ref: 'PQ-2', stem: 'The density of helium is 0.164 kg·m⁻³. What is this density in lb·ft⁻³? 1 kg = 2.20 lb and 1 m = 3.28 ft', choices: ['0.0102 lb·ft⁻³', '0.110 lb·ft⁻³', '1.18 lb·ft⁻³', '12.7 lb·ft⁻³'], answer: 'A',
        clone: {
          frame: 'The density of {what} is {v} kg·m⁻³. What is this density in lb·ft⁻³? 1 kg = 2.20 lb and 1 m = 3.28 ft',
          slots: {
            what: { pool: Object.keys(GAS_DENSITY), why: 'A gas: the same two factors (mass once, length cubed) and the same three slips; the conversion factors stay the guide\'s own.' },
            v: { from: (v) => GAS_DENSITY[v.what], why: 'The density of that gas at 0 °C and 1 atm, three significant figures.' },
          },
          guide: { what: 'helium', v: '0.164' },
          solve: (v) => {
            const d = Number(v.v);
            const right = (d * 2.2) / 3.28 ** 3;
            const f = (x) => `${sf(x, 3)} lb·ft⁻³`;
            return {
              right: f(right),
              wrong: [f((d * 2.2) / 3.28), f(d * 2.2 * 3.28), f(d * 2.2 * 3.28 ** 3)],
              explanation: `Two units change, so two factors are needed: 1 kg = 2.20 lb for the mass and 1 m = 3.28 ft for the length.\nThe length unit is cubed, so its factor is cubed too: 3.28³ = ${sf(3.28 ** 3, 4)}.\n${v.v} kg·m⁻³ × 2.20 ÷ ${sf(3.28 ** 3, 4)} = ${f(right)}.\n\nThe usual slips: using the length factor once instead of cubing it, multiplying by it where you should divide, or both.`,
            };
          },
        },
        style: 'given-factors', p: { what: 'helium' } },
    ],
  },
  {
    id: 't0-sigfigs', acs: 0, sq: 'SQ-2', title: 'Significant figures in measurements and measured data', sections: ['1-6'],
    styles: [styleRead, styleTable],
    items: [
      { ref: 'SQ-2', stem: 'A graduated cylinder is marked every 1 mL. The bottom of the meniscus sits halfway between the 42 mL and 43 mL marks; where the liquid curves up against the glass it reaches the 44 mL mark. What is the reading on this graduated cylinder to the correct number of significant figures? (The guide shows this as a drawing.)', choices: ['42 mL', '42.5 mL', '42.50 mL', '44 mL'], answer: 'B',
        clone: {
          frame: 'A graduated cylinder is marked every 1 mL. The bottom of the meniscus sits halfway between the {lo} mL and {hi} mL marks; where the liquid curves up against the glass it reaches the {up} mL mark. What is the reading on this graduated cylinder to the correct number of significant figures? (The guide shows this as a drawing.)',
          slots: {
            lo: { num: [11, 88, 0], why: 'Any whole-mL mark: the reading is always halfway between two marks one mL apart, so the answer keeps one estimated digit (.5).' },
            hi: { from: (v) => String(Number(v.lo) + 1), why: 'The next mark, one mL up.' },
            up: { from: (v) => String(Number(v.lo) + 2), why: 'The mark the liquid climbs to at the glass, one more mark up, as in the guide: the trap of reading the top of the curve.' },
          },
          guide: { lo: '42', hi: '43', up: '44' },
          solve: (v) => ({
            right: `${v.lo}.5 mL`,
            wrong: [`${v.lo} mL`, `${v.lo}.50 mL`, `${v.up} mL`],
            explanation: `The marks are 1 mL apart, so the certain digits come from the marks (${v.lo} mL) and you estimate ONE more digit between them.\nHalfway between ${v.lo} and ${v.hi} is ${v.lo}.5 mL.\n\nReporting only ${v.lo} mL throws away the estimated digit; ${v.lo}.50 mL claims two estimated digits; and ${v.up} mL reads the top of the curve at the glass instead of the bottom of the meniscus.`,
          }),
        },
        style: 'read-scale', p: { kind: 'graduated cylinder', step: 1, lo: 42, f: 0.5 } },
      { ref: 'PQ-3', figure: { kind: 'cylinder', lo: 19.7, hi: 21, step: 0.1, every: 1, bottom: 20.57, edge: 20.8, unit: 'mL' }, stem: 'A graduated cylinder is marked every 0.1 mL between the 20 mL and 21 mL labels. The bottom of the meniscus sits about seven-tenths of the way from the 20.5 mL mark to the 20.6 mL mark. What volume should be reported for the liquid? (The guide shows this as a drawing.)', choices: ['20.8 mL', '20.68 mL', '20.6 mL', '20.57 mL'], answer: 'D',
        clone: {
          frame: 'A graduated cylinder is marked every 0.1 mL between the {w0} mL and {w1} mL labels. The bottom of the meniscus sits about {fw}-tenths of the way from the {lo} mL mark to the {hi} mL mark. What volume should be reported for the liquid? (The guide shows this as a drawing.)',
          slots: {
            w0: { num: [10, 80, 0], why: 'Any whole-mL label: the cylinder is read between two tenth-of-a-mL marks inside one mL, as in the guide.' },
            k: { pool: ['1', '2', '3', '4', '5', '6', '7', '8'], choice: true, why: 'The tenth-of-a-mL mark the reading sits above, one to eight, so the next mark stays inside the same mL.' },
            w1: { from: (v) => String(Number(v.w0) + 1), why: 'The next whole-mL label.' },
            lo: { from: (v) => `${v.w0}.${v.k}`, why: 'The mark below the meniscus.' },
            hi: { from: (v) => `${v.w0}.${Number(v.k) + 1}`, why: 'The mark above the meniscus, 0.1 mL up.' },
            fw: { pool: ['two', 'three', 'four', 'six', 'seven', 'eight'], why: 'A clear fraction of the way between the marks, never halfway, so the estimated digit is a definite second decimal and the nearest-mark trap stays.' },
          },
          guide: { w0: '20', k: '5', w1: '21', lo: '20.5', hi: '20.6', fw: 'seven' },
          ownDistractors: 'The guide\'s 20.8 and 20.68 follow no rule that carries to other marks, so versions use named mistakes in the guide\'s format: the nearest mark, the estimate counted from the upper mark, and the estimate counted down from the upper mark.',
          solve: (v) => {
            const tenths = { two: 2, three: 3, four: 4, six: 6, seven: 7, eight: 8 }[v.fw];
            const lo = Number(v.w0) * 100 + Number(v.k) * 10;
            const d2 = (x) => `${(x / 100).toFixed(2)} mL`;
            const nearest = tenths >= 5 ? lo + 10 : lo;
            return {
              right: d2(lo + tenths),
              wrong: [
                { value: `${(nearest / 100).toFixed(1)} mL`, error: 'reported the nearest mark and dropped the estimated digit' },
                { value: d2(lo + 10 + tenths), error: 'counted the estimate up from the upper mark' },
                { value: d2(lo + 10 - tenths), error: 'counted the estimate down from the upper mark' },
              ],
              explanation: `The marks are 0.1 mL apart, so the certain digits come from the marks (${v.lo} mL) and you estimate ONE more digit between them.\n${cap(v.fw)}-tenths of the way from ${v.lo} to ${v.hi} is ${tenths} hundredths of a mL past ${v.lo}, so the reading is ${d2(lo + tenths)}.\n\nReporting only the nearest mark throws away the estimated digit, and counting the estimate from the wrong mark moves the digit.`,
            };
          },
        },
        style: 'read-scale', p: { kind: 'graduated cylinder', step: 0.1, lo: 20.5, f: 0.7 } },
      { ref: 'PQ-4', stem: 'What is the correctly reported mass of water based on the data in the table?\nMass of beaker and water: 29.62 g\nMass of beaker only: 28.3220 g', choices: ['1.3 g', '1.30 g', '1.298 g', '1.2980 g'], answer: 'B',
        clone: {
          frame: 'What is the correctly reported mass of water based on the data in the table?\nMass of beaker and water: {a} g\nMass of beaker only: {b} g',
          slots: {
            a: { num: [20, 80, 2], why: 'A mass to two decimal places, as in the guide, so the beaker-only mass has more decimal places and the subtraction rule keeps two.' },
            tail: { pool: DIFF_TAILS, choice: true, why: 'The difference to four decimal places, always one that rounds to two decimals ending in zero (1.2980 gives 1.30), so the trailing-zero trap stays.' },
            b: { from: (v) => ((Math.round(Number(v.a) * 1e4) - Math.round(Number(v.tail) * 1e4)) / 1e4).toFixed(4), why: 'The beaker alone, four decimal places, chosen so the difference is the tail.' },
          },
          guide: { a: '29.62', tail: '1.2980', b: '28.3220' },
          solve: (v, h) => styleTable.gen(h, { a: v.a, b: v.b }),
        },
        style: 'report-table', p: { a: '29.62', b: '28.3220' } },
    ],
  },
  {
    id: 't0-ionic-names', acs: 0, sq: 'SQ-3', title: 'Naming ionic compounds (polyatomic ions, Roman numerals)', sections: ['2-7'],
    styles: [styleNamedCorrectly, styleFormulaToName, styleAnalog],
    items: [
      { ref: 'SQ-3', stem: 'Which compound is named correctly?', choices: ['FeCO₃, iron carbonate', 'K₂SO₃, potassium sulfite', 'Sr(NO₃)₂, strontium nitrite', 'Co₂(SO₄)₃, cobalt(II) sulfate'], answer: 'B',
        clone: {
          frame: 'Which compound is named correctly?',
          slots: {
            R: { pool: NAMES.correctMainOxo, choice: true, why: 'The right answer: a main-group metal (one charge, so no Roman numeral) with a polyatomic ion, named correctly, as K₂SO₃ is in the guide.' },
            A: { pool: NAMES.noNumeral, choice: true, why: 'Wrong choice 1 in the guide: a metal with more than one charge named with no Roman numeral (iron carbonate).' },
            C: { pool: NAMES.ateIteSwap, choice: true, why: 'Wrong choice 3 in the guide: a main-group metal with an -ate ion named with the -ite ion (strontium nitrite), or the reverse.' },
            D: { pool: NAMES.wrongNumeralOxo, choice: true, why: 'Wrong choice 4 in the guide: a metal with more than one charge named with a Roman numeral that is not its charge (cobalt(II) for cobalt(III)).' },
          },
          guide: { R: 'K₂SO₃, potassium sulfite', A: 'FeCO₃, iron carbonate', C: 'Sr(NO₃)₂, strontium nitrite', D: 'Co₂(SO₄)₃, cobalt(II) sulfate' },
          solve: (v) => {
            const list = [v.R, v.A, v.C, v.D];
            if (!distinctFormulas(list)) return null;
            return {
              right: v.R,
              wrong: [
                { value: v.A, error: 'no Roman numeral on a metal that has more than one charge' },
                { value: v.C, error: '-ate and -ite swapped' },
                { value: v.D, error: 'a Roman numeral that is not the metal\'s charge' },
              ],
              explanation: `Check each formula with charge balance.\n${checkLines(list)}\n\nSo only "${v.R}" is named correctly.`,
            };
          },
        },
        style: 'named-correctly',
        explanation: 'Check each formula with charge balance.\nFeCO₃: carbonate is CO₃²⁻, so iron is Fe²⁺; iron has more than one charge, so the name needs (II): iron(II) carbonate.\nK₂SO₃: potassium is always +1 and SO₃²⁻ is sulfite: potassium sulfite is correct.\nSr(NO₃)₂: NO₃⁻ is nitrate, not nitrite.\nCo₂(SO₄)₃: three sulfates = 6−, shared by two cobalts, so each is Co³⁺: cobalt(III) sulfate.' },
      { ref: 'PQ-5', stem: 'What is the name of Ti₃(PO₄)₄?', choices: ['titanium phosphate', 'titanium(III) phosphate', 'titanium(IV) phosphate', 'titanium tetraphosphate'], answer: 'C',
        clone: {
          frame: 'What is the name of {f}?',
          slots: {
            f: { pool: [...TI_FORMULAS.keys()], why: 'A variable-charge metal with a polyatomic ion, subscripts on both ions and the cation subscript different from the metal\'s charge, as Ti₃(PO₄)₄ is: the same charge-balance steps and the same traps (no numeral, the subscript as the numeral, a Greek prefix).' },
          },
          guide: { f: 'Ti₃(PO₄)₄' },
          solve: (v, h) => {
            const [c, a] = TI_FORMULAS.get(v.f);
            return styleFormulaToName.gen(h, { c: c.f, q: c.q, a: a.name });
          },
        },
        style: 'formula-name', p: { c: 'Ti', q: 4, a: 'phosphate' } },
      { ref: 'PQ-6', stem: 'The formula of strontium hexafluorosilicate is SrSiF₆. What is the formula of aluminum hexafluorosilicate?', choices: ['AlSiF₆', 'Al₂(SiF₆)₃', 'Al₃SiF₆', 'Al₃(SiF₆)₂'], answer: 'B',
        clone: {
          frame: 'The formula of {c1} {a} is {ex}. What is the formula of {c2} {a}?',
          slots: {
            c1: { pool: ODD_CATS.map((c) => c.name), why: 'A metal with a fixed charge (group 1, 2 or aluminum) whose compound with the anion is given, as strontium is.' },
            a: { pool: ODD_NAMES, why: 'An unfamiliar anion given only through the example formula: its charge must be worked out from the example, as with hexafluorosilicate.' },
            ex: { from: (v) => sub(oddFormula(oddCat(v.c1), oddAnion(v.a))), why: 'The example formula for that metal and anion.' },
            c2: { pool: ODD_CATS.map((c) => c.name), why: 'The metal to combine with the same anion; draws whose charge equals the example metal\'s are skipped, so the subscripts always change.' },
          },
          guide: { c1: 'strontium', a: 'hexafluorosilicate', ex: 'SrSiF₆', c2: 'aluminum' },
          solve: (v, h) => {
            const a = oddAnion(v.a), c1 = oddCat(v.c1), c2 = oddCat(v.c2);
            const g = styleAnalog.gen(h, { a: v.a, c1: v.c1, c2: v.c2 });
            if (!g) return null;
            const gcd = (x, y) => (y ? gcd(y, x % y) : x);
            const k1 = gcd(c1.q, -a.q), k2 = gcd(c2.q, -a.q);
            const rc = [-a.q / k2, c2.q / k2];
            const right = oddFormula(c2, a);
            // The guide's three wrong choices for the guide values: the example's own subscripts, the cation charge as its subscript, the right counts swapped.
            const pairs = [[-a.q / k1, c1.q / k1], [c2.q, 1], [rc[1], rc[0]], [1, c2.q], [c2.q, -a.q], [1, 1], [2, 1], [1, 2], [3, 2], [2, 3], [3, 1], [1, 3]];
            const wrong = pairs.filter(([x, y]) => !(x === rc[0] && y === rc[1])).map(([x, y]) => `${cat(c2.f, x)}${grp(a.f, y)}`).filter((w) => w !== right).map(sub);
            return { ...g, wrong };
          },
        },
        style: 'analog-formula', p: { a: 'hexafluorosilicate', c1: 'strontium', c2: 'aluminum' } },
      { ref: 'PQ-7', stem: 'Which is NOT named correctly?', choices: ['MnO₂, manganese(II) oxide', 'CuSO₄, copper(II) sulfate', 'Na₃PO₄, sodium phosphate', 'CaF₂, calcium fluoride'], answer: 'A',
        clone: {
          frame: 'Which is NOT named correctly?',
          slots: {
            W: { pool: NAMES.wrongNumeralAny, choice: true, why: 'The right answer: a metal with more than one charge named with a Roman numeral that is not its charge, as manganese(II) oxide is for MnO₂.' },
            X1: { pool: NAMES.correctVarAny, choice: true, why: 'Choice 2 in the guide: a variable-charge metal named correctly with its Roman numeral (copper(II) sulfate).' },
            X2: { pool: NAMES.correctMainPoly, choice: true, why: 'Choice 3 in the guide: a main-group metal with a polyatomic ion, named correctly with no numeral (sodium phosphate).' },
            X3: { pool: NAMES.correctMainMono, choice: true, why: 'Choice 4 in the guide: a main-group metal with a monatomic ion, named correctly (calcium fluoride).' },
          },
          guide: { W: 'MnO₂, manganese(II) oxide', X1: 'CuSO₄, copper(II) sulfate', X2: 'Na₃PO₄, sodium phosphate', X3: 'CaF₂, calcium fluoride' },
          solve: (v) => {
            const list = [v.W, v.X1, v.X2, v.X3];
            if (!distinctFormulas(list)) return null;
            return {
              right: v.W,
              wrong: [
                { value: v.X1, error: 'a correctly named compound' },
                { value: v.X2, error: 'a correctly named compound' },
                { value: v.X3, error: 'a correctly named compound' },
              ],
              explanation: `Work out each charge from the formula.\n${checkLines(list)}\n\nSo "${v.W}" is the one NOT named correctly.`,
            };
          },
        },
        style: 'named-correctly',
        explanation: 'MnO₂: two oxides = 4−, so manganese is Mn⁴⁺: the name should be manganese(IV) oxide, not (II).\nCuSO₄: sulfate is 2−, so Cu²⁺: copper(II) sulfate is right.\nNa₃PO₄: sodium phosphate is right (sodium has one charge, so no numeral).\nCaF₂: calcium fluoride is right.' },
    ],
  },
  {
    id: 't0-molecular-names', acs: 0, sq: 'SQ-4', title: 'Naming molecular (covalent) compounds', sections: ['2-7'],
    styles: [stylePrefixMeaning, styleMolName],
    items: [
      { ref: 'SQ-4', stem: 'In the name arsenic trichloride, the tri- prefix specifies', choices: ['arsenic has an oxidation state of +3.', 'the geometry of the molecule is trigonal pyramidal.', 'arsenic is covalently bonded to three chlorine atoms.', 'arsenic(III) is ionically bonded to three chloride ions.'], answer: 'C',
        clone: {
          frame: 'In the name {name}, the {pre}- prefix specifies',
          slots: {
            name: { pool: ONE_CENTRAL.map(mname), why: 'A binary molecular compound of one central atom and two to seven identical atoms of a second nonmetal, as arsenic trichloride is: the same four statements apply (oxidation state, geometry, atoms covalently bonded, ionic).' },
            pre: { from: (v) => { const m = NAME_TO_MOL.get(v.name); return PREFIX[m[3]]; }, why: 'The Greek prefix that the name carries on the second element.' },
          },
          guide: { name: 'arsenic trichloride', pre: 'tri' },
          solve: (v) => {
            const [a, , b, nb] = NAME_TO_MOL.get(v.name);
            const A = el(a).name, B = el(b).name, N = WORD_NUM[nb];
            return {
              right: `${A} is covalently bonded to ${N} ${B} atoms.`,
              wrong: [`${A} has an oxidation state of +${nb}.`, `the geometry of the molecule is ${GEOMETRY[nb]}.`, `${A}(${ROMAN[nb]}) is ionically bonded to ${N} ${ROOT_OF[b]} ions.`],
              explanation: `${cap(v.name)} is a molecular compound of two nonmetals, named with Greek prefixes that count atoms: ${v.pre}- = ${nb}, so ${A} is covalently bonded to ${N} ${B} atoms.\nThe prefix is not an oxidation state (that would be a Roman numeral in an ionic name), it gives no structural information about shape, and the compound is not ionic.`,
            };
          },
        },
        style: 'prefix-meaning',
        explanation: 'Arsenic trichloride (AsCl₃) is a molecular compound of two nonmetals, named with Greek prefixes that count atoms: tri- = three chlorine atoms covalently bonded to the arsenic.\nThe prefix is not an oxidation state (that would be a Roman numeral in an ionic name), it gives no structural information about shape, and the compound is not ionic.' },
      { ref: 'PQ-8', stem: 'What is the correct name for N₂O₅?', choices: ['nitrogen(II) oxide', 'nitrogen(V) oxide', 'dinitrogen oxide', 'dinitrogen pentoxide'], answer: 'D',
        clone: {
          frame: 'What is the correct name for {f}?',
          slots: {
            f: { pool: TWO_CENTRAL.map(mf), why: 'A binary molecular formula with two or more atoms of the first element and a different count of the second (N₂O₅ type): the same prefix rules, and the same three traps (Roman numeral from the first subscript, Roman numeral from the second, missing prefix on the second element).' },
          },
          guide: { f: 'N₂O₅' },
          solve: (v) => {
            const m = TWO_CENTRAL.find((x) => mf(x) === v.f);
            const [a, na, b, nb] = m;
            const A = el(a).name, name = mname(m);
            return {
              right: name,
              wrong: [`${A}(${ROMAN[na]}) ${ROOT_OF[b]}`, `${A}(${ROMAN[nb]}) ${ROOT_OF[b]}`, `${PREFIX[na]}${A} ${ROOT_OF[b]}`],
              explanation: `${v.f} is two nonmetals, so it is MOLECULAR and is named with Greek prefixes that count atoms: ${PREFIX[na]}- for ${na} ${A}, ${PREFIX[nb]}- for ${nb} ${el(b).name}: ${name}.\n\nRoman numerals are only for ionic compounds of metals with more than one charge, and leaving out a prefix loses the ratio.`,
            };
          },
        },
        style: 'molecular-name', p: { a: 'N', na: 2, b: 'O', nb: 5, dir: 'name' } },
      { ref: 'PQ-9', stem: 'What is the formula of sulfur trioxide?', choices: ['SO₂', 'SO₃', 'SO₃²⁻', 'SO₄²⁻'], answer: 'B',
        clone: {
          frame: 'What is the formula of {name}?',
          slots: {
            name: { pool: FORMULA_NAMES, why: 'A binary oxide of one central atom (sulfur, nitrogen, chlorine) whose oxoanions have two near-identical formulas, as sulfur trioxide does: the same traps (one oxygen fewer, and the two ions that look like the molecule).' },
          },
          guide: { name: 'sulfur trioxide' },
          solve: (v, h) => {
            const [a, na, b, nb] = NAME_TO_MOL.get(v.name);
            const g = styleMolName.gen(h, { a, na, b, nb, dir: 'formula' });
            return { ...g, wrong: [mf([a, na, b, nb - 1]), ...ION_LIKE[`${a},${b}`]] };
          },
        },
        style: 'molecular-name', p: { a: 'S', na: 1, b: 'O', nb: 3, dir: 'formula' } },
    ],
  },
  {
    id: 't0-acids', acs: 0, sq: 'SQ-5', title: 'Naming acids', sections: ['2-7'],
    styles: [styleAcid],
    items: [
      { ref: 'SQ-5', stem: 'What is the formula of iodic acid?', choices: ['HIO', 'HIO₂', 'HIO₃', 'HIO₄'], answer: 'C',
        clone: {
          frame: 'What is the formula of {name}?',
          slots: {
            name: { pool: HALO_OXO.map((a) => a.name), why: 'A chlorine, bromine or iodine oxoacid (hypo-ous, -ous, -ic or per-ic): the four choices are always that element\'s other three oxoacids and the right one, so the same count-the-oxygens step and trap.' },
          },
          guide: { name: 'iodic acid' },
          solve: (v, h) => {
            const a = acidByName(v.name);
            const g = styleAcid.gen(h, { name: v.name, dir: 'formula', aq: false });
            return { ...g, wrong: oxoSeries(a.x).filter((b) => b !== a).map((b) => sub(b.f)) };
          },
        },
        style: 'acid-name', p: { name: 'iodic acid', dir: 'formula', aq: false } },
      { ref: 'PQ-10', stem: 'What is the name of HBrO₄(aq)?', choices: ['bromic acid', 'bromous acid', 'hydrobromic acid', 'perbromic acid'], answer: 'D',
        clone: {
          frame: 'What is the name of {f}?',
          slots: {
            f: { pool: HALO_OXO.map((a) => `${sub(a.f)}(aq)`), why: 'A chlorine, bromine or iodine oxoacid formula: the same count-the-oxygens step; the wrong choices are the element\'s neighbouring oxoacid names, two nearest first, and the binary hydro- acid, as in the guide (bromic, bromous, hydrobromic for perbromic).' },
          },
          guide: { f: 'HBrO₄(aq)' },
          solve: (v, h) => {
            const a = acidByAqFormula(v.f);
            const series = oxoSeries(a.x), i = series.indexOf(a);
            const near = [series[i - 1], series[i - 2], series[i + 1], series[i + 2]].filter(Boolean).slice(0, 2);
            const hydro = HALO_BINARY.find((b) => b.x === a.x);
            const g = styleAcid.gen(h, { name: a.name, dir: 'name', aq: true });
            return { ...g, wrong: [...near.map((b) => b.name), hydro.name] };
          },
        },
        style: 'acid-name', p: { name: 'perbromic acid', dir: 'name', aq: true } },
      { ref: 'PQ-11', stem: 'What is the formula of hydroiodic acid?', choices: ['HI(aq)', 'HIO(aq)', 'HIO₂(aq)', 'HIO₃(aq)'], answer: 'A',
        clone: {
          frame: 'What is the formula of {name}?',
          slots: {
            name: { pool: HALO_BINARY.map((a) => a.name), why: 'A binary hydrohalic acid (HCl, HBr, HI): the choices are always the binary acid and that element\'s first three oxoacids, all written (aq), as in the guide. Hydrofluoric acid is left out because fluorine has no oxoacids to offer.' },
          },
          guide: { name: 'hydroiodic acid' },
          solve: (v, h) => {
            const a = acidByName(v.name);
            const g = styleAcid.gen(h, { name: v.name, dir: 'formula', aq: true });
            return { ...g, wrong: oxoSeries(a.x).filter((b) => b.o <= 3).map((b) => `${sub(b.f)}(aq)`) };
          },
        },
        style: 'acid-name', p: { name: 'hydroiodic acid', dir: 'formula', aq: true } },
    ],
  },
  {
    id: 't0-density', acs: 0, sq: 'SQ-6', title: 'Density', sections: ['1-7'],
    styles: [styleDisplacement, styleMassFromDensity, styleCompareDensity],
    items: [
      { ref: 'SQ-6', stem: 'Twenty irregular pieces of an unknown metal have a collective mass of 28.225 g. When carefully placed in a graduated cylinder that originally contained 7.75 mL of water, the final volume read 11.70 mL. What is the density of the metal (in g·cm⁻³)?', choices: ['2.41 g·cm⁻³', '3.64 g·cm⁻³', '7.15 g·cm⁻³', '112 g·cm⁻³'], answer: 'C',
        clone: {
          frame: '{n} irregular pieces of an unknown metal have a collective mass of {mass} g. When carefully placed in a graduated cylinder that originally contained {v0} mL of water, the final volume read {v1} mL. What is the density of the metal (in g·cm⁻³)?',
          slots: {
            n: { pool: ['Twenty', 'Twelve', 'Fifteen', 'Ten', 'Eight'], why: 'How many pieces is irrelevant to the method; the mass is the collective mass.' },
            mass: { num: [10, 60, 3], why: 'A mass to three decimal places, as in the guide.' },
            v0: { num: [5, 20, 2], why: 'The starting water volume, two decimals, as in the guide.' },
            vol: { num: [1.5, 7.5, 2], choice: true, why: 'The volume the metal displaces, two decimals; draws whose density is outside 2-22 g·cm⁻³ (not a real metal) are skipped.' },
            v1: { from: (v) => (Number(v.v0) + Number(v.vol)).toFixed(2), why: 'The final volume: the starting volume plus the displaced volume.' },
          },
          guide: { n: 'Twenty', mass: '28.225', v0: '7.75', vol: '3.95', v1: '11.70' },
          solve: (v, h) => {
            const d = Number(v.mass) / Number(v.vol);
            if (d < 2 || d > 22) return null;
            const g = styleDisplacement.gen(h, { n: v.n, mass: Number(v.mass), v0: Number(v.v0), v1: Number(v.v1), what: 'an unknown metal' });
            // The guide's fourth choice, 112, is mass × volume (111.49) rounded to 111.5 first and then to three figures.
            const product = `${sf(Number(sf(Number(v.mass) * (Number(v.v1) - Number(v.v0)), 4)), 3)} g·cm⁻³`;
            return { ...g, wrong: [g.wrong[0], g.wrong[1], product, g.wrong[3]] };
          },
        },
        style: 'displacement-density', p: { n: 'Twenty', mass: 28.225, v0: 7.75, v1: 11.70, what: 'an unknown metal' } },
      { ref: 'PQ-12', stem: 'If a palladium nanoparticle has a density of 12.0 g·cm⁻³, what is the mass of a nanoparticle with a volume of 1.84×10⁻²¹ cm³?', choices: ['2.21×10⁻²⁰ g', '1.63×10⁻²⁰ g', '6.52×10⁻²¹ g', '1.53×10⁻²² g'], answer: 'A',
        clone: {
          frame: 'If {a} {name} nanoparticle has a density of {d} g·cm⁻³, what is the mass of a nanoparticle with a volume of {m}×10{e} cm³?',
          slots: {
            name: { pool: NANO.map((x) => x[0]), why: 'A metal or oxide with a real density, as palladium is: the same one-step m = d × V with a power of ten, and the same three slips.' },
            a: { from: (v) => (/^[aeiou]/.test(v.name) ? 'an' : 'a'), why: 'Grammar only: an before a vowel.' },
            d: { from: (v) => NANO_D[v.name], why: 'The density of that substance, three significant figures (12.0 for palladium).' },
            m: { num: [1.1, 9.5, 2], why: 'A mantissa in the guide\'s range.' },
            e: { pool: ['⁻²¹', '⁻²⁰', '⁻²²'], why: 'A nanoparticle volume of the guide\'s size, 10⁻²¹ cm³ give or take a power of ten.' },
          },
          guide: { name: 'palladium', a: 'a', d: '12.0', m: '1.84', e: '⁻²¹' },
          ownDistractors: 'The guide\'s 1.63×10⁻²⁰ g follows no rule that carries to other densities (it matches neither d÷V, V÷d nor a power-of-ten slip); its other two are V÷d and d÷m·10ᵉ, which versions keep, and the third is a power-of-ten slip of 10².',
          solve: (v) => {
            const d = Number(v.d), mant = Number(v.m), e = supInt(v.e);
            const V = mant * 10 ** e, right = d * V;
            const f = (x) => { const [mm, ee] = (x * (1 + 1e-12)).toExponential(2).split('e'); return `${sci10(mm, Number(ee))} g`; };
            return {
              right: f(right),
              wrong: [
                { value: f(V / d), error: 'divided the volume by the density' },
                { value: f((d / mant) * 10 ** e), error: 'divided the density by the mantissa of the volume' },
                { value: f(right * 100), error: 'a power-of-ten slip of 10²' },
              ],
              explanation: `m = d × V = ${v.d} g·cm⁻³ × ${v.m}×10${v.e} cm³ = ${f(right)}.\n\nThe cm³ cancel and leave grams. Dividing V by d (or d by the mantissa) is the inverted form of the equation, and adding the exponents wrongly moves the decimal.`,
            };
          },
        },
        style: 'mass-from-density', p: { name: 'palladium', v: 1.84 } },
      { ref: 'PQ-13', stem: 'Which sample has the largest volume?\nDensities: aluminum, 2.7 g·cm⁻³; copper, 9.0 g·cm⁻³', choices: ['1.0 g aluminum', '5.0 g aluminum', '1.0 g copper', '5.0 g copper'], answer: 'B',
        clone: {
          frame: 'Which sample has the largest volume?\nDensities: {a}, {da} g·cm⁻³; {b}, {db} g·cm⁻³',
          slots: {
            a: { pool: Object.keys(DENSITY_PAIRS), why: 'The LESS dense substance, listed first as in the guide, so the larger mass of it has the largest volume: the same V = m/d comparison.' },
            da: { from: (v) => DENSITY_PAIRS[v.a].da, why: 'Its density.' },
            b: { from: (v) => DENSITY_PAIRS[v.a].b, why: 'A clearly denser substance, so the choices are the four mass-and-substance combinations.' },
            db: { from: (v) => DENSITY_PAIRS[v.a].db, why: 'Its density.' },
            q: { pool: ['1.0/5.0', '2.0/4.0', '1.0/3.0', '2.0/10.0', '5.0/20.0', '1.5/6.0'], choice: true, why: 'The two masses offered of each substance (1.0 g and 5.0 g in the guide), small then large.' },
          },
          guide: { a: 'aluminum', da: '2.7', b: 'copper', db: '9.0', q: '1.0/5.0' },
          solve: (v) => {
            const [lo, hi] = v.q.split('/');
            return {
              right: `${hi} g ${v.a}`,
              wrong: [`${lo} g ${v.a}`, `${lo} g ${v.b}`, `${hi} g ${v.b}`],
              explanation: `V = m/d. ${hi} g of ${v.a} (${v.da} g·cm⁻³) takes up ${(Number(hi) / Number(v.da)).toPrecision(2)} cm³; ${hi} g of ${v.b} (${v.db} g·cm⁻³) takes up only ${(Number(hi) / Number(v.db)).toPrecision(2)} cm³.\nThe larger mass of the LESS dense substance gives the largest volume.\n\nA dense substance packs its mass into a small volume.`,
            };
          },
        },
        style: 'compare-density', p: {} },
    ],
  },
  {
    id: 't0-classify', acs: 0, sq: 'SQ-7', title: 'Classification of matter (particle pictures)', sections: ['1-3'],
    styles: [styleClassify3, styleWhichBox],
    items: [
      { ref: 'SQ-7', stem: 'Three samples are shown as particle diagrams in the guide.\nI: pairs of identical atoms bonded together, all the same.\nII: single dark atoms and single light atoms scattered together, not bonded to each other.\nIII: identical particles, each one made of two different kinds of atoms bonded together.\nWhat are the correct classifications for I, II and III?', choices: ['element · compound · mixture', 'element · mixture · compound', 'compound · mixture · element', 'mixture · element · compound'], answer: 'B',
        clone: {
          frame: 'Three samples are shown as particle diagrams in the guide.\nI: {I}.\nII: {II}.\nIII: {III}.\nWhat are the correct classifications for I, II and III?',
          slots: {
            I: { pool: BOXES.element, why: 'An element drawn as separate atoms or as identical bonded atoms: still one kind of atom, so I stays an element.' },
            II: { pool: BOXES.mixture, why: 'Two kinds of particles evenly mixed and not bonded to each other: II stays a mixture.' },
            III: { pool: BOXES.compound, why: 'Identical particles each made of two or more kinds of atoms bonded together: III stays a compound. The order element, mixture, compound is the guide\'s, so its four choices and key still fit.' },
          },
          guide: { I: plain('element2'), II: plain('mixEl'), III: plain('compound') },
          explain: (v) => `I: ${v.I} → element.\nII: ${v.II} → mixture.\nIII: ${v.III} → compound.\n\nAtoms of one kind, even bonded in groups, are an element; bonded atoms of DIFFERENT kinds in identical particles are a compound; different particles that are not bonded together are a mixture.`,
        },
        style: 'classify-three',
        explanation: 'I has only one kind of atom (bonded in pairs, a molecular element) → element.\nII has two kinds of atoms that are NOT bonded together → a mixture of two elements.\nIII has bonded atoms of two different kinds in identical particles → compound.' },
      { ref: 'PQ-14', choiceFigures: [boxFig('element1'), boxFig({ items: [['DL', 3], ['DLb', 3]] }), boxFig('hetero'), boxFig('mixElCmp')], stem: 'Which diagram represents a heterogeneous mixture? (The guide shows four particle diagrams; they are described in words here.)', choices: ['Separate single atoms, all of one kind', 'Identical particles, each one made of two different kinds of atoms bonded together', 'Molecules of one dark and one light atom moving freely above a packed layer of dark atoms sitting together at the bottom', 'Single dark atoms evenly scattered among molecules made of one dark and one light atom'], answer: 'C',
        clone: {
          frame: 'Which diagram represents a heterogeneous mixture? (The guide shows four particle diagrams; they are described in words here.)',
          slots: {
            H: { pool: BOXES.hetero, choice: true, why: 'The right answer: a picture with regions that differ (a settled layer or a separate cluster), described in words.' },
            E: { pool: BOXES.element.map(cap), choice: true, why: 'Wrong choice 1 in the guide: an element, as single atoms or bonded identical atoms.' },
            C: { pool: BOXES.compound.map(cap), choice: true, why: 'Wrong choice 2 in the guide: a compound, identical particles of two or more bonded kinds of atoms.' },
            M: { pool: BOXES.homogeneous, choice: true, why: 'Wrong choice 4 in the guide: an evenly mixed (homogeneous) mixture.' },
          },
          guide: { H: cap(plain('hetero')), E: cap(plain('element1')), C: cap(plain('compound')), M: cap(plain('mixElCmp')) },
          solve: (v) => ({
            right: v.H,
            wrong: [
              { value: v.E, error: 'an element is one kind of atom' },
              { value: v.C, error: 'a compound is identical particles' },
              { value: v.M, error: 'evenly mixed is homogeneous' },
            ],
            explanation: `A heterogeneous mixture has regions that differ. Only "${v.H}" is non-uniform.\nOne kind of atom is an element; identical two-element particles are a compound; evenly scattered particles are a homogeneous mixture.`,
          }),
        },
        style: 'which-box',
        explanation: 'A heterogeneous mixture has regions that differ. Only the sample with a packed layer of one substance at the bottom and a different substance above it is non-uniform.\nSingle atoms of one kind = element; identical two-element particles = compound; evenly scattered atoms among molecules = a homogeneous mixture.' },
      { ref: 'PQ-15', choiceFigures: [boxFig({ items: [['DL', 3], ['DLb', 3]] }), boxFig('hetero'), boxFig({ items: [['L', 7]] }), boxFig({ items: [['L', 7], ['DL', 2], ['DLb', 2]] })], stem: 'Which microscopic representation best represents a solution? (The guide shows four particle diagrams; they are described in words here.)', choices: ['Identical particles, each one made of two different kinds of atoms bonded together', 'Molecules of one dark and one light atom moving freely above a packed layer of dark atoms sitting together at the bottom', 'Separate single atoms, all of one kind', 'Light atoms evenly scattered among molecules made of one dark and one light atom'], answer: 'D',
        clone: {
          frame: 'Which microscopic representation best represents a solution? (The guide shows four particle diagrams; they are described in words here.)',
          slots: {
            S: { pool: [GUIDE_LIGHT_SOLUTION, ...BOXES.homogeneous], choice: true, why: 'The right answer: two or more kinds of particles spread evenly, which is a solution (a homogeneous mixture).' },
            C: { pool: BOXES.compound.map(cap), choice: true, why: 'Wrong choice 1 in the guide: a pure compound.' },
            H: { pool: BOXES.hetero, choice: true, why: 'Wrong choice 2 in the guide: a picture with a separate layer or cluster (heterogeneous).' },
            E: { pool: BOXES.element.map(cap), choice: true, why: 'Wrong choice 3 in the guide: an element.' },
          },
          guide: { S: GUIDE_LIGHT_SOLUTION, C: cap(plain('compound')), H: cap(plain('hetero')), E: cap(plain('element1')) },
          solve: (v) => ({
            right: v.S,
            wrong: [
              { value: v.C, error: 'a compound is one pure substance' },
              { value: v.H, error: 'separate regions are heterogeneous' },
              { value: v.E, error: 'an element is one kind of atom' },
            ],
            explanation: `A solution is a homogeneous mixture: two or more kinds of particles spread evenly. "${v.S}" fits.\nIdentical two-element particles are a compound (pure); a settled layer or cluster is heterogeneous; atoms of one kind are an element.`,
          }),
        },
        style: 'which-box',
        explanation: 'A solution is a homogeneous mixture: two or more kinds of particles spread evenly.\nIdentical two-element particles = a compound (pure); a settled layer = heterogeneous; atoms of one kind = an element.' },
    ],
  },
];
