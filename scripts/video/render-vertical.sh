#!/usr/bin/env bash
# Records the vertical portfolio tour and renders .cache/video/portfolio-tour-vertical.mp4
# (60 s, 1080×1920, with the same music as the wide one). See README.md in this folder.
set -euo pipefail
cd "$(dirname "$0")/../.."
export OUT="${OUT:-.cache/video}"
if [ -z "${SITE:-}" ]; then
  # Recorded from a local build: the live site's security checkpoint turns an automated browser away.
  [ -f dist/index.html ] || npm run build
  npx vite preview --port 4173 --strictPort >/dev/null 2>&1 &
  PREVIEW=$!
  trap 'kill "$PREVIEW" 2>/dev/null || true' EXIT
  export SITE=http://localhost:4173/
  for _ in $(seq 1 60); do curl -sf -o /dev/null "$SITE" && break; sleep 0.5; done
fi
node scripts/video/record-vertical.mjs
python3 scripts/video/music.py 60.5 "$OUT/music.wav"
# The frames are JPEGs (full range, BT.601): converted to video range and BT.709, as phones expect.
ffmpeg -y -loglevel error -framerate 30 -i "$OUT/frames-v/%05d.jpg" -i "$OUT/music.wav" -filter_complex \
  "[0:v]scale=in_range=full:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p,tpad=stop_mode=clone:stop_duration=1,trim=duration=60,fade=t=in:st=0:d=0.4,fade=t=out:st=57.6:d=2.4[v];\
[1:a]adelay=800|800,loudnorm=I=-16:TP=-2:LRA=11,alimiter=limit=0.7:level=false,afade=t=in:d=1.2,afade=t=out:st=57.6:d=2.4,atrim=duration=60[a]" \
  -map "[v]" -map "[a]" -r 30 -c:v libx264 -crf 18 -preset slow -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT/portfolio-tour-vertical.mp4"
echo "Wrote $OUT/portfolio-tour-vertical.mp4"
