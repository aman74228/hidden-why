// Short #17 "He Sold the Eiffel Tower. Then He Sold It Again." — GATE: the full story reel on the real voice; scenes 1
// and 3 fully animated (s17a.tsx, s17c.tsx), the rest blocked (s17b.tsx). One narrator; nobody lip-syncs.
import {frameOn} from '../camera';
import React from 'react';
import {AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from '../../overlays/Captions';
import {useFontsReady} from '../../overlays/fonts';
import {FONT, C as TC} from '../../theme';
import {GusSideCtx} from '../../flatgeo/GusSide';
import {Grade, SCRIPT_GOLDEN} from '../grade';
import {FPS} from '../motion';
import {REC16} from './kit16';
import {Layers17} from './kit17';
import {CAP_AT, FRAME, FRAMES, SC, SceneId, T, WORDS, clamp01, sceneAt} from './plan17';
import {R17, scene1} from './s17a';
import {scenePart1} from './s17p1';
import {scenePart3} from './s17p3';
import {sceneLoop} from './s17b';
import {ARCH0, scenePart4} from './s17p4';

export {FRAMES as FRAMES17};
const run = (id: SceneId, t: number, frame: number): R17 =>
  id === 's1' ? scene1(t, frame) : id === 's2' || id === 's3' || id === 's4' ? scenePart1(t, frame)
    : id === 'shame' || id === 's5' ? scenePart3(t, frame) : id === 's6' || id === 's7' ? scenePart4(t, frame) : sceneLoop(t, frame);

export const SceneView17: React.FC<{id: SceneId; t: number; frame: number; rec?: boolean}> = ({id, t, frame, rec = true}) => {
  const was = REC16.on;
  if (!rec) REC16.on = false;
  const r0 = run(id, t, frame);
  // QA only: inputProps {dbg: {x, y, d, sy, scale}} reframes the camera (to look at the whole set); never in a render
  const dbg = (typeof window === "undefined" ? {} : getInputProps() as {dbg?: {x: number; y: number; d: number; sy: number; scale: number}}).dbg;
  const r = dbg ? {...r0, cam: {...frameOn({x: dbg.x, y: dbg.y, d: dbg.d}, {sx: 540, sy: dbg.sy * 1920, scale: dbg.scale}, {mm: 35, h: 260, N: 3.2, focus: dbg.d}), dof: 0, haze: 0.4, bgDim: 0}} : r0;
  if (REC16.on) { REC16.scene = id; REC16.close = Boolean(r.close) || Boolean(r.zoom && r.zoom.k > 0); REC16.card = Boolean(r.card); }
  const z = r.zoom && r.zoom.k > 0 ? r.zoom : null;
  const zs = z ? Math.pow(12, z.k) : 1;
  const out = (
    <div style={{position: 'absolute', inset: 0, transformOrigin: z ? `${z.at[0]}px ${z.at[1]}px` : undefined, transform: z ? `scale(${zs})` : undefined}}>
      <Layers17 world={r.world} light={r.light} t={r.lt ?? t} cam={r.cam} id={`${id}x`} kick={r.kick} set={r.set} fg={null} tower={r.tower} far={r.far} rays={r.rays}>{r.body}</Layers17>
      {r.fg}
      {r.blend ? <div style={{position: 'absolute', inset: 0, opacity: r.blend.k}}>
        <Layers17 world={r.blend.r.world} light={r.blend.r.light} t={r.blend.r.lt ?? t} cam={r.blend.r.cam} id={`${id}b`} kick={r.blend.r.kick} set={r.blend.r.set} fg={null} tower={r.blend.r.tower} far={r.blend.r.far} rays={r.blend.r.rays}>{r.blend.r.body}</Layers17>
      </div> : null}
    </div>
  );
  REC16.on = was;
  return out;
};
const StoryFrameIn: React.FC<{t: number; frame: number}> = ({t, frame}) => <SceneView17 id={sceneAt(t)} t={t} frame={frame} />;
export const StoryFrame17: React.FC<{t: number; frame: number}> = (p) => <GusSideCtx.Provider value><StoryFrameIn {...p} /></GusSideCtx.Provider>;

export const Card17: React.FC<{show: boolean; k: number; label?: string; word: string; size?: number; sub?: string; y?: number}> = ({show, k, label, word, size = 64, sub, y = FRAME.cardY}) => {
  if (!show) return null;
  const p = 1 - Math.pow(1 - clamp01(k), 3) + Math.sin(clamp01(k) * Math.PI) * 0.12;
  return (
    <div style={{position: 'absolute', left: 0, width: '100%', top: `${y * 100}%`, display: 'flex', justifyContent: 'center', fontFamily: FONT}}>
      <div style={{transform: `translateY(-50%) scale(${p}) rotate(-1.5deg)`, background: `linear-gradient(170deg, ${TC.indigo} 0%, ${TC.indigoDeep} 100%)`, border: `8px solid ${TC.accent}`, borderRadius: 26, padding: '12px 34px 8px', textAlign: 'center', boxShadow: `0 9px 0 ${TC.ink}, 0 18px 40px rgba(20,16,60,0.45)`}}>
        {label ? <div style={{color: TC.accent, fontWeight: 800, fontSize: 34, letterSpacing: 5, textTransform: 'uppercase', lineHeight: 1}}>{label}</div> : null}
        <div style={{color: TC.white, fontWeight: 800, fontSize: size, lineHeight: 1.05, whiteSpace: 'pre'}}>{word}</div>
        {sub ? <div style={{color: TC.accent, fontWeight: 800, fontSize: 32, letterSpacing: 3, lineHeight: 1.2}}>{sub}</div> : null}
      </div>
    </div>
  );
};
// light → grade (crisp morning, flat grey noon, warm lamps, deep green room, Alps, prison blue, library lamp). No sunset.
const GRADE: Record<string, {warm: string; cool: string; angle: number; vignette?: number}> = {
  morning: {warm: 'rgba(255,236,190,0.08)', cool: 'rgba(40,70,110,0.12)', angle: 140, vignette: 0.3},
  grey: {warm: 'rgba(230,232,236,0.04)', cool: 'rgba(60,70,90,0.16)', angle: 160, vignette: 0.35},
  lamps: {warm: 'rgba(255,206,130,0.12)', cool: 'rgba(50,56,90,0.16)', angle: 140, vignette: 0.4},
  room: {warm: 'rgba(255,200,120,0.10)', cool: 'rgba(16,50,40,0.30)', angle: 180, vignette: 0.55},
  bright: {warm: 'rgba(255,246,220,0.08)', cool: 'rgba(40,90,70,0.10)', angle: 130, vignette: 0.3},
  train: {warm: 'rgba(255,236,200,0.08)', cool: 'rgba(50,70,100,0.14)', angle: 120, vignette: 0.35},
  alps: {warm: 'rgba(255,246,226,0.08)', cool: 'rgba(60,100,150,0.12)', angle: 140, vignette: 0.3},
  station: {warm: 'rgba(255,240,210,0.06)', cool: 'rgba(60,70,90,0.14)', angle: 150, vignette: 0.35},
  ministry: {warm: 'rgba(255,240,214,0.08)', cool: 'rgba(70,74,100,0.12)', angle: 140, vignette: 0.3},
  prison: {warm: 'rgba(220,230,240,0.04)', cool: 'rgba(40,60,100,0.28)', angle: 170, vignette: 0.5},
  library: {warm: 'rgba(255,200,130,0.14)', cool: 'rgba(60,40,60,0.22)', angle: 130, vignette: 0.5},
};
export const Story17: React.FC = () => {
  useFontsReady();
  const f = useCurrentFrame();
  const t = f / FPS;
  const silent = Boolean((getInputProps() as {silent?: boolean}).silent);
  const id = sceneAt(t);
  const r = run(id, t, f);
  const g = GRADE[r.light] ?? GRADE.morning;
  return (
    <AbsoluteFill style={{background: '#3A4F7A'}}>
      <StoryFrame17 t={t} frame={f} />
      {r.blend ? <>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - r.blend.k}}><Grade script={{...SCRIPT_GOLDEN, ...g}} frame={f} grain={0.022} edge={0.8} /></div>
        <div style={{position: 'absolute', inset: 0, opacity: r.blend.k}}><Grade script={{...SCRIPT_GOLDEN, ...(GRADE[r.blend.r.light] ?? GRADE.morning)}} frame={f} grain={0.022} edge={0.8} /></div>
      </> : <Grade script={{...SCRIPT_GOLDEN, ...g}} frame={f} grain={0.022} edge={0.8} />}
      <Card17 show={t < T('tower', 1) || t >= SC.loop} k={t >= SC.loop ? 1 : t / 0.2 + 1} word={'HE SOLD THE\nEIFFEL TOWER'} size={74} />
      <Card17 show={t > T('twenty') - 0.1 && t < T('now') - 0.1} k={(t - T('twenty') + 0.1) / 0.25} label="built 1889" word="20 YEARS" size={84} sub="THEN DOWN" y={0.14} />
      <Card17 show={t > T('seven') - 0.1 && t < T('and', 3) - 0.05} k={(t - T('seven') + 0.1) / 0.25} word="7,000 TONS" size={84} sub="OF IRON" y={0.14} />
      <Card17 show={t > SC.s6 && t < T('but', 2) - 0.1} k={(t - SC.s6) / 0.25} label="Victor Lustig" word={'ALCATRAZ\nPRISONER 300'} size={66} />
      <Card17 show={t > T('printed', 1) - 0.1 && t < SC.s7} k={(t - T('printed', 1) + 0.1) / 0.25} label="the first book" word="1961" size={92} sub="36 YEARS LATER" y={0.14} />
      <Captions words={WORDS} size={68} placeAt={CAP_AT} cuts={[SC.s6, ARCH0]} />
      {silent ? null : <Audio src={staticFile('vo/17-eiffel-final.wav')} />}
    </AbsoluteFill>
  );
};
