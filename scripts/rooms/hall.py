"""The entry hall: flagstones, coats and boots, a door to every room, and the house map on the wall. blender -b -P scripts/rooms/hall.py -- look|bake <folder>"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from kit import *
import kit
from study import shut, window, basket, pencil, mug, flowers, lantern, BOOKS
X0, X1, Z0, Z1, H = -2.3, 2.3, -2.15, 2.15, 2.8
SUN = dict(a=.45, b=1.6, y0=1.0, y1=2.25)                 # window in the right wall (z from a to b)
FONT = os.path.join(ROOT, 'assets/blender/fonts/Cormorant.ttf')
back, left, right, front = T(0, 0, Z0), T(X0, 0, 0) @ R('y', 90), T(X1, 0, 0) @ R('y', -90), T(0, 0, Z1) @ R('y', 180)
# Each inner door: wall, centre along the wall (in that wall's own x), paint, name.
DOORS = [(back, -1.52, 'greenwood', 'Study'), (left, 1.0, 'bluewood', 'Art room'), (back, 1.52, 'redwood', 'Community'), (right, -1.0, 'creamwood', 'Sitting room')]
DW, DH = .86, 2.02

def arch_y(x, w=DW, h=DH, rise=.16): return h - rise + rise * math.sqrt(max(0, 1 - (2 * x / w) ** 2))

def shell():
    p = Part('Hall shell', 51); r = p.r
    # Flagstones, worn round at the edges, in broken courses.
    z = Z0
    p.box((X1 - X0 + .1, .02, Z1 - Z0 + .6), 'grout', T(0, -.022, .2), bevel=0)
    while z < Z1 + .4:
        d = r.choice([.34, .42, .5]); x = X0 - r.uniform(0, .3)
        while x < X1:
            w = r.uniform(.34, .72); p.box((w - .016, .035, d - .016), 'flag', T(x + w / 2, -.0175 + r.uniform(-.003, .002), z + d / 2) @ R('y', r.uniform(-.5, .5)), bevel=.012, seg=3, wob=.006, cuts=2, axis=0); x += w
        z += d
    bump = lambda s: (lambda u, v: (0, 0, (noise.noise(Vector((u * 5 + s, v * 3, s))) * .012 + noise.noise(Vector((u * 14 + s, v * 9, 2))) * .004)))
    def wall(a, b, y0, y1, m, s):
        if b - a > .01 and y1 - y0 > .01: p.sheet(b - a, y1 - y0, 'plaster', m @ T((a + b) / 2, (y0 + y1) / 2, 0), nx=max(2, int((b - a) * 9)), ny=max(2, int((y1 - y0) * 9)), bend=bump(s))
    def holed(m, a, b, holes, s): # a wall with rectangular openings, built from strips
        x = a
        for i, (h0, h1, y0, y1) in enumerate(sorted(holes)): wall(x, h0, 0, H, m, s + i); wall(h0, h1, y1, H, m, s + i + .3); wall(h0, h1, 0, y0, m, s + i + .6); x = h1
        wall(x, b, 0, H, m, s + 9)
    hole = lambda c: (c - DW / 2 - .05, c + DW / 2 + .05, 0, DH + .04)
    holed(back, X0, X1, [hole(-1.52), hole(1.52)], 1); holed(left, -Z1, -Z0, [hole(1.0)], 20); holed(right, Z0, Z1, [hole(-1.0), (SUN['a'], SUN['b'], SUN['y0'], SUN['y1'])], 40)
    holed(front, -X1, X1, [(-.62, .62, 0, 2.24)], 60)
    x = X0
    while x < X1: p.box((.215, .025, Z1 - Z0), 'beam', T(x + .11, H + .012, 0), bevel=.004, axis=2); x += .22
    for z in (-2.05, -1.1, -.1, .95, 2.0): p.box((X1 - X0 + .1, .18, .16), 'beam', T(0, H - .085, z), bevel=.018, wob=.012, cuts=9)
    for x in (X0 + .06, X1 - .06):
        for z in (Z0 + .06, Z1 - .06): p.box((.17, H, .17), 'beam', T(x, H / 2, z), bevel=.018, wob=.012, cuts=8)
    p.box((X1 - X0, .15, .1), 'beam', T(0, 2.5, Z0 + .02), bevel=.016, wob=.01, cuts=10)
    for x in (X0, X1): p.box((.1, .15, Z1 - Z0), 'beam', T(x + .02 * (1 if x < 0 else -1), 2.5, 0), bevel=.016, wob=.01, cuts=10)
    for s in (-1, 1): p.box((.13, 2.5, .09), 'beam', T(s * .98, 1.25, Z0 + .02), bevel=.016, wob=.01, cuts=7); p.beam((s * .98, 1.98, Z0 + .03), (s * .6, 2.44, Z0 + .03), .09, .06, 'beam', up=(0, 0, 1), bevel=.012)
    for z in (.2, 1.85): p.box((.09, 2.5, .13), 'beam', T(X0 + .02, 1.25, z), bevel=.016, wob=.01, cuts=7); p.box((.09, 2.5, .13), 'beam', T(X1 - .02, 1.25, z), bevel=.016, wob=.01, cuts=7)
    # Boarding to waist height between the doors.
    def boards(m, a, b, h=.92, wood='creamwood'):
        x = a
        while x < b - .02: q = min(b, x + .125); p.box((q - x - .003, h - .06, .018), wood, m @ T((x + q) / 2, h / 2, .012), bevel=.005, axis=1); x = q
        p.box((b - a, .045, .05), wood, m @ T((a + b) / 2, h, .022), bevel=.01); p.box((b - a, .12, .03), wood, m @ T((a + b) / 2, .06, .02), bevel=.008)
    boards(back, -1.0, 1.0); boards(left, -Z1, .47); boards(right, -.46, Z1); boards(back, X0, -2.04); boards(back, 2.04, X1); boards(left, 1.53, -Z0); boards(right, Z0, -1.53)
    # Door cases: moulded uprights, an arched head, and a deep lining.
    for m, c, wood, name in DOORS:
        with p.at(m @ T(c, 0, 0)):
            for s in (-1, 1): p.box((.09, DH - .1, .05), 'oak', T(s * (DW / 2 + .045), (DH - .1) / 2, .02), bevel=.012, axis=1); p.box((.02, DH, .2), 'oak', T(s * (DW / 2 + .008), DH / 2, -.08), bevel=.004, axis=1); p.box((.12, .14, .065), 'oak', T(s * (DW / 2 + .045), .07, .026), bevel=.012)
            n = 14; w = DW + .02; top = [(-w / 2 + w * i / n, arch_y(-w / 2 + w * i / n, w)) for i in range(n + 1)]
            p.poly([(-w / 2 - .1, DH - .17), (-w / 2, DH - .17)] + top + [(w / 2, DH - .17), (w / 2 + .1, DH - .17), (w / 2 + .1, DH + .1), (-w / 2 - .1, DH + .1)], .055, 'oak', T(0, 0, -.004), bevel=.008); p.box((w + .28, .05, .09), 'oak', T(0, DH + .12, .03), bevel=.012)
            p.box((DW + .06, .02, .3), 'oak', T(0, .002, -.04), bevel=.006)
            # Name plaque: glazed tile in a small wooden frame.
            p.box((.5, .15, .02), 'oak', T(0, DH + .23, .02), bevel=.012); p.box((.45, .105, .012), 'ceramic', T(0, DH + .23, .031), bevel=.006, col=lin('#efe3c4')); p.words(name, .085, 'ink', T(0, DH + .234, .0375), font=FONT, depth=.0008)
    window(p, right, SUN['a'], SUN['b'], SUN['y0'], SUN['y1'], 4, 3)
    # Lining of the front doorway, a round-topped arch.
    for s in (-1, 1): p.box((.05, 1.62, .4), 'oak', T(s * .62, .81, Z1 + .16), bevel=.006, axis=1)
    for i in range(12): a, b = math.pi * i / 12, math.pi * (i + 1.04) / 12; p.beam((math.cos(a) * .62, 1.6 + math.sin(a) * .62, Z1 + .16), (math.cos(b) * .62, 1.6 + math.sin(b) * .62, Z1 + .16), .4, .05, 'oak', up=(math.cos((a + b) / 2), math.sin((a + b) / 2), 0), bevel=.004)
    return p.finish()

def doors():
    p = Part('Hall doors', 61)
    for i, (m, c, wood, name) in enumerate(DOORS):
        p.tag = i + 1
        with p.at(m @ T(c, 0, -.075)):
            n = 6; w = (DW - .012) / n
            for k in range(n):
                a = -DW / 2 + .006 + w * k; b = a + w - .004; hh = [(a, .015), (b, .015), (b, arch_y(b) - .008), ((a + b) / 2, arch_y((a + b) / 2) - .008), (a, arch_y(a) - .008)]; p.poly(hh, .034, wood, bevel=.004, axis=1)
            for y in (.3, 1.5): # strap hinges
                p.poly([(-DW / 2 + .01, -.026), (.1, -.018), (.17, -.03), (.21, 0), (.17, .03), (.1, .018), (-DW / 2 + .01, .026)], .008, 'iron', T(0, y, .033), bevel=.002)
                for x in (-.36, -.2, -.04, .1): p.lathe([(.01, 0), (.007, .006), (0, .008)], 'iron', T(x, y, .041) @ R('x', 90), n=10)
            p.box((.055, .2, .008), 'brass', T(DW / 2 - .1, .98, .036), bevel=.003); p.lathe([(.009, 0), (.009, .025), (.024, .035), (.029, .05), (.022, .064), (0, .068)], 'brass', T(DW / 2 - .1, 1.0, .038) @ R('x', 90), n=22); p.lathe([(.007, 0), (.004, .001), (0, .001)], 'black', T(DW / 2 - .1, .93, .041) @ R('x', 90), n=10)
            emblem(p, name, T(0, 1.68, .035))
    p.tag = 0; return p.finish()

def emblem(p, name, m):
    """A small painted sign of what is behind each door."""
    with p.at(m):
        ring = lambda q, w=.006: p.tube([(math.cos(a) * q, math.sin(a) * q, .006) for a in [k / 40 * TAU for k in range(40)]], w, 'brass', n=6, closed=True)
        p.lathe([(.098, 0), (.098, .004), (0, .004)], 'ceramic', R('x', 90), n=40, col=lin('#f0e4c6')); ring(.1); c = lambda h: dict(col=lin(h))
        if name == 'Study': p.box((.11, .07, .006), 'plastic', T(0, .014, .008), bevel=.004, **c('#33485a')); p.box((.096, .056, .004), 'plastic', T(0, .014, .012), bevel=.002, **c('#a9d3d6')); p.box((.014, .025, .005), 'plastic', T(0, -.03, .008), bevel=.001, **c('#33485a')); p.box((.055, .008, .006), 'plastic', T(0, -.045, .008), bevel=.002, **c('#33485a'))
        if name == 'Art room':
            p.lathe([(.058, 0), (.055, .006), (0, .006)], 'pale', T(-.004, 0, .004) @ R('x', 90) @ S(1.1, 1, .85), n=30, col=lin('#c99a62'))
            for a, h in ((40, '#d9603f'), (90, '#f4c84a'), (140, '#54803f'), (190, '#2f7fae')): q = math.radians(a); p.lathe([(.0125, 0), (.0115, .005), (0, .008)], 'ceramic', T(math.cos(q) * .038 - .004, math.sin(q) * .028, .01) @ R('x', 90), n=14, **c(h))
            p.beam((.0, -.06, .016), (.062, .05, .016), .007, .007, 'oak', bevel=.002); p.beam((.055, .038, .016), (.073, .07, .016), .013, .01, 'plastic', bevel=.004, **c('#d9603f'))
        if name == 'Community':
            for x, y, s, h in ((-.037, -.004, .85, '#d9a441'), (.037, -.004, .85, '#54803f'), (0, -.014, 1.1, '#d9603f')): p.lathe([(.017 * s, 0), (.012 * s, .007), (0, .009)], 'ceramic', T(x, y + .036 * s, .008) @ R('x', 90), n=18, col=lin('#d9a070')); p.poly([(math.cos(a) * .029 * s, max(0, math.sin(a)) * .036 * s) for a in [k / 14 * math.pi for k in range(15)]], .009, 'ceramic', T(x, y - .03 * s, .006), bevel=.002, **c(h))
        if name == 'Sitting room':
            for w, h, q, z in ((.034, .066, '#d9603f', .006), (.024, .046, '#f0a040', .012), (.013, .027, '#fbe08a', .017)): p.poly([(math.sin(t * math.pi * 2) * w * (1 - .35 * math.cos(t * math.pi * 2)) * (1 if True else 0), -math.cos(t * math.pi * 2) * h * .72 + (h * .5 if .42 < t < .58 else 0)) for t in [k / 24 for k in range(24)]], .005, 'ceramic', T(0, .0, z), bevel=.001, **c(q))
            for a in (-14, 14): p.box((.1, .016, .012), 'walnut', T(0, -.052, .012) @ R('z', a), bevel=.005)

def cloth_hang(p, m, w, h, col, mat='wool', sleeves=True, seed=0):
    """A coat on a hook: gathered at the collar, falling in soft folds."""
    with p.at(m):
        def fall(u, v):
            t = 1 - v; k = .22 + .78 * min(1, t * 2.6) ** .6; x = (u - .5) * w; return (x * k - x, 0, .05 + .055 * math.sin(math.pi * u) * min(1, t * 4) + .02 * math.sin(u * 19 + seed + t * 1.5) * min(1, t * 1.6))
        p.sheet(w, h, mat, T(0, -h / 2 - .02, 0), nx=36, ny=26, bend=fall, col=col, thick=.012)
        if sleeves:
            for s in (-1, 1): p.tube([(s * w * .2, -.1, .06), (s * w * .42, -.2, .07), (s * w * .5, -.4, .075), (s * w * .47, -.62, .085)], lambda t: .048 - .008 * t, mat, n=12, col=col); p.lathe([(.042, 0), (.044, .02), (.04, .05)], mat, T(s * w * .47, -.66, .086), n=14, col=mixc(col, (1, .9, .7), .25))
            for i in range(4): p.lathe([(.013, 0), (.012, .004), (0, .005)], 'oak', T(.012, -.2 - i * .13, .128) @ R('x', 90), n=12)
        p.tube([(-.035, -.02, .05), (-.02, .012, .04), (0, .02, .035), (.02, .012, .04), (.035, -.02, .05)], .008, mat, n=6, col=mixc(col, (0, 0, 0), .3))

def boot(p, m, col, h=.27):
    with p.at(m):
        p.lathe([(0, .02), (.047, .02), (.05, .05), (.046, .12), (.05, h * .8), (.057, h), (.05, h), (.044, h * .8), (0, h * .55)], 'rubber', col=col, n=20, wob=.003); p.cushion((.096, .085, .23), 'rubber', T(0, .045, .06), col=col, puff=.8, n=12); p.box((.1, .022, .25), 'rubber', T(0, .011, .055), bevel=.01, col=mixc(col, (0, 0, 0), .6), wob=.002, cuts=2); p.lathe([(.058, 0), (.06, .012), (.058, .024)], 'rubber', T(0, h - .02, 0), n=20, col=mixc(col, (1, 1, .9), .3))

def furniture():
    p = Part('Hall things', 73); r = p.r
    # Narrow table under the map.
    top = .8
    with p.at(T(0, 0, Z0 + .22)):
        for i in range(2): p.box((1.42, .036, .155), 'oak', T(0, top - .018, -.08 + i * .158), bevel=.008, wob=.003, cuts=8)
        p.box((1.26, .1, .26), 'oak', T(0, top - .09, 0), bevel=.006)
        for s in (-1, 0, 1): p.box((.36, .075, .012), 'oak', T(s * .4, top - .09, .135), bevel=.005); p.lathe([(.005, 0), (.005, .01), (.012, .016), (.013, .023), (0, .027)], 'brass', T(s * .4, top - .09, .141) @ R('x', 90), n=14)
        for sx in (-1, 1):
            for z in (-.1, .1): p.lathe([(.018, 0), (.022, .02), (.016, .06), (.022, .2), (.03, .34), (.02, .4), (.03, .44), (.03, .68)], 'oak', T(sx * .58, 0, z), n=18)
        p.box((1.2, .028, .24), 'oak', T(0, .17, 0), bevel=.007, wob=.002, cuts=6)
        # What gathers on a hall table.
        p.lathe([(0, .004), (.045, 0), (.058, .02), (.07, .09), (.055, .16), (.036, .2), (.04, .235), (.032, .235), (.03, .2), (0, .16)], 'ceramic', T(-.5, top, .0), n=30, col=lin('#4f8296')); flowers(p, T(-.5, top + .16, 0) @ S(1.35), 15); p.bush(T(-.5, top + .2, 0), 16, .13, .04, col=(.2, .4, .14), stem=.13)
        p.lathe([(0, .006), (.05, .004), (.085, .02), (.105, .045), (.1, .046), (.08, .026), (0, .014)], 'ceramic', T(.02, top, .04), n=32, col=lin('#c98b4c'))
        for i in range(3): a = i * 2.1; p.tube([(.02 + math.cos(a) * .03 + math.cos(q) * .013, top + .03 + i * .004, .04 + math.sin(a) * .03 + math.sin(q) * .013) for q in [k / 12 * TAU for k in range(12)]], .003, 'brass', n=6, closed=True); p.box((.05, .004, .007), 'brass', T(.02 + math.cos(a) * .03 + .035, top + .03 + i * .004, .04 + math.sin(a) * .03) @ R('y', i * 40), bevel=.001)
        for i, (c, a) in enumerate((('#efe6cd', 8), ('#e2d3a8', -5), ('#efe6cd', 14))): p.box((.2, .003, .13), 'paper', T(.27 + i * .008, top + .003 + i * .0035, .03) @ R('y', a), bevel=.001, col=lin(c))
        p.lathe([(0, 0), (.014, .001), (.016, .004), (0, .006)], 'ceramic', T(.29, top + .013, .03), n=14, col=lin('#a1332a'))
        lamp(p, T(.52, top, .0)); [p.book(.2, .15, t, BOOKS[c], T(.33, .184 + y + t / 2, .02) @ R('y', a) @ R('z', -90) @ T(0, -.1, .07)) for t, c, y, a in ((.035, 0, 0, 4), (.03, 8, .035, -6), (.024, 9, .065, 9))]; basket(p, T(-.3, .184, .0) @ S(1, 1, .75), .15, .2)
        for i in range(5): p.tube([(math.cos(k / 14 * TAU) * .055 * 1 - .36 + i * .035, .4 + .03 * math.sin(k / 14 * TAU + i) , .0 + math.sin(k / 14 * TAU) * .05) for k in range(14)], .02, 'wool', n=8, col=lin(('#a8522f', '#e6d6ab', '#3f6b80', '#d9c48f', '#4d7a5a')[i]), closed=True)
    # The map's own paper, hung from a rod by cord. (The drawing itself is laid over it by the site so it stays sharp.)
    with p.at(T(0, 1.72, Z0 + .055)):
        p.tube([(-.8, .54, .01), (.8, .54, .01)], .014, 'oak', n=12); [p.lathe([(0, 0), (.022, .008), (.024, .02), (.016, .034), (0, .04)], 'brass', T(s * .8, .54, .01) @ R('z', -90 * s), n=14) for s in (-1, 1)]
        p.tube([(-.62, .55, .01), (-.02, .74, .0), (.02, .74, .0), (.62, .55, .01)], .004, 'pale', n=6); p.lathe([(.016, 0), (.012, .014), (0, .016)], 'iron', T(0, .74, -.02) @ R('x', 90), n=12)
        w, h = 1.44, 1.0
        def curl(u, v): e = (noise.noise(Vector((u * 9, v * 9, 3))) * .012 + noise.noise(Vector((u * 31, v * 31, 5))) * .006); ex = 1 if u in (0, 1) else 0; ey = 1 if v == 0 else 0; return (e * ex, e * ey * 1.2, .012 * math.sin(u * 6.28 * 1.0 + .5) * .3 + .03 * max(0, .12 - v) / .12 * (.4 + .6 * abs(u - .5) * 2) + .004 * math.sin(v * math.pi * 4))
        p.sheet(w, h, 'mapsheet', T(0, 0, .004), nx=60, ny=44, bend=curl)
        for x in (-.55, -.18, .18, .55): p.box((.018, .05, .02), 'pale', T(x, .525, .014) @ R('z', r.uniform(-5, 5)), bevel=.003)
    # Left wall: hooks, coats, a bench, boots.
    with p.at(left @ T(-1.05, 0, 0)):
        p.box((1.5, .13, .026), 'oak', T(0, 1.78, .03), bevel=.009, wob=.002, cuts=8); p.box((1.56, .03, .17), 'oak', T(0, 1.97, .085), bevel=.008); [p.poly([(0, 0), (.14, 0), (.12, -.03), (.03, -.05), (.0, -.13)], .026, 'oak', T(x, 1.955, .03) @ R('y', -90), bevel=.004) for x in (-.62, .64)]
        hooks = (-.6, -.32, -.02, .28, .58)
        for x in hooks: p.lathe([(.024, 0), (.024, .005), (.012, .008)], 'brass', T(x, 1.78, .043) @ R('x', 90), n=16); p.tube([(x, 1.775, .045), (x, 1.75, .08), (x, 1.765, .11), (x, 1.79, .115)], .0065, 'brass', n=8); p.lathe([(0, -.01), (.011, 0), (0, .011)], 'brass', T(x, 1.796, .115), n=12)
        cloth_hang(p, T(-.6, 1.78, .06), .5, 1.0, lin('#d9a441'), seed=1); cloth_hang(p, T(-.02, 1.78, .06), .46, .92, lin('#33586b'), seed=3); cloth_hang(p, T(.58, 1.78, .06), .2, .85, lin('#a8522f'), sleeves=False, seed=5)
        hat(p, T(.28, 1.72, .13) @ R('x', 72), lin('#d8b878')); p.art(.2, .2, 'img:public/painted/plates/meadow.webp', T(.38, 2.09, .09) @ R('x', -8), 'oak', .016); basket(p, T(-.42, 1.985, .09) @ S(1, .7, .6), .16, .17); p.pot(T(.05, 1.985, .09), .055, .09); p.bush(T(.05, 2.07, .09), 14, .1, .05); [p.trail((.05 + r.uniform(-.05, .05), 2.07, .14), r.uniform(.2, .5), leaf=.045) for _ in range(4)]
        # bench
        p.box((1.42, .045, .36), 'oak', T(0, .45, .22), bevel=.01, wob=.004, cuts=8); p.box((1.2, .09, .03), 'oak', T(0, .39, .37), bevel=.006)
        for x in (-.6, .6):
            for z in (.08, .35): p.beam((x, .44, z), (x * 1.04, 0, z + (.02 if z > .2 else -.0)), .05, .05, 'oak', up=(0, 0, 1), bevel=.01)
        p.box((1.25, .03, .2), 'oak', T(0, .14, .22), bevel=.007)
        p.cushion((.44, .13, .4), 'linen', T(-.42, .56, .2) @ R('x', -16), col=lin('#4d7a5a'), puff=.6); p.cushion((.4, .13, .36), 'linen', T(.44, .57, .17) @ R('x', 60) @ R('y', 6), col=lin('#e2cf9f'), puff=.65)
        boot(p, T(-.36, .155, .16), lin('#c9a23a')); boot(p, T(-.24, .155, .17) @ R('y', 9), lin('#c9a23a')); boot(p, T(.2, .0, .5) @ R('y', 28), lin('#3f6b50'), .3); boot(p, T(.34, .0, .52) @ R('y', 12), lin('#3f6b50'), .3)
        for i in range(2): p.cushion((.09, .06, .24), 'wool', T(.3 + i * .12, .185, .2) @ R('y', i * 8 - 4), col=lin('#a8522f'), puff=.8); p.lathe([(.03, 0), (.036, .006), (.03, .012)], 'wool', T(.3 + i * .12, .215, .15), n=14, col=lin('#efe0b8'))
    # Right side by the window: umbrellas, a tall plant, sill pots.
    with p.at(T(1.98, 0, 1.76)):
        p.lathe([(0, .01), (.1, 0), (.115, .02), (.1, .2), (.12, .44), (.13, .46), (.11, .46), (.09, .2), (0, .05)], 'ceramic', n=30, col=lin('#3f6b80'), wob=.003)
        for a, c, L in ((.3, '#94352b', .82), (2.2, '#4d7564', .78), (4.2, '#d9a441', .7)):
            d = Vector((math.cos(a) * .06, 0, math.sin(a) * .06)); e = d * 1.5 + Vector((0, L, 0)); p.tube([d + Vector((0, .1, 0)), d.lerp(e, .5) + Vector((0, .05, 0)), e], lambda t: .034 - .024 * t, 'linen', n=9, col=lin(c)); p.tube([e, e + Vector((0, .1, 0)), e + Vector((.015, .14, 0)), e + Vector((.05, .15, 0)), e + Vector((.07, .11, 0))], .008, 'walnut', n=8)
    p.pot(T(1.92, 0, -.12), .15, .28, col=lin('#c98b4c'), mat='ceramic'); fern(p, T(1.92, .25, -.12))
    y = SUN['y0'] + .003
    for z, rr, h, c in ((.68, .06, .1, None), (1.05, .07, .12, lin('#4f8296')), (1.4, .055, .09, None)): p.pot(T(X1 + .06, y, z), rr, h, col=c, mat='ceramic' if c else 'clay'); p.bush(T(X1 + .06, y + h * .88, z), 20, .11, .05, col=(.22, .42, .14)); 
    flowers(p, T(X1 + .05, y + .1, 1.05), 8, ('#e9a9a4', '#fdf8e8', '#d9603f'))
    for z, s in ((SUN['a'] - .07, 1), (SUN['b'] + .07, -1)): # short linen curtains
        def drape(u, v, s=s): tie = math.exp(-((v - .4) / .2) ** 2); k = u if s > 0 else 1 - u; return (-s * k * .24 * (.1 + tie * .5), 0, .022 * math.sin(u * 30 + v * 2))
        with p.at(right): p.sheet(.24, 1.42, 'linen', T(z + s * .06, 1.66, .06), nx=44, ny=20, bend=drape, col=lin('#efe0b8'))
    with p.at(right): p.tube([(SUN['a'] - .25, 2.38, .06), (SUN['b'] + .25, 2.38, .06)], .009, 'brass', n=10)
    # Woven runner from the door to the map, and a mat for paws and feet.
    def lay(u, v): return (0, 0, .004 * noise.noise(Vector((u * 4, v * 14, 1))) + .004)
    cols = [lin(c) for c in ('#a8522f', '#e6d6ab', '#3f6b80', '#e6d6ab', '#4d7a5a', '#e6d6ab')]; z = -1.45; i = 0
    while z < 1.05: d = (.13, .035, .09, .035, .13, .035)[i % 6]; p.sheet(.92, d + .002, 'wool', T(0, .012, z + d / 2) @ R('x', -90), nx=16, ny=3, bend=lay, col=cols[i % 6], thick=.008); z += d; i += 1
    for s, zz in ((-1, -1.45), (1, z)): [p.tube([(-.45 + k * .032, .012, zz), (-.45 + k * .032 + r.uniform(-.008, .008), .006, zz + s * .055)], .004, 'wool', n=5, col=lin('#e6d6ab')) for k in range(29)]
    small_door(p, T(-.86, 0, Z0 + .024)); lantern(p, T(0, H - .42, -.75) @ S(1.45)); garland(p); return p.finish()

def hat(p, m, col):
    with p.at(m): p.lathe([(.19, .006), (.195, .0), (.19, -.004), (.1, .004), (.095, .02), (.088, .08), (.07, .1), (0, .105)], 'wicker', n=36, wob=.006); p.lathe([(.099, .012), (.1, .03), (.095, .044)], 'linen', n=30, col=lin('#a8522f'))
def lamp(p, m):
    with p.at(m): p.lathe([(0, 0), (.06, 0), (.062, .012), (.03, .03), (.04, .09), (.045, .13), (.02, .19), (.012, .21), (.012, .25)], 'ceramic', n=28, col=lin('#4d7a5a')); p.lathe([(.12, .24), (.118, .243), (.068, .4), (.064, .4)], 'shade', n=34); p.lathe([(.121, .235), (.124, .24), (.12, .25)], 'pale', n=34)
def fern(p, m):
    r = p.r
    with p.at(m):
        for i in range(17):
            a = i * 2.4; L = r.uniform(.35, .62); up = r.uniform(.25, .75); pts = [Vector((math.cos(a) * L * t, L * up * math.sin(t * 2.2) * 1.1, math.sin(a) * L * t)) for t in [k / 11 for k in range(12)]]; p.tube(pts, .003, 'leaf', n=4, col=(.2, .34, .1))
            for k in range(2, 12):
                t = k / 11; w = .11 * math.sin(min(1, t * 1.15) * math.pi) + .015
                for s in (-1, 1): p.leaf(T(*pts[k]) @ R('y', math.degrees(-a) - 90 + 90 + s * 62 - 0) @ R('x', 90) , w, .028, col=mixc((.12, .3, .1), (.35, .5, .14), r.random() * .7), droop=.35, n=2)
def small_door(p, m):
    """For someone about as tall as a teacup."""
    with p.at(m):
        w, h = .15, .21; pts = [(-w / 2, 0), (w / 2, 0)] + [(math.cos(a) * w / 2, h - w / 2 + math.sin(a) * w / 2) for a in [k / 12 * math.pi for k in range(13)]]; big = [(x * 1.26, y * 1.13) for x, y in pts]
        p.poly(big, .016, 'oak', bevel=.004); p.poly(pts, .012, 'redwood', T(0, .002, .01), bevel=.003, axis=1); [p.box((.0014, h * .92, .002), 'black', T(x, h * .46, .0222), bevel=0) for x in (-.037, 0, .037)]
        p.lathe([(.004, 0), (.007, .005), (0, .01)], 'brass', T(.05, .1, .022) @ R('x', 90), n=12); p.lathe([(.017, 0), (.017, .003), (0, .003)], 'glow:#f3b45a:1', T(0, .152, .021) @ R('x', 90), n=20); p.tube([(math.cos(q) * .0185, .152 + math.sin(q) * .0185, .024) for q in [k / 18 * TAU for k in range(18)]], .0025, 'brass', n=5, closed=True)
        p.box((.2, .012, .07), 'stone', T(0, .004, .045), bevel=.005, wob=.003, cuts=2); p.box((.12, .005, .045), 'wool', T(0, .013, .05), bevel=.002, col=lin('#4d7a5a')); p.pot(T(-.125, 0, .035), .017, .028); p.bush(T(-.125, .024, .035), 9, .035, .016, stem=.03)
def garland(p):
    """Ivy along the beam over the map, with a few lights in it."""
    r = p.r
    for i in range(74): x = -2.0 + 4.0 * i / 73; y = 2.44 + .035 * math.sin(i * .7); [p.leaf(T(x + r.uniform(-.03, .03), y + r.uniform(-.05, .05), Z0 + .09 + r.uniform(0, .04)) @ R('z', r.uniform(0, 360)) @ R('x', r.uniform(-20, 40)), r.uniform(.05, .085), r.uniform(.035, .055), col=mixc((.12, .3, .1), (.36, .5, .15), r.random() * .7), n=3) for _ in range(3)]
    p.tube([(-2.0 + .1 * i, 2.44 + .03 * math.sin(i * .9), Z0 + .1) for i in range(41)], .006, 'beam', n=5)
    for x in (-1.0, -.93, 1.0, 1.06, -.86, .92): p.trail((x, 2.42, Z0 + .1), r.uniform(.25, .7), leaf=.05)
    for i in range(12): x = -1.85 + i * .336; p.lathe([(0, -.022), (.011, -.012), (.012, 0), (.005, .012), (0, .013)], 'glow:#ffdf9a:7', T(x, 2.37 + .02 * math.sin(i * 2), Z0 + .16), n=10)

_study = kit.make
def make(name):
    if name in ('flag', 'grout', 'mapsheet', 'ink', 'rubber'):
        k = N(name); g = k.g
        if name == 'grout': return k.finish(k.mix(k.noise(g, 30, 5, .7), lin('#6d5a44'), lin('#8f7a5c')), .95, k.noise(g, 60, 5), .5)
        if name == 'ink': return k.finish(lin('#3a2a1e'), .7, spec=.2)
        if name == 'rubber': s = k.noise(g, 14, 4, .6); return k.finish(k.mix(k.math('MULTIPLY', s, .3), k.col, (.2, .15, .1)), .38, spec=.4)
        if name == 'flag':
            a = k.noise(g, 3.2, 5, .62, .6); b = k.noise(g, 24, 6, .68); c = k.mix(k.tint, lin('#b49a78'), lin('#8b8474')); c = k.mix(k.math('MULTIPLY', a, .55), c, lin('#d0b48a')); c = k.mix(k.ramp(b, [(.36, .5), (.56, 0.0)]), c, lin('#6b5c4c')); c = k.mix(k.math('MULTIPLY', k.wear(.02), .4), c, lin('#d9c49c')); c = k.mix(k.math('MULTIPLY', k.dirt(.1), .7), c, lin('#4b3a2c')); return k.finish(c, .6, k.math('ADD', a, k.math('MULTIPLY', b, .4)), .45, .012, spec=.28)
        # aged paper: tea-brown edges, fold lines, a few stains
        u = k.n('ShaderNodeUVMap', uv_map='art').outputs[0]; xy = k.n('ShaderNodeSeparateXYZ'); k.link(u, xy.inputs[0]); U, V = xy.outputs[0], xy.outputs[1]; fib = k.noise(k.map(u, (60, 60, 1)), 3, 6, .7); blot = k.noise(k.map(u, (3, 2.2, 1)), 1.3, 5, .6, .6)
        edge = k.math('MINIMUM', k.math('MINIMUM', U, k.math('SUBTRACT', 1, U)), k.math('MINIMUM', V, k.math('SUBTRACT', 1, V))); edge = k.math('ADD', edge, k.math('MULTIPLY', k.math('SUBTRACT', blot, .5), .16))
        c = k.ramp(blot, [(.3, lin('#dcc08a')), (.5, lin('#ecd9ac')), (.7, lin('#f4e6c2'))]); c = k.mix(k.ramp(edge, [(.0, .9), (.03, .5), (.12, 0.0)]), c, lin('#a5743c')); fold = None
        for sock, spots in ((U, (.25, .5, .75)), (V, (.5,))):
            for q in spots: d = k.math('ABSOLUTE', k.math('SUBTRACT', sock, q)); f = k.ramp(d, [(.0008, 1.0), (.006, 0.0)]); fold = f if fold is None else k.math('MAXIMUM', fold, f)
        c = k.mix(k.math('MULTIPLY', fold, .5), c, lin('#a98350')); c = k.mix(k.math('MULTIPLY', fib, .16), c, lin('#b08a54')); return k.finish(c, .92, k.math('SUBTRACT', k.math('MULTIPLY', fib, .3), fold), .4, .004, spec=.05)
    return _study(name)
kit.make = make

def lights():
    light('SUN', (6, 4.4, 1.2), (0, .2, .1), 20, '#ffdba0', .03)
    light('AREA', (X1 + .5, 1.85, (SUN['a'] + SUN['b']) / 2), (-1, .7, -.3), 300, '#e4edee', 1.7, 1.5)
    light('AREA', (0, 1.5, Z1 + .5), (0, .9, -1), 190, '#ffeccb', 1.1, 2.0) # daylight through the open front door
    light('POINT', (.52, 1.12, Z0 + .22), None, 9, '#ffb868', .06); light('POINT', (0, 2.2, -.75), None, 16, '#ffbf74', .05)
    for x in (-1.2, 1.2): light('POINT', (x, 2.28, Z0 + .35), None, 2.6, '#ffc97f', .08)
def seal():
    p = Part('Seal'); p.box((9, .04, 9), 'black', T(0, -.08, 0), bevel=0); p.box((X1 - X0 + .3, .04, Z1 - Z0 + .3), 'black', T(0, H + .06, 0), bevel=0)
    for m, c, *_ in DOORS: p.box((1.1, 2.3, .02), 'black', m @ T(c, 1.1, -.2), bevel=0)
    shut(p, back, X0 - .3, X1 + .3, H + .1); shut(p, left, -Z1 - .3, -Z0 + .3, H + .1); shut(p, right, Z0 - .3, Z1 + .3, H + .1, (SUN['a'], SUN['b'], SUN['y0'], SUN['y1'])); shut(p, front, -X1 - .3, -.7, H + .1); shut(p, front, .7, X1 + .3, H + .1); shut(p, front, -.71, .71, H + .1, (-.7, .7, .0, 2.3))
    return p.finish()

if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:]; reset(); objs = [shell(), doors(), furniture()]; lights(); outlook((X1 + 3, 1.8, 1.0), 9, 5.06, 'public/painted/plates/glade.webp', -90); extra = seal()
    print('TRIS', [(o.name, sum(len(f.vertices) - 2 for f in o.data.polygons)) for o in objs])
    VIEWS = dict(home=dict(at=(.1, 1.5, 1.78), to=(0, 1.22, -1.9), fov=62, turn=.3, near=.8), tall=dict(at=(0, 1.5, 1.85), to=(0, 1.2, -1.9), fov=80, turn=.3, near=.85), door=dict(at=(0, 1.55, 2.3), to=(0, 1.42, -1.9), fov=66, turn=.05, near=.95), map=dict(at=(0, 1.6, -.5), to=(0, 1.55, -2.1), fov=50, turn=.3, near=.8, weight=.6))
    for i, (m, c, *_ ) in enumerate(DOORS): q = m @ Vector((c, 1.35, 1.0)); t = m @ Vector((c, 1.25, -.1)); VIEWS[f'd{i}'] = dict(at=tuple(q), to=tuple(t), fov=55, turn=.3, near=.8, weight=.45)
    for v in VIEWS.values(): v['box'] = (X0 + .25, .4, Z0 + .4, X1 - .25, H - .35, Z1 + .2)
    if args[0] == 'bake':
        import bake; sc = args[2] if len(args) > 2 else 'full'; big = 4096 if sc == 'full' else 1024; camera(VIEWS['home']['at'], VIEWS['home']['to'], 60, 1440, 900)
        bake.room('hall', {objs[0]: big, objs[1]: big // 2, objs[2]: big}, list(VIEWS.values()), os.path.join(ROOT, 'assets/blender/rooms'), args[1], samples=128 if sc == 'full' else 32, backing=extra)
    else:
        views = dict(home=((.1, 1.5, 1.78), (0, 1.22, -1.9), 60), left=((1.4, 1.5, 1.2), (-2.2, 1.0, .2), 55), right=((-1.4, 1.5, .8), (2.2, 1.0, .0), 58), map=((0, 1.6, -.4), (0, 1.45, -2.1), 55), tiny=((-.7, .45, -1.3), (-.88, .13, -2.1), 40))
        for v in (args[2].split(',') if len(args) > 2 else ['home']): camera(*views[v], 1200, 750); look(f'{args[1]}/hall-{v}.png', 64)
