// The one door for generated ACS questions (ACS-FOUNDATION-PLAN.md section 5).
//
// A real guide item carries `clone`: its stem rewritten as a frame with {slots}, the values each slot may take, and the
// values that reproduce the guide question. A version is that frame filled with other values, so every word outside
// the slots is the guide's own. Trey, 2026-12-07: "I want to know with 100% surety every single question is based on a
// real ACS question." The tests prove the frame round-trips to the guide stem and that every version is the frame filled
// from the declared slots; the `why` on each slot records the human judgment that the values keep the guide's point.
//
//   clone: {
//     frame: 'As water is being added to a concentrated {solute} solution',
//     slots: {
//       solute: { pool: ['NaOH', 'KNO₃'], why: '...' },               // pick one string
//       V1: { num: [5.0, 45.0, 1], why: '...' },                       // [min, max, decimals], written like the guide
//       a: { from: (v) => (v.M1.startsWith('8') ? 'an' : 'a'), why: 'grammar only' },   // follows other slots
//     },
//     guide: { solute: 'NaOH' },
//     solve: (v, h) => ({ right, wrong, explanation }),  // or omit: same four choices and answer as the guide
//     explain: (v) => '...',                              // with no solve: the explanation for these values
//   }
//   A slot used only by `solve` (the guide asks the same sentence about different compounds) is marked `choice: true`;
//   every other slot must appear in the frame.
//   clone: null, cloneWhy: '...'                          // no substitute keeps the point: the guide question only

const SLOT = /\{(\w+)\}/g;

export function fillFrame(frame, values) {
  return frame.replace(SLOT, (_, k) => {
    if (!(k in values)) throw new Error(`clone frame slot {${k}} has no value`);
    return String(values[k]);
  });
}

export const frameSlots = (frame) => [...frame.matchAll(SLOT)].map((m) => m[1]);

function inNum([min, max, dp], value) {
  const x = Number(value);
  return /^-?\d+(\.\d+)?$/.test(value) && x >= min && x <= max && (value.split('.')[1]?.length ?? 0) === dp;
}

/** Whether `values[k]` is one this slot allows. */
export function slotAllows(spec, value, values) {
  if (spec.pool) return spec.pool.includes(value);
  if (spec.num) return inNum(spec.num, String(value));
  if (spec.from) return spec.from(values) === value;
  return false;
}

export function drawValues(clone, h) {
  const v = {};
  for (const [k, s] of Object.entries(clone.slots)) {
    if (s.pool) v[k] = h.pick(s.pool);
    else if (s.num) { const [min, max, dp] = s.num; v[k] = (min + h.rng() * (max - min)).toFixed(dp); }
  }
  for (const [k, s] of Object.entries(clone.slots)) if (s.from) v[k] = s.from(v);
  return v;
}

const sameValues = (a, b) => Object.keys(a).every((k) => String(a[k]) === String(b[k]));

/**
 * One version of a real item as { stem, right, wrong, explanation, values }, or null when no draw works.
 * Never the guide's own values: that is the real question, not a version of it.
 */
export function makeVersion(item, h, guideAnswerText) {
  const { clone } = item;
  for (let t = 0; t < 40; t++) {
    const values = drawValues(clone, h);
    if (sameValues(values, clone.guide)) continue;
    const out = clone.solve
      ? clone.solve(values, h)
      : { right: guideAnswerText, wrong: item.choices.filter((c) => c !== guideAnswerText), explanation: clone.explain?.(values) ?? item.explanation };
    if (!out) continue;
    return { ...out, stem: fillFrame(clone.frame, values), values };
  }
  return null;
}
