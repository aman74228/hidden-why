# Brief #7: What If the Ocean Had No Salt?
Slug: `07-ocean-salt` · Series: **What if…** · Global audience · Target 55–65 s
Read CLAUDE.md (Build checks), LESSONS.md §10–11 and CHARACTERS.md first. Cast: **Nik**, **Vik**, **Gus**.
Footage: Google Flow clips `public/flow/07/01.mp4`–`09.mp4` (720x1280, 8 s each).

## Voice plan
- **[FLOW]** lines are spoken inside their Flow clip (keep at −14 LUFS, duck the music, don't render them in Chatterbox).
- All other lines: Chatterbox (default voice, base exaggeration 0.5, cfg 0.3, seed 1750), line by line, whisper-checked, then a pitch-preserving stretch of **0.90**. Never speed up.
- Pauses: 0.25–0.4 s in the first 15 s; 0.5–0.6 s only before the payoff.
- Target: ≤200 wpm overall incl. pauses, final 55–65 s. Report the wpm, the length and the time the bet lands.

## Script (176 spoken words: 163 narration + 13 [FLOW])
| # | Who | Line | Exag. | Pause after | Clip |
|---|---|---|---|---|---|
| 1 | **[FLOW] Nik** | What if the ocean had no salt? | — | 0.25 s | 01 |
| 2 | **[FLOW] Vik** | Great! Free drinking water for everyone! | — | 0.25 s | 02 |
| 3 | Narrator | Vik bets his ice cream it would be perfect. | 0.7 | 0.3 s | 02 (tail, ice cream on screen) |
| 4 | Narrator | But the sea holds so much salt that, spread over all the land, it would stand taller than a forty-storey building. | 0.55 | 0.3 s | 03 |
| 5 | Narrator | So when it vanishes, the water turns crystal clear… and the fish start to panic. | 0.6 | 0.35 s | 04 |
| 6 | Narrator | Their bodies are built for salt. In fresh water, most sea creatures soak up too much water and can't cope. | 0.55 | 0.35 s | 05 |
| 7 | Narrator | Then the currents stall. Salt makes cold water heavy, so it sinks, and that sinking drives a giant conveyor belt of water around the planet. | 0.55 | 0.35 s | 06 (start) |
| 8 | Narrator | Gus pours salty water into a tank. It plunges straight to the bottom. Fresh water? It just drifts near the top. | 0.6 | 0.4 s | 06 (the demo) |
| 9 | Narrator | Without that conveyor, warm water stops flowing north, so some northern coasts get much colder. | 0.5 | 0.35 s | 07 |
| 10 | Narrator | And fresh water freezes before salty water does, so the sea starts to ice over. | 0.55 | 0.55 s | 07 (harbour freezing) |
| 11 | Narrator | And Vik's ice cream? Frozen solid, on a frozen beach. | 0.75 | 0.4 s | 08 (payoff) |
| 12 | Narrator | So next time you get a mouthful of sea water, ask… | 0.6 | none (loop cut to frame 0) | 09 |
If over 65 s: shorten pauses first (min 0.25 s), then cut "Then the currents stall." from line 7.

## Build checks (must pass before the full render)
1. **Frame 0 in motion:** clip 01 opens mid-action (Nik scooping sea water). No title card, no fade.
2. **Hook text, 0–2 s:** large, centred: **"NO SALT IN THE SEA?"** (5 words).
3. **Bet by 5 s:** Vik's [FLOW] line with the ice cream on screen. Trim 01 to Nik's line only (~2.5 s). If it lands later, STOP and report.
4. **No shot longer than 3 s in the first 15 s:** split clips 02–04 into 2–3 framings (cuts or punch-ins), on sentence boundaries.
5. **The noun on screen:** at 0/1/2/5/10/15 s the spoken noun is visible (sea water / ocean, ice cream, salt pile, clear water / fish).
6. **Payoff:** Vik is the loser. He never laughs or celebrates after line 7 (LESSONS §10). Ding on his defeated face.
7. **Loop:** clip 09's last frame hard-cuts into frame 0 of clip 01.

## Shot list (re-time to the real VO; trim or hold, never speed-ramp)
| # | Clip | Lines | Use | On-screen |
|---|---|---|---|---|
| 1 | 01 | 1 | Nik at the shoreline scoops sea water, tastes it, pulls a salty face, asks | Hook "NO SALT IN THE SEA?" 0–2 s |
| 2 | 02 | 2–3 | Vik on a beach towel with an ice-cream cone, "Great! Free drinking water for everyone!"; punch-in on the cone for line 3 | Card: "THE BET: VIK'S ICE CREAM" |
| 3 | 03 | 4 | A layer of white sea salt covering the land, as high as the top of a 40-storey tower beside it; the cast tiny at its foot | Card: "OCEAN SALT ON LAND → 150 M+ DEEP" |
| 4 | 04 | 5 | Underwater reef: salt sparkles rise and vanish, the water goes glass-clear, the fish look around | — |
| 5 | 05 | 6 | Cartoon fish puffed up and queasy, coral paling (gentle, no dead fish) | — |
| 6 | 06 | 7–8 | Gus's demo: two glass tanks; blue salty water plunges and swirls to the bottom, blue fresh water drifts on top | Labels under the tanks: "SALTY" / "FRESH" (big, legible) |
| 7 | 07 | 9–10 | A northern harbour town: snow blows in, the harbour water freezes around the boats | — |
| 8 | 08 | 11 | Payoff: Vik shivering on an icy beach, knocks his rock-hard ice cream on the ice (clonk) and slumps | Ding on Vik's face |
| 9 | 09 | 12 | Nik at the shoreline about to scoop sea water (matches frame 0) | — |

## SFX (CC0 only, no whooshes)
Waves and gulls ambience (01, 02, 09, from clip audio at −30 LUFS), salt sparkle (shimmer + pop-soft, 04), bubbles (04, 05), pour + plunge gurgle (06), wind and ice creak (07), ice clonk (08), ding (payoff only).

## Fact sheet
| Claim | Source |
|---|---|
| Ocean salt spread evenly over Earth's land would form a layer more than ~150–166 m (500 ft) thick, about a 40-storey building | NOAA Ocean Service, "Why is the ocean salty?"; USGS Water Science School |
| Seawater is about 3.5% salt (≈35 ppt) | NOAA Ocean Service |
| Salinity and temperature set seawater density, and density differences drive the deep "thermohaline" conveyor | Wikipedia, "Thermohaline circulation"; NOAA GFDL; Penn State METEO 3 |
| Salt water's freezing point is lower than fresh water's (it can be below −2 °C) | Britannica, "Seawater: density"; Wikipedia, "Thermohaline circulation" |
| Most marine creatures are adapted to salt water (osmosis) and can't cope with fresh water | General marine biology (kept at "most … can't cope") |
| **Nuance:** a thought experiment. We say "some northern coasts get much colder" (the conveyor carries heat north) and "the sea starts to ice over" (fresh water freezes at 0 °C, not ~−2 °C), never a full ice age or a date. | — |
| Vik's bet, the ice cream, the vanishing salt | Invented cartoon storyline |

## Upload pack
- **Title:** What If the Ocean Had No Salt?
- **Description:**
  The ocean holds enough salt to bury every continent under a layer taller than a skyscraper. So what happens if it all disappears?

  #whatif #ocean #science
- **Tags:** what if the ocean had no salt, why is the ocean salty, ocean salt, ocean currents explained, thermohaline circulation, what if, science explained, animated what if, ocean facts, hidden why
- **Settings:** Not made for kids · Education, Type: Concept overview · Altered or synthetic: No · Comments on
- **Pinned comment:** "Would you still drink it? 🌊🧂"
- **Thumbnail frame:** Vik on the frozen beach with his rock-hard ice cream
- **Schedule:** the next free slot after #6 (weekdays 3:30 AM IST = 5 PM ET; weekends 11 PM IST)
