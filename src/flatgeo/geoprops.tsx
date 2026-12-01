// Flat-geometric props: no outlines, one gradient per shape, rim light, soft contact shadow.
import React from 'react';
import {ContactShadow, SHADOW, Shape, circleD, ellipseD, limbD, mix, rrectD} from './style';

const C = {
  wood: '#B5753F', woodDark: '#8E5735', metal: '#455A82', metalDark: '#2F3F5E', steel: '#C9CED6',
  chip: '#F5C33B', chipRed: '#E5533D', orange: '#F5992E', napkin: '#FFF9EF',
};

export const GeoBalloon: React.FC<{r: number}> = ({r}) => (
  <g>
    <path d={`M 0 0 L ${-r * 0.13} ${r * 0.16} L ${r * 0.13} ${r * 0.16} Z`} fill={mix(C.orange, SHADOW, 0.25)} />
    <Shape d={ellipseD(0, -r * 1.05, r * 0.9, r * 1.08)} c={C.orange} rim={3} />
    <path d={ellipseD(r * 0.3, -r * 0.9, r * 0.55, r * 0.85)} fill={SHADOW} opacity={0.1} />
  </g>
);

export const GeoTable: React.FC = () => (
  <g>
    <ContactShadow rx={330} ry={30} o={0.26} />
    <Shape d={rrectD(-270, -98, 540, 16, 8)} c={C.woodDark} rim={0} />
    {[-200, 200].map((x) => (
      <g key={x}>
        <Shape d={limbD([x - 52, 0], [x - 26, -75], [x, -152], 18, 16)} c={C.woodDark} rim={0} />
        <Shape d={limbD([x + 52, 0], [x + 26, -75], [x, -152], 18, 16)} c={C.wood} rim={0} />
      </g>
    ))}
    <Shape d={rrectD(-295, -172, 590, 26, 10)} c={C.wood} rim={3} />
    <path d={rrectD(-295, -150, 590, 6, 3)} fill={SHADOW} opacity={0.14} />
    <Shape d={rrectD(-305, -76, 610, 18, 8)} c={C.wood} rim={2} />
  </g>
);

export const GeoSnacks: React.FC = () => (
  <g>
    <g transform="translate(-185 0)">
      {[[-26, -44, 16], [-6, -52, 17], [16, -46, 16], [30, -36, 13], [-36, -32, 13], [0, -36, 18]].map(([x, y, r], i) => (
        <path key={i} d={circleD(x, y, r)} fill={i % 2 ? '#FFF1C9' : '#FBE29A'} />
      ))}
      <Shape d="M -52 -30 L 52 -30 L 36 0 L -36 0 Z" c="#1F938F" rim={2} />
    </g>
    <g transform="translate(150 0)">
      <path d={ellipseD(0, -4, 70, 10)} fill="#F7F1E4" />
      <Shape d="M -50 -8 L -20 -58 L 8 -8 Z" c="#F5C33B" rim={2} />
      <Shape d="M -6 -8 L 24 -52 L 50 -8 Z" c={C.orange} rim={2} />
    </g>
    <g transform="translate(258 0)">
      <Shape d="M -18 -62 L 18 -62 L 13 0 L -13 0 Z" c={C.chipRed} rim={2} />
      <path d={rrectD(-20, -66, 40, 8, 4)} fill="#FFF3DA" />
    </g>
  </g>
);

// sealed chip bag; swell 0..1 bulges the belly more than the crimped ends (non-uniform)
export const GeoChipBag: React.FC<{swell: number; wobble?: number}> = ({swell, wobble = 0}) => {
  const w = 90, h = 118, b = swell;
  const mid = w / 2 + 20 * b;
  const top = -h - 8 * b;
  return (
    <g transform={`rotate(${wobble}) scale(${1 + 0.12 * b} ${1 + 0.22 * b})`}>
      <ContactShadow rx={60} ry={8} o={0.25} />
      <Shape d={`M ${-w / 2} -6 C ${-mid} ${-h * 0.22} ${-mid} ${-h * 0.78} ${-w / 2} ${top + 12} L ${w / 2} ${top + 12} C ${mid} ${-h * 0.78} ${mid} ${-h * 0.22} ${w / 2} -6 Z`} c={C.chip} rim={3} />
      <path d={ellipseD(-mid * 0.42, -h * 0.58, 7 + 5 * b, h * 0.24)} fill="#FFF6CF" opacity={0.55} />
      <path d={rrectD(-w / 2 - 2, top, w + 4, 16, 6)} fill={C.chipRed} />
      <path d={rrectD(-w / 2 - 2, -16, w + 4, 14, 6)} fill={C.chipRed} />
      {Array.from({length: 8}).map((_, i) => <path key={i} d={circleD(-w / 2 + 4 + i * ((w - 8) / 7), top + 2, 3)} fill={mix(C.chipRed, SHADOW, 0.25)} />)}
      <path d={ellipseD(0, -h * 0.5, 30 + 10 * b, 22 + 5 * b)} fill={C.chipRed} />
      <path d={ellipseD(0, -h * 0.5, 16 + 6 * b, 9 + 2 * b)} fill="#FFE07A" />
    </g>
  );
};

export const GeoNapkin: React.FC<{c?: string}> = ({c = C.napkin}) => (
  <g>
    <path d={rrectD(-26, -20, 52, 40, 6)} fill={c} />
    <path d="M -26 20 L 26 -20 L 26 20 Z" fill={SHADOW} opacity={0.06} />
  </g>
);
export const GeoLeaf: React.FC<{c?: string}> = ({c = '#E89A2E'}) => (
  <g>
    <path d="M -28 0 Q 0 -24 28 0 Q 0 24 -28 0 Z" fill={c} />
    <path d="M -28 0 Q 0 24 28 0 Z" fill={SHADOW} opacity={0.12} />
  </g>
);

export const GeoGrill: React.FC<{t: number}> = ({t}) => {
  const fl = (i: number) => 0.8 + 0.2 * Math.sin(t * 22 + i * 1.7);
  return (
    <g>
      <ContactShadow rx={220} ry={26} o={0.28} />
      {/* open lid behind */}
      <Shape d="M -165 -228 L -165 -350 Q 0 -420 165 -350 L 165 -228 Z" c={C.metalDark} rim={3} />
      <path d={rrectD(-44, -396, 88, 16, 8)} fill={C.steel} />
      {/* cart + wheels */}
      <Shape d={rrectD(-150, -90, 16, 90, 6)} c={C.metalDark} rim={0} />
      <Shape d={rrectD(134, -90, 16, 90, 6)} c={C.metalDark} rim={0} />
      <Shape d={rrectD(-150, -100, 300, 16, 6)} c={C.metal} rim={0} />
      <path d={circleD(-140, -6, 11)} fill={mix(C.metalDark, SHADOW, 0.4)} />
      <path d={circleD(140, -6, 11)} fill={mix(C.metalDark, SHADOW, 0.4)} />
      {/* side shelves */}
      <Shape d={rrectD(160, -232, 120, 16, 7)} c={C.wood} rim={2} />
      <Shape d={rrectD(-280, -232, 120, 16, 7)} c={C.wood} rim={2} />
      {/* firebox */}
      <Shape d="M -175 -232 L 175 -232 L 152 -104 L -152 -104 Z" c={C.metal} rim={3} />
      {[-90, -30, 30, 90].map((x) => (
        <g key={x}>
          <path d={circleD(x, -146, 12)} fill="#E8EBF0" />
          <path d={rrectD(x - 2, -156, 4, 10, 2)} fill={C.metalDark} />
        </g>
      ))}
      {/* blue gas flames under the grate */}
      {[-140, -100, -60, -20, 20, 60, 100, 140].map((x, i) => (
        <path key={x} d={`M ${x - 11} -232 Q ${x} ${-232 - 28 * fl(i)} ${x + 11} -232 Z`} fill={i % 2 ? '#5AA8FF' : '#8FCBFF'} />
      ))}
      <path d={rrectD(-178, -240, 356, 10, 5)} fill={C.metalDark} />
    </g>
  );
};

// sausages on the grate (origin = grate top centre); flip: index + 0..1 arc progress
export const GeoSausages: React.FC<{t: number; flip?: {i: number; k: number}}> = ({t, flip}) => (
  <g>
    {[-115, -40, 35, 110].map((x, i) => {
      const j = Math.sin(t * 9 + i * 2.1) * 1.5;
      let y = -14 + j;
      let rot = (i % 2 ? 4 : -3) + j;
      if (flip && flip.i === i && flip.k > 0 && flip.k < 1) {
        y -= Math.sin(Math.PI * flip.k) * 120;
        rot += flip.k * 180;
      }
      return (
        <g key={x} transform={`translate(${x} ${y}) rotate(${rot})`}>
          <Shape d={rrectD(-34, -14, 68, 28, 14)} c="#B5503A" rim={2} />
          {[-14, 2, 18].map((g) => <path key={g} d={rrectD(g - 2, -12, 4, 24, 2)} fill="#7A2E22" opacity={0.8} transform={`rotate(20 ${g} 0)`} />)}
        </g>
      );
    })}
  </g>
);

export const GeoSmoke: React.FC<{t: number; n?: number}> = ({t, n = 4}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const k = (t * 0.5 + i / n) % 1;
      return <circle key={i} cx={Math.sin(k * 6 + i) * 30 + (i - n / 2) * 32} cy={-k * 280} r={20 + 34 * k} fill="#FFF6E4" opacity={0.2 * (1 - k)} filter="url(#fgBlur)" />;
    })}
  </g>
);

// tongs in hand-local space (pointing along +y)
export const GeoTongs: React.FC = () => (
  <g>
    <Shape d={limbD([-4, -4], [-6, 60], [-12, 120], 9, 6)} c={C.steel} rim={1} />
    <Shape d={limbD([4, -4], [8, 60], [14, 120], 9, 6)} c={C.steel} rim={1} />
  </g>
);

// "pop" burst: flat rays + dots (k 0..1); dir = outward angle (rad)
export const PopBurst: React.FC<{k: number; dir: number; r?: number}> = ({k, dir, r = 110}) => {
  if (k <= 0 || k >= 1) return null;
  const out = 1 - Math.pow(1 - k, 3);
  const fade = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1;
  return (
    <g opacity={fade}>
      {[-0.7, -0.35, 0, 0.35, 0.7].map((da, i) => {
        const a = dir + da;
        const d0 = r * (0.2 + 0.5 * out);
        const d1 = d0 + r * 0.35 * (1 - k * 0.6);
        return (
          <path key={i} d={limbD([Math.cos(a) * d0, Math.sin(a) * d0], [Math.cos(a) * (d0 + d1) / 2, Math.sin(a) * (d0 + d1) / 2], [Math.cos(a) * d1, Math.sin(a) * d1], 14, 4)} fill={i % 2 ? '#FFD36B' : '#FFF6D8'} />
        );
      })}
      {[-0.5, 0.5].map((da, i) => <circle key={i} cx={Math.cos(dir + da) * r * out * 1.1} cy={Math.sin(dir + da) * r * out * 1.1} r={9 * (1 - k)} fill="#F2A33A" />)}
    </g>
  );
};
