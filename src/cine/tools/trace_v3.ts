// Per-frame screen positions of each visible character's root (feet) and head for FlatGeoV3Test08.
import {SPEC} from '../../flatgeo/Rig';
import {H, project, scaleAt} from '../camera';
import {FPS} from '../motion';
import {NIK_POP, SUMMIT} from '../scenes/beats08';
import {nikPoseV3} from '../scenes/nik08';
import {POS3, V3_FRAMES, shot3At} from '../scenes/plan08';
import {vikPoseV3} from '../scenes/vik08';

type Pt = [number, number];
const headOffset = (who: 'nik' | 'vik', p: ReturnType<typeof nikPoseV3>): Pt => {
  const S = SPEC[who];
  const sq = p.squash ?? 1;
  const lean = ((p.lean ?? 0) * Math.PI) / 180, sp = ((p.spine ?? 0) * Math.PI) / 180;
  const ny = (S.neckY + (p.headNod ?? 0) - (p.shrug ?? 0) * 0.8) * sq, hipY = S.hipY * sq;
  const bx = -Math.sin(sp) * (ny - hipY), by = hipY + Math.cos(sp) * (ny - hipY);
  return [bx * Math.cos(lean) - (by * Math.sin(lean)) / Math.sqrt(sq), bx * Math.sin(lean) + by * Math.cos(lean)];
};
// For every frame f we project the character at f and at f-1 with the SAME camera (frame f), so the
// step measures the character's own motion; the camera is checked separately by its acceleration.
type Row = {frame: number; shot: string; root: number; head: number};
const out: {nik: Row[]; vik: Row[]; cam: {frame: number; shot: string; acc: number}[]} = {nik: [], vik: [], cam: []};
const place = (shotId: string, who: 'nik' | 'vik', t: number) => {
  if (who === 'nik') {
    if (['S1', 'S2'].includes(shotId)) return {...POS3.nik, y: 0};
    if (shotId === 'S6') return {...POS3.nikYard, y: 0};
    if (['S10', 'S11'].includes(shotId) && t >= NIK_POP + 2 / FPS) return {x: SUMMIT.x, y: SUMMIT.y, d: 0};
  } else {
    if (['S3', 'S4'].includes(shotId)) return {...POS3.vik, y: 0};
    if (shotId === 'S9') return {x: 0, y: 0, d: 0};
  }
  return null;
};
const screenFn = (f: number) => {
  const t = f / FPS;
  const shot = shot3At(t);
  if (shot.set === 'yard') {
    const cam = shot.cam!(t);
    return (x: number, y: number, d: number): Pt => { const p = project(cam, x, y, d); return [p.x, p.y]; };
  }
  const mc = shot.mcam!(t);
  return (x: number, y: number): Pt => [540 + (x - mc.cx) * mc.s, 960 + (y - mc.cy) * mc.s];
};
for (let f = 1; f < V3_FRAMES; f++) {
  const t = f / FPS;
  const shot = shot3At(t);
  const prevShot = shot3At((f - 1) / FPS);
  const scr = screenFn(f);
  for (const who of ['nik', 'vik'] as const) {
    const pl = place(shot.id, who, t);
    const pl0 = place(prevShot.id, who, (f - 1) / FPS);
    if (!pl || !pl0 || prevShot.id !== shot.id) continue;
    const p1 = who === 'nik' ? nikPoseV3(t, f) : vikPoseV3(t, f);
    const p0 = who === 'nik' ? nikPoseV3((f - 1) / FPS, f - 1) : vikPoseV3((f - 1) / FPS, f - 1);
    const r1 = scr(pl.x, pl.y - (p1.lift ?? 0), pl.d), r0 = scr(pl.x, pl.y - (p0.lift ?? 0), pl.d);
    const h1o = headOffset(who, p1), h0o = headOffset(who, p0);
    const h1 = scr(pl.x + h1o[0], pl.y + h1o[1] - (p1.lift ?? 0), pl.d), h0 = scr(pl.x + h0o[0], pl.y + h0o[1] - (p0.lift ?? 0), pl.d);
    out[who].push({frame: f, shot: shot.id, root: Math.hypot(r1[0] - r0[0], r1[1] - r0[1]), head: Math.hypot(h1[0] - h0[0], h1[1] - h0[1])});
  }
  // camera acceleration: second difference of a fixed subject-plane point (px/frame²)
  if (f >= 2 && shot3At((f - 2) / FPS).id === shot.id && prevShot.id === shot.id) {
    // anchor: the world point at frame centre on the shot's focus plane at the shot's first frame
    const c0 = shot.set === 'yard' ? shot.cam!(shot.from) : null;
    const anchor = c0
      ? {x: c0.cx, y: (H / 2 - c0.hy) / scaleAt(c0, c0.focus) - c0.h, d: c0.focus}
      : {x: shot.mcam!(shot.from).cx, y: shot.mcam!(shot.from).cy, d: 0};
    const pts = [f - 2, f - 1, f].map((g) => screenFn(g)(anchor.x, anchor.y, anchor.d));
    out.cam.push({frame: f, shot: shot.id, acc: Math.hypot(pts[2][0] - 2 * pts[1][0] + pts[0][0], pts[2][1] - 2 * pts[1][1] + pts[0][1])});
  }
}
console.log(JSON.stringify(out));
