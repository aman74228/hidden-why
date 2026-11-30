#!/usr/bin/env python3
"""Builds src/shots/08-no-oxygen.json: Short #8 cut from the Google Flow clips in public/flow/08/
(README.md there) to the voiceover (the master clock, audio/08-no-oxygen.vo.json).

[FLOW] lines 1-2 are the clips' own speech: those shots start exactly at the excerpt's clip time
(lip sync). Line 1 has a 0.9 s lead-in (Nik mid-puff on the balloon = frame 0), then his line.
Other cuts land 0.06 s before a line or word. Trim or hold, never speed-ramp."""
import json, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SLUG = "08-no-oxygen"
VO = json.loads((ROOT / f"audio/{SLUG}.vo.json").read_text())
CAP = json.loads((ROOT / f"src/captions/{SLUG}.json").read_text())
LINES = json.loads((ROOT / f"audio/{SLUG}.lines.json").read_text())["lines"]
LS = [l["start_s"] for l in VO["lines"]]
T = lambda n: LS[n - 1]
PRE, FPS = 0.06, 30
DIR = ROOT / "public/flow/08"

def W(word, after):
    return next(x["start"] for x in CAP if x["word"].strip(".,?!:…").lower() == word.lower() and x["start"] >= after - 1e-6)

def clip_dur(n):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(DIR / f"{n}.mp4")],
                                capture_output=True, text=True, check=True).stdout)
D = {p.stem: round(clip_dur(p.stem), 3) for p in DIR.glob("*.mp4")}
D["derived/05-unlit"] = round(clip_dur("derived/05-unlit"), 3)

def origin(c, z):
    """zoom origin that puts source point c at the frame centre, clamped so no edge shows"""
    return [round(min(1.0, max(0.0, (0.5 - c[k] * z) / (1 - z))), 4) for k in (0, 1)]
def place(c, s, z):
    """zoom origin that maps source point c onto screen point s"""
    return [round(min(1.0, max(0.0, (s[k] - c[k] * z) / (1 - z))), 4) for k in (0, 1)]

L1, L2 = LINES[0]["flow"], LINES[1]["flow"]
LEAD = L1.get("lead", 0.0)
S = []
def shot(sid, t0, clip, frm, **kw):
    S.append(dict(id=sid, t0=t0, clip=clip, frm=frm, **kw))
def card(label, word, at, pos, scale=1.0, **kw):
    return {"kind": "card", "label": label, "word": word, "at": at, "pos": pos, "scale": scale, **kw}

HOOK = {"kind": "card", "word": "NO OXYGEN FOR 5 SECONDS?", "at": 0.0, "noPop": True, "scale": 1.12, "pos": [0.5, 0.78]}
# --- first 15 s: every framing <= 3 s ---------------------------------------------------------
# 1a frame 0: Nik mid-puff, the balloon growing; 1.2x so his face sits where 09's last frame has it
Z0 = 1.5  # Nik's head the size and place of 09's last frame (the loop end)
shot("puff", 0.0, "01", 0.35, zoom=Z0, zoomAt=place((0.45, 0.24), (0.26, 0.26), Z0), captionY=0.88, overlays=[HOOK])
# 1b his line in his own voice (clip 4.1 s at 0.9 s), then a punch-in on him for the second half
HOOK_B = 2.45
shot("hook", LEAD, "01", L1["from"], captionY=0.9, overlays=[{**HOOK, "until": 2.0 - LEAD}])
shot("hook-close", HOOK_B, "01", None, zoom=1.35, zoomAt=origin((0.55, 0.38), 1.35), captionY=0.86)
# 2 the bet, Vik's own voice at the grill; the bet card lands under the grill before 5 s
BET = card("The bet", "VIK'S BARBECUE", 0.45, [0.5, 0.92], 1.15)
shot("bet", T(2), "02", L2["from"], captionY=0.62, overlays=[BET], sfx=[])
# 3 punch-in on the grill and sausages (02's tail: Vik pinching his nose, cheeks full)
shot("grill", T(3) - PRE, "02", 5.0, zoom=1.65, zoomAt=[1.0, 1.0], captionY=0.62, overlays=[{**BET, "at": 0.0, "noPop": True}])
# 4 the air drops (03): the sealed chip bag on the table, then it swells tight, napkins lift
AIR = card("Oxygen", "= 21% OF AIR", 0.1, [0.5, 0.1], 1.05)
SO = W("so", T(4)) - PRE
LIKE = W("like", T(4)) - PRE
shot("chips", T(4) - PRE, "03", 0.0, captionY=0.78, overlays=[AIR])
shot("chips-swell", SO, "03", 1.6, zoom=1.3, zoomAt=origin((0.45, 0.6), 1.3), freeze={"at": 3.2, "zoom": 0.05}, captionY=0.86,
     sfx=[{"name": "paper-rustle", "at": 0.3, "gain": -10}])
# like jumping 2 km up a mountain: Nik on the lawn, the leaves lift, his hands go to his ears
shot("mountain", LIKE, "03", 3.45, freeze={"at": 4.35, "zoom": 0.05}, captionY=0.82,  # held on his startled look; the ear-grab is saved for line 5
     overlays=[card("Like jumping", "2 KM UP A MOUNTAIN", 0.1, [0.5, 0.1], 1.05)])
# 5 every ear goes pop: punch-in on Nik clutching his ears
shot("ears", T(5) - PRE, "03", 4.4, zoom=1.25, zoomAt=origin((0.5, 0.42), 1.25), captionY=0.84,  # Nik clutching his ears (03 4.4-6.5 s)
     sfx=[{"name": "pop-soft", "at": round(W("pop", T(5)) - (T(5) - PRE), 2), "gain": -8}])
# --- after 15 s ---------------------------------------------------------------------------------
# 6 "And Vik's held breath?" on 02's tail (cheeks full), then 04: cheeks swell, the burst on "forces"
FORCES = W("forces", T(6))
B04 = round(FORCES - 0.05 - 3.3, 3)  # 04's burst (clip 3.3 s) lands on "forces"
shot("held", T(6) - PRE, "02", 6.0, captionY=0.64)
shot("burst", B04, "04", 0.0, freeze={"at": 5.6, "zoom": 0.05}, captionY=0.84,
     sfx=[{"name": "pop-soft", "at": 3.3, "gain": -8}])  # held on his stunned gasp (he relaxes into a smile after 6 s)
# 8 every flame dies (05): the yard dims, the candles smoke
# clip 05's flames never go out, so the dying is a hard cut: 05 fully lit up to "Then the fires", then
# exactly on "go" an unlit shot, clip 08's first frame cropped tight on the cold grill and raw sausages
# (the lit candles behind are out of frame), held with a slow push-in through "...dies at once."
def below(z, cx, top=0.652):
    return [round(min(1.0, max(0.0, (0.5 - cx * z) / (1 - z))), 4), round(min(1.0, max(0.0, (0 - top * z) / (1 - z))), 4)]
GO = round(W("go", T(8)), 3)
OUT8 = round(W("out", T(8)), 3)          # hard cut exactly on "out"
CANDLE_END = round(W("stove", T(8)) - 0.39, 3)  # in the comma pause after "candle," (keeps (b) at 3.0 s)
# a) clip 05 fully lit up to "out"
shot("flames", T(8) - PRE, "05", 0.0, captionY=0.84)
# b) clip 05 after its dim, every flame baked out (scripts/flow_unlit.py: masked flames, dimmed glow, bluer),
#    slow push-in along the table; lanterns and grill stay out of frame
shot("unlit-table", OUT8, "derived/05-unlit", 0.6, zoomRange=[1.2, 1.38], zoomAt=[0.0, 1.0], grade=1.12, captionY=0.62,
     sfx=[{"name": "pop-soft", "at": 0.0, "gain": -10}])
# c) 2nd framing of the baked unlit table (Aman, Nov 30: the clip-08 cold grill is >40% flat): a closer push
#    on the smoking jars with the dead gas grill behind (its flame is baked out too)
shot("unlit-close", CANDLE_END, "derived/05-unlit", None, zoomRange=[1.55, 1.7], zoomAt=origin((0.58, 0.58), 1.55), grade=1.12, captionY=0.80)
# 9 Gus's demo (06): the jar goes over the candle, hold on the shrinking flame, it goes out on "goes out"
OUT = W("goes", T(9) + 5.0)
J0 = T(9) - PRE
shot("jar", J0, "06", 0.0, freeze={"at": 3.0, "dur": round((OUT - J0) - 3.9, 3), "zoom": 0.06}, zoomAt=[0.62, 0.72], captionY=0.88,
     overlays=[{"kind": "label", "text": "OXYGEN USED UP", "at": round(W("shrinks", T(9)) - J0, 2), "scale": 1.1, "pos": [0.62, 0.5]}],
     sfx=[{"name": "plate-clink", "at": 2.4, "gain": -10}])
# 10-11 the city street (07): engines cough, the traffic stalls
shot("street", T(10) - PRE, "07", 0.0, captionY=0.84)
# 12-13 payoff (08): Vik at his dead grill, raw sausages, slumps; ding on his defeated face on "breath"
CANDLES = [[0.0, 0.18, 0.5], [1.5, 0.16, 0.505], [2.0, 0.145, 0.515], [2.5, 0.12, 0.535], [3.0, 0.095, 0.56], [3.5, 0.065, 0.585],
           [4.0, 0.065, 0.61], [4.5, 0.058, 0.635], [5.0, 0.055, 0.64], [9.5, 0.055, 0.64]]  # flame-pixel centres in 08 (clip time = shot time)
shot("payoff", T(10) - PRE + D["07"], "08", 0.0, captionY=0.70, payoff=True, payoffWord="breath",
     overlays=[{"kind": "mask", "at": 0.0, "pos": CANDLES, "size": [0.24, 0.17], "blur": 16, "dim": 0.22}])
# 14 loop: 09's tail, Nik on the lawn facing camera, finger raised; cuts to frame 0
shot("loop", T(14) - PRE, "09", "END", captionY=0.88)  # new 09 (Nov 29): ends mid-puff, balloon at his lips = frame 0

END = VO["total_s"]
fr = [round(s["t0"] * FPS) for s in S] + [round(END * FPS)]
shots = []
for i, s in enumerate(S):
    dur = (fr[i + 1] - fr[i]) / FPS
    clip = s["clip"]
    frm = s["frm"]
    if frm == "END":
        frm = round(D[clip] - dur, 3)
    elif frm is None:
        p = shots[-1]["flow"]
        frm = round(p["from"] + shots[-1]["duration"], 3)
    fl = {"clip": f"flow/08/{clip}.mp4", "from": frm, "clipDur": D[clip]}
    for k in ("zoomAt", "zoomOver", "holdZoom", "to", "grade", "contrast"):
        if k in s: fl[k] = s[k]
    if "zoom" in s: fl["zoom"] = [s["zoom"], s["zoom"]]
    if "zoomRange" in s: fl["zoom"] = s["zoomRange"]
    if "freeze" in s:
        fz = s["freeze"]
        fd = fz.get("dur") if fz.get("dur") is not None else round(dur - (fz["at"] - frm), 3)
        fl["freeze"] = {"at": fz["at"], "dur": max(0.0, fd), "zoom": fz.get("zoom", 0.05)}
        if fz.get("dur") is None: fl["to"] = round(fz["at"] + 0.01, 3)
    left = min(fl.get("to", 99), D[clip]) - frm + fl.get("freeze", {}).get("dur", 0)
    if dur > left + 0.04 and "holdZoom" not in fl:
        fl["holdZoom"] = 0.05  # clip runs out: hold its last frame with a slow push-in
        print(f"  note: {s['id']} holds its last frame {dur - left:.2f} s")
    o = {"id": s["id"], "duration": round(dur, 4), "set": "studio", "cast": [], "flow": fl, "captionY": s["captionY"], "sfx": s.get("sfx", [])}
    if "overlays" in s: o["overlays"] = s["overlays"]
    if s.get("payoff"):
        o["payoff"] = True
        o["payoffAt"] = round(W(s["payoffWord"], s["t0"]) - s["t0"], 2)
    shots.append(o)

t = 0.0
for o in shots:
    f = o["flow"]; fz = f.get("freeze")
    live = (fz["at"] - f["from"]) if fz else o["duration"]
    parts = [live] + ([fz["dur"], o["duration"] - live - fz["dur"]] if fz else [])
    if t < 15:
        for p in parts:
            assert p <= 3.0 + 1e-6, f"{o['id']}: framing {p:.2f} s > 3 s in the first 15 s"
    t += o["duration"]
L = {"slug": SLUG, "title": "What If the World Lost Oxygen for 5 Seconds?", "audio": f"vo/{SLUG}.mp3", "kind": "flow",
     "music": False, "sfx": False,
     "ambience": {"file": f"audio/{SLUG}.ambience.wav", "lufs": -30.0},
     "payoffHold": 0.5, "shots": shots}
(ROOT / f"src/shots/{SLUG}.json").write_text(json.dumps(L, indent=1, ensure_ascii=False))
t = 0.0
for o in shots:
    f = o["flow"]
    print(f"{t:6.2f} {o['id']:12s} {o['duration']:5.2f}s  {f['clip'][-6:]} from {f['from']}" + (f" freeze@{f['freeze']['at']} {f['freeze']['dur']}s" if f.get('freeze') else ""))
    t += o["duration"]
print(f"{len(shots)} shots, {t:.2f} s; Vik's bet lands {T(2) + 0.1:.2f} s (\"Easy!\")")
