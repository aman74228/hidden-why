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
import {Arm, Pose} from '../../flatgeo/Rig';
import {Hand2} from '../../flatgeo/arm2';
import {P, circleD, rrectD} from '../../flatgeo/style';
import {Cam3, W, H, frameOn} from '../camera';
import {hash} from '../physics';
import {gait, gaitArm} from '../gait';
import {Brush, C17P, CoinBox, Cradle, Flake, GovLetter, Leaf, PaintPot, Paper17, SealStamp, Tower} from '../props17';
import {ST, PRESS_AT, TRAY_AT, SCREEN_AT, PRESS_TRAY_Y, PRESS_LEVER_PIVOT, SCREEN_H, D_ACT, leverEnd, stairY, street, STAND_HAT, Homburg} from '../street17';
import {Cast16, Prop16, REC16, Z, body16, person16} from './kit16';
import {HandKey, chain, easeIn3, sidePole, sm} from './motion17';
import {Held, aim, alive, blinks, chestAt, grip, handAt, headAt, reproj, shoulderAt, skinOf, upr} from './h16';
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
const SWAP = T('now') + 0.24; // the cast changes to 1925 once the camera is on the leg (no street in frame: nothing pops)
const DN0 = T('now') - 0.2, DN1 = T('rusty') - 0.05; // down with the flake to the painter
const SCR0 = T('rusty') - 0.14, SCR1 = T('rusty') + 0.1; // the scrape
const STK = [SCR0 - 0.04, SCR0 + 0.3], STK_D = 0.16; // two strokes of the scraper
const PURSE0 = T('and', 1) - 0.25, TIP = T('and', 1) + 0.06; // the purse comes out, tips
const LOWER = T('fortune') + 0.12, IDEA = T('to', 0) + 0.05 > 14 ? T('fortune') + 0.5 : T('fortune') + 0.5, FOLD = T('fortune') + 0.62;
const SHEET_END_X = ST.press - 225; // where the new sheet stops on the tray
const WALK1 = T('paint') - 0.05; // Vik sets off to the press
// the folded paper: carried in the near hand to the press, laid on the table's end (no pocket: it hid behind him)
const PUT0 = T('printed') + 0.14, PAPER_T: P = [SHEET_END_X - 78, 0];
const PULL0 = T('printed') + 0.02, PULL1 = PULL0 + 0.3, REL = PULL1 + 0.08;
const STEP2 = REL + 0.02; // a step to the tray
const STAMP = T('letter') + 0.12; // the seal hits the sheet (still on the word: room for an unhurried lift)
const PICK = STAMP + 0.2, WALK3 = PICK + 0.08; // the pile is picked up; off to the screen
const BEHIND = WALK3 + 4 * 0.24; // behind the screen
// the change: cap grabbed (reached for on the last step) → tossed; the jacket flies; the homburg off the stand, onto his head
const CAP = BEHIND + 0.02, JACK = CAP + 0.16, SWAPLOOK = JACK + 0.05, HAT0 = CAP + 0.36, HAT1 = CAP + 0.66;
const WALK4 = HAT1 + 0.02;
const ST_ON = STAMP - 0.3, ST_OFF = STAMP + 0.28; // the stamp is in his hand (picked up at its handle, put back)
const HG = HAT0 + 0.04; // the hand closes on the homburg's crown (it leaves the stand at HG + 0.02)
const NIKX = 2060; // Nik waits just inside the hotel's side door
const VSTOP = NIKX - 110; // Vik stops in front of him and hands over the pile
const HANDOFF = WALK4 + 4 * 0.2 + 0.06; // their hands meet (Vik has just set his foot down)
const CLIMB = 21.3; // Vik watches Nik go, then (Part 2) goes on to the stair and up: in Part 1 he would leave the frame half cut

// =====================================================================================================================
// places (world x; y up is negative)
// =====================================================================================================================
const PX = -1150, PY = -880, PD = 124; // the painter on his cradle, in front of the leg
// the scraper strokes (world, on the joint plate behind him): [start 1, end 1, start 2, end 2]
const STROKES: P[] = [[PX - 220, PY - 380], [PX - 130, PY - 262], [PX - 182, PY - 398], [PX - 92, PY - 282]];
const BOX: P = [PX + 150, 0], BOXD = 116; // the paint box at the leg's foot
const VX0 = 200; // Vik reads the paper here
const FLAND: P = [PX + 120, PY - 14]; // the falling flake lands on the cradle's board
const PRESS = ST.press, LEV = PRESS_LEVER_PIVOT;
const SHEET_END: P = [SHEET_END_X, PRESS_TRAY_Y - 6]; // the new sheet stops here on the tray (on top of the pile)
const STAMP_REST: P = [PRESS - 105, PRESS_TRAY_Y];
const D_PRESS = D_ACT + 4, D_ITEMS = D_ACT - 3; // the press (lever) and the tray items are drawn on these planes
const NIK_OUT = 2620; // where Nik's run stops: in the middle of the dealers, by the hotel's front door
// the dealers wait in a loose ring round that spot (two in front, two behind); Nik serves right, left, right, left
// the dealers stand round the door: a front pair (d 106) and a back pair (d 124), one of each on either side of Nik
// the tall pair behind Nik (their heads clear his), the short one (d3) and d2 in front on either side
const DEAL = [{look: 'yd', x: NIK_OUT - 200, d: 110, side: -1, to: NIK_OUT - 120}, {look: 'd1', x: NIK_OUT + 250, d: 92, side: 1, to: NIK_OUT + 215}, {look: 'd2', x: NIK_OUT + 300, d: 114, side: 1, to: NIK_OUT + 285}] as const; // tall dealer left; on the right the short one in front, the tall one behind him (his face above): Nik lifts the pile to the back one. All left of the hotel's right pillar (x 2910).
const TUCK = HANDOFF + 0.3; // the pile changes hands at his chest (right → left)
const NIKRUN0 = HANDOFF + 0.1, NIK_STEPS = 6, NIK_STEP = 0.14;
const ARRIVE = NIKRUN0 + NIK_STEPS * NIK_STEP; // on "dealers"
const GIVE = [0.1, 0.4, 0.74]; // one hand-off at a time (0.3 s apart: each reads); the third is just after Part 1 // each dealer takes a letter from the held-out pile this long after Nik stops
// where Nik's hand and each dealer's hand meet (Nik's plane)
const PILE_OUT: P = [NIK_OUT + 40, -104]; // chest high: under his face // Nik holds the pile out here (his plane)
const PILE_HI: P = [NIK_OUT + 80, -180]; // lifted up and out to his side (clear of his face) for the dealer at the back
const MEET = (i: number): P => i === 2 ? [PILE_HI[0], PILE_HI[1] - 40] : [PILE_OUT[0] + DEAL[i].side * 30, PILE_OUT[1] - 40]; // the letters' lower half (they stand above Nik's hand)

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
const Q: P = [410, -470], QF: Fr = {sx: 0.5, sy: 0.32, scale: 1.5}; // scene 1's last framing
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
  [TIP + 0.3, PX + 170, -600, 0.5, 0.98], // purse and box in one frame while the coins fall
  [T('fortune') + 0.35, -400, -440, 0.56, 0.8], // the box and Vik with his paper, both in frame
  [WALK1 + 0.15, -60, -440, 0.5, 1.08],
  [PULL0 - 0.05, PRESS_AT + 130, -470, 0.47, 1.22],
  [STAMP, TRAY_AT + 110, -430, 0.47, 1.4],
  [WALK3 + 0.25, TRAY_AT + 200, -470, 0.47, 1.24],
  [BEHIND + 0.05, SCREEN_AT + 60, -520, 0.45, 1.18],
  [WALK4 + 0.3, SCREEN_AT + 260, -520, 0.46, 1.12],
  [HANDOFF, NIKX - 60, -330, 0.58, 1.38],
  [NIKRUN0 + 0.5, 2360, -330, 0.6, 1.4],
  [ARRIVE + 0.05, NIK_OUT + 30, -330, 0.6, 1.4],
  [E, NIK_OUT + 40, -335, 0.6, 1.44],
  [E + 0.5, NIK_OUT + 50, -345, 0.6, 1.46],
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
const driftW = (t: number) => 1 + 0.12 * sm(t, UP1 - 0.4, DN0 + 0.3);
export const camP1 = (t: number): Cam3 => {
  if (t < DN0) {
    const kp = ease((t - UP0) / (UP1 - UP0)), ks = ease((t - UP0 - 0.2) / (UP1 - UP0 - 0.2));
    const drift = driftW(t); // the wide keeps pushing in (never a held postcard)
    const w = wideFor(Q);
    return glide(Q, QF, {...w, scale: w.scale * drift}, kp, ks);
  }
  if (t < DN1) {
    // anchored on the flake, handing over to its landing spot as it nears it (the camera settles before the touch-down)
    const k = sm(t, DN0, DN1), f = flakeAt(t), w = wideFor(f);
    const an = lp2(f, FLAND, ease((t - DN0 - 0.35 * (DN1 - DN0)) / (0.65 * (DN1 - DN0))));
    return glide(an, {...w, scale: w.scale * driftW(t)}, PAINTERF, k, k);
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
    return <g key={`l${i}`} transform={`translate(${x} ${y})`}><Leaf a={k * 300 + i * 40} fl={k * 2} s={1.5 + 0.7 * hash(i, 3)} c={['#C8823A', '#B0582E', '#D9A548'][i % 3]} /></g>;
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
  const alP = alive(t, 9);
  const pose: Pose = {...base, look, headNod: (base.headNod ?? 0) + 1.6 * alP.nod, lean: (base.lean ?? 0) + alP.sway - 4 * Math.sin(Math.PI * scr), spine: (base.spine ?? 0) - 8 * Math.sin(Math.PI * scr) + 6 * sm(t, TIP - 0.1, TIP + 0.2), lid: blinks(frame, 9)};
  const pz = body16('paint', pose);
  const lx = (p: P): P => [p[0], p[1] - PY]; // world → his local (he stands on the board)
  // the scraper: wind-up up and back, a stroke down across the iron (it bites: a hit), a short follow-through, settle;
  // then lowered as he turns to the box. One continuous hand path (each key eases from where the hand is)
  // two strokes of the blade down across the rust patch on the joint plate behind him (each leaves a clean streak)
  const [a1, b1, a2, b2] = STROKES, low: P = [PX + 70, PY - 210];
  const start: P = [PX - 190, PY - 330];
  const cR = chain(t, start, [
    {t: STK[0] - 0.3, d: 0.28, to: () => a1}, // the blade onto the iron
    {t: STK[0], d: STK_D, to: () => b1, e: easeIn3}, // stroke 1 (it bites)
    {t: STK[1] - 0.18, d: 0.16, to: () => a2}, // back up, a little to the side
    {t: STK[1], d: STK_D, to: () => b2, e: easeIn3}, // stroke 2
    {t: PURSE0 - 0.02, d: 0.38, to: () => low},
  ]);
  pz.armR = aim('paint', pz, PX, lx(cR.p), 1, [0.6, 0.6], 'grip', -20);
  // the purse: the hand comes up from his side to the belt, takes the purse, out over the board's edge, tipped
  const side0: P = [PX - 40, PY - 120], belt: P = [PX - 30, PY - 190], out: P = [PX + 150, PY - 280];
  const cL = chain(t, side0, [
    {t: PURSE0 - 0.4, d: 0.3, to: () => belt},
    {t: PURSE0, d: 0.34, to: () => out, via: () => [PX + 60, PY - 300]},
  ]);
  const tip = sm(t, TIP, TIP + 0.16);
  pz.armL = aim('paint', pz, PX, lx(cL.p), -1, [-0.5, 0.8], t > PURSE0 - 0.12 ? 'grip' : 'relaxed', -70 * tip);
  return {pz, purse: turnK > 0.5, tip, up: (s: -1 | 1) => upr('paint', pz, PX, s)};
};
// the riveted joint plate on the leg behind the painter, with the rust patch he scrapes: each stroke leaves a bright
// streak of clean iron, and rust flakes fall from the blade
const JointPlate: React.FC<{t: number}> = ({t}) => {
  const x0 = PX - 330, y0 = PY - 500, w = 470, h = 330;
  const rv = Array.from({length: 7}, (_, i) => i);
  return (
    <g>
      <path d={rrectD(x0, y0, w, h, 10)} fill={C17P.iron} />
      <path d={rrectD(x0, y0, w, 16, 8)} fill={C17P.ironLt} opacity={0.6} />
      {rv.map((i) => [[x0 + 18 + i * (w - 36) / 6, y0 + 22], [x0 + 18 + i * (w - 36) / 6, y0 + h - 20], [x0 + 20, y0 + 22 + i * (h - 44) / 6], [x0 + w - 20, y0 + 22 + i * (h - 44) / 6]].map(([cx, cy], j) => <circle key={`${i}-${j}`} cx={cx} cy={cy} r={7} fill={C17P.ironDk} />))}
      <path d={`M ${PX - 230} ${PY - 410} q 40 -30 90 -6 q 50 -10 70 34 q 30 40 6 82 q -10 46 -60 52 q -50 14 -84 -22 q -40 -28 -30 -70 q -8 -48 8 -70 Z`} fill={C17P.rust} />
      {Array.from({length: 9}, (_, i) => <circle key={i} cx={PX - 210 + 110 * hash(i, 7)} cy={PY - 390 + 130 * hash(i, 8)} r={4 + 6 * hash(i, 9)} fill={C17P.rustDk} />)}
      {[0, 1].map((i) => { const k = sm(t, STK[i], STK[i] + STK_D), a = STROKES[2 * i], b = STROKES[2 * i + 1]; return k > 0 ? <path key={i} d={`M ${a[0]} ${a[1]} L ${lerp(a[0], b[0], k)} ${lerp(a[1], b[1], k)}`} stroke={C17P.ironHi} strokeWidth={20} strokeLinecap="round" /> : null; })}
      {[0, 1].flatMap((i) => Array.from({length: 5}, (_, j) => { const k = t - STK[i] - 0.04 * j; if (k < 0 || k > 1.2) return null; const b = STROKES[2 * i + 1]; return <g key={`${i}-${j}`} transform={`translate(${b[0] + (60 * hash(j, i) - 30) + 40 * k} ${b[1] + 260 * k * k + 30 * k})`}><Flake a={90 * k + 60 * j} fl={k * 2 + hash(j, 3)} s={0.5} /></g>; }))}
    </g>
  );
};
const lp2 = (a: P, b: P, k: number): P => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const Purse: React.FC<{tip: number}> = ({tip}) => <g transform={`rotate(${-80 * tip})`}><path d="M -26 0 Q -32 54 0 58 Q 32 54 26 0 Z" fill="#7A5A3A" /><path d="M -28 0 L 28 0" stroke="#4E3A26" strokeWidth={8} /><path d="M -10 -2 q 10 -16 20 0" stroke="#4E3A26" strokeWidth={5} fill="none" /></g>;
// the coins: out of the tipped purse, falling into the box (each one lands, then sits in the box)
const COINS = 12, G = 5600;
const coinAt = (t: number, i: number) => {
  const t0 = TIP + 0.06 + i * 0.022 + 0.07 * hash(i, 5), k = t - t0; // a handful that spills, not a string of beads
  if (k < 0) return null;
  const p0: P = [PX + 150 + 10 * hash(i, 1), PY - 250], vx = (BOX[0] - p0[0]) / 0.62 + 140 * (hash(i, 2) - 0.5);
  const y = p0[1] - (20 + 160 * hash(i, 3)) * k + 0.5 * G * k * k, x = p0[0] + vx * k;
  const top = -112;
  if (y >= top) return {land: true, x: BOX[0] - 44 + (i % 6) * 18, y: top};
  return {land: false, x, y};
};

// =====================================================================================================================
// Vik in Part 1: reads (plain suit) → the press → the screen (becomes the official) → the hotel → the stair
// =====================================================================================================================
const SEGS: [number, number, number, number][] = [[WALK1, PRESS_AT, 3, 0.27], [STEP2, TRAY_AT, 1, 0.3], [WALK3, SCREEN_AT, 4, 0.24], [WALK4, VSTOP, 4, 0.2], [CLIMB, ST.stairTop + 20, 9, 0.24]];
const vikGait = (t: number) => gait(t, VX0, SEGS, {who: 'vik'});
export const vikX = (t: number) => vikGait(t).x;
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
  // the body turns into a walk over ~0.5 s (the gait's own envelope ramps in 0.18 s: a turn that fast reads as a snap)
  let envS = 0; for (let i = -5; i <= 5; i++) envS += vikGait(t + i * 0.05).env / 11;
  const turn = lerp(turnBase, g.dir * 1.0, envS);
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
    look: t < LOWER ? [0.15, 0.85] : t < IDEA + 0.3 ? [-0.9, 0.2] : t < WALK1 ? [0.2, 0] : t > PULL0 - 0.3 && t < STAMP + 0.2 ? [0.7, 0.4] : t > HANDOFF - 0.5 && t < HANDOFF + 0.5 ? ((k: number) => [0.7 - 0.1 * k, 0.6 * k] as P)(sm(t, HANDOFF - 0.5, HANDOFF - 0.28) * (1 - sm(t, HANDOFF + 0.25, HANDOFF + 0.47))) : [0.7, 0], // he looks down to Nik and back (eased)
    browR: {lift: 0.2 + 0.5 * idea * (1 - sm(t, WALK1 + 0.4, WALK1 + 0.8)), tilt: -12}, browL: {lift: 0.15, tilt: -6},
    mouth: idea > 0.5 && t < WALK1 + 0.6 ? 'smirk' : base.mouth,
    lid: blinks(frame, 4),
  };
  const pz = body16(look, pose);
  // ---- the hands: ONE continuous path each (motion17 chain): every key eases from where the hand is to a live target
  const free = (side: -1 | 1): Arm => gaitArm(g, side); // walking swing, or hanging still (it is continuous in g.env)
  const freeHand = (side: -1 | 1): P => handAt(look, {...pz, [side < 0 ? 'armL' : 'armR']: free(side)}, x, side).p;
  const W = (p: P): P => [p[0], p[1] - y]; // world → his local y (on the stair)
  const ch = chestAt(look, pz, x, 20), head = headAt(look, pz, x);
  const readR: P = [x + 100, -250 + 60 * lowerK], readL: P = [x - 100, -250 + 60 * lowerK];
  const handle = (p: P): P => W(reproj(camP1(t), [p[0], p[1] - 96], D_ITEMS, D_V));
  const leverP = (): P => { const e = leverEnd(lever(t)); return W(reproj(camP1(t), [PRESS + e[0], e[1]], D_PRESS, D_V)); };
  const hatPt = (): P => W(reproj(camP1(t), [ST.screen + 70 + STAND_HAT[0], STAND_HAT[1] - 26], D_ACT + 6, D_V));
  const sheet: P = [SHEET_END[0] + 30, PRESS_TRAY_Y], over: P = [SHEET_END[0] + 30, PRESS_TRAY_Y - 120];
  const keysR: HandKey[] = [
    {t: FOLD, d: 0.22, to: () => [ch[0] + 70, ch[1] + 110]}, // folds the paper in front of his waist (under his face)
    {t: FOLD + 0.26, d: 0.32, to: () => freeHand(1), free: true}, // the left hand has it: the right lets go
    {t: PULL0 - 0.46, d: 0.44, to: leverP}, // takes the lever (on his last step) and pulls it
    {t: REL, d: 0.22, to: () => handle(STAMP_REST)}, // lets go; the stamp's handle
    {t: ST_ON + 0.02, d: 0.2, to: () => handle(over)}, // lifts it over the sheet
    {t: STAMP - 0.1, d: 0.1, to: () => handle(sheet), e: easeIn3}, // down hard
    {t: STAMP + 0.06, d: 0.22, to: () => handle(STAMP_REST)}, // back to its place
    {t: ST_OFF + 0.02, d: 0.3, to: () => freeHand(1), free: true},
    {t: BEHIND - 0.46, d: 0.48, to: () => [head[0] + 10, head[1] - 50], via: () => [x + 280, -330]}, // the cap (on the last step), up in front of the shoulder
    {t: CAP + 0.04, d: 0.2, to: () => [head[0] - 40, head[1] - 110]}, // tossed back over the screen (it flies on from here)
    {t: CAP + 0.2, d: 0.18, to: hatPt}, // the homburg's crown on the stand
    {t: HG + 0.02, d: HAT1 - HG - 0.02, to: () => [head[0], head[1] - 70]}, // onto his head
    {t: HAT1 + 0.02, d: 0.5, to: () => [x + 30 + 4 * g.swing, -236 + g.dip], via: () => [x + 250, -340]}, // hand into his trouser pocket: a stroll, not a march,
  ];
  const holdR = (t > PULL0 - 0.02 && t < REL) || (t > ST_ON && t < ST_OFF) || (t > CAP && t < CAP + 0.04) || (t > HG && t < HG + 0.04);
  const cR = chain(t, readR, keysR), qR = keysR[cR.last];
  // from the hat down into the walk the elbow keeps the side the walking arm bends to (no flip on the way)
  const poleR: P = sidePole(shoulderAt(look, pz, x, 1), cR.p, -1); // the elbow keeps the side the free (walking) arm bends to: no flip at a switch
  const gripR = () => grip(look, pz, x, cR.p, 1, poleR, t > CAP + 0.06 && t < CAP + 0.18 ? 'open' : 'grip', 0, holdR, 0.45);
  pz.armR = qR?.free && cR.k >= 1 ? free(1) : gripR();
  if (process.env.DBG17 && REC16.on) console.log('DBG', (t * 30).toFixed(0), 'p', cR.p.map((v) => v.toFixed(0)).join(','), 'free', freeHand(1).map((v) => v.toFixed(0)).join(','), 'hand', handAt(look, pz, x, 1).p.map((v) => v.toFixed(0)).join(','), 'x', x.toFixed(0), 'turn', (pz.turn ?? 0).toFixed(2), 'last', cR.last, cR.k.toFixed(2));
  const rh = handAt(look, pz, x, 1).p; // the paper hangs from the right hand: the left hand holds its left part
  const pileT = (): P => handle([SHEET_END[0] - 6, PRESS_TRAY_Y + 40]); // the hand at the pile's edge: the pile rises clear of the tray
  const carry = (): P => [x + 64 + 6 * g.swing, -300 + g.dip];
  const keysL: HandKey[] = [
    {t: FOLD + 0.02, d: 0.22, to: () => [rh[0] - 26, rh[1] + 6]}, // meets the right hand at the folded paper
    {t: FOLD + 0.28, d: 0.36, to: () => [x + 30, -250 + 0.5 * g.dip]}, // carried at his near side (with his body, not swinging)
    {t: PUT0, d: 0.3, to: () => handle([PAPER_T[0], PRESS_TRAY_Y + 80])}, // laid on the end of the table
    {t: PUT0 + 0.34, d: 0.4, to: () => freeHand(-1), free: true},
    {t: PICK - 0.3, d: 0.3, to: pileT}, // the pile of letters, from beside the press
    {t: PICK + 0.02, d: 0.26, to: carry},
    {t: HANDOFF - 0.34, d: 0.3, to: () => W(HAND_V())}, // held out to Nik
    {t: HANDOFF + 0.04, d: 0.32, to: () => freeHand(-1), free: true},
  ];
  const holdL = (t > FOLD + 0.22 && t < PUT0 + 0.3) || (t > PICK && t < PICK + 0.02) || (t > HANDOFF - 0.04 && t < HANDOFF + 0.04);
  const cL = chain(t, [rh[0] - 200, rh[1]], keysL), qL = keysL[cL.last];
  const gripL = () => grip(look, pz, x, cL.p, -1, [-0.4, 0.9], 'grip', 0, holdL || cL.last < 0, 0.45);
  pz.armL = qL?.free && cL.k >= 1 ? free(-1) : gripL();
  const hasPile = t > PICK && t < HANDOFF;
  const hat = look === 'off' ? t > HAT1 : t < CAP + 0.02;
  return {x, y, look, pz, hasPile, paper: t < FOLD + 0.24, paperL: t >= FOLD + 0.24 && t < PUT0 + 0.3, pocket: sm(t, PUT0 + 0.1, PUT0 + 0.3), fold, hat, up: (s: -1 | 1) => upr(look, pz, x, s)};
};
const handleRest = (t: number): P => reproj(camP1(t), [STAMP_REST[0], STAMP_REST[1] - 96], D_ITEMS, D_V);

// =====================================================================================================================
// Nik and the dealers
// =====================================================================================================================
// the pile changes hands here: Vik's plane (his hand) and the same spot on screen in Nik's plane (Nik's hand)
const HAND_V = (): P => [VSTOP + 62, -196]; // low enough for Nik (his chest), out in front of Vik's near hand
const nikG = (t: number) => gait(t, NIKX, [[NIKRUN0, NIK_OUT, NIK_STEPS, NIK_STEP]], {who: 'nik', run: true});
const nik = (t: number, frame: number) => {
  const g = nikG(t), x = g.x, cam = camP1(t);
  // he turns into the run (and out of it) over ~0.4 s: the gait envelope smoothed, as for Vik
  let envS = 0; for (let i = -4; i <= 4; i++) envS += nikG(t + i * 0.05).env / 9;
  const turn = lerp(lerp(-0.65, 0.25, sm(t, NIKRUN0, ARRIVE)), g.dir * 1.0, envS);
  const al = alive(t, 2);
  const base = person16('nik17', t, frame, t > ARRIVE ? 'smile' : 'idle', turn, {});
  const wait = 1 - sm(t, NIKRUN0 - 0.3, NIKRUN0); // waiting for Vik: an eager rock on his toes
  const rock = wait * Math.sin(t * 2 * Math.PI * 1.6);
  const pose: Pose = {...base, ...g.legs, pelvis: [0, g.dip - 5 * wait * Math.max(0, rock)], lean: g.lean + al.sway + 3 * rock, spine: g.spine, headNod: (base.headNod ?? 0) + g.nod + 1.6 * al.nod,
    look: t < NIKRUN0 ? [-0.7, -0.6] : t < ARRIVE - 0.1 ? [0.8, 0] : [0.5 * Math.sin(Math.PI * clamp01((t - ARRIVE) / 0.7)) - 0.2, -0.1], lid: blinks(frame, 2)};
  const pz = body16('nik17', pose);
  // right hand: up for the pile (meets Vik's hand on screen); as he sets off he tucks it into his LEFT hand at his chest
  // (the near hand once he faces right, so the pile stays in sight); the left hand holds it out to the dealers
  const take = (): P => reproj(cam, HAND_V(), D_V, 100);
  const tuck = (): P => [x + 62, -104 + 0.5 * g.dip]; // held out in front: the hand and forearm show under the letters // held against his tummy: well clear of both shoulders (no reach jitter)
  const freeH = (side: -1 | 1): P => handAt('nik17', {...pz, [side < 0 ? 'armL' : 'armR']: gaitArm(g, side)}, x, side).p;
  const cR = chain(t, [x + 30, -70], [
    {t: HANDOFF - 0.34, d: 0.3, to: take},
    {t: HANDOFF + 0.04, d: 0.26, to: tuck},
    {t: ARRIVE - 0.2, d: 0.36, to: () => [x + 34, -82 + 0.5 * g.dip]}, // both hands carry the pile as he runs; he stops, the right hand drops to his side
  ]);
  const cL = chain(t, freeH(-1), [
    {t: TUCK - 0.26, d: 0.26, to: tuck},
    {t: ARRIVE - 0.22, d: 0.34, to: () => PILE_OUT},
    {t: ARRIVE + GIVE[2] - 0.34, d: 0.3, to: () => PILE_HI},
    {t: ARRIVE + GIVE[2] + 0.12, d: 0.34, to: () => PILE_OUT},
  ]);
  const heldR = t > HANDOFF - 0.04 && t < HANDOFF + 0.04;
  pz.armR = grip('nik17', pz, x, cR.p, 1, [0.5, 0.8], t < HANDOFF - 0.04 ? 'open' : 'grip', 0, heldR, 0.45);
  pz.armL = t < TUCK - 0.26 ? gaitArm(g, -1) : grip('nik17', pz, x, cL.p, -1, [-0.5, 0.8], 'grip', 0, false, 0.45);
  const left = DEAL.length + 1 - DEAL.filter((_, i) => t > ARRIVE + GIVE[i]).length;
  return {x, pz, left, hasPile: t > HANDOFF, inLeft: t > TUCK, up: (s: -1 | 1) => upr('nik17', pz, x, s)};
};
const dealer = (i: number, t: number, frame: number) => {
  const q = DEAL[i], got = ARRIVE + GIVE[i], cam = camP1(t);
  const step = q.to !== q.x, g = step ? gait(t, q.x, [[got - 0.62, q.to, 2, 0.26]], {who: whoOf16(q.look)}) : null, x = g ? g.x : q.x;
  // they look round as Nik comes running, lean in, reach, take a letter from his pile, lift it to read
  const turn = lerp(-0.5 * q.side, -0.25 * q.side, sm(t, ARRIVE - 0.5, ARRIVE));
  const al = alive(t, 5 + i);
  const base = person16(q.look, t, frame, t > got ? 'smile' : 'idle', turn, {});
  const lean = -6 * q.side * sm(t, got - 0.3, got) * (1 - sm(t, got + 0.05, got + 0.45));
  const pose: Pose = {...base, ...(g ? g.legs : {}), pelvis: [0, g ? g.dip : 0], lean: (base.lean ?? 0) + lean + al.sway + (g ? g.lean : 0), headNod: (base.headNod ?? 0) + 1.6 * al.nod + (g ? g.nod : 0), look: [-0.8 * q.side, t > got ? 0.4 : 0.1], lid: blinks(frame, 11 + i)};
  const pz = body16(q.look, pose);
  const side: -1 | 1 = q.side > 0 ? -1 : 1; // the arm on Nik's side
  const meet = (): P => reproj(cam, MEET(i), 100, q.d);
  const short = q.look === 'd1', restP: P = [x + side * 40, short ? -78 : -235], readP: P = [x - side * (short ? 35 : 62), short ? -118 : -290]; // read in front of his own chest, away from Nik (the letter shows)
  const c = chain(t, restP, [{t: got - 0.32, d: 0.32, to: meet}, {t: got + 0.1, d: 0.42, to: () => readP}]);
  const pole = sidePole(shoulderAt(q.look, pz, x, side), c.p, side < 0 ? 1 : -1); // the elbow keeps its side as the hand crosses in front
  pz[side < 0 ? 'armL' : 'armR'] = grip(q.look, pz, x, c.p, side, pole, t > got - 0.08 ? 'grip' : 'open', 0, Math.abs(t - got) < 0.03, 0.45);
  return {x, pz, got: t > got, side, up: (s: -1 | 1) => upr(q.look, pz, x, s)};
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
  const ds = DEAL.map((_, i) => dealer(i, t, frame));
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
      {street({id: 'p1', lever: lev, screenStand: {hat: t < HG + 0.02, cane: false}})}
      {/* the painter's cradle, pots, and the flakes */}
      <Prop16 x={PX} y={PY} d={PD - 2} name="cradle"><Cradle L={1400} /></Prop16>
      <Prop16 x={PX + 110} y={PY} d={PD - 1} name="cpot"><PaintPot /></Prop16>
      <Prop16 x={0} d={PD + 3} name="plate"><JointPlate t={t} /></Prop16>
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
        {t >= PUT0 + 0.3 ? <g transform={`translate(${PAPER_T[0]} ${PRESS_TRAY_Y - 4}) scale(1 0.3)`}><Paper17 w={150} open={0.25} /></g> : null}
        {t < PICK ? <g transform={`translate(${SHEET_END[0]} ${PRESS_TRAY_Y})`}>{[0, 1, 2].map((i) => <path key={i} d={rrectD(-50, -6 - i * 5, 100, 5, 1)} fill={C17P.paper} stroke={C17P.paperDk} strokeWidth={1} />)}</g> : null}
        {t > PULL1 - 0.06 && t < PICK ? <g clipPath="url(#outOfPress)"><g transform={`translate(${sx} ${PRESS_TRAY_Y - 18}) scale(1 0.3)`}><GovLetter w={100} seal={sealed ? 1 : 0} squash={sq} /></g></g> : null}
        {t < ST_ON || t > ST_OFF ? <g transform={`translate(${STAMP_REST[0]} ${STAMP_REST[1]})`}><SealStamp /></g> : null}
      </Prop16>
      {/* the clothes over the screen */}
      <Prop16 x={0} d={D_ACT - 15} name="clothes" lit={false}>
        {t > CAP ? <g transform={`translate(${cap.p[0]} ${cap.p[1]}) rotate(${cap.k < 1 ? cap.a : -20})`}><CapProp /></g> : null}
        {t > JACK ? <g transform={`translate(${jack.p[0]} ${jack.p[1]}) rotate(${jack.k < 1 ? jack.a * 0.5 : 0})`}><JacketProp drape={jack.k} /></g> : null}
      </Prop16>
      <Cast16 look={v.look} x={v.x} y={v.y} d={D_V} name="vik" pose={v.pz} ready xtra={{hat: v.hat, fb: 4 * Math.sin(t * 2.4)}}
        holdR={v.paper ? <Held up={v.up(1)} skin={skinV} dx={-100 + 80 * v.fold} dy={0}><g transform={`translate(0 ${40 * v.pocket}) scale(1 ${1 - 0.8 * v.pocket})`}><Paper17 w={240} open={1 - 0.75 * v.fold} /></g></Held> : t > ST_ON && t < ST_OFF ? <Held up={v.up(1)} skin={skinV} dx={0} dy={96}><SealStamp /></Held> : t > HG + 0.02 && !v.hat ? <Held up={v.up(1)} skin={skinV} dx={0} dy={26}><Homburg /></Held> : undefined}
        holdL={v.hasPile ? <Held up={v.up(-1)} skin={skinV} dx={0} dy={-16}><g transform={`scale(1 ${0.3 + 0.7 * sm(t, PICK, PICK + 0.32)})`}>{pileEl()}</g></Held> : v.paperL ? <Held up={v.up(-1)} skin={skinV} dx={-22} dy={4}><g transform={`scale(1 ${1 - 0.7 * v.pocket})`}><Paper17 w={150} open={0.25} /></g></Held> : undefined} />
      <Cast16 look="nik17" x={n.x} d={100} name="nik" pose={n.pz} ready holdR={n.hasPile && !n.inLeft ? <Held up={n.up(1)} skin={skinOf('nik17')} dx={0} dy={-40}>{pileEl(56)}</Held> : undefined} holdL={n.inLeft && n.left > 0 ? <Held up={n.up(-1)} skin={skinOf('nik17')} dx={0} dy={-40}>{pileEl(56)}</Held> : undefined} />
      {ds.map((q, i) => <Cast16 key={i} look={DEAL[i].look} x={q.x} d={DEAL[i].d} name={DEAL[i].look} pose={q.pz} ready {...{[q.side < 0 ? 'holdL' : 'holdR']: q.got ? <Held up={q.up(q.side)} skin={skinOf(DEAL[i].look)} dy={20}><GovLetter w={60} /></Held> : undefined}} />)}
    </Z>
  );
  return {world: 'champ', light: 'morning', cam, body, fg: <Seasons t={t} />};
};
export const _p1 = {vikGait, SCREEN_AT, TRAY_AT, LEV, Hand: null as unknown as Hand2, HANDOFF, D_ACT};
// QA: the contact moments of Part 1 after scene 1, [time, duration]
export const HITS_P1: [number, number][] = [[PULL1, 0.2], [STAMP, 0.22], [STK[0] + 0.12, 0.12], [STK[1] + 0.12, 0.12]]; // + the scraper biting the iron
