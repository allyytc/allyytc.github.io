"""Turns the measured picture of a floor into an inked and painted drawing. Also on its own: blender -b -P scripts/rooms/ink.py -- <ground|upper> <folder>"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, bpy, bake
def blur(a, r):
    for ax in (0, 1):
        k = np.exp(-np.linspace(-2, 2, 2 * r + 1) ** 2); k /= k.sum(); a = sum(w * np.roll(a, i - r, ax) for i, w in enumerate(k))
    return a
def edge(a):
    """How sharply a picture changes from one point to the next, whichever way."""
    out = np.zeros(a.shape[:2], np.float32)
    for dy, dx in ((0, 1), (1, 0), (1, 1), (1, -1)): out = np.maximum(out, np.abs(np.roll(a, (dy, dx), (0, 1)) - np.roll(a, (-dy if dx == 0 or dy else 0, -dx), (0, 1))).max(-1))
    return out
def finish(name, out):
    z = np.load(f'{out}/{name}.npz'); paint, form, deep = (z[k].astype(np.float32) for k in ('paint', 'form', 'deep')); h, w = paint.shape[:2]; k = w / 2000; alpha = np.clip(paint[..., 3], 0, 1)
    rgb = bake.srgb(bake.grade(np.clip(np.nan_to_num(paint[..., :3]) / np.maximum(alpha, 1e-3)[..., None], 0, 4) * 1.32)).astype(np.float32); mask = alpha > .5
    soft = bake.brush(rgb, mask, max(2, round(5 * k))); rgb = soft * .85 + rgb * .15
    l = rgb.mean(-1, keepdims=True); step = np.round(l * 9) / 9; rgb = rgb * (1 + (step / np.maximum(l, .02) - 1) * .35)                # a few clear tones, as from a small set of washes
    leaf = blur(np.clip(deep[..., 1], 0, 1), 1); rise = edge(deep[..., :1]); turn = edge(form[..., :2]); stuff = edge(form[..., 2:3])
    line = np.clip((rise - .035) / .1, 0, 1); fine = np.clip((turn - .55) / .7, 0, 1) * .6; fine = np.maximum(fine, np.clip((stuff - .08) / .3, 0, 1) * .5) * (1 - leaf * .55)
    rim = edge(alpha[..., None]); ink = np.maximum(np.maximum(line * (1 - leaf * .35), fine), np.clip(rim * 1.2, 0, 1)); heavy = blur(np.clip((rise - .5) / .6, 0, 1), max(1, round(1.6 * k))) * 1.3; ink = np.clip(np.maximum(blur(ink, 1) * 1.15, heavy), 0, 1)
    r = np.random.default_rng(4); grain = blur(r.random((h, w)), max(1, round(2 * k))); grain = (grain - grain.mean()) / grain.std(); ink *= np.clip(.88 + grain * .07, .5, 1)                                          # the pen skips a little on the paper
    shade = np.clip(.36 - rgb.mean(-1), 0, 1) * 1.6; yy, xx = np.mgrid[0:h, 0:w]; hatch = np.clip(np.sin((xx + yy) * .9 / max(k, .5) + grain * .5) * .5 + .1, 0, 1) * shade; ink = np.maximum(ink, hatch * .5)
    pen = np.array([.17, .095, .06], np.float32); rgb = rgb * (1 - ink[..., None] * .9) + pen * ink[..., None] * .9; paper = np.array([.95, .85, .66], np.float32); rgb = rgb * (.93 + .07 * paper) + (grain * .008)[..., None]
    img = bpy.data.images.new('floor', w, h, alpha=True); img.colorspace_settings.name = 'Non-Color'; px = np.empty((h, w, 4), np.float32); px[..., :3] = np.clip(rgb, 0, 1); px[..., 3] = np.maximum(alpha, np.clip(rim, 0, 1) * .8 * (alpha > .02)); img.alpha_mode = 'STRAIGHT'; img.pixels.foreach_set(px.ravel()); img.filepath_raw = f'{out}/floor-{name}.png'; img.file_format = 'PNG'; img.save(); print('INKED', name, w, h, flush=True)
if __name__ == '__main__': a = sys.argv[sys.argv.index('--') + 1:]; finish(a[0], a[1])
