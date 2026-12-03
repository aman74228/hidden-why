// FLAT GEO v3 — smooth motion, clarity, and line 4 explained in the world.
import React from 'react';
import {AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {Captions} from '../../overlays/Captions';
import {useFontsReady} from '../../overlays/fonts';
import {C, FONT} from '../../theme';
import WORDS_RAW from '../../pegdoll/words08.json';
import {GeoGrill, GeoSausages, GeoSmoke, GeoSnacks, GeoTable, GeoTongs, PopBurst} from '../../flatgeo/geoprops';
import {Pose, Puppet, SPEC, handPos, headCenter} from '../../flatgeo/Rig';
import {FlatDefs, ShapeRimCtx, Who} from '../../flatgeo/style';
import {CACHE_LAYERS, CachedLayer, LayerContent} from '../cache';
import {Cam3, H, W, project, scaleAt} from '../camera';
import {Grade, SCRIPT_GOLDEN} from '../grade';
import {FgGrass, FgPlane, Ground, GroundPatches, Tufts} from '../ground';
import {CastShadow, Dust, Glow, LightDefs, Lit, SunDisk} from '../light';
import {FPS, lag} from '../motion';
import {Gauge, MountainBody, RULER_X, Ruler, SummitFlag, TableBalloons, VikTower} from '../props3';
import {BulbDefs, Lights, Sky} from '../sets/Backyard3D';
import {PlaneScale, Plane, Stage, Sun} from '../Stage';
import {BALLOONS, BALLOON_R, BT, M_PX, NIK_POP, SUMMIT, altitude, balloonPos, gaugeValue, vikCount} from './beats08';
import {BLOW_TURN, nikPoseV3} from './nik08';
import {Balloon, GrateTop, InsertSausages, Sparks, balloonGrad} from './Opening08';
import {LOOK, MCam, POS3, SHOTS3, SUN_BASE, V3_SECONDS, isFast, shot3At} from './plan08';
import {flipK, sausageWobble, vikPoseV3} from './vik08';

export {V3_SECONDS};
const WORDS = WORDS_RAW as {word: string; start: number; end: number}[];
const NIK_HC = headCenter('nik');
const R_NIK = SPEC.nik.headR;

// ---------- shared pieces ----------
const Character: React.FC<{who: Who; x: number; d: number; pose: Pose; name: string; holdR?: React.ReactNode}> = ({who, x, d, pose, name, holdR}) => (
  <Plane d={d} name={name} haze={0}>
    <g transform={`translate(${x} 0)`}>
      <CastShadow>
        <Puppet who={who} pose={pose} shadow={false} holdR={holdR} />
      </CastShadow>
      <Lit rimPx={2.5} core={14}>
        <Puppet who={who} pose={pose} holdR={holdR} />
      </Lit>
    </g>
  </Plane>
);
const tongs = <g transform="translate(0 10)"><GeoTongs /></g>;

const Card: React.FC<{t: number; at: number; until: number; label?: string; word: string; y: number; big?: boolean}> = ({t, at, until, label, word, y, big}) => {
  if (t < at || t >= until) return null;
  const k = Math.min(1, (t - at) / 0.3);
  const p = 1 - Math.pow(1 - k, 3) + Math.sin(k * Math.PI) * 0.12; // ease-out with a little overshoot
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: `${y * 100}%`, display: 'flex', justifyContent: 'center', fontFamily: FONT}}>
      <div style={{
        transform: `translateY(-50%) scale(${0.4 + 0.6 * p}) rotate(${(1 - k) * -5 - 1.5}deg)`, opacity: Math.min(1, k * 2.5),
        background: `linear-gradient(170deg, ${C.indigo} 0%, ${C.indigoDeep} 100%)`, border: `${big ? 10 : 7}px solid ${C.accent}`, borderRadius: big ? 34 : 24,
        padding: big ? '22px 44px 14px' : '10px 30px 4px', textAlign: 'center', boxShadow: `0 ${big ? 12 : 8}px 0 ${C.ink}, 0 18px 40px rgba(20,16,60,0.45)`,
      }}>
        {label ? <div style={{color: C.accent, fontWeight: 800, fontSize: big ? 44 : 36, letterSpacing: 5, textTransform: 'uppercase', lineHeight: 1}}>{label}</div> : null}
        <div style={{color: C.white, fontWeight: 800, fontSize: big ? 104 : 64, lineHeight: 1.05, textShadow: big ? `0 6px 0 ${C.ink}` : undefined, whiteSpace: 'pre'}}>{word}</div>
      </div>
    </div>
  );
};

// a number pill that springs in on its word (screen space)
const Pill: React.FC<{t: number; at: number; x: number; y: number; children: React.ReactNode; size?: number; until?: number}> = ({t, at, x, y, children, size = 84, until = 99}) => {
  if (t < at || t >= until) return null;
  const k = Math.min(1, (t - at) / 0.28);
  const p = 1 - Math.pow(1 - k, 3) + Math.sin(k * Math.PI) * 0.14;
  const out = until < 99 ? Math.min(1, Math.max(0, (until - t) / 0.15)) : 1;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${(0.35 + 0.65 * p) * (0.8 + 0.2 * out)})`, opacity: Math.min(1, k * 3) * out, fontFamily: FONT, whiteSpace: 'nowrap'}}>
      <div style={{background: `linear-gradient(170deg, ${C.indigo} 0%, ${C.indigoDeep} 100%)`, border: `7px solid ${C.accent}`, borderRadius: 26, padding: '6px 30px 0', color: C.white, fontWeight: 800, fontSize: size, lineHeight: 1.15, boxShadow: `0 8px 0 ${C.ink}`}}>
        {children}
      </div>
    </div>
  );
};

// ---------- yard ----------
const YardScene: React.FC<{t: number; frame: number; cam: Cam3; camM: Cam3; sun: Sun; shotId: string; cache: boolean}> = ({t, frame, cam, camM, sun, shotId, cache}) => {
  const nik = nikPoseV3(t, frame);
  const vik = vikPoseV3(t, frame);
  const svgStyle: React.CSSProperties = {position: 'absolute', inset: 0, filter: 'contrast(1.12)'};
  const Svg: React.FC<{children: React.ReactNode; id: string}> = ({children, id}) => (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={svgStyle}>
      <FlatDefs />
      {balloonGrad}
      <ShapeRimCtx.Provider value={false}>
        <Stage cam={cam} sun={sun} t={t} id={`${shotId}${id}`}>
          <LightDefs />
          <BulbDefs />
          {children}
        </Stage>
      </ShapeRimCtx.Provider>
    </svg>
  );
  const layers = (group: 'far' | 'mid') =>
    CACHE_LAYERS.filter((l) => l.group === group).map((l) =>
      cache ? (
        <CachedLayer key={l.name} shot={shotId} layer={l.name} d={l.d} cam={cam} camM={camM} />
      ) : (
        <Svg key={l.name} id={`live-${l.name}`}><LayerContent name={l.name} cam={cam} /></Svg>
      ),
    );

  // S1 balloon: pinned to Nik's lips in a nearer plane (rack focus), then swings to his side on its string
  const puffs = [0, 0.2, 0.4];
  const br = 28 + puffs.reduce((a, p0, i) => a + [10, 10, 8][i] * Math.min(1, Math.max(0, (t - p0) / 0.12)) * (1 + 0.15 * Math.sin(Math.min(1, Math.max(0, (t - p0) / 0.12)) * Math.PI)), 0);
  const rel = t < 0.6 ? 0 : 1 - Math.exp(-(t - 0.6) * 6) * Math.cos((t - 0.6) * 9);
  const mx = R_NIK * Math.sin(BLOW_TURN) * 0.92;
  const my = NIK_HC[1] + SPEC.nik.mouthY * R_NIK;
  const pin = (x: number, y: number, d0: number, d1: number) => {
    const p = project(cam, x, y, d0);
    const s1 = scaleAt(cam, d1);
    return {x: cam.cx + (p.x - W / 2) / s1, y: (p.y - cam.hy) / s1 - cam.h};
  };
  const kA = pin(POS3.nik.x + mx + 3, my + 2, 0, -150);
  const kB = {x: 165 + Math.sin(t * 1.7) * 10, y: -420 + br * 1.1 + Math.sin(t * 2.3) * 12};
  const bal = {x: kA.x + (kB.x - kA.x) * rel, y: kA.y + (kB.y - kA.y) * rel, d: -150 + 170 * Math.min(1, rel), rot: 90 + (8 + Math.sin(t * 1.7) * 6 - 90) * Math.min(1.08, rel)};
  const knot = (() => {
    const p = project(cam, bal.x, bal.y, bal.d);
    const s0 = scaleAt(cam, 0);
    return {x: cam.cx + (p.x - W / 2) / s0, y: (p.y - cam.hy) / s0 - cam.h};
  })();
  const hand = handPos('nik', nik, 1);
  // balloon string follow-through: a spring on the balloon's sideways motion
  const stringBow = -lag((tt) => 165 + Math.sin(tt * 1.7) * 10 + (tt < 0.6 ? -120 : 0), t, {k: 60, c: 5}) * 0.4;

  const nikInYard = shotId === 'S1' || shotId === 'S2' || shotId === 'S6';
  const nikX = shotId === 'S6' ? POS3.nikYard.x : POS3.nik.x;
  const nikD = shotId === 'S6' ? POS3.nikYard.d : POS3.nik.d;
  const vikIn = shotId === 'S3' || shotId === 'S4' || shotId === 'S5';

  return (
    <>
      <Svg id="sky"><Sky /></Svg>
      {layers('far')}
      <Svg id="ground"><Ground /><GroundPatches /></Svg>
      {layers('mid')}
      <Svg id="main">
        <Plane d={1100} name="lights"><Lights t={t} sway={0.15 + (t > BT.vanishes ? 0.7 * Math.exp(-(t - BT.vanishes) * 1.2) : 0) + (t > BT.drops ? 1.0 * Math.exp(-(t - BT.drops) * 0.8) : 0)} /></Plane>
        {shotId === 'S8' ? (
          <Plane d={1099} name="gauge" haze={0}>
            <g transform={`translate(${POS3.gaugePost.x} -640)`}><Lit rimPx={2} core={10}><Gauge value={gaugeValue(t)} /></Lit></g>
          </Plane>
        ) : null}
        <Tufts dMin={-1400} dMax={1150} count={900} seed={1} />
        <Plane d={POS3.table.d} name="table" haze={0}>
          <g transform={`translate(${POS3.table.x} 0)`}>
            <Lit><GeoTable /></Lit>
            <g transform="translate(0 -172)"><Lit><GeoSnacks /></Lit></g>
          </g>
          {shotId === 'S6' || shotId === 'S7' ? <Lit rimPx={2} core={10}><TableBalloons t={t} /></Lit> : null}
        </Plane>
        <Plane d={POS3.grill.d} name="grill" haze={0}>
          <g transform={`translate(${POS3.grill.x} 0)`}>
            <Lit><GeoGrill t={t} /></Lit>
            <g transform="translate(0 -240)">
              {shotId === 'S5' ? (
                <>
                  <GrateTop t={t} />
                  <Lit><InsertSausages t={t} /></Lit>
                  <Sparks t={t} />
                  <GeoSmoke t={t} n={6} />
                </>
              ) : (
                <>
                  <GeoSmoke t={t} n={5} />
                  <g transform={`rotate(${sausageWobble(t) * 0.4})`}><Lit><GeoSausages t={t} flip={{i: 1, k: flipK(t)}} /></Lit></g>
                </>
              )}
            </g>
          </g>
        </Plane>
        <Glow x={POS3.grill.x} y={-260} d={POS3.grill.d} r={300} color="#FF9A3C" o={0.38} />
        {vikIn ? <Character who="vik" x={POS3.vik.x} d={POS3.vik.d} pose={vik} name="vik" holdR={tongs} /> : null}
        {nikInYard ? (
          <>
            {shotId !== 'S6' && t >= 0.6 && t < 4 ? (
              <Plane d={0} name="string" haze={0}>
                <path d={`M ${hand[0]} ${hand[1]} Q ${knot.x - 30 + stringBow} ${(knot.y + hand[1]) / 2 + 10} ${knot.x} ${knot.y}`} stroke="#FFF1D8" strokeWidth={2.2} fill="none" />
              </Plane>
            ) : null}
            {shotId !== 'S6' && t < 4 && bal.d >= 0 ? (
              <Plane d={bal.d} name="balloonB" haze={0}><g transform={`translate(${bal.x} ${bal.y}) rotate(${bal.rot})`}><g transform={`translate(0 ${-br * 1.1})`}><Lit><Balloon r={br} front={0} /></Lit></g></g></Plane>
            ) : null}
            <Character who="nik" x={nikX} d={nikD} pose={nik} name="nik" />
            {shotId !== 'S6' && t < 4 && bal.d < 0 ? (
              <Plane d={bal.d} name="balloonA" haze={0}><g transform={`translate(${bal.x} ${bal.y}) rotate(${bal.rot})`}><g transform={`translate(0 ${-br * 1.1})`}><Lit><Balloon r={br} front={0} /></Lit></g></g></Plane>
            ) : null}
          </>
        ) : null}
        <Dust n={70} dMin={150} dMax={1000} />
        {/* foreground framing */}
        {shotId === 'S1' || shotId === 'S2' || shotId === 'S6' ? <FgGrass dist={230} side={shotId === 'S2' ? 'L' : 'both'} /> : null}
        {shotId === 'S3' || shotId === 'S4' || shotId === 'S5' ? (
          <FgPlane d={-cam.D + 160}>
            <g transform={`translate(${cam.cx + (shotId === 'S5' ? -40 : 40)} ${-cam.h + 60})`} opacity={0.5}><GeoSmoke t={t + 3} n={4} /></g>
          </FgPlane>
        ) : null}
        {shotId === 'S7' || shotId === 'S8' ? <FgGrass dist={260} side={shotId === 'S7' ? 'L' : 'R'} frac={0.15} /> : null}
      </Svg>
    </>
  );
};

// ---------- mountain world (2-D camera) ----------
const MountainScene: React.FC<{t: number; frame: number; mc: MCam; sun: Sun; shotId: string}> = ({t, frame, mc, sun, shotId}) => {
  const vik = vikPoseV3(t, frame);
  const nik = nikPoseV3(t, frame);
  const toScr = (x: number, y: number) => ({x: 540 + (x - mc.cx) * mc.s, y: 960 + (y - mc.cy) * mc.s});
  const world = `translate(${540 - mc.cx * mc.s} ${960 - mc.cy * mc.s}) scale(${mc.s})`;
  const horizon = toScr(0, 0).y;
  const dummy: Cam3 = {cx: 0, h: 0, D: 1, hy: 0, mm: 24, focus: 0, N: 8, roll: 0, ...LOOK};
  // Nik pops in on "blink": 2-frame vertical smear, then overshoot
  const popF = frame - Math.round(NIK_POP * FPS);
  const nikVisible = popF >= 0;
  const smear = popF >= 0 && popF < 2;
  const popScale = popF < 2 ? 1 : 1 + 0.16 * Math.exp(-(popF - 2) / 4) * Math.cos((popF - 2) / 2.2);
  const A = altitude(t);
  const rulerW = Math.max(40, 12 / mc.s);
  const labelPx = (m: number) => toScr(RULER_X + rulerW * 4.4, -m * M_PX);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, filter: 'contrast(1.1)'}}>
      <FlatDefs />
      <ShapeRimCtx.Provider value={false}>
        <Stage cam={dummy} sun={sun} t={t} id={`${shotId}m`}>
          <LightDefs />
          <defs>
            <linearGradient id="mtnSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#4C5A9E" />
              <stop offset="0.45" stopColor="#C995A0" />
              <stop offset="0.8" stopColor="#FFC27A" />
              <stop offset="1" stopColor="#FFE0A6" />
            </linearGradient>
          </defs>
          <rect width={W} height={H} fill="url(#mtnSky)" />
          <SunDisk />
          {/* distant ranges + cloud sea (screen space, gentle parallax) */}
          {(() => {
            const base = shotId === 'S9' ? Math.min(H + 200, Math.max(1200, horizon)) : 1560;
            const par = (mc.cx * mc.s * 0.02) % 400;
            return (
              <g>
                {[-1, 0, 1, 2, 3].map((i) => (
                  <path key={i} d={`M ${i * 420 - 300 - par} ${base} L ${i * 420 - 80 - par} ${base - 260 - (i % 2) * 90} L ${i * 420 + 160 - par} ${base} Z`} fill="#8A86B8" opacity={0.75} />
                ))}
                <rect x={-50} y={base - 4} width={W + 100} height={H} fill="#F3D9B8" opacity={0.92} />
                {[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={`c${i}`} cx={(i * 260 - par * 1.6 + 2000) % 1400 - 160} cy={base + 20} rx={170} ry={46} fill="#FFF1DC" />)}
              </g>
            );
          })()}
          <g transform={world}>
            <PlaneScale.Provider value={mc.s}>
              {/* base plain */}
              <rect x={-4e6} y={0} width={8e6} height={4e6} fill="#7A8A4C" />
              {mc.s < 0.05 ? <Lit rimPx={2.5} core={8 / Math.max(mc.s, 0.001)}><MountainBody /></Lit> : <MountainBody />}
              <Ruler s={mc.s} />
              <VikTower count={vikCount(t)} s={mc.s} cy={mc.cy} />
              {shotId === 'S9' ? (
                <g>
                  <CastShadow><Puppet who="vik" pose={vik} shadow={false} /></CastShadow>
                  <Lit rimPx={2.5} core={14}><Puppet who="vik" pose={vik} /></Lit>
                </g>
              ) : null}
              <SummitFlag />
              {nikVisible && shotId !== 'S9' ? (
                <g transform={`translate(${SUMMIT.x} ${SUMMIT.y})`}>
                  {smear ? (
                    <path d={`M -60 0 Q -40 -900 0 -1300 Q 40 -900 60 0 Z`} fill="#F5992E" opacity={0.75} />
                  ) : (
                    <g transform={`scale(${1 / Math.sqrt(popScale)} ${popScale})`}>
                      <CastShadow><Puppet who="nik" pose={nik} shadow={false} /></CastShadow>
                      <Lit rimPx={2.5} core={14}><Puppet who="nik" pose={nik} /></Lit>
                    </g>
                  )}
                </g>
              ) : null}
              {shotId === 'S11' ? (() => {
                const k = Math.min(1, Math.max(0, (t - BT.pop) / 0.55));
                return (
                  <g transform={`translate(${SUMMIT.x} ${SUMMIT.y})`}>
                    <g transform={`translate(${-R_NIK * 1.1} ${NIK_HC[1]})`}><PopBurst k={k} dir={-2.3} r={75} /></g>
                    <g transform={`translate(${R_NIK * 1.1} ${NIK_HC[1]})`}><PopBurst k={k} dir={-0.84} r={75} /></g>
                  </g>
                );
              })() : null}
            </PlaneScale.Provider>
          </g>
          {/* ruler labels (screen space, readable at any zoom) */}
          {shotId === 'S9'
            ? [0, 500, 1000, 1500, 2000].map((m) => {
                const p = labelPx(m);
                if (p.y < -60 || p.y > H + 60 || (m > A + 1 && m !== 2000)) return null;
                const big = m === 2000;
                return (
                  <text key={m} x={p.x + 14} y={p.y + (big ? 28 : 16)} fontSize={big ? 84 : 46} fontWeight={800} fill="#FFFFFF" stroke="#1C1838" strokeWidth={big ? 10 : 7} paintOrder="stroke" style={{fontFamily: FONT}}>
                    {m.toLocaleString('en-US')} m
                  </text>
                );
              })
            : null}
        </Stage>
      </ShapeRimCtx.Provider>
    </svg>
  );
};

// ---------- composition ----------
// `shift` re-centres the motion-blur shutter: CameraMotionBlur samples frames +0.5…+0.9 ahead of
// the current frame, so blurred frames are rendered 0.7 frame earlier → samples span −0.2…+0.2.
const Frame: React.FC<{shift?: number}> = ({shift = 0}) => {
  let f = useCurrentFrame() + shift;
  // a blur sample never crosses a cut: clamp it into the shot of the frame it belongs to
  if (shift) {
    const own = shot3At(Math.round(f) / FPS);
    f = Math.min(Math.max(f, own.from * FPS + 1e-3), own.to * FPS - 1e-3);
  }
  const t = f / FPS;
  const frame = Math.floor(f + 1e-6);
  const shot = shot3At(t);
  const sun: Sun = {...SUN_BASE, ...shot.sun};
  const noCache = Boolean((getInputProps() as {noCache?: boolean}).noCache);
  if (shot.set === 'mtn') {
    const mc = shot.mcam!(t);
    const shake = shot.id === 'S11' && t >= BT.pop && t < BT.pop + 2 / FPS ? (frame % 2 ? 9 : -9) : 0;
    return (
      <AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.6}px)`}}>
        <MountainScene t={t} frame={frame} mc={mc} sun={sun} shotId={shot.id} />
      </AbsoluteFill>
    );
  }
  const cam = shot.cam!(t);
  const camM = shot.cam!((shot.from + shot.to) / 2);
  return <YardScene t={t} frame={frame} cam={cam} camM={camM} sun={sun} shotId={shot.id} cache={Boolean(shot.cache) && !noCache} />;
};

export const Opening08v3: React.FC = () => {
  useFontsReady();
  const f = useCurrentFrame();
  const t = f / FPS;
  const shot = shot3At(t);
  // screen-space explanation overlays
  const o2 = (() => {
    if (shot.set !== 'yard' || (shot.id !== 'S6' && shot.id !== 'S7')) return null;
    const cam = shot.cam!(t);
    const p = balloonPos(2, t);
    const highest = Math.min(...BALLOONS.map((_, i) => balloonPos(i, t).y)) - BALLOON_R * 2.3;
    const top = project(cam, p.x, highest, POS3.table.d);
    return {x: Math.min(W - 260, Math.max(260, top.x)), y: Math.max(230, top.y - 90)};
  })();
  const A = altitude(t);
  return (
    <AbsoluteFill style={{background: '#2A2660'}}>
      {isFast(t) ? (
        <CameraMotionBlur shutterAngle={180} samples={5}>
          <Frame shift={-0.7} />
        </CameraMotionBlur>
      ) : (
        <Frame />
      )}
      <Grade script={{...SCRIPT_GOLDEN, warm: 'rgba(255,186,98,0.06)'}} frame={f} grain={0.02} edge={0.8} />
      <Card t={t} at={-0.25} until={2.0} word={'NO OXYGEN\nFOR 5 SECONDS?'} y={0.095} big />
      <Card t={t} at={BT.barbecue} until={8.45} label="The bet" word="VIK'S BARBECUE" y={0.12} />
      {o2 ? (
        <>
          <Pill t={t} at={BT.fifth} until={BT.vanishes + 0.05} x={o2.x - 120} y={o2.y}>1 in 5</Pill>
          <Pill t={t} at={BT.air} until={BT.vanishes + 0.05} x={o2.x + 150} y={o2.y} size={84}>= 21%</Pill>
          <Pill t={t} at={BT.vanishes + 0.3} x={540} y={o2.y} size={80}>4 of 5 left</Pill>
        </>
      ) : null}
      {shot.id === 'S9' ? (
        <div style={{position: 'absolute', right: 50, top: 150, textAlign: 'right', fontFamily: FONT, color: C.white, textShadow: `0 6px 0 ${C.ink}`, WebkitTextStroke: `10px ${C.ink}`, paintOrder: 'stroke fill'}}>
          <div style={{fontSize: 110, fontWeight: 800, lineHeight: 1}}>{A < 10 ? A.toFixed(2) : (Math.round(A / 10) * 10).toLocaleString('en-US')} m</div>
          <div style={{fontSize: 84, fontWeight: 800, lineHeight: 1.1, color: C.accent}}>× {vikCount(t).toLocaleString('en-US')} {vikCount(t) === 1 ? 'Vik' : 'Viks'}</div>
        </div>
      ) : null}
      <Captions words={WORDS} placeAt={(t0) => (t0 >= 13.6 && t0 < 15.3 ? 0.78 : 0.7)} />
      <Audio src={staticFile('pegdoll/audio08.wav')} />
    </AbsoluteFill>
  );
};

export {SHOTS3};
