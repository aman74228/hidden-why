// Short #13 props (flat geo v3, world units: px at scale 1, origin = ground contact unless noted).
// Giant brass balance scale with a dial · banana bunch (5) · sign board (flip + stamp) · brass stamina gauge on a post ·
// rope stake + centre flag. RopeCoil is reused from props12.
import React from 'react';
import {circleD, ellipseD, rrectD} from '../flatgeo/style';

const SHADE = '#24205A';
const BRASS = {dk: '#A8792E', mid: '#C99A3E', lt: '#E8BE62', hi: '#F6DC92'};
export {RopeCoil} from './props12';

// ---------- giant brass balance scale ----------
// post height `post`, beam half-length `arm`, pans `pan` wide; tilt deg (+ = left pan down). Contents sit on the pans
// (origin = pan surface centre). Gives back the pan positions so scenes can place cast on them.
export const scalePans = (tilt: number, arm: number, post: number, drop: number) => {
  const a = (tilt * Math.PI) / 180;
  const L: [number, number] = [-Math.cos(a) * arm, -post + Math.sin(a) * arm + drop];
  const R: [number, number] = [Math.cos(a) * arm, -post - Math.sin(a) * arm + drop];
  return {L, R};
};
export const GiantScale: React.FC<{tilt?: number; arm?: number; post?: number; pan?: number; drop?: number; dial?: number; left?: React.ReactNode; right?: React.ReactNode}> = ({
  tilt = 0, arm = 900, post = 1300, pan = 640, drop = 760, dial = 0, left, right,
}) => {
  const a = (tilt * Math.PI) / 180;
  const ends: [number, number][] = [[-Math.cos(a) * arm, -post + Math.sin(a) * arm], [Math.cos(a) * arm, -post - Math.sin(a) * arm]];
  const P = scalePans(tilt, arm, post, drop);
  const panEl = (top: [number, number], base: [number, number], content: React.ReactNode, k: number) => (
    <g key={k}>
      {/* three chains to the pan rim */}
      {[-0.46, 0, 0.46].map((u, i) => (
        <path key={i} d={`M ${top[0]} ${top[1] + 26} L ${base[0] + u * pan} ${base[1] - 8}`} stroke={BRASS.dk} strokeWidth={9} strokeDasharray="22 8" strokeLinecap="round" />
      ))}
      <circle cx={top[0]} cy={top[1] + 22} r={18} fill={BRASS.lt} />
      <g transform={`translate(${base[0]} ${base[1]})`}>
        <path d={`M ${-pan / 2} 0 Q 0 ${pan * 0.16} ${pan / 2} 0 Z`} fill={BRASS.mid} />
        <path d={`M ${-pan / 2 - 6} 2 L ${pan / 2 + 6} 2 L ${pan / 2 - 6} -16 L ${-pan / 2 + 6} -16 Z`} fill={BRASS.lt} />
        <path d={`M ${-pan / 2 + 20} -12 L ${pan / 2 - 60} -12`} stroke={BRASS.hi} strokeWidth={4} opacity={0.8} />
        <g transform="translate(0 -16)">{content}</g>
      </g>
    </g>
  );
  const needle = dial; // deg from straight up
  return (
    <g>
      <ellipse cx={30} cy={6} rx={460} ry={46} fill={SHADE} opacity={0.3} />
      {/* stepped plinth */}
      <path d="M -300 0 L 300 0 L 250 -70 L -250 -70 Z" fill={BRASS.dk} />
      <path d="M -220 -70 L 220 -70 L 180 -130 L -180 -130 Z" fill={BRASS.mid} />
      <path d="M -180 -128 L 180 -128 L 172 -140 L -172 -140 Z" fill={BRASS.lt} />
      {/* fluted post */}
      <path d={rrectD(-40, -post, 80, post - 130, 24)} fill={BRASS.mid} />
      <path d={rrectD(10, -post, 22, post - 130, 11)} fill={BRASS.lt} />
      <path d={rrectD(-32, -post, 12, post - 130, 6)} fill={BRASS.dk} opacity={0.6} />
      {/* dial on the post (Gus checks it) */}
      <g transform={`translate(0 ${-post * 0.42})`}>
        <path d={circleD(0, 0, 120)} fill={BRASS.dk} />
        <path d={circleD(0, 0, 104)} fill="#F6ECD2" />
        {Array.from({length: 11}).map((_, i) => {
          const r = ((-75 + i * 15) * Math.PI) / 180;
          return <path key={i} d={`M ${Math.sin(r) * 86} ${-Math.cos(r) * 86} L ${Math.sin(r) * (i % 5 ? 96 : 100)} ${-Math.cos(r) * (i % 5 ? 96 : 100)}`} stroke="#3A3046" strokeWidth={i % 5 ? 4 : 7} strokeLinecap="round" />;
        })}
        <path d={`M 0 -88 L 0 -70`} stroke="#3E8C5A" strokeWidth={10} strokeLinecap="round" />
        <g transform={`rotate(${needle})`}>
          <path d="M -6 10 L 0 -84 L 6 10 Z" fill="#C8442E" />
        </g>
        <path d={circleD(0, 0, 12)} fill={BRASS.lt} />
      </g>
      {/* beam */}
      <g transform={`translate(0 ${-post}) rotate(${-tilt})`}>
        <path d={rrectD(-arm - 30, -26, arm * 2 + 60, 52, 22)} fill={BRASS.mid} />
        <path d={rrectD(-arm - 30, -26, arm * 2 + 60, 16, 10)} fill={BRASS.hi} />
        {[-1, 1].map((s) => <path key={s} d={circleD(s * arm, 0, 34)} fill={BRASS.lt} />)}
      </g>
      <path d={circleD(0, -post, 58)} fill={BRASS.lt} />
      <path d={circleD(0, -post, 26)} fill={BRASS.dk} />
      {/* pointer above the pivot */}
      <path d={`M 0 ${-post - 58} L -22 ${-post - 210} L 22 ${-post - 210} Z`} fill={BRASS.mid} />
      {panEl(ends[0], P.L, left, 0)}
      {panEl(ends[1], P.R, right, 1)}
    </g>
  );
};

// ---------- banana bunch (5), origin = where the bunch rests, `s` scale ----------
export const BananaBunch: React.FC<{s?: number; n?: number; rot?: number}> = ({s = 1, n = 5, rot = 0}) => (
  <g transform={`rotate(${rot}) scale(${s})`}>
    {Array.from({length: n}).map((_, i) => {
      const k = i - (n - 1) / 2;
      const a = k * 13;
      return (
        <g key={i} transform={`translate(${k * 6} -6) rotate(${a})`}>
          {/* curved banana: stem at the crown (0,-150), tip down-right */}
          <path d="M -4 -150 Q -46 -80 -18 -6 Q 4 34 52 30 Q 20 14 8 -22 Q -10 -86 14 -146 Z" fill={i % 2 ? '#F5C33B' : '#F7CF52'} />
          <path d="M -2 -148 Q -36 -84 -12 -12" stroke="#FFE38A" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.8} />
          <path d="M 10 -140 Q -4 -80 12 -24" stroke="#D99A2A" strokeWidth={5} fill="none" opacity={0.55} />
          <path d={ellipseD(52, 30, 7, 5)} fill="#5A4228" />
        </g>
      );
    })}
    {/* crown + stem */}
    <path d="M -26 -148 Q 0 -176 28 -148 L 22 -136 Q 0 -150 -22 -136 Z" fill="#7E8A3A" />
    <path d="M -6 -170 L -2 -214 L 12 -212 L 10 -168 Z" fill="#6E6A32" />
  </g>
);

// ---------- sign board Gus holds up (origin = handle bottom); `flip` 0..1 turns it over about its vertical axis ----------
export const SignBoard: React.FC<{front: React.ReactNode; back: React.ReactNode; flip?: number; w?: number; h?: number; handle?: number}> = ({
  front, back, flip = 0, w = 560, h = 360, handle = 420,
}) => {
  const k = Math.cos(flip * Math.PI);
  const face = k >= 0 ? front : back;
  return (
    <g>
      <path d={rrectD(-14, -handle, 28, handle, 10)} fill="#8E5735" />
      <path d={rrectD(-14, -handle, 10, handle, 5)} fill="#B97A48" />
      <g transform={`translate(0 ${-handle - h / 2}) scale(${Math.max(0.02, Math.abs(k))} 1)`}>
        <path d={rrectD(-w / 2 - 14, -h / 2 - 14, w + 28, h + 28, 26)} fill="#8E5735" />
        <path d={rrectD(-w / 2, -h / 2, w, h, 16)} fill="#F6ECD2" />
        <path d={rrectD(-w / 2, -h / 2, w, 22, 11)} fill="#FFF8E6" opacity={0.7} />
        {face}
      </g>
    </g>
  );
};

// ---------- brass stamina gauge on a wooden post (origin = post foot); v = 0..1 fill ----------
export const StaminaGauge: React.FC<{v: number; label: string; sub?: string; post?: number; r?: number; fs?: number}> = ({v, label, sub, post = 620, r = 190, fs = 44}) => {
  const ang = -120 + 240 * Math.max(0, Math.min(1, v));
  const arc = (a0: number, a1: number, rr: number) => {
    const p = (a: number) => [Math.sin((a * Math.PI) / 180) * rr, -Math.cos((a * Math.PI) / 180) * rr];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    return `M ${x0} ${y0} A ${rr} ${rr} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
  };
  return (
    <g>
      <ellipse cx={14} cy={4} rx={90} ry={14} fill={SHADE} opacity={0.3} />
      <path d={rrectD(-26, -post, 52, post, 12)} fill="#7A4E30" />
      <path d={rrectD(-26, -post, 16, post, 8)} fill="#A8714A" />
      <g transform={`translate(0 ${-post - r * 0.6})`}>
        <path d={circleD(0, 0, r + 26)} fill={BRASS.dk} />
        <path d={circleD(0, 0, r + 12)} fill={BRASS.lt} />
        <path d={circleD(0, 0, r)} fill="#F6ECD2" />
        <path d={arc(-120, -40, r * 0.8)} stroke="#D2513A" strokeWidth={r * 0.12} fill="none" />
        <path d={arc(-40, 40, r * 0.8)} stroke="#E8A33A" strokeWidth={r * 0.12} fill="none" />
        <path d={arc(40, 120, r * 0.8)} stroke="#4E9A5E" strokeWidth={r * 0.12} fill="none" />
        {Array.from({length: 9}).map((_, i) => {
          const a = ((-120 + i * 30) * Math.PI) / 180;
          return <path key={i} d={`M ${Math.sin(a) * r * 0.62} ${-Math.cos(a) * r * 0.62} L ${Math.sin(a) * r * 0.7} ${-Math.cos(a) * r * 0.7}`} stroke="#3A3046" strokeWidth={5} strokeLinecap="round" />;
        })}
        <g transform={`rotate(${ang})`}><path d={`M -9 16 L 0 ${-r * 0.82} L 9 16 Z`} fill="#2E2A3E" /></g>
        <path d={circleD(0, 0, 18)} fill={BRASS.dk} />
        <path d={circleD(-r * 0.5, -r * 0.55, r * 0.16)} fill="#FFFFFF" opacity={0.35} />
      </g>
      {/* label plate */}
      <g transform={`translate(0 ${-post + 60})`}>
        <path d={rrectD(-Math.max(r * 1.15, fs * 6), -fs * 1.05, Math.max(r * 2.3, fs * 12), sub ? 110 : fs * 1.8, 14)} fill="#2F3C66" />
        <path d={rrectD(-Math.max(r * 1.15, fs * 6), -fs * 1.05, Math.max(r * 2.3, fs * 12), sub ? 110 : fs * 1.8, 14)} fill="none" stroke="#F2A33A" strokeWidth={6} />
        <text x={0} y={sub ? 2 : fs * 0.25} textAnchor="middle" fontSize={fs} fontWeight={800} fill="#FFFFFF" fontFamily="'Baloo 2', sans-serif">{label}</text>
        {sub ? <text x={0} y={50} textAnchor="middle" fontSize={34} fontWeight={700} fill="#F2A33A" fontFamily="'Baloo 2', sans-serif">{sub}</text> : null}
      </g>
    </g>
  );
};

// ---------- rope stake + centre-flag ribbon ----------
export const Stake: React.FC<{h?: number}> = ({h = 160}) => (
  <g>
    <path d={`M -16 0 L -12 ${-h} L 12 ${-h} L 16 0 Z`} fill="#8E5735" />
    <path d={`M -14 ${-h} L 14 ${-h} L 10 ${-h - 18} L -10 ${-h - 18} Z`} fill="#B97A48" />
  </g>
);
export const Ribbon: React.FC<{t: number; s?: number}> = ({t, s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d={`M 0 0 Q 18 ${40 + Math.sin(t * 6) * 6} ${10 + Math.sin(t * 5) * 8} 90 L -10 86 Q -4 40 -10 0 Z`} fill="#E5533D" />
    <path d={`M -8 0 L 10 0 L 8 -10 L -6 -10 Z`} fill="#B5402E" />
  </g>
);
