import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONT} from '../theme';
import '../overlays/fonts';
import {Eyes, Hand, HandShape, Head, Mouth, Pose, Puppet, SPEC, headCenter} from './Rig';
import {FlatDefs, PAL, Who} from './style';

export const FG_SHEET_W = 4000;
export const FG_SHEET_H = 3000;

const MOUTHS: Mouth[] = ['rest', 'AI', 'E', 'O', 'MBP', 'FV', 'smirk', 'frown', 'grimace', 'puffed'];
const EXPR: {label: string; pose: Pose}[] = [
  {label: 'open', pose: {eyes: 'open'}},
  {label: 'smug', pose: {eyes: 'half', lidL: 0.68, lidR: 0.38, browR: {lift: 0.2, tilt: -4}, browL: {lift: -0.06, tilt: -14}, mouth: 'smirk', look: [0.4, 0]}},
  {label: 'shock', pose: {eyes: 'wide', browL: {lift: 0.14, tilt: 10}, browR: {lift: 0.14, tilt: 10}, mouth: 'O'}},
  {label: 'shut / blink', pose: {eyes: 'shut', mouth: 'rest'}},
  {label: 'squeezed', pose: {eyes: 'squeeze', browL: {tilt: -18, lift: -0.04}, browR: {tilt: -18, lift: -0.04}, mouth: 'grimace'}},
  {label: 'furrow', pose: {eyes: 'open', browL: {tilt: -22, lift: -0.06}, browR: {tilt: -22, lift: -0.06}, mouth: 'frown', look: [0, 0.3]}},
];

const samplePoses = (who: Who): {label: string; pose: Pose}[] => {
  const [hx, hy] = headCenter(who);
  const R = SPEC[who].headR;
  if (who === 'nik')
    return [
      {label: 'asks + points', pose: {headTilt: -8, browL: {lift: 0.1, tilt: 6}, browR: {lift: 0.02}, mouth: 'O', armR: {sh: 140, el: -15, hand: 'point'}, armL: {sh: 12, el: 10}, look: [0.3, -0.4]}},
      {label: 'blow balloon', pose: {turn: 0.5, mouth: 'puffed', puff: 1, eyes: 'open', browL: {lift: 0.08}, browR: {lift: 0.08}, armL: {sh: 10, el: 8}, armR: {target: [hx + 52, hy + 62], hand: 'fist', elbowDown: true}}},
      {label: 'shock', pose: {eyes: 'wide', mouth: 'AI', browL: {lift: 0.16, tilt: 10}, browR: {lift: 0.16, tilt: 10}, armL: {sh: 145, el: 25}, armR: {sh: 145, el: 25}, squash: 1.06}},
      {label: 'hands on ears', pose: {eyes: 'squeeze', mouth: 'grimace', browL: {tilt: -18}, browR: {tilt: -18}, armL: {target: [hx - R * 1.08, hy + R * 0.3], hand: 'open'}, armR: {target: [hx + R * 1.08, hy + R * 0.3], hand: 'open'}, squash: 0.95}},
    ];
  if (who === 'vik')
    return [
      {label: 'smug brow', pose: {eyes: 'half', lidL: 0.68, lidR: 0.38, mouth: 'smirk', browR: {lift: 0.2, tilt: -4}, browL: {lift: -0.06, tilt: -14}, headTilt: 6, armL: {target: [-58, -250], hand: 'fist'}, armR: {sh: 10, el: 4}, look: [0.5, 0]}},
      {label: 'talk + gesture', pose: {eyes: 'half', mouth: 'E', browR: {lift: 0.16}, armR: {sh: 70, el: 50, hand: 'open', wr: -20}, armL: {sh: 8, el: 4}}},
      {label: 'puffed + nose pinch', pose: {eyes: 'wide', mouth: 'puffed', puff: 1, browL: {lift: 0.1, tilt: 6}, browR: {lift: 0.1, tilt: 6}, armR: {target: [hx + 14, hy + 24], hand: 'fist', elbowDown: true}, squash: 1.04}},
      {label: 'defeated slump', pose: {eyes: 'half', lid: 0.6, mouth: 'frown', browL: {tilt: 18}, browR: {tilt: 18}, headTilt: 10, headNod: 8, lean: 4, squash: 0.94, armL: {sh: 4, el: 2}, armR: {sh: 4, el: 2}, look: [0, 0.6]}},
    ];
  return [
    {label: 'calm smile', pose: {eyes: 'shut', mouth: 'rest', headTilt: -6, armL: {sh: 10, el: 30}, armR: {sh: 10, el: 30}}},
    {label: 'shows', pose: {mouth: 'smirk', browL: {lift: 0.06}, armR: {sh: 100, el: 10, hand: 'open', wr: 30}, look: [0.6, 0]}},
    {label: 'points', pose: {turn: 0.5, mouth: 'rest', armR: {sh: 95, el: -10, hand: 'point'}, look: [0.7, 0]}},
    {label: 'surprised', pose: {eyes: 'wide', mouth: 'O', browL: {lift: 0.12, tilt: 8}, browR: {lift: 0.12, tilt: 8}, armL: {sh: 60, el: 60}, armR: {sh: 60, el: 60}}},
  ];
};

const T: React.FC<{x: number; y: number; s?: number; children: React.ReactNode; a?: 'middle' | 'start'}> = ({x, y, s = 30, children, a = 'middle'}) => (
  <text x={x} y={y} fontSize={s} fontWeight={700} textAnchor={a} fill="#272463" style={{fontFamily: FONT}}>{children}</text>
);

export const FlatGeoSheet: React.FC = () => {
  const rows: Who[] = ['nik', 'vik', 'gus'];
  const SC = 1.25;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#FCEBCB 0%,#F7D9A8 100%)'}}>
      <svg width={FG_SHEET_W} height={FG_SHEET_H}>
        <FlatDefs />
        <T x={40} y={70} s={56} a="start">VIK vs GUS · flat geometric rig sheet</T>
        {rows.map((who, ri) => {
          const y0 = 120 + ri * 960;
          const base = y0 + 760;
          const turns: [string, number][] = [['front', 0], ['3/4', Math.PI / 4], ['side', Math.PI / 2], ['back', Math.PI]];
          const poses = samplePoses(who);
          const hs = who === 'vik' ? 1.15 : 1.0;
          return (
            <g key={who}>
              <rect x={20} y={y0} width={FG_SHEET_W - 40} height={930} rx={30} fill="#FFFFFF" opacity={0.25} />
              <T x={50} y={y0 + 60} s={52} a="start">{who.toUpperCase()}</T>
              <g>
                {Object.entries(PAL[who]).map(([k, c], i) => (
                  <g key={k}>
                    <circle cx={70 + (i % 3) * 64} cy={y0 + 110 + Math.floor(i / 3) * 64} r={24} fill={c} />
                  </g>
                ))}
              </g>
              <T x={1020} y={y0 + 50} s={30}>turnaround</T>
              {turns.map(([lab, th], i) => (
                <g key={lab}>
                  <g transform={`translate(${330 + i * 230} ${base}) scale(${SC})`}><Puppet who={who} pose={{turn: th}} /></g>
                  <T x={330 + i * 230} y={base + 60}>{lab}</T>
                </g>
              ))}
              <T x={1990} y={y0 + 50} s={30}>sample poses</T>
              {poses.map((p, i) => (
                <g key={p.label}>
                  <g transform={`translate(${1310 + i * 230} ${base}) scale(${SC})`}><Puppet who={who} pose={p.pose} /></g>
                  <T x={1310 + i * 230} y={base + 60} s={26}>{p.label}</T>
                </g>
              ))}
              {/* mouths */}
              {MOUTHS.map((m, i) => (
                <g key={m}>
                  <g transform={`translate(${2330 + (i % 5) * 160} ${y0 + 140 + Math.floor(i / 5) * 200}) scale(${hs * 0.95})`}>
                    <Head who={who} pose={{mouth: m, puff: m === 'puffed' ? 1 : 0, eyes: who === 'vik' ? 'half' : 'open'}} />
                  </g>
                  <T x={2330 + (i % 5) * 160} y={y0 + 140 + Math.floor(i / 5) * 200 + 95} s={24}>{m}</T>
                </g>
              ))}
              {EXPR.map((e, i) => (
                <g key={e.label}>
                  <g transform={`translate(${2330 + (i % 5) * 160 + (i >= 5 ? 0 : 0)} ${y0 + 590 + Math.floor(i / 5) * 200}) scale(${hs * 0.95})`}>
                    <Head who={who} pose={e.pose} />
                  </g>
                  <T x={2330 + (i % 5) * 160} y={y0 + 590 + Math.floor(i / 5) * 200 + 95} s={24}>{e.label}</T>
                </g>
              ))}
              {(['open', 'point', 'fist'] as Hand[]).map((h, i) => (
                <g key={h}>
                  <g transform={`translate(${3260 + i * 150 + (i === 0 ? 0 : 0)} ${y0 + 790}) scale(3)`}>
                    <HandShape h={h} r={SPEC[who].handR} c={PAL[who].skin} />
                  </g>
                  <T x={3260 + i * 150} y={y0 + 900} s={24}>{h}</T>
                </g>
              ))}
              <T x={3110} y={y0 + 50} s={30}>mouths (lip-sync: rest · AI · E · O · MBP · FV)</T>
              <T x={3000} y={y0 + 505} s={30}>eyes + brows</T>
              <T x={3410} y={y0 + 700} s={30}>hands</T>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
