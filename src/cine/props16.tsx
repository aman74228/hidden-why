// Short #16 "emperor": props and set pieces (1860s San Francisco). Origin of every prop = its ground centre (y = 0 on
// the ground, up is negative) unless noted. Colour code: GOLD appears only on the Emperor, his notes and his feather tip.
// No flags, no cable cars, no brands. Lettering only where the story reads it (headline, the card, the 50¢ note).
import React from 'react';
import {P, circleD, ellipseD, rrectD} from '../flatgeo/style';
import {FONT} from '../theme';
import {hash} from './physics';

const sin = Math.sin, cos = Math.cos;
export const C16 = {
  gold: '#E8B33A', goldDk: '#B5862A', navy: '#1F2F6E', navyDk: '#16224E', note: '#5E86C8', noteDk: '#3E64A6',
  pink: '#E9B4AE', pinkDk: '#C98E88', mint: '#B6DCC6', mintDk: '#8EBAA2', butter: '#F2DC93', butterDk: '#D2B866', white: '#F8F2E6', whiteDk: '#DCD2C0',
  roof: '#6E7A8E', roofDk: '#525C6E', trim: '#F8F2E6', glass: '#9EB8C6', glassDk: '#6E8A9E', glassLt: '#E6F0F4', glassWarm: '#F4C878', glassNight: '#5A6A86',
  wood: '#9A6A3E', woodDk: '#5E3E26', woodLt: '#C08E5A', iron: '#3A3E48', ironLt: '#5E6470', ironDk: '#24262E', brass: '#A8946A',
  paper: '#F4EEDC', paperDk: '#D8CFB4', ink: '#2A2630', sack: '#D8C08E', sackDk: '#B09A68', rice: '#F6F2E4', riceSh: '#DCD6C4',
  slate: '#2E3436', slateFr: '#8A6440', chalk: '#F4F1E8', stone: '#B8B2A8', stoneDk: '#8E887E', cell: '#8A8C94', cellDk: '#62646C',
  wax: '#B03A2E', silver: '#C9CED6', silverDk: '#8E96A2', copper: '#C8773E', copperDk: '#8E4E24', candle: '#FFE6A8', cushion: '#7E2E3E',
};
export const T16 = (s: string, size: number, o: {x?: number; y?: number; c?: string; w?: number; anchor?: 'middle' | 'start' | 'end'} = {}) => (
  <text x={o.x ?? 0} y={o.y ?? 0} textAnchor={o.anchor ?? 'middle'} fontFamily={FONT} fontWeight={o.w ?? 900} fontSize={size} fill={o.c ?? C16.ink}>{s}</text>
);

// ---------- paper ----------
// one loose sheet (centre origin), tumbling: a = deg, fl = 0..1 flutter (the sheet bends as it falls)
export const Sheet: React.FC<{w?: number; a?: number; fl?: number; lines?: boolean}> = ({w = 70, a = 0, fl = 0, lines = true}) => {
  const h = w * 1.3, b = 10 * sin(fl * Math.PI * 2);
  return (
    <g transform={`rotate(${a}) scale(${0.35 + 0.65 * Math.abs(cos(fl * Math.PI))} 1)`}>
      <path d={`M ${-w / 2} ${-h / 2} Q 0 ${-h / 2 + b} ${w / 2} ${-h / 2} L ${w / 2} ${h / 2} Q 0 ${h / 2 + b} ${-w / 2} ${h / 2} Z`} fill={C16.paper} />
      {lines ? [0.2, 0.36, 0.52, 0.68].map((u) => <path key={u} d={`M ${-w * 0.36} ${-h / 2 + h * u} L ${w * 0.36} ${-h / 2 + h * u}`} stroke={C16.paperDk} strokeWidth={4} />) : null}
    </g>
  );
};
// the newspaper, folded: headline "I AM EMPEROR" (readable when held to camera). origin = centre
export const Newspaper: React.FC<{w?: number; open?: number}> = ({w = 200, open = 1}) => {
  const h = w * 1.25;
  return (
    <g transform={`scale(${0.4 + 0.6 * open} 1)`}>
      <path d={rrectD(-w / 2, -h / 2, w, h, 4)} fill={C16.paper} />
      <path d={rrectD(-w * 0.44, -h * 0.44, w * 0.88, h * 0.06, 2)} fill={C16.ink} opacity={0.8} />
      {T16('I AM', w * 0.17, {y: -h * 0.16})}
      {T16('EMPEROR', w * 0.17, {y: h * 0.02})}
      {[0.16, 0.24, 0.32, 0.4].map((u) => <path key={u} d={`M ${-w * 0.42} ${h * u} L ${w * 0.42} ${h * u}`} stroke={C16.paperDk} strokeWidth={w * 0.025} />)}
      <path d={`M 0 ${h * 0.1} L 0 ${h * 0.46}`} stroke={C16.paperDk} strokeWidth={w * 0.02} />
    </g>
  );
};
// a stack of newspapers (in the bag, on the bench)
export const PaperStack: React.FC<{n?: number; w?: number}> = ({n = 6, w = 180}) => (
  <g>{Array.from({length: n}).map((_, i) => <path key={i} d={rrectD(-w / 2 + (i % 2) * 6, -14 - i * 12, w, 12, 2)} fill={i % 2 ? C16.paper : C16.paperDk} />)}</g>
);
// the letter with a red wax seal (centre origin)
export const Letter: React.FC<{w?: number; open?: number}> = ({w = 90, open = 0}) => {
  const h = w * 0.66;
  return (
    <g>
      <path d={rrectD(-w / 2, -h / 2, w, h, 3)} fill={C16.paper} />
      <path d={`M ${-w / 2} ${-h / 2} L 0 ${h * (0.1 - 0.5 * open)} L ${w / 2} ${-h / 2}`} stroke={C16.paperDk} strokeWidth={3} fill="none" />
      {open < 0.5 ? <path d={circleD(0, h * 0.08, w * 0.11)} fill={C16.wax} /> : null}
    </g>
  );
};
// the Emperor's own note: blue, his face in a medallion, a big gold 50¢. origin = centre
export const Note: React.FC<{w?: number; wet?: number}> = ({w = 150, wet = 0}) => {
  const h = w * 0.5;
  return (
    <g>
      <path d={rrectD(-w / 2, -h / 2, w, h, 4)} fill={C16.note} />
      <path d={rrectD(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 3)} fill="none" stroke="#DCE6F6" strokeWidth={3} />
      {/* the medallion: Vik in his feathered hat, in profile */}
      <path d={circleD(-w * 0.24, 0, h * 0.3)} fill="#DCE6F6" />
      <path d={circleD(-w * 0.25, h * 0.04, h * 0.13)} fill={C16.noteDk} />
      <path d={rrectD(-w * 0.33, -h * 0.25, w * 0.16, h * 0.14, 2)} fill={C16.noteDk} />
      <path d={`M ${-w * 0.2} ${-h * 0.22} q ${w * 0.08} ${-h * 0.18} ${w * 0.14} ${-h * 0.02}`} stroke={C16.gold} strokeWidth={h * 0.06} fill="none" strokeLinecap="round" />
      {T16('50¢', h * 0.56, {x: w * 0.18, y: h * 0.2, c: C16.gold})}
      {wet > 0 ? <path d={rrectD(-w / 2, -h / 2, w, h, 4)} fill="#FFFFFF" opacity={0.25 * wet} /> : null}
    </g>
  );
};
// "THE EMPEROR EATS HERE": a card (centre origin)
export const Card16: React.FC<{w?: number}> = ({w = 240}) => {
  const h = w * 0.42;
  return (
    <g>
      <path d={rrectD(-w / 2, -h / 2, w, h, 6)} fill={C16.paper} />
      <path d={rrectD(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 4)} fill="none" stroke={C16.ink} strokeWidth={3} />
      {T16('THE EMPEROR', h * 0.3, {y: -h * 0.04})}
      {T16('EATS HERE', h * 0.3, {y: h * 0.3})}
    </g>
  );
};

// ---------- the newspaper office ----------
// the printing press: iron frame, platen, the big flywheel with spokes (a = wheel angle, deg), slam = platen down 0..1
export const Press: React.FC<{a?: number; slam?: number; out?: number}> = ({a = 0, slam = 0, out = 0}) => (
  <g>
    <path d={rrectD(-170, -40, 340, 40, 4)} fill={C16.ironDk} />
    <path d={`M -150 -40 L -120 -560 L -80 -560 L -100 -40 Z M 150 -40 L 120 -560 L 80 -560 L 100 -40 Z`} fill={C16.iron} />
    <path d={rrectD(-140, -600, 280, 60, 8)} fill={C16.iron} />
    <path d={rrectD(-130, -250, 260, 34, 4)} fill={C16.ironLt} />
    {/* the platen: rides down the screw on the slam */}
    <path d={rrectD(-8, -560, 16, 120 + 90 * slam, 4)} fill={C16.brass} />
    <path d={rrectD(-110, -440 + 90 * slam, 220, 40, 5)} fill={C16.ironLt} />
    {/* the bed and a sheet coming out */}
    <path d={rrectD(-130, -220, 260, 20, 3)} fill={C16.woodDk} />
    {out > 0 ? <path d={rrectD(120, -224 - 6 * out, 120 * out, 10, 2)} fill={C16.paper} /> : null}
    {/* the flywheel at the side */}
    <g transform="translate(210 -330)">
      <path d={circleD(0, 0, 150)} fill="none" stroke={C16.iron} strokeWidth={22} />
      {Array.from({length: 6}).map((_, i) => <path key={i} d={`M 0 0 L ${cos((a * Math.PI) / 180 + i * 1.047) * 140} ${sin((a * Math.PI) / 180 + i * 1.047) * 140}`} stroke={C16.iron} strokeWidth={12} />)}
      <path d={circleD(0, 0, 26)} fill={C16.brass} />
      <path d={`M ${cos((a * Math.PI) / 180) * 150} ${sin((a * Math.PI) / 180) * 150} l 0 -60`} stroke={C16.woodDk} strokeWidth={16} strokeLinecap="round" />
    </g>
  </g>
);
// the editor's desk: top at -240, an inkwell (jump = px up), a pen, a stack of paper
export const Desk: React.FC<{w?: number; jump?: number; tilt?: number; stackX?: number}> = ({w = 520, jump = 0, tilt = 0, stackX = -0.28}) => (
  <g>
    <path d={rrectD(-w / 2, -240, w, 30, 4)} fill={C16.woodDk} />
    <path d={rrectD(-w / 2 + 20, -212, w - 40, 212, 4)} fill={C16.wood} />
    <path d={rrectD(-w / 2 + 40, -190, w * 0.4, 70, 4)} fill={C16.woodLt} opacity={0.5} />
    <path d={rrectD(w * 0.08, -190, w * 0.36, 70, 4)} fill={C16.woodLt} opacity={0.5} />
    <g transform={`translate(${w * 0.3} ${-240 - jump}) rotate(${tilt})`}>
      <path d="M -24 0 L 24 0 L 18 -34 L -18 -34 Z" fill="#2A3A5A" />
      <path d={rrectD(-10, -44, 20, 12, 3)} fill="#1E2A44" />
      <path d="M 6 -44 L 30 -96" stroke="#F4EEDC" strokeWidth={5} strokeLinecap="round" />
    </g>
    <g transform={`translate(${w * stackX} ${-240 - jump * 0.3})`}><PaperStack n={4} w={150} /></g>
  </g>
);
// the office back wall: plaster, the dusty window (sun comes through), shelves of type cases, a clock
export const OfficeWall: React.FC<{w?: number; t?: number}> = ({w = 3600, t = 0}) => (
  <g>
    <path d={rrectD(-w / 2, -1500, w, 1500, 0)} fill="#E6D6B8" />
    <path d={rrectD(-w / 2, -300, w, 300, 0)} fill="#B9956A" />
    <path d={`M ${-w / 2} -300 L ${w / 2} -300`} stroke={C16.woodDk} strokeWidth={14} />
    {/* the big dusty window */}
    <g transform="translate(320 -820)">
      <path d={rrectD(-260, -380, 520, 560, 6)} fill={C16.woodDk} />
      <path d={rrectD(-240, -360, 480, 520, 4)} fill="#FFF2C8" />
      <path d="M 0 -360 L 0 160 M -240 -100 L 240 -100" stroke={C16.woodDk} strokeWidth={14} />
      <path d={rrectD(-240, -360, 480, 520, 4)} fill="#E8D8A8" opacity={0.35} />
      {[[-180, -300], [120, -20], [-60, 80], [180, -260]].map(([x, y], i) => <path key={i} d={ellipseD(x, y, 50, 24)} fill="#D8C898" opacity={0.4} />)}
    </g>
    {/* type cases */}
    {[-1300, -900].map((x) => <g key={x} transform={`translate(${x} -300)`}><path d={rrectD(-160, -560, 320, 560, 4)} fill={C16.woodDk} />{Array.from({length: 7}).map((_, i) => <path key={i} d={rrectD(-146, -546 + i * 78, 292, 64, 3)} fill={C16.wood} />)}</g>)}
    <g transform="translate(-300 -1120)"><path d={circleD(0, 0, 70)} fill={C16.woodDk} /><path d={circleD(0, 0, 58)} fill={C16.paper} /><path d={`M 0 0 L ${cos(t * 0.2) * 40} ${sin(t * 0.2) * 40} M 0 0 L 0 -48`} stroke={C16.ink} strokeWidth={6} strokeLinecap="round" /></g>
    <path d={rrectD(-1700, -1320, 1100, 50, 6)} fill={C16.woodDk} />
    {Array.from({length: 9}).map((_, i) => <g key={i} transform={`translate(${-1640 + i * 120} -1320)`}><PaperStack n={2 + (i % 3)} w={90} /></g>)}
  </g>
);
// the office door (hinge at the left edge, x = 0..w); open = 0..1 (swings toward the camera: drawn narrower)
export const OfficeDoor: React.FC<{open?: number; w?: number; h?: number}> = ({open = 0, w = 320, h = 720}) => (
  <g>
    <path d={rrectD(-24, -h - 24, w + 48, h + 24, 4)} fill={C16.woodDk} />
    <path d={rrectD(0, -h, w, h, 2)} fill="#FFE6B0" />
    <g transform={`scale(${cos(open * 1.35)} 1)`}>
      <path d={rrectD(0, -h, w, h, 3)} fill={C16.wood} />
      <path d={rrectD(30, -h + 40, w - 60, h * 0.4, 3)} fill={C16.glass} />
      <path d={rrectD(30, -h * 0.45, w - 60, h * 0.38, 3)} fill={C16.woodLt} opacity={0.6} />
      <path d={circleD(w - 40, -h * 0.48, 12)} fill={C16.brass} />
    </g>
  </g>
);

// ---------- harbour and rice ----------
// a rice sack (origin = ground centre); split = 0..1 how far it has torn and drained (the top sags)
export const Sack: React.FC<{w?: number; split?: number; seed?: number}> = ({w = 150, split = 0, seed = 0}) => {
  const h = w * 0.82 * (1 - 0.55 * split), tie = -h - 18;
  return (
    <g>
      <path d={`M ${-w / 2} -4 Q ${-w * 0.56} ${-h * 0.6} ${-w * 0.36} ${-h} Q 0 ${-h - 14} ${w * 0.36} ${-h} Q ${w * 0.56} ${-h * 0.6} ${w / 2} -4 Q 0 6 ${-w / 2} -4 Z`} fill={seed % 2 ? C16.sack : '#D0B682'} />
      <path d={`M ${-w * 0.18} ${-h} L ${-w * 0.1} ${tie} L ${w * 0.1} ${tie} L ${w * 0.18} ${-h} Z`} fill={C16.sackDk} />
      <path d={`M ${-w * 0.3} ${-h * 0.55} L ${w * 0.3} ${-h * 0.55}`} stroke={C16.sackDk} strokeWidth={4} opacity={0.6} />
      {split > 0 ? <path d={`M ${w * 0.38} ${-h * 0.35} l ${10 + 12 * split} ${-8} l -${10 + 12 * split} ${16}`} fill={C16.ink} opacity={0.6} /> : null}
    </g>
  );
};
// a mountain of sacks (rows; n per row), each a little different
export const SackPile: React.FC<{rows?: number; n?: number; w?: number}> = ({rows = 4, n = 6, w = 150}) => (
  <g>{Array.from({length: rows}).flatMap((_, r) => Array.from({length: n - r}).map((__, i) => (
    <g key={`${r}-${i}`} transform={`translate(${(i - (n - r - 1) / 2) * w * 0.9 + (hash(r * 9 + i) - 0.5) * 16} ${-r * w * 0.62})`}><Sack w={w} seed={r + i} /></g>
  )))}</g>
);
// a stream of rice pouring from (0, 0) down to floor (world y offset), k = time since it started (s), stop = when it stopped
export const RiceStream: React.FC<{k: number; floor: number; w?: number; stop?: number}> = ({k, floor, w = 16, stop = 99}) => {
  if (k <= 0) return null;
  const top = k > stop ? Math.min(floor, (k - stop) * (k - stop) * 1800) : 0, bot = Math.min(floor, 0.5 * 2600 * k * k);
  return (
    <g>
      {bot > top ? <path d={`M ${-w / 2} ${top} Q ${-w * 0.8} ${(top + bot) / 2} ${-w * 0.6} ${bot} L ${w * 0.6} ${bot} Q ${w * 0.8} ${(top + bot) / 2} ${w / 2} ${top} Z`} fill={C16.rice} /> : null}
      {Array.from({length: 18}).map((_, i) => {
        const y = top + ((i / 18 + k * 2.3) % 1) * (bot - top);
        return bot > top ? <path key={i} d={rrectD(-w * 0.7 + hash(i) * w * 1.4 - 2, y, 4, 6, 1)} fill={C16.riceSh} /> : null;
      })}
    </g>
  );
};
// the heap the rice makes on the ground (grows with v = 0..1)
export const RiceHeap: React.FC<{v: number; w?: number}> = ({v, w = 220}) => (v <= 0 ? null : (
  <g>
    <path d={`M ${-w * 0.5 * Math.sqrt(v)} 0 Q 0 ${-w * 0.42 * v} ${w * 0.5 * Math.sqrt(v)} 0 Z`} fill={C16.rice} />
    {Array.from({length: 10}).map((_, i) => <path key={i} d={rrectD((hash(i, 3) - 0.5) * w * 0.8 * Math.sqrt(v), -hash(i, 5) * w * 0.2 * v, 5, 4, 1)} fill={C16.riceSh} />)}
  </g>
));
// a sailing ship (origin = waterline centre, facing +x); masts 1..3; sails furled
export const SailShip: React.FC<{masts?: number; s?: number; rock?: number; hull?: string}> = ({masts = 3, s = 1, rock = 0, hull = '#3A3440'}) => (
  <g transform={`scale(${s}) rotate(${rock})`}>
    <path d="M -420 -70 L 440 -70 Q 420 30 330 40 L -360 40 Q -420 20 -420 -70 Z" fill={hull} />
    <path d="M -410 -70 L 438 -70 L 436 -54 L -408 -54 Z" fill="#E8DCC0" />
    {Array.from({length: masts}).map((_, i) => {
      const x = (i - (masts - 1) / 2) * 240;
      return (
        <g key={i} transform={`translate(${x} -70)`}>
          <path d={rrectD(-7, -620, 14, 620, 4)} fill={C16.woodDk} />
          {[-560, -420, -280].map((y, j) => <g key={y}><path d={rrectD(-120 + j * 14, y, 240 - j * 28, 10, 4)} fill={C16.woodDk} /><path d={ellipseD(0, y + 14, 110 - j * 12, 14)} fill="#EFE6D0" /></g>)}
        </g>
      );
    })}
    <path d={`M -420 -70 L ${-(masts - 1) * 120} -690 L 440 -70`} stroke="#5E4A3A" strokeWidth={3} fill="none" opacity={0.7} />
  </g>
);
// the pawnshop window: the old uniform on a stand (navy, two gold epaulettes), three brass balls over the frame
export const PawnWindow: React.FC<{w?: number; lit?: number}> = ({w = 520, lit = 1}) => (
  <g>
    <path d={rrectD(-w / 2 - 30, -760, w + 60, 760, 4)} fill={C16.mint} />
    <path d={rrectD(-w / 2, -660, w, 470, 4)} fill={C16.woodDk} />
    <path d={rrectD(-w / 2 + 16, -644, w - 32, 438, 3)} fill={lit > 0.5 ? '#F2D69A' : '#6E7486'} />
    {/* the uniform on a stand */}
    <g transform="translate(0 -230)">
      <path d={rrectD(-6, -220, 12, 220, 3)} fill={C16.woodDk} />
      <path d="M -80 -360 L 80 -360 L 70 -170 L -70 -170 Z" fill={C16.navy} />
      <path d="M -80 -360 L -112 -250 L -92 -240 L -66 -320 Z M 80 -360 L 112 -250 L 92 -240 L 66 -320 Z" fill={C16.navy} />
      <path d={ellipseD(-76, -364, 26, 11)} fill={C16.gold} /><path d={ellipseD(76, -364, 26, 11)} fill={C16.gold} />
      {[-310, -270, -230].map((y) => <path key={y} d={circleD(0, y, 6)} fill={C16.gold} />)}
    </g>
    {/* three brass balls */}
    {[-36, 0, 36].map((x, i) => <path key={i} d={circleD(x, -720 + (i === 1 ? -30 : 0), 18)} fill={C16.brass} />)}
    <path d="M -36 -720 L 0 -750 L 36 -720" stroke={C16.brass} strokeWidth={4} fill="none" />
    <path d={rrectD(-w / 2 + 16, -644, w * 0.3, 438, 3)} fill="#FFFFFF" opacity={0.1} />
  </g>
);
export const Bollard: React.FC = () => <g><path d={rrectD(-24, -90, 48, 90, 10)} fill={C16.ironDk} /><path d={rrectD(-34, -96, 68, 18, 8)} fill={C16.iron} /></g>;
export const Gull16: React.FC<{t: number; s?: number}> = ({t, s = 1}) => { const f = sin(t * 9) * 14; return <path transform={`scale(${s})`} d={`M -30 ${f} Q -15 -8 0 0 Q 15 -8 30 ${f}`} stroke="#F4F1E8" strokeWidth={6} fill="none" strokeLinecap="round" />; };

// ---------- the hill streets ----------
// a painted wooden house with a bay window, sitting on a slope (origin = its downhill ground corner? no: its ground
// centre; slope = px of rise per px to the right: the base is cut to the slope)
const WALLS = [[C16.pink, C16.pinkDk], [C16.mint, C16.mintDk], [C16.butter, C16.butterDk], [C16.white, C16.whiteDk]] as const;
export const BayHouse: React.FC<{w?: number; h?: number; c?: number; slope?: number; lit?: number; seed?: number}> = ({w = 360, h = 760, c = 0, slope = 0, lit = 0, seed = 0}) => {
  const [wall, dk] = WALLS[c % 4], gy = (x: number) => -slope * x; // ground height under x (up is negative)
  const win = lit > 0 ? C16.glassWarm : C16.glass;
  return (
    <g>
      {/* the body, its foot follows the slope */}
      <path d={`M ${-w / 2} ${gy(-w / 2) + 40} L ${-w / 2} ${-h} L ${w / 2} ${-h} L ${w / 2} ${gy(w / 2) + 40} Z`} fill={wall} />
      {Array.from({length: Math.floor(h / 30)}).map((_, i) => <path key={i} d={`M ${-w / 2} ${-h + 22 + i * 30} L ${w / 2} ${-h + 22 + i * 30}`} stroke={dk} strokeWidth={2.5} opacity={0.6} />)}
      {/* the cornice and the flat roof line */}
      <path d={rrectD(-w / 2 - 18, -h - 40, w + 36, 44, 4)} fill={C16.trim} />
      {Array.from({length: 7}).map((_, i) => <path key={i} d={rrectD(-w / 2 + 6 + i * ((w - 12) / 6) - 7, -h - 2, 14, 18, 2)} fill={C16.trim} />)}
      {/* the bay window (two floors), sticking out: three faces */}
      {[0, 1].map((f) => (
        <g key={f} transform={`translate(${-w * 0.12} ${-h + 120 + f * 260})`}>
          <path d="M -110 0 L 110 0 L 90 190 L -90 190 Z" fill={dk} />
          <path d="M -110 0 L -60 -10 L 60 -10 L 110 0 L 110 8 L -110 8 Z" fill={C16.trim} />
          {[-80, 0, 80].map((x, i) => <path key={x} d={rrectD(x - (i === 1 ? 32 : 22), 24, i === 1 ? 64 : 44, 140, 4)} fill={(seed + f + i) % 3 === 0 && lit > 0 ? C16.glassWarm : win} />)}
          <path d="M -110 190 L 110 190" stroke={C16.trim} strokeWidth={10} />
        </g>
      ))}
      {/* a side window and the door with its steps */}
      <path d={rrectD(w * 0.22, -h + 160, 64, 130, 4)} fill={C16.trim} /><path d={rrectD(w * 0.22 + 6, -h + 166, 52, 118, 3)} fill={win} />
      <g transform={`translate(${w * 0.28} ${gy(w * 0.28)})`}>
        <path d={rrectD(-40, -250, 80, 250, 3)} fill={C16.trim} /><path d={rrectD(-32, -242, 64, 242, 2)} fill={seed % 2 ? '#7E4A3A' : '#4E5E7A'} />
        {[0, 1, 2].map((i) => <path key={i} d={rrectD(-50 - i * 6, -i * 14 + 14, 100 + i * 12, 14, 2)} fill={C16.stoneDk} />)}
      </g>
    </g>
  );
};
// a sloped street (asphalt-less 1860s: packed earth + cobble edge + a pavement), drawn as a band rising to the right by
// slope from x0 to x1, thickness th below the line; tram rails optional
export const SlopeStreet: React.FC<{x0: number; x1: number; slope: number; th?: number; rails?: boolean; c?: string}> = ({x0, x1, slope, th = 900, rails = false, c = '#A8906E'}) => {
  const y = (x: number) => -slope * x;
  return (
    <g>
      <path d={`M ${x0} ${y(x0)} L ${x1} ${y(x1)} L ${x1} ${y(x1) + th} L ${x0} ${y(x0) + th} Z`} fill={c} />
      <path d={`M ${x0} ${y(x0)} L ${x1} ${y(x1)}`} stroke="#C8B08C" strokeWidth={16} />
      {Array.from({length: Math.round((x1 - x0) / 90)}).map((_, i) => <path key={i} d={rrectD(x0 + i * 90, y(x0 + i * 90) + 10, 60, 10, 4)} fill="#8E7858" opacity={0.6} />)}
      {rails ? [30, 70].map((o) => <path key={o} d={`M ${x0} ${y(x0) + o} L ${x1} ${y(x1) + o}`} stroke="#5E6470" strokeWidth={6} />) : null}
    </g>
  );
};
// a horse tram (1860s, horse-drawn, on rails). origin = ground centre of the car; facing -x (downhill to the left).
// brake = 0..1 (the horse sits back), rock = deg (the car pitches after the stop), faces = passengers' looks
export const HorseTram: React.FC<{rock?: number; brake?: number; roll?: number; t?: number; blink?: number; look?: number}> = ({rock = 0, brake = 0, roll = 0, t = 0, blink = 0, look = 0}) => (
  <g>
    {/* the horse, in front (to the left) */}
    <g transform={`translate(-440 0) rotate(${-8 * brake})`}>
      <path d={`M -70 -150 Q -90 -230 -20 -250 L 120 -240 Q 170 -220 160 -150 L 120 -140 L -50 -140 Z`} fill="#8E5E3E" />
      {[[-50, 1], [-20, -1], [100, 1], [130, -1]].map(([x, s], i) => <path key={i} d={`M ${x} -150 L ${x + 6 * s * Math.sin(roll * 0.01 + i)} -4`} stroke="#6E4630" strokeWidth={18} strokeLinecap="round" />)}
      {/* neck + head, pulled back on the brake */}
      <g transform={`translate(-40 -230) rotate(${-25 * brake})`}>
        <path d="M 0 0 Q -50 -80 -100 -90 L -130 -60 Q -100 -40 -50 20 Z" fill="#8E5E3E" />
        <path d={ellipseD(-110, -76, 38, 24)} fill="#8E5E3E" />
        <path d={`M -96 -96 l -6 -20 l 14 12 Z`} fill="#6E4630" />
        <path d={circleD(-104, -84, 7)} fill="#FFF8EC" /><path d={circleD(-104 + 2 * look, -84, 3.5)} fill="#1E1A2A" />
        {blink > 0 ? <path d={rrectD(-112, -92, 16, 16 * blink, 6)} fill="#8E5E3E" /> : null}
        <path d="M -40 -60 Q -20 -70 0 -40" stroke="#3A2A20" strokeWidth={12} fill="none" />
      </g>
      <path d="M 150 -170 Q 200 -150 190 -90" stroke="#3A2A20" strokeWidth={14} fill="none" strokeLinecap="round" />
    </g>
    {/* shafts */}
    <path d="M -330 -150 L -240 -140" stroke={C16.woodDk} strokeWidth={10} />
    {/* the car */}
    <g transform={`rotate(${rock} 0 -20)`}>
      <path d={rrectD(-260, -470, 520, 380, 14)} fill="#B8423A" />
      <path d={rrectD(-280, -500, 560, 40, 16)} fill="#E8DCC0" />
      <path d={rrectD(-250, -440, 500, 150, 6)} fill="#E8DCC0" />
      {[-185, -60, 65, 190].map((x, i) => <path key={x} d={rrectD(x - 52, -430, 104, 130, 4)} fill={C16.glass} />)}
      {[-185, -60, 65, 190].map((x, i) => (
        <g key={`p${x}`} transform={`translate(${x} -340)`}>
          <path d={circleD(0, 0, 30)} fill={['#C68E6A', '#A86F4A', '#E2B48E', '#8E5A3C'][i]} />
          <path d={`M -30 -6 Q 0 -44 30 -6 Z`} fill={['#3A2A22', '#1A1418', '#B5562E', '#E8E4DC'][i]} />
          <path d={circleD(-10 + 4 * look, 0, 4)} fill="#1E1A2A" /><path d={circleD(10 + 4 * look, 0, 4)} fill="#1E1A2A" />
        </g>
      ))}
      <path d={rrectD(-250, -270, 500, 140, 4)} fill="#9A3A32" />
      <path d={`M -250 -200 L 250 -200`} stroke="#E8B88E" strokeWidth={6} opacity={0.6} />
    </g>
    {/* wheels + the bolt Vik checks (front wheel) */}
    {[-170, 170].map((x) => (
      <g key={x} transform={`translate(${x} -48)`}>
        <path d={circleD(0, 0, 48)} fill={C16.ironDk} /><path d={circleD(0, 0, 36)} fill={C16.iron} />
        {Array.from({length: 4}).map((_, i) => <path key={i} d={`M 0 0 L ${cos(roll * 0.03 + i * 1.57) * 34} ${sin(roll * 0.03 + i * 1.57) * 34}`} stroke={C16.ironLt} strokeWidth={6} />)}
        <path d={circleD(0, 0, 9)} fill={C16.brass} />
      </g>
    ))}
  </g>
);
// the hat stall: a rack of hats and loose feathers in a jar (one long ostrich feather)
export const HatStall: React.FC<{taken?: number}> = ({taken = 0}) => (
  <g>
    <path d={rrectD(-170, -260, 340, 260, 4)} fill={C16.woodDk} />
    <path d={rrectD(-200, -300, 400, 46, 6)} fill={C16.pink} />
    {[-110, -20, 70].map((x, i) => <g key={x} transform={`translate(${x} -300)`}><path d={ellipseD(0, 0, 46, 10)} fill={['#5E4A3A', '#3A4A5E', '#7E5A3A'][i]} /><path d={rrectD(-28, -46, 56, 46, 10)} fill={['#5E4A3A', '#3A4A5E', '#7E5A3A'][i]} /></g>)}
    <g transform="translate(130 -300)">
      <path d="M -24 0 L 24 0 L 18 -60 L -18 -60 Z" fill={C16.glass} />
      {[-12, 6].map((x, i) => <g key={x} transform={`translate(${x} -50) rotate(${-14 + i * 22})`}><Feather l={130} /></g>)}
      {taken < 1 ? <g transform="translate(0 -50) rotate(4)"><Feather l={220} /></g> : null}
    </g>
  </g>
);
// the ostrich feather: a spine from (0,0) up (origin = its quill), bend = deg of bend along the length (spring), gold tip
export const Feather: React.FC<{l?: number; bend?: number; w?: number}> = ({l = 220, bend = 0, w = 1}) => {
  const n = 7, pts: P[] = [[0, 0]];
  let a = 0;
  for (let i = 1; i <= n; i++) { a += ((bend * Math.PI) / 180) * (i / n) * 0.45; const pr = pts[i - 1]; pts.push([pr[0] + sin(a) * (l / n), pr[1] - cos(a) * (l / n)]); }
  const fr = 26 * w;
  return (
    <g>
      {pts.slice(1).map((p, i) => {
        const k = (i + 1) / n, r = fr * (0.5 + 0.7 * Math.sin(Math.PI * Math.min(1, k * 1.15)));
        return <path key={i} d={ellipseD(p[0], p[1], r, r * 0.66)} fill={k > 0.86 ? C16.gold : '#F6F0E6'} />;
      })}
      <path d={`M ${pts.map((p) => `${p[0]} ${p[1]}`).join(' L ')}`} stroke="#D8D0C0" strokeWidth={3} fill="none" />
    </g>
  );
};
// a measuring stick / walking stick (origin = top / knob)
export const Stick: React.FC<{l?: number}> = ({l = 300}) => <g><path d={`M 0 0 L 0 ${l}`} stroke="#3A2A20" strokeWidth={9} strokeLinecap="round" /><path d={circleD(0, 0, 12)} fill={C16.silver} /></g>;
// a pothole and its fill (k = 0 hole, 1 filled)
export const Pothole: React.FC<{k?: number}> = ({k = 0}) => <g><path d={ellipseD(0, 0, 70, 14)} fill="#6E5A44" /><path d={ellipseD(0, -2, 70 * Math.min(1, k), 12 * Math.min(1, k))} fill="#B8A07A" /></g>;
export const Shovel: React.FC = () => <g><path d="M 0 0 L 0 200" stroke={C16.woodDk} strokeWidth={8} /><path d="M -22 200 L 22 200 L 16 250 Q 0 262 -16 250 Z" fill={C16.ironLt} /></g>;
// a tiny tabletop press (the attic): a = crank angle
export const ToyPress: React.FC<{a?: number}> = ({a = 0}) => (
  <g>
    <path d={rrectD(-80, -24, 160, 24, 3)} fill={C16.ironDk} />
    <path d="M -60 -24 L -50 -150 L 50 -150 L 60 -24 Z" fill={C16.iron} />
    <path d={rrectD(-50, -90, 100, 18, 3)} fill={C16.ironLt} />
    <g transform="translate(70 -110)"><path d={circleD(0, 0, 36)} fill="none" stroke={C16.iron} strokeWidth={8} /><path d={`M 0 0 L ${cos(a) * 36} ${sin(a) * 36}`} stroke={C16.iron} strokeWidth={6} /><path d={circleD(cos(a) * 36, sin(a) * 36, 7)} fill={C16.woodDk} /></g>
  </g>
);
// the attic: slanted ceiling, one small round window (light), drying notes pegged on a string
export const Attic: React.FC<{notes?: number; t?: number}> = ({notes = 4, t = 0}) => (
  <g>
    <path d="M -1800 0 L -1800 -1100 L 0 -1700 L 1800 -1100 L 1800 0 Z" fill="#C9A87E" />
    {Array.from({length: 14}).map((_, i) => <path key={i} d={`M ${-1800 + i * 260} ${-1100 - Math.min(i, 14 - i) * 80} L ${-1800 + i * 260} 0`} stroke="#A88A62" strokeWidth={8} opacity={0.5} />)}
    <g transform="translate(320 -900)"><path d={circleD(0, 0, 120)} fill={C16.woodDk} /><path d={circleD(0, 0, 100)} fill="#FFF0C8" /><path d="M -100 0 L 100 0 M 0 -100 L 0 100" stroke={C16.woodDk} strokeWidth={10} /></g>
    <path d="M -700 -700 Q -300 -660 100 -700" stroke="#5E4A3A" strokeWidth={3} fill="none" />
    {Array.from({length: notes}).map((_, i) => <g key={i} transform={`translate(${-600 + i * 160} ${-690 + 6 * Math.sin(i)}) rotate(${3 * sin(t + i)})`}><path d={rrectD(-6, -10, 12, 20, 2)} fill={C16.woodLt} /><g transform="translate(0 40)"><Note w={120} /></g></g>)}
    <path d={rrectD(-1800, -40, 3600, 40, 0)} fill="#8E6E4E" />
  </g>
);

// ---------- the café street (evening) ----------
// a café front: wall, the door at the left, the big window (interior drawn BEHIND it by the scene, through the hole),
// an awning; owner's name panel is plain colour (no lettering). origin = ground centre. hole = window rect in local coords
export const CAFE = {w: 1100, win: {x0: -300, x1: 470, y0: -720, y1: -45}, door: {x0: -480, x1: -340, y1: -420}};
export const CafeFront: React.FC<{c?: number; lit?: number; door?: number; awn?: string; w?: number}> = ({c = 0, lit = 1, door = 0, awn = '#2E6E5E', w = CAFE.w}) => {
  const [wall, dk] = WALLS[c % 4], W2 = w / 2, wn = CAFE.win, dr = CAFE.door;
  // the wall with the window cut out (evenodd), so the interior plane shows through
  const wallD = `M ${-W2} 0 L ${-W2} -1000 L ${W2} -1000 L ${W2} 0 Z M ${wn.x0} ${wn.y0} L ${wn.x0} ${wn.y1} L ${wn.x1} ${wn.y1} L ${wn.x1} ${wn.y0} Z`;
  return (
    <g>
      <path d={wallD} fill={wall} fillRule="evenodd" />
      {Array.from({length: 33}).map((_, i) => {
        const y = -985 + i * 30;
        return y > wn.y0 && y < wn.y1 ? <g key={i}><path d={`M ${-W2} ${y} L ${wn.x0} ${y}`} stroke={dk} strokeWidth={2.5} opacity={0.6} /><path d={`M ${wn.x1} ${y} L ${W2} ${y}`} stroke={dk} strokeWidth={2.5} opacity={0.6} /></g> : <path key={i} d={`M ${-W2} ${y} L ${W2} ${y}`} stroke={dk} strokeWidth={2.5} opacity={0.6} />;
      })}
      {/* window frame + mullions */}
      <path d={`M ${wn.x0 - 16} ${wn.y0 - 16} L ${wn.x1 + 16} ${wn.y0 - 16} L ${wn.x1 + 16} ${wn.y1 + 16} L ${wn.x0 - 16} ${wn.y1 + 16} Z M ${wn.x0} ${wn.y0} L ${wn.x0} ${wn.y1} L ${wn.x1} ${wn.y1} L ${wn.x1} ${wn.y0} Z`} fill={C16.trim} fillRule="evenodd" />
      <path d={`M ${wn.x0} ${wn.y1 + 16} L ${wn.x1} ${wn.y1 + 16}`} stroke={C16.woodDk} strokeWidth={26} />
      {/* the door with a small window and a bell */}
      <path d={rrectD(dr.x0 - 12, dr.y1 - 12, dr.x1 - dr.x0 + 24, -dr.y1 + 12, 3)} fill={C16.trim} />
      <path d={rrectD(dr.x0, dr.y1, dr.x1 - dr.x0, -dr.y1, 2)} fill={lit > 0.5 ? '#F2C878' : '#3A3440'} />
      <g transform={`translate(${dr.x0} 0) scale(${cos(door * 1.3)} 1)`}>
        <path d={rrectD(0, dr.y1, dr.x1 - dr.x0, -dr.y1, 2)} fill="#5E3A2E" />
        <path d={rrectD(18, dr.y1 + 24, dr.x1 - dr.x0 - 36, 140, 3)} fill={lit > 0.5 ? C16.glassWarm : C16.glassNight} />
        <path d={circleD(dr.x1 - dr.x0 - 20, dr.y1 * 0.46, 8)} fill={C16.brass} />
      </g>
      {/* the awning (scalloped) and a plain name panel */}
      <path d={`M ${-W2 + 20} -820 L ${W2 - 20} -820 L ${W2 - 60} -740 ${Array.from({length: 10}).map((_, i) => `Q ${W2 - 60 - (i + 0.5) * ((w - 120) / 10)} -700 ${W2 - 60 - (i + 1) * ((w - 120) / 10)} -740`).join(' ')} Z`} fill={awn} />
      {Array.from({length: 6}).map((_, i) => <path key={i} d={`M ${-W2 + 60 + i * ((w - 120) / 5)} -820 L ${-W2 + 60 + i * ((w - 120) / 5) - 20} -742`} stroke="#F8F2E6" strokeWidth={18} opacity={0.6} />)}
      <path d={rrectD(-W2 + 80, -960, w - 160, 100, 6)} fill={C16.woodDk} />
      <path d={rrectD(-W2 + 96, -944, w - 192, 68, 4)} fill={dk} />
      {/* step */}
      <path d={rrectD(dr.x0 - 30, -12, dr.x1 - dr.x0 + 60, 12, 2)} fill={C16.stoneDk} />
    </g>
  );
};
// the glass of the café window (drawn OVER the interior): a reflection streak; dark = night tint
export const CafeGlass: React.FC<{k?: number; warm?: number; day?: number}> = ({k = 1, warm = 0, day = 0}) => {
  const wn = CAFE.win;
  return (
    <g>
      <path d={rrectD(wn.x0, wn.y0, wn.x1 - wn.x0, wn.y1 - wn.y0, 0)} fill={warm > 0.5 ? '#FFD890' : '#CFE0EA'} opacity={0.08 * k} />
      {day > 0 ? <path d={rrectD(wn.x0, wn.y0, wn.x1 - wn.x0, (wn.y1 - wn.y0) * 0.42, 0)} fill="#BFE0F4" opacity={0.32 * day} /> : null}
      {warm > 0 ? <path d={rrectD(wn.x0, wn.y0, wn.x1 - wn.x0, wn.y1 - wn.y0, 0)} fill="#FFB24A" opacity={0.1 * warm} /> : null}
      <path d={`M ${wn.x0 + 40} ${wn.y0} L ${wn.x0 + 150} ${wn.y0} L ${wn.x0 + 40} ${wn.y0 + 200} Z`} fill="#FFFFFF" opacity={0.14 * k + 0.2 * day} />
      <path d={`M ${wn.x1 - 160} ${wn.y1} L ${wn.x1 - 60} ${wn.y1} L ${wn.x1} ${wn.y1 - 120} L ${wn.x1} ${wn.y1 - 40} Z`} fill="#FFFFFF" opacity={0.1 * k + 0.15 * day} />
    </g>
  );
};
// the café inside (seen through the window): back wall, shelf, lamps, the counter on the left with the till
export const CafeBack: React.FC<{lit?: number; full?: number}> = ({lit = 1, full = 0}) => (
  <g>
    <path d={rrectD(-1200, -1300, 2400, 1300, 0)} fill={lit > 0.5 ? '#E8C890' : '#8A7A6A'} />
    <path d={rrectD(-1200, -360, 2400, 360, 0)} fill={C16.wood} />
    {/* shelves on brackets, low on the back wall, with jars on them */}
    {[-520, 520].map((x) => <g key={x}><path d={rrectD(x - 150, -560, 300, 22, 4)} fill={C16.woodDk} /><path d={`M ${x - 120} -538 l 0 40 l 30 -40 Z M ${x + 120} -538 l 0 40 l -30 -40 Z`} fill={C16.woodDk} /></g>)}
    {[-600, -540, -470, 450, 520, 590].map((x, i) => <path key={x} d={rrectD(x - 18, -620, 36, 60, 6)} fill={['#7E4A3A', '#E8DCC0', '#3E6E5E'][i % 3]} />)}
    {/* pendant lamps: a cord from the ceiling, a brass shade, a lit bulb and its glow */}
    {[-260, 240].map((x) => <g key={x} transform={`translate(${x} -760)`}><path d="M 0 -560 L 0 -40" stroke={C16.ink} strokeWidth={4} /><path d={ellipseD(0, 70, 120 * lit, 60 * lit)} fill="#FFE6A8" opacity={0.35 * lit} /><path d="M -50 0 Q -46 -40 0 -44 Q 46 -40 50 0 Z" fill={C16.brass} /><path d={rrectD(-8, -52, 16, 12, 3)} fill={C16.ironDk} /><path d={ellipseD(0, 4, 16, 12)} fill={lit > 0.5 ? '#FFF2C8' : '#B8B0A0'} /></g>)}
  </g>
);
// the counter + till (the till drawer opens a little each time coins go in). origin = ground centre of the counter
export const CafeCounter: React.FC<{w?: number; open?: number; coins?: number}> = ({w = 420, open = 0, coins = 0}) => (
  <g>
    <path d={rrectD(-w / 2, -280, w, 280, 4)} fill={C16.woodDk} />
    <path d={rrectD(-w / 2 - 14, -300, w + 28, 26, 4)} fill={C16.woodLt} />
    <g transform="translate(0 -300)">
      <path d="M -80 0 L 80 0 L 70 -110 L -70 -110 Z" fill={C16.brass} />
      <path d={rrectD(-60, -100, 120, 40, 4)} fill="#E8DCC0" />
      {[-40, -12, 16, 44].map((x) => <path key={x} d={circleD(x, -40, 9)} fill={C16.iron} />)}
      {/* the drawer, open toward the camera, with coins (silver and copper: gold is the Emperor's) */}
      <path d={rrectD(-74, -10 + 30 * open, 148, 24, 3)} fill={C16.woodDk} />
      {Array.from({length: Math.min(30, coins)}).map((_, i) => <path key={i} d={ellipseD(-60 + (i % 10) * 13, 6 + 30 * open - Math.floor(i / 10) * 5, 9, 4)} fill={i % 3 ? C16.silver : C16.copper} />)}
    </g>
  </g>
);
// a café table with a cloth, a chair (up = legs-up on the table), one bowl, one candle (origin = ground centre)
export const CafeTable: React.FC<{up?: number; bowl?: boolean; candle?: number; t?: number; steam?: number}> = ({up = 0, bowl = false, candle = 0, t = 0, steam = 0}) => (
  <g>
    <path d={rrectD(-8, -200, 16, 200, 4)} fill={C16.woodDk} />
    <path d={rrectD(-70, -12, 140, 12, 4)} fill={C16.woodDk} />
    <path d={ellipseD(0, -206, 130, 20)} fill="#F4EEDC" />
    <path d={`M -130 -206 L -126 -150 Q 0 -140 126 -150 L 130 -206 Z`} fill="#F4EEDC" />
    {up > 0 ? <g transform="translate(96 -322) rotate(180)"><Chair /></g> : null}
    {bowl ? <g transform="translate(-30 -222)"><path d="M -34 0 Q 0 30 34 0 Z" fill="#E8DCC0" /><path d={ellipseD(0, 0, 34, 7)} fill="#C98E5A" />{steam > 0 ? [0, 1, 2].map((i) => <path key={i} d={`M ${-12 + i * 12} -8 q 8 -20 0 -40`} stroke="#FFFFFF" strokeWidth={4} fill="none" opacity={0.4 * steam} transform={`translate(${3 * sin(t * 3 + i)} 0)`} />) : null}</g> : null}
    {candle > 0 ? <g transform="translate(50 -222)"><path d={rrectD(-8, -50, 16, 50, 3)} fill={C16.candle} /><path d={`M 0 -50 q ${-6 + 3 * sin(t * 11)} -14 0 -30 q 6 16 0 30 Z`} fill="#FFC24A" /></g> : null}
  </g>
);
// a café chair, side on; up = upside down (seat on the table)
export const Chair: React.FC<{up?: boolean}> = ({up = false}) => (
  <g transform={up ? 'scale(1 -1) translate(0 90)' : undefined}>
    <path d="M -40 -110 L 40 -110 L 40 -96 L -40 -96 Z" fill={C16.woodDk} />
    <path d="M -36 -96 L -40 0 M 36 -96 L 40 0" stroke={C16.woodDk} strokeWidth={8} />
    <path d="M -36 -110 L -40 -230" stroke={C16.woodDk} strokeWidth={8} /><path d="M -40 -220 L -40 -180" stroke={C16.woodDk} strokeWidth={18} />
  </g>
);
export const CHAIR_GRIP: [number, number] = [-40, -200];
export const ChairAt: React.FC<{g: [number, number]; a?: number}> = ({g, a = 0}) => (
  <g transform={`translate(${g[0]} ${g[1]}) rotate(${a}) translate(${-CHAIR_GRIP[0]} ${-CHAIR_GRIP[1]})`}><Chair /></g>
);
// a spoon, grip at the origin, bowl along +y (down the hand)
export const Spoon16: React.FC<{full?: number}> = ({full = 0}) => (
  <g><path d="M -3 -14 L 3 -14 L 3 30 L -3 30 Z" fill={C16.silver} /><path d={ellipseD(0, 40, 9, 13)} fill={C16.silver} />{full > 0 ? <path d={ellipseD(0, 40, 6, 9)} fill="#C98E5A" opacity={full} /> : null}</g>
);
export const Lantern16: React.FC<{t?: number; s?: number}> = ({t = 0, s = 1}) => (
  <g transform={`scale(${s})`}><path d={rrectD(-24, -70, 48, 70, 6)} fill={C16.ironDk} /><path d={rrectD(-18, -62, 36, 54, 4)} fill="#FFD27A" opacity={0.85 + 0.1 * sin(t * 9)} /><path d="M -28 -70 L 0 -90 L 28 -70 Z" fill={C16.ironDk} /></g>
);
export const StreetLamp: React.FC<{t?: number; on?: number}> = ({t = 0, on = 1}) => (
  <g><path d={rrectD(-8, -620, 16, 620, 4)} fill={C16.ironDk} /><path d={rrectD(-20, -40, 40, 40, 4)} fill={C16.ironDk} /><g transform="translate(0 -620)">{on > 0 ? <path d={circleD(0, -40, 70)} fill="#FFD27A" opacity={0.18 * on} /> : null}<path d={`M -30 0 L 30 0 L 22 -70 L -22 -70 Z`} fill={on > 0 ? '#FFD27A' : '#8A8E96'} /><path d="M -36 -70 L 0 -100 L 36 -70 Z" fill={C16.ironDk} /></g></g>
);
// a plain shop door (for the three refusals): c = wall colour index, open = 0..1
export const ShopDoor16: React.FC<{c?: number; open?: number; w?: number; win?: React.ReactNode}> = ({c = 0, open = 0, w = 560, win}) => {
  const [wall, dk] = WALLS[c % 4];
  return (
    <g>
      <path d={rrectD(-w / 2, -980, w, 980, 3)} fill={wall} />
      {Array.from({length: 32}).map((_, i) => <path key={i} d={`M ${-w / 2} ${-960 + i * 30} L ${w / 2} ${-960 + i * 30}`} stroke={dk} strokeWidth={2.5} opacity={0.6} />)}
      <path d={rrectD(-100, -470, 200, 470, 3)} fill={C16.trim} />
      <path d={rrectD(-86, -456, 172, 456, 2)} fill="#3A3440" />
      <g transform={`translate(-86 0) scale(${cos(open * 1.25)} 1)`}><path d={rrectD(0, -456, 172, 456, 2)} fill={['#5E3A2E', '#2E4E5E', '#4E3A5E', '#3E5E3E'][c % 4]} /><path d={rrectD(24, -420, 124, 140, 3)} fill={C16.glassWarm} /><path d={circleD(150, -220, 8)} fill={C16.brass} /></g>
      {win ?? <g transform="translate(180 -560)"><path d={rrectD(-60, -120, 120, 240, 4)} fill={C16.trim} /><path d={rrectD(-50, -110, 100, 220, 3)} fill={C16.glassWarm} /></g>}
      <path d={rrectD(-130, -12, 260, 12, 2)} fill={C16.stoneDk} />
    </g>
  );
};

// ---------- the cell and the square ----------
export const CellWall: React.FC<{w?: number}> = ({w = 3000}) => (
  <g>
    <path d={rrectD(-w / 2, -1500, w, 1500, 0)} fill={C16.cell} />
    {Array.from({length: 12}).flatMap((_, r) => Array.from({length: 14}).map((__, i) => <path key={`${r}${i}`} d={rrectD(-w / 2 + i * 220 + (r % 2) * 110, -1480 + r * 120, 210, 110, 4)} fill={(r + i) % 3 ? C16.cell : '#80828A'} />))}
    {/* the high barred window (the beam comes from it) */}
    <g transform="translate(260 -1120)"><path d={rrectD(-130, -110, 260, 220, 4)} fill={C16.cellDk} /><path d={rrectD(-110, -90, 220, 180, 3)} fill="#E8EEF4" />{[-60, 0, 60].map((x) => <path key={x} d={`M ${x} -90 L ${x} 90`} stroke={C16.ironDk} strokeWidth={12} />)}</g>
    <path d={rrectD(-w / 2, -60, w, 60, 0)} fill={C16.cellDk} />
  </g>
);
// the beam of light from the window: a gradient band that fades to nothing (never a flat box)
export const Beam: React.FC<{id: string; from: P; to: P; w0?: number; w1?: number; o?: number; c?: string}> = ({id, from, to, w0 = 200, w1 = 420, o = 0.35, c = '#FFF4D8'}) => {
  const dx = to[0] - from[0], dy = to[1] - from[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  return (
    <g>
      <defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]}><stop offset="0" stopColor={c} stopOpacity={o} /><stop offset="1" stopColor={c} stopOpacity={0} /></linearGradient></defs>
      <path d={`M ${from[0] + nx * w0 / 2} ${from[1] + ny * w0 / 2} L ${to[0] + nx * w1 / 2} ${to[1] + ny * w1 / 2} L ${to[0] - nx * w1 / 2} ${to[1] - ny * w1 / 2} L ${from[0] - nx * w0 / 2} ${from[1] - ny * w0 / 2} Z`} fill={`url(#${id})`} />
    </g>
  );
};
// the cell door: iron bars in a frame, swings open (0..1), a ring of keys in the lock
export const CellDoor: React.FC<{open?: number; w?: number; h?: number}> = ({open = 0, w = 420, h = 860}) => (
  <g>
    <path d={rrectD(-30, -h - 30, w + 60, h + 30, 4)} fill={C16.ironDk} />
    <g transform={`scale(${cos(open * 1.3)} 1)`}>
      <path d={rrectD(0, -h, w, 24, 3)} fill={C16.iron} /><path d={rrectD(0, -h * 0.5, w, 20, 3)} fill={C16.iron} /><path d={rrectD(0, -24, w, 24, 3)} fill={C16.iron} />
      {Array.from({length: 7}).map((_, i) => <path key={i} d={`M ${30 + i * ((w - 60) / 6)} ${-h} L ${30 + i * ((w - 60) / 6)} 0`} stroke={C16.iron} strokeWidth={16} />)}
      <path d={rrectD(w - 70, -h * 0.56, 50, 70, 6)} fill={C16.ironLt} />
      <g transform={`translate(${w - 46} ${-h * 0.5})`}><path d={circleD(0, 20, 18)} fill="none" stroke={C16.brass} strokeWidth={5} /><path d="M 0 36 L 0 80 M 0 80 l 10 0 M 0 70 l 8 0" stroke={C16.brass} strokeWidth={5} /></g>
    </g>
  </g>
);
export const Bunk: React.FC = () => <g><path d={rrectD(-260, -150, 520, 30, 4)} fill={C16.woodDk} /><path d={rrectD(-250, -170, 500, 24, 6)} fill="#9A8E7E" /><path d="M -240 -120 L -240 0 M 240 -120 L 240 0" stroke={C16.woodDk} strokeWidth={14} /></g>;
export const SmallTable: React.FC<{coin?: boolean; bread?: number}> = ({coin = false, bread = 0}) => (
  <g>
    <path d={rrectD(-120, -210, 240, 24, 4)} fill={C16.woodDk} /><path d="M -100 -186 L -100 0 M 100 -186 L 100 0" stroke={C16.woodDk} strokeWidth={12} />
    {coin ? <path d={ellipseD(60, -214, 14, 5)} fill={C16.silver} /> : null}
    {bread > 0 ? <path d={ellipseD(-50, -222, 40 * bread, 18 * bread)} fill="#D8A868" /> : null}
  </g>
);
export const Mouse: React.FC<{t?: number; eat?: number}> = ({t = 0, eat = 0}) => (
  <g>
    <path d={ellipseD(0, -16, 30, 16)} fill="#8E8A92" />
    <path d={circleD(26, -22, 12)} fill="#8E8A92" /><path d={circleD(22, -34, 8)} fill="#B8A8B0" />
    <path d={circleD(34, -24, 2.5)} fill="#1E1A2A" />
    <path d={`M -28 -14 Q -60 ${-10 + 8 * sin(t * 6)} -76 -30`} stroke="#8E8A92" strokeWidth={4} fill="none" strokeLinecap="round" />
    {eat > 0 ? <path d={ellipseD(42, -18 + 2 * sin(t * 20), 8, 6)} fill="#D8A868" /> : null}
  </g>
);
// stone square front: the police station (columns, steps, the door opening onto the square)
export const Station: React.FC<{door?: number; w?: number}> = ({door = 0, w = 1600}) => (
  <g>
    <path d={rrectD(-w / 2, -1200, w, 1200, 0)} fill={C16.stone} />
    {[-600, -300, 300, 600].map((x) => <g key={x}><path d={rrectD(x - 50, -1000, 100, 1000, 4)} fill="#D8D2C8" /><path d={rrectD(x - 64, -1030, 128, 40, 4)} fill="#E8E2D8" /></g>)}
    <path d={`M ${-w / 2 - 40} -1200 L 0 -1420 L ${w / 2 + 40} -1200 Z`} fill="#D8D2C8" />
    <path d={rrectD(-170, -620, 340, 620, 4)} fill="#3A3440" />
    <g transform={`translate(-150 0) scale(${cos(door * 1.3)} 1)`}><path d={rrectD(0, -600, 300, 600, 3)} fill={C16.woodDk} /></g>
    {[0, 1, 2].map((i) => <path key={i} d={rrectD(-w / 2 + i * 30, -i * 20 + 0, w - i * 60, 20, 2)} fill={C16.stoneDk} transform="translate(0 -20)" />)}
  </g>
);
// ---------- Norton's room (scene 6): bed, the hat on a peg, five coins on the table ----------
export const BareRoom: React.FC<{coins?: number}> = ({coins = 5}) => (
  <g>
    <path d={rrectD(-1600, -1400, 3200, 1400, 0)} fill="#D8CCB8" />
    <path d={rrectD(-1600, -200, 3200, 200, 0)} fill="#A88E6E" />
    <g transform="translate(320 -820)"><path d={rrectD(-180, -220, 360, 400, 4)} fill={C16.woodDk} /><path d={rrectD(-160, -200, 320, 360, 3)} fill="#F4E8D8" /><path d="M 0 -200 L 0 160 M -160 -20 L 160 -20" stroke={C16.woodDk} strokeWidth={10} /></g>
    <g transform="translate(60 0)"><path d={rrectD(-170, -300, 340, 24, 4)} fill={C16.woodDk} /><path d="M -150 -280 L -150 0 M 150 -280 L 150 0" stroke={C16.woodDk} strokeWidth={14} />
      {Array.from({length: coins}).map((_, i) => <g key={i}><path d={ellipseD(-70 + i * 34, -306 - (i === 2 ? 12 : 0), 15, 6)} fill={i % 2 ? '#B8BCC4' : '#C88A5A'} /><path d={ellipseD(-70 + i * 34, -309 - (i === 2 ? 12 : 0), 15, 6)} fill={i % 2 ? '#D8DCE4' : '#E0A070'} /></g>)}</g>
  </g>
);
export const Bed: React.FC = () => <g><path d={rrectD(-300, -170, 600, 40, 6)} fill="#E8E0D0" /><path d={rrectD(-320, -140, 640, 30, 4)} fill={C16.woodDk} /><path d={rrectD(-320, -320, 30, 320, 4)} fill={C16.woodDk} /><path d="M -300 -110 L -300 0 M 300 -110 L 300 0" stroke={C16.woodDk} strokeWidth={14} /><path d={ellipseD(-230, -186, 60, 22)} fill="#F4F0E6" /></g>;
export const Peg: React.FC<{hat?: boolean}> = ({hat = true}) => <g><path d={rrectD(-6, -10, 40, 10, 4)} fill={C16.woodDk} />{hat ? <g transform="translate(20 -8)"><BeaverHat s={0.9} feather={0} /></g> : null}</g>;
// the tall beaver hat with the ostrich feather (origin = the brim's centre; drawn standing up). feather = bend deg
export const BeaverHat: React.FC<{s?: number; feather?: number; plume?: boolean}> = ({s = 1, feather = 0, plume = true}) => (
  <g transform={`scale(${s})`}>
    <path d={ellipseD(0, 0, 80, 14)} fill={C16.navyDk} />
    <path d="M -46 0 L -52 -130 Q 0 -140 52 -130 L 46 0 Z" fill="#2A2A36" />
    <path d={rrectD(-48, -30, 96, 18, 3)} fill={C16.navy} />
    <path d={circleD(30, -30, 9)} fill={C16.gold} />
    {plume ? <g transform="translate(30 -36) rotate(14)"><Feather l={190} bend={feather} w={0.9} /></g> : null}
  </g>
);
export const Cushion: React.FC = () => <g><path d={`M -150 -10 Q -160 -70 -120 -80 L 120 -80 Q 160 -70 150 -10 Q 0 10 -150 -10 Z`} fill={C16.cushion} />{[-140, 140].map((x) => <path key={x} d={`M ${x} -44 l ${x > 0 ? 20 : -20} 30`} stroke={C16.gold} strokeWidth={8} strokeLinecap="round" />)}</g>;
// a low fog band (soft puffs in rows), drifting; o = opacity 0..1
export const Fog: React.FC<{t: number; w?: number; o?: number; seed?: number}> = ({t, w = 6000, o = 0.6, seed = 0}) => (
  <g opacity={o}>{Array.from({length: 40}).map((_, i) => <path key={i} d={ellipseD(((-w / 2 + i * (w / 40) + t * 30 * (1 + hash(i, seed))) % w) - w / 2 + w / 2 * 0, -60 - hash(i, seed + 1) * 260, 180 + hash(i, seed + 2) * 160, 60 + hash(i, seed + 3) * 40)} fill="#F2F4F6" />)}</g>
);
export const _p16 = {T16};
// the lady's parasol, CLOSED and furled, carried like a cane (origin = the hand grip; it runs down the hand's +y, tip
// at the bottom; hook handle above the hand). a = extra tilt.
export const Parasol: React.FC<{open?: number; a?: number; len?: number}> = ({a = 0, len = 250}) => (
  <g transform={`rotate(${a})`}>
    <path d="M 0 -6 q 0 -30 -18 -30 q -14 0 -14 14" stroke={C16.woodDk} strokeWidth={8} fill="none" strokeLinecap="round" />
    <path d={`M 0 -6 L 0 ${len}`} stroke={C16.woodDk} strokeWidth={6} strokeLinecap="round" />
    <path d={`M -12 30 Q -16 ${len * 0.3} -3 ${len * 0.86} L 3 ${len * 0.86} Q 18 ${len * 0.35} 12 30 Z`} fill="#E8A8BA" />
    <path d={`M -6 40 Q 4 ${len * 0.4} -1 ${len * 0.8}`} stroke="#C8889C" strokeWidth={3} fill="none" />
    <path d={rrectD(-13, 22, 26, 10, 4)} fill="#C8889C" />
  </g>
);
