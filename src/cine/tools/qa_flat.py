#!/usr/bin/env python3
"""QA: largest flat-colour area per frame (must stay under 15% of the frame).
Usage: python3 src/cine/tools/qa_flat.py <png...>
A 'flat' area = 4-connected region whose colour stays within one 4-bit-per-channel bucket
(differences smaller than ~16/255), measured at 270x480."""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

worst = 0
for p in sys.argv[1:]:
    im = np.asarray(Image.open(p).convert('RGB').resize((270, 480), Image.BILINEAR)).astype(np.int32)
    q = (im[..., 0] >> 4) * 256 + (im[..., 1] >> 4) * 16 + (im[..., 2] >> 4)
    best = 0
    for v in np.unique(q):
        lab, n = ndimage.label(q == v)
        if n:
            best = max(best, np.bincount(lab.ravel())[1:].max())
    frac = best / q.size
    worst = max(worst, frac)
    print(f"{p}: largest flat area {frac * 100:.1f}% {'FLAG' if frac > 0.15 else 'ok'}")
print(f"worst {worst * 100:.1f}%")
