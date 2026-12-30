// Short #16 scene kit: cast + prop wrappers (with the QA recorder), acting helpers, the worlds and their light.
// Light per scene (brief): 1/7 bright office, sun through a dusty window · 2 golden harbour → cold grey rain · 3 foggy
// morning, sun breaking through · 4 blue evening, warm café windows · 5 grey cell + one beam → a bright square ·
// 6 soft pearl dawn. Never a sunset, never a dark room.
import React from 'react';
import {Mouth, Pose} from '../../flatgeo/Rig';
import {FlatDefs, ShapeRimCtx, rrectD, ellipseD} from '../../flatgeo/style';
import {Cam3, H, W, project} from '../camera';
import {Ground, GroundLook, GroundLookCtx} from '../ground';
import {CastShadow, Dust, GodRays, LightDefs, Lit, SunDisk} from '../light';
import {EASE, blinkLid} from '../motion';
import {Plane, Stage, Sun, useStage} from '../Stage';
import {hash} from '../physics';
import {Dressed16, EXTRA16, Extra16, Look16, whoOf16} from './costume16';
import {plant, reachFeet} from './Story14';
import {BayHouse, C16, SailShip} from '../props16';
import {clamp01, fr} from './plan16';

export const ramp = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const sm = (t: number, a: number, b: number) => EASE.inOut(ramp(t, a, b));
export const breath = (t: number, seed = 0) => 0.5 + 0.5 * Math.sin(t * 2.4 + seed);

// ---------- QA recorder (scripts/qa/framing16.tsx, rig16.tsx) ----------
export const REC16: {props?: {name: string; x: number; y: number; d: number}[]; on: boolean; cast: {name: string; look: Look16; x: number; d: number; y: number; pose: Pose}[]; cam: Cam3 | null; close: boolean; scene: string; card: boolean} = {on: false, cast: [], cam: null, close: false, scene: '', card: false};

export const body16 = (look: Look16, pose: Pose): Pose => reachFeet(whoOf16(look), plant(pose));
export const Cast16: React.FC<{look: Look16; x: number; d: number; pose: Pose; name: string; y?: number; mid?: React.ReactNode; holdR?: React.ReactNode; holdL?: React.ReactNode; shadow?: boolean; haze?: number; ready?: boolean; xtra?: Extra16; s?: number}> = ({look, x, d, pose, name, y = 0, mid, holdR, holdL, shadow = true, haze = 0, ready = false, xtra, s = 1}) => {
  const pz = ready ? pose : body16(look, pose);
  if (REC16.on) REC16.cast.push({name, look, x, d, y, pose: pz});
  const body = <Dressed16 look={look} pose={pz} mid={mid} holdR={holdR} holdL={holdL} x={xtra} />;
  return (
    <Plane d={d} name={name} haze={haze}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        {shadow ? <CastShadow>{body}</CastShadow> : null}
        <Lit rimPx={2.5} core={14}>{body}</Lit>
      </g>
    </Plane>
  );
};
export const Prop16: React.FC<{x: number; d: number; name: string; y?: number; children: React.ReactNode; lit?: boolean; haze?: number}> = ({x, d, name, y = 0, children, lit = true, haze}) => {
  if (REC16.on) (REC16.props ??= []).push({name, x, y, d}); // QA only (motion.tsx): which props are drawn where
  return <Prop16In x={x} d={d} name={name} y={y} lit={lit} haze={haze}>{children}</Prop16In>;
};
const Prop16In: React.FC<{x: number; d: number; name: string; y: number; children: React.ReactNode; lit: boolean; haze?: number}> = ({x, d, name, y, children, lit, haze}) => (
  <Plane d={d} name={name} haze={haze}><g transform={`translate(${x} ${y})`}>{lit ? <Lit rimPx={2} core={10}>{children}</Lit> : children}</g></Plane>
);

// ---------- acting ----------
export const SEED16: Record<string, number> = {lady: 0, dock: 3, chin: 5, baker: 2, banker: 4, gran: 6, nik: 1, emp: 6, rich: 6, shirt: 6, gus: 7, cop: 8, ed: 9, pr1: 10, pr2: 11, own1: 12, own2: 13, road: 14, cop2: 15, cop3: 16, cop4: 17};
export type Mood = 'idle' | 'laugh' | 'gasp' | 'smile' | 'stare' | 'sad' | 'cheer' | 'shout' | 'proud';
// each of the six laughs in its own way (brief): a different beat, mouth and body for each
const LAUGH: Record<string, {beat: number; m: [Mouth, Mouth]; nod: number; lean: number; arm: 'belly' | 'mouth' | 'knee' | 'clap' | 'point' | 'wipe'}> = {
  lady: {beat: 5, m: ['O', 'E'], nod: 2, lean: -2, arm: 'mouth'}, dock: {beat: 3, m: ['AI', 'E'], nod: 6, lean: 9, arm: 'knee'},
  chin: {beat: 4, m: ['E', 'smirk'], nod: 3, lean: -5, arm: 'clap'}, baker: {beat: 4, m: ['AI', 'O'], nod: 5, lean: -7, arm: 'belly'},
  banker: {beat: 6, m: ['smirk', 'E'], nod: -2, lean: -3, arm: 'point'}, gran: {beat: 5, m: ['E', 'smirk'], nod: 4, lean: 6, arm: 'wipe'},
};
export const person16 = (look: string, t: number, frame: number, mood: Mood, turn: number, extra: Pose = {}): Pose => {
  const s = SEED16[look] ?? 0;
  const laughing = mood === 'laugh' || mood === 'cheer';
  const L = LAUGH[look] ?? {beat: 4, m: ['AI', 'E'] as [Mouth, Mouth], nod: 4, lean: -3, arm: 'belly' as const};
  const beat = Math.floor((frame + s * 2) / L.beat) % 2;
  const m: Mouth = laughing ? L.m[beat] : mood === 'shout' ? (beat ? 'O' : 'AI') : mood === 'gasp' || mood === 'stare' ? 'O' : mood === 'smile' || mood === 'proud' ? 'smirk' : mood === 'sad' ? 'frown' : 'rest';
  const arms: Pose = !laughing ? (mood === 'shout' ? {armL: {sh: 150, el: 20, hand: 'fist'}, armR: {sh: 30, el: 60, hand: 'open'}} : {armL: {sh: 8, el: 10}, armR: {sh: 8, el: 12}})
    : L.arm === 'belly' ? {armL: {sh: 22, el: 96, hand: 'open'}, armR: {sh: 24, el: 100, hand: 'open'}}
    : L.arm === 'mouth' ? {armL: {sh: 30, el: 140, hand: 'open'}, armR: {sh: 8, el: 14}}
    : L.arm === 'knee' ? {armL: {sh: 40, el: 20, hand: 'open'}, armR: {sh: 36 + (beat ? 6 : 0), el: 18, hand: 'open'}}
    : L.arm === 'clap' ? {armL: {sh: 40, el: 90 + (beat ? 14 : 0), hand: 'open'}, armR: {sh: 40, el: 90 + (beat ? 14 : 0), hand: 'open'}}
    : L.arm === 'point' ? {armL: {sh: 8, el: 10}, armR: {sh: 80, el: 10, hand: 'point'}}
    : {armL: {sh: 30, el: 150, hand: 'open'}, armR: {sh: 22, el: 96, hand: 'open'}};
  return {
    turn, eyes: laughing ? 'squeeze' : mood === 'gasp' || mood === 'stare' ? 'wide' : mood === 'sad' ? 'half' : mood === 'proud' ? 'half' : 'open', mouth: m, breathe: breath(t, s),
    lid: blinkLid(frame, [1.3 + s * 0.7, 4.1 + s * 0.5, 7.7 + s * 0.3].map((x) => fr(x + Math.floor(t / 9) * 9))),
    headNod: laughing ? (beat ? L.nod : -2) : mood === 'sad' ? 6 : mood === 'proud' ? -5 : mood === 'shout' ? (beat ? -4 : 0) : 0,
    headTilt: laughing ? (beat ? 5 : 2) * (s % 2 ? 1 : -1) : mood === 'stare' ? -3 * (s % 2 ? 1 : -1) : 0,
    lean: laughing ? L.lean + (beat ? -2 : 0) : mood === 'gasp' ? -4 : mood === 'shout' ? 3 : 0, shrug: laughing ? (beat ? 8 : 3) : mood === 'gasp' ? 6 : 0,
    browL: mood === 'gasp' || mood === 'stare' ? {lift: 0.3, tilt: 8} : mood === 'sad' ? {tilt: 14} : mood === 'shout' ? {tilt: -10} : undefined,
    browR: mood === 'gasp' || mood === 'stare' ? {lift: 0.3, tilt: 8} : mood === 'sad' ? {tilt: 14} : mood === 'shout' ? {tilt: -10} : undefined,
    ...arms,
    ...extra,
  };
};

// ---------- light ----------
export type Light16 = 'office' | 'harbour' | 'rain' | 'fog' | 'clear' | 'evening' | 'cell' | 'square' | 'pearl' | 'attic' | 'pawn' | 'dusk';
const SUNS: Record<Light16, Sun> = {
  office: {sx: 0.78 * W, sy: 0.12 * H, dir: [-0.55, 0.83], color: '#FFE2A0', intensity: 1.05, fill: '#5A5A7A', sky: '#E8D8B8', shadow: {kx: -0.5, ky: 0.22, o: 0.34}},
  harbour: {sx: 0.86 * W, sy: 0.26 * H, dir: [-0.75, 0.66], color: '#FFC46A', intensity: 1.05, fill: '#3E5A86', sky: '#F4D8A8', shadow: {kx: -0.8, ky: 0.24, o: 0.36}},
  rain: {sx: 0.6 * W, sy: 0.08 * H, dir: [-0.2, 1], color: '#DDE2E8', intensity: 0.45, fill: '#4A5668', sky: '#9AA4B0', shadow: {kx: -0.1, ky: 0.14, o: 0.16}},
  fog: {sx: 0.8 * W, sy: 0.16 * H, dir: [-0.5, 0.86], color: '#FFF0D0', intensity: 0.8, fill: '#6E7E96', sky: '#E2E6EA', shadow: {kx: -0.4, ky: 0.18, o: 0.22}},
  clear: {sx: 0.82 * W, sy: 0.14 * H, dir: [-0.55, 0.83], color: '#FFE2A8', intensity: 1, fill: '#4A6A8E', sky: '#DCE8F0', shadow: {kx: -0.5, ky: 0.22, o: 0.34}},
  evening: {sx: 0.3 * W, sy: 0.4 * H, dir: [0.6, 0.8], color: '#FFC27A', intensity: 0.85, fill: '#2E3E74', sky: '#3E5A92', shadow: {kx: 0.5, ky: 0.2, o: 0.3}},
  cell: {sx: 0.72 * W, sy: 0.1 * H, dir: [-0.45, 0.9], color: '#FFF0D8', intensity: 0.8, fill: '#4A4E62', sky: '#8A8C94', shadow: {kx: -0.4, ky: 0.2, o: 0.32}},
  square: {sx: 0.5 * W, sy: 0.08 * H, dir: [-0.2, 1], color: '#FFF2D0', intensity: 1.1, fill: '#5A7A9E', sky: '#E6F0F6', shadow: {kx: -0.2, ky: 0.2, o: 0.3}},
  pearl: {sx: 0.72 * W, sy: 0.3 * H, dir: [-0.7, 0.7], color: '#FFE6D6', intensity: 0.85, fill: '#7E86A8', sky: '#EEE4EC', shadow: {kx: -0.7, ky: 0.22, o: 0.24}},
  attic: {sx: 0.62 * W, sy: 0.2 * H, dir: [-0.4, 0.9], color: '#FFE6B0', intensity: 0.95, fill: '#6A5A6A', sky: '#C9A87E', shadow: {kx: -0.4, ky: 0.2, o: 0.3}},
  dusk: {sx: 0.2 * W, sy: 0.46 * H, dir: [0.8, 0.6], color: '#FF9E5E', intensity: 0.9, fill: '#4A3A6E', sky: '#E88A6A', shadow: {kx: 0.7, ky: 0.2, o: 0.3}},
  pawn: {sx: 0.7 * W, sy: 0.12 * H, dir: [-0.3, 0.95], color: '#E6E8EC', intensity: 0.55, fill: '#4A5668', sky: '#9AA4B0', shadow: {kx: -0.2, ky: 0.16, o: 0.18}},
};
const FLOORS: Record<Light16, GroundLook> = {
  office: {near: '#9A7650', far: '#A88458', band: '#FFF0C8', bandO: 0.05, tuft: [], flowers: []},
  attic: {near: '#8E6E4E', far: '#9A7A58', band: '#FFF0C8', bandO: 0.05, tuft: [], flowers: []},
  harbour: {near: '#9A8466', far: '#B09A78', band: '#FFE6B8', bandO: 0.05, tuft: [], flowers: [], patch: ['#8E7A5E', '#BCA888']},
  rain: {near: '#5E626A', far: '#787C84', band: '#C9D0D6', bandO: 0.06, tuft: [], flowers: [], patch: ['#54585E', '#6E7278']},
  pawn: {near: '#5E626A', far: '#787C84', band: '#C9D0D6', bandO: 0.06, tuft: [], flowers: []},
  dusk: {near: '#5A4A62', far: '#6E5A72', band: '#FFC08A', bandO: 0.06, tuft: [], flowers: [], patch: ['#52445A', '#74627A']},
  fog: {near: '#A8906E', far: '#BCA88A', band: '#FFFFFF', bandO: 0.05, tuft: [], flowers: [], patch: ['#9A845E', '#C8B494']},
  clear: {near: '#A8906E', far: '#BCA88A', band: '#FFF6E0', bandO: 0.05, tuft: [], flowers: [], patch: ['#9A845E', '#C8B494']},
  evening: {near: '#4A4E6A', far: '#5A5E7E', band: '#FFD9A0', bandO: 0.05, tuft: [], flowers: [], patch: ['#424660', '#5E6280']},
  cell: {near: '#6E7078', far: '#7E8088', band: '#FFF4D8', bandO: 0.04, tuft: [], flowers: []},
  square: {near: '#C8C0B2', far: '#D8D2C6', band: '#FFFFFF', bandO: 0.05, tuft: [], flowers: [], patch: ['#B8B0A2', '#E2DCD2']},
  pearl: {near: '#B8A898', far: '#CCC0B4', band: '#FFF4F0', bandO: 0.05, tuft: [], flowers: [], patch: ['#A89888', '#D8CCC2']},
};
export const SKY: Record<Light16, string[]> = {
  office: ['#E8D8B8', '#E8D8B8', '#E8D8B8', '#E8D8B8'],
  attic: ['#C9A87E', '#C9A87E', '#C9A87E', '#C9A87E'],
  harbour: ['#5E9EC0', '#9CC4D0', '#F2D8A8', '#FFE2AE'],
  rain: ['#6E7884', '#86909A', '#A0A8B0', '#B6BCC2'],
  pawn: ['#6E7884', '#86909A', '#A0A8B0', '#B6BCC2'],
  dusk: ['#3A3670', '#7A4E86', '#D27A72', '#F6B27A'],
  fog: ['#B8C8D4', '#D2DCE2', '#E8ECEE', '#F4F2EE'],
  clear: ['#6EA8CC', '#9EC6DC', '#D2E4EC', '#F4EEE2'],
  evening: ['#1E2E66', '#2E4682', '#4E6AA2', '#8E9EC6'],
  cell: ['#8A8C94', '#8A8C94', '#8A8C94', '#8A8C94'],
  square: ['#8EC0DE', '#B8D8EA', '#DCECF2', '#F4F6F2'],
  pearl: ['#B8B8D4', '#D8D0E2', '#F0E2E6', '#FBEFE6'],
};
const INDOOR: Light16[] = ['office', 'attic', 'cell'];
const Sky: React.FC<{light: Light16; t: number}> = ({light, t}) => {
  const {cam, id} = useStage();
  const hy = project(cam, 0, 0, 1e6).y, c = SKY[light];
  const clouds = light === 'harbour' || light === 'clear' || light === 'square' || light === 'pearl' || light === 'fog';
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sky`} gradientUnits="userSpaceOnUse" x1="0" y1={hy - 2400} x2="0" y2={hy + 30}>
          <stop offset="0" stopColor={c[0]} /><stop offset="0.45" stopColor={c[1]} /><stop offset="0.8" stopColor={c[2]} /><stop offset="1" stopColor={c[3]} />
        </linearGradient>
      </defs>
      <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={`url(#${id}-sky)`} />
      {clouds ? [[0.12, 0.5, 420], [0.62, 0.62, 340], [0.34, 0.76, 280], [0.84, 0.82, 220]].map(([x, k, w], i) => (
        <g key={i} transform={`translate(${((x * W + t * 8 * (i + 1)) % (W + 600)) - 300} ${hy - 2400 * (1 - k)})`}>
          <path d={`M 0 0 q ${w * 0.25} -60 ${w * 0.5} -20 q ${w * 0.2} -50 ${w * 0.45} 0 q ${w * 0.1} 30 -${w * 0.05} 30 L 0 30 q -40 -10 0 -30 Z`} fill="#FFFFFF" opacity={light === 'pearl' ? 0.5 : 0.7} />
        </g>
      )) : null}
      {light === 'evening' ? Array.from({length: 30}).map((_, i) => <circle key={i} cx={hash(i, 1) * W} cy={hy - 900 - hash(i, 2) * 1600} r={1.5 + 2 * hash(i, 3)} fill="#FFF6E0" opacity={0.3 + 0.4 * hash(i, 4)} />) : null}
      {light === 'rain' || light === 'pawn' ? [[0.0, 0.5, 900], [0.5, 0.58, 800], [0.2, 0.7, 1000]].map(([x, k, w], i) => <path key={i} d={rrectD(x * W - 200, hy - 2400 * (1 - k), w, 120, 60)} fill="#7E8894" opacity={0.5} />) : null}
    </g>
  );
};
// the far city: hills of the bay with rows of little pastel houses climbing them, the water, masts at the street ends
const HILLC: Partial<Record<Light16, [string, string]>> = {
  harbour: ['#9AB0B4', '#7E9A92'], rain: ['#8E969C', '#7A848A'], pawn: ['#8E969C', '#7A848A'], fog: ['#D2D8DC', '#C2CAD0'], clear: ['#A6BCC8', '#8EA8A6'],
  evening: ['#2E3E70', '#24325E'], dusk: ['#7A5A7E', '#5E4A6E'], square: ['#B4C8D4', '#98B2B6'], pearl: ['#C8C0D2', '#B4AEC4'],
};
const CityFar: React.FC<{light: Light16; t: number}> = ({light, t}) => {
  const c = HILLC[light];
  if (!c) return null;
  const lit = light === 'evening' || light === 'dusk';
  return (
    <>
      <Plane d={14000} name="bay-hills" haze={0.5}>
        <rect x={-120000} y={-4} width={240000} height={12000} fill={c[0]} />
        {[-11000, -2500, 6500].map((x, i) => <path key={i} d={`M ${x - 7000} 0 Q ${x - 2000} ${-1700 - i * 300} ${x} ${-2000 - i * 250} Q ${x + 2500} ${-1600} ${x + 7500} 0 Z`} fill={c[0]} />)}
      </Plane>
      <Plane d={6400} name="bay-water" haze={0.3}>
        <path d={rrectD(-60000, -60, 120000, 3000, 0)} fill={light === 'evening' ? '#24366A' : light === 'dusk' ? '#6A4E7A' : light === 'rain' || light === 'pawn' ? '#6E808E' : light === 'fog' ? '#C6D2DA' : '#5E9AB8'} />
        {Array.from({length: 30}).map((_, i) => <path key={i} d={`M ${-6000 + i * 420 + 60 * Math.sin(t * 0.5 + i)} ${-40 + (i % 3) * 14} l 160 0`} stroke="#E8F0F4" strokeWidth={8} opacity={0.35} strokeLinecap="round" />)}
        {[-2600, 900, 3200].map((x, i) => <g key={x} transform={`translate(${x} -40)`}><SailShip masts={2 + (i % 2)} s={0.7} /></g>)}
      </Plane>
      <Plane d={4200} name="city-far" haze={0.26}>
        {Array.from({length: 22}).map((_, i) => {
          const x = -3600 + i * 340, y = -120 * Math.floor(i / 3) % 360;
          return <g key={i} transform={`translate(${x} ${-40 - (i % 4) * 90 - y * 0})`}><path d={rrectD(-150, -300 - (i % 3) * 60, 300, 300 + (i % 3) * 60, 4)} fill={[C16.pink, C16.mint, C16.butter, C16.white][i % 4]} opacity={0.9} />
            {[0, 1].map((r) => <path key={r} d={rrectD(-90, -250 - r * 110 - (i % 3) * 30, 60, 70, 3)} fill={lit && (i + r) % 2 ? C16.glassWarm : '#7E8EA0'} />)}</g>;
        })}
      </Plane>
    </>
  );
};

// a row of painted wooden houses with bay windows, stepping up (slope = rise per px) — mid layers of the hill streets
export const HouseRow: React.FC<{x0: number; n: number; slope?: number; w?: number; lit?: number; seed?: number; y0?: number}> = ({x0, n, slope = 0, w = 380, lit = 0, seed = 0, y0 = 0}) => (
  <>{Array.from({length: n}).map((_, i) => {
    const x = x0 + i * (w + 10);
    return <g key={i} transform={`translate(${x} ${y0 - slope * x})`}><Lit rimPx={2} core={10}><BayHouse w={w} h={700 + ((i + seed) % 3) * 80} c={(i + seed) % 4} slope={slope} lit={lit} seed={i + seed} /></Lit></g>;
  })}</>
);
// rain streaks (screen-space), k = 0..1 how hard
export const Rain: React.FC<{t: number; k: number}> = ({t, k}) => (k <= 0 ? null : (
  <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
    {Array.from({length: Math.round(140 * k)}).map((_, i) => {
      const x = (hash(i, 1) * (W + 200) + t * 120) % (W + 200) - 100, y = (hash(i, 2) * H + t * 2200 * (0.8 + 0.4 * hash(i, 3))) % (H + 100) - 50;
      return <path key={i} d={`M ${x} ${y} l -10 46`} stroke="#E4ECF4" strokeWidth={3} opacity={0.35 * k} strokeLinecap="round" />;
    })}
  </svg>
));
// fog in screen space (big soft bands that thin out as the sun breaks through, k = density)
export const FogFg: React.FC<{t: number; k: number}> = ({t, k}) => (k <= 0 ? null : (
  <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
    <defs><filter id="fog16"><feGaussianBlur stdDeviation="40" /></filter></defs>
    <g filter="url(#fog16)" opacity={k}>
      {Array.from({length: 9}).map((_, i) => <path key={i} d={ellipseD(((hash(i, 1) * W * 1.6 + t * (16 + 10 * hash(i, 2))) % (W * 1.6)) - W * 0.3, H * (0.18 + 0.1 * i), 420 + 160 * hash(i, 3), 90)} fill="#F6F7F8" opacity={0.5} />)}
    </g>
  </svg>
));

export type World16 = 'office' | 'harbour' | 'hill' | 'cafe' | 'cell' | 'square' | 'dawn' | 'attic' | 'room';
// ---------- the frame: sky, the far city, ground and a world's set; children are the scene's planes ----------
export const Layers16: React.FC<{world: World16; light: Light16; t: number; cam: Cam3; id: string; kick?: string; children: React.ReactNode; set?: React.ReactNode; fg?: React.ReactNode; city?: boolean}> = ({world, light, t, cam, id, kick, children, set, fg, city = true}) => {
  if (REC16.on) REC16.cam = cam;
  const indoor = INDOOR.includes(light) || world === 'room' || world === 'attic' || world === 'office' || world === 'cell';
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <FlatDefs extra={EXTRA16} />
      <g transform={kick}>
        <ShapeRimCtx.Provider value={false}>
          <GroundLookCtx.Provider value={FLOORS[light]}>
            <Stage cam={cam} sun={SUNS[light]} t={t} id={id}>
              <LightDefs />
              <Sky light={light} t={t} />
              {!indoor && city ? <CityFar light={light} t={t} /> : null}
              {!indoor && (light === 'harbour' || light === 'clear' || light === 'square') ? <SunDisk r={70} /> : null}
              <Ground dFar={indoor ? 700 : 9000} />
              {set}
              {children}
              {light === 'office' || light === 'harbour' || light === 'clear' || light === 'square' || light === 'attic' ? <GodRays n={6} o={light === 'office' ? 0.11 : 0.08} len={2600} /> : null}
              <Dust n={indoor ? 30 : 24} dMin={-200} dMax={indoor ? 500 : 1500} />
            </Stage>
          </GroundLookCtx.Provider>
        </ShapeRimCtx.Provider>
        {fg}
      </g>
    </svg>
  );
};
export const _kit16 = {H};
// depth sort: planes drawn far → near by their d prop (the Stage draws children in order; nothing else sorts them)
export const Z: React.FC<{children: React.ReactNode}> = ({children}) => {
  // flatten fragments; every element gets a key unique within the frame (its path), so React never reuses or keeps a
  // stale node between frames (duplicate keys left ghosts of earlier frames in a continuous render)
  const flat = (c: React.ReactNode, pre: string): React.ReactElement<{d?: number}>[] => React.Children.toArray(c).flatMap((el, n) => {
    if (!React.isValidElement(el)) return [];
    const k = `${pre}/${el.key ?? n}`;
    return el.type === React.Fragment ? flat((el.props as {children?: React.ReactNode}).children, k) : [React.cloneElement(el as React.ReactElement<{d?: number}>, {key: k})];
  });
  const list = flat(children, 'z');
  const sorted = list.map((el, i) => ({el, i, d: el.props.d ?? 0})).sort((a, b) => b.d - a.d || a.i - b.i);
  return <>{sorted.map((q) => q.el)}</>;
};
