#!/usr/bin/env python3
"""Render a Short's voiceover as per-speaker blocks (ElevenLabs, with timestamps), then assemble.

Usage:
  python3 scripts/vo_blocks.py <slug> render [block ...]   # calls the API (one call per block)
  python3 scripts/vo_blocks.py <slug> assemble [gap_s]     # no API calls; default gap 0.32 s

Reads:  audio/<slug>/blocks.json  {"model_id", "voice_settings", "blocks": [{"id", "voice", "text", "gap_before"?}]}
        voice.json  (engines.elevenlabs.voices: name -> voice_id)
Writes: audio/<slug>/<id>.mp3 + <id>.alignment.json      (render)
        audio/<slug>.mp3, audio/<slug>.vo.json, src/captions/<slug>.json   (assemble)
No time-stretch: blocks are only trimmed to their first/last spoken character and joined with gaps.
Needs ELEVENLABS_API_KEY (any placeholder when the key is injected by the network proxy).
"""
import base64, json, os, subprocess, sys, urllib.request
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from voiceover import words_from_alignment  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
SR = 44100
PRE, POST = 0.04, 0.10  # keep a little air around each block when trimming
MAXP_EARLY, MAXP = 0.36, 0.45  # longest pause kept: first 15 s / elsewhere


def load(slug):
    d = ROOT / "audio" / slug
    return d, json.loads((d / "blocks.json").read_text()), json.loads((ROOT / "voice.json").read_text())


def render(slug, only):
    d, spec, vcfg = load(slug)
    voices = vcfg["engines"]["elevenlabs"]["voices"]
    key = os.environ.get("ELEVENLABS_API_KEY") or sys.exit("ELEVENLABS_API_KEY is not set")
    for b in spec["blocks"]:
        if only and b["id"] not in only:
            continue
        body = {"text": b["text"], "model_id": spec["model_id"], "voice_settings": spec["voice_settings"]}
        url = f"https://api.elevenlabs.io/v1/text-to-speech/{voices[b['voice']]}/with-timestamps?output_format=mp3_44100_128"
        req = urllib.request.Request(url, data=json.dumps(body).encode(), method="POST",
                                     headers={"xi-api-key": key, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                res = json.load(r)
        except urllib.error.HTTPError as e:
            sys.exit(f"{b['id']}: HTTP {e.code} {e.read()[:300]!r} — stopped, no further calls")
        (d / f"{b['id']}.mp3").write_bytes(base64.b64decode(res["audio_base64"]))
        (d / f"{b['id']}.alignment.json").write_text(json.dumps(res["alignment"]))
        w = words_from_alignment(res["alignment"])
        print(f"{b['id']} ({b['voice']}): {len(w)} words, {w[0]['start']:.2f}–{w[-1]['end']:.2f} s")


def decode(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)


def silences(audio, thr_db=-38, min_d=0.2):
    """Silent runs [(start, end)] via ffmpeg silencedetect (the same measure the QA uses)."""
    r = subprocess.run(["ffmpeg", "-hide_banner", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                        "-af", f"silencedetect=n={thr_db}dB:d={min_d}", "-f", "null", "-"],
                       input=audio.tobytes(), capture_output=True)
    runs, s0 = [], None
    for line in r.stderr.decode().splitlines():
        if "silence_start:" in line:
            s0 = float(line.split("silence_start:")[1].split()[0])
        elif "silence_end:" in line and s0 is not None:
            runs.append((max(0.0, s0), float(line.split("silence_end:")[1].split()[0]))); s0 = None
    return runs


def cap_silences(audio, words, blocks):
    """Shorten any measured silence over the limit by cutting its middle (no stretching)."""
    cuts = []
    for s, e in silences(audio):
        if s < 0.05 or e > len(audio) / SR - 0.05:
            continue
        limit = MAXP_EARLY if s < 15 else MAXP
        extra = (e - s) - limit
        if extra > 0.005:
            c0 = s + (e - s - extra) / 2
            cuts.append((c0, extra))
    for c0, extra in reversed(cuts):
        i0, i1 = int(c0 * SR), int((c0 + extra) * SR)
        f = int(0.004 * SR)
        audio = audio.copy()
        audio[i0 - f:i0] *= np.linspace(1, 0, f)
        audio[i1:i1 + f] *= np.linspace(0, 1, f)
        audio = np.concatenate([audio[:i0], audio[i1:]])

    def sh(tm):
        return round(tm - sum(x for c, x in cuts if tm > c), 3)
    words = [{**w, "start": sh(w["start"]), "end": sh(w["end"])} for w in words]
    blocks = [{**b, "start": sh(b["start"]), "end": sh(b["end"])} for b in blocks]
    inner = [(round(e - s, 3), round(s, 2)) for s, e in silences(audio) if s > 0.05 and e < len(audio) / SR - 0.05]
    return audio, words, blocks, max(inner) if inner else None


def assemble(slug, gap):
    d, spec, _ = load(slug)
    out, words, blocks, t = [], [], [], 0.0
    for i, b in enumerate(spec["blocks"]):
        a = decode(d / f"{b['id']}.mp3")
        w = words_from_alignment(json.loads((d / f"{b['id']}.alignment.json").read_text()))
        s0 = max(0.0, w[0]["start"] - PRE)
        s1 = min(len(a) / SR, w[-1]["end"] + POST)
        seg = a[int(s0 * SR):int(s1 * SR)].copy()
        # clamp silences inside the block (cutting silence only; speech is never stretched)
        cuts = []  # (time in block, seconds removed)
        for x, y in zip(w, w[1:]):
            limit = MAXP_EARLY if t + (x["end"] - s0) < 15 else MAXP
            extra = (y["start"] - x["end"]) - limit
            if extra > 0.01:
                c0 = x["end"] - s0 + 0.06  # leave the word's tail
                c0 = c0 + ((y["start"] - s0 - 0.04) - c0 - extra) / 2  # cut from the middle of the silence
                i0, i1 = int(c0 * SR), int((c0 + extra) * SR)
                f2 = int(0.004 * SR)
                seg[i0 - f2:i0] *= np.linspace(1, 0, f2)
                seg[i1:i1 + f2] *= np.linspace(0, 1, f2)
                seg = np.concatenate([seg[:i0], seg[i1:]])
                cuts.append((c0 + s0, (i1 - i0) / SR))
        def shift(tm):
            return tm - sum(r for c, r in cuts if tm > c)
        w = [{**x, "start": shift(x["start"]), "end": shift(x["end"])} for x in w]
        f = int(0.008 * SR)  # 8 ms fades so trims never click
        seg[:f] *= np.linspace(0, 1, f)
        seg[-f:] *= np.linspace(1, 0, f)
        if i:  # gap measured word-end to word-start (a block's optional "gap_before" overrides the default)
            sil = b.get("gap_before", gap) - POST - PRE
            out.append(np.zeros(int(max(0.0, sil) * SR), np.float32))
            t += max(0.0, sil)
        off = t - s0
        for x in w:
            words.append({"word": x["word"], "start": round(x["start"] + off, 3), "end": round(x["end"] + off, 3), "block": b["id"], "voice": b["voice"]})
        blocks.append({"id": b["id"], "voice": b["voice"], "start": round(t, 3), "end": round(t + len(seg) / SR, 3)})
        out.append(seg)
        t += len(seg) / SR
    audio = np.concatenate(out)
    audio, words, blocks, measured = cap_silences(audio, words, blocks)
    wav = d / "assembled.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", str(wav)],
                   input=audio.tobytes(), check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-c:a", "libmp3lame", "-b:a", "192k",
                    str(ROOT / "audio" / f"{slug}.mp3")], check=True)
    wav.unlink()
    caps = [{k: x[k] for k in ("word", "start", "end", "voice")} for x in words]  # voice drives peg-doll lip flaps
    (ROOT / "src" / "captions" / f"{slug}.json").write_text(json.dumps(caps, indent=1))
    pauses = [(round(b2["start"] - a2["end"], 3), a2["word"], b2["word"], round(a2["end"], 2)) for a2, b2 in zip(words, words[1:])]
    total = len(audio) / SR
    rep = {"engine": "elevenlabs", "model_id": spec["model_id"], "gap_s": gap, "total_s": round(total, 2),
           "words": len(words), "wpm": round(len(words) / (words[-1]["end"] - words[0]["start"]) * 60, 1),
           "longest_pause_alignment": max(pauses), "longest_silence_measured": measured,
           "pauses_over_0_4": [p for p in pauses if p[0] > 0.4], "blocks": blocks}
    (ROOT / "audio" / f"{slug}.vo.json").write_text(json.dumps(rep, indent=1))
    print(json.dumps({k: v for k, v in rep.items() if k != "blocks"}, indent=1))
    for b in blocks:
        print(f"  {b['id']:8s} {b['start']:6.2f}–{b['end']:6.2f}  {b['voice']}")


if __name__ == "__main__":
    slug, cmd = sys.argv[1], sys.argv[2]
    if cmd == "render":
        render(slug, set(sys.argv[3:]))
    else:
        assemble(slug, float(sys.argv[3]) if len(sys.argv) > 3 else 0.32)
