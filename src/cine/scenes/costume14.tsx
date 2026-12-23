// Short #14 helpers shared by the scene and the costume sheet: dressing a Puppet (rig v2) as the samurai / knight,
// and the two-hand grip (one anchor on the handle, both hands `grip`, hands drawn over the handle).
import React, {useContext} from 'react';
import {GusSideCtx, isSide} from '../../flatgeo/GusSide';
import {Arm, HAND2_R, Pose, Puppet, SPEC, armGeom2} from '../../flatgeo/Rig';
import {P, Who} from '../../flatgeo/style';
import {ARM, KATANA, KSWORD, Katana, KnightArms, KnightHelmet, KnightHelmetSide, KnightVestSide, KnightSword, KnightVest, SamuraiArms, SamuraiVest, gripPoints} from '../props14';

export type Look = 'samurai' | 'knight' | 'gus' | 'vik-in-plate' | 'nik' | 'vik';
export type Blade = {kind: 'katana' | 'ksword'; c: P; a: number}; // grip centre (body/spine space) and angle (deg, 0 = up)

// IK targets (wrists) that put both hands on the handle; returns the two arms (screen-left / screen-right)
export const twoHand = (who: Who, turn: number, b: Blade, shrug = 0): {armL: Arm; armR: Arm} => {
  const g = gripPoints(b.c, b.a, b.kind === 'katana' ? KATANA.grip : KSWORD.grip);
  // the near hand (screen side toward the blade's tip) takes the top of the grip
  const leftTop = Math.sin(turn) < 0;
  // both elbows bend down and a little back from the facing direction: a held grip moves in front of the body, so this
  // pole stays roughly square to the arm and the elbow never swaps sides mid-move
  const fwd = Math.sin(turn) >= 0 ? 1 : -1;
  const pole: P = [fwd * 0.15, 1];
  // the PALM must close on the handle, not the wrist: solve the arm, step the wrist back along the real forearm, repeat
  const reach = HAND2_R[who] * 1.15;
  const wrist = (side: -1 | 1, p: P): P => {
    let w: P = p;
    for (let k = 0; k < 24; k++) {
      const {d2} = armGeom2(who, turn, side, {target: w, pole}, shrug);
      w = [w[0] + (p[0] - d2[0] * reach - w[0]) * 0.55, w[1] + (p[1] - d2[1] * reach - w[1]) * 0.55];
    }
    return w;
  };
  return {
    armL: {target: wrist(-1, leftTop ? g.top : g.bottom), hand: 'fist', hand2: 'grip', pole},
    armR: {target: wrist(1, leftTop ? g.bottom : g.top), hand: 'fist', hand2: 'grip', pole},
  };
};

export const Dressed: React.FC<{look: Look; pose: Pose; blade?: Blade | null; shadow?: boolean; tight?: number; headwear?: React.ReactNode}> = ({look, pose, blade, shadow = false, tight = 0, headwear}) => {
  const who: Who = look === 'samurai' || look === 'vik-in-plate' || look === 'vik' ? 'vik' : look === 'nik' ? 'nik' : 'gus';
  const side = useContext(GusSideCtx) && isSide(pose.turn ?? 0);
  const sword = blade ? <g transform={`translate(${blade.c[0]} ${blade.c[1]}) rotate(${blade.a})`}>{blade.kind === 'katana' ? <Katana /> : <KnightSword />}</g> : null;
  const vest = look === 'samurai' ? <SamuraiVest pose={pose} /> : look === 'knight' ? (side ? <KnightVestSide pose={pose} /> : <KnightVest pose={pose} />) : look === 'vik-in-plate' ? <KnightVest pose={pose} who="vik" tight={tight} /> : null;
  const over = look === 'samurai' ? <SamuraiArms pose={pose} /> : look === 'knight' ? <KnightArms pose={pose} /> : look === 'vik-in-plate' ? <KnightArms pose={pose} who="vik" /> : null;
  const helm = headwear ?? (look === 'knight' ? (side ? <g transform={Math.sin(pose.turn ?? 0) < 0 ? 'scale(-1 1)' : undefined}><KnightHelmetSide /></g> : <KnightHelmet />) : look === 'vik-in-plate' ? <KnightHelmet who="vik" low={1} /> : null);
  return <Puppet who={who} pose={pose} rig="v2" shadow={shadow} shawl={who === 'gus'} cuff={who === 'vik' ? 0.6 : 1} vest={vest} over={over} torsoC={look === 'samurai' ? ARM.redDk : undefined} mid={sword} headwear={helm} />;
};
