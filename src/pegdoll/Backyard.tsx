// Backyard party set at golden hour, built as parallax layers.
// World units: ground line y=0, up is negative. Camera {x,y,z} is in layer-1 (lawn) space;
// a layer with depth p moves p× and zooms z^p.
import React from 'react';
import {Cam} from './motion';

export const W = 1080;
export const H = 1920;
export const ANCHOR_Y = 0.5; // camera target sits at 50% of frame height

export const Layer: React.FC<{cam: Cam; p: number; children: React.ReactNode}> = ({cam, p, children}) => {
  const z = Math.pow(cam.z, p);
  return <g transform={`translate(${W / 2} ${H * ANCHOR_Y}) scale(${z}) translate(${-cam.x * p} ${-cam.y * p})`}>{children}</g>;
};

// deterministic pseudo-random
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const Sky: React.FC<{cam: Cam}> = ({cam}) => (
  <g>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6F86B8" />
        <stop offset="0.38" stopColor="#E9A07A" />
        <stop offset="0.7" stopColor="#FBC77E" />
        <stop offset="1" stopColor="#FFE2A6" />
      </linearGradient>
      <radialGradient id="sun">
        <stop offset="0" stopColor="#FFF4CF" stopOpacity={1} />
        <stop offset="0.25" stopColor="#FFE09A" stopOpacity={0.85} />
        <stop offset="1" stopColor="#FFC56E" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect x={0} y={0} width={W} height={H} fill="url(#sky)" />
    <Layer cam={cam} p={0.08}>
      <circle cx={-300} cy={-430} r={520} fill="url(#sun)" />
      <circle cx={-300} cy={-430} r={95} fill="#FFF0C2" />
      {[[-700, -1250, 1.3], [400, -1450, 1], [1200, -1150, 1.2], [-1500, -1500, 0.9]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`} fill="#FFE7C2" opacity={0.75}>
          <ellipse cx={0} cy={0} rx={190} ry={44} />
          <ellipse cx={-60} cy={-30} rx={80} ry={50} />
          <ellipse cx={50} cy={-38} rx={95} ry={62} />
        </g>
      ))}
    </Layer>
  </g>
);

const FarTrees: React.FC = () => (
  <g>
    {Array.from({length: 22}).map((_, i) => {
      const x = -3200 + i * 300 + rnd(i) * 120;
      const s = 0.8 + rnd(i + 50) * 0.6;
      return (
        <g key={i} transform={`translate(${x} -380) scale(${s})`}>
          <rect x={-14} y={-200} width={28} height={220} fill="#4C4A6E" />
          <circle cx={0} cy={-300} r={150} fill="#4F7F78" />
          <circle cx={-90} cy={-230} r={100} fill="#4F7F78" />
          <circle cx={95} cy={-240} r={105} fill="#4F7F78" />
          <circle cx={-40} cy={-360} r={90} fill="#6B9A7E" opacity={0.8} />
          <circle cx={110} cy={-200} r={80} fill="#3E6467" opacity={0.7} />
        </g>
      );
    })}
    <rect x={-4000} y={-400} width={8000} height={1400} fill="#4F7F78" />
  </g>
);

const Hedge: React.FC = () => (
  <g>
    {/* wooden fence */}
    <rect x={-4000} y={-520} width={8000} height={20} fill="#C98A55" />
    {Array.from({length: 80}).map((_, i) => (
      <path key={i} d={`M ${-4000 + i * 100 + 8} -300 L ${-4000 + i * 100 + 8} -580 L ${-4000 + i * 100 + 46} -610 L ${-4000 + i * 100 + 84} -580 L ${-4000 + i * 100 + 84} -300 Z`} fill={i % 2 ? '#D89C63' : '#CF925A'} />
    ))}
    {/* hedge clumps */}
    {Array.from({length: 46}).map((_, i) => {
      const x = -4000 + i * 175 + rnd(i + 9) * 60;
      const r = 110 + rnd(i + 3) * 50;
      return (
        <g key={i}>
          <circle cx={x} cy={-360 - r * 0.2} r={r} fill="#5E9A5C" />
          <circle cx={x + r * 0.3} cy={-340} r={r * 0.75} fill="#4C8456" />
          <circle cx={x - r * 0.35} cy={-400 - r * 0.25} r={r * 0.35} fill="#7DB56A" opacity={0.7} />
          {rnd(i + 77) > 0.55 ? (
            <g>
              <circle cx={x - 30} cy={-420} r={13} fill="#F28AA0" />
              <circle cx={x + 20} cy={-380} r={11} fill="#FFD36B" />
              <circle cx={x + 50} cy={-440} r={10} fill="#F6F1E6" />
            </g>
          ) : null}
        </g>
      );
    })}
    <rect x={-4000} y={-360} width={8000} height={1200} fill="#4C8456" />
  </g>
);

const StringLights: React.FC<{t: number}> = ({t}) => {
  const posts = [-2100, -1300, -500, 300, 1100, 1900, 2700];
  return (
    <g>
      {posts.map((x) => (
        <g key={x}>
          <rect x={x - 10} y={-900} width={20} height={600} fill="#7E4B2B" />
          <rect x={x - 10} y={-900} width={8} height={600} fill="#9C6238" />
        </g>
      ))}
      {posts.slice(0, -1).map((x0, i) => {
        const x1 = posts[i + 1];
        const sag = 130;
        const y0 = -880;
        const pts = Array.from({length: 11}).map((_, k) => {
          const u = (k + 0.5) / 11;
          return [x0 + (x1 - x0) * u, y0 + sag * 4 * u * (1 - u)];
        });
        return (
          <g key={i}>
            <path d={`M ${x0} ${y0} Q ${(x0 + x1) / 2} ${y0 + sag * 2} ${x1} ${y0}`} stroke="#3B3355" strokeWidth={4} fill="none" />
            {pts.map(([x, y], k) => {
              const tw = 0.75 + 0.25 * Math.sin(t * 3 + k * 1.3 + i);
              const c = ['#FFD36B', '#F28AA0', '#8FD3C8', '#FFF1C9'][(k + i) % 4];
              return (
                <g key={k}>
                  <circle cx={x} cy={y + 18} r={44 * tw} fill="url(#bulbGlow)" />
                  <rect x={x - 5} y={y} width={10} height={8} fill="#3B3355" />
                  <ellipse cx={x} cy={y + 18} rx={11} ry={14} fill={c} />
                  <ellipse cx={x - 3} cy={y + 13} rx={3} ry={5} fill="#FFFFFF" opacity={0.7} />
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

const Lawn: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="lawn" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#9CC85E" />
        <stop offset="0.35" stopColor="#85B653" />
        <stop offset="1" stopColor="#5E9550" />
      </linearGradient>
      <radialGradient id="warm">
        <stop offset="0" stopColor="#FFD98A" stopOpacity={0.5} />
        <stop offset="1" stopColor="#FFD98A" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect x={-4000} y={-340} width={8000} height={3000} fill="url(#lawn)" />
    {Array.from({length: 12}).map((_, i) => (
      <rect key={i} x={-4000 + i * 700} y={-340} width={350} height={3000} fill="#FFFFFF" opacity={0.04} transform={`skewX(${-20 + i * 0})`} />
    ))}
    <ellipse cx={-200} cy={-120} rx={1500} ry={300} fill="url(#warm)" />
    {Array.from({length: 120}).map((_, i) => {
      const x = -3000 + rnd(i + 200) * 6000;
      const y = -320 + rnd(i + 400) * 900;
      const s = 0.6 + (y + 320) / 900;
      return (
        <path key={i} d={`M ${x - 10 * s} ${y} Q ${x - 6 * s} ${y - 22 * s} ${x - 12 * s} ${y - 34 * s} M ${x} ${y} Q ${x + 2 * s} ${y - 26 * s} ${x + 4 * s} ${y - 40 * s} M ${x + 9 * s} ${y} Q ${x + 12 * s} ${y - 20 * s} ${x + 18 * s} ${y - 28 * s}`} stroke="#5C9148" strokeWidth={4 * s} fill="none" strokeLinecap="round" />
      );
    })}
  </g>
);

export const Foreground: React.FC = () => (
  <g>
    {Array.from({length: 26}).map((_, i) => {
      const x = -3000 + i * 240 + rnd(i + 600) * 100;
      const y = 230 + rnd(i + 700) * 120;
      return (
        <g key={i} transform={`translate(${x} ${y})`}>
          {[-30, -10, 10, 30].map((dx, k) => (
            <path key={k} d={`M ${dx} 0 Q ${dx + 8} -70 ${dx + (k - 1.5) * 22} -120`} stroke={k % 2 ? '#4E8445' : '#5C9A4C'} strokeWidth={14} fill="none" strokeLinecap="round" />
          ))}
          {rnd(i + 800) > 0.6 ? <circle cx={18} cy={-110} r={16} fill={rnd(i) > 0.5 ? '#F6F1E6' : '#FFD36B'} /> : null}
        </g>
      );
    })}
  </g>
);

export const BackyardBack: React.FC<{cam: Cam; t: number}> = ({cam, t}) => (
  <>
    <Sky cam={cam} />
    <Layer cam={cam} p={0.3}>
      <FarTrees />
    </Layer>
    <Layer cam={cam} p={0.55}>
      <Hedge />
    </Layer>
    <Layer cam={cam} p={0.7}>
      <StringLights t={t} />
    </Layer>
    <Layer cam={cam} p={1}>
      <Lawn />
    </Layer>
  </>
);

// Paper texture over the whole frame (static fibres) — multiply at low opacity.
export const Paper: React.FC = () => (
  <g style={{mixBlendMode: 'multiply'}} opacity={0.14} pointerEvents="none">
    <filter id="paperTex">
      <feTurbulence type="fractalNoise" baseFrequency="0.6 0.9" numOctaves={3} seed={4} />
      <feColorMatrix type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 -1.1 1.05" />
    </filter>
    <rect width={W} height={H} filter="url(#paperTex)" />
  </g>
);
