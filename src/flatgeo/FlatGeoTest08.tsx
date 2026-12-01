// Style test #2: Short #8 opening in the flat-geometric puppet style.
// Characters animate on twos (12 fps poses); camera, parallax and props run at 30 fps.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from '../overlays/Captions';
import {Grain} from '../overlays/Grain';
import {useFontsReady} from '../overlays/fonts';
import {C, FONT} from '../theme';
import {Cam, CamKey, FPS, WordT, blink, camAt, clamp, easeInOut, easeOut, lerp, pop, pulse, wordAt} from '../pegdoll/motion';
import WORDS_RAW from '../pegdoll/words08.json';
import {Foreground, GeoBackyardBack, H, Layer, W} from './GeoBackyard';
import {GeoBalloon, GeoChipBag, GeoGrill, GeoLeaf, GeoNapkin, GeoSausages, GeoSmoke, GeoSnacks, GeoTable, GeoTongs, PopBurst} from './geoprops';
import {lipSync} from './lipsync';
import {Pose, Puppet, SPEC, handPos, headCenter} from './Rig';
import {FlatDefs, Who} from './style';

const WORDS = WORDS_RAW as WordT[];
export const FG08_SECONDS = 18.6;
export const FG08_FRAMES = Math.round(FG08_SECONDS * FPS);

const w = (s: string, line?: number) => wordAt(WORDS, s, line);
const T = {
  seconds: w('seconds').start,
  five: w('five').start,
  easy: w('easy').start,
  breath: w('breath').start,
  breathEnd: w('breath').end,
  bets: w('bets').start,
  oxygen: w('oxygen', 4).start,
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

const TABLE_X = -1000;
const TABLE_TOP = -172;
const GRILL_X = 1150;
const GRATE_Y = -240;

type Shot = {id: string; from: number; to: number; cam: CamKey[]; ease?: (k: number) => number};
const SHOTS: Shot[] = [
  {id: 'balloon', from: 0, to: 2.0, cam: [[0, 110, -235, 2.3], [2.0, 80, -240, 2.45]]},
  {id: 'ask', from: 2.0, to: 3.9, cam: [[2.0, -10, -250, 3.5], [3.9, 20, -246, 3.8]]},
  {id: 'vik', from: 3.9, to: 5.95, cam: [[3.9, 1020, -385, 1.95], [5.95, 990, -395, 2.1]]},
  {id: 'grill', from: 5.95, to: 8.4, cam: [[5.95, 1050, -330, 2.2], [8.4, 1150, -265, 3.3]], ease: easeOut},
  {id: 'air', from: 8.4, to: 10.55, cam: [[8.4, -700, -340, 1.18], [10.55, -650, -350, 1.25]]},
  {id: 'vanish', from: 10.55, to: 12.0, cam: [[10.55, -930, -360, 1.75], [12.0, -980, -350, 1.85]]},
  {id: 'chips', from: 12.0, to: 13.6, cam: [[12.0, -1000, -235, 2.8], [13.6, -1000, -255, 4.0]], ease: easeOut},
  {id: 'jump', from: 13.6, to: 16.45, cam: [[13.6, 0, -270, 2.15], [14.0, 0, -300, 2.05], [15.4, 0, -560, 1.55], [16.45, 0, -620, 1.45]], ease: easeInOut},
  {id: 'ears', from: 16.45, to: FG08_SECONDS, cam: [[16.45, 130, -310, 1.9], [FG08_SECONDS, 115, -300, 2.06]]},
];
const shotAt = (t: number) => SHOTS.find((s) => t >= s.from && t < s.to) ?? SHOTS[SHOTS.length - 1];

const twos = (t: number) => Math.floor(t * 12 + 1e-6) / 12;
const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const breathe = (t: number, ph = 0) => 0.5 + 0.5 * Math.sin(t * 2.3 + ph);
const bobSq = (t: number, ph = 0) => 1 + 0.015 * Math.sin(t * 2 * Math.PI * 0.8 + ph);

// ---------------- Nik ----------------
const NIK_HC = headCenter('nik');
const NIK_R = SPEC.nik.headR;
const nikMouthPos = (turn: number): [number, number] => [NIK_R * Math.sin(turn) * 0.92, NIK_HC[1] + SPEC.nik.mouthY * NIK_R];

const nikX = (t: number) => (t >= 8.4 && t < 13.6 ? -440 : 0);

const nikPose = (t: number): Pose => {
  const lidBlink = blink(t, 1);
  const base: Pose = {breathe: breathe(t), squash: bobSq(t), lid: lidBlink};
  if (t < 3.9) {
    if (t < 0.6) {
      const cyc = 1 - ((t * FPS) % 7) / 7; // cheeks fill on each puff
      const [mx, my] = nikMouthPos(0.7);
      return {
        ...base, turn: 0.7, mouth: 'puffed', puff: cyc, eyes: 'open', lid: 0,
        browL: {lift: 0.1, tilt: 6}, browR: {lift: 0.1, tilt: 6}, squash: 1 + 0.03 * cyc,
        armR: {target: [mx + 34, my + 14], hand: 'fist', elbowDown: true},
        armL: {target: [mx + 14, my + 26], hand: 'fist', elbowDown: true},
        headTilt: 4,
      };
    }
    const k = easeOut(ramp(t, 0.6, 0.85));
    const talk = lipSync(t, NIK_WORDS);
    const gesture = easeOut(ramp(t, T.five - 0.15, T.five + 0.1));
    return {
      ...base,
      turn: lerp(0.7, 0, k),
      headTilt: lerp(4, -10, k),
      headNod: t < 0.7 ? 4 : 0, // anticipation dip before the turn
      browL: {lift: 0.16, tilt: 8},
      browR: {lift: 0.04},
      eyes: 'open',
      look: [0, -0.1],
      mouth: talk ?? 'rest',
      squash: bobSq(t) + pulse(t, [T.seconds], 0.1),
      armR: {sh: 18, el: 12, hand: 'fist'}, // holds the balloon string
      armL: {sh: lerp(10, 75, gesture), el: lerp(8, 70, gesture), hand: gesture > 0.5 ? 'open' : 'fist', wr: -10},
    };
  }
  if (t < 13.6) {
    const startled = t >= T.drops;
    return {
      ...base, turn: -0.35, look: [-0.6, startled ? -0.4 : 0],
      eyes: startled ? 'wide' : 'open', mouth: startled ? 'O' : 'rest',
      browL: startled ? {lift: 0.16, tilt: 10} : {lift: 0.04}, browR: startled ? {lift: 0.16, tilt: 10} : {},
      squash: bobSq(t) + pulse(t, [T.drops], 0.1),
      armL: startled ? {sh: 40, el: 30, hand: 'open'} : {sh: 8, el: 6}, armR: startled ? {sh: 40, el: 30, hand: 'open'} : {sh: 8, el: 6},
      lean: startled ? -3 : 0,
    };
  }
  if (t < 16.45) {
    // anticipation crouch -> jump on "jumping" -> land -> look up at the mountains -> blink
    const crouch = clamp(1 - Math.abs(t - (T.jumping - 0.05)) / 0.15);
    const air = ramp(t, T.jumping, T.jumping + 0.6);
    const inAir = air > 0 && air < 1;
    const lift = inAir ? Math.sin(Math.PI * air) * 240 : 0;
    const land = clamp(1 - Math.abs(t - (T.jumping + 0.62)) / 0.12);
    const up = easeOut(ramp(t, 14.6, 15.2));
    const blinkHard = t >= T.blink && t < T.blink + 0.25;
    return {
      ...base,
      lift,
      squash: 1 - 0.12 * crouch - 0.1 * land + (inAir ? 0.12 * Math.cos(Math.PI * air) : 0) + 0.01 * Math.sin(t * 5),
      armL: inAir ? {sh: 150, el: 10, hand: 'open'} : {sh: 8 - 25 * crouch, el: 10},
      armR: inAir ? {sh: 150, el: 10, hand: 'open'} : {sh: 8 - 25 * crouch, el: 10},
      legL: {hip: inAir ? 18 : 4, knee: inAir ? 30 : 30 * crouch},
      legR: {hip: inAir ? 18 : 4, knee: inAir ? 30 : 30 * crouch},
      eyes: blinkHard ? 'shut' : 'wide', mouth: inAir ? 'AI' : 'O',
      headTilt: -12 * up, look: [0, -0.8 * up],
      browL: {lift: 0.14, tilt: 8}, browR: {lift: 0.14, tilt: 8},
    };
  }
  // ears: anticipation (arms out) then clap to ears on "ear"; squash on "pop"
  const pre = ramp(t, T.ear - 0.2, T.ear);
  const clap = t >= T.ear + 0.05;
  const R = NIK_R;
  return {
    ...base,
    eyes: clap ? 'squeeze' : 'wide',
    mouth: clap ? 'grimace' : 'O',
    browL: clap ? {tilt: -18, lift: -0.03} : {lift: 0.15, tilt: 10},
    browR: clap ? {tilt: -18, lift: -0.03} : {lift: 0.15, tilt: 10},
    squash: bobSq(t) + pulse(t, [T.ear + 0.05, T.pop], 0.12),
    armL: clap ? {target: [NIK_HC[0] - R * 1.08, NIK_HC[1] + R * 0.32], hand: 'open'} : {sh: 8 + 95 * pre, el: 10 + 30 * pre, hand: 'open'},
    armR: clap ? {target: [NIK_HC[0] + R * 1.08, NIK_HC[1] + R * 0.32], hand: 'open'} : {sh: 8 + 95 * pre, el: 10 + 30 * pre, hand: 'open'},
  };
};

// ---------------- Vik ----------------
const VIK_HC = headCenter('vik');
const vikX = (t: number) => (t >= 16.45 ? 300 : 900);
const SMUG = {lidL: 0.62, lidR: 0.36, browR: {lift: 0.22, tilt: -4}, browL: {lift: -0.05, tilt: -13}};

const vikPose = (t: number): Pose => {
  const base: Pose = {breathe: breathe(t, 1), squash: bobSq(t, 1.3), lid: blink(t, 3)};
  const pinch = {target: [VIK_HC[0] + 4, VIK_HC[1] + 10] as [number, number], hand: 'fist' as const, elbowDown: true};
  if (t < T.breathEnd) {
    // flipping sausages facing the grill, then turns to camera with a smug brow raise
    const flip = ramp(t, 3.92, 4.18);
    const turnK = easeOut(ramp(t, 4.12, 4.38));
    const antic = clamp(1 - Math.abs(t - 4.1) / 0.08);
    const talk = lipSync(t, VIK_WORDS);
    const smug = easeOut(ramp(t, T.easy - 0.08, T.easy + 0.1));
    return {
      ...base,
      turn: lerp(0.95, 0, turnK),
      lean: -3 * antic + 2 * (1 - turnK),
      eyes: 'half',
      lidL: lerp(0.5, SMUG.lidL, smug), lidR: lerp(0.5, SMUG.lidR, smug),
      browR: {lift: 0.22 * smug, tilt: -4 * smug}, browL: {lift: -0.05 * smug, tilt: -13 * smug},
      look: [lerp(0.8, 0.15, turnK), 0],
      mouth: talk ?? 'smirk',
      headTilt: 5 * smug,
      squash: bobSq(t, 1.3) + pulse(t, [T.easy, T.breath], 0.08),
      armR: turnK < 0.5 ? {target: [210, -300 - 60 * Math.sin(Math.PI * flip)], hand: 'fist', wr: 10} : {sh: 25, el: 75, hand: 'fist'},
      armL: {sh: 10, el: 8},
    };
  }
  const inhale = easeOut(ramp(t, T.breathEnd, T.breathEnd + 0.3));
  const holding = t >= T.breathEnd + 0.33;
  const flinch = t >= T.pop && t < T.pop + 0.35;
  return {
    ...base,
    turn: t >= 16.45 ? -0.2 : 0,
    eyes: flinch ? 'squeeze' : 'wide',
    browL: {lift: 0.12, tilt: 6}, browR: {lift: 0.16, tilt: 4},
    mouth: holding ? 'puffed' : 'O',
    puff: holding ? 1 : 0,
    headNod: holding ? 0 : -8 * inhale,
    lean: holding ? 0 : -4 * inhale,
    squash: (holding ? 1.04 + 0.012 * Math.sin(t * 9) : 1 + 0.07 * inhale) + pulse(t, [T.pop + 0.04], 0.08),
    breathe: holding ? 1 : inhale,
    armL: holding ? pinch : {sh: 10 + 20 * inhale, el: 8},
    armR: {sh: 25, el: 75, hand: 'fist'},
    look: t >= 16.45 ? [-0.5, 0] : [0, 0],
  };
};

// follow-through: hair / coat lag behind head and body motion
const withFollow = (fn: (t: number) => Pose, t: number): Pose => {
  const p = fn(t);
  const q = fn(t - 1 / 12);
  const dTilt = (q.headTilt ?? 0) - (p.headTilt ?? 0);
  const dLift = (q.lift ?? 0) - (p.lift ?? 0);
  const dLean = (q.lean ?? 0) - (p.lean ?? 0);
  const dTurn = (q.turn ?? 0) - (p.turn ?? 0);
  return {...p, hairSway: dTilt * 1.4 + dLift * 0.06 + dTurn * 20, coatSway: dLean * 1.5 - dLift * 0.04 + dTurn * 8};
};

// ---------------- set dressing ----------------
const TableSet: React.FC<{t: number}> = ({t}) => {
  const swell = easeOut(ramp(t, T.pressure, T.drops + 0.15));
  const jig = t > T.pressure ? Math.sin((t - T.pressure) * 26) * 2.5 * Math.exp(-(t - T.pressure) * 1.5) : 0;
  const pieces: {x: number; y: number; kind: 'n' | 'l'; c?: string}[] = [
    {x: -232, y: -8, kind: 'n'}, {x: -196, y: -16, kind: 'n', c: '#FFE3E8'}, {x: 90, y: -6, kind: 'l'},
    {x: -110, y: -6, kind: 'l', c: '#C9D96B'}, {x: 225, y: -6, kind: 'n', c: '#E6F4F1'}, {x: 320, y: 160, kind: 'l', c: '#D9732B'},
    {x: -340, y: 168, kind: 'l'}, {x: 60, y: 190, kind: 'l', c: '#E8B23A'},
  ];
  // a little breeze before, then the lift-off on "drops"
  return (
    <g transform={`translate(${TABLE_X} 0)`}>
      <GeoTable />
      <g transform={`translate(0 ${TABLE_TOP})`}>
        <GeoSnacks />
        <GeoChipBag swell={swell} wobble={jig} />
      </g>
      {pieces.map((p, i) => {
        const d = Math.max(0, t - T.drops - i * 0.04);
        const flutter = t < T.drops ? Math.sin(t * 7 + i) * (t > T.vanishes ? 4 : 1) : 0;
        const dy = -d * (190 + 50 * (i % 3)) - 50 * d * d + (t < T.drops ? -Math.abs(flutter) : 0);
        const dx = Math.sin(d * (5 + i) + i) * 45 * Math.min(1, d * 3) + d * (i % 2 ? 70 : -60);
        const rot = d * (240 + i * 50) * (i % 2 ? 1 : -1) + flutter * 3;
        const flip = Math.abs(Math.cos(d * (7 + i)));
        return (
          <g key={i} transform={`translate(${p.x + dx} ${TABLE_TOP + p.y + dy}) rotate(${rot}) scale(1 ${0.3 + 0.7 * flip})`}>
            {p.kind === 'n' ? <GeoNapkin c={p.c} /> : <GeoLeaf c={p.c} />}
          </g>
        );
      })}
    </g>
  );
};

// loose leaves drifting through the jump shot
const DriftLeaves: React.FC<{t: number}> = ({t}) => (
  <g>
    {[0, 1, 2, 3, 4].map((i) => {
      const d = t - T.drops;
      if (d < 0) return null;
      const x = -400 + i * 190 + Math.sin(t * 2 + i) * 60 + d * 40;
      const y = -900 + ((d * 120 + i * 230) % 1100);
      return (
        <g key={i} transform={`translate(${x} ${y}) rotate(${t * 120 * (i % 2 ? 1 : -1) + i * 40}) scale(1 ${0.3 + 0.7 * Math.abs(Math.cos(t * 4 + i))})`}>
          <GeoLeaf c={['#E89A2E', '#C9D96B', '#D9732B', '#E8B23A', '#E89A2E'][i]} />
        </g>
      );
    })}
  </g>
);

const GrillSet: React.FC<{t: number}> = ({t}) => {
  const flip = {i: 2, k: ramp(t, 3.95, 4.5)};
  return (
    <g transform={`translate(${GRILL_X} 0)`}>
      <GeoGrill t={t} />
      <g transform={`translate(0 ${GRATE_Y})`}>
        <GeoSmoke t={t} />
        <GeoSausages t={t} flip={flip} />
      </g>
    </g>
  );
};

// ---------------- card (Flow-version style) ----------------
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
        }}
      >
        {label ? <div style={{color: C.accent, fontWeight: 800, fontSize: big ? 44 : 36, letterSpacing: 5, textTransform: 'uppercase', lineHeight: 1}}>{label}</div> : null}
        <div style={{color: C.white, fontWeight: 800, fontSize: big ? 104 : 64, lineHeight: 1.05, textShadow: big ? `0 6px 0 ${C.ink}` : undefined, whiteSpace: 'pre'}}>{word}</div>
      </div>
    </div>
  );
};

const Char: React.FC<{who: Who; x: number; pose: Pose; holdR?: React.ReactNode}> = ({who, x, pose, holdR}) => (
  <g transform={`translate(${x} 0)`}>
    <Puppet who={who} pose={pose} holdR={holdR} />
  </g>
);

export const FlatGeoTest08: React.FC = () => {
  useFontsReady();
  const frame = useCurrentFrame();
  const t = frame / FPS; // camera / props: 30 fps
  const tc = twos(t); // characters: on twos
  const shot = shotAt(t);
  const cam: Cam = camAt(shot.cam, t, shot.ease ?? ((k) => k));
  const nik = withFollow(nikPose, tc);
  const vik = withFollow(vikPose, tc);
  const swayK = 0.15 + 1.0 * Math.max(0, Math.exp(-(t - T.vanishes) * 1.2) * (t > T.vanishes ? 1 : 0)) + 1.2 * (t > T.drops ? Math.exp(-(t - T.drops) * 0.8) : 0);

  // balloon: 3 puffs (on twos), then tied off and floating on its string
  const puffs = [0, 7 / FPS, 14 / FPS];
  const br = 24 + puffs.reduce((a, p0, i) => a + [14, 14, 12][i] * pop(tc, p0, {damping: 8, stiffness: 300, mass: 0.5}), 0);
  const rel = pop(t, 0.6, {damping: 11, stiffness: 120, mass: 0.8});
  const [mx, my] = nikMouthPos(0.7);
  const hand = handPos('nik', nik, 1);
  const floatX = 185 + Math.sin(t * 1.7) * 10;
  const floatY = -410 + Math.sin(t * 2.3) * 12;
  const bx = lerp(mx + 18, floatX, t >= 0.6 ? rel : 0);
  const by = lerp(my, floatY, t >= 0.6 ? rel : 0);
  const brot = lerp(90, 8 + Math.sin(t * 1.7) * 6, t >= 0.6 ? rel : 0);
  const showBalloon = t < 3.9;
  const nx = nikX(t);
  const showVik = shot.id === 'vik' || shot.id === 'grill' || shot.id === 'ears' || shot.id === 'air';

  return (
    <AbsoluteFill style={{background: C.indigoDeep}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
        <FlatDefs />
        <GeoBackyardBack cam={cam} t={t} sway={swayK} />
        <Layer cam={cam} p={1}>
          <GrillSet t={t} />
          {showVik ? <Char who="vik" x={vikX(t)} pose={vik} holdR={<g transform="translate(0 10)"><GeoTongs /></g>} /> : null}
          {showBalloon && t >= 0.6 ? <path d={`M ${hand[0] + nx} ${hand[1]} Q ${bx - 30} ${(by + hand[1]) / 2} ${bx} ${by}`} stroke="#FFF6E4" strokeWidth={3} fill="none" /> : null}
          <Char who="nik" x={nx} pose={nik} />
          {showBalloon ? (
            <g transform={`translate(${bx + nx} ${by}) rotate(${brot})`}>
              <GeoBalloon r={br} />
            </g>
          ) : null}
          <TableSet t={t} />
          {shot.id === 'jump' ? <DriftLeaves t={t} /> : null}
          {shot.id === 'ears'
            ? (() => {
                const k = clamp((t - T.pop) / 0.55);
                const R = NIK_R;
                const vR = SPEC.vik.headR;
                return (
                  <g>
                    <g transform={`translate(${-R * 1.25} ${NIK_HC[1]})`}><PopBurst k={k} dir={Math.PI} r={120} /></g>
                    <g transform={`translate(${R * 1.25} ${NIK_HC[1]})`}><PopBurst k={k} dir={0} r={120} /></g>
                    <g transform={`translate(${300 - vR * 1.15} ${VIK_HC[1]})`}><PopBurst k={clamp(k - 0.06)} dir={Math.PI} r={90} /></g>
                    <g transform={`translate(${300 + vR * 1.15} ${VIK_HC[1]})`}><PopBurst k={clamp(k - 0.06)} dir={0} r={90} /></g>
                  </g>
                );
              })()
            : null}
        </Layer>
        <Layer cam={cam} p={1.3}>
          <Foreground />
        </Layer>
      </svg>
      <Grain frame={frame} opacity={0.06} />
      <Card t={t} at={-0.25} until={2.0} word={'NO OXYGEN\nFOR 5 SECONDS?'} y={0.15} big />
      <Card t={t} at={T.bets} until={8.4} label="The bet" word="VIK'S BARBECUE" y={0.86} />
      <Card t={t} at={T.oxygen} until={12.0} label="Oxygen" word="= 21% OF AIR" y={0.1} />
      <Card t={t} at={T.jumping} until={16.45} label="Like jumping" word="2 KM UP A MOUNTAIN" y={0.09} />
      <Captions words={WORDS} placeAt={(t0) => (t0 >= 13.6 && t0 < 16.45 ? 0.84 : 0.7)} />
      <Audio src={staticFile('pegdoll/audio08.wav')} />
    </AbsoluteFill>
  );
};
