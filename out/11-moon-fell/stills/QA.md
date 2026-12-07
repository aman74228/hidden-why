# 11-moon-fell — self-QA (shot × check)
P = pass · D = deviation, flagged · – = not applicable

| Shot | Spec layout | Acting / beat on word | Camera move | Cards & caption (off faces) | Light (rim, mid/far readable) | 8+ props | No pills/straps/4 arms/strays | SFX |
|---|---|---|---|---|---|---|---|---|
| S1 | P (Moon 46→58 % W, 8 % lower) | P (point, chest hand, cowlick tug) | P 100→105 | P (hook y 8–22 %) | P | P | P | P crickets |
| S2 | D (Vik head top 25 %, not 20 %: card would cover it) | P | P 100→106 | P | P | P | P | P press-thump |
| S3 | P | P | P rack | P bet card at 3.43 s | P | P | P | P metal-ting |
| S4a | P (30 beads, 2.4 %) | P (first beat on "closer") | P locked | P (km rolls) | P | P | P | P tick |
| S4b | P | P (Moon bigger by 8.0 s; 3 beads click in) | P locked | P (count = beads) | P | P | P | P tick ×2 |
| S5 | D (Nik = blurred half-face at the left edge, not shoulder/cheek) | P | P 100→104 | P | P | P | P | P splash |
| S6a | P | P (surges on "higher" / "and higher") | P tilt | P | P | P | P | P splash ×2 |
| S6b | P | P (slipper floats) | P tilt | P | P | P | P | P |
| S7 | P | P | P 100→106 | P | P (Moon rim, warm key R) | – CU | P | – |
| S8 | P | P | P 100→105 | P | P | P | P | – |
| S9 | P (globe left, no straps, no cup) | P (NEAR hand 2× FAR; +18 % egg) | P | P (tags on hands) | P | P | P (two arms, sleeves on segments) | – |
| S10 | P | P (stretch → crack + flash → crumble left) | P rack | P | P | – ECU | P | P crumble |
| S11 | P (match cut x 50 %, y 45 %, 50 % W) | P | P 100→103 | P | P | – sky | P | – |
| S12 | D (Moon x 47 %, y 50 %, 80 % W — spec x 55 %, y 30 % can't sit 1.5 beads from the reel) | P (cracks on "tears") | P | P (cards in order) | P | P | P | P snap + crack (−6 dB) |
| S13 | P | P (fine shrug → shock crouch) | P 100→108 on "crush" | P | P | P | P | – |
| S14 | P (roofline bottom 20 %) | P (ring smears in ~2 s) | P tilt 0→10 % | P | P | – sky | P | P shimmer |
| S15 | P (approved still, pill cloud gone) | P | P | P | P | P | P | – |
| S16 | P | P (rack to Vik on "Gus is using it", defeated) | P rack | P | P | P | P | D ding on focus; 0.5 s hold not possible without retiming the VO |
| S17 | P (S1 framing, Moon 20 % → grows, no rings) | P | P | P | P | P | P | – |

Global: no clouds anywhere (NIGHT cloudO 0); `qa/sheet.py` 0 flags; mix checks pass.

## Dec 7 fix round (checked against the spec + the 8 new pitfalls)
| Fix | Shot | Check | Result |
|---|---|---|---|
| 1 | S4a/S4b | beads ≥4 % width (44 px = 4.1 %), Earth-coloured, tape 1.2 %, prop in middle 80 %, 30 beads fit, count = card | P |
| 1 | S12 | 1.5 beads clearly between reel and Moon rim; card 1.5 EARTHS | P |
| 2 | S17 | last frame vs S1 frame 0: Nik region identical (0.6 % px > 30 levels = star twinkle/grain); only card + caption differ | P |
| 3 | S14 | 10 chunks + dust in the top half from frame 1; smear into band over 2 s; ring at y 25–45 %, brighter; tiny streaks behind mountains | P |
| 4 | S16 | payoff gap 0.48 s (measured); slump held through it; ding on focus | P (see note) |
| 5 | S10 | #D9B98A, grain speckle, damp patches, light cracks; crumbles to grains + clumps | P |
| 6 | S5 | no partial face (Nik removed) | P |
| 7 | S6a/b | steps as light outlines under translucent water; wet steps darken; surge swell + foam | P |
| 8 | S2/S3 | cuffs ≤ hand width; S3 edge arm removed | P |
| 9 | S13 | hands clasped on head, elbows out, knees bent | P |

Note on fix 4: the measured silence after "it." was already 0.37 s; a full 0.4 s insert would make 0.77 s (> 0.5 s rule), so 0.11 s of room tone was inserted → 0.48 s.
