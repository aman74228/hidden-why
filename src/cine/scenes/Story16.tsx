// Short #16 "He Went Broke. So He Declared Himself Emperor." — GATE: the full story reel on the real voice, sets, camera
// paths and hand-overs; scenes 1 and 4 fully animated (s16a.tsx, s16c.tsx), the rest blocked (s16b.tsx).
// One narrator; nobody lip-syncs (mouths only smile, gasp, laugh, shout without words).
import React from 'react';
import {AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from '../../overlays/Captions';
import {useFontsReady} from '../../overlays/fonts';
import {FONT, C as TC} from '../../theme';
import {GusSideCtx} from '../../flatgeo/GusSide';
import {Grade, SCRIPT_GOLDEN} from '../grade';
import {EASE, FPS} from '../motion';
import {Layers16, REC16} from './kit16';
import {FRAME, FRAMES, SC, SceneId, T, TE, WORDS, clamp01, sceneAt} from './plan16';
import {R16, scene1} from './s16a';
import {scene4} from './s16c';
import {scene2, scenePawn, scene3, scene5, scene6, scene7, sceneLoop} from './s16b';

export {FRAMES as FRAMES16};
const run = (id: SceneId, t: number, frame: number): R16 =>
  id === 's1' ? scene1(t, frame) : id === 's2' ? scene2(t, frame) : id === 'pawn' ? scenePawn(t, frame) : id === 's3' ? scene3(t, frame) : id === 's4' ? scene4(t, frame)
    : id === 's5' ? scene5(t, frame) : id === 's6' ? scene6(t, frame) : id === 's7' ? scene7(t, frame) : sceneLoop(t, frame);

export const SceneView16: React.FC<{id: SceneId; t: number; frame: number; rec?: boolean}> = ({id, t, frame, rec = true}) => {
  const was = REC16.on;
  if (!rec) REC16.on = false;
  const r = run(id, t, frame);
  if (REC16.on) { REC16.scene = id; REC16.close = Boolean(r.close) || Boolean(r.zoom && r.zoom.k > 0); REC16.card = Boolean(r.card); }
  const z = r.zoom && r.zoom.k > 0 ? r.zoom : null;
  const zs = z ? Math.pow(12, z.k) : 1;
  const out = (
    <div style={{position: 'absolute', inset: 0, transformOrigin: z ? `${z.at[0]}px ${z.at[1]}px` : undefined, transform: z ? `scale(${zs})` : undefined}}>
      <Layers16 world={r.world} light={r.light} t={t} cam={r.cam} id={`${id}x`} kick={r.kick} set={r.set} fg={r.fg} city={r.city}>{r.body}</Layers16>
    </div>
  );
  REC16.on = was;
  return out;
};

// ---------- the hand-overs (no ghosting dissolves: match cuts on a shape, wipes through a window or a wheel) ----------
type Hand = {into: SceneId; dur: number; kind: 'match' | 'wipe' | 'iris'};
export const HANDS16: Partial<Record<SceneId, Hand>> = {
  s1: {into: 's2', dur: 0, kind: 'match'}, // the empty chain loop fills the frame = rich Vik's silver chain fills the frame
  s2: {into: 'pawn', dur: 0, kind: 'match'}, // the rain on his face, he looks up: the same face under the pawnshop sign
  pawn: {into: 's3', dur: 0.3, kind: 'iris'}, // the press wheel turns in the window's reflection and opens out into the press
  s3: {into: 's4', dur: 0, kind: 'match'}, // the wet note held to the light = the note held out at the first shop door
  s6: {into: 's7', dur: 0, kind: 'match'}, // the hat on its cushion = the same hat and feather, the gust
};
const StoryFrameIn: React.FC<{t: number; frame: number}> = ({t, frame}) => {
  const id = sceneAt(t);
  if (REC16.on) { REC16.cast = []; REC16.scene = id; }
  const h = HANDS16[id];
  const next = h ? SC[h.into] : 0;
  const k = h && h.dur > 0 ? clamp01((t - (next - h.dur)) / h.dur) : 0;
  if (!h || k <= 0) return <SceneView16 id={id} t={t} frame={frame} />;
  const nxt = <SceneView16 id={h.into} t={t} frame={frame} rec={false} />;
  // iris: the next scene opens from the wheel's hub
  return (
    <>
      <SceneView16 id={id} t={t} frame={frame} />
      <div style={{position: 'absolute', inset: 0, clipPath: `circle(${EASE.inOut(k) * 2300}px at 540px 820px)`}}>{nxt}</div>
    </>
  );
};
export const StoryFrame16: React.FC<{t: number; frame: number}> = (p) => <GusSideCtx.Provider value><StoryFrameIn {...p} /></GusSideCtx.Provider>;

const Card: React.FC<{show: boolean; k: number; label?: string; word: string; size?: number; sub?: string}> = ({show, k, label, word, size = 64, sub}) => {
  if (!show) return null;
  const p = 1 - Math.pow(1 - clamp01(k), 3) + Math.sin(clamp01(k) * Math.PI) * 0.12;
  return (
    <div style={{position: 'absolute', left: 0, width: '100%', top: `${FRAME.cardY * 100}%`, display: 'flex', justifyContent: 'center', fontFamily: FONT}}>
      <div style={{transform: `translateY(-50%) scale(${p}) rotate(-1.5deg)`, background: `linear-gradient(170deg, ${TC.indigo} 0%, ${TC.indigoDeep} 100%)`, border: `8px solid ${TC.accent}`, borderRadius: 26, padding: '12px 34px 8px', textAlign: 'center', boxShadow: `0 9px 0 ${TC.ink}, 0 18px 40px rgba(20,16,60,0.45)`}}>
        {label ? <div style={{color: TC.accent, fontWeight: 800, fontSize: 34, letterSpacing: 5, textTransform: 'uppercase', lineHeight: 1}}>{label}</div> : null}
        <div style={{color: TC.white, fontWeight: 800, fontSize: size, lineHeight: 1.05, whiteSpace: 'pre'}}>{word}</div>
        {sub ? <div style={{color: TC.accent, fontWeight: 800, fontSize: 32, letterSpacing: 3, lineHeight: 1.2}}>{sub}</div> : null}
      </div>
    </div>
  );
};
const GRADE: Record<string, {warm: string; cool: string; angle: number; vignette?: number}> = {
  office: {...SCRIPT_GOLDEN, warm: 'rgba(255,222,150,0.08)', cool: 'rgba(40,50,90,0.14)'},
  harbour: {warm: 'rgba(255,200,120,0.10)', cool: 'rgba(30,60,110,0.16)', angle: 120, vignette: 0.4},
  rain: {warm: 'rgba(220,226,232,0.04)', cool: 'rgba(40,52,70,0.24)', angle: 160, vignette: 0.45},
  fog: {warm: 'rgba(255,244,220,0.08)', cool: 'rgba(80,100,130,0.10)', angle: 150, vignette: 0.3},
  evening: {warm: 'rgba(255,190,110,0.10)', cool: 'rgba(30,40,110,0.30)', angle: 135, vignette: 0.5},
  dusk: {warm: 'rgba(255,150,90,0.16)', cool: 'rgba(80,40,110,0.22)', angle: 120, vignette: 0.45},
  cell: {warm: 'rgba(255,240,210,0.06)', cool: 'rgba(40,44,70,0.26)', angle: 160, vignette: 0.5},
  square: {warm: 'rgba(255,246,220,0.08)', cool: 'rgba(60,90,130,0.12)', angle: 150, vignette: 0.3},
  pearl: {warm: 'rgba(255,230,220,0.10)', cool: 'rgba(90,90,140,0.14)', angle: 120, vignette: 0.35},
};
const gradeFor = (light: string) => GRADE[light] ?? (light === 'clear' ? GRADE.fog : light === 'attic' ? GRADE.office : light === 'pawn' ? GRADE.rain : GRADE.office);
export const Story16: React.FC = () => {
  useFontsReady();
  const f = useCurrentFrame();
  const t = f / FPS;
  const silent = Boolean((getInputProps() as {silent?: boolean}).silent);
  const id = sceneAt(t);
  const light = run(id, t, f).light;
  return (
    <AbsoluteFill style={{background: '#3A4F7A'}}>
      <StoryFrame16 t={t} frame={f} />
      <Grade script={{...SCRIPT_GOLDEN, ...gradeFor(light)}} frame={f} grain={0.022} edge={0.8} />
      <Card show={t < T('emperor') + 0.3 || t >= SC.loop} k={t >= SC.loop ? 1 : t / 0.2 + 1} word={'HE MADE HIMSELF\nEMPEROR'} size={70} />
      <Card show={t > T('this') - 0.1 && t < T('he', 7) - 0.1} k={(t - T('this') + 0.1) / 0.25} label="San Francisco · 1859–1880" word="JOSHUA NORTON" size={78} />
      <Captions words={WORDS} size={68} placeAt={() => FRAME.caption} />
      {silent ? null : <Audio src={staticFile('vo/16-emperor-final.wav')} />}
    </AbsoluteFill>
  );
};
export const _s16 = {TE};
