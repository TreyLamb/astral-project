// Aviation Information beyond definitions: the shared builder for "applied" question families.
//
// Added 2026-12-20. The fact engine (engine/facts.js) asks every row two ways, "name what it does" and "name the thing",
// which left every one of the 50 Aviation Information topics at 8-22 distinct questions, all of them recall. Trey scored
// Pilot 29 on the real test (Pilot = MK + TR + IC + AI) and asked for the aviation material to be finished before the
// January retake. Barron's practice items and the OATTS module tree ask more than recall: what a control input does to a
// surface, what an instrument shows when a port blocks, why a heavy aircraft needs a longer runway, what the load factor is
// in a 60-degree bank. These families ask that.
//
// Two shapes of generator live in the chapter files that import this:
//   scenarioFamily  authored situations as DATA: each item is one situation with 2-3 plain phrasings, one answer and four
//                   or more named wrong answers (an error id from engine/errorModes.js plus a one-line why). Its variant is
//                   the item's own kind, so a drill spreads across kinds instead of dealing one kind ten times.
//   registerTemplate parametric generators (runway numbers, wind components, arcs, load factor...) that compute the answer,
//                   re-check it a second way and throw on disagreement, like the MK shapes family.

import { registerTemplate } from '../../engine/generator.js';

export const W = (value, error, why = null) => ({ value, error, why });

export function scenarioFamily({ id, band, name, concepts, items }) {
  for (const it of items) {
    const where = `${id} / ${it.v}: "${it.ask[0]}"`;
    if (!it.v || !it.ask?.length || !it.a) throw new Error(`${where}: needs v, ask and a`);
    if ((it.w ?? []).length < 4) throw new Error(`${where}: needs at least four wrong answers`);
    const values = [it.a, ...it.w.map((w) => w[0])];
    if (new Set(values).size !== values.length) throw new Error(`${where}: a wrong answer repeats the answer or another option`);
    if (new Set(it.ask).size !== it.ask.length) throw new Error(`${where}: two phrasings are identical`);
  }
  return registerTemplate({
    id,
    subtest: 'AI',
    band,
    name,
    concepts,
    stemSpace: items.reduce((n, it) => n + it.ask.length, 0),
    generate: (rng, h) => {
      const it = h.pick(items);
      const { choices, correctIndex, errors, whys } = h.choices(it.a, it.w.map(([v, e, why]) => W(v, e, why ?? null)));
      return {
        stem: h.pick(it.ask),
        choices, correctIndex, errors, whys,
        variant: it.v,
        tags: ['ai', ...concepts],
        explanation: it.x,
      };
    },
  });
}

// Small numeric helpers shared by the parametric generators.
export const norm360 = (d) => ((d % 360) + 360) % 360;
export const hdg = (d) => String(norm360(d) === 0 ? 360 : norm360(d)).padStart(3, '0');
export const rwy = (n) => String(n).padStart(2, '0');
export const fmt = (n) => n.toLocaleString('en-US');
export function check(cond, msg) { if (!cond) throw new Error(`answer self-check failed: ${msg}`); }
