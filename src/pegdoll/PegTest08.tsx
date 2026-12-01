// Style test: first 18.6 s of Short #8 rebuilt in the peg-doll cut-out look.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from '../overlays/Captions';
import {Grain} from '../overlays/Grain';
import {useFontsReady} from '../overlays/fonts';
import {C, FONT} from '../theme';
import {BackyardBack, Foreground, H, Layer, Paper, W} from './Backyard';
import {
  Cam, CamKey, FPS, WordT, blink, bob, camAt, clamp, easeInOut, easeOut, lerp, mouthFlap, pop, pulse, ramp, wordAt,
} from './motion';
import {Mitten, PEG, PegDoll, PegHands, PegName, PegPose} from './PegDoll';
import {
  Balloon, ChipBag, GasBubble, Grill, Leaf, Mountain, Napkin, PicnicTable, PopStars, Sausages, Smoke, Snacks, Sticker, StickerDefs,
} from './props';
import WORDS_RAW from './words08.json';

const WORDS = WORDS_RAW as WordT[];
export const PEG08_SECONDS = 18.6;
export const PEG08_FRAMES = Math.round(PEG08_SECONDS * FPS);

// ---- word cues (from forced alignment of the real audio) ----
const w = (s: string, line?: number) => wordAt(WORDS, s, line);
const T = {
  nikLineEnd: w('seconds').end,
  seconds: w('seconds').start,
  easy: w('easy').start,
  breathEnd: w('breath').end,
  breath: w('breath').start,
  bets: w('bets').start,
  oxygen: w('oxygen', 4).start,
  air1: w('air', 4).start,
  vanishes: w('vanishes').start,
  pressure: w('pressure').start,
  drops: w('drops').start,
  jumping: w('jumping').start,
  mountain: w('mountain').start,
  blink: w('blink').start,
  ear: w('ear').start,
  pop: w('pop').start,
};
const NIK_WORDS = WORDS.filter((x) => x.line === 1);
const VIK_WORDS = WORDS.filter((x) => x.line === 2);

// ---- world layout ----
const NIK_X = 0;
const VIK_X = 900;
const GRILL_X = 1150;
const TABLE_X = -1000;
const TABLE_TOP = -170;

// ---- shots (cut on sentence boundaries; every shot ≤ 3 s) ----
type Shot = {id: string; from: number; to: number; cam: CamKey[]; ease?: (k: number) => number};
const S: Shot[] = [
  {id: 'balloon', from: 0, to: 2.0, cam: [[0, 80, -235, 2.7], [2.0, 50, -235, 2.9]]},
  {id: 'ask', from: 2.0, to: 3.9, cam: [[2.0, -20, -190, 4.0], [3.9, 20, -186, 4.3]]},
  {id: 'vik', from: 3.9, to: 5.95, cam: [[3.9, 960, -260, 2.35], [5.95, 1010, -270, 2.52]]},
  {id: 'grill', from: 5.95, to: 8.4, cam: [[5.95, 1110, -230, 3.3], [8.4, 1150, -215, 4.1]], ease: easeOut},
  {id: 'air', from: 8.4, to: 10.55, cam: [[8.4, -740, -400, 1.25], [10.55, -680, -410, 1.33]]},
  {id: 'vanish', from: 10.55, to: 12.0, cam: [[10.55, -930, -440, 1.9], [12.0, -980, -430, 2.0]]},
  {id: 'chips', from: 12.0, to: 13.6, cam: [[12.0, -1000, -240, 3.0], [13.6, -1000, -260, 4.2]], ease: easeOut},
  {id: 'mountain', from: 13.6, to: 16.45, cam: [[13.6, 0, -190, 2.15], [T.mountain, 0, -240, 1.95], [T.mountain + 0.6, 0, -610, 1.5], [16.45, 0, -640, 1.44]], ease: easeInOut},
  {id: 'ears', from: 16.45, to: PEG08_SECONDS, cam: [[16.45, 115, -255, 2.0], [PEG08_SECONDS, 110, -245, 2.18]]},
];

const shotAt = (t: number) => S.find((s) => t >= s.from && t < s.to) ?? S[S.length - 1];

// ---- characters ----
type Doll = {who: PegName; x: number; y?: number; pose: PegPose; mouth?: number; look?: number; hands?: PegHands; handsPop?: number; puff?: number; squash?: number; tilt?: number; seed: number};
const DollAt: React.FC<{d: Doll; t: number}> = ({d, t}) => (
  <g transform={`translate(${d.x} ${d.y ?? 0})`}>
    <PegDoll
      who={d.who}
      pose={d.pose}
      mouth={d.mouth ?? 0}
      look={d.look ?? 0}
      blink={d.pose === 'ears' ? 0 : blink(t, d.seed)}
      squash={(d.squash ?? 1) * bob(t, d.seed)}
      tilt={d.tilt ?? 0}
      hands={d.hands}
      handsPop={d.handsPop}
      puff={d.puff}
    />
  </g>
);

// mouth / face anchor helpers (match PegDoll geometry)
const faceY = (who: PegName) => {
  const s = PEG[who];
  return -s.h + s.w / 2 + s.w * 0.1;
};

// ---- the set dressing in the lawn layer ----
const TableSet: React.FC<{t: number}> = ({t}) => {
  const swell = clamp(ramp(t, T.pressure, T.drops + 0.1, easeOut));
  const jig = t > T.pressure ? Math.sin((t - T.pressure) * 26) * 2.5 * Math.exp(-(t - T.pressure) * 1.5) : 0;
  const lift = (t0: number, i: number) => {
    const d = Math.max(0, t - t0);
    return {
      dy: -d * (170 + 50 * i) - 40 * d * d,
      dx: Math.sin(d * (5 + i) + i) * 40 * Math.min(1, d * 3) + d * (i % 2 ? 60 : -50),
      rot: d * (220 + i * 60) * (i % 2 ? 1 : -1),
      flip: Math.cos(d * (7 + i)),
    };
  };
  const pieces: {x: number; y: number; kind: 'n' | 'l'; c?: string}[] = [
    {x: -230, y: -8, kind: 'n'},
    {x: -195, y: -16, kind: 'n', c: '#FFE3E8'},
    {x: 90, y: -6, kind: 'l'},
    {x: -110, y: -6, kind: 'l', c: '#C9D96B'},
    {x: 230, y: -6, kind: 'n', c: '#E6F4F1'},
    {x: 300, y: 150, kind: 'l', c: '#D9732B'},
    {x: -330, y: 160, kind: 'l'},
  ];
  return (
    <g transform={`translate(${TABLE_X} 0)`}>
      <PicnicTable />
      <g transform={`translate(0 ${TABLE_TOP})`}>
        <Snacks />
        <g transform={`translate(0 0) scale(${1 + 0.18 * swell} ${1 + 0.3 * swell})`}>
          <ChipBag swell={swell} wobble={jig} />
        </g>
      </g>
      {pieces.map((p, i) => {
        const l = lift(T.drops + i * 0.05, i);
        const k = t >= T.drops ? l : {dx: 0, dy: 0, rot: 0, flip: 1};
        return (
          <g key={i} transform={`translate(${p.x + k.dx} ${TABLE_TOP + p.y + k.dy}) rotate(${k.rot}) scale(1 ${0.35 + 0.65 * Math.abs(k.flip)})`}>
            {p.kind === 'n' ? <Napkin c={p.c} /> : <Leaf c={p.c} />}
          </g>
        );
      })}
    </g>
  );
};

const GrillSet: React.FC<{t: number}> = ({t}) => (
  <g transform={`translate(${GRILL_X} 0)`}>
    <Grill t={t} />
    <g transform="translate(0 -212)">
      <Smoke t={t} />
      <Sausages t={t} />
    </g>
  </g>
);

// O2 / N2 bubbles floating over the table area
const BUBBLES = [
  {x: -1010, y: -640, o: true}, {x: -880, y: -430, o: false}, {x: -760, y: -680, o: false}, {x: -610, y: -500, o: true},
  {x: -470, y: -700, o: false}, {x: -1110, y: -420, o: false}, {x: -370, y: -480, o: false}, {x: -860, y: -560, o: false},
  {x: -520, y: -330, o: false}, {x: -980, y: -790, o: false},
];
const Bubbles: React.FC<{t: number}> = ({t}) => {
  let n2 = 0;
  return (
    <g>
      {BUBBLES.map((b, i) => {
        const at = b.o ? T.oxygen + (i ? 0.1 : 0) : T.air1 + (n2++) * 0.05;
        let p = pop(t, at);
        const gone = b.o ? clamp((t - T.vanishes - 0.04 * i) / 0.18) : 0;
        if (gone >= 1) return null;
        p *= 1 - easeOut(gone);
        const fx = Math.sin(t * 1.3 + i) * 14;
        const fy = Math.cos(t * 1.1 + i * 2) * 12;
        return (
          <g key={i}>
            <Sticker x={b.x + fx} y={b.y + fy} p={p} s={b.o ? 1.25 : 1}>
              <GasBubble label={b.o ? 'O2' : 'N2'} c={b.o ? '#FFB547' : '#CFE3EC'} r={58} />
            </Sticker>
            {b.o && gone > 0 ? (
              <g transform={`translate(${b.x + fx} ${b.y + fy})`}>
                <PopStars k={gone} r={110} n={6} seed={i} />
              </g>
            ) : null}
          </g>
        );
      })}
    </g>
  );
};

// ---- per-shot cast ----
const castFor = (shot: Shot, t: number): {dolls: Doll[]; extra?: React.ReactNode; front?: React.ReactNode} => {
  const nikMouth = mouthFlap(t, NIK_WORDS);
  const vikMouth = mouthFlap(t, VIK_WORDS);
  const vikPuff = easeOut(clamp((t - T.breathEnd) / 0.2));
  const vikPose: PegPose = t >= T.breathEnd ? 'puffed' : 'smug';
  const vik: Doll = {
    who: 'vik', x: VIK_X, pose: vikPose, mouth: vikMouth, puff: vikPuff, hands: 'tongs', look: 0.15, seed: 3, tilt: -2,
    squash: 1 + pulse(t, [T.easy, T.breath], 0.1) + 0.03 * vikPuff,
  };
  if (shot.id === 'balloon' || shot.id === 'ask') {
    // 3 puffs at frames 0, 7, 14; then the balloon is tied off and floats; Nik turns to camera
    const puffs = [0, 7 / FPS, 14 / FPS];
    const rel = t >= 0.6 ? 1 : 0;
    const r = 26 + puffs.reduce((a, p0, i) => a + [14, 14, 12][i] * pop(t, p0, {damping: 8, stiffness: 300, mass: 0.5}), 0);
    const cyc = t < 0.6 ? 1 - ((t * FPS) % 7) / 7 : 0;
    const look = lerp(0.6, 0, ramp(t, 0.55, 0.8));
    const fy = faceY('nik');
    const mx = 176 * (0.11 * 0.6 + 0.04 * 0.6);
    const my = fy + 176 * 0.15;
    const k = rel ? pop(t, 0.6, {damping: 11, stiffness: 120, mass: 0.8}) : 0;
    const floatX = 170 + Math.sin(t * 1.7) * 10;
    const floatY = -330 + Math.sin(t * 2.3) * 12;
    const bx = lerp(mx + 14, floatX, k);
    const by = lerp(my, floatY, k);
    const rot = lerp(90, 8 + Math.sin(t * 1.7) * 6, k);
    const nik: Doll = {
      who: 'nik', x: NIK_X, pose: t < 0.6 ? 'puffed' : 'talk', puff: cyc, mouth: t < 0.6 ? 0 : nikMouth, look, seed: 1,
      squash: 1 + pulse(t, [T.seconds], 0.1) + (t < 0.6 ? 0.03 * cyc : 0),
    };
    const balloon = (
      <g>
        {k > 0 ? <path d={`M ${176 * 0.47} -110 Q ${bx - 40} ${(by - 110) / 2} ${bx} ${by}`} stroke="#FFF6E4" strokeWidth={3} fill="none" /> : null}
        <g transform={`translate(${bx} ${by}) rotate(${rot})`}>
          <Sticker x={0} y={0} p={1}>
            <Balloon r={r} squash={1 + 0.06 * Math.sin(t * 30) * (t < 0.6 ? 1 : 0)} />
          </Sticker>
        </g>
        {t < 0.6 ? <Mitten x={mx + 30} y={my + 16} r={26} rot={-20} skin={PEG.nik.skin} shade={PEG.nik.skinShade} flip /> : null}
        {k > 0 ? <Mitten x={176 * 0.52} y={-105} r={24} rot={-10} skin={PEG.nik.skin} shade={PEG.nik.skinShade} flip /> : null}
      </g>
    );
    return {dolls: [nik], front: balloon};
  }
  if (shot.id === 'vik' || shot.id === 'grill') {
    return {dolls: [vik]};
  }
  if (shot.id === 'air' || shot.id === 'vanish' || shot.id === 'chips') {
    const nik: Doll = {who: 'nik', x: NIK_X - 400, pose: t > T.drops ? 'shock' : 'idle', look: -0.5, seed: 1};
    return {dolls: [nik, {...vik, x: VIK_X - 200}]};
  }
  if (shot.id === 'mountain') {
    const hop = clamp((t - T.jumping) / 0.45);
    const hopY = hop > 0 && hop < 1 ? -130 * Math.sin(Math.PI * hop) : 0;
    const m = pop(t, T.mountain, {damping: 10, stiffness: 200, mass: 0.7});
    const nik: Doll = {
      who: 'nik', x: NIK_X, y: hopY - 480 * m, pose: t >= T.mountain ? 'shock' : 'idle', look: 0, seed: 1,
      squash: 1 + pulse(t, [T.jumping, T.mountain + 0.15], 0.14),
    };
    return {
      dolls: [nik],
      extra: m > 0 ? (
        <g transform={`scale(${Math.min(1.1, m) ** 0.5} ${m})`}>
          <g filter="url(#sticker)">
            <Mountain h={480} />
          </g>
        </g>
      ) : null,
    };
  }
  // ears
  const eh = pop(t, T.ear);
  const nik: Doll = {
    who: 'nik', x: NIK_X, pose: t >= T.ear ? 'ears' : 'shock', hands: 'ears', handsPop: eh, seed: 1,
    squash: 1 + pulse(t, [T.ear, T.pop], 0.13),
  };
  const vik2: Doll = {who: 'vik', x: 265, pose: 'puffed', puff: 1, hands: 'ears', handsPop: pop(t, T.ear + 0.1), seed: 3, squash: 1.03 + pulse(t, [T.pop + 0.05], 0.1), look: -0.3};
  const k = clamp((t - T.pop) / 0.55);
  const nfy = faceY('nik') + 176 * 0.1;
  const vfy = faceY('vik') + 150 * 0.1;
  return {
    dolls: [vik2, nik],
    front: (
      <g>
        <g transform={`translate(${-115} ${nfy})`}><PopStars k={k} r={170} n={5} dir={Math.PI} /></g>
        <g transform={`translate(${115} ${nfy})`}><PopStars k={k} r={170} n={5} dir={0} /></g>
        <g transform={`translate(${265 - 100} ${vfy})`}><PopStars k={clamp(k - 0.05)} r={120} n={4} dir={Math.PI} /></g>
        <g transform={`translate(${265 + 100} ${vfy})`}><PopStars k={clamp(k - 0.05)} r={120} n={4} dir={0} /></g>
      </g>
    ),
  };
};

// ---- cards (Flow-version card style, popping in on the word) ----
const Card: React.FC<{t: number; at: number; until: number; label?: string; word: string; y: number; big?: boolean}> = ({t, at, until, label, word, y, big}) => {
  if (t < at || t >= until) return null;
  const p = pop(t, at);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: `${y * 100}%`, display: 'flex', justifyContent: 'center', fontFamily: FONT}}>
      <div
        style={{
          transform: `translateY(-50%) scale(${0.3 + 0.7 * p}) rotate(${(1 - p) * -6 - 1.5}deg)`,
          opacity: Math.min(1, p * 2),
          background: `linear-gradient(170deg, ${C.indigo} 0%, ${C.indigoDeep} 100%)`,
          border: `${big ? 10 : 7}px solid ${C.accent}`,
          borderRadius: big ? 34 : 24,
          padding: big ? '22px 44px 14px' : '10px 30px 4px',
          textAlign: 'center',
          boxShadow: `0 ${big ? 12 : 8}px 0 ${C.ink}, 0 18px 40px rgba(20,16,60,0.45)`,
          maxWidth: 0.9 * W,
        }}
      >
        {label ? <div style={{color: C.accent, fontWeight: 800, fontSize: big ? 44 : 36, letterSpacing: 5, textTransform: 'uppercase', lineHeight: 1}}>{label}</div> : null}
        <div style={{color: C.white, fontWeight: 800, fontSize: big ? 104 : 64, lineHeight: 1.05, textShadow: big ? `0 6px 0 ${C.ink}` : undefined, whiteSpace: 'pre'}}>{word}</div>
      </div>
    </div>
  );
};

export const PegTest08: React.FC = () => {
  useFontsReady();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const shot = shotAt(t);
  const cam: Cam = camAt(shot.cam, t, shot.ease ?? ((k) => k));
  const {dolls, extra, front} = castFor(shot, t);
  return (
    <AbsoluteFill style={{background: C.indigoDeep}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
        <StickerDefs />
        <BackyardBack cam={cam} t={t} />
        <Layer cam={cam} p={1}>
          {shot.id === 'air' || shot.id === 'vanish' ? <Bubbles t={t} /> : null}
          {extra}
          <GrillSet t={t} />
          {dolls.map((d, i) => (
            <DollAt key={`${d.who}${i}`} d={d} t={t} />
          ))}
          <TableSet t={t} />
          {front}
        </Layer>
        <Layer cam={cam} p={1.25}>
          <Foreground />
        </Layer>
        <Paper />
      </svg>
      <Grain frame={frame} opacity={0.05} />
      <Card t={t} at={-0.25} until={2.0} word={'NO OXYGEN\nFOR 5 SECONDS?'} y={0.15} big />
      <Card t={t} at={T.bets} until={8.4} label="The bet" word="VIK'S BARBECUE" y={0.86} />
      <Card t={t} at={T.oxygen} until={12.0} label="Oxygen" word="= 21% OF AIR" y={0.1} />
      <Card t={t} at={T.jumping} until={16.45} label="Like jumping" word="2 KM UP A MOUNTAIN" y={0.09} />
      <Captions words={WORDS} />
      <Audio src={staticFile('pegdoll/audio08.wav')} />
    </AbsoluteFill>
  );
};
