// Chapter 9, section 9-5 "Effusion and Diffusion of Gases", plus kinetic molecular theory and real gases.
// Built 2026-11-30 for the ACS final. Walked from AcademiQ ch09-gases.md §9-5:
//   diffusion (mixing in open space) vs effusion (leaking through a pinhole); mean free path; at one T every gas has the
//   same average KE = ½mv², so lighter gases move faster                                   -> effusion-diffusion-concepts, kmt-*
//   rate H₂/rate O₂ = √(ℳO₂/ℳH₂) = 4; N₂ at 79 mL/s -> SO₂ at 52 mL/s                    -> graham-rate-ratio
//   4.46×10⁻⁵ mol Xe takes 243 s -> Ne takes 95.3 s; He balloon deflates to 2/3 in 8.0 h
//     -> air balloon to 1/2 in 32 h (rate = amount ÷ time)                                 -> graham-time
//   unknown gas effuses 1.66× faster than CO₂ -> 16.0 g/mol; H₂ is 8.97× faster -> 162     -> graham-molar-mass
// From the course SYLLABUS (Ch 9 lecture objectives), which the book does not cover: root-mean-square speed
// u = √(3RT/ℳ), "deviations from ideality ... resulting changes in molar volume and pressure", and "the components of the
// van der Waals equation". Those are -> rms-speed, real-gas-*, vdw-*.
// ACS: SQ-1, PQ-1, PQ-2 (ideal conditions), SQ-6, PQ-14..17 (Maxwell-Boltzmann, KMT, Graham).
//
// ✂️ The book has no real-gas section at all (9-3 only promises one "later"); the van der Waals constants below are the
// standard table values, and the questions state them in the stem.

import { registerChemTemplate } from '../generator.js';
import { sig, fix, degC, cToK, far, R_ATM, R_J, GASES, UNIQUE_MASS_GASES, REAL_GASES, shuffled, pickN, pickSpread } from './_gases.js';

const CH = 'chem1-08-states-of-matter';
const ATTRACTIVE = REAL_GASES.filter((g) => g.a > 1);   // gases whose attractions really do pull PV/nRT below 1 at moderate pressure (not He, H₂, Ne)
const three = (x) => Number(Number(x).toPrecision(3));
const rnd = (h, lo, hi) => three(lo + h.rng() * (hi - lo));
const rndInt = (h, lo, hi) => h.int(lo, hi);
const up = (v, u) => `${sig(v)} ${u}`;
const cap = (s) => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
const RATE_UNITS = ['mL/s', 'mL/min', 'cm³/s', 'L/min', 'mmol/s'];

// ---------------------------------------------------------------------------
// Graham's law: how fast
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-graham-rate-ratio',
  chapterId: CH,
  section: '9-5',
  band: 3,
  name: "Graham's law: relative rates of effusion, and the rate of a second gas",
  concepts: ['effusion-diffusion-grahams-law', 'kinetic-molecular-theory'],
  generate: (rng, h) => {
    const [light, heavy] = pickSpread(h, GASES, 2, 0.35).sort((a, b) => a.M - b.M);
    const r = Math.sqrt(heavy.M / light.M);
    const kind = h.pick(['rate-ratio', 'rate-ratio', 'rate-of-second', 'rate-of-second']);
    if (kind === 'rate-ratio') {
      return {
        variant: kind,
        stem: `At the same temperature, how many times faster does ${light.f} effuse than ${heavy.f}?`,
        ...h.choices(sig(r, 3), [
          { num: heavy.M / light.M, error: 'forgot-the-square-root', why: 'used the ratio of the molar masses itself. Graham\'s law is a ratio of SQUARE ROOTS: rate₁/rate₂ = √(ℳ₂/ℳ₁)' },
          { num: 1 / r, error: 'ratio-inverted', why: 'inverted the ratio, which gives how many times SLOWER the lighter gas is' },
          { num: Math.sqrt(light.M / heavy.M) * 1, error: 'ratio-inverted', why: 'inverted the molar-mass ratio inside the square root' },
          { num: heavy.M - light.M, error: 'subtracted-the-molar-masses', why: '"How many times" asks for a quotient, not a difference' },
          { num: (heavy.M / light.M) ** 2, error: 'squared-the-ratio', why: 'squared the molar-mass ratio; rates follow its square root' },
        ].filter((c) => c.num > 0 && far(r, c.num, 0.02)).map((c) => ({ value: sig(c.num, 3), error: c.error, why: c.why }))),
        explanation: `At the same temperature all gases have the same average kinetic energy, so the lighter gas has the higher speed, and the rate of effusion is proportional to that speed.\nGraham's law: rate(${light.f})/rate(${heavy.f}) = √(ℳ(${heavy.f})/ℳ(${light.f})) = √(${sig(heavy.M, 4)} ÷ ${sig(light.M, 4)}) = √${sig(heavy.M / light.M, 4)} = ${sig(r, 3)}.`,
      };
    }
    const unit = h.pick(RATE_UNITS);
    const r1 = h.pick([rndInt(h, 20, 150), rnd(h, 5, 90)]);
    const [A, B] = h.rng() < 0.5 ? [light, heavy] : [heavy, light];
    const r2 = r1 * Math.sqrt(A.M / B.M);
    return {
      variant: kind,
      stem: `Under certain conditions of temperature and pressure, ${A.f} effuses at ${sig(r1)} ${unit}. At what rate does ${B.f} effuse under the same conditions?`,
      ...h.choices(up(r2, unit), [
        { num: r1 * (A.M / B.M), error: 'forgot-the-square-root', why: 'used the ratio of the molar masses itself, without the square root' },
        { num: r1 * Math.sqrt(B.M / A.M), error: 'ratio-inverted', why: `inverted the ratio. ${B.f} is ${B.M < A.M ? 'lighter' : 'heavier'} than ${A.f}, so it must effuse ${B.M < A.M ? 'faster' : 'slower'}, not ${B.M < A.M ? 'slower' : 'faster'}` },
        { num: r1 * (B.M / A.M), error: 'inverted-and-no-root', why: 'inverted the ratio and also left out the square root' },
        { num: r1 * (A.M / B.M) ** 2, error: 'squared-the-ratio', why: 'squared the molar-mass ratio instead of taking its square root' },
        { num: r1 * Math.sqrt(A.M / B.M) / 2, error: 'halved-the-result', why: 'halved the result, as if comparing atoms with molecules' },
      ].filter((c) => c.num > 0 && far(r2, c.num, 0.02)).map((c) => ({ value: up(c.num, unit), error: c.error, why: c.why }))),
      explanation: `rate₁/rate₂ = √(ℳ₂/ℳ₁), so rate(${B.f}) = rate(${A.f}) × √(ℳ(${A.f})/ℳ(${B.f})).\n= ${sig(r1)} ${unit} × √(${sig(A.M, 4)} ÷ ${sig(B.M, 4)}) = ${sig(r1)} × ${sig(Math.sqrt(A.M / B.M), 4)} = ${sig(r2)} ${unit}.\nCheck the direction: ${B.f} is ${B.M < A.M ? 'lighter' : 'heavier'}, so it should effuse ${B.M < A.M ? 'faster' : 'slower'}: ${B.M < A.M ? r2 > r1 : r2 < r1 ? 'it does' : 'check the setup'}.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Graham's law: how long
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-graham-time',
  chapterId: CH,
  section: '9-5',
  band: 4,
  name: "Graham's law with times: the same amount of a second gas, or a balloon losing gas",
  concepts: ['effusion-diffusion-grahams-law', 'kinetic-molecular-theory'],
  generate: (rng, h) => {
    const kind = h.pick(['same-amount-time', 'same-amount-time', 'balloon-deflation']);
    const [lo, hi] = pickSpread(h, GASES, 2, 0.35).sort((a, b) => a.M - b.M);
    if (kind === 'same-amount-time') {
      const [A, B] = h.rng() < 0.5 ? [lo, hi] : [hi, lo];
      const t1 = h.pick([rndInt(h, 40, 400), rnd(h, 20, 300)]);
      const t2 = t1 * Math.sqrt(B.M / A.M);
      const nMol = h.pick([2.50e-5, 4.46e-5, 1.20e-4, 6.00e-3]);
      return {
        variant: `${kind}-${B.M < A.M ? 'faster' : 'slower'}`,
        stem: `It takes ${sig(t1)} s for ${nMol.toExponential(2)} mol of ${A.f} to effuse through a tiny hole. Under the same conditions, how long will it take ${nMol.toExponential(2)} mol of ${B.f} to effuse?`,
        ...h.choices(up(t2, 's'), [
          { num: t1 * (B.M / A.M), error: 'forgot-the-square-root', why: 'used the ratio of the molar masses itself, without the square root' },
          { num: t1 * Math.sqrt(A.M / B.M), error: 'rate-ratio-used-for-time', why: 'used the ratio for RATES directly on the times. A faster gas takes LESS time, so the ratio for times is the inverse of the one for rates' },
          { num: t1 * (A.M / B.M), error: 'inverted-and-no-root', why: 'inverted the ratio and also left out the square root' },
          { num: t1 * (B.M / A.M) ** 2, error: 'squared-the-ratio', why: 'squared the molar-mass ratio instead of taking its square root' },
          { num: t1 * Math.sqrt(B.M / A.M) * 2, error: 'doubled-the-result', why: 'doubled the result, as if comparing atoms with molecules' },
        ].filter((c) => c.num > 0 && far(t2, c.num, 0.02)).map((c) => ({ value: up(c.num, 's'), error: c.error, why: c.why }))),
        explanation: `For the same amount of gas, rate = amount ÷ time, so the times are in the inverse ratio of the rates: time(${B.f})/time(${A.f}) = rate(${A.f})/rate(${B.f}) = √(ℳ(${B.f})/ℳ(${A.f})).\ntime(${B.f}) = ${sig(t1)} s × √(${sig(B.M, 4)} ÷ ${sig(A.M, 4)}) = ${sig(t1)} × ${sig(Math.sqrt(B.M / A.M), 4)} = ${sig(t2)} s.\nCheck: ${B.f} is ${B.M < A.M ? 'lighter, so it should effuse faster and take LESS time' : 'heavier, so it should effuse slower and take MORE time'}.`,
      };
    }
    // The book's balloon: a light gas loses a fraction in a known time; how long for a heavier gas to lose another fraction?
    const FR1 = [[1 / 3, '1/3'], [1 / 4, '1/4'], [1 / 5, '1/5'], [2 / 5, '2/5']];
    const FR2 = [[1 / 2, '1/2'], [1 / 3, '1/3'], [3 / 5, '3/5'], [1 / 4, '1/4']];
    const [f1, f1Text] = h.pick(FR1);
    const [f2, f2Text] = h.pick(FR2.filter(([v]) => Math.abs(v - f1) > 1e-9));
    const t1 = h.pick([4.0, 6.0, 8.0, 10.0, 12.0]);
    const t2 = t1 * (f2 / f1) * Math.sqrt(hi.M / lo.M);
    const frac = (f) => (Math.abs(f - f1) < 1e-9 ? f1Text : f2Text);
    return {
      variant: kind,
      stem: `A balloon filled with ${lo.f} loses ${frac(f1)} of its gas by effusion through the rubber in ${sig(t1)} h. An identical balloon filled with the same number of moles of ${hi.f} is left under the same conditions. How long until it has lost ${frac(f2)} of its gas?`,
      ...h.choices(up(t2, 'h'), [
        { num: t1 * Math.sqrt(hi.M / lo.M), error: 'ignored-the-different-amounts', why: 'compared the two times directly. The two balloons are asked to lose DIFFERENT fractions, so the amounts must be built into the rates (rate = amount ÷ time)' },
        { num: t1 * (f2 / f1) * (hi.M / lo.M), error: 'forgot-the-square-root', why: 'used the ratio of molar masses itself, without the square root' },
        { num: t1 * (f2 / f1) * Math.sqrt(lo.M / hi.M), error: 'rate-ratio-used-for-time', why: 'used the ratio for rates on the time; the heavier gas is slower and must take LONGER' },
        { num: t1 * (f1 / f2) * Math.sqrt(hi.M / lo.M), error: 'amount-ratio-inverted', why: 'inverted the ratio of the amounts lost' },
        { num: t1 * (f2 / f1), error: 'ignored-the-molar-masses', why: 'accounted for the different amounts but treated the two gases as if they effuse equally fast' },
      ].filter((c) => c.num > 0 && far(t2, c.num, 0.02)).map((c) => ({ value: up(c.num, 'h'), error: c.error, why: c.why }))),
      explanation: `Rate = amount lost ÷ time. ${lo.f}: rate = (${frac(f1)}) ÷ ${sig(t1)} h.\nGraham: rate(${hi.f}) = rate(${lo.f}) × √(ℳ(${lo.f})/ℳ(${hi.f})) = rate(${lo.f}) × √(${sig(lo.M, 4)} ÷ ${sig(hi.M, 4)}) = rate(${lo.f}) × ${sig(Math.sqrt(lo.M / hi.M), 4)}.\nTime for ${hi.f} to lose ${frac(f2)}: time = amount ÷ rate = (${frac(f2)}) ÷ [(${frac(f1)} ÷ ${sig(t1)} h) × ${sig(Math.sqrt(lo.M / hi.M), 4)}] = ${sig(t2)} h.\nThe heavier gas is slower, so the answer must be longer than the lighter gas needs for the same fraction: ${sig(t1 * (f2 / f1))} h.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Graham's law: the molar mass of an unknown
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-graham-molar-mass',
  chapterId: CH,
  section: '9-5',
  band: 4,
  name: "Graham's law backwards: the molar mass of an unknown gas",
  concepts: ['effusion-diffusion-grahams-law', 'kinetic-molecular-theory'],
  generate: (rng, h) => {
    const style = h.pick(['rate', 'rate', 'time-based']);
    const identify = h.rng() < 0.4;
    // The unknown must have no twin of nearly the same molar mass (N₂/CO, CO₂/C₃H₈), and sit at least 1.5x away from the known gas.
    const unknown = h.pick(UNIQUE_MASS_GASES);
    let wantFaster = h.rng() < 0.5;
    let pool = GASES.filter((g) => (wantFaster ? g.M > unknown.M * 1.5 : g.M < unknown.M / 1.5));
    if (!pool.length) {
      wantFaster = !wantFaster;
      pool = GASES.filter((g) => (wantFaster ? g.M > unknown.M * 1.5 : g.M < unknown.M / 1.5));
    }
    const known = h.pick(pool);
    const kind = style === 'time-based' ? 'time-based' : wantFaster ? 'unknown-faster' : 'unknown-slower';
    const ratio = Math.sqrt(known.M / unknown.M);   // rate(unknown) / rate(known)
    const rShown = three(ratio >= 1 ? ratio : 1 / ratio);
    const isFaster = ratio >= 1;
    let Mcalc;
    let stem;
    let wrongs;
    let how;
    const ask = identify ? 'Which gas is the unknown?' : 'What is the molar mass of the unknown gas?';
    {
      if (kind === 'time-based') {
        const tKnown = rndInt(h, 40, 200);
        const tUnknown = three(tKnown * (isFaster ? 1 / rShown : rShown));
        Mcalc = known.M * (tUnknown / tKnown) ** 2;
        stem = `The same amount of an unknown gas and of ${known.f} effuse through the same small hole under identical conditions. The unknown gas takes ${sig(tUnknown)} s and ${known.f} takes ${sig(tKnown)} s. ${ask}`;
        wrongs = [
          { M: known.M * (tUnknown / tKnown), error: 'forgot-the-square', why: 'used the ratio of the times itself. Graham\'s law squares the ratio of the times' },
          { M: known.M * (tKnown / tUnknown) ** 2, error: 'ratio-inverted', why: 'inverted the time ratio, which treats a longer time as a faster gas' },
          { M: known.M * (tKnown / tUnknown), error: 'inverted-and-no-square', why: 'inverted the time ratio and also forgot to square it' },
          { M: known.M * Math.sqrt(tUnknown / tKnown), error: 'square-root-instead-of-square', why: 'took the square root of the time ratio instead of squaring it. The law has the square root on the molar-mass side' },
        ];
        how = `Same amount, so time is inversely proportional to rate: rate(unknown)/rate(${known.f}) = t(${known.f})/t(unknown) = √(ℳ(${known.f})/ℳ(unknown)).\nSquare both sides: ℳ(unknown) = ℳ(${known.f}) × (t(unknown)/t(${known.f}))² = ${sig(known.M, 4)} × (${sig(tUnknown)} ÷ ${sig(tKnown)})² = ${sig(Mcalc)} g/mol.`;
      } else {
        const faster = kind === 'unknown-faster';
        const r = three(faster ? Math.sqrt(known.M / unknown.M) : Math.sqrt(unknown.M / known.M));
        Mcalc = faster ? known.M / (r * r) : known.M * r * r;
        stem = faster
          ? `An unknown gas effuses ${sig(r)} times more rapidly than ${known.f} under the same conditions. ${ask}`
          : `${cap(known.f)} effuses ${sig(r)} times more rapidly than an unknown gas under the same conditions. ${ask}`;
        wrongs = faster
          ? [
            { M: known.M / r, error: 'forgot-the-square', why: 'divided by the ratio of the rates itself. Graham\'s law has a square root on the molar masses, so the rate ratio must be SQUARED' },
            { M: known.M * r * r, error: 'direction-reversed', why: 'treated the unknown as the SLOWER gas. A faster gas is the lighter one, so its molar mass must be smaller than the known gas\'s' },
            { M: known.M * r, error: 'direction-reversed-and-no-square', why: 'multiplied by the rate ratio itself, which reverses the direction and also forgets to square it' },
            { M: known.M / Math.sqrt(r), error: 'square-root-instead-of-square', why: 'took the square root of the rate ratio instead of squaring it' },
          ]
          : [
            { M: known.M * r, error: 'forgot-the-square', why: 'multiplied by the ratio of the rates itself. Graham\'s law has a square root on the molar masses, so the rate ratio must be SQUARED' },
            { M: known.M / (r * r), error: 'direction-reversed', why: 'treated the unknown as the FASTER gas. The unknown is slower, so it is the heavier one and its molar mass must be larger than the known gas\'s' },
            { M: known.M / r, error: 'direction-reversed-and-no-square', why: 'divided by the rate ratio itself, which reverses the direction and also forgets to square it' },
            { M: known.M * Math.sqrt(r), error: 'square-root-instead-of-square', why: 'took the square root of the rate ratio instead of squaring it' },
          ];
        how = faster
          ? `rate(unknown)/rate(${known.f}) = √(ℳ(${known.f})/ℳ(unknown)) = ${sig(r)}.\nSquare both sides: ℳ(${known.f})/ℳ(unknown) = ${sig(r)}² = ${sig(r * r, 4)}, so ℳ(unknown) = ${sig(known.M, 4)} ÷ ${sig(r * r, 4)} = ${sig(Mcalc)} g/mol.`
          : `rate(${known.f})/rate(unknown) = √(ℳ(unknown)/ℳ(${known.f})) = ${sig(r)}.\nSquare both sides: ℳ(unknown)/ℳ(${known.f}) = ${sig(r)}² = ${sig(r * r, 4)}, so ℳ(unknown) = ${sig(known.M, 4)} × ${sig(r * r, 4)} = ${sig(Mcalc)} g/mol.`;
      }
    }
    if (!identify) {
      return {
        variant: `numeric-${kind}`,
        stem,
        ...h.choices(up(Mcalc, 'g/mol'), wrongs.filter((c) => c.M > 0 && far(Mcalc, c.M, 0.02)).map((c) => ({ value: up(c.M, 'g/mol'), error: c.error, why: c.why }))),
        explanation: how,
      };
    }
    // Identify: the nearest real gas to the calculated molar mass, with decoys at the mistakes' values.
    const target = GASES.reduce((best, g) => (Math.abs(Math.log(g.M / Mcalc)) < Math.abs(Math.log(best.M / Mcalc)) ? g : best));
    if (Math.abs(Math.log(target.M / Mcalc)) > 0.06) {
      // The data do not land on a real gas; ask for the number instead so nothing is forced.
      return {
        variant: `numeric-${kind}`,
        stem: stem.replace('Which gas is the unknown?', 'What is the molar mass of the unknown gas?'),
        ...h.choices(up(Mcalc, 'g/mol'), wrongs.filter((c) => c.M > 0 && far(Mcalc, c.M, 0.02)).map((c) => ({ value: up(c.M, 'g/mol'), error: c.error, why: c.why }))),
        explanation: how,
      };
    }
    const taken = new Set([target.id]);
    const decoys = [];
    for (const w of wrongs) {
      const g = GASES.filter((x) => !taken.has(x.id)).reduce((best, x) => (!best || Math.abs(Math.log(x.M / w.M)) < Math.abs(Math.log(best.M / w.M)) ? x : best), null);
      if (g && far(target.M, g.M, 0.12) && Math.abs(Math.log(g.M / w.M)) < 0.3) { taken.add(g.id); decoys.push({ value: `${g.name} (${g.f})`, error: w.error, why: `${w.why}; that gives about ${sig(w.M, 3)} g/mol, which points to ${g.f}` }); }
    }
    for (const g of shuffled(h, GASES)) {
      if (decoys.length >= 4) break;
      if (taken.has(g.id) || !far(target.M, g.M, 0.2)) continue;
      taken.add(g.id);
      decoys.push({ value: `${g.name} (${g.f})`, error: 'molar-mass-does-not-match', why: `${g.f} has a molar mass of ${sig(g.M, 4)} g/mol, not about ${sig(Mcalc, 3)} g/mol` });
    }
    return {
      variant: `identify-${kind}`,
      stem,
      ...h.choices(`${target.name} (${target.f})`, decoys),
      explanation: `${how}\nThat is closest to ${target.name}, ${target.f} (${sig(target.M, 4)} g/mol).`,
    };
  },
});

// ---------------------------------------------------------------------------
// Effusion, diffusion and the picture behind them
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-effusion-diffusion-concepts',
  mental: true,
  chapterId: CH,
  section: '9-5',
  band: 2,
  name: 'Effusion versus diffusion, mean free path, and which gas escapes first',
  concepts: ['effusion-diffusion-grahams-law', 'kinetic-molecular-theory'],
  generate: (rng, h) => {
    const kind = h.pick(['classify', 'classify', 'mean-free-path', 'uniform-no-flow', 'escapes-first', 'mass-quadrupled']);
    if (kind === 'classify') {
      const SCENES = [
        { text: 'The smell of baking bread reaches the far end of a house.', answer: 'diffusion' },
        { text: 'Perfume released at one corner of a room is soon noticed in the opposite corner.', answer: 'diffusion' },
        { text: 'Two gases, hydrogen and oxygen, in connected flasks mix after a stopcock is opened.', answer: 'diffusion' },
        { text: 'Helium slowly escapes through a tiny pinhole in a party balloon.', answer: 'effusion' },
        { text: 'Gas inside a tank leaks into a vacuum through a hole much narrower than the distance between its molecules.', answer: 'effusion' },
        { text: 'A trace of gas escapes from a sealed chamber through a very small puncture into the surrounding vacuum.', answer: 'effusion' },
      ];
      const s = h.pick(SCENES);
      const other = s.answer === 'diffusion' ? 'effusion' : 'diffusion';
      return {
        variant: `${kind}-${s.answer}`,
        stem: `${s.text} Which process does this describe?`,
        ...h.choices(s.answer, [
          { value: other, error: 'effusion-diffusion-swapped', why: `${other} is ${other === 'effusion' ? 'passage of gas through a tiny hole into a vacuum or a region of much lower pressure' : 'the spreading and mixing of gases through space by random motion'}, which is not what is happening here` },
          { value: 'neither: this is a chemical reaction', error: 'called-it-a-reaction', why: 'no new substance forms; this is only the movement of gas particles' },
          { value: 'condensation', error: 'wrong-phase-change', why: 'condensation is gas turning to liquid, which does not occur in this scene' },
        ]),
        explanation: `Diffusion is the spreading and mixing of gas particles through space by random motion, from where they are concentrated to where they are not. Effusion is the passage of gas particles through a tiny hole into a vacuum or a much lower pressure. This scene is ${s.answer}.`,
      };
    }
    if (kind === 'mean-free-path') {
      const dir = h.pick(['lowered', 'raised']);
      const answer = dir === 'lowered' ? 'longer' : 'shorter';
      return {
        variant: `${kind}-${dir}`,
        stem: `The pressure of a gas is ${dir} at constant temperature. The average distance a molecule travels between collisions (its mean free path) becomes ____.`,
        ...h.choices(answer, [
          { value: answer === 'longer' ? 'shorter' : 'longer', error: 'mean-free-path-reversed', why: 'reversed the effect. Lower pressure means fewer molecules per volume and so fewer collisions; higher pressure means more' },
          { value: 'unchanged, because it depends only on temperature', error: 'ignored-pressure', why: 'the mean free path depends on how crowded the molecules are, which is set by the pressure' },
          { value: 'zero', error: 'absurd-option', why: 'molecules travel a distance between collisions in any gas' },
        ]),
        explanation: `Pressure ${dir} at constant T means ${dir === 'lowered' ? 'fewer' : 'more'} molecules in each litre, so each molecule meets another ${dir === 'lowered' ? 'less' : 'more'} often and its mean free path is ${answer}.`,
      };
    }
    if (kind === 'uniform-no-flow') {
      return {
        variant: kind,
        stem: 'Two gases mix in a closed container until their concentrations are the same everywhere. What is true afterward?',
        ...h.choices('The molecules are still moving, but there is no net flow of either gas from one region to another.', [
          { value: 'The molecules stop moving, so there is no further diffusion.', error: 'molecules-stop', why: 'the molecules never stop; what stops is the NET movement, because as many go each way as the other' },
          { value: 'The lighter gas keeps moving toward the heavier gas until it is all in one half.', error: 'lighter-gas-keeps-going', why: 'mixing continues only until the concentration is uniform; speeds do not cause an unmixing' },
          { value: 'The gases react with each other, which stops the diffusion.', error: 'called-it-a-reaction', why: 'diffusion stops because the mixture is uniform, not because of a reaction' },
        ]),
        explanation: `Diffusion is a net movement from where a gas is more concentrated to where it is less concentrated. Once the concentration is uniform, particles still move at the same speeds and still collide, but as many cross in one direction as in the other, so the net flow is zero.`,
      };
    }
    if (kind === 'escapes-first') {
      const four = pickSpread(h, GASES.filter((g) => g.M < 100), 4, 0.15).sort((a, b) => a.M - b.M);
      return {
        variant: kind,
        stem: `A tank contains a mixture of ${four.map((g) => g.f).join(', ').replace(/, ([^,]+)$/, ' and $1')} at the same temperature, with a tiny leak. Which gas leaks out (effuses) fastest?`,
        ...h.choices(four[0].f, four.slice(1).map((g) => ({ value: g.f, error: 'picked-a-heavier-gas', why: `${g.f} has a molar mass of ${sig(g.M, 4)} g/mol, more than ${four[0].f} (${sig(four[0].M, 4)} g/mol), so its molecules are slower and effuse more slowly` }))),
        explanation: `Every gas in the tank has the same average kinetic energy at that temperature, so the lightest molecules move fastest and effuse fastest. The molar masses are ${four.map((g) => `${g.f} ${sig(g.M, 4)}`).join(', ')} g/mol, so ${four[0].f} escapes first.`,
      };
    }
    const f = h.pick([4, 9, 16]);
    const root = Math.sqrt(f);
    const lo = h.pick(GASES.filter((g) => g.M < 30));
    return {
      variant: kind,
      stem: `A gas has ${f} times the molar mass of ${lo.f} (${sig(lo.M, 4)} g/mol) and is at the same temperature. How does its rate of effusion compare with that of ${lo.f}?`,
      ...h.choices(`1/${root} as fast`, [
        { value: `1/${f} as fast`, error: 'forgot-the-square-root', why: 'used the molar-mass ratio itself. The rate depends on its square root' },
        { value: `${root} times as fast`, error: 'direction-reversed', why: 'the heavier gas is SLOWER, not faster' },
        { value: `${f} times as fast`, error: 'direction-reversed-and-no-root', why: 'reversed the direction and forgot the square root' },
        { value: 'the same speed, because the temperature is the same', error: 'same-temperature-same-speed', why: 'the average kinetic energies are the same at the same temperature, not the speeds' },
      ]),
      explanation: `Graham's law: rate ∝ 1/√ℳ. A gas with ${f} times the molar mass effuses at 1/√${f} = 1/${root} of the rate. Same temperature means the same average KINETIC ENERGY, and a heavier molecule needs a lower speed to carry that same energy.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Speeds from the same-kinetic-energy argument
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-kmt-speed-calcs',
  chapterId: CH,
  section: '9-5',
  band: 3,
  name: 'Same temperature, same average kinetic energy: speed ratios and mass ratios',
  concepts: ['kinetic-molecular-theory', 'maxwell-boltzmann-distribution'],
  generate: (rng, h) => {
    const kind = h.pick(['speed-of-b', 'speed-of-b', 'mass-ratio-from-speed-ratio', 'speed-ratio-of-gases']);
    if (kind === 'speed-of-b') {
      const [lo, hi] = pickSpread(h, GASES, 2, 0.35).sort((a, b) => a.M - b.M);
      const aIsLight = h.rng() < 0.5;
      const [A, B] = aIsLight ? [lo, hi] : [hi, lo];
      const vA = h.pick([rndInt(h, 300, 1900), rnd(h, 250, 1500)]);
      const vB = vA * Math.sqrt(A.M / B.M);
      return {
        variant: `${kind}-${aIsLight ? 'heavier-B' : 'lighter-B'}`,
        stem: `At a certain temperature the molecules of ${A.f} have an average speed of ${sig(vA)} m/s. What is the average speed of ${B.f} molecules at the same temperature?`,
        ...h.choices(up(vB, 'm/s'), [
          { num: vA * (A.M / B.M), error: 'forgot-the-square-root', why: 'used the ratio of the molar masses itself. Setting ½mv² equal gives a SQUARE ROOT: v₂/v₁ = √(m₁/m₂)' },
          { num: vA * Math.sqrt(B.M / A.M), error: 'ratio-inverted', why: `inverted the ratio. ${B.f} is ${B.M > A.M ? 'heavier' : 'lighter'}, so it is ${B.M > A.M ? 'slower' : 'faster'}` },
          { num: vA * (B.M / A.M), error: 'inverted-and-no-root', why: 'inverted the ratio and also left out the square root' },
          { num: vA, error: 'same-temperature-same-speed', why: 'assumed the same temperature means the same speed. It means the same average kinetic energy, so lighter molecules are faster' },
          { num: vA * Math.sqrt(A.M / B.M) * Math.sqrt(2), error: 'extra-factor', why: 'multiplied by an extra factor of √2 from a mis-remembered formula' },
        ].filter((c) => c.num > 0 && far(vB, c.num, 0.02)).map((c) => ({ value: up(c.num, 'm/s'), error: c.error, why: c.why }))),
        explanation: `Same temperature means the same average kinetic energy: ½m_A v_A² = ½m_B v_B², so v_B/v_A = √(m_A/m_B). Molar masses stand in for molecular masses.\nv_B = ${sig(vA)} m/s × √(${sig(A.M, 4)} ÷ ${sig(B.M, 4)}) = ${sig(vA)} × ${sig(Math.sqrt(A.M / B.M), 4)} = ${sig(vB)} m/s. ${B.f} is ${B.M > A.M ? 'heavier, so slower' : 'lighter, so faster'}.`,
      };
    }
    if (kind === 'mass-ratio-from-speed-ratio') {
      const k = h.pick([1.25, 1.5, 2.0, 2.5, 3.0]);
      const ratio = 1 / (k * k);
      const text = (x) => (Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : sig(x, 3));
      return {
        variant: kind,
        stem: `Two gases are at the same temperature. The average speed of gas 1 molecules is ${text(k)} times the average speed of gas 2 molecules. What is the ratio of the molecular masses, m₁/m₂?`,
        ...h.choices(sig(ratio, 3), [
          { num: k * k, error: 'ratio-inverted', why: 'inverted the answer. The faster gas is the LIGHTER one, so m₁/m₂ is below 1' },
          { num: k, error: 'forgot-to-square', why: 'used the speed ratio itself. From ½mv² equal, m₁/m₂ = (v₂/v₁)², a square' },
          { num: 1 / k, error: 'inverted-and-no-square', why: 'inverted the ratio and forgot to square it' },
          { num: Math.sqrt(1 / k), error: 'square-root-instead-of-square', why: 'took a square root where a square is needed' },
        ].filter((c) => far(ratio, c.num, 0.02)).map((c) => ({ value: sig(c.num, 3), error: c.error, why: c.why }))),
        explanation: `½m₁v₁² = ½m₂v₂² at the same temperature, so m₁/m₂ = (v₂/v₁)² = (1/${text(k)})² = ${sig(ratio, 3)}. The faster gas is the lighter one.`,
      };
    }
    const [lo, hi] = pickSpread(h, GASES, 2, 0.3).sort((a, b) => a.M - b.M);
    const r = Math.sqrt(hi.M / lo.M);
    const askLightOverHeavy = h.rng() < 0.5;
    const ans = askLightOverHeavy ? r : 1 / r;
    const [X, Y] = askLightOverHeavy ? [lo, hi] : [hi, lo];
    return {
      variant: kind,
      stem: `At the same temperature, what is the ratio of the average speed of ${X.f} molecules to that of ${Y.f} molecules, v(${X.f}) / v(${Y.f})?`,
      ...h.choices(sig(ans, 3), [
        { num: 1 / ans, error: 'ratio-inverted', why: `inverted the ratio. ${X.f} is ${X.M < Y.M ? 'lighter' : 'heavier'}, so its speed ratio is ${X.M < Y.M ? 'above' : 'below'} 1` },
        { num: askLightOverHeavy ? hi.M / lo.M : lo.M / hi.M, error: 'forgot-the-square-root', why: 'used the molar-mass ratio itself, without the square root' },
        { num: askLightOverHeavy ? lo.M / hi.M : hi.M / lo.M, error: 'inverted-and-no-root', why: 'inverted the molar-mass ratio and left out the square root' },
        { num: askLightOverHeavy ? (hi.M / lo.M) ** 2 : (lo.M / hi.M) ** 2, error: 'squared-the-ratio', why: 'squared the ratio; speeds follow the square root of the mass ratio' },
      ].filter((c) => far(ans, c.num, 0.02)).map((c) => ({ value: sig(c.num, 3), error: c.error, why: c.why }))),
      explanation: `Same temperature: ½m_X v_X² = ½m_Y v_Y², so v_X/v_Y = √(m_Y/m_X) = √(${sig(Y.M, 4)} ÷ ${sig(X.M, 4)}) = ${sig(ans, 3)}.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Root-mean-square speed (course lecture objective, ACS SQ-6)
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-rms-speed',
  chapterId: CH,
  section: '9-5',
  band: 4,
  name: 'Root-mean-square speed, u = √(3RT/ℳ)',
  concepts: ['kinetic-molecular-theory', 'maxwell-boltzmann-distribution'],
  generate: (rng, h) => {
    const kind = h.pick(['compute', 'compute', 'two-temperatures', 'equal-speed-temperature']);
    const rms = (M, T) => Math.sqrt((3 * R_J * T) / (M / 1000));
    if (kind === 'compute') {
      const g = h.pick(GASES.filter((x) => x.M < 100));
      const t = rndInt(h, -20, 200);
      const T = cToK(t);
      const u = rms(g.M, T);
      return {
        variant: kind,
        stem: `What is the root-mean-square speed of ${g.f} molecules at ${degC(t, 0)}? (R = 8.314 J/(mol·K); 1 J = 1 kg·m²/s²)`,
        ...h.choices(up(u, 'm/s'), [
          { num: Math.sqrt((3 * R_J * T) / g.M), error: 'molar-mass-in-g-per-mol', why: 'used the molar mass in g/mol. With R in J/(mol·K) the molar mass must be in kg/mol (divide by 1000), which makes the speed about 32 times larger than it should be' },
          { num: Math.sqrt((R_J * T) / (g.M / 1000)), error: 'dropped-the-3', why: 'left the 3 out of 3RT/ℳ' },
          { num: (3 * R_J * T) / (g.M / 1000), error: 'forgot-the-square-root', why: 'forgot to take the square root at the end' },
          { num: Math.sqrt((3 * R_J * t) / (g.M / 1000)), error: 'celsius-not-converted', why: 'used the Celsius temperature. T must be in kelvin' },
          { num: Math.sqrt((3 * R_ATM * T) / (g.M / 1000)), error: 'wrong-R', why: 'used R = 0.08206 L·atm/(mol·K). The speed formula needs R in J/(mol·K), so that the units reduce to m²/s²' },
        ].filter((c) => c.num > 0 && far(u, c.num, 0.02)).map((c) => ({ value: up(c.num, 'm/s'), error: c.error, why: c.why }))),
        explanation: `u_rms = √(3RT/ℳ), with R in J/(mol·K), T in K and ℳ in kg/mol so that J/kg = m²/s².\nT = ${fix(t, 0)} + 273.15 = ${fix(T, 2)} K; ℳ = ${sig(g.M, 4)} g/mol = ${(g.M / 1000).toFixed(5)} kg/mol.\nu = √[3 × 8.314 × ${fix(T, 2)} ÷ ${(g.M / 1000).toFixed(5)}] = √(${sig(u * u, 4)} m²/s²) = ${sig(u)} m/s.`,
      };
    }
    if (kind === 'two-temperatures') {
      const g = h.pick(GASES.filter((x) => x.M < 100));
      const t1 = h.pick([0, 20, 25]);
      const t2 = h.pick([100, 200, 327, 727]);
      const r = Math.sqrt(cToK(t2) / cToK(t1));
      return {
        variant: kind,
        stem: `By what factor does the root-mean-square speed of ${g.f} molecules increase when the gas is heated from ${degC(t1, 0)} to ${degC(t2, 0)}?`,
        ...h.choices(sig(r, 3), [
          { num: t2 / t1 || t2, error: 'celsius-not-converted', why: 'used the Celsius temperatures in the ratio' },
          { num: cToK(t2) / cToK(t1), error: 'forgot-the-square-root', why: 'used the ratio of kelvin temperatures itself. Speed follows its SQUARE ROOT (u ∝ √T), because the kinetic energy is what is proportional to T' },
          { num: Math.sqrt(t2 / (t1 || 1)), error: 'celsius-with-square-root', why: 'took the square root of the Celsius ratio. The temperatures must be in kelvin first' },
          { num: Math.sqrt(cToK(t1) / cToK(t2)), error: 'ratio-inverted', why: 'inverted the ratio, which gives a decrease on heating' },
          { num: (cToK(t2) / cToK(t1)) ** 2, error: 'squared-the-ratio', why: 'squared the temperature ratio' },
        ].filter((c) => c.num > 0 && Number.isFinite(c.num) && far(r, c.num, 0.02)).map((c) => ({ value: sig(c.num, 3), error: c.error, why: c.why }))),
        explanation: `u_rms = √(3RT/ℳ), so for the same gas u₂/u₁ = √(T₂/T₁), with kelvin temperatures.\nT₁ = ${fix(cToK(t1), 2)} K, T₂ = ${fix(cToK(t2), 2)} K.\nu₂/u₁ = √(${fix(cToK(t2), 2)} ÷ ${fix(cToK(t1), 2)}) = √${sig(cToK(t2) / cToK(t1), 4)} = ${sig(r, 3)}.`,
      };
    }
    const [A, B] = pickSpread(h, GASES.filter((x) => x.M < 100), 2, 0.3);
    const tA = rndInt(h, 0, 120);
    const TB = (cToK(tA) * B.M) / A.M;
    const tB = TB - 273.15;
    return {
      variant: kind,
      stem: `${A.f} molecules at ${degC(tA, 0)} have a certain root-mean-square speed. At what temperature, in °C, do ${B.f} molecules have the same root-mean-square speed?`,
      ...h.choices(degC(tB, 0), [
        { value: `${fix(TB, 0)} °C`, error: 'left-in-kelvin', why: 'solved correctly for the Kelvin temperature and forgot to subtract 273.15' },
        { value: degC(((cToK(tA) * A.M) / B.M) - 273.15, 0), error: 'ratio-inverted', why: 'inverted the molar-mass ratio. The heavier gas needs a HIGHER temperature to reach the same speed as the lighter one' },
        { value: degC((tA * B.M) / A.M, 0), error: 'celsius-not-converted', why: 'used the Celsius temperature in the ratio' },
        { value: degC(cToK(tA) * Math.sqrt(B.M / A.M) - 273.15, 0), error: 'square-root-applied', why: 'took a square root of the molar-mass ratio. For EQUAL speeds, T/ℳ must be equal, with no root' },
      ]),
      explanation: `u = √(3RT/ℳ). Equal speeds mean T/ℳ is equal: T_B/ℳ_B = T_A/ℳ_A, so T_B = T_A × ℳ_B/ℳ_A with kelvin temperatures.\nT_A = ${fix(tA, 0)} + 273.15 = ${fix(cToK(tA), 2)} K; T_B = ${fix(cToK(tA), 2)} × (${sig(B.M, 4)} ÷ ${sig(A.M, 4)}) = ${fix(TB, 1)} K = ${fix(tB, 0)} °C.`,
    };
  },
});

// ---------------------------------------------------------------------------
// KMT in words
// ---------------------------------------------------------------------------
const TRUE_KMT = [
  'The volume of the gas particles themselves is negligible compared with the volume of the container.',
  'Gas particles move constantly and randomly in straight lines between collisions.',
  'Collisions between gas particles, and with the walls, are perfectly elastic: no kinetic energy is lost.',
  'There are no attractions or repulsions between gas particles.',
  'The average kinetic energy of the particles is proportional to the Kelvin temperature.',
  'At the same temperature all gases have the same average kinetic energy.',
];
const FALSE_KMT = [
  { text: 'At the same temperature, heavier gas particles have a higher average kinetic energy than lighter ones.', why: 'average kinetic energy depends only on temperature, never on the mass' },
  { text: 'At a given temperature all the particles in a gas move at the same speed.', why: 'the speeds are spread over a distribution; only the AVERAGE is fixed by the temperature' },
  { text: 'Gas particles come briefly to rest between collisions.', why: 'particles are always moving; they change direction in collisions but do not stop' },
  { text: 'The average speed of the particles is proportional to the Kelvin temperature.', why: 'it is the kinetic energy that is proportional to T, so the speed goes as the SQUARE ROOT of T' },
  { text: 'Gas particles attract each other strongly, which is why a gas can be compressed.', why: 'a gas compresses because it is mostly empty space, not because of attractions' },
  { text: 'Collisions between gas particles slowly convert their kinetic energy to heat and so slow the gas down.', why: 'collisions are perfectly elastic; no kinetic energy is lost' },
];

registerChemTemplate({
  id: 'chem1-09-kmt-reasoning',
  mental: true,
  chapterId: CH,
  section: '9-5',
  band: 2,
  name: 'Kinetic molecular theory: explaining pressure, temperature and speed',
  concepts: ['kinetic-molecular-theory', 'ideal-gas-properties'],
  generate: (rng, h) => {
    const kind = h.pick(['statement-true', 'statement-false', 'pressure-vs-temperature', 'two-gases-same-temperature', 'doubling-temperature', 'compress-or-add']);
    if (kind === 'statement-true' || kind === 'statement-false') {
      const askTrue = kind === 'statement-true';
      const right = askTrue ? h.pick(TRUE_KMT) : h.pick(FALSE_KMT);
      const wrongPool = askTrue ? shuffled(h, FALSE_KMT).slice(0, 3).map((f) => ({ value: f.text, error: 'false-statement-chosen', why: `this is not part of the theory: ${f.why}` })) : shuffled(h, TRUE_KMT).slice(0, 3).map((t) => ({ value: t, error: 'true-statement-chosen', why: 'this IS one of the postulates of the theory, so it is not the false statement' }));
      return {
        variant: kind,
        stem: `Which of these statements about an ideal gas, according to kinetic molecular theory, is ${askTrue ? 'TRUE' : 'FALSE'}?`,
        ...h.choices(askTrue ? right : right.text, wrongPool),
        explanation: askTrue ? `Kinetic molecular theory assumes the particles are points with negligible volume, move randomly, collide elastically, and neither attract nor repel. The average kinetic energy is set by the Kelvin temperature alone.` : `${right.text} False: ${right.why}.`,
      };
    }
    if (kind === 'pressure-vs-temperature') {
      return {
        variant: kind,
        stem: 'A sealed, rigid container of an ideal gas is heated. According to kinetic molecular theory, why does the pressure rise?\nI. The molecules collide with the walls more frequently.\nII. The molecules collide with the walls more energetically.',
        ...h.choices('Both I and II', [
          { value: 'Only I', error: 'half-the-explanation', why: 'the molecules do hit the walls more often, but each hit is also harder; both contribute' },
          { value: 'Only II', error: 'half-the-explanation', why: 'each collision is more energetic, but faster molecules also strike the walls more often; both contribute' },
          { value: 'Neither I nor II', error: 'denied-both', why: 'pressure is the force of collisions per area, and both the rate and the force of collisions rise with temperature' },
        ]),
        explanation: `Heating raises the average speed. Faster molecules cross the container more often (more frequent collisions) and strike the walls with more momentum (more energetic collisions). Pressure is the total force of the collisions per unit area, so it rises for both reasons.`,
      };
    }
    if (kind === 'two-gases-same-temperature') {
      const [lo, hi] = pickSpread(h, GASES.filter((g) => g.M < 100), 2, 0.4).sort((a, b) => a.M - b.M);
      const T = h.pick([250, 300, 350, 400]);
      const lightFirst = h.rng() < 0.5;
      const [X, Y] = lightFirst ? [lo, hi] : [hi, lo];
      const speed = lightFirst ? 'higher' : 'lower';
      return {
        variant: kind,
        stem: `A gas sample contains equal numbers of moles of ${lo.f} and ${hi.f} at ${T} K. Compared with ${Y.f}, ${X.f} has ____ average speed and ____ average kinetic energy.`,
        ...h.choices(`${speed}; the same`, [
          { value: `${lightFirst ? 'lower' : 'higher'}; the same`, error: 'speed-direction-reversed', why: `reversed the speed. ${X.f} is ${lightFirst ? 'lighter' : 'heavier'}, so it moves ${lightFirst ? 'faster' : 'slower'} at the same kinetic energy` },
          { value: 'the same; the same', error: 'same-temperature-same-speed', why: 'the same temperature gives the same average kinetic energy, not the same speed; different masses need different speeds' },
          { value: `${speed}; ${speed}`, error: 'kinetic-energy-follows-speed', why: 'the average kinetic energy is the same for all gases at one temperature, whatever the speeds' },
          { value: `${lightFirst ? 'lower' : 'higher'}; ${lightFirst ? 'lower' : 'higher'}`, error: 'kinetic-energy-follows-mass', why: 'kinetic energy depends on temperature only, not on the mass' },
        ]),
        explanation: `At one temperature every gas has the same average kinetic energy, ½mv². With the same energy, the lighter molecules must move faster. ${X.f} (${sig(X.M, 4)} g/mol) versus ${Y.f} (${sig(Y.M, 4)} g/mol): ${speed} average speed, the same average kinetic energy.`,
      };
    }
    if (kind === 'doubling-temperature') {
      const mode = h.pick(['kelvin', 'celsius']);
      const t1 = h.pick([20, 25, 50]);
      const quantity = h.pick(['average kinetic energy', 'average speed']);
      const ans = mode === 'kelvin'
        ? (quantity === 'average kinetic energy' ? 'doubles' : 'increases by a factor of √2 (about 1.4)')
        : `increases only slightly (by ${Math.round(((cToK(t1 * 2) / cToK(t1)) - 1) * 100)}% in energy)`;
      const stem = mode === 'kelvin'
        ? `The Kelvin temperature of an ideal gas is doubled. The ${quantity} of its molecules ____.`
        : `An ideal gas is heated from ${t1} °C to ${t1 * 2} °C, so its Celsius temperature doubles. The average kinetic energy of its molecules ____.`;
      const pool = mode === 'kelvin'
        ? (quantity === 'average kinetic energy'
          ? ['increases by a factor of √2 (about 1.4)', 'quadruples', 'is cut in half', 'stays the same']
          : ['doubles', 'quadruples', 'is cut in half', 'stays the same'])
        : ['doubles', 'quadruples', 'is cut in half', 'stays the same'];
      return {
        variant: `${kind}-${mode}`,
        stem,
        ...h.choices(ans, pool.filter((p) => p !== ans).map((p) => ({ value: p, error: p === 'doubles' && mode === 'celsius' ? 'celsius-doubling' : 'proportionality-misjudged', why: mode === 'celsius' ? 'the kinetic energy follows the KELVIN temperature, which only went from ' + fix(cToK(t1), 2) + ' K to ' + fix(cToK(t1 * 2), 2) + ' K' : quantity === 'average kinetic energy' ? 'kinetic energy is proportional to T, so doubling T doubles it; the speed is what goes as √T' : 'speed goes as √T, so doubling T raises it by √2, not 2; it is the kinetic energy that doubles' }))),
        explanation: mode === 'kelvin'
          ? `Average kinetic energy is proportional to the Kelvin temperature (KE ∝ T), and because KE = ½mv², the speed goes as √T. Doubling T therefore doubles the kinetic energy and multiplies the speed by √2.`
          : `Kinetic energy is proportional to the KELVIN temperature. ${t1} °C is ${fix(cToK(t1), 2)} K and ${t1 * 2} °C is ${fix(cToK(t1 * 2), 2)} K, a factor of ${sig(cToK(t1 * 2) / cToK(t1), 4)}. Doubling the Celsius number does not double the energy.`,
      };
    }
    const mode = h.pick(['compress', 'add-gas']);
    return {
      variant: `${kind}-${mode}`,
      stem: mode === 'compress'
        ? 'A gas in a cylinder is compressed to half its volume at constant temperature. According to kinetic molecular theory, why does its pressure rise?'
        : 'More gas is pumped into a rigid container at constant temperature. According to kinetic molecular theory, why does the pressure rise?',
      ...h.choices(mode === 'compress'
        ? 'The molecules have less room, so they hit the walls more often; their average speed is unchanged.'
        : 'There are more molecules, so more collisions with the walls each second; each collision is as energetic as before.', [
        { value: mode === 'compress' ? 'The molecules speed up, because they are squeezed, and so hit the walls harder.' : 'The molecules speed up, because there are more of them, and so hit the walls harder.', error: 'speed-increases', why: 'the temperature is constant, so the average kinetic energy and speed do not change; what changes is how often the molecules hit the walls' },
        { value: 'The molecules repel each other more strongly when they are closer together.', error: 'repulsion', why: 'an ideal gas has no forces between molecules, and pressure comes from collisions with the walls' },
        { value: mode === 'compress' ? 'The attractions between the molecules become stronger, pulling them harder against the walls.' : 'The new molecules attract the old ones, pulling them harder against the walls.', error: 'attractions-raise-pressure', why: 'an ideal gas has no attractions at all, and attractions would LOWER the force on the walls anyway; the rise comes from more frequent collisions' },
      ]),
      explanation: `At constant temperature the average speed (and energy) of the molecules is fixed. Pressure rises because of the number of wall collisions per second: ${mode === 'compress' ? 'half the volume means twice the molecules in each litre, so twice the collision rate on each wall' : 'more molecules in the same volume means more collisions every second'}. Each collision carries the same force as before.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Maxwell-Boltzmann curves
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-mb-curves',
  mental: true,
  chapterId: CH,
  section: '9-5',
  band: 4,
  name: 'Reading Maxwell-Boltzmann speed distributions',
  concepts: ['maxwell-boltzmann-distribution', 'kinetic-molecular-theory'],
  generate: (rng, h) => {
    const kind = h.pick(['which-gas', 'which-gas', 'which-temperature', 'area-or-fraction']);
    if (kind === 'which-gas') {
      const four = pickSpread(h, GASES.filter((g) => g.M < 100), 4, 0.15).sort((a, b) => b.M - a.M);   // heaviest first = curve I
      const target = h.int(0, 3);
      const romans = ['I', 'II', 'III', 'IV'];
      return {
        variant: kind,
        stem: `The graph shows the distribution of molecular speeds for four gases, ${four.map((g) => g.f).sort().join(', ').replace(/, ([^,]+)$/, ' and $1')}, all at the same temperature. The curves are numbered I, II, III and IV in order of their peaks from the LOWEST speed (I) to the HIGHEST speed (IV). Which gas gives curve ${romans[target]}?`,
        ...h.choices(four[target].f, four.filter((_, i) => i !== target).map((g) => ({ value: g.f, error: 'curve-order-misjudged', why: `${g.f} has a molar mass of ${sig(g.M, 4)} g/mol, which places its peak at a ${g.M > four[target].M ? 'lower' : 'higher'} speed than curve ${romans[target]}` }))),
        explanation: `At one temperature all gases have the same average kinetic energy, so the speed at the peak goes as 1/√ℳ: the heaviest gas has the lowest, narrowest peak and the lightest the fastest, broadest one.\nOrder from lowest peak (I) to highest (IV): ${four.map((g, i) => `${romans[i]} = ${g.f} (${sig(g.M, 4)} g/mol)`).join(', ')}. So curve ${romans[target]} is ${four[target].f}.`,
      };
    }
    if (kind === 'which-temperature') {
      const g = h.pick(GASES.filter((x) => x.M < 100));
      const hot = h.rng() < 0.5;
      const t = [h.pick([200, 250, 300]), h.pick([600, 800, 1000])];
      return {
        variant: kind + '-' + (hot ? 'hot' : 'cold'),
        stem: `Distributions of molecular speeds are plotted for ${g.f} at ${t[0]} K and at ${t[1]} K. Which curve belongs to ${hot ? `${t[1]} K` : `${t[0]} K`}?`,
        ...h.choices(hot ? 'The curve whose peak is farther to the right, lower and broader' : 'The curve whose peak is farther to the left, taller and narrower', [
          { value: hot ? 'The curve whose peak is farther to the left, taller and narrower' : 'The curve whose peak is farther to the right, lower and broader', error: 'curve-order-reversed', why: 'reversed the curves. Raising the temperature shifts the whole distribution to higher speeds and spreads it out' },
          { value: 'The curve whose peak is farther to the right, taller and narrower', error: 'shift-without-broadening', why: 'the peak does shift right with temperature, but the curve also spreads out, so it gets lower and broader; the area under both curves stays the same' },
          { value: 'Both curves have the same peak, because it is the same gas', error: 'ignored-temperature', why: 'the temperature changes the most probable speed, and a hotter gas has a higher one' },
        ]),
        explanation: `Raising the temperature increases the average kinetic energy, so the whole speed distribution moves to higher speeds and spreads out. The area under each curve is the same, because it counts the same molecules, so the hot curve is lower and broader. ${hot ? `${t[1]} K` : `${t[0]} K`} is the ${hot ? 'hotter' : 'cooler'} sample.`,
      };
    }
    const g = h.pick(GASES.filter((x) => x.M < 100));
    const asks = h.pick([
      { q: `At the higher temperature, what happens to the fraction of ${g.f} molecules that have a speed above some fixed high value?`, a: 'It increases.', w: ['It decreases.', 'It stays the same.', 'It becomes zero for every molecule that was below that speed.'], why: 'the high-speed tail of the curve grows when the temperature is raised' },
      { q: `Two curves are drawn for the same amount of ${g.f} at two temperatures. How do the areas under the two curves compare?`, a: 'They are equal, because each curve accounts for all the molecules.', w: ['The hotter curve has the larger area.', 'The cooler curve has the larger area.', 'The areas cannot be compared without the pressure.'], why: 'the total number of molecules is the same, and the area under a distribution is that total' },
      { q: `For ${g.f}, the speed at the very top of the curve (the most probable speed) is ____ the average speed.`, a: 'close to, but a little below,', w: ['exactly equal to', 'well above', 'zero, because the peak is at the origin'], why: 'the curve is slightly skewed toward high speeds, so the average sits a little to the right of the peak' },
    ]);
    return {
      variant: kind,
      stem: asks.q,
      ...h.choices(asks.a, asks.w.map((w) => ({ value: w, error: 'distribution-misread', why: asks.why }))),
      explanation: `Reading a Maxwell-Boltzmann curve: ${asks.why}.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Real gases: when the ideal model fails
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-real-gas-conditions',
  mental: true,
  chapterId: CH,
  section: '9-5',
  band: 4,
  name: 'Real gases: which sample, or which conditions, deviate most from ideal behavior',
  concepts: ['ideal-gas-properties', 'real-gas-van-der-waals', 'kinetic-molecular-theory'],
  generate: (rng, h) => {
    const kind = h.pick(['grid-of-four', 'grid-of-four', 'same-conditions-different-gas', 'all-gases-approach']);
    if (kind === 'all-gases-approach') {
      return {
        variant: kind,
        stem: h.pick([
          'All real gases approach ideal behavior under conditions of ____.',
          `A sample of ${h.pick(REAL_GASES).name} behaves most nearly like an ideal gas at ____.`,
          'A real gas follows PV = nRT most closely under conditions of ____.',
          `To make ${h.pick(REAL_GASES).name} obey the ideal gas law as well as possible, use ____.`,
        ]),
        ...h.choices('low density and high temperature', [
          { value: 'high density and low temperature', error: 'ideal-conditions-reversed', why: 'these are the conditions that make a gas LEAST ideal: crowded molecules feel their own size and attractions' },
          { value: 'low density and low temperature', error: 'wrong-temperature', why: 'low density helps, but a low temperature slows the molecules so attractions matter more' },
          { value: 'high density and high temperature', error: 'wrong-density', why: 'high temperature helps, but a high density packs the molecules so their own volume and attractions matter' },
        ]),
        explanation: `The ideal gas model assumes particles of negligible size with no attractions. Low density (low pressure) makes their own volume negligible; high temperature makes their speed so large that attractions have no time to matter. Real gases follow PV = nRT best there.`,
      };
    }
    if (kind === 'same-conditions-different-gas') {
      // Gases that are still gases at 25 °C and tens of atm. The leading deviation from ideality is B = b − a/RT, so a set is
      // only used when ONE gas clearly has the largest |B| AND the largest a, which is the textbook rule the question tests.
      const pool = REAL_GASES.filter((g) => !['NH3', 'H2O', 'Cl2'].includes(g.id));
      const T = 298.15;
      const dev = (g) => Math.abs(g.b - g.a / (R_ATM * T));
      let picks = null;
      for (let i = 0; i < 300 && !picks; i++) {
        const four = pickN(h, pool, 4);
        const byDev = [...four].sort((x, y) => dev(y) - dev(x));
        const byA = [...four].sort((x, y) => y.a - x.a);
        if (byDev[0] === byA[0] && dev(byDev[0]) / dev(byDev[1]) >= 1.4 && byA[0].a / byA[1].a >= 1.4) picks = four;
      }
      if (!picks) picks = ['He', 'N2', 'CH4', 'CO2'].map((id) => REAL_GASES.find((g) => g.id === id));
      const ranked = [...picks].sort((x, y) => y.a - x.a);
      const P = h.pick([10, 20, 40]);
      const right = ranked[0];
      return {
        variant: kind,
        stem: `Four gases, ${picks.map((g) => g.f).join(', ').replace(/, ([^,]+)$/, ' and $1')}, are each held at ${P} atm and 25 °C. Which one deviates MOST from ideal gas behavior?`,
        ...h.choices(right.f, picks.filter((g) => g !== right).map((g) => ({ value: g.f, error: 'picked-a-weaker-attractor', why: `${g.f} has a van der Waals a of ${sig(g.a, 3)} L²·atm/mol², smaller than ${right.f} (${sig(right.a, 3)}), so its attractions are weaker` }))),
        explanation: `At the same pressure and temperature, the gas with the strongest attractions (the largest a) departs most from PV = nRT. The van der Waals a values (L²·atm/mol²): ${ranked.map((g) => `${g.f} ${sig(g.a, 3)}`).join(', ')}. ${right.f} has the largest a, so it deviates most.`,
      };
    }
    const bigId = h.pick(['Xe', 'CO2', 'CH4', 'N2', 'Ar']);
    const smallId = h.pick(['He', 'H2', 'Ne']);
    const bigG = REAL_GASES.find((g) => g.id === bigId);
    const smallG = REAL_GASES.find((g) => g.id === smallId);
    const tLow = Math.ceil((bigG.tc + 25) / 10) * 10;
    const tHigh = h.pick([600, 800, 1000]);
    const pHigh = h.pick([100, 150, 200, 300]);
    const pLow = h.pick([1, 1, 0.5]);
    const items = [
      { g: bigG, P: pLow, t: tLow, tag: 'low-pressure' },
      { g: bigG, P: pHigh, t: tLow, tag: 'worst' },
      { g: smallG, P: pHigh, t: tLow, tag: 'small-gas' },
      { g: bigG, P: pHigh, t: tHigh, tag: 'hot' },
    ];
    const order = shuffled(h, items);
    const fmt = (s) => `${s.g.f} at ${s.P} atm and ${degC(s.t, 0)}`;
    const worst = items[1];
    return {
      variant: kind,
      stem: `Samples of ${bigG.name} and ${smallG.name} are held at the conditions listed. Which sample deviates most from ideal gas behavior? (The pressures are ${pLow} and ${pHigh} atm; the temperatures are ${degC(tLow, 0)} and ${degC(tHigh, 0)}.)`,
      ...h.choices(fmt(worst), order.filter((s) => s !== worst).map((s) => ({ value: fmt(s), error: s.tag === 'low-pressure' ? 'ignored-pressure' : s.tag === 'small-gas' ? 'ignored-gas-identity' : 'ignored-temperature', why: s.tag === 'low-pressure' ? 'its pressure is low, so the molecules are far apart and behave nearly ideally' : s.tag === 'small-gas' ? `${s.g.f} is small and its attractions are very weak (a = ${sig(s.g.a, 3)}), so it stays closest to ideal even under these conditions` : 'its temperature is high, so the molecules move too fast for attractions to matter' }))),
      explanation: `Deviations are largest when the pressure is high (molecules crowded, their own volume matters), the temperature is low (attractions matter more), and the gas has strong attractions and large molecules. ${fmt(worst)} has all three: ${bigG.f} has a = ${sig(bigG.a, 3)} against ${smallG.f}'s ${sig(smallG.a, 3)}, the pressure is high, and the temperature is as low as the sample can be and still be a gas.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Van der Waals: what a and b mean
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-vdw-meaning',
  mental: true,
  chapterId: CH,
  section: '9-5',
  band: 3,
  name: 'The parts of the van der Waals equation: what a and b correct for',
  concepts: ['real-gas-van-der-waals', 'ideal-gas-properties', 'kinetic-molecular-theory'],
  generate: (rng, h) => {
    const kind = h.pick(['which-constant', 'larger-a', 'larger-b', 'direction-of-pressure', 'what-if-zero']);
    if (kind === 'which-constant') {
      const wantA = h.rng() < 0.5;
      return {
        variant: `${kind}-${wantA ? 'a' : 'b'}`,
        stem: `In the van der Waals equation, (P + an²/V²)(V − nb) = nRT, which constant corrects for ${wantA ? 'the attractions between molecules' : 'the volume taken up by the molecules themselves'}?`,
        ...h.choices(wantA ? 'a' : 'b', [
          { value: wantA ? 'b' : 'a', error: 'a-and-b-swapped', why: wantA ? 'b is the excluded volume, the (V − nb) term. The attractions are in the (P + an²/V²) term' : 'a goes with attractions, in the (P + an²/V²) term. The volume of the molecules is in (V − nb)' },
          { value: 'R', error: 'confused-with-the-gas-constant', why: 'R is the universal gas constant, the same for every gas; a and b are different for each gas' },
          { value: 'n', error: 'confused-with-moles', why: 'n is the number of moles, a measured quantity, not a gas-specific constant' },
        ]),
        explanation: `The ideal gas law assumes no attractions and no molecular volume. Van der Waals corrects both: a·n²/V² is added to P because attractions pull molecules back from the walls and so lower the pressure the gas exerts; nb is subtracted from V because the molecules take up room, leaving less free volume.`,
      };
    }
    if (kind === 'larger-a' || kind === 'larger-b') {
      const useA = kind === 'larger-a';
      const key = useA ? 'a' : 'b';
      const picks = (() => {
        for (let i = 0; i < 100; i++) {
          const four = pickN(h, REAL_GASES, 4);
          const vals = four.map((g) => g[key]).sort((x, y) => x - y);
          if (vals.every((v, j) => j === 0 || v / vals[j - 1] > 1.18)) return four;
        }
        return pickN(h, REAL_GASES, 4);
      })();
      const largest = h.rng() < 0.7;
      const ranked = [...picks].sort((x, y) => y[key] - x[key]);
      const right = largest ? ranked[0] : ranked[3];
      return {
        variant: `${kind}-${largest ? 'largest' : 'smallest'}`,
        stem: `Which of these gases has the ${largest ? 'LARGEST' : 'SMALLEST'} van der Waals constant ${key}: ${picks.map((g) => g.f).join(', ').replace(/, ([^,]+)$/, ', or $1')}?`,
        ...h.choices(right.f, picks.filter((g) => g !== right).map((g) => ({ value: g.f, error: useA ? 'attractions-misjudged' : 'size-misjudged', why: useA ? `${g.f} has ${largest ? 'weaker' : 'stronger'} attractions than ${right.f}: a = ${sig(g.a, 3)} against ${sig(right.a, 3)}` : `${g.f} has b = ${sig(g.b, 3)} L/mol, ${largest ? 'smaller' : 'larger'} than the ${sig(right.b, 3)} of ${right.f}` }))),
        explanation: useA
          ? `a measures the strength of the attractions between molecules. Stronger intermolecular forces (polar molecules, large and polarizable ones) mean a larger a. Values (L²·atm/mol²): ${ranked.map((g) => `${g.f} ${sig(g.a, 3)}`).join(', ')}. The ${largest ? 'largest' : 'smallest'} is ${right.f}.`
          : `b measures the volume taken up by one mole of molecules, so bigger molecules have a larger b. Values (L/mol): ${ranked.map((g) => `${g.f} ${sig(g.b, 3)}`).join(', ')}. The ${largest ? 'largest' : 'smallest'} is ${right.f}.`,
      };
    }
    if (kind === 'direction-of-pressure') {
      return {
        variant: kind,
        stem: 'Compared with the pressure an ideal gas would exert at the same n, V and T, a real gas whose molecules attract each other (and are small enough that their volume is negligible) exerts a pressure that is ____.',
        ...h.choices('lower, because attractions slow and soften the collisions with the walls', [
          { value: 'higher, because attractions pull the molecules toward the walls', error: 'attractions-raise-pressure', why: 'attractions pull each molecule back toward the others, so wall collisions are weaker and fewer; the pressure falls' },
          { value: 'the same, because attractions do not change the average kinetic energy', error: 'ignored-the-correction', why: 'the temperature and so the kinetic energy are unchanged, but the force of each collision is not; the pressure is lower' },
          { value: 'zero, because attracted molecules stick together', error: 'sticking', why: 'a gas with weak attractions does not stick together; the pressure is only somewhat lower' },
        ]),
        explanation: `A molecule about to hit the wall is pulled back by its neighbors, so it strikes less hard. The pressure is lower than the ideal value, which is why the term an²/V² is ADDED to P in the van der Waals equation to compensate: P_real + an²/V² = nRT/(V − nb).`,
      };
    }
    return {
      variant: kind,
      stem: 'A hypothetical gas has molecules with no attractions at all but with a definite size. Which van der Waals constant would be zero?',
      ...h.choices('a', [
        { value: 'b', error: 'a-and-b-swapped', why: 'b measures molecular size, and these molecules have a definite size, so b is NOT zero' },
        { value: 'both a and b', error: 'both-zero', why: 'only the attraction constant vanishes; the molecules still have a size' },
        { value: 'neither a nor b', error: 'neither-zero', why: 'a measures attractions, and there are none, so a is zero' },
      ]),
      explanation: `a corrects for attractions and b for molecular size. With no attractions a = 0, but the molecules still take up space, so b stays.`,
    };
  },
});

// ---------------------------------------------------------------------------
// Van der Waals: the number
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-vdw-pressure',
  chapterId: CH,
  section: '9-5',
  band: 5,
  name: 'Pressure of a real gas from the van der Waals equation, compared with the ideal value',
  concepts: ['real-gas-van-der-waals', 'ideal-gas-law'],
  generate: (rng, h) => {
    const gas = h.pick(REAL_GASES.filter((g) => ['H2', 'N2', 'O2', 'CH4', 'CO2', 'Ar', 'Xe', 'Kr'].includes(g.id)));
    let n; let V; let T; let Pideal; let Preal;
    for (let i = 0; i < 80; i++) {
      n = rnd(h, 0.5, 3.0);
      V = rnd(h, 0.50, 4.0);
      const tMin = Math.max(-60, Math.ceil(gas.tc + 40));
      T = cToK(rndInt(h, tMin, tMin + 250));
      Pideal = (n * R_ATM * T) / V;
      Preal = (n * R_ATM * T) / (V - n * gas.b) - (gas.a * n * n) / (V * V);
      if (Math.abs(Preal - Pideal) / Pideal > 0.03 && Pideal < 120 && V - n * gas.b > 0.15 * V) break;
    }
    const kind = h.pick(['real-pressure', 'real-pressure', 'difference']);
    const stemData = `${sig(n)} mol of ${gas.name} (${gas.f}) occupies ${sig(V)} L at ${degC(T - 273.15, 0)}. For ${gas.f}, a = ${gas.a} L²·atm/mol² and b = ${gas.b} L/mol. (R = 0.08206 L·atm/(mol·K))`;
    const volTerm = (n * R_ATM * T) / (V - n * gas.b);
    const attrTerm = (gas.a * n * n) / (V * V);
    const wrongs = [
      { P: Pideal, error: 'used-the-ideal-gas-law', why: 'ignored a and b and used PV = nRT, which is exactly the value the van der Waals corrections are meant to improve' },
      { P: volTerm, error: 'left-out-the-attraction-term', why: 'corrected for the molecular volume (V − nb) but never subtracted the an²/V² term for attractions' },
      { P: Pideal - attrTerm, error: 'left-out-the-volume-term', why: 'subtracted the attraction term but used the full volume V instead of V − nb' },
      { P: volTerm + attrTerm, error: 'added-the-attraction-term', why: 'added an²/V² to the volume term. Attractions LOWER the pressure, so the term is subtracted when solving for P' },
      { P: (n * R_ATM * T) / (V + n * gas.b) - attrTerm, error: 'added-nb-to-the-volume', why: 'added nb to V instead of subtracting it. The molecules take up space, so the free volume is V − nb' },
      { P: (n * R_ATM * T) / (V - n * gas.b) - (gas.a * n) / (V * V), error: 'did-not-square-n', why: 'used a·n/V² instead of a·n²/V²; the attraction term has n squared' },
    ];
    if (kind === 'real-pressure') {
      return {
        variant: `${kind}-${gas.id}`,
        stem: `${stemData} Use the van der Waals equation, (P + an²/V²)(V − nb) = nRT, to find the pressure.`,
        ...h.choices(up(Preal, 'atm'), wrongs.filter((c) => c.P > 0 && far(Preal, c.P, 0.01)).map((c) => ({ value: up(c.P, 'atm'), error: c.error, why: c.why }))),
        explanation: `Solve for P: P = nRT/(V − nb) − an²/V².\nT = ${fix(T - 273.15, 0)} + 273.15 = ${fix(T, 2)} K.\nV − nb = ${sig(V)} − (${sig(n)})(${gas.b}) = ${sig(V - n * gas.b, 4)} L.\nFirst term: (${sig(n)})(0.08206)(${fix(T, 2)}) ÷ ${sig(V - n * gas.b, 4)} = ${sig(volTerm, 4)} atm.\nSecond term: (${gas.a})(${sig(n)})² ÷ (${sig(V)})² = ${sig(attrTerm, 4)} atm.\nP = ${sig(volTerm, 4)} − ${sig(attrTerm, 4)} = ${sig(Preal)} atm. (The ideal-gas value is ${sig(Pideal, 4)} atm.)`,
      };
    }
    const diff = Pideal - Preal;
    const word = diff > 0 ? 'lower' : 'higher';
    return {
      variant: `${kind}-${gas.id}`,
      stem: `${stemData} By how many atm is the pressure from the van der Waals equation ${diff > 0 ? 'LOWER' : 'HIGHER'} than the pressure the ideal gas law predicts?`,
      ...h.choices(up(Math.abs(diff), 'atm'), [
        { P: Preal, error: 'gave-the-real-pressure', why: 'gave the van der Waals pressure itself, not its difference from the ideal value' },
        { P: attrTerm, error: 'gave-only-the-attraction-term', why: 'gave only the an²/V² correction, forgetting that the volume correction also changes the pressure' },
        { P: volTerm - Pideal, error: 'gave-only-the-volume-correction', why: 'gave only the effect of the molecular volume, forgetting the attractions' },
        { P: Pideal, error: 'gave-the-ideal-pressure', why: 'gave the ideal-gas pressure itself' },
        { P: Math.abs(diff) * 2, error: 'doubled-the-difference', why: 'doubled the difference' },
      ].filter((c) => c.P > 0 && far(Math.abs(diff), c.P, 0.02)).map((c) => ({ value: up(c.P, 'atm'), error: c.error, why: c.why }))),
      explanation: `Ideal: P = nRT/V = (${sig(n)})(0.08206)(${fix(T, 2)}) ÷ ${sig(V)} = ${sig(Pideal, 4)} atm.\nVan der Waals: P = nRT/(V − nb) − an²/V² = ${sig(volTerm, 4)} − ${sig(attrTerm, 4)} = ${sig(Preal, 4)} atm.\nDifference = ${sig(Pideal, 4)} − ${sig(Preal, 4)} = ${sig(diff, 3)} atm, so the real pressure is ${word} (here the attractions outweigh the molecular volume).`,
    };
  },
});

// ---------------------------------------------------------------------------
// Compressibility in words
// ---------------------------------------------------------------------------
registerChemTemplate({
  id: 'chem1-09-real-gas-molar-volume',
  mental: true,
  chapterId: CH,
  section: '9-5',
  band: 3,
  name: 'How a real gas departs from PV = nRT: pressure, molar volume and the two competing effects',
  concepts: ['ideal-gas-properties', 'real-gas-van-der-waals', 'kinetic-molecular-theory'],
  generate: (rng, h) => {
    const kind = h.pick(['moderate-pressure', 'very-high-pressure', 'which-effect-wins', 'z-is-one']);
    if (kind === 'moderate-pressure') {
      return {
        variant: kind,
        stem: `At a moderate pressure and a low temperature, the measured pressure of ${h.pick(ATTRACTIVE).name} is lower than PV = nRT predicts, so PV/nRT is below 1. What is the main reason?`,
        ...h.choices('Attractions between molecules pull them away from the walls, so they hit the walls less hard.', [
          { value: 'The molecules take up volume, so there is less room for them to move.', error: 'volume-effect-wins', why: 'the molecular volume matters most at VERY high pressure and pushes PV/nRT ABOVE 1; at moderate pressure and low temperature attractions dominate' },
          { value: 'The molecules repel each other, which pushes them toward the walls.', error: 'repulsion', why: 'repulsion at long range is not the cause; the attractions are' },
          { value: 'The molecules move faster than the ideal model assumes.', error: 'speed-wrong', why: 'the average kinetic energy is set by the temperature; it is not a source of deviation' },
        ]),
        explanation: `At moderate pressure the molecules are close enough to attract each other but not so crowded that their own size dominates. Attractions lower the force of wall collisions, so the pressure is below the ideal value and PV/nRT < 1. That is the an²/V² term in the van der Waals equation.`,
      };
    }
    if (kind === 'very-high-pressure') {
      return {
        variant: kind,
        stem: `At a very high pressure, PV/nRT for ${h.pick(REAL_GASES).name} rises above 1. What is the main reason?`,
        ...h.choices('The molecules take up a significant part of the container, so the free volume is less than V.', [
          { value: 'Attractions between molecules become stronger than at low pressure.', error: 'attractions-win', why: 'attractions matter most at moderate pressures; at very high pressure the crowding of the molecules themselves is the larger effect' },
          { value: 'The molecules slow down as they are squeezed together.', error: 'speed-wrong', why: 'the temperature fixes the average speed; squeezing does not slow the molecules' },
          { value: 'The molar mass of the gas increases under pressure.', error: 'mass-changes', why: 'the molar mass is fixed by the substance' },
        ]),
        explanation: `At very high pressure the molecules are packed so tightly that their own volume is a big share of the container, so the gas behaves as if it had a smaller space than V: the (V − nb) term. That pushes the pressure above the ideal value and PV/nRT above 1.`,
      };
    }
    if (kind === 'which-effect-wins') {
      const cases = [
        { cond: 'a moderate pressure and a low temperature', answer: 'attractions between the molecules', z: 'below 1' },
        { cond: 'a very high pressure and a high temperature', answer: 'the volume of the molecules themselves', z: 'above 1' },
        { cond: 'a very low pressure and a high temperature', answer: 'neither: the gas is nearly ideal', z: 'about 1' },
      ];
      const c = h.pick(cases);
      const all = cases.map((x) => x.answer).concat(['the speed of the molecules']);
      return {
        variant: kind,
        stem: `For ${h.pick(ATTRACTIVE).name} at ${c.cond}, which effect is mainly responsible for any departure from PV = nRT, and where does PV/nRT lie?`,
        ...h.choices(`${c.answer}; PV/nRT ${c.z}`, [
          ...cases.filter((x) => x !== c).map((x) => ({ value: `${x.answer}; PV/nRT ${x.z}`, error: 'conditions-mismatched', why: `that effect belongs to a different set of conditions, ${x.z === 'below 1' ? 'moderate pressure and low temperature' : x.z === 'above 1' ? 'very high pressure' : 'very low pressure and high temperature'}` })),
          { value: `${all[3]}; PV/nRT ${c.z}`, error: 'speed-is-not-the-cause', why: 'the average speed is set by the temperature and is not a source of deviation' },
        ]),
        explanation: `Two effects compete. Attractions lower PV/nRT (they matter at moderate pressure and low temperature). Molecular volume raises it (it matters at very high pressure). At low pressure and high temperature neither matters and PV/nRT is about 1.`,
      };
    }
    return {
      variant: kind,
      stem: h.pick(['For an IDEAL gas, what is the value of PV/nRT?', `If ${h.pick(REAL_GASES).name} were an ideal gas, what would PV/nRT equal?`, 'What is PV/nRT for an ideal gas?']),
      ...h.choices('exactly 1 at all pressures and temperatures', [
        { value: 'exactly 1, but only at STP', error: 'only-at-stp', why: 'the ideal gas law holds for an ideal gas at every pressure and temperature; there is nothing special about STP' },
        { value: 'less than 1 at high pressure', error: 'real-gas-behavior', why: 'that describes a real gas with strong attractions; an ideal gas has none' },
        { value: 'greater than 1 at high pressure', error: 'real-gas-behavior', why: 'that describes a real gas whose molecular volume matters; an ideal gas molecule has no volume' },
      ]),
      explanation: `An ideal gas obeys PV = nRT exactly, by definition, so PV/nRT = 1 at any pressure and temperature. The departure of PV/nRT from 1 is a measure of how non-ideal a real gas is.`,
    };
  },
});
