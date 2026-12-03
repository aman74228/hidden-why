// v3 explanation props, built in the world: gas balloons, brass pressure gauge, mountain + altitude
// ruler + a tower of Viks. Flat-geometric (no outlines), lit by the rig like everything else.
import React from 'react';
import {FONT} from '../theme';
import {mix, rrectD, ellipseD, circleD} from '../flatgeo/style';
import {BALLOONS, BALLOON_R, BT, M_PX, MOUNT_HALF, SUMMIT, TABLE_TIE, balloonPos, o2Pop, o2Squash} from './scenes/beats08';

const SHADE = '#24205A';

// ---------- gas balloon (origin = knot, balloon above) ----------
export const GasBalloon: React.FC<{gas: string; c: string; r: number; sq?: [number, number]}> = ({gas, c, r, sq = [1, 1]}) => (
  <g transform={`scale(${sq[0]} ${sq[1]})`}>
    <path d={`M ${-r * 0.12} 0 L ${r * 0.12} 0 L 0 ${-r * 0.16} Z`} fill={mix(c, SHADE, 0.25)} />
    <g transform={`translate(0 ${-r * 1.15})`}>
      <path d={ellipseD(0, 0, r * 0.92, r * 1.06)} fill={c} />
      <path d={ellipseD(r * 0.28, r * 0.18, r * 0.62, r * 0.86)} fill={SHADE} opacity={0.14} />
      <path d={ellipseD(-r * 0.36, -r * 0.48, r * 0.13, r * 0.22)} fill="#FFFFFF" opacity={0.55} transform={`rotate(24 ${-r * 0.36} ${-r * 0.48})`} />
      <text x={0} y={r * 0.2} textAnchor="middle" fontSize={r * 0.62} fontWeight={800} fill={gas === 'O2' ? '#FFFFFF' : '#2B3A66'} style={{fontFamily: FONT}}>
        {gas[0]}
        <tspan fontSize={r * 0.38} dy={r * 0.1}>{gas.slice(1)}</tspan>
      </text>
    </g>
  </g>
);

// the five balloons tied to the table (drawn in the table plane's world coordinates)
export const TableBalloons: React.FC<{t: number}> = ({t}) => {
  const r = BALLOON_R;
  return (
    <g>
      {BALLOONS.map((b, i) => {
        const p = balloonPos(i, t);
        const tieX = -640 + (i - 2) * 70;
        const isO2 = b.gas === 'O2';
        if (isO2 && t >= BT.vanishes) {
          // the burst: shreds fly out and spin, the string drops
          const k = Math.min(1, o2Pop(t));
          if (k >= 1) return null;
          const out = 1 - Math.pow(1 - k, 3);
          const cy = p.y - r * 1.15;
          return (
            <g key={i} opacity={1 - Math.max(0, (k - 0.6) / 0.4)}>
              {Array.from({length: 9}).map((_, j) => {
                const a = (j / 9) * Math.PI * 2 + 0.4;
                const d = r * (0.5 + 2.4 * out);
                const g = 120 * k * k; // gravity
                return (
                  <path key={j} d="M -10 -6 L 12 -3 L 2 9 Z" fill={j % 2 ? b.c : mix(b.c, SHADE, 0.2)}
                    transform={`translate(${p.x + Math.cos(a) * d} ${cy + Math.sin(a) * d + g}) rotate(${k * 540 * (j % 2 ? 1 : -1)}) scale(${2.4 - k * 1.2})`} />
                );
              })}
              {Array.from({length: 8}).map((_, j) => {
                const a = (j / 8) * Math.PI * 2;
                const d0 = r * (0.8 + 1.2 * out);
                return <path key={`s${j}`} d={`M ${p.x + Math.cos(a) * d0} ${cy + Math.sin(a) * d0} L ${p.x + Math.cos(a) * (d0 + 60 * (1 - k))} ${cy + Math.sin(a) * (d0 + 60 * (1 - k))}`} stroke="#FFF3C4" strokeWidth={10} strokeLinecap="round" />;
              })}
              <path d={`M ${tieX} ${TABLE_TIE.y} Q ${tieX + 10} ${(TABLE_TIE.y + p.y + 200 * k) / 2} ${p.x} ${p.y + 260 * k * k}`} stroke="#FFF1D8" strokeWidth={2.4} fill="none" />
            </g>
          );
        }
        const sq = isO2 ? o2Squash(t) : ([1, 1] as [number, number]);
        return (
          <g key={i}>
            <path d={`M ${tieX} ${TABLE_TIE.y} Q ${tieX + (p.x - tieX) * 0.2 + 12 * Math.sin(t * 1.3 + i)} ${(TABLE_TIE.y + p.y) / 2} ${p.x} ${p.y}`} stroke="#FFF1D8" strokeWidth={2.4} fill="none" />
            <g transform={`translate(${p.x} ${p.y}) rotate(${p.rot})`}>
              <GasBalloon gas={b.gas} c={b.c} r={r} sq={sq} />
            </g>
          </g>
        );
      })}
    </g>
  );
};

// ---------- brass pressure gauge (origin = dial centre), value in % ----------
export const Gauge: React.FC<{value: number; r?: number}> = ({value, r = 120}) => {
  const a0 = -220, a1 = 40; // dial sweep in degrees (0 % → 100 %)
  const ang = (v: number) => ((a0 + (a1 - a0) * (v / 100)) * Math.PI) / 180;
  const pt = (v: number, rr: number) => [Math.cos(ang(v)) * rr, Math.sin(ang(v)) * rr];
  const needle = ang(Math.max(0, Math.min(110, value)));
  const base = Math.floor(value);
  const f = value - base;
  return (
    <g>
      <defs>
        <radialGradient id="cineBrass" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#FFE7A0" />
          <stop offset="0.45" stopColor="#D9A441" />
          <stop offset="1" stopColor="#8A5A1C" />
        </radialGradient>
        <radialGradient id="cineDial" cx="0.45" cy="0.4" r="0.75">
          <stop offset="0" stopColor="#FFFDF4" />
          <stop offset="1" stopColor="#EADFC6" />
        </radialGradient>
      </defs>
      {/* mount bracket on the post */}
      <path d={rrectD(-r * 0.32, r * 0.75, r * 0.64, r * 0.5, 10)} fill="#8A5A1C" />
      <circle r={r * 1.12} fill="url(#cineBrass)" />
      <circle r={r * 0.98} fill="#7A4E18" opacity={0.6} />
      <circle r={r * 0.94} fill="url(#cineDial)" />
      {/* red zone: below 85 % */}
      <path d={`M ${pt(60, r * 0.8)[0]} ${pt(60, r * 0.8)[1]} A ${r * 0.8} ${r * 0.8} 0 0 1 ${pt(85, r * 0.8)[0]} ${pt(85, r * 0.8)[1]}`} stroke="#E5533D" strokeWidth={r * 0.08} fill="none" opacity={0.85} />
      {Array.from({length: 21}).map((_, i) => {
        const v = i * 5;
        const [x0, y0] = pt(v, r * (i % 2 ? 0.76 : 0.7));
        const [x1, y1] = pt(v, r * 0.85);
        return <path key={i} d={`M ${x0} ${y0} L ${x1} ${y1}`} stroke="#2B2550" strokeWidth={i % 2 ? r * 0.014 : r * 0.028} strokeLinecap="round" />;
      })}
      {[0, 25, 50, 75, 100].map((v) => {
        const [x, y] = pt(v, r * 0.55);
        return <text key={v} x={x} y={y + r * 0.06} textAnchor="middle" fontSize={r * 0.15} fontWeight={800} fill="#2B2550" style={{fontFamily: FONT}}>{v}</text>;
      })}
      <text x={0} y={-r * 0.3} textAnchor="middle" fontSize={r * 0.12} fontWeight={800} fill="#6B5A3A" letterSpacing={r * 0.01} style={{fontFamily: FONT}}>AIR PRESSURE</text>
      {/* rolling digits window */}
      <path d={rrectD(-r * 0.42, r * 0.44, r * 0.84, r * 0.38, r * 0.08)} fill="#1E1A3C" />
      <clipPath id="cineDigits"><path d={rrectD(-r * 0.4, r * 0.46, r * 0.8, r * 0.34, r * 0.07)} /></clipPath>
      <g clipPath="url(#cineDigits)">
        {[base + 2, base + 1, base, base - 1].map((v) => (
          <text key={v} x={0} y={r * 0.72 + (base - v + f) * r * 0.34} textAnchor="middle" fontSize={r * 0.27} fontWeight={800} fill={v <= 85 ? '#FF8A70' : '#FFF3C4'} style={{fontFamily: FONT}}>{v}%</text>
        ))}
      </g>
      {/* needle */}
      <g transform={`rotate(${(needle * 180) / Math.PI})`}>
        <path d={`M ${-r * 0.16} ${-r * 0.03} L ${r * 0.78} 0 L ${-r * 0.16} ${r * 0.03} Z`} fill="#C8382A" />
      </g>
      <circle r={r * 0.08} fill="#8A5A1C" />
      <circle r={r * 0.04} fill="#FFE7A0" />
      {/* glass reflection */}
      <path d={`M ${-r * 0.7} ${-r * 0.35} Q ${-r * 0.3} ${-r * 0.85} ${r * 0.35} ${-r * 0.75} Q ${-r * 0.25} ${-r * 0.62} ${-r * 0.7} ${-r * 0.35} Z`} fill="#FFFFFF" opacity={0.28} />
    </g>
  );
};

// ---------- mountain world (all on one plane; world units = px at 283.8 px per metre) ----------
export const MountainBody: React.FC = () => {
  const h = -SUMMIT.y;
  const x0 = SUMMIT.x - MOUNT_HALF, x1 = SUMMIT.x + MOUNT_HALF;
  const snow = 0.16;
  return (
    <g>
      <path d={`M ${x0} 0 L ${SUMMIT.x} ${SUMMIT.y} L ${x1} 0 Z`} fill="#6E78AE" />
      {/* shade side */}
      <path d={`M ${SUMMIT.x} ${SUMMIT.y} L ${x1} 0 L ${SUMMIT.x + MOUNT_HALF * 0.15} 0 Z`} fill="#4A4F8E" opacity={0.45} />
      {/* snow cap with a ragged edge */}
      <path
        d={`M ${SUMMIT.x - MOUNT_HALF * snow} ${SUMMIT.y + h * snow} L ${SUMMIT.x} ${SUMMIT.y} L ${SUMMIT.x + MOUNT_HALF * snow} ${SUMMIT.y + h * snow}
            L ${SUMMIT.x + MOUNT_HALF * snow * 0.6} ${SUMMIT.y + h * snow * 0.82} L ${SUMMIT.x + MOUNT_HALF * snow * 0.3} ${SUMMIT.y + h * snow * 0.95}
            L ${SUMMIT.x} ${SUMMIT.y + h * snow * 0.78} L ${SUMMIT.x - MOUNT_HALF * snow * 0.35} ${SUMMIT.y + h * snow * 0.96} L ${SUMMIT.x - MOUNT_HALF * snow * 0.65} ${SUMMIT.y + h * snow * 0.8} Z`}
        fill="#F6F1E8"
      />
      <path d={`M ${SUMMIT.x} ${SUMMIT.y} L ${SUMMIT.x + MOUNT_HALF * snow} ${SUMMIT.y + h * snow} L ${SUMMIT.x + MOUNT_HALF * snow * 0.3} ${SUMMIT.y + h * snow * 0.95} L ${SUMMIT.x} ${SUMMIT.y + h * snow * 0.78} Z`} fill="#C9CBE6" opacity={0.6} />
      {/* a broad snowy summit ridge with gentler slopes (only reads when the camera is near) */}
      {(() => {
        const k = h / MOUNT_HALF; // main slope
        const X = SUMMIT.x, Y = SUMMIT.y;
        const ridge = `M ${X - 12000} ${Y + 12000 * k * 0.97} L ${X - 4200} ${Y + 2000} Q ${X - 2200} ${Y + 900} ${X - 700} ${Y + 230} L ${X} ${Y} L ${X + 700} ${Y + 230} Q ${X + 2200} ${Y + 900} ${X + 4200} ${Y + 2000} L ${X + 12000} ${Y + 12000 * k * 0.97} Z`;
        return (
          <g>
            <path d={ridge} fill="#ECE8F4" />
            <path d={`M ${X} ${Y} L ${X + 700} ${Y + 230} Q ${X + 2200} ${Y + 900} ${X + 4200} ${Y + 2000} L ${X + 12000} ${Y + 12000 * k * 0.97} L ${X + 900} ${Y + 12000 * k * 0.97} Z`} fill="#C9CBE6" opacity={0.55} />
          </g>
        );
      })()}
      {/* close-up detail near the summit: rocks and snow lumps (only visible when the camera is near) */}
      {[[-1400, 900, 260], [1100, 700, 200], [-600, 380, 140], [700, 260, 120], [-2600, 2000, 420], [2300, 1700, 360]].map(([dx, dy, r], i) => (
        <path key={i} d={ellipseD(SUMMIT.x + dx, SUMMIT.y + dy, r, r * 0.45)} fill={i % 2 ? '#E8E4F2' : '#DCD8EC'} />
      ))}
    </g>
  );
};

// altitude ruler beside the tower: ticks every 500 m (screen-space labels drawn by the scene)
export const RULER_X = 260;
export const Ruler: React.FC<{s: number}> = ({s}) => {
  const top = -2000 * M_PX;
  const w = Math.max(40, 12 / s);
  return (
    <g>
      <path d={rrectD(RULER_X, top, w, -top, w / 2)} fill="#272463" />
      <path d={rrectD(RULER_X + w * 0.2, top, w * 0.3, -top, w * 0.15)} fill="#F2A33A" opacity={0.85} />
      {Array.from({length: 41}).map((_, i) => {
        const y = -i * 50 * M_PX;
        const major = i % 10 === 0;
        const len = (major ? 3.2 : 1.6) * w;
        return <path key={i} d={rrectD(RULER_X + w, y - (major ? 0.18 : 0.1) * w, len, (major ? 0.36 : 0.2) * w, 2)} fill={major ? '#F2A33A' : '#FFF3C4'} />;
      })}
    </g>
  );
};

// one tiny Vik icon (for the tower): blazer, head, hair (world units, feet at 0)
const VikIcon: React.FC = () => (
  <g>
    <path d={rrectD(-40, -390, 80, 390, 30)} fill="#1F938F" />
    <path d="M -14 -390 L 0 -330 L 14 -390 Z" fill="#F7F3EA" />
    <path d={rrectD(-32, -230, 64, 230, 18)} fill="#2E3A64" />
    <path d={ellipseD(0, -455, 54, 62)} fill="#C3825A" />
    <path d={`M -56 -470 Q -40 -540 20 -525 Q 70 -530 60 -470 Z`} fill="#2B2244" />
  </g>
);
// tower of Viks stacked on the base Vik; draws individual icons while they are big enough, else a column
export const VikTower: React.FC<{count: number; s: number; cy: number}> = ({count, s, cy}) => {
  const unit = 1.85 * M_PX;
  const iconPx = unit * s;
  const n = Math.max(0, count - 1); // the base Vik is the real character
  if (n === 0) return null;
  if (iconPx < 5) {
    const top = -count * unit;
    return (
      <g>
        <path d={rrectD(-60, top, 120, -top - unit, 40)} fill="#1F938F" />
        <path d={rrectD(-20, top, 40, -top - unit, 15)} fill="#2B2244" opacity={0.35} />
      </g>
    );
  }
  // only icons near the view
  const viewTop = cy - 960 / s - unit;
  const viewBot = cy + 960 / s + unit;
  const icons: React.ReactNode[] = [];
  for (let i = 1; i <= n; i++) {
    const foot = -i * unit;
    if (foot - unit > viewBot || foot < viewTop) continue;
    icons.push(<g key={i} transform={`translate(${(i % 2 ? 6 : -6)} ${foot})`}><VikIcon /></g>);
    if (icons.length > 400) break;
  }
  return <g>{icons}</g>;
};

// summit flag
export const SummitFlag: React.FC = () => (
  <g transform={`translate(${SUMMIT.x + 160} ${SUMMIT.y + 90})`}>
    <path d={rrectD(-6, -420, 12, 420, 6)} fill="#6B5A3A" />
    <path d="M 6 -420 L 260 -380 L 6 -330 Z" fill="#E5533D" />
  </g>
);

export {circleD};
