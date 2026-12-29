// Flat-geometric puppet rig: pivots at neck, shoulders, elbows, wrists, hips, knees.
// Limbs are tapered curves through the joint, so they bend smoothly. Face: eyes,
// separate brows, 6 lip-sync mouths + smirk/frown/grimace/puffed, 3 hand shapes.
// Origin = between the feet on the ground; units = px at scale 1.
import {GusSideCtx, GusSideHead, isSide} from './GusSide';
import React, {useContext, useId} from 'react';
import {
  ContactShadow, ShapeRimCtx, EYE_WHITE, P, PAL, PUPIL, RIM, SHADOW, Shape, TEETH, TONGUE, Who, circleD, ellipseD, limbD, mix, rrectD,
} from './style';
import {Hand2, Hand2Shape, limb2D, solve2} from './arm2';

export type Mouth = 'rest' | 'AI' | 'E' | 'O' | 'MBP' | 'FV' | 'smirk' | 'frown' | 'grimace' | 'puffed';
export type Eyes = 'open' | 'half' | 'wide' | 'shut' | 'squeeze';
export type Hand = 'open' | 'point' | 'fist' | 'pinch';
export type Brow = {lift?: number; tilt?: number}; // lift in R-fractions, tilt deg (+ = inner end up)
// FK: sh/el in deg (0 = hanging down, + = out/up). IK: `target` (body space) solves shoulder+elbow.
export type Arm = {sh?: number; el?: number; target?: P; elbowDown?: boolean; wr?: number; hand?: Hand; hand2?: Hand2; pole?: P; poleSoft?: number}; // poleSoft: opt-in, widens the elbow's side change (default 0.05)
export type Leg = {hip: number; knee: number; foot?: P; pitch?: number}; // pitch: shoe rotation about the ankle, deg, + = clockwise. // foot (rig v2): planted ankle position in body space

export type Pose = {
  lean?: number; // deg about the feet
  squash?: number; // 1 rest
  lift?: number; // px up (jumps)
  headTilt?: number; // deg about the neck
  headNod?: number; // px down at the neck (inhale / anticipation)
  turn?: number; // radians, 0 front, PI/4 three-quarter, PI/2 side, PI back
  look?: [number, number]; // pupil offset -1..1
  eyes?: Eyes;
  lid?: number; // extra lid (blink 0..1)
  lidL?: number; // per-eye lid override (asymmetric smug)
  lidR?: number;
  browL?: Brow; // screen-left brow
  browR?: Brow;
  mouth?: Mouth;
  puff?: number; // cheek puff 0..1
  breathe?: number; // chest scale 0..1
  armL?: Arm; // screen-left arm
  armR?: Arm;
  legL?: Leg;
  legR?: Leg;
  hairSway?: number; // deg, follow-through
  spine?: number; // deg, torso bend about the hips (carries neck, head and arms)
  shrug?: number; // px, shoulders (and chest, neck) rise — e.g. a big inhale
  headTurn?: number; // radians, lets the head lead the body's turn
  tieSway?: number; // deg, tie pendulum
  mouthFrom?: Mouth; // previous mouth, cross-blended for one frame
  mouthBlend?: number; // 0..1 weight of `mouth` over `mouthFrom`
  coatSway?: number; // deg, follow-through on tie / kurta hem
  pelvis?: P; // rig v2: hips move [x, y] while planted feet stay put
  flatHair?: number; // opt-in (Vik): 0 = his quiff, 1 = pressed flat by a helmet (Short #14). Default undefined = unchanged
};

type Spec = {
  headR: number; headRy: number; neckY: number; headUp: number;
  torsoTop: number; torsoBot: number; torsoWT: number; torsoWB: number;
  shX: number; shY: number; upper: number; fore: number; armW0: number; armW1: number; handR: number;
  hipX: number; hipY: number; thigh: number; shin: number; legW0: number; legW1: number;
  eyePhi: number; eyeY: number; eyeRx: number; eyeRy: number; pupil: number; browY: number; browLen: number; browW: number;
  mouthY: number; mouthS: number; earR: number;
};

export const SPEC: Record<Who, Spec> = {
  nik: {
    headR: 72, headRy: 70, neckY: -188, headUp: 60,
    torsoTop: -196, torsoBot: -48, torsoWT: 90, torsoWB: 124,
    shX: 40, shY: -178, upper: 52, fore: 46, armW0: 28, armW1: 21, handR: 15,
    hipX: 20, hipY: -86, thigh: 44, shin: 40, legW0: 26, legW1: 20,
    eyePhi: 0.38, eyeY: -0.02, eyeRx: 0.2, eyeRy: 0.25, pupil: 0.12, browY: -0.4, browLen: 0.3, browW: 0.085,
    mouthY: 0.4, mouthS: 0.24, earR: 0.17,
  },
  vik: {
    headR: 52, headRy: 58, neckY: -392, headUp: 62,
    torsoTop: -396, torsoBot: -212, torsoWT: 108, torsoWB: 92,
    shX: 50, shY: -380, upper: 102, fore: 96, armW0: 26, armW1: 17, handR: 15,
    hipX: 22, hipY: -238, thigh: 122, shin: 116, legW0: 30, legW1: 20,
    eyePhi: 0.4, eyeY: -0.02, eyeRx: 0.18, eyeRy: 0.17, pupil: 0.11, browY: -0.34, browLen: 0.32, browW: 0.08,
    mouthY: 0.45, mouthS: 0.26, earR: 0.16,
  },
  gus: {
    headR: 62, headRy: 60, neckY: -182, headUp: 50,
    torsoTop: -188, torsoBot: -54, torsoWT: 128, torsoWB: 154,
    shX: 62, shY: -168, upper: 50, fore: 44, armW0: 32, armW1: 24, handR: 17,
    hipX: 30, hipY: -64, thigh: 34, shin: 30, legW0: 36, legW1: 30,
    eyePhi: 0.42, eyeY: -0.08, eyeRx: 0.24, eyeRy: 0.26, pupil: 0.14, browY: -0.5, browLen: 0.3, browW: 0.1,
    mouthY: 0.4, mouthS: 0.2, earR: 0.17,
  },
};

const rad = (d: number) => (d * Math.PI) / 180;
const dirOut = (deg: number, side: number): P => [side * Math.sin(rad(deg)), Math.cos(rad(deg))];

// ---------- mouth ----------
// Interior: deep indigo-maroon (never black). Units of s (mouth scale).
export const MOUTH_IN = '#3B1838';
export const MouthShape: React.FC<{m: Mouth; s: number; col: string; skin: string; id: string}> = ({m, s, col, skin, id}) => {
  const lip = mix(col, skin, 0.35);
  const cid = `mc${id}`;
  const P = (pts: string) => pts.replace(/(-?\d*\.?\d+)/g, (v) => (parseFloat(v) * s).toFixed(1));
  const open = (d: string, teethTop: number, tongue: [number, number, number, number] | null, teethBot = 0) => (
    <g>
      <clipPath id={cid}>
        <path d={d} />
      </clipPath>
      <path d={d} fill={col} />
      <g clipPath={`url(#${cid})`}>
        {tongue ? <path d={ellipseD(tongue[0] * s, tongue[1] * s, tongue[2] * s, tongue[3] * s)} fill={TONGUE} /> : null}
        {teethTop ? <rect x={-s} y={-s} width={2 * s} height={s + teethTop * s} fill={TEETH} /> : null}
        {teethBot ? <rect x={-s} y={teethBot * s} width={2 * s} height={s} fill={TEETH} /> : null}
      </g>
    </g>
  );
  switch (m) {
    case 'AI':
      return open(P('M -0.62 -0.12 Q 0 -0.22 0.62 -0.12 Q 0.55 0.72 0 0.76 Q -0.55 0.72 -0.62 -0.12 Z'), 0.02, [0, 0.64, 0.4, 0.26]);
    case 'E':
      return open(P('M -0.8 -0.08 Q 0 -0.16 0.8 -0.08 Q 0.62 0.38 0 0.4 Q -0.62 0.38 -0.8 -0.08 Z'), 0.04, [0, 0.38, 0.36, 0.13]);
    case 'O':
      return open(ellipseD(0, 0.16 * s, 0.3 * s, 0.4 * s), 0, [0, 0.48, 0.2, 0.14]);
    case 'MBP':
      return (
        <g>
          <path d={rrectD(-0.52 * s, -0.14 * s, 1.04 * s, 0.34 * s, 0.17 * s)} fill={lip} />
          <path d={rrectD(-0.48 * s, -0.01 * s, 0.96 * s, 0.09 * s, 0.045 * s)} fill={col} />
        </g>
      );
    case 'FV':
      return (
        <g>
          {open(ellipseD(0, 0.08 * s, 0.5 * s, 0.2 * s), 0.12, null)}
          <path d={ellipseD(0, 0.27 * s, 0.44 * s, 0.11 * s)} fill={lip} />
        </g>
      );
    case 'smirk':
      return (
        <g>
          <path d={P('M -0.44 0.08 Q 0.12 0.2 0.58 -0.34 Q 0.68 -0.4 0.72 -0.28 Q 0.26 0.3 -0.42 0.22 Q -0.5 0.15 -0.44 0.08 Z')} fill={col} />
          <path d={P('M 0.74 -0.42 Q 0.8 -0.3 0.74 -0.18')} stroke={mix(skin, '#24205A', 0.35)} strokeWidth={0.05 * s} strokeLinecap="round" fill="none" />
        </g>
      );
    case 'frown':
      return <path d={P('M -0.52 0.3 Q 0 -0.16 0.52 0.3 Q 0.55 0.38 0.46 0.38 Q 0 0.08 -0.46 0.38 Q -0.55 0.38 -0.52 0.3 Z')} fill={col} />;
    case 'grimace': {
      const d = rrectD(-0.72 * s, -0.18 * s, 1.44 * s, 0.48 * s, 0.16 * s);
      return (
        <g>
          <path d={d} fill={col} />
          <path d={rrectD(-0.64 * s, -0.12 * s, 1.28 * s, 0.36 * s, 0.1 * s)} fill={TEETH} />
          {[-0.32, 0, 0.32].map((x) => <rect key={x} x={x * s - 0.025 * s} y={-0.12 * s} width={0.05 * s} height={0.36 * s} fill={mix(TEETH, '#24205A', 0.3)} />)}
          <rect x={-0.64 * s} y={0.04 * s} width={1.28 * s} height={0.04 * s} fill={mix(TEETH, '#24205A', 0.3)} />
        </g>
      );
    }
    case 'puffed':
      return <path d={ellipseD(0, 0.05 * s, 0.13 * s, 0.11 * s)} fill={col} />;
    default:
      return <path d={P('M -0.56 -0.06 Q 0 0.42 0.56 -0.06 Q 0.6 0.02 0.52 0.07 Q 0 0.2 -0.52 0.07 Q -0.6 0.02 -0.56 -0.06 Z')} fill={col} />;
  }
};

// ---------- hands: mittens (local: pointing along +y, down the forearm; thumb on +x) ----------
export const HandShape: React.FC<{h: Hand; r: number; c: string; mirror?: boolean}> = ({h, r, c, mirror}) => {
  const f = mirror ? -1 : 1;
  const crease = mix(c, SHADOW, 0.32);
  const shade = mix(c, SHADOW, 0.12);
  const knuckles = (xs: number[], y: number) =>
    xs.map((x) => <Shape key={x} d={circleD(x * r, y * r, 0.17 * r)} c={c} rim={0} />);
  if (h === 'open') {
    // mitten, thumb ~40 deg off the hand axis
    return (
      <g transform={`scale(${f} 1)`}>
        <Shape d={rrectD(-0.6 * r, -0.3 * r, 1.2 * r, 2.0 * r, 0.6 * r)} c={c} rim={2} rimO={0.3} />
        {[-0.2, 0.12].map((x) => <path key={x} d={`M ${x * r} ${1.15 * r} L ${x * r} ${1.6 * r}`} stroke={crease} strokeWidth={0.07 * r} strokeLinecap="round" />)}
        <Shape d={limbD([0.42 * r, 0.25 * r], [0.73 * r, 0.6 * r], [1.0 * r, 0.93 * r], 0.46 * r, 0.34 * r)} c={shade} rim={0} />
      </g>
    );
  }
  if (h === 'pinch') {
    return (
      <g transform={`scale(${f} 1)`}>
        <Shape d={limbD([-0.22 * r, 0.3 * r], [-0.2 * r, 1.4 * r], [-0.08 * r, 2.45 * r], 0.42 * r, 0.3 * r)} c={c} rim={0} />
        <Shape d={limbD([0.34 * r, 0.25 * r], [0.3 * r, 1.35 * r], [0.06 * r, 2.4 * r], 0.4 * r, 0.3 * r)} c={shade} rim={0} />
        <Shape d={rrectD(-0.5 * r, -0.3 * r, 1.0 * r, 0.95 * r, 0.4 * r)} c={c} rim={0} />
        {knuckles([-0.2, 0.15], 0.62)}
      </g>
    );
  }
  if (h === 'point') {
    // closed mitten with three curled fingers + a separate tapered index finger
    return (
      <g transform={`scale(${f} 1)`}>
        <Shape d={rrectD(-0.6 * r, -0.3 * r, 1.2 * r, 1.12 * r, 0.45 * r)} c={c} rim={2} rimO={0.3} />
        {knuckles([0.02, 0.26, 0.48], 0.8)}
        <path d={`M ${-0.1 * r} ${0.84 * r} Q ${0.25 * r} ${1.02 * r} ${0.6 * r} ${0.84 * r}`} stroke={crease} strokeWidth={0.06 * r} strokeLinecap="round" fill="none" />
        <Shape d={limbD([-0.36 * r, 0.5 * r], [-0.37 * r, 1.25 * r], [-0.38 * r, 1.98 * r], 0.48 * r, 0.32 * r)} c={c} rim={1} rimO={0.3} />
        <path d={`M ${-0.12 * r} ${0.7 * r} L ${-0.15 * r} ${1.3 * r}`} stroke={crease} strokeWidth={0.06 * r} strokeLinecap="round" />
        <Shape d={limbD([0.64 * r, 0.04 * r], [0.38 * r, 0.3 * r], [0.08 * r, 0.42 * r], 0.36 * r, 0.3 * r)} c={shade} rim={0} />
      </g>
    );
  }
  return (
    <g transform={`scale(${f} 1)`}>
      <Shape d={rrectD(-0.62 * r, -0.3 * r, 1.24 * r, 1.25 * r, 0.5 * r)} c={c} rim={2} rimO={0.3} />
      {knuckles([-0.44, -0.15, 0.15, 0.44], 0.9)}
      <path d={`M ${-0.55 * r} ${0.78 * r} Q 0 ${0.9 * r} ${0.55 * r} ${0.78 * r}`} stroke={crease} strokeWidth={0.08 * r} strokeLinecap="round" fill="none" />
      <Shape d={limbD([0.68 * r, 0.06 * r], [0.4 * r, 0.34 * r], [0.05 * r, 0.48 * r], 0.38 * r, 0.32 * r)} c={shade} rim={0} />
    </g>
  );
};

// ---------- head ----------
// PalCtx (opt-in): colour overrides for a re-skinned rig (e.g. Short #14's villagers). Default {} = the cast colours.
export const PalCtx = React.createContext<Record<string, string>>({});
export const Head: React.FC<{who: Who; pose: Pose}> = ({who, pose}) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const bakedShade = useContext(ShapeRimCtx);
  const sideOn = useContext(GusSideCtx);
  const S = SPEC[who];
  const palO = useContext(PalCtx);
  const pal = {...(PAL[who] as Record<string, string>), ...palO};
  const R = S.headR;
  const Ry = S.headRy;
  const th = pose.headTurn ?? pose.turn ?? 0;
  const back = Math.cos(th) < -0.2;
  const skin = pal.skin;
  const skinDark = mix(skin, SHADOW, 0.16);
  const fx = (phi: number) => R * Math.sin(phi + th);
  const vis = (phi: number) => Math.cos(phi + th);
  const puff = pose.puff ?? (pose.mouth === 'puffed' ? 1 : 0);
  const look = pose.look ?? [0, 0];
  const eyes = pose.eyes ?? (who === 'vik' ? 'half' : 'open');
  const baseLid = eyes === 'half' ? 0.5 : 0;
  const lidBoth = Math.max(baseLid, pose.lid ?? 0);

  const eye = (side: -1 | 1) => {
    const phi = side * S.eyePhi;
    const v = vis(phi);
    if (v < 0.08 || back) return null;
    const lidS = side === -1 ? pose.lidL : pose.lidR;
    const lid = lidS !== undefined ? Math.max(lidS, pose.lid ?? 0) : lidBoth;
    const ex = fx(phi);
    const ey = S.eyeY * R;
    const wide = eyes === 'wide' ? 1.22 : 1;
    const rx = S.eyeRx * R * Math.max(0.25, v) * wide;
    const ry = S.eyeRy * R * wide;
    if (eyes === 'squeeze') {
      const k = S.eyeRx * R * 1.1;
      return (
        <path key={side} d={`M ${ex - side * k} ${ey - k * 0.8} L ${ex + side * k * 0.45} ${ey} L ${ex - side * k} ${ey + k * 0.8}`} stroke={PUPIL} strokeWidth={R * 0.075} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      );
    }
    if (eyes === 'shut' || lid > 0.92) {
      return <path key={side} d={`M ${ex - rx} ${ey + ry * 0.1} Q ${ex} ${ey + ry * 0.75} ${ex + rx} ${ey + ry * 0.1}`} stroke={PUPIL} strokeWidth={R * 0.06} strokeLinecap="round" fill="none" />;
    }
    const pr = S.pupil * R * (eyes === 'wide' ? 0.8 : 1);
    const px = ex + look[0] * rx * 0.45 + Math.sin(th) * rx * 0.3;
    const py = ey + look[1] * ry * 0.4;
    const cid = `e${id}${side}`;
    return (
      <g key={side}>
        <clipPath id={cid}>
          <path d={ellipseD(ex, ey, rx, ry)} />
        </clipPath>
        <path d={ellipseD(ex, ey, rx, ry)} fill={EYE_WHITE} />
        <g clipPath={`url(#${cid})`}>
          <path d={ellipseD(px, py, pr * Math.max(0.5, v), pr)} fill={PUPIL} />
          <circle cx={px - pr * 0.35} cy={py - pr * 0.4} r={pr * 0.34} fill="#FFFFFF" />
          {lid > 0.01 ? <rect x={ex - rx - 2} y={ey - ry - 2} width={2 * rx + 4} height={lid * 2 * ry + 2} fill={skinDark} /> : null}
          {lid > 0.01 ? <rect x={ex - rx - 2} y={ey - ry + lid * 2 * ry - R * 0.03} width={2 * rx + 4} height={R * 0.045} fill={mix(skin, SHADOW, 0.4)} /> : null}
        </g>
      </g>
    );
  };

  const brow = (side: -1 | 1, b: Brow = {}) => {
    const phi = side * S.eyePhi;
    const v = vis(phi);
    if (v < 0.08 || back) return null;
    const bx = fx(phi);
    const by = (S.browY - (b.lift ?? 0)) * R;
    const len = S.browLen * R * Math.max(0.3, v);
    const rot = side * (b.tilt ?? 0);
    const col = who === 'gus' ? pal.beard : mix(pal.hair, SHADOW, 0.1);
    return (
      <g key={`b${side}`} transform={`translate(${bx} ${by}) rotate(${rot})`}>
        <path d={rrectD(-len / 2, -S.browW * R / 2, len, S.browW * R * (who === 'gus' ? 1.3 : 1), S.browW * R / 2)} fill={col} />
      </g>
    );
  };

  const mouthX = fx(0) * 0.92;
  const mouthEl = back ? null : (
    <g transform={`translate(${mouthX} ${S.mouthY * R}) scale(${Math.max(0.45, vis(0))} 1)`}>
      {pose.mouthFrom && (pose.mouthBlend ?? 1) < 1 ? (
        <g opacity={1 - (pose.mouthBlend ?? 1)}>
          <MouthShape m={pose.mouthFrom} s={S.mouthS * R * 1.5 * 1.7} col={MOUTH_IN} skin={skin} id={id + 'p'} />
        </g>
      ) : null}
      <g opacity={pose.mouthFrom ? pose.mouthBlend ?? 1 : 1}>
        <MouthShape m={pose.mouth ?? 'rest'} s={S.mouthS * R * 1.5 * 1.7} col={MOUTH_IN} skin={skin} id={id} />
      </g>
    </g>
  );

  // hair
  const sway = pose.hairSway ?? 0;
  let hairBack: React.ReactNode = null;
  let hairFront: React.ReactNode = null;
  const hs = Math.sin(th) * R * 0.25;
  const st = back ? 0 : Math.sin(th); // signed turn amount: + faces screen right
  const ast = Math.abs(st);
  if (who === 'nik') {
    hairBack = <Shape d={ellipseD(-st * R * 0.3, -R * 0.12, R * (1.04 + 0.1 * ast), Ry * 0.98)} c={pal.hair} rim={0} />;
    const cow = limbD([hs * 0.5, -Ry * 0.95], [hs * 0.5 + 8 + sway * 0.6, -Ry * 1.28], [hs * 0.5 + 28 + sway * 1.2, -Ry * 1.32 + Math.abs(sway) * 0.2], 13, 6);
    hairFront = back ? (
      <g>
        <Shape d={ellipseD(0, -R * 0.05, R * 1.03, Ry * 1.02)} c={pal.hair} />
        <Shape d={cow} c={pal.hair} rim={2} />
      </g>
    ) : (
      <g>
        <Shape
          d={`M ${-R * 1.02} ${-R * 0.05} Q ${-R * 1.05} ${-Ry * 1.05} 0 ${-Ry * 1.03} Q ${R * 1.05} ${-Ry * 1.05} ${R * 1.02} ${-R * 0.05} Q ${R * 0.85} ${-Ry * 0.5} ${R * 0.55 + hs} ${-Ry * 0.62} Q ${R * 0.35 + hs} ${-Ry * 0.4} ${R * 0.1 + hs} ${-Ry * 0.6} Q ${-R * 0.15 + hs} ${-Ry * 0.42} ${-R * 0.4 + hs} ${-Ry * 0.58} Q ${-R * 0.7} ${-Ry * 0.45} ${-R * 0.85} ${-R * 0.2} Z`}
          c={pal.hair}
        />
        <Shape d={cow} c={pal.hair} rim={2} />
      </g>
    );
  } else if (who === 'vik') {
    hairBack = <Shape d={ellipseD(-st * R * 0.3, -Ry * (0.15 - 0.1 * (pose.flatHair ?? 0)), R * (1.04 + 0.12 * ast), Ry * (0.95 - 0.16 * (pose.flatHair ?? 0)))} c={pal.hair} rim={0} />;
    hairFront = back ? (
      <Shape d={ellipseD(0, -Ry * 0.1, R * 1.04, Ry * 1.0)} c={pal.hair} />
    ) : (
      <g>
        <Shape
          d={(pose.flatHair ?? 0) > 0 ? (() => {
            // opt-in flattened quiff: the crown pressed down to the helmet line, the fringe pushed onto the forehead
            const f = pose.flatHair ?? 0;
            return `M ${-R * 1.03} ${-Ry * 0.1} Q ${-R * 1.1} ${-Ry * (1.05 - 0.12 * f)} ${-R * 0.1 + hs} ${-Ry * (1.12 - 0.24 * f)} Q ${R * 0.7 + sway} ${-Ry * (1.42 - 0.56 * f)} ${R * (1.22 - 0.3 * f) + sway} ${-Ry * (1.02 - 0.3 * f)} Q ${R * 1.0} ${-Ry * 0.75} ${R * 1.03} ${-Ry * (0.2 - 0.12 * f)} Q ${R * 0.8} ${-Ry * (0.62 - 0.3 * f)} ${R * 0.1 + hs} ${-Ry * (0.7 - 0.36 * f)} Q ${-R * 0.6} ${-Ry * (0.72 - 0.36 * f)} ${-R * 0.88} ${-Ry * (0.2 - 0.1 * f)} Z`;
          })() : `M ${-R * 1.03} ${-Ry * 0.1} Q ${-R * 1.1} ${-Ry * 1.05} ${-R * 0.1 + hs} ${-Ry * 1.12} Q ${R * 0.7 + sway} ${-Ry * 1.42} ${R * 1.22 + sway} ${-Ry * 1.02} Q ${R * 1.0} ${-Ry * 0.75} ${R * 1.03} ${-Ry * 0.2} Q ${R * 0.8} ${-Ry * 0.62} ${R * 0.1 + hs} ${-Ry * 0.7} Q ${-R * 0.6} ${-Ry * 0.72} ${-R * 0.88} ${-Ry * 0.2} Z`}
          c={pal.hair}
        />
        <path d={`M ${-R * 0.3 + hs} ${-Ry * (0.98 - 0.2 * (pose.flatHair ?? 0))} Q ${R * 0.4} ${-Ry * (1.18 - 0.36 * (pose.flatHair ?? 0))} ${R * 0.95 + sway} ${-Ry * (1.0 - 0.14 * (pose.flatHair ?? 0))}`} stroke={mix(pal.hair, '#8A7FC0', 0.35)} strokeWidth={R * 0.06} strokeLinecap="round" fill="none" />
      </g>
    );
  } else {
    // Gus: bald dome with shine, white side tufts
    const tuft = (side: number) => (
      <g key={side} transform={`translate(${side * R * 0.92 + hs * 0.4} ${-R * 0.12})`}>
        {[[0, 0, 0.26], [side * 0.05, -0.24, 0.2], [side * 0.12, 0.2, 0.2], [side * 0.18, -0.08, 0.18]].map(([x, y, r], i) => (
          <Shape key={i} d={circleD(x * R, y * R, r * R)} c={pal.beard} rim={i ? 0 : 2} />
        ))}
      </g>
    );
    hairBack = ast > 0.05 ? <Shape d={ellipseD(-st * R * 0.28, -R * 0.06, R * (1.0 + 0.1 * ast), Ry * 0.97)} c={skin} rim={0} /> : null;
    hairFront = (
      <g>
        {Math.cos(th + Math.PI / 2) > -0.6 || back ? tuft(-1) : null}
        {Math.cos(th - Math.PI / 2) > -0.6 || back ? tuft(1) : null}
      </g>
    );
  }

  const ear = (side: -1 | 1) => {
    const phi = side * Math.PI * 0.47;
    const v = vis(phi);
    if (v < -0.3) return null;
    return <Shape key={`ear${side}`} d={circleD(fx(phi) + side * R * 0.04, R * 0.08, S.earR * R)} c={skin} rim={1} />;
  };

  const cheeks = back ? null : (
    <g>
      {([-1, 1] as const).map((side) => {
        const phi = side * 0.62;
        const v = vis(phi);
        if (v < 0.1) return null;
        const cx = fx(phi) + side * puff * R * 0.12;
        const cy = R * 0.3;
        const cr = R * (0.2 + 0.16 * puff);
        return (
          <g key={side}>
            {puff > 0.02 ? <Shape d={circleD(cx, cy, cr)} c={skin} rim={0} /> : null}
            <ellipse cx={cx} cy={cy + cr * 0.1} rx={cr * 0.75} ry={cr * 0.5} fill={pal.cheek} opacity={0.38 + 0.2 * puff} />
          </g>
        );
      })}
    </g>
  );

  // nose: a soft front shape that fades as the head turns, and a profile nose that grows past the silhouette
  const nose = back ? null : (
    <g>
      <path d={ellipseD(fx(0) * 1.02, R * 0.1, R * 0.1 * Math.max(0.6, vis(0)), R * 0.075)} fill={skinDark} opacity={1 - 0.7 * ast} />
      {ast > 0.12 ? (
        <path
          d={`M ${fx(0) - st * R * 0.06} ${-R * 0.02} Q ${fx(0) + st * R * (0.08 + 0.2 * ast)} ${R * 0.06} ${fx(0) + st * R * (0.06 + 0.16 * ast)} ${R * 0.16} Q ${fx(0) + st * R * 0.02} ${R * 0.2} ${fx(0) - st * R * 0.08} ${R * 0.15} Z`}
          fill={skin}
        />
      ) : null}
      {ast > 0.12 ? <path d={ellipseD(fx(0) + st * R * (0.02 + 0.08 * ast), R * 0.16, R * 0.05 * ast, R * 0.025)} fill={skinDark} /> : null}
    </g>
  );

  const beard =
    who === 'gus' && !back && pal.shave !== '1' ? (
      <g>
        {[[-0.72, 0.4, 0.2], [0.72, 0.4, 0.2], [-0.55, 0.74, 0.25], [0.55, 0.74, 0.25], [-0.28, 1.0, 0.27], [0.28, 1.0, 0.27], [0, 1.12, 0.3], [-0.12, 1.36, 0.22], [0.12, 1.36, 0.22], [0, 1.52, 0.18], [-0.82, 0.12, 0.16], [0.82, 0.12, 0.16]].map(([x, y, r], i) => (
          <Shape key={i} d={circleD(x * R + hs * 0.6, y * R, r * R)} c={pal.beard} rim={i < 2 ? 2 : 0} rimO={0.3} />
        ))}
      </g>
    ) : null;

  const specs =
    who === 'gus' && !back ? (
      <g fill="#FFFFFF" fillOpacity={0.18} stroke={pal.specs} strokeWidth={R * 0.045}>
        {([-1, 1] as const).map((side) => {
          const phi = side * S.eyePhi;
          if (vis(phi) < 0.08) return null;
          return <ellipse key={side} cx={fx(phi)} cy={S.eyeY * R} rx={R * 0.31 * Math.max(0.3, vis(phi))} ry={R * 0.31} />;
        })}
        {vis(0) > 0.3 ? <path d={`M ${fx(-S.eyePhi) + R * 0.3} ${S.eyeY * R - R * 0.04} Q ${fx(0)} ${S.eyeY * R - R * 0.1} ${fx(S.eyePhi) - R * 0.3} ${S.eyeY * R - R * 0.04}`} fill="none" /> : null}
      </g>
    ) : null;

  if (sideOn && who === 'gus' && isSide(th)) {
    const near = Math.sin(th) > 0 ? pose.browL : pose.browR; // the brow on the side we can see
    return (
      <g transform={Math.sin(th) < 0 ? 'scale(-1 1)' : undefined}>
        <GusSideHead R={R} skin={skin} beard={pal.beard} specs={pal.specs} cheek={pal.cheek} lid={Math.max(baseLid, pose.lid ?? 0)} eyes={eyes} look={look as P} brow={near?.lift ?? 0} tilt={near?.tilt ?? 0}
          mouth={<MouthShape m={pose.mouth ?? 'rest'} s={S.mouthS * R * 1.5 * 1.7} col={MOUTH_IN} skin={skin} id={id} />} />
      </g>
    );
  }
  return (
    <g>
      {hairBack}
      {ear(-1)}
      {ear(1)}
      <Shape d={ellipseD(0, 0, R, Ry)} c={skin} rim={2} rimO={0.3} />
      {/* cheek / jaw volume carried toward the facing side: the silhouette changes as the head turns */}
      {ast > 0.05 ? <path d={ellipseD(st * R * 0.32, R * 0.28, R * (0.62 + 0.06 * ast), Ry * 0.6)} fill={skin} /> : null}
      {/* soft form shadow on the shade side */}
      {bakedShade ? <path d={ellipseD(R * 0.35 - Math.sin(th) * R * 0.75, R * 0.15, R * 0.75, Ry * 0.85)} fill={SHADOW} opacity={back ? 0 : 0.08} /> : null}
      {cheeks}
      {nose}
      {eye(-1)}
      {eye(1)}
      {beard}
      {mouthEl}
      {who === 'gus' && !back && pal.shave !== '1' ? (
        <g>
          <Shape d={ellipseD(mouthX - R * 0.15, S.mouthY * R - R * 0.2, R * 0.19, R * 0.075)} c={pal.beard} rim={0} />
          <Shape d={ellipseD(mouthX + R * 0.15, S.mouthY * R - R * 0.2, R * 0.19, R * 0.075)} c={pal.beard} rim={0} />
        </g>
      ) : null}
      {specs}
      {brow(-1, pose.browL)}
      {brow(1, pose.browR)}
      {hairFront}
    </g>
  );
};

// arm joint positions in body space (shared by the renderer and by scenes that need hand positions)
export const armGeom = (who: Who, th: number, side: -1 | 1, a: Arm, shrug = 0) => {
  const S = SPEC[who];
  const s3x = Math.sin(side * Math.PI / 2 + th);
    const sp: P = [S.shX * s3x * (0.55 + 0.45 * Math.abs(Math.cos(th))), S.shY - shrug];
    let el: P;
    let wr: P;
    let d2: P;
    if (a.target) {
      const L1 = S.upper, L2 = S.fore;
      const vx = a.target[0] - sp[0], vy = a.target[1] - sp[1];
      const d = Math.max(Math.abs(L1 - L2) + 1, Math.min(L1 + L2 - 1, Math.hypot(vx, vy)));
      const ux = vx / (Math.hypot(vx, vy) || 1), uy = vy / (Math.hypot(vx, vy) || 1);
      const k = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
      const h = Math.sqrt(Math.max(0, L1 * L1 - k * k));
      const c1: P = [sp[0] + ux * k - uy * h, sp[1] + uy * k + ux * h];
      const c2: P = [sp[0] + ux * k + uy * h, sp[1] + uy * k - ux * h];
      el = a.elbowDown ? (c1[1] > c2[1] ? c1 : c2) : side * c1[0] > side * c2[0] ? c1 : c2;
      wr = [sp[0] + ux * d, sp[1] + uy * d];
      const dl = Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1;
      d2 = [(wr[0] - el[0]) / dl, (wr[1] - el[1]) / dl];
    } else {
      const d1 = dirOut(a.sh ?? 8, side);
      el = [sp[0] + d1[0] * S.upper, sp[1] + d1[1] * S.upper];
      d2 = dirOut((a.sh ?? 8) + (a.el ?? 6), side);
      wr = [el[0] + d2[0] * S.fore, el[1] + d2[1] * S.fore];
    }
  return {sp, el, wr, d2};
};

// rig v2: same inputs, pole-vector IK (never flips) and the forearm direction the hand must follow
export const HAND2_R: Record<Who, number> = {nik: 15.5, vik: 17, gus: 17.5};
export const shoulder2 = (who: Who, th: number, side: -1 | 1, shrug = 0): P =>
  [SPEC[who].shX * Math.sin(side * Math.PI / 2 + th) * (0.55 + 0.45 * Math.abs(Math.cos(th))), SPEC[who].shY - shrug];
export const armGeom2 = (who: Who, th: number, side: -1 | 1, a: Arm, shrug = 0) => {
  const S = SPEC[who];
  const sp = shoulder2(who, th, side, shrug);
  let el: P, wr: P;
  if (a.target) {
    const q = solve2(sp, a.target, S.upper, S.fore, a.pole ?? [side * 0.55, 0.85], 1, a.poleSoft);
    el = q.j; wr = q.end;
  } else {
    const d1 = dirOut(a.sh ?? 8, side), dd = dirOut((a.sh ?? 8) + (a.el ?? 6), side);
    el = [sp[0] + d1[0] * S.upper, sp[1] + d1[1] * S.upper];
    wr = [el[0] + dd[0] * S.fore, el[1] + dd[1] * S.fore];
  }
  const l = Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1;
  return {sp, el, wr, d2: [(wr[0] - el[0]) / l, (wr[1] - el[1]) / l] as P, sh: Math.hypot(el[0] - sp[0], el[1] - sp[1]) || 1};
};

// Joint angles (deg, FK convention) for any arm spec — IK targets become blendable angles.
export const armAngles = (who: Who, th: number, side: -1 | 1, a: Arm): {sh: number; el: number} => {
  const {sp, el, wr} = armGeom(who, th, side, a);
  const ang = (dx: number, dy: number) => (Math.atan2(side * dx, dy) * 180) / Math.PI;
  const sh = ang(el[0] - sp[0], el[1] - sp[1]);
  const fo = ang(wr[0] - el[0], wr[1] - el[1]);
  let e = fo - sh;
  while (e > 180) e -= 360;
  while (e < -180) e += 360;
  return {sh, el: e};
};

// hand centre in body space (ignores lean / squash)
export const handPos = (who: Who, pose: Pose, side: -1 | 1): P => {
  const a = (side === -1 ? pose.armL : pose.armR) ?? {sh: 8, el: 6};
  const {wr, d2} = armGeom(who, pose.turn ?? 0, side, a, pose.shrug ?? 0);
  const r = SPEC[who].handR;
  return [wr[0] + d2[0] * r * 1.4, wr[1] + d2[1] * r * 1.4];
};

// ---------- full puppet ----------
// `mid`: drawn in body space between the torso/head and the front arms (a prop held against the chest).
// `shawl` (opt-in, Gus only): the model-sheet outfit, a cream shawl with saffron border over a brown robe and tan
// sleeves that are the arm segments themselves. Default off = the look the ancient strand's renders were approved with.
export const Puppet: React.FC<{who: Who; pose: Pose; shadow?: boolean; holdR?: React.ReactNode; holdL?: React.ReactNode; mid?: React.ReactNode; shawl?: boolean; cuff?: number; headwear?: React.ReactNode; rig?: 'v1' | 'v2'; vest?: React.ReactNode; over?: React.ReactNode; torsoC?: string}> = ({who, pose, shadow = true, holdR, holdL, mid, shawl = false, cuff = 1, headwear, rig = 'v1', vest, over, torsoC}) => {
  // `torsoC` (opt-in, Vik): body colour under a `vest`, so no jacket shows round the armour. Default = his blazer.
  // `vest` (opt-in): body (spine) space, drawn over the torso and under the head, e.g. a breastplate under a beard.
  // `over` (opt-in): body (spine) space, drawn after the near arms, e.g. armour parented to the arm bones. Default none.
  // `headwear` (opt-in): drawn in head space after the head (origin = head centre), e.g. Short #12's UFO cap. Default none.
  // `cuff` (opt-in): cuff width/length scale; default 1 = the approved look. Short #11 passes 0.6 for Vik (cuff <= hand width).
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const S = SPEC[who];
  const pal = {...(PAL[who] as Record<string, string>), ...useContext(PalCtx)};
  const th = pose.turn ?? 0;
  const sq = pose.squash ?? 1;
  const back = Math.cos(th) < -0.2;
  const br = 1 + 0.05 * (pose.breathe ?? 0);

  // limb geometry in body space
  const side3 = (side: number) => ({x: Math.sin(side * Math.PI / 2 + th), z: Math.cos(side * Math.PI / 2 + th)});
  const widthK = 0.62 + 0.38 * Math.abs(Math.cos(th));

  // rig v2 arm: see arm2.tsx
  const arm2 = (side: -1 | 1, a: Arm = {sh: 8, el: 6}) => {
    const s3 = side3(side);
    const {sp, el, wr, d2, sh} = armGeom2(who, th, side, a, pose.shrug ?? 0);
    const wj = (S.armW0 + S.armW1) / 2 + 1;
    const w1 = S.armW1 + 1;
    const sleeve = who === 'nik' ? pal.kurta : who === 'vik' ? pal.blazer : shawl ? pal.sleeve : pal.skin;
    const hr = HAND2_R[who];
    const ang = Math.atan2(d2[1], d2[0]) * 180 / Math.PI - 90 + Math.max(-55, Math.min(55, side * (a.wr ?? 0)));
    const h: Hand2 = a.hand2 ?? ({open: 'relaxed', point: 'point', fist: 'fist', pinch: 'pinch'} as const)[a.hand ?? 'open'];
    const skin = mix(pal.skin, SHADOW, 0.06);
    const d = limb2D(sp, el, wr, S.armW0, wj, w1);
    const u1: P = [(el[0] - sp[0]) / sh, (el[1] - sp[1]) / sh];
    const bend = u1[0] * d2[1] - u1[1] * d2[0];
    const inx = d2[0] - u1[0], iny = d2[1] - u1[1], il = Math.hypot(inx, iny) || 1;
    return {
      z: s3.z,
      el: (
        <g key={`arm${side}`}>
          {/* the arm's shade on the body, clipped to the torso, so a sleeve never melts into a same-colour jacket */}
          {s3.z >= -0.25 && !back ? <g clipPath={`url(#tc${uid})`}><path d={d} fill={SHADOW} opacity={0.26} transform="translate(5 8)" /></g> : null}
          <g transform={`translate(${wr[0]} ${wr[1]}) rotate(${ang})`}>
            <g transform={`translate(0 ${hr * 0.35})`}><Hand2Shape h={h} r={hr} c={skin} mirror={side === 1} /></g>
          </g>
          <Shape d={d} c={sleeve} rim={2} />
          {Math.abs(bend) > 0.6 ? <path d={`M ${el[0] + inx / il * wj * 0.62} ${el[1] + iny / il * wj * 0.62} L ${el[0] + inx / il * wj * 0.2} ${el[1] + iny / il * wj * 0.2}`} stroke={mix(sleeve, SHADOW, 0.4)} strokeWidth={2.4} strokeLinecap="round" opacity={0.7} /> : null}
          {who === 'gus' && !shawl ? <Shape d={limb2D(sp, [(sp[0] + el[0]) / 2, (sp[1] + el[1]) / 2], el, S.armW0 + 6, S.armW0 + 4, S.armW0 + 2)} c={pal.shirt} rim={0} /> : null}
          {who !== 'gus' ? (
            <g transform={`translate(${wr[0]} ${wr[1]}) rotate(${Math.atan2(d2[1], d2[0]) * 180 / Math.PI - 90})`}>
              <Shape d={rrectD(-w1 * 0.6, -w1 * 0.12, w1 * 1.2, w1 * 0.5, 4)} c={who === 'vik' ? pal.shirt : pal.trim} rim={0} />
            </g>
          ) : null}
          <g transform={`translate(${wr[0] + d2[0] * hr * 0.7} ${wr[1] + d2[1] * hr * 0.7}) rotate(${ang})`}>{side === 1 ? holdR : holdL}</g>
        </g>
      ),
    };
  };

  const arm = (side: -1 | 1, a: Arm = {sh: 8, el: 6}) => {
    if (rig === 'v2') return arm2(side, a);
    const s3 = side3(side);
    const {sp, el, wr, d2} = armGeom(who, th, side, a, pose.shrug ?? 0);
    const handAng = Math.atan2(d2[1], d2[0]) * 180 / Math.PI - 90 + side * (a.wr ?? 0);
    const sleeve = who === 'nik' ? pal.kurta : who === 'vik' ? pal.blazer : shawl ? pal.sleeve : pal.skin;
    const limb = limbD(sp, el, wr, S.armW0, S.armW1);
    const hand = a.hand ?? 'open';
    return {
      z: s3.z,
      el: (
        <g key={`arm${side}`}>
          <Shape d={limb} c={sleeve} rim={2} />
          {who === 'gus' && !shawl ? <Shape d={limbD(sp, [(sp[0] + el[0]) / 2, (sp[1] + el[1]) / 2], el, S.armW0 + 6, S.armW0 + 2)} c={pal.shirt} rim={0} /> : null}
          {/* cuff: a band that is part of the sleeve, ending at the wrist */}
          {who !== 'gus' && hand !== 'pinch' ? (
            <Shape
              d={limbD([wr[0] - d2[0] * S.armW1 * 0.9 * cuff, wr[1] - d2[1] * S.armW1 * 0.9 * cuff], [wr[0] - d2[0] * S.armW1 * 0.45 * cuff, wr[1] - d2[1] * S.armW1 * 0.45 * cuff], [wr[0], wr[1]], S.armW1 * 1.04 * cuff, S.armW1 * 1.0 * cuff)}
              c={who === 'vik' ? pal.shirt : pal.trim}
              rim={0}
            />
          ) : null}
          <g transform={`translate(${wr[0] + d2[0] * S.handR * 0.7} ${wr[1] + d2[1] * S.handR * 0.7}) rotate(${handAng})`}>
            <g opacity={0.28} transform={`translate(${S.handR * 0.12} ${S.handR * 0.18})`}>
              <HandShape h={hand} r={S.handR} c={SHADOW} mirror={side === 1} />
            </g>
            <HandShape h={hand} r={S.handR} c={mix(pal.skin, SHADOW, 0.1)} mirror={side === 1} />
            {side === 1 ? holdR : holdL}
          </g>
        </g>
      ),
    };
  };

  const leg = (side: -1 | 1, l: Leg = {hip: 4, knee: 0}) => {
    const s3 = side3(side);
    const v2 = rig === 'v2';
    const pv: P = v2 ? pose.pelvis ?? [0, 0] : [0, 0];
    const hp: P = [S.hipX * s3.x + pv[0], S.hipY + pv[1]];
    const d1 = dirOut(l.hip, side);
    let kn: P = [hp[0] + d1[0] * S.thigh, hp[1] + d1[1] * S.thigh];
    const d2 = dirOut(l.hip - l.knee, side);
    let an: P = [kn[0] + d2[0] * S.shin, kn[1] + d2[1] * S.shin];
    if (v2) {
      // knees point where the body faces; front view: slightly outward
      const planted: P = l.foot ?? [an[0], an[1]];
      const q = solve2(hp, planted, S.thigh, S.shin, [Math.sin(th) + side * 0.35 * Math.abs(Math.cos(th)), 0.05], Math.max(0.22, Math.abs(Math.sin(th))));
      if (l.foot) { kn = q.j; an = q.end; }
    }
    const foot = ellipseD(an[0] + side * S.legW1 * 0.35 * Math.abs(Math.cos(th)) + Math.sin(th) * S.legW1 * 0.6, an[1] - S.legW1 * 0.2, S.legW1 * 0.95, S.legW1 * 0.5);
    return {
      z: s3.z,
      el: (
        <g key={`leg${side}`}>
          <Shape d={v2 ? limb2D(hp, kn, an, S.legW0, (S.legW0 + S.legW1) / 2 + 1, S.legW1) : limbD(hp, kn, an, S.legW0, S.legW1)} c={pal.pants} rim={1} />
          <g transform={l.pitch ? `rotate(${l.pitch} ${an[0]} ${an[1]})` : undefined}><Shape d={foot} c={pal.shoe} rim={1} /></g>
        </g>
      ),
    };
  };

  // torso
  const tw = S.torsoWT * widthK * br;
  const bw = S.torsoWB * widthK;
  const top = S.torsoTop - (pose.shrug ?? 0) * 0.7;
  const bot = S.torsoBot;
  const cs = pose.coatSway ?? 0;
  const torsoD = `M ${-tw / 2 + 10} ${top} L ${tw / 2 - 10} ${top} Q ${tw / 2} ${top} ${tw / 2 + 2} ${top + 14} L ${bw / 2 + cs} ${bot - 10} Q ${bw / 2 + cs} ${bot} ${bw / 2 - 12 + cs} ${bot} L ${-bw / 2 + 12 + cs} ${bot} Q ${-bw / 2 + cs} ${bot} ${-bw / 2 + cs} ${bot - 10} L ${-tw / 2 - 2} ${top + 14} Q ${-tw / 2} ${top} ${-tw / 2 + 10} ${top} Z`;
  const ox = Math.sin(th) * tw * 0.28; // front details slide toward the facing side
  const showFront = !back;
  let torso: React.ReactNode;
  if (who === 'nik') {
    torso = (
      <g>
        <Shape d={torsoD} c={pal.kurta} />
        {showFront ? (
          <g>
            <path d={rrectD(ox - 7, top + 2, 14, 74, 6)} fill={pal.trim} />
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <circle cx={ox} cy={top + 18 + i * 20} r={5.5} fill={mix(pal.trim, '#FFF6D0', 0.3)} />
                <circle cx={ox} cy={top + 18 + i * 20 + 2} r={5.5} fill={mix(pal.trim, SHADOW, 0.2)} opacity={0.5} />
              </g>
            ))}
            <path d={rrectD(-tw / 2 + 6 + ox * 0.3, top - 6, tw - 12, 12, 6)} fill={pal.trim} />
          </g>
        ) : null}
        <path d={rrectD(-bw / 2 + cs, bot - 12, bw, 10, 5)} fill={pal.trim} opacity={0.9} />
      </g>
    );
  } else if (who === 'vik') {
    torso = (
      <g>
        <Shape d={torsoD} c={torsoC ?? pal.blazer} />
        {showFront ? (
          <g>
            <path d={`M ${ox - 26} ${top} L ${ox} ${top + 92} L ${ox + 26} ${top} Z`} fill={pal.shirt} />
            <path d={`M ${ox - 7} ${top + 10} L ${ox} ${top + 80} L ${ox + 7} ${top + 10} Z`} fill={pal.tie} transform={`rotate(${pose.tieSway ?? cs * 0.3} ${ox} ${top + 10})`} />
            <path d={`M ${ox - 26} ${top} L ${ox - 3} ${top + 96} L ${ox - 40} ${top + 34} Z`} fill={mix(pal.blazer, SHADOW, 0.2)} />
            <path d={`M ${ox + 26} ${top} L ${ox + 3} ${top + 96} L ${ox + 40} ${top + 34} Z`} fill={mix(pal.blazer, SHADOW, 0.2)} />
            <circle cx={ox} cy={top + 122} r={5} fill={mix(pal.blazer, SHADOW, 0.35)} />
            <circle cx={ox} cy={top + 148} r={5} fill={mix(pal.blazer, SHADOW, 0.35)} />
            <path d={rrectD(ox - 44, top + 116, 24, 6, 3)} fill={mix(pal.blazer, SHADOW, 0.3)} />
          </g>
        ) : null}
      </g>
    );
  } else {
    torso = (
      <g>
        {shawl ? (
          <g>
        {/* brown robe, cream shawl with saffron border over the shoulders (model sheet) */}
        <Shape d={torsoD} c={pal.apron} />
        {(() => {
          const h = bot - top;
          const yL = top + h * 0.62, yC = top + h * 0.3;
          const xl = -tw / 2 - 4, xr = tw / 2 + 4;
          const pl = ox * 0.4 - bw * 0.27, pr = ox * 0.4 + bw * 0.27;
          const shawl = showFront
            ? `M ${xl + 10} ${top - 2} L ${xr - 10} ${top - 2} Q ${xr + 2} ${top} ${xr + 4} ${top + 16} L ${xr} ${top + h * 0.42} L ${pr} ${yL} L ${ox} ${yC} L ${pl} ${yL} L ${xl} ${top + h * 0.42} L ${xl - 4} ${top + 16} Q ${xl - 2} ${top} ${xl + 10} ${top - 2} Z`
            : `M ${xl + 10} ${top - 2} L ${xr - 10} ${top - 2} Q ${xr + 2} ${top} ${xr + 4} ${top + 16} L ${xr} ${top + h * 0.5} L ${xl} ${top + h * 0.5} L ${xl - 4} ${top + 16} Q ${xl - 2} ${top} ${xl + 10} ${top - 2} Z`;
          const border = showFront
            ? `M ${xr} ${top + h * 0.42} L ${pr} ${yL} L ${ox} ${yC} L ${pl} ${yL} L ${xl} ${top + h * 0.42}`
            : `M ${xr} ${top + h * 0.5} L ${xl} ${top + h * 0.5}`;
          return (
            <g>
              <Shape d={shawl} c={pal.shirt} rim={2} />
              <path d={border} fill="none" stroke={pal.border} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" transform="translate(0 -6)" />
            </g>
          );
        })()}
          </g>
        ) : (
          <g>
        <Shape d={torsoD} c={pal.shirt} />
        {showFront ? (
          <g>
            <Shape d={rrectD(ox - bw * 0.36, top + 40, bw * 0.72, bot - top - 34, 22)} c={pal.apron} rim={0} />
            <path d={rrectD(ox - bw * 0.36 + 4, top, 9, 50, 4)} fill={pal.apron} />
            <path d={rrectD(ox + bw * 0.36 - 13, top, 9, 50, 4)} fill={pal.apron} />
            <path d={rrectD(ox - 22, top + 78, 44, 26, 8)} fill={mix(pal.apron, SHADOW, 0.25)} />
          </g>
        ) : null}
          </g>
        )}
      </g>
    );
  }

  const arms = [arm(-1, pose.armL), arm(1, pose.armR)];
  const legs = [leg(-1, pose.legL), leg(1, pose.legR)];
  const neck = <Shape d={rrectD(-11, S.neckY - 16 - (pose.shrug ?? 0) * 0.8, 22, 26 + (pose.shrug ?? 0) * 0.1, 9)} c={mix(pal.skin, SHADOW, 0.12)} rim={0} />;
  const nod = pose.headNod ?? 0;

  return (
    <g>
      {shadow ? <ContactShadow rx={S.torsoWB * 0.75} /> : null}
      <g transform={`translate(0 ${-(pose.lift ?? 0)}) rotate(${pose.lean ?? 0}) scale(${1 / Math.sqrt(sq)} ${sq})`}>
        {legs.filter((l) => l.z < -0.25).map((l) => l.el)}
        {legs.filter((l) => l.z >= -0.25).map((l) => l.el)}
        {/* spine: torso, neck, head and arms bend together about the hips */}
        {rig === 'v2' ? <clipPath id={`tc${uid}`}><path d={torsoD} /></clipPath> : null}
        <g transform={`${rig === 'v2' && pose.pelvis ? `translate(${pose.pelvis[0]} ${pose.pelvis[1]}) ` : ''}rotate(${pose.spine ?? 0} 0 ${S.hipY})`}>
          {arms.filter((a) => a.z < -0.25).map((a) => a.el)}
          {neck}
          {torso}
          {vest}
          <g transform={`translate(0 ${S.neckY + nod - (pose.shrug ?? 0) * 0.8}) rotate(${pose.headTilt ?? 0}) translate(0 ${-S.headUp})`}>
            <Head who={who} pose={pose} />
            {headwear}
          </g>
          {mid}
          {arms.filter((a) => a.z >= -0.25).map((a) => a.el)}
          {over}
        </g>
      </g>
    </g>
  );
};

export {RIM};

// head centre in body space (no tilt / nod) — handy for IK targets
export const headCenter = (who: Who): P => [0, SPEC[who].neckY - SPEC[who].headUp];
