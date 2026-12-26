// Short #16 — scenes 2, pawn, 3, 5, 6, 7 (story-reel blocking: every sentence staged, posed and framed; full
// animation comes after the gate). Each beat is staged at the word it illustrates.
import React from 'react';
import {Pose} from '../../flatgeo/Rig';
import {ellipseD, rrectD} from '../../flatgeo/style';
import {path} from '../moves';
import {kick, pendulum} from '../physics';
import {
  Attic, BareRoom, BayHouse, Beam, BeaverHat, Bunk, C16, CellDoor, CellWall, Cushion, Feather, Fog, HatStall, HorseTram, Newspaper,
  Note, PawnWindow, Peg, Pothole, Press, RiceHeap, RiceStream, Sack, SackPile, SailShip, Shovel, SlopeStreet, SmallTable, Station, Stick, T16, ToyPress, Mouse,
} from '../props16';
import {Extra16, Look16, SIX} from './costume16';
import {stride} from './Story14';
import {Cast16, Light16, Prop16, World16, Z, body16, person16, sm} from './kit16';
import {END, SC, T, TE, duo, lerp, on} from './plan16';
import {R16, scene1} from './s16a';

const D = 150;
const fbOf = (t: number, gain = 1) => gain * (6 * Math.sin(t * 2.3) + 14 * kick(t % 3, {rise: 0.05, damp: 2, w: 9}));
const vikPose = (look: Look16, t: number, frame: number, mood: Parameters<typeof person16>[3] = 'idle', turn = 0.2, extra: Pose = {}): Pose => ({...person16(look, t, frame, mood, turn), ...extra});
const salute: Pose = {armR: {sh: 150, el: 150, hand: 'open'}};
const Shadow: React.FC<{d: number; children: React.ReactNode}> = ({children}) => <g style={{filter: 'brightness(0)', opacity: 0.42}}>{children}</g>;

// ======================= scene 2: the harbour (rich → ruin) =======================
const C2a = on(40, -300, D, 0.5, 2.1, 35, 300); // the silver chain: match from the empty loop
const C2b = duo(-420, 520, {maxH: 760, d: D, feet: 0.74});
const C2c = duo(-380, 460, {maxH: 760, d: D, feet: 0.76});
const RAIN0 = T('lost', 1) - 0.1;
const cam2 = path(C2a, [[T('rich') - 0.3, C2b, 0.6], [T('but') - 0.2, C2c, 0.5], [T('lost', 1) - 0.3, C2b, 0.4]]);
const priceAt = (t: number) => (t < T('more') + 0.1 ? '36¢' : t < T('full') ? '12¢' : '3¢');
export const scene2 = (t: number, frame: number): R16 => {
  const cam = cam2(t);
  const ruin = t >= T('everything') - 0.1;
  const masts = t < T('ships') ? 1 : t < T('in') ? 3 : 9;
  const look: Look16 = ruin ? 'shirt' : 'rich';
  const sad = sm(t, T('lost', 1), T('everything'));
  const proud = sm(t, T('sure') - 0.1, T('sure') + 0.2) * (1 - sm(t, T('but'), T('but') + 0.2));
  const pose = vikPose(look, t, frame, ruin ? 'sad' : proud > 0.5 ? 'proud' : 'smile', 0.35, {
    armL: ruin ? {sh: 6, el: 8} : {sh: 30, el: 120, hand: 'fist'}, armR: proud > 0.5 ? {sh: 80, el: 60, hand: 'point'} : {sh: 10, el: 30},
    lean: -3 * proud + 3 * sad, headNod: -6 * proud + 12 * sad,
  });
  const split = sm(t, T('lost', 1), T('lost', 1) + 0.3);
  const body = (
    <Z>
      <Prop16 x={0} d={900} name="ships" haze={0.15}>{Array.from({length: masts}).map((_, i) => <g key={i} transform={`translate(${i === 0 ? 150 : -1300 + ((i * 523) % 2700)} ${-20 - (i % 3) * 30})`}><SailShip masts={2 + (i % 2)} s={1.3 - (i % 3) * 0.2} rock={Math.sin(t * 1.4 + i)} /></g>)}</Prop16>
      <Prop16 x={-60} d={420} name="pile"><SackPile rows={masts > 3 ? 6 : 4} n={6} /></Prop16>
      {/* the slate */}
      <Prop16 x={-300} d={D + 30} name="slate"><g><path d="M -10 0 L 20 -330 M 150 0 L 120 -330" stroke={C16.woodDk} strokeWidth={10} /><path d={rrectD(-30, -460, 200, 140, 8)} fill="#2E3A3E" />{T16(priceAt(t), 76, {x: 70, y: -362, c: C16.white})}</g></Prop16>
      {/* the split sack: rice pours like an hourglass onto a growing heap */}
      <Prop16 x={260} d={D + 20} name="sack"><g transform="translate(0 -200)"><Sack split={split} /></g>{split > 0 ? <><RiceStream k={(t - T('lost', 1)) * 3} floor={200} /><g transform="translate(0 0)"><RiceHeap v={sm(t, T('lost', 1), T('everything') + 0.4)} /></g></> : null}</Prop16>
      <Prop16 x={260} d={D + 22} name="sack-thump"><g transform={`translate(-170 ${-14 * kick(t - T('shipload'), {rise: 0.04, damp: 5, w: 10})})`}><Sack /></g></Prop16>
      {/* the bailiffs carry off hat and coat */}
      {ruin ? <Prop16 x={520 + 300 * sm(t, T('everything'), T('everything') + 0.6)} d={D + 40} name="taken"><g transform="translate(0 -420)"><path d={rrectD(-60, -70, 120, 140, 10)} fill="#2E5E44" /></g></Prop16> : null}
      <Cast16 look={look} x={0} d={D} name="vik" pose={pose} xtra={{chain: !ruin} as Extra16} />
    </Z>
  );
  return {world: 'harbour', light: t >= RAIN0 ? 'rain' : 'harbour', cam, body};
};

// ======================= pawn: the uniform in the pawnshop window =======================
const CP = on(200, -380, D, 0.48, 1.3, 35, 300);
const CP2 = on(380, -440, 260, 0.44, 2.0, 35, 300);
const camP = path(CP, [[T('so', 1) - 0.1, CP2, 0.45]]);
export const scenePawn = (t: number, frame: number): R16 => {
  const cam = camP(t);
  const pose = vikPose('shirt', t, frame, 'stare', 0.9, {headNod: -4, look: [0.8, -0.3]});
  const body = (
    <Z>
      <Prop16 x={380} d={260} name="pawn"><PawnWindow /></Prop16>
      <Prop16 x={380} d={258} name="wheel-reflection" lit={false}><g opacity={0.18} transform={`translate(0 -440) rotate(${t * 140})`}><path d={`${ellipseD(0, 0, 90, 90)} M 0 -90 L 0 90 M -90 0 L 90 0`} stroke="#FFFFFF" strokeWidth={10} fill="none" /></g></Prop16>
      <Cast16 look="shirt" x={0} d={D} name="vik" pose={pose} />
    </Z>
  );
  return {world: 'harbour', light: 'rain', cam, body};
};

// ======================= scene 3: the streets (fog clearing) + the press + the attic =======================
const HILL = 0.22; // slope
const gH = (x: number) => -x * HILL; // ground up + (downhill to the right)
const C3press = on(0, -380, 300, 0.45, 1.6, 35, 300);
const C3nik = (x: number) => on(x, -330 - gH(x), D, 0.5, 1.15, 35, 300);
const C3six = duo(-560, 560, {maxH: 900, d: D, feet: 0.74});
const C3vik = (x: number) => on(x, -360 - gH(x), D, 0.46, 1.25, 35, 300);
const C3attic = on(0, -360, D, 0.46, 1.5, 35, 300);
const LAUGH0 = T('everyone') - 0.15, EXC = T('except') - 0.1, FEATH = T('he', 3) - 0.1, STREETS = T('he', 4) - 0.1, TRAMS = T('he', 5) - 0.1, MONEY = T('he', 6) - 0.1;
const nikX = (t: number) => lerp(-500, 700, sm(t, T('and', 3), TE('street')));
export const scene3 = (t: number, frame: number): R16 => {
  // the press slams
  if (t < T('and', 3) - 0.1) {
    const slam = kick(t - T('printed'), {rise: 0.06, damp: 4, w: 9});
    const body = (
      <Z>
        <Prop16 x={0} d={300} name="press"><Press a={t * 220} slam={slam} out={sm(t, T('letter'), T('joke'))} /></Prop16>
        <Prop16 x={170} d={290} name="sheet"><g transform={`translate(0 ${-330 + 40 * sm(t, T('letter'), T('joke'))}) rotate(-6)`}><Newspaper w={260} /></g></Prop16>
      </Z>
    );
    return {world: 'office', light: 'office', cam: C3press, body, kick: `translate(0 ${10 * slam})`};
  }
  // the attic: printing his own money
  if (t >= MONEY) {
    const blow = sm(t, T('own') - 0.1, T('own') + 0.1);
    const pose = vikPose('emp', t, frame, 'proud', 0.5, {armR: {sh: 70, el: 70, hand: 'pinch'}, armL: {sh: 60, el: 90, hand: 'pinch'}, mouth: blow > 0.5 ? 'puffed' : 'smirk', headNod: 6 * blow});
    const body = (
      <Z>
        <Prop16 x={0} d={500} name="attic"><Attic notes={4} t={t} /></Prop16>
        <Prop16 x={-300} d={D + 40} name="toy-press"><ToyPress a={t * 300} /></Prop16>
        <Cast16 look="emp" x={60} d={D} name="vik" pose={pose} xtra={{fb: fbOf(t), ep: pendulum(t - MONEY, {amp: 16, w: 7, damp: 1.3})}} holdR={<g transform="translate(10 -10) rotate(-12)"><Note w={130} wet={1 - sm(t, T('money', 1) - 0.2, T('money', 1) + 0.5)} /></g>} />
      </Z>
    );
    return {world: 'attic', light: 'attic', cam: C3attic, body};
  }
  const fogK = 1 - sm(t, T('except') - 0.2, T('streets'));
  const street = (extra: React.ReactNode, cx: number) => (
    <Z>
      <Prop16 x={0} d={900} name="houses-back" haze={0.25}>{[-1600, -1000, -400, 200, 800, 1400].map((x, i) => <g key={x} transform={`translate(${x} ${-gH(x) - 40})`}><BayHouse c={i} slope={HILL} seed={i} /></g>)}</Prop16>
      <Prop16 x={0} d={D - 40} name="street" lit={false}><SlopeStreet x0={-2400} x1={2400} slope={-HILL} rails c="#A8906E" /></Prop16>
      {extra}
      <Prop16 x={cx} d={60} name="fog" lit={false}><Fog t={t} o={0.32 * fogK} /></Prop16>
    </Z>
  );
  // Nik shouts it down every street (runs downhill, leaning back)
  if (t < LAUGH0) {
    const x = nikX(t), st = stride(t, -500, [[T('and', 3), 700, 10, 0.2]], 18, gH);
    const pose: Pose = {...person16('nik', t, frame, 'shout', 0.4), pelvis: [0, st.dip], legL: st.legs.legL, legR: st.legs.legR, lift: st.lift, lean: -6, armR: {sh: 120, el: 40, hand: 'pinch'}};
    return {world: 'hill', light: 'fog', cam: C3nik(x), body: street(<Cast16 look="nik" x={st.x} d={D} name="nik" pose={pose} holdR={<g transform="translate(0 -40) rotate(-8)"><Newspaper w={220} /></g>} />, x)};
  }
  // everyone laughed — except Vik
  if (t < FEATH) {
    const vikIn = sm(t, EXC, EXC + 0.25);
    const six = SIX.map((look, i) => {
      const x = -560 + i * 205 + (i > 2 ? 60 : -60);
      return <Cast16 key={look} look={look} x={x} d={D + 30 + (i % 2) * 40} y={-gH(x)} name={`six-${i}`} pose={person16(look, t, frame, 'laugh', i % 2 ? -0.4 : 0.4)} />;
    });
    const vx = 0;
    const vik = <Cast16 look="emp" x={vx} d={D - 30} y={-gH(vx)} name="vik" pose={vikPose('emp', t, frame, 'proud', 0.1, {headNod: -10, lean: -2})} xtra={{fb: fbOf(t), ep: 4 * Math.sin(t * 5)}} />;
    return {world: 'hill', light: 'fog', cam: path(C3six, [[EXC - 0.1, C3vik(0), 0.35]])(t), body: street(<>{six}{vikIn > 0 ? vik : null}</>, 0)};
  }
  // he put a feather in his hat (the hat stall), and went to work
  if (t < STREETS) {
    const plant = sm(t, T('feather') - 0.1, T('in', 1) + 0.1);
    const pose = vikPose('emp', t, frame, plant > 0.9 ? 'proud' : 'idle', 0.5, {armR: plant < 0.3 ? {sh: 70, el: 40, hand: 'pinch'} : plant < 0.95 ? {sh: 160, el: 70, hand: 'pinch'} : {sh: 8, el: 12}, headNod: plant > 0.95 ? -8 : 2});
    const x = 0, w = sm(t, T('went'), T('work') + 0.2);
    const st = stride(t, 0, [[T('went'), 380, 4, 0.18]], 24, gH);
    return {world: 'hill', light: 'clear', cam: C3vik(st.x - 60), body: street(<>
      <Prop16 x={-280} d={D + 60} y={-gH(-280)} name="stall"><HatStall taken={plant} /></Prop16>
      <Cast16 look="emp" x={st.x} d={D} y={-gH(st.x) * (w > 0 ? 1 : 1)} name="vik" pose={{...pose, pelvis: [0, st.dip], legL: st.legs.legL, legR: st.legs.legR, lift: st.lift, lean: st.moving ? 7 : 0}} xtra={{fb: plant > 0.95 ? fbOf(t, 1.4) : 0, hat: true, ep: pendulum(t - T('went'), {amp: 18, w: 8, damp: 1.3})} as Extra16}
        holdR={plant > 0.1 && plant < 0.95 ? <g transform="translate(0 -20) rotate(-30)"><Feather l={180} /></g> : undefined} />
    </>, x)};
  }
  // he inspected the streets: stick in the hole, notes it; a road worker hurries with a shovel
  if (t < TRAMS) {
    const fill = sm(t, T('streets') + 0.1, T('streets') + 0.5);
    const vx = 100, rx = lerp(700, 330, sm(t, T('the', 4) - 0.1, T('streets') + 0.1));
    return {world: 'hill', light: 'clear', cam: C3vik(240), body: street(<>
      <Prop16 x={260} d={D - 20} y={-gH(260)} name="hole"><Pothole k={fill} /></Prop16>
      <Cast16 look="emp" x={vx} d={D} y={-gH(vx)} name="vik" pose={vikPose('emp', t, frame, 'stare', 0.6, {armR: {sh: 60, el: 20, hand: 'fist'}, armL: {sh: 40, el: 110, hand: 'pinch'}, spine: 14, headNod: 14})} xtra={{fb: fbOf(t), ep: 6 * Math.sin(t * 4)}}
        holdR={<g transform="rotate(-40)"><Stick l={260} /></g>} holdL={<g transform="translate(0 -10)"><path d={rrectD(-30, -40, 60, 80, 4)} fill={C16.paper} /></g>} />
      <Cast16 look="road" x={rx} d={D + 10} y={-gH(rx)} name="road" pose={{...person16('road', t, frame, 'gasp', -0.6), armR: {sh: 40, el: 30, hand: 'fist'}, lean: 8}} holdR={<g transform="rotate(30)"><Shovel /></g>} />
    </>, 240)};
  }
  // the trams: a horse tram brakes late on the slope; he checks a wheel bolt and waves it on
  const brake = sm(t, T('inspected', 1), T('the', 5) + 0.1);
  const tx = lerp(-900, -220, Math.min(1, (t - TRAMS) / 0.5) - 0.1 * kick(t - T('the', 5), {rise: 0.03, damp: 4, w: 10}));
  return {world: 'hill', light: 'clear', cam: C3vik(60), body: street(<>
    <Prop16 x={tx} d={D + 60} y={-gH(tx)} name="tram"><HorseTram rock={kick(t - T('the', 5), {rise: 0.04, damp: 3, w: 8}) * 4} brake={brake} roll={t * 200} t={t} blink={kick(t - T('trams'), {rise: 0.03, damp: 9, w: 6})} look={sm(t, T('trams'), T('trams') + 0.3)} /></Prop16>
    <Cast16 look="emp" x={250} d={D} y={-gH(250)} name="vik" pose={vikPose('emp', t, frame, 'idle', -0.5, {armR: t > T('trams') + 0.2 ? {sh: 120, el: 30, hand: 'open'} : {sh: 50, el: 30, hand: 'pinch'}, spine: t < T('trams') + 0.2 ? 18 : 0})} xtra={{fb: fbOf(t), ep: pendulum(t - T('the', 5), {amp: 20, w: 8, damp: 1.4})}} />
  </>, 60)};
};

// ======================= scene 5: the arrest, the cell, the city, the release =======================
const C5cop = duo(-380, 380, {maxH: 760, d: D, feet: 0.74});
const C5cell = on(0, -360, D, 0.48, 1.35, 35, 300);
const C5city = duo(-650, 650, {maxH: 900, d: D + 40, feet: 0.8});
const C5door = duo(-500, 600, {maxH: 760, d: D, feet: 0.74});
const C5row = duo(-900, 620, {maxH: 1000, d: D + 20, feet: 0.74});
const LOCK = T('locked') - 0.05, CITY = T('and', 7) - 0.1, HURT = T('hurt') - 0.35, HOW = T('how') - 0.1, GO = T('so', 3) - 0.1, SAL = T('and', 8) - 0.1;
const SixCrowd = (t: number, frame: number, x0: number, step: number, d0: number, rows: number) => {
  const out: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) SIX.forEach((look, i) => {
    const x = x0 + i * step + (r % 2) * step * 0.5, k = r * 6 + i;
    out.push(<Cast16 key={`c${k}`} look={look} x={x} d={d0 + r * 140} name={`crowd-${k}`} haze={r * 0.15} pose={{...person16(look, t + r * 0.3, frame + r * 7, 'shout', i % 2 ? -0.3 : 0.3), armL: {sh: 140 + 10 * Math.sin(t * 7 + k), el: 20, hand: 'fist'}}}
      holdL={r === 0 && i % 3 === 0 ? <g transform="translate(0 -20)"><Newspaper w={120} /></g> : r === 0 && i % 3 === 1 ? <path d="M 0 0 L 0 -120 M -24 -140 Q 0 -110 24 -140 Z" stroke={C16.woodDk} strokeWidth={8} fill={C16.woodDk} /> : undefined} />);
  });
  return out;
};
export const scene5 = (t: number, frame: number): R16 => {
  if (t < LOCK) { // the new policeman compares Vik with his notebook
    const body = (
      <Z>
        <Prop16 x={0} d={900} name="houses" haze={0.25}>{[-900, -300, 300, 900].map((x, i) => <g key={x} transform={`translate(${x} -30)`}><BayHouse c={i} /></g>)}</Prop16>
        <Cast16 look="emp" x={-170} d={D} name="vik" pose={vikPose('emp', t, frame, 'idle', 0.4, {headNod: -6})} xtra={{fb: fbOf(t), ep: 4 * Math.sin(t * 5)}} />
        <Cast16 look="cop2" x={190} d={D} name="cop" pose={{...person16('cop2', t, frame, 'stare', -0.4), armL: {sh: 60, el: 100, hand: 'pinch'}, headNod: t < T('policeman') + 0.2 ? 14 : -4}} holdL={<g transform="translate(0 -10)"><path d={rrectD(-34, -46, 68, 92, 4)} fill="#3A3A44" /><path d={rrectD(-28, -40, 56, 80, 3)} fill={C16.paper} /></g>} />
      </Z>
    );
    return {world: 'square', light: 'square', cam: C5cop, body};
  }
  const cell = (inner: React.ReactNode, cam = C5cell) => ({world: 'cell' as World16, light: 'cell' as Light16, cam, body: (
    <Z>
      <Prop16 x={0} d={360} name="cell"><CellWall /></Prop16>
      <Prop16 x={0} d={355} name="beam" lit={false}><Beam id="b5" from={[-420, -900]} to={[140, 0]} /></Prop16>
      <Prop16 x={-80} d={300} name="bunk"><Bunk /></Prop16>
      {inner}
    </Z>
  )});
  if (t < CITY) { // locked up: cuffs click, the cell, the feather's shadow droops
    const sit = sm(t, T('for') - 0.2, T('for') + 0.2);
    return cell(<>
      <Cast16 look="emp" x={-60} d={D + 80} name="vik" pose={vikPose('emp', t, frame, 'sad', 0.3, {armL: {sh: 30, el: 70, hand: 'fist'}, armR: {sh: 30, el: 70, hand: 'fist'}, headNod: 6 + 6 * sit, lean: 2})} xtra={{fb: -30 * sit, ep: 3 * Math.sin(t * 3)}} />
    </>);
  }
  if (t < HURT) { // the whole city furious: the six shout and wave papers and ladles; Nik on Gus's shoulders; layers grow
    const rows = 1 + Math.floor(sm(t, CITY, T('furious')) * 2.99);
    return {world: 'square', light: 'square', cam: C5city, body: (
      <Z>
        <Prop16 x={0} d={900} name="station"><Station /></Prop16>
        {SixCrowd(t, frame, -760, 290, D + 60, rows)}
        <Cast16 look="gus" x={420} d={D - 10} name="gus" pose={{...person16('gus', t, frame, 'stare', -0.3), armL: {sh: 150, el: 30, hand: 'fist'}, armR: {sh: 150, el: 30, hand: 'fist'}}} />
        <Cast16 look="nik" x={420} d={D - 12} y={-330} name="nik" shadow={false} pose={{...person16('nik', t, frame, 'shout', -0.3), legL: {hip: 30, knee: 60}, legR: {hip: -30, knee: 60}}} />
      </Z>
    )};
  }
  if (t < HOW) { // he'd hurt no one (bread to a mouse) · he'd robbed no one (the dropped coin back on the table)
    const robbed = t >= T('robbed') - 0.3 ? 1 : 0;
    return cell(<>
      <Prop16 x={260} d={D + 70} name="table"><SmallTable coin={robbed > 0 && t > T('robbed') + 0.3} bread={1 - robbed} /></Prop16>
      <Prop16 x={120} d={D + 40} name="mouse"><Mouse t={t} eat={robbed ? 0 : sm(t, T('one', 1) - 0.4, T('one', 1))} /></Prop16>
      <Cast16 look="emp" x={-40} d={D + 60} name="vik" pose={vikPose('emp', t, frame, 'smile', 0.6, {spine: robbed ? 10 : 30, armR: robbed ? {sh: 70, el: 30, hand: 'pinch'} : {sh: 40, el: 20, hand: 'pinch'}, headNod: 12})} xtra={{fb: fbOf(t), ep: 4 * Math.sin(t * 4)}}
        holdR={!robbed ? <path d={ellipseD(0, 0, 24, 14)} fill="#D8A860" /> : t < T('robbed') + 0.3 ? <path d={ellipseD(0, 0, 10, 10)} fill={C16.copper} /> : undefined} />
    </>);
  }
  if (t < GO) { // how many real emperors can say that? — the lantern throws his huge shadow: crown and feather
    return cell(<>
      <Shadow d={358}><Cast16 look="emp" x={60} d={358} y={60} s={2.3} name="shadow" shadow={false} pose={vikPose('emp', t, frame, 'proud', 0.2, {headNod: -10})} xtra={{fb: fbOf(t) - 10, ep: 3 * Math.sin(t * 4)}} /><Prop16 x={60} d={357} name="crown" lit={false}><path d="M -110 -1290 L -80 -1380 L -40 -1310 L 0 -1400 L 40 -1310 L 80 -1380 L 110 -1290 Z" fill="#000" /></Prop16></Shadow>
      <Cast16 look="emp" x={0} d={D + 60} name="vik" pose={vikPose('emp', t, frame, 'proud', 0.2, {headNod: -10})} xtra={{fb: fbOf(t), ep: 3 * Math.sin(t * 4)}} />
    </>, on(0, -520, D, 0.44, 0.9, 35, 300));
  }
  if (t < SAL) { // they let him go: the door opens, light floods in, the crowd parts; the policeman holds out the hat
    const open = sm(t, GO, GO + 0.4);
    return {world: 'square', light: 'square', cam: C5door, body: (
      <Z>
        <Prop16 x={0} d={600} name="station"><Station door={open} /></Prop16>
        {SixCrowd(t, frame, -900 - 160 * open, 360, D + 120, 1).slice(0, 3)}
        {SixCrowd(t, frame, 300 + 160 * open, 360, D + 120, 1).slice(3)}
        <Cast16 look="emp" x={-150} d={D} name="vik" pose={vikPose('emp', t, frame, 'smile', 0.5, {armR: t > T('then', 2) ? {sh: 70, el: 20, hand: 'open'} : {sh: 8, el: 10}})} xtra={{fb: 0, hat: false, ep: 4 * Math.sin(t * 4)} as Extra16} />
        <Cast16 look="cop2" x={170} d={D} name="cop" pose={{...person16('cop2', t, frame, 'sad', -0.5), armR: {sh: 70, el: 30, hand: 'fist'}, spine: -12, headNod: 12}} holdR={<g transform="translate(0 -10)"><BeaverHat s={0.8} /></g>} />
      </Z>
    )};
  }
  // the police saluted him: a row of policemen in a cascade, the new one last and sharpest
  const cops: Look16[] = ['cop', 'cop3', 'cop4', 'cop', 'cop2'];
  return {world: 'square', light: 'square', cam: C5row, body: (
    <Z>
      <Prop16 x={0} d={900} name="houses" haze={0.25}>{[-1200, -600, 0, 600].map((x, i) => <g key={x} transform={`translate(${x} -30)`}><BayHouse c={i} /></g>)}</Prop16>
      {cops.map((look, i) => {
        const at = T('police') - 0.1 + i * 0.12, k = sm(t, at, at + (i === 4 ? 0.08 : 0.16));
        return <Cast16 key={i} look={look} x={-820 + i * 240} d={D + 40} name={`cop-${i}`} pose={{...person16(look, t, frame, 'idle', 0.5), armR: k > 0.5 ? salute.armR : {sh: 8, el: 10}, headNod: -4 * k}} />;
      })}
      <Cast16 look="emp" x={500} d={D} name="vik" pose={vikPose('emp', t, frame, 'proud', -0.5, {headNod: -6})} xtra={{fb: fbOf(t, 1.3), ep: pendulum(t - SAL, {amp: 16, w: 8, damp: 1.2})}} />
    </Z>
  )};
};

// ======================= scene 6: pearl dawn — Joshua Norton =======================
const C6walk = (x: number) => on(x, -360 - x * 0.2, D, 0.5, 1.05, 35, 300);
const C6room = on(-60, -400, 390, 0.46, 1.5, 35, 300);
const C6hill = on(0, -200, 1200, 0.36, 0.34, 35, 300);
const ROOM = T('he', 7) - 0.1, TEN = T('but', 1) - 0.1;
export const scene6 = (t: number, frame: number): R16 => {
  if (t < ROOM) { // a man in the uniform walks uphill, seen only from behind; people lift their hats
    const g6 = (x: number) => x * 0.2;
    const st = stride(t, -200, [[SC.s6, 600, 14, 0.24]], 24, g6);
    const body = (
      <Z>
        <Prop16 x={0} d={900} name="houses" haze={0.3}>{[-900, -300, 300, 900, 1500].map((x, i) => <g key={x} transform={`translate(${x} ${-x * 0.2 - 40})`}><BayHouse c={i} slope={-0.2} seed={i + 3} /></g>)}</Prop16>
        <Prop16 x={0} d={D - 40} name="street" lit={false}><SlopeStreet x0={-1600} x1={2400} slope={0.2} c="#B8A58E" /></Prop16>
        {(['lady', 'banker', 'dock'] as Look16[]).map((look, i) => {
          const x = 120 + i * 260, lift = sm(t, SC.s6 + 0.6 + i * 0.5, SC.s6 + 0.9 + i * 0.5);
          return <Cast16 key={look} look={look} x={x} d={D + 70} y={-g6(x)} name={`p6-${i}`} pose={{...person16(look, t, frame, 'smile', -0.6), armR: lift > 0.5 ? {sh: 160, el: 40, hand: 'pinch'} : {sh: 8, el: 10}}} xtra={{hat: lift < 0.5} as Extra16}
            holdR={lift > 0.5 && look !== 'lady' ? <g transform="translate(0 -10)"><path d={`${rrectD(-30, -50, 60, 50, 6)} M -46 0 L 46 0`} fill="#3A3440" stroke="#3A3440" strokeWidth={8} /></g> : undefined} />;
        })}
        <Cast16 look="norton" x={st.x} d={D} y={-g6(st.x)} name="norton" pose={{...person16('norton', t, frame, 'idle', Math.PI), pelvis: [0, st.dip], legL: st.legs.legL, legR: st.legs.legR, lift: st.lift, lean: 6}} xtra={{fb: fbOf(t), ep: 6 * Math.sin(t * 5)}} />
      </Z>
    );
    return {world: 'dawn', light: 'pearl', cam: C6walk(st.x), body};
  }
  if (t < TEN) { // a few dollars to his name: a bare room, the hat on a peg, five coins
    return {world: 'room', light: 'pearl', cam: C6room, body: (
      <Z>
        <Prop16 x={0} d={400} name="room"><BareRoom coins={5} /></Prop16>
        <Prop16 x={-300} d={390} name="peg"><g transform="translate(0 -620) scale(1.4)"><Peg hat /></g></Prop16>
      </Z>
    )};
  }
  // ten thousand people came to say goodbye: the hill from high up, full of people, hats off; the hat on a cushion
  const crowd: React.ReactNode[] = [];
  for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) {
    const k = r * 9 + i, look = SIX[(k + r) % 6];
    crowd.push(<Cast16 key={k} look={look} x={-1500 + i * 360 + (r % 2) * 180} d={1300 + r * 380} y={-80 * r} name={`m-${k}`} haze={0.1 + r * 0.12} shadow={false} pose={{...person16(look, t + k * 0.13, frame + k, 'sad', 0), headNod: 10}} xtra={{hat: false} as Extra16} />);
  }
  return {world: 'dawn', light: 'pearl', cam: path(C6hill, [[T('people', 1), on(0, -260, 1200, 0.4, 0.42, 35, 300), 1.2]])(t), body: (
    <Z>
      <Prop16 x={0} d={420} name="cushion"><g transform="translate(0 -40)"><path d={rrectD(-200, -40, 400, 40, 6)} fill={C16.woodDk} /><g transform="translate(0 -40) scale(2)"><Cushion /><g transform="translate(0 -40)"><BeaverHat s={1.2} feather={0} /></g></g></g></Prop16>
      {crowd}
    </Z>
  )};
};

// ======================= scene 7: the feather blows home; the door bursts (= frame 0) =======================
const C7a = on(0, -260, 900, 0.4, 0.6, 35, 300);
export const scene7 = (t: number, frame: number): R16 => {
  const k = sm(t, SC.s7, T('declared', 1) - 0.25);
  if (t < T('declared', 1) - 0.25) { // the gust lifts the feather over the roofs, through the newspaper window, into Vik's hat
    const fx = lerp(-200, 900, k), fy = -300 - 520 * Math.sin(k * Math.PI) + 40 * Math.sin(t * 7);
    return {world: 'hill', light: 'clear', cam: on(fx * 0.9, fy - 100, 700, 0.42, 0.9, 35, 300), body: (
      <Z>
        <Prop16 x={0} d={1200} name="roofs" haze={0.3}>{[-1200, -600, 0, 600, 1200, 1800].map((x, i) => <g key={x} transform={`translate(${x} -40)`}><BayHouse c={i} seed={i} /></g>)}</Prop16>
        <Prop16 x={0} d={1260} name="cushion"><g transform="translate(-200 -40)"><Cushion /><g transform="translate(0 -40)"><BeaverHat s={1.2} feather={0} plume={false} /></g></g></Prop16>
        <Prop16 x={fx} d={700} name="feather" lit={false}><g transform={`translate(0 ${fy}) rotate(${60 * Math.sin(t * 5)})`}><Feather l={420} bend={20 * Math.sin(t * 6)} /></g></Prop16>
      </Z>
    )};
  }
  return scene1(t - END, frame); // he bursts through the door: = frame 0
};
export const sceneLoop = (t: number, frame: number): R16 => scene1(t - END, frame);
export const _s16b = {CellDoor, Bunk, Peg, T, TE, body16, Attic};
