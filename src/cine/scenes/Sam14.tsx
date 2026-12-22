// Short #14 — Samurai vs Knight (GATE build: guide timing, silent). Flat geo v3, GeoTiltyard set, rig v2 on everyone.
// Acting: Key[] + channel() key poses (anticipation / action / overshoot / settle, eyes → head → body → hands),
// sword grips travel on arcs around the shoulder (arcReach) with wrist drag, feet planted with `foot` targets,
// springs (lag) only for secondaries (quiff, tie, beard, flag cloth). Sine is used only for breathing and wind.
// Camera: src/cine/moves.ts. Steel only touches steel.
import React from 'react';
import {AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from '../../overlays/Captions';
import {useFontsReady} from '../../overlays/fonts';
import {lipSync} from '../../flatgeo/lipsync';
import {FONT, C as TC} from '../../theme';
import {Arm, Mouth, Pose, Puppet, SPEC, headCenter} from '../../flatgeo/Rig';
import {arcReach, wristDrag} from '../../flatgeo/arm2';
import {FlatDefs, P, ShapeRimCtx, Who, circleD, ellipseD} from '../../flatgeo/style';
import {Cam3, H, W, project, scaleAt} from '../camera';
import {Grade, SCRIPT_GOLDEN} from '../grade';
import {GroundLookCtx} from '../ground';
import {CastShadow, LightDefs, Lit} from '../light';
import {EASE, FPS, Key, blinkLid, channel, lag} from '../motion';
import {DuelFlag, KATANA, KSWORD, Katana, KnightHelmet, KnightSword, NanbanArmour, SamuraiArmourStand} from '../props14';
import {Plane, Stage} from '../Stage';
import {CherryTree, HayBale, Petals, StripedTent, TILT_GROUND, TILT_SUN, TiltDust, TiltFar, TiltGround} from '../sets/GeoTiltyard';
import {Blade, Dressed, Look, twoHand} from './costume14';
import {CUTS, END14, FRAMES14, FRAME, S1, S1cam, S3, S3cam, S8, S8cam, duo, ShotId, T, WORDS14, clamp01, dAt, follow, frameOnX, impact, lerp, path, punch, reveal, shotAt, travel, xAt} from './plan14';

export {FRAMES14};
const ramp = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const F = 1 / FPS;
const K = (t: number, v: Record<string, number>, ease = EASE.aos, dur = 0.3): Key => ({t, v, ease, dur});
const rad = (d: number) => (d * Math.PI) / 180;
const rot = (p: P, deg: number, c: P = [0, 0]): P => {
  const a = rad(deg), x = p[0] - c[0], y = p[1] - c[1];
  return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)];
};
// character-local point (feet at the origin) → the Puppet's spine space (where arms and the held sword live)
const toSpine = (who: Who, pz: Pose, p: P): P => {
  const sq = pz.squash ?? 1;
  let q: P = [p[0], p[1] + (pz.lift ?? 0)];
  q = rot(q, -(pz.lean ?? 0));
  q = [q[0] * Math.sqrt(sq), q[1] / sq];
  const pv = pz.pelvis ?? [0, 0];
  q = [q[0] - pv[0], q[1] - pv[1]];
  return rot(q, -(pz.spine ?? 0), [0, SPEC[who].hipY]);
};
const fromSpine = (who: Who, pz: Pose, q: P): P => {
  const sq = pz.squash ?? 1;
  let p = rot(q, pz.spine ?? 0, [0, SPEC[who].hipY]);
  const pv = pz.pelvis ?? [0, 0];
  p = [p[0] + pv[0], p[1] + pv[1]];
  p = [p[0] / Math.sqrt(sq), p[1] * sq];
  p = rot(p, pz.lean ?? 0);
  return [p[0], p[1] - (pz.lift ?? 0)];
};
const toLocal = (cam: Cam3, sx: number, sy: number, x0: number, d: number): P => {
  const s = scaleAt(cam, d);
  return [(sx - W / 2) / s + cam.cx - x0, (sy - cam.hy) / s - cam.h];
};
// a 2-D key track that moves on arcs around a pivot (never a straight slide)
type PK = {t: number; p: P; dur?: number; ease?: (x: number) => number};
// continuous: a key that starts before the previous one has finished starts from where the hand actually is
const arcTrack = (keys: PK[], pivot: P, t: number): P => {
  const at = (from: P, k: PK, tt: number): P => arcReach(pivot, from, k.p, (k.ease ?? EASE.aos)(Math.min(1, Math.max(0, (tt - k.t) / (k.dur ?? 0.2)))));
  let from = keys[0].p;
  let seg: PK | null = null;
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (t < k.t) break;
    if (seg) from = at(from, seg, k.t);
    seg = k;
  }
  return seg ? at(from, seg, t) : from;
};
// keep a held grip at least `r` from the shoulder (a fist on the chest folds the arm and flips the elbow)
const keepOut = (p: P, c: P, r: number): P => {
  const dx = p[0] - c[0], dy = p[1] - c[1], d = Math.hypot(dx, dy) || 1;
  return d >= r ? p : [c[0] + (dx / d) * r, c[1] + (dy / d) * r];
};
const sm = (t: number, a: number, b: number) => EASE.inOut(ramp(t, a, b));

// ---------- stage ----------
const CoolDefs: React.FC = () => (
  <defs>
    <filter id="coolrim14" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
      <feOffset in="SourceAlpha" dx={5} dy={2} result="o" />
      <feComposite in="SourceAlpha" in2="o" operator="out" result="e" />
      <feGaussianBlur in="e" stdDeviation={1.6} result="b" />
      <feFlood floodColor="#A9C4F2" floodOpacity={0.55} />
      <feComposite in2="b" operator="in" result="rim" />
      <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="rim" /></feMerge>
    </filter>
  </defs>
);
// foot targets in Sam14 are ground points (character-local, y = 0). Rig v2 reads them in body space (inside lift /
// lean / squash), so convert them here: a planted foot then stays on its ground spot whatever the body does.
const groundToBody = (pz: Pose, p: P): P => {
  const sq = pz.squash ?? 1;
  const q = rot([p[0], p[1] + (pz.lift ?? 0)], -(pz.lean ?? 0));
  return [q[0] * Math.sqrt(sq), q[1] / sq];
};
export const plant = (pz: Pose): Pose => ({
  ...pz,
  legL: pz.legL?.foot ? {...pz.legL, foot: groundToBody(pz, pz.legL.foot)} : pz.legL,
  legR: pz.legR?.foot ? {...pz.legR, foot: groundToBody(pz, pz.legR.foot)} : pz.legR,
});
// QA recorder (scripts/qa14_rig.tsx): every Cast and camera of a frame
export const REC14: {on: boolean; cast: {name: string; look: Look; x: number; d: number; pose: Pose; blade?: Blade | null}[]; cam: Cam3 | null} = {on: false, cast: [], cam: null};
const Cast: React.FC<{look: Look; x: number; d: number; pose: Pose; name: string; blade?: Blade | null; tight?: number; blur?: number; haze?: number; children?: React.ReactNode; headwear?: React.ReactNode; shadow?: boolean}> = ({
  look, x, d, pose, name, blade, tight, blur, haze = 0, children, headwear, shadow = true,
}) => {
  const pz = plant(pose);
  if (REC14.on) REC14.cast.push({name, look, x, d, pose: pz, blade});
  return (
  <Plane d={d} name={name} blur={blur} haze={haze}>
    <g transform={`translate(${x} 0)`}>
      {shadow ? <CastShadow><Dressed look={look} pose={pz} blade={blade} tight={tight} headwear={headwear} /></CastShadow> : null}
      <g filter="url(#coolrim14)"><Lit rimPx={2.5} core={14}><Dressed look={look} pose={pz} blade={blade} tight={tight} headwear={headwear} /></Lit></g>
      {children}
    </g>
  </Plane>
  );
};
const Prop: React.FC<{x: number; d: number; name: string; children: React.ReactNode; blur?: number}> = ({x, d, name, children, blur}) => (
  <Plane d={d} name={name} blur={blur}><g transform={`translate(${x} 0)`}><Lit rimPx={2} core={10}>{children}</Lit></g></Plane>
);
// mid-distance dressing so the sky behind a duel is never empty: blossom left (Japan), tent right (Europe)
const Dressing: React.FC<{t: number}> = ({t}) => (
  <>
    <Plane d={1500} name="tree14"><g transform="translate(-760 0)"><Lit rimPx={2} core={10}><CherryTree t={t} s={1.25} /></Lit></g></Plane>
    <Plane d={1700} name="tent14"><g transform="translate(860 0)"><Lit rimPx={2} core={10}><StripedTent t={t} /></Lit></g></Plane>
  </>
);
const SetLayers: React.FC<{t: number; cam: Cam3; id: string; kick?: string; slow?: number; children: React.ReactNode; fg?: React.ReactNode}> = ({t, cam, id, kick, slow = 1, children, fg}) => (void (REC14.on && (REC14.cam = cam)), 
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <FlatDefs />
    <CoolDefs />
    <g transform={kick}>
      <ShapeRimCtx.Provider value={false}>
        <GroundLookCtx.Provider value={TILT_GROUND}>
          <Stage cam={cam} sun={TILT_SUN} t={t} id={id}>
            <LightDefs />
            <TiltFar t={t} />
            <TiltGround />
            {children}
            <Petals slow={slow} />
            <TiltDust />
          </Stage>
        </GroundLookCtx.Provider>
      </ShapeRimCtx.Provider>
      {fg}
    </g>
  </svg>
);
// spark burst (screen space): k = 0..1 since contact
const Sparks: React.FC<{x: number; y: number; k: number; n?: number; size?: number; dir?: number}> = ({x, y, k, n = 14, size = 1, dir = 0}) => {
  if (k <= 0 || k >= 1) return null;
  return (
    <g style={{mixBlendMode: 'screen'}}>
      <circle cx={x} cy={y} r={60 * size * (1 - k)} fill="#FFF3C2" opacity={0.85 * (1 - k)} />
      {Array.from({length: n}).map((_, i) => {
        const a = rad(dir) + (i / n) * Math.PI * 2 + i * 0.37;
        const r = (40 + 220 * EASE.out(k) * (0.5 + ((i * 7) % 5) / 8)) * size;
        const x1 = x + Math.cos(a) * r, y1 = y + Math.sin(a) * r + 90 * k * k * size;
        const x0 = x + Math.cos(a) * r * 0.7, y0 = y + Math.sin(a) * r * 0.7 + 60 * k * k * size;
        return <path key={i} d={`M ${x0} ${y0} L ${x1} ${y1}`} stroke={i % 3 ? '#FFD36B' : '#FFFFFF'} strokeWidth={5 * size * (1 - k)} strokeLinecap="round" />;
      })}
    </g>
  );
};
const SandPuff: React.FC<{x: number; y: number; k: number; s?: number}> = ({x, y, k, s = 1}) => (k <= 0 || k >= 1 ? null : (
  <g>{Array.from({length: 8}).map((_, i) => { const a = Math.PI + (i / 7) * Math.PI; const r = (20 + 90 * EASE.out(k)) * s; return <ellipse key={i} cx={x + Math.cos(a) * r * 1.6} cy={y + Math.sin(a) * r * 0.35} rx={(16 + 22 * k) * s} ry={(10 + 12 * k) * s} fill="#EAD1A0" opacity={0.75 * (1 - k)} />; })}</g>
));

// ---------- shared acting pieces ----------
const quiff = (drive: (t: number) => number, t: number) => -lag(drive, t, {k: 120, c: 9}) * 1.8;
const tie = (drive: (t: number) => number, t: number) => -lag(drive, t, {k: 45, c: 3.5}) * 2.2;
const breath = (t: number, seed = 0) => 0.5 + 0.5 * Math.sin(t * 2.4 + seed); // breathing only

// S1: frame 0 = contact. Overhead cut -> clang -> the blade skids DOWN off the curve -> it rings in his hands -> back to guard.
// Negative times are S14's wind-up; it ends exactly on frame 0 with the same static camera, so the loop is seamless.
const VIK1: Key[] = [
  K(-2.4, {'root.lean': -2, 'spine.bend': 0, 'root.py': 40, 'root.px': 0, 'head.tilt': 0, 'prop.a': 38}),
  K(-0.95, {'root.lean': -4, 'spine.bend': -4, 'root.py': 58, 'root.px': -12, 'head.tilt': 6, 'prop.a': 2}, EASE.inOut, 0.42), // coil: hips back, blade up
  K(-9 * F, {'root.px': 20, 'root.py': 72}, EASE.inOut, 6 * F), // hips lead
  K(-8 * F, {'root.lean': 4, 'spine.bend': 6, 'head.tilt': -6, 'prop.a': S1.hit.a}, EASE.inOut, 7 * F), // body and blade arrive on contact
  K(2 * F, {'root.lean': 7, 'spine.bend': 11, 'root.py': 78, 'prop.a': 152, 'head.tilt': 2}, EASE.out, 9 * F),
  K(0.42, {'root.lean': -4, 'spine.bend': -3, 'root.py': 42, 'root.px': -14, 'head.tilt': 5}, EASE.aosSoft, 0.4),
  K(0.66, {'prop.a': 34}, EASE.inOut, 0.34),
  K(1.2, {'root.lean': -2, 'spine.bend': 0, 'root.py': 40, 'root.px': 0, 'prop.a': 38, 'head.tilt': 0}, EASE.inOut, 0.5),
];
const GUS1: Key[] = [
  K(0, {'root.lean': 3, 'head.tilt': 3, 'face.look': -0.7, dust: 0}),
  K(F, {'root.lean': 0, 'head.tilt': 0}, EASE.aosSoft, 0.35),
  K(0.75, {'head.tilt': -9, 'face.look': -0.35, dust: 1}, EASE.inOut, 0.28), // looks down at the scratch, lifts a hand to it
  K(1.1, {dust: 0.25}, EASE.inOut, 0.17), K(1.3, {dust: 1}, EASE.inOut, 0.17), K(1.5, {dust: 0.25}, EASE.inOut, 0.17), // brushes it off, twice
  K(1.75, {'head.tilt': 2, 'face.look': -0.8, dust: 0}, EASE.aosSoft, 0.4), // looks back up at Vik
];
const NIK1: Key[] = [
  K(0, {'armR.sh': 150, 'armR.el': 20, 'head.tilt': -6, 'flag': 0}),
  K(0.15, {'armR.sh': 118, 'armR.el': 40}, EASE.aos, 0.22), K(0.45, {'armR.sh': 160, 'armR.el': 8}, EASE.aos, 0.22),
  K(0.75, {'armR.sh': 118, 'armR.el': 40}, EASE.aos, 0.22), K(1.05, {'armR.sh': 160, 'armR.el': 8}, EASE.aos, 0.22),
  K(1.35, {'armR.sh': 118, 'armR.el': 40}, EASE.aos, 0.22), K(1.65, {'armR.sh': 160, 'armR.el': 8}, EASE.aos, 0.22),
];
const nikPose = (keys: Key[], t: number, frame: number, talk = true): Pose => {
  const ch = (n: string) => channel(keys, n, t);
  return {
    eyes: 'wide', mouth: talk ? mouthOf(frame / FPS, NIK_W, 'O') : 'O', look: [0.2, -0.2], headTilt: ch('head.tilt'), turn: 0.15,
    browL: {lift: 0.22}, browR: {lift: 0.22}, lid: blinkLid(frame, [1.3]),
    armR: {sh: ch('armR.sh'), el: ch('armR.el'), hand: 'fist', hand2: 'grip'}, armL: {target: [-20, -110], hand: 'open', elbowDown: true},
    legL: {hip: 82, knee: 76}, legR: {hip: -82, knee: -76}, lift: -96, breathe: breath(t, 2),
  };
};

// grip position that puts the point `len` along a blade at angle `a` on world point (x, y), in Vik's/Gus's spine space
const gripFor = (who: Who, pz: Pose, x0: number, hit: {x: number; y: number}, a: number, len: number): P => {
  const tilt = (pz.lean ?? 0) + (pz.spine ?? 0);
  const g: P = [hit.x - x0 - Math.sin(rad(a)) * len, hit.y + Math.cos(rad(a)) * len];
  void tilt;
  return toSpine(who, pz, g);
};
const tiltOf = (pz: Pose) => (pz.lean ?? 0) + (pz.spine ?? 0); // blade angles are authored in WORLD degrees; the sword is drawn in spine space
const vikS1 = (t: number, frame: number) => {
  const ch = (n: string, x = t) => channel(VIK1, n, x);
  const at = (x: number): Pose => ({turn: 0.95, lean: ch('root.lean', x), spine: ch('spine.bend', x), pelvis: [ch('root.px', x), ch('root.py', x)]});
  const base: Pose = {
    ...at(t), headTilt: ch('head.tilt'), eyes: t > 0.02 && t < 0.75 ? 'wide' : 'half', lidL: 0.4, lidR: 0.4, mouth: 'grimace', browR: {lift: 0.05, tilt: -12}, browL: {lift: 0.05, tilt: -12}, look: [0.8, 0.1],
    legL: {hip: 0, knee: 0, foot: [-96, 0]}, legR: {hip: 0, knee: 0, foot: [104, 0]}, lid: blinkLid(frame, [1.6]), breathe: breath(t),
  };
  const g0 = gripFor('vik', at(0), S1.vik.x, S1.hit, S1.hit.a, S1.hit.len);
  const sh: P = [16, -380];
  const guard: P = [112, -300];
  const gripAt = (tt: number) => arcTrack([{t: -2.4, p: guard}, {t: -0.95, p: [92, -432], dur: 0.42, ease: EASE.inOut}, {t: -8 * F, p: g0, dur: 8 * F, ease: EASE.inOut},
    {t: 2 * F, p: [146, -232], dur: 9 * F, ease: EASE.out}, {t: 0.34, p: [58, -254], dur: 0.28, ease: EASE.inOut}, {t: 0.82, p: [88, -306], dur: 0.3, ease: EASE.inOut}, {t: 1.2, p: guard, dur: 0.5, ease: EASE.inOut}], sh, tt);
  const ring = t > 1 ? 6 * Math.exp(-3.2 * (t - 1)) * Math.sin((t - 1) * 46) : 0; // the steel is still ringing in his hands
  const blade: Blade = {kind: 'katana', c: gripAt(t), a: ch('prop.a') + ring - tiltOf(base)};
  const hands = twoHand('vik', 0.95, blade);
  const wr = wristDrag(gripAt, t, 0.03, 14);
  const pose: Pose = {
    ...base, armL: {...hands.armL, wr: -wr}, armR: {...hands.armR, wr},
    hairSway: quiff((x) => ch('head.tilt', x) + ch('root.lean', x) * 1.6 + ch('root.px', x) * 0.3, t), coatSway: tie((x) => ch('root.lean', x) + ch('root.px', x) * 0.3, t),
  };
  return {pose, blade};
};
const gusS1 = (t: number, frame: number): Pose => {
  const ch = (n: string) => channel(GUS1, n, t);
  const d = ch('dust');
  return {
    turn: -0.6, lean: ch('root.lean'), headTilt: ch('head.tilt'), eyes: 'open', mouth: 'smirk', look: [ch('face.look'), 0.1 + 0.5 * d], lid: blinkLid(frame, [0.45, 2.3]),
    armL: {target: [-30, -98], hand2: 'relaxed', pole: [-0.6, 0.8]}, armR: {target: arcReach([44, -168], [66, -92], [-14, -112], d), hand2: 'relaxed', pole: [0.8, 0.6]}, breathe: breath(t, 1),
    legL: {hip: 0, knee: 0, foot: [-24, 0]}, legR: {hip: 0, knee: 0, foot: [26, 0]}, pelvis: [0, 8],
  };
};

// ---------- S3: three sword-to-sword hits, then the disarm ----------
// The beat of every hit: 7 f wind-up (hips back, blade away) -> 5 f swing (hips lead, blade last) -> 2 f stuck on contact -> recoil.
// Geometry: Gus holds a low two-handed guard in front of his belly, blade up and forward, so steel never crosses his face.
const HIT = S3.hits;
const VTURN = 0.95, GTURN = -0.95;
type Duel = {g: P; gA: number; gL: number; vA: number; vL: number};
const DUEL: Duel[] = [
  {g: [-74, -122], gA: -36, gL: 185, vA: 96, vL: 172}, // 1 high: Vik cuts down
  {g: [-74, -112], gA: -74, gL: 160, vA: 126, vL: 128}, // 2 low sweep
  {g: [-74, -124], gA: -50, gL: 180, vA: 80, vL: 150}, // 3 rising: takes the sword out of his hands
];
const HITC = DUEL.map((d) => {
  const p: P = [S3.gus.x + d.g[0] + Math.sin(rad(d.gA)) * d.gL, d.g[1] - Math.cos(rad(d.gA)) * d.gL];
  return {p, grip: [p[0] - Math.sin(rad(d.vA)) * d.vL, p[1] + Math.cos(rad(d.vA)) * d.vL] as P};
});
const VIK3: Key[] = [K(0, {'root.lean': -4, 'spine.bend': -4, 'root.px': -10, 'root.py': 50, 'head.tilt': 3, 'prop.a': 20})];
const GUS3: Key[] = [K(0, {'root.lean': -2, 'root.px': 0, 'prop.a': -24})];
HIT.forEach((h, i) => {
  const d = DUEL[i];
  const windA = [8, 40, 150][i]; // up / back over the shoulder / low behind: each cut comes from a different side
  VIK3.push(K(h - 14 * F, {'root.lean': -4, 'spine.bend': -4, 'root.px': -12, 'root.py': [48, 58, 78][i], 'head.tilt': 5, 'prop.a': windA}, EASE.inOut, 7 * F));
  VIK3.push(K(h - 8 * F, {'root.px': 16, 'root.py': 68}, EASE.inOut, 6 * F)); // hips first
  VIK3.push(K(h - 7 * F, {'root.lean': 3, 'spine.bend': [5, 7, 1][i], 'head.tilt': -4, 'prop.a': d.vA}, EASE.inOut, 6 * F)); // then shoulders and blade, on the hit
  VIK3.push(K(h + 2 * F, i < 2 ? {'root.lean': 1, 'spine.bend': 1, 'root.px': 6, 'prop.a': d.vA - 16} : {'root.lean': 2, 'spine.bend': -2, 'root.px': 14, 'root.py': 52, 'prop.a': 14, 'head.tilt': 2}, EASE.out, i < 2 ? 4 * F : 10 * F));
  GUS3.push(K(h - 9 * F, {'prop.a': d.gA}, EASE.inOut, 8 * F));
  GUS3.push(K(h, {'root.lean': 3 + i, 'root.px': 4 + i * 2, 'prop.a': d.gA + 11}, EASE.out, 4 * F)); // knocked back by each hit, a little more every time
  GUS3.push(K(h + 6 * F, {'root.lean': -1, 'root.px': 0, 'prop.a': d.gA + 3}, EASE.aosSoft, 9 * F));
});
const vikBody3 = (x: number): Pose => ({turn: VTURN, lean: channel(VIK3, 'root.lean', x), spine: channel(VIK3, 'spine.bend', x), pelvis: [channel(VIK3, 'root.px', x), channel(VIK3, 'root.py', x)]});
const gusBody3 = (x: number): Pose => ({turn: GTURN, lean: channel(GUS3, 'root.lean', x), pelvis: [channel(GUS3, 'root.px', x), 8]});
// grips are authored in the ground frame and converted with the body of the SAME moment, so the two blades really meet
const V3SH: P = [10, -330];
const vikGrip3 = (x: number): P => {
  const keys: PK[] = [{t: 0, p: [112, -330]}];
  HIT.forEach((h, i) => {
    const c: P = [HITC[i].grip[0] - S3.vik.x, HITC[i].grip[1]];
    keys.push({t: h - 14 * F, p: ([[96, -408], [66, -372], [84, -214]] as P[])[i], dur: 7 * F, ease: EASE.inOut}, {t: h - 6 * F, p: c, dur: 6 * F, ease: EASE.inOut},
      {t: h + 2 * F, p: i < 2 ? [c[0] - 14, c[1] - 14] : [112, -292], dur: i < 2 ? 4 * F : 10 * F, ease: EASE.out});
  });
  return arcTrack(keys, V3SH, x);
};
const gusGrip3 = (x: number): P => {
  const keys: PK[] = [{t: 0, p: [-64, -120]}];
  HIT.forEach((h, i) => { const g = DUEL[i].g; keys.push({t: h - 9 * F, p: g, dur: 8 * F, ease: EASE.inOut}, {t: h, p: [g[0] + 12, g[1] + 4], dur: 4 * F, ease: EASE.out}); });
  return arcTrack(keys, [10, -168], x);
};

// ---------- S8: Gus walks in (3 heavy steps), Vik swings weakly, Gus turns and sits on him ----------
const gusX8 = (t: number) => {
  let x = S8.gus0.x;
  S8.steps.forEach((s) => { x -= S8.step * EASE.inOut(ramp(t, s - 0.22, s)); });
  return x + (S8.sitX - (S8.gus0.x - 3 * S8.step)) * EASE.inOut(ramp(t, S8.sit - 0.12, S8.sit)); // the backward plop onto Vik
};

// ---------- the scene ----------
// camFn / extra / noNik (opt-in, story version of #14): re-frame a shot, add villagers, drop the old flag-waving Nik
export const Scene: React.FC<{id: ShotId; t: number; tt: number; frame: number; camFn?: (c: Cam3, tt: number) => Cam3; extra?: React.ReactNode; noNik?: boolean}> = ({id, t, tt, frame, camFn, extra, noNik}) => {
  let cam: Cam3 = S1cam;
  let kick: string | undefined;
  let body: React.ReactNode = null;
  let fg: React.ReactNode = null;
  let slow = 1;
  const nikBale = (cam0: Cam3, keys: Key[], x: number, d: number, talk = true) => (
    <>
      <Prop x={x} d={d} name="bale"><HayBale /></Prop>
      <Plane d={d - 10} name="nik"><g transform={`translate(${x} -150)`}><Lit rimPx={2} core={10}><Puppet who="nik" rig="v2" pose={nikPose(keys, tt, frame, talk)} holdR={<g transform="rotate(180)"><DuelFlag t={t} side={0} /></g>} /></Lit></g></Plane>
    </>
  );
  if (id === 'S1' || id === 'S14') {
    cam = S1cam;
    kick = impact(tt, [{at: 0, amp: 16}]);
    const v = vikS1(tt, frame);
    const sp = project(cam, S1.hit.x, S1.hit.y, 0);
    body = (
      <>
        <Dressing t={t} />
        {nikBale(cam, NIK1, S1.nik.x, S1.nik.d)}
        <Cast look="knight" x={S1.gus.x} d={4} pose={gusS1(tt, frame)} name="gus1" />
        <Cast look="samurai" x={S1.vik.x} d={0} pose={v.pose} blade={v.blade} name="vik1" />
      </>
    );
    fg = tt >= 0 ? <Sparks x={sp.x} y={sp.y} k={0.06 + tt / 0.38} n={16} size={1} dir={-40} /> : null;
  } else if (id === 'S3') {
    cam = S3cam;
    const vb = vikBody3(tt), gb = gusBody3(tt);
    const gone = tt >= S3.gone;
    const vBlade: Blade = {kind: 'katana', c: toSpine('vik', vb, vikGrip3(tt)), a: channel(VIK3, 'prop.a', tt) - tiltOf(vb)};
    const vWr = wristDrag(vikGrip3, tt, 0.02, 12);
    const vh = twoHand('vik', VTURN, vBlade);
    const vPose: Pose = {
      ...vb, headTilt: channel(VIK3, 'head.tilt', tt), eyes: gone ? 'half' : 'open', lidL: 0.35, lidR: 0.35, mouth: gone ? 'smirk' : 'grimace', browL: {tilt: -14}, browR: {tilt: -14}, look: [0.9, 0.3], lid: blinkLid(frame, []),
      legL: {hip: 0, knee: 0, foot: [-86, 0]}, legR: {hip: 0, knee: 0, foot: [106, 0]}, breathe: breath(tt), armL: {...vh.armL, wr: -vWr}, armR: {...vh.armR, wr: vWr},
      hairSway: quiff((x) => channel(VIK3, 'root.lean', x) * 1.6 + channel(VIK3, 'root.px', x) * 0.4, tt), coatSway: tie((x) => channel(VIK3, 'root.lean', x) + channel(VIK3, 'root.px', x) * 0.3, tt),
    };
    const gGrip = gusGrip3(Math.min(tt, S3.gone));
    const gA = channel(GUS3, 'prop.a', Math.min(tt, S3.gone));
    const gBlade: Blade = {kind: 'ksword', c: toSpine('gus', gb, gGrip), a: gA - tiltOf(gb)};
    const gh = twoHand('gus', GTURN, gBlade);
    // sword gone: both hands jump open where the hilt was, then sink; he looks at the sword flying, then at his palms
    const openK = EASE.inOut(ramp(tt, S3.gone, S3.gone + 15 * F)), sink = EASE.inOut(ramp(tt, S3.gone + 0.5, S3.gone + 0.85));
    const free = (side: -1 | 1): Arm => ({target: arcReach([side * 30, -168], arcReach([side * 30, -168], (side < 0 ? gh.armL : gh.armR).target!, [side < 0 ? -104 : -58, side < 0 ? -188 : -150], openK), [side < 0 ? -92 : -48, -118], sink), hand2: 'open', pole: [side * 0.2, 1]});
    const gPose: Pose = {
      ...gb, eyes: gone ? 'wide' : 'open', mouth: gone ? 'O' : 'rest', headTilt: gone ? 8 * openK - 12 * sink : 0, look: [-0.7, gone ? lerp(-0.8, 0.6, sink) : 0], lid: blinkLid(frame, []),
      legL: {hip: 0, knee: 0, foot: [-24, 0]}, legR: {hip: 0, knee: 0, foot: [26, 0]}, breathe: breath(tt, 1), ...(gone ? {armL: free(-1), armR: free(1)} : gh),
    };
    // the flying sword: ballistic, 1.5 turns plus the rest to point-down, stuck in the sand between them, quivering
    const fly = ramp(tt, S3.gone, S3.land);
    const s0: P = [S3.gus.x + gusGrip3(S3.gone)[0], gusGrip3(S3.gone)[1]];
    const a0 = channel(GUS3, 'prop.a', S3.gone);
    const quiver = tt > S3.land ? 7 * Math.exp(-7 * (tt - S3.land)) * Math.sin((tt - S3.land) * 60) : 0;
    // local origin = hilt; at rest the blade points down with 26 px of it in the sand
    const mid: P = [Math.sin(rad(a0)) * 130, -Math.cos(rad(a0)) * 130];
    const m0: P = [s0[0] + mid[0], s0[1] + mid[1]], m1: P = [S3.stickX, -(KSWORD.blade - 26) + 130];
    const mp: P = [lerp(m0[0], m1[0], EASE.out(fly)) - 50 * Math.sin(Math.PI * fly), lerp(m0[1], m1[1], fly) - 4 * 300 * fly * (1 - fly)];
    const rotA = lerp(a0, -540, fly) + quiver;
    kick = impact(tt, [...HIT.map((h, i) => ({at: h, amp: [9, 11, 18][i]})), {at: S3.land, amp: 8}]);
    const cp = HITC.map((c) => project(cam, c.p[0], c.p[1], 0));
    const lp = project(cam, S3.stickX, 0, 0);
    body = (
      <>
        <Dressing t={t} />
        <Cast look="knight" x={S3.gus.x} d={4} pose={gPose} blade={gone ? null : gBlade} name="gus3" />
        <Cast look="samurai" x={S3.vik.x} d={0} pose={vPose} blade={vBlade} name="vik3" />
        {gone ? <Plane d={-6} name="flysword"><g transform={`translate(${mp[0]} ${mp[1]}) rotate(${rotA}) translate(0 130)`}><Lit rimPx={2} core={8}><KnightSword cut={tt >= S3.land ? 26 : 0} /></Lit></g></Plane> : null}
      </>
    );
    fg = <>{HIT.map((h, i) => <Sparks key={i} x={cp[i].x} y={cp[i].y} k={(tt - h + F) / 0.3} n={12} size={0.75 + i * 0.15} />)}<SandPuff x={lp.x} y={lp.y} k={ramp(tt, S3.land, S3.land + 0.45)} s={1.2} /></>;
  } else if (id === 'S8') {
    const gx = gusX8(tt);
    void S8cam;
    cam = path(duo(-130, 440, {mm: 28, h: 150}), [[0.35, duo(-130, 330, {mm: 28, h: 150}), 0.8], [S8.sit - 0.5, duo(-340, 262, {mm: 28, h: 150, maxH: 420}), 0.6]])(tt); // closes in with his walk, then settles on the pile
    kick = impact(tt, [...S8.steps.map((s) => ({at: s, amp: 8})), {at: S8.sit, amp: 18}]);
    const turnK = EASE.inOut(ramp(tt, S8.turn, S8.turn + 0.3));
    const sitK = EASE.inOut(ramp(tt, S8.sit - 0.2, S8.sit));
    const squash = tt > S8.sit && tt < S8.sit + 3 * F ? 0.9 : 1;
    const stepDip = S8.steps.reduce((acc, s) => acc + 16 * Math.max(0, 1 - Math.abs(tt - s) / 0.12), 0);
    // planted feet: each foot holds its world spot between steps
    // short legs, short strides: each step moves one foot to its next spot on an arc (lifted), the other stays planted
    const footW = (side: number): [number, number] => {
      // staggered stance; each step puts the moving foot 25 ahead of where the body will be, so a planted foot only
      // ever sits within ±25 of the hips (Gus's legs are short: ~40 of reach)
      let x = S8.gus0.x + (side < 0 ? 25 : -25), lift = 0;
      S8.steps.forEach((s, i) => {
        if ((i % 2 === 0) !== (side < 0)) return;
        const k = EASE.inOut(ramp(tt, s - 0.22, s));
        const nx = S8.gus0.x - (i + 1) * S8.step - 25;
        lift += 18 * Math.sin(Math.PI * k);
        x = lerp(x, nx, k);
      });
      return [x, -lift];
    };
    const turn = lerp(-1.2, 0.35, turnK);
    const seat = tt > S8.sit - 0.14; // feet leave the ground: he plops back onto the heap
    const gPose: Pose = {
      turn, lean: -2 + 4 * sitK, pelvis: [-40 * sitK, 12 + stepDip], lift: 55 * EASE.inOut(ramp(tt, S8.sit - 0.12, S8.sit)), squash, eyes: 'open', mouth: 'smirk', look: [-0.7 + turnK, 0.2], lid: blinkLid(frame, [CUTS.S8 + 0.6]),
      armL: {target: [-36, -110 + 20 * sitK], hand: 'fist', hand2: 'relaxed', elbowDown: true}, armR: {target: [34, -104 + 20 * sitK], hand: 'fist', hand2: 'relaxed', elbowDown: true},
      legL: seat ? {hip: 70, knee: 70} : {hip: 0, knee: 0, foot: [footW(-1)[0] - gx, footW(-1)[1]]},
      legR: seat ? {hip: -70, knee: -70} : {hip: 0, knee: 0, foot: [footW(1)[0] - gx, footW(1)[1]]}, breathe: breath(tt, 1),
    };
    // Vik: weak swing (skids off the plate), then folded under into the sand: head, quiff and one hand out
    const swing = EASE.aos(ramp(tt, S8.swing - 0.2, S8.swing + 0.1));
    const fold = EASE.inOut(ramp(tt, S8.sit - 0.4, S8.sit));
    const vPose: Pose = {
      turn: lerp(0.9, 0.3, fold), lean: lerp(-4, -10, fold), spine: lerp(0, -40, fold), pelvis: [lerp(0, -40, fold), lerp(34, 200, fold)], eyes: fold > 0.5 ? 'squeeze' : 'wide', mouth: fold > 0.5 ? 'O' : 'grimace', look: [0.8, -0.3],
      browL: {lift: 0.2, tilt: 12}, browR: {lift: 0.2, tilt: 12}, legL: {hip: 0, knee: 0, foot: [-60, 0]}, legR: {hip: 0, knee: 0, foot: [70, 0]}, lid: blinkLid(frame, [CUTS.S8 + 0.4]),
    };
    const vBlade: Blade = {kind: 'katana', c: [lerp(-10, 95, swing), lerp(-215, -165, swing)], a: lerp(222, 150, swing)}; // a low scoop up into the plate's belly: the edge never rises to his beard
    const vh = twoHand('vik', 0.9, vBlade);
    const lp = (a: P, b: P, k: number): P => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
    const vP: Pose = fold > 0.02 ? {...vPose, armR: {target: arcReach([20, -380], vh.armR.target!, [190, -330], fold), hand: 'open', hand2: 'open', pole: [-0.3, 1]}, armL: {target: lp(vh.armL.target!, [-60, -250], fold), hand: 'fist', hand2: 'relaxed', pole: [-0.3, 1]}} : {...vPose, ...vh};
    body = (
      <>
        {noNik ? null : nikBale(cam, NIK1, -900, 1300, false)}
        <Cast look="samurai" x={S8.vik.x} d={S8.vik.d} pose={vP} blade={fold > 0.02 ? null : vBlade} name="vik8" />
        <Cast look="knight" x={gx} d={S8.gus0.d} pose={gPose} name="gus8" />
        {fold > 0.02 ? <Prop x={S8.vik.x - 20} d={-60} name="kat8"><g transform="rotate(-84)"><Katana /></g></Prop> : null}
      </>
    );
    const pp = (x: number) => project(cam, x, 0, S8.gus0.d);
    fg = (
      <>
        {S8.steps.map((s, i) => <SandPuff key={i} x={pp(gusX8(s)).x} y={pp(gusX8(s)).y} k={ramp(tt, s, s + 0.5)} s={1.2} />)}
        <SandPuff x={pp(S8.sitX).x} y={pp(S8.sitX).y} k={ramp(tt, S8.sit, S8.sit + 0.7)} s={2.4} />
        <Sparks x={project(cam, gusX8(S8.swing) - 50, -70, 40).x} y={project(cam, gusX8(S8.swing) - 50, -70, 40).y} k={(tt - S8.swing) / 0.3} n={8} size={0.6} />
      </>
    );
  } else {
    // staged stills for the other shots (key poses only; animated in the build)
    const r = staged(id, tt, frame);
    cam = r.cam;
    body = r.body;
    fg = r.fg;
    slow = id === 'S5' ? 0.35 : 1;
  }
  if (camFn) cam = camFn(cam, tt);
  return <SetLayers t={t} cam={cam} id={`${id}x`} kick={kick} slow={slow} fg={fg}>{extra}{body}</SetLayers>;
};

// ---------- the other shots (keyed acting on the VO clock; tt = time inside the shot) ----------
const twos = (t: number) => Math.floor(t * 15) / 15;
const byVoice = (v: string) => WORDS14.filter((w) => w.voice?.toLowerCase().startsWith(v));
const NIK_W = byVoice('nik');
const VIK_W = byVoice('vik');
const mouthOf = (t: number, words: typeof WORDS14, idle: Mouth): Mouth => lipSync(twos(t), words, idle) ?? idle;
const L = (w: string, cut: number, nth = 0) => T(w, nth) - cut; // a word's start inside its shot
// a small spring kick (decaying, from an impulse at `at`) for secondaries: beard, flag, rivet
const kickAt = (t: number, at: number, amp: number) => lag((x) => (x >= at && x < at + 0.08 ? amp : 0), t, {k: 160, c: 7});
const Star: React.FC<{x: number; y: number; k: number; s?: number}> = ({x, y, k, s = 1}) => (k <= 0 || k >= 1 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${k * 90}) scale(${s * Math.sin(Math.PI * k)})`} style={{mixBlendMode: 'screen'}}>
    <path d="M 0 -34 L 7 -7 L 34 0 L 7 7 L 0 34 L -7 7 L -34 0 L -7 -7 Z" fill="#FFF6D0" />
  </g>
));
const staged = (id: ShotId, tt: number, frame: number): {cam: Cam3; body: React.ReactNode; fg?: React.ReactNode} => {
  const t = frame / FPS;
  const vikIdle: Pose = {turn: 0.4, eyes: 'half', lidL: 0.6, lidR: 0.36, mouth: 'smirk', browR: {lift: 0.2, tilt: -4}, browL: {lift: -0.05, tilt: -13}, breathe: breath(tt)};
  if (id === 'S2' || id === 'S2b') {
    // S2 "Samurai. Easy.": one katana spin, planted tip-down in the sand; on "Easy" one shoulder drops.
    // S2b "I'm betting my hair!": closer; the free hand sweeps the quiff on an arc, the quiff springs back, a sparkle.
    const b = id === 'S2b';
    const t0 = b ? tt + (CUTS.S2b - CUTS.S2) : tt; // one clock for both halves
    const easy = L('easy', CUTS.S2), hair = L('hair', CUTS.S2);
    const KS: Key[] = [
      K(0, {'root.lean': 0, 'head.tilt': -4, shrug: 0, 'root.px': 0}),
      K(easy - 0.08, {'head.tilt': 6, shrug: -10, 'root.px': -8}, EASE.aosSoft, 0.3), // the shoulder drop
      K(hair - 0.45, {'head.tilt': -8, shrug: 4, 'root.px': 4}, EASE.inOut, 0.3), // chin up for the bet
      K(hair, {'head.tilt': -12}, EASE.aosSoft, 0.25),
    ];
    const ch = (n: string, x = t0) => channel(KS, n, x);
    const PX = -124; // the planted katana stands one hand's width clear of his body
    const TURN = 0.18; // near front view: both arms are in front of the body, nothing hides behind the head
    const base: Pose = {
      ...vikIdle, turn: TURN, headTilt: ch('head.tilt'), shrug: ch('shrug'), pelvis: [ch('root.px'), 6], mouth: mouthOf(t, VIK_W, 'smirk'),
      legL: {hip: 0, knee: 0, foot: [-44, 0]}, legR: {hip: 0, knee: 0, foot: [46, 0]}, lid: blinkLid(frame, [CUTS.S2 + 1.3]),
    };
    // blade up -> swings down on his outside -> stabs into the sand on the SFX (0.55 s), quivers
    const spinK = EASE.inOut(ramp(t0, 0.06, 0.4)), stab = EASE.inOut(ramp(t0, 0.4, 0.55));
    const quiver = t0 > 0.55 ? 3 * Math.exp(-8 * (t0 - 0.55)) * Math.sin((t0 - 0.55) * 60) : 0;
    const grip = toSpine('vik', base, [PX, lerp(-300, -226, stab)]);
    const blade: Blade = {kind: 'katana', c: grip, a: lerp(8, -180, spinK) + quiver - tiltOf(base)};
    // the wrist sits just above the middle of the handle; before the stab the handle hangs below the guard, after it points up
    const hy = lerp(8, -62, spinK);
    const hL: Arm = {target: [grip[0] + 9, grip[1] + hy - 14], hand2: 'grip', pole: [-0.7, -0.6]};
    // free hand: fist on the hip -> lifts past his chest -> over the quiff from front to back -> rests on the hip again
    const shR: P = [44, -380];
    const sweepAt = (x: number) => arcTrack([{t: 0, p: [70, -258]}, {t: hair - 1.02, p: [166, -268], dur: 0.34, ease: EASE.inOut}, {t: hair - 0.68, p: [112, -446], dur: 0.36, ease: EASE.inOut},
      {t: hair - 0.3, p: [44, -512], dur: 0.44, ease: EASE.inOut}, {t: hair + 0.36, p: [96, -440], dur: 0.3, ease: EASE.inOut}], shR, x);
    const touching = sm(t0, hair - 0.14, hair + 0.02) * (1 - sm(t0, hair + 0.2, hair + 0.3));
    const pose: Pose = {
      ...base, armL: hL, armR: {target: sweepAt(t0), pole: [1, 0.9], hand2: t0 < hair - 0.95 ? 'fist' : 'relaxed', wr: wristDrag(sweepAt, t0, 0.03, 18)},
      hairSway: quiff((x) => channel(KS, 'head.tilt', x) + 26 * sm(x, hair - 0.1, hair + 0.18) * (1 - sm(x, hair + 0.22, hair + 0.28)), t0) - 14 * touching,
      coatSway: tie((x) => channel(KS, 'root.px', x), t0),
    };
    const camA = duo(-250, 250, {maxH: 545});
    const camB = frameOnX({x: 0, y: -540, d: 0}, {sx: 0.5 * W, sy: 0.225 * H, scale: 2.72}, {mm: 35, h: 380, N: 2.8, focus: 0});
    const cam = b ? punch(camB, 1.1, hair - (CUTS.S2b - CUTS.S2) - 0.05)(tt) : camA;
    const qp = project(cam, 40, -545, 0);
    const pp2 = project(cam, PX, 0, 0);
    return {cam, body: (
      <>
        <Dressing t={t} />
        <Cast look="samurai" x={0} d={0} pose={pose} blade={blade} name={b ? 'vik2b' : 'vik2'} />
      </>
    ), fg: <>{b ? <Star x={qp.x} y={qp.y} k={(t0 - hair - 0.12) / 0.4} s={1.4} /> : null}{!b ? <SandPuff x={pp2.x} y={pp2.y} k={ramp(t0, 0.53, 0.95)} s={1.3} /> : null}</>};
  }
  if (id === 'S4') {
    // "Ha! Told you!": low close, head thrown back, katana on the shoulder, chest out; the quiff bounces on each laugh.
    // Behind, soft: Nik turns his flag to red. Static camera.
    const cam = frameOnX({x: 0, y: -440, d: 0}, {sx: 0.5 * W, sy: 0.34 * H, scale: 3.2}, {mm: 50, h: 120, N: 2.0, focus: 0});
    const KS: Key[] = [K(0, {'head.tilt': -6, nod: 0, lean: -2})];
    [0.08, 0.3, 0.52, 0.74].forEach((s, i) => KS.push(K(s, {'head.tilt': -16 - i, nod: -10, lean: -6}, EASE.out, 0.09), K(s + 0.11, {nod: -2, lean: -4}, EASE.aosSoft, 0.1)));
    KS.push(K(1.0, {'head.tilt': -8, nod: 0, lean: -3}, EASE.aosSoft, 0.35));
    const ch = (n: string, x = tt) => channel(KS, n, x);
    const pose: Pose = {
      ...vikIdle, turn: 0.3, headTilt: ch('head.tilt'), headNod: ch('nod'), eyes: 'squeeze', mouth: mouthOf(t, VIK_W, 'AI'), lean: ch('lean'), breathe: 1, shrug: 6,
      armL: {target: [30, -300], hand: 'fist', hand2: 'grip'}, armR: {target: [70, -240], hand: 'fist', hand2: 'relaxed'},
      hairSway: quiff((x) => channel(KS, 'nod', x) * 2.2, tt),
    };
    const flip = EASE.inOut(ramp(tt, 0.55, 0.85));
    return {cam, body: (
      <>
        <Dressing t={t} />
        {nikStage(-520, -300, 1 - flip, t)}
        <Cast look="samurai" x={0} d={0} pose={pose} blade={{kind: 'katana', c: [40, -300], a: -42}} name="vik4" />
      </>
    )};
  }
  if (id === 'S5') {
    // tight on Gus's calm eyes (one blink), then reveal 2.4× on "He just stands there": alone, no sword, hands folded,
    // Vik already winding up on the left. Petals drift slower.
    const he = L('he', CUTS.S5);
    const tight = frameOnX({x: 0, y: -232, d: 0}, {sx: 0.5 * W, sy: 0.42 * H, scale: 6.4}, {mm: 50, h: 230, N: 2.2, focus: 0});
    const cam = travel(tight, duo(-372, 116, {maxH: 490}), he - 0.1, 0.7)(tt); // the reveal ends on BOTH fighters, whole
    const gPose: Pose = {turn: -0.15, eyes: 'open', mouth: 'smirk', look: [-0.3 + 0.2 * sm(tt, he, he + 0.4), 0], lid: blinkLid(frame, [Math.round((CUTS.S5 + 0.6) * FPS) / FPS]), armL: {target: [-30, -112], hand: 'fist', hand2: 'relaxed', elbowDown: true}, armR: {target: [28, -106], hand: 'fist', hand2: 'relaxed', elbowDown: true}, breathe: breath(tt), headTilt: 2 * sm(tt, he, he + 0.5)};
    const shV: P = [16, -380];
    const wind = (x: number) => arcTrack([{t: 0, p: [110, -330]}, {t: he - 0.2, p: [92, -432], dur: 1.0, ease: EASE.inOut}], shV, x);
    const vGrip = wind(tt);
    const vA = lerp(36, 8, sm(tt, he - 0.2, he + 0.8));
    const vBlade: Blade = {kind: 'katana', c: vGrip, a: vA};
    const vPose: Pose = {...vikIdle, turn: 1.1, lean: lerp(0, -8, sm(tt, he - 0.2, he + 0.8)), mouth: 'grimace', eyes: 'half', ...twoHand('vik', 1.1, vBlade), legL: {hip: 0, knee: 0, foot: [-90, 0]}, legR: {hip: 0, knee: 0, foot: [100, 0]}, pelvis: [0, 40]};
    return {cam, body: (
      <>
        <Dressing t={t} />
        <Cast look="samurai" x={-262} d={6} pose={vPose} blade={vBlade} name="vik5" />
        <Cast look="knight" x={0} d={0} pose={gPose} name="gus5" />
      </>
    )};
  }
  if (id === 'S6a') {
    // the same cut as the hook, played on the VO's "slash": wind-up, clang, skid, ringing hands. Gus never moves his feet.
    const x = tt - (L('slash', CUTS.S6a) + 0.06);
    const v = vikS1(x, frame);
    const cam = duo(-322, 282, {mm: 28, h: 150});
    const wob = kickAt(tt, L('slash', CUTS.S6a) + 0.06, 1);
    const sp = project(cam, S1.hit.x, S1.hit.y, 0);
    const g: Pose = {...gusS1(-1, frame), turn: -0.5, headTilt: 3 * wob, look: [-0.5, 0], armL: {target: [-34, -96], hand2: 'relaxed', pole: [-0.6, 0.8]}, armR: {target: [18, -92], hand2: 'relaxed', pole: [0.8, 0.6]}};
    return {cam, body: (
      <>
        <Dressing t={t} />
        <Cast look="knight" x={S1.gus.x} d={4} pose={g} name="gus6" />
        <Cast look="samurai" x={S1.vik.x} d={0} pose={v.pose} blade={v.blade} name="vik6" />
      </>
    ), fg: x >= 0 ? <g transform={impact(x, [{at: 0, amp: 12}])}><Sparks x={sp.x} y={sp.y} k={0.06 + x / 0.38} n={14} /></g> : null};
  }
  if (id === 'S6b') {
    // S6a: diagonal slash onto the plate, sparks, the blade skids off DOWN; Gus doesn't move, only his beard wobbles.
    // S6b: reverse angle over Gus's shoulder, Vik 20 % closer: horizontal slash, the blade skids round the belly plate
    // and drags Vik past him in a stumble; he ends with wide eyes. Camera follows the stumble.
    const b = true as boolean;
    const tc = b ? L('slashes', CUTS.S6b) + 0.06 : L('slash', CUTS.S6a) + 0.06;
    const shV: P = [16, -380];
    const keys: PK[] = b
      ? [{t: 0, p: [70, -300]}, {t: tc - 0.62, p: [-30, -300], dur: 0.3, ease: EASE.inOut}, {t: tc - 12 * F, p: [120, -230], dur: 12 * F, ease: EASE.inOut}, {t: tc + 2 * F, p: [138, -240], dur: 0.56, ease: EASE.inOut}, {t: tc + 0.6, p: [120, -260], dur: 0.4, ease: EASE.inOut}]
      : [{t: 0, p: [100, -320]}, {t: tc - 0.6, p: [40, -440], dur: 0.3, ease: EASE.inOut}, {t: tc - 9 * F, p: [120, -330], dur: 9 * F, ease: EASE.inOut}, {t: tc + 2 * F, p: [110, -280], dur: 8 * F, ease: EASE.inOut}, {t: tc + 0.6, p: [110, -320], dur: 0.45, ease: EASE.inOut}];
    const angK: Key[] = b
      ? [K(0, {a: 60}), K(tc - 0.62, {a: 250}, EASE.inOut, 0.3), K(tc - 12 * F, {a: 98}, EASE.inOut, 12 * F), K(tc + 2 * F, {a: 122}, EASE.inOut, 0.56), K(tc + 0.6, {a: 138}, EASE.inOut, 0.4)]
      : [K(0, {a: 40}), K(tc - 0.6, {a: -20}, EASE.inOut, 0.3), K(tc - 9 * F, {a: 140}, EASE.inOut, 9 * F), K(tc + 2 * F, {a: 196}, EASE.inOut, 8 * F), K(tc + 0.6, {a: 335}, EASE.inOut, 0.45)];
    const grip = keepOut(arcTrack(keys, shV, tt), shV, 110);
    const vBlade: Blade = {kind: 'katana', c: grip, a: channel(angK, 'a', tt)};
    const BK: Key[] = b
      ? [K(0, {x: 0, lean: 0}), K(tc - 6 * F, {x: 20, lean: 8}, EASE.out, 6 * F), K(tc + 2 * F, {x: 92, lean: 15}, EASE.inOut, 0.5), K(tc + 0.55, {x: 100, lean: 5}, EASE.aosSoft, 0.4)]
      : [K(0, {x: 0, lean: 0}), K(tc - 9 * F, {x: 15, lean: 6}, EASE.out, 9 * F), K(tc + 2 * F, {x: 25, lean: 8}, EASE.aosSoft, 8 * F), K(tc + 0.6, {x: 18, lean: 3}, EASE.aosSoft, 0.4)];
    const vx = channel(BK, 'x', tt);
    const stumble = b ? sm(tt, tc, tc + 0.5) : 0;
    const vx0 = b ? -300 : -320;
    const vPose: Pose = {
      ...vikIdle, turn: 1.2, lean: channel(BK, 'lean', tt), spine: 8, eyes: b && tt > tc + 0.3 ? 'wide' : 'half', mouth: b && tt > tc ? 'O' : 'grimace', ...twoHand('vik', 1.2, vBlade),
      legL: {hip: 0, knee: 0, foot: [-55 + (b ? 100 * sm(tt, tc + 0.1, tc + 0.45) : 0) - vx, -30 * Math.sin(Math.PI * (b ? ramp(tt, tc + 0.1, tc + 0.45) : 0))]},
      legR: {hip: 0, knee: 0, foot: [85 + (b ? 84 * sm(tt, tc - 0.05, tc + 0.3) : 0) - vx, -30 * Math.sin(Math.PI * (b ? ramp(tt, tc - 0.05, tc + 0.3) : 0))]},
      pelvis: [0, 24 + 10 * stumble], browL: b && tt > tc + 0.3 ? {lift: 0.3, tilt: 10} : vikIdle.browL, browR: b && tt > tc + 0.3 ? {lift: 0.3, tilt: 10} : vikIdle.browR,
      hairSway: quiff((x) => channel(BK, 'x', x) * 0.15 + channel(BK, 'lean', x), tt),
    };
    const wob = kickAt(tt, tc, 1);
    const gPose: Pose = {turn: b ? -1.6 : -1.2, eyes: 'open', mouth: 'smirk', look: [-0.6, 0], headTilt: 3 * wob, headNod: 2 * wob, armL: {target: [-30, -112], hand: 'fist', hand2: 'relaxed', elbowDown: true}, armR: {target: [28, -106], hand: 'fist', hand2: 'relaxed', elbowDown: true}, breathe: breath(tt), pelvis: [0, 12], legL: {hip: 0, knee: 0, foot: [-22, 0]}, legR: {hip: 0, knee: 0, foot: [24, 0]}};
    const camA = frameOnX({x: -60, y: -260, d: 0}, {sx: 0.5 * W, sy: 0.55 * H, scale: 1.7}, {mm: 35, h: 300, N: 3.2, focus: 0});
    const camB0 = frameOnX({x: -120, y: -300, d: 0}, {sx: 0.42 * W, sy: 0.5 * H, scale: 2.2}, {mm: 35, h: 280, N: 2.8, focus: 0});
    void camB0;
    const cam = b ? follow(duo(-400, 130, {maxH: 500}), (x) => 0.4 * channel(BK, 'x', x), {k: 30, c: 10})(tt) : camA;
    const kickS = impact(tt, [{at: tc, amp: b ? 9 : 12}]);
    const sp = b ? project(cam, -18, -100, 0) : project(cam, 20, -140, 0);
    return {cam, body: (
      <>
        <Cast look="samurai" x={vx0 + vx} d={b ? 6 : 0} pose={vPose} blade={vBlade} name="vik6" />
        <Cast look="knight" x={b ? 50 : 120} d={b ? 0 : 0} pose={gPose} name="gus6" />
      </>
    ), fg: <g transform={kickS}><Sparks x={sp.x} y={sp.y} k={(tt - tc) / (b ? 0.3 : 0.38)} n={b ? 9 : 14} size={b ? 0.8 : 1} /></g>};
  }
  if (id === 'S7') {
    // 85 mm macro on the breastplate, slow motion: the blade lands and its path curves around the steel, sparks trace
    // the curve, one thin scratch stays; Vik's stretched reflection slides across the metal, worried. Camera travels
    // along the curve with the blade tip.
    const u = EASE.inOut(ramp(tt, 0.35, 2.9));
    const curve = (v: number): [number, number] => [-100 + 200 * v, -150 + 40 * v + 32 * Math.sin(Math.PI * v)]; // across the belly plate, bulging down: nowhere near the beard
    const tip = curve(u);
    const cam0 = frameOnX({x: 0, y: -60, d: 0}, {sx: 0.5 * W, sy: 0.5 * H, scale: 7.0}, {mm: 85, h: 260, N: 2.0, focus: 0});
    const cam = {...cam0, cx: cam0.cx + 0.35 * (tip[0] - curve(0)[0]), hy: cam0.hy};
    const gPose: Pose = {turn: -0.3, eyes: 'open', mouth: 'smirk', armL: {sh: 8, el: 6}, armR: {sh: 8, el: 6}, breathe: breath(tt)};
    const N = 24;
    const pts = Array.from({length: N}, (_, i) => project(cam, ...curve((i / (N - 1)) * u), -10));
    const tp = project(cam, tip[0], tip[1], -10);
    const ang = Math.atan2(curve(Math.min(1, u + 0.02))[1] - tip[1], curve(Math.min(1, u + 0.02))[0] - tip[0]) * 180 / Math.PI;
    return {cam, body: <Cast look="knight" x={0} d={0} pose={gPose} name="gus7" />, fg: (
      <g>
        {u > 0.02 ? <path d={`M ${pts.map((p) => `${p.x} ${p.y}`).join(' L ')}`} stroke="#8C96A3" strokeWidth={3} fill="none" opacity={0.8} /> : null}
        {u > 0.02 ? <path d={`M ${pts.slice(-8).map((p) => `${p.x} ${p.y}`).join(' L ')}`} stroke="#FFE6A0" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.85} style={{mixBlendMode: 'screen'}} /> : null}
        {u > 0.02 && u < 0.99 ? <Sparks x={tp.x} y={tp.y} k={0.25 + 0.2 * ((frame % 4) / 4)} n={10} size={0.7} dir={ang + 180} /> : null}
        <g transform={`translate(${tp.x} ${tp.y}) rotate(${ang + 90}) scale(2.6) translate(0 ${KATANA.blade})`}><Katana /></g>
      </g>
    )};
  }
  if (id === 'S9') {
    // Nik leaps off the hay bale and flips his flag to steel; confetti petals; punch 1.18× on "wins". Feels like the end.
    const wins = L('wins', CUTS.S9, 1);
    const cam0 = frameOnX({x: 60, y: -330, d: 0}, {sx: 0.5 * W, sy: 0.58 * H, scale: 2.0}, {mm: 35, h: 320, N: 2.4, focus: 0});
    const cam = punch(cam0, 1.18, wins - 0.15)(tt);
    const JK: Key[] = [
      K(0, {lift: -96, x: 0, sq: 1, hip: 82, knee: 76, arm: 150}),
      K(0.12, {sq: 0.9, lift: -104, arm: 120}, EASE.out, 0.12), // crouch
      K(0.24, {lift: 120, x: 70, sq: 1.06, hip: 20, knee: 30, arm: 175}, EASE.out, 0.3), // leap
      K(0.62, {lift: 0, x: 140, sq: 1, hip: 0, knee: 0}, EASE.inOut, 0.3), // land on the sand
      K(0.92, {sq: 0.9}, EASE.out, 0.06), K(0.98, {sq: 1}, EASE.aosSoft, 0.2),
    ];
    const ch = (n: string) => channel(JK, n, tt);
    const flip = EASE.inOut(ramp(tt, 0.3, 0.6));
    const pose: Pose = {
      eyes: 'wide', mouth: mouthOf(t, NIK_W, 'AI'), armR: {sh: ch('arm'), el: 10, hand: 'fist', hand2: 'grip'}, armL: {sh: 130 - 20 * flip, el: 20, hand: 'open'},
      legL: {hip: ch('hip'), knee: ch('knee')}, legR: {hip: -ch('hip'), knee: -ch('knee')}, lift: ch('lift'), squash: ch('sq'), headTilt: -10 + 6 * flip, breathe: 1,
    };
    const conf = Array.from({length: 26}).map((_, i) => {
      const x0 = (i * 97) % W, start = 0.35 + (i % 7) * 0.05, k = Math.max(0, tt - start);
      return {x: x0 + 40 * Math.sin(k * 3 + i), y: -60 + k * (420 + (i % 5) * 60), r: (k * (200 + i * 17)) % 360, c: ['#F4B6C8', '#FFDDE6', '#EEA2BA', '#B9C2CC'][i % 4], on: tt > start};
    });
    return {cam, body: (
      <>
        <Prop x={0} d={60} name="bale9"><HayBale /></Prop>
        <Plane d={0} name="nik9"><g transform={`translate(${ch('x')} -150)`}><Lit rimPx={2.5} core={12}><Puppet who="nik" rig="v2" pose={pose} holdR={<g transform="rotate(180)"><DuelFlag t={tt} side={flip} /></g>} /></Lit></g></Plane>
      </>
    ), fg: <g>{conf.filter((c) => c.on).map((c, i) => <rect key={i} x={c.x - 9} y={c.y - 5} width={18} height={10} rx={4} fill={c.c} transform={`rotate(${c.r} ${c.x} ${c.y})`} />)}</g>};
  }
  if (id === 'S10') {
    // "Not yet": hard cut to Vik's face sideways in the sand; the first 10 frames are still except the eyebrow rising.
    // "smarter move": his eyes slide to Gus's breastplate; travel 0.6 s from his eyes to the shining plate, warm glint.
    const smart = L('smarter', CUTS.S10);
    const browK = EASE.out(ramp(tt, 0.05, 0.32));
    const lookK = sm(tt, smart - 0.15, smart + 0.1);
    const camA = frameOnX({x: 0, y: -60, d: 0}, {sx: 0.62 * W, sy: 0.5 * H, scale: 4.3}, {mm: 50, h: 80, N: 2.0, focus: 0});
    const camP = {...camA, D: camA.D / 1.08};
    const camB = frameOnX({x: 420, y: -110, d: 200}, {sx: 0.5 * W, sy: 0.5 * H, scale: 3.4}, {mm: 50, h: 80, N: 2.0, focus: 0});
    const cam = travel(travel(camA, camP, 0.4, 1.6)(tt), camB, smart, 0.6)(tt);
    const hc = headCenter('vik');
    const vPose: Pose = {turn: 0.2, eyes: 'half', lidL: 0.5, lidR: lerp(0.45, 0.2, browK), browR: {lift: lerp(-0.02, 0.34, browK), tilt: -6}, browL: {lift: -0.02, tilt: -10}, mouth: tt > 0.6 ? 'smirk' : 'rest', look: [lerp(0, 0.15, lookK), lerp(-0.1, 1, lookK)], lid: blinkLid(frame, [Math.round((CUTS.S10 + 1.6) * FPS) / FPS]), hairSway: kickAt(tt, 0.05, 1) * 6};
    const gl = project(cam, 420 - 20, -120, 200);
    return {cam, body: (
      <>
        <Plane d={0} name="vik10"><g transform={`translate(0 0) rotate(-88) translate(${-hc[0]} ${-hc[1] - 50})`}><Lit rimPx={3} core={14}><Dressed look="samurai" pose={vPose} /></Lit></g></Plane>
        <Cast look="knight" x={420} d={200} pose={{turn: -0.4, eyes: 'open', mouth: 'smirk', breathe: breath(tt), lid: blinkLid(frame, [Math.round((CUTS.S10 + 3.6) * FPS) / FPS])}} name="gus10" />
      </>
    ), fg: <Star x={gl.x} y={gl.y} k={(tt - smart - 0.5) / 0.6} s={2.2} />};
  }
  if (id === 'S11') {
    // tight on the falling cloth, reveal 1.8×: the cloth drops off the middle stand (a European breastplate with samurai
    // shoulder guards and skirt plates); Vik steps in front of it, delighted, holding Gus's breastplate to his chest.
    const tight = frameOnX({x: 0, y: -330, d: 400}, {sx: 0.5 * W, sy: 0.45 * H, scale: 2.2}, {mm: 28, h: 360, N: 4, focus: 0});
    const cam = travel(tight, {...tight, cx: -70, D: tight.D * 1.8}, 0.45, 0.7)(tt);
    const drop = EASE.inOut(ramp(tt, 0.05, 0.45));
    const stepK = sm(tt, 0.7, 1.25);
    const vx = lerp(-480, -150, stepK);
    const vPose: Pose = {
      ...vikIdle, turn: lerp(1.0, 0.3, stepK), eyes: 'wide', mouth: tt > 1.0 ? 'AI' : 'smirk', browL: {lift: 0.3, tilt: 8}, browR: {lift: 0.3, tilt: 8}, lean: -3 * stepK,
      armL: {target: [-50, -320], hand: 'fist', hand2: 'grip'}, armR: {target: [50, -320], hand: 'fist', hand2: 'grip'},
      legL: {hip: 0, knee: 0, foot: [lerp(-60, 0, stepK) + (-620 - vx) * (1 - stepK) * 0 - 60 * (1 - stepK), -24 * Math.sin(Math.PI * ramp(tt, 0.7, 1.0))]}, legR: {hip: 0, knee: 0, foot: [60, -24 * Math.sin(Math.PI * ramp(tt, 0.95, 1.25))]},
      hairSway: quiff((x) => lerp(-480, -150, sm(x, 0.7, 1.25)) * 0.05, tt), lid: blinkLid(frame, [Math.round((CUTS.S11 + 1.7) * FPS) / FPS]),
    };
    return {cam, body: (
      <>
        <Prop x={0} d={420} name="platform"><path d="M -900 0 L 900 0 L 860 -70 L -860 -70 Z" fill="#8E5735" /></Prop>
        {[-560, 0, 560].map((x, i) => <Prop key={i} x={x} d={400} name={`stand${i}`}><g transform="translate(0 -70)">{i === 1 ? <NanbanArmour /> : <SamuraiArmourStand />}</g></Prop>)}
        <Prop x={0} d={398} name="cloth">
          <g transform="translate(0 -70)">
            {drop < 1 ? <path d={`M -235 ${-440 * (1 - drop)} Q 0 ${-470 * (1 - drop) - 10} 235 ${-440 * (1 - drop)} L ${245 + 30 * drop} 0 Q 0 ${16} ${-245 - 30 * drop} 0 Z`} fill="#B63A33" /> : null}
            <ellipse cx={0} cy={-6} rx={180 + 110 * drop} ry={8 + 26 * drop} fill="#9C2F2A" opacity={drop} />
          </g>
        </Prop>
        <Cast look="samurai" x={vx} d={300} pose={vPose} name="vik11"><g transform="translate(0 -300) scale(0.9)"><KnightPlateProp /></g></Cast>
      </>
    )};
  }
  if (id === 'S12') {
    // Vik crammed into Gus's short, wide armour: arms stuck out, helmet jammed low. He tries one step and only his feet
    // move; a rivet pops off. Camera locked: the joke is the stillness.
    const cam = frameOnX({x: 0, y: -260, d: 0}, {sx: 0.5 * W, sy: 0.46 * H, scale: 1.84}, {mm: 35, h: 300, N: 3.2, focus: 0});
    const stepK = ramp(tt, 0.55, 0.95);
    const rivetAt = 1.05;
    const rk = Math.max(0, tt - rivetAt);
    const strain = kickAt(tt, rivetAt, 1);
    const vPose: Pose = {
      turn: 0, eyes: 'wide', mouth: mouthOf(t, VIK_W, 'grimace'), browL: {lift: 0.2, tilt: 10}, browR: {lift: 0.2, tilt: 10}, armL: {sh: 72 + 2 * strain, el: 4, hand: 'open'}, armR: {sh: 72 + 2 * strain, el: 4, hand: 'open'}, flatHair: 1, squash: 0.98,
      legL: {hip: 0, knee: 0, foot: [-40, 0]}, legR: {hip: 0, knee: 0, foot: [40 + 26 * EASE.inOut(stepK), -22 * Math.sin(Math.PI * stepK)]}, breathe: breath(tt), lid: blinkLid(frame, [Math.round((CUTS.S12 + 1.5) * FPS) / FPS]),
    };
    const rv = project(cam, 60 + 200 * rk, -430 - 520 * rk + 1300 * rk * rk, 0);
    return {cam, body: <><Dressing t={t} /><Cast look="vik-in-plate" x={0} d={0} pose={vPose} tight={1} name="vik12" /></>, fg: tt > rivetAt && rk < 0.8 ? <circle cx={rv.x} cy={rv.y} r={12} fill="#DCE3EA" stroke="#6E7884" strokeWidth={3} /> : null};
  }
  if (id === 'S13') {
    // Gus (in his shawl) has climbed onto the hay bale; Vik bows stiffly, Gus lifts the helmet off: the quiff is pressed
    // flat in the helmet's shape. On "Flat" one strand springs up, then drops. Vik: flat mouth, half-lidded stare.
    const flat = L('flat', CUTS.S13);
    const cam = frameOnX({x: 120, y: -380, d: 0}, {sx: 0.5 * W, sy: 0.45 * H, scale: 2.05}, {mm: 50, h: 360, N: 2.0, focus: 0});
    const GX = 230, BALE = 170;
    const bow = sm(tt, 0, 0.3) * (1 - sm(tt, 0.7, 1.1));
    const vPose: Pose = {turn: 0.05, eyes: 'half', lidL: 0.6, lidR: 0.6, mouth: 'MBP', look: [0, 0], lean: 16 * bow, pelvis: [0, 40 * bow], breathe: breath(tt), lid: blinkLid(frame, [Math.round((CUTS.S13 + 1.9) * FPS) / FPS])};
    const hc = headCenter('vik');
    const onHead = fromSpine('vik', vPose, [hc[0], hc[1] + SPEC.vik.headR * 0.35]);
    const GK: Key[] = [K(0, {r: 0, sq: 1}), K(0.0, {r: 1}, EASE.inOut, 0.42), K(0.44, {sq: 0.94}, EASE.out, 0.1), K(0.56, {sq: 1}, EASE.aosSoft, 0.25)];
    const gPose: Pose = {turn: -0.9, eyes: 'open', mouth: 'smirk', look: [-0.5, -0.2], lift: BALE, squash: channel(GK, 'sq', tt), breathe: breath(tt), lid: blinkLid(frame, [Math.round((CUTS.S13 + 1.4) * FPS) / FPS]), legL: {hip: 0, knee: 0, foot: [-24, -BALE]}, legR: {hip: 0, knee: 0, foot: [22, -BALE]}};
    const grabbed = tt > 0.42;
    const carry = sm(tt, 0.46, 0.95);
    const held: P = [GX - 70, -BALE - 120];
    const helm: P = grabbed ? [lerp(onHead[0], held[0], carry), lerp(onHead[1], held[1], carry) - 30 * Math.sin(Math.PI * carry)] : onHead;
    const hs = toSpine('gus', gPose, [helm[0] - GX, helm[1] + 30]);
    const r = channel(GK, 'r', tt);
    const reachIn = (p: P, sh: P): P => { const dx = p[0] - sh[0], dy = p[1] - sh[1], d = Math.hypot(dx, dy); return d <= 90 ? p : [sh[0] + dx * 90 / d, sh[1] + dy * 90 / d]; };
    const polar = (from: P, to: P, sh: P, k: number): P => { // swing on an arc around the shoulder, never through it
      const a0 = Math.atan2(from[1] - sh[1], from[0] - sh[0]), a1 = Math.atan2(to[1] - sh[1], to[0] - sh[0]);
      let da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
      const r0 = Math.hypot(from[0] - sh[0], from[1] - sh[1]), r1 = Math.hypot(to[0] - sh[0], to[1] - sh[1]);
      const a = a0 + da * k, rr = lerp(r0, r1, k);
      return [sh[0] + Math.cos(a) * rr, sh[1] + Math.sin(a) * rr];
    };
    const tL = reachIn(polar([-50, -85], [hs[0] - 34, hs[1]], [-32, -168], r), [-32, -168]);
    const tR = reachIn(polar([45, -85], [hs[0] + 34, hs[1]], [32, -168], r), [32, -168]);
    gPose.armL = {target: tL, pole: [-1, 0.3], hand: grabbed ? 'fist' : 'open', hand2: 'grip'};
    gPose.armR = {target: tR, pole: [1, 0.3], hand: grabbed ? 'fist' : 'open', hand2: 'grip'};
    const spring = tt > flat ? Math.max(0, Math.sin(Math.PI * ramp(tt, flat, flat + 0.35))) : 0;
    vPose.flatHair = grabbed ? 1 - 0.45 * spring : 1;
    return {cam, body: (
      <>
        <Prop x={GX} d={10} name="bale13"><HayBale /></Prop>
        <Cast look="vik-in-plate" tight={1} headwear={grabbed ? <g /> : undefined} x={0} d={0} pose={vPose} name="vik13" />
        <Cast look="gus" x={GX} d={0} pose={gPose} name="gus13" shadow={false} />
        {grabbed ? <Prop x={helm[0]} d={-2} name="helm13"><g transform={`translate(0 ${helm[1]}) rotate(${-20 * carry})`}><KnightHelmet who="vik" /></g></Prop> : null}
      </>
    )};
  }
  return {cam: S1cam, body: null};
};
// Gus's breastplate held as a prop (S11)
const KnightPlateProp: React.FC = () => (
  <g><path d="M -70 -90 Q 0 -100 70 -90 Q 86 -10 62 70 Q 0 86 -62 70 Q -86 -10 -70 -90 Z" fill="#B9C2CC" /><path d="M -12 -80 Q -20 0 -10 64" stroke="#EEF3F8" strokeWidth={12} strokeLinecap="round" fill="none" /></g>
);
const nikStage = (x: number, d: number, side: number, t = 0) => (
  <>
    <Prop x={x} d={d + 2400} name="baleN"><HayBale /></Prop>
    <Plane d={d + 2390} name="nikN"><g transform={`translate(${x} -150)`}><Lit rimPx={2} core={10}><Puppet who="nik" rig="v2" pose={{eyes: 'wide', mouth: 'AI', armR: {sh: 160 - 30 * Math.sin(Math.PI * Math.min(1, Math.max(0, side))), el: 10, hand: 'fist', hand2: 'grip'}, legL: {hip: 82, knee: 76}, legR: {hip: -82, knee: -76}, lift: -96}} holdR={<g transform="rotate(180)"><DuelFlag t={t} side={side} /></g>} /></Lit></g></Plane>
  </>
);

// ---------- cards ----------
const Card: React.FC<{t: number; at: number; until: number; label?: string; word: string; y: number; size?: number}> = ({t, at, until, label, word, y, size = 64}) => {
  if (t < at || t >= until) return null;
  const k = at <= 0 ? 1 : Math.min(1, (t - at) / 0.3);
  const p = 1 - Math.pow(1 - k, 3) + Math.sin(k * Math.PI) * 0.12;
  return (
    <div style={{position: 'absolute', left: 0, width: '100%', top: `${y * 100}%`, display: 'flex', justifyContent: 'center', fontFamily: FONT}}>
      <div style={{transform: `translateY(-50%) scale(${at <= 0 ? 1 : p}) rotate(-1.5deg)`, background: `linear-gradient(170deg, ${TC.indigo} 0%, ${TC.indigoDeep} 100%)`, border: `8px solid ${TC.accent}`, borderRadius: 26, padding: '12px 34px 6px', textAlign: 'center', boxShadow: `0 9px 0 ${TC.ink}, 0 18px 40px rgba(20,16,60,0.45)`}}>
        {label ? <div style={{color: TC.accent, fontWeight: 800, fontSize: 34, letterSpacing: 5, textTransform: 'uppercase', lineHeight: 1}}>{label}</div> : null}
        <div style={{color: TC.white, fontWeight: 800, fontSize: size, lineHeight: 1.05, whiteSpace: 'pre'}}>{word}</div>
      </div>
    </div>
  );
};

// captions at 78 % (74–82 % band), clear of faces in every shot of this Short
const captionY = () => FRAME.caption;
export const Sam14: React.FC = () => {
  useFontsReady();
  const f = useCurrentFrame();
  const t = f / FPS;
  const id = shotAt(t);
  const tt = t - CUTS[id];
  const silent = Boolean((getInputProps() as {silent?: boolean}).silent);
  return (
    <AbsoluteFill style={{background: '#3A4F7A'}}>
      <Scene id={id} t={t} tt={id === 'S14' ? tt - (END14 - CUTS.S14) : tt} frame={f} />
      <Grade script={{...SCRIPT_GOLDEN, warm: 'rgba(255,186,98,0.07)'}} frame={id === 'S14' ? f - FRAMES14 : f} grain={0.022} edge={0.8} />
      <Card t={t} at={0} until={CUTS.S2} word={'SAMURAI vs KNIGHT'} y={0.12} size={70} />
      <Card t={t} at={T('betting')} until={CUTS.S3} label="The bet" word="VIK'S HAIR" y={0.12} />
      {id === 'S7' ? <div style={{position: 'absolute', left: 40, top: '88%', fontFamily: FONT, fontWeight: 800, fontSize: 40, color: '#FFFFFF', letterSpacing: 4, textShadow: '0 3px 0 #1C1838'}}>CURVED STEEL</div> : null}
      <Card t={t} at={CUTS.S11 + 0.4} until={CUTS.S12} word={'NANBAN ARMOUR\nJAPAN, c. 1600'} y={0.12} size={54} />
      <Captions words={WORDS14} size={68} placeAt={() => captionY()} />
      {silent ? null : <Audio src={staticFile('vo/14-samurai-knight.mp3')} />}
    </AbsoluteFill>
  );
};
export const _unused14 = {ellipseD, circleD, KATANA, dAt, travel, END14, Arm: null as unknown as Arm};
