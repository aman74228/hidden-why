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

export {scene2, scenePawn, scene3} from './s16b23';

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
