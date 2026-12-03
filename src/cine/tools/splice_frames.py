#!/usr/bin/env python3
"""Replace frame ranges of a base video with re-rendered patches (any resolution; scaled with lanczos),
streaming frame by frame, and mux the given audio.
Usage: splice_frames.py <base.mp4> <audio> <out.mp4> <patch.mp4:a-b> [...]"""
import subprocess, sys
base, audio, out, *patches = sys.argv[1:]
W, H = 1080, 1920
FR = W * H * 3
def reader(path):
    return subprocess.Popen(['ffmpeg', '-v', 'error', '-i', path, '-vf', f'scale={W}:{H}:flags=lanczos', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
pmap = {}
for p in patches:
    path, rng = p.rsplit(':', 1)
    a, b = map(int, rng.split('-'))
    pmap[a] = (path, a, b)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-i', audio,
                        '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', out], stdin=subprocess.PIPE)
br = reader(base)
f = 0
patched = 0
active = None
while True:
    buf = br.stdout.read(FR)
    if len(buf) < FR:
        break
    if f in pmap:
        path, a, b = pmap[f]
        active = (reader(path), b)
    if active:
        pb = active[0].stdout.read(FR)
        if len(pb) == FR:
            buf = pb
            patched += 1
        if f >= active[1]:
            active[0].stdout.close(); active[0].wait(); active = None
    enc.stdin.write(buf)
    f += 1
enc.stdin.close(); enc.wait(); br.wait()
print(f'frames {f}, patched {patched}')
