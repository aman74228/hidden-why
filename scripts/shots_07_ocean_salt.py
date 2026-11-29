#!/usr/bin/env python3
"""Builds src/shots/07-ocean-salt.json: Short #7 cut from the Google Flow clips in public/flow/07/
(README.md there) to the voiceover (the master clock, audio/07-ocean-salt.vo.json).

[FLOW] lines 1-2 are the clips' own speech: those shots start exactly at the excerpt's clip time
(lip sync). Line 1 has a 1 s lead-in (Nik's scoop, frame 0 matches 09's last frame), then his line.
Other cuts land 0.06 s before a line or word. Trim or hold, never speed-ramp.
Line 7 (the currents) waits for a new Flow clip, public/flow/07/10.mp4; until it exists the slot
uses a held frame of 04 (placeholder, marked in the shot list)."""
import json, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SLUG = "07-ocean-salt"
VO = json.loads((ROOT / f"audio/{SLUG}.vo.json").read_text())
CAP = json.loads((ROOT / f"src/captions/{SLUG}.json").read_text())
LINES = json.loads((ROOT / f"audio/{SLUG}.lines.json").read_text())["lines"]
LS = [l["start_s"] for l in VO["lines"]]
T = lambda n: LS[n - 1]
PRE, FPS = 0.06, 30
DIR = ROOT / "public/flow/07"

def W(word, after):
    return next(x["start"] for x in CAP if x["word"].strip(".,?!:…").lower() == word.lower() and x["start"] >= after - 1e-6)

def clip_dur(n):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(DIR / f"{n}.mp4")],
                                capture_output=True, text=True, check=True).stdout)
HAVE10 = (DIR / "10.mp4").exists()
D = {p.stem: round(clip_dur(p.stem), 3) for p in DIR.glob("*.mp4")}

def origin(c, z):
    """zoom origin that puts source point c at the frame centre, clamped so no edge shows"""
    return [round(min(1.0, max(0.0, (0.5 - c[k] * z) / (1 - z))), 4) for k in (0, 1)]
def place(c, s, z):
    """zoom origin that maps source point c onto screen point s"""
    return [round(min(1.0, max(0.0, (s[k] - c[k] * z) / (1 - z))), 4) for k in (0, 1)]

FREEZE = 0.05
L1, L2 = LINES[0]["flow"], LINES[1]["flow"]
LEAD = L1.get("lead", 0.0)

S = []
def shot(sid, t0, clip, frm, **kw):
    S.append(dict(id=sid, t0=t0, clip=clip, frm=frm, **kw))

HOOK = {"kind": "card", "word": "NO SALT IN THE SEA?", "at": 0.0, "noPop": True, "scale": 1.75}
# --- first 15 s: every framing <= 3 s ---------------------------------------------------------
# 1a frame 0: Nik kneeling, hands in the water (09's last frame: face (0.55, 0.3)), pulling back as he scoops
Z0 = 2.0
shot("scoop", 0.0, "01", 0.3, zoomRange=[Z0, 1.15], zoomOver=1.0, zoomAt=place((0.6, 0.3), (0.55, 0.3), Z0), captionY=0.86,
     overlays=[{**HOOK, "pos": [0.5, 0.74]}])
# 1b his line, in his own voice (clip 5.2 s at 1.0 s)
shot("hook", LEAD, "01", L1["from"], captionY=0.88, overlays=[{**HOOK, "until": 2.0 - LEAD, "pos": [0.5, 0.74]}])
# 2 the bet, Vik's own voice: wide, then a punch-in on Vik and the cone at "Free drinking water"
shot("bet", T(2), "02", L2["from"], captionY=0.86, sfx=[])
BETCARD = {"kind": "card", "label": "The bet", "word": "VIK'S ICE CREAM", "pos": [0.5, 0.9], "scale": 1.2}
BET_IN = 5.0
shot("bet-cone", W("free", T(2)) - PRE, "02", None, zoom=1.3, zoomAt=origin((0.68, 0.38), 1.3), captionY=0.66,
     overlays=[{**BETCARD, "at": round(BET_IN - (W("free", T(2)) - PRE), 2)}])
# 3 the cone close-up (02's tail): "Vik bets his ice cream it would be perfect."
# the bet card sits low (under the cone): a top card would cover Vik's face in this close-up
shot("icecream", T(3) - PRE, "02", None, holdZoom=0.04, zoomAt=[0.3, 0.45], captionY=0.66,
     overlays=[{**BETCARD, "at": 0.0, "noPop": True}])
# 4 the salt on the land (03): cast tiny under the tower, the mound rising, the salt reaching the top
SALT = {"kind": "card", "label": "Ocean salt on land", "word": "150 M+ DEEP", "pos": [0.5, 0.1], "scale": 0.95}
shot("salt", T(4) - PRE, "03", 0.0, captionY=0.70, overlays=[{**SALT, "at": 0.25}], sfx=[{"name": "grit-trickle", "at": 1.4, "gain": -14}])
shot("salt-mound", W("spread", T(4)) - PRE, "03", 2.3, zoom=1.35, zoomAt=[0.5, 1.0], captionY=0.62, overlays=[{**SALT, "at": 0.0, "noPop": True}])
shot("salt-tower", W("it", T(4) + 3.0) - PRE, "03", "END", captionY=0.70, overlays=[{**SALT, "at": 0.0, "noPop": True}])
# --- after 15 s ---------------------------------------------------------------------------------
# 5 the reef: the salt sparkles away, the water goes clear; then the fish start to panic
# one wide reef framing for the whole line (no close-up on the blue fish; the clip's own camera pushes in
# on him from ~3 s): play to 2.2 s (school + last sparkles vanishing), then hold that wide frame with a slow
# push-in toward the school at upper right, so the blue fish stays small and off-centre
shot("reef", T(5) - PRE, "04", 0.3, freeze={"at": 1.9, "dur": None, "zoom": 0.12}, zoomAt=[0.95, 0.2], captionY=0.78,
     sfx=[{"name": "shimmer", "at": 0.5, "gain": -16}] + [{"name": "pop-soft", "at": t, "gain": -15} for t in (0.9, 1.3, 1.7)] + [{"name": "bubbles", "at": 1.0, "gain": -18}])
# 6 puffed-up, queasy fish (05)
shot("puffed", T(6) - PRE, "05", 0.0, zoomRange=[1.0, 1.15], zoomAt=[0.45, 0.5], captionY=0.80, sfx=[{"name": "bubbles", "at": 0.6, "gain": -16}])
# 7 the currents (new Flow clip 10; placeholder until it exists)
if HAVE10:  # the full 8 s, no hold: the next cut (Gus's demo) moves up to where the clip ends
    shot("currents", T(7) - PRE, "10", 0.0, captionY=0.80)
    DEMO_T0 = T(7) - PRE + D["10"]
else:
    shot("currents", T(7) - PRE, "04", 6.0, to=6.0 + FREEZE, holdZoom=0.06, zoomAt=[0.5, 0.5], captionY=0.80, placeholder="clip 10 (currents) not added yet")
    DEMO_T0 = T(8) - PRE
# 8 Gus's demo (06): salty blue plunges, fresh yellow drifts on top; labels for the two layers
shot("demo", DEMO_T0, "06", round(0.3 - (T(8) - PRE - DEMO_T0), 3), captionY=0.66,
     overlays=[{"kind": "label", "text": "SALTY", "at": 0.9, "scale": 1.9, "pos": [0.45, 0.87]},
               {"kind": "label", "text": "FRESH", "at": round(W("fresh", T(8)) - DEMO_T0, 2), "scale": 1.9, "pos": [0.45, 0.41]}],
     sfx=[{"name": "drip", "at": 0.4, "gain": -12}, {"name": "bubbles", "at": 1.2, "gain": -12}, {"name": "drip", "at": 2.4, "gain": -14}])
# 9-10 the northern harbour (07): play, hold on the dark water under line 9's "much colder", then it freezes
# hold at clip 2.4 s (dark open water, just before the ice) so the freeze lands on line 10
shot("harbour", T(9) - PRE, "07", 0.0, freeze={"at": 2.4, "dur": None, "zoom": 0.05},
     captionY=0.80, sfx=[{"name": "farm-wind", "at": 0.0, "gain": -14}, {"name": "cabin-creak", "at": 6.4, "gain": -14}])
# 11 payoff (08): Vik knocks the rock-hard cone on the ice (clonk), slumps; ding on his defeated face
shot("payoff", T(11) - PRE, "08", 2.0, captionY=0.84, payoff=True, payoffWord="beach",
     sfx=[{"name": "press-thump", "at": 0.85, "gain": -10}])
# 12 loop: 09's tail, Nik kneeling, hands reaching to the water; its last frame cuts to frame 0
shot("loop", T(12) - PRE, "09", "END", captionY=0.84)

END = VO["total_s"]
fr = [round(s["t0"] * FPS) for s in S] + [round(END * FPS)]
shots = []
for i, s in enumerate(S):
    dur = (fr[i + 1] - fr[i]) / FPS
    clip = s["clip"]
    frm = s["frm"]
    if frm == "END":
        frm = round(D[clip] - dur, 3)
    elif frm is None:  # continues the previous shot's clip
        p = shots[-1]["flow"]
        frm = round(p["from"] + shots[-1]["duration"], 3)
    fl = {"clip": f"flow/07/{clip}.mp4", "from": frm, "clipDur": D[clip]}
    if "to" in s: fl["to"] = round(s["to"], 3)
    for k in ("zoomAt", "zoomOver", "holdZoom"):
        if k in s: fl[k] = s[k]
    if "zoom" in s: fl["zoom"] = [s["zoom"], s["zoom"]]
    if "zoomRange" in s: fl["zoom"] = s["zoomRange"]
    if "freeze" in s:  # hold the clip at `at` (seconds into the shot) for whatever the clip can't cover
        fz = dict(s["freeze"])
        at_clip = round(frm + fz["at"], 3)
        fd = round(dur - fz["at"], 3) if s["id"] == "reef" else round(dur - (D[clip] - frm), 3)
        fl["freeze"] = {"at": at_clip, "dur": max(0.0, fd), "zoom": fz.get("zoom", 0.05)}
    left = min(fl.get("to", 99), D[clip]) - frm + fl.get("freeze", {}).get("dur", 0)
    if dur > left + 0.02 and "holdZoom" not in fl and "to" not in fl:
        raise SystemExit(f"{s['id']}: needs {dur:.2f} s but clip {clip} has {left:.2f} s from {frm}")
    o = {"id": s["id"], "duration": round(dur, 4), "set": "studio", "cast": [], "flow": fl, "captionY": s["captionY"], "sfx": s.get("sfx", [])}
    if "overlays" in s: o["overlays"] = s["overlays"]
    if "card" in s: o["titleCard"] = {**s["card"], "at": 0.1, "duration": round(dur - 0.2, 2)}
    if "placeholder" in s: o["placeholder"] = s["placeholder"]
    if s.get("payoff"):
        o["payoff"] = True
        o["payoffAt"] = round(W(s["payoffWord"], s["t0"]) - s["t0"], 2)
    shots.append(o)

t = 0.0
for o in shots:  # build check 4: first 15 s, each framing <= 3 s
    fz = o["flow"].get("freeze")
    parts = [o["duration"]] if not fz else [fz["at"] - o["flow"]["from"], fz["dur"], o["duration"] - (fz["at"] - o["flow"]["from"]) - fz["dur"]]
    if t < 15:
        for p in parts:
            assert p <= 3.0 + 1e-6, f"{o['id']}: framing {p:.2f} s > 3 s in the first 15 s"
    t += o["duration"]
L = {"slug": SLUG, "title": "What If the Ocean Had No Salt?", "audio": f"vo/{SLUG}.mp3", "kind": "flow",
     "music": False, "sfx": False,
     "ambience": {"file": f"audio/{SLUG}.ambience.wav", "lufs": -30.0},
     "payoffHold": 0.5, "shots": shots}
(ROOT / f"src/shots/{SLUG}.json").write_text(json.dumps(L, indent=1, ensure_ascii=False))
t = 0.0
for o in shots:
    f = o["flow"]
    print(f"{t:6.2f} {o['id']:11s} {o['duration']:5.2f}s  {f['clip'][-6:]} from {f['from']}" + (f" freeze@{f['freeze']['at']} {f['freeze']['dur']}s" if f.get('freeze') else "") + (f" to {f['to']}" if 'to' in f and not f.get('freeze') else "") + ("  PLACEHOLDER" if o.get("placeholder") else ""))
    t += o["duration"]
g = T(2) + 2.51 - L2["from"]  # "Great!" starts at 2.51 s in clip 02
print(f"{len(shots)} shots, {t:.2f} s; Vik's bet lands {g:.2f} s (\"Great!\"), line ends {T(2) + VO['lines'][1]['seconds']:.2f} s")
