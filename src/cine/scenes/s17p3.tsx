// Short #17, Part 3b (43.33 – 59.57): ONE shot after the hard cut, one camera path.
//  · the police door: yd, the young dealer of frame 0, lifts his hand to knock, stops, looks at the key, lowers his hand,
//    hides the key in his coat and walks away (right). Vik walks back behind him (upstage), left into the hotel.
//  · Vik crosses the lobby and climbs into the same room, now by bright day: three new dealers, and Gus at the front rail.
//  · Gus lifts his hand (he asks), writes a note, and drops it over the rail to Nik, the bellboy, below in the lobby.
//  · Nik runs out (right), past the police, to the ministry's counter: the clerk reads it, looks at the tower, grabs the phone.
//  · two policemen burst out of the police door and run left, into the hotel and up the stair; Vik is already coming down
//    the knotted sheets hung from the room's front rail (nearest the lens); Gus holds up the model's top and shrugs.
import React from 'react';
import {Arm, Pose, SPEC} from '../../flatgeo/Rig';
import {Hand2} from '../../flatgeo/arm2';
import {P, rrectD} from '../../flatgeo/style';
import {Cam3, W, H, frameOn} from '../camera';
import {gait, gaitArm} from '../gait';
import {C17P, Counter17, GiantKey, QNote, Sheets, T17, Telephone} from '../props17';
import {ST, stairY, street} from '../street17';
import {Cast16, Mood, Prop16, Z, body16, person16} from './kit16';
import {HandKey, chain, easeIn3, q5, sidePole, sm} from './motion17';
import {Held, alive, blinks, chestAt, grip, handAt, headAt, shoulderAt, skinOf, upr} from './h16';
import {Look16, whoOf16} from './costume16';
import {flutter} from './s16a';
import {R17, D_V} from './s17a';
import {SC, WORDS, clamp01, lerp} from './plan17';
import {D_UP, F, LEGH, ModelTop, RM, piece, roomProps} from './s17p2';

// a word's start nearest a time (the script repeats words: "was", "gus", "the")
const TT = (w: string, near: number) => WORDS.filter((q) => q.word.toLowerCase().replace(/[^a-z]/g, '') === w.replace(/[^a-z]/g, '')).reduce((a, q) => (Math.abs(q.start - near) < Math.abs(a.start - near) ? q : a)).start;
const smoothP = (f: (t: number) => P, t: number): P => { let a = 0, b = 0; for (let i = -4; i <= 4; i++) { const q = f(t + i * 0.04); a += q[0] / 9; b += q[1] / 9; } return [a, b]; };
const A0 = SC.shame, END = SC.s6;
const lerpP = (a: P, b: P, k: number): P => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
// a hand target kept at least k arm-lengths from its shoulder (inside that the rig snaps the arm), and the grip on it
const outFrom = (look: Look16, pz: Pose, x: number, side: -1 | 1, p: P, k = 0.62, bias: P = [0, 1]): P => {
  const S = SPEC[whoOf16(look)], sh = shoulderAt(look, pz, x, side), L = S.upper + S.fore;
  const v: P = [p[0] - sh[0], p[1] - sh[1]], n = Math.hypot(v[0], v[1]);
  if (n > 0.93 * L) return [sh[0] + (v[0] / n) * 0.93 * L, sh[1] + (v[1] / n) * 0.93 * L]; // out of reach: as far as the arm goes (no snap to straight)
  if (n >= k * L) return p;
  // inside: pushed out along the way to it, bent toward `bias` (down by default) the nearer it is to the shoulder, so the
  // push never flips round when a path passes the shoulder (at the edge the bend is zero: no step where it starts).
  // A path must not cross the shoulder going the opposite way to the bias (a hand up to the ear: bias sideways)
  const b = 0.5 * L * (1 - n / (k * L)), w: P = [v[0] + b * bias[0], v[1] + b * bias[1]], m = Math.hypot(w[0], w[1]) || 1;
  return [sh[0] + (w[0] / m) * k * L, sh[1] + (w[1] / m) * k * L];
};
const grip2 = (look: Look16, pz: Pose, x: number, p: P, side: -1 | 1, shape: Hand2, bias?: P): Arm => {
  const q = outFrom(look, pz, x, side, p, 0.62, bias);
  return grip(look, pz, x, q, side, sidePole(shoulderAt(look, pz, x, side), q, side < 0 ? 1 : -1), shape, 0, false, 0.45);
};
// a run's start, smoothed (as Vik's run in Part 1): the hips take the most the rig's foot reach needs over the
// neighbouring frames (reachFeet can jump between frames on a long stride); he leans into the run before the first
// stride; the arms come up into the run's swing (and bend) over ~0.8 s
type G = ReturnType<typeof gait>;
// tf: the body's turn as the final pose has it (reachFeet's hip spacing depends on it: a different turn here leaves single-frame spikes)
const runFix = (look: Look16, gf: (q: number) => G, t: number, t0: number, tf?: (q: number) => number) => {
  const gRun = gf(t0 + 0.7), intoAt = (q: number) => sm(q, t0 - 0.35, t0 + 0.1) * (1 - sm(q, t0 + 0.3, t0 + 0.6));
  // the feet are planted through the body's turn, lean and spine (plant), so the reach is measured with the same ones
  const need = (q: number) => { const g = gf(q), k = intoAt(q); return (body16(look, {legL: g.legs.legL, legR: g.legs.legR, pelvis: [0, g.dip], turn: tf ? tf(q) : g.dir * g.env, lean: lerp(g.lean, gRun.lean, k), spine: lerp(g.spine, gRun.spine, k)}).pelvis ?? [0, 0])[1]; };
  let s = 0, w = 0;
  for (let i = -4; i <= 4; i++) { let m = -1e9; for (let j = -3; j <= 3; j++) m = Math.max(m, need(t + (i + j) / 30)); const k = 5 - Math.abs(i); s += m * k; w += k; }
  const into = intoAt(t);
  const armK = t > t0 - 0.1 ? lerp(0.25, 1, sm(t, t0, t0 + 0.85)) : 1, elK = sm(t, t0 - 0.05, t0 + 0.5);
  return {
    pelvis: s / w, lean: (l: number) => lerp(l, gRun.lean, into), spine: (sp: number) => lerp(sp, gRun.spine, into),
    arm: (g: G, side: -1 | 1, k = 0.8): Arm => { const a = gaitArm(g, side, k * armK); return t > t0 - 0.1 && t < t0 + 0.7 ? {...a, el: lerp(Math.sign(a.el ?? 0) * Math.min(10, Math.abs(a.el ?? 0)), a.el ?? 0, elK)} : a; },
  };
};

// ---------------------------------------------------------------------------------------------------------------------
// timing
// ---------------------------------------------------------------------------------------------------------------------
const DOOR_X = ST.polL + 350, YD_X = DOOR_X + 80;
const KNOCK0 = A0 + 0.12, NEAR = TT('man', 43.8) + 0.05, KEYLOOK = TT('was', 44) - 0.05, LOWER = TT('ashamed', 44.4) - 0.1, HIDE = LOWER + 0.32, YD_GO = TT('tell', 44.9) + 0.1;
const VX0 = 4000, V_WALK = SC.s5 - 0.13, V_STEPS = 13, V_STEP = 0.2, V_FOOT = ST.stairFoot - 40, V_CL0 = V_WALK + V_STEPS * V_STEP + 0.1;
const V_TOP = V_CL0 + 9 * 0.15, V_LAND = V_TOP + 0.1, V_AT = V_LAND + 2 * 0.24; // at the table's end (RM.END)
const ASK0 = TT('wasnt', 50.66) - 0.2, ASK1 = ASK0 + 0.58, PAD0 = ASK1 - 0.05, WRITE0 = ASK1 + 0.36, WRITE1 = WRITE0 + 0.55;
const DROP = Math.max(TT('sent', 52.4) - 0.12, WRITE1 + 0.45), CATCH = DROP + 0.86, NIK_GO = CATCH + 0.12, NIK_N = 10, NIK_S = 0.13, NIK_AT = NIK_GO + NIK_N * NIK_S;
const SLAP = NIK_AT + 0.1, CLERK_TAKE = SLAP + 0.24, READ0 = CLERK_TAKE + 0.22, LOOKT = TT('sale', 56.26) - 0.05, PHONE = LOOKT + 0.35;
const POL0 = TT('police', 56.99) - 0.42, POL_N = 6, POL_S = 0.17, POL_CL = POL0 + POL_N * POL_S + 0.14;
const V_STEPR = TT('sent', 52.4) + 0.6, V_HOP = NIK_GO + 1.3, V_HANG = 56.7, V_DOWN0 = 57.05, V_DOWN1 = END - 0.32;
const G_STEP = 54.9, G_LIFT = 57.6, G_SHRUG = TT('window', 58.99) - 0.65;
export const HITS_P3: [number, number][] = [[CATCH - 0.02, 0.12], [SLAP, 0.16], [V_DOWN1, 0.24], [V_HOP + 0.38, 0.2]]; // the catch, the slap, the landings

// ---------------------------------------------------------------------------------------------------------------------
// places
// ---------------------------------------------------------------------------------------------------------------------
const D_YD = 112, D_VBACK = 140, D_NIK = 100, D_GUS = 100, D_SHEET = 95, D_VSHEET = 93;
const SHEET_X = 2890, // the room's right-hand window
  SHEET_TOP: P = [SHEET_X, F - 90];
const GUS_X = 1890, GUS_X2 = 2070, NIK_X = 1925; // Gus clear of the hotel's left pillar
const CTR_X = 4380, CTR_D = 118, CTR_K = 0.72, CLERK_X = 4440, CLERK_D = 124, NIK_STOP = CTR_X - 300, CTR_TOP = -400 * CTR_K;
const DL = [{look: 'd5', x: 2705, d: 118}] as const; // the new dealer, on the landing (left of the window)
const POL = [{look: 'pol1', t0: POL0, top: ST.stairTop - 40, dd: 10}, {look: 'pol2', t0: POL0 + 0.3, top: ST.stairTop - 190, dd: -8}] as const; // they stop at the stair's top

// ---------------------------------------------------------------------------------------------------------------------
// the camera: one Catmull-Rom path through keys [t, x, y, sy, scale, h]
// ---------------------------------------------------------------------------------------------------------------------
const lens = {mm: 35, h: 260, N: 3.2, focus: D_V};
type Key6 = [number, number, number, number, number, number?];
const at = (pt: P, sy: number, scale: number, h: number): Cam3 => ({...frameOn({x: pt[0], y: pt[1], d: D_V}, {sx: 0.5 * W, sy: sy * H, scale}, {...lens, h}), dof: 0.5, haze: 0.4, bgDim: 0.08});
const splineCam = (K: Key6[]) => (t: number): Cam3 => {
  const n = K.length;
  let i = 0;
  while (i < n - 2 && t > K[i + 1][0]) i++;
  const a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(n - 1, i + 2)];
  const u = clamp01((t - b[0]) / (c[0] - b[0])), h = c[0] - b[0], out: number[] = [];
  for (let j = 1; j < 6; j++) {
    const f = (q: Key6): number => (j === 4 ? Math.log(q[4]) : j === 5 ? q[5] ?? lens.h : (q[j] as number));
    const m0 = i === 0 ? 0 : ((f(c) - f(a)) / (c[0] - a[0])) * h, m1 = ((f(d) - f(b)) / Math.max(1e-6, d[0] - b[0])) * h * (i + 2 >= n ? 0 : 1);
    const u2 = u * u, u3 = u2 * u;
    out.push((2 * u3 - 3 * u2 + 1) * f(b) + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * f(c) + (u3 - u2) * m1);
  }
  return at([out[0], out[1]], out[2], Math.exp(out[3]), out[4]);
};

// ---------------------------------------------------------------------------------------------------------------------
// Vik: walks back (upstage) behind yd, into the hotel, across the lobby, up the stair, to the table's end; a step right
// as Nik runs; hops over the front rail; hangs on the sheets; climbs down them as the police run in
// ---------------------------------------------------------------------------------------------------------------------
const TOPX = ST.stairTop + 20;
const vikG = (t: number) => gait(t, VX0, [[V_WALK, V_FOOT, V_STEPS, V_STEP], [V_CL0, ST.stairTop - 10, 9, 0.15], [V_LAND, RM.END, 2, 0.24], [V_STEPR, RM.END + 125, 1, 0.3]], {who: 'vik'});
const vikD = (t: number, x: number) => t < V_CL0 - 0.1 ? lerp(D_VBACK, 112, clamp01((3180 - x) / 260)) : t < V_TOP ? lerp(112, D_UP.vikClimb, sm(t, V_CL0 - 0.1, V_CL0 + 0.1)) : t < V_HOP ? lerp(D_UP.vikClimb, D_UP.vik, sm(t, V_TOP, V_LAND + 0.3)) : lerp(D_UP.vik, D_VSHEET, sm(t, V_HOP, V_HOP + 0.38));
const hopK = (t: number) => clamp01((t - V_HOP) / 0.38);
// on the sheets: his feet's world y (the knots under them) and the grab heights, hand over hand
const sheetY = (t: number) => { const k = sm(t, V_DOWN0, V_DOWN1 - 0.25); const steps = 5, q = k * steps, i = Math.floor(Math.min(q, steps - 1e-6)), f = q - i; return lerp(-760, -40, (i + (f * f * (3 - 2 * f))) / steps) + 40 * sm(t, V_DOWN1 - 0.25, V_DOWN1); };
const vikP = (t: number, frame: number) => {
  const g = vikG(t), hop = hopK(t);
  const onSheet = t > V_HANG;
  const x = onSheet ? SHEET_X + 52 : t > V_HOP ? lerp(g.x, SHEET_X - 120, sm(t, V_HOP + 0.4, V_HANG)) : g.x;
  const y = onSheet ? sheetY(t) : t > V_HOP ? F - 150 * Math.sin(Math.PI * Math.min(1, hop)) - (t > V_HOP + 0.38 ? 120 * sm(t, V_HOP + 0.4, V_HANG) : 0) : t >= V_TOP ? F : t > V_CL0 && x > ST.stairFoot ? stairY(x) : 0;
  const d = vikD(t, g.x);
  let wS = 0; for (let i = -5; i <= 5; i++) { const q = vikG(t + i * 0.05); wS += (q.dir * q.env) / 11; }
  const turnBase = lerp(0, 0.3, sm(t, V_TOP - 0.2, V_TOP + 0.2)); // at the table: turned to the dealers (then side on to the sheet, below)
  const turn = t > V_HOP ? lerp(turnBase * (1 - Math.abs(wS)) + wS, -0.9, sm(t, V_HOP, V_HANG)) : turnBase * (1 - Math.abs(wS)) + wS;
  const al = alive(t, 4);
  const base = person16('off', t, frame, 'smile', turn, {});
  const worry = sm(t, NIK_GO - 0.1, NIK_GO + 0.2), sly = sm(t, V_DOWN0, V_DOWN0 + 0.4);
  const lkF = (q: number): P => q < V_WALK + 0.5 ? [-0.8, 0] : q < V_CL0 - 0.2 ? [-0.9, 0.05] : q < V_TOP ? [0.9, -0.2] : q < ASK0 ? [0.8, 0.1] : q < DROP ? [-0.85, 0] : q < V_STEPR ? [-0.7, 0.7] : q < V_HOP ? [0.6, 0.4] : [-0.6, 0.6];
  const pose: Pose = {
    ...base, ...g.legs, pelvis: [0, g.dip], lean: g.lean + al.sway * 0.3, spine: g.spine, headNod: (base.headNod ?? 0) + g.nod + al.nod,
    look: smoothP(lkF, t), lid: blinks(frame, 4), eyes: sly > 0.5 ? 'half' : 'open', mouth: worry > 0.5 && sly < 0.5 ? 'O' : 'smirk',
    browL: {lift: 0.15 + 0.5 * worry * (1 - sly), tilt: -6}, browR: {lift: 0.25 + 0.5 * worry * (1 - sly) + 0.3 * sm(t, ASK0, ASK0 + 0.3) * (1 - sm(t, DROP, DROP + 0.3)), tilt: -12},
  };
  if (t > V_HOP) {
    // the hop over the rail (legs tucked), then hanging: knees bent round the sheet, feet together on a knot
    const tuck = Math.sin(Math.PI * hop), hang = sm(t, V_HOP + 0.38, V_HANG);
    pose.legL = {hip: 0, knee: 0, foot: [lerp(-16, -6, hang), -70 * tuck + lerp(0, -10, hang)]};
    pose.legR = {hip: 0, knee: 0, foot: [lerp(16, 26, hang), -90 * tuck + lerp(0, -40, hang)]};
    pose.pelvis = [0, 30 * tuck + 40 * hang - (t > V_DOWN1 - 0.25 ? 0 : 0)];
    const land = t > V_DOWN1 ? Math.sin(Math.PI * clamp01((t - V_DOWN1) / 0.3)) : 0;
    if (t > V_DOWN1 - 0.25) { const k = sm(t, V_DOWN1 - 0.25, V_DOWN1); pose.legL = {hip: 0, knee: 0, foot: [lerp(-6, -24, k), lerp(-10, 0, k)]}; pose.legR = {hip: 0, knee: 0, foot: [lerp(26, 24, k), lerp(-40, 0, k)]}; pose.pelvis = [0, lerp(40, 0, k) + 50 * land]; }
    pose.lean = lerp(g.lean, 8, hang) + 6 * land + 2.5 * Math.sin(t * 4.3) * hang; // he sways on the sheet
  }
  const pz = body16('off', pose);
  // hands: free on the walk; at the table, one on his lapel; on the sheets, hand over hand
  const free = (side: -1 | 1): Arm => { const a = gaitArm(g, side, 1 - 0.6 * sm(t, V_CL0 - 0.3, V_CL0) * (1 - sm(t, V_TOP, V_TOP + 0.3))); return {...a, sh: a.sh + 2.5 * Math.sin(t * 1.7 + side), el: a.el + 3 * Math.sin(t * 1.3 + side)}; };
  const freeHand = (side: -1 | 1): P => handAt('off', {...pz, [side < 0 ? 'armL' : 'armR']: free(side)}, x, side).p;
  // down the sheet (simplified after three tries at fixed world grips, which pulled the arms past their reach): both hands
  // slide down with him, alternating up and down the sheet in a smooth rhythm (hand over hand), always within reach
  const grabAt = (side: -1 | 1, q: number): P => {
    const dt = (V_DOWN1 - 0.25 - V_DOWN0) / 5, gy = sheetY(q) - 340, amp = 50 * sm(q, V_DOWN0 - 0.1, V_DOWN0 + 0.3) * (1 - sm(q, V_DOWN1 - 0.3, V_DOWN1));
    return [SHEET_X + 6, gy - 70 + (side > 0 ? -50 : 50) * (1 - amp / 50) + amp * Math.sin((Math.PI * (q - V_DOWN0)) / dt + (side > 0 ? Math.PI / 2 : -Math.PI / 2))];
  };
  const W2 = (p: P): P => [p[0], p[1] - y];
  const keysR: HandKey[] = [
    {t: A0 - 1, d: 0.01, to: () => freeHand(1)}, // on the IK from the start (following the swing): no switch later
    {t: V_AT + 0.1, d: 0.65, to: () => { const c = chestAt('off', pz, x, 20); return [c[0] + 30, c[1] + 20]; }}, // a thumb in his lapel at the table: smug
    {t: V_STEPR - 0.35, d: 0.8, to: () => freeHand(1)},
    {t: V_HOP - 0.1, d: 0.3, to: () => [x + 40, -260], free: false},
    {t: V_HANG - 0.3, d: 0.3, to: () => W2(grabAt(1, t))},
    {t: V_DOWN1 - 0.1, d: 0.35, to: () => freeHand(1), free: true},
  ];
  const keysL: HandKey[] = [
    {t: A0 - 1, d: 0.01, to: () => freeHand(-1)}, // on the IK from the start (following the swing)
    {t: V_HOP - 0.1, d: 0.3, to: () => [x - 40, -260]},
    {t: V_HANG - 0.3, d: 0.3, to: () => W2(grabAt(-1, t))},
    {t: V_DOWN1 - 0.05, d: 0.4, to: () => freeHand(-1), free: true},
  ];
  const doArm = (side: -1 | 1, keys: HandKey[]) => {
    const c = chain(t, freeHand(side), keys), q = keys[c.last];
    return c.last < 0 || (q?.free && c.k >= 1) ? free(side) : grip2('off', pz, x, c.p, side, t > V_HANG - 0.1 && t < V_DOWN1 ? 'grip' : 'relaxed');
  };
  pz.armR = doArm(1, keysR);
  pz.armL = doArm(-1, keysL);
  return {x, y, d, pz};
};

// ---------------------------------------------------------------------------------------------------------------------
// yd at the police door (he faces left, to the door): the hand up to knock, held; the key; the hand down; the key into
// his coat; he turns and walks away, right
// ---------------------------------------------------------------------------------------------------------------------
const ydG = (t: number) => gait(t, YD_X, [[YD_GO, 5900, 16, 0.2]], {who: 'vik'});
const ydP = (t: number, frame: number) => {
  const g = ydG(t), x = g.x;
  let wS = 0; for (let i = -5; i <= 5; i++) { const q = ydG(t + i * 0.05); wS += (q.dir * q.env) / 11; }
  const turn = -0.55 * (1 - Math.abs(wS)) + wS;
  const al = alive(t, 2);
  const base = person16('yd', t, frame, 'smile', turn, {});
  const shame = sm(t, KEYLOOK, KEYLOOK + 0.3), up = sm(t, KNOCK0, KNOCK0 + 0.3) * (1 - sm(t, LOWER, LOWER + 0.35));
  const lkF = (q: number): P => q < KEYLOOK ? [-0.8, -0.1] : q < YD_GO ? [-0.2, 0.9] : [0.7, 0.5];
  const pose: Pose = {...base, ...g.legs, pelvis: [0, g.dip], lean: g.lean + al.sway * 0.4 + 2 * up - 3 * shame, spine: g.spine - 2 * shame, headNod: (base.headNod ?? 0) + g.nod + al.nod + 9 * shame,
    look: smoothP(lkF, t), lid: blinks(frame, 2), eyes: shame > 0.5 ? 'half' : 'open', mouth: shame > 0.4 ? 'frown' : 'rest',
    browL: {lift: 0.2 + 0.4 * shame, tilt: 16 * shame}, browR: {lift: 0.2 + 0.4 * shame, tilt: 16 * shame}, shrug: 6 * shame};
  const pz = body16('yd', pose);
  const head = headAt('yd', pz, x);
  const free = (side: -1 | 1): Arm => { const a = gaitArm(g, side, 0.6); return {...a, sh: a.sh + 2 * Math.sin(t * 1.5 + side), el: a.el + 3 * Math.sin(t * 1.2 + side)}; };
  const freeHand = (side: -1 | 1): P => handAt('yd', {...pz, [side < 0 ? 'armL' : 'armR']: free(side)}, x, side).p;
  const keyP = (): P => { const c = chestAt('yd', pz, x, 10); return [c[0] - 10, c[1] + 60]; };
  // left hand: up to the door, a fist (it nears the door, and stops), then down
  const kL: HandKey[] = [
    {t: A0 - 1, d: 0.01, to: () => freeHand(-1)}, // on the IK from the start: no switch when the knock begins
    {t: KNOCK0, d: 0.5, to: () => [DOOR_X + 10, head[1] - 20], via: () => [x - 220, head[1] + 120]},
    {t: NEAR, d: 0.2, to: () => [DOOR_X - 6, head[1] - 18]},
    {t: NEAR + 0.25, d: 0.2, to: () => [DOOR_X + 12, head[1] - 14]},
    {t: LOWER, d: 0.7, to: () => freeHand(-1), via: () => [x - 330, head[1] + 110]}, // (kept on the IK to the swinging hand: no switch)
  ];
  // right hand: holds the key at his chest; into his coat
  const kR: HandKey[] = [{t: HIDE, d: 0.32, to: () => { const c = chestAt('yd', pz, x, 10); return [c[0] + 4, c[1] + 18]; }}, {t: YD_GO - 0.1, d: 0.65, to: () => freeHand(1)}];
  const cL = chain(t, freeHand(-1), kL), qL = kL[cL.last];
  pz.armL = cL.last < 0 || (qL?.free && cL.k >= 1) ? free(-1) : grip2('yd', pz, x, cL.p, -1, t > KNOCK0 + 0.15 && t < LOWER + 0.1 ? 'fist' : 'relaxed');
  const cR = chain(t, keyP(), kR), qR = kR[cR.last];
  pz.armR = qR?.free && cR.k >= 1 ? free(1) : grip2('yd', pz, x, cR.p, 1, 'grip');
  const keyK = 1 - sm(t, HIDE + 0.15, HIDE + 0.32); // the key slides into his coat
  return {x, pz, keyK, up: (s: -1 | 1) => upr('yd', pz, x, s)};
};

// ---------------------------------------------------------------------------------------------------------------------
// the room by day: the three new dealers (they watch Vik, then turn to Gus), and Gus at the front rail
// ---------------------------------------------------------------------------------------------------------------------
const dealerP = (i: number, t: number, frame: number) => {
  const q = DL[i], x = q.x, al = alive(t, 11 + i);
  const atGus = sm(t, ASK0 + 0.1 * i, ASK0 + 0.3 + 0.1 * i) * (1 - sm(t, DROP + 0.2, DROP + 0.6)), atPol = sm(t, POL_CL + 0.6, POL_CL + 0.9);
  const lkF = (q2: number): P => q2 < V_TOP - 0.3 ? [-0.4, 0.4] : q2 < ASK0 + 0.1 * i ? [-0.8, 0] : q2 < DROP + 0.4 ? [-0.9, 0.1] : q2 < POL_CL + 0.6 ? [-0.6, 0.5] : [-0.8, 0.6];
  const base = person16(q.look as Look16, t, frame, 'smile' as Mood, -0.35, {});
  const pose: Pose = {...base, lean: (base.lean ?? 0) + al.sway - 2 * atGus, headNod: (base.headNod ?? 0) + al.nod * 1.6 - 3 * atGus + 5 * atPol, look: smoothP(lkF, t), lid: blinks(frame, 13 + i),
    mouth: atPol > 0.5 ? 'O' : 'rest', browL: {lift: 0.15 + 0.4 * atGus + 0.5 * atPol, tilt: 0}, browR: {lift: 0.2 + 0.4 * atGus + 0.5 * atPol, tilt: 0}, shrug: 5 * atGus};
  const pz = body16(q.look as Look16, pose);
  pz.armL = {sh: 6 + 2.5 * Math.sin(t * 1.5 + i), el: 10 + 3 * Math.sin(t * 1.1 + i)};
  pz.armR = {sh: 5 + 2.5 * Math.sin(t * 1.4 + i * 2), el: 12 + 3 * Math.sin(t * 1.2 + i)};
  return {x, pz};
};
const gusG = (t: number) => gait(t, GUS_X, [[G_STEP, GUS_X2, 3, 0.36]], {who: 'gus'});
const gusP = (t: number, frame: number) => {
  const g = gusG(t), x = g.x, look = 'gus17' as Look16, who = whoOf16(look);
  let wS = 0; for (let i = -5; i <= 5; i++) { const q = gusG(t + i * 0.05); wS += (q.dir * q.env) / 11; }
  const turnB = t < G_STEP - 0.3 ? 0.45 : 0.35;
  const turn = turnB * (1 - Math.abs(wS)) + wS;
  const al = alive(t, 7);
  const base = person16(look, t, frame, 'smile', turn, {});
  const ask = sm(t, ASK0, ASK0 + 0.3) * (1 - sm(t, ASK1, ASK1 + 0.3)), write = sm(t, WRITE0, WRITE0 + 0.2) * (1 - sm(t, WRITE1, WRITE1 + 0.2));
  const over = sm(t, DROP - 0.3, DROP) * (1 - sm(t, DROP + 0.4, DROP + 0.8)), shrug = Math.sin(Math.PI * clamp01((t - G_SHRUG) / 0.6));
  const lkF = (q: number): P => q < V_TOP ? [0.6, 0.1] : q < ASK0 - 0.1 ? [0.8, 0] : q < WRITE0 - 0.1 ? [0.8, -0.1] : q < WRITE1 ? [0.2, 0.9] : q < DROP + 0.7 ? [0.1, 1] : q < G_LIFT - 0.3 ? [0.4, 0.3] : q < G_SHRUG - 0.2 ? [0.6, 0.5] : [0.9, -0.1];
  const pose: Pose = {...base, ...g.legs, pelvis: [0, g.dip], lean: g.lean + al.sway * 0.5 + 6 * over - 2 * ask, spine: g.spine + 5 * over + 3 * write, headNod: (base.headNod ?? 0) + g.nod + al.nod + 6 * write + 8 * over,
    look: smoothP(lkF, t), lid: blinks(frame, 7), mouth: ask > 0.5 ? 'AI' : shrug > 0.3 ? 'smirk' : 'rest', browL: {lift: 0.2 + 0.4 * ask + 0.5 * shrug, tilt: 0}, browR: {lift: 0.2 + 0.4 * ask + 0.5 * shrug, tilt: 0}, shrug: 14 * shrug};
  const pz = body16(look, pose);
  const S = SPEC[who], head = headAt(look, pz, x), ch = chestAt(look, pz, x, 10);
  const rest = (side: -1 | 1): Arm => ({...gaitArm(g, side, 0.5), sh: (gaitArm(g, side, 0.5).sh ?? 0) + 2 * Math.sin(t * 1.4 + side), el: (gaitArm(g, side, 0.5).el ?? 0) + 8 + 2 * Math.sin(t * 1.1 + side)});
  const restH = (side: -1 | 1): P => handAt(look, {...pz, [side < 0 ? 'armL' : 'armR']: rest(side)}, x, side).p;
  const L = S.upper + S.fore, shR = shoulderAt(look, pz, x, 1), shL = shoulderAt(look, pz, x, -1);
  const padP = (): P => [ch[0] + 75, ch[1] + 75]; // held out in front of his belly (clear of both shoulders)
  const topOn = piece(t, 'up').p; // the model's top piece on the scale (table plane, local y)
  const keysR: HandKey[] = [
    {t: ASK0, d: 0.32, to: () => [shR[0] + 0.55 * L, head[1] - 20], via: () => [shR[0] + 0.85 * L, shR[1] + 0.2 * L]}, // a hand up: he asks
    {t: ASK1, d: 0.34, to: () => [padP()[0] + 30, padP()[1] - 30], via: () => [shR[0] + 0.85 * L, shR[1] + 0.35 * L]}, // the pencil to the pad (round the outside)
    {t: WRITE0, d: WRITE1 - WRITE0, to: () => [padP()[0] + 30 + 22 * Math.sin(t * 26), padP()[1] - 26 + 8 * Math.sin(t * 13)], e: (k) => k},
    {t: WRITE1 + 0.02, d: DROP - WRITE1 - 0.02, to: () => [NOTE_FALL0[0], NOTE_FALL0[1] - F], via: () => [shR[0] + 0.95 * L, shR[1] + 0.15 * L]}, // tears it off, out over the rail (room-local y)
    {t: DROP + 0.3, d: 0.5, to: () => restH(1), via: () => [shR[0] + 0.8 * L, shR[1] + 0.45 * L], free: true},
    {t: G_LIFT, d: 0.45, to: () => [topOn[0], topOn[1] - 10], via: () => [shR[0] + 0.75 * L, shR[1] + 0.5 * L]}, // to the model's top on the scale (room-local y)
    {t: G_LIFT + 0.5, d: 0.45, to: () => [shR[0] + 0.5 * L, head[1] - 40]}, // holds it up
    {t: G_SHRUG + 0.6, d: 0.4, to: () => [shR[0] + 0.55 * L, shR[1] + 0.3 * L]},
  ];
  const keysL: HandKey[] = [
    {t: PAD0, d: 0.3, to: padP},
    {t: WRITE1 + 0.3, d: 0.4, to: () => restH(-1), free: true},
    {t: G_SHRUG - 0.05, d: 0.3, to: () => [shL[0] - 0.7 * L, shL[1] + 0.25 * L]}, // the shrug: an open hand out
    {t: G_SHRUG + 0.6, d: 0.4, to: () => restH(-1), free: true},
  ];
  const doArm = (side: -1 | 1, keys: HandKey[], shape: (q: number) => Hand2) => {
    const c = chain(t, restH(side), keys); // always on the IK (to the resting hand when no key holds it): no FK/IK switch
    return grip2(look, pz, x, c.p, side, shape(t));
  };
  pz.armR = doArm(1, keysR, (q) => (q > ASK0 - 0.05 && q < ASK1 ? 'open' : q > G_SHRUG + 0.5 ? 'relaxed' : 'grip'));
  pz.armL = doArm(-1, keysL, (q) => (q > G_SHRUG - 0.1 ? 'open' : 'grip'));
  const hasTop = t > G_LIFT + 0.43;
  return {x, pz, pencil: t > ASK1 && t < WRITE1 + 0.1, hasTop, up: (s: -1 | 1) => upr(look, pz, x, s)};
};

// ---------------------------------------------------------------------------------------------------------------------
// Nik: waits in the lobby under the rail; catches the note; runs out, right, to the counter; slaps it down
// ---------------------------------------------------------------------------------------------------------------------
const nikG = (t: number) => gait(t, NIK_X, [[NIK_GO, NIK_STOP, NIK_N, NIK_S]], {who: 'nik', run: true});
const nikP = (t: number, frame: number) => {
  const g = nikG(t), x = g.x, look = 'nik17' as Look16;
  const turnAt = (tt: number) => { let wS = 0; for (let i = -4; i <= 4; i++) { const q = nikG(tt + i * 0.05); wS += (q.dir * q.env) / 9; } const tb = tt < NIK_GO ? 0.3 : 0.4; return tb * (1 - Math.abs(wS)) + wS; };
  const turn = turnAt(t);
  const al = alive(t, 3);
  const base = person16(look, t, frame, 'smile', turn, {});
  const wait = 1 - sm(t, DROP - 0.4, DROP), rock = wait * Math.sin(t * 2 * Math.PI * 1.4);
  const lkF = (q: number): P => q < DROP - 0.3 ? [0.5, -0.4] : q < CATCH ? [0.1, -1] : q < NIK_AT - 0.2 ? [0.9, 0] : q < POL0 ? [0.7, -0.4] : [-0.8, -0.1];
  const rf = runFix(look, nikG, t, NIK_GO, turnAt);
  const pose: Pose = {...base, ...g.legs, pelvis: [0, (t > NIK_GO - 0.3 ? rf.pelvis : g.dip) - 4 * Math.max(0, rock)], lean: rf.lean(g.lean) + al.sway + 2 * rock, spine: rf.spine(g.spine), headNod: (base.headNod ?? 0) + g.nod + al.nod,
    look: smoothP(lkF, t), lid: blinks(frame, 2), mouth: t > CATCH - 0.3 && t < CATCH + 0.4 ? 'O' : 'smirk'};
  const pz = body16(look, pose);
  const free = (side: -1 | 1): Arm => rf.arm(g, side, 0.6);
  const freeHand = (side: -1 | 1): P => handAt(look, {...pz, [side < 0 ? 'armL' : 'armR']: free(side)}, x, side).p;
  // up in front, as high as he reaches (the note settles into the hand: see the scene)
  const catchP = (): P => { const sh = shoulderAt(look, pz, x, 1), L = SPEC.nik.upper + SPEC.nik.fore; return [sh[0] + 0.4 * L, sh[1] - 0.72 * L]; };
  const keysR: HandKey[] = [
    {t: CATCH - 0.4, d: 0.4, to: catchP, via: () => [x + 120, (catchP()[1] - 60) * 0.5]}, // up round the front, not past his shoulder
    {t: CATCH + 0.02, d: 0.5, to: () => [x + 95, -150 + 0.4 * (pz.pelvis ?? [0, 0])[1]]}, // held out in front as he runs
    {t: SLAP - 0.28, d: 0.28, e: easeIn3, to: () => [CTR_X - 120, CTR_TOP - 4]}, // slapped down on the counter
    {t: SLAP + 0.25, d: 0.4, to: () => freeHand(1), free: true},
  ];
  const cR = chain(t, freeHand(1), keysR), qR = keysR[cR.last];
  pz.armR = cR.last < 0 || (qR?.free && cR.k >= 1) ? free(1) : grip2(look, pz, x, cR.p, 1, t > CATCH - 0.05 && t < SLAP + 0.1 ? 'grip' : 'open');
  pz.armL = free(-1);
  return {x, pz, hand: () => handAt(look, pz, x, 1).p};
};

// ---------------------------------------------------------------------------------------------------------------------
// the note: in Gus's hand (from the tear), falling (it flutters down in front of the slab), in Nik's hand, on the counter,
// in the clerk's hand (one prop all the way: its world position)
// ---------------------------------------------------------------------------------------------------------------------
const NOTE_FALL0: P = [GUS_X + 95, F - 240];
const noteAt = (t: number): P => { const f = flutter(t - DROP, NOTE_FALL0, [40, -40], {floor: -60, seed: 31, vt: 1600}); return [f.x, f.y]; };

// ---------------------------------------------------------------------------------------------------------------------
// the clerk at the ministry's counter: takes the note, reads it, looks left (the tower), grabs the phone
// ---------------------------------------------------------------------------------------------------------------------
const clerkP = (t: number, frame: number) => {
  const look = 'clerk' as Look16, x = CLERK_X, al = alive(t, 21);
  const read = sm(t, READ0, READ0 + 0.3) * (1 - sm(t, LOOKT, LOOKT + 0.25)), shock = sm(t, LOOKT, LOOKT + 0.25);
  const lkF = (q: number): P => q < SLAP - 0.3 ? [-0.5, 0.4] : q < READ0 ? [-0.6, 0.8] : q < LOOKT ? [-0.2, 0.7] : q < PHONE + 0.2 ? [-1, -0.3] : [-0.6, 0.2];
  const base = person16(look, t, frame, 'smile', -0.3, {});
  const pose: Pose = {...base, lean: (base.lean ?? 0) + al.sway - 4 * read + 3 * shock, headNod: (base.headNod ?? 0) + al.nod + 6 * read - 4 * shock, look: smoothP(lkF, t), lid: blinks(frame, 21),
    eyes: read > 0.5 ? 'half' : 'open', mouth: shock > 0.4 ? 'O' : 'rest', browL: {lift: 0.2 + 0.7 * shock, tilt: 0}, browR: {lift: 0.2 + 0.7 * shock, tilt: 0}, shrug: 8 * shock};
  const pz = body16(look, pose);
  const head = headAt(look, pz, x), ch = chestAt(look, pz, x, 10);
  const rest = (side: -1 | 1): Arm => ({sh: 6 + 2 * Math.sin(t * 1.3 + side), el: 30 + 3 * Math.sin(t * 1.1 + side)});
  const restH = (side: -1 | 1): P => handAt(look, {...pz, [side < 0 ? 'armL' : 'armR']: rest(side)}, x, side).p;
  const phoneP: P = [CTR_X + 170, CTR_TOP - 40];
  const keysL: HandKey[] = [
    {t: CLERK_TAKE - 0.25, d: 0.25, to: () => [CTR_X - 110, CTR_TOP - 8]}, // takes the note off the counter
    {t: CLERK_TAKE + 0.05, d: 0.45, to: () => [x - 170, head[1] + 90], via: () => [x - 210, CTR_TOP - 40]}, // held out in front of him to read
    {t: PHONE + 0.1, d: 0.45, to: () => [x - 150, ch[1] + 90]}, // the note lowered
  ];
  const keysR: HandKey[] = [
    {t: PHONE - 0.22, d: 0.3, to: () => phoneP}, // grabs the earpiece
    {t: PHONE + 0.1, d: 0.4, to: () => [head[0] + 60, head[1] + 20]}, // to his ear
  ];
  const doArm = (side: -1 | 1, keys: HandKey[]) => {
    const c = chain(t, restH(side), keys);
    return c.last < 0 ? rest(side) : grip2(look, pz, x, c.p, side, 'grip', side > 0 ? [1, 0] : undefined); // R up to the ear: pushed out sideways
  };
  pz.armL = doArm(-1, keysL);
  pz.armR = doArm(1, keysR);
  return {x, pz, hand: (s: -1 | 1) => handAt(look, pz, x, s).p, lift: sm(t, PHONE - 0.05, PHONE + 0.1)};
};

// ---------------------------------------------------------------------------------------------------------------------
// the police: out of the door (from behind it), left at a run, through the hotel's door, up the stair, into the room
// ---------------------------------------------------------------------------------------------------------------------
const polT0 = (i: number) => POL0 + 0.5 * i, polCl = (i: number) => POL_CL + 0.5 * i;
// a run along the street to the stair's foot; then a brisk walk up (a separate gait: both are standing at the switch)
const polG = (i: number, t: number) => { const q = POL[i]; return t < polCl(i) ? gait(t, DOOR_X + 20 + 40 * i, [[polT0(i), ST.stairFoot - 40, POL_N, POL_S]], {who: 'vik', run: true}) : gait(t, ST.stairFoot - 40, [[polCl(i), q.top, 8 - i, 0.15]], {who: 'vik'}); };
const polP = (i: number, t: number, frame: number) => {
  const q = POL[i], g = polG(i, t), x = g.x, look = q.look as Look16, t0 = polT0(i), cl = polCl(i);
  const y = t > cl - 0.05 && x > ST.stairFoot ? stairY(x) : 0;
  const dSt = 107 + q.dd * 0.5, dRun = lerp(88 + q.dd * 0.3, dSt, clamp01((SHEET_X - 250 - x) / 350)); // they run past in front of the hanging sheets, then in to the stair
  const d = t < cl - 0.1 ? lerp(146, dRun, sm(t, t0, t0 + 0.25)) : dSt // on the near side of the stair, in view;
  const turnAt = (tt: number) => { let wS = 0; for (let k = -5; k <= 5; k++) { const qg = polG(i, tt + k * 0.05); wS += (qg.dir * qg.env) / 11; } return 0.2 * (1 - Math.abs(wS)) + wS; };
  const turn = turnAt(t);
  const rf = runFix(look, (qq) => polG(i, qq), t, t > cl - 0.4 ? cl : t0, turnAt), rfA = runFix(look, (qq) => polG(i, qq), t, t0, turnAt);
  const base = person16(look, t, frame, 'smile', turn, {});
  const pant = sm(t, cl + (8 - i) * 0.15 - 0.2, cl + (8 - i) * 0.15 + 0.2);
  const pose: Pose = {...base, ...g.legs, pelvis: [0, rf.pelvis + 6 * pant * (1 + Math.sin(t * 8 + i))], lean: rf.lean(g.lean) + 3 * pant * Math.sin(t * 8 + i), spine: rf.spine(g.spine) + 3 * pant, headNod: (base.headNod ?? 0) + g.nod + 3 * Math.sin(t * 9 + i) * sm(t, cl + 0.6, cl + 0.9), look: smoothP((qq) => (qq > cl + 0.75 ? [0.6 * Math.sin(qq * 2.2 + i * 2), -0.3] : [polG(i, qq).dir * 0.8, 0]) as P, t),
    lid: blinks(frame, 31 + i), mouth: 'O', browL: {lift: 0.1, tilt: 14}, browR: {lift: 0.1, tilt: 14}};
  const pz = body16(look, pose);
  const armK = lerp(0.5, 0.22, sm(t, cl - 0.15, cl + 0.3)); // a smaller swing on the stair
  pz.armL = rfA.arm(g, -1, armK);
  pz.armR = rfA.arm(g, 1, armK);
  return {x, y, d, pz};
};

// ---------------------------------------------------------------------------------------------------------------------
// the camera path
// ---------------------------------------------------------------------------------------------------------------------
const vx = (t: number) => vikG(t).x, nx = (t: number) => nikG(t).x;
const KEYS: Key6[] = [
  [A0, YD_X - 40, -430, 0.5, 1.6],
  [YD_GO, YD_X - 30, -440, 0.5, 1.66], // a slow push on him
  [SC.s5 + 0.2, YD_X - 120, -460, 0.5, 1.35], // he walks off, right; the door; Vik comes in, upstage, from the right
  [46.2, YD_X - 100, -465, 0.5, 1.28],
  [46.75, vx(46.75) - 40, -470, 0.5, 1.18],
  [47.2, vx(47.2) - 30, -470, 0.5, 1.15],
  [47.95, vx(47.95) - 40, -480, 0.5, 1.12],
  [V_CL0 + 0.1, 2150, -560, 0.5, 1.05, 380],
  [V_CL0 + 0.8, 2220, -900, 0.5, 0.95, 640], // up the stair with him: the room comes into view
  [V_TOP + 0.2, 2250, -1200, 0.54, 0.9, 860], // the room: Gus at the rail (left), the dealers (right), Vik coming up
  [ASK0 + 0.2, 2000, -1180, 0.48, 1.3, 900], // Gus (left of centre) raises his hand; Vik at the table, right
  [WRITE0 + 0.2, 1930, -1160, 0.5, 1.5, 900], // in on Gus writing
  [DROP + 0.1, 2090, -860, 0.33, 1.0, 700], // Gus (top left) lets it go; Nik waits below (left, clear of the caption)
  [CATCH + 0.05, 2170, -640, 0.4, 1.12, 460], // down with the note to Nik
  [NIK_GO + 0.35, nx(NIK_GO + 0.35) + 160, -420, 0.42, 1.18, 280],
  [NIK_GO + 0.85, nx(NIK_GO + 0.85) + 220, -420, 0.46, 1.15],
  [NIK_AT - 0.1, CTR_X - 60, -420, 0.48, 1.3],
  [READ0 + 0.2, CTR_X, -430, 0.48, 1.42], // the clerk reads
  [LOOKT + 0.15, CTR_X - 10, -430, 0.48, 1.4],
  [PHONE + 0.22, CTR_X - 30, -440, 0.48, 1.36], // he grabs the phone (held on him)
  [POL0 + 0.55, DOOR_X - 140, -520, 0.5, 1.1, 340], // back left: the police burst out of their door
  [POL0 + 0.8, DOOR_X - 420, -560, 0.5, 1.02, 380], [POL0 + 1.2, 2350, -640, 0.5, 0.95, 420], // and run left to the hotel
  [POL_CL + 0.2, 2560, -800, 0.5, 0.88, 560], // Vik on the sheets (near), the police on the stair, Gus above
  [G_SHRUG + 0.3, 2480, -760, 0.5, 0.78, 560], // wide: Gus and the model (left), the police and dealers, Vik at the window's sheets (right)
  [END, 2520, -660, 0.52, 0.8, 480], // holding wide as Vik lands
];
export const camP3 = splineCam(KEYS);

// ---------------------------------------------------------------------------------------------------------------------
// THE SCENE
// ---------------------------------------------------------------------------------------------------------------------
const Pencil: React.FC = () => <g transform="rotate(-30)"><path d={rrectD(-4, -46, 8, 50, 2)} fill="#E2B04A" /><path d="M -4 4 L 0 14 L 4 4 Z" fill="#5E4630" /></g>;
const OpenDoor: React.FC<{k: number}> = ({k}) => <g><path d={rrectD(-100, -560, 200, 560, 4)} fill="#1E2430" opacity={k} /><path d={`M -100 -560 L ${-100 - 60 * k} -540 L ${-100 - 60 * k} -20 L -100 0 Z`} fill="#3E4E66" opacity={k} /></g>;
export const scenePart3 = (t: number, frame: number): R17 => {
  const cam = camP3(t);
  const v = vikP(t, frame), yd = ydP(t, frame), gu = gusP(t, frame), n = nikP(t, frame), ck = clerkP(t, frame);
  const ds = DL.map((_, i) => dealerP(i, t, frame)), ps = POL.map((_, i) => polP(i, t, frame));
  const gH = (s: -1 | 1): P => { const h = handAt('gus17', gu.pz, gu.x, s).p; return [h[0], h[1] + F]; };
  // the slip: in Gus's left hand (he writes on it there), then torn off into his right and dropped
  const note: P = t < DROP ? lerpP(gH(-1), gH(1), sm(t, WRITE1 - 0.06, WRITE1 + 0.14)) : t < CATCH ? lerpP(noteAt(t), n.hand(), sm(t, CATCH - 0.35, CATCH)) : t < SLAP ? n.hand() : t < CLERK_TAKE ? [CTR_X - 120, CTR_TOP - 6] : ck.hand(-1);
  const noteD = t < DROP ? D_GUS - 0.5 : t < CATCH ? D_SHEET + 1 : t < SLAP ? D_NIK - 0.5 : t < CLERK_TAKE ? CTR_D - 1 : CLERK_D - 0.5;
  const doorK = sm(t, POL0 - 0.2, POL0) * (1 - sm(t, POL0 + 1.4, POL0 + 1.8));
  const sway = 6 * Math.sin(t * 3.1) * sm(t, V_HANG - 0.3, V_HANG);
  const body = (
    <Z>
      {street({id: 'p3', table: false})}
      {roomProps(t, {env: null, day: true, noTop: gu.hasTop})}
      <Prop16 x={DOOR_X} d={149} name="poldoor" lit={false}><OpenDoor k={doorK} /></Prop16>
      {/* the ministry's back wall: a clock, a framed city map, a shelf of box files */}
      <Prop16 x={CLERK_X - 20} y={0} d={140} name="minwall" lit={false}>
        <g transform="translate(-380 -860)"><circle r={78} fill="#5E4630" /><circle r={64} fill={C17P.cream} />{Array.from({length: 12}).map((_, i) => <path key={i} d={rrectD(-3, -58, 6, 12, 2)} fill="#5E4630" transform={`rotate(${i * 30})`} />)}<path d="M 0 0 L 0 -42" stroke="#2E2A2E" strokeWidth={7} strokeLinecap="round" transform={`rotate(${(t * 6) % 360})`} /><path d="M 0 0 L 30 0" stroke="#2E2A2E" strokeWidth={8} strokeLinecap="round" /></g>
        <g transform="translate(340 -840)"><path d={rrectD(-150, -110, 300, 220, 6)} fill="#B88A3A" /><path d={rrectD(-134, -94, 268, 188, 3)} fill="#E8DCC0" /><path d="M -134 10 Q -60 -40 0 0 Q 60 40 134 -20" stroke="#7E9CB4" strokeWidth={14} fill="none" />{[-90, -40, 20, 80].map((x) => <path key={x} d={`M ${x} -94 L ${x + 14} 94`} stroke="#C8B894" strokeWidth={4} />)}{[-50, 50].map((y) => <path key={y} d={`M -134 ${y} L 134 ${y - 10}`} stroke="#C8B894" strokeWidth={4} />)}</g>
        <g transform="translate(-20 -1010)"><path d={rrectD(-200, 0, 400, 18, 4)} fill="#5E4630" />{Array.from({length: 8}).map((_, i) => <path key={i} d={rrectD(-188 + i * 47, -96 + (i % 3) * 8, 40, 96 - (i % 3) * 8, 3)} fill={['#8E3A32', '#2E5240', '#3E4E6E', '#B88A3A'][i % 4]} />)}</g>
      </Prop16>
      <Prop16 x={CLERK_X - 20} y={-560} d={132} name="minsign" lit={false}><path d={rrectD(-190, -42, 380, 84, 8)} fill="#2E3A5C" /><path d={rrectD(-182, -34, 364, 68, 6)} fill="none" stroke="#F2A33A" strokeWidth={5} />{T17('MINISTRY', 40, {x: 0, y: 14, c: C17P.cream, ls: 4})}</Prop16>
      <Prop16 x={CTR_X} d={CTR_D} name="counter" lit={false}><g transform={`scale(${CTR_K})`}><Counter17 w={620} /></g><g transform={`translate(170 ${CTR_TOP})`}><Telephone lift={ck.lift} /></g></Prop16>
      {/* the room's tall window, thrown open (the sheets are knotted to its sill) */}
      <Prop16 x={SHEET_X} y={F - 80} d={97} name="window" lit={false}>
        <path d={`M -62 0 L -62 -420 L 62 -420 L 62 0`} fill="none" stroke={C17P.woodDk} strokeWidth={16} strokeLinejoin="round" />
        <path d={rrectD(-80, -440, 160, 26, 4)} fill={C17P.wood} />
        <path d={rrectD(-80, -8, 160, 22, 4)} fill={C17P.wood} />
        {[-1, 1].map((sd) => <g key={sd}><path d={`M ${sd * 70} -410 L ${sd * 112} -396 L ${sd * 112} -20 L ${sd * 70} -8 Z`} fill={C17P.woodLt} /><path d={`M ${sd * 78} -384 L ${sd * 104} -376 L ${sd * 104} -226 L ${sd * 78} -232 Z M ${sd * 78} -206 L ${sd * 104} -202 L ${sd * 104} -38 L ${sd * 78} -32 Z`} fill={C17P.glass} opacity={0.85} /></g>)}
      </Prop16>
      {t > V_HOP ? <Prop16 x={SHEET_TOP[0]} y={SHEET_TOP[1]} d={D_SHEET} name="sheets" lit={false}><Sheets L={-SHEET_TOP[1] - 20} sway={sway} /></Prop16> : null}
      {t < CLERK_TAKE + 2.4 ? <Prop16 x={note[0]} y={note[1]} d={noteD} name="note" lit={false}><g transform={`rotate(${t > DROP && t < CATCH ? flutter(t - DROP, NOTE_FALL0, [40, -40], {floor: -60, seed: 31, vt: 1600}).a * 0.5 : 0}) scale(0.32)`}><QNote w={300}  written={sm(t, WRITE0, WRITE1)} /></g></Prop16> : null}
      {ds.map((q, i) => <Cast16 key={i} look={DL[i].look} x={q.x} y={F} d={DL[i].d} name={DL[i].look} pose={q.pz} ready />)}
      <Cast16 look="gus17" x={gu.x} y={F} d={D_GUS} name="gus" pose={gu.pz} ready
        holdR={gu.pencil ? <Held up={gu.up(1)} skin={skinOf('gus17')}><Pencil /></Held> : gu.hasTop ? <Held up={gu.up(1)} skin={skinOf('gus17')} dy={30}><g transform={`scale(${lerp(1, 1.7, sm(t, G_LIFT + 0.45, G_LIFT + 1.0))}) translate(0 ${LEGH})`}><ModelTop /></g></Held> : undefined} />
      <Cast16 look="yd" x={yd.x} d={lerp(D_YD, 98, sm(t, YD_GO, YD_GO + 0.7))} name="yd" pose={yd.pz} ready holdR={yd.keyK > 0.01 ? <Held up={yd.up(1)} skin={skinOf('yd')} dy={10}><g transform={`rotate(-70) scale(${0.4 + 0.6 * yd.keyK} ${yd.keyK})`}><GiantKey l={240} /></g></Held> : undefined} />
      <Cast16 look="off" x={v.x} y={v.y} d={v.d} name="vik" pose={v.pz} ready xtra={{hat: true, fb: 4 * Math.sin(t * 2.4)}} />
      <Cast16 look="nik17" x={n.x} d={D_NIK} name="nik" pose={n.pz} ready />
      <Cast16 look="clerk" x={ck.x} d={CLERK_D} name="clerk" pose={ck.pz} ready />
      {ps.map((q, i) => t < POL0 - 0.12 ? null : <Cast16 key={i} look={POL[i].look} x={q.x} y={q.y} d={q.d} name={POL[i].look} pose={q.pz} ready />)}
    </Z>
  );
  // the note as a card over the action while the clerk reads it (the question, large)
  const CARD0 = Math.min(READ0, TT('is', 55.3) - 0.15);
  const card = t > CARD0 && t < LOOKT + 0.6 ? (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      <g opacity={sm(t, CARD0, CARD0 + 0.12) * (1 - sm(t, LOOKT + 0.35, LOOKT + 0.6))} transform={`translate(${W / 2} ${H * 0.26}) scale(${1.9 + 0.05 * sm(t, CARD0, LOOKT)})`}><QNote w={300} /></g>
    </svg>
  ) : null;
  void C17P;
  return {world: 'champ', light: 'morning', cam, body, fg: card};
};
// QA / audio only: the contact moments the SFX spot sheet is cued to
export const SFX_P3 = {KNOCK0, YD_GO, V_WALK, V_CL0, V_TOP, WRITE0, WRITE1, DROP, CATCH, NIK_GO, NIK_AT, SLAP, PHONE, POL0, V_DOWN0, V_DOWN1};
