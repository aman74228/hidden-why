# Brief #14: Samurai vs Knight: Who Actually Wins?
Slug: `14-samurai-knight` · Format: **debate Short, one contest** · Channel: **Vik vs Gus** · Target 32-37 s (hard cap 40 s)
Read first: `.claude/skills/vvg-director/SKILL.md` (wins over everything), then WHATIF.md, CLAUDE.md, LESSONS.md §12.
**Style:** flat geo v3, finish of `out/12-pyramid-aliens.mp4`. **Rig:** `rig="v2"` on every character. **Camera:** `src/cine/moves.ts`.
Branch: `claude/debate-14-samurai-knight`, from `claude/director-upgrade` if it exists, else from `claude/debate-13-gorilla` with the patch applied. Engine changes opt-in only.
Topic proof (vidIQ, Dec 22): "Samurai vs Knight vs Viking: Who Wins 1v1?" 1.3M views on 12K subs (90×); "Knight vs Samurai: Who Really Wins?" 22.7K on 53 subs (20×). Our title scores 86.
**Tone:** slapstick duel. Steel only ever touches steel. No blood, no injuries, no blade near bare skin.

## The idea in one line
Vik (samurai) keeps winning the sword fight and still loses, then wins by stealing the knight's armour, and gets stuck in it.

## Story gate
| Check | Result |
|---|---|
| Open question at every line | yes, see table |
| Head fake | Vik disarms the knight by ~9 s, so he looks like the winner |
| Second head fake | Nik declares the knight the winner, then "Not yet" |
| Guessable at 10 s? | No: the ending is an armour swap |
| One main fact | curved plate makes a blade slide off |
| Stake | Vik's hair, visible in every Vik shot, ruined in the payoff |
| Ends arguable | "So now, who wins?" |

## Script (84 words, ~35 s at Charlie's ~143 wpm incl. gaps)
| # | Who | Line | Open question for the viewer | Shot |
|---|---|---|---|---|
| 1 | **NIK** | Samurai versus knight! Who wins? | who wins? | S1 |
| 2 | **VIK** | Samurai. Easy. I'm betting my hair! | will he lose the hair? | S2 |
| 3 | Narrator | Three moves, and the knight's sword is gone. | is it over already? | S3 |
| 4 | **VIK** | Ha! Told you! | is he right? | S4 |
| 5 | Narrator | But Gus doesn't run. He just stands there. | why isn't he scared? | S5 |
| 6 | Narrator | One slash. Nothing. Two slashes. Nothing. | why nothing? | S6 |
| 7 | Narrator | That plate is curved. The blade just slides off. | so how does it end? | S7 |
| 8 | Narrator | Then the knight walks in, and sits on him. | did the knight win? | S8 |
| 9 | **NIK** | So the knight wins! | really? | S9 |
| 10 | Narrator | Not yet. Some real samurai had a smarter move. | what move? | S10 |
| 11 | Narrator | They started wearing European armour. | does it work for Vik? | S11 |
| 12 | **VIK** | It's a bit tight. | what about the hair? | S12 |
| 13 | Narrator | And his hair? Flat. | (payoff) | S13 |
| 14 | Narrator | So now, who wins? | back to line 1 | S14 → S1 |

## Voice (ElevenLabs eleven_v4, Charlie `IKne3meq5aSn9XLyUdCD`, `voice.json`, with-timestamps, `scripts/vo_blocks.py`)
Send exactly this. The pace note is for judging takes, not for sending.
1 NIK: [excited] Samurai versus knight! Who wins? *(fast, high)*
2 VIK: [smug] Samurai. Easy. I'm betting my hair! *(two clipped words, then a flourish)*
3 NAR: [excited] Three moves, and the knight's sword is gone. *(fast, on the beat of the hits)*
4 VIK: [laughs] Ha! Told you! *(loud)*
5 NAR: [calm] But Gus doesn't run. He just stands there. *(slow and low: the first big change)*
6 NAR: [deadpan] One slash. Nothing. Two slashes. Nothing. *(even, dry, short stops)*
7 NAR: [curious] That plate is curved. The blade just slides off. *(natural, stretch "slides")*
8 NAR: [amused] Then the knight walks in, and sits on him. *(unhurried, drop on "sits")*
9 NIK: [excited] So the knight wins! *(fast)*
10 NAR: [mischievous] Not yet. Some real samurai had a smarter move. *(stop after "yet")*
11 NAR: [warm] They started wearing European armour. *(clear, proud)*
12 VIK: [strained] It's a bit tight. *(small, squeezed)*
13 NAR: [deadpan] And his hair? Flat. *(stop before "Flat")*
14 NAR: [curious] So now, who wins? *(lift at the end)*
- Gaps 0.15-0.3 s. Two timed stops only: 0.35 s before line 5, and 0.45 s after line 13.
- If the total is over 40 s, stop and report. No re-takes for length. On any 401/402/403/"unusual activity": stop, no retries.

## Cast, costumes, props
Make a costume sheet still first (all looks, front and 3/4).
- **Vik the samurai:** his normal face and tall quiff, always visible (NO helmet). Opt-in outfit: deep red lacquer cuirass of horizontal lames #A3322B with dark lacing #2B2244, two shoulder guards, short skirt plates, teal undersleeves #1F938F so he still reads as Vik, dark trousers.
- **Gus the knight:** opt-in outfit: rounded steel breastplate #B9C2CC with one strong vertical highlight, small shoulder cups, plate over the upper arms, open-face helmet through `headwear` so the glasses and white beard always show. Short, round, calm. Cream shawl tucked at the neck.
- **Nik:** normal kurta, on a hay bale with a small two-sided flag (red / steel).
- **Katana:** gentle curve, blade ≈ 0.55 of Vik's height, dark grip, gold guard. **Knight's sword:** straight, cross guard. Both use the two-hand rule: one anchor, both hands `grip`, hands drawn over the handle.
- Costume plates are parented to torso and arm bones. No plate may float or slide when the body bends.

**Set `GeoTiltyard`:** one round, sandy duelling ground at golden hour. Left half Japan (cherry tree, wooden gate, red banners), right half Europe (stone tower, striped tent, blue pennants). Far: layered hills. Near: blurred grass, petals, rope fence. Low sun from the right, cool rim from the left. At least 8 props a shot; petals and pennants always moving.
Positions stay fixed: **samurai always enters from the left, knight from the right**, until the swap.

## Shot list (director's spec)
x = % from left, y = % from top, sizes = % of frame height unless stated. Captions y 74-82%, never on faces, hands or the point of contact. Cut points come from the VO timestamps; cut ON the action.

### S1 · line 1 · Hook (≈2 s)
- **Frame 0 is the moment of contact:** katana edge meets Gus's breastplate, spark burst at x 55% y 48%. Vik left (68% tall, full lunge, both hands on the grip, front knee bent). Gus right (48% tall), leaning 4° back, unbothered.
- Frames 1-8: blade skids up and off, Vik's follow-through carries him half a step past, quiff whips and settles.
- Nik between them in the back on the hay bale (18% tall), flag waving, mouth on the line.
- Card from frame 0: "SAMURAI vs KNIGHT", y 7-17%.
- 28 mm, knee height. Camera: `impact` at 0 s (16 px), then `travel` 12% left with Vik's follow-through.
- SFX: steel clang + long scrape.

### S2 · line 2 · Stake (≈2.3 s)
- 35 mm, chest height, medium. Vik x 55%, 85% tall crop at the thighs. On "Samurai" he spins the katana once and plants it tip-down in the sand; on "Easy" one shoulder drops; on "hair" his free hand sweeps the quiff on an arc, and the quiff springs back.
- Card on "betting": "THE BET: VIK'S HAIR", y 8-16%.
- Camera: `punch` 1.22× landing on "hair", then hold.
- SFX: sword into sand, tiny sparkle on the quiff.

### S3 · line 3 · Vik wins the exchange (≈2.7 s)
- 35 mm, waist height, side on. Three clear sword-to-sword hits, right-left-up, one every ~0.6 s. Every hit has: 5 f wind-up, 5 f swing on an arc, contact held 2 f, recoil. Vik's hips lead each swing. Gus parries a little later each time.
- On "gone" the knight's sword flips out of his hands, spins 1.5 turns and sticks in the sand at x 85%.
- Camera: `follow` Vik as he drives right, then `follow` the flying sword; `impact` 10, 12, 18 px on the hits.
- SFX: 3 clangs rising in pitch, sword thunk in sand.

### S4 · line 4 (≈1.2 s)
- 50 mm, close on Vik from a low angle. Head thrown back, katana on his shoulder, chest out. Quiff bounces with the laugh.
- Behind him, soft: Nik turns the flag to red. Hard cut in, static camera.

### S5 · line 5 · Turn (≈2.8 s)
- Starts **tight on Gus's calm eyes** behind the helmet (50 mm, face 45% tall), one blink. `reveal` 2.4× over 0.7 s on "He just stands there": he is alone, no sword, hands folded on his belly, Vik already winding up on the left.
- All petals drift slower here. Drop every SFX except wind for 0.35 s before the line. (Music does not dip.)

### S6 · line 6 · Squeeze (≈3 s, two cuts)
- S6a "One slash. Nothing.": 35 mm side on. Diagonal slash onto the breastplate, sparks, blade skids off over the shoulder. Gus does not move; only his beard wobbles.
- S6b "Two slashes. Nothing.": reverse angle over Gus's shoulder, Vik now 20% closer in frame, horizontal slash, blade skids round the belly plate and drags Vik past him in a stumble. Vik ends with wide eyes.
- Camera: `impact` on both hits, S6b `follow` Vik's stumble.
- SFX: clang + scrape ×2, second one duller; a small boing on the stumble.

### S7 · line 7 · The one explanation (≈2.6 s, slow motion, in the world)
- 85 mm macro on the breastplate (fills 75% of width). The blade lands and its path **curves around the steel**, throwing sparks that trace the curve; the plate keeps one thin scratch. Vik's stretched reflection slides across the metal, looking worried.
- Label on the frame edge, small: "CURVED STEEL". No arrows, no diagram.
- Camera: `travel` along the curve with the blade tip.
- SFX: one long singing scrape.

### S8 · line 8 · Knight takes over (≈2.6 s)
- 28 mm, low. Gus walks in from the right: 3 heavy steps, each with body dip, sand puff and a small `impact`. Vik swings weakly, blade skids off. Gus turns round and **sits**; Vik folds under him into the sand, only head, quiff and one hand out. Quiff intact.
- On "sits" squash 3 f, dust ring, hold.
- Camera: `follow` Gus's walk, stop late.
- SFX: 3 plate steps, heavy soft thump, a squeak of air.

### S9 · line 9 · False ending (≈1.2 s)
- 35 mm, medium on Nik, leaping off the hay bale and flipping the flag to steel. Confetti petals. This must feel like the end of the video.
- Camera: `punch` 1.18× on "wins".

### S10 · line 10 · New question (≈2.8 s)
- "Not yet": hard cut to a close-up of Vik's face sideways in the sand, one eyebrow rising (first 10 frames completely still except the brow).
- "smarter move": his eyes slide to Gus's breastplate; `travel` 0.6 s from his eyes to the shining plate, warm glint on it.
- SFX: single wood-block tick on the eyebrow.

### S11 · line 11 · Twist (≈2.2 s)
- 28 mm, wide. A row of three samurai armour stands on a wooden platform. Banner cloth drops off the middle one: **a European-style breastplate with samurai shoulder guards and skirt plates.** Vik steps in front of it, delighted, holding Gus's breastplate against his chest.
- Card: "NANBAN ARMOUR, JAPAN, c. 1600", y 8-16%.
- Camera: starts tight on the falling cloth, `reveal` 1.8×.
- SFX: cloth drop, metal shimmer.

### S12 · line 12 · Payoff 1 (≈1.6 s)
- 35 mm, full body. Vik (80% tall) crammed into Gus's short, wide armour: plate stops at his ribs, arms stuck out sideways, helmet jammed low. He tries one step and only his feet move. A rivet pops off.
- Camera locked. The joke is the stillness.
- SFX: metal creak, rivet ping.

### S13 · line 13 · Payoff 2 (≈1.7 s + 0.45 s hold)
- 50 mm close. Gus (now in his shawl) lifts the helmet off. The quiff is **pressed flat to Vik's forehead**, holding the shape of the helmet. On "Flat" one strand springs up, then drops. Vik's mouth flat, half-lidded stare to camera.
- SFX: helmet pop, existing ding on the reveal.

### S14 · line 14 · Loop (≈1.3 s)
- S1's camera and set. Gus, right, stands calmly in his armour again; Vik, left, hair fixed, winds the katana up. **The swing lands on the last frame + 1 = S1 frame 0.** Match pose, sword angle, petals and flag so the clang closes the loop.

## Audio
**Music: playful showdown, drums only if possible, mild.** Audition, measure, pick one:
| Pick | Track | Licence (check on the page) | Link |
|---|---|---|---|
| A | "Epic Tribal Drums" by Mattc90 | CC BY 4.0 | https://freesound.org/people/Mattc90/sounds/264284 |
| B | "Medieval: Minstrel Dance" by RandomMind | CC0 | https://opengameart.org/content/medieval-minstrel-dance |
| C | "Taiko drums (seamless loop)" by jobro | CC BY 3.0 | https://opengameart.org/content/taiko-drums-seamless-loop |
Reject if: vocals or shouts (C is known to have shouts: use only a clean section), sounds like a war film, master over 0 dBTP, or no clean loop to the full length. If all fail, stop and tell me.
Levels as in WHATIF.md: start at −29 LUFS and lower until the quietest 5% momentary is ≤ −28 LUFS (expect about −32). Voice −14 LUFS. Credit line if CC BY.
**SFX: original, Earshot, no whooshes.** Every cue ≥6 dB under the voice, saved to public/sfx/sam14/. Cues are listed inside each shot. Clangs: round and short, never piercing (roll off above 7 kHz), max −22 LUFS momentary. Bed: light wind, pennant flutter, −34 LUFS.

## Must not
Blood, wounds, a blade touching skin, clothes or face · grim or war mood · a real clan crest or national flag · mock Japanese lettering · Gus celebrating · Vik without his quiff before S12 · a character standing and talking with nothing else moving.

## Fact sheet
| Claim | Source |
|---|---|
| Plate had a "glancing surface" that deflected points and edges and soaked up part of the blow | The Met, "The Function of Armor in Medieval and Renaissance Europe" |
| Swords rarely cut plate; a katana was unlikely to get through full plate | swordis.com; truekatana.com (weak sources, fits the Met) |
| A person in fitted plate could run, lie down, get up and mount a horse | D. Breiding, "Common Misconceptions about Medieval Arms and Armor" |
| Japan began trading with Europe in the 16th century; "Nanban" cuirasses with a raised centre were worn, and Sakakibara Yasumasa received one from Tokugawa Ieyasu around Sekigahara (1600) | "Japanese armour" (Wikipedia/Wikiwand) |
| Japanese armour with large solid iron plates shows European influence, linked to firearms | The Met, Armor (Gusoku) 639928 |
| A Western-style "Namban-do Gusoku" believed to be Ieyasu's is kept at Kunozan Toshogu | wonderfulmuseums.com |
| **Nuance for the pinned reply:** firearms were the main reason for the change, not duels with knights. No such duel is claimed. "Some real samurai", never "all". | as above |
| Vik, Gus, the duel, the bet, sitting on him | Invented cartoon story |

## Upload pack
- **Title:** Samurai vs Knight: Who Actually Wins? ⚔️
- **Description:** Vik bet his hair on the samurai. Gus brought armour. Team Samurai or Team Knight? #shorts #samurai #knight · <music credit if CC BY> · Voice: elevenlabs.io
- **Tags:** samurai vs knight, knight vs samurai, who would win, katana vs armor, samurai armor, medieval knight, plate armor, nanban armor, history facts, vik vs gus
- **Settings:** Not made for kids · Education · Altered or synthetic: No · Comments on
- **Pinned comment:** "Same armour, now who wins? Team Samurai 🗡️ or Team Knight 🛡️ 👇"
- **Cover frame:** S1 contact spark
- **Schedule:** next free slot, once the render is approved

## Build order
1. **Gate:** costume sheet + one still per shot + a silent moving preview of S1, S3 and S8 (guide timing is fine). Self-QA table. STOP.
2. **Build:** voice, all shots, audio, stills, 10 s opening preview, QA. STOP.
3. **Full render** after my OK.
