// Silverback gorilla rig for Short #13 (opt-in: nothing else imports it; Rig.tsx is unchanged).
// Same flat-geo kit as the cast: tapered limbs through the joints (limbD), 2-bone IK for arms and legs,
// the v3 mitten hands (HandShape), springs on the crown and shoulder fur, turn (3/4 views) and a spine pitch
// that foreshortens correctly (quadruped from the side, the front or the back).
// Body space: origin between the feet on the ground, y up = negative, px at scale 1 (Vik ≈ 512 tall).
// Gentle by design: calm amber eyes, no teeth anywhere, the open mouth is a soft dark oval.
import React, {useId} from 'react';
import {HandShape, Hand} from '../flatgeo/Rig';
import {ContactShadow, P, SHADOW, Shape, circleD, ellipseD, limbD, mix} from '../flatgeo/style';

export const GOR = {
  body: '#2B2B33', chest: '#3E3D47', saddle: '#B9BCC4', face: '#4A4650', brow: '#34313A', muzzle: '#57535E',
  eye: '#C98A3A', pupil: '#1E1A24', mouth: '#2A1A2A', hand: '#3C3A40', fur: '#45454F', rim: '#8FB2CE',
};
// geometry (px at scale 1)
export const GS = {
  torso: 236, shX: 86, hipX: 48, upper: 126, fore: 122, handR: 26, thigh: 84, shin: 74,
  headR: 54, armW0: 60, armW1: 42, legW0: 66, legW1: 48, torsoW: 230, hipW: 128,
};

export type GArm = {target: P; hand?: Hand; elbowOut?: boolean; wr?: number};
export type GLeg = {foot: P};
export type GPose = {
  turn?: number; // 0 front, +PI/2 profile facing screen right, -PI/2 facing left, PI back
  pitch?: number; // deg the spine tips toward the facing direction (65 = knuckle-walk, negative = lean back)
  pelvis?: P; // pelvis position (default [0, -152])
  armL?: GArm; // screen-left arm in the front view (side -1)
  armR?: GArm;
  legL?: GLeg;
  legR?: GLeg;
  headTurn?: number; // radians on top of `turn`
  headTilt?: number; // deg
  look?: [number, number];
  lid?: number; // 0..1 blink
  brow?: number; // -1 (frown) .. 1 (raised), mild
  mouth?: number; // 0 closed .. 1 open (soft oval, never teeth)
  breathe?: number; // 0..1 chest swell
  shrug?: number; // px, shoulders up (panting)
  fur?: number; // deg, spring follow-through on the tufts
  saddleSway?: number; // px along the back (walk follow-through)
};
// cool fur-edge rim from the left (sky light): the same silhouette, nudged up-left, behind the fill
const CoolRim: React.FC<{d: string; o?: number}> = ({d, o = 0.9}) => <path d={d} fill={GOR.rim} opacity={o} transform="translate(-5 -1.5)" />;

const rad = (d: number) => (d * Math.PI) / 180;
const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
const mul = (a: P, k: number): P => [a[0] * k, a[1] * k];

// two-bone IK: joint between a and the target, bending toward `bend` (a unit-ish screen direction)
const ik = (a: P, t: P, L1: number, L2: number, bend: P): {j: P; e: P} => {
  const vx = t[0] - a[0], vy = t[1] - a[1];
  const dd = Math.hypot(vx, vy) || 1;
  const d = Math.max(Math.abs(L1 - L2) + 1, Math.min(L1 + L2 - 1, dd));
  const ux = vx / dd, uy = vy / dd;
  const k = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, L1 * L1 - k * k));
  const c1: P = [a[0] + ux * k - uy * h, a[1] + uy * k + ux * h];
  const c2: P = [a[0] + ux * k + uy * h, a[1] + uy * k - ux * h];
  const s1 = (c1[0] - a[0]) * bend[0] + (c1[1] - a[1]) * bend[1];
  const s2 = (c2[0] - a[0]) * bend[0] + (c2[1] - a[1]) * bend[1];
  return {j: s1 > s2 ? c1 : c2, e: [a[0] + ux * d, a[1] + uy * d]};
};

// skeleton in body space (shared by the renderer and by scenes that need hand / head positions)
export const gorGeom = (pz: GPose) => {
  const th = pz.turn ?? 0;
  const st = Math.sin(th), ct = Math.cos(th);
  const pitch = rad(pz.pitch ?? 0);
  const P0: P = pz.pelvis ?? [0, -152];
  const shrug = pz.shrug ?? 0;
  // spine: forward component goes sideways in a profile view and into depth in the front/back view
  const sp: P = [Math.sin(pitch) * st, -Math.cos(pitch)];
  const spLen = Math.hypot(sp[0], sp[1]) || 1;
  const L = GS.torso * spLen + shrug * 0.6;
  const u: P = [sp[0] / spLen, sp[1] / spLen];
  const n: P = [-u[1], u[0]]; // perpendicular (screen right when upright)
  const SC = add(P0, mul(u, L));
  const wK = 0.6 + 0.4 * Math.abs(ct);
  const side3 = (s: number) => ({x: Math.sin(s * Math.PI / 2 + th), z: Math.cos(s * Math.PI / 2 + th)});
  const shoulder = (s: -1 | 1): P => add(SC, add(mul(n, GS.shX * side3(s).x * (0.55 + 0.45 * Math.abs(ct))), [0, -shrug * 0.4]));
  const hip = (s: -1 | 1): P => add(P0, [GS.hipX * side3(s).x, 0]);
  const fwd = st; // signed facing in screen x
  // head sits low and forward between the shoulders; it lifts to look ahead when the body pitches
  const HC = add(add(SC, mul(u, 26)), [fwd * (30 + 40 * Math.abs(Math.sin(pitch))), -10 * Math.abs(Math.sin(pitch)) + 6]);
  const arm = (s: -1 | 1, a?: GArm) => {
    const sp0 = shoulder(s);
    const tg = a?.target ?? add(sp0, [s * 24 * (0.4 + 0.6 * Math.abs(ct)) + fwd * 10, GS.upper + GS.fore - 10]);
    const sx = Math.sign(side3(s).x) || s; // the arm's screen side (it swaps when seen from behind)
    const bend: P = a?.elbowOut ? [sx * Math.abs(ct) + 0.0001, 0.75] : [-fwd * 0.8 + sx * 0.4 * Math.abs(ct), -0.2];
    const {j, e} = ik(sp0, tg, GS.upper, GS.fore, bend);
    const dl = Math.hypot(e[0] - j[0], e[1] - j[1]) || 1;
    return {sp: sp0, el: j, wr: e, d2: [(e[0] - j[0]) / dl, (e[1] - j[1]) / dl] as P, z: side3(s).z};
  };
  const leg = (s: -1 | 1, l?: GLeg) => {
    const h = hip(s);
    const ft = l?.foot ?? [s * 56 * (0.45 + 0.55 * Math.abs(ct)), 0];
    const sx = Math.sign(side3(s).x) || s;
    const bend: P = [fwd * 1 + sx * 0.22 * Math.abs(ct), -0.6 * Math.abs(ct)];
    const {j, e} = ik(h, add(ft, [0, -16]), GS.thigh, GS.shin, bend);
    return {hp: h, kn: j, an: e, z: side3(s).z};
  };
  return {th, st, ct, u, n, L, SC, P0, HC, wK, fwd, arm, leg, pitch};
};
export const gorHand = (pz: GPose, s: -1 | 1): P => {
  const g = gorGeom(pz);
  const a = g.arm(s, s === -1 ? pz.armL : pz.armR);
  return [a.wr[0] + a.d2[0] * GS.handR * 1.4, a.wr[1] + a.d2[1] * GS.handR * 1.4];
};
export const gorHead = (pz: GPose): P => gorGeom(pz).HC;

// ---------- head ----------
const GHead: React.FC<{pz: GPose; th: number; id: string}> = ({pz, th, id}) => {
  const R = GS.headR;
  const back = Math.cos(th) < -0.25;
  const st = back ? 0 : Math.sin(th);
  const ast = Math.abs(st);
  const fx = (phi: number) => R * Math.sin(phi + th);
  const vis = (phi: number) => Math.cos(phi + th);
  const sway = pz.fur ?? 0;
  const crestX = -st * R * 0.25;
  // skull with the sagittal crest (a soft peak toward the back of the head)
  const skull = `M ${-R * 0.98} ${R * 0.3} Q ${-R * 1.08} ${-R * 0.5} ${-R * 0.55 + crestX * 0.5} ${-R * 0.95} Q ${crestX - R * 0.2} ${-R * 1.32} ${crestX} ${-R * 1.4} Q ${crestX + R * 0.2} ${-R * 1.32} ${R * 0.55 + crestX * 0.5} ${-R * 0.95} Q ${R * 1.08} ${-R * 0.5} ${R * 0.98} ${R * 0.3} Q ${R * 0.85} ${R * 0.95} 0 ${R * 1.02} Q ${-R * 0.85} ${R * 0.95} ${-R * 0.98} ${R * 0.3} Z`;
  const tufts = [-1, 0, 1].map((k) => {
    const bx = crestX + k * R * 0.22, by = -R * 1.3 + Math.abs(k) * R * 0.08;
    const tip: P = [bx + k * R * 0.12 + sway * 0.9, by - R * 0.3 + Math.abs(sway) * 0.15];
    return <path key={k} d={`M ${bx - R * 0.11} ${by + 4} Q ${(bx + tip[0]) / 2 - 3} ${(by + tip[1]) / 2} ${tip[0]} ${tip[1]} Q ${(bx + tip[0]) / 2 + 5} ${(by + tip[1]) / 2 + 2} ${bx + R * 0.11} ${by + 4} Z`} fill={GOR.body} />;
  });
  if (back) {
    return (
      <g>
        <Shape d={skull} c={GOR.body} rim={0} />
        {tufts}
        <path d={`M ${-R * 0.5} ${-R * 0.6} Q 0 ${-R * 0.9} ${R * 0.5} ${-R * 0.6}`} stroke={GOR.fur} strokeWidth={R * 0.06} strokeLinecap="round" fill="none" opacity={0.6} />
      </g>
    );
  }
  const look = pz.look ?? [0, 0];
  const lid = pz.lid ?? 0;
  const brow = pz.brow ?? 0;
  const mo = pz.mouth ?? 0;
  // face mask, brow ridge, muzzle (it protrudes past the silhouette in profile)
  const faceX = fx(0) * 0.8;
  const muzX = fx(0) * 0.92 + st * R * 0.22;
  const eye = (s: -1 | 1) => {
    const phi = s * 0.34;
    const v = vis(phi);
    if (v < 0.12) return null;
    const ex = fx(phi) * 0.95, ey = -R * 0.04;
    const rx = R * 0.17 * Math.max(0.3, v), ry = R * 0.13;
    const px = ex + look[0] * rx * 0.4 + st * rx * 0.25, py = ey + look[1] * ry * 0.3;
    const cid = `ge${id}${s}`;
    return (
      <g key={s}>
        <clipPath id={cid}><path d={ellipseD(ex, ey, rx, ry)} /></clipPath>
        <path d={ellipseD(ex, ey, rx * 1.35, ry * 1.5)} fill={mix(GOR.face, SHADOW, 0.25)} />
        <path d={ellipseD(ex, ey, rx, ry)} fill={GOR.eye} />
        <g clipPath={`url(#${cid})`}>
          <path d={ellipseD(px, py, ry * 0.62 * Math.max(0.5, v), ry * 0.62)} fill={GOR.pupil} />
          <circle cx={px - ry * 0.28} cy={py - ry * 0.32} r={ry * 0.3} fill="#FFF6E2" />
          {lid > 0.01 ? <rect x={ex - rx - 2} y={ey - ry - 2} width={2 * rx + 4} height={lid * 2 * ry + 2} fill={GOR.face} /> : null}
        </g>
      </g>
    );
  };
  const browY = -R * (0.24 + 0.05 * brow);
  const browW = R * 1.32 * Math.max(0.45, Math.abs(Math.cos(th)) * 0.8 + 0.2);
  const browX = fx(0) * 0.86;
  const mouthY = R * 0.66;
  return (
    <g>
      {/* ears, set low on the side of the head */}
      {([-1, 1] as const).map((s) => {
        const phi = s * Math.PI * 0.46;
        return vis(phi) > -0.2 ? <Shape key={s} d={circleD(fx(phi) * 0.98, R * 0.12, R * 0.15)} c={GOR.face} rim={0} /> : null;
      })}
      <CoolRim d={skull} />
      <Shape d={skull} c={GOR.body} rim={2} rimO={0.25} />
      {tufts}
      {/* face mask */}
      <Shape d={ellipseD(faceX, R * 0.2, R * 0.74 * Math.max(0.55, Math.abs(Math.cos(th))), R * 0.72)} c={GOR.face} rim={0} />
      {/* muzzle */}
      <Shape d={ellipseD(muzX, R * 0.5, R * (0.5 + 0.08 * ast), R * 0.38)} c={GOR.muzzle} rim={0} />
      {/* nose: broad nostril pad */}
      <path d={ellipseD(muzX + st * R * 0.08, R * 0.28, R * 0.26 * Math.max(0.5, Math.abs(Math.cos(th))), R * 0.14)} fill={mix(GOR.muzzle, SHADOW, 0.15)} />
      {[-1, 1].map((s) => (Math.cos(th + s * 0.5) > 0.2 ? <path key={s} d={ellipseD(muzX + st * R * 0.1 + s * R * 0.1 * Math.abs(Math.cos(th)), R * 0.32, R * 0.06, R * 0.045)} fill={GOR.pupil} opacity={0.85} /> : null))}
      {eye(-1)}
      {eye(1)}
      {/* brow ridge (lit from above) */}
      <path d={`M ${browX - browW / 2} ${browY + R * 0.06} Q ${browX} ${browY - R * 0.14} ${browX + browW / 2} ${browY + R * 0.06} Q ${browX + browW * 0.4} ${browY + R * 0.2} ${browX} ${browY + R * 0.13} Q ${browX - browW * 0.4} ${browY + R * 0.2} ${browX - browW / 2} ${browY + R * 0.06} Z`} fill={GOR.brow} />
      <path d={`M ${browX - browW * 0.42} ${browY + R * 0.01} Q ${browX} ${browY - R * 0.1} ${browX + browW * 0.42} ${browY + R * 0.01}`} stroke="#7A7682" strokeWidth={R * 0.055} strokeLinecap="round" fill="none" />
      {/* mouth: a calm line, or a soft dark oval when open (no teeth, ever) */}
      {mo > 0.06 ? (
        <path d={ellipseD(muzX + st * R * 0.1, mouthY, R * (0.2 + 0.06 * mo) * Math.max(0.55, Math.abs(Math.cos(th))), R * 0.14 * mo)} fill={GOR.mouth} />
      ) : (
        <path d={`M ${muzX - R * 0.24 * Math.max(0.5, Math.abs(Math.cos(th))) + st * R * 0.1} ${mouthY} Q ${muzX + st * R * 0.1} ${mouthY + R * 0.04} ${muzX + R * 0.24 * Math.max(0.5, Math.abs(Math.cos(th))) + st * R * 0.1} ${mouthY - R * 0.01}`} stroke={GOR.mouth} strokeWidth={R * 0.055} strokeLinecap="round" fill="none" />
      )}
      {mo <= 0.06 ? <path d={`M ${muzX - R * 0.14 + st * R * 0.1} ${mouthY + R * 0.11} Q ${muzX + st * R * 0.1} ${mouthY + R * 0.15} ${muzX + R * 0.14 + st * R * 0.1} ${mouthY + R * 0.11}`} stroke="#6E6A76" strokeWidth={R * 0.035} strokeLinecap="round" fill="none" opacity={0.8} /> : null}
    </g>
  );
};

// ---------- the gorilla ----------
export const Gorilla: React.FC<{pose: GPose; shadow?: boolean; holdR?: React.ReactNode; holdL?: React.ReactNode}> = ({pose, shadow = true, holdR, holdL}) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const g = gorGeom(pose);
  const {th, ct, u, L, P0, HC, wK} = g;
  const back = ct < -0.25;
  const ang = (Math.atan2(u[0], -u[1]) * 180) / Math.PI; // torso rotation
  const br = 1 + 0.04 * (pose.breathe ?? 0);
  const sway = pose.fur ?? 0;

  // torso barrel in its own frame: pelvis at (0,0), shoulders at (0,-L)
  const tw = (GS.torsoW / 2) * wK * br, hw = (GS.hipW / 2) * wK;
  const hump = 22 + 18 * Math.abs(Math.sin(g.pitch));
  const torsoD = `M ${-hw} ${-8} Q ${-hw - 18} ${-L * 0.45} ${-tw} ${-L * 0.82} Q ${-tw + 6} ${-L - hump * 0.6} ${-tw * 0.4} ${-L - hump} Q 0 ${-L - hump - 10} ${tw * 0.4} ${-L - hump} Q ${tw - 6} ${-L - hump * 0.6} ${tw} ${-L * 0.82} Q ${hw + 18} ${-L * 0.45} ${hw} ${-8} Q ${hw * 0.6} ${18} 0 ${18} Q ${-hw * 0.6} ${18} ${-hw} ${-8} Z`;
  const cid = `gt${id}`;
  const fwdX = g.fwd; // which way the chest faces in screen x (profile)
  const chestO = Math.max(0, ct) * 0.9 + Math.abs(g.st) * 0.35 * (ct > -0.2 ? 1 : 0);
  const torso = (
    <g transform={`translate(${P0[0]} ${P0[1]}) rotate(${ang})`}>
      <clipPath id={cid}><path d={torsoD} /></clipPath>
      <CoolRim d={torsoD} o={0.75} />
      <Shape d={torsoD} c={GOR.body} rim={2} rimO={0.25} />
      <g clipPath={`url(#${cid})`}>
        {/* silver saddle: across the back and hips (big from behind, a stripe along the back in profile, hip flashes from the front) */}
        {back ? (
          <path d={ellipseD((pose.saddleSway ?? 0) * 0.6, -L * 0.4, tw * 0.56, L * 0.3)} fill={GOR.saddle} />
        ) : Math.abs(g.st) > 0.5 ? (
          // a crescent along the back edge, wider the more the body turns side-on
          <path d={ellipseD(-fwdX * tw * 1.08, -L * 0.4 + (pose.saddleSway ?? 0), tw * (0.62 * (Math.abs(g.st) - 0.5) / 0.5 + 0.06), L * 0.38)} fill={GOR.saddle} />
        ) : null}
        {/* silver flecks blending the saddle edge */}
        {(back ? [-0.5, -0.2, 0.2, 0.5] : [-0.3, 0, 0.3]).map((k, i) => (
          <path key={i} d={`M ${(back ? k * tw : -fwdX * tw * (0.3 + 0.2 * i) + (Math.abs(g.st) > 0.35 ? 0 : k * tw * 2))} ${-L * (back ? 0.75 : 0.62)} q 6 10 2 22`} stroke={GOR.saddle} strokeWidth={5} strokeLinecap="round" fill="none" opacity={Math.abs(g.st) > 0.35 || back ? 0.6 : 0} />
        ))}
        {/* lighter chest plates (front / 3-4) */}
        {chestO > 0.05 && !back ? (
          <g opacity={Math.min(1, chestO)}>
            {/* pecs: two plates with a lit top edge and a dark seam, separate from the arms */}
            {[fwdX * tw * 0.28 - tw * 0.3 * Math.max(0, ct), ...(ct > 0.5 ? [tw * 0.3] : [])].map((x, i) => (
              <g key={i}>
                <path d={ellipseD(x, -L * 0.7, tw * 0.37 * Math.max(0.5, ct), L * 0.17)} fill={GOR.chest} />
                <path d={`M ${x - tw * 0.28 * Math.max(0.5, ct)} ${-L * 0.79} Q ${x} ${-L * 0.86} ${x + tw * 0.28 * Math.max(0.5, ct)} ${-L * 0.79}`} stroke="#55535F" strokeWidth={5} strokeLinecap="round" fill="none" />
              </g>
            ))}
            {ct > 0.5 ? <path d={`M 0 ${-L * 0.84} L 0 ${-L * 0.56}`} stroke={GOR.body} strokeWidth={7} strokeLinecap="round" /> : null}
            <path d={ellipseD(fwdX * tw * 0.2, -L * 0.36, tw * 0.5 * Math.max(0.5, ct), L * 0.22)} fill={mix(GOR.chest, GOR.body, 0.4)} />
          </g>
        ) : null}
        {/* fur ticks for texture */}
        {[[-0.55, 0.9], [0.5, 0.86], [-0.2, 0.5], [0.3, 0.3], [-0.6, 0.25]].map(([x, y], i) => (
          <path key={`f${i}`} d={`M ${x * tw} ${-L * y} q ${4 + sway * 0.3} 9 ${1 + sway * 0.4} 18`} stroke={GOR.fur} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.5} />
        ))}
      </g>
    </g>
  );

  const armEl = (s: -1 | 1, a?: GArm) => {
    const r = g.arm(s, a);
    const handAng = (Math.atan2(r.d2[1], r.d2[0]) * 180) / Math.PI - 90 + s * (a?.wr ?? 0);
    const hand = a?.hand ?? 'open';
    // shoulder fur tufts (spring) on the deltoid
    const tuft = [0, 1, 2].map((k) => {
      const bx = r.sp[0] + s * (8 + k * 10) * Math.abs(ct) - g.fwd * k * 6, by = r.sp[1] - 18 + k * 8;
      return <path key={k} d={`M ${bx - 9} ${by} Q ${bx + s * 6 + sway} ${by - 26} ${bx + s * 16 + sway * 1.4} ${by - 30} Q ${bx + s * 10} ${by - 12} ${bx + 9} ${by + 2} Z`} fill={GOR.body} />;
    });
    return {
      z: r.z,
      el: (
        <g key={`a${s}`}>
          <CoolRim d={limbD(r.sp, r.el, r.wr, GS.armW0, GS.armW1)} />
          <Shape d={limbD(r.sp, r.el, r.wr, GS.armW0, GS.armW1)} c={GOR.body} rim={2} rimO={0.25} />
          {/* forearm fur edge */}
          <path d={`M ${r.el[0]} ${r.el[1]} q ${-s * 10} 14 ${-s * 4} 30`} stroke={GOR.fur} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.5} />
          {tuft}
          <g transform={`translate(${r.wr[0] + r.d2[0] * GS.handR * 0.6} ${r.wr[1] + r.d2[1] * GS.handR * 0.6}) rotate(${handAng})`}>
            <HandShape h={hand} r={GS.handR} c={GOR.hand} mirror={s === 1} />
            {s === 1 ? holdR : holdL}
          </g>
        </g>
      ),
    };
  };
  const legEl = (s: -1 | 1, l?: GLeg) => {
    const r = g.leg(s, l);
    const fx = r.an[0] + g.fwd * 22 + s * 10 * Math.abs(ct);
    return {
      z: r.z,
      el: (
        <g key={`l${s}`}>
          <CoolRim d={limbD(r.hp, r.kn, r.an, GS.legW0, GS.legW1)} o={0.7} />
          <Shape d={limbD(r.hp, r.kn, r.an, GS.legW0, GS.legW1)} c={GOR.body} rim={1} rimO={0.25} />
          {/* silver on the thigh (front / side) */}
          <Shape d={ellipseD(fx, r.an[1] + 6, 36 * (0.65 + 0.35 * Math.abs(g.st)) + 8, 16)} c={GOR.hand} rim={1} rimO={0.25} />
          <path d={ellipseD(fx + g.fwd * 26 + s * 18 * Math.abs(ct), r.an[1] + 10, 9, 7)} fill={mix(GOR.hand, SHADOW, 0.25)} />
        </g>
      ),
    };
  };

  const arms = [armEl(-1, pose.armL), armEl(1, pose.armR)];
  const legs = [legEl(-1, pose.legL), legEl(1, pose.legR)];
  const headAng = (pose.headTilt ?? 0) + ang * 0.25;
  const thH = th + (pose.headTurn ?? 0);
  const head = (
    <g transform={`translate(${HC[0]} ${HC[1]}) rotate(${headAng})`}>
      <GHead pz={pose} th={thH} id={id} />
    </g>
  );
  // draw order: far limbs, torso, head, near limbs (from behind the head sits under the shoulders)
  return (
    <g>
      {shadow ? <ContactShadow rx={120 + 90 * Math.abs(Math.sin(g.pitch)) * Math.abs(g.st)} /> : null}
      {legs.filter((l) => l.z < -0.25).map((l) => l.el)}
      {arms.filter((a) => a.z < -0.25).map((a) => a.el)}
      {back ? head : null}
      {torso}
      {legs.filter((l) => l.z >= -0.25).map((l) => l.el)}
      {back ? null : head}
      {arms.filter((a) => a.z >= -0.25).map((a) => a.el)}
    </g>
  );
};

// ---------- pose library ----------
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
// standing upright, calm
export const gStand = (t: number, turn = 0): GPose => ({
  turn, pelvis: [0, -160 + Math.sin(t * 2.2) * 1.5], breathe: 0.5 + 0.5 * Math.sin(t * 2.2), fur: Math.sin(t * 1.7) * 3,
});
// chest-beat: upright, hands cupped, quick alternating beats against the chest (k = 0..1 intensity)
export const gChestBeat = (t: number, k = 1, turn = 0): GPose => {
  const hz = 2.4; // each hand; 4.8 beats a second in all
  const hit = (o: number) => Math.pow(0.5 + 0.5 * Math.cos(2 * Math.PI * (hz * t + o)), 3);
  const L = hit(0), R = hit(0.5);
  const tgt = (s: -1 | 1, h: number): P => [s * (104 - 74 * h * k), -300 + 14 * h * k - 26 * (1 - k)];
  return {
    turn, pelvis: [0, -164 + Math.sin(t * 9.6) * 2 * k], breathe: 0.6 + 0.4 * k, headTilt: -8 * k, mouth: 0.55 * k, brow: 0.2 * k,
    armL: {target: tgt(-1, L), hand: 'open', elbowOut: true, wr: 60}, armR: {target: tgt(1, R), hand: 'open', elbowOut: true, wr: 60},
    legL: {foot: [-66, 0]}, legR: {foot: [66, 0]}, fur: Math.sin(t * 19) * 6 * k, shrug: 4 * k,
  };
};
// knuckle-walk: 4-beat gait in diagonal pairs (LH, RF, RH, LF), ~1.2 s a cycle. `p` = gait phase 0..1,
// `f` = +1 facing screen right / -1 left. Arms longer than legs: the back slopes down from the shoulders to the rump,
// weight on the knuckles (fists, fingers curled under). Head bob, shoulder roll and saddle sway follow the steps.
export const GAIT_S = 150; // stride (px); ground speed = GAIT_S / (0.62 · cycle)
export const GAIT_T = 1.2; // s per cycle
export const GAIT_V = GAIT_S / (0.62 * GAIT_T);
export const gKnuckleWalk = (p: number, f: 1 | -1 = 1, turn?: number): GPose => {
  const th = turn ?? (f * Math.PI) / 2;
  const fw = Math.sin(th); // forward in screen x
  const limb = (o: number, base: number, lift: number): P => {
    const q = (((p + o) % 1) + 1) % 1;
    if (q < 0.62) return [base + fw * (GAIT_S / 2 - (GAIT_S * q) / 0.62), 0];
    const k = (q - 0.62) / 0.38;
    return [base + fw * (-GAIT_S / 2 + GAIT_S * k), -lift * Math.sin(Math.PI * k)];
  };
  const shX = fw * 196; // shoulders ahead of the feet
  const hL = limb(0, shX - 12 * fw, 40), fR = limb(0.12, -8 * fw, 28), hR = limb(0.5, shX + 8 * fw, 40), fL = limb(0.62, 12 * fw, 28);
  const bob = Math.sin(4 * Math.PI * p);
  const ct = Math.cos(th);
  const spread = (s: number) => s * 46 * Math.abs(ct);
  return {
    turn: th, pitch: 57, pelvis: [0, -146 + bob * 4],
    armL: {target: [hL[0] + spread(-1), hL[1] - GS.handR * 1.2], hand: 'fist'}, armR: {target: [hR[0] + spread(1), hR[1] - GS.handR * 1.2], hand: 'fist'},
    legL: {foot: [fL[0] + spread(-1), fL[1]]}, legR: {foot: [fR[0] + spread(1), fR[1]]},
    headTilt: -10 * Math.abs(fw) + Math.sin(4 * Math.PI * p + 0.6) * 4, shrug: Math.sin(4 * Math.PI * p + 0.3) * 6,
    saddleSway: Math.sin(2 * Math.PI * p) * 8, fur: Math.sin(2 * Math.PI * p * 2) * 4, breathe: 0.3,
  };
};
// walking away from camera on all fours (back view): shoulders rock, hands and feet step in turn
export const gWalkAway = (p: number, turn = Math.PI): GPose => {
  const step = (o: number) => { const q = (((p + o) % 1) + 1) % 1; return q < 0.62 ? 0 : Math.sin(Math.PI * (q - 0.62) / 0.38); };
  const rock = Math.sin(2 * Math.PI * p) * 6;
  return {
    turn, pitch: 48, pelvis: [rock * 0.5, -140 + Math.sin(4 * Math.PI * p) * 4], saddleSway: rock,
    // seen from behind the rig's left side is on screen right
    armL: {target: [118 + rock, -GS.handR * 1.3 - 26 * step(0)], hand: 'fist'}, armR: {target: [-118 + rock, -GS.handR * 1.3 - 26 * step(0.5)], hand: 'fist'},
    legL: {foot: [64, -22 * step(0.25)]}, legR: {foot: [-64, -22 * step(0.75)]}, fur: Math.sin(2 * Math.PI * p * 2) * 4,
  };
};
// seated on the grass, calm (front or 3/4)
export const gSit = (t: number, turn = 0): GPose => {
  const ct = Math.cos(turn), fw = Math.sin(turn);
  return {
    turn, pelvis: [0, -62], pitch: 6, breathe: 0.5 + 0.5 * Math.sin(t * 2), fur: Math.sin(t * 1.4) * 3,
    legL: {foot: [-120 * Math.abs(ct) + fw * 110, -6]}, legR: {foot: [120 * Math.abs(ct) + fw * 150, -6]},
    armL: {target: [-92 * Math.abs(ct) + fw * 80, -86], hand: 'fist'}, armR: {target: [92 * Math.abs(ct) + fw * 120, -82], hand: 'fist'},
  };
};
// pulling a rope that runs toward `f` (screen x sign): lean back, both hands forward on the rope; `strain` 0..1
export const gPull = (t: number, f: 1 | -1, strain = 1, ropeY = -236): GPose => {
  const th = (f * Math.PI) / 2 * 0.82; // a 3/4 profile so the face still reads
  return {
    turn: th, pitch: -16 * strain - 2, pelvis: [-f * 26 * strain, -140 - 5 * Math.sin(t * 6) * strain],
    armL: {target: [f * 140, ropeY], hand: 'fist'}, armR: {target: [f * 188, ropeY + 8], hand: 'fist'},
    legL: {foot: [f * 84, 0]}, legR: {foot: [-f * 96, 0]}, headTilt: -6 * f, brow: -0.3 * strain, mouth: 0.15 * strain,
    fur: Math.sin(t * 7) * 3 * strain, breathe: 0.8,
  };
};
// panting after the burst: shoulders heave, soft open mouth
export const gPant = (t: number, base: GPose, k = 1): GPose => ({
  ...base, shrug: (6 + 6 * Math.sin(t * 8)) * k, mouth: clamp01(0.45 + 0.35 * Math.sin(t * 8)) * k + (base.mouth ?? 0) * (1 - k),
  breathe: 0.5 + 0.5 * Math.sin(t * 8), headTilt: (base.headTilt ?? 0) + 4 * k,
});
