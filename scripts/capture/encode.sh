#!/bin/zsh
# Encodes the composed frames (compose.py) into src/media/: an animated AVIF (SVT-AV1), an animated WebP for
# browsers without animated AVIF, and the still as WebP; the settings window as WebP, which keeps its corners.
#
#   scripts/capture/encode.sh <work dir> [clip ...]
#
# The clips are main, runepinne, smidd-jern, rund, system and settings; all of them when none is named.
set -eu
export SVT_LOG=1  # SVT-AV1's errors only
work=$1; shift
media=${0:A:h:h:h}/src/media
typeset -A names=(main take runepinne theme-runepinne smidd-jern theme-smidd-jern rund theme-rund system system-macos)
clips=($@); (( $#clips )) || clips=(${(k)names} settings)
for clip in ${clips:#settings}; do
  [ -n "${names[$clip]-}" ] || { echo "no clip $clip" >&2; exit 1 }
  for lang in nn nb; do
    frames=$work/frames/$clip-$lang out=$media/$names[$clip]-$lang
    ffmpeg -v error -framerate 30 -i $frames/%04d.png -c:v libsvtav1 -preset 4 -crf 40 -pix_fmt yuv420p -loop 0 \
      -f avif -y $out.avif
    img2webp -loop 0 -lossy -q 80 -m 6 -d 33 $frames/*.png -o $out.webp > /dev/null 2>&1
    cwebp -quiet -q 80 -m 6 $frames-still.png -o $out-still.webp
  done
done
if (( ${clips[(Ie)settings]} )); then
  for lang in nn nb; do
    cwebp -quiet -q 82 -m 6 -alpha_q 100 $work/raw/settings-$lang.png -o $media/settings-$lang.webp
  done
fi
