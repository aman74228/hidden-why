// Short #16 "emperor": costumes. Faces and builds never change; outfits are vests (spine space), headwear (head space),
// arm pieces riding the arm bones (over) and PalCtx colour overrides. GOLD only on the Emperor (epaulettes, buttons,
// the feather's tip) and his notes.
//  emp    Vik, Emperor: second-hand navy uniform too short at the wrists, two gold epaulettes (the LEFT one hangs by a
//         thread and swings: `ep`), tall beaver hat with one big ostrich feather (a spring: `fb` = bend deg)
//  rich   Vik, rich: bottle-green tailcoat, silk hat, silver watch chain        shirt  Vik, broke: shirt sleeves, braces
//  gus    cook: white jacket, long apron, soft cook's cap (front AND side drawings)
//  nik    newsboy: too-big cap, braces, canvas bag of papers
//  cop    the new policeman: grey, tall helmet, huge moustache (stiff, over-keen, never cruel); cop2..cop4 the others
//  lady dock chin baker banker gran: the six townspeople (the same six all through)
//  ed pr1 pr2: the editor, two printers · own1 own2: the rival café owners · road: the road worker · norton: from behind
import React, {useContext} from 'react';
import {GusSideCtx, isSide} from '../../flatgeo/GusSide';
import {Arm, Pose, Puppet, PalCtx, SPEC, armGeom2} from '../../flatgeo/Rig';
import {P, Who, circleD, ellipseD, rrectD} from '../../flatgeo/style';
import {BeaverHat, C16, Feather, Parasol} from '../props16';

export type Look16 = 'emp' | 'rich' | 'shirt' | 'gus' | 'nik' | 'cop' | 'cop2' | 'cop3' | 'cop4' | 'lady' | 'dock' | 'chin' | 'baker' | 'banker' | 'gran'
  | 'ed' | 'pr1' | 'pr2' | 'own1' | 'own2' | 'road' | 'norton' | (string & {});
// opt-in (since #17): later Shorts register their own looks here (palette, build, dresser); #16's looks never read it
export type Dress16 = {vest?: React.ReactNode; over?: React.ReactNode; headwear?: React.ReactNode; shawl?: boolean; pose?: Pose; holdR?: React.ReactNode; holdL?: React.ReactNode; torsoC?: string};
export const EXT16: {pal: Record<string, Record<string, string>>; who: Record<string, Who>; dress: Record<string, (pose: Pose, x: Extra16, side: boolean, R: number) => Dress16>} = {pal: {}, who: {}, dress: {}};
export const palOf16 = (l: Look16): Record<string, string> | undefined => EXT16.pal[l] ?? PAL16[l];
export const SIX: Look16[] = ['lady', 'dock', 'chin', 'baker', 'banker', 'gran'];
export const whoOf16 = (l: Look16): Who => EXT16.who[l] ?? (['gus', 'baker', 'gran', 'pr2', 'own2'].includes(l) ? 'gus' : l === 'nik' ? 'nik' : 'vik');

const EMP = {blazer: C16.navy, shirt: '#F4F0E6', tie: '#F4F0E6', pants: '#26304E', shoe: '#1E1A22'};
export const PAL16: Record<Look16, Record<string, string>> = {
  emp: EMP, norton: EMP,
  rich: {blazer: '#2E5E3E', shirt: '#F4F0E6', tie: '#7E2E2E', pants: '#3A3A44', shoe: '#1E1A22'},
  shirt: {blazer: '#F2EEE4', shirt: '#F2EEE4', tie: '#F2EEE4', pants: '#3A3A44', shoe: '#3A2A2A'},
  gus: {apron: '#ECE6DA', shirt: '#ECE6DA', sleeve: '#ECE6DA', border: '#D8D0C2', pants: '#4A4A56', shoe: '#2A2020'},
  nik: {kurta: '#C98E4A', trim: '#E8C48A', pants: '#5E5A6E', shoe: '#5E3A24'},
  cop: {skin: '#D8A27E', hair: '#5A3A28', blazer: '#6E7480', shirt: '#E8E4DC', tie: '#4A4E58', pants: '#4E525C', shoe: '#1E1A22', cheek: '#E88A7A'},
  cop2: {skin: '#A86F4A', hair: '#1A1418', blazer: '#6E7480', shirt: '#E8E4DC', tie: '#4A4E58', pants: '#4E525C', shoe: '#1E1A22'},
  cop3: {skin: '#C68E6A', hair: '#8E5A3A', blazer: '#6E7480', shirt: '#E8E4DC', tie: '#4A4E58', pants: '#4E525C', shoe: '#1E1A22'},
  cop4: {skin: '#E2B48E', hair: '#3A2A22', blazer: '#6E7480', shirt: '#E8E4DC', tie: '#4A4E58', pants: '#4E525C', shoe: '#1E1A22'},
  lady: {skin: '#E2B48E', hair: '#7A3A2A', blazer: '#B05A7A', shirt: '#F6EEE4', tie: '#B05A7A', pants: '#8E4A66', shoe: '#3A2A3A', cheek: '#E88A7A'},
  dock: {skin: '#8E5A3C', hair: '#1A1418', blazer: '#F0E6D0', shirt: '#F0E6D0', tie: '#F0E6D0', pants: '#3E4E6A', shoe: '#2A2020'},
  chin: {skin: '#D8A880', hair: '#1A1622', blazer: '#2E4A6E', shirt: '#2E4A6E', tie: '#2E4A6E', pants: '#22324E', shoe: '#1E1A22'},
  baker: {skin: '#C68E6A', beard: '#6E4A3A', apron: '#E8D8B8', shirt: '#B8784A', sleeve: '#B8784A', pants: '#4A4048', shoe: '#2E2626', specs: '#C68E6A', border: '#D8C8A8'},
  banker: {skin: '#E0B094', hair: '#8E8A86', blazer: '#3A3440', shirt: '#F4F0E6', tie: '#7E2E3E', pants: '#2E2A34', shoe: '#18171E', cheek: '#E39A88'},
  gran: {skin: '#D8A27E', beard: '#C8C0C8', shave: '1', apron: '#5E4A6E', shirt: '#7E6A8E', sleeve: '#7E6A8E', pants: '#4E3E5A', shoe: '#2A2420', specs: '#9A8A7A', border: '#4E3E5A'},
  ed: {skin: '#C28C66', hair: '#3A2A22', blazer: '#F2EEE4', shirt: '#F2EEE4', tie: '#5E3A2E', pants: '#3A3A4A', shoe: '#2A2230'},
  pr1: {skin: '#A86F4A', hair: '#2A2230', blazer: '#E8DCC0', shirt: '#E8DCC0', tie: '#E8DCC0', pants: '#4E4A5A', shoe: '#2A2020'},
  pr2: {skin: '#E0B094', beard: '#C8642E', apron: '#6E5E4E', shirt: '#D8CCB0', sleeve: '#D8CCB0', pants: '#4A4048', shoe: '#2E2626', specs: '#E0B094', border: '#6E5E4E'},
  own1: {skin: '#C68E6A', hair: '#1A1622', blazer: '#7E3A2E', shirt: '#F0E6D0', tie: '#7E3A2E', pants: '#3A2E36', shoe: '#1E1A1E'},
  own2: {skin: '#B07250', beard: '#3A2A22', apron: '#F0E6D0', shirt: '#3E6E5E', sleeve: '#3E6E5E', pants: '#3A3A4A', shoe: '#2A2020', specs: '#B07250', border: '#E0D6C0'},
  road: {skin: '#9A6446', hair: '#3A2A26', blazer: '#8E6A46', shirt: '#E4D8C0', tie: '#8E6A46', pants: '#4E4A3A', shoe: '#2A2020'},
};
export const EXTRA16 = Array.from(new Set([...Object.values(PAL16).flatMap((p) => Object.values(p).filter((v) => v.startsWith('#'))), ...Object.values(C16), '#2A2A36', '#F6F0E6', '#B08A4A']));

const torsoFrame = (who: Who, pose: Pose) => {
  const S = SPEC[who], th = pose.turn ?? 0, widthK = 0.62 + 0.38 * Math.abs(Math.cos(th));
  const tw = S.torsoWT * widthK * (1 + 0.05 * (pose.breathe ?? 0)), bw = S.torsoWB * widthK;
  return {S, th, tw, bw, top: S.torsoTop - (pose.shrug ?? 0) * 0.7, bot: S.torsoBot, ox: Math.sin(th) * tw * 0.28, back: Math.cos(th) < -0.2, cs: pose.coatSway ?? 0};
};
// visible near arms: geometry of each arm the camera sees
const arms = (who: Who, pose: Pose) => ([-1, 1] as const).filter((side) => Math.cos(side * Math.PI / 2 + (pose.turn ?? 0)) >= -0.25).map((side) => {
  const a: Arm = (side === -1 ? pose.armL : pose.armR) ?? {sh: 8, el: 6};
  return {side, g: armGeom2(who, pose.turn ?? 0, side, a, pose.shrug ?? 0)};
});
const deg = (a: P, b: P) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI - 90;

// ---------- Vik, the Emperor ----------
const UniformVest: React.FC<{pose: Pose; back?: boolean; pk?: number; pkL?: number; pkR?: number; btn?: boolean}> = ({pose, pk = 0, pkL, pkR, btn = false}) => {
  const pks = (s: number) => (s < 0 ? pkL ?? pk : pkR ?? pk);
  const {tw, bw, top, bot, ox, back, cs} = torsoFrame('vik', pose);
  const h = bot - top;
  if (back) return <g><path d={`M ${-bw / 2 - 4} ${bot - 10} L ${bw / 2 + 4} ${bot - 10} L ${bw / 2 + 16 + cs} ${bot + 90} L ${-bw / 2 - 16 + cs} ${bot + 90} Z`} fill={C16.navyDk} /><path d={`M 0 ${bot - 6} L ${cs * 0.6} ${bot + 88}`} stroke="#121A3E" strokeWidth={4} /></g>;
  return (
    <g>
      {/* coat skirts below the waist, a little short (second-hand) */}
      <path d={`M ${-bw / 2 - 4} ${bot - 10} L ${bw / 2 + 4} ${bot - 10} L ${bw / 2 + 14 + cs} ${bot + 70} L ${ox + 6 + cs} ${bot + 64} L ${ox - 6 + cs} ${bot + 64} L ${-bw / 2 - 14 + cs} ${bot + 70} Z`} fill={C16.navy} />
      <path d={`M ${ox} ${top + h * 0.2} L ${ox} ${bot + 62}`} stroke={C16.navyDk} strokeWidth={4} />
      {/* high collar with gold braid */}
      <path d={`M ${ox - 30} ${top - 4} L ${ox + 30} ${top - 4} L ${ox + 26} ${top + 22} L ${ox - 26} ${top + 22} Z`} fill={C16.navyDk} />
      <path d={`M ${ox - 28} ${top + 18} L ${ox + 28} ${top + 18}`} stroke={C16.gold} strokeWidth={4} />
      {/* two rows of gold buttons, one missing on the right row (worn) */}
      {[0.28, 0.46, 0.64, 0.82].map((u, i) => [-1, 1].map((s) => (s === 1 && i === 2 && !btn ? null : <path key={`${u}${s}`} d={circleD(ox + s * 16, top + h * u, 5)} fill={C16.gold} />)))}
      {/* the empty watch-chain loop at the waist (hand-over to rich Vik's silver chain) */}
      <path d={`M ${ox + 22} ${bot - 30} q 10 14 22 2`} stroke="#B8B0A0" strokeWidth={3} fill="none" />
      <path d={`M ${-tw / 2 + 6} ${bot - 16} L ${tw / 2 - 6} ${bot - 16}`} stroke={C16.navyDk} strokeWidth={8} />
      {/* turned-out pockets: two white linings flop out at the hips */}
      {[-1, 1].map((s) => { const k = pks(s); return k > 0.01 ? <path key={s} d={`M ${s * bw * 0.36 - 14} ${bot + 4} L ${s * bw * 0.36 + 14} ${bot + 4} Q ${s * bw * 0.36 + 18 + s * 6 * k} ${bot + 4 + 34 * k} ${s * bw * 0.36 + s * 4 * k} ${bot + 8 + 38 * k} Q ${s * bw * 0.36 - 20} ${bot + 4 + 30 * k} ${s * bw * 0.36 - 14} ${bot + 4} Z`} fill="#F4F0E6" /> : null; })}
    </g>
  );
};
// epaulettes on both shoulders (fringed gold pads); the screen-left one hangs by a thread: ep = its swing (deg)
const Epaulettes: React.FC<{pose: Pose; ep: number}> = ({pose, ep}) => {
  const out: React.ReactNode[] = [];
  arms('vik', pose).forEach(({side, g}) => {
    const ang = deg(g.sp, g.el), loose = side === -1;
    const pad = (
      <g>
        <path d={ellipseD(0, 0, 30, 12)} fill={C16.gold} />
        {Array.from({length: 7}).map((_, i) => <path key={i} d={`M ${-24 + i * 8} 6 L ${-24 + i * 8} 22`} stroke={C16.goldDk} strokeWidth={4} strokeLinecap="round" />)}
      </g>
    );
    out.push(loose ? (
      // the thread at its inner end: the pad hangs from it and swings
      <g key={side} transform={`translate(${g.sp[0]} ${g.sp[1] - 4})`}>
        <path d={`M ${side * -14} -2 L ${side * -14 + 4 * Math.sin((ep * Math.PI) / 180)} 6`} stroke={C16.goldDk} strokeWidth={2} />
        <g transform={`translate(${side * -14} 6) rotate(${ep - 32 * side}) translate(${side * 22} 6)`}>{pad}</g>
      </g>
    ) : <g key={side} transform={`translate(${g.sp[0]} ${g.sp[1] - 6}) rotate(${ang * 0.25})`}>{pad}</g>);
  });
  return <>{out}</>;
};
// sleeves too short: a band of bare wrist above the hand
const ShortCuffs: React.FC<{pose: Pose; skin: string}> = ({pose, skin}) => {
  const S = SPEC.vik;
  return <>{arms('vik', pose).map(({side, g}) => {
    const a = deg(g.el, g.wr), l = Math.hypot(g.wr[0] - g.el[0], g.wr[1] - g.el[1]);
    return <g key={side} transform={`translate(${g.el[0]} ${g.el[1]}) rotate(${a})`}><path d={rrectD(-S.armW1 * 0.5, l * 0.8, S.armW1, l * 0.2 + 2, 4)} fill={skin} /><path d={rrectD(-S.armW1 * 0.62, l * 0.76, S.armW1 * 1.24, 8, 3)} fill={C16.gold} /></g>;
  })}</>;
};
// the beaver hat + feather, in head space (origin = head centre)
const EmpHat: React.FC<{fb: number; pose: Pose; plume?: boolean}> = ({fb, pose, plume = true}) => {
  const R = SPEC.vik.headR, flip = Math.sin(pose.turn ?? 0) < -0.1 ? -1 : 1;
  return <g transform={`translate(0 ${-R * 0.72}) scale(${flip * 0.82} 0.82)`}><BeaverHat feather={fb * flip} plume={plume} /></g>;
};

// ---------- Vik, rich ----------
const TailCoat: React.FC<{pose: Pose}> = ({pose}) => {
  const {tw, bw, top, bot, ox, back, cs} = torsoFrame('vik', pose);
  const h = bot - top;
  if (back) return <path d={`M ${-bw / 2} ${bot - 10} L ${bw / 2} ${bot - 10} L ${bw / 2 + 4 + cs} ${bot + 150} L ${cs} ${bot + 120} L ${-bw / 2 - 4 + cs} ${bot + 150} Z`} fill="#24482E" />;
  return (
    <g>
      <path d={`M ${-bw / 2} ${bot - 10} L ${-bw / 2 + 20} ${bot - 10} L ${-bw / 2 + 6 + cs} ${bot + 150} L ${-bw / 2 - 10 + cs} ${bot + 140} Z M ${bw / 2} ${bot - 10} L ${bw / 2 - 20} ${bot - 10} L ${bw / 2 - 6 + cs} ${bot + 150} L ${bw / 2 + 10 + cs} ${bot + 140} Z`} fill="#24482E" />
      {/* waistcoat V + lapels */}
      <path d={`M ${ox - 30} ${top + 2} L ${ox} ${top + h * 0.5} L ${ox + 30} ${top + 2} Z`} fill="#F4F0E6" />
      <path d={`M ${ox - 24} ${top + h * 0.34} L ${ox + 24} ${top + h * 0.34} L ${ox + 22} ${bot - 4} L ${ox - 22} ${bot - 4} Z`} fill="#8E7A4A" />
      <path d={`M ${ox - 40} ${top + 2} L ${ox - 8} ${top + h * 0.52} L ${ox - 46} ${top + h * 0.26} Z M ${ox + 40} ${top + 2} L ${ox + 8} ${top + h * 0.52} L ${ox + 46} ${top + h * 0.26} Z`} fill="#24482E" />
      <path d={`M ${ox - 8} ${top + 6} L ${ox} ${top + 30} L ${ox + 8} ${top + 6} Z`} fill="#7E2E2E" />
      {/* the silver watch chain, looped across the waistcoat */}
      <path d={`M ${ox - 18} ${bot - 30} Q ${ox + 4} ${bot - 4} ${ox + 32} ${bot - 30}`} stroke={C16.silver} strokeWidth={4} fill="none" />
      <path d={circleD(ox + 34, bot - 30, 7)} fill={C16.silver} />
    </g>
  );
};
export const SilkHat: React.FC<{off?: number}> = () => {
  const R = SPEC.vik.headR;
  return <g transform={`translate(0 ${-R * 0.74})`}><path d={ellipseD(0, 0, R * 1.3, R * 0.2)} fill="#1A1A22" /><path d={`M ${-R * 0.78} 0 L ${-R * 0.86} ${-R * 1.8} L ${R * 0.86} ${-R * 1.8} L ${R * 0.78} 0 Z`} fill="#24242E" /><path d={rrectD(-R * 0.8, -R * 0.4, R * 1.6, R * 0.22, 2)} fill="#4A4A56" /></g>;
};
const Braces16: React.FC<{pose: Pose; who: Who; c?: string}> = ({pose, who, c = '#5E2A22'}) => {
  const {tw, bw, top, bot, ox} = torsoFrame(who, pose);
  return <g>{[-1, 1].map((s) => <path key={s} d={`M ${ox * 0.5 + s * tw * 0.24} ${top + 4} L ${ox * 0.5 + s * bw * 0.22} ${bot + 2}`} stroke={c} strokeWidth={10} strokeLinecap="round" />)}</g>;
};

// ---------- Gus, the cook: white jacket (double row of cloth buttons), long apron, soft cap ----------
const CookJacket: React.FC<{pose: Pose}> = ({pose}) => {
  const {tw, bw, top, bot, ox, back} = torsoFrame('gus', pose);
  const h = bot - top;
  if (back) return <g><path d={`M ${-bw / 2} ${bot - 10} L ${bw / 2} ${bot - 10} L ${bw / 2 + 6} ${bot + 30} L ${-bw / 2 - 6} ${bot + 30} Z`} fill="#E8E2D6" /><path d={`M ${-tw * 0.3} ${bot - 18} L ${tw * 0.3} ${bot - 18}`} stroke="#D8D0C0" strokeWidth={6} /></g>;
  return (
    <g>
      {/* the long apron: from the chest to below the knees, tied at the waist */}
      <path d={`M ${ox - 40} ${top + h * 0.36} L ${ox + 40} ${top + h * 0.36} L ${ox + bw * 0.52} ${bot + 46} L ${ox - bw * 0.52} ${bot + 46} Z`} fill="#FFFFFF" />
      <path d={`M ${-bw * 0.5} ${bot - 14} L ${bw * 0.5} ${bot - 14}`} stroke="#E0DACE" strokeWidth={7} />
      <path d={`M ${ox - 38} ${top + h * 0.36} L ${ox - 30} ${top + 4} M ${ox + 38} ${top + h * 0.36} L ${ox + 30} ${top + 4}`} stroke="#E0DACE" strokeWidth={5} />
      {[0.2, 0.32].map((u) => [-1, 1].map((s) => <path key={`${u}${s}`} d={circleD(ox + s * 22, top + h * u, 5)} fill="#C8BEAE" />))}
      <path d={`M ${ox - 34} ${top + 2} Q ${ox} ${top + 26} ${ox + 34} ${top + 2} L ${ox + 10} ${top + 30} L ${ox} ${top + 50} L ${ox - 10} ${top + 30} Z`} fill="#6E8EAE" />
    </g>
  );
};
const CookJacketSide: React.FC<{pose: Pose}> = ({pose}) => {
  const {top, bot} = torsoFrame('gus', pose);
  const h = bot - top;
  return (
    <g transform={Math.sin(pose.turn ?? 0) < 0 ? 'scale(-1 1)' : undefined}>
      <path d={`M -52 ${top + 8} Q -10 ${top - 8} 40 ${top + 4} Q 64 ${top + h * 0.5} 58 ${bot + 20} Q 0 ${bot + 30} -58 ${bot + 18} Q -68 ${top + h * 0.5} -52 ${top + 8} Z`} fill="#ECE6DA" />
      {/* the apron hangs from the front of the belly, past the knees */}
      <path d={`M 30 ${top + h * 0.36} Q 70 ${top + h * 0.7} 66 ${bot + 48} L 10 ${bot + 50} Q 20 ${top + h * 0.6} 30 ${top + h * 0.36} Z`} fill="#FFFFFF" />
      <path d={`M -56 ${bot - 14} L 60 ${bot - 14}`} stroke="#E0DACE" strokeWidth={7} />
      {[0.2, 0.32].map((u) => <path key={u} d={circleD(34, top + h * u, 5)} fill="#C8BEAE" />)}
      <path d={`M -10 ${top + 2} Q 20 ${top + 16} 44 ${top + 4} L 40 ${top + 26} Q 14 ${top + 30} -6 ${top + 18} Z`} fill="#6E8EAE" />
    </g>
  );
};
// the soft cook's cap: a puffy crown slumped to one side over a band (front), and the side drawing (crown sits back)
export const CookCap: React.FC = () => {
  const R = SPEC.gus.headR;
  return (
    <g>
      <path d={`M ${-R * 0.9} ${-R * 0.7} Q ${-R * 1.3} ${-R * 1.5} ${-R * 0.4} ${-R * 1.62} Q ${R * 0.1} ${-R * 1.95} ${R * 0.7} ${-R * 1.6} Q ${R * 1.4} ${-R * 1.3} ${R * 0.92} ${-R * 0.7} Z`} fill="#FFFFFF" />
      <path d={`M ${-R * 0.3} ${-R * 1.5} Q ${R * 0.1} ${-R * 1.3} ${R * 0.5} ${-R * 1.45}`} stroke="#E4DED2" strokeWidth={R * 0.06} fill="none" />
      <path d={rrectD(-R * 0.96, -R * 0.86, R * 1.92, R * 0.3, R * 0.1)} fill="#F2EEE6" />
      <path d={`M ${-R * 0.96} ${-R * 0.58} L ${R * 0.96} ${-R * 0.58}`} stroke="#E4DED2" strokeWidth={R * 0.05} />
    </g>
  );
};
export const CookCapSide: React.FC = () => {
  const R = SPEC.gus.headR;
  return (
    <g>
      <path d={`M ${-R * 0.95} ${-R * 0.64} Q ${-R * 1.5} ${-R * 1.4} ${-R * 0.6} ${-R * 1.66} Q ${R * 0.2} ${-R * 1.9} ${R * 0.7} ${-R * 1.4} Q ${R * 0.95} ${-R * 1.0} ${R * 0.86} ${-R * 0.68} Z`} fill="#FFFFFF" />
      <path d={`M ${-R * 0.98} ${-R * 0.86} L ${R * 0.9} ${-R * 0.9} L ${R * 0.88} ${-R * 0.6} L ${-R * 0.96} ${-R * 0.56} Z`} fill="#F2EEE6" />
      <path d={`M ${-R * 0.8} ${-R * 1.4} Q ${-R * 0.2} ${-R * 1.2} ${R * 0.4} ${-R * 1.4}`} stroke="#E4DED2" strokeWidth={R * 0.06} fill="none" />
    </g>
  );
};

// ---------- Nik, the newsboy ----------
const NewsBits: React.FC<{pose: Pose; bag?: number}> = ({pose, bag = 0}) => {
  const {tw, bw, top, bot, ox, back} = torsoFrame('nik', pose);
  return (
    <g>
      {[-1, 1].map((s) => <path key={s} d={`M ${ox * 0.5 + s * tw * 0.26} ${top + 4} L ${ox * 0.5 + s * bw * 0.24} ${bot + 2}`} stroke="#3A2A26" strokeWidth={9} strokeLinecap="round" />)}
      {/* the bag strap across the chest, the canvas bag on the far hip with papers sticking out */}
      <path d={`M ${-tw * 0.4} ${top + 4} L ${bw * 0.5} ${bot - 10}`} stroke="#8E7A5A" strokeWidth={12} strokeLinecap="round" />
      {!back ? <g transform={`translate(${bw * 0.46} ${bot - 6 - 14 * bag}) rotate(${-10 * bag})`}><path d={rrectD(-10, -6, 30, 12, 3)} fill={C16.paper} /><path d={rrectD(-14, -2, 34, 10, 3)} fill={C16.paperDk} /><path d={rrectD(-36, 0, 80, 74, 10)} fill="#B8A47E" /><path d={rrectD(-36, 0, 80, 22, 8)} fill="#A08E6A" /></g> : null}
    </g>
  );
};
const NewsCap: React.FC = () => {
  const R = SPEC.nik.headR;
  return (
    <g>
      <path d={`M ${-R * 1.24} ${-R * 0.4} Q ${-R * 1.34} ${-R * 1.26} ${R * 0.1} ${-R * 1.26} Q ${R * 1.4} ${-R * 1.16} ${R * 1.26} ${-R * 0.44} Z`} fill="#6E7A8A" />
      {Array.from({length: 5}).map((_, i) => <path key={i} d={`M ${R * 0.05} ${-R * 1.22} L ${-R * 1.1 + i * R * 0.55} ${-R * 0.46}`} stroke="#5E6A7A" strokeWidth={R * 0.04} />)}
      <path d={`M ${-R * 1.1} ${-R * 0.44} Q 0 ${-R * 0.58} ${R * 1.2} ${-R * 0.46} Q ${R * 1.56} ${-R * 0.32} ${R * 1.34} ${-R * 0.22} Q 0 ${-R * 0.34} ${-R * 1.1} ${-R * 0.3} Z`} fill="#4E5A6A" />
      <path d={circleD(R * 0.05, -R * 1.22, R * 0.1)} fill="#4E5A6A" />
    </g>
  );
};

// ---------- the police ----------
const CopCoat: React.FC<{pose: Pose}> = ({pose}) => {
  const {tw, bw, top, bot, ox, back, cs} = torsoFrame('vik', pose);
  const h = bot - top;
  return (
    <g>
      <path d={`M ${-bw / 2 - 4} ${bot - 10} L ${bw / 2 + 4} ${bot - 10} L ${bw / 2 + 12 + cs} ${bot + 110} L ${-bw / 2 - 12 + cs} ${bot + 110} Z`} fill="#62686E" />
      {!back ? <>{[0.3, 0.5, 0.7, 0.9].map((u) => <path key={u} d={circleD(ox, top + h * u, 5)} fill={C16.silver} />)}<path d={`M ${ox} ${top + 10} L ${ox} ${bot + 108}`} stroke="#50565E" strokeWidth={4} /><path d={rrectD(ox + 24, top + h * 0.22, 26, 30, 4)} fill={C16.silver} /></> : null}
      <path d={`M ${-tw / 2 + 4} ${bot - 18} L ${tw / 2 - 4} ${bot - 18}`} stroke="#2E2A2A" strokeWidth={12} />
    </g>
  );
};
// the tall helmet (custodian style, grey, a silver badge) + the huge moustache (head space)
const CopHead: React.FC<{tash?: boolean; side?: boolean; big?: boolean}> = ({tash = true, big = false}) => {
  const R = SPEC.vik.headR;
  return (
    <g>
      <path d={`M ${-R * 0.96} ${-R * 0.52} Q ${-R * 1.04} ${-R * 1.9} 0 ${-R * 2.06} Q ${R * 1.04} ${-R * 1.9} ${R * 0.96} ${-R * 0.52} Z`} fill="#4E545C" />
      <path d={rrectD(-R * 1.06, -R * 0.62, R * 2.12, R * 0.2, R * 0.08)} fill="#3A3E46" />
      <path d={circleD(0, -R * 1.16, R * 0.2)} fill={C16.silver} />
      <path d={circleD(0, -R * 2.08, R * 0.1)} fill={C16.silver} />
      {tash ? <path transform={big ? `translate(0 ${R * 0.3}) scale(1.35) translate(0 ${-R * 0.3})` : undefined} d={`M 0 ${R * 0.28} Q ${-R * 0.5} ${R * 0.12} ${-R * 0.86} ${R * 0.4} Q ${-R * 0.5} ${R * 0.44} 0 ${R * 0.36} Q ${R * 0.5} ${R * 0.44} ${R * 0.86} ${R * 0.4} Q ${R * 0.5} ${R * 0.12} 0 ${R * 0.28} Z`} fill="#4A3020" /> : null}
    </g>
  );
};

// ---------- the townspeople, office and café folk ----------
const Skirt: React.FC<{pose: Pose; who: Who; c: string; c2?: string}> = ({pose, who, c, c2}) => {
  const {bw, bot, cs} = torsoFrame(who, pose);
  const len = -bot - (who === 'gus' ? 10 : 30);
  return <g><path d={`M ${-bw * 0.5} ${bot - 10} L ${bw * 0.5} ${bot - 10} L ${bw * 0.95 + cs} ${bot + len} Q ${cs} ${bot + len + 14} ${-bw * 0.95 + cs} ${bot + len} Z`} fill={c} />{c2 ? <path d={`M ${-bw * 0.9 + cs} ${bot + len - 24} L ${bw * 0.9 + cs} ${bot + len - 24}`} stroke={c2} strokeWidth={10} /> : null}</g>;
};
const Bonnet: React.FC<{c: string; R: number}> = ({c, R}) => <g><path d={`M ${-R * 1.14} ${-R * 0.1} Q ${-R * 1.26} ${-R * 1.3} 0 ${-R * 1.28} Q ${R * 1.26} ${-R * 1.3} ${R * 1.14} ${-R * 0.1} Q ${R * 0.9} ${-R * 0.8} 0 ${-R * 0.82} Q ${-R * 0.9} ${-R * 0.8} ${-R * 1.14} ${-R * 0.1} Z`} fill={c} /><path d={`M ${-R * 0.9} ${R * 0.2} Q 0 ${R * 0.9} ${R * 0.9} ${R * 0.2}`} stroke={c} strokeWidth={R * 0.08} fill="none" /></g>;
export const FlatCap: React.FC<{c: string; R: number}> = ({c, R}) => <g><path d={`M ${-R * 1.1} ${-R * 0.5} Q ${-R * 1.1} ${-R * 1.16} 0 ${-R * 1.14} Q ${R * 1.2} ${-R * 1.1} ${R * 1.12} ${-R * 0.52} Z`} fill={c} /><path d={`M ${-R * 1.0} ${-R * 0.52} Q 0 ${-R * 0.62} ${R * 1.1} ${-R * 0.54} Q ${R * 1.4} ${-R * 0.42} ${R * 1.2} ${-R * 0.34} Q 0 ${-R * 0.44} ${-R * 1.0} ${-R * 0.4} Z`} fill={c} opacity={0.85} /></g>;
const RoundCap: React.FC<{c: string; R: number}> = ({c, R}) => <g><path d={`M ${-R * 0.98} ${-R * 0.5} Q ${-R} ${-R * 1.2} 0 ${-R * 1.2} Q ${R} ${-R * 1.2} ${R * 0.98} ${-R * 0.5} Q 0 ${-R * 0.62} ${-R * 0.98} ${-R * 0.5} Z`} fill={c} /><path d={circleD(0, -R * 1.2, R * 0.12)} fill="#8E2E2A" /></g>;
export const Bowler16: React.FC<{c: string; R: number}> = ({c, R}) => <g><path d={ellipseD(0, -R * 0.66, R * 1.4, R * 0.18)} fill={c} /><path d={`M ${-R * 0.9} ${-R * 0.66} Q ${-R * 0.94} ${-R * 1.5} 0 ${-R * 1.5} Q ${R * 0.94} ${-R * 1.5} ${R * 0.9} ${-R * 0.66} Z`} fill={c} /></g>;
const Visor: React.FC<{R: number}> = ({R}) => <g><path d={`M ${-R * 1.0} ${-R * 0.5} L ${R * 1.0} ${-R * 0.5} L ${R * 1.2} ${-R * 0.28} L ${-R * 1.2} ${-R * 0.28} Z`} fill="#3E8E5E" opacity={0.85} /><path d={rrectD(-R * 1.0, -R * 0.6, R * 2, R * 0.12, 3)} fill="#2E6E4A" /></g>;
const PaperHat: React.FC<{R: number}> = ({R}) => <path d={`M ${-R * 1.0} ${-R * 0.6} L 0 ${-R * 1.5} L ${R * 1.0} ${-R * 0.6} Z`} fill={C16.paper} />;
const Tunic: React.FC<{pose: Pose}> = ({pose}) => {
  const {bw, top, bot, ox} = torsoFrame('vik', pose), h = bot - top;
  return <g><path d={`M ${-bw / 2 - 2} ${bot - 10} L ${bw / 2 + 2} ${bot - 10} L ${bw / 2 + 10} ${bot + 70} L ${-bw / 2 - 10} ${bot + 70} Z`} fill="#2E4A6E" />{[0.3, 0.5, 0.7, 0.9].map((u) => <path key={u} d={`M ${ox - 12} ${top + h * u} L ${ox + 12} ${top + h * u}`} stroke="#C8B88E" strokeWidth={5} strokeLinecap="round" />)}<path d={`M ${ox - 22} ${top + 2} L ${ox + 22} ${top + 2} L ${ox + 20} ${top + 18} L ${ox - 20} ${top + 18} Z`} fill="#22324E" /></g>;
};
const Apron16: React.FC<{pose: Pose; who: Who; c: string}> = ({pose, who, c}) => {
  const {bw, top, bot, ox} = torsoFrame(who, pose);
  return <path d={`M ${ox - 30} ${top + (who === 'gus' ? 40 : 60)} L ${ox + 30} ${top + (who === 'gus' ? 40 : 60)} L ${ox + bw * 0.5} ${bot + (who === 'gus' ? 40 : 110)} L ${ox - bw * 0.5} ${bot + (who === 'gus' ? 40 : 110)} Z`} fill={c} />;
};
const Waistcoat: React.FC<{pose: Pose; c: string}> = ({pose, c}) => {
  const {tw, bw, top, bot, ox} = torsoFrame('vik', pose), h = bot - top;
  return <g><path d={`M ${-tw / 2 + 8} ${top + 6} L ${ox - 20} ${top + 6} L ${ox} ${top + h * 0.4} L ${ox + 20} ${top + 6} L ${tw / 2 - 8} ${top + 6} L ${bw / 2} ${bot + 6} L ${-bw / 2} ${bot + 6} Z`} fill={c} />{[0.5, 0.66, 0.82].map((u) => <path key={u} d={circleD(ox, top + h * u, 4)} fill="#E8DCC0" />)}</g>;
};
const RolledSleeves: React.FC<{pose: Pose; who: Who; skin: string}> = ({pose, who, skin}) => {
  const S = SPEC[who];
  return <>{arms(who, pose).map(({side, g}) => {
    const fa = deg(g.el, g.wr), fl = Math.hypot(g.wr[0] - g.el[0], g.wr[1] - g.el[1]);
    return <g key={side} transform={`translate(${g.el[0]} ${g.el[1]}) rotate(${fa})`}><path d={`M ${-S.armW1 * 0.62} 10 L ${S.armW1 * 0.62} 10 L ${S.armW1 * 0.5} ${fl * 0.86} L ${-S.armW1 * 0.5} ${fl * 0.86} Z`} fill={skin} /><path d={rrectD(-S.armW0 * 0.62, -2, S.armW0 * 1.24, 16, 7)} fill="#E4D8BE" /></g>;
  })}</>;
};

// ---------- the dresser ----------
export type Extra16 = {ep?: number; fb?: number; hat?: boolean; tash?: boolean; pk?: number; pkL?: number; pkR?: number; btn?: boolean; chain?: boolean; parasol?: boolean; plume?: boolean; bag?: number; hel?: number};
export const Dressed16: React.FC<{look: Look16; pose: Pose; mid?: React.ReactNode; holdR?: React.ReactNode; holdL?: React.ReactNode; shadow?: boolean; x?: Extra16}> = ({look, pose: pose0, mid, holdR: holdR0, holdL, shadow = false, x = {}}) => {
  let pose = pose0, holdR = holdR0;
  const who = whoOf16(look);
  const side = useContext(GusSideCtx) && who === 'gus' && isSide(pose.turn ?? 0);
  const pal = palOf16(look);
  const R = SPEC[who].headR, hat = x.hat ?? true;
  const mirror = Math.sin(pose.turn ?? 0) < 0 ? 'scale(-1 1)' : undefined;
  let vest: React.ReactNode = null, over: React.ReactNode = null, headwear: React.ReactNode = null, shawl = false, holdL1 = holdL, torsoC: string | undefined;
  const ext = EXT16.dress[look];
  if (ext) { const e = ext(pose, x, side, R); vest = e.vest ?? null; over = e.over ?? null; headwear = e.headwear ?? null; shawl = e.shawl ?? false; if (e.pose) pose = e.pose; if (holdR === undefined && e.holdR) holdR = e.holdR; if (holdL1 === undefined && e.holdL) holdL1 = e.holdL; torsoC = e.torsoC; }
  if (look === 'emp' || look === 'norton') { vest = <UniformVest pose={pose} pk={x.pk} pkL={x.pkL} pkR={x.pkR} btn={x.btn} />; over = <><ShortCuffs pose={pose} skin="#B57A54" /><Epaulettes pose={pose} ep={x.ep ?? 0} /></>; headwear = hat ? <EmpHat fb={x.fb ?? 0} pose={pose} plume={x.plume} /> : null; }
  if (look === 'rich') { vest = <TailCoat pose={pose} />; headwear = hat ? <SilkHat /> : null; }
  if (look === 'shirt') { vest = <Braces16 pose={pose} who="vik" />; over = <RolledSleeves pose={pose} who="vik" skin="#B57A54" />; }
  if (look === 'gus') { shawl = true; vest = side ? <CookJacketSide pose={pose} /> : <CookJacket pose={pose} />; headwear = side ? <g transform={mirror}><CookCapSide /></g> : <CookCap />; }
  if (look === 'nik') { vest = <NewsBits pose={pose} bag={x.bag ?? 0} />; headwear = <NewsCap />; }
  if (look.startsWith('cop')) { vest = <CopCoat pose={pose} />; headwear = <g transform={`rotate(${x.hel ?? 0} 0 ${-R * 0.6})`}><CopHead tash={look === 'cop'} big={look === 'cop'} /></g>; }
  if (look === 'lady') {
    vest = <Skirt pose={pose} who="vik" c="#B05A7A" c2="#F6EEE4" />; headwear = <Bonnet c="#F2D8C8" R={R} />;
    // the closed parasol is always in her right hand (unless the scene gives that hand another job)
    if (holdR === undefined && x.parasol !== false) { holdR = <Parasol len={210} />; pose = {...pose, armR: {...(pose.armR ?? {sh: 8, el: 12}), hand: 'fist', hand2: 'grip'}}; }
  }
  if (look === 'dock') { vest = <Braces16 pose={pose} who="vik" c="#3A2A26" />; over = <RolledSleeves pose={pose} who="vik" skin="#8E5A3C" />; headwear = <FlatCap c="#4E4A44" R={R} />; }
  if (look === 'chin') { vest = <Tunic pose={pose} />; headwear = <RoundCap c="#1E2A3E" R={R} />; }
  if (look === 'baker') { vest = <Apron16 pose={pose} who="gus" c="#E8D8B8" />; headwear = <FlatCap c="#E8D8B8" R={R} />; }
  if (look === 'banker') { vest = <Waistcoat pose={pose} c="#5E4A3A" />; headwear = <Bowler16 c="#24222C" R={R} />; }
  if (look === 'gran') { shawl = true; vest = <Skirt pose={pose} who="gus" c="#5E4A6E" />; headwear = <Bonnet c="#3E3046" R={R} />; }
  if (look === 'ed') { vest = <Waistcoat pose={pose} c="#5E3A2E" />; over = <RolledSleeves pose={pose} who="vik" skin="#C28C66" />; headwear = <Visor R={R} />; }
  if (look === 'pr1') { vest = <Apron16 pose={pose} who="vik" c="#8E7A5A" />; headwear = <PaperHat R={R} />; }
  if (look === 'pr2') { vest = <Apron16 pose={pose} who="gus" c="#6E5E4E" />; headwear = <PaperHat R={R} />; }
  if (look === 'own1') { vest = <Apron16 pose={pose} who="vik" c="#F0E6D0" />; }
  if (look === 'own2') { shawl = true; vest = <Apron16 pose={pose} who="gus" c="#F0E6D0" />; }
  if (look === 'road') { over = <RolledSleeves pose={pose} who="vik" skin="#9A6446" />; headwear = <FlatCap c="#6E5A3A" R={R} />; }
  return (
    <PalCtx.Provider value={pal ?? {}}>
      <Puppet who={who} pose={pose} rig="v2" shadow={shadow} shawl={shawl || look === 'baker' || look === 'pr2'} cuff={who === 'vik' ? 0.6 : 1} vest={vest} over={over} mid={mid} headwear={headwear} holdR={holdR} holdL={holdL1} torsoC={torsoC} />
    </PalCtx.Provider>
  );
};
export const _c16 = {Feather};
