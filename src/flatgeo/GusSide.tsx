// Gus seen from the SIDE (opt-in through GusSideCtx). The front face cannot be turned past ~60 deg: beard, tufts and helmet
// are drawn symmetric and slide off the skull. Past SIDE_AT the head, helmet and plate switch to these real profiles.
// All art faces +x; the caller mirrors it for a character that faces left. Units: R = SPEC.gus.headR.
import React from 'react';
import {P, circleD, ellipseD, mix, rrectD} from './style';

export const GusSideCtx = React.createContext(false);
export const SIDE_AT = 0.75; // radians (~43 deg); between 0.6 and 0.75 avoid holding a pose
export const isSide = (th: number) => Math.abs(th) > SIDE_AT && Math.cos(th) > -0.35;
const SH = '#2B2244';

export const GusSideHead: React.FC<{R: number; skin: string; beard: string; specs: string; cheek: string; lid: number; eyes: string; look: P; brow: number; tilt: number; mouth: React.ReactNode}> = ({R, skin, beard, specs, cheek, lid, eyes, look, brow, tilt, mouth}) => {
  const dk = mix(skin, SH, 0.16), bd = mix(beard, SH, 0.13);
  const blob = (l: number[][], c: string, dx = 0, dy = 0) => l.map(([x, y, r], i) => <path key={i} d={circleD((x + dx) * R, (y + dy) * R, r * R)} fill={c} />);
  // one beard: sideburn in front of the ear -> along the jaw -> chin, hanging forward and tapering
  const BEARD = [[0.02, 0.34, 0.17], [0.1, 0.56, 0.22], [0.3, 0.72, 0.25], [0.55, 0.8, 0.26], [0.76, 0.74, 0.19], [0.44, 1.0, 0.26], [0.68, 1.02, 0.22], [0.5, 1.25, 0.22], [0.66, 1.28, 0.17], [0.56, 1.46, 0.16], [0.6, 1.62, 0.1]];
  const TUFT = [[-0.52, 0.02, 0.24], [-0.7, 0.2, 0.2], [-0.42, 0.28, 0.21], [-0.62, 0.42, 0.17], [-0.36, -0.18, 0.17]];
  const ex = 0.56, ey = -0.08, shut = eyes === 'shut' || lid > 0.9;
  return (
    <g>
      {/* skull, brow ridge, nose, upper lip and jaw in one outline */}
      <path d={`M ${-R * 0.95} ${R * 0.02} C ${-R * 1.0} ${-R * 0.72} ${-R * 0.5} ${-R * 1.0} ${R * 0.02} ${-R * 0.98} C ${R * 0.5} ${-R * 0.97} ${R * 0.84} ${-R * 0.68} ${R * 0.88} ${-R * 0.34} Q ${R * 0.88} ${-R * 0.16} ${R * 0.9} ${-R * 0.06} Q ${R * 1.27} ${R * 0.06} ${R * 1.24} ${R * 0.21} Q ${R * 1.18} ${R * 0.33} ${R * 0.9} ${R * 0.28} L ${R * 0.88} ${R * 0.62} Q ${R * 0.7} ${R * 0.92} ${R * 0.2} ${R * 0.94} C ${-R * 0.5} ${R * 0.94} ${-R * 0.92} ${R * 0.6} ${-R * 0.95} ${R * 0.02} Z`} fill={skin} />
      <path d={ellipseD(R * 1.03, R * 0.24, R * 0.1, R * 0.045)} fill={dk} />
      <path d={ellipseD(R * 0.4, R * 0.32, R * 0.19, R * 0.12)} fill={cheek} opacity={0.4} />
      {/* eye: a narrow oval close to the front of the face */}
      {eyes === 'squeeze' ? <path d={`M ${R * 0.42} ${-R * 0.24} L ${R * 0.68} ${-R * 0.08} L ${R * 0.42} ${R * 0.08}`} stroke={SH} strokeWidth={R * 0.075} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : shut ? (
        <path d={`M ${R * 0.4} ${-R * 0.04} Q ${R * 0.56} ${R * 0.08} ${R * 0.7} ${-R * 0.04}`} stroke={SH} strokeWidth={R * 0.06} fill="none" strokeLinecap="round" />
      ) : (
        <g>
          <path d={ellipseD(R * ex, R * ey, R * 0.18, R * 0.25)} fill="#FFFFFF" />
          <path d={ellipseD(R * (ex + 0.07 + 0.03 * Math.abs(look[0])), R * (ey + look[1] * 0.08), R * 0.1, R * 0.14)} fill={SH} />
          <circle cx={R * (ex + 0.04)} cy={R * (ey - 0.06 + look[1] * 0.08)} r={R * 0.04} fill="#FFFFFF" />
          {lid > 0.02 ? <path d={rrectD(R * (ex - 0.2), R * (ey - 0.27), R * 0.4, R * 0.5 * lid, 2)} fill={dk} /> : null}
        </g>
      )}
      <path d={`M ${R * (ex + 0.24)} ${-R * 0.1} L ${-R * 0.2} ${-R * 0.02}`} stroke={specs} strokeWidth={R * 0.045} />
      <path d={ellipseD(R * (ex + 0.05), R * ey, R * 0.22, R * 0.3)} fill="#FFFFFF" fillOpacity={0.14} stroke={specs} strokeWidth={R * 0.045} />
      <g transform={`translate(${R * 0.64} ${-R * (0.5 + brow)}) rotate(${tilt})`}><path d={rrectD(-R * 0.2, -R * 0.07, R * 0.4, R * 0.14, R * 0.07)} fill={beard} /></g>
      {blob(TUFT, bd, 0.02, 0.05)}{blob(TUFT, beard)}
      {/* ear sits on the jaw line, half way back */}
      <path d={ellipseD(-R * 0.14, R * 0.1, R * 0.16, R * 0.2)} fill={skin} />
      <path d={`M ${-R * 0.2} ${R * 0.0} Q ${-R * 0.02} ${R * 0.02} ${-R * 0.12} ${R * 0.2}`} stroke={dk} strokeWidth={R * 0.05} fill="none" strokeLinecap="round" />
      {blob(BEARD, bd, 0.03, 0.06)}{blob(BEARD, beard)}
      <g transform={`translate(${R * 0.76} ${R * 0.54}) scale(0.55 0.8)`}>{mouth}</g>
      <path d={`M ${R * 0.44} ${R * 0.5} Q ${R * 0.6} ${R * 0.28} ${R * 0.98} ${R * 0.32} Q ${R * 1.06} ${R * 0.46} ${R * 0.84} ${R * 0.48} Q ${R * 0.62} ${R * 0.46} ${R * 0.44} ${R * 0.5} Z`} fill={beard} />
    </g>
  );
};
