"""The art room, upstairs in the front wing: a small tall studio under the gable, through the red door of the community room. A big arched window, an easel, and a wall of colour in jars.
x and z are the house's own; its floor is y = 0 here and the site stands it 3 m up (src/rooms/place.ts).
blender -b -P scripts/rooms/art.py -- look <folder> [views] | bake <folder> <piece> [draft] | join <folder>"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from kit import *
import kit
import living as c
import community as m
from living import opening, frame, garland, hanging, pendant, pile, crock, tablelamp, sprigs, stump, throw, basket, mug, SHELF, PRINT, PLATE, CREAM, SAGE, OAT, BLUE, CLAY, OCHRE
from study import jar, pencil, can
from soft import stuff, place
X0, X1, Z0, Z1 = -4.28, -1.52, 2.42, 6.7
DOOR = m.ART                                              # from the community room
PITCH, TOP = .95, 3.505                                   # the main roof comes down over the back half
XR, HW, EAVE, PEAK = -2.9, 1.39, 1.12, 3.1                # and the wing's own gable stands over the rest
main = lambda z: TOP - (z - 2.4) * PITCH; zat = lambda y: 2.4 + (TOP - y) / PITCH
over = lambda d: EAVE + (HW - abs(d)) * (PEAK - EAVE) / HW
WIN = dict(x=-2.9, w=1.24, y0=.8, spring=1.72)            # the arched window: its top is a half circle
arc = lambda d: WIN['spring'] + math.sqrt(max(0, (WIN['w'] / 2) ** 2 - d * d))
back, left, right, front = T(0, 0, Z0), T(X0, 0, 0) @ R('y', 90), T(X1, 0, 0) @ R('y', -90), T(0, 0, Z1) @ R('y', 180)
MID = Vector((-2.9, 1.1, 4.6))
PAINTS = ['#b5452c', '#d2703a', '#e0a23c', '#e8cd74', '#a9b35c', '#5f7d43', '#2f5d4c', '#4f8a8a', '#3f6b8f', '#4a4f86', '#8a5a86', '#c67f86', '#efe3c8', '#7a4a2c', '#3a302a']

def facet(p, pts, mat, axis=0):
    q = [Vector(v) for v in pts]; n = (q[1] - q[0]).cross(q[2] - q[0]); mid = sum(q, Vector()) / len(q)
    if n.dot(MID - mid) < 0: q = q[::-1]
    b = bmesh.new(); b.faces.new([b.verts.new(v) for v in q]); p.add(b, mat, None, axis=axis)

def shell():
    p = Part('Art shell', 311); r = p.r; w = .19; x = X0 - .02
    while x < X1 + .04: # boards run toward the window
        z = Z0 - r.uniform(0, 1.2)
        while z < Z1:
            L = r.uniform(1.2, 2.4); a, b = max(z, Z0 - .05), min(z + L, Z1 + .05)
            if b - a > .05:
                p.box((w - .005, .03, b - a - .004), 'floor', T(x + w / 2, -.015 + r.uniform(-.0015, .0015), (a + b) / 2), bevel=.0035, axis=2)
                for zz in (a + .035, b - .035): [p.lathe([(.0045, .0005), (.004, .0015), (0, .0018)], 'iron', T(x + w / 2 + s, 0, zz), n=6) for s in (-.055, .055)]
            z += L
        x += w
    e0, e1 = DOOR['z'] - DOOR['w'] / 2, DOOR['z'] + DOOR['w'] / 2; side = lambda z: max(main(z), EAVE) + .03
    m.wall(p, back, X0, X1, 0, lambda x: max(main(Z0), over(x - XR)) + .03, 21)
    m.wall(p, left, -Z1, -Z0, 0, lambda u: side(-u), 23)
    m.wall(p, right, Z0, e0, 0, side, 25); m.wall(p, right, e0, e1, DOOR['h'] + .06, side, 25); m.wall(p, right, e1, Z1, 0, side, 25); opening(p, right @ T(DOOR['z'], 0, 0), DOOR['w'], DOOR['h'], .05, 'walnut')
    # The gable end, open where the big window is.
    top = lambda u: over(-u - XR) + .03; a, b = -WIN['x'] - WIN['w'] / 2, -WIN['x'] + WIN['w'] / 2
    m.wall(p, front, -X1, a, 0, top, 27); m.wall(p, front, b, -X0, 0, top, 27); m.wall(p, front, a, b, 0, WIN['y0'], 27)
    n = 24
    for i in range(n): u, v = a + (b - a) * i / n, a + (b - a) * (i + 1) / n; m.wall(p, front, u, v, lambda q: arc(q + WIN['x']), top, 27)
    window(p)
    # Boards up the main slope, to where the gable cuts across it, then along the gable.
    k = 24; edges = [XR - HW + 2 * HW * i / k for i in range(k + 1)]
    for a, b in zip(edges, edges[1:]):
        za, zb = zat(over(a + .003 - XR)), zat(over(b - .003 - XR)); a += .003; b -= .003; n = 5; g = bmesh.new()
        rows = [(g.verts.new((a, main(u), u)), g.verts.new((b, main(v), v))) for u, v in ((Z0 - .02 + (za - Z0 + .02) * i / n, Z0 - .02 + (zb - Z0 + .02) * i / n) for i in range(n + 1))]; [g.faces.new((s[0], s[1], t[1], t[0])) for s, t in zip(rows, rows[1:])]; p.add(g, 'pale', None, axis=2)
    n = 11
    for s in (-1, 1):
        for i in range(n): u, v = HW * i / n + .003, HW * (i + 1) / n - .003; facet(p, [(XR + s * u, over(u), zat(over(u)) - .02), (XR + s * v, over(v), zat(over(v)) - .02), (XR + s * v, over(v), Z1), (XR + s * u, over(u), Z1)], 'pale', 2)
    # Roof timbers: the ridge, the two valleys, pairs of rafters with a collar between them.
    zr = zat(PEAK); p.box((.13, .17, Z1 - zr), 'beam', T(XR, PEAK - .07, (Z1 + zr) / 2), bevel=.02, wob=.012, cuts=10, axis=2)
    for s in (-1, 1):
        p.beam((XR + s * (HW - .02), EAVE - .02, zat(EAVE - .02)), (XR, PEAK - .06, zr + .02), .14, .13, 'beam', bevel=.02, wob=.01, cuts=9)
        for z in (5.02, 5.86, Z1 - .06): p.beam((XR + s * (HW - .01), EAVE - .05, z), (XR, PEAK - .06, z), .1, .12, 'beam', up=(0, 0, 1), bevel=.016, wob=.009, cuts=7)
        p.box((.1, .13, Z1 - zat(EAVE) + .1), 'beam', T(XR + s * (HW - .05), EAVE - .02, (Z1 + zat(EAVE)) / 2), bevel=.016, wob=.008, cuts=8, axis=2)
        for x in (XR + s * (HW - .06), XR + s * .62): p.beam((x, main(Z0) - .05, Z0), (x, main(zat(over(x - XR))) - .05, zat(over(x - XR))), .1, .12, 'beam', bevel=.016, wob=.009, cuts=7)
    for z in (5.02, 5.86): d = HW * (PEAK - 2.42) / (PEAK - EAVE); p.box((2 * d + .1, .12, .1), 'beam', T(XR, 2.42, z), bevel=.016, wob=.01, cuts=8)
    for x in (X0 + .05, X1 - .05): p.box((.13, main(Z0), .1), 'beam', T(x, main(Z0) / 2, Z0 + .03), bevel=.016, wob=.01, cuts=9)
    p.box((X1 - X0, .15, .1), 'beam', T((X0 + X1) / 2, 2.34, Z0 + .03), bevel=.016, wob=.01, cuts=9)
    # Boards to sitting height, painted sage here, with a rail.
    for a, b, q in ((X0, X1, back), (-Z1, -Z0, left), (Z0, e0 - .09, right), (e1 + .09, Z1, right), (-X1, -X0, front)):
        if b - a < .06: continue
        n = max(1, round((b - a) / .15)); s = (b - a) / n
        for i in range(n): p.box((s - .004, .62, .018), 'sagewood', q @ T(a + s * (i + .5), .35, .012 + r.uniform(-.0015, .0015)), bevel=.005, axis=1)
        p.box((b - a, .04, .045), 'oak', q @ T((a + b) / 2, .68, .022), bevel=.01); p.box((b - a, .11, .03), 'oak', q @ T((a + b) / 2, .055, .02), bevel=.008)
    return p.finish()

def window(p): arched(p, front @ T(-WIN['x'], 0, 0), WIN['w'], WIN['y0'], WIN['spring'])
def arched(p, M, w, y0, sp, d=.2, rows=2, wood='creamwood'):
    """A tall window with a half-round top: a deep plastered reveal, an oak casing and fine glazing bars."""
    hw = w / 2; n = 24; pts = [(math.cos(math.pi * i / n) * hw, sp + math.sin(math.pi * i / n) * hw) for i in range(n + 1)]; arc = lambda x: sp + math.sqrt(max(0, hw * hw - x * x))
    with p.at(M):
        for (xa, ya), (xb, yb) in zip(pts, pts[1:]):
            g = bmesh.new(); g.faces.new([g.verts.new(q) for q in ((xa, ya, 0), (xb, yb, 0), (xb, yb, -d), (xa, ya, -d))]); p.add(g, 'plaster', None, smooth=True); o = Vector(((xa + xb) / 2, (ya + yb) / 2 - sp, 0))
            for z, k, t, W in ((.012, 1.075, .035, .1), (-d + .035, .96, .045, .05)): A, B = Vector((xa * k, sp + (ya - sp) * k, z)), Vector((xb * k, sp + (yb - sp) * k, z)); p.beam(A, B + (B - A) * .05, W, t, 'oak' if z > 0 else wood, up=(0, 0, 1), bevel=.006)
        for s in (-1, 1): p.sheet(d, sp - y0, 'plaster', T(s * hw, (sp + y0) / 2, -d / 2) @ R('y', -90 * s), nx=1, ny=4); p.box((.1, sp - y0 + .04, .035), 'oak', T(s * (hw + .047), (sp + y0) / 2, .012), bevel=.008, axis=1); p.box((.05, sp - y0, .045), wood, T(s * (hw - .025), (sp + y0) / 2, -d + .035), bevel=.006, axis=1)
        z = -d + .035; p.box((w + .3, .05, d + .22), 'oak', T(0, y0 - .02, -d / 2 + .1), bevel=.012, wob=.003, cuts=6); p.box((w, .05, .045), wood, T(0, y0 + .025, z), bevel=.006)
        for x in (-w / 4, 0, w / 4): h = arc(x) - y0; p.box((.03 if x else .05, h, .036), wood, T(x, y0 + h / 2, z), bevel=.005, axis=1)
        for y in [y0 + (sp - y0) * (i + 1) / (rows + 1) for i in range(rows)] + [sp, sp + hw * .53]: q = math.sqrt(max(0, hw * hw - max(0, y - sp) ** 2)); p.box((2 * q, .026 if y != sp else .04, .034), wood, T(0, y, z), bevel=.005)

def easel(p, M):
    """An oak easel holding a big canvas, still half painted."""
    with p.at(M):
        lean = R('x', -9)
        with p.at(lean):
            for s in (-1, 1): p.beam((s * .3, 0, .0), (s * .13, 1.86, .0), .045, .03, 'oak', up=(0, 0, 1), bevel=.006)
            p.box((.62, .045, .03), 'oak', T(0, .34, .0), bevel=.006); p.box((.36, .045, .03), 'oak', T(0, 1.5, .0), bevel=.006); p.box((.74, .035, .1), 'oak', T(0, .62, .045), bevel=.008); p.box((.74, .03, .014), 'oak', T(0, .645, .09), bevel=.004); p.box((.05, 1.5, .026), 'walnut', T(0, 1.12, -.012), bevel=.005, axis=1); p.box((.13, .05, .07), 'oak', T(0, 1.575, .03), bevel=.008)
            W, H = .84, .9; p.box((W, H, .032), 'linen', T(0, .645 + H / 2, .034), bevel=.003, col=lin('#d8c7a2')); p.sheet(W - .004, H - .004, 'paper', T(0, .645 + H / 2, .0515), nx=2, ny=2, col=lin('#f3ead6'))
            p.sheet(.74, .72, 'img:canvas', T(0, 1.115, .0535), nx=1, ny=1)
            for x, t in ((-.24, 12), (-.2, -14), (.27, 30)): brush(p, T(x, .665, .07) @ R('z', 90 + t * .2) @ R('x', 4))
        p.beam((0, 1.45, -.24), (0, 0, -.62), .04, .03, 'oak', bevel=.006); p.tube([(0, .5, -.09), (0, .47, -.3), (0, .5, -.5)], .004, 'brass', n=5)

def brush(p, M, col=None, L=.2):
    col = col or p.r.choice(PAINTS)
    with p.at(M): p.tube([(0, 0, 0), (0, L * .45, 0), (0, L * .72, 0)], lambda t: .0028 + .0022 * math.sin(math.pi * t), 'pale', n=7); p.lathe([(.0042, L * .7), (.0048, L * .74), (.0052, L * .84), (.005, L * .85)], 'brass', n=8); p.lathe([(.005, L * .84), (.0078, L * .9), (.0055, L * .97), (0, L * 1.04)], 'cloth', n=8, col=lin(col))

def pots(p, M, n=9, L=.24, r=.045, h=.11, col='#e9dfcb'):
    """A jar crammed with brushes."""
    with p.at(M):
        jar(p, Matrix(), lin(col), r, h)
        for i in range(n): a = i * 2.4; brush(p, T(math.cos(a) * r * .5, .03, math.sin(a) * r * .5) @ R('z', -math.cos(a) * 14 + p.r.uniform(-4, 4)) @ R('x', math.sin(a) * 14), None, L * p.r.uniform(.85, 1.15))

def pigment(p, M, col, s=1.0):
    """A stoppered jar of dry colour."""
    with p.at(M @ S(s)): p.lathe([(0, 0), (.036, 0), (.041, .006), (.041, .082), (.034, .096), (.028, .1), (.028, .108), (0, .108)], 'ceramic', n=20, col=lin(col)); p.lathe([(0, .104), (.0255, .104), (.029, .126), (0, .129)], 'cork', n=16); p.box((.05, .032, .002), 'paper', T(0, .045, .0415), bevel=0, col=lin('#efe4c9'))

def furniture():
    p = Part('Art furniture', 323); r = p.r
    # The wall of colour, by the door: five long shelves of pigments, tins and paper.
    with p.at(left):
        a, b = -4.16, -2.52; w = b - a; mid = (a + b) / 2
        for u in (a, mid, b): p.box((.035, 1.9, .24), 'oak', T(u, .95, .14), bevel=.006, axis=1)
        for y in (.06, .72, 1.04, 1.36, 1.68): p.box((w + .02, .03, .25), 'oak', T(mid, y, .14), bevel=.006, wob=.002, cuts=6)
        p.box((w + .1, .04, .29), 'oak', T(mid, 1.91, .15), bevel=.012, wob=.003, cuts=7); p.box((w, 1.86, .012), 'sagewood', T(mid, .96, .022), bevel=0, axis=1)
        i = 0
        for y in (1.695, 1.375, 1.055):
            for q, e in ((a + .075, mid - .07), (mid + .075, b - .07)):
                u = q
                while u < e: pigment(p, T(u, y, .16 + r.uniform(-.012, .012)) @ R('y', r.uniform(-14, 14)), PAINTS[(i // 2 + (3 if y < 1.3 else 7 if y < 1.6 else 0)) % len(PAINTS)], r.uniform(.94, 1.14)); u += r.uniform(.098, .108); i += 1
        # under them, portfolios standing on edge, and baskets of rolled paper
        u = a + .05
        while u < mid - .05: t = r.uniform(.014, .034); p.box((t, r.uniform(.4, .52), .19), 'cloth', T(u + t / 2, .33, .15) @ R('z', r.uniform(-1.5, 1.5)), bevel=.003, col=r.choice(SHELF)); u += t + .004
        basket(p, T(mid + .24, .075, .16) @ S(1, 1, .72), .16, .24); basket(p, T(b - .22, .075, .16) @ S(1, 1, .72), .15, .2)
        for k in range(7): p.tube([(mid + .24 + r.uniform(-.09, .09), .12, .16 + r.uniform(-.05, .05)), (mid + .24 + r.uniform(-.14, .14), .56 + r.uniform(-.06, .06), .17 + r.uniform(-.04, .05))], .019, 'paper', n=9, col=lin(r.choice(('#f0e5cc', '#e2d2ac', '#d9b98a', '#a9b88a'))))
        for k, (u, col) in enumerate(((a + .16, '#e9dfcb'), (a + .36, '#8f9a62'), (a + .6, '#b0683f'))): pots(p, T(u, .735, .16), 9 + k, .26, .048, .12, col)
        for k in range(5): p.box((.09, .05, .13), 'paper', T(mid + .13 + k * .115, .76, .15) @ R('y', r.uniform(-8, 8)), bevel=.005, col=lin(PAINTS[k * 3 % 15]))
    # Flat drawers for finished work, under the low side of the roof. The sticker book lies open on them.
    with p.at(right @ T(4.72, 0, .05)):
        w, h, d = 1.18, .72, .56; p.box((w, h - .08, d), 'walnut', T(0, h / 2 + .02, d / 2), bevel=.008, axis=0); p.box((w + .07, .04, d + .05), 'oak', T(0, h, d / 2 + .01), bevel=.012, wob=.003, cuts=7)
        for i in range(6): y = .115 + i * .1; p.box((w - .06, .088, .018), 'oak', T(0, y, d + .006), bevel=.006); [(p.box((.1, .034, .006), 'brass', T(s * .3, y, d + .017), bevel=.002), p.box((.08, .02, .002), 'paper', T(s * .3, y, d + .0205), bevel=0, col=lin('#efe4c9'))) for s in (-1, 1)]
        for s in (-1, 1): p.box((.07, .07, .4), 'walnut', T(s * .5, .035, d / 2), bevel=.01)
    # A long table under the window.
    with p.at(T(XR, 0, 6.33)):
        p.box((2.36, .045, .56), 'oak', T(0, .66, 0), bevel=.012, wob=.004, cuts=11)
        for s in (-1, 1): p.box((.06, .07, .46), 'oak', T(s * 1.02, .6, 0), bevel=.008); [p.beam((s * (1.02 + .05 * t), .6, t * .2), (s * (1.02 - .05 * t), 0, t * .22), .05, .05, 'oak', bevel=.008) for t in (-1, 1)]; p.box((.05, .05, .4), 'oak', T(s * 1.02, .2, 0), bevel=.008)
        p.box((2.04, .05, .04), 'oak', T(0, .2, 0), bevel=.008)
    easel(p, T(-3.42, 0, 4.86) @ R('y', 152))
    # A paint-marked stool, and a stump for a side table.
    with p.at(T(-2.84, 0, 4.36)): p.lathe([(0, .5), (.15, .5), (.166, .515), (.166, .535), (.15, .548), (0, .546)], 'oak', n=40); [p.tube([(math.cos(a) * .1, .51, math.sin(a) * .1), (math.cos(a) * .17, .0, math.sin(a) * .17)], .015, 'walnut', n=9) for a in (.5, 2.07, 3.64, 5.21)]; p.tube([(math.cos(a) * .148, .19, math.sin(a) * .148) for a in [i / 32 * TAU for i in range(32)]], .008, 'brass', n=6, closed=True)
    stump(p, T(-3.96, 0, 4.42), .17, .42)
    # A dropped cloth under the easel, spotted with every picture painted here.
    with p.at(T(-3.05, .006, 4.72) @ R('y', 9)):
        ripple = lambda u, v: (0, 0, .004 + .004 * abs(noise.noise(Vector((u * 5, v * 5, 2)))) + .0 * max(0, math.sin(u * 9 + v * 4)) ** 6)
        p.sheet(1.62, 1.5, 'linen', R('x', -90), nx=34, ny=30, col=lin('#d9c7a0'), bend=ripple)
        for i in range(74):
            x, y, s = r.gauss(-.1, .36), r.gauss(0, .34), r.choice((.008, .012, .016, .024, .034)); k = 9; b = bmesh.new()
            if abs(x) > .76 or abs(y) > .7: continue
            f = b.faces.new([b.verts.new((x + math.cos(q * TAU / k) * s * r.uniform(.75, 1.2), .0088 + .0003 * (i % 5), -y + math.sin(q * TAU / k) * s * r.uniform(.75, 1.2))) for q in range(k)][::-1]); p.add(b, 'plastic', None, col=lin(r.choice(PAINTS)))
    # Somewhere soft to sit and look at it.
    stuff(p, T(-2.12, .13, 3.86) @ R('y', 20), (.6, .22, .6), 'cloth', CLAY, box=.1, press=12, grow=.03, n=40, seed=171); stuff(p, T(-2.0, .3, 3.96) @ R('y', 48), (.48, .16, .48), 'cloth', mixc(CREAM, OAT, .4), box=.08, press=12, grow=.03, n=36, seed=172)
    # A plain round rug by the door.
    for k in range(13): q = .045 + k * .042; p.tube([(-2.16 + math.cos(a) * q, .013 + .002 * math.sin(a * 7 + k), 3.02 + math.sin(a) * q) for a in [i / 60 * TAU for i in range(60)]], .0215, 'wool', n=6, col=lin(('#d8c59a', '#6f7c4c', '#d8c59a', '#b98a52')[k // 2 % 4]), closed=True)
    return p.finish()

def book(p, M):
    """The sticker book, open, its pages full of small bright stickers."""
    r = p.r
    with p.at(M):
        p.box((.56, .012, .36), 'cloth', T(0, .008, 0), bevel=.004, col=lin('#8a3d26'))
        for s in (-1, 1):
            p.box((.262, .02, .335), 'pages', T(s * .134, .024, 0), bevel=.003, col=(.9, .84, .7)); p.sheet(.262, .335, 'paper', T(s * .134, .0355, 0) @ R('x', -90), nx=10, ny=2, col=lin('#f6ecd4'), bend=lambda u, v, s=s: (0, 0, .012 * math.sin(math.pi * min(1, (1 - u if s > 0 else u) * 1.25)) ** 2 * .7))
            for i in range(9):
                x, z = s * (.05 + (i % 3) * .08), -.11 + (i // 3) * .105; q = r.uniform(.024, .032); y = .0415 + .008 * (1 - abs(i % 3 - 1)); k = r.choice((5, 5, 6, 4, 20)); star = k in (5, 6); b = bmesh.new(); n = k * 2 if star else k
                for col, f, dy in ('#fffaf0', 1.18, 0), (r.choice(PAINTS[:12]), .95, .0012): b = bmesh.new(); b.faces.new([b.verts.new((x + math.cos(a) * q * f * (.58 if star and j % 2 else 1), y + dy, z + math.sin(a) * q * f * (.58 if star and j % 2 else 1))) for j, a in enumerate([j / n * TAU + i for j in range(n)])][::-1]); p.add(b, 'paper', None, col=lin(col))

def details():
    p = Part('Art details', 331); r = p.r
    # On the drawers: the sticker book, a lamp, a plant.
    with p.at(right @ T(4.72, .74, .05)):
        book(p, T(.06, 0, .33) @ R('y', -4)); tablelamp(p, T(.46, 0, .2), .7, '#476a78'); pots(p, T(-.45, 0, .2), 8, .2, .036, .09, '#8f9a62'); pile(p, T(-.42, 0, .42) @ R('y', 80), ((.15, .2, .022, '#59693c'), (.13, .17, .018, '#c9a254')), 71)
    # On the long table: water jars, a box of colours, brushes, small canvases drying against the glass, pots of green.
    with p.at(T(XR, .683, 6.33)):
        pots(p, T(-.62, 0, .04), 11, .27, .05, .13, '#b0683f'); pots(p, T(.86, 0, .02), 8, .24, .044, .11, '#e9dfcb'); mug(p, T(.7, 0, -.13), lin('#59693c'), .036, .075); jar(p, T(-.44, 0, -.1), lin('#a8c0b8'), .038, .1)
        with p.at(T(-.12, 0, -.08) @ R('y', 8)): # watercolours in an open tin
            p.box((.36, .018, .14), 'iron', T(0, .01, 0), bevel=.004); p.box((.36, .1, .006), 'iron', T(0, .06, .075) @ R('x', 12), bevel=.003)
            for i in range(20): p.box((.029, .008, .046), 'plastic', T(-.155 + (i % 10) * .0345, .021, -.03 + (i // 10) * .056), bevel=.003, col=lin(PAINTS[(i * 4 + i // 10) % 15]))
        with p.at(T(.32, .002, -.06) @ R('y', -12)): p.box((.3, .006, .22), 'paper', T(0, .003, 0), bevel=.001, col=lin('#f4ead4')); p.box((.2, .0006, .0025), 'plastic', T(0, .0068, .02), bevel=0, col=lin('#5f7d43')); p.lathe([(0, .0072), (.03, .0068)], 'plastic', T(.05, 0, -.03), n=14, col=lin('#d2703a'))
        for x, q, col in ((-1.02, .07, '#8f9a62'), (.58, .06, '#b0683f'), (1.06, .075, '#ece3d2')): p.pot(T(x, 0, .12), q, q * 1.4, col=lin(col)); p.bush(T(x, q * 1.4, .12), 28, .15, .055, col=(.19, .37, .12)); [p.trail((x + r.uniform(-.05, .05), q * 1.4, .02), r.uniform(.14, .4), out=(0, 0, -1), leaf=.045) for _ in range(4)]
    # Pots left to dry on the stump, a palette on the stool.
    crock(p, T(-3.99, .425, 4.45), '#c98c6c', 1.2); p.pot(T(-3.88, .425, 4.34), .04, .06, col=lin('#dccfb6'))
    with p.at(T(-2.84, .552, 4.36) @ R('y', 40)):
        pts = [(math.cos(a) * .15 * (1 + .12 * math.sin(2 * a + 1)), math.sin(a) * .105 * (1 + .1 * math.cos(3 * a))) for a in [i / 30 * TAU for i in range(30)]]; p.poly(pts, .008, 'pale', R('x', -90), bevel=.002)
        for i in range(9): a = .6 + i * .52; p.lathe([(0, .012), (.012, .008), (.017, .001)], 'plastic', T(math.cos(a) * .105, .008, -math.sin(a) * .068) @ S(1, .8, 1), n=12, col=lin(PAINTS[(i * 2) % 15]))
        brush(p, T(.16, .016, -.03) @ R('z', 86) @ R('y', 20), None, .22)
    # Leaf studies pegged on a line across the gable.
    a, b = Vector((XR - .72, 2.02, 5.06)), Vector((XR + .72, 2.02, 5.06)); line = [a.lerp(b, i / 20) - Vector((0, .07 * math.sin(math.pi * i / 20), 0)) for i in range(21)]; p.tube(line, .003, 'cloth', n=5, col=lin('#5a4632'))
    for i, (u, pic) in enumerate(((.14, 'fern'), (.38, 'mushrooms'), (.62, 'fern'), (.86, 'mushrooms'))):
        q = a.lerp(b, u) - Vector((0, .07 * math.sin(math.pi * u), 0))
        with p.at(T(q.x, q.y - .125, q.z - .004) @ R('y', 180 + r.uniform(-9, 9)) @ R('z', r.uniform(-3, 3))): p.box((.19, .245, .0024), 'paper', bevel=0, col=lin('#f3e8cf')); leafy(p, i); p.box((.012, .045, .014), 'pale', T(0, .125, 0), bevel=.002)
    # Pictures of the woods up the tall wall, a clock of brushes, a lantern of paper.
    with p.at(back): frame(p, T(-3.42, 1.72, .03), .8, .45, PLATE + 'stream.webp', 'walnut', mount=.045, edge=.032); frame(p, T(-2.36, 1.5, .03), .36, .46, PRINT + 'mushrooms.png', 'walnut', mount=.035, edge=.026); frame(p, T(-2.42, 2.72, .03), .52, .29, PLATE + 'glade.webp', 'walnut', mount=.04, edge=.03)
    with p.at(back): # aprons on pegs
        p.box((.8, .08, .024), 'oak', T(-3.42, 1.24, .02), bevel=.007)
        for x, col in ((-3.68, '#476a78'), (-3.4, '#d8c59a'), (-3.14, '#a9653c')): p.lathe([(.009, 0), (.009, .04), (.016, .05), (0, .056)], 'brass', T(x, 1.24, .03) @ R('x', 90), n=12); p.sheet(.22, .58, 'cloth', T(x, .96, .055), nx=14, ny=12, col=lin(col), bend=lambda u, v, x=x: ((.5 - u) * .1 * v, -.03 * (abs(u - .5) * 2) ** 2 * v, .018 * math.sin(u * 17 + x * 9) * (1.1 - v * .6)))
    pendant(p, T(XR, 2.26, 5.02 - .5), .21, .22); p.tube([(XR, 2.48, 4.52), (XR, PEAK - .1, 4.52)], .004, 'cloth', n=5, col=lin('#4a3a2a'))
    # Green: a tall plant by the drawers, baskets from the collars, ivy along the timbers.
    p.pot(T(-1.82, 0, 5.72), .16, .26, col=lin('#7d8f84'), mat='ceramic'); place(p, T(-1.86, .22, 5.72) @ S(.52), 'pachira_aquatica_01', parts=['bark_c', 'leaves_c'], leaf=True, tris=12000, sway=.8, gain=1.35)
    place(p, T(-4.0, 0, 5.62) @ S(.62), 'potted_plant_02', cut=True, tris=11000, leaf=True, sway=.5, gain=1.35)
    hanging(p, T(XR - .62, 2.36, 5.86), .22, .11, 13, (.2, .55), 131); hanging(p, T(XR + .7, 2.36, 5.86), .26, .11, 13, (.2, .6), 133, '#8f9a62')
    garland(p, (XR - .62, 2.5, 5.0), (XR + .62, 2.5, 5.0), .02, 110, .055, 9, long=(.1, .34), out=(0, 0, -1), seed=141)
    for s in (-1, 1): garland(p, (XR + s * 1.24, EAVE + .16, 5.8), (XR + s * .12, PEAK - .2, 5.8), .0, 90, .055, 5, long=(.08, .28), out=(0, 0, -1), seed=143 + s)
    garland(p, (X0 + .1, 2.44, Z0 + .1), (X1 - .1, 2.44, Z0 + .1), .02, 130, .055, 10, long=(.1, .4), out=(0, 0, 1), seed=149); m.lights_on(p, (X0 + .15, 2.24, Z0 + .13), (X1 - .15, 2.24, Z0 + .13), 14, .1)
    with p.at(left): [(p.pot(T(u, 1.93, .14), q, q * 1.4, col=lin(col)), p.bush(T(u, 1.93 + q * 1.4, .14), 28, .15, .055, col=(.18, .34, .11)), [p.trail((u + r.uniform(-.06, .06), 1.93 + q * 1.3, .22), r.uniform(.2, .55), leaf=.05) for _ in range(6)]) for u, q, col in ((-2.76, .085, '#b0683f'), (-3.72, .07, '#ece3d2'))]; pile(p, T(-3.3, 1.93, .15) @ R('y', 6), ((.2, .24, .03, '#59693c'), (.18, .22, .026, '#a9532d'), (.16, .2, .022, '#ebe3d2')), 73)
    return p.finish()

def leaf():
    """The near side of the red door, a hair in front of the community room's own, so each room has the side it sees. They swing as one."""
    p = Part('Art leaf', 337); p.tag = 3; w, h = DOOR['w'], DOOR['h']; hw = w / 2; sp = h - hw; n = 6; top = lambda x: sp + math.sqrt(max(0, hw * hw - x * x))
    with p.at(m.left @ T(-DOOR['z'], 0, -.085)):
        for i in range(n): a, b = -hw + w * i / n + .002, -hw + w * (i + 1) / n - .002; p.poly([(a, .012), (b, .012)] + [(b + (a - b) * k / 5, top((b + (a - b) * k / 5) * .985)) for k in range(6)], .005, 'redwood', T(0, 0, -.007), bevel=.002, axis=1)
        for y in (.34, 1.42): p.box((w - .06, .126, .034), 'redwood', T(0, y, -.02), bevel=.008, wob=.003, cuts=4)
        p.beam((-hw + .06, .42, -.02), (hw - .06, 1.34, -.02), .118, .032, 'redwood', up=(0, 0, 1), bevel=.007); p.lathe([(.022, 0), (.02, .022), (.015, .032), (.032, .05), (.034, .066), (0, .078)], 'brass', T(hw - .09, .98, -.004) @ R('x', -90), n=22)
    return p.finish()

def leafy(p, i):
    """A leaf painted in two washes: stem and pairs of leaflets."""
    col = lin(('#5f7d43', '#b5652c', '#2f5d4c', '#a9884a')[i]); y0 = -.085; p.box((.0022, .165, .0004), 'plastic', T(0, y0 + .0825, .0016), bevel=0, col=col)
    for k in range(7 if i % 2 == 0 else 4):
        for s in (-1, 1): y = y0 + .035 + k * (.019 if i % 2 == 0 else .034); L = (.05 - k * .0052) if i % 2 == 0 else .042 - k * .004; w = .008 if i % 2 == 0 else .015; b = bmesh.new(); a = math.radians(32); d = Vector((s * math.cos(a), math.sin(a), 0)); q = Vector((-d.y, d.x, 0)); o = Vector((0, y, .002 + k * .0001)); f = b.faces.new([b.verts.new(o + d * L * t + q * w * g) for t, g in ((0, 0), (.3, -.8), (.6, -.9), (1, 0), (.6, .9), (.3, .8))][::s]); p.add(b, 'plastic', None, col=mixc(col, (1, 1, .8), .08 * (k % 3)))

_prev = kit.make
def make(name):
    if name != 'img:canvas': return _prev(name)
    # The picture on the easel: the glade, loosely brushed in, with bare canvas left round its edges.
    k = N(name); i = k.n('ShaderNodeTexImage'); i.image = bpy.data.images.load(os.path.join(ROOT, PLATE.replace('img:', '') + 'glade.webp'), check_existing=True); uv = k.n('ShaderNodeUVMap', uv_map='art').outputs[0]; P = k.world()
    q = k.n('ShaderNodeVectorMath', operation='MULTIPLY_ADD'); k.link(uv, q.inputs[0]); q.inputs[1].default_value = (.56, .96, 1); q.inputs[2].default_value = (.24, .02, 0); j = k.n('ShaderNodeTexNoise'); k.link(P, j.inputs['Vector']); j.inputs['Scale'].default_value = 26; v = k.n('ShaderNodeVectorMath', operation='MULTIPLY_ADD'); k.link(j.outputs[1], v.inputs[0]); v.inputs[1].default_value = (.03, .03, 0); k.link(q.outputs[0], v.inputs[2]); k.link(v.outputs[0], i.inputs[0])
    s = k.n('ShaderNodeSeparateXYZ'); k.link(uv, s.inputs[0]); edge = lambda o: k.math('MINIMUM', o, k.math('SUBTRACT', 1, o)); e = k.math('MINIMUM', edge(s.outputs[0]), edge(s.outputs[1])); f = k.math('ADD', e, k.math('MULTIPLY', k.math('SUBTRACT', k.noise(k.map(P, (6, 40, 6)), 1, 4, .6), .5), .22)); weave = k.noise(k.map(P, (500, 500, 500)), 1, 2, .5)
    return k.finish(k.mix(k.ramp(f, [(.035, 0.0), (.06, 1.0)]), lin('#f0e6d0'), i.outputs[0]), .75, weave, .15, .001, spec=.15)
kit.make = make

def lights():
    light('SUN', (-1.0, 4.6, 5.2), (0, 0, 0), 26, '#ffdfa6', .02)
    light('AREA', (WIN['x'], 1.7, Z1 + .45), (-2.9, .5, 3.6), 330, '#e4ecec', 1.2, 1.5)
    light('POINT', (XR, 2.32, 4.52), None, 26, '#ffc27a', .06); light('POINT', tuple(right @ Vector((5.18, 1.05, .25))), None, 9, '#ffb768', .06)
    for x in (-3.9, -3.2, -2.5, -1.9): light('POINT', (x, 2.12, Z0 + .28), None, 3.2, '#ffcf8c', .05)
    light('AREA', (-2.9, .25, 4.6), (-2.9, 3, 4.4), 12, '#ffdfb4', 2, 3); light('AREA', (X1 + .5, 1.3, DOOR['z']), (-3.2, .8, 4), 16, '#ffd9a0', .7, 1.6); light('AREA', (-2.1, 2.1, 3.1), (-3.6, .8, 5), 20, '#ffe2ba', .8, .8)

def covers():
    """Dark sheets under the boards and over the roof, so no crack shows the garden. The site gets the same ones."""
    up = .05; out = [((X0 - .1, -.04, Z0 - .1), (X1 + .1, -.04, Z0 - .1), (X1 + .1, -.04, Z1 + .1), (X0 - .1, -.04, Z1 + .1))]
    for s in (-1, 1): e, o = HW + .06, over(HW + .06) + up; out += [((XR, PEAK + up, zat(PEAK) - .1), (XR + s * e, o, zat(o) - .1), (XR + s * e, o, Z1 + .05), (XR, PEAK + up, Z1 + .05)), ((XR, main(Z0 - .1) + up, Z0 - .1), (XR + s * e, main(Z0 - .1) + up, Z0 - .1), (XR + s * e, o + .02, zat(o)), (XR, PEAK + up + .02, zat(PEAK)))]
    return out
def seal():
    p = Part('Seal'); [facet(p, v, 'black') for v in covers()]; return p.finish()

HOME = ((-2.3, 1.56, 2.86), (-2.98, 1.12, 5.4))
VIEWS = dict(home=dict(at=HOME[0], to=HOME[1], fov=62, turn=.24, near=.78), tall=dict(at=(-2.3, 1.6, 2.72), to=(-2.95, 1.35, 5.4), fov=76, turn=.2, near=.8), easel=dict(at=(-2.72, 1.42, 3.5), to=(-3.46, 1.06, 4.86), fov=50, turn=.22, near=.75), stickers=dict(at=(-2.42, 1.42, 4.5), to=(-1.86, .78, 4.76), fov=48, turn=.2, near=.8), colour=dict(at=(-2.3, 1.45, 3.9), to=(-4.1, 1.15, 3.3), fov=58, turn=.2, near=.85, weight=.8), back=dict(at=(-2.7, 1.5, 5.3), to=(-2.7, 1.4, 2.4), fov=62, turn=.35, near=.85, weight=.7))
for v in VIEWS.values(): v['box'] = (X0 + .45, .6, Z0 + .25, X1 - .2, 1.75, 5.9)
WALK = (((-1.55, 1.5, 2.99), (-3.2, 1.3, 3.5)), ((-1.95, 1.5, 2.98), (-3.0, 1.2, 4.6)), ((-2.1, 1.5, 3.1), (-1.5, 1.35, 3.0)))   # in and out again (src/rooms/stairs.ts)
for i, (a, b) in enumerate(WALK): VIEWS[f'step{i}'] = dict(at=a, to=b, fov=66, turn=.18, near=.92, weight=.7)
BACKING = covers()
WALLS = m.c.behind('x', X0 - .05, Z0, Z1, 0, lambda z: max(main(z), EAVE) + .03) + m.c.behind('z', Z1 + .05, X0, X1, 0, WIN['y0'] - .03)
PARTS = dict(shell=shell, furniture=furniture, details=details, leaf=leaf)
if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:]; blends = os.path.join(ROOT, 'assets/blender/rooms')
    if args[0] == 'join': import bake; bake.join('art', list(PARTS), blends, args[1], [*BACKING, *WALLS]); sys.exit()
    reset(); objs = [f() for f in PARTS.values()]; lights(); dark = seal(); print('TRIS', [(o.name, sum(len(f.vertices) - 2 for f in o.data.polygons)) for o in objs], flush=True)
    if args[0] == 'bake':
        import bake; draft = 'draft' in args; big = 1024 if draft else 4096; camera(*HOME, 62, 1440, 900); only = next(n for n in PARTS if n in args)
        bake.room('art', {o: big // 4 if n == 'leaf' else big for n, o in zip(PARTS, objs) if n == only}, list(VIEWS.values()), blends, args[1], samples=24 if draft else 64, extra=objs + [dark], only=only)
    else:
        outlook((XR, 1.6, Z1 + 3.4), 9, 5.06, 'public/painted/plates/glade.webp', 180); views = {k: (v['at'], v['to'], v['fov']) for k, v in VIEWS.items()}; views.update(over=((-2.9, 7, 4.6), (-2.9, 0, 4.5), 50))
        for n in (args[2].split(',') if len(args) > 2 else ['home']): camera(*views[n], *((1200, 750) if n == 'home' else (430, 800) if n == 'tall' else (800, 500))); look(f'{args[1]}/art-{n}.png', 40 if n == 'home' else 24)
