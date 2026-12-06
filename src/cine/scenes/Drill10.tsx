// Short #10 — How Egypt Drilled Granite With Copper (flat geo v3 engine). Shots timed from the VO.
import React from 'react';
import {AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from '../../overlays/Captions';
import {useFontsReady} from '../../overlays/fonts';
import {C, FONT} from '../../theme';
import CAPS from '../../captions/10-copper-drill.json';
import {HandShape, Pose, Puppet, SPEC, headCenter} from '../../flatgeo/Rig';
import {FlatDefs, PAL, ShapeRimCtx, Who, circleD, ellipseD, mix, rrectD} from '../../flatgeo/style';
import {Cam3, CamKey, H, W, camAt, frameOn} from '../camera';
import {Grade, SCRIPT_GOLDEN} from '../grade';
import {FgGrass} from '../ground';
import {CastShadow, Dust, LightDefs, Lit} from '../light';
import {EASE, FPS} from '../motion';
import {Plane, PlaneScale, Stage, Sun} from '../Stage';
import {WorkshopFar} from '../sets/Workshop';
import {BLOCK, Bow, EmptyCloth, Capstone, CopperTube, DiamondThought, FlatbreadPiece, GraniteBlock, GraniteCore, HardnessSlate, Lunch, MuseumShelf, SandGrains, StoneDust, TUBE, blockTopCentre} from '../props10';

type Wd = {word: string; start: number; end: number};
const WORDS = CAPS as Wd[];
const at = (w: string, nth = 0) => WORDS.filter((x) => x.word.toLowerCase().replace(/[^a-z']/g, '') === w)[nth]?.start ?? 0;
export const D10 = {
  no: at('no'), bets: at('bets'), lunch: at('lunch'), grinds: at('grinds'), granite2: at('granite', 1), notices: at('notices'),
  then: at('then'), pours: at('pours'), back: at('back'), each: at('each'), drags: at('drags'), so: at('so'), perfect: at('perfect'),
  just: at('just', 3), no2: at('no', 1), and: at('and', 1), next: at('next'),
};
// cut points: the middle of the gap before each script line (ElevenLabs eleven_v4 take, Charlie, Dec 6 2026)
const LINE = (n: number) => [0, 2.63, 5.84, 7.85, 10.37, 14.0, 16.18, 20.94, 23.84, 26.77, 31.52, 34.87, 40.21, 42.53, 45.6, 47.57][n - 1];
const VIK_THE = 3.8; // "No way. | The copper bends first!" (splits Vik's line so no early shot runs over 3 s)
export const DRILL10_SECONDS = 49.6;
const LUNCH_T = 4.25; // the stake is on screen before 5 s (build check 3)
export const DRILL10_FRAMES = Math.round(DRILL10_SECONDS * FPS);
const WEARS_SPLIT = WORDS.find((w) => w.word.toLowerCase().startsWith('away'))!.end + 0.15; // "The copper wears away." | "The granite …"

// ---------- world layout (all action on one plane so hands can reach the props) ----------
const WORK_D = 200;
const BLOCK_X = 0;
const [TCX, TCY] = blockTopCentre(); // tube stands here (block-local)
const TUBE_X = BLOCK_X + TCX;
const TUBE_BASE = TCY;
const TUBE_TOP = TCY - TUBE.h;
const VIK_X = -48;
const GUS_X = 58;
const NIK_X = 250;
const SLATE_X = 175;

const LOOK = {dof: 0.5, haze: 0.4, bgDim: 0.12};
const L = (c: Cam3) => ({...c, ...LOOK});
const SUN: Sun = {sx: 170, sy: 420, dir: [0.72, 0.69], color: '#FFB45C', intensity: 1, fill: '#3B4C8C', sky: '#FFD9A6', shadow: {kx: 0.85, ky: 0.28, o: 0.42}};

type Shot = {id: string; size: string; lens: string; angle: string; move: string; from: number; to: number; set: 'work' | 'macro' | 'top' | 'museum'; keys?: CamKey[]; still: number};
const F = (p: {x: number; y: number}, sx: number, sy: number, scale: number, mm: number, h: number, N = 2.4) => L(frameOn({...p, d: WORK_D}, {sx, sy, scale}, {mm, h, N}));
const pushKeys = (a: Cam3, k: number, t0: number, t1: number): CamKey[] => [[t0, a], [t1, {...a, D: a.D / k}]];

export const SHOTS10: Shot[] = [
  {id: 'S1', size: 'ECU', lens: '85 mm', angle: 'LOW', move: 'slow push-in', from: 0, to: LINE(2), set: 'work', still: 1.2,
    keys: pushKeys(F({x: TUBE_X + 10, y: TUBE_TOP + 40}, 540, 1020, 5.2, 85, 120, 2), 1.06, 0, LINE(2))},
  {id: 'S2a', size: 'MS', lens: '35 mm', angle: 'LOW', move: 'slow push', from: LINE(2), to: VIK_THE, set: 'work', still: 3.3,
    keys: pushKeys(F({x: VIK_X + 40, y: -400}, 470, 700, 2.15, 35, 140), 1.04, LINE(2), VIK_THE)},
  {id: 'S2b', size: 'INSERT', lens: '50 mm', angle: 'high', move: 'push-in as the lunch lands', from: VIK_THE, to: LINE(3), set: 'work', still: 4.9,
    keys: pushKeys(F({x: TUBE_X - 20, y: TUBE_BASE - 20}, 540, 1050, 4.3, 50, 330), 1.06, VIK_THE, LINE(3))},
  {id: 'S2c', size: 'MS (two-shot w/ lunch)', lens: '35 mm', angle: 'LOW', move: 'slow push', from: LINE(3), to: LINE(4), set: 'work', still: 6.6,
    keys: pushKeys(F({x: (VIK_X + TUBE_X) / 2 + 20, y: -360}, 540, 760, 1.9, 35, 160), 1.05, LINE(3), LINE(4))},
  {id: 'S3', size: 'CU', lens: '50 mm', angle: 'slight high', move: 'push-in on the strain', from: LINE(4), to: LINE(5), set: 'work', still: 8.4,
    keys: pushKeys(F({x: VIK_X + 30, y: -330}, 540, 820, 2.9, 50, 380), 1.06, LINE(4), LINE(5))},
  {id: 'S4a', size: 'ECU', lens: '85 mm', angle: 'eye level', move: 'slow push', from: LINE(5), to: WEARS_SPLIT, set: 'work', still: 10.6,
    keys: pushKeys(F({x: TUBE_X, y: TUBE_BASE - 8}, 540, 960, 9.5, 85, 140, 2), 1.05, LINE(5), WEARS_SPLIT)},
  {id: 'S4b', size: 'MS', lens: '50 mm', angle: 'eye level', move: 'truck right to the slate', from: WEARS_SPLIT, to: LINE(6), set: 'work', still: 12.4,
    keys: [[WEARS_SPLIT, F({x: 70, y: -120}, 540, 1000, 3.6, 50, 200)], [LINE(6), F({x: 110, y: -120}, 540, 1000, 3.75, 50, 200)]]},
  {id: 'S5', size: 'MCU', lens: '50 mm', angle: 'LOW', move: 'push-in', from: LINE(6), to: LINE(7), set: 'work', still: 14.3,
    keys: pushKeys(F({x: VIK_X, y: -456}, 560, 980, 3.0, 50, 260), 1.05, LINE(6), LINE(7))},
  {id: 'S6', size: 'MS', lens: '35 mm', angle: 'eye level', move: 'slow push', from: LINE(7), to: LINE(8), set: 'work', still: 17.6,
    keys: pushKeys(F({x: GUS_X - 10, y: -190}, 540, 1000, 2.9, 35, 260), 1.06, LINE(7), LINE(8))},
  {id: 'S7', size: 'CU', lens: '50 mm', angle: 'eye level', move: 'locked cut pair on "back and forth"', from: LINE(8), to: LINE(9), set: 'work', still: 20.4,
    keys: pushKeys(F({x: TUBE_X + 20, y: TUBE_BASE - 48}, 540, 960, 6.2, 50, 200), 1.03, LINE(8), LINE(9))},
  {id: 'S8', size: 'MACRO cutaway', lens: '100 mm macro', angle: 'side section', move: 'slow push', from: LINE(9), to: D10.drags - 0.05, set: 'macro', still: 26.6},
  {id: 'S9', size: 'MACRO top', lens: '100 mm macro', angle: 'top-down', move: 'slow rotate', from: D10.drags - 0.05, to: LINE(12), set: 'top', still: 31.5},
  {id: 'S10', size: 'MS', lens: '35 mm', angle: 'eye level', move: 'tilt up with the core', from: LINE(12), to: LINE(13), set: 'work', still: 38.3,
    keys: [[LINE(12), F({x: GUS_X - 10, y: -190}, 540, 1050, 2.8, 35, 260)], [LINE(13), F({x: GUS_X - 10, y: -240}, 540, 1000, 2.95, 35, 260)]]},
  {id: 'S11', size: 'MCU', lens: '50 mm', angle: 'eye level', move: 'match cut, slow push', from: LINE(13), to: LINE(14), set: 'museum', still: 41.0},
  {id: 'S12', size: 'CU ×3', lens: '50 mm', angle: 'eye level', move: 'three quick beats', from: LINE(14), to: LINE(15), set: 'work', still: 45.0,
    keys: pushKeys(F({x: TUBE_X + 10, y: TUBE_TOP - 30}, 540, 900, 5.0, 50, 300), 1.04, LINE(14), LINE(15))},
  {id: 'S13', size: 'CU (two-shot)', lens: '50 mm', angle: 'eye level', move: 'slow push', from: LINE(15), to: LINE(16), set: 'work', still: 47.2,
    keys: pushKeys(F({x: (VIK_X + NIK_X) / 2 + 20, y: -380}, 540, 860, 2.0, 50, 330), 1.05, LINE(15), LINE(16))},
  {id: 'S14', size: 'ECU (= S1)', lens: '85 mm', angle: 'LOW', move: 'same as S1 → hard cut to frame 0', from: LINE(16), to: DRILL10_SECONDS, set: 'work', still: 49.6,
    keys: pushKeys(F({x: TUBE_X + 10, y: TUBE_TOP + 40}, 540, 1020, 5.2, 85, 120, 2), 1.06, LINE(16), DRILL10_SECONDS)},
];
const shotAt = (t: number) => SHOTS10.find((s) => t >= s.from && t < s.to) ?? SHOTS10[SHOTS10.length - 1];

// ---------- poses (still-level; the motion pass will key these) ----------
const vikPose = (id: string, t: number): Pose => {
  const smug = {eyes: 'half' as const, lidL: 0.62, lidR: 0.36, browR: {lift: 0.22, tilt: -4}, browL: {lift: -0.05, tilt: -13}};
  const toTube = (dx: number, dy: number): [number, number] => [TUBE_X - VIK_X + dx, TUBE_TOP + dy];
  if (id === 'S2a' || id === 'S2c') return t < 3.5 ? {...smug, mouth: 'smirk', headTilt: 6, lean: -2, armL: {target: [34, -300], hand: 'fist'}, armR: {target: [-30, -292], hand: 'fist'}, look: [0.3, 0]} : {...smug, mouth: 'smirk', headTilt: 6, armL: {target: [34, -300], hand: 'fist'}, armR: {sh: 40, el: 40, hand: 'open'}, look: [0.5, 0.4]};
  if (id === 'S2b') return {...smug, mouth: 'smirk', headTilt: 6, armL: {target: [34, -300], hand: 'fist'}, armR: {sh: 40, el: 40, hand: 'open'}};
  if (id === 'S3' || id === 'S4a' || id === 'S4b') return {eyes: 'squeeze', mouth: 'grimace', browL: {tilt: -18}, browR: {tilt: -18}, lean: 8, spine: 10, headTilt: 6, armL: {target: toTube(-12, 8), hand: 'fist', elbowDown: true}, armR: {target: toTube(10, 4), hand: 'fist', elbowDown: true}};
  if (id === 'S5') return {eyes: 'wide', mouth: 'E', browL: {lift: 0.18, tilt: 8}, browR: {lift: 0.22, tilt: 4}, headTilt: -6, armR: {sh: 150, el: -10, hand: 'point'}, armL: {sh: 10, el: 10}, look: [0.2, -0.5]};
  if (id === 'S13') return {eyes: 'half', lid: 0.6, mouth: 'frown', browL: {tilt: 18}, browR: {tilt: 18}, headTilt: 10, headNod: 8, lean: 4, squash: 0.95, armL: {sh: 4, el: 2}, armR: {sh: 4, el: 2}, look: [0.6, 0.5], shrug: -6};
  return {eyes: 'half', mouth: 'smirk', armL: {sh: 8, el: 6}, armR: {sh: 8, el: 6}};
};
const gusPose = (id: string, t: number): Pose => {
  const bowX = Math.sin(t * Math.PI * 2 * 1.4);
  const toTube = (dx: number, dy: number): [number, number] => [TUBE_X - GUS_X + dx, dy];
  const bowing: Pose = {
    eyes: 'open', mouth: 'rest', headTilt: -4, look: [-0.5, 0.6],
    armL: {target: toTube(0, TUBE_TOP - 14), hand: 'fist', elbowDown: true},
    armR: {target: toTube(85 + bowX * 55 + 6, TUBE_BASE - 48), hand: 'fist', elbowDown: true},
  };
  if (id === 'S6' && t < D10.pours + 1.0) return {eyes: 'open', mouth: 'rest', headTilt: -6, look: [-0.5, 0.6], armR: {target: toTube(8, TUBE_BASE - 70), hand: 'fist', wr: 40}, armL: {sh: 10, el: 30}};
  if (id === 'S10') return {eyes: 'shut', mouth: 'smirk', headTilt: -5, armR: {target: [40, -275], hand: 'fist'}, armL: {sh: 20, el: 30}};
  if (id === 'S12') return {eyes: 'open', mouth: 'rest', look: [-0.4, 0.7], headTilt: -6, armR: {target: toTube(-34, TUBE_TOP - 8), hand: 'pinch', elbowDown: true}, armL: {sh: 10, el: 20}};
  return bowing;
};
const nikPose = (id: string, t: number): Pose => ({
  eyes: 'shut', mouth: Math.floor(t * 6) % 2 ? 'MBP' : 'O', puff: 0.5, headTilt: -8, browL: {lift: 0.1}, browR: {lift: 0.1},
  armR: {target: [-28, -224], hand: 'fist', elbowDown: true}, armL: {sh: 30, el: 70, hand: 'open'},
});

const Char: React.FC<{who: Who; x: number; pose: Pose; holdR?: React.ReactNode}> = ({who, x, pose, holdR}) => (
  <g transform={`translate(${x} 0)`}>
    <CastShadow><Puppet who={who} pose={pose} shadow={false} holdR={holdR} /></CastShadow>
    <Lit rimPx={2.5} core={14}><Puppet who={who} pose={pose} holdR={holdR} /></Lit>
  </g>
);

// ---------- the workshop shots ----------
const WorkScene: React.FC<{t: number; shot: Shot}> = ({t, shot}) => {
  const cam = camAt(shot.keys!, t, EASE.inOut);
  const id = shot.id;
  const spinning = ['S1', 'S6', 'S7', 'S14'].includes(id);
  const spin = spinning ? t * 2.2 : id === 'S3' ? Math.sin(t * 9) * 0.15 : 0;
  const showVik = ['S2a', 'S2b', 'S2c', 'S3', 'S4b', 'S5', 'S13'].includes(id);
  const showGus = ['S6', 'S7', 'S10', 'S12'].includes(id);
  const lunchLand = Math.min(1, Math.max(0, (t - LUNCH_T) / 0.35));
  const groove = id === 'S6' || id === 'S7' ? 0.6 : id === 'S10' || id === 'S12' ? 1 : 0;
  const bowX = Math.sin(t * Math.PI * 2 * 1.4);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, filter: 'contrast(1.1)'}}>
      <FlatDefs />
      <ShapeRimCtx.Provider value={false}>
        <Stage cam={cam} sun={SUN} t={t} id={id}>
          <LightDefs />
          <WorkshopFar t={t} />
          <Plane d={WORK_D} name="work" haze={0}>
            {showVik ? <Char who="vik" x={VIK_X} pose={vikPose(id, t)} /> : null}
            {showGus ? <Char who="gus" x={GUS_X} pose={gusPose(id, t)} holdR={id === 'S10' ? <g transform="translate(0 30) rotate(180)"><GraniteCore h={80} r={16} /></g> : undefined} /> : null}
            <g transform={`translate(${BLOCK_X} 0)`}><Lit rimPx={2} core={10}><GraniteBlock groove={groove} scratch={id === 'S4a' || id === 'S4b' ? 1 : 0} ring={id === 'S10' || id === 'S12' ? 1 : 0} /></Lit></g>
            {id !== 'S10' && id !== 'S12' ? (
              <g transform={`translate(${TUBE_X} ${TUBE_BASE})`}>
                <SandGrains t={t} skitter={spinning ? 1 : 0.1} n={id === 'S2a' || id === 'S2b' || id === 'S2c' || id === 'S3' || id === 'S4a' ? 0 : 26} />
                <Lit rimPx={2} core={6}><CopperTube spin={spin} smear={id === 'S4a' || id === 'S4b' ? 1 : id === 'S3' ? 0.5 : 0} worn={id === 'S4a' ? 1 : 0} /></Lit>
                {spinning || id === 'S3' ? <StoneDust t={t} /> : null}
                {showGus && id !== 'S10' ? (
                  <>
                    <g transform={`translate(0 ${-TUBE.h})`}><Capstone /></g>
                    <g transform="translate(0 -48)"><Bow x={bowX} /></g>
                  </>
                ) : null}
              </g>
            ) : null}
            {id === 'S6' && t < D10.pours + 1.2 ? (
              <g transform={`translate(${TUBE_X + 4} ${TUBE_BASE - 60})`}>
                {Array.from({length: 18}).map((_, i) => <circle key={i} cx={Math.sin(i * 1.7) * 3} cy={((t * 140 + i * 9) % 62)} r={1.8} fill="#E8CF98" />)}
              </g>
            ) : null}
            {id === 'S12' ? (
              <g transform={`translate(${TUBE_X - 6} ${TUBE_TOP + 8})`}>
                {Array.from({length: 22}).map((_, i) => <circle key={i} cx={Math.sin(i * 2.3) * 4} cy={10 + ((t * 120 + i * 7) % 120)} r={1.7} fill="#E8CF98" />)}
              </g>
            ) : null}
            {(id === 'S2b' || id === 'S2a' || id === 'S2c' || id === 'S3') && t >= LUNCH_T ? (
              <g transform={`translate(${-60 + (1 - lunchLand) * -160} ${TUBE_BASE + 4 - (1 - lunchLand) * 30}) rotate(${(1 - lunchLand) * -14})`}><Lit rimPx={2} core={6}><Lunch /></Lit></g>
            ) : null}
            {id === 'S4b' ? <g transform={`translate(${SLATE_X} 0)`}><Lit rimPx={2} core={8}><HardnessSlate k={Math.min(1, (t - WEARS_SPLIT) / 0.5)} /></Lit></g> : null}
            {id === 'S13' ? (
              <>
                <Char who="nik" x={NIK_X} pose={nikPose(id, t)} holdR={<g transform="translate(0 -4)"><FlatbreadPiece /></g>} />
                <g transform={`translate(${-60} ${TUBE_BASE + 4})`}><Lit rimPx={2} core={6}><EmptyCloth /></Lit></g>
              </>
            ) : null}
            {id === 'S5' ? (
              <g transform={`translate(${VIK_X + 40} ${headCenter('vik')[1] - 175})`}><DiamondThought t={t} popK={Math.max(0, (t - (LINE(7) - 0.35)) / 0.3)} /></g>
            ) : null}
            {(id === 'S1' || id === 'S14') ? (
              <g transform={`translate(${TUBE_X + 64} ${TUBE_TOP + 20}) rotate(-102)`}>
                <path d={`M 0 -10 L 0 160`} stroke={PAL.nik.kurta} strokeWidth={28} strokeLinecap="round" />
                <HandShape h="point" r={15} c={mix(PAL.nik.skin, '#24205A', 0.1)} mirror />
              </g>
            ) : null}
          </Plane>
          <Dust n={50} dMin={60} dMax={900} />
          {['S2a', 'S6', 'S10', 'S13'].includes(id) ? <FgGrass dist={240} side="L" frac={0.16} /> : null}
        </Stage>
      </ShapeRimCtx.Provider>
    </svg>
  );
};

// ---------- macro cutaway (side section through the stone, glass-sided, lit from behind) ----------
const MacroScene: React.FC<{t: number; top?: boolean}> = ({t, top}) => {
  const grains = Array.from({length: 22});
  if (top) {
    const rot = t * 40;
    return (
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <defs>
          <radialGradient id="mTop" cx="0.5" cy="0.45" r="0.7"><stop offset="0" stopColor="#E9AFAF" /><stop offset="1" stopColor="#A86A72" /></radialGradient>
        </defs>
        <rect width={W} height={H} fill="#2A2050" />
        <circle cx={540} cy={900} r={600} fill="url(#mTop)" />
        {Array.from({length: 260}).map((_, i) => <circle key={i} cx={540 + Math.cos(i * 2.39) * (40 + (i * 37) % 560)} cy={900 + Math.sin(i * 2.39) * (40 + (i * 37) % 560)} r={3 + (i % 3) * 2} fill={['#3A2A30', '#F4E6E2', '#B45A5E'][i % 3]} opacity={0.7} />)}
        {/* the groove ring cut by the tube */}
        <circle cx={540} cy={900} r={300} fill="none" stroke="#4A2A32" strokeWidth={70} />
        <circle cx={540} cy={900} r={300} fill="none" stroke="#2E1A22" strokeWidth={40} />
        {/* copper ring (tube seen from above) riding in the groove */}
        <g transform={`rotate(${rot} 540 900)`}>
          <circle cx={540} cy={900} r={300} fill="none" stroke="#D98A52" strokeWidth={26} />
          {[0, 90, 180, 270].map((a) => <rect key={a} x={540 + 290} y={896} width={20} height={8} fill="#FFE2C0" opacity={0.6} transform={`rotate(${a} 540 900)`} />)}
        </g>
        {/* grains dragged round the groove, with trails */}
        {grains.map((_, i) => {
          const a = (i / grains.length) * Math.PI * 2 + (t * 0.7);
          const r = 300 + ((i * 13) % 30) - 15;
          return (
            <g key={i}>
              <path d={`M ${540 + Math.cos(a - 0.12) * r} ${900 + Math.sin(a - 0.12) * r} A ${r} ${r} 0 0 1 ${540 + Math.cos(a) * r} ${900 + Math.sin(a) * r}`} stroke="#FFF4D8" strokeWidth={3} opacity={0.35} fill="none" />
              <path d="M -8 0 L 0 -7 L 8 -2 L 4 7 Z" fill={['#F3E1B6', '#FFF4D8', '#E2C48C'][i % 3]} transform={`translate(${540 + Math.cos(a) * r} ${900 + Math.sin(a) * r}) rotate(${i * 50 + t * 200})`} />
            </g>
          );
        })}
        {/* powder: copper (green-brown) + stone (pink) building up */}
        {Array.from({length: 40}).map((_, i) => <circle key={`p${i}`} cx={540 + Math.cos(i * 0.9) * (348 + (i % 5) * 6)} cy={900 + Math.sin(i * 0.9) * (348 + (i % 5) * 6)} r={6 + (i % 4) * 2} fill={i % 2 ? '#8AA07A' : '#F4D6D2'} opacity={0.75} />)}
      </svg>
    );
  }
  // side section: stone slab with a groove; the copper wall presses down, grains under the rim, some embedded
  const rimY = 980;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs>
        <radialGradient id="backlight" cx="0.5" cy="0.55" r="0.65"><stop offset="0" stopColor="#FFE6B0" /><stop offset="1" stopColor="#2A2050" /></radialGradient>
        <linearGradient id="copperW" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8A4426" /><stop offset="0.5" stopColor="#F2B27A" /><stop offset="1" stopColor="#8A4426" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#backlight)" />
      {/* granite section */}
      <path d={`M 0 ${rimY - 80} L 330 ${rimY - 80} L 330 ${rimY + 60} Q 540 ${rimY + 92} 750 ${rimY + 60} L 750 ${rimY - 80} L ${W} ${rimY - 80} L ${W} ${H} L 0 ${H} Z`} fill="#C98282" opacity={0.95} />
      {Array.from({length: 220}).map((_, i) => <circle key={i} cx={(i * 97) % W} cy={rimY - 70 + ((i * 53) % 900)} r={3 + (i % 3) * 2} fill={['#3A2A30', '#F4E6E2', '#B45A5E'][i % 3]} opacity={0.7} />)}
      {/* glass sides */}
      <rect x={30} y={rimY - 90} width={W - 60} height={H - rimY + 40} fill="#BFE8FF" opacity={0.08} />
      <path d={`M 30 ${rimY - 90} L 30 ${H} M ${W - 30} ${rimY - 90} L ${W - 30} ${H}`} stroke="#E8F8FF" strokeWidth={6} opacity={0.5} />
      {/* copper tube wall coming down into the groove */}
      <g transform={`translate(0 ${Math.sin(t * 6) * 3})`}>
        <path d={rrectD(380, 120, 90, rimY - 120 + 8, 10)} fill="url(#copperW)" />
        <path d={rrectD(610, 120, 90, rimY - 120 + 8, 10)} fill="url(#copperW)" />
      </g>
      {/* sand grains under the rim; some pressed INTO the copper like teeth */}
      {grains.map((_, i) => {
        const left = i % 2 === 0;
        const x = (left ? 385 : 615) + ((i * 37) % 80) + Math.sin(t * 5 + i) * (i % 3 === 0 ? 0 : 6);
        const embedded = i % 3 === 0;
        const y = embedded ? rimY + 2 : rimY + 16 + ((i * 11) % 18);
        return <path key={i} d="M -11 0 L -2 -10 L 10 -4 L 7 8 L -6 9 Z" fill={['#F3E1B6', '#FFF4D8', '#E2C48C'][i % 3]} transform={`translate(${x} ${y}) rotate(${i * 40 + (embedded ? 0 : t * 120)}) scale(${embedded ? 1.25 : 1})`} />;
      })}
      {/* motion arrows (the grains are dragged sideways by the turning tube) */}
      {[[420, rimY + 50], [650, rimY + 50]].map(([x, y], i) => (
        <path key={i} d={`M ${x} ${y} l 46 0 m -14 -10 l 14 10 l -14 10`} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.8} />
      ))}
      <text x={540} y={rimY - 120} textAnchor="middle" fontSize={44} fontWeight={800} fill="#FFFFFF" stroke="#1C1838" strokeWidth={8} paintOrder="stroke" style={{fontFamily: FONT}}>COPPER</text>
      <text x={540} y={rimY + 300} textAnchor="middle" fontSize={44} fontWeight={800} fill="#FFFFFF" stroke="#1C1838" strokeWidth={8} paintOrder="stroke" style={{fontFamily: FONT}}>GRANITE</text>
    </svg>
  );
};

// ---------- museum shelf (match cut on the core) ----------
const MuseumScene: React.FC<{t: number}> = ({t}) => (
  <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
    <defs>
      <radialGradient id="spot" cx="0.5" cy="0.35" r="0.6"><stop offset="0" stopColor="#F6E2B8" stopOpacity={0.9} /><stop offset="1" stopColor="#2A2050" stopOpacity={0} /></radialGradient>
      <linearGradient id="mwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1E1A44" /><stop offset="0.6" stopColor="#3A3170" /><stop offset="1" stopColor="#2A2456" /></linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#mwall)" />
    {/* wall panelling and a display case edge */}
    {Array.from({length: 7}).map((_, i) => <rect key={i} x={-40 + i * 180} y={0} width={150} height={1300} rx={10} fill="#FFFFFF" opacity={0.035} />)}
    <rect x={0} y={1300} width={W} height={620} fill="#4A3A2E" />
    {Array.from({length: 12}).map((_, i) => <rect key={`f${i}`} x={0} y={1300 + i * 52} width={W} height={4} fill="#2A2040" opacity={0.25} />)}
    <rect x={60} y={300} width={960} height={1000} rx={14} fill="none" stroke="#BFE8FF" strokeWidth={6} opacity={0.18} />
    <path d="M 120 340 L 420 340 L 160 900 Z" fill="#BFE8FF" opacity={0.05} />
    <path d="M 340 0 L 740 0 L 1000 1400 L 80 1400 Z" fill="url(#spot)" opacity={0.75} />
    <g transform={`translate(540 1180) scale(${2.6 + t * 0.01})`}>
      <MuseumShelf />
      <g transform="translate(-150 0)"><GraniteCore h={80} r={16} /></g>
      <text x={-150} y={20} textAnchor="middle" fontSize={11} fontWeight={800} fill="#F3EEE4" style={{fontFamily: FONT}}>GUS'S CORE</text>
    </g>
  </svg>
);

// ---------- cards (Flow-version style) ----------
const Card: React.FC<{t: number; at: number; until: number; label?: string; word: string; y: number; big?: boolean}> = ({t, at, until, label, word, y, big}) => {
  if (t < at || t >= until) return null;
  const k = Math.min(1, (t - at) / 0.3);
  const p = 1 - Math.pow(1 - k, 3) + Math.sin(k * Math.PI) * 0.12;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: `${y * 100}%`, display: 'flex', justifyContent: 'center', fontFamily: FONT}}>
      <div style={{
        transform: `translateY(-50%) scale(${(at <= 0 ? 1 : 0.4 + 0.6 * p)})`, opacity: at <= 0 ? 1 : Math.min(1, k * 2.5),
        background: `linear-gradient(170deg, ${C.indigo} 0%, ${C.indigoDeep} 100%)`, border: `${big ? 10 : 7}px solid ${C.accent}`, borderRadius: big ? 34 : 24,
        padding: big ? '20px 40px 12px' : '10px 30px 4px', textAlign: 'center', boxShadow: `0 ${big ? 12 : 8}px 0 ${C.ink}, 0 18px 40px rgba(20,16,60,0.45)`, maxWidth: 980,
      }}>
        {label ? <div style={{color: C.accent, fontWeight: 800, fontSize: big ? 44 : 36, letterSpacing: 5, textTransform: 'uppercase', lineHeight: 1}}>{label}</div> : null}
        <div style={{color: C.white, fontWeight: 800, fontSize: big ? 92 : 60, lineHeight: 1.05, textShadow: big ? `0 6px 0 ${C.ink}` : undefined, whiteSpace: 'pre'}}>{word}</div>
      </div>
    </div>
  );
};

export const Drill10: React.FC = () => {
  useFontsReady();
  const f = useCurrentFrame();
  const t = f / FPS;
  const shot = shotAt(t);
  const silent = Boolean((getInputProps() as {silent?: boolean}).silent);
  return (
    <AbsoluteFill style={{background: '#2A2060'}}>
      {shot.set === 'work' ? <WorkScene t={t} shot={shot} /> : shot.set === 'museum' ? <MuseumScene t={t - shot.from} /> : <MacroScene t={t} top={shot.set === 'top'} />}
      <Grade script={{...SCRIPT_GOLDEN, warm: 'rgba(255,186,98,0.06)'}} frame={f} grain={0.02} edge={0.8} />
      {/* hook from 0 s: same words as the VO, ≤ 6 words, large and centred */}
      <Card t={t} at={0} until={LINE(2)} word={'SOFT COPPER\nDRILLED THROUGH\nGRANITE?'} y={0.2} big />
      <Card t={t} at={LUNCH_T + 0.25} until={LINE(4)} label="The bet" word="VIK'S LUNCH" y={0.17} />
      <Card t={t} at={WEARS_SPLIT + 0.1} until={LINE(6)} label="Hardness (Mohs)" word="COPPER ≈ 3 · GRANITE ≈ 6–7" y={0.12} />
      <Card t={t} at={D10.each} until={D10.drags - 0.05} label="Quartz sand" word="≈ 7  (as hard as granite)" y={0.13} />
      <Card t={t} at={LINE(13) + 0.05} until={LINE(14)} label="Giza · 4th Dynasty" word="~4,500 YEARS AGO" y={0.14} />
      {shot.id === 'S12' ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: '12%', display: 'flex', justifyContent: 'center', gap: 40, fontFamily: FONT, fontSize: 72, fontWeight: 800}}>
          {([['diamond', 'NO', D10.no2], ['sparkle', 'NO', D10.no2 + 1.0], ['', 'SAND', D10.just]] as const).map(([ic, w, a], i) => (t >= a ? (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 12, background: C.indigoDeep, border: `7px solid ${i === 2 ? '#5FD068' : '#E5533D'}`, borderRadius: 24, padding: '8px 22px 2px', color: C.white}}>
              {ic === 'diamond' ? (
                <svg width={46} height={46} viewBox="-12 -12 24 24" style={{marginTop: -6}}>
                  <path d="M -9 -3 L -5 -8 L 5 -8 L 9 -3 L 0 9 Z" fill="#BFE8FF" />
                  <path d="M -9 -3 L 9 -3 L 0 9 Z" fill="#8FD0F2" />
                  <path d="M -5 -8 L -2 -3 L 2 -3 L 5 -8 Z" fill="#E8F8FF" />
                </svg>
              ) : ic === 'sparkle' ? (
                <svg width={46} height={46} viewBox="-12 -12 24 24" style={{marginTop: -6}}>
                  <path d="M 0 -10 L 2.4 -2.4 L 10 0 L 2.4 2.4 L 0 10 L -2.4 2.4 L -10 0 L -2.4 -2.4 Z" fill="#FFE07A" />
                  <circle cx={7} cy={-7} r={1.8} fill="#FFF3C4" />
                </svg>
              ) : null}
              {w}
            </div>
          ) : null))}
        </div>
      ) : null}
      <Captions words={WORDS} />
      {silent ? null : <Audio src={staticFile('vo/10-copper-drill.mp3')} />}
    </AbsoluteFill>
  );
};

export {ellipseD, circleD, rrectD, SPEC};
