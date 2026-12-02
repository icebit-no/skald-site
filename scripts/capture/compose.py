# Turns the lossless takes of System on macOS (takes.sh), Windows (takes.ps1) or Omarchy (omarchy.sh) into frames
# for encoding: the pill alone over its backdrop, 30 frames a second, and a still of each take, the moment after the
# text has arrived. Each loop starts a second into the take, so its first frame, which a browser that does not
# animate shows, has the pill on it.
#
#   python3 -I scripts/capture/compose.py <work dir> [takes]
#
# <takes> is the takes' name before the language: system for the macOS takes (takes.sh), system-windows for the
# Windows ones (takes.ps1), system-omarchy for Omarchy's (omarchy.sh).
#
# Needs Pillow and NumPy.
import os
import shutil
import subprocess
import sys

import numpy as np
from PIL import Image

WORK = sys.argv[1]
TAKES = sys.argv[2] if len(sys.argv) > 2 else 'system'
RAW, OUT = f'{WORK}/raw', f'{WORK}/frames'
W, H = 988, 244  # the overlay's window as take.sh crops it: 494 × 122 points
FPS = 60  # the recording's; the clips keep every second frame


def frames_of(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{RAW}/{name}.mkv', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)


def first_run(frames):
    """The first run of frames with anything but the backdrop on them: this take's pill, not a later one. The
    recording starts before the pill shows, so its first frame is the backdrop alone, plain or a picture."""
    backdrop = frames[0].astype(int)
    active = [(np.abs(f.astype(int) - backdrop).sum(axis=2) > 6).mean() > 0.002 for f in frames]
    start = active.index(True)
    end = start
    while end + 1 < len(active) and active[end + 1]:
        end += 1
    return start, end


def text_arrives(frames, start, name):
    """The frame the runes appear on: the biggest change near the moment the capture example logged the text."""
    log = open(f'{RAW}/{name}.log').read().split()
    inserted = float(log[log.index('inserted') + 1].rstrip('s'))
    lo, hi = start + int((inserted - 0.3) * FPS), start + int(inserted * FPS) + 6
    diffs = [np.abs(frames[i].astype(int) - frames[i - 1].astype(int)).sum() for i in range(lo, hi)]
    return lo + int(np.argmax(diffs))


def from_a_second_in(order, start):
    """The loop turned to begin a second after the pill appeared."""
    k = next(n for n, i in enumerate(order) if i is not None and i >= start + FPS)
    return order[k:] + order[:k]


def fresh(folder):
    shutil.rmtree(folder, ignore_errors=True)
    os.makedirs(folder)


def pill_clip(name):
    frames = frames_of(name)
    start, end = first_run(frames)
    arrives = text_arrives(frames, start, name)
    print(name, 'pill', start, end, 'text at', arrives)
    folder = f'{OUT}/{name}'
    fresh(folder)
    crop = (22, 22, W - 22, H - 22)  # 944 × 200: AV1 wants multiples of 8
    order = from_a_second_in(list(range(start - 12, end + 30, 2)), start)
    for n, i in enumerate(order):
        Image.fromarray(frames[i]).crop(crop).save(f'{folder}/{n:04d}.png')
    Image.fromarray(frames[arrives + 24]).crop(crop).save(f'{OUT}/{name}-still.png')
    print(' ', len(order), 'frames')


os.makedirs(OUT, exist_ok=True)
for lang in ('nn', 'nb'):
    pill_clip(f'{TAKES}-{lang}')
