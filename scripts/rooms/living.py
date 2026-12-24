"""The living room behind the front door: a deep sofa under the big window, a stone and plaster hearth, and the stairs going up on the right.
It is measured in the house's own space (src/cottage/plan.ts), so inside and outside are one place.
blender -b -P scripts/rooms/living.py -- look|bake <folder> [views|draft]"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from kit import *
import kit
from hall import cloth_hang, boot, hat, FONT
from study import shut, window, basket, mug, flowers, BOOKS
import surfaces
from awards import AWARDS, award
from soft import stuff, place, model
X0, X1, Z0, Z1, H, UP = -3.95, 3.95, -2.9, 6.2, 2.82, 3.0
WX, WZ = -1.5, 2.4                                        # the front wing takes the corner: its walls stand at x = WX and z = WZ
WIN = dict(a=-1.95, b=.35, y0=.86, y1=2.3)                # the big window, left wall (z from a to b)
SIDE = dict(a=2.6, b=4.4, y0=.95, y1=2.3)                 # right wall, by the front door
FRONTWIN = dict(a=1.75, b=3.35, y0=.95, y1=2.1)
LANDWIN = dict(a=2.75, b=3.65, y0=1.95, y1=3.2)           # back wall, over the landing
STAIRWIN = dict(a=-1.25, b=-.15, y0=2.75, y1=4.1)         # right wall, high over the stairs
ARCH = dict(z=4.05, w=1.3, h=2.3)                         # the way through to the front wing
DOOR = dict(x=.5, w=1.2, h=2.2)
UX, UZ, TOP = 1.86, 2.2, 5.3                                  # upper hall: the study's wall, the front wall, the ceiling
UPDOOR = dict(z=1.4, w=.9, h=2.06)                         # into the study
FX, FW, FRONT = .12, 1.94, Z0 + .52                       # hearth: middle, width, face
OPEN = dict(w=1.0, h=.8, d=.4, y=.1)
def behind(axis, at, a, b, lo, hi, hole=None):
    """Dark sheets just behind a wall, round its window or door, so a crack between two boards shows shadow and never the garden. `hi` may follow a slope."""
    top = hi if callable(hi) else (lambda u: hi); pt = (lambda u, y: (at, y, u)) if axis == 'x' else (lambda u, y: (u, y, at))
    rows = [(a, b, lo, top)] if not hole else [(a, hole[0], lo, top), (hole[1], b, lo, top), (hole[0], hole[1], lo, lambda u: hole[2]), (hole[0], hole[1], hole[3], top)]
    return [[pt(u, l), pt(v, l), pt(v, t(v)), pt(u, t(u))] for u, v, l, t in rows if v - u > .01 and t((u + v) / 2) - l > .01]
# Dark sheets behind the fire bricks: a gap between two of them shows soot, never the garden.
_l, _r, _b, _f, _y = FX - .63, FX + .63, FRONT - .49, FRONT - .07, 1.0
SOOT = [[(_l, 0, _b), (_r, 0, _b), (_r, _y, _b), (_l, _y, _b)], *[[(x, 0, _b), (x, 0, _f), (x, _y, _f), (x, _y, _b)] for x in (_l, _r)]]
ST = dict(x0=1.98, x1=2.86, y=1.0, zf=-.62, zl=-1.86, n1=5, u0=2.96, n2=10, zt=.78)  # stairs: first flight, landing, second flight
back, left, right, front = T(0, 0, Z0), T(X0, 0, 0) @ R('y', 90), T(X1, 0, 0) @ R('y', -90), T(0, 0, Z1) @ R('y', 180)
wingside, wingback = T(WX, 0, 0) @ R('y', 90), T(0, 0, WZ) @ R('y', 180)
CREAM, SAGE, OAT, BLUE, CLAY = (lin(c) for c in ('#dfcba2', '#66743f', '#d2b27c', '#3f5941', '#a9532d'))   # linen, moss, oat, forest, rust
OCHRE = lin('#c08c36')

def shell():
    p = Part('Living shell', 151); q = Part('Living timber', 152); r = p.r; w = .19; x = X0
    while x < X1: # old wide boards, running from the door to the hearth
        z = Z0 - r.uniform(0, 1.4); far = WZ if x < WX - .1 else Z1 + .3
        while z < far:
            L = r.uniform(1.3, 2.7); a, b = max(z, Z0 - .05), min(z + L, far)
            if b - a > .05:
                p.box((w - .004, .03, b - a - .003), 'floor', T(x + w / 2, -.015 + r.uniform(-.002, .0015), (a + b) / 2), bevel=.004, axis=2, seg=1)
                for zz in (a + .04, b - .04):
                    for s in (-.055, .055): p.lathe([(.0045, .0005), (.004, .0015), (0, .0018)], 'iron', T(x + w / 2 + s, 0, zz), n=6)
            z += L
        x += w
    ends = {X0, -X0, X1, -X1, Z0, -Z0, Z1, -Z1, WX, -WX, WZ, -WZ}
    def wall(a, b, y0, y1, m, mat='plaster'):
        if b - a < .01 or y1 - y0 < .01: return
        a -= .02 * (a in ends); b += .02 * (b in ends); y0 -= .04 * (y0 == 0); y1 += .05 * (y1 == H); p.sheet(b - a, y1 - y0, mat, m @ T((a + b) / 2, (y0 + y1) / 2, 0), nx=max(2, int((b - a) * 10)), ny=max(2, int((y1 - y0) * 10)), bend=lambda u, v: (0, 0, noise.noise(Vector((((a + (b - a) * u)) * 1.3, (y0 + (y1 - y0) * v) * 1.3, 3))) * .022 + noise.noise(Vector(((a + (b - a) * u) * 4, (y0 + (y1 - y0) * v) * 4, 7))) * .006))
    def holed(m, a, b, top, holes):
        x = a
        for h0, h1, y0, y1 in sorted(holes): wall(x, h0, 0, top, m); wall(h0, h1, y1, top, m); wall(h0, h1, 0, y0, m); x = h1
        wall(x, b, 0, top, m)
    W = WIN; holed(back, X0, UX, H, [(FX - FW / 2 + .06, FX + FW / 2 - .06, 0, H)]); holed(back, UX, X1, TOP, [(LANDWIN['a'], LANDWIN['b'], LANDWIN['y0'], LANDWIN['y1'])])   # the study stands over the left part
    holed(left, -WZ, -Z0, H, [(-W['b'], -W['a'], W['y0'], W['y1'])]); holed(right, Z0, Z1, 5.3, [(STAIRWIN['a'], STAIRWIN['b'], STAIRWIN['y0'], STAIRWIN['y1']), (SIDE['a'], SIDE['b'], SIDE['y0'], SIDE['y1'])])
    holed(front, -X1, -WX, H, [(-FRONTWIN['b'], -FRONTWIN['a'], FRONTWIN['y0'], FRONTWIN['y1']), (-DOOR['x'] - .635, -DOOR['x'] + .635, 0, 2.26)]); wall(-WX, -X0, 0, H, wingback); holed(wingside, -Z1, -WZ, H, [(-ARCH['z'] - ARCH['w'] / 2, -ARCH['z'] + ARCH['w'] / 2, 0, ARCH['h'])])
    ceiling(q); stairs(q, wall); hearth(p); doorway(q); archway(p, wall)
    window(q, left, -W['b'], -W['a'], W['y0'], W['y1'], 4, 3, 'oak'); window(q, right, SIDE['a'], SIDE['b'], SIDE['y0'], SIDE['y1'], 4, 3, 'oak'); window(q, front, -FRONTWIN['b'], -FRONTWIN['a'], FRONTWIN['y0'], FRONTWIN['y1'], 4, 3, 'oak'); window(q, back, LANDWIN['a'], LANDWIN['b'], LANDWIN['y0'], LANDWIN['y1'], 2, 4, 'oak'); window(q, right, STAIRWIN['a'], STAIRWIN['b'], STAIRWIN['y0'], STAIRWIN['y1'], 3, 4, 'oak')
    q.beam((X0 + .03, W['y1'] + .13, W['a'] - .3), (X0 + .03, W['y1'] + .13, W['b'] + .3), .13, .19, 'beam', bevel=.02, wob=.012, cuts=8)      # timber over the window
    # Boards to sill height, with a rail to stand small things on.
    for a, b, m in ((X0, FX - FW / 2 - .02, back), (-WZ, -Z0, left), (ST['zt'] + .08, SIDE['a'] - .12, right), (SIDE['b'] + .12, Z1, right), (-WX, -X0, wingback), (-Z1, -ARCH['z'] - .78, wingside), (-ARCH['z'] + .78, -WZ, wingside), (-X1, -DOOR['x'] - .74, front)):
        n = max(1, round((b - a) / .15)); bw = (b - a) / n
        for i in range(n): p.box((bw - .005, .8, .02), 'oak', m @ T(a + bw * (i + .5), .42, .014 + r.uniform(-.002, .002)), bevel=.006, axis=1)
        p.box((b - a, .045, .05), 'walnut', m @ T((a + b) / 2, .84, .026), bevel=.01, wob=.003, cuts=5)
    # Skirting.
    for a, b, m in ((X0, FX - FW / 2, back), (FX + FW / 2, ST['x0'], back), (-WZ, -Z0, left), (ST['zt'], Z1, right), (-WX, -X0, wingback), (-Z1, -ARCH['z'] - .75, wingside), (-ARCH['z'] + .75, -WZ, wingside), (-X1, -DOOR['x'] - .7, front)): p.box((b - a, .13, .032), 'walnut', m @ T((a + b) / 2, .065, .02), bevel=.01, wob=.004, cuts=6)
    return p.finish(), q.finish()

def rock(p, size, m, mat='cobble', square=2.7):
    """A field stone: rounded, uneven, each one different. square = how blocky (2 is an egg)."""
    b = bmesh.new(); bmesh.ops.create_cube(b, size=2); bmesh.ops.subdivide_edges(b, edges=b.edges[:], cuts=5, use_grid_fill=True); o = Vector((p.r.uniform(0, 99), p.r.uniform(0, 99), p.r.uniform(0, 99))); w, h, d = (v * .5 for v in size); k = square * 1.7
    for v in b.verts:
        c = v.co; q = sum(abs(t) ** k for t in c) ** (1 / k); c = c / q; n1 = noise.noise(c * 1.1 + o) * .16 + noise.noise(c * 2.7 + o) * .07; v.co = Vector((c.x * w, c.y * h, c.z * d)) * (1 + n1 * min(1, .12 / max(size[:2])) * 1.2) * 1.02
    for f in b.faces: f.smooth = True
    p.add(b, mat, m, axis=0, smooth=True)
def ceiling(p):
    r = p.r; cut = lambda x, z: x > ST['x0'] - .04 and z < ST['zf'] + .1 or x > ST['u0'] - .06 and z < ST['zt'] + .05
    x = X0 - .1
    while x < X1 + .05: # boards between the beams, stopping round the stairwell
        z0 = ST['zt'] + .05 if x + .2 > ST['u0'] else ST['zf'] + .1 if x + .2 > ST['x0'] else Z0; p.box((.236, .025, Z1 - z0 + .14), 'pale', T(x + .12, H + .012, (z0 + Z1) / 2 + .07), bevel=.005, axis=2, seg=1); x += .24
    for x0, x1, z0 in ((X0 - .15, ST['x0'], Z0 - .1), (ST['x0'], ST['u0'], ST['zf'] + .1), (ST['u0'], X1 + .15, ST['zt'] + .05)): p.box((x1 - x0, .02, Z1 + .15 - z0), 'pale', T((x0 + x1) / 2, H + .04, (z0 + Z1 + .15) / 2), bevel=0, axis=2)
    for z in (-2.78, -1.85, -.92, .02, .96, 1.9, 2.85, 3.8, 4.75, 5.7): # hewn joists
        a, b = X0 if z < WZ else WX, X1
        if z < ST['zf'] + .1: b = ST['x0'] - .05
        elif z < ST['zt']: b = ST['u0'] - .05
        p.box((b - a + .1, .17, .17), 'beam', T((a + b) / 2, H - .08, z + r.uniform(-.02, .02)), bevel=.024, wob=.02, cuts=14, seg=2)
    p.box((.24, .26, Z1 - Z0), 'beam', T(WX - .02, H - .2, (Z0 + Z1) / 2), bevel=.03, wob=.022, cuts=16); p.box((.2, .24, Z1 - ST['zf']), 'beam', T(ST['x0'] - .1, H - .19, (ST['zf'] + Z1) / 2), bevel=.03, wob=.02, cuts=12); p.box((.2, .24, ST['zf'] - Z0 + .2), 'beam', T(ST['x0'] - .1, H - .19, (ST['zf'] + Z0) / 2), bevel=.03, wob=.02, cuts=8)
    p.box((ST['u0'] - ST['x0'] + .1, .24, .18), 'beam', T((ST['u0'] + ST['x0']) / 2, H - .1, ST['zf'] + .14), bevel=.024, wob=.014, cuts=4)
    for x, z in ((X0 + .05, Z0 + .05), (WX - .02, Z0 + .04), (X0 + .05, WZ - .06), (WX, WZ), (X1 - .05, Z1 - .06), (ST['x0'] - .1, Z0 + .05)): p.box((.19, H, .17), 'beam', T(x, H / 2, z), bevel=.024, wob=.02, cuts=12)
    for a, b in (((WX - .02, 1.98, Z0 + .1), (WX - .02, H - .3, Z0 + .74)), ((X0 + .1, 1.95, Z0 + .08), (X0 + .7, H - .16, Z0 + .08)), ((WX - .02, 1.95, WZ - .06), (WX - .02, H - .3, WZ - .72)), ((ST['x0'] - .1, 1.98, Z0 + .1), (ST['x0'] - .1, H - .28, Z0 + .7))): p.beam(a, b, .13, .13, 'beam', bevel=.02, wob=.012, cuts=5)
    p.box((WX - X0, .15, .09), 'beam', T((X0 + WX) / 2, H - .24, Z0 + .03), bevel=.018, wob=.012, cuts=6)

def stairs(p, wall):
    """Five steps up to a landing in the corner, then a long flight back over the panelling to the upper hall."""
    s = ST; r = p.r; rise1, rise2 = s['y'] / s['n1'], (UP - s['y']) / s['n2']; go1, go2 = (s['zf'] - s['zl']) / (s['n1'] - 1), (s['zt'] - s['zl']) / s['n2']; cx = (s['x0'] + s['x1']) / 2; w = s['x1'] - s['x0']
    def tread(x, y, z, w, go, d=1): p.box((w, .042, go + .035), 'oak', T(x, y - .021, z), bevel=.013, seg=3, wob=.004, cuts=4, axis=0)
    for i in range(s['n1'] - 1): z = s['zf'] - go1 * (i + .5); y = rise1 * (i + 1); tread(cx, y, z + .015, w + .05, go1); p.box((w, rise1 - .04, .022), 'walnut', T(cx, y - rise1 / 2 - .02, z + go1 / 2 - .012), bevel=.003, axis=0)
    p.box((w, rise1 - .04, .022), 'walnut', T(cx, s['y'] - rise1 / 2 - .02, s['zl'] - .012), bevel=.003, axis=0)
    x = s['x0']
    while x < X1: p.box((.158, .042, s['zl'] - Z0 + .03), 'oak', T(x + .08, s['y'] - .021, (s['zl'] + Z0) / 2 + .015), bevel=.008, axis=2, wob=.002, cuts=3); x += .162
    ux = (s['u0'] + X1) / 2; uw = X1 - s['u0']
    for i in range(s['n2']): z = s['zl'] + go2 * (i + .5); y = s['y'] + rise2 * (i + 1); tread(ux, y, z - .015, uw, go2); p.box((uw, rise2 - .04, .022), 'walnut', T(ux, y - rise2 / 2 - .02, z - go2 / 2 + .012), bevel=.003, axis=0)
    # Closed strings, the plaster soffit, and panelling under the long flight.
    a, b = Vector((s['u0'] - .02, s['y'] - .06, s['zl'] - .02)), Vector((s['u0'] - .02, UP - .06, s['zt'])); p.beam(a, b, .06, .33, 'walnut', bevel=.012, wob=.006, cuts=8); p.beam((s['x0'] - .01, .06, s['zf'] + .06), (s['x0'] - .01, s['y'] - .03, s['zl']), .055, .3, 'walnut', bevel=.012, wob=.006, cuts=6)
    p.box((.05, .3, s['zl'] - Z0), 'walnut', T(s['x0'] - .01, s['y'] - .13, (s['zl'] + Z0) / 2), bevel=.01, wob=.004, cuts=3)
    n = 15
    for i in range(n): # boards under the landing's side and under the long flight, cut to the slope
        z = s['zl'] + (s['zt'] + .02 - s['zl']) * (i + .5) / n; h = s['y'] + (UP - s['y']) * (z - s['zl']) / (s['zt'] - s['zl']) - .2; bw = (s['zt'] - s['zl']) / n
        p.box((.024, min(h, H), bw - .004), 'oak', T(s['u0'] - .012, min(h, H) / 2, z), bevel=.006, axis=1)
    for i in range(6): z = Z0 + (s['zl'] - Z0) * (i + .5) / 6; p.box((.024, s['y'] - .2, (s['zl'] - Z0) / 6 - .004), 'oak', T(s['x0'] + .0, (s['y'] - .2) / 2, z), bevel=.006, axis=1)
    for i in range(6): z = s['zf'] + (s['zl'] - s['zf']) * (i + .5) / 6; h = s['y'] * (s['zf'] - z) / (s['zf'] - s['zl']) + .02; p.box((.022, h, (s['zf'] - s['zl']) / 6 - .004), 'oak', T(s['x0'] + .004, h / 2, z), bevel=.005, axis=1)
    for y, m in ((.09, .16),): p.box((.035, m, s['zt'] - s['zl']), 'walnut', T(s['u0'] - .03, y, (s['zt'] + s['zl']) / 2), bevel=.01, axis=2)
    p.box((.12, H, .14), 'beam', T(s['u0'] - .02, H / 2, s['zt'] + .04), bevel=.02, wob=.012, cuts=10)
    # The end of the panelling, from the post across to the wall: the hollow under the long flight is closed off (owner request, 2026-12-23).
    xa, xb, zz = s['u0'] + .03, X1 + .02, s['zt'] + .07; n = 6; bw = (xb - xa) / n
    for i in range(n): p.box((bw - .004, H + .03, .024), 'oak', T(xa + bw * (i + .5), (H + .03) / 2, zz), bevel=.006, axis=1)
    p.box((xb - xa, .16, .035), 'walnut', T((xa + xb) / 2, .09, zz + .02), bevel=.01, axis=0); p.box((xb - xa, .11, .04), 'walnut', T((xa + xb) / 2, H - .05, zz + .02), bevel=.01, axis=0)
    # Turned balusters and rails.
    base = [(.016, 0), (.018, .02), (.018, .13), (.024, .145), (.014, .165), (.022, .22), (.026, .32), (.015, .46), (.013, .5), (.022, .52), (.014, .54), (.018, .57), (.018, .68), (.016, .7)]
    def spin(x, y, z, h=.74): p.box((.026, h, .026), 'walnut', T(x, y + h / 2, z), bevel=.004, axis=1, seg=1)
    def newel(x, y, z, h, cap=True): p.box((.105, h, .105), 'walnut', T(x, y + h / 2, z), bevel=.014, axis=1, wob=.003, cuts=3); p.box((.13, .03, .13), 'oak', T(x, y + h + .012, z), bevel=.012)
    for i in range(s['n1'] - 1):
        for q in (.25, .75): z = s['zf'] - go1 * (i + q); spin(s['x0'] + .02, rise1 * (i + 1), z, .74 + rise1 * (.5 - q) * -1 + .04)
    for i in range(s['n2']):
        for q in (.25, .75): z = s['zl'] + go2 * (i + q); spin(s['u0'] + .02, s['y'] + rise2 * (i + 1), z, .74 + rise2 * (q - .5) + .02)
    for z in (-2.05, -2.22, -2.39, -2.56, -2.73): spin(s['x0'] + .02, s['y'], z, .8)
    k1 = rise1 / go1; p.beam((s['x0'] + .02, .84 + rise1, s['zf'] + .02), (s['x0'] + .02, .84 + rise1 + k1 * (s['zf'] - s['zl']), s['zl']), .075, .06, 'oak', bevel=.02, seg=3); p.beam((s['x0'] + .02, s['y'] + .83, s['zl']), (s['x0'] + .02, s['y'] + .83, Z0), .075, .06, 'oak', bevel=.02, seg=3)
    p.beam((s['u0'] + .02, s['y'] + .84 + rise2 * .5, s['zl']), (s['u0'] + .02, UP + .84 + rise2 * .5, s['zt']), .075, .06, 'oak', bevel=.02, seg=3)
    newel(s['x0'] + .02, 0, s['zf'] + .06, 1.12); newel(s['x0'] + .02, s['y'] - .3, s['zl'] - .02, 1.34); newel(s['u0'] + .02, s['y'] - .2, s['zl'] - .06, 1.26); newel(s['u0'] + .02, UP - .2, s['zt'] + .06, 1.2)

def opening(p, m, w, h, deep, wood='oak', back=False):
    """A round-topped doorway in a wall whose hole is w wide and h + .06 high: plaster closed in above the curve, a wooden casing, and boards lining the depth."""
    hw = w / 2; sp = h - hw; n = 18; pts = [(math.cos(math.pi * i / n) * hw, sp + math.sin(math.pi * i / n) * hw) for i in range(n + 1)]
    with p.at(m):
        for i in range(n):
            (xa, ya), (xb, yb) = pts[i], pts[i + 1]; b = bmesh.new(); b.faces.new([b.verts.new(q) for q in ((xb, yb, 0), (xa, ya, 0), (xa * 1.02, h + .07, 0), (xb * 1.02, h + .07, 0))]); p.add(b, 'plaster', None, smooth=True)
            if deep: A, B = Vector((xa, ya, -deep / 2)), Vector((xb, yb, -deep / 2)); q = (A + B) / 2; p.beam(A, B + (B - A) * .04, deep, .036, wood, up=(q.x, q.y - sp, 0), bevel=.004)
            A, B = Vector((xa * 1.1, sp + (ya - sp) * 1.1, .012)), Vector((xb * 1.1, sp + (yb - sp) * 1.1, .012)); q = (A + B) / 2; p.beam(A, B + (B - A) * .06, .045, .1, wood, up=(q.x, q.y - sp, 0), bevel=.009)
        for s in (-1, 1):
            if deep: p.box((.036, sp, deep), wood, T(s * (hw + .004), sp / 2, -deep / 2), bevel=.004, axis=1)
            p.box((.1, sp, .045), wood, T(s * hw * 1.1, sp / 2, .012), bevel=.009, axis=1, wob=.003, cuts=5)
        if deep: p.box((w + .06, .03, deep + .06), wood, T(0, .002, -deep / 2), bevel=.008, axis=0)

def plank_door(p, m, w, h, col='greenwood'):
    """A closed door of planks with a round top, for a room that is still to come."""
    hw = w / 2; sp = h - hw; n = 6; top = lambda x: sp + math.sqrt(max(0, hw * hw - x * x))
    with p.at(m):
        for i in range(n): a, b = -hw + w * i / n + .002, -hw + w * (i + 1) / n - .002; p.poly([(a, .012), (b, .012)] + [(b + (a - b) * k / 5, top((b + (a - b) * k / 5) * .985)) for k in range(6)], .04, col, bevel=.006, axis=1)
        for y in (.34, 1.5): p.tube([(-hw + .02, y, .05), (0, y, .052), (hw * .5, y, .052)], .011, 'iron', n=6); p.lathe([(0, 0), (.02, .004), (0, .012)], 'iron', T(hw * .5, y, .052) @ R('x', 90), n=10)
        p.lathe([(.02, 0), (.018, .02), (.013, .03), (.03, .048), (.032, .064), (0, .075)], 'brass', T(hw - .09, .98, .04) @ R('x', 90), n=22)

def upstairs():
    """The upper hall round the stairwell: boards, a rail to lean on, books at the end of the climb, and the way into the study."""
    p = Part('Living upstairs', 171); s = ST; r = p.r; D = UPDOOR; edge = s['zf'] + .22
    def wall(a, b, y0, y1, m):
        if b - a > .01 and y1 - y0 > .01: p.sheet(b - a, y1 - y0, 'plaster', m @ T((a + b) / 2, (y0 + y1) / 2, 0), nx=max(2, int((b - a) * 10)), ny=max(2, int((y1 - y0) * 10)), bend=lambda u, v: (0, 0, noise.noise(Vector((((a + (b - a) * u)) * 1.3, (y0 + (y1 - y0) * v) * 1.3, 5))) * .02 + noise.noise(Vector(((a + (b - a) * u) * 4, (y0 + (y1 - y0) * v) * 4, 9))) * .006))
    x, w = UX - .02, .17
    while x < X1: # boards, stopping at the stairs
        z = (edge if x + w / 2 < s['u0'] else s['zt'] + .02); far = UZ + .03; first = True
        while z < far - .02:
            L = r.uniform(.7, 1.6); b = min(z + L, far); p.box((w - .004, .03, b - z - .003), 'floor', T(x + w / 2, UP - .015 + r.uniform(-.0015, .001), (z + b) / 2), bevel=.004, axis=2, seg=1); z = b
        x += w
    study, end, stair = T(UX, 0, 0) @ R('y', 90), T(0, 0, UZ) @ R('y', 180), T(X1, 0, 0) @ R('y', -90); hole = (-D['z'] - D['w'] / 2, -D['z'] + D['w'] / 2)
    wall(-UZ - .02, hole[0], UP - .04, TOP, study); wall(hole[0], hole[1], UP + D['h'] + .06, TOP, study); wall(hole[1], -edge, UP - .04, TOP, study); wall(-edge, -Z0 + .02, H - .12, TOP, study)
    cx, cw, ch = 2.4, .8, 1.98; wall(-X1 - .02, -cx - cw / 2, UP - .04, TOP, end); wall(-cx - cw / 2, -cx + cw / 2, UP + ch + .06, TOP, end); wall(-cx + cw / 2, -UX + .02, UP - .04, TOP, end)
    opening(p, study @ T(-D['z'], UP, 0), D['w'], D['h'], UX - 1.66); opening(p, end @ T(-cx, UP, 0), cw, ch, .16, 'walnut')
    # Pots along the landing's sill and ivy over its window.
    for x, q, h, c, l in ((2.93, .055, .08, '#b0683f', .13), (3.12, .045, .065, '#8f9a62', .1), (3.46, .062, .09, '#b0683f', .15)): p.pot(T(x, LANDWIN['y0'] + .005, Z0 - .07), q, h, col=lin(c)); p.bush(T(x, LANDWIN['y0'] + h, Z0 - .07), 24, l, .05, col=(.19, .35, .12), stem=.07)
    [p.trail((3.46 + r.uniform(-.05, .05), LANDWIN['y0'] + .08, Z0 + .0), r.uniform(.2, .5), leaf=.05) for _ in range(5)]; garland(p, (2.6, LANDWIN['y1'] + .12, Z0 + .06), (3.82, LANDWIN['y1'] + .12, Z0 + .06), .04, 90, .06, 7, long=(.15, .6), out=(0, 0, 1), seed=47)
    # Boards to sill height and a rail, as downstairs.
    for a, b, m in ((-UZ, hole[0] - .11, study), (hole[1] + .11, -edge, study), (-cx + cw / 2 + .1, -UX, end), (s['zt'] + .1, UZ, stair)):
        if b - a < .05: continue
        n = max(1, round((b - a) / .15)); bw = (b - a) / n
        for i in range(n): p.box((bw - .005, .8, .02), 'oak', m @ T(a + bw * (i + .5), UP + .42, .014 + r.uniform(-.002, .002)), bevel=.006, axis=1)
        p.box((b - a, .045, .05), 'walnut', m @ T((a + b) / 2, UP + .84, .026), bevel=.01); p.box((b - a, .12, .032), 'walnut', m @ T((a + b) / 2, UP + .06, .02), bevel=.01)
    # The edge of the floor, and the rail along it.
    p.box((s['u0'] - UX + .05, .22, .1), 'walnut', T((UX + s['u0']) / 2, UP - .11, edge), bevel=.012); p.box((.1, .22, s['zt'] - edge), 'walnut', T(s['u0'] - .06, UP - .11, (edge + s['zt']) / 2), bevel=.012); p.box((X1 - s['u0'], .1, .04), 'walnut', T((X1 + s['u0']) / 2, UP - .08, s['zt'] + .0), bevel=.006)
    spin = lambda x, z, h=.82: p.box((.026, h, .026), 'walnut', T(x, UP + h / 2, z), bevel=.004, axis=1, seg=1)
    for i in range(7): spin(UX + .1 + i * .146, edge)
    for i in range(1, 8): spin(s['u0'] - .06, edge + i * (s['zt'] - edge) / 8)
    p.beam((UX, UP + .85, edge), (s['u0'] - .02, UP + .85, edge), .075, .06, 'oak', bevel=.02, seg=3); p.beam((s['u0'] - .06, UP + .85, edge), (s['u0'] - .06, UP + .85, s['zt'] + .06), .075, .06, 'oak', bevel=.02, seg=3)
    p.box((.105, 1.02, .105), 'walnut', T(s['u0'] - .06, UP + .51, edge), bevel=.014, axis=1); p.box((.13, .03, .13), 'oak', T(s['u0'] - .06, UP + 1.03, edge), bevel=.012)
    # Ceiling boards on hewn beams.
    x = UX - .1
    while x < X1 + .05: p.box((.236, .025, UZ - Z0 + .1), 'pale', T(x + .12, TOP - .012, (UZ + Z0) / 2), bevel=.005, axis=2, seg=1); x += .24
    for z in (-2.7, -1.75, -.75, .25, 1.25, 2.1): p.box((X1 - UX + .1, .16, .15), 'beam', T((X1 + UX) / 2, TOP - .1, z), bevel=.022, wob=.018, cuts=8)
    for x, z in ((UX + .05, UZ - .06), (UX + .05, edge - .02), (X1 - .05, UZ - .06)): p.box((.14, TOP - UP + .1, .14), 'beam', T(x, (TOP + UP) / 2 - .05, z), bevel=.02, wob=.014, cuts=8)
    p.beam((UX + .06, TOP - .62, edge - .02), (UX + .6, TOP - .16, edge - .02), .1, .1, 'beam', bevel=.016, wob=.008, cuts=4)
    # Books straight ahead as you come up, with plants spilling over the top.
    a, b, d, h = 2.98, 3.86, .27, 1.92
    with p.at(T(0, UP, UZ) @ R('y', 180) @ T(-(a + b), 0, 0)):
        for x in (a, b): p.box((.035, h, d), 'oak', T(x, h / 2, d / 2), bevel=.006, axis=1)
        p.box((b - a + .1, .045, d + .05), 'oak', T((a + b) / 2, h + .01, d / 2 + .01), bevel=.012); p.box((b - a, h, .014), 'walnut', T((a + b) / 2, h / 2, .008), bevel=0, axis=1); p.box((b - a, .08, d), 'oak', T((a + b) / 2, .04, d / 2), bevel=.006)
        for i, y in enumerate((.08, .46, .82, 1.16, 1.5)):
            p.box((b - a - .03, .028, d - .01), 'oak', T((a + b) / 2, y, d / 2), bevel=.005)
            if i == 1: basket(p, T(a + .2, y + .015, .14) @ S(1, 1, .9), .13, .2); p.shelf_books(a + .4, b - .03, y + .015, d - .03, T(0, 0, d - .02), tall=(.2, .29), palette=SHELF)
            elif i == 3: p.shelf_books(a + .03, a + .52, y + .015, d - .03, T(0, 0, d - .02), tall=(.18, .26), palette=SHELF); crock(p, T(b - .2, y + .015, .15), '#b4774a')
            else: p.shelf_books(a + .03, b - .03, y + .015, d - .03, T(0, 0, d - .02), tall=(.2, .3), palette=SHELF)
        p.pot(T(a + .2, h + .035, .15), .085, .13, col=lin('#b0683f')); p.bush(T(a + .2, h + .16, .15), 30, .15, .065, col=(.17, .33, .1)); [p.trail((a + .2 + r.uniform(-.07, .07), h + .15, .2), r.uniform(.3, .95), out=(r.uniform(-.4, .4), 0, 1), leaf=.055) for _ in range(6)]
        pile(p, T(a + .55, h + .035, .15), ((.2, .27, .03, '#c77a55'), (.18, .25, .026, '#ebe3d2'), (.17, .22, .03, '#59693c')), 14); p.lathe([(0, 0), (.05, 0), (.07, .05), (.06, .12), (.03, .16), (.034, .18), (0, .17)], 'ceramic', T(b - .13, h + .035, .15), n=30, col=lin('#ece3d2')); sprigs(p, T(b - .13, h + .2, .15), 5, .34, spread=.5, seed=29)
    # Pictures up the stairwell and beside the doors.
    with p.at(study): frame(p, T(1.35, 4.15, .03), .74, .42, PLATE + 'forest.webp', 'walnut', mount=.045, edge=.032); frame(p, T(2.22, 4.3, .03), .3, .385, PRINT + 'fern.png', 'walnut', mount=.03, edge=.024); frame(p, T(2.24, 3.62, .03), .24, .31, PRINT + 'mushrooms.png', 'walnut', mount=.03, edge=.022); frame(p, T(-.44, UP + 1.5, .03), .26, .335, PRINT + 'pines.png', 'walnut', mount=.03, edge=.022)
    with p.at(stair): frame(p, T(.92, 4.32, .03), .72, .405, PLATE + 'glade.webp', 'walnut', mount=.045, edge=.032); frame(p, T(-2.2, 2.78, .03), .5, .28, PLATE + 'stream.webp', 'walnut', mount=.04, edge=.028)
    # A lamp on a sawn stump by the rail, a soft runner, and green everywhere it will grow.
    stump(p, T(UX + .29, UP, -.1), .17, .46); tablelamp(p, T(UX + .29, UP + .465, -.1), .78, '#6d7a4c'); p.sheet(1.5, .7, 'rug:runner', T(2.66, UP + .01, 1.42) @ R('x', -90), nx=30, ny=12, bend=lambda u, v: (0, 0, .004 * noise.noise(Vector((u * 6, v * 3, 4)))))
    garland(p, (UX + .05, UP + .87, edge - .03), (s['u0'] - .06, UP + .87, edge - .03), .02, 80, .06, 9, long=(.12, .6), out=(0, 0, -1), seed=37); hanging(p, T(UX + .42, TOP - .16, -1.05), .3, .14, 14, (.3, 1.1), 41); hanging(p, T(X1 - .3, TOP - .16, -2.1), .22, .11, 11, (.2, .7), 43, '#8f9a62')
    p.pot(T(X1 - .2, UP, 1.0), .11, .18, col=lin('#7d8f84'), mat='ceramic'); place(p, T(X1 - .2, UP + .16, 1.0) @ S(.5), 'pachira_aquatica_01', parts=['bark_c', 'leaves_c'], leaf=True, tris=9000, sway=.6, gain=1.3)
    pendant(p, T(2.4, TOP - .42, .3), .19, .2); return p.finish()

def doorway(p):
    """The front door from inside: a rounded opening with an oak surround, the plaster closed in above it."""
    w, h = DOOR['w'] + .04, DOOR['h'] + .02; hw = w / 2; sp = h - hw; n = 18; pts = [(math.cos(math.pi * i / n) * hw, sp + math.sin(math.pi * i / n) * hw) for i in range(n + 1)]
    with p.at(front @ T(-DOOR['x'], 0, 0)):
        for i in range(n):
            (xa, ya), (xb, yb) = pts[i], pts[i + 1]; b = bmesh.new(); b.faces.new([b.verts.new(q) for q in ((xb, yb, 0), (xa, ya, 0), (xa * 1.02, 2.27, 0), (xb * 1.02, 2.27, 0))]); p.add(b, 'plaster', None, smooth=True); A, B = Vector((xa, ya, -.09)), Vector((xb, yb, -.09)); m = (A + B) / 2; p.beam(A * 1.0, B + (B - A) * .04, .2, .04, 'oak', up=(m.x, m.y - sp, 0), bevel=.005); A, B = Vector((xa * 1.09, sp + (ya - sp) * 1.09, .012)), Vector((xb * 1.09, sp + (yb - sp) * 1.09, .012)); p.beam(A, B + (B - A) * .06, .045, .12, 'oak', up=(m.x, m.y - sp, 0), bevel=.01)
        for s in (-1, 1): p.box((.04, sp, .2), 'oak', T(s * (hw + .005), sp / 2, -.09), bevel=.005, axis=1); p.box((.12, sp, .045), 'oak', T(s * hw * 1.09, sp / 2, .012), bevel=.01, axis=1, wob=.003, cuts=5)
        p.box((w + .1, .04, .34), 'flag', T(0, -.004, -.1), bevel=.012)

def hearth(p):
    """Limewashed breast with field stones showing round a low arched opening, a stone shelf to sit on, and a thick old beam for a mantel."""
    r = p.r; o = OPEN; hw = FW / 2; top = o['y'] + o['h']; aw = o['w'] / 2; spring = o['y'] + o['h'] - .24
    arch = lambda x: spring + .24 * math.sqrt(max(0, 1 - (x / aw) ** 2))
    def face(y): return 0 if y < 1.3 else -.035 - .16 * ((y - 1.3) / (H - 1.3)) ** .8       # leans back above the mantel
    def lump(x, y): return noise.noise(Vector((x * 2.2, y * 2.2, 5))) * .035 + noise.noise(Vector((x * 7, y * 7, 9))) * .01
    with p.at(T(FX, 0, FRONT)):
        # Plaster skin over the breast, with the opening left out.
        nx, ny = 46, 74; b = bmesh.new(); uv = b.loops.layers.uv.new('a'); g = {}
        for j in range(ny + 1):
            for i in range(nx + 1): x = -hw + FW * i / nx; y = (H + .02) * j / ny; k = 1 - .1 * max(0, (y - 1.3) / (H - 1.3)); g[i, j] = b.verts.new((x * k, y, face(y) + lump(x, y) - .02 * max(0, abs(x) / hw - .9) * 10 * .5))
        for j in range(ny):
            for i in range(nx):
                x = -hw + FW * (i + .5) / nx; y = (H + .02) * (j + .5) / ny
                if abs(x) < aw + .05 and y < arch(min(aw, max(-aw, x * .95))) + .035: continue
                f = b.faces.new([g[i, j], g[i + 1, j], g[i + 1, j + 1], g[i, j + 1]]); f.smooth = True
        p.add(b, 'limewash', None, smooth=True)
        for s in (-1, 1): p.sheet(.56, H, 'limewash', T(s * hw, H / 2, -.28) @ R('y', 90 * s), nx=8, ny=28, bend=lambda u, v, s=s: ((0), 0, -s * 0 + noise.noise(Vector((u * 2 + s, v * 6, 4))) * .02 - .1 * hw * max(0, (v * H - 1.3) / (H - 1.3))))
        # Voussoirs over the arch and rough jambs, each stone its own.
        n = 11
        for i in range(n):
            a = math.pi * (i + .5) / n; x, y = math.cos(a) * (aw + .075), spring + math.sin(a) * (.24 + .085); ang = math.degrees(math.atan2(math.sin(a) * (aw + .07), math.cos(a) * .34)) - 90
            rock(p, (.15, .2 + r.uniform(-.02, .03), .19), T(x, y, .0) @ R('z', ang))
        for s in (-1, 1):
            y = .02
            while y < spring - .02: h = min(r.uniform(.11, .17), spring - y + .02); w = r.uniform(.15, .25); rock(p, (w, h, .19), T(s * (aw + w / 2 + .0), y + h / 2, -.0) @ R('z', r.uniform(-3, 3))); y += h
        for x, y in ((-.5, .87), (.5, .87), (-.36, .955), (.36, .955)): rock(p, (.2, .13, .11), T(x, y, lump(x, y) + .0) @ R('z', -40 * x))   # the haunches, where the plaster stops short
        for _ in range(26): # stones where the plaster has worn off
            x, y = r.choice((-1, 1)) * r.uniform(aw + .26, hw - .06), r.uniform(.1, 1.12)
            rock(p, (r.uniform(.13, .22), r.uniform(.09, .14), .09), T(x, y, lump(x, y) - .024) @ R('z', r.uniform(-9, 9)))
        for x, y in ((-.8, 1.62), (-.66, 2.5), (.74, 2.42), (.84, 1.86), (.6, 1.6)): rock(p, (r.uniform(.1, .18), r.uniform(.07, .1), .07), T(x * .9, y, face(y) + lump(x, y) - .024) @ R('z', r.uniform(-9, 9)))
        w, d = o['w'], o['d'] # firebox, black with years of smoke
        for i in range(8):
            for j in range(8): q = (j % 2) * .07; p.box((w / 7 - .008, .102, .05), 'soot', T(-w / 2 + (i + .5) * w / 7 - q, o['y'] + .055 + j * .11, -d - .05), bevel=.01, seg=1)
        for s in (-1, 1):
            for i in range(4):
                for j in range(8 if i < 3 else 5): p.box((.05, .102, (d + .12) / 4 - .006), 'soot', T(s * (w / 2 + .055), o['y'] + .055 + j * .11, -d - .02 + (i + .5) * (d + .1) / 4), bevel=.01, seg=1)
        p.box((w + .2, .04, d + .16), 'soot', T(0, o['y'] - .014, -d / 2 - .02), bevel=.004); p.box((w + .2, .05, d), 'black', T(0, top + .12, -d / 2 - .11), bevel=0)
        x = -1.16 # hearthstones
        for ww in (.5, .68, .56, .58): rock(p, (ww, .12, .64), T(x + ww / 2, .048, .24), 'flag', 4); x += ww
        p.box((2.34, .15, .34), 'walnut', T(0, 1.29, .13), bevel=.028, wob=.02, cuts=14, seg=3)
        for s in (-1, 1): p.poly([(0, 0), (.24, 0), (.235, -.05), (.17, -.1), (.12, -.13), (.1, -.2), (.05, -.27), (0, -.29)], .15, 'walnut', T(s * .8 + .075, 1.22, .0) @ R('y', -90), bevel=.014, axis=1)

def archway(p, wall):
    """Through to the front wing: a deep plastered arch, open to the library beyond it."""
    a = ARCH; w, h = a['w'], a['h']; hw = w / 2; sp = h - hw * .92; n = 18; pts = [(math.cos(math.pi * i / n) * hw, sp + math.sin(math.pi * i / n) * hw * .92) for i in range(n + 1)]
    with p.at(wingside @ T(-a['z'], 0, 0)):
        for i in range(n): # the wall above the curve
            (xa, ya), (xb, yb) = pts[i], pts[i + 1]; b = bmesh.new(); f = b.faces.new([b.verts.new(q) for q in ((xb, yb, 0), (xa, ya, 0), (xa, h + .001, 0), (xb, h + .001, 0))]); p.add(b, 'plaster', None, smooth=True)
            A, B = Vector((xa, ya, 0)), Vector((xb, yb, 0)); b = bmesh.new(); b.faces.new([b.verts.new(q) for q in (A, B, B + Vector((0, 0, -.4)), A + Vector((0, 0, -.4)))]); p.add(b, 'plaster', None, smooth=True)
            m = (A + B) / 2; t = (i + .5) / n * 180; rock(p, (.14 + .0 * t, .2 + p.r.uniform(-.02, .03), .13), T(m.x * 1.13, sp + (m.y - sp) * 1.15, .0) @ R('z', t - 90))
        for s in (-1, 1):
            p.sheet(.42, sp + .06, 'plaster', T(s * hw, sp / 2 - .03, -.2) @ R('y', -90 * s), nx=4, ny=14); y = 0
            while y < sp: q = min(p.r.uniform(.14, .22), sp - y + .03); rock(p, (p.r.uniform(.17, .25), q, .13), T(s * (hw + .085), y + q / 2, .0) @ R('z', p.r.uniform(-3, 3))); y += q
        x = -hw - .1
        while x < hw + .1: p.box((.17, .03, .42), 'floor', T(x + .09, -.015, -.2), bevel=.004, axis=2); x += .175   # the sill; the library's two steps go down from here (scripts/rooms/sitting.py)

def round_ends(r, L): return [(0, 0), (r * .8, .003), (r * .96, .014), (r, .035), (r, L - .035), (r * .96, L - .014), (r * .8, L - .003), (0, L)]
def log(p, m, rad, L):
    with p.at(m @ R('x', 90)): p.lathe([(rad * .96, -L / 2), (rad, -L / 2 + .008), (rad * .97, 0), (rad, L / 2 - .008), (rad * .96, L / 2)], 'bark', n=14, wob=.005); [p.lathe([(rad * .95, 0), (0, .002)], 'logend', T(0, s * L / 2, 0) @ (R('x', 180) if s < 0 else Matrix()), n=14, col=(p.r.random(), 0, 0)) for s in (-1, 1)]

def printer(p):
    """A small rounded printer in cream enamel; a sheet waits in the back."""
    c = dict(col=lin('#efe6d0')); g = dict(col=lin('#7fa08c'))
    p.box((.44, .15, .3), 'plastic', T(0, .085, 0), bevel=.03, seg=5, **c); p.box((.4, .05, .24), 'plastic', T(0, .175, -.02), bevel=.022, seg=4, **g); p.box((.34, .035, .02), 'black', T(0, .075, .148), bevel=.006); p.box((.32, .01, .15), 'plastic', T(0, .05, .2) @ R('x', 6), bevel=.004, **g); p.box((.32, .01, .15), 'plastic', T(0, .215, -.12) @ R('x', 68), bevel=.004, **c)
    p.sheet(.21, .26, 'paper', T(0, .31, -.125) @ R('x', -14), nx=4, ny=8, col=(.93, .89, .78), bend=lambda u, v: (0, 0, -.02 * v * v))
    for i, h in enumerate(('#8fc27a', '#e2b552', '#d9603f')): p.lathe([(.009, 0), (.009, .003), (0, .004)], 'plastic', T(.12 + i * .03, .2, .06), n=12, col=lin(h))
    for x in (-.18, .18): p.box((.03, .012, .2), 'black', T(x, .005, 0), bevel=.003)


def seat(p, m, width, mat, col, n, depth=.96, back=.86, seed=0, tone=.05):
    """A relaxed, low sofa: slim soft arms, loose cushions with their own creases, tapered wooden legs."""
    r = p.r; hw = width / 2; aw = .17; inner = width - 2 * aw + .015; cw = inner / n; zf, zb = depth / 2, -depth / 2; under = mixc(col, (0, 0, 0), .12)
    with p.at(m):
        for sx in (-1, 1):
            for sz in (-1, 1): p.lathe([(0, 0), (.013, 0), (.015, .008), (.024, .17), (0, .172)], 'oak', T(sx * (hw - .1), 0, sz * (depth / 2 - .1)) @ R('z', sx * 7) @ R('x', -sz * 7), n=18)
        p.box((width - .05, .035, depth - .08), 'oak', T(0, .178, 0), bevel=.01); p.box((width - .03, .15, depth - .1), mat, T(0, .27, 0), bevel=.045, seg=5, col=under, wob=.008, cuts=12, axis=0)
        p.box((width - .06, .56, .2), mat, T(0, back - .28, zb + .12) @ R('x', -8), bevel=.085, seg=6, col=col, wob=.016, cuts=14, axis=0); p.box((width - .14, .5, .17), mat, T(0, back - .3, zb + .13) @ R('x', -8), bevel=.06, seg=4, col=col, axis=0)
        for i in range(n):
            x = -inner / 2 + cw * (i + .5); stuff(p, T(x, .435 + r.uniform(-.006, .006), .07) @ R('y', r.uniform(-1, 1)) @ R('z', r.uniform(-1.2, 1.2)), (cw - .004, .2, depth - .2), mat, mixc(col, (1, .97, .9), tone * (i % 2)), box=.13, press=13, grow=.018, n=40, seed=seed + i)
            stuff(p, T(x, .725 + r.uniform(-.01, .012), zb + .3) @ R('z', r.uniform(-2, 2)) @ R('x', 74) @ R('y', r.uniform(-2, 2)), (cw - .01, .24, .5), mat, mixc(col, (1, .97, .9), tone), box=.08, press=17, grow=.06, n=36, seed=seed + 7 + i)
        for s in (-1, 1):
            p.box((aw, .4, depth - .05), mat, T(s * (hw - aw / 2), .42, 0) @ R('z', -s * 2), bevel=.072, seg=7, col=col, wob=.016, cuts=12, axis=2)
            p.tube([(s * (hw - aw / 2) + math.cos(a) * (aw / 2 - .02), .42 + math.sin(a) * .175 + (.0 if abs(math.sin(a)) < .9 else 0), zf - .023) for a in [k / 28 * TAU for k in range(28)]], .0035, mat, n=5, col=under, closed=True)

def pillow(p, m, s, mat, seed=0, col=(1, 1, 1), trim=None):
    stuff(p, m, (s, s * .42, s), mat, col, press=22, grow=.075, n=36, seed=seed)

def throw(p, m, w, front, rear, over, col, mat='cloth', seed=0):
    """A blanket over an arm or a back: local x along it, y up, the ridge at y = 0; over = half the thickness it goes round."""
    arc = math.pi * over; L = front + rear + arc
    def at(u, v):
        t = v * L; f = .016 * math.sin(u * 13 + seed) + .008 * math.sin(u * 31 + seed * 2); x = (u - .5) * w + .02 * math.sin(v * 7 + seed)
        if t < front: k = 1 - t / front; y, z = -(front - t), over + .012 + f * (.3 + k) + .03 * k * math.sin(u * 7 + seed)
        elif t < front + arc: a = (t - front) / arc * math.pi; y, z = math.sin(a) * over * .95 + .01 + f * .15, math.cos(a) * (over + .012)
        else: k = (t - front - arc) / max(.01, rear); y, z = -(t - front - arc), -over - .012 - f * (.3 + k)
        return Vector((x, y, z))
    with p.at(m):
        def bend(u, v): q = at(u, v); return (q.x - (u - .5) * w, q.y - (v - .5), q.z)
        p.sheet(w, 1.0, mat, nx=40, ny=56, col=col, bend=bend, thick=.009, sewn=(w, L))
        for e in (0, 1): p.tube([at(i / 40, e) for i in range(41)], .009, mat, n=7, col=mixc(col, (0, 0, 0), .05))   # a plain rolled hem

def table(p, m, w, d, h, wood='oak', shelf=False):
    """A plain rounded top on splayed, tapered legs."""
    with p.at(m):
        n = max(2, round(d / .2)); R0 = .1
        for i in range(n): # boards, the outer ones rounded off at the corners
            a, b = -d / 2 + d / n * i, -d / 2 + d / n * (i + 1) - .0015; cut = lambda z: w / 2 - (R0 - math.sqrt(max(0, R0 ** 2 - max(0, abs(z) - (d / 2 - R0)) ** 2))); zs = [a + (b - a) * k / 10 for k in range(11)]; p.poly([(cut(z), -z) for z in zs][::-1] + [(-cut(z), -z) for z in zs], .034, wood, T(0, h - .034, 0) @ R('x', -90), bevel=.008, axis=0)
        for sx in (-1, 1): p.box((.05, .05, d - .2), wood, T(sx * (w / 2 - .15), h - .058, 0), bevel=.01, axis=2); [p.lathe([(0, 0), (.014, 0), (.016, .01), (.025, h - .05), (0, h - .045)], wood, T(sx * (w / 2 - .1), 0, sz * (d / 2 - .09)) @ R('z', sx * 6) @ R('x', -sz * 6), n=18) for sz in (-1, 1)]
        if shelf: [p.box((w - .24, .016, .05), wood, T(0, .16, -d / 2 + .16 + i * (d - .32) / 5), bevel=.004) for i in range(6)]
def stool(p, m, rad, h, wood='oak'):
    """A small round side table on three legs."""
    with p.at(m):
        p.lathe([(0, h - .03), (rad - .012, h - .03), (rad, h - .02), (rad, h - .01), (rad - .008, h), (0, h)], wood, n=56)
        for i in range(3): a = i * TAU / 3 + .5; q = Vector((math.cos(a), 0, math.sin(a))); p.beam(q * (rad * .92) + Vector((0, .002, 0)), q * (rad * .5) + Vector((0, h - .028, 0)), .034, .034, wood, bevel=.012, seg=3)

def tablelamp(p, m, s=1.0, col='#e9dfcb', kind='drum'):
    """drum: a round clay base under a plain linen shade. dome: one soft mushroom shape, lit from within."""
    with p.at(m @ S(s)):
        if kind == 'dome':
            p.lathe([(0, 0), (.085, 0), (.09, .01), (.07, .03), (.042, .08), (.036, .16), (.04, .25), (0, .25)], 'ceramic', n=40, col=lin(col)); p.lathe([(.0, .225), (.15, .222), (.176, .232), (.178, .25), (.165, .3), (.13, .35), (.075, .385), (0, .398)], 'globe', n=48); return
        p.lathe([(0, 0), (.06, 0), (.085, .02), (.108, .07), (.108, .12), (.085, .17), (.04, .2), (.022, .212), (.018, .225), (.01, .235), (.01, .34)], 'ceramic', n=40, col=lin(col)); n = 64; b = bmesh.new(); rows = [[b.verts.new((math.cos(i / n * TAU) * q, y, math.sin(i / n * TAU) * q)) for i in range(n)] for q, y in ((.196, .3), (.19, .36), (.182, .43), (.174, .5), (.168, .545))]
        for A, B in zip(rows, rows[1:]):
            for i in range(n): b.faces.new((A[i], B[i], B[(i + 1) % n], A[(i + 1) % n]))
        p.add(b, 'lit', None, axis=1, smooth=True); [p.tube([(math.cos(a) * q, y, math.sin(a) * q) for a in [i / 48 * TAU for i in range(48)]], .003, 'cloth', n=5, col=lin('#efe6d2'), closed=True) for q, y in ((.196, .3), (.168, .545))]

def curtain(p, m, L, w, s, col, seed=0):
    """Light linen falling straight from the rail in soft, uneven folds."""
    def fold(u, v):
        q = u * 7 * TAU + .8 * math.sin(v * 2.2 + seed); low = 1 - v
        return (.014 * math.sin(v * 5 + u * 6 + seed) + s * .02 * low * math.sin(u * 3), 0, (.026 + .012 * low) * math.sin(q) + .012 * math.sin(q * .5 + seed + v * 1.5) + .012 * low * math.sin(u * 9 + seed))
    with p.at(m):
        p.sheet(w, L, 'drape', T(s * w / 2, -L / 2, 0), nx=84, ny=14, bend=fold, col=col)
        for i in range(8): p.tube([(s * (.02 + i * w * .137), .03 + math.sin(q) * .021, math.cos(q) * .021) for q in [j / 14 * TAU for j in range(14)]], .0024, 'iron', n=4, closed=True)

def frame(p, m, w, h, pic, wood='pale', mount=.05, edge=.018):
    """A thin wooden frame with a wide paper mount. w, h: the picture itself."""
    W, H_ = w + 2 * mount, h + 2 * mount
    with p.at(m @ R('z', p.r.uniform(-.5, .5)) @ R('x', 1)):
        for sx in (-1, 1): p.box((edge, H_ + 2 * edge, .028), wood, T(sx * (W + edge) / 2, 0, .014), bevel=.003, axis=1)
        for sy in (-1, 1): p.box((W, edge, .028), wood, T(0, sy * (H_ + edge) / 2, .014), bevel=.003, axis=0)
        p.sheet(W, H_, 'paper', T(0, 0, .008), nx=1, ny=1, col=(.93, .9, .83)); p.sheet(w, h, pic, T(0, 0, .0105), nx=1, ny=1)

def sprigs(p, m, n=6, h=.42, col='#8fa08c', spread=.5, seed=1):
    """Long stems with round, dusty leaves, like eucalyptus."""
    r = random.Random(seed); base = lin(col)
    with p.at(m):
        for i in range(n):
            a = i * 2.4 + r.uniform(-.3, .3); L = h * r.uniform(.72, 1.1); k = spread * r.uniform(.5, 1.1); pts = [Vector((math.cos(a) * k * L * t ** 1.7, L * t * (1 - .12 * k * t), math.sin(a) * k * L * t ** 1.7)) for t in [j / 9 for j in range(10)]]; p.tube(pts, lambda t: .003 - .0018 * t, 'leaf', n=5, col=lin('#7c6f56'))
            for j in range(3, 10):
                for q in (0, 1): z = 1.15 - j * .065; p.leaf(T(*pts[j]) @ R('y', -math.degrees(a) + 90 + q * 180 + j * 74) @ R('x', r.uniform(48, 78)), .058 * z * (h / .42) ** .5, .05 * z * (h / .42) ** .5, col=mixc(base, (.86, .9, .78), r.uniform(0, .4)), n=4, droop=.08, fold=.1)
def crock(p, m, col, s=1.0):
    """A squat lidded jar with a cork stopper."""
    with p.at(m @ S(s)): p.lathe([(0, 0), (.048, 0), (.066, .03), (.068, .07), (.05, .104), (.036, .112), (.038, .122), (0, .122)], 'ceramic', n=34, col=lin(col), wob=.0015); p.lathe([(.031, .12), (.034, .15), (.028, .156), (0, .157)], 'cork', n=20)
def puffling(p, m, s, col, seed=1):
    """A little woolly puff to keep on a shelf."""
    r = random.Random(seed); base = lin(col)
    with p.at(m @ S(s)):
        p.lathe([(0, .1), (.3, .2), (.42, .5), (.3, .8), (0, .9)], 'wool', n=20, col=mixc(base, (0, 0, 0), .2))
        for i in range(420):
            y = 1 - 2 * (i + .5) / 420; a = i * 2.39996; q = math.sqrt(1 - y * y); d = Vector((math.cos(a) * q, y, math.sin(a) * q)); d2 = (d + Vector((r.uniform(-.35, .35), r.uniform(-.4, .2), r.uniform(-.35, .35)))).normalized(); o = Vector((0, .5, 0)) + d * .36; p.tube([o, o + d2 * .09, o + d2 * r.uniform(.15, .21)], lambda t: .03 * (1 - t) + .002, 'cloth', n=4, col=mixc(base, (1, .98, .92), r.uniform(0, .35)))
        for x in (-.15, .15): p.lathe([(math.sin(k / 10 * math.pi) * .05, -math.cos(k / 10 * math.pi) * .1) for k in range(11)], 'black', T(x, .52, .5) @ S(1, 1, .4), n=14)
def laptop(p, m, pic):
    """Open on the table, somebody halfway through something."""
    with p.at(m):
        c = dict(col=lin('#b9bcbc')); p.box((.33, .013, .228), 'plastic', T(0, .0085, 0), bevel=.006, seg=3, **c); p.box((.285, .002, .105), 'black', T(0, .0155, -.035), bevel=.001); p.box((.105, .001, .065), 'plastic', T(0, .0156, .067), bevel=.0004, col=lin('#a9acad'))
        for j in range(5):
            for i in range(13): p.box((.0185, .0022, .0165), 'plastic', T(-.126 + i * .021, .0172, -.077 + j * .0208), bevel=.0008, seg=1, col=lin('#3a3d40'))
        with p.at(T(0, .015, -.114) @ R('x', -17)): p.box((.33, .222, .007), 'plastic', T(0, .111, 0), bevel=.003, **c); p.box((.32, .212, .002), 'black', T(0, .112, .0038), bevel=.001); p.sheet(.306, .19, pic, T(0, .114, .0056), nx=1, ny=1)
def headphones(p, m, col='#e8dfcd'):
    with p.at(m):
        p.tube([(math.cos(a) * .078, .0 + math.sin(a) * .09, 0) for a in [math.pi * i / 22 for i in range(23)]], .0075, 'plastic', n=8, col=lin(col)); p.tube([(math.cos(a) * .072, math.sin(a) * .084, 0) for a in [math.pi * (.2 + .6 * i / 14) for i in range(15)]], .011, 'cloth', n=8, col=lin('#c58466'))
        for q in (-1, 1): p.lathe([(0, -.012), (.034, -.012), (.04, -.004), (.038, .008), (0, .01)], 'plastic', T(q * .082, -.012, 0) @ R('z', -90 * q), n=26, col=lin(col)); p.lathe([(.016, 0), (.038, .002), (.041, .012), (.034, .021), (.017, .018)], 'cloth', T(q * .072, -.012, 0) @ R('z', 90 * q), n=26, col=lin('#c58466'))
def pile(p, m, books, seed=1):
    """Design books, flat and a little askew: (width, length, thickness, colour)."""
    r = random.Random(seed); y = 0
    with p.at(m):
        for w, l, t, c in books: p.book(l, w, t, lin(c), T(0, y + t / 2, 0) @ R('y', r.uniform(-9, 9)) @ R('z', -90) @ T(0, -l / 2, w / 2)); y += t + .001
    return y
SHELF = [lin(c) for c in ('#d8c394', '#7a4a2a', '#59693c', '#a9532d', '#c08c36', '#3c5440', '#e8d8b0', '#5d3b25', '#8f9a62', '#b67a45', '#c9b07c', '#43352a', '#8a3d26', '#6f7d5a')]
PRINT, PLATE = 'img:assets/blender/patterns/', 'img:public/painted/plates/'

def slab(p, m, w, d, h, seed=3):
    """A coffee table cut from one thick plank, its long sides left as the tree grew."""
    o = seed * 7.3; pts = []
    for i in range(96):
        a = i / 96 * TAU; c, q = math.cos(a), math.sin(a); k = (abs(c) ** 7 + abs(q) ** 7) ** (-1 / 7); x, z = c * k * w / 2, q * k * d / 2; e = min(1, abs(q) * 1.4); pts.append((x + .012 * noise.noise(Vector((z * 6, o, 0))), z + e * (.045 * noise.noise(Vector((x * 2.6, q > 0, o))) + .016 * noise.noise(Vector((x * 9, q > 0, o + 3))))))
    with p.at(m):
        p.poly(pts, .062, 'oak', T(0, h - .062, 0) @ R('x', -90), bevel=.012, axis=0); p.poly([(x * 1.008, z * 1.012) for x, z in pts], .036, 'bark', T(0, h - .055, 0) @ R('x', -90), bevel=.01, axis=0)
        for sx in (-1, 1):
            for sz in (-1, 1): p.lathe([(0, 0), (.02, 0), (.024, .012), (.034, h - .07), (0, h - .06)], 'walnut', T(sx * (w / 2 - .16), 0, sz * (d / 2 - .13)) @ R('z', sx * 7) @ R('x', -sz * 7), n=20, wob=.003)
        for i in range(5): p.box((w - .34, .018, .06), 'oak', T(0, .15, -d / 2 + .19 + i * (d - .38) / 4), bevel=.005)
def stump(p, m, rad, h):
    """A round of tree trunk to stand things on, bark and all."""
    n = 72; o = p.r.uniform(0, 50); out = lambda a, y: rad * (1 + .07 * noise.noise(Vector((math.cos(a) * 1.6, math.sin(a) * 1.6, o))) + .035 * noise.noise(Vector((math.cos(a) * 6, math.sin(a) * 6, o + y * 2))) + .10 * max(0, 1 - y / .12) ** 2)
    with p.at(m):
        ys = [0, .02, .06, .14, .24, .34, h - .03, h - .008, h]; b = bmesh.new(); rows = [[b.verts.new((math.cos(i / n * TAU) * out(i / n * TAU, y) * (.975 if y in (0, h) else 1), y, math.sin(i / n * TAU) * out(i / n * TAU, y) * (.975 if y in (0, h) else 1))) for i in range(n)] for y in ys]
        for A, B in zip(rows, rows[1:]):
            for i in range(n): b.faces.new((A[i], B[i], B[(i + 1) % n], A[(i + 1) % n]))
        p.add(b, 'bark', None, axis=1, smooth=True); c = bmesh.new(); c.faces.new([c.verts.new((math.cos(i / n * TAU) * out(i / n * TAU, h) * .978, h + .001, math.sin(i / n * TAU) * out(i / n * TAU, h) * .978)) for i in range(n)][::-1]); p.add(c, 'rings', None, axis=1)
def garland(p, a, b, sag=.1, n=70, size=.06, hang=6, col=(.13, .27, .08), long=(.15, .5), out=(0, 0, 1), seed=1):
    """Ivy trained along a beam: a thin stem, leaves turning every way, a few ends hanging loose."""
    r = random.Random(seed); a, b = Vector(a), Vector(b); at = lambda t: a.lerp(b, t) - Vector((0, sag * math.sin(math.pi * t), 0)) + Vector((noise.noise(Vector((t * 7, seed, 0))), noise.noise(Vector((t * 9, seed, 4))), noise.noise(Vector((t * 7, seed, 8))))) * .035
    p.tube([at(i / 40) for i in range(41)], .004, 'leaf', n=5, col=lin('#5d5a30'))
    for i in range(n): q = at(r.random()); k = r.uniform(.7, 1.3) * size; g = r.uniform(.75, 1.5); p.leaf(T(*q) @ R('y', r.uniform(0, 360)) @ R('x', r.uniform(20, 120)), k, k * .8, col=tuple(min(1, v * g) for v in col), n=4, droop=.3, fold=.2)
    for i in range(hang): q = at((i + r.uniform(.2, .8)) / hang); p.trail(tuple(q), r.uniform(*long), leaf=size * 1.05, out=out, step=.042)
def hanging(p, m, rope=.3, rad=.12, trails=10, long=(.3, .9), seed=1, col='#b0683f'):
    """A pot in a rope sling, spilling over."""
    r = random.Random(seed)
    with p.at(m):
        for s in range(3): a = s * TAU / 3; p.tube([(0, 0, 0), (math.cos(a) * rad * .5, -rope * .6, math.sin(a) * rad * .5), (math.cos(a) * rad * 1.04, -rope, math.sin(a) * rad * 1.04), (math.cos(a) * rad * .8, -rope - rad * 1.5, math.sin(a) * rad * .8)], .0035, 'cloth', n=5, col=lin('#c9ad78'))
        p.pot(T(0, -rope - rad * 1.55, 0), rad, rad * 1.55, col=lin(col)); p.bush(T(0, -rope - .02, 0), 34, rad * 1.35, rad * .5, col=(.17, .33, .1)); [p.trail((math.cos(i * TAU / trails) * rad * .85, -rope - .01, math.sin(i * TAU / trails) * rad * .85), r.uniform(*long), out=(math.cos(i * TAU / trails), 0, math.sin(i * TAU / trails)), leaf=.074, step=.046) for i in range(trails)]
def pendant(p, m, rad=.27, h=.3):
    """A woven willow shade with a warm bulb inside."""
    n = 34; prof = [(.09, 1), (.42, .93), (.72, .76), (.92, .5), (1.0, .22), (.97, 0)]
    with p.at(m):
        for i in range(n): a = i / n * TAU; p.tube([(math.cos(a) * q * rad, y * h, math.sin(a) * q * rad) for q, y in prof], .0042, 'wicker', n=5)
        for j in range(17):
            t = j / 16 * (len(prof) - 1); k = min(len(prof) - 2, int(t)); q, y = (prof[k][e] + (prof[k + 1][e] - prof[k][e]) * (t - k) for e in (0, 1)); p.tube([(math.cos(a) * rad * q * (1.012 if (i + j) % 2 else .99), y * h, math.sin(a) * rad * q * (1.012 if (i + j) % 2 else .99)) for i, a in enumerate([i / n * TAU for i in range(n)])], .0062 if j % 5 else .009, 'wicker', n=5, closed=True)
        p.lathe([(0, 0), (.035, .01), (.052, .05), (.04, .095), (.018, .12), (0, .125)], 'glow:#ffcf80:5', T(0, .06, 0), n=22); p.tube([(0, h, 0), (0, h + .6, 0)], .004, 'cloth', n=5, col=lin('#4a3a2a'))
def furniture():
    p = Part('Living furniture', 163); r = p.r
    sofa = T(-3.2, 0, -.78) @ R('y', 90); seat(p, sofa, 2.46, 'slipcover', CREAM, 3)
    with p.at(sofa):
        for x, y, z, s, mat, tx, tz, col in ((-.92, .75, .02, .52, 'cloth', 64, 12, CLAY), (-.5, .72, .08, .45, 'print:stripe', 60, 5, None), (.5, .73, .04, .5, 'cloth', 62, 6, OCHRE), (.9, .74, .02, .52, 'cloth', 63, -12, SAGE)): pillow(p, T(x, y, z) @ R('y', tz * .8) @ R('z', tz * .5) @ R('x', tx), s, mat, seed=int(x * 100), col=col or (1, 1, 1))
    throw(p, sofa @ T(-1.15, .625, .16) @ R('y', 90), .6, .36, .3, .085, mixc(OCHRE, OAT, .35), seed=2)
    chair = T(2.02, 0, .98) @ R('y', 244); seat(p, chair, 1.02, 'fleece', SAGE, 1, depth=.96, back=.9, seed=20)
    throw(p, chair @ T(.14, .86, -.37) @ R('x', -6), .5, .44, .26, .11, mixc(OCHRE, OAT, .5), seed=5)
    with p.at(chair): pillow(p, T(-.1, .65, .06) @ R('z', 6) @ R('x', 58), .38, 'cloth', seed=41, col=mixc(CREAM, OAT, .5))
    # A low pouf wound from thick cotton rope.
    with p.at(T(.5, 0, .42)):
        prof = [(.27, .03), (.325, .075), (.35, .125), (.358, .175), (.352, .225), (.332, .273), (.297, .315), (.25, .338), (.2, .35), (.15, .356), (.1, .358), (.05, .358)]
        for k, (q, y) in enumerate(prof):
            m = 90; p.tube([(math.cos(a) * q, y + .002 * math.sin(a * 5 + k), math.sin(a) * q) for a in [i / m * TAU for i in range(m)]], .0275, 'wool', n=8, col=mixc(CREAM, OAT if k % 4 == 3 else (1, .97, .88), .75 if k % 4 == 3 else .25), closed=True)
        p.lathe([(0, .02), (.27, .02), (.33, .1), (.33, .24), (.26, .32), (0, .35)], 'wool', n=40, col=OAT)
    # A thick wool rug with a soft rolled edge.
    with p.at(T(-.95, 0, -.02) @ R('y', 94)):
        w, d = 3.5, 2.42; rip = lambda x, z: .026 + .006 * noise.noise(Vector((x * 1.4, z * 1.4, 2))) + .003 * noise.noise(Vector((x * 5, z * 5, 4)))
        p.sheet(w, d, 'rug:rug', R('x', -90), nx=90, ny=62, bend=lambda u, v: (0, 0, rip((u - .5) * w, (v - .5) * d)), thick=.02)
        p.tube([(sx * (w / 2 - .01), .014 + .004 * math.sin(k * 1.3), sz * (d / 2 - .01)) if c else (sx * (w / 2 - .01), .014, sz * (d / 2 - .01)) for k, (sx, sz, c) in enumerate([(-1 + 2 * i / 40, -1, 1) for i in range(41)] + [(1, -1 + 2 * i / 28, 1) for i in range(1, 29)] + [(1 - 2 * i / 40, 1, 1) for i in range(1, 41)] + [(-1, 1 - 2 * i / 28, 1) for i in range(1, 28)])], .017, 'wool', n=8, col=lin('#7f8659'), closed=True)
    slab(p, T(-1.42, 0, -.42) @ R('y', 86), 1.28, .76, .44); stump(p, T(-3.42, 0, .9), .235, .54); stool(p, T(2.62, 0, -.02), .3, .58)
    # Low bookcase left of the hearth.
    with p.at(T(-1.78, 0, Z0 + .03)):
        w, h, d = 1.56, .92, .35
        for x in (-w / 2, 0, w / 2): p.box((.042, h, d), 'pale', T(x, h / 2, d / 2), bevel=.007, axis=1)
        p.box((w + .12, .05, d + .06), 'pale', T(0, h + .02, d / 2 + .02), bevel=.015, seg=3, wob=.003, cuts=8); p.box((w, h, .014), 'pale', T(0, h / 2, .012), bevel=0, axis=1); p.box((w - .12, .07, d - .08), 'pale', T(0, .035, d / 2 - .01), bevel=.004)
        for i, y in enumerate((.09, .37, .64)):
            p.box((w, .028, d - .02), 'pale', T(0, y, d / 2), bevel=.005)
            for k in (0, 1): p.shelf_books(-w / 2 + k * w / 2 + .03, -w / 2 + (k + 1) * w / 2 - (.03 if (i + k) % 3 else .22), y + .016, d - .04, T(0, 0, d - .02), tall=(.16, .235), palette=SHELF, gap=.14)
        for i, (x, y, c) in enumerate(((-.1, .106, '#f1e7d2'), (.68, .656, '#d98a52'), (.68, .386, '#a9bb95'))): crock(p, T(x, y, .2), c, .9) if i != 2 else p.lathe([(0, 0), (.045, 0), (.06, .04), (.05, .1), (.022, .13), (.024, .15), (0, .145)], 'ceramic', T(x, y, .2), n=30, col=lin('#a9532d'))
    # Two thin shelves right of the hearth.
    for y in (1.62, 2.02):
        p.box((.74, .028, .2), 'pale', T(1.5, y, Z0 + .12), bevel=.006)
        for s in (-1, 1): p.box((.012, .1, .008), 'iron', T(1.5 + s * .27, y - .06, Z0 + .03), bevel=.002); p.beam((1.5 + s * .27, y - .1, Z0 + .03), (1.5 + s * .27, y - .017, Z0 + .18), .012, .008, 'iron', bevel=.002)
    p.shelf_books(1.18, 1.56, 1.634, .19, T(0, 0, Z0 + .21), tall=(.15, .23), palette=SHELF); p.shelf_books(1.4, 1.84, 2.034, .19, T(0, 0, Z0 + .21), tall=(.15, .23), palette=SHELF)
    # By the front door: coats, a bench under the window, boots.
    with p.at(right @ T(5.35, 0, 0)):
        p.box((1.3, .13, .026), 'oak', T(0, 1.76, .03), bevel=.009, wob=.002, cuts=8); p.box((1.36, .03, .19), 'oak', T(0, 1.95, .095), bevel=.008)
        for x in (-.5, -.2, .1, .42): p.lathe([(.024, 0), (.024, .005), (.012, .008)], 'brass', T(x, 1.76, .043) @ R('x', 90), n=16); p.tube([(x, 1.755, .045), (x, 1.73, .08), (x, 1.745, .11), (x, 1.77, .115)], .0065, 'brass', n=8)
        cloth_hang(p, T(-.48, 1.76, .06), .5, 1.0, lin('#a8763f'), seed=1); cloth_hang(p, T(.1, 1.76, .06), .46, .92, lin('#4c5f3c'), seed=3); basket(p, T(.3, 1.965, .1) @ S(1, .7, .7), .15, .17); pile(p, T(-.3, 1.966, .1), ((.15, .21, .03, '#8fa08a'), (.14, .19, .026, '#efe8da')))
        with p.at(T(.45, 0, .1)): # the tote
            p.sheet(.36, .38, 'cloth', T(0, 1.2, .035), nx=14, ny=14, bend=lambda u, v: (0, 0, .03 * math.sin(math.pi * u) * (1.1 - v) + .008 * math.sin(u * 9 + v * 4)), col=lin('#d9c496')); p.sheet(.36, .38, 'cloth', T(0, 1.2, .0), nx=8, ny=8, col=lin('#d9c496')); [p.tube([(q * .09, 1.38, .035 * k), (q * .06, 1.6, .02), (0, 1.755, .0), (-q * .0, 1.757, .0)], .008, 'cloth', n=6, col=lin('#d9c496')) for q in (-1, 1) for k in (0, 1)]
    with p.at(right @ T(3.5, 0, .24)):
        p.box((1.5, .05, .42), 'oak', T(0, .46, 0), bevel=.012, wob=.004, cuts=8)
        for x in (-.66, .66): p.box((.05, .44, .36), 'oak', T(x, .22, 0), bevel=.01, axis=1)
        p.box((1.3, .03, .3), 'oak', T(0, .14, 0), bevel=.008); stuff(p, T(0, .52, 0), (1.44, .1, .4), 'cloth', SAGE, box=.06, press=9, grow=.03, n=60, seed=50); pillow(p, T(-.5, .68, -.08) @ R('z', 10) @ R('x', 66), .38, 'cloth', 51, CLAY)
        boot(p, T(.3, .155, 0), lin('#e2d6bd')); boot(p, T(.42, .155, .01) @ R('y', 9), lin('#e2d6bd')); basket(p, T(-.3, .155, 0), .15, .2)
    basket(p, T(1.52, 0, Z0 + .3), .2, .3)
    for i in range(9): a = i * 2.4; log(p, T(1.52 + math.cos(a) * .09, .34 + (i % 3) * .03, Z0 + .3 + math.sin(a) * .09) @ R('y', a * 30) @ R('x', 62 + r.uniform(-14, 14)), .04, .42)
    p.sheet(1.0, .6, 'linen', T(DOOR['x'], .012, 5.62) @ R('x', -90), nx=8, ny=5, col=lin('#c9b48a'), thick=.012); p.sheet(2.3, .86, 'rug:runner', T(.72, .012, 4.1) @ R('y', 90) @ R('x', -90), nx=40, ny=14, bend=lambda u, v: (0, 0, .004 * noise.noise(Vector((u * 6, v * 3, 1)))))
    return p.finish()

def blossoms(p, n, cols=('#eea9a2', '#fbf1dc', '#e4806c', '#f6d9c4', '#f2c46a')):
    """Open five-petalled flowers and a few buds, each on its own bent stem."""
    r = p.r
    for i in range(n):
        a = i * 2.4; k = math.sqrt((i + .5) / n); q = Vector((math.cos(a) * .12 * k, .25 - .12 * k * k + r.uniform(-.02, .03), math.sin(a) * .12 * k)); p.tube([(0, 0, 0), q * .55 + Vector((0, .035, 0)), q], .0018, 'leaf', n=4, col=(.22, .36, .12)); c = lin(r.choice(cols)); s = r.uniform(.8, 1.2)
        with p.at(T(*q) @ R('y', math.degrees(math.pi / 2 - a)) @ R('x', 20 + 48 * k) @ S(s)):
            for t in range(6): p.leaf(R('y', 60 * t) @ R('x', 78), .036, .032, 'petal', col=mixc(c, (1, 1, 1), r.uniform(0, .15)), n=4, droop=-.12, fold=-.1)
            for t in range(4): p.leaf(R('y', 90 * t + 30) @ R('x', 52), .022, .02, 'petal', col=mixc(c, (1, .9, .7), .25), n=3, droop=-.1, fold=-.1)
            p.lathe([(.008, .002), (.007, .008), (0, .01)], 'cloth', col=lin('#d99a35'), n=9)
def bouquet(p, m, s=1.0):
    r = p.r
    with p.at(m @ S(s)):
        for n, k, a in (('flower_empodium', '_a_LOD0', 0), ('flower_empodium', '_b_LOD0', 120), ('flower_empodium', '_c_LOD0', 230)): place(p, T(math.cos(a / 57.3) * .02, .0, math.sin(a / 57.3) * .02) @ R('y', a) @ R('z', 9) @ S(.95), n, parts=[k], cut=True, leaf=True, sway=.6)
        blossoms(p, 15); p.bush(T(0, .02, 0), 14, .085, .035, col=(.2, .36, .13), stem=.13)

def things():
    p = Part('Living things', 171); r = p.r; o = OPEN
    # Fire: iron dogs, split logs, embers. (The site draws the flames, because they move.)
    fz = FRONT - o['d'] / 2 + .02; fy = o['y'] + .01
    with p.at(T(FX, 0, 0)):
        for s in (-1, 1): p.tube([(s * .29, fy, fz + .17), (s * .29, fy + .2, fz + .17)], .014, 'iron', n=8); p.lathe([(.014, 0), (.03, .018), (.024, .04), (0, .052)], 'iron', T(s * .29, fy + .2, fz + .17), n=14); p.tube([(s * .29, fy + .055, fz + .17), (s * .29, fy + .055, fz - .15)], .013, 'iron', n=8)
        for i in range(9): x = -.32 + i * .08; p.tube([(x, fy + .06, fz + .15), (x, fy + .05, fz - .15)], .008, 'iron', n=6)
        for x, y, z, a, rr, L in ((0, .115, .07, 90, .06, .78), (.02, .11, -.06, 87, .055, .7), (-.03, .21, .0, 98, .052, .6), (.1, .28, .01, 62, .042, .46)):
            with p.at(T(x, fy + y, fz + z) @ R('y', a)): log(p, Matrix(), rr, L)
        for i in range(120): a = i * 2.4; q = math.sqrt(i / 120); p.lathe([(0, -.012), (.02, -.004), (.017, .012), (0, .016)], 'ember' if r.random() < .6 else 'soot', T(math.cos(a) * q * .4, fy + .015 + .03 * (1 - q) + r.uniform(0, .01), fz + math.sin(a) * q * .15) @ R('x', r.uniform(-40, 40)), n=6, smooth=False, wob=.01)
        with p.at(T(1.0, .11, FRONT + .2)): # tools
            p.lathe([(0, 0), (.08, 0), (.082, .012), (.02, .03), (.01, .05), (.01, .6), (.02, .62), (0, .64)], 'iron', n=20); p.tube([(-.07, .54, 0), (.07, .54, 0)], .006, 'iron', n=6)
            for x, k in ((-.06, 0), (.0, 1), (.06, 2)): p.tube([(x, .55, .02), (x, .1, .03)], .006, 'iron', n=6); p.lathe([(0, 0), (.011, .01), (0, .03)], 'brass', T(x, .55, .02), n=10); (p.box((.07, .1, .012), 'iron', T(x, .08, .03), bevel=.004) if k == 0 else p.tube([(x, .1, .03), (x + .03, .08, .03)], .006, 'iron', n=6) if k == 1 else p.lathe([(.01, .1), (.025, .06), (.03, .0), (0, .0)], 'pale', T(x, .02, .03), n=12))
        my, mz = 1.366, FRONT + .13 # on the mantel: the awards stand on their own (awards.py), with a candle and a plant at the ends
        for x, h, c in ((-1.03, .15, '#c98c6c'),): p.lathe([(0, 0), (.04, 0), (.043, .01), (.022, .03), (.026, .05), (.018, .058), (0, .055)], 'ceramic', T(x, my, mz), n=26, col=lin(c)); p.lathe([(0, .05), (.0105, .05), (.0095, .05 + h), (0, .052 + h)], 'wax', T(x, my, mz), n=14)
        place(p, T(1.0, my, mz) @ S(.4), 'potted_plant_02', cut=True, tris=12000, leaf=True, sway=.5, gain=1.35)
        for q in range(3): p.trail((1.08 + r.uniform(-.05, .05), my + .01, mz + .15), r.uniform(.25, .5), leaf=.05)
        for q in range(4): p.trail((-FW / 2 - .015, H - .02, FRONT - .04 - q * .05), r.uniform(.45, .95), leaf=.055)
        frame(p, T(0, 2.22, FRONT - .11) @ R('x', -8), .84, .475, PLATE + 'stream.webp', 'walnut', mount=.05, edge=.04)
    # Nature prints on the back wall; the house map hangs over the bookcase.
    for x, y, w, h, pic in ((-3.12, 1.76, .3, .385, PRINT + 'fern.png'),): frame(p, T(x, y, Z0 + .03), w, h, pic, 'walnut', mount=.03, edge=.022)
    with p.at(T(-2.14, 1.86, Z0 + .035)):
        for y in (.33, -.33): p.box((.98, .022, .016), 'pale', T(0, y, .008), bevel=.004)
        p.tube([(-.36, .34, .01), (-.0, .45, 0), (.36, .34, .01)], .0025, 'cloth', n=5, col=lin('#6f6455')); p.sheet(.92, .64, 'mapsheet', T(0, .0, .008), nx=50, ny=36, bend=lambda u, v: (0, 0, .003 * math.sin(u * 6.3) + .004 * math.sin(v * 12.6)))
    # Small lights strung along the beam.
    for k in range(3):
        a, b = Vector((X0 + .2 + k * .78, H - .3, Z0 + .13)), Vector((X0 + .2 + (k + 1) * .78, H - .3, Z0 + .13)); pts = [a.lerp(b, i / 12) - Vector((0, .1 * math.sin(math.pi * i / 12), 0)) for i in range(13)]; p.tube(pts, .0022, 'cloth', n=4, col=lin('#5a5045')); [p.lathe([(0, 0), (.011, .008), (.012, .02), (.005, .032), (0, .034)], 'glow:#ffe0a0:7', T(*(q - Vector((0, .032, 0)))), n=10) for q in pts[1:-1:2]]
    # On the bookcase.
    by, bz = .966, Z0 + .22; tablelamp(p, T(-2.32, by, bz), 1.02, '#7c4a2c')
    p.lathe([(0, 0), (.07, 0), (.1, .05), (.108, .13), (.085, .21), (.05, .25), (.045, .28), (.058, .3), (.044, .3), (0, .26)], 'ceramic', T(-1.42, by, bz - .03), n=40, col=lin('#e6dac2'), wob=.003); sprigs(p, T(-1.42, by + .27, bz - .03), 13, .56, col='#64803f', spread=.6, seed=83)
    for x, z, q, h in ((-1.24, .07, .03, .12), (-1.6, .08, .034, .08)): p.lathe([(0, 0), (.05, 0), (.052, .008), (.02, .01), (0, .01)], 'ceramic', T(x, by, bz + z), n=24, col=lin('#a9532d')); p.lathe([(0, .008), (q, .008), (q, h), (q * .8, h - .006), (0, h - .01)], 'wax', T(x, by, bz + z), n=20)
    # Coffee table: a laptop, books with the headphones left on them, a mug, a sketchbook.
    with p.at(T(-1.42, .44, -.42) @ R('y', 86)):
        laptop(p, T(-.06, 0, .02) @ R('y', -34), PLATE + 'forest.webp'); mug(p, T(-.36, 0, -.2) @ R('y', 40), lin('#c98c6c'), .04, .085)
        y = pile(p, T(.4, 0, -.06) @ R('y', 84), ((.21, .28, .034, '#ebe3d2'), (.2, .26, .026, '#6f8796'), (.17, .23, .022, '#dcae58')), 3); headphones(p, T(.4, y + .012, -.05) @ R('y', 20) @ R('x', -84))
        p.lathe([(0, 0), (.045, 0), (.06, .03), (.058, .09), (.034, .13), (.026, .15), (.03, .165), (.02, .165), (0, .15)], 'ceramic', T(.24, 0, -.24), n=34, col=lin('#dfe3dc')); sprigs(p, T(.24, .14, -.24), 9, .4, col='#5f7a42', spread=.62, seed=7)
        with p.at(T(.3, .003, .23) @ R('y', -12)): p.sheet(.3, .2, PRINT + 'sketch.png', T(0, .008, 0) @ R('x', -90), nx=16, ny=1, bend=lambda u, v: (0, 0, .007 * abs(math.sin(u * TAU)))); p.box((.305, .006, .205), 'paper', bevel=.002); p.tube([(.05, .021, .06), (.16, .022, -.05)], .0036, 'oak', n=8)
    # Left side table by the window.
    with p.at(T(-3.42, .54, .9)): tablelamp(p, T(-.07, 0, -.05), 1.06, '#59693c'); pile(p, T(.12, 0, .06) @ R('y', 60), ((.15, .21, .028, '#c77a55'), (.14, .2, .024, '#ebe3d2')), 6)
    # Right side table: lamp, sprigs, the photograph (About).
    with p.at(T(2.62, .58, -.02)):
        tablelamp(p, T(.09, 0, -.13), 1.06, '#8a4a28'); p.lathe([(0, 0), (.032, 0), (.042, .03), (.036, .08), (.016, .1), (.018, .115), (0, .11)], 'ceramic', T(-.12, 0, -.06), n=28, col=lin('#ece3d2')); sprigs(p, T(-.12, .1, -.06), 4, .24, spread=.7, seed=11)
        frame(p, T(.1, .12, .15) @ R('y', -62) @ R('x', -10), .13, .17, 'img:public/media/headshot.jpg', mount=.014, edge=.012)
    place(p, T(1.27, 2.037, Z0 + .13) @ S(.42), 'potted_plant_01', cut=True, tris=16000, leaf=True, sway=.5, gain=1.25) if 0 else p.pot(T(1.27, 2.037, Z0 + .13), .06, .1); p.bush(T(1.27, 2.13, Z0 + .13), 20, .1, .05, col=(.16, .34, .1)); [p.trail((1.27 + r.uniform(-.06, .06), 2.13, Z0 + .2), r.uniform(.25, .8), leaf=.045) for _ in range(6)]
    p.pot(T(1.72, 1.637, Z0 + .12), .055, .09, col=lin('#c9b48a'), mat='ceramic'); p.bush(T(1.72, 1.72, Z0 + .12), 18, .1, .045); [p.trail((1.76 + r.uniform(-.05, .05), 1.72, Z0 + .2), r.uniform(.2, .5), leaf=.045) for _ in range(4)]
    # Plants: on the sill, in the corners, by the sofa.
    sy = WIN['y0'] + .004
    for z, n, s, k in ((-1.62, 'potted_plant_02', .44, dict(cut=True, tris=12000)),): place(p, T(X0 - .06, sy, z) @ R('y', z * 90) @ S(s), n, leaf=True, sway=.6, gain=1.3, **k)
    for z, c, h in ((-1.12, '#c98c6c', .1), (-.52, '#ece3d2', .12)): p.pot(T(X0 - .05, sy, z), .075, h, col=lin(c), mat='ceramic'); p.bush(T(X0 - .05, sy + h - .01, z), 22, .1, .034, col=(.24, .38, .2), stem=.07)
    place(p, T(-3.42, 0, Z0 + .5) @ R('y', 40) @ S(1.3), 'potted_plant_01', cut=True, tris=22000, leaf=True, sway=.7, gain=1.4)
    for x, z, n, k, s, pr in ((-3.3, 1.62, 'fern_02', '_b', 1.25, .2), (-.92, -2.3, 'calathea_orbifolia_01', '_a', .75, .11)): place(p, T(x, 0, z) @ S(pr / .135), 'planter_pot_clay', gain=1.15); p.lathe([(pr * .86, pr * 1.3), (0, pr * 1.36)], 'soil', T(x, 0, z), n=24); place(p, T(x, pr * 1.3, z) @ S(s), n, parts=[k], cut=True, leaf=True, sway=.8, gain=1.5)
    hanging(p, T(X0 + .34, H - .2, 1.22), .3, .13, 12, (.3, .95), 37)
    # Curtains.
    for (m, a, b, y0, y1, w, col) in ((left, -WIN['b'], -WIN['a'], .12, 2.5, .56, lin('#ecdab2')), (front, -FRONTWIN['b'], -FRONTWIN['a'], .7, 2.32, .36, lin('#ecdab2')), (right, SIDE['a'], SIDE['b'], .66, 2.46, .4, lin('#ecdab2'))):
        with p.at(m @ T(0, y1, .13)):
            p.tube([(a - .46, .035, 0), (b + .46, .035, 0)], .014, 'iron', n=10); [p.lathe([(0, 0), (.03, .015), (.034, .035), (.02, .055), (0, .062)], 'iron', T(x, .035, 0) @ R('z', -90 * s), n=14) for x, s in ((a - .46, -1), (b + .46, 1))]; [p.tube([(x, .035, 0), (x, .05, -.1)], .008, 'iron', n=6) for x in (a - .43, b + .43)]
            curtain(p, T(a - .42, 0, 0), y1 - y0, w * .82, 1, col, 1); curtain(p, T(b + .42, 0, 0), y1 - y0, w * .82, -1, col, 4)
    # Woven shades: a big one over the rug, a small one by the door.
    pendant(p, T(-.35, H - .66, -.62), .29, .3); pendant(p, T(1.0, H - .62, 4.75), .21, .24)
    # Ivy along the beams and the window, pots hung wherever the light reaches.
    garland(p, (X0 + .13, WIN['y1'] + .26, WIN['b'] + .5), (X0 + .13, WIN['y1'] + .26, WIN['a'] - .3), .03, 190, .066, 11, long=(.12, .62), out=(1, 0, 0), seed=11)
    garland(p, (ST['x0'] - .02, H - .32, .9), (ST['x0'] - .02, H - .32, -.75), .03, 96, .066, 7, long=(.12, .55), out=(-1, 0, 0), seed=17)
    hanging(p, T(-1.06, H - .18, .98), .24, .125, 14, (.15, .55), 23)
    place(p, T(1.7, 0, -.28) @ R('y', 70) @ S(.72), 'potted_plant_02', cut=True, tris=12000, leaf=True, sway=.5, gain=1.3)
    for x, y, z, q, h in ((2.12, .2, -.74, .06, .09), (2.12, .6, -1.36, .065, .1)): p.pot(T(x, y, z), q, h, col=lin('#b0683f')); p.bush(T(x, y + h, z), 20, .12, .05, col=(.2, .36, .13), stem=.06)
    # A cluster of candles on the hearth.
    for x, z, q, h in ((-.98, .3, .032, .15), (-.9, .37, .026, .1), (-1.03, .4, .024, .07)): p.lathe([(0, 0), (q, 0), (q, h), (q * .8, h - .006), (0, h - .01)], 'wax', T(x, .11, FRONT + z), n=20); p.lathe([(0, 0), (.005, .008), (.004, .02), (0, .034)], 'glow:#ffc060:12', T(x, .11 + h + .004, FRONT + z), n=8)
    # Up on the landing and the upper hall.
    place(p, T(3.62, ST['y'], Z0 + .32) @ S(.62), 'potted_plant_02', cut=True, tris=12000, leaf=True, sway=.5, gain=1.35); frame(p, T(2.32, 1.95, Z0 + .03), .32, .41, PRINT + 'pines.png', 'walnut', mount=.03, edge=.024); frame(p, T(3.46, 1.9, 0) @ T(X1 - 3.46 - .03, .5, -1.5) @ R('y', -90), .3, .38, PRINT + 'fern.png', 'walnut', mount=.03, edge=.024)
    # Round the entry and the right-hand wall.
    with p.at(wingside): frame(p, T(-5.45, 1.72, .03), .56, .32, PLATE + 'forest.webp', 'walnut', edge=.03); frame(p, T(-2.95, 1.7, .03), .28, .36, PRINT + 'mushrooms.png', 'walnut', mount=.03, edge=.022)
    with p.at(T(0, 0, WZ - .06) @ R('y', 180)):
        frame(p, T(3.0, 1.62, .03), .8, .45, PLATE + 'glade.webp', 'walnut', mount=.05, edge=.032); frame(p, T(2.2, 1.74, .03), .26, .335, PRINT + 'fern.png', 'walnut', mount=.03, edge=.022)
        p.box((1.5, .035, .3), 'pale', T(2.68, .43, .2), bevel=.008); [p.box((.035, .42, .28), 'pale', T(2.68 + q * .7, .21, .2), bevel=.006, axis=1) for q in (-1, 0, 1)]; p.box((1.42, .02, .28), 'pale', T(2.68, .07, .2), bevel=.004)
        p.shelf_books(2.02, 2.6, .082, .26, T(0, 0, .34), tall=(.2, .29), palette=SHELF); basket(p, T(3.03, .08, .2) @ S(1, 1, .8), .15, .24); crock(p, T(2.2, .448, .2), '#c98c6c', 1.15); pile(p, T(2.6, .448, .14), ((.2, .27, .03, '#c77a55'), (.18, .25, .026, '#ebe3d2')), 12)
        p.pot(T(3.2, .448, .2), .1, .16, col=lin('#ece3d2'), mat='ceramic'); p.bush(T(3.2, .6, .2), 30, .2, .07, col=(.2, .36, .16), stem=.16)
    with p.at(right): frame(p, T(1.72, 1.7, .03), .32, .41, PRINT + 'pines.png', 'walnut', mount=.03, edge=.024)
    p.pot(T(-1.12, 0, 5.8), .2, .32, col=lin('#7d8f84'), mat='ceramic'); place(p, T(-1.12, .28, 5.8), 'pachira_aquatica_01', parts=['bark_c', 'leaves_c'], leaf=True, tris=14000, sway=.8, gain=1.3)
    with p.at(front @ T(1.0, 0, .2)): stool(p, Matrix(), .22, .62); p.lathe([(0, 0), (.09, 0), (.13, .03), (.135, .05), (.12, .045), (0, .02)], 'ceramic', T(.08, .62, .04), n=30, col=lin('#d9a184')); p.lathe([(0, 0), (.045, 0), (.05, .12), (.028, .17), (.03, .19), (0, .18)], 'ceramic', T(-.08, .62, -.05), n=30, col=lin('#ece3d2')); sprigs(p, T(-.08, .8, -.05), 5, .34, spread=.5, seed=17)
    # A basket of spare blankets.
    basket(p, T(-2.5, 0, 1.0), .2, .24)
    for i, c in enumerate((OAT, BLUE, mixc(CREAM, (1, 1, 1), .3))): a = i * TAU / 3; p.lathe([(0, -.2), (.05, -.2), (.07, -.185), (.072, 0), (.07, .185), (.05, .2), (.03, .195), (.028, .18), (0, .18)], 'wool', T(-2.5 + math.cos(a) * .075, .25, 1.0 + math.sin(a) * .075) @ R('x', 9 * math.sin(a)) @ R('z', -9 * math.cos(a)), n=26, col=c, wob=.005)
    with p.at(T(1.45, 0, 5.95)): p.lathe([(0, .01), (.1, 0), (.115, .02), (.1, .2), (.12, .44), (.13, .46), (.11, .46), (.09, .2), (0, .05)], 'ceramic', n=30, col=lin('#dccfb6'), wob=.003); [p.tube([(x, .1, z), (x * 1.6, .78, z * 1.6), (x * 1.7 + .02, .86, z * 1.7), (x * 1.7 + .06, .84, z * 1.7)], lambda t: .008, 'walnut', n=8) for x, z in ((.03, .02), (-.04, .01))]
    return p.finish()

def gate():
    """The green door at the top of the stairs. It opens into the community room, so like the front door it is a piece of its own."""
    p = Part('Living gate', 193); p.tag = 2; w, h = .8, 1.98; hw = w / 2
    with p.at(T(2.4, UP, UZ + .16) @ R('y', 180)):
        plank_door(p, Matrix(), w, h)
        for y in (.34, 1.5): p.box((w - .08, .12, .026), 'greenwood', T(0, y, -.012), bevel=.008, wob=.003, cuts=4)
        p.beam((-hw + .07, .42, -.01), (hw - .07, 1.42, -.01), .11, .024, 'greenwood', up=(0, 0, 1), bevel=.007); p.lathe([(.02, 0), (.018, .02), (.013, .03), (.03, .048), (.032, .064), (0, .075)], 'brass', T(hw - .09, .98, 0) @ R('x', -90), n=22)
    return p.finish()

def leaf_door():
    """The front door's inner face. It turns on its left hinge, so it is a piece of its own and is tagged for the site to swing."""
    p = Part('Living door', 191); p.tag = 1; w, h = DOOR['w'], DOOR['h']; hw = w / 2; sp = h - hw; n = 7
    top = lambda x: sp + math.sqrt(max(0, hw * hw - x * x))
    with p.at(T(DOOR['x'], 0, Z1 + .17) @ R('y', 180)):
        for i in range(n):
            a, b = -hw + w * i / n + .002, -hw + w * (i + 1) / n - .002; pts = [(a, .012), (b, .012)] + [(b + (a - b) * k / 5, top((b + (a - b) * k / 5) * .985)) for k in range(6)]; p.poly(pts, .045, 'greenwood', bevel=.006, axis=1)
        for y in (.32, 1.62): p.box((w - .06, .13, .03), 'greenwood', T(0, y, .058), bevel=.01, wob=.003, cuts=5); p.tube([(hw - .02, y, .078), (0, y, .08), (-.2, y, .08)], .012, 'iron', n=6)
        p.beam((-hw + .08, .42, .055), (hw - .08, 1.54, .055), .12, .028, 'greenwood', up=(0, 0, 1), bevel=.008); p.lathe([(.022, 0), (.02, .02), (.014, .03), (.034, .05), (.036, .068), (0, .08)], 'brass', T(-hw + .1, 1.02, .045) @ R('x', 90), n=22); p.box((.1, .16, .04), 'iron', T(-hw + .11, 1.24, .06), bevel=.008)
    return p.finish()

_prev = kit.make
def make(name):
    k = None
    if name not in ('soot', 'ember', 'bark', 'logend', 'rings', 'chalk', 'lit', 'globe', 'wax', 'wax_red', 'gilt', 'drape', 'petal'): return _prev(name)
    k = N(name); g = k.g
    if name == 'petal': m = k.finish(k.mix(k.math('MULTIPLY', k.noise(g, 60, 3), .25), k.col, (1, .95, .85)), .7, spec=.1); t = k.n('ShaderNodeBsdfTranslucent'); k.put(t.inputs[0], k.col); x = k.n('ShaderNodeMixShader'); x.inputs[0].default_value = .35; k.link(k.b.outputs[0], x.inputs[1]); k.link(t.outputs[0], x.inputs[2]); k.link(x.outputs[0], k.out.inputs[0]); return m
    if name == 'soot': s = k.noise(g, 12, 6, .65); c = k.mix(k.ramp(s, [(.35, 0.0), (.7, 1.0)]), lin('#1c1512'), lin('#5b4034')); return k.finish(c, .95, s, .6, .01, spec=.08)
    if name == 'ember': s = k.noise(g, 40, 4, .7); k.link(k.ramp(s, [(.4, lin('#5a1408')), (.52, lin('#ff6a1a')), (.66, lin('#ffd070'))]), k.b.inputs['Emission Color']); k.b.inputs['Emission Strength'].default_value = 4; return k.finish(lin('#5a1408'), .9)
    if name == 'bark': s = k.noise(k.map(g, (26, 5, 26)), 1, 6, .7, .8); return k.finish(k.ramp(s, [(.36, lin('#2c1c13')), (.5, lin('#5f4330')), (.66, lin('#93765a'))]), .92, s, .9, .012, spec=.08)
    if name == 'logend': return k.finish(k.ramp(k.noise(g, 26, 4, .6), [(.35, lin('#a8743f')), (.55, lin('#d6a868')), (.7, lin('#e8c890'))]), .85, spec=.1)
    if name == 'rings': # the sawn face of the stump: rings about its middle, a crack or two
        q = k.world(); d = k.n('ShaderNodeSeparateXYZ'); k.link(k.map(g, (1, 1, 1)), d.inputs[0]); t = surfaces.tex(k, 'oak_veneer_01', k.map(q, (1.6,) * 3), True); w = k.noise(q, 3, 3, .5); z = k.noise(k.map(g, (1, 1, 1)), 34, 2, .4); return k.finish(k.mix(k.math('MULTIPLY', k.ramp(z, [(.42, 1.0), (.56, 0.0)]), .4), k.ramp(k.math('ADD', k.math('MULTIPLY', t, .6), k.math('MULTIPLY', w, .4)), [(.2, lin('#a8773f')), (.55, lin('#cda062')), (.85, lin('#e3c188'))]), lin('#8a5a2c')), .7, z, .3, .003, spec=.2)
    if name == 'lit': # lamplight glowing through linen, strongest low down
        t = surfaces.tex(k, 'rough_linen', k.map(k.world(), (3,) * 3), True); y = k.n('ShaderNodeSeparateXYZ'); k.link(g, y.inputs[0]); k.link(k.mix(k.math('MULTIPLY', t, .3, clamp=True), lin('#eda54e'), lin('#ffd48a')), k.b.inputs['Emission Color']); k.b.inputs['Emission Strength'].default_value = 1.05; return k.finish(lin('#d9b679'), .95, t, .4, .002, spec=.03)
    if name == 'globe': s = k.noise(g, 6, 3, .5); k.link(k.mix(s, lin('#ffe0ae'), lin('#fff4dc')), k.b.inputs['Emission Color']); k.b.inputs['Emission Strength'].default_value = 1.15; return k.finish(lin('#f3dcae'), .3, spec=.4)
    if name == 'wax': k.b.inputs['Emission Color'].default_value = (*lin('#ffb766'), 1); k.b.inputs['Emission Strength'].default_value = .14; return k.finish(lin('#f3e6c8'), .5, k.noise(g, 30, 3), .16, .002, sub=.8)
    if name == 'wax_red': return k.finish(lin('#a03a2c'), .38, k.noise(g, 60, 3), .4, .002, spec=.4, sub=.4)
    if name == 'gilt': s = k.noise(g, 22, 5, .65); d = k.dirt(.02); c = k.mix(k.ramp(s, [(.38, 0.0), (.66, .8)]), lin('#d2a04c'), lin('#7a5423')); c = k.mix(k.math('MULTIPLY', d, .9), c, lin('#3a240f')); return k.finish(c, .4, s, .5, .004, metal=.3, spec=.5)
    if name == 'drape': # linen the daylight comes through
        m = surfaces.weave(k, name, 'rough_linen', 1.5, k.col, .22, .5, .003); t = k.n('ShaderNodeBsdfTranslucent'); k.put(t.inputs[0], k.mix(.5, k.col, (1, .9, .68))); x = k.n('ShaderNodeMixShader'); x.inputs[0].default_value = .42; k.link(k.b.outputs[0], x.inputs[1]); k.link(t.outputs[0], x.inputs[2]); k.link(x.outputs[0], k.out.inputs[0]); return m
    return k.finish(lin('#f3e8cc'), .9, spec=.05)
kit.make = make

def lights():
    zc = (WIN['a'] + WIN['b']) / 2; light('SUN', (-7, 3.75, -1.5), (0, 0, 0), 38, '#ffcf86', .02)
    light('AREA', (X0 - .55, 1.75, zc), (-1, .7, zc + .5), 300, '#f1efcf', 2.5, 1.7); light('AREA', (X1 + .5, 1.7, 3.5), (0, .8, 3.0), 120, '#e9ecd2', 1.8, 1.4); light('AREA', (2.55, 1.6, Z1 + .5), (1.5, .8, 2), 80, '#ecedd6', 1.5, 1.2)
    light('AREA', (X1 + .4, 3.5, -.7), (2.6, 1.6, -1.4), 120, '#f7e9c4', 1.1, 1.3); light('AREA', (3.2, 2.7, Z0 - .4), (3.0, 1.2, 0), 80, '#eceed8', .9, 1.2)
    light('AREA', (.5, 1.3, Z1 + .4), (.2, .6, 0), 70, '#f0eccf', 1.0, 2.0)        # through the front door
    fz = FRONT - .1; light('POINT', (FX - .09, .42, fz), None, 42, '#ff8f3f', .1); light('POINT', (FX + .13, .34, fz + .05), None, 30, '#ff7f30', .08); light('AREA', (FX, .45, FRONT + .08), (FX, .22, 1), 46, '#ff9a4e', .85, .55)
    for x, y, z, e in ((-2.32, 1.38, Z0 + .22, 11), (-3.49, .98, .85, 12), (2.71, 1.04, -.15, 12)): light('POINT', (x, y + .02, z), None, e, '#ffb768', .07)
    light('POINT', (-.35, H - .56, -.62), None, 30, '#ffc27a', .06); light('POINT', (1.0, H - .54, 4.75), None, 24, '#ffc27a', .06); light('POINT', (2.4, TOP - .39, .3), None, 62, '#ffc988', .08); light('POINT', (2.14, UP + .92, -.12), None, 9, '#ffb768', .07); light('AREA', (UX - 1.3, UP + 1.3, UPDOOR['z']), (3.4, UP + .5, 1.2), 70, '#f6ead0', 1.2, 1.6)
    light('AREA', tuple(wingside @ Vector((-ARCH['z'], .9, -1.0))), (.6, .5, 3.6), 34, '#ffe0a6', 1.1, 1.9); light('POINT', (-.97, .36, FRONT + .36), None, 1.6, '#ffb050', .03)
    light('AREA', (.2, .25, .6), (.2, 3, .3), 14, '#ffdfb4', 5, 4)               # what the floor and rug give back to the ceiling
    light('AREA', (1.4, 2.3, 4.6), (.6, .4, .4), 26, '#ffe2b8', 2, 1)            # soft light from the entry behind you

def seal():
    p = Part('Seal'); p.box((11, .04, 12), 'black', T(0, -.08, 1.6), bevel=0); p.box((9, .04, 10), 'black', T(0, 5.4, 1.6), bevel=0)
    shut(p, back, X0 - .3, X1 + .3, 5.5, (LANDWIN['a'], LANDWIN['b'], LANDWIN['y0'], LANDWIN['y1'])); shut(p, left, -WZ - .3, -Z0 + .3, 5.5, (-WIN['b'], -WIN['a'], WIN['y0'], WIN['y1'])); shut(p, right, Z0 - .3, 1.2, 5.5, (STAIRWIN['a'], STAIRWIN['b'], STAIRWIN['y0'], STAIRWIN['y1'])); shut(p, right, 1.2, Z1 + .3, 5.5, (SIDE['a'], SIDE['b'], SIDE['y0'], SIDE['y1'])); shut(p, front, -X1 - .3, -1.2, 5.5, (-FRONTWIN['b'], -FRONTWIN['a'], FRONTWIN['y0'], FRONTWIN['y1'])); shut(p, front, -1.2, -WX + .3, 5.5, (-DOOR['x'] - .6, -DOOR['x'] + .6, 0, 2.2))
    p.box((3.4, 5.4, .05), 'black', T(-3.6, 2.7, WZ + .25), bevel=0); return p.finish()

VIEWS = dict(mantel=dict(at=(.12, 1.72, -.55), to=(.12, 1.58, -2.4), fov=46, turn=.22, near=.6), home=dict(at=(1.42, 1.78, 2.95), to=(-.24, .84, -1.9), fov=54, turn=.34, near=.75), door=dict(at=(.5, 1.6, 6.0), to=(.3, 1.2, -1), fov=60, turn=.12, near=.7), fire=dict(at=(-.1, 1.3, .3), to=(.12, 1.05, -2.6), fov=54, turn=.4, near=.75), sofa=dict(at=(.2, 1.4, .9), to=(-3.2, .8, -.8), fov=54, turn=.3, near=.75), books=dict(at=(-1.3, 1.5, -.3), to=(-1.75, 1.4, -2.8), fov=54, turn=.3, near=.8), stair=dict(at=(.4, 1.6, 1.6), to=(2.9, 1.6, -1.6), fov=58, turn=.3, near=.75), table=dict(at=(1.3, 1.45, .1), to=(2.7, .8, .15), fov=50, turn=.35, near=.8, weight=.8), arch=dict(at=(1.6, 1.6, 3.4), to=(-1.6, 1.3, 4.05), fov=60, turn=.35, near=.7), out=dict(at=(.6, 1.6, 2.0), to=(.6, 1.3, 6.2), fov=62, turn=.4, near=.75), nook=dict(at=(-1.1, 1.5, -1.5), to=(-2.75, 1.0, 2.3), fov=56, turn=.3, near=.7), board=dict(at=(1.3, 1.4, -1.2), to=(1.5, 1.3, -2.8), fov=48, turn=.3, near=.8, weight=.8))
VIEWS['under'] = dict(at=(2.1, 1.6, 3.1), to=(3.3, 1.25, .85), fov=58, turn=.3, near=.75, weight=.8)
for v in VIEWS.values(): v['box'] = (X0 + .3, .5, Z0 + .8, X1 - .3, H - .35, 6.15) if v['at'][0] > -1.4 and v['at'][2] > 2.2 else (X0 + .3, .5, Z0 + .8, X1 - .3, H - .35, 2.2)
VIEWS['home']['box'] = VIEWS['arch']['box'] = VIEWS['door']['box'] = VIEWS['out']['box'] = (WX + .3, .5, Z0 + .8, X1 - .3, H - .35, 6.15)
for n, a, b in (('foot', (2.42, 1.9, -.2), (2.7, 2.4, -2.6)), ('turn', (2.9, 2.62, -2.2), (3.5, 3.6, .4)), ('climb', (3.42, 3.3, -.9), (3.3, 4.2, 2.0)), ('top', (3.4, 4.5, .55), (2.6, 4.2, 2.0)), ('hall', (3.3, 4.55, 1.3), (1.7, 4.3, 1.35)), ('down', (2.1, 4.55, 1.4), (3.4, 3.7, -1.0))): VIEWS[n] = dict(at=a, to=b, fov=66, turn=.22, near=.9, weight=.8)
for i, (a, b) in enumerate((((1.6, 4.5, 1.42), (3.9, 4.25, .5)), ((3.3, 4.46, .7), (3.3, 3.1, -2.7)), ((3.41, 3.5, -.7), (2.9, 2.5, -2.9)), ((3.3, 2.9, -1.75), (2.0, 2.1, -2.7)), ((2.86, 2.62, -2.15), (.6, 1.6, -1.3)), ((2.44, 2.4, -1.55), (.1, 1.2, -.3)), ((2.42, 1.82, -.35), (-.5, 1.0, -.2)), ((2.2, 1.7, .75), (-.9, .9, -.6)), ((2.2, 1.7, .75), (2.5, 1.5, -1.9)), ((2.0, 1.72, 1.5), (-.7, .9, -1.0)), ((1.7, 1.75, 2.3), (-.5, .87, -1.5)))): VIEWS[f'step{i}'] = dict(at=a, to=b, fov=66, turn=.16, near=.94, weight=.6)   # the walk up and down (src/rooms/stairs.ts)
flat = lambda x0, z0, x1, z1, y=-.036: [(x0, y, z0), (x0, y, z1), (x1, y, z1), (x1, y, z0)]
BACKING = [flat(X0, Z0, X1, WZ), flat(WX, WZ, X1, Z1), [(FX - FW / 2 - .1, 1.2, Z0 - .05), (FX + FW / 2 + .1, 1.2, Z0 - .05), (FX + FW / 2 + .1, H + .06, Z0 - .05), (FX - FW / 2 - .1, H + .06, Z0 - .05)]]
_hole = lambda w: (w['a'] - .03, w['b'] + .03, w['y0'] - .03, w['y1'] + .03)
WALLS = [*behind('z', Z0 - .06, FX + FW / 2 + .1, X1 + .06, 0, 5.2, _hole(LANDWIN)), *behind('z', Z0 - .06, X0, FX - FW / 2 - .1, 0, H), *behind('x', X0 - .06, Z0, WZ, 0, H, _hole(WIN)),
         *behind('x', X1 + .06, Z0, 1.2, 0, 5.2, _hole(STAIRWIN)), *behind('x', X1 + .06, 1.2, WZ, H, 5.2), *behind('x', X1 + .06, 1.2, Z1, 0, H, _hole(SIDE)), *behind('z', WZ + .06, X0, WX - .06, 0, H), *behind('x', WX - .05, WZ, Z1, 0, H, (ARCH['z'] - ARCH['w'] / 2 - .12, ARCH['z'] + ARCH['w'] / 2 + .12, 0, ARCH['h'] + .12)),
         flat(ST['x0'], Z0, X1, ST['zl'], ST['y'] - .05)]
PARTS = dict(shell=shell, furniture=furniture, things=things, door=leaf_door, upstairs=upstairs, gate=gate, **{n: (lambda n=n: award(n, T(FX, 0, FRONT + .13))) for n in AWARDS})
NAMES = ['shell', 'timber', 'furniture', 'things', 'door', 'upstairs', 'gate', *AWARDS]
if __name__ == '__main__':
    import time; t = time.time(); args = sys.argv[sys.argv.index('--') + 1:]
    if args[0] == 'join': import bake; bake.join('living', NAMES, os.path.join(ROOT, 'assets/blender/rooms'), args[1], (*BACKING, *SOOT, *WALLS)); sys.exit()
    reset(); objs = []
    for n, make_part in PARTS.items(): made = make_part(); objs += made if isinstance(made, tuple) else [made]; print('MADE', n, f'{time.time() - t:.0f}s', flush=True)
    lights()
    if any(a in AWARDS or a == 'mantel' for a in args): light('AREA', (FX - .3, 2.25, FRONT + 1.2), (FX, 1.5, FRONT + .1), 9, '#ffe3b4', .5, .5) # a little more light on the awards themselves
    if args[0] != 'bake': outlook((X0 - 3.2, 1.9, -1.2), 11, 6.2, 'public/painted/plates/meadow.webp', 90); outlook((X1 + 3, 2.4, 1), 14, 7.9, 'public/painted/plates/meadow.webp', -90); outlook((3.2, 2.9, Z0 - 2.5), 8, 4.5, 'public/painted/plates/sky.webp', 0); outlook((2.5, 1.6, Z1 + 3), 8, 4.5, 'public/painted/plates/meadow.webp', 180)
    extra = seal()
    if args[0] == 'bake':
        import bake; draft = 'draft' in args; big = 1024 if draft else 4096; q = VIEWS['home']; camera(q['at'], q['to'], q['fov'], 1440, 900); names = NAMES; only = next((n for n in names if n in args), None)
        bake.room('living', {o: big // 4 if n in ('door', 'gate', *AWARDS) else big for n, o in zip(names, objs) if not only or n == only}, list(VIEWS.values()), os.path.join(ROOT, 'assets/blender/rooms'), args[1], samples=24 if draft else 48, extra=objs, only=only)
    else:
        for v in (args[2].split(',') if len(args) > 2 else ['home']): q = VIEWS[v]; full = v == 'home'; camera(q['at'], q['to'], q['fov'], *((1200, 750) if full else (800, 500))); look(f'{args[1]}/living-{v}.png', 48 if full else 24)
