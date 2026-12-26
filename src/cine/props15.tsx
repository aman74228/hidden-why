// Short #15 "price war": props and set pieces. Origin of every prop = its ground centre (y = 0 on the ground, up is
// negative) unless noted. Colour code: ORANGE label with a white sun = Vik; BLACK label with a grey top hat = the giants.
// Prices are always real signs (chalk slates, flip boards): one big number and ¢. No brands, no flags, no lettering else.
import React from 'react';
import {P, circleD, ellipseD, rrectD} from '../flatgeo/style';
import {FONT} from '../theme';
import {hash} from './physics';

const sin = Math.sin, cos = Math.cos;
export const C15 = {
  orange: '#F2A33A', orangeDk: '#C9782A', black: '#24222C', blackLt: '#3A3846', hatGrey: '#9A9CA8', white: '#FFF8EC',
  glass: '#BFD3DA', glassDk: '#8FAAB6', glassLt: '#EAF4F6', salt: '#F7F5F0', saltSh: '#D9D6DE', cork: '#B98A58', lid: '#6E7480',
  cream: '#EFE3C6', creamDk: '#D8C9A4', brick: '#A8432F', brickDk: '#7E2F22', trim: '#3E5266', wood: '#9A6A3E', woodDk: '#5E3E26', woodLt: '#C08E5A',
  copper: '#C8773E', copperDk: '#8E4E24', nickel: '#C9CED6', nickelDk: '#8E96A2', gold: '#E8B33A', chalk: '#F4F1E8', slate: '#2E3436', slateFr: '#8A6440',
  stone: '#C9C2B4', stoneDk: '#A39C8E', roofGreen: '#4E8A86', roofGreenDk: '#3A6A6A', navy: '#26335A', navyDk: '#1B2544',
};

// ---------- the pound jar (glass, white crystals). origin = base centre; 60 wide, 84 tall ----------
export type Label = 'orange' | 'black' | 'bare';
export const JAR = {w: 60, h: 84};
export const SunMark: React.FC<{r: number; c?: string}> = ({r, c = C15.white}) => (
  <g>{Array.from({length: 8}).map((_, i) => <path key={i} d={`M ${cos(i * 0.785) * r * 1.25} ${sin(i * 0.785) * r * 1.25} L ${cos(i * 0.785) * r * 1.75} ${sin(i * 0.785) * r * 1.75}`} stroke={c} strokeWidth={r * 0.32} strokeLinecap="round" />)}<path d={circleD(0, 0, r)} fill={c} /></g>
);
export const HatMark: React.FC<{s: number; c?: string}> = ({s, c = C15.hatGrey}) => (
  <g><path d={rrectD(-s * 0.55, -s * 1.5, s * 1.1, s * 1.4, s * 0.12)} fill={c} /><path d={rrectD(-s * 1.0, -s * 0.18, s * 2.0, s * 0.3, s * 0.15)} fill={c} /></g>
);
export const Jar: React.FC<{label?: Label; fill?: number; peel?: number; lid?: boolean; s?: number}> = ({label = 'bare', fill = 0.86, peel = 0, lid = true, s = 1}) => {
  const w = JAR.w, h = JAR.h, top = -h + 12, fy = -8 - (h - 26) * fill;
  return (
    <g transform={`scale(${s})`}>
      {/* glass: body + shoulder, then the crystals inside as an opaque heap with a few grains on top */}
      <path d={`M ${-w / 2} -6 Q ${-w / 2} 0 ${-w / 2 + 6} 0 L ${w / 2 - 6} 0 Q ${w / 2} 0 ${w / 2} -6 L ${w / 2} ${top + 8} Q ${w / 2} ${top} ${w / 2 - 10} ${top} L ${-w / 2 + 10} ${top} Q ${-w / 2} ${top} ${-w / 2} ${top + 8} Z`} fill={C15.glass} />
      {fill > 0 ? <path d={`M ${-w / 2 + 5} -6 L ${w / 2 - 5} -6 L ${w / 2 - 5} ${fy + 4} Q ${w * 0.2} ${fy - 5} 0 ${fy - 2} Q ${-w * 0.25} ${fy - 6} ${-w / 2 + 5} ${fy + 3} Z`} fill={C15.salt} /> : null}
      {fill > 0 ? [[-14, 2], [-4, -3], [8, 1], [16, -2]].map(([x, y], i) => <path key={i} d={rrectD(x - 2.5, fy + y - 2, 5, 5, 1)} fill={C15.saltSh} />) : null}
      <path d={rrectD(-w / 2 + 6, top + 6, 7, h - 22, 3.5)} fill={C15.glassLt} opacity={0.85} />
      <path d={rrectD(w / 2 - 11, top + 10, 4, h - 34, 2)} fill={C15.glassDk} opacity={0.6} />
      {/* neck + lid */}
      <path d={rrectD(-w * 0.36, top - 8, w * 0.72, 12, 4)} fill={C15.glassDk} />
      {lid ? <path d={rrectD(-w * 0.4, top - 18, w * 0.8, 13, 5)} fill={C15.lid} /> : null}
      {lid ? <path d={rrectD(-w * 0.34, top - 16, w * 0.3, 4, 2)} fill="#9AA0AA" /> : null}
      {/* label: a band round the middle */}
      {label === 'bare' ? null : (
        <g>
          <path d={rrectD(-w / 2, -h * 0.62, w, h * 0.36, 3)} fill={label === 'orange' ? C15.orange : C15.black} />
          {label === 'orange' ? <g transform={`translate(0 ${-h * 0.44})`}><SunMark r={6.5} /></g> : <g transform={`translate(0 ${-h * 0.44 + 9})`}><HatMark s={8} /></g>}
          {peel > 0 ? <path d={`M ${w / 2} ${-h * 0.62} L ${w / 2 - 22 * peel} ${-h * 0.62} L ${w / 2} ${-h * 0.62 + 22 * peel} Z`} fill={C15.black} /> : null}
          {peel > 0 ? <path d={`M ${w / 2} ${-h * 0.62} L ${w / 2 - 22 * peel} ${-h * 0.62} L ${w / 2 + 6 * peel} ${-h * 0.62 - 16 * peel} Z`} fill={C15.orangeDk} /> : null}
        </g>
      )}
    </g>
  );
};
// a stack of jars, each one leaning a little more than the one below (the tower in Vik's arm). lean[i] = deg of jar i
// relative to the jar under it; slide = how far the top jar has slid off its seat (px, + = toward +x)
export const JarTower: React.FC<{n: number; lean: number[]; label?: Label; slide?: number}> = ({n, lean, label = 'black', slide = 0}) => {
  const out: React.ReactNode[] = [];
  let g: React.ReactNode = null;
  for (let i = n - 1; i >= 0; i--) {
    g = (
      <g key={i} transform={`rotate(${lean[i] ?? 0} 0 0)`}>
        <g transform={i === n - 1 ? `translate(${slide} 0)` : undefined}><Jar label={label} /></g>
        {g ? <g transform={`translate(0 ${-JAR.h - 8})`}>{g}</g> : null}
      </g>
    );
  }
  out.push(g);
  return <>{out}</>;
};
// world position of jar i's base in a tower (for hands and the camera): [x, y] relative to the tower origin
export const towerPoint = (i: number, lean: number[], slide = 0, n = 99): P => {
  let x = 0, y = 0, a = 0;
  for (let j = 0; j < i; j++) { a += (lean[j] ?? 0) * Math.PI / 180; x += sin(a) * (JAR.h + 8); y -= cos(a) * (JAR.h + 8); }
  a += (lean[i] ?? 0) * Math.PI / 180;
  if (i === n - 1) { x += cos(a) * slide; y += sin(a) * slide; }
  return [x, y];
};

// ---------- coins ----------
export type CoinK = 'copper' | 'nickel' | 'gold';
export const Coin: React.FC<{r?: number; k?: CoinK; a?: number}> = ({r = 9, k = 'copper', a = 0}) => {
  const c = k === 'copper' ? C15.copper : k === 'nickel' ? C15.nickel : C15.gold, dk = k === 'copper' ? C15.copperDk : k === 'nickel' ? C15.nickelDk : '#A87A1E';
  const sx = Math.max(0.12, Math.abs(cos((a * Math.PI) / 180))); // spinning: the coin's face narrows edge-on
  return <g transform={`scale(${sx} 1)`}><path d={circleD(0, 0, r)} fill={dk} /><path d={circleD(-r * 0.08, -r * 0.08, r * 0.82)} fill={c} /><path d={circleD(-r * 0.25, -r * 0.3, r * 0.22)} fill="#FFFFFF" opacity={0.45} /></g>;
};
// a coin lying flat, seen from a low camera: a thin ellipse with an edge
export const FlatCoin: React.FC<{r?: number; k?: CoinK}> = ({r = 9, k = 'copper'}) => {
  const c = k === 'copper' ? C15.copper : k === 'nickel' ? C15.nickel : C15.gold, dk = k === 'copper' ? C15.copperDk : k === 'nickel' ? C15.nickelDk : '#A87A1E';
  return <g><path d={ellipseD(0, -1.5, r, r * 0.32)} fill={dk} /><path d={ellipseD(0, -3, r, r * 0.3)} fill={c} /></g>;
};
// a pile of flat coins: n coins stacked (the base wobbles a little so it reads as a pile, not a tube)
export const CoinPile: React.FC<{n: number; r?: number; k?: CoinK; lost?: number}> = ({n, r = 11, k = 'copper', lost = 0}) => (
  <g>{Array.from({length: Math.max(0, n - lost)}).map((_, i) => <g key={i} transform={`translate(${(hash(i, 4) - 0.5) * 5} ${-i * 4.2})`}><FlatCoin r={r} k={i % 4 === 3 ? 'nickel' : k} /></g>)}</g>
);
export const Purse: React.FC<{open?: number}> = ({open = 0}) => (
  <g>
    <path d="M -24 0 Q -34 -40 0 -46 Q 34 -40 24 0 Q 0 8 -24 0 Z" fill="#7E4A2E" />
    <path d="M -22 -2 Q 0 6 22 -2" stroke="#5E3420" strokeWidth={4} fill="none" />
    <path d={`M -16 -44 Q 0 ${-50 - 10 * open} 16 -44`} stroke="#E8A33A" strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d="M -10 -30 Q 0 -24 10 -30" stroke="#9A6040" strokeWidth={3} fill="none" opacity={0.7} />
  </g>
);

// ---------- crates, carts ----------
export const Crate: React.FC<{label?: Label; n?: number; w?: number; lid?: boolean}> = ({label = 'black', n = 6, w = 210, lid = false}) => (
  <g>
    {/* the jars' tops show over the rim */}
    {!lid ? Array.from({length: Math.min(3, n)}).map((_, i) => <g key={i} transform={`translate(${-w / 2 + 38 + i * ((w - 76) / 2)} -60)`}><Jar label={label} s={0.82} /></g>) : null}
    <path d={rrectD(-w / 2, -96, w, 96, 6)} fill={C15.wood} />
    {[-70, -38].map((y) => <path key={y} d={rrectD(-w / 2, y, w, 6, 2)} fill={C15.woodDk} opacity={0.55} />)}
    <path d={rrectD(-w / 2, -96, 14, 96, 4)} fill={C15.woodDk} opacity={0.7} /><path d={rrectD(w / 2 - 14, -96, 14, 96, 4)} fill={C15.woodDk} opacity={0.7} />
    {/* a lidded (shipping) crate carries a big painted label panel, so black and orange read even small */}
    {lid && label !== 'bare' ? <path d={rrectD(-w / 2 + 22, -84, w - 44, 62, 6)} fill={label === 'orange' ? C15.orange : C15.black} /> : null}
    <g transform="translate(0 -52)">{label === 'orange' ? <SunMark r={lid ? 14 : 9} c={lid ? '#FFF4E0' : C15.orange} /> : label === 'black' ? <g transform="translate(0 12)"><HatMark s={lid ? 15 : 11} c={lid ? '#EDEDF2' : C15.black} /></g> : null}</g>
    {lid ? <path d={rrectD(-w / 2 - 4, -104, w + 8, 12, 4)} fill={C15.woodLt} /> : null}
  </g>
);
export const Wheel: React.FC<{r: number; a?: number}> = ({r, a = 0}) => (
  <g transform={`rotate(${a})`}>
    <circle r={r} fill="none" stroke={C15.woodDk} strokeWidth={r * 0.17} />
    {[0, 45, 90, 135].map((q) => <path key={q} d={`M ${-r * 0.9} 0 L ${r * 0.9} 0`} stroke={C15.woodDk} strokeWidth={r * 0.09} transform={`rotate(${q})`} />)}
    <circle r={r * 0.18} fill="#5D6470" />
  </g>
);
// the giants' black cart (a stall on wheels): black awning with the grey hat, boards, crates of black jars, price board.
// origin = ground centre; top boards at y -200. roll = wheel turn (deg); sag = how far the bed dips under weight
export const BlackCart: React.FC<{roll?: number; sag?: number; crates?: number; price?: React.ReactNode; awning?: boolean; awnUp?: number}> = ({roll = 0, sag = 0, crates = 2, price, awning = true, awnUp = 0}) => (
  <g>
    {[-170, 170].map((x) => <g key={x} transform={`translate(${x} -84)`}><Wheel r={84} a={roll} /></g>)}
    <g transform={`translate(0 ${sag})`}>
      <path d={rrectD(-260, -210, 520, 70, 8)} fill={C15.black} />
      <path d={rrectD(-260, -210, 520, 16, 6)} fill={C15.blackLt} />
      {[-180, -60, 60, 180].map((x) => <path key={x} d={`M ${x} -194 L ${x} -142`} stroke="#14131A" strokeWidth={4} opacity={0.6} />)}
      <g transform="translate(0 -176)"><HatMark s={16} /></g>
      {awning ? (
        <g transform={`translate(0 ${-awnUp})`}>
          {[-240, 240].map((x) => <path key={x} d={rrectD(x - 7, -520, 14, 312 + awnUp, 5)} fill="#1A1920" />)}
          <path d="M -290 -520 L 290 -520 L 270 -450 L -270 -450 Z" fill={C15.black} />
          {[-1, 0, 1].map((i) => <path key={i} d={`M ${-270 + (i + 1) * 180} -450 q 45 34 90 0 q 45 34 90 0`} fill={C15.blackLt} />)}
        </g>
      ) : null}
      {Array.from({length: crates}).map((_, i) => <g key={i} transform={`translate(${-120 + i * 240} -210)`}><Crate label="black" w={200} /></g>)}
      {price ? <g transform="translate(180 -470)">{price}</g> : null}
    </g>
    <path d="M 260 -170 L 400 -130" stroke="#1A1920" strokeWidth={12} strokeLinecap="round" />
  </g>
);
// Vik's handcart: two wheels, two handles; load = crates on it
export const HandCart: React.FC<{roll?: number; load?: React.ReactNode; tilt?: number}> = ({roll = 0, load, tilt = 0}) => (
  <g>
    <g transform="translate(0 -70)"><Wheel r={70} a={roll} /></g>
    <g transform={`rotate(${tilt} 0 -70)`}>
      <path d={rrectD(-200, -130, 330, 28, 6)} fill={C15.wood} />
      <path d={rrectD(-200, -130, 330, 9, 4)} fill={C15.woodLt} />
      <path d="M 130 -116 L 300 -96" stroke={C15.woodDk} strokeWidth={10} strokeLinecap="round" />
      <path d="M -196 -116 L -196 -40" stroke={C15.woodDk} strokeWidth={10} strokeLinecap="round" />
      {load ? <g transform="translate(-35 -130)">{load}</g> : null}
    </g>
  </g>
);

// ---------- price signs ----------
// a flip-number board: two cards, the top half of the old number falls over the new one. k = flip progress 0..1
export const FlipBoard: React.FC<{from: string; to: string; k: number; w?: number; dark?: boolean}> = ({from, to, k, w = 220, dark = false}) => {
  const h = w * 0.72, bg = dark ? '#1E1D24' : '#2E3A4A', ink = '#FFF8EC';
  const num = (s: string) => <text x={-w * 0.06} y={h * 0.2} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={h * 0.66} fill={ink}>{s}</text>;
  const cent = <text x={w * 0.34} y={-h * 0.02} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={h * 0.36} fill={C15.orange}>¢</text>;
  const kk = Math.min(1, Math.max(0, k)), half = kk < 0.5 ? cos(kk * Math.PI) : -cos(kk * Math.PI);
  return (
    <g>
      <path d={rrectD(-w / 2 - 10, -h / 2 - 10, w + 20, h + 20, 10)} fill={C15.woodDk} />
      <path d={rrectD(-w / 2, -h / 2, w, h, 6)} fill={bg} />
      <defs>
        <clipPath id={`fbT${from}${to}`}><rect x={-w / 2} y={-h / 2} width={w} height={h / 2} /></clipPath>
        <clipPath id={`fbB${from}${to}`}><rect x={-w / 2} y={0} width={w} height={h / 2} /></clipPath>
      </defs>
      {/* static halves: top shows the new number, bottom the old one until the flap lands */}
      <g clipPath={`url(#fbT${from}${to})`}>{num(kk > 0 ? to : from)}</g>
      <g clipPath={`url(#fbB${from}${to})`}>{num(kk >= 1 ? to : from)}</g>
      {kk > 0 && kk < 1 ? (
        <g transform={`scale(1 ${Math.max(0.02, Math.abs(half))})`}>
          <path d={rrectD(-w / 2, kk < 0.5 ? -h / 2 : 0, w, h / 2, 4)} fill={dark ? '#2A2932' : '#3A4858'} />
          <g clipPath={`url(#fb${kk < 0.5 ? 'T' : 'B'}${from}${to})`}>{num(kk < 0.5 ? from : to)}</g>
        </g>
      ) : null}
      <path d={`M ${-w / 2} 0 L ${w / 2} 0`} stroke="#0E0E14" strokeWidth={4} />
      {cent}
    </g>
  );
};
// a chalk slate in a wooden frame: text = one big number + ¢ (chalk drawn on, k = how much is written 0..1); jar = a
// chalked black jar beside the number
export const Slate: React.FC<{text: string; w?: number; k?: number; jar?: boolean; hang?: boolean}> = ({text, w = 220, k = 1, jar = false, hang = false}) => {
  const h = w * 0.7, n = text.length, shown = Math.ceil(n * Math.min(1, Math.max(0, k)));
  return (
    <g>
      {hang ? <path d={`M ${-w * 0.3} ${-h / 2} L 0 ${-h / 2 - 50} L ${w * 0.3} ${-h / 2}`} stroke={C15.woodDk} strokeWidth={5} fill="none" /> : null}
      <path d={rrectD(-w / 2 - 12, -h / 2 - 12, w + 24, h + 24, 8)} fill={C15.slateFr} />
      <path d={rrectD(-w / 2, -h / 2, w, h, 4)} fill={C15.slate} />
      <path d={`M ${-w * 0.42} ${-h * 0.3} q ${w * 0.3} -8 ${w * 0.6} 4`} stroke={C15.chalk} strokeWidth={2} opacity={0.12} fill="none" />
      {jar ? <g transform={`translate(${-w * 0.3} ${h * 0.36}) scale(${w / 300})`}><Jar label="black" /></g> : null}
      <text x={jar ? w * 0.14 : 0} y={h * 0.26} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={h * (jar ? 0.6 : 0.7)} fill={C15.chalk} opacity={0.95}>{text.slice(0, shown)}</text>
    </g>
  );
};
// chalk written straight on wood (the barrel head): number + ¢, k = how much is written
export const ChalkOn: React.FC<{text: string; size: number; k?: number}> = ({text, size, k = 1}) => {
  const shown = Math.ceil(text.length * Math.min(1, Math.max(0, k)));
  return <text textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={size} fill={C15.chalk} opacity={0.92}>{text.slice(0, shown)}</text>;
};

// ---------- the town (Vik's side), about 1905: cream clapboard, brick-red roofs, wooden pavement, telegraph poles ----------
export const TownHouse: React.FC<{w?: number; h?: number; roof?: string; wall?: string; floors?: number; seed?: number}> = ({w = 420, h = 420, roof = C15.brick, wall = C15.cream, floors = 2, seed = 0}) => (
  <g>
    <path d={rrectD(-w / 2, -h, w, h, 3)} fill={wall} />
    {Array.from({length: Math.floor(h / 26)}).map((_, i) => <path key={i} d={`M ${-w / 2} ${-h + 18 + i * 26} L ${w / 2} ${-h + 18 + i * 26}`} stroke={C15.creamDk} strokeWidth={3} opacity={0.7} />)}
    {Array.from({length: floors}).map((_, f) => [-0.27, 0.27].map((u) => (
      <g key={`${f}${u}`} transform={`translate(${u * w} ${-h + 70 + f * (h / floors)})`}>
        <path d={rrectD(-34, 0, 68, 96, 3)} fill={C15.trim} />
        <path d={rrectD(-28, 6, 56, 84, 2)} fill={(seed + f) % 3 ? '#5E7A8E' : '#7E98A8'} />
        <path d="M 0 6 L 0 90 M -28 46 L 28 46" stroke={C15.trim} strokeWidth={4} />
      </g>
    )))}
    <path d={`M ${-w / 2 - 30} ${-h + 4} L 0 ${-h - w * 0.34} L ${w / 2 + 30} ${-h + 4} Z`} fill={roof} />
    <path d={`M ${-w / 2 - 30} ${-h + 4} L ${w / 2 + 30} ${-h + 4}`} stroke={C15.brickDk} strokeWidth={10} />
    <path d={rrectD(w * 0.22, -h - w * 0.3, 34, 80, 3)} fill={C15.brickDk} />
  </g>
);
export const TelegraphPole: React.FC<{h?: number}> = ({h = 760}) => (
  <g>
    <path d={rrectD(-9, -h, 18, h, 6)} fill={C15.woodDk} />
    <path d={rrectD(-80, -h + 40, 160, 12, 4)} fill={C15.woodDk} />
    {[-66, -22, 22, 66].map((x) => <path key={x} d={rrectD(x - 4, -h + 26, 8, 16, 3)} fill="#CFE0E6" />)}
  </g>
);
// wires between two pole tops (world x), sagging
export const Wires: React.FC<{x0: number; x1: number; h?: number}> = ({x0, x1, h = 760}) => (
  <g>{[-66, -22, 22, 66].map((dx, i) => <path key={i} d={`M ${x0 + dx} ${-h + 30} Q ${(x0 + x1) / 2 + dx} ${-h + 110} ${x1 + dx} ${-h + 30}`} stroke="#2E3A44" strokeWidth={2.5} fill="none" opacity={0.7} />)}</g>
);
// the wooden pavement: planks along the shop fronts (drawn flat on a plane, as a band)
export const Boardwalk: React.FC<{w: number}> = ({w}) => (
  <g>
    <path d={rrectD(-w / 2, -24, w, 24, 2)} fill={C15.wood} />
    <path d={rrectD(-w / 2, -24, w, 6, 2)} fill={C15.woodLt} />
    {Array.from({length: Math.round(w / 70)}).map((_, i) => <path key={i} d={`M ${-w / 2 + i * 70} -18 L ${-w / 2 + i * 70} 0`} stroke={C15.woodDk} strokeWidth={3} opacity={0.6} />)}
  </g>
);
// Vik's shop front: clapboard, a big window with a shelf of orange jars, the door with a bell, an orange awning with the
// white sun. door = 0..1 open; bell = swing (deg); jars = how many orange jars on the window shelf; sign = a hand-turned
// door sign (0 = open side, 1 = turned)
export const ShopFront: React.FC<{door?: number; bell?: number; jars?: number; sign?: number; t?: number; w?: number}> = ({door = 0, bell = 0, jars = 8, sign = 0, t = 0, w = 760}) => (
  <g>
    <path d={rrectD(-w / 2, -560, w, 560, 3)} fill={C15.cream} />
    {Array.from({length: 21}).map((_, i) => <path key={i} d={`M ${-w / 2} ${-546 + i * 26} L ${w / 2} ${-546 + i * 26}`} stroke={C15.creamDk} strokeWidth={3} opacity={0.6} />)}
    {/* window with two shelves of orange jars */}
    <g transform={`translate(${-w * 0.2} -330)`}>
      <path d={rrectD(-190, -150, 380, 300, 4)} fill={C15.trim} />
      <path d={rrectD(-176, -136, 352, 272, 3)} fill="#6E8FA0" />
      <path d="M -176 -136 L -60 -136 L -176 40 Z" fill="#FFFFFF" opacity={0.12} />
      {[-30, 110].map((y, r) => (
        <g key={y}>
          <path d={rrectD(-176, y, 352, 10, 2)} fill={C15.woodDk} />
          {Array.from({length: 5}).map((_, i) => (i + r * 5 < jars ? <g key={i} transform={`translate(${-140 + i * 70} ${y})`}><Jar label="orange" s={0.85} /></g> : null))}
        </g>
      ))}
    </g>
    {/* door: the opening, then the door leaf swinging in (narrows) */}
    <g transform={`translate(${w * 0.27} 0)`}>
      <path d={rrectD(-84, -420, 168, 420, 4)} fill="#2E2A36" />
      <g transform={`translate(-84 0) scale(${1 - 0.82 * door} 1)`}>
        <path d={rrectD(0, -420, 168, 420, 4)} fill={C15.trim} />
        <path d={rrectD(18, -396, 132, 170, 3)} fill="#6E8FA0" />
        <path d={rrectD(18, -200, 132, 170, 3)} fill="#344658" />
        <circle cx={150} cy={-210} r={8} fill={C15.gold} />
        <g transform="translate(84 -300)">
          <path d="M 0 -60 L 0 -40" stroke="#2E2A36" strokeWidth={3} />
          <g transform={`translate(0 -40) rotate(${sign * 180 > 90 ? 0 : 0})`}>
            <path d={rrectD(-50, 0, 100, 44, 6)} fill={sign > 0.5 ? '#8E2E26' : C15.orange} transform={`scale(${Math.abs(cos(sign * Math.PI))} 1)`} />
          </g>
        </g>
      </g>
      {/* the bell on a curled bracket above the door */}
      <path d="M 70 -430 Q 70 -470 110 -470" stroke="#2E2A36" strokeWidth={5} fill="none" />
      <g transform={`translate(110 -470) rotate(${bell})`}><path d="M -14 22 Q -14 2 0 0 Q 14 2 14 22 Z" fill={C15.gold} /><circle cy={24} r={4} fill="#A87A1E" /></g>
    </g>
    {/* the awning: orange stripes, the white sun */}
    <path d={`M ${-w / 2 - 30} -560 L ${w / 2 + 30} -560 L ${w / 2 + 10} -480 L ${-w / 2 - 10} -480 Z`} fill={C15.orange} />
    {Array.from({length: 8}).map((_, i) => <path key={i} d={`M ${-w / 2 - 10 + i * ((w + 20) / 8)} -480 q ${(w + 20) / 16} ${30 + 3 * sin(t * 2 + i)} ${(w + 20) / 8} 0`} fill={i % 2 ? C15.orange : C15.white} />)}
    <g transform="translate(0 -625)"><path d={rrectD(-120, -50, 240, 100, 10)} fill={C15.trim} /><SunMark r={22} c={C15.orange} /></g>
    <path d={`M ${-w / 2 - 50} -560 L 0 ${-560 - w * 0.3} L ${w / 2 + 50} -560 Z`} fill={C15.brick} opacity={0} />
  </g>
);

// ---------- inside Vik's shop ----------
export const ShopBack: React.FC<{w?: number; jars?: number}> = ({w = 2600, jars = 18}) => (
  <g>
    <path d={rrectD(-w / 2, -1500, w, 1500, 0)} fill="#E6D3AE" />
    {Array.from({length: Math.round(w / 90)}).map((_, i) => <path key={i} d={`M ${-w / 2 + i * 90} -1500 L ${-w / 2 + i * 90} 0`} stroke="#D2BC92" strokeWidth={4} />)}
    <path d={rrectD(-w / 2, -260, w, 20, 3)} fill={C15.woodDk} opacity={0.6} />
    {[-600, -430].map((y, r) => (
      <g key={y}>
        <path d={rrectD(-560, y, 1120, 16, 3)} fill={C15.woodDk} />
        {Array.from({length: 9}).map((_, i) => (i + r * 9 < jars ? <g key={i} transform={`translate(${-500 + i * 125} ${y})`}><Jar label="orange" /></g> : null))}
      </g>
    ))}
  </g>
);
export const Counter: React.FC<{w?: number}> = ({w = 900}) => (
  <g>
    <path d={rrectD(-w / 2, -250, w, 250, 4)} fill={C15.wood} />
    <path d={rrectD(-w / 2 - 20, -262, w + 40, 22, 6)} fill={C15.woodLt} />
    {[-0.3, 0, 0.3].map((u) => <path key={u} d={rrectD(u * w - 90, -210, 180, 170, 6)} fill={C15.woodDk} opacity={0.35} />)}
  </g>
);
// the salt bin with a scoop's worth of crystals and the brass scale
export const SaltBin: React.FC = () => (
  <g>
    <path d="M -80 0 L 80 0 L 70 -110 L -70 -110 Z" fill="#B0845A" />
    <path d={ellipseD(0, -110, 70, 16)} fill={C15.salt} />
    {Array.from({length: 9}).map((_, i) => <path key={i} d={rrectD(-50 + i * 12, -116 + (i % 2) * 5, 5, 5, 1)} fill={C15.saltSh} />)}
  </g>
);
// crystals pouring from a scoop: a stream of small grains falling under gravity onto a heap that grows. origin = the
// scoop lip; floor = the heap's base (px below the lip); k = seconds since the pour began; rate = grains per second
export const Pour: React.FC<{k: number; floor: number; stop?: number; n?: number}> = ({k, floor, stop = 99, n = 70}) => {
  if (k <= 0) return null;
  const g = 2200, out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const born = (i / n) * Math.min(k, stop) + 0.0, age = k - born;
    const tFall = Math.sqrt((2 * floor) / g);
    if (age < 0 || age > tFall) continue;
    const y = 0.5 * g * age * age, x = 6 * age + (hash(i, 7) - 0.5) * 10 * (age / tFall);
    out.push(<path key={i} d={rrectD(x - 2.5, y - 2.5, 5, 5 + 6 * Math.min(1, age * 6), 1.5)} fill={i % 3 ? C15.salt : C15.saltSh} />);
  }
  return <g>{out}</g>;
};

// ---------- the harbour at night ----------
export const MooringPost: React.FC<{h?: number}> = ({h = 120}) => (
  <g>
    <path d={rrectD(-40, -h, 80, h, 12)} fill="#3B3F4A" />
    <path d={ellipseD(0, -h, 50, 14)} fill="#5D6470" />
    <path d={rrectD(-50, -h + 24, 100, 14, 6)} fill="#2E323C" />
    <path d={rrectD(-28, -h + 10, 10, h - 30, 4)} fill="#7E8694" opacity={0.6} />
  </g>
);
export const Barrel: React.FC<{tilt?: number; children?: React.ReactNode}> = ({tilt = 0, children}) => (
  <g transform={`rotate(${tilt} 50 0)`}>
    <path d="M -64 0 Q -78 -90 -62 -180 L 62 -180 Q 78 -90 64 0 Z" fill={C15.wood} />
    {[-160, -36].map((y) => <path key={y} d={`M ${y === -160 ? -64 : -68} ${y} L ${y === -160 ? 64 : 68} ${y}`} stroke="#4A4E58" strokeWidth={9} />)}
    {[-30, 0, 30].map((x) => <path key={x} d={`M ${x} -176 Q ${x * 1.2} -90 ${x} -4`} stroke={C15.woodDk} strokeWidth={3} fill="none" opacity={0.5} />)}
    <path d={ellipseD(0, -180, 62, 14)} fill={C15.woodLt} />
    {children ? <g transform="translate(0 -180)">{children}</g> : null}
  </g>
);
export const DockBoards: React.FC<{w: number; gap?: number}> = ({w, gap = 0}) => (
  <g>
    <path d={rrectD(-w / 2, -30, w, 30, 2)} fill="#6E5034" />
    <path d={rrectD(-w / 2, -30, w, 7, 2)} fill="#8E6A46" />
    {Array.from({length: Math.round(w / 60)}).map((_, i) => <path key={i} d={`M ${-w / 2 + i * 60} -24 L ${-w / 2 + i * 60} 0`} stroke="#3E2A1C" strokeWidth={gap ? 6 : 3} />)}
    {Array.from({length: Math.round(w / 240)}).map((_, i) => <path key={`p${i}`} d={rrectD(-w / 2 + 40 + i * 240, -4, 26, 140, 6)} fill="#4A3424" />)}
  </g>
);
// Gus's small steamship, side on, bow to -x. origin = waterline under the bow tip. rock = deg; load = 0..1 (sits lower);
// slate = what hangs on its side (the home-port price)
export const Steamer: React.FC<{t: number; rock?: number; load?: number; slate?: React.ReactNode; puff?: number; crates?: number; label?: Label}> = ({t, rock = 0, load = 0, slate, crates = 0, label = 'orange'}) => (
  <g transform={`translate(0 ${3 * sin(t * 1.2) + 26 * load}) rotate(${rock + 0.5 * sin(t * 0.9)} 600 0)`}>
    {/* hull */}
    <path d="M 0 -40 Q 30 -210 170 -250 L 1250 -250 Q 1310 -150 1260 30 L 160 30 Q 40 20 0 -40 Z" fill="#2E3E5A" />
    <path d="M 40 -150 Q 90 -235 180 -250 L 1250 -250 L 1256 -214 L 190 -214 Q 110 -200 64 -130 Z" fill="#C24A36" />
    <path d={rrectD(160, -40, 1100, 20, 6)} fill="#8E3526" opacity={0.7} />
    {[300, 430, 560, 860, 990].map((x) => <path key={x} d={circleD(x, -160, 16)} fill="#E8D8A8" stroke="#1E2A40" strokeWidth={5} />)}
    {/* cabin, funnel, mast */}
    <path d={rrectD(620, -420, 360, 170, 8)} fill="#EFE3C6" />
    {[660, 760, 860].map((x) => <path key={x} d={rrectD(x, -390, 70, 60, 4)} fill="#5E7A8E" />)}
    <path d={rrectD(590, -436, 420, 22, 6)} fill="#5E3E26" />
    <path d={rrectD(760, -640, 90, 220, 8)} fill="#2A2A32" />
    <path d={rrectD(760, -620, 90, 30, 4)} fill="#C24A36" />
    <path d={rrectD(500, -900, 18, 650, 6)} fill="#3E2A1C" />
    <path d="M 509 -880 L 260 -260 M 509 -880 L 1200 -260" stroke="#3E2A1C" strokeWidth={4} opacity={0.6} />
    {/* deck cargo */}
    {Array.from({length: crates}).map((_, i) => <g key={i} transform={`translate(${280 + (i % 3) * 110} ${-250 - Math.floor(i / 3) * 96}) scale(0.5)`}><Crate label={label} lid /></g>)}
    {slate ? <g transform="translate(1080 -130)">{slate}</g> : null}
  </g>
);
// soft lantern light: a gradient that fades to nothing (never a flat disc)
export const LampGlow: React.FC<{r: number; o?: number; id: string; c?: string}> = ({r, o = 0.6, id, c = '#FFC46A'}) => (
  <g>
    <defs><radialGradient id={id}><stop offset="0" stopColor={c} stopOpacity={o} /><stop offset="0.45" stopColor={c} stopOpacity={o * 0.35} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient></defs>
    <circle r={r} fill={`url(#${id})`} />
  </g>
);
export const HangLantern: React.FC<{t: number; swing?: number}> = ({t, swing = 0}) => (
  <g transform={`rotate(${swing + 2 * sin(t * 1.3)})`}>
    <path d="M 0 0 L 0 40" stroke="#2E2A36" strokeWidth={4} />
    <path d="M -22 40 L 22 40 L 18 54 L -18 54 Z" fill="#3B3F4A" />
    <path d={rrectD(-18, 54, 36, 46, 6)} fill="#FFD27A" />
    <path d={rrectD(-8, 64, 16, 26, 6)} fill="#FFF3C8" opacity={0.8 + 0.15 * sin(t * 9)} />
    <path d="M -22 100 L 22 100 L 16 110 L -16 110 Z" fill="#3B3F4A" />
  </g>
);
export const LampPost: React.FC<{t: number}> = ({t}) => (
  <g>
    <path d={rrectD(-8, -520, 16, 520, 5)} fill={C15.woodDk} />
    <path d="M 0 -500 L 90 -500" stroke={C15.woodDk} strokeWidth={10} />
    <g transform="translate(84 -500)"><HangLantern t={t} /></g>
  </g>
);
// water ripples / plops: rings that grow and thin out (k = seconds since the drop)
export const Ripple: React.FC<{k: number; r?: number; c?: string}> = ({k, r = 90, c = '#CFE6F0'}) => (k <= 0 || k > 1.2 ? null : (
  <g>{[0, 0.18, 0.36].map((d, i) => { const a = k - d; if (a <= 0) return null; const q = a / (1.2 - d); return <path key={i} d={ellipseD(0, 0, r * (0.15 + q), r * 0.32 * (0.15 + q))} stroke={c} strokeWidth={5 * (1 - q)} fill="none" opacity={1 - q} />; })}</g>
));
// a splash crown: small drops thrown up and out (k = seconds since the plop)
export const Plop: React.FC<{k: number; s?: number}> = ({k, s = 1}) => (k <= 0 || k > 0.6 ? null : (
  <g>{Array.from({length: 7}).map((_, i) => { const vx = (i - 3) * 60 * s, vy = -(260 + 60 * hash(i, 3)) * s, x = vx * k, y = vy * k + 0.5 * 1800 * k * k; return y > 4 ? null : <path key={i} d={circleD(x, y, 4.5 * s)} fill="#CFE6F0" />; })}</g>
));

// ---------- across the sea: tall narrow stone houses, blue-green roofs, a grand shop with a black awning ----------
export const StoneHouse: React.FC<{w?: number; h?: number; roof?: string; seed?: number}> = ({w = 230, h = 620, roof = C15.roofGreen, seed = 0}) => (
  <g>
    <path d={rrectD(-w / 2, -h, w, h, 2)} fill={seed % 2 ? C15.stone : '#D3CCBE'} />
    {Array.from({length: Math.floor(h / 44)}).map((_, i) => <path key={i} d={`M ${-w / 2} ${-h + 30 + i * 44} L ${w / 2} ${-h + 30 + i * 44}`} stroke={C15.stoneDk} strokeWidth={2} opacity={0.45} />)}
    {Array.from({length: Math.floor((h - 120) / 150)}).map((_, f) => (
      <g key={f} transform={`translate(0 ${-h + 90 + f * 150})`}>
        <path d={rrectD(-w * 0.22, 0, w * 0.44, 90, w * 0.2)} fill="#4E6A78" />
        <path d={rrectD(-w * 0.26, 86, w * 0.52, 10, 3)} fill={C15.stoneDk} />
      </g>
    ))}
    {/* a plain gabled roof and a chimney: a tall narrow town house, never a tower */}
    <path d={rrectD(w * 0.18, -h - w * 0.5, w * 0.14, w * 0.4, 3)} fill={C15.stoneDk} />
    <path d={`M ${-w / 2 - 12} ${-h + 2} L 0 ${-h - w * 0.42} L ${w / 2 + 12} ${-h + 2} Z`} fill={roof} />
    <path d={`M ${-w / 2 - 12} ${-h + 2} L ${w / 2 + 12} ${-h + 2}`} stroke={C15.roofGreenDk} strokeWidth={8} />
  </g>
);
export const GrandShop: React.FC<{w?: number; price?: React.ReactNode; jars?: number; hats?: React.ReactNode; t?: number}> = ({w = 900, price, jars = 10, hats, t = 0}) => (
  <g>
    <path d={rrectD(-w / 2, -820, w, 820, 3)} fill="#D8D0C2" />
    {Array.from({length: 18}).map((_, i) => <path key={i} d={`M ${-w / 2} ${-800 + i * 46} L ${w / 2} ${-800 + i * 46}`} stroke={C15.stoneDk} strokeWidth={2} opacity={0.4} />)}
    {[-0.36, -0.12, 0.12, 0.36].map((u) => <path key={u} d={rrectD(u * w - 16, -820, 32, 820, 4)} fill="#BEB5A6" />)}
    {/* the big window: rows of black jars; behind them, the hats can look out */}
    <g transform="translate(-120 -300)">
      <path d={rrectD(-260, -170, 520, 330, 4)} fill="#1E1D24" />
      <path d={rrectD(-246, -156, 492, 302, 3)} fill="#4A5E6A" />
      {hats}
      {[-10, 130].map((y, r) => <g key={y}><path d={rrectD(-246, y, 492, 10, 2)} fill="#1E1D24" />{Array.from({length: 6}).map((_, i) => (i + r * 6 < jars ? <g key={i} transform={`translate(${-200 + i * 80} ${y})`}><Jar label="black" s={0.85} /></g> : null))}</g>)}
      <path d="M -246 -156 L -120 -156 L -246 40 Z" fill="#FFFFFF" opacity={0.1} />
    </g>
    <g transform={`translate(${w * 0.3} 0)`}><path d={rrectD(-80, -400, 160, 400, 4)} fill="#1E1D24" /><path d={rrectD(-66, -386, 132, 372, 3)} fill="#2E2C38" /></g>
    {/* black awning with the grey hat */}
    <path d={`M ${-w / 2 - 30} -560 L ${w / 2 + 30} -560 L ${w / 2 + 10} -480 L ${-w / 2 - 10} -480 Z`} fill={C15.black} />
    {Array.from({length: 8}).map((_, i) => <path key={i} d={`M ${-w / 2 - 10 + i * ((w + 20) / 8)} -480 q ${(w + 20) / 16} ${30 + 2 * sin(t * 2 + i)} ${(w + 20) / 8} 0`} fill={C15.blackLt} />)}
    <g transform="translate(0 -660)"><path d={rrectD(-150, -60, 300, 120, 8)} fill={C15.black} /><g transform="translate(0 30)"><HatMark s={26} /></g></g>
    {price ? <g transform={`translate(${w * 0.3} -470)`}>{price}</g> : null}
  </g>
);

// ---------- the hall: one very long table, thirty tall hats, faces in shadow ----------
// one seated figure seen from behind/side: shoulders + a very tall hat. turn: 0 = facing the table's head, 1 = turned to us
export const HatFigure: React.FC<{turn?: number; lean?: number; s?: number; nod?: number}> = ({turn = 0, lean = 0, s = 1, nod = 0}) => (
  <g transform={`scale(${s}) rotate(${lean})`}>
    <path d="M -70 0 Q -74 -80 -40 -96 L 40 -96 Q 74 -80 70 0 Z" fill="#1E1D24" />
    <path d={`M ${-30 + 8 * turn} -96 L ${30 + 8 * turn} -96 L ${26 + 8 * turn} -66 L ${-26 + 8 * turn} -66 Z`} fill="#F0ECE4" opacity={0.25 + 0.5 * turn} />
    <g transform={`translate(${6 * turn} ${-118 + nod})`}>
      <path d={ellipseD(0, 0, 30, 32)} fill="#2E2A34" />
      <path d={ellipseD(10 * turn, 6, 22 * (0.3 + 0.7 * turn), 20)} fill="#3E3844" opacity={0.6} />
      <path d={rrectD(-48, -30, 96, 16, 8)} fill="#14131A" />
      <path d={rrectD(-30, -150, 60, 126, 6)} fill="#1A1920" />
      <path d={rrectD(-30, -52, 60, 14, 2)} fill="#5A5C66" />
      <path d={rrectD(-24, -146, 10, 90, 4)} fill="#3A3846" opacity={0.7} />
    </g>
  </g>
);
export const LongTable: React.FC<{w: number}> = ({w}) => (
  <g>
    <path d={rrectD(-w / 2, -190, w, 30, 4)} fill="#4A2E22" />
    <path d={rrectD(-w / 2, -190, w, 8, 3)} fill="#6E4630" />
    {[-0.45, 0.45].map((u) => <path key={u} d={rrectD(u * w - 12, -160, 24, 160, 4)} fill="#3A2218" />)}
  </g>
);

// ---------- the yard: washtub with suds ----------
export const Washtub: React.FC<{t: number; splash?: number}> = ({t, splash = 0}) => (
  <g>
    <path d="M -150 0 L 150 0 L 172 -150 L -172 -150 Z" fill="#8E97A4" />
    {[-120, -40].map((y) => <path key={y} d={`M ${-160 - (y + 150) * 0.1} ${y} L ${160 + (y + 150) * 0.1} ${y}`} stroke="#5D6470" strokeWidth={8} />)}
    <path d={ellipseD(0, -150, 172, 26)} fill="#5E8AA0" />
    {/* suds: many small opaque bubbles riding the surface, wobbling */}
    {Array.from({length: 26}).map((_, i) => <path key={i} d={circleD(-150 + i * 12 + 6 * sin(t * 2 + i), -158 - 10 * hash(i, 2) - 4 * sin(t * 3 + i * 1.7) - splash * 20 * hash(i, 5), 10 + 8 * hash(i, 1))} fill={i % 3 ? '#F4F8FA' : '#DCE6EC'} />)}
  </g>
);

// ---------- 1905 workshop (scene 7) and the works that grow ----------
export const Vat: React.FC<{w?: number; h?: number}> = ({w = 300, h = 260}) => (
  <g>
    <path d={`M ${-w / 2} 0 L ${w / 2} 0 L ${w / 2 + 14} ${-h} L ${-w / 2 - 14} ${-h} Z`} fill="#8A5A34" />
    {[0.25, 0.6, 0.9].map((u) => <path key={u} d={`M ${-w / 2 - 14 * u} ${-h * u} L ${w / 2 + 14 * u} ${-h * u}`} stroke="#4A4E58" strokeWidth={8} />)}
    <path d={ellipseD(0, -h, w / 2 + 14, 20)} fill="#B9C9C8" />
  </g>
);
// burlap cloth hung on a frame, brine trickling down it in small drops (t = time)
export const Burlap: React.FC<{t: number; w?: number; h?: number}> = ({t, w = 260, h = 420}) => (
  <g>
    <path d={rrectD(-w / 2 - 20, -h - 40, w + 40, 16, 4)} fill="#5E3E26" />
    <path d={`M ${-w / 2} ${-h - 26} L ${w / 2} ${-h - 26} L ${w / 2 - 8} -40 L ${-w / 2 + 8} -40 Z`} fill="#B89A6A" />
    {Array.from({length: 9}).map((_, i) => <path key={i} d={`M ${-w / 2 + 20 + i * 28} ${-h - 20} L ${-w / 2 + 24 + i * 28} -46`} stroke="#9A7E52" strokeWidth={3} opacity={0.6} />)}
    {Array.from({length: 14}).map((_, i) => { const ph = (t * 0.7 + hash(i, 3)) % 1; return <path key={`d${i}`} d={ellipseD(-w / 2 + 20 + (i % 7) * 36 + 4 * sin(t + i), -h - 20 + ph * (h - 30), 4, 7)} fill="#DCEFF2" opacity={0.85} />; })}
  </g>
);
export const Shed: React.FC<{w?: number; h?: number; chimney?: boolean}> = ({w = 400, h = 260, chimney = false}) => (
  <g>
    <path d={rrectD(-w / 2, -h, w, h, 2)} fill="#8E5A3E" />
    {Array.from({length: Math.round(w / 40)}).map((_, i) => <path key={i} d={`M ${-w / 2 + i * 40} ${-h} L ${-w / 2 + i * 40} 0`} stroke="#6E4430" strokeWidth={4} />)}
    <path d={`M ${-w / 2 - 20} ${-h} L 0 ${-h - w * 0.25} L ${w / 2 + 20} ${-h} Z`} fill="#4A3B52" />
    {chimney ? <path d={rrectD(w * 0.18, -h - w * 0.9, w * 0.12, w * 0.9, 4)} fill="#7E2F22" /> : null}
  </g>
);
export const Chimney: React.FC<{h?: number; w?: number}> = ({h = 900, w = 60}) => (
  <g><path d={`M ${-w / 2} 0 L ${w / 2} 0 L ${w * 0.36} ${-h} L ${-w * 0.36} ${-h} Z`} fill="#7E3A2E" /><path d={rrectD(-w * 0.45, -h - 10, w * 0.9, 20, 4)} fill="#5E2A22" /></g>
);
export const MapSheet: React.FC = () => (
  <g>
    <path d="M -260 -10 L 260 -10 L 280 30 L -280 30 Z" fill="#E8DCB8" />
    <path d="M -200 0 Q -120 -6 -60 4 Q 0 14 40 0 L 40 24 L -200 24 Z" fill="#B9C98E" opacity={0.8} />
    <path d="M 80 2 Q 150 -8 220 6 L 230 24 L 80 24 Z" fill="#B9C98E" opacity={0.8} />
    <path d="M -20 10 Q 30 -4 90 12" stroke="#5E7A8E" strokeWidth={3} strokeDasharray="8 6" fill="none" />
  </g>
);
export const Apple: React.FC = () => <g><path d={circleD(0, -14, 14)} fill="#C2423A" /><path d="M 0 -28 L 2 -36" stroke="#5E3E26" strokeWidth={3} /><path d={circleD(-5, -19, 4)} fill="#FFFFFF" opacity={0.4} /></g>;
export const Cane: React.FC<{l?: number}> = ({l = 230}) => <g><path d={`M 0 0 L 0 ${l}`} stroke="#14131A" strokeWidth={9} strokeLinecap="round" /><path d="M 0 0 Q 0 -18 18 -18" stroke={C15.gold} strokeWidth={9} fill="none" strokeLinecap="round" /></g>;
export const Chalk: React.FC = () => <path d={rrectD(-5, -22, 10, 24, 3)} fill={C15.chalk} />;
export const Scoop: React.FC = () => <g><path d="M -6 0 L 6 0 L 8 -60 L -8 -60 Z" fill={C15.woodDk} /><path d="M -34 -60 Q -36 -96 0 -100 Q 36 -96 34 -60 Z" fill="#B9C2CC" /></g>;
export const Gull: React.FC<{t: number}> = ({t}) => { const f = sin(t * 9) * 14; return <path d={`M -30 ${f} Q -15 -8 0 0 Q 15 -8 30 ${f}`} stroke="#F4F1E8" strokeWidth={6} fill="none" strokeLinecap="round" />; };
export const pointOn = (p: P, a: number): P => [p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)];
