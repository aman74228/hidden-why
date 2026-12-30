---
name: vvg-director
description: Storyteller format, constant cast, acting, arm/hand and camera standard for every Vik vs Gus Short. Read before writing a brief or script, posing a character, planning a camera move, or running self-QA. Wins over WHATIF.md, briefs and any installed skill where they conflict.
---

# Vik vs Gus: director's standard (Dec 22 2026)

## Why this exists
- **Early leak.** Pyramids lost 27% of the viewers it had at 3 s by 11 s; Iron Pillar lost 26%.
- **Late cliff.** Pyramids lost 30% of its remaining viewers between 34 s and 38 s, on a still shot after the argument was already won.
- **Dec 22, #14 first cut:** 14 separate lines, 3 voices, 15 cuts in 38 s. Aman: "every line is a cut", nothing is explained, no flow. The reference he likes ("He Poured Ants on His Orange Trees") has one narrator, ~274 words in 76 s, no pauses, about 6 hard cuts, one hero, and explains why.

# PART 1: STORY (storyteller format, since Dec 22 2026; replaces the 75-90 word, one-contest format)

**Every Short is one tale told by one storyteller, like a Panchatantra story.** Characters never speak. They act, silently and clearly.

## The cast is constant in every tale
- **Vik**: the hero. Proud, stubborn, sure of himself. He wants something, gets laughed at, learns.
- **Gus**: the calm one who already has the answer (a stranger, a craftsman, a neighbour). He never explains.
- **Nik**: the small boy with one little action that matters.
- They change jobs and costumes, never faces, builds or natures. The narrator names each one when he first appears, with a job: "a samurai named Vik", "a stranger named Gus", "little Nik, the smith's boy".

## Shape (75-95 s, 200-235 words)
| Beat | About | Job |
|---|---|---|
| 1. Strange act | 0-10 s | The hero does something that looks mad. The viewer asks "why?" Hide the result. |
| 2. "You see…" | 10-25 s | Go back: who he is, what he wants, what arrives to upset it. |
| 3. Failure | 25-33 s | He tries his way and loses, funny and visible. |
| 4. He sees why | 33-47 s | The real explanation, shown with objects in his hands. |
| 5. He changes | 47-55 s | It costs him something, and people laugh at him. |
| 6. The test | 55-70 s | The opening scene again, now understood. This time we see the result. |
| 7. The truth | 70-84 s | What real people did, and why it worked. |
| 8. Echo | 84-95 s | Those who laughed now do the same mad act. The last words repeat the first line's words, so it loops. |

## Script rules
- Read it aloud as one breath of story. Sentences link with **so, but, until, then, because**. If two sentences can swap places, the story is broken.
- Plain words a ten-year-old knows. Long and short sentences mixed. No slogans, no lists of facts, no jokes that stop the story.
- Every event causes the next. Every object that matters is seen before it is needed.
- Explain **why** once, properly, with one everyday comparison.
- Invented people are fine, but the turning point and the "truth" beat must be real, with a source. The narrator marks the real part ("Real samurai armour was…").
- Something must be at risk until beat 6, and it must cost the hero something.

## Story gate (all must pass before the VO is made)
1. Say the story in three sentences. Does each one cause the next?
2. After the first sentence, is there one question everyone would ask? Is it answered only in beat 6?
3. Could someone who has watched explain the "why" to a friend?
4. Does the last sentence echo the first?
5. Muted: can you follow who wants what?

## Voice
One continuous take for the whole script, never line by line. Warm storyteller, amused, close to the mic, moving forward all the time. No gap over 0.25 s except one held beat after the test. Never stretched or sped up.

## Scenes, not shots
- **7-9 scenes for the whole Short, at most 8 hard cuts.** A scene lasts 6-14 s and covers a whole paragraph.
- Inside a scene the camera travels and people keep acting. Something new enters, turns or changes every 2-3 s, without a cut.
- **Never cut because a new sentence starts.** Move between places by a hand-over: smoke, a door, a flame that becomes another flame, following someone out of one place into the next, a shape that matches.
- Start each picture 3-5 frames BEFORE its words, so the eye leads the ear.
- Every noun and verb the narrator says is on screen at that moment.

# PART 2: ACTING AND PHYSICS

## Always use rig v2
`<Puppet rig="v2" …>`: real elbows and knees, hands that continue the forearm, no elbow pops. v1 stays only for old Shorts.
- Move hands with `arcReach(shoulder2(who, turn, side), from, to, eased)`. Never lerp a hand target in a straight line.
- Add `wr` from `wristDrag(...)` so the hand trails and settles. It is a relative angle, so mirror the sign for the left arm.
- Hands: `relaxed` by default, `open` for shock, `point`, `fist`, `grip` on anything held, `pinch` for small things. Change shape during the fast part of a move, never on a hold.
- Hands stay in clear space or on contrasting clothes. A hand over a face disappears (same skin colour).
- A target further than arm length × 1.08 is a posing error: move the body, not the hand.
- Holding a prop: prop and hand share one anchor point, the hand is drawn over the prop, both hands sit on a two-hand prop.

## Every action has five parts
1. **Eyes** go first (2-3 frames), then head, then body.
2. **Anticipation**: 4-6 frames the opposite way; hips dip with `pelvis`.
3. **Action**: 5-9 frames, on an arc, hips lead, hand arrives last.
4. **Overshoot**: past the pose by about 8%.
5. **Settle**: 8-12 frames; tie, hair and hem finish last (springs).

## Weight
- `foot` targets plant both feet. The hips move over them; the feet never slide.
- Weight sits on one leg. No symmetric poses except a scare.
- Heavy = slow start, big lean, late stop. Light = fast start, quick stop. Pulling: hips go back and down before the arms.
- Landings: squash 3 frames, recover 6, plus dust and `impact()`.
- Use key poses (`Key[]` + `channel()` as in vik08.ts), not `Math.sin(t)`, for acting. Sine is allowed only for breathing and wind.
- In crowds, offset timing by 2-6 frames and vary 3+ poses. No clones moving in step.
- No character is frozen: a listener reacts within 8 frames of a hit or a line.

# PART 2B: PHYSICS, SMOKE, GUNS, SIDE VIEWS (use the kit, never hand-roll these)
All of it is in `src/cine/physics.tsx`; working examples are scenes 1, 5, 6 and 8 of `Story14.tsx`.

**Physics**
- A hit starts from REST. `kick(k)` for recoil, `pendulum(k)` for anything hanging. Never start a swing at full tilt.
- The force goes away from the blow, and travels through the body with 1-2 frames of delay per part: gun → shoulder → spine → hips → back foot. The back foot slides once, kicks up dust and stays there.
- Falling = `fall()`, thrown = `toss()`. Gravity speeds up; never `EASE.inOut` on anything in the air. A person hit from above dips at the knees and pops back up.
- Broken things fly away from the force, bounce and stay on the ground. Never a neat ring, never pieces that vanish. Part of the object is left standing.
- A hanging thing has three motions: the cords swing, the object trails behind them, the post shudders.
- An object is always held, standing, hanging or falling. If nobody holds it, it may not float.

**Smoke and dust**
- `blast()` from the muzzle, `bank()` round an object, `wisp()` off a hot barrel, `wipe()` for a hand-over. Always drawn with `<Puffs>`.
- Many small opaque puffs in three passes (shade, body, light). Never big see-through ovals, never one cloud that fades as a whole. Smoke ends by shrinking and tearing apart.
- It leaves the muzzle as a narrow fast jet, brakes, billows, rises, drifts with the wind. Flash first (4 frames), smoke from frame 2.
- If smoke hides something for the story, check every frame: the hidden spot stays covered until the word that reveals it.
- No smoke on a face.

**Long guns**
- `shooter()` / `holdGun()`: butt in the near shoulder, near hand on the grip, far hand under the barrel, cheek on the stock. Never held out one-handed.
- Leave a visible gap between muzzle and target (at least one body width).

**Side views**
- Past about 40 degrees Gus uses the drawn profile (`GusSideCtx`, `GusSide.tsx`, `KnightHelmetSide`, `KnightVestSide`). Never turn the front face further than that.
- Never hold a pose between turn 0.6 and 0.75. Pass through it during a move.
- **Gus's turn limits (since #15):** hold Gus only at turn 0–0.3 or at 0.8 and more. Between 0.35 and 0.75 his far eye slides under his hair, so he only passes through that range during a move (a few frames).
- New costume or hat for Gus = also draw its side version, then check `GusTurn14` (the turnaround sheet).
- A forearm that works in front of a table or pot is drawn in front of it, elbow to fist. A hand alone looks cut off.

**Light:** glows and light beams are gradients that fade to nothing. No flat circles, no boxes. A shadow over the whole scene is a screen tint, not a rectangle in the world.


# PART 2C: ANIMATION RULES (since #16; what cost us the #16 gate, apply before sending)
1. A prop is always gripped, pinned, resting or falling. Fingers over its edge.
2. Bodies never pass through each other. Clear gap, or fully behind on another depth.
3. No frozen poses. A stride ends with both feet planted. Anyone on screen over 0.5 s blinks, breathes, shifts weight or reacts, each at a different time.
4. Anticipation, action, overshoot, settle. Hips lead, then chest, head, hat, scarf.
5. The main character fills at least 45% of the frame height, except in wides. Empty sky plus empty floor never exceed 40%.
6. Text on props is upright and readable, and captions never cover it (in #16 a caption sat on the café sign).
7. Nothing covers a face.
8. A character keeps the same face, skin colour and moustache in every shot.

## Walking and running (since #17: that gate passed every check with a man who limped)
- **Only `gait()` from `src/cine/gait.ts`.** Never `stride()` / `walk()` from Story14, never legs built from "leftmost / rightmost foot": the legs then never pass each other and he drags one leg.
- Steps come from the distance: `stepsFor(who, dist, run)`. A walk step is about 0.7 x the leg, 0.26-0.34 s. To cover more ground, move the marks closer or let him run. Never stretch the step.
- He faces the way he walks: turn 0.9-1.1. A front view sliding sideways is a fault.
- In every walk you can see: legs crossing, heel landing first, the back heel peeling up, hips up when the legs pass and down at contact, arms swinging against the legs, a steady body speed (it eases only at the start and the stop), feet together at the end.
- A run leans in, both feet leave the ground between steps, elbows at 85 deg. Never move the body by hand on top of a gait (`n.x = ...`): the feet skate.
- A coat in a run ends at the knee. A cane or suitcase swings with its hand and never goes below the ground.
- **QA:** `npx tsx scripts/qa/gait.ts` says PASS, and you look at every walk at **12 fps** for a full stride. Stills every 0.5 s cannot show a bad walk.

## Connection rules (since #17: that gate had 15 places joined by zooms into flat pictures, so nothing connected)
- **At most 5 places in a Short.** Build the main places as one continuous set (one street, left to right) with open-front interiors (doll's house) so the camera moves in from outside without a cut. Neighbouring buildings stay partly visible.
- **Between places, a person or object really travels there and the camera goes with it.** No digital zoom as a join (no `zoom`/`hand()` hand-overs), no blank or single-colour frame. Hard cuts: name each in the brief, three or so per Short, plus the loop.
- **Every action starts from the last pose of the one before.** Nobody appears, disappears or changes pose off screen.
- **The camera has one path per part:** it eases, never resets or jumps.
- **One screen direction:** away from the home place is right, back to it is left.
- **Build in finished parts, no blocked reel.** Per part: key poses as full-size stills first (start, wind-up, action, overshoot, settle), then in-betweens on arcs (hips, chest, arm, hand, prop), then every frame of the action in a contact sheet; `scripts/qa/motion.ts` must pass on every frame; then fresh reviewer agents (frames + script + #14 as the floor) until one finds nothing important, at most 4 rounds. An action still wrong after 3 tries is restaged more simply.

# PART 3: CAMERA
Our last Shorts used a 3-8% push-in on nearly every shot, which reads as a still image. Use `src/cine/moves.ts`.

| Move | When | Values |
|---|---|---|
| `follow` | anything travels | camera starts late, catches up, drifts past the stop |
| `reveal` | the frame hides a surprise | hold tight, then 1.6-3× wider in 0.7 s |
| `punch` | one word or a face | 18-30% in 0.2 s, then hold |
| `travel` / `path` | cause → effect | 0.45-0.8 s, hold before and after |
| `impact` | hits and landings | 10-20 px, gone in 0.4 s |
| hard cut | new idea | cut on the action, not after it |

- Move = hold → move → hold. The action finishes inside a hold.
- At least 3 different kinds of move per Short. Slow push-in: once at most.
- Parallax must show: one near, one middle, one far layer in every moving shot.
- Follow the "Scenes, not shots" rules in Part 1. A long scene is held together by `path()` with 3-5 stops, each stop reached just before the words that need it.
- Sizes alternate wide / medium / close. The main subject is ≥35% of frame height in at least 70% of shots.
- Following text or a prop, the camera ends with it in the middle 80% of the frame.

# PART 3B: FRAMING (every shot, no exceptions)
Use `duo(x0, x1)` and `FRAME` from `src/cine/scenes/plan14.ts` (move them to `src/cine/framing.ts` for the next Short). Do not hand-tune `frameOn` numbers for a full-body shot.
- Bands: title card 8-16% from the top, heads and hair start at 20% or lower, feet on 70%, caption 78%, nothing important below 84%.
- A title card never touches a head, hair or helmet. If it would, the camera moves, not the card.
- Faces, hands and sword hilts stay 5% inside both sides. Decide what must be seen, then set x0 and x1 around it.
- Two people in a shot = both whole. Never crop one of them to make the other bigger.
- No camera move may push someone out of frame. If a `travel` or `punch` does, make it smaller or drop it.
- Body height: 35-50% of the frame for two people, 50-60% for one, chest-up only for a face or hand moment.
- Fill the sky behind a wide shot with mid-distance set pieces (`Dressing`), not with a closer camera.
- Zoomed-in shots: at most 3 per Short, never two in a row.

- **Never stand in front of the thing being explained (since #15).** A price, a pile, the jar, a sign: the person explaining stands beside or between them, with a clear gap, and steps to them rather than reaching across their own body. Nothing held may cover a face.

# PART 3C: COSTUMES AND HELD PROPS
- A sleeve must visibly start at the shoulder. Anything worn on the arm is attached to the upper-arm bone and turns fully with it.
- A costume keeps chest, waist and skirt as three shapes. Set `torsoC` so the old jacket never shows.
- Turn fighters 0.95 or less. Beyond that both shoulders collapse into the chest.
- Hold a sword at least 100 px in front of the near shoulder. `twoHand()` closes the palms on the handle.
- Short arms (Gus) hold the hilt low, in front of the belly, blade up and forward. Never at the face.
- A blade never sweeps across a face. Pull the hilt in first, then lift.
- Choose the elbow `pole` so the arm never points along it. If it must cross, stretch the arm out and go slowly.

# PART 4: SELF-QA (send as one table, fix fails first)
- Story gate passed; words and seconds stated. Hard cuts counted (max 8) and listed with their reason.
- **Run the framing check (`scripts/qa/framing14.tsx`; copy and adapt it for the next Short). It must say PASS. Pose QA alone passed a video with heads cut off, so it is not enough.**
- **Then look at a full-size contact sheet yourself, 2 frames a second, and answer for each shot: is anyone cut off, is anything covering a face, does each arm start at a shoulder, is each hand on its prop?**
- Contact sheet at 6 frames a second for every shot with an arm action: elbow visible, hand in line with forearm, arc not straight, no jump.
- No elbow moves more than 25% of arm length in one frame.
- Feet drift ≤2 px while planted.
- Every hold still has life (blink, breath, settle, reaction).
- Camera table: scene, stops, reason. A move with no reason is removed.
- Muted watch-through: the story is clear without sound.
- **Silent-picture test, per sentence (since #15).** Framing and rig PASS are not enough. For every sentence of the script, look at a full-size still taken during it and answer: "With the sound off, does this picture show what the sentence says?" Write one line per sentence (what the picture shows) in the QA table and fix every mismatch before sending.
- **No hold over 0.6 s in the first 6 s (since #15).** Something visibly changes (an action, a prop, an expression, the camera) at least every 0.6 s. Two people standing and smiling is a hold.
- Faces act: the expression changes on every beat, never one fixed smile through a scene.
