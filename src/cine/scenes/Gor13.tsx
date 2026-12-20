// Short #13 — 100 Men vs 1 Gorilla? (flat geo v3, early-morning GeoForest set).
// Layers per frame: sky + far set / ground + mid set / main (props, cast) / screen overlays / grade / cards / captions.
// Shot plan in plan13.ts. Tone: no fighting, no teeth; the silverback is gentle and dignified.
import React from 'react';
import {AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from '../../overlays/Captions';
import {useFontsReady} from '../../overlays/fonts';
import {C, FONT} from '../../theme';
import {lipSync} from '../../flatgeo/lipsync';
import {Mouth, Pose, Puppet, SPEC} from '../../flatgeo/Rig';
import {FlatDefs, ShapeRimCtx, Who} from '../../flatgeo/style';
import {Cam3, H, W, project, scaleAt} from '../camera';
import {Grade, SCRIPT_GOLDEN} from '../grade';
import {GroundLookCtx} from '../ground';
import {CastShadow, Dust, LightDefs, Lit} from '../light';
import {EASE, FPS, blinkLid} from '../motion';
import {GPose, Gorilla, gChestBeat, gKnuckleWalk, gPull, gSit, gorHand} from '../gorilla';
import {BananaBunch, GiantScale, Ribbon, RopeCoil, StaminaGauge, Stake, scalePans} from '../props13';
import {BigLeaf, Butterflies, FOREST, FOREST_SUN, FallenLog, Fern, FgLeavesScreen, Flowers, ForestFar, ForestMid} from '../sets/GeoForest';
import {Plane, Stage, Sun} from '../Stage';
import {
  CUTS, FRAMES13, S1, S1N, S13, S4dial, S4gus, S9, SCALE13, SHOTS13, Shot13, T, TEAM1, TEAM9, WORDS13, clamp01, lerp, shot13At, xAt,
} from './plan13';

export {FRAMES13} from './plan13';

const ramp = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const twos = (t: number) => Math.floor(t * 15) / 15;
const rnd = (i: number) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
const byVoice = (v: string) => WORDS13.filter((w) => w.voice?.toLowerCase().startsWith(v));
const NIK_W = byVoice('nik');
const mouthOf = (t: number, words: typeof WORDS13, idle: Mouth): Mouth => {
  const m = lipSync(twos(t), words, idle) ?? idle;
  return m === 'MBP' ? 'rest' : m;
};

// cool sky rim from the left (the warm key from the right comes from Lit + the sun)
const CoolDefs: React.FC = () => (
  <defs>
    <filter id="coolrim13" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
      <feOffset in="SourceAlpha" dx={5} dy={2} result="o" />
      <feComposite in="SourceAlpha" in2="o" operator="out" result="e" />
      <feGaussianBlur in="e" stdDeviation={1.6} result="b" />
      <feFlood floodColor="#A9D0E8" floodOpacity={0.55} />
      <feComposite in2="b" operator="in" result="rim" />
      <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="rim" /></feMerge>
    </filter>
  </defs>
);

const Character: React.FC<{who: Who; x: number; d: number; pose: Pose; name: string; children?: React.ReactNode; opacity?: number; blur?: number; haze?: number; shadow?: boolean; rim?: number; holdL?: React.ReactNode; holdR?: React.ReactNode}> = ({
  who, x, d, pose, name, children, opacity, blur, haze = 0, shadow = true, rim = 2.5, holdL, holdR,
}) => {
  const shawl = who === 'gus';
  const cuff = who === 'vik' ? 0.6 : 1;
  return (
    <Plane d={d} name={name} haze={haze} opacity={opacity} blur={blur}>
      <g transform={`translate(${x} 0)`}>
        {shadow ? <CastShadow><Puppet who={who} pose={pose} shadow={false} shawl={shawl} cuff={cuff} /></CastShadow> : null}
        <g filter="url(#coolrim13)">
          <Lit rimPx={rim} core={14}><Puppet who={who} pose={pose} shawl={shawl} cuff={cuff} holdL={holdL} holdR={holdR} /></Lit>
        </g>
        {children}
      </g>
    </Plane>
  );
};
const Silverback: React.FC<{x: number; d: number; pose: GPose; name: string; blur?: number; haze?: number; holdR?: React.ReactNode; holdL?: React.ReactNode; children?: React.ReactNode}> = ({x, d, pose, name, blur, haze = 0, holdR, holdL, children}) => (
  <Plane d={d} name={name} blur={blur} haze={haze}>
    <g transform={`translate(${x} 0)`}>
      <CastShadow><Gorilla pose={pose} shadow={false} /></CastShadow>
      <g filter="url(#coolrim13)">
        <Lit rimPx={3} core={18}><Gorilla pose={pose} holdR={holdR} holdL={holdL} /></Lit>
      </g>
      {children}
    </g>
  </Plane>
);
const Prop: React.FC<{x: number; d: number; name: string; children: React.ReactNode; blur?: number; rim?: number; haze?: number}> = ({x, d, name, children, blur, rim = 2, haze}) => (
  <Plane d={d} name={name} blur={blur} haze={haze}><g transform={`translate(${x} 0)`}><Lit rimPx={rim} core={10}>{children}</Lit></g></Plane>
);
// near dressing placed by screen x at a depth
type Dress = {k: 'fern' | 'leaf' | 'flowers' | 'log' | 'coil'; fx: number; d: number; s?: number; a?: number};
const NearDress: React.FC<{cam: Cam3; t: number; items: Dress[]}> = ({cam, t, items}) => (
  <>
    {[...items].sort((a, b) => b.d - a.d).map((it, i) => (
      <Plane key={i} d={it.d} name={`nd${i}`}>
        <g transform={`translate(${xAt(cam, it.fx * W, it.d)} 0)`}>
          <Lit rimPx={2} core={8}>
            {it.k === 'fern' ? <Fern s={it.s ?? 1} seed={i * 7} t={t} /> : it.k === 'leaf' ? <BigLeaf s={it.s ?? 1} a={it.a ?? 0} /> : it.k === 'flowers' ? <Flowers s={it.s ?? 1} seed={i} /> : it.k === 'log' ? <FallenLog w={900 * (it.s ?? 1)} r={95 * (it.s ?? 1)} /> : <RopeCoil r={90 * (it.s ?? 1)} />}
          </Lit>
        </g>
      </Plane>
    ))}
  </>
);

const SetLayers: React.FC<{t: number; cam: Cam3; sun: Sun; id: string; children: React.ReactNode}> = ({t, cam, sun, id, children}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <FlatDefs />
    <CoolDefs />
    <ShapeRimCtx.Provider value={false}>
      <GroundLookCtx.Provider value={FOREST}>
        <Stage cam={cam} sun={sun} t={t} id={id}>
          <LightDefs />
          {children}
        </Stage>
      </GroundLookCtx.Provider>
    </ShapeRimCtx.Provider>
  </svg>
);

// ---------- poses ----------
const nikPose = (t: number, frame: number): Pose => ({
  eyes: 'wide', mouth: mouthOf(t, NIK_W, 'O'), look: [0.8, -0.5], headTilt: -6, headTurn: 0.45, turn: 0.35,
  browL: {lift: 0.26, tilt: 8}, browR: {lift: 0.26, tilt: 8}, lid: blinkLid(frame, [1.9]),
  armR: {sh: 112 + 4 * Math.sin(t * 2), el: 4, hand: 'point'}, armL: {target: [-14, -120], hand: 'open', elbowDown: true},
  lean: 2, spine: -2, hairSway: Math.sin(t * 3) * 3,
});
// a Vik in the ranks facing the gorilla (screen right): ready stance, a little restless
const rankPose = (k: number, t: number, frame: number): Pose => ({
  eyes: 'half', mouth: k % 3 ? 'smirk' : 'rest', turn: 0.85 + 0.1 * Math.sin(k), headTurn: 0.55, lean: Math.sin(t * 1.5 + k) * 1.5,
  lid: blinkLid(frame, [0.6 + rnd(k) * 2, 2.6 + rnd(k + 9) * 1.5]), browR: {lift: 0.12}, browL: {lift: 0.04, tilt: -6},
  armL: k % 4 === 0 ? {target: [40, -300], hand: 'fist', elbowDown: true} : {sh: 10, el: 8}, armR: k % 4 === 0 ? {target: [-20, -306], hand: 'fist', elbowDown: true} : {sh: 12, el: 12},
  legL: {hip: -6, knee: 4}, legR: {hip: 8, knee: 2}, tieSway: Math.sin(t * 2 + k) * 4,
});
// tug-of-war: face the gorilla (right), lean back to the left, fists forward on the rope
const tugPose = (i: number, t: number, frame: number, pullK: number): Pose => {
  const strain = 0.6 + 0.4 * pullK;
  const step = Math.sin(t * 9 + i) * pullK;
  return {
    eyes: pullK > 0.5 ? 'squeeze' : 'half', mouth: pullK > 0.5 ? 'grimace' : 'rest', turn: 1.2, headTurn: 0.1, lean: -16 * strain + step * 2,
    spine: -4 * strain, headNod: 6 * strain, lid: blinkLid(frame, [27.9 + i * 0.2, 31 + i * 0.13]),
    browL: {lift: 0.08, tilt: 10 * strain}, browR: {lift: 0.08, tilt: 10 * strain},
    armL: {target: [120, -290], hand: 'fist', elbowDown: true}, armR: {target: [160, -300], hand: 'fist', elbowDown: true},
    legL: {hip: 20 + step * 4, knee: 4}, legR: {hip: -24 - step * 4, knee: 30}, tieSway: 10 + step * 6,
  };
};

// ---------- the scene ----------
const GorScene: React.FC<{t: number; frame: number; cam: Cam3; sun: Sun; shot: Shot13}> = ({t, frame, cam, sun, shot}) => {
  const id = shot.id;
  let main: React.ReactNode = null;
  let dress: Dress[] = [];
  let over: React.ReactNode = null;
  if (id === 'S1') {
    const tau = t; // S1's own clock (S15 replays it)
    dress = [{k: 'fern', fx: 0.97, d: -300, s: 1.3}, {k: 'flowers', fx: 0.6, d: -200, s: 1.2}, {k: 'fern', fx: 0.48, d: 700, s: 0.9}, {k: 'log', fx: 0.96, d: 1500, s: 0.9}, {k: 'flowers', fx: 0.86, d: 200, s: 1}];
    const team = TEAM1.map((v) => ({...v, p: project(cam, v.x, -250, v.d)})).filter((v) => v.p.x > -0.12 * W && v.p.x < 0.6 * W).sort((a, b) => b.d - a.d);
    main = (
      <>
        {team.map((v) => (
          <Character key={v.k} who="vik" x={v.x} d={v.d} pose={rankPose(v.k, tau, frame)} name={`v${v.k}`} haze={Math.min(0.55, v.rank * 0.06)} rim={v.rank > 4 ? 1.5 : 2.5} shadow={v.rank < 6} />
        ))}
        <Silverback x={S1.gor.x} d={S1.gor.d} pose={gChestBeat(tau, 1, -0.35)} name="gor1" />
        <Character who="nik" x={S1N.x} d={S1N.d} pose={nikPose(tau, frame)} name="nik1" rim={3} />
      </>
    );
    over = <Butterflies t={t} n={3} box={[0.5 * W, 0.62 * H, 0.95 * W, 0.8 * H]} />;
  } else if (id === 'S4a') {
    // the beam wobbles, then settles level
    const k = clamp01((t - CUTS.S4a) / 1.6);
    const tilt = 7 * Math.exp(-3 * k) * Math.cos(k * 10) * (1 - k);
    const P = scalePans(tilt, SCALE13.arm, SCALE13.post, SCALE13.drop);
    const sitG = gSit(t, 0.35);
    const onPan = (pz: Pose, x: number, who: Who) => <g transform={`translate(${x} 0) scale(0.82)`}><Puppet who={who} pose={pz} shawl={false} cuff={0.6} /></g>;
    const vA: Pose = {eyes: 'half', mouth: 'smirk', turn: -0.35, armL: {target: [44, -292], hand: 'fist', elbowDown: true}, armR: {target: [-40, -300], hand: 'fist', elbowDown: true}, lid: blinkLid(frame, [10.1])};
    const vB: Pose = {eyes: 'open', mouth: 'rest', turn: -0.5, look: [-0.6, 0], armL: {sh: 10, el: 10}, armR: {sh: 12, el: 14}};
    const nP: Pose = {eyes: 'open', mouth: 'smirk', turn: -0.2, headTilt: -8, browL: {lift: 0.2}, browR: {lift: 0.2}, armL: {target: [-30, -110], hand: 'fist', elbowDown: true}, armR: {target: [30, -110], hand: 'fist', elbowDown: true}, squash: 1.04};
    dress = [{k: 'fern', fx: 0.97, d: 100, s: 1.4}, {k: 'flowers', fx: 0.72, d: 60, s: 1.2}, {k: 'coil', fx: 0.86, d: 260, s: 1}, {k: 'log', fx: 0.12, d: 1700, s: 1}, {k: 'fern', fx: 0.42, d: -200, s: 0.8}];
    main = (
      <>
        <Prop x={SCALE13.x} d={SCALE13.d} name="scale" rim={2}>
          <GiantScale tilt={tilt} arm={SCALE13.arm} post={SCALE13.post} pan={SCALE13.pan} drop={SCALE13.drop} dial={tilt * 4}
            left={<g transform="scale(0.82)"><Gorilla pose={sitG} shadow={false} /></g>}
            right={<g>{onPan(vA, -150, 'vik')}{onPan(vB, -10, 'vik')}<g transform="translate(130 0) scale(0.82)"><Puppet who="nik" pose={nP} /></g></g>} />
        </Prop>
        <Prop x={S4dial.x} d={S4dial.d} name="dial"><g transform="scale(0.42)"><StaminaGauge v={0.62 + 0.03 * Math.sin(t * 8) * (1 - k)} label="180 kg" post={300} /></g></Prop>
        <Character who="gus" x={S4gus.x} d={S4gus.d} name="gus4" pose={{eyes: 'open', mouth: 'rest', turn: 0.6, headTurn: 0.5, look: [0.6, -0.4], headTilt: -6, armR: {sh: 70, el: 40, hand: 'point'}, armL: {sh: 10, el: 30}, lid: blinkLid(frame, [10.4])}} />
      </>
    );
    void P;
  } else if (id === 'S13') {
    const tt = t - CUTS.S13;
    const gx = S13.x0 + S13.speed * tt;
    const p = ((tt * S13.speed * 0.62) / 120) % 1; // gait phase locked to the ground speed (stance = 62 % of the cycle, stride 120)
    dress = [{k: 'fern', fx: -0.06, d: -300, s: 0.8}, {k: 'flowers', fx: 0.85, d: -160, s: 1.1}, {k: 'coil', fx: 0.3, d: 900, s: 0.9}];
    main = (
      <>
        <Prop x={S13.log.x} d={S13.log.d} name="log13"><FallenLog w={800} r={80} /></Prop>
        <Silverback x={gx} d={S13.d} pose={gKnuckleWalk(p, 1)} name="gor13" />
      </>
    );
  } else if (id === 'S9') {
    // first ~1 s: the gorilla drags the whole team forward; then it tires (S9 later in the build)
    const pullK = 1 - ramp(t, CUTS.S9 + 1.0, CUTS.S9 + 2.2);
    const drag = 70 * EASE.out(ramp(t, CUTS.S9, CUTS.S9 + 1.0));
    const gz = gPull(t, -1, pullK);
    const gH = gorHand(gz, -1);
    const ropeY = S9.rope;
    const gp = project(cam, S9.gor.x + gH[0], gH[1], S9.gor.d);
    dress = [{k: 'fern', fx: -0.04, d: -560, s: 0.75}, {k: 'fern', fx: 1.04, d: -600, s: 0.75}, {k: 'flowers', fx: 0.3, d: -300, s: 1.1}, {k: 'flowers', fx: 0.9, d: -180, s: 1.2}, {k: 'flowers', fx: 0.55, d: 220, s: 1}, {k: 'coil', fx: 0.94, d: 200, s: 0.9}, {k: 'log', fx: 0.85, d: 1600, s: 1}];
    const gV = {x: xAt(cam, S9.gaugeV.fx * W, S9.gaugeV.d), d: S9.gaugeV.d};
    const gG = {x: xAt(cam, S9.gaugeG.fx * W, S9.gaugeG.d), d: S9.gaugeG.d};
    const team = [...TEAM9].sort((a, b) => b.d - a.d);
    const handsAt = team.map((v) => {
      const pz = tugPose(v.i, t, frame, pullK);
      return {v, pz, p: project(cam, v.x + drag + 140, ropeY - 60, v.d)};
    });
    main = (
      <>
        <Prop x={gV.x} d={gV.d} name="gV"><StaminaGauge v={0.86 - 0.02 * Math.sin(t * 3)} label="100 VIKS" /></Prop>
        <Prop x={gG.x} d={gG.d} name="gG"><StaminaGauge v={lerp(0.98, 0.12, ramp(t, CUTS.S9 + 0.9, CUTS.S9 + 2.4))} label="GORILLA" /></Prop>
        <Prop x={xAt(cam, 0.03 * W, -40)} d={-40} name="stake"><Stake /></Prop>
        {handsAt.map(({v, pz}) => (
          <Character key={v.i} who="vik" x={v.x + drag} d={v.d} pose={pz} name={`t${v.i}`} haze={Math.min(0.3, v.i * 0.04)}>
            {pullK > 0.4 ? <g>{[0, 1, 2].map((k) => { const ph = (t * 2.4 + k * 0.33 + v.i * 0.2) % 1; return <circle key={k} cx={60 + ph * 60} cy={-ph * (1 - ph) * 90} r={8 + 4 * (k % 2)} fill="#C8B27A" opacity={0.7 * (1 - ph)} />; })}</g> : null}
          </Character>
        ))}
        <Silverback x={S9.gor.x} d={S9.gor.d} pose={gz} name="gor9" />
      </>
    );
    const pts = [gp, ...handsAt.map((h) => h.p).sort((a, b) => b.x - a.x)];
    const mid = pts[Math.min(3, pts.length - 1)];
    over = (
      <g>
        <path d={`M ${pts.map((p) => `${p.x} ${p.y}`).join(' L ')} L ${-80} ${pts[pts.length - 1].y + 6}`} stroke="#6E4E2C" strokeWidth={20} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <path d={`M ${pts.map((p) => `${p.x} ${p.y}`).join(' L ')} L ${-80} ${pts[pts.length - 1].y + 6}`} stroke="#D8B070" strokeWidth={14} fill="none" strokeDasharray="18 9" strokeLinejoin="round" />
        <g transform={`translate(${(gp.x + mid.x) / 2} ${(gp.y + mid.y) / 2})`}><Ribbon t={t} s={0.9} /></g>
      </g>
    );
  }

  return (
    <>
      <SetLayers t={t} cam={cam} sun={sun} id={`${id}a`}>
        <ForestFar t={t} />
        <ForestMid t={t} />
        <NearDress cam={cam} t={t} items={dress.filter((d) => d.d > 0)} />
        {main}
        <NearDress cam={cam} t={t} items={dress.filter((d) => d.d <= 0)} />
        {over}
        <Dust n={50} dMin={-200} dMax={1600} />
      </SetLayers>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
        <FgLeavesScreen id={`${id}fg`} t={t} side={id === 'S9' ? 'R' : 'both'} />
      </svg>
    </>
  );
};

// ---------- cards ----------
const Card: React.FC<{t: number; at: number; until: number; label?: string; word: React.ReactNode; y: number; big?: boolean; size?: number; sub?: string}> = ({t, at, until, label, word, y, big, size, sub}) => {
  if (t < at || t >= until) return null;
  const k = at <= 0 ? 1 : Math.min(1, (t - at) / 0.3);
  const p = 1 - Math.pow(1 - k, 3) + Math.sin(k * Math.PI) * 0.12;
  return (
    <div style={{position: 'absolute', left: 0, width: '100%', top: `${y * 100}%`, display: 'flex', justifyContent: 'center', fontFamily: FONT}}>
      <div style={{
        transform: `translateY(-50%) scale(${at <= 0 ? 1 : p}) rotate(${(1 - k) * -5 - 1.5}deg)`, opacity: Math.min(1, k * 2.5),
        background: `linear-gradient(170deg, ${C.indigo} 0%, ${C.indigoDeep} 100%)`, border: `${big ? 9 : 7}px solid ${C.accent}`, borderRadius: big ? 30 : 24,
        padding: big ? '16px 40px 10px' : '10px 30px 4px', textAlign: 'center', boxShadow: `0 ${big ? 10 : 8}px 0 ${C.ink}, 0 18px 40px rgba(20,16,60,0.45)`, maxWidth: 1000,
      }}>
        {label ? <div style={{color: C.accent, fontWeight: 800, fontSize: big ? 40 : 34, letterSpacing: 5, textTransform: 'uppercase', lineHeight: 1}}>{label}</div> : null}
        <div style={{color: C.white, fontWeight: 800, fontSize: size ?? (big ? 84 : 60), lineHeight: 1.05, textShadow: big ? `0 6px 0 ${C.ink}` : undefined, whiteSpace: 'pre'}}>{word}</div>
        {sub ? <div style={{color: C.accent, fontWeight: 700, fontSize: 32, lineHeight: 1.1, paddingBottom: 6}}>{sub}</div> : null}
      </div>
    </div>
  );
};

export const Gor13: React.FC = () => {
  useFontsReady();
  const f = useCurrentFrame();
  const t = f / FPS;
  const shot = shot13At(t);
  const cam = shot.cam(Math.min(t, shot.to));
  const silent = Boolean((getInputProps() as {silent?: boolean}).silent);
  return (
    <AbsoluteFill style={{background: '#4E7F86'}}>
      <GorScene t={t} frame={f} cam={cam} sun={FOREST_SUN} shot={shot} />
      <Grade script={{...SCRIPT_GOLDEN, warm: 'rgba(255,190,110,0.07)'}} frame={f} grain={0.022} edge={0.8} />
      {shot.id === 'S1' ? <Card t={t} at={0} until={CUTS.S2a} word={'100 MEN VS\n1 GORILLA?'} y={0.11} big size={76} /> : null}
      {shot.id === 'S4a' ? <Card t={t} at={CUTS.S4a + 0.3} until={99} word={'SILVERBACK ≈ 180 kg\n≈ 2½ VIKS'} sub="1 Vik = 72 kg" y={0.1} size={56} /> : null}
      <Captions words={WORDS13} size={68} placeAt={() => 0.8} />
      {silent ? null : <Audio src={staticFile('vo/13-gorilla.mp3')} />}
    </AbsoluteFill>
  );
};
export {SHOTS13, T};
export const _unused13 = {BananaBunch, SPEC, gKnuckleWalk, Silverback};
