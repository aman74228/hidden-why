// Props for Short #10 (copper drill): granite block, spinning copper tube, sand, bow drill,
// lunch bundle, hardness slate, diamond thought-prop, granite core, museum shelf.
// Flat-geometric (no outlines), lit by the cine rig.
import React from 'react';
import {FONT} from '../theme';
import {Shape, circleD, ellipseD, limbD, mix, rrectD} from '../flatgeo/style';

const SHADE = '#24205A';
const rnd = (i: number) => {
  const x = Math.sin(i * 91.17 + 7.3) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- pink granite block (origin = front-bottom centre); top face drawn receding ----------
export const BLOCK = {w: 200, h: 92, depth: 54};
export const GraniteBlock: React.FC<{groove?: number; scratch?: number; ring?: number; seed?: number}> = ({groove = 0, scratch = 0, ring = 0, seed = 3}) => {
  const {w, h, depth} = BLOCK;
  const top = `M ${-w / 2} ${-h} L ${w / 2} ${-h} L ${w / 2 + depth * 0.5} ${-h - depth * 0.55} L ${-w / 2 + depth * 0.5} ${-h - depth * 0.55} Z`;
  const side = `M ${w / 2} 0 L ${w / 2} ${-h} L ${w / 2 + depth * 0.5} ${-h - depth * 0.55} L ${w / 2 + depth * 0.5} ${-depth * 0.55} Z`;
  const tx = depth * 0.25, ty = -h - depth * 0.275; // top-face centre
  const specks = Array.from({length: 120}).map((_, i) => {
    const fx = rnd(i + seed) - 0.5, fy = rnd(i * 3 + seed);
    const c = ['#3A2A30', '#F4E6E2', '#B45A5E', '#2E2638', '#E8C9C4'][i % 5];
    return <path key={i} d={ellipseD(fx * w * 0.95, -fy * h * 0.95, 1.6 + rnd(i * 7) * 2.6, 1.2 + rnd(i * 5) * 1.8)} fill={c} opacity={0.75} />;
  });
  return (
    <g>
      <ellipse cx={12} cy={2} rx={w * 0.62} ry={10} fill={SHADE} opacity={0.3} />
      <Shape d={rrectD(-w / 2, -h, w, h, 6)} c="#C98282" rim={0} />
      <path d={side} fill={mix('#C98282', SHADE, 0.28)} />
      <path d={top} fill="#DFA0A0" />
      <g>{specks}</g>
      {Array.from({length: 40}).map((_, i) => (
        <path key={`t${i}`} d={ellipseD(-w / 2 + depth * 0.5 * rnd(i + 40) + rnd(i + 90) * w * 0.95, -h - depth * 0.55 * rnd(i + 60), 1.6, 1)} fill={i % 2 ? '#3A2A30' : '#F4E6E2'} opacity={0.6} />
      ))}
      {scratch > 0 ? <path d={`M ${tx - 22} ${ty + 4} Q ${tx} ${ty - 2} ${tx + 22} ${ty + 3}`} stroke="#FFF2EE" strokeWidth={1.2} opacity={0.5 * scratch} fill="none" /> : null}
      {groove > 0 ? (
        <g>
          <ellipse cx={tx} cy={ty} rx={22} ry={8} fill="none" stroke="#5E3A3E" strokeWidth={3 + 3 * groove} opacity={0.6 + 0.4 * groove} />
          <ellipse cx={tx} cy={ty + 1} rx={22} ry={8} fill="none" stroke="#E8C9C4" strokeWidth={1} opacity={0.6} strokeDasharray="3 3" />
        </g>
      ) : null}
      {ring > 0 ? <ellipse cx={tx} cy={ty} rx={17} ry={6} fill="#3E2830" opacity={ring} /> : null}
    </g>
  );
};
export const blockTopCentre = (): [number, number] => [BLOCK.depth * 0.25, -BLOCK.h - BLOCK.depth * 0.275];

// ---------- copper tube drill (origin = bottom centre of the tube, standing on the stone) ----------
export const TUBE = {r: 20, h: 96};
export const CopperTube: React.FC<{spin?: number; smear?: number; worn?: number}> = ({spin = 0, smear = 0, worn = 0}) => {
  const {r, h} = TUBE;
  const bands = [0, 0.22, 0.47, 0.71].map((p) => ((p + spin) % 1 + 1) % 1);
  return (
    <g>
      <defs>
        <linearGradient id="copperBody" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7A3E22" />
          <stop offset="0.3" stopColor="#D98A52" />
          <stop offset="0.55" stopColor="#F2B27A" />
          <stop offset="0.8" stopColor="#B4643A" />
          <stop offset="1" stopColor="#6B341E" />
        </linearGradient>
      </defs>
      <path d={`M ${-r} 0 L ${-r} ${-h} L ${r} ${-h} L ${r} 0 Z`} fill="url(#copperBody)" />
      {/* rotating highlight bands sell the spin */}
      {bands.map((p, i) => {
        const x = -r + 2 * r * (0.5 - 0.5 * Math.cos(p * Math.PI));
        const vis = Math.sin(p * Math.PI);
        return <path key={i} d={rrectD(x - 1.6, -h + 3, 3.2, h - 6, 1.6)} fill="#FFE2C0" opacity={0.35 * vis} />;
      })}
      <path d={ellipseD(0, -h, r, r * 0.34)} fill="#A9572F" />
      <path d={ellipseD(0, -h, r * 0.78, r * 0.25)} fill="#2E1A1E" />
      <path d={ellipseD(0, 0, r, r * 0.34)} fill="#8A4426" />
      {/* worn / smeared rim at the bottom: copper flattens and flares */}
      {smear > 0 ? <path d={`M ${-r - 6 * smear} 2 Q ${-r} ${-8} ${-r + 4} -12 L ${r - 4} -12 Q ${r} -8 ${r + 6 * smear} 2 Q 0 ${6 + 4 * smear} ${-r - 6 * smear} 2 Z`} fill="#F2B27A" opacity={0.9} /> : null}
      {worn > 0 ? <path d={rrectD(-r, -10, 2 * r, 10, 3)} fill="#5A2E1C" opacity={0.5 * worn} /> : null}
    </g>
  );
};

// ---------- loose sand grains / dust (origin = where the tube meets the stone) ----------
export const SandGrains: React.FC<{t: number; n?: number; spread?: number; seed?: number; skitter?: number}> = ({t, n = 26, spread = 46, seed = 1, skitter = 1}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const a = rnd(i + seed) * Math.PI * 2 + t * skitter * (0.6 + rnd(i * 3) * 1.4) * (i % 2 ? 1 : -1);
      const d = spread * (0.5 + 0.6 * rnd(i * 5 + seed));
      const s = 1.6 + rnd(i * 7) * 2.2;
      return <path key={i} d={`M ${-s} 0 L 0 ${-s * 0.9} L ${s} ${-s * 0.2} L ${s * 0.4} ${s * 0.8} Z`} transform={`translate(${Math.cos(a) * d} ${Math.sin(a) * d * 0.32}) rotate(${i * 47 + t * 200 * skitter})`} fill={['#F3E1B6', '#E2C48C', '#FFF4D8', '#C9A66A'][i % 4]} />;
    })}
  </g>
);
export const StoneDust: React.FC<{t: number; n?: number}> = ({t, n = 14}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const k = (t * 0.6 + i / n) % 1;
      return <circle key={i} cx={(rnd(i) - 0.5) * 60 + Math.sin(k * 7 + i) * 18} cy={-k * 90} r={1.5 + 5 * k} fill="#F4E2DC" opacity={0.45 * (1 - k)} />;
    })}
  </g>
);

// ---------- bow drill: bow + string wrapped round the tube, and a capstone on top ----------
// origin = tube axis at string height; `x` = how far the bow is pushed (−1 … 1)
export const Bow: React.FC<{x: number; side?: number}> = ({x, side = 1}) => {
  const L = 170, push = x * 55;
  const hx = side * (L * 0.5) + push; // handle end
  const fx = -side * (L * 0.5) + push; // far tip
  return (
    <g>
      <path d={limbD([fx, -6], [push, -26], [hx, -6], 7, 9)} fill="#8E5735" />
      <path d={rrectD(hx - 4, -14, 8 + side * 18, 16, 6)} fill="#6B3E22" />
      {/* string: tip → wraps the tube (two turns) → handle */}
      <path d={`M ${fx} -4 L ${-TUBE.r} -3 M ${TUBE.r} 3 L ${hx} -4`} stroke="#F3E1B6" strokeWidth={1.6} fill="none" />
      <path d={ellipseD(0, 0, TUBE.r + 1, 4)} fill="none" stroke="#F3E1B6" strokeWidth={1.6} />
      <path d={ellipseD(0, 5, TUBE.r + 1, 4)} fill="none" stroke="#E2C48C" strokeWidth={1.4} />
    </g>
  );
};
export const Capstone: React.FC = () => (
  <g>
    <path d={ellipseD(0, -6, 26, 12)} fill="#8A8A9A" />
    <path d={ellipseD(-6, -10, 12, 5)} fill="#B8B8C8" opacity={0.7} />
  </g>
);

// ---------- Vik's lunch: flatbread in a knotted cloth (origin = bottom centre) ----------
// the lunch cloth spread open and empty (payoff): knot undone, a few crumbs left
export const EmptyCloth: React.FC = () => (
  <g>
    <ellipse cx={4} cy={2} rx={62} ry={7} fill={SHADE} opacity={0.22} />
    <path d="M -60 0 Q -64 -10 -40 -16 L 44 -16 Q 66 -10 60 0 Q 0 6 -60 0 Z" fill="#E8D2A6" />
    <path d="M -60 0 Q 0 6 60 0 L 60 -4 Q 0 2 -60 -4 Z" fill="#C2572E" />
    <path d="M 44 -16 Q 70 -30 62 -40 Q 52 -26 36 -16 Z" fill="#E8D2A6" />
    <path d="M -40 -16 Q -66 -26 -70 -12 Q -56 -10 -48 -12 Z" fill="#E8D2A6" />
    {[[-14, -8], [6, -10], [18, -6], [-26, -6]].map(([x, y], i) => <path key={i} d={ellipseD(x, y, 2.2, 1.4)} fill="#C8924A" />)}
  </g>
);
export const Lunch: React.FC<{open?: number}> = ({open = 0}) => (
  <g>
    <ellipse cx={4} cy={2} rx={44} ry={6} fill={SHADE} opacity={0.25} />
    <path d="M -42 0 Q -46 -30 -10 -38 L 10 -38 Q 46 -30 42 0 Z" fill="#E8D2A6" />
    <path d="M -42 0 Q -10 -10 42 0 L 42 -6 Q -10 -16 -42 -6 Z" fill="#C2572E" />
    {open > 0 ? <path d={ellipseD(0, -28, 30 * open, 9 * open)} fill="#E2B06A" /> : null}
    <path d="M -8 -38 Q -20 -58 -6 -56 Q 0 -44 6 -56 Q 20 -58 8 -38 Z" fill="#E8D2A6" />
    <path d={ellipseD(-14, -24, 10, 5)} fill="#D9A25E" opacity={0.85} />
  </g>
);
export const FlatbreadPiece: React.FC = () => (
  <g>
    <path d="M -18 0 Q -20 -14 0 -16 Q 20 -14 18 0 Q 0 6 -18 0 Z" fill="#E2B06A" />
    <path d={ellipseD(-5, -7, 3, 2)} fill="#B8783A" />
    <path d={ellipseD(6, -9, 2.4, 1.6)} fill="#B8783A" />
  </g>
);

// ---------- hardness slate (origin = bottom centre; leans against the stone) ----------
export const HardnessSlate: React.FC<{k?: number}> = ({k = 1}) => {
  const bar = (x: number, val: number, label: string, col: string) => (
    <g>
      <path d={rrectD(x - 16, -34 - val * 22 * k, 32, val * 22 * k, 4)} fill={col} opacity={0.9} />
      <text x={x} y={-40 - val * 22 * k} textAnchor="middle" fontSize={22} fontWeight={800} fill="#FFFFFF" style={{fontFamily: FONT}} opacity={k}>{label}</text>
    </g>
  );
  return (
    <g transform="rotate(-6)">
      <path d={rrectD(-95, -230, 190, 230, 10)} fill="#8E5735" />
      <path d={rrectD(-86, -222, 172, 214, 6)} fill="#2E3440" />
      {bar(-40, 3, '≈ 3', '#E2955E')}
      {bar(40, 6.5, '6–7', '#E8A8A8')}
      <text x={-40} y={-14} textAnchor="middle" fontSize={17} fontWeight={800} fill="#F3EEE4" style={{fontFamily: FONT}}>COPPER</text>
      <text x={40} y={-14} textAnchor="middle" fontSize={17} fontWeight={800} fill="#F3EEE4" style={{fontFamily: FONT}}>GRANITE</text>
    </g>
  );
};

// ---------- diamond-tipped drill in a thought bubble (origin = bubble centre) ----------
export const DiamondThought: React.FC<{t: number; popK?: number}> = ({t, popK = 0}) => {
  if (popK >= 1) return null;
  const s = 1 + 0.25 * popK;
  return (
    <g transform={`scale(${s})`} opacity={1 - popK}>
      {[[-40, 30, 38], [10, 10, 52], [55, 28, 40], [-5, 52, 36]].map(([x, y, r], i) => <path key={i} d={circleD(x, y - 20, r)} fill="#FFF8EC" />)}
      <path d={circleD(-70, 90, 10)} fill="#FFF8EC" />
      <path d={circleD(-84, 112, 6)} fill="#FFF8EC" />
      <g transform="translate(5 -6) rotate(-8)">
        <path d={rrectD(-8, -60, 16, 70, 5)} fill="#9AA3B4" />
        <path d={rrectD(-14, -70, 28, 14, 5)} fill="#6B7487" />
        <path d="M -10 10 L 10 10 L 0 30 Z" fill="#BFE8FF" />
        <path d="M -10 10 L 0 10 L 0 30 Z" fill="#E8F8FF" />
        {[0, 1, 2].map((i) => {
          const a = t * 6 + i * 2.1;
          return <path key={i} d="M 0 -6 L 2 -2 L 6 0 L 2 2 L 0 6 L -2 2 L -6 0 L -2 -2 Z" fill="#FFFFFF" transform={`translate(${Math.cos(a) * 20} ${20 + Math.sin(a) * 12}) scale(${0.8 + 0.4 * Math.sin(a * 2)})`} />;
        })}
      </g>
    </g>
  );
};

// ---------- solid granite core with spiral lines (origin = bottom centre) ----------
export const GraniteCore: React.FC<{h?: number; r?: number}> = ({h = 80, r = 16}) => (
  <g>
    <path d={rrectD(-r, -h, 2 * r, h, 3)} fill="#D59090" />
    <path d={rrectD(r * 0.2, -h, r * 0.8, h, 3)} fill={SHADE} opacity={0.14} />
    {Array.from({length: 9}).map((_, i) => (
      <path key={i} d={`M ${-r} ${-h + 6 + i * 8.5} Q 0 ${-h + 10 + i * 8.5} ${r} ${-h + 2 + i * 8.5}`} stroke="#9A5A5E" strokeWidth={1} fill="none" opacity={0.55} />
    ))}
    {Array.from({length: 30}).map((_, i) => <path key={`s${i}`} d={circleD((rnd(i + 3) - 0.5) * r * 1.8, -rnd(i * 3) * h, 1.2)} fill={i % 2 ? '#3A2A30' : '#F4E6E2'} opacity={0.7} />)}
    <path d={ellipseD(0, -h, r, r * 0.32)} fill="#E8B0B0" />
  </g>
);

// ---------- museum shelf with a labelled core (origin = shelf front-centre) ----------
export const MuseumShelf: React.FC = () => (
  <g>
    <path d={rrectD(-260, 0, 520, 26, 4)} fill="#5A3A2A" />
    <path d={rrectD(-260, 0, 520, 6, 3)} fill="#7A5038" />
    <g transform="translate(-20 0)"><GraniteCore h={96} r={20} /></g>
    <g transform="translate(70 -2) rotate(-4)">
      <path d={rrectD(-6, -46, 120, 46, 4)} fill="#F3EEE4" />
      <text x={54} y={-26} textAnchor="middle" fontSize={13} fontWeight={800} fill="#2E2638" style={{fontFamily: FONT}}>GIZA · DYN. IV</text>
      <text x={54} y={-10} textAnchor="middle" fontSize={12} fontWeight={700} fill="#5A5068" style={{fontFamily: FONT}}>granite drill core</text>
    </g>
  </g>
);
