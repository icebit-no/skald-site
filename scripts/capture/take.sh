#!/bin/zsh
# One take of the overlay over a plain backdrop, recorded losslessly from the screen and cropped to the overlay's
# window, so nothing else on the screen is in it:
#
#   scripts/capture/take.sh <work dir> <name> <seconds> -- <arguments for the capture example>
#
# writes <work dir>/raw/<name>.mkv and the example's log beside it. Set these for the Mac at hand; the values below
# are the ones the site's clips were made with (a built-in Retina display, NSScreenNumber 1, left of the main one):
#   SKALD_TARGET   the target folder of a Skald copy with skald-capture.patch applied and the example built
#   DISPLAY_ID     the display the pill goes to (a 2× one, for sharp clips)
#   BACKDROP       the backdrop window's rect, x y width height in Cocoa's global coordinates, under the pill
#   DEVICE         ffmpeg's avfoundation index for that display (ffmpeg -f avfoundation -list_devices true -i "")
#   CROP           the overlay window's rect on that display in pixels, as ffmpeg's crop=w:h:x:y (see windows.swift)
#   FILL           the backdrop: a colour as hex, or a picture twice BACKDROP's size (backdrop.py)
set -eu
here=${0:A:h}
work=$1; name=$2; seconds=$3; shift 4
: ${SKALD_TARGET:?the target folder of a patched Skald copy}
: ${DISPLAY_ID:=1} ${BACKDROP:=-1264 0 800 260} ${DEVICE:=3} ${CROP:=988:244:1234:1990} ${FILL:=2b2d31}
mkdir -p $work/raw $work/bin
[ -x $work/bin/backdrop ] || swiftc -O $here/backdrop.swift -o $work/bin/backdrop
$work/bin/backdrop ${=BACKDROP} $FILL & backdrop=$!
trap 'kill $backdrop 2>/dev/null' EXIT
sleep 0.8
ffmpeg -hide_banner -loglevel error -f avfoundation -capture_cursor 0 -pixel_format bgr0 -framerate 60 -i "$DEVICE:none" \
  -t $seconds -vf "crop=$CROP" -c:v ffv1 -y $work/raw/$name.mkv & recorder=$!
sleep 0.5
SKALD_CAPTURE_DISPLAY=$DISPLAY_ID $SKALD_TARGET/release/examples/capture --delay 600 "$@" > $work/raw/$name.log 2>&1
wait $recorder
