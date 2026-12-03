// Static far-layer cache. A layer at a single depth projects AFFINELY under the multiplane camera
// (screen = A·screen_mid + b), so it can be rendered once per shot (at the shot's middle camera,
// with its DOF/haze baked in) and re-placed exactly for every frame of that shot.
import React from 'react';
import {AbsoluteFill, Img, getInputProps, staticFile} from 'remotion';
import {FlatDefs, ShapeRimCtx} from '../flatgeo/style';
import {Cam3, H, W, scaleAt} from './camera';
import {Tufts} from './ground';
import {GodRays, LightDefs, SunDisk} from './light';
import {BulbDefs, DEPTH, Fence, Hedge, Mountains, Trees} from './sets/Backyard3D';
import {Plane, Stage, Sun} from './Stage';

export const CACHE_PAD = 0.18;
export const PX = Math.round(W * CACHE_PAD);
export const PY = Math.round(H * CACHE_PAD);
export const CW = W + 2 * PX;
export const CH = H + 2 * PY;

// order = paint order (far → near); `d` null = screen-space (fixed per shot)
export const CACHE_LAYERS: {name: string; d: number | null; group: 'far' | 'mid'}[] = [
  {name: 'mtn', d: DEPTH.mountains, group: 'far'},
  {name: 'trees', d: DEPTH.trees, group: 'far'},
  {name: 'rays', d: null, group: 'far'},
  {name: 'fence', d: DEPTH.fence, group: 'mid'},
  {name: 'hedge', d: DEPTH.hedge, group: 'mid'},
  {name: 'tuftsFar', d: 1700, group: 'mid'},
];

export const LayerContent: React.FC<{name: string; cam: Cam3}> = ({name, cam}) => {
  switch (name) {
    case 'mtn':
      return <Plane d={DEPTH.mountains} name="mtn" haze={0.38 * (cam.haze ?? 1) + 0.08}><Mountains /></Plane>;
    case 'trees':
      return <Plane d={DEPTH.trees} name="trees"><Trees /></Plane>;
    case 'rays':
      return (
        <>
          <SunDisk />
          <GodRays still />
        </>
      );
    case 'fence':
      return <Plane d={DEPTH.fence} name="fence"><Fence /></Plane>;
    case 'hedge':
      return <Plane d={DEPTH.hedge} name="hedge"><Hedge /></Plane>;
    case 'tuftsFar':
      return <Tufts dMin={1200} dMax={2250} count={260} seed={7} xSpan={3500} />;
    default:
      return null;
  }
};

// Composition body: renders one layer for one shot into the padded canvas (transparent PNG).
export type CacheSpec = {shot: string; layer: string; cam: Cam3; sun: Sun; t: number};
export const CacheRender: React.FC<{resolve: (shot: string) => {cam: Cam3; sun: Sun; t: number}}> = ({resolve}) => {
  const {shot, layer} = getInputProps() as {shot: string; layer: string};
  const {cam, sun, t} = resolve(shot);
  return (
    <AbsoluteFill>
      <svg width={CW} height={CH}>
        <FlatDefs />
        <ShapeRimCtx.Provider value={false}>
          <g transform={`translate(${PX} ${PY})`}>
            <Stage cam={cam} sun={sun} t={t} id={`c-${shot}-${layer}`}>
              <LightDefs />
              <BulbDefs />
              <LayerContent name={layer} cam={cam} />
            </Stage>
          </g>
        </ShapeRimCtx.Provider>
      </svg>
    </AbsoluteFill>
  );
};

// Place a cached layer for the current camera (HTML <Img> so Remotion waits for it to load).
export const CachedLayer: React.FC<{shot: string; layer: string; d: number | null; cam: Cam3; camM: Cam3}> = ({shot, layer, d, cam, camM}) => {
  let A = 1, tx = 0, ty = 0;
  if (d !== null) {
    const st = scaleAt(cam, d);
    const sm = scaleAt(camM, d);
    A = st / sm;
    tx = W / 2 + (camM.cx - cam.cx) * st - (W / 2) * A;
    ty = cam.hy + (cam.h - camM.h) * st - camM.hy * A;
  }
  return (
    <Img
      src={staticFile(`cine-cache/${shot}-${layer}.png`)}
      style={{position: 'absolute', left: -PX, top: -PY, width: CW, height: CH, transformOrigin: `${PX}px ${PY}px`, transform: `matrix(${A}, 0, 0, ${A}, ${tx}, ${ty})`}}
    />
  );
};
