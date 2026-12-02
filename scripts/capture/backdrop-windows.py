# The picture behind System on Windows 11, whose acrylic blurs and tints what is behind it: a dark desktop with a blue
# bloom rising from below, after the drawing of the Windows pane (Systems.astro), made here rather than taken from a
# screen, so nothing personal is in it. The bloom stands behind the pill, so the acrylic's blur and tint show.
#
#   python3 -I scripts/capture/backdrop-windows.py <out.png> <width> <height>
#
# The size is the screen's in pixels; backdrop.ps1 stretches it over the whole screen. Needs Pillow and NumPy.
import sys

import numpy as np
from PIL import Image, ImageFilter

out = sys.argv[1]
W, H = int(sys.argv[2]), int(sys.argv[3])
x = (np.arange(W) / W)[None, :]
y = (np.arange(H) / H)[:, None]


def rgb(hex_):
    return np.array([int(hex_[i:i + 2], 16) for i in (0, 2, 4)], float)


def radial(cx, cy, rx, ry):
    """The distance from (cx, cy) in units of the ellipse's radii, as CSS's radial-gradient measures it."""
    return np.sqrt(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2)


def over(img, colour, alpha):
    return img + (rgb(colour) - img) * alpha[..., None]


img = np.broadcast_to(rgb('0a1226'), (H, W, 3)).astype(float)
# A dim blue haze high on the left.
d = radial(0.20, 0.20, 0.70, 0.60)
img = over(img, '1c3e80', 0.8 * np.clip(1 - d / 0.7, 0, 1))
# The bloom from below, behind the pill: bright at its foot, fading out by three quarters of its radius.
d = radial(0.55, 1.08, 0.90, 0.70)
img = over(img, '1f4fa0', 0.7 * np.clip(1 - (d - 0.45) / 0.30, 0, 1) * (d >= 0.45))
img = over(img, '1f4fa0', 0.7 * (d < 0.45))
img = over(img, '3f8ae0', np.clip(1 - d / 0.45, 0, 1))

# A little noise against banding in the gradient, the same each time, and a soft focus.
img = img + np.random.default_rng(7).uniform(-0.6, 0.6, img.shape)
Image.fromarray(np.clip(img.round(), 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)).save(out)
