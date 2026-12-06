// Short #11 props (flat geo v3: no outlines, matte flat shapes, lit by the rig). The Moon and the
// sand ball share one crack pattern, so the match cut (S10 → S11) and the breakup (S12) rhyme.
import React from 'react';
import {FONT} from '../theme';
import {circleD, ellipseD, mix, rrectD} from '../flatgeo/style';

const SHADE = '#24205A';

// ---------- shared crack pattern (unit circle, origin = centre) ----------
// Main fault runs top-left → bottom-right through the centre; branches fork off it.
export const CRACKS: [number, number][][] = [
  [[-0.78, -0.52], [-0.46, -0.3], [-0.2, -0.22], [0.02, 0.0], [0.24, 0.12], [0.42, 0.38], [0.7, 0.6]],
  [[-0.2, -0.22], [-0.16, -0.52], [-0.02, -0.86]],
  [[0.24, 0.12], [0.52, 0.02], [0.9, -0.1]],
  [[0.02, 0.0], [-0.12, 0.34], [-0.34, 0.66], [-0.38, 0.9]],
  [[-0.46, -0.3], [-0.74, -0.02], [-0.96, 0.06]],
];
// Crack lines grown to fraction k (0..1) along each polyline, in a disc of radius r.
export const Cracks: React.FC<{r: number; k: number; w?: number; c?: string; glow?: string}> = ({r, k, w = 0.035, c = '#2A2050', glow}) => {
  if (k <= 0) return null;
  return (
    <g>
      {CRACKS.map((pl, i) => {
        const kk = Math.min(1, Math.max(0, k * 1.6 - i * 0.12));
        if (kk <= 0) return null;
        const n = 1 + (pl.length - 1) * kk;
        const pts: [number, number][] = [];
        for (let j = 0; j < Math.floor(n); j++) pts.push(pl[j]);
        const f = n - Math.floor(n);
        if (f > 0 && Math.floor(n) < pl.length) {
          const a = pl[Math.floor(n) - 1], b = pl[Math.floor(n)];
          pts.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
        }
        const d = pts.map((p, j) => `${j ? 'L' : 'M'} ${p[0] * r} ${p[1] * r}`).join(' ');
        return (
          <g key={i}>
            {glow ? <path d={d} stroke={glow} strokeWidth={r * w * 2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.45} /> : null}
            <path d={d} stroke={c} strokeWidth={r * w * (i ? 0.75 : 1)} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      })}
    </g>
  );
};

// ---------- the Moon (screen-space disc; origin = centre) ----------
// stretch > 1 elongates it along x (tidal bulge); crack 0..1 grows the shared cracks.
export const Moon: React.FC<{r: number; stretch?: number; crack?: number; glow?: number; id?: string}> = ({r, stretch = 1, crack = 0, glow = 1, id = 'm'}) => (
  <g>
    <defs>
      <radialGradient id={`${id}-halo`}>
        <stop offset="0.42" stopColor="#E8EEFF" stopOpacity={0.55 * glow} />
        <stop offset="0.6" stopColor="#B8C8F2" stopOpacity={0.22 * glow} />
        <stop offset="1" stopColor="#8EA4DA" stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle r={r * 2.4} fill={`url(#${id}-halo)`} style={{mixBlendMode: 'screen'}} />
    <g transform={`scale(${stretch} ${1 / Math.sqrt(stretch)})`}>
      <circle r={r} fill="#EDE8D8" />
      {/* maria: soft cool-grey seas */}
      {[[-0.32, -0.28, 0.3, 0.22], [0.12, -0.42, 0.22, 0.16], [0.26, 0.08, 0.28, 0.2], [-0.12, 0.3, 0.2, 0.14], [-0.5, 0.12, 0.14, 0.1]].map(([x, y, a, b], i) => (
        <path key={i} d={ellipseD(x * r, y * r, a * r, b * r)} fill="#C9C6BC" opacity={0.85} transform={`rotate(${i * 23} ${x * r} ${y * r})`} />
      ))}
      {/* craters: dark floor + light lip on the lit side */}
      {[[0.48, -0.5, 0.07], [-0.6, -0.5, 0.05], [0.58, 0.42, 0.09], [-0.36, 0.62, 0.06], [0.05, 0.62, 0.05], [-0.72, -0.08, 0.04], [0.32, -0.16, 0.04]].map(([x, y, c], i) => (
        <g key={i}>
          <circle cx={x * r} cy={y * r} r={c * r} fill="#BDB8AC" />
          <path d={`M ${(x - c * 0.9) * r} ${(y - c * 0.1) * r} A ${c * r} ${c * r} 0 0 1 ${(x + c * 0.6) * r} ${(y - c * 0.75) * r}`} stroke="#FFFBEE" strokeWidth={c * r * 0.35} fill="none" strokeLinecap="round" />
        </g>
      ))}
      {/* terminator shade (lower right), cool, inside the disc */}
      <path d={`M 0 ${-r} A ${r} ${r} 0 0 1 0 ${r} A ${r * 0.55} ${r} 0 0 0 0 ${-r} Z`} fill="#8E98C4" opacity={0.4} />
      <Cracks r={r} k={crack} c="#3A3468" glow="#FFE7B0" />
    </g>
  </g>
);

// ---------- the ring around Earth, seen from the yard: a glowing band across the sky (screen space) ----------
// (cx, cy) = centre of the ring's ellipse (below the horizon), rx/ry radii, tilt deg; form 0..1 builds it.
export const RingBand: React.FC<{cx: number; cy: number; rx: number; ry: number; tilt: number; form?: number; t: number; id?: string}> = ({cx, cy, rx, ry, tilt, form = 1, t, id = 'rb'}) => {
  const bands = [
    {k: 1.0, w: 46, c: '#FFE2B0', o: 0.55},
    {k: 0.955, w: 20, c: '#F4C890', o: 0.5},
    {k: 1.05, w: 26, c: '#D8E0FF', o: 0.42},
    {k: 1.1, w: 12, c: '#BFCBF2', o: 0.35},
    {k: 0.91, w: 10, c: '#E8D2B2', o: 0.32},
  ];
  // upper half of the ellipse only (the part above the horizon), revealed by `form` from the left
  const arc = (k: number) => `M ${-rx * k} 0 A ${rx * k} ${ry * k} 0 0 1 ${rx * k} 0`;
  const len = Math.PI * rx * 1.1;
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${tilt})`} style={{mixBlendMode: 'screen'}}>
      <defs>
        <filter id={`${id}-soft`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={18} /></filter>
      </defs>
      <path d={arc(1)} stroke="#FFE2B0" strokeWidth={150} fill="none" opacity={0.22 * form} filter={`url(#${id}-soft)`} strokeDasharray={`${len * form} ${len}`} />
      {bands.map((b, i) => (
        <path key={i} d={arc(b.k)} stroke={b.c} strokeWidth={b.w} fill="none" opacity={b.o} strokeDasharray={`${len * form * b.k} ${len * 2}`} />
      ))}
      {/* chunks circling along the band */}
      {Array.from({length: 70}).map((_, i) => {
        const u = ((i * 0.618 + t * 0.012) % 1);
        if (u > form) return null;
        const a = Math.PI + u * Math.PI;
        const k = 0.93 + ((i * 37) % 17) / 100;
        const x = Math.cos(a) * rx * k;
        const y = Math.sin(a) * ry * k;
        const s = 3 + ((i * 13) % 7);
        return <path key={i} d={`M ${x - s} ${y} L ${x} ${y - s * 0.8} L ${x + s} ${y + s * 0.2} L ${x + s * 0.2} ${y + s} Z`} fill={i % 3 ? '#FFF1D6' : '#C9D4FF'} opacity={0.85} />;
      })}
    </g>
  );
};

// ---------- brass telescope on a wooden tripod (origin = feet centre on the ground) ----------
export const Telescope: React.FC<{aim?: number}> = ({aim = -38}) => (
  <g>
    <defs>
      <linearGradient id="tsBrass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFE29A" />
        <stop offset="0.45" stopColor="#D9A441" />
        <stop offset="1" stopColor="#8A5A1C" />
      </linearGradient>
    </defs>
    <ellipse cx={8} cy={2} rx={90} ry={12} fill={SHADE} opacity={0.3} />
    {/* tripod legs */}
    <path d="M -6 -228 L -78 0 L -64 0 L 4 -220 Z" fill="#8E5537" />
    <path d="M 6 -228 L 82 0 L 68 0 L -2 -220 Z" fill="#7A4A30" />
    <path d="M 0 -226 L 8 -10 L 18 -10 L 8 -226 Z" fill="#6B4029" />
    <path d={rrectD(-20, -250, 40, 30, 8)} fill="#5A3A2A" />
    {/* tube */}
    <g transform={`translate(0 -246) rotate(${aim})`}>
      <path d={rrectD(-70, -15, 240, 30, 10)} fill="url(#tsBrass)" />
      <path d={rrectD(160, -21, 54, 42, 10)} fill="#C08A34" />
      <path d={rrectD(-96, -9, 30, 18, 5)} fill="#8A5A1C" />
      <path d={rrectD(-112, -6, 18, 12, 4)} fill="#2B2550" />
      {[20, 70, 120].map((x) => <path key={x} d={rrectD(x, -16, 8, 32, 3)} fill="#8A5A1C" opacity={0.7} />)}
      <path d={rrectD(-60, -12, 210, 6, 3)} fill="#FFF3C4" opacity={0.5} />
      <ellipse cx={214} cy={0} rx={6} ry={19} fill="#9FC3FF" opacity={0.85} />
    </g>
    <circle cy={-246} r={11} fill="#5A3A2A" />
  </g>
);

// ---------- wet sand ball (origin = centre). stretch along x; crack 0..1; crumble 0..1 ----------
export const SandBall: React.FC<{r: number; stretch?: number; crack?: number; crumble?: number; t?: number}> = ({r, stretch = 1, crack = 0, crumble = 0, t = 0}) => {
  const sx = stretch, sy = 1 / Math.sqrt(stretch);
  const grains = Array.from({length: 46});
  const rnd = (i: number) => { const x = Math.sin(i * 91.3 + 7.1) * 43758.5; return x - Math.floor(x); };
  if (crumble >= 1) return null;
  const solid = 1 - crumble;
  return (
    <g>
      <g transform={`scale(${sx} ${sy})`} opacity={solid > 0.02 ? 1 : 0}>
        {crumble > 0 ? null : <circle r={r} fill="#D0A86C" />}
        {crumble > 0 ? (
          // the two halves fall apart along the main fault
          [-1, 1].map((side) => (
            <g key={side} transform={`translate(${side * crumble * r * 0.5} ${crumble * crumble * r * 1.4}) rotate(${side * crumble * 24})`} opacity={solid}>
              <path d={side < 0 ? `M ${-0.78 * r} ${-0.52 * r} L ${0.02 * r} 0 L ${0.7 * r} ${0.6 * r} A ${r} ${r} 0 0 1 ${-0.78 * r} ${-0.52 * r} Z` : `M ${-0.78 * r} ${-0.52 * r} L ${0.02 * r} 0 L ${0.7 * r} ${0.6 * r} A ${r} ${r} 0 0 0 ${-0.78 * r} ${-0.52 * r} Z`} fill="#D0A86C" />
            </g>
          ))
        ) : null}
        {crumble === 0 ? (
          <>
            <path d={ellipseD(r * 0.22, r * 0.24, r * 0.78, r * 0.72)} fill="#9A7444" opacity={0.4} />
            <path d={ellipseD(-r * 0.34, -r * 0.38, r * 0.26, r * 0.16)} fill="#E8CC94" opacity={0.75} transform={`rotate(-30 ${-r * 0.34} ${-r * 0.38})`} />
            <path d={ellipseD(-r * 0.42, -r * 0.48, r * 0.08, r * 0.05)} fill="#FFF6DC" opacity={0.85} />
            {grains.map((_, i) => {
              const a = rnd(i) * Math.PI * 2, d = Math.sqrt(rnd(i + 60)) * r * 0.9;
              return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d} r={r * (0.018 + 0.02 * rnd(i + 120))} fill={i % 3 ? '#8A653A' : '#F2DDB0'} opacity={0.7} />;
            })}
            <Cracks r={r} k={crack} c="#4A2E1C" w={0.05} />
          </>
        ) : null}
      </g>
      {/* grains drifting away in a curve as it crumbles */}
      {crumble > 0
        ? Array.from({length: 60}).map((_, i) => {
            const a = rnd(i + 300) * Math.PI * 2;
            const d0 = Math.sqrt(rnd(i + 360)) * r;
            const k = Math.min(1, crumble * (0.8 + rnd(i + 420) * 0.6));
            const x = Math.cos(a) * d0 * sx + k * r * (1.2 + rnd(i) * 1.4) * (Math.cos(a) > 0 ? 1 : -1) * 0.8;
            const y = Math.sin(a) * d0 * sy + k * k * r * 2.2 - k * r * 0.4 * Math.sin(a * 2 + t);
            return <circle key={i} cx={x} cy={y} r={r * (0.035 + 0.04 * rnd(i + 480)) * (1 - 0.4 * k)} fill={i % 3 ? '#D0A86C' : '#E8CC94'} opacity={1 - k * 0.6} />;
          })
        : null}
    </g>
  );
};

// A pull strap from a point on the ball to a hand: taut = straight & thin, slack = sagging curve.
// Label tag (NEAR / FAR) rides at the middle.
export const Strap: React.FC<{a: [number, number]; b: [number, number]; slack: number; label: string; s?: number}> = ({a, b, slack, label, s = 1}) => {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + slack;
  const w = slack < 4 ? 7 : 9;
  const tx = (a[0] + 2 * mx + b[0]) / 4, ty = (a[1] + 2 * my + b[1]) / 4;
  return (
    <g>
      <path d={`M ${a[0]} ${a[1]} Q ${mx} ${my + slack} ${b[0]} ${b[1]}`} stroke="#C8382A" strokeWidth={w * s} fill="none" strokeLinecap="round" />
      <path d={`M ${a[0]} ${a[1] - 2} Q ${mx} ${my + slack - 2} ${b[0]} ${b[1] - 2}`} stroke="#FF8A70" strokeWidth={2 * s} fill="none" opacity={0.6} />
      <g transform={`translate(${tx} ${ty - 30 * s})`}>
        <path d={rrectD(-44 * s, -17 * s, 88 * s, 34 * s, 9 * s)} fill="#1E1A3C" />
        <path d={rrectD(-40 * s, -13 * s, 80 * s, 26 * s, 7 * s)} fill="none" stroke="#F2A33A" strokeWidth={3 * s} />
        <text x={0} y={8 * s} textAnchor="middle" fontSize={22 * s} fontWeight={800} fill="#FFF3C4" letterSpacing={2 * s} style={{fontFamily: FONT}}>{label}</text>
      </g>
    </g>
  );
};

// ---------- toy Saturn on a little stand (origin = stand base); ring tilt in degrees ----------
export const ToySaturn: React.FC<{tilt?: number; r?: number}> = ({tilt = -14, r = 34}) => {
  const ringBack = `M ${-r * 2.1} 0 A ${r * 2.1} ${r * 0.55} 0 0 1 ${r * 2.1} 0`;
  const ringFront = `M ${-r * 2.1} 0 A ${r * 2.1} ${r * 0.55} 0 0 0 ${r * 2.1} 0`;
  return (
    <g>
      <ellipse cx={4} cy={2} rx={r * 1.2} ry={r * 0.18} fill={SHADE} opacity={0.3} />
      <path d={rrectD(-r * 0.7, -r * 0.22, r * 1.4, r * 0.22, r * 0.08)} fill="#8E5537" />
      <path d={rrectD(-r * 0.08, -r * 1.1, r * 0.16, r * 0.9, r * 0.05)} fill="#6B4029" />
      <g transform={`translate(0 ${-r * 2.1}) rotate(${tilt})`}>
        <path d={ringBack} stroke="#E8C88A" strokeWidth={r * 0.32} fill="none" />
        <path d={ringBack} stroke="#B98E52" strokeWidth={r * 0.08} fill="none" transform="scale(0.86)" />
        <circle r={r} fill="#E6B46A" />
        <path d={ellipseD(0, -r * 0.35, r * 0.94, r * 0.16)} fill="#D29A50" />
        <path d={ellipseD(0, r * 0.2, r * 0.98, r * 0.14)} fill="#C78C46" />
        <path d={ellipseD(r * 0.25, r * 0.25, r * 0.7, r * 0.65)} fill={SHADE} opacity={0.18} />
        <path d={ellipseD(-r * 0.4, -r * 0.45, r * 0.18, r * 0.11)} fill="#FFF3D6" opacity={0.7} />
        <path d={ringFront} stroke="#F2D8A2" strokeWidth={r * 0.32} fill="none" />
        <path d={ringFront} stroke="#C79A5C" strokeWidth={r * 0.08} fill="none" transform="scale(0.86)" />
      </g>
    </g>
  );
};

// small helpers re-exported for scenes
export {circleD, ellipseD, mix, rrectD};
