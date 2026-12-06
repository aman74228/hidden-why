// Short #11 — What If the Moon Fell? (flat geo v3 engine, night regrade of the v3 backyard).
// One component, 19 shots (plan11.ts). Layers per frame: sky (+ring, +far Moon) / ground + far set /
// main (lights, props, cast) / screen overlays (tape, tags) / grade / cards / captions.
import React from 'react';
import {AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from '../../overlays/Captions';
import {useFontsReady} from '../../overlays/fonts';
import {C, FONT} from '../../theme';
import {GeoGrill, GeoTable} from '../../flatgeo/geoprops';
import {lipSync} from '../../flatgeo/lipsync';
import {Mouth, Pose, Puppet, SPEC, handPos, headCenter} from '../../flatgeo/Rig';
import {FlatDefs, ShapeRimCtx, Who} from '../../flatgeo/style';
import {Cam3, H, W, blurAt, project, scaleAt} from '../camera';
import {Grade} from '../grade';
import {FgGrass, Ground, GroundLookCtx, GroundPatches, NIGHT_LAWN, Tufts} from '../ground';
import {CastShadow, Dust, Glow, GodRays, LightDefs, Lit} from '../light';
import {EASE, FPS, blinkLid, lag} from '../motion';
import {
  BENCH_TOP, Birdbath, Cloth, DeskGlobe, FloodWater, GardenBench, GardenSteps, HouseRoof, Moon, MoonPieces, RingBand,
  STEP, SandBall, Slipper, Tag, Tape, TapeReel, Telescope, TideStick, ToySaturn, Workbench,
} from '../props11';
import {BulbDefs, DEPTH, Fence, Hedge, Lights, Mountains, NIGHT, SetLookCtx, Sky, Trees} from '../sets/Backyard3D';
import {Plane, Stage, Sun} from '../Stage';
import {
  BALL10, CUTS, HOLD, MOON_LIGHT, MoonS, POS11, S12_SNAP, S16_RACK, S4_BEATS, SCOPE_S, SHOTS11, STICK_H, Shot11, T, TE,
  WORDS11, beadsAt, beatK, shot11At,
} from './plan11';

export {FRAMES11, SECONDS11} from './plan11';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ramp = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const sm = (t: number, a: number, b: number) => EASE.inOut(ramp(t, a, b));
// anticipation (dip) → overshoot → settle, 0..1 driver for an action at `at`
const aos = (t: number, at: number, dur = 0.35) => EASE.aos(ramp(t, at - 0.08, at - 0.08 + dur));
const twos = (t: number) => Math.floor(t * 15) / 15;

// night colours that should still get the soft key gradient (FlatDefs only builds gradients for listed colours)
const NIGHT_EXTRA = [NIGHT.fence, NIGHT.hedge, NIGHT.post];

const keyRim = (id: string, dx: number) => (
  <filter id={id} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
    <feOffset in="SourceAlpha" dx={dx} dy={3} result="o" />
    <feComposite in="SourceAlpha" in2="o" operator="out" result="e" />
    <feGaussianBlur in="e" stdDeviation={2.2} result="b" />
    <feFlood floodColor="#FFB867" floodOpacity={0.8} />
    <feComposite in2="b" operator="in" result="rim" />
    <feOffset in="SourceAlpha" dx={dx * 6.5} dy={0} result="o2" />
    <feComposite in="SourceAlpha" in2="o2" operator="out" result="e2" />
    <feGaussianBlur in="e2" stdDeviation={26} result="b2" />
    <feComposite in="b2" in2="SourceAlpha" operator="in" result="w2" />
    <feFlood floodColor="#FFB060" floodOpacity={0.28} />
    <feComposite in2="w2" operator="in" result="wash" />
    <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="wash" /><feMergeNode in="rim" /></feMerge>
  </filter>
);
const NightDefs: React.FC = () => (
  <defs>
    <filter id="night11" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="0.8 0 0 0 0.015  0 0.8 0 0 0.025  0 0 0.9 0 0.07  0 0 0 1 0" />
    </filter>
    {/* close-ups: less night darkening, so the warm key + moon rim carry the shape */}
    <filter id="night11cu" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="0.94 0 0 0 0.01  0 0.9 0 0 0.015  0 0 0.95 0 0.05  0 0 0 1 0" />
    </filter>
    {/* warm string-light key: soft warm edge + wash on the key side (R = from frame right) */}
    {keyRim('warmkeyR', -9)}
    {keyRim('warmkeyL', 9)}
  </defs>
);

const Character: React.FC<{who: Who; x: number; d: number; pose: Pose; name: string; cu?: boolean; keySide?: 'L' | 'R'; mid?: React.ReactNode; holdR?: React.ReactNode; holdL?: React.ReactNode; children?: React.ReactNode; opacity?: number; blur?: number}> = ({
  who, x, d, pose, name, cu, keySide, mid, holdR, holdL, children, opacity, blur,
}) => {
  const shawl = who === 'gus';
  return (
    <Plane d={d} name={name} haze={0} opacity={opacity} blur={blur}>
      <g transform={`translate(${x} 0)`}>
        <CastShadow><Puppet who={who} pose={pose} shadow={false} shawl={shawl} holdR={holdR} holdL={holdL} /></CastShadow>
        <g filter={cu ? 'url(#night11cu)' : 'url(#night11)'}>
          <g filter={keySide ? `url(#warmkey${keySide})` : undefined}>
            <Lit rimPx={cu ? 5 : 2.5} core={14}><Puppet who={who} pose={pose} shawl={shawl} holdR={holdR} holdL={holdL} mid={mid} /></Lit>
          </g>
        </g>
        {children}
      </g>
    </Plane>
  );
};

// out-of-focus string-light bulbs behind a close-up (screen space)
const BOKEH_C = ['#FFD27A', '#FFB45C', '#9FE0D8', '#F7A8B8', '#FFF1C8', '#FFC870'];
const Bokeh: React.FC<{t: number; id: string; y0?: number; o?: number}> = ({t, id, y0 = 170, o = 1}) => {
  const rnd = (i: number) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
  return (
    <g style={{mixBlendMode: 'screen'}} opacity={o}>
      <defs><filter id={`${id}-bk`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={5} /></filter></defs>
      <g filter={`url(#${id}-bk)`}>
        {Array.from({length: 18}).map((_, i) => {
          const row = i % 2, u = (i >> 1) / 8;
          const x = -40 + u * 1160 + rnd(i) * 30 + Math.sin(t * 0.4 + i) * 4;
          const y = y0 + (row ? 160 : 0) + Math.sin(u * Math.PI) * (row ? 150 : 110) + rnd(i + 9) * 24;
          const r = (row ? 34 : 24) + rnd(i + 3) * 14;
          const tw = 0.75 + 0.25 * Math.sin(t * 1.1 + i * 1.7);
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={r * 2.2} fill={BOKEH_C[i % BOKEH_C.length]} opacity={0.12 * tw} />
              <circle cx={x} cy={y} r={r} fill={BOKEH_C[i % BOKEH_C.length]} opacity={0.62 * tw} />
            </g>
          );
        })}
      </g>
    </g>
  );
};

// sky ring (screen space): ellipse below the horizon, upper arc visible
const RING = {dx: 560, dy: 180, rx: 1400, ry: 1250, tilt: -14};
const ringTiltAt = (X: number, cx: number, cy: number) => {
  const th = (RING.tilt * Math.PI) / 180;
  let best = {e: 1e9, ang: RING.tilt};
  for (let i = 0; i <= 720; i++) {
    const a = Math.PI + (i / 720) * Math.PI;
    const px = cx + RING.rx * Math.cos(a) * Math.cos(th) - RING.ry * Math.sin(a) * Math.sin(th);
    const e = Math.abs(px - X);
    if (e < best.e) {
      const dx = -RING.rx * Math.sin(a) * Math.cos(th) - RING.ry * Math.cos(a) * Math.sin(th);
      const dy = -RING.rx * Math.sin(a) * Math.sin(th) + RING.ry * Math.cos(a) * Math.cos(th);
      best = {e, ang: (Math.atan2(dy, dx) * 180) / Math.PI};
    }
  }
  return best.ang;
};

// ---------- acting ----------
const byVoice = (v: string, from: number, to: number) => WORDS11.filter((w) => w.voice?.toLowerCase().startsWith(v) && w.start >= from - 0.01 && w.start < to);
const NIK_W = byVoice('nik', 0, 2.2);
const VIK_W = WORDS11.filter((w) => w.voice?.toLowerCase().startsWith('vik'));
const mouthOf = (t: number, words: typeof WORDS11, idle: Mouth) => lipSync(twos(t), words, idle) ?? idle;

const nikPose = (id: string, t: number, frame: number): Pose => {
  if (id === 'S1' || id === 'S17') {
    // the pull: the cowlick tugs up toward the Moon (spring settle)
    const tug = id === 'S1' ? -22 * sm(t, 0.2, 1.4) + lag((tt) => -22 * sm(tt, 0.2, 1.4), t, {k: 90, c: 5}) * 2 : -6 * sm(t, CUTS.S17, CUTS.S17 + 2.5);
    return {
      eyes: 'wide', mouth: id === 'S1' ? mouthOf(t, NIK_W, 'O') : 'O', look: [0.35, -0.9], headTilt: -10, headNod: -4,
      browL: {lift: 0.24, tilt: 8}, browR: {lift: 0.24, tilt: 8}, lid: blinkLid(frame, [1.6, 50.2]),
      armR: {sh: 162, el: 8, hand: 'point'}, armL: {target: [-14, -120], hand: 'open', elbowDown: true},
      turn: 0.25, headTurn: 0.35, lean: -3, spine: -3, hairSway: tug + Math.sin(t * 9) * 2 * sm(t, 0.3, 0.8),
    };
  }
  if (id === 'S5') return {eyes: 'wide', mouth: 'O', look: [0.9, 0.2], turn: 0.9, headTurn: 1.0, headTilt: 4, armL: {sh: 10, el: 10}, armR: {sh: 10, el: 10}};
  if (id === 'S16') {
    const tip = 8 + 3 * Math.sin(t * 5);
    return {eyes: 'wide', mouth: 'E', look: [0.5, -0.9], headTilt: -12, turn: 0.35, headTurn: 0.45, lift: tip, lean: -2,
      browL: {lift: 0.28, tilt: 6}, browR: {lift: 0.28, tilt: 6}, lid: blinkLid(frame, [47.2]),
      armL: {sh: 18, el: 30, hand: 'open'}, armR: {target: [62, -150], hand: 'open', elbowDown: true}};
  }
  return {eyes: 'wide', mouth: 'O', armL: {sh: 10, el: 10}, armR: {sh: 10, el: 10}};
};

const VHC = headCenter('vik');
const vikPose = (id: string, t: number, frame: number): Pose => {
  const lid = blinkLid(frame, [2.6, 17.4, 37.2, 46.6]);
  const tieLag = (drive: (tt: number) => number) => -lag(drive, t, {k: 45, c: 3.5}) * 2.2;
  if (id === 'S2') {
    // arms crossed → "Easy" chin up, brow → "smashes" fist into flat palm → "flat" palm presses down
    const easy = aos(t, T('easy'));
    const unc = sm(t, T('smashes') - 0.3, T('smashes') - 0.12); // uncross
    const wind = sm(t, T('smashes') - 0.25, T('smashes') - 0.13) * (1 - sm(t, T('smashes') - 0.13, T('smashes') + 0.02));
    const hit = EASE.aos(ramp(t, T('smashes') - 0.13, T('smashes') + 0.2));
    const press = sm(t, T('flat') - 0.05, T('flat') + 0.25);
    const crossL: [number, number] = [38, -292], crossR: [number, number] = [-40, -300];
    const palm: [number, number] = [-14, -262 + 26 * press];
    const fistBack: [number, number] = [78, -350];
    const fistHit: [number, number] = [-6, -282 + 26 * press];
    const fist: [number, number] = wind > 0.01 && hit < 0.2 ? [lerp(crossR[0], fistBack[0], wind), lerp(crossR[1], fistBack[1], wind)] : [lerp(fistBack[0], fistHit[0], hit), lerp(fistBack[1], fistHit[1], hit)];
    const body = (tt: number) => sm(tt, T('smashes') - 0.13, T('smashes') + 0.1) * 10 - sm(tt, T('flat'), T('flat') + 0.3) * 4;
    return {
      eyes: 'half', lidL: 0.62, lidR: 0.36, lid, mouth: mouthOf(t, VIK_W, 'smirk'), look: [-0.1, 0.15],
      headTilt: -6 * easy + 2, headNod: -4 * easy + 3 * hit * (1 - press), browR: {lift: 0.1 + 0.18 * easy, tilt: -4}, browL: {lift: -0.04, tilt: -12},
      turn: 0.15, headTurn: 0.1, lean: -1 + 2 * hit, spine: 2 * hit,
      armL: {target: unc > 0 ? [lerp(crossL[0], palm[0], unc), lerp(crossL[1], palm[1], unc)] : crossL, hand: unc > 0.5 ? 'open' : 'fist', elbowDown: true},
      armR: {target: unc > 0 ? fist : crossR, hand: 'fist', elbowDown: true},
      tieSway: tieLag(body), coatSway: -lag(body, t, {k: 90, c: 8}) * 1.2,
    };
  }
  if (id === 'S3') return {eyes: 'half', mouth: 'smirk', armL: {sh: 10, el: 10}, armR: {target: [250 + 12 * Math.sin(Math.min(1, ramp(t, 6.15, 6.55)) * Math.PI) - 0, -432 + 16 * Math.sin(Math.min(1, ramp(t, 6.15, 6.55)) * Math.PI)], hand: 'open', elbowDown: true}};
  if (id === 'S7') {
    const point = sm(t, T('told') - 0.15, T('told') + 0.15) * (1 - sm(t, T('any') - 0.25, T('any') - 0.05));
    const ears = sm(t, T('any') - 0.2, T('any') + 0.05);
    const boom = aos(t, T('boom'), 0.3);
    const body = (tt: number) => sm(tt, T('boom') - 0.08, T('boom') + 0.1) * 12 * (1 - sm(tt, T('boom') + 0.4, T('boom') + 0.9));
    const earL: [number, number] = [VHC[0] - 60, VHC[1] + 6], earR: [number, number] = [VHC[0] + 60, VHC[1] + 6];
    return {
      eyes: ears > 0.5 ? 'squeeze' : 'half', lidL: ears > 0.5 ? undefined : 0.62, lidR: ears > 0.5 ? undefined : 0.4, lid,
      mouth: t >= T('boom') && t < TE('boom') ? 'AI' : mouthOf(t, VIK_W, 'smirk'), look: point > 0.5 ? [0.3, -0.9] : [0, 0.1],
      headTilt: -8 * point + 3 * ears, shrug: 10 * ears, browR: {lift: 0.2, tilt: -4}, browL: {lift: -0.05, tilt: -12},
      squash: 1 + 0.025 * boom,
      armR: ears > 0 ? {target: [lerp(30, earR[0], ears), lerp(-300, earR[1], ears)], hand: 'open', elbowDown: false} : {sh: lerp(12, 168, point), el: lerp(10, 6, point), hand: point > 0.3 ? 'point' : 'open'},
      armL: ears > 0 ? {target: [lerp(-40, earL[0], ears), lerp(-300, earL[1], ears)], hand: 'open', elbowDown: false} : {target: [38, -292], hand: 'fist', elbowDown: true},
      tieSway: tieLag(body), coatSway: -lag(body, t, {k: 90, c: 8}),
    };
  }
  if (id === 'S13') {
    const fine = sm(t, T('fine') - 0.1, T('fine') + 0.3) * (1 - sm(t, T('then') - 0.25, T('then')));
    const shock = aos(t, T('then') - 0.05, 0.4);
    const crush = sm(t, T('crush') - 0.1, T('crush') + 0.2);
    const head: [number, number] = [VHC[0], VHC[1] - 70];
    const body = (tt: number) => sm(tt, T('then') - 0.1, T('then') + 0.2) * 14 + sm(tt, T('crush') - 0.1, T('crush') + 0.2) * 8;
    return {
      eyes: shock > 0.3 ? 'wide' : 'half', lidL: shock > 0.3 ? undefined : 0.55, lidR: shock > 0.3 ? undefined : 0.55, lid,
      mouth: mouthOf(t, VIK_W, shock > 0.3 ? 'grimace' : 'frown'), look: shock > 0.3 ? [0.2, -0.8] : [-0.3, 0.3],
      shrug: 12 * fine + 6 * shock, headTilt: 6 * fine - 4 * shock, squash: 1 - 0.07 * shock - 0.03 * crush, lean: -2 * shock,
      browL: {lift: shock > 0.3 ? 0.3 : -0.08, tilt: shock > 0.3 ? 10 : -6}, browR: {lift: shock > 0.3 ? 0.3 : -0.08, tilt: shock > 0.3 ? 10 : -6},
      armL: shock > 0.05 ? {target: [lerp(-20, head[0] + 46, shock), lerp(-300, head[1] - 10, shock)], hand: 'open', elbowDown: false} : {sh: 14 + 10 * fine, el: 30, hand: 'open'},
      armR: shock > 0.05 ? {target: [lerp(20, head[0] - 46, shock), lerp(-300, head[1] - 24, shock)], hand: 'open', elbowDown: false} : {sh: 14 + 10 * fine, el: 30, hand: 'open'},
      tieSway: tieLag(body) - 18 * shock, coatSway: -lag(body, t, {k: 90, c: 8}),
    };
  }
  if (id === 'S16') {
    const slump = sm(t, S16_RACK + 0.1, S16_RACK + 0.55);
    return {eyes: 'half', lidL: 0.4, lidR: 0.4, lid, mouth: slump > 0.3 ? 'frown' : 'smirk', look: [-0.3, 0.2 + 0.6 * slump],
      headTilt: 4 + 8 * slump, headNod: 10 * slump, lean: 3 * slump, spine: 8 * slump, squash: 1 - 0.03 * slump, shrug: -6 * slump,
      browL: {lift: 0.1 * slump, tilt: -14 * slump}, browR: {lift: 0.1 * slump, tilt: -14 * slump}, turn: -0.3, headTurn: -0.35,
      armL: {sh: 6, el: 6, hand: 'open'}, armR: {sh: 6, el: 6, hand: 'open'}, tieSway: 6 * slump};
  }
  return {eyes: 'half', mouth: 'smirk', armL: {sh: 10, el: 10}, armR: {sh: 10, el: 10}};
};

// Gus (never speaks). S9: both hands on the ball; the NEAR hand (toward the globe, screen-left) pulls
// twice as far as the FAR hand. S10: ball held up at eye level, fingertips at its sides.
export const BALL9 = {x: -8, y: -126, r: 46};
const pull9 = (t: number) => sm(t, T('pulls', 1) - 0.1, T('pulls', 1) + 0.5);
const gusPose = (id: string, t: number, frame: number): Pose => {
  const lid = blinkLid(frame, [21.0, 24.6, 28.3, 45.1, 47.0]);
  if (id === 'S8') {
    const nod = Math.sin(clamp01(ramp(t, 20.0, 20.9)) * Math.PI) * 5;
    const reach = sm(t, T('picks') - 0.2, T('picks') + 0.15);
    const lift = aos(t, T('ball') - 0.2, 0.5);
    const pull = sm(t, T('pulls') - 0.05, T('pulls') + 0.6);
    const y = lerp(BENCH_TOP - 40 + (POS11.bench.d - POS11.gus.d) * 0, -128, lift);
    const bx = lerp(0, -8, lift);
    const sep = 8 * pull;
    return {eyes: 'open', mouth: 'smirk', lid, look: [0, 0.8 - 0.4 * lift], headNod: nod + 4 - 6 * lift, headTilt: -4,
      squash: 1 - 0.03 * Math.sin(clamp01(ramp(t, T('ball') - 0.3, T('ball'))) * Math.PI), spine: 6 * reach * (1 - lift),
      armL: {target: [bx - 64 - sep * 2, y + 6], hand: 'open', elbowDown: true}, armR: {target: [bx + 58 + sep, y + 8], hand: 'open', elbowDown: true}};
  }
  if (id === 'S9') {
    const p = pull9(t);
    const tug = Math.sin(t * Math.PI * 2 * 1.2) * 1.5 * p;
    return {eyes: 'open', mouth: 'smirk', lid, look: [-0.35 * p, 0.8], headTilt: -6, headNod: 3, lean: 2 - 2 * p, spine: 2,
      armL: {target: [BALL9.x - BALL9.r - 18 - 24 * p - tug, BALL9.y + 4], hand: 'open', elbowDown: true},
      armR: {target: [BALL9.x + BALL9.r + 12 + 12 * p, BALL9.y + 8], hand: 'open', elbowDown: true}};
  }
  if (id === 'S10') {
    const st = sm(t, T('stretches') - 0.05, T('stretches') + 0.6);
    return {eyes: 'open', mouth: 'smirk', lid, look: [-0.3, 0], headNod: 2,
      armL: {target: [BALL10.x - BALL10.r - 22 - 24 * st, BALL10.y + 8], hand: 'open', elbowDown: true},
      armR: {target: [BALL10.x + BALL10.r + 20 + 12 * st, BALL10.y + 10], hand: 'open', elbowDown: true}};
  }
  if (id === 'S15') return {eyes: 'open', mouth: 'smirk', lid, look: [-0.6, 0.4], headTilt: -4, lean: 3, spine: 6, armL: {target: [POS11.saturn.x - POS11.gusTable.x + 12, -188], hand: 'point', elbowDown: true}, armR: {sh: 12, el: 24, hand: 'open'}};
  if (id === 'S16') return {eyes: 'shut', mouth: 'smirk', turn: 0.95, headTurn: 1.0, headTilt: -10, headNod: 2, lean: 3, spine: 8,
    armL: {target: [128, -226], hand: 'fist', elbowDown: true}, armR: {target: [84, -214], hand: 'fist', elbowDown: true}};
  return {eyes: 'open', mouth: 'rest', armL: {sh: 10, el: 10}, armR: {sh: 10, el: 10}};
};

// ---------- the set ----------
const SetLayers: React.FC<{t: number; cam: Cam3; sun: Sun; id: string; shot: Shot11; children: React.ReactNode; sid: string}> = ({t, cam, sun, id, children, sid}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, filter: 'contrast(1.08)'}}>
    <FlatDefs extra={NIGHT_EXTRA} />
    <NightDefs />
    <ShapeRimCtx.Provider value={false}>
      <SetLookCtx.Provider value={NIGHT}>
        <GroundLookCtx.Provider value={NIGHT_LAWN}>
          <Stage cam={cam} sun={sun} t={t} id={`${id}${sid}`}>
            <LightDefs />
            <BulbDefs />
            {children}
          </Stage>
        </GroundLookCtx.Provider>
      </SetLookCtx.Provider>
    </ShapeRimCtx.Provider>
  </svg>
);

const MoonDraw: React.FC<{m: MoonS; id: string}> = ({m, id}) => (
  <g transform={`translate(${m.x} ${m.y})`} filter={m.blur ? `url(#${id}-mb)` : undefined}>
    {m.blur ? <defs><filter id={`${id}-mb`} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation={m.blur} /></filter></defs> : null}
    {m.pieces ? (
      <>
        <Moon r={m.r * 1.02} glow={1} id={`${id}-halo`} crack={0} />
        <MoonPieces r={m.r} sep={m.pieces} spin={m.pieces * 0.12} id={`${id}-pcs`} glowEdge={m.glowEdge} />
      </>
    ) : <Moon r={m.r} crack={m.crack ?? 0} id={`${id}moon`} />}
  </g>
);

// screen position of a world point
const P = (cam: Cam3, x: number, y: number, d: number): [number, number] => {
  const p = project(cam, x, y, d);
  return [p.x, p.y];
};

const YardScene: React.FC<{t: number; frame: number; cam: Cam3; sun: Sun; shot: Shot11}> = ({t, frame, cam, sun, shot}) => {
  const id = shot.id;
  const moon = shot.moon?.(t) ?? null;
  const ring = shot.ring?.(t) ?? 0;
  const horizon = project(cam, 0, 0, 1e6).y;
  const cu = ['S2', 'S7', 'S8', 'S9', 'S10', 'S13', 'S16'].includes(id);
  // string lights: pulled toward the Moon in S1/S17, dip to 30 % for 4 frames on each S4 beat
  const pull: [number, number] = id === 'S1' ? [70 * sm(t, 0.1, 1.6) + lag((tt) => 70 * sm(tt, 0.1, 1.6), t, {k: 60, c: 4}) * 1.5, -60 * sm(t, 0.1, 1.6)] : id === 'S17' ? [20 * sm(t, CUTS.S17, CUTS.S17 + 2.6), -16 * sm(t, CUTS.S17, CUTS.S17 + 2.6)] : [0, 0];
  const dim = (id === 'S4a' || id === 'S4b') && S4_BEATS.some((b) => t >= b && t < b + 4 / FPS) ? 0.3 : 1;

  // ---- props whose state depends on the shot ----
  const gus = gusPose(id, t, frame);
  const nikP = nikPose(id, t, frame);
  const vikP = vikPose(id, t, frame);
  const gx = id === 'S15' ? POS11.gusTable : id === 'S16' ? POS11.gus16 : POS11.gus;

  // S3: the telescope slides in along the table from the right (overshoot 6 px, settle)
  const slide3 = EASE.aos(ramp(t, CUTS.S3, CUTS.S3 + 0.6));
  const scopeX3 = lerp(POS11.table.x + 520, POS11.table.x, slide3);

  // S8: ball rests on the cloth, then is lifted into Gus's hands
  const lift8 = aos(t, T('ball') - 0.2, 0.5);
  const egg9 = id === 'S9' ? pull9(t) : 0;
  const s10 = {
    egg: sm(t, T('stretches') - 0.05, T('stretches') + 0.6),
    crack: sm(t, T('cracks') - 0.05, T('cracks') + 0.25),
    flash: Math.max(0, 1 - Math.abs(t - T('cracks') - 0.12) / 0.18),
    crumble: ramp(t, T('crumbles') - 0.05, CUTS.S11 + 0.9),
  };
  const ballIn8 = id === 'S8';
  const ball8 = ballIn8 ? (
    <g>
      {/* held in body space once lifted */}
      <SandBall r={BALL9.r} egg={0.15 * sm(t, T('pulls') - 0.05, T('pulls') + 0.6)} t={t} id="sb8" />
    </g>
  ) : null;
  const ball9 = <g transform={`translate(${BALL9.x} ${BALL9.y})`}><g filter="url(#night11cu)"><Lit rimPx={2} core={6}><SandBall r={BALL9.r} egg={egg9} t={t} id="sb9" /></Lit></g></g>;
  const ball10 = <g transform={`translate(${BALL10.x} ${BALL10.y})`}><Lit rimPx={2} core={6}><SandBall r={BALL10.r} egg={s10.egg} crack={s10.crack} flash={s10.flash} crumble={s10.crumble} t={t} id="sb10" /></Lit></g>;

  // S6: three surges up the steps (levels at the 1 / 2 / 3 VIK marks on the stick)
  const marks = [0.22, 0.45, 0.68];
  const surge = (at: number) => EASE.aos(ramp(t, at - 0.1, at + 0.45));
  const s6 = [surge(T('higher')), surge(T('higher', 1)), surge(T('up'))];
  const level = id === 'S6a' || id === 'S6b' ? -STICK_H * (marks[0] * s6[0] + (marks[1] - marks[0]) * s6[1] + (marks[2] - marks[1]) * s6[2]) + 40 * (1 - s6[0]) + 3 * Math.sin(t * 2.2) : 0;
  const wet = Math.max(0, (-level - 10) / STEP.h);

  // S5: the water tilts toward the Moon, domes, spills
  const b5 = sm(t, CUTS.S5 + 0.1, CUTS.S5 + 1.2);

  // which far/mid props appear (8+ per shot)
  const yard = !['S10'].includes(id);

  const vikPos = id === 'S3' ? {x: POS11.table.x - 360, d: 330} : id === 'S16' ? POS11.vik16 : POS11.vik;
  const nikPos = id === 'S5' ? {x: POS11.birdbath.x - 235, d: POS11.birdbath.d - 1300} : id === 'S16' ? POS11.nik16 : POS11.nik;
  const showNik = ['S1', 'S17', 'S5', 'S16'].includes(id);
  const showVik = ['S2', 'S3', 'S7', 'S13', 'S16'].includes(id);
  const showGus = ['S8', 'S9', 'S10', 'S15', 'S16'].includes(id);
  const showBench = ['S8', 'S9', 'S10'].includes(id);

  // Gus hand tags (S9): NEAR on the hand toward the globe, FAR on the other; ~9 % of frame wide
  const gs = scaleAt(cam, gx.d);
  const hL = handPos('gus', gus, -1), hR = handPos('gus', gus, 1);

  const crate = id === 'S2';
  const scopeHere = ['S2', 'S3', 'S15', 'S16', 'S4a', 'S4b', 'S12'].includes(id);
  const scopeAt = id === 'S2' ? {x: POS11.crate.x, d: POS11.crate.d, y: -140, s: SCOPE_S, aim: -32}
    : id === 'S3' ? {x: scopeX3, d: POS11.table.d - 20, y: -172, s: SCOPE_S, aim: -32}
    : id === 'S16' ? {x: POS11.gus16.x + 150, d: POS11.gus16.d + 10, y: 0, s: SCOPE_S, aim: -40}
    : id === 'S15' ? {x: POS11.scope.x, d: POS11.scope.d, y: 0, s: 1, aim: -58}
    : {x: POS11.scope.x, d: POS11.scope.d, y: 0, s: 1, aim: -40};

  const saturnP = project(cam, POS11.saturn.x, -172 - 84, POS11.saturn.d);
  const saturnTilt = id === 'S15' ? ringTiltAt(saturnP.x, RING.dx, horizon + RING.dy) : -14;

  // S4 / S12 tape (screen space): from the reel to the Moon's rim
  const reelS = P(cam, POS11.reel.x, -172 - 52, POS11.reel.d);
  const tapeBeads = id === 'S12' ? (t < S12_SNAP ? 21 : 1.5) : beadsAt(t);
  const br = 0.012 * W;
  let tape: React.ReactNode = null;
  if ((id === 'S4a' || id === 'S4b' || id === 'S12') && moon) {
    const dx = moon.x - reelS[0], dy = moon.y - reelS[1], L = Math.hypot(dx, dy);
    let end: [number, number] = [moon.x - (dx / L) * moon.r * 0.96, moon.y - (dy / L) * moon.r * 0.96];
    // after the snap the tape is 1.5 beads long and the Moon's rim sits right there; recoil wobble
    const recoil = id === 'S12' ? Math.exp(-(t - S12_SNAP) * 6) * Math.sin((t - S12_SNAP) * 30) * 22 * (t > S12_SNAP ? 1 : 0) : 0;
    const clickBack = id !== 'S12' ? S4_BEATS.reduce((a, b) => a + (t >= b && t < b + 0.2 ? 1 - beatK(t, b) : 0), 0) : 0;
    if (id === 'S12' && t >= S12_SNAP) {
      const len = br * (1.25 + 1.5 * 2.15) + 10;
      end = [reelS[0] + (dx / L) * len, reelS[1] + (dy / L) * len];
    }
    tape = <Tape a={reelS} b={end} beads={tapeBeads + clickBack * 3} br={br} wobble={recoil} />;
  }

  return (
    <>
      <SetLayers t={t} cam={cam} sun={sun} id={id} shot={shot} sid="sky">
        <Sky />
        {ring > 0 ? <RingBand cx={RING.dx} cy={horizon + RING.dy} rx={RING.rx} ry={RING.ry} tilt={RING.tilt} form={ring} t={t} id={`${id}rb`} /> : null}
        {moon && !moon.front ? (
          <>
            {moon.blur ? null : <GodRays n={7} o={0.1} len={2400} />}
            <MoonDraw m={moon} id={id} />
          </>
        ) : null}
        {/* S13/S14: Moon pieces high in the sky; a few glowing chunks streak far behind the mountains */}
        {id === 'S13' || id === 'S14' ? (
          <g>
            {id === 'S13' ? <MoonDraw m={{x: 700, y: 260, r: 230, pieces: 60 + (t - CUTS.S13) * 12, glowEdge: 1, blur: 5}} id="s13m" /> : null}
            {Array.from({length: id === 'S13' ? 2 : 4}).map((_, i) => {
              const k = ((t - (id === 'S13' ? CUTS.S13 : CUTS.S14)) * 0.5 + i * 0.37) % 1;
              const x0 = 150 + i * 260, y0 = horizon - 900 + i * 60;
              return <path key={i} d={`M ${x0 + k * 160} ${y0 + k * 520} l -26 -70`} stroke="#FFE7B0" strokeWidth={5} strokeLinecap="round" opacity={0.75 * Math.sin(k * Math.PI)} />;
            })}
            {id === 'S14' ? Array.from({length: 26}).map((_, i) => {
              // fragments smearing along the arc, left → right, into the band
              const f = ramp(t, T('pieces') - 0.2 + i * 0.02, T('ring') + 0.4);
              const a = Math.PI + (0.06 + 0.88 * ((i * 0.618) % 1)) * Math.PI * Math.min(1, 0.2 + f);
              const th = (RING.tilt * Math.PI) / 180;
              const ex = RING.rx * Math.cos(a), ey = RING.ry * Math.sin(a);
              const x = RING.dx + ex * Math.cos(th) - ey * Math.sin(th), y = horizon + RING.dy + ex * Math.sin(th) + ey * Math.cos(th);
              const s = (12 + (i % 5) * 5) * (1 - 0.7 * f);
              return <path key={i} d={rrectD2(x - s * (1 + 3 * f), y - s * 0.5, s * (2 + 6 * f), s, s * 0.5)} fill={i % 3 ? '#EDE8D8' : '#FFE2B0'} opacity={0.9 - 0.5 * f} transform={`rotate(${(a * 180) / Math.PI + 90 + RING.tilt} ${x} ${y})`} />;
            }) : null}
          </g>
        ) : null}
        <Plane d={DEPTH.mountains} name="mtn" haze={0.3}><Mountains /></Plane>
        <Plane d={DEPTH.trees} name="trees"><Trees /></Plane>
      </SetLayers>
      <SetLayers t={t} cam={cam} sun={sun} id={id} shot={shot} sid="ground">
        <Ground />
        <GroundPatches />
        {id !== 'S14' ? <Plane d={POS11.roof.d} name="roof" haze={0.25}><g transform={`translate(${POS11.roof.x} 0)`}><HouseRoof /></g></Plane> : null}
        <Plane d={DEPTH.fence} name="fence"><Fence /></Plane>
        <Plane d={DEPTH.hedge} name="hedge"><Hedge /></Plane>
        {/* S14: the roofline sits in front of the hedge so it reads in the bottom 20 % */}
        {id === 'S14' ? <Plane d={1900} name="roof" haze={0.1}><g transform="translate(150 0)"><HouseRoof /></g></Plane> : null}
        <Tufts dMin={1200} dMax={2250} count={260} seed={7} xSpan={3500} />
        {/* S12: the Moon is so close it fills the yard behind the table */}
        {moon && moon.front ? <MoonDraw m={moon} id={id} /> : null}
        {cu ? (
          <>
            <rect x={0} y={0} width={W} height={H} fill="#141A48" opacity={0.26} />
            <Bokeh t={t} id={`${id}bk`} y0={id === 'S7' ? 900 : id === 'S2' ? 760 : 170} o={id === 'S7' ? 0.8 : 1} />
          </>
        ) : null}
      </SetLayers>
      <SetLayers t={t} cam={cam} sun={sun} id={id} shot={shot} sid="main">
        {yard ? <Plane d={DEPTH.lights} name="lights" haze={0}><Lights t={t} sway={0.15} glow={1.5} pull={pull} dim={dim} /></Plane> : null}
        {[-1800, -600, 600, 1800].map((x) => <Glow key={x} x={x} y={-900} d={DEPTH.lights} r={900} color="#FFB45C" o={0.22 * dim} />)}
        <Tufts dMin={-1400} dMax={1150} count={900} seed={1} />
        {/* far-to-near set dressing: garden bench, birdbath, steps + stick, barbecue, workbench, table */}
        <Plane d={POS11.gardenBench.d} name="gbench"><g filter="url(#night11)" transform={`translate(${POS11.gardenBench.x} 0)`}><Lit><GardenBench /></Lit></g></Plane>
        <Plane d={POS11.steps.d} name="steps">
          <g filter="url(#night11)" transform={`translate(${POS11.steps.x} 0)`}><Lit><GardenSteps wet={wet} /></Lit></g>
        </Plane>
        {id === 'S6a' || id === 'S6b' ? (
          <Plane d={POS11.steps.d - 30} name="flood" haze={0}>
            <FloodWater level={level} x0={POS11.steps.x - 2600} x1={POS11.stick.x + 1400} t={t} />
            {/* Vik's slipper rides the last surge, left → right */}
            {s6[2] > 0 ? <g transform={`translate(${lerp(POS11.steps.x + 40, POS11.stick.x - 160, sm(t, T('up') - 0.1, CUTS.S7))} ${level - 4}) rotate(${4 * Math.sin(t * 4)})`}><Slipper /></g> : null}
          </Plane>
        ) : null}
        <Plane d={POS11.stick.d} name="stick">
          <g filter="url(#night11)" transform={`translate(${POS11.stick.x} 0)`}><TideStick hgt={STICK_H} marks={[{f: marks[0], label: '1 VIK', n: 1}, {f: marks[1], label: '2 VIKS', n: 2}, {f: marks[2], label: '3 VIKS', n: 3}]} /></g>
        </Plane>
        <Plane d={POS11.birdbath.d} name="bbath">
          <g filter="url(#night11)" transform={`translate(${POS11.birdbath.x} 0)`}>
            <Lit><Birdbath t={t} tilt={id === 'S5' ? -7 * b5 : 0} dome={id === 'S5' ? b5 : 0} spill={id === 'S5' ? ramp(t, CUTS.S5 + 0.6, CUTS.S6a) : 0} refl={id === 'S5' ? 1 : 0.4} /></Lit>
          </g>
        </Plane>
        <Plane d={POS11.table.d} name="table" haze={0}>
          <g filter="url(#night11)">
            <g transform={`translate(${POS11.table.x} 0)`}><Lit><GeoTable /></Lit></g>
            <g transform={`translate(${POS11.reel.x} -172)`}><Lit rimPx={2} core={8}><TapeReel spin={id === 'S12' ? Math.min(1, (t - S12_SNAP) * 3) * 900 : (30 - beadsAt(t)) * 40} /></Lit></g>
            {id === 'S15' ? <g transform={`translate(${POS11.saturn.x} -172)`}><Lit rimPx={2} core={8}><ToySaturn tilt={saturnTilt} r={40} /></Lit></g> : null}
          </g>
        </Plane>
        {scopeHere ? (
          <Plane d={scopeAt.d} name="scope" haze={0}>
            <g filter="url(#night11)" transform={`translate(${scopeAt.x} ${scopeAt.y})`}>
              {crate ? <g transform="translate(0 140)"><path d="M -80 0 L 80 0 L 80 -140 L -80 -140 Z" fill="#8E5537" /><path d="M -80 -140 L 80 -140 L 80 -124 L -80 -124 Z" fill="#B5753F" /><path d="M -60 -100 L 60 -30 M -60 -30 L 60 -100" stroke="#6B4029" strokeWidth={10} /></g> : null}
              <g transform={`scale(${scopeAt.s * (crate ? -1 : 1)} ${scopeAt.s})`}><Lit rimPx={2} core={10}><Telescope aim={scopeAt.aim} /></Lit></g>
            </g>
          </Plane>
        ) : null}
        <Plane d={POS11.grill.d} name="grill"><g filter="url(#night11)" transform={`translate(${POS11.grill.x} 0)`}><Lit><GeoGrill t={0} /></Lit></g></Plane>
        {/* Gus's workbench with the Earth desk globe (S8–S10) */}
        {showBench ? (
          <Plane d={POS11.bench.d} name="bench" haze={0} blur={id === 'S10' ? lerp(2, 16, sm(t, CUTS.S10, CUTS.S10 + 0.5)) : undefined}>
            <g filter={cu ? 'url(#night11cu)' : 'url(#night11)'}>
              <g transform={`translate(${POS11.bench.x} 0)`}><Lit><Workbench /></Lit></g>
              <g transform={`translate(${id === 'S9' ? -461 : id === 'S10' ? -440 : -508} ${BENCH_TOP})`}><Lit rimPx={2} core={8}><DeskGlobe r={26} spin={t * 0.05} /></Lit></g>
              {id === 'S8' ? <g transform={`translate(${POS11.bench.x + 10} ${BENCH_TOP})`}><Cloth /></g> : null}
              {id === 'S8' && lift8 < 0.02 ? <g transform={`translate(${POS11.bench.x - 8} ${BENCH_TOP - BALL9.r * 0.98})`}><Lit rimPx={2} core={6}>{ball8}</Lit></g> : null}
            </g>
          </Plane>
        ) : null}
        {/* warm key pools on close-ups */}
        {cu ? <Glow x={gx.x + (shot.key === 'L' ? -320 : 300)} y={-260} d={gx.d - 60} r={620} color="#FFB45C" o={0.32} /> : null}
        {showGus ? (
          <Character who="gus" x={gx.x} d={gx.d} pose={gus} name="gus" cu={cu} keySide={cu ? 'R' : undefined}
            blur={id === 'S10' ? 7 : undefined} mid={id === 'S9' ? ball9 : id === 'S8' && lift8 >= 0.02 ? <g transform={`translate(${lerp(0, -8, lift8)} ${lerp(BENCH_TOP - BALL9.r + (POS11.bench.d - POS11.gus.d) * 0, BALL9.y, lift8)})`}><Lit rimPx={2} core={6}>{ball8}</Lit></g> : undefined}>
            {id === 'S9' ? (
              <g>
                <g transform={`translate(${hL[0] - 4} ${hL[1] + 26})`}><Tag label="NEAR" w={97 / gs} /></g>
                <g transform={`translate(${hR[0] + 4} ${hR[1] + 26})`}><Tag label="FAR" w={97 / gs} /></g>
              </g>
            ) : null}
          </Character>
        ) : null}
        {id === 'S10' ? <Plane d={POS11.gus.d} name="ball10" haze={0} noDof><g transform={`translate(${POS11.gus.x} 0)`} filter="url(#night11cu)">{ball10}</g></Plane> : null}
        {showVik ? <Character who="vik" x={vikPos.x} d={vikPos.d} pose={vikP} name="vik" cu={cu} keySide={cu ? shot.key : undefined} /> : null}
        {showNik ? <Character who="nik" x={nikPos.x} d={nikPos.d} pose={nikP} name="nik" cu={id === 'S16'} blur={id === 'S5' ? 9 : undefined} /> : null}
        <Dust n={40} dMin={150} dMax={1000} />
        {id === 'S1' || id === 'S17' || id === 'S15' || id === 'S4a' || id === 'S12' ? <FgGrass dist={230} side={id === 'S1' || id === 'S17' ? 'R' : 'both'} frac={0.14} /> : null}
      </SetLayers>
      {/* tape (screen space, above the table) */}
      {tape ? <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>{tape}</svg> : null}
      {frame < 0 ? <span>{blurAt(cam, 0)}</span> : null}
    </>
  );
};
const rrectD2 = (x: number, y: number, w: number, h: number, r: number) => {
  const rr = Math.min(r, w / 2, h / 2);
  return `M ${x + rr} ${y} L ${x + w - rr} ${y} Q ${x + w} ${y} ${x + w} ${y + rr} L ${x + w} ${y + h - rr} Q ${x + w} ${y + h} ${x + w - rr} ${y + h} L ${x + rr} ${y + h} Q ${x} ${y + h} ${x} ${y + h - rr} L ${x} ${y + rr} Q ${x} ${y} ${x + rr} ${y} Z`;
};

// ---------- cards (v3 style: indigo panel, #F2A33A border, pop with overshoot) ----------
const Card: React.FC<{t: number; at: number; until: number; label?: string; word: React.ReactNode; y: number; big?: boolean; size?: number}> = ({t, at, until, label, word, y, big, size}) => {
  if (t < at || t >= until) return null;
  const k = at <= 0 ? 1 : Math.min(1, (t - at) / 0.3);
  const p = 1 - Math.pow(1 - k, 3) + Math.sin(k * Math.PI) * 0.12; // 0 → 110 % → 100 %
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: `${y * 100}%`, display: 'flex', justifyContent: 'center', fontFamily: FONT}}>
      <div style={{
        transform: `translateY(-50%) scale(${(at <= 0 ? 1 : p)}) rotate(${(1 - k) * -5 - 1.5}deg)`, opacity: Math.min(1, k * 2.5),
        background: `linear-gradient(170deg, ${C.indigo} 0%, ${C.indigoDeep} 100%)`, border: `${big ? 10 : 7}px solid ${C.accent}`, borderRadius: big ? 34 : 24,
        padding: big ? '22px 44px 14px' : '10px 30px 4px', textAlign: 'center', boxShadow: `0 ${big ? 12 : 8}px 0 ${C.ink}, 0 18px 40px rgba(20,16,60,0.45)`, maxWidth: 1000,
      }}>
        {label ? <div style={{color: C.accent, fontWeight: 800, fontSize: big ? 44 : 36, letterSpacing: 5, textTransform: 'uppercase', lineHeight: 1}}>{label}</div> : null}
        <div style={{color: C.white, fontWeight: 800, fontSize: size ?? (big ? 104 : 64), lineHeight: 1.05, textShadow: big ? `0 6px 0 ${C.ink}` : undefined, whiteSpace: 'pre'}}>{word}</div>
      </div>
    </div>
  );
};

// odometer digits: each column whose digit changes rolls from the old to the new value (k 0..1)
const Roll: React.FC<{from: number; to: number; k: number; sep?: boolean}> = ({from, to, k, sep}) => {
  const a = sep ? from.toLocaleString('en-US') : String(from);
  const b = sep ? to.toLocaleString('en-US') : String(to);
  const n = Math.max(a.length, b.length);
  const A = a.padStart(n, ' '), B = b.padStart(n, ' ');
  return (
    <span>
      {Array.from(B).map((ch, i) => {
        const old = A[i];
        if (old === ch || k >= 1) return <span key={i}>{ch}</span>;
        return (
          <span key={i} style={{display: 'inline-block', height: '1.05em', overflow: 'hidden', verticalAlign: 'top'}}>
            <span style={{display: 'block', transform: `translateY(${-k * 1.05}em)`}}>
              <span style={{display: 'block', height: '1.05em', lineHeight: 1.05}}>{old === ' ' ? '\u00a0' : old}</span>
              <span style={{display: 'block', height: '1.05em', lineHeight: 1.05}}>{ch}</span>
            </span>
          </span>
        );
      })}
    </span>
  );
};

const SCRIPT_NIGHT = {warm: 'rgba(255,176,96,0.07)', cool: 'rgba(18,22,74,0.3)', angle: 135, vignette: 0.5, lift: 'rgb(20,22,58)'};

// captions at 78 % (brief: 74–82 %), nudged within 62–86 % only to clear a face (head + beard box on screen)
type Cast = {who: Who; x: number; d: number; pose: (id: string, t: number, f: number) => Pose};
export const facesAt = (t: number): {who: Who; y0: number; y1: number; x0: number; x1: number}[] => {
  const sh = shot11At(t);
  const cam = sh.cam(Math.min(t, sh.to));
  const cast: Cast[] = [];
  if (['S1', 'S17'].includes(sh.id)) cast.push({who: 'nik', ...POS11.nik, pose: nikPose});
  if (sh.id === 'S5') cast.push({who: 'nik', x: POS11.birdbath.x - 235, d: POS11.birdbath.d - 1300, pose: nikPose});
  if (sh.id === 'S16') cast.push({who: 'nik', ...POS11.nik16, pose: nikPose}, {who: 'gus', ...POS11.gus16, pose: gusPose}, {who: 'vik', ...POS11.vik16, pose: vikPose});
  if (['S2', 'S7', 'S13'].includes(sh.id)) cast.push({who: 'vik', ...POS11.vik, pose: vikPose});
  if (['S8', 'S9', 'S10'].includes(sh.id)) cast.push({who: 'gus', ...POS11.gus, pose: gusPose});
  if (sh.id === 'S15') cast.push({who: 'gus', ...POS11.gusTable, pose: gusPose});
  return cast.map((c) => {
    const [hx, hy] = headCenter(c.who);
    const pz = c.pose(sh.id, t, Math.round(t * FPS));
    const p = project(cam, c.x + hx + (pz.lean ?? 0) * 2, hy - (pz.lift ?? 0) + (pz.headNod ?? 0), c.d);
    const r = SPEC[c.who].headR * p.s * (c.who === 'gus' ? 1.75 : 1.2);
    return {who: c.who, y0: (p.y - r) / H, y1: (p.y + r) / H, x0: (p.x - r) / W, x1: (p.x + r) / W};
  });
};
export const captionY = (t0: number, w: number, h: number) => {
  const fs = facesAt(t0);
  const clear = (y: number) => fs.every((f) => f.x1 < 0.5 - w / 2 || f.x0 > 0.5 + w / 2 || y + h / 2 + 0.008 < f.y0 || y - h / 2 - 0.008 > f.y1);
  for (const y of [0.78, 0.74, 0.82, 0.7, 0.86, 0.66, 0.62]) if (clear(y)) return y;
  return 0.84;
};

export const Moon11: React.FC = () => {
  useFontsReady();
  const f = useCurrentFrame();
  const t = f / FPS;
  const shot = shot11At(t);
  const cam = shot.cam(Math.min(t, shot.to));
  const m = shot.moon?.(t);
  const sun: Sun = m && !m.blur ? {...MOON_LIGHT, sx: m.x, sy: m.y} : ['S9', 'S10', 'S8', 'S7', 'S2'].includes(shot.id) ? {...MOON_LIGHT, color: '#E2ECFF', intensity: 1.05} : MOON_LIGHT;
  const silent = Boolean((getInputProps() as {silent?: boolean}).silent);
  // S4: the card counts down with the beads (30 → 27 → 24 → 21 Earths; km rolls with it)
  const nb = S4_BEATS.filter((b) => t >= b).length;
  const kb = nb ? beatK(t, S4_BEATS[nb - 1]) : 1;
  const km = (n: number) => Math.round((384400 * n) / 30 / 10) * 10;
  return (
    <AbsoluteFill style={{background: '#141A48'}}>
      <YardScene t={t} frame={f} cam={cam} sun={sun} shot={shot} />
      <Grade script={SCRIPT_NIGHT} frame={f} grain={0.022} edge={0.8} />
      <Card t={t} at={0} until={CUTS.S2} word={'WHAT IF\nTHE MOON FELL?'} y={0.15} big />
      <Card t={t} at={T('smashes')} until={CUTS.S4a} label="The bet" word="VIK'S TELESCOPE" y={0.15} />
      <Card t={t} at={CUTS.S4a + 0.12} until={CUTS.S5} y={0.13} size={58}
        word={<span><span style={{fontSize: 76}}><Roll from={km(30 - 3 * Math.max(0, nb - 1))} to={km(30 - 3 * nb)} k={nb ? kb : 1} sep /> km</span>{'\n'}= <Roll from={30 - 3 * Math.max(0, nb - 1)} to={30 - 3 * nb} k={nb ? kb : 1} /> EARTHS IN A ROW</span>} />
      <Card t={t} at={T('twenty')} until={CUTS.S13} y={0.085} size={56} word="~18,000 km = 1.5 EARTHS" />
      <Card t={t} at={T('today')} until={CUTS.S13} y={0.165} size={52} word={'20× CLOSER → LOOKS 20× WIDER'} />
      {shot.id === 'S15' ? <Card t={t} at={shot.from + 0.3} until={shot.to} word="LIKE SATURN" y={0.1} /> : null}
      <Captions words={WORDS11} placeAt={(t0, _t1, w, h) => captionY(t0, w, h)} />
      {silent ? null : <Audio src={staticFile('vo/11-moon-fell.mp3')} />}
    </AbsoluteFill>
  );
};

export {SHOTS11, HOLD};
