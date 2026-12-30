#!/usr/bin/env python3
"""Empty-frame check (the last item of the #17 motion standard): flags frames that are mostly empty wall, sky or floor.

Usage: python3 scripts/qa/empty.py <dir of frame PNGs> [--max 0.6]

A frame is cut into a 12 x 21 grid of cells. A cell is "flat" when its pixels barely vary (std of luma < 6 and of
chroma < 5: a plain wall, an empty sky, bare floor; grain and soft gradients stay flat, detail does not). The frame fails
when the largest 4-connected region of flat cells of one colour covers more than --max of the frame (default 0.6).
The report lists failing frames with the share and the region's mean colour.
"""
import glob
import os
import sys

import numpy as np
from PIL import Image

GX, GY = 12, 21


def flat_regions(path):
    im = np.asarray(Image.open(path).convert('RGB').resize((GX * 20, GY * 20)), dtype=np.float32)
    luma = im @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
    flat = np.zeros((GY, GX), bool)
    mean = np.zeros((GY, GX, 3), np.float32)
    for j in range(GY):
        for i in range(GX):
            c = im[j * 20:(j + 1) * 20, i * 20:(i + 1) * 20]
            l = luma[j * 20:(j + 1) * 20, i * 20:(i + 1) * 20]
            mean[j, i] = c.reshape(-1, 3).mean(0)
            flat[j, i] = l.std() < 6 and (c - c.mean((0, 1))).std() < 5
    # largest 4-connected region of flat cells whose colours stay close (a wall, not a wall + a floor)
    seen = np.zeros_like(flat)
    best, best_col = 0, None
    for j in range(GY):
        for i in range(GX):
            if not flat[j, i] or seen[j, i]:
                continue
            stack, region = [(j, i)], []
            seen[j, i] = True
            while stack:
                y, x = stack.pop()
                region.append((y, x))
                for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    yy, xx = y + dy, x + dx
                    if 0 <= yy < GY and 0 <= xx < GX and flat[yy, xx] and not seen[yy, xx] and np.abs(mean[yy, xx] - mean[y, x]).max() < 10:
                        seen[yy, xx] = True
                        stack.append((yy, xx))
            if len(region) > best:
                best, best_col = len(region), np.mean([mean[y, x] for y, x in region], 0)
    return best / (GX * GY), best_col


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(2)
    d = sys.argv[1]
    mx = float(sys.argv[sys.argv.index('--max') + 1]) if '--max' in sys.argv else 0.6
    files = sorted(glob.glob(os.path.join(d, '*.png')))
    fails = []
    for f in files:
        share, col = flat_regions(f)
        if share > mx:
            fails.append((os.path.basename(f), share, col))
    print(f'## empty: {"PASS" if not fails else f"FAIL {len(fails)} frame(s)"}  ({len(files)} frames, max flat region {mx:.0%})')
    for name, share, col in fails:
        print(f'- {name}: {share:.0%} one flat colour (rgb {col[0]:.0f},{col[1]:.0f},{col[2]:.0f})')
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
