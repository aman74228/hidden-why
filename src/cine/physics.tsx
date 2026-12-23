// Physics + smoke kit (opt-in). Pure functions of k = seconds since the event, so every frame renders on its own.
// RULES: a hit starts from rest (0 at k = 0), peaks 2-3 frames later, overshoots once, settles. Nothing eases to a stop in mid-air.
import React from 'react';
import {P} from '../flatgeo/style';

const c01 = (v: number) => Math.min(1, Math.max(0, v));
const ss = (v: number) => { const x = c01(v); return x * x * (3 - 2 * x); };
export const hash = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7 + 11.3) * 43758.5453; return v - Math.floor(v); };

// recoil: 0 -> 1 in `rise` s, then a damped return with one small overshoot
export const kick = (k: number, o: {rise?: number; damp?: number; w?: number} = {}) => {
  const {rise = 0.05, damp = 4.6, w = 6.5} = o;
  if (k <= 0) return 0;
  return k < rise ? k / rise : Math.exp(-damp * (k - rise)) * Math.cos(w * (k - rise));
};
// a hanging weight struck at k = 0: starts AT REST, swings away from the blow (+ = away), dies down. degrees
export const pendulum = (k: number, o: {amp?: number; w?: number; damp?: number} = {}) => {
  const {amp = 26, w = 4.4, damp = 0.62} = o;
  return k <= 0 ? 0 : amp * Math.exp(-damp * k) * Math.sin(w * k);
};
// free fall from height h (px) with bounces: returns height above the rest point and the squash at each landing
export const fall = (k: number, h: number, o: {g?: number; bounce?: number} = {}) => {
  const {g = 5200, bounce = 0.22} = o;
  if (k <= 0) return {y: h, sq: 1, hit: false};
  const t1 = Math.sqrt((2 * h) / g);
  if (k < t1) return {y: h - 0.5 * g * k * k, sq: 1.05, hit: false};
  let d = k - t1, v = g * t1 * bounce;
  const sq = 1 - 0.12 * Math.exp(-14 * d) * Math.cos(26 * d);
  for (let i = 0; i < 3; i++) { const T = (2 * v) / g; if (d < T) return {y: v * d - 0.5 * g * d * d, sq, hit: true}; d -= T; v *= bounce; }
  return {y: 0, sq, hit: true};
};
// a thrown piece: velocity (px/s), gravity, one floor with bounces and friction. y is up-negative; floor = its y
export const toss = (k: number, p0: P, v0: P, o: {g?: number; floor?: number; bounce?: number; spin?: number} = {}) => {
  const {g = 2600, floor = 0, bounce = 0.3, spin = 400} = o;
  let [x, y] = p0, [vx, vy] = v0, a = 0, sp = spin, left = Math.max(0, k);
  for (let i = 0; i < 4; i++) {
    const T = (-vy + Math.sqrt(Math.max(0, vy * vy + 2 * g * (floor - y)))) / g;
    if (left < T) return {x: x + vx * left, y: y + vy * left + 0.5 * g * left * left, a: a + sp * left};
    x += vx * T; a += sp * T; y = floor; vy = -(vy + g * T) * bounce; vx *= 0.5; sp *= 0.45; left -= T;
  }
  return {x, y: floor, a};
};

// ---------- smoke ----------
// Flat cartoon smoke = many puffs drawn in THREE passes (shade, body, light), all opaque. Passes merge the puffs into one
// cloud, so overlaps never show. Puffs die by SHRINKING and breaking apart, never by the whole cloud fading.
export type Puff = {x: number; y: number; r: number};
export const SMOKE = {shade: '#A99DBC', body: '#D9D0E0', light: '#F1E8EC'};
export const Puffs: React.FC<{p: Puff[]; c?: typeof SMOKE}> = ({p, c = SMOKE}) => {
  const q = p.filter((x) => x.r > 1.2);
  return (
    <g>
      {q.map((a, i) => <circle key={`s${i}`} cx={a.x + a.r * 0.06} cy={a.y + a.r * 0.13} r={a.r * 1.03} fill={c.shade} />)}
      {q.map((a, i) => <circle key={`b${i}`} cx={a.x} cy={a.y} r={a.r * 0.93} fill={c.body} />)}
      {q.map((a, i) => <circle key={`l${i}`} cx={a.x - a.r * 0.1} cy={a.y - a.r * 0.15} r={a.r * 0.76} fill={c.light} />)}
    </g>
  );
};
// muzzle blast, origin = the muzzle, along +x: a fast narrow jet that brakes in the air, billows, then curls up and tears apart
export const blast = (k: number, o: {seed?: number; n?: number; reach?: number; size?: number; life?: number; wind?: number} = {}): Puff[] => {
  const {seed = 0, n = 46, reach = 300, size = 1, life = 2.1, wind = 26} = o;
  return Array.from({length: n}, (_, i) => {
    const r0 = (i + 0.2 + 0.6 * hash(i, seed)) / n, r1 = hash(i, seed + 1), r2 = hash(i, seed + 2), r3 = hash(i, seed + 3); // r0 is spread evenly, so the jet has no gap at the muzzle
    const a = k - 0.05 * r3;
    if (a <= 0) return {x: 0, y: 0, r: 0};
    const go = 1 - Math.exp(-9 * a), far = reach * (0.06 + 0.94 * Math.pow(r0, 0.8));
    const th = (r1 - 0.5) * (0.42 + 0.35 * r0);
    const curl = Math.min(1, a) * 20 * size;
    const L = life * (0.45 + 0.55 * r2) * (0.75 + 0.4 * r0);
    const grow = (1 - Math.exp(-11 * a)) * (1 + 0.28 * a), die = 1 - ss((a - L * 0.4) / (L * 0.6));
    return {
      x: far * go * Math.cos(th) + wind * a * (0.6 + r1) + curl * Math.sin(a * 2.3 + i * 1.7),
      y: far * go * Math.sin(th) * 1.25 - (16 + 58 * r2) * a * a * 0.5 - 14 * a + curl * 0.7 * Math.cos(a * 2.0 + i * 2.1),
      r: size * (17 + 34 * Math.sin(Math.PI * (0.18 + 0.72 * r0)) * (0.55 + 0.45 * r2)) * grow * die,
    };
  });
};
// smoke that keeps rolling round a thing (origin = its centre) until `off`, then clears by itself
export const bank = (k: number, o: {off: number; w?: number; h?: number; n?: number; size?: number; seed?: number; wind?: number} = {off: 3}): Puff[] => {
  const {off, w = 120, h = 190, n = 26, size = 1, seed = 5, wind = 34} = o;
  return Array.from({length: n}, (_, i) => {
    const per = 1.7 + 0.9 * hash(i, seed), k0 = k - 0.1 - 0.14 * hash(i, seed + 4) + (k > 0.24 ? per * 0.32 * hash(i, seed + 9) * ss((k - 0.24) / 0.8) : 0);
    if (k0 <= 0) return {x: 0, y: 0, r: 0};
    const cyc = Math.floor(k0 / per), a = k0 - cyc * per;
    if (cyc * per > off) return {x: 0, y: 0, r: 0};
    const s = seed + cyc * 17, u = a / per;
    return {
      x: (hash(i, s + 1) - 0.5) * w + wind * a + 12 * Math.sin(a * 2.6 + i),
      y: (hash(i, s + 2) - 0.5) * h - (22 + 26 * hash(i, s + 3)) * a + 8 * Math.cos(a * 2.2 + i * 2),
      r: size * (30 + 22 * hash(i, s + 5)) * ss(u / 0.16) * (1 - ss((u - 0.45) / 0.55)),
    };
  });
};
// a thin curl from a hot barrel: puffs are born along the muzzle's own path
export const wisp = (k: number, at: (k: number) => P, o: {from?: number; to?: number; size?: number; seed?: number} = {}): Puff[] => {
  const {from = 0.15, to = 2.2, size = 1, seed = 3} = o, every = 0.07, out: Puff[] = [];
  for (let b = from, i = 0; b < Math.min(k, to); b += every, i++) {
    const a = k - b, L = 0.85 + 0.4 * hash(i, seed);
    if (a > L) continue;
    const p = at(b);
    out.push({x: p[0] + 14 * a + 13 * a * Math.sin(b * 7 + a * 4), y: p[1] - 95 * a, r: size * (4 + 9 * a) * (1 - ss((a - L * 0.35) / (L * 0.65))) * (1 - 0.6 * (b - from) / (to - from))});
  }
  return out;
};
// full-frame smoke wipe (screen px): c 0 -> 1 rolls in from the right and covers; use dir -1 with c 1 -> 0 to clear
export const wipe = (c: number, t: number, W = 1080, H = 1920): Puff[] => {
  if (c <= 0) return [];
  const out: Puff[] = [];
  for (let i = 0; i < 8; i++) for (let j = 0; j < 11; j++) {
    const n = i * 11 + j, r = hash(n, 8), q = hash(n, 12), k = ss((c * 1.8 - (1 - i / 7) * 0.5 - 0.3 * r) / 1.0);
    out.push({x: (i + 0.5) * (W / 7.6) - 20 + 150 * (r - 0.5) + 170 * (1 - k) + 18 * Math.sin(t * 1.5 + n), y: (j + 0.5) * (H / 10.6) - 30 + 170 * (hash(n, 9) - 0.5) - 60 * (1 - k) + 14 * Math.cos(t * 1.3 + n), r: (130 + 150 * q) * k});
  }
  // the biggest puffs are drawn first, small ones break up the edge
  out.sort((a, b) => b.r - a.r);
  return out;
};
