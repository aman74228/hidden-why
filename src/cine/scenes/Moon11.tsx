// Short #11 — What If the Moon Fell? (flat geo v3 engine, night regrade of the v3 backyard).
import React from 'react';
import {AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from '../../overlays/Captions';
import {useFontsReady} from '../../overlays/fonts';
import {C, FONT} from '../../theme';
import {GeoSnacks, GeoTable} from '../../flatgeo/geoprops';
import {Pose, Puppet, handPos} from '../../flatgeo/Rig';
import {FlatDefs, ShapeRimCtx, Who} from '../../flatgeo/style';
import {Cam3, H, W, project} from '../camera';
import {Grade} from '../grade';
import {FgGrass, Ground, GroundLookCtx, GroundPatches, NIGHT_LAWN, Tufts} from '../ground';
import {CastShadow, Dust, Glow, GodRays, LightDefs, Lit} from '../light';
import {FPS} from '../motion';
import {Moon, RingBand, SandBall, Strap, Telescope, ToySaturn} from '../props11';
import {BulbDefs, DEPTH, Fence, Hedge, Lights, Mountains, NIGHT, SetLookCtx, Sky, Trees} from '../sets/Backyard3D';
import {Plane, Stage, Sun} from '../Stage';
import {HOLD, MOON_LIGHT, POS11, SHOTS11, Shot11, WORDS11, shot11At} from './plan11';

export {FRAMES11, SECONDS11} from './plan11';

// night colours that should still get the soft key gradient (FlatDefs only builds gradients for listed colours)
const NIGHT_EXTRA = [NIGHT.fence, NIGHT.hedge, NIGHT.post];

// Night ambient on characters/props: cooler and a touch darker; the warm string-light key and the
// cool moon rim are added on top (Glow pools + Lit rim), so faces stay readable and never go black.
const NightDefs: React.FC = () => (
  <defs>
    <filter id="night11" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="0.8 0 0 0 0.015  0 0.8 0 0 0.025  0 0 0.9 0 0.07  0 0 0 1 0" />
    </filter>
  </defs>
);

const Character: React.FC<{who: Who; x: number; d: number; pose: Pose; name: string; holdR?: React.ReactNode; holdL?: React.ReactNode; children?: React.ReactNode}> = ({who, x, d, pose, name, holdR, holdL, children}) => (
  <Plane d={d} name={name} haze={0}>
    <g transform={`translate(${x} 0)`}>
      <CastShadow><Puppet who={who} pose={pose} shadow={false} holdR={holdR} holdL={holdL} /></CastShadow>
      <g filter="url(#night11)">
        <Lit rimPx={2.5} core={14}><Puppet who={who} pose={pose} holdR={holdR} holdL={holdL} /></Lit>
      </g>
      {children}
    </g>
  </Plane>
);

// ---------- still-level poses (the motion pass keys these) ----------
const nikPose = (id: string, t: number): Pose => {
  if (id === 'S1') return {eyes: 'wide', mouth: Math.floor(t * 7) % 3 ? 'O' : 'AI', look: [0.35, -0.9], headTilt: -10, headNod: -4, browL: {lift: 0.24, tilt: 8}, browR: {lift: 0.24, tilt: 8}, armR: {sh: 162, el: 8, hand: 'point'}, armL: {sh: 14, el: 22, hand: 'open'}, turn: 0.25, headTurn: 0.35, lean: -3, spine: -3};
  return {eyes: 'wide', mouth: 'O', look: [0.2, -0.9], headTilt: -8, armR: {sh: 10, el: 10}, armL: {sh: 10, el: 10}};
};
// Gus holds the sand ball by two straps: the near (screen-left) hand pulls hard, the far hand barely.
const BALL = {x: -6, y: -138, r: 40};
const NEAR_HAND: [number, number] = [-128, -150];
const FAR_HAND: [number, number] = [98, -142];
const gusPose = (id: string, t: number): Pose => {
  if (id === 'S9') {
    const tug = Math.sin(t * Math.PI * 2 * 1.2) * 4;
    return {eyes: 'open', mouth: 'smirk', look: [0.05, 0.75], headTilt: -6, headNod: 3, lean: 2, spine: 2,
      armL: {target: [NEAR_HAND[0] - tug, NEAR_HAND[1]], hand: 'fist', elbowDown: true},
      armR: {target: FAR_HAND, hand: 'fist', elbowDown: true}};
  }
  if (id === 'S15') return {eyes: 'open', mouth: 'smirk', look: [-0.6, 0.4], headTilt: -4, lean: 3, spine: 6, armL: {target: [POS11.saturn.x - POS11.gusTable.x + 12, -188], hand: 'pinch', elbowDown: true}, armR: {sh: 12, el: 24, hand: 'open'}};
  return {eyes: 'open', mouth: 'rest', armL: {sh: 10, el: 10}, armR: {sh: 10, el: 10}};
};

// ---------- yard ----------
const YardScene: React.FC<{t: number; frame: number; cam: Cam3; sun: Sun; shot: Shot11}> = ({t, frame, cam, sun, shot}) => {
  const id = shot.id;
  const svgStyle: React.CSSProperties = {position: 'absolute', inset: 0, filter: 'contrast(1.08)'};
  const Svg: React.FC<{children: React.ReactNode; sid: string}> = ({children, sid}) => (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={svgStyle}>
      <FlatDefs extra={NIGHT_EXTRA} />
      <NightDefs />
      <ShapeRimCtx.Provider value={false}>
        <SetLookCtx.Provider value={NIGHT}>
          <GroundLookCtx.Provider value={NIGHT_LAWN}>
            <Stage cam={cam} sun={sun} t={t} id={`${id}${sid}`}>
              <LightDefs />
              <BulbDefs />
              {children}
            </Stage>
          </GroundLookCtx.Provider>
        </SetLookCtx.Provider>
      </ShapeRimCtx.Provider>
    </svg>
  );
  const moon = shot.moon?.(t) ?? null;
  const ring = shot.ring?.(t) ?? 0;
  const horizon = project(cam, 0, 0, 1e6).y;
  const gusIn = id === 'S9' || id === 'S15';
  const gus = gusPose(id, t);
  const gx = id === 'S15' ? POS11.gusTable : POS11.gus;
  // ball + straps live in Gus's body space (hands from the rig, so they always touch)
  const hL = handPos('gus', gus, -1);
  const hR = handPos('gus', gus, 1);
  return (
    <>
      <Svg sid="sky">
        <Sky />
        {ring > 0 ? <RingBand cx={560} cy={horizon + 180} rx={1400} ry={1250} tilt={-14} form={ring} t={t} id={`${id}rb`} /> : null}
        {moon ? (
          <>
            <GodRays n={7} o={0.1} len={2400} />
            <g transform={`translate(${moon.x} ${moon.y})`}><Moon r={moon.r} stretch={moon.stretch} crack={moon.crack} id={`${id}moon`} /></g>
          </>
        ) : null}
        <Plane d={DEPTH.mountains} name="mtn" haze={0.3}><Mountains /></Plane>
        <Plane d={DEPTH.trees} name="trees"><Trees /></Plane>
      </Svg>
      <Svg sid="ground">
        <Ground />
        <GroundPatches />
        <Plane d={DEPTH.fence} name="fence"><Fence /></Plane>
        <Plane d={DEPTH.hedge} name="hedge"><Hedge /></Plane>
        <Tufts dMin={1200} dMax={2250} count={260} seed={7} xSpan={3500} />
      </Svg>
      <Svg sid="main">
        <Plane d={DEPTH.lights} name="lights" haze={0}><Lights t={t} sway={0.15} glow={1.5} /></Plane>
        {/* warm key: pools of string-light glow over the lawn and the cast */}
        {[-1800, -600, 600, 1800].map((x) => <Glow key={x} x={x} y={-900} d={DEPTH.lights} r={900} color="#FFB45C" o={0.22} />)}
        <Tufts dMin={-1400} dMax={1150} count={900} seed={1} />
        <Plane d={POS11.table.d} name="table" haze={0}>
          <g filter="url(#night11)">
            <g transform={`translate(${POS11.table.x} 0)`}>
              <Lit><GeoTable /></Lit>
              {id === 'S15' ? null : <g transform="translate(-120 -172)"><Lit><GeoSnacks /></Lit></g>}
            </g>
            {id === 'S9' ? null : <g transform={`translate(${POS11.scope.x} 0)`}><Lit rimPx={2} core={10}><Telescope aim={id === 'S15' ? -58 : -40} /></Lit></g>}
            {id === 'S15' ? <g transform={`translate(${POS11.saturn.x} -172)`}><Lit rimPx={2} core={8}><ToySaturn tilt={-14} r={40} /></Lit></g> : null}
          </g>
        </Plane>
        {gusIn ? (
          <Character who="gus" x={gx.x} d={gx.d} pose={gus} name="gus">
            {id === 'S9' ? (
              <g>
                <Strap a={[BALL.x - BALL.r * 0.9, BALL.y + 4]} b={hL} slack={1} label="NEAR" s={0.55} />
                <Strap a={[BALL.x + BALL.r * 0.9, BALL.y + 4]} b={hR} slack={18} label="FAR" s={0.55} />
                <g transform={`translate(${BALL.x} ${BALL.y})`} filter="url(#night11)"><Lit rimPx={2} core={6}><SandBall r={BALL.r} stretch={1.08} t={t} /></Lit></g>
              </g>
            ) : null}
          </Character>
        ) : null}
        {id === 'S1' ? <Character who="nik" x={POS11.nik.x} d={POS11.nik.d} pose={nikPose(id, t)} name="nik" /> : null}
        {/* fireflies instead of sun dust: sparse warm motes */}
        <Dust n={40} dMin={150} dMax={1000} />
        {id === 'S1' || id === 'S15' ? <FgGrass dist={230} side={id === 'S1' ? 'R' : 'both'} frac={0.14} /> : null}
      </Svg>
      {frame < 0 ? null : null}
    </>
  );
};

// ---------- cards (v3 style) ----------
const Card: React.FC<{t: number; at: number; until: number; label?: string; word: string; y: number; big?: boolean}> = ({t, at, until, label, word, y, big}) => {
  if (t < at || t >= until) return null;
  const k = at <= 0 ? 1 : Math.min(1, (t - at) / 0.3);
  const p = 1 - Math.pow(1 - k, 3) + Math.sin(k * Math.PI) * 0.12;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: `${y * 100}%`, display: 'flex', justifyContent: 'center', fontFamily: FONT}}>
      <div style={{
        transform: `translateY(-50%) scale(${0.4 + 0.6 * p}) rotate(${(1 - k) * -5 - 1.5}deg)`, opacity: Math.min(1, k * 2.5),
        background: `linear-gradient(170deg, ${C.indigo} 0%, ${C.indigoDeep} 100%)`, border: `${big ? 10 : 7}px solid ${C.accent}`, borderRadius: big ? 34 : 24,
        padding: big ? '22px 44px 14px' : '10px 30px 4px', textAlign: 'center', boxShadow: `0 ${big ? 12 : 8}px 0 ${C.ink}, 0 18px 40px rgba(20,16,60,0.45)`, maxWidth: 980,
      }}>
        {label ? <div style={{color: C.accent, fontWeight: 800, fontSize: big ? 44 : 36, letterSpacing: 5, textTransform: 'uppercase', lineHeight: 1}}>{label}</div> : null}
        <div style={{color: C.white, fontWeight: 800, fontSize: big ? 104 : 64, lineHeight: 1.05, textShadow: big ? `0 6px 0 ${C.ink}` : undefined, whiteSpace: 'pre'}}>{word}</div>
      </div>
    </div>
  );
};

const SCRIPT_NIGHT = {warm: 'rgba(255,176,96,0.07)', cool: 'rgba(18,22,74,0.3)', angle: 135, vignette: 0.5, lift: 'rgb(20,22,58)'};

export const Moon11: React.FC = () => {
  useFontsReady();
  const f = useCurrentFrame();
  const t = f / FPS;
  const shot = shot11At(t);
  const cam = shot.cam(Math.min(t, shot.to));
  const m = shot.moon?.(t);
  const sun: Sun = m ? {...MOON_LIGHT, sx: m.x, sy: m.y} : MOON_LIGHT;
  const silent = Boolean((getInputProps() as {silent?: boolean}).silent);
  return (
    <AbsoluteFill style={{background: '#141A48'}}>
      <YardScene t={t} frame={f} cam={cam} sun={sun} shot={shot} />
      <Grade script={SCRIPT_NIGHT} frame={f} grain={0.022} edge={0.8} />
      <Card t={t} at={0} until={2.13} word={'WHAT IF\nTHE MOON FELL?'} y={0.11} big />
      {shot.id === 'S15' ? <Card t={t} at={shot.from + 0.3} until={shot.to} word="LIKE SATURN" y={0.1} /> : null}
      <Captions words={WORDS11} />
      {silent ? null : <Audio src={staticFile('vo/11-moon-fell.mp3')} />}
    </AbsoluteFill>
  );
};

export {SHOTS11, HOLD};
