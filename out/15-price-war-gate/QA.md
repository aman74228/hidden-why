# Short #15 "He bought from his enemy" (price war): gate stage

## Deliverables (out/15-price-war-gate/)
| file | what |
|---|---|
| `15-price-war.mp3` | narration, 79.65 s, 243 words (183 wpm), Charlie on eleven_v4, one take (A), no stretch |
| `reel.mp4` | the whole film at half size (540×960): real voice and captions, real sets, the camera path and every hand-over. Scenes 2, 3 and 5–8 are blocking (staged walks and actions, not final acting) |
| `scene1.mp4` | scene 1 fully animated, full size (frames 0–269, 0–9.0 s) |
| `scene4.mp4` | scene 4 fully animated, full size (frames 1026–1427, 34.2–47.6 s) |
| `cast-sheet.png` | cast in the #15 costumes, the five townspeople, jars, signs and props |
| `gus-turnaround.png` | Gus front → side, both directions, including the side view of the cap and coat |
| `sheet-reel-2fps-0/1/2.png` | 2 fps contact sheets of the reel (0–27, 27–54, 54–80 s) |
| `sheet-scene1-6fps.png`, `sheet-scene4-6fps.png` | 6 fps contact sheets of scenes 1 and 4 |
| `framing-qa.txt`, `rig-qa.txt` | raw QA output |

## Voice
- ElevenLabs credits were checked before the take (about 2,115 left afterwards). No 401/402/403 or "unusual activity" errors.
- Pauses: the longest is 0.40 s (after "gone"). Nothing is over 0.5 s, and the first 15 s are all 0.25–0.4 s.
- 79.65 s is under the 88 s stop.

## Hard cuts (3 of the 5 allowed)
| # | at | into | reason |
|---|---|---|---|
| 1 | 23.57 s, on the cane's knock | Vik's shop door | brief: the door knock |
| 2 | 55.27 s, "There," | scene 6, across the sea | brief: into scene 6 |
| 3 | 63.57 s, "And" | scene 7, the real workshop, 1905 | brief: into scene 7 |

## Hand-overs (no cut)
| from → to | how |
|---|---|
| 1 → 2 | push into a black jar; its white crystals become the crystals pouring from Vik's scoop |
| 2 → sea | through the shop window onto the water |
| sea → hall | push into a lit window on the far coast |
| door → 3 | follow the man out of the door into the street |
| 3 → 4 | a raindrop's ripple becomes the harbour water at night |
| 4 → 5 | Vik runs toward the lens; night turns to morning |
| 7 → 8 | the workshop pull-back dissolves into Vik's town |
| loop | the last frame is frame 0's framing (Vik, the purse, the coins, the tower) |

## Light (no sunset anywhere)
| light | scenes |
|---|---|
| day (warm town daylight) | s1 street, sea crossing, s5 yard and dock, s8 town |
| shop (interior) | s2, the door |
| hall (gaslight) | the hall of thirty hats |
| drizzle (grey) | s3 street |
| night (lamp on the dock) | s4 |
| abroad (bright, cooler) | s6 market |
| works / dawn | s7 workshop, then the factory |

**Not met yet:** "every scene has its own light". s1, s5 and s8 share the town 'day' light (s8 matches s1 on purpose for the loop), and the sea crossing uses it too. At build I'd give s5 a low morning light and the sea a hazy blue. Your call.

## Camera table
| scene | moves | why |
|---|---|---|
| 1 | coins in mid-air at frame 0 → push to the tower → **zoom to the tower jar** → pull back to the crowd wide | the hook object first; the pull-back shows who is laughing |
| 2 | close on the pour → two-shot of Vik and the man → pour close → the board steps 40 → 36 | his own salt, his price |
| sea / hall | travel with a jar over the water → push into the window → the hall of thirty hats | the giants |
| door / 3 | the knock → follow out → street wide with the townspeople walking to the black carts | 15¢ empties his shop |
| 4 | ripple → wide on Vik alone → Gus walks in (follow) → medium on barrel and Gus → **one wide with both prices** (15¢ barrel, 49¢ slate on the ship) → the toss and catch | the explanation |
| 5 | yard wide → camera travel to the dock | buying, soaking, loading |
| 6 | market square wide: the queue and both slates | 27¢ abroad |
| 7 | workshop travel, Dow only from behind | the true story |
| 8 | wide town → frame 0's framing | the echo and the loop |

## QA table
| check | result |
|---|---|
| framing (`scripts/qa/framing15.tsx`, every frame of the film) | **PASS** (no head cut, hand cut, crowd overlap, under-card or too-small character) |
| scene 1 elbow jump / frame (≤25 %) | **20.5 %** PASS |
| scene 1 planted-foot drift (≤2 px) | **0.50 px** PASS |
| scene 1 hand reach (≤1.08) | **1.00** PASS |
| scene 4 elbow jump / frame (≤25 %) | **21.4 %** PASS |
| scene 4 planted-foot drift (≤2 px) | **0.50 px** PASS |
| scene 4 hand reach (≤1.08) | **1.07** PASS |
| Gus held between turn 0.6 and 0.75 | never more than 1 frame (whole film) |
| scene 1 weight | coins: tossed with spin, bounce, then lie still (none vanish). Tower: each jar answers the one below a frame later; it leans toward the hat man when he reaches, tips after the sixth jar, and Vik steps under it |
| scene 1: every jar in a hand | the tower sits on Vik's palm all the way. The hat man carries the sixth jar up his own side and sets it on top; his hand leaves only once it is seated |
| scene 4, sound off | Gus chalks **15¢** on the barrel and sets one black jar on it with a small coin pile. In the wide, the 15¢ barrel, the **49¢** slate on the ship and the tall coin pile are all in frame while Gus carries the same jar from the barrel to the tall pile, hand to hand. A stranger reads "15 here, 49 there" |
| faces | no face covered in scenes 1 or 4. The jar rests on the barrel behind Gus when he walks past, and is carried below his face |
| contact sheets | 2 fps reel, 6 fps scenes 1 and 4: nobody cut off, no crowd overlap, nothing floating, no empty frame |
| no talking / lip-sync | mouths only react (O, smirk, frown) |
| no flags, accents, real logos, Dow's face, floating graphics or arrows | none. Prices are slates, chalk and the flip board, each at least 9 % of frame width |
| words / length / longest pause | 243 words · 79.65 s (film 79.93 s with the loop beat) · 0.40 s |

### Fixed after the first look at the sheets
- Scene 4: Gus's face was covered by the jar, and he stood in front of the 15¢ chalk. He now stands beside the barrel. His far hand (the one toward Vik) carries, sets and chalks. The jar crosses below his face, hand to hand, to the tall pile. The swing is now one slow carry, which reads better and fixed the elbow pops.
- Scene 1 → 2: the zoom into the jar went to 90× and made Chrome render black frames, then run out of memory. It is capped at 12×, and the white hand-over is longer (0.3 s).
- Sea crossing: the ship sat on sand, and the push to the far window flew through about 0.4 s of empty haze. It is now open water to the lens (moving wave shapes), and the push into the window is a zoom.

### Notes
- **Framing rule:** a problem counts only if it lasts 4+ frames in a row. The hand-over windows are skipped on purpose and listed in `framing-qa.txt`. Declared wides (18 % minimum height in place of 28 %) are listed there with their reasons. Scene 4's wide now runs to the run at 47.1 s, so it covers the catch.
- **Scene 5 6 fps sheet** (asked for in the brief) is not included: scene 5 is not animated yet at this gate. It comes with the build.
- **Audio** is the build stage: no music or SFX in these files, only the voice.
