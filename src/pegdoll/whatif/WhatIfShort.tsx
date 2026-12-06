// Reusable "What if…" Short shell (peg-doll style). A Short supplies only its shot list
// (src/shots/<slug>.json), its VO captions (src/captions/<slug>.json, from scripts/vo_blocks.py)
// and a scene function (src/pegdoll/shorts/<slug>.tsx) that returns the dolls and props at time t.
// The shell does everything the build checks need: the hook card from frame 0, the bet/stake card,
// number cards, auto lip-flap per voice, gliding camera, captions kept off faces, payoff hold and the
// hard-cut loop (no end card, no fades).
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {Captions, captionBox} from '../../overlays/Captions';
import {Grain} from '../../overlays/Grain';
import {useFontsReady} from '../../overlays/fonts';
import {C} from '../../theme';
import {ANCHOR_Y, BackyardBack, Foreground, H, Layer, Paper, W} from '../Backyard';
import {Cam, FPS, blink, bob, camAt, easeInOut, easeOut, mouthFlap} from '../motion';
import {PEG, PegDoll} from '../PegDoll';
import {StickerDefs} from '../props';
import {Card} from './Card';
import {makeResolver, shotFrames, shotTimes} from './cues';
import type {Doll, ShotSpec, WhatIfList, WhatIfScene, Word} from './types';

export const totalFramesOf = (list: WhatIfList) =>
  shotFrames(list.shots).reduce((a, b) => a + b, 0) + Math.round(list.payoffHold * FPS);

const EASE = {linear: (k: number) => k, inOut: easeInOut, out: easeOut};
const VOICE: Record<string, Doll['who']> = {Nik: 'nik', Vik: 'vik', Gus: 'gus'};

// Camera for a shot: keys are [k 0..1, x, y, zoom]; with list.loop the last shot ends on shot 1's
// opening framing so the hard cut back to frame 0 is invisible. A slow drift keeps it gliding.
const camFor = (list: WhatIfList, i: number, from: number, to: number, t: number): Cam => {
  const s = list.shots[i];
  let keys = s.cam.map(([k, x, y, z]) => [from + k * (to - from), x, y, z] as [number, number, number, number]);
  if (list.loop && i === list.shots.length - 1) {
    const [, x0, y0, z0] = list.shots[0].cam[0];
    keys = [...keys.slice(0, -1), [to, x0, y0, z0]];
  }
  const c = camAt(keys, Math.min(t, to), EASE[s.ease ?? 'linear']);
  return {x: c.x + 6 * Math.sin(t * 0.7), y: c.y + 4 * Math.sin(t * 0.53 + 1), z: c.z * (1 + 0.004 * Math.sin(t * 0.9))};
};

// Face circles on screen (px) for caption placement.
const faceY = (d: Doll) => (d.y ?? 0) + (-PEG[d.who].h + PEG[d.who].w / 2 + PEG[d.who].w * 0.1) * (d.squash ?? 1);
const faces = (dolls: Doll[], cam: Cam) =>
  dolls.map((d) => ({
    x: W / 2 + (d.x - cam.x) * cam.z,
    y: H * ANCHOR_Y + (faceY(d) - cam.y) * cam.z,
    r: PEG[d.who].w * 0.55 * cam.z,
  }));

const CAPTION_YS = [0.7, 0.66, 0.74, 0.78, 0.62, 0.82, 0.86];

const DollAt: React.FC<{d: Doll; t: number; words: Word[]}> = ({d, t, words}) => {
  const mine = React.useMemo(() => words.filter((w) => w.voice && VOICE[w.voice] === d.who), [words, d.who]);
  return (
    <g transform={`translate(${d.x} ${d.y ?? 0})`}>
      <PegDoll
        who={d.who}
        pose={d.pose}
        mouth={d.mouth ?? mouthFlap(t, mine)}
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
};

export const WhatIfShort: React.FC<{list: WhatIfList; words: Word[]; scene: WhatIfScene}> = ({list, words, scene}) => {
  useFontsReady();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const times = React.useMemo(() => shotTimes(list.shots), [list]);
  const T = React.useMemo(() => makeResolver(words, list.shots), [words, list]);
  const endT = times[times.length - 1].to;

  const at = (tt: number) => {
    const i = Math.max(0, times.findIndex((s) => tt >= s.from && tt < s.to));
    const idx = tt >= endT ? times.length - 1 : i;
    const {from, to} = times[idx];
    const shot: ShotSpec = list.shots[idx];
    const cam = camFor(list, idx, from, to, tt); // payoff hold: framing stays, drift + dolls keep living
    const k = Math.min(1, (tt - from) / Math.max(1e-6, to - from));
    return {shot, cam, k, frame: scene({t: tt, shot, k, T, words})};
  };

  const {cam, frame: f} = at(t);

  // captions: centred at 70%, nudged within 62–86% only to clear a face (decided once per chunk)
  const placeAt = (t0: number, _t1: number, bw: number, bh: number) => {
    const s = at(t0 + 0.01);
    const fc = faces(s.frame.dolls, s.cam);
    const clear = (y: number) =>
      fc.every((c) => {
        const x0 = W * (0.5 - bw / 2) - 20, x1 = W * (0.5 + bw / 2) + 20;
        const y0 = H * (y - bh / 2) - 20, y1 = H * (y + bh / 2) + 20;
        const nx = Math.max(x0, Math.min(c.x, x1)), ny = Math.max(y0, Math.min(c.y, y1));
        return (nx - c.x) ** 2 + (ny - c.y) ** 2 > c.r ** 2;
      });
    return CAPTION_YS.find(clear) ?? 0.7;
  };

  const hookEnd = T(list.hook.text.trim().split(/\s+/).pop()!.replace(/[^A-Za-z0-9']/g, '') + '.end') + 0.15;
  const bet = list.bet;

  return (
    <AbsoluteFill style={{background: C.indigoDeep}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
        <StickerDefs />
        <BackyardBack cam={cam} t={t} />
        <Layer cam={cam} p={1}>
          {f.back}
          {f.dolls.map((d, i) => (
            <DollAt key={`${d.who}${i}`} d={d} t={t} words={words} />
          ))}
          {f.front}
        </Layer>
        <Layer cam={cam} p={1.25}>
          <Foreground />
        </Layer>
        <Paper />
      </svg>
      <Grain frame={frame} opacity={0.05} />
      {f.overlay}
      <Card t={t} at={0} until={hookEnd} word={list.hook.card} y={0.15} variant="hook" />
      <Card
        t={t}
        at={T(bet.at)}
        until={bet.until !== undefined ? T(bet.until) : Infinity}
        label={bet.label ?? 'The bet'}
        word={bet.stake}
        y={0.86}
        variant="bet"
        stamp={bet.lostAt !== undefined ? {text: 'LOST', at: T(bet.lostAt)} : undefined}
      />
      {list.cards.map((c, i) => (
        <Card key={i} t={t} at={T(c.at)} until={T(c.until)} label={c.label} word={c.word} y={c.y ?? 0.12} />
      ))}
      <Captions words={words} placeAt={placeAt} />
      <Audio src={staticFile(`vo/${list.slug}.mp3`)} />
    </AbsoluteFill>
  );
};
