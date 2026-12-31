// Short #17, Part 4 (SC.s6 59.57 → the loop at SC.loop 75.83). Two hard cuts in, then one take to the end:
//  FERRY (59.57-63.8)  hard cut. The prisoner at the rail, seen only from behind, Alcatraz ahead in the mist (card above).
//  ARCHIVE (63.8-72.3) hard cut. A clerk pulls the drawer PARIS 1925: it comes out long, lit, and empty, except for one
//           red book (1961). "So maybe": he opens it and a paper tower rises; the camera pushes in until the paper tower
//           sits exactly where the real tower sits in scene 1's wide, and it dissolves into it ("the camera goes past it
//           and it is the real tower").
//  STREET (72.3-75.83) = scene 1 run at negative time (s17a, t < PRE): down to the book stall at the tower's foot; Vik
//           sells the red book, takes the SOLD sign, walks to the ladder and climbs it into frame 0's pose.
import React from 'react';
import {Pose} from '../../flatgeo/Rig';
import {P, circleD, rrectD} from '../../flatgeo/style';
import {Cam3, W, H, frameOn, project} from '../camera';
import {gait} from '../gait';
import {Book61, C17P, Island, LampGlow, T17, Tower} from '../props17';
import {Cast16, Prop16, Z, body16, person16} from './kit16';
import {chain, q5, sm} from './motion17';
import {Held, alive, blinks, chestAt, grip, handAt, skinOf, upr} from './h16';
import {R17, TD, TS, TX, camS1, scene1} from './s17a';
import {END, SC, WORDS, clamp01, lerp} from './plan17';

const TT = (w: string, near: number) => WORDS.filter((q) => q.word.toLowerCase().replace(/[^a-z]/g, '') === w).reduce((a, q) => (Math.abs(q.start - near) < Math.abs(a.start - near) ? q : a)).start;
export const ARCH0 = TT('but', 63.91) - 0.1; // the hard cut into the archive
const lens = {mm: 35, h: 260, N: 3.2};
type K6 = [number, number, number, number, number, number]; // t, x, y, d, sy, scale (sx = 0.5)
const spline = (K: K6[], sx = 0.5) => (t: number): Cam3 => {
  const n = K.length;
  let i = 0;
  while (i < n - 2 && t > K[i + 1][0]) i++;
  const a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(n - 1, i + 2)];
  const u = clamp01((t - b[0]) / (c[0] - b[0])), h = c[0] - b[0], out: number[] = [];
  for (let j = 1; j < 6; j++) {
    const f = (q: K6): number => (j === 5 ? Math.log(q[5]) : q[j]);
    const m0 = i === 0 ? 0 : ((f(c) - f(a)) / (c[0] - a[0])) * h, m1 = ((f(d) - f(b)) / Math.max(1e-6, d[0] - b[0])) * h * (i + 2 >= n ? 0 : 1);
    const u2 = u * u, u3 = u2 * u;
    out.push((2 * u3 - 3 * u2 + 1) * f(b) + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * f(c) + (u3 - u2) * m1);
  }
  return {...frameOn({x: out[0], y: out[1], d: out[2]}, {sx: sx * W, sy: out[3] * H, scale: Math.exp(out[4])}, {...lens, focus: out[2]}), dof: 0.5, haze: 0.4, bgDim: 0.08};
};

// =====================================================================================================================
// FERRY
// =====================================================================================================================
const D_P = 112, D_RAIL = 118, RAIL_Y = -300;
const ALC = TT('alcatraz', 63.04), ENDED = TT('ended', 62.6);
const prisoner = (t: number, frame: number) => {
  const al = alive(t, 31);
  const sink = sm(t, ENDED - 0.2, ENDED + 0.4); // his shoulders drop as the sentence lands
  const look = sm(t, ALC - 0.3, ALC + 0.2); // he lifts his head to the island
  const pose: Pose = {
    ...person16('pris', t, frame, 'idle', Math.PI),
    lean: 4 + al.sway + 2 * Math.sin(t * 1.4), pelvis: [10 * Math.sin(t * 0.9), 0], shrug: -4 * sink, headNod: 10 * sink - 12 * look + 1.4 * al.nod,
    headTurn: Math.PI - 0.22 * look + 0.12, lid: blinks(frame, 31),
  };
  const pz = body16('pris', pose);
  const rock = 6 * Math.sin(t * 1.4);
  pz.armL = grip('pris', pz, 0, [58, RAIL_Y + 18 + rock * 0.3], -1, [0.6, 0.6], 'grip', 0, true, 0.45);
  pz.armR = grip('pris', pz, 0, [-58, RAIL_Y + 18 - rock * 0.3], 1, [-0.6, 0.6], 'grip', 0, true, 0.45);
  const ch = chestAt('pris', pz, 0);
  return {pz, ch};
};
const Gull: React.FC<{t: number; s?: number}> = ({t, s = 1}) => { const f = 14 * Math.sin(t * 9); return <path d={`M ${-40 * s} ${f * s} Q ${-20 * s} ${-12 * s} 0 0 Q ${20 * s} ${-12 * s} ${40 * s} ${f * s}`} stroke="#E8EEF4" strokeWidth={7 * s} fill="none" strokeLinecap="round" />; };
const camFerry = spline([
  [SC.s6, 110, -420, D_P, 0.5, 2.0],
  [SC.s6 + 2.1, 40, -440, D_P, 0.5, 2.12],
  [ARCH0, -40, -460, D_P, 0.5, 2.3],
]);
const ferry = (t: number, frame: number): R17 => {
  const p = prisoner(t, frame);
  const rock = 0.8 * Math.sin(t * 1.4);
  const body = (
    <Z>
      <Prop16 x={-700 + 60 * (t - SC.s6)} d={2200} y={-40} name="island" lit={false}><g opacity={0.95} transform={`scale(${1.9 + 0.08 * (t - SC.s6)})`}><Island /></g></Prop16>
      {[0, 1, 2].map((i) => <Prop16 key={i} x={0} d={1400 + i * 900} name={`mist${i}`} lit={false}><path d={rrectD(-9000, -900 - i * 160 + 40 * Math.sin(t * 0.6 + i), 18000, 300, 150)} fill="#C8D4E0" opacity={0.26} /></Prop16>)}
      <Prop16 x={0} d={700} name="sea" lit={false}><path d={rrectD(-12000, -40, 24000, 6000, 0)} fill="#4E6A86" />{Array.from({length: 26}).map((_, i) => <path key={i} d={`M ${-4000 + i * 320 + ((t * 90) % 320)} ${20 + (i % 4) * 60} q 60 -18 120 0`} stroke="#8EA6BE" strokeWidth={9} fill="none" />)}</Prop16>
      {[[-700, -900, 1.6, 0], [-250, -1050, 1.2, 1.7], [350, -820, 1.0, 3.1]].map(([x, y, s, ph], i) => <Prop16 key={i} x={x + 140 * (t - SC.s6)} y={y + 40 * Math.sin(t * 1.1 + ph)} d={600 + 200 * i} name={`gull${i}`} lit={false}><Gull t={t + ph} s={s} /></Prop16>)}
      {/* the wake behind the stern: foam streaks running back toward the island */}
      <Prop16 x={0} d={300} name="wake" lit={false}>{Array.from({length: 14}).map((_, i) => { const u = ((t * 0.55 + i / 14) % 1); return <path key={i} d={`M ${-260 - 420 * u + (i % 3) * 70} ${-10 - 30 * u + (i % 2) * 40} q ${90 - 40 * u} -14 ${180 - 80 * u} 0`} stroke="#DCE6EE" strokeWidth={14 - 8 * u} fill="none" strokeLinecap="round" opacity={0.85 * (1 - u)} />; })}{Array.from({length: 14}).map((_, i) => { const u = ((t * 0.55 + i / 14 + 0.5) % 1); return <path key={'r' + i} d={`M ${260 + 420 * u - (i % 3) * 70} ${-10 - 30 * u + (i % 2) * 40} q ${-90 + 40 * u} -14 ${-180 + 80 * u} 0`} stroke="#DCE6EE" strokeWidth={14 - 8 * u} fill="none" strokeLinecap="round" opacity={0.85 * (1 - u)} />; })}</Prop16>
      {/* the ferry's stern rail and deck */}
      <Prop16 x={0} d={D_RAIL} name="rail" lit={false}>
        <path d={rrectD(-2400, -80, 4800, 400, 0)} fill="#9EA6B0" />
        <path d={rrectD(-2400, RAIL_Y - 14, 4800, 28, 10)} fill="#6E7682" />
        <path d={rrectD(-2400, RAIL_Y + 120, 4800, 12, 6)} fill="#6E7682" />
        {Array.from({length: 17}).map((_, i) => <path key={i} d={rrectD(-2400 + i * 300 - 9, RAIL_Y, 18, -RAIL_Y - 80, 6)} fill="#6E7682" />)}
      </Prop16>
      <Prop16 x={0} d={D_P - 30} name="deck" lit={false}><path d={rrectD(-3000, -10, 6000, 900, 0)} fill="#B8BEC6" />{Array.from({length: 18}).map((_, i) => <path key={i} d={rrectD(-3000 + i * 340, -10, 8, 900, 2)} fill="#A4AAB4" />)}</Prop16>
      <Cast16 look="pris" x={0} d={D_P} name="pris" pose={p.pz} ready mid={
        <g transform={`translate(0 ${p.ch[1] - 30})`}>
          {/* his prison number on the back of the jacket */}
          <path d={rrectD(-40, -22, 80, 44, 5)} fill="#E8E4DA" />
          {T17('300', 30, {y: 10, c: '#2E2A2E'})}
        </g>} />
    </Z>
  );
  return {world: 'sea', light: 'prison', cam: camFerry(t), body, kick: `rotate(${rock} 540 960)`};
};

// =====================================================================================================================
// ARCHIVE
// =====================================================================================================================
const D_DR = 360, DR_Y = -400, D_CLK = 354, D_POP = D_DR - 1;
const POL = TT('police', 64.31), BOOKW = TT('book', 67.36), SO = TT('so', 69.65), EIF = TT('eiffel', 71.05);
const OUT0 = POL - 0.25, OUT1 = POL + 1.15, OUTMAX = 520;
const STEP0 = BOOKW - 0.35; // the clerk steps in to the drawer
const OPEN0 = SO + 0.05, OPEN1 = OPEN0 + 0.7, LIFT = 0.45; // his fingers lift the cover over LIFT s; then it falls open // he opens the cover
const POP0 = OPEN1 - 0.05, POP1 = EIF + 0.12; // the paper tower rises
export const M0 = END - 4.15 - 0.45, M1 = END - 4.15 + 1 / 30; // the dissolve into the real tower (s17a M_WIDE)
const PUSH0 = POP1 - 0.1;
const POP_S = 0.11;
const outAt = (t: number) => OUTMAX * q5((t - OUT0) / (OUT1 - OUT0));
// the drawer: its opening in the cabinet; the drawer comes at us (its front drops a little and grows); dark inside, empty
// but for the red book near its front
const geo = (out: number) => { const sc = 1 + 0.35 * (out / OUTMAX), dy = 0.32 * out; return {sc, dy, frontTop: -60 * sc + dy, handle: [228 * sc, -40 * sc + dy] as P}; };
const BOOK_LOCAL = (out: number): P => [-10, geo(out).frontTop - 70];
const DrawerP4: React.FC<{out: number; open: number}> = ({out, open}) => {
  const {sc, dy, frontTop} = geo(out);
  const fl = -240 * sc, fr = 240 * sc;
  const b = BOOK_LOCAL(out);
  return (
    <g>
      <path d={rrectD(-262, -292, 524, 300, 6)} fill="#2A2026" />
      <path d={`M -240 -280 L 240 -280 L ${fr} ${frontTop} L ${fl} ${frontTop} Z`} fill="#3A2E2A" />
      <path d={`M -240 -280 L ${fl} ${frontTop} L ${fl} ${frontTop + 26} L -240 -256 Z`} fill={C17P.wood} />
      <path d={`M 240 -280 L ${fr} ${frontTop} L ${fr} ${frontTop + 26} L 240 -256 Z`} fill={C17P.woodDk} />
      {/* the lamp's pool on the drawer's floor */}
      {out > 40 ? <path d={`M -150 ${frontTop - 20} Q 0 ${-280 + 30} 150 ${frontTop - 20} Z`} fill="#FFD496" opacity={0.12 * (out / OUTMAX)} /> : null}
      {out > 60 ? <g transform={`translate(${b[0]} ${b[1]}) scale(${0.5 * sc} ${0.26 * sc})`}><Book61 w={260} open={open} /></g> : null}
      <g transform={`translate(0 ${dy}) scale(${sc})`}>
        <path d={rrectD(-240, -60, 480, 220, 6)} fill={C17P.woodLt} />
        <path d={rrectD(-240, -60, 480, 14, 6)} fill={C17P.wood} />
        {/* the card holder at the front's left (clear of the centred captions) */}
        <path d={rrectD(-226, -16, 124, 104, 6)} fill={C17P.brass} />
        <path d={rrectD(-218, -8, 108, 88, 5)} fill={C17P.paper} />
        {T17('PARIS', 30, {x: -164, y: 28, c: C17P.ink})}
        {T17('1925', 30, {x: -164, y: 66, c: C17P.ink})}
        <path d={rrectD(-56, 104, 112, 22, 9)} fill={C17P.brass} />
        <path d={rrectD(216, -50, 22, 40, 6)} fill={C17P.brass} />
      </g>
    </g>
  );
};
const Cabinet: React.FC = () => (
  <g>
    <path d={rrectD(-2400, -2600, 4800, 2600, 0)} fill="#5A4232" />
    {Array.from({length: 8}).map((_, i) => Array.from({length: 8}).map((_, j) => {
      const x = -2050 + i * 560, y = -2450 + j * 320;
      if (i === 3 && j === 6) return null; // the drawer's own slot
      return <g key={`${i}-${j}`}><path d={rrectD(x, y, 520, 290, 6)} fill={C17P.woodDk} /><path d={rrectD(x + 200, y + 110, 120, 44, 5)} fill={C17P.paperDk} opacity={0.8} /><path d={rrectD(x + 230, y + 190, 60, 14, 6)} fill={C17P.brass} opacity={0.8} /></g>;
    }))}
  </g>
);
const CLK_X0 = 470, CLK_X1 = 240;
export const clerk = (t: number, frame: number) => {
  const g = gait(t, CLK_X0, [[STEP0, CLK_X1, 2, 0.26]], {who: 'vik'});
  const x = g.x, al = alive(t, 41);
  const pull = sm(t, OUT0 - 0.1, OUT0 + 0.1) * (1 - sm(t, OUT1 + 0.1, OUT1 + 0.4));
  const pose: Pose = {
    ...person16('clerk', t, frame, 'idle', -0.55), ...(t > STEP0 - 0.05 && t < STEP0 + 0.7 ? g.legs : {}),
    pelvis: [0, g.dip], lean: -6 * pull + al.sway - 4 * sm(t, OPEN0 - 0.3, OPEN0), headNod: 10 * sm(t, OUT1 - 0.2, OUT1 + 0.2) + 1.5 * al.nod,
    look: t < OUT1 ? [-0.8, 0.3] : t < POP0 ? [-0.6, 0.7] : [-0.6, -0.5], lid: blinks(frame, 41),
    eyes: t > POP0 + 0.2 ? 'wide' : 'open', mouth: t > POP0 + 0.2 ? 'O' : 'rest', browL: {lift: 0.3 + 0.5 * sm(t, POP0, POP0 + 0.3), tilt: 0}, browR: {lift: 0.3 + 0.5 * sm(t, POP0, POP0 + 0.3), tilt: 0},
  };
  const pz = body16('clerk', pose);
  const o = outAt(t), gg = geo(o), W2 = (p: P): P => [p[0], p[1] + DR_Y]; // drawer local → world
  const handle = (): P => { const h = geo(outAt(t)).handle; return W2([h[0] + 14, h[1]]); };
  // the cover's free edge (it swings about the spine): his fingers lift it to upright, then he lets it fall open
  const bw = 260 * 0.5 * geo(o).sc, book = BOOK_LOCAL(o), coverEdge = (): P => W2([book[0] - bw / 2 + bw * Math.cos(0.25 * Math.PI * sm(t, OPEN0, OPEN0 + LIFT)), book[1] - 10 - 40 * Math.sin(0.25 * Math.PI * sm(t, OPEN0, OPEN0 + LIFT))]);
  void gg;
  const rest: P = [x - 85, -215];
  const cL = chain(t, handle(), [
    {t: OUT1 + 0.15, d: 0.4, to: () => rest},
    {t: OPEN0 - 0.35, d: 0.35, to: coverEdge},
    {t: OPEN0 + LIFT, d: 0.45, to: () => rest},
  ]);
  const onDrawer = t < OUT1 + 0.15, onCover = t > OPEN0 - 0.02 && t < OPEN0 + LIFT;
  pz.armL = grip('clerk', pz, x, onDrawer ? handle() : onCover ? coverEdge() : cL.p, -1, [-0.25, 1], onDrawer || onCover ? 'grip' : 'relaxed', 0, true, 0.45);
  pz.armR = grip('clerk', pz, x, [x + 100, -250], 1, [0.6, 0.8], 'grip', 0, true, 0.45);
  return {x, pz, lamp: handAt('clerk', pz, x, 1).p, up: upr('clerk', pz, x, 1)};
};
const LampHeld: React.FC = () => <g><path d={rrectD(-16, -8, 32, 44, 6)} fill={C17P.brass} /><path d={circleD(0, -30, 26)} fill="#FFE8A8" /><path d={rrectD(-20, -64, 40, 10, 4)} fill={C17P.brass} /></g>;
const BOOK_W = (t: number): P => { const b = BOOK_LOCAL(outAt(t)); return [b[0], b[1] + DR_Y]; };
const BOOK_Y = BOOK_LOCAL(OUTMAX)[1] + DR_Y;
const camArchSpline = spline([
  [ARCH0, 150, DR_Y - 60, D_DR, 0.42, 1.4],
  [POL, 150, DR_Y - 40, D_DR, 0.42, 1.36],
  [OUT1, 120, DR_Y + 40, D_DR, 0.4, 1.3],
  [BOOKW - 0.1, 70, DR_Y + 20, D_DR, 0.47, 1.5],
  [BOOKW + 0.6, -10, BOOK_Y, D_DR, 0.47, 2.0],
  [SO - 0.1, -10, BOOK_Y, D_DR, 0.45, 2.05],
  [POP1, -10, BOOK_Y - 60, D_DR, 0.45, 2.1],
]);
// the camera that puts the paper tower exactly where the real tower is in scene 1's wide (same screen place and size)
const camMatch = (t: number): Cam3 => {
  const real = camS1(t - END), pr = project(real, TX, 0, TD), b = BOOK_W(t);
  return {...frameOn({x: b[0], y: b[1], d: D_POP}, {sx: pr.x, sy: pr.y, scale: (pr.s * TS) / POP_S}, {...lens, focus: D_POP}), dof: 0.5, haze: 0.4, bgDim: 0.08};
};
const camArch = (t: number): Cam3 => {
  if (t < PUSH0) return camArchSpline(t);
  // from the spline, the paper tower's base keeps one path across the screen while the scale grows (log) to the match
  const c0 = camArchSpline(PUSH0), b = BOOK_W(t), p0 = project(c0, b[0], b[1], D_POP);
  const tgt = camMatch(Math.max(t, M0)), p1 = project(tgt, b[0], b[1], D_POP);
  if (t >= M0) return tgt;
  const k = q5((t - PUSH0) / (M0 - PUSH0));
  return {...frameOn({x: b[0], y: b[1], d: D_POP}, {sx: lerp(p0.x, p1.x, k), sy: lerp(p0.y, p1.y, k), scale: Math.exp(lerp(Math.log(p0.s), Math.log(p1.s), k))}, {...lens, focus: D_POP}), dof: 0.5, haze: 0.4, bgDim: 0.08};
};
const archive = (t: number, frame: number): R17 => {
  const c = clerk(t, frame), o = outAt(t), open = sm(t, OPEN0, OPEN1), pop = q5((t - POP0) / (POP1 - POP0));
  const b = BOOK_W(t);
  const body = (
    <Z>
      <Prop16 x={0} d={D_DR + 40} name="cabinet" lit={false}><Cabinet /></Prop16>
      <Prop16 x={-300} d={D_DR + 20} y={-1200} name="glow" lit={false}><LampGlow id="g17p4" r={1100} o={0.32} /></Prop16>
      <Prop16 x={0} d={D_DR} y={DR_Y} name="drawer"><DrawerP4 out={o} open={open} /></Prop16>
      {<Prop16 x={b[0]} d={D_POP} y={b[1]} name="paper-tower" lit={false}><g transform={`scale(${0.2 + 0.8 * pop} ${pop})`}><Tower s={POP_S} detail={1} rust={0.7} t={t} /></g></Prop16>}
      <Cast16 look="clerk" x={c.x} d={D_CLK} name="clerk" pose={c.pz} ready holdR={<Held up={c.up} skin={skinOf('clerk')}><LampHeld /></Held>} />
    </Z>
  );
  return {world: 'archive', light: 'library', cam: camArch(t), body, close: true};
};

// =====================================================================================================================
export const scenePart4 = (t: number, frame: number): R17 => {
  if (t < ARCH0) return ferry(t, frame);
  if (t < M0) return archive(t, frame);
  const street = {...scene1(t - END, frame), lt: t - END};
  if (t >= M1) return street;
  return {...archive(t, frame), blend: {r: street, k: q5((t - M0) / (M1 - M0))}};
};
// QA: contact moments in Part 4 [time, duration]
export const HITS_P4: [number, number][] = [];
// QA / audio only: the contact moments the SFX spot sheet is cued to
export const SFX_P4 = {OUT0, OUT1, STEP0, OPEN0, POP0, POP1, M0, M1};
