// Short #12 — Did Aliens Build the Pyramids? (flat geo v3, golden-hour GeoGiza set).
// Layers per frame: sky + far set / ground + mid set / main (props, cast) / screen overlays (saucer, beam) /
// grade / cards / captions. Shot plan in plan12.ts.
import React from 'react';
import {AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from '../../overlays/Captions';
import {useFontsReady} from '../../overlays/fonts';
import {C, FONT} from '../../theme';
import {lipSync} from '../../flatgeo/lipsync';
import {Mouth, Pose, Puppet, SPEC, handPos, headCenter} from '../../flatgeo/Rig';
import {FlatDefs, ShapeRimCtx, Who, circleD, ellipseD} from '../../flatgeo/style';
import {Cam3, H, W, project, scaleAt} from '../camera';
import {Grade, SCRIPT_GOLDEN} from '../grade';
import {GroundLookCtx} from '../ground';
import {CastShadow, Dust, Glow, LightDefs, Lit} from '../light';
import {EASE, FPS, blinkLid, lag} from '../motion';
import {
  BLOCK, Beam, ChamberWall, ClayJar, GangMark, LimestoneBlock, OilLamp, Rope, RopeCoil, Saucer, SandRidge, Sledge, UFOCap, WetSand,
} from '../props12';
import {FgGrainsScreen, GizaFar, GizaGround, NearProps, SAND} from '../sets/GeoGiza';
import {Plane, Stage, Sun} from '../Stage';
import {
  CUTS, DEPTH12, GIZA_SUN, HAUL, HERO, POS12, S1_LAND, SAUCER, SHOTS12, Shot12, T, TE, T_LAST, WORDS12, clamp01, lerp, shot12At,
} from './plan12';

export {FRAMES12, SECONDS12} from './plan12';

const ramp = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const sm = (t: number, a: number, b: number) => EASE.inOut(ramp(t, a, b));
const twos = (t: number) => Math.floor(t * 15) / 15;
const rnd = (i: number) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };

const byVoice = (v: string) => WORDS12.filter((w) => w.voice?.toLowerCase().startsWith(v));
const NIK_W = byVoice('nik');
const VIK_W = byVoice('vik');
const mouthOf = (t: number, words: typeof WORDS12, idle: Mouth) => lipSync(twos(t), words, idle) ?? idle;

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

const Character: React.FC<{who: Who; x: number; d: number; pose: Pose; name: string; cap?: React.ReactNode; holdR?: React.ReactNode; holdL?: React.ReactNode; mid?: React.ReactNode; children?: React.ReactNode; opacity?: number; blur?: number; haze?: number; shadow?: boolean; rim?: number}> = ({
  who, x, d, pose, name, cap, holdR, holdL, mid, children, opacity, blur, haze = 0, shadow = true, rim = 2.5,
}) => {
  const shawl = who === 'gus';
  const cuff = who === 'vik' ? 0.6 : 1;
  return (
    <Plane d={d} name={name} haze={haze} opacity={opacity} blur={blur}>
      <g transform={`translate(${x} 0)`}>
        {shadow ? <CastShadow><Puppet who={who} pose={pose} shadow={false} shawl={shawl} cuff={cuff} headwear={cap} /></CastShadow> : null}
        <g filter="url(#coolrim12)">
          <Lit rimPx={rim} core={14}><Puppet who={who} pose={pose} shawl={shawl} cuff={cuff} holdR={holdR} holdL={holdL} mid={mid} headwear={cap} /></Lit>
        </g>
        {children}
      </g>
    </Plane>
  );
};

// ---------- S1 / S16: the saucer + beam + block (screen space) ----------
// tau = time in the S1 action (S1: t; S16: t - T_LAST, so the loop's last frame equals S1 frame 0)
const heroTop = (cam: Cam3) => {
  const top = HERO.h * 0.66; // the unfinished top platform
  const b = HERO.h * HERO.sx;
  const tb = b * (1 - 0.66);
  const p = project(cam, HERO.x + tb * 0.1, -top - HERO.h * 0.03, DEPTH12.pyr);
  return {x: p.x, y: p.y, w: 2 * tb * p.s};
};
const S1Action: React.FC<{cam: Cam3; tau: number; t: number}> = ({cam, tau, t}) => {
  const top = heroTop(cam);
  // saucer: in S16 it glides in from the upper right ("just appearing"); hover + wobble
  const enter = EASE.out(clamp01((tau + 1.9) / 1.6));
  const sx = lerp(W + SAUCER.w, SAUCER.x, enter) + Math.sin(t * 1.7) * 6;
  const sy = lerp(SAUCER.y - 140, SAUCER.y, enter) + Math.sin(t * 2.3) * 5;
  const wob = Math.sin(t * 3.1) * 4 + Math.sin(t * 7.3) * 1.2;
  const beamO = clamp01((tau + 0.7) / 0.3);
  // the block: in the beam, floats up from below the top, then settles on the top step by 1.5 s
  const bw = 0.12 * W;
  const s = bw / BLOCK.w;
  const restY = top.y - 2; // block bottom on the platform
  const rise = EASE.inOut(clamp01((tau + 0.6) / 1.4)); // tau -0.6 .. 0.8: lower → hover above the step
  const yHover = restY - 0.07 * H;
  const settle = clamp01((tau - 0.85) / 0.55); // 0.85 .. 1.4: drop with overshoot
  const ov = settle > 0 ? EASE.aos(settle) : 0;
  const by = tau < 0.85 ? lerp(restY + 0.08 * H, yHover, rise) + Math.sin(t * 5) * 3 : lerp(yHover, restY, ov);
  const brot = tau < 1.4 ? Math.sin(t * 2.6) * 6 * (1 - settle) : 0;
  const bo = clamp01((tau + 0.6) / 0.25);
  const landed = tau >= 1.4;
  const puff = clamp01((tau - 1.3) / 0.6);
  return (
    <g>
      {beamO > 0 ? <Beam x0={sx} y0={sy + SAUCER.w * 0.06} x1={top.x} y1={top.y + 0.035 * H} w0={SAUCER.w * 0.3} w1={top.w * 0.9} o={0.85 * beamO * (landed ? 0.85 : 1)} t={t} id="s1bm" /> : null}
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

// ---------- S8 / S10: the rope teams ----------
const SLEDGE_FRONT = HAUL.sledgeX - 470;
const glideAt = (id: string, t: number) => (id === 'S10' ? (t - CUTS.S10) * 140 : id === 'S8' ? (t - CUTS.S8) * 28 : 0);
type Hauler = {row: number; i: number; x: number; d: number; vanish?: number};
const haulers = (): Hauler[] => {
  const out: Hauler[] = [];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 10; i++) {
    const d = HAUL.dFront(r) + i * HAUL.pitchD;
    out.push({row: r, i, x: HAUL.rowX(r) + (d - HAUL.dFront(0)) * HAUL.slope, d});
  }
  return out;
};
const ALL40 = haulers();
// S10: 20 vanish 4 at a time (5 pops), leaving rows 0 and 1 (2 ropes × 10)
export const POPS10 = [0, 1, 2, 3, 4].map((k) => CUTS.S10 + 0.25 + k * 0.28);
const vanishGroup = (h: Hauler) => (h.row < 2 ? -1 : Math.floor(((h.row - 2) * 10 + h.i) / 4));

const haulPose = (h: Hauler, t: number, frame: number, wet: number): Pose => {
  const ph = t * (wet ? 3.2 : 2.0) + h.i * 0.7 + h.row * 1.3;
  const step = Math.sin(ph);
  const strain = 1 - 0.7 * wet;
  return {
    eyes: strain > 0.6 ? 'squeeze' : 'half', mouth: strain > 0.6 ? 'grimace' : 'smirk', turn: -0.45, headTurn: -0.3,
    lean: -(5 * strain + 2) + step * 1.5, spine: 10 * strain, headTilt: -4 + step * 2, headNod: 8 * strain, squash: 1 - 0.04 * strain, lid: blinkLid(frame, [19.5 + h.i * 0.3]),
    browL: {lift: 0.1, tilt: 14 * strain}, browR: {lift: 0.1, tilt: 14 * strain},
    armL: {target: [30, -330], hand: 'fist', elbowDown: true}, armR: {target: [62, -300], hand: 'fist', elbowDown: true},
    legL: {hip: -6 + 6 * step, knee: 12 + 8 * Math.max(0, step)}, legR: {hip: 6 - 6 * step, knee: 12 + 8 * Math.max(0, -step)},
    tieSway: 18 * strain + 4 * step,
  };
};
const rot = (p: [number, number], deg: number): [number, number] => {
  const a = (deg * Math.PI) / 180;
  return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
};

const RopeTeams: React.FC<{cam: Cam3; t: number; frame: number; id: string}> = ({cam, t, frame, id}) => {
  const wet = id === 'S10' ? 1 : 0;
  const glide = glideAt(id, t); // depth the team has come toward the lens
  const list = ALL40.map((h) => {
    const g = vanishGroup(h);
    const v = id === 'S10' && g >= 0 ? clamp01((t - POPS10[g]) / 0.18) : 0;
    return {...h, d: h.d - glide, x: h.x - glide * HAUL.slope, vanish: v};
  }).filter((h) => (h.vanish ?? 0) < 1);
  // rope polyline per row: sledge attach → each hauler's hands (screen space), drawn behind the row
  const rows = [3, 2, 1, 0];
  const out: React.ReactNode[] = [];
  for (const r of rows) {
    const row = list.filter((h) => h.row === r).sort((a, b) => b.d - a.d);
    if (!row.length) continue;
    const att = project(cam, SLEDGE_FRONT - glide * HAUL.slope - 10, -60, HAUL.sledgeD - glide);
    const pts: [number, number][] = [[att.x, att.y]];
    for (const h of row) {
      const pz = haulPose(h, t, frame, wet);
      const hp = rot(handPos('vik', pz, -1), pz.lean ?? 0);
      const p = project(cam, h.x + hp[0], hp[1], h.d);
      pts.push([p.x, p.y]);
    }
    const s0 = scaleAt(cam, row[0].d);
    const dd = pts.map((p, k) => `${k ? 'L' : 'M'} ${p[0]} ${p[1]}`).join(' ');
    out.push(
      <g key={`rope${r}`} opacity={1 - r * 0.12}>
        <path d={dd} stroke="#9C7440" strokeWidth={Math.max(4, 22 * s0)} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <path d={dd} stroke="#D8B070" strokeWidth={Math.max(3, 15 * s0)} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      </g>,
    );
    for (const h of row) {
      const pz = haulPose(h, t, frame, wet);
      const near = h.i < 3 && !wet;
      const v = h.vanish ?? 0;
      const sweat = near ? (
        <g>
          {[0, 1].map((k) => {
            const ph = ((t * 1.4 + k * 0.5 + h.i * 0.3) % 1);
            return <path key={k} d={`M ${-52 + k * 100} ${-560 + ph * 90} q -9 14 0 20 q 9 -6 0 -20 Z`} fill="#BFE6FF" opacity={0.9 * Math.sin(ph * Math.PI)} />;
          })}
        </g>
      ) : null;
      out.push(
        <Character key={`h${h.row}-${h.i}`} who="vik" x={h.x} d={h.d} pose={pz} name={`h${h.row}${h.i}`} haze={h.row * 0.08}
          cap={<UFOCap wob={Math.sin(t * 9 + h.i) * 10} />} opacity={1 - v} shadow={h.row < 2} rim={h.row ? 1.5 : 2.5}>
          {sweat}
          {v > 0 ? <g opacity={1}>{Array.from({length: 8}).map((_, k) => { const a = (k / 8) * Math.PI * 2; const R = 60 + 200 * v; return <circle key={k} cx={Math.cos(a) * R} cy={-260 + Math.sin(a) * R} r={22 * (1 - v) + 6} fill="#FFF3D0" />; })}</g> : null}
        </Character>,
      );
    }
  }
  return <>{out}</>;
};

// ---------- S14: the relieving chamber interior (its own set) ----------
const S14_LAMP: Sun = {sx: 0.36 * W, sy: 0.55 * H, dir: [0.6, -0.2], color: '#FFB547', intensity: 1, fill: '#2A2A5E', sky: '#3A3456', shadow: {kx: 0.6, ky: 0.2, o: 0.35}};
const Chamber: React.FC<{cam: Cam3; t: number; frame: number}> = ({cam, t, frame}) => {
  const flick = 1 + 0.06 * Math.sin(t * 17) + 0.04 * Math.sin(t * 31 + 1);
  const gusP: Pose = {
    eyes: 'open', mouth: 'smirk', lid: blinkLid(frame, [37.6, 39.4]), look: [-0.7, -0.4], turn: -0.35, headTurn: -0.55, headTilt: -6,
    armL: {target: [-210, -360], hand: 'fist', elbowDown: true}, armR: {sh: 14, el: 30, hand: 'open'},
  };
  const nikP: Pose = {
    eyes: 'wide', mouth: 'O', look: [-0.8, -0.5], turn: -0.3, headTurn: -0.45, headTilt: -8, lean: -4,
    browL: {lift: 0.3, tilt: 8}, browR: {lift: 0.3, tilt: 8}, lid: blinkLid(frame, [38.8]),
    armL: {target: [-40, -170], hand: 'open', elbowDown: true}, armR: {target: [20, -160], hand: 'open', elbowDown: true},
  };
  const gusX = -40, gusD = 300;
  const lamp = handPos('gus', gusP, -1);
  const lampW = project(cam, gusX + lamp[0] + 40, lamp[1] - 30, gusD);
  return (
    <>
      <Plane d={1100} name="cwall" haze={0}>
        <ChamberWall w={4200} h={1500} />
        <g transform="translate(-20 -1000)"><GangMark s={1.4} /></g>
        <g transform="translate(700 -560) rotate(-4)"><GangMark s={0.55} reveal={0.6} /></g>
        {/* chisel scars + mason's lines */}
        {Array.from({length: 18}).map((_, i) => <path key={i} d={`M ${-1800 + i * 210} ${-200 - (i % 4) * 280} l 36 -20`} stroke="#4E4458" strokeWidth={8} strokeLinecap="round" opacity={0.6} />)}
        <path d="M -2000 -1240 L 2000 -1250" stroke="#B8402A" strokeWidth={6} strokeDasharray="40 30" opacity={0.6} />
      </Plane>
      {/* floor: rough slab with rubble, a rope coil, a basket and a ladder */}
      <Plane d={700} name="cfloor" haze={0}>
        <path d="M -3000 0 L 3000 0 L 3000 600 L -3000 600 Z" fill="#4A4060" />
        <g transform="translate(-1150 0)"><Lit rimPx={2} core={8}><RopeCoil r={110} /></Lit></g>
        <g transform="translate(1250 0)"><Lit rimPx={2} core={8}><ClayJar h={190} c="#9A5A34" /></Lit></g>
        <g transform="translate(-1500 0) rotate(-12)"><path d="M 0 0 L 160 -1400 M 160 0 L 320 -1400" stroke="#7A4A2C" strokeWidth={30} />{[1, 2, 3, 4, 5, 6].map((k) => <path key={k} d={`M ${k * 23} ${-k * 200} L ${k * 23 + 160} ${-k * 200}`} stroke="#8E5735" strokeWidth={22} />)}</g>
        {Array.from({length: 14}).map((_, i) => <path key={i} d={ellipseD(-1600 + i * 240 + rnd(i) * 60, -10, 40 + rnd(i + 3) * 40, 18)} fill={i % 2 ? '#6E6276' : '#5E5470'} />)}
      </Plane>
      <Character who="nik" x={gusX + 250} d={gusD + 40} pose={nikP} name="nik14" shadow={false} rim={3} />
      <Character who="gus" x={gusX} d={gusD} pose={gusP} name="gus14" shadow={false} rim={3}
        ><g transform={`translate(${lamp[0] - 14} ${lamp[1] + 20})`}><OilLamp t={t} s={0.62} /></g></Character>
      {/* near granite jamb at the right edge (Nik peeks in past it) */}
      <Plane d={90} name="jamb" haze={0}>
        <path d="M 760 200 L 760 -1600 L 1500 -1600 L 1500 200 Z" fill="#3E3654" />
        <path d="M 760 200 L 760 -1600 L 800 -1600 L 800 200 Z" fill="#8E7E8C" opacity={0.7} />
        <path d="M -1500 200 L -1500 -1600 L -820 -1600 L -860 200 Z" fill="#332C4A" />
        <path d="M -900 200 L -860 -1600 L -820 -1600 L -860 200 Z" fill="#6E6276" opacity={0.6} />
      </Plane>
      {/* warm lamp pool, indigo falloff */}
      <defs>
        <radialGradient id="s14pool" cx={lampW.x} cy={lampW.y} r={760 * flick} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#1A1846" stopOpacity={0} />
          <stop offset="0.45" stopColor="#1A1846" stopOpacity={0.15} />
          <stop offset="1" stopColor="#1A1846" stopOpacity={0.72} />
        </radialGradient>
        <radialGradient id="s14warm" cx={lampW.x} cy={lampW.y} r={520 * flick} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFB547" stopOpacity={0.55} />
          <stop offset="1" stopColor="#FFB547" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={0} y={0} width={W} height={H} fill="url(#s14warm)" style={{mixBlendMode: 'screen'}} />
      <rect x={0} y={0} width={W} height={H} fill="url(#s14pool)" />
      <Dust n={30} dMin={200} dMax={900} />
    </>
  );
};

// ---------- acting (S1 Nik) ----------
const nikPose = (id: string, t: number, frame: number): Pose => {
  if (id === 'S1' || id === 'S16') {
    const m = id === 'S1' ? mouthOf(t, NIK_W, 'O') : 'O';
    return {
      eyes: 'wide', mouth: m, look: [0.5, -0.9], headTilt: -12, headNod: -4,
      browL: {lift: 0.26, tilt: 8}, browR: {lift: 0.26, tilt: 8}, lid: blinkLid(frame, [1.9]),
      armR: {sh: 150 + 4 * Math.sin(t * 2), el: 10, hand: 'point'}, armL: {target: [-14, -120], hand: 'open', elbowDown: true},
      turn: 0.3, headTurn: 0.4, lean: -2, spine: -3, hairSway: Math.sin(t * 3) * 3,
    };
  }
  return {eyes: 'wide', mouth: 'O', armL: {sh: 10, el: 10}, armR: {sh: 10, el: 10}};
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

const GizaScene: React.FC<{t: number; frame: number; cam: Cam3; sun: Sun; shot: Shot12}> = ({t, frame, cam, sun, shot}) => {
  const id = shot.id;
  if (id === 'S14') {
    return <SetLayers t={t} cam={cam} sun={sun} id={id} sid="main"><Chamber cam={cam} t={t} frame={frame} /></SetLayers>;
  }
  const loop = id === 'S1' || id === 'S16';
  const tau = id === 'S16' ? t - T_LAST : t;
  const rope = id === 'S8' || id === 'S10';
  const wetK = id === 'S10' ? 1 : 0;
  const gl = glideAt(id, t);
  const sledgeX = HAUL.sledgeX - gl * HAUL.slope;
  const sledgeD = HAUL.sledgeD - gl;
  return (
    <>
      <SetLayers t={t} cam={cam} sun={sun} id={id} sid="sky">
        <GizaFar t={t} unfinished={loop} rays={loop ? 0.12 : 0.16} />
      </SetLayers>
      <SetLayers t={t} cam={cam} sun={sun} id={id} sid="ground">
        <GizaGround t={t} tracks={!loop} />
        {loop ? null : (
          <NearProps items={[
            {k: 'rope', x: -2200, d: 1500}, {k: 'jar', x: 2600, d: 1400}, {k: 'jar2', x: 2780, d: 1460},
            {k: 'lever', x: -2600, d: 1700, a: -6}, {k: 'rope', x: 3200, d: 1900, s: 0.8}, {k: 'jar', x: -3000, d: 2000, s: 0.9},
          ]} />
        )}
      </SetLayers>
      <SetLayers t={t} cam={cam} sun={sun} id={id} sid="main">
        {rope ? (
          <>
            {/* wet sand ahead of the runners in S10; the dry-sand ridge in S8 */}
            <Plane d={sledgeD - 10} name="sand">
              <g transform={`translate(${sledgeX - 470} 0)`}>
                {wetK ? <g transform="translate(-700 0)"><WetSand k={1} w={2200} t={t} /></g> : <g transform="scale(1.8)"><SandRidge k={1.4} w={320} /></g>}
              </g>
            </Plane>
            <Plane d={sledgeD} name="sledge">
              <g transform={`translate(${sledgeX} 0)`}>
                <Lit rimPx={2} core={10}>
                  <Sledge w={820} />
                  <g transform="translate(0 -74)"><LimestoneBlock /></g>
                </Lit>
              </g>
            </Plane>
            <RopeTeams cam={cam} t={t} frame={frame} id={id} />
          </>
        ) : null}
        {loop ? <Character who="nik" x={POS12.nik.x} d={POS12.nik.d} pose={nikPose(id, t, frame)} name="nik" /> : null}
        <Dust n={40} dMin={150} dMax={1400} />
      </SetLayers>
      {loop ? (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
          <S1Action cam={cam} tau={tau} t={t} />
        </svg>
      ) : null}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
        <FgGrainsScreen id={`${id}fg`} side={loop ? 'R' : 'both'} n={loop ? 12 : 20} />
      </svg>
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
// small museum label (S14)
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

// captions at 78 % (brief 74–82 %), nudged only to clear a face
type Face = {y0: number; y1: number; x0: number; x1: number};
export const facesAt = (t: number): Face[] => {
  const sh = shot12At(t);
  const cam = sh.cam(Math.min(t, sh.to));
  const cast: {who: Who; x: number; d: number; pose: Pose}[] = [];
  const f = Math.round(t * FPS);
  if (sh.id === 'S1' || sh.id === 'S16') cast.push({who: 'nik', ...POS12.nik, pose: nikPose(sh.id, t, f)});
  if (sh.id === 'S8' || sh.id === 'S10') for (const h of ALL40.filter((h) => h.row === 0)) cast.push({who: 'vik', x: h.x, d: h.d, pose: haulPose(h, t, f, 0)});
  return cast.map((c) => {
    const [hx, hy] = headCenter(c.who);
    const p = project(cam, c.x + hx, hy, c.d);
    const r = SPEC[c.who].headR * p.s * 1.05;
    return {y0: (p.y - r) / H, y1: (p.y + r) / H, x0: (p.x - r) / W, x1: (p.x + r) / W};
  });
};
export const captionY = (t0: number, w: number, h: number) => {
  const fs = facesAt(t0);
  const clear = (y: number) => fs.every((f) => f.x1 < 0.5 - w / 2 || f.x0 > 0.5 + w / 2 || y + h / 2 + 0.008 < f.y0 || y - h / 2 - 0.008 > f.y1);
  for (const y of [0.78, 0.74, 0.82, 0.7, 0.86, 0.66]) if (clear(y)) return y;
  return 0.8;
};

export const Pyr12: React.FC = () => {
  useFontsReady();
  const f = useCurrentFrame();
  const t = f / FPS;
  const shot = shot12At(t);
  const cam = shot.cam(Math.min(t, shot.to));
  const sun: Sun = shot.id === 'S14' ? S14_LAMP : GIZA_SUN;
  const silent = Boolean((getInputProps() as {silent?: boolean}).silent);
  return (
    <AbsoluteFill style={{background: '#3A4F7A'}}>
      <GizaScene t={t} frame={f} cam={cam} sun={sun} shot={shot} />
      <Grade script={shot.id === 'S14' ? {...SCRIPT_GOLDEN, warm: 'rgba(255,170,80,0.08)', vignette: 0.6} : {...SCRIPT_GOLDEN, warm: 'rgba(255,186,98,0.07)'}} frame={f} grain={0.022} edge={0.8} />
      <Card t={t} at={0} until={CUTS.S2a} word={'DID ALIENS BUILD\nTHE PYRAMIDS?'} y={0.1} big size={76} />
      <Card t={t} at={T('obviously')} until={CUTS.S3} label="The bet" word="VIK'S UFO CAP" y={0.12} />
      <Card t={t} at={CUTS.S8 + 0.15} until={CUTS.S9} word="DRY SAND: 40 VIKS" y={0.1} />
      <Card t={t} at={POPS10[4] + 0.2} until={CUTS.S11} word={'WET SAND: 20 VIKS\n· ½ THE CREW ·'} y={0.1} size={56} />
      <MuseumLabel t={t} at={CUTS.S14 + 0.4} until={CUTS.S15} x={0.5} y={0.17} text="FRIENDS OF KHUFU" />
      <Captions words={WORDS12} placeAt={(t0, _t1, w, h) => captionY(t0, w, h)} />
      {silent ? null : <Audio src={staticFile('vo/12-pyramid-aliens.mp3')} />}
    </AbsoluteFill>
  );
};

export {SHOTS12};
export const _unused = {TE, lag, Rope, Glow, circleD, S1_LAND, VIK_W};
