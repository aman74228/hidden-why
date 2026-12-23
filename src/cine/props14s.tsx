// Short #14 story version ("He Spent Everything on Armor"): props and sets. Origin of every prop = its ground
// centre (y = 0 on the ground, up is negative) unless noted. Opt-in, used only by Story14.
import React from 'react';
import {P, circleD, ellipseD, rrectD} from '../flatgeo/style';
import {ARM} from './props14';
import {hash, toss} from './physics';

export const WOOD = {dk: '#5E3A24', md: '#7E5233', lt: '#A0703F', pale: '#C99A62', rope: '#C9A86A'};
export const IRON = {dk: '#3B3F4A', md: '#5D6470', lt: '#8E97A4'};
const STONE = {dk: '#6E6A70', md: '#8D8890', lt: '#B3ADB3'};
const sin = Math.sin;

// ---------- the round steel shell (Gus's breastplate as an object). origin = its centre; w ~ 170 ----------
// dent: 0 = smooth, 1 = the bullet dent (left of the ridge, chest height)
export const SHELL_PATH = 'M -82 -92 Q 0 -104 82 -92 Q 104 -10 76 92 Q 0 112 -76 92 Q -104 -10 -82 -92 Z';
export const RoundShell: React.FC<{dent?: number; glint?: number; s?: number; reflect?: React.ReactNode}> = ({dent = 0, glint = 0, s = 1, reflect}) => (
  <g transform={`scale(${s})`}>
    <path d={SHELL_PATH} fill={ARM.steel} />
    <path d="M 18 18 Q 74 -20 76 -86 L 82 -92 Q 104 -10 76 92 Q 40 104 18 18 Z" fill={ARM.steelDk} opacity={0.5} />
    {reflect ? <g clipPath="url(#shellClip14)" opacity={0.55}>{reflect}</g> : null}
    <path d="M -24 -78 Q -36 0 -22 80" stroke={ARM.steelLt} strokeWidth={13} strokeLinecap="round" fill="none" />
    <path d="M 0 -98 L 0 104" stroke={ARM.steelLine} strokeWidth={4} opacity={0.6} />
    <path d="M -76 92 Q 0 112 76 92" stroke={ARM.steelLine} strokeWidth={5} fill="none" opacity={0.7} />
    {[-62, 62].map((x) => <path key={x} d={circleD(x, -80, 5)} fill={ARM.steelLine} />)}
    {dent > 0 ? (
      <g transform="translate(-40 -18)" opacity={dent}>
        <path d={ellipseD(0, 0, 15, 12)} fill={ARM.steelDk} />
        <path d="M -12 -4 Q -4 -13 8 -9" stroke={ARM.steelLt} strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M -14 6 Q 0 14 12 6" stroke={ARM.steelLine} strokeWidth={3} fill="none" opacity={0.7} />
        <path d={circleD(2, 1, 4)} fill="#5A6270" />
      </g>
    ) : null}
    {glint > 0 ? <g transform="translate(-30 -50)" opacity={glint} style={{mixBlendMode: 'screen'}}><path d="M 0 -26 L 5 -5 L 26 0 L 5 5 L 0 26 L -5 5 L -26 0 L -5 -5 Z" fill="#FFF6D0" /></g> : null}
  </g>
);
export const ShellClip: React.FC = () => <defs><clipPath id="shellClip14"><path d={SHELL_PATH} /></clipPath></defs>;

// ---------- the test post: post + crossbar, the shell hangs from two cords and swings (deg) ----------
export const POST = {h: 470, bar: 120, hang: 140};
// swing = the cords' angle (deg, + = the shell's foot goes LEFT), lag = the shell's own angle on the cords (it trails them),
// shudder = the post itself shaking (deg), twist = the shell turning on its cords (-1..1)
export const TestPost: React.FC<{swing?: number; lag?: number; shudder?: number; twist?: number; dent?: number; shell?: boolean; s?: number; reflect?: React.ReactNode}> = ({swing = 0, lag = 0, shudder = 0, twist = 0, dent = 0, shell = true, s = 1, reflect}) => (
  <g transform={`scale(${s})`}>
    <path d={ellipseD(0, 4, 70, 12)} fill="#2A2236" opacity={0.25} />
    <g transform={`rotate(${shudder})`}>
      <path d={rrectD(-14, -POST.h, 28, POST.h, 6)} fill={WOOD.md} />
      <path d={rrectD(-14, -POST.h, 9, POST.h, 4)} fill={WOOD.lt} opacity={0.6} />
      <path d={rrectD(-POST.bar, -POST.h + 10, POST.bar * 2, 22, 6)} fill={WOOD.dk} />
      <path d={rrectD(-POST.bar, -POST.h + 10, POST.bar * 2, 7, 4)} fill={WOOD.lt} opacity={0.5} />
      {shell ? (
        <g transform={`translate(0 ${-POST.h + 30}) rotate(${swing})`}>
          {[-60, 60].map((x) => <path key={x} d={rrectD(x - 7, -16, 14, 12, 4)} fill={WOOD.rope} />)}
          <path d={`M -60 0 L -60 ${POST.hang - 80} M 60 0 L 60 ${POST.hang - 80}`} stroke={WOOD.rope} strokeWidth={5} />
          <g transform={`translate(0 ${POST.hang - 80}) rotate(${lag}) translate(0 80) scale(${1 - 0.16 * Math.abs(twist)} 1) skewY(${3 * twist})`}><RoundShell dent={dent} reflect={reflect} /></g>
        </g>
      ) : null}
    </g>
  </g>
);

// ---------- matchlock gun (held: origin = the hand on the stock grip; barrel points +x). cord: 0..1 glow ----------
export const Matchlock: React.FC<{cord?: number; t?: number}> = ({cord = 0.4, t = 0}) => (
  <g>
    <path d="M -70 -6 L 30 -12 L 40 6 L -40 22 Q -78 22 -82 8 Z" fill={WOOD.md} />
    <path d="M -70 -6 L 30 -12 L 32 -6 L -66 0 Z" fill={WOOD.lt} opacity={0.6} />
    <path d={rrectD(24, -14, 250, 13, 5)} fill={IRON.md} />
    <path d={rrectD(24, -14, 250, 4, 2)} fill={IRON.lt} />
    <path d={rrectD(30, -6, 170, 10, 4)} fill={WOOD.md} />
    <path d="M 20 -12 Q 8 -30 -4 -26" stroke={IRON.dk} strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d={`M -4 -26 Q -20 -30 -34 -18 Q -46 -6 -40 8`} stroke={WOOD.rope} strokeWidth={4} fill="none" />
    <circle cx={-4} cy={-26} r={4 + 3 * cord} fill="#FF8A3A" opacity={0.5 + 0.5 * cord * (0.85 + 0.15 * sin(t * 23))} />
    <circle cx={-4} cy={-26} r={9 + 10 * cord} fill="#FFB24A" opacity={0.25 * cord} style={{mixBlendMode: 'screen'}} />
  </g>
);

// ---------- muzzle flash and smoke (screen space helpers draw in world units: origin = the muzzle) ----------
export const Flash: React.FC<{k: number; s?: number}> = ({k, s = 1}) => (k < 0 || k >= 1 ? null : (
  <g transform={`scale(${s * (1.1 - 0.5 * k)})`} opacity={1 - k * k}>
    <circle cx={20} r={120} fill="#FFC65A" opacity={0.35} style={{mixBlendMode: 'screen'}} />
    <path d="M -8 -16 L 52 -70 L 60 -30 L 150 -52 L 118 -14 L 214 0 L 118 14 L 150 52 L 60 30 L 52 70 L -8 16 Z" fill="#FFB23A" />
    <path d="M -4 -9 L 48 -34 L 64 -14 L 146 0 L 64 14 L 48 34 L -4 9 Z" fill="#FFF6D6" />
  </g>
));
// smoke: see physics.tsx (blast / bank / wisp / wipe drawn with <Puffs>)

// ---------- village pieces ----------
export const House: React.FC<{w?: number; h?: number; roof?: string; wall?: string; door?: boolean}> = ({w = 520, h = 300, roof = '#4A3B52', wall = '#E8D8B8', door = true}) => (
  <g>
    <path d={rrectD(-w / 2, -h, w, h, 6)} fill={wall} />
    {[-0.35, 0, 0.35].map((u) => <path key={u} d={rrectD(u * w - 6, -h, 12, h, 3)} fill={WOOD.dk} opacity={0.8} />)}
    <path d={rrectD(-w / 2, -h * 0.38, w, 10, 3)} fill={WOOD.dk} opacity={0.6} />
    {door ? <path d={rrectD(-w * 0.12, -h * 0.62, w * 0.24, h * 0.62, 4)} fill="#3A2C34" /> : null}
    <path d={`M ${-w / 2 - 70} ${-h + 10} Q ${-w * 0.2} ${-h - 40} 0 ${-h - 150} Q ${w * 0.2} ${-h - 40} ${w / 2 + 70} ${-h + 10} Z`} fill={roof} />
    <path d={`M ${-w / 2 - 70} ${-h + 10} Q 0 ${-h - 20} ${w / 2 + 70} ${-h + 10}`} stroke="#2E2436" strokeWidth={12} fill="none" />
    <path d={`M ${-w * 0.25} ${-h - 70} L ${w * 0.25} ${-h - 70}`} stroke="#ffffff" strokeOpacity={0.12} strokeWidth={8} />
  </g>
);
export const Cart: React.FC = () => (
  <g>
    <path d={rrectD(-230, -190, 460, 70, 8)} fill={WOOD.md} />
    <path d={rrectD(-230, -190, 460, 16, 6)} fill={WOOD.lt} />
    {[-150, 150].map((x) => (
      <g key={x} transform={`translate(${x} -78)`}>
        <circle r={78} fill="none" stroke={WOOD.dk} strokeWidth={16} />
        {[0, 45, 90, 135].map((a) => <path key={a} d="M -70 0 L 70 0" stroke={WOOD.dk} strokeWidth={8} transform={`rotate(${a})`} />)}
        <circle r={14} fill={IRON.md} />
      </g>
    ))}
    <path d="M 230 -150 L 380 -110" stroke={WOOD.dk} strokeWidth={12} strokeLinecap="round" />
  </g>
);
export const Basket: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M -40 -60 L 40 -60 L 30 0 L -30 0 Z" fill="#C49A5A" />
    {[-44, -28, -12].map((y) => <path key={y} d={`M -38 ${y} L 38 ${y}`} stroke="#8E6A36" strokeWidth={4} />)}
    <path d="M -36 -60 Q 0 -110 36 -60" stroke="#8E6A36" strokeWidth={6} fill="none" />
  </g>
);
export const Fence: React.FC<{w?: number}> = ({w = 900}) => (
  <g>
    {Array.from({length: Math.round(w / 110) + 1}).map((_, i) => <path key={i} d={rrectD(-w / 2 + i * 110 - 7, -120, 14, 120, 4)} fill={WOOD.md} />)}
    <path d={`M ${-w / 2} -95 L ${w / 2} -95 M ${-w / 2} -50 L ${w / 2} -50`} stroke={WOOD.lt} strokeWidth={8} />
  </g>
);

// ---------- harbour ----------
export const Sea: React.FC<{t: number; w?: number}> = ({t, w = 9000}) => (
  <g>
    <path d={`M ${-w / 2} -60 L ${w / 2} -60 L ${w / 2} 20 L ${-w / 2} 20 Z`} fill="#4E86A8" />
    {Array.from({length: 18}).map((_, i) => <path key={i} d={`M ${-w / 2 + i * (w / 18) + 40 * sin(t * 0.7 + i)} ${-40 + (i % 3) * 18} l 160 0`} stroke="#9CC6DC" strokeWidth={6} strokeLinecap="round" opacity={0.6} />)}
  </g>
);
export const Pier: React.FC<{w?: number}> = ({w = 1600}) => (
  <g>
    <path d={rrectD(-w / 2, -40, w, 40, 4)} fill={WOOD.md} />
    {Array.from({length: Math.round(w / 90)}).map((_, i) => <path key={i} d={`M ${-w / 2 + i * 90} -40 L ${-w / 2 + i * 90} 0`} stroke={WOOD.dk} strokeWidth={4} />)}
    {[-0.45, -0.15, 0.15, 0.45].map((u) => <path key={u} d={rrectD(u * w - 12, -110, 24, 120, 6)} fill={WOOD.dk} />)}
  </g>
);
// ship's bow seen side-on, pointing -x (into the frame from the right). origin = waterline under the bow tip
export const ShipBow: React.FC<{t: number; plank?: number}> = ({t, plank = 0}) => (
  <g transform={`translate(0 ${4 * sin(t * 1.1)}) rotate(${0.6 * sin(t * 0.9)})`}>
    <path d="M 0 -60 Q 40 -320 260 -420 L 1600 -440 L 1600 40 L 300 40 Q 80 30 0 -60 Z" fill="#4A2E22" />
    <path d="M 60 -200 Q 140 -360 300 -410 L 1600 -425 L 1600 -380 L 320 -370 Q 160 -330 90 -180 Z" fill="#6E4630" />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${200 + i * 60} ${-300 + i * 70} L 1600 ${-300 + i * 70}`} stroke="#3A2218" strokeWidth={5} opacity={0.7} />)}
    <path d="M 240 -420 L -180 -560" stroke="#3A2218" strokeWidth={18} strokeLinecap="round" />
    <path d={rrectD(700, -1300, 26, 880, 8)} fill="#3A2218" />
    <path d="M 726 -1260 Q 1050 -1100 1000 -760 L 726 -740 Z" fill="#EFE6D2" />
    <path d="M 726 -1260 Q 900 -1120 880 -760 L 726 -750 Z" fill="#DCCFB4" />
    {plank > 0 ? <path d={`M 380 -400 L ${380 - 420 * plank} ${-400 + 400 * plank}`} stroke={WOOD.lt} strokeWidth={22} strokeLinecap="round" /> : null}
  </g>
);

// ---------- cooking pot on a fire: the pot has the SAME outline as the shell (turned upside down on the fire) ----------
export const Flames: React.FC<{t: number; s?: number}> = ({t, s = 1}) => (
  <g transform={`scale(${s})`} style={{mixBlendMode: 'screen'}}>
    {[-30, 0, 30].map((x, i) => {
      const h = 70 + 18 * sin(t * 11 + i * 2) + 10 * sin(t * 17 + i);
      return <path key={i} d={`M ${x - 22} 0 Q ${x - 18} ${-h * 0.6} ${x + 3 * sin(t * 9 + i)} ${-h} Q ${x + 18} ${-h * 0.6} ${x + 22} 0 Z`} fill={i === 1 ? '#FFD36B' : '#FF8A3A'} />;
    })}
    <path d="M -16 0 Q -8 -36 0 -50 Q 8 -36 16 0 Z" fill="#FFF4C4" />
  </g>
);
export const PotOnFire: React.FC<{t: number; fire?: boolean; pot?: boolean}> = ({t, fire = true, pot = true}) => (
  <g>
    {[-70, 0, 70].map((x) => <path key={x} d={ellipseD(x, -14, 30, 18)} fill={STONE.md} />)}
    {fire ? <g transform="translate(0 -10)"><Flames t={t} /></g> : null}
    {pot ? <g transform="translate(0 -150) rotate(180)"><CookPot /></g> : null}
  </g>
);
// the pot alone (origin = its centre): the shell outline, dark iron, two ear handles
export const CookPot: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d={SHELL_PATH} fill={IRON.md} />
    <path d="M 18 18 Q 74 -20 76 -86 L 82 -92 Q 104 -10 76 92 Q 40 104 18 18 Z" fill={IRON.dk} opacity={0.6} />
    <path d="M -24 -78 Q -36 0 -22 80" stroke={IRON.lt} strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.8} />
    {[-1, 1].map((k) => <path key={k} d={`M ${k * 88} 70 q ${k * 26} -10 ${k * 16} -40`} stroke={IRON.dk} strokeWidth={10} fill="none" strokeLinecap="round" />)}
  </g>
);
export const Ladle: React.FC = () => (
  <g>
    <path d="M 0 0 L 0 -150" stroke={WOOD.md} strokeWidth={9} strokeLinecap="round" />
    <path d={ellipseD(0, 8, 22, 15)} fill={WOOD.lt} />
  </g>
);

// ---------- practice swords (bokken) stuck in the ground with ribbons; broken = snapped tip lying beside ----------
export const PracticeSwords: React.FC<{n: number; t: number}> = ({n, t}) => (
  <g>
    {Array.from({length: n}).map((_, i) => (
      <g key={i} transform={`translate(${i * 62} 0) rotate(${(i % 2 ? 4 : -3)})`}>
        <path d={rrectD(-6, -150, 12, 150, 4)} fill={WOOD.pale} />
        <path d={rrectD(-8, -200, 16, 52, 4)} fill={WOOD.dk} />
        <path d={`M 6 -150 q ${18 + 6 * sin(t * 3 + i)} 10 ${10 + 4 * sin(t * 4 + i)} 34`} stroke={['#C2423A', '#E8A33A', '#2B6E8F', '#7C4A8E', '#3E8E5A'][i % 5]} strokeWidth={7} fill="none" strokeLinecap="round" />
        <path d={rrectD(12, -12, 60, 10, 4)} fill={WOOD.pale} transform="rotate(-8)" />
      </g>
    ))}
  </g>
);

// ---------- matchlock crate and clay jar ----------
export const GunCrate: React.FC<{open?: number}> = ({open = 0}) => (
  <g>
    <path d={rrectD(-160, -120, 320, 120, 6)} fill={WOOD.md} />
    {[-80, 0, 80].map((x) => <path key={x} d={`M ${x} -120 L ${x} 0`} stroke={WOOD.dk} strokeWidth={5} />)}
    {open > 0 ? [-70, 0, 70].map((x, i) => <g key={i} transform={`translate(${x - 120} -110) rotate(-8)`}><Matchlock cord={0} /></g>) : null}
    <g transform={`translate(-160 -120) rotate(${-100 * open})`}><path d={rrectD(0, -18, 320, 18, 5)} fill={WOOD.lt} /></g>
  </g>
);
// k = seconds since the bullet: it bursts AWAY from the gun (+x), pieces arc, land, bounce and lie still; the foot stays standing
export const ClayJar: React.FC<{k?: number}> = ({k = -1}) => {
  const body = 'M -50 -230 L 50 -230 Q 46 -200 80 -160 Q 120 -90 70 -10 Q 0 8 -70 -10 Q -120 -90 -80 -160 Q -46 -200 -50 -230 Z';
  if (k < 0) return (
    <g>
      <path d={body} fill="#B8643E" />
      <path d="M -40 -200 Q -96 -120 -56 -24" stroke="#D88A5E" strokeWidth={14} fill="none" strokeLinecap="round" />
    </g>
  );
  const SH = ['M -30 -20 L 24 -30 L 34 12 L -8 28 Z', 'M -20 -26 L 28 -8 L 10 26 L -26 14 Z', 'M -14 -16 L 18 -12 L 8 18 Z', 'M -36 -10 L 10 -26 L 38 2 L 0 24 Z', 'M -10 -12 L 14 -6 L -2 14 Z'];
  return (
    <g>
      <path d="M -86 -62 L -52 -44 L -30 -74 L 4 -40 L 34 -66 L 60 -36 L 88 -52 Q 88 -28 70 -10 Q 0 8 -70 -10 Q -88 -30 -86 -62 Z" fill="#9A4E30" />
      <path d={ellipseD(4, -40, 66, 12)} fill="#5E2A1C" opacity={0.6} />
      {Array.from({length: 17}).map((_, i) => {
        const u = hash(i, 2), v = hash(i, 3), x0 = -66 + 132 * u, y0 = -70 - 150 * v;
        const q = toss(k, [x0, y0], [130 + 520 * hash(i, 4) + x0 * 2.2, -260 - 620 * hash(i, 5)], {floor: -8 + 14 * (hash(i, 6) - 0.5), spin: 900 * (hash(i, 7) - 0.4)});
        return <path key={i} d={SH[i % 5]} fill={['#B8643E', '#9A4E30', '#C97A50'][i % 3]} transform={`translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${q.a.toFixed(1)}) scale(${(0.7 + 0.5 * u).toFixed(2)})`} />;
      })}
    </g>
  );
};

// ---------- horse (side view, facing -x). look: 0 = ahead, 1 = head turned back over its shoulder; blink 0..1 ----------
export const Horse: React.FC<{t: number; look?: number; blink?: number; walk?: number; hay?: boolean}> = ({t, look = 0, blink = 0, walk = 0, hay = false}) => {
  const legA = (i: number) => (walk ? 14 * sin(walk * 6 + i * Math.PI) : 0);
  const head = look ? `rotate(${-150 * look} -150 -300)` : '';
  const eat = hay ? 40 + 6 * sin(t * 3) : 0;
  return (
    <g>
      {[[-150, 0], [-110, 1], [120, 1], [160, 0]].map(([x, i]) => <g key={x} transform={`rotate(${legA(i)} ${x} -150)`}><path d={rrectD(x - 15, -160, 30, 160, 12)} fill={i ? '#6E4A34' : '#7E563C'} /><path d={rrectD(x - 17, -22, 34, 22, 6)} fill="#2E2226" /></g>)}
      <path d={ellipseD(0, -230, 210, 92)} fill="#8E6244" />
      <path d={`M 200 -260 Q 270 -250 290 -150 Q 276 -170 250 -200 Z`} fill="#4A3228" transform={`rotate(${10 * sin(t * 2)} 200 -260)`} />
      <g transform={`${head} rotate(${eat} -150 -280)`}>
        {/* neck rises forward from the chest; the head hangs down-forward from the poll to the muzzle */}
        <path d="M -110 -300 Q -150 -380 -200 -440 L -262 -410 Q -230 -330 -200 -230 Z" fill="#8E6244" />
        <path d="M -200 -446 Q -250 -462 -270 -440 L -350 -330 Q -362 -296 -330 -290 Q -300 -288 -286 -310 L -232 -392 Z" fill="#9A6C4C" />
        <path d="M -190 -450 Q -150 -400 -120 -300" stroke="#4A3228" strokeWidth={24} fill="none" strokeLinecap="round" />
        <path d="M -214 -446 L -206 -490 L -190 -448 Z" fill="#7E563C" />
        <g transform="translate(-246 -412)">
          <path d={ellipseD(0, 0, 11, 11 * (1 - blink * 0.9))} fill="#1E1A2C" />
          <path d={circleD(-4, -4, 3)} fill="#ffffff" opacity={1 - blink} />
          {[-1, 0, 1].map((k) => <path key={k} d={`M ${-8 + k * 8} ${-9 + 9 * blink} l ${-4 + k * 3} -10`} stroke="#1E1A2C" strokeWidth={3} strokeLinecap="round" />)}
        </g>
        <path d={circleD(-334, -306, 4)} fill="#4A3228" />
      </g>
    </g>
  );
};
export const HayPile: React.FC = () => <path d="M -120 0 Q -80 -70 0 -80 Q 80 -70 120 0 Z" fill="#D9B45A" />;

// ---------- Vik's room at night: paper screens (moonlit), low table, sword stand. origin = floor centre ----------
export const RoomBack: React.FC<{w?: number; h?: number}> = ({w = 2600, h = 1500}) => (
  <g>
    <path d={`M ${-w / 2} ${-h} L ${w / 2} ${-h} L ${w / 2} 0 L ${-w / 2} 0 Z`} fill="#2E3656" />
    {Array.from({length: 6}).map((_, i) => {
      const x0 = -w / 2 + 120 + i * ((w - 240) / 6), pw = (w - 240) / 6 - 30;
      return (
        <g key={i}>
          <path d={rrectD(x0, -h + 180, pw, h - 300, 4)} fill="#6D80B4" opacity={0.9} />
          {[1, 2, 3].map((r) => <path key={r} d={`M ${x0} ${-h + 180 + r * (h - 300) / 4} l ${pw} 0`} stroke="#2A2E48" strokeWidth={6} />)}
          <path d={`M ${x0 + pw / 2} ${-h + 180} l 0 ${h - 300}`} stroke="#2A2E48" strokeWidth={6} />
          <path d={rrectD(x0, -h + 180, pw, h - 300, 4)} fill="none" stroke="#3A2C34" strokeWidth={14} />
        </g>
      );
    })}
    <path d={rrectD(-w / 2, -120, w, 120, 0)} fill="#3A2C34" />
  </g>
);
export const LowTable: React.FC = () => (
  <g>
    <path d={rrectD(-200, -90, 400, 26, 6)} fill={WOOD.md} />
    <path d={rrectD(-200, -90, 400, 8, 4)} fill={WOOD.lt} opacity={0.6} />
    {[-170, 170].map((x) => <path key={x} d={rrectD(x - 12, -66, 24, 66, 4)} fill={WOOD.dk} />)}
  </g>
);
// the hearth corner with the cooking pot hanging over embers (origin = floor)
export const Hearth: React.FC<{t: number; pot?: boolean}> = ({t, pot = true}) => (
  <g>
    <path d={rrectD(-150, -40, 300, 40, 8)} fill={STONE.dk} />
    <g transform="translate(0 -40)"><Flames t={t} s={0.55} /></g>
    <path d="M -130 -40 L -130 -420 L 130 -420 L 130 -40" stroke={WOOD.dk} strokeWidth={14} fill="none" />
    <path d="M 0 -420 L 0 -250" stroke={IRON.dk} strokeWidth={5} />
    {pot ? <g transform="translate(0 -170) rotate(180) scale(0.7)"><CookPot /></g> : null}
  </g>
);
export const Knife: React.FC = () => (
  <g>
    <path d={rrectD(-40, -6, 46, 12, 5)} fill={WOOD.dk} />
    <path d="M 6 -6 L 90 -3 Q 104 0 90 5 L 6 6 Z" fill={ARM.steelLt} />
    <path d="M 6 2 L 92 2" stroke={ARM.steelDk} strokeWidth={2} />
  </g>
);

// ---------- forge: stone hearth with fire, bellows, anvil. origin = floor centre ----------
export const Forge: React.FC<{t: number; pump?: number}> = ({t, pump = 0}) => (
  <g>
    <path d={rrectD(-260, -260, 520, 260, 14)} fill={STONE.dk} />
    <path d={rrectD(-260, -260, 520, 30, 10)} fill={STONE.lt} />
    <path d={ellipseD(0, -262, 180, 30)} fill="#5A1E14" />
    <g transform="translate(0 -262)"><Flames t={t} s={1.6} /></g>
    {/* smoke hood: wide mouth over the fire, brick flue above, on two posts */}
    {[-214, 190].map((x) => <path key={x} d={rrectD(x, -400, 24, 150, 4)} fill={WOOD.dk} />)}
    <path d="M -230 -392 L 230 -392 L 92 -540 L 84 -760 L -84 -760 L -92 -540 Z" fill="#8C6A5C" />
    <path d="M 60 -392 L 230 -392 L 92 -540 L 84 -760 L 40 -760 L 44 -540 Z" fill="#5E4448" opacity={0.45} />
    <path d="M -186 -440 L 186 -440 M -140 -490 L 140 -490 M -90 -545 L 90 -545 M -88 -600 L 88 -600 M -86 -655 L 86 -655 M -84 -710 L 84 -710" stroke="#5E4448" strokeWidth={5} opacity={0.7} />
    <path d="M -60 -440 l 0 48 M 50 -440 l 0 48 M -100 -440 l -40 48 M 0 -490 l 0 50 M 90 -490 l 30 50 M -40 -545 l 0 55 M -30 -600 l 0 55 M 30 -655 l 0 55 M -20 -710 l 0 55" stroke="#5E4448" strokeWidth={5} opacity={0.55} />
    <path d={rrectD(-240, -404, 480, 22, 6)} fill={STONE.dk} />
    <path d={rrectD(-98, -778, 196, 24, 6)} fill={STONE.dk} />
    <g transform={`translate(-330 -140)`}>
      <path d={`M -110 ${-50 - 30 * pump} L 110 -10 L 110 10 L -110 ${50 + 30 * pump} Q -150 0 -110 ${-50 - 30 * pump} Z`} fill="#7A4A2E" />
      <path d="M 110 0 L 160 0" stroke={IRON.dk} strokeWidth={16} />
      <path d={`M -110 ${-50 - 30 * pump} L -190 ${-110 - 40 * pump}`} stroke={WOOD.dk} strokeWidth={12} strokeLinecap="round" />
    </g>
  </g>
);
export const Anvil: React.FC = () => (
  <g>
    <path d="M -60 0 L -40 -80 L 40 -80 L 60 0 Z" fill={IRON.dk} />
    <path d="M -110 -80 L 120 -80 Q 160 -100 120 -120 L -90 -120 Q -130 -110 -110 -80 Z" fill={IRON.md} />
    <path d="M -90 -116 L 118 -116" stroke={IRON.lt} strokeWidth={5} />
  </g>
);
export const Hammer: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d={rrectD(-5, -110, 10, 120, 4)} fill={WOOD.md} />
    <path d={rrectD(-28, -136, 56, 30, 6)} fill={IRON.md} />
  </g>
);

// ---------- storehouse: dark wooden wall, a row of real armours on stands, each with one dent ----------
// a dressed armour stand. h = stand height, helmet 0 = horned kabuto, 1 = round helmet with a neck guard, 2 = tall eboshi;
// lace / plate colours by c; dent = where the single bullet dent sits on the cuirass (or null).
const STAND_C = [
  {lace: '#7A231F', plate: '#A3322B', lt: '#C9503F'},
  {lace: '#2E3656', plate: '#3A4A7A', lt: '#5A6CA0'},
  {lace: '#3E5A44', plate: '#4E7A5A', lt: '#6E9C78'},
  {lace: '#5A3A22', plate: '#2B2B33', lt: '#4A4A58'},
  {lace: '#6A4A8A', plate: '#8A3A3A', lt: '#B05A50'},
];
export const ArmourOnStand: React.FC<{dent?: [number, number] | null; c?: number; h?: number; helmet?: number}> = ({dent = [-40, -18], c = 0, h = 420, helmet = 0}) => {
  const C = STAND_C[c % STAND_C.length], top = -h, shellY = top + 120;
  return (
    <g>
      <path d={ellipseD(0, 4, 110, 14)} fill="#1E1626" opacity={0.3} />
      <path d={rrectD(-70, -16, 140, 18, 5)} fill={WOOD.dk} />
      <path d={rrectD(-8, top, 16, h, 4)} fill={WOOD.dk} />
      <path d={rrectD(-120, top - 20, 240, 16, 6)} fill={WOOD.dk} />
      {/* skirt (kusazuri): laced rows */}
      {[-1, 0, 1].map((k) => <g key={k}><path d={rrectD(k * 58 - 28, shellY + 104, 56, 96, 6)} fill={C.plate} />{[0, 1, 2].map((r) => <path key={r} d={rrectD(k * 58 - 28, shellY + 112 + r * 30, 56, 5, 2)} fill={C.lace} />)}</g>)}
      {/* shoulder guards (sode) */}
      {[-1, 1].map((k) => <g key={k} transform={`translate(${k * 112} ${top - 6}) rotate(${k * 6})`}><path d={rrectD(-30, 0, 60, 100, 10)} fill={C.plate} />{[0, 1, 2].map((r) => <path key={r} d={rrectD(-30, 18 + r * 26, 60, 5, 2)} fill={C.lace} />)}<path d={rrectD(-30, 0, 60, 12, 6)} fill={C.lt} /></g>)}
      <g transform={`translate(0 ${shellY}) scale(0.95)`}><RoundShell /></g>
      {dent ? (
        <g transform={`translate(${dent[0]} ${shellY + dent[1]})`}>
          <path d={ellipseD(0, 0, 15, 12)} fill={ARM.steelDk} />
          <path d="M -12 -4 Q -4 -13 8 -9" stroke={ARM.steelLt} strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d="M -14 6 Q 0 14 12 6" stroke={ARM.steelLine} strokeWidth={3} fill="none" opacity={0.7} />
          <path d={circleD(2, 1, 4)} fill="#5A6270" />
        </g>
      ) : null}
      {/* helmet on the top of the stand */}
      <g transform={`translate(0 ${top - 24})`}>
        {helmet === 0 ? <g><path d="M -64 0 Q -66 -74 0 -80 Q 66 -74 64 0 Z" fill={C.plate} /><path d="M -84 0 Q 0 -16 84 0 L 76 18 Q 0 6 -76 18 Z" fill={C.lace} /><path d="M -10 -76 Q -60 -130 -70 -170 Q -30 -120 0 -96 Q 30 -120 70 -170 Q 60 -130 10 -76 Z" fill={ARM.gold} /></g> : null}
        {helmet === 1 ? <g><path d="M -70 0 Q -70 -86 0 -90 Q 70 -86 70 0 Z" fill={ARM.steelDk} /><path d="M -40 -70 Q -20 -84 10 -82" stroke={ARM.steelLt} strokeWidth={8} fill="none" strokeLinecap="round" /><path d="M -96 0 L 96 0 L 84 34 L -84 34 Z" fill={C.plate} /><path d="M -90 16 L 90 16" stroke={C.lace} strokeWidth={5} /></g> : null}
        {helmet === 2 ? <g><path d="M -58 0 Q -60 -60 -30 -110 Q 0 -150 30 -112 Q 58 -60 58 0 Z" fill="#2B2B33" /><path d="M -74 0 Q 0 -14 74 0 L 68 16 Q 0 4 -68 16 Z" fill={C.plate} /><path d={circleD(0, -60, 12)} fill={ARM.gold} /></g> : null}
      </g>
    </g>
  );
};
export const StoreWall: React.FC<{w?: number}> = ({w = 4000}) => (
  <g>
    <path d={`M ${-w / 2} -1600 L ${w / 2} -1600 L ${w / 2} 0 L ${-w / 2} 0 Z`} fill="#3E2C2A" />
    {Array.from({length: Math.round(w / 160)}).map((_, i) => <path key={i} d={`M ${-w / 2 + i * 160} -1600 L ${-w / 2 + i * 160} 0`} stroke="#2E201E" strokeWidth={8} />)}
    {[-0.3, 0.1, 0.45].map((u) => <path key={u} d={`M ${u * w - 60} -1600 L ${u * w + 120} -1600 L ${u * w + 420} 0 L ${u * w + 160} 0 Z`} fill="#FFD9A0" opacity={0.09} />)}
  </g>
);
export const Coins: React.FC<{n: number}> = ({n}) => (
  <g>{Array.from({length: n}).map((_, i) => <path key={i} d={ellipseD((i % 3) * 14 - 14, -6 - Math.floor(i / 3) * 7, 14, 5)} fill="#E8B33A" stroke="#A87A1E" strokeWidth={2} />)}</g>
);
export const Purse: React.FC = () => <g><path d="M -22 0 Q -30 -36 0 -40 Q 30 -36 22 0 Z" fill="#8E5735" /><path d="M -12 -38 L 12 -38" stroke="#E8A33A" strokeWidth={4} /></g>;
export const TeaCup: React.FC = () => <path d="M -16 -26 L 16 -26 L 12 0 L -12 0 Z" fill="#E8DCC4" />;
export const Lantern: React.FC<{t: number}> = ({t}) => (
  <g><path d="M 0 -60 L 0 -40" stroke={WOOD.dk} strokeWidth={4} /><path d={ellipseD(0, 0, 34, 42)} fill="#E8833A" opacity={0.9 + 0.05 * sin(t * 7)} /><path d={ellipseD(0, 0, 60, 70)} fill="#FFB24A" opacity={0.12} /></g>
);
export const pointOn = (p: P, a: number): P => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
