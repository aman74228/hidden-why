# <Title>
slug: <slug>   (voiceover goes to /audio/<slug>.mp3, shot list to /src/shots/<slug>.json)

**Style: flat geo v3 (house style for all Shorts): match `out/flatgeo-v3-08.mp4` (FlatGeoV3Test08) and `out/flatgeo-v3/motion-test.mp4`; 2–3 explanation beats with numbers on real objects (props3.tsx). Never peg-doll.**

## Hook
Nik asks: "<the question>"

## Script
<Exact voiceover text, as recorded on ElevenLabs. Captions are aligned to this.>

## Brief standard (copied from WHATIF.md; every brief follows it)
Every brief gives Claude Code nothing to guess. Each shot has a spec block with:
1. **Time / lines** (from the VO timestamps; cut on sentence boundaries).
2. **Lens + camera height + angle** (e.g. 35 mm, knee height, low).
3. **Layout in % of frame** (x from left, y from top, size as % of frame width): every character, key prop and card.
4. **Light:** key (colour, side), rim (colour, which edges), background (bokeh, god rays). Night shots: never crushed; mid and far layers must stay readable.
5. **Acting:** pose, hands, expression, eye line, the action on which word, anticipation/overshoot/settle beats.
6. **Camera move:** one move, start → end values (e.g. push-in 100% → 106%).
7. **Cards and caption:** exact text, position, timing; caption height (62–86%, off faces).
8. **SFX on the frame** where it lands.
9. **Must not contain:** anything that would break the shot.
10. **Style anchor:** the v3-08 shot to match for lighting/depth.

### Known pitfalls (check every still against this list)
- Captions on faces → auto-nudge within 62–86% height.
- Night grades crushed to murk → every shot keeps mid/far contrast; every close-up has a rim light and bokeh.
- Floating props → every prop is held or rests on a surface with a contact shadow.
- Custom hand shapes (blades, mittens) → only the v3 rig hands.
- Clothing that doesn't follow the IK limbs (sleeves as separate tubes = "four arms") → sleeves are part of the arm segments.
- Placeholder shapes (flat pill clouds, grey bars) → real v3 layered clouds or nothing.
- Stray limb fragments at frame edges → crop on joints or keep the limb whole.
- Frame-1 motion too subtle for a phone → the strange object moves ≥6% of frame height or scales ≥15% in the first 2 s.
- Counts on screen must match the card exactly (30 beads = 30 beads).
- Wrong outfits → check every character against sheet.png (Gus: cream shawl, not apron).
- "…" in VO lines makes Charlie drag → use commas, keep "…" only where the brief marks a timed pause.
- Explanation objects too small to read on a phone → the counted object (beads, Viks, balloons) is ≥4% of frame width each, and the whole prop sits in the middle 80% of the frame.
- Props that read as something else (sand ball looking like a cookie) → colour and texture must say the material (sand = pale tan, grainy, damp patches).
- Disembodied limbs entering from the edge → show the rig hand with contact, or don't show the limb.
- Shirt cuffs drawn as big white blocks look like held sticks → cuffs ≤ hand width.
- Empty sky shots (over ~40% of frame with nothing in it) → the subject (fragments, ring) fills the void.
- Loop shot expression must match S1 frame 0 exactly (pose, eyes, mouth), not just the framing.
- Payoff needs its 0.5 s hold → leave a 0.4–0.5 s gap after the payoff line in the VO (gaps ≤0.5 s are allowed).
- Partial faces at frame edges read as creepy → full head, clean over-the-shoulder, or nothing.

### Self-QA before every stop
Before sending any stills, previews or renders, Claude Code checks each frame against its shot's spec block and the pitfalls list, fixes every fail, and sends a pass/fail table (shot × check) with the stills. Aman only sees work that already passes.

## Beats (story order)
1. Hook — Nik asks
2. Vik's bet, stake on screen by 5 s
3. Attempts / wrong guesses
4. Gus shows (never explains)
5. Payoff — Vik proven wrong, ding, hold 0.5 s, hard cut to loop

## Shot spec blocks (one per shot, timed to the final VO)

### S1
1. Time / lines:
2. Lens + camera height + angle:
3. Layout (% of frame: x from left, y from top, size as % of width):
4. Light (key colour/side, rim colour/edges, background):
5. Acting (pose, hands, expression, eye line, action on which word; anticipation/overshoot/settle):
6. Camera move (one move, start → end):
7. Cards and caption (exact text, position, timing; caption height 62–86%, off faces):
8. SFX on the frame:
9. Must not contain:
10. Style anchor (v3-08 shot):
