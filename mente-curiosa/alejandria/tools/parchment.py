"""Genera la textura de pergamino (procedural, 100 % propia)."""
import pathlib, numpy as np
from PIL import Image, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parent.parent
W, H = 1240, 2200
rng = np.random.default_rng(3)


def noise(scale):
    small = rng.random((H // scale + 2, W // scale + 2)).astype(np.float32)
    im = Image.fromarray((small * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)
    return np.asarray(im, np.float32) / 255


n = sum(noise(s) * w for s, w in [(400, .35), (160, .25), (60, .18), (20, .12), (6, .07), (2, .03)])
n = (n - n.min()) / (n.max() - n.min())
base = np.array([236, 214, 170], np.float32)
dark = np.array([186, 146, 92], np.float32)
img = base * (1 - n[..., None] * .55) + dark * (n[..., None] * .55)

# fibras
fib = np.zeros((H, W), np.float32)
for _ in range(900):
    x, y = rng.integers(0, W), rng.integers(0, H)
    L, ang = rng.integers(30, 160), rng.normal(0, .25)
    xs = (x + np.arange(L) * np.cos(ang)).astype(int) % W
    ys = (y + np.arange(L) * np.sin(ang)).astype(int) % H
    fib[ys, xs] += rng.uniform(.2, .6)
fib = np.asarray(Image.fromarray((np.clip(fib, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8)), np.float32) / 255
img -= fib[..., None] * 18

# manchas
yy, xx = np.mgrid[0:H, 0:W]
for _ in range(14):
    cx, cy, r = rng.integers(0, W), rng.integers(0, H), rng.integers(60, 260)
    d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / r
    ring = np.exp(-((d - 1) ** 2) / .01) * .5 + np.exp(-d ** 2) * .25
    img -= ring[..., None] * rng.uniform(6, 16) * np.array([.8, 1, 1.3])

# viñeta quemada
dx, dy = (xx - W / 2) / (W / 2), (yy - H / 2) / (H / 2)
v = np.clip(np.sqrt(dx ** 2 * 1.1 + dy ** 2 * .9) - .55, 0, 1) ** 1.6
img = img * (1 - v[..., None] * 1.25) + np.array([60, 30, 10]) * v[..., None] * .5

Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(ROOT / "public" / "parchment.jpg", quality=90)
print("ok")
