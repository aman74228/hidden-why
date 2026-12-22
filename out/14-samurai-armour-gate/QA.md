# Short #14 "He shot his own armour" (storyteller version): gate stage, build step 1

## Deliverables (out/14-samurai-armour-gate/)
| file | what |
|---|---|
| `audio/14-samurai-armour.mp3` | narration: take B + the four holds, **74.2 s**, 233 words (188 wpm), Charlie on eleven_v4, no stretch |
| `story-reel.mp4` | full length, real voice and captions, half size (540×960): posed characters in the real sets, real camera path and every hand-over |
| `scene4.mp4` | scene 4 fully animated, full size (frames 796–1161, 26.5–38.7 s) |
| `sheet14s.png` | costume and villager sheet (6 cast looks, the same 5 villagers, props) |
| `sheet-2fps-0/1/2.png` | 2 fps contact sheets of the reel (0–25, 25–50, 50–74.5 s) |
| `sheet-6fps-scene4.png` | 6 fps sheet of the scene 4 arm actions (knife and pot) |
| `framing-qa.txt`, `rig-qa-scene4.txt` | QA output |

## Voice
- Built on take B only. No new takes, no added words, no stretching.
- Silence added only at the four places you named. It is room tone, not slower speech, and word timings and captions were shifted to match:

| where | requested | what it is now |
|---|---|---|
| before "That night" | +0.4 s | 0.65 s gap (take B's 0.25 s + 0.4 s) |
| before "But the ship had brought guns" | +0.3 s | 0.55 s gap |
| after "fired" | 0.8 s total | 0.80 s |
| after "small dent" | 0.6 s total | 0.60 s |

- Every other pause is 0.25 s or less. Length is 74.2 s, inside your 73–77 s target.

## Hard cuts (5 of the 8 allowed). None is there because a new sentence starts.
| # | at | into | reason |
|---|---|---|---|
| 1 | 21.53 s, ON "slid" | duel shot 1 | cut on the action: the blade lands, into the ring the crowd just formed |
| 2 | 22.53 s, ON "Twice" | duel shot 2 | cut on the second swing, reverse angle |
| 3 | 23.97 s, "Then Gus" | duel shot 3 (low wide) | a new action, Gus strolls in and sits; cut on his first step |
| 4 | 60.67 s, "Real samurai" | storehouse | brief: a new place and time |
| 5 | 65.97 s, "By spring" | the smith's door | brief: time jump |

## Hand-overs (no cut)
- Scene 1→2: the gun smoke becomes the harbour mist. It wipes across, and the set always shows through; it is never a flat frame.
- Scene 3→4: push into Gus's shell → glint → the sword guard in the lamp room → pull back.
- Scene 4→5: push into the lamp flame → bloom → the forge fire.
- Scene 5→6: the camera follows Vik from the forge to the harbour.
- Scenes 6 and 7 are one take: the post and the shot, smoke clears, push into the dent, Nik's hammer.
- The loop: the last frame is scene 1's exact framing, with Vik aiming at the hung shell. Frame 0 is the shot.

## Camera table
| scene | stops (move) | reason |
|---|---|---|
| 1 | FR1 wide → **close on the post** (zoomed shot 1, held in smoke) → pull back to the village | the hook is the post; the pull back shows who saw it |
| 2 | wide village → travel to the harbour → follow Gus down the plank (long lens) → two-shot of pot and shell → crowd wide → Vik draws | introduces Gus, the pot/shell rhyme, the laugh, the bet |
| 3 | reused duel shots (3 cuts) → fast push into the shell glint | the duel action; the push is the hand-over |
| 4 | pull back from the glint → medium on Vik and the lamp → closer on the armour → **bench close** (zoomed shot 2) → tilt up with his look → fast push into the flame | knife and pot need the close; the look-up leads into the push |
| 5 | forge fire → forge wide → one travel left→right (horse led away, shell drops, Vik steps out) → crowd wide → follow to the harbour | the brief's single travel |
| 6–7 | crate and trader wide → jar → far field (horse) → back to FR1 → **slow push into the dent** (zoomed shot 3, the one slow push-in) → pull to Nik and Vik | one take; the push is the reveal |
| store | slow travel along the armour stands | shows the row; the card carries the word |
| 8 | queue at the smith's door → the three shooters, left→right, one per shot → FR1 | the payoff spreads; ends on frame 0's framing |

- Kinds of move: push, pull, travel/follow, tilt.
- 3 zoomed shots (post, bench, dent), never two in a row. One slow push-in (the dent).

## QA table
| check | result |
|---|---|
| framing (`scripts/qa/framing14.tsx`, every frame) | **PASS** |
| scene 4 elbow jump per frame (≤25 % of arm) | **24.0 %** PASS |
| scene 4 planted-foot drift (≤2 px) | **0.66 px** PASS |
| scene 4 hand reach (≤1.08 × arm) | **1.05** PASS |
| scene 4: knife visibly stops on the plates | three ticks, a spark and a jolt on each seam; it sticks on "catch" (grimace, tug). The armour sits on a low block, so the knife hand stays above the bench |
| scene 4: knife glides on the pot | two strokes on "one" and "smooth"; a bright streak follows the tip along the pot's curve. The pot is lifted up from behind the bench and set down |
| horse beat | one action: the horse is led away, looking back |
| lip sync | none (mouths only react: O, laugh, grimace) |
| villagers | the same five in every village scene (sheet) |
| gun safety | guns point only at a post, a jar or the ground; nobody stands behind or beside a target |
| cards | "HE SHOT HIS OWN ARMOUR" until "shot it"; "TAMESHI / BULLET-TESTED ARMOUR" in the storehouse |
| words / length / pauses | 233 words, 74.2 s, 188 wpm; only the four holds exceed 0.27 s |

### Notes on the QA rules
- **Framing:** a problem counts only if it lasts 4+ frames in a row (≥0.13 s). Windows that are mostly overlay or a deliberate camera travel are skipped and listed in `framing-qa.txt`.
- **Rig:** the elbow jump is now measured in body units, as the rule means. Before, camera zoom counted as arm movement.
- **Not checked yet:** scenes other than 4 are posed (story reel). Their rig QA comes with full animation.

## Story gate (answered after a muted watch of the reel)
1. **The story in three sentences, each causing the next:**
   - Vik spent everything on plated samurai armour and lost to Gus's one-piece steel shell, because a blade catches in seams but slides off a smooth curve.
   - So Vik sold his horse for that same shell, and the village laughed at him.
   - When the ship brought guns, he hung it on a post and shot it, and the single dent proved it stopped bullets, so bullet-tested armour became worth more.

   Yes, each one causes the next.
2. **The one question after sentence 1:** "Why would he shoot his own armour?" It is set up at 0 s (card and shot) and answered only at the payoff ("That dent was his proof", 58–60 s). The knife/pot beat answers a different question: why Gus won.
3. **Explaining the "why" to a friend:** yes. "He shot it on purpose. One dent and no hole proved it could stop a bullet, so armour that had been tested like that sold for more."
4. **Last sentence echoes the first:** yes. "hung their brand-new armour on a post and shot it" mirrors "hung it on a post and shot it", in the same framing.
5. **Muted, can you follow who wants what?** Mostly.
   - Clear: Vik wants to win, then to prove the shell; the village laughs, then gasps, then queues with purses; Gus stays calm.
   - Clear without sound: the duel slide, the knife ticks against the glide, the shell dropped over Vik, the jar burst, the shot, smoke, dent and Nik's caught hammer.
   - Weakest muted: the storehouse beat leans on its card, and the horse sale reads as "the horse goes away" but not clearly as "sold".
