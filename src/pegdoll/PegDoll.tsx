// Peg-doll cut-out characters: one rounded capsule (head + body merged), big
// round face, dot eyes, small brows, simple mouth. No arms; mitten hands pop in
// only for gestures. Flat 2-tone shading, soft drop shadow, paper grain.
// Origin = feet centre (0,0); the doll extends up into negative y. Units = px at scale 1.
import React, {useId} from 'react';

export type PegName = 'nik' | 'vik' | 'gus';
export type PegPose = 'idle' | 'talk' | 'puffed' | 'shock' | 'smug' | 'slump' | 'ears';
export type PegHands = 'none' | 'ears' | 'balloon' | 'tongs' | 'point' | 'nose';

export type PegProps = {
  who: PegName;
  pose?: PegPose;
  mouth?: number; // 0..1 talk flap (overrides the pose mouth when > 0.05)
  blink?: number; // 0 open .. 1 closed
  look?: number; // -1..1: face features slide sideways (cheap 3/4 turn)
  squash?: number; // 1 = rest; >1 stretch, <1 squash (volume-preserving)
  tilt?: number; // degrees, about the feet
  hands?: PegHands; // gesture layer (defaults per pose)
  handsPop?: number; // 0..1 spring for hands popping in
  puff?: number; // 0..1 cheek puff amount (puffed pose uses 1)
  shadow?: boolean;
};

const INK = '#1C1838';
const SHADE = '#24205A';

type Spec = {
  w: number;
  h: number;
  skin: string;
  skinShade: string;
  hair: string;
  cloth: string;
  clothShade: string;
  faceR: number; // fraction of w
};

export const PEG: Record<PegName, Spec> = {
  nik: {w: 176, h: 290, skin: '#D8976A', skinShade: '#B9774E', hair: '#5A3422', cloth: '#F28A2C', clothShade: '#C7621E', faceR: 0.41},
  vik: {w: 150, h: 450, skin: '#C3825A', skinShade: '#A0643F', hair: '#2A2140', cloth: '#1F8E8C', clothShade: '#146663', faceR: 0.4},
  gus: {w: 204, h: 292, skin: '#C08460', skinShade: '#9D6545', hair: '#F4EEE2', cloth: '#F1E4C8', clothShade: '#CDBB96', faceR: 0.37},
};

const defaultHands: Record<PegPose, PegHands> = {
  idle: 'none', talk: 'none', puffed: 'none', shock: 'none', smug: 'none', slump: 'none', ears: 'ears',
};

export const Mitten: React.FC<{x: number; y: number; r: number; rot?: number; skin: string; shade: string; flip?: boolean}> = ({x, y, r, rot = 0, skin, shade, flip}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -1 : 1} 1)`}>
    <ellipse cx={0} cy={0} rx={r} ry={r * 1.12} fill={skin} />
    <ellipse cx={r * 0.25} cy={r * 0.15} rx={r * 0.7} ry={r * 0.9} fill={shade} opacity={0.45} />
    <ellipse cx={-r * 0.85} cy={-r * 0.2} rx={r * 0.38} ry={r * 0.5} fill={skin} />
  </g>
);

export const PegDoll: React.FC<PegProps> = ({
  who,
  pose = 'idle',
  mouth = 0,
  blink = 0,
  look = 0,
  squash = 1,
  tilt = 0,
  hands,
  handsPop = 1,
  puff,
  shadow = true,
}) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const s = PEG[who];
  const {w, h} = s;
  const r = w / 2;
  const headY = -h + r; // centre of the top semicircle
  const faceR = w * s.faceR * (pose === 'puffed' ? 1 + 0.08 * (puff ?? 1) : 1);
  const fx = look * w * 0.11;
  const fy = headY + w * 0.1;
  const hand = hands ?? defaultHands[pose];
  const pf = puff ?? (pose === 'puffed' ? 1 : 0);
  const sx = 1 / Math.sqrt(squash);
  const slump = pose === 'slump';

  // --- eyes -----------------------------------------------------------------
  const eyeDX = w * (who === 'vik' ? 0.15 : 0.155);
  const eyeY = fy - w * 0.03;
  const eyeR = w * (who === 'nik' ? 0.058 : who === 'vik' ? 0.052 : 0.04) * (pose === 'shock' ? 1.25 : 1);
  const squeezed = pose === 'ears';
  const lidBase = pose === 'shock' ? 0 : who === 'vik' ? (pose === 'puffed' ? 0.25 : 0.5) : slump ? 0.45 : pose === 'smug' ? 0.4 : 0;
  const lid = Math.min(1, lidBase + (1 - lidBase) * blink);

  const eye = (side: -1 | 1) => {
    const ex = fx + side * eyeDX + look * w * 0.03;
    if (squeezed) {
      // > <  squeezed shut
      const k = eyeR * 1.3;
      return (
        <path
          key={side}
          d={`M ${ex - side * k} ${eyeY - k * 0.8} L ${ex + side * k * 0.4} ${eyeY} L ${ex - side * k} ${eyeY + k * 0.8}`}
          stroke={INK}
          strokeWidth={w * 0.03}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      );
    }
    const big = pose === 'shock' || pose === 'puffed' || who === 'nik';
    const er = eyeR * (side === 1 && who === 'vik' && pose !== 'shock' ? 1 : 1);
    return (
      <g key={side}>
        {pose === 'shock' ? <circle cx={ex} cy={eyeY} r={er * 1.75} fill="#FFF8EC" /> : null}
        <ellipse cx={ex + look * er * 0.3} cy={eyeY} rx={er} ry={er * 1.12} fill={INK} />
        {big ? <circle cx={ex + look * er * 0.3 - er * 0.35} cy={eyeY - er * 0.4} r={er * 0.32} fill="#FFFFFF" /> : null}
        {lid > 0.02 ? (
          <>
            <rect
              x={ex - er * 2}
              y={eyeY - er * 2.2}
              width={er * 4}
              height={er * 1.1 + lid * er * 2.25}
              fill={s.skin}
            />
            <line
              x1={ex - er * 1.25}
              x2={ex + er * 1.25}
              y1={eyeY - er * 1.1 + lid * er * 2.25}
              y2={eyeY - er * 1.1 + lid * er * 2.25 + (slump ? side * er * 0.25 : 0)}
              stroke={INK}
              strokeWidth={w * 0.022}
              strokeLinecap="round"
            />
          </>
        ) : null}
      </g>
    );
  };

  // --- brows ------------------------------------------------------------------
  const brow = (side: -1 | 1) => {
    const bx = fx + side * eyeDX + look * w * 0.03;
    let by = eyeY - w * (pose === 'shock' ? 0.15 : 0.1);
    let ang = 0; // + raises the outer end
    if (pose === 'shock' || pose === 'puffed') ang = 8;
    if (slump) ang = -16;
    if (pose === 'ears') ang = -14;
    if (who === 'vik' && side === 1 && !slump && pose !== 'ears') by -= w * 0.06; // the cocked brow
    if (who === 'vik' && side === -1 && (pose === 'smug' || pose === 'idle' || pose === 'talk')) ang = -8;
    if (pose === 'puffed') by -= w * 0.03;
    const len = w * (who === 'gus' ? 0.085 : 0.07);
    const a = ((side * ang) * Math.PI) / 180;
    const dx = Math.cos(a) * len;
    const dy = -Math.sin(a) * len;
    return (
      <path
        key={`b${side}`}
        d={`M ${bx - dx} ${by + dy * side} Q ${bx} ${by - len * 0.35} ${bx + dx} ${by - dy * side}`}
        fill="none"
        stroke={who === 'gus' ? '#E9E1D2' : INK}
        strokeWidth={w * (who === 'gus' ? 0.045 : 0.028)}
        strokeLinecap="round"
      />
    );
  };

  // --- mouth ------------------------------------------------------------------
  const mx = fx + look * w * 0.04;
  const my = fy + w * (who === 'gus' ? 0.16 : 0.15);
  const mw = w * 0.085;
  const talking = mouth > 0.05;
  let mouthEl: React.ReactNode;
  if (talking) {
    const o = mouth;
    mouthEl = (
      <g>
        <ellipse cx={mx} cy={my + o * mw * 0.2} rx={mw * (0.9 + 0.15 * o)} ry={mw * (0.25 + 0.7 * o)} fill="#5A1F2E" />
        <ellipse cx={mx} cy={my + o * mw * 0.55} rx={mw * 0.55} ry={mw * 0.3 * o} fill="#E07A7A" />
      </g>
    );
  } else if (pose === 'shock') {
    mouthEl = <ellipse cx={mx} cy={my + mw * 0.3} rx={mw * 0.6} ry={mw * 0.95} fill="#5A1F2E" />;
  } else if (pose === 'puffed') {
    mouthEl = <ellipse cx={mx} cy={my} rx={mw * 0.32} ry={mw * 0.28} fill="#7A2A36" />;
  } else if (pose === 'slump') {
    mouthEl = <path d={`M ${mx - mw} ${my + mw * 0.3} Q ${mx} ${my - mw * 0.35} ${mx + mw} ${my + mw * 0.3}`} stroke={INK} strokeWidth={w * 0.026} fill="none" strokeLinecap="round" />;
  } else if (pose === 'ears') {
    mouthEl = (
      <path d={`M ${mx - mw} ${my} L ${mx - mw * 0.5} ${my - mw * 0.25} L ${mx} ${my} L ${mx + mw * 0.5} ${my - mw * 0.25} L ${mx + mw} ${my}`} stroke={INK} strokeWidth={w * 0.024} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    );
  } else if (pose === 'smug' || who === 'vik') {
    mouthEl = <path d={`M ${mx - mw * 0.9} ${my + mw * 0.05} Q ${mx + mw * 0.1} ${my + mw * 0.3} ${mx + mw * 1.05} ${my - mw * 0.35}`} stroke={INK} strokeWidth={w * 0.026} fill="none" strokeLinecap="round" />;
  } else {
    mouthEl = <path d={`M ${mx - mw * 0.8} ${my - mw * 0.1} Q ${mx} ${my + mw * 0.55} ${mx + mw * 0.8} ${my - mw * 0.1}`} stroke={INK} strokeWidth={w * 0.026} fill="none" strokeLinecap="round" />;
  }

  // --- hair / outfit layers ---------------------------------------------------
  const hairBack = (
    <rect x={-r - 2} y={-h - 2} width={w + 4} height={(headY + w * 0.12) - (-h) + 2} fill={who === 'gus' ? s.skin : s.hair} />
  );

  let hairFront: React.ReactNode = null;
  let outfit: React.ReactNode = null;
  if (who === 'nik') {
    hairFront = (
      <g>
        <path d={`M ${-r * 0.9} ${fy - faceR * 0.55} Q ${-r * 0.4} ${fy - faceR * 1.15} ${r * 0.2} ${fy - faceR * 0.75} Q ${r * 0.6} ${fy - faceR * 1.1} ${r * 0.95} ${fy - faceR * 0.5} L ${r} ${-h} L ${-r} ${-h} Z`} fill={s.hair} />
      </g>
    );
    const top = fy + faceR * 0.9;
    outfit = (
      <g>
        <rect x={-w * 0.035} y={top} width={w * 0.07} height={w * 0.55} fill="#E2741C" rx={w * 0.02} />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <circle cx={0} cy={top + w * 0.13 + i * w * 0.15} r={w * 0.028} fill="#FFD36B" />
            <circle cx={-w * 0.008} cy={top + w * 0.12 + i * w * 0.15} r={w * 0.01} fill="#FFF3C4" />
          </g>
        ))}
        <rect x={-r} y={-h * 0.09} width={w} height={h * 0.09} fill="#F3E6CC" />
        <rect x={-r} y={-h * 0.105} width={w} height={h * 0.02} fill="#FFD36B" />
      </g>
    );
  } else if (who === 'vik') {
    hairFront = (
      <g>
        {/* slick swept quiff */}
        <path d={`M ${-r * 1.02} ${fy - faceR * 0.35} Q ${-r * 0.9} ${fy - faceR * 1.2} ${-r * 0.1} ${fy - faceR * 0.95} Q ${r * 0.5} ${fy - faceR * 0.82} ${r * 1.02} ${fy - faceR * 0.45} L ${r} ${-h} L ${-r} ${-h} Z`} fill={s.hair} />
        <path d={`M ${-r * 0.75} ${-h + w * 0.1} Q ${-r * 0.2} ${-h - w * 0.2} ${r * 0.95} ${-h + w * 0.04} Q ${r * 0.2} ${-h + w * 0.02} ${-r * 0.75} ${-h + w * 0.1} Z`} fill={s.hair} />
        <path d={`M ${-r * 0.4} ${-h + w * 0.08} Q ${r * 0.1} ${-h - w * 0.02} ${r * 0.6} ${-h + w * 0.08}`} stroke="#4A3F6A" strokeWidth={w * 0.02} fill="none" strokeLinecap="round" />
      </g>
    );
    const top = fy + faceR * 0.85;
    outfit = (
      <g>
        {/* white shirt V + lapels + tie */}
        <path d={`M ${-w * 0.2} ${top} L 0 ${top + w * 0.75} L ${w * 0.2} ${top} Z`} fill="#F7F3EA" />
        <path d={`M ${-w * 0.05} ${top + w * 0.06} L 0 ${top + w * 0.62} L ${w * 0.05} ${top + w * 0.06} Z`} fill="#E5533D" />
        <path d={`M ${-w * 0.2} ${top} L ${-w * 0.02} ${top + w * 0.78} L ${-w * 0.32} ${top + w * 0.3} Z`} fill="#167A78" />
        <path d={`M ${w * 0.2} ${top} L ${w * 0.02} ${top + w * 0.78} L ${w * 0.32} ${top + w * 0.3} Z`} fill="#167A78" />
        <circle cx={0} cy={top + w * 1.0} r={w * 0.03} fill="#0E5856" />
        <circle cx={0} cy={top + w * 1.25} r={w * 0.03} fill="#0E5856" />
        <rect x={-w * 0.36} y={top + w * 0.95} width={w * 0.16} height={w * 0.035} rx={4} fill="#0E5856" />
        <rect x={-r} y={-h * 0.16} width={w} height={h * 0.16} fill="#2E3A64" />
        <line x1={0} x2={0} y1={-h * 0.16} y2={0} stroke="#22294B" strokeWidth={w * 0.02} />
      </g>
    );
  } else {
    // Gus: bald crown, white side tufts, cloud beard, round specs, brown apron
    const top = fy + faceR * 0.6;
    outfit = (
      <g>
        <path d={`M ${-w * 0.3} ${top + w * 0.15} L ${w * 0.3} ${top + w * 0.15} L ${w * 0.36} ${-h * 0.06} Q 0 ${-h * 0.02} ${-w * 0.36} ${-h * 0.06} Z`} fill="#8E5537" />
        <rect x={-w * 0.3} y={top - w * 0.2} width={w * 0.06} height={w * 0.4} fill="#8E5537" />
        <rect x={w * 0.24} y={top - w * 0.2} width={w * 0.06} height={w * 0.4} fill="#8E5537" />
        <rect x={-w * 0.16} y={top + w * 0.45} width={w * 0.32} height={w * 0.18} rx={w * 0.04} fill="#6E3F27" />
        <rect x={-r} y={-h * 0.06} width={w} height={h * 0.06} fill="#5A3624" />
      </g>
    );
  }

  const beard =
    who === 'gus' ? (
      <g fill={s.hair}>
        {[
          [-0.26, 0.12, 0.13], [0.26, 0.12, 0.13], [-0.2, 0.25, 0.14], [0.2, 0.25, 0.14], [0, 0.3, 0.17],
          [-0.1, 0.42, 0.13], [0.1, 0.42, 0.13], [0, 0.52, 0.1], [-0.3, 0.0, 0.08], [0.3, 0.0, 0.08],
        ].map(([bx, by, br], i) => (
          <circle key={i} cx={fx * 0.6 + bx * w * 0.88} cy={fy + by * w * 0.88} r={br * w * 0.86} />
        ))}
        {/* moustache */}
        <ellipse cx={mx - w * 0.07} cy={my - w * 0.045} rx={w * 0.085} ry={w * 0.045} />
        <ellipse cx={mx + w * 0.07} cy={my - w * 0.045} rx={w * 0.085} ry={w * 0.045} />
        {/* side tufts */}
        <circle cx={-r * 0.92} cy={fy - w * 0.12} r={w * 0.09} />
        <circle cx={r * 0.92} cy={fy - w * 0.12} r={w * 0.09} />
        <circle cx={-r * 0.85} cy={fy - w * 0.22} r={w * 0.07} />
        <circle cx={r * 0.85} cy={fy - w * 0.22} r={w * 0.07} />
      </g>
    ) : null;

  const specs =
    who === 'gus' ? (
      <g stroke="#7A5A2E" strokeWidth={w * 0.018} fill="#FFFFFF" fillOpacity={0.18}>
        <circle cx={fx - eyeDX} cy={eyeY} r={w * 0.085} />
        <circle cx={fx + eyeDX} cy={eyeY} r={w * 0.085} />
        <path d={`M ${fx - eyeDX + w * 0.085} ${eyeY} Q ${fx} ${eyeY - w * 0.04} ${fx + eyeDX - w * 0.085} ${eyeY}`} fill="none" />
      </g>
    ) : null;

  // cheeks (puff grows them)
  const cheekR = w * (0.06 + 0.07 * pf);
  const cheeks = (
    <g fill="#E8746A" opacity={0.35 + 0.25 * pf}>
      <ellipse cx={fx - w * 0.22 - pf * w * 0.04} cy={fy + w * 0.08} rx={cheekR} ry={cheekR * 0.8} />
      <ellipse cx={fx + w * 0.22 + pf * w * 0.04} cy={fy + w * 0.08} rx={cheekR} ry={cheekR * 0.8} />
    </g>
  );
  const puffBulge =
    pf > 0.01 ? (
      <g fill={s.skin}>
        <circle cx={fx - faceR * 0.62} cy={fy + faceR * 0.3} r={faceR * (0.3 + 0.22 * pf)} />
        <circle cx={fx + faceR * 0.62} cy={fy + faceR * 0.3} r={faceR * (0.3 + 0.22 * pf)} />
      </g>
    ) : null;

  // --- hands layer --------------------------------------------------------------
  const hr = w * (who === 'vik' ? 0.16 : 0.15);
  const pop = handsPop;
  const hs = (k: number) => Math.max(0, k);
  let handsEl: React.ReactNode = null;
  if (hand !== 'none' && pop > 0.01) {
    const P = (x: number, y: number, rot: number, flip?: boolean, key?: string) => (
      <g key={key} transform={`translate(${x} ${y}) scale(${hs(pop)})`}>
        <Mitten x={0} y={0} r={hr} rot={rot} skin={s.skin} shade={s.skinShade} flip={flip} />
      </g>
    );
    if (hand === 'ears') {
      handsEl = <>{P(-r * 0.98, fy - w * 0.02, -15, false, 'l')}{P(r * 0.98, fy - w * 0.02, 15, true, 'r')}</>;
    } else if (hand === 'balloon') {
      handsEl = <>{P(fx - w * 0.13, my + w * 0.16, 30, false, 'l')}{P(fx + w * 0.13, my + w * 0.16, -30, true, 'r')}</>;
    } else if (hand === 'nose') {
      handsEl = <>{P(fx + w * 0.02, fy + w * 0.03, -10, true, 'n')}</>;
    } else if (hand === 'point') {
      handsEl = <>{P(r * 1.1, fy + w * 0.55, -30, true, 'p')}</>;
    } else if (hand === 'tongs') {
      handsEl = (
        <g>
          <g transform={`translate(${r * 1.05} ${fy + w * 0.85}) scale(${hs(pop)})`}>
            <path d={`M 0 0 L ${w * 0.75} ${-w * 0.25}`} stroke="#C9CED6" strokeWidth={w * 0.045} strokeLinecap="round" />
            <path d={`M 0 ${w * 0.04} L ${w * 0.75} ${-w * 0.13}`} stroke="#9EA6B3" strokeWidth={w * 0.045} strokeLinecap="round" />
            <Mitten x={0} y={0} r={hr} rot={-20} skin={s.skin} shade={s.skinShade} flip />
          </g>
        </g>
      );
    }
  }

  const sq = slump ? 0.9 : 1;
  const totalSy = squash * sq;
  const totalSx = sx * (slump ? 1.05 : 1);

  return (
    <g transform={`rotate(${tilt + (slump ? 4 : 0)}) scale(${totalSx} ${totalSy})`}>
      <defs>
        <clipPath id={`cap${id}`}>
          <rect x={-r} y={-h} width={w} height={h} rx={r} ry={r} />
        </clipPath>
        <clipPath id={`face${id}`}>
          <circle cx={fx} cy={fy} r={faceR} />
        </clipPath>
        <filter id={`grain${id}`} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={who.length * 7} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.11  0 0 0 0 0.09  0 0 0 0 0.22  0 0 0 0.55 -0.12" result="g" />
          <feComposite in="g" in2="SourceAlpha" operator="in" result="gi" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="gi" />
          </feMerge>
        </filter>
        <filter id={`drop${id}`} x="-40%" y="-20%" width="180%" height="140%">
          <feDropShadow dx={w * 0.06} dy={w * 0.05} stdDeviation={w * 0.05} floodColor={SHADE} floodOpacity={0.35} />
        </filter>
      </defs>
      {shadow ? <ellipse cx={w * 0.12} cy={0} rx={w * 0.7} ry={w * 0.13} fill={SHADE} opacity={0.28} /> : null}
      <g filter={`url(#drop${id})`}>
        <g filter={`url(#grain${id})`}>
          <g clipPath={`url(#cap${id})`}>
            <rect x={-r} y={-h} width={w} height={h} fill={s.cloth} />
            {hairBack}
            {outfit}
            {/* 2-tone shading: indigo shade on the right, warm rim on the left */}
            <ellipse cx={r * 1.25} cy={-h * 0.5} rx={w * 0.55} ry={h * 0.75} fill={SHADE} opacity={0.2} />
            <ellipse cx={-r * 1.15} cy={-h * 0.55} rx={w * 0.25} ry={h * 0.7} fill="#FFE2A8" opacity={0.16} />
          </g>
          {who === 'gus' ? (
            <>
              <ellipse cx={-r * 0.35} cy={-h + w * 0.14} rx={w * 0.16} ry={w * 0.07} fill="#FFE9CF" opacity={0.45} transform={`rotate(-20 ${-r * 0.35} ${-h + w * 0.14})`} />
              <circle cx={-r * 0.92} cy={fy - w * 0.12} r={w * 0.09} fill={s.hair} />
              <circle cx={r * 0.92} cy={fy - w * 0.12} r={w * 0.09} fill={s.hair} />
            </>
          ) : null}
          <circle cx={fx} cy={fy} r={faceR} fill={s.skin} />
          <g clipPath={`url(#face${id})`}>
            <circle cx={fx + faceR * 0.75} cy={fy + faceR * 0.2} r={faceR * 0.85} fill={s.skinShade} opacity={0.3} />
          </g>
          {who !== 'gus' ? <g clipPath={`url(#cap${id})`}>{hairFront}</g> : null}
          {who === 'nik' ? <path d={`M ${-w * 0.02} ${-h + 6} C ${w * 0.02} ${-h - w * 0.2} ${w * 0.2} ${-h - w * 0.16} ${w * 0.14} ${-h - w * 0.04}`} stroke={s.hair} strokeWidth={w * 0.055} fill="none" strokeLinecap="round" /> : null}
          {puffBulge}
          {cheeks}
          {eye(-1)}
          {eye(1)}
          {beard}
          {specs}
          {brow(-1)}
          {brow(1)}
          {mouthEl}
          {handsEl}
        </g>
      </g>
    </g>
  );
};
