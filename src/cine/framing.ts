// Framing kit (DIRECTOR Part 3B), moved out of plan14s.ts for every Short from #15 on (plan14s keeps its own copy).
// duo(x0, x1): a full-body framing that fits world x0..x1 inside the side margins and keeps heads below FRAME.headTop.
import {Cam3, W, frameOn} from './camera';

export const LOOK = {dof: 0.5, haze: 0.4, bgDim: 0.08};
export const L = (c: Cam3): Cam3 => ({...c, ...LOOK});
export const FRAME = {cardY: 0.12, headTop: 0.2, feet: 0.7, caption: 0.78, side: 0.05};
const H = 1920;
export const duo = (x0: number, x1: number, o: {mm?: number; h?: number; maxH?: number; feet?: number; d?: number; y?: number} = {}): Cam3 => {
  const fit = ((1 - 2 * FRAME.side) * W) / (x1 - x0);
  const tall = (((o.feet ?? FRAME.feet) - FRAME.headTop) * H) / (o.maxH ?? 540);
  return L(frameOn({x: (x0 + x1) / 2, y: o.y ?? 0, d: o.d ?? 0}, {sx: W / 2, sy: (o.feet ?? FRAME.feet) * H, scale: Math.min(fit, tall)}, {mm: o.mm ?? 35, h: o.h ?? 300, N: 4, focus: o.d ?? 0}));
};
// a framing on a point (x, y, d) at screen (sx, sy) and scale
export const on = (x: number, y: number, d: number, sy: number, scale: number, mm = 35, h = 260, sx = 0.5): Cam3 =>
  L(frameOn({x, y, d}, {sx: sx * W, sy: sy * H, scale}, {mm, h, N: 3.2, focus: d}));
