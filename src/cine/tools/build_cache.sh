#!/usr/bin/env bash
# Render the static far layers once per shot (2x, transparent PNG) into public/cine-cache/.
set -euo pipefail
tmp=$(mktemp -d)
npx remotion bundle src/cine/index.ts --out-dir "$tmp/b" >/dev/null 2>&1
for shot in "$@"; do
  for layer in mtn trees rays fence hedge tuftsFar; do
    npx remotion still "$tmp/b" CineCache08 "public/cine-cache/$shot-$layer.png" --props="{\"shot\":\"$shot\",\"layer\":\"$layer\"}" --scale=2 --image-format=png 2>&1 | grep -iE "error" || true
  done
done
rm -rf "$tmp"
