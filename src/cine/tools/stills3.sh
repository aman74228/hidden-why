#!/usr/bin/env bash
# Quarter-scale review grid for FlatGeoV3Test08: stills3.sh <out.png> <cols> <frame...>  (live layers, no cache)
set -euo pipefail
out="$1"; cols="$2"; shift 2
tmp=$(mktemp -d)
npx remotion bundle src/cine/index.ts --out-dir "$tmp/b" >/dev/null 2>&1
for f in "$@"; do npx remotion still "$tmp/b" FlatGeoV3Test08 "$tmp/f$f.png" --frame="$f" --scale=0.25 --props='{"noCache":true}' 2>&1 | grep -i error || true; done
python3 - "$tmp" "$out" "$cols" "$@" <<'PY'
import sys
from PIL import Image
d,out,cols,*fs=sys.argv[1:]; cols=int(cols)
ims=[Image.open(f'{d}/f{f}.png') for f in fs]
w,h=ims[0].size; rows=(len(ims)+cols-1)//cols
s=Image.new('RGB',(w*cols,h*rows))
for i,im in enumerate(ims): s.paste(im,((i%cols)*w,(i//cols)*h))
s.save(out)
PY
rm -rf "$tmp"
