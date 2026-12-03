// Chapter 10, section 10-3 "Heating Curves". Built 2026-11-30 for the ACS final.
// Walked from AcademiQ ch10-intermolecular-forces.md §10-3:
//   q = m·c·ΔT inside a phase, q = n·ΔH at a phase change, the temperature stays constant during a change of state
//   (turning the burner up only makes boiling more vigorous), endothermic: melting, vaporization, sublimation;
//   exothermic: freezing, condensation, deposition
//   135 g of ice at −15 °C to steam at 120 °C: five steps, 416 kJ; 94.0 g of water at 80.0 °C to ice at −30.0 °C: 68.7 kJ
//                                                  -> heat-total-path, heat-total-cooling, heat-segment
//   50.0 g of ice at −20 °C to water at 25 °C; 75.0 g of water at 20 °C to steam; steam at 120 °C to water at 25 °C
//                                                  -> heat-total-path / heat-total-cooling
// Beyond the book's single path: the temperature reached when a given amount of heat is added, and ice dropped into warm
// water (the standard ACS combination of ΔHfus with q = mcΔT). The stems print every constant, as the book does.
// ✂️ The book uses only water. The other substances (ethanol, benzene, ammonia, mercury) use ordinary handbook
// values rounded to three figures and only paths that need no solid heat capacity; the stem states every number used.
//
// Check: the book's 135 g ice (−15 °C) to steam (120 °C) is 416 kJ with c = 2.09, 4.18, 1.86 J/(g·°C), ΔHfus 6.01, ΔHvap 40.67 kJ/mol.

import { registerChemTemplate } from '../generator.js';
import { sig, fix, far, shuffled, pickN, minusFixed } from './_gases.js';

const CH = 'chem1-08-states-of-matter';
const register = (t) => registerChemTemplate(Object.assign({}, t, { generate: minusFixed(t.generate) }));
const three = (x) => Number(Number(x).toPrecision(3));
const rnd = (h, lo, hi) => three(lo + h.rng() * (hi - lo));
const rndInt = (h, lo, hi) => h.int(lo, hi);
const kJ = (x) => `${sig(x)} kJ`;
const deg = (c) => `${fix(c, 0)} °C`;

export const HEAT_SUBSTANCES = {
  water: { name: 'water', f: 'H₂O', M: 18.02, mp: 0, bp: 100, cs: 2.09, cl: 4.18, cg: 1.86, fus: 6.01, vap: 40.67, hasSolid: true },
  ethanol: { name: 'ethanol', f: 'C₂H₅OH', M: 46.07, mp: -114, bp: 78, cl: 2.44, cg: 1.43, fus: 4.93, vap: 38.6 },
  benzene: { name: 'benzene', f: 'C₆H₆', M: 78.11, mp: 6, bp: 80, cl: 1.74, cg: 1.05, fus: 9.87, vap: 30.7 },
  ammonia: { name: 'ammonia', f: 'NH₃', M: 17.03, mp: -78, bp: -33, cl: 4.70, cg: 2.06, fus: 5.66, vap: 23.3 },
  mercury: { name: 'mercury', f: 'Hg', M: 200.59, mp: -39, bp: 357, cl: 0.140, cg: 0.104, fus: 2.29, vap: 59.1 },
};

/** The numbers a stem prints so the problem is self-contained, as the book does. */
function dataLine(s, parts) {
  const bits = [];
  if (parts.includes('cs')) bits.push(`c(solid) = ${s.cs} J/(g·°C)`);
  if (parts.includes('cl')) bits.push(`c(liquid) = ${s.cl} J/(g·°C)`);
  if (parts.includes('cg')) bits.push(`c(${s.name === 'water' ? 'steam' : 'vapor'}) = ${s.cg} J/(g·°C)`);
  if (parts.includes('fus')) bits.push(`ΔH(fusion) = ${s.fus} kJ/mol`);
  if (parts.includes('vap')) bits.push(`ΔH(vaporization) = ${s.vap} kJ/mol`);
  bits.push(`molar mass = ${s.M} g/mol`);
  return `(${bits.join('; ')})`;
}

/**
 * The steps of heating a sample from T0 to T1, in order. Each step: { name, kind: 'warm'|'melt'|'boil', q (kJ), part }.
 * Paths: 'ice-to-water' (ice below 0 → liquid below the boiling point), 'ice-to-steam', 'water-to-steam', 'melt-only'
 * (ice below 0 → liquid at 0), 'boil-only' (liquid below the boiling point → vapor at the boiling point),
 * 'mp-to-bp' (solid at its melting point → liquid at the boiling point, for non-water).
 */
function stepsFor(s, path, m, T0, T1) {
  const n = m / s.M;
  const warm = (c, a, b, label) => ({ name: `warming the ${label} from ${deg(a)} to ${deg(b)}`, coolName: `cooling the ${label} from ${deg(b)} to ${deg(a)}`, kind: 'warm', q: (m * c * (b - a)) / 1000, part: label, c, dT: b - a });
  const melt = { name: `melting the solid at ${deg(s.mp)}`, coolName: `freezing the liquid at ${deg(s.mp)}`, kind: 'melt', q: n * s.fus, part: 'solid' };
  const boil = { name: `vaporizing the liquid at ${deg(s.bp)}`, coolName: `condensing the vapor at ${deg(s.bp)}`, kind: 'boil', q: n * s.vap, part: 'liquid' };
  const noun = (state) => (state === 'gas' ? (s.name === 'water' ? 'steam' : 'vapor') : state === 'solid' ? (s.name === 'water' ? 'ice' : 'solid') : s.name === 'water' ? 'liquid water' : `liquid ${s.name}`);
  switch (path) {
    case 'ice-to-water': return [warm(s.cs, T0, s.mp, noun('solid')), melt, warm(s.cl, s.mp, T1, noun('liquid'))];
    case 'ice-to-steam': return [warm(s.cs, T0, s.mp, noun('solid')), melt, warm(s.cl, s.mp, s.bp, noun('liquid')), boil, warm(s.cg, s.bp, T1, noun('gas'))];
    case 'water-to-steam': return [warm(s.cl, T0, s.bp, noun('liquid')), boil, warm(s.cg, s.bp, T1, noun('gas'))];
    case 'melt-only': return [warm(s.cs, T0, s.mp, noun('solid')), melt];
    case 'boil-only': return [warm(s.cl, T0, s.bp, noun('liquid')), boil];
    case 'mp-to-bp': return [melt, warm(s.cl, s.mp, s.bp, noun('liquid'))];
    default: throw new Error(`unknown path ${path}`);
  }
}

function pickCase(h, pathPref) {
  const waterPaths = ['ice-to-water', 'ice-to-steam', 'water-to-steam', 'melt-only', 'boil-only'];
  const otherPaths = ['water-to-steam', 'boil-only', 'mp-to-bp'];
  const useWater = h.rng() < 0.65;
  const s = useWater ? HEAT_SUBSTANCES.water : HEAT_SUBSTANCES[h.pick(['ethanol', 'benzene', 'ammonia', 'mercury'])];
  const paths = (useWater ? waterPaths : otherPaths).filter((p) => !pathPref || pathPref.includes(p));
  const path = h.pick(paths.length ? paths : (useWater ? waterPaths : otherPaths));
  const m = h.pick([rnd(h, 10, 250), rndInt(h, 20, 200), rnd(h, 40, 120)]);
  let T0 = 0; let T1 = 0;
  if (path === 'ice-to-water') { T0 = -rndInt(h, 5, 40); T1 = rndInt(h, 10, 90); }
  else if (path === 'ice-to-steam') { T0 = -rndInt(h, 5, 40); T1 = rndInt(h, 105, 150); }
  else if (path === 'melt-only') { T0 = -rndInt(h, 5, 40); T1 = 0; }
  else if (path === 'mp-to-bp') { T0 = s.mp; T1 = s.bp; }
  else if (path === 'boil-only') { T0 = s.bp - Math.max(10, Math.round((s.bp - s.mp) * (0.15 + h.rng() * 0.5))); T1 = s.bp; }
  else { T0 = s.bp - Math.max(15, Math.round((s.bp - Math.max(s.mp, s.bp - 120)) * (0.25 + h.rng() * 0.6))); T1 = s.bp + Math.max(15, Math.round(Math.min(120, (s.bp - s.mp)) * (0.1 + h.rng() * 0.3))); }
  return { s, path, m, T0, T1 };
}

const SUM = (steps) => steps.reduce((a, x) => a + x.q, 0);
function partsFor(steps, s) {
  const parts = new Set();
  for (const st of steps) {
    if (st.kind === 'warm') parts.add(st.c === s.cs ? 'cs' : st.c === s.cl ? 'cl' : 'cg');
    if (st.kind === 'melt') parts.add('fus');
    if (st.kind === 'boil') parts.add('vap');
  }
  return [...parts];
}

/** The two ends of a path in words, plus the mass: heating goes from -> to, cooling goes to -> from. */
function pathStem(c) {
  const { s, path, m, T0, T1 } = c;
  const solid = s.name === 'water' ? 'ice' : `solid ${s.name}`;
  const liquid = s.name === 'water' ? 'liquid water' : `liquid ${s.name}`;
  const gas = s.name === 'water' ? 'steam' : `${s.name} vapor`;
  const from = path === 'mp-to-bp' ? `${solid} at its melting point, ${deg(s.mp)}` : `${path.startsWith('ice') || path === 'melt-only' ? solid : liquid} at ${deg(T0)}`;
  const to = path === 'melt-only' ? `${liquid} at ${deg(0)}` : path === 'boil-only' ? `${gas} at its boiling point, ${deg(s.bp)}` : path === 'ice-to-water' ? `${liquid} at ${deg(T1)}` : path === 'mp-to-bp' ? `${liquid} at its boiling point, ${deg(s.bp)}` : `${gas} at ${deg(T1)}`;
  return { mass: `${sig(m)} g`, from, to };
}

// ---------------------------------------------------------------------------
// One segment: warm a phase, or change its state
// ---------------------------------------------------------------------------
register({
  id: 'chem1-10-heat-segment',
  chapterId: CH,
  section: '10-3',
  band: 2,
  name: 'Heat for one step of a heating curve: warming a phase, or melting or boiling it',
  concepts: ['heating-curve-calculations', 'heating-curve-concepts'],
  generate: (rng, h) => {
    const kind = h.pick(['warm-phase', 'warm-phase', 'transition', 'transition', 'mass-from-heat', 'temperature-rise']);
    const water = h.rng() < 0.7;
    const s = water ? HEAT_SUBSTANCES.water : HEAT_SUBSTANCES[h.pick(['ethanol', 'benzene', 'ammonia', 'mercury'])];
    if (kind === 'warm-phase') {
      const span = (lo, hi) => { const a = rndInt(h, lo, Math.floor((lo + hi) / 2)); return [a, rndInt(h, Math.max(a + 8, Math.ceil((lo + hi) / 2)), hi)]; };
      const phases = water
        ? [['ice', s.cs, ...span(-40, -1)], ['liquid water', s.cl, ...span(2, 98)], ['steam', s.cg, ...span(102, 180)]]
        : [[`liquid ${s.name}`, s.cl, ...span(s.mp + 5, s.bp - 5)], [`${s.name} vapor`, s.cg, ...span(s.bp + 5, s.bp + 120)]];
      const pick = h.pick(phases);
      const m = h.pick([rnd(h, 10, 250), rndInt(h, 20, 300)]);
      const [a, b] = [pick[2], pick[3]];
      const q = (m * pick[1] * (b - a)) / 1000;
      const others = phases.filter((p) => p !== pick);
      return {
        variant: `${kind}-${pick[0]}`,
        stem: `How much heat is needed to warm ${sig(m)} g of ${pick[0]} from ${deg(a)} to ${deg(b)} with no change of state? The specific heat of ${pick[0]} is ${pick[1]} J/(g·°C). Give the answer in kJ.`,
        ...h.choices(kJ(q), [
          { num: (m * pick[1] * (b - a)), error: 'left-in-joules', why: 'left the answer in joules but labelled it kJ; divide by 1000' },
          ...others.map((o) => ({ num: (m * o[1] * (b - a)) / 1000, error: 'used-the-wrong-phase-specific-heat', why: `used the specific heat of ${o[0]} (${o[1]} J/(g·°C)) instead of the one for ${pick[0]}` })),
          { num: (m * pick[1] * (b + a)) / 1000, error: 'added-the-temperatures', why: 'added the temperatures instead of subtracting them for ΔT' },
          { num: ((m / s.M) * pick[1] * (b - a)) / 1000, error: 'converted-to-moles', why: 'divided the mass by the molar mass. q = mcΔT uses the mass in grams with a specific heat per gram' },
        ].filter((c) => far(q, c.num, 0.02) && c.num > 0).map((c) => ({ value: kJ(c.num), error: c.error, why: c.why }))),
        explanation: `Within one phase there is no change of state, so q = m × c × ΔT with c in J/(g·°C) and m in grams.\nΔT = ${fix(b, 0)} − (${fix(a, 0)}) = ${fix(b - a, 0)} °C.\nq = ${sig(m)} g × ${pick[1]} J/(g·°C) × ${fix(b - a, 0)} °C = ${sig(m * pick[1] * (b - a), 4)} J = ${sig(q)} kJ.`,
      };
    }
    if (kind === 'transition' || kind === 'mass-from-heat') {
      const fusion = water && h.rng() < 0.5;
      const dH = fusion ? s.fus : s.vap;
      const word = fusion ? 'melt' : 'vaporize';
      const state = fusion ? 'at its melting point' : 'at its boiling point';
      const m = h.pick([rnd(h, 10, 400), rndInt(h, 20, 300)]);
      const n = m / s.M;
      const q = n * dH;
      if (kind === 'transition') {
        return {
          variant: `${kind}-${fusion ? 'fusion' : 'vaporization'}-${s.name}`,
          stem: `How much heat is needed to ${word} ${sig(m)} g of ${s.name} ${state}? ΔH(${fusion ? 'fusion' : 'vaporization'}) = ${dH} kJ/mol; molar mass = ${s.M} g/mol.`,
          ...h.choices(kJ(q), [
            { num: m * dH, error: 'used-grams-with-a-per-mole-value', why: 'multiplied the mass in grams by a value that is per MOLE. Convert to moles first (÷ molar mass)' },
            { num: n * (fusion ? s.vap : s.fus), error: 'used-the-other-transition', why: `used ΔH(${fusion ? 'vaporization' : 'fusion'}) for a ${fusion ? 'melting' : 'vaporization'} process` },
            { num: (m * dH) / s.M / 1000, error: 'divided-by-1000', why: 'divided by 1000 as if ΔH were in J/mol; it is already in kJ/mol' },
            { num: n * dH * 1000, error: 'converted-to-joules-but-kept-kj', why: 'converted to joules but kept the label kJ' },
            { num: (m * dH) / (s.M * s.M), error: 'divided-by-the-molar-mass-twice', why: 'divided by the molar mass twice' },
          ].filter((c) => far(q, c.num, 0.02) && c.num > 0).map((c) => ({ value: kJ(c.num), error: c.error, why: c.why }))),
          explanation: `A change of state at constant temperature uses q = n × ΔH with ΔH per mole.\nMoles: n = ${sig(m)} g ÷ ${s.M} g/mol = ${sig(n, 4)} mol.\nq = ${sig(n, 4)} mol × ${dH} kJ/mol = ${sig(q)} kJ. The temperature does not change during the step.`,
        };
      }
      return {
        variant: `${kind}-${fusion ? 'fusion' : 'vaporization'}-${s.name}`,
        stem: `${kJ(q)} of heat is absorbed by a sample of ${s.name} at its ${fusion ? 'melting' : 'boiling'} point, and the sample ${fusion ? 'melts' : 'vaporizes'} completely. What was the mass of the sample? ΔH(${fusion ? 'fusion' : 'vaporization'}) = ${dH} kJ/mol; molar mass = ${s.M} g/mol.`,
        ...h.choices(`${sig(m)} g`, [
          { num: q / dH, error: 'reported-moles-as-grams', why: 'stopped at the moles. Multiply by the molar mass to get grams' },
          { num: (q / dH) / s.M, error: 'divided-by-the-molar-mass', why: 'divided by the molar mass instead of multiplying' },
          { num: q * dH * s.M, error: 'multiplied-instead-of-divided', why: 'multiplied by ΔH instead of dividing by it' },
          { num: (q / (fusion ? s.vap : s.fus)) * s.M, error: 'used-the-other-transition', why: `used ΔH(${fusion ? 'vaporization' : 'fusion'}), which belongs to the other change of state` },
        ].filter((c) => far(m, c.num, 0.02) && c.num > 0).map((c) => ({ value: `${sig(c.num)} g`, error: c.error, why: c.why }))),
        explanation: `q = n × ΔH, so n = q ÷ ΔH = ${sig(q)} kJ ÷ ${dH} kJ/mol = ${sig(q / dH, 4)} mol.\nMass = n × molar mass = ${sig(q / dH, 4)} mol × ${s.M} g/mol = ${sig(m)} g.`,
      };
    }
    // temperature rise from heat added inside one phase
    const pick = water ? ['liquid water', s.cl] : [`liquid ${s.name}`, s.cl];
    const m = h.pick([rnd(h, 20, 300), rndInt(h, 30, 250)]);
    const dT = rndInt(h, 8, 60);
    const q = (m * pick[1] * dT) / 1000;
    return {
      variant: `${kind}-${s.name}`,
      stem: `${kJ(q)} of heat is added to ${sig(m)} g of ${pick[0]}, which stays liquid. By how many °C does its temperature rise? The specific heat of ${pick[0]} is ${pick[1]} J/(g·°C).`,
      ...h.choices(`${sig((q * 1000) / (m * pick[1]))} °C`, [
        { num: q / (m * pick[1]), error: 'forgot-kj-to-j', why: 'used kJ with a specific heat in J/(g·°C). Convert the heat to joules first' },
        { num: (q * 1000 * pick[1]) / m, error: 'multiplied-by-c', why: 'multiplied by the specific heat instead of dividing by it' },
        { num: (q * 1000) / (m / s.M * pick[1]), error: 'converted-to-moles', why: 'divided the mass by the molar mass, but the specific heat is per gram' },
        { num: (q * 1000 * m) / pick[1], error: 'multiplied-by-mass', why: 'multiplied by the mass instead of dividing by it' },
      ].filter((c) => far(dT, c.num, 0.02) && c.num > 0).map((c) => ({ value: `${sig(c.num)} °C`, error: c.error, why: c.why }))),
      explanation: `q = m × c × ΔT, so ΔT = q ÷ (m × c).\nq = ${sig(q)} kJ = ${sig(q * 1000, 4)} J.\nΔT = ${sig(q * 1000, 4)} J ÷ (${sig(m)} g × ${pick[1]} J/(g·°C)) = ${sig((q * 1000) / (m * pick[1]))} °C.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Whole heating path
// ---------------------------------------------------------------------------
function totalChoices(h, c, steps, total) {
  const { s } = c;
  const raw = [];
  steps.forEach((st, i) => {
    if (steps.length > 1) raw.push({ num: total - st.q, error: `left-out-${st.kind === 'warm' ? `the-${st.part.replace(/ /g, '-')}-warming` : st.kind === 'melt' ? 'the-melting-step' : 'the-vaporization-step'}`, why: `left out the step "${st.name}", which also takes heat` });
  });
  const cl = s.cl;
  const sameC = steps.reduce((a, st) => a + (st.kind === 'warm' ? (c.m * cl * st.dT) / 1000 : st.q), 0);
  if (steps.filter((x) => x.kind === 'warm').length > 1) raw.push({ num: sameC, error: 'used-one-specific-heat-for-every-phase', why: `used the specific heat of the liquid (${cl} J/(g·°C)) for every phase; each phase has its own` });
  const gramsForTransitions = steps.reduce((a, st) => a + (st.kind === 'melt' ? c.m * s.fus : st.kind === 'boil' ? c.m * s.vap : st.q), 0);
  if (steps.some((x) => x.kind !== 'warm')) raw.push({ num: gramsForTransitions, error: 'used-grams-for-the-transition-step', why: 'multiplied the mass in grams by a ΔH given per MOLE. Convert the mass to moles first' });
  raw.push({ num: total * 1000, error: 'left-in-joules', why: 'added correctly in kJ but wrote the number in joules under a kJ label' });
  if (steps.some((x) => x.kind === 'melt') && steps.some((x) => x.kind === 'boil')) raw.push({ num: total - steps.find((x) => x.kind === 'melt').q + steps.find((x) => x.kind === 'boil').q, error: 'used-the-vaporization-enthalpy-twice', why: 'used ΔH(vaporization) for the melting step as well' });
  raw.push({ num: total * 1.0 + steps.filter((x) => x.kind === 'warm')[0].q, error: 'counted-the-first-step-twice', why: 'counted the first warming step twice' });
  return raw.filter((r) => r.num > 0 && far(total, r.num, 0.02)).map((r) => ({ value: kJ(r.num), error: r.error, why: r.why }));
}

register({
  id: 'chem1-10-heat-total-path',
  chapterId: CH,
  section: '10-3',
  band: 4,
  name: 'Total heat to carry a sample through every step of a heating curve',
  concepts: ['heating-curve-calculations'],
  generate: (rng, h) => {
    const c = pickCase(h);
    const steps = stepsFor(c.s, c.path, c.m, c.T0, c.T1);
    const total = SUM(steps);
    const { mass, from, to } = pathStem(c);
    const parts = partsFor(steps, c.s);
    return {
      variant: `${c.path}-${c.s.name}`,
      stem: `How much heat must be added to change ${mass} of ${from} into ${to}? ${dataLine(c.s, parts)} Give the answer in kJ.`,
      ...h.choices(kJ(total), totalChoices(h, c, steps, total)),
      explanation: `Split the path into steps. Inside a phase use q = m × c × ΔT; at a change of state use q = n × ΔH (moles, ΔH per mole). The temperature stays constant during the change of state.\n${steps.map((st, i) => `Step ${i + 1}, ${st.name}: ${st.kind === 'warm' ? `${sig(c.m)} g × ${st.c} J/(g·°C) × ${fix(st.dT, 0)} °C = ${sig(c.m * st.c * st.dT, 4)} J = ${sig(st.q, 4)} kJ` : `${sig(c.m / c.s.M, 4)} mol × ${st.kind === 'melt' ? c.s.fus : c.s.vap} kJ/mol = ${sig(st.q, 4)} kJ`}`).join('\n')}\nTotal = ${steps.map((st) => sig(st.q, 4)).join(' + ')} = ${sig(total)} kJ.`,
    };
  },
});

register({
  id: 'chem1-10-heat-total-cooling',
  chapterId: CH,
  section: '10-3',
  band: 4,
  name: 'Heat removed to cool a sample through condensation or freezing back to a cooler state',
  concepts: ['heating-curve-calculations'],
  generate: (rng, h) => {
    const c = pickCase(h, ['ice-to-steam', 'water-to-steam', 'ice-to-water', 'melt-only', 'boil-only']);
    const steps = stepsFor(c.s, c.path, c.m, c.T0, c.T1);
    const total = SUM(steps);
    const { mass, from, to } = pathStem(c);
    const parts = partsFor(steps, c.s);
    const asSign = h.rng() < 0.4;
    return {
      variant: `${c.path}-${c.s.name}-${asSign ? 'sign' : 'removed'}`,
      stem: asSign
        ? `${mass} of ${to} is cooled until it becomes ${from}. What is q for the sample, in kJ? (q is negative when heat is released.) ${dataLine(c.s, parts)}`
        : `How much heat must be removed to cool ${mass} of ${to} until it becomes ${from}? ${dataLine(c.s, parts)} Give the answer in kJ.`,
      ...h.choices(asSign ? `−${kJ(total)}` : kJ(total), [
        ...(asSign ? [{ value: kJ(total), error: 'sign-error', why: 'gave a positive value. Heat is RELEASED as the sample cools and condenses or freezes, so q for the sample is negative' }] : []),
        ...totalChoices(h, c, steps, total).map((o) => (asSign ? { ...o, value: `−${o.value}` } : o)),
      ]),
      explanation: `Cooling retraces the heating path in reverse, and the same quantities of heat are RELEASED: q = m·c·ΔT inside each phase and n·ΔH at each change of state (condensation, freezing).\n${[...steps].reverse().map((st) => `${st.coolName.charAt(0).toUpperCase()}${st.coolName.slice(1)}: ${sig(st.q, 4)} kJ released`).join('\n')}\nTotal heat removed = ${sig(total)} kJ${asSign ? `, so q for the sample = −${sig(total)} kJ.` : '.'}`,
    };
  },
});

// ---------------------------------------------------------------------------
// Which step costs the most?
// ---------------------------------------------------------------------------
register({
  id: 'chem1-10-heat-which-step',
  chapterId: CH,
  section: '10-3',
  band: 4,
  name: 'Which step of a heating curve absorbs the most (or least) heat',
  concepts: ['heating-curve-calculations', 'heating-curve-concepts'],
  generate: (rng, h) => {
    let c; let steps; let ranked;
    const rank = h.pick([0, 0, 1, 4]);
    for (let i = 0; i < 200; i++) {
      c = { s: HEAT_SUBSTANCES.water, path: 'ice-to-steam', m: h.pick([rnd(h, 10, 200), rndInt(h, 20, 150)]), T0: -rndInt(h, 5, 45), T1: rndInt(h, 105, 160) };
      steps = stepsFor(c.s, c.path, c.m, c.T0, c.T1);
      ranked = [...steps].sort((a, b) => b.q - a.q);
      // Every neighbouring pair must differ by at least 12% so the ranking is unambiguous.
      if (ranked.every((st, k) => k === 0 || ranked[k - 1].q / st.q > 1.12)) break;
    }
    const right = ranked[rank];
    const word = rank === 0 ? 'MOST' : rank === 1 ? 'SECOND-MOST' : 'LEAST';
    const label = (st) => st.name.charAt(0).toUpperCase() + st.name.slice(1);
    return {
      variant: `rank${rank}-${c.m > 100 ? 'big' : 'small'}`,
      stem: `${sig(c.m)} g of ice at ${deg(c.T0)} is heated to steam at ${deg(c.T1)} at 1 atm. Which step absorbs the ${word} heat? (c(ice) = 2.09, c(water) = 4.18, c(steam) = 1.86 J/(g·°C); ΔH(fusion) = 6.01, ΔH(vaporization) = 40.67 kJ/mol; molar mass 18.02 g/mol)`,
      ...h.choices(label(right), steps.filter((s0) => s0 !== right).map((st) => ({ value: label(st), error: 'wrong-step-chosen', why: `${st.name} takes ${sig(st.q, 3)} kJ, ${st.q > right.q ? 'more' : 'less'} than ${right.name} (${sig(right.q, 3)} kJ)` }))),
      explanation: `Heat for each step: ${steps.map((st) => `${st.name} ${sig(st.q, 3)} kJ`).join('; ')}.\nRanked from largest: ${ranked.map((st) => `${st.name} (${sig(st.q, 3)})`).join(' > ')}.\nThe ${word.toLowerCase()} is ${right.name}. Vaporization is the biggest because every molecule must be pulled completely free of its neighbors, which takes far more energy than just melting.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Heat added, final temperature or amount melted
// ---------------------------------------------------------------------------
register({
  id: 'chem1-10-heat-final-temp',
  chapterId: CH,
  section: '10-3',
  band: 4,
  name: 'Heat added to ice: the temperature reached, or how much has melted',
  concepts: ['heating-curve-calculations'],
  generate: (rng, h) => {
    const s = HEAT_SUBSTANCES.water;
    const m = h.pick([rnd(h, 10, 200), rndInt(h, 20, 150)]);
    const T0 = -rndInt(h, 5, 40);
    const qWarm = (m * s.cs * -T0) / 1000;
    const qMelt = (m / s.M) * s.fus;
    const partial = h.rng() < 0.4;
    const nData = '(c(ice) = 2.09 and c(water) = 4.18 J/(g·°C); ΔH(fusion) = 6.01 kJ/mol; molar mass 18.02 g/mol)';
    if (partial) {
      const frac = 0.2 + h.rng() * 0.6;
      const q = three(qWarm + qMelt * frac);
      const meltedMol = (q - qWarm) / s.fus;
      const melted = meltedMol * s.M;
      return {
        variant: 'partial-melt',
        stem: `${kJ(q)} of heat is added to ${sig(m)} g of ice at ${deg(T0)}. What mass of the ice has melted by the end? ${nData}`,
        ...h.choices(`${sig(melted)} g`, [
          { num: (q / s.fus) * s.M, error: 'ignored-warming-the-ice', why: 'used all the heat to melt ice, but some of it first had to warm the ice from the starting temperature to 0 °C' },
          { num: m, error: 'assumed-all-melts', why: 'assumed the whole sample melts. There is not enough heat to both warm the ice and melt all of it' },
          { num: ((q - qWarm) / s.fus), error: 'reported-moles', why: 'stopped at the moles that melted; multiply by the molar mass for grams' },
          { num: (q - qWarm) / (m * s.cl / 1000), error: 'treated-it-as-a-temperature-rise', why: 'used the leftover heat to warm liquid water, but the sample has not finished melting, so its temperature is still 0 °C' },
          { num: ((q - (m * s.cl * -T0) / 1000) / s.fus) * s.M, error: 'used-the-specific-heat-of-water-for-the-ice', why: 'warmed the ice with the specific heat of liquid water (4.18) instead of the specific heat of ice (2.09)' },
        ].filter((c) => far(melted, c.num, 0.02) && c.num > 0).map((c) => ({ value: `${sig(c.num)} g`, error: c.error, why: c.why }))),
        explanation: `First warm the ice to 0 °C: q = ${sig(m)} g × 2.09 × ${fix(-T0, 0)} °C = ${sig(qWarm * 1000, 4)} J = ${sig(qWarm, 4)} kJ.\nHeat left for melting: ${sig(q)} − ${sig(qWarm, 4)} = ${sig(q - qWarm, 4)} kJ, which is less than the ${sig(qMelt, 4)} kJ needed to melt all of it, so the sample is still at 0 °C, part ice and part water.\nMoles melted = ${sig(q - qWarm, 4)} kJ ÷ 6.01 kJ/mol = ${sig(meltedMol, 4)} mol = ${sig(melted)} g.`,
      };
    }
    const frac = 0.15 + h.rng() * 0.7;
    const q = three(qWarm + qMelt + (m * s.cl * 100 * frac) / 1000);
    const tf = ((q - qWarm - qMelt) * 1000) / (m * s.cl);
    return {
      variant: 'final-temperature',
      stem: `${kJ(q)} of heat is added to ${sig(m)} g of ice at ${deg(T0)}. What is the final temperature? ${nData}`,
      ...h.choices(`${sig(tf)} °C`, [
        { num: ((q - qWarm) * 1000) / (m * s.cl), error: 'forgot-the-heat-of-fusion', why: 'skipped the melting step. Melting the ice takes heat at 0 °C before the water can warm' },
        { num: (q * 1000) / (m * s.cs) + T0, error: 'treated-it-all-as-warming-ice', why: 'used the specific heat of ice for all of the heat and never melted anything' },
        { num: ((q - qMelt) * 1000) / (m * s.cl), error: 'forgot-to-warm-the-ice-first', why: 'skipped the heat needed to warm the ice to 0 °C' },
        { num: ((q - qWarm - qMelt) * 1000) / (m * s.cs), error: 'used-the-ice-specific-heat-for-the-water', why: 'used the specific heat of ice for the liquid water stage' },
        { num: ((q - qWarm - qMelt) * 1000) / (m * s.cg), error: 'used-the-steam-specific-heat-for-the-water', why: 'used the specific heat of steam for the liquid water stage' },
      ].filter((c) => far(tf, c.num, 0.02) && c.num > 0).map((c) => ({ value: `${sig(c.num)} °C`, error: c.error, why: c.why }))),
      explanation: `Three stages, in order:\n1. Warm the ice to 0 °C: ${sig(m)} g × 2.09 × ${fix(-T0, 0)} °C = ${sig(qWarm, 4)} kJ.\n2. Melt it at 0 °C: ${sig(m / s.M, 4)} mol × 6.01 kJ/mol = ${sig(qMelt, 4)} kJ.\n3. Warm the water with what is left: ${sig(q)} − ${sig(qWarm, 4)} − ${sig(qMelt, 4)} = ${sig(q - qWarm - qMelt, 4)} kJ, so ΔT = ${sig((q - qWarm - qMelt) * 1000, 4)} J ÷ (${sig(m)} g × 4.18) = ${sig(tf)} °C.\nThe final temperature is ${sig(tf)} °C.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Ice into warm water
// ---------------------------------------------------------------------------
register({
  id: 'chem1-10-heat-ice-warm-water',
  chapterId: CH,
  section: '10-3',
  band: 5,
  name: 'Ice added to warm water: the final temperature, or how much ice survives',
  concepts: ['heating-curve-calculations'],
  generate: (rng, h) => {
    const cw = 4.18;
    const fusG = (6.01 * 1000) / 18.02;          // J/g
    const mice = h.pick([rnd(h, 10, 80), rndInt(h, 15, 70)]);
    const wantMelt = h.rng() < 0.6;
    const Tw = rndInt(h, 25, 70);
    // Decide the water mass so the ice either fully melts or does not, with a clear margin.
    const mw = wantMelt ? rnd(h, (mice * fusG) / (cw * Tw) * 1.3 + 20, (mice * fusG) / (cw * Tw) * 2.8 + 40) : rnd(h, 20, (mice * fusG) / (cw * Tw) * 0.65);
    const qAvail = mw * cw * Tw;
    const qAll = mice * fusG;
    const nData = 'Use c(water) = 4.18 J/(g·°C), ΔH(fusion) of ice = 6.01 kJ/mol and a molar mass of 18.02 g/mol, and assume no heat is exchanged with the surroundings.';
    if (qAvail >= qAll) {
      const tf = (qAvail - qAll) / ((mw + mice) * cw);
      return {
        variant: 'all-melts',
        stem: `${sig(mice)} g of ice at 0 °C is dropped into ${sig(mw)} g of water at ${deg(Tw)}. What is the final temperature once everything has reached equilibrium? ${nData}`,
        ...h.choices(`${sig(tf)} °C`, [
          { num: (mw * Tw) / (mw + mice), error: 'ignored-the-heat-of-fusion', why: 'treated the ice as if it only warmed from 0 °C. Melting it takes heat first, which cools the water further' },
          { num: Tw / 2, error: 'plain-average', why: 'took the plain average of 0 °C and the water temperature, ignoring both the masses and the heat needed to melt' },
          { num: (qAvail - qAll) / (mw * cw), error: 'forgot-to-warm-the-melted-ice', why: 'let only the original water change temperature. The melted ice (now water at 0 °C) also warms to the final temperature' },
          { num: (qAvail + qAll) / ((mw + mice) * cw), error: 'sign-error-on-the-heat-of-fusion', why: 'added the heat of fusion instead of subtracting it; melting ABSORBS heat from the water' },
          { num: (mw * Tw - (mice * fusG) / cw) / mw, error: 'took-all-the-heat-from-the-original-water', why: 'did not let the melted ice warm up, so the energy left over was applied to the original water only' },
        ].filter((c) => far(tf, c.num, 0.02) && c.num > 0).map((c) => ({ value: `${sig(c.num)} °C`, error: c.error, why: c.why }))),
        explanation: `Heat released by the warm water cooling to 0 °C: ${sig(mw)} g × 4.18 × ${fix(Tw, 0)} °C = ${sig(qAvail, 4)} J. Heat needed to melt all the ice: ${sig(mice)} g × (6010 J ÷ 18.02 g) = ${sig(qAll, 4)} J. There is enough heat, so all the ice melts, and the leftover ${sig(qAvail - qAll, 4)} J warms ALL ${sig(mw + mice, 4)} g of water from 0 °C.\nT_f = ${sig(qAvail - qAll, 4)} J ÷ (${sig(mw + mice, 4)} g × 4.18 J/(g·°C)) = ${sig(tf)} °C.\n(Equivalent: heat lost by the warm water = heat to melt the ice + heat to warm the melted ice.)`,
      };
    }
    const meltedG = qAvail / fusG;
    const left = mice - meltedG;
    return {
      variant: 'ice-survives',
      stem: `${sig(mice)} g of ice at 0 °C is dropped into ${sig(mw)} g of water at ${deg(Tw)}. How many grams of ice remain once everything has reached equilibrium? ${nData}`,
      ...h.choices(`${sig(left)} g`, [
        { num: meltedG, error: 'gave-the-mass-that-melted', why: 'gave the mass of ice that melted. The question asks how much remains' },
        { num: mice, error: 'assumed-none-melts', why: 'the water is above 0 °C, so it gives up heat and some ice must melt' },
        { num: mice - (qAvail / 1000) / 6.01, error: 'forgot-the-molar-mass', why: 'divided the heat in kJ by ΔH in kJ/mol and subtracted the moles from the mass in grams' },
        { num: mice - (mw * Tw * cw) / fusG, error: 'multiplied-by-c-twice', why: 'multiplied by the specific heat a second time when finding the heat the water can supply' },
        { num: mice - (qAvail / 2) / fusG, error: 'halved-the-heat', why: 'used half the heat the water can supply' },
      ].filter((c) => far(left, c.num, 0.02) && c.num > 0).map((c) => ({ value: `${sig(c.num)} g`, error: c.error, why: c.why })).concat([{ value: '0 g', error: 'assumed-all-the-ice-melts', why: 'assumed the warm water melts all of the ice. It does not have enough heat, so some ice is left at 0 °C' }])),
      explanation: `Heat the water can release by cooling to 0 °C: ${sig(mw)} g × 4.18 × ${fix(Tw, 0)} °C = ${sig(qAvail, 4)} J. Melting ALL the ice would need ${sig(mice)} g × (6010 ÷ 18.02) = ${sig(qAll, 4)} J, which is more, so not all the ice melts and the final temperature is 0 °C.\nIce melted = ${sig(qAvail, 4)} J ÷ 333.5 J/g = ${sig(meltedG, 4)} g, so ${sig(mice)} − ${sig(meltedG, 4)} = ${sig(left)} g of ice remain.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Reading and describing a heating curve
// ---------------------------------------------------------------------------
register({
  id: 'chem1-10-heating-curve-read',
  mental: true,
  chapterId: CH,
  section: '10-3',
  band: 2,
  name: 'Describing a heating curve: slopes, plateaus, kinetic and potential energy',
  concepts: ['heating-curve-concepts'],
  generate: (rng, h) => {
    const kind = h.pick(['segment-identity', 'segment-identity', 'ke-pe', 'burner-up', 'why-flat', 'plateau-temperature']);
    const s = h.pick([HEAT_SUBSTANCES.water, HEAT_SUBSTANCES.ethanol, HEAT_SUBSTANCES.benzene, HEAT_SUBSTANCES.mercury]);
    const FULL = ['the solid warming', 'the solid melting, with solid and liquid present', 'the liquid warming', 'the liquid boiling, with liquid and gas present', 'the gas warming'];
    if (kind === 'segment-identity') {
      const i = h.int(0, 4);
      const flat = i === 1 || i === 3;
      return {
        variant: `${kind}-${i}`,
        stem: `A pure sample of ${s.name} is heated steadily from a low temperature, and its temperature is plotted against the heat added. The curve has five regions, numbered 1 to 5 from the left: regions 1, 3 and 5 slope upward and regions 2 and 4 are flat. What is happening in region ${i + 1}?`,
        ...h.choices(FULL[i].charAt(0).toUpperCase() + FULL[i].slice(1), FULL.filter((_, j) => j !== i).map((t, j) => ({ value: t.charAt(0).toUpperCase() + t.slice(1), error: 'segment-misidentified', why: `region ${i + 1} is ${flat ? 'flat' : 'sloping'}, which means ${flat ? 'a change of state is taking place at constant temperature' : 'one phase is warming'}; and it comes ${['first', 'second', 'third', 'fourth', 'fifth'][i]} in the order solid, melting, liquid, boiling, gas` }))),
        explanation: `The phases appear in the order solid → melting → liquid → boiling → gas. Sloping regions are single phases warming (q = mcΔT); flat regions are changes of state at constant temperature (q = nΔH). So region ${i + 1} is ${FULL[i]}.`,
      };
    }
    if (kind === 'ke-pe') {
      const which = h.pick(['melting', 'boiling']);
      return {
        variant: `${kind}-${which}`,
        stem: `While ${s.name} is ${which === 'melting' ? 'melting' : 'boiling'} at constant temperature and heat is still being added, what happens to the average kinetic energy and the potential energy of its particles?`,
        ...h.choices('The average kinetic energy stays the same; the potential energy rises as the attractions between particles are overcome.', [
          { value: 'The average kinetic energy rises; the potential energy stays the same.', error: 'swapped-ke-and-pe', why: 'the temperature is constant, so the average kinetic energy cannot rise; the heat goes into pulling particles apart' },
          { value: 'Both rise, because heat is being added.', error: 'both-rise', why: 'temperature is a measure of average kinetic energy, and it is not changing' },
          { value: 'Both stay the same, and the added heat is lost to the surroundings.', error: 'both-constant', why: 'the heat is not lost; it increases the potential energy as attractions are overcome' },
        ]),
        explanation: `Temperature measures the average kinetic energy of the particles, so a flat region means the kinetic energy is not changing. The heat added goes into overcoming the intermolecular attractions (a rise in potential energy) so the particles can ${which === 'melting' ? 'move past one another' : 'separate into a gas'}.`,
      };
    }
    if (kind === 'burner-up') {
      return {
        variant: kind,
        stem: `A pot of boiling ${s.name} on a stove has its burner turned up so that heat is supplied twice as fast. What happens to the temperature of the boiling liquid?`,
        ...h.choices(`It stays at ${deg(s.bp)}; the liquid boils more vigorously, and boils away twice as fast.`, [
          { value: `It rises above ${deg(s.bp)}, because more heat is being added.`, error: 'temperature-rises-during-boiling', why: 'during a change of state the temperature stays constant; the extra heat vaporizes liquid faster' },
          { value: `It falls below ${deg(s.bp)}, because the bubbles carry heat away.`, error: 'temperature-falls', why: 'the boiling point at that pressure is fixed' },
          { value: `It doubles to ${deg(s.bp * 2)}.`, error: 'temperature-doubles', why: 'the heating rate has no effect on the boiling temperature' },
        ]),
        explanation: `Boiling happens at a constant temperature, the boiling point at the pressure in the pot. Extra heat does not raise the temperature; it supplies the energy to vaporize molecules faster, so the boiling is more vigorous.`,
      };
    }
    if (kind === 'why-flat') {
      return {
        variant: kind,
        stem: `Heat is added at a steady rate to ice at its melting point. Why does the temperature stay at 0 °C until all of the ice has melted?`,
        ...h.choices('The added energy goes into overcoming the attractions that hold the solid together, not into raising the particles\' average kinetic energy.', [
          { value: 'The ice reflects the heat, so none of it is absorbed.', error: 'heat-reflected', why: 'the heat is absorbed; it is used to melt the ice' },
          { value: 'Ice has a specific heat of zero.', error: 'zero-specific-heat', why: 'ice has a specific heat (2.09 J/(g·°C)); during melting the heat goes into the phase change instead' },
          { value: 'The water already present absorbs all the heat and keeps the temperature at 0 °C.', error: 'liquid-absorbs-heat', why: 'the heat is used for the change of state in the whole sample, not stored in the liquid' },
        ]),
        explanation: `Melting is a change of state at constant temperature. The heat (the enthalpy of fusion) is used to break the attractions that hold the particles in the solid, so it raises the potential energy of the sample and not the average kinetic energy. Only when all the ice is melted can the temperature rise again.`,
      };
    }
    const which = h.pick(['first', 'second']);
    const t = which === 'first' ? s.mp : s.bp;
    return {
      variant: `${kind}-${which}`,
      stem: `On the heating curve of ${s.name} (melting point ${deg(s.mp)}, boiling point ${deg(s.bp)}), at what temperature is the ${which} flat region, reading from the left?`,
      ...h.choices(deg(t), [
        { value: deg(which === 'first' ? s.bp : s.mp), error: 'plateaus-swapped', why: 'swapped the two plateaus: the first flat region is the melting point and the second is the boiling point' },
        { value: deg((s.mp + s.bp) / 2), error: 'took-the-midpoint', why: 'took the midpoint of the liquid range; plateaus occur at the melting and boiling points' },
        { value: deg(0), error: 'assumed-water', why: 'used 0 °C as if every substance were water; each substance has its own melting and boiling points' },
        { value: deg(s.bp + 50), error: 'invented-a-temperature', why: 'plateaus sit exactly at the melting and boiling points, not at an unrelated temperature' },
      ].filter((c) => c.value !== deg(t))),
      explanation: `The flat regions of a heating curve are at the melting point (first) and the boiling point (second). For ${s.name} those are ${deg(s.mp)} and ${deg(s.bp)}, so the ${which} plateau is at ${deg(t)}.`,
    };
  },
});

register({
  id: 'chem1-10-heating-curve-compare',
  mental: true,
  chapterId: CH,
  section: '10-3',
  band: 3,
  name: 'Comparing parts of a heating curve: longer plateau, steeper slope, two substances',
  concepts: ['heating-curve-concepts', 'intermolecular-forces-boiling-point', 'intermolecular-vs-intramolecular'],
  generate: (rng, h) => {
    const kind = h.pick(['longer-plateau', 'steeper-slope', 'two-substances', 'which-process-releases']);
    if (kind === 'longer-plateau') {
      const s = h.pick(Object.values(HEAT_SUBSTANCES));
      return {
        variant: `${kind}-${s.name}`,
        stem: `A pure sample of ${s.name} is heated at a steady rate. Its enthalpy of fusion is ${s.fus} kJ/mol and its enthalpy of vaporization is ${s.vap} kJ/mol. Which flat region of its heating curve is longer, and why?`,
        ...h.choices('The boiling plateau, because vaporization takes more heat than fusion: every attraction between particles must be overcome.', [
          { value: 'The melting plateau, because melting takes more heat than vaporization.', error: 'fusion-greater-than-vaporization', why: 'ΔH(vaporization) is larger than ΔH(fusion), so vaporizing the sample takes more heat and more time' },
          { value: 'They are the same length, because both happen at a constant temperature.', error: 'equal-lengths', why: 'the length depends on the heat needed, not on the temperature; ΔH(vaporization) is much bigger' },
          { value: 'The boiling plateau, because the sample is hotter then.', error: 'temperature-explanation', why: 'the length is set by ΔH, not by how hot the plateau is' },
        ]),
        explanation: `At a steady heating rate, the time on a plateau is proportional to the heat absorbed there: n × ΔH. ΔH(vaporization) = ${s.vap} kJ/mol is about ${sig(s.vap / s.fus, 2)} times ΔH(fusion) = ${s.fus} kJ/mol, because boiling separates the particles completely, while melting only loosens them, so the boiling plateau is about ${sig(s.vap / s.fus, 2)} times longer.`,
      };
    }
    if (kind === 'steeper-slope') {
      const phases = [['ice', 2.09], ['liquid water', 4.18], ['steam', 1.86]];
      const steep = h.rng() < 0.7;
      const right = steep ? phases.reduce((a, b) => (a[1] < b[1] ? a : b)) : phases.reduce((a, b) => (a[1] > b[1] ? a : b));
      return {
        variant: `${kind}-${steep ? 'steepest' : 'shallowest'}`,
        stem: `Water is heated at a steady rate from ice at −30 °C to steam at 130 °C. The specific heats are ice 2.09, liquid water 4.18 and steam 1.86 J/(g·°C). Which warming segment of the curve is the ${steep ? 'STEEPEST' : 'SHALLOWEST'}?`,
        ...h.choices(`${right[0].charAt(0).toUpperCase()}${right[0].slice(1)} warming`, phases.filter((p) => p !== right).map((p) => ({ value: `${p[0].charAt(0).toUpperCase()}${p[0].slice(1)} warming`, error: 'slope-reversed', why: `the slope is the temperature rise per unit of heat, ΔT/q = 1/(m·c), so a ${steep ? 'smaller' : 'larger'} specific heat gives a ${steep ? 'steeper' : 'shallower'} line; ${p[0]} has c = ${p[1]}, ${steep ? 'larger' : 'smaller'} than ${right[0]}` })).concat([{ value: 'All three warming segments have the same slope.', error: 'slopes-equal', why: 'each phase has its own specific heat, so each slope differs' }])),
        explanation: `The slope of a heating curve (temperature against heat added) is ΔT/q = 1/(m × c). The ${steep ? 'smaller' : 'larger'} the specific heat, the ${steep ? 'steeper' : 'shallower'} the line. Specific heats: ice 2.09, liquid water 4.18, steam 1.86 J/(g·°C), so the ${steep ? 'steepest' : 'shallowest'} segment is ${right[0]} (c = ${right[1]}).`,
      };
    }
    if (kind === 'two-substances') {
      // Boiling points at least 40 °C apart, so "stronger attractions overall" is unarguable (benzene 80 and ethanol 78 are not).
      let a; let b;
      for (let i = 0; i < 100; i++) {
        [a, b] = pickN(h, Object.values(HEAT_SUBSTANCES).filter((x) => x.name !== 'mercury'), 2);
        if (Math.abs(a.bp - b.bp) >= 40) break;
      }
      const [hi, lo] = a.bp > b.bp ? [a, b] : [b, a];
      return {
        variant: `${kind}`,
        stem: `The heating curves of ${hi.name} (${hi.f}) and ${lo.name} (${lo.f}) are plotted on the same axes at 1 atm. Which statement about their boiling plateaus is correct?`,
        ...h.choices(`The ${hi.name} plateau is at a higher temperature (${deg(hi.bp)} against ${deg(lo.bp)}), because the attractions between ${hi.name} molecules are stronger overall.`, [
          { value: `The ${lo.name} plateau is at a higher temperature, because the attractions between its molecules are stronger.`, error: 'reversed-plateaus', why: `${hi.name} boils at ${deg(hi.bp)} and ${lo.name} at ${deg(lo.bp)}` },
          { value: 'Both plateaus are at 100 °C, because both are liquids at 1 atm.', error: 'assumed-water', why: '100 °C is the boiling point of water only' },
          { value: `The plateaus are at the same temperature but ${hi.name}'s is longer.`, error: 'same-temperature', why: 'the temperature of a boiling plateau is the boiling point, which differs between substances' },
        ]),
        explanation: `A boiling plateau sits at the boiling point. ${hi.name.charAt(0).toUpperCase()}${hi.name.slice(1)} boils at ${deg(hi.bp)} and ${lo.name} at ${deg(lo.bp)}; a higher boiling point reflects stronger intermolecular forces.`,
      };
    }
    const sets = [
      { q: 'Which of these processes RELEASES heat to the surroundings?', right: ['condensation', 'freezing', 'deposition'], wrong: ['melting', 'vaporization', 'sublimation'], word: 'release' },
      { q: 'Which of these processes ABSORBS heat from the surroundings?', right: ['melting', 'vaporization', 'sublimation'], wrong: ['condensation', 'freezing', 'deposition'], word: 'absorb' },
    ];
    const set = h.pick(sets);
    if (h.rng() < 0.55) {
      const TRANS = [
        { from: 'solid', to: 'liquid', name: 'melting', absorbs: true, subs: ['water', 'ethanol', 'benzene', 'ammonia', 'mercury'] },
        { from: 'liquid', to: 'solid', name: 'freezing', absorbs: false, subs: ['water', 'ethanol', 'benzene', 'ammonia', 'mercury'] },
        { from: 'liquid', to: 'gas', name: 'vaporization', absorbs: true, subs: ['water', 'ethanol', 'benzene', 'ammonia', 'mercury'] },
        { from: 'gas', to: 'liquid', name: 'condensation', absorbs: false, subs: ['water', 'ethanol', 'benzene', 'ammonia', 'mercury'] },
        { from: 'solid', to: 'gas', name: 'sublimation', absorbs: true, subs: ['iodine', 'naphthalene', 'dry ice (solid carbon dioxide)'] },
        { from: 'gas', to: 'solid', name: 'deposition', absorbs: false, subs: ['iodine', 'naphthalene', 'carbon dioxide'] },
      ];
      const tr = h.pick(TRANS);
      const rev = TRANS.find((x) => x.from === tr.to && x.to === tr.from);
      const sub = h.pick(tr.subs);
      const heat = (t) => (t.absorbs ? 'absorbs heat' : 'releases heat');
      const right = `${tr.name}, which ${heat(tr)}`;
      return {
        variant: `${kind}-name-${tr.name}`,
        stem: h.pick([
          `A sample of ${sub} changes from a ${tr.from} to a ${tr.to}. What is this change of state called, and does it absorb or release heat?`,
          `${sub.charAt(0).toUpperCase()}${sub.slice(1)} goes from the ${tr.from} state to the ${tr.to} state. Name the change and say whether heat is absorbed or released.`,
          `On a heating or cooling curve of ${sub}, the flat part where it changes from a ${tr.from} to a ${tr.to} is called what, and is heat absorbed or released there?`,
        ]),
        ...h.choices(right, [
          { value: `${tr.name}, which ${tr.absorbs ? 'releases heat' : 'absorbs heat'}`, error: 'name-right-heat-direction-reversed', why: `${tr.name} ${tr.absorbs ? 'pulls particles apart, so it ABSORBS heat' : 'lets attractions form, so it RELEASES heat'}` },
          { value: `${rev.name}, which ${heat(rev)}`, error: 'direction-of-change-reversed', why: `${rev.name} is the change from a ${rev.from} to a ${rev.to}; this sample goes from a ${tr.from} to a ${tr.to}` },
          { value: `${rev.name}, which ${rev.absorbs ? 'releases heat' : 'absorbs heat'}`, error: 'both-reversed', why: `the change is ${tr.name}, not ${rev.name}, and ${tr.name} ${tr.absorbs ? 'absorbs' : 'releases'} heat` },
        ]),
        explanation: `A ${tr.from} turning into a ${tr.to} is ${tr.name}. ${tr.absorbs ? 'The particles are pulled farther apart against their attractions, so heat is absorbed (endothermic).' : 'The particles come closer and attractions form, so heat is released (exothermic).'} The temperature stays constant during the change.`,
      };
    }
    return {
      variant: `${kind}-${set.word}`,
      stem: set.q,
      ...h.choices(h.pick(set.right), set.wrong.map((w) => ({ value: w, error: 'direction-of-heat-reversed', why: `${w} is ${set.word === 'release' ? 'endothermic: it needs heat to pull particles apart' : 'exothermic: forming attractions releases heat'}` }))),
      explanation: `Melting, vaporization and sublimation pull particles apart against their attractions, so they ABSORB heat (endothermic). Freezing, condensation and deposition are their reverses: attractions form and heat is RELEASED (exothermic).`,
    };
  },
});

// ---------------------------------------------------------------------------
// A table of temperature against time
// ---------------------------------------------------------------------------
register({
  id: 'chem1-10-heating-curve-table',
  chapterId: CH,
  section: '10-3',
  band: 3,
  name: 'Reading a table of temperature against time for a steadily heated sample',
  concepts: ['heating-curve-concepts'],
  generate: (rng, h) => {
    const mp = rndInt(h, -20, 60);
    const bp = mp + rndInt(h, 60, 140);
    const t0 = mp - rndInt(h, 15, 40);
    const slopeS = rndInt(h, 4, 8);
    const slopeL = rndInt(h, 3, 6);
    const slopeG = rndInt(h, 7, 12);
    const rows = [];
    let T = t0;
    let min = 0;
    while (T < mp) { rows.push([min, T]); T = Math.min(mp, T + slopeS); min += 1; if (T === mp) break; }
    const meltLen = rndInt(h, 3, 5);
    for (let i = 0; i < meltLen; i++) { rows.push([min, mp]); min += 1; }
    T = mp;
    while (T < bp) { T = Math.min(bp, T + slopeL); rows.push([min, T]); min += 1; if (T === bp) break; }
    const boilLen = rndInt(h, 6, 9);
    for (let i = 0; i < boilLen; i++) { rows.push([min, bp]); min += 1; }
    for (let i = 0; i < 3; i++) { T += slopeG; rows.push([min, T]); min += 1; }
    const kind = h.pick(['melting-point', 'boiling-point', 'state-at-time', 'boil-duration']);
    const first = (T0) => rows.findIndex((r) => r[1] === T0);
    const table = rows.map((r) => `${r[0]} min: ${r[1]} °C`).join('; ');
    const base = `A pure substance is heated at a constant rate and its temperature is recorded every minute at 1 atm. Readings: ${table}.`;
    const flatRuns = (value) => rows.filter((r) => r[1] === value).length;
    if (kind === 'melting-point' || kind === 'boiling-point') {
      const target = kind === 'melting-point' ? mp : bp;
      const other = kind === 'melting-point' ? bp : mp;
      return {
        variant: kind,
        stem: `${base} What is the ${kind === 'melting-point' ? 'melting point' : 'boiling point'} of the substance?`,
        ...h.choices(deg(target), [
          { value: deg(other), error: 'plateaus-swapped', why: 'swapped the two plateaus; the lower one is the melting point and the higher one the boiling point' },
          { value: deg(rows[0][1]), error: 'took-the-starting-temperature', why: 'took the first reading, not a plateau' },
          { value: deg(rows[rows.length - 1][1]), error: 'took-the-final-temperature', why: 'took the last reading, which is the hot gas, not a plateau' },
          { value: deg((mp + bp) / 2), error: 'took-the-midpoint', why: 'took a midpoint between the plateaus' },
        ]),
        explanation: `A pure substance's temperature stays constant during a change of state. The flat stretches are ${flatRuns(mp)} readings at ${deg(mp)} (melting) and ${flatRuns(bp)} readings at ${deg(bp)} (boiling). The lower is the melting point, the higher the boiling point.`,
      };
    }
    if (kind === 'boil-duration') {
      const meltMin = flatRuns(mp);
      const boilMin = flatRuns(bp);
      return {
        variant: kind,
        stem: `${base} For how many readings in a row does the temperature stay at the boiling point, and what does the length of that plateau tell you compared with the melting plateau?`,
        ...h.choices(`${boilMin} readings; it is longer than the melting plateau (${meltMin} readings) because vaporizing takes more heat than melting.`, [
          { value: `${meltMin} readings; it is shorter than the melting plateau because boiling needs less heat.`, error: 'plateaus-confused', why: `the boiling plateau is the one at ${deg(bp)}, with ${boilMin} readings` },
          { value: `${boilMin} readings; it is longer only because the substance is hotter then.`, error: 'temperature-explanation', why: 'the plateau lasts as long as the heat of vaporization takes to supply at this rate, not because of the temperature' },
          { value: `${boilMin + meltMin} readings; the two plateaus are one continuous flat stretch.`, error: 'merged-plateaus', why: 'the two plateaus are separated by the liquid warming from the melting point to the boiling point' },
        ]),
        explanation: `At a constant heating rate, time on a plateau is proportional to the heat absorbed there. The boiling plateau at ${deg(bp)} lasts ${boilMin} readings and the melting plateau at ${deg(mp)} lasts ${meltMin}, so vaporization took more heat, as expected (ΔH(vaporization) is much larger than ΔH(fusion)).`,
      };
    }
    const pickRow = h.pick(rows.filter((r, i) => i > 0));
    const state = (() => {
      if (pickRow[1] < mp) return 'solid';
      if (pickRow[1] === mp) return 'a mixture of solid and liquid';
      if (pickRow[1] < bp) return 'liquid';
      if (pickRow[1] === bp) return 'a mixture of liquid and gas';
      return 'gas';
    })();
    const all = ['solid', 'a mixture of solid and liquid', 'liquid', 'a mixture of liquid and gas', 'gas'];
    return {
      variant: kind,
      stem: `${base} What is the physical state of the sample at the reading ${pickRow[0]} min (${pickRow[1]} °C)?`,
      ...h.choices(state, all.filter((x) => x !== state).map((x) => ({ value: x, error: 'state-misread', why: `${pickRow[1]} °C is ${pickRow[1] < mp ? 'below the melting point' : pickRow[1] === mp ? 'exactly the melting point' : pickRow[1] < bp ? 'between the melting and boiling points' : pickRow[1] === bp ? 'exactly the boiling point' : 'above the boiling point'}, so the sample is ${state}` }))),
      explanation: `Melting point ${deg(mp)}, boiling point ${deg(bp)} (the plateaus). At a reading below ${deg(mp)} the sample is solid; exactly at the melting point it is solid and liquid together; between the plateaus it is liquid; at the boiling point liquid and gas together; above it, gas. ${pickRow[1]} °C is ${state}.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Names of the six changes of state, and which are endothermic
// ---------------------------------------------------------------------------
const CHANGES = [
  { name: 'melting', from: 'solid', to: 'liquid', endo: true, scene: 'an ice cube turns to water on a warm table' },
  { name: 'freezing', from: 'liquid', to: 'solid', endo: false, scene: 'water in a tray turns to ice in a freezer' },
  { name: 'vaporization', from: 'liquid', to: 'gas', endo: true, scene: 'a puddle of water slowly disappears in the sun' },
  { name: 'condensation', from: 'gas', to: 'liquid', endo: false, scene: 'water drops form on the outside of a cold glass' },
  { name: 'sublimation', from: 'solid', to: 'gas', endo: true, scene: 'dry ice (solid CO₂) shrinks and disappears without leaving a liquid' },
  { name: 'deposition', from: 'gas', to: 'solid', endo: false, scene: 'frost forms on a cold window directly from water vapor' },
];

register({
  id: 'chem1-10-phase-change-names',
  mental: true,
  chapterId: CH,
  section: '10-3',
  band: 1,
  name: 'Naming changes of state, and whether each absorbs or releases heat',
  concepts: ['heating-curve-concepts', 'intermolecular-vs-intramolecular'],
  generate: (rng, h) => {
    const kind = h.pick(['name-from-states', 'name-from-scene', 'name-from-scene', 'endo-or-exo', 'reverse-of']);
    const c = h.pick(CHANGES);
    const names = CHANGES.map((x) => x.name);
    if (kind === 'name-from-states') {
      return {
        variant: kind,
        stem: `What is the change of state in which a ${c.from} becomes a ${c.to}?`,
        ...h.choices(c.name, names.filter((n) => n !== c.name).map((n) => ({ value: n, error: 'wrong-change-of-state', why: `${n} is ${CHANGES.find((x) => x.name === n).from} → ${CHANGES.find((x) => x.name === n).to}, not ${c.from} → ${c.to}` }))),
        explanation: `${c.from.charAt(0).toUpperCase()}${c.from.slice(1)} → ${c.to} is ${c.name}. The six changes: melting (s→l), freezing (l→s), vaporization (l→g), condensation (g→l), sublimation (s→g), deposition (g→s).`,
      };
    }
    if (kind === 'name-from-scene') {
      return {
        variant: kind,
        stem: `${c.scene.charAt(0).toUpperCase()}${c.scene.slice(1)}. Which change of state is this?`,
        ...h.choices(c.name, names.filter((n) => n !== c.name).map((n) => ({ value: n, error: 'wrong-change-of-state', why: `${n} is ${CHANGES.find((x) => x.name === n).from} → ${CHANGES.find((x) => x.name === n).to}; here it is ${c.from} → ${c.to}` }))),
        explanation: `The sample goes from ${c.from} to ${c.to}, and that change is called ${c.name}.`,
      };
    }
    if (kind === 'endo-or-exo') {
      return {
        variant: kind,
        stem: `Is ${c.name} endothermic or exothermic?`,
        ...h.choices(c.endo ? 'Endothermic: it absorbs heat as the particles are pulled apart.' : 'Exothermic: it releases heat as the particles come together.', [
          { value: c.endo ? 'Exothermic: it releases heat as the particles come together.' : 'Endothermic: it absorbs heat as the particles are pulled apart.', error: 'direction-of-heat-reversed', why: `${c.name} goes ${c.from} → ${c.to}, ${c.endo ? 'which moves particles apart and needs heat' : 'which brings particles together and releases heat'}` },
          { value: 'Neither: no heat is exchanged when the temperature stays constant.', error: 'constant-temperature-means-no-heat', why: 'the temperature stays constant during a change of state BECAUSE the heat exchanged goes into or comes out of the attractions between particles' },
          { value: 'It depends only on the substance, never on the direction of the change.', error: 'substance-dependent', why: 'the direction fixes the sign: forming attractions always releases heat, overcoming them always absorbs it' },
        ]),
        explanation: `Changes that separate particles (melting, vaporization, sublimation) absorb heat and are endothermic. Their reverses (freezing, condensation, deposition) release the same heat and are exothermic. ${c.name.charAt(0).toUpperCase()}${c.name.slice(1)} is ${c.endo ? 'endothermic' : 'exothermic'}.`,
      };
    }
    const reverse = CHANGES.find((x) => x.from === c.to && x.to === c.from);
    return {
      variant: kind,
      stem: `What is the opposite change of state to ${c.name}?`,
      ...h.choices(reverse.name, names.filter((n) => n !== reverse.name).map((n) => ({ value: n, error: 'wrong-reverse', why: `${n} is ${CHANGES.find((x) => x.name === n).from} → ${CHANGES.find((x) => x.name === n).to}, but the reverse of ${c.name} (${c.from} → ${c.to}) is ${c.to} → ${c.from}` }))),
      explanation: `${c.name.charAt(0).toUpperCase()}${c.name.slice(1)} is ${c.from} → ${c.to}, so its reverse is ${c.to} → ${c.from}, which is ${reverse.name}.`,
    };
  },
});
