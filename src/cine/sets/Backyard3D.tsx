// The backyard as a multiplane set: every layer at a real depth (1 unit = 100 px).
//   sky ∞ · mountains 60 · trees 40 · fence 26 · hedge 23 · string lights 11 · table 4.2 · grill 2.3 · subject 0 · foreground < 0
import React from 'react';
import {H, W, project} from '../camera';
import {Plane, useStage} from '../Stage';
import {Ground, GroundPatches, Tufts} from '../ground';
import {GodRays, SunDisk} from '../light';
import {Shape, circleD, ellipseD, mix, rrectD} from '../../flatgeo/style';

export const DEPTH = {mountains: 6000, trees: 4000, fence: 2600, hedge: 2300, lights: 1100, table: 420, grill: 230, vik: 180, nik: 0};
export const POS = {table: -640, grill: 1000, vik: 760, nik: 0};

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const Sky: React.FC = () => {
  const {cam, id} = useStage();
  const hy = project(cam, 0, 0, 1e6).y; // horizon
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sky`} gradientUnits="userSpaceOnUse" x1="0" y1={hy - 2200} x2="0" y2={hy + 50}>
          <stop offset="0" stopColor="#4C5A9E" />
          <stop offset="0.38" stopColor="#B98CA4" />
          <stop offset="0.66" stopColor="#F2A77E" />
          <stop offset="0.88" stopColor="#FFCB86" />
          <stop offset="1" stopColor="#FFE2A8" />
        </linearGradient>
      </defs>
      <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={`url(#${id}-sky)`} />
      {/* soft cloud bands, far away */}
      {[[-0.25, -900, 1.2], [0.55, -1250, 1], [0.95, -700, 0.8]].map(([fx, dy, s], i) => (
        <g key={i} transform={`translate(${W * fx - cam.cx * 0.01} ${hy + dy}) scale(${s})`} opacity={0.5}>
          <path d={rrectD(-260, -26, 520, 52, 26)} fill="#FFE6C4" />
          <path d={ellipseD(-40, -40, 120, 46)} fill="#FFE6C4" />
        </g>
      ))}
    </g>
  );
};

export const Mountains: React.FC = () => (
  <g>
    {[[-7000, 3000], [-4200, 3700], [-1500, 3200], [1300, 4000], [4100, 3300], [6800, 3600], [9400, 3100]].map(([x, h], i) => (
      <g key={i}>
        <path d={`M ${x - h * 1.4} 0 Q ${x - h * 0.35} ${-h * 0.75} ${x} ${-h} Q ${x + h * 0.35} ${-h * 0.75} ${x + h * 1.4} 0 Z`} fill={i % 2 ? '#7680B4' : '#6E78AE'} />
        <path d={`M ${x} ${-h} Q ${x + h * 0.35} ${-h * 0.75} ${x + h * 1.4} 0 L ${x + h * 0.1} 0 Z`} fill="#4A4F8E" opacity={0.35} />
        <path d={`M ${x - h * 0.28} ${-h * 0.8} Q ${x - h * 0.1} ${-h * 0.98} ${x} ${-h} Q ${x + h * 0.1} ${-h * 0.98} ${x + h * 0.28} ${-h * 0.8} Q ${x} ${-h * 0.72} ${x - h * 0.28} ${-h * 0.8} Z`} fill="#FBEFE0" />
      </g>
    ))}
    <rect x={-12000} y={-2} width={24000} height={3000} fill="#6E78AE" />
  </g>
);

export const Trees: React.FC = () => (
  <g>
    {Array.from({length: 30}).map((_, i) => {
      const x = -10000 + i * 700 + rnd(i) * 300;
      const s = 0.8 + rnd(i + 50) * 0.5;
      const c = i % 3 === 0 ? '#3F7468' : i % 3 === 1 ? '#4B8070' : '#56886F';
      return (
        <g key={i} transform={`translate(${x} 0) scale(${s})`}>
          <path d={rrectD(-40, -700, 80, 720, 30)} fill="#4A3E5E" />
          <path d={circleD(0, -1150, 480)} fill={c} />
          <path d={circleD(-330, -880, 340)} fill={c} />
          <path d={circleD(340, -900, 360)} fill={c} />
          <path d={circleD(-140, -1380, 300)} fill={mix(c, '#FFD39A', 0.18)} />
        </g>
      );
    })}
    <rect x={-12000} y={-500} width={24000} height={3000} fill="#3F7468" />
  </g>
);

export const Fence: React.FC = () => (
  <g>
    {Array.from({length: 140}).map((_, i) => {
      const x = -7000 + i * 100;
      return <Shape key={i} d={`M ${x + 8} 0 L ${x + 8} -300 Q ${x + 46} -345 ${x + 84} -300 L ${x + 84} 0 Z`} c="#D89C63" rim={2} />;
    })}
    <path d={rrectD(-7000, -230, 14000, 20, 8)} fill={mix('#D89C63', '#24205A', 0.25)} />
    <path d={rrectD(-7000, -90, 14000, 20, 8)} fill={mix('#D89C63', '#24205A', 0.25)} />
  </g>
);

export const Hedge: React.FC = () => (
  <g>
    {Array.from({length: 70}).map((_, i) => {
      const x = -6500 + i * 190 + rnd(i + 9) * 70;
      const r = 150 + rnd(i + 3) * 70;
      return (
        <g key={i}>
          <Shape d={circleD(x, -r * 0.75, r)} c="#5E9A5C" rim={4} />
          <path d={circleD(x + r * 0.3, -r * 0.45, r * 0.7)} fill="#4C8456" opacity={0.6} />
          {rnd(i + 77) > 0.5 ? (
            <g>
              <path d={circleD(x - 40, -r * 1.1, 16)} fill="#F28AA0" />
              <path d={circleD(x + 30, -r * 0.8, 14)} fill="#FFD36B" />
              <path d={circleD(x + 60, -r * 1.2, 13)} fill="#F6F1E6" />
            </g>
          ) : null}
        </g>
      );
    })}
  </g>
);

// string lights: posts reach the ground at this depth; sway 0..1.5
export const Lights: React.FC<{t: number; sway: number; y0?: number; posts?: number[]}> = ({t, sway, y0 = -1050, posts = [-3000, -1800, -600, 600, 1800, 3000, 4200]}) => (
  <g>
    {posts.map((x) => <Shape key={x} d={rrectD(x - 14, y0 - 30, 28, -y0 + 30, 10)} c="#B5753F" rim={3} />)}
    {posts.slice(0, -1).map((x0, i) => {
      const x1 = posts[i + 1];
      const sag = 170 + sway * 30 * Math.sin(t * 5 + i);
      const sx = sway * 40 * Math.sin(t * 4.3 + i * 1.7);
      return (
        <g key={i}>
          <path d={`M ${x0} ${y0} Q ${(x0 + x1) / 2 + sx} ${y0 + sag * 2} ${x1} ${y0}`} stroke="#3B3355" strokeWidth={5} fill="none" />
          {Array.from({length: 12}).map((_, k) => {
            const u = (k + 0.5) / 12;
            const x = x0 + (x1 - x0) * u + sx * 2 * u * (1 - u) * 2;
            const y = y0 + sag * 4 * u * (1 - u);
            const swing = sway * 24 * Math.sin(t * 6 + k * 0.9 + i);
            const tw = 0.85 + 0.15 * Math.sin(t * 3 + k * 1.3 + i);
            const c = ['#FFD36B', '#F6B0B8', '#9FE0D4', '#FFF1C9'][(k + i) % 4];
            return (
              <g key={k} transform={`translate(${x} ${y}) rotate(${swing})`}>
                <circle cx={0} cy={28} r={90 * tw} fill="url(#cineBulb)" />
                <path d={rrectD(-7, 0, 14, 12, 4)} fill="#3B3355" />
                <path d={ellipseD(0, 28, 15, 19)} fill={c} />
                <path d={ellipseD(-4, 22, 4, 7)} fill="#FFFFFF" opacity={0.75} />
              </g>
            );
          })}
        </g>
      );
    })}
  </g>
);

export const BulbDefs: React.FC = () => (
  <defs>
    <radialGradient id="cineBulb">
      <stop offset="0" stopColor="#FFF4C4" stopOpacity={0.85} />
      <stop offset="0.3" stopColor="#FFD36B" stopOpacity={0.35} />
      <stop offset="1" stopColor="#FFB547" stopOpacity={0} />
    </radialGradient>
  </defs>
);

// Everything behind the action, far to near. `rays` puts god rays through the trees.
export const BackyardFar: React.FC<{t: number; sway: number; rays?: boolean; sunDisk?: boolean}> = ({t, sway, rays = true, sunDisk = true}) => (
  <>
    <BulbDefs />
    <Sky />
    {sunDisk ? <SunDisk /> : null}
    <Plane d={DEPTH.mountains} name="mtn" haze={0.38}><Mountains /></Plane>
    <Plane d={DEPTH.trees} name="trees"><Trees /></Plane>
    {rays ? <GodRays /> : null}
    <Ground />
    <GroundPatches />
    <Plane d={DEPTH.fence} name="fence"><Fence /></Plane>
    <Plane d={DEPTH.hedge} name="hedge"><Hedge /></Plane>
    <Tufts dMin={1200} dMax={2250} count={260} seed={7} xSpan={3500} />
    <Plane d={DEPTH.lights} name="lights"><Lights t={t} sway={sway} /></Plane>
    <Tufts dMin={-1400} dMax={1150} count={900} seed={1} />
  </>
);
