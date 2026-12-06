// Flat-geometric style kit: palettes, one soft gradient per colour, rim light,
// tapered bending limbs, contact shadows. No outlines anywhere.
import React, {createContext, useContext} from 'react';

// Set to false (e.g. by a lighting rig that adds its own sun-side rim) to drop the baked-in rim.
export const ShapeRimCtx = createContext(true);

export const SHADOW = '#24205A';
export const RIM = '#FFE3A6';

const hex = (c: string) => c.replace('#', '');
const toRgb = (c: string) => [0, 2, 4].map((i) => parseInt(hex(c).slice(i, i + 2), 16));
const toHex = (r: number[]) => '#' + r.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
export const mix = (a: string, b: string, k: number) => {
  const A = toRgb(a), B = toRgb(b);
  return toHex(A.map((v, i) => v + (B[i] - v) * k));
};

export type Palette = Record<string, string>;
export const PAL = {
  nik: {skin: '#D9966A', hair: '#5A3422', kurta: '#F5992E', trim: '#FFD36B', pants: '#F3E6CC', shoe: '#8E5537', cheek: '#EE7A6A', mouth: '#6B2333'},
  vik: {skin: '#C3825A', hair: '#2B2244', blazer: '#1F938F', shirt: '#F7F3EA', tie: '#E5533D', pants: '#2E3A64', shoe: '#3A2A44', cheek: '#E0705F', mouth: '#5E1F31'},
  gus: {skin: '#C58A64', beard: '#F5EFE3', apron: '#8E5537', shirt: '#EDE0C2', sleeve: '#D29A72', border: '#E8A33A', pants: '#6E5A4A', shoe: '#4A3426', specs: '#C9A24A', cheek: '#E4806A', mouth: '#5E2230'},
};
export type Who = keyof typeof PAL;

export const EYE_WHITE = '#FFF9EF';
export const PUPIL = '#1E1A3C';
export const TEETH = '#FFF6EA';
export const TONGUE = '#E98A86';

export const ALL = Array.from(new Set([...Object.values(PAL).flatMap((p) => Object.values(p)), EYE_WHITE, '#C9CED6', '#E5533D', '#F5C33B', '#B5753F', '#455A82', '#2F3F5E', '#8E5735', '#5E9A5C', '#D89C63', '#B5503A', '#F5992E', '#1F938F']));

// gradient id for a colour: light (upper-left, saffron key) -> base -> indigo-tinted shade
export const g = (c: string) => `url(#fg${hex(c)})`;

export const FlatDefs: React.FC<{extra?: string[]}> = ({extra = []}) => (
  <defs>
    {[...ALL, ...extra].map((c) => (
      <linearGradient key={c} id={`fg${hex(c)}`} x1="0.15" y1="0" x2="0.75" y2="1">
        <stop offset="0" stopColor={mix(c, '#FFE9B8', 0.14)} />
        <stop offset="0.5" stopColor={c} />
        <stop offset="1" stopColor={mix(c, SHADOW, 0.22)} />
      </linearGradient>
    ))}
    <filter id="fgBlur" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation={8} />
    </filter>
    <filter id="fgBlurBig" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation={22} />
    </filter>
  </defs>
);

// A shape with a rim light: the same path in RIM, nudged up-left, behind the gradient fill.
export const Shape: React.FC<{d: string; c: string; rim?: number; rimO?: number; flat?: boolean; opacity?: number}> = ({d, c, rim = 3, rimO = 0.55, flat, opacity}) => {
  const rimOn = useContext(ShapeRimCtx);
  return (
    <g opacity={opacity}>
      {rim && rimOn ? <path d={d} fill={RIM} opacity={rimO} transform={`translate(${-rim} ${-rim})`} /> : null}
      <path d={d} fill={flat || !ALL.includes(c) ? c : g(c)} />
    </g>
  );
};

// path helpers
export const circleD = (cx: number, cy: number, r: number) => `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
export const ellipseD = (cx: number, cy: number, rx: number, ry: number) => `M ${cx - rx} ${cy} a ${rx} ${ry} 0 1 0 ${2 * rx} 0 a ${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`;
export const rrectD = (x: number, y: number, w: number, h: number, r: number) => {
  const rr = Math.min(r, w / 2, h / 2);
  return `M ${x + rr} ${y} H ${x + w - rr} Q ${x + w} ${y} ${x + w} ${y + rr} V ${y + h - rr} Q ${x + w} ${y + h} ${x + w - rr} ${y + h} H ${x + rr} Q ${x} ${y + h} ${x} ${y + h - rr} V ${y + rr} Q ${x} ${y} ${x + rr} ${y} Z`;
};

export type P = [number, number];
// Tapered limb through a -> b -> c (curve passes through b), widths w0 at a and w1 at c, round caps.
export const limbD = (a: P, b: P, c: P, w0: number, w1: number) => {
  const k: P = [2 * b[0] - (a[0] + c[0]) / 2, 2 * b[1] - (a[1] + c[1]) / 2];
  const n = 14;
  const L: P[] = [];
  const R: P[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * k[0] + t * t * c[0];
    const y = (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * k[1] + t * t * c[1];
    let dx = 2 * (1 - t) * (k[0] - a[0]) + 2 * t * (c[0] - k[0]);
    let dy = 2 * (1 - t) * (k[1] - a[1]) + 2 * t * (c[1] - k[1]);
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
    const w = (w0 + (w1 - w0) * t) / 2;
    L.push([x - dy * w, y + dx * w]);
    R.push([x + dy * w, y - dx * w]);
  }
  const f = (p: P) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  return (
    `M ${f(L[0])} ` + L.slice(1).map((p) => `L ${f(p)}`).join(' ') +
    ` A ${w1 / 2} ${w1 / 2} 0 0 0 ${f(R[n])} ` + R.slice(0, n).reverse().map((p) => `L ${f(p)}`).join(' ') +
    ` A ${w0 / 2} ${w0 / 2} 0 0 0 ${f(L[0])} Z`
  );
};

export const ContactShadow: React.FC<{rx: number; ry?: number; x?: number; o?: number}> = ({rx, ry, x = 0, o = 0.3}) => (
  <ellipse cx={x + rx * 0.1} cy={2} rx={rx} ry={ry ?? rx * 0.16} fill={SHADOW} opacity={o} filter="url(#fgBlur)" />
);
