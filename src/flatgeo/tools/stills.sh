#!/usr/bin/env bash
# Quick review grid: src/flatgeo/tools/stills.sh <out.png> <frame...>  (quarter scale, 7 per row)
set -euo pipefail
out="$1"; shift
tmp=$(mktemp -d)
npx remotion bundle src/flatgeo/index.ts --out-dir "$tmp/b" >/dev/null 2>&1
for f in "$@"; do npx remotion still "$tmp/b" FlatGeoTest08 "$tmp/f$f.png" --frame="$f" --scale=0.25 2>&1 | grep -i error || true; done
python3 - "$tmp" "$out" "$@" <<'PY'
import sys
from PIL import Image
d,out,*fs=sys.argv[1:]
ims=[Image.open(f'{d}/f{f}.png') for f in fs]
w,h=ims[0].size; cols=min(7,len(ims)); rows=(len(ims)+cols-1)//cols
s=Image.new('RGB',(w*cols,h*rows))
for i,im in enumerate(ims): s.paste(im,((i%cols)*w,(i//cols)*h))
s.save(out)
PY
rm -rf "$tmp"
