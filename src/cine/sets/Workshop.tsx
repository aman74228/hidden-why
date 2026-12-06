// Gus's stone workshop at Giza, late afternoon: a multiplane set for the ancient-engineering strand.
//   sky ∞ · pyramids 90 · dunes 60 · palms 32 · mudbrick wall 16 · (work area 0–3) · foreground < 0
import React from 'react';
import {project} from '../camera';
import {Plane, useStage} from '../Stage';
import {GroundLook, Ground, GroundPatches, Tufts} from '../ground';
import {GodRays, SunDisk} from '../light';
import {Shape, circleD, ellipseD, mix, rrectD} from '../../flatgeo/style';
import {W, H} from '../camera';

export const WS_DEPTH = {pyramids: 9000, dunes: 6000, palms: 3200, wall: 1600};

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const SAND: GroundLook = {
  near: '#C99A5E',
  far: '#E8C48A',
  band: '#FFFFFF',
  tuft: ['#B8884E', '#A97B45', '#C69A5C', '#9E7240'],
  flowers: ['#E8D9B8', '#B58A58', '#D9B98A'],
};

export const DesertSky: React.FC = () => {
  const {cam, id} = useStage();
  const hy = project(cam, 0, 0, 1e6).y;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-dsky`} gradientUnits="userSpaceOnUse" x1="0" y1={hy - 2200} x2="0" y2={hy + 40}>
          <stop offset="0" stopColor="#4A5DA0" />
          <stop offset="0.42" stopColor="#C4909A" />
          <stop offset="0.7" stopColor="#F4AE72" />
          <stop offset="0.9" stopColor="#FFD08A" />
          <stop offset="1" stopColor="#FFE4AE" />
        </linearGradient>
      </defs>
      <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={`url(#${id}-dsky)`} />
    </g>
  );
};

export const Pyramids: React.FC = () => (
  <g>
    {[[-2600, 3000], [400, 3600], [3300, 2400]].map(([x, h], i) => (
      <g key={i}>
        <path d={`M ${x - h * 0.8} 0 L ${x} ${-h} L ${x + h * 0.8} 0 Z`} fill="#D9A56A" />
        <path d={`M ${x} ${-h} L ${x + h * 0.8} 0 L ${x + h * 0.1} 0 Z`} fill="#8A6A8C" opacity={0.45} />
      </g>
    ))}
    <rect x={-20000} y={-2} width={40000} height={4000} fill="#E2B57A" />
  </g>
);

export const Dunes: React.FC = () => (
  <g>
    {Array.from({length: 9}).map((_, i) => {
      const x = -9000 + i * 2200 + rnd(i) * 600;
      const w = 2600 + rnd(i + 9) * 1200;
      const h = 380 + rnd(i + 3) * 260;
      return <path key={i} d={`M ${x - w / 2} 0 Q ${x - w * 0.1} ${-h} ${x + w * 0.15} ${-h * 0.92} Q ${x + w * 0.35} ${-h * 0.6} ${x + w / 2} 0 Z`} fill={i % 2 ? '#E6B676' : '#DDA868'} />;
    })}
    <rect x={-20000} y={-2} width={40000} height={4000} fill="#DDA868" />
  </g>
);

const Palm: React.FC<{x: number; s: number; lean: number; t: number; seed: number}> = ({x, s, lean, t, seed}) => {
  const sway = Math.sin(t * 0.9 + seed) * 3;
  return (
    <g transform={`translate(${x} 0) scale(${s})`}>
      <path d={`M -16 0 Q ${lean * 0.4} -300 ${lean} -620 L ${lean + 14} -620 Q ${lean * 0.4 + 18} -300 16 0 Z`} fill="#7A5A3A" />
      <g transform={`translate(${lean + 7} -620) rotate(${sway})`}>
        {[-150, -110, -60, -20, 20, 65, 115, 160].map((a, i) => (
          <path key={i} d="M 0 0 Q 90 -40 190 30 Q 100 -10 0 12 Z" fill={i % 2 ? '#4E7A4A' : '#5E8A50'} transform={`rotate(${a})`} />
        ))}
        <path d={circleD(0, 6, 18)} fill="#6B4A2A" />
      </g>
    </g>
  );
};
export const Palms: React.FC<{t: number}> = ({t}) => (
  <g>
    {[-2600, -1500, -900, 700, 1500, 2600, 3400].map((x, i) => <Palm key={i} x={x} s={0.9 + rnd(i) * 0.5} lean={(rnd(i + 4) - 0.5) * 120} t={t} seed={i} />)}
  </g>
);

// mudbrick courtyard wall with a doorway, shelves, jars and a hanging cloth
export const MudWall: React.FC = () => (
  <g>
    <Shape d={rrectD(-5000, -900, 10000, 900, 0)} c="#C98A55" rim={0} />
    {Array.from({length: 18}).map((_, r) =>
      Array.from({length: 46}).map((__, c) => {
        const x = -5000 + c * 220 + (r % 2 ? 110 : 0);
        const y = -900 + r * 50;
        return rnd(r * 61 + c) > 0.55 ? <path key={`${r}-${c}`} d={rrectD(x + 6, y + 6, 206, 38, 6)} fill={mix('#C98A55', rnd(r + c) > 0.5 ? '#FFE2B0' : '#7A4A2A', 0.12)} /> : null;
      }),
    )}
    <path d={rrectD(-5000, -930, 10000, 40, 10)} fill="#B5753F" />
    {/* doorway */}
    <path d="M 700 0 L 700 -620 Q 900 -760 1100 -620 L 1100 0 Z" fill="#5A3A2E" />
    <path d="M 720 0 L 720 -600 Q 900 -730 1080 -600 L 1080 0 Z" fill="#2E2340" opacity={0.6} />
    {/* shelf with jars and tools */}
    <path d={rrectD(-1300, -520, 760, 26, 8)} fill="#8E5735" />
    {[[-1240, 70, '#B8693A'], [-1130, 95, '#9A5A34'], [-1010, 60, '#C77D48'], [-880, 85, '#A86440'], [-760, 70, '#B8693A']].map(([x, h, c], i) => (
      <g key={i}>
        <path d={`M ${(x as number) - 26} -520 Q ${(x as number) - 34} ${-520 - (h as number) * 0.6} ${(x as number) - 12} ${-520 - (h as number)} L ${(x as number) + 12} ${-520 - (h as number)} Q ${(x as number) + 34} ${-520 - (h as number) * 0.6} ${(x as number) + 26} -520 Z`} fill={c as string} />
      </g>
    ))}
    <path d="M -480 -780 L -200 -780 L -220 -380 Q -340 -360 -460 -380 Z" fill="#E8D2A6" />
    <path d="M -480 -780 L -200 -780 L -205 -740 L -475 -740 Z" fill="#C2572E" />
  </g>
);

// everything behind the action
export const WorkshopFar: React.FC<{t: number}> = ({t}) => (
  <>
    <DesertSky />
    <SunDisk />
    <Plane d={WS_DEPTH.pyramids} name="pyr" haze={0.3}><Pyramids /></Plane>
    <Plane d={WS_DEPTH.dunes} name="dunes" haze={0.22}><Dunes /></Plane>
    <GodRays still />
    <Ground look={SAND} />
    <GroundPatches />
    <Plane d={WS_DEPTH.palms} name="palms"><Palms t={t} /></Plane>
    <Plane d={WS_DEPTH.wall} name="wall"><MudWall /></Plane>
    <Tufts dMin={-1200} dMax={1500} count={500} seed={4} look={SAND} size={0.8} />
  </>
);

export {ellipseD};
