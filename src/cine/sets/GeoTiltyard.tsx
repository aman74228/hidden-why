// GeoTiltyard — Short #14's round sandy duelling ground at golden hour (flat geo v3 multiplane).
//   sky ∞ · layered hills 16000/10000/6500 · LEFT half "Japan": cherry tree, wooden gate, plain red banners ·
//   RIGHT half "Europe": stone tower, striped tent, plain blue pennants · rope fence ring · hay bale ·
//   petals always drifting, pennants always fluttering. No crests, no flags of real places, no lettering.
import React from 'react';
import {H, W, project, scaleAt} from '../camera';
import {Plane, Sun, useStage} from '../Stage';
import {Ground, GroundLook, GroundPatches, Tufts} from '../ground';
import {Dust, GodRays, Lit, SunDisk} from '../light';

const rnd = (i: number) => { const x = Math.sin(i * 61.7 + 3.3) * 43758.5453; return x - Math.floor(x); };

export const TILT_GROUND: GroundLook = {
  near: '#D9B27A', far: '#B9A46A', band: '#FFF0CC', bandO: 0.05,
  tuft: ['#6E8A44', '#7E9A4E', '#5E7A3C', '#8AA458'], flowers: ['#F6C6D2', '#FFF1E6', '#F2C14E'],
  patch: ['#C99E66', '#E6C892'],
};
export const TILT_SUN: Sun = {
  sx: 0.86 * W, sy: 0.4 * H, dir: [-0.82, 0.57], color: '#FFB45C', intensity: 1, fill: '#3A4F7A', sky: '#F6C08A',
  shadow: {kx: -0.85, ky: 0.26, o: 0.4},
};
const C = {
  wood: '#8E5735', woodLt: '#B97A48', woodDk: '#5E3A24', blossom: ['#F4B6C8', '#F8CAD6', '#EEA2BA', '#FFDDE6'], bark: '#4E3A34',
  stone: '#C9BBA2', stoneDk: '#A6987E', stoneLt: '#E4D8C0', red: '#C2423A', redDk: '#8E2E2A', blue: '#3E6AA8', blueDk: '#2C4E80', cream: '#F4EAD2',
  hay: '#E2B85E', hayDk: '#B88A3A', rope: '#C79A5A',
};

export const TiltSky: React.FC = () => {
  const {cam, id} = useStage();
  const hy = project(cam, 0, 0, 1e6).y;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-tsky`} gradientUnits="userSpaceOnUse" x1="0" y1={hy - 2300} x2="0" y2={hy + 30}>
          <stop offset="0" stopColor="#3A4F7A" />
          <stop offset="0.42" stopColor="#8A7096" />
          <stop offset="0.68" stopColor="#E0A098" />
          <stop offset="0.9" stopColor="#F5AE52" />
          <stop offset="1" stopColor="#FFD08A" />
        </linearGradient>
      </defs>
      <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={`url(#${id}-tsky)`} />
      {[[0.1, 0.55, 360], [0.55, 0.68, 300], [0.3, 0.8, 240], [0.78, 0.84, 200]].map(([x, k, w], i) => (
        <path key={i} d={`M ${x * W} ${hy - 2300 * (1 - k)} q ${w * 0.5} -18 ${w} 0 q -${w * 0.5} 14 -${w} 0 Z`} fill="#FFDDB8" opacity={0.35} />
      ))}
    </g>
  );
};
export const TiltHills: React.FC = () => (
  <>
    <Plane d={16000} name="th3" haze={0.5}>
      <rect x={-120000} y={-4} width={240000} height={12000} fill="#B88E7E" />
      {[-12000, -3000, 6000, 14000].map((x, i) => <path key={i} d={`M ${x - 7000} 0 Q ${x - 2000} ${-2600 - (i % 2) * 700} ${x} ${-2900 - (i % 2) * 600} Q ${x + 2500} ${-2300} ${x + 7500} 0 Z`} fill={i % 2 ? '#A88676' : '#B29080'} />)}
    </Plane>
    <Plane d={10000} name="th2" haze={0.36}>
      <rect x={-90000} y={-4} width={180000} height={9000} fill="#8E8A64" />
      {[-8000, -1500, 5000, 11000].map((x, i) => <path key={i} d={`M ${x - 5000} 0 Q ${x - 1500} ${-1500 - (i % 2) * 400} ${x} ${-1700 - (i % 2) * 300} Q ${x + 2000} ${-1300} ${x + 5200} 0 Z`} fill={i % 2 ? '#86825C' : '#7E7A56'} />)}
    </Plane>
    <Plane d={6500} name="th1" haze={0.24}>
      <rect x={-60000} y={-4} width={120000} height={6000} fill="#7A8250" />
      {[-6000, -1000, 4200, 9000].map((x, i) => <path key={i} d={`M ${x - 3600} 0 Q ${x - 1200} ${-800 - (i % 2) * 260} ${x} ${-900 - (i % 2) * 200} Q ${x + 1500} ${-700} ${x + 3800} 0 Z`} fill={i % 2 ? '#6E7848' : '#76804C'} />)}
    </Plane>
  </>
);

// ---------- Japan (left) ----------
export const CherryTree: React.FC<{t: number; s?: number}> = ({t, s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M -40 0 Q -30 -300 -60 -620 Q -20 -660 20 -620 Q 40 -320 50 0 Z" fill={C.bark} />
    <path d="M -40 -520 Q -200 -640 -360 -700 L -350 -680 Q -190 -610 -30 -480 Z" fill={C.bark} />
    <path d="M 20 -560 Q 200 -700 380 -720 L 372 -700 Q 200 -670 30 -520 Z" fill={C.bark} />
    {Array.from({length: 18}).map((_, i) => {
      const x = -460 + rnd(i) * 900, y = -900 + rnd(i + 7) * 330;
      const r = 120 + rnd(i + 13) * 90;
      return <ellipse key={i} cx={x + Math.sin(t * 0.7 + i) * 5} cy={y} rx={r} ry={r * 0.72} fill={C.blossom[i % 4]} />;
    })}
  </g>
);
export const WoodGate: React.FC = () => (
  <g>
    {[-260, 260].map((x) => <g key={x}><path d={`M ${x - 26} 0 L ${x - 22} -640 L ${x + 22} -640 L ${x + 26} 0 Z`} fill={C.wood} /><path d={`M ${x + 6} 0 L ${x + 8} -640 L ${x + 22} -640 L ${x + 26} 0 Z`} fill={C.woodLt} opacity={0.7} /></g>)}
    <path d="M -380 -660 L 380 -660 L 350 -700 L -350 -700 Z" fill={C.woodDk} />
    <path d="M -420 -700 Q 0 -760 420 -700 L 410 -730 Q 0 -790 -410 -730 Z" fill="#4A3A40" />
    <path d={`M -300 -560 L 300 -560 L 300 -530 L -300 -530 Z`} fill={C.wood} />
  </g>
);
// plain vertical banner on a pole (no lettering, no crest)
export const RedBanner: React.FC<{t: number; seed?: number}> = ({t, seed = 0}) => {
  const w = (k: number) => Math.sin(t * 3 + seed + k) * 10;
  return (
    <g>
      <path d="M -6 0 L -6 -760 L 6 -760 L 6 0 Z" fill={C.woodDk} />
      <path d="M 6 -720 L 110 -720" stroke={C.woodDk} strokeWidth={8} />
      <path d={`M 8 -716 L 108 -716 Q ${112 + w(0)} -560 ${110 + w(1)} -380 Q ${112 + w(2)} -300 ${108 + w(3)} -240 L 8 -240 Z`} fill={C.red} />
      <path d={`M 8 -716 L 30 -716 L 30 -240 L 8 -240 Z`} fill={C.redDk} opacity={0.6} />
    </g>
  );
};
// ---------- Europe (right) ----------
export const StoneTower: React.FC = () => (
  <g>
    <path d="M -260 0 L -230 -1200 L 230 -1200 L 260 0 Z" fill={C.stone} />
    <path d="M 120 0 L 110 -1200 L 230 -1200 L 260 0 Z" fill={C.stoneLt} opacity={0.6} />
    {Array.from({length: 7}).map((_, i) => <path key={i} d={`M ${-240 + i * 80} -1200 L ${-240 + i * 80} -1270 L ${-190 + i * 80} -1270 L ${-190 + i * 80} -1200 Z`} fill={C.stone} />)}
    {Array.from({length: 10}).map((_, r) => Array.from({length: 4}).map((__, c) => (
      <path key={`${r}-${c}`} d={`M ${-220 + c * 115 + (r % 2) * 55} ${-60 - r * 115} l 90 0`} stroke={C.stoneDk} strokeWidth={6} opacity={0.6} />
    )))}
    <path d="M -50 -760 Q 0 -840 50 -760 L 50 -640 L -50 -640 Z" fill="#3A3346" />
    <path d="M -70 0 L -70 -220 Q 0 -300 70 -220 L 70 0 Z" fill="#4A3A40" />
  </g>
);
export const StripedTent: React.FC<{t: number}> = ({t}) => (
  <g>
    <path d="M -420 0 L -380 -420 L 0 -720 L 380 -420 L 420 0 Z" fill={C.cream} />
    {[-3, -1, 1, 3].map((k) => <path key={k} d={`M ${k * 105 - 50} 0 L ${k * 95 * 0.95 - 46} -420 L 0 -720 L ${k * 95 * 0.95 + 46} -420 L ${k * 105 + 50} 0 Z`} fill={C.blue} opacity={0.92} />)}
    <path d="M -380 -420 Q 0 -360 380 -420 L 380 -390 Q 0 -330 -380 -390 Z" fill={C.blueDk} />
    <path d="M -90 0 L 0 -300 L 90 0 Z" fill="#2E2A3E" />
    <path d={`M 0 -720 L 0 -860`} stroke={C.woodDk} strokeWidth={10} />
    <path d={`M 4 -856 L ${120 + Math.sin(t * 5) * 14} ${-830 + Math.sin(t * 4) * 6} L 4 -800 Z`} fill={C.blue} />
  </g>
);
export const BluePennant: React.FC<{t: number; seed?: number}> = ({t, seed = 0}) => (
  <g>
    <path d="M -6 0 L -6 -680 L 6 -680 L 6 0 Z" fill={C.woodDk} />
    <path d={`M 6 -676 Q ${80 + Math.sin(t * 5 + seed) * 12} ${-650 + Math.sin(t * 4 + seed) * 8} ${170 + Math.sin(t * 6 + seed) * 16} ${-628 + Math.sin(t * 5 + seed) * 10} Q ${80 + Math.sin(t * 5 + seed + 1) * 10} ${-610} 6 -580 Z`} fill={C.blue} />
  </g>
);
// ---------- the ring ----------
export const HayBale: React.FC = () => (
  <g>
    <path d="M -170 0 L -170 -150 Q -170 -170 -150 -170 L 150 -170 Q 170 -170 170 -150 L 170 0 Z" fill={C.hay} />
    {[-110, -40, 30, 100].map((x) => <path key={x} d={`M ${x} -165 l 6 160`} stroke={C.hayDk} strokeWidth={5} opacity={0.6} />)}
    <path d="M -170 -60 L 170 -60" stroke={C.woodDk} strokeWidth={8} opacity={0.7} />
    <path d="M -170 -120 L 170 -120" stroke={C.woodDk} strokeWidth={8} opacity={0.7} />
  </g>
);
// rope fence posts around the ring (world circle around (0, dC), radius R)
export const RingFence: React.FC<{dC?: number; R?: number; near?: boolean}> = ({dC = 900, R = 1700, near = false}) => {
  const {cam} = useStage();
  const n = 28;
  const pts = Array.from({length: n}, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return {x: Math.cos(a) * R * 1.4, d: dC + Math.sin(a) * R, i};
  }).filter((p) => (near ? p.d < dC : p.d >= dC) && cam.D + p.d > 150);
  const pr = pts.map((p) => ({...p, a: project(cam, p.x, -120, p.d), b: project(cam, p.x, 0, p.d)})).sort((a, b) => a.a.x - b.a.x);
  return (
    <g>
      {pr.map((p, k) => (k ? <path key={`r${k}`} d={`M ${pr[k - 1].a.x} ${pr[k - 1].a.y} Q ${(pr[k - 1].a.x + p.a.x) / 2} ${(pr[k - 1].a.y + p.a.y) / 2 + 12 * p.a.s} ${p.a.x} ${p.a.y}`} stroke={C.rope} strokeWidth={Math.max(2, 8 * p.a.s)} fill="none" /> : null))}
      {pr.map((p, k) => <path key={k} d={`M ${p.b.x - 9 * p.b.s} ${p.b.y} L ${p.a.x - 7 * p.a.s} ${p.a.y - 10 * p.a.s} L ${p.a.x + 7 * p.a.s} ${p.a.y - 10 * p.a.s} L ${p.b.x + 9 * p.b.s} ${p.b.y} Z`} fill={C.wood} />)}
    </g>
  );
};
// petals drifting in 3D (world-fixed, slow fall + sway); `slow` < 1 slows them (S5)
export const Petals: React.FC<{n?: number; dMin?: number; dMax?: number; slow?: number}> = ({n = 70, dMin = -300, dMax = 2400, slow = 1}) => {
  const {cam, t} = useStage();
  const tt = t * slow;
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const d = dMin + rnd(i) * (dMax - dMin);
        if (cam.D + d < 100) return null;
        const x = cam.cx + (rnd(i + 31) - 0.5) * (cam.D + d) * 1.6 + Math.sin(tt * 0.8 + i) * 60 - ((tt * 40 * (0.6 + rnd(i + 9))) % 900) + 450;
        const span = 1400;
        const y = -1300 + ((rnd(i + 51) * span + tt * 70 * (0.5 + rnd(i + 3))) % span);
        const p = project(cam, x, y, d);
        if (p.x < -40 || p.x > W + 40 || p.y < -40 || p.y > H + 40) return null;
        const r = Math.max(2.5, 10 * p.s);
        return <ellipse key={i} cx={p.x} cy={p.y} rx={r} ry={r * 0.55} fill={C.blossom[i % 4]} opacity={0.9} transform={`rotate(${(tt * 90 + i * 40) % 360} ${p.x} ${p.y})`} />;
      })}
    </g>
  );
};

// everything behind the action
export const TiltFar: React.FC<{t: number}> = ({t}) => (
  <>
    <TiltSky />
    <SunDisk r={80} />
    <TiltHills />
    <Plane d={3800} name="tower"><g transform="translate(2300 0)"><Lit rimPx={2} core={10}><StoneTower /></Lit></g></Plane>
    <Plane d={3600} name="gate"><g transform="translate(-1500 0)"><Lit rimPx={2} core={10}><WoodGate /></Lit></g></Plane>
    <GodRays n={8} o={0.15} len={2600} />
    <TiltMid t={t} />
  </>
);
const TiltMid: React.FC<{t: number}> = ({t}) => (
  <>
    <Plane d={3000} name="cherry"><g transform="translate(-2400 0)"><Lit rimPx={2} core={10}><CherryTree t={t} s={1.3} /></Lit></g></Plane>
    <Plane d={2700} name="tent"><g transform="translate(1600 0)"><Lit rimPx={2} core={10}><StripedTent t={t} /></Lit></g></Plane>
    <Plane d={2500} name="banners">
      {[-2100, -1550, -950].map((x, i) => <g key={i} transform={`translate(${x} 0)`}><Lit rimPx={2} core={8}><RedBanner t={t} seed={i} /></Lit></g>)}
      {[900, 2600, 3200].map((x, i) => <g key={`p${i}`} transform={`translate(${x} 0)`}><Lit rimPx={2} core={8}><BluePennant t={t} seed={i * 2} /></Lit></g>)}
    </Plane>
  </>
);
export const TiltGround: React.FC = () => (
  <>
    <Ground dFar={9000} />
    <GroundPatches count={60} seed={21} />
    <RingFence />
    <Tufts dMin={-300} dMax={2600} count={180} seed={11} size={0.9} />
  </>
);
export const TiltDust: React.FC = () => <Dust n={45} dMin={-200} dMax={1600} />;
export {C as TILT_C, scaleAt};
