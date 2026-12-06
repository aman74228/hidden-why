// The backyard as a multiplane set: every layer at a real depth (1 unit = 100 px).
//   sky ∞ · mountains 60 · trees 40 · fence 26 · hedge 23 · string lights 11 · table 4.2 · grill 2.3 · subject 0 · foreground < 0
import React, {createContext, useContext} from 'react';
import {H, W, project} from '../camera';
import {Plane, useStage} from '../Stage';
import {Ground, GroundPatches, Tufts} from '../ground';
import {GodRays, SunDisk} from '../light';
import {Shape, circleD, ellipseD, mix, rrectD} from '../../flatgeo/style';

export const DEPTH = {mountains: 6000, trees: 4000, fence: 2600, hedge: 2300, lights: 1100, table: 420, grill: 230, vik: 180, nik: 0};
export const POS = {table: -640, grill: 1000, vik: 760, nik: 0};

// Set palette (art-directed per time of day). Defaults = the approved v3 golden hour, so existing
// Shorts are unchanged; Short #11 provides NIGHT via <SetLookCtx.Provider>.
export type SetLook = {
  sky: string[]; // 5 stops, top -> horizon
  cloud: string; cloudO: number;
  mtn: [string, string]; mtnShade: string; mtnShadeO: number; snow: string;
  trees: [string, string, string]; treeTrunk: string; treeLight: string; treeLightK: number; treeBase: string;
  fence: string; hedge: string; hedgeShade: string; flowers: [string, string, string];
  post: string; wire: string;
  stars?: number; // count of stars in the sky (night)
};
export const GOLDEN: SetLook = {
  sky: ['#4C5A9E', '#B98CA4', '#F2A77E', '#FFCB86', '#FFE2A8'],
  cloud: '#FFE6C4', cloudO: 0.5,
  mtn: ['#6E78AE', '#7680B4'], mtnShade: '#4A4F8E', mtnShadeO: 0.35, snow: '#FBEFE0',
  trees: ['#3F7468', '#4B8070', '#56886F'], treeTrunk: '#4A3E5E', treeLight: '#FFD39A', treeLightK: 0.18, treeBase: '#3F7468',
  fence: '#D89C63', hedge: '#5E9A5C', hedgeShade: '#4C8456', flowers: ['#F28AA0', '#FFD36B', '#F6F1E6'],
  post: '#B5753F', wire: '#3B3355',
};
// Night: indigo-teal sky (never black), cool moonlit tops, warm string lights carry the key.
export const NIGHT: SetLook = {
  sky: ['#1E2350', '#242E60', '#2C3B6C', '#334675', '#3A4F7A'],
  cloud: '#5A6CA8', cloudO: 0, // no flat pill clouds at night
  mtn: ['#2C3A72', '#33427A'], mtnShade: '#161C4A', mtnShadeO: 0.45, snow: '#B9C8EC',
  trees: ['#1B3C4E', '#20465A', '#264E5C'], treeTrunk: '#1C1E44', treeLight: '#9FB8E8', treeLightK: 0.16, treeBase: '#1B3C4E',
  fence: '#8A6A64', hedge: '#2C5652', hedgeShade: '#1E4044', flowers: ['#B8708A', '#E0B860', '#C8CCE0'],
  post: '#6E4A3A', wire: '#1E1A3C', stars: 140,
};
export const SetLookCtx = createContext<SetLook>(GOLDEN);
const useLook = () => useContext(SetLookCtx);

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const Sky: React.FC = () => {
  const {cam, id} = useStage();
  const L = useLook();
  const hy = project(cam, 0, 0, 1e6).y; // horizon
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sky`} gradientUnits="userSpaceOnUse" x1="0" y1={hy - 2200} x2="0" y2={hy + 50}>
          <stop offset="0" stopColor={L.sky[0]} />
          <stop offset="0.38" stopColor={L.sky[1]} />
          <stop offset="0.66" stopColor={L.sky[2]} />
          <stop offset="0.88" stopColor={L.sky[3]} />
          <stop offset="1" stopColor={L.sky[4]} />
        </linearGradient>
      </defs>
      <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={`url(#${id}-sky)`} />
      {L.stars ? (
        <g>
          {Array.from({length: L.stars}).map((_, i) => {
            const x = ((rnd(i + 900) * 1.6 - 0.3) * W - cam.cx * 0.004 + W * 2) % (W * 1.6) - W * 0.3;
            const y = hy - 2400 + rnd(i + 950) * 2300;
            const r = 1.2 + rnd(i + 990) * 2.6;
            return <circle key={i} cx={x} cy={y} r={r} fill={i % 7 ? '#EAF0FF' : '#FFE9B8'} opacity={0.35 + 0.55 * rnd(i + 1030)} />;
          })}
        </g>
      ) : null}
      {/* soft cloud bands, far away */}
      {L.cloudO <= 0 ? null : [[-0.25, -900, 1.2], [0.55, -1250, 1], [0.95, -700, 0.8]].map(([fx, dy, s], i) => (
        <g key={i} transform={`translate(${W * fx - cam.cx * 0.01} ${hy + dy}) scale(${s})`} opacity={L.cloudO}>
          <path d={rrectD(-260, -26, 520, 52, 26)} fill={L.cloud} />
          <path d={ellipseD(-40, -40, 120, 46)} fill={L.cloud} />
        </g>
      ))}
    </g>
  );
};

export const Mountains: React.FC = () => {
  const L = useLook();
  return (
  <g>
    {[[-7000, 3000], [-4200, 3700], [-1500, 3200], [1300, 4000], [4100, 3300], [6800, 3600], [9400, 3100]].map(([x, h], i) => (
      <g key={i}>
        <path d={`M ${x - h * 1.4} 0 Q ${x - h * 0.35} ${-h * 0.75} ${x} ${-h} Q ${x + h * 0.35} ${-h * 0.75} ${x + h * 1.4} 0 Z`} fill={i % 2 ? L.mtn[1] : L.mtn[0]} />
        <path d={`M ${x} ${-h} Q ${x + h * 0.35} ${-h * 0.75} ${x + h * 1.4} 0 L ${x + h * 0.1} 0 Z`} fill={L.mtnShade} opacity={L.mtnShadeO} />
        <path d={`M ${x - h * 0.28} ${-h * 0.8} Q ${x - h * 0.1} ${-h * 0.98} ${x} ${-h} Q ${x + h * 0.1} ${-h * 0.98} ${x + h * 0.28} ${-h * 0.8} Q ${x} ${-h * 0.72} ${x - h * 0.28} ${-h * 0.8} Z`} fill={L.snow} />
      </g>
    ))}
    <rect x={-12000} y={-2} width={24000} height={3000} fill={L.mtn[0]} />
  </g>
  );
};

export const Trees: React.FC = () => {
  const L = useLook();
  return (
  <g>
    {Array.from({length: 30}).map((_, i) => {
      const x = -10000 + i * 700 + rnd(i) * 300;
      const s = 0.8 + rnd(i + 50) * 0.5;
      const c = L.trees[i % 3];
      return (
        <g key={i} transform={`translate(${x} 0) scale(${s})`}>
          <path d={rrectD(-40, -700, 80, 720, 30)} fill={L.treeTrunk} />
          <path d={circleD(0, -1150, 480)} fill={c} />
          <path d={circleD(-330, -880, 340)} fill={c} />
          <path d={circleD(340, -900, 360)} fill={c} />
          <path d={circleD(-140, -1380, 300)} fill={mix(c, L.treeLight, L.treeLightK)} />
        </g>
      );
    })}
    <rect x={-12000} y={-500} width={24000} height={3000} fill={L.treeBase} />
  </g>
  );
};

export const Fence: React.FC = () => {
  const L = useLook();
  return (
  <g>
    {Array.from({length: 140}).map((_, i) => {
      const x = -7000 + i * 100;
      return <Shape key={i} d={`M ${x + 8} 0 L ${x + 8} -300 Q ${x + 46} -345 ${x + 84} -300 L ${x + 84} 0 Z`} c={L.fence} rim={2} />;
    })}
    <path d={rrectD(-7000, -230, 14000, 20, 8)} fill={mix(L.fence, '#24205A', 0.25)} />
    <path d={rrectD(-7000, -90, 14000, 20, 8)} fill={mix(L.fence, '#24205A', 0.25)} />
  </g>
  );
};

export const Hedge: React.FC = () => {
  const L = useLook();
  return (
  <g>
    {Array.from({length: 70}).map((_, i) => {
      const x = -6500 + i * 190 + rnd(i + 9) * 70;
      const r = 150 + rnd(i + 3) * 70;
      return (
        <g key={i}>
          <Shape d={circleD(x, -r * 0.75, r)} c={L.hedge} rim={4} />
          <path d={circleD(x + r * 0.3, -r * 0.45, r * 0.7)} fill={L.hedgeShade} opacity={0.6} />
          {rnd(i + 77) > 0.5 ? (
            <g>
              <path d={circleD(x - 40, -r * 1.1, 16)} fill={L.flowers[0]} />
              <path d={circleD(x + 30, -r * 0.8, 14)} fill={L.flowers[1]} />
              <path d={circleD(x + 60, -r * 1.2, 13)} fill={L.flowers[2]} />
            </g>
          ) : null}
        </g>
      );
    })}
  </g>
  );
};

// string lights: posts reach the ground at this depth; sway 0..1.5
// pull: world-px drift of the wires/bulbs (posts stay put), e.g. toward the falling Moon; dim 0..1 bulb brightness
export const Lights: React.FC<{t: number; sway: number; y0?: number; posts?: number[]; glow?: number; pull?: [number, number]; dim?: number}> = ({t, sway, y0 = -1050, posts = [-3000, -1800, -600, 600, 1800, 3000, 4200], glow = 1, pull = [0, 0], dim = 1}) => {
  const L = useLook();
  return (
  <g>
    {posts.map((x) => <Shape key={x} d={rrectD(x - 14, y0 - 30, 28, -y0 + 30, 10)} c={L.post} rim={3} />)}
    {posts.slice(0, -1).map((x0, i) => {
      const x1 = posts[i + 1];
      const sag = 170 + sway * 30 * Math.sin(t * 5 + i);
      const sx = sway * 40 * Math.sin(t * 4.3 + i * 1.7);
      return (
        <g key={i}>
          <path d={`M ${x0} ${y0} Q ${(x0 + x1) / 2 + sx + pull[0] * 2} ${y0 + sag * 2 + pull[1] * 2} ${x1} ${y0}`} stroke={L.wire} strokeWidth={5} fill="none" />
          {Array.from({length: 12}).map((_, k) => {
            const u = (k + 0.5) / 12;
            const x = x0 + (x1 - x0) * u + (sx + pull[0]) * 2 * u * (1 - u) * 2;
            const y = y0 + (sag + pull[1]) * 4 * u * (1 - u);
            const swing = sway * 24 * Math.sin(t * 6 + k * 0.9 + i);
            const tw = 0.85 + 0.15 * Math.sin(t * 3 + k * 1.3 + i);
            const c = ['#FFD36B', '#F6B0B8', '#9FE0D4', '#FFF1C9'][(k + i) % 4];
            return (
              <g key={k} transform={`translate(${x} ${y}) rotate(${swing})`}>
                <circle cx={0} cy={28} r={90 * tw * glow} fill="url(#cineBulb)" opacity={dim} />
                <path d={rrectD(-7, 0, 14, 12, 4)} fill={L.wire} />
                <path d={ellipseD(0, 28, 15, 19)} fill={c} opacity={0.4 + 0.6 * dim} />
                <path d={ellipseD(-4, 22, 4, 7)} fill="#FFFFFF" opacity={0.75} />
              </g>
            );
          })}
        </g>
      );
    })}
  </g>
  );
};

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
