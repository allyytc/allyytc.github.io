"""The study, upstairs at the back of the house: a timbered workroom under the roof, a long desk below the window, and a door to the stairs.
Its floor is y = 0 here; the site stands it at the top of the stairs (src/rooms/place.ts). blender -b -P scripts/rooms/study.py -- look|bake [out]"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from kit import *
import surfaces
X0, X1, Z0, Z1, H = -2.75, 2.75, -2.3, 2.7, 2.85
WIN = dict(x0=-2.05, x1=-.55, y0=1.02, y1=2.3)          # back wall, over the desk
SIDE = dict(z0=.35, z1=1.75, y0=.95, y1=2.3)            # left wall
WAY = dict(z=2.0, w=.9, h=2.06)                         # right wall, to the landing
SKY = dict(x0=.45, x1=1.55, z0=-.62, z1=.38)            # in the slope of the roof
LOW, RISE, RIDGE, FALL = 2.66, .5, 1.65, .95            # the ceiling follows the roof: low over the desk, high in the middle
ceil = lambda z: LOW + RISE * (min(z, RIDGE) - Z0) - max(0, z - RIDGE) * FALL
DESK = dict(x0=-1.95, x1=1.55, z0=-2.24, z1=-1.42, top=.765)

def shell():
    p = Part('Study shell', 11); r = p.r
    # Boards, laid toward the window in uneven lengths.
    w = .19; x = X0
    while x < X1:
        z = Z0 - r.uniform(0, 1.2)
        while z < Z1:
            L = r.uniform(1.1, 2.3); a, b = max(z, Z0 - .05), min(z + L, Z1 + .05)
            if b - a > .05:
                p.box((w - .005, .03, b - a - .004), 'floor', T(x + w / 2, -.015 + r.uniform(-.0015, .0015), (a + b) / 2), bevel=.0035, axis=2)
                for zz in (a + .035, b - .035):
                    for s in (-.06, .06): p.lathe([(.0045, .0005), (.004, .0015), (0, .0018)], 'iron', T(x + w / 2 + s, 0, zz), n=6)
            z += L
        x += w
    # Lime-plastered walls, rising to the slope of the roof; openings are built from strips around them.
    def wall(a, b, y0, y1, m, s=0):
        if b - a > .01 and y1 - y0 > .01: p.sheet(b - a, y1 - y0, 'plaster', m @ T((a + b) / 2, (y0 + y1) / 2, 0), nx=max(2, int((b - a) * 10)), ny=max(2, int((y1 - y0) * 10)), bend=lambda u, v: (0, 0, noise.noise(Vector(((a + (b - a) * u) * 1.3 + s, (y0 + (y1 - y0) * v) * 1.3, 3))) * .018 + noise.noise(Vector(((a + (b - a) * u) * 4 + s, (y0 + (y1 - y0) * v) * 4, 7))) * .005))
    def rake(m, sign, a, b, s): # the wall above head height, cut to the slope
        n = int((b - a) / .1); n += n % 2; b2 = bmesh.new(); cols = []
        for i in range(n + 1): x = a + (b - a) * i / n; top = ceil(x * sign) + .03; k = max(2, int((top - LOW) / .12) + 1); cols.append([b2.verts.new((x, LOW + (top - LOW) * q / 12, noise.noise(Vector((x * 1.3 + s, (LOW + (top - LOW) * q / 12) * 1.3, 3))) * .018 + noise.noise(Vector((x * 4 + s, (LOW + (top - LOW) * q / 12) * 4, 7))) * .005)) for q in range(13)])
        for A, B in zip(cols, cols[1:]):
            for q in range(12): b2.faces.new((A[q], B[q], B[q + 1], A[q + 1]))
        p.add(b2, 'plaster', m, smooth=True)
    back, left, right, front = T(0, 0, Z0), T(X0, 0, 0) @ R('y', 90), T(X1, 0, 0) @ R('y', -90), T(0, 0, Z1) @ R('y', 180); D = WAY; d0, d1 = D['z'] - D['w'] / 2, D['z'] + D['w'] / 2
    W = WIN; wall(X0, W['x0'], 0, LOW + .05, back); wall(W['x1'], X1, 0, LOW + .05, back); wall(W['x0'], W['x1'], 0, W['y0'], back); wall(W['x0'], W['x1'], W['y1'], LOW + .05, back)
    G = SIDE; wall(-Z1, -G['z1'], 0, LOW, left, 5); wall(-G['z0'], -Z0, 0, LOW, left, 5); wall(-G['z1'], -G['z0'], 0, G['y0'], left, 5); wall(-G['z1'], -G['z0'], G['y1'], LOW, left, 5); rake(left, -1, -Z1, -Z0, 5)
    wall(Z0, d0, 0, LOW, right, 9); wall(d0, d1, D['h'] + .06, LOW, right, 9); wall(d1, Z1, 0, LOW, right, 9); rake(right, 1, Z0, Z1, 9); wall(-X1, X1, 0, ceil(Z1) + .05, front, 12)
    cottage.opening(p, right @ T(D['z'], 0, 0), D['w'], D['h'], 0)
    # Boards up the slope of the roof, round a skylight, on rafters; tie beams cross the room at head height and the space above is open.
    def slope(a, b, z0, z1, mat='pale', t=.025, lift=.0125, w=None): # a board from z0 to z1 along the ceiling
        A, B = Vector(((a + b) / 2, ceil(z0) + lift, z0)), Vector(((a + b) / 2, ceil(z1) + lift, z1)); p.beam(A, B, b - a, t, mat, bevel=.005)
    x = X0 - .02; K = SKY
    while x < X1:
        e = x + .225
        for z0, z1 in ((Z0 - .05, RIDGE), (RIDGE, Z1 + .05)):
            if z0 < 0 and e > K['x0'] - .02 and x < K['x1'] + .02: slope(x, e - .005, z0, K['z0']); slope(x, e - .005, K['z1'], z1)
            else: slope(x, e - .005, z0, z1)
        x = e
    for x in (-2.68, -1.72, -.76, .3, 1.7, 2.68): slope(x - .065, x + .065, Z0, RIDGE + .04, 'beam', .15, -.07); slope(x - .065, x + .065, RIDGE - .04, Z1, 'beam', .15, -.07)
    p.box((X1 - X0 + .1, .24, .17), 'beam', T(0, ceil(RIDGE) - .16, RIDGE), bevel=.024, wob=.018, cuts=12); p.box((X1 - X0, .17, .15), 'beam', T(0, ceil(-.75) - .15, -.75), bevel=.02, wob=.014, cuts=10)
    for z in (-.3, RIDGE): p.box((X1 - X0 + .1, .2, .17), 'beam', T(0, H - .09, z), bevel=.022, wob=.016, cuts=12)
    for x in (-1.3, 1.3): p.beam((x, H - .02, RIDGE), (x * .06, ceil(RIDGE) - .24, RIDGE), .13, .12, 'beam', up=(0, 0, 1), bevel=.018, wob=.01, cuts=5)
    p.box((.17, ceil(RIDGE) - H, .15), 'beam', T(0, (ceil(RIDGE) + H) / 2 - .1, RIDGE), bevel=.02, wob=.01, cuts=5)
    with p.at(T(0, ceil((K['z0'] + K['z1']) / 2), (K['z0'] + K['z1']) / 2) @ R('x', -math.degrees(math.atan(RISE))) @ T((K['x0'] + K['x1']) / 2, 0, 0)): # the skylight: a deep pale frame with one bar
        w, d = K['x1'] - K['x0'], (K['z1'] - K['z0']) * math.sqrt(1 + RISE ** 2)
        for s in (-1, 1): p.box((.04, .28, d + .06), 'creamwood', T(s * (w / 2 + .01), .1, 0), bevel=.006, axis=2); p.box((w + .1, .28, .04), 'creamwood', T(0, .1, s * (d / 2 + .01)), bevel=.006); p.box((.09, .03, d + .2), 'oak', T(s * (w / 2 + .05), -.03, 0), bevel=.008, axis=2); p.box((w + .2, .03, .09), 'oak', T(0, -.03, s * (d / 2 + .05)), bevel=.008)
        p.box((.05, .05, d), 'creamwood', T(0, .19, 0), bevel=.007, axis=2)
    # Timber frame.
    for x, z in ((X0 + .06, Z0 + .06), (X1 - .06, Z0 + .06), (X0 + .06, Z1 - .06), (X1 - .06, Z1 - .06)): (lambda h: p.box((.17, h, .17), 'beam', T(x, h / 2, z), bevel=.018, wob=.012, cuts=8))(ceil(z))
    for x in (-.32,): p.box((.15, LOW, .1), 'beam', T(x, LOW / 2, Z0 + .02), bevel=.016, wob=.01, cuts=8)
    p.box((X1 - X0, .15, .1), 'beam', T(0, 2.52, Z0 + .02), bevel=.016, wob=.01, cuts=10)
    for x, s in ((X0, 1), (X1, -1)):
        p.box((.1, .15, Z1 - Z0), 'beam', T(x + .02 * s, 2.52, .2), bevel=.016, wob=.01, cuts=10)
        for z in (.18, 1.92) if s > 0 else (-.35, 1.36): p.box((.1, ceil(z), .15), 'beam', T(x + .02 * s, ceil(z) / 2, z), bevel=.016, wob=.01, cuts=8)
    p.beam((.0, 2.46, Z0 + .03), (-.28, 1.9, Z0 + .03), .1, .06, 'beam', up=(0, 0, 1), bevel=.012); p.beam((2.6, 1.75, Z0 + .03), (1.95, 2.48, Z0 + .03), .1, .07, 'beam', up=(0, 0, 1), bevel=.012)
    # Wainscot, rail and skirting.
    for a, b, m in ((X0, X1, back), (-Z1, -Z0, left), (Z0, d0 - .1, right), (d1 + .1, Z1, right), (-X1, X1, front)):
        x = a
        while x < b - .02: q = min(b, x + .135); p.box((q - x - .003, .78, .018), 'greenwood', m @ T((x + q) / 2, .43, .012), bevel=.005, axis=1); x = q
        p.box((b - a, .05, .045), 'greenwood', m @ T((a + b) / 2, .84, .02), bevel=.01); p.box((b - a, .11, .03), 'greenwood', m @ T((a + b) / 2, .055, .02), bevel=.008)
    # Stones showing through where the plaster has worn away.
    for cx, cy, m, rad in ((2.3, 1.15, back, .42), (-1.9, 1.35, right @ R('y', 0), .38), (-2.45, 1.2, back, .22)):
        for i in range(26):
            a, d = i * 2.4, rad * math.sqrt((i + .5) / 26) * r.uniform(.8, 1.1); x, y = cx + math.cos(a) * d * 1.1, cy + round(math.sin(a) * d / .085) * .085
            if y > .9: p.box((r.uniform(.1, .19), .078, .05), 'stone', m @ T(x, y, r.uniform(-.018, -.006)) @ R('z', r.uniform(-3, 3)), bevel=.016, wob=.012, cuts=1, seg=2)
    window(p, back, W['x0'], W['x1'], W['y0'], W['y1'], 4, 3); window(p, left, -G['z1'], -G['z0'], G['y0'], G['y1'], 4, 3)
    return p.finish()

def window(p, m, a, b, y0, y1, nx, ny, wood='creamwood'):
    w, h, cx, cy, d = b - a, y1 - y0, (a + b) / 2, (y0 + y1) / 2, .22
    with p.at(m @ T(cx, cy, 0)):
        for s in (-1, 1): p.box((.012, h, d), 'plaster', T(s * w / 2, 0, -d / 2), bevel=0, axis=1)
        p.box((w, .012, d), 'plaster', T(0, h / 2, -d / 2), bevel=0); p.box((w + .16, .045, d + .14), 'oak', T(0, -h / 2 - .02, -d / 2 + .06), bevel=.012, wob=.003, cuts=5)
        for s in (-1, 1): p.box((.075, h + .1, .035), wood, T(s * (w / 2 + .035), .02, .012), bevel=.008)
        p.box((w + .2, .09, .045), wood, T(0, h / 2 + .05, .016), bevel=.01)
        z = -d + .035
        for s in (-1, 1): p.box((.05, h, .045), wood, T(s * (w / 2 - .025), 0, z), bevel=.007)
        for s in (-1, 1): p.box((w, .05, .045), wood, T(0, s * (h / 2 - .025), z), bevel=.007)
        for i in range(1, nx): p.box((.055 if i * 2 == nx else .022, h - .08, .036), wood, T(-w / 2 + w * i / nx, 0, z), bevel=.005)
        for j in range(1, ny): p.box((w - .08, .022, .034), wood, T(0, -h / 2 + h * j / ny, z), bevel=.005)
        p.lathe([(.011, 0), (.013, .01), (.006, .014), (.006, .025), (.013, .03), (0, .036)], 'brass', T(.03, -.06, z + .024) @ R('x', 90), n=10)

def furniture():
    p = Part('Study furniture', 23); r = p.r; D = DESK; top = D['top']; cx, cz = (D['x0'] + D['x1']) / 2, (D['z0'] + D['z1']) / 2
    # Desk: three thick planks, a bank of drawers, a trestle.
    dz = (D['z1'] - D['z0']) / 3
    for i in range(3): p.box((D['x1'] - D['x0'], .05, dz - .002), 'oak', T(cx, top - .025, D['z0'] + dz * (i + .5)), bevel=.007, wob=.003, cuts=12)
    p.box((D['x1'] - D['x0'] - .12, .085, .028), 'oak', T(cx, top - .095, D['z1'] - .06), bevel=.006)
    with p.at(T(D['x1'] - .32, 0, cz)):
        p.box((.52, .66, .68), 'greenwood', T(0, .36, 0), bevel=.008, axis=1)
        for i, (y, h) in enumerate(((.6, .13), (.44, .15), (.22, .25))):
            p.box((.45, h, .022), 'greenwood', T(0, y - .005, .345), bevel=.007, axis=0); p.box((.39, h - .055, .008), 'greenwood', T(0, y - .005, .356), bevel=.004)
            for s in (-.1, .1) if i == 2 else (0,): p.lathe([(.006, 0), (.006, .012), (.015, .018), (.017, .026), (.01, .032), (0, .033)], 'brass', T(s, y, .36) @ R('x', 90), n=14)
        for sx in (-1, 1):
            for sz in (-1, 1): p.lathe([(.024, .04), (.03, .025), (.02, 0), (0, 0)], 'walnut', T(sx * .22, 0, sz * .3), n=12)
    for x in (D['x0'] + .16, D['x0'] + 1.25):
        for z, s in ((D['z0'] + .09, 1), (D['z1'] - .1, -1)): p.beam((x, top - .05, z + .04 * s), (x, 0, z - .02 * s), .065, .065, 'oak', up=(1, 0, 0), bevel=.009)
        p.box((.05, .06, D['z1'] - D['z0'] - .2), 'oak', T(x, .2, cz), bevel=.008)
    p.box((1.1, .05, .06), 'oak', T(D['x0'] + .7, .2, cz), bevel=.008)
    chair(p, T(.36, 0, -.72) @ R('y', 202)); bookcase(p); reading_corner(p); rug(p)
    # Long shelf over the desk.
    for y, a, b in ((1.98, -.12, 2.32),):
        p.box((b - a, .034, .23), 'oak', T((a + b) / 2, y, Z0 + .135), bevel=.007, wob=.003, cuts=8)
        for x in (a + .2, b - .22): p.poly([(0, 0), (.2, 0), (.19, -.03), (.06, -.09), (.03, -.2), (0, -.21)], .035, 'oak', T(x + .017, y - .017, Z0 + .03) @ R('y', -90), bevel=.005, axis=1)
        p.shelf_books(a + .06, a + .74, y + .018, .2, T(0, 0, Z0 + .22)); p.shelf_books(a + 1.46, b - .32, y + .018, .2, T(0, 0, Z0 + .22), tall=(.15, .22))
    return p

def chair(p, m):
    with p.at(m):
        for i in range(5):
            with p.at(R('y', 72 * i)): p.beam((0, .1, 0), (0, .045, .27), .04, .035, 'walnut', bevel=.01); p.lathe([(0, 0), (.02, .004), (.024, .022), (.02, .04), (0, .044)], 'iron', T(0, 0, .275), n=12)
        p.lathe([(.03, .08), (.034, .13), (.02, .15), (.02, .36), (.05, .4), (.06, .415)], 'iron', n=16)
        p.poly([(math.cos(a) * .235 * (1.0 if math.sin(a) < 0 else .96), math.sin(a) * .225) for a in [i / 26 * TAU for i in range(26)]], .035, 'walnut', T(0, .415, 0) @ R('x', 90) @ T(0, 0, -.035), bevel=.01)
        p.cushion((.4, .07, .38), 'linen', T(0, .485, 0), col=lin('#4d7a5a'), puff=.55)
        # Curved back on turned spindles.
        arc = lambda t, y, k=0: (math.sin(t) * (.235 + k), y, -math.cos(t) * (.225 + k) + .01)
        n = 11
        for i in range(n):
            t = -1.45 + 2.9 * i / (n - 1); a, b = Vector(arc(t, .43, -.02)), Vector(arc(t, .73 if abs(t) > .7 else .73, .025)); p.tube([a.lerp(b, q) for q in (0, .25, .5, .75, 1)], lambda q: .008 + .005 * math.sin(q * math.pi), 'walnut', n=7)
        ring = [arc(-1.75 + 3.5 * i / 22, .745 - (.06 * max(0, abs(-1.75 + 3.5 * i / 22) - 1.1)), .03) for i in range(23)]; p.tube(ring, lambda q: .02 - .003 * math.cos(q * TAU), 'walnut', n=10)
        crest = [arc(-.75 + 1.5 * i / 12, .8, .035) for i in range(13)]; p.tube(crest, lambda q: .026 * math.sin(.35 + q * 2.44) + .006, 'walnut', n=10)

def bookcase(p):
    """Tall case on the left wall, full of books, with a small ladder leaning on it."""
    r = p.r; z0, z1, d, h = -2.12, -.02, .3, 2.36; m = T(X0 + .02, 0, 0) @ R('y', 90)  # local x runs from z1 to z0
    a, b = -z1, -z0
    with p.at(m):
        for x in (a, (a + b) / 2, b): p.box((.04, h, d), 'oak', T(x, h / 2, d / 2), bevel=.006, axis=1)
        p.box((b - a + .14, .06, d + .06), 'oak', T((a + b) / 2, h + .02, d / 2 + .01), bevel=.014); p.box((b - a + .06, .1, d + .02), 'oak', T((a + b) / 2, .05, d / 2 + .005), bevel=.01)
        p.box((b - a, h, .015), 'walnut', T((a + b) / 2, h / 2, .008), bevel=0, axis=1)
        ys = [.1, .47, .82, 1.13, 1.43, 1.74, 2.05]
        for y in ys:
            p.box((b - a - .03, .03, d - .01), 'oak', T((a + b) / 2, y, d / 2), bevel=.005)
        half = (b - a) / 2
        for i, y in enumerate(ys):
            for k in (0, 1):
                s, e = a + k * half + .035, a + (k + 1) * half - .035
                if (i, k) == (3, 0): # a little gap for treasures
                    p.shelf_books(s, s + .42, y + .016, d - .03, T(0, 0, d - .02), tall=(.16, .24)); p.lathe([(0, 0), (.05, 0), (.052, .008), (.02, .018), (.016, .05), (.012, .06)], 'brass', T(s + .62, y + .015, .16), n=18); p.lathe([(math.sin(q / 14 * math.pi) * .072, .13 - math.cos(q / 14 * math.pi) * .072) for q in range(15)], 'ceramic', T(s + .62, y + .015, .16), col=lin('#4f8296')); p.tube([(s + .62 + math.cos(q) * .08 * math.cos(.4), y + .145 + math.sin(q) * .08, .16 + math.cos(q) * .08 * math.sin(.4)) for q in [i2 / 20 * math.pi - 1.57 for i2 in range(21)]], .003, 'brass', n=6)
                elif (i, k) == (4, 1): p.shelf_books(s + .3, e, y + .016, d - .03, T(0, 0, d - .02), tall=(.16, .24)); p.pot(T(s + .14, y + .015, .15), .06, .1); p.bush(T(s + .14, y + .11, .15), 18, .1, .045, stem=.09)
                elif (i, k) == (0, 1): basket(p, T(s + .24, y + .016, .15), .15, .2); p.shelf_books(s + .47, e, y + .016, d - .03, T(0, 0, d - .02), tall=(.22, .3))
                else: p.shelf_books(s, e, y + .016, d - .03, T(0, 0, d - .02), tall=(.17, .26) if i else (.22, .31))
        for x, s in ((a + .3, .17), (a + 1.2, .2)): p.pot(T(x, h + .05, .17), s * .5, s * .8)
        p.bush(T(a + .3, h + .17, .17), 20, .17, .07, col=(.14, .32, .12)); p.box((.34, .16, .22), 'pale', T(a + .72, h + .13, .17) @ R('y', 6), bevel=.008); p.lathe([(0, 0), (.05, 0), (.075, .05), (.08, .13), (.04, .19), (.035, .23), (.045, .245), (.03, .24), (0, .2)], 'ceramic', T(a + 1.62, h + .05, .16), col=lin('#c98b4c'))
        for q in range(5): p.trail((a + 1.2 + r.uniform(-.09, .09), h + .2, .2 + r.uniform(0, .05)), r.uniform(.35, .95), out=(r.uniform(-.5, .5), 0, 1), leaf=.055)
        p.bush(T(a + 1.2, h + .2, .17), 12, .09, .06)
        for x in (.0, .36): p.beam((a + .5 + x, 0, d + .52), (a + .5 + x, 2.12, d + .02), .045, .026, 'pale', up=(1, 0, 0), bevel=.007)
        for i in range(7): t = (i + .7) / 7.6; p.box((.36, .022, .07), 'pale', T(a + .68, 2.12 * t, d + .52 - .5 * t), bevel=.006)

def basket(p, m, r, h, col='wicker'):
    """A plain wall inside, and round it real strands passing in front of and behind the stakes."""
    wall = lambda t: r * (.84 + .16 * min(1, t * 1.25))
    with p.at(m):
        p.lathe([(0, .004), (r * .78, .002), (r * .82, .02), (r * .92, h * .5), (r * .97, h), (r * .92, h), (r * .87, h * .5), (r * .76, .03), (0, .03)], 'wicker', n=36, wob=.003)
        rows, stakes, step = max(7, round(h / .024)), 15, h / max(7, round(h / .024))
        for j in range(rows):
            t = (j + .5) / rows
            p.tube([(math.cos(i / 60 * TAU) * (wall(t) + .0055 * math.cos(i / 60 * TAU * stakes + j * math.pi)), t * h + .004, math.sin(i / 60 * TAU) * (wall(t) + .0055 * math.cos(i / 60 * TAU * stakes + j * math.pi))) for i in range(61)], step * .5, 'wicker', n=4)
        for q in range(2): p.tube([(math.cos(i / 48 * TAU) * r * 1.0, h + .006 + .007 * math.sin(i / 48 * TAU * 14 + q * math.pi), math.sin(i / 48 * TAU) * r * 1.0) for i in range(49)], .0085, 'wicker', n=5)


def reading_corner(p):
    """Right side: a deep armchair, a lamp and a low table."""
    r = p.r
    with p.at(T(1.92, 0, .28) @ R('y', -52)):
        g = lin('#9c5a34')
        for sx in (-1, 1):
            for sz in (-1, 1): p.lathe([(.018, 0), (.02, .02), (.03, .1), (.034, .14)], 'walnut', T(sx * .32, 0, sz * .3), n=12)
        p.box((.78, .2, .72), 'linen', T(0, .24, 0), bevel=.05, seg=4, col=g, wob=.006, cuts=3); p.cushion((.56, .2, .62), 'linen', T(0, .42, .05), col=g, puff=.6)
        for s in (-1, 1): p.box((.17, .4, .7), 'linen', T(s * .36, .42, .02), bevel=.075, seg=5, col=g, wob=.01, cuts=3); p.lathe([(0, 0), (.088, 0), (.09, .01), (.09, .66), (.088, .67), (0, .67)], 'linen', T(s * .37, .6, -.31) @ R('x', 90), col=g, wob=.005)
        p.box((.74, .72, .2), 'linen', T(0, .66, -.31) @ R('x', -12), bevel=.085, seg=5, col=g, wob=.012, cuts=4, axis=0); p.cushion((.4, .17, .36), 'linen', T(.03, .69, -.13) @ R('x', 74) @ R('y', 8), col=lin('#e2cf9f'), puff=.7)
        # a throw over one arm
        def over(u, v): # down the outside, round the arm, and a little way down the inside, with soft folds
            along = v * .74; fold = .007 * math.sin(u * 17 + 1) + .004 * math.sin(u * 31 + v * 4); z = .07 + (u - .5) * (.4 + .03 * math.sin(v * 5)); rr = .112 + fold * .6
            if along < .3: x, y = -.372 - rr - .012 * (1 - along / .3) - fold, .3 + along
            elif along < .3 + math.pi * .1: a = (along - .3) / .1; x, y = -.372 - math.cos(a) * rr, .6 + math.sin(a) * rr
            else: d = along - .3 - math.pi * .1; x, y = -.372 + rr + d * .35, .6 - d * .8
            return x - (u - .5) * .4, y - (v - .5) * .74, z
        p.sheet(.4, .74, 'wool', nx=20, ny=26, col=lin('#c9b27c'), bend=over, thick=.008)
        for i in range(26): u = (i + .5) / 26; x, y, z = over(u, 0); x += (u - .5) * .4; y -= .37; p.tube([(x, y + .004, z), (x - .003, y - .045 + r.uniform(-.008, .008), z + r.uniform(-.006, .006))], .0028, 'wool', n=4, col=lin('#ded09f'))
        for v0 in (.1, .15): # two woven bands across the end
            q = [over(i / 16, v0) for i in range(17)]; p.tube([(x + (i / 16 - .5) * .4 - .004, y + (v0 - .5) * .74, z) for i, (x, y, z) in enumerate(q)], .006, 'wool', n=5, col=lin('#7f9a78'))
    with p.at(T(2.38, 0, .98)): # floor lamp
        p.lathe([(0, 0), (.13, 0), (.135, .012), (.06, .03), (.02, .045), (.012, .08), (.012, 1.38), (.02, 1.4), (.008, 1.42)], 'brass', n=24)
        p.lathe([(.19, 1.33), (.185, 1.335), (.105, 1.57), (.1, 1.57)], 'shade', n=36); p.lathe([(.192, 1.325), (.196, 1.332), (.19, 1.345)], 'brass', n=36)
    with p.at(T(1.5, 0, .95)): # three-legged table with tea
        p.lathe([(0, .5), (.2, .5), (.212, .512), (.205, .528), (0, .53)], 'walnut', n=32)
        for i in range(3): a = i * TAU / 3 + .4; p.beam((math.cos(a) * .08, .5, math.sin(a) * .08), (math.cos(a) * .17, 0, math.sin(a) * .17), .03, .03, 'walnut', bevel=.009)
        p.lathe([(0, 0), (.05, .002), (.066, .01), (.068, .013), (.03, .007), (0, .007)], 'ceramic', T(.06, .53, .05), col=lin('#e8dcc0')); mug(p, T(.06, .537, .05), lin('#4f8296'), .034, .06); p.book(.2, .14, .03, BOOKS[4], T(-.07, .545, .06) @ R('y', 24) @ R('z', -90) @ T(0, -.1, 0)); p.book(.18, .13, .022, BOOKS[8], T(-.07, .571, .06) @ R('y', 4) @ R('z', -90) @ T(0, -.09, 0))
    basket(p, T(2.35, 0, -.52), .19, .3)
    for i in range(7): a = i * 2.4; p.tube([(2.35 + math.cos(a) * .06, .1, -.52 + math.sin(a) * .06), (2.35 + math.cos(a) * .13, .62 + r.uniform(-.1, .12), -.52 + math.sin(a) * .13)], .021, 'paper', n=12, col=lin(r.choice(['#e8dcc0', '#d9c79c', '#7fa3ad', '#efe6cd'])))
    # pictures and a clock on the right wall
    m = T(X1 - .02, 0, 0) @ R('y', -90)
    p.art(.52, .36, 'img:public/painted/plates/meadow.webp', m @ T(.35, 1.62, 0), 'walnut', .035); p.art(.26, .34, 'img:public/painted/plates/forest.webp', m @ T(.88, 1.72, 0), 'oak', .025); p.art(.24, .2, 'img:public/painted/plates/stream.webp', m @ T(.86, 1.32, 0), 'creamwood', .022)
    with p.at(m @ T(-.75, 1.98, 0)): p.lathe([(0, 0), (.15, 0), (.155, .02), (.14, .035), (.135, .025), (0, .025)], 'walnut', R('x', 90), n=40); p.lathe([(.133, .0), (0, .002)], 'paper', T(0, 0, .026) @ R('x', 90), n=40, col=(.88, .82, .68)); [p.box((.004, .018, .002), 'black', T(math.sin(i * TAU / 12) * .112, math.cos(i * TAU / 12) * .112, .03) @ R('z', -30 * i), bevel=0) for i in range(12)]; p.box((.007, .075, .002), 'black', T(0, 0, .032) @ R('z', -300) @ T(0, .035, 0), bevel=0); p.box((.005, .1, .002), 'black', T(0, 0, .034) @ R('z', -60) @ T(0, .047, 0), bevel=0)

def rug(p):
    """Round braided rug: oat wool with bands of moss, straw and rust."""
    cols = [lin(c) for c in ('#d8c59a', '#cdb888', '#6f7c4c', '#dcca9f', '#d2bd8e', '#b98a52', '#d8c59a', '#cdb888', '#59693c', '#dcca9f', '#d2bd8e', '#a9653c')]; w = .052
    for i, c in enumerate(cols * 2):
        q = .03 + i * w
        if q > 1.16: break
        n = max(16, int(q * 56)); p.tube([(-.15 + math.cos(a) * q * 1.18, .016 + .003 * math.sin(a * 9 + i), .55 + math.sin(a) * q) for a in [k / n * TAU for k in range(n)]], .0275, 'wool', n=6, col=c, closed=True)

def mug(p, m, col, r=.04, h=.09):
    with p.at(m): p.lathe([(0, .004), (r * .8, 0), (r * .92, .008), (r, h * .4), (r, h), (r * .93, h), (r * .92, h * .8), (0, h * .8)], 'ceramic', col=col, n=30); p.tube([(r * .95, h * .75, 0), (r * 1.45, h * .78, 0), (r * 1.62, h * .5, 0), (r * 1.35, h * .22, 0), (r * .9, h * .2, 0)], .006, 'ceramic', n=8, col=col)

def desk_things(p):
    r = p.r; top = DESK['top']
    # Computer: a pale-shelled screen on a wooden foot.
    with p.at(T(.4, top, -1.98) @ R('y', -4)):
        p.box((.7, .46, .035), 'plastic', T(0, .36, 0), bevel=.016, seg=4, col=lin('#efe7d3')); p.box((.65, .385, .006), 'black', T(0, .375, .018), bevel=.004); p.box((.12, .2, .03), 'plastic', T(0, .11, -.035) @ R('x', -8), bevel=.01, col=lin('#e4dac2')); p.box((.3, .018, .19), 'oak', T(0, .009, -.01), bevel=.008)
        for x, y, c, a in ((-.33, .54, '#f2d06b', 5), (-.335, .46, '#a9cf93', -4), (.335, .2, '#f0b29a', 7)): p.sheet(.062, .062, 'paper', T(x, y, .021) @ R('z', a), nx=3, ny=4, bend=lambda u, v: (0, 0, .012 * (1 - v) ** 2), col=lin(c))
    p.box((.92, .004, .4), 'leather', T(.4, top + .002, -1.62), bevel=.0018, col=lin('#5a3a26'))
    with p.at(T(.33, top + .004, -1.6)): # keyboard with separate round-shouldered keys
        p.box((.44, .02, .15), 'oak', T(0, .012, 0), bevel=.008)
        for j, (n, off) in enumerate(((13, 0), (13, .006), (12, .012), (11, .02))):
            for i in range(n): p.box((.027, .014, .026), 'plastic', T(-.192 + off + i * .031, .028 - j * .001, -.045 + j * .029), bevel=.005, seg=2, col=lin('#c98b4c') if (i, j) in ((0, 0), (n - 1, 2)) else lin('#f0e8d6') if 0 < i < n - 1 else lin('#c5cfc0'))
        p.box((.17, .014, .024), 'plastic', T(0, .023, .068), bevel=.005, col=lin('#f0e8d6'))
    with p.at(T(.72, top + .004, -1.58) @ R('y', -8)): p.cushion((.062, .036, .104), 'plastic', T(0, .012, 0), col=lin('#f0e8d6'), puff=.75, n=16); p.box((.004, .006, .018), 'iron', T(0, .032, -.026), bevel=.002)
    p.tube([(.72, top + .012, -1.64), (.74, top + .008, -1.76), (.66, top + .006, -1.86), (.62, top + .006, -1.98)], .0025, 'plastic', n=6, col=lin('#c5cfc0'))
    # Banker's lamp.
    with p.at(T(1.14, top, -1.98)):
        p.lathe([(0, 0), (.085, 0), (.09, .01), (.05, .022), (.016, .035), (.01, .06), (.01, .34), (.016, .35), (0, .36)], 'brass', n=28); p.tube([(0, .34, 0), (0, .39, .03), (-.02, .41, .09)], .006, 'brass', n=8)
        p.lathe([(.05, .075), (.075, .06), (.1, .02), (.112, -.02), (.108, -.022), (.094, .02), (.06, .06)], 'lampshade', T(-.02, .37, .1) @ R('x', 12), n=36, sq=.72)
    mug(p, T(-.14, top, -1.56), lin('#e8dcc0')); jar(p, T(-.36, top, -2.0)); jar(p, T(1.36, top, -1.72), lin('#4f8296'), .038, .1)
    # Open notebook, pencil, loose drawings under a stone.
    with p.at(T(-.62, top, -1.68) @ R('y', 14)):
        p.box((.44, .008, .29), 'cloth', T(0, .004, 0), bevel=.003, col=BOOKS[1])
        for s in (-1, 1): p.sheet(.205, .27, 'paper', T(s * .106, .012, 0) @ R('x', -90), nx=12, ny=2, col=(.9, .84, .7), bend=lambda u, v, s=s: (0, 0, .014 * math.sin((1 - u if s > 0 else u) * 2.6) ** .8 if 0 < u < 1 or True else 0)); p.box((.2, .008, .268), 'pages', T(s * .106, .01, 0), bevel=.002, col=(.86, .78, .6), axis=2)
        for s in (-1, 1):
            for k in range(8): p.box((.15 * r.uniform(.5, 1), .0006, .0018), 'black', T(s * .106 - .01, .028, -.1 + k * .024), bevel=0)
    pencil(p, T(-.5, top + .032, -1.62) @ R('y', 62), lin('#d9a441'))
    for i, (x, z, a, c) in enumerate(((-1.12, -1.72, 9, '#efe6cd'), (-1.2, -1.78, -6, '#e2d3a8'), (-1.06, -1.62, 21, '#efe6cd'), (-1.0, -1.8, -14, '#a9c3c8'))): p.sheet(.21, .29, 'paper', T(x, top + .002 + i * .0016, z) @ R('y', a) @ R('x', -90), nx=8, ny=8, col=lin(c), bend=lambda u, v, i=i: (0, 0, .018 * max(0, u + v - 1.45) ** 1.5 * (i + 1)))
    sketch(p, T(-1.06, top + .0085, -1.62) @ R('y', 21) @ R('x', -90)); p.lathe([(0, 0), (.03, .002), (.036, .012), (.026, .024), (0, .028)], 'stone', T(-1.13, top + .01, -1.7), n=14, wob=.004)
    p.lathe([(0, 0), (.02, 0), (.022, .004), (.022, .05), (.018, .056), (0, .056)], 'ceramic', T(-.86, top, -2.02), col=lin('#27343d')); pencil(p, T(-1.3, top + .006, -1.6) @ R('y', -30), lin('#94352b')); pencil(p, T(-.88, top + .006, -1.52) @ R('y', 80), lin('#4d7564'))
    for i, (h, w, t, c, a) in enumerate(((.24, .17, .034, 9, 5), (.22, .16, .026, 2, -7), (.2, .15, .03, 0, 12), (.17, .12, .02, 7, -3))): p.book(h, w, t, BOOKS[c], T(-1.58, top + sum((.034, .026, .03, .02)[:i]) + t / 2, -1.72) @ R('y', a + 80) @ R('z', -90) @ T(0, -h / 2, w / 2))
    # Sill: pots and a watering can catching the light.
    y = WIN['y0'] + .003
    for x, rr, h in ((-1.86, .062, .1), (-1.32, .075, .12), (-.78, .055, .09)): p.pot(T(x, y, Z0 - .06), rr, h)
    p.bush(T(-1.86, y + .09, Z0 - .06), 22, .12, .03, col=(.2, .42, .16), stem=.12); p.bush(T(-1.32, y + .11, Z0 - .06), 26, .13, .07, stem=.16); p.bush(T(-.78, y + .08, Z0 - .06), 18, .09, .045, col=(.28, .42, .12)); flowers(p, T(-1.32, y + .11, Z0 - .06), 7); 
    for k in range(4): p.trail((-.78 + r.uniform(-.05, .05), y + .09, Z0 + .01), r.uniform(.12, .24), leaf=.035)
    can(p, T(-1.6, y, Z0 - .02) @ R('y', 150), .7)
    # Shelf objects between the books.
    sy = 2.0
    p.pot(T(.86, sy, Z0 + .13), .062, .1); p.bush(T(.86, sy + .1, Z0 + .13), 12, .09, .05)
    for k in range(7): p.trail((.86 + r.uniform(-.07, .07), sy + .1, Z0 + .19), r.uniform(.2, .75), out=(r.uniform(-.4, .4), 0, 1), leaf=.05)
    p.lathe([(0, 0), (.045, 0), (.055, .03), (.05, .09), (.025, .12), (.024, .15), (.03, .155), (0, .15)], 'ceramic', T(1.14, sy, Z0 + .12), col=lin('#d8c39a')); p.art(.15, .19, 'img:public/painted/plates/cottage.webp', T(1.26, sy + .125, Z0 + .09) @ R('x', -9), 'oak', .014); p.box((.16, .1, .12), 'pale', T(2.14, sy + .05, Z0 + .12) @ R('y', -5), bevel=.007); p.lathe([(0, 0), (.05, 0), (.052, .07), (.054, .075), (.054, .09), (0, .095)], 'ceramic', T(2.13, sy + .1, Z0 + .12), col=lin('#94352b'))
    # Pinned plans on the plaster between desk and shelf.
    z = Z0 + .02
    for x, y, w, h, a, c in ((-.1, 1.52, .2, .27, -4, '#efe6cd'), (.93, 1.62, .24, .18, 3, '#a9c3c8'), (.98, 1.36, .19, .24, -3, '#efe6cd'), (1.27, 1.55, .2, .27, 4, '#e8dab2'), (1.52, 1.42, .17, .12, -7, '#f2d06b')):
        with p.at(T(x, y, z) @ R('z', a)): p.sheet(w, h, 'paper', None, nx=8, ny=8, col=lin(c), bend=lambda u, v: (0, 0, .004 + .03 * max(0, .35 - v) ** 1.4 + .012 * abs(u - .5) * (1 - v))); sketch(p, T(0, .01, .0062), w * .8, h * .72, small=True); p.lathe([(.007, 0), (.008, .004), (.004, .008), (0, .009)], 'ceramic', T(0, h / 2 - .014, .006) @ R('x', 90), n=10, col=lin('#94352b'))

def jar(p, m, col=None, r=.045, h=.115):
    with p.at(m):
        p.lathe([(0, .003), (r * .8, 0), (r, .02), (r, h * .8), (r * .86, h * .9), (r * .9, h), (r * .8, h), (r * .8, h * .5), (0, h * .5)], 'ceramic', col=col or lin('#c98b4c'), n=26)
        for i in range(8): a = i * 2.4; L = p.r.uniform(.13, .19); pencil(p, T(math.cos(a) * r * .35, h * .52, math.sin(a) * r * .35) @ R('y', -math.degrees(a)) @ R('z', -p.r.uniform(6, 14)) @ R('x', -90) @ T(0, 0, L * .35), lin(p.r.choice(['#d9a441', '#94352b', '#3f6b80', '#4d7564', '#e8dcc0'])), L)
def pencil(p, m, col, L=.17):
    with p.at(m @ R('x', 90)): p.lathe([(0, L * .5), (.0012, L * .5 - .003), (.0038, L * .5 - .016)], 'pale', n=6, smooth=False); p.lathe([(.0038, L * .5 - .016), (.0038, -L * .5), (0, -L * .5)], 'plastic', n=6, col=col, smooth=False)
def sketch(p, m, w=.16, h=.2, small=False):
    """Ink wireframes: boxes and lines, the way a page is planned."""
    r = p.r; t = .0011
    with p.at(m):
        def box(x, y, a, b):
            for sx, sy, X, Y in ((a, t, 0, b / 2), (a, t, 0, -b / 2), (t, b, a / 2, 0), (t, b, -a / 2, 0)): p.box((sx, sy, .0004), 'black', T(x + X, y + Y, 0), bevel=0)
        box(0, 0, w, h); box(0, h * .3, w * .84, h * .26)
        for i in (-1, 0, 1): box(i * w * .29, -h * .06, w * .23, h * .22)
        for i in range(3): p.box((w * r.uniform(.4, .8), t, .0004), 'black', T(-w * .04, -h * (.26 + i * .07), 0), bevel=0)
def flowers(p, m, n, cols=('#f0b29a', '#f7e9c4', '#d96a4e')):
    r = p.r
    with p.at(m):
        for i in range(n):
            a = i * 2.4; d = r.uniform(.03, .09); q = Vector((math.cos(a) * d, r.uniform(.17, .25), math.sin(a) * d)); p.tube([(0, 0, 0), q * .6 + Vector((0, .03, 0)), q], .0016, 'leaf', n=4, col=(.2, .36, .12)); c = lin(r.choice(cols))
            with p.at(T(*q) @ R('y', math.degrees(-a)) @ R('z', -28)):
                for k in range(6): p.leaf(R('y', 60 * k) @ R('x', 74), .026, .02, 'cloth', col=c, n=3, droop=.1)
                p.lathe([(.006, 0), (.005, .004), (0, .005)], 'cloth', col=lin('#e8b04a'), n=8)
def can(p, m, s=1):
    with p.at(m @ S(s)): p.lathe([(0, .002), (.075, 0), (.08, .01), (.066, .13), (.07, .136), (.06, .136), (.06, .12), (0, .12)], 'copper', n=28); p.tube([(.068, .04, 0), (.13, .09, 0), (.18, .165, 0)], lambda t: .013 - .005 * t, 'copper', n=10); p.lathe([(.007, 0), (.022, .02), (.0, .024)], 'copper', T(.18, .165, 0) @ R('z', -50), n=14); p.tube([(-.066, .12, 0), (-.13, .13, 0), (-.13, .06, 0), (-.072, .03, 0)], .006, 'copper', n=8)

def details():
    p = Part('Study details', 37); r = p.r; desk_things(p)
    # Curtains on a brass rail: cream linen, gathered.
    for m, a, b, y0, y1 in ((T(0, 0, Z0 + .07), WIN['x0'], WIN['x1'], .92, 2.4), (T(X0 + .07, 0, 0) @ R('y', 90), -SIDE['z1'], -SIDE['z0'], .55, 2.4)):
        with p.at(m):
            p.tube([(a - .2, y1, 0), (b + .2, y1, 0)], .009, 'brass', n=10); [p.lathe([(0, 0), (.018, .012), (.018, .024), (0, .034)], 'brass', T(x, y1, 0) @ R('z', -90 * s), n=12) for x, s in ((a - .2, -1), (b + .2, 1))]
            for x, s in ((a - .04, 1), (b + .04, -1)):
                def drape(u, v, s=s): tie = math.exp(-((v - .42) / .17) ** 2); k = (u if s > 0 else 1 - u); return (-s * k * .3 * (.1 + tie * .6) , 0, .026 * math.sin(u * 34 + v * 2) * (1 - tie * .35) + .012 * math.sin(u * 15 + 1))
                p.sheet(.3, y1 - y0 - .012, 'linen', T(x, (y0 + y1) / 2, .012), nx=56, ny=26, bend=drape, col=lin('#efe0b8')); yy = y0 + (y1 - y0) * .42; p.box((.15, .035, .07), 'linen', T(x - s * .085, yy, .01), bevel=.014, col=lin('#a8522f'), wob=.004, cuts=2)
                for k in range(6): p.tube([(x - .13 + k * .052 + math.cos(q) * .013 * 0, y1 + math.sin(q) * .014, math.cos(q) * .014) for q in [j / 10 * TAU for j in range(10)]], .0018, 'brass', n=4, closed=True)
    # On the floor: a pile of books, a paper basket, slippers, a rolled mat.
    for i in range(6): h, w, t = r.uniform(.2, .27), r.uniform(.15, .19), r.uniform(.028, .05); p.book(h, w, t, r.choice(BOOKS), T(-1.98 , .001 + i * .042 + t / 2, -.98 + .02) @ R('y', r.uniform(-16, 16)) @ R('z', -90) @ T(0, -h / 2, w / 2))
    basket(p, T(1.92, .19, -1.96), .13, .24)
    for i in range(8): a = i * 2.4; q = (1.92 + math.cos(a) * .065, .36 + i * .014, -1.96 + math.sin(a) * .065) if i < 6 else (1.62 + i * .012, .035, -1.3 - (i - 6) * .16); p.lathe([(0, -.038), (.03, -.025), (.04, 0), (.03, .026), (0, .038)], 'paper', T(*q), n=9, col=(.88, .82, .7), smooth=False, wob=.016)
    p.pot(T(2.5, 0, -1.3), .14, .25, col=lin('#3f6b80'), mat='ceramic'); fig(p, T(2.5, .2, -1.3)); contact(p)
    # Dried herbs and a lantern from the beams.
    for x, z in ((-1.1, -.3), (-1.42, -.3), (1.5, -.3)):
        for i in range(12): a = i * 2.4; q = Vector((x + math.cos(a) * .012, H - .2, z + math.sin(a) * .012)); e = q + Vector((math.cos(a) * r.uniform(.03, .08), -r.uniform(.24, .36), math.sin(a) * r.uniform(.03, .08))); p.tube([q, e], .0016, 'leaf', n=4, col=(.3, .32, .14)); [p.leaf(T(*q.lerp(e, .5 + k * .1)) @ R('y', r.uniform(0, 360)) @ R('x', 130), .04, .014, col=mixc((.26, .33, .14), lin('#8b6a86'), r.random() * .8), n=2) for k in range(5)]
        p.lathe([(.016, -.012), (.018, 0), (.016, .012)], 'pale', T(x, H - .22, z), n=10); p.tube([(x, H - .19, z), (x, H - .1, z)], .002, 'pale', n=4)
    lantern(p, T(1.25, H - .3, RIDGE)); green(p); return p

def green(p):
    """Leaves and books up in the timbers, a willow shade, and the wall behind the door."""
    c = cottage; r = p.r; PR, PL = c.PRINT, c.PLATE
    # A ledge above the pictures, books and pots along it.
    a, b, y = -1.86, 1.26, 2.62
    p.box((.24, .035, b - a), 'oak', T(X1 - .13, y, (a + b) / 2), bevel=.007, axis=2, wob=.003, cuts=8)
    with p.at(T(X1 - .02, 0, 0) @ R('y', -90)):
        for q in (a + .25, -.35, b - .25): p.beam((q, y - .32, .03), (q, y - .02, .2), .045, .04, 'oak', up=(1, 0, 0), bevel=.007)
        for u, w in ((a + .05, a + .74), (-.62, .12), (.66, b - .04)): p.shelf_books(u, w, y + .019, .2, T(0, 0, .22), tall=(.17, .26), palette=c.SHELF)
        for q, k, col in ((-.92, .08, '#b0683f'), (.36, .09, '#8f9a62')): p.pot(T(q, y + .02, .12), k, k * 1.4, col=lin(col)); p.bush(T(q, y + .02 + k * 1.4, .12), 28, .16, .065, col=(.17, .33, .1)); [p.trail((q + r.uniform(-.07, .07), y + .13, .18), r.uniform(.35, 1.0), out=(r.uniform(-.4, .4), 0, 1), leaf=.055) for _ in range(7)]
    # Ivy wound along the tie beam and the ridge brace, baskets hanging where the daylight falls.
    c.garland(p, (X0 + .1, H - .0, -.2), (X1 - .1, H - .0, -.2), .03, 230, .062, 13, long=(.14, .6), out=(0, 0, 1), seed=51); c.garland(p, (X0 + .1, 2.6, Z0 + .1), (X1 - .1, 2.6, Z0 + .1), .02, 190, .056, 9, long=(.1, .34), out=(0, 0, 1), seed=53)
    c.hanging(p, T(1.72, ceil(-.5) - .02, -.5), .62, .15, 15, (.3, 1.0), 61); c.hanging(p, T(.3, H - .16, -.3), .26, .11, 11, (.2, .5), 63, '#8f9a62'); c.hanging(p, T(-2.2, H - .16, RIDGE), .3, .14, 14, (.3, .9), 67)
    c.pendant(p, T(-.55, 2.28, .55), .3, .33); p.tube([(-.55, 2.6, .55), (-.55, ceil(.55), .55)], .004, 'cloth', n=5, col=lin('#4a3a2a'))
    # Something tall by the left window.
    p.pot(T(-2.32, 0, 2.16), .2, .32, col=lin('#7d8f84'), mat='ceramic'); c.place(p, T(-2.32, .28, 2.16), 'pachira_aquatica_01', parts=['bark_c', 'leaves_c'], leaf=True, tris=14000, sway=.8, gain=1.3)
    c.stump(p, T(-2.38, 0, .06 + .22), .15, .42); p.pot(T(-2.38, .43, .28), .085, .12, col=lin('#b0683f')); p.bush(T(-2.38, .55, .28), 34, .17, .06, col=(.2, .36, .16), stem=.12)
    # Behind you: a low case of books, landscapes above it.
    with p.at(T(0, 0, Z1) @ R('y', 180)):
        a, b, h, d = .15, 1.75, .92, .28
        for x in (a, (a + b) / 2, b): p.box((.035, h, d), 'oak', T(x, h / 2, d / 2), bevel=.006, axis=1)
        p.box((b - a + .1, .045, d + .05), 'oak', T((a + b) / 2, h, d / 2 + .01), bevel=.012); p.box((b - a, h, .014), 'walnut', T((a + b) / 2, h / 2, .008), bevel=0, axis=1)
        for y in (.06, .48):
            p.box((b - a, .03, d - .01), 'oak', T((a + b) / 2, y, d / 2), bevel=.005)
            for k in (0, 1): p.shelf_books(a + k * .8 + .03, a + k * .8 + .77, y + .016, d - .03, T(0, 0, d - .02), tall=(.22, .34), palette=c.SHELF)
        c.frame(p, T(.62, 1.72, .03), .74, .42, PL + 'stream.webp', 'walnut', mount=.045, edge=.032); c.frame(p, T(1.42, 1.62, .03), .3, .385, PR + 'fern.png', 'walnut', mount=.03, edge=.024); c.frame(p, T(1.42, 2.12, .03), .24, .31, PR + 'mushrooms.png', 'walnut', mount=.03, edge=.022)
        c.pile(p, T(.42, h + .024, .14), ((.2, .27, .03, '#c77a55'), (.18, .25, .026, '#ebe3d2'), (.17, .22, .03, '#59693c')), 24); p.lathe([(0, 0), (.05, 0), (.07, .05), (.06, .12), (.03, .16), (.034, .18), (0, .17)], 'ceramic', T(1.0, h + .024, .14), n=30, col=lin('#ece3d2')); c.sprigs(p, T(1.0, h + .19, .14), 6, .4, spread=.5, seed=71); p.pot(T(1.52, h + .024, .15), .08, .12, col=lin('#59693c'), mat='ceramic'); p.bush(T(1.52, h + .14, .15), 28, .15, .06, col=(.17, .33, .1)); [p.trail((1.52 + r.uniform(-.06, .06), h + .13, .2), r.uniform(.25, .6), leaf=.05) for _ in range(5)]
    for x, z, q in ((1.12, -.35, 12), (-1.7, 1.55, -30)): c.pile(p, T(x, 0, z) @ R('y', q), ((.22, .29, .036, '#59693c'), (.2, .27, .03, '#ebe3d2'), (.19, .25, .03, '#a9653c'), (.17, .23, .024, '#39454b')), 31 + q)

# The contact corner, beside the desk: a writing console with the printer and a letter ready to post, and the two glazed blocks on a ledge above it.
CORNER = dict(x=2.11, w=.96, z0=Z0 + .04, z1=-1.72, top=.8, ledge=1.3)
BLOCKS = dict(github=(1.9, -3, '#ece2ca', '#2f4a35'), linkedin=(2.27, -9, '#4b7186', '#f1e7d0'))   # x, turn, glaze, mark
def contact(p):
    q = CORNER; w, top, z0, z1 = q['w'], q['top'], q['z0'], q['z1']; d = z1 - z0; r = p.r
    with p.at(T(q['x'], 0, (z0 + z1) / 2)):
        for i in range(3): p.box((w, .042, d / 3 - .002), 'oak', T(0, top - .021, -d / 2 + d / 3 * (i + .5)), bevel=.007, wob=.003, cuts=6)
        for sx in (-1, 1):
            for sz in (-1, 1): p.box((.055, top - .04, .055), 'oak', T(sx * (w / 2 - .06), (top - .04) / 2, sz * (d / 2 - .05)), bevel=.009, axis=1)
        p.box((w - .1, .15, d - .08), 'greenwood', T(0, top - .12, 0), bevel=.006)
        for s in (-1, 1): p.box((.38, .11, .02), 'greenwood', T(s * .205, top - .12, d / 2 - .034), bevel=.006); p.lathe([(.006, 0), (.006, .012), (.015, .018), (.017, .026), (.01, .032), (0, .033)], 'brass', T(s * .205, top - .12, d / 2 - .026) @ R('x', 90), n=14)
        for i in range(4): p.box((w - .1, .022, d / 4 - .008), 'oak', T(0, .18, -d / 2 + d / 4 * (i + .5)), bevel=.004)
        for i, (bw, bh, col) in enumerate(((.36, .09, '#d9c79c'), (.34, .1, '#8f9a62'))): p.box((bw, bh, .26), 'paper', T(.2, .192 + sum((.09, .1)[:i]) + bh / 2, .02) @ R('y', 4 - 7 * i), bevel=.005, col=lin(col))
    c = cottage
    with p.at(T(1.89, top, -1.95) @ R('y', 5) @ S(.94)): c.printer(p)
    # A letter in its envelope, propped where it will be seen, with the pen and ink it was written with.
    with p.at(T(2.38, top + .012, -1.93) @ R('y', -8)):
        p.box((.3, .02, .07), 'walnut', T(0, -.002, .0), bevel=.006)
        with p.at(T(0, .008, -.004) @ R('x', -13)):
            p.box((.255, .19, .003), 'paper', T(-.004, .115, -.006), bevel=.001, col=(.9, .84, .7)); p.box((.29, .19, .008), 'paper', T(0, .095, 0), bevel=.002, col=(.95, .9, .78)); [p.tube([(s * .143, .188, .0052), (0, .088, .0062)], .0012, 'cloth', n=4, col=(.62, .5, .34)) for s in (-1, 1)]; [p.tube([(s * .143, .003, .005), (s * .035, .085, .0056)], .0009, 'cloth', n=4, col=(.7, .58, .4)) for s in (-1, 1)]
            p.lathe([(0, 0), (.024, 0), (.026, .003), (.022, .006), (.016, .005), (0, .0055)], 'wax_red', T(0, .086, .005) @ R('x', 90), n=22, wob=.002)
    p.sheet(.17, .23, 'paper', T(2.3, top + .002, -1.8) @ R('y', 12) @ R('x', -90), nx=6, ny=6, col=(.93, .88, .75), bend=lambda u, v: (0, 0, .014 * max(0, u + v - 1.5))); pencil(p, T(2.37, top + .009, -1.8) @ R('y', 35), lin('#27343d')); p.lathe([(0, 0), (.024, 0), (.027, .006), (.027, .034), (.016, .042), (.018, .05), (0, .05)], 'ceramic', T(2.52, top, -1.84), n=22, col=lin('#2d3f52'))
    # The ledge, with a little ivy at its end.
    y, z = q['ledge'], Z0 + .15
    p.box((w + .04, .036, .23), 'oak', T(q['x'], y, z), bevel=.008, wob=.003, cuts=6)
    for s in (-1, 1): p.poly([(0, 0), (.19, 0), (.18, -.03), (.06, -.08), (.03, -.17), (0, -.18)], .032, 'oak', T(q['x'] + s * .34 + .016, y - .018, Z0 + .03) @ R('y', -90), bevel=.005, axis=1)
    p.pot(T(2.52, y + .018, z), .05, .075, col=lin('#b0683f')); p.bush(T(2.52, y + .09, z), 18, .1, .045, col=(.18, .35, .11), stem=.06); [p.trail((2.52 + r.uniform(-.03, .05), y + .08, z + .05), r.uniform(.15, .4), leaf=.042) for _ in range(5)]

def outline(d):
    """The curves of an svg path, as lists of points."""
    import re
    t = re.findall(r'[a-zA-Z]|-?(?:\d*\.\d+|\d+)', d); i = 0; out = []; x = y = 0; ctrl = None; cmd = ''
    def num():
        nonlocal i; i += 1; return float(t[i - 1])
    while i < len(t):
        if t[i].isalpha(): cmd = t[i]; i += 1
        rel = cmd.islower(); c = cmd.lower(); ox, oy = (x, y) if rel else (0, 0)
        if c == 'z': x, y = out[-1][0]; continue
        if c == 'm': x, y = ox + num(), oy + num(); out.append([(x, y)]); cmd = 'l' if rel else 'L'; ctrl = None; continue
        if c in 'lhv': x, y = (ox + num() if c != 'v' else x), (oy + num() if c != 'h' else y); out[-1].append((x, y)); ctrl = None; continue
        if c == 'a': # both logos only use true circles
            rad, _, _, big, sweep = [num() for _ in range(5)]; a = Vector((x, y)); b = Vector((ox + num(), oy + num())); h = (b - a) / 2; k = math.sqrt(max(0, rad * rad - h.length_squared)); n = Vector((-h.y, h.x)).normalized() * k * (1 if big != sweep else -1); m = (a + b) / 2 + n
            s, e = math.atan2(a.y - m.y, a.x - m.x), math.atan2(b.y - m.y, b.x - m.x); e += TAU if sweep and e <= s else 0; e -= TAU if not sweep and e >= s else 0
            out[-1] += [(m.x + math.cos(s + (e - s) * j / 28) * rad, m.y + math.sin(s + (e - s) * j / 28) * rad) for j in range(1, 29)]; x, y = b; ctrl = None; continue
        p1 = (2 * x - ctrl[0], 2 * y - ctrl[1]) if c == 's' and ctrl else (x, y) if c == 's' else (ox + num(), oy + num()); p2 = (ox + num(), oy + num()); e = (ox + num(), oy + num())
        for j in range(1, 13): u = j / 12; v = 1 - u; out[-1].append(tuple(v ** 3 * a + 3 * v * v * u * b + 3 * v * u * u * k + u ** 3 * f for a, b, k, f in zip((x, y), p1, p2, e)))
        x, y = e; ctrl = p2
    return out

def block(name):
    """A chunky glazed tile standing on the ledge, its mark set in from the maker's own outline. A piece of its own, so the site can lift it."""
    import re
    x, turn, glaze, ink = BLOCKS[name]; s = .272; p = Part(f'Study {name}', 41 + len(name)); path = open(os.path.join(ROOT, 'assets/source/fontawesome', dict(github='github.svg', linkedin='linkedin-in.svg')[name])).read()
    curves = outline(re.search(r' d="([^"]+)"', path).group(1)); flat = [q for k in curves for q in k]; lo, hi = [min(q[i] for q in flat) for i in (0, 1)], [max(q[i] for q in flat) for i in (0, 1)]; size = (.196 if name == 'github' else .15) / max(hi[0] - lo[0], hi[1] - lo[1])
    with p.at(T(x, CORNER['ledge'] + .018, Z0 + .155) @ R('y', turn)):
        p.box((s, s, .115), 'glaze', T(0, s / 2, 0), bevel=.036, seg=6, wob=.0035, cuts=3, col=lin(glaze))
        c = bpy.data.curves.new('mark', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = .004; c.bevel_depth = .0012; c.bevel_resolution = 2
        for k in curves:
            pts = [q for i, q in enumerate(k) if i == 0 or math.dist(q, k[i - 1]) > .02]; pts = pts[:-1] if math.dist(pts[0], pts[-1]) < .05 else pts; sp = c.splines.new('POLY'); sp.points.add(len(pts) - 1); sp.use_cyclic_u = True
            for a, q in zip(sp.points, pts): a.co = ((q[0] - (lo[0] + hi[0]) / 2) * size, -(q[1] - (lo[1] + hi[1]) / 2) * size, 0, 1)
        o = bpy.data.objects.new('mark', c); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update(); me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); b = bmesh.new(); b.from_mesh(me); bpy.data.objects.remove(o); p.add(b, 'glaze', T(0, s / 2 + (.004 if name == 'linkedin' else 0), .0585), col=lin(ink))
    return p.finish()

def fig(p, m):
    r = p.r
    with p.at(m):
        p.tube([(0, 0, 0), (.02, .3, .01), (-.02, .6, .02), (.03, .92, 0)], lambda t: .016 - .007 * t, 'beam', n=8); p.tube([(-.01, .5, .02), (-.12, .72, .06), (-.16, .9, .1)], .006, 'beam', n=6)
        for i in range(30):
            a = i * 2.4; k = i / 30; c = Vector((.01, .34 + k * .72, .01)) if i % 3 else Vector((-.12 - k * .04, .66 + k * .28, .06)); d = Matrix.Rotation(a, 4, 'Y'); tilt = r.uniform(48, 92) * (1.1 - k * .5); p.leaf(T(*c) @ d @ R('x', tilt) @ T(0, .05, 0), r.uniform(.14, .22), r.uniform(.09, .13), col=mixc((.1, .26, .09), (.3, .45, .14), r.random() * .7), droop=r.uniform(.1, .5), fold=.18)
def lantern(p, m):
    with p.at(m):
        p.tube([(0, .1, 0), (0, .24, 0)], .003, 'iron', n=6); p.tube([(math.cos(q) * .035, .1 + math.sin(q) * .035, 0) for q in [i / 12 * TAU for i in range(12)]], .003, 'iron', n=6, closed=True); p.lathe([(.075, 0), (.08, .008), (.03, .05), (.02, .065), (0, .068)], 'iron', n=6, smooth=False); p.box((.12, .012, .12), 'iron', T(0, -.2, 0), bevel=.004)
        for sx in (-1, 1):
            for sz in (-1, 1): p.box((.007, .2, .007), 'iron', T(sx * .053, -.1, sz * .053), bevel=.002)
        p.lathe([(0, 0), (.024, 0), (.024, .07), (0, .072)], 'glow:#ffdf9a:6', T(0, -.19, 0), n=14)

def extra(name):
    k = N(name)
    if name == 'shade': k.b.inputs['Emission Color'].default_value = (*lin('#ffc978'), 1); k.b.inputs['Emission Strength'].default_value = 1.1; return k.finish(lin('#e8cf9a'), .9, k.noise(k.map(k.g, (300, 300, 300)), 1, 2), .2, .002)
    if name == 'lampshade': k.b.inputs['Emission Color'].default_value = (*lin('#3f8a5a'), 1); k.b.inputs['Emission Strength'].default_value = .35; return k.finish(lin('#2f6b48'), .15, spec=.6)
    if name == 'glaze': # hand-dipped: thinner and browner over the edges, pooling a little on the flat
        P = k.world(); pool = k.noise(P, 11, 4, .6); c = k.mix(k.math('MULTIPLY', k.ramp(pool, [(.36, 1.0), (.62, 0.0)]), .2), k.col, k.mix(.55, k.col, (.16, .11, .06))); c = k.mix(k.math('MULTIPLY', k.wear(.016), .42), c, lin('#b98d5e')); fleck = k.ramp(k.noise(P, 150, 2, .5), [(.7, 0.0), (.76, .5)]); return k.finish(k.mix(fleck, c, lin('#8a6a48')), .2, k.noise(P, 26, 3, .5), .25, .002, spec=.5)
    if name == 'copper': return k.finish(k.mix(k.ramp(k.noise(k.g, 20, 5, .6), [(.42, 0.0), (.68, .7)]), lin('#c9713f'), lin('#5b7a63')), .3, metal=.5, spec=.5)
import kit; _base = kit.make
def make(name): return extra(name) if name in ('shade', 'lampshade', 'copper', 'glaze') else _base(name)
kit.make = make

def lights():
    light('SUN', (-6, 4.6, 1.5), (0, 0, 0), 17, '#ffdba0', .03)
    # sky and garden light at each window
    light('AREA', ((WIN['x0'] + WIN['x1']) / 2, 1.85, Z0 - .45), (-.5, .7, 1.2), 210, '#cfe6f2', 1.6, 1.5); light('AREA', (X0 - .45, 1.8, 1.05), (1, .7, .2), 170, '#f3ecd2', 1.6, 1.5)
    light('POINT', (1.12, 1.1, -1.88), None, 8, '#ffc27a', .05); light('POINT', (2.38, 1.44, .98), None, 14, '#ffb868', .07); light('POINT', (-.55, 2.33, .55), None, 26, '#ffc27a', .06)
    light('AREA', (.42, 1.14, -1.93), (.3, 1.0, 0), 2.2, '#fff0cc', .6, .36)  # the lit screen
    k = SKY; zc = (k['z0'] + k['z1']) / 2; light('AREA', ((k['x0'] + k['x1']) / 2, ceil(zc) + .34, zc - .1), (.7, .5, .7), 150, '#dcebf0', 1.0, 1.0)
    light('POINT', (.9, 3.0, RIDGE), None, 20, '#ffc27a', .08); light('AREA', (0, 2.2, 2.5), (0, .9, -1.4), 44, '#ffe2ba', 3.4, .8); light('AREA', (X1 + .5, 1.3, WAY['z']), (0, .8, .8), 46, '#ffd9a0', .8, 1.8)

def shut(p, m, a, b, h, hole=None):
    """Backing behind a plaster wall, leaving only its window open."""
    for q0, q1, y0, y1 in ([(a, b, 0, h)] if not hole else [(a, hole[0], 0, h), (hole[1], b, 0, h), (hole[0], hole[1], 0, hole[2]), (hole[0], hole[1], hole[3], h)]): p.box((q1 - q0 + .01, y1 - y0 + .01, .02), 'black', m @ T((q0 + q1) / 2, (y0 + y1) / 2, -.26), bevel=0)
def seal():
    """Dark boards under the floor, behind the walls and over the slope, so no daylight shows between the planks. Never exported."""
    p = Part('Seal'); p.box((X1 - X0 + .1, .02, Z1 - Z0 + .1), 'black', T(0, -.05, (Z0 + Z1) / 2), bevel=0); K = SKY; top = 4.75; o = .08
    for a, b, z0, z1 in ((X0 - o, K['x0'] - .08, Z0 - .3, RIDGE), (K['x1'] + .08, X1 + o, Z0 - .3, RIDGE), (K['x0'] - .08, K['x1'] + .08, Z0 - .3, K['z0'] - .1), (K['x0'] - .08, K['x1'] + .08, K['z1'] + .1, RIDGE), (X0 - o, X1 + o, RIDGE - .05, Z1 + o)): p.beam(((a + b) / 2, ceil(z0) + .07, z0), ((a + b) / 2, ceil(z1) + .07, z1), b - a, .02, 'black', bevel=0)
    # Side walls are cut to the slope, a hand's breadth behind the plaster, so nothing shows in the hall next door.
    shut(p, T(0, 0, Z0), X0 - o, X1 + o, ceil(Z0) + .1, (WIN['x0'], WIN['x1'], WIN['y0'], WIN['y1'])); shut(p, T(0, 0, Z1 + .18) @ R('y', 180), X0 - o, X1 + o, ceil(Z1) + .1)
    for x, a, b, y0, y1 in ((X0 - .06, SIDE['z0'], SIDE['z1'], SIDE['y0'], SIDE['y1']), (X1 + .06, WAY['z'] - WAY['w'] / 2 - .03, WAY['z'] + WAY['w'] / 2 + .03, -.1, WAY['h'] + .09)):
        for z0, z1, lo, hi in ((Z0 - o, a, -.06, None), (b, Z1 + o, -.06, None), (a, b, y1, None), (a, b, -.06, y0)):
            n = 1 if hi else max(1, round((z1 - z0) / .25))
            for i in range(n): u, v = z0 + (z1 - z0) * i / n, z0 + (z1 - z0) * (i + 1) / n; h = hi if hi is not None else min(ceil(u), ceil(v)) + .06; h > lo and p.box((.01, h - lo, v - u), 'black', T(x, (h + lo) / 2, (u + v) / 2), bevel=0); return p.finish()

if __name__ == '__main__':
    import living as cottage
    args = sys.argv[sys.argv.index('--') + 1:]; s = reset(); objs = [shell(), furniture().finish(), details().finish(), block('github'), block('linkedin')]; lights(); light('POINT', (2.1, 1.86, -1.55), None, 5, '#ffd9a0', .12); outlook((-1.6, 1.9, Z0 - 3.2), 9, 5.06, 'public/painted/plates/meadow.webp'); outlook((X0 - 3, 1.9, .8), 9, 5.06, 'public/painted/plates/glade.webp', 90)
    print('TRIS', [(o.name, sum(len(f.vertices) - 2 for f in o.data.polygons)) for o in objs])
    dark = seal(); VIEWS = dict(home=dict(at=(0, 1.5, 2.45), to=(-.08, 1.13, -1.6), fov=54, turn=.3, near=.8), tall=dict(at=(.35, 1.5, 2.45), to=(.35, 1.1, -1.9), fov=80, turn=.3, near=.9), desk=dict(at=(.36, 1.4, -.2), to=(.4, 1.06, -2), fov=44, turn=.35, near=.75), contact=dict(at=(1.72, 1.5, -.42), to=(2.1, 1.12, -2.1), fov=46, turn=.32, near=.72))
    VIEWS.update(door=dict(at=(2.2, 1.5, 2.0), to=(-1, 1.35, -.6), fov=70, turn=.4, near=.7), up=dict(at=(-1.6, 1.5, 1.6), to=(1.4, 2.6, -1.4), fov=74, turn=.4, near=.8)); [v.update(box=(X0 + .3, .5, Z0 + .4, X1 - .3, H - .2, Z1 - .12)) for v in VIEWS.values()]; VIEWS['leave'] = dict(at=(.5, 1.5, 2.15), to=(3.0, 1.35, 1.9), fov=66, turn=.35, near=.8, weight=.7); VIEWS['hall'] = dict(at=(3.6, 1.5, 1.95), to=(0, 1.35, 1.2), fov=60, turn=.2, near=.5)
    if args[0] == 'bake':
        import bake; sc = args[2] if len(args) > 2 else 'full'; big = 4096 if sc == 'full' else 1024; camera(VIEWS['home']['at'], VIEWS['home']['to'], 54, 1440, 900)
        bake.room('study', {o: big if i < 3 else big // 8 for i, o in enumerate(objs)}, list(VIEWS.values()), os.path.join(ROOT, 'assets/blender/rooms'), args[1], samples=128 if sc == 'full' else 32, backing=dark)
    if args[0] == 'look':
        views = dict(home=((.0, 1.5, 2.45), (-.08, 1.13, -1.6), 52), desk=((.3, 1.42, -.35), (.38, 1.02, -2), 50), left=((1.2, 1.5, 1.6), (-2.2, 1.1, -.8), 50), right=((-1.5, 1.45, 1.2), (2, 1.0, -.3), 50), contact=((1.72, 1.5, -.42), (2.1, 1.14, -2.1), 52), door=((2.3, 1.5, 2.0), (-1.2, 1.5, -.9), 66), vault=((-1.9, 1.4, 2.2), (.9, 2.3, -1.2), 74), through=((2.72, 1.72, 1.75), (-2.7, 1.62, .35), 62))
        for v in (args[2].split(',') if len(args) > 2 else ['home']): camera(*views[v], 1200, 750); look(f'{args[1]}/study-{v}.png', 64)
