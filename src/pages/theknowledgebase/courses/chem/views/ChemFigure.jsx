// Draws a question's figure (data from figures/geometry.js and the ACS bank) as SVG. Ink is
// currentColor so it reads in both themes. One function per figure kind; `kind` picks it.
import { PHASE, subP, vapP, fusX, mbf, placeParticles, hashStr } from '../figures/geometry.js';

const FONT = 15;
const DIR = { E: 0, NE: -45, N: -90, NW: -135, W: 180, SW: 135, S: 90, SE: 45 };
const rad = (d) => (DIR[d] ?? d) * Math.PI / 180;
// Subscripts, superscripts and combining marks are narrow; count them as half a character.
const textW = (t, size = FONT) => [...String(t)].reduce((s, ch) => s + (/[₀-₉⁰-⁹⁺⁻]/.test(ch) ? 0.35 : /[il1|.:,]/.test(ch) ? 0.3 : 0.62), 0) * size;

function Arrowhead({ id }) {
  return (
    <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
    </marker>
  );
}

// ---- Molecules: atoms at grid coordinates, bonds by order, lone pairs and single dots by compass
// direction. { kind:'mol', atoms:[{t,x,y,lp,dot,q}], bonds:[[i,j,order]], bracket, notes, arrows }
function Mol({ f, id }) {
  const S = f.scale ?? 38;
  const atoms = f.atoms.map((a) => ({ ...a, X: a.x * S, Y: a.y * S, hw: a.t ? textW(a.t) / 2 + 2 : 0 }));
  // Radius of an atom label's box in direction th, so bonds and dots stop at the letters.
  const edge = (a, th) => {
    if (!a.t) return 0;
    const ax = a.hw, ay = 9;
    return 1 / Math.sqrt((Math.cos(th) / ax) ** 2 + (Math.sin(th) / ay) ** 2);
  };
  // `lpn` / `dotn`: how many lone pairs / single electrons, placed in the directions furthest from
  // the atom's bonds (and from each other), so a structure only has to say how many.
  const bondDirs = atoms.map(() => []);
  for (const [i, j] of f.bonds ?? []) {
    bondDirs[i].push(Math.atan2(atoms[j].Y - atoms[i].Y, atoms[j].X - atoms[i].X));
    bondDirs[j].push(Math.atan2(atoms[i].Y - atoms[j].Y, atoms[i].X - atoms[j].X));
  }
  const angGap = (a, b) => { const d = Math.abs(a - b) % (2 * Math.PI); return Math.min(d, 2 * Math.PI - d); };
  atoms.forEach((a, i) => {
    if (!a.lpn && !a.dotn) return;
    const used = [...bondDirs[i], ...(a.lp ?? []).map(rad), ...(a.dot ?? []).map(rad)];
    const pick = () => {
      const cands = [0, -90, 180, 90, -45, -135, 135, 45].map((d) => d * Math.PI / 180);
      let best = cands[0], bd = -1;
      for (const c of cands) { const d = used.length ? Math.min(...used.map((u) => angGap(c, u))) : 9; if (d > bd + 1e-6) { bd = d; best = c; } }
      used.push(best);
      return best * 180 / Math.PI;
    };
    a.lp = [...(a.lp ?? []), ...Array.from({ length: a.lpn ?? 0 }, pick)];
    a.dot = [...(a.dot ?? []), ...Array.from({ length: a.dotn ?? 0 }, pick)];
  });
  const els = [];
  let k = 0;
  for (const [i, j, order = 1] of f.bonds ?? []) {
    const a = atoms[i], b = atoms[j];
    const th = Math.atan2(b.Y - a.Y, b.X - a.X);
    const x1 = a.X + Math.cos(th) * (edge(a, th) + 2), y1 = a.Y + Math.sin(th) * (edge(a, th) + 2);
    const x2 = b.X - Math.cos(th) * (edge(b, th + Math.PI) + 2), y2 = b.Y - Math.sin(th) * (edge(b, th + Math.PI) + 2);
    const nx = -Math.sin(th), ny = Math.cos(th);
    const offs = order === 2 ? [-2.6, 2.6] : order === 3 ? [-4.2, 0, 4.2] : [0];
    for (const o of offs) {
      els.push(<line key={k++} x1={x1 + nx * o} y1={y1 + ny * o} x2={x2 + nx * o} y2={y2 + ny * o}
        stroke="currentColor" strokeWidth={1.4} strokeDasharray={order === 'h' ? '4 3' : undefined} />);
    }
  }
  for (const a of atoms) {
    if (a.t) els.push(<text key={k++} x={a.X} y={a.Y} fontSize={FONT} textAnchor="middle" dominantBaseline="central" fill="currentColor">{a.t}</text>);
    for (const d of a.lp ?? []) {
      const th = rad(d), R = edge(a, th) + 4;
      const cx = a.X + Math.cos(th) * R, cy = a.Y + Math.sin(th) * R;
      const px = -Math.sin(th) * 3.2, py = Math.cos(th) * 3.2;
      els.push(<circle key={k++} cx={cx + px} cy={cy + py} r={1.7} fill="currentColor" />, <circle key={k++} cx={cx - px} cy={cy - py} r={1.7} fill="currentColor" />);
    }
    for (const d of a.dot ?? []) {
      const th = rad(d), R = edge(a, th) + 4;
      els.push(<circle key={k++} cx={a.X + Math.cos(th) * R} cy={a.Y + Math.sin(th) * R} r={1.7} fill="currentColor" />);
    }
    if (a.q) els.push(<text key={k++} x={a.X + a.hw + 3} y={a.Y - 10} fontSize={11} fill="currentColor">{a.q}</text>);
  }
  for (const n of f.notes ?? []) {
    els.push(<text key={k++} x={n.x * S} y={n.y * S} fontSize={n.size ?? 13} textAnchor={n.anchor ?? 'middle'} dominantBaseline="central" fontWeight={n.bold ? 700 : 400} fill="currentColor">{n.t}</text>);
  }
  for (const r of f.arrows ?? []) {
    els.push(<line key={k++} x1={r[0] * S} y1={r[1] * S} x2={r[2] * S} y2={r[3] * S} stroke="currentColor" strokeWidth={1.3} markerEnd={`url(#${id}-ah)`} />);
  }
  const xs = [...atoms.map((a) => a.X - a.hw - 10), ...atoms.map((a) => a.X + a.hw + 10), ...(f.notes ?? []).flatMap((n) => [n.x * S - textW(n.t, n.size ?? 13) / (n.anchor === 'start' ? 1e9 : 2) - 4, n.x * S + textW(n.t, n.size ?? 13) + 4]), ...(f.arrows ?? []).flatMap((r) => [r[0] * S, r[2] * S])];
  const ys = [...atoms.map((a) => a.Y - 16), ...atoms.map((a) => a.Y + 16), ...(f.notes ?? []).flatMap((n) => [n.y * S - 10, n.y * S + 10]), ...(f.arrows ?? []).flatMap((r) => [r[1] * S, r[3] * S])];
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  if (f.bracket) {
    const bx0 = x0 - 2, bx1 = x1 + 2, by0 = y0 - 4, by1 = y1 + 4;
    els.push(<path key={k++} d={`M${bx0 + 6},${by0} L${bx0},${by0} L${bx0},${by1} L${bx0 + 6},${by1}`} fill="none" stroke="currentColor" strokeWidth={1.3} />);
    els.push(<path key={k++} d={`M${bx1 - 6},${by0} L${bx1},${by0} L${bx1},${by1} L${bx1 - 6},${by1}`} fill="none" stroke="currentColor" strokeWidth={1.3} />);
    els.push(<text key={k++} x={bx1 + 3} y={by0 + 6} fontSize={12} fill="currentColor">{f.bracket}</text>);
    x0 = bx0 - 4; x1 = bx1 + 16; y0 = by0 - 4; y1 = by1 + 4;
  }
  return (
    <svg viewBox={`${x0} ${y0} ${x1 - x0} ${y1 - y0}`} width={x1 - x0} height={y1 - y0} className="chq-fig-svg" role="img" aria-label={f.alt ?? 'structure'}>
      <defs><Arrowhead id={`${id}-ah`} /></defs>
      {els}
    </svg>
  );
}

// ---- Axes helper for graphs. ---------------------------------------------------------------
function Axes({ W, H, L, B, xlabel, ylabel, children, alt, id, extraRight = 0 }) {
  return (
    <svg viewBox={`0 0 ${W + extraRight} ${H}`} width={W + extraRight} height={H} className="chq-fig-svg" role="img" aria-label={alt}>
      <defs><Arrowhead id={`${id}-ah`} /></defs>
      <line x1={L} y1={H - B} x2={W - 6} y2={H - B} stroke="currentColor" strokeWidth={1.3} />
      <line x1={L} y1={H - B} x2={L} y2={8} stroke="currentColor" strokeWidth={1.3} />
      {xlabel && <text x={(L + W) / 2} y={H - 6} fontSize={13} textAnchor="middle" fill="currentColor">{xlabel}</text>}
      {ylabel && <text x={14} y={(H - B) / 2 + 4} fontSize={13} textAnchor="middle" fill="currentColor" transform={`rotate(-90 14 ${(H - B) / 2 + 4})`}>{ylabel}</text>}
      {children}
    </svg>
  );
}

// { kind:'mb', curves:[{label, vp}], xlabel, ylabel }  (vp = most probable speed, any units)
function MB({ f, id }) {
  const W = 330, H = 200, L = 34, B = 26, top = 14;
  const vmax = 2.7 * Math.max(...f.curves.map((c) => c.vp));
  const ymax = Math.max(...f.curves.map((c) => mbf(c.vp, c.vp)));
  const X = (v) => L + (v / vmax) * (W - L - 12), Y = (p) => H - B - (p / ymax) * (H - B - top);
  return (
    <Axes W={W} H={H} L={L} B={B} xlabel={f.xlabel ?? 'speed'} ylabel={f.ylabel ?? 'number of molecules'} alt="speed distribution curves" id={id}>
      {f.curves.map((c, i) => {
        const pts = Array.from({ length: 120 }, (_, j) => { const v = (j / 119) * vmax; return `${X(v).toFixed(1)},${Y(mbf(v, c.vp)).toFixed(1)}`; });
        return (
          <g key={i}>
            <polyline points={pts.join(' ')} fill="none" stroke="currentColor" strokeWidth={1.4} />
            <text x={X(c.vp * 0.72) - 4} y={Y(mbf(c.vp * 0.72, c.vp)) - 2} fontSize={12} textAnchor="end" fill="currentColor">{c.label}</text>
          </g>
        );
      })}
    </Axes>
  );
}

// { kind:'phase', ticks:{x:[{v,t}],y:[{v,t}]}, points:[{x,y,t,style}], arrows:[{x1,y1,x2,y2,t}], hline:{y,t}, neg, xlabel, ylabel }
function Phase({ f, id }) {
  const W = 300, H = 230, L = 40, B = 30, top = 10, R = 14;
  const X = (x) => L + x * (W - L - R), Y = (y) => H - B - y * (H - B - top);
  const [tx, ty] = PHASE.triple, [cx, cy] = PHASE.critical;
  const sub = Array.from({ length: 30 }, (_, i) => { const x = PHASE.subStart + (i / 29) * (tx - PHASE.subStart); return `${X(x)},${Y(subP(x))}`; });
  const vap = Array.from({ length: 30 }, (_, i) => { const x = tx + (i / 29) * (cx - tx); return `${X(x)},${Y(vapP(x))}`; });
  const fus = `${X(tx)},${Y(ty)} ${X(fusX(1, f.neg))},${Y(1)}`;
  return (
    <Axes W={W} H={H} L={L} B={B} xlabel={f.xlabel ?? 'Temperature'} ylabel={f.ylabel ?? 'Pressure'} alt="phase diagram" id={id} extraRight={f.hline?.t ? 40 : 0}>
      <polyline points={sub.join(' ')} fill="none" stroke="currentColor" strokeWidth={1.5} />
      <polyline points={vap.join(' ')} fill="none" stroke="currentColor" strokeWidth={1.5} />
      <polyline points={fus} fill="none" stroke="currentColor" strokeWidth={1.5} />
      {f.regions && (<>
        <text x={X(0.18)} y={Y(0.7)} fontSize={12} fill="currentColor" opacity={0.75}>solid</text>
        <text x={X(0.55)} y={Y(0.85)} fontSize={12} fill="currentColor" opacity={0.75}>liquid</text>
        <text x={X(0.7)} y={Y(0.25)} fontSize={12} fill="currentColor" opacity={0.75}>gas</text>
      </>)}
      {f.hline && (<>
        <line x1={L} x2={W - 4} y1={Y(f.hline.y)} y2={Y(f.hline.y)} stroke="currentColor" strokeDasharray="5 4" strokeWidth={1} />
        {f.hline.t && <text x={W} y={Y(f.hline.y) + 4} fontSize={12} fill="currentColor">{f.hline.t}</text>}
      </>)}
      {(f.ticks?.x ?? []).map((t, i) => (
        <g key={`tx${i}`}><line x1={X(t.v)} x2={X(t.v)} y1={H - B} y2={H - B + 5} stroke="currentColor" /><text x={X(t.v)} y={H - B + 16} fontSize={11} textAnchor="middle" fill="currentColor">{t.t}</text></g>
      ))}
      {(f.ticks?.y ?? []).map((t, i) => (
        <g key={`ty${i}`}><line x1={L - 5} x2={L} y1={Y(t.v)} y2={Y(t.v)} stroke="currentColor" /><text x={L - 7} y={Y(t.v) + 4} fontSize={11} textAnchor="end" fill="currentColor">{t.t}</text></g>
      ))}
      {(f.arrows ?? []).map((a, i) => (
        <g key={`a${i}`}>
          <line x1={X(a.x1)} y1={Y(a.y1)} x2={X(a.x2)} y2={Y(a.y2)} stroke="currentColor" strokeWidth={1.5} markerEnd={`url(#${id}-ah)`} />
          {a.t && <text x={X(a.x1) + (a.x2 < a.x1 ? 6 : a.x2 > a.x1 ? -6 : 0)} y={Y(a.y1) + (a.y2 < a.y1 ? 14 : a.y2 > a.y1 ? -5 : 4)} fontSize={12} textAnchor={a.x2 < a.x1 ? 'start' : a.x2 > a.x1 ? 'end' : 'middle'} fill="currentColor">{a.t}</text>}
        </g>
      ))}
      {(f.points ?? []).map((p, i) => (
        <g key={`p${i}`}>
          {p.style === 'open'
            ? <circle cx={X(p.x)} cy={Y(p.y)} r={4} fill="var(--tkb-surface, #fff)" stroke="currentColor" strokeWidth={1.5} />
            : <circle cx={X(p.x)} cy={Y(p.y)} r={3.2} fill="currentColor" />}
          {p.t && <text x={X(p.x) + (p.dx ?? 0)} y={Y(p.y) - 7 + (p.dy ?? 0)} fontSize={12} textAnchor="middle" fill="currentColor">{p.t}</text>}
        </g>
      ))}
    </Axes>
  );
}

// { kind:'vp', curves:[{label,p0,p50}], tmax:50, pmax:400 }  exponential vapour-pressure curves.
function VP({ f, id }) {
  const W = 260, H = 200, L = 46, B = 34, top = 10;
  const tmax = f.tmax ?? 50, pmax = f.pmax ?? 400;
  const X = (t) => L + (t / tmax) * (W - L - 10), Y = (p) => H - B - (Math.min(p, pmax) / pmax) * (H - B - top);
  const yt = f.pticks ?? [100, 200, 300, 400];
  const xt = f.tticks ?? [0, 10, 20, 30, 40, 50];
  return (
    <Axes W={W} H={H} L={L} B={B} xlabel={f.xlabel ?? 'T (°C)'} ylabel={f.ylabel ?? 'P (torr)'} alt="vapor pressure curves" id={id}>
      {yt.map((p) => <g key={`y${p}`}><line x1={L - 4} x2={L} y1={Y(p)} y2={Y(p)} stroke="currentColor" /><text x={L - 6} y={Y(p) + 4} fontSize={11} textAnchor="end" fill="currentColor">{p}</text></g>)}
      {xt.map((t) => <g key={`x${t}`}><line x1={X(t)} x2={X(t)} y1={H - B} y2={H - B + 4} stroke="currentColor" /><text x={X(t)} y={H - B + 15} fontSize={11} textAnchor="middle" fill="currentColor">{t}</text></g>)}
      {f.curves.map((c, i) => {
        const k = Math.log(c.p50 / c.p0) / 50;
        const pts = Array.from({ length: 60 }, (_, j) => { const t = (j / 59) * tmax; return [t, c.p0 * Math.exp(k * t)]; }).filter(([, p]) => p <= pmax * 1.02);
        const [lt, lp] = pts[pts.length - 1];
        return (
          <g key={i}>
            <polyline points={pts.map(([t, p]) => `${X(t)},${Y(p)}`).join(' ')} fill="none" stroke="currentColor" strokeWidth={1.5} />
            <text x={X(lt) - 6} y={Y(lp) - 4} fontSize={12} textAnchor="end" fill="currentColor">{c.label}</text>
          </g>
        );
      })}
    </Axes>
  );
}

// { kind:'particles', boxes:[{label, layout, frame, items:[{sp,n}]}], species:{A:{parts:[{dx,dy,r,fill,t}]}}, legend:[sp...] }
const FILL = {
  dark: { fill: 'currentColor', stroke: 'currentColor', sw: 1 },
  light: { fill: 'var(--tkb-surface, #fff)', stroke: 'currentColor', sw: 1 },
  bold: { fill: 'var(--tkb-surface, #fff)', stroke: 'currentColor', sw: 3 },
  grey: { fill: '#9aa0a6', stroke: 'currentColor', sw: 1 },
  hatch: { fill: '#c9cdd2', stroke: 'currentColor', sw: 1 },
};
function Species({ sp, x, y }) {
  return (
    <g>
      {sp.parts.map((p, i) => {
        const s = FILL[p.fill ?? 'light'];
        return (
          <g key={i}>
            <circle cx={x + (p.dx ?? 0)} cy={y + (p.dy ?? 0)} r={p.r} fill={s.fill} stroke={s.stroke} strokeWidth={s.sw} />
            {p.t && <text x={x + (p.dx ?? 0)} y={y + (p.dy ?? 0)} fontSize={p.size ?? 9} textAnchor="middle" dominantBaseline="central" fill={p.fill === 'dark' ? 'var(--tkb-surface, #fff)' : 'currentColor'}>{p.t}</text>}
          </g>
        );
      })}
    </g>
  );
}
const extent = (sp) => {
  const xs = sp.parts.flatMap((p) => [(p.dx ?? 0) - p.r, (p.dx ?? 0) + p.r]);
  const ys = sp.parts.flatMap((p) => [(p.dy ?? 0) - p.r, (p.dy ?? 0) + p.r]);
  return { w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
};
function Particles({ f }) {
  const W = f.W ?? 130, H = f.H ?? 120;
  return (
    <div className="chq-fig-row">
      {f.boxes.map((b, bi) => {
        const list = b.items.flatMap(({ sp, n }) => Array.from({ length: n }, () => sp));
        const order = list.map((sp, i) => [sp, i]);
        const big = Math.max(...Object.values(f.species).map((s) => extent(s).w), 10);
        const r = Math.max(...Object.values(f.species).map((s) => extent(s).h / 2), 5);
        const pos = b.at ?? placeParticles(list.length, { W, H, r, w: big, layout: b.layout ?? 'gas', seed: hashStr(JSON.stringify(b) + (f.seed ?? '')), circle: b.frame === 'circle' });
        return (
          <figure key={bi} className="chq-fig-cell">
            <svg viewBox={`-2 -2 ${W + 4} ${H + 4}`} width={W + 4} height={H + 4} className="chq-fig-svg" role="img" aria-label={b.alt ?? 'particle diagram'}>
              {b.frame === 'circle'
                ? <circle cx={W / 2} cy={H / 2} r={Math.min(W, H) / 2 - 1} fill="none" stroke="currentColor" strokeWidth={1.3} />
                : b.frame === 'beaker'
                  ? <path d={`M2,4 L2,${H - 2} L${W - 2},${H - 2} L${W - 2},4`} fill="none" stroke="currentColor" strokeWidth={1.3} />
                  : <rect x={0} y={0} width={W} height={H} rx={8} fill="none" stroke="currentColor" strokeWidth={1.3} />}
              {b.surface != null && <line x1={2} x2={W - 2} y1={H * b.surface} y2={H * b.surface} stroke="currentColor" strokeDasharray="3 3" />}
              {order.map(([sp, i]) => <Species key={i} sp={f.species[sp]} x={pos[i][0]} y={pos[i][1]} />)}
              {(b.solid ?? []).map((s, i) => <Species key={`s${i}`} sp={f.species[s.sp]} x={s.x} y={s.y} />)}
            </svg>
            {b.label && <figcaption>{b.label}</figcaption>}
          </figure>
        );
      })}
      {f.legend && (
        <div className="chq-fig-legend">
          {f.legend.map(([sp, name]) => (
            <span key={sp}><svg width={34} height={22} viewBox="-17 -11 34 22"><Species sp={f.species[sp]} x={0} y={0} /></svg> = {name}</span>
          ))}
        </div>
      )}
    </div>
  );
}

// { kind:'cell', type:'sc'|'bcc'|'fcc' }
function Cell({ f }) {
  const s = 90, o = 34, x0 = 20, y0 = 50;
  const P = (a, b, c) => [x0 + a * s + c * o, y0 + (1 - b) * s - c * o];
  const corners = [];
  for (const a of [0, 1]) for (const b of [0, 1]) for (const c of [0, 1]) corners.push([a, b, c]);
  const edges = [];
  corners.forEach((p, i) => corners.forEach((q, j) => { if (j > i && p.reduce((n, v, k) => n + (v !== q[k]), 0) === 1) edges.push([p, q]); }));
  const atoms = [...corners];
  if (f.type === 'bcc') atoms.push([0.5, 0.5, 0.5]);
  if (f.type === 'fcc') atoms.push([0.5, 0.5, 0], [0.5, 0.5, 1], [0.5, 0, 0.5], [0.5, 1, 0.5], [0, 0.5, 0.5], [1, 0.5, 0.5]);
  atoms.sort((p, q) => q[2] - p[2]);
  return (
    <svg viewBox="0 0 160 160" width={160} height={160} className="chq-fig-svg" role="img" aria-label={`${f.type} unit cell`}>
      {edges.map(([p, q], i) => { const [a, b] = P(...p), [c, d] = P(...q); return <line key={i} x1={a} y1={b} x2={c} y2={d} stroke="currentColor" strokeDasharray="4 3" strokeWidth={1} />; })}
      {atoms.map((p, i) => { const [x, y] = P(...p); return <circle key={`a${i}`} cx={x} cy={y} r={9} fill="currentColor" stroke="var(--tkb-surface, #fff)" strokeWidth={1.2} />; })}
    </svg>
  );
}

// { kind:'mo', cols:[{label, levels:[{t, y, n, e}]}] }  MO energy levels with electron arrows.
// { kind:'mo', ao:{left:[{t,y,n}], right:[...]}, levels:[...] } adds atomic orbitals at the sides.
function Electrons({ x, y, e }) {
  const out = [];
  if (e >= 1) out.push(<path key="u" d={`M${x - 3},${y + 9} L${x - 3},${y - 9} M${x - 6},${y - 5} L${x - 3},${y - 9}`} stroke="currentColor" fill="none" strokeWidth={1.4} />);
  if (e >= 2) out.push(<path key="d" d={`M${x + 3},${y - 9} L${x + 3},${y + 9} M${x + 6},${y + 5} L${x + 3},${y + 9}`} stroke="currentColor" fill="none" strokeWidth={1.4} />);
  return out;
}
function Level({ x, y, n = 1, e = 0, t, w = 30, gap = 8, labelSide = 'right' }) {
  const out = [];
  let left = e;
  const total = n * w + (n - 1) * gap;
  for (let i = 0; i < n; i++) {
    const lx = x - total / 2 + i * (w + gap);
    out.push(<line key={`l${i}`} x1={lx} x2={lx + w} y1={y} y2={y} stroke="currentColor" strokeWidth={1.6} />);
  }
  // Hund: one up arrow in each box first, then pair.
  const per = Array(n).fill(0);
  for (let i = 0; left > 0; i = (i + 1) % n) { const lim = per.every((v) => v >= 1) ? 2 : 1; if (per[i] < lim) { per[i]++; left--; } if (per.every((v) => v === 2)) break; }
  per.forEach((cnt, i) => { if (cnt) out.push(...Electrons({ x: x - total / 2 + i * (w + gap) + w / 2, y, e: cnt }).map((el, j) => <g key={`e${i}${j}`}>{el}</g>)); });
  if (t && labelSide === 'below') out.push(<text key="t" x={x} y={y + 13} fontSize={10} textAnchor="middle" fill="currentColor">{t}</text>);
  else if (t) out.push(<text key="t" x={labelSide === 'right' ? x + total / 2 + 4 : x - total / 2 - 4} y={y + 4} fontSize={11} textAnchor={labelSide === 'right' ? 'start' : 'end'} fill="currentColor">{t}</text>);
  return out;
}
function MO({ f, id }) {
  if (f.cols) {
    const colW = 110, H = f.H ?? 150, W = f.cols.length * colW + 40;
    return (
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="chq-fig-svg" role="img" aria-label="molecular orbital diagrams">
        <defs><Arrowhead id={`${id}-ah`} /></defs>
        <line x1={14} y1={H - 26} x2={14} y2={10} stroke="currentColor" strokeWidth={1.3} markerEnd={`url(#${id}-ah)`} />
        <text x={10} y={(H - 26) / 2 + 10} fontSize={11} textAnchor="middle" fill="currentColor" transform={`rotate(-90 10 ${(H - 26) / 2 + 10})`}>energy</text>
        {f.cols.map((c, i) => (
          <g key={i}>
            {c.levels.map((l, j) => <g key={j}>{Level({ x: 52 + i * colW, y: l.y, n: l.n, e: l.e, t: l.t })}</g>)}
            <text x={52 + i * colW} y={H - 8} fontSize={13} textAnchor="middle" fill="currentColor">{c.label}</text>
          </g>
        ))}
      </svg>
    );
  }
  const W = 330, H = f.H ?? 260;
  const cx = W / 2, lx = 62, rx = W - 62;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="chq-fig-svg" role="img" aria-label="molecular orbital diagram">
      <defs><Arrowhead id={`${id}-ah`} /></defs>
      <line x1={10} y1={H - 6} x2={10} y2={8} stroke="currentColor" strokeWidth={1.3} markerEnd={`url(#${id}-ah)`} />
      <text x={8} y={H / 2} fontSize={11} textAnchor="middle" fill="currentColor" transform={`rotate(-90 8 ${H / 2})`}>Energy</text>
      {(f.links ?? []).map(([ay, my], i) => (
        <g key={`k${i}`}>
          <line x1={lx + 40} y1={ay} x2={cx - 30} y2={my} stroke="currentColor" strokeDasharray="3 3" strokeWidth={0.9} />
          <line x1={rx - 40} y1={ay} x2={cx + 30} y2={my} stroke="currentColor" strokeDasharray="3 3" strokeWidth={0.9} />
        </g>
      ))}
      {(f.ao ?? []).map((l, i) => (
        <g key={`ao${i}`}>
          {Level({ x: lx, y: l.y, n: l.n, e: l.eL ?? 0, t: l.t, w: 18, gap: 4, labelSide: 'left' })}
          {Level({ x: rx, y: l.y, n: l.n, e: l.eR ?? 0, t: l.t, w: 18, gap: 4 })}
        </g>
      ))}
      {f.levels.map((l, i) => <g key={`m${i}`}>{Level({ x: cx, y: l.y, n: l.n, e: l.e, t: l.t, w: 24, gap: 6, labelSide: 'below' })}</g>)}
    </svg>
  );
}

// { kind:'overlap', mode:'hybrid-hybrid'|'hybrid-s'|'s-s'|'p-p' }  PQ-24's four orbital pictures.
function Overlap({ f }) {
  const lobe = (x, y, flip, small = false) => {
    const l = small ? 16 : 36, h = small ? 9 : 14;
    return <path d={`M${x},${y} C${x + (flip ? -l : l) * 0.4},${y - h} ${x + (flip ? -l : l)},${y - h} ${x + (flip ? -l : l)},${y} C${x + (flip ? -l : l)},${y + h} ${x + (flip ? -l : l) * 0.4},${y + h} ${x},${y} Z`} fill="none" stroke="currentColor" strokeWidth={1.3} />;
  };
  const pair = (x, y) => <text x={x} y={y + 5} fontSize={14} textAnchor="middle" fill="currentColor">⇅</text>;
  let body;
  if (f.mode === 'hybrid-hybrid') {
    body = (<>{lobe(40, 30, true, true)}<text x={46} y={35} fontSize={13} fill="currentColor">C</text>{lobe(58, 30, false)}{lobe(124, 30, true)}<text x={126} y={35} fontSize={13} fill="currentColor">C</text>{lobe(140, 30, false, true)}{pair(91, 30)}</>);
  } else if (f.mode === 'hybrid-s') {
    body = (<>{lobe(40, 30, true, true)}<text x={46} y={35} fontSize={13} fill="currentColor">C</text>{lobe(58, 30, false)}<circle cx={104} cy={30} r={20} fill="none" stroke="currentColor" strokeWidth={1.3} /><text x={110} y={35} fontSize={13} fill="currentColor">H</text>{pair(90, 30)}</>);
  } else if (f.mode === 's-s') {
    body = (<><circle cx={60} cy={30} r={20} fill="none" stroke="currentColor" strokeWidth={1.3} /><circle cx={86} cy={30} r={20} fill="none" stroke="currentColor" strokeWidth={1.3} /><text x={52} y={35} fontSize={13} fill="currentColor">H</text><text x={88} y={35} fontSize={13} fill="currentColor">H</text>{pair(73, 30)}</>);
  } else {
    const p = (x) => (<><path d={`M${x},40 C${x - 12},28 ${x - 12},6 ${x},6 C${x + 12},6 ${x + 12},28 ${x},40 Z`} fill="none" stroke="currentColor" strokeWidth={1.3} /><path d={`M${x},48 C${x - 12},60 ${x - 12},82 ${x},82 C${x + 12},82 ${x + 12},60 ${x},48 Z`} fill="none" stroke="currentColor" strokeWidth={1.3} /><text x={x} y={49} fontSize={12} textAnchor="middle" fill="currentColor">C</text></>);
    body = (<>{p(60)}{p(92)}<line x1={70} x2={82} y1={18} y2={18} stroke="currentColor" strokeDasharray="2 2" /><line x1={70} x2={82} y1={70} y2={70} stroke="currentColor" strokeDasharray="2 2" /><text x={64} y={24} fontSize={11} fill="currentColor">↑</text><text x={84} y={24} fontSize={11} fill="currentColor">↓</text></>);
  }
  const H = f.mode === 'p-p' ? 88 : 60;
  return <svg viewBox={`0 0 180 ${H}`} width={180} height={H} className="chq-fig-svg" role="img" aria-label={`${f.mode} orbital overlap`}>{body}</svg>;
}

// { kind:'levels', levels:[{t,y}], arrows:[{from,to,t}] }  energy-level diagram (y 0 = top).
function Levels({ f, id }) {
  const W = 240, H = 170;
  const Y = (y) => 16 + y * (H - 32);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="chq-fig-svg" role="img" aria-label="energy level diagram">
      <defs><Arrowhead id={`${id}-ah`} /></defs>
      {f.levels.map((l, i) => <g key={i}><line x1={30} x2={200} y1={Y(l.y)} y2={Y(l.y)} stroke="currentColor" strokeWidth={1.6} /><text x={206} y={Y(l.y) + 4} fontSize={12} fill="currentColor">{l.t}</text></g>)}
      {(f.arrows ?? []).map((a, i) => {
        const x = 50 + i * (130 / Math.max(1, f.arrows.length - 1));
        return <g key={`a${i}`}><line x1={x} x2={x} y1={Y(f.levels[a.from].y)} y2={Y(f.levels[a.to].y)} stroke="currentColor" strokeWidth={1.4} markerEnd={`url(#${id}-ah)`} />{a.t && <text x={x + 5} y={(Y(f.levels[a.from].y) + Y(f.levels[a.to].y)) / 2 + 4} fontSize={12} fill="currentColor">{a.t}</text>}</g>;
      })}
    </svg>
  );
}

// { kind:'boxes', rows:[{label, boxes:['ud','u','d','']}] }  orbital box diagrams.
function Boxes({ f }) {
  const bw = 26, H = 34;
  return (
    <div className="chq-fig-row">
      {f.rows.map((r, i) => (
        <figure key={i} className="chq-fig-cell">
          <svg viewBox={`0 0 ${r.boxes.length * bw + 2} ${H}`} width={r.boxes.length * bw + 2} height={H} className="chq-fig-svg" role="img" aria-label="orbital boxes">
            {r.boxes.map((b, j) => (
              <g key={j}>
                <rect x={1 + j * bw} y={4} width={bw} height={26} fill="none" stroke="currentColor" strokeWidth={1.2} />
                {b.includes('u') && <text x={1 + j * bw + (b.length === 2 ? 8 : 13)} y={23} fontSize={15} textAnchor="middle" fill="currentColor">↑</text>}
                {b.includes('d') && <text x={1 + j * bw + (b.length === 2 ? 18 : 13)} y={23} fontSize={15} textAnchor="middle" fill="currentColor">↓</text>}
              </g>
            ))}
          </svg>
          {r.label && <figcaption>{r.label}</figcaption>}
        </figure>
      ))}
    </div>
  );
}

// { kind:'cylinder', lo, hi, step, every, bottom, edge, unit }  a close-up of a graduated cylinder.
function Cylinder({ f }) {
  const H = 200, W = 150, top = 12, bot = 188, x0 = 40, x1 = 110;
  const Y = (v) => bot - ((v - f.lo) / (f.hi - f.lo)) * (bot - top);
  const ticks = [];
  for (let v = f.lo, i = 0; v <= f.hi + 1e-9; v = Math.round((v + f.step) * 1e6) / 1e6, i++) {
    const major = Math.abs((v / f.every) - Math.round(v / f.every)) < 1e-6;
    ticks.push(<line key={`t${i}`} x1={x0} x2={x0 + (major ? 22 : 12)} y1={Y(v)} y2={Y(v)} stroke="currentColor" strokeWidth={major ? 1.4 : 1} />);
    if (major) ticks.push(<text key={`l${i}`} x={x0 - 4} y={Y(v) + 4} fontSize={11} textAnchor="end" fill="currentColor">{Number(v.toFixed(3))}</text>);
  }
  const yb = Y(f.bottom), ye = Y(f.edge);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="chq-fig-svg" role="img" aria-label="graduated cylinder close-up">
      <path d={`M${x0},${ye} Q${(x0 + x1) / 2},${yb + (yb - ye) * 1.0} ${x1},${ye} L${x1},${bot} L${x0},${bot} Z`} fill="#9ecbff" opacity={0.45} />
      <path d={`M${x0},${ye} Q${(x0 + x1) / 2},${yb + (yb - ye) * 1.0} ${x1},${ye}`} fill="none" stroke="currentColor" strokeWidth={1.3} />
      <line x1={x0} x2={x0} y1={top - 6} y2={bot} stroke="currentColor" strokeWidth={1.5} />
      <line x1={x1} x2={x1} y1={top - 6} y2={bot} stroke="currentColor" strokeWidth={1.5} />
      {ticks}
      {f.unit && <text x={x1 + 6} y={top + 4} fontSize={11} fill="currentColor">{f.unit}</text>}
    </svg>
  );
}

const KINDS = { mol: Mol, mb: MB, phase: Phase, vp: VP, particles: Particles, cell: Cell, mo: MO, overlap: Overlap, levels: Levels, boxes: Boxes, cylinder: Cylinder };
let uid = 0;

export default function ChemFigure({ figure, compact = false }) {
  if (!figure) return null;
  if (figure.kind === 'panels') {
    return (
      <div className={'chq-fig chq-fig-row' + (compact ? ' chq-fig-compact' : '')}>
        {figure.items.map((it, i) => (
          <div key={i} className="chq-fig-panel-wrap">
            {i > 0 && figure.sep && <span className="chq-fig-sep">{figure.sep}</span>}
            <figure className="chq-fig-cell">
              <ChemFigure figure={it.fig} compact />
              {it.label && <figcaption>{it.label}</figcaption>}
            </figure>
          </div>
        ))}
      </div>
    );
  }
  const K = KINDS[figure.kind];
  if (!K) return null;
  const id = `chqf${++uid}`;
  return (
    <div className={'chq-fig' + (compact ? ' chq-fig-compact' : '')}>
      <K f={figure} id={id} />
      {figure.caption && <p className="chq-fig-caption">{figure.caption}</p>}
    </div>
  );
}
