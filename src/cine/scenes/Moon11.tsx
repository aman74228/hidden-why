// Short #11 — What If the Moon Fell? (flat geo v3 engine, night regrade of the v3 backyard).
import React from 'react';
import {AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from '../../overlays/Captions';
import {useFontsReady} from '../../overlays/fonts';
import {C, FONT} from '../../theme';
import {GeoSnacks, GeoTable} from '../../flatgeo/geoprops';
import {Pose, Puppet, SPEC, handPos, headCenter} from '../../flatgeo/Rig';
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
    {/* close-ups: less night darkening, so the warm key + moon rim carry the shape */}
    <filter id="night11cu" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="0.94 0 0 0 0.01  0 0.9 0 0 0.015  0 0 0.95 0 0.05  0 0 0 1 0" />
    </filter>
    {/* warm string-light key from frame right: a soft warm edge on right-facing silhouettes */}
    <filter id="warmkey11" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
      <feOffset in="SourceAlpha" dx={-9} dy={3} result="o" />
      <feComposite in="SourceAlpha" in2="o" operator="out" result="e" />
      <feGaussianBlur in="e" stdDeviation={2.2} result="b" />
      <feFlood floodColor="#FFB867" floodOpacity={0.8} />
      <feComposite in2="b" operator="in" result="rim" />
      <feOffset in="SourceAlpha" dx={-60} dy={0} result="o2" />
      <feComposite in="SourceAlpha" in2="o2" operator="out" result="e2" />
      <feGaussianBlur in="e2" stdDeviation={26} result="b2" />
      <feComposite in="b2" in2="SourceAlpha" operator="in" result="w2" />
      <feFlood floodColor="#FFB060" floodOpacity={0.28} />
      <feComposite in2="w2" operator="in" result="wash" />
      <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="wash" /><feMergeNode in="rim" /></feMerge>
    </filter>
  </defs>
);

const Character: React.FC<{who: Who; x: number; d: number; pose: Pose; name: string; holdR?: React.ReactNode; holdL?: React.ReactNode; mid?: React.ReactNode; cu?: boolean; children?: React.ReactNode}> = ({who, x, d, pose, name, holdR, holdL, mid, cu, children}) => (
  <Plane d={d} name={name} haze={0}>
    <g transform={`translate(${x} 0)`}>
      <CastShadow><Puppet who={who} pose={pose} shadow={false} holdR={holdR} holdL={holdL} /></CastShadow>
      <g filter={cu ? 'url(#night11cu)' : 'url(#night11)'}>
        <g filter={cu ? 'url(#warmkey11)' : undefined}>
          <Lit rimPx={cu ? 5 : 2.5} core={14}><Puppet who={who} pose={pose} holdR={holdR} holdL={holdL} mid={mid} /></Lit>
        </g>
      </g>
      {children}
    </g>
  </Plane>
);

// ---------- still-level poses (the motion pass keys these) ----------
const nikPose = (id: string, t: number): Pose => {
  if (id === 'S1') return {eyes: 'wide', mouth: Math.floor(t * 7) % 3 ? 'O' : 'AI', look: [0.35, -0.9], headTilt: -10, headNod: -4, browL: {lift: 0.24, tilt: 8}, browR: {lift: 0.24, tilt: 8}, armR: {sh: 162, el: 8, hand: 'point'}, armL: {target: [-14, -120], hand: 'open', elbowDown: true}, turn: 0.25, headTurn: 0.35, lean: -3, spine: -3};
  return {eyes: 'wide', mouth: 'O', look: [0.2, -0.9], headTilt: -8, armR: {sh: 10, el: 10}, armL: {sh: 10, el: 10}};
};
// Gus holds the sand ball by two straps: the near (screen-left) hand pulls hard, the far hand barely.
const BALL = {x: -8, y: -118, r: 50};
const NEAR_HAND: [number, number] = [BALL.x - BALL.r - 18, BALL.y + 4];
const FAR_HAND: [number, number] = [BALL.x + BALL.r + 12, BALL.y + 8];
const gusPose = (id: string, t: number): Pose => {
  if (id === 'S9') {
    const tug = Math.sin(t * Math.PI * 2 * 1.2) * 3;
    return {eyes: 'open', mouth: 'smirk', look: [-0.1, 0.8], headTilt: -6, headNod: 3, lean: 2, spine: 2,
      armL: {target: [NEAR_HAND[0] - tug, NEAR_HAND[1]], hand: 'open', elbowDown: true},
      armR: {target: FAR_HAND, hand: 'open', elbowDown: true}};
  }
  if (id === 'S15') return {eyes: 'open', mouth: 'smirk', look: [-0.6, 0.4], headTilt: -4, lean: 3, spine: 6, armL: {target: [POS11.saturn.x - POS11.gusTable.x + 12, -188], hand: 'point', elbowDown: true}, armR: {sh: 12, el: 24, hand: 'open'}};
  return {eyes: 'open', mouth: 'rest', armL: {sh: 10, el: 10}, armR: {sh: 10, el: 10}};
};

// out-of-focus string-light bulbs behind a close-up (screen space)
const BOKEH_C = ['#FFD27A', '#FFB45C', '#9FE0D8', '#F7A8B8', '#FFF1C8', '#FFC870'];
const Bokeh: React.FC<{t: number; id: string}> = ({t, id}) => {
  const rnd = (i: number) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
  return (
    <g style={{mixBlendMode: 'screen'}}>
      <defs><filter id={`${id}-bk`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={5} /></filter></defs>
      <g filter={`url(#${id}-bk)`}>
        {Array.from({length: 18}).map((_, i) => {
          // two sagging wires of bulbs across the top of frame
          const row = i % 2, u = (i >> 1) / 8;
          const x = -40 + u * 1160 + rnd(i) * 30 + Math.sin(t * 0.4 + i) * 4;
          const y = (row ? 330 : 170) + Math.sin(u * Math.PI) * (row ? 150 : 110) + rnd(i + 9) * 24;
          const r = (row ? 34 : 24) + rnd(i + 3) * 14;
          const tw = 0.75 + 0.25 * Math.sin(t * 1.1 + i * 1.7);
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={r * 2.2} fill={BOKEH_C[i % BOKEH_C.length]} opacity={0.12 * tw} />
              <circle cx={x} cy={y} r={r} fill={BOKEH_C[i % BOKEH_C.length]} opacity={0.62 * tw} />
            </g>
          );
        })}
      </g>
    </g>
  );
};

// sky-ring tangent angle (deg, screen) where the band crosses screen x = X (upper half of the ellipse)
const RING = {dx: 560, dy: 180, rx: 1400, ry: 1250, tilt: -14};
const ringTiltAt = (X: number, cx: number, cy: number) => {
  const th = (RING.tilt * Math.PI) / 180;
  let best = {e: 1e9, ang: RING.tilt};
  for (let i = 0; i <= 720; i++) {
    const a = Math.PI + (i / 720) * Math.PI;
    const px = cx + RING.rx * Math.cos(a) * Math.cos(th) - RING.ry * Math.sin(a) * Math.sin(th);
    const e = Math.abs(px - X);
    if (e < best.e) {
      const dx = -RING.rx * Math.sin(a) * Math.cos(th) - RING.ry * Math.cos(a) * Math.sin(th);
      const dy = -RING.rx * Math.sin(a) * Math.sin(th) + RING.ry * Math.cos(a) * Math.cos(th);
      best = {e, ang: (Math.atan2(dy, dx) * 180) / Math.PI};
    }
  }
  return best.ang;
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
  // toy Saturn's ring lines up with the sky ring where the band passes above it
  const satP = project(cam, POS11.saturn.x, -172 - 84, POS11.saturn.d);
  const saturnTilt = id === 'S15' ? ringTiltAt(satP.x, RING.dx, horizon + RING.dy) : -14;
  // S9: hands cup the ball; it bulges toward the NEAR side (stretch about its far edge)
  const ball = (
    <g transform={`translate(${BALL.x} ${BALL.y})`}>
      <g transform={`translate(${BALL.r} 0) scale(1.14 0.94) translate(${-BALL.r} 0)`}>
        <Lit rimPx={2} core={6}><SandBall r={BALL.r} t={t} /></Lit>
      </g>
    </g>
  );
  return (
    <>
      <Svg sid="sky">
        <Sky />
        {ring > 0 ? <RingBand cx={RING.dx} cy={horizon + RING.dy} rx={RING.rx} ry={RING.ry} tilt={RING.tilt} form={ring} t={t} id={`${id}rb`} /> : null}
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
        {id === 'S9' ? (
          <>
            {/* push the far layers back so Gus separates from them */}
            <rect x={0} y={0} width={W} height={H} fill="#141A48" opacity={0.3} />
            <Bokeh t={t} id={`${id}bk`} />
          </>
        ) : null}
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
              {id === 'S15' || id === 'S9' ? null : <g transform="translate(-120 -172)"><Lit><GeoSnacks /></Lit></g>}
            </g>
            {id === 'S9' ? null : <g transform={`translate(${POS11.scope.x} 0)`}><Lit rimPx={2} core={10}><Telescope aim={id === 'S15' ? -58 : -40} /></Lit></g>}
            {id === 'S15' ? <g transform={`translate(${POS11.saturn.x} -172)`}><Lit rimPx={2} core={8}><ToySaturn tilt={saturnTilt} r={40} /></Lit></g> : null}
          </g>
        </Plane>
        {id === 'S9' ? (
          <>
            {/* warm key pool from frame right + a lift at the hands so nothing goes murky */}
            <Glow x={gx.x + 300} y={-260} d={gx.d - 60} r={620} color="#FFB45C" o={0.4} />
            <Glow x={gx.x} y={-150} d={gx.d - 40} r={360} color="#FFC27A" o={0.18} />
            <Glow x={gx.x + 60} y={0} d={gx.d - 120} r={520} color="#FFB45C" o={0.26} />
          </>
        ) : null}
        {gusIn ? (
          <Character who="gus" x={gx.x} d={gx.d} pose={gus} name="gus" cu={id === 'S9'} mid={id === 'S9' ? ball : undefined}>
            {id === 'S9' ? (
              <g>
                {/* straps from the wrists: NEAR pulled taut out of frame, FAR hangs slack */}
                <Strap a={hL} b={[-170, -240]} slack={0} label="NEAR" s={0.55} />
                <Strap a={hR} b={[200, -30]} slack={30} label="FAR" s={0.55} />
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

// captions at 70%, nudged within 62–86% only to clear a face (head + beard box on screen)
const faces = (t: number): [number, number][] => {
  const sh = shot11At(t);
  const cam = sh.cam(Math.min(t, sh.to));
  const cast: {who: Who; x: number; d: number}[] = [];
  if (sh.id === 'S1') cast.push({who: 'nik', ...POS11.nik});
  if (sh.id === 'S9') cast.push({who: 'gus', ...POS11.gus});
  if (sh.id === 'S15') cast.push({who: 'gus', ...POS11.gusTable});
  return cast.map((c) => {
    const [hx, hy] = headCenter(c.who);
    const p = project(cam, c.x + hx, hy, c.d);
    const r = SPEC[c.who].headR * p.s * (c.who === 'gus' ? 1.75 : 1.15);
    return [p.y - r, p.y + r];
  });
};
const placeAt = (t0: number, _t1: number, _w: number, h: number) => {
  const fs = faces(t0);
  const clear = (y: number) => fs.every(([a, b]) => y * H + h / 2 + 12 < a || y * H - h / 2 - 12 > b);
  for (const y of [0.7, 0.66, 0.74, 0.62, 0.78, 0.82, 0.86]) if (clear(y)) return y;
  return 0.84;
};

const SCRIPT_NIGHT = {warm: 'rgba(255,176,96,0.07)', cool: 'rgba(18,22,74,0.3)', angle: 135, vignette: 0.5, lift: 'rgb(20,22,58)'};

export const Moon11: React.FC = () => {
  useFontsReady();
  const f = useCurrentFrame();
  const t = f / FPS;
  const shot = shot11At(t);
  const cam = shot.cam(Math.min(t, shot.to));
  const m = shot.moon?.(t);
  const sun: Sun = m ? {...MOON_LIGHT, sx: m.x, sy: m.y} : shot.id === 'S9' ? {...MOON_LIGHT, color: '#E2ECFF', intensity: 1.05} : MOON_LIGHT;
  const silent = Boolean((getInputProps() as {silent?: boolean}).silent);
  return (
    <AbsoluteFill style={{background: '#141A48'}}>
      <YardScene t={t} frame={f} cam={cam} sun={sun} shot={shot} />
      <Grade script={SCRIPT_NIGHT} frame={f} grain={0.022} edge={0.8} />
      <Card t={t} at={0} until={2.13} word={'WHAT IF\nTHE MOON FELL?'} y={0.11} big />
      {shot.id === 'S15' ? <Card t={t} at={shot.from + 0.3} until={shot.to} word="LIKE SATURN" y={0.1} /> : null}
      <Captions words={WORDS11} placeAt={placeAt} />
      {silent ? null : <Audio src={staticFile('vo/11-moon-fell.mp3')} />}
    </AbsoluteFill>
  );
};

export {SHOTS11, HOLD};
