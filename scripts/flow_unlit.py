#!/usr/bin/env python3
"""Make an "every flame out" copy of a Flow clip (Short #8, line 8: Flow can't render unlit candles).

For every frame: detect flame pixels (bright warm yellow/orange, and bright blue gas flame), grow them
into a soft mask, and replace them with a dark blur of the frame (wicks, jars and smoke stay visible).
A wider, weaker halo dims each flame's glow on the jar. Then grade the whole frame ~1 stop darker
and bluer. Output: <out> (720x1280, same fps, no audio); flow_prep.py upscales it like any clip.

usage: python3 scripts/flow_unlit.py public/flow/08/05.mp4 public/flow/08/derived/05-unlit.mp4 [--from 1.4]
"""
import argparse, subprocess
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

ap = argparse.ArgumentParser(); ap.add_argument("src"); ap.add_argument("out"); ap.add_argument("--from", dest="t0", type=float, default=0.0)
ap.add_argument("--stop", type=float, default=1.0, help="exposure change in stops (1 = half as bright)")
a = ap.parse_args()
W, H = map(int, subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height", "-of", "csv=p=0", a.src],
                                capture_output=True, text=True, check=True).stdout.strip().split(","))
fps = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=r_frame_rate", "-of", "csv=p=0", a.src],
                     capture_output=True, text=True, check=True).stdout.strip()
raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(a.t0), "-i", a.src, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
frames = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)

def flame_mask(f):
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    warm = (r > 0.72) & (g > 0.5) & (r - b > 0.25)
    blue = (b > 0.65) & (b - r > 0.15) & (g > 0.45)
    return (warm | blue).astype(np.float32)

def soft(m, grow, blur):
    im = Image.fromarray((m * 255).astype(np.uint8))
    im = im.filter(ImageFilter.MaxFilter(grow | 1)).filter(ImageFilter.GaussianBlur(blur))
    return np.asarray(im, np.float32)[..., None] / 255

k = 2 ** -a.stop
tint = np.array([0.82, 0.92, 1.12], np.float32)  # bluer night
out = []
for fr in frames:
    f = fr.astype(np.float32) / 255
    m = flame_mask(f)
    core = np.clip(soft(m, 15, 5) * 1.6, 0, 1)   # the flame itself
    halo = soft(m, 41, 16)                        # its glow on the jar / table
    blur = np.asarray(Image.fromarray(fr).filter(ImageFilter.GaussianBlur(9)), np.float32) / 255
    dark = blur * np.array([0.16, 0.17, 0.22], np.float32)   # what a dead wick looks like at dusk
    g = f * (1 - 0.55 * np.clip(halo * 2.2, 0, 1))           # dim the glow
    g = g * (1 - core) + dark * core
    g = np.clip(g * k * tint, 0, 1)
    out.append((g * 255).astype(np.uint8))
Path(a.out).parent.mkdir(parents=True, exist_ok=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", fps, "-i", "-",
                "-c:v", "libx264", "-crf", "14", "-pix_fmt", "yuv420p", a.out], input=np.stack(out).tobytes(), check=True)
print(f"{len(out)} frames -> {a.out}")
