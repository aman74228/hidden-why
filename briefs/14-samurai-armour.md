# Brief #14 (story version): He Spent Everything on Armor. Then He Shot It.
Slug: `14-samurai-armour` · Format: **storyteller tale, one narrator** · Channel: Vik vs Gus · Target 85-93 s (hard cap 95 s)
Replaces `14-samurai-knight` (multi-voice, 15 cuts). Read `.claude/skills/vvg-director/SKILL.md` first; it wins over everything.
Reference for FLOW only (not for style): "He Poured Ants on His Orange Trees": one voice, no gaps, about 6 cuts, one hero.
Style: flat geo v3, `rig="v2"`, framing from `duo()` / `FRAME`. Title score 95 (vidIQ).

## The story in three sentences
A proud samurai loses to a stranger in a round steel shell, so he studies why. He gives up his horse to own the same shell, and everyone laughs. Then guns arrive, he shoots his own armour to find out if it was worth it, and the dent makes everybody want one.

## Script (233 words). One narrator. Send as ONE request.
> [warm storyteller, amused] A samurai named Vik spent everything he had on a suit of armour, then hung it on a post, and shot it. The whole village thought he'd lost his mind.
> You see, Vik had never lost a duel. Until a stranger named Gus stepped off a ship in a steel shell, round as a cooking pot. Everyone laughed, and Vik swore he'd crack it in one blow.
> But his blade slid right off. Twice. Then Gus strolled over, and sat on him.
> [quieter, curious] That night, Vik held his own armour up to the lamp, and saw why. It was hundreds of little plates tied with silk, full of seams for a blade to catch. Gus's was one smooth curve.
> [picking up] So Vik sold his horse for that same round shell, and now the village laughed at him.
> [tense] But the ship had brought guns, too. If a bullet went through, he'd sold his horse for nothing. So he hung it on a post, stepped back, and fired.
> [soft, relieved] No hole. Just one small dent.
> [warm] Little Nik, the smith's boy, offered to hammer it flat, but Vik said no. That dent was his proof. Real samurai armour was tested just like this, and a bullet dent made a suit worth more.
> [amused] By spring, everyone who'd laughed was lining up at the smith's door. And one by one, they hung their brand-new armour on a post, and shot it.

Voice: ElevenLabs eleven_v4, Charlie `IKne3meq5aSn9XLyUdCD`, `voice.json` settings, with-timestamps endpoint. At most 2 takes (about 1,400 characters each); keep the one that flows better. Then trim silences: no gap over 0.25 s, except 0.45 s after "fired" and 0.35 s after "dent". Never stretch or speed up. Over 95 s: stop and tell me. Any 401/402/403/"unusual activity": stop, no retries.

## Cast and costumes (nobody speaks: mouths only laugh, gasp, grit, smile)
- **Vik**: the samurai costume from the first version (red lacquer, sash, skirt) in scenes 2-4. Plain dark-teal kimono top in scenes 1, 5 (start), 6-8. In scene 5 he puts on the round shell.
- **Gus**: the knight costume. A Portuguese-style traveller's cloak over the shoulder on arrival.
- **Nik**: orange kurta plus a small leather apron, soot on one cheek. He is in the background of every village scene, always watching.
- **Villagers**: 5 people built from the three existing rigs with new colours, hats and hair (straw hat, headscarf, bald, topknot, basket on back). Reuse the same five all through, so we recognise who laughed.
- **The smith**: one of the five, big arms, headband.

## New props
Round steel shell (Gus's breastplate as a held prop, a worn costume and hung on a post; one version with a dent), wooden post with crossbar, matchlock gun with a glowing cord, ship's bow and gangplank, round cooking pot on a fire (**same outline as the shell**), room with paper screens and an oil lamp (reuse `OilLamp`), forge with bellows, horse (simple flat-geo, long eyelashes, blinks).

## Scenes (8 scenes, 5 hard cuts at most; times come from the VO)
Everything the narrator names is on screen as he says it, 3-5 frames early.

**1. The mad act (~0-12 s).** Village edge, morning. *Frame 0: the gun has just gone off.* Flash, smoke rolling, the armour swinging on its post, Vik rocked back on his heels.
- Card from frame 0 to "shot it": "HE SHOT HIS OWN ARMOUR".
- One take: start on Vik and the gun with the post in frame → travel to the armour, still swinging, **smoke covering its front so the result cannot be seen** → pull back past the post to find the five villagers behind a cart, jaws open, a dropped basket still rolling. Nik peeks through his fingers. Vik blows on the gun, pleased with himself.
- Hand-over: smoke drifts across the lens and fills the frame.

**2. The stranger (~12-27 s).** The smoke thins into sea mist: the harbour, some time earlier.
- "never lost a duel": Vik in full costume plants his sword beside a row of five broken practice swords, each with a little ribbon. He adds the fifth.
- "Until a stranger": the ship's bow slides in behind him and its shadow covers him. He turns. Gus walks down the gangplank in his shell.
- "round as a cooking pot": Gus passes a soup pot on a fire; the camera holds both side by side, same shape. A villager looks at one, then the other, and taps the shell with a ladle. All five fold up laughing.
- "crack it in one blow": the crowd parts into a ring as the camera follows Gus and Vik walking. Vik draws. No cut: the ring forms around them.

**3. The duel (~27-33 s).** Same take. Reuse the fixed duel action: the cut lands ON "slid", blade skids off the curve; second swing on "Twice", he spins past and stumbles; Gus turns round and sits, landing on "sat". The villagers' laughing mouths turn to O.
- Hand-over: push into the dark, shiny curve of Gus's shell until it fills the frame. A small light appears in it.

**4. He sees why (~33-47 s).** The light is an oil lamp's reflection: pull back out of the shell's curve into Vik's room at night (we are now looking at his own polished sword guard beside the lamp). Quiet, blue outside, warm inside.
- He lifts his own chest armour to the lamp. Light leaks through the gaps between the plates.
- "hundreds of little plates": camera close on the armour; he pulls one silk cord and a row of plates tips open like shutters.
- "seams for a blade to catch": he draws a small knife across it: *tick, tick, tick*, it stops dead in a seam.
- "one smooth curve": he turns, takes the round cooking pot from the hearth, draws the same knife across it: it glides off. He does it again. He looks up slowly. **This is the explanation. It must be readable with the sound off.**
- Hand-over: push into the lamp flame.

**5. What it cost (~47-55 s).** The flame becomes the forge fire. Nik pumps the bellows, the smith hammers the shell round.
- One travel, left to right, through the workshop and out of the door: horse being led away outside, looking back over its shoulder; Vik does not look, then looks; the smith drops the finished shell over his head; he steps out into the street, proud.
- The same five villagers, same laugh, same ladle on his chest.

**6. The test (~55-71 s).** Same street, the camera keeps following Vik to the harbour.
- "guns": a crate lid opens on matchlocks; a trader fires at a big clay jar, and it bursts. The villagers stop laughing. Vik looks at the jar's pieces, then down at his shell.
- "sold his horse for nothing": he sees the horse in a far field, eating someone else's hay.
- "hung it on a post": **exactly scene 1's framing and set.** He walks back, counting steps; Nik covers his ears; he aims, one eye shut, the cord glows.
- "fired": flash and smoke, same as frame 0. Hold 0.45 s: only smoke and the creak of the post.

**7. The dent (~71-86 s).** Same take. Smoke clears slowly: "No hole. Just one small dent." Push in until the dent is 25% of the frame width; Vik's finger comes in and touches it. His grin appears reflected in the steel.
- Nik arrives with a hammer bigger than his arm and winds up. Vik catches it mid-air, shakes his head, polishes round the dent with his sleeve.
- "Real samurai armour": slow travel along a row of real-looking armours on stands in a storehouse, each with one dent on the chest and light falling on it. Card: "TAMESHI: BULLET-TESTED ARMOUR". On "worth more", a merchant ignores the shiny one with no dent and puts his coins in front of the dented one.

**8. The echo (~86-93 s).** Blossom falls. The camera travels along the queue at the smith's door: the same five, sheepish, each holding a purse. Gus sits on an upturned pot drinking tea.
- Follow the queue to the village edge: a row of posts, a row of new armours, five villagers with guns. They fire one after another, left to right. Vik and Nik wince, then nod.
- The last flash is in scene 1's spot and framing: smoke rolls, the armour swings, **last frame = frame 0**. (For the final shot Vik steps up to fire once more, so the pose matches.)

Hard cuts allowed: into 7's storehouse, out of it into 8, and up to 3 more only if a hand-over fails. No cut between two sentences in the same place.

## Gun safety on screen
Guns only point at a post, a jar, or the ground. Nobody stands behind or beside a target. No blood, no one hurt.

## Audio
- Music: keep the track already chosen for #14 if it loops cleanly to 93 s without shouts; otherwise "Medieval: Minstrel Dance" by RandomMind, CC0, https://opengameart.org/content/medieval-minstrel-dance. Mild, playful. Levels as in WHATIF.md. **It may thin out to almost nothing in scene 4 and during the 0.45 s after "fired"** (the one exception to the no-dip rule).
- SFX (original, Earshot, no whooshes, ≥6 dB under the voice, saved in public/sfx/sam14b/): musket shot (round and short, max −20 LUFS momentary, roll off above 7 kHz), post creak, armour swing jingle, harbour bed, gangplank steps, ladle on steel "tonk" (used twice, same sound), clang + scrape (reuse sam14), sit thump (reuse), night crickets, knife ticks ×3 then stop, knife glide on the pot, forge fire and hammer, horse snort, clay jar burst, coins, five shots in a row at falling level.

## Must not
Any character talking or lip-syncing · a cut on every sentence · real clan crests or flags · mock Japanese lettering · showing the dent or the result before scene 7 · villagers who change between scenes · a scene where nobody moves.

## Fact sheet
| Claim | Source |
|---|---|
| Armourers shot at finished breastplates; the dent stayed as a mark of quality, and tested armour was worth more than untested | Samurai Museum Berlin, articles on tameshi gusoku |
| Many armours with bullet test marks still exist | Wikipedia, "Proofing (armour)" |
| Traditional armour was made of small scales joined with cords, so dense that cords covered the surface | Wikipedia, "Japanese armour" |
| Portuguese traders brought matchlock guns to Japan in 1543 | V&A; Japan Ministry of Land, "Guns in Early Modern Japan" |
| Smooth one-piece cuirasses with a raised centre, "nanban dou", were worn by some samurai; Japanese smiths also made smooth round ones | Wikipedia, "Japanese armour"; sengokudaimyo.com ch. 6 |
| **Simplified:** "seams for a blade to catch". Laced armour protected well; plate also won because it was quicker to make and lighter to look after, and mainly because of guns. Put this in the pinned reply if someone asks | samuraihistoryculture.substack.com; Samurai Museum Berlin |
| Vik, Gus, Nik, the village, the horse and the duel | Invented. In reality the smith usually fired the test shot |

## Upload pack
- **Title:** He Spent Everything on Armor. Then He Shot It.
- **Description:** Everyone laughed at Vik's round steel shell, until he shot it. The bullet-dent part is real: samurai armour was tested this way. #shorts #samurai #history · <music credit if CC BY> · Voice: elevenlabs.io
- **Tags:** samurai armor, bullet tested armor, tameshi gusoku, samurai vs knight, nanban armor, japanese history, history story, animated story, vik vs gus
- **Settings:** Not made for kids · Education · Altered or synthetic: No · Comments on
- **Pinned comment:** "The dent is real history: samurai armour was sold with bullet marks as proof. Would you have shot yours? 🏯"
- **Cover frame:** scene 1, flash and swinging armour

## Build order
1. **Gate:** the voice take; costume and villager sheet; a **story reel**: the whole 90 s with the real voice, simple posed drawings in the real sets, and the real camera path and hand-overs, at half size. Plus scene 4 fully animated. Checks, then STOP. (The flow is judged here, before the expensive animation.)
2. **Build:** full animation, audio, 2-frames-a-second contact sheet, checks, 540p video of the whole Short. STOP.
3. **Full render** after my OK.
