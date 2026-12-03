#!/usr/bin/env bash
# Re-render only the given frame ranges at 2x (e.g. motion-blurred segments) into <dir>/p-<a>-<b>.mp4
set -euo pipefail
dir="$1"; shift
mkdir -p "$dir"
tmp=$(mktemp -d)
npx remotion bundle src/cine/index.ts --out-dir "$tmp/b" >/dev/null 2>&1
for r in "$@"; do
  npx remotion render "$tmp/b" FlatGeoV3Test08 "$dir/p-$r.mp4" --frames="$r" --scale=2 --codec=h264 --crf=12 --concurrency=2 --muted 2>&1 | grep -iE "error" || true
done
rm -rf "$tmp"
