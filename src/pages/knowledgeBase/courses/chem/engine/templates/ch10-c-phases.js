// Chapter 10, section 10-4 "Phase Diagrams", and vapor pressure (the liquid-gas line of the diagram).
// Built 2026-11-30 for the ACS final. Walked from AcademiQ ch10-intermolecular-forces.md §10-4:
//   the state at a (T, P) point; the phase change along a constant-P or constant-T path; the triple point and the critical
//   point; water's backward-sloping solid-liquid line (ice is less dense); CO₂'s triple point above 1 atm so it sublimes
//   at 1 atm; supercritical fluid above the critical point                            -> pd-*
// The ACS guide asks the same things: SQ-9 (curves A and B, methanol vs 1-hexanol), SQ-11 (compress at constant T),
// PQ-24 (lowest vapor pressure), PQ-25 (IMF up: ΔHvap up, VP down), PQ-28..30 (normal boiling point, A to B).
//
// ✂️ The book reads temperatures off a diagram that is NOT drawn to scale and gets two of them wrong (its answer "sublimes
// at −58 °C at 0.3 kPa" and "boils at 78 °C at 50 kPa"; real water has a vapor pressure of 0.26 kPa at −10 °C and
// boils at about 81 °C at 50 kPa). No temperature here is read off that figure. Every state is decided from vapor-pressure
// DATA printed in the stem, and a point is only used if it is far enough from every boundary that nobody can argue with it.
//
// The diagram is modelled by Clausius-Clapeyron curves through two real anchors per curve, so a question's answer is
// computed, then checked against the same model by `phaseOf()`.

import { registerChemTemplate } from '../generator.js';
import { sig, fix, degC, shuffled, pickN, minusFixed } from './_gases.js';
import { SUBSTANCES, bySymbol, predict, agrees } from './_imf.js';

const CH = 'chem1-08-states-of-matter';
const register = (t) => registerChemTemplate(Object.assign({}, t, { generate: minusFixed(t.generate) }));
const K = (c) => c + 273.15;
const rndInt = (h, lo, hi) => h.int(lo, hi);

export const PD = {
  water: {
    name: 'water', f: 'H₂O', Tt: 0.01, Pt: 0.611, Tc: 374, Pc: 22064, slope: 'negative',
    anchorV: { T: 100, P: 101.325 }, anchorS: { T: -20, P: 0.103 },
    refVP: [[25, 3.17], [50, 12.3], [80, 47.4], [100, 101.3], [150, 476], [200, 1554], [250, 3973]], refSub: [[-30, 0.038], [-20, 0.103], [-10, 0.26]],
  },
  co2: {
    name: 'carbon dioxide', f: 'CO₂', Tt: -56.6, Pt: 518, Tc: 31.0, Pc: 7383, slope: 'positive',
    anchorV: { T: 31.0, P: 7383 }, anchorS: { T: -78.5, P: 101.325 },
    refVP: [[-50, 682], [-40, 1005], [-20, 1969], [0, 3485], [20, 5729]], refSub: [[-100, 14.7], [-90, 38], [-80, 90]],
  },
};

function curves(s) {
  const Tt = K(s.Tt);
  const bv = Math.log(s.anchorV.P / s.Pt) / (1 / Tt - 1 / K(s.anchorV.T));
  const bs = Math.log(s.anchorS.P / s.Pt) / (1 / Tt - 1 / K(s.anchorS.T));
  return {
    vp: (tC) => s.Pt * Math.exp(-bv * (1 / K(tC) - 1 / Tt)),
    sub: (tC) => s.Pt * Math.exp(-bs * (1 / K(tC) - 1 / Tt)),
  };
}

/** The phase at (T in °C, P in kPa), or null when the point is within reach of a boundary and so not worth asking. */
export function phaseOf(s, T, P) {
  const { vp, sub } = curves(s);
  const lnr = (a, b) => Math.abs(Math.log(a / b));
  if (T >= s.Tc && P >= s.Pc) return T > s.Tc + 12 && P > s.Pc * 1.25 ? 'supercritical fluid' : null;
  if (P < s.Pt) {
    if (lnr(P, s.Pt) < 0.7) return null;
    if (T < s.Tt - 3) return lnr(P, sub(T)) < 0.7 ? null : P > sub(T) ? 'solid' : 'gas';
    return T > s.Tt + 8 && T < s.Tt + 400 ? 'gas' : null;       // at and above the triple temperature, below the triple pressure: gas
  }
  if (lnr(P, s.Pt) < 0.7) return null;
  if (T < s.Tt - 8) return 'solid';
  if (T < s.Tt + 8) return null;
  if (T < s.Tc) {
    if (T > s.Tc - 12 && lnr(P, s.Pc) < 0.9) return null;
    if (P >= s.Pc) return 'liquid';
    return lnr(P, vp(T)) < 0.7 ? null : P > vp(T) ? 'liquid' : 'gas';
  }
  return P < s.Pc ? (T > s.Tc + 12 ? 'gas' : null) : null;
}

function samplePoint(h, s, region) {
  for (let i = 0; i < 4000; i++) {
    const T = s.Tt - 70 + h.rng() * (s.Tc + 90 - (s.Tt - 70));
    const P = Math.exp(Math.log(s.Pt / 25) + h.rng() * (Math.log(s.Pc * 4) - Math.log(s.Pt / 25)));
    const Tr = Math.round(T);
    const Pr = P >= 100 ? Math.round(P / 10) * 10 : P >= 10 ? Math.round(P) : Number(P.toPrecision(2));
    if (phaseOf(s, Tr, Pr) === region) return { T: Tr, P: Pr };
  }
  throw new Error(`no ${region} point found for ${s.name}`);
}

const kPa = (p) => `${p >= 1000 ? p.toLocaleString('en-US') : p} kPa`;
const dataText = (s) => `For ${s.name}: triple point ${degC(s.Tt, 2)} and ${s.Pt} kPa; critical point ${degC(s.Tc, 0)} and ${s.Pc.toLocaleString('en-US')} kPa. Vapor pressure of the liquid: ${s.refVP.map(([t, p]) => `${p} kPa at ${degC(t, 0)}`).join(', ')}. Vapor pressure of the solid: ${s.refSub.map(([t, p]) => `${p} kPa at ${degC(t, 0)}`).join(', ')}.`;

// ---------------------------------------------------------------------------
// The state at a point
// ---------------------------------------------------------------------------
register({
  id: 'chem1-10-pd-state-at-point',
  chapterId: CH,
  section: '10-4',
  band: 4,
  name: 'The state of water or CO₂ at a stated temperature and pressure',
  concepts: ['phase-diagrams'],
  generate: (rng, h) => {
    const s = h.pick([PD.water, PD.co2]);
    const region = h.pick(['solid', 'liquid', 'gas', 'liquid', 'gas', 'supercritical fluid']);
    const pt = samplePoint(h, s, region);
    const all = ['solid', 'liquid', 'gas', 'supercritical fluid'];
    return {
      variant: `${s.f}-${region}`,
      stem: `${dataText(s)} What is the state of ${s.name} at ${degC(pt.T, 0)} and ${kPa(pt.P)}?`,
      ...h.choices(region, all.filter((a) => a !== region).map((a) => ({ value: a, error: 'region-misjudged', why: `it is not ${a}: ${region === 'solid' ? 'the temperature is below the triple point' : region === 'supercritical fluid' ? 'both the temperature and the pressure exceed the critical values' : `compare the pressure with the vapor pressure at ${degC(pt.T, 0)}`}` }))),
      explanation: `${region === 'supercritical fluid' ? `${degC(pt.T, 0)} is above the critical temperature (${degC(s.Tc, 0)}) and ${kPa(pt.P)} is above the critical pressure (${s.Pc.toLocaleString('en-US')} kPa), so there is no distinct liquid or gas: a supercritical fluid.` : pt.T < s.Tt && region === 'solid' ? `${degC(pt.T, 0)} is below the triple-point temperature (${degC(s.Tt, 2)}), and ${kPa(pt.P)} is above the solid's vapor pressure at that temperature, so the substance is a solid.` : pt.T < s.Tt ? `${degC(pt.T, 0)} is below the triple-point temperature, and ${kPa(pt.P)} is below the vapor pressure of the solid there, so it is a gas (the solid would sublime).` : region === 'liquid' ? `${degC(pt.T, 0)} is above the triple-point temperature and ${kPa(pt.P)} is ${pt.P >= s.Pc ? 'above the critical pressure' : "above the liquid's vapor pressure at that temperature"}, so the substance is a liquid.` : `${kPa(pt.P)} is below the vapor pressure of the liquid at ${degC(pt.T, 0)}, so the liquid would boil away: a gas.`}`,
    };
  },
});

// ---------------------------------------------------------------------------
// The change along a heating or compression path
// ---------------------------------------------------------------------------
register({
  id: 'chem1-10-pd-path-change',
  chapterId: CH,
  section: '10-4',
  band: 4,
  name: 'Phase changes along a constant-pressure heating path or a constant-temperature compression',
  concepts: ['phase-diagrams'],
  generate: (rng, h) => {
    const s = h.pick([PD.water, PD.co2]);
    const heating = h.rng() < 0.6;
    if (heating) {
      const which = h.pick(['below-triple', 'between', 'between', 'above-critical']);
      let P;
      if (which === 'below-triple') P = Number((s.Pt * (0.04 + h.rng() * 0.3)).toPrecision(2));
      else if (which === 'between') P = Math.round(s.Pt * 2.5 + h.rng() * (s.Pc * 0.5 - s.Pt * 2.5));
      else P = Math.round((s.Pc * 1.6 + h.rng() * s.Pc) / 100) * 100;
      if (which === 'between') P = P >= 100 ? Math.round(P / 10) * 10 : P;
      const T0 = Math.round(s.Tt - 40 - h.rng() * 30);
      const T1 = Math.round(s.Tc + 60 + h.rng() * 60);
      const answers = { 'below-triple': 'sublimation: it goes directly from solid to gas', between: 'melting, then vaporization: solid, then liquid, then gas', 'above-critical': 'melting, then it becomes a supercritical fluid without ever boiling' };
      const right = answers[which];
      const pool = [
        'sublimation: it goes directly from solid to gas',
        'melting, then vaporization: solid, then liquid, then gas',
        'melting, then it becomes a supercritical fluid without ever boiling',
        'vaporization, then melting: liquid, then gas, then solid',
        'melting only: it stays a liquid at every higher temperature',
        'sublimation, then melting',
      ];
      const reasonWrong = {
        'sublimation: it goes directly from solid to gas': which === 'below-triple' ? '' : `the pressure ${kPa(P)} is ${P < s.Pt ? 'below' : 'above'} the triple-point pressure (${s.Pt} kPa), so ${P < s.Pt ? 'no liquid forms' : 'a liquid region is crossed'}`,
      };
      return {
        variant: `heat-${which}-${s.f}`,
        stem: `${dataText(s)} A sample of ${s.name} is held at a constant pressure of ${kPa(P)} and heated slowly from ${degC(T0, 0)} to ${degC(T1, 0)}. Which description of the changes it goes through is correct?`,
        ...h.choices(right, pool.filter((p) => p !== right).map((p) => ({ value: p, error: 'path-misjudged', why: `${reasonWrong[p] ?? `${kPa(P)} is ${P < s.Pt ? 'below' : P < s.Pc ? 'between the triple-point and critical pressures' : 'above the critical pressure'}, which fixes the sequence of changes`}` }))),
        explanation: `Compare ${kPa(P)} with the triple-point pressure (${s.Pt} kPa) and the critical pressure (${s.Pc.toLocaleString('en-US')} kPa).\n${which === 'below-triple' ? 'Below the triple-point pressure no liquid can exist, so heating crosses the solid-gas line: sublimation.' : which === 'between' ? 'Between them, heating crosses the solid-liquid line (melting), and then the liquid-gas line (vaporization).' : 'Above the critical pressure, heating crosses the solid-liquid line, then goes around the critical point: the liquid becomes a supercritical fluid gradually, with no boiling.'}`,
      };
    }
    const which = h.pick(['below-triple', 'between', 'above-critical-temp']);
    let T;
    if (which === 'below-triple') T = Math.round(s.Tt - 20 - h.rng() * 30);
    else if (which === 'between') T = Math.round(s.Tt + 15 + h.rng() * (s.Tc - 12 - (s.Tt + 15)));
    else T = Math.round(s.Tc + 20 + h.rng() * 50);
    const answers = {
      'below-triple': 'deposition: the gas becomes a solid directly, with no liquid',
      between: 'condensation: the gas becomes a liquid',
      'above-critical-temp': 'no change of state: it becomes a dense supercritical fluid gradually',
    };
    const right = answers[which];
    const pool = [
      'deposition: the gas becomes a solid directly, with no liquid',
      'condensation: the gas becomes a liquid',
      'no change of state: it becomes a dense supercritical fluid gradually',
      'sublimation: the gas becomes a solid directly, with no liquid',
      'freezing: the gas becomes a solid',
      'vaporization: the gas becomes a liquid',
    ];
    const wrongWhy = {
      'deposition: the gas becomes a solid directly, with no liquid': `${degC(T, 0)} is ${which === 'between' ? 'above the triple-point temperature, so a liquid region is crossed first' : 'above the critical temperature, so no change of state occurs'}`,
      'condensation: the gas becomes a liquid': which === 'below-triple' ? `${degC(T, 0)} is below the triple-point temperature, where no liquid can exist at any pressure` : `${degC(T, 0)} is above the critical temperature, where no pressure can liquefy a gas`,
      'no change of state: it becomes a dense supercritical fluid gradually': `${degC(T, 0)} is below the critical temperature, so compressing does produce a change of state`,
      'sublimation: the gas becomes a solid directly, with no liquid': 'that is the wrong name: sublimation is solid → gas; gas → solid is deposition',
      'freezing: the gas becomes a solid': 'freezing is liquid → solid; gas → solid is deposition',
      'vaporization: the gas becomes a liquid': 'that is the wrong name: vaporization is liquid → gas; gas → liquid is condensation',
    };
    return {
      variant: `compress-${which}-${s.f}`,
      stem: `${dataText(s)} A gas sample of ${s.name} at ${degC(T, 0)} is compressed slowly at constant temperature, starting from a very low pressure. What is the first change of state that occurs, if any?`,
      ...h.choices(right, pool.filter((p) => p !== right).map((p) => ({ value: p, error: 'path-misjudged', why: wrongWhy[p] }))),
      explanation: `Compare ${degC(T, 0)} with the triple-point temperature (${degC(s.Tt, 2)}) and the critical temperature (${degC(s.Tc, 0)}).\n${which === 'below-triple' ? 'Below the triple-point temperature the compression line crosses only the solid-gas line: deposition (no liquid forms).' : which === 'between' ? 'Between them the line crosses the liquid-gas line first: condensation, when the pressure reaches the vapor pressure at that temperature.' : 'Above the critical temperature no pressure can liquefy the gas; it just gets denser, becoming a supercritical fluid with no change of state.'}`,
    };
  },
});

// ---------------------------------------------------------------------------
// Names for the landmarks
// ---------------------------------------------------------------------------
register({
  id: 'chem1-10-pd-features',
  mental: true,
  chapterId: CH,
  section: '10-4',
  band: 2,
  name: 'Reading a phase diagram: triple point, critical point, normal boiling point, what the lines mean',
  concepts: ['phase-diagrams', 'vapor-pressure'],
  generate: (rng, h) => {
    const s = h.pick([PD.water, PD.co2]);
    const kind = h.pick(['triple', 'critical', 'normal-bp', 'line-meaning', 'at-1-atm', 'supercritical']);
    if (kind === 'triple') {
      return {
        variant: `${kind}-${s.f}`,
        stem: `The triple point of ${s.name} is ${degC(s.Tt, 2)} and ${s.Pt} kPa. What is true at that temperature and pressure?`,
        ...h.choices('Solid, liquid and gas all coexist in equilibrium.', [
          { value: 'Only the solid and the liquid coexist.', error: 'two-phases-only', why: 'the triple point is where all THREE boundary lines meet, so all three phases coexist' },
          { value: `The liquid boils at that temperature at any pressure.`, error: 'boiling-point-confused', why: 'the triple point is a single temperature-pressure pair, not the boiling point' },
          { value: 'The substance is a supercritical fluid.', error: 'critical-point-confused', why: 'the supercritical region is above the critical point, far from the triple point' },
        ]),
        explanation: `The triple point is the single combination of temperature and pressure at which the solid, liquid and gas phases are all in equilibrium. For ${s.name} it is ${degC(s.Tt, 2)} and ${s.Pt} kPa.`,
      };
    }
    if (kind === 'critical') {
      return {
        variant: `${kind}-${s.f}`,
        stem: `The critical point of ${s.name} is ${degC(s.Tc, 0)} and ${s.Pc.toLocaleString('en-US')} kPa. What happens to the substance at a temperature and pressure above this point?`,
        ...h.choices('There is no distinct liquid or gas; it is a single supercritical fluid.', [
          { value: 'It becomes a solid, because the pressure is so high.', error: 'high-pressure-means-solid', why: 'above the critical temperature, no pressure makes a liquid or a solid at this end of the diagram; it stays a fluid' },
          { value: 'The liquid and the solid coexist.', error: 'wrong-phases', why: 'the liquid-solid line is far to the left; above the critical point the liquid and gas lose their distinction' },
          { value: 'It boils at a constant temperature.', error: 'boiling-continues', why: 'boiling needs a liquid-gas boundary, which ends at the critical point' },
        ]),
        explanation: `The liquid-gas line ends at the critical point. Above both the critical temperature and the critical pressure, the liquid and the gas are indistinguishable: a supercritical fluid.`,
      };
    }
    if (kind === 'normal-bp') {
      return {
        variant: `${kind}`,
        stem: h.pick(['On a phase diagram, the normal boiling point of a substance is the temperature at which ____.', `On the phase diagram of ${s.name}, which describes the normal boiling point, if the substance has one?`, 'The normal boiling point of a substance is located on its phase diagram at the temperature where ____.']),
        ...h.choices('the liquid-gas line crosses a pressure of 1 atm (101.3 kPa)', [
          { value: 'the solid-liquid line crosses a pressure of 1 atm', error: 'normal-melting-point', why: 'that is the normal MELTING point' },
          { value: 'the three lines meet', error: 'triple-point', why: 'that is the triple point, which is at a different pressure for each substance' },
          { value: 'the liquid-gas line ends', error: 'critical-point', why: 'that is the critical point' },
        ]),
        explanation: `The normal boiling point is the boiling point at normal atmospheric pressure, 1 atm = 101.3 kPa: where the liquid-gas boundary (the vapor-pressure curve) is at that pressure. The normal melting point is where the solid-liquid line is at 1 atm.`,
      };
    }
    if (kind === 'line-meaning') {
      const LINES = [
        ['the solid-liquid line', 'solid and liquid are in equilibrium (melting and freezing at the same rate)'],
        ['the liquid-gas line', 'liquid and gas are in equilibrium, and the pressure is the vapor pressure at that temperature'],
        ['the solid-gas line', 'solid and gas are in equilibrium (sublimation and deposition at the same rate)'],
      ];
      const [name, meaning] = h.pick(LINES);
      return {
        variant: kind,
        stem: h.pick([`A point lying exactly on ${name} of a phase diagram means that ____.`, `On the phase diagram of ${s.name}, what does a point exactly on ${name} represent?`, `What is true of a sample of ${s.name} whose temperature and pressure place it exactly on ${name}?`]),
        ...h.choices(meaning, LINES.filter(([n]) => n !== name).map(([n, m]) => ({ value: m, error: 'line-confused', why: `that describes ${n}` })).concat([{ value: 'the substance is a single pure phase that is changing temperature', error: 'single-phase', why: 'a point ON a boundary line has two phases coexisting; a single phase fills the region between the lines' }])),
        explanation: `The lines of a phase diagram are the boundaries between regions. On a line, two phases coexist in equilibrium; ${name} separates ${name.replace('the ', '').replace(' line', '').split('-').join(' and ')}.`,
      };
    }
    if (kind === 'at-1-atm') {
      const co2 = s === PD.co2;
      return {
        variant: `${kind}-${s.f}`,
        stem: `${s.name.charAt(0).toUpperCase()}${s.name.slice(1)} has a triple-point pressure of ${s.Pt} kPa. What happens when the solid is heated slowly at a constant pressure of 1 atm (101.3 kPa)?`,
        ...h.choices(co2 ? 'It sublimes directly to a gas; no liquid forms at 1 atm.' : 'It melts to a liquid, and the liquid boils at a higher temperature.', [
          { value: co2 ? 'It melts to a liquid, and the liquid boils at a higher temperature.' : 'It sublimes directly to a gas; no liquid forms at 1 atm.', error: 'triple-pressure-compared-the-wrong-way', why: co2 ? `1 atm is BELOW the triple-point pressure of ${s.Pt} kPa, so no liquid can form` : `1 atm is ABOVE the triple-point pressure of ${s.Pt} kPa, so a liquid region is crossed` },
          { value: 'It stays a solid at every temperature.', error: 'never-changes', why: 'heating always eventually changes the state' },
          { value: 'It becomes a supercritical fluid.', error: 'critical-point-confused', why: '1 atm is far below the critical pressure' },
        ]),
        explanation: `${s.name.charAt(0).toUpperCase()}${s.name.slice(1)}'s triple-point pressure is ${s.Pt} kPa. ${co2 ? 'That is higher than 1 atm, so at 1 atm the heating path lies below the triple point and the solid-gas line is crossed: sublimation. This is why dry ice does not melt in the open air.' : 'That is lower than 1 atm, so at 1 atm the path crosses the solid-liquid line and then the liquid-gas line: ordinary melting and then boiling.'}`,
      };
    }
    return {
      variant: kind,
      stem: h.pick([`Carbon dioxide has a triple-point pressure of 518 kPa. Why can solid CO₂ (dry ice) not melt into a liquid at 1 atm?`, 'A block of dry ice left on a table at room pressure shrinks without leaving a puddle. Using the triple-point pressure of CO₂ (518 kPa), which statement explains why?', 'Why does dry ice sublime instead of melt in an open container?']),
      ...h.choices('1 atm (101.3 kPa) is below the triple-point pressure, so liquid CO₂ cannot exist at that pressure at any temperature.', [
        { value: 'Solid CO₂ is held together by covalent bonds that are too strong to melt.', error: 'covalent-bond-misconception', why: 'dry ice is held together by weak dispersion forces; the issue is the pressure' },
        { value: 'The critical temperature of CO₂ is below room temperature.', error: 'critical-temperature-confused', why: 'the critical temperature (31 °C) matters for how the gas can be liquefied by pressure, not for whether the solid melts at 1 atm' },
        { value: 'CO₂ molecules are nonpolar, so a nonpolar solid cannot melt.', error: 'nonpolar-cannot-melt', why: 'nonpolar solids such as iodine and naphthalene melt; CO₂ would melt too if the pressure were above 518 kPa' },
      ]),
      explanation: `A liquid is stable only at pressures above the triple-point pressure. For CO₂ that is 518 kPa, more than 5 atm, so at 1 atm the solid goes directly to gas (sublimation). Under 5.1 atm or more, solid CO₂ does melt.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Why water's solid-liquid line leans backward
// ---------------------------------------------------------------------------
register({
  id: 'chem1-10-pd-slope-density',
  mental: true,
  chapterId: CH,
  section: '10-4',
  band: 4,
  name: 'The slope of the solid-liquid line: density, pressure and melting',
  concepts: ['phase-diagrams'],
  generate: (rng, h) => {
    const kind = h.pick(['pressure-on-solid', 'density-to-slope', 'why-water', 'which-substance', 'pressure-on-liquid', 'which-line-leans-back', 'which-line-leans-back']);
    if (kind === 'pressure-on-liquid') {
      // The liquid sits a few degrees above its normal melting point and is then squeezed at constant temperature.
      const odd = h.rng() < 0.45;
      const sub = odd ? h.pick(['water', 'gallium', 'bismuth']) : h.pick(['benzene', 'naphthalene', 'lead', 'sodium', 'tin']);
      const dT = h.int(1, 4);
      const right = odd ? 'It stays liquid, because the melting point falls as the pressure rises, so the sample moves deeper into the liquid region.' : 'It freezes, because the melting point rises as the pressure rises, which puts the sample on the solid side of the line.';
      return {
        variant: `${kind}-${odd ? 'odd' : 'normal'}`,
        stem: `A sample of ${sub} is a liquid ${dT} °C above its melting point at 1 atm. The pressure is then raised sharply at constant temperature. What happens?`,
        ...h.choices(right, [
          { value: odd ? 'It freezes, because pressure always raises the melting point.' : 'It stays liquid, because pressure always lowers the melting point.', error: 'pressure-always-the-same-direction', why: odd ? `${sub} is one of the few substances whose solid is LESS dense than its liquid, so pressure lowers its melting point` : `the solid of ${sub} is denser than its liquid, so pressure raises its melting point` },
          { value: 'It boils, because raising the pressure raises the temperature of the liquid.', error: 'pressure-heats-the-sample', why: 'the temperature is held constant, and higher pressure suppresses boiling' },
          { value: 'Nothing changes, because the solid-liquid line does not depend on pressure.', error: 'no-pressure-dependence', why: 'the line tilts, so pressure shifts the melting point' },
        ]),
        explanation: odd
          ? `The solid of ${sub} is less dense than its liquid, so the solid-liquid line leans backward (negative slope). Raising the pressure favours the denser liquid and lowers the melting point, so a liquid already above the melting point is carried farther into the liquid region and does not freeze.`
          : `The solid of ${sub} is denser than its liquid, so the solid-liquid line slopes forward (positive slope). Raising the pressure favours the denser solid and raises the melting point; a liquid just above the old melting point is now below the new one, so it freezes.`,
      };
    }
    if (kind === 'which-line-leans-back') {
      const oddOne = h.pick(['water', 'gallium', 'bismuth']);
      const normals = pickN(h, ['benzene', 'naphthalene', 'carbon dioxide', 'lead', 'sodium', 'copper'], 3);
      return {
        variant: `${kind}-${oddOne}`,
        stem: `Four substances are ${shuffled(h, [oddOne, ...normals]).join(', ').replace(/, ([^,]+)$/, ' and $1')}. Only one of them is less dense as a solid than as a liquid. Whose solid-liquid line leans backward (negative slope)?`,
        ...h.choices(oddOne, normals.map((n) => ({ value: n, error: 'picked-a-normal-solid', why: `the solid of ${n} is denser than its liquid, which gives a positive slope; only ${oddOne} expands on freezing` }))),
        explanation: `A solid that is less dense than its liquid (it floats on it) gives a negative slope, because pressure favours the denser liquid and lowers the melting point. Water, gallium and bismuth expand on freezing; benzene, naphthalene, carbon dioxide, lead, sodium and copper contract, so their lines slope forward. The answer is ${oddOne}.`,
      };
    }
    if (kind === 'pressure-on-solid') {
      const water = h.rng() < 0.5;
      return {
        variant: `${kind}-${water ? 'water' : 'normal'}`,
        stem: water
          ? `Ice at −${h.int(1, 5)} °C is subjected to a very high pressure at constant temperature. What happens?`
          : `A solid ${h.pick(['sample of CO₂', 'sample of benzene', 'sample of naphthalene', 'metal'])} is just below its melting point and is then subjected to a very high pressure at constant temperature. For most substances, what happens?`,
        ...h.choices(water ? 'The ice melts, because the melting point of ice falls as the pressure rises.' : 'It stays solid, because the melting point rises as the pressure rises.', [
          { value: water ? 'The ice stays solid, because pressure always raises the melting point.' : 'It melts, because pressure always lowers the melting point.', error: 'pressure-always-the-same-direction', why: water ? 'water is the exception: its melting point FALLS with pressure' : 'for most substances the melting point RISES with pressure; water is the exception' },
          { value: 'It sublimes to a gas.', error: 'wrong-change', why: 'raising the pressure pushes the substance away from the gas region, not toward it' },
          { value: 'Nothing happens, because the melting point does not depend on pressure at all.', error: 'no-pressure-dependence', why: 'the solid-liquid line is nearly vertical but it does lean, so pressure shifts the melting point slightly' },
        ]),
        explanation: water ? `The solid-liquid line of water slopes up to the LEFT (negative slope): raising the pressure at a temperature just below 0 °C crosses the line into the liquid region, so ice melts under high pressure.` : `For most substances the solid-liquid line slopes up to the RIGHT (positive slope): raising the pressure at a temperature just below the melting point moves farther into the solid region, so the solid stays solid.`,
      };
    }
    if (kind === 'density-to-slope') {
      const denserSolid = h.rng() < 0.5;
      return {
        variant: `${kind}-${denserSolid ? 'solid-denser' : 'liquid-denser'}`,
        stem: `The ${denserSolid ? 'solid' : 'liquid'} form of a substance is denser than the ${denserSolid ? 'liquid' : 'solid'} form (as with ${denserSolid ? 'most substances' : 'water'}). What is the slope of its solid-liquid line, and what does pressure do to its melting point?`,
        ...h.choices(denserSolid ? 'Positive slope; raising the pressure raises the melting point.' : 'Negative slope; raising the pressure lowers the melting point.', [
          { value: denserSolid ? 'Negative slope; raising the pressure lowers the melting point.' : 'Positive slope; raising the pressure raises the melting point.', error: 'slope-reversed', why: `if the ${denserSolid ? 'solid' : 'liquid'} is denser, pressure favours the ${denserSolid ? 'solid' : 'liquid'}, so ${denserSolid ? 'it takes a higher temperature to melt' : 'melting happens more easily'}` },
          { value: 'Zero slope; pressure has no effect on the melting point.', error: 'no-effect', why: 'a density difference means a pressure effect, even if small' },
          { value: 'The slope depends only on the temperature of the sample.', error: 'temperature-only', why: 'the slope is set by which phase is denser (Le Chatelier)' },
        ]),
        explanation: `Raising the pressure favours the denser phase, since it takes up less volume. If the solid is denser, pressure favours the solid, so a higher temperature is needed to melt it (positive slope). If the liquid is denser, as with water, pressure favours the liquid and the melting point falls (negative slope).`,
      };
    }
    if (kind === 'why-water') {
      return {
        variant: kind,
        stem: 'The solid-liquid line of water leans to the left (negative slope), unlike that of most substances. Which statement correctly explains this?',
        ...h.choices('Liquid water is denser than ice, so raising the pressure favours the liquid and lowers the melting point.', [
          { value: 'Ice is denser than liquid water, so raising the pressure favours the solid.', error: 'density-reversed', why: 'ice floats; liquid water is the denser phase' },
          { value: 'Water has weaker hydrogen bonding in the solid than in the liquid.', error: 'hydrogen-bonding-reversed', why: 'in ice the hydrogen bonds form an open, rigid network; that open structure is why ice is LESS dense' },
          { value: 'Increasing pressure always raises melting points, so the negative slope is an artifact of the drawing.', error: 'dismissed-the-fact', why: 'the negative slope is real: it is the reason ice skates glide and why water is unusual' },
        ]),
        explanation: `In ice the molecules sit in an open hydrogen-bonded lattice, so ice is less dense than the liquid. Raising the pressure favours the denser phase (the liquid), so melting happens at a lower temperature: the line leans left.`,
      };
    }
    return {
      variant: kind,
      stem: 'Ice floats on liquid water, but solid benzene sinks in liquid benzene. Which statement about their solid-liquid lines is correct?',
      ...h.choices('Water\'s line slopes backward (negative); benzene\'s slopes forward (positive).', [
        { value: 'Both slope forward, because both are solids.', error: 'same-slope', why: 'water is the exception: ice is less dense than its liquid, so its line leans backward' },
        { value: 'Water\'s slopes forward; benzene\'s slopes backward.', error: 'slopes-swapped', why: 'ice floats, meaning the liquid is denser, which gives water the negative slope' },
        { value: 'Neither line has a slope, because the solid-liquid boundary is always vertical.', error: 'vertical', why: 'the line is steep but not exactly vertical; its tilt direction comes from the density difference' },
      ]),
      explanation: `A solid that floats on its liquid is less dense than the liquid, so pressure favours the liquid and the melting point falls with pressure: negative slope (water). A solid that sinks is denser, so pressure raises its melting point: positive slope (benzene, CO₂ and most substances).`,
    };
  },
});

// ---------------------------------------------------------------------------
// Vapor pressure: boiling when it equals the pressure above the liquid
// ---------------------------------------------------------------------------
const WATER_VP = [[20, 2.34], [40, 7.38], [60, 19.9], [80, 47.4], [100, 101.3], [120, 198.5]];
const vpTable = `Vapor pressure of water: ${WATER_VP.map(([t, p]) => `${p} kPa at ${t} °C`).join('; ')}.`;

register({
  id: 'chem1-10-vp-boiling-pressure',
  chapterId: CH,
  section: '10-4',
  band: 4,
  name: 'Boiling when the vapor pressure equals the pressure above: mountains, pressure cookers and vacuum',
  concepts: ['vapor-pressure', 'phase-diagrams'],
  generate: (rng, h) => {
    const kind = h.pick(['bp-at-pressure', 'bp-at-pressure', 'pressure-for-bp', 'pressure-for-bp', 'between-rows', 'between-rows', 'concept']);
    const unit = h.pick(['kPa', 'kPa', 'atm', 'torr']);
    const torrText = (kpa) => { const t = (kpa / 101.325) * 760; return t >= 1000 ? String(Math.round(t / 10) * 10) : sig(t); };
    const inUnit = (kpa) => (unit === 'kPa' ? `${kpa} kPa` : unit === 'atm' ? `${sig(kpa / 101.325)} atm` : `${torrText(kpa)} torr`);
    const convNote = (kpa) => (unit === 'kPa' ? '' : ` (${inUnit(kpa)} is about ${kpa} kPa)`);
    if (kind === 'between-rows') {
      const i = h.int(0, WATER_VP.length - 2);
      const [t1, p1] = WATER_VP[i];
      const [t2, p2] = WATER_VP[i + 1];
      const p = Math.round((p1 + (p2 - p1) * (0.25 + h.rng() * 0.5)) * 10) / 10;
      const brackets = WATER_VP.slice(0, -1).map((r, k) => `${r[0]} °C and ${WATER_VP[k + 1][0]} °C`);
      const right = brackets[i];
      return {
        variant: `${kind}-${t1}`,
        stem: `${vpTable} Water is in a vessel where the pressure above it is ${inUnit(p)}. Between which two table temperatures does the water boil?`,
        ...h.choices(right, pickN(h, brackets.filter((b, k) => k !== i), 3).map((b) => ({ value: b, error: 'wrong-bracket-of-the-table', why: `the pressure${convNote(p)} lies between the vapor pressures ${p1} kPa (${t1} °C) and ${p2} kPa (${t2} °C), so the water boils between ${t1} °C and ${t2} °C` }))),
        explanation: `Water boils when its vapor pressure equals the pressure above it.${unit === 'kPa' ? '' : ` First convert: ${inUnit(p)} is about ${p} kPa.`} ${p} kPa lies between ${p1} kPa (at ${t1} °C) and ${p2} kPa (at ${t2} °C), and the vapor pressure rises with temperature, so the water boils between ${t1} °C and ${t2} °C.`,
      };
    }
    if (kind === 'bp-at-pressure') {
      const row = h.pick(WATER_VP.filter(([t]) => t !== 100));
      const ctx = row[1] < 101.3 ? h.pick(['at the top of a very high mountain', 'in a partly evacuated chamber', 'on a high plateau']) : h.pick(['in a pressure cooker', 'in a sealed autoclave']);
      const others = WATER_VP.filter((r) => r !== row);
      return {
        variant: `${kind}-${row[0]}-${unit}`,
        stem: `${vpTable} At what temperature does water boil ${ctx}, where the air pressure above it is ${inUnit(row[1])}?`,
        ...h.choices(`${row[0]} °C`, [
          { value: '100 °C', error: 'assumed-normal-boiling-point', why: '100 °C is the boiling point only at 101.3 kPa; at a different pressure water boils at a different temperature' },
          ...pickN(h, others.filter(([t]) => t !== 100), 3).map(([t]) => ({ value: `${t} °C`, error: row[1] < 101.3 ? (t > row[0] ? 'lower-pressure-raises-bp' : 'wrong-row-of-the-table') : (t < row[0] ? 'higher-pressure-lowers-bp' : 'wrong-row-of-the-table'), why: `water boils when its vapor pressure equals the pressure above it; ${row[1]} kPa is the vapor pressure at ${row[0]} °C, not at ${t} °C` })),
        ]),
        explanation: `A liquid boils when its vapor pressure equals the pressure above it.${unit === 'kPa' ? '' : ` Convert first: ${inUnit(row[1])} is about ${row[1]} kPa.`} The table shows a vapor pressure of ${row[1]} kPa at ${row[0]} °C, so at ${row[1]} kPa water boils at ${row[0]} °C. ${row[1] < 101.3 ? 'Lower pressure means a lower boiling point' : 'Higher pressure means a higher boiling point, which is why a pressure cooker cooks faster'}.`,
      };
    }
    if (kind === 'pressure-for-bp') {
      const row = h.pick(WATER_VP.filter(([t]) => t !== 100));
      return {
        variant: `${kind}-${row[0]}-${unit}`,
        stem: `${vpTable} To what pressure must the air above water be adjusted for the water to boil at ${row[0]} °C? Give the answer in ${unit}.`,
        ...h.choices(inUnit(row[1]), [
          { value: inUnit(101.3), error: 'assumed-normal-pressure', why: `${inUnit(101.3)} makes water boil at 100 °C; for any other boiling temperature the pressure must change` },
          ...pickN(h, WATER_VP.filter((r) => r !== row && r[0] !== 100), 3).map(([t, p]) => ({ value: inUnit(p), error: 'wrong-row-of-the-table', why: `${inUnit(p)} is the vapor pressure at ${t} °C, not at ${row[0]} °C` })),
        ]),
        explanation: `Water boils at ${row[0]} °C when the pressure above it equals its vapor pressure at that temperature, ${row[1]} kPa (from the table).${unit === 'kPa' ? '' : ` In ${unit} that is ${inUnit(row[1])}.`}`,
      };
    }
    return {
      variant: kind,
      stem: 'A liquid boils when ____.',
      ...h.choices('its vapor pressure equals the pressure above its surface', [
        { value: 'its temperature reaches 100 °C', error: 'water-only', why: '100 °C is the normal boiling point of water only' },
        { value: 'its vapor pressure reaches zero', error: 'zero-vapor-pressure', why: 'a liquid has some vapor pressure at every temperature; it boils when that pressure reaches the outside pressure' },
        { value: 'all of its molecules have the same kinetic energy', error: 'same-ke', why: 'molecules always have a distribution of energies; boiling depends on the vapor pressure reaching the outside pressure' },
      ]),
      explanation: `At a given temperature the vapor pressure is the pressure of the vapor in equilibrium with the liquid. When it rises to the pressure above the liquid, bubbles of vapor can form throughout: the liquid boils. The normal boiling point is the temperature where the vapor pressure is 1 atm.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Which liquid has the higher vapor pressure
// ---------------------------------------------------------------------------
const NBP_LIQUIDS = [
  ['diethyl ether', '(C₂H₅)₂O', 35], ['acetone', '(CH₃)₂CO', 56], ['methanol', 'CH₃OH', 65], ['ethanol', 'C₂H₅OH', 78], ['water', 'H₂O', 100], ['1-butanol', 'C₄H₉OH', 118], ['pentane', 'C₅H₁₂', 36], ['hexane', 'C₆H₁₄', 69], ['carbon tetrachloride', 'CCl₄', 77],
];

register({
  id: 'chem1-10-vp-rank',
  mental: true,
  chapterId: CH,
  section: '10-4',
  band: 4,
  name: 'Ranking vapor pressures from boiling points or from the forces between molecules',
  concepts: ['vapor-pressure', 'intermolecular-forces-boiling-point'],
  generate: (rng, h) => {
    const kind = h.pick(['from-boiling-points', 'from-boiling-points', 'from-forces', 'which-curve']);
    if (kind === 'from-boiling-points') {
      let four;
      for (let i = 0; i < 100; i++) { four = pickN(h, NBP_LIQUIDS, 4); const s = four.map((x) => x[2]).sort((a, b) => a - b); if (s.every((v, k) => k === 0 || v - s[k - 1] >= 8)) break; }
      const highest = h.rng() < 0.6;
      const sorted = [...four].sort((a, b) => a[2] - b[2]);
      const right = highest ? sorted[0] : sorted[3];
      return {
        variant: `${kind}-${highest ? 'highest' : 'lowest'}`,
        stem: `The normal boiling points are ${four.map((x) => `${x[0]} ${x[2]} °C`).join(', ').replace(/, ([^,]+)$/, ' and $1')}. Which of these liquids has the ${highest ? 'HIGHEST' : 'LOWEST'} vapor pressure at 25 °C?`,
        ...h.choices(right[0], sorted.filter((x) => x !== right).map((x) => ({ value: x[0], error: highest ? 'picked-a-less-volatile-liquid' : 'picked-a-more-volatile-liquid', why: `${x[0]} boils at ${x[2]} °C, ${highest ? 'higher' : 'lower'} than ${right[0]} (${right[2]} °C), so at 25 °C it has a ${highest ? 'lower' : 'higher'} vapor pressure` }))),
        explanation: `A liquid with a low normal boiling point reaches a vapor pressure of 1 atm at a low temperature, so at any lower temperature (25 °C) its vapor pressure is relatively high. The liquid with the ${highest ? 'lowest' : 'highest'} boiling point (${right[0]}, ${right[2]} °C) has the ${highest ? 'highest' : 'lowest'} vapor pressure at 25 °C.`,
      };
    }
    if (kind === 'from-forces') {
      let a; let b; let p;
      for (let i = 0; i < 600; i++) {
        [a, b] = pickN(h, SUBSTANCES.filter((x) => x.type !== 'ionic' && x.bp > -60 && x.bp < 200), 2);
        if ((agrees(a, b) || agrees(b, a)) && (p = predict(a, b))) break;
        p = null;
      }
      if (!p) { a = bySymbol('C₂H₅OH'); b = bySymbol('CH₃OCH₃'); p = predict(a, b); }
      return {
        variant: `${kind}`,
        stem: `Which has the HIGHER vapor pressure at the same temperature, ${a.name} (${a.f}) or ${b.name} (${b.f})?`,
        ...h.choices(`${p.loser.name} (${p.loser.f}), because its molecules attract each other less`, [
          { value: `${p.winner.name} (${p.winner.f}), because its molecules attract each other more`, error: 'stronger-attractions-chosen', why: 'stronger attractions keep molecules in the liquid, LOWERING the vapor pressure' },
          { value: `${p.winner.name} (${p.winner.f}), because it has the larger molar mass`, error: 'molar-mass-only', why: 'a heavier molecule is not more volatile; what matters is the strength of attraction in the liquid' },
          { value: 'They have the same vapor pressure, because they are at the same temperature.', error: 'same-temperature-same-vp', why: 'the vapor pressure depends on the substance as well as the temperature' },
        ]),
        explanation: `${p.reason.charAt(0).toUpperCase()}${p.reason.slice(1)}, so ${p.winner.f} boils higher (${p.winner.bp} °C against ${p.loser.bp} °C). Weaker attractions let more molecules escape the liquid at a given temperature, so ${p.loser.f} has the higher vapor pressure.`,
      };
    }
    const pairs = [['methanol', 'CH₃OH', '1-hexanol', 'C₆H₁₃OH'], ['ethanol', 'C₂H₅OH', '1-butanol', 'C₄H₉OH'], ['pentane', 'C₅H₁₂', 'octane', 'C₈H₁₈'], ['acetone', '(CH₃)₂CO', '1-propanol', 'C₃H₇OH']];
    const [lo, loF, hi, hiF] = h.pick(pairs);
    const aIsHigherVp = h.rng() < 0.5;
    const T = h.pick([25, 30, 35, 40]);
    const [pa, pb] = aIsHigherVp ? [rndInt(h, 250, 450), rndInt(h, 40, 150)] : [rndInt(h, 40, 150), rndInt(h, 250, 450)];
    // lo has the weaker attractions, so it has the HIGHER vapor pressure; hi has the stronger attractions and the LOWER one.
    const right = aIsHigherVp ? `${lo}, because ${lo} has weaker attractions between its molecules than ${hi}` : `${hi}, because ${hi} has stronger attractions between its molecules than ${lo}`;
    return {
      variant: `${kind}-${aIsHigherVp ? 'A-higher' : 'A-lower'}`,
      stem: `Two vapor-pressure curves, A and B, are drawn for ${lo} (${loF}) and ${hi} (${hiF}). At ${T} °C curve A has a vapor pressure of ${pa} torr and curve B has ${pb} torr. Which statement correctly completes the sentence "Curve A is ..."?`,
      ...h.choices(right, [
        { value: aIsHigherVp ? `${hi}, because ${hi} has stronger attractions between its molecules than ${lo}` : `${lo}, because ${lo} has weaker attractions between its molecules than ${hi}`, error: 'curves-swapped-with-a-true-statement', why: `the statement about the attractions is true, but it goes with the other curve: a ${aIsHigherVp ? 'higher' : 'lower'} vapor pressure means ${aIsHigherVp ? 'weaker' : 'stronger'} attractions` },
        { value: aIsHigherVp ? `${lo}, because ${lo} has stronger attractions between its molecules than ${hi}` : `${hi}, because ${hi} has weaker attractions between its molecules than ${lo}`, error: 'attractions-reversed', why: 'stronger attractions keep molecules in the liquid and LOWER the vapor pressure' },
        { value: aIsHigherVp ? `${hi}, because ${hi} has weaker attractions between its molecules than ${lo}` : `${lo}, because ${lo} has stronger attractions between its molecules than ${hi}`, error: 'both-reversed', why: `${lo} has the weaker attractions (it is the smaller or less strongly bonded molecule) and ${hi} the stronger` },
      ]),
      explanation: `${lo} (${loF}) has weaker intermolecular attractions than ${hi} (${hiF}): ${hi === '1-hexanol' || hi === '1-butanol' ? 'both hydrogen-bond, but the larger molecule has stronger dispersion forces' : hi === 'octane' ? 'both have only dispersion forces, but the larger molecule has stronger ones' : 'it can hydrogen-bond, which the other cannot'}. Weaker attractions let more molecules escape into the vapor, so ${lo} has the higher vapor pressure. At ${T} °C curve A is at ${pa} torr and curve B at ${pb} torr, so curve A ${aIsHigherVp ? 'is the higher curve: ' + lo : 'is the lower curve: ' + hi}.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Relationships between intermolecular forces, ΔHvap, vapor pressure and boiling point
// ---------------------------------------------------------------------------
const DIRS = ['increases', 'decreases'];
register({
  id: 'chem1-10-vp-relationships',
  mental: true,
  chapterId: CH,
  section: '10-4',
  band: 2,
  name: 'How vapor pressure, boiling point and enthalpy of vaporization move with the forces and temperature',
  concepts: ['vapor-pressure', 'intermolecular-forces-boiling-point'],
  generate: (rng, h) => {
    const kind = h.pick(['imf-grid', 'imf-grid', 'temperature', 'amount-and-volume', 'normal-bp-meaning']);
    if (kind === 'imf-grid') {
      const stronger = h.rng() < 0.5;
      const props = h.pick([['enthalpy of vaporization', 'vapor pressure'], ['normal boiling point', 'vapor pressure at 25 °C'], ['enthalpy of vaporization', 'normal boiling point']]);
      const eff = (p) => (p.startsWith('vapor') ? (stronger ? 'decreases' : 'increases') : (stronger ? 'increases' : 'decreases'));
      const right = `${eff(props[0])}; ${eff(props[1])}`;
      const all = DIRS.flatMap((a) => DIRS.map((b) => `${a}; ${b}`));
      return {
        variant: `${kind}-${stronger ? 'stronger' : 'weaker'}`,
        stem: h.pick([
          `As the intermolecular forces in a liquid ${stronger ? 'increase' : 'decrease'}, its ${props[0]} ____ and its ${props[1]} ____.`,
          `Compare liquids X and Y, where the molecules of Y attract each other ${stronger ? 'more' : 'less'} strongly than those of X. Relative to X, the ${props[0]} of Y ____ and its ${props[1]} ____.`,
          `Going from one liquid to another whose intermolecular forces are ${stronger ? 'stronger' : 'weaker'}, the ${props[0]} ____ and the ${props[1]} ____.`,
        ]),
        ...h.choices(right, all.filter((x) => x !== right).map((x) => ({ value: x, error: 'relationship-misjudged', why: `stronger attractions raise ΔHvap and the boiling point (more energy is needed to separate molecules) and LOWER the vapor pressure (fewer molecules escape); weaker attractions do the reverse` }))),
        explanation: `Stronger intermolecular forces: the enthalpy of vaporization rises, the normal boiling point rises, and the vapor pressure at a given temperature falls. Weaker forces do the opposite. Here the forces ${stronger ? 'increase' : 'decrease'}: ${props[0]} ${eff(props[0])}, ${props[1]} ${eff(props[1])}.`,
      };
    }
    if (kind === 'temperature') {
      return {
        variant: kind,
        stem: 'What happens to the vapor pressure of a pure liquid, and to the fraction of its molecules with enough energy to escape, when its temperature is raised?',
        ...h.choices('Both increase.', [
          { value: 'The vapor pressure increases, but the fraction of molecules able to escape stays the same.', error: 'half-right', why: 'the vapor pressure rises BECAUSE a larger fraction of the molecules has enough energy to escape' },
          { value: 'Both decrease.', error: 'reversed', why: 'a hotter liquid has more energetic molecules, so more escape' },
          { value: 'The vapor pressure stays the same; only the boiling point changes.', error: 'ignored-temperature', why: 'vapor pressure depends strongly on temperature; the boiling point is the temperature where it reaches the outside pressure' },
        ]),
        explanation: `Raising the temperature shifts the speed (energy) distribution of the molecules to higher energies, so a larger fraction can overcome the attractions and escape into the vapor. The vapor pressure rises, often steeply.`,
      };
    }
    if (kind === 'amount-and-volume') {
      return {
        variant: kind,
        stem: 'A liquid is in equilibrium with its vapor in a closed container at constant temperature. The container\'s volume is then increased, and some liquid remains. What happens to the vapor pressure once equilibrium is re-established?',
        ...h.choices('It returns to its original value, which depends on the temperature and the liquid only.', [
          { value: 'It decreases, because the vapor now has more room.', error: 'boyle-misapplied', why: 'more liquid evaporates until the vapor pressure is back at its equilibrium value for that temperature' },
          { value: 'It increases, because more liquid evaporates.', error: 'overshoot', why: 'liquid evaporates only until the equilibrium value is restored, not beyond it' },
          { value: 'It becomes zero, because the container is larger.', error: 'zero', why: 'as long as some liquid remains, the vapor pressure is the equilibrium value at that temperature' },
        ]),
        explanation: `The vapor pressure of a liquid at a given temperature is a property of the liquid and the temperature alone. If the volume grows, a little more liquid evaporates until the pressure of the vapor is back to that value; it does not depend on the amount of liquid or the volume, so long as some liquid remains.`,
      };
    }
    return {
      variant: kind,
      stem: 'The normal boiling point of a liquid is the temperature at which its vapor pressure equals ____.',
      ...h.choices('1 atm (101.3 kPa, 760 torr)', [
        { value: '0 atm', error: 'zero', why: 'vapor pressure is never zero for a liquid' },
        { value: 'the pressure at its triple point', error: 'triple-point-confused', why: 'that gives the triple-point temperature, not the normal boiling point' },
        { value: 'the critical pressure of the liquid', error: 'critical-point-confused', why: 'that is the end of the liquid-gas line, at the critical temperature' },
      ]),
      explanation: `Boiling occurs when the vapor pressure equals the pressure above the liquid. The NORMAL boiling point is defined at normal atmospheric pressure, 1 atm = 101.3 kPa = 760 torr.`,
    };
  },
});
