# One take of the overlay on Windows 11 over a backdrop, recorded losslessly from the screen and cropped to the
# overlay's window, so nothing else on the screen is in it: take.sh's counterpart for Windows.
#
#   powershell -File scripts/capture/take.ps1 <work dir> <name> <seconds> <fill> <arguments for the capture example>
#
# writes <work dir>/raw/<name>.mkv and the example's log beside it. <fill> is a picture (backdrop-windows.py) or a
# colour as hex. Set these for the PC at hand; the defaults are the ones the site's clips were made with (a 3840 × 2160
# screen at 200 %, so the pill is drawn at 2× as on the Mac):
#   SKALD_TARGET   the target folder of a Skald copy with skald-capture.patch applied and the example built
#   CROP           the overlay window's rect on the screen in pixels, as x:y:width:height
# The recording is gdigrab's, not ddagrab's: Desktop Duplication hands over the screen as the HDR pipeline maps it,
# brighter than the windows drew it, so the light acrylic clipped to white and the backdrop came out lighter.
param(
  [Parameter(Mandatory)][string]$Work,
  [Parameter(Mandatory)][string]$Name,
  [Parameter(Mandatory)][int]$Seconds,
  [Parameter(Mandatory)][string]$Fill,
  [Parameter(ValueFromRemainingArguments)][string[]]$Arguments
)
$ErrorActionPreference = 'Stop'
if (-not $env:SKALD_TARGET) { throw 'SKALD_TARGET: the target folder of a patched Skald copy' }
$crop = if ($env:CROP) { $env:CROP } else { '1426:1814:988:244' }
$x, $y, $w, $h = $crop -split ':'
New-Item -ItemType Directory -Force "$Work\raw" | Out-Null
$backdrop = Start-Process powershell -PassThru -WindowStyle Hidden `
  -ArgumentList '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "$PSScriptRoot\backdrop.ps1", $Fill
try {
  Start-Sleep -Milliseconds 1500
  $recorder = Start-Process ffmpeg -PassThru -NoNewWindow -ArgumentList '-hide_banner', '-loglevel', 'error',
    '-f', 'gdigrab', '-draw_mouse', '0', '-framerate', '60', '-offset_x', $x, '-offset_y', $y, '-video_size', "${w}x$h",
    '-i', 'desktop', '-t', $Seconds, '-c:v', 'ffv1', '-y', "$Work\raw\$Name.mkv"
  Start-Sleep -Milliseconds 500
  & "$env:SKALD_TARGET\release\examples\capture.exe" --delay 600 @Arguments | Out-File -Encoding ascii "$Work\raw\$Name.log"
  $recorder.WaitForExit()
} finally {
  Stop-Process -Id $backdrop.Id -ErrorAction SilentlyContinue
}
