// GeoGiza — Short #12's golden-hour Giza set (flat geo v3 multiplane).
//   sky ∞ (indigo-teal → dusty rose → saffron, low sun at frame right) · three pyramids 90 · dunes 64 · Nile 52 ·
//   palms 36 · quarry face 26 · work area 0–12 · foreground sand grains < 0
// Reuses the ancient strand's Dunes / Palms / SAND (import only; Workshop.tsx is read-only).
import React from 'react';
import {H, W, project} from '../camera';
import {Plane, useStage} from '../Stage';
import {Ground, Tufts} from '../ground';
import {Dust, GodRays, Lit, SunDisk} from '../light';
import {Dunes, Palms, SAND} from './Workshop';
import {ClayJar, Lever, Nile, NileBoat, Pyramid, QuarryFace, BlockStack, RopeCoil} from '../props12';
import {DEPTH12, HERO, POS12} from '../scenes/plan12';

export {SAND};
const rnd = (i: number) => { const x = Math.sin(i * 57.3 + 9.1) * 43758.5453; return x - Math.floor(x); };

export const GizaSky: React.FC = () => {
  const {cam, id} = useStage();
  const hy = project(cam, 0, 0, 1e6).y;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-gsky`} gradientUnits="userSpaceOnUse" x1="0" y1={hy - 2300} x2="0" y2={hy + 30}>
          <stop offset="0" stopColor="#3A4F7A" />
          <stop offset="0.38" stopColor="#7E6C92" />
          <stop offset="0.62" stopColor="#D69A9A" />
          <stop offset="0.86" stopColor="#F2A33A" />
          <stop offset="1" stopColor="#FFC877" />
        </linearGradient>
      </defs>
      <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={`url(#${id}-gsky)`} />
      {/* thin warm cloud streaks */}
      {[[0.15, 0.55, 380], [0.62, 0.7, 300], [0.4, 0.82, 260]].map(([x, k, w], i) => (
        <path key={i} d={`M ${x * W} ${hy - 2300 * (1 - k)} q ${w * 0.5} -18 ${w} 0 q -${w * 0.5} 14 -${w} 0 Z`} fill="#FFD9B0" opacity={0.35} />
      ))}
    </g>
  );
};

// the three Giza pyramids (Khufu = hero, largest; Khafre; Menkaure). Hero can be the unfinished stepped top.
export const GizaPyramids: React.FC<{unfinished?: boolean}> = ({unfinished}) => (
  <g>
    <rect x={-60000} y={-2} width={120000} height={6000} fill="#E7B47A" />
    <g transform={`translate(${HERO.x - HERO.h * 2.55} 0)`}><Pyramid h={HERO.h * 0.62} sx={0.8} casing={false} /></g>
    <g transform={`translate(${HERO.x - HERO.h * 1.6} 0)`}><Pyramid h={HERO.h * 0.9} sx={0.8} casing={false} /></g>
    <g transform={`translate(${HERO.x} 0)`}><Pyramid h={HERO.h} sx={HERO.sx} casing unfinished={unfinished} steps={12} /></g>
    {/* soft haze band at the pyramid feet */}
    <rect x={-60000} y={-HERO.h * 0.12} width={120000} height={HERO.h * 0.12} fill="#FFD9A6" opacity={0.35} />
  </g>
);

// sand ripples + sledge tracks on the ground (projected world lines)
export const SandRipples: React.FC<{dMin?: number; dMax?: number; n?: number; seed?: number}> = ({dMin = -200, dMax = 2600, n = 60, seed = 0}) => {
  const {cam} = useStage();
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const d = dMin + (dMax - dMin) * Math.pow(rnd(i + seed), 1.4);
    if (cam.D + d < 120) continue;
    const x = cam.cx + (rnd(i + 40 + seed) - 0.5) * (cam.D + d) * 1.6;
    const w = 160 + rnd(i + 80) * 260;
    const a = project(cam, x - w / 2, 0, d), b = project(cam, x + w / 2, 0, d);
    if (a.y > H + 20 || a.y < -20) continue;
    const s = a.s;
    out.push(<path key={i} d={`M ${a.x} ${a.y} q ${(b.x - a.x) / 2} ${-6 * s} ${b.x - a.x} 0`} stroke="#F6D8A2" strokeWidth={Math.max(1.5, 5 * s)} fill="none" opacity={0.55} />);
    out.push(<path key={`s${i}`} d={`M ${a.x} ${a.y + 3 * s} q ${(b.x - a.x) / 2} ${-6 * s} ${b.x - a.x} 0`} stroke="#B8854E" strokeWidth={Math.max(1, 3 * s)} fill="none" opacity={0.35} />);
  }
  return <g>{out}</g>;
};
export const SledgeTracks: React.FC<{x: number; d0: number; d1: number; gap?: number; dx?: number}> = ({x, d0, d1, gap = 520, dx = 0}) => {
  const {cam} = useStage();
  const quad = (xx: number) => {
    const w = 34;
    const a = project(cam, xx - w, 0, d0), b = project(cam, xx + w, 0, d0), c = project(cam, xx + dx + w, 0, d1), e = project(cam, xx + dx - w, 0, d1);
    return `M ${a.x} ${a.y} L ${b.x} ${b.y} L ${c.x} ${c.y} L ${e.x} ${e.y} Z`;
  };
  return (
    <g opacity={0.5}>
      <path d={quad(x - gap / 2)} fill="#B07E48" />
      <path d={quad(x + gap / 2)} fill="#B07E48" />
    </g>
  );
};

// screen-space foreground grains: soft, out-of-focus pebbles and sand along the bottom edge
export const FgGrainsScreen: React.FC<{side?: 'L' | 'R' | 'both'; n?: number; y0?: number; id: string}> = ({side = 'both', n = 26, y0 = 0.93, id}) => (
  <g>
    <defs><filter id={`${id}-fg`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={7} /></filter></defs>
    <g filter={`url(#${id}-fg)`}>
      {Array.from({length: n}).map((_, i) => {
        const u = rnd(i + 300);
        const x = side === 'L' ? u * 0.38 * W : side === 'R' ? W - u * 0.38 * W : u * W;
        const y = y0 * H + rnd(i + 500) * (1 - y0) * H + 20;
        const r = 14 + rnd(i + 700) * 40;
        return <ellipse key={i} cx={x} cy={y} rx={r * 1.3} ry={r} fill={i % 3 ? '#D9A566' : '#B9844C'} opacity={0.85} />;
      })}
    </g>
  </g>
);

// the far + mid layers every exterior shot shares
export const GizaFar: React.FC<{t: number; unfinished?: boolean; rays?: number; boat?: boolean; quarry?: boolean}> = ({t, unfinished, rays = 0.16, boat = true, quarry = true}) => (
  <>
    <GizaSky />
    <SunDisk r={80} />
    <Plane d={DEPTH12.pyr} name="pyr" haze={0.32}><GizaPyramids unfinished={unfinished} /></Plane>
    <Plane d={DEPTH12.dunes} name="dunes" haze={0.22}><Dunes /></Plane>
    <Plane d={POS12.nile.d} name="nile" haze={0.18}>
      <Nile t={t} />
      {boat ? <g transform={`translate(${POS12.boat.x} 30)`}><NileBoat t={t} /></g> : null}
    </Plane>
    <GodRays n={8} o={rays} len={2600} />
  </>
);
export const GizaGround: React.FC<{t: number; quarry?: boolean; tracks?: boolean; ripples?: boolean}> = ({t, quarry = true, tracks = true, ripples = true}) => (
  <>
    <Ground look={SAND} dFar={9000} />
    <Plane d={DEPTH12.palms} name="palms"><Palms t={t} /></Plane>
    {quarry ? (
      <Plane d={POS12.quarry.d} name="quarry">
        <g transform={`translate(${POS12.quarry.x} 0)`}><Lit rimPx={2} core={10}><QuarryFace /></Lit></g>
        <g transform={`translate(${POS12.stack.x - 300} 0)`}><Lit rimPx={2} core={8}><BlockStack rows={4} bw={150} grow={1} /></Lit></g>
      </Plane>
    ) : null}
    {ripples ? <SandRipples /> : null}
    {tracks ? <SledgeTracks x={POS12.sledge.x} d0={POS12.sledge.d + 60} d1={POS12.quarry.d - 200} dx={-900} /> : null}
    <Tufts dMin={400} dMax={2400} count={120} seed={4} look={SAND} size={0.7} />
  </>
);

// near-layer dressing: rope coils, water jars, timber levers (each placed in world x/d)
export const NearProps: React.FC<{items: {k: 'rope' | 'jar' | 'jar2' | 'lever'; x: number; d: number; s?: number; a?: number}[]}> = ({items}) => (
  <>
    {[...items].sort((a, b) => b.d - a.d).map((it, i) => (
      <Plane key={i} d={it.d} name={`np${i}`}>
        <g transform={`translate(${it.x} 0) scale(${it.s ?? 1})`}>
          <Lit rimPx={2} core={8}>
            {it.k === 'rope' ? <RopeCoil r={90} /> : it.k === 'jar' ? <ClayJar h={160} /> : it.k === 'jar2' ? <ClayJar h={120} c="#C77D48" tilt={-4} /> : <g transform="translate(0 -8)"><Lever len={620} ang={it.a ?? -8} /></g>}
          </Lit>
        </g>
      </Plane>
    ))}
  </>
);

export const GizaDust: React.FC = () => <Dust n={50} dMin={100} dMax={1600} />;
