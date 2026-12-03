// Multiplane 2.5D camera. Every element lives at a depth d (world px behind the
// subject plane; 1 "unit" = 100 px). Parallax, scale and depth of field are
// computed from d with a pinhole model — never hand-faked.
//
//   s(d)   = F / (D + d)                 F = focal length in px, D = camera-to-subject distance
//   screen = (W/2 + (x - cx)·s,  hy + (y + h)·s)    y is up-negative; ground is y = 0; h = camera height
//
// Wide lenses (small F, small D for the same framing) give strong parallax and deep focus;
// long lenses (large F, large D) flatten depth and give shallow focus.
export const W = 1080;
export const H = 1920;
export const SENSOR_MM = 24; // across the short (horizontal) side of the vertical frame
export const UNIT = 100; // px per depth unit

export type Cam3 = {
  cx: number; // world x the lens is centred on
  h: number; // camera height above the ground (px)
  D: number; // distance from camera to the subject plane (d = 0), px
  hy: number; // screen y of the horizon (lens shift: low = looking up, high = looking down)
  mm: number; // focal length
  focus: number; // depth of the focus plane (d)
  N: number; // f-stop
  roll: number; // degrees
  dof?: number; // DOF strength multiplier (v3: 0.5)
  haze?: number; // aerial-perspective multiplier (v3: 0.4)
  bgDim?: number; // darken layers beyond 9 units for value separation (v3: 0.12)
};

export const fpx = (mm: number) => (mm / SENSOR_MM) * W;
export const scaleAt = (c: Cam3, d: number) => fpx(c.mm) / Math.max(1, c.D + d);
export const project = (c: Cam3, x: number, y: number, d: number) => {
  const s = scaleAt(c, d);
  return {x: W / 2 + (x - c.cx) * s, y: c.hy + (y + c.h) * s, s};
};

// circle-of-confusion blur (px on screen) for a layer at depth d
const DOF_K = 0.0066;
export const blurAt = (c: Cam3, d: number) => {
  const F = fpx(c.mm);
  const dist = c.D + d;
  const fd = c.D + c.focus;
  if (dist <= 1) return 40;
  return Math.min(40, ((c.dof ?? 1) * DOF_K * F * F * Math.abs(1 / fd - 1 / dist)) / c.N);
};

// Aerial perspective: fraction of sky colour mixed into a layer at depth d
export const hazeAt = (d: number, density = 1) => (d <= 300 ? 0 : Math.min(0.75, (1 - Math.exp(-(d - 300) / 7000)) * density));

// Solve a camera that puts world point (x, y, d) at screen (sx, sy) with on-screen scale `scale`
// for a given lens and camera height. This is how shots are authored.
export const frameOn = (
  p: {x: number; y: number; d: number},
  at: {sx: number; sy: number; scale: number},
  lens: {mm: number; h: number; N?: number; focus?: number; roll?: number},
): Cam3 => {
  const F = fpx(lens.mm);
  const D = F / at.scale - p.d;
  return {
    cx: p.x - (at.sx - W / 2) / at.scale,
    h: lens.h,
    D,
    hy: at.sy - (p.y + lens.h) * at.scale,
    mm: lens.mm,
    focus: lens.focus ?? p.d,
    N: lens.N ?? 2.8,
    roll: lens.roll ?? 0,
  };
};

// ---- moves: eased keyframes (never linear) ----
export const easeIO = (k: number) => {
  const x = Math.min(1, Math.max(0, k));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOutC = (k: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);

export type CamKey = [number, Cam3];
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpLog = (a: number, b: number, k: number) => Math.exp(lerp(Math.log(a), Math.log(b), k));

export const mixCam = (a: Cam3, b: Cam3, k: number): Cam3 => ({
  cx: lerp(a.cx, b.cx, k),
  h: lerp(a.h, b.h, k),
  D: lerpLog(a.D, b.D, k),
  hy: lerp(a.hy, b.hy, k),
  mm: lerpLog(a.mm, b.mm, k),
  focus: lerp(a.focus, b.focus, k),
  N: lerp(a.N, b.N, k),
  roll: lerp(a.roll, b.roll, k),
  dof: a.dof,
  haze: a.haze,
  bgDim: a.bgDim,
});

export const camAt = (keys: CamKey[], t: number, ease: (k: number) => number = easeIO): Cam3 => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, a] = keys[i];
    const [t1, b] = keys[i + 1];
    if (t <= t1) return mixCam(a, b, ease((t - t0) / (t1 - t0)));
  }
  return keys[keys.length - 1][1];
};

// rack focus helper: animate the focus depth between two planes
export const rack = (c: Cam3, from: number, to: number, k: number): Cam3 => ({...c, focus: lerp(from, to, easeIO(k))});

// Handheld micro-drift (±0.3 % of frame) + optional shake; returns a screen-space transform
const noise = (t: number, seed: number) =>
  Math.sin(t * 1.3 + seed) * 0.5 + Math.sin(t * 2.7 + seed * 2.1) * 0.3 + Math.sin(t * 5.1 + seed * 3.7) * 0.2;
export const handheld = (t: number, amt = 1, shake = 0) => {
  const dx = noise(t, 1) * W * 0.003 * amt + (shake ? (Math.sin(t * 97) > 0 ? 1 : -1) * shake : 0);
  const dy = noise(t, 2) * H * 0.002 * amt + (shake ? (Math.cos(t * 83) > 0 ? 1 : -1) * shake * 0.7 : 0);
  const rot = noise(t, 3) * 0.12 * amt;
  const sc = 1 + 0.004 * amt;
  return `translate(${W / 2 + dx} ${H / 2 + dy}) rotate(${rot}) scale(${sc}) translate(${-W / 2} ${-H / 2})`;
};
