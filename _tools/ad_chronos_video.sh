#!/bin/bash
# Βίντεο διαφήμισης Chronos (20 με 25″, χωρίς ήχο) από κομμάτια του assets/video/chronos-el.mp4.
# Το countdown του αρχικού βίντεο δεν έχει φωτογραφίες: στη θέση της οθόνης μπαίνει το screenshot που έχει.
# Τρέξιμο: bash _tools/ad_chronos_video.sh  →  _social/video/ad-chronos-el.mp4
set -e
cd "$(dirname "$0")/.."
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
python3 - "$T" <<'P'
import sys
from PIL import Image, ImageDraw
im = Image.open('assets/screens/chronos/iphone/el/chronos-iphone-08-countdown.webp').convert('RGB').resize((705, 1533), Image.LANCZOS)
m = Image.new('L', (705 * 4, 1533 * 4), 0)
ImageDraw.Draw(m).rounded_rectangle((0, 0, 705 * 4 - 1, 1533 * 4 - 1), 74 * 4, fill=255)
im.putalpha(m.resize((705, 1533), Image.LANCZOS)); im.save(sys.argv[1] + '/cd.png')
P
f=""; c=""; i=0
# αρχή, τέλος (δευτερόλεπτα στο αρχικό), επιβράδυνση
for r in "3.3 5.2 1.5" "42.1 43.4 2.0" "48.0 49.0 1.4" "51.3 55.5 1" "57.8 58.8 3" "65.3 68.5 1" "108.5 109.2 4" "129.6 132.2 1"; do
  set -- $r
  f+="[0:v]trim=$1:$2,setpts=(PTS-STARTPTS)*$3,fps=30,setsar=1"
  if [ "$1" = 57.8 ]; then f+="[b];[b][1:v]overlay=187:317"; fi
  f+="[s$i];"; c+="[s$i]"; i=$((i+1))
done
ffmpeg -v error -y -i assets/video/chronos-el.mp4 -i "$T/cd.png" -filter_complex "$f${c}concat=n=$i:v=1,format=yuv420p[v]" \
  -map "[v]" -an -c:v libx264 -crf 20 -preset medium -movflags +faststart _social/video/ad-chronos-el.mp4
