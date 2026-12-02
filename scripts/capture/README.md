# Recording Skald's pill

The clips of the theme System in `src/media/`, which the picture of the three systems shows, are recorded from
Skald's real overlay with the scripts here. Each clip is three files for each language: an animated AVIF, an
animated WebP for browsers without animated AVIF, and a still WebP for reduced motion (`src/clips.ts`).

The macOS clip is recorded from Skald's `skald-overlay` capture example on a Mac, over a backdrop window so nothing
else on the screen is in it (`scripts/capture/`). Liquid Glass shows what is behind it, so the backdrop is a dusk
sky with two ridges that `backdrop.py` draws, the same in both languages and nothing taken from a screen; the page
draws the same picture around the clip. To make the clip again, in a copy of Skald (never Skald's own checkout):

```sh
# In the copy of Skald: the capture example, with the pill on a chosen display.
git apply /path/to/skald-site/scripts/capture/skald-capture.patch
cargo build --release -p skald-overlay --example capture

# In skald-site, with DISPLAY_ID, BACKDROP, DEVICE and CROP set for the Mac (take.sh says how):
SKALD_TARGET=/path/to/skald-copy/target scripts/capture/takes.sh /tmp/skald-takes
python3 -I scripts/capture/compose.py /tmp/skald-takes
scripts/capture/encode.sh /tmp/skald-takes   # into src/media/
```

`take.sh` records a single take, and `takes.sh` shows its arguments.

The Windows clip is made the same way on a Windows 11 PC, in PowerShell, by `take.ps1`, `takes.ps1` and
`encode.ps1`. Acrylic blurs and tints what is behind it, so the backdrop is a dark desktop with a blue bloom that
`backdrop-windows.py` draws for the whole screen, shown by `backdrop.ps1`. The takes were made on a 3840 × 2160
screen set to 200 %, so the pill is drawn at 2× as on the Mac, with Windows in dark mode. They are recorded with
ffmpeg's `gdigrab`, because `ddagrab` hands over the screen brighter than the windows drew it. You need ffmpeg with
SVT-AV1, libwebp and a Python with Pillow and NumPy:

```powershell
# In the copy of Skald, as above: git apply …\skald-capture.patch; cargo build --release -p skald-overlay --example capture
$env:SKALD_TARGET = 'C:\path\to\skald-copy\target'; $env:PYTHON = 'C:\path\to\python.exe'
scripts\capture\takes.ps1 $env:TEMP\skald-takes        # CROP in take.ps1 for another screen
& $env:PYTHON -I scripts\capture\compose.py $env:TEMP\skald-takes system-windows
scripts\capture\encode.ps1 $env:TEMP\skald-takes       # into src/media/
```

The Omarchy clip is recorded from the same example on Omarchy, with Hyprland's blur for the `skald` layer as Skald's
`packaging/linux` gives it. The box is its theme's background at 92 %, so the backdrop is that background, plain:
`omarchy.sh` fills the screen with it, sets the display to scale 2 for the takes so the clip is twice the size it is
drawn at, finds the pill's layer with `hyprctl`, records it with gpu-screen-recorder and puts the scale back. Then it
composes and encodes the takes as for macOS, with FFmpeg's libwebp in place of img2webp and cwebp. In a copy of Skald,
on Omarchy with the theme Tokyo Night:

```sh
# In the copy of Skald: the capture example, which on Linux takes Omarchy's theme as Skald does.
git apply /path/to/skald-site/scripts/capture/skald-capture.patch
git apply /path/to/skald-site/scripts/capture/skald-capture-omarchy.patch
cargo build --release -p skald-overlay --example capture

# In skald-site: records, composes and encodes into src/media/.
SKALD_TARGET=/path/to/skald-copy/target scripts/capture/omarchy.sh /tmp/skald-takes
```
