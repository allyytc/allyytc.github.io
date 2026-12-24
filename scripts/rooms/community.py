"""The community room, upstairs at the front of the house: a long attic under the roof with two dormer windows, a round table to gather at and the pinboard of clubs and events.
x and z are the house's own (src/cottage/plan.ts); its floor is y = 0 here and the site stands it 3 m up (src/rooms/place.ts). The way in is the green door at the top of the stairs.
blender -b -P scripts/rooms/community.py -- look|bake <folder> [views|draft]"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from kit import *
import kit, json
import living as c
from living import opening, plank_door, frame, garland, hanging, pendant, pile, crock, tablelamp, sprigs, laptop, headphones, stump, pillow, throw, basket, mug, window, SHELF, PRINT, PLATE, CREAM, SAGE, OAT, BLUE, CLAY, OCHRE
from study import sketch, jar, pencil
from soft import stuff, place
X0, X1, Z0, Z1 = -1.38, 3.82, 2.4, 5.1
WAY = dict(x=2.4, w=.8, h=1.98)                            # back wall, from the hall
ART = dict(z=2.99, w=.76, h=1.88)                          # left wall, to the art room
PITCH, TOP = .95, 3.505                                    # the ceiling follows the front roof down to a low wall
ceil = lambda z: TOP - (z - Z0) * PITCH
zat = lambda y: Z0 + (TOP - y) / PITCH                     # how far forward the slope is at a height
DORMERS = (.55, 2.95); HW, EAVE, PEAK = .56, 2.1, 2.74     # each dormer: half its width, its wall and its ridge
SILL, HEAD, WW = 1.44, 2.08, .36
over = lambda d: EAVE + (HW - abs(d)) * (PEAK - EAVE) / HW # height of the dormer's own ceiling
PURLIN = dict(z=3.3, y=2.43)
BOARD = json.load(open(os.path.join(ROOT, 'src/rooms/community-board.json')))
back, left, right, front = T(0, 0, Z0), T(X0, 0, 0) @ R('y', 90), T(X1, 0, 0) @ R('y', -90), T(0, 0, Z1) @ R('y', 180)
MID = Vector((1.2, 1.2, 3.6))

def facet(p, pts, mat, axis=0, col=(1, 1, 1), to=None):
    """One flat piece, its face turned to the room (or to a point)."""
    q = [Vector(v) for v in pts]; n = (q[1] - q[0]).cross(q[2] - q[0]); mid = sum(q, Vector()) / len(q)
    if n.dot((Vector(to) if to else MID) - mid) < 0: q = q[::-1]
    b = bmesh.new(); b.faces.new([b.verts.new(v) for v in q]); p.add(b, mat, None, axis=axis, col=col)

def wall(p, m, a, b, lo, hi, s=0):
    """Plaster between two heights, either of which may follow a slope, with the unevenness of a hand-laid coat."""
    lo, hi = (f if callable(f) else (lambda x, f=f: f) for f in (lo, hi)); n = max(1, math.ceil((b - a) / .1)); rows = 14; g = bmesh.new(); cols = []
    for i in range(n + 1):
        x = a + (b - a) * i / n; l, h = lo(x), hi(x); cols.append([g.verts.new((x, l + (h - l) * q / rows, noise.noise(Vector((x * 1.3 + s, (l + (h - l) * q / rows) * 1.3, 3))) * .018 + noise.noise(Vector((x * 4 + s, (l + (h - l) * q / rows) * 4, 7))) * .005)) for q in range(rows + 1)])
    for A, B in zip(cols, cols[1:]):
        for q in range(rows): g.faces.new((A[q], B[q], B[q + 1], A[q + 1]))
    p.add(g, 'plaster', m, smooth=True)

def shell():
    p = Part('Community shell', 211); r = p.r; w = .18; z = Z0 - .02
    while z < Z1 + .05: # boards run the length of the room
        x = X0 - r.uniform(0, 1.2)
        while x < X1:
            L = r.uniform(1.2, 2.5); a, b = max(x, X0 - .05), min(x + L, X1 + .05)
            if b - a > .05:
                p.box((b - a - .004, .03, w - .005), 'floor', T((a + b) / 2, -.015 + r.uniform(-.0015, .0015), z + w / 2), bevel=.0035, axis=0)
                for xx in (a + .035, b - .035): [p.lathe([(.0045, .0005), (.004, .0015), (0, .0018)], 'iron', T(xx, 0, z + w / 2 + s), n=6) for s in (-.055, .055)]
            x += L
        z += w
    d0, d1 = WAY['x'] - WAY['w'] / 2, WAY['x'] + WAY['w'] / 2; e0, e1 = ART['z'] - ART['w'] / 2, ART['z'] + ART['w'] / 2; top = lambda x: ceil(-x) + .03
    wall(p, back, X0, d0, 0, TOP + .03); wall(p, back, d0, d1, WAY['h'] + .06, TOP + .03); wall(p, back, d1, X1, 0, TOP + .03); opening(p, back @ T(WAY['x'], 0, 0), WAY['w'], WAY['h'], .035)
    wall(p, left, -Z1, -e1, 0, top, 5); wall(p, left, -e1, -e0, ART['h'] + .06, top, 5); wall(p, left, -e0, -Z0, 0, top, 5); opening(p, left @ T(-ART['z'], 0, 0), ART['w'], ART['h'], .1, 'walnut')
    wall(p, right, Z0, Z1, 0, lambda x: ceil(x) + .03, 9)
    x = X0
    for q in DORMERS: # the low wall, rising into each dormer with its window
        wall(p, front, -(q - HW), -x, 0, ceil(Z1) + .03, 12); f = lambda u, q=q: over(-u - q) + .02
        wall(p, front, -(q + HW), -(q + WW), 0, f, 12); wall(p, front, -(q - WW), -(q - HW), 0, f, 12); wall(p, front, -(q + WW), -(q - WW), 0, SILL, 12); wall(p, front, -(q + WW), -(q - WW), HEAD, f, 12); window(p, front, -(q + WW), -(q - WW), SILL, HEAD, 2, 2); x = q + HW
        for s in (-1, 1): # cheeks, then the little gabled ceiling
            n = 8; zs = [zat(EAVE) + (Z1 - zat(EAVE)) * i / n for i in range(n + 1)]
            for a, b in zip(zs, zs[1:]): facet(p, [(q + s * HW, ceil(a), a), (q + s * HW, ceil(b), b), (q + s * HW, EAVE, b)] + ([(q + s * HW, EAVE, a)] if EAVE - ceil(a) > 1e-4 else []), 'plaster', to=(q, EAVE - .3, Z1 - .3))
            for i in range(4):
                u, v = HW * i / 4, HW * (i + 1) / 4 - .004; facet(p, [(q + s * u, over(u), zat(over(u)) - .02), (q + s * v, over(v), zat(over(v)) - .02), (q + s * v, over(v), Z1), (q + s * u, over(u), Z1)], 'pale', 2, to=(q, EAVE - .4, Z1 - .3))
            p.beam((q + s * (HW + .03), EAVE - .05, zat(EAVE - .05)), (q, PEAK + .0, zat(PEAK + .0)), .1, .08, 'beam', bevel=.014, wob=.006, cuts=4); p.beam((q + s * (HW + .02), EAVE - .04, zat(EAVE - .04)), (q + s * (HW + .02), ceil(Z1) + .02, Z1), .1, .08, 'beam', bevel=.014, wob=.006, cuts=6)
        p.box((.09, .1, Z1 - zat(PEAK)), 'beam', T(q, PEAK - .04, (Z1 + zat(PEAK)) / 2), bevel=.014, axis=2)
    wall(p, front, -X1, -x, 0, ceil(Z1) + .03, 12)
    # Boards up the slope, cut where a dormer opens.
    edges = [X0 - .02]
    for a, b in ((X0 - .02, DORMERS[0] - HW), (DORMERS[0] - HW, DORMERS[0] + HW), (DORMERS[0] + HW, DORMERS[1] - HW), (DORMERS[1] - HW, DORMERS[1] + HW), (DORMERS[1] + HW, X1 + .02)): n = max(1, round((b - a) / .2)); n += n % 2 if abs((a + b) / 2 - DORMERS[0]) < .01 or abs((a + b) / 2 - DORMERS[1]) < .01 else 0; edges += [a + (b - a) * (i + 1) / n for i in range(n)]
    for a, b in zip(edges, edges[1:]):
        q = next((q for q in DORMERS if abs((a + b) / 2 - q) < HW), None); a += .0025; b -= .0025; za, zb = (zat(over(a - q)), zat(over(b - q))) if q is not None else (Z1 + .03, Z1 + .03)
        k = 5; A = [Z0 - .02 + (za - Z0 + .02) * i / k for i in range(k + 1)]; B = [Z0 - .02 + (zb - Z0 + .02) * i / k for i in range(k + 1)]
        g = bmesh.new(); rows = [(g.verts.new((a, ceil(u), u)), g.verts.new((b, ceil(v), v))) for u, v in zip(A, B)]; [g.faces.new((s[0], s[1], t[1], t[0])) for s, t in zip(rows, rows[1:])]; p.add(g, 'pale', None, axis=2)
    for x in (X0 + .06, DORMERS[0] - HW - .02, DORMERS[0] + HW + .02, 1.75, DORMERS[1] - HW - .02, DORMERS[1] + HW + .02): # rafters
        last = zat(EAVE - .05) if any(abs(abs(x - q) - HW - .02) < .001 for q in DORMERS) else Z1; p.beam((x, ceil(Z0) - .06, Z0), (x, ceil(last) - .06, last), .11, .13, 'beam', bevel=.018, wob=.01, cuts=8)
    p.box((X1 - X0 + .1, .19, .17), 'beam', T((X0 + X1) / 2, PURLIN['y'], PURLIN['z']), bevel=.024, wob=.018, cuts=14)
    for x, s in ((X0 + .06, 1), (X1 - .06, -1)): p.beam((x + .0 * s, 1.9, PURLIN['z'] + .0), (x + .5 * s, PURLIN['y'] - .06, PURLIN['z']), .1, .09, 'beam', up=(0, 0, 1), bevel=.014)
    # Timber along the tall wall and in the corners.
    p.box((X1 - X0, .16, .11), 'beam', T((X0 + X1) / 2, 2.72, Z0 + .03), bevel=.018, wob=.012, cuts=12)
    for x in (X0 + .05, 1.83, X1 - .05): p.box((.14, TOP, .1), 'beam', T(x, TOP / 2, Z0 + .02), bevel=.016, wob=.01, cuts=9)
    for a, b in (((1.86, 2.98), (2.5, 3.46)), ((1.8, 2.98), (1.2, 3.46)), ((-1.28, 2.98), (-.7, 3.46))): p.beam((a[0], a[1], Z0 + .025), (b[0], b[1], Z0 + .025), .1, .07, 'beam', up=(0, 0, 1), bevel=.012)
    # Boards to sitting height, with a rail.
    for a, b, m in ((X0, d0 - .1, back), (d1 + .1, X1, back), (-Z1, -e1 - .1, left), (-e0 + .1, -Z0, left), (Z0, Z1, right), (-X1, -X0, front)):
        if b - a < .04: continue
        n = max(1, round((b - a) / .14)); q = (b - a) / n
        for i in range(n): p.box((q - .004, .72, .018), 'oak', m @ T(a + q * (i + .5), .4, .012 + r.uniform(-.0015, .0015)), bevel=.005, axis=1)
        p.box((b - a, .045, .045), 'walnut', m @ T((a + b) / 2, .78, .022), bevel=.01); p.box((b - a, .11, .03), 'walnut', m @ T((a + b) / 2, .055, .02), bevel=.008)
    return p.finish()

def boxes(p, m, sizes, seed=1):
    """A short stack of games in their boxes: (width, depth, height, colour)."""
    r = random.Random(seed); y = 0
    with p.at(m):
        for w, d, h, col in sizes:
            with p.at(T(0, y, 0) @ R('y', r.uniform(-5, 5))): p.box((w, h * .96, d), 'paper', T(0, h / 2, 0), bevel=.004, col=mixc(lin(col), (0, 0, 0), .25)); p.box((w + .005, h * .72, d + .005), 'paper', T(0, h * .63, 0), bevel=.004, col=lin(col)); p.box((w * .5, h * .3, .002), 'paper', T(0, h * .62, d / 2 + .003), bevel=0, col=(.86, .78, .58))
            y += h + .001
    return y

def case(p, m, w, h, d, ys, bays, fill, wood='oak'):
    """An open low case; fill(bay, shelf, from, to, y) puts things in it."""
    with p.at(m):
        for i in range(bays + 1): p.box((.035, h - .02, d), wood, T(-w / 2 + w * i / bays, h / 2 - .01, d / 2), bevel=.006, axis=1)
        p.box((w + .1, .045, d + .05), wood, T(0, h, d / 2 + .012), bevel=.013, wob=.003, cuts=9); p.box((w, h - .03, .014), 'walnut', T(0, h / 2, .009), bevel=0, axis=1); p.box((w - .02, .06, d - .04), wood, T(0, .03, d / 2), bevel=.004)
        for j, y in enumerate(ys):
            p.box((w, .028, d - .01), wood, T(0, y, d / 2), bevel=.005)
            for i in range(bays): fill(i, j, -w / 2 + w * i / bays + .03, -w / 2 + w * (i + 1) / bays - .03, y + .015)

def furniture():
    p = Part('Community furniture', 223); r = p.r
    # A long low case under the board.
    def fill(i, j, a, b, y):
        d = .34; books = lambda s, e, t=(.17, .25): p.shelf_books(s, e, y, d - .03, T(0, 0, d - .02), tall=t, palette=SHELF)
        if (i, j) == (0, 0): basket(p, T((a + b) / 2, y, .18) @ S(1, 1, .8), .17, .22)
        elif (i, j) == (1, 0): books(a, b, (.2, .27))
        elif (i, j) == (2, 0): boxes(p, T((a + b) / 2 - .02, y, .18), ((.4, .27, .07, '#59693c'), (.38, .26, .06, '#a9532d'), (.36, .25, .05, '#c9a254')), 3)
        elif (i, j) == (3, 0): basket(p, T((a + b) / 2, y, .18) @ S(1, 1, .8), .17, .22)
        elif (i, j) == (0, 1): books(a, b)
        elif (i, j) == (1, 1): boxes(p, T(a + .19, y, .18), ((.33, .25, .06, '#3f5941'), (.31, .24, .05, '#d2b27c'), (.3, .23, .045, '#8a3d26')), 5); crock(p, T(b - .09, y, .2), '#c9b489', .9)
        elif (i, j) == (2, 1): books(a, b)
        else: books(a, a + .3); p.lathe([(0, 0), (.05, 0), (.07, .05), (.06, .12), (.03, .16), (.034, .18), (0, .17)], 'ceramic', T(b - .1, y, .18), n=30, col=lin('#a9532d'))
    case(p, T(.45, 0, Z0 + .03), 2.34, .74, .34, (.06, .4), 4, fill)
    # Under the eaves, either side of the window seat.
    def low(i, j, a, b, y):
        d = .27
        if (i + j) % 3 == 1: p.shelf_books(a, a + (b - a) * .55, y, d - .03, T(0, 0, d - .02), tall=(.15, .22), palette=SHELF); crock(p, T(b - .1, y, .15), '#a9bb95' if i else '#b4774a', .9)
        else: p.shelf_books(a, b, y, d - .03, T(0, 0, d - .02), tall=(.15, .23), palette=SHELF)
    case(p, front @ T(-1.73, 0, .03), 1.04, .62, .27, (.06, .34), 2, low); case(p, front @ T(.68, 0, .03), 1.2, .62, .27, (.06, .34), 2, low)
    # The window seat, and a chest under the other window.
    for q in DORMERS:
        with p.at(T(q, 0, Z1 - .29)):
            p.box((2 * HW - .03, .04, .56), 'oak', T(0, .4, 0), bevel=.01, wob=.003, cuts=5); p.box((2 * HW - .05, .36, .03), 'oak', T(0, .2, -.25), bevel=.006); [p.box((.44, .24, .014), 'walnut', T(s * .25, .2, -.27), bevel=.006) for s in (-1, 1)]; [p.lathe([(.008, 0), (.016, .012), (0, .02)], 'brass', T(s * .25, .27, -.277) @ R('x', -90), n=14) for s in (-1, 1)]
            stuff(p, T(0, .475, 0), (2 * HW - .06, .12, .53), 'cloth', SAGE if q < 1 else mixc(OAT, CREAM, .5), box=.07, press=9, grow=.03, n=50, seed=60 + int(q))
            if q < 1: pillow(p, T(-.36, .69, .1) @ R('y', 35) @ R('x', 66), .4, 'cloth', 61, CLAY); pillow(p, T(.36, .69, .12) @ R('y', -30) @ R('x', 64), .42, 'cloth', 62, OCHRE)
            else: pillow(p, T(.33, .67, .14) @ R('y', -30) @ R('x', 64), .38, 'cloth', 64, BLUE)
    # A round table of five boards, low enough to sit round on the floor.
    with p.at(T(.42, 0, 3.62) @ R('y', 12)):
        q, h, n = .62, .41, 5
        for i in range(n):
            a, b = -q + 2 * q * i / n + .001, -q + 2 * q * (i + 1) / n - .001; edge = lambda z: math.sqrt(max(0, q * q - z * z)); zs = [a + (b - a) * k / 12 for k in range(13)]; pts = [(edge(z), -z) for z in zs][::-1] + [(-edge(z), -z) for z in zs]; pts = [v for k, v in enumerate(pts) if k == 0 or (Vector(v) - Vector(pts[k - 1])).length > 1e-4]; pts = pts[:-1] if (Vector(pts[0]) - Vector(pts[-1])).length < 1e-4 else pts
            p.poly(pts, .042, 'oak', T(0, h - .042, 0) @ R('x', -90), bevel=.007, axis=0)
        for s in (-1, 1): p.box((.06, .05, .9), 'walnut', T(s * .28, h - .066, 0), bevel=.01, axis=2); [p.lathe([(0, 0), (.018, 0), (.021, .012), (.032, h - .07), (0, h - .06)], 'walnut', T(s * .31, 0, t * .34) @ R('z', s * 9) @ R('x', -t * 9), n=20) for t in (-1, 1)]
    # Cushions to sit on.
    for i, (x, z, s, turn, mat, col) in enumerate(((-.55, 3.46, .6, 14, 'cloth', CLAY), (-.22, 4.24, .56, 40, 'fleece', mixc(CREAM, (1, 1, 1), .2)), (.96, 4.34, .58, -18, 'cloth', OCHRE), (1.42, 3.66, .6, 8, 'cloth', SAGE))): stuff(p, T(x, .13, z) @ R('y', turn), (s, .2, s), mat, col, box=.1, press=12, grow=.03, n=40, seed=70 + i)
    # A rag rug: strips of old cloth woven into bands.
    cols = ['#d8c59a', '#cdb888', '#59693c', '#d8c59a', '#b98a52', '#dcca9f', '#cdb888', '#a9532d', '#dcca9f', '#d2bd8e', '#6f7c4c', '#dcca9f']; w, x, i = .034, -1.02, 0
    while x < 1.92:
        band = lin(cols[(i // 4) % len(cols)]); col = mixc(band, (1, .95, .85) if i % 2 else (.2, .15, .1), .1); e = r.uniform(-.012, .012); p.tube([(x + .004 * math.sin(k * 1.7 + i), .013 + .0035 * math.sin(k * 2.1 + i * 3.1), 2.92 + e + (1.6 - e * .5) * k / 22) for k in range(23)], .019, 'wool', n=6, col=col); x += w; i += 1
    # A stump with a lamp in the far corner, and a big wound pouf by the way in.
    stump(p, T(-1.06, 0, 4.42), .2, .46)
    with p.at(T(3.42, 0, 3.72)):
        prof = [(.27, .03), (.325, .075), (.35, .125), (.358, .175), (.352, .225), (.332, .273), (.297, .315), (.25, .338), (.2, .35), (.15, .356), (.1, .358), (.05, .358)]
        for k, (q, y) in enumerate(prof): p.tube([(math.cos(a) * q, y + .002 * math.sin(a * 5 + k), math.sin(a) * q) for a in [i / 80 * TAU for i in range(80)]], .0275, 'wool', n=8, col=mixc(SAGE, OAT, .75 if k % 4 == 3 else .15), closed=True)
        p.lathe([(0, .02), (.27, .02), (.33, .1), (.33, .24), (.26, .32), (0, .35)], 'wool', n=40, col=SAGE)
    # The ledge on the beam.
    p.box((3.06, .032, .24), 'oak', T(.2, 2.815, Z0 + .13), bevel=.007, wob=.003, cuts=8)
    return p.finish()

def board(p):
    """Cork in an oak frame. The papers are painted here with their shadows; the site lays the photographs and names on them, so they stay sharp."""
    q = BOARD['board']; w, h = q['w'], q['h']; pw, ph = BOARD['paper']; r = p.r
    with p.at(T(q['x'], q['y'], Z0 + .02)):
        p.box((w, h, .02), 'cork', T(0, 0, .012), bevel=0)
        for s in (-1, 1): p.box((.06, h + .12, .05), 'oak', T(s * (w / 2 + .03), 0, .022), bevel=.01, axis=1, wob=.003, cuts=5); p.box((w + .14, .06, .054), 'oak', T(0, s * (h / 2 + .03), .022), bevel=.01, wob=.003, cuts=8)
        for i, k in enumerate(BOARD['cards']):
            with p.at(T(k['x'], k['y'], .03) @ R('z', k['turn'])): p.box((pw, ph, .0025), 'paper', bevel=.0006, col=(.93, .87, .74)); p.lathe([(.006, 0), (.0115, .004), (.0115, .011), (.0075, .015), (0, .0165)], 'ceramic', T(0, ph / 2 - .013, .006) @ R('x', 90), n=16, col=lin(('#a9532d', '#59693c', '#c08c36', '#3f5941')[i % 4]))
        # Scraps round the edges: notes, a leaf, a ticket.
        for x, y, a, b, t, col in ((-.95, -.19, .1, .1, 8, '#e3c168'), (.96, -.3, .1, .1, -6, '#b9c78f'), (.9, -.13, .09, .09, 5, '#e0a27c')): p.sheet(a, b, 'paper', T(x, y, .0265) @ R('z', t), nx=4, ny=6, col=lin(col), bend=lambda u, v: (0, 0, .001 + .02 * max(0, .5 - v) ** 2)); [p.box((a * .55 * r.uniform(.6, 1), .0016, .0004), 'black', T(x, y + .02 - .016 * j, .0285 + .001 * j) @ R('z', t), bevel=0, col=(.3, .2, .12)) for j in range(3)]
    # The sign over it, hung on two cords.
    with p.at(T(q['x'], 2.46, Z0 + .055)):
        p.box((1.06, .19, .028), 'walnut', bevel=.012, wob=.004, cuts=7); p.words('Leadership', .15, 'chalk', T(0, .006, .0165), font=c.FONT, depth=.0014); [p.tube([(s * .44, .09, .0), (s * .44, .2, .0)], .004, 'pale', n=5) for s in (-1, 1)]

def lights_on(p, a, b, n, sag, seed=1):
    """Small bulbs on a cord from a to b."""
    a, b = Vector(a), Vector(b); pts = [a.lerp(b, i / 24) - Vector((0, sag * math.sin(math.pi * i / 24), 0)) for i in range(25)]; p.tube(pts, .0026, 'cloth', n=4, col=lin('#4a4035'))
    for i in range(n): q = a.lerp(b, (i + .5) / n) - Vector((0, sag * math.sin(math.pi * (i + .5) / n), 0)); p.lathe([(.006, 0), (.006, -.012), (0, -.012)], 'black', T(*q), n=8); p.lathe([(0, 0), (.012, .008), (.0145, .022), (.007, .036), (0, .038)], 'glow:#ffdc9a:9', T(*(q - Vector((0, .048, 0)))), n=10)

def details():
    p = Part('Community details', 227); r = p.r; board(p)
    lights_on(p, (-1.3, 2.36, Z0 + .13), (.45, 2.33, Z0 + .13), 9, .06); lights_on(p, (.45, 2.33, Z0 + .13), (1.8, 2.36, Z0 + .13), 7, .06); lights_on(p, (X0 + .06, 2.3, PURLIN['z'] + .12), (1.2, 2.32, PURLIN['z'] + .12), 13, .12); lights_on(p, (1.2, 2.32, PURLIN['z'] + .12), (X1 - .1, 2.3, PURLIN['z'] + .12), 13, .12)
    # Along the case: lamp, a record player, tea for whoever comes, plants.
    y, z = .764, Z0 + .22
    tablelamp(p, T(-.55, y, z - .02), .8, '#59693c'); p.pot(T(1.46, y, z - .02), .085, .12, col=lin('#b0683f')); p.bush(T(1.46, y + .11, z - .02), 30, .15, .06, col=(.17, .33, .1)); [p.trail((1.48 + r.uniform(-.06, .08), y + .11, z + .06), r.uniform(.25, .62), leaf=.05) for _ in range(6)]
    with p.at(T(.0, y, z)): # record player
        p.box((.42, .1, .31), 'walnut', T(0, .055, 0), bevel=.012, seg=3); p.box((.39, .006, .28), 'plastic', T(0, .108, 0), bevel=.002, col=lin('#e6dac0')); p.lathe([(0, 0), (.128, 0), (.128, .006), (0, .007)], 'black', T(-.045, .112, 0), n=56); [p.tube([(-.045 + math.cos(a) * q, .1195, math.sin(a) * q) for a in [i / 48 * TAU for i in range(48)]], .0007, 'iron', n=3, closed=True) for q in (.06, .08, .1, .12)]
        p.lathe([(0, 0), (.042, 0), (.042, .002), (0, .0022)], 'paper', T(-.045, .119, 0), n=30, col=lin('#c08c36')); p.lathe([(0, 0), (.016, 0), (.016, .018), (0, .02)], 'brass', T(.15, .11, -.1), n=16); p.tube([(.15, .134, -.1), (.145, .134, .03), (.09, .128, .07)], .0035, 'brass', n=6); [p.lathe([(0, 0), (.012, 0), (.011, .01), (0, .011)], 'brass', T(.15 + s * .02, .11, .11), n=14) for s in (-1, 1)]
    with p.at(T(.78, y, z + .02)): # a tray with a pot of tea
        p.box((.5, .012, .27), 'pale', T(0, .008, 0), bevel=.005); [p.box((.5, .028, .012), 'pale', T(0, .018, s * .135), bevel=.004) for s in (-1, 1)]
        with p.at(T(-.11, .015, -.01)): g = lin('#8f9a62'); p.lathe([(0, 0), (.05, 0), (.075, .03), (.082, .065), (.066, .105), (.034, .12), (.03, .126), (0, .128)], 'ceramic', n=36, col=g); p.lathe([(.008, 0), (.013, .012), (0, .022)], 'ceramic', T(0, .126, 0), n=14, col=g); p.tube([(.07, .05, 0), (.105, .07, 0), (.13, .11, 0)], lambda t: .015 - .007 * t, 'ceramic', n=10, col=g); p.tube([(-.064, .1, 0), (-.11, .1, 0), (-.115, .05, 0), (-.074, .035, 0)], .006, 'ceramic', n=8, col=g)
        for x, q, col in ((.08, -.05, '#c98c6c'), (.16, .045, '#ece3d2')): mug(p, T(x, .015, q) @ R('y', x * 400), lin(col), .034, .07)
    # What was left on the table.
    with p.at(T(.42, .41, 3.62)):
        laptop(p, T(-.18, 0, .12) @ R('y', 152), PLATE + 'meadow.webp'); mug(p, T(.13, 0, -.28), lin('#c98c6c'), .038, .08)
        with p.at(T(.25, .003, .06) @ R('y', -28)): p.box((.25, .008, .33), 'paper', T(0, .003, 0), bevel=.002, col=(.92, .87, .75)); sketch(p, T(0, .0084, 0) @ R('x', -90), .19, .25)
        for x, q, a, col in ((.02, .4, 12, '#e3c168'), (.11, .43, -8, '#b9c78f')): p.sheet(.075, .075, 'paper', T(x, .0015, q) @ R('y', a) @ R('x', -90), nx=4, ny=4, col=lin(col), bend=lambda u, v: (0, 0, .001 + .012 * max(0, v - .5) ** 2))
        p.lathe([(0, .004), (.05, 0), (.09, .025), (.112, .055), (.106, .056), (.08, .028), (0, .014)], 'oak', T(-.14, 0, -.36), n=36); [p.lathe([(0, -.012), (.022, -.009), (.026, 0), (.022, .008), (0, .011)], 'clay', T(-.14 + math.cos(k * 2.4) * .045 * (k % 3) * .7, .035 + .012 * (k // 4), -.36 + math.sin(k * 2.4) * .045 * (k % 3) * .7) @ R('x', r.uniform(-25, 25)), n=14, col=lin('#c98f4e')) for k in range(11)]
        jar(p, T(.33, 0, -.3), lin('#8f9a62'), .036, .09); pencil(p, T(.13, .006, .2) @ R('y', 62), lin('#a9532d')); p.lathe([(0, 0), (.036, 0), (.05, .03), (.046, .075), (.026, .1), (.03, .112), (0, .1)], 'ceramic', T(.05, 0, -.06), n=30, col=lin('#ece3d2')); sprigs(p, T(.05, .1, -.06), 7, .26, col='#64803f', spread=.6, seed=81)
    # Sills: herbs in the light.
    for q, row in ((DORMERS[0], ((-.24, .05, .08, '#b0683f'), (.02, .06, .09, '#ece3d2'), (.25, .048, .075, '#8f9a62'))), (DORMERS[1], ((-.2, .055, .085, '#8f9a62'), (.2, .06, .09, '#b0683f')))):
        for x, a, h, col in row: p.pot(T(q + x, SILL + .004, Z1 + .05), a, h, col=lin(col)); p.bush(T(q + x, SILL + h, Z1 + .05), 24, .12, .045, col=(.2, .38, .13), stem=.07); [p.trail((q + x + r.uniform(-.04, .04), SILL + h, Z1 - .03), r.uniform(.12, .4), out=(0, 0, -1), leaf=.042) for _ in range(3)]
        garland(p, (q - HW + .04, EAVE - .02, Z1 - .09), (q + HW - .04, EAVE - .02, Z1 - .09), -.12, 60, .05, 6, long=(.1, .42), out=(0, 0, -1), seed=90 + int(q)); garland(p, (q - HW - .02, EAVE - .02, zat(EAVE) - .06), (q, PEAK, zat(PEAK) - .06), .0, 44, .05, 3, long=(.08, .26), out=(0, 0, -1), seed=93 + int(q))
        for s in (-1, 1): # short linen at the window
            with p.at(front @ T(-q - s * (WW + .09), HEAD + .08, .07)): c.curtain(p, T(0, 0, 0), .78, .17, -s * -1, lin('#ecdab2'), 3 + s)
        with p.at(front @ T(-q, HEAD + .1, .07)): p.tube([(-HW + .05, 0, 0), (HW - .05, 0, 0)], .008, 'brass', n=8)
    # On the cases under the eaves.
    ey = .665
    p.pot(T(1.42, ey, 4.94), .075, .11, col=lin('#59693c'), mat='ceramic'); p.bush(T(1.42, ey + .1, 4.94), 26, .12, .05, col=(.2, .36, .13)); pile(p, T(1.98, ey, 4.92), ((.18, .24, .03, '#a9532d'), (.17, .22, .026, '#ebe3d2'), (.15, .2, .022, '#3f5941')), 51); p.pot(T(-.35, ey, 4.93), .085, .13, col=lin('#b0683f')); p.bush(T(-.35, ey + .12, 4.93), 28, .14, .055, col=(.18, .34, .11)); [p.trail((-.35 + r.uniform(-.06, .06), ey + .12, 4.84), r.uniform(.2, .55), out=(0, 0, -1), leaf=.05) for _ in range(6)]
    # The far wall: a tall plant, pictures under the slope, a lamp.
    p.pot(T(-1.0, 0, 3.78), .2, .32, col=lin('#7d8f84'), mat='ceramic'); place(p, T(-1.0, .28, 3.78) @ S(.86), 'pachira_aquatica_01', parts=['bark_c', 'leaves_c'], leaf=True, tris=14000, sway=.8, gain=1.35)
    tablelamp(p, T(-1.06, .465, 4.42), .8, '#8a4a28'); place(p, T(-1.08, 0, 2.62) @ S(.52), 'potted_plant_02', cut=True, tris=11000, leaf=True, sway=.5, gain=1.35)
    with p.at(left): frame(p, T(-3.92, 1.36, .03), .52, .29, PLATE + 'glade.webp', 'walnut', mount=.04, edge=.03); frame(p, T(-2.99, 2.36, .03), .62, .35, PLATE + 'forest.webp', 'walnut', mount=.045, edge=.032)
    with p.at(right): frame(p, T(3.1, 1.62, .03), .74, .42, PLATE + 'stream.webp', 'walnut', mount=.045, edge=.032); frame(p, T(3.72, 1.5, .03), .24, .31, PRINT + 'fern.png', 'walnut', mount=.03, edge=.024)
    with p.at(back): frame(p, T(3.36, 1.72, .03), .3, .385, PRINT + 'mushrooms.png', 'walnut', mount=.03, edge=.024)
    # The ledge up on the beam, and everything that climbs or hangs.
    ly = 2.832
    with p.at(T(0, 0, Z0)):
        for a, b in ((-1.2, -.62), (.06, .72), (1.2, 1.7)): p.shelf_books(a, b, ly, .2, T(0, 0, .22), tall=(.17, .26), palette=SHELF)
        for x, q, col in ((-.42, .085, '#b0683f'), (.92, .09, '#8f9a62')): p.pot(T(x, ly, .13), q, q * 1.4, col=lin(col)); p.bush(T(x, ly + q * 1.4, .13), 30, .17, .065, col=(.17, .33, .1)); [p.trail((x + r.uniform(-.08, .08), ly + .11, .2), r.uniform(.2, .5), out=(r.uniform(-.4, .4), 0, 1), leaf=.055) for _ in range(7)]
    P = PURLIN; garland(p, (X0 + .1, P['y'] + .1, P['z'] + .02), (X1 - .1, P['y'] + .1, P['z'] + .02), .02, 250, .062, 12, long=(.1, .34), out=(0, 0, 1), seed=101)
    hanging(p, T(-.98, P['y'] - .08, P['z']), .2, .12, 13, (.25, .75), 105)
    pendant(p, T(-.2, 2.02, P['z']), .22, .24); p.tube([(-.2, 2.26, P['z']), (-.2, P['y'] - .08, P['z'])], .004, 'cloth', n=5, col=lin('#4a3a2a'))
    p.pot(T(3.6, 0, 4.72), .15, .24, col=lin('#b0683f')); place(p, T(3.6, .2, 4.72) @ S(.5), 'pachira_aquatica_01', parts=['bark_c', 'leaves_c'], leaf=True, tris=9000, sway=.6, gain=1.3)
    return p.finish()

def leaf():
    """The red door to the art room. It swings away from you, so it is a piece of its own."""
    p = Part('Community leaf', 229); p.tag = 3; w, h = ART['w'], ART['h']; hw = w / 2
    with p.at(left @ T(-ART['z'], 0, -.085)):
        plank_door(p, Matrix(), w, h, 'redwood')
        for y in (.34, 1.42): p.box((w - .08, .12, .026), 'redwood', T(0, y, -.012), bevel=.008, wob=.003, cuts=4)
        p.beam((-hw + .07, .42, -.01), (hw - .07, 1.34, -.01), .11, .024, 'redwood', up=(0, 0, 1), bevel=.007); p.lathe([(.02, 0), (.018, .02), (.013, .03), (.03, .048), (.032, .064), (0, .075)], 'brass', T(hw - .09, .98, 0) @ R('x', -90), n=22)
    return p.finish()

_prev = kit.make
def make(name):
    if name != 'cork': return _prev(name)
    k = N(name); P = k.world(); a = k.noise(P, 130, 4, .7); b = k.noise(P, 34, 5, .65); s = k.math('ADD', k.math('MULTIPLY', a, .6), k.math('MULTIPLY', b, .4)); return k.finish(k.ramp(s, [(.34, lin('#6f4524')), (.46, lin('#a9743f')), (.58, lin('#c99657')), (.72, lin('#ddb174'))]), .95, s, .5, .002, spec=.05)
kit.make = make

def lights():
    light('SUN', (-1.3, 5.2, 5.4), (0, 0, 0), 24, '#ffe0a8', .02)
    for q, e in zip(DORMERS, (230, 170)): light('AREA', (q, 1.95, Z1 + .5), (q - .1, .5, 3.1), e, '#dfeaf0', .72, .7)
    light('POINT', (-.2, 2.08, PURLIN['z']), None, 24, '#ffc27a', .06); light('POINT', (-.55, 1.12, Z0 + .22), None, 9, '#ffb768', .06); light('POINT', (-1.06, .84, 4.42), None, 10, '#ffb768', .06)
    for x in (-.9, 0, .9, 1.6): light('POINT', (x, 2.24, Z0 + .28), None, 3.4, '#ffcf8c', .05)
    light('AREA', (1.3, .3, 3.6), (1.2, 3, 3.3), 12, '#ffdfb4', 4, 1.6); light('AREA', (3.5, 2.0, 4.0), (.4, 1.2, 2.9), 26, '#ffe2ba', .9, .9); light('AREA', (WAY['x'], 1.4, Z0 - .5), (2.5, .6, 3.8), 20, '#ffd9a0', .7, 1.7); light('POINT', (2.6, 2.5, 2.9), None, 9, '#ffc988', .08)

def covers():
    """Dark sheets under the boards and over the slope, so no crack shows the garden. The site gets the same ones."""
    out = [((X0 - .1, -.04, Z0 - .1), (X1 + .1, -.04, Z0 - .1), (X1 + .1, -.04, Z1 + .1), (X0 - .1, -.04, Z1 + .1))]; q = lambda *v: out.append(v if len(v) == 4 else (*v, v[-1])); up = lambda z: ceil(z) + .05; far = Z1 + .06; low = zat(PEAK) - .06
    for a, b, z in ((X0 - .08, DORMERS[0] - HW - .02, far), (DORMERS[0] - HW - .02, DORMERS[0] + HW + .02, low), (DORMERS[0] + HW + .02, DORMERS[1] - HW - .02, far), (DORMERS[1] - HW - .02, DORMERS[1] + HW + .02, low), (DORMERS[1] + HW + .02, X1 + .08, far)): q((a, up(Z0 - .06), Z0 - .06), (b, up(Z0 - .06), Z0 - .06), (b, up(z), z), (a, up(z), z))
    for d in DORMERS:
        for s in (-1, 1): # along each valley, then over the dormer itself
            w = HW + .02; e = zat(EAVE); q((d, up(low), low), (d + s * w, up(low), low), (d + s * w, up(e), e)); q((d, up(low), low), (d + s * w, up(e), e), (d + s * w, up(e), far), (d, up(low), far))
    return out
def seal():
    p = Part('Seal')
    for v in covers(): facet(p, v if v[2] != v[3] else v[:3], 'black')
    return p.finish()

HOME = ((3.3, 1.52, 3.86), (1.0, 1.2, 3.36))
VIEWS = dict(home=dict(at=HOME[0], to=HOME[1], fov=56, turn=.3, near=.75), tall=dict(at=(2.75, 1.5, 4.15), to=(1.5, 1.34, 3.35), fov=76, turn=.25, near=.8), board=dict(at=(.5, 1.52, 4.3), to=(.45, 1.64, Z0), fov=52, turn=.2, near=.8))
for v in VIEWS.values(): v['box'] = (X0 + .3, .6, Z0 + .3, X1 - .25, 1.75, 4.55)
WALK = (((2.42, 1.5, 2.1), (2.5, 1.35, 5)), ((2.42, 1.5, 2.75), (2.0, 1.35, 5)), ((2.55, 1.5, 3.35), (.6, 1.3, 4.4)), ((2.85, 1.5, 3.9), (0, 1.3, 3.6)), ((2.75, 1.5, 3.7), (1.9, 1.35, 2.2)), ((2.5, 1.5, 3.1), (2.4, 1.35, 1.0)))   # in and out again (src/rooms/stairs.ts)
for i, (a, b) in enumerate(WALK): VIEWS[f'step{i}'] = dict(at=a, to=b, fov=66, turn=.18, near=.92, weight=.7)

WALLS = [*c.behind('x', X0 - .05, Z0, Z1, 0, lambda z: ceil(z) + .03, (ART['z'] - ART['w'] / 2 - .06, ART['z'] + ART['w'] / 2 + .06, 0, ART['h'] + .09)), *c.behind('x', X1 + .05, Z0, Z1 + .06, 0, lambda z: ceil(z) + .03), *c.behind('z', Z1 + .05, X0 - .06, X1 + .06, 0, ceil(Z1) + .09)]
for d in DORMERS: # beside and over each dormer: the low wall under its window, round the panes, and behind its cheeks
    WALLS += c.behind('z', Z1 + .055, d - HW - .02, d + HW + .02, ceil(Z1), EAVE + .03, (d - WW - .03, d + WW + .03, SILL - .03, HEAD + .03)); WALLS.append([(d - HW - .02, EAVE + .02, Z1 + .055), (d + HW + .02, EAVE + .02, Z1 + .055), (d + .01, PEAK + .05, Z1 + .055), (d - .01, PEAK + .05, Z1 + .055)])
    WALLS += [[(d + s * (HW + .015), ceil(zat(EAVE)) - .01, zat(EAVE)), (d + s * (HW + .015), ceil(Z1) - .01, Z1 + .05), (d + s * (HW + .015), EAVE + .05, Z1 + .05), (d + s * (HW + .015), EAVE + .05, zat(EAVE + .05))] for s in (-1, 1)]
BACKING = covers()
PARTS = dict(shell=shell, furniture=furniture, details=details, leaf=leaf)
ART_STEPS = (((2.2, 1.5, 3.5), (-1.4, 1.35, 3.1)), ((.6, 1.5, 3.1), (-1.4, 1.35, 3.0)), ((-.9, 1.5, 3.0), (-3, 1.3, 3.2)), ((-1.0, 1.5, 3.0), (1.2, 1.3, 3.3)), ((.4, 1.5, 3.05), (2.6, 1.35, 2.9)))   # to the art room and back
for i, (a, b) in enumerate(ART_STEPS): VIEWS[f'art{i}'] = dict(at=a, to=b, fov=66, turn=.16, near=.94, weight=.6, box=(X0 + .3, .6, Z0 + .3, X1 - .25, 1.75, 4.55))
if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:]; blends = os.path.join(ROOT, 'assets/blender/rooms')
    if args[0] == 'join': import bake; bake.join('community', list(PARTS), blends, args[1], [*BACKING, *WALLS]); sys.exit()
    reset(); objs = [f() for f in PARTS.values()]; lights(); dark = seal()
    print('TRIS', [(o.name, sum(len(f.vertices) - 2 for f in o.data.polygons)) for o in objs], flush=True)
    if args[0] == 'bake': # one piece at a time: bake <folder> <piece> [draft], then join <folder>
        import bake; draft = 'draft' in args; big = 1024 if draft else 4096; camera(*HOME, 56, 1440, 900); only = next(n for n in PARTS if n in args)
        bake.room('community', {o: big // 4 if n == 'leaf' else big for n, o in zip(PARTS, objs) if n == only}, list(VIEWS.values()), blends, args[1], samples=24 if draft else 64, extra=objs + [dark], only=only)
    else:
        outlook((1.7, 1.2, Z1 + 3.2), 9, 5.06, 'public/painted/plates/glade.webp', 180); views = {k: (v['at'], v['to'], v['fov']) for k, v in VIEWS.items()}; views.update(left=((2.3, 1.45, 2.75), (.2, 1.15, 4.7), 66), hall=((3.0, 1.55, 3.3), (.3, 1.2, 3.75), 66), near=((1.3, 1.45, 3.9), (.1, .7, 3.1), 60), over=((1.2, 7, 3.7), (1.2, 0, 3.6), 50))
        for n in (args[2].split(',') if len(args) > 2 else ['home']): full = n in ('home', 'board'); camera(*views[n], *((1200, 750) if full else (430, 800) if n == 'tall' else (800, 500))); look(f'{args[1]}/community-{n}.png', 40 if full else 24)
