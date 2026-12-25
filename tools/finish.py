"""Turns a render into a small WebP. The floor shadow is faded out near the frame so no edge shows.
Usage: python finish.py in.png out.webp      needs: pip install pillow numpy"""
import sys
import numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1])).copy(); h, w, _ = a.shape
y, x = np.mgrid[0:h, 0:w]; edge = np.minimum(np.minimum(x, w - 1 - x) / (w * .12), np.minimum(y, h - 1 - y) / (h * .14)).clip(0, 1); edge = edge * edge * (3 - 2 * edge)
shadow = (a[..., :3].max(-1) < 3) & (a[..., 3] < 250); al = a[..., 3] / 255
al = np.where(shadow, ((al - .05) / .95).clip(0, 1) * edge, al); a[..., 3] = (al * 255).round()
Image.fromarray(a).save(sys.argv[2], quality=84, alpha_quality=90, method=6)
