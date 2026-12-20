// GeoForest — Short #13's misty mountain-forest clearing at early-morning golden light (flat geo v3 multiplane).
//   sky ∞ (indigo-teal → soft teal → pale saffron, low sun at frame right) · volcanic hills 18000/12000/8000 ·
//   mist bands 5200 + 2300 · tree line (mossy trunks, canopy, vines) 2600–4600 · bamboo 1900–2400 ·
//   clearing 0–1500 (grass, worn path, leaves) · near dressing (ferns, big leaves, log, flowers, butterflies) ·
//   blurred foreground leaves on the frame edges (screen space)
import React from 'react';
import {H, W, project, scaleAt} from '../camera';
import {Plane, useStage} from '../Stage';
import {Ground, GroundLook, GroundPatches, Tufts} from '../ground';
import {Dust, GodRays, Lit, SunDisk} from '../light';
import {Sun} from '../Stage';

const rnd = (i: number) => { const x = Math.sin(i * 73.1 + 5.7) * 43758.5453; return x - Math.floor(x); };

export const FOREST: GroundLook = {
  near: '#5E7E3E', far: '#B7B070', band: '#FFF2C8', bandO: 0.05,
  tuft: ['#4A6A34', '#5B7C3E', '#6E8E47', '#41602F'], flowers: ['#F6F1E6', '#F2C14E', '#E98AA0'],
  patch: ['#46632F', '#A9A867'],
};
// early-morning sun low at frame right; cool sky rim from the left
export const FOREST_SUN: Sun = {
  sx: 0.84 * W, sy: 0.42 * H, dir: [-0.82, 0.57], color: '#FFC27A', intensity: 1, fill: '#2F4A66', sky: '#EFD3A0',
  shadow: {kx: -0.8, ky: 0.24, o: 0.38},
};
const C = {
  trunk: '#4E4636', trunkLit: '#7A6A4C', moss: '#6E8E47', mossDk: '#4F6E36', leaf: '#2F5A48', leaf2: '#3E6E52', leaf3: '#55804F',
  vine: '#3F6A3E', bamboo: '#8DAA5E', bambooDk: '#6C8A48', fern: '#4E7A3E', fern2: '#62904A', log: '#6A5236', logDk: '#4E3B28', logEnd: '#B08A5A',
};

// ---------- sky + far ----------
export const ForestSky: React.FC = () => {
  const {cam, id} = useStage();
  const hy = project(cam, 0, 0, 1e6).y;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-fsky`} gradientUnits="userSpaceOnUse" x1="0" y1={hy - 2400} x2="0" y2={hy + 40}>
          <stop offset="0" stopColor="#2F4A66" />
          <stop offset="0.45" stopColor="#4E7F86" />
          <stop offset="0.78" stopColor="#A9B79A" />
          <stop offset="1" stopColor="#F6C98A" />
        </linearGradient>
      </defs>
      <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={`url(#${id}-fsky)`} />
      {[[0.12, 0.52, 420], [0.58, 0.64, 340], [0.32, 0.78, 280], [0.82, 0.8, 220]].map(([x, k, w], i) => (
        <path key={i} d={`M ${x * W} ${hy - 2400 * (1 - k)} q ${w * 0.5} -20 ${w} 0 q -${w * 0.5} 16 -${w} 0 Z`} fill="#FFE2B8" opacity={0.3} />
      ))}
    </g>
  );
};

// a volcanic cone silhouette (Virunga-like): broad base, soft summit, a few ridges
const Volcano: React.FC<{w: number; h: number; c: string; ridge: string; crater?: boolean}> = ({w, h, c, ridge, crater}) => (
  <g>
    <path d={`M ${-w / 2} 0 Q ${-w * 0.3} ${-h * 0.18} ${-w * 0.16} ${-h * 0.72} Q ${-w * 0.08} ${-h} ${crater ? -w * 0.03 : 0} ${-h} ${crater ? `L ${w * 0.03} ${-h * 0.98}` : ''} Q ${w * 0.08} ${-h} ${w * 0.17} ${-h * 0.7} Q ${w * 0.32} ${-h * 0.16} ${w / 2} 0 Z`} fill={c} />
    {[-0.1, 0.02, 0.12].map((k, i) => (
      <path key={i} d={`M ${k * w} ${-h * (0.92 - Math.abs(k))} Q ${k * w * 1.6} ${-h * 0.45} ${k * w * 2.6} 0`} stroke={ridge} strokeWidth={w * 0.012} fill="none" opacity={0.5} />
    ))}
  </g>
);
export const FarHills: React.FC<{at?: number}> = ({at = 0}) => {
  const {cam} = useStage();
  const x0 = (d: number, f: number) => cam.cx + ((f + at) * W - W / 2) / scaleAt(cam, d) * 0.15; // slow drift with the camera
  return (
    <>
      <Plane d={18000} name="hill3" haze={0.55}>
        <rect x={-120000} y={-4} width={240000} height={12000} fill="#7E9A92" />
        <g transform={`translate(${x0(18000, -0.2)} 0)`}><Volcano w={9000} h={3400} c="#6F8C8C" ridge="#5E7A7C" crater /></g>
        <g transform={`translate(${x0(18000, 0.5) + 6000} 0)`}><Volcano w={11000} h={3900} c="#6A8888" ridge="#5A7676" /></g>
      </Plane>
      <Plane d={12000} name="hill2" haze={0.42}>
        <rect x={-90000} y={-4} width={180000} height={9000} fill="#5F7E70" />
        <g transform={`translate(${x0(12000, 0.1) - 3500} 0)`}><Volcano w={7000} h={2200} c="#557465" ridge="#466353" /></g>
        <g transform={`translate(${x0(12000, 0.3) + 3800} 0)`}><Volcano w={6000} h={1700} c="#587866" ridge="#486555" /></g>
      </Plane>
      <Plane d={8000} name="hill1" haze={0.3}>
        <rect x={-60000} y={-4} width={120000} height={6000} fill="#4C6B55" />
        {[-7000, -2600, 1800, 6200].map((x, i) => (
          <path key={i} d={`M ${x - 3200} 0 Q ${x - 1200} ${-900 - 300 * (i % 2)} ${x} ${-1100 - 260 * (i % 2)} Q ${x + 1400} ${-760} ${x + 3300} 0 Z`} fill={i % 2 ? '#47654F' : '#4F6E57'} />
        ))}
      </Plane>
    </>
  );
};

// soft drifting morning mist (two depths)
export const MistBand: React.FC<{d: number; y: number; t: number; o?: number; thick?: number; name: string}> = ({d, y, t, o = 0.35, thick = 260, name}) => {
  const {cam, id} = useStage();
  const s = scaleAt(cam, d);
  const p = project(cam, 0, y, d);
  const drift = (t * 14) % 2000;
  return (
    <g style={{mixBlendMode: 'screen'}}>
      <defs><filter id={`${id}-${name}`} x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation={Math.max(10, thick * s * 0.35)} /></filter></defs>
      <g filter={`url(#${id}-${name})`} opacity={o}>
        {[-1, 0, 1, 2].map((k) => (
          <ellipse key={k} cx={(k * 2000 - drift) * s * 0.6 + W / 2} cy={p.y} rx={W * 0.62} ry={thick * s * (0.8 + 0.3 * Math.sin(k * 2.1))} fill="#F4EBD6" />
        ))}
      </g>
    </g>
  );
};

// ---------- mid: trees, canopy, vines, bamboo ----------
const Trunk: React.FC<{w: number; h: number; seed: number; t: number}> = ({w, h, seed, t}) => {
  const lean = (rnd(seed) - 0.5) * w * 0.6;
  const sway = Math.sin(t * 0.6 + seed) * 6;
  return (
    <g>
      {/* buttress roots */}
      <path d={`M ${-w * 1.4} 0 Q ${-w * 0.6} ${-w * 0.3} ${-w * 0.5} ${-w * 1.6} L ${w * 0.5} ${-w * 1.6} Q ${w * 0.6} ${-w * 0.3} ${w * 1.5} 0 Z`} fill={C.trunk} />
      <path d={`M ${-w / 2} 0 L ${-w * 0.4 + lean} ${-h} L ${w * 0.4 + lean} ${-h} L ${w / 2} 0 Z`} fill={C.trunk} />
      {/* lit edge toward the sun (right) */}
      <path d={`M ${w * 0.32} 0 L ${w * 0.26 + lean} ${-h} L ${w * 0.4 + lean} ${-h} L ${w / 2} 0 Z`} fill={C.trunkLit} opacity={0.6} />
      {/* moss patches */}
      {[0.15, 0.32, 0.55, 0.7].map((k, i) => (
        <ellipse key={i} cx={-w * 0.2 + lean * k} cy={-h * k} rx={w * 0.36} ry={w * (0.5 + rnd(seed + i) * 0.6)} fill={i % 2 ? C.moss : C.mossDk} opacity={0.85} />
      ))}
      {/* hanging vines */}
      {[0, 1].map((k) => {
        const vx = (k ? w * 0.9 : -w * 1.1) + lean * 0.8, vy = -h * 0.82;
        const L = h * (0.35 + 0.25 * rnd(seed + k * 3));
        return (
          <g key={k}>
            <path d={`M ${vx} ${vy} Q ${vx + sway + 20} ${vy + L * 0.5} ${vx + sway * 1.6} ${vy + L}`} stroke={C.vine} strokeWidth={w * 0.08} fill="none" />
            {[0.3, 0.55, 0.8].map((u) => <ellipse key={u} cx={vx + sway * 1.6 * u + 10 * u} cy={vy + L * u} rx={w * 0.14} ry={w * 0.08} fill={C.leaf3} transform={`rotate(${30 * (u > 0.5 ? 1 : -1)} ${vx + sway * u} ${vy + L * u})`} />)}
          </g>
        );
      })}
    </g>
  );
};
const Canopy: React.FC<{w: number; y: number; seed: number; t: number}> = ({w, y, seed, t}) => (
  <g>
    {Array.from({length: 11}).map((_, i) => {
      const x = (rnd(seed + i * 5) - 0.5) * w;
      const r = w * (0.16 + rnd(seed + i * 7) * 0.14);
      const yy = y + (rnd(seed + i * 11) - 0.5) * w * 0.25 + Math.sin(t * 0.5 + i) * 3;
      return <ellipse key={i} cx={x} cy={yy} rx={r} ry={r * 0.72} fill={[C.leaf, C.leaf2, C.leaf3][i % 3]} />;
    })}
  </g>
);
const BambooClump: React.FC<{h: number; seed: number; t: number}> = ({h, seed, t}) => (
  <g>
    {Array.from({length: 7}).map((_, i) => {
      const x0 = (i - 3) * 26 + (rnd(seed + i) - 0.5) * 20;
      const bend = (i - 3) * 22 + Math.sin(t * 0.9 + i + seed) * 10;
      const hh = h * (0.7 + rnd(seed + i * 3) * 0.4);
      return (
        <g key={i}>
          <path d={`M ${x0} 0 Q ${x0 + bend * 0.3} ${-hh * 0.5} ${x0 + bend} ${-hh}`} stroke={i % 2 ? C.bamboo : C.bambooDk} strokeWidth={14} fill="none" strokeLinecap="round" />
          {[0.2, 0.4, 0.6, 0.8].map((u) => <circle key={u} cx={x0 + bend * u * u * 1.0 + bend * 0.3 * u * (1 - u) * 2} cy={-hh * u} r={8.5} fill={C.bambooDk} />)}
          {[0.55, 0.75, 0.95].map((u, j) => (
            <g key={j} transform={`translate(${x0 + bend * u} ${-hh * u}) rotate(${(j % 2 ? 1 : -1) * 50 + bend * 0.3})`}>
              <path d="M 0 0 Q 30 -6 70 4 Q 30 6 0 0 Z" fill={C.leaf3} />
              <path d="M 0 0 Q 26 -14 60 -16 Q 28 -2 0 0 Z" fill={C.leaf2} />
            </g>
          ))}
        </g>
      );
    })}
  </g>
);
// the tree line behind the clearing: trunks spread in world x at a few depths, canopy overhead
export const TreeLine: React.FC<{t: number; gap?: [number, number]}> = ({t, gap = [-900, 900]}) => {
  const rows = [{d: 5200, n: 22, w: 190}, {d: 3900, n: 15, w: 230}, {d: 2800, n: 9, w: 260}];
  return (
    <>
      {rows.map((r, ri) => (
        <Plane key={ri} d={r.d} name={`trees${ri}`}>
          {Array.from({length: r.n}).map((_, i) => {
            const x = -9000 + (18000 * (i + rnd(ri * 50 + i) * 0.7)) / r.n;
            if (x > gap[0] * (1 + ri * 0.3) && x < gap[1] * (1 + ri * 0.3)) return null;
            const h = 2600 + rnd(ri * 70 + i) * 1200;
            return (
              <g key={i} transform={`translate(${x} 0)`}>
                <Lit rimPx={2} core={10}><Trunk w={r.w * (0.8 + rnd(i) * 0.5)} h={h} seed={ri * 30 + i} t={t} /></Lit>
                <Canopy w={1500 + ri * 200} y={-h * 0.92} seed={ri * 40 + i} t={t} />
                <Canopy w={1100} y={-h * 0.72} seed={ri * 40 + i + 17} t={t} />
              </g>
            );
          })}
        </Plane>
      ))}
      <Plane d={2100} name="bamboo">
        {[-2600, -1900, 2000, 2900, 3700].map((x, i) => <g key={i} transform={`translate(${x} 0)`}><Lit rimPx={2} core={8}><BambooClump h={1300 + i * 120} seed={i * 9} t={t} /></Lit></g>)}
      </Plane>
    </>
  );
};

// ---------- ground dressing ----------
// a worn path across the clearing (projected quad strip) + scattered leaves
export const WornPath: React.FC<{x0?: number; x1?: number; d0?: number; d1?: number}> = ({x0 = -200, x1 = 600, d0 = -300, d1 = 3000}) => {
  const {cam} = useStage();
  const pts: string[] = [];
  const n = 18;
  const L: [number, number][] = [], R: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const d = d0 + (d1 - d0) * u;
    if (cam.D + d < 80) continue;
    const x = x0 + (x1 - x0) * u + Math.sin(u * 5) * 120;
    const w = 260 * (1 - 0.3 * u);
    const a = project(cam, x - w, 0, d), b = project(cam, x + w, 0, d);
    L.push([a.x, a.y]); R.push([b.x, b.y]);
  }
  if (L.length < 2) return null;
  pts.push(`M ${L[0][0]} ${L[0][1]}`);
  L.slice(1).forEach((p) => pts.push(`L ${p[0]} ${p[1]}`));
  [...R].reverse().forEach((p) => pts.push(`L ${p[0]} ${p[1]}`));
  return <path d={pts.join(' ') + ' Z'} fill="#B89A62" opacity={0.42} />;
};
export const Leaves: React.FC<{n?: number; dMin?: number; dMax?: number; seed?: number}> = ({n = 70, dMin = -400, dMax = 2200, seed = 0}) => {
  const {cam} = useStage();
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const d = dMin + (dMax - dMin) * Math.pow(rnd(i + seed), 1.3);
        if (cam.D + d < 100) return null;
        const x = cam.cx + (rnd(i + 30 + seed) - 0.5) * (cam.D + d) * 1.5;
        const p = project(cam, x, 0, d);
        if (p.y > H + 20 || p.y < -20) return null;
        const s = p.s;
        return <ellipse key={i} cx={p.x} cy={p.y} rx={16 * s} ry={6 * s} fill={['#C08A3E', '#8E6A32', '#A6A050', '#6E7E3A'][i % 4]} opacity={0.75} transform={`rotate(${rnd(i + 70) * 60 - 30} ${p.x} ${p.y})`} />;
      })}
    </g>
  );
};

// near props (world units, feet at y 0)
export const Fern: React.FC<{s?: number; seed?: number; t?: number}> = ({s = 1, seed = 0, t = 0}) => (
  <g transform={`scale(${s})`}>
    {[-64, -40, -18, 4, 26, 48, 70].map((a, i) => {
      const L = 230 + rnd(seed + i) * 90;
      const sw = Math.sin(t * 1.1 + i + seed) * 3;
      const rad = ((a + sw - 90) * Math.PI) / 180;
      const ex = Math.cos(rad) * L, ey = Math.sin(rad) * L * 0.85 + L * 0.18;
      const cx = ex * 0.4, cy = Math.sin(rad) * L * 0.9 - 30;
      // frond: a tapered serrated leaf along a curved midrib
      const n = 14, Lp: string[] = [], Rp: string[] = [];
      for (let k = 0; k <= n; k++) {
        const u = k / n;
        const px = 2 * (1 - u) * u * cx + u * u * ex, py = 2 * (1 - u) * u * cy + u * u * ey;
        const tx = 2 * (1 - u) * cx + 2 * u * (ex - cx), ty = 2 * (1 - u) * cy + 2 * u * (ey - cy);
        const tl = Math.hypot(tx, ty) || 1;
        const nx = -ty / tl, ny = tx / tl;
        const w = 34 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (k % 2 ? 0.62 : 1);
        Lp.push(`${(px + nx * w).toFixed(1)} ${(py + ny * w).toFixed(1)}`);
        Rp.push(`${(px - nx * w).toFixed(1)} ${(py - ny * w).toFixed(1)}`);
      }
      return (
        <g key={i}>
          <path d={`M 0 0 L ${Lp.join(' L ')} L ${Rp.reverse().join(' L ')} Z`} fill={i % 2 ? C.fern : C.fern2} />
          <path d={`M 0 0 Q ${cx} ${cy} ${ex} ${ey}`} stroke={C.mossDk} strokeWidth={4} fill="none" opacity={0.7} />
        </g>
      );
    })}
  </g>
);
export const BigLeaf: React.FC<{s?: number; a?: number; c?: string}> = ({s = 1, a = 0, c = C.leaf2}) => (
  <g transform={`scale(${s})`}>
    <path d="M 0 0 Q 10 -120 30 -240" stroke={C.vine} strokeWidth={10} fill="none" />
    <g transform={`translate(30 -240) rotate(${a})`}>
      <path d="M 0 0 Q -150 -60 -110 -230 Q -10 -300 60 -200 Q 120 -80 0 0 Z" fill={c} />
      <path d="M 0 0 Q -30 -120 -40 -250" stroke="#7FA868" strokeWidth={5} fill="none" opacity={0.7} />
    </g>
  </g>
);
export const Flowers: React.FC<{s?: number; seed?: number}> = ({s = 1, seed = 0}) => (
  <g transform={`scale(${s})`}>
    {Array.from({length: 6}).map((_, i) => {
      const x = (i - 2.5) * 30 + rnd(seed + i) * 14, h = 70 + rnd(seed + i * 3) * 60;
      return (
        <g key={i}>
          <path d={`M ${x} 0 Q ${x + 6} ${-h * 0.5} ${x + 2} ${-h}`} stroke={C.fern} strokeWidth={4} fill="none" />
          {[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx={x + 2} cy={-h - 9} rx={6} ry={10} fill={['#F6F1E6', '#F2C14E', '#E98AA0'][(i + seed) % 3]} transform={`rotate(${r} ${x + 2} ${-h})`} />)}
          <circle cx={x + 2} cy={-h} r={5} fill="#E8A33A" />
        </g>
      );
    })}
  </g>
);
export const FallenLog: React.FC<{w?: number; r?: number}> = ({w = 900, r = 95}) => (
  <g>
    <path d={`M ${-w / 2} ${-r * 2} L ${w / 2} ${-r * 2} Q ${w / 2 + r * 0.6} ${-r} ${w / 2} 0 L ${-w / 2} 0 Z`} fill={C.log} />
    <path d={`M ${-w / 2} ${-r * 0.45} L ${w / 2} ${-r * 0.45} L ${w / 2} 0 L ${-w / 2} 0 Z`} fill={C.logDk} opacity={0.6} />
    {[-0.35, -0.1, 0.15, 0.38].map((k, i) => <path key={i} d={`M ${k * w} ${-r * 1.9} q 30 ${r * 0.6} 0 ${r * 1.4}`} stroke={C.logDk} strokeWidth={6} fill="none" opacity={0.6} />)}
    {/* moss on top */}
    <path d={`M ${-w * 0.45} ${-r * 2} Q ${-w * 0.2} ${-r * 2.35} ${w * 0.05} ${-r * 2.05} Q ${w * 0.25} ${-r * 2.3} ${w * 0.42} ${-r * 2} Z`} fill={C.moss} />
    {/* cut end with rings */}
    <ellipse cx={-w / 2} cy={-r} rx={r * 0.55} ry={r} fill={C.logEnd} />
    <ellipse cx={-w / 2} cy={-r} rx={r * 0.34} ry={r * 0.62} fill="none" stroke="#8E6A42" strokeWidth={5} />
    <ellipse cx={-w / 2} cy={-r} rx={r * 0.14} ry={r * 0.28} fill="none" stroke="#8E6A42" strokeWidth={4} />
    {/* a short broken branch */}
    <path d={`M ${w * 0.2} ${-r * 1.9} L ${w * 0.27} ${-r * 2.8} L ${w * 0.3} ${-r * 2.76} L ${w * 0.25} ${-r * 1.9} Z`} fill={C.log} />
  </g>
);
export const Butterflies: React.FC<{t: number; n?: number; seed?: number; box: [number, number, number, number]}> = ({t, n = 3, seed = 0, box}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const [x0, y0, x1, y1] = box;
      const u = (t * (0.06 + rnd(seed + i) * 0.04) + rnd(seed + i * 3)) % 1;
      const x = x0 + (x1 - x0) * (0.5 + 0.45 * Math.sin(u * 2 * Math.PI + i));
      const y = y0 + (y1 - y0) * (0.5 + 0.4 * Math.sin(u * 4 * Math.PI + i * 2));
      const f = 0.25 + 0.75 * Math.abs(Math.sin(t * 14 + i * 2));
      const col = ['#F2A33A', '#F6F1E6', '#7FC3D6'][(i + seed) % 3];
      return (
        <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(t * 3 + i) * 20})`}>
          <ellipse cx={-10 * f} cy={-4} rx={11 * f} ry={9} fill={col} />
          <ellipse cx={10 * f} cy={-4} rx={11 * f} ry={9} fill={col} />
          <ellipse cx={-7 * f} cy={7} rx={7 * f} ry={6} fill={col} opacity={0.85} />
          <ellipse cx={7 * f} cy={7} rx={7 * f} ry={6} fill={col} opacity={0.85} />
          <rect x={-1.5} y={-8} width={3} height={18} rx={1.5} fill="#3A2E3A" />
        </g>
      );
    })}
  </g>
);

// screen-space blurred foreground leaves hanging into the frame edges
export const FgLeavesScreen: React.FC<{id: string; side?: 'L' | 'R' | 'both'; t: number; top?: boolean}> = ({id, side = 'both', t, top = true}) => (
  <g>
    <defs><filter id={`${id}-fgl`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={12} /></filter></defs>
    <g filter={`url(#${id}-fgl)`} opacity={0.95}>
      {(side !== 'R' ? [[-40, top ? 0.04 : 0.9, 30], [-10, 0.95, -20]] : []).concat(side !== 'L' ? [[W + 40, top ? 0.1 : 0.88, 150], [W + 10, 0.97, 200]] : []).map(([x, y, a], i) => (
        <g key={i} transform={`translate(${x} ${y * H}) rotate(${a + Math.sin(t * 0.8 + i) * 3})`}>
          <path d="M 0 0 Q 160 -70 260 20 Q 160 120 0 0 Z" fill={i % 2 ? '#2E5440' : '#3B6A4C'} />
          <path d="M 0 0 Q 140 40 230 -60 Q 120 -120 0 0 Z" fill={i % 2 ? '#3B6A4C' : '#2A4E3C'} />
        </g>
      ))}
    </g>
  </g>
);

// everything behind the action every exterior shot shares
export const ForestFar: React.FC<{t: number; rays?: number; hillsAt?: number}> = ({t, rays = 0.18, hillsAt}) => (
  <>
    <ForestSky />
    <SunDisk r={70} />
    <FarHills at={hillsAt} />
    <MistBand d={5200} y={-260} t={t} o={0.5} thick={320} name="mist1" />
    <GodRays n={9} o={rays} len={2600} />
  </>
);
export const ForestMid: React.FC<{t: number; gap?: [number, number]}> = ({t, gap}) => (
  <>
    <Ground dFar={9000} />
    <TreeLine t={t} gap={gap} />
    <MistBand d={2300} y={-120} t={t * 1.3 + 40} o={0.32} thick={180} name="mist2" />
    <GroundPatches count={70} seed={13} />
    <WornPath />
    <Leaves />
    <Tufts dMin={-300} dMax={2600} count={260} seed={7} size={1.1} />
  </>
);
export const ForestDust: React.FC = () => <Dust n={60} dMin={100} dMax={1800} />;
