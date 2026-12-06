# Vik vs Gus — Studio Rules (read every session)
Channel: **Vik vs Gus** (formerly Hidden Why) — animated Shorts for a global audience. Two strands, each with its own look: **ancient engineering / "impossible ancient objects"** (flat-geo style, the main strand) and **"What if…"** (peg-doll style, restarted Dec 6 2026; strand rules in WHATIF.md). Nik asks, Vik bets and always loses, Gus shows the answer in the world.
ONE reusable studio. Never create a new project per Short. Each Short = a brief in /briefs + its voiceover in /audio.
**Before starting any Short, read LESSONS.md** (everything fixed on Short #1: hook, no voids/flat frames, inserts, mix levels, render pitfalls, partial re-render, script & story rules). Check against it before showing stills.

## Stack
Remotion, 1080x1920, 30 fps. Ancient-engineering Shorts use the flat-geo engine (src/flatgeo + src/cine, SVG); "What if" Shorts use the peg-doll engine (src/pegdoll). No AI video generators.
Retired (kept for old Shorts only): three.js toon sets, and Google Flow clips. They live in
public/flow/<NN>/ (README.md maps clip -> lines), are cut to the VO (trim or hold, never speed-ramp),
upscaled with lanczos (scripts/flow_prep.py) and assembled by the shot list (`"flow"` shots, src/scene/FlowScene.tsx).
Flow clips: no text. Dialogue only for lines marked [FLOW] in the brief (keep that clip's speech at −14 LUFS, duck music under it, don't render those lines in Chatterbox); all other Flow audio is ambience only (−30 LUFS). Keep children away from medicine/pills in prompts (the safety filter blocks those).

## Cast (reusable rigs; reskin outfits per story, keep faces/colours)
- Nik: asks the question in the hook. Small kid, oversized round head, orange kurta, cowlick. Wide eyes, points.
- Vik: the mocker, guesses wrong 3 times, proven wrong at payoff. Tall, lanky, teal jacket, smug half-lidded eyes, raised eyebrow. Arms crossed, smirk.
- Gus: old craftsman, never explains, only shows. Short, round, white beard, cream shawl, small round spectacles. Calm nod, tiny smile.
Names changed Nov 2026: Nik was Milo (and before that Chotu), Gus was Dada (Short #1 audio and its captions still say the old names; no published caption says Milo).
Model sheet + hard rules: **CHARACTERS.md** (read before any Short; check every still against public/characters/sheet.png).
Poses: idle, talk, point, laugh, cross-arms, shock, nod.

## Look
- **Strand styles:** "What if…" Shorts use the **peg-doll** cut-out style (src/pegdoll; see WHATIF.md). Ancient-engineering Shorts use the rule below.
- **Ancient-engineering style (since Dec 2026): flat geometric 2D, the approved v3 engine (src/flatgeo + src/cine).** No outlines, matte flat shapes, multiplane camera with depth of field, rim light and cast shadows, IK character rig with springs, 6-shape lip sync. Explanations are in-world props (rulers, gauges, counters, stacked figures). Renders: cache far layers per shot, 2× only for close-ups. The older look (4 px outlines in lit 3D toon sets, Shorts 01–07) and Google Flow (Short 08) are retired.
- Palette: warm saffron-gold key light, deep indigo-teal shadows, never pure black. Accent #F2A33A.
- Camera low, wide, always gliding; a cut or strong camera move every 2–3 s, 3+ object inserts per Short. Helpers: dolly, orbit, push-in.
- Sets: flat-geo multiplane layers (far / mid / near), 8+ props per set, god rays, soft particles, subtle grain. Old 3D playbook (.claude/skills/cartoon-3d-short) is for Shorts 01–07 only.
- Captions: bold white, dark outline, sentence case, 1–2 words at a time, ~68 px, centred at 70% height (nudged within 62–86% only to keep off faces), synced to the voiceover.
- Title cards: indigo panel, #F2A33A border, small upper label + big lower word.
- Ending: hold payoff 0.5 s, hard cut so it loops into the first frame.

## Audio
- Voiceover (since Dec 6 2026): **ElevenLabs eleven_v4** via `scripts/vo_blocks.py` / `scripts/voiceover.py` (key `ELEVENLABS_API_KEY` in .env), with-timestamps endpoint for captions, audio tags ([curious], [smug], [calm]…) as written in the brief. Free plan: the API only allows built-in voices, so Charlie voices everything (tags set Nik/Vik tone); library voices (Edward for Vik, Piku for Nik, IDs in voice.json) need Starter. On any 401/403/"unusual activity" error, stop at once. Free = non-commercial: descriptions end "Voice: elevenlabs.io". No time-stretch; if long, cut words, never speed up. ~160–175 wpm; script 110–135 words; final ≤55 s (hard cap). Chatterbox is retired (Short #10 test was flat and slow).
- Pauses between sentences: 0.25–0.4 s in the first 15 s; never over 0.5 s anywhere. No mid-video music dip.
- Word timestamps: if the engine gives none, captions come from forced alignment of the final MP3 to the brief's script (scripts/align.py, faster-whisper; fallback: ffmpeg silencedetect).

### Sound sourcing (CC0 only; Freesound is out — it blocks the cloud machine)
- Order: 1) Kenney CC0 packs (kenney.nl blocks the cloud machine too, so use Kenney's own uploads on opengameart.org); 2) OpenGameArt.org filtered to CC0 (search with field_art_licenses_tid[]=4, then confirm CC0 on the item page); 3) Wikimedia Commons CC0/PD as a fallback (upload.wikimedia.org currently answers 429 to the cloud machine).
- Audition the top 3 per cue (duration, loudness, noise floor/SNR) and pick the cleanest. Store as public/sfx/<name>.mp3.
- Log every file in public/sfx/credits.json: name, source, file, author, URL, license. CC0/PD only, never CC-BY or NC.
- NO whoosh/swoosh sounds, ever.
- Library (reusable for all Shorts): rain-soft (light rain ambience, loopable) · coin-scrape · crickets · anvil · metal-ting · pop-soft · drip · shimmer (soft magic sparkle) · gate-creak · ding (cartoon) · footsteps-stone · crowd-murmur-soft (still missing).
- Music: public/sfx/music.mp3, a playful CC0 loop of 30 s or more (now: "Children's March Theme"; no CC0 pizzicato found). If nothing fits, ask the user.

### Mix (strict) — `scripts/mix.py <slug> <out.wav>` builds it and writes a .levels.json LUFS report
- Voice -14 LUFS.
- Music the whole time, 8–10 dB under the voice, ducked a further 3 dB under speech, never below voice -12 dB; music peaks <= -15 dBFS, 0.3 s fade-in.
- Exception: serious beats may dip music below the 12 dB floor (e.g. ~18 dB under the voice for one line), declared in the shot list as `musicDip` with `floorExempt`. Since Dec 2026: no dips mid-video (retention rule); only at the payoff, if at all.
- Every SFX at least 6 dB under the voice.
- Rain at -32 LUFS, fading out at the first cut.
- Nothing peaks above the voice.

## Build checks (from analytics Dec 6 2026; details in LESSONS.md §12, which replaces §11's numbers)
1. Frame 0 = the strange object itself, in motion. No title card, establishing shot, cast intro or fade-in.
2. Hook question on screen from 0 s, 6 words or fewer, large and centred (same words as the VO hook).
3. Vik's bet / first guess, with the stake on screen, lands by 5 s.
4. The line after the bet is under 10 words; the first attempt is shown on screen by 8 s.
5. Numbers, dates and sizes appear as on-screen cards over the action, never only in the VO.
6. Voice: ElevenLabs eleven_v4 (no stretch, never sped up), 110–135 words, final ≤55 s (hard cap).
7. No pause over 0.5 s anywhere (0.25–0.4 s in the first 15 s); no music dip mid-video.
8. No shot longer than 3 s in the first 15 s; cut on sentence boundaries.
9. No end card, no fade-out. The last shot matches shot 1's framing and the last line leads back into the hook question, so the loop is seamless.
QA on every preview and render:
- Contact-sheet frames at 0, 1, 2, 5, 8, 10, 15 s: each shows the exact noun being spoken; none empty or text-only.
- Report: time the bet lands, time the first attempt is visible, word count, VO wpm, longest pause, total length.
- If any of checks 1–7 or 9 fails: STOP and tell Aman before the full render. If it runs long, cut from the 5–20 s setup first.

## Workflow per Short
1. Read /briefs/<slug>.md and /audio/<slug>.mp3.
2. Build scenes exactly per the shot list.
3. Show me 6 stills (one per beat) and a 10 s opening preview with the mix before the final render.
4. QA: `python3 scripts/qa/sheet.py <slug>` must show zero flags; look at the contact sheet too.
5. Render to /out/<slug>.mp4 (`bash scripts/render.sh <slug>`), commit and push.
6. Later fixes: partial re-render only (`python3 scripts/splice.py <slug> <shot-id> ...`, or `--audio-only`).
