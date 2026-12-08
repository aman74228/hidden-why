// Short #12 — Did Aliens Build the Pyramids? (flat geo v3, golden-hour GeoGiza set).
// Layers per frame: sky + far set / ground + mid set / main (props, cast) / screen overlays (saucer, beam) /
// grade / cards / captions. Shot plan in plan12.ts.
import React from 'react';
import {AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from '../../overlays/Captions';
import {useFontsReady} from '../../overlays/fonts';
import {C, FONT} from '../../theme';
import {lipSync} from '../../flatgeo/lipsync';
import {Arm, Mouth, Pose, Puppet, SPEC, handPos, headCenter} from '../../flatgeo/Rig';
import {FlatDefs, ShapeRimCtx, Who, ellipseD, rrectD} from '../../flatgeo/style';
import {Cam3, H, W, project, scaleAt} from '../camera';
import {Grade, SCRIPT_GOLDEN} from '../grade';
import {GroundLookCtx} from '../ground';
import {CastShadow, Dust, Glow, LightDefs, Lit} from '../light';
import {EASE, FPS, blinkLid, lag} from '../motion';
import {
  BLOCK, BalanceScale, Beam, BlockStack, CapHair, CapProp, ChamberWall, ClayJar, GangMark, LimestoneBlock, Lever, OilLamp, Papyrus,
  Plaque, PYR_CUT, RopeCoil, Saucer, SandRidge, SandRidgeFront, ScrollRoll, Sledge, SledgeFront, TombWall, ToyCar, UFOCap, WetSand, pyrTop,
} from '../props12';
import {FgGrainsScreen, GizaFar, GizaGround, NearProps, SAND} from '../sets/GeoGiza';
import {Plane, Stage, Sun} from '../Stage';
import {
  CUTS, DEPTH12, END12, FRAMES12, GIZA_SUN, HAUL, HERO, POS12, S11, S13, S15, S3, S4, S5, S7, S8cam, S9, SAUCER, SHOTS12, SLEDGE_W, Shot12, T,
  T_LAST, WORDS12, clamp01, glideD, lerp, shot12At,
} from './plan12';

export {FRAMES12, SECONDS12} from './plan12';

const ramp = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const sm = (t: number, a: number, b: number) => EASE.inOut(ramp(t, a, b));
const aos = (t: number, at: number, dur = 0.35) => EASE.aos(ramp(t, at - 0.08, at - 0.08 + dur));
const twos = (t: number) => Math.floor(t * 15) / 15;
const rnd = (i: number) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };

const byVoice = (v: string) => WORDS12.filter((w) => w.voice?.toLowerCase().startsWith(v));
const NIK_W = byVoice('nik');
const VIK_W = byVoice('vik');
// the closed MBP lip bar reads as a flat brown bar at this size: closed lips use the soft 'rest' shape instead
const mouthOf = (t: number, words: typeof WORDS12, idle: Mouth): Mouth => {
  const m = lipSync(twos(t), words, idle) ?? idle;
  return m === 'MBP' ? 'rest' : m;
};

// cool sky rim from the left (the warm key from the right comes from Lit + the sun)
const CoolDefs: React.FC = () => (
  <defs>
    <filter id="coolrim12" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
      <feOffset in="SourceAlpha" dx={5} dy={2} result="o" />
      <feComposite in="SourceAlpha" in2="o" operator="out" result="e" />
      <feGaussianBlur in="e" stdDeviation={1.6} result="b" />
      <feFlood floodColor="#A9C4F2" floodOpacity={0.55} />
      <feComposite in2="b" operator="in" result="rim" />
      <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="rim" /></feMerge>
    </filter>
  </defs>
);

const Character: React.FC<{who: Who; x: number; d: number; pose: Pose; name: string; cap?: React.ReactNode; holdR?: React.ReactNode; holdL?: React.ReactNode; mid?: React.ReactNode; children?: React.ReactNode; opacity?: number; blur?: number; haze?: number; shadow?: boolean; rim?: number; under?: React.ReactNode}> = ({
  who, x, d, pose, name, cap, holdR, holdL, mid, children, opacity, blur, haze = 0, shadow = true, rim = 2.5, under,
}) => {
  const shawl = who === 'gus';
  const cuff = who === 'vik' ? 0.6 : 1;
  return (
    <Plane d={d} name={name} haze={haze} opacity={opacity} blur={blur}>
      <g transform={`translate(${x} 0)`}>
        {shadow ? <CastShadow><Puppet who={who} pose={pose} shadow={false} shawl={shawl} cuff={cuff} headwear={cap} /></CastShadow> : null}
        {under}
        <g filter="url(#coolrim12)">
          <Lit rimPx={rim} core={14}><Puppet who={who} pose={pose} shawl={shawl} cuff={cuff} holdR={holdR} holdL={holdL} mid={mid} headwear={cap} /></Lit>
        </g>
        {children}
      </g>
    </Plane>
  );
};
// body-space point rotated by the pose's lean (about the feet)
const rot = (p: [number, number], deg: number): [number, number] => {
  const a = (deg * Math.PI) / 180;
  return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
};
const hand = (who: Who, pose: Pose, side: -1 | 1) => rot(handPos(who, pose, side), pose.lean ?? 0);
const toBody = (cam: Cam3, sx: number, sy: number, x0: number, d: number): [number, number] => {
  const s = scaleAt(cam, d);
  return [(sx - W / 2) / s + cam.cx - x0, (sy - cam.hy) / s - cam.h];
};
const fromBody = (cam: Cam3, p: [number, number], x0: number, d: number) => project(cam, x0 + p[0], p[1], d);

// ---------- S1 / S16: the saucer + beam + block (screen space) ----------
// tau = time in the S1 action (S1: t; S16: t - T_LAST, so the loop's last frame equals S1 frame 0)
const heroTop = (cam: Cam3) => {
  const tp = pyrTop(HERO.h, HERO.sx);
  const p = project(cam, HERO.x + tp.x, tp.y, DEPTH12.pyr);
  return {x: p.x, y: p.y, w: tp.w * p.s};
};
const S1Action: React.FC<{cam: Cam3; tau: number; t: number}> = ({cam, tau, t}) => {
  const top = heroTop(cam);
  const enter = EASE.out(clamp01((tau + 1.9) / 1.6));
  const sx = lerp(W + SAUCER.w, SAUCER.x, enter) + Math.sin(t * 1.7) * 6;
  const sy = lerp(SAUCER.y - 140, SAUCER.y, enter) + Math.sin(t * 2.3) * 5;
  const wob = Math.sin(t * 3.1) * 4 + Math.sin(t * 7.3) * 1.2;
  const beamO = clamp01((tau + 0.7) / 0.3);
  const bw = 0.075 * W;
  const s = bw / BLOCK.w;
  const restY = top.y + 2;
  const rise = EASE.inOut(clamp01((tau + 0.6) / 1.4));
  const yHover = restY - 0.07 * H;
  const settle = clamp01((tau - 0.85) / 0.55);
  const ov = settle > 0 ? EASE.aos(settle) : 0;
  const by = tau < 0.85 ? lerp(restY + 0.08 * H, yHover, rise) + Math.sin(t * 5) * 3 : lerp(yHover, restY, ov);
  const brot = tau < 1.4 ? Math.sin(t * 2.6) * 6 * (1 - settle) : 0;
  const bo = clamp01((tau + 0.6) / 0.25);
  const landed = tau >= 1.4;
  const puff = clamp01((tau - 1.3) / 0.6);
  return (
    <g>
      {beamO > 0 ? <Beam x0={sx} y0={sy + SAUCER.w * 0.06} x1={top.x} y1={top.y + 0.03 * H} w0={SAUCER.w * 0.3} w1={Math.max(top.w * 0.45, bw * 1.6)} o={0.85 * beamO * (landed ? 0.85 : 1)} t={t} id="s1bm" /> : null}
      {bo > 0 ? (
        <g opacity={bo} transform={`translate(${top.x + (landed ? 0 : Math.sin(t * 3) * 3)} ${by}) rotate(${brot})`}>
          <g transform={`scale(${s})`}><LimestoneBlock /></g>
        </g>
      ) : null}
      {puff > 0 && puff < 1 ? Array.from({length: 7}).map((_, i) => {
        const a = (i / 6) * Math.PI;
        const r = 10 + 46 * EASE.out(puff);
        return <circle key={i} cx={top.x - Math.cos(a) * r * 1.6} cy={restY - Math.sin(a) * r * 0.35 - 4} r={6 + 10 * puff} fill="#F6DDB0" opacity={0.75 * (1 - puff)} />;
      }) : null}
      <g transform={`translate(${sx} ${sy}) rotate(${wob})`}><Saucer w={SAUCER.w} t={t} /></g>
    </g>
  );
};

// ---------- S8 / S10 / S15: rope teams ----------
type Hauler = {row: number; i: number; x: number; d: number; dir: -1 | 1; vanish?: number};
// rope r: from its front (near the lens) to its sledge attach point; hauler i at u = i / 9 · uMax
const ropeAt = (r: number, u: number, dShift: number) => ({
  x: lerp(HAUL.front[r], HAUL.attach[r], u),
  d: lerp(HAUL.dFront, HAUL.sledgeD, u) - dShift,
});
const ALL40: Hauler[] = [];
for (let r = 0; r < 4; r++) for (let i = 0; i < 10; i++) {
  const p = ropeAt(r, (i / 9) * HAUL.uMax, 0);
  ALL40.push({row: r, i, x: p.x, d: p.d, dir: r < 2 ? -1 : 1});
}
// S10: 20 vanish 4 at a time (5 pops), the two outer ropes; 2 ropes × 10 stay
export const POPS10 = [0, 1, 2, 3, 4].map((k) => CUTS.S10 + 0.25 + k * 0.28);
const vanishGroup = (h: Hauler) => (h.row === 1 || h.row === 2 ? -1 : Math.floor(((h.row === 0 ? 0 : 10) + h.i) / 4));
export const shiftAt = (id: string, t: number) => id === 'S8' ? glideD(0.02) * ramp(t, CUTS.S8, CUTS.S9) : id === 'S10' ? glideD(0.06) * ramp(t, CUTS.S10, CUTS.S11) : 0;

// dry: lean 22° into the pull, knees bent, feet digging; wet: upright-ish and easy
const haulPose = (h: {i: number; row: number; dir: -1 | 1}, t: number, frame: number, wet: number): Pose => {
  const ph = t * (wet ? 3.4 : 1.6) + h.i * 0.7 + h.row * 1.3;
  const step = Math.sin(ph);
  const strain = 1 - wet;
  const dir = h.dir;
  return {
    eyes: strain > 0.5 ? 'squeeze' : 'half', mouth: strain > 0.5 ? 'grimace' : 'smirk', turn: dir * 0.45, headTurn: dir * 0.3,
    lean: dir * (22 * strain + 7 * wet) + step * 1.2, spine: dir * 6 * strain, headTilt: dir * -4, headNod: 14 * strain, squash: 1 - 0.05 * strain,
    lid: blinkLid(frame, [19.5 + h.i * 0.3, 25.6 + h.i * 0.2]),
    browL: {lift: 0.1, tilt: 14 * strain}, browR: {lift: 0.1, tilt: 14 * strain},
    // both fists at the chest, the rope over the back shoulder
    armL: {target: [dir * 14 - 10, -318], hand: 'fist', elbowDown: true}, armR: {target: [dir * 14 + 22, -300], hand: 'fist', elbowDown: true},
    legL: dir < 0 ? {hip: -26 * strain - 8 + 6 * step, knee: 44 * strain + 10} : {hip: 22 * strain + 6 + 6 * step, knee: 8},
    legR: dir < 0 ? {hip: 22 * strain + 6 - 6 * step, knee: 8} : {hip: -26 * strain - 8 - 6 * step, knee: 44 * strain + 10},
    tieSway: dir * (16 * strain + 4 * step),
  };
};
const shoulder = (h: {dir: -1 | 1}, pz: Pose) => rot([-h.dir * 30, -372], pz.lean ?? 0);

const RopeTeams: React.FC<{cam: Cam3; t: number; frame: number; id: string}> = ({cam, t, frame, id}) => {
  const wet = id === 'S10' ? 1 : 0;
  const dz = shiftAt(id, t);
  const list = ALL40.map((h) => {
    const g = vanishGroup(h);
    const v = id === 'S10' && g >= 0 ? clamp01((t - POPS10[g]) / 0.18) : 0;
    return {...h, d: h.d - dz, vanish: v};
  });
  const out: React.ReactNode[] = [];
  const wNear = 0.008 * W; // rope ~0.8 % of frame width at the front puller
  const sFront = scaleAt(cam, HAUL.dFront - dz);
  for (const r of [0, 3, 1, 2]) {
    const row = list.filter((h) => h.row === r && (h.vanish ?? 0) < 1).sort((a, b) => b.d - a.d);
    if (!row.length) continue;
    const att = project(cam, HAUL.attach[r], HAUL.deckY + 30, HAUL.sledgeD - dz);
    const pts: {x: number; y: number; s: number}[] = [{x: att.x, y: att.y, s: att.s}];
    for (const h of row) {
      const pz = haulPose(h, t, frame, wet);
      const sp = shoulder(h, pz);
      const p = project(cam, h.x + sp[0], sp[1], h.d);
      pts.push({x: p.x, y: p.y, s: p.s});
    }
    // taut rope, tapering with depth; interleaved so each segment sits in front of the farther Vik and behind the nearer one
    const segAt = (k: number) => {
      const a = pts[k], b = pts[k + 1];
      const w = Math.max(9, (wNear * (a.s + b.s)) / 2 / sFront);
      return (
        <g key={`r${r}-${k}`}>
          <path d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} stroke="#7A5630" strokeWidth={w + 4} strokeLinecap="round" />
          <path d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} stroke="#D8B070" strokeWidth={w} strokeLinecap="round" strokeDasharray={`${w * 1.4} ${w * 0.7}`} />
        </g>
      );
    };
    out.push(segAt(0));
    let ki = 0;
    for (const h of row) {
      const pz = haulPose(h, t, frame, wet);
      const v = h.vanish ?? 0;
      const near = h.i < 3 && !wet;
      const kick = !wet ? (
        <g>
          {Array.from({length: 4}).map((_, k) => {
            const ph = (t * 1.8 + k * 0.25 + h.i * 0.37) % 1;
            return <circle key={k} cx={-h.dir * (40 + ph * 90) + (k - 1.5) * 12} cy={-ph * 60 * (1 - ph) * 2} r={6 + 3 * (k % 2)} fill="#E8C48A" opacity={0.8 * (1 - ph)} />;
          })}
        </g>
      ) : null;
      const sweat = near ? (
        <g>
          {[0, 1].map((k) => {
            const ph = ((t * 1.4 + k * 0.5 + h.i * 0.3) % 1);
            return <path key={k} d={`M ${-50 + k * 96} ${-560 + ph * 90} q -9 14 0 20 q 9 -6 0 -20 Z`} fill="#BFE6FF" opacity={0.9 * Math.sin(ph * Math.PI)} />;
          })}
        </g>
      ) : null;
      out.push(
        <Character key={`h${h.row}-${h.i}`} who="vik" x={h.x} d={h.d} pose={pz} name={`h${h.row}${h.i}`} haze={Math.min(0.35, h.i * 0.03)}
          cap={<UFOCap wob={Math.sin(t * 9 + h.i) * 10} />} opacity={1 - v} shadow rim={h.i > 5 ? 1.5 : 2.5} under={kick}>
          <g transform={`rotate(${pz.lean ?? 0})`}>{sweat}</g>
          {v > 0 ? <g>{Array.from({length: 8}).map((_, k) => { const a = (k / 8) * Math.PI * 2; const R = 60 + 200 * v; return <circle key={k} cx={Math.cos(a) * R} cy={-260 + Math.sin(a) * R} r={22 * (1 - v) + 6} fill="#FFF3D0" />; })}</g> : null}
        </Character>,
      );
      ki++;
      if (ki < pts.length - 1) out.push(segAt(ki));
    }
  }
  return <>{out}</>;
};

// S15: the 20 clones far behind on the right (background only, small and soft), two rows of 10 receding,
// hauling a second block to the right on the wet track
const Team15: React.FC<{cam: Cam3; t: number; frame: number}> = ({cam, t, frame}) => {
  const out: React.ReactNode[] = [];
  const glide = (t - CUTS.S15) * 50;
  const d0 = S15.team.d;
  const sx = xAt15(cam, 0.5, d0);
  out.push(<Prop key="sl2" x={sx - 260 + glide} d={d0 + 300} name="sl15b" blur={7}><g transform="scale(-1 1)">{blockOnSledge()}</g></Prop>);
  for (const r of [1, 0]) {
    const hs = Array.from({length: 10}).map((_, i) => ({i, row: r, dir: 1 as const, x: sx + 420 + i * 190 + r * 90 + glide, d: d0 + r * 260 + i * 40}));
    const pts = [project(cam, sx + 200 + glide, -90, d0 + 300)];
    for (const h of hs) { const pz = haulPose(h, t, frame, 1); const sp = shoulder(h, pz); pts.push(project(cam, h.x + sp[0], sp[1], h.d)); }
    out.push(<path key={`r${r}`} d={pts.map((p, k) => `${k ? 'L' : 'M'} ${p.x} ${p.y}`).join(' ')} stroke="#C9A066" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.85} />);
    for (const h of [...hs].reverse()) {
      out.push(<Character key={`t${r}-${h.i}`} who="vik" x={h.x} d={h.d} pose={haulPose(h, t, frame, 1)} name={`t${r}${h.i}`} cap={<UFOCap wob={Math.sin(t * 9 + h.i) * 8} />} haze={0.12 + r * 0.05} blur={7} rim={1.2} shadow={false} />);
    }
  }
  return <>{out}</>;
};
const xAt15 = (cam: Cam3, fx: number, d: number) => cam.cx + (fx * W - W / 2) / scaleAt(cam, d);

// ---------- S14: the relieving chamber interior (its own set) ----------
const S14_GRAFFITI = {x: -20, y: -1000, s: 1.75};
const S14_LAMP: Sun = {sx: 0.36 * W, sy: 0.55 * H, dir: [0.6, -0.2], color: '#FFB547', intensity: 1, fill: '#2A2A5E', sky: '#3A3456', shadow: {kx: 0.6, ky: 0.2, o: 0.35}};
const Chamber: React.FC<{cam: Cam3; t: number; frame: number}> = ({cam, t, frame}) => {
  const flick = 1 + 0.06 * Math.sin(t * 17) + 0.04 * Math.sin(t * 31 + 1);
  const gusP: Pose = {
    eyes: 'open', mouth: 'smirk', lid: blinkLid(frame, [37.6, 39.4]), look: [-0.5, -0.8], turn: -0.35, headTurn: -0.45, headTilt: -6,
    armL: {target: [-200, -380], hand: 'fist', elbowDown: true}, armR: {target: [52, -150], hand: 'fist', elbowDown: true},
  };
  const nikP: Pose = {
    eyes: 'wide', mouth: 'O', look: [-0.6, -0.9], turn: -0.3, headTurn: -0.45, headTilt: -8, lean: -4,
    browL: {lift: 0.3, tilt: 8}, browR: {lift: 0.3, tilt: 8}, lid: blinkLid(frame, [38.8]),
    armL: {target: [-40, -170], hand: 'open', elbowDown: true}, armR: {target: [20, -160], hand: 'open', elbowDown: true},
  };
  const gusX = -40, gusD = 300;
  const lamp = handPos('gus', gusP, -1);
  const g = project(cam, S14_GRAFFITI.x, S14_GRAFFITI.y + 120, 1100);
  return (
    <>
      <Plane d={1100} name="cwall" haze={0}>
        <ChamberWall w={4200} h={1500} />
        <g transform={`translate(${S14_GRAFFITI.x} ${S14_GRAFFITI.y})`}><GangMark s={S14_GRAFFITI.s} /></g>
        <g transform="translate(900 -480) rotate(-4)"><GangMark s={0.5} reveal={0.45} /></g>
        {Array.from({length: 18}).map((_, i) => <path key={i} d={`M ${-1800 + i * 210} ${-200 - (i % 4) * 280} l 36 -20`} stroke="#4E4458" strokeWidth={8} strokeLinecap="round" opacity={0.6} />)}
        <path d="M -2000 -1300 L 2000 -1310" stroke="#B8402A" strokeWidth={6} strokeDasharray="40 30" opacity={0.6} />
      </Plane>
      <Plane d={700} name="cfloor" haze={0}>
        <path d="M -3000 0 L 3000 0 L 3000 600 L -3000 600 Z" fill="#4A4060" />
        <g transform="translate(-1150 0)"><Lit rimPx={2} core={8}><RopeCoil r={110} /></Lit></g>
        <g transform="translate(1250 0)"><Lit rimPx={2} core={8}><ClayJar h={190} c="#9A5A34" /></Lit></g>
        <g transform="translate(-1500 0) rotate(-12)"><path d="M 0 0 L 160 -1400 M 160 0 L 320 -1400" stroke="#7A4A2C" strokeWidth={30} />{[1, 2, 3, 4, 5, 6].map((k) => <path key={k} d={`M ${k * 23} ${-k * 200} L ${k * 23 + 160} ${-k * 200}`} stroke="#8E5735" strokeWidth={22} />)}</g>
        {Array.from({length: 14}).map((_, i) => <path key={i} d={ellipseD(-1600 + i * 240 + rnd(i) * 60, -10, 40 + rnd(i + 3) * 40, 18)} fill={i % 2 ? '#6E6276' : '#5E5470'} />)}
      </Plane>
      <Character who="nik" x={gusX + 250} d={gusD + 40} pose={nikP} name="nik14" shadow={false} rim={3} />
      <Character who="gus" x={gusX} d={gusD} pose={gusP} name="gus14" shadow={false} rim={3} holdR={<ScrollRoll />}>
        <g transform={`translate(${lamp[0] - 6} ${lamp[1] + 14})`}><OilLamp t={t} s={1.1} /></g>
      </Character>
      <Plane d={90} name="jamb" haze={0}>
        <path d="M 760 200 L 760 -1600 L 1500 -1600 L 1500 200 Z" fill="#3E3654" />
        <path d="M 760 200 L 760 -1600 L 800 -1600 L 800 200 Z" fill="#8E7E8C" opacity={0.7} />
      </Plane>
      {/* warm light pool centred on the graffiti, indigo falloff */}
      <defs>
        <radialGradient id="s14pool" cx={g.x} cy={g.y} r={900 * flick} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#1A1846" stopOpacity={0} />
          <stop offset="0.5" stopColor="#1A1846" stopOpacity={0.12} />
          <stop offset="1" stopColor="#1A1846" stopOpacity={0.7} />
        </radialGradient>
        <radialGradient id="s14warm" cx={g.x} cy={g.y} r={620 * flick} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFB547" stopOpacity={0.5} />
          <stop offset="1" stopColor="#FFB547" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={0} y={0} width={W} height={H} fill="url(#s14warm)" style={{mixBlendMode: 'screen'}} />
      <rect x={0} y={0} width={W} height={H} fill="url(#s14pool)" />
      <Dust n={30} dMin={200} dMax={900} />
    </>
  );
};

// ---------- S3: the block's top surface seen from above, a band from y to the frame bottom (screen space) ----------
const BlockTopScreen: React.FC<{y: number; t: number}> = ({y}) => {
  const rows = 11;
  return (
    <g>
      <path d={`M ${-0.05 * W} ${y} L ${1.05 * W} ${y} L ${1.4 * W} ${H} L ${-0.4 * W} ${H} Z`} fill="url(#s3top)" />
      {/* far arris: lit lip + a soft shade line under it */}
      <path d={`M ${-0.05 * W} ${y} L ${1.05 * W} ${y}`} stroke="#FFF6DE" strokeWidth={10} />
      <path d={`M ${-0.05 * W} ${y + 12} L ${1.05 * W} ${y + 12}`} stroke="#D9C397" strokeWidth={5} opacity={0.6} />
      {/* chisel marks in perspective rows (shorter, fainter toward the far edge) */}
      {Array.from({length: rows * 10}).map((_, i) => {
        const r = Math.floor(i / 10), u = (r + 0.5) / rows, yy = y + (H - y) * u * u * 0.98 + 10;
        const sc = 0.4 + 1.2 * u;
        const xx = (rnd(i) * 1.3 - 0.15) * W;
        return <path key={i} d={`M ${xx} ${yy} l ${(22 + 14 * rnd(i + 5)) * sc} ${-(7 + 5 * rnd(i + 9)) * sc}`} stroke="#BFA77C" strokeWidth={3 + 3 * u} strokeLinecap="round" opacity={0.55 + 0.3 * u} />;
      })}
      {/* a long hairline crack + chips and grit */}
      <path d={`M ${0.08 * W} ${H} Q ${0.2 * W} ${0.8 * H} ${0.16 * W} ${0.66 * H} T ${0.24 * W} ${y + 40}`} stroke="#C8B086" strokeWidth={4} fill="none" opacity={0.7} />
      {Array.from({length: 26}).map((_, i) => {
        const u = rnd(i + 70), yy = y + 30 + (H - y - 40) * u;
        return <path key={i} d={ellipseD(rnd(i + 90) * W, yy, 4 + 9 * u, 3 + 5 * u)} fill={i % 3 ? '#D6BF94' : '#FBF1D8'} />;
      })}
      {/* mallet + chisel lying on the block (bottom left), rope end (bottom right) */}
      <g transform={`translate(${0.17 * W} ${0.86 * H}) rotate(-18)`}>
        <path d={ellipseD(14, 40, 170, 26)} fill="#7A5A3A" opacity={0.25} />
        <path d={rrectD(-20, -16, 210, 32, 12)} fill="#9A6038" />
        <path d={rrectD(-130, -62, 120, 124, 26)} fill="#B97A48" />
        <path d={rrectD(-130, -62, 120, 34, 18)} fill="#D9A06A" />
      </g>
      <g transform={`translate(${0.42 * W} ${0.94 * H}) rotate(8)`}>
        <path d={rrectD(-120, -12, 150, 24, 8)} fill="#8E5735" />
        <path d={`M 30 -9 L 150 -5 L 170 0 L 150 5 L 30 9 Z`} fill="#AEB8CE" />
      </g>
      <g transform={`translate(${0.9 * W} ${0.9 * H})`}><Lit rimPx={2} core={8}><RopeCoil r={120} /></Lit></g>
    </g>
  );
};

// ---------- S7: one long lever (screen space) from Gus's grip to under the block's trailing corner ----------
const s7Rig = (t: number, cam: Cam3) => {
  const sl = S7.sledge;
  const k = EASE.aos(ramp(t, CUTS.S7 + 0.25, T('sledge') + 0.1));
  const press = sm(t, CUTS.S7 + 0.2, T('sledge'));
  const bx = lerp(-200, 0, k), by = lerp(0, -74, k) - Math.sin(k * Math.PI) * 90, br = lerp(-8, 0, k) + Math.sin(k * Math.PI) * 5;
  const c = project(cam, sl.x + bx - BLOCK.w / 2 + 70, by + 14, sl.d);
  const S = {x: 0.3 * W, y: (0.81 + 0.03 * press) * H};
  const at = (u: number) => ({x: lerp(S.x, c.x, u), y: lerp(S.y, c.y, u)});
  return {k, press, bx, by, br, S, E: at(1.12), h1: at(0.1), h2: at(0.3)};
};

// ---------- acting ----------
const VHC = headCenter('vik');
const nikPose = (id: string, t: number, frame: number): Pose => {
  const m = id === 'S1' ? mouthOf(t, NIK_W, 'O') : 'O';
  return {
    eyes: 'wide', mouth: m, look: [0.5, -0.9], headTilt: -12, headNod: -4,
    browL: {lift: 0.26, tilt: 8}, browR: {lift: 0.26, tilt: 8}, lid: blinkLid(frame, [1.9]),
    armR: {sh: 150 + 4 * Math.sin(t * 2), el: 10, hand: 'point'}, armL: {target: [-14, -120], hand: 'open', elbowDown: true},
    turn: 0.3, headTurn: 0.4, lean: -2, spine: -3, hairSway: Math.sin(t * 3) * 3,
  };
};
const crossL: [number, number] = [38, -292], crossR: [number, number] = [-40, -300];
const vikPose = (id: string, t: number, frame: number): Pose => {
  const lid = blinkLid(frame, [3.1, 14.9, 30.9]);
  const mouth = mouthOf(t, VIK_W, 'smirk');
  const tieLag = (drive: (tt: number) => number) => -lag(drive, t, {k: 45, c: 3.5}) * 2.2;
  if (id === 'S2a' || id === 'S2b') {
    // arms crossed; taps the cap on "Obviously"; flicks a hand at the pyramid on "couldn't lift that"
    const tap = Math.sin(clamp01((t - T('obviously') + 0.1) / 0.35) * Math.PI);
    const flick = sm(t, T("couldn't") - 0.15, T("couldn't") + 0.1) * (1 - 0.3 * sm(t, T('that') + 0.2, CUTS.S3));
    const capPt: [number, number] = [VHC[0] + 30, VHC[1] - 72];
    const armR: Arm = tap > 0.02 ? {target: [lerp(crossR[0], capPt[0], tap), lerp(crossR[1], capPt[1], tap)], hand: 'point', elbowDown: false}
      : flick > 0.02 ? {sh: lerp(20, 112, flick), el: lerp(60, 8, flick), hand: 'open'} : {target: crossR, hand: 'fist', elbowDown: true};
    return {
      eyes: 'half', lidL: 0.62, lidR: 0.36, lid, mouth, look: flick > 0.3 ? [-0.6, -0.1] : [-0.1, 0.15], turn: 0.15 - 0.3 * flick, headTurn: 0.1 - 0.4 * flick,
      headTilt: -4 + 6 * tap, browR: {lift: 0.22, tilt: -4}, browL: {lift: -0.04, tilt: -12},
      armL: {target: crossL, hand: 'fist', elbowDown: true}, armR: flick > 0.02 && tap <= 0.02 ? {...armR, sh: -(armR.sh ?? 0)} : armR,
      tieSway: tieLag((tt) => sm(tt, T("couldn't") - 0.15, T("couldn't") + 0.1) * 10),
    };
  }
  if (id === 'S3') {
    // screen-space hand path: lifts the cap, holds it up, slaps it down on "cap", then presses on the dome
    const slapAt = T('cap');
    const kc = S3.cap.w / 148;
    const raise = sm(t, CUTS.S3, CUTS.S3 + 0.4);
    const down = Math.pow(ramp(t, slapAt - 0.22, slapAt), 2);
    const press = t >= slapAt ? Math.exp(-(t - slapAt) * 9) : 0;
    const p0: [number, number] = [0.62 * W, 0.4 * H], p1: [number, number] = [0.56 * W + 10 * Math.sin(t * 2.4), 0.3 * H + 8 * Math.sin(t * 3.1)];
    const p2: [number, number] = [S3.cap.x + 8, S3.cap.y - 54 * kc - 14 + 14 * press];
    const q: [number, number] = [lerp(lerp(p0[0], p1[0], raise), p2[0], down), lerp(lerp(p0[1], p1[1], raise), p2[1], down)];
    const c = SHOTS12.find((x) => x.id === 'S3')!.cam(t);
    return {eyes: 'half', lidL: 0.6, lidR: 0.42, lid, mouth: 'smirk', look: [-0.7, 0.75], headTilt: -6 + 3 * down, headNod: 4 * down, lean: -3 * down,
      browR: {lift: 0.24, tilt: -4}, browL: {lift: -0.04, tilt: -12},
      armL: {target: crossL, hand: 'fist', elbowDown: true},
      armR: {target: toBody(c, q[0], q[1], S3.vik.x, S3.vik.d), hand: 'open', elbowDown: false}, turn: -0.35, headTurn: -0.45, tieSway: -6 * press};
  }
  if (id === 'S4a' || id === 'S4b') {
    // shoves the block: leaning hard into it, feet slipping back
    const slip = Math.sin(t * 7) * 0.5 + 0.5;
    return {eyes: 'squeeze', mouth: 'grimace', turn: 0.9, headTurn: 0.8, lean: 18, spine: 10, headNod: 6,
      armL: {target: [150, -330], hand: 'open', elbowDown: true}, armR: {target: [170, -300], hand: 'open', elbowDown: true},
      legL: {hip: -30 - 16 * slip, knee: 14}, legR: {hip: -10 + 12 * slip, knee: 30}, lift: 0, tieSway: 14};
  }
  if (id === 'S6') {
    const pt = sm(t, CUTS.S6 + 0.1, CUTS.S6 + 0.4);
    return {eyes: 'half', lidL: 0.6, lidR: 0.32, lid, mouth, look: [0.4, -0.8], headTilt: -8, turn: 0.1, headTurn: 0.15,
      browR: {lift: 0.24, tilt: -4}, browL: {lift: -0.04, tilt: -12},
      armR: {sh: lerp(12, 165, pt), el: lerp(10, 6, pt), hand: pt > 0.3 ? 'point' : 'open'}, armL: {target: crossL, hand: 'fist', elbowDown: true}};
  }
  if (id === 'S12') {
    const pt = sm(t, T('aliens', 1) - 0.15, T('aliens', 1) + 0.12);
    const up: [number, number] = [-110, -560], up2: [number, number] = [110, -560];
    const m12 = mouthOf(t, VIK_W, 'grimace');
    return {eyes: 'wide', lid: 0, mouth: m12 === 'AI' ? 'O' : m12, look: pt > 0.5 ? [0.5, -0.9] : [0, -0.1], headTilt: 6 - 10 * pt,
      browL: {lift: 0.3, tilt: 14}, browR: {lift: 0.3, tilt: 14}, shrug: 10, lean: -2,
      armL: {target: up, hand: 'open', elbowDown: false},
      armR: pt > 0.02 ? {sh: lerp(-150, 168, pt), el: 6, hand: pt > 0.4 ? 'point' : 'open'} : {target: up2, hand: 'open', elbowDown: false},
      tieSway: Math.sin(t * 6) * 6};
  }
  if (id === 'S15') {
    // slumped, bare-headed, hands in pockets, tie drooping; never smiling
    const pk = (side: -1 | 1): Arm => ({target: [side * 34, -206], hand: 'fist', elbowDown: true});
    return {eyes: 'half', lidL: 0.6, lidR: 0.6, lid, mouth: 'frown', look: [-0.6, 0.4], headTilt: 6, headNod: 14, spine: 0, squash: 0.97, shrug: -12,
      browL: {lift: 0.1, tilt: -16}, browR: {lift: 0.1, tilt: -16}, turn: -0.35, headTurn: -0.45, armL: pk(-1), armR: pk(1), tieSway: 2};
  }
  return {eyes: 'half', mouth: 'smirk', lid, armL: {target: crossL, hand: 'fist', elbowDown: true}, armR: {target: crossR, hand: 'fist', elbowDown: true}};
};
const gusPose = (id: string, t: number, frame: number): Pose => {
  const lid = blinkLid(frame, [17.2, 23.8, 28.5, 33.9, 41.1]);
  if (id === 'S7') {
    const nod = Math.sin(clamp01(ramp(t, T('sledge') - 0.1, T('sledge') + 0.8)) * Math.PI) * 6;
    const press = sm(t, CUTS.S7 + 0.2, T('sledge'));
    const c7 = SHOTS12.find((x) => x.id === 'S7')!.cam(t), r7 = s7Rig(t, c7);
    return {eyes: 'squeeze', mouth: 'grimace', lid, look: [0.6, 0.3], turn: 0.55, headTurn: 0.45, headNod: nod + 4, lean: 8 + 10 * press, spine: 6 + 8 * press,
      legL: {hip: -14, knee: 18 + 10 * press}, legR: {hip: 16, knee: 10},
      armL: {target: rot(toBody(c7, r7.h2.x, r7.h2.y, S7.gus.x, S7.gus.d), -(8 + 10 * press)), hand: 'fist', elbowDown: true},
      armR: {target: rot(toBody(c7, r7.h1.x, r7.h1.y, S7.gus.x, S7.gus.d), -(8 + 10 * press)), hand: 'fist', elbowDown: true}};
  }
  if (id === 'S9') {
    const pour = sm(t, T('wets') - 0.4, T('wets'));
    return {eyes: 'open', mouth: 'smirk', lid, look: [0.7, 0.6], turn: 0.6, headTurn: 0.5, headNod: 4, lean: 4 + 4 * pour, spine: 6,
      armL: {target: [105, -165], hand: 'open', elbowDown: true}, armR: {target: [165, -180], hand: 'open', elbowDown: true}};
  }
  if (id === 'S11') {
    const pt = sm(t, CUTS.S11 + 0.3, CUTS.S11 + 0.8);
    return {eyes: 'open', mouth: 'smirk', lid, look: [-0.8, -0.3], turn: -0.5, headTurn: -0.6, lean: -2,
      armL: {sh: lerp(10, 80, pt), el: lerp(10, 4, pt), hand: pt > 0.3 ? 'point' : 'open'}, armR: {sh: 10, el: 20, hand: 'open'}};
  }
  if (id === 'S13') {
    const k = sm(t, CUTS.S13 + 0.1, CUTS.S13 + 1.0);
    return {eyes: 'open', mouth: 'smirk', lid, look: [0.8, 0.5], turn: 0.6, headTurn: 0.5, headNod: 6, spine: 6, lean: 4,
      armL: {target: [90, -330], hand: 'open', elbowDown: true}, armR: {target: [lerp(110, 220, k), -350], hand: 'open', elbowDown: true}};
  }
  if (id === 'S15') {
    const tip = sm(t, T('uses') - 0.1, T('wet') + 0.05);
    return {eyes: 'open', mouth: 'smirk', lid, look: [0.7, 0.6], turn: 0.55, headTurn: 0.45, headNod: 6 + 4 * tip, lean: 3 + 4 * tip, spine: 5,
      armL: {target: [100, -196], hand: 'open', elbowDown: true}, armR: {target: [132, -212 + 8 * tip], hand: 'open', elbowDown: true}};
  }
  return {eyes: 'open', mouth: 'smirk', lid, armL: {sh: 10, el: 10}, armR: {sh: 10, el: 10}};
};

// tiny saucer glints in Vik's eyes (head space)
const EyeSaucers: React.FC = () => {
  const S = SPEC.vik;
  const ex = Math.sin(S.eyePhi) * S.headR, ey = S.eyeY * S.headRy;
  return (
    <g>
      {[-1, 1].map((sd) => (
        <g key={sd} transform={`translate(${sd * ex + 3} ${ey - 2})`}>
          <path d={ellipseD(0, 0, 5.5, 1.8)} fill="#E8F2FF" />
          <path d="M -2.5 -0.6 Q 0 -4 2.5 -0.6 Z" fill="#9FFFD0" />
        </g>
      ))}
    </g>
  );
};

// ---------- the scene ----------
const SetLayers: React.FC<{t: number; cam: Cam3; sun: Sun; id: string; sid: string; children: React.ReactNode}> = ({t, cam, sun, id, sid, children}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <FlatDefs />
    <CoolDefs />
    <ShapeRimCtx.Provider value={false}>
      <GroundLookCtx.Provider value={SAND}>
        <Stage cam={cam} sun={sun} t={t} id={`${id}${sid}`}>
          <LightDefs />
          {children}
        </Stage>
      </GroundLookCtx.Provider>
    </ShapeRimCtx.Provider>
  </svg>
);
const Prop: React.FC<{x: number; d: number; name: string; children: React.ReactNode; blur?: number; rim?: number; haze?: number}> = ({x, d, name, children, blur, rim = 2, haze}) => (
  <Plane d={d} name={name} blur={blur} haze={haze}><g transform={`translate(${x} 0)`}><Lit rimPx={rim} core={10}>{children}</Lit></g></Plane>
);
const blockOnSledge = (side = true) => (
  <g>
    {side ? <Sledge w={SLEDGE_W} /> : <SledgeFront w={880} />}
    <g transform={`translate(0 ${side ? -74 : HAUL.deckY})`}><LimestoneBlock /></g>
  </g>
);

// default near dressing (screen-placed so every exterior shot carries it)
const DRESS = [
  {k: 'rope' as const, fx: 0.07, d: 1500}, {k: 'jar' as const, fx: 0.9, d: 1400}, {k: 'jar2' as const, fx: 0.96, d: 1460},
  {k: 'lever' as const, fx: 0.02, d: 1700, a: -6}, {k: 'rope' as const, fx: 0.82, d: 1900, s: 0.8},
];
const DRESS_S1 = [
  {k: 'rope' as const, fx: 0.68, d: 360}, {k: 'jar' as const, fx: 0.86, d: 420}, {k: 'jar2' as const, fx: 0.93, d: 470},
  {k: 'lever' as const, fx: 0.56, d: 520, a: -4}, {k: 'rope' as const, fx: 0.98, d: 700, s: 0.8},
];
const DRESS_S4 = [
  ...DRESS, {k: 'rope' as const, fx: 0.12, d: -1480, s: 0.7}, {k: 'jar' as const, fx: 0.9, d: -1380, s: 0.7}, {k: 'jar2' as const, fx: 0.99, d: -1300, s: 0.7},
  {k: 'lever' as const, fx: 0.55, d: -1200, a: -5, s: 0.7}, {k: 'rope' as const, fx: 0.7, d: -900, s: 0.6}, {k: 'jar2' as const, fx: 0.3, d: -700, s: 0.6},
];
const DRESS_NEAR = [
  {k: 'rope' as const, fx: 0.12, d: 120}, {k: 'jar' as const, fx: 0.86, d: 160}, {k: 'jar2' as const, fx: 0.95, d: 200},
  {k: 'lever' as const, fx: 0.45, d: 240, a: -4},
];
const PYR_AT: Record<string, number> = {S2a: 0.24, S2b: 0.2, S3: 0.3, S4a: 0.62, S4b: 0.3, S5: 0.78, S6: 0.25, S7: 0.62, S8: 0.5, S9: 0.3, S10: 0.5, S11: 0.82, S12: 0.75, S13: 0.25, S15: 0.62};

const GizaScene: React.FC<{t: number; frame: number; cam: Cam3; sun: Sun; shot: Shot12}> = ({t, frame, cam, sun, shot}) => {
  const id = shot.id;
  if (id === 'S14') return <SetLayers t={t} cam={cam} sun={sun} id={id} sid="main"><Chamber cam={cam} t={t} frame={frame} /></SetLayers>;
  const loop = id === 'S1';
  const tau = t;
  const count = id === 'S8' || id === 'S10';
  const dz = shiftAt(id, t);
  const vik = vikPose(id, t, frame);
  const gus = gusPose(id, t, frame);
  const capOn = (w = 0) => <UFOCap wob={w} />;
  const wobAt = (at: number) => Math.exp(-Math.max(0, t - at) * 4) * Math.sin(Math.max(0, t - at) * 22) * 26;

  let main: React.ReactNode = null;
  if (loop) {
    main = <Character who="nik" x={POS12.nik.x} d={POS12.nik.d} pose={nikPose(id, t, frame)} name="nik" />;
  } else if (id === 'S2a' || id === 'S2b' || id === 'S6' || id === 'S12') {
    const askew = id === 'S12' ? -16 : 0;
    const clones = id === 'S12' ? [0, 1, 2, 3, 4].map((k) => {
      // off duty: standing easy, forearms resting on the slack rope, a lazy sway; no lunges
      const sd = k % 2 ? 1 : -1;
      const relax: Pose = {eyes: 'half', mouth: 'smirk', lid: blinkLid(frame, [30.4 + k * 0.37, 31.5 + k * 0.21]), turn: sd * 0.35, headTurn: sd * 0.25, headTilt: sd * 4,
        lean: sd * 3 + 1.5 * Math.sin(t * 1.6 + k), spine: sd * 2,
        armL: {target: [-70, -300], hand: 'open', elbowDown: true}, armR: {target: [70, -300], hand: 'open', elbowDown: true},
        legL: {hip: 5, knee: 3}, legR: {hip: -5, knee: 3}, tieSway: Math.sin(t * 2 + k) * 3};
      return <Character key={k} who="vik" x={POS12.vik.x - 900 + k * 420} d={POS12.vik.d + 900 + k * 60} pose={relax} name={`c12${k}`} cap={capOn(Math.sin(t * 3 + k) * 4)} blur={6} />;
    }) : null;
    main = (
      <>
        {id === 'S12' ? <Plane d={POS12.vik.d + 960} name="rope12" blur={6}><path d={`M ${POS12.vik.x - 1400} -330 L ${POS12.vik.x + 1400} -290`} stroke="#D8B070" strokeWidth={22} /></Plane> : null}
        {clones}
        <Prop x={POS12.vik.x - 900} d={POS12.vik.d + 400} name="qblock"><LimestoneBlock /></Prop>
        <Character who="vik" x={POS12.vik.x} d={POS12.vik.d} pose={vik} name="vik"
          cap={<g>{id === 'S6' ? <EyeSaucers /> : null}<UFOCap wob={id === 'S2a' ? wobAt(T('obviously') + 0.1) : Math.sin(t * 3) * 3} askew={askew} /></g>} />
      </>
    );
  } else if (id === 'S3') {
    // the hand + cap come down on "cap"; the cap squashes, the antenna boings; hand presses on the dome
    const slapAt = T('cap');
    const landed = t >= slapAt;
    const land = aos(t, slapAt + 0.06, 0.28);
    const vh = hand('vik', vik, 1);
    const hp = fromBody(cam, vh, S3.vik.x, S3.vik.d);
    const kc = S3.cap.w / 148;
    const capX = landed ? S3.cap.x : hp.x + 6, capY = landed ? S3.cap.y : hp.y + 60 * kc;
    const sq = landed ? 1 - 0.14 * Math.exp(-(t - slapAt) * 14) : 1;
    const topY = S3.top * H;
    main = (
      <>
        <defs>
          <clipPath id="s3clip"><path d={`M 0 0 L ${W} 0 L ${W} ${topY} L ${0.62 * W} ${topY} L ${0.62 * W} ${0.6 * H} L ${0.36 * W} ${0.6 * H} L ${0.36 * W} ${topY} L 0 ${topY} Z`} /></clipPath>
          <linearGradient id="s3top" x1="0" y1={topY} x2="0" y2={H} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#F2E2BC" /><stop offset="1" stopColor="#E2CCA0" />
          </linearGradient>
        </defs>
        <BlockTopScreen y={topY} t={t} />
        {/* the cap's contact shadow, then the cap */}
        {landed ? <path d={ellipseD(S3.cap.x + 24, S3.cap.y + 8, S3.cap.w * 0.56, 26)} fill="#7A5A3A" opacity={0.28} /> : null}
        <g transform={`translate(${capX} ${capY}) scale(${kc} ${kc * sq})`}><CapProp wob={landed ? wobAt(slapAt) : Math.sin(t * 6) * 8} /></g>
        {landed && t < slapAt + 0.4 ? Array.from({length: 8}).map((_, i) => {
          const u = clamp01((t - slapAt) / 0.4), a2 = Math.PI * (i / 7);
          return <circle key={i} cx={S3.cap.x - Math.cos(a2) * (S3.cap.w * 0.5 + 60 * u)} cy={S3.cap.y - Math.sin(a2) * 30 * u} r={9 * (1 - u) + 3} fill="#F6E4C0" opacity={0.85 * (1 - u)} />;
        }) : null}
        <g clipPath="url(#s3clip)">
          <Character who="vik" x={S3.vik.x} d={S3.vik.d} pose={vik} name="vik3" cap={<CapHair />} shadow={false} />
        </g>
        {landed ? <path d={ellipseD(S3.cap.x, S3.cap.y - 4, 26 + 50 * land, 8)} fill="none" stroke="#FFF6DE" strokeWidth={4} opacity={0.6 * (1 - land)} /> : null}
      </>
    );
  } else if (id === 'S4a') {
    main = (
      <>
        <Prop x={S4.block.x} d={S4.block.d} name="block4"><LimestoneBlock /></Prop>
        <Character who="vik" x={S4.vik.x} d={S4.vik.d} pose={vik} name="vik4" cap={capOn(Math.sin(t * 10) * 6)}
          under={<g>{Array.from({length: 5}).map((_, k) => { const ph = (t * 2.2 + k * 0.2) % 1; return <circle key={k} cx={-60 - ph * 120} cy={-ph * (1 - ph) * 80} r={9} fill="#E8C48A" opacity={1 - ph} />; })}</g>} />
      </>
    );
  } else if (id === 'S4b') {
    // the beam settles level (damped): one full-size block vs two small cars
    const tilt = 14 * Math.exp(-(t - CUTS.S4b) * 1.6) * Math.cos((t - CUTS.S4b) * 4.2);
    const sc = S4.scale;
    const carW = (0.135 * W) / scaleAt(cam, sc.d) / sc.s;
    main = (
      <Plane d={sc.d} name="scale"><g transform={`translate(${sc.x} 0) scale(${sc.s})`}><Lit rimPx={2} core={10}>
        <BalanceScale tilt={tilt} arm={420} left={<g transform="translate(0 -6)"><LimestoneBlock s={1 / sc.s} /></g>}
          right={<g transform="translate(0 -6)"><g transform={`translate(${-carW * 0.53} 0)`}><ToyCar w={carW} c="#1F938F" /></g><g transform={`translate(${carW * 0.53} 0)`}><ToyCar w={carW} c="#F2A33A" /></g></g>} />
      </Lit></g></Plane>
    );
  } else if (id === 'S5') {
    const grow = 1.24 * sm(t, CUTS.S5 + 0.1, CUTS.S6 - 0.3);
    main = <Prop x={S5.stack.x} d={S5.stack.d} name="stack"><BlockStack rows={9} bw={120} grow={grow} /></Prop>;
  } else if (id === 'S7') {
    // Gus (foreground) bears down on one long lever; the block rises off its rollers and onto the sledge
    const sl = S7.sledge;
    const {bx, by, br, S: L0, E: L1} = s7Rig(t, cam);
    const lever = (
      <g>
        <path d={`M ${L0.x} ${L0.y} L ${L1.x} ${L1.y}`} stroke="#6E4428" strokeWidth={34} strokeLinecap="round" />
        <path d={`M ${L0.x} ${L0.y} L ${L1.x} ${L1.y}`} stroke="#A8693E" strokeWidth={26} strokeLinecap="round" />
        <path d={`M ${L0.x} ${L0.y - 7} L ${L1.x} ${L1.y - 6}`} stroke="#D59A62" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
      </g>
    );
    main = (
      <>
        <Plane d={sl.d} name="sledge7"><g transform={`translate(${sl.x} 0)`}><Lit rimPx={2} core={10}>
          <Sledge w={SLEDGE_W} />
          <path d={`M ${-SLEDGE_W / 2 - 40} -66 Q ${-SLEDGE_W / 2 - 240} -20 ${-SLEDGE_W / 2 - 420} 0`} stroke="#D8B070" strokeWidth={16} fill="none" />
          {/* rollers the block comes off */}
          {[0, 1, 2].map((i) => <path key={i} d={ellipseD(-200 - BLOCK.w / 2 - 120 + i * 90, -18, 22, 18)} fill="#8E5735" />)}
          {/* fulcrum log */}
          <path d={ellipseD(bx - BLOCK.w / 2 - 20, -30, 60, 32)} fill="#7A4A2C" />
          <g transform={`translate(${bx} ${by}) rotate(${br})`}><LimestoneBlock /></g>
          <g transform={`translate(${SLEDGE_W * 0.7} 0)`}><RopeCoil r={90} /></g>
          <g transform={`translate(${-SLEDGE_W * 1.6} 0)`}><ClayJar h={160} /></g>
        </Lit></g></Plane>
        <Character who="gus" x={S7.gus.x} d={S7.gus.d} pose={gus} name="gus7" />
        {lever}
      </>
    );
  } else if (id === 'S9') {
    const pour = sm(t, T('wets') - 0.4, T('wets'));
    const wet = sm(t, T('wets'), T('sand') + 0.5);
    const gh = hand('gus', gus, 1);
    const jr = lerp(10, 80, pour) * Math.PI / 180;
    const jo: [number, number] = [gh[0] + 20, gh[1] + 40];
    const mouth = fromBody(cam, [jo[0] + 125 * Math.sin(jr), jo[1] - 125 * Math.cos(jr)], S9.gus.x, S9.gus.d);
    const frontX = S9.sledge.x - SLEDGE_W / 2 - 40;
    const gy = project(cam, frontX, 0, S9.sledge.d).y;
    const land = {x: mouth.x + 16, y: gy - 6};
    main = (
      <>
        <Plane d={S9.sledge.d + 4} name="sand9"><g transform={`translate(${frontX - 90} 0)`}>
          <WetSand k={wet} w={700} t={t} />
          <SandRidge k={1 - 0.75 * wet} w={300} />
        </g></Plane>
        <Prop x={S9.sledge.x} d={S9.sledge.d} name="sledge9">{blockOnSledge()}</Prop>
        <Character who="gus" x={S9.gus.x} d={S9.gus.d} pose={gus} name="gus9">
          <g transform={`translate(${jo[0]} ${jo[1]}) rotate(${lerp(10, 80, pour)})`}><ClayJar h={130} /></g>
        </Character>
        {pour > 0.5 ? (
          <g>
            <path d={`M ${mouth.x} ${mouth.y} Q ${mouth.x + 30} ${lerp(mouth.y, land.y, 0.4)} ${land.x} ${land.y}`} stroke="#5FA8D0" strokeWidth={20} fill="none" strokeLinecap="round" opacity={0.55} />
            <path d={`M ${mouth.x} ${mouth.y} Q ${mouth.x + 30} ${lerp(mouth.y, land.y, 0.4)} ${land.x} ${land.y}`} stroke="#9FD8F0" strokeWidth={12} fill="none" strokeDasharray="26 12" strokeDashoffset={-t * 320} />
            {[0, 1, 2, 3].map((i) => { const ph = (t * 3 + i * 0.25) % 1; return <circle key={i} cx={land.x + (i - 1.5) * 22 * ph} cy={land.y - 24 * Math.sin(ph * Math.PI)} r={6} fill="#BFE6FF" opacity={1 - ph} />; })}
          </g>
        ) : null}
      </>
    );
  } else if (id === 'S11') {
    const hi = sm(t, CUTS.S11 + 0.6, CUTS.S11 + 1.2);
    main = (
      <>
        <Prop x={S11.wall.x} d={S11.wall.d} name="wall11"><TombWall w={1300} h={900} hi={hi} pourX={S11.pour.x} /><g transform={`translate(${S11.pour.x + 40} ${S11.plaque.y}) scale(${S11.plaque.s})`}><Plaque text="TOMB OF DJEHUTIHOTEP · ~1880 BC" w={620} /></g></Prop>
        <Character who="gus" x={S11.gus.x} d={S11.gus.d} pose={gus} name="gus11" />
      </>
    );
  } else if (id === 'S13') {
    const k = sm(t, CUTS.S13 + 0.1, CUTS.S13 + 1.0);
    const pw = (0.6 * W) / scaleAt(cam, S13.block.d);
    main = (
      <>
        <Character who="gus" x={S13.gus.x} d={S13.gus.d} pose={gus} name="gus13" />
        <Prop x={S13.block.x} d={S13.block.d} name="block13"><LimestoneBlock />
          <g transform={`translate(${-pw / 2} ${-BLOCK.h - 150})`}><Papyrus w={pw} h={280} k={0.12 + 0.88 * k} /></g>
        </Prop>
      </>
    );
  } else if (id === 'S15') {
    // Gus scoops with the UFO cap (held dome-down as a bowl) and tips it: the stream lands just ahead of the runners
    const tip = sm(t, T('uses') - 0.1, T('wet') + 0.05);
    const pouring = sm(t, T('uses') + 0.1, T('wet')) * (1 - 0.6 * sm(t, T('sand', 2) + 0.4, CUTS.S16));
    const gh = hand('gus', gus, 1);
    const th = lerp(-8, 44, tip);
    const ks = 0.68;
    const a = (th * Math.PI) / 180;
    const lip = fromBody(cam, [gh[0] + 74 * ks * Math.cos(a), gh[1] + 8 + 74 * ks * Math.sin(a)], S15.gus.x, S15.gus.d);
    const gy = project(cam, S15.front, 0, S15.sledge.d).y; const land = {x: lip.x - 14, y: gy};
    const wet = sm(t, T('wet') - 0.2, T('sand', 2) + 0.3);
    main = (
      <>
        <Team15 cam={cam} t={t} frame={frame} />
        <Plane d={S15.sledge.d - 4} name="sand15"><g transform={`translate(${S15.front + 220} 0)`}><WetSand k={0.4 + 0.6 * wet} w={700} t={t} /></g></Plane>
        <Prop x={S15.sledge.x} d={S15.sledge.d} name="sledge15"><g transform="scale(-1 1)">{blockOnSledge()}</g></Prop>
        <Character who="vik" x={S15.vik.x} d={S15.vik.d} pose={vik} name="vik15" cap={<CapHair />}>
          {([-1, 1] as const).map((sd) => { const h = hand('vik', vik, sd); return (
            <g key={sd} transform={`translate(${h[0]} ${h[1] - 4})`}><path d={rrectD(-24, -14, 48, 30, 5)} fill="#1A807C" /><path d="M -24 -14 L 24 -14" stroke="#11605D" strokeWidth={4} /></g>); })}
        </Character>
        <Character who="gus" x={S15.gus.x} d={S15.gus.d} pose={gus} name="gus15">
          <g transform={`translate(${gh[0]} ${gh[1] + 8}) rotate(${th})`}><CapProp s={ks} flip water={1 - 0.5 * pouring} /></g>
        </Character>
        {pouring > 0.02 ? (
          <g opacity={Math.min(1, pouring * 2)}>
            {(() => { const q = `M ${lip.x} ${lip.y} Q ${lip.x + 6} ${lerp(lip.y, land.y, 0.5)} ${land.x} ${land.y}`; return (<>
              <path d={q} stroke="#3F86B8" strokeWidth={46} fill="none" strokeLinecap="round" opacity={0.6} />
              <path d={q} stroke="#8FD0F0" strokeWidth={30} fill="none" strokeLinecap="round" opacity={0.95} />
              <path d={q} stroke="#E6F7FF" strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray="34 26" strokeDashoffset={-t * 420} />
              <ellipse cx={land.x} cy={land.y + 4} rx={70} ry={16} fill="#8FD0F0" opacity={0.7} /></>); })()}
            {[0, 1, 2, 3, 4, 5].map((i) => { const ph = (t * 3 + i * 0.17) % 1; return <circle key={i} cx={land.x + (i - 2.5) * 40 * ph} cy={land.y - 50 * Math.sin(ph * Math.PI)} r={10} fill="#BFE6FF" opacity={1 - ph} />; })}
          </g>
        ) : null}
      </>
    );
  }

  const exterior = !count;
  return (
    <>
      <SetLayers t={t} cam={cam} sun={sun} id={id} sid="sky">
        <GizaFar t={t} unfinished={loop} rays={loop ? 0.12 : 0.16} pyrAt={loop ? undefined : PYR_AT[id]} boatAt={id === 'S13' ? 0.7 : undefined} />
        {id === 'S6' ? (
          <g opacity={0.65}>
            <defs><filter id="s6soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={10} /></filter></defs>
            <g filter="url(#s6soft)">
              <Beam x0={0.72 * W} y0={0.1 * H} x1={0.8 * W} y1={0.7 * H} w0={90} w1={420} t={t} id="s6bm" o={0.7} />
              <g transform={`translate(${0.72 * W} ${0.09 * H}) rotate(${Math.sin(t * 3) * 4})`}><Saucer w={300} t={t} /></g>
            </g>
          </g>
        ) : null}
      </SetLayers>
      <SetLayers t={t} cam={cam} sun={sun} id={id} sid="ground">
        <GizaGround t={t} tracks={!loop && !count} />
        <NearProps items={loop ? DRESS_S1 : id === 'S4a' || id === 'S4b' ? DRESS_S4 : id === 'S11' ? [...DRESS, ...DRESS_NEAR] : DRESS} />
      </SetLayers>
      <SetLayers t={t} cam={cam} sun={sun} id={id} sid="main">
        {count ? (
          <>
            {id === 'S10' ? (
              <Plane d={HAUL.sledgeD - dz - 260} name="wet10"><g transform="translate(0 0)">
                <path d={ellipseD(0, 0, 900, 320)} fill="#9A6E44" />
                <path d={ellipseD(0, -30, 640, 200)} fill="#87603C" opacity={0.6} />
                {Array.from({length: 18}).map((_, i) => <circle key={i} cx={(rnd(i) - 0.5) * 1300} cy={(rnd(i + 4) - 0.5) * 360} r={7} fill="#FFF6DE" opacity={(0.4 + 0.6 * Math.abs(Math.sin(t * 5 + i))) * 0.8} />)}
                <path d={ellipseD(-200, -60, 420, 26)} fill="#FFE7B8" opacity={0.25} />
              </g></Plane>
            ) : null}
            <Prop x={0} d={HAUL.sledgeD - dz} name="sledge8" rim={3} haze={0.04} blur={0.6}>{blockOnSledge(false)}</Prop>
            {id === 'S8' ? <Plane d={HAUL.sledgeD - dz - 140} name="ridge" haze={0.04} blur={0.6}><SandRidgeFront w={1000} h={95} /></Plane> : null}
            <RopeTeams cam={cam} t={t} frame={frame} id={id} />
          </>
        ) : main}
        <Dust n={40} dMin={150} dMax={1400} />
      </SetLayers>
      {loop ? (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
          <S1Action cam={cam} tau={tau} t={t} />
        </svg>
      ) : null}
      {exterior || count ? (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
          <FgGrainsScreen id={`${id}fg`} side={loop ? 'R' : 'both'} n={loop ? 16 : 18} />
        </svg>
      ) : null}
    </>
  );
};

// ---------- cards ----------
const Card: React.FC<{t: number; at: number; until: number; label?: string; word: React.ReactNode; y: number; big?: boolean; size?: number}> = ({t, at, until, label, word, y, big, size}) => {
  if (t < at || t >= until) return null;
  const k = at <= 0 ? 1 : Math.min(1, (t - at) / 0.3);
  const p = 1 - Math.pow(1 - k, 3) + Math.sin(k * Math.PI) * 0.12;
  return (
    <div style={{position: 'absolute', left: 0, width: '100%', top: `${y * 100}%`, display: 'flex', justifyContent: 'center', fontFamily: FONT}}>
      <div style={{
        transform: `translateY(-50%) scale(${at <= 0 ? 1 : p}) rotate(${(1 - k) * -5 - 1.5}deg)`, opacity: Math.min(1, k * 2.5),
        background: `linear-gradient(170deg, ${C.indigo} 0%, ${C.indigoDeep} 100%)`, border: `${big ? 9 : 7}px solid ${C.accent}`, borderRadius: big ? 30 : 24,
        padding: big ? '16px 40px 10px' : '10px 30px 4px', textAlign: 'center', boxShadow: `0 ${big ? 10 : 8}px 0 ${C.ink}, 0 18px 40px rgba(20,16,60,0.45)`, maxWidth: 1000,
      }}>
        {label ? <div style={{color: C.accent, fontWeight: 800, fontSize: big ? 40 : 34, letterSpacing: 5, textTransform: 'uppercase', lineHeight: 1}}>{label}</div> : null}
        <div style={{color: C.white, fontWeight: 800, fontSize: size ?? (big ? 84 : 60), lineHeight: 1.05, textShadow: big ? `0 6px 0 ${C.ink}` : undefined, whiteSpace: 'pre'}}>{word}</div>
      </div>
    </div>
  );
};
const MuseumLabel: React.FC<{t: number; at: number; until: number; x: number; y: number; text: string}> = ({t, at, until, x, y, text}) => {
  if (t < at || t >= until) return null;
  const k = Math.min(1, (t - at) / 0.25);
  return (
    <div style={{position: 'absolute', left: `${x * 100}%`, top: `${y * 100}%`, transform: `translate(-50%, -50%) scale(${0.9 + 0.1 * k})`, opacity: k, fontFamily: FONT}}>
      <div style={{background: '#F4ECDA', color: '#2A2440', padding: '10px 20px 8px', borderRadius: 6, borderLeft: `8px solid ${C.accent}`, boxShadow: '0 6px 0 rgba(20,16,60,0.6)'}}>
        <div style={{fontSize: 22, fontWeight: 700, letterSpacing: 3, opacity: 0.7, lineHeight: 1}}>GANG MARK · RED OCHRE</div>
        <div style={{fontSize: 46, fontWeight: 800, lineHeight: 1.1}}>{text}</div>
      </div>
    </div>
  );
};

// ---------- captions at 78 % (brief 74–82 %), nudged only to clear a face ----------
type Face = {y0: number; y1: number; x0: number; x1: number};
const castAt = (id: string, t: number): {who: Who; x: number; d: number; pose: Pose}[] => {
  const f = Math.round(t * FPS);
  if (id === 'S1' || id === 'S16') return [{who: 'nik', ...POS12.nik, pose: nikPose(id, t, f)}];
  if (['S2a', 'S2b', 'S6', 'S12'].includes(id)) return [{who: 'vik', ...POS12.vik, pose: vikPose(id, t, f)}];
  if (id === 'S3') return [{who: 'vik', ...S3.vik, pose: vikPose(id, t, f)}];
  if (id === 'S4a') return [{who: 'vik', ...S4.vik, pose: vikPose(id, t, f)}];
  if (id === 'S7') return [{who: 'gus', ...S7.gus, pose: gusPose(id, t, f)}];
  if (id === 'S9') return [{who: 'gus', ...S9.gus, pose: gusPose(id, t, f)}];
  if (id === 'S11') return [{who: 'gus', ...S11.gus, pose: gusPose(id, t, f)}];
  if (id === 'S13') return [{who: 'gus', ...S13.gus, pose: gusPose(id, t, f)}];
  if (id === 'S15') return [{who: 'gus', ...S15.gus, pose: gusPose(id, t, f)}, {who: 'vik', ...S15.vik, pose: vikPose(id, t, f)}];
  if (id === 'S8' || id === 'S10') return ALL40.filter((h) => h.i < 3).map((h) => ({who: 'vik' as Who, x: h.x, d: h.d - shiftAt(id, t), pose: haulPose(h, t, f, id === 'S10' ? 1 : 0)}));
  return [];
};
export const facesAt = (t: number): Face[] => {
  const sh = shot12At(t);
  const cam = sh.cam(Math.min(t, sh.to));
  if (sh.id === 'S14') return [{x0: 0.25, x1: 0.95, y0: 0.55, y1: 0.7}];
  const extra: Face[] = sh.id === 'S15' ? [{x0: 0.3, x1: 0.66, y0: 0.6, y1: 0.83}] : [];
  return castAt(sh.id, t).map((c) => {
    const [hx, hy] = rot([headCenter(c.who)[0], headCenter(c.who)[1] - (c.pose.headNod ?? 0) * 0], c.pose.lean ?? 0);
    const p = project(cam, c.x + hx, hy, c.d);
    const r = SPEC[c.who].headR * p.s * (c.who === 'gus' ? 1.5 : 1.1);
    return {y0: (p.y - r) / H, y1: (p.y + r) / H, x0: (p.x - r) / W, x1: (p.x + r) / W};
  }).concat(extra);
};
export const captionY = (t0: number, w: number, h: number) => {
  const fs = facesAt(t0);
  const clear = (y: number) => fs.every((f) => f.x1 < 0.5 - w / 2 || f.x0 > 0.5 + w / 2 || y + h / 2 + 0.008 < f.y0 || y - h / 2 - 0.008 > f.y1);
  for (const y of [0.78, 0.74, 0.82, 0.86, 0.7, 0.66]) if (clear(y)) return y;
  return 0.8;
};

// S5 counter: rolls 0 → 2,300,000 with the stacking
const Counter: React.FC<{t: number}> = ({t}) => {
  const k = EASE.out(ramp(t, CUTS.S5 + 0.1, CUTS.S6 - 0.4));
  return <span>{Math.round(2300000 * k).toLocaleString('en-US')} BLOCKS</span>;
};

export const Pyr12: React.FC = () => {
  useFontsReady();
  const f = useCurrentFrame();
  const t = f / FPS;
  const shot = shot12At(t);
  const cam = shot.cam(Math.min(t, shot.to));
  const sun: Sun = shot.id === 'S14' ? S14_LAMP : GIZA_SUN;
  const isLoop = shot.id === 'S16';
  const tE = t - T_LAST, fE = f - (FRAMES12 - 1);
  const silent = Boolean((getInputProps() as {silent?: boolean}).silent);
  return (
    <AbsoluteFill style={{background: '#3A4F7A'}}>
      {/* S16 replays S1 on S1's own clock (tE = 0 on the last frame), so the last frame equals frame 0 */}
      <GizaScene t={isLoop ? tE : t} frame={isLoop ? fE : f} cam={cam} sun={sun} shot={isLoop ? SHOTS12[0] : shot} />
      <Grade script={shot.id === 'S14' ? {...SCRIPT_GOLDEN, warm: 'rgba(255,170,80,0.08)', vignette: 0.6} : {...SCRIPT_GOLDEN, warm: 'rgba(255,186,98,0.07)'}} frame={isLoop ? fE + 16800 : f} grain={0.022} edge={0.8} />
      {isLoop ? <Card t={tE + 1} at={0.7} until={9} word={'DID ALIENS BUILD\nTHE PYRAMIDS?'} y={0.09} big size={72} /> : null}
      <Card t={t} at={0} until={CUTS.S2a} word={'DID ALIENS BUILD\nTHE PYRAMIDS?'} y={0.09} big size={72} />
      <Card t={t} at={T('obviously')} until={CUTS.S3} label="The bet" word="VIK'S UFO CAP" y={0.12} />
      <Card t={t} at={T('two') - 0.1} until={CUTS.S5} word={'1 BLOCK ≈ 2.5 t\n≈ 2 SMALL CARS'} y={0.1} size={56} />
      <Card t={t} at={CUTS.S5 + 0.1} until={CUTS.S6} word={<Counter t={t} />} y={0.1} size={60} />
      <Card t={t} at={CUTS.S8 + 0.15} until={CUTS.S9} word="DRY SAND: 40 VIKS" y={0.08} />
      <Card t={t} at={POPS10[4] + 0.2} until={CUTS.S11} word={'WET SAND: 20 VIKS\n· ½ THE CREW ·'} y={0.09} size={56} />
      <Card t={t} at={CUTS.S13 + 0.3} until={CUTS.S14} word={"MERER'S LOGBOOK\n~4,500 YEARS OLD · FOUND 2013"} y={0.1} size={46} />
      <MuseumLabel t={t} at={CUTS.S14 + 0.4} until={CUTS.S15} x={0.5} y={0.14} text="FRIENDS OF KHUFU" />
      {t < END12 ? <Captions words={WORDS12} size={68} placeAt={(t0, _t1, w, h) => captionY(t0, w, h)} /> : null}
      {silent ? null : <Audio src={staticFile('vo/12-pyramid-aliens.mp3')} />}
    </AbsoluteFill>
  );
};

export {SHOTS12};
export const _unused = {Glow, PYR_CUT};
