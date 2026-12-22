---
name: vvg-director
description: Story, hook, acting, arm/hand and camera standard for every Vik vs Gus Short. Read before writing a brief or script, posing a character, planning a camera move, or running self-QA. Wins over WHATIF.md, briefs and any installed skill where they conflict.
---

# Vik vs Gus: director's standard (Dec 22 2026)

## Why this exists (our own numbers)
- **Early leak.** Pyramids lost 27% of the viewers it had at 3 s by 11 s; Iron Pillar lost 26%. That is where we explained the bet and began the lesson.
- **Late cliff.** Pyramids lost 30% of its remaining viewers between 34 s and 38 s. On screen: a 4.3 s static logbook shot, a small Gus facing away, then a second proof. The argument was already won, so there was nothing left to wait for.
- **Pattern to break:** our scripts were a list of facts ("and then, and then"). A viewer stays for an unanswered question, not for one more proof.

# PART 1: STORY

## The shape: one contest, one question, one twist
One Short = one physical contest whose result stays unknown until the last 5 seconds. Facts only enter as the reason the contest changes.

| Beat | Time | Job |
|---|---|---|
| 1. Hook | 0-2 s | The contest is ALREADY happening, big and moving. Question ≤8 words. |
| 2. Stake | 2-5 s | Vik picks the popular side and risks something he would hate to lose. |
| 3. First blow | 5-9 s | Vik's side visibly WINS. This is the head fake: the viewer thinks they know the answer. |
| 4. Turn | 9-16 s | "But…" Gus changes ONE thing. Do not say why yet. |
| 5. Squeeze | 16-24 s | The result starts to swing. One line gives the reason, on the moment it shows. |
| 6. Twist | 24-30 s | A result nobody bet on, but fair. |
| 7. Payoff + loop | 30-35 s | Vik loses the stake in a visual joke; the last line re-opens the question. |

## Script rules
- **75-90 words, 30-36 s.** (Was 110-115.) Average 6-8 words a line, never over 12. Mix 3-word and 10-word lines.
- Join every beat with **but** or **therefore**. If only "and then" fits, cut the beat.
- **Always one open question.** Open the next one before closing the last. Write the open question beside every line in the brief; a line with none is cut.
- **One fact that matters, one number at most.** Extra proof goes in the pinned comment.
- After the answer is clear, the Short has 5 s to end. No second proof.
- Give the reason after the viewer sees the effect, never before.
- Debate topics: finish on something people can still argue about.
- Never tease what the video does not deliver. Never invent a fact for drama.

## Hook rules
- Write 8 hooks in at least 3 types, choose 1: impossible sight / head-to-head / "you believe X" / result first / something about to break.
- Muted test: from frame 1 alone, a stranger can say who is fighting what.
- Frame 1 subject ≥35% of frame height and mid-action. No establishing shot, no character standing and talking.
- The on-screen question uses the same words as the voice.

## Voice rules
Direct pace AND tone per line in the brief: fast on chaos, a short stop before the turn, low and slow on the twist. Two neighbouring lines never share the same tag. No drag, no gap over 0.5 s.

## Script gate (all must pass before the VO is made)
1. Can the ending be guessed at 10 s? If yes, rewrite the twist.
2. Delete any line: does the story still work? Then leave it out.
3. Is something at risk on screen in every shot?
4. Read aloud: does the rhythm change at least 4 times?
5. No two shots in a row share size, side and energy.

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
- At least 4 of these moves per Short and at least 3 different kinds. Slow push-in: once at most.
- Parallax must show: one near, one middle, one far layer in every moving shot.
- Shot length 1.2-3 s, uneven. No shot over 3 s unless something new happens inside it.
- Sizes alternate wide / medium / close. The main subject is ≥35% of frame height in at least 70% of shots.
- Following text or a prop, the camera ends with it in the middle 80% of the frame.

# PART 4: SELF-QA (send as one table, fix fails first)
- Script gate passed; words and seconds stated.
- Contact sheet at 6 frames a second for every shot with an arm action: elbow visible, hand in line with forearm, arc not straight, no jump.
- No elbow moves more than 25% of arm length in one frame.
- Feet drift ≤2 px while planted.
- Every hold still has life (blink, breath, settle, reaction).
- Camera table: shot, move, reason. A move with no reason is removed.
- Muted watch-through: the story is clear without sound.
