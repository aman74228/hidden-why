// Short #17, PART 1 after scene 1 (SC.s2 .. SC.s3, 8.73 – 21.23 s). ONE street, one camera path, no cuts, no zooms.
//  B  8.73 – 15.4  same spot: the camera cranes up the leg as the paint rewinds to 1889, holds on the whole tower while
//                  twenty years pass (leaves, snow, the paint dulls to rust), comes down with a falling flake to the
//                  painter on the same leg; he scrapes ("rusty"), tips his purse: coins fall into the paint box at the
//                  leg's foot, where Vik (plain brown suit) reads the paper
//  C 15.4 – 21.23  the camera travels with Vik to the right: the press (lever, sheet, seal), the folding screen (the
//                  plain clothes fly over it, the homburg comes off the stand), out of the side door, into the hotel; he
//                  hands the letters to Nik in stride and climbs the stair behind its panelled wall. Nik runs out to the
//                  dealers, hands the letters round, and leads them back in; the camera starts to rise to the room.
// Screen direction: away from the tower = right.
import React from 'react';
import {Pose} from '../../flatgeo/Rig';
import {Hand2} from '../../flatgeo/arm2';
import {P, circleD, rrectD} from '../../flatgeo/style';
import {Cam3, W, H, frameOn} from '../camera';
import {hash} from '../physics';
import {gait, gaitArm} from '../gait';
import {Brush, C17P, CoinBox, Cradle, Flake, GovLetter, PaintPot, Paper17, SealStamp, Tower} from '../props17';
import {ST, PRESS_AT, TRAY_AT, SCREEN_AT, PRESS_TRAY_Y, PRESS_LEVER_PIVOT, SCREEN_H, D_ACT, leverEnd, stairY, street} from '../street17';
import {Cast16, Prop16, Z, body16, person16, sm} from './kit16';
import {Held, aim, alive, blinks, chestAt, headAt, skinOf, upr} from './h16';
import {flutter} from './s16a';
import {whoOf16} from './costume16';
import {R17, TD, TS, TX, D_V, edge, ease, scene1} from './s17a';
import {SC, T, clamp01, lerp} from './plan17';

// =====================================================================================================================
// timing (from the voice)
// =====================================================================================================================
const S = SC.s2, E = SC.s3;
const UP0 = T('you') + 0.02, UP1 = T('only') + 0.1; // the crane up the leg to the whole tower
const REW0 = T('you') + 0.05, REW1 = T('tower', 1) + 0.25; // rust → 1889 paint, sweeping up the leg ahead of the camera
const AGE0 = T('twenty') - 0.05, AGE1 = T('now') - 0.2; // 1889 → rust; the seasons
const SWAP = T('years') + 0.22; // the cast changes to 1925 while the tower is a small figure in the snow
const DN0 = T('now') - 0.2, DN1 = T('rusty') - 0.05; // down with the flake to the painter
const SCR0 = T('rusty') - 0.14, SCR1 = T('rusty') + 0.1; // the scrape
const PURSE0 = T('and', 1) - 0.25, TIP = T('and', 1) + 0.06; // the purse comes out, tips
const LOWER = T('fortune') + 0.12, IDEA = T('to', 0) + 0.05 > 14 ? T('fortune') + 0.5 : T('fortune') + 0.5, FOLD = T('fortune') + 0.62;
const WALK1 = T('paint') - 0.05; // Vik sets off to the press
const PULL0 = T('printed') + 0.02, PULL1 = PULL0 + 0.3, REL = PULL1 + 0.08;
const STEP2 = REL + 0.02; // a step to the tray
const STAMP = T('letter') + 0.02; // the seal hits the sheet
const PICK = STAMP + 0.2, WALK3 = PICK + 0.08; // the pile is picked up; off to the screen
const BEHIND = WALK3 + 4 * 0.28; // behind the screen
const CAP = BEHIND + 0.02, JACK = CAP + 0.12, SWAPLOOK = JACK + 0.05, HAT0 = JACK + 0.1, HAT1 = HAT0 + 0.18;
const WALK4 = HAT1 + 0.02;
const NIKX = 2020; // Nik waits just inside the lobby
const CLIMB = WALK4 + 4 * 0.27 + 0.02;

// =====================================================================================================================
// places (world x; y up is negative)
// =====================================================================================================================
const PX = -850, PY = -880, PD = 124; // the painter on his cradle, in front of the leg
const BOX: P = [-600, 0], BOXD = 116; // the paint box at the leg's foot
const VX0 = 200; // Vik reads the paper here
const FLAND: P = [PX + 120, PY - 14]; // the falling flake lands on the cradle's board
const PRESS = ST.press, LEV = PRESS_LEVER_PIVOT;
const SHEET_END: P = [PRESS - 170, PRESS_TRAY_Y - 6]; // the new sheet stops here on the tray (on top of the pile)
const STAMP_REST: P = [PRESS - 80, PRESS_TRAY_Y];
const DEAL = [{look: 'yd', x: 2790, d: 112}, {look: 'd1', x: 2905, d: 118}, {look: 'd2', x: 3170, d: 112}, {look: 'd3', x: 3290, d: 118}] as const;
const NIK_OUT = 2700; // where Nik's run stops, among the dealers
const GIVE = [0, 1, 2, 3].map((i) => 0 + i * 0.1); // offsets after Nik arrives

// =====================================================================================================================
// the camera: B = a crane on a fixed point, the whole tower, a descent riding the flake; C = one spline through keys
// =====================================================================================================================
const lens = {mm: 35, h: 260, N: 3.2, focus: D_V};
const C = (c: Cam3): Cam3 => ({...c, dof: 0.5, haze: 0.4, bgDim: 0.08});
type Fr = {sx: number; sy: number; scale: number};
const at = (pt: P, f: Fr): Cam3 => C(frameOn({x: pt[0], y: pt[1], d: D_V}, {sx: f.sx * W, sy: f.sy * H, scale: f.scale}, lens));
// the whole-tower wide, written for any anchor point (the same camera for every point)
// the tower fills the frame: its feet just inside the edges, the ground at 86% height
const WS1 = 0.031;
const wideFor = (pt: P, s = WS1): Fr => ({sx: 0.5 + ((pt[0] - TX) * s) / W, sy: 0.86 + (pt[1] * s) / H, scale: s});
const glide = (pt: P, a: Fr, b: Fr, kp: number, ks: number): Cam3 => at(pt, {sx: lerp(a.sx, b.sx, kp), sy: lerp(a.sy, b.sy, kp), scale: Math.exp(lerp(Math.log(a.scale), Math.log(b.scale), ks))});
const Q: P = [340, -470], QF: Fr = {sx: 0.5, sy: 0.32, scale: 1.5}; // scene 1's last framing
// the flake that brings the camera down (world path, accelerating)
const FTOP: P = [edge(-9000) - 260, -9000];
const flakeAt = (t: number): P => {
  const k = clamp01((t - DN0) / (DN1 - DN0)), kf = k * k * (1.6 - 0.6 * k);
  return [lerp(FTOP[0], FLAND[0], k) + 220 * Math.sin(k * 7) * (1 - k), lerp(FTOP[1], FLAND[1], kf)];
};
const PAINTERF: Fr = {sx: 0.5, sy: 0.45, scale: 1.28};
// C: keys [t, x, y, sy, scale]: Catmull-Rom through them (speed never drops to zero between keys)
const KEYS: [number, number, number, number, number][] = [
  [DN1, FLAND[0], FLAND[1], 0.45, 1.28],
  [PURSE0 + 0.05, FLAND[0] + 30, FLAND[1] + 20, 0.45, 1.24],
  [T('fortune') + 0.2, -220, -430, 0.53, 1.06],
  [WALK1 + 0.15, -60, -440, 0.5, 1.08],
  [PULL0 - 0.05, PRESS_AT + 130, -470, 0.47, 1.22],
  [STAMP, TRAY_AT + 110, -430, 0.47, 1.4],
  [WALK3 + 0.25, TRAY_AT + 200, -470, 0.47, 1.24],
  [BEHIND + 0.05, SCREEN_AT + 60, -520, 0.45, 1.18],
  [WALK4 + 0.3, SCREEN_AT + 260, -520, 0.46, 1.12],
  [CLIMB - 0.25, NIKX + 110, -560, 0.46, 1.05],
  [CLIMB + 0.5, 2520, -620, 0.46, 0.98],
  [CLIMB + 0.95, 2690, -680, 0.46, 1.0],
  [E + 0.4, 2420, -900, 0.5, 0.92],
];
const spline = (t: number) => {
  const K = KEYS, n = K.length;
  let i = 0;
  while (i < n - 2 && t > K[i + 1][0]) i++;
  const a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(n - 1, i + 2)];
  const u = clamp01((t - b[0]) / (c[0] - b[0])), h = c[0] - b[0];
  const out: number[] = [];
  for (let j = 1; j < 5; j++) {
    const f = (q: [number, number, number, number, number]) => (j === 4 ? Math.log(q[j]) : q[j]);
    // tangents (Catmull-Rom on uneven times); the first key starts from rest
    const m0 = i === 0 ? 0 : ((f(c) - f(a)) / (c[0] - a[0])) * h;
    const m1 = ((f(d) - f(b)) / Math.max(1e-6, d[0] - b[0])) * h * (i + 2 >= n ? 0 : 1);
    const u2 = u * u, u3 = u2 * u;
    out.push((2 * u3 - 3 * u2 + 1) * f(b) + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * f(c) + (u3 - u2) * m1);
  }
  return at([out[0], out[1]], {sx: 0.5, sy: out[2], scale: Math.exp(out[3])});
};
export const camP1 = (t: number): Cam3 => {
  if (t < DN0) {
    const kp = ease((t - UP0) / (UP1 - UP0)), ks = ease((t - UP0 - 0.2) / (UP1 - UP0 - 0.2));
    const drift = 1 + 0.04 * clamp01((t - UP1) / (DN0 - UP1)); // the wide breathes in a little
    const w = wideFor(Q);
    return glide(Q, QF, {...w, scale: w.scale * drift}, kp, ks);
  }
  if (t < DN1) {
    const k = ease((t - DN0) / (DN1 - DN0)), f = flakeAt(t), w = wideFor(f);
    return glide(f, {...w, scale: w.scale * 1.04}, PAINTERF, k, k);
  }
  return spline(t);
};

// =====================================================================================================================
// the tower: rust → 1889 sweeps up the leg (a paint line rising), holds, then dulls back to rust over twenty years
// =====================================================================================================================
const SWEEP_Y = (t: number) => -40000 * ease((t - REW0) / (REW1 - REW0)) ** 1.4;
const towerEl = (t: number) => {
  const age = sm(t, AGE0, AGE1), y = SWEEP_Y(t);
  const fresh = t > REW0 && age < 1;
  return (
    <>
      <Prop16 x={TX} d={TD} name="tower" lit={false}><Tower s={TS} detail={1} rust={0.7} t={t} /></Prop16>
      {fresh ? (
        <Prop16 x={TX} d={TD - 0.5} name="t89" lit={false}>
          <defs><clipPath id="sweep89"><rect x={-30000} y={y} width={60000} height={-y + 20} /></clipPath></defs>
          <g clipPath="url(#sweep89)" opacity={1 - age}><Tower s={TS} paint="1889" flags={y < -38000} detail={1} t={t} /></g>
        </Prop16>
      ) : null}
    </>
  );
};
// the seasons: autumn leaves, then snow, across the lens (screen space)
const Seasons: React.FC<{t: number}> = ({t}) => {
  if (t < AGE0 - 0.1 || t > AGE1 + 0.9) return null;
  const leaf = Array.from({length: 18}).map((_, i) => {
    const k = t - (AGE0 + i * 0.03);
    if (k < 0 || k > 1.4) return null;
    const x = ((i * 233) % 1180) - 50 + 120 * Math.sin(k * 3 + i), y = -80 + k * (900 + 200 * hash(i, 2)) + 40 * Math.sin(k * 5 + i);
    return <g key={`l${i}`} transform={`translate(${x} ${y})`}><Flake a={k * 300 + i * 40} fl={k * 2} s={2.6 + hash(i, 3)} c={i % 3 ? '#C8823A' : '#B0582E'} /></g>;
  });
  const snow = Array.from({length: 110}).map((_, i) => {
    const t0 = (AGE0 + AGE1) / 2 - 0.05 + (i % 20) * 0.02, k = t - t0;
    if (k < 0 || k > 1.6) return null;
    const o = 1 - clamp01((t - AGE1 - 0.3) / 0.5);
    const x = (i * 97) % 1100 + 30 * Math.sin(k * 2 + i), y = -40 + k * (700 + 300 * hash(i, 5)) + ((i * 53) % 600) - 300;
    const r = i % 4 === 0 ? 14 + 6 * hash(i, 6) : 6 + 5 * hash(i, 6); // a few big near-lens flakes
    return <path key={`s${i}`} d={circleD(x, y, r)} fill="#FFFFFF" opacity={(i % 4 === 0 ? 0.6 : 0.9) * o} />;
  });
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>{leaf}{snow}</svg>;
};

// =====================================================================================================================
// the painter: on the cradle, scrapes on "rusty", turns, takes out his purse and tips it over the paint box
// =====================================================================================================================
const painter = (t: number, frame: number) => {
  const turnK = sm(t, PURSE0 - 0.25, PURSE0 + 0.05);
  const turn = lerp(-0.55, 0.12, turnK);
  const look: [number, number] = t > DN1 - 0.3 && t < DN1 + 0.08 ? [0.2, 0.8] : turnK > 0.5 ? [0.4, 0.8] : t > SCR0 - 0.1 && t < SCR1 + 0.3 ? [-0.8, -0.2] : [-0.5, 0];
  const base = person16('paint', t, frame, t > SCR1 + 0.2 && t < PURSE0 ? 'smile' : 'idle', turn, {});
  const scr = sm(t, SCR0, SCR1);
  const pose: Pose = {...base, look, lean: (base.lean ?? 0) - 4 * Math.sin(Math.PI * scr), spine: (base.spine ?? 0) - 8 * Math.sin(Math.PI * scr) + 6 * sm(t, TIP - 0.1, TIP + 0.2), lid: blinks(frame, 9)};
  const pz = body16('paint', pose);
  const lx = (p: P): P => [p[0], p[1] - PY]; // world → his local (he stands on the board)
  // the scraper: wind-up up and back, a stroke down across the iron (overshoot), settle; then lowered
  const wind: P = [PX - 110, PY - 430], hit: P = [PX - 250, PY - 250], rest: P = [PX - 215, PY - 275], low: P = [PX + 70, PY - 210];
  const kW = sm(t, SCR0 - 0.18, SCR0), kS = sm(t, SCR0, SCR0 + 0.13), kR = sm(t, SCR0 + 0.13, SCR1 + 0.15), kL = sm(t, PURSE0 - 0.3, PURSE0);
  const start: P = [PX - 190, PY - 330];
  let r = lp2(start, wind, kW);
  r = lp2(r, hit, kS);
  r = lp2(r, rest, kR);
  r = lp2(r, low, kL);
  r = [r[0], r[1] - 40 * Math.sin(Math.PI * kS)]; // the stroke is an arc, not a line
  pz.armR = aim('paint', pz, PX, lx(r), 1, [0.6, 0.6], 'grip', -20);
  // the purse: from the belt, out over the board's edge, tipped
  const belt: P = [PX - 30, PY - 190], out: P = [PX + 150, PY - 280];
  const kO = sm(t, PURSE0, PURSE0 + 0.3);
  const purseP = lp2(belt, out, kO);
  const tip = sm(t, TIP, TIP + 0.16);
  pz.armL = turnK > 0.5 ? aim('paint', pz, PX, lx([purseP[0], purseP[1] - 30 * Math.sin(Math.PI * kO)]), -1, [-0.5, 0.8], 'grip', -70 * tip) : undefined;
  return {pz, purse: turnK > 0.5, tip, up: (s: -1 | 1) => upr('paint', pz, PX, s)};
};
const lp2 = (a: P, b: P, k: number): P => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const Purse: React.FC<{tip: number}> = ({tip}) => <g transform={`rotate(${-80 * tip})`}><path d="M -26 0 Q -32 54 0 58 Q 32 54 26 0 Z" fill="#7A5A3A" /><path d="M -28 0 L 28 0" stroke="#4E3A26" strokeWidth={8} /><path d="M -10 -2 q 10 -16 20 0" stroke="#4E3A26" strokeWidth={5} fill="none" /></g>;
// the coins: out of the tipped purse, falling into the box (each one lands, then sits in the box)
const COINS = 12, G = 5600;
const coinAt = (t: number, i: number) => {
  const t0 = TIP + 0.08 + i * 0.035, k = t - t0;
  if (k < 0) return null;
  const p0: P = [PX + 150 + 10 * hash(i, 1), PY - 250], vx = (BOX[0] - p0[0]) / 0.62 + 30 * (hash(i, 2) - 0.5);
  const y = p0[1] - 60 * k + 0.5 * G * k * k, x = p0[0] + vx * k;
  const top = -112;
  if (y >= top) return {land: true, x: BOX[0] - 44 + (i % 6) * 18, y: top};
  return {land: false, x, y};
};

// =====================================================================================================================
// Vik in Part 1: reads (plain suit) → the press → the screen (becomes the official) → the hotel → the stair
// =====================================================================================================================
const SEGS: [number, number, number, number][] = [[WALK1, PRESS_AT, 3, 0.27], [STEP2, TRAY_AT, 1, 0.3], [WALK3, SCREEN_AT, 4, 0.28], [WALK4, NIKX - 40 + 60, 4, 0.27], [CLIMB, ST.stairTop + 20, 6, 0.24]];
const vikGait = (t: number) => gait(t, VX0, SEGS, {who: 'vik'});
export const vikX = (t: number) => vikGait(t).x;
const HANDOFF = (() => { // the moment Vik's hand passes Nik (searched, so the two meet exactly)
  for (let q = WALK4; q < CLIMB + 0.4; q += 1 / 120) if (vikX(q) > NIKX - 95) return q;
  return WALK4 + 0.7;
})();
const lever = (t: number) => {
  if (t < PULL0) return 0;
  if (t < PULL1) return ease((t - PULL0) / (PULL1 - PULL0)) * 1.05;
  if (t < REL) return 1.05 - 0.05 * sm(t, PULL1, REL);
  const q = t - REL;
  return Math.max(0, Math.exp(-5 * q) * Math.cos(9 * q)); // springs back up, a small bounce
};
const sheetX = (t: number) => lerp(PRESS - 20, SHEET_END[0], ease((t - (PULL1 - 0.05)) / 0.28));
const vikP1 = (t: number, frame: number) => {
  const g = vikGait(t), x = g.x;
  const y = x > ST.stairFoot ? stairY(x) : 0;
  const look = t < SWAPLOOK ? 'plain' : 'off';
  // turn: reading (a little right), walks (side on), at the press (0.2, both hands show), behind the screen (front)
  const turnBase = t < WALK1 ? 0.15 : t < WALK3 - 0.1 ? 0.2 : t < BEHIND ? 0.2 : t < WALK4 - 0.1 ? 0 : 0.3;
  const turn = lerp(turnBase, g.dir * 1.0, g.env);
  const lowerK = sm(t, LOWER, LOWER + 0.25), idea = sm(t, IDEA, IDEA + 0.2), fold = sm(t, FOLD, FOLD + 0.18);
  const pullK = t > PULL0 - 0.12 && t < REL + 0.25 ? Math.sin(Math.PI * clamp01((t - PULL0 + 0.12) / (REL + 0.25 - PULL0 + 0.12))) : 0;
  const stampK = t > STAMP - 0.2 && t < STAMP + 0.12 ? Math.sin(Math.PI * clamp01((t - STAMP + 0.2) / 0.32)) : 0;
  const al = alive(t, 4);
  const base = person16(look, t, frame, idea > 0.5 && t < WALK3 ? 'smile' : 'idle', turn, {});
  const pose: Pose = {
    ...base, ...g.legs,
    pelvis: [0, g.dip + 26 * pullK + 14 * stampK],
    lean: g.lean + al.sway * 0.3 - 10 * pullK + 4 * stampK,
    spine: g.spine + 6 * stampK - 4 * pullK + 10 * (t < LOWER ? 1 : 1 - lowerK) * (t < WALK1 ? 1 : 0),
    headNod: (base.headNod ?? 0) + g.nod + al.nod + (t < LOWER ? 10 : 0) * (1 - lowerK),
    look: t < LOWER ? [0.15, 0.85] : t < IDEA + 0.3 ? [-0.9, 0.2] : t < WALK1 ? [0.2, 0] : t > PULL0 - 0.3 && t < STAMP + 0.2 ? [0.7, 0.4] : t > HANDOFF - 0.35 && t < HANDOFF + 0.25 ? [0.6, 0.6] : [0.7, 0],
    browR: {lift: 0.2 + 0.5 * idea * (1 - sm(t, WALK1 + 0.4, WALK1 + 0.8)), tilt: -12}, browL: {lift: 0.15, tilt: -6},
    mouth: idea > 0.5 && t < WALK1 + 0.6 ? 'smirk' : base.mouth,
    lid: blinks(frame, 4),
  };
  const pz = body16(look, pose);
  const L = (p: P): P => [p[0], p[1] - y]; // world → his local y (on the stair)
  // ---- the right hand
  const ch = chestAt(look, pz, x, 20);
  const readR: P = [x + 100, -250 + 60 * lowerK], readL: P = [x - 100, -250 + 60 * lowerK];
  let armR = aim(look, pz, x, readR, 1, [0.5, 0.8], 'grip');
  if (t > FOLD) armR = aim(look, pz, x, lp2(readR, [ch[0] + 10, ch[1] + 6], fold), 1, [0.5, 0.8], 'grip');
  if (t > FOLD + 0.2) armR = g.env > 0.02 ? gaitArm(g, 1) : aim(look, pz, x, [x + 60, -230], 1, [0.5, 0.9], 'relaxed');
  if (t > PULL0 - 0.18 && t < REL + 0.12) {
    const e = leverEnd(lever(t)), k = sm(t, PULL0 - 0.18, PULL0 - 0.02);
    const ep: P = [PRESS + e[0], e[1]];
    armR = aim(look, pz, x, k < 1 ? lp2([x + 70, -250], ep, k) : ep, 1, [0.6, 0.6], 'grip');
  }
  if (t > STAMP - 0.42 && t < STAMP + 0.26) {
    // to the stamp's handle; lift; down hard on the sheet; up; back to its place
    const handle = (p: P): P => [p[0], p[1] - 96];
    const kTo = sm(t, STAMP - 0.42, STAMP - 0.3), kUp = sm(t, STAMP - 0.3, STAMP - 0.16), kDn = clamp01((t - STAMP + 0.16) / 0.16) ** 2, kBk = sm(t, STAMP + 0.08, STAMP + 0.24);
    const over: P = [SHEET_END[0] + 30, PRESS_TRAY_Y - 120];
    let p = lp2([x + 70, -250], handle(STAMP_REST), kTo);
    p = lp2(p, handle(over), kUp);
    p = lp2(p, handle([SHEET_END[0] + 30, PRESS_TRAY_Y]), t < STAMP ? kDn : 1);
    if (t > STAMP + 0.05) p = lp2(handle([SHEET_END[0] + 30, PRESS_TRAY_Y]), handle(STAMP_REST), kBk);
    armR = aim(look, pz, x, p, 1, [0.6, 0.7], 'grip');
  }
  if (t > STAMP + 0.26 && t < STAMP + 0.5) armR = aim(look, pz, x, lp2(handleRest(), [x + 60, -230], sm(t, STAMP + 0.26, STAMP + 0.45)), 1, [0.5, 0.9], 'relaxed');
  // behind the screen: the cap off and over (right hand), then up for the homburg on the stand and onto his head
  const head = headAt(look, pz, x);
  if (t > CAP - 0.12 && t < WALK4 + 0.1) {
    const capK = sm(t, CAP - 0.12, CAP), tossK = sm(t, CAP, CAP + 0.1);
    const hatPt: P = [ST.screen + 70 - 42, -640], onHead: P = [head[0], head[1] - 60];
    let p = lp2([x + 60, -240], [head[0] + 10, head[1] - 50], capK);
    p = lp2(p, [head[0] - 90, head[1] - 150], tossK);
    p = lp2(p, hatPt, sm(t, HAT0 - 0.06, HAT0 + 0.06));
    p = lp2(p, onHead, sm(t, HAT0 + 0.06, HAT1));
    p = lp2(p, [x + 60, -240], sm(t, HAT1, WALK4 + 0.1));
    armR = aim(look, pz, x, p, 1, [0.6, 0.5], t > CAP && t < CAP + 0.06 ? 'open' : 'grip');
  }
  if (t > WALK4 + 0.1) armR = g.env > 0.02 ? gaitArm(g, 1) : aim(look, pz, x, [x + 60, -230], 1, [0.5, 0.9], 'relaxed');
  pz.armR = armR;
  // ---- the left hand: the paper; then free; then the pile of letters (picked up after the seal) until Nik takes it
  let armL = aim(look, pz, x, readL, -1, [-0.5, 0.8], 'grip');
  if (t > FOLD) armL = aim(look, pz, x, lp2(readL, [x - 60, -230], sm(t, FOLD, FOLD + 0.25)), -1, [-0.5, 0.9], 'relaxed');
  if (t > FOLD + 0.3) armL = g.env > 0.02 ? gaitArm(g, -1) : aim(look, pz, x, [x - 60, -230], -1, [-0.5, 0.9], 'relaxed');
  const pileT: P = [SHEET_END[0] - 6, PRESS_TRAY_Y - 10];
  const carry = (): P => [x + 64 + 6 * g.swing, -300 + g.dip];
  if (t > PICK - 0.25) {
    const kTo = sm(t, PICK - 0.25, PICK), kUp = sm(t, PICK + 0.02, PICK + 0.22);
    let p = lp2([x - 60, -230], pileT, kTo);
    p = lp2(p, carry(), kUp);
    if (t > HANDOFF - 0.3) p = lp2(carry(), [NIKX - 20, -230], sm(t, HANDOFF - 0.3, HANDOFF));
    if (t > HANDOFF + 0.02) p = lp2([NIKX - 20, -230], [x - 40, -230], sm(t, HANDOFF + 0.02, HANDOFF + 0.3));
    armL = aim(look, pz, x, L(p), -1, [-0.4, 0.9], 'grip');
    if (t > HANDOFF + 0.3) armL = gaitArm(g, -1);
  }
  pz.armL = armL;
  const hasPile = t > PICK && t < HANDOFF;
  const hat = look === 'off' ? t > HAT1 - 0.02 : t < CAP + 0.02;
  return {x, y, look, pz, hasPile, paper: t < FOLD + 0.18, fold, hat, up: (s: -1 | 1) => upr(look, pz, x, s)};
};
const handleRest = (): P => [STAMP_REST[0], STAMP_REST[1] - 96];

// =====================================================================================================================
// Nik and the dealers
// =====================================================================================================================
const NIKRUN0 = HANDOFF + 0.08;
const nikG = (t: number) => gait(t, NIKX, [[NIKRUN0, NIK_OUT, 5, 0.15], [NIK_OUT_T() + 0.5, ST.stairFoot - 140, 6, 0.15]], {who: 'nik', run: true});
function NIK_OUT_T() { return NIKRUN0 + 5 * 0.15; }
const nik = (t: number, frame: number) => {
  const g = nikG(t), x = g.x, arrive = NIK_OUT_T();
  const turn = lerp(t < NIKRUN0 ? -0.7 : t < arrive + 0.45 ? 0.6 : -0.6, g.dir * 1.0, g.env);
  const base = person16('nik17', t, frame, t > arrive && t < arrive + 0.5 ? 'smile' : 'idle', turn, {});
  const pose: Pose = {...base, ...g.legs, pelvis: [0, g.dip], lean: g.lean, spine: g.spine, headNod: (base.headNod ?? 0) + g.nod, look: t < NIKRUN0 ? [-0.7, -0.6] : [g.dir * 0.8, 0], lid: blinks(frame, 2)};
  const pz = body16('nik17', pose);
  // right hand: up to take the pile, carries it (in front, chest high), fans it out to the dealers
  const take: P = [NIKX - 20, -230];
  let armR = aim('nik17', pz, x, lp2([x + 30, -60], take, sm(t, HANDOFF - 0.3, HANDOFF)), 1, [0.5, 0.8], 'open');
  if (t > HANDOFF) armR = aim('nik17', pz, x, [x + 36 * (turn > 0 ? 1 : -1), -150 + 0.5 * g.dip], 1, [0.5, 0.8], 'grip');
  const offer = (i: number) => arrive + 0.02 + GIVE[i];
  if (t > arrive - 0.05 && t < arrive + 0.5) {
    const i = Math.max(0, Math.min(3, Math.floor((t - arrive) / 0.1)));
    const dx = DEAL[i].x - x, reach: P = [x + Math.sign(dx) * 70, -170];
    armR = aim('nik17', pz, x, lp2([x + 36, -150], reach, sm(t, offer(i) - 0.08, offer(i))), 1, [0.5, 0.8], 'grip');
  }
  pz.armR = armR;
  // the left arm waves "this way" as he turns back
  if (t > arrive + 0.35 && t < arrive + 0.9) pz.armL = aim('nik17', pz, x, [x - 90, -260 - 30 * Math.sin((t - arrive) * 18)], -1, [-0.5, 0.6], 'open');
  else if (g.env > 0.02) pz.armL = gaitArm(g, -1);
  const left = 4 - DEAL.filter((_, i) => t > offer(i)).length;
  return {x, pz, left, hasPile: t > HANDOFF, up: (s: -1 | 1) => upr('nik17', pz, x, s)};
};
const dealer = (i: number, t: number, frame: number) => {
  const q = DEAL[i], arrive = NIK_OUT_T(), got = arrive + 0.02 + GIVE[i];
  const go = arrive + 0.6 + 0.12 * i;
  const g = gait(t, q.x, [[go, q.x - 520, 4, 0.3]], {who: whoOf16(q.look), stop: false});
  const turn = lerp(t < got + 0.5 ? -0.45 : -0.5, -1.0, g.env);
  const base = person16(q.look, t, frame, t > got && t < go ? 'smile' : 'idle', turn, {});
  const pose: Pose = {...base, ...g.legs, pelvis: [0, g.dip], lean: (base.lean ?? 0) + g.lean, spine: (base.spine ?? 0) + g.spine, look: [-0.8, 0.1], lid: blinks(frame, 11 + i)};
  const pz = body16(q.look, pose);
  // reaches for his letter, then holds it up to read as he walks
  const nikHand: P = [nikG(got).x + 70 * Math.sign(q.x - nikG(got).x), -170];
  const hold: P = [g.x - 70, -330];
  const kR = sm(t, got - 0.14, got), kB = sm(t, got + 0.02, got + 0.25);
  pz.armR = aim(q.look, pz, g.x, lp2(lp2([g.x - 40, -240], [nikHand[0] + 10, nikHand[1] - 20], kR), hold, kB), 1, [0.5, 0.8], kR > 0.5 ? 'grip' : 'open');
  if (g.env > 0.02) pz.armL = gaitArm(g, -1);
  return {x: g.x, pz, got: t > got, up: (s: -1 | 1) => upr(q.look, pz, g.x, s)};
};

// =====================================================================================================================
// the clothes over the screen (the cap, then the brown jacket: thrown, they arc over and drape on its top edge)
// =====================================================================================================================
const thrown = (t: number, t0: number, p0: P, p1: P, h: number) => {
  const k = clamp01((t - t0) / 0.32);
  return {p: [lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k) - h * Math.sin(Math.PI * k)] as P, a: -160 * k, k};
};
const CapProp: React.FC = () => <g><path d="M -40 0 Q -40 -34 0 -38 Q 40 -34 42 0 Z" fill="#5E4630" /><path d="M 30 -4 Q 60 -2 70 8 L 34 8 Z" fill="#4E3A26" /></g>;
const JacketProp: React.FC<{drape: number}> = ({drape}) => <g><path d={`M -70 0 L 70 0 L ${60 + 10 * drape} ${90 + 60 * drape} L ${-60 - 10 * drape} ${90 + 60 * drape} Z`} fill="#7A5A3E" /><path d={`M -70 0 L ${-90 - 10 * drape} ${60 + 70 * drape} L -60 ${70 + 40 * drape} Z M 70 0 L ${90 + 10 * drape} ${60 + 70 * drape} L 60 ${70 + 40 * drape} Z`} fill="#6A4C34" /><path d="M -14 0 L 0 40 L 14 0 Z" fill="#F0E8D8" /></g>;

// =====================================================================================================================
// THE SCENE
// =====================================================================================================================
export const scenePart1 = (t: number, frame: number): R17 => {
  const cam = camP1(t);
  if (t < SWAP) {
    // the scene-1 cast and set (they are tiny figures by the time the cast changes), the tower repainting
    const r = scene1(t, frame, {tower: towerEl(t)});
    return {...r, cam, card: false, close: false, fg: <Seasons t={t} />};
  }
  const v = vikP1(t, frame), p = painter(t, frame), n = nik(t, frame);
  const ds = [0, 1, 2, 3].map((i) => dealer(i, t, frame));
  const lev = lever(t), sx = sheetX(t);
  const sealed = t > STAMP, sq = t > STAMP ? Math.exp(-9 * (t - STAMP)) : 0;
  const flakeBig = t > SCR0 + 0.1 ? flutter(t - SCR0 - 0.1, [PX - 240, PY - 290], [-60, -40], {floor: 0, seed: 13, vt: 300}) : null;
  const landed = t > DN1 ? {x: FLAND[0], y: FLAND[1], a: 30} : null;
  const coins = Array.from({length: COINS}).map((_, i) => coinAt(t, i));
  const inBox = coins.filter((c) => c?.land).length;
  const cap = thrown(t, CAP, [v.x + 10, -560], [ST.screen - 90, -SCREEN_H - 6], 160), jack = thrown(t, JACK, [v.x, -470], [ST.screen + 40, -SCREEN_H - 4], 200);
  const skinV = skinOf(v.look);
  const pileEl = (w = 70) => <g>{[2, 1, 0].map((i) => <g key={i} transform={`translate(${i * 3} ${-i * 3})`}><GovLetter w={w} seal={i === 0 ? 1 : 1} squash={0} /></g>)}</g>;
  const body = (
    <Z>
      {towerEl(t)}
      <Prop16 x={0} d={TD - 2} name="pier" lit={false}><path d={rrectD(-7200, -150, 7340, 150, 6)} fill={C17P.stoneDk} /><path d={rrectD(-7200, -150, 7340, 18, 6)} fill={C17P.stone} /></Prop16>
      {street({id: 'p1', lever: lev, screenStand: {hat: t < HAT0 + 0.02, cane: false}})}
      {/* the painter's cradle, pots, and the flakes */}
      <Prop16 x={PX} y={PY} d={PD - 2} name="cradle"><Cradle L={1400} /></Prop16>
      <Prop16 x={PX + 110} y={PY} d={PD - 1} name="cpot"><PaintPot /></Prop16>
      <Cast16 look="paint" x={PX} y={PY} d={PD} name="painter" pose={p.pz} ready holdR={<Held up={p.up(1)} skin={skinOf('paint')}><Brush /></Held>} holdL={p.purse ? <Held up={p.up(-1)} skin={skinOf('paint')} dy={6}><Purse tip={p.tip} /></Held> : undefined} />
      <Prop16 x={0} d={PD - 3} name="flakes" lit={false}>
        {t > DN0 && t < DN1 ? (() => { const f = flakeAt(t); return <g transform={`translate(${f[0]} ${f[1]})`}><Flake a={t * 400} fl={t * 3} s={2.2} /></g>; })() : null}
        {landed ? <g transform={`translate(${landed.x} ${landed.y})`}><Flake a={landed.a} s={1.6} /></g> : null}
        {flakeBig && !flakeBig.down ? <g transform={`translate(${flakeBig.x} ${flakeBig.y})`}><Flake a={flakeBig.a} fl={flakeBig.fl} s={2.4} /></g> : null}
        {coins.map((c, i) => (c && !c.land ? <path key={i} d={circleD(c.x, c.y, 13)} fill={C17P.brass} stroke={C17P.brassDk} strokeWidth={3} /> : null))}
      </Prop16>
      <Prop16 x={BOX[0]} d={BOXD} name="box"><CoinBox n={inBox} /></Prop16>
      <Prop16 x={BOX[0] - 150} d={BOXD + 1} name="pots"><PaintPot /><g transform="translate(-100 0)"><PaintPot c="#5E6E7E" /></g></Prop16>
      {/* the press's sheet, pile and stamp (on the tray) */}
      <Prop16 x={0} d={D_ACT - 3} name="trayitems" lit={false}>
        <defs><clipPath id="outOfPress"><rect x={-20000} y={-3000} width={20000 + PRESS - 70} height={4000} /></clipPath></defs>
        {t < PICK ? <g transform={`translate(${SHEET_END[0]} ${PRESS_TRAY_Y})`}>{[0, 1, 2].map((i) => <path key={i} d={rrectD(-50, -6 - i * 5, 100, 5, 1)} fill={C17P.paper} stroke={C17P.paperDk} strokeWidth={1} />)}</g> : null}
        {t > PULL1 - 0.06 && t < PICK ? <g clipPath="url(#outOfPress)"><g transform={`translate(${sx} ${PRESS_TRAY_Y - 18}) scale(1 0.3)`}><GovLetter w={100} seal={sealed ? 1 : 0} squash={sq} /></g></g> : null}
        {t < STAMP - 0.3 || t > STAMP + 0.24 ? <g transform={`translate(${STAMP_REST[0]} ${STAMP_REST[1]})`}><SealStamp /></g> : null}
      </Prop16>
      {/* the clothes over the screen */}
      <Prop16 x={0} d={D_ACT - 15} name="clothes" lit={false}>
        {t > CAP ? <g transform={`translate(${cap.p[0]} ${cap.p[1]}) rotate(${cap.k < 1 ? cap.a : -20})`}><CapProp /></g> : null}
        {t > JACK ? <g transform={`translate(${jack.p[0]} ${jack.p[1]}) rotate(${jack.k < 1 ? jack.a * 0.5 : 0})`}><JacketProp drape={jack.k} /></g> : null}
      </Prop16>
      <Cast16 look={v.look} x={v.x} y={v.y} d={D_V} name="vik" pose={v.pz} ready xtra={{hat: v.hat, fb: 4 * Math.sin(t * 2.4)}}
        holdR={v.paper ? <Held up={v.up(1)} skin={skinV} dx={-100} dy={0}><Paper17 w={240} open={1 - 0.75 * v.fold} /></Held> : t > STAMP - 0.3 && t < STAMP + 0.24 ? <Held up={v.up(1)} skin={skinV} dx={0} dy={96}><SealStamp /></Held> : undefined}
        holdL={v.hasPile ? <Held up={v.up(-1)} skin={skinV} dx={0} dy={20}>{pileEl()}</Held> : undefined} />
      <Cast16 look="nik17" x={n.x} d={100} name="nik" pose={n.pz} ready holdR={n.hasPile && n.left > 0 ? <Held up={n.up(1)} skin={skinOf('nik17')} dx={0} dy={16}>{pileEl(56)}</Held> : undefined} />
      {ds.map((q, i) => <Cast16 key={i} look={DEAL[i].look} x={q.x} d={DEAL[i].d} name={DEAL[i].look} pose={q.pz} ready holdR={q.got ? <Held up={q.up(1)} skin={skinOf(DEAL[i].look)} dy={20}><GovLetter w={60} /></Held> : undefined} />)}
    </Z>
  );
  return {world: 'champ', light: 'morning', cam, body, fg: <Seasons t={t} />};
};
export const _p1 = {SCREEN_AT, TRAY_AT, LEV, Hand: null as unknown as Hand2, HANDOFF, D_ACT};
