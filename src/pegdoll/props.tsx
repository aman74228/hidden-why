// Sticker props for the peg-doll style. All flat SVG; each draws around its own
// origin (bottom-centre unless noted). `Sticker` adds the die-cut white edge +
// soft shadow and the springy pop-in scale.
import React from 'react';

const INK = '#1C1838';
const SHADE = '#24205A';

// Shared filter defs: put <StickerDefs/> once inside the root <svg>.
export const StickerDefs: React.FC = () => (
  <defs>
    <filter id="sticker" x="-30%" y="-30%" width="160%" height="160%">
      <feMorphology in="SourceAlpha" operator="dilate" radius={5} result="d" />
      <feFlood floodColor="#FFF9EE" />
      <feComposite in2="d" operator="in" result="edge" />
      <feGaussianBlur in="d" stdDeviation={6} result="b" />
      <feOffset in="b" dx={6} dy={8} result="bo" />
      <feFlood floodColor={SHADE} floodOpacity={0.35} />
      <feComposite in2="bo" operator="in" result="sh" />
      <feMerge>
        <feMergeNode in="sh" />
        <feMergeNode in="edge" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={10} /></filter>
    <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx={6} dy={8} stdDeviation={6} floodColor={SHADE} floodOpacity={0.3} />
    </filter>
    <radialGradient id="bulbGlow">
      <stop offset="0" stopColor="#FFF2B8" stopOpacity={0.95} />
      <stop offset="0.35" stopColor="#FFD36B" stopOpacity={0.55} />
      <stop offset="1" stopColor="#FFB547" stopOpacity={0} />
    </radialGradient>
  </defs>
);

export const Sticker: React.FC<{x: number; y: number; s?: number; rot?: number; p?: number; outline?: boolean; children: React.ReactNode}> = ({
  x, y, s = 1, rot = 0, p = 1, outline = true, children,
}) => {
  if (p <= 0.001) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot * (1 - Math.min(1, p)) * 1 + rot * 0}) scale(${s * p})`} filter={outline ? 'url(#sticker)' : 'url(#soft)'}>
      {children}
    </g>
  );
};

// ---------- balloon (origin = knot) ----------
export const Balloon: React.FC<{r: number; color?: string; squash?: number}> = ({r, color = '#F28A2C', squash = 1}) => (
  <g transform={`scale(${1 / Math.sqrt(squash)} ${squash})`}>
    <path d={`M 0 0 L ${-r * 0.12} ${r * 0.14} L ${r * 0.12} ${r * 0.14} Z`} fill="#C7621E" />
    <ellipse cx={0} cy={-r * 1.05} rx={r * 0.9} ry={r * 1.08} fill={color} />
    <ellipse cx={r * 0.25} cy={-r * 0.9} rx={r * 0.6} ry={r * 0.9} fill={SHADE} opacity={0.16} />
    <ellipse cx={-r * 0.38} cy={-r * 1.45} rx={r * 0.16} ry={r * 0.28} fill="#FFF3DA" opacity={0.75} transform={`rotate(25 ${-r * 0.38} ${-r * 1.45})`} />
  </g>
);

// ---------- sealed chip bag (origin = bottom centre). swell: 0..1 non-uniform ----------
export const ChipBag: React.FC<{swell?: number; wobble?: number}> = ({swell = 0, wobble = 0}) => {
  const w = 86, h = 112;
  const b = swell;
  const mid = w / 2 + 16 * b; // belly bulges more than the crimped ends
  const top = -h - 6 * b;
  const crimp = (y: number) => {
    const n = 7;
    let d = `M ${-w / 2 - 2} ${y}`;
    for (let i = 0; i <= n; i++) d += ` L ${-w / 2 - 2 + ((w + 4) * i) / n} ${y + (i % 2 ? -6 : 0)}`;
    return d;
  };
  return (
    <g transform={`rotate(${wobble})`}>
      <path
        d={`M ${-w / 2} -4 C ${-mid} ${-h * 0.25} ${-mid} ${-h * 0.75} ${-w / 2} ${top + 10} L ${w / 2} ${top + 10} C ${mid} ${-h * 0.75} ${mid} ${-h * 0.25} ${w / 2} -4 Z`}
        fill="#F5C33B"
      />
      <path d={`M ${w * 0.1} -4 C ${mid * 0.9} ${-h * 0.3} ${mid * 0.9} ${-h * 0.7} ${w * 0.15} ${top + 10}`} fill="none" />
      <ellipse cx={mid * 0.45} cy={-h * 0.5} rx={mid * 0.42} ry={h * 0.44} fill={SHADE} opacity={0.15} />
      <ellipse cx={-mid * 0.45} cy={-h * 0.62} rx={6 + 4 * b} ry={h * 0.25} fill="#FFF6CF" opacity={0.6} />
      <rect x={-w / 2 - 2} y={top} width={w + 4} height={14} fill="#E25A3A" />
      <rect x={-w / 2 - 2} y={-14} width={w + 4} height={12} fill="#E25A3A" />
      <path d={crimp(top)} stroke="#B9432B" strokeWidth={3} fill="none" />
      {/* label */}
      <ellipse cx={0} cy={-h * 0.5} rx={30 + 8 * b} ry={22 + 4 * b} fill="#E25A3A" />
      <text x={0} y={-h * 0.5 + 8} fontSize={22 + 4 * b} fontWeight={800} textAnchor="middle" fill="#FFF3C4" style={{fontFamily: "'Baloo 2', sans-serif"}}>
        CHIPS
      </text>
    </g>
  );
};

// ---------- picnic table (origin = floor centre) ----------
export const PicnicTable: React.FC = () => (
  <g>
    <ellipse cx={30} cy={4} rx={330} ry={26} fill={SHADE} opacity={0.22} />
    {/* back bench */}
    <rect x={-270} y={-96} width={540} height={14} rx={5} fill="#9C6238" />
    {/* legs A-frame */}
    {[-200, 200].map((x) => (
      <g key={x}>
        <path d={`M ${x - 50} 0 L ${x} -150 L ${x + 12} -150 L ${x - 34} 0 Z`} fill="#7E4B2B" />
        <path d={`M ${x + 50} 0 L ${x} -150 L ${x - 12} -150 L ${x + 34} 0 Z`} fill="#8E5735" />
      </g>
    ))}
    {/* top */}
    <rect x={-290} y={-170} width={580} height={24} rx={6} fill="#B5753F" />
    <rect x={-290} y={-170} width={580} height={7} rx={3} fill="#D59A5C" />
    {[-145, 0, 145].map((x) => (
      <line key={x} x1={x} y1={-163} x2={x} y2={-147} stroke="#8E5735" strokeWidth={3} />
    ))}
    <rect x={-290} y={-152} width={580} height={6} fill={SHADE} opacity={0.18} />
    {/* front bench */}
    <rect x={-300} y={-74} width={600} height={16} rx={5} fill="#B5753F" />
    <rect x={-300} y={-74} width={600} height={5} rx={3} fill="#D59A5C" />
  </g>
);

// snacks on the table (origin = table top centre)
export const Snacks: React.FC = () => (
  <g>
    {/* bowl of popcorn */}
    <g transform="translate(-180 0)">
      {[[-26, -44, 16], [-6, -52, 17], [16, -46, 16], [30, -36, 13], [-36, -32, 13], [0, -36, 18]].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? '#FFF1C9' : '#FBE29A'} />
      ))}
      <path d="M -52 -30 L 52 -30 L 36 0 L -36 0 Z" fill="#3E8E8C" />
      <rect x={-52} y={-34} width={104} height={8} rx={4} fill="#58ABA6" />
    </g>
    {/* plate of samosas */}
    <g transform="translate(150 0)">
      <ellipse cx={0} cy={-4} rx={70} ry={10} fill="#F7F1E4" />
      <path d="M -50 -8 L -20 -58 L 8 -8 Z" fill="#E1A94F" />
      <path d="M -6 -8 L 24 -52 L 50 -8 Z" fill="#D69441" />
      <path d="M -20 -58 L 8 -8" stroke="#C07A2E" strokeWidth={3} />
    </g>
    {/* party cup */}
    <g transform="translate(255 0)">
      <path d="M -18 -60 L 18 -60 L 13 0 L -13 0 Z" fill="#E5533D" />
      <rect x={-20} y={-64} width={40} height={8} rx={3} fill="#FFF3DA" />
    </g>
  </g>
);

// napkin / leaf flutter pieces (origin = centre)
export const Napkin: React.FC<{c?: string}> = ({c = '#FFF9EE'}) => (
  <g>
    <rect x={-26} y={-20} width={52} height={40} rx={4} fill={c} />
    <path d="M -26 -20 L 26 20" stroke="#E7DCC7" strokeWidth={2} />
  </g>
);
export const Leaf: React.FC<{c?: string}> = ({c = '#E89A2E'}) => (
  <g>
    <path d="M -28 0 Q 0 -22 28 0 Q 0 22 -28 0 Z" fill={c} />
    <path d="M -24 0 L 26 0" stroke="#A9661B" strokeWidth={2.5} />
  </g>
);

// ---------- gas grill (origin = floor centre) ----------
export const Grill: React.FC<{t: number; flame?: number}> = ({t, flame = 1}) => {
  const fl = (i: number) => 0.8 + 0.2 * Math.sin(t * 22 + i * 1.7);
  return (
    <g>
      <ellipse cx={30} cy={4} rx={210} ry={22} fill={SHADE} opacity={0.24} />
      {/* open lid behind */}
      <path d="M -150 -205 L -150 -330 Q 0 -400 150 -330 L 150 -205 Z" fill="#2F3F5E" />
      <path d="M -125 -225 L -125 -320 Q 0 -378 125 -320 L 125 -225 Z" fill="#3A4C70" />
      <path d="M -90 -300 Q 0 -340 90 -300" stroke="#56698F" strokeWidth={10} fill="none" strokeLinecap="round" />
      <rect x={-40} y={-372} width={80} height={14} rx={7} fill="#C9CED6" />
      {/* legs + cart */}
      <rect x={-140} y={-70} width={16} height={70} fill="#2A3552" />
      <rect x={124} y={-70} width={16} height={70} fill="#2A3552" />
      <rect x={-140} y={-80} width={280} height={14} rx={4} fill="#3A4C70" />
      <circle cx={-132} cy={-4} r={10} fill={INK} opacity={0.85} />
      <circle cx={132} cy={-4} r={10} fill={INK} opacity={0.85} />
      {/* side shelf */}
      <rect x={150} y={-200} width={110} height={14} rx={4} fill="#B5753F" />
      <rect x={-260} y={-200} width={110} height={14} rx={4} fill="#B5753F" />
      {/* firebox */}
      <path d="M -160 -205 L 160 -205 L 140 -90 L -140 -90 Z" fill="#455A82" />
      <path d="M 40 -205 L 160 -205 L 140 -90 L 30 -90 Z" fill={SHADE} opacity={0.2} />
      {[-80, -20, 40, 100].map((x, i) => (
        <g key={x}>
          <circle cx={x - 10} cy={-130} r={11} fill="#E8EBF0" />
          <rect x={x - 12} y={-138} width={4} height={10} fill="#2A3552" transform={`rotate(${i * 30} ${x - 10} ${-130})`} />
        </g>
      ))}
      <text x={-10} y={-158} fontSize={22} fontWeight={800} fill="#F2A33A" textAnchor="middle" style={{fontFamily: "'Baloo 2', sans-serif"}}>GAS</text>
      {/* blue gas flames peeking under the grate */}
      <g opacity={flame}>
        {[-120, -80, -40, 0, 40, 80, 120].map((x, i) => (
          <path key={x} d={`M ${x - 10} -205 Q ${x} ${-205 - 26 * fl(i)} ${x + 10} -205 Z`} fill={i % 2 ? '#5AA8FF' : '#7FC4FF'} />
        ))}
      </g>
      {/* grate */}
      <rect x={-160} y={-212} width={320} height={9} rx={4} fill="#2A3552" />
    </g>
  );
};

// sausages on the grate (origin = grate centre). sizzle wiggle via t
export const Sausages: React.FC<{t: number; raw?: boolean}> = ({t, raw}) => (
  <g>
    {[-105, -35, 35, 105].map((x, i) => {
      const j = Math.sin(t * 9 + i * 2.1) * 1.6;
      return (
        <g key={x} transform={`translate(${x} ${-12 + j}) rotate(${(i % 2 ? 4 : -3) + j})`}>
          <rect x={-30} y={-13} width={60} height={26} rx={13} fill={raw ? '#E9A2A0' : '#B5503A'} />
          <rect x={-24} y={-9} width={40} height={6} rx={3} fill={raw ? '#F6C9C4' : '#D7744F'} opacity={0.8} />
          {!raw ? [-12, 4, 18].map((g) => <line key={g} x1={g} y1={-12} x2={g - 6} y2={12} stroke="#7A2E22" strokeWidth={3} strokeLinecap="round" />) : null}
        </g>
      );
    })}
  </g>
);

// rising smoke wisps (origin = source)
export const Smoke: React.FC<{t: number; n?: number}> = ({t, n = 4}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const k = ((t * 0.55 + i / n) % 1);
      return (
        <circle
          key={i}
          filter="url(#blur)"
          cx={Math.sin(k * 6 + i) * 30 + (i - n / 2) * 30}
          cy={-k * 260}
          r={18 + 30 * k}
          fill="#FFF6E4"
          opacity={0.22 * (1 - k)}
        />
      );
    })}
  </g>
);

// ---------- gas bubble (origin = centre) ----------
export const GasBubble: React.FC<{label: string; c: string; r?: number}> = ({label, c, r = 44}) => (
  <g>
    <circle r={r} fill={c} />
    <circle cx={r * 0.25} cy={r * 0.2} r={r * 0.75} fill={SHADE} opacity={0.12} />
    <ellipse cx={-r * 0.4} cy={-r * 0.45} rx={r * 0.18} ry={r * 0.1} fill="#FFFFFF" opacity={0.8} transform={`rotate(-35 ${-r * 0.4} ${-r * 0.45})`} />
    <text y={r * 0.24} fontSize={r * 0.72} fontWeight={800} textAnchor="middle" fill={INK} style={{fontFamily: "'Baloo 2', sans-serif"}}>
      {label[0]}
      <tspan fontSize={r * 0.45} dy={r * 0.12}>{label.slice(1)}</tspan>
    </text>
  </g>
);

// ---------- mountain (origin = base centre), height h ----------
export const Mountain: React.FC<{h?: number}> = ({h = 480}) => {
  const w = h * 1.5;
  return (
    <g>
      <path d={`M ${-w / 2} 0 Q ${-w * 0.3} ${-h * 0.4} ${-w * 0.08} ${-h * 0.92} Q 0 ${-h * 1.02} ${w * 0.08} ${-h * 0.92} Q ${w * 0.3} ${-h * 0.4} ${w / 2} 0 Z`} fill="#6B7FB0" />
      <path d={`M 0 ${-h * 0.98} Q ${w * 0.06} ${-h * 0.94} ${w * 0.08} ${-h * 0.92} Q ${w * 0.3} ${-h * 0.4} ${w / 2} 0 L ${w * 0.05} 0 Z`} fill={SHADE} opacity={0.25} />
      <path d={`M ${-w * 0.14} ${-h * 0.8} Q ${-w * 0.06} ${-h * 0.99} 0 ${-h * 0.99} Q ${w * 0.06} ${-h * 0.99} ${w * 0.14} ${-h * 0.8} L ${w * 0.08} ${-h * 0.74} L ${w * 0.02} ${-h * 0.8} L ${-w * 0.05} ${-h * 0.72} Z`} fill="#F6F1E6" />
      {/* 2 KM sign */}
      <g transform={`translate(${w * 0.2} ${-h * 0.36}) rotate(-4)`}>
        <rect x={-88} y={-44} width={176} height={88} rx={20} fill="#272463" stroke="#F2A33A" strokeWidth={8} />
        <text y={20} fontSize={60} fontWeight={800} textAnchor="middle" fill="#FFFFFF" style={{fontFamily: "'Baloo 2', sans-serif"}}>2 KM</text>
      </g>
      {/* height arrow */}
      <g stroke="#F2A33A" strokeWidth={7} strokeLinecap="round" fill="none">
        <line x1={-w * 0.36} y1={-16} x2={-w * 0.36} y2={-h * 0.9} />
        <path d={`M ${-w * 0.36 - 16} ${-h * 0.9 + 20} L ${-w * 0.36} ${-h * 0.9} L ${-w * 0.36 + 16} ${-h * 0.9 + 20}`} />
      </g>
    </g>
  );
};

// ---------- pop star burst (origin = centre), k = 0..1 progress ----------
export const PopStars: React.FC<{k: number; n?: number; r?: number; seed?: number; dir?: number; spread?: number}> = ({k, n = 6, r = 150, seed = 0, dir, spread = 2.2}) => {
  const ang = (i: number) => (dir === undefined ? (Math.PI * 2 * i) / n + seed : dir - spread / 2 + (spread * (i + 0.5)) / n);
  if (k <= 0 || k >= 1) return null;
  const star = (s: number) => {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = (Math.PI * 2 * i) / 10 - Math.PI / 2;
      const rr = i % 2 ? s * 0.45 : s;
      d += `${i ? 'L' : 'M'} ${Math.cos(a) * rr} ${Math.sin(a) * rr} `;
    }
    return d + 'Z';
  };
  const out = 1 - Math.pow(1 - k, 3);
  const fade = k > 0.65 ? 1 - (k - 0.65) / 0.35 : 1;
  return (
    <g opacity={fade}>
      {Array.from({length: n}).map((_, i) => {
        const a = ang(i);
        const d = r * out * (0.7 + 0.3 * ((i * 37) % 5) / 5);
        const s = (18 + ((i * 13) % 3) * 8) * Math.min(1, k * 5) * (1.2 - 0.4 * k);
        return <path key={i} d={star(s)} transform={`translate(${Math.cos(a) * d} ${Math.sin(a) * d}) rotate(${k * 120 + i * 30})`} fill={i % 2 ? '#FFD36B' : '#FFF6D8'} stroke="#F2A33A" strokeWidth={3} />;
      })}
      {Array.from({length: n}).map((_, i) => {
        const a = ang(i + 0.5);
        const d0 = r * 0.25 + r * 0.6 * out;
        return <line key={`l${i}`} x1={Math.cos(a) * d0 * 0.6} y1={Math.sin(a) * d0 * 0.6} x2={Math.cos(a) * d0} y2={Math.sin(a) * d0} stroke="#FFF6D8" strokeWidth={7} strokeLinecap="round" />;
      })}
    </g>
  );
};
