# The picture behind System on macOS, whose Liquid Glass shows what is behind it: a calm dusk over two ridges, made
# here rather than taken from a screen, so nothing personal is in it. A plain colour would make the glass look like
# a flat grey plate; the ridges cross behind the pill, so its blur and its rim's bending show.
#
#   python3 -I scripts/capture/backdrop.py <out.png> [width height]
#
# The size is the backdrop window's in pixels, twice take.sh's BACKDROP in points (1600 × 520 by default). Needs
# Pillow and NumPy.
import sys

import numpy as np
from PIL import Image, ImageFilter

out = sys.argv[1]
W, H = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (1600, 520)
x = np.arange(W) / W
y = (np.arange(H) / H)[:, None]


def rgb(hex_):
    return np.array([int(hex_[i:i + 2], 16) for i in (0, 2, 4)], float)


def ridge(base, waves):
    """A ridge line, as a fraction of the height from the top, for each column."""
    return base + sum(a * np.sin(2 * np.pi * (f * x + p)) for a, f, p in waves)


def below(line, soft):
    """How much of each pixel lies under the line: 0 above it, 1 below, a soft edge of `soft` pixels."""
    t = (y - line[None, :]) * H / soft + 0.5
    t = np.clip(t, 0, 1)
    return (t * t * (3 - 2 * t))[..., None]


# The sky: dark slate at the top, lighter towards the hills, and a warm glow low behind the pill's upper half.
sky = rgb('1b2233') + (rgb('4b5672') - rgb('1b2233')) * (y ** 1.6)[..., None]
glow = np.exp(-(((x[None, :] - 0.44) / 0.34) ** 2 + ((y - 0.68) / 0.18) ** 2))[..., None]
img = sky + (rgb('c98a66') - sky) * 0.7 * glow

# A far ridge in blue haze across the pill's middle, and a near one, darker, along its lower edge.
far = ridge(0.755, [(0.035, 1.3, 0.10), (0.018, 3.7, 0.55), (0.007, 9.0, 0.20)])
img = img + (rgb('2f3851') + (rgb('262d42') - rgb('2f3851')) * y[..., None] - img) * below(far, 2.5)
near = ridge(0.885, [(0.030, 0.9, 0.62), (0.020, 2.6, 0.05), (0.006, 7.5, 0.80)])
img = img + (rgb('161b26') - img) * below(near, 2.5)

# A little noise against banding in the gradient, the same each time, and a soft focus as in a photograph.
img += np.random.default_rng(7).uniform(-0.6, 0.6, img.shape)
Image.fromarray(np.clip(img.round(), 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)).save(out)
