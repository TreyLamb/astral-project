// Figure data for CHEM questions (Trey, 2026-12-08: "my test has NO figures. For questions that
// might have figures, put some in there"). A question carries `figure` (drawn above the stem) and,
// when the options themselves are pictures, `choiceFigures` (one per choice, same order). Both
// are plain JSON so a saved run (localStorage, ChemDrillRunner) keeps them; views/ChemFigure.jsx
// draws them as SVG. This file is pure so the generators and the tests can use the same geometry
// the picture is drawn from: a phase-diagram question asks about the region the drawing shows.

// ---- Phase diagram, normalized 0..1 on both axes (temperature right, pressure up). -----------
export const PHASE = { triple: [0.4, 0.38], critical: [0.9, 0.88], subStart: 0.06 };
const [TX, TY] = PHASE.triple;
const [CX, CY] = PHASE.critical;
/** Pressure on the solid-gas line at temperature x (x <= triple). */
export const subP = (x) => TY * Math.max(0, (x - PHASE.subStart) / (TX - PHASE.subStart)) ** 2;
/** Pressure on the liquid-gas line at temperature x (triple <= x <= critical). */
export const vapP = (x) => TY + (CY - TY) * ((x - TX) / (CX - TX)) ** 1.6;
/** Temperature of the solid-liquid line at pressure y (y >= triple). Positive slope unless `neg`. */
export const fusX = (y, neg = false) => TX + (neg ? -0.04 : 0.04) * (y - TY) / (1 - TY);
/** 'solid' | 'liquid' | 'gas' at a point of the standard diagram. */
export function phaseAt(x, y, neg = false) {
  if (y >= TY) {
    if (x < fusX(y, neg)) return 'solid';
    if (x <= CX && y > vapP(x)) return 'liquid';
    if (x > CX) return y > CY ? 'liquid' : 'gas';
    return 'gas';
  }
  if (x <= TX) return y > subP(x) ? 'solid' : 'gas';
  return 'gas';
}
/** Name of the change going from phase a to phase b. */
export const PHASE_CHANGE = {
  'solid>liquid': 'melting', 'liquid>solid': 'freezing', 'liquid>gas': 'vaporization',
  'gas>liquid': 'condensation', 'solid>gas': 'sublimation', 'gas>solid': 'deposition',
};

// ---- Maxwell-Boltzmann speed distribution. ---------------------------------------------------
/** f(v) for most-probable speed vp, area 1. */
export const mbf = (v, vp) => (4 / Math.sqrt(Math.PI)) * (v * v / vp ** 3) * Math.exp(-((v / vp) ** 2));
/** Most-probable speed in relative units for molar mass M at the same temperature. */
export const vpOf = (M) => 1 / Math.sqrt(M);

// ---- Deterministic particle placement. ------------------------------------------------------
export function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Centres for `n` particles of radius `r` (each `w` wide) inside a W x H box. `layout`:
 * 'gas' scattered through the whole box; 'liquid' packed loosely in the bottom part;
 * 'solid' an ordered lattice at the bottom. Deterministic from `seed`.
 */
export function placeParticles(n, { W, H, r, w = 2 * r, layout = 'gas', seed = 1, circle = false }) {
  const rnd = seeded(seed);
  const out = [];
  if (layout === 'solid') {
    const per = Math.max(1, Math.floor((W - 12) / (w + 2)));
    const rows = Math.ceil(n / per);
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / per), col = i % per;
      const inRow = Math.min(per, n - row * per);
      const x0 = W / 2 - (inRow - 1) * (w + 2) / 2;
      out.push([x0 + col * (w + 2), H - 8 - r - row * (2 * r + 2) - (rows > 1 ? 0 : 0)]);
    }
    return out;
  }
  const top = layout === 'liquid' ? H * 0.45 : 6 + r;
  const inside = (x, y) => {
    if (!circle) return x > w / 2 + 4 && x < W - w / 2 - 4 && y > top && y < H - r - 4;
    const R = Math.min(W, H) / 2 - 3;
    return Math.hypot(x - W / 2, y - H / 2) < R - w / 2 - 1 && y > top;
  };
  for (let i = 0; i < n; i++) {
    let best = null, bestD = -1;
    for (let t = 0; t < 400; t++) {
      const x = rnd() * W, y = rnd() * H;
      if (!inside(x, y)) continue;
      const d = out.reduce((m, [px, py]) => Math.min(m, Math.hypot((px - x) * (2 * r) / w, py - y)), 1e9);
      if (layout === 'liquid' ? d >= 2 * r + 1 && (best === null || y > best[1]) : d > bestD) { best = [x, y]; bestD = d; }
      if (layout !== 'liquid' && d > 3 * r + 6) break;
    }
    out.push(best ?? [W / 2, H / 2]);
  }
  return out;
}
