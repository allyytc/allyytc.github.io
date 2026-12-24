"""The mantel: Ally's real awards, each its own small sculpture.
Every award is a separate piece, so the site can lift it. Facts come from src/content/case-studies/ and nowhere else."""
from kit import *
from hall import FONT
MY, X = 1.366, dict(fame=-.7, cup25=-.25, cup26=.2, star26=.64)   # top of the mantel; how far along it each stands from the middle of the hearth
AWARDS = dict(cup25='1st Place Overall, QuackHacks 2025', cup26='1st Place Overall, QuackHacks 2026', star26='1st Place, SpaceXAI Track, DubHacks 2026', fame='Hall of Fame, CS 290')

def write(p, *a, **k): p.words(*a, font=FONT, **k)
def duck(p, m, s, mat='brass', col=(1, 1, 1)):
    """A plump little duck, for QuackHacks."""
    with p.at(m @ S(s)):
        p.lathe([(0, 0), (.3, .02), (.46, .16), (.47, .3), (.36, .45), (.18, .54), (0, .56)], mat, T(0, 0, 0) @ S(1, 1, 1.28), n=30, col=col); p.lathe([(0, 0), (.13, .02), (.24, .13), (.27, .26), (.22, .4), (.11, .48), (0, .5)], mat, T(0, .44, .3), n=28, col=col)
        p.cushion((.23, .1, .2), mat, T(0, .66, .6) @ R('x', 8), col=(col[0] * .9, col[1] * .55, col[2] * .3) if mat != 'brass' else col, n=8); p.lathe([(.18, 0), (.12, .14), (0, .22)], mat, T(0, .33, -.5) @ R('x', -50), n=16, col=col)
        for q in (-1, 1): p.cushion((.12, .3, .5), mat, T(q * .43, .33, -.05) @ R('x', 12) @ R('z', q * 8), col=col, n=8); p.lathe([(0, 0), (.028, .008), (0, .03)], 'black', T(q * .2, .76, .48) @ R('z', -q * 70), n=12)
def base(p, w, h, wood='walnut', plate=.7):
    """A turned foot with a small brass plate."""
    p.lathe([(0, 0), (w * .5, 0), (w * .52, h * .12), (w * .52, h * .4), (w * .44, h * .52), (w * .42, h * .84), (w * .38, h), (0, h)], wood, n=44)
    n = 9; b = bmesh.new(); R1 = w * .525; g = [[b.verts.new((math.sin(a) * R1, h * y, math.cos(a) * R1)) for y in (.14, .4)] for a in [math.radians(-30 + 60 * i / n) for i in range(n + 1)]]
    for u, v in zip(g, g[1:]): b.faces.new((u[0], v[0], v[1], u[1]))
    p.add(b, 'brass', None, smooth=True)
def handle(p, pts, r, mat, col=(1, 1, 1)):
    c = []; q = [Vector(a) for a in pts]
    for i in range(len(q) - 1):
        a, b, d, e = q[max(0, i - 1)], q[i], q[i + 1], q[min(len(q) - 1, i + 2)]
        for k in range(7): t = k / 7; c.append(.5 * ((2 * b) + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3))
    p.tube(c + [q[-1]], r, mat, n=12, col=col)

def award(name, m):
    p = Part(f'Living {name}', 300 + len(name))
    with p.at(m @ T(X[name], MY, 0) @ R('y', dict(fame=10, cup25=4, cup26=-4, star26=-9)[name]) @ S(1.24 if name != 'fame' else 1.12)):
        if name == 'cup25': # a brass loving cup with a duck on its lid
            base(p, .17, .075); p.lathe([(0, .075), (.045, .075), (.05, .083), (.02, .097), (.016, .12), (.026, .132), (.016, .145), (.03, .158), (.068, .185), (.088, .228), (.09, .262), (.096, .27), (.09, .276), (.0, .276)], 'brass', n=52)
            for q in (-1, 1): handle(p, [(q * .082, .255, 0), (q * .115, .272, 0), (q * .142, .246, 0), (q * .128, .208, 0), (q * .1, .196, 0), (q * .068, .186, 0)], .0085, 'brass')
            p.lathe([(.086, .274), (.07, .293), (.03, .304), (0, .306)], 'brass', n=44); duck(p, T(0, .3, -.012) @ R('y', 62), .125); write(p, '1', .072, 'walnut', T(0, .23, .0915) @ R('x', 9), depth=.0024)
        if name == 'cup26': # a wide glazed cup, green running thin over the rim, held by two leafy brass handles
            c = lin('#2f7a5c'); base(p, .19, .06, 'oak'); p.lathe([(0, .06), (.052, .06), (.056, .07), (.03, .085), (.028, .1), (.05, .112), (.094, .145), (.112, .2), (.108, .25), (.117, .262), (.111, .27), (.102, .262), (.1, .2), (0, .15)], 'glaze', n=56, col=c, wob=.0012)
            p.lathe([(.029, .086), (.036, .092), (.029, .099)], 'brass', n=32); p.lathe([(0, 0), (.034, 0), (.036, .003), (.034, .006), (0, .006)], 'brass', T(0, .2, .108) @ R('x', 84), n=36); write(p, '1', .044, 'walnut', T(0, .2005, .1185) @ R('x', -5), depth=.002)
            for q in (-1, 1):
                handle(p, [(q * .1, .246, 0), (q * .145, .262, 0), (q * .168, .222, 0), (q * .148, .172, 0), (q * .1, .156, 0)], .0075, 'brass')
            duck(p, T(.0, .232, 0) @ R('y', -58), .165, 'glaze', lin('#e7bb52'))
        if name == 'star26': # a star with a ring round it, on a short carved stand
            base(p, .15, .062); p.lathe([(.03, .062), (.018, .078), (.012, .11), (.014, .15), (.02, .172), (0, .18)], 'walnut', n=24); C = T(0, .222, 0); k = 5; pts = []
            for i in range(10): a = math.pi / 2 + i * math.pi / 5; q = .112 if i % 2 == 0 else .056; pts.append((math.cos(a) * q, math.sin(a) * q))
            b = bmesh.new(); f = b.verts.new((0, 0, .034)); e = b.verts.new((0, 0, -.034)); ring = [b.verts.new((x, y, 0)) for x, y in pts]
            for i in range(10): b.faces.new((f, ring[i], ring[(i + 1) % 10])); b.faces.new((e, ring[(i + 1) % 10], ring[i]))
            bmesh.ops.bevel(b, geom=b.edges[:] + b.verts[:], offset=.0075, segments=3, profile=.6, affect='EDGES', clamp_overlap=True); bmesh.ops.recalc_face_normals(b, faces=b.faces); p.add(b, 'glaze', C @ R('z', -7), col=lin('#e9b24a'), smooth=True)
            p.tube([tuple((C @ R('z', 18) @ R('x', 72)) @ Vector((math.cos(t) * .138, math.sin(t) * .138, 0))) for t in [i / 48 * TAU for i in range(48)]], .0052, 'brass', n=10, closed=True); p.lathe([(0, 0), (.013, .006), (.017, .017), (.013, .028), (0, .034)], 'glaze', C @ R('z', 18) @ R('x', 72) @ T(.095, .1, -.017) @ R('x', 90), n=18, col=lin('#3f6b80'))
        if name == 'fame': # a certificate, because this one is a place on a class wall, not a prize
            w, h, e = .27, .205, .02
            with p.at(T(0, h / 2 + e, -.02) @ R('x', -9)):
                for sx, sy, x, y in ((w + 2 * e, e, 0, h / 2 + e / 2), (w + 2 * e, e, 0, -h / 2 - e / 2), (e, h, w / 2 + e / 2, 0), (e, h, -w / 2 - e / 2, 0)): p.box((sx, sy, .022), 'oak', T(x, y, .01), bevel=.005, wob=.001)
                p.box((w, h, .004), 'paper', T(0, 0, .002), bevel=0, col=lin('#f3e7c9')); q = [(-w / 2 + .012, -h / 2 + .012), (w / 2 - .012, -h / 2 + .012), (w / 2 - .012, h / 2 - .012), (-w / 2 + .012, h / 2 - .012)]
                for a, b in zip(q, q[1:] + q[:1]): p.beam((*a, .0045), (*b, .0045), .0016, .001, 'cloth', col=lin('#4d7a5c'), bevel=0)
                ink = lin('#33261c'); write(p, 'Hall of Fame', .041, 'cloth', T(0, .042, .0046), depth=.0004, col=ink); write(p, 'CS 290', .026, 'cloth', T(0, .004, .0046), depth=.0004, col=ink); write(p, 'Afterlife Metro', .021, 'cloth', T(0, -.027, .0046), depth=.0004, col=lin('#6b4b34'))
                star = [(math.cos(math.pi / 2 + i * math.pi / 12) * (.021 if i % 2 else .0245), math.sin(math.pi / 2 + i * math.pi / 12) * (.021 if i % 2 else .0245)) for i in range(24)]
                for q in (-1, 1): p.poly([(-.007, 0), (.007, 0), (.008, -.036), (0, -.029), (-.008, -.036)], .0015, 'cloth', T(q * .008, -.07, .004) @ R('z', q * 14), bevel=0, col=lin('#a9532d'))
                p.poly(star, .004, 'brass', T(0, -.066, .005), bevel=.0008)
    return p.finish()
