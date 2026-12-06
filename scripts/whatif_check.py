#!/usr/bin/env python3
"""Build checks for a peg-doll "What if" Short (CLAUDE.md "Build checks" 1-9 + the QA report).
Reads src/shots/<slug>.json (kind "pegdoll"), src/captions/<slug>.json and audio/<slug>.vo.json.

usage: python3 scripts/whatif_check.py <slug> [--sample]
  --sample: a short template sample (skips the word-count / length / loop checks)
Exit code 1 if any of checks 1-7 or 9 fails: STOP and tell Aman before the full render.
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FPS = 30
slug = sys.argv[1]
sample = "--sample" in sys.argv
L = json.loads((ROOT / f"src/shots/{slug}.json").read_text())
W = json.loads((ROOT / f"src/captions/{slug}.json").read_text())
VO = json.loads((ROOT / f"audio/{slug}.vo.json").read_text())

frames = [max(1, round(s["duration"] * FPS)) for s in L["shots"]]
starts = [sum(frames[:i]) / FPS for i in range(len(frames))]
ends = [sum(frames[:i + 1]) / FPS for i in range(len(frames))]
total = ends[-1] + L.get("payoffHold", 0.5)
norm = lambda s: re.sub(r"[^a-z0-9']", "", s.lower())


def T(c):  # same cue grammar as src/pegdoll/whatif/cues.ts
    if isinstance(c, (int, float)):
        return float(c)
    m = re.match(r"^([^+#.\-]+?)(?:#(\d+))?(\.end)?([+-]\d*\.?\d+)?$", c.strip())
    name, nth, end, off = m.groups()
    o = float(off) if off else 0.0
    ids = [s["id"] for s in L["shots"]]
    if name in ids:
        i = ids.index(name)
        return (ends[i] if end else starts[i]) + o
    if name == "end":
        return ends[-1] + o
    hits = [w for w in W if norm(w["word"]) == norm(name)]
    w = hits[int(nth or 1) - 1]
    return (w["end"] if end else w["start"]) + o


res = []  # (check no, ok, text)
def check(n, ok, text):
    res.append((n, bool(ok), text))

# 1. frame 0 = the strange thing in motion (declared on shot 1; confirmed on the stills)
s1 = L["shots"][0]
check(1, s1.get("beat") == "hook" and s1["cam"][0] != s1["cam"][-1], f"shot 1 is the hook and the camera moves ({s1.get('note', '')})")
# 2. hook ≤6 words, on screen from 0 s, same words as the VO
hook = L["hook"]["text"].split()
vo_first = [norm(w["word"]) for w in W[:len(hook)]]
card_words = norm(L["hook"]["card"].replace("\n", " "))
check(2, len(hook) <= 6 and vo_first == [norm(x) for x in hook],
      f"hook '{L['hook']['text']}' = {len(hook)} words, VO starts '{' '.join(w['word'] for w in W[:len(hook)])}', card from 0 s")
# 3. bet with stake on screen by 5 s
bet = T(L["bet"]["at"])
check(3, bet <= 5.0 and L["bet"].get("stake"), f"bet card '{L['bet']['stake']}' lands at {bet:.2f} s")
# 4. line after the bet < 10 words; first attempt visible by 8 s
bi = next(i for i, w in enumerate(W) if w["start"] >= bet - 1e-3)
j = next((k for k in range(bi, len(W)) if re.search(r"[.!?…]$", W[k]["word"])), len(W) - 1)
nxt = W[j + 1:]
nk = next((k for k, w in enumerate(nxt) if re.search(r"[.!?…]$", w["word"])), len(nxt) - 1)
nxt_n = nk + 1 if nxt else 0
fa = T(L["firstAttempt"])
check(4, nxt_n < 10 and fa <= 8.0, f"line after the bet: {nxt_n} words; first attempt visible at {fa:.2f} s")
# 5. numbers / dates / sizes on cards
NUM = r"^(\d[\d,.]*%?|zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|hundred|thousand|million|billion|percent|half|double|twice|km|kilometres?|metres?|meters?|degrees?|seconds?|minutes?|hours?|years?)$"
cards = [(0.0, T(re.sub(r"[^A-Za-z0-9']", "", hook[-1]) + ".end") + 0.15)]  # hook card
cards += [(T(c["at"]), T(c["until"])) for c in L["cards"]]
uncovered = [f"{w['word']}@{w['start']:.1f}" for w in W
             if re.match(NUM, norm(w["word"])) and not re.match(r"^(seconds?|minutes?|hours?|years?|half|one)$", norm(w["word"]))
             and not any(a - 0.3 <= w["start"] <= b for a, b in cards)]
check(5, not uncovered, "every number in the VO has a card on screen" + (f" — missing: {', '.join(uncovered)}" if uncovered else ""))
# 6. voice
wc = len(W)
dur = W[-1]["end"]
wpm = wc / (W[-1]["end"] - W[0]["start"]) * 60
ok6 = VO.get("model_id") == "eleven_v4" and (sample or (110 <= wc <= 135 and total <= 55.0))
check(6, ok6, f"eleven_v4, {wc} words, {wpm:.0f} wpm, total {total:.2f} s" + (" (sample: length rules skipped)" if sample else " (110–135 words, ≤55 s)"))
# 7. pauses; no mid-video music dip
gaps = [(round(b["start"] - a["end"], 2), a["word"], b["word"], round(a["end"], 2)) for a, b in zip(W, W[1:])]
early = [g for g in gaps if g[3] < 15 and g[0] > 0.4]
late = [g for g in gaps if g[0] > 0.5]
dips = L.get("musicDip", [])
check(7, not early and not late and not dips, f"longest pause {max(gaps)[0]:.2f} s ('{max(gaps)[1]} → {max(gaps)[2]}')" +
      (f"; over limit: {early + late}" if early or late else "") + ("; music dip declared" if dips else ""))
# 8. no shot over 3 s in the first 15 s; cuts on sentence boundaries
long_ = [s["id"] for s, a, b in zip(L["shots"], starts, ends) if a < 15 and b - a > 3.0 + 1e-6]
midword = [f"{s['id']}@{a:.2f}" for s, a in zip(L["shots"][1:], starts[1:]) if any(w["start"] < a < w["end"] for w in W)]
check(8, not long_ and not midword, "shots ≤3 s in the first 15 s, no cut inside a word" + (f" — long: {long_}" if long_ else "") + (f" — mid-word: {midword}" if midword else ""))
# 9. loop
if sample:
    check(9, True, "loop: skipped for the sample (template: \"loop\": true makes the last shot end on shot 1's framing)")
else:
    check(9, L.get("loop") is True and L["shots"][-1].get("beat") in ("loop", "payoff"),
          "loop on: last shot ends on shot 1's framing, hard cut, no end card / fade")

print(f"== {slug} ==")
for n, ok, text in res:
    print(f"  [{'ok' if ok else 'FAIL'}] {n}. {text}")
print(f"report: bet {bet:.2f} s · first attempt {fa:.2f} s · {wc} words · {wpm:.0f} wpm · longest pause {max(gaps)[0]:.2f} s · total {total:.2f} s")
fails = [n for n, ok, _ in res if not ok and n != 8]
if fails:
    print(f"STOP: checks {fails} fail — tell Aman before the full render.")
sys.exit(1 if fails else 0)
