// Ground as a true perspective plane: strips between depths, mowing bands, sun sheen,
// and grass tufts / flowers placed in depth (they shrink, haze and blur with distance).
import React, {createContext, useContext} from 'react';
import {H, W, blurAt, hazeAt, project, scaleAt} from './camera';
import {PlaneFilter, PlaneScale, useStage} from './Stage';

const mixHex = (a: string, b: string, k: number) => {
  const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('');
};

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export type GroundLook = {near: string; far: string; band: string; tuft: string[]; flowers: string[]; patch?: [string, string]; bandO?: number};
export const SAGE: GroundLook = {
  near: '#7A8A4C',
  far: '#C9B77C',
  band: '#FFFFFF',
  tuft: ['#5E7A44', '#6F8B4F', '#81985A', '#56703F'],
  flowers: ['#F6F1E6', '#FFD36B', '#F2A0A8'],
};
// Night lawn (Short #11): deep teal-green, never black; moonlit far lawn reads cooler and lighter.
export const NIGHT_LAWN: GroundLook = {
  near: '#24443E',
  far: '#3E5E78',
  band: '#BFD2FF',
  tuft: ['#1C3A34', '#24463C', '#2C5244', '#183230'],
  flowers: ['#C8CCE0', '#E0B860', '#B8708A'],
  patch: ['#16302C', '#3A5A5A'],
  bandO: 0.05,
};
// Per-scene default look (so the cached/shared layers pick it up without new props)
export const GroundLookCtx = createContext<GroundLook>(SAGE);

// strips from just in front of the camera to dFar
export const Ground: React.FC<{look?: GroundLook; dFar?: number}> = ({look: lookP, dFar = 9000}) => {
  const {cam, sun} = useStage();
  const ctxLook = useContext(GroundLookCtx);
  const look = lookP ?? ctxLook;
  const dNear = -cam.D + 40;
  const n = 40;
  const strips: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    // denser near the camera
    const a = dNear + (dFar - dNear) * Math.pow(i / n, 2.2);
    const b = dNear + (dFar - dNear) * Math.pow((i + 1) / n, 2.2);
    const ya = project(cam, 0, 0, a).y;
    const yb = project(cam, 0, 0, b).y;
    if (Math.min(ya, yb) > H + 400 || Math.max(ya, yb) < -400) continue;
    const k = Math.min(1, Math.max(0, (a + 400) / 6000));
    let c = mixHex(look.near, look.far, Math.pow(k, 0.7));
    c = mixHex(c, sun.sky, hazeAt(a) * 0.8);
    // mowing bands every 260 px of depth
    const band = Math.floor((a + 5000) / 260) % 2 === 0;
    strips.push(<rect key={i} x={-600} y={Math.min(yb, ya) - 1} width={W + 1200} height={Math.abs(ya - yb) + 2} fill={c} />);
    if (band) strips.push(<rect key={`b${i}`} x={-600} y={Math.min(yb, ya) - 1} width={W + 1200} height={Math.abs(ya - yb) + 2} fill={look.band} opacity={look.bandO ?? 0.07} />);
  }
  const horizon = project(cam, 0, 0, dFar).y;
  return (
    <g>
      <defs>
        <filter id="cineGroundSoft" filterUnits="userSpaceOnUse" x={-300} y={-300} width={W + 600} height={H + 600}>
          <feGaussianBlur stdDeviation={6} />
        </filter>
      </defs>
      {strips}
      {/* sheen toward the sun along the far lawn */}
      <ellipse cx={sun.sx + 160} cy={horizon + 60} rx={W * 1.1} ry={260} fill={sun.color} opacity={0.3 * sun.intensity} style={{mixBlendMode: 'screen'}} filter="url(#cineGroundSoft)" />
    </g>
  );
};

// Tufts & flowers scattered in depth; grouped into DOF bands
export const Tufts: React.FC<{count?: number; dMin?: number; dMax?: number; xSpan?: number; seed?: number; size?: number; look?: GroundLook}> = ({
  count = 700, dMin = -1200, dMax = 4200, xSpan = 4000, seed = 0, size = 1, look: lookP,
}) => {
  const {cam, sun, id} = useStage();
  const ctxLook = useContext(GroundLookCtx);
  const look = lookP ?? ctxLook;
  const groups = new Map<number, React.ReactNode[]>();
  for (let i = 0; i < count; i++) {
    const d = dMin + (dMax - dMin) * Math.pow(rnd(i * 3 + seed), 1.6);
    if (cam.D + d < 60) continue;
    const s = scaleAt(cam, d);
    const p = project(cam, (rnd(i * 3 + 1 + seed) - 0.5) * 2 * xSpan * (1 + Math.max(0, d) / 2500), 0, d); // world-fixed (no sliding)
    const sz = (0.8 + rnd(i * 7 + seed) * 0.9) * size * s;
    if (sz < 1.2 || p.x < -200 || p.x > W + 200 || p.y < -50 || p.y - 50 * sz > H + 200) continue;
    const b = Math.round(blurAt(cam, d) / 2.5) * 2.5;
    const hz = hazeAt(d);
    const flower = rnd(i * 11 + seed) > 0.86;
    const col = flower ? look.flowers[i % look.flowers.length] : look.tuft[i % look.tuft.length];
    const c = hz > 0.01 ? mixHex(col, sun.sky, hz * 0.9) : col;
    const el = flower ? (
      <g key={i} transform={`translate(${p.x} ${p.y}) scale(${sz})`}>
        <path d="M 0 0 Q 2 -18 1 -30" stroke={mixHex(look.tuft[0], sun.sky, hz)} strokeWidth={2.4} fill="none" />
        <circle cx={1} cy={-32} r={6} fill={c} />
      </g>
    ) : (
      <g key={i} transform={`translate(${p.x} ${p.y}) scale(${sz})`} fill={c}>
        <path d="M -12 0 Q -14 -26 -18 -34 Q -6 -22 -4 0 Z" />
        <path d="M -4 0 Q 0 -34 2 -44 Q 8 -26 6 0 Z" />
        <path d="M 6 0 Q 14 -22 20 -28 Q 14 -14 14 0 Z" />
      </g>
    );
    if (!groups.has(b)) groups.set(b, []);
    groups.get(b)!.push(el);
  }
  return (
    <g>
      {[...groups.entries()].sort((a, b) => a[0] - b[0]).map(([b, els]) => (
        <g key={b}>
          {b > 0.35 ? (
            <defs>
              <PlaneFilter id={`${id}-tuft${seed}-${b}`} blur={b} haze={0} sky={sun.sky} />
            </defs>
          ) : null}
          <g filter={b > 0.35 ? `url(#${id}-tuft${seed}-${b})` : undefined}>{els}</g>
        </g>
      ))}
    </g>
  );
};

// Foreground framing: out-of-focus grass blades just in front of the lens, rising into the
// bottom corners of the frame (anchored to the frame edge so they always read as framing).
export const FgGrass: React.FC<{dist?: number; side?: 'L' | 'R' | 'both'; frac?: number; seed?: number}> = ({dist = 320, side = 'both', frac = 0.2, seed = 0}) => {
  const {cam} = useStage();
  const d = -cam.D + dist;
  const s = scaleAt(cam, d);
  const o = project(cam, 0, 0, d);
  const base = (H + 40 - o.y) / s;
  const height = (frac * H) / s;
  const halfW = W / 2 / s;
  const xs: number[] = [];
  if (side !== 'R') xs.push(cam.cx - halfW * 1.0, cam.cx - halfW * 0.82);
  if (side !== 'L') xs.push(cam.cx + halfW * 0.98, cam.cx + halfW * 0.8);
  const bw = (0.05 * W) / s;
  return (
    <FgPlane d={d}>
      {xs.map((x, i) => (
        <g key={i} transform={`translate(${x} ${base})`}>
          {[-1.5, -0.5, 0.5, 1.5].map((k, j) => {
            const dx = k * bw * 0.6;
            const hh = height * (0.65 + 0.4 * rnd(i * 5 + j + seed));
            const lean = (k + (rnd(i + j + seed) - 0.5)) * bw * 1.2;
            return (
              <path
                key={j}
                d={`M ${dx - bw * 0.35} 0 Q ${dx + lean * 0.3} ${-hh * 0.6} ${dx + lean} ${-hh} Q ${dx + lean * 0.2 + bw * 0.2} ${-hh * 0.55} ${dx + bw * 0.35} 0 Z`}
                fill={j % 2 ? '#3F5A33' : '#4B6A3B'}
              />
            );
          })}
        </g>
      ))}
    </FgPlane>
  );
};

// Ground patches on the perspective plane: darker clover, lighter dry grass, and dappled sun
// pools under the trees. Ellipses are foreshortened by the projection.
export const GroundPatches: React.FC<{count?: number; seed?: number}> = ({count = 90, seed = 3}) => {
  const {cam, sun} = useStage();
  const look = useContext(GroundLookCtx);
  const [pDark, pLight] = look.patch ?? ['#4F6B3C', '#B3B475'];
  const els: React.ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const d = -900 + Math.pow(rnd(i * 5 + seed), 1.4) * 5000;
    const r = 120 + rnd(i * 5 + 2 + seed) * 260;
    if (cam.D + d - r < 400) continue; // too close to the lens: would project as a giant ellipse
    const x = (rnd(i * 5 + 1 + seed) - 0.5) * 2 * (2600 + Math.max(0, d) * 0.6); // world-fixed
    const p = project(cam, x, 0, d);
    const yA = project(cam, x, 0, d - r).y;
    const yB = project(cam, x, 0, d + r).y;
    const rx = r * p.s;
    const ry = Math.abs(yA - yB) / 2;
    if (p.x + rx < -100 || p.x - rx > W + 100 || p.y - ry > H + 100 || p.y + ry < -100) continue;
    if (rx > W * 0.9 || ry > H * 0.25) continue;
    const kind = rnd(i * 5 + 3 + seed);
    const hz = hazeAt(d);
    if (kind < 0.4) els.push(<ellipse key={i} cx={p.x} cy={p.y} rx={rx} ry={ry} fill={mixHex(pDark, sun.sky, hz * 0.8)} opacity={0.35} />);
    else if (kind < 0.7) els.push(<ellipse key={i} cx={p.x} cy={p.y} rx={rx} ry={ry} fill={mixHex(pLight, sun.sky, hz * 0.8)} opacity={0.3} />);
    else els.push(<ellipse key={i} cx={p.x} cy={p.y} rx={rx * 0.8} ry={ry * 0.8} fill={sun.color} opacity={0.22 * sun.intensity} style={{mixBlendMode: 'screen'}} />);
  }
  return (
    <g filter="url(#cineGroundSoft)">
      {els}
    </g>
  );
};

// generic near-lens plane (computes its own blur)
export const FgPlane: React.FC<{d: number; children: React.ReactNode}> = ({d, children}) => {
  const {cam, sun, id} = useStage();
  const s = scaleAt(cam, d);
  const b = Math.min(40, blurAt(cam, d));
  const o = project(cam, 0, 0, d);
  const fid = `${id}-fg${Math.round(d)}`;
  return (
    <g>
      <defs>
        <PlaneFilter id={fid} blur={b} haze={0} sky={sun.sky} />
      </defs>
      <g filter={`url(#${fid})`}>
        <g transform={`translate(${o.x} ${o.y}) scale(${s})`}>
          <PlaneScale.Provider value={s}>{children}</PlaneScale.Provider>
        </g>
      </g>
    </g>
  );
};

