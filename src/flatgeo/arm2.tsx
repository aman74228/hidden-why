// Rig v2 limbs (opt-in: <Puppet rig="v2">). Default rig is untouched.
// Fixes: 1) real elbows/knees (two tapered bones with a round joint, not one bendy curve),
//        2) the hand always continues the forearm, 3) the elbow can never pop (a 3D pole, foreshortened),
//        4) bigger, readable hands with one silhouette, 5) hands travel on arcs, wrists drag behind.
import React from 'react';
import {P, SHADOW, Shape, mix} from './style';

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const f1 = (v: number) => v.toFixed(1);

// one tapered bone with round ends; all bones share the same winding, so several in one path merge cleanly
export const boneD = (a: P, b: P, w0: number, w1: number) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, r0 = w0 / 2, r1 = w1 / 2;
  return `M ${f1(a[0] + nx * r0)} ${f1(a[1] + ny * r0)} A ${f1(r0)} ${f1(r0)} 0 0 1 ${f1(a[0] - nx * r0)} ${f1(a[1] - ny * r0)} ` +
    `L ${f1(b[0] - nx * r1)} ${f1(b[1] - ny * r1)} A ${f1(r1)} ${f1(r1)} 0 0 1 ${f1(b[0] + nx * r1)} ${f1(b[1] + ny * r1)} Z`;
};
// the joint is a short fillet (about half a sleeve wide), so it reads as cloth over an elbow, not a sharp corner
export const limb2D = (a: P, j: P, c: P, w0: number, wj: number, w1: number) => {
  const La = Math.hypot(j[0] - a[0], j[1] - a[1]) || 1, Lb = Math.hypot(c[0] - j[0], c[1] - j[1]) || 1;
  const t = Math.min(wj * 0.62, La * 0.4, Lb * 0.4);
  const p: P = [j[0] + (a[0] - j[0]) * t / La, j[1] + (a[1] - j[1]) * t / La], q: P = [j[0] + (c[0] - j[0]) * t / Lb, j[1] + (c[1] - j[1]) * t / Lb];
  const n = 6, pts: P[] = Array.from({length: n + 1}, (_, i) => {
    const k = i / n;
    return [(1 - k) ** 2 * p[0] + 2 * (1 - k) * k * j[0] + k * k * q[0], (1 - k) ** 2 * p[1] + 2 * (1 - k) * k * j[1] + k * k * q[1]];
  });
  return [boneD(a, p, w0, wj), ...pts.slice(1).map((x, i) => boneD(pts[i], x, wj, wj)), boneD(q, c, wj, w1)].join(' ');
};

// Two-bone IK with a pole vector. The joint offset is scaled by how much the pole faces it, i.e. the elbow swings
// toward the camera instead of flipping sides. Continuous for every smooth target path. Reach may stretch 8 %.
export const MAX_STRETCH = 1.08;
export const solve2 = (root: P, target: P, l1: number, l2: number, pole: P, side = 1, soft = 0.05): {j: P; end: P; over: number} => {
  const dx = target[0] - root[0], dy = target[1] - root[1];
  const D = Math.hypot(dx, dy) || 1e-3;
  const st = clamp(D / ((l1 + l2) * 0.995), 1, MAX_STRETCH);
  const a = l1 * st, b = l2 * st;
  const d = clamp(D, Math.abs(a - b) + 1, (a + b) * 0.999);
  const ux = dx / D, uy = dy / D, px = -uy, py = ux;
  const k = (a * a - b * b + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, a * a - k * k));
  const pl = Math.hypot(pole[0], pole[1]) || 1;
  const dot = (px * pole[0] + py * pole[1]) / pl;
  const s = side * dot / Math.sqrt(dot * dot + soft); // `side` < 1 = the joint points toward the camera (front-view knees)
  return {j: [root[0] + ux * k + px * h * s, root[1] + uy * k + py * h * s], end: [root[0] + ux * d, root[1] + uy * d], over: Math.max(0, D - (l1 + l2) * MAX_STRETCH)};
};

// Swing a hand target from A to B around the shoulder (angle + radius), so it draws an arc, never a straight slide.
export const arcReach = (shoulder: P, A: P, B: P, k: number): P => {
  const pa = [A[0] - shoulder[0], A[1] - shoulder[1]], pb = [B[0] - shoulder[0], B[1] - shoulder[1]];
  const ra = Math.hypot(pa[0], pa[1]), rb = Math.hypot(pb[0], pb[1]);
  const aa = Math.atan2(pa[1], pa[0]);
  let da = Math.atan2(pb[1], pb[0]) - aa;
  while (da > Math.PI) da -= 2 * Math.PI;
  while (da < -Math.PI) da += 2 * Math.PI;
  const an = aa + da * k, r = ra + (rb - ra) * k + Math.sin(Math.PI * clamp(k, 0, 1)) * 0.06 * Math.abs(da) * (ra + rb) / 2;
  return [shoulder[0] + Math.cos(an) * r, shoulder[1] + Math.sin(an) * r];
};
// Wrist drag (deg): the hand trails the direction it travels in and settles after it stops.
export const wristDrag = (pos: (t: number) => P, t: number, amt = 0.05, max = 32) => {
  let w = 0, v = 0;
  const dt = 1 / 120;
  for (let tt = t - 0.8; tt < t; tt += dt) {
    const a = pos(tt), b = pos(tt + dt);
    w += v * dt;
    v += (260 * (-((b[0] - a[0]) / dt) * amt - w) - 20 * v) * dt;
  }
  return clamp(w, -max, max);
};

// ---------- hands v2: local space, +y continues the forearm, thumb on +x, r = half palm width ----------
export type Hand2 = 'relaxed' | 'open' | 'point' | 'fist' | 'grip' | 'pinch';
export const Hand2Shape: React.FC<{h: Hand2; r: number; c: string; mirror?: boolean}> = ({h, r, c, mirror}) => {
  const p = (x: number, y: number): P => [x * r, y * r];
  const cap = (x0: number, y0: number, x1: number, y1: number, w0: number, w1: number) => boneD(p(x0, y0), p(x1, y1), w0 * r, w1 * r);
  const line = mix(c, SHADOW, 0.34), dark = mix(c, SHADOW, 0.13);
  const crease = (d: P[], w = 0.09) => <path d={d.map((q, i) => `${i ? 'L' : 'M'} ${f1(q[0] * r)} ${f1(q[1] * r)}`).join(' ')} stroke={line} strokeWidth={w * r} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
  const wrist = cap(0, -0.75, 0, 0.35, 1.1, 1.35);
  const palm = cap(0, 0.3, 0, 0.95, 1.7, 1.75);
  let body: React.ReactNode;
  if (h === 'open') {
    body = (
      <g>
        <Shape d={[wrist, palm, cap(-0.58, 1.0, -0.98, 2.25, 0.62, 0.5), cap(-0.08, 1.1, -0.14, 2.6, 0.64, 0.52), cap(0.42, 1.0, 0.66, 2.35, 0.6, 0.48)].join(' ')} c={c} rim={2} rimO={0.3} />
        <Shape d={cap(0.5, 0.35, 1.38, 1.12, 0.72, 0.52)} c={c} rim={0} />
      </g>
    );
  } else if (h === 'relaxed') {
    body = (
      <g>
        <Shape d={[wrist, palm, cap(-0.5, 0.95, -0.52, 1.95, 0.62, 0.52), cap(0.0, 1.05, -0.02, 2.2, 0.64, 0.54), cap(0.46, 0.95, 0.36, 1.98, 0.58, 0.5)].join(' ')} c={c} rim={2} rimO={0.3} />
        {crease([[-0.25, 1.3], [-0.27, 1.85]])}
        {crease([[0.23, 1.3], [0.18, 1.85]])}
        <Shape d={cap(0.55, 0.35, 0.92, 1.35, 0.66, 0.5)} c={dark} rim={0} />
      </g>
    );
  } else if (h === 'point') {
    body = (
      <g>
        <Shape d={[wrist, cap(0, 0.35, 0, 0.8, 1.7, 1.75), cap(-0.46, 0.8, -0.5, 2.65, 0.66, 0.5)].join(' ')} c={c} rim={2} rimO={0.3} />
        <Shape d={cap(0.02, 1.02, 0.5, 0.95, 0.72, 0.66)} c={dark} rim={0} />
        {crease([[0.26, 0.86], [0.27, 1.26]])}
        <Shape d={cap(0.72, 0.3, 0.02, 0.62, 0.62, 0.52)} c={c} rim={0} />
      </g>
    );
  } else if (h === 'pinch') {
    body = (
      <g>
        <Shape d={[wrist, palm, cap(0.1, 1.1, 0.42, 1.95, 0.62, 0.46), cap(-0.42, 1.0, -0.5, 1.7, 0.62, 0.52)].join(' ')} c={c} rim={2} rimO={0.3} />
        <Shape d={cap(0.62, 0.4, 0.62, 1.85, 0.64, 0.44)} c={dark} rim={0} />
      </g>
    );
  } else {
    // fist / grip: knuckle row across the front, thumb locked over the fingers
    body = (
      <g>
        <Shape d={[wrist, cap(0, 0.4, 0, 0.85, 1.75, 1.95), cap(-0.6, 1.2, 0.6, 1.2, 0.78, 0.78)].join(' ')} c={c} rim={2} rimO={0.3} />
        {crease([[-0.34, 1.0], [-0.34, 1.5]])}
        {crease([[0.02, 1.0], [0.02, 1.54]])}
        {crease([[0.38, 1.0], [0.38, 1.5]])}
        <Shape d={cap(0.78, 0.35, -0.1, 0.78, 0.62, 0.54)} c={dark} rim={0} />
      </g>
    );
  }
  return <g transform={`scale(${mirror ? -1 : 1} 1)`}>{body}</g>;
};
