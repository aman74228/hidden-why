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
      <Cracks r={r} k={crack} c="#3A3468" glow="#FFE7B0" />
    </g>
  </g>
);

// ---------- the ring around Earth, seen from the yard: a glowing band across the sky (screen space) ----------
// (cx, cy) = centre of the ring's ellipse (below the horizon), rx/ry radii, tilt deg; form 0..1 builds it.
export const RingBand: React.FC<{cx: number; cy: number; rx: number; ry: number; tilt: number; form?: number; t: number; id?: string; bright?: number}> = ({cx, cy, rx, ry, tilt, form = 1, t, id = 'rb', bright = 1}) => {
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
      <path d={arc(1)} stroke="#FFE2B0" strokeWidth={150} fill="none" opacity={Math.min(1, 0.22 * bright) * form} filter={`url(#${id}-soft)`} strokeDasharray={`${len * form} ${len}`} />
      {bands.map((b, i) => (
        <path key={i} d={arc(b.k)} stroke={b.c} strokeWidth={b.w} fill="none" opacity={Math.min(1, b.o * bright)} strokeDasharray={`${len * form * b.k} ${len * 2}`} />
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

// ---------- break-up regions along the shared cracks (unit coords, clipped by the disc) ----------
export const PIECES: {poly: [number, number][]; dir: [number, number]}[] = [
  {poly: [[-0.78, -0.52], [-0.46, -0.3], [-0.2, -0.22], [-0.16, -0.52], [-0.02, -0.86], [-0.1, -1.7], [-1.7, -1.7], [-1.7, -0.6]], dir: [-0.62, -0.78]},
  {poly: [[-0.02, -0.86], [-0.16, -0.52], [-0.2, -0.22], [0.02, 0], [0.24, 0.12], [0.42, 0.38], [0.7, 0.6], [1.7, 0.9], [1.7, -1.7], [-0.1, -1.7]], dir: [0.7, -0.6]},
  {poly: [[0.7, 0.6], [0.42, 0.38], [0.24, 0.12], [0.02, 0], [-0.12, 0.34], [-0.34, 0.66], [-0.38, 0.9], [-0.4, 1.7], [1.7, 1.7], [1.7, 0.9]], dir: [0.45, 0.85]},
  {poly: [[-0.38, 0.9], [-0.34, 0.66], [-0.12, 0.34], [0.02, 0], [-0.2, -0.22], [-0.46, -0.3], [-0.78, -0.52], [-1.7, -0.6], [-1.7, 1.7], [-0.4, 1.7]], dir: [-0.85, 0.45]},
];
const polyD = (pts: [number, number][], r: number) => pts.map((p, j) => `${j ? 'L' : 'M'} ${p[0] * r} ${p[1] * r}`).join(' ') + ' Z';

// Moon split along the cracks; sep = px each piece has drifted out; spin = deg
export const MoonPieces: React.FC<{r: number; sep: number; spin?: number; id: string; glowEdge?: number}> = ({r, sep, spin = 0, id, glowEdge = 0}) => (
  <g>
    <defs>
      {PIECES.map((pc, i) => <clipPath key={i} id={`${id}-pc${i}`}><path d={polyD(pc.poly, r)} /></clipPath>)}
    </defs>
    {PIECES.map((pc, i) => (
      <g key={i} transform={`translate(${pc.dir[0] * sep} ${pc.dir[1] * sep}) rotate(${spin * (i % 2 ? 1 : -1)})`}>
        {glowEdge > 0 ? <path d={polyD(pc.poly, r)} fill="none" stroke="#FFE7B0" strokeWidth={r * 0.06} opacity={0.5 * glowEdge} clipPath={`url(#${id}-pc${i})`} style={{mixBlendMode: 'screen'}} /> : null}
        <g clipPath={`url(#${id}-pc${i})`}><Moon r={r} glow={0} crack={1} id={`${id}-m${i}`} /></g>
      </g>
    ))}
  </g>
);

// ---------- wet sand ball (origin = centre) ----------
// egg 0..1 stretches it toward -x (the Earth globe) into an egg, +18 % length at 1; crack 0..1 grows the
// shared cracks with a light flash inside; crumble 0..1 breaks it into the crack pieces + grains drifting left.
const SAND = '#D9B98A', SAND_LT = '#EBD3A8', SAND_DK = '#B08C5E', SAND_WET = '#A9855A';
export const SandBall: React.FC<{r: number; egg?: number; crack?: number; flash?: number; crumble?: number; t?: number; id?: string}> = ({r, egg = 0, crack = 0, flash = 0, crumble = 0, t = 0, id = 'sb'}) => {
  const rnd = (i: number) => { const x = Math.sin(i * 91.3 + 7.1) * 43758.5; return x - Math.floor(x); };
  const ry = r * (1 - 0.05 * egg), rxL = r * (1 + 0.36 * egg);
  const shape = `M 0 ${-ry} A ${r} ${ry} 0 0 1 0 ${ry} A ${rxL} ${ry} 0 0 1 0 ${-ry} Z`;
  // wet sand: pale tan, fine grain speckle, darker damp patches; cracks are light (dry sand inside)
  const blob = (cx: number, cy: number, rr: number, seed: number) => {
    const pts = Array.from({length: 9}).map((_, k) => {
      const a = (k / 9) * Math.PI * 2, q = rr * (0.7 + 0.5 * rnd(seed * 13 + k));
      return [cx + Math.cos(a) * q, cy + Math.sin(a) * q * 0.8];
    });
    return 'M ' + pts.map((p, k) => { const n = pts[(k + 1) % pts.length]; return `${p[0]} ${p[1]} Q ${p[0]} ${p[1]} ${(p[0] + n[0]) / 2} ${(p[1] + n[1]) / 2}`; }).join(' L ') + ' Z';
  };
  const body = (
    <g>
      <path d={shape} fill={SAND} />
      <g clipPath={`url(#${id}-egg)`}>
        {/* shading: lit top-left, damp lower-right */}
        <path d={ellipseD(r * 0.3, r * 0.34, r * 0.85, r * 0.75)} fill={SAND_DK} opacity={0.38} />
        {/* damp patches */}
        {[[0.32, 0.2, 0.34], [-0.42, 0.42, 0.26], [0.05, -0.45, 0.2], [-0.55, -0.1, 0.18], [0.5, -0.35, 0.16]].map(([x, y, q], k) =>
          <path key={k} d={blob(x * r, y * r, q * r, k + 3)} fill={SAND_WET} opacity={0.5} />)}
        <path d={ellipseD(-r * 0.36, -r * 0.42, r * 0.3, r * 0.17)} fill={SAND_LT} opacity={0.7} transform={`rotate(-30 ${-r * 0.36} ${-r * 0.42})`} />
        {/* fine grain speckle */}
        {Array.from({length: 260}).map((_, i) => {
          const a = rnd(i) * Math.PI * 2, d = Math.sqrt(rnd(i + 600)) * r * 0.98;
          return <circle key={i} cx={Math.cos(a) * d * (Math.cos(a) < 0 ? rxL / r : 1)} cy={Math.sin(a) * d} r={r * (0.007 + 0.009 * rnd(i + 120))} fill={i % 4 === 0 ? '#FFF1D0' : i % 4 === 1 ? '#8E6C46' : '#C2A072'} opacity={0.8} />;
        })}
        {/* wet glints */}
        {Array.from({length: 7}).map((_, i) => {
          const a = rnd(i + 700) * Math.PI * 2, d = Math.sqrt(rnd(i + 760)) * r * 0.8;
          const tw = 0.5 + 0.5 * Math.sin(t * 4 + i * 2.3);
          return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d} r={r * 0.018} fill="#FFFDF2" opacity={0.9 * tw} />;
        })}
        <path d={ellipseD(-r * 0.46, -r * 0.52, r * 0.08, r * 0.05)} fill="#FFF8E4" opacity={0.85} />
        {flash > 0 ? <circle r={r * 0.8} fill="#FFF0CC" opacity={0.5 * flash} style={{mixBlendMode: 'screen'}} /> : null}
        <Cracks r={r} k={crack} c="#F2DFB8" w={0.032} glow={flash > 0 ? '#FFF0CC' : undefined} />
        <g transform={`translate(${r * 0.012} ${r * 0.018})`} opacity={0.5}><Cracks r={r} k={crack} c="#8E6C46" w={0.014} /></g>
      </g>
    </g>
  );
  return (
    <g>
      <defs>
        <clipPath id={`${id}-egg`}><path d={shape} /></clipPath>
        {PIECES.map((pc, i) => <clipPath key={i} id={`${id}-pc${i}`}><path d={polyD(pc.poly, r)} /></clipPath>)}
      </defs>
      {crumble <= 0 ? body : PIECES.map((pc, i) => {
        // the ball parts along the cracks, then each part slumps into grains and clumps (no hard chunks)
        const k = Math.min(1, crumble * (0.75 + 0.15 * i));
        const dx = pc.dir[0] * r * 0.25 * k - r * 0.8 * k * k;
        const dy = pc.dir[1] * r * 0.2 * k + r * 0.5 * k * k;
        const sc = Math.max(0, 1 - k * 1.6);
        if (sc <= 0) return null;
        return (
          <g key={i} transform={`translate(${dx} ${dy}) scale(${sc})`} opacity={Math.min(1, sc * 1.6)}>
            <g clipPath={`url(#${id}-pc${i})`}>{body}</g>
          </g>
        );
      })}
      {crumble > 0
        ? Array.from({length: 160}).map((_, i) => {
            const clump = i < 22;
            const a = rnd(i + 300) * Math.PI * 2;
            const d0 = Math.sqrt(rnd(i + 360)) * r * 0.95;
            const k = Math.min(1, crumble * (0.6 + rnd(i + 420) * 0.8));
            const x = Math.cos(a) * d0 - k * r * (1.2 + rnd(i) * 1.8);
            const y = Math.sin(a) * d0 * (1 - 0.3 * k) + k * k * r * 1.5 - k * r * 0.4 * Math.sin(k * 3 + i);
            if (clump) {
              const q = r * (0.07 + 0.07 * rnd(i + 480)) * (1 - 0.3 * k);
              return <path key={i} d={blob(x, y, q, i + 40)} fill={i % 2 ? SAND : SAND_WET} opacity={1 - k * 0.5} />;
            }
            return <circle key={i} cx={x} cy={y} r={r * (0.012 + 0.016 * rnd(i + 480))} fill={i % 3 ? SAND : SAND_LT} opacity={1 - k * 0.6} />;
          })
        : null}
      {/* dusty puffs where it parts */}
      {crumble > 0 && crumble < 0.8
        ? [[-0.1, 0.1], [0.2, -0.3], [-0.4, 0.5]].map(([x, y], i) => {
            const k = Math.min(1, crumble * 2.2 - i * 0.2);
            if (k <= 0) return null;
            return <circle key={i} cx={x * r - k * r * 0.4} cy={y * r} r={r * (0.12 + 0.3 * k)} fill={SAND_LT} opacity={0.5 * (1 - k)} />;
          })
        : null}
    </g>
  );
};

// small indigo tag with #F2A33A border (NEAR / FAR); origin = centre, w = width in px
export const Tag: React.FC<{label: string; w?: number}> = ({label, w = 88}) => {
  const s = w / 88;
  return (
    <g>
      <path d={rrectD(-44 * s, -17 * s, 88 * s, 34 * s, 9 * s)} fill="#1E1A3C" />
      <path d={rrectD(-40 * s, -13 * s, 80 * s, 26 * s, 7 * s)} fill="none" stroke="#F2A33A" strokeWidth={3 * s} />
      <text x={0} y={8 * s} textAnchor="middle" fontSize={22 * s} fontWeight={800} fill="#FFF3C4" letterSpacing={2 * s} style={{fontFamily: FONT}}>{label}</text>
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

// ---------- Earth bead (blue-green, white cloud swirls); origin = centre ----------
export const EarthBead: React.FC<{r: number; half?: boolean}> = ({r, half}) => (
  <g>
    {half ? <defs><clipPath id={`eb-half-${Math.round(r * 10)}`}><rect x={-r * 1.2} y={-r * 1.2} width={r * 1.2} height={r * 2.4} /></clipPath></defs> : null}
    <g clipPath={half ? `url(#eb-half-${Math.round(r * 10)})` : undefined}>
      <circle r={r} fill="#2E8FB8" />
      <path d={`M ${-r * 0.7} ${-r * 0.2} Q ${-r * 0.3} ${-r * 0.7} ${r * 0.1} ${-r * 0.4} Q ${r * 0.3} ${-r * 0.1} ${-r * 0.1} ${r * 0.2} Q ${-r * 0.5} ${r * 0.3} ${-r * 0.7} ${-r * 0.2} Z`} fill="#4FB07A" />
      <path d={`M ${r * 0.25} ${r * 0.25} Q ${r * 0.7} ${r * 0.1} ${r * 0.6} ${r * 0.55} Q ${r * 0.35} ${r * 0.75} ${r * 0.25} ${r * 0.25} Z`} fill="#4FB07A" />
      <path d={`M ${-r * 0.85} ${r * 0.35} Q ${-r * 0.3} ${r * 0.15} ${r * 0.2} ${r * 0.55}`} stroke="#F4F8FF" strokeWidth={r * 0.16} fill="none" strokeLinecap="round" opacity={0.9} />
      <path d={`M ${-r * 0.2} ${-r * 0.75} Q ${r * 0.3} ${-r * 0.55} ${r * 0.8} ${-r * 0.3}`} stroke="#F4F8FF" strokeWidth={r * 0.13} fill="none" strokeLinecap="round" opacity={0.85} />
      <path d={`M ${r * 0.1} ${r * 0.2} Q ${r * 0.45} ${r * 0.05} ${r * 0.7} ${r * 0.0}`} stroke="#F4F8FF" strokeWidth={r * 0.09} fill="none" strokeLinecap="round" opacity={0.75} />
      <path d={`M 0 ${-r} A ${r} ${r} 0 0 1 0 ${r} A ${r * 0.45} ${r} 0 0 0 0 ${-r} Z`} fill={SHADE} opacity={0.25} />
      <circle cx={-r * 0.38} cy={-r * 0.42} r={r * 0.16} fill="#FFFFFF" opacity={0.55} />
    </g>
    {half ? <path d={`M 0 ${-r} L 0 ${r}`} stroke="#1C5E7E" strokeWidth={r * 0.12} /> : null}
  </g>
);

// ---------- brass measuring-tape reel (origin = base centre, sits on a surface) ----------
export const TapeReel: React.FC<{spin?: number; r?: number}> = ({spin = 0, r = 46}) => (
  <g>
    <ellipse cx={6} cy={2} rx={r * 1.3} ry={r * 0.18} fill={SHADE} opacity={0.32} />
    <path d={rrectD(-r * 0.9, -r * 0.3, r * 1.8, r * 0.3, r * 0.1)} fill="#6B4029" />
    <g transform={`translate(0 ${-r * 1.15})`}>
      <circle r={r} fill="#C08A34" />
      <circle r={r * 0.84} fill="#E0AE4E" />
      <g transform={`rotate(${spin})`}>
        {[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d={rrectD(-r * 0.05, -r * 0.78, r * 0.1, r * 0.5, r * 0.04)} fill="#9A6A26" transform={`rotate(${a})`} />)}
      </g>
      <circle r={r * 0.22} fill="#7A4E1C" />
      <circle r={r * 0.1} fill="#FFE29A" />
      <path d={`M ${-r * 0.7} ${-r * 0.5} A ${r * 0.86} ${r * 0.86} 0 0 1 ${r * 0.1} ${-r * 0.86}`} stroke="#FFF3C4" strokeWidth={r * 0.08} fill="none" opacity={0.6} strokeLinecap="round" />
      {/* crank */}
      <g transform={`rotate(${spin * 0.5 + 30})`}><path d={rrectD(-r * 0.06, 0, r * 0.12, r * 0.75, r * 0.05)} fill="#7A4E1C" /><circle cy={r * 0.78} r={r * 0.13} fill="#5A3A2A" /></g>
    </g>
  </g>
);

// tape (screen space) from a to b; beads: count (may end in .5), bead radius; click 0..1 = slide toward a
// beads: count (may be fractional). slide: a fractional count slides the chain toward the reel (the
// nearest bead shrinks into it); otherwise a fraction draws the last bead as a half (S12: 1.5 Earths).
export const Tape: React.FC<{a: [number, number]; b: [number, number]; beads: number; br: number; pitch: number; tw: number; start: number; wobble?: number; slide?: boolean}> = ({a, b, beads, br, pitch, tw, start, wobble = 0, slide}) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
  const ang = (Math.atan2(uy, ux) * 180) / Math.PI;
  const n = Math.ceil(beads - 1e-6);
  const off = slide ? (n - beads) * pitch : 0;
  const x0 = start;
  return (
    <g>
      <g transform={`translate(${a[0]} ${a[1]}) rotate(${ang})`}>
        <path d={`M 0 0 Q ${L / 2} ${wobble} ${L} 0`} stroke="#C9952E" strokeWidth={tw + 4} fill="none" strokeLinecap="round" />
        <path d={`M 0 0 Q ${L / 2} ${wobble} ${L} 0`} stroke="#F0C860" strokeWidth={tw} fill="none" strokeLinecap="round" />
        <path d={`M 0 ${-tw * 0.25} Q ${L / 2} ${wobble - tw * 0.25} ${L} ${-tw * 0.25}`} stroke="#FFF4C4" strokeWidth={tw * 0.18} fill="none" opacity={0.8} />
        {Array.from({length: Math.floor(L / (pitch / 2))}).map((_, i) => <path key={i} d={`M ${i * pitch / 2} ${tw * 0.05} l 0 ${tw * (i % 2 ? 0.25 : 0.45)}`} stroke="#7A4E18" strokeWidth={2} opacity={0.75} />)}
        {Array.from({length: n}).map((_, i) => {
          const cx = x0 + i * pitch - off;
          const shrink = slide ? Math.max(0, Math.min(1, (cx - (x0 - pitch * 0.9)) / (pitch * 0.9))) : 1;
          if (shrink <= 0.02) return null;
          const half = !slide && i === n - 1 && beads % 1 > 0.01;
          return (
            <g key={i} transform={`translate(${cx} ${wobble * Math.sin(((i + 0.5) / Math.max(1, n)) * Math.PI) * 0.9}) rotate(${-ang}) scale(${shrink})`}>
              <ellipse cx={br * 0.12} cy={br * 0.95} rx={br * 0.8} ry={br * 0.16} fill="#0E1238" opacity={0.25} />
              <circle r={br + 2.5} fill="#121848" opacity={0.85} />
              <EarthBead r={br} half={half} />
            </g>
          );
        })}
      </g>
    </g>
  );
};

// ---------- Earth desk globe on a wooden stand (origin = base centre) ----------
export const DeskGlobe: React.FC<{r?: number; spin?: number}> = ({r = 60, spin = 0}) => (
  <g>
    <ellipse cx={6} cy={2} rx={r * 0.95} ry={r * 0.14} fill={SHADE} opacity={0.32} />
    <path d={rrectD(-r * 0.6, -r * 0.18, r * 1.2, r * 0.18, r * 0.08)} fill="#6B4029" />
    <path d={rrectD(-r * 0.08, -r * 0.62, r * 0.16, r * 0.48, r * 0.05)} fill="#8E5537" />
    <g transform={`translate(0 ${-r * 1.75})`}>
      <path d={`M ${-r * 0.9} ${r * 0.75} A ${r * 1.18} ${r * 1.18} 0 0 1 ${r * 0.2} ${-r * 1.16}`} stroke="#C08A34" strokeWidth={r * 0.08} fill="none" />
      <g transform={`rotate(-23)`}><g transform={`translate(${((spin % 1) - 0.5) * r * 0.1} 0)`}><EarthBead r={r} /></g></g>
    </g>
  </g>
);

// ---------- stone birdbath (origin = base centre), seen from a little above ----------
// tilt deg: the water surface tips up toward +x (the Moon); dome 0..1 bulges it; spill 0..1 drops off the low rim
export const Birdbath: React.FC<{t: number; tilt?: number; dome?: number; spill?: number; refl?: number}> = ({t, tilt = 0, dome = 0, spill = 0, refl = 0}) => {
  const RX = 200, RY = 52, Y = -276;
  const rnd = (i: number) => { const x = Math.sin(i * 51.7 + 3.3) * 43758.5; return x - Math.floor(x); };
  const lift = 38 * dome; // dome height
  return (
    <g>
      <ellipse cx={10} cy={4} rx={170} ry={22} fill={SHADE} opacity={0.3} />
      <path d="M -110 0 L 110 0 L 80 -40 L -80 -40 Z" fill="#8C8CA6" />
      <path d="M -46 -40 L 46 -40 L 34 -240 L -34 -240 Z" fill="#A4A4BC" />
      <path d="M 10 -40 L 46 -40 L 34 -240 L 14 -240 Z" fill="#7E7E9C" opacity={0.6} />
      {/* bowl: outer shell + rim ring */}
      <path d={`M ${-RX - 26} ${Y} Q 0 ${Y + 150} ${RX + 26} ${Y} Z`} fill="#9494AE" />
      <ellipse cx={0} cy={Y} rx={RX + 26} ry={RY + 12} fill="#C2C2D8" />
      <ellipse cx={0} cy={Y + 4} rx={RX} ry={RY} fill="#6E6E90" />
      {/* water: tipped toward the Moon and domed into a bulge */}
      <g transform={`translate(0 ${Y + 4}) rotate(${tilt})`}>
        <path d={`M ${-RX + 8} 0 A ${RX - 8} ${RY - 8} 0 0 0 ${RX - 8} 0 Q ${RX * 0.4} ${-RY - lift * 1.6} 0 ${-RY * 0.6 - lift} Q ${-RX * 0.5} ${-RY - lift * 0.4} ${-RX + 8} 0 Z`} fill="#4E9CC6" opacity={0.92} />
        <path d={`M ${-RX * 0.55} ${-RY * 0.45 - lift * 0.5} Q ${RX * 0.1} ${-RY * 0.8 - lift * 1.2} ${RX * 0.55} ${-RY * 0.5 - lift * 0.9}`} stroke="#9FD8F0" strokeWidth={6} fill="none" opacity={0.75} strokeLinecap="round" />
        {refl > 0 ? <path d={ellipseD(RX * 0.32, -RY * 0.35 - lift * 0.9, 30 + 34 * dome, 9 + 6 * dome)} fill="#F4EED8" opacity={0.8 * refl} /> : null}
      </g>
      {/* drops spill off the low (left) rim and splash on the stone base */}
      {Array.from({length: 8}).map((_, i) => {
        if (spill <= 0) return null;
        const k = (t * 1.1 + rnd(i)) % 1;
        const x = -RX - 10 - rnd(i + 5) * 18;
        const y = Y + 6 + k * (-Y - 10);
        return (
          <g key={i} opacity={Math.min(1, spill * 2)}>
            <path d={ellipseD(x - k * 20, y, 6, 9)} fill="#9FD8F0" opacity={0.9 * (1 - k * 0.4)} />
            {k > 0.85 ? <path d={`M ${x - 36} -6 q 9 -16 18 0 q 9 -16 18 0`} stroke="#9FD8F0" strokeWidth={4} fill="none" opacity={(1 - k) * 5} /> : null}
          </g>
        );
      })}
    </g>
  );
};

// ---------- garden steps, side-on (origin = foot of the lowest step); n steps rising to +x ----------
export const STEP = {w: 150, h: 70};
export const GardenSteps: React.FC<{n?: number; wet?: number}> = ({n = 4, wet = 0}) => (
  <g>
    <path d={`M -40 0 L ${n * STEP.w + 260} 0 L ${n * STEP.w + 260} ${-n * STEP.h - 20} L ${n * STEP.w} ${-n * STEP.h} Z`} fill="#3A3A62" />
    {Array.from({length: n}).map((_, i) => {
      const x = i * STEP.w, y = -(i + 1) * STEP.h;
      const wetK = Math.min(1, Math.max(0, wet - i));
      return (
        <g key={i}>
          <path d={rrectD(x, y, n * STEP.w + 220 - x, STEP.h + 4, 6)} fill={i % 2 ? '#9A98B8' : '#A8A6C4'} />
          <path d={rrectD(x, y, n * STEP.w + 220 - x, 10, 5)} fill="#C8C6DE" />
          {wetK > 0 ? <path d={rrectD(x, y, (n * STEP.w + 220 - x) * wetK, STEP.h + 4, 6)} fill="#1E2250" opacity={0.6} /> : null}
          {[0.3, 0.7].map((u) => <path key={u} d={`M ${x + 30 + u * 90} ${y + 22} l 18 4`} stroke="#7E7CA0" strokeWidth={3} opacity={0.6} />)}
        </g>
      );
    })}
  </g>
);

// flood water (world) up to level y (negative = up), across [x0, x1]. Translucent with depth, so the garden
// steps (at stepsX) show through as lighter outlines; a foaming surge front where it climbs the steps.
export const FloodWater: React.FC<{level: number; x0: number; x1: number; t: number; bottom?: number; stepsX?: number; nSteps?: number; surge?: number; id?: string}> = ({level, x0, x1, t, bottom = 400, stepsX, nSteps = 4, surge = 0, id = 'fw'}) => {
  const n = 40;
  const top = Array.from({length: n + 1}).map((_, i) => {
    const x = x0 + ((x1 - x0) * i) / n;
    // a swell rolls left → right on each surge
    const sw = 26 * surge * Math.exp(-Math.pow((i / n - (0.15 + 0.7 * ((t * 0.6) % 1))) * 7, 2));
    return [x, level - sw + 7 * Math.sin(t * 3 + i * 0.9) + 4 * Math.sin(t * 5.3 + i * 2.1)];
  });
  const d = `M ${x0} ${bottom} ` + top.map(([x, y]) => `L ${x} ${y}`).join(' ') + ` L ${x1} ${bottom} Z`;
  // where the water meets the steps (the next dry riser)
  const k = Math.max(0, Math.min(nSteps, Math.floor(-level / STEP.h)));
  const edgeX = stepsX !== undefined ? stepsX + k * STEP.w : undefined;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1={level} x2="0" y2={bottom} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#4F9CC8" stopOpacity={0.62} />
          <stop offset="0.5" stopColor="#2C5E92" stopOpacity={0.72} />
          <stop offset="1" stopColor="#1C3468" stopOpacity={0.85} />
        </linearGradient>
        <clipPath id={`${id}-c`}><path d={d} /></clipPath>
      </defs>
      <path d={d} fill={`url(#${id}-g)`} />
      {/* the steps under the water: lighter outlines */}
      {stepsX !== undefined ? (
        <g clipPath={`url(#${id}-c)`} transform={`translate(${stepsX} 0)`}>
          {Array.from({length: nSteps}).map((_, i) => {
            const x = i * STEP.w, y = -(i + 1) * STEP.h;
            return <path key={i} d={`M ${x} 0 L ${x} ${y} L ${x + STEP.w} ${y} L ${x + STEP.w} ${y - STEP.h}`} stroke="#CFE6F6" strokeWidth={7} fill="none" opacity={0.6} strokeLinejoin="round" />;
          })}
        </g>
      ) : null}
      {/* depth ripple lines */}
      {[40, 110, 190].map((dy, r) => (
        <path key={r} d={top.map(([x, y], i) => `${i ? 'L' : 'M'} ${x} ${y + dy + 6 * Math.sin(t * 2 + i * 0.7 + r)}`).join(' ')} stroke="#8CC8E8" strokeWidth={3} fill="none" opacity={0.28 - r * 0.07} strokeDasharray="60 50" strokeDashoffset={-t * 40 * (r + 1)} />
      ))}
      <path d={top.map(([x, y], i) => `${i ? 'L' : 'M'} ${x} ${y}`).join(' ')} stroke="#BDE8FA" strokeWidth={6} fill="none" opacity={0.85} />
      {/* foam where the surge climbs the steps */}
      {edgeX !== undefined ? Array.from({length: 7}).map((_, i) => {
        const fx = edgeX - 70 + i * 22 + 6 * Math.sin(t * 6 + i);
        const fy = level - 6 - 10 * Math.abs(Math.sin(t * 5 + i * 1.7)) * (0.4 + surge);
        return <path key={i} d={`M ${fx - 16} ${fy + 8} Q ${fx} ${fy - 14} ${fx + 16} ${fy + 8} Z`} fill="#EAF7FF" opacity={0.85} />;
      }) : null}
      {/* string-light reflections rippling on the water */}
      {Array.from({length: 10}).map((_, i) => {
        const x = x0 + ((x1 - x0) * (i + 0.5)) / 10;
        return <path key={i} d={rrectD(x - 22 + 6 * Math.sin(t * 2 + i), level + 18 + (i % 3) * 16, 44, 5, 2.5)} fill={['#FFD36B', '#F6B0B8', '#9FE0D4', '#FFF1C9'][i % 4]} opacity={0.55} />;
      })}
    </g>
  );
};

// tiny Vik silhouette icon (origin = feet), h px tall
export const VikIcon: React.FC<{h: number; c?: string}> = ({h, c = '#1F938F'}) => {
  const k = h / 100;
  return (
    <g transform={`scale(${k})`}>
      <circle cx={0} cy={-86} r={12} fill="#C3825A" />
      <path d="M -10 -98 L 12 -102 L 6 -92 Z" fill="#2B2244" />
      <path d={rrectD(-13, -72, 26, 40, 6)} fill={c} />
      <path d="M -2 -72 L 2 -72 L 3 -50 L -3 -50 Z" fill="#E5533D" />
      <path d={rrectD(-11, -34, 9, 34, 3)} fill="#2E3A64" />
      <path d={rrectD(2, -34, 9, 34, 3)} fill="#2E3A64" />
    </g>
  );
};

// painted tide stick (origin = foot), height hgt; marks at fractions with labels
export const TideStick: React.FC<{hgt: number; marks: {f: number; label: string; n: number}[]}> = ({hgt, marks}) => (
  <g>
    <ellipse cx={6} cy={2} rx={40} ry={7} fill={SHADE} opacity={0.3} />
    <path d={rrectD(-16, -hgt, 32, hgt, 6)} fill="#F2EAD8" />
    <path d={rrectD(6, -hgt, 10, hgt, 5)} fill="#C9BFA8" />
    {Array.from({length: 12}).map((_, i) => <path key={i} d={rrectD(-16, -hgt + (i + 0.5) * (hgt / 12), 14, 3, 1)} fill="#7A6A5A" />)}
    {marks.map((m) => (
      <g key={m.label} transform={`translate(0 ${-hgt * m.f})`}>
        <path d={rrectD(-24, -5, 48, 10, 4)} fill="#E5533D" />
        <g transform="translate(30 -14)">
          <path d={rrectD(0, -22, 40 + m.n * 16 + m.label.length * 15, 44, 10)} fill="#1E1A3C" />
          <path d={rrectD(3, -19, 34 + m.n * 16 + m.label.length * 15, 38, 8)} fill="none" stroke="#F2A33A" strokeWidth={3} />
          <text x={14} y={10} fontSize={28} fontWeight={800} fill="#FFF3C4" style={{fontFamily: FONT}}>{m.label}</text>
          {Array.from({length: m.n}).map((_, i) => <g key={i} transform={`translate(${24 + m.label.length * 15 + i * 16} 16)`}><VikIcon h={32} /></g>)}
        </g>
      </g>
    ))}
  </g>
);

// Vik's slipper floating
export const Slipper: React.FC = () => (
  <g>
    <path d="M -40 0 Q -44 -16 -20 -18 L 34 -16 Q 48 -12 44 0 Z" fill="#1F938F" />
    <path d="M -36 -2 L 42 -2" stroke="#0F6B66" strokeWidth={6} strokeLinecap="round" />
    <path d="M -10 -18 Q 6 -30 22 -17" stroke="#E5533D" strokeWidth={8} fill="none" strokeLinecap="round" />
  </g>
);

// ---------- Gus's workbench (origin = centre on the ground): top at y = -128 ----------
export const BENCH_TOP = -128;
export const Workbench: React.FC<{w?: number}> = ({w = 520}) => (
  <g>
    <ellipse cx={10} cy={4} rx={w * 0.58} ry={26} fill={SHADE} opacity={0.3} />
    {[-1, 1].map((sd) => <path key={sd} d={rrectD(sd * (w / 2 - 40) - 14, BENCH_TOP + 10, 28, -BENCH_TOP - 10, 6)} fill={sd < 0 ? '#7A4A30' : '#8E5537'} />)}
    <path d={rrectD(-w / 2 + 30, -46, w - 60, 14, 5)} fill="#6B4029" />
    <path d={rrectD(-w / 2, BENCH_TOP, w, 26, 8)} fill="#B5753F" />
    <path d={rrectD(-w / 2, BENCH_TOP, w, 7, 4)} fill="#E0A06A" />
    <path d={rrectD(-w / 2, BENCH_TOP + 22, w, 5, 2)} fill={SHADE} opacity={0.25} />
    {/* a few tools */}
    <path d={rrectD(w / 2 - 110, BENCH_TOP - 10, 70, 10, 4)} fill="#8C8CA6" />
    <path d={rrectD(w / 2 - 130, BENCH_TOP - 12, 26, 14, 4)} fill="#6B4029" />
  </g>
);
export const Cloth: React.FC<{w?: number}> = ({w = 140}) => (
  <g>
    <path d={`M ${-w / 2} 0 Q ${-w / 2 + 10} -10 ${-w / 2 + 24} -8 L ${w / 2 - 20} -10 Q ${w / 2} -8 ${w / 2} 0 Z`} fill="#E8DCC0" />
    <path d={`M ${-w / 2 + 12} -4 L ${w / 2 - 12} -4`} stroke="#E5533D" strokeWidth={3} opacity={0.6} />
  </g>
);

// garden bench (origin = centre on the ground)
export const GardenBench: React.FC = () => (
  <g>
    <ellipse cx={8} cy={3} rx={230} ry={20} fill={SHADE} opacity={0.28} />
    {[-160, 160].map((x) => <path key={x} d={rrectD(x - 10, -96, 20, 96, 5)} fill="#5A3A2A" />)}
    <path d={rrectD(-200, -110, 400, 22, 7)} fill="#B5753F" />
    <path d={rrectD(-200, -200, 400, 18, 7)} fill="#A0652F" />
    <path d={rrectD(-200, -165, 400, 18, 7)} fill="#A0652F" />
    {[-150, 150].map((x) => <path key={x} d={rrectD(x - 8, -205, 16, 100, 5)} fill="#5A3A2A" />)}
  </g>
);

// house roofline (far layer, origin = ground centre)
export const HouseRoof: React.FC<{c?: string}> = ({c = '#232A5C'}) => (
  <g>
    <path d="M -900 0 L -900 -520 L -1100 -520 L -450 -900 L 200 -520 L 0 -520 L 0 0 Z" fill={c} />
    <path d={rrectD(-260, -880, 70, 200, 6)} fill={c} />
    <path d={rrectD(-640, -400, 120, 140, 10)} fill="#FFC870" opacity={0.85} />
    <path d={rrectD(-360, -400, 120, 140, 10)} fill="#FFC870" opacity={0.7} />
    <path d="M -1100 -520 L -450 -900 L 200 -520" stroke="#3A4A84" strokeWidth={14} fill="none" />
  </g>
);

// small helpers re-exported for scenes
export {circleD, ellipseD, mix, rrectD};
