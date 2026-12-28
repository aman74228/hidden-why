// Short #17 scene kit: light per scene (brief) and the Paris layers. Cast and props use the #16 kit (Cast16, Prop16, Z,
// h16 helpers) with the #17 looks registered by costume17.
//  1 / 7  'morning'  crisp morning after rain, wet reflections
//  2      'grey' flat grey noon → 'lamps' warm hotel lamps
//  3      'room'  deep green hotel room, one low lamp on the table
//  4      'train' moving light bars → 'alps' clear mountain mornings; 'station' the platform
//  5      'bright' the same room by bright day, curtains open; 'ministry' the ministry hall
//  6      'prison' cool prison blue → 'library' a warm library lamp
// Never a sunset.
import React from 'react';
import {FlatDefs, ShapeRimCtx, rrectD} from '../../flatgeo/style';
import {Cam3, H, W, project} from '../camera';
import {Ground, GroundLook, GroundLookCtx} from '../ground';
import {Dust, GodRays, LightDefs, SunDisk} from '../light';
import {Plane, Stage, Sun, useStage} from '../Stage';
import {hash} from '../physics';
import {EXTRA16} from './costume16';
import {EXTRA17} from './costume17';
import {C17P, Roofline, Tower} from '../props17';
import {REC16} from './kit16';

export type Light17 = 'morning' | 'grey' | 'lamps' | 'room' | 'train' | 'alps' | 'station' | 'bright' | 'ministry' | 'prison' | 'library';
const SUNS: Record<Light17, Sun> = {
  morning: {sx: 0.86 * W, sy: 0.18 * H, dir: [-0.7, 0.72], color: '#FFE8B8', intensity: 1.05, fill: '#56708E', sky: '#D8E6EE', shadow: {kx: -0.7, ky: 0.22, o: 0.32}},
  grey: {sx: 0.5 * W, sy: 0.05 * H, dir: [-0.1, 1], color: '#E8EAEC', intensity: 0.6, fill: '#6E7886', sky: '#C2C8CE', shadow: {kx: -0.1, ky: 0.16, o: 0.16}},
  lamps: {sx: 0.3 * W, sy: 0.3 * H, dir: [0.5, 0.86], color: '#FFD08A', intensity: 0.85, fill: '#5E6476', sky: '#B4BAC2', shadow: {kx: 0.4, ky: 0.2, o: 0.24}},
  room: {sx: 0.5 * W, sy: 0.58 * H, dir: [0, -1], color: '#FFD490', intensity: 0.9, fill: '#24443A', sky: '#2E4A40', shadow: {kx: 0, ky: -0.16, o: 0.3}},
  train: {sx: 0.8 * W, sy: 0.3 * H, dir: [-0.8, 0.6], color: '#FFF0D0', intensity: 0.9, fill: '#5A6A7E', sky: '#CFE0EA', shadow: {kx: -0.6, ky: 0.2, o: 0.26}},
  alps: {sx: 0.78 * W, sy: 0.16 * H, dir: [-0.6, 0.8], color: '#FFF4DC', intensity: 1.05, fill: '#5E7EA6', sky: '#CFE4F2', shadow: {kx: -0.5, ky: 0.22, o: 0.3}},
  station: {sx: 0.7 * W, sy: 0.12 * H, dir: [-0.4, 0.92], color: '#FFF0D0', intensity: 0.85, fill: '#5E6676', sky: '#D2D8DE', shadow: {kx: -0.3, ky: 0.2, o: 0.24}},
  bright: {sx: 0.2 * W, sy: 0.2 * H, dir: [0.6, 0.8], color: '#FFF6E0', intensity: 1.1, fill: '#4E7A68', sky: '#E6F0EA', shadow: {kx: 0.5, ky: 0.2, o: 0.28}},
  ministry: {sx: 0.75 * W, sy: 0.12 * H, dir: [-0.5, 0.86], color: '#FFF2D8', intensity: 1, fill: '#6A7080', sky: '#E2DCD0', shadow: {kx: -0.4, ky: 0.2, o: 0.28}},
  prison: {sx: 0.5 * W, sy: 0.1 * H, dir: [-0.2, 1], color: '#D8E4F0', intensity: 0.6, fill: '#3E4E6A', sky: '#8EA2B8', shadow: {kx: -0.1, ky: 0.14, o: 0.18}},
  library: {sx: 0.36 * W, sy: 0.5 * H, dir: [0.4, 0.9], color: '#FFD496', intensity: 0.95, fill: '#4A3E4A', sky: '#5E4A40', shadow: {kx: 0.3, ky: 0.2, o: 0.3}},
};
const FLOORS: Record<Light17, GroundLook> = {
  morning: {near: '#9C9488', far: '#B4ACA0', band: '#FFF6E6', bandO: 0.06, tuft: [], flowers: [], patch: ['#8A8276', '#C8C0B2']},
  grey: {near: '#8A8C90', far: '#A2A4A8', band: '#F0F2F4', bandO: 0.04, tuft: [], flowers: [], patch: ['#7E8084', '#AEB0B4']},
  lamps: {near: '#8A8478', far: '#A49C90', band: '#FFE2B0', bandO: 0.05, tuft: [], flowers: [], patch: ['#7E786C', '#B0A89A']},
  room: {near: '#4A3A2E', far: '#5A4636', band: '#FFD490', bandO: 0.05, tuft: [], flowers: []},
  bright: {near: '#7A5E44', far: '#8E6E50', band: '#FFF6E0', bandO: 0.06, tuft: [], flowers: []},
  train: {near: '#5E3C26', far: '#6E4830', band: '#FFF0D0', bandO: 0.04, tuft: [], flowers: []},
  alps: {near: '#C8B496', far: '#D8C8AC', band: '#FFFFFF', bandO: 0.05, tuft: [], flowers: []},
  station: {near: '#8E8A86', far: '#A6A29E', band: '#FFF6E6', bandO: 0.05, tuft: [], flowers: []},
  ministry: {near: '#A8907A', far: '#BCA68E', band: '#FFF6E0', bandO: 0.05, tuft: [], flowers: []},
  prison: {near: '#5E6A7E', far: '#7A8698', band: '#D8E4F0', bandO: 0.05, tuft: [], flowers: []},
  library: {near: '#5A4232', far: '#6A4E3A', band: '#FFD496', bandO: 0.05, tuft: [], flowers: []},
};
const SKY: Record<Light17, string[]> = {
  morning: ['#7EB0D2', '#A8CCE0', '#D8E8EE', '#F6F0E2'],
  grey: ['#A4ACB4', '#B6BCC2', '#C8CCD0', '#D6D8DA'],
  lamps: ['#98A2AE', '#AEB6BE', '#C4C8CC', '#D8D6D0'],
  room: ['#2E4A40', '#2E4A40', '#2E4A40', '#2E4A40'],
  bright: ['#3E7A62', '#3E7A62', '#3E7A62', '#3E7A62'],
  train: ['#9EC4DC', '#BCD8E6', '#DCEAF0', '#F2F4F0'],
  alps: ['#5E9ED2', '#8EBEE2', '#CCE2F0', '#F2F6F4'],
  station: ['#AEBCCA', '#C4CED8', '#DAE0E4', '#EEEEEA'],
  ministry: ['#D8CEBE', '#D8CEBE', '#D8CEBE', '#D8CEBE'],
  prison: ['#5E7290', '#7A8EA8', '#9EB0C2', '#C2CED8'],
  library: ['#4A3A34', '#4A3A34', '#4A3A34', '#4A3A34'],
};
const INDOOR: Light17[] = ['room', 'bright', 'train', 'ministry', 'library'];
const Sky: React.FC<{light: Light17; t: number}> = ({light, t}) => {
  const {cam, id} = useStage();
  const hy = project(cam, 0, 0, 1e6).y, c = SKY[light];
  const clouds = light === 'morning' || light === 'alps' || light === 'station';
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sky`} gradientUnits="userSpaceOnUse" x1="0" y1={hy - 2400} x2="0" y2={hy + 30}>
          <stop offset="0" stopColor={c[0]} /><stop offset="0.45" stopColor={c[1]} /><stop offset="0.8" stopColor={c[2]} /><stop offset="1" stopColor={c[3]} />
        </linearGradient>
      </defs>
      <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={`url(#${id}-sky)`} />
      {clouds ? [[0.1, 0.46, 460], [0.6, 0.6, 360], [0.32, 0.74, 300], [0.86, 0.84, 240]].map(([x, k, w], i) => (
        <g key={i} transform={`translate(${((x * W + t * 10 * (i + 1)) % (W + 600)) - 300} ${hy - 2400 * (1 - k)})`}>
          <path d={`M 0 0 q ${w * 0.25} -60 ${w * 0.5} -20 q ${w * 0.2} -50 ${w * 0.45} 0 q ${w * 0.1} 30 -${w * 0.05} 30 L 0 30 q -40 -10 0 -30 Z`} fill="#FFFFFF" opacity={0.7} />
        </g>
      )) : null}
      {light === 'grey' || light === 'lamps' || light === 'prison' ? [[0.0, 0.5, 900], [0.5, 0.58, 800], [0.2, 0.7, 1000]].map(([x, k, w], i) => <path key={i} d={rrectD(x * W - 200, hy - 2400 * (1 - k), w, 120, 60)} fill="#FFFFFF" opacity={0.18} />) : null}
    </g>
  );
};
// far Paris: two bands of zinc roofs and chimney pots; optionally the tower on the skyline
const ParisFar: React.FC<{light: Light17; tower?: {x: number; d: number; s: number; paint?: '1925' | '1889'}; t: number}> = ({light, tower, t}) => {
  const grey = light === 'grey' || light === 'lamps';
  return (
    <>
      {tower ? <Plane d={tower.d} name="tower-far" haze={0.18}><g transform={`translate(${tower.x} 0)`}><Tower s={tower.s} paint={tower.paint} t={t} /></g></Plane> : null}
      <Plane d={9000} name="roofs-far" haze={0.5}><Roofline w={60000} c={grey ? '#B0B6BC' : '#B6C2CE'} seed={1} /></Plane>
      <Plane d={4200} name="roofs-mid" haze={0.3}><Roofline w={30000} c={grey ? '#9EA4AA' : '#A2B0BE'} seed={4} /></Plane>
    </>
  );
};
export type World17 = 'champ' | 'street' | 'hotelx' | 'room' | 'train' | 'alps' | 'station' | 'ministry' | 'prison' | 'archive' | 'library' | 'sea';
export const Layers17: React.FC<{world: World17; light: Light17; t: number; cam: Cam3; id: string; kick?: string; children: React.ReactNode; set?: React.ReactNode; fg?: React.ReactNode; tower?: {x: number; d: number; s: number; paint?: '1925' | '1889'}; far?: boolean; rays?: boolean}> = ({world, light, t, cam, id, kick, children, set, fg, tower, far, rays}) => {
  if (REC16.on) REC16.cam = cam;
  const indoor = INDOOR.includes(light) || ['room', 'train', 'ministry', 'archive', 'library'].includes(world);
  const city = far ?? (!indoor && world !== 'alps' && world !== 'sea' && world !== 'prison');
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <FlatDefs extra={[...EXTRA16, ...EXTRA17, ...Object.values(C17P)]} />
      <g transform={kick}>
        <ShapeRimCtx.Provider value={false}>
          <GroundLookCtx.Provider value={FLOORS[light]}>
            <Stage cam={cam} sun={SUNS[light]} t={t} id={id}>
              <LightDefs />
              <Sky light={light} t={t} />
              {city ? <ParisFar light={light} tower={tower} t={t} /> : null}
              {!indoor && (light === 'morning' || light === 'alps') ? <SunDisk r={70} /> : null}
              {world === 'sea' ? null : <Ground dFar={indoor ? 700 : 9000} />}
              {set}
              {children}
              {rays ?? (light === 'morning' || light === 'alps' || light === 'bright' || light === 'ministry') ? <GodRays n={6} o={light === 'bright' ? 0.1 : 0.08} len={2600} /> : null}
              <Dust n={indoor ? 30 : 20} dMin={-200} dMax={indoor ? 500 : 1500} />
            </Stage>
          </GroundLookCtx.Provider>
        </ShapeRimCtx.Provider>
        {fg}
      </g>
    </svg>
  );
};
export const _k17 = {hash};
