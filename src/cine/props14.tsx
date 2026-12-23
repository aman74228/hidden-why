// Short #14 costumes and props (opt-in, used only by Sam14). All armour is drawn in the Puppet's body (spine) space:
// cuirass/breastplate through `vest` (over the torso, under the head and beard), plates on the arm bones through `over`
// (computed from the same v2 arm geometry, so a plate can never float or slide when the arm moves).
import React from 'react';
import {Arm, Pose, SPEC, armGeom2} from '../flatgeo/Rig';
import {P, Who, circleD, ellipseD, mix, rrectD} from '../flatgeo/style';

export const ARM = {
  red: '#A3322B', redDk: '#7A231F', redLt: '#C9503F', lace: '#2B2244', gold: '#D9A441',
  steel: '#B9C2CC', steelDk: '#8C96A4', steelLt: '#EEF3F8', steelLine: '#6E7888', cream: '#F2E8D2',
};
const deg = (r: number) => (r * 180) / Math.PI;

// torso frame of a Puppet (same numbers Rig.tsx draws the torso with)
const torsoFrame = (who: Who, pose: Pose) => {
  const S = SPEC[who];
  const th = pose.turn ?? 0;
  const widthK = 0.62 + 0.38 * Math.abs(Math.cos(th));
  const tw = S.torsoWT * widthK * (1 + 0.05 * (pose.breathe ?? 0)), bw = S.torsoWB * widthK;
  const top = S.torsoTop - (pose.shrug ?? 0) * 0.7, bot = S.torsoBot;
  return {S, th, tw, bw, top, bot, ox: Math.sin(th) * tw * 0.28, back: Math.cos(th) < -0.2};
};

// ---------- Vik the samurai: red lacquer cuirass of laced lames + skirt plates ----------
export const SamuraiVest: React.FC<{pose: Pose}> = ({pose}) => {
  const {tw, bw, top, bot, ox} = torsoFrame('vik', pose);
  const sway = pose.coatSway ?? 0;
  const waist = bot - 34; // the cuirass stops at a sash: chest / waist / skirt read as three shapes, never one tube
  const rows = 4, h = waist - top - 4;
  const wAt = (k: number) => (tw * 1.1 + (bw * 0.96 - tw * 1.1) * k);
  return (
    <g>
      {/* skirt plates (kusazuri): flare out from the sash and swing with the coat spring */}
      {[-1.5, -0.5, 0.5, 1.5].map((k, i) => {
        const x = k * bw * 0.27;
        return (
          <g key={i} transform={`rotate(${sway * 0.8 - k * 7} ${x} ${waist + 16})`}>
            <path d={rrectD(x - bw * 0.145, waist + 14, bw * 0.29, 66, 7)} fill={i % 2 ? ARM.red : ARM.redDk} />
            {[0, 1].map((r) => <path key={r} d={`M ${x - bw * 0.13} ${waist + 38 + r * 20} l ${bw * 0.26} 0`} stroke={ARM.lace} strokeWidth={3} opacity={0.55} />)}
          </g>
        );
      })}
      <path d={`M ${-wAt(0) / 2} ${top + 14} Q ${-wAt(0) / 2} ${top + 2} ${-wAt(0) / 2 + 14} ${top + 2} L ${wAt(0) / 2 - 14} ${top + 2} Q ${wAt(0) / 2} ${top + 2} ${wAt(0) / 2} ${top + 14} L ${wAt(1) / 2} ${waist + 6} L ${-wAt(1) / 2} ${waist + 6} Z`} fill={ARM.red} />
      {/* light from the sun side */}
      <path d={`M ${ox + tw * 0.08} ${top + 4} L ${wAt(0) / 2 - 12} ${top + 4} Q ${wAt(0) / 2 - 3} ${top + 6} ${wAt(0) / 2 - 3} ${top + 16} L ${wAt(1) / 2 - 3} ${waist + 4} L ${ox + bw * 0.06} ${waist + 4} Z`} fill={ARM.redLt} opacity={0.75} />
      {Array.from({length: rows - 1}).map((_, r) => {
        const k = (r + 1) / rows, y = top + 4 + h * k;
        return <path key={r} d={`M ${-wAt(k) / 2 + 3} ${y} Q ${ox} ${y + 7} ${wAt(k) / 2 - 3} ${y}`} stroke={ARM.redDk} strokeWidth={4} fill="none" />;
      })}
      <path d={`M ${-tw * 0.42} ${top + 5} Q ${ox * 0.6} ${top + 26} ${tw * 0.42} ${top + 5}`} stroke={ARM.gold} strokeWidth={6} fill="none" strokeLinecap="round" />
      {/* sash */}
      <path d={rrectD(-wAt(1) / 2 - 3, waist, wAt(1) + 6, 22, 9)} fill={ARM.lace} />
      <path d={rrectD(ox - 9, waist - 2, 18, 26, 6)} fill={ARM.gold} />
    </g>
  );
};
// shoulder guards (sode) hang from the shoulder along the upper arm; near arms only (far ones are behind the torso)
export const SamuraiArms: React.FC<{pose: Pose}> = ({pose}) => <ArmPlates who="vik" pose={pose} kind="sode" />;

// ---------- Gus the knight: rounded breastplate, cream shawl tucked at the neck, pauldrons + upper-arm plates ----------
export const KnightVest: React.FC<{pose: Pose; who?: Who; tight?: number}> = ({pose, who = 'gus', tight = 0}) => {
  const {tw, bw, top, bot, ox} = torsoFrame(who, pose);
  // `tight` (S12): the plate is Gus's size on Vik — short (stops at the ribs) and wide
  const pw = (who === 'gus' ? Math.max(tw, bw) * 1.04 : Math.max(tw, bw) * 1.32);
  const ph = who === 'gus' ? bot - top + 6 : (bot - top) * (1 - 0.42 * tight);
  const y0 = top + (who === 'gus' ? 2 : 4);
  const d = `M ${-pw * 0.46} ${y0} Q 0 ${y0 - 10} ${pw * 0.46} ${y0} Q ${pw * 0.56} ${y0 + ph * 0.45} ${pw * 0.42} ${y0 + ph} Q 0 ${y0 + ph + 18} ${-pw * 0.42} ${y0 + ph} Q ${-pw * 0.56} ${y0 + ph * 0.45} ${-pw * 0.46} ${y0} Z`;
  return (
    <g>
      <path d={d} fill={ARM.steel} />
      <path d={`M ${pw * 0.12 + ox} ${y0 + ph * 0.6} Q ${pw * 0.42} ${y0 + ph * 0.35} ${pw * 0.4} ${y0 + 6} L ${pw * 0.46} ${y0} Q ${pw * 0.56} ${y0 + ph * 0.45} ${pw * 0.42} ${y0 + ph} Q ${pw * 0.2} ${y0 + ph + 10} ${pw * 0.12 + ox} ${y0 + ph * 0.6} Z`} fill={ARM.steelDk} opacity={0.55} />
      {/* the one strong vertical highlight (the curve) */}
      <path d={`M ${ox - pw * 0.08} ${y0 + 12} Q ${ox - pw * 0.13} ${y0 + ph * 0.5} ${ox - pw * 0.06} ${y0 + ph - 8}`} stroke={ARM.steelLt} strokeWidth={Math.max(8, pw * 0.07)} strokeLinecap="round" fill="none" />
      <path d={`M ${ox} ${y0 + 6} L ${ox} ${y0 + ph - 4}`} stroke={ARM.steelLine} strokeWidth={3} opacity={0.6} />
      {/* fauld (belly lame) */}
      {who === 'gus' ? <path d={`M ${-pw * 0.42} ${y0 + ph - 6} Q 0 ${y0 + ph + 26} ${pw * 0.42} ${y0 + ph - 6}`} stroke={ARM.steelLine} strokeWidth={4} fill="none" /> : null}
      {[-0.36, 0.36].map((u) => <path key={u} d={circleD(u * pw, y0 + 14, 5)} fill={ARM.steelLine} />)}
      {/* cream shawl tucked at the neck */}
      {who === 'gus' ? <path d={`M ${-tw * 0.28} ${top - 6} Q 0 ${top + 26} ${tw * 0.28} ${top - 6} L ${tw * 0.2} ${top + 14} Q 0 ${top + 34} ${-tw * 0.2} ${top + 14} Z`} fill={ARM.cream} /> : null}
    </g>
  );
};
export const KnightArms: React.FC<{pose: Pose; who?: Who}> = ({pose, who = 'gus'}) => <ArmPlates who={who} pose={pose} kind="plate" />;

const ArmPlates: React.FC<{who: Who; pose: Pose; kind: 'sode' | 'plate'}> = ({who, pose, kind}) => {
  const th = pose.turn ?? 0;
  const out: React.ReactNode[] = [];
  ([-1, 1] as const).forEach((side) => {
    const z = Math.cos(side * Math.PI / 2 + th);
    if (z < -0.25) return;
    const a: Arm = (side === -1 ? pose.armL : pose.armR) ?? {sh: 8, el: 6};
    const g = armGeom2(who, th, side, a, pose.shrug ?? 0);
    const ang = deg(Math.atan2(g.el[1] - g.sp[1], g.el[0] - g.sp[0])) - 90;
    const L = g.sh;
    if (kind === 'sode') {
      // a short guard that rides ON the upper arm bone (rotates fully with it), so the arm always visibly starts at the shoulder
      out.push(
        <g key={side} transform={`translate(${g.sp[0]} ${g.sp[1]}) rotate(${ang})`}>
          <path d={rrectD(-21, -14, 42, 56, 13)} fill={ARM.redDk} />
          <path d={rrectD(-21, -14, 42, 34, 13)} fill={ARM.redLt} />
          <path d="M -20 21 L 20 21" stroke={ARM.lace} strokeWidth={3} opacity={0.6} />
          <path d="M -18 39 L 18 39" stroke={ARM.gold} strokeWidth={5} strokeLinecap="round" />
        </g>,
      );
    } else {
      const S = SPEC[who];
      const r = S.armW0 * 0.62;
      out.push(
        <g key={side}>
          {/* upper-arm plate along the bone */}
          <g transform={`translate(${g.sp[0]} ${g.sp[1]}) rotate(${ang})`}>
            <path d={rrectD(-S.armW0 * 0.58, 8, S.armW0 * 1.16, L * 0.78, S.armW0 * 0.4)} fill={ARM.steel} />
            <path d={rrectD(-S.armW0 * 0.32, 14, S.armW0 * 0.18, L * 0.66, 4)} fill={ARM.steelLt} opacity={0.8} />
          </g>
          {/* pauldron cup */}
          <path d={ellipseD(g.sp[0] + side * 4, g.sp[1] - 2, r * 1.15, r)} fill={ARM.steel} />
          <path d={`M ${g.sp[0] - r * 0.8} ${g.sp[1] - r * 0.3} Q ${g.sp[0]} ${g.sp[1] - r * 1.05} ${g.sp[0] + r * 0.8} ${g.sp[1] - r * 0.3}`} stroke={ARM.steelLt} strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d={ellipseD(g.sp[0] + side * 4, g.sp[1] + r * 0.55, r * 1.05, r * 0.22)} fill={ARM.steelDk} opacity={0.7} />
        </g>,
      );
    }
  });
  return <>{out}</>;
};

// open-face helmet (head space, origin = head centre): glasses and beard always show
// ---- side view (facing +x; mirrored by the dresser): sallet with a brim, ridge, neck guard; a real breast + back plate ----
export const KnightHelmetSide: React.FC = () => {
  const R = SPEC.gus.headR;
  return (
    <g>
      <path d={`M ${R * 1.02} ${-R * 0.36} C ${R * 1.0} ${-R * 1.02} ${R * 0.5} ${-R * 1.3} ${-R * 0.02} ${-R * 1.3} C ${-R * 0.72} ${-R * 1.3} ${-R * 1.12} ${-R * 0.86} ${-R * 1.1} ${-R * 0.2} L ${-R * 1.38} ${R * 0.16} Q ${-R * 0.98} ${R * 0.2} ${-R * 0.72} ${-R * 0.02} L ${-R * 0.5} ${-R * 0.3} Z`} fill={ARM.steel} />
      <path d={`M ${-R * 0.42} ${-R * 1.24} C ${-R * 0.95} ${-R * 1.0} ${-R * 1.12} ${-R * 0.6} ${-R * 1.1} ${-R * 0.2} L ${-R * 1.38} ${R * 0.16} Q ${-R * 0.98} ${R * 0.2} ${-R * 0.72} ${-R * 0.02} C ${-R * 0.86} ${-R * 0.5} ${-R * 0.76} ${-R * 0.9} ${-R * 0.42} ${-R * 1.24} Z`} fill={ARM.steelDk} opacity={0.6} />
      <path d={`M ${-R * 0.78} ${-R * 1.04} Q ${-R * 0.1} ${-R * 1.52} ${R * 0.72} ${-R * 1.0}`} stroke={ARM.steelLine} strokeWidth={R * 0.07} fill="none" strokeLinecap="round" />
      <path d={`M ${R * 0.12} ${-R * 1.1} Q ${R * 0.6} ${-R * 1.0} ${R * 0.78} ${-R * 0.62}`} stroke={ARM.steelLt} strokeWidth={R * 0.12} strokeLinecap="round" fill="none" />
      <path d={`M ${-R * 0.62} ${-R * 0.34} L ${R * 1.02} ${-R * 0.44} Q ${R * 1.4} ${-R * 0.4} ${R * 1.44} ${-R * 0.27} Q ${R * 1.1} ${-R * 0.26} ${-R * 0.6} ${-R * 0.2} Z`} fill={ARM.steelDk} />
      <path d={circleD(-R * 0.36, -R * 0.27, R * 0.05)} fill={ARM.steelLt} />
      <path d={`M ${-R * 0.3} ${-R * 0.2} L ${-R * 0.02} ${R * 0.6}`} stroke="#6B4A2E" strokeWidth={R * 0.07} strokeLinecap="round" />
    </g>
  );
};
export const KnightVestSide: React.FC<{pose: Pose}> = ({pose}) => {
  const {top, bot} = torsoFrame('gus', pose);
  const y0 = top + 2, h = bot - top + 4, br = 1 + 0.03 * (pose.breathe ?? 0);
  return (
    <g transform={Math.sin(pose.turn ?? 0) < 0 ? 'scale(-1 1)' : undefined}>
      <path d={`M -48 ${y0 + 6} Q -20 ${y0 - 8} 0 ${y0 - 4} L 4 ${y0 + h} Q -30 ${y0 + h + 10} -56 ${y0 + h} Q -72 ${y0 + h * 0.45} -48 ${y0 + 6} Z`} fill={ARM.steelDk} />
      <path d={`M -14 ${y0 - 4} Q 16 ${y0 - 10} 42 ${y0 + 2} Q ${88 * br} ${y0 + h * 0.42} ${64 * br} ${y0 + h * 0.86} L 56 ${y0 + h} Q 24 ${y0 + h + 14} -10 ${y0 + h + 4} Q -28 ${y0 + h * 0.5} -14 ${y0 - 4} Z`} fill={ARM.steel} />
      <path d={`M -14 ${y0 + 8} Q -26 ${y0 + h * 0.5} -9 ${y0 + h}`} stroke={ARM.steelLine} strokeWidth={5} fill="none" />
      {[0.34, 0.72].map((u) => <g key={u}><path d={rrectD(-42, y0 + h * u, 34, 10, 4)} fill="#6B4A2E" /><path d={rrectD(-24, y0 + h * u - 3, 13, 16, 3)} fill="#C9A441" /></g>)}
      <path d={`M 42 ${y0 + 16} Q 66 ${y0 + h * 0.42} 48 ${y0 + h * 0.82}`} stroke={ARM.steelLt} strokeWidth={11} fill="none" strokeLinecap="round" />
      {/* two belly lames flare out over the hips */}
      <path d={`M -58 ${y0 + h - 4} Q 0 ${y0 + h + 14} 58 ${y0 + h - 4} L 66 ${y0 + h + 14} Q 0 ${y0 + h + 34} -64 ${y0 + h + 14} Z`} fill={ARM.steel} />
      <path d={`M -58 ${y0 + h - 3} Q 0 ${y0 + h + 15} 58 ${y0 + h - 3}`} stroke={ARM.steelLine} strokeWidth={4} fill="none" />
      <path d={`M -34 ${y0 + 4} Q 6 ${y0 + 20} 42 ${y0 + 4} L 34 ${y0 - 8} L -26 ${y0 - 8} Z`} fill={ARM.cream} />
    </g>
  );
};
export const KnightHelmet: React.FC<{who?: Who; low?: number}> = ({who = 'gus', low = 0}) => {
  const R = SPEC[who].headR;
  const y = low * R * 0.35; // `low`: jammed down (Vik in Gus's helmet)
  return (
    <g transform={`translate(0 ${y})`}>
      <path d={`M ${-R * 1.08} ${-R * 0.28} Q ${-R * 1.12} ${-R * 1.22} 0 ${-R * 1.3} Q ${R * 1.12} ${-R * 1.22} ${R * 1.08} ${-R * 0.28} Q 0 ${-R * 0.42} ${-R * 1.08} ${-R * 0.28} Z`} fill={ARM.steel} />
      <path d={`M ${-R * 0.5} ${-R * 1.02} Q ${-R * 0.1} ${-R * 1.24} ${R * 0.42} ${-R * 1.1}`} stroke={ARM.steelLt} strokeWidth={R * 0.12} strokeLinecap="round" fill="none" />
      <path d={`M 0 ${-R * 1.3} L 0 ${-R * 0.42}`} stroke={ARM.steelLine} strokeWidth={R * 0.05} />
      <path d={`M ${-R * 1.12} ${-R * 0.3} Q 0 ${-R * 0.48} ${R * 1.12} ${-R * 0.3}`} stroke={ARM.steelDk} strokeWidth={R * 0.12} fill="none" strokeLinecap="round" />
      {[-1, 1].map((s) => <path key={s} d={rrectD(s * R * 1.0 - R * 0.11, -R * 0.36, R * 0.22, R * 0.62, R * 0.1)} fill={ARM.steelDk} />)}
    </g>
  );
};

// ---------- swords (local: grip centre at the origin, the blade points along -y) ----------
export const KATANA = {blade: 252, grip: 80, guard: 0}; // blade ≈ 0.55 of Vik's height
export const Katana: React.FC = () => (
  <g>
    <path d={`M -7 -10 Q -20 -150 -42 -${KATANA.blade} Q -30 -${KATANA.blade - 30} -24 -${KATANA.blade - 60} Q -6 -140 7 -10 Z`} fill="#DCE4EA" />
    <path d={`M 6 -12 Q -8 -150 -30 -${KATANA.blade - 4}`} stroke="#9AA6B2" strokeWidth={4} fill="none" />
    <path d={`M -4 -16 Q -14 -150 -36 -${KATANA.blade - 12}`} stroke="#FFFFFF" strokeWidth={3} fill="none" opacity={0.8} />
    <path d={ellipseD(0, -10, 22, 7)} fill={ARM.gold} />
    <path d={rrectD(-8, -8, 16, KATANA.grip, 6)} fill="#2B2244" />
    {Array.from({length: 5}).map((_, i) => <path key={i} d={`M -7 ${2 + i * 15} L 7 ${10 + i * 15} M 7 ${2 + i * 15} L -7 ${10 + i * 15}`} stroke="#E8DCC0" strokeWidth={2.4} />)}
    <path d={rrectD(-9, KATANA.grip - 10, 18, 10, 4)} fill={ARM.gold} />
  </g>
);
export const KSWORD = {blade: 300, grip: 70};
export const KnightSword: React.FC<{cut?: number}> = ({cut = 0}) => ( // cut: px of the tip hidden in the sand
  <g>
    <path d={cut > 0 ? `M -10 -14 L -9 -${KSWORD.blade - cut} L 9 -${KSWORD.blade - cut} L 10 -14 Z` : `M -10 -14 L -9 -${KSWORD.blade - 26} L 0 -${KSWORD.blade} L 9 -${KSWORD.blade - 26} L 10 -14 Z`} fill="#DCE4EA" />
    <path d={`M 0 -18 L 0 -${KSWORD.blade - 30}`} stroke="#9AA6B2" strokeWidth={3} />
    <path d={rrectD(-46, -18, 92, 12, 5)} fill={ARM.steelDk} />
    <path d={rrectD(-7, -8, 14, KSWORD.grip, 5)} fill="#6E4A2E" />
    <path d={circleD(0, KSWORD.grip, 10)} fill={ARM.steelDk} />
  </g>
);
// two-hand grip: given the sword's grip centre (body space) and angle (deg, 0 = blade up), the two hand anchors on the
// handle (top hand near the guard, bottom hand near the pommel)
export const gripPoints = (c: P, angDeg: number, grip = KATANA.grip): {top: P; bottom: P; axis: P} => {
  const a = (angDeg * Math.PI) / 180;
  const ax: P = [Math.sin(a), -Math.cos(a)]; // toward the tip
  return {top: [c[0] - ax[0] * grip * 0.18, c[1] - ax[1] * grip * 0.18], bottom: [c[0] - ax[0] * grip * 0.68, c[1] - ax[1] * grip * 0.68], axis: ax};
};

// ---------- set pieces ----------
// two-sided flag on a stick (red / steel), origin = the stick's bottom; side 0 = red, 1 = steel
export const DuelFlag: React.FC<{t: number; side: number}> = ({t, side}) => {
  const k = Math.cos(side * Math.PI);
  return (
    <g>
      <path d="M -4 0 L -4 -200 L 4 -200 L 4 0 Z" fill="#5E3A24" />
      <g transform={`translate(4 -196) scale(${Math.max(0.05, Math.abs(k))} 1)`}>
        <path d={`M 0 0 Q ${40 + Math.sin(t * 6) * 6} ${8 + Math.sin(t * 5) * 4} 90 ${2 + Math.sin(t * 7) * 6} L 90 60 Q ${44 + Math.sin(t * 6 + 1) * 6} ${66} 0 58 Z`} fill={k >= 0 ? '#C2423A' : ARM.steel} />
      </g>
    </g>
  );
};
// a Japanese armour on a stand: European-style breastplate (raised centre ridge) with samurai shoulder guards and skirt
export const NanbanArmour: React.FC = () => (
  <g>
    <path d="M -8 0 L -8 -520 L 8 -520 L 8 0 Z" fill="#5E3A24" />
    <path d="M -120 0 L 120 0 L 100 -30 L -100 -30 Z" fill="#5E3A24" />
    {/* samurai skirt plates tucked under the breastplate */}
    {[-1.5, -0.5, 0.5, 1.5].map((k) => <g key={k} transform={`rotate(${-k * 6} ${k * 46} -270)`}><path d={rrectD(k * 46 - 24, -280, 48, 120, 9)} fill={k % 1 && Math.abs(k) > 1 ? ARM.redDk : ARM.red} />{[0, 1, 2].map((r) => <path key={r} d={`M ${k * 46 - 20} ${-232 + r * 26} l 40 0`} stroke={ARM.lace} strokeWidth={4} opacity={0.5} />)}</g>)}
    <path d="M -110 -470 Q 0 -500 110 -470 Q 130 -360 96 -250 Q 0 -220 -96 -250 Q -130 -360 -110 -470 Z" fill="#6E747E" />
    <path d="M 0 -490 L 0 -232" stroke="#C9D0D8" strokeWidth={10} strokeLinecap="round" />
    <path d="M -60 -470 Q -80 -360 -50 -260" stroke="#AEB6C0" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} />
    <path d={rrectD(-102, -272, 204, 24, 10)} fill={ARM.lace} />
    {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 112} -486) rotate(${-s * 14})`}>{[0, 1, 2].map((r) => <path key={r} d={rrectD(-36, r * 32, 72, 36, 9)} fill={r % 2 ? ARM.redDk : ARM.redLt} />)}<path d="M -34 2 L 34 2" stroke={ARM.gold} strokeWidth={6} strokeLinecap="round" /></g>)}
  </g>
);
// a plain samurai armour on a stand (the two flanking the Nanban one)
export const SamuraiArmourStand: React.FC = () => (
  <g>
    <path d="M -8 0 L -8 -520 L 8 -520 L 8 0 Z" fill="#5E3A24" />
    <path d="M -120 0 L 120 0 L 100 -30 L -100 -30 Z" fill="#5E3A24" />
    {Array.from({length: 6}).map((_, r) => <path key={r} d={rrectD(-100, -480 + r * 40, 200, 42, 8)} fill={r % 2 ? ARM.red : ARM.redLt} />)}
    {[-0.3, 0, 0.3].map((u) => <path key={u} d={`M ${u * 200} -478 l 0 238`} stroke={ARM.lace} strokeWidth={4} strokeDasharray="9 6" />)}
    {[-1, 0, 1].map((k) => <path key={k} d={rrectD(k * 62 - 30, -230, 60, 110, 8)} fill={k ? ARM.redDk : ARM.red} />)}
  </g>
);
export const mixC = mix;
