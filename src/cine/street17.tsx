// Short #17: THE STREET. One continuous set, left to right (away from the tower = right):
//   TOWER LEG (x <= 140) > WORKSHOP (open front) > alley > GRAND HOTEL (half-wall lobby with its stair, the room upstairs
//   open like a doll's house) > POLICE STATION > MINISTRY (open counter) > RAILWAY PLATFORM.
// Every actor in the street stands on one plane, D_ACT. Fronts that the actors pass behind (the workshop's pillars, the
// hotel's half wall and floor slab) are at D_FRONT; solid facades behind the actors at D_FACADE; back walls at D_BACK.
// The workshop and the hotel's lobby and room are open: the camera moves in from the street without a cut.
import React from 'react';
import {P, circleD, ellipseD, rrectD} from '../flatgeo/style';
import {Prop16} from './scenes/kit16';
import {Building17, C17P, GreenLamp, HotelTable, RoomWall, T17, TableLamp} from './props17';
import {hash} from './physics';

export const D_ACT = 112, D_FRONT = 96, D_FACADE = 150, D_BACK = 330, D_STAIR = 114;
export const ST = {
  wsL: 700, wsR: 1600, // workshop
  press: 1230, // the press (its foot centre); Vik pulls its lever from PRESS_AT, then steps to the tray (TRAY_AT)
  screen: 1390, // the folding screen (clear of the press, inside the workshop's right pillar)
  alley: 1665, // the lamp in the alley
  hotL: 1730, hotR: 2950, doorL: [1750, 1890] as P, doorR: [2800, 2930] as P,
  stairFoot: 2000, stairTop: 2560, floorY: -950, sill: 320, ceilY: -1900,
  polL: 3050, polR: 3750, minL: 3850, minR: 4910, platL: 5050,
};
export const PRESS_AT = 859, TRAY_AT = 875, SCREEN_AT = 1390; // Vik's marks: lever in reach (shoulder 105 px from the knob), tray
// the stair: tread line height at x (0 at the foot, floorY at the top)
export const stairY = (x: number) => ST.floorY * Math.min(1, Math.max(0, (x - ST.stairFoot) / (ST.stairTop - ST.stairFoot)));

const STONE = C17P.stone, STONE_DK = C17P.stoneDk, STONE_LT = C17P.stoneLt;
// ---------------------------------------------------------------------------------------------------------------------
// THE WORKSHOP (a printer's): brick-red-free warm wood and plaster, shelves of paper, a hanging lamp; open front
// ---------------------------------------------------------------------------------------------------------------------
const WorkshopBack: React.FC = () => {
  const w = ST.wsR - ST.wsL;
  return (
    <g>
      <path d={rrectD(0, -800, w, 800, 0)} fill="#C9A982" />
      <path d={rrectD(0, -200, w, 200, 0)} fill="#A88660" />
      {/* shelves with paper reams and ink tins */}
      {[-620, -470].map((y) => <g key={y}><path d={rrectD(40, y, w - 300, 16, 2)} fill={C17P.woodDk} />{Array.from({length: 7}).map((_, i) => <path key={i} d={rrectD(60 + i * 46, y - 40 - 20 * hash(i, y), 38, 40 + 20 * hash(i, y), 2)} fill={i % 3 ? C17P.paper : '#3E4A5E'} />)}</g>)}
      {/* a small window on the back wall, a hanging clock */}
      <g transform={`translate(${w - 250} -560)`}><path d={rrectD(-90, -150, 180, 220, 6)} fill={C17P.woodDk} /><path d={rrectD(-76, -136, 152, 192, 4)} fill="#C8DCE6" /><path d="M 0 -136 L 0 56 M -76 -40 L 76 -40" stroke={C17P.woodDk} strokeWidth={8} /></g>
      <g transform="translate(520 -700)"><path d={circleD(0, 0, 44)} fill={C17P.cream} stroke={C17P.woodDk} strokeWidth={8} /><path d="M 0 0 L 0 -28 M 0 0 L 18 8" stroke={C17P.ink} strokeWidth={5} /></g>
      {/* the side door in the right wall (seen as a dark doorway) */}
      <path d={rrectD(w - 110, -560, 100, 560, 4)} fill="#3A2C24" />
    </g>
  );
};
// the front: two pillars, the lintel with its sign, the closed upper floor and the roof (drawn at D_FRONT)
const WorkshopFront: React.FC = () => {
  const w = ST.wsR - ST.wsL;
  return (
    <g>
      {[0, w].map((x) => <path key={x} d={rrectD(x - 30, -800, 60, 800, 0)} fill={STONE_DK} />)}
      <path d={rrectD(-40, -880, w + 80, 90, 0)} fill={C17P.woodDk} />
      <path d={rrectD(w * 0.25, -868, w * 0.5, 66, 6)} fill={C17P.cream} />
      {T17('PRINTER', 50, {x: w / 2, y: -818, c: C17P.woodDk, ls: 6})}
      <path d={rrectD(-40, -1600, w + 80, 720, 0)} fill={STONE} />
      {[0.25, 0.75].map((u) => <g key={u}><path d={rrectD(u * w - 60, -1460, 120, 230, 4)} fill={C17P.glassDk} /><path d={rrectD(u * w - 70, -1240, 140, 10, 2)} fill="#3A3E48" /></g>)}
      <path d={`M -60 -1600 L ${-10} -1800 L ${w + 10} -1800 L ${w + 60} -1600 Z`} fill={C17P.zinc} />
    </g>
  );
};
// the screw press, sized to Vik (1 m = 285 px): iron frame, the platen, the lever on its left column pointing at Vik
// (lever = 0 up .. 1 pulled down), the bed / tray at hip height. origin = the press's foot centre
export const PRESS_TRAY_Y = -250;
export const PRESS_LEVER_PIVOT: P = [-90, -430];
export const LEVER_L = 160;
export const leverEnd = (lever: number): P => { const a = ((35 - 65 * lever) * Math.PI) / 180; return [PRESS_LEVER_PIVOT[0] - Math.cos(a) * LEVER_L, PRESS_LEVER_PIVOT[1] - Math.sin(a) * LEVER_L]; };
export const PressBody: React.FC<{lever: number}> = ({lever}) => {
  const down = Math.max(0, Math.min(1, lever)) * 60;
  const e = leverEnd(lever);
  return (
    <g>
      <path d={rrectD(-130, -30, 260, 30, 6)} fill={C17P.ironDk} />
      {[-90, 90].map((x) => <path key={x} d={rrectD(x - 16, -520, 32, 490, 6)} fill={C17P.steelDk} />)}
      <path d={rrectD(-130, -560, 260, 46, 8)} fill={C17P.steelDk} />
      <path d={rrectD(-10, -520, 20, 120 + down, 4)} fill={C17P.brass} />
      <path d={rrectD(-74, -400 + down, 148, 30, 6)} fill="#4A4E58" />
      <path d={rrectD(-80, -300, 160, 22, 4)} fill={C17P.ironDk} />
      <path d={`M ${PRESS_LEVER_PIVOT[0]} ${PRESS_LEVER_PIVOT[1]} L ${e[0]} ${e[1]}`} stroke={C17P.steel} strokeWidth={13} strokeLinecap="round" />
      <path d={circleD(PRESS_LEVER_PIVOT[0], PRESS_LEVER_PIVOT[1], 14)} fill={C17P.brass} />
      <path d={circleD(e[0], e[1], 15)} fill={C17P.ironDk} />
    </g>
  );
};
// the tray the sheet comes out on (in front of the press, at hip height)
// the tray reaches out to the left of the press, toward where Vik stands (x -280 .. -40 from the press)
export const PressTray: React.FC = () => <g><path d={rrectD(-280, PRESS_TRAY_Y, 260, 16, 4)} fill={C17P.wood} /><path d={rrectD(-270, PRESS_TRAY_Y + 16, 14, -PRESS_TRAY_Y - 16, 3)} fill={C17P.woodDk} /></g>;
// a three-panel folding screen (origin = its foot centre); h = 440. Clothes draped over it are drawn by the scene.
export const SCREEN_H = 440, SCREEN_W = 240;
export const FoldScreen: React.FC = () => (
  <g>
    {[-1, 0, 1].map((i) => <g key={i}><path d={rrectD(i * 80 - 40, -SCREEN_H, 80, SCREEN_H - 20, 10)} fill={i ? '#7E6A86' : '#8E7A96'} /><path d={rrectD(i * 80 - 31, -SCREEN_H + 14, 62, SCREEN_H - 48, 8)} fill="none" stroke={C17P.brassDk} strokeWidth={4} /><path d={`M ${i * 80 - 16} -300 q 16 -50 32 0 q -16 34 -32 0`} fill="#B6A2BE" opacity={0.6} /></g>)}
    {[-120, -40, 40, 120].map((x) => <path key={x} d={rrectD(x - 5, -SCREEN_H, 10, SCREEN_H, 4)} fill={C17P.woodDk} />)}
  </g>
);
// a coat stand behind the screen: the official's homburg and cane wait on it (drawn while they are there)
// the stand's hat (a homburg) hangs at (STAND_HAT) from the stand's foot; Vik can reach it from behind the screen
export const STAND_HAT: [number, number] = [-42, -528];
export const Homburg: React.FC = () => <g><path d="M -40 10 Q 0 -6 40 10 L 30 -32 Q 0 -44 -30 -32 Z" fill="#D8D2C4" /><path d="M -44 10 L 44 10" stroke="#B8B0A0" strokeWidth={8} /></g>;
export const CoatStand: React.FC<{hat?: boolean; cane?: boolean}> = ({hat = true, cane = true}) => (
  <g>
    <path d={rrectD(-8, -540, 16, 540, 6)} fill={C17P.woodDk} /><path d={ellipseD(0, -4, 70, 12)} fill={C17P.woodDk} />
    <path d="M -50 -520 Q 0 -500 50 -520" stroke={C17P.woodDk} strokeWidth={8} fill="none" />
    {hat ? <g transform="translate(-42 -528)"><path d="M -40 10 Q 0 -6 40 10 L 30 -32 Q 0 -44 -30 -32 Z" fill="#D8D2C4" /><path d="M -44 10 L 44 10" stroke="#B8B0A0" strokeWidth={8} /></g> : null}
    {cane ? <g transform="translate(46 -380) rotate(6)"><path d={rrectD(-4, 0, 8, 380, 4)} fill="#22222A" /><path d="M -2 0 q 0 -28 -26 -24" stroke="#C9CED6" strokeWidth={9} fill="none" strokeLinecap="round" /></g> : null}
  </g>
);
// ---------------------------------------------------------------------------------------------------------------------
// THE GRAND HOTEL: lobby (half wall in front, stair at the back), the room upstairs open to the street
// ---------------------------------------------------------------------------------------------------------------------
const HotelBack: React.FC<{room?: React.ReactNode}> = ({room}) => {
  const w = ST.hotR - ST.hotL;
  return (
    <g>
      {/* lobby: cream marble, brass lamps, a reception desk at the left */}
      <path d={rrectD(0, ST.floorY, w, -ST.floorY, 0)} fill="#E6D8BE" />
      {Array.from({length: 8}).map((_, i) => <path key={i} d={rrectD(60 + i * 150, -760, 90, 380, 6)} fill="#D8C8AA" />)}
      {[300, 900].map((x) => <g key={x} transform={`translate(${x} -640)`}><path d={rrectD(-6, -40, 12, 40, 3)} fill={C17P.brassDk} /><path d="M -30 0 L 30 0 L 18 40 L -18 40 Z" fill="#F6E2A8" /></g>)}
      {/* the room upstairs: deep green walls (scene 3's wall), picture rail */}
      <g transform={`translate(${w / 2} ${ST.floorY})`}><g transform={`scale(${w / 6000} ${(-ST.ceilY + ST.floorY) / 2200})`}><RoomWall w={6000} h={2200} /></g></g>
      {room}
    </g>
  );
};
// the stair: a wooden stringer with treads, a brass banister (drawn at D_STAIR, actors climb on stairY)
export const HotelStair: React.FC = () => {
  const n = 12, x0 = ST.stairFoot, x1 = ST.stairTop;
  const pts = Array.from({length: n + 1}).map((_, i) => [x0 + ((x1 - x0) * i) / n, (ST.floorY * i) / n] as P);
  return (
    <g>
      <path d={`M ${x0 - 30} 0 ${pts.map(([x, y]) => `L ${x} ${y}`).join(' ')} L ${x1 + 40} ${ST.floorY} L ${x1 + 40} ${ST.floorY + 80} L ${x0 + 80} 0 Z`} fill={C17P.wood} />
      <path d={pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x} ${y}`).join(' ')} stroke={C17P.woodLt} strokeWidth={10} fill="none" />
      {pts.slice(0, -1).map(([x, y], i) => <path key={i} d={rrectD(x - 4, y - 6, (x1 - x0) / n + 8, 10, 3)} fill={C17P.woodDk} />)}
      <path d={pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x} ${Math.max(y - 330, ST.floorY - 150)}`).join(' ')} stroke={C17P.brass} strokeWidth={12} fill="none" />
      {pts.filter((_, i) => i % 2 === 0).map(([x, y], i) => <path key={i} d={`M ${x} ${y} L ${x} ${Math.max(y - 330, ST.floorY - 150)}`} stroke={C17P.brassDk} strokeWidth={6} />)}
    </g>
  );
};
// the front pieces actors pass behind: the half wall with two door gaps, the pillars, the floor slab of the room (with
// its stairwell), and the crown with the hotel's name
const HotelFront: React.FC = () => {
  const L = ST.hotL, w = ST.hotR - ST.hotL, dl = ST.doorL[0] - L, dlr = ST.doorL[1] - L;
  return (
    <g>
      {/* the entrance: a brass frame under a green canopy with the name */}
      <path d={rrectD(dl - 14, -640, 18, 640, 4)} fill={C17P.brassDk} /><path d={rrectD(dlr - 4, -640, 18, 640, 4)} fill={C17P.brassDk} />
      <path d={rrectD(dl - 20, -660, dlr - dl + 40, 30, 4)} fill={C17P.brass} />
      <path d={`M ${dl - 60} -720 L ${dlr + 60} -720 L ${dlr + 80} -640 L ${dl - 80} -640 Z`} fill={C17P.greenDk} />
      <path d={rrectD(dl - 80, -646, dlr - dl + 160, 12, 3)} fill={C17P.brass} />
      {T17('GRAND HOTEL', 34, {x: (dl + dlr) / 2, y: -668, c: C17P.brass, ls: 4})}
      {/* pillars */}
      {[0, w].map((x) => <path key={x} d={rrectD(x - 40, ST.ceilY, 80, -ST.ceilY, 0)} fill={STONE} />)}
      {/* the room's floor slab, with the stairwell open over the stair's top */}
      <path d={rrectD(-40, ST.floorY - 10, ST.stairTop - 110 - L + 40, 70, 0)} fill={STONE} />
      <path d={rrectD(ST.stairTop + 60 - L, ST.floorY - 10, w - (ST.stairTop + 60 - L) + 40, 70, 0)} fill={STONE} />
      <path d={rrectD(-40, ST.floorY - 14, w + 80, 12, 0)} fill={STONE_LT} />
      {/* the room's front balustrade, low, so heads and hands read above it */}
      <path d={rrectD(-40, ST.floorY - 150, w + 80, 12, 4)} fill={C17P.brass} />
      {Array.from({length: Math.floor(w / 60)}).map((_, i) => <path key={i} d={rrectD(i * 60 + 20, ST.floorY - 140, 8, 130, 3)} fill={C17P.brassDk} />)}
      {/* the crown */}
      <path d={rrectD(-60, ST.ceilY - 120, w + 120, 130, 0)} fill={STONE} />
      {[0, 1, 2].map((i) => <path key={i} d={rrectD(w * 0.25 + i * 40, ST.ceilY - 200 - i * 60, w * 0.5 - i * 80, 70, 0)} fill={i % 2 ? STONE_DK : STONE_LT} />)}
      {T17('GRAND HOTEL', 78, {x: w / 2, y: ST.ceilY - 36, c: C17P.brassDk, ls: 10})}
    </g>
  );
};
// the panelled wall along the stair (in front of whoever climbs it): its top edge runs SILL above the treads, so heads and
// shoulders show while legs stay hidden. Drawn in world x (origin x = 0)
export const D_STAIRWALL = 113; // between the lobby floor (actors at <= 112: they pass in front) and the stair (114: its climber is behind it)
const StairWall: React.FC = () => {
  const x0 = ST.stairFoot, x1 = ST.stairTop + 40, n = 16;
  const pts = Array.from({length: n + 1}).map((_, i) => { const x = x0 + ((x1 - x0) * i) / n; return [x, stairY(x)] as P; });
  const top = pts.map(([x, y]) => [x, Math.max(y - ST.sill, ST.floorY - 150)] as P), bot = pts.map(([x, y]) => [x, Math.min(0, y + 60)] as P).reverse(); // never below the lobby floor
  return (
    <g>
      {/* a panelled band along the stair: SILL above the treads (hides the climbers' legs), down to the stringer */}
      <path d={`M ${x0} 0 ${top.map(([x, y]) => `L ${x} ${y}`).join(' ')} ${bot.map(([x, y]) => `L ${x} ${y}`).join(' ')} Z`} fill="#CDBB98" />
      <path d={top.map(([x, y], i) => `${i ? 'L' : 'M'} ${x} ${y}`).join(' ')} stroke={C17P.woodDk} strokeWidth={18} fill="none" />
      <path d={pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x} ${Math.min(0, y + 60)}`).join(' ')} stroke={C17P.woodDk} strokeWidth={12} fill="none" />
      {Array.from({length: 6}).map((_, i) => { const xa = x0 + 40 + i * 95, xb = xa + 70; return <path key={i} d={`M ${xa} ${stairY(xa) - ST.sill + 50} L ${xb} ${stairY(xb) - ST.sill + 50} L ${xb} ${stairY(xb) + 10} L ${xa} ${stairY(xa) + 10} Z`} fill="none" stroke="#B8A47E" strokeWidth={8} />; })}
    </g>
  );
};
// the lobby's furniture (world x, floor 0): the reception desk with its bell and key board, a palm, a luggage trolley and a
// rug under the stair, two armchairs
const LobbyProps: React.FC = () => (
  <g>
    <g transform={`translate(${ST.doorL[1] + 330} 0)`}>
      <path d={rrectD(-160, -540, 320, 30, 4)} fill={C17P.woodDk} />{Array.from({length: 12}).map((_, i) => <path key={i} d={circleD(-130 + (i % 6) * 52, -480 + Math.floor(i / 6) * 50, 9)} fill={C17P.brass} />)}
    </g>
    <g transform={`translate(${ST.stairFoot + 300} 0)`}><path d={ellipseD(0, 0, 260, 26)} fill="#8E3E34" opacity={0.85} /><path d={ellipseD(0, 0, 220, 18)} fill="none" stroke={C17P.brass} strokeWidth={6} opacity={0.7} /></g>
    {/* luggage trolley under the stair */}
    <g transform={`translate(${ST.stairFoot + 420} 0)`}><path d={rrectD(-90, -30, 180, 14, 3)} fill={C17P.brass} /><path d="M -80 -16 L -80 -220 M 80 -16 L 80 -220 M -80 -220 L 80 -220" stroke={C17P.brass} strokeWidth={8} fill="none" />{[-60, 60].map((x) => <path key={x} d={circleD(x, -8, 14)} fill="#2E2E36" />)}<path d={rrectD(-70, -110, 120, 80, 8)} fill="#8E6A4A" /><path d={rrectD(-50, -170, 90, 60, 8)} fill="#5E6E8E" /></g>
    {/* a potted palm */}
    <g transform={`translate(${ST.stairFoot - 70} 0)`}><path d="M -40 0 L -50 -110 L 50 -110 L 40 0 Z" fill="#8E5E3E" />{[-60, -25, 10, 45, 80].map((a, i) => <path key={i} d={`M 0 -110 Q ${a * 2.2} ${-260 - (i % 2) * 40} ${a * 3.4} ${-200 - (i % 3) * 30}`} stroke="#3E6E4A" strokeWidth={18} fill="none" strokeLinecap="round" />)}</g>
  </g>
);
// the room upstairs: the long table (its baize top), the lamp, two chairs (world x, floor at ST.floorY)
export const ROOM_TABLE = {x: 2250, d: 104, w: 760};
// ---------------------------------------------------------------------------------------------------------------------
// POLICE STATION, MINISTRY, PLATFORM (solid facades behind the actors)
// ---------------------------------------------------------------------------------------------------------------------
const Police: React.FC = () => {
  const w = ST.polR - ST.polL;
  return (
    <g>
      <path d={rrectD(0, -1700, w, 1700, 0)} fill="#D8CDB6" />
      <path d={rrectD(0, -240, w, 240, 0)} fill="#BCAF96" />
      <path d={rrectD(w / 2 - 120, -620, 240, 620, 6)} fill="#2E3A5A" />
      <path d={rrectD(w / 2 - 110, -610, 110, 610, 4)} fill="#3E4C70" /><path d={rrectD(w / 2 + 2, -610, 108, 610, 4)} fill="#3E4C70" />
      <path d={circleD(w / 2 - 20, -300, 8)} fill={C17P.brass} /><path d={circleD(w / 2 + 20, -300, 8)} fill={C17P.brass} />
      <path d={rrectD(w / 2 - 190, -780, 380, 100, 8)} fill="#2E3A5A" />
      {T17('POLICE', 64, {x: w / 2, y: -708, c: C17P.cream, ls: 8})}
      <g transform={`translate(${w / 2} -880)`}><path d={circleD(0, 0, 40)} fill="#5E7EC0" /><path d={rrectD(-6, 30, 12, 60, 3)} fill="#2E3A5A" /></g>
      {[0.15, 0.85].map((u) => [0, 1].map((f) => <path key={`${u}${f}`} d={rrectD(u * w - 70, -1500 + f * 380, 140, 240, 4)} fill={C17P.glassDk} />))}
      <path d={`M -20 -1700 L 40 -1900 L ${w - 40} -1900 L ${w + 20} -1700 Z`} fill={C17P.zinc} />
    </g>
  );
};
const Ministry: React.FC = () => {
  const w = ST.minR - ST.minL;
  return (
    <g>
      <path d={rrectD(0, -1900, w, 1900, 0)} fill={STONE_LT} />
      <path d={`M -40 -1900 L ${w / 2} -2160 L ${w + 40} -1900 Z`} fill={STONE} />
      <path d={rrectD(-40, -1920, w + 80, 40, 0)} fill={STONE_DK} />
      {Array.from({length: 6}).map((_, i) => <path key={i} d={rrectD(80 + (i * (w - 160)) / 5 - 34, -1860, 68, 1660, 6)} fill={STONE} />)}
      <path d={rrectD(-40, -200, w + 80, 200, 0)} fill={STONE_DK} />
      {[0, 1, 2].map((i) => <path key={i} d={rrectD(-40 - i * 20, -i * 60 - 60, w + 80 + i * 40, 60, 0)} fill={i % 2 ? STONE : STONE_DK} />)}
      <path d={rrectD(w * 0.3, -1820, w * 0.4, 90, 6)} fill={C17P.cream} />
      {T17('MINISTRY', 64, {x: w / 2, y: -1754, c: '#3E4E6E', ls: 10})}
    </g>
  );
};
const Platform: React.FC = () => (
  <g>
    <path d={rrectD(0, -1500, 3000, 70, 0)} fill="#6E7682" />
    {Array.from({length: 5}).map((_, i) => <path key={i} d={rrectD(i * 700 + 40, -1430, 36, 1430, 4)} fill="#7E8692" />)}
    <path d={rrectD(200, -1180, 300, 90, 6)} fill="#2E5240" />
    {T17('TRAINS', 52, {x: 350, y: -1120, c: C17P.cream, ls: 6})}
  </g>
);
// ---------------------------------------------------------------------------------------------------------------------
// the whole street as Z children (a plain function so Z sees each depth). `room` = what stands in the hotel room
// (drawn on the back wall plane), `ws` = what the workshop holds that the scene animates (press lever, screen state)
// ---------------------------------------------------------------------------------------------------------------------
export const street = (o: {id: string; lever?: number; screenStand?: {hat: boolean; cane: boolean}; lit?: number; table?: boolean}) => {
  const {id, lever = 0, screenStand = {hat: true, cane: true}, table = true} = o;
  return (
    <>
      {/* far side: apartment blocks across the river of roofs behind */}
      <Prop16 x={ST.wsL + 2400} d={900} name={`blk-${id}`} lit={false}><Building17 w={1600} h={1700} seed={3} /></Prop16>
      {/* the workshop */}
      <Prop16 x={ST.wsL} d={D_BACK} name={`wsb-${id}`} lit={false}><WorkshopBack /></Prop16>
      <Prop16 x={ST.wsL} d={D_FRONT} name={`wsf-${id}`} lit={false}><WorkshopFront /></Prop16>
      <Prop16 x={ST.press} d={D_ACT + 4} name={`press-${id}`}><PressBody lever={lever} /></Prop16>
      <Prop16 x={ST.press} d={D_ACT - 8} name={`tray-${id}`}><PressTray /></Prop16>
      <Prop16 x={ST.screen + 70} d={D_ACT + 6} name={`stand-${id}`}><CoatStand hat={screenStand.hat} cane={screenStand.cane} /></Prop16>
      <Prop16 x={ST.screen} d={D_ACT - 14} name={`screen-${id}`}><FoldScreen /></Prop16>
      {/* the alley */}
      <Prop16 x={ST.alley} d={D_ACT + 40} name={`alamp-${id}`}><GreenLamp /></Prop16>
      <Prop16 x={ST.alley} d={D_BACK + 200} name={`aback-${id}`} lit={false}><path d={rrectD(-120, -1800, 240, 1800, 0)} fill="#B8AC94" /></Prop16>
      {/* the hotel */}
      <Prop16 x={ST.hotL} d={D_BACK} name={`hb-${id}`} lit={false}><HotelBack /></Prop16>
      <Prop16 x={0} d={D_STAIR} name={`stair-${id}`}><HotelStair /></Prop16>
      <Prop16 x={0} d={D_BACK - 20} name={`lobby-${id}`}><LobbyProps /></Prop16>
      <Prop16 x={ST.hotL} d={D_FRONT} name={`hf-${id}`} lit={false}><HotelFront /></Prop16>
      <Prop16 x={0} d={D_STAIRWALL} name={`sw-${id}`} lit={false}><StairWall /></Prop16>
      {table ? <Prop16 x={ROOM_TABLE.x} y={ST.floorY} d={ROOM_TABLE.d} name={`rt-${id}`}><g transform="scale(0.62)"><HotelTable w={ROOM_TABLE.w / 0.62} /></g><g transform="translate(260 -190) scale(0.6)"><TableLamp /></g></Prop16> : null}
      {/* police, ministry, platform */}
      <Prop16 x={ST.polL} d={D_FACADE} name={`pol-${id}`} lit={false}><Police /></Prop16>
      <Prop16 x={ST.minL} d={D_FACADE} name={`min-${id}`} lit={false}><Ministry /></Prop16>
      <Prop16 x={ST.platL} d={D_FACADE} name={`plat-${id}`} lit={false}><Platform /></Prop16>
      <Prop16 x={ST.polR + 60} d={D_ACT + 30} name={`plamp-${id}`}><GreenLamp /></Prop16>
    </>
  );
};
export const _st17 = {ellipseD};
