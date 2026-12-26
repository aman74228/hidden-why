// Short #15 "They Tried to Bankrupt Him. So He Bought Everything They Sold." — GATE: the full story reel on the real
// voice, sets, camera paths and hand-overs; scenes 1 and 4 fully animated (s15a.tsx), the rest posed (s15b.tsx).
// One narrator; nobody lip-syncs (mouths only smile, gasp, laugh, kiss).
import React from 'react';
import {AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from '../../overlays/Captions';
import {useFontsReady} from '../../overlays/fonts';
import {FONT, C as TC} from '../../theme';
import {GusSideCtx} from '../../flatgeo/GusSide';
import {H, W, project} from '../camera';
import {Grade, SCRIPT_GOLDEN} from '../grade';
import {EASE, FPS} from '../motion';
import {AbroadSet, Layers15, REC15, ShopSet, TownSet, ramp, sm} from './kit15';
import {FRAME, FRAMES, SC, SceneId, T, TE, WORDS, clamp01, sceneAt} from './plan15';
import {R15, scene1, scene4} from './s15a';
import {doorRect, scene2, scene3, scene5, scene6, scene7, scene8, sceneDoor, sceneHall, sceneSea, shopWindowRect} from './s15b';

export {FRAMES as FRAMES15};
const END = FRAMES / FPS;
const run = (id: SceneId, t: number, frame: number): R15 =>
  id === 's1' ? scene1(t, frame) : id === 's2' ? scene2(t, frame) : id === 'sea' ? sceneSea(t, frame) : id === 'hall' ? sceneHall(t, frame) : id === 'door' ? sceneDoor(t, frame)
    : id === 's3' ? scene3(t, frame) : id === 's4' ? scene4(t, frame) : id === 's5' ? scene5(t, frame) : id === 's6' ? scene6(t, frame) : id === 's7' ? scene7(t, frame) : scene8(t, frame, END);

const SceneView: React.FC<{id: SceneId; t: number; frame: number; rec?: boolean}> = ({id, t, frame, rec = true}) => {
  const was = REC15.on;
  if (!rec) REC15.on = false;
  const r = run(id, t, frame);
  if (REC15.on) { REC15.scene = id; REC15.close = Boolean(r.close) || Boolean(r.zoom && r.zoom.k > 0); REC15.card = Boolean(r.card); }
  const set = r.set ?? (r.world === 'town' ? <TownSet t={t} light={r.light} /> : r.world === 'shop' ? <ShopSet /> : r.world === 'abroad' ? <AbroadSet t={t} /> : null);
  const z = r.zoom && r.zoom.k > 0 ? r.zoom : null;
  const zs = z ? Math.pow(12, z.k) : 1; // 12×, not more: a bigger CSS scale makes Chrome raster the blurred layers at a huge size (black frames, out of memory). The white hand-over finishes the push
  const out = (
    <div style={{position: 'absolute', inset: 0, transformOrigin: z ? `${z.at[0]}px ${z.at[1]}px` : undefined, transform: z ? `scale(${zs})` : undefined}}>
      <Layers15 world={r.world} light={r.light} t={t} cam={r.cam} id={`${id}x`} kick={r.kick} set={set} fg={r.fg}>{r.body}</Layers15>
    </div>
  );
  REC15.on = was;
  return out;
};

// ---------- the hand-overs ----------
type Hand = {into: SceneId; dur: number; kind: 'fade' | 'window' | 'circle' | 'white'};
export const HANDS: Partial<Record<SceneId, Hand>> = {
  s1: {into: 's2', dur: 0.3, kind: 'white'}, // the push into the jar ends in white crystals: scene 2 opens on the pour
  s2: {into: 'sea', dur: 0.45, kind: 'window'}, // through the shop window onto the water
  sea: {into: 'hall', dur: 0.2, kind: 'fade'}, // the push into the far lit window
  door: {into: 's3', dur: 0.45, kind: 'window'}, // after the man through the doorway: it opens up into the street
  s3: {into: 's4', dur: 0.2, kind: 'fade'}, // pushed down into the puddle: its ripple fills the frame and is the harbour water
  // s4 → s5: no overlap: Vik runs at the lens, the dawn comes up behind him, his body fills the frame, morning
  s7: {into: 's8', dur: 0.55, kind: 'fade'}, // the pull-back dissolves into Vik's town
};
const StoryFrameIn: React.FC<{t: number; frame: number}> = ({t, frame}) => {
  const id = sceneAt(t);
  if (REC15.on) { REC15.cast = []; REC15.scene = id; }
  const h = HANDS[id];
  const next = h ? SC[h.into] : 0;
  const k = h ? clamp01((t - (next - h.dur)) / h.dur) : 0;
  if (!h || k <= 0) return <SceneView id={id} t={t} frame={frame} />;
  const nxt = <SceneView id={h.into} t={t} frame={frame} rec={false} />;
  if (h.kind === 'window') {
    const r = id === 'door' ? doorRect(next - h.dur) : shopWindowRect(next - h.dur);
    const e = EASE.inOut(k);
    const ins = (a: number, b: number) => a + (b - a) * e;
    return (
      <>
        <SceneView id={id} t={t} frame={frame} />
        <div style={{position: 'absolute', inset: 0, clipPath: `inset(${ins(r.y0, 0)}px ${ins(W - r.x1, 0)}px ${ins(H - r.y1, 0)}px ${ins(r.x0, 0)}px round ${ins(12, 0)}px)`}}>{nxt}</div>
      </>
    );
  }
  if (h.kind === 'circle') {
    const r = run(id, next - h.dur, frame);
    const c = project(r.cam, -40 + 120, 6, -60);
    return (
      <>
        <SceneView id={id} t={t} frame={frame} />
        <div style={{position: 'absolute', inset: 0, clipPath: `circle(${EASE.inOut(k) * 2300}px at ${c.x}px ${c.y}px)`}}>{nxt}</div>
      </>
    );
  }
  return (
    <>
      <SceneView id={id} t={t} frame={frame} />
      <div style={{position: 'absolute', inset: 0, opacity: h.kind === 'white' ? EASE.inOut(k) : EASE.inOut(k)}}>{nxt}</div>
    </>
  );
};
export const StoryFrame15: React.FC<{t: number; frame: number}> = (p) => <GusSideCtx.Provider value><StoryFrameIn {...p} /></GusSideCtx.Provider>;

const Card: React.FC<{show: boolean; k: number; label?: string; word: string; size?: number}> = ({show, k, label, word, size = 64}) => {
  if (!show) return null;
  const p = 1 - Math.pow(1 - clamp01(k), 3) + Math.sin(clamp01(k) * Math.PI) * 0.12;
  return (
    <div style={{position: 'absolute', left: 0, width: '100%', top: `${FRAME.cardY * 100}%`, display: 'flex', justifyContent: 'center', fontFamily: FONT}}>
      <div style={{transform: `translateY(-50%) scale(${p}) rotate(-1.5deg)`, background: `linear-gradient(170deg, ${TC.indigo} 0%, ${TC.indigoDeep} 100%)`, border: `8px solid ${TC.accent}`, borderRadius: 26, padding: '12px 34px 6px', textAlign: 'center', boxShadow: `0 9px 0 ${TC.ink}, 0 18px 40px rgba(20,16,60,0.45)`}}>
        {label ? <div style={{color: TC.accent, fontWeight: 800, fontSize: 34, letterSpacing: 5, textTransform: 'uppercase', lineHeight: 1}}>{label}</div> : null}
        <div style={{color: TC.white, fontWeight: 800, fontSize: size, lineHeight: 1.05, whiteSpace: 'pre'}}>{word}</div>
      </div>
    </div>
  );
};
const GRADE: Record<string, {warm: string; cool: string; angle: number; vignette?: number}> = {
  day: {...SCRIPT_GOLDEN, warm: 'rgba(255,214,140,0.06)', cool: 'rgba(30,70,96,0.16)'},
  drizzle: {warm: 'rgba(220,226,232,0.04)', cool: 'rgba(40,52,70,0.26)', angle: 160, vignette: 0.5},
  night: {warm: 'rgba(255,170,90,0.10)', cool: 'rgba(20,30,96,0.40)', angle: 135, vignette: 0.62},
  works: {warm: 'rgba(255,186,98,0.12)', cool: 'rgba(70,40,40,0.24)', angle: 135, vignette: 0.55},
  hall: {warm: 'rgba(255,176,90,0.12)', cool: 'rgba(30,24,40,0.30)', angle: 180, vignette: 0.6},
  haze: {warm: 'rgba(240,246,250,0.10)', cool: 'rgba(90,130,160,0.10)', angle: 160, vignette: 0.3},
  morning: {warm: 'rgba(255,224,170,0.10)', cool: 'rgba(40,70,120,0.20)', angle: 110, vignette: 0.4},
  abroad: {warm: 'rgba(255,248,230,0.06)', cool: 'rgba(60,110,120,0.14)', angle: 150, vignette: 0.35},
  dawnrun: {warm: 'rgba(255,190,120,0.16)', cool: 'rgba(40,50,110,0.28)', angle: 120, vignette: 0.5},
};
export const Story15: React.FC = () => {
  useFontsReady();
  const f = useCurrentFrame();
  const t = f / FPS;
  const silent = Boolean((getInputProps() as {silent?: boolean}).silent);
  const id = sceneAt(t);
  const g = id === 's3' ? GRADE.drizzle : id === 's4' ? (t > SC.s5 - 0.9 ? GRADE.dawnrun : GRADE.night) : id === 's7' ? GRADE.works : id === 'hall' ? GRADE.hall : id === 'sea' ? GRADE.haze : id === 's5' ? GRADE.morning : id === 's6' ? GRADE.abroad : GRADE.day;
  return (
    <AbsoluteFill style={{background: '#3A4F7A'}}>
      <StoryFrame15 t={t} frame={f} />
      <Grade script={{...SCRIPT_GOLDEN, ...g}} frame={f} grain={0.022} edge={0.8} />
      <Card show={t < TE('him') + 0.2} k={t / 0.2 + 1} word={'HE BOUGHT FROM\nHIS ENEMY'} size={68} />
      <Card show={t > T('in', 3) - 0.2 && t < T('within')} k={(t - T('in', 3) + 0.2) / 0.25} label="Michigan, 1905" word={'HERBERT DOW'} size={78} />
      <Captions words={WORDS} size={68} placeAt={() => FRAME.caption} />
      {silent ? null : <Audio src={staticFile('vo/15-price-war-final.wav')} />}
    </AbsoluteFill>
  );
};
export const _s15 = {sm, ramp};
