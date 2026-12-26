// Short #15 scene kit: cast + prop wrappers (with the QA recorder), acting helpers, the five worlds and their light.
// Every scene has its own light (brief): town day (clear teal), town drizzle (flat grey), night dock (deep blue, one
// lantern), across the sea (pale morning), the workshop (golden). Never a sunset.
import React from 'react';
import {Mouth, Pose, SPEC} from '../../flatgeo/Rig';
import {FlatDefs, P, ShapeRimCtx, rrectD} from '../../flatgeo/style';
import {Cam3, H, W, project} from '../camera';
import {Ground, GroundLook, GroundLookCtx, Tufts} from '../ground';
import {CastShadow, Dust, GodRays, LightDefs, Lit, SunDisk} from '../light';
import {EASE, FPS, blinkLid} from '../motion';
import {Plane, Stage, Sun, useStage} from '../Stage';
import {hash} from '../physics';
import {Dressed15, EXTRA15, Look15, whoOf15} from './costume15';
import {plant, reachFeet} from './Story14';
import {
  Boardwalk, C15, DockBoards, GrandShop, LampPost, LongTable, MooringPost, ShopBack, ShopFront, StoneHouse, Steamer, TelegraphPole, TownHouse, Wires, Shed, Chimney, Vat, Burlap,
} from '../props15';
import {DOCK, SHOP, YARD, clamp01, fr, lerp} from './plan15';

export const ramp = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const sm = (t: number, a: number, b: number) => EASE.inOut(ramp(t, a, b));
export const breath = (t: number, seed = 0) => 0.5 + 0.5 * Math.sin(t * 2.4 + seed);

// ---------- QA recorder (scripts/qa/framing15.tsx, rig15.tsx) ----------
export const REC15: {on: boolean; cast: {name: string; look: Look15; x: number; d: number; y: number; pose: Pose}[]; cam: Cam3 | null; close: boolean; scene: string; card: boolean} = {on: false, cast: [], cam: null, close: false, scene: '', card: false};

export const body15 = (look: Look15, pose: Pose): Pose => reachFeet(whoOf15(look), plant(pose));
export const Cast15: React.FC<{look: Look15; x: number; d: number; pose: Pose; name: string; y?: number; mid?: React.ReactNode; holdR?: React.ReactNode; holdL?: React.ReactNode; shadow?: boolean; crush?: number; haze?: number; ready?: boolean}> = ({look, x, d, pose, name, y = 0, mid, holdR, holdL, shadow = true, crush, haze = 0, ready = false}) => {
  const pz = ready ? pose : body15(look, pose);
  if (REC15.on) REC15.cast.push({name, look, x, d, y, pose: pz});
  const body = <Dressed15 look={look} pose={pz} mid={mid} holdR={holdR} holdL={holdL} crush={crush} />;
  return (
    <Plane d={d} name={name} haze={haze}>
      <g transform={`translate(${x} ${y})`}>
        {shadow ? <CastShadow>{body}</CastShadow> : null}
        <Lit rimPx={2.5} core={14}>{body}</Lit>
      </g>
    </Plane>
  );
};
export const Prop15: React.FC<{x: number; d: number; name: string; y?: number; children: React.ReactNode; lit?: boolean; haze?: number}> = ({x, d, name, y = 0, children, lit = true, haze}) => (
  <Plane d={d} name={name} haze={haze}><g transform={`translate(${x} ${y})`}>{lit ? <Lit rimPx={2} core={10}>{children}</Lit> : children}</g></Plane>
);

// ---------- acting ----------
export const SEED15: Record<string, number> = {t1: 0, t2: 3, t3: 5, t4: 2, t5: 4, nik: 1, vik: 6, gus: 7, hat: 8, dow: 9};
export type Mood = 'idle' | 'laugh' | 'gasp' | 'smile' | 'stare' | 'sad' | 'cheer';
// a person's base acting: breath, blinks offset per person; laughs bounce 2–6 frames out of step with each other
export const person15 = (look: string, t: number, frame: number, mood: Mood, turn: number, extra: Pose = {}): Pose => {
  const s = SEED15[look] ?? 0;
  const laughing = mood === 'laugh' || mood === 'cheer';
  const beat = Math.floor((frame + s * 2) / 4) % 2;
  const m: Mouth = laughing ? (beat ? 'AI' : 'E') : mood === 'gasp' || mood === 'stare' ? 'O' : mood === 'smile' ? 'smirk' : mood === 'sad' ? 'frown' : 'rest';
  return {
    turn, eyes: laughing ? 'squeeze' : mood === 'gasp' || mood === 'stare' ? 'wide' : mood === 'sad' ? 'half' : 'open', mouth: m, breathe: breath(t, s),
    lid: blinkLid(frame, [1.3 + s * 0.7, 4.1 + s * 0.5, 7.7 + s * 0.3].map((x) => fr(x + Math.floor(t / 9) * 9))),
    headNod: laughing ? (beat ? 4 : -2) : mood === 'sad' ? 6 : 0, headTilt: laughing ? (beat ? 5 : 2) * (s % 2 ? 1 : -1) : mood === 'stare' ? -3 * (s % 2 ? 1 : -1) : 0,
    lean: laughing ? (beat ? -3 : -1) : mood === 'gasp' ? -4 : 0, shrug: laughing ? (beat ? 8 : 3) : mood === 'gasp' ? 6 : 0,
    browL: mood === 'gasp' || mood === 'stare' ? {lift: 0.3, tilt: 8} : mood === 'sad' ? {tilt: 14} : undefined, browR: mood === 'gasp' || mood === 'stare' ? {lift: 0.3, tilt: 8} : mood === 'sad' ? {tilt: 14} : undefined,
    armL: laughing ? {sh: 24, el: 80, hand: 'fist'} : {sh: 8, el: 10}, armR: laughing ? {sh: 20, el: 96, hand: 'open'} : {sh: 8, el: 12},
    ...extra,
  };
};
// the world point of something held in spine space (inverse of the rig's spine transform), for props and the camera
export const rotP = (p: P, deg: number, c: P = [0, 0]): P => {
  const a = (deg * Math.PI) / 180, x = p[0] - c[0], y = p[1] - c[1];
  return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)];
};
export const spineToWorld = (look: Look15, pz: Pose, p: P): P => {
  const who = whoOf15(look), sq = pz.squash ?? 1, pv = pz.pelvis ?? [0, 0];
  let q = rotP(p, pz.spine ?? 0, [0, SPEC[who].hipY]);
  q = [(q[0] + pv[0]) / Math.sqrt(sq), (q[1] + pv[1]) * sq];
  q = rotP(q, pz.lean ?? 0);
  return [q[0], q[1] - (pz.lift ?? 0)];
};

// ---------- light ----------
export type Light15 = 'day' | 'drizzle' | 'night' | 'abroad' | 'works' | 'shop' | 'hall' | 'dawn' | 'haze' | 'morning';
const SUNS: Record<Light15, Sun> = {
  day: {sx: 0.82 * W, sy: 0.16 * H, dir: [-0.6, 0.8], color: '#FFD07A', intensity: 1, fill: '#3A6A86', sky: '#CDEBE6', shadow: {kx: -0.55, ky: 0.24, o: 0.36}},
  dawn: {sx: 0.84 * W, sy: 0.3 * H, dir: [-0.75, 0.66], color: '#FFC27A', intensity: 1, fill: '#3E5A86', sky: '#F4D8B8', shadow: {kx: -0.8, ky: 0.24, o: 0.36}},
  drizzle: {sx: 0.6 * W, sy: 0.1 * H, dir: [-0.2, 1], color: '#E4E6E8', intensity: 0.45, fill: '#4A5A6A', sky: '#AEB8C0', shadow: {kx: -0.1, ky: 0.14, o: 0.18}},
  night: {sx: 0.2 * W, sy: 0.4 * H, dir: [0.7, 0.7], color: '#FFB45C', intensity: 0.85, fill: '#1E2A56', sky: '#1E2A4A', shadow: {kx: 0.6, ky: 0.22, o: 0.34}},
  abroad: {sx: 0.15 * W, sy: 0.22 * H, dir: [0.6, 0.8], color: '#FFF0D0', intensity: 0.9, fill: '#4A7A8A', sky: '#DCEAEA', shadow: {kx: 0.55, ky: 0.22, o: 0.3}},
  works: {sx: 0.25 * W, sy: 0.25 * H, dir: [0.6, 0.8], color: '#FFC46A', intensity: 1.05, fill: '#4A3A40', sky: '#5A4030', shadow: {kx: 0.5, ky: 0.22, o: 0.36}},
  shop: {sx: 0.2 * W, sy: 0.3 * H, dir: [0.7, 0.7], color: '#FFE0A0', intensity: 0.95, fill: '#5A4A5A', sky: '#E6D3AE', shadow: {kx: 0.5, ky: 0.2, o: 0.3}},
  hall: {sx: 0.5 * W, sy: 0.18 * H, dir: [0, 1], color: '#FFC27A', intensity: 0.9, fill: '#22202A', sky: '#2A2830', shadow: {kx: 0.1, ky: 0.18, o: 0.4}},
  haze: {sx: 0.7 * W, sy: 0.18 * H, dir: [-0.4, 0.9], color: '#F4F8FA', intensity: 0.75, fill: '#6A8EA6', sky: '#DDEAF0', shadow: {kx: -0.3, ky: 0.18, o: 0.2}},
  morning: {sx: 0.9 * W, sy: 0.36 * H, dir: [-0.9, 0.4], color: '#FFE2B0', intensity: 0.9, fill: '#3E5E8A', sky: '#CFE0EE', shadow: {kx: -1.6, ky: 0.26, o: 0.4}},
};
const FLOORS: Record<Light15, GroundLook> = {
  day: {near: '#B9956A', far: '#C9AE84', band: '#FFF6DA', bandO: 0.05, tuft: ['#7E9A4E', '#6E8A44'], flowers: ['#FFF1E6'], patch: ['#A9855A', '#D6BC92']},
  dawn: {near: '#B9956A', far: '#C9AE84', band: '#FFE6C0', bandO: 0.05, tuft: ['#7E9A4E', '#6E8A44'], flowers: ['#FFF1E6'], patch: ['#A9855A', '#D6BC92']},
  drizzle: {near: '#6E6A6A', far: '#8A8888', band: '#C9D0D6', bandO: 0.05, tuft: ['#5E6E4E'], flowers: [], patch: ['#5E5A5C', '#7E7C80']},
  night: {near: '#2A2E44', far: '#323A58', band: '#FFD9A0', bandO: 0.03, tuft: [], flowers: []},
  abroad: {near: '#B8B2A6', far: '#CFCAC0', band: '#FFFFFF', bandO: 0.05, tuft: [], flowers: [], patch: ['#A8A296', '#D8D2C6']},
  works: {near: '#6E5038', far: '#5A4030', band: '#FFD9A0', bandO: 0.04, tuft: [], flowers: []},
  shop: {near: '#8E6A46', far: '#A07A52', band: '#FFE8C0', bandO: 0.04, tuft: [], flowers: []},
  hall: {near: '#2E2830', far: '#24202A', band: '#E8E0D0', bandO: 0.02, tuft: [], flowers: []},
  haze: {near: '#8EB2C6', far: '#A8C6D4', band: '#FFFFFF', bandO: 0.04, tuft: [], flowers: []},
  morning: {near: '#A88E70', far: '#B8A486', band: '#FFF0D8', bandO: 0.05, tuft: ['#6E8A54', '#5E7A48'], flowers: ['#FFF1E6'], patch: ['#98805E', '#C6B08C']},
};
export const SKY: Record<Light15, string[]> = {
  day: ['#4FA9B8', '#7CC4C8', '#B4E0DA', '#E4F4EC'],
  dawn: ['#5AA2B8', '#9CCAC8', '#F2D6B0', '#FFE2B8'],
  drizzle: ['#7E8A96', '#98A2AC', '#B2BAC0', '#C6CCD0'],
  night: ['#0E1430', '#18224A', '#24305E', '#34407A'],
  abroad: ['#8EC0CC', '#B8D8DA', '#DDEBE6', '#F4F4EC'],
  works: ['#3A2A24', '#4A3428', '#5A4030', '#6E4A34'],
  shop: ['#E6D3AE', '#E6D3AE', '#E6D3AE', '#E6D3AE'],
  hall: ['#16141C', '#1E1C24', '#24222C', '#2A2830'],
  haze: ['#A6C6D8', '#C2D8E4', '#DCE8EE', '#EEF4F6'],
  morning: ['#6E9CC0', '#9EC0D8', '#D6E2EA', '#F6E6D0'],
};
const Sky: React.FC<{light: Light15; t: number}> = ({light, t}) => {
  const {cam, id} = useStage();
  const hy = project(cam, 0, 0, 1e6).y, c = SKY[light];
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sky`} gradientUnits="userSpaceOnUse" x1="0" y1={hy - 2400} x2="0" y2={hy + 30}>
          <stop offset="0" stopColor={c[0]} /><stop offset="0.45" stopColor={c[1]} /><stop offset="0.8" stopColor={c[2]} /><stop offset="1" stopColor={c[3]} />
        </linearGradient>
      </defs>
      <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={`url(#${id}-sky)`} />
      {light === 'night' ? Array.from({length: 60}).map((_, i) => <circle key={i} cx={hash(i, 1) * W} cy={hy - 300 - hash(i, 2) * 2000} r={1.5 + 2 * hash(i, 3)} fill="#FFF6E0" opacity={0.35 + 0.5 * hash(i, 4) * (0.7 + 0.3 * Math.sin(t * 2 + i))} />) : null}
      {light === 'day' || light === 'abroad' || light === 'dawn' || light === 'haze' || light === 'morning' ? [[0.12, 0.5, 420], [0.62, 0.62, 340], [0.34, 0.76, 280], [0.84, 0.82, 220]].map(([x, k, w], i) => (
        <g key={i} transform={`translate(${((x * W + t * 8 * (i + 1)) % (W + 600)) - 300} ${hy - 2400 * (1 - k)})`}>
          <path d={`M 0 0 q ${w * 0.25} -60 ${w * 0.5} -20 q ${w * 0.2} -50 ${w * 0.45} 0 q ${w * 0.1} 30 -${w * 0.05} 30 L 0 30 q -40 -10 0 -30 Z`} fill="#FFFFFF" opacity={light === 'abroad' ? 0.6 : 0.75} />
        </g>
      )) : null}
      {light === 'drizzle' ? [[0.0, 0.5, 900], [0.5, 0.58, 800], [0.2, 0.7, 1000]].map(([x, k, w], i) => <path key={i} d={rrectD(x * W - 200, hy - 2400 * (1 - k), w, 120, 60)} fill="#8E98A2" opacity={0.5} />) : null}
    </g>
  );
};
// far hills / coast, tinted for the light
const HILL: Record<Light15, [string, string, string]> = {
  day: ['#8FBCB4', '#6E9E86', '#5E8A5E'], dawn: ['#A8B8B0', '#7E9A86', '#6A8660'], drizzle: ['#9AA2A6', '#848E8E', '#6E7A72'],
  night: ['#2A3460', '#222C52', '#1C2446'], haze: ['#B8CCD8', '#A6BECC', '#94B0C0'], morning: ['#9CB0C0', '#7E9A9A', '#6A8670'], abroad: ['#A8C4C4', '#8EB0AE', '#7A9A92'], works: ['#5A4030', '#4A3428', '#3E2C24'], shop: ['#000', '#000', '#000'], hall: ['#000', '#000', '#000'],
};
const Hills: React.FC<{light: Light15}> = ({light}) => {
  const [a, b, c] = HILL[light];
  return (
    <>
      <Plane d={16000} name="h3" haze={0.5}><rect x={-120000} y={-4} width={240000} height={12000} fill={a} />{[-12000, -3000, 6000, 14000].map((x, i) => <path key={i} d={`M ${x - 7000} 0 Q ${x - 2000} ${-2000 - (i % 2) * 600} ${x} ${-2300 - (i % 2) * 500} Q ${x + 2500} ${-1800} ${x + 7500} 0 Z`} fill={a} />)}</Plane>
      <Plane d={9000} name="h2" haze={0.36}><rect x={-90000} y={-4} width={180000} height={9000} fill={b} />{[-8000, -1500, 5000, 11000].map((x, i) => <path key={i} d={`M ${x - 5000} 0 Q ${x - 1500} ${-1100 - (i % 2) * 300} ${x} ${-1300 - (i % 2) * 260} Q ${x + 2000} ${-1000} ${x + 5200} 0 Z`} fill={b} />)}</Plane>
      <Plane d={5200} name="h1" haze={0.22}><rect x={-60000} y={-4} width={120000} height={6000} fill={c} />{[-6000, -1000, 4200, 9000].map((x, i) => <path key={i} d={`M ${x - 3600} 0 Q ${x - 1200} ${-520 - (i % 2) * 200} ${x} ${-600 - (i % 2) * 160} Q ${x + 1500} ${-480} ${x + 3800} 0 Z`} fill={c} />)}</Plane>
    </>
  );
};
const SeaBand: React.FC<{t: number; light: Light15; x0: number; x1: number; deep?: boolean}> = ({t, light, x0, x1, deep = false}) => {
  const c = light === 'night' ? ['#1E3058', '#3E5A8A'] : light === 'drizzle' ? ['#5E7A8A', '#9AB0BC'] : light === 'haze' ? ['#7EAAC2', '#CDE2EC'] : ['#3E8AA8', '#9CD0DC'];
  return (
    <g>
      <path d={rrectD(x0, -90, x1 - x0, deep ? 4000 : 110, 0)} fill={c[0]} />
      {Array.from({length: 40}).map((_, i) => <path key={i} d={`M ${x0 + i * ((x1 - x0) / 40) + 40 * Math.sin(t * 0.7 + i)} ${-70 + (i % 4) * 20} l 120 0`} stroke={c[1]} strokeWidth={6} strokeLinecap="round" opacity={0.55} />)}
    </g>
  );
};

// ---------- the town (one continuous ground): street, Vik's shop, the yard, the dock ----------
export const TownSet: React.FC<{t: number; light: Light15; jars?: number; door?: number; bell?: number; sign?: number; ship?: React.ReactNode}> = ({t, light, jars = 10, door = 0, bell = 0, sign = 0, ship}) => (
  <>
    <Plane d={3200} name="sea-far"><SeaBand t={t} light={light} x0={-8000} x1={12000} /></Plane>
    <Plane d={2200} name="back-street">
      {[-2600, -2050, -1500, -950, -400, 150, 700].map((x, i) => <g key={i} transform={`translate(${x} 0)`}><Lit rimPx={2} core={10}><TownHouse w={460} h={420 + (i % 3) * 90} roof={i % 2 ? C15.brick : C15.brickDk} wall={i % 3 === 1 ? '#E6D6B6' : C15.cream} seed={i} /></Lit></g>)}
    </Plane>
    <Plane d={720} name="shops">
      <g transform={`translate(${SHOP.x - 860} 0)`}><Lit rimPx={2} core={10}><TownHouse w={700} h={600} seed={2} /></Lit></g>
      <g transform={`translate(${SHOP.x - 1640} 0)`}><Lit rimPx={2} core={10}><TownHouse w={720} h={540} roof={C15.brickDk} seed={4} /></Lit></g>
      <g transform={`translate(${SHOP.x} 0)`}><Lit rimPx={2} core={10}><ShopFront jars={jars} door={door} bell={bell} sign={sign} t={t} /></Lit></g>
      <g transform={`translate(${SHOP.x - 1250} 0)`}><Boardwalk w={2900} /></g>
    </Plane>
    <Plane d={560} name="poles">
      {[-1700, -700, 300, 1300].map((x) => <g key={x} transform={`translate(${x} 0)`}><Lit rimPx={2} core={8}><TelegraphPole /></Lit></g>)}
      {[-1700, -700, 300].map((x) => <Wires key={x} x0={x} x1={x + 1000} />)}
    </Plane>
    {/* the yard round the corner: a plank fence */}
    <Plane d={420} name="yard-fence">
      <g transform={`translate(${YARD.x} 0)`}>
        {Array.from({length: 11}).map((_, i) => <path key={i} d={rrectD(-500 + i * 100 - 40, -330, 80, 330, 6)} fill={i % 2 ? '#8E6A46' : '#9A7650'} />)}
        <path d="M -540 -250 L 560 -250 M -540 -90 L 560 -90" stroke="#6E5034" strokeWidth={14} />
      </g>
    </Plane>
    {/* the harbour: sea behind the dock, the dock boards, the ship moored at the gangplank */}
    <Plane d={900} name="harbour-sea"><SeaBand t={t} light={light} x0={DOCK.x - 700} x1={DOCK.x + 4200} /></Plane>
    {ship}
    <Plane d={60} name="dock"><g transform={`translate(${DOCK.x + 500} 0)`}><Lit rimPx={2} core={8}><DockBoards w={1800} gap={0} /></Lit></g></Plane>
    <Plane d={24} name="lamp"><g transform={`translate(${DOCK.x - 170} 0)`}><Lit rimPx={2} core={8}><LampPost t={t} /></Lit></g></Plane>
    <Plane d={-8} name="post"><g transform={`translate(${DOCK.x} 0)`}><Lit rimPx={2} core={8}><MooringPost /></Lit></g></Plane>
  </>
);
// across the sea: tall narrow stone houses, cool blue-green roofs, a quay; the grand shop with the black awning
export const AbroadSet: React.FC<{t: number; price?: React.ReactNode; hats?: React.ReactNode; jars?: number}> = ({t, price, hats, jars}) => (
  <>
    <Plane d={3000} name="ab-sea"><SeaBand t={t} light="abroad" x0={-9000} x1={9000} /></Plane>
    <Plane d={1500} name="ab-far">{[-2200, -1900, -1620, -1300, -1000, 900, 1180, 1460, 1760, 2050].map((x, i) => <g key={i} transform={`translate(${x} 0)`}><Lit rimPx={2} core={10}><StoneHouse w={250 + (i % 3) * 30} h={620 + (i % 4) * 110} roof={i % 2 ? C15.roofGreen : '#5E9A9A'} seed={i} /></Lit></g>)}</Plane>
    <Plane d={650} name="ab-shop">
      <g transform="translate(-760 0)"><Lit rimPx={2} core={10}><StoneHouse w={300} h={900} seed={1} /></Lit></g>
      <g transform="translate(0 0)"><Lit rimPx={2} core={10}><GrandShop price={price} hats={hats} jars={jars} t={t} /></Lit></g>
      <g transform="translate(760 0)"><Lit rimPx={2} core={10}><StoneHouse w={300} h={980} roof="#5E9A9A" seed={2} /></Lit></g>
    </Plane>
  </>
);
// the open sea for the travel: near waves (in front), the middle ship, the far coast
export const SeaSet: React.FC<{t: number}> = ({t}) => (
  <>
    <Plane d={4200} name="coast">{[-200, 120, 420, 760, 1060].map((x, i) => <g key={i} transform={`translate(${3000 + x} 0)`}><Lit rimPx={2} core={10}><StoneHouse w={220} h={560 + (i % 3) * 120} seed={i} /></Lit></g>)}</Plane>
    {/* open water to the lens: bands from far to near, each filling down over the floor, waves drifting */}
    {[3000, 2200, 1600, 1200, 900, 650, 450, 300, 180, 80, -40, -160].map((d, i) => <Plane key={d} d={d} name={`sea-${i}`}><SeaBand t={t + i * 1.7} light="haze" x0={-6000} x1={9000} deep /></Plane>)}
  </>
);
export const ShopSet: React.FC<{jars?: number}> = ({jars = 18}) => (
  <Plane d={520} name="shop-back"><ShopBack jars={jars} /></Plane>
);
export const HallSet: React.FC = () => <Plane d={2800} name="hall-wall"><path d={rrectD(-3000, -2400, 6000, 2400, 0)} fill="#2A2632" />{[-800, 0, 800].map((x) => <path key={x} d={rrectD(x - 160, -1800, 320, 1100, 8)} fill="#3A3442" />)}</Plane>;
export const WorksSet: React.FC<{t: number}> = ({t}) => (
  <>
    <Plane d={700} name="w-wall"><path d={rrectD(-3000, -1800, 6000, 1800, 0)} fill="#6E4A34" />{Array.from({length: 40}).map((_, i) => <path key={i} d={`M ${-3000 + i * 150} -1800 L ${-3000 + i * 150} 0`} stroke="#5A3A28" strokeWidth={8} />)}
      <g transform="translate(600 -900)"><path d={rrectD(-260, -300, 520, 520, 6)} fill="#4A3428" /><path d={rrectD(-240, -280, 480, 480, 4)} fill="#FFE2A0" opacity={0.85} /><path d="M 0 -280 L 0 200 M -240 -40 L 240 -40" stroke="#4A3428" strokeWidth={14} /></g>
    </Plane>
    <Plane d={320} name="w-vats">{[-700, -300].map((x) => <g key={x} transform={`translate(${x} 0)`}><Lit rimPx={2} core={10}><Vat /></Lit></g>)}<g transform="translate(250 0)"><Lit rimPx={2} core={10}><Burlap t={t} /></Lit></g></Plane>
  </>
);
export const FactorySet: React.FC<{k: number}> = ({k}) => (
  // the one shed becomes five, then chimneys to the horizon (k = 0..1 through the seasons)
  <>
    <Plane d={2400} name="f-far">{Array.from({length: 14}).map((_, i) => (k > 0.55 + i * 0.03 ? <g key={i} transform={`translate(${-2400 + i * 360} 0)`}><Chimney h={700 + (i % 3) * 200} /></g> : null))}</Plane>
    <Plane d={900} name="f-mid">{Array.from({length: 5}).map((_, i) => (i === 2 || k > 0.2 + i * 0.07 ? <g key={i} transform={`translate(${(i - 2) * 520} 0)`}><Lit rimPx={2} core={10}><Shed w={440} h={260} chimney={k > 0.45} /></Lit></g> : null))}</Plane>
  </>
);

// ---------- the frame: sky, hills, ground and a world's set; children are the scene's planes ----------
export const Layers15: React.FC<{world: 'town' | 'shop' | 'hall' | 'abroad' | 'sea' | 'works' | 'factory'; light: Light15; t: number; cam: Cam3; id: string; kick?: string; children: React.ReactNode; set?: React.ReactNode; fg?: React.ReactNode}> = ({world, light, t, cam, id, kick, children, set, fg}) => {
  if (REC15.on) REC15.cam = cam;
  const indoor = world === 'shop' || world === 'hall' || world === 'works';
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <FlatDefs extra={EXTRA15} />
      <g transform={kick}>
        <ShapeRimCtx.Provider value={false}>
          <GroundLookCtx.Provider value={FLOORS[light]}>
            <Stage cam={cam} sun={SUNS[light]} t={t} id={id}>
              <LightDefs />
              <Sky light={light} t={t} />
              {!indoor ? <><Hills light={light} />{light === 'day' || light === 'dawn' || light === 'abroad' || light === 'morning' ? <SunDisk r={70} /> : null}</> : null}
              <Ground dFar={indoor ? 520 : 9000} />
              {set}
              {!indoor && world !== 'sea' && FLOORS[light].tuft.length ? <Tufts dMin={-300} dMax={1800} count={60} seed={15} size={0.7} /> : null}
              {children}
              {light === 'day' || light === 'abroad' || light === 'works' || light === 'dawn' ? <GodRays n={6} o={0.08} len={2600} /> : null}
              <Dust n={indoor ? 24 : 30} dMin={-200} dMax={indoor ? 500 : 1500} />
            </Stage>
          </GroundLookCtx.Provider>
        </ShapeRimCtx.Provider>
        {fg}
      </g>
    </svg>
  );
};
export const _kit = {lerp, Steamer, ShopFront, LongTable, FPS};
