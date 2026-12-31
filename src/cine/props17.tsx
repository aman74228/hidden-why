// Short #17 "eiffel": props and sets (Paris 1925). Origin of every prop = its ground centre (y = 0, up negative)
// unless noted. STRONG RED appears only on the SOLD sign, the wax seal and the 1961 book (C17P.red). No national flags,
// no modern night lights, no brands.
import React from 'react';
import {P, circleD, ellipseD, rrectD} from '../flatgeo/style';
import {FONT} from '../theme';
import {hash} from './physics';

const sin = Math.sin, cos = Math.cos;
export const C17P = {
  red: '#D2342A', redDk: '#9E2620', redLt: '#EE6A56',
  iron: '#7A5E48', ironDk: '#5A4436', ironLt: '#A07E60', ironHi: '#D0A878', rust: '#B46A36', rustDk: '#8E4E28',
  i89: '#8E5244', i89Dk: '#6E3C32', i89Lt: '#B07060',
  stone: '#E8DCC4', stoneDk: '#C8BA9E', stoneLt: '#F6EEDC', zinc: '#7E8EA2', zincDk: '#5E6E84', zincLt: '#A4B2C2',
  lamp: '#2E5E4A', lampDk: '#1E4434', glassWarm: '#FFD98A', glass: '#A8C4D2', glassDk: '#6E8EA2',
  wood: '#8E5E3A', woodDk: '#5E3C26', woodLt: '#B6845A', paper: '#F4EEDC', paperDk: '#D8CFB4', ink: '#2A2630',
  brass: '#D2A84A', brassDk: '#A8822E', green: '#24483E', greenDk: '#183630', greenLt: '#3A6656', baize: '#3E6E52',
  cash: '#B89E6E', cashDk: '#8E7650', note: '#8EAE8A', cream: '#F6F0E2', steel: '#8E96A2', steelDk: '#5E6672',
};
export const T17 = (s: string, size: number, o: {x?: number; y?: number; c?: string; w?: number; anchor?: 'middle' | 'start' | 'end'; ls?: number} = {}) => (
  <text x={o.x ?? 0} y={o.y ?? 0} textAnchor={o.anchor ?? 'middle'} fontFamily={FONT} fontWeight={o.w ?? 900} fontSize={size} fill={o.c ?? C17P.ink} letterSpacing={o.ls ?? 0}>{s}</text>
);

// =====================================================================================================================
// THE EIFFEL TOWER. Drawn in nominal units: 3000 tall (h = height above the ground, positive up), base half-width 625.
// Four curved lattice legs (seen in elevation: two outer legs, the pair behind shows through the gap), the arch under the
// first deck, three decks, the top with its lantern, rivets on every flange. `s` scales it into the world.
// =====================================================================================================================
export const TW = {H: 3000, p1: 570, p2: 1150, p3: 2760, base: 625};
export const hw = (h: number) => Math.max(26, TW.base * Math.exp(-h / 880)); // outer half-width at height h
const lw = (h: number) => 0.36 * hw(h) + 8; // leg band width
const innerAt = (h: number) => { const i = hw(h) - lw(h); return h <= TW.p2 ? i : Math.max(0, i * (1 - (h - TW.p2) / 300)); };
// world x of the right leg's outer edge at world height y (for things that lean on it); cx = tower centre, s = scale
export const towerEdge = (cx: number, s: number, y: number) => cx + hw(-y / s) * s;
type Paint = {base: string; dk: string; lt: string; hi: string};
const PAINT: Record<'1925' | '1889', Paint> = {
  '1925': {base: C17P.iron, dk: C17P.ironDk, lt: C17P.ironLt, hi: C17P.ironHi},
  '1889': {base: C17P.i89, dk: C17P.i89Dk, lt: C17P.i89Lt, hi: '#D89A80'},
};
const edgePath = (f: (h: number) => number, h0: number, h1: number, side: 1 | -1, n = 24) => {
  let d = '';
  for (let i = 0; i <= n; i++) { const h = h0 + ((h1 - h0) * i) / n; d += `${i ? 'L' : 'M'} ${(side * f(h)).toFixed(1)} ${(-h).toFixed(1)} `; }
  return d;
};
// a lattice girder between two points (width w): two flanges, a zigzag web, rivets on the flanges (detail > 0); at a
// small screen size it is just a solid bar
const Girder: React.FC<{a: P; b: P; w: number; c: Paint; detail: number}> = ({a, b, w, c, detail}) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = (-dy / L) * (w / 2), ny = (dx / L) * (w / 2);
  if (detail <= 0) return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`} stroke={c.base} strokeWidth={w} strokeLinecap="square" />;
  const n = Math.max(2, Math.round(L / (w * 1.1)));
  const zig = Array.from({length: n + 1}).map((_, i) => { const k = i / n, sd = i % 2 ? 1 : -1; return `${i ? 'L' : 'M'} ${a[0] + dx * k + nx * sd * 0.8} ${a[1] + dy * k + ny * sd * 0.8}`; }).join(' ');
  const fl = (sd: number) => `M ${a[0] + nx * sd} ${a[1] + ny * sd} L ${b[0] + nx * sd} ${b[1] + ny * sd}`;
  return (
    <g>
      <path d={`M ${a[0] + nx} ${a[1] + ny} L ${b[0] + nx} ${b[1] + ny} L ${b[0] - nx} ${b[1] - ny} L ${a[0] - nx} ${a[1] - ny} Z`} fill={c.base} opacity={0.18} />
      <path d={zig} stroke={c.base} strokeWidth={w * 0.13} fill="none" />
      {[-1, 1].map((sd) => <path key={sd} d={fl(sd)} stroke={sd > 0 ? c.lt : c.base} strokeWidth={w * 0.2} />)}
      <g opacity={detail}>{[-1, 1].map((sd) => <path key={sd} d={fl(sd * 0.82)} stroke={c.dk} strokeWidth={w * 0.07} strokeDasharray={`0 ${w * 0.2}`} strokeLinecap="round" />)}</g>
    </g>
  );
};
// one leg band (side = which leg): its outer column (a wide riveted girder that follows the curve), the inner column,
// main X bracing, a finer X in each half, horizontal struts
const LEG_TOP = TW.p2 + 300;
const Leg: React.FC<{side: 1 | -1; c: Paint; detail: number; rust: number; back?: boolean}> = ({side, c, detail, rust, back = false}) => {
  const top = LEG_TOP;
  const band = `${edgePath(hw, 0, top, side)} ${edgePath((h) => innerAt(h), top, 0, side).replace('M', 'L')} Z`;
  const panels: [number, number][] = [];
  for (let h = 0; h < top - 10;) { const dh = Math.max(40, lw(h) * 0.95); panels.push([h, Math.min(top, h + dh)]); h += dh; }
  const O = (h: number): P => [side * (hw(h) - 6), -h], I = (h: number): P => [side * (innerAt(h) + 3), -h], M = (h: number): P => [side * (hw(h) - 6 + innerAt(h) + 3) / 2, -h];
  const sw = (h: number) => Math.max(2.4, lw(h) * 0.055);
  const outer = `${edgePath(hw, 0, top, side)} ${edgePath((h) => hw(h) - 12, top, 0, side).replace('M', 'L')} Z`;
  const zig = (f: (h: number) => number, g: (h: number) => number, h0: number, h1: number, step: number) => {
    let d = '';
    for (let h = h0, i = 0; h < h1; h += step, i++) d += `${i ? 'L' : 'M'} ${side * (i % 2 ? f(h) : g(h))} ${-h} `;
    return d;
  };
  return (
    <g opacity={back ? 0.5 : 1}>
      <path d={band} fill={c.base} opacity={back ? 0.06 : 0.1} />
      {panels.map(([a, b], i) => (
        <g key={i}>
          {/* the fine X in each half of the panel (always drawn, thin) */}
          <path d={`M ${O(a)[0]} ${O(a)[1]} L ${M(b)[0]} ${M(b)[1]} M ${M(a)[0]} ${M(a)[1]} L ${O(b)[0]} ${O(b)[1]} M ${M(a)[0]} ${M(a)[1]} L ${I(b)[0]} ${I(b)[1]} M ${I(a)[0]} ${I(a)[1]} L ${M(b)[0]} ${M(b)[1]}`} stroke={c.base} strokeWidth={sw(a) * 0.32} fill="none" opacity={0.8} />
          <Girder a={O(a)} b={I(b)} w={sw(a)} c={c} detail={detail} />
          <Girder a={I(a)} b={O(b)} w={sw(a)} c={c} detail={detail} />
          <Girder a={O(a)} b={I(a)} w={sw(a) * 0.8} c={c} detail={detail} />
        </g>
      ))}
      {/* the outer column: a wide curved girder (sun on its outer face), a zigzag web, two rows of rivets */}
      <path d={outer} fill={c.base} />
      <path d={zig((h) => hw(h) - 1.5, (h) => hw(h) - 10.5, 0, top, 5)} stroke={c.dk} strokeWidth={0.9} fill="none" opacity={0.8} />
      <path d={edgePath(hw, 0, top, side)} stroke={side > 0 ? c.hi : c.lt} strokeWidth={2.6} fill="none" />
      <path d={edgePath((h) => hw(h) - 12, 0, top, side)} stroke={c.lt} strokeWidth={1.6} fill="none" />
      <path d={edgePath(innerAt, 0, top, side)} stroke={c.base} strokeWidth={6} fill="none" />
      <path d={edgePath((h) => innerAt(h) + 2.4, 0, top, side)} stroke={c.lt} strokeWidth={1.2} fill="none" />
      {detail > 0 ? <g opacity={detail}>
        {[1.2, 10.8].map((o) => <path key={o} d={edgePath((h) => hw(h) - o, 0, 760, side, 80)} stroke={c.dk} strokeWidth={0.9} strokeDasharray="0 2.4" strokeLinecap="round" fill="none" />)}
        <path d={edgePath((h) => innerAt(h) + 4, 0, 760, side, 60)} stroke={c.dk} strokeWidth={0.9} strokeDasharray="0 2.4" strokeLinecap="round" fill="none" />
        {/* gusset plates where the bracing meets the outer column */}
        {panels.filter(([a]) => a < 800).map(([a], i) => <path key={i} d={`M ${side * (hw(a) - 12)} ${-a - 6} l ${-side * 14} 6 l ${side * 14} 6 Z`} fill={c.lt} />)}
      </g> : null}
      {/* rust: thin runs down from the rivet lines (the tower needs paint) */}
      {rust > 0 ? <g opacity={rust}>{Array.from({length: 12}).map((_, i) => { const h = 20 + i * 55 + 20 * hash(i, 2), x = side * (hw(h) - 3 - 8 * hash(i, 5)); return <path key={i} d={`M ${x - 1.4} ${-h} L ${x + 1.4} ${-h} L ${x + 0.6} ${-h + 8 + 10 * hash(i, 4)} L ${x - 0.6} ${-h + 8 + 10 * hash(i, 4)} Z`} fill={C17P.rust} />; })}</g> : null}
    </g>
  );
};
// a deck: a band with a row of little arches under it and a railing on top
const Deck: React.FC<{h: number; th: number; c: Paint; pad: number}> = ({h, th, c, pad}) => {
  const x = hw(h) + pad, n = Math.max(6, Math.round((2 * x) / 26));
  return (
    <g>
      <path d={rrectD(-x, -h - th, 2 * x, th, 2)} fill={c.base} />
      <path d={rrectD(-x, -h - th, 2 * x, th * 0.24, 1)} fill={c.lt} />
      <path d={Array.from({length: n}).map((_, i) => { const x0 = -x + (2 * x * i) / n, w = (2 * x) / n; return `M ${x0 + w * 0.15} ${-h} Q ${x0 + w / 2} ${-h - th * 0.7} ${x0 + w * 0.85} ${-h}`; }).join(' ')} stroke={c.dk} strokeWidth={2.4} fill="none" />
      <path d={`M ${-x} ${-h - th - 9} L ${x} ${-h - th - 9}`} stroke={c.base} strokeWidth={2} />
      <path d={Array.from({length: n * 2 + 1}).map((_, i) => `M ${-x + (x * i) / n} ${-h - th} l 0 -9`).join(' ')} stroke={c.base} strokeWidth={1.3} />
    </g>
  );
};
export const Tower: React.FC<{s?: number; paint?: '1925' | '1889'; detail?: number; rust?: number; flags?: boolean; t?: number; parts?: 'all' | 'legs' | 'mid' | 'top'}> = ({s = 1, paint = '1925', detail = 0, rust = 0, flags = false, t = 0, parts = 'all'}) => {
  const c = PAINT[paint];
  const show = (p: 'legs' | 'mid' | 'top') => parts === 'all' || parts === p;
  const shaft0 = LEG_TOP - 20;
  const panels: [number, number][] = [];
  for (let h = shaft0; h < TW.p3;) { const dh = Math.max(36, hw(h) * 1.5); panels.push([h, Math.min(TW.p3, h + dh)]); h += dh; }
  const clip = parts === 'legs' ? [0, TW.p1 + 80] : parts === 'mid' ? [TW.p1 + 80, TW.p2 + 60] : parts === 'top' ? [TW.p2 + 60, TW.H] : [0, TW.H];
  // the arch under the first deck: springs off the inner flanges, apex just under the deck
  const aS = 140, ax = innerAt(aS);
  return (
    <g transform={`scale(${s})`}>
      {/* nothing below the ground: the bottom strut's flange would otherwise lie on the pavement like a beam */}
      <defs><clipPath id={`tw-${parts}`}><rect x={-900} y={-clip[1]} width={1800} height={clip[1] - clip[0]} /></clipPath></defs>
      <g clipPath={`url(#tw-${parts})`}>
        {/* the two legs behind, seen through the gap (narrower, paler) */}
        <g transform="scale(0.64 1)"><Leg side={-1} c={c} detail={0} rust={0} back /><Leg side={1} c={c} detail={0} rust={0} back /></g>
        {/* the arch: two curves with a lattice web, springing off the inner columns up to just under the first deck */}
        {(() => { const arc = (r: number, k: number): P => { const x = -ax * r + 2 * ax * r * k; return [x, -aS - (TW.p1 - 30 - aS) * (1 - Math.pow(2 * k - 1, 2)) * r - (1 - r) * 24]; };
          const n = 22, A = Array.from({length: n + 1}).map((_, i) => arc(1, i / n)), B = Array.from({length: n + 1}).map((_, i) => arc(0.94, i / n));
          return <g>
            <path d={A.map((p, i) => `${i ? 'L' : 'M'} ${p[0]} ${p[1]}`).join(' ')} stroke={c.base} strokeWidth={6} fill="none" />
            <path d={B.map((p, i) => `${i ? 'L' : 'M'} ${p[0]} ${p[1]}`).join(' ')} stroke={c.base} strokeWidth={4} fill="none" />
            <path d={A.map((p, i) => `${i ? 'L' : 'M'} ${(i % 2 ? B : A)[i][0]} ${(i % 2 ? B : A)[i][1]}`).join(' ')} stroke={c.base} strokeWidth={1.6} fill="none" />
            <path d={A.map((p, i) => `${i ? 'L' : 'M'} ${p[0]} ${p[1] - 1.5}`).join(' ')} stroke={c.lt} strokeWidth={1.4} fill="none" />
          </g>; })()}
        <Leg side={-1} c={c} detail={detail} rust={rust} />
        <Leg side={1} c={c} detail={detail} rust={rust} />
        {/* the shaft above the second deck: one tapering lattice column */}
        <path d={`${edgePath(hw, shaft0, TW.p3, -1)} ${edgePath(hw, TW.p3, shaft0, 1).replace('M', 'L')} Z`} fill={c.base} opacity={0.1} />
        {panels.map(([a, b], i) => <path key={i} d={`M ${-hw(a)} ${-a} L ${hw(b)} ${-b} M ${hw(a)} ${-a} L ${-hw(b)} ${-b} M ${-hw(a)} ${-a} L ${hw(a)} ${-a}`} stroke={c.base} strokeWidth={Math.max(1.6, hw(a) * 0.07)} fill="none" />)}
        <path d={edgePath(hw, shaft0 - 60, TW.p3, -1)} stroke={c.lt} strokeWidth={5} fill="none" />
        <path d={edgePath(hw, shaft0 - 60, TW.p3, 1)} stroke={c.hi} strokeWidth={5} fill="none" />
        <Deck h={TW.p1} th={70} c={c} pad={26} />
        <Deck h={TW.p2} th={42} c={c} pad={18} />
        {/* the top: the third deck's cabin, the lantern, the mast */}
        <path d={rrectD(-48, -TW.p3 - 64, 96, 64, 4)} fill={c.base} />
        <path d={rrectD(-58, -TW.p3 - 70, 116, 10, 2)} fill={c.lt} />
        {[-30, -10, 10, 30].map((x) => <path key={x} d={rrectD(x - 6, -TW.p3 - 52, 12, 26, 2)} fill={C17P.glassDk} />)}
        <path d={`M -30 ${-TW.p3 - 70} Q 0 ${-TW.p3 - 150} 30 ${-TW.p3 - 70} Z`} fill={c.base} />
        <path d={rrectD(-6, -TW.p3 - 150, 12, 40, 3)} fill={c.lt} />
        <path d={`M 0 ${-TW.p3 - 150} L 0 ${-TW.H}`} stroke={c.dk} strokeWidth={5} />
        {flags ? <PlainFlag t={t} at={[0, -TW.H + 10]} /> : null}
      </g>
    </g>
  );
};
// a plain cloth pennant (1889 only: no nation's colours)
const PlainFlag: React.FC<{t: number; at: P}> = ({t, at}) => <path d={`M ${at[0]} ${at[1]} q 40 ${-10 + 6 * sin(t * 6)} 80 ${4 * sin(t * 6 + 1)} q -40 ${14 + 6 * sin(t * 6 + 2)} -80 24 Z`} fill={C17P.cream} />;
// garlands of plain pennants along a deck (1889 opening)
export const Bunting: React.FC<{x0: number; x1: number; y: number; t: number; n?: number}> = ({x0, x1, y, t, n = 14}) => (
  <g>
    <path d={`M ${x0} ${y} Q ${(x0 + x1) / 2} ${y + 40} ${x1} ${y}`} stroke={C17P.cream} strokeWidth={2} fill="none" />
    {Array.from({length: n}).map((_, i) => { const k = (i + 0.5) / n, x = x0 + (x1 - x0) * k, yy = y + 40 * 4 * k * (1 - k); return <path key={i} d={`M ${x - 9} ${yy} L ${x + 9} ${yy} L ${x + 2 * sin(t * 5 + i)} ${yy + 22} Z`} fill={['#F6F0E2', '#E8D8A8', '#C8D8E2'][i % 3]} />; })}
  </g>
);

// ---------- the SOLD sign on its rope: pivot at the origin (the rope's knot on the girder), a = swing (deg), L = rope ----------
export const SoldSign: React.FC<{a?: number; L?: number; slack?: number; w?: number; tilt?: number}> = ({a = 0, L = 300, slack = 0, w = 300, tilt = 0}) => {
  const h = w * 0.46;
  return (
    <g transform={`rotate(${a})`}>
      {/* the rope: a curve while slack, dead straight once it snaps tight */}
      <path d={`M 0 0 Q ${60 * slack} ${L * 0.5} 0 ${L}`} stroke="#C8AE7E" strokeWidth={6} fill="none" />
      <path d={`M 0 ${L} L ${-w * 0.36} ${L + 30} M 0 ${L} L ${w * 0.36} ${L + 30}`} stroke="#C8AE7E" strokeWidth={5} />
      <g transform={`translate(0 ${L + 30}) rotate(${tilt})`}>
        <path d={rrectD(-w / 2, 0, w, h, 10)} fill={C17P.red} />
        <path d={rrectD(-w / 2 + 10, 10, w - 20, h - 20, 6)} fill="none" stroke={C17P.cream} strokeWidth={5} />
        <path d={rrectD(-w / 2, h - 12, w, 12, 6)} fill={C17P.redDk} />
        {T17('SOLD', h * 0.62, {y: h * 0.74, c: C17P.cream, ls: 4})}
        {[-1, 1].map((sx) => <path key={sx} d={circleD(sx * w * 0.36, 8, 7)} fill={C17P.brass} />)}
      </g>
    </g>
  );
};
// the sign folded flat in a coat (pulled out as a flat red board)
export const SoldBoard: React.FC<{w?: number; open?: number}> = ({w = 180, open = 1}) => {
  const h = w * 0.46;
  return <g transform={`scale(${0.25 + 0.75 * open} 1)`}><path d={rrectD(-w / 2, -h / 2, w, h, 8)} fill={C17P.red} /><path d={rrectD(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 5)} fill="none" stroke={C17P.cream} strokeWidth={3} />{T17('SOLD', h * 0.6, {y: h * 0.22, c: C17P.cream, ls: 3})}</g>;
};
// a wooden ladder: foot at the origin, `len` long, leaning at `a` deg from vertical (negative = top to the left)
export const Ladder: React.FC<{len?: number; a?: number; w?: number}> = ({len = 900, a = -18, w = 110}) => (
  <g transform={`rotate(${a})`}>
    {[-w / 2, w / 2].map((x) => <path key={x} d={rrectD(x - 10, -len, 20, len, 6)} fill={C17P.wood} />)}
    {Array.from({length: Math.floor(len / 110)}).map((_, i) => <path key={i} d={rrectD(-w / 2, -80 - i * 110, w, 14, 4)} fill={C17P.woodLt} />)}
    <path d={rrectD(-w / 2 - 10, -len, 8, len, 4)} fill={C17P.woodDk} opacity={0.4} />
  </g>
);
export const ladderPt = (foot: P, a: number, along: number): P => [foot[0] + Math.sin((a * Math.PI) / 180) * along, foot[1] - Math.cos((a * Math.PI) / 180) * along];
// a giant ceremonial key (brass): origin = its middle (where the arms hug it)
export const GiantKey: React.FC<{l?: number}> = ({l = 420}) => (
  <g transform="rotate(-70)">
    <path d={rrectD(-l / 2, -11, l * 0.78, 22, 10)} fill={C17P.brass} />
    <path d={circleD(-l / 2, 0, 46)} fill={C17P.brass} /><path d={circleD(-l / 2, 0, 22)} fill="#F6F0E2" opacity={0.0} /><path d={circleD(-l / 2, 0, 20)} fill={C17P.brassDk} />
    <path d={`M ${l * 0.18} 11 l 0 40 l 34 0 l 0 -20 l 20 0 l 0 -20 Z`} fill={C17P.brass} />
    <path d={rrectD(-l / 2 + 40, -11, l * 0.7, 6, 3)} fill="#F2D27A" opacity={0.7} />
  </g>
);
// a pigeon: perched (fly = 0) or flying away (fly > 0, wings beat); faces right
export const Pigeon: React.FC<{t: number; fly?: number; s?: number; seed?: number}> = ({t, fly = 0, s = 1, seed = 0}) => {
  const f = fly > 0 ? sin(t * 26 + seed * 3) : 0;
  return (
    <g transform={`scale(${s})`}>
      <path d={ellipseD(0, -26, 34, 20)} fill="#9AA0AE" />
      <path d={circleD(26, -46, 13)} fill="#8A90A0" />
      <path d={`M 37 -46 l 10 3 l -10 3 Z`} fill="#E0B87A" />
      <path d={circleD(30, -49, 2.5)} fill="#2A2630" />
      <path d={`M -30 -26 l -26 -6 l 4 14 Z`} fill="#7A8090" />
      <path d={ellipseD(18, -36, 10, 6)} fill="#7EA294" opacity={0.7} />
      {fly > 0 ? <path d={`M -6 -32 Q -20 ${-80 * f} -60 ${-50 * f - 20} Q -24 -20 -6 -22 Z M 6 -32 Q 20 ${-70 * f} 40 ${-44 * f - 26} Q 20 -22 6 -22 Z`} fill="#B4BAC6" /> : <path d={ellipseD(-4, -26, 22, 12)} fill="#B4BAC6" />}
      {fly <= 0 ? <path d="M -4 -6 l -4 12 M 6 -6 l 4 12" stroke="#E0907A" strokeWidth={3} /> : null}
    </g>
  );
};
// a rust flake (hand-sized at s = 1): fluttering (fl = 0..1 turning edge-on)
export const Flake: React.FC<{a?: number; fl?: number; s?: number; c?: string}> = ({a = 0, fl = 0, s = 1, c = C17P.rust}) => (
  <g transform={`rotate(${a}) scale(${s * (0.3 + 0.7 * Math.abs(cos(fl * Math.PI)))} ${s})`}><path d="M -18 -8 L 4 -14 L 20 -2 L 12 12 L -10 10 Z" fill={c} /><path d="M -10 -4 L 8 -8" stroke={C17P.rustDk} strokeWidth={3} /></g>
);
// an autumn leaf (the seasons passing): pointed, with a midrib and a stem; flips as it tumbles
export const Leaf: React.FC<{a?: number; fl?: number; s?: number; c?: string}> = ({a = 0, fl = 0, s = 1, c = '#C8823A'}) => (
  <g transform={`rotate(${a}) scale(${s * (0.25 + 0.75 * Math.abs(cos(fl * Math.PI)))} ${s})`}><path d="M -20 0 Q -8 -13 10 -9 Q 18 -5 22 0 Q 18 5 10 9 Q -8 13 -20 0 Z" fill={c} /><path d="M -24 0 L 18 0" stroke="#7A4A26" strokeWidth={2.5} /></g>
);
export const Rivet: React.FC<{r?: number; c?: string}> = ({r = 12, c = C17P.iron}) => <g><path d={circleD(0, 0, r)} fill={c} /><path d={circleD(-r * 0.3, -r * 0.3, r * 0.4)} fill="#FFFFFF" opacity={0.25} /></g>;

// ---------- Paris 1925 street furniture ----------
export const GreenLamp: React.FC<{on?: number}> = ({on = 0}) => (
  <g>
    <path d={rrectD(-30, -70, 60, 70, 10)} fill={C17P.lampDk} />
    <path d="M -14 -70 L -8 -820 L 8 -820 L 14 -70 Z" fill={C17P.lamp} />
    {[-300, -560].map((y) => <path key={y} d={rrectD(-18, y, 36, 16, 6)} fill={C17P.lampDk} />)}
    <path d="M 0 -820 q 60 -10 80 40" stroke={C17P.lamp} strokeWidth={10} fill="none" />
    <g transform="translate(80 -770)"><path d="M -30 0 L 30 0 L 20 70 L -20 70 Z" fill={on > 0 ? C17P.glassWarm : C17P.glass} opacity={0.9} /><path d="M -36 0 L 36 0 L 0 -30 Z" fill={C17P.lampDk} /></g>
  </g>
);
export const Awning: React.FC<{w?: number; c?: string; c2?: string; drop?: number}> = ({w = 600, c = '#2E6E5E', c2 = '#F2EEE0', drop = 160}) => {
  const n = Math.round(w / 60);
  return (
    <g>
      <path d={`M ${-w / 2} 0 L ${w / 2} 0 L ${w / 2 + 40} ${drop} L ${-w / 2 - 40} ${drop} Z`} fill={c2} />
      {Array.from({length: n}).map((_, i) => i % 2 ? null : <path key={i} d={`M ${-w / 2 + (w * i) / n} 0 L ${-w / 2 + (w * (i + 1)) / n} 0 L ${-w / 2 - 40 + ((w + 80) * (i + 1)) / n} ${drop} L ${-w / 2 - 40 + ((w + 80) * i) / n} ${drop} Z`} fill={c} />)}
      {Array.from({length: n}).map((_, i) => <path key={i} d={`M ${-w / 2 - 40 + ((w + 80) * i) / n} ${drop} q ${(w + 80) / n / 2} 24 ${(w + 80) / n} 0`} fill={i % 2 ? c2 : c} />)}
    </g>
  );
};
// a round-cornered 1920s car, faces right; roll = wheel turn (deg)
export const Car17: React.FC<{c?: string; roll?: number; s?: number}> = ({c = '#2E4E6E', roll = 0, s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M -300 -70 L -300 -160 Q -296 -190 -260 -196 L -150 -200 L -110 -320 Q -100 -340 -70 -340 L 90 -340 Q 120 -340 130 -310 L 160 -210 L 270 -200 Q 310 -194 314 -150 L 314 -70 Z" fill={c} />
    <path d="M -96 -300 L -70 -326 L 0 -326 L 0 -214 L -134 -214 Z M 20 -326 L 90 -326 Q 110 -326 118 -306 L 146 -214 L 20 -214 Z" fill={C17P.glass} />
    <path d={rrectD(-300, -110, 614, 26, 10)} fill="#1E2A3A" />
    <path d={rrectD(300, -170, 24, 40, 8)} fill="#F6E6B8" />
    {[-190, 190].map((x) => <g key={x} transform={`translate(${x} -60)`}><path d={circleD(0, 0, 62)} fill="#1E1E26" /><path d={circleD(0, 0, 34)} fill="#C9CED6" /><path d={`M ${-30 * cos((roll * Math.PI) / 180)} ${-30 * sin((roll * Math.PI) / 180)} L ${30 * cos((roll * Math.PI) / 180)} ${30 * sin((roll * Math.PI) / 180)}`} stroke="#8E96A2" strokeWidth={6} /><path d={`M ${-80} -46 Q 0 -110 80 -46`} stroke={c} strokeWidth={22} fill="none" /></g>)}
  </g>
);
// a Paris apartment block: cream stone, tall windows with iron balconies, a grey-blue zinc mansard roof, chimney pots
export const Building17: React.FC<{w?: number; h?: number; seed?: number; lit?: number; c?: string}> = ({w = 700, h = 1500, seed = 0, lit = 0, c = C17P.stone}) => {
  const floors = Math.max(3, Math.round(h / 300)), cols = Math.max(2, Math.round(w / 170)), roofH = 260;
  return (
    <g>
      <path d={rrectD(-w / 2, -h, w, h, 0)} fill={c} />
      <path d={rrectD(-w / 2, -h, w, 26, 0)} fill={C17P.stoneLt} />
      <path d={rrectD(-w / 2, -200, w, 200, 0)} fill={C17P.stoneDk} />
      {Array.from({length: floors - 1}).map((_, f) => Array.from({length: cols}).map((_, i) => {
        const x = -w / 2 + (w * (i + 0.5)) / cols, y = -h + 70 + f * ((h - 260) / (floors - 1));
        const on = lit > 0 && hash(i + f * 7, seed) > 0.6;
        return <g key={`${f}-${i}`}><path d={rrectD(x - 34, y, 68, 130, 4)} fill={on ? C17P.glassWarm : C17P.glassDk} /><path d={`M ${x} ${y} L ${x} ${y + 130}`} stroke={c} strokeWidth={5} /><path d={rrectD(x - 44, y + 110, 88, 8, 2)} fill="#3A3E48" />{[-30, -10, 10, 30].map((dx) => <path key={dx} d={`M ${x + dx} ${y + 112} l 0 26`} stroke="#3A3E48" strokeWidth={3} />)}</g>;
      }))}
      {/* the mansard: zinc grey-blue, dormers, chimney pots */}
      <path d={`M ${-w / 2 - 10} ${-h} L ${-w / 2 + 50} ${-h - roofH} L ${w / 2 - 50} ${-h - roofH} L ${w / 2 + 10} ${-h} Z`} fill={C17P.zinc} />
      <path d={`M ${-w / 2 + 50} ${-h - roofH} L ${w / 2 - 50} ${-h - roofH}`} stroke={C17P.zincLt} strokeWidth={8} />
      {Array.from({length: cols}).map((_, i) => { const x = -w / 2 + (w * (i + 0.5)) / cols; return <g key={i}><path d={rrectD(x - 26, -h - 170, 52, 90, 4)} fill={C17P.zincDk} /><path d={`M ${x - 32} ${-h - 170} L ${x} ${-h - 200} L ${x + 32} ${-h - 170} Z`} fill={C17P.zincDk} /><path d={rrectD(x - 16, -h - 156, 32, 60, 2)} fill={lit > 0 && hash(i, seed + 9) > 0.5 ? C17P.glassWarm : C17P.glassDk} /></g>; })}
      {[-0.3, 0.25].map((u, i) => <g key={i} transform={`translate(${u * w} ${-h - roofH})`}><path d={rrectD(-30, -90, 60, 90, 2)} fill="#C8A08A" />{[-16, 0, 16].map((dx) => <path key={dx} d={rrectD(dx - 6, -110, 12, 22, 3)} fill="#B07A5E" />)}</g>)}
    </g>
  );
};
// far Paris: a band of hazy roofs with chimney pots (one flat colour, for the far plane)
export const Roofline: React.FC<{w?: number; c?: string; seed?: number}> = ({w = 12000, c = '#B8C4D0', seed = 0}) => (
  <g>
    <path d={`M ${-w / 2} 0 ${Array.from({length: 60}).map((_, i) => { const x = -w / 2 + (w * i) / 60, h = 500 + 260 * hash(i, seed), r = 120 + 60 * hash(i, seed + 1); return `L ${x} ${-h} L ${x + 40} ${-h - r} L ${x + w / 60 - 40} ${-h - r} L ${x + w / 60} ${-h}`; }).join(' ')} L ${w / 2} 0 Z`} fill={c} />
    {Array.from({length: 40}).map((_, i) => { const x = -w / 2 + (w * (i + 0.3)) / 40; return <path key={i} d={rrectD(x, -820 - 200 * hash(i, seed + 2), 26, 60, 2)} fill={c} />; })}
  </g>
);
// wet cobbles with reflections (a strip on the ground plane, drawn flat): reflect = colour streaks of what stands above
export const Puddle: React.FC<{w?: number; c?: string; t?: number}> = ({w = 300, c = '#C8D8E4', t = 0}) => <g><path d={ellipseD(0, 0, w / 2, w * 0.06)} fill="#6E7A86" opacity={0.6} /><path d={ellipseD(0, 0, w * 0.44, w * 0.045)} fill={c} opacity={0.55} /><path d={`M ${-w * 0.3} ${-2} q ${w * 0.1} ${3 * sin(t * 3)} ${w * 0.2} 0`} stroke="#FFFFFF" strokeWidth={3} opacity={0.5} fill="none" /></g>;
export const Bench17: React.FC = () => <g><path d={rrectD(-200, -110, 400, 20, 4)} fill={C17P.lamp} /><path d={rrectD(-200, -200, 400, 16, 4)} fill={C17P.lamp} /><path d="M -170 -90 L -180 0 M 170 -90 L 180 0" stroke={C17P.lampDk} strokeWidth={14} /></g>;

// ---------- paint, press, letter ----------
export const PaintPot: React.FC<{fill?: number; c?: string}> = ({fill = 1, c = '#7A5E48'}) => (
  <g><path d="M -50 -110 L 50 -110 L 44 0 L -44 0 Z" fill="#8E96A2" /><path d={ellipseD(0, -110, 50, 12)} fill={fill > 0.05 ? c : '#5E6672'} /><path d="M -50 -110 Q 0 -190 50 -110" stroke="#5E6672" strokeWidth={5} fill="none" /><path d={`M -44 -104 L -40 ${-104 + 40 * fill}`} stroke={c} strokeWidth={10} strokeLinecap="round" /></g>
);
export const Brush: React.FC<{c?: string}> = ({c = '#7A5E48'}) => <g><path d={rrectD(-6, -150, 12, 110, 5)} fill={C17P.woodLt} /><path d={rrectD(-20, -44, 40, 18, 3)} fill="#C9CED6" /><path d="M -20 -26 L 20 -26 L 16 12 L -16 12 Z" fill={c} /></g>;
// a painter's plank hanging on two ropes (origin = the plank's middle)
export const Cradle: React.FC<{L?: number}> = ({L = 900}) => <g><path d={`M -150 0 L -150 ${-L} M 150 0 L 150 ${-L}`} stroke="#C8AE7E" strokeWidth={5} /><path d={rrectD(-180, -6, 360, 22, 4)} fill={C17P.wood} /></g>;
// the coin box the paint money goes into (slot on top)
export const CoinBox: React.FC<{n?: number}> = ({n = 0}) => <g><path d={rrectD(-70, -110, 140, 110, 6)} fill={C17P.woodDk} /><path d={rrectD(-30, -114, 60, 8, 3)} fill="#1E1A1E" />{T17('PAINT', 26, {y: -50, c: C17P.cream})}{Array.from({length: Math.min(12, n)}).map((_, i) => <path key={i} d={ellipseD(-50 + (i % 6) * 20, -126 - Math.floor(i / 6) * 10, 12, 4)} fill={C17P.brass} />)}</g>;
// the government letter: letterhead, lines, a red wax seal (squash = 0..1 as the stamp comes down). origin = centre
export const GovLetter: React.FC<{w?: number; seal?: number; squash?: number}> = ({w = 220, seal = 1, squash = 1}) => {
  const h = w * 1.3;
  return (
    <g>
      <path d={rrectD(-w / 2, -h / 2, w, h, 3)} fill={C17P.paper} />
      <path d={rrectD(-w * 0.42, -h * 0.44, w * 0.84, h * 0.1, 2)} fill="#3E4E6E" opacity={0.85} />
      {T17('MINISTRY', w * 0.11, {y: -h * 0.36, c: C17P.cream})}
      {[0.12, 0.2, 0.28, 0.36, 0.44].map((u) => <path key={u} d={`M ${-w * 0.38} ${-h / 2 + h * (u + 0.12)} L ${w * (u === 0.44 ? 0.1 : 0.38)} ${-h / 2 + h * (u + 0.12)}`} stroke={C17P.paperDk} strokeWidth={w * 0.025} />)}
      {seal > 0 ? <g transform={`translate(${w * 0.2} ${h * 0.3}) scale(${1 + 0.25 * squash} ${1 - 0.25 * squash + 0.25})`}><path d={`M -${w * 0.13} 0 ${Array.from({length: 12}).map((_, i) => { const a = (i / 12) * Math.PI * 2, r = w * (0.12 + 0.02 * (i % 2)); return `L ${cos(a) * r} ${sin(a) * r}`; }).join(' ')} Z`} fill={C17P.red} /><path d={circleD(0, 0, w * 0.07)} fill={C17P.redDk} /></g> : null}
    </g>
  );
};
// the seal stamp (brass handle): origin = the bottom face
export const SealStamp: React.FC = () => <g><path d={rrectD(-22, -12, 44, 12, 3)} fill={C17P.brassDk} /><path d="M -10 -12 L -14 -80 L 14 -80 L 10 -12 Z" fill={C17P.brass} /><path d={circleD(0, -96, 20)} fill={C17P.woodDk} /></g>;
export const Envelope17: React.FC<{w?: number; open?: number}> = ({w = 120, open = 0}) => {
  const h = w * 0.6;
  return <g><path d={rrectD(-w / 2, -h / 2, w, h, 3)} fill={C17P.cream} /><path d={`M ${-w / 2} ${-h / 2} L 0 ${h * (0.08 - 0.6 * open)} L ${w / 2} ${-h / 2}`} stroke={C17P.paperDk} strokeWidth={3} fill={open > 0 ? C17P.paperDk : 'none'} /></g>;
};
// a fat envelope of cash, banknotes showing at the end. origin = centre
export const CashEnvelope: React.FC<{w?: number}> = ({w = 170}) => {
  const h = w * 0.5;
  return <g><path d={rrectD(w * 0.3, -h * 0.42, w * 0.3, h * 0.84, 3)} fill={C17P.note} /><path d={rrectD(w * 0.34, -h * 0.36, w * 0.26, h * 0.72, 3)} fill="#A8C4A2" /><path d={rrectD(-w / 2, -h / 2, w * 0.9, h, 6)} fill={C17P.cash} /><path d={`M ${-w / 2} ${-h / 2} L ${-w * 0.05} ${h * 0.1} L ${w * 0.4} ${-h / 2}`} stroke={C17P.cashDk} strokeWidth={3} fill="none" /></g>;
};

// ---------- the grand hotel ----------
// the Art Deco front: cream stone, stepped crown, gold lettering, the revolving door in the middle (rot = deg)
export const HotelFront: React.FC<{rot?: number; w?: number; lit?: number}> = ({rot = 0, w = 1500, lit = 0}) => (
  <g>
    <path d={rrectD(-w / 2, -1500, w, 1500, 0)} fill={C17P.stone} />
    {[0, 1, 2].map((i) => <path key={i} d={rrectD(-w / 2 + 60 + i * 60, -1560 - i * 50, w - 120 - i * 120, 60, 0)} fill={i % 2 ? C17P.stoneDk : C17P.stoneLt} />)}
    {[-0.36, -0.12, 0.12, 0.36].map((u) => <path key={u} d={rrectD(u * w - 24, -1440, 48, 1000, 2)} fill={C17P.stoneDk} />)}
    {[-0.24, 0, 0.24].map((u) => [0, 1, 2].map((f) => <path key={`${u}${f}`} d={rrectD(u * w - 80, -1380 + f * 300, 160, 220, 4)} fill={lit > 0 ? C17P.glassWarm : C17P.glassDk} />))}
    {/* the canopy and its gold letters */}
    <path d={`M ${-w * 0.3} -560 L ${w * 0.3} -560 L ${w * 0.34} -470 L ${-w * 0.34} -470 Z`} fill={C17P.greenDk} />
    {T17('GRAND HOTEL', 64, {y: -490, c: C17P.brass, ls: 8})}
    <path d={rrectD(-w * 0.3, -470, w * 0.6, 470, 0)} fill="#3A3238" />
    <RevolvingDoor rot={rot} />
    {[-1, 1].map((s) => <g key={s} transform={`translate(${s * w * 0.4} 0)`}><path d={rrectD(-60, -160, 120, 160, 10)} fill={C17P.stoneDk} /><path d={ellipseD(0, -170, 80, 26)} fill={C17P.green} /><path d={circleD(0, -230, 60)} fill={C17P.greenLt} /></g>)}
  </g>
);
// the revolving door seen from the street: a glass drum, four wings turning (rot deg); the wing edges slide past
export const RevolvingDoor: React.FC<{rot?: number; r?: number; h?: number}> = ({rot = 0, r = 220, h = 420}) => (
  <g>
    <path d={rrectD(-r, -h, 2 * r, h, 6)} fill="#2A2630" />
    {[0, 90, 180, 270].map((q) => { const a = ((rot + q) * Math.PI) / 180, x = sin(a) * r, front = cos(a) > 0; return <path key={q} d={`M 0 ${-h + 10} L ${x} ${-h + 10} L ${x} -10 L 0 -10 Z`} fill={front ? C17P.glass : C17P.glassDk} opacity={front ? 0.65 : 0.5} stroke={C17P.brass} strokeWidth={6} />; })}
    <path d={rrectD(-8, -h, 16, h, 4)} fill={C17P.brass} />
    <path d={rrectD(-r - 14, -h - 26, 2 * r + 28, 30, 6)} fill={C17P.brassDk} />
    <path d={`M ${-r} -6 L ${r} -6`} stroke={C17P.brass} strokeWidth={10} />
  </g>
);
// a hotel room door (corridor side); open = 0..1 (it swings in), slot = an envelope sliding under (0..1)
export const RoomDoor: React.FC<{open?: number; n?: number; w?: number; h?: number}> = ({open = 0, n = 0, w = 300, h = 720}) => (
  <g>
    <path d={rrectD(-w / 2 - 24, -h - 24, w + 48, h + 24, 4)} fill={C17P.woodDk} />
    <path d={rrectD(-w / 2, -h, w, h, 2)} fill="#1E1A1E" />
    <g transform={`translate(${-w / 2} 0) scale(${1 - 0.85 * open} 1)`}><path d={rrectD(0, -h, w, h, 2)} fill={C17P.wood} />{[0.12, 0.55].map((u) => <path key={u} d={rrectD(w * 0.14, -h + h * u, w * 0.72, h * 0.36, 4)} fill="none" stroke={C17P.woodDk} strokeWidth={6} />)}<path d={circleD(w * 0.85, -h * 0.47, 12)} fill={C17P.brass} /></g>
    {n > 0 ? <path d={rrectD(-60, -h - 80, 120, 50, 6)} fill={C17P.brass} /> : null}
    {n > 0 ? T17(String(n), 36, {y: -h - 42, c: C17P.ink}) : null}
  </g>
);
// the hotel room wall: deep green with a deco fan pattern, a picture rail, wainscot (w wide, h tall, origin bottom centre)
export const RoomWall: React.FC<{w?: number; h?: number; day?: number}> = ({w = 4000, h = 1600, day = 0}) => {
  const base = day > 0 ? '#3E7A62' : C17P.green, dk = day > 0 ? '#2E5E4C' : C17P.greenDk;
  return (
    <g>
      <path d={rrectD(-w / 2, -h, w, h, 0)} fill={base} />
      {Array.from({length: Math.round(w / 160)}).map((_, i) => Array.from({length: 5}).map((_, j) => { const x = -w / 2 + 80 + i * 160, y = -h + 160 + j * 220; return <path key={`${i}-${j}`} d={`M ${x - 50} ${y} Q ${x} ${y - 70} ${x + 50} ${y} M ${x - 30} ${y} Q ${x} ${y - 42} ${x + 30} ${y}`} stroke={dk} strokeWidth={6} fill="none" />; }))}
      <path d={rrectD(-w / 2, -440, w, 440, 0)} fill={dk} />
      <path d={rrectD(-w / 2, -450, w, 20, 0)} fill={C17P.brassDk} />
      <path d={rrectD(-w / 2, -h + 120, w, 14, 0)} fill={C17P.brassDk} />
    </g>
  );
};
// tall window with curtains: shut = 0 open .. 1 closed; blow = flutter (scene 5's open window)
export const Window17: React.FC<{shut?: number; blow?: number; day?: number; t?: number; w?: number; h?: number; view?: React.ReactNode}> = ({shut = 0, blow = 0, day = 0, t = 0, w = 520, h = 900, view}) => {
  const cw = (w / 2 + 40) * (0.2 + 0.8 * shut);
  const panel = (sd: number) => {
    const ox = sd * (w / 2 + 40), ix = ox - sd * cw;
    const edge = Array.from({length: 7}).map((_, i) => { const y = -h - 20 + ((h + 30) * (i + 1)) / 7; return `L ${ix + blow * 50 * sin(t * 5 + i * 0.9 + sd) * (i / 6)} ${y}`; }).join(' ');
    return `M ${ox} ${-h - 20} L ${ix} ${-h - 20} ${edge} L ${ox} 10 Z`;
  };
  return (
    <g>
      <path d={rrectD(-w / 2 - 20, -h - 30, w + 40, h + 40, 4)} fill={C17P.stoneDk} />
      <g>
        <clipPath id="win17"><rect x={-w / 2} y={-h} width={w} height={h} /></clipPath>
        <g clipPath="url(#win17)">
          <rect x={-w / 2} y={-h} width={w} height={h} fill={day > 0 ? '#BFD8E8' : '#2A3A4E'} />
          {view}
        </g>
      </g>
      <path d={`M 0 ${-h} L 0 0 M ${-w / 2} ${-h * 0.5} L ${w / 2} ${-h * 0.5}`} stroke={C17P.stoneLt} strokeWidth={10} />
      {/* the two curtains (heavy gold-green velvet) slide in from the sides */}
      {[-1, 1].map((sd) => <path key={sd} d={panel(sd)} fill="#7E8E4A" />)}
      {[-1, 1].map((sd) => <path key={`f${sd}`} d={Array.from({length: 4}).map((_, i) => { const x = sd * (w / 2 + 40) - sd * cw * ((i + 0.5) / 4); return `M ${x} ${-h} L ${x + blow * 30 * sin(t * 5 + i)} 0`; }).join(' ')} stroke="#6A7A3A" strokeWidth={6} />)}
      <path d={rrectD(-w / 2 - 60, -h - 40, w + 120, 18, 6)} fill={C17P.brass} />
    </g>
  );
};
// the long table with a baize top (top at y = -300), and its low lamp (glow drawn by the scene)
export const HotelTable: React.FC<{w?: number}> = ({w = 1300}) => (
  <g>
    <path d={rrectD(-w / 2 + 40, -290, 30, 290, 4)} fill={C17P.woodDk} />
    <path d={rrectD(w / 2 - 70, -290, 30, 290, 4)} fill={C17P.woodDk} />
    <path d={rrectD(-w / 2, -320, w, 40, 6)} fill={C17P.wood} />
    <path d={rrectD(-w / 2 + 10, -328, w - 20, 14, 4)} fill={C17P.baize} />
    <path d={rrectD(-w / 2, -284, w, 60, 4)} fill={C17P.woodDk} opacity={0.6} />
  </g>
);
export const TableLamp: React.FC<{on?: number}> = ({on = 1}) => (
  <g>
    <path d={ellipseD(0, -6, 60, 12)} fill={C17P.brassDk} />
    <path d="M -8 -10 L -8 -170 L 8 -170 L 8 -10 Z" fill={C17P.brass} />
    <path d="M -110 -140 L 110 -140 L 70 -240 L -70 -240 Z" fill={on > 0 ? '#E8C86E' : '#9A8A5E'} />
    <path d="M -110 -140 L 110 -140" stroke={C17P.brassDk} strokeWidth={8} />
  </g>
);
// a soft cone of lamp light (draw behind the table props): fades to nothing (DIRECTOR: glows are gradients)
export const LampGlow: React.FC<{id: string; r?: number; o?: number}> = ({id, r = 900, o = 0.5}) => (
  <g>
    <defs><radialGradient id={id}><stop offset="0" stopColor="#FFE0A0" stopOpacity={o} /><stop offset="0.5" stopColor="#FFC870" stopOpacity={o * 0.35} /><stop offset="1" stopColor="#FFC870" stopOpacity={0} /></radialGradient></defs>
    <path d={ellipseD(0, 0, r, r * 0.8)} fill={`url(#${id})`} />
  </g>
);
// the cloth over the model tower (off = 0 covering .. 1 whipped away to the right)
export const Cloth: React.FC<{off?: number; h?: number}> = ({off = 0, h = 420}) => {
  const x = off * 520, lift = sin(Math.min(1, off) * Math.PI) * 160;
  return <path d={`M ${-150 + x} 0 Q ${-120 + x * 0.9} ${-h * 0.6 - lift} ${x * 0.85} ${-h - lift} Q ${120 + x * 0.9} ${-h * 0.6 - lift} ${150 + x * 1.1} 0 Z`} fill="#E8E0CC" opacity={off > 0.95 ? 0 : 1} />;
};
// the weighing scale: a platform on a column with a round dial; v = 0..1 the pointer (1 = 7,000 tons)
export const Scale17: React.FC<{v?: number}> = ({v = 0}) => {
  const a = -120 + 240 * v;
  return (
    <g>
      <path d={rrectD(-140, -30, 280, 30, 6)} fill={C17P.steelDk} />
      <path d={rrectD(-24, -260, 48, 230, 4)} fill={C17P.steel} />
      <path d={rrectD(-170, -290, 340, 30, 6)} fill={C17P.steel} />
      <g transform="translate(0 -150)">
        <path d={circleD(0, 0, 70)} fill={C17P.cream} stroke={C17P.brass} strokeWidth={10} />
        {Array.from({length: 9}).map((_, i) => { const q = ((-120 + 30 * i) * Math.PI) / 180; return <path key={i} d={`M ${sin(q) * 52} ${-cos(q) * 52} L ${sin(q) * 62} ${-cos(q) * 62}`} stroke={C17P.ink} strokeWidth={4} />; })}
        <path d={`M 0 0 L ${sin((a * Math.PI) / 180) * 56} ${-cos((a * Math.PI) / 180) * 56}`} stroke={C17P.ink} strokeWidth={6} strokeLinecap="round" />
        <path d={circleD(0, 0, 8)} fill={C17P.brass} />
      </g>
    </g>
  );
};

// ---------- travel ----------
export const Suitcase: React.FC<{w?: number}> = ({w = 200}) => (
  <g><path d={`M ${-w * 0.16} ${-8} Q 0 -40 ${w * 0.16} -8`} stroke={C17P.woodDk} strokeWidth={10} fill="none" /><path d={rrectD(-w / 2, 0, w, w * 0.62, 12)} fill="#8E6A4A" /><path d={rrectD(-w / 2, w * 0.24, w, 12, 2)} fill="#6E5038" />{[-0.36, 0.36].map((u) => <path key={u} d={rrectD(u * w - 10, -2, 20, w * 0.66, 4)} fill="#5E4430" />)}</g>
);
// the carriage side: green, cream band, windows (a lit window), wheels turning
export const Carriage: React.FC<{w?: number; roll?: number}> = ({w = 2400, roll = 0}) => (
  <g>
    <path d={rrectD(-w / 2, -820, w, 700, 20)} fill="#2E5240" />
    <path d={rrectD(-w / 2, -560, w, 60, 0)} fill={C17P.cream} />
    {Array.from({length: Math.floor(w / 320)}).map((_, i) => <path key={i} d={rrectD(-w / 2 + 80 + i * 320, -760, 200, 170, 14)} fill={C17P.glass} />)}
    <path d={rrectD(-w / 2, -130, w, 40, 6)} fill="#1E2A26" />
    {Array.from({length: 6}).map((_, i) => <g key={i} transform={`translate(${-w / 2 + 200 + i * ((w - 400) / 5)} -60)`}><path d={circleD(0, 0, 70)} fill="#24262E" /><path d={`M ${-60 * cos(roll)} ${-60 * sin(roll)} L ${60 * cos(roll)} ${60 * sin(roll)}`} stroke="#8E96A2" strokeWidth={10} /></g>)}
  </g>
);
// the train window from inside: frame + bars of moving light across the sill
export const TrainWindow: React.FC<{t?: number; w?: number; h?: number; view?: React.ReactNode}> = ({t = 0, w = 900, h = 700, view}) => (
  <g>
    <clipPath id="tw17"><rect x={-w / 2} y={-h} width={w} height={h} /></clipPath>
    <g clipPath="url(#tw17)"><rect x={-w / 2} y={-h} width={w} height={h} fill="#CFE0EA" />{view}{Array.from({length: 4}).map((_, i) => <path key={i} d={rrectD(((i * 340 - t * 900) % 1400) + 600 - w, -h, 70, h, 0)} fill="#1E2A26" opacity={0.6} />)}</g>
    <path d={rrectD(-w / 2 - 40, -h - 40, w + 80, 40, 6)} fill="#5E3C26" />
    <path d={rrectD(-w / 2 - 40, 0, w + 80, 60, 6)} fill="#5E3C26" />
    {[-w / 2 - 40, w / 2].map((x) => <path key={x} d={rrectD(x, -h - 40, 40, h + 100, 4)} fill="#5E3C26" />)}
  </g>
);
export const Mountains: React.FC<{snow?: number; c?: string}> = ({snow = 0, c = '#8EA6C2'}) => (
  <g>
    {[[-2600, 1600, 2200], [-600, 2200, 2600], [1400, 1800, 2300], [3200, 1500, 2000]].map(([x, h, w], i) => <g key={i}><path d={`M ${x - w / 2} 0 L ${x} ${-h} L ${x + w / 2} 0 Z`} fill={c} /><path d={`M ${x - w * 0.14} ${-h * 0.72} L ${x} ${-h} L ${x + w * 0.14} ${-h * 0.72} L ${x + w * 0.06} ${-h * 0.76} L ${x} ${-h * 0.7} L ${x - w * 0.06} ${-h * 0.76} Z`} fill="#F6F8FA" opacity={0.8 + 0.2 * snow} /></g>)}
  </g>
);
export const Cup: React.FC<{steam?: number; t?: number}> = ({steam = 0, t = 0}) => (
  <g><path d={ellipseD(0, 0, 44, 10)} fill="#E8E2D4" /><path d="M -26 -2 L -22 -50 L 22 -50 L 26 -2 Z" fill="#F6F2EA" /><path d="M 24 -40 q 20 4 4 24" stroke="#E8E2D4" strokeWidth={6} fill="none" /><path d={ellipseD(0, -50, 22, 5)} fill="#5E3C26" />{steam > 0 ? [0, 1].map((i) => <path key={i} d={`M ${-8 + i * 14} -60 q ${8 * sin(t * 3 + i)} -20 0 -40 q ${-8 * sin(t * 3 + i)} -20 0 -40`} stroke="#FFFFFF" strokeWidth={5} opacity={0.4 * steam} fill="none" strokeLinecap="round" />) : null}</g>
);
// the daily paper (origin centre): masthead + columns; no readable headline with a name (he looks for his own name)
export const Paper17: React.FC<{w?: number; open?: number; back?: boolean}> = ({w = 260, open = 1, back = false}) => {
  const h = w * 0.7;
  return (
    <g transform={`scale(${0.3 + 0.7 * open} 1)`}>
      <path d={rrectD(-w / 2, -h / 2, w, h, 3)} fill={C17P.paper} />
      <path d={`M 0 ${-h / 2} L 0 ${h / 2}`} stroke={C17P.paperDk} strokeWidth={3} />
      {!back ? T17('LE JOURNAL', w * 0.07, {x: -w * 0.25, y: -h * 0.36}) : null}
      {[-1, 1].map((s) => Array.from({length: 6}).map((_, i) => <path key={`${s}${i}`} d={`M ${s > 0 ? w * 0.06 : -w * 0.44} ${-h * 0.22 + i * h * 0.11} l ${w * 0.38} 0`} stroke={C17P.paperDk} strokeWidth={w * 0.02} />))}
    </g>
  );
};

// ---------- the ministry ----------
export const Counter17: React.FC<{w?: number}> = ({w = 900}) => (
  <g>
    <path d={rrectD(-w / 2, -380, w, 380, 4)} fill={C17P.wood} />
    <path d={rrectD(-w / 2 - 20, -400, w + 40, 30, 6)} fill={C17P.woodLt} />
    {[-0.3, 0, 0.3].map((u) => <path key={u} d={rrectD(u * w - 110, -330, 220, 260, 6)} fill="none" stroke={C17P.woodDk} strokeWidth={8} />)}
  </g>
);
export const Telephone: React.FC<{lift?: number}> = ({lift = 0}) => (
  <g>
    <path d={rrectD(-40, -30, 80, 30, 6)} fill="#24262E" />
    <path d="M -10 -30 L -8 -200 L 8 -200 L 10 -30 Z" fill="#24262E" />
    <path d={rrectD(-24, -230, 48, 40, 10)} fill="#24262E" />
    {lift < 0.5 ? <g transform="translate(26 -150)"><path d={rrectD(-6, -50, 12, 100, 6)} fill="#24262E" /><path d={ellipseD(0, -50, 16, 10)} fill="#24262E" /></g> : null}
  </g>
);
export const Earpiece: React.FC = () => <g><path d={rrectD(-6, -50, 12, 100, 6)} fill="#24262E" /><path d={ellipseD(0, -50, 16, 10)} fill="#24262E" /></g>;
export const CounterBell: React.FC = () => <g><path d={ellipseD(0, -4, 36, 8)} fill={C17P.woodDk} /><path d="M -28 -6 Q -28 -46 0 -48 Q 28 -46 28 -6 Z" fill={C17P.brass} /><path d={rrectD(-4, -60, 8, 14, 3)} fill={C17P.brassDk} /></g>;
// Gus's note (origin centre): one line, printed letters, upright
// written: 0 = a blank slip, 1 = the question written (default); the words come in as he writes
export const QNote: React.FC<{w?: number; written?: number}> = ({w = 300, written = 1}) => {
  const h = w * 0.5;
  return <g><path d={rrectD(-w / 2, -h / 2, w, h, 4)} fill={C17P.paper} /><path d={rrectD(-w / 2, -h / 2, w, h, 4)} fill="none" stroke={C17P.paperDk} strokeWidth={3} /><g opacity={written}>{T17('IS OUR TOWER', w * 0.1, {y: -h * 0.06, c: C17P.ink, w: 800})}{T17('FOR SALE?', w * 0.1, {y: h * 0.22, c: C17P.ink, w: 800})}</g></g>;
};
// knotted bed sheets hanging from a window (top at origin, down to L); sway = deg
export const Sheets: React.FC<{L?: number; sway?: number}> = ({L = 900, sway = 0}) => (
  <g transform={`rotate(${sway})`}>
    {Array.from({length: Math.floor(L / 150)}).map((_, i) => <g key={i}><path d={`M -24 ${i * 150} L 24 ${i * 150} L 30 ${i * 150 + 130} L -30 ${i * 150 + 130} Z`} fill={i % 2 ? '#F6F2EA' : '#E8E0D0'} /><path d={ellipseD(0, i * 150 + 140, 30, 16)} fill="#D8D0C0" /></g>)}
  </g>
);
export const Chair17: React.FC<{rock?: number}> = ({rock = 0}) => (
  <g transform={`rotate(${rock} 0 0)`}><path d={rrectD(-80, -230, 160, 24, 4)} fill={C17P.wood} /><path d="M -70 -210 L -76 0 M 70 -210 L 76 0" stroke={C17P.woodDk} strokeWidth={14} /><path d={rrectD(-70, -520, 20, 300, 4)} fill={C17P.wood} /><path d={rrectD(-70, -520, 140, 30, 6)} fill={C17P.woodDk} /><path d={rrectD(50, -520, 20, 300, 4)} fill={C17P.wood} /></g>
);

// ---------- the real one ----------
export const Ferry: React.FC<{rock?: number}> = ({rock = 0}) => (
  <g transform={`rotate(${rock})`}>
    <path d="M -1400 -80 L 1400 -80 L 1300 120 L -1300 120 Z" fill="#E8E4DA" />
    <path d={rrectD(-1400, -110, 2800, 34, 6)} fill="#8E96A2" />
    {Array.from({length: 12}).map((_, i) => <path key={i} d={`M ${-1300 + i * 230} -110 L ${-1300 + i * 230} -360`} stroke="#8E96A2" strokeWidth={10} />)}
    <path d={`M -1360 -360 L 1360 -360`} stroke="#8E96A2" strokeWidth={10} />
  </g>
);
export const Island: React.FC = () => (
  <g>
    <path d="M -1600 0 Q -1200 -260 -600 -320 L -200 -360 Q 400 -380 900 -280 Q 1400 -180 1700 0 Z" fill="#6E7E8E" />
    <path d={rrectD(-500, -620, 900, 300, 6)} fill="#8E9AA6" />
    {Array.from({length: 9}).map((_, i) => <path key={i} d={rrectD(-460 + i * 96, -580, 40, 60, 3)} fill="#5E6A76" />)}
    <path d={rrectD(500, -760, 80, 420, 4)} fill="#8E9AA6" />
    <path d={rrectD(480, -800, 120, 50, 6)} fill="#A8B2BC" />
  </g>
);
// the archive: a long drawer pulled out (out = px), label PARIS 1925, empty inside
export const Drawer: React.FC<{out?: number}> = ({out = 0}) => (
  <g>
    <path d={rrectD(-260, -300, 520, 300, 4)} fill={C17P.woodDk} />
    <path d={rrectD(-240, -280, 480, 260, 4)} fill="#2A2026" />
    {/* the drawer comes straight at us: its sides grow long as it slides out */}
    <path d={`M -230 -270 L ${-230 - out * 0.18} ${-270 + out * 0.5} L ${230 + out * 0.18} ${-270 + out * 0.5} L 230 -270 Z`} fill="#3A2E2A" />
    <path d={`M -230 -270 L ${-230 - out * 0.18} ${-270 + out * 0.5} L ${-230 - out * 0.18} ${-60 + out * 0.6} L -230 -40 Z`} fill={C17P.wood} />
    <path d={`M 230 -270 L ${230 + out * 0.18} ${-270 + out * 0.5} L ${230 + out * 0.18} ${-60 + out * 0.6} L 230 -40 Z`} fill={C17P.wood} />
    <g transform={`translate(0 ${out * 0.55})`}>
      <path d={rrectD(-230 - out * 0.18, -60, 460 + out * 0.36, 220, 6)} fill={C17P.woodLt} />
      <path d={rrectD(-120, 0, 240, 80, 6)} fill={C17P.paper} />
      {T17('PARIS 1925', 38, {y: 54, c: C17P.ink})}
      <path d={rrectD(-50, 110, 100, 22, 8)} fill={C17P.brass} />
    </g>
  </g>
);
// the red hardback: front cover (spine on the left). open = 0..1 the cover swings open (to the left)
export const Book61: React.FC<{w?: number; open?: number; spine?: boolean}> = ({w = 260, open = 0, spine = true}) => {
  const h = w * 1.36, k = cos(open * Math.PI);
  return (
    <g>
      {open > 0 ? <path d={rrectD(-w / 2, -h / 2, w, h, 4)} fill={C17P.paper} /> : null}
      {open > 0 ? <path d={rrectD(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 3)} fill={C17P.paperDk} opacity={0.4} /> : null}
      <g transform={`translate(${-w / 2} 0) scale(${k} 1)`}>
        <path d={rrectD(0, -h / 2, w, h, 6)} fill={k > 0 ? C17P.red : C17P.redDk} />
        {k > 0 ? <path d={rrectD(14, -h / 2 + 14, w - 28, h - 28, 4)} fill="none" stroke={C17P.redLt} strokeWidth={3} /> : null}
      </g>
      {spine && open < 0.5 ? <><path d={rrectD(-w / 2 - 22, -h / 2, 26, h, 4)} fill={C17P.redDk} /><text x={-w / 2 - 9} y={0} transform={`rotate(-90 ${-w / 2 - 9} 0)`} textAnchor="middle" dominantBaseline="middle" fontFamily={FONT} fontWeight={900} fontSize={20} fill={C17P.cream}>1961</text></> : null}
    </g>
  );
};
// the book standing on its spine (as it lands): spine to camera, "1961" upright and readable
export const BookSpine: React.FC<{h?: number}> = ({h = 360}) => (
  <g><path d={rrectD(-34, -h, 68, h, 8)} fill={C17P.red} /><path d={rrectD(-34, -h + 30, 68, 10, 2)} fill={C17P.redDk} /><path d={rrectD(-34, -40, 68, 10, 2)} fill={C17P.redDk} /><text x={0} y={-h / 2} transform={`rotate(-90 0 ${-h / 2})`} textAnchor="middle" dominantBaseline="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={C17P.cream}>1961</text></g>
);
// a book stall (under the tower in the echo): a green box with books on the counter
// low (opt-in, Part 4's echo): a waist-high counter and the awning up on two posts, so the seller's face is never covered
export const BookStall: React.FC<{low?: boolean}> = ({low = false}) => {
  const k = low ? 0.78 : 1, aw = low ? -230 : 0;
  return (
    <g>
      {low ? <><path d={rrectD(-276, -850, 14, 850, 5)} fill={C17P.lampDk} /><path d={rrectD(262, -850, 14, 850, 5)} fill={C17P.lampDk} /></> : null}
      <g transform={`scale(1 ${k})`}>
        <path d={rrectD(-260, -300, 520, 300, 6)} fill={C17P.lamp} />
        <path d={rrectD(-280, -320, 560, 30, 6)} fill={C17P.lampDk} />
      </g>
      {Array.from({length: 7}).map((_, i) => <path key={i} d={rrectD(-240 + i * 70, -320 * k - 52, 50, 52, 3)} fill={C17P.red} />)}
      <g transform={`translate(0 ${aw})`}>
        <path d={`M -280 -620 L 280 -620 L 300 -540 L -300 -540 Z`} fill="#E8DCC4" />
        {T17('BOOKS', 54, {y: -562, c: C17P.lampDk})}
      </g>
    </g>
  );
};
export const _p17 = {hash};
// the small model tower on its plinth (origin = plinth bottom): parts can be drawn alone ('legs' / 'mid' / 'top')
export const ModelTower: React.FC<{s?: number; parts?: 'all' | 'legs' | 'mid' | 'top'; plinth?: boolean}> = ({s = 0.12, parts = 'all', plinth = true}) => (
  <g>
    {plinth ? <path d={rrectD(-100, -24, 200, 24, 4)} fill={C17P.woodDk} /> : null}
    <g transform={`translate(0 ${plinth ? -24 : 0})`}><Tower s={s} parts={parts} rust={0} /></g>
  </g>
);
export const ModelTowerProbe: React.FC = () => <ModelTower />;
