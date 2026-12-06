#!/usr/bin/env python3
"""Line-by-line Chatterbox voiceover for a Short.

reads  audio/<slug>.lines.json  ({text, spoken?, exaggeration, pause_after} per line)
       voice.json               (engines.chatterbox: model, seed, cfg_weight, pauses)
1. renders every line (model loaded once), seed = voice seed (retries: seed+1, seed+2)
2. whisper-checks each line against its spoken text; a garbled/mispronounced line is
   re-rendered (max 3 tries) and the best try kept
3. scripts/vo_pauses.py inserts punctuation pauses (no time-stretching)
4. joins with each line's pause_after; if the total is under --min (52 s) the whole
   take is NOT re-rendered (cfg 0.5 is faster); a warning is printed; if over --max (60 s) the between-line pauses
   shrink first (never below 0.25 s), comma pauses never
"stretch": 0.90 (top level, 0.88-0.92): every Chatterbox take is slowed with a pitch-preserving
   time-stretch (ffmpeg rubberband, else atempo) BEFORE the pause insertion and the whisper timing.
   Never below 1x duration (never sped up).
[FLOW] lines ("flow": {"clip": "flow/06/01.mp4", "from": s, "to": s, "lead": s?}): spoken inside a Google Flow clip;
   not rendered: that excerpt of the clip's own audio is used (no stretch), whisper-timed for captions.
Character voices (optional, per line): "voice": {"ref": "audio/voices/nik-ref.wav"} clones that reference
   zero-shot (Chatterbox audio prompt); "voice": {"post": {"semitones": 4}} pitch-shifts the take (formants
   move with it) BEFORE the stretch. Lines without "voice" use the channel narrator voice as before.
writes audio/<slug>.mp3, audio/<slug>.vo.json (report), captions via scripts/align.py
usage: vo_lines.py <slug> [--min 52] [--max 60]"""
import argparse, difflib, json, re, subprocess, sys
from pathlib import Path
import numpy as np
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import vo_pauses as vp

ap = argparse.ArgumentParser(); ap.add_argument("slug"); ap.add_argument("--min", type=float, default=52); ap.add_argument("--max", type=float, default=60)
ap.add_argument("--cfg", type=float, default=None, help="override cfg_weight (no automatic cfg retry)")
a = ap.parse_args()
V = json.loads((ROOT / "voice.json").read_text())["engines"]["chatterbox"]
spec = json.loads((ROOT / "audio" / f"{a.slug}.lines.json").read_text())
lines = spec["lines"]
work = ROOT / "audio" / "takes" / f"{a.slug}-lines"; work.mkdir(parents=True, exist_ok=True)
SAME = {"vic": "vik", "vick": "vik", "vics": "viks", "vicks": "viks", "dadda": "dada", "data": "dada", "darda": "dada", "guss": "gus", "gust": "gus", "gas": "gus", "goose": "gus", "emu's": "emus", "nick": "nik", "nicks": "niks", "favorite": "favourite", "kilometers": "kilometres"}
NUM = {"1750": ["seventeen", "fifty"], "50s": ["fifties"], "20000": ["twenty", "thousand"], "1000": ["a", "thousand"], "12": ["twelve"], "50": ["fifty"], "3": ["three"], "2": ["two"], "1": ["one"], "4": ["four"], "10": ["ten"], "2001": ["two", "thousand", "and", "one"], "10000": ["ten", "thousand"], "20": ["twenty"], "25": ["two", "and", "a", "half"], "40": ["forty"], "5": ["five"], "21": ["twenty", "one"]}

def words(s):
    out = []
    s = re.sub(r"(\d)[ ,]+(\d{3})\b", r"\1\2", s)  # whisper's "20 000" / "20,000"
    s = re.sub(r"\$1\b(?![\d,])", "a dollar", s)  # "$1 a day" -> "a dollar a day"
    s = re.sub(r"\$(\d[\d,]*)", r"\1 dollars", s)  # "$10,000" -> "10000 dollars"
    s = re.sub(r"(?i)\b(water)(hole)\b", r"\1 \2", s)  # compound written as one word
    s = re.sub(r"(?i)\bclean[- ]up\b", "cleanup", s)  # "clean-up" / "clean up"
    s = re.sub(r"(?<=\w)-(?=\w)", " ", s)  # "forty-storey" / "40-story"
    s = re.sub(r"(?i)\bstorey\b", "story", s)
    for w in s.split():
        n = re.sub(r"[^a-z0-9']", "", w.lower()).replace("'", "")
        out += NUM.get(n, [SAME.get(n, n)]) if n else []
    return out

def wer(ref, hyp):
    r, h = words(ref), words(hyp)
    sm = difflib.SequenceMatcher(a=r, b=h, autojunk=False)
    err = sum(max(i2 - i1, j2 - j1) for op, i1, i2, j1, j2 in sm.get_opcodes() if op != "equal")
    return err / max(1, len(r)), [(" ".join(r[i1:i2]), " ".join(h[j1:j2])) for op, i1, i2, j1, j2 in sm.get_opcodes() if op != "equal"]

def render(jobs):
    r = subprocess.run([V["python"], str(ROOT / V["worker"]), "batch", V["model"]], input=json.dumps(jobs), capture_output=True, text=True)
    if r.returncode: sys.exit(r.stderr[-3000:])
    return json.loads(r.stdout.strip().splitlines()[-1])

FLOWL = {i for i, ln in enumerate(lines) if ln.get("flow")}

def flow_excerpt(i):
    f = lines[i]["flow"]
    out = work / f"line{i+1:02d}-flow.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(f["from"]), "-to", str(f["to"]), "-i", str(ROOT / "public" / f["clip"]),
                    "-ac", "1", "-ar", str(vp.SR), str(out)], check=True)
    return str(out)

STRETCH = spec.get("stretch")
assert STRETCH is None or 0.85 <= STRETCH <= 1.0, "stretch must slow down (0.88-0.92), never speed up"
def stretched(path):
    if not STRETCH or STRETCH >= 1.0: return path
    out = str(path).replace(".wav", f"-x{STRETCH}.wav")
    if not Path(out).exists():
        r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(path), "-af", f"rubberband=tempo={STRETCH}:pitch=1:pitchq=quality:formant=preserved", out])
        if r.returncode:
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(path), "-af", f"atempo={STRETCH}", out], check=True)
    return out

def vtag(i):  # character voices get their own take files
    v = lines[i].get("voice")
    return "-" + re.sub(r"[^a-z0-9]+", "", json.dumps(v, sort_keys=True).lower())[:40] if v else ""

def vref(i):
    v = lines[i].get("voice") or {}
    return {"ref": str(ROOT / v["ref"])} if v.get("ref") else {}

def vpost(i, path):  # pitch shift in place (formants follow the pitch: a smaller or bigger "speaker")
    st = ((lines[i].get("voice") or {}).get("post") or {}).get("semitones")
    if not st: return
    tmp = str(path).replace(".wav", "-pre.wav")
    Path(path).rename(tmp)
    r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", f"rubberband=pitch={2 ** (st / 12):.5f}:pitchq=quality", str(path)])
    if r.returncode:  # no rubberband: resample-based shift (tempo restored with atempo)
        k = 2 ** (st / 12)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", f"asetrate=24000*{k:.5f},aresample=24000,atempo={1 / k:.5f}", str(path)], check=True)

def take(cfg):
    best = {}
    timing = []
    for i in FLOWL:
        fx = flow_excerpt(i)
        heard = " ".join(w[0] for w in vp.words_of(vp.trim(vp.load(fx))))
        e, diff = wer(lines[i]["text"], heard)
        print(f"  line {i+1:2d} [FLOW] {lines[i]['flow']['clip']} {lines[i]['flow']['from']}-{lines[i]['flow']['to']} s: WER {e:.2f} {diff if diff else ''}", flush=True)
        best[i] = {"file": fx, "wer": round(e, 3), "diff": diff, "try": "flow", "heard": heard}
    todo = [i for i in range(len(lines)) if i not in FLOWL]
    for attempt in range(3):
        if not todo: break
        jobs = [{"text": lines[i].get("spoken", lines[i]["text"]), "out": str(work / f"line{i+1:02d}-cfg{cfg}-try{attempt+1}{vtag(i)}.wav"),
                 "exaggeration": lines[i]["exaggeration"], "cfg_weight": cfg, "seed": V["seed"] + attempt, **vref(i)} for i in todo]
        new = [j for j in jobs if not Path(j["out"]).exists()]  # reuse tries already on disk
        if new:
            timing.append(render(new))
            for i, j in zip(todo, jobs):
                if j in new: vpost(i, j["out"])
        nxt = []
        for i, j in zip(todo, jobs):
            heard = " ".join(w[0] for w in vp.words_of(vp.trim(vp.load(j["out"]))))
            e, diff = wer(j["text"], heard)
            print(f"  line {i+1:2d} try {attempt+1}: WER {e:.2f} {diff if diff else ''}", flush=True)
            if i not in best or e < best[i]["wer"]:
                best[i] = {"file": j["out"], "wer": round(e, 3), "diff": diff, "try": attempt + 1, "heard": heard}
            if e > 0: nxt.append(i)
        todo = nxt
    # "take": N in lines.json pins a line to that try (a human listened / whisper mis-heard a clean take)
    for i, ln in enumerate(lines):
        if not ln.get("take"): continue
        f = work / f"line{i+1:02d}-cfg{cfg}-try{ln['take']}.wav"
        if f.exists():
            heard = " ".join(w[0] for w in vp.words_of(vp.trim(vp.load(str(f)))))
            e, diff = wer(ln.get("spoken", ln["text"]), heard)
            best[i] = {"file": str(f), "wer": round(e, 3), "diff": diff, "try": ln["take"], "heard": heard}
            print(f"  line {i+1:2d}: pinned to try {ln['take']} (WER {e:.2f})", flush=True)
    # pick = "lowest_pitch": render every try and keep the clean take with the lowest median pitch
    for i, ln in enumerate(lines):
        if ln.get("pick") != "lowest_pitch": continue
        jobs = [{"text": ln.get("spoken", ln["text"]), "out": str(work / f"line{i+1:02d}-cfg{cfg}-try{t+1}.wav"),
                 "exaggeration": ln["exaggeration"], "cfg_weight": cfg, "seed": V["seed"] + t} for t in range(ln.get("tries", 3))]
        new = [j for j in jobs if not Path(j["out"]).exists()]
        if new: timing.append(render(new))
        cands = []
        for t, j in enumerate(jobs):
            heard = " ".join(w[0] for w in vp.words_of(vp.trim(vp.load(j["out"]))))
            e, diff = wer(j["text"], heard)
            hz = median_pitch(j["out"])
            print(f"  line {i+1:2d} try {t+1}: WER {e:.2f} median pitch {hz:.1f} Hz", flush=True)
            cands.append((e, hz, {"file": j["out"], "wer": round(e, 3), "diff": diff, "try": t + 1, "heard": heard, "median_pitch_hz": round(hz, 1)}))
        best[i] = min(cands, key=lambda c: (c[0] > 0, c[0], c[1]))[2]
    return best, timing

def median_pitch(path):
    import parselmouth
    f0 = parselmouth.Sound(str(path)).to_pitch_ac(time_step=0.01, pitch_floor=60, pitch_ceiling=500).selected_array["frequency"]
    f0 = f0[f0 > 0]
    return float(np.median(f0)) if len(f0) else 0.0

cfg = a.cfg if a.cfg is not None else V["cfg_weight"]
for round_ in range(2):
    best, timing = take(cfg)
    parts = []
    for i, ln in enumerate(lines):
        outp = work / f"line{i+1:02d}-final.wav"
        if i in FLOWL:  # verbatim excerpt (lip sync): no trim, no pause insertion
            x = vp.load(best[i]["file"])
            lead = float(ln["flow"].get("lead", 0))  # seconds of silence first (picture before the line, e.g. a 1 s scoop)
            if lead: x = np.concatenate([np.zeros(int(round(lead * vp.SR)), np.float32), x])
            vp.save(x, outp)
            w = vp.words_of(x)
            info = {"seconds": round(len(x) / vp.SR, 2), "speech_seconds": round((w[-1][2] - w[0][1]) if w else len(x) / vp.SR, 2),
                    "words": w, "pauses": [], "unmatched_punct": []}
        else:
            info = vp.process(stretched(best[i]["file"]), ln.get("spoken", ln["text"]), outp)
        parts.append((outp, info))
    # [FLOW] excerpts: match their loudness to the narration lines (median), so the voice stem is even
    if FLOWL:
        def lufs(path):
            r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
            return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1])
        ref = float(np.median([lufs(parts[i][0]) for i in range(len(lines)) if i not in FLOWL]))
        for i in FLOWL:
            g = 10 ** ((ref - lufs(parts[i][0])) / 20)
            vp.save(vp.load(parts[i][0]) * g, parts[i][0])
            parts[i][1]["gain_db"] = round(20 * np.log10(g), 1)
    pauses = [ln["pause_after"] for ln in lines]
    total = sum(p[1]["seconds"] for p in parts) + sum(pauses)
    print(f"cfg {cfg}: total {total:.2f}s")
    if total < a.min:  # cfg 0.5 only speeds Chatterbox up (LESSONS 8): never retry faster; report it
        print(f"WARNING: {total:.2f}s is under the {a.min}s minimum (slower pacing needs a LOWER cfg via --cfg, or longer pauses)")
    break
if total > a.max:  # shrink between-line pauses first (min 0.25 s), proportionally
    over = total - a.max
    room = [max(0, p - 0.25) for p in pauses]
    k = min(1, over / max(1e-6, sum(room)))
    pauses = [round(p - r * k, 3) for p, r in zip(pauses, room)]
    total = sum(p[1]["seconds"] for p in parts) + sum(pauses)

SR = vp.SR
audio = []
starts = []
t = 0.0
for (f, info), p in zip(parts, pauses):
    x = vp.load(f); starts.append(round(t, 3)); audio += [x, np.zeros(int(round(p * SR)), np.float32)]; t += len(x) / SR + p
y = np.concatenate(audio)
mp3 = ROOT / "audio" / f"{a.slug}.mp3"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-ar", "44100", "-c:a", "libmp3lame", "-b:a", "192k", str(mp3)],
               input=y.astype(np.float32).tobytes(), check=True)
nwords = sum(len(ln["text"].split()) for ln in lines)
speech = sum(p[1]["speech_seconds"] for p in parts)
rep = {"slug": a.slug, "engine": f"chatterbox/{V['model']}", "seed": V["seed"], "cfg_weight": cfg, "stretch": STRETCH, "flow_lines": sorted(i + 1 for i in FLOWL), "total_s": round(len(y) / SR, 2),
       "words": nwords, "wpm_overall": round(nwords / (len(y) / SR) * 60, 1), "wpm_speech_only": round(nwords / speech * 60, 1),
       "render": timing, "lines": [{"n": i + 1, "start_s": starts[i], "seconds": parts[i][1]["seconds"], "pause_after": pauses[i],
                                     "exaggeration": lines[i]["exaggeration"], "try": best[i]["try"], "wer": best[i]["wer"], "diff": best[i]["diff"],
                                     "heard": best[i]["heard"], "median_pitch_hz": best[i].get("median_pitch_hz"), "punct_pauses": parts[i][1]["pauses"], "unmatched_punct": parts[i][1]["unmatched_punct"]}
                                    for i in range(len(lines))]}
(ROOT / "audio" / f"{a.slug}.vo.json").write_text(json.dumps(rep, indent=1, ensure_ascii=False))
print(json.dumps({k: rep[k] for k in ["total_s", "words", "wpm_overall", "wpm_speech_only", "cfg_weight"]}))
# captions: each line's own word timings (whisper on that line), shifted through the
# inserted pauses and the line's start; mapped onto the display text ("1750" <- "seventeen fifty")
caps = []
for i, ln in enumerate(lines):
    disp = ln["text"].split()
    exp, owner = [], []
    for k, tok in enumerate(disp):
        for piece in words(tok):
            exp.append(piece); owner.append(k)
    heard = parts[i][1]["words"]
    hn = [words(w[0])[0] if words(w[0]) else "" for w in heard]
    sm = difflib.SequenceMatcher(a=exp, b=hn, autojunk=False)
    t = [[None, None] for _ in disp]
    for blk in sm.get_matching_blocks():
        for q in range(blk.size):
            k = owner[blk.a + q]; w = heard[blk.b + q]
            t[k][0] = w[1] if t[k][0] is None else t[k][0]; t[k][1] = w[2]
    known = [k for k in range(len(disp)) if t[k][0] is not None]
    for k in range(len(disp)):  # interpolate unmatched words between neighbours
        if t[k][0] is None:
            p_ = max([q for q in known if q < k], default=None); n_ = min([q for q in known if q > k], default=None)
            s0 = t[p_][1] if p_ is not None else 0.0; e0 = t[n_][0] if n_ is not None else parts[i][1]["seconds"]
            t[k] = [s0, max(s0 + 0.05, e0)]
    for k, tok in enumerate(disp):
        caps.append({"word": tok, "start": round(starts[i] + t[k][0], 3), "end": round(starts[i] + t[k][1], 3)})
(ROOT / "src" / "captions" / f"{a.slug}.json").write_text(json.dumps(caps, indent=1, ensure_ascii=False))
print(f"captions: {len(caps)} words (per-line whisper timings) -> src/captions/{a.slug}.json")
