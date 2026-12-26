// Short #16 — scenes 5 (arrest, cell, city, release, salutes), 6 (Joshua Norton), 7 (the feather home, the bow): full
// animation (gate review Dec 26). Times are the fixed voice take's word times (s).
import React from 'react';
import {Pose} from '../../flatgeo/Rig';
import {P, circleD, ellipseD, rrectD} from '../../flatgeo/style';
import {path} from '../moves';
import {kick, pendulum} from '../physics';
import {BayHouse, BeaverHat, Bed, Bunk, C16, CellWall, Cushion, Feather, Mouse, Newspaper, OfficeWall, OfficeDoor, Press, Station} from '../props16';
import {Bowler16, FlatCap, Look16, SIX} from './costume16';
import {stride} from './Story14';
import {Cast16, Light16, Prop16, World16, Z, body16, person16, sm} from './kit16';
import {SC, lerp, on, END} from './plan16';
import {R16, scene1} from './s16a';
import {Held, aim, alive, blinks, chestAt, handAt, headAt, lp, seqArm, sitLegs, skinOf, SKIN16, upr, plantStep} from './h16';

const D = 150;
const fbOf = (t: number, gain = 1) => gain * (6 * Math.sin(t * 2.3) + 14 * kick(t % 3, {rise: 0.05, damp: 2, w: 9}));
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const bump = (t: number, a: number, b: number, c: number, d: number) => sm(t, a, b) * (1 - sm(t, c, d));
const R_V = 52;
const Shadow: React.FC<{d: number; children: React.ReactNode}> = ({children}) => <g><defs><filter id="blk5" x="-2000" y="-3000" width="6000" height="6000" filterUnits="userSpaceOnUse"><feColorMatrix type="matrix" values="0 0 0 0 0.16  0 0 0 0 0.16  0 0 0 0 0.2  0 0 0 0.5 0" /></filter></defs><g filter="url(#blk5)">{children}</g></g>;
// the emperor's hat brim, in world coords, for a pose (the hat sits at head + (0, -0.72 R), scale 0.82)
const brimAt = (look: Look16, pz: Pose, x: number): P => { const h = headAt(look, pz, x); return [h[0], h[1] - R_V * 0.72]; };
const helmetTop = (look: Look16, pz: Pose, x: number): P => { const h = headAt(look, pz, x); return [h[0], h[1] - R_V * 1.9]; };

// ---------- the people of the city: a look, a job for the arms, its own clock ----------
type Job = 'fist' | 'paper' | 'cup' | 'point' | 'wave' | 'cross';
const shout = (look: Look16, x: number, t: number, frame: number, job: Job, seed: number, turn: number, hold?: (pz: Pose) => void) => {
  const tt = t + seed * 0.37, al = alive(tt, seed);
  const pz = body16(look, {...person16(look, tt, frame + seed * 5, job === 'cross' ? 'stare' : 'shout', turn), lid: blinks(frame, seed + 3), headNod: al.nod + 4 * Math.sin(tt * (3 + seed % 3)), pelvis: [al.sway, 0], lean: al.tilt});
  const beat = Math.sin(tt * (5 + (seed % 4)));
  const side: 1 | -1 = turn > 0 ? -1 : 1, far: 1 | -1 = side === 1 ? -1 : 1;
  const sh: P = [x + side * 40, -380];
  if (job === 'fist') pz[side === 1 ? 'armR' : 'armL'] = aim(look, pz, x, [sh[0] + side * 30, -560 - 30 * beat], side, [side * 0.7, 0.4], 'grip');
  if (job === 'paper' || job === 'wave') pz[side === 1 ? 'armR' : 'armL'] = aim(look, pz, x, [sh[0] + side * (50 + 30 * beat), -520], side, [side * 0.7, 0.4], 'grip');
  if (job === 'point') { const a = aim(look, pz, x, [sh[0] + side * 170, -420 + 10 * beat], side, [side * 0.4, 0.8], 'grip'); a.hand = 'point'; pz[side === 1 ? 'armR' : 'armL'] = a; }
  if (job === 'cup') { const hd = headAt(look, pz, x); pz[side === 1 ? 'armR' : 'armL'] = aim(look, pz, x, [hd[0] + side * 60, hd[1] + 40], side, [side * 0.8, 0.4], 'open'); }
  if (job === 'cross') { pz.armR = aim(look, pz, x, [x - 30, -318], 1, [0.6, 0.8], 'grip'); pz.armL = aim(look, pz, x, [x + 30, -312], -1, [-0.6, 0.8], 'grip'); }
  else pz[far === 1 ? 'armR' : 'armL'] = aim(look, pz, x, [x + far * 50, -240], far, [far * 0.4, 1], 'relaxed');
  hold?.(pz);
  return {pz, side, up: upr(look, pz, x, side)};
};

// ======================= scene 5 =======================
const S5 = {cop: SC.s5, cuff: 52.5, cell: 53.35, city: 54.55, mouse: 56.8, coin: 58.0, shadow: 59.3, go: 61.62, sal: 63.9, end: SC.s6};
const CLICK = 52.86;
// the new policeman: the cast sheet's 'cop' (same face, skin and the huge moustache in every shot)
const cop5 = (t: number, frame: number, x: number, turn: number, extra: Pose = {}) => {
  const al = alive(t, 8);
  return body16('cop', {...person16('cop', t, frame, 'stare', turn), lid: blinks(frame, 8), headNod: al.nod, pelvis: [al.sway, 0], mouth: 'rest', ...extra});
};
const cellSet = (inner: React.ReactNode, cam: ReturnType<typeof on>, wallX = 0, beam = true) => ({world: 'cell' as World16, light: 'cell' as Light16, cam, body: (
  <Z>
    <Prop16 x={wallX} d={360} name="cell"><CellWall /></Prop16>
    {beam ? <Prop16 x={wallX} d={355} name="beam" lit={false}><BeamL from={[260, -1120]} to={[-260, 0]} /></Prop16> : null}
    {inner}
  </Z>
)});
const BeamL: React.FC<{from: P; to: P}> = ({from, to}) => {
  const dx = to[0] - from[0], dy = to[1] - from[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, w0 = 200, w1 = 460;
  return <g><defs><linearGradient id="b5L" gradientUnits="userSpaceOnUse" x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]}><stop offset="0" stopColor="#FFF4D8" stopOpacity={0.32} /><stop offset="1" stopColor="#FFF4D8" stopOpacity={0} /></linearGradient></defs>
    <path d={`M ${from[0] + nx * w0 / 2} ${from[1] + ny * w0 / 2} L ${to[0] + nx * w1 / 2} ${to[1] + ny * w1 / 2} L ${to[0] - nx * w1 / 2} ${to[1] - ny * w1 / 2} L ${from[0] - nx * w0 / 2} ${from[1] - ny * w0 / 2} Z`} fill="url(#b5L)" /></g>;
};
const Cuffs: React.FC<{a: P; b: P; close: number}> = ({a, b, close}) => {
  const gap = 140 * (1 - close);
  const ring = (c: P, s: number) => {
    const r = 17, a0 = (-90 + s * gap / 2) * Math.PI / 180, a1 = (270 - s * gap / 2) * Math.PI / 180;
    return <path d={`M ${c[0] + r * Math.cos(a0)} ${c[1] + r * Math.sin(a0)} A ${r} ${r} 0 1 ${s > 0 ? 1 : 0} ${c[0] + r * Math.cos(a1)} ${c[1] + r * Math.sin(a1)}`} stroke={C16.silver} strokeWidth={8} fill="none" strokeLinecap="round" />;
  };
  return <g>{ring(a, 1)}{ring(b, -1)}<path d={`M ${a[0]} ${a[1] + 17} Q ${(a[0] + b[0]) / 2} ${a[1] + 34} ${b[0]} ${b[1] + 17}`} stroke={C16.silver} strokeWidth={5} fill="none" /></g>;
};

export const scene5 = (t: number, frame: number): R16 => {
  // A — the new policeman compares him with his notebook; B — the cuffs click on screen
  if (t < S5.cell) {
    const vx = -150, cx = 170;
    const close = t < S5.cuff ? 0 : sm(t, CLICK - 0.12, CLICK);
    const vp = body16('emp', {...person16('emp', t, frame, 'idle', 0.4), lid: blinks(frame, 6), headNod: -6 + alive(t, 6).nod, look: [0.7, 0], mouth: t > CLICK ? 'rest' : 'smirk'});
    const wristL: P = [vx + 64, -300], wristR: P = [vx + 96, -306];
    const cuffing = t > S5.cuff - 0.25;
    if (cuffing) { vp.armL = aim('emp', vp, vx, wristL, -1, [-0.3, 1], 'open'); vp.armR = aim('emp', vp, vx, wristR, 1, [0.3, 1], 'open'); }
    else { vp.armL = aim('emp', vp, vx, [vx - 48, -240], -1, [-0.4, 1], 'relaxed'); vp.armR = aim('emp', vp, vx, [vx + 50, -240], 1, [0.4, 1], 'relaxed'); }
    const look = t < 51.9 ? [-0.2, 0.6] : t < 52.25 ? [-0.8, 0] : [-0.2, 0.6];
    const cp = cop5(t, frame, cx, -0.45, {look: look as P, headNod: look[1] > 0.3 ? 14 : -2, browL: {lift: 0.3, tilt: -6}, browR: {lift: 0.3, tilt: -6}});
    const book: P = [cx - 60, -330];
    cp.armR = cuffing ? aim('cop', cp, cx, [wristR[0] + 24, wristR[1] - 4], 1, [0.4, 1], 'grip') : aim('cop', cp, cx, book, 1, [0.4, 1], 'grip');
    cp.armL = cuffing ? aim('cop', cp, cx, [wristL[0] - 10, wristL[1] + 10], -1, [-0.4, 1], 'grip') : aim('cop', cp, cx, [book[0] + 10, book[1] - 30], -1, [-0.4, 1], 'open');
    const cam = t < S5.cuff ? path(on(10, -380, D, 0.52, 1.6, 35, 300), [[51.95, on(60, -400, D, 0.52, 1.75, 35, 300), 0.5]])(t) : on(vx + 80, -305, D, 0.5, 3.2, 35, 300);
    return {world: 'square', light: 'square', cam, body: (
      <Z>
        <Prop16 x={0} d={900} name="houses" haze={0.25}>{[-900, -300, 300, 900].map((x, i) => <g key={x} transform={`translate(${x} -30)`}><BayHouse c={i} /></g>)}</Prop16>
        <Cast16 look="emp" x={vx} d={D} name="vik" pose={vp} ready xtra={{fb: fbOf(t), ep: 4 * Math.sin(t * 5)}} />
        <Cast16 look="cop" x={cx} d={D + 10} name="cop" pose={cp} ready holdR={!cuffing ? <Held up={upr('cop', cp, cx, 1)} skin={skinOf('cop')} dx={-10} dy={-30}><path d={rrectD(-34, -46, 68, 92, 4)} fill="#3A3A44" /><path d={rrectD(-28, -40, 56, 80, 3)} fill={C16.paper} /><path d="M -18 -24 L 18 -24 M -18 -10 L 18 -10 M -18 4 L 10 4" stroke={C16.paperDk} strokeWidth={4} /></Held> : undefined} />
        {cuffing ? <Prop16 x={0} d={D - 4} name="cuffs" lit={false}><Cuffs a={handAt('emp', vp, vx, -1).p} b={handAt('emp', vp, vx, 1).p} close={close} />{t > CLICK && t < CLICK + 0.15 ? <path d={circleD(handAt('emp', vp, vx, 1).p[0] + 4, handAt('emp', vp, vx, 1).p[1] - 30, 10 + 60 * (t - CLICK))} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={1 - (t - CLICK) / 0.15} /> : null}</Prop16> : null}
      </Z>
    )};
  }
  // C — for being mad: the cell; he sits on the bench, back straight
  if (t < S5.city) {
    const x = -40, k = sm(t, S5.cell, S5.cell + 0.45), al = alive(t, 6);
    const sl = sitLegs('emp', k, 1, 165, 4);
    const vp = body16('emp', {...person16('emp', t, frame, 'idle', 0.2), ...sl, lid: blinks(frame, 6, 2), headNod: 8 - 6 * sm(t, 53.9, 54.3) + al.nod, mouth: 'rest', look: [0.3, 0.2]});
    vp.armL = aim('emp', vp, x, [x - 40, -200 + 70 * (1 - k) - 40], -1, [-0.4, 1], 'relaxed');
    vp.armR = aim('emp', vp, x, [x + 60, -205 + 40 * (1 - k) - 20], 1, [0.4, 1], 'relaxed');
    return cellSet(<>
      <Prop16 x={-60} d={D + 12} name="bunk"><Bunk /></Prop16>
      <Cast16 look="emp" x={x} d={D} name="vik" pose={vp} ready xtra={{fb: fbOf(t) - 8, ep: 3 * Math.sin(t * 3)}} />
    </>, on(-30, -330, D, 0.52, 2.0, 35, 300));
  }
  // D — the whole city furious: everyone their own action and clock; Nik on Gus's shoulders, Gus holding his ankles
  if (t < S5.mouse) {
    const crowd: [Look16, number, number, Job][] = [
      ['lady', -640, 0, 'point'], ['dock', -470, 1, 'fist'], ['chin', -300, 2, 'paper'], ['baker', 330, 3, 'cup'], ['banker', 500, 4, 'cross'], ['gran', 660, 5, 'fist'],
      ['dock', -560, 6, 'paper'], ['banker', -380, 7, 'point'], ['lady', 420, 8, 'wave'], ['chin', 590, 9, 'fist'],
    ];
    const rows = t < 55.2 ? 6 : 10;
    const gx = 0, gp = body16('gus', {...person16('gus', t, frame, 'stare', 0.1), lid: blinks(frame, 7), headNod: alive(t, 7).nod, mouth: 'O'});
    const nikY = -345, nx = gx;
    const np = body16('nik', {...person16('nik', t, frame, 'shout', 0.2), legL: {hip: 0, knee: 0, foot: [-100, 145]}, legR: {hip: 0, knee: 0, foot: [100, 145]}, lid: blinks(frame, 1)});
    np.armR = aim('nik', np, nx, [nx + 120, -250 + 20 * Math.sin(t * 7)], 1, [0.9, 0.2], 'grip');
    np.armL = aim('nik', np, nx, [nx - 115, -110 + 14 * Math.sin(t * 5 + 1)], -1, [-0.9, 0.2], 'grip');
    const footL = handAt('nik', {...np, armL: undefined}, nx, -1).p; void footL;
    gp.armL = aim('gus', gp, gx, [gx - 100, -200], -1, [-0.8, 0.4], 'grip');
    gp.armR = aim('gus', gp, gx, [gx + 100, -200], 1, [0.8, 0.4], 'grip');
    return {world: 'square', light: 'square', cam: path(on(0, -420, D, 0.5, 1.35, 35, 300), [[55.6, on(40, -440, D, 0.5, 1.55, 35, 300), 0.8]])(t), body: (
      <Z>
        <Prop16 x={0} d={900} name="station"><Station /></Prop16>
        {crowd.slice(0, rows).map(([look, x, s, job], i) => {
          const d = i < 6 ? D + 60 : D + 160, sh = shout(look, x, t, frame, job, s, x < 0 ? 0.4 : -0.4);
          const holdN = job === 'paper' || job === 'wave' ? <Held up={sh.up} skin={skinOf(look)} dy={-40}>{job === 'paper' ? <Newspaper w={110} /> : <path d={rrectD(-6, -60, 12, 70, 4)} fill={C16.woodDk} />}</Held> : undefined;
          return <Cast16 key={i} look={look} x={x} d={d} name={`crowd-${i}`} pose={sh.pz} ready haze={i < 6 ? 0 : 0.15} holdR={sh.side === 1 ? holdN : undefined} holdL={sh.side === -1 ? holdN : undefined} xtra={{parasol: false}} />;
        })}
        <Cast16 look="gus" x={gx} d={D} name="gus" pose={gp} ready />
        <Cast16 look="nik" x={nx} d={D + 4} y={nikY} name="nik" shadow={false} pose={np} ready />
      </Z>
    )};
  }
  // E — he'd hurt no one: he bends down from the bench, the mouse takes the bread from his fingers
  // F — he'd robbed no one: the coin leaves his fingers on to the table
  if (t < S5.shadow) {
    const x = -60, al = alive(t, 6), sl = sitLegs('emp', 1, 1, 165, 4);
    const bendK = t < S5.coin ? bump(t, S5.mouse + 0.1, 57.2, 57.75, 58.0) : 0;
    const vp = body16('emp', {...person16('emp', t, frame, 'smile', 0.5), ...sl, spine: 4 + 34 * bendK, lid: blinks(frame, 6, 3), headNod: 10 * bendK + al.nod, look: [0.6, 0.6 * bendK], mouth: 'smirk'});
    const bread: P = [x + 190, -34], coinHold: P = [x + 170, -262], table = 220;
    const coinDrop = 58.62, coinAt = t < coinDrop ? lp([x + 120, -230], coinHold, sm(t, 58.1, 58.45)) : coinHold;
    if (t < S5.coin) {
      vp.armR = seqArm('emp', vp, 1, t, aim('emp', vp, x, [x + 60, -200], 1, [0.4, 1], 'relaxed'), [[S5.mouse + 0.05, 57.8, () => aim('emp', vp, x, bread, 1, [0.5, 1], 'grip')]], 0.15);
    } else {
      vp.armR = seqArm('emp', vp, 1, t, aim('emp', vp, x, [x + 100, -230], 1, [0.4, 1], 'grip'), [[58.05, coinDrop + 0.1, () => aim('emp', vp, x, coinAt, 1, [0.4, 1], t < coinDrop ? 'grip' : 'open')], [coinDrop + 0.1, 99, () => aim('emp', vp, x, [x + 70, -205], 1, [0.4, 1], 'relaxed')]], 0.12);
    }
    vp.armL = aim('emp', vp, x, [x - 40, -170], -1, [-0.4, 1], 'relaxed');
    const eat = sm(t, 57.25, 57.45), mx = lerp(x + 330, bread[0] + 40, sm(t, S5.mouse, 57.2));
    const hp = handAt('emp', vp, x, 1).p;
    const fall = t >= coinDrop ? Math.min(1, (t - coinDrop) / 0.14) : 0, cy = lerp(coinHold[1] + 10, -214, fall * fall) - (t > coinDrop + 0.14 ? 8 * Math.max(0, kick(t - coinDrop - 0.14, {rise: 0.02, damp: 9, w: 14})) : 0);
    const cam = t < S5.coin ? on(x + 120, -170, D, 0.5, 2.0, 35, 300) : on(x + 150, -300, D, 0.5, 2.1, 35, 300);
    return cellSet(<>
      <Prop16 x={-60} d={D + 12} name="bunk"><Bunk /></Prop16>
      {t >= S5.coin ? <Prop16 x={table} d={D + 14} name="table"><path d={rrectD(-120, -210, 240, 24, 4)} fill={C16.woodDk} /><path d="M -100 -186 L -100 0 M 100 -186 L 100 0" stroke={C16.woodDk} strokeWidth={12} /></Prop16> : null}
      {t < S5.coin ? <Prop16 x={mx} d={D - 6} name="mouse"><g transform="scale(1.3)"><Mouse t={t} eat={eat} /></g></Prop16> : null}
      {t < S5.coin && eat < 0.9 ? <Prop16 x={0} d={D - 7} name="bread"><path d={ellipseD(hp[0] + 16, hp[1] + 4, 22, 13)} fill="#D8A868" /></Prop16> : null}
      {t >= S5.coin ? <Prop16 x={0} d={D - 2} name="coin" lit={false}>{t < coinDrop ? <path d={ellipseD(hp[0] + 6, hp[1] - 10, 12, 12)} fill="#C88A5A" /> : <path d={ellipseD(coinHold[0], cy, 14, fall > 0.9 ? 5 : 12 - 7 * fall)} fill="#C88A5A" />}</Prop16> : null}
      <Cast16 look="emp" x={x} d={D} name="vik" pose={vp} ready xtra={{fb: fbOf(t), ep: 4 * Math.sin(t * 4)}} />
    </>, cam);
  }
  // G — how many real emperors can say that? one clean shadow on the bare wall, a crown for a hat (the window far off)
  if (t < S5.go) {
    const al = alive(t, 6);
    const vp = body16('emp', {...person16('emp', t, frame, 'proud', 0.15), lid: blinks(frame, 6, 4), headNod: -10 + al.nod, pelvis: [al.sway, 0], mouth: 'smirk', look: [0.3, -0.3]});
    vp.armL = aim('emp', vp, 0, [-48, -240], -1, [-0.4, 1], 'relaxed'); vp.armR = aim('emp', vp, 0, [52, -240], 1, [0.4, 1], 'relaxed');
    const S = 1.6, hd = headAt('emp', vp, 0), sx = 330, sy = 30;
        return cellSet(<>
      <Shadow d={358}>
          <Cast16 look="emp" x={sx} d={358} y={sy} s={S} name="shadow" shadow={false} pose={vp} ready xtra={{hat: false, ep: 0}} />
          <Prop16 x={sx} y={sy} d={358} name="crown" lit={false}><g transform={`scale(${S})`}><path d={`M ${hd[0] - 46} ${hd[1] - 30} L ${hd[0] - 50} ${hd[1] - 120} L ${hd[0] - 24} ${hd[1] - 80} L ${hd[0]} ${hd[1] - 135} L ${hd[0] + 24} ${hd[1] - 80} L ${hd[0] + 50} ${hd[1] - 120} L ${hd[0] + 46} ${hd[1] - 30} Z`} fill="#000" /></g></Prop16>
      </Shadow>
      <Prop16 x={-260} d={D - 40} name="lantern"><path d={rrectD(-30, -120, 60, 120, 8)} fill={C16.iron} /><path d={circleD(0, -60, 26)} fill="#FFD890" /></Prop16>
      <Cast16 look="emp" x={0} d={D + 60} name="vik" pose={vp} ready xtra={{fb: fbOf(t), ep: 3 * Math.sin(t * 4)}} />
    </>, path(on(120, -450, D, 0.48, 1.35, 35, 300), [[60.2, on(140, -480, D, 0.47, 1.28, 35, 300), 1.2]])(t), -1600, false);
  }
  // H — they let him go: the door opens, the crowd parts; the policeman holds the hat out TO him; he puts it on, then
  // straightens the policeman's helmet
  if (t < S5.sal) {
    const open = sm(t, S5.go, S5.go + 0.4), vx = -120, cx = 140;
    const offer = 62.1, take = 62.42, on1 = 62.8, fix0 = 63.05, fix1 = 63.5;
    const vp = body16('emp', {...person16('emp', t, frame, 'smile', 0.45), lid: blinks(frame, 6, 5), headNod: alive(t, 6).nod - 4 * sm(t, on1, on1 + 0.2), mouth: 'smirk', look: [0.7, t < on1 ? 0.3 : -0.2]});
    const cp = cop5(t, frame, cx, -0.45, {spine: t < take ? 10 * sm(t, offer - 0.2, offer) : 0, headNod: t < take ? 10 : -4, mouth: 'rest'});
    const hel = t < fix0 ? 12 : lerp(12, 0, sm(t, fix0 + 0.1, fix1 - 0.05));
    const coph: P = [cx - 150, -205];
    const vb = brimAt('emp', vp, vx);
    const hatW: P = t < take ? lp([cx - 40, -280], coph, sm(t, offer - 0.25, offer)) : t < on1 ? ((k: number): P => { const w1: P = [vx - 120, -330], w2: P = [vx - 85, -560]; return k < 0.4 ? lp(coph, w1, sm(k, 0, 0.4)) : k < 0.75 ? lp(w1, w2, sm(k, 0.4, 0.75)) : lp(w2, vb, sm(k, 0.75, 1)); })(sm(t, take + 0.05, on1)) : vb;
    const hatOn = t >= on1;
    cp.armR = seqArm('cop', cp, 1, t, aim('cop', cp, cx, [cx - 40 + 26, -290], 1, [0.4, 1], 'grip'), [[offer - 0.25, take + 0.1, () => aim('cop', cp, cx, [hatW[0] + 52, hatW[1] + 6], 1, [0.4, 1], 'grip')], [take + 0.1, 99, () => aim('cop', cp, cx, [cx + 50, -240], 1, [0.4, 1], 'relaxed')]], 0.14);
    cp.armL = seqArm('cop', cp, -1, t, aim('cop', cp, cx, [cx - 40 - 26, -290], -1, [-0.4, 1], 'grip'), [[offer - 0.25, take, () => aim('cop', cp, cx, [hatW[0] - 52, hatW[1] + 6], -1, [-0.4, 1], 'grip')], [take, 99, () => aim('cop', cp, cx, [cx - 46, -240], -1, [-0.4, 1], 'relaxed')]], 0.14);
    const ht = helmetTop('cop', cp, cx);
    const rT: P = t < take + 0.3 ? [coph[0] + 56, coph[1] + 4] : lp([vx + 60, -250], [ht[0] - 20, ht[1] + 30], sm(t, on1 - 0.1, fix0));
    vp.armR = seqArm('emp', vp, 1, t, aim('emp', vp, vx, [vx + 50, -240], 1, [0.4, 1], 'relaxed'), [[take - 0.2, take + 0.3, () => aim('emp', vp, vx, rT, 1, [0.5, 0.6], 'grip')], [on1 - 0.1, fix1 + 0.1, () => aim('emp', vp, vx, rT, 1, [0.5, 0.6], 'grip')]], 0.18);
    vp.armL = seqArm('emp', vp, -1, t, aim('emp', vp, vx, [vx - 48, -240], -1, [-0.4, 1], 'relaxed'), [[take - 0.2, on1 + 0.4, () => aim('emp', vp, vx, t < on1 ? [hatW[0] - 56, hatW[1] + 4] : lp([vb[0] - 56, vb[1] + 4], [vx - 48, -240], sm(t, on1, on1 + 0.4)), -1, [-0.6, 0.6], 'grip')]], 0.15);
    const parted = 160 * open;
    const left: [Look16, number, Job][] = [['banker', -640, 'wave'], ['chin', -480, 'cup']], right: [Look16, number, Job][] = [['gran', 480, 'wave'], ['dock', 640, 'fist']];
    return {world: 'square', light: 'square', cam: path(on(10, -380, D, 0.52, 1.6, 35, 300), [[fix0 - 0.2, on(30, -400, D, 0.52, 1.75, 35, 300), 0.5]])(t), body: (
      <Z>
        <Prop16 x={0} d={600} name="station"><Station door={open} /></Prop16>
        {[...left.map(([l, x, j], i) => [l, x - parted, j, i] as const), ...right.map(([l, x, j], i) => [l, x + parted, j, i + 2] as const)].map(([look, x, job, i]) => {
          const sh = shout(look, x, t, frame, job, i + 3, x < 0 ? 0.4 : -0.4);
          return <Cast16 key={i} look={look} x={x} d={D + 110} name={`part-${i}`} pose={sh.pz} ready />;
        })}
        <Cast16 look="emp" x={vx} d={D} name="vik" pose={vp} ready xtra={{fb: fbOf(t), hat: hatOn, ep: 4 * Math.sin(t * 4)}} />
        <Cast16 look="cop" x={cx} d={D + 10} name="cop" pose={cp} ready xtra={{hel}} />
        {!hatOn ? <Prop16 x={0} d={D - 3} name="hat"><g transform={`translate(${hatW[0]} ${hatW[1]}) scale(0.82)`}><BeaverHat feather={fbOf(t)} /></g></Prop16> : null}
      </Z>
    )};
  }
  // I — the police saluted him: a row of policemen down the left of the street, he walks down the right towards us,
  // the camera moving with him; each salute one beat after the last (no one passes in front of anyone)
  const cops: Look16[] = ['cop2', 'cop4', 'cop3', 'cop'];
  const dV = lerp(1000, 250, clamp01((t - S5.sal) / (S5.end - S5.sal + 0.1))), ph = (t - S5.sal) / 0.5, s2 = 2 * Math.PI * ph;
  const vx = 150, lift = (o: number) => -22 * Math.max(0, Math.sin(s2 + o));
  const vp = body16('emp', {...person16('emp', t, frame, 'proud', -0.25), legL: {hip: 0, knee: 0, foot: [-26, lift(0)]}, legR: {hip: 0, knee: 0, foot: [26, lift(Math.PI)]}, pelvis: [3 * Math.sin(s2), -6 * Math.abs(Math.sin(s2))], lid: blinks(frame, 6, 6), headNod: -8, mouth: 'smirk', look: [-0.7, 0]});
  vp.armR = aim('emp', vp, vx, [vx + 54, -240 - 12 * Math.sin(s2)], 1, [0.4, 1], 'relaxed');
  vp.armL = aim('emp', vp, vx, [vx - 54, -240 + 12 * Math.sin(s2)], -1, [-0.4, 1], 'relaxed');
  return {world: 'square', light: 'square', cam: on(20, -400, dV, 0.5, 1.45, 35, 300), body: (
    <Z>
      <Prop16 x={0} d={1500} name="houses" haze={0.25}>{[-1200, -600, 0, 600, 1200].map((x, i) => <g key={x} transform={`translate(${x} -30)`}><BayHouse c={i} /></g>)}</Prop16>
      {cops.map((look, i) => {
        const x = -250, d = 980 - i * 250, at = S5.sal + 0.15 + i * 0.22, k = act(t, at, i === 3);
        const pz = body16(look, {...person16(look, t + i * 0.3, frame + i * 4, 'idle', 0.45), lid: blinks(frame, 15 + i), headNod: -4 * k, mouth: 'rest', look: [0.6, 0]});
        const hd = headAt(look, pz, x);
        pz.armL = aim(look, pz, x, [x - 44, -240], -1, [-0.4, 1], 'relaxed');
        pz.armR = k > 0 ? aim(look, pz, x, lp([x + 44, -240], [hd[0] + 34, hd[1] - 34], k), 1, [0.9, 0.2], 'open') : aim(look, pz, x, [x + 44, -240], 1, [0.4, 1], 'relaxed');
        return <Cast16 key={i} look={look} x={x} d={d} name={`cop-${i}`} pose={pz} ready />;
      })}
      <Cast16 look="emp" x={vx} d={dV} name="vik" pose={vp} ready xtra={{fb: fbOf(t, 1.3), ep: 4 * Math.sin(s2)}} />
    </Z>
  )};
};
// a salute: anticipation (a small dip), snap up with overshoot, settle; the last one sharper
const act = (t: number, at: number, sharp: boolean) => {
  const k = clamp01((t - at) / (sharp ? 0.1 : 0.16));
  if (t < at) return 0;
  return Math.min(1.08, k) - 0.08 * Math.max(0, kick(t - at - (sharp ? 0.1 : 0.16), {rise: 0.02, damp: 6, w: 12}));
};

// ======================= scene 6: Joshua Norton (pearl dawn) =======================
const S6 = {walk: SC.s6, room: 71.0, coins: 71.95, ten: 73.2, end: SC.s7};
// Norton walks down the middle of the street towards us; people on both pavements lift their hats as he passes; the
// lady curtsies (her bonnet stays on)
const SIDES: [Look16, number, number, 'hat' | 'curtsy'][] = [['banker', -300, 560, 'hat'], ['lady', 300, 470, 'curtsy'], ['dock', -310, 330, 'hat'], ['chin', 310, 230, 'hat'], ['baker', -300, 120, 'hat'], ['banker', 300, 40, 'hat']];
const nortonD = (t: number) => lerp(700, 60, clamp01((t - S6.walk) / (S6.room - S6.walk)));
export const scene6 = (t: number, frame: number): R16 => {
  if (t < S6.room) {
    const d = nortonD(t), ph = (t - S6.walk) / 0.5, s = 2 * Math.PI * ph;
    const al = alive(t, 18);
    const lift = (o: number) => -20 * Math.max(0, Math.sin(s + o));
    const np = body16('norton', {...person16('norton', t, frame, 'idle', 0), legL: {hip: 0, knee: 0, foot: [-26, lift(0)]}, legR: {hip: 0, knee: 0, foot: [26, lift(Math.PI)]}, pelvis: [3 * Math.sin(s), -6 * Math.abs(Math.sin(s))], lid: blinks(frame, 18), headNod: -6 + al.nod, mouth: 'smirk', look: [0, 0]});
    np.armL = aim('norton', np, 0, [-56, -240 + 10 * Math.sin(s)], -1, [-0.4, 1], 'relaxed');
    np.armR = aim('norton', np, 0, [56, -240 - 10 * Math.sin(s)], 1, [0.4, 1], 'relaxed');
    const cam = path(on(0, -380, 700, 0.5, 1.3, 35, 300), [[S6.walk + 0.02, on(0, -380, 700, 0.5, 1.3, 35, 300), 0.1]])(t);
    const camF = on(0, -370, d, 0.5, 1.25 + 0.3 * clamp01((t - 67.6) / 0.6) + 0.25 * clamp01((t - 69.6) / 0.6), 35, 300);
    void cam;
    return {world: 'dawn', light: 'pearl', cam: camF, body: (
      <Z>
        <Prop16 x={0} d={1400} name="houses" haze={0.3}>{[-1400, -800, 800, 1400].map((x, i) => <g key={x} transform={`translate(${x} -40)`}><BayHouse c={i} seed={i + 3} /></g>)}</Prop16>
        <Prop16 x={-900} d={600} name="houses-l" haze={0.15}>{[0, 1].map((i) => <g key={i} transform={`translate(${-i * 600} -30)`}><BayHouse c={i + 1} seed={i + 5} /></g>)}</Prop16>
        <Prop16 x={900} d={600} name="houses-r" haze={0.15}>{[0, 1].map((i) => <g key={i} transform={`translate(${i * 600} -30)`}><BayHouse c={i + 2} seed={i + 7} /></g>)}</Prop16>
        {SIDES.map(([look, x, pd, how], i) => {
          const passed = sm(d, pd + 120, pd - 20) ;
          const k = 1 - clamp01((d - (pd - 30)) / 150); // 0 as he nears, 1 as he passes
          const lk = clamp01(k), tn = x < 0 ? 0.5 : -0.5;
          const pz = body16(look, {...person16(look, t + i * 0.4, frame + i * 3, 'smile', tn), lid: blinks(frame, 20 + i), look: [x < 0 ? 0.6 : -0.6, 0]});
          const side: 1 | -1 = x < 0 ? 1 : -1;
          const hd = headAt(look, pz, x);
          let hatHand: React.ReactNode;
          if (how === 'hat') {
            const up = bump(lk, 0, 0.25, 0.75, 1) * 1;
            pz[side === 1 ? 'armR' : 'armL'] = aim(look, pz, x, lp([x + side * 40, -240], [hd[0] + side * 20, hd[1] - 70], up), side, [side * 0.8, 0.4], 'grip');
            const hand = handAt(look, pz, x, side);
            if (up > 0.15) hatHand = <Held up={upr(look, pz, x, side)} skin={skinOf(look)} dy={-6}>{look === 'banker' ? <Bowler16 c="#24222C" R={R_V} /> : <FlatCap c={look === 'baker' ? '#E8D8B8' : look === 'chin' ? '#1E2A3E' : '#4E4A44'} R={R_V} />}</Held>;
            void hand;
            return <Cast16 key={i} look={look} x={x} d={pd} name={`side-${i}`} pose={pz} ready xtra={{hat: up <= 0.15}} holdR={side === 1 ? hatHand : undefined} holdL={side === -1 ? hatHand : undefined} />;
          }
          const c = bump(lk, 0, 0.3, 0.7, 1);
          const cz = body16(look, {...pz, pelvis: [0, 46 * c], legL: {hip: 0, knee: 0, foot: [-40 - 30 * c, 0]}, legR: {hip: 0, knee: 0, foot: [30, 0]}, headNod: 14 * c, spine: -6 * c});
          cz.armL = aim(look, cz, x, [x - 70, -170 + 46 * c], -1, [-0.5, 1], 'grip'); cz.armR = aim(look, cz, x, [x + 70, -170 + 46 * c], 1, [0.5, 1], 'grip');
          void passed;
          return <Cast16 key={i} look={look} x={x} d={pd} name={`side-${i}`} pose={cz} ready xtra={{parasol: false}} />;
        })}
        <Cast16 look="norton" x={0} d={d} name="norton" pose={np} ready xtra={{fb: fbOf(t), ep: 4 * Math.sin(t * 5)}} />
      </Z>
    )};
  }
  if (t < S6.ten) { // a few dollars to his name: the bare room, the hat hanging on its peg, the bed; then close on five coins
    const close = t >= S6.coins;
    const cam = close ? path(on(330, -300, 390, 0.5, 4.0, 90, 300), [[S6.coins, on(330, -300, 390, 0.5, 4.4, 90, 300), 1.2]])(t) : path(on(-140, -420, 400, 0.5, 1.7, 35, 300), [[S6.room, on(-110, -420, 400, 0.5, 1.85, 35, 300), 1.0]])(t);
    const sway = 2 * Math.sin(t * 1.3);
    return {world: 'room', light: 'pearl', cam, body: (
      <Z>
        <Prop16 x={0} d={420} name="room-wall"><path d={rrectD(-1600, -1500, 3200, 1500, 0)} fill="#D8CCB8" /><path d={rrectD(-1600, -60, 3200, 60, 0)} fill="#A88E6E" /><g transform="translate(-520 -900)"><path d={rrectD(-160, -200, 320, 360, 4)} fill={C16.woodDk} /><path d={rrectD(-140, -180, 280, 320, 3)} fill="#F4E8D8" /><path d="M 0 -180 L 0 140 M -140 -20 L 140 -20" stroke={C16.woodDk} strokeWidth={10} /></g></Prop16>
        <Prop16 x={-60} d={415} name="peg"><g transform="translate(0 -700)"><path d={rrectD(-26, -30, 52, 60, 8)} fill={C16.woodDk} /><g transform={`translate(-4 52) rotate(${-6 + sway}) translate(70 4)`}><BeaverHat s={1} feather={0} /></g><path d="M 0 0 L 8 60" stroke="#5A3E2A" strokeWidth={26} strokeLinecap="round" /><path d={circleD(8, 60, 16)} fill="#6E4E36" /></g></Prop16>
        <Prop16 x={-300} d={400} name="bed"><g transform="scale(1.5)"><Bed /><path d={rrectD(-250, -178, 470, 34, 10)} fill="#8E5E5A" /><path d={rrectD(-250, -150, 470, 40, 6)} fill="#7A4E4A" /></g></Prop16>
        <Prop16 x={330} d={390} name="table"><path d={rrectD(-170, -300, 340, 24, 4)} fill={C16.woodDk} /><path d="M -150 -280 L -150 0 M 150 -280 L 150 0" stroke={C16.woodDk} strokeWidth={14} />
          {[[-70, 0], [-30, 4], [8, -3], [46, 2], [80, -1]].map(([cx, cy], i) => <g key={i}><path d={ellipseD(cx, -303 + cy, 17, 5)} fill={i % 2 ? '#9A9EA8' : '#A86A3A'} /><path d={ellipseD(cx, -306 + cy, 17, 5)} fill={i % 2 ? '#D8DCE4' : '#E0A070'} /></g>)}</Prop16>
      </Z>
    )};
  }
  // ten thousand people came to say goodbye: from high on the hill, packed down to the harbour, hats to their chests;
  // the cushion with his hat in the foreground
  return {world: 'dawn', light: 'pearl', cam: path(on(0, -650, 260, 0.6, 1.0, 35, 1400), [[S6.ten, on(0, -680, 260, 0.62, 1.06, 35, 1400), 2.4]])(t), body: (
    <Z>
      <Prop16 x={0} d={5200} name="harbour" lit={false}><path d={rrectD(-9000, -900, 18000, 900, 0)} fill="#9AA8C0" />{[-3000, -1200, 900, 2600].map((x, i) => <path key={i} d={`M ${x} -40 l 300 0 l -40 60 l -220 0 Z M ${x + 150} -40 l 0 -300`} stroke="#5E6478" strokeWidth={18} fill="#5E6478" />)}</Prop16>
      {Array.from({length: 18}).map((_, r) => {
        const d = 520 + r * 280, n = 16 + r * 3, span = 900 + r * 520;
        return <Prop16 key={r} x={0} d={d} name={`crowd-r${r}`} lit={false} haze={0.04 + r * 0.04}><CrowdRow n={n} span={span} seed={r} t={t} /></Prop16>;
      })}
      <Prop16 x={0} d={230} name="cushion-stand"><path d={rrectD(-260, -230, 520, 230, 10)} fill="#3A2E44" /><path d={rrectD(-280, -250, 560, 30, 8)} fill="#4A3A56" /><g transform="translate(0 -250) scale(1.5)"><Cushion /><g transform="translate(0 -62)"><BeaverHat s={1} feather={4 * Math.sin(t * 2)} /></g></g></Prop16>
    </Z>
  )};
};
// one row of mourners (simple flat figures, hats held to the chest), each a little different
const CrowdRow: React.FC<{n: number; span: number; seed: number; t: number}> = ({n, span, seed, t}) => {
  const coats = ['#3A3440', '#5E4A3A', '#2E3A4E', '#4E3A46', '#6E5E4E', '#3A4A3E'], skins = ['#C68E6A', '#A86F4A', '#E2B48E', '#8E5A3C', '#D8A27E'];
  return (
    <g>{Array.from({length: n}).map((_, i) => {
      const h = (i * 37 + seed * 11) % 17, x = -span / 2 + (i + 0.5) * (span / n) + (h - 8) * 6, c = coats[(i + seed) % 6], sk = skins[(i * 3 + seed) % 5];
      const bob = 2 * Math.sin(t * 1.2 + i + seed);
      return (
        <g key={i} transform={`translate(${x} ${bob})`}>
          <path d={rrectD(-34, -330, 68, 330, 26)} fill={c} />
          <path d={circleD(0, -380, 40)} fill={sk} />
          <path d={ellipseD(0, -250, 40, 12)} fill="#1E1A22" /><path d={rrectD(-24, -292, 48, 44, 8)} fill="#24222C" />
          <path d={circleD(-16, -262, 12)} fill={sk} /><path d={circleD(16, -262, 12)} fill={sk} />
        </g>
      );
    })}</g>
  );
};

// ======================= scene 7: the feather blows home; the bow; the door bursts (= frame 0) =======================
const S7 = {gust: SC.s7, roofs: 77.05, bow: 78.55, loop: SC.loop};
export const scene7 = (t: number, frame: number): R16 => {
  // A — close on the hat on its cushion (on the stand, the mourners behind): the gust lifts the whole feather off; it rolls
  if (t < S7.roofs) {
    const k = clamp01((t - (S7.gust + 0.35)) / 0.75), e = k * k;
    const fx = 40 + 420 * e, fy = -380 - 620 * e + 30 * Math.sin(t * 7) * k, rot = 14 + 300 * e;
    return {world: 'dawn', light: 'pearl', cam: path(on(0, -360, 230, 0.55, 2.0, 35, 600), [[S7.gust + 0.3, on(120, -480, 230, 0.5, 1.8, 35, 600), 0.7]])(t), body: (
      <Z>
        {Array.from({length: 6}).map((_, r) => <Prop16 key={r} x={0} d={700 + r * 300} name={`m7-${r}`} lit={false} haze={0.25 + r * 0.08}><CrowdRow n={10 + r * 3} span={1400 + r * 400} seed={r + 3} t={t} /></Prop16>)}
        <Prop16 x={0} d={230} name="cushion-stand"><path d={rrectD(-260, -230, 520, 230, 10)} fill="#3A2E44" /><path d={rrectD(-280, -250, 560, 30, 8)} fill="#4A3A56" /><g transform="translate(0 -250) scale(1.5)"><Cushion /><g transform="translate(0 -62)"><BeaverHat s={1} feather={0} plume={false} /></g></g></Prop16>
        <Prop16 x={0} d={226} name="feather7" lit={false}>{k <= 0 ? <g transform={`translate(${40 + 12 * Math.sin(t * 9) * sm(t, S7.gust, S7.gust + 0.35)} -492) rotate(${14 + 10 * Math.sin(t * 8) * sm(t, S7.gust, S7.gust + 0.35)})`}><Feather l={190 * 1.5} bend={10 * Math.sin(t * 7)} w={0.9 * 1.5} /></g> : <g transform={`translate(${fx} ${fy}) rotate(${rot})`}><Feather l={190 * 1.5} bend={20 * Math.sin(t * 6)} w={0.9 * 1.5} /></g>}</Prop16>
      </Z>
    )};
  }
  // B — over the roofs, close to camera, then down into the newspaper office's open window
  if (t < S7.bow) {
    const k = clamp01((t - S7.roofs) / (S7.bow - S7.roofs - 0.1)), e = k < 0.6 ? k / 0.6 : 1, f = sm(t, S7.roofs + 0.8, S7.bow - 0.1);
    const win: P = [760, -820];
    const near: P = [lerp(-700, 300, e) , -1200 + 160 * Math.sin(k * 5)];
    const fp = lp(near, win, f), d = lerp(250, 688, f), fs = lerp(2.4, 1, f);
    return {world: 'hill', light: 'clear', cam: on(lerp(-200, 520, sm(t, S7.roofs, S7.bow)), -1050, 700, 0.42, 0.95, 35, 300), body: (
      <Z>
        <Prop16 x={0} d={1300} name="roofs-far" haze={0.3}>{[-1500, -900, -300, 300, 900, 1500, 2100].map((x, i) => <g key={x} transform={`translate(${x} -40)`}><BayHouse c={i} seed={i} /></g>)}</Prop16>
        <Prop16 x={0} d={700} name="office-front"><g><path fillRule="evenodd" d={`${rrectD(400, -1500, 760, 1500, 0)} ${rrectD(win[0] - 130, win[1] - 150, 260, 300, 6)}`} fill="#D8C08E" /><path d={rrectD(400, -1560, 760, 70, 6)} fill="#8E5E3E" /><path d={rrectD(win[0] - 150, win[1] + 150, 300, 24, 4)} fill="#F4E8D8" /></g></Prop16>
        <Prop16 x={0} d={712} name="office-inside" lit={false}><path d={rrectD(win[0] - 140, win[1] - 160, 280, 320, 0)} fill="#6E5A44" /><g transform={`translate(${win[0] - 40} ${win[1] + 160}) scale(0.4)`}><Press a={t * 100} slam={0} /></g></Prop16>
        {[-700, -100].map((x, i) => <Prop16 key={x} x={x} d={720 + i * 40} name={`roof-${i}`}><g transform="translate(0 -40)"><BayHouse c={i + 2} seed={i + 4} /></g></Prop16>)}
        <Prop16 x={0} d={f > 0.97 ? 706 : d} name="feather7b" lit={false}><g transform={`translate(${fp[0]} ${fp[1]}) rotate(${40 + 360 * k + 30 * Math.sin(t * 5)})`}><Feather l={190 * fs} bend={22 * Math.sin(t * 6)} w={0.9 * fs} /></g></Prop16>
      </Z>
    )};
  }
  // C — the office: editor, printers, Gus, Nik and the policeman bow to the door, one after another (the camera moves
  // down the row with the bows). Then the door bursts: scene 1's frame 0 (the loop)
  if (t < S7.loop) {
    const row: [Look16, number][] = [['cop', -520], ['ed', -250], ['pr1', 20], ['pr2', 290], ['gus', 540], ['nik', 760]];
    const B0 = 79.1;
    const cam = path(on(-300, -400, D, 0.5, 1.45, 35, 300), [[78.75, on(-380, -400, D, 0.5, 1.5, 35, 300), 0.4], [B0, on(640, -330, D, 0.52, 1.5, 35, 300), 1.6]])(t);
    return {world: 'office', light: 'office', cam, body: (
      <Z>
        <Prop16 x={0} d={720} name="o-wall"><OfficeWall t={t} /></Prop16>
        <Prop16 x={-820} d={330} name="o-door"><OfficeDoor open={0} /></Prop16>
        {row.map(([look, x], i) => {
          const at = B0 + i * 0.2, k = clamp01((t - at) / 0.28), ant = t < at ? 0 : 0;
          const bow = Math.sin(Math.min(1, k) * Math.PI * 0.5) - 0.12 * Math.max(0, kick(t - at - 0.28, {rise: 0.02, damp: 6, w: 10})) + ant;
          const pre = bump(t, at - 0.2, at - 0.08, at - 0.04, at); // anticipation: a breath in, chest up
          const al = alive(t, 30 + i);
          const pz = body16(look, {...person16(look, t + i * 0.3, frame + i * 4, 'smile', -0.55), lid: blinks(frame, 30 + i), spine: 4 * pre - (look === 'nik' || look === 'gus' ? 22 : 28) * bow, headNod: 12 * bow + al.nod, pelvis: [al.sway + 8 * bow, 0], mouth: 'smirk', look: [-0.8, 0.2 * bow]});
          const ch = chestAt(look, pz, x), hd = headAt(look, pz, x);
          const near: 1 | -1 = 1, far: 1 | -1 = -1;
          pz.armR = bow > 0.05 ? aim(look, pz, x, [ch[0] - 10, ch[1] + (look === 'gus' || look === 'nik' ? 20 : -30)], near, [0.6, 0.8], 'open') : aim(look, pz, x, [x + 44, -240 * (look === 'nik' ? 0.5 : look === 'gus' ? 0.65 : 1)], near, [0.4, 1], 'relaxed');
          const hatTop: P = [hd[0] - 4, hd[1] - 30];
          const holdHat = false;
          pz.armL = holdHat && bow > 0.05 ? aim(look, pz, x, hatTop, far, [-0.6, 0.4], 'open') : aim(look, pz, x, [x - 44, -240 * (look === 'nik' ? 0.5 : look === 'gus' ? 0.65 : 1)], far, [-0.4, 1], 'relaxed');
          return <Cast16 key={look} look={look} x={x} d={D + (i % 2) * 6} name={`bow-${look}`} pose={pz} ready />;
        })}
      </Z>
    )};
  }
  return scene1(t - END, frame);
};
export const sceneLoop = (t: number, frame: number): R16 => scene1(t - END, frame);
export const _s16b57 = {SIX, Pose: 0 as unknown as Pose, SKIN16};
