#!/bin/bash
# The takes the site shows of Skald's theme System on Omarchy, in nynorsk and bokmål: recorded on Hyprland from
# Skald's capture example over a plain backdrop in the theme's background, which the page draws around the clip,
# then composed (compose.py) and encoded into src/media/ as system-omarchy-nn and system-omarchy-nb.
#
#   SKALD_TARGET=/path/to/skald-copy/target scripts/capture/omarchy.sh <work dir>
#
# The Skald copy has skald-capture.patch and then skald-capture-omarchy.patch applied and the example built (README,
# The three systems). Omarchy's theme must be Tokyo Night, whose colours the page draws, with Omarchy's own font
# and rounding. While the takes are recorded the backdrop fills the screen and the focused display is set to scale
# 2, for clips twice the size they are drawn at; both are undone at the end. Needs gpu-screen-recorder, imv, jq and
# FFmpeg with libsvtav1 and libwebp; compose.py needs Pillow and NumPy (PYTHON names an interpreter that has them).
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
work=$1
: "${SKALD_TARGET:?the target folder of a patched Skald copy}"
capture=$SKALD_TARGET/release/examples/capture
media=$here/../../src/media
current=${XDG_STATE_HOME:-$HOME/.local/state}/omarchy/current
python=${PYTHON:-python3}

if [ "$(cat "$current/theme.name")" != tokyo-night ]; then
  echo "Omarchy's theme is not Tokyo Night (omarchy theme set tokyo-night)" >&2
  exit 1
fi
mkdir -p "$work/raw"

# The backdrop: the theme's background, exactly. FFmpeg's colour source would round it through YUV.
background=$(sed -n 's/^background = "#\([0-9a-fA-F]\{6\}\)"/\1/p' "$current/theme/colors.toml")
{
  printf 'P6\n16 9\n255\n'
  for _ in $(seq 144); do printf "\x${background:0:2}\x${background:2:2}\x${background:4:2}"; done
} > "$work/raw/backdrop.ppm"
ffmpeg -v error -i "$work/raw/backdrop.ppm" -y "$work/raw/backdrop.png"

# The focused display at scale 2 while the takes are recorded, and as it was afterwards.
read -r monitor mode position scale < <(hyprctl monitors -j |
  jq -r '.[] | select(.focused) | "\(.name) \(.width)x\(.height)@\(.refreshRate) \(.x)x\(.y) \(.scale)"')
scale_to() {
  hyprctl eval "hl.monitor({ output = \"$monitor\", mode = \"$mode\", position = \"$position\", scale = $1 })" \
    > /dev/null
}
backdrop='' recorder=''
restore() {
  if [ -n "$recorder" ]; then kill -INT "$recorder" 2> /dev/null || true; fi
  if [ -n "$backdrop" ]; then kill "$backdrop" 2> /dev/null || true; fi
  scale_to "$scale"
}
trap restore EXIT
scale_to 2
sleep 1
imv -f -b "$background" -s full "$work/raw/backdrop.png" > /dev/null 2>&1 &
backdrop=$!
sleep 1.5

# Where Hyprland puts the pill: a short take, whose layer is looked up while it shows.
"$capture" --delay 300 --theme system --speak 1500 --late 200 --tail 300 > /dev/null &
probe=$!
region=''
for _ in $(seq 40); do
  sleep 0.1
  region=$(hyprctl layers -j | jq -r --argjson pid "$probe" \
    'first(.[].levels[][] | select(.namespace == "skald" and .pid == $pid)) | "\(.w)x\(.h)+\(.x)+\(.y)"')
  [ -n "$region" ] && break
done
wait "$probe"
if [ -z "$region" ]; then
  echo "the pill's layer did not show" >&2
  exit 1
fi
echo "pill at $region"

# One take: the pill's layer recorded at 60 frames a second, lossless but for YUV 4:2:0, from before the pill
# appears until after it has gone.
take() {
  local name=$1
  shift
  timeout -s INT 8 gpu-screen-recorder -w region -region "$region" -f 60 -fm cfr -encoder cpu -k h264 -bm qp \
    -ffmpeg-video-opts 'qp=0' -cr full -cursor no -c mkv -o "$work/raw/$name.mkv" > "$work/raw/$name.recorder.log" 2>&1 &
  recorder=$!
  sleep 1
  "$capture" --delay 600 --theme system "$@" > "$work/raw/$name.log"
  wait "$recorder" || true
  recorder=''
}
take system-omarchy-nn --nynorsk --speak 2600 --late 800 --tail 1500 --text "Eg kjem litt seinare i dag."
take system-omarchy-nb --speak 2600 --late 800 --tail 1500 --text "Jeg kommer litt senere i dag."
restore
trap - EXIT

"$python" -I "$here/compose.py" "$work" system-omarchy-nn system-omarchy-nb

# As encode.sh does for macOS, with FFmpeg's libwebp in place of img2webp and cwebp.
export SVT_LOG=1
for lang in nn nb; do
  frames=$work/frames/system-omarchy-$lang out=$media/system-omarchy-$lang
  ffmpeg -v error -framerate 30 -i "$frames/%04d.png" -c:v libsvtav1 -preset 4 -crf 40 -pix_fmt yuv420p -loop 0 \
    -f avif -y "$out.avif"
  ffmpeg -v error -framerate 30 -i "$frames/%04d.png" -c:v libwebp_anim -pix_fmt bgra -quality 80 \
    -compression_level 6 -loop 0 -y "$out.webp"
  ffmpeg -v error -i "$frames-still.png" -c:v libwebp -pix_fmt bgra -quality 80 -compression_level 6 -y "$out-still.webp"
done
