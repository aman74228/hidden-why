// Short #14 story version "He Spent Everything on Armor" — GATE: full-length story reel (posed key poses on the real
// camera paths and hand-overs) with scene 4 fully animated. One narrator; nobody lip-syncs (mouths only laugh, gasp,
// grit, smile). Plan: plan14s.ts. Duel: Sam14 shots S6a / S6b / S8, time-shifted.
import React from 'react';
import {AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from '../../overlays/Captions';
import {useFontsReady} from '../../overlays/fonts';
import {FONT, C as TC} from '../../theme';
import {Arm, HAND2_R, Mouth, Pose, SPEC, armGeom2} from '../../flatgeo/Rig';
import {GusSideCtx} from '../../flatgeo/GusSide';
import {Hand2Shape, limb2D} from '../../flatgeo/arm2';
import {Puff, Puffs, SMOKE, bank, blast, fall, hash, kick, pendulum, toss, wipe, wisp} from '../physics';
import {FlatDefs, P, ShapeRimCtx, Who, ellipseD, rrectD} from '../../flatgeo/style';
import {Cam3, H, W, mixCam, project, scaleAt} from '../camera';
import {Grade, SCRIPT_GOLDEN} from '../grade';
import {Ground, GroundLook, GroundLookCtx, Tufts} from '../ground';
import {CastShadow, Dust, GodRays, LightDefs, Lit, SunDisk} from '../light';
import {EASE, FPS, blinkLid} from '../motion';
import {impact, path, punch} from '../moves';
import {Plane, Stage, Sun} from '../Stage';
import {CherryTree, TILT_GROUND, TILT_SUN, TiltHills, TiltSky} from '../sets/GeoTiltyard';
import {Katana} from '../props14';
import {OilLamp} from '../props12';
import {
  Anvil, ArmourOnStand, Basket, Cart, ClayJar, Coins, CookPot, Flames, Flash, Forge, GunCrate, Hammer, HayPile, Horse, House, IRON, Knife, Ladle,
  Matchlock, Pier, PracticeSwords, Purse, RoomBack, RoundShell, Sea, ShellClip, ShipBow, StoreWall, TeaCup, TestPost, WOOD, Lantern, Fence,
} from '../props14s';
import {Blade, twoHand} from './costume14';
import {Dressed14, EXTRA14, Look14, whoOf14} from './costume14s';
import {REC14, Scene as DuelScene} from './Sam14';
import {DUEL, END, FR1, FRAME, FRAMES, FX, HX, PX, POST, SC, T, VIK_SHOOT, WORDS, clamp01, duo, fr, lerp, on} from './plan14s';

export {FRAMES as FRAMES14S};
const F = 1 / FPS;
const ramp = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const sm = (t: number, a: number, b: number) => EASE.inOut(ramp(t, a, b));
const rad = (d: number) => (d * Math.PI) / 180;
const rot = (p: P, deg: number, c: P = [0, 0]): P => {
  const a = rad(deg), x = p[0] - c[0], y = p[1] - c[1];
  return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)];
};
const lp = (a: P, b: P, k: number): P => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const breath = (t: number, seed = 0) => 0.5 + 0.5 * Math.sin(t * 2.4 + seed); // breathing only
// a key track: [time, value, ease?, dur] — holds between keys; each key moves from wherever the track is
type NK = [number, number, number?];
const track = (t: number, keys: NK[], ease = EASE.inOut) => {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [at, to, dur = 0.3] = keys[i];
    if (t <= at) break;
    v = lerp(v, to, ease(clamp01((t - at) / dur)));
  }
  return v;
};
type PKey = [number, P, number?, ((x: number) => number)?];
const track2 = (t: number, keys: PKey[]): P => {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [at, to, dur = 0.3, ease = EASE.inOut] = keys[i];
    if (t <= at) break;
    v = lp(v, to, ease(clamp01((t - at) / dur)));
  }
  return v;
};
// character-local point → the Puppet's spine space (held props and arm targets live there)
const toSpine = (who: Who, pz: Pose, p: P): P => {
  const sq = pz.squash ?? 1;
  let q: P = [p[0], p[1] + (pz.lift ?? 0)];
  q = rot(q, -(pz.lean ?? 0));
  q = [q[0] * Math.sqrt(sq), q[1] / sq];
  const pv = pz.pelvis ?? [0, 0];
  q = [q[0] - pv[0], q[1] - pv[1]];
  return rot(q, -(pz.spine ?? 0), [0, SPEC[who].hipY]);
};
// spine space → character-local (the inverse of toSpine): where a held thing really is, with lean, bend and pelvis applied
const fromSpine = (who: Who, pz: Pose, p: P): P => {
  const sq = pz.squash ?? 1, pv = pz.pelvis ?? [0, 0];
  let q = rot(p, pz.spine ?? 0, [0, SPEC[who].hipY]);
  q = [(q[0] + pv[0]) / Math.sqrt(sq), (q[1] + pv[1]) * sq];
  q = rot(q, pz.lean ?? 0);
  return [q[0], q[1] - (pz.lift ?? 0)];
};
const groundToBody = (pz: Pose, p: P): P => {
  const sq = pz.squash ?? 1;
  const q = rot([p[0], p[1] + (pz.lift ?? 0)], -(pz.lean ?? 0));
  return [q[0] * Math.sqrt(sq), q[1] / sq];
};
const plant = (pz: Pose): Pose => ({
  ...pz,
  legL: pz.legL?.foot ? {...pz.legL, foot: groundToBody(pz, pz.legL.foot)} : pz.legL,
  legR: pz.legR?.foot ? {...pz.legR, foot: groundToBody(pz, pz.legR.foot)} : pz.legR,
});
// planted steps: n steps from x0 to x1 starting at t0; each step lifts one foot on an arc, the other stays put
const walk = (t: number, t0: number, x0: number, x1: number, n: number, dur = 0.34, w = 28) => {
  const dir = Math.sign(x1 - x0) || 1, step = (x1 - x0) / n;
  let bx = x0;
  const feet: [number, number][] = [[x0 - dir * w, 0], [x0 + dir * w, 0]];
  let dip = 0;
  for (let i = 0; i < n; i++) {
    const k = EASE.inOut(ramp(t, t0 + i * dur, t0 + (i + 1) * dur));
    bx += step * k;
    const f = feet[i % 2], to = x0 + (i + 1) * step + dir * w * (i % 2 ? 1 : -1) * -1;
    f[0] = lerp(f[0], to, k);
    f[1] = -22 * Math.sin(Math.PI * k);
    dip += 10 * Math.sin(Math.PI * k);
  }
  return {x: bx, dip, legs: {legL: {hip: 0, knee: 0, foot: [feet[0][0] - bx, feet[0][1]] as P}, legR: {hip: 0, knee: 0, foot: [feet[1][0] - bx, feet[1][1]] as P}}};
};

// ---------- recorder for the framing QA (scripts/qa/framing14s.tsx) ----------
export const REC14S: {on: boolean; cast: {name: string; look: Look14; x: number; d: number; pose: Pose}[]; cam: Cam3 | null; close: boolean; scene: string; card: boolean} = {on: false, cast: [], cam: null, close: false, scene: '', card: false};
const Cast: React.FC<{look: Look14; x: number; d: number; pose: Pose; name: string; blade?: Blade | null; mid?: React.ReactNode; holdR?: React.ReactNode; holdL?: React.ReactNode; cloak?: boolean; helmet?: boolean; shadow?: boolean; haze?: number}> = ({look, x, d, pose, name, blade, mid, holdR, holdL, cloak, helmet, shadow = true, haze = 0}) => {
  const pz = plant(pose);
  if (REC14S.on) REC14S.cast.push({name, look, x, d, pose: pz});
  const body = <Dressed14 look={look} pose={pz} blade={blade} mid={mid} holdR={holdR} holdL={holdL} cloak={cloak} helmet={helmet} />;
  return (
    <Plane d={d} name={name} haze={haze}>
      <g transform={`translate(${x} 0)`}>
        {shadow ? <CastShadow>{body}</CastShadow> : null}
        <Lit rimPx={2.5} core={14}>{body}</Lit>
      </g>
    </Plane>
  );
};
const Prop: React.FC<{x: number; d: number; name: string; y?: number; children: React.ReactNode; lit?: boolean}> = ({x, d, name, y = 0, children, lit = true}) => (
  <Plane d={d} name={name}><g transform={`translate(${x} ${y})`}>{lit ? <Lit rimPx={2} core={10}>{children}</Lit> : children}</g></Plane>
);

// ---------- poses ----------
const VILL: Look14[] = ['v1', 'v2', 'v3', 'v4', 'v5'];
const SEED: Record<string, number> = {v1: 0, v2: 3, v3: 5, v4: 2, v5: 4, nik: 1, vik: 6, gus: 7, tr: 8};
type Mood = 'idle' | 'laugh' | 'gasp' | 'smile' | 'stop' | 'cheer';
// a crowd member's acting. Laughs are offset 2–6 frames per person; nobody is ever frozen (breath + blinks)
const person = (look: string, t: number, frame: number, mood: Mood, turn: number, extra: Pose = {}): Pose => {
  const s = SEED[look] ?? 0;
  const f = frame + s * 2;
  const laughing = mood === 'laugh' || mood === 'cheer';
  const beat = Math.floor(f / 4) % 2;
  const m: Mouth = laughing ? (beat ? 'AI' : 'E') : mood === 'gasp' ? 'O' : mood === 'smile' ? 'smirk' : mood === 'stop' ? 'frown' : 'rest';
  const short = ['nik', 'gus', 'knight', 'v3', 'v5', 'tr'].includes(look);
  return {
    turn, eyes: laughing ? 'squeeze' : mood === 'gasp' || mood === 'stop' ? 'wide' : 'open', mouth: m, breathe: breath(t, s),
    lid: blinkLid(frame, [1.3 + s * 0.7, 4.1 + s * 0.5, 7.7 + s * 0.3].map((x) => fr(x + Math.floor(t / 9) * 9))),
    headNod: laughing ? (beat ? 4 : -2) : 0, headTilt: laughing ? (beat ? 5 : 2) * (s % 2 ? 1 : -1) : mood === 'gasp' ? -4 : 0,
    lean: laughing ? (beat ? -3 : -1) : mood === 'gasp' ? -4 : 0, shrug: laughing ? (beat ? 8 : 3) : mood === 'gasp' ? 6 : 0,
    browL: mood === 'gasp' || mood === 'stop' ? {lift: 0.3, tilt: 8} : undefined, browR: mood === 'gasp' || mood === 'stop' ? {lift: 0.3, tilt: 8} : undefined,
    armL: laughing ? (short ? {sh: 30, el: 70, hand: 'fist'} : {sh: 24, el: 80, hand: 'fist'}) : {sh: 8, el: 10}, armR: laughing ? (short ? {sh: 26, el: 90, hand: 'open'} : {sh: 20, el: 96, hand: 'open'}) : {sh: 8, el: 12},
    ...extra,
  };
};

// ---------- the matchlock, held like a long gun: butt in the NEAR shoulder, near hand on the grip, far hand under the barrel,
// cheek down on the stock. g = grip point (spine space), a = barrel angle (deg, + = down) ----------
const GUN = {vik: {s: 0.86, aim: [46, -374] as P}, gus: {s: 0.62, aim: [8, -140] as P}, nik: {s: 0.6, aim: [8, -140] as P}};
const palmTo = (who: Who, turn: number, side: -1 | 1, p: P, pole: P): Arm => {
  const reach = HAND2_R[who] * 0.95;
  let w: P = p;
  for (let k = 0; k < 20; k++) {
    const {d2} = armGeom2(who, turn, side, {target: w, pole}, 0);
    w = [w[0] + (p[0] - d2[0] * reach - w[0]) * 0.55, w[1] + (p[1] - d2[1] * reach - w[1]) * 0.55];
  }
  return {target: w, hand: 'fist', hand2: 'grip', pole};
};
const holdGun = (who: Who, turn: number, g: P, a: number, cord: number, t: number) => {
  const gs = GUN[who].s;
  const on = (x: number, y: number): P => { const q = rot([x * gs, y * gs], a); return [g[0] + q[0], g[1] + q[1]]; };
  const near = turn > 0 ? -1 : 1;
  const nearArm = palmTo(who, turn, near as -1 | 1, on(-2, 6), [-0.45, 1]), farArm = palmTo(who, turn, -near as -1 | 1, on(112, 4), [0.05, 1]);
  return {
    mid: <g transform={`translate(${g[0]} ${g[1]}) rotate(${a}) scale(${gs})`}><Matchlock cord={cord} t={t} /></g>,
    arms: near < 0 ? {armL: nearArm, armR: farArm} : {armL: farArm, armR: nearArm},
    muzzle: (pz: Pose): P => fromSpine(who, pz, on(278, -8)),
    lock: (pz: Pose): P => fromSpine(who, pz, on(-4, -26)),
  };
};
// a standing shooter. k = seconds since his shot (< 0 = not yet). The kick runs gun → shoulder → spine → hips → back foot:
// each part starts a frame or two after the last, and the back foot slides and stays where it stopped.
const shooter = (who: Who, t: number, k: number, o: {down?: number; blow?: number; cord?: number; turn?: number} = {}) => {
  const {down = 0, blow = 0, cord = 0.4, turn = 0.9} = o;
  const r = kick(k), rs = kick(k - 0.03, {rise: 0.06, damp: 4, w: 5.5}), rh = kick(k - 0.06, {rise: 0.08, damp: 3.6, w: 5});
  const m = who === 'vik' ? 1 : 0.5, aimG = GUN[who].aim;
  const g0 = lp(lp(aimG, who === 'vik' ? [30, -268] : [6, -108], down), [78, -236], blow);
  const g: P = [g0[0] - 24 * m * r * (1 - down), g0[1] - 12 * m * r * (1 - down)];
  const a = lerp(lerp(7, 46, down), -86, blow) - 17 * r * (1 - down);
  const gh = holdGun(who, turn, g, a, cord, t);
  const slide = 34 * m * EASE.out(ramp(k, 0.05, 0.24));
  const up = 1 - Math.max(down, blow);
  const pose: Pose = {
    turn, lean: 3 * up - 9 * rs, spine: 4 * up - 7 * rs, pelvis: [-14 * m * rh, 14 * m * up + 16 * m * Math.abs(rh)], headTilt: 7 * up - 9 * rh, headNod: 9 * m * up - 7 * r,
    hairSway: 26 * kick(k - 0.05, {rise: 0.07, damp: 3.2, w: 11}), coatSway: 8 * rh, ...gh.arms,
    legL: {hip: 0, knee: 0, foot: [(who === 'vik' ? -74 : -34) - slide, 0]}, legR: {hip: 0, knee: 0, foot: [who === 'vik' ? 78 : 34, 0]},
  };
  return {pose, mid: gh.mid, muzzle: gh.muzzle(pose), lock: gh.lock(pose), heel: (who === 'vik' ? -74 : -34) - slide};
};
// Vik with the gun at the post (scenes 1, 6, 8)
const vikGun = (t: number, frame: number, k: number, o: {down?: number; blow?: number; cord?: number} = {}) => {
  const sh = shooter('vik', t, k, o), r = kick(k), blow = o.blow ?? 0, down = o.down ?? 0;
  const pose: Pose = {
    ...sh.pose, eyes: k >= 0 && k < 0.3 ? 'squeeze' : 'half', lidL: 0.35, lidR: 0.35, mouth: blow > 0.7 ? 'puffed' : r > 0.2 ? 'grimace' : k < 0 ? 'rest' : 'smirk',
    look: [0.9, 0.1 + 0.4 * down], breathe: breath(t, 6), lid: blinkLid(frame, [2.4, 6.1, 49.0, 72.4]), browL: {tilt: -10}, browR: {tilt: -10},
  };
  return {...sh, pose};
};
// everything a shot throws into the air, in world units: x = the shooter's x. reach = how far the jet runs
const DUST = {shade: '#A98455', body: '#D9B982', light: '#EFD9AC'};
const ShotFx: React.FC<{k: number; x: number; muzzle: P; heel: number; reach?: number; size?: number; seed?: number; d?: number; life?: number}> = ({k, x, muzzle, heel, reach = 330, size = 1, seed = 0, d = -4, life}) => (k < 0 ? null : (
  <>
    <Plane d={d} name={`smk${seed}`}>
      <g transform={`translate(${x + muzzle[0]} ${muzzle[1]}) rotate(6)`}><Puffs p={blast(k, {seed, reach, size, life})} /></g>
      <g transform={`translate(${x + heel} 0) rotate(-168)`}><Puffs p={blast(k - 0.07, {seed: seed + 60, n: 9, reach: 80 * size, size: 0.38 * size, life: 0.8, wind: 0})} c={DUST} /></g>
    </Plane>
    <Plane d={d - 2} name={`fl${seed}`}><g transform={`translate(${x + muzzle[0]} ${muzzle[1]}) rotate(5)`}><Flash k={k / 0.13} s={size} /></g></Plane>
  </>
));
// the ball strikes steel: bright chips fly back off the plate and fall
const Chips: React.FC<{k: number; at: P; d?: number}> = ({k, at, d = -3}) => (k < 0 || k > 0.55 ? null : (
  <Plane d={d} name="chips"><g transform={`translate(${at[0]} ${at[1]})`}>
    {Array.from({length: 11}).map((_, i) => {
      const v: P = [-(180 + 620 * hash(i, 21)), -420 + 700 * hash(i, 22)], q = toss(k, [0, 0], v, {floor: 300, g: 2400}), b = toss(Math.max(0, k - 0.03), [0, 0], v, {floor: 300, g: 2400});
      return <path key={i} d={`M ${b.x} ${b.y} L ${q.x} ${q.y}`} stroke={i % 2 ? '#FFE9A8' : '#FFB648'} strokeWidth={6 * (1 - k / 0.55)} strokeLinecap="round" />;
    })}
  </g></Plane>
));
// the hanging shell after a hit: starts at rest, swings away from the gun, its foot trails, the post shudders
const hangFx = (k: number, amp = 25) => ({
  swing: -pendulum(k, {amp}), lag: pendulum(k, {amp}) * 0.55 - pendulum(k - 0.1, {amp}) * 0.55, shudder: k > 0 ? 1.5 * Math.exp(-7 * k) * Math.sin(46 * k) : 0, twist: k > 0 ? Math.exp(-0.7 * k) * Math.sin(3.1 * k) : 0,
});

// ---------- worlds ----------
const VILLAGE_FLOOR: GroundLook = {...TILT_GROUND, flowers: ['#F2C14E', '#FFF1E6']};
const NIGHT_SUN: Sun = {sx: 0.62 * W, sy: 0.42 * H, dir: [0.7, 0.7], color: '#FFB45C', intensity: 0.9, fill: '#2A3260', sky: '#2E3656', shadow: {kx: 0.6, ky: 0.22, o: 0.35}};
const ROOM_FLOOR: GroundLook = {near: '#4A3A40', far: '#3A3450', band: '#FFD9A0', tuft: [], flowers: [], bandO: 0.04};
const STORE_SUN: Sun = {...NIGHT_SUN, color: '#FFC27A', fill: '#3A2C3A', sky: '#3E2C2A', sx: 0.3 * W, dir: [0.6, 0.8]};
const STORE_FLOOR: GroundLook = {near: '#5A4636', far: '#3E2C2A', band: '#FFD9A0', tuft: [], flowers: [], bandO: 0.03};

const VillageFar: React.FC<{t: number}> = ({t}) => (
  <>
    <TiltSky />
    <SunDisk r={80} />
    <TiltHills />
    <Plane d={2600} name="sea"><g transform={`translate(${HX + 1600} 0)`}><Sea t={t} w={5600} /></g></Plane>
    <Plane d={2200} name="houses-far">
      {[FX - 1500, FX - 700, PX + 900, PX + 1700].map((x, i) => <g key={i} transform={`translate(${x} 0)`}><Lit rimPx={2} core={10}><House w={560} h={300 + (i % 2) * 60} roof={i % 2 ? '#4A3B52' : '#5A3E46'} /></Lit></g>)}
    </Plane>
    <Plane d={1700} name="trees">{[FX - 1100, HX - 500, PX - 1100, PX + 1300].map((x, i) => <g key={i} transform={`translate(${x} 0)`}><Lit rimPx={2} core={10}><CherryTree t={t} s={1.1} /></Lit></g>)}</Plane>
    <GodRays n={8} o={0.13} len={2600} />
  </>
);
const VillageMid: React.FC<{t: number; ship: number; plank: number}> = ({t, ship, plank}) => (
  <>
    <Plane d={1100} name="houses">
      <g transform={`translate(${FX - 260} 0)`}><Lit rimPx={2} core={10}><House w={700} h={360} roof="#3E3446" /></Lit></g>
      <g transform={`translate(${PX - 300} 0)`}><Lit rimPx={2} core={10}><House w={520} h={300} roof="#4A3B52" door={false} /></Lit></g>
      <g transform={`translate(${PX + 700} 0)`}><Lit rimPx={2} core={10}><Fence w={900} /></Lit></g>
    </Plane>
    <Plane d={760} name="pier"><g transform={`translate(${HX + 500} 0)`}><Lit rimPx={2} core={10}><Pier w={1500} /></Lit></g></Plane>
    {ship > 0 ? <Plane d={600} name="ship"><g transform={`translate(${HX + 260 + 2600 * (1 - ship)} 0) scale(1.5)`}><Lit rimPx={2} core={12}><ShipBow t={t} plank={plank} /></Lit></g></Plane> : null}
  </>
);
const Layers: React.FC<{world: 'village' | 'room' | 'store'; t: number; cam: Cam3; id: string; kick?: string; children: React.ReactNode; fg?: React.ReactNode; ship?: number; plank?: number}> = ({world, t, cam, id, kick, children, fg, ship = 1, plank = 1}) => {
  if (REC14S.on) REC14S.cam = cam;
  const sun = world === 'village' ? TILT_SUN : world === 'room' ? NIGHT_SUN : STORE_SUN;
  const floor = world === 'village' ? VILLAGE_FLOOR : world === 'room' ? ROOM_FLOOR : STORE_FLOOR;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <FlatDefs extra={EXTRA14} />
      <ShellClip />
      <g transform={kick}>
        <ShapeRimCtx.Provider value={false}>
          <GroundLookCtx.Provider value={floor}>
            <Stage cam={cam} sun={sun} t={t} id={id}>
              <LightDefs />
              {world === 'village' ? <VillageFar t={t} /> : world === 'room' ? (
                <><rect x={-400} y={-400} width={W + 800} height={H + 800} fill="#232A48" /><Plane d={520} name="wall"><RoomBack w={3200} h={1500} /></Plane></>
              ) : (
                <><rect x={-400} y={-400} width={W + 800} height={H + 800} fill="#2E201E" /><Plane d={600} name="swall"><StoreWall w={5200} /></Plane></>
              )}
              <Ground dFar={world === 'village' ? 9000 : 520} />
              {world === 'village' ? <><VillageMid t={t} ship={ship} plank={plank} /><Tufts dMin={-300} dMax={2600} count={140} seed={14} size={0.85} /></> : null}
              {children}
              <Dust n={world === 'village' ? 40 : 26} dMin={-200} dMax={world === 'village' ? 1600 : 500} />
            </Stage>
          </GroundLookCtx.Provider>
        </ShapeRimCtx.Provider>
        {fg}
      </g>
    </svg>
  );
};
// screen-space smoke wipe (the hand-over): c = 0..1, rolls in as real puffs, fully covers for two frames, then breaks up
const SmokeWall: React.FC<{c: number; t: number}> = ({c, t}) => (c <= 0 ? null : (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}><Puffs p={wipe(c, t)} /></svg>
));
const Bloom: React.FC<{k: number; x?: number; y?: number; color?: string}> = ({k, x = W / 2, y = H * 0.45, color = '#FFE6A8'}) => (k <= 0 ? null : (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}}>
    <defs><radialGradient id="bloom14s"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.35" stopColor={color} /><stop offset="1" stopColor={color} stopOpacity={0} /></radialGradient></defs>
    <circle cx={x} cy={y} r={200 + 1400 * k} fill="url(#bloom14s)" opacity={Math.min(1, k * 1.4)} />
  </svg>
));

// ====================================================================================================================
// SCENE 1 (0 – s2): frame 0 = the gun has just gone off. One take: Vik + gun → the post (smoke hides its front) → pull
// back to the villagers behind the cart (jaws open, a basket rolling), Nik peeks through his fingers, Vik blows on the
// lock. Hand-over: the smoke fills the frame.
// ====================================================================================================================
const CPOST = on(POST.x, -300, 0, 0.42, 2.05);
const CVIL = duo(PX - 1080, PX - 60, {maxH: 600});
const postField = (t: number, frame: number, o: {mood: Mood; nik: 'peek' | 'ears' | 'idle'; cart?: boolean; crowd?: boolean; dent?: number; hang?: ReturnType<typeof hangFx>; basket?: number; shell?: boolean; reflect?: React.ReactNode}) => (
  <>
    <Prop x={PX - 780} d={330} name="cart"><Cart /></Prop>
    {o.crowd === false ? null : VILL.map((v, i) => <Cast key={v} look={v} x={PX - 1080 + i * 105 + (i % 2) * 20} d={420 + (i % 2) * 40} pose={person(v, t, frame, o.mood, 0.45 - (i % 3) * 0.1)} name={`pf-${v}`} shadow={false} />)}
    <Prop x={PX - 640} d={300} name="cart-front"><path d={rrectD(-240, -190, 480, 72, 8)} fill={WOOD.md} opacity={0} /></Prop>
    {o.basket !== undefined ? <Prop x={PX - 640 + 300 * EASE.out(o.basket)} d={250} name="basket"><g transform={`translate(0 -40) rotate(${200 * o.basket}) translate(0 40)`}><Basket s={0.8} /></g></Prop> : null}
    <Cast look="nik" x={PX - 560} d={160} pose={nikPose(t, frame, o.nik)} name="nik-pf" />
    <Prop x={POST.x} d={POST.d} name="post"><TestPost {...(o.hang ?? {})} dent={o.dent ?? 0} shell={o.shell ?? true} reflect={o.reflect} /></Prop>
  </>
);
const nikPose = (t: number, frame: number, m: 'peek' | 'ears' | 'idle' | 'pump' | 'wind' | 'swing' | 'caught', k = 0): Pose => {
  const base = person('nik', t, frame, 'gasp', 0.45);
  const hc: P = [0, SPEC.nik.neckY - SPEC.nik.headUp];
  if (m === 'peek') return {...base, eyes: 'wide', mouth: 'O', armL: {target: [hc[0] - 14, hc[1] + 6], hand: 'open', pole: [-0.5, 1]}, armR: {target: [hc[0] + 18, hc[1] - 2], hand: 'open', pole: [0.5, 1]}, look: [0.7, 0]};
  if (m === 'ears') return {...base, eyes: 'squeeze', mouth: 'grimace', armL: {target: [hc[0] - 60, hc[1]], hand: 'open', pole: [-1, 0.6]}, armR: {target: [hc[0] + 60, hc[1]], hand: 'open', pole: [1, 0.6]}};
  if (m === 'pump') return {...base, turn: -0.6, eyes: 'open', mouth: 'grimace', lean: 6 + 8 * k, armL: {target: [-90, -170 + 40 * k], hand: 'fist', pole: [0, 1]}, armR: {target: [-80, -160 + 40 * k], hand: 'fist', pole: [0, 1]}};
  return {...base, mouth: 'rest', eyes: 'open'};
};

const scene1 = (t: number, frame: number) => {
  const cam = path(FR1, [[1.8, CPOST, 0.75], [6.35, CVIL, 0.9]])(t);
  const k = t + 0.05; // the hammer fell a frame before the video starts: frame 0 is the peak of the kick
  const down = sm(t, 0.95, 1.55), blow = sm(t, 6.75, 7.3) * (1 - sm(t, 8.5, 8.9));
  const gunAt = (x: number) => vikGun(x, 0, x + 0.05, {down: sm(x, 0.95, 1.55), blow: sm(x, 6.75, 7.3)});
  const v = vikGun(t, frame, k, {down, blow, cord: 0.2});
  // the smoke keeps rolling round the shell until the camera leaves: you see its rim swing, never the spot the ball struck
  const cloud = bank(k - 0.06, {off: 7.2, w: 120, h: 165, n: 46, size: 1.02, wind: 16});
  return {
    world: 'village' as const, cam, kick: impact(t, [{at: 0, amp: 18}]), card: true, ship: 0,
    body: (
      <>
        {postField(t, frame, {mood: t > 6.5 ? 'gasp' : 'idle', nik: 'peek', hang: hangFx(k, 24), basket: ramp(t, 6.6, 8.2)})}
        <Cast look="kimono" x={VIK_SHOOT.x} d={0} pose={v.pose} mid={v.mid} name="vik1" />
        <ShotFx k={k + 0.03} x={VIK_SHOOT.x} muzzle={gunAt(0).muzzle} heel={-74} seed={1} life={2.6} />
        <Plane d={-5} name="bank1"><g transform={`translate(${POST.x - 38} -296)`}><Puffs p={cloud} /></g></Plane>
        <Plane d={-5} name="wisp1"><g transform={`translate(${VIK_SHOOT.x} 0)`}><Puffs p={wisp(t, (x) => gunAt(x).muzzle, {from: 0.25, to: 2.0, size: 1.7})} /></g></Plane>
        {t > 7.3 && t < 8.6 ? <Plane d={-5} name="blow1"><g transform={`translate(${VIK_SHOOT.x + v.muzzle[0]} ${v.muzzle[1]}) rotate(-12)`}><Puffs p={blast(t - 7.35, {seed: 9, n: 12, reach: 150, size: 0.45, life: 1.1})} /></g></Plane> : null}
      </>
    ),
  };
};

// ====================================================================================================================
// SCENE 2 (s2 – duel): the smoke is sea mist at the harbour. Vik plants his sword beside broken practice swords; the
// ship's bow slides in and its shadow covers him; Gus walks down the gangplank; pot and shell side by side, a ladle tap,
// all five laugh; the crowd makes a ring as the camera follows; Vik draws.
// ====================================================================================================================
const GUS_PLANK = (k: number): [number, number, number] => [lerp(HX + 830, HX + 200, k), lerp(600, 0, k), 590];
const scene2 = (t: number, frame: number) => {
  const shipK = sm(t, T('until') - 0.05, T('until') + 0.9);
  const plankK = sm(t, T('stranger') + 0.2, T('named', 1) + 0.1);
  const C2a = duo(HX - 760, HX - 60, {maxH: 580});
  const C2b = duo(HX - 760, HX + 160, {maxH: 600});
  const C2d = duo(HX - 330, HX + 330, {d: 300, maxH: 600});
  const C2e = duo(HX - 620, HX + 600, {d: 200, maxH: 620});
  const C2f = duo(HX - 600, HX + 520, {d: 80, maxH: 580});
  const pk0 = sm(t, T('stepped') - 0.1, T('ship') + 0.7);
  const [gpx0, glift0] = GUS_PLANK(pk0);
  const C2c = on(gpx0 - 40, -glift0 - 170, 590, 0.5, 1.9, 85, 300); // follows Gus down the plank
  const cam = path(C2a, [[T('until') - 0.2, C2b, 0.8], [T('gus') - 0.15, C2c, 0.8], [T('round') - 0.4, C2d, 0.7], [T('everyone') - 0.1, C2e, 0.7], [T('swore') - 0.1, C2f, 1.1]])(t);
  // Vik: sword raised → planted point-down beside the practice swords ("duel.") → smug → draws on "blow"
  const plant = sm(t, T('duel') - 0.45, T('duel') - 0.05);
  const draw = EASE.aos(ramp(t, T('blow') - 0.25, T('blow') + 0.15));
  const grip: P = draw > 0 ? lp([70, -250], [70, -330], draw) : lp([60, -360], [70, -250], plant);
  const ang = draw > 0 ? lerp(180, 40, draw) : lerp(0, 180, plant);
  const blade: Blade = {kind: 'katana', c: grip, a: ang};
  const vx = HX - 330 + 60 * sm(t, T('swore'), T('swore') + 0.8);
  const vMood = t > T('everyone') ? 'stop' : 'smile';
  const vPose: Pose = {
    ...person('samurai', t, frame, vMood, 0.7), eyes: 'half', lidL: 0.45, lidR: 0.4, mouth: draw > 0.2 ? 'grimace' : t > T('everyone') && t < T('swore') ? 'frown' : 'smirk', browL: {tilt: -12}, browR: {tilt: -4, lift: 0.2},
    ...(draw > 0 ? twoHand('vik', 0.7, blade) : {armR: {target: [grip[0], grip[1] - 0], hand: 'fist', pole: [0.3, 1]}, armL: plant > 0.5 ? {target: [-30, -250], hand: 'fist', pole: [-0.3, 1]} : {sh: 8, el: 30}}),
    legL: {hip: 0, knee: 0, foot: [-80, 0]}, legR: {hip: 0, knee: 0, foot: [90, 0]},
  };
  // Gus: down the plank (lift), then forward to the pot
  const pk = sm(t, T('stepped') - 0.1, T('ship') + 0.7);
  const [gpx, glift, gd0] = GUS_PLANK(pk);
  const fwd = sm(t, T('ship') + 0.7, T('shell') + 0.2);
  const ring = sm(t, T('swore') - 0.1, T('one', 0) + 0.2);
  const gx = lerp(gpx, HX + 200, fwd) - 120 * ring, gd = lerp(gd0, 300, fwd) - 200 * ring;
  const gPose: Pose = {...person('gus', t, frame, t > T('everyone') ? 'smile' : 'idle', -0.6), lift: glift, mouth: 'smirk', armL: {sh: 10, el: 14}, armR: {sh: 10, el: 18}, legL: {hip: 0, knee: 0, foot: [-26, 0]}, legR: {hip: 0, knee: 0, foot: [26, 0]}};
  const laugh = t > T('everyone') && t < T('swore') + 0.4;
  const tap = EASE.aos(ramp(t, T('pot') - 0.2, T('pot') + 0.05)) * (1 - sm(t, T('pot') + 0.3, T('pot') + 0.6));
  // the five: gathered near the pot, they spread into a ring on "swore"
  const crowd: {v: Look14; x: number; d: number; turn: number}[] = [
    {v: 'v1', x: HX - 500, d: 420, turn: 0.4}, {v: 'v2', x: HX - 90, d: 300, turn: 0.6}, {v: 'v3', x: HX - 215, d: 480, turn: 0.4}, {v: 'v4', x: HX + 340, d: 420, turn: -0.5}, {v: 'v5', x: HX + 40, d: 560, turn: 0.2},
  ];
  // the others gather when the laughing starts (they walk in from both sides; v2 is already at the pot)
  const gather = (i: number) => (i === 1 ? 0 : (i % 2 ? 1 : -1) * 1050 * (1 - sm(t, T('pot') - 0.1 + i * 0.05, T('everyone') + 0.05 + i * 0.04)));
  const ringed = crowd.map((c, i) => ({...c, x: c.x + gather(i) + (i % 2 ? 1 : -1) * 60 * ring, d: c.d + 80 * ring}));
  const v2 = ringed[1];
  const ladleTo: P = [gx - v2.x - 30, -150];
  return {
    world: 'village' as const, cam, ship: shipK, plank: plankK,
    body: (
      <>
        <Prop x={HX - 660} d={90} name="bokken"><PracticeSwords n={5} t={t} /></Prop>
        <Prop x={HX + 70} d={250} name="potfire"><PotOnFire14 t={t} /></Prop>
        {ringed.map((c, i) => (i === 1 ? null : <Cast key={c.v} look={c.v} x={c.x} d={c.d} pose={person(c.v, t, frame, laugh ? 'laugh' : 'idle', c.turn)} name={`h-${c.v}`} />))}
        <Cast look="v2" x={v2.x} d={v2.d} pose={{...person('v2', t, frame, laugh ? 'laugh' : 'smile', 0.6), armR: {target: lp([60, -250], ladleTo, tap), hand: 'fist', pole: [0.4, 1]}}} holdR={<g transform="rotate(90)"><Ladle /></g>} name="h-v2" />
        <Cast look="nik" x={HX + 440 + 900 * (1 - sm(t, T('pot'), T('everyone') + 0.2))} d={520} pose={person('nik', t, frame, laugh ? 'laugh' : 'idle', -0.5)} name="h-nik" />
        <Cast look="knight" x={gx} d={gd} pose={gPose} cloak helmet={false} name="gus2" />
        <Cast look="samurai" x={vx} d={40} pose={vPose} blade={blade} name="vik2" />
      </>
    ),
    fg: (
      <>
        {/* the bow's shadow falls over the whole frame (no box: it is a screen tint that rolls in from the ship's side) */}
        <defs><linearGradient id="shade14s" x1="1" y1="0" x2="0" y2="0.25"><stop offset={clamp01(1.5 * shipK - 0.5)} stopColor="#1E2244" stopOpacity={0.36} /><stop offset={clamp01(1.5 * shipK)} stopColor="#1E2244" stopOpacity={0} /></linearGradient></defs>
        {shipK > 0 ? <rect x={-80} y={-80} width={W + 160} height={H + 160} fill={shipK < 0.99 ? 'url(#shade14s)' : '#1E2244'} opacity={(shipK < 0.99 ? 1 : 0.36) * (1 - sm(t, T('gus') + 0.2, T('ship')))} /> : null}
        <SmokeWall c={1 - ramp(t, SC.s2, SC.s2 + 0.75)} t={t} />
      </>
    ),
  };
};
const PotOnFire14: React.FC<{t: number}> = ({t}) => (
  <g>
    {[-60, 0, 60].map((x) => <path key={x} d={ellipseD(x, -12, 26, 14)} fill="#8D8890" />)}
    <g transform="translate(0 -10)"><Flames t={t} s={0.8} /></g>
    <g transform="translate(0 -150) scale(0.95)"><CookPot /></g>
  </g>
);

// ====================================================================================================================
// SCENE 3: the duel (Sam14 S6a / S6b / S8, time-shifted). After "sat" the camera pushes into Gus's shell and a light
// appears in it — the hand-over to scene 4.
// ====================================================================================================================
const duel = (t: number, frame: number) => {
  const id = t < DUEL.b ? 'S6a' : t < DUEL.c ? 'S6b' : 'S8';
  const t0 = id === 'S6a' ? DUEL.a : id === 'S6b' ? DUEL.b : DUEL.c;
  const tt = t - t0;
  const sitAt = T('sat');
  const camFn = id === 'S8' ? (c: Cam3, x: number) => {
    // after the landing: push into Gus's shell (he sits at S8.sitX, chest ~ -150 world at d 40)
    const k = sm(x + t0, sitAt + 0.5, SC.s4 + 0.05);
    const tight = on(-25, -175, 40, 0.45, 9.5, 28, 150);
    return mixCam(c, tight, k);
  } : undefined;
  // the five villagers watch from the ring edge (far left); mouths O on "sat"
  const extra = id === 'S8' ? (
    <>
      {VILL.map((v, i) => <Cast key={v} look={v} x={-300 + i * 130} d={600 + (i % 2) * 60} pose={person(v, t, frame, t > sitAt + (SEED[v] % 3) * 2 * F ? 'gasp' : 'idle', 0.5)} name={`d-${v}`} shadow={false} />)}
      <Cast look="nik" x={-170} d={700} pose={person('nik', t, frame, t > sitAt ? 'gasp' : 'idle', 0.4)} name="d-nik" shadow={false} />
    </>
  ) : null;
  return {id, tt, camFn, extra};
};

// ====================================================================================================================
// SCENE 4 (fully animated): the glint is the lamp, reflected in Vik's polished sword guard. Pull back into his room at
// night. He lifts his armour to the lamp; light leaks through the gaps. The knife ticks down the plates and stops dead in
// a seam; he takes the pot from the brazier; the same knife glides off it, twice; he looks up slowly. Push into the flame.
// ====================================================================================================================
export const RM = {vik: {x: -150, d: 0}, lamp: {x: 90, d: 70}, flameY: -490, bench: {x: -40, d: -60, top: -232}, brazier: {x: -390}, rest: {x: 160, y: -382}, potAt: {x: 80}, rack: {x: 330, d: 90}};
// the laced lamellar cuirass Vik holds (origin = its centre, 170 x 200). leak: light through the seams; tilt deg
const ROWS = 5, AW = 170, AH = 200;
export const seamY = (i: number) => -AH / 2 + (i + 1) * (AH / ROWS); // seam i (0..3) below row i
const Lamellar: React.FC<{leak?: number; glint?: number}> = ({leak = 0, glint = 0}) => (
  <g>
    {leak > 0 ? (
      <g style={{mixBlendMode: 'screen'}} opacity={leak}>
        <defs><linearGradient id="leak14s"><stop offset="0" stopColor="#FFE9B0" stopOpacity={0.7} /><stop offset="1" stopColor="#FFD98A" stopOpacity={0} /></linearGradient></defs>
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <path d={`M ${-AW / 2 - 4} ${seamY(i) - 2} L ${AW / 2 + 4} ${seamY(i) - 2} L ${AW / 2 + 4} ${seamY(i) + 2} L ${-AW / 2 - 4} ${seamY(i) + 2} Z`} fill="#FFF1C0" />
            <path d={`M ${AW / 2 - 10} ${seamY(i)} L ${AW / 2 + 90} ${seamY(i) - 18} L ${AW / 2 + 90} ${seamY(i) + 18} Z`} fill="url(#leak14s)" />
          </g>
        ))}
      </g>
    ) : null}
    {Array.from({length: ROWS}).map((_, r) => {
      const y = -AH / 2 + r * (AH / ROWS) + 3, w = AW - (r === 0 ? 20 : 0);
      return (
        <g key={r}>
          <path d={rrectD(-w / 2, y, w, AH / ROWS - 6, 8)} fill={r % 2 ? '#A3322B' : '#B23A30'} />
          <path d={rrectD(-w / 2, y, w, 7, 4)} fill="#C9503F" opacity={0.8} />
          {Array.from({length: 7}).map((__, c) => <path key={c} d={`M ${-w / 2 + 12 + c * ((w - 24) / 6)} ${y + 6} l 0 ${AH / ROWS - 14}`} stroke="#3E5C9A" strokeWidth={4} strokeLinecap="round" />)}
        </g>
      );
    })}
    <path d={`M ${-AW / 2 + 14} ${-AH / 2 + 6} Q 0 ${-AH / 2 + 30} ${AW / 2 - 14} ${-AH / 2 + 6}`} stroke="#D9A441" strokeWidth={6} fill="none" />
    {glint > 0 ? <path d={`M ${-AW / 2 + 10} ${-AH / 2 + 10} l ${AW - 20} 0`} stroke="#FFF6D0" strokeWidth={4} opacity={glint} style={{mixBlendMode: 'screen'}} /> : null}
  </g>
);
const Bench: React.FC = () => (
  <g>
    <path d={rrectD(-380, -232, 760, 28, 6)} fill={WOOD.md} />
    <path d={rrectD(-380, -232, 760, 9, 4)} fill={WOOD.lt} opacity={0.7} />
    <path d={rrectD(-360, -204, 720, 204, 6)} fill={WOOD.dk} />
    {[-240, -80, 80, 240].map((x) => <path key={x} d={`M ${x} -200 L ${x} -6`} stroke="#4A2E1C" strokeWidth={6} opacity={0.7} />)}
  </g>
);
const Brazier: React.FC<{t: number; pot: boolean}> = ({t, pot}) => (
  <g>
    <path d="M -64 0 L -52 -46 L 52 -46 L 64 0 Z" fill={IRON.dk} />
    <path d={ellipseD(0, -46, 54, 9)} fill="#5A1E14" />
    <g transform="translate(0 -48)"><Flames t={t} s={0.42} /></g>
    {pot ? <g transform="translate(0 -122) scale(0.72)"><CookPot /></g> : null}
  </g>
);
const LampStand: React.FC<{t: number}> = ({t}) => (
  <g>
    <path d={rrectD(-8, -440, 16, 440, 4)} fill={WOOD.dk} />
    <path d={rrectD(-60, -450, 120, 14, 5)} fill={WOOD.md} />
    <path d={ellipseD(0, -2, 50, 9)} fill={WOOD.dk} />
    <g transform="translate(-60 -452) scale(1.05)"><OilLamp t={t} /></g>
  </g>
);
const SwordRack: React.FC<{glint: number}> = ({glint}) => (
  <g>
    <path d={rrectD(-10, -300, 20, 300, 4)} fill={WOOD.dk} />
    <path d={rrectD(-80, -300, 160, 16, 5)} fill={WOOD.md} />
    <g transform="translate(-150 -322) rotate(90)"><Katana /></g>
    {/* the polished guard (tsuba) catches the lamp */}
    <g transform="translate(-36 -322)">
      <path d={ellipseD(0, 0, 13, 22)} fill="#D9A441" />
      <path d={ellipseD(-3, -6, 5, 9)} fill="#FFF1C0" opacity={0.5 + 0.5 * glint} />
      {glint > 0 ? <g opacity={glint} style={{mixBlendMode: 'screen'}}><path d="M -3 -34 L 1 -10 L 22 -6 L 1 -2 L -3 22 L -7 -2 L -28 -6 L -7 -10 Z" fill="#FFF6D0" /></g> : null}
    </g>
  </g>
);
// scene-4 clock: s = t - SC.s4
export const S4 = (() => {
  const a = SC.s4;
  const w = (x: string, n = 0) => T(x, n) - a;
  return {
    reveal: 0.18, // pull back out of the guard
    lift0: w('held') - 0.12, lift1: w('lamp') + 0.05, // raise the armour to the lamp
    saw: w('saw') + 0.02, why: w('why'),
    tiltA: w('hundreds') - 0.1, lower0: w('tied') - 0.25, lower1: w('silk') + 0.2,
    knifeUp: w('silk') + 0.25, ticks: [w('seams') - 0.02, w('for'), w('blade', 1) + 0.02], stuck: w('catch') - 0.06,
    free: w('gus\'s') - 0.12, potGo: w('gus\'s') - 0.05, potUp: w('was', 1) + 0.0, potDown: w('one', 1) - 0.25,
    glide1: w('one', 1) - 0.04, glide2: w('smooth') + 0.04, look0: w('curve') + 0.05, look1: w('so') - 0.15,
    push: w('so') - 0.32,
  };
})();
const ARM_REST: P = [RM.rest.x, RM.rest.y];
// a hand swung round the shoulder: angle and radius interpolated, the short way round, no outward bulge (stays in reach)
const flatArc = (sh: P, A: P, B: P, k: number): P => {
  const a0 = Math.atan2(A[1] - sh[1], A[0] - sh[0]);
  let da = Math.atan2(B[1] - sh[1], B[0] - sh[0]) - a0;
  while (da > Math.PI) da -= 2 * Math.PI;
  while (da < -Math.PI) da += 2 * Math.PI;
  const r = lerp(Math.hypot(A[0] - sh[0], A[1] - sh[1]), Math.hypot(B[0] - sh[0], B[1] - sh[1]), k), an = a0 + da * k;
  return [sh[0] + Math.cos(an) * r, sh[1] + Math.sin(an) * r];
};
const scene4 = (t: number, frame: number) => {
  const s = t - SC.s4;
  // ---- camera: tight on the guard's glint → reveal (pull back) → medium on Vik and the lamp → closer on the armour →
  //      the bench close (the scene's one zoomed shot) → eases up with his look → push into the flame
  const glintC = on(RM.rack.x - 36, -330, RM.rack.d, 0.45, 7.5, 35, 300);
  const C4b = on(-30, 0, 0, FRAME.feet, 1.72, 35, 320);
  const C4c = on(30, -330, 0, 0.47, 2.2, 35, 320);
  const C4d = on(50, -320, -30, 0.5, 2.55, 35, 320);
  const C4e = on(30, -360, -30, 0.5, 2.45, 35, 320);
  const flameC = on(RM.lamp.x + 2, RM.flameY - 8, RM.lamp.d, 0.45, 8, 35, 320);
  let cam = path(glintC, [[S4.reveal, C4b, 0.95], [S4.tiltA - 0.1, C4c, 0.8], [S4.lower1 - 0.25, C4d, 0.6], [S4.look0 - 0.05, C4e, 0.6]])(s);
  cam = mixCam(cam, flameC, EASE.inOut(ramp(s, S4.push, S4.push + 0.36)));
  const close = s > S4.lower1 - 0.05 && s < S4.push;

  // ---- Vik's acting
  // the armour: held low → anticipation dip → lifted to the lamp (overshoot, settle) → small tilts → lowered to the bench
  const ax = track(s, [[0, 150], [S4.lift0, 146, 0.15], [S4.lift0 + 0.15, 162, 0.62], [S4.lower0, 160, 0.2], [S4.lower0 + 0.15, ARM_REST[0] - RM.vik.x, 0.45]]);
  const ay = track(s, [[0, -250], [S4.lift0, -236, 0.15], [S4.lift0 + 0.15, -438, 0.62], [S4.saw, -445, 0.2], [S4.why + 0.05, -439, 0.3], [S4.lower0, -415, 0.2], [S4.lower0 + 0.15, ARM_REST[1], 0.45]], EASE.aosSoft);
  const atilt = track(s, [[0, 0], [S4.tiltA, -7, 0.6], [S4.tiltA + 0.7, 6, 0.7], [S4.lower0, 0, 0.4]]);
  const onBench = s > S4.lower1;
  const leak = sm(s, S4.lift1 - 0.1, S4.lift1 + 0.6) * (1 - sm(s, S4.lower0, S4.lower0 + 0.4));
  // ---- the knife: lies on the bench → in his right hand → tick, tick, tick down the seams → stops dead → pulled free →
  //      to the pot's shoulder → glides off (twice). tip in world coords; the hand follows the handle.
  const tipRest: P = [RM.vik.x + 330, RM.bench.top - 4]; // lies within easy reach, in front of him
  const tipTop: P = [ARM_REST[0] - 30, ARM_REST[1] + seamY(0) - 30];
  const seamPt = (i: number): P => [ARM_REST[0] - 30 + 6 * i, ARM_REST[1] + seamY(i) + 1];
  const potC: P = [RM.potAt.x, RM.bench.top - 72];
  const potR = 78;
  const onPot = (deg: number, out = 0): P => [potC[0] + Math.sin(rad(deg)) * (potR + out), potC[1] - Math.cos(rad(deg)) * (potR * 0.95 + out)];
  const tk = S4.ticks;
  // ticks: the tip sits on a seam's lip, catches (a 2-frame snag), then drops to the next seam
  const tip = track2(s, [
    [0, tipRest], [S4.knifeUp, tipTop, 0.42, EASE.inOut],
    [tk[0] - 0.12, seamPt(0), 0.12, EASE.inOut], [tk[1] - 0.1, seamPt(1), 0.1, EASE.inOut], [tk[2] - 0.08, seamPt(2), 0.08, EASE.inOut],
    [S4.stuck - 0.08, seamPt(3), 0.08, EASE.inOut],
    [S4.free, [seamPt(3)[0] - 40, seamPt(3)[1] + 10], 0.14, EASE.out], [S4.free + 0.08, [RM.vik.x + 225, RM.bench.top - 110], 0.45, EASE.inOut], // drawn back toward him
    [S4.potDown + 0.05, onPot(-8, 2), 0.4, EASE.inOut],
    [S4.glide1 - 0.04, onPot(62, 6), 0.24, EASE.inOut], // keys strictly in time order (track2 stops at the first future key)
    [S4.glide1 + 0.2, onPot(-8, 2), 0.19, EASE.inOut],
    [S4.glide2, onPot(62, 6), 0.22, EASE.inOut], [S4.glide2 + 0.22, [potC[0] + potR + 10, potC[1] - 10], 0.2, EASE.inOut],
    [S4.look0 + 0.1, [potC[0] + potR - 50, potC[1] - 40], 0.5],
  ]);
  const stuck = s > S4.stuck && s < S4.free;
  // the stuck tug: the hand pulls, the tip doesn't; the knife pivots on the seam
  const tug = stuck ? Math.min(1, (s - S4.stuck) / 0.12) * (Math.floor((s - S4.stuck) * 15) % 2 ? 1 : 0.6) : 0;
  let kAng = track(s, [[0, 0], [S4.knifeUp, -48, 0.4], [S4.stuck, -42, 0.1], [S4.free, -52, 0.14], [S4.free + 0.08, -22, 0.45], [S4.potDown + 0.05, -70, 0.4], [S4.glide1 - 0.04, -70, 0.24], [S4.glide1 + 0.2, -70, 0.19], [S4.glide2, -72, 0.22], [S4.look0 + 0.1, -62, 0.5]]) + 10 * tug;
  let knifeOrigin: P = [tip[0] - Math.cos(rad(kAng)) * 100, tip[1] - Math.sin(rad(kAng)) * 100];
  let handW: P = [knifeOrigin[0] - Math.cos(rad(kAng)) * 18 - 12 * tug, knifeOrigin[1] - Math.sin(rad(kAng)) * 18 + 6 * tug];
  // the fist never drops through the bench top: keep it above and let the knife tilt to suit
  const handMax = RM.bench.top - 20;
  if (s > S4.knifeUp + 0.1 && handW[1] > handMax) {
    const dy = tip[1] - handMax, dx = Math.sqrt(Math.max(30 * 30, 118 * 118 - dy * dy)) * (Math.cos(rad(kAng)) >= 0 ? 1 : -1);
    kAng = Math.atan2(dy, dx) * 180 / Math.PI;
    knifeOrigin = [tip[0] - Math.cos(rad(kAng)) * 100, tip[1] - Math.sin(rad(kAng)) * 100];
    handW = [knifeOrigin[0] - Math.cos(rad(kAng)) * 18, knifeOrigin[1] - Math.sin(rad(kAng)) * 18];
  }
  const tickJolt = tk.reduce((a, x) => a + (s > x && s < x + 3 * F ? 1 : 0), 0) + (s > S4.stuck && s < S4.stuck + 3 * F ? 1 : 0);
  // ---- the pot: on the brazier → in his left hand → set down on the bench (dome up, the shell's outline)
  // the pot swings on an arc around his left shoulder (arm's length, under it), so the elbow never folds through
  const potA: P = [RM.brazier.x + 30, RM.bench.top - 160], potB: P = [potC[0] - 30, potC[1] - 80]; // the pot's near handle
  const shW: P = [RM.vik.x - 45, -380];
  const arcK = sm(s, S4.potGo + 0.1, S4.potDown + 0.16);
  const angA = Math.atan2(potA[1] - shW[1], potA[0] - shW[0]), angB0 = Math.atan2(potB[1] - shW[1], potB[0] - shW[0]);
  const angB = angB0 > angA ? angB0 - 2 * Math.PI : angB0; // the way round that passes under the shoulder
  const angP = angA + (angB - angA) * arcK;
  const rP = Math.max(170, lerp(Math.hypot(potA[0] - shW[0], potA[1] - shW[1]), Math.hypot(potB[0] - shW[0], potB[1] - shW[1]), arcK));
  const potHand: P = arcK <= 0 ? potA : arcK >= 1 ? potB : [shW[0] + Math.cos(angP) * rP, shW[1] + Math.sin(angP) * rP];
  const potCarried = s > S4.potGo + 0.28 && s < S4.potDown + 0.18;
  const potOnBench = s >= S4.potDown + 0.18;
  const potNow: P = potCarried ? [potHand[0] + 30, potHand[1] + 80] : potC;
  // body
  const turn = track(s, [[0, 0.55], [S4.lift0, 0.75, 0.6], [S4.lower0, 0.6, 0.5], [S4.potGo - 0.25, 0.2, 0.6], [S4.potUp, 0.55, 0.4]]);
  const lean = track(s, [[0, 2], [S4.lift0, -2, 0.6], [S4.saw, -5, 0.15], [S4.why, 3, 0.3], [S4.lower0, 20, 0.5], [S4.knifeUp, 9, 0.45], [S4.potGo - 0.1, 4, 0.3], [S4.potDown - 0.1, 15, 0.35], [S4.look0, 2, 0.9]]);
  const headNod = track(s, [[0, 8], [S4.lift0 + 0.2, -6, 0.5], [S4.saw, -10, 0.12], [S4.why, -4, 0.3], [S4.lower0, 10, 0.4], [S4.knifeUp, 14, 0.3], [S4.look0, -8, 0.95]], EASE.inOut) + 3 * tickJolt;
  const vikLocal = (p: P): P => [p[0] - RM.vik.x, p[1]];
  const base: Pose = {
    turn, lean, headNod, breathe: breath(s, 1), lid: blinkLid(frame, [SC.s4 + 0.5, SC.s4 + 2.6, SC.s4 + 5.9, SC.s4 + 8.8].map(fr)),
    eyes: s > S4.saw && s < S4.saw + 0.9 ? 'wide' : s > S4.look0 + 0.3 ? 'wide' : s > S4.stuck && s < S4.free + 0.3 ? 'squeeze' : 'open',
    mouth: s > S4.saw && s < S4.saw + 0.9 ? 'O' : s > S4.stuck && s < S4.free ? 'grimace' : s > S4.look0 + 0.35 ? 'O' : s > S4.saw ? 'frown' : 'rest',
    browL: s > S4.saw && s < S4.saw + 0.9 ? {lift: 0.35, tilt: 10} : s > S4.look0 + 0.2 ? {lift: 0.4, tilt: 12} : {lift: 0, tilt: -4}, browR: s > S4.saw && s < S4.saw + 0.9 ? {lift: 0.35, tilt: 10} : s > S4.look0 + 0.2 ? {lift: 0.4, tilt: 12} : {lift: 0, tilt: -4},
    look: s < S4.lower1 ? [0.6, -0.4] : s < S4.potGo ? [0.6, 0.5] : s < S4.potUp ? [-0.8, 0.3] : s < S4.look0 ? [0.3, 0.55] : [0.25, lerp(0.55, -0.5, sm(s, S4.look0, S4.look0 + 0.9))],
    legL: {hip: 0, knee: 0, foot: [-50, 0]}, legR: {hip: 0, knee: 0, foot: [55, 0]},
  };
  const armourSpine = toSpine('vik', base, [ax, ay]);
  const holding = !onBench;
  // every hand-off is blended (no target jumps): grip → let go → rest / reach for the knife → the pot
  const release = sm(s, S4.lower1 - 0.44, S4.knifeUp - 0.02); // let go of the armour → onto the knife handle as it lifts
  const potK = sm(s, S4.potGo - 0.3, S4.potGo + 0.22);
  // the reach back to the brazier swings round the shoulder (arcReach), never through it
  const lFree = flatArc([-45, -380], [ax - 56, ay + 12], [-85, -250], release); // lets go and swings down to his side
  const lHand = potK <= 0 ? lFree : potK >= 1 ? vikLocal(potHand) : flatArc([-45, -380], lFree, vikLocal(potHand), potK);
  const armL = {target: toSpine('vik', base, lHand), hand: (holding || potCarried ? 'fist' : 'open') as 'fist' | 'open', pole: [-0.5, 1] as P};
  const knifeHeld = s > S4.knifeUp - 0.05;
  const rTo = handW; // before the lift this is the handle where the knife lies on the bench
  const armR = {target: toSpine('vik', base, flatArc([40, -380], [ax + 56, ay + 12], vikLocal(rTo), release)), hand: (holding || knifeHeld ? 'fist' : 'open') as 'fist' | 'open', pole: [-0.6, 0.8] as P} // elbow down and back: never parallel to where the hand goes (lamp, bench, seams, pot);
  const vPose: Pose = plant({...base, armL, armR});
  const held = holding ? <g transform={`translate(${armourSpine[0]} ${armourSpine[1]}) rotate(${atilt})`}><Lamellar leak={leak} /></g> : undefined;
  const flick = 1 + 0.08 * Math.sin(t * 17) + 0.05 * Math.sin(t * 29); // lamp flicker (fire is "wind")
  const glint = 1 - sm(s, S4.reveal, S4.reveal + 0.8);
  return {
    world: 'room' as const, cam, close,
    body: (
      <>
        <Prop x={RM.rack.x} d={RM.rack.d} name="rack"><SwordRack glint={glint * flick} /></Prop>
        <Prop x={RM.lamp.x} d={RM.lamp.d} name="lamp"><LampStand t={t} /></Prop>
        <Plane d={RM.lamp.d - 2} name="lampglow"><defs><radialGradient id="lamp14s"><stop offset="0" stopColor="#FFE0A0" stopOpacity={0.75} /><stop offset="0.3" stopColor="#FFB24A" stopOpacity={0.34} /><stop offset="1" stopColor="#FF9A3A" stopOpacity={0} /></radialGradient></defs><circle cx={RM.lamp.x} cy={RM.flameY} r={330 * flick} fill="url(#lamp14s)" style={{mixBlendMode: 'screen'}} /></Plane>
        <Cast look="kimono" x={RM.vik.x} d={RM.vik.d} pose={vPose} mid={held} name="vik4" />
        {/* carried: drawn before the bench, so the bench hides its lower half */}
        {potCarried ? <Prop x={potNow[0]} d={RM.vik.d - 3} y={potNow[1]} name="pot4c"><g transform="scale(0.75)"><CookPot /></g></Prop> : null}
        {s > S4.push + 0.1 ? null : <>
        <Prop x={RM.bench.x} d={RM.bench.d} name="bench"><Bench /></Prop>
        <Prop x={RM.brazier.x} d={RM.bench.d - 4} y={RM.bench.top} name="brazier"><Brazier t={t} pot={!potCarried && !potOnBench} /></Prop>
        {/* a low wooden block on the bench: the armour sits on it, so every seam (and the knife hand) stays above the bench top */}
        <Prop x={ARM_REST[0]} d={RM.bench.d - 5} y={RM.bench.top} name="block"><path d={rrectD(-80, -50, 160, 50, 5)} fill={WOOD.md} /><path d={rrectD(-80, -50, 160, 9, 4)} fill={WOOD.lt} /></Prop>
        {onBench ? <Prop x={ARM_REST[0]} d={RM.bench.d - 6} y={ARM_REST[1]} name="armour-rest"><Lamellar glint={0.3} /></Prop> : null}
        {potOnBench ? <Prop x={potNow[0]} d={RM.bench.d - 8} y={potNow[1]} name="pot4"><g transform="scale(0.75)"><CookPot /></g></Prop> : null}
        <Prop x={knifeOrigin[0]} d={RM.bench.d - 10} y={knifeOrigin[1]} name="knife"><g transform={`rotate(${kAng})`}><Knife /></g></Prop>
        {/* the glide, readable muted: a bright streak along the pot's curve behind the tip, fading after each stroke */}
        {[[S4.glide1 - 0.04, 0.24], [S4.glide2, 0.22]].map(([g0, gd], i) => {
          const k = clamp01((s - g0) / gd), fade = 1 - clamp01((s - g0 - gd) / 0.3);
          if (s < g0 || fade <= 0) return null;
          const a1 = lerp(-8, 62, EASE.inOut(k)), pts = Array.from({length: 13}, (_, j) => onPot(lerp(-8, a1, j / 12), 5));
          return <Plane key={i} d={RM.bench.d - 9} name={`glide${i}`}><path d={'M ' + pts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' L ')} stroke="#FFF1C0" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.85 * fade} /></Plane>;
        })}
        {/* his forearm works IN FRONT of the bench, pot and armour: elbow to fist is drawn again on this plane (the upper arm stays behind his chest) */}
        {knifeHeld ? (() => {
          const g = armGeom2('vik', turn, 1, armR, 0), w = (q: P): P => { const z = fromSpine('vik', vPose, q); return [z[0] + RM.vik.x, z[1]]; };
          const S = SPEC.vik, J = w(g.el), C = handW, an = Math.atan2(C[1] - J[1], C[0] - J[0]) * 180 / Math.PI - 90;
          const Ck: P = [C[0] - (C[0] - J[0]) * 0.12, C[1] - (C[1] - J[1]) * 0.12];
          return (
            <Plane d={RM.bench.d - 11} name="fist"><Lit rimPx={2} core={8}><g>
              <g transform={`translate(${Ck[0]} ${Ck[1]}) rotate(${an})`}><Hand2Shape h="grip" r={17} c="#C3825A" mirror /></g>
              <path d={limb2D(J, [(J[0] + Ck[0]) / 2, (J[1] + Ck[1]) / 2], Ck, (S.armW0 + S.armW1) / 2 + 1, S.armW0 * 0.78, S.armW1 + 1)} fill="#1E5A5E" />
              <g transform={`translate(${Ck[0]} ${Ck[1]}) rotate(${an})`}><path d={rrectD(-11, -4, 22, 9, 4)} fill="#E9DFC8" /></g>
            </g></Lit></Plane>
          );
        })() : null}
        </>}
      </>
    ),
    fg: (
      <>
        <TickMarks s={s} cam={cam} pts={[...tk.map((x, i) => [x, seamPt(i)] as [number, P]), [S4.stuck, seamPt(3)]]} />
        <Bloom k={sm(s, S4.push + 0.12, S4.push + 0.36)} />
      </>
    ),
  };
};
// a tiny spark where the tip snags (screen space) — the "tick" you can see with the sound off
const TickMarks: React.FC<{s: number; cam: Cam3; pts: [number, P][]}> = ({s, cam, pts}) => (
  <g style={{mixBlendMode: 'screen'}}>
    {pts.map(([at, p], i) => {
      const k = (s - at) / 0.18;
      if (k < 0 || k > 1) return null;
      const q = project(cam, p[0], p[1], RM.bench.d - 6);
      return <g key={i} transform={`translate(${q.x} ${q.y}) scale(${(0.6 + 0.6 * k) * (q.s / 2.4)})`} opacity={1 - k}><path d="M 0 -26 L 5 -5 L 26 0 L 5 5 L 0 26 L -5 5 L -26 0 L -5 -5 Z" fill="#FFF6D0" /></g>;
    })}
  </g>
);

// ====================================================================================================================
// SCENE 5 (s5 – s6): the flame becomes the forge fire. Nik pumps the bellows; the smith hammers the shell. One travel
// left to right: the horse is led away, looking back; the smith drops the shell over Vik's head; he steps out proud.
// The same five laugh; the ladle taps his chest. Then the camera follows him toward the harbour (scene 6).
// ====================================================================================================================
const scene5 = (t: number, frame: number) => {
  const s = t - SC.s5;
  const fireC = on(FX - 150, -330, 120, 0.45, 3.4);
  const C5b = duo(FX - 640, FX + 200, {d: 40, maxH: 420});
  const C5c = duo(FX + 200, FX + 1240, {d: 60, maxH: 640});
  const C5d = duo(FX + 240, FX + 1260, {d: 120, maxH: 620});
  const C6a = duo(HX - 420, HX + 900, {d: 120, maxH: 640});
  const cam = path(fireC, [[0.12, C5b, 0.7], [T('horse') - SC.s5 - 0.1, C5c, 1.1], [T('now') - SC.s5 - 0.15, C5d, 0.6], [SC.s6 - SC.s5 + 0.25, C6a, 1.5]])(s);
  const hits = [0.34, 0.7];
  const GO = 0.92; // the smith takes the shell off the anvil, walks and climbs with it over his head: it is always in his hands
  const hk = hits.reduce((a, h) => Math.max(a, EASE.aos(ramp(s, h - 0.18, h)) * (1 - ramp(s, h, h + 0.2))), 0);
  const pump = (Math.floor(s * 3) % 2) ? sm((s * 3) % 1, 0, 1) : 1 - sm((s * 3) % 1, 0, 1);
  // the shell is LET GO and falls (gravity, no easing); it lands on the word, his knees give, he pops back up
  const FALL = 0.2, landT = T('shell', 1) + 0.03, relT = landT - FALL, sh5 = fall(t - relT, 300, {g: (2 * 300) / (FALL * FALL), bounce: 0});
  const drop = t < landT ? 0 : 1, dl = t - landT, sag = dl > 0 ? Math.exp(-7 * dl) * Math.cos(15 * dl) : 0;
  // the sale: the buyer throws a purse to Vik; Vik throws it up to the smith
  const buyT = T('horse') + 0.05, payT = relT - 0.62, FLY = 0.36;
  const out = sm(t, T('and', 4) - 0.1, T('and', 4) + 0.45);
  const vikIn = drop > 0.6;
  const vx0 = FX + 560, vstep = walk(t, SC.s6 - 0.1, vx0 + 90 * out, HX - 120, 6, 0.32, 40);
  const vx = t < SC.s6 - 0.1 ? vx0 + 90 * out : vstep.x;
  const laugh = t > T('now') && t < SC.s6 + 1.2;
  const tap = EASE.aos(ramp(t, T('him', 1) - 0.25, T('him', 1))) * (1 - sm(t, T('him', 1) + 0.2, T('him', 1) + 0.5));
  const vPose: Pose = {
    ...person('vik', t, frame, 'smile', 0.5), eyes: t > relT + 0.06 && dl < 0.35 ? 'squeeze' : 'half', lidL: 0.45, lidR: 0.35, mouth: t > relT + 0.06 && dl < 0.35 ? 'grimace' : 'smirk',
    lean: -4 * out + 3 * sag, headNod: -6 * out + 16 * sag, shrug: -4 * out, hairSway: -22 * sag, armL: {sh: 14 + 26 * Math.max(0, sag), el: 20 + 40 * out, hand: 'fist'},
    armR: t > buyT && t < relT + 0.02 ? {target: lp(lp(lp([72, -212], [108, -318], sm(t, buyT, buyT + 0.3)), [120, -430], sm(t, payT - 0.2, payT + 0.02)), [72, -212], sm(t, payT + 0.14, relT)), hand: 'fist', pole: [0.4, 1]} : {sh: 14 + 26 * Math.max(0, sag), el: 20 + 40 * out, hand: 'fist'},
    ...(t > SC.s6 - 0.1 ? {...vstep.legs, pelvis: [0, vstep.dip]} : {pelvis: [0, 46 * sag + 6], legL: {hip: 0, knee: 0, foot: [-60, 0]}, legR: {hip: 0, knee: 0, foot: [70, 0]}}),
  };
  const smithK = sm(s, GO, GO + 0.75), smithUp = 244 * sm(s, GO + 0.3, GO + 0.66);
  const smithX = FX + 60 + 380 * smithK;
  const smithPose: Pose = {
    ...person('v5', t, frame, laugh ? 'laugh' : 'idle', lerp(-0.3, 0.6, sm(s, GO - 0.05, GO + 0.25))), lift: smithUp + 16 * Math.abs(Math.sin(smithK * Math.PI * 3)) * (1 - ramp(s, GO + 0.3, GO + 0.5)),
    armR: s < GO ? {target: [lerp(56, 112, hk) + 18 * Math.sin(Math.PI * hk), lerp(-246, -128, hk)], hand: 'fist', pole: [0.5, 1]} : {target: [lerp(lerp(56, 86, sm(s, GO, GO + 0.25)), 80, clamp01(dl / 0.2)), lerp(lerp(-246, -250, sm(s, GO, GO + 0.25)), -226, clamp01((t - relT) / 0.15))], hand: 'open', pole: [0.5, 1]},
    armL: s < GO ? {target: [-10, -140], hand: 'fist', pole: [-0.4, 1]} : {target: [lerp(-10, 40, sm(s, GO, GO + 0.3)), lerp(lerp(-140, -246, sm(s, GO, GO + 0.3)), -222, clamp01((t - relT) / 0.15))], hand: 'open', pole: [-0.4, 1]},
  };
  const shellY = -300 - sh5.y;
  const horseX = lerp(FX + 760, FX + 860, sm(t, T('horse') - 0.3, T('shell', 1))); // led away, in frame (C5c), looking back
  const crowdX = [FX + 930, FX + 1050, FX + 1170, FX + 805, FX + 1290];
  return {
    world: 'village' as const, cam, ship: 1, kick: impact(s, [...hits.map((h) => ({at: h, amp: 5})), {at: landT - SC.s5, amp: 12}]),
    body: (
      <>
        <Prop x={FX - 150} d={120} name="forge"><Forge t={t} pump={pump} /></Prop>
        <Cast look="nik" x={FX - 600} d={60} pose={nikPose(t, frame, 'pump', pump)} name="nik5" />
        <Prop x={FX - 40} d={40} name="anvil"><Anvil />{s < GO ? <g transform="translate(0 -200) scale(0.7)"><RoundShell /></g> : null}</Prop>
        <Prop x={FX + 440} d={40} name="crate">{[[-86, -124, 172], [-70, -244, 140]].map(([x, y, w]) => <g key={y}><path d={rrectD(x, y, w, 122, 6)} fill={WOOD.md} /><path d={rrectD(x, y, w, 14, 5)} fill={WOOD.lt} /><path d={`M ${x + 10} ${y + 112} L ${x + w - 10} ${y + 24}`} stroke={WOOD.dk} strokeWidth={8} opacity={0.6} /></g>)}</Prop>
        <Cast look="v1" x={horseX + 330} d={380} pose={{...person('v1', t, frame, 'idle', 0.6), armL: {target: [-60, -260], hand: 'fist', pole: [-0.4, 1]}}} name="v1-5" />
        <Prop x={horseX} d={400} name="horse"><g transform="scale(-1 1) scale(0.95)"><Horse t={t} look={0} blink={blinkLid(frame, [fr(T('that', 1) + 0.1)])} walk={t} /></g></Prop>
        {VILL.slice(0, 4).map((v, i) => <Cast key={v} look={v} x={crowdX[i] + 700 * (1 - sm(t, T('shell', 1) - 0.1 + i * 0.08, T('now') - 0.05 + i * 0.06))} d={260 + (i % 2) * 70} pose={v === 'v2' ? {...person(v, t, frame, laugh ? 'laugh' : 'idle', -0.5), armR: {target: lp([60, -250], [-160, -330], tap), hand: 'fist', pole: [0.4, 1]}} : person(v, t, frame, laugh ? 'laugh' : 'idle', -0.5)} holdR={v === 'v2' ? <g transform="rotate(90)"><Ladle /></g> : undefined} name={`c5-${v}`} />)}
        <Cast look={vikIn ? 'vik-shell' : 'kimono'} x={vx} d={0} pose={vPose} name="vik5" />
        <Cast look="v5" x={smithX} d={30} pose={smithPose} holdR={s < GO ? <Hammer /> : undefined} name="smith5" />
        {!vikIn && s >= GO ? <Prop x={t < relT ? lerp(FX - 40, smithX + 120, sm(s, GO, GO + 0.25)) : vx} d={-4} y={t < relT ? lerp(-160, -356 - smithUp, sm(s, GO, GO + 0.25)) : shellY} name="shell-drop"><g transform={`rotate(${t < relT ? 3.5 * Math.sin(t * 7) : 0})`}><RoundShell /></g></Prop> : null}
        {[[buyT, horseX + 260, -300, vx + 118, -326], [payT, vx + 128, -444, FX + 470, -262]].map(([t0, x0, y0, x1, y1], i) => {
          const k = (t - t0) / FLY, held = i === 0 && k >= 1 && t < payT, lies = i === 1 && k >= 1; // it lands on the crate and stays there
          if (k < 0 || (k > 1 && !held && !lies)) return null;
          const u = Math.min(1, k);
          return <Prop key={i} x={held ? vx + lerp(118, 128, sm(t, payT - 0.2, payT + 0.02)) : lerp(x0, x1, u)} y={held ? lerp(-326, -444, sm(t, payT - 0.2, payT + 0.02)) : lerp(y0, y1, u) - 4 * 95 * u * (1 - u)} d={-8} name={`purse${i}`}><g transform={`translate(0 20) rotate(${held ? 0 : -200 * (1 - u)})`}><Purse /></g></Prop>;
        })}
      </>
    ),
    fg: <Bloom k={1 - sm(s, 0, 0.3)} />,
  };
};

// ====================================================================================================================
// SCENES 6 + 7 (one take, s6 – store): the harbour: a crate of matchlocks; the trader shoots a clay jar; the laughing
// stops. The horse in a far field. "hung it on a post": exactly scene 1's set and framing; Nik covers his ears; the cord
// glows; "fired": the frame-0 flash, then smoke and the creak (hold). "No hole": the smoke clears; push in until the dent
// is 25 % of the frame; his finger, his grin in the steel; Nik's big hammer, caught; he polishes round the dent.
// ====================================================================================================================
const scene67 = (t: number, frame: number) => {
  const C6a = duo(HX - 380, HX + 560, {d: 120, maxH: 620});
  const C6b = duo(HX + 10, HX + 1050, {d: 60, maxH: 520});
  const horseC = on(PX + 640, -230, 1100, 0.55, 0.95, 50, 360);
  const fired = T('fired');
  const shellY = -470 + 30 + 140;
  const dentW: P = [POST.x - 40, shellY - 18];
  const dentC = on(dentW[0], dentW[1], -2, 0.45, 9);
  const C7b = duo(POST.x - 600, POST.x + 200, {maxH: 600});
  const cam = path(C6a, [
    [T('if') - 0.2, C6b, 0.6], [T('he\'d', 2) - 0.2, horseC, 1.0], [T('so', 1) - 0.15, FR1, 1.0],
    [T('no') + 0.1, dentC, 1.5], [T('little', 1) - 0.35, C7b, 0.8],
  ])(t);
  // the trader + the jar
  const jarK = t - T('bullet') - 0.03;
  const trAim = sm(t, T('if') - 0.4, T('if'));
  const trPose: Pose = {...person('tr', t, frame, 'idle', 0.9), mouth: 'smirk'};
  const trS = shooter('gus', t, t - T('bullet'), {down: 1 - trAim, cord: 0.6});
  const laugh = t < T('if') + 0.1;
  const stopped = t > T('bullet') + 0.1;
  // Vik: walks in (from scene 5) → hangs the shell on the post → steps back → aims → fires
  const hang = sm(t, T('hung', 1) - 0.1, T('post', 1) + 0.15);
  const back = walk(t, T('stepped', 1) - 0.1, POST.x - 170, VIK_SHOOT.x, 4, Math.min(0.24, (T('back') + 0.25 - T('stepped', 1)) / 4), 76);
  const vxHang = POST.x - 170;
  const atPost = t < T('stepped', 1) - 0.1;
  const shot = t >= fired;
  const kS = t - fired + 0.05;
  const settled = T('back') + 0.32; // his feet stop, then the gun comes up
  const v = vikGun(t, frame, shot ? kS : -1, {down: shot ? sm(t, fired + 0.8, fired + 1.3) : 1 - sm(t, settled - 0.2, settled + 0.15), cord: sm(t, T('back') + 0.1, fired)});
  // scene 7: Vik back at the post (out of frame during the push), finger to the dent, then the hammer catch + polish
  const s7 = t > T('no');
  const vx7 = POST.x - 246;
  const catchK = sm(t, T('but', 2) - 0.05, T('but', 2) + 0.2);
  const polish = t > T('that', 2);
  const pol = polish ? (Math.floor((t - T('that', 2)) * 4) % 4) : 0;
  const polishP: P[] = [[-14, -8], [10, -14], [16, 8], [-8, 14]];
  const fingerTo: P = [dentW[0] - vx7, dentW[1]];
  const vik7: Pose = {
    ...person('vik', t, frame, 'smile', 0.85), eyes: 'half', lidL: 0.4, lidR: 0.3, mouth: 'smirk', browL: {tilt: -12}, browR: {tilt: -2, lift: 0.2},
    armR: polish ? {target: [fingerTo[0] + polishP[pol][0] - 30, fingerTo[1] + polishP[pol][1]], hand: 'open', pole: [0.3, 1]} : {target: lp([60, -250], [fingerTo[0] - 75, fingerTo[1] + 6], sm(t, T('just') - 0.1, T('one', 2))), hand: 'point', pole: [0.3, 1]},
    armL: catchK > 0 ? {target: lp([-30, -260], [-120, -470], catchK), hand: 'fist', pole: [-0.5, 1]} : {sh: 8, el: 16},
    legL: {hip: 0, knee: 0, foot: [-60, 0]}, legR: {hip: 0, knee: 0, foot: [60, 0]},
  };
  const nikWind = sm(t, T('offered') - 0.2, T('flat') - 0.1);
  const nikX = POST.x - 610 + 170 * sm(t, T('little', 1) - 0.2, T('boy') + 0.2);
  const nik7: Pose = {...person('nik', t, frame, catchK > 0.5 ? 'gasp' : 'idle', 0.6), mouth: catchK > 0.5 ? 'O' : 'grimace', eyes: catchK > 0.5 ? 'wide' : 'open', lean: -10 * nikWind, armR: {target: lp([40, -150], [40, -330], nikWind), hand: 'fist', pole: [0.3, 1]}, armL: {target: lp([-20, -150], [20, -320], nikWind), hand: 'fist', pole: [-0.3, 1]}};
  const reflect = s7 ? <g transform="translate(24 -40) scale(0.3 0.42)" opacity={0.8}><circle r={60} fill="#C3825A" /><path d={ellipseD(-22, -6, 11, 12)} fill="#FFFFFF" /><path d={ellipseD(20, -6, 11, 12)} fill="#FFFFFF" /><path d={ellipseD(-24, -5, 6, 8)} fill="#2B2244" /><path d={ellipseD(18, -5, 6, 8)} fill="#2B2244" /><path d="M -60 -20 Q -40 -80 0 -76 Q 50 -80 62 -30 Q 20 -60 -60 -20 Z" fill="#2B2244" /><path d="M -26 18 Q 0 38 28 16" stroke="#5E1F31" strokeWidth={8} fill="none" strokeLinecap="round" /></g> : undefined;
  return {
    world: 'village' as const, cam, ship: 1, kick: impact(t, [{at: fired, amp: 18}, {at: T('bullet') + 0.02, amp: 8}]), close: t > T('no') + 0.4 && t < T('little', 1) - 0.2,
    body: (
      <>
        {/* harbour */}
        <Prop x={HX + 250} d={80} name="crate6"><GunCrate open={sm(t, T('ship', 1), T('guns') + 0.2)} /></Prop>
        <Prop x={HX + 820} d={0} name="jar"><ClayJar k={jarK} /></Prop>
        <Cast look="tr" x={HX + 360} d={40} pose={{...trPose, ...trS.pose, eyes: jarK > -0.03 && jarK < 0.2 ? 'squeeze' : 'open'}} mid={trS.mid} name="trader" />
        <ShotFx k={t - T('bullet') + 0.02} x={HX + 360} muzzle={shooter('gus', 0, 0.05).muzzle} heel={-34} seed={2} size={0.72} reach={300} d={34} life={1.7} />
        {VILL.map((vv, i) => <Cast key={vv} look={vv} x={HX - 370 + i * 115 + (i > 2 ? 110 : 0)} d={220 + (i % 2) * 80} pose={person(vv, t, frame, laugh ? 'laugh' : stopped ? 'stop' : 'idle', 0.5)} name={`c6-${vv}`} />)}
        {/* the far field */}
        <Prop x={PX + 640} d={1100} name="horse6"><g transform="scale(0.9)"><HayPile /><g transform="translate(60 0)"><Horse t={t} hay blink={blinkLid(frame, [fr(T('nothing') - 0.3)])} /></g></g></Prop>
        {/* the post field: the same set and framing as scene 1 */}
        {postField(t, frame, {mood: shot ? 'gasp' : 'idle', nik: s7 ? 'idle' : 'ears', hang: s7 ? {swing: hangFx(kS).swing * (1 - sm(t, T('no'), T('no') + 0.7)), lag: 0, shudder: 0, twist: 0} : hangFx(shot ? kS : -1), dent: shot ? 1 : 0, shell: hang > 0.9 || t > T('post', 1), reflect: t > T('one', 2) ? reflect : undefined})}
        {s7 ? (
          <>
            <Cast look="kimono" x={vx7} d={-10} pose={vik7} name="vik7" holdL={catchK > 0.6 ? <g transform="rotate(-20)"><Hammer s={2.2} /></g> : undefined} />
            {catchK < 0.6 ? <Cast look="nik" x={nikX} d={-20} pose={nik7} holdR={<Hammer s={2.2} />} name="nik7" /> : <Cast look="nik" x={nikX} d={-20} pose={{...nik7, armR: {sh: 10, el: 10}, armL: {sh: 8, el: 10}}} name="nik7" />}
          </>
        ) : atPost ? (
          <Cast look="kimono" x={vxHang} d={-10} pose={{...person('vik', t, frame, 'smile', 0.8), armR: {target: lp([50, -260], [140, -500], hang), hand: 'fist', pole: [0.3, 1]}, armL: {target: lp([-20, -260], [100, -500], hang), hand: 'fist', pole: [-0.3, 1]}}} mid={hang < 0.9 && t > T('hung', 1) - 0.4 ? <g transform={`translate(${lerp(70, 160, hang)} ${lerp(-260, -430, hang)}) scale(0.9)`}><RoundShell /></g> : undefined} name="vik6" />
        ) : (
          <Cast look="kimono" x={t < settled ? back.x : VIK_SHOOT.x} d={0} pose={t < settled ? {...v.pose, legL: back.legs.legR, legR: back.legs.legL, pelvis: [0, 14 + 22 * (1 - sm(t, settled - 0.25, settled)) + back.dip]} /* he backs away: the trailing foot is his near one, so it is already in the shooting stance */ : v.pose} mid={v.mid} name="vik6s" />
        )}
        {shot ? <ShotFx k={kS + 0.03} x={VIK_SHOOT.x} muzzle={vikGun(fired, 0, 0.05).muzzle} heel={-74} seed={1} life={1.9} /> : null}
        {shot ? <Chips k={kS - 0.02} at={[POST.x - 60, dentW[1]]} /> : null}
        {shot ? <Plane d={-5} name="bank6"><g transform={`translate(${POST.x - 38} -296)`}><Puffs p={bank(kS - 0.06, {off: 0.1, w: 120, h: 165, n: 46, size: 1.02, wind: 16})} /></g></Plane> : null}
      </>
    ),
  };
};

// ====================================================================================================================
// STOREHOUSE (hard cut in, hard cut out): armours on stands, each with one dent; card TAMESHI: BULLET-TESTED ARMOUR;
// on "worth more" a merchant puts coins in front of the dented one.
// ====================================================================================================================
const store = (t: number, frame: number) => {
  const s = t - SC.store;
  const xs = [-1080, -720, -360, 0, 360];
  const A = duo(-1260, -560, {d: 150, maxH: 470});
  const B = duo(-360, 440, {d: 150, maxH: 470});
  const cam = path(A, [[0.3, B, 2.2]])(s);
  const coin = sm(t, T('worth') - 0.25, T('worth') + 0.1);
  const mx = 60;
  const mw = walk(t, SC.store + 1.6, 900, 60, 7, 0.28, 22);
  return {
    world: 'store' as const, cam, card: s > 0.35,
    body: (
      <>
        <Plane d={480} name="lanterns">{[-900, -200, 500].map((x, i) => <g key={i} transform={`translate(${x} -900) rotate(${4 * Math.sin(t * 1.3 + i)})`}><Lantern t={t} /></g>)}</Plane>
        {xs.map((x, i) => <Prop key={i} x={x} d={150} name={`stand${i}`}><ArmourOnStand dent={i !== 4} hue={i} /></Prop>)}
        <Cast look="tr" x={s < 3.6 ? mw.x : mx} d={60} pose={{...person('tr', t, frame, 'smile', -0.6), ...mw.legs, armR: {target: lp([30, -100], [-70, -40], coin), hand: 'open', pole: [0.3, 1]}}} holdR={coin < 0.9 ? <Coins n={6} /> : undefined} name="merchant" />
        {coin > 0.9 ? <Prop x={-10} d={110} name="coins"><Coins n={9} /></Prop> : null}
      </>
    ),
  };
};

// ====================================================================================================================
// SCENE 8 (hard cut, "By spring"): the queue at the smith's door, the same five holding purses; Gus sits on a pot with
// tea. "And one by one": a row of posts, the villagers fire left to right; the last one is Vik, in scene 1's spot and
// framing — the next frame is frame 0.
// ====================================================================================================================
const POSTS8 = [PX - 3700, PX - 2600, PX - 1500];
const scene8 = (t: number, frame: number) => {
  const C8a = duo(FX - 300, FX + 720, {d: 140, maxH: 600});
  const shots = [T('one', 4), T('hung', 2), T('armour', 3)];
  const pair = (i: number) => duo(POSTS8[i] - 250, POSTS8[i] + 500, {d: 150, maxH: 600});
  const shot8 = POSTS8.map((_, i) => shooter('vik', t, t - shots[i] + 0.03, {cord: 0.6}));
  const mz8 = shooter('vik', 0, 0.05);
  const cam = path(C8a, [[T('and', 7) - 0.4, pair(0), 0.7], [shots[0] + 0.22, pair(1), 0.5], [shots[1] + 0.22, pair(2), 0.5], [shots[2] + 0.28, FR1, 0.7]])(t);
  const vStep = walk(t, T('armour', 3) + 0.6, VIK_SHOOT.x - 200, VIK_SHOOT.x, 2, 0.28, 40);
  const aimK = sm(t, T('and', 8) - 0.1, T('shot', 1));
  const v = vikGun(t, frame, -1, {down: 1 - aimK, cord: sm(t, T('and', 8), T('it', 6) + 0.1)});
  return {
    world: 'village' as const, cam, ship: 0,
    body: (
      <>
        {/* the smith's door and the queue */}
        <Cast look="v5" x={FX - 160} d={140} pose={person('v5', t, frame, 'smile', 0.6)} name="smith8" />
        {VILL.slice(0, 4).map((vv, i) => <Cast key={vv} look={vv} x={FX + 60 + i * 110} d={160} pose={{...person(vv, t, frame, 'smile', -0.6), armR: {sh: 30, el: 60, hand: 'fist'}}} holdR={<Purse />} name={`q-${vv}`} />)}
        <Prop x={FX + 580} d={220} name="seatpot"><g transform="translate(0 -70) scale(0.55)"><CookPot /></g></Prop>
        <Cast look="gus" x={FX + 580} d={210} pose={{...person('gus', t, frame, 'smile', -0.4), lift: 130, legL: {hip: 70, knee: 70}, legR: {hip: -70, knee: -70}, armR: {target: [20, -150 + 20 * sm(t % 3, 1.2, 1.6)], hand: 'fist', pole: [0.3, 1]}}} holdR={<TeaCup />} name="gus8" />
        {/* the row of posts: the villagers fire left to right (each points only at its post) */}
        {POSTS8.map((px, i) => (
          <React.Fragment key={i}>
            <Prop x={px + 390} d={150} name={`p8-${i}`}><TestPost dent={t > shots[i] ? 1 : 0} {...hangFx(t - shots[i])} s={0.95} /></Prop>
            <Cast look={VILL[[0, 1, 3][i]]} x={px - 130} d={150} pose={{...person(VILL[[0, 1, 3][i]], t, frame, 'idle', 0.9), ...shot8[i].pose, eyes: t > shots[i] && t < shots[i] + 0.25 ? 'squeeze' : 'open', mouth: t > shots[i] ? 'grimace' : 'rest'}} mid={shot8[i].mid} name={`s8-${i}`} />
            <ShotFx k={t - shots[i]} x={px - 130} muzzle={mz8.muzzle} heel={-74} seed={11 + i} reach={300} d={146} life={2} />
            <Chips k={t - shots[i] - 0.03} at={[px + 320, -300]} d={147} />
          </React.Fragment>
        ))}
        {postField(t, frame, {mood: 'idle', nik: 'ears', dent: 0, crowd: false})}
        <Cast look="kimono" x={t < T('armour', 3) + 1.2 ? vStep.x : VIK_SHOOT.x} d={0} pose={{...v.pose, ...(t < T('armour', 3) + 1.2 ? vStep.legs : {})}} mid={v.mid} name="vik8" />
      </>
    ),
  };
};

// ---------- cards ----------
const Card: React.FC<{show: boolean; k: number; label?: string; word: string; size?: number}> = ({show, k, label, word, size = 64}) => {
  if (!show) return null;
  const p = 1 - Math.pow(1 - clamp01(k), 3) + Math.sin(clamp01(k) * Math.PI) * 0.12;
  return (
    <div style={{position: 'absolute', left: 0, width: '100%', top: `${FRAME.cardY * 100}%`, display: 'flex', justifyContent: 'center', fontFamily: FONT}}>
      <div style={{transform: `translateY(-50%) scale(${p}) rotate(-1.5deg)`, background: `linear-gradient(170deg, ${TC.indigo} 0%, ${TC.indigoDeep} 100%)`, border: `8px solid ${TC.accent}`, borderRadius: 26, padding: '12px 34px 6px', textAlign: 'center', boxShadow: `0 9px 0 ${TC.ink}, 0 18px 40px rgba(20,16,60,0.45)`}}>
        {label ? <div style={{color: TC.accent, fontWeight: 800, fontSize: 34, letterSpacing: 5, textTransform: 'uppercase', lineHeight: 1}}>{label}</div> : null}
        <div style={{color: TC.white, fontWeight: 800, fontSize: size, lineHeight: 1.05, whiteSpace: 'pre'}}>{word}</div>
      </div>
    </div>
  );
};

// ---------- which scene is on screen (and the hand-over overlaps) ----------
export const sceneAt = (t: number) => (t < SC.s2 ? 's1' : t < SC.duel ? 's2' : t < SC.s4 ? 'duel' : t < SC.s5 ? 's4' : t < SC.s6 ? 's5' : t < SC.store ? 's6' : t < SC.s8 ? 'store' : 's8');
export const StoryFrame: React.FC<{t: number; frame: number}> = (p) => <GusSideCtx.Provider value><StoryFrameIn {...p} /></GusSideCtx.Provider>;
const StoryFrameIn: React.FC<{t: number; frame: number}> = ({t, frame}) => {
  const id = sceneAt(t);
  if (REC14S.on) { REC14S.scene = id; REC14S.close = false; REC14S.card = false; }
  if (id === 'duel') {
    const d = duel(t, frame);
    // the shell's glint grows into the lamp light; scene 4's picture comes up under it
    const k = sm(t, SC.s4 - 0.32, SC.s4);
    return (
      <>
        <DuelScene id={d.id as never} t={t} tt={d.tt} frame={frame} camFn={d.camFn} extra={d.extra} noNik />
        {d.id === 'S8' ? <GlintOverlay k={sm(t, T('sat') + 0.55, SC.s4)} /> : null}
        {k > 0 ? <div style={{position: 'absolute', inset: 0, opacity: k}}><StoryFrameScene id="s4" t={t} frame={frame} /></div> : null}
      </>
    );
  }
  return <StoryFrameScene id={id} t={t} frame={frame} />;
};
const GlintOverlay: React.FC<{k: number}> = ({k}) => (k <= 0 ? null : (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}}>
    <g transform={`translate(${W * 0.47} ${H * 0.43}) scale(${0.4 + 2.2 * k})`} opacity={Math.min(1, k * 1.6)}>
      <circle r={120} fill="#FFD98A" opacity={0.45} />
      <path d="M 0 -120 L 14 -14 L 120 0 L 14 14 L 0 120 L -14 14 L -120 0 L -14 -14 Z" fill="#FFF6D0" />
    </g>
  </svg>
));
const StoryFrameScene: React.FC<{id: string; t: number; frame: number}> = ({id, t, frame}) => {
  const r = id === 's1' ? scene1(t, frame) : id === 's2' ? scene2(t, frame) : id === 's4' ? scene4(t, frame) : id === 's5' ? scene5(t, frame) : id === 's6' ? scene67(t, frame) : id === 'store' ? store(t, frame) : scene8(t, frame);
  const rr = r as {world: 'village' | 'room' | 'store'; cam: Cam3; kick?: string; body: React.ReactNode; fg?: React.ReactNode; ship?: number; plank?: number; close?: boolean; card?: boolean};
  if (REC14S.on) { REC14S.close = Boolean(rr.close); REC14S.card = Boolean(rr.card); }
  // scene 1's smoke wall (the hand-over to the sea mist)
  const wall = id === 's1' ? <SmokeWall c={ramp(t, SC.s2 - 0.7, SC.s2 - 0.03)} t={t} /> : null;
  return (
    <>
      <Layers world={rr.world} t={t} cam={rr.cam} id={`${id}y`} kick={rr.kick} fg={rr.fg} ship={rr.ship ?? 0} plank={rr.plank ?? 1}>{rr.body}</Layers>
      {wall}
    </>
  );
};

export const Story14: React.FC = () => {
  useFontsReady();
  const f = useCurrentFrame();
  const t = f / FPS;
  const silent = Boolean((getInputProps() as {silent?: boolean}).silent);
  const id = sceneAt(t);
  const night = id === 's4' || id === 'store';
  return (
    <AbsoluteFill style={{background: '#3A4F7A'}}>
      <StoryFrame t={t} frame={f} />
      <Grade script={night ? {warm: 'rgba(255,170,90,0.10)', cool: 'rgba(30,34,96,0.38)', angle: 135, vignette: 0.6} : {...SCRIPT_GOLDEN, warm: 'rgba(255,186,98,0.07)'}} frame={f} grain={0.022} edge={0.8} />
      <Card show={t < T('it') + 0.25} k={t / 0.2 + 1} word={'HE SHOT HIS\nOWN ARMOUR'} size={70} />
      <Card show={t > SC.store + 0.35 && t < SC.s8} k={(t - SC.store - 0.35) / 0.25} label="Tameshi" word={'BULLET-TESTED\nARMOUR'} size={60} />
      <Captions words={WORDS} size={68} placeAt={() => FRAME.caption} />
      {silent ? null : <Audio src={staticFile('vo/14-samurai-armour.mp3')} />}
    </AbsoluteFill>
  );
};
export const _unused14s = {SMOKE, _p: null as Puff | null, scaleAt, punch, Petals: null, REC14, END, Ground, Lit, Tufts};
