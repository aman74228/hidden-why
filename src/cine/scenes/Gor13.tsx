// Short #13 — 100 Men vs 1 Gorilla? (flat geo v3, early-morning GeoForest set).
// Layers per frame: sky + far set / ground + mid set / main (props, cast) / screen overlays / grade / cards / captions.
// Shot plan in plan13.ts. Tone: no fighting, no teeth; the silverback is gentle and dignified.
import React from 'react';
import {AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from '../../overlays/Captions';
import {useFontsReady} from '../../overlays/fonts';
import {C, FONT} from '../../theme';
import {lipSync} from '../../flatgeo/lipsync';
import {Mouth, Pose, Puppet, SPEC, handPos, headCenter} from '../../flatgeo/Rig';
import {FlatDefs, ShapeRimCtx, Who, ellipseD, rrectD} from '../../flatgeo/style';
import {Cam3, H, W, blurAt, project, scaleAt} from '../camera';
import {Grade, SCRIPT_GOLDEN} from '../grade';
import {GroundLookCtx} from '../ground';
import {CastShadow, Dust, LightDefs, Lit} from '../light';
import {EASE, FPS, blinkLid} from '../motion';
import {GAIT_T, GAIT_V, GPose, Gorilla, gChestBeat, gKnuckleWalk, gPant, gPull, gSit, gStand, gorGeom, gorHand} from '../gorilla';
import {BananaBunch, GiantScale, Ribbon, RopeCoil, SignBoard, StaminaGauge, Stake} from '../props13';
import {BigLeaf, Butterflies, FOREST, FOREST_SUN, FallenLog, Fern, FgLeavesScreen, Flowers, ForestFar, ForestMid} from '../sets/GeoForest';
import {Plane, Stage, Sun} from '../Stage';
import {
  CUTS, END13, FRAMES13, PAN_CAST, PAN_GOR, S1, S12, S13, S14, S14G, S14_RACK, S1N, S2, S3, S3V, S3_RACK, S3_SLAP, S4dial, S4gus, S5, S6, S7, S8,
  S9, SCALE13, SHOTS13, Shot13, T, TEAM1, TEAM8, TEAM9, T_LAST, WORDS13, clamp01, lerp, shot13At, xAt,
} from './plan13';

export {FRAMES13} from './plan13';

const ramp = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const sm = (t: number, a: number, b: number) => EASE.inOut(ramp(t, a, b));
const twos = (t: number) => Math.floor(t * 15) / 15;
const rnd = (i: number) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
const byVoice = (v: string) => WORDS13.filter((w) => w.voice?.toLowerCase().startsWith(v));
const NIK_W = byVoice('nik');
const VIK_W = byVoice('vik');
const mouthOf = (t: number, words: typeof WORDS13, idle: Mouth): Mouth => {
  const m = lipSync(twos(t), words, idle) ?? idle;
  return m === 'MBP' ? 'rest' : m;
};
const rot = (p: [number, number], deg: number): [number, number] => {
  const a = (deg * Math.PI) / 180;
  return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
};
const hand = (who: Who, pose: Pose, side: -1 | 1) => rot(handPos(who, pose, side), pose.lean ?? 0);
const toBody = (cam: Cam3, sx: number, sy: number, x0: number, d: number): [number, number] => {
  const s = scaleAt(cam, d);
  return [(sx - W / 2) / s + cam.cx - x0, (sy - cam.hy) / s - cam.h];
};
// blend two gorilla poses (numbers and targets); k = 0 → a, 1 → b
const gMix = (a: GPose, b: GPose, k: number): GPose => {
  const n = (x?: number, y?: number, d = 0) => lerp(x ?? d, y ?? d, k);
  const pt = (x?: [number, number], y?: [number, number], d: [number, number] = [0, -152]): [number, number] => [n(x?.[0], y?.[0], d[0]), n(x?.[1], y?.[1], d[1])];
  const arm = (x?: GPose['armL'], y?: GPose['armL']) => (x || y ? {target: pt(x?.target, y?.target, (x ?? y)!.target), hand: k < 0.5 ? x?.hand : y?.hand} : undefined);
  const leg = (x?: GPose['legL'], y?: GPose['legL']) => (x || y ? {foot: pt(x?.foot, y?.foot, (x ?? y)!.foot)} : undefined);
  return {
    turn: n(a.turn, b.turn), pitch: n(a.pitch, b.pitch), pelvis: pt(a.pelvis, b.pelvis), armL: arm(a.armL, b.armL), armR: arm(a.armR, b.armR),
    legL: leg(a.legL, b.legL), legR: leg(a.legR, b.legR), headTurn: n(a.headTurn, b.headTurn), headTilt: n(a.headTilt, b.headTilt),
    look: [n(a.look?.[0], b.look?.[0]), n(a.look?.[1], b.look?.[1])], lid: n(a.lid, b.lid), brow: n(a.brow, b.brow), mouth: n(a.mouth, b.mouth),
    breathe: n(a.breathe, b.breathe), shrug: n(a.shrug, b.shrug), fur: n(a.fur, b.fur), saddleSway: n(a.saddleSway, b.saddleSway),
  };
};
const gBlink = (frame: number, at: number[]) => blinkLid(frame, at);

// cool sky rim from the left (the warm key from the right comes from Lit + the sun)
const CoolDefs: React.FC = () => (
  <defs>
    <filter id="coolrim13" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
      <feOffset in="SourceAlpha" dx={5} dy={2} result="o" />
      <feComposite in="SourceAlpha" in2="o" operator="out" result="e" />
      <feGaussianBlur in="e" stdDeviation={1.6} result="b" />
      <feFlood floodColor="#A9D0E8" floodOpacity={0.55} />
      <feComposite in2="b" operator="in" result="rim" />
      <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="rim" /></feMerge>
    </filter>
    <filter id="sil13" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
      <feFlood floodColor="#1F938F" />
      <feComposite in2="SourceAlpha" operator="in" result="f" />
      <feFlood floodColor="#BFF0EA" />
      <feComposite in2="SourceAlpha" operator="in" />
      <feOffset dx={-4} dy={-2} result="r" />
      <feMerge><feMergeNode in="r" /><feMergeNode in="f" /></feMerge>
    </filter>
  </defs>
);

const Character: React.FC<{who: Who; x: number; d: number; pose: Pose; name: string; children?: React.ReactNode; opacity?: number; blur?: number; haze?: number; shadow?: boolean; rim?: number; holdL?: React.ReactNode; holdR?: React.ReactNode; under?: React.ReactNode}> = ({
  who, x, d, pose, name, children, opacity, blur, haze = 0, shadow = true, rim = 2.5, holdL, holdR, under,
}) => {
  const shawl = who === 'gus';
  const cuff = who === 'vik' ? 0.6 : 1;
  return (
    <Plane d={d} name={name} haze={haze} opacity={opacity} blur={blur}>
      <g transform={`translate(${x} 0)`}>
        {shadow ? <CastShadow><Puppet who={who} pose={pose} shadow={false} shawl={shawl} cuff={cuff} /></CastShadow> : null}
        {under}
        <g filter="url(#coolrim13)">
          <Lit rimPx={rim} core={14}><Puppet who={who} pose={pose} shawl={shawl} cuff={cuff} holdL={holdL} holdR={holdR} /></Lit>
        </g>
        {children}
      </g>
    </Plane>
  );
};
const Silverback: React.FC<{x: number; d: number; pose: GPose; name: string; blur?: number; haze?: number; holdR?: React.ReactNode; holdL?: React.ReactNode; children?: React.ReactNode; s?: number}> = ({x, d, pose, name, blur, haze = 0, holdR, holdL, children, s = 1}) => (
  <Plane d={d} name={name} blur={blur} haze={haze}>
    <g transform={`translate(${x} 0) scale(${s})`}>
      <CastShadow><Gorilla pose={pose} shadow={false} /></CastShadow>
      <g filter="url(#coolrim13)">
        <Lit rimPx={3} core={18}><Gorilla pose={pose} holdR={holdR} holdL={holdL} /></Lit>
      </g>
      {children}
    </g>
  </Plane>
);
const Prop: React.FC<{x: number; d: number; name: string; children: React.ReactNode; blur?: number; rim?: number; haze?: number}> = ({x, d, name, children, blur, rim = 2, haze}) => (
  <Plane d={d} name={name} blur={blur} haze={haze}><g transform={`translate(${x} 0)`}><Lit rimPx={rim} core={10}>{children}</Lit></g></Plane>
);
// near dressing placed by screen x at a depth
type Dress = {k: 'fern' | 'leaf' | 'flowers' | 'log' | 'coil' | 'stake'; fx: number; d: number; s?: number; a?: number};
const NearDress: React.FC<{cam: Cam3; t: number; items: Dress[]}> = ({cam, t, items}) => (
  <>
    {[...items].sort((a, b) => b.d - a.d).map((it, i) => (
      <Plane key={`${it.k}${i}${it.d}`} d={it.d} name={`nd${i}_${Math.round(it.d)}`}>
        <g transform={`translate(${xAt(cam, it.fx * W, it.d)} 0)`}>
          <Lit rimPx={2} core={8}>
            {it.k === 'fern' ? <Fern s={it.s ?? 1} seed={i * 7} t={t} /> : it.k === 'leaf' ? <BigLeaf s={it.s ?? 1} a={it.a ?? 0} /> : it.k === 'flowers' ? <Flowers s={it.s ?? 1} seed={i} />
              : it.k === 'log' ? <FallenLog w={900 * (it.s ?? 1)} r={95 * (it.s ?? 1)} /> : it.k === 'stake' ? <g transform={`scale(${it.s ?? 1})`}><Stake /></g> : <RopeCoil r={90 * (it.s ?? 1)} />}
          </Lit>
        </g>
      </Plane>
    ))}
  </>
);
const SetLayers: React.FC<{t: number; cam: Cam3; sun: Sun; id: string; children: React.ReactNode}> = ({t, cam, sun, id, children}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <FlatDefs />
    <CoolDefs />
    <ShapeRimCtx.Provider value={false}>
      <GroundLookCtx.Provider value={FOREST}>
        <Stage cam={cam} sun={sun} t={t} id={id}>
          <LightDefs />
          {children}
        </Stage>
      </GroundLookCtx.Provider>
    </ShapeRimCtx.Provider>
  </svg>
);

// ---------- small props drawn here ----------
const Banana: React.FC<{peel?: number}> = ({peel = 0}) => (
  <g>
    <path d="M -6 -100 Q -34 -50 -14 -4 Q 4 22 36 20 Q 12 8 4 -18 Q -10 -60 10 -98 Z" fill="#F7CF52" />
    {peel > 0 ? (
      <g>
        <path d="M -6 -100 Q -16 -110 -10 -122 L 6 -120 Q 12 -108 10 -98 Z" fill="#FFF1C2" />
        {[-1, 1].map((s) => <path key={s} d={`M ${s * 4} -96 Q ${s * (20 + 30 * peel)} ${-80 + 30 * peel} ${s * (14 + 40 * peel)} ${-50 + 50 * peel}`} stroke="#F5C33B" strokeWidth={12} strokeLinecap="round" fill="none" />)}
      </g>
    ) : <path d="M -4 -100 L -2 -118 L 8 -116 L 8 -98 Z" fill="#6E6A32" />}
  </g>
);
const Whistle: React.FC = () => <g><path d={rrectD(-6, -6, 30, 14, 6)} fill="#C9CED6" /><circle cx={22} cy={1} r={9} fill="#C9CED6" /><circle cx={22} cy={1} r={4} fill="#455A82" /></g>;
// a translucent teal Vik silhouette pulling a short rope (S6)
const VikSil: React.FC<{k: number; t: number}> = ({k, t}) => {
  const pz: Pose = {turn: 1.2, lean: -15 + Math.sin(t * 5 + k) * 2, armL: {target: [120, -290], hand: 'fist', elbowDown: true}, armR: {target: [160, -300], hand: 'fist', elbowDown: true}, legL: {hip: 20, knee: 4}, legR: {hip: -24, knee: 30}};
  return (
    <g opacity={0.44 + 0.05 * Math.sin(t * 3 + k)} filter="url(#sil13)">
      <Puppet who="vik" pose={pz} shadow={false} cuff={0.6} />
      <path d="M 90 -250 L 330 -240" stroke="#000" strokeWidth={16} strokeLinecap="round" />
    </g>
  );
};
// thought bubble with a row of Vik-faced bowling pins toppling (S11; no gorilla, pins only)
const PinBubble: React.FC<{t: number; t0: number; pop: number}> = ({t, t0, pop}) => {
  if (t < t0 || t > pop + 0.25) return null;
  const k = EASE.aos(ramp(t, t0, t0 + 0.35));
  const pk = ramp(t, pop, pop + 0.25);
  const cx = 0.3 * W, cy = 0.24 * H, rx = 0.27 * W, ry = 0.11 * H;
  if (pk > 0) {
    return (
      <g>{Array.from({length: 10}).map((_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return <circle key={i} cx={cx + Math.cos(a) * rx * (1 + pk * 0.4)} cy={cy + Math.sin(a) * ry * (1 + pk * 0.4)} r={14 * (1 - pk) + 3} fill="#FFFFFF" opacity={1 - pk} />;
      })}</g>
    );
  }
  return (
    <g transform={`translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})`}>
      {[[0.62, 0.42, 16], [0.56, 0.37, 24]].map(([x, y, r], i) => <circle key={i} cx={x * W} cy={y * H} r={r} fill="#FFFDF5" />)}
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#FFFDF5" />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="#2F3C66" strokeWidth={6} opacity={0.25} />
      <rect x={cx - rx * 0.8} y={cy + ry * 0.48} width={rx * 1.6} height={10} rx={5} fill="#C9A06A" />
      {Array.from({length: 6}).map((_, i) => {
        const fall = EASE.out(ramp(t, t0 + 0.55 + i * 0.16, t0 + 0.85 + i * 0.16));
        const x = cx - rx * 0.62 + i * rx * 0.25, y = cy + ry * 0.5;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${fall * 78})`}>
            <path d="M -16 0 Q -22 -40 -12 -62 Q -20 -78 -12 -96 Q 0 -108 12 -96 Q 20 -78 12 -62 Q 22 -40 16 0 Z" fill="#1F938F" />
            <path d="M -10 -58 L 10 -58" stroke="#E5533D" strokeWidth={5} />
            <circle cx={0} cy={-86} r={12} fill="#C3825A" />
            <path d="M -12 -90 Q 0 -104 13 -92 L 12 -86 Q 0 -96 -12 -86 Z" fill="#2B2244" />
            <circle cx={-4} cy={-85} r={2} fill="#1E1A3C" /><circle cx={5} cy={-85} r={2} fill="#1E1A3C" />
          </g>
        );
      })}
    </g>
  );
};
// meter label icons (drawn, not emoji)
const Bolt: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M 6 -26 L -10 2 L 0 2 L -6 26 L 12 -4 L 2 -4 Z" fill="#F2A33A" />;
const Runner: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke="#F2A33A" strokeWidth={5} strokeLinecap="round" fill="none">
    <circle cx={4} cy={-20} r={5} fill="#F2A33A" stroke="none" />
    <path d="M 2 -12 L -2 6 L -12 20 M -2 6 L 8 14 L 6 26 M 0 -8 L 12 -2 M 0 -8 L -12 -4" />
  </g>
);

// ---------- poses ----------
const nikPose = (t: number, frame: number): Pose => ({
  eyes: 'wide', mouth: mouthOf(t, NIK_W, 'O'), look: [0.8, -0.5], headTilt: -6, headTurn: 0.45, turn: 0.35,
  browL: {lift: 0.26, tilt: 8}, browR: {lift: 0.26, tilt: 8}, lid: blinkLid(frame, [1.9]),
  armR: {sh: 112 + 4 * Math.sin(t * 2), el: 4, hand: 'point'}, armL: {target: [-14, -120], hand: 'open', elbowDown: true},
  lean: 2, spine: -2, hairSway: Math.sin(t * 3) * 3,
});
const rankPose = (k: number, t: number, frame: number): Pose => ({
  eyes: 'half', mouth: k % 3 ? 'smirk' : 'rest', turn: 0.85 + 0.1 * Math.sin(k), headTurn: 0.55, lean: Math.sin(t * 1.5 + k) * 1.5,
  lid: blinkLid(frame, [0.6 + rnd(k) * 2, 2.6 + rnd(k + 9) * 1.5]), browR: {lift: 0.12}, browL: {lift: 0.04, tilt: -6},
  armL: k % 4 === 0 ? {target: [40, -300], hand: 'fist', elbowDown: true} : {sh: 10, el: 8}, armR: k % 4 === 0 ? {target: [-20, -306], hand: 'fist', elbowDown: true} : {sh: 12, el: 12},
  legL: {hip: -6, knee: 4}, legR: {hip: 8, knee: 2}, tieSway: Math.sin(t * 2 + k) * 4,
});
const tugPose = (i: number, t: number, frame: number, pullK: number, back = 0): Pose => {
  const strain = 0.55 + 0.45 * pullK;
  const step = Math.sin(t * 9 + i) * pullK;
  return {
    eyes: pullK > 0.5 ? 'squeeze' : 'half', mouth: pullK > 0.5 ? 'grimace' : i % 3 ? 'smirk' : 'rest', turn: 1.2, headTurn: 0.1, lean: -16 * strain + step * 2 - 4 * back,
    spine: -4 * strain, headNod: 6 * strain, lid: blinkLid(frame, [27.9 + i * 0.2, 31 + i * 0.13, 34.6]),
    browL: {lift: 0.08, tilt: 10 * strain}, browR: {lift: 0.08, tilt: 10 * strain},
    armL: {target: [120, -290], hand: 'fist', elbowDown: true}, armR: {target: [160, -300], hand: 'fist', elbowDown: true},
    legL: {hip: 20 + step * 4 - 14 * Math.sin(Math.PI * back), knee: 4}, legR: {hip: -24 - step * 4, knee: 30}, tieSway: 10 + step * 6,
  };
};
const VHC = headCenter('vik');
const vikPose = (id: string, t: number, frame: number): Pose => {
  const talk = mouthOf(t, VIK_W, 'smirk');
  const smug: Pose = {eyes: 'half', lidL: 0.62, lidR: 0.4, browR: {lift: 0.2, tilt: -4}, browL: {lift: -0.04, tilt: -12}, lid: blinkLid(frame, [4.6, 21.8])};
  if (id === 'S2a') {
    const chin = EASE.aos(ramp(t, T('gorilla', 1) - 0.1, T('gorilla', 1) + 0.3));
    const wave = sm(t, T('easy') - 0.1, T('easy') + 0.25);
    return {
      ...smug, mouth: talk, headTilt: -6 * chin, headNod: -6 * chin, look: [0.5, -0.1], turn: 0.15,
      armL: {target: crossArm(-1), hand: 'fist', elbowDown: true}, armR: {target: [lerp(70, -10, wave) + Math.sin(t * 9) * 18 * wave, lerp(-270, -390, wave)], hand: 'fist', elbowDown: true},
      tieSway: Math.sin(t * 3) * 4,
    };
  }
  if (id === 'S2b') {
    const flex = EASE.aos(ramp(t, T('ten') - 0.1, T('ten') + 0.3));
    return {
      ...smug, mouth: talk, headTilt: 4, turn: 0.25, look: [-0.6, -0.1], headTurn: -0.2,
      armL: {sh: lerp(10, 96, flex), el: lerp(10, 112, flex) + Math.sin(t * 12) * 4 * flex, hand: 'fist'}, armR: {target: [70, -270], hand: 'fist', elbowDown: true},
      tieSway: Math.sin(t * 3) * 4, browL: {lift: 0.3 * flex, tilt: -10},
    };
  }
  if (id === 'S7') {
    const wag = Math.sin(t * 9) * 16;
    return {...smug, mouth: talk, headTilt: 5 + Math.sin(t * 4.5) * 3, turn: 0.15, look: [0.1, 0], armR: {sh: 150, el: 28, hand: 'point', wr: wag}, armL: {sh: 8, el: 6}, tieSway: Math.sin(t * 3) * 3};
  }
  if (id === 'S11') {
    const gulp = sm(t, T('smashes') + 0.2, T('one', 4));
    return {
      eyes: 'wide', mouth: talk === 'smirk' ? 'frown' : talk, browL: {lift: 0.3, tilt: 14}, browR: {lift: 0.3, tilt: 14}, look: [-0.6, -0.7],
      turn: 0.9, headTurn: -0.5, lean: -8, headNod: 4 * gulp, armL: {target: [120, -290], hand: 'fist', elbowDown: true}, armR: {target: [160, -300], hand: 'fist', elbowDown: true},
      lid: blinkLid(frame, [35.1]), legL: {hip: 12, knee: 4}, legR: {hip: -14, knee: 18}, tieSway: Math.sin(t * 7) * 3,
    };
  }
  if (id === 'S14') {
    return {
      eyes: 'half', lidL: 0.62, lidR: 0.62, mouth: 'frown', browL: {tilt: 14, lift: -0.02}, browR: {tilt: 14, lift: -0.02}, look: [-0.7, 0.3],
      headTilt: 8, headNod: 12, lean: 3, shrug: -10, turn: -0.35, headTurn: -0.25, squash: 0.97,
      armL: {sh: 4, el: 4, hand: 'open'}, armR: {sh: 4, el: 4, hand: 'open'}, tieSway: 3, lid: blinkLid(frame, [44.3]),
    };
  }
  return {...smug, mouth: 'smirk'};
};
const crossArm = (s: -1 | 1): [number, number] => (s === -1 ? [38, -292] : [-40, -300]);

// S3: the hand path (screen) — wind-up above, slap down onto the log top, settle
const S3_BUNCH = {x: 0.52 * W, y: 0.655 * H};

// ---------- the scene ----------
const GorScene: React.FC<{t: number; frame: number; cam: Cam3; sun: Sun; shot: Shot13; loopTau?: number}> = ({t, frame, cam, sun, shot, loopTau}) => {
  const id = shot.id;
  let main: React.ReactNode = null;
  let dress: Dress[] = [];
  let over: React.ReactNode = null;
  let fgSide: 'L' | 'R' | 'both' = 'both';
  if (id === 'S1' || id === 'S15') {
    const tau = loopTau ?? t;
    // S15 replays S1 on S1's own clock (tau ≤ 0): the gorilla rises into the chest-beat by frame 0
    const rise = clamp01(1 + tau / 1.1);
    const gz = tau >= 0 ? gChestBeat(tau, 1, -0.35) : gMix(gStand(tau, -0.35), gChestBeat(tau, 1, -0.35), EASE.inOut(rise));
    dress = [{k: 'fern', fx: 0.97, d: -300, s: 1.3}, {k: 'flowers', fx: 0.6, d: -200, s: 1.2}, {k: 'fern', fx: 0.48, d: 700, s: 0.9}, {k: 'log', fx: 0.96, d: 1500, s: 0.9}, {k: 'flowers', fx: 0.86, d: 200, s: 1}];
    const team = TEAM1.map((v) => ({...v, p: project(cam, v.x, -250, v.d)})).filter((v) => v.p.x > -0.12 * W && v.p.x < 0.6 * W).sort((a, b) => b.d - a.d);
    main = (
      <>
        {team.map((v) => <Character key={v.k} who="vik" x={v.x} d={v.d} pose={rankPose(v.k, tau, frame)} name={`v${v.k}`} haze={Math.min(0.55, v.rank * 0.06)} rim={v.rank > 4 ? 1.5 : 2.5} shadow={v.rank < 6} />)}
        <Silverback x={S1.gor.x} d={S1.gor.d} pose={{...gz, lid: gBlink(frame, [2.4])}} name="gor1" />
        <Character who="nik" x={S1N.x} d={S1N.d} pose={nikPose(tau, frame)} name="nik1" rim={3} />
      </>
    );
    over = <Butterflies t={tau} n={3} box={[0.5 * W, 0.62 * H, 0.95 * W, 0.8 * H]} />;
  } else if (id === 'S2a' || id === 'S2b') {
    const pz = vikPose(id, t, frame);
    dress = [{k: 'fern', fx: 0.02, d: 250, s: 0.8}, {k: 'flowers', fx: 0.92, d: 120, s: 1.1}, {k: 'log', fx: 0.2, d: 1400, s: 1}, {k: 'coil', fx: 0.86, d: 500, s: 1}];
    main = (
      <>
        <Silverback x={S2.gor.x} d={S2.gor.d} pose={{...gStand(t, -0.5), headTurn: -0.2, lid: gBlink(frame, [4.2])}} name="gor2" />
        <Character who="vik" x={S2.vik.x} d={S2.vik.d} pose={pz} name="vik2" rim={3} holdR={<g transform="translate(0 8) rotate(180) scale(0.5)"><g transform="translate(0 214)"><BananaBunch /></g></g>} />
      </>
    );
  } else if (id === 'S3') {
    // Vik slaps the bunch onto the log on "bets"; the gorilla sits on the giant scale behind (the first test)
    const k = ramp(t, S3_SLAP - 0.45, S3_SLAP);
    const landed = t >= S3_SLAP;
    const p0 = {x: 0.7 * W, y: 0.34 * H}, p1 = {x: 0.6 * W, y: 0.24 * H};
    const hp = landed ? S3_BUNCH : k < 0.45 ? {x: lerp(p0.x, p1.x, EASE.out(k / 0.45)), y: lerp(p0.y, p1.y, EASE.out(k / 0.45))} : {x: lerp(p1.x, S3_BUNCH.x, Math.pow((k - 0.45) / 0.55, 2)), y: lerp(p1.y, S3_BUNCH.y - 40, Math.pow((k - 0.45) / 0.55, 2))};
    const bounce = landed ? Math.exp(-(t - S3_SLAP) * 9) * Math.abs(Math.sin((t - S3_SLAP) * 22)) * 26 : 0;
    const squash = landed ? 1 - 0.12 * Math.exp(-(t - S3_SLAP) * 14) : 1;
    const lift = landed ? sm(t, S3_SLAP + 0.15, S3_SLAP + 0.5) : 0;
    const tgt = toBody(cam, landed ? lerp(S3_BUNCH.x + 30, 0.66 * W, lift) : hp.x + 30, landed ? lerp(S3_BUNCH.y - 120, 0.42 * H, lift) : hp.y - 80, S3V.x, S3V.d);
    const vpz: Pose = {
      eyes: 'half', lidL: 0.6, lidR: 0.36, mouth: 'smirk', browR: {lift: 0.22, tilt: -4}, browL: {lift: -0.04, tilt: -12}, turn: -0.5, headTurn: -0.3, look: [-0.7, 0.5],
      headTilt: -4, lean: -6, armL: {target: [tgt[0] + 20, tgt[1]], hand: landed && lift < 0.5 ? 'open' : 'fist'}, armR: {sh: 10, el: 30}, lid: blinkLid(frame, [8.4]),
    };
    const sitG = {...gSit(t, 0.4), headTurn: lerp(0.0, 0.55, sm(t, S3_SLAP + 0.1, S3_SLAP + 0.6)), look: [0.6, 0.3] as [number, number], lid: gBlink(frame, [8.6])};
    dress = [{k: 'fern', fx: 0.04, d: 300, s: 1.1}, {k: 'flowers', fx: 0.9, d: 200, s: 1.2}, {k: 'coil', fx: 0.15, d: 900, s: 1}];
    main = (
      <>
        <Prop x={S3.scale.x} d={S3.scale.d} name="scale3">
          <GiantScale arm={SCALE13.arm} post={SCALE13.post} pan={SCALE13.pan} drop={SCALE13.drop}
            left={<g transform={`scale(${PAN_GOR})`}><Gorilla pose={sitG} shadow={false} /></g>}
            right={<g>{[-150, -10].map((x, i) => <g key={i} transform={`translate(${x} 0) scale(${PAN_CAST})`}><Puppet who="vik" pose={{eyes: 'half', mouth: 'smirk', turn: -0.3, armL: {target: crossArm(-1), hand: 'fist', elbowDown: true}, armR: {target: crossArm(1), hand: 'fist', elbowDown: true}}} cuff={0.6} /></g>)}<g transform={`translate(130 0) scale(${PAN_CAST})`}><Puppet who="nik" pose={{eyes: 'open', mouth: 'smirk', turn: -0.2}} /></g></g>} />
        </Prop>
        <Prop x={S3.log.x} d={S3.log.d} name="log3"><FallenLog w={1400} r={S3.log.r} /></Prop>
        <Character who="vik" x={S3V.x} d={S3V.d} pose={vpz} name="vik3" rim={3} />
      </>
    );
    const bb = blurAt(cam, 0);
    over = (
      <g filter={bb > 0.4 ? 'url(#bunchblur)' : undefined}>
      <defs><filter id="bunchblur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={bb / 2} /></filter></defs>
      <g transform={`translate(${hp.x} ${hp.y - bounce}) scale(${(S3.bunchS * scaleAt(cam, 0)) * (2 - squash)} ${S3.bunchS * scaleAt(cam, 0) * squash})`}>
        <g transform="rotate(-84) translate(40 -60)"><BananaBunch /></g>
      </g>
      </g>
    );
  } else if (id === 'S4a' || id === 'S4b') {
    // the gorilla's pan sinks a little first, then the beam wobbles and settles level
    const k = clamp01((t - CUTS.S4a) / 1.9);
    const sink = EASE.out(clamp01(k / 0.18)) * 6;
    const tilt = k < 0.18 ? sink : 6 * Math.exp(-3.6 * (k - 0.18)) * Math.cos((k - 0.18) * 11) * (1 - k * 0.6);
    const sitG = {...gSit(t, 0.35), lid: gBlink(frame, [10.0, 12.0])};
    const vA: Pose = {eyes: 'half', mouth: 'smirk', turn: -0.35, armL: {target: crossArm(-1), hand: 'fist', elbowDown: true}, armR: {target: crossArm(1), hand: 'fist', elbowDown: true}, lid: blinkLid(frame, [10.1])};
    const vB: Pose = {eyes: 'open', mouth: 'rest', turn: -0.5, look: [-0.6, 0], armL: {sh: 10, el: 10}, armR: {sh: 12, el: 14}};
    const nP: Pose = {eyes: 'open', mouth: 'smirk', turn: -0.2, headTilt: -8, browL: {lift: 0.2}, browR: {lift: 0.2}, armL: {target: [-30, -110], hand: 'fist', elbowDown: true}, armR: {target: [30, -110], hand: 'fist', elbowDown: true}, squash: 1.04};
    dress = [{k: 'fern', fx: 0.97, d: 100, s: 1.4}, {k: 'flowers', fx: 0.72, d: 60, s: 1.2}, {k: 'coil', fx: 0.86, d: 260, s: 1}, {k: 'log', fx: 0.12, d: 1700, s: 1}, {k: 'fern', fx: 0.42, d: -200, s: 0.8}];
    main = (
      <>
        <Prop x={SCALE13.x} d={SCALE13.d} name="scale" rim={2}>
          <GiantScale tilt={tilt} arm={SCALE13.arm} post={SCALE13.post} pan={SCALE13.pan} drop={SCALE13.drop} dial={tilt * 4}
            left={<g transform={`scale(${PAN_GOR})`}><Gorilla pose={sitG} shadow={false} /></g>}
            right={<g><g transform={`translate(-150 0) scale(${PAN_CAST})`}><Puppet who="vik" pose={vA} cuff={0.6} /></g><g transform={`translate(-10 0) scale(${PAN_CAST})`}><Puppet who="vik" pose={vB} cuff={0.6} /></g><g transform={`translate(130 0) scale(${PAN_CAST})`}><Puppet who="nik" pose={nP} /></g></g>} />
        </Prop>
        {id === 'S4a' ? <Prop x={S4dial.x} d={S4dial.d} name="dial"><g transform="scale(0.42)"><StaminaGauge v={0.62 + 0.03 * Math.sin(t * 8) * (1 - k)} label="180 kg" post={300} /></g></Prop> : null}
        {id === 'S4a' ? <Character who="gus" x={S4gus.x} d={S4gus.d} name="gus4" pose={{eyes: 'open', mouth: 'rest', turn: 0.6, headTurn: 0.5, look: [0.6, 0.2], headTilt: 6, headNod: 4 + 3 * Math.sin(t * 2), armR: {sh: 60, el: 50, hand: 'point'}, armL: {sh: 10, el: 30}, lid: blinkLid(frame, [10.4, 11.9])}} /> : null}
      </>
    );
  } else if (id === 'S5a' || id === 'S5b') {
    const flip = sm(t, T('chimp') - 0.05, T('chimp') + 0.4);
    const stamp = EASE.aos(ramp(t, T('stronger', 1) - 0.05, T('stronger', 1) + 0.25));
    const scratch = sm(t, T('tests') - 0.2, T('tests') + 0.2) * (1 - sm(t, CUTS.S6 - 0.6, CUTS.S6 - 0.2));
    const sitG = gSit(t, 0.55);
    const scr = Math.sin(t * 14) * 10 * scratch;
    const gz: GPose = {...sitG, headTurn: 0.25, headTilt: 6 * scratch, look: [0.8, -0.3], brow: -0.15, lid: lerp(0.35, 0.45, scratch) + gBlink(frame, [13.2, 15.4]),
      armL: scratch > 0.02 ? {target: [lerp(-60, 60 + scr, scratch), lerp(-86, -420, scratch)], hand: 'fist'} : sitG.armL};
    const front = (
      <g>
        <text x={0} y={30} textAnchor="middle" fontSize={130} fontWeight={800} fill="#2F3C66" fontFamily={FONT}>10×</text>
        <text x={0} y={120} textAnchor="middle" fontSize={64} fontWeight={800} fill="#2F3C66" fontFamily={FONT}>STRONGER?</text>
        {stamp > 0.01 ? <g transform={`translate(0 -14) scale(${2 - stamp}) rotate(-8)`} opacity={Math.min(1, stamp * 1.5)}>
          <path d="M -120 -80 L 120 80 M 120 -80 L -120 80" stroke="#D2513A" strokeWidth={30} strokeLinecap="round" />
        </g> : null}
      </g>
    );
    const back = (
      <g>
        <text x={0} y={-30} textAnchor="middle" fontSize={70} fontWeight={800} fill="#2F3C66" fontFamily={FONT}>PER KG:</text>
        <text x={0} y={70} textAnchor="middle" fontSize={110} fontWeight={800} fill="#1F938F" fontFamily={FONT}>~1.5×</text>
        <text x={0} y={140} textAnchor="middle" fontSize={40} fontWeight={700} fill="#8E5735" fontFamily={FONT}>chimp lab tests</text>
      </g>
    );
    const gusPz: Pose = {eyes: 'open', mouth: 'rest', turn: -0.45, headTurn: -0.3, look: [-0.6, -0.2], armL: {target: [-176, -250], hand: 'fist', elbowDown: true}, armR: {target: [-172, -200], hand: 'fist', elbowDown: true}, lid: blinkLid(frame, [13.0, 15.9]), headNod: 3 * flip};
    dress = [{k: 'fern', fx: 0.02, d: -200, s: 1.1}, {k: 'flowers', fx: 0.95, d: -150, s: 1.2}, {k: 'coil', fx: 0.1, d: 600, s: 1}, {k: 'log', fx: 0.85, d: 1400, s: 1}];
    main = (
      <>
        <Silverback x={S5.gor.x} d={S5.gor.d} pose={gz} name="gor5" />
        <Prop x={S5.sign.x} d={S5.sign.d} name="sign"><SignBoard front={front} back={back} flip={flip} w={520} h={340} handle={360} /></Prop>
        <Character who="gus" x={S5.gus.x} d={S5.gus.d} pose={gusPz} name="gus5" />
      </>
    );
  } else if (id === 'S6') {
    const pops = [0, 1, 2, 3].map((k) => CUTS.S6 + 0.35 + k * 0.42);
    dress = [{k: 'fern', fx: 0.96, d: -200, s: 1.2}, {k: 'flowers', fx: 0.05, d: -150, s: 1.2}, {k: 'coil', fx: 0.82, d: 200, s: 0.9}, {k: 'log', fx: 0.15, d: 1500, s: 1}];
    main = (
      <>
        {pops.map((p, k) => {
          const a = EASE.aos(ramp(t, p, p + 0.3));
          if (a <= 0.01) return null;
          const x = S6.sil.x0 + k * S6.sil.dx;
          return (
            <Plane key={k} d={S6.sil.d} name={`sil${k}`}>
              <g transform={`translate(${x} 0) scale(${a})`}><VikSil k={k} t={t} /></g>
            </Plane>
          );
        })}
        <Silverback x={S6.gor.x} d={S6.gor.d} pose={{...gSit(t, 0.1), look: [0.4, -0.2], lid: gBlink(frame, [18.2])}} name="gor6" />
      </>
    );
  } else if (id === 'S7') {
    const lay = ramp(t, CUTS.S7, CUTS.S8);
    dress = [{k: 'flowers', fx: 0.1, d: 600, s: 1.2}, {k: 'fern', fx: 0.94, d: 500, s: 1.2}];
    main = (
      <>
        <Plane d={S7.gus.d} name="rope7"><path d={`M ${S7.gus.x - 1800} 0 L ${S7.gus.x + 1600 * lay - 200} 0`} stroke="#C79A5A" strokeWidth={30} /></Plane>
        <Character who="gus" x={S7.gus.x + 1600 * lay} d={S7.gus.d} pose={{eyes: 'open', mouth: 'rest', turn: 0.9, lean: 12, spine: 10, armL: {target: [40, -120], hand: 'fist'}, armR: {target: [60, -110], hand: 'fist'}, legL: {hip: 12 * Math.sin(t * 6), knee: 10}, legR: {hip: -12 * Math.sin(t * 6), knee: 10}}} name="gus7"
          holdR={<g transform="translate(0 30) scale(0.5)"><RopeCoil r={90} /></g>} />
        <Character who="vik" x={S7.vik.x} d={S7.vik.d} pose={vikPose('S7', t, frame)} name="vik7" rim={3} />
      </>
    );
  } else if (id === 'S8') {
    const gz: GPose = {...gStand(t, Math.PI * 0.86), pitch: -6, pelvis: [10, -150], armL: {target: [34, -250], hand: 'fist'}, armR: {target: [-30, -262], hand: 'fist'}, legL: {foot: [70, 0]}, legR: {foot: [-80, 0]}, shrug: 4 + 2 * Math.sin(t * 3)};
    const gH = gorHand(gz, 1);
    const ring = project(cam, S8.ring.x, -230, S8.ring.d);
    const gp = project(cam, S8.gor.x + gH[0], gH[1], S8.gor.d);
    const team = [...TEAM8].sort((a, b) => b.d - a.d);
    const whistle = T('rope') - 0.3;
    dress = [{k: 'fern', fx: 0.02, d: -380, s: 1.2}, {k: 'flowers', fx: 0.35, d: -300, s: 1.2}, {k: 'coil', fx: 0.16, d: -120, s: 1}, {k: 'stake', fx: 0.55, d: -260, s: 1.2}];
    main = (
      <>
        {team.map((v) => <Character key={v.k} who="vik" x={v.x} d={v.d} pose={{...tugPose(v.k, t, frame, 0.15), turn: 2.8, headTurn: 0.25, lean: 6}} name={`r${v.k}`} haze={Math.min(0.5, v.i * 0.05)} rim={v.i > 4 ? 1.5 : 2.5} shadow={v.i < 5} />)}
        <Character who="gus" x={S8.gus.x} d={S8.gus.d} name="gus8" pose={{eyes: t > whistle && t < whistle + 0.5 ? 'squeeze' : 'open', mouth: 'puffed', puff: t > whistle && t < whistle + 0.5 ? 1 : 0.3, turn: -0.4, armR: {target: [headCenter('gus')[0] + 30, headCenter('gus')[1] + 50], hand: 'fist', elbowDown: true}, armL: {sh: 20, el: 30}}} holdR={<g transform="translate(-8 -6) rotate(-90)"><Whistle /></g>} />
        <Silverback x={S8.gor.x} d={S8.gor.d} pose={gz} name="gor8" />
      </>
    );
    // rope: gorilla → ring, then 10 ropes fanning from the ring along the rows (drawn under the near rows by depth order)
    over = (
      <g>
        {Array.from({length: 10}).map((_, r) => {
          const a = project(cam, S8.ropeX(r), -280, S8.d0 + 9 * S8.dd), b = project(cam, S8.ropeX(r), -280, S8.d0 - 120);
          return (
            <g key={r}>
              <path d={`M ${a.x} ${a.y} L ${b.x} ${b.y} L ${ring.x} ${ring.y}`} stroke="#6E4E2C" strokeWidth={Math.max(4, 9 * b.s)} fill="none" strokeLinejoin="round" />
              <path d={`M ${a.x} ${a.y} L ${b.x} ${b.y} L ${ring.x} ${ring.y}`} stroke="#D8B070" strokeWidth={Math.max(2.5, 6 * b.s)} fill="none" strokeLinejoin="round" />
            </g>
          );
        })}
        <path d={`M ${ring.x} ${ring.y} L ${gp.x} ${gp.y}`} stroke="#6E4E2C" strokeWidth={22} strokeLinecap="round" />
        <path d={`M ${ring.x} ${ring.y} L ${gp.x} ${gp.y}`} stroke="#D8B070" strokeWidth={15} strokeDasharray="18 9" strokeLinecap="round" />
        <circle cx={ring.x} cy={ring.y} r={14} fill="none" stroke="#A8792E" strokeWidth={6} />
        <g transform={`translate(${lerp(ring.x, gp.x, 0.42)} ${lerp(ring.y, gp.y, 0.42)})`}><Ribbon t={t} s={0.8} /></g>
      </g>
    );
  } else if (id === 'S9' || id === 'S10' || id === 'S11') {
    // S9: ~1 s burst drags the team forward; the gorilla tires, pants, sits back still holding the rope.
    // S10: the team takes one calm step back, the ribbon crosses to their side. S11: on the front Vik.
    const pullK = 1 - ramp(t, CUTS.S9 + 1.0, CUTS.S9 + 2.0);
    const drag = 80 * EASE.out(ramp(t, CUTS.S9, CUTS.S9 + 1.0));
    const sitK = sm(t, CUTS.S9 + 2.0, CUTS.S9 + 2.9);
    const stepBack = sm(t, CUTS.S10 + 0.6, CUTS.S10 + 1.6);
    const teamX = drag - 120 * stepBack;
    const gPullP = gPull(t, -1, pullK);
    const gSitP: GPose = {...gSit(t, -0.75), armL: {target: [-170, -170], hand: 'fist'}, armR: {target: [-140, -150], hand: 'fist'}};
    const gz0 = sitK > 0 ? gMix(gPullP, gSitP, sitK) : gPullP;
    const gz = t > CUTS.S9 + 1.6 ? gPant(t, gz0, clamp01((t - CUTS.S9 - 1.6) / 0.6) * (1 - 0.6 * ramp(t, CUTS.S10, CUTS.S11))) : gz0;
    const gx = S9.gor.x - 90 * sitK + 40 * stepBack * 0;
    const gH = gorHand(gz, -1);
    const ropeY = S9.rope;
    const gp = project(cam, gx + gH[0], gH[1], S9.gor.d);
    dress = [
      {k: 'fern', fx: -0.04, d: -560, s: 0.9}, {k: 'fern', fx: 1.02, d: -600, s: 0.9}, {k: 'flowers', fx: 0.3, d: -420, s: 1.3}, {k: 'flowers', fx: 0.62, d: -480, s: 1.2},
      {k: 'coil', fx: 0.82, d: -380, s: 1.1}, {k: 'stake', fx: 0.12, d: -300, s: 1.3}, {k: 'flowers', fx: 0.95, d: 100, s: 1}, {k: 'log', fx: 0.9, d: 1900, s: 1},
    ];
    const gV = {x: xAt(cam, 0.3 * W, S9.gaugeV.d), d: S9.gaugeV.d};
    const gG = {x: xAt(cam, 0.74 * W, S9.gaugeG.d), d: S9.gaugeG.d};
    const gVal = id === 'S9' ? lerp(0.95, 0.1, EASE.inOut(ramp(t, CUTS.S9 + 0.9, CUTS.S9 + 2.6))) : 0.1 + 0.012 * Math.sin(t * 3);
    const labels = id !== 'S9';
    const tick = labels ? Math.max(0, Math.sin((t - CUTS.S10) * 12) * Math.exp(-(t - CUTS.S10) * 3)) * 0.03 : 0;
    const team = TEAM9.map((v) => ({...v, x: v.x + teamX})).sort((a, b) => b.d - a.d);
    const handsAt = team.map((v) => {
      const pz = id === 'S11' && v.i === 0 ? vikPose('S11', t, frame) : tugPose(v.i, t, frame, pullK * (v.i < 6 ? 1 : 0.6), stepBack);
      const hh = hand('vik', pz, 1);
      return {v, pz, p: project(cam, v.x + hh[0], hh[1], v.d)};
    });
    const items: React.ReactNode[] = [];
    const ropeSeg = (a: {x: number; y: number}, b: {x: number; y: number}, w: number, key: string) => (
      <g key={key}>
        <path d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} stroke="#6E4E2C" strokeWidth={w + 6} strokeLinecap="round" />
        <path d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} stroke="#D8B070" strokeWidth={w} strokeDasharray={`${w * 1.3} ${w * 0.6}`} strokeLinecap="round" />
      </g>
    );
    // far → near; each segment sits in front of the farther puller and behind the nearer one
    handsAt.forEach(({v, pz, p}, j) => {
      const s = scaleAt(cam, v.d);
      const skid = pullK > 0.3 && v.i < 8 ? (
        <g>{[0, 1, 2].map((k) => { const ph = (t * 2.4 + k * 0.33 + v.i * 0.2) % 1; return <circle key={k} cx={70 + ph * 70} cy={-ph * (1 - ph) * 100} r={9 + 4 * (k % 2)} fill="#C8B27A" opacity={0.75 * (1 - ph)} />; })}</g>
      ) : null;
      const far = j > 0 ? handsAt[j - 1].p : project(cam, team[0].x - 400, ropeY - 40, team[0].d + 230);
      items.push(ropeSeg(far, p, Math.max(5, 15 * s), `seg${v.i}`));
      items.push(
        <Character key={`t${v.i}`} who="vik" x={v.x} d={v.d} pose={pz} name={`t${v.i}`} haze={Math.min(0.45, v.i * 0.03)} rim={v.i > 8 ? 1.5 : 2.5} shadow={v.i < 12} under={skid} />,
      );
    });
    const nearest = handsAt[handsAt.length - 1].p;
    main = (
      <>
        <Prop x={gV.x} d={gV.d} name="gV">
          <StaminaGauge v={0.9 + 0.03 * Math.sin(t * 2.6) + 0.01 * Math.sin(t * 7)} label={labels ? 'HUMANS: ENDURANCE' : '100 VIKS'} r={labels ? 230 : 190} post={900} fs={labels ? 62 : 50} />
          {labels ? <Runner x={-430} y={-860} s={3} /> : null}
        </Prop>
        <Prop x={gG.x} d={gG.d} name="gG">
          <StaminaGauge v={gVal - tick} label={labels ? 'APES: BURSTS' : 'GORILLA'} r={labels ? 230 : 190} post={900} fs={labels ? 62 : 50} />
          {labels ? <Bolt x={-330} y={-860} s={3} /> : null}
        </Prop>
        {items}
        {ropeSeg(nearest, gp, 18, 'segG')}
        <g transform={`translate(${lerp(nearest.x, gp.x, lerp(0.5, -0.4, stepBack))} ${lerp(nearest.y, gp.y, 0.5) + 2})`}><Ribbon t={t} s={0.9} /></g>
        {id === 'S11' ? null : <Silverback x={gx} d={S9.gor.d} pose={{...gz, lid: gBlink(frame, [29.2, 32.4])}} name="gor9" />}
      </>
    );
    if (id === 'S11') over = <PinBubble t={t} t0={T('smashes') - 0.15} pop={CUTS.S12a - 0.35} />;
    fgSide = 'R';
  } else if (id === 'S12a' || id === 'S12b') {
    // "numbers win": the gorilla lets go; the slack drops the Viks onto their backs at their own end (away from the
    // gorilla), on soft grass; within 0.5 s they sit up laughing, thumbs up. The gorilla sits apart, picking at leaves.
    const letGo = CUTS.S12a + 0.1;
    const pick = Math.sin(t * 5);
    const sitG = gSit(t, -0.35);
    const gz: GPose = {...sitG, headTurn: 0.15, look: [-0.2, 0.5], headTilt: 6, lid: 0.25 + gBlink(frame, [37.6, 40.2]), brow: 0.1,
      armR: {target: [-60, -300 + 10 * pick], hand: 'pinch', elbowOut: true}, armL: {target: [-110, -90], hand: 'fist'}, mouth: 0.08 * Math.max(0, pick)};
    const leaf = <g transform="translate(0 18)">{[0, 1, 2].map((k) => <ellipse key={k} cx={(k - 1) * 14} cy={22} rx={9} ry={22} fill="#5B7C3E" transform={`rotate(${(k - 1) * 25})`} />)}</g>;
    const team = TEAM9.slice(0, 14).map((v) => ({...v, x: v.x + S12.teamDx})).sort((a, b) => b.d - a.d);
    const thumb = <path d={`M -6 ${18} Q -8 ${44} 0 ${48} Q 8 ${44} 6 ${18} Z`} fill="#B97A55" />;
    const handsAt: {x: number; y: number}[] = [];
    const vikEls = team.map((v) => {
      const t0 = letGo + 0.12 + v.i * 0.05;
      const fall = EASE.out(ramp(t, t0, t0 + 0.32)); // onto the back, away from the gorilla
      const up = EASE.aosSoft(ramp(t, t0 + 0.45, t0 + 0.8)); // sit up within 0.5 s of landing
      const x = v.x + S12.fallDx * fall;
      const laugh = up > 0.3;
      const tu = v.i % 2 === 0 && up > 0.5;
      const shake = laugh ? Math.sin(t * 14 + v.i) * 2 : 0;
      const pz: Pose = {
        eyes: laugh ? 'squeeze' : fall > 0.4 ? 'wide' : 'half', mouth: laugh ? 'AI' : fall > 0.4 ? 'O' : 'rest', turn: 1.2, headTurn: laugh ? -0.4 : 0,
        lean: lerp(lerp(-14, -84, fall), -18 + shake, up), lift: lerp(0, -168, up) * (fall > 0.9 ? 1 : fall), headTilt: laugh ? -10 : 0,
        armL: tu ? {target: [40, -560], hand: 'fist', elbowDown: true} : laugh ? {target: [60, -300], hand: 'open', elbowDown: true} : {target: [120, -290], hand: 'fist', elbowDown: true},
        armR: laugh ? {target: [110, -330 + shake * 3], hand: 'fist', elbowDown: true} : {target: [160, -300], hand: 'fist', elbowDown: true},
        legL: up > 0.2 ? {hip: lerp(20, -80, up), knee: lerp(4, -25, up)} : {hip: lerp(20, 50, fall), knee: 4}, legR: up > 0.2 ? {hip: lerp(-24, 78, up), knee: lerp(30, 20, up)} : {hip: lerp(-24, 40, fall), knee: 10},
        lid: blinkLid(frame, [39.6 + v.i * 0.1]), tieSway: 6 + shake * 2,
      };
      const hh = hand('vik', pz, 1);
      handsAt.push(project(cam, x + hh[0], hh[1] - (pz.lift ?? 0), v.d));
      return <Character key={v.i} who="vik" x={x} d={v.d} pose={pz} name={`dom${v.i}`} haze={Math.min(0.45, v.i * 0.03)} shadow={v.i < 10} rim={v.i > 8 ? 1.5 : 2.5} holdL={tu ? thumb : undefined} />;
    });
    // the dropped rope lies slack on the grass between the team and where the gorilla let go
    const near = handsAt[handsAt.length - 1];
    const drop = project(cam, S12.gor.x - 160, 0, S12.gor.d + 40);
    const g0 = project(cam, S12.gor.x - 90, 0, S12.gor.d + 40);
    dress = [{k: 'fern', fx: 0.02, d: -400, s: 1.0}, {k: 'flowers', fx: 0.5, d: -300, s: 1.1}, {k: 'coil', fx: 0.9, d: 500, s: 1}, {k: 'flowers', fx: 0.97, d: -300, s: 1}, {k: 'stake', fx: 0.1, d: -200, s: 1.2}];
    main = (
      <>
        {id === 'S12b' ? <Character who="gus" x={S12.gus.x} d={S12.gus.d} name="gus12" pose={{eyes: 'shut', mouth: 'smirk', turn: 0.4, headNod: 6 + 6 * Math.sin(t * 3.4), headTilt: -4, armL: {sh: 10, el: 30}, armR: {sh: 10, el: 30}}} /> : null}
        {id === 'S12a' ? vikEls : null}
        <Silverback x={S12.gor.x} d={S12.gor.d} pose={gz} name="gor12" holdR={leaf} />
      </>
    );
    if (id === 'S12a') over = (
      <g>
        <path d={`M ${near.x} ${near.y} Q ${(near.x + drop.x) / 2} ${Math.max(near.y, drop.y) + 60} ${drop.x} ${drop.y} L ${g0.x} ${g0.y}`} stroke="#6E4E2C" strokeWidth={18} fill="none" strokeLinecap="round" />
        <path d={`M ${near.x} ${near.y} Q ${(near.x + drop.x) / 2} ${Math.max(near.y, drop.y) + 60} ${drop.x} ${drop.y} L ${g0.x} ${g0.y}`} stroke="#D8B070" strokeWidth={12} fill="none" strokeDasharray="16 8" strokeLinecap="round" />
      </g>
    );
  } else if (id === 'S13') {
    const tt = t - CUTS.S13;
    const gx = S13.x0 + GAIT_V * tt;
    const p = (tt / GAIT_T) % 1;
    const wz = gKnuckleWalk(p, 1);
    // pick-up: as the near hand passes the log it closes on the bunch and carries it (three-legged for a beat)
    const reach = S13.log.x - (gx + 196);
    const grab = clamp01(1 - Math.abs(reach) / 120);
    const have = gx + 196 > S13.log.x - 20;
    const gz: GPose = have ? {...wz, armL: {target: [196, -170 - 20 * Math.sin(t * 8)], hand: 'fist'}} : grab > 0.02 ? {...wz, armL: {target: [196 + reach * 0.3, -150], hand: 'open'}} : wz;
    dress = [{k: 'fern', fx: -0.06, d: -300, s: 0.8}, {k: 'flowers', fx: 0.85, d: -160, s: 1.1}, {k: 'coil', fx: 0.3, d: 900, s: 0.9}, {k: 'fern', fx: 1.04, d: -380, s: 0.9}];
    main = (
      <>
        <Prop x={S13.log.x - 120} d={S13.log.d} name="log13"><FallenLog w={800} r={80} />{!have ? <g transform="translate(120 -160) rotate(-78) scale(1.0)"><BananaBunch /></g> : null}</Prop>
        <Silverback x={gx} d={S13.d} pose={{...gz, lid: gBlink(frame, [42.2])}} name="gor13" holdL={have ? <g transform="translate(0 10) rotate(160) scale(0.9)"><BananaBunch /></g> : undefined} />
      </>
    );
  } else if (id === 'S14') {
    const peel = sm(t, CUTS.S14 + 0.3, CUTS.S14 + 1.2);
    const gz: GPose = {...gSit(t, 0.55), headTurn: 0.25, look: [0.8, -0.1], brow: 0.15, lid: gBlink(frame, [43.9]), mouth: 0,
      armR: {target: [120, -300], hand: 'fist'}, armL: {target: [lerp(60, 150, peel), lerp(-260, -330, peel)], hand: 'pinch'}};
    dress = [{k: 'flowers', fx: 0.42, d: -120, s: 1.1}, {k: 'fern', fx: 0.02, d: -60, s: 1.1}, {k: 'coil', fx: 0.1, d: 600, s: 1}];
    main = (
      <>
        <Silverback x={S14G.x} d={S14G.d} pose={gz} name="gor14" holdR={<g transform="translate(0 20) rotate(170) scale(1.1)"><Banana peel={peel} /></g>} />
        <Character who="vik" x={S14.vik.x} d={S14.vik.d} pose={vikPose('S14', t, frame)} name="vik14" rim={3} />
      </>
    );
    fgSide = 'R';
  }

  return (
    <>
      <SetLayers t={t} cam={cam} sun={sun} id={`${id}a`}>
        <ForestFar t={loopTau ?? t} />
        <ForestMid t={loopTau ?? t} />
        <NearDress cam={cam} t={t} items={dress.filter((d) => d.d > 0)} />
        {main}
        <NearDress cam={cam} t={t} items={dress.filter((d) => d.d <= 0)} />
        {over}
        <Dust n={50} dMin={-200} dMax={1600} />
      </SetLayers>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
        <FgLeavesScreen id={`${id}fg`} t={loopTau ?? t} side={fgSide} />
      </svg>
    </>
  );
};

// ---------- cards ----------
const Card: React.FC<{t: number; at: number; until: number; label?: string; word: React.ReactNode; y: number; big?: boolean; size?: number; sub?: string}> = ({t, at, until, label, word, y, big, size, sub}) => {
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
        {sub ? <div style={{color: C.accent, fontWeight: 700, fontSize: 32, lineHeight: 1.1, paddingBottom: 6}}>{sub}</div> : null}
      </div>
    </div>
  );
};
const Roll: React.FC<{t: number; at: number}> = ({t, at}) => {
  const k = EASE.out(ramp(t, at, at + 0.8));
  const v = Math.min(4, Math.floor(k * 4.999));
  return <span>{'2½ × 1.5 ≈ '}<span style={{color: C.accent}}>{v}</span>{' VIKS\nOF PULL'}</span>;
};

// ---------- captions at 74–82 %, nudged only to clear a face ----------
type Face = {y0: number; y1: number; x0: number; x1: number};
const headsAt = (id: string, t: number, cam: Cam3): {x: number; y: number; d: number; r: number}[] => {
  const g = (x: number, d: number, pz: GPose, s = 1) => { const hc = gorGeom(pz).HC; return {x: x + hc[0] * s, y: hc[1] * s, d, r: 80 * s}; };
  const v = (who: Who, x: number, d: number) => ({x: x + headCenter(who)[0], y: headCenter(who)[1], d, r: SPEC[who].headR * 1.2});
  if (id === 'S1' || id === 'S15') return [v('nik', S1N.x, S1N.d), g(S1.gor.x, S1.gor.d, gChestBeat(t, 1, -0.35))];
  if (id === 'S2a' || id === 'S2b') return [v('vik', S2.vik.x, S2.vik.d)];
  if (id === 'S3') return [v('vik', S3V.x, S3V.d)];
  if (id === 'S4a' || id === 'S4b') return [v('gus', S4gus.x, S4gus.d)];
  if (id === 'S5a' || id === 'S5b') return [g(S5.gor.x, S5.gor.d, gSit(t, 0.55)), v('gus', S5.gus.x, S5.gus.d)];
  if (id === 'S6') return [g(S6.gor.x, S6.gor.d, gSit(t, 0.1))];
  if (id === 'S7') return [v('vik', S7.vik.x, S7.vik.d)];
  if (id === 'S11') return [v('vik', TEAM9[0].x, TEAM9[0].d)];
  if (id === 'S12a' || id === 'S12b') return [g(S12.gor.x, S12.gor.d, gSit(t, -0.35))];
  if (id === 'S14') return [v('vik', S14.vik.x, S14.vik.d), g(S14G.x, S14G.d, gSit(t, 0.55))];
  void cam;
  return [];
};
export const facesAt = (t: number): Face[] => {
  const sh = shot13At(t);
  const cam = sh.cam(Math.min(t, sh.to));
  return headsAt(sh.id, t, cam).map((h) => {
    const p = project(cam, h.x, h.y, h.d);
    const r = h.r * p.s;
    return {y0: (p.y - r) / H, y1: (p.y + r) / H, x0: (p.x - r) / W, x1: (p.x + r) / W};
  });
};
export const captionY = (t0: number, w: number, h: number) => {
  const fs = facesAt(t0);
  const clear = (y: number) => fs.every((f) => f.x1 < 0.5 - w / 2 || f.x0 > 0.5 + w / 2 || y + h / 2 + 0.008 < f.y0 || y - h / 2 - 0.008 > f.y1);
  for (const y of [0.78, 0.74, 0.82, 0.86, 0.7, 0.66]) if (clear(y)) return y;
  return 0.8;
};

export const Gor13: React.FC = () => {
  useFontsReady();
  const f = useCurrentFrame();
  const t = f / FPS;
  const shot = shot13At(t);
  const cam = shot.cam(Math.min(t, shot.to));
  const isLoop = shot.id === 'S15';
  const tE = t - T_LAST, fE = f - (FRAMES13 - 1);
  const silent = Boolean((getInputProps() as {silent?: boolean}).silent);
  return (
    <AbsoluteFill style={{background: '#4E7F86'}}>
      {/* S15 replays S1 on S1's own clock (tE = 0 on the last frame), so the last frame equals frame 0 */}
      <GorScene t={isLoop ? tE : t} frame={isLoop ? fE : f} cam={cam} sun={FOREST_SUN} shot={isLoop ? SHOTS13[0] : shot} loopTau={isLoop ? tE : undefined} />
      <Grade script={{...SCRIPT_GOLDEN, warm: 'rgba(255,190,110,0.07)'}} frame={isLoop ? fE + 16800 : f} grain={0.022} edge={0.8} />
      <Card t={t} at={0} until={CUTS.S2a} word={'100 MEN VS\n1 GORILLA?'} y={0.11} big size={76} />
      {isLoop ? <Card t={tE + 1} at={0.7} until={9} word={'100 MEN VS\n1 GORILLA?'} y={0.11} big size={76} /> : null}
      <Card t={t} at={T('gorilla', 1)} until={CUTS.S4a} label="The bet" word="VIK'S BANANAS" y={0.12} />
      <Card t={t} at={CUTS.S4a + 0.3} until={CUTS.S5a} word={'SILVERBACK ≈ 180 kg\n≈ 2½ VIKS'} sub="1 Vik = 72 kg" y={0.1} size={56} />
      <Card t={t} at={CUTS.S6 + 0.3} until={CUTS.S7} word={<Roll t={t} at={T('four') - 0.6} />} y={0.1} size={56} />
      <Card t={t} at={CUTS.S8 + 0.3} until={CUTS.S9} word={'100 VIKS vs\n≈ 4 VIKS OF PULL'} y={0.09} size={54} />
      <Card t={t} at={T('numbers') - 0.1} until={CUTS.S13} word={'EXPERTS:\nTHE NUMBERS WIN'} sub="Dian Fossey Gorilla Fund" y={0.1} size={54} />
      {t < END13 ? <Captions words={WORDS13} size={68} placeAt={(t0, _t1, w, h) => captionY(t0, w, h)} /> : null}
      {silent ? null : <Audio src={staticFile('vo/13-gorilla.mp3')} />}
    </AbsoluteFill>
  );
};
export {SHOTS13, T};
export const _unused13 = {ellipseD, hand, toBody, VHC, Pose: null as unknown as Pose};
