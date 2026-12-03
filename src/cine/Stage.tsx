// Stage + Plane: render world content at a depth through the multiplane camera,
// with depth-of-field blur and aerial perspective computed from the depth.
import React, {createContext, useContext} from 'react';
import {Cam3, H, W, blurAt, hazeAt, project, scaleAt} from './camera';

export type Sun = {
  sx: number; // sun position on screen (px) — for rays / flare / sheen
  sy: number;
  dir: [number, number]; // direction the light travels (screen space, normalised)
  color: string; // key colour, golden hour ~#FFB45C
  intensity: number; // 0..1.5
  fill: string; // bounce / fill on the shadow side (cool indigo-teal)
  sky: string; // horizon colour for aerial perspective
  shadow: {kx: number; ky: number; o: number}; // cast shadow skew/length/opacity on the ground
};

type Ctx = {cam: Cam3; sun: Sun; t: number; id: string};
const StageCtx = createContext<Ctx | null>(null);
// on-screen scale of the plane being drawn (lets lights size effects in screen px)
export const PlaneScale = createContext(1);
export const useStage = () => {
  const c = useContext(StageCtx);
  if (!c) throw new Error('useStage outside <Stage>');
  return c;
};

export const Stage: React.FC<{cam: Cam3; sun: Sun; t: number; id?: string; children: React.ReactNode}> = ({cam, sun, t, id = 'st', children}) => (
  <StageCtx.Provider value={{cam, sun, t, id}}>{children}</StageCtx.Provider>
);

const hexRgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);

// one filter per plane: DOF blur + aerial haze toward the sky colour (lighter, lower contrast)
export const PlaneFilter: React.FC<{id: string; blur: number; haze: number; sky: string; dim?: number}> = ({id, blur, haze, sky, dim = 0}) => {
  const [r, g, b] = hexRgb(sky);
  const k = (1 - haze) * (1 - dim);
  return (
    <filter id={id} filterUnits="userSpaceOnUse" x={-700} y={-1000} width={W + 1400} height={H + 2000} colorInterpolationFilters="sRGB">
      {haze > 0.005 || dim > 0.005 ? (
        <feColorMatrix type="matrix" values={`${k} 0 0 0 ${haze * r * (1 - dim)}  0 ${k} 0 0 ${haze * g * (1 - dim)}  0 0 ${k} 0 ${haze * b * (1 - dim)}  0 0 0 1 0`} result="hz" />
      ) : null}
      {blur > 0.35 ? <feGaussianBlur stdDeviation={blur / 2} /> : null}
    </filter>
  );
};

// Content in world coordinates (x, y; ground at y = 0) at depth d.
export const Plane: React.FC<{d: number; name: string; children: React.ReactNode; haze?: number; blur?: number; noDof?: boolean; opacity?: number}> = ({
  d, name, children, haze, blur, noDof, opacity,
}) => {
  const {cam, sun, id} = useStage();
  const s = scaleAt(cam, d);
  const b = noDof ? 0 : blur ?? blurAt(cam, d);
  const hz = haze ?? hazeAt(d) * (cam.haze ?? 1);
  const fid = `${id}-${name}`;
  const dim = d > 900 ? cam.bgDim ?? 0 : 0;
  const useF = b > 0.35 || hz > 0.005 || dim > 0.005;
  const o = project(cam, 0, 0, d);
  return (
    <g opacity={opacity}>
      {useF ? (
        <defs>
          <PlaneFilter id={fid} blur={b} haze={hz} sky={sun.sky} dim={dim} />
        </defs>
      ) : null}
      <g filter={useF ? `url(#${fid})` : undefined}>
        <g transform={`translate(${o.x} ${o.y}) scale(${s})`}>
          <PlaneScale.Provider value={s}>{children}</PlaneScale.Provider>
        </g>
      </g>
    </g>
  );
};

// Screen-space wrapper that applies the camera roll (and handheld transform) to everything inside.
export const Lens: React.FC<{roll: number; extra?: string; children: React.ReactNode}> = ({roll, extra, children}) => (
  <g transform={`${extra ?? ''} rotate(${roll} ${W / 2} ${H / 2})`}>{children}</g>
);
