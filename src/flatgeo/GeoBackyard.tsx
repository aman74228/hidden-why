// Flat-geometric backyard at golden hour: 6 parallax layers, haze on the far ones.
import React from 'react';
import type {Cam} from '../pegdoll/motion';
import {SHADOW, Shape, circleD, ellipseD, mix, rrectD} from './style';

export const W = 1080;
export const H = 1920;

export const Layer: React.FC<{cam: Cam; p: number; children: React.ReactNode}> = ({cam, p, children}) => {
  const z = Math.pow(cam.z, p);
  return <g transform={`translate(${W / 2} ${H * 0.5}) scale(${z}) translate(${-cam.x * p} ${-cam.y * p})`}>{children}</g>;
};

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const HAZE = '#FFD9A0';

const Sky: React.FC<{cam: Cam}> = ({cam}) => (
  <g>
    <defs>
      <linearGradient id="fgSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5E6FB0" />
        <stop offset="0.4" stopColor="#E7987C" />
        <stop offset="0.72" stopColor="#FFC27A" />
        <stop offset="1" stopColor="#FFE3A8" />
      </linearGradient>
      <radialGradient id="fgSun">
        <stop offset="0" stopColor="#FFF6D6" stopOpacity={1} />
        <stop offset="0.2" stopColor="#FFE6A6" stopOpacity={0.9} />
        <stop offset="1" stopColor="#FFC870" stopOpacity={0} />
      </radialGradient>
      <radialGradient id="fgBulb">
        <stop offset="0" stopColor="#FFF4C4" stopOpacity={0.9} />
        <stop offset="0.4" stopColor="#FFD36B" stopOpacity={0.4} />
        <stop offset="1" stopColor="#FFB547" stopOpacity={0} />
      </radialGradient>
      <linearGradient id="fgLawn" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#A9CF63" />
        <stop offset="0.3" stopColor="#8CBD55" />
        <stop offset="1" stopColor="#5D9550" />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#fgSky)" />
    <Layer cam={cam} p={0.06}>
      <circle cx={-260} cy={-520} r={620} fill="url(#fgSun)" />
      <circle cx={-260} cy={-520} r={105} fill="#FFF2C8" />
      {[[-800, -1300, 1.2], [450, -1500, 1], [1300, -1180, 1.1], [-1700, -1550, 0.9]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`} opacity={0.8}>
          <path d={rrectD(-200, -30, 400, 60, 30)} fill="#FFE8C6" />
          <path d={circleD(-60, -40, 60)} fill="#FFE8C6" />
          <path d={circleD(50, -55, 78)} fill="#FFE8C6" />
        </g>
      ))}
    </Layer>
  </g>
);

const Mountains: React.FC = () => (
  <g>
    {[[-2400, 560], [-1300, 620], [-200, 540], [900, 640], [2000, 580], [3000, 600]].map(([x, h], i) => (
      <g key={i}>
        <path d={`M ${x - h} -380 Q ${x - h * 0.3} ${-380 - h * 0.7} ${x} ${-380 - h} Q ${x + h * 0.3} ${-380 - h * 0.7} ${x + h} -380 Z`} fill={mix('#7E86B8', HAZE, 0.25 + 0.1 * (i % 2))} />
        <path d={`M ${x - h * 0.22} ${-380 - h * 0.8} Q ${x - h * 0.1} ${-380 - h * 0.97} ${x} ${-380 - h} Q ${x + h * 0.1} ${-380 - h * 0.97} ${x + h * 0.22} ${-380 - h * 0.8} Q ${x} ${-380 - h * 0.74} ${x - h * 0.22} ${-380 - h * 0.8} Z`} fill="#FBEFE0" opacity={0.85} />
      </g>
    ))}
    <rect x={-5000} y={-400} width={10000} height={1400} fill={mix('#7E86B8', HAZE, 0.3)} />
  </g>
);

const FarTrees: React.FC = () => (
  <g>
    {Array.from({length: 24}).map((_, i) => {
      const x = -3400 + i * 290 + rnd(i) * 120;
      const s = 0.55 + rnd(i + 50) * 0.35;
      const c = mix(i % 2 ? '#4E8577' : '#5C917A', HAZE, 0.32);
      return (
        <g key={i} transform={`translate(${x} -360) scale(${s})`}>
          <path d={rrectD(-14, -220, 28, 240, 10)} fill={mix('#5A4A6E', HAZE, 0.35)} />
          <path d={circleD(0, -310, 150)} fill={c} />
          <path d={circleD(-95, -230, 100)} fill={c} />
          <path d={circleD(100, -240, 105)} fill={c} />
        </g>
      );
    })}
    <rect x={-5000} y={-380} width={10000} height={1400} fill={mix('#4E8577', HAZE, 0.32)} />
  </g>
);

const Hedge: React.FC = () => (
  <g>
    {Array.from({length: 80}).map((_, i) => {
      const x = -4000 + i * 100;
      return <Shape key={i} d={rrectD(x + 8, -600, 76, 320, 38)} c="#D89C63" rim={0} />;
    })}
    <path d={rrectD(-4000, -520, 8000, 18, 9)} fill={mix('#D89C63', SHADOW, 0.2)} />
    {Array.from({length: 48}).map((_, i) => {
      const x = -4000 + i * 170 + rnd(i + 9) * 60;
      const r = 110 + rnd(i + 3) * 50;
      return (
        <g key={i}>
          <Shape d={circleD(x, -360 - r * 0.2, r)} c="#5E9A5C" rim={3} />
          {rnd(i + 77) > 0.55 ? (
            <g>
              <path d={circleD(x - 30, -420, 13)} fill="#F28AA0" />
              <path d={circleD(x + 22, -380, 11)} fill="#FFD36B" />
              <path d={circleD(x + 52, -440, 10)} fill="#F6F1E6" />
            </g>
          ) : null}
        </g>
      );
    })}
    <rect x={-4000} y={-360} width={8000} height={1200} fill="#4E8A57" />
  </g>
);

// string lights: catenaries between posts; sway (deg-ish) swings each bulb
export const StringLights: React.FC<{t: number; sway: number}> = ({t, sway}) => {
  const posts = [-2100, -1300, -500, 300, 1100, 1900, 2700];
  return (
    <g>
      {posts.map((x) => <Shape key={x} d={rrectD(x - 10, -900, 20, 620, 8)} c="#B5753F" rim={2} />)}
      {posts.slice(0, -1).map((x0, i) => {
        const x1 = posts[i + 1];
        const y0 = -880;
        const sag = 130 + sway * 25 * Math.sin(t * 5 + i);
        const sx = sway * 30 * Math.sin(t * 4.3 + i * 1.7);
        return (
          <g key={i}>
            <path d={`M ${x0} ${y0} Q ${(x0 + x1) / 2 + sx} ${y0 + sag * 2} ${x1} ${y0}`} stroke="#3B3355" strokeWidth={4} fill="none" />
            {Array.from({length: 11}).map((_, k) => {
              const u = (k + 0.5) / 11;
              const x = x0 + (x1 - x0) * u + sx * 4 * u * (1 - u) * 2 * 0.5;
              const y = y0 + sag * 4 * u * (1 - u);
              const swing = sway * 22 * Math.sin(t * 6 + k * 0.9 + i);
              const tw = 0.8 + 0.2 * Math.sin(t * 3 + k * 1.3 + i);
              const c = ['#FFD36B', '#F28AA0', '#8FD3C8', '#FFF1C9'][(k + i) % 4];
              return (
                <g key={k} transform={`translate(${x} ${y}) rotate(${swing})`}>
                  <circle cx={0} cy={22} r={46 * tw} fill="url(#fgBulb)" />
                  <path d={rrectD(-5, 0, 10, 9, 3)} fill="#3B3355" />
                  <path d={ellipseD(0, 22, 11, 14)} fill={c} />
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

const Lawn: React.FC = () => (
  <g>
    <rect x={-4000} y={-340} width={8000} height={3000} fill="url(#fgLawn)" />
    <ellipse cx={-200} cy={-100} rx={1600} ry={320} fill="#FFE2A0" opacity={0.18} />
    {Array.from({length: 130}).map((_, i) => {
      const x = -3200 + rnd(i + 200) * 6400;
      const y = -320 + rnd(i + 400) * 900;
      const s = 0.6 + (y + 320) / 900;
      return (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`} fill={i % 2 ? '#6FA650' : '#7DB257'}>
          <path d="M -12 0 Q -14 -26 -18 -34 Q -6 -22 -4 0 Z" />
          <path d="M -4 0 Q 0 -34 2 -44 Q 8 -26 6 0 Z" />
          <path d="M 6 0 Q 14 -22 20 -28 Q 14 -14 14 0 Z" />
        </g>
      );
    })}
  </g>
);

export const Foreground: React.FC = () => (
  <g>
    {Array.from({length: 26}).map((_, i) => {
      const x = -3000 + i * 240 + rnd(i + 600) * 100;
      const y = 250 + rnd(i + 700) * 120;
      return (
        <g key={i} transform={`translate(${x} ${y}) scale(2.4)`} fill={i % 2 ? '#4E8445' : '#5C9A4C'}>
          <path d="M -12 0 Q -14 -26 -18 -34 Q -6 -22 -4 0 Z" />
          <path d="M -4 0 Q 0 -34 2 -44 Q 8 -26 6 0 Z" />
          <path d="M 6 0 Q 14 -22 20 -28 Q 14 -14 14 0 Z" />
          {rnd(i + 800) > 0.6 ? <path d={circleD(2, -46, 6)} fill={rnd(i) > 0.5 ? '#F6F1E6' : '#FFD36B'} /> : null}
        </g>
      );
    })}
  </g>
);

export const GeoBackyardBack: React.FC<{cam: Cam; t: number; sway: number}> = ({cam, t, sway}) => (
  <>
    <Sky cam={cam} />
    <Layer cam={cam} p={0.15}><Mountains /></Layer>
    <Layer cam={cam} p={0.3}><FarTrees /></Layer>
    <rect width={W} height={H} fill={HAZE} opacity={0.08} />
    <Layer cam={cam} p={0.55}><Hedge /></Layer>
    <Layer cam={cam} p={0.7}><StringLights t={t} sway={sway} /></Layer>
    <Layer cam={cam} p={1}><Lawn /></Layer>
  </>
);
