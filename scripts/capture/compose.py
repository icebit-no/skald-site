# Turns the lossless takes (take.sh) into frames for encode.sh: the main clip, a document card above the pill with
# the text appearing in it when Skald inserts it, and the theme clips, the pill alone; 30 frames a second, and a
# still of each, the moment after the text has arrived. Each loop starts a second into the take, so its first
# frame, which a browser that does not animate shows, has the pill on it.
#
#   python3 -I scripts/capture/compose.py <work dir> [clip ...]
#
# The clips are main, runepinne, smidd-jern, rund and system; all of them when none is named.
#
# Needs Pillow and NumPy, and the system font SF (macOS) for the card.
import os
import shutil
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

WORK = sys.argv[1]
CLIPS = sys.argv[2:] or ['main', 'runepinne', 'smidd-jern', 'rund', 'system']
RAW, OUT = f'{WORK}/raw', f'{WORK}/frames'
W, H = 988, 244  # the overlay's window as take.sh crops it: 494 × 122 points
BG = (38, 39, 43)  # the plain backdrop as the screen recording gives it, around the main clip's card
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


FONT = ImageFont.truetype('/System/Library/Fonts/SFNS.ttf', 30)
PAPER, INK, CARET = (247, 245, 240), (32, 32, 34), (60, 60, 64)
LEFT, TOP, RIGHT = 64, 36, 924  # the card, as wide as the pill
PAD, LINE = 34, 46


def wrap(text, width):
    lines, line = [], ''
    for word in text.split(' '):
        trial = f'{line} {word}'.strip()
        if FONT.getlength(trial) <= width:
            line = trial
        else:
            lines.append(line)
            line = word
    return lines + [line]


def card(text, shown, caret_on, alpha=1.0):
    """The document: a greeting, then the caret, or the inserted text with the caret after it."""
    lines = ['Hei Kari,'] + wrap(text, RIGHT - LEFT - 2 * PAD)
    height = 2 * PAD + LINE * len(lines) - 10
    img = Image.new('RGB', (W, TOP + height), BG)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((LEFT, TOP, RIGHT, TOP + height), radius=18, fill=PAPER)
    d.text((LEFT + PAD, TOP + PAD), lines[0], font=FONT, fill=INK)
    x, y = LEFT + PAD, TOP + PAD + LINE
    end = (x, y)
    if shown:
        ink = tuple(int(PAPER[c] + (INK[c] - PAPER[c]) * alpha) for c in range(3))
        for n, line in enumerate(lines[1:]):
            d.text((x, y + n * LINE), line, font=FONT, fill=ink)
        end = (x + FONT.getlength(lines[-1]) + 2, y + (len(lines) - 2) * LINE)
    if caret_on:
        d.rectangle((end[0], end[1] + 2, end[0] + 2, end[1] + 36), fill=CARET)
    return img


def main_clip(name, text):
    frames = frames_of(name)
    start, end = first_run(frames)
    arrives = text_arrives(frames, start, name)
    print(name, 'pill', start, end, 'text at', arrives)
    folder = f'{OUT}/{name}'
    fresh(folder)
    top = card(text, True, False)
    # The pill 24 px under the card: the take's rows from 56 down keep 8 px above the pill and its shadow below.
    # 992 wide and a multiple of 8 high, as AV1 wants.
    pill_y = top.height + 16
    height = -(-(pill_y + H - 80) // 8) * 8
    # The take from just before the pill to just after it leaves; then the text stands 1.6 s and fades.
    hold, fade = 48, 7
    order = list(range(start - 15, end + 12, 2)) + [None] * (hold + fade)
    fading = {len(order) - fade + k: 1 - (k + 1) / fade for k in range(fade)}
    for n, i in enumerate(order):
        if i is None:
            order[n] = ('after', fading.get(n, 1.0))
    for n, step in enumerate(from_a_second_in(order, start)):
        i = step if isinstance(step, int) else None
        alpha = 1.0 if i is not None else step[1]
        img = Image.new('RGB', (W + 4, height), BG)
        img.paste(card(text, i is None or i >= arrives, (n * 2 / FPS / 0.53) % 2 < 1, alpha), (2, 0))
        if i is not None:
            img.paste(Image.fromarray(frames[i][56:H - 24]), (2, pill_y))
        img.save(f'{folder}/{n:04d}.png')
        if i is not None and arrives + 24 <= i < arrives + 26:
            img.save(f'{OUT}/{name}-still.png')
    print(' ', len(order), 'frames', img.size)


def theme_clip(name):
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
if 'main' in CLIPS:
    main_clip('main-nn', 'Kan du sende meg notata frå møtet i går? Eg ser på dei før lunsj.')
    main_clip('main-nb', 'Kan du sende meg notatene fra møtet i går? Jeg ser på dem før lunsj.')
for theme in ('runepinne', 'smidd-jern', 'rund', 'system'):
    if theme in CLIPS:
        for lang in ('nn', 'nb'):
            theme_clip(f'{theme}-{lang}')
