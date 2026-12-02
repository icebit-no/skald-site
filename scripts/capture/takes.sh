#!/bin/zsh
# Every take the site shows, in nynorsk and bokmål, and the settings window's stills (see take.sh for the settings):
#
#   scripts/capture/takes.sh <work dir>
set -eu
here=${0:A:h}
work=$1
: ${SKALD_TARGET:?the target folder of a patched Skald copy}
take() { $here/take.sh $work "$@" }
take main-nn 8.5 -- --theme runepinne --nynorsk --speak 3400 --late 1000 --tail 1600 \
  --text "Kan du sende meg notata frå møtet i går? Eg ser på dei før lunsj."
take main-nb 8.5 -- --theme runepinne --speak 3400 --late 1000 --tail 1600 \
  --text "Kan du sende meg notatene fra møtet i går? Jeg ser på dem før lunsj."
for theme in runepinne smidd-jern rund; do
  take $theme-nn 7 -- --theme $theme --nynorsk --speak 2600 --late 800 --tail 1500 --text "Eg kjem litt seinare i dag."
  take $theme-nb 7 -- --theme $theme --speak 2600 --late 800 --tail 1500 --text "Jeg kommer litt senere i dag."
done

# System on macOS 26 is Liquid Glass (D-93), which shows what is behind it; over the plain backdrop it would be a flat
# grey plate, so its takes stand over backdrop.py's picture, the same in both languages.
python3 -I $here/backdrop.py $work/raw/glass.png
glass() { FILL=$work/raw/glass.png $here/take.sh $work "$@" }
glass system-nn 7 -- --theme system --nynorsk --speak 2600 --late 800 --tail 1500 --text "Eg kjem litt seinare i dag."
glass system-nb 7 -- --theme system --speak 2600 --late 800 --tail 1500 --text "Jeg kommer litt senere i dag."

# The settings window on the same display, captured as that window alone and without its shadow.
[ -x $work/bin/windows ] || swiftc -O $here/windows.swift -o $work/bin/windows
for lang in nn nb; do
  flags=(--ready); [ $lang = nn ] && flags+=(--nynorsk)
  SKALD_CAPTURE_DISPLAY=${DISPLAY_ID:-1} $SKALD_TARGET/release/examples/settings $flags > /dev/null 2>&1 & settings=$!
  sleep 3
  screencapture -l $($work/bin/windows settings | awk '$2 == 0 { print $1; exit }') -o -x $work/raw/settings-$lang.png
  kill $settings
  sleep 0.5
done
