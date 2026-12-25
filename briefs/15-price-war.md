# Brief #15: They Tried to Bankrupt Him. So He Bought Everything They Sold.
Slug `15-price-war` · Channel Vik vs Gus · Storyteller tale, one narrator, nobody on screen speaks · 243 words, about 79-84 s, hard cap 88 s
Start from `claude/story-14-samurai-armour`, new branch `claude/story-15-price-war`.
Read `.claude/skills/vvg-director/SKILL.md` first. It wins over this brief on craft; this brief wins on story and content.
Style: flat geo v3, `rig="v2"`, `physics.tsx`, `moves.ts`, `duo()`/`FRAME`. vidIQ title score 97.

## Story in three sentences
Vik sells his salt too cheaply, so thirty giant companies flood his town at a loss to ruin him. Gus shows him that the same jar costs three times more across the sea. So Vik secretly buys all of theirs, ships it back and sells it to their own customers, and the harder they attack, the richer he gets.

## The one question
"Why would he buy from the men who are ruining him?" Asked in the first line, answered only in scenes 4 and 6.

## Script. One narrator, one request, one take
> [warm storyteller, amused] A shopkeeper named Vik spent his last coins buying jars from the men trying to ruin him. Then he asked for more. The town thought he'd gone mad.
> You see, Vik made bromide, a salt for bad nerves, and sold it for thirty-six cents. Across the sea, thirty giant companies had agreed to charge forty-nine. So when Vik's jars turned up in their shops, a man in a tall hat came knocking. [low, mock-serious] Stop, or we'll ruin you. [amused] Vik showed him out.
> [tense] So the giants flooded his town with their jars, for fifteen cents. Now everyone walked straight past Vik's door.
> [quieter, curious] That night, an old sailor named Gus set one of the giants' jars beside him. Here, it cost fifteen cents. Then he pointed at his ship. Back home, the same jar cost forty-nine. They lost money here, and made it back there.
> [picking up, delighted] So Vik bought every jar in town. Little Nik, his errand boy, soaked off the labels, and Gus sailed them back across the sea.
> There, Vik sold the giants' own salt to their own customers, for twenty-seven cents. The more they sent to crush him, the more he had to sell.
> [warm, sincere] And it really happened. In 1905, Herbert Dow did this to a real cartel. Within four years they'd made peace, and his little company became one of the biggest chemical companies on Earth.
> [amused] So if a giant ever tries to ruin you, buy everything he's selling. Then ask for more.

**Voice:** ElevenLabs `eleven_v4`, Charlie `IKne3meq5aSn9XLyUdCD`, settings from `voice.json`, with timestamps. First check remaining credits (free call); if fewer than 3,000, stop and tell me. Max 2 takes, keep the one that flows better. Holds: 0.35 s after "mad", 0.40 s after "ruin you", 0.45 s after "forty-nine" in the Gus paragraph, 0.35 s after "sell". No other gap over 0.25 s. No stretching. Over 88 s, or any 401/402/403/"unusual activity": stop, no retries.
Listen for: "bromide" = BROH-mide, "Dow" rhymes with "now".

## Look: new for this Short
#14 was one long sunset. This one must not look like it. Each scene has its own light:
- **Town (Vik's side), day:** clear teal sky, cream clapboard shops, brick-red roofs, wooden pavement, telegraph poles. About 1905, a small American harbour town. No flags, no real brands.
- **Scene 3:** the same street under flat grey drizzle.
- **Scene 4:** night dock, deep blue, one warm lantern.
- **Across the sea:** tall narrow stone houses, cool blue-green roofs, pale morning.
- **Scene 7:** golden workshop interior, then the town in warm dawn.

**Colour code, so it reads with no sound:** Vik's label = orange with a white sun. The giants' label = black with a grey top hat. Orange means Vik, black means giants, everywhere.
**Prices are always real signs in the world:** hand-chalked slates or flip-number boards, one big number and ¢, at least 9% of frame width. Never a floating graphic.

## Cast (same faces and builds as always, new clothes)
- **Vik:** cream shirt, sleeves rolled, mustard waistcoat, green shop apron, sleeve garters. Hair as always.
- **Gus:** navy sailor's coat with two rows of buttons, flat blue cap, white beard. **Draw his cap and coat for the side view as well** (`GusSideCtx`), and make a turnaround sheet like `GusTurn14`.
- **Nik:** too-big flat cap, braces, rolled trousers.
- **The tall-hat man:** grey villager rig, black coat, very tall hat, cane. Stiff and proud, never evil or a national stereotype.
- **Townspeople:** the five villager rigs in 1905 clothes (shawl, straw boater, bowler, apron, braces). The same five all through.
- **The thirty giants:** only their thirty tall hats round one very long table, faces in shadow.

## New props
Glass pound jar with white crystals (orange label / black label / bare), wooden crate of 6 jars, handcart, shop front with door bell and window shelf, flip-number price board, chalk slate, washtub with suds, coin purse with real coins, long table with 30 hats, Gus's small steamship (reuse `ShipBow`, `Pier`, `Sea`), lantern (reuse).

## Scenes (8 scenes, at most 5 hard cuts; times are estimates, take real ones from the VO)
Every noun is on screen 3-5 frames before its word.

**1. The mad act (0-9 s). Town street, day. One take.**
- *Frame 0:* Vik has just slapped his purse upside down on the giants' black cart. **Coins are in mid-air** (`toss`), bouncing on the boards. In his other arm is a leaning tower of five black-label jars.
- Card, frame 0 to "ruin him": "HE BOUGHT FROM HIS ENEMY".
- "Then he asked for more": he points at the cart with his chin; the cart seller (tall-hat man) slowly puts a sixth jar on top. The tower leans, Vik steps under it to save it: weight goes to one leg, knees bend, the top jar slides and stops.
- "The town thought": pull back past the cart. The five townspeople stare. One taps his temple. Nik slaps his forehead. Behind them, Vik's own shop, its window full of unsold orange jars.
- **Hide:** no hint of why he is doing it.
- Hand-over: the camera pushes into one black jar in his arms; its white crystals fill the frame.

**2. How it began (9-25 s). One take, then one cut.**
- The white crystals are now pouring from Vik's scoop into an orange jar: his tidy shop, morning, busy. "bad nerves": a trembling man with a rattling teacup takes a pinch in water and his cup goes still (small joke, no medical claim). The board flips to **36¢**.
- "Across the sea": the camera follows a jar out of the window, along the pier and over the water (one travel, near waves, middle ship, far coast) to the long table: thirty tall hats turn at once. Their board flips to **49¢**, all hats nod.
- "Vik's jars turned up": one orange jar rolls down the long table and stops against a cane. Thirty hats lean in.
- **Hard cut** on the cane knocking: Vik's shop door. The tall-hat man fills the doorway, his shadow covers Vik. He lays the orange jar on its side with one finger.
- "Vik showed him out": Vik stands the jar up again, opens the door politely, bell rings; the man's hat hits the door frame on the way out and he has to catch it.

**3. The flood (25-31 s). Same street, drizzle starts.**
- Black carts roll in from both sides, one behind the other, crates thump down and splash. The price board flips 49 → 36 → **15¢**, each flip harder.
- "walked straight past": the five townspeople come out of Vik's shop direction, turn on their heels and cross the street to the black stall. In Vik's window, the sun on the last orange label looks out at the rain. Vik turns his door sign round and his shoulders sink.
- Hand-over: the camera follows a raindrop off the awning into a puddle; the puddle's ripple becomes the harbour water at night.

**4. Gus shows him (31-47 s). Night dock, no cuts. THE EXPLANATION: it must be clear with the sound off.**
- Vik sits slumped on a mooring post. Gus comes into the lantern light and sets a black jar on a barrel. *Clink.* He says nothing.
- "Here, fifteen": Gus chalks **15¢** on the barrel and puts a small pile of coins beside it.
- "pointed at his ship": he takes Vik's chin and turns his head to the ship. On its side hangs a slate from its home port, showing the same black jar and **49¢**. He puts a pile more than three times taller on the gangplank.
- "the same jar": Gus carries the same jar from the small pile to the tall pile and back. Vik's eyes follow: small, tall, small, tall. **0.45 s hold: Vik stops breathing, then his back straightens.**
- "lost money here, made it back there": the ship rocks; coins slide off the small pile through the planks into the water, *plop, plop*; on the other side the tall pile stays dry. Vik grabs the jar and kisses it. Gus is already rolling up his sleeves.
- Hand-over: Vik runs along the dock towards the camera, night turns to morning behind him, and he arrives in scene 1's street.

**5. Every jar in town (47-56 s).**
- **Exactly scene 1's moment and framing**, now understood: coins fall, the tower grows. Then faster: crates on the handcart, on Nik, on the townspeople. The black stall is swept empty; the tall-hat man looks at his full purse, delighted.
- Camera follows the handcart round the corner into the yard: Nik, up to his elbows in the tub, soaks jars; the black labels float off, one sticks to his cheek. Orange labels go on, slap, slap, slap.
- "Gus sailed them": the crates swing aboard on a rope (a real pendulum), the ship sinks lower with each one, Gus pulls the whistle.

**6. Back where they came from (56-66 s). Across the sea.**
- The ship slides in. On the quay Vik's little table stands right in front of a grand shop with a black awning and **49¢**. Vik flips his own slate: **27¢**. The queue leaves the grand shop one by one, politely, hats raised.
- "The more they sent": one travel shows the whole loop in one picture. Near: a ship full of black crates leaves. Middle: Gus's ship full of orange crates arrives. Far: the coast. The two ships pass, both blow their whistles, Gus waves.
- In the grand window the thirty hats look at the jar with the orange label. One peels a corner: black underneath. All thirty turn to look at each other.

**7. The real one (66-77 s). Hard cut.**
- A real-looking 1900s workshop: brine trickling over a hung burlap cloth, wooden vats, a man seen from behind in shirt sleeves (**Herbert Dow, never his face**), jars in rows. Card: "HERBERT DOW · MICHIGAN · 1905".
- "made peace": two hands shake over a map, a jar in the middle.
- "biggest on Earth": the same window, seasons pass; the one shed becomes five, then chimneys to the horizon (one slow pull-back). No company logo.

**8. The echo (77-83 s).** Hand-over: the pull-back ends in Vik's town.
- The tall-hat man, his hat crushed, sets down another cart of black jars. Vik turns his purse over. Nik already holds out both arms. Gus leans on his ship, eating an apple.
- "Then ask for more": Vik points with his chin. **Last frame = frame 0:** coins in the air, tower of five in his arm.

Allowed hard cuts: the door knock (2), into 6, into 7, and at most two more only if a hand-over fails. List each with its reason.

## Physics that decides if this looks good
- **Coins:** `toss` with bounce, spin and different sizes; they land and lie still. They never vanish.
- **Jar tower:** a stack of separate jars, each one leaning a frame after the one below. Vik balances under it with his hips and feet, not only his arms.
- **Weight:** a crate needs bent knees, a slow start and a late stop; one jar is light. Ship and cart dip when loaded.
- **Crystals** pour as a stream with a heap that grows, never a flat white shape.
- **Water:** drizzle, suds, ripples as small shapes in motion. Nothing is a see-through oval.
- Hands hold every jar at its side or under its base. No jar floats, no jar passes through an arm.

## Audio (manage all of it)
- **Music:** "Confusement Rag" by skrjablin (Martin Nilsson), CC0, https://opengameart.org/node/25403, file `confusement_rag5.mp3`. Honky-tonk ragtime, right for 1905. If it is too busy under the voice or shorter than the film with no clean join, use "The Adventurer's Rag" from the same page. Check that the page still says CC0 and save it in `credits.json`. Cut 2-4 kHz by 4 dB, −32 LUFS. Softer in scene 4.
- **Voice** −14 LUFS. Final mix about −14 LUFS, peak under −1 dBFS.
- **SFX** (original, Earshot, `public/sfx/war15/`, no whooshes, at least 6 dB under the voice): coins bouncing on wood, glass jar clinks (4 different), door bell, cane knock ×3, flip board clack, cart wheels, crate thump, drizzle bed, night water and rope creak, chalk, coins dropping in water, tub splash, label slap, ship whistle (short, soft), gull, crowd murmur, handshake pat.

## Must not
Characters talking or lip-syncing · flags, accents, national caricature · any real logo · Dow's face · a graphic, arrow or chart floating on screen · empty frames · a sunset like #14 · a held pose of Gus between turn 0.6 and 0.75.

## Fact sheet
| Claim | Source |
|---|---|
| About 30 firms in the cartel; it held the price at 49¢ a pound; Dow sold at 36¢ in the US | FEE, "Herbert Dow and Predatory Pricing"; Wikipedia, Herbert Henry Dow |
| A cartel agent came to Dow's office and threatened to run him out of business | FEE; ICIS |
| In 1905 the cartel sold in the US at 15¢ | FEE; Levenstein, "Do Price Wars Facilitate Collusion?" (15¢, about half the going price) |
| Dow secretly bought it, repackaged it and sold it in Europe, at 27¢ | American Chemical Society landmark booklet on Dow's bromine (secret buying, repackaging, Europe); FEE (27¢) |
| Peace: an agreement in November 1908 | Levenstein |
| Bromide was a popular calming medicine then | Levenstein |
| Dow Chemical was among the three largest chemical producers in the world in 2021 | Wikipedia, Dow Chemical Company |
| **Simplified:** Dow also stopped selling in the US and sent his own product abroad, and Europe's price fell during the war. In the 1908 deal each side stayed out of the other's market | FEE; Levenstein. Levenstein's paper does not mention the resale trick |
| Vik, Gus, Nik, the town, the dock lesson | Invented |

## Upload pack
- **Title:** They Tried to Bankrupt Him. So He Bought Everything They Sold.
- **Description:** Thirty giant companies sold at a loss to ruin one small shop. So he bought it all. Vik, Gus and Nik are made up, but Herbert Dow really did this to a cartel in 1905. #shorts #history #business · Voice: elevenlabs.io
- **Tags:** herbert dow, price war, cartel, predatory pricing, business history, history story, animated story, animated history, true story, vik vs gus
- **Pinned comment:** Smart, or sneaky? He sold them their own product. Would you have done it? 👇
- **Settings:** Not made for kids · Education · Altered content: No · Comments on
- **Cover frame:** frame 0, coins in the air and the leaning tower

## Build order: one gate, then the finished film
**GATE:** voice take · cast sheet and Gus turnaround · story reel of the whole film (real voice, real sets, real camera and hand-overs) · **scenes 1 and 4 fully animated, at 1080×1920** (one shows the physics, one the explanation). STOP.
**BUILD:** after my OK, everything else fully animated, all sound, all checks, one 1080×1920 render.
**Before each send:** framing check PASS, rig check on every scene, contact sheet at 2 fps (6 fps for scenes 1, 4, 5), mute watch-through of scene 4. Fix what you find yourself, then send one QA table.
