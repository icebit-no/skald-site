#!/bin/zsh
# The takes the site shows: Skald's theme System on macOS, in nynorsk and bokmål.
#
#   scripts/capture/takes.sh <work dir>
set -eu
here=${0:A:h}
work=$1
: ${SKALD_TARGET:?the target folder of a patched Skald copy}

# System on macOS 26 is Liquid Glass (D-93), which shows what is behind it; over a plain colour it would be a flat
# grey plate, so its takes stand over backdrop.py's picture, the same in both languages.
mkdir -p $work/raw
python3 -I $here/backdrop.py $work/raw/glass.png
glass() { FILL=$work/raw/glass.png $here/take.sh $work "$@" }
glass system-nn 7 -- --theme system --nynorsk --speak 2600 --late 800 --tail 1500 --text "Eg kjem litt seinare i dag."
glass system-nb 7 -- --theme system --speak 2600 --late 800 --tail 1500 --text "Jeg kommer litt senere i dag."
