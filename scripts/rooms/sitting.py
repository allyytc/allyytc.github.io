"""The sitting room and library, in the front wing on the ground floor: two steps down through the stone arch of the living room. Books to the ceiling, a round-topped window with a seat in it, an armchair and a ladder.
x, y and z are the house's own (src/cottage/plan.ts); this floor lies level with the garden, at y = -.34.
blender -b -P scripts/rooms/sitting.py -- look <folder> [views] | bake <folder> <piece> [draft] | join <folder>"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from kit import *
import kit
import living as c
import community as m
from art import arched
from living import frame, garland, hanging, pendant, pile, crock, tablelamp, sprigs, laptop, stump, throw, pillow, basket, mug, seat, rock, SHELF, PRINT, PLATE, CREAM, SAGE, OAT, BLUE, CLAY, OCHRE, ARCH, FONT
from study import window
from soft import stuff, place
F, H = -.34, 2.74
X0, X1, Z0, Z1 = -4.28, -1.9, 2.66, 6.72
NOOK = dict(z=4.05, w=1.02, y0=.34, spring=1.7)           # the round-topped window, straight across from the arch
FWIN = dict(a=-3.7, b=-2.4, y0=.72, y1=2.16)              # toward the path
back, left, right, front = T(0, 0, Z0), T(X0, 0, 0) @ R('y', 90), T(X1, 0, 0) @ R('y', -90), T(0, 0, Z1) @ R('y', 180)
D = .3                                                    # how deep the shelves are

def shell():
    p = Part('Sitting shell', 411); r = p.r; w = .19; z = Z0 - .02
    while z < Z1 + .04:
        x = X0 - r.uniform(0, 1.2)
        while x < X1:
            L = r.uniform(1.1, 2.2); a, b = max(x, X0 - .05), min(x + L, X1 + .05)
            if b - a > .05:
                p.box((b - a - .004, .03, w - .005), 'floor', T((a + b) / 2, F - .015 + r.uniform(-.0015, .0015), z + w / 2), bevel=.0035, axis=0)
                for xx in (a + .035, b - .035): [p.lathe([(.0045, .0005), (.004, .0015), (0, .0018)], 'iron', T(xx, F, z + w / 2 + s), n=6) for s in (-.055, .055)]
            x += L
        z += w
    m.wall(p, back, X0, X1, F, H, 31); top = H + .02
    # Left wall, open at the round-topped window.
    q, hw = NOOK, NOOK['w'] / 2; arc = lambda u: q['spring'] + math.sqrt(max(0, hw * hw - (u + q['z']) ** 2)); a, b = -q['z'] - hw, -q['z'] + hw
    m.wall(p, left, -Z1, a, F, top, 33); m.wall(p, left, b, -Z0, F, top, 33); m.wall(p, left, a, b, F, q['y0'], 33)
    for i in range(20): m.wall(p, left, a + (b - a) * i / 20, a + (b - a) * (i + 1) / 20, arc, top, 33)
    arched(p, left @ T(-q['z'], 0, 0), q['w'], q['y0'], q['spring'], .3, 3)
    # Front wall and its window.
    fa, fb = -FWIN['b'], -FWIN['a']; m.wall(p, front, -X1, fa, F, top, 35); m.wall(p, front, fb, -X0, F, top, 35); m.wall(p, front, fa, fb, F, FWIN['y0'], 35); m.wall(p, front, fa, fb, FWIN['y1'], top, 35); window(p, front, fa, fb, FWIN['y0'], FWIN['y1'], 4, 3)
    # Right wall with the back of the stone arch, and the steps down.
    az, aw, ah = ARCH['z'], ARCH['w'], ARCH['h']; hw = aw / 2; sp = ah - hw * .92; curve = lambda u: sp + .92 * math.sqrt(max(0, hw * hw - (u - az) ** 2))
    m.wall(p, right, Z0, az - hw, F, top, 37); m.wall(p, right, az + hw, Z1, F, top, 37)
    for i in range(20): m.wall(p, right, az - hw + aw * i / 20, az - hw + aw * (i + 1) / 20, curve, top, 37)
    with p.at(right @ T(az, 0, 0)):
        n = 17
        for i in range(n): t = (i + .5) / n * math.pi; rock(p, (.2, r.uniform(.17, .22), .12), T(math.cos(t) * hw * 1.14, sp + math.sin(t) * hw * 1.06, .01) @ R('z', math.degrees(t) - 90))
        for s in (-1, 1):
            y = F
            while y < sp: h = min(r.uniform(.15, .22), sp - y + .03); rock(p, (r.uniform(.17, .25), h, .12), T(s * (hw + .085), y + h / 2, .01) @ R('z', r.uniform(-3, 3))); y += h
        for rad, y, h in ((.42, -.1, .2), (.66, -.235, .21)): # two half-round steps of old oak
            pts = [(math.cos(math.pi * i / 26) * rad * 1.08, math.sin(math.pi * i / 26) * rad * .8) for i in range(27)]; p.poly(pts, .045, 'oak', T(0, y - .045 + (.0 if rad < .5 else 0), 0) @ R('x', 90) @ S(1, 1, -1), bevel=.01, axis=0)
            for (xa, za), (xb, zb) in zip(pts, pts[1:]): g = bmesh.new(); k = .97; g.faces.new([g.verts.new(v) for v in ((xb * k, y - .04, zb * k), (xa * k, y - .04, za * k), (xa * k, F, za * k), (xb * k, F, zb * k))]); p.add(g, 'walnut', None, axis=0)
    # Ceiling: boards on heavy beams.
    x = X0 - .02
    while x < X1 + .02: p.box((.168, .02, Z1 - Z0 + .1), 'pale', T(x + .085, H, (Z0 + Z1) / 2), bevel=.003, axis=2); x += .172
    for z in (3.28, 4.84, 5.62, 6.4): p.box((X1 - X0 + .1, .17, .16), 'beam', T((X0 + X1) / 2, H - .08, z), bevel=.022, wob=.016, cuts=9)
    p.box((.17, .19, Z1 - Z0), 'beam', T(X1 - .06, H - .09, (Z0 + Z1) / 2), bevel=.022, wob=.014, cuts=12, axis=2)
    for x, z in ((X1 - .05, Z1 - .05), (X0 + .05, Z1 - .05), (X1 - .05, az + hw + .32)): p.box((.13, H - F, .12), 'beam', T(x, (H + F) / 2, z), bevel=.018, wob=.012, cuts=10, axis=1)
    for a, b, M in ((az + hw + .4, Z1, right), (Z0 + D, az - hw - .24, right), (-X1, -X0, front)):
        n = max(1, round((b - a) / .15)); s = (b - a) / n
        for i in range(n): p.box((s - .004, .74, .018), 'oak', M @ T(a + s * (i + .5), F + .42, .012 + r.uniform(-.0015, .0015)), bevel=.005, axis=1)
        p.box((b - a, .045, .045), 'walnut', M @ T((a + b) / 2, F + .81, .022), bevel=.01); p.box((b - a, .11, .03), 'walnut', M @ T((a + b) / 2, F + .055, .02), bevel=.008)
    return p.finish()

def bookcase(p, M, a, b, bays, top=2.5, lower=.62, seed=1):
    """Shelves to the ceiling: cupboards below, books above, each its own."""
    r = random.Random(seed); d = D; w = b - a; y0 = F + lower
    with p.at(M):
        p.box((w, .07, d), 'walnut', T((a + b) / 2, F + .035, d / 2), bevel=.006); p.box((w, lower - .1, .02), 'oak', T((a + b) / 2, F + lower / 2, d - .03), bevel=0)
        p.box((w + .03, .045, d + .05), 'oak', T((a + b) / 2, y0, d / 2 + .02), bevel=.012, wob=.002, cuts=7); p.box((w, top - y0, .015), 'walnut', T((a + b) / 2, (top + y0) / 2, .012), bevel=0, axis=1)
        for i in range(bays + 1): p.box((.045, top - F, d), 'oak', T(a + .0225 + (w - .045) * i / bays, (top + F) / 2, d / 2), bevel=.007, axis=1)
        p.box((w + .05, .11, d + .06), 'oak', T((a + b) / 2, top, d / 2 + .02), bevel=.022, wob=.002, cuts=7); p.box((w + .02, .03, d + .03), 'walnut', T((a + b) / 2, top - .075, d / 2 + .01), bevel=.008)
        n = 5; step = (top - .08 - y0) / n
        for i in range(bays):
            u, v = a + .045 + (w - .045) * i / bays, a + (w - .045) * (i + 1) / bays; mid = (u + v) / 2
            for s in ((-1, 1) if v - u > .42 else (0,)): W = (v - u) / (2 if s else 1) - .012; p.box((W, lower - .16, .02), 'oak', T(mid + s * (v - u) / 4, F + .075 + (lower - .12) / 2, d - .008), bevel=.006); p.box((W - .11, lower - .27, .012), 'walnut', T(mid + s * (v - u) / 4, F + .075 + (lower - .12) / 2, d + .002), bevel=.006); p.lathe([(.007, 0), (.013, .012), (0, .02)], 'brass', T(mid + s * .045 + (0 if s else W * .38), F + lower * .55, d + .004) @ R('x', 90), n=12)
            for j in range(n):
                y = y0 + .012 + step * j + (.012 if not j else 0)
                if j: p.box((v - u + .01, .026, d - .02), 'oak', T(mid, y - .013, d / 2), bevel=.005)
                k = r.random(); fit = (step * .58, step * .84); books = lambda s, e: p.shelf_books(s + .004, e, y, d - .06, T(0, 0, d - .035), tall=fit, palette=SHELF, gap=.015)
                if k < .66 or v - u < .4: books(u, v - r.uniform(.0, .02))
                elif k < .74: e = u + (v - u) * .62; books(u, e); crock(p, T((e + v) / 2 + .02, y, d * .55), r.choice(('#e9dfcb', '#8f9a62', '#b0683f', '#7d8f84')), min(1, (v - e) / .17))
                elif k < .87: e = u + (v - u) * .56; books(u, e); pile(p, T((e + v) / 2 + .01, y, d * .55) @ R('y', 90 + r.uniform(-6, 6)), [(.15, .2, t, col) for t, col in ((.03, r.choice(('#59693c', '#a9532d'))), (.026, '#ebe3d2'), (.022, r.choice(('#c08c36', '#3c5440'))))], int(k * 1000))
                else: e = u + (v - u) * .6; books(u, e); q = min(.055, (v - e) * .36); p.pot(T((e + v) / 2 + .01, y, d * .6), q, q * 1.4, col=lin(r.choice(('#b0683f', '#ece3d2')))); p.bush(T((e + v) / 2 + .01, y + q * 1.4, d * .62), 20, .1, .042, col=(.18, .36, .11), stem=.05); [p.trail(((e + v) / 2 + r.uniform(-.03, .04), y + q * 1.3, d - .02), r.uniform(.18, .5), leaf=.044) for _ in range(5)]

def bench(p):
    """The seat in the round-topped window: a chest with a thick cushion and pillows."""
    z, w = NOOK['z'], NOOK['w'] + .34
    with p.at(left @ T(-z, F, 0)):
        p.box((w, .46, .44), 'oak', T(0, .26, .22), bevel=.008); [p.box((w / 2 - .1, .3, .016), 'walnut', T(s * w / 4, .25, .446), bevel=.007) for s in (-1, 1)]; p.box((w + .02, .05, .5), 'oak', T(0, .5, .25), bevel=.012, wob=.003, cuts=6); [p.lathe([(.008, 0), (.016, .012), (0, .02)], 'brass', T(s * .1, .34, .455) @ R('x', 90), n=14) for s in (-1, 1)]
        stuff(p, T(0, .585, .25), (w - .05, .13, .47), 'cloth', SAGE, box=.07, press=9, grow=.03, n=54, seed=401); pillow(p, T(-w / 2 + .2, .82, .17) @ R('y', 40) @ R('x', 70), .42, 'cloth', 402, OCHRE); pillow(p, T(w / 2 - .2, .82, .18) @ R('y', -38) @ R('x', 68), .42, 'cloth', 403, CLAY); pillow(p, T(w / 2 - .36, .77, .27) @ R('y', -20) @ R('x', 62), .32, 'print:stripe', 404)
        pile(p, T(-.02, .655, .28) @ R('y', 24), ((.16, .22, .028, '#3c5440'), (.15, .2, .024, '#ebe3d2')), 405)

def tome(p, M, title, col, w=.25, h=.34, t=.06):
    """A big cloth-bound book with its name on the cover in gilt."""
    with p.at(M):
        p.box((w - .008, h - .014, t - .014), 'pages', T(.004, h / 2, 0), bevel=.002, col=(.88, .82, .68))
        for s in (-1, 1): p.box((w, h, .007), 'cloth', T(0, h / 2, s * (t / 2 - .003)), bevel=.002, col=lin(col))
        p.box((.012, h, t), 'cloth', T(-w / 2, h / 2, 0), bevel=.004, col=lin(col)); z = t / 2 + .0012
        for x0, x1, y0, y1 in ((-.105, .105, .025, .028), (-.105, .105, .312, .315), (-.105, -.102, .025, .315), (.102, .105, .025, .315)): p.box((x1 - x0, y1 - y0, .0014), 'gilt', T((x0 + x1) / 2, (y0 + y1) / 2, z), bevel=0)
        p.words(title, .044 if len(title) > 7 else .056, 'gilt', T(0, .205, z), font=FONT, depth=.0014)
        for k in range(5): # a small spray of leaves under the name
            for s in (-1, 1): b = bmesh.new(); y = .075 + k * .016; a = math.radians(38); d = Vector((s * math.cos(a), math.sin(a), 0)); q = Vector((-d.y, d.x, 0)); o = Vector((0, y, z + .0008)); b.faces.new([b.verts.new(o + d * .034 * u + q * .0055 * g) for u, g in ((0, 0), (.5, -1), (1, 0), (.5, 1))][::s]); p.add(b, 'gilt', None)
        p.box((.002, .1, .0014), 'gilt', T(0, .11, z), bevel=0); p.sheet(.014, .1, 'cloth', T(.05, -.01 + .05, t / 2 - .02), nx=2, ny=4, col=lin('#c9a254'))

TABLE = (-3.42, 5.12)
def furniture():
    p = Part('Sitting furniture', 423); r = p.r; z, hw = NOOK['z'], NOOK['w'] / 2 + .19
    bookcase(p, back, X0 + .02, X1 - .02, 4, seed=5); bookcase(p, left, -z + hw, -Z0 - D - .0, 1, seed=8); bookcase(p, left, -5.96, -z - hw, 2, seed=13); bench(p)
    # The rail and the ladder that runs on it.
    with p.at(back):
        p.tube([(X0 + D + .05, 2.2, D + .05), (X1 - .1, 2.2, D + .05)], .011, 'brass', n=10); [p.tube([(x, 2.2, D - .01), (x, 2.2, D + .05)], .008, 'brass', n=8) for x in (-3.8, -3.1, -2.5, -2.05)]
        A, B = Vector((-3.66, F, D + .52)), Vector((-3.66, 2.24, D + .07))
        for s in (-1, 1): o = Vector((s * .19, 0, 0)); p.beam(A + o, B + o, .034, .06, 'oak', up=(0, 0, 1), bevel=.007); p.lathe([(0, -.012), (.03, -.012), (.03, .012), (0, .012)], 'brass', T(*(A + o + Vector((0, .03, 0)))) @ R('z', 90), n=18)
        for i in range(9): q = A.lerp(B, .08 + i * .1); p.box((.36, .026, .07), 'oak', T(*q), bevel=.006)
    chair = T(-2.7, F, 3.46) @ R('y', 4) @ S(.84); seat(p, chair, 1.0, 'fleece', mixc(CREAM, OAT, .3), 1, depth=.92, back=.96, seed=411); pillow(p, chair @ T(.05, .74, -.02) @ R('x', 68), .42, 'cloth', 421, CLAY)
    # A round table for the two big books, and a low one by the chair.
    with p.at(T(TABLE[0], F, TABLE[1])): p.lathe([(0, .62), (.37, .62), (.385, .632), (.385, .655), (.37, .668), (0, .668)], 'oak', n=64); p.lathe([(0, .0), (.2, .0), (.2, .025), (.06, .06), (.036, .12), (.044, .3), (.03, .42), (.07, .6), (.1, .62), (0, .62)], 'walnut', n=36)
    stump(p, T(-3.3, F, 3.2), .15, .4)
    # A long seat under the front window.
    with p.at(T((X0 + X1) / 2, F, Z1 - .27)):
        w = X1 - X0 - .24; p.box((w, .3, .46), 'oak', T(0, .2, 0), bevel=.008); p.box((w + .02, .045, .52), 'oak', T(0, .37, -.01), bevel=.011, wob=.003, cuts=8); [p.box((w / 3 - .06, .2, .014), 'walnut', T((i - 1) * w / 3, .2, -.236), bevel=.006) for i in range(3)]
        stuff(p, T(0, .455, -.01), (w - .04, .14, .5), 'cloth', mixc(OAT, CREAM, .4), box=.07, press=9, grow=.03, n=60, seed=431)
        for x, a, s, mat, col, k in ((-.86, 32, .44, 'cloth', CLAY, 432), (.9, -30, .44, 'cloth', OCHRE, 434), (.56, -8, .36, 'print:stripe', (1, 1, 1), 435)): pillow(p, T(x, .72, .08) @ R('y', 180 + a) @ R('x', 66), s, mat, k, col)
    # A thick plain rug, moss with a cream edge.
    cx, cz = -3.04, 4.72
    for k in range(27): q = k / 26; a, b = .06 + q * .78, .05 + q * .98; p.tube([(cx + math.cos(t) * a, F + .014 + .0025 * math.sin(t * 9 + k), cz + math.sin(t) * b) for t in [i / 84 * TAU for i in range(84)]], .0225, 'wool', n=6, col=lin('#e2d3ad' if k in (24, 22) else '#6f7c4c' if k % 5 else '#7d8a58'), closed=True)
    return p.finish()

def details():
    p = Part('Sitting details', 431); r = p.r
    # The two books that open: her experience and her skills, propped where they are seen first.
    with p.at(T(TABLE[0], F + .668, TABLE[1])):
        for x, zz, a, title, col in ((-.13, .12, 46, 'Experience', '#3f5941'), (.1, -.13, 60, 'Skills', '#8a3d26')):
            with p.at(T(x, 0, zz) @ R('y', a)): tome(p, T(0, .012, 0) @ R('x', -13), title, col); p.box((.2, .014, .11), 'walnut', T(0, .007, -.02), bevel=.003); p.box((.2, .03, .012), 'walnut', T(0, .02, .04), bevel=.003); p.beam((0, .01, -.09), (0, .2, -.075), .03, .012, 'walnut', up=(0, 0, 1), bevel=.002)
        mug(p, T(.26, 0, .1), lin('#c98c6c'), .036, .075); p.pot(T(-.2, 0, -.14), .05, .07, col=lin('#ece3d2')); p.bush(T(-.2, .07, -.14), 22, .1, .04, col=(.2, .38, .13), stem=.05)
    # By the chair: a lamp for reading, a cup, the book that was being read.
    tablelamp(p, T(-3.3, F + .405, 3.2), .84, '#59693c')
    pile(p, T(-2.05, F, 2.99 + .22) @ R('y', 12), ((.22, .3, .036, '#59693c'), (.2, .27, .03, '#a9532d'), (.2, .26, .03, '#ebe3d2'), (.18, .24, .026, '#c08c36')), 441)
    # A lantern over the middle, pictures of the woods, lights along the shelves.
    pendant(p, T(-3.05, 1.98, 4.84), .24, .26); p.tube([(-3.05, 2.24, 4.84), (-3.05, H - .16, 4.84)], .004, 'cloth', n=5, col=lin('#4a3a2a'))
    with p.at(right): frame(p, T(5.62, 1.42, .03), .66, .37, PLATE + 'forest.webp', 'walnut', mount=.045, edge=.032); frame(p, T(5.42, .92, .03), .24, .31, PRINT + 'fern.png', 'walnut', mount=.03, edge=.024)
    m.lights_on(p, (X0 + D + .08, 2.38, Z0 + D + .1), (X1 - .1, 2.38, Z0 + D + .1), 13, .08)
    # Green everywhere the light reaches.
    for x, q, col in ((-3.9, .09, '#b0683f'), (-3.05, .08, '#8f9a62')): p.pot(T(x, 2.555, Z0 + .17), q * .8, q, col=lin(col)); [p.trail((x + r.uniform(-.1, .1), 2.63, Z0 + D + .02), r.uniform(.25, .85), leaf=.055) for _ in range(10)]
    z, hw = NOOK['z'], NOOK['w'] / 2; garland(p, (X0 + .08, NOOK['spring'] + .2, z - hw - .06), (X0 + .08, NOOK['spring'] + hw + .1, z), -.05, 70, .06, 6, long=(.12, .5), out=(1, 0, 0), seed=461); garland(p, (X0 + .08, NOOK['spring'] + hw + .1, z), (X0 + .08, NOOK['spring'] + .2, z + hw + .06), -.05, 70, .06, 7, long=(.12, .6), out=(1, 0, 0), seed=463)
    for zz, q, col in ((z - .36, .055, '#b0683f'), (z + .35, .06, '#ece3d2')): p.pot(T(X0 - .12, NOOK['y0'] + .01, zz), q, q * 1.4, col=lin(col)); p.bush(T(X0 - .12, NOOK['y0'] + q * 1.4, zz), 24, .12, .046, col=(.2, .4, .13), stem=.06)
    for x, q, col in ((-3.5, .06, '#b0683f'), (-3.1, .065, '#8f9a62'), (-2.62, .06, '#ece3d2')): p.pot(T(x, FWIN['y0'] + .01, Z1 + .06), q, q * 1.4, col=lin(col)); p.bush(T(x, FWIN['y0'] + q * 1.4, Z1 + .06), 26, .13, .05, col=(.2, .39, .13), stem=.06)
    garland(p, (FWIN['a'] - .1, FWIN['y1'] + .14, Z1 - .08), (FWIN['b'] + .1, FWIN['y1'] + .14, Z1 - .08), .05, 90, .055, 9, long=(.1, .45), out=(0, 0, -1), seed=467)
    place(p, T(-3.98, F, 6.08) @ S(.6), 'potted_plant_02', cut=True, tris=11000, leaf=True, sway=.5, gain=1.35); hanging(p, T(X1 - .34, H - .16, 5.3), .22, .12, 13, (.25, .8), 471)
    return p.finish()

def lights():
    light('SUN', (-6.2, 4.3, -.9), (0, 0, 0), 34, '#ffd08a', .02)
    light('AREA', (X0 - .55, 1.35, NOOK['z']), (-2.6, .3, NOOK['z'] + .2), 150, '#f0eecf', 1.0, 1.9); light('AREA', ((FWIN['a'] + FWIN['b']) / 2, 1.5, Z1 + .5), (-3, .2, 4.4), 150, '#e9ecd8', 1.4, 1.4)
    light('POINT', (-3.05, 2.04, 4.84), None, 22, '#ffc27a', .06); light('POINT', (-3.3, F + .81, 3.2), None, 12, '#ffb768', .06)
    for x in (-3.8, -3.2, -2.6, -2.1): light('POINT', (x, 2.28, Z0 + D + .22), None, 3.4, '#ffcf8c', .05)
    light('AREA', (X1 + .5, 1.2, ARCH['z']), (-3.4, .2, 4.6), 30, '#ffd49a', 1.2, 1.9); light('AREA', (-3.05, F + .3, 4.6), (-3.05, 3, 4.6), 14, '#ffdfb4', 1.6, 3); light('AREA', (-2.3, 2.2, 6.0), (-3.6, .4, 4.2), 22, '#ffe2ba', .9, .9)

def seal():
    p = Part('Seal'); p.box((4, .04, 6), 'black', T(-3.1, F - .07, 4.7), bevel=0); p.box((4, .04, 6), 'black', T(-3.1, H + .06, 4.7), bevel=0); p.box((4, 4, .04), 'black', T(-3.1, 1, Z0 - .08), bevel=0); return p.finish()

HOME = ((-2.28, 1.42, 5.92), (-3.46, .78, 3.7))
VIEWS = dict(home=dict(at=HOME[0], to=HOME[1], fov=64, turn=.24, near=.8), tall=dict(at=(-2.4, 1.42, 6.05), to=(-3.3, .92, 3.7), fov=76, turn=.2, near=.8), books=dict(at=(-2.8, 1.12, 5.96), to=(TABLE[0] + .02, .5, TABLE[1]), fov=46, turn=.2, near=.85), front=dict(at=(-2.6, 1.32, 3.75), to=(-3.1, .85, 6.6), fov=62, turn=.3, near=.8, weight=.8), arch=dict(at=(.6, 1.6, 3.9), to=(-3.2, .95, 4.1), fov=56, turn=.3, near=.6, weight=.8), door=dict(at=(-.4, 1.6, 3.3), to=(-3.2, .95, 4.3), fov=60, turn=.3, near=.8, weight=.7))
for k, v in VIEWS.items():
    if k not in ('arch', 'door'): v['box'] = (X0 + .75, .5, Z0 + .95, X1 - .2, 1.75, 6.15)
WALK = (((-.6, 1.62, 4.05), (-3.4, 1.05, 4.1)), ((-1.7, 1.52, 4.05), (-3.8, .95, 4.2)), ((-2.35, 1.34, 4.45), (-4.0, .9, 4.0)), ((-2.35, 1.36, 5.2), (-3.9, .85, 3.9)), ((-2.5, 1.36, 4.7), (-1.6, 1.3, 4.0)), ((-2.2, 1.42, 4.15), (-.2, 1.3, 3.7)))   # in and out again (src/rooms/stairs.ts)
for i, (a, b) in enumerate(WALK): VIEWS[f'step{i}'] = dict(at=a, to=b, fov=66, turn=.18, near=.92, weight=.7)
BACKING = [[(X0 - .1, F - .04, Z0 - .1), (X0 - .1, F - .04, Z1 + .1), (X1 + .1, F - .04, Z1 + .1), (X1 + .1, F - .04, Z0 - .1)]]
BACKING += [[(X0 - .1, H + .04, Z0 - .1), (X0 - .1, H + .04, Z1 + .1), (X1 + .1, H + .04, Z1 + .1), (X1 + .1, H + .04, Z0 - .1)]]
PARTS = dict(shell=shell, furniture=furniture, details=details)
if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:]; blends = os.path.join(ROOT, 'assets/blender/rooms')
    if args[0] == 'join': import bake; bake.join('sitting', list(PARTS), blends, args[1], BACKING); sys.exit()
    reset(); objs = [f() for f in PARTS.values()]; lights(); dark = seal(); print('TRIS', [(o.name, sum(len(f.vertices) - 2 for f in o.data.polygons)) for o in objs], flush=True)
    if args[0] == 'bake':
        import bake; draft = 'draft' in args; big = 1024 if draft else 4096; camera(*HOME, 64, 1440, 900); only = next(n for n in PARTS if n in args)
        bake.room('sitting', {o: big for n, o in zip(PARTS, objs) if n == only}, list(VIEWS.values()), blends, args[1], samples=24 if draft else 64, extra=objs + [dark], only=only)
    else:
        outlook((X0 - 3, 1.6, 4), 10, 5.6, 'public/painted/plates/meadow.webp', 90); outlook((-3, 1.4, Z1 + 3.2), 9, 5.06, 'public/painted/plates/glade.webp', 180); views = {k: (v['at'], v['to'], v['fov']) for k, v in VIEWS.items()}
        for n in (args[2].split(',') if len(args) > 2 else ['home']): camera(*views[n], *((1200, 750) if n == 'home' else (430, 800) if n == 'tall' else (800, 500))); look(f'{args[1]}/sitting-{n}.png', 40 if n == 'home' else 24)
