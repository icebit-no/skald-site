# Encodes the composed Windows frames (compose.py <work dir> system-windows) into src/media/, as encode.sh does the
# macOS ones: for each language an animated AVIF (SVT-AV1), an animated WebP for browsers without animated AVIF, and
# the still as WebP; and the part of the backdrop (backdrop-windows.py) the page draws around the clip, cut so the
# clip sits in it where the macOS clip sits in its dusk (Systems.astro, .dusk).
#
#   powershell -File scripts/capture/encode.ps1 <work dir>
#
# Needs ffmpeg with libsvtav1, and libwebp's img2webp and cwebp, on the path.
param([Parameter(Mandatory)][string]$Work)
$ErrorActionPreference = 'Stop'
$env:SVT_LOG = '1'  # SVT-AV1's errors only
$media = Resolve-Path "$PSScriptRoot\..\..\src\media"
foreach ($lang in 'nn', 'nb') {
  $frames = "$Work\frames\system-windows-$lang"
  $out = "$media\system-windows-$lang"
  ffmpeg -v error -framerate 30 -i "$frames\%04d.png" -c:v libsvtav1 -preset 4 -crf 40 -pix_fmt yuv420p -loop 0 `
    -f avif -y "$out.avif"
  $pngs = (Get-ChildItem "$frames\*.png" | Sort-Object Name).FullName
  img2webp -loop 0 -lossy -q 80 -m 6 -d 33 @pngs -o "$out.webp" | Out-Null
  cwebp -quiet -q 80 -m 6 "$frames-still.png" -o "$out-still.webp"
}
# The clip is the window take.ps1 records (CROP) less 22 px on each side; the macOS clip's 944 × 200 sits at 246, 298
# in its 1600 × 520 picture.
$crop = if ($env:CROP) { $env:CROP } else { '1426:1814:988:244' }
$x, $y = ($crop -split ':')[0, 1] | ForEach-Object { [int]$_ }
cwebp -quiet -q 82 -m 6 -crop ($x + 22 - 246) ($y + 22 - 298) 1600 520 "$Work\raw\desk.png" -o "$media\windows-desk.webp"
