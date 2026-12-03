// Lighting rig: one sun (rim on the sun side, core shadow on the far side, long cast
// shadows), cool bounce fill, practical glows with falloff, god rays and dust motes.
import React, {useContext, useId} from 'react';
import {H, W, blurAt, project, scaleAt} from './camera';
import {PlaneScale, Sun, useStage} from './Stage';

// Filter defs for the rig — render once inside the Stage's <svg>.
export const LightDefs: React.FC<{rimW?: number; coreW?: number}> = ({rimW = 3.2, coreW = 16}) => {
  const {sun} = useStage();
  const [ux, uy] = sun.dir;
  return (
    <defs>
      <filter id="cineLit" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
        <feOffset in="SourceAlpha" dx={ux * rimW} dy={uy * rimW} result="ro" />
        <feComposite in="SourceAlpha" in2="ro" operator="out" result="rimA" />
        <feGaussianBlur in="rimA" stdDeviation={0.9} result="rimB" />
        <feFlood floodColor={sun.color} floodOpacity={Math.min(1, 0.95 * sun.intensity)} />
        <feComposite in2="rimB" operator="in" result="rim" />
        <feOffset in="SourceAlpha" dx={-ux * coreW} dy={-uy * coreW} result="co" />
        <feComposite in="SourceAlpha" in2="co" operator="out" result="coreA" />
        <feGaussianBlur in="coreA" stdDeviation={coreW * 0.45} result="coreB" />
        <feComposite in="coreB" in2="SourceAlpha" operator="in" result="coreC" />
        <feFlood floodColor={sun.fill} floodOpacity={0.42} />
        <feComposite in2="coreC" operator="in" result="core" />
        <feMerge>
          <feMergeNode in="SourceGraphic" />
          <feMergeNode in="core" />
          <feMergeNode in="rim" />
        </feMerge>
      </filter>
      <filter id="cineCast" x="-40%" y="-40%" width="180%" height="180%">
        <feFlood floodColor="#2A2660" />
        <feComposite in2="SourceAlpha" operator="in" />
        <feGaussianBlur stdDeviation={5} />
      </filter>
      <filter id="cineBloom" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation={18} />
      </filter>
    </defs>
  );
};

// Wrap a character / prop (drawn in world units, feet at y = 0) to light it: a thin (2–4 px on screen)
// rim on the sun-facing edges only (inside the silhouette, no halo) + a soft core shadow on the far side.
export const Lit: React.FC<{children: React.ReactNode; rimPx?: number; core?: number}> = ({children, rimPx = 3, core = 16}) => {
  const {sun} = useStage();
  const s = useContext(PlaneScale);
  const fid = 'lit' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const [ux, uy] = sun.dir;
  const rw = rimPx / s;
  return (
    <g>
      <defs>
        <filter id={fid} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
          <feOffset in="SourceAlpha" dx={ux * rw} dy={uy * rw} result="ro" />
          <feComposite in="SourceAlpha" in2="ro" operator="out" result="rimA" />
          <feGaussianBlur in="rimA" stdDeviation={0.45 / s} result="rimB" />
          <feFlood floodColor={sun.color} floodOpacity={Math.min(1, 0.95 * sun.intensity)} />
          <feComposite in2="rimB" operator="in" result="rim" />
          <feOffset in="SourceAlpha" dx={-ux * core} dy={-uy * core} result="co" />
          <feComposite in="SourceAlpha" in2="co" operator="out" result="coreA" />
          <feGaussianBlur in="coreA" stdDeviation={core * 0.45} result="coreB" />
          <feComposite in="coreB" in2="SourceAlpha" operator="in" result="coreC" />
          <feFlood floodColor={sun.fill} floodOpacity={0.4} />
          <feComposite in2="coreC" operator="in" result="core" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="core" />
            <feMergeNode in="rim" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#${fid})`}>{children}</g>
    </g>
  );
};

// Long golden-hour shadow: the silhouette flattened onto the ground, skewed away from the sun.
export const CastShadow: React.FC<{children: React.ReactNode; scale?: number}> = ({children, scale = 1}) => {
  const {sun} = useStage();
  const {kx, ky, o} = sun.shadow;
  return (
    <g opacity={o} transform={`matrix(1 0 ${-kx * scale} ${-ky * scale} 0 0)`} filter="url(#cineCast)">
      {children}
    </g>
  );
};

// Practical light (string bulbs, grill flame): soft additive glow with distance falloff.
export const Glow: React.FC<{x: number; y: number; d: number; r: number; color: string; o?: number}> = ({x, y, d, r, color, o = 0.5}) => {
  const {cam, id} = useStage();
  const p = project(cam, x, y, d);
  const gid = `${id}-glow-${Math.round(x)}-${Math.round(y)}-${Math.round(d)}`;
  return (
    <g style={{mixBlendMode: 'screen'}}>
      <defs>
        <radialGradient id={gid}>
          <stop offset="0" stopColor={color} stopOpacity={o} />
          <stop offset="0.35" stopColor={color} stopOpacity={o * 0.45} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={p.x} cy={p.y} r={r * p.s} fill={`url(#${gid})`} />
    </g>
  );
};

// Volumetric god rays from the sun through the trees (screen space, slow drift)
export const GodRays: React.FC<{n?: number; o?: number; len?: number; still?: boolean}> = ({n = 7, o = 0.14, len = 2600, still}) => {
  const {sun, t, id} = useStage();
  const base = Math.atan2(sun.dir[1], sun.dir[0]);
  return (
    <g style={{mixBlendMode: 'screen'}}>
      <defs>
        <linearGradient id={`${id}-ray`} gradientUnits="userSpaceOnUse" x1={sun.sx} y1={sun.sy} x2={sun.sx + Math.cos(base) * len} y2={sun.sy + Math.sin(base) * len}>
          <stop offset="0" stopColor={sun.color} stopOpacity={0.9} />
          <stop offset="0.5" stopColor={sun.color} stopOpacity={0.35} />
          <stop offset="1" stopColor={sun.color} stopOpacity={0} />
        </linearGradient>
        <filter id={`${id}-rayblur`} filterUnits="userSpaceOnUse" x={-600} y={-600} width={W + 1200} height={H + 1200}>
          <feGaussianBlur stdDeviation={22} />
        </filter>
      </defs>
      <g filter={`url(#${id}-rayblur)`} opacity={o * sun.intensity}>
        {Array.from({length: n}).map((_, i) => {
          const a = base + (i - (n - 1) / 2) * 0.11 + (still ? 0 : Math.sin(t * 0.3 + i * 1.7) * 0.012);
          const wdt = 0.018 + 0.02 * ((i * 37) % 5) / 5;
          const p1 = [sun.sx + Math.cos(a - wdt) * len, sun.sy + Math.sin(a - wdt) * len];
          const p2 = [sun.sx + Math.cos(a + wdt) * len, sun.sy + Math.sin(a + wdt) * len];
          const flick = still ? 0.75 : 0.6 + 0.4 * Math.sin(t * 0.7 + i * 2.3);
          return <path key={i} d={`M ${sun.sx} ${sun.sy} L ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} Z`} fill={`url(#${id}-ray)`} opacity={flick} />;
        })}
      </g>
    </g>
  );
};

// Sun disk + soft bloom (screen space)
export const SunDisk: React.FC<{r?: number}> = ({r = 70}) => {
  const {sun, id} = useStage();
  return (
    <g style={{mixBlendMode: 'screen'}}>
      <defs>
        <radialGradient id={`${id}-sun`}>
          <stop offset="0" stopColor="#FFF6DA" stopOpacity={1} />
          <stop offset="0.12" stopColor="#FFE7AE" stopOpacity={0.95} />
          <stop offset="0.35" stopColor={sun.color} stopOpacity={0.35} />
          <stop offset="1" stopColor={sun.color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={sun.sx} cy={sun.sy} r={r * 7} fill={`url(#${id}-sun)`} />
    </g>
  );
};

const rnd = (i: number) => {
  const x = Math.sin(i * 91.7 + 17.3) * 43758.5453;
  return x - Math.floor(x);
};

// Dust motes floating in sunlight: sparse 3D particles, DOF-blurred, slow drift.
export const Dust: React.FC<{n?: number; dMin?: number; dMax?: number; yMin?: number; yMax?: number; xSpan?: number}> = ({
  n = 90, dMin = -300, dMax = 900, yMin = -900, yMax = -60, xSpan = 900,
}) => {
  const {cam, sun, t, id} = useStage();
  return (
    <g style={{mixBlendMode: 'screen'}}>
      {Array.from({length: n}).map((_, i) => {
        const d = dMin + rnd(i) * (dMax - dMin);
        if (cam.D + d < 80) return null;
        const x = (rnd(i + 100) - 0.5) * 2 * xSpan * 2.4 + Math.sin(t * 0.25 + i) * 30; // world-fixed
        const y = yMin + ((rnd(i + 200) * (yMax - yMin) - t * 12 * (0.5 + rnd(i + 300))) % (yMax - yMin) + (yMax - yMin)) % (yMax - yMin);
        const p = project(cam, x, y, d);
        if (p.x < -50 || p.x > W + 50 || p.y < -50 || p.y > H + 50) return null;
        const b = Math.min(18, blurAt(cam, d));
        const r = Math.max(1.2, 2.2 * scaleAt(cam, d)) + b * 0.6;
        const tw = 0.5 + 0.5 * Math.sin(t * 1.3 + i * 2.1);
        return <circle key={i} cx={p.x} cy={p.y} r={r} fill="#FFF1C8" opacity={(0.25 + 0.45 * tw) * (1 / (1 + b * 0.15)) * sun.intensity} />;
      })}
    </g>
  );
};

export type {Sun};
