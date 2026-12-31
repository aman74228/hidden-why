// Short #17, Part 3: the departing train (an open car behind a small engine) and the country it runs into.
// The car is drawn in three planes round the actor plane (112): its back wall and bench behind Vik, its floor and
// frame on his plane, its low front wall (which hides his legs when he sits) in front of him.
import React from 'react';
import {circleD, ellipseD, rrectD} from '../flatgeo/style';
import {C17P, Mountains} from './props17';
import {Prop16} from './scenes/kit16';
import {hash} from './physics';

export const CAR_W = 1300, CAR_FLOOR = -110, CAR_WALL = 170, BENCH_SEAT = 100; // px above the car's floor
const GREEN = '#2E5240', GREEN_DK = '#21402F', CREAM = C17P.cream;
const sin = Math.sin, cos = Math.cos;
// the bench along the car's back wall (Vik sits on it, facing us), the back wall, the canopy's back posts
const CarBack: React.FC = () => (
  <g>
    <path d={rrectD(0, CAR_FLOOR - CAR_WALL, CAR_W, CAR_WALL, 0)} fill={GREEN_DK} />
    <path d={rrectD(60, CAR_FLOOR - BENCH_SEAT - 18, CAR_W - 120, 22, 6)} fill={C17P.wood} />
    <path d={rrectD(60, CAR_FLOOR - BENCH_SEAT - 230, CAR_W - 120, 30, 8)} fill={C17P.woodDk} />
    {[0.15, 0.5, 0.85].map((u) => <path key={u} d={rrectD(u * CAR_W - 8, CAR_FLOOR - BENCH_SEAT - 220, 16, 210, 4)} fill={C17P.woodDk} />)}
    {[20, CAR_W - 40].map((x) => <path key={x} d={rrectD(x, CAR_FLOOR - 640, 20, 640 - CAR_WALL, 4)} fill="#5E3C26" />)}
  </g>
);
// the floor, the frame and the wheels (they turn: roll = distance travelled)
const CarFrame: React.FC<{roll: number}> = ({roll}) => (
  <g>
    <path d={rrectD(-10, CAR_FLOOR, CAR_W + 20, 30, 4)} fill="#5E3C26" />
    <path d={rrectD(30, CAR_FLOOR + 30, CAR_W - 60, 26, 4)} fill="#1E2A26" />
    {[170, 420, CAR_W - 420, CAR_W - 170].map((x) => <g key={x} transform={`translate(${x} -40)`}><path d={circleD(0, 0, 44)} fill="#24262E" /><path d={circleD(0, 0, 14)} fill="#8E96A2" /><path d={`M ${-36 * cos(roll / 44)} ${-36 * sin(roll / 44)} L ${36 * cos(roll / 44)} ${36 * sin(roll / 44)}`} stroke="#8E96A2" strokeWidth={8} /></g>)}
    <path d={rrectD(CAR_W, CAR_FLOOR + 30, 70, 14, 4)} fill="#1E2A26" />
  </g>
);
// the low front wall (green, a cream band) and the canopy over the whole car on its front posts
const CarFront: React.FC = () => (
  <g>
    <path d={rrectD(0, CAR_FLOOR - CAR_WALL, CAR_W, CAR_WALL, 8)} fill={GREEN} />
    <path d={rrectD(0, CAR_FLOOR - CAR_WALL + 34, CAR_W, 26, 0)} fill={CREAM} />
    <path d={rrectD(0, CAR_FLOOR - CAR_WALL - 14, CAR_W, 18, 6)} fill="#5E3C26" />
    {[20, CAR_W - 40].map((x) => <path key={x} d={rrectD(x, CAR_FLOOR - 640, 20, 640 - CAR_WALL, 4)} fill="#6E4A30" />)}
    <path d={`M -40 ${CAR_FLOOR - 640} L ${CAR_W + 40} ${CAR_FLOOR - 640} L ${CAR_W + 10} ${CAR_FLOOR - 700} L -10 ${CAR_FLOOR - 700} Z`} fill={GREEN_DK} />
    <path d={rrectD(-40, CAR_FLOOR - 650, CAR_W + 80, 14, 4)} fill={CREAM} />
  </g>
);
// the engine (in front of the car, to the right), with a puff of steam that streams back over the car
const Engine: React.FC<{roll: number; t: number; v: number}> = ({roll, t, v}) => (
  <g>
    <path d={rrectD(0, -560, 760, 420, 30)} fill="#24302C" />
    <path d={rrectD(-10, -620, 300, 480, 12)} fill={GREEN_DK} />
    <path d={rrectD(40, -580, 200, 150, 10)} fill={C17P.glass} />
    <path d={rrectD(560, -760, 90, 220, 10)} fill="#1A1E1C" />
    <path d={rrectD(540, -790, 130, 40, 10)} fill="#1A1E1C" />
    <path d={rrectD(0, -160, 780, 40, 6)} fill="#1E2A26" />
    {[120, 340, 560].map((x) => <g key={x} transform={`translate(${x} -70)`}><path d={circleD(0, 0, 70)} fill="#9A2E2A" /><path d={circleD(0, 0, 18)} fill="#24262E" /><path d={`M ${-58 * cos(roll / 70)} ${-58 * sin(roll / 70)} L ${58 * cos(roll / 70)} ${58 * sin(roll / 70)}`} stroke="#24262E" strokeWidth={10} /></g>)}
    {Array.from({length: 7}).map((_, i) => {
      const k = ((t * 2.2 + i / 7) % 1), s = 60 + 140 * k;
      return <path key={i} d={circleD(600 - k * (260 + 0.35 * v), -800 - 260 * k + 30 * sin(i * 2.1), s)} fill="#F2F0EC" opacity={0.75 * (1 - k)} />;
    })}
  </g>
);
// the whole train at time t: rear = the car's rear end (world x); v = its speed (px/s), roll = distance travelled
export const trainEls = (rear: number, roll: number, t: number, v: number, id: string) => (
  <>
    <Prop16 x={rear} d={118} name={`carB-${id}`} lit={false}><CarBack /></Prop16>
    <Prop16 x={rear} d={113} name={`carF-${id}`} lit={false}><CarFrame roll={roll} /></Prop16>
    <Prop16 x={rear} d={108} name={`carW-${id}`} lit={false}><CarFront /></Prop16>
    <Prop16 x={rear + CAR_W + 90} d={112} name={`eng-${id}`} lit={false}><Engine roll={roll} t={t} v={v} /></Prop16>
  </>
);
// the rails (on the street's ground, from the platform on)
export const railsEl = (x0: number, x1: number) => (
  <Prop16 x={0} d={111} name="rails" lit={false}>
    <path d={rrectD(x0, -14, x1 - x0, 14, 0)} fill="#6E6A66" />
    {Array.from({length: Math.floor((x1 - x0) / 120)}).map((_, i) => <path key={i} d={rrectD(x0 + i * 120, -8, 60, 10, 2)} fill="#5E4A3A" />)}
  </Prop16>
);
// past the platform: the last of the city, then hills, trees and telegraph poles, the Alps rising far behind
export const countryEls = (t: number, alps: number, alpsX = 10000, cityK = 1) => (
  <>
    <Prop16 x={0} d={700} name="cityEnd" lit={false}><g opacity={cityK}>
      {[5600, 6900, 8100].map((x, i) => <g key={x} transform={`translate(${x} 0)`}><path d={rrectD(-560, -1500 + 160 * i, 1120, 1500 - 160 * i, 0)} fill={['#C8BBA6', '#BCB09C', '#B4A994'][i]} />{Array.from({length: 4}).map((_, f) => Array.from({length: 5}).map((_, c) => <path key={`${f}${c}`} d={rrectD(-480 + c * 200, -1380 + 160 * i + f * 280, 90, 150, 4)} fill="#8E9CAA" />))}</g>)}
    </g></Prop16>
    <Prop16 x={0} d={2600} name="alps" lit={false}><g opacity={alps}><g transform={`translate(${alpsX - 900} 0) scale(1.1)`}><Mountains snow={1} c="#9AB0CA" /></g><g transform={`translate(${alpsX + 1300} 0) scale(1.4)`}><Mountains snow={1} c="#8EA6C2" /></g></g></Prop16>
    <Prop16 x={0} d={520} name="hills" lit={false}>
      <path d={`M 8400 0 Q 9400 -900 10600 -520 Q 11800 -160 12900 -760 Q 14200 -1200 15600 -600 Q 16800 -200 18400 -820 L 18400 0 Z`} fill="#7E9E6A" />
      <path d={`M 9800 0 Q 11000 -520 12400 -300 Q 13600 -120 15000 -460 Q 16400 -700 18400 -300 L 18400 0 Z`} fill="#6A8E5A" />
    </Prop16>
    <Prop16 x={0} d={240} name="trees" lit={false}>
      {Array.from({length: 22}).map((_, i) => { const x = 8600 + i * 420 + 160 * hash(i, 3), h = 260 + 160 * hash(i, 4); return <g key={i} transform={`translate(${x} 0)`}><path d={rrectD(-10, -h * 0.4, 20, h * 0.4, 4)} fill="#5E4A3A" /><path d={ellipseD(0, -h * 0.62, h * 0.3, h * 0.4)} fill={i % 2 ? '#4E7A52' : '#5E8A5A'} /></g>; })}
    </Prop16>
    <Prop16 x={0} d={150} name="poles" lit={false}>
      {Array.from({length: 14}).map((_, i) => <g key={i} transform={`translate(${8300 + i * 760} 0)`}><path d={rrectD(-9, -900, 18, 900, 4)} fill="#6E5A46" /><path d={rrectD(-70, -860, 140, 14, 4)} fill="#6E5A46" /></g>)}
      <path d={`M 8300 -846 ${Array.from({length: 13}).map((_, i) => `Q ${8300 + i * 760 + 380} -790 ${8300 + (i + 1) * 760} -846`).join(' ')}`} stroke="#4E4A46" strokeWidth={3} fill="none" />
    </Prop16>
    <Prop16 x={0} d={112} name="verge" lit={false}><path d={rrectD(8050, -4, 12000, 4, 0)} fill="#7E9E6A" /></Prop16>
  </>
);
// three mornings over the lens (screen space): a short night between them, then each dawn in its own colour
export const Mornings: React.FC<{t: number; at: number[]; w: number; h: number}> = ({t, at, w, h}) => {
  const night = at.slice(1).reduce((a, m) => Math.max(a, Math.max(0, 1 - Math.abs(t - (m - 0.08)) / 0.1)), 0);
  const cols = ['#FFB08A', '#FFD27A', '#CFE6FF'];
  const i = at.filter((a) => t >= a - 0.08).length - 1;
  if (i < 0) return null;
  const k = Math.min(1, (t - at[i] + 0.08) / 0.2);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      <rect x={0} y={0} width={w} height={h} fill={cols[i]} opacity={0.14 * k} />
      <rect x={0} y={0} width={w} height={h} fill="#141C3A" opacity={0.42 * night} />
    </svg>
  );
};
