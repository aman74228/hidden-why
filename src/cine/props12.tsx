// Short #12 "Did Aliens Build the Pyramids?" — props for the GeoGiza set (flat geo v3: matte flat shapes, no
// outlines, warm key from the right, indigo-teal shadows). World units: 1 Vik ≈ 450 tall; ground at y = 0.
import React from 'react';
import {FONT} from '../theme';
import {circleD, ellipseD, mix, rrectD} from '../flatgeo/style';

const SHADE = '#3B3F7A';
const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 13.3) * 43758.5453; return x - Math.floor(x); };

// ---------- limestone block: 1 Vik tall × 1.5 Vik wide (origin = bottom centre) ----------
// 1 Vik tall (512) × 1.5 Vik wide (768)
export const BLOCK = {w: 768, h: 512, depth: 186};
export const LimestoneBlock: React.FC<{s?: number; id?: string; worn?: number}> = ({s = 1, worn = 0}) => {
  const {w, h, depth} = BLOCK;
  return (
    <g transform={`scale(${s})`}>
      {/* top face (seen from slightly above) + lit front + shaded side (sun from the right) */}
      <path d={`M ${-w / 2} ${-h} L ${-w / 2 + depth * 0.5} ${-h - depth * 0.32} L ${w / 2 + depth * 0.5} ${-h - depth * 0.32} L ${w / 2} ${-h} Z`} fill="#F4E8C8" />
      <path d={rrectD(-w / 2, -h, w, h, 10)} fill="#E8D9B5" />
      <path d={`M ${w / 2} ${-h} L ${w / 2 + depth * 0.5} ${-h - depth * 0.32} L ${w / 2 + depth * 0.5} ${-depth * 0.32} L ${w / 2} 0 Z`} fill="#F7EDD2" />
      <path d={rrectD(-w / 2, -h * 0.42, w, h * 0.42, 10)} fill="#C9B48C" opacity={0.35} />
      {/* chisel marks: short diagonal strokes in rows */}
      {Array.from({length: 34}).map((_, i) => {
        const x = -w / 2 + 30 + rnd(i) * (w - 60), y = -h + 30 + rnd(i + 40) * (h - 60);
        return <path key={i} d={`M ${x} ${y} l ${14 + 10 * rnd(i + 7)} ${-8 - 6 * rnd(i + 9)}`} stroke="#B9A47C" strokeWidth={4} strokeLinecap="round" opacity={0.7} />;
      })}
      {[0.3, 0.62].map((u, i) => <path key={i} d={`M ${-w / 2 + 20} ${-h * u} Q 0 ${-h * u - 8} ${w / 2 - 20} ${-h * u + 4}`} stroke="#CDB991" strokeWidth={3} fill="none" opacity={0.6} />)}
      {worn ? <path d={ellipseD(-w * 0.2, -h * 0.75, w * 0.12, h * 0.08)} fill="#FFF6DE" opacity={0.6 * worn} /> : null}
    </g>
  );
};

// ---------- wooden sledge: two curved runners + cross slats (origin = ground under its centre) ----------
export const Sledge: React.FC<{w?: number; wet?: number}> = ({w = 820}) => (
  <g>
    <ellipse cx={0} cy={6} rx={w * 0.56} ry={26} fill={SHADE} opacity={0.3} />
    {[0, 1].map((k) => (
      <path key={k} d={`M ${-w / 2 - 40} ${-70 - k * 6} Q ${-w / 2 - 70} ${-10 - k * 6} ${-w / 2 + 40} ${-6 - k * 6} L ${w / 2} ${-6 - k * 6} L ${w / 2} ${-40 - k * 6} L ${-w / 2 + 30} ${-40 - k * 6} Q ${-w / 2 - 30} ${-40 - k * 6} ${-w / 2 - 22} ${-74 - k * 6} Z`} fill={k ? '#8E5735' : '#A8693E'} />
    ))}
    {Array.from({length: 7}).map((_, i) => <path key={i} d={rrectD(-w / 2 + 30 + i * (w - 60) / 6 - 18, -66, 36, 30, 6)} fill="#7A4A2C" />)}
    <path d={rrectD(-w / 2 + 10, -74, w - 10, 18, 6)} fill="#B97A48" />
    {/* lashing rope at the front post */}
    <path d={`M ${-w / 2 - 20} -64 q 10 -18 26 -4`} stroke="#D8B878" strokeWidth={9} fill="none" strokeLinecap="round" />
  </g>
);

// ---------- clay water jar (origin = base centre) ----------
export const ClayJar: React.FC<{h?: number; c?: string; tilt?: number}> = ({h = 150, c = '#B8693A', tilt = 0}) => (
  <g transform={`rotate(${tilt})`}>
    <ellipse cx={8} cy={2} rx={h * 0.36} ry={h * 0.07} fill={SHADE} opacity={0.3} />
    <path d={`M ${-h * 0.18} 0 Q ${-h * 0.42} ${-h * 0.45} ${-h * 0.16} ${-h * 0.86} L ${h * 0.16} ${-h * 0.86} Q ${h * 0.42} ${-h * 0.45} ${h * 0.18} 0 Z`} fill={c} />
    <path d={`M ${h * 0.02} 0 Q ${h * 0.3} ${-h * 0.45} ${h * 0.1} ${-h * 0.86} L ${h * 0.16} ${-h * 0.86} Q ${h * 0.42} ${-h * 0.45} ${h * 0.18} 0 Z`} fill={mix(c, '#FFE2B0', 0.25)} />
    <path d={rrectD(-h * 0.2, -h * 0.96, h * 0.4, h * 0.12, h * 0.05)} fill={mix(c, '#3B2A40', 0.2)} />
    <path d={`M ${-h * 0.3} ${-h * 0.5} Q 0 ${-h * 0.56} ${h * 0.3} ${-h * 0.5}`} stroke={mix(c, '#3B2A40', 0.3)} strokeWidth={5} fill="none" />
  </g>
);

// ---------- coil of rope (origin = ground centre) ----------
export const RopeCoil: React.FC<{r?: number}> = ({r = 90}) => (
  <g>
    <ellipse cx={6} cy={2} rx={r * 1.15} ry={r * 0.28} fill={SHADE} opacity={0.28} />
    {[0, 1, 2, 3].map((k) => <ellipse key={k} cx={0} cy={-k * r * 0.14} rx={r * (1 - k * 0.12)} ry={r * 0.3 * (1 - k * 0.1)} fill="none" stroke={k % 2 ? '#C79A5A' : '#D8B070'} strokeWidth={r * 0.14} />)}
  </g>
);

// ---------- timber lever (origin = ground at its foot) ----------
export const Lever: React.FC<{len?: number; ang?: number}> = ({len = 700, ang = -60}) => (
  <g transform={`rotate(${ang})`}>
    <path d={rrectD(0, -14, len, 28, 12)} fill="#8E5735" />
    <path d={rrectD(0, -14, len, 9, 6)} fill="#B97A48" />
  </g>
);

// ---------- rope between two points (screen or world), slight sag ----------
export const Rope: React.FC<{a: [number, number]; b: [number, number]; sag?: number; w?: number; taut?: number}> = ({a, b, sag = 30, w = 10, taut = 1}) => {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + sag * (1 - 0.8 * taut);
  return (
    <g>
      <path d={`M ${a[0]} ${a[1]} Q ${mx} ${my} ${b[0]} ${b[1]}`} stroke="#9C7440" strokeWidth={w + 3} fill="none" strokeLinecap="round" />
      <path d={`M ${a[0]} ${a[1]} Q ${mx} ${my} ${b[0]} ${b[1]}`} stroke="#D8B070" strokeWidth={w} fill="none" strokeLinecap="round" strokeDasharray={`${w * 1.6} ${w * 0.9}`} />
    </g>
  );
};

// ---------- a pyramid (origin = base centre), 3/4 view: shadow face left, sunlit face right (sun right).
// Khufu: base 230 m, height 147 m, faces ~52° → half-base / height = 0.78. casing: smooth white top third.
// unfinished: the top third is missing; a ragged stepped top edge with a few loose courses.
export const PYR_LIT = '#E6CFA0';
export const PYR_SHADE = mix('#9C7E6A', '#3A4F7A', 0.2);
export const PYR_CUT = 0.66; // unfinished: built to 66 % of the height
export const Pyramid: React.FC<{h: number; casing?: boolean; unfinished?: boolean; steps?: number; sx?: number; c?: number}> = ({h, casing = true, unfinished = false, steps = 14, sx = 0.78, c = -0.18}) => {
  const b = h * sx;
  const Lp: [number, number] = [-b, 0], F: [number, number] = [c * b, b * 0.05], R: [number, number] = [b, 0], A: [number, number] = [c * b * 0.15, -h];
  const at = (p: [number, number], k: number): [number, number] => [p[0] + (A[0] - p[0]) * k, p[1] + (A[1] - p[1]) * k];
  const top = unfinished ? PYR_CUT : 1;
  const poly = (pts: [number, number][]) => 'M ' + pts.map((p) => `${p[0]} ${p[1]}`).join(' L ') + ' Z';
  const faces = (k0: number, k1: number, cl: string, cs: string, o = 1) => (
    <g opacity={o}>
      <path d={poly([at(Lp, k0), at(F, k0), at(F, k1), at(Lp, k1)])} fill={cs} />
      <path d={poly([at(F, k0), at(R, k0), at(R, k1), at(F, k1)])} fill={cl} />
    </g>
  );
  return (
    <g>
      {faces(0, top, PYR_LIT, PYR_SHADE)}
      {/* faint course lines */}
      {Array.from({length: Math.floor(steps * top)}).map((_, i) => {
        const k = (i + 1) / steps;
        const l = at(Lp, k), f = at(F, k), r = at(R, k);
        return <path key={i} d={`M ${l[0]} ${l[1]} L ${f[0]} ${f[1]} L ${r[0]} ${r[1]}`} stroke="#7E6656" strokeWidth={Math.max(2, h * 0.004)} fill="none" opacity={0.16} />;
      })}
      {/* lit edge on the front arris */}
      <path d={`M ${F[0]} ${F[1]} L ${at(F, top)[0]} ${at(F, top)[1]}`} stroke="#FFF1D0" strokeWidth={Math.max(2, h * 0.006)} opacity={0.55} />
      {casing && !unfinished ? faces(0.667, 1, '#FBF4E6', mix('#CFC2B4', '#3A4F7A', 0.14)) : null}
      {unfinished ? (
        <g>
          {/* ragged stepped top: loose top-course blocks along both upper edges */}
          {[0.06, 0.2, 0.34, 0.5, 0.66, 0.82].map((u, i) => {
            const l = at(Lp, top), f = at(F, top), r = at(R, top);
            const p = u < 0.5 ? [l[0] + (f[0] - l[0]) * (u / 0.5), l[1] + (f[1] - l[1]) * (u / 0.5)] : [f[0] + (r[0] - f[0]) * ((u - 0.5) / 0.5), f[1] + (r[1] - f[1]) * ((u - 0.5) / 0.5)];
            const bw = h * 0.07, bh = h * (i % 2 ? 0.03 : 0.045);
            return <path key={i} d={rrectD(p[0] - bw / 2, p[1] - bh, bw, bh + 2, 3)} fill={u < 0.5 ? PYR_SHADE : i % 2 ? '#EAD6AA' : PYR_LIT} />;
          })}
        </g>
      ) : null}
    </g>
  );
};
export const pyrTop = (h: number, sx = 0.78, c = -0.18) => {
  // screen-local point on the unfinished top edge where the beamed block lands (front corner, built height)
  const b = h * sx;
  const F: [number, number] = [c * b, b * 0.05], A: [number, number] = [c * b * 0.15, -h];
  const k = PYR_CUT;
  const lx = -b + (A[0] + b) * k, rx = b + (A[0] - b) * k;
  return {x: F[0] + (A[0] - F[0]) * k, y: F[1] + (A[1] - F[1]) * k, w: rx - lx};
};

// ---------- the Nile with a wooden cargo boat under sail (Merer's boat). Origin = water line centre ----------
export const NileBoat: React.FC<{t: number; blocks?: boolean}> = ({t, blocks = true}) => {
  const bob = Math.sin(t * 1.6) * 6;
  return (
    <g transform={`translate(0 ${bob})`}>
      <path d="M -420 -40 Q -360 40 0 40 Q 360 40 440 -60 L 380 -30 Q 0 -10 -360 -30 Z" fill="#8E5735" />
      <path d="M -360 -30 Q 0 -10 380 -30 L 370 -48 Q 0 -28 -350 -48 Z" fill="#B97A48" />
      <path d="M -440 -70 Q -420 -40 -380 -36" stroke="#6E3E26" strokeWidth={16} fill="none" strokeLinecap="round" />
      <path d={rrectD(-10, -620, 18, 590, 6)} fill="#6E3E26" />
      <path d="M -260 -560 Q 0 -600 250 -560 L 230 -170 Q 0 -150 -240 -170 Z" fill="#F4E6C8" />
      <path d="M 0 -590 L 250 -560 L 230 -170 L 0 -158 Z" fill="#E0CCA6" />
      <path d={rrectD(-280, -580, 560, 16, 6)} fill="#6E3E26" />
      <path d={rrectD(-260, -186, 520, 14, 6)} fill="#6E3E26" />
      {blocks ? [-220, -40, 140].map((x, i) => <path key={i} d={rrectD(x, -110, 140, 80, 6)} fill={i === 1 ? '#F0E2C0' : '#E8D9B5'} />) : null}
    </g>
  );
};
export const Nile: React.FC<{t: number; w?: number}> = ({t, w = 30000}) => (
  <g>
    <path d={rrectD(-w / 2, -40, w, 170, 0)} fill="#5E9AB8" />
    <path d={rrectD(-w / 2, -40, w, 30, 0)} fill="#9FD0E0" opacity={0.7} />
    {Array.from({length: 40}).map((_, i) => <path key={i} d={rrectD(-w / 2 + i * 760 + ((t * 40) % 760), 20 + (i % 3) * 30, 220, 8, 4)} fill="#CFEAF2" opacity={0.45} />)}
    {/* reeds on the near bank */}
    {Array.from({length: 120}).map((_, i) => {
      const x = -w / 2 + i * 250 + rnd(i) * 120;
      return <path key={`r${i}`} d={`M ${x} 130 q ${-8 + rnd(i + 3) * 16} -90 ${-20 + rnd(i + 5) * 40} -160`} stroke={i % 2 ? '#6E8A4A' : '#87A055'} strokeWidth={14} fill="none" strokeLinecap="round" />;
    })}
  </g>
);

// ---------- quarry face: a cut limestone cliff with stepped cuts and stacked blocks (origin = foot centre) ----------
export const QuarryFace: React.FC = () => (
  <g>
    <path d="M -2600 0 L -2600 -900 L -1800 -1000 L -1700 -760 L -900 -800 L -820 -560 L 0 -600 L 60 -380 L 900 -400 L 1000 0 Z" fill="#E2CFA4" />
    <path d="M -1800 -1000 L -1700 -760 L -900 -800 L -820 -560 L 0 -600 L 60 -380 L 900 -400 L 1000 0 L 760 0 L 700 -330 L -40 -320 L -120 -540 L -880 -520 L -960 -740 L -1760 -700 Z" fill="#C9AE80" opacity={0.7} />
    {Array.from({length: 26}).map((_, i) => {
      const x = -2500 + (i % 13) * 190, y = -900 + Math.floor(i / 13) * 150 + (i % 13) * 12;
      return <path key={i} d={rrectD(x, y, 170, 130, 6)} fill="none" stroke="#B89C70" strokeWidth={6} opacity={0.55} />;
    })}
  </g>
);
// stack of quarry blocks (pyramid-ish stack), n rows; origin = base centre. Every block individually drawn.
export const BlockStack: React.FC<{rows?: number; bw?: number; grow?: number}> = ({rows = 5, bw = 150, grow = 1}) => {
  const bh = bw * 0.66;
  const out: React.ReactNode[] = [];
  let n = 0;
  for (let r = 0; r < rows; r++) {
    const cnt = rows - r + 3;
    for (let c = 0; c < cnt; c++) {
      const k = n++;
      const show = Math.min(1, Math.max(0, grow * 60 - k) );
      if (show <= 0) continue;
      const x = (c - (cnt - 1) / 2) * (bw + 6);
      const y = -(r + 1) * (bh + 4) + (1 - show) * -40;
      out.push(
        <g key={k} opacity={show}>
          <path d={rrectD(x - bw / 2, y, bw, bh, 6)} fill={k % 3 ? '#E8D9B5' : '#F0E2C0'} />
          <path d={rrectD(x + bw * 0.1, y, bw * 0.4, bh, 6)} fill="#F7EDD2" opacity={0.5} />
          <path d={rrectD(x - bw / 2, y + bh * 0.6, bw, bh * 0.4, 6)} fill="#C9B48C" opacity={0.35} />
        </g>,
      );
    }
  }
  return <g>{out}</g>;
};
export const stackCount = (rows: number) => Array.from({length: rows}).reduce<number>((a, _, r) => a + rows - r + 3, 0);

// ---------- flying saucer (origin = centre), w = diameter px; the beam is separate ----------
export const Saucer: React.FC<{w?: number; t: number}> = ({w = 320, t}) => {
  const r = w / 2;
  return (
    <g>
      <ellipse cx={0} cy={r * 0.1} rx={r * 1.15} ry={r * 0.3} fill="#9FFFD0" opacity={0.18} />
      <path d={ellipseD(0, 0, r, r * 0.26)} fill="#B9C2D8" />
      <path d={ellipseD(0, -r * 0.06, r * 0.98, r * 0.18)} fill="#E4EAF4" />
      <path d={`M ${-r * 0.42} ${-r * 0.08} Q ${-r * 0.4} ${-r * 0.62} 0 ${-r * 0.64} Q ${r * 0.4} ${-r * 0.62} ${r * 0.42} ${-r * 0.08} Z`} fill="#9FD8E8" opacity={0.92} />
      <path d={`M ${-r * 0.26} ${-r * 0.36} Q ${-r * 0.18} ${-r * 0.56} ${r * 0.02} ${-r * 0.58}`} stroke="#FFFFFF" strokeWidth={r * 0.05} fill="none" opacity={0.8} strokeLinecap="round" />
      <path d={ellipseD(0, r * 0.12, r * 0.42, r * 0.09)} fill="#7C86A4" />
      {Array.from({length: 9}).map((_, i) => {
        const a = (i / 9) * Math.PI;
        const on = 0.5 + 0.5 * Math.sin(t * 8 - i * 0.9);
        return <circle key={i} cx={Math.cos(a) * r * 0.86 * -1} cy={Math.sin(a) * r * 0.1 + r * 0.04} r={r * 0.055} fill={['#FFE27A', '#9FFFD0', '#FF9FB0'][i % 3]} opacity={0.5 + 0.5 * on} />;
      })}
    </g>
  );
};
// beam cone from (x0, y0) (saucer belly) down to the target (x1, y1), screen space
export const Beam: React.FC<{x0: number; y0: number; x1: number; y1: number; w0: number; w1: number; o?: number; t: number; id?: string}> = ({x0, y0, x1, y1, w0, w1, o = 1, t, id = 'bm'}) => (
  <g style={{mixBlendMode: 'screen'}} opacity={o}>
    <defs>
      <linearGradient id={`${id}-g`} x1="0" y1={y0} x2="0" y2={y1} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#E6FFF2" stopOpacity={0.85} />
        <stop offset="1" stopColor="#8CFFC4" stopOpacity={0.35} />
      </linearGradient>
    </defs>
    <path d={`M ${x0 - w0 / 2} ${y0} L ${x0 + w0 / 2} ${y0} L ${x1 + w1 / 2} ${y1} L ${x1 - w1 / 2} ${y1} Z`} fill={`url(#${id}-g)`} />
    {Array.from({length: 5}).map((_, i) => {
      const k = ((t * 0.9 + i / 5) % 1);
      const y = y1 + (y0 - y1) * k, hw = (w1 + (w0 - w1) * k) / 2;
      return <path key={i} d={ellipseD((x1 + (x0 - x1) * k), y, hw, hw * 0.16)} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={0.5 * Math.sin(k * Math.PI)} />;
    })}
  </g>
);

// ---------- Vik's UFO cap, in head space (origin = head centre; Vik head r 52, ry 58). wob = antenna spring ----------
export const UFOCap: React.FC<{wob?: number; askew?: number; t?: number}> = ({wob = 0, askew = 0}) => (
  <g transform={`translate(0 -50) rotate(${askew})`}>
    <path d={ellipseD(0, 0, 74, 16)} fill="#AEB8CE" />
    <path d={ellipseD(0, -3, 72, 11)} fill="#E6ECF6" />
    <path d="M -46 -4 Q -44 -52 0 -54 Q 44 -52 46 -4 Z" fill="#C8D0E2" />
    <path d="M -30 -20 Q -24 -44 2 -46" stroke="#FFFFFF" strokeWidth={6} fill="none" opacity={0.85} strokeLinecap="round" />
    {[-52, -26, 0, 26, 52].map((x, i) => <circle key={i} cx={x} cy={4} r={4.5} fill={['#FFE27A', '#9FFFD0', '#FF9FB0'][i % 3]} />)}
    {/* spring antenna with a ball */}
    <g transform={`translate(4 -52) rotate(${wob})`}>
      <path d="M 0 0 q -6 -6 0 -12 q 6 -6 0 -12 q -6 -6 0 -12 q 6 -6 0 -12" stroke="#7C86A4" strokeWidth={4} fill="none" />
      <circle cx={0} cy={-52} r={10} fill="#FF6B6B" />
      <circle cx={-3} cy={-55} r={3.5} fill="#FFFFFF" opacity={0.8} />
    </g>
  </g>
);
// the same cap as a free prop (origin = brim centre), e.g. slapped on a block or used as a scoop
export const CapProp: React.FC<{wob?: number; s?: number; flip?: boolean; water?: number}> = ({wob = 0, s = 1, flip, water = 0}) => (
  <g transform={`scale(${s}) ${flip ? 'rotate(180)' : ''}`}>
    <g transform="translate(0 50)"><UFOCap wob={wob} /></g>
    {water > 0 ? <path d={ellipseD(0, -6, 60, 9)} fill="#7FC4E0" opacity={water} /> : null}
  </g>
);

// ---------- giant brass balance scale (origin = base centre); tilt deg (+ = left pan down) ----------
export const BalanceScale: React.FC<{tilt?: number; arm?: number; left?: React.ReactNode; right?: React.ReactNode}> = ({tilt = 0, arm = 520, left, right}) => {
  const post = 820;
  const a = (tilt * Math.PI) / 180;
  const L: [number, number] = [-Math.cos(a) * arm, -post + Math.sin(a) * arm];
  const R: [number, number] = [Math.cos(a) * arm, -post - Math.sin(a) * arm];
  const pan = (p: [number, number], content: React.ReactNode, k: number) => (
    <g key={k}>
      <path d={`M ${p[0]} ${p[1]} L ${p[0] - 170} ${p[1] + 300} M ${p[0]} ${p[1]} L ${p[0] + 170} ${p[1] + 300}`} stroke="#A8792E" strokeWidth={6} />
      <g transform={`translate(${p[0]} ${p[1] + 300})`}>
        {content}
        <path d="M -230 0 Q 0 60 230 0 Z" fill="#C99A3E" />
        <path d="M -230 0 L 230 0 L 220 -10 L -220 -10 Z" fill="#E8BE62" />
      </g>
    </g>
  );
  return (
    <g>
      <ellipse cx={20} cy={4} rx={300} ry={30} fill={SHADE} opacity={0.3} />
      <path d="M -170 0 L 170 0 L 120 -60 L -120 -60 Z" fill="#A8792E" />
      <path d={rrectD(-22, -post, 44, post - 50, 14)} fill="#C99A3E" />
      <path d={rrectD(4, -post, 14, post - 50, 7)} fill="#E8BE62" />
      <g transform={`translate(0 ${-post}) rotate(${-tilt})`}>
        <path d={rrectD(-arm - 10, -14, arm * 2 + 20, 28, 12)} fill="#C99A3E" />
        <path d={rrectD(-arm - 10, -14, arm * 2 + 20, 9, 6)} fill="#F2CF7A" />
      </g>
      <path d={circleD(0, -post, 34)} fill="#E8BE62" />
      <path d={`M 0 ${-post - 34} L -14 ${-post - 120} L 14 ${-post - 120} Z`} fill="#C99A3E" />
      {pan(L, left, 0)}
      {pan(R, right, 1)}
    </g>
  );
};

// ---------- small toy-like cartoon car, w px (origin = wheels' ground contact centre) ----------
export const ToyCar: React.FC<{w?: number; c?: string}> = ({w = 220, c = '#1F938F'}) => {
  const k = w / 220;
  return (
    <g transform={`scale(${k})`}>
      <path d="M -110 -30 Q -112 -70 -70 -74 L -40 -118 Q -30 -128 10 -128 L 50 -128 Q 76 -126 88 -100 L 104 -74 Q 116 -66 112 -30 Z" fill={c} />
      <path d="M -32 -78 L -14 -112 L 24 -112 L 24 -78 Z" fill="#CFEAF6" />
      <path d="M 34 -78 L 34 -112 L 50 -112 Q 66 -110 76 -78 Z" fill="#CFEAF6" />
      <path d="M -110 -30 L 112 -30 L 112 -44 L -110 -44 Z" fill={mix(c, '#2A2A50', 0.3)} />
      <path d={circleD(100, -56, 7)} fill="#FFE27A" />
      {[-62, 64].map((x) => <g key={x}><path d={circleD(x, -24, 26)} fill="#2E2E52" /><path d={circleD(x, -24, 11)} fill="#C8CCE0" /></g>)}
    </g>
  );
};

// ---------- tomb-wall fragment: painted plaster, flat Egyptian style (Djehutihotep sledge scene) ----------
// origin = bottom centre of the fragment, w × h
export const TombWall: React.FC<{w?: number; h?: number; hi?: number; pourX?: number; pourS?: number}> = ({w = 1300, h = 820, hi = 0, pourX = 46, pourS = 2.4}) => {
  const ochre = '#C2572E', yel = '#E0A84A', skin = '#B8603A', ink = '#3A2A3E';
  // a hauler: head, torso, kilt, legs in flat profile facing left
  const hauler = (x: number, y: number, s: number, k: number) => (
    <g key={k} transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={circleD(0, -150, 16)} fill={skin} />
      <path d="M -6 -164 Q 10 -172 18 -150 L 12 -148 Z" fill={ink} />
      <path d="M -12 -132 L 14 -132 L 10 -78 L -10 -78 Z" fill={skin} />
      <path d="M -14 -80 L 14 -80 L 18 -50 L -16 -50 Z" fill="#F4EEDD" />
      <path d="M -8 -50 L -20 0 M 6 -50 L 16 0" stroke={skin} strokeWidth={9} strokeLinecap="round" />
      <path d="M -8 -126 L -40 -110" stroke={skin} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
  return (
    <g>
      <ellipse cx={20} cy={6} rx={w * 0.55} ry={40} fill={SHADE} opacity={0.3} />
      {/* broken plaster slab */}
      <path d={`M ${-w / 2} 0 L ${-w / 2 + 20} ${-h + 60} L ${-w / 2 + 160} ${-h} L ${w / 2 - 80} ${-h + 30} L ${w / 2} ${-h + 120} L ${w / 2 - 30} 0 Z`} fill="#E9D7AE" />
      <path d={`M ${w / 2 - 80} ${-h + 30} L ${w / 2} ${-h + 120} L ${w / 2 - 30} 0 L ${w / 2 - 60} 0 L ${w / 2 - 50} ${-h + 110} Z`} fill="#C9B080" />
      {/* register bands */}
      <path d={rrectD(-w / 2 + 40, -h + 110, w - 120, 14, 0)} fill={ochre} opacity={0.8} />
      <path d={rrectD(-w / 2 + 40, -90, w - 120, 14, 0)} fill={ochre} opacity={0.8} />
      {/* colossal statue on a sledge (right) */}
      <g transform={`translate(${w * 0.22} -104)`}>
        <path d="M -150 0 L 170 0 L 150 -26 L -170 -26 Z" fill="#8E5735" />
        <path d="M -90 -26 L 90 -26 L 80 -470 Q 40 -560 -10 -560 Q -70 -540 -80 -470 Z" fill={yel} />
        <path d={circleD(0, -500, 44)} fill={yel} />
        <path d="M -40 -520 L 46 -530 L 40 -470 L -36 -470 Z" fill="#2E6E9E" opacity={0.8} />
      </g>
      {/* rows of haulers pulling left on ropes */}
      {[0, 1].map((row) => (
        <g key={row}>
          <path d={`M ${pourX - 260} ${-140 - row * 170} L ${-w / 2 + 60} ${-150 - row * 170}`} stroke={ink} strokeWidth={4} />
          {Array.from({length: 5}).map((_, i) => hauler(-w / 2 + 100 + i * 78, -110 - row * 170, 0.62, row * 10 + i))}
        </g>
      ))}
      {/* the man on the front of the sledge pouring water (highlight on cue) */}
      <g transform={`translate(${pourX} -104) scale(${pourS})`}>
        {hi > 0 ? <ellipse cx={-34} cy={-90} rx={74} ry={104} fill="#FFE7A8" opacity={0.5 * hi} /> : null}
        {/* water poured in front of the sledge (falls to the painted ground line) */}
        <path d="M -78 -92 Q -92 -60 -88 0" stroke="#3E86B8" strokeWidth={5} fill="none" strokeDasharray="9 6" />
        <path d="M -104 -2 Q -88 -10 -70 -2" stroke="#3E86B8" strokeWidth={3} fill="none" />
        {/* legs, kilt, torso, head (profile facing left) */}
        <path d="M -4 -50 L -18 0 M 6 -50 L 14 0" stroke={skin} strokeWidth={10} strokeLinecap="round" />
        <path d="M -16 -82 L 16 -82 L 20 -48 L -18 -48 Z" fill="#F4EEDD" />
        <path d="M -12 -134 L 14 -134 L 10 -80 L -10 -80 Z" fill={skin} />
        <path d={circleD(-2, -152, 17)} fill={skin} />
        <path d="M -2 -169 Q 18 -170 18 -150 L 10 -144 Q 8 -160 -2 -162 Z" fill={ink} />
        {/* both arms forward to the tipped jar */}
        <path d="M -4 -128 L -44 -110 M 4 -124 L -36 -100" stroke={skin} strokeWidth={8} strokeLinecap="round" />
        <g transform="translate(-56 -104) rotate(-55)">
          <path d="M -12 -22 Q -22 0 -10 20 L 10 20 Q 22 0 12 -22 Z" fill={ochre} />
          <path d="M -9 -26 L 9 -26 L 8 -20 L -8 -20 Z" fill="#8E3A1E" />
        </g>
      </g>
      {/* cracks + losses */}
      <path d={`M ${-w * 0.1} ${-h + 40} l 40 120 l -30 90 l 50 100`} stroke="#B89C70" strokeWidth={4} fill="none" />
      <path d={ellipseD(-w * 0.32, -h * 0.82, 60, 26)} fill="#D8C49A" />
    </g>
  );
};
// bronze plaque (origin = centre)
export const Plaque: React.FC<{text: string; w?: number}> = ({text, w = 560}) => (
  <g>
    <path d={rrectD(-w / 2, -40, w, 80, 10)} fill="#8E6A2E" />
    <path d={rrectD(-w / 2 + 8, -32, w - 16, 64, 8)} fill="#B88A3E" />
    <text x={0} y={12} textAnchor="middle" fontSize={30} fontWeight={800} fill="#3A2A1E" letterSpacing={2} style={{fontFamily: FONT}}>{text}</text>
  </g>
);

// ---------- papyrus logbook, unrolled by `k` (0..1), w = full width (origin = left roll centre) ----------
export const Papyrus: React.FC<{w?: number; h?: number; k?: number}> = ({w = 900, h = 300, k = 1}) => {
  const ww = Math.max(30, w * k);
  const cols = Math.floor((ww - 60) / 120);
  return (
    <g>
      <ellipse cx={ww / 2} cy={h / 2 + 18} rx={ww / 2 + 20} ry={18} fill={SHADE} opacity={0.25} />
      <path d={rrectD(0, -h / 2, ww, h, 8)} fill="#EAD9A6" />
      {/* fibre texture */}
      {Array.from({length: 18}).map((_, i) => <path key={i} d={`M 6 ${-h / 2 + 10 + i * (h - 20) / 17} L ${ww - 6} ${-h / 2 + 12 + i * (h - 20) / 17}`} stroke="#D4BE86" strokeWidth={2} opacity={0.6} />)}
      {/* day boxes with red + black hieratic columns, a few with boat/block drawings */}
      {Array.from({length: cols}).map((_, c) => (
        <g key={c} transform={`translate(${40 + c * 120} ${-h / 2 + 26})`}>
          <path d={rrectD(0, 0, 104, h - 52, 4)} fill="none" stroke="#3A2A2E" strokeWidth={3} opacity={0.7} />
          <path d={rrectD(0, 0, 104, 26, 2)} fill="#B8402A" opacity={0.75} />
          {Array.from({length: 7}).map((_, r) => (
            <path key={r} d={`M ${10 + (r % 2) * 6} ${40 + r * ((h - 110) / 7)} q 14 -8 26 0 t 26 0 t 26 0`} stroke={r % 3 === 0 ? '#B8402A' : '#2E2230'} strokeWidth={4} fill="none" strokeLinecap="round" />
          ))}
          {c % 3 === 1 ? <path d={`M 18 ${h - 96} Q 52 ${h - 78} 86 ${h - 96} L 52 ${h - 104} Z M 50 ${h - 140} L 50 ${h - 100}`} stroke="#2E2230" strokeWidth={3} fill="#2E2230" /> : null}
          {c % 3 === 2 ? <path d={rrectD(30, h - 112, 40, 26, 3)} fill="none" stroke="#2E2230" strokeWidth={4} /> : null}
        </g>
      ))}
      {/* rolls at both ends */}
      <path d={rrectD(-18, -h / 2 - 10, 36, h + 20, 16)} fill="#C9AE70" />
      <path d={rrectD(ww - 18, -h / 2 - 10, 36, h + 20, 16)} fill="#C9AE70" />
      <path d={rrectD(ww - 10, -h / 2 - 10, 12, h + 20, 6)} fill="#E8D29A" />
    </g>
  );
};

// ---------- relieving chamber: rough granite wall + ceiling slabs, with red-ochre gang graffiti ----------
// origin = floor centre; w × h of the visible wall
export const ChamberWall: React.FC<{w?: number; h?: number}> = ({w = 3600, h = 1400}) => {
  const out: React.ReactNode[] = [];
  let k = 0;
  for (let r = 0; r < 4; r++) {
    const bh = h / 4;
    let x = -w / 2 - rnd(r) * 300;
    while (x < w / 2) {
      const bw = 380 + rnd(k + 5) * 360;
      const c = mix('#8E7E8C', k % 3 ? '#B39E9E' : '#6E6276', rnd(k + 2) * 0.5);
      out.push(<path key={k} d={`M ${x + 10} ${-r * bh - 8} L ${x + bw - 6} ${-r * bh - 12 + rnd(k) * 8} L ${x + bw - 12} ${-(r + 1) * bh + 10} L ${x + 6} ${-(r + 1) * bh + 14} Z`} fill={c} />);
      // granite speckle
      for (let s = 0; s < 10; s++) out.push(<circle key={`${k}s${s}`} cx={x + 30 + rnd(k * 13 + s) * (bw - 60)} cy={-r * bh - 20 - rnd(k * 7 + s) * (bh - 40)} r={3 + rnd(k + s) * 4} fill={s % 2 ? '#4E4458' : '#D8C8C8'} opacity={0.6} />);
      x += bw;
      k++;
    }
  }
  return (
    <g>
      <rect x={-w / 2 - 400} y={-h - 600} width={w + 800} height={h + 900} fill="#2A2440" />
      {out}
      {/* ceiling slabs */}
      <path d={`M ${-w / 2 - 400} ${-h} L ${w / 2 + 400} ${-h} L ${w / 2 + 400} ${-h - 300} L ${-w / 2 - 400} ${-h - 300} Z`} fill="#5E5470" />
      {Array.from({length: 7}).map((_, i) => <path key={i} d={`M ${-w / 2 - 400 + i * 700} ${-h} L ${-w / 2 - 400 + i * 700 + 40} ${-h - 300}`} stroke="#3E3654" strokeWidth={14} />)}
    </g>
  );
};
// red-ochre graffiti: Khufu cartouche (hatched circle, quail chick, horned viper, quail chick) + tally strokes
const Quail: React.FC<{x: number; c: string}> = ({x, c}) => (
  <g transform={`translate(${x} 0)`}>
    <path d="M -26 30 Q -34 -10 -4 -18 Q 4 -40 20 -34 Q 30 -28 24 -16 L 34 -14 L 24 -8 Q 30 20 6 30 Z" fill={c} />
    <path d="M -8 30 L -12 48 M 8 30 L 12 48" stroke={c} strokeWidth={6} strokeLinecap="round" />
  </g>
);
export const GangMark: React.FC<{s?: number; reveal?: number}> = ({s = 1, reveal = 1}) => {
  const red = '#B8402A';
  return (
    <g transform={`scale(${s})`} opacity={reveal}>
      <path d={ellipseD(0, 0, 250, 92)} fill="none" stroke={red} strokeWidth={14} opacity={0.92} />
      <path d="M 262 -70 L 262 70" stroke={red} strokeWidth={14} opacity={0.9} />
      {/* hatched circle (kh) */}
      <path d={circleD(-170, 0, 34)} fill="none" stroke={red} strokeWidth={9} />
      {[-18, -6, 6, 18].map((y) => <path key={y} d={`M ${-170 - Math.sqrt(34 * 34 - y * y) + 4} ${y} L ${-170 + Math.sqrt(34 * 34 - y * y) - 4} ${y}`} stroke={red} strokeWidth={5} />)}
      <Quail x={-80} c={red} />
      {/* horned viper (f) */}
      <path d="M 0 22 Q 20 6 40 20 Q 60 34 80 16 Q 88 8 84 -4 L 96 -6" stroke={red} strokeWidth={10} fill="none" strokeLinecap="round" />
      <path d="M 82 -6 L 78 -22 M 90 -6 L 92 -22" stroke={red} strokeWidth={5} strokeLinecap="round" />
      <Quail x={170} c={red} />
      {/* tally strokes */}
      {[0, 1, 2].map((k) => <path key={k} d={`M ${320 + k * 26} -46 L ${316 + k * 26} 46`} stroke={red} strokeWidth={10} strokeLinecap="round" opacity={0.85} />)}
      <path d="M -220 84 l 2 26 M 110 90 l 2 20" stroke={red} strokeWidth={5} opacity={0.6} />
    </g>
  );
};
// small clay oil lamp: shallow boat-shaped dish, pinched spout to the right, flame on the spout (origin = base)
export const OilLamp: React.FC<{t: number; s?: number}> = ({t, s = 1}) => {
  const f = 1 + 0.12 * Math.sin(t * 17) + 0.08 * Math.sin(t * 29 + 1);
  return (
    <g transform={`scale(${s})`}>
      <path d="M -46 -14 Q -50 6 -10 8 Q 30 8 52 -10 L 60 -18 Q 30 -22 -46 -14 Z" fill="#A85E34" />
      <path d="M -44 -15 Q 0 -24 58 -19 Q 30 -12 -44 -11 Z" fill="#C97A46" />
      <path d={ellipseD(-6, -16, 26, 4)} fill="#3A2420" opacity={0.6} />
      <g transform={`translate(58 -20) scale(${f})`}>
        <path d="M 0 0 Q -9 -14 0 -34 Q 9 -14 0 0 Z" fill="#FFB547" />
        <path d="M 0 -3 Q -4 -11 0 -22 Q 4 -11 0 -3 Z" fill="#FFF4C4" />
      </g>
    </g>
  );
};
// rolled papyrus in a hand (origin = grip)
export const ScrollRoll: React.FC = () => (
  <g transform="rotate(-20)">
    <path d={rrectD(-14, -60, 28, 120, 12)} fill="#E8D29A" />
    <path d={rrectD(-14, -60, 10, 120, 6)} fill="#C9AE70" />
    <path d="M -14 -8 L 14 -8" stroke="#B8402A" strokeWidth={5} />
  </g>
);

// ---------- sledge seen head-on (front toward the camera); origin = ground centre ----------
export const SledgeFront: React.FC<{w?: number}> = ({w = 760}) => (
  <g>
    <ellipse cx={0} cy={8} rx={w * 0.6} ry={36} fill={SHADE} opacity={0.3} />
    {/* deck */}
    <path d={rrectD(-w / 2, -150, w, 46, 10)} fill="#8E5735" />
    <path d={rrectD(-w / 2, -150, w, 14, 7)} fill="#B97A48" />
    {[-1, 1].map((sd) => (
      <g key={sd}>
        {/* runner: tall plank with a curled-up front tip */}
        <path d={`M ${sd * w * 0.36 - 36} 0 L ${sd * w * 0.36 + 36} 0 L ${sd * w * 0.36 + 36} -150 L ${sd * w * 0.36 - 36} -150 Z`} fill={sd > 0 ? '#B97A48' : '#8E5735'} />
        <path d={`M ${sd * w * 0.36 - 36} -150 Q ${sd * w * 0.36} -250 ${sd * w * 0.36 + 36} -150 Z`} fill={sd > 0 ? '#C98A55' : '#9A6038'} />
        <path d={`M ${sd * w * 0.36 + (sd > 0 ? 30 : -36)} 0 L ${sd * w * 0.36 + (sd > 0 ? 36 : -30)} 0 L ${sd * w * 0.36 + (sd > 0 ? 36 : -30)} -150 Z`} fill="#FFE0A8" opacity={sd > 0 ? 0.5 : 0} />
      </g>
    ))}
    {/* rope lashing on the front cross-beam */}
    <path d={`M ${-w * 0.42} -124 L ${w * 0.42} -124`} stroke="#D8B070" strokeWidth={14} strokeDasharray="22 10" />
  </g>
);
// dry-sand ridge piled in front of the runners (head-on), h = ridge height; lit edge on top
export const SandRidgeFront: React.FC<{w?: number; h?: number; k?: number}> = ({w = 900, h = 60, k = 1}) => (
  k <= 0 ? null : (
    <g>
      <path d={`M ${-w / 2} 0 Q ${-w * 0.3} ${-h * k} 0 ${-h * k} Q ${w * 0.3} ${-h * k} ${w / 2} 0 Z`} fill="#D9A866" />
      <path d={`M ${-w / 2} 6 Q ${-w * 0.3} ${-h * k + 8} 0 ${-h * k + 8} Q ${w * 0.3} ${-h * k + 8} ${w / 2} 6`} stroke="#8A5A2E" strokeWidth={10} fill="none" opacity={0.55} />
      <path d={`M ${-w * 0.42} ${-h * 0.35 * k} Q ${-w * 0.25} ${-h * k} 0 ${-h * k} Q ${w * 0.25} ${-h * k} ${w * 0.42} ${-h * 0.35 * k}`} stroke="#FFF1CC" strokeWidth={16} fill="none" />
      <path d={`M ${-w / 2} 0 Q ${-w * 0.3} ${-h * 0.4 * k} 0 ${-h * 0.45 * k} Q ${w * 0.3} ${-h * 0.4 * k} ${w / 2} 0 Z`} fill="#C99A5E" opacity={0.5} />
      {Array.from({length: 14}).map((_, i) => <circle key={i} cx={-w * 0.45 + rnd(i) * w * 0.9} cy={-rnd(i + 3) * h * 0.8 * k} r={6} fill="#B98A50" opacity={0.6} />)}
    </g>
  )
);
// Vik's hair flattened by the cap (head space, origin = head centre)
export const CapHair: React.FC = () => (
  <g>
    <path d="M -54 -20 Q -56 -62 0 -64 Q 56 -62 54 -20 Q 30 -36 0 -36 Q -30 -36 -54 -20 Z" fill="#2B2244" />
    <path d="M -50 -30 Q 0 -44 50 -30" stroke="#4A3E6A" strokeWidth={5} fill="none" opacity={0.8} />
  </g>
);

// ---------- sand ridge piled in front of a sledge's runners (origin = ground at the sledge front) ----------
export const SandRidge: React.FC<{k: number; w?: number}> = ({k, w = 260}) => (
  k <= 0 ? null : (
    <g>
      <path d={`M ${-w} 0 Q ${-w * 0.5} ${-90 * k} 0 ${-70 * k} Q ${w * 0.12} ${-30 * k} ${w * 0.1} 0 Z`} fill="#E8C48A" />
      <path d={`M ${-w * 0.7} 0 Q ${-w * 0.4} ${-60 * k} 0 ${-70 * k}`} stroke="#F6DCA8" strokeWidth={8} fill="none" opacity={0.8} />
      {Array.from({length: 10}).map((_, i) => <circle key={i} cx={-w * 0.8 + rnd(i) * w * 0.9} cy={-rnd(i + 3) * 50 * k} r={5} fill="#C99A5E" opacity={0.7} />)}
    </g>
  )
);
// dark, firm wet sand patch (origin = centre on the ground), no puddle
export const WetSand: React.FC<{k: number; w?: number; t?: number}> = ({k, w = 700, t = 0}) => (
  k <= 0 ? null : (
    <g opacity={Math.min(1, k * 1.4)}>
      <path d={ellipseD(0, 0, w * 0.5 * Math.min(1, 0.3 + k), 50)} fill="#A9784A" />
      <path d={ellipseD(-w * 0.05, -6, w * 0.38 * Math.min(1, 0.3 + k), 30)} fill="#8E643E" opacity={0.6} />
      {Array.from({length: 8}).map((_, i) => <circle key={i} cx={(rnd(i) - 0.5) * w * 0.7} cy={(rnd(i + 4) - 0.5) * 50} r={4} fill="#FFF6DE" opacity={(0.5 + 0.5 * Math.sin(t * 6 + i)) * 0.8} />)}
    </g>
  )
);
