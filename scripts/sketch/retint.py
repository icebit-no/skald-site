# Makes the sketch's stand-in for a take recorded over the page's own ground: the take in src/media/ with its plain
# backdrop turned from the recording's grey to soot, the pill's shadow with it. A real take over soot (take.sh with
# FILL=12100d, and compose.py's BG to match) replaces it once that version of «Slik verkar det» is chosen.
#
#   python3 -I scripts/sketch/retint.py <work dir>
#
# reads src/media/take-nn.avif and take-nn-still.webp and writes src/media/sketch/take-soot-nn.avif and
# take-soot-nn-still.webp. Needs ffmpeg with libsvtav1, cwebp, Pillow and NumPy.
import glob
import os
import subprocess
import sys

import numpy as np
from PIL import Image

WORK = sys.argv[1]
MEDIA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'media')
GREY = np.array([38.0, 40.0, 44.0])  # the backdrop as the clip has it
SOOT = np.array([18.0, 16.0, 13.0])  # --soot


def on_soot(image):
    """Every pixel that is the backdrop, or the backdrop darkened by the pill's shadow, in soot darkened as much."""
    pixels = np.asarray(image.convert('RGB')).astype(float)
    shade = (pixels / GREY).mean(axis=2, keepdims=True)
    is_backdrop = (np.abs(pixels - shade * GREY).max(axis=2, keepdims=True) < 5) & (shade < 1.1)
    return Image.fromarray(np.where(is_backdrop, np.clip(shade * SOOT, 0, 255), pixels).round().astype(np.uint8))


frames_in, frames_out = f'{WORK}/in', f'{WORK}/out'
os.makedirs(frames_in, exist_ok=True)
os.makedirs(frames_out, exist_ok=True)
os.makedirs(f'{MEDIA}/sketch', exist_ok=True)
# An animated AVIF holds its first frame as a picture of its own before the frames; the frames are the second stream.
subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{MEDIA}/take-nn.avif', '-map', '0:v:1', '-y', f'{frames_in}/%04d.png'], check=True)
for path in sorted(glob.glob(f'{frames_in}/*.png')):
    on_soot(Image.open(path)).save(f'{frames_out}/{os.path.basename(path)}')
subprocess.run(['ffmpeg', '-v', 'error', '-framerate', '30', '-i', f'{frames_out}/%04d.png', '-c:v', 'libsvtav1', '-preset', '4',
                '-crf', '40', '-pix_fmt', 'yuv420p', '-loop', '0', '-f', 'avif', '-y', f'{MEDIA}/sketch/take-soot-nn.avif'],
               check=True, env={**os.environ, 'SVT_LOG': '1'})
on_soot(Image.open(f'{MEDIA}/take-nn-still.webp')).save(f'{WORK}/still.png')
subprocess.run(['cwebp', '-quiet', '-q', '80', '-m', '6', f'{WORK}/still.png', '-o', f'{MEDIA}/sketch/take-soot-nn-still.webp'], check=True)
