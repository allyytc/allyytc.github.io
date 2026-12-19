"""Phase 7G: remove baked rug/lamp shadow stains from the floor of the shared baked atlas.

Root cause: loft-studio-v7d.glb's 4096px atlas bakes the dark contact shadow of the rugs and floor lamp into the FloorBoards texels where they stood in the
Blender source. Furniture is now movable (layout.json), so those stains stay behind as black patches. The floor is plain planks that run along world Z, so the
stained texels are rebuilt from the same plank further along its length (shifted copy, brightness-matched at both ends). Nothing else in the atlas changes.

Run:  /Applications/Blender.app/Contents/MacOS/Blender -b --python scripts/repair_floor_phase7g.py
Output: assets/optimized/phase7g/baked-repaired.jpg (+ before/after floor rasters in docs/portfolio/evidence/phase7g/). Then: python3 scripts/patch_glb_atlas_phase7g.py
"""
import bpy, numpy as np
from pathlib import Path

ROOT = Path(bpy.data.filepath).resolve().parents[0] if False else Path('/Users/ally/Github/portfolio')
SRC = ROOT / 'public/models/loft-studio-v7d.glb'
OUT = ROOT / 'assets/optimized/phase7g'; OUT.mkdir(parents=True, exist_ok=True)
EVID = ROOT / 'docs/portfolio/evidence/phase7g'; EVID.mkdir(parents=True, exist_ok=True)
PITCH = .005  # world raster resolution in metres

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(SRC))
img = bpy.data.images['loft7d-static-baked']; W, H = img.size
px = np.empty(W * H * 4, np.float32); img.pixels.foreach_get(px); px = px.reshape(H, W, 4)

floor = next(o for o in bpy.data.objects if o.name.startswith('FloorBoards'))
mesh = floor.data; mesh.calc_loop_triangles(); uvl = mesh.uv_layers[0].data; mw = floor.matrix_world
top = []
for t in mesh.loop_triangles:
    if (mw.to_3x3() @ t.normal).z > .9:
        top.append(([mw @ mesh.vertices[v].co for v in t.vertices], [tuple(uvl[l].uv) for l in t.loops]))
xs = [p.x for pts, _ in top for p in pts]; ys = [p.y for pts, _ in top for p in pts]
x0, y0 = min(xs), min(ys); RW = int((max(xs) - x0) / PITCH) + 1; RH = int((max(ys) - y0) / PITCH) + 1

def bary(P, gx, gy):
    (xa, ya), (xb, yb), (xc, yc) = P; den = (yb - yc) * (xa - xc) + (xc - xb) * (ya - yc)
    if abs(den) < 1e-12: return None
    a = ((yb - yc) * (gx - xc) + (xc - xb) * (gy - yc)) / den; b = ((yc - ya) * (gx - xc) + (xa - xc) * (gy - yc)) / den
    return a, b, 1 - a - b
def bilinear(u, v):
    fx = np.clip(u * W - .5, 0, W - 1.001); fy = np.clip(v * H - .5, 0, H - 1.001); ix = fx.astype(int); iy = fy.astype(int); tx = (fx - ix)[..., None]; ty = (fy - iy)[..., None]
    return px[iy, ix] * (1 - tx) * (1 - ty) + px[iy, ix + 1] * tx * (1 - ty) + px[iy + 1, ix] * (1 - tx) * ty + px[iy + 1, ix + 1] * tx * ty

# 1. Rasterise the visible (top-most) floor into a world-space image so the stains become simple shapes on straight planks.
R = np.zeros((RH, RW, 3), np.float32); Z = np.full((RH, RW), -9.0, np.float32)
for pts, uvs in top:
    P = [((p.x - x0) / PITCH, (p.y - y0) / PITCH) for p in pts]
    xmin = int(max(0, min(p[0] for p in P))); xmax = int(min(RW - 1, max(p[0] for p in P) + 1)); ymin = int(max(0, min(p[1] for p in P))); ymax = int(min(RH - 1, max(p[1] for p in P) + 1))
    if xmax < xmin or ymax < ymin: continue
    gx, gy = np.meshgrid(np.arange(xmin, xmax + 1) + .5, np.arange(ymin, ymax + 1) + .5); r = bary(P, gx, gy)
    if r is None: continue
    a, b, c = r; zt = a * pts[0].z + b * pts[1].z + c * pts[2].z
    zs = Z[ymin:ymax + 1, xmin:xmax + 1]; m = (a >= -1e-3) & (b >= -1e-3) & (c >= -1e-3) & (zt > zs)
    col = bilinear(a * uvs[0][0] + b * uvs[1][0] + c * uvs[2][0], a * uvs[0][1] + b * uvs[1][1] + c * uvs[2][1])
    R[ymin:ymax + 1, xmin:xmax + 1][m] = col[m][:, :3]; zs[m] = zt[m]
lum = R @ np.array([.3, .59, .11], np.float32)
covered = Z > -8
med = float(np.median(lum[covered & (lum > .05)]))

# 2. Stain mask: dark blobs that survive an opening (so the 1-2px plank seams do not count), away from the cabin edge, then grown into their penumbra.
def shift_min(a, r):
    out = a.copy()
    for d in range(1, r + 1):
        out[d:] &= a[:-d]; out[:-d] &= a[d:]
    o2 = out.copy()
    for d in range(1, r + 1):
        o2[:, d:] &= out[:, :-d]; o2[:, :-d] &= out[:, d:]
    return o2
def shift_max(a, r):
    out = a.copy()
    for d in range(1, r + 1):
        out[d:] |= a[:-d]; out[:-d] |= a[d:]
    o2 = out.copy()
    for d in range(1, r + 1):
        o2[:, d:] |= out[:, :-d]; o2[:, :-d] |= out[:, d:]
    return o2
interior = np.zeros_like(covered); interior[80:RH - 40, 80:RW - 80] = True
seed = shift_max(shift_min((lum < .3 * med) & covered & interior, 5), 5)
grow = (lum < .92 * med) & covered & interior; mask = seed.copy()
for _ in range(16): mask = shift_max(mask, 1) & grow | seed
mask = shift_max(mask, 8) & interior
mask |= (lum < .5 * med) & covered & interior & shift_max(mask, 14)  # thin dark remnants of the stain edge that the opening removed
mask = shift_max(mask, 3) & interior
print('OUT stain pixels', int(mask.sum()), 'of', int(covered.sum()), 'median lum', med)

# 3. Fill each stained run from the same plank (same column), shifted along its length, brightness-matched using clean texels 8-20px outside the run.
# Plank seams (narrow dark columns) keep their own colour: gain is only applied to plank bodies; plank END joints (dark rows) are redrawn afterwards.
clean_cols = np.array([np.median(lum[:, x][covered[:, x] & ~mask[:, x] & interior[:, x]]) if (covered[:, x] & ~mask[:, x] & interior[:, x]).any() else med for x in range(RW)])
seam_col = clean_cols < .75 * med
F = R.copy()
def ref(x, lo, hi):
    lo, hi = max(lo, 0), min(hi, RH)
    return R[lo:hi, x][~mask[lo:hi, x]].mean(0) if lo < hi and (~mask[lo:hi, x]).any() else None
for x in range(RW):
    col = mask[:, x]
    if not col.any(): continue
    edges = np.flatnonzero(np.diff(np.concatenate([[0], col.astype(int), [0]])))
    for a, b in zip(edges[0::2], edges[1::2]):  # run [a, b)
        L = b - a; shift = L + 24; src = None; lo = hi = 0
        for sign in (-1, 1):
            lo, hi = a + sign * shift, b + sign * shift
            if lo >= 40 and hi <= RH - 40 and not mask[lo:hi, x].any() and covered[lo:hi, x].all():
                src = R[lo:hi, x].copy(); break
        t = np.linspace(0, 1, L)[:, None]
        above, below = ref(x, a - 20, a - 8), ref(x, b + 8, b + 20)
        if src is None:  # no clean copy of this plank: blend the two ends
            src = (above if below is None else below if above is None else above * (1 - t) + below * t) if (above is not None or below is not None) else R[a:b, x]
        elif not seam_col[x] and above is not None and below is not None:
            sa, sb = ref(x, lo - 20, lo - 8), ref(x, hi + 8, hi + 20)  # the same neighbourhoods around the donor rows
            if sa is not None and sb is not None: src = src * np.clip((above / (sa + 1e-6)) * (1 - t) + (below / (sb + 1e-6)) * t, .85, 1.18)
        F[a:b, x] = np.clip(src, 0, 1)
# Plank end-joints: dark rows that cross the whole clean floor are restored through the repaired area.
row_med = np.array([np.median(lum[y][covered[y] & ~mask[y] & interior[y]]) if (covered[y] & ~mask[y] & interior[y]).sum() > 400 else med for y in range(RH)])
joints = np.flatnonzero(row_med < .8 * med); print('OUT joint rows', joints.tolist())
for y in joints:
    clean = covered[y] & ~mask[y] & interior[y] & ~seam_col
    if clean.sum() > 200: F[y, mask[y] & ~seam_col] = np.median(R[y, clean], 0)

def save_preview(arr, name):
    im = bpy.data.images.new(name, RW, RH, alpha=False); flat = np.concatenate([arr, np.ones((RH, RW, 1), np.float32)], 2)
    im.pixels.foreach_set(flat.reshape(-1)); im.filepath_raw = str(EVID / f'{name}.png'); im.file_format = 'PNG'; im.save()
save_preview(R, 'floor-before'); save_preview(F, 'floor-after')

# 4. Write the repaired colours back into every atlas texel of the top floor faces that falls in the mask.
changed = 0
for pts, uvs in top:
    UV = [(u * W, v * H) for u, v in uvs]
    xmin = int(max(0, min(p[0] for p in UV))); xmax = int(min(W - 1, max(p[0] for p in UV) + 1)); ymin = int(max(0, min(p[1] for p in UV))); ymax = int(min(H - 1, max(p[1] for p in UV) + 1))
    if xmax < xmin or ymax < ymin: continue
    gx, gy = np.meshgrid(np.arange(xmin, xmax + 1) + .5, np.arange(ymin, ymax + 1) + .5); r = bary(UV, gx, gy)
    if r is None: continue
    a, b, c = r; inside = (a >= -.1) & (b >= -.1) & (c >= -.1)
    wx = a * pts[0].x + b * pts[1].x + c * pts[2].x; wy = a * pts[0].y + b * pts[1].y + c * pts[2].y
    rx = np.clip(((wx - x0) / PITCH).astype(int), 0, RW - 1); ry = np.clip(((wy - y0) / PITCH).astype(int), 0, RH - 1)
    sel = inside & mask[ry, rx]
    if sel.any():
        sub = px[ymin:ymax + 1, xmin:xmax + 1]; sub[sel, :3] = F[ry[sel], rx[sel]]; changed += int(sel.sum())
print('OUT atlas texels repaired', changed)
img.pixels.foreach_set(px.reshape(-1)); img.update()
img.filepath_raw = str(OUT / 'baked-repaired.jpg'); img.file_format = 'JPEG'
img.save(quality=86)
print('OUT saved', OUT / 'baked-repaired.jpg')
