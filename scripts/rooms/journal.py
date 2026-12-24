"""The sticker book: a thick, much-used journal lying open on a desk by a window, seen from straight above. The site lays the stickers, labels and tabs on it.
blender -b -P scripts/rooms/journal.py -- wide|tall <folder> [draft]      writes journal-wide.png / journal-tall.png
The same with house|housetall|housecover paints its sister, the green house book (menu and map), on nothing at all: open, one tall page, and shut.
1 unit here is about 25 cm. Page corners for the site: wide = spread 1.68 x 1.08 centred; tall = the right-hand page 0.84 x 1.36, its gutter at x = 0."""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from kit import *
import kit
from sprites import make as sprite_make, assemble
from study import pencil, mug
args = sys.argv[sys.argv.index('--') + 1:]; TALL = 'tall' in args[0]; HOUSE = args[0].startswith('house'); SHUT = args[0] == 'housecover'; DRAFT = 'draft' in args
W, D = .84, (1.6 if HOUSE else 1.36) if TALL else 1.08      # one page
TOP = .21                               # height of the page stack

def make(name):
    k = N(name); g = k.g
    if name == 'sheetpaper': # laid paper: faint fibres, a little foxing toward the edges
        f = k.noise(k.world(), 90, 6, .65); big = k.noise(k.world(), 3.2, 5, .6); sep = k.n('ShaderNodeSeparateXYZ'); k.link(k.world(), sep.inputs[0])
        side = k.math('SUBTRACT', W, k.math('ABSOLUTE', sep.outputs[0])); end = k.math('SUBTRACT', D / 2, k.math('ABSOLUTE', sep.outputs[1])); age = k.ramp(k.math('ADD', k.math('MINIMUM', side, end), k.math('MULTIPLY', k.noise(k.world(), 7, 6, .7), .09)), [(.03, .8), (.075, .3), (.16, 0.0)])
        c = k.mix(k.ramp(big, [(.38, 0.0), (.72, .55)]), lin('#fbf4e2'), lin('#f3e6c8')); c = k.mix(k.math('MULTIPLY', f, .14), c, lin('#cdb285')); c = k.mix(age, c, lin('#c99f62')); return k.finish(c, .92, f, .16, .003, spec=.12)
    if name == 'edges': # the block of sheets, seen as fine lines
        f = k.noise(k.world(), 140, 3, .7); return k.finish(k.mix(1, k.mix(k.math('MULTIPLY', f, .6), lin('#f3e5c6'), lin('#b8986a')), k.col, 'MULTIPLY'), .95, spec=.05)
    if name == 'hide': # rubbed leather boards
        f = k.voro(k.world(), 95); big = k.noise(k.world(), 5, 5, .65); c = k.mix(k.ramp(big, [(.35, 0.0), (.7, 1.0)]), lin('#2c4a37' if HOUSE else '#6d3b23'), lin('#4b6b46' if HOUSE else '#96582f')); c = k.mix(k.math('MULTIPLY', k.ramp(k.noise(k.world(), 26, 6, .7), [(.6, 0.0), (.78, .8)]), .6), c, lin('#8a9a62' if HOUSE else '#c4935c')); return k.finish(c, .52, f, .35, .004, spec=.35)
    if name == 'thread': return k.finish(lin('#e9dcc0'), .85, k.noise(k.world(), 200, 2, .5), .4, .002, spec=.1)
    if name == 'satin': return k.finish(k.col, .38, k.noise(k.world(), 260, 2, .5), .15, .001, spec=.35, sheen=.5)
    if name == 'washi': k.b.inputs['Alpha'].default_value = .86; return k.finish(k.col, .7, k.noise(k.world(), 160, 3, .6), .2, .001, spec=.2)
    return sprite_make(name)
kit.make = make

def rise(d): # the curve of a page: up out of the stitching, a soft shoulder, then easing down to its edge
    return TOP * (1 - math.exp(-(d / .075) ** 1.15) * .9) - .075 * (d / W) ** 2 + .016 * math.exp(-((d - .2) / .11) ** 2)

def corner(p, m, dx, dz, L=.13):
    b = bmesh.new(); pts = [(-.004 * dx, -.004 * dz), (L * dx, -.004 * dz), (L * .62 * dx, L * .3 * dz), (L * .3 * dx, L * .62 * dz), (-.004 * dx, L * dz)]; low = [b.verts.new((x, -.01, z)) for x, z in pts]; top = [b.verts.new((x, .006, z)) for x, z in pts]; b.faces.new(low); b.faces.new(top[::-1])
    for i in range(5): b.faces.new((low[i], low[(i + 1) % 5], top[(i + 1) % 5], top[i]))
    bmesh.ops.recalc_face_normals(b, faces=b.faces); p.add(b, 'brass', m)
    with p.at(m @ T(.03 * dx, .006, .03 * dz)): p.lathe([(0, .006), (.006, .004), (.009, 0)], 'brass', n=14)

def shut():
    """The house book closed: green boards, brass corners, and a little house pressed into the front in gold."""
    p = Part('House book', 9); w, d = W + .1, D + .1; p.box((w - .03, .15, d - .06), 'edges', T(.0, .09, 0), bevel=.006, col=lin('#f0dfb8')); p.box((w, .035, d), 'hide', T(0, .185, 0), bevel=.016, seg=3, wob=.002, cuts=4); y = .2035
    p.box((.02, .012, d - .01), 'hide', T(-w / 2 + .1, y - .004, 0), bevel=.006)
    for sx in (1,):
        for sz in (-1, 1): corner(p, T(sx * w / 2, y, sz * d / 2), -sx, -sz, .17)
    line = lambda pts, t=.0065: p.tube([(x, y, z) for x, z in pts], t, 'brass', n=8); a, b2, e, f = -w / 2 + .15, w / 2 - .07, -d / 2 + .07, d / 2 - .07
    for q in ([(a, e), (b2 - .1, e)], [(a, f), (b2 - .1, f)], [(a, e), (a, f)], [(b2, e + .1), (b2, f - .1)]): line(q)
    cx = (a + b2) / 2; line([(cx - .2, .06), (cx - .2, -.12), (cx, -.32), (cx + .2, -.12), (cx + .2, .06), (cx - .2, .06)], .011); line([(cx - .05, .06), (cx - .05, -.05)] + [(cx + math.sin(math.radians(k)) * .05, -.05 - math.cos(math.radians(k)) * .05) for k in range(-80, 81, 20)] + [(cx + .05, .06)], .008); line([(cx + .11, -.215), (cx + .11, -.31), (cx + .16, -.31), (cx + .16, -.165)], .009)
    p.tube([(w / 2 - .22, .1, d / 2 - .04), (w / 2 - .215, .06, d / 2 + .04), (w / 2 - .22, .03, d / 2 + .1)], .014, 'satin', n=8, col=lin('#b5532f'))
    return p.finish()

def book():
    p = Part('Journal', 9); r = p.r
    for s in (-1, 1): # boards, then the block of pages as many fanned sheets
        p.box((W + .1, .03, D + .1), 'hide', T(s * (W + .1) / 2, .015, 0), bevel=.012, seg=3, wob=.002, cuts=4)
        n = 26
        for i in range(n):
            t = i / (n - 1); q = 1 - t; w = W + .058 * q ** .8 + (r.uniform(-.0035, .0035) if i < n - 1 else 0); d = D + .022 * q + (r.uniform(-.006, .008) if i < n - 1 else 0); y = .03; lift = lambda u, k=t: y + (rise(u * W) - .03) * (.1 + .9 * k)
            nx = 40; b = bmesh.new(); rows = []
            for j in range(2):
                z = (-.5 + j) * d; rows.append([b.verts.new((s * u * w, lift(u), z)) for u in [((a / nx) ** 1.7) for a in range(nx + 1)]])
            for a in range(nx): f = [rows[0][a], rows[0][a + 1], rows[1][a + 1], rows[1][a]]; b.faces.new(f if s < 0 else f[::-1])
            bmesh.ops.recalc_face_normals(b, faces=b.faces)
            for f in b.faces:
                if f.normal.y < 0: f.normal_flip()
            p.add(b, 'sheetpaper' if i == n - 1 else 'edges', col=mixc((1, 1, 1), (.72, .6, .42), r.random() * .8), smooth=True)
    if HOUSE: # brass corners
        for sx in (-1, 1):
            for sz in (-1, 1): corner(p, T(sx * (W + .1), .031, sz * (D + .1) / 2), -sx, -sz)
    p.box((.075, .02, D + .07), 'hide', T(0, .012, 0), bevel=.008)
    for i in range(9 if not TALL else 11): # long stitches in the gutter
        m = 9 if not TALL else 11; z0 = -D / 2 + .06 + i * (D - .12) / m; z1 = z0 + (D - .12) / m * .62; p.tube([(0, .012, z0), (.001, .024, z0 + .008), (.001, .025, (z0 + z1) / 2), (.001, .024, z1 - .008), (0, .012, z1)], .0055, 'thread', n=8)
    # Two ribbons, out of the spine and over the lower edge.
    for x, c, L, k in ((.03, '#b5532f' if HOUSE else '#a63a2c', .1 if HOUSE else .2, 1), (-.03, '#d9a441' if HOUSE else '#3d6f86', .06 if HOUSE else .12, -1)):
        pts = [Vector((x * (.6 + .4 * t) + .035 * k * max(0, t - .55) ** 1.5 * 3 + .006 * math.sin(t * 8), (.048 + .012 * math.sin(t * 9 + k)), -D * .52 + t * (D * 1.02 + L))) for t in [i / 40 for i in range(41)]]
        for q in pts:
            if q.z > D / 2: f = (q.z - D / 2) / L; q.y = .05 * (1 - f) ** 2 + .006
        b = bmesh.new(); w = .0135; row = [(b.verts.new(q + Vector((-w, 0, 0))), b.verts.new(q + Vector((w, 0, 0)))) for q in pts]; e = pts[-1]; row[-1][0].co.z += .02; row[-1][1].co.z += .02; mid = b.verts.new(e + Vector((0, 0, -.004)))
        for a, c2 in zip(row, row[1:]): b.faces.new((a[0], a[1], c2[1], c2[0]))
        b.faces.new((row[-1][0], mid, row[-1][1])) if False else None; bmesh.ops.recalc_face_normals(b, faces=b.faces); p.add(b, 'satin', col=lin(c), smooth=True)
    return p.finish()

def clip(p, m, L=.13):
    w = .02
    def arc(cx, cz, rad, a0, a1, n=8): return [(cx + math.cos(a0 + (a1 - a0) * i / n) * rad, 0, cz + math.sin(a0 + (a1 - a0) * i / n) * rad) for i in range(n + 1)]
    pts = [(w, .002, -L * .28)] + arc(0, L * .36, w, 0, math.pi) + arc(-w + w * .78 * 1, -L * .4, w * .78, math.pi, TAU)[0:] + arc(w * .1, L * .22, w * .52, 0, math.pi) + [(-w * .42, .006, -L * .18)]
    with p.at(m): p.tube(pts, .0032, 'brass', n=8)
def tape_roll(p, m, c1, c2):
    with p.at(m): p.lathe([(.05, 0), (.105, 0), (.107, .004), (.107, .06), (.105, .064), (.05, .064), (.05, 0)], 'satin', n=52, col=lin(c1)); p.lathe([(.046, -.001), (.054, -.001), (.054, .066), (.046, .066), (.046, -.001)], 'pale', n=40); [p.lathe([(.06 + i * .012, .0645), (.063 + i * .012, .0652), (.066 + i * .012, .0645)], 'satin', n=52, col=lin(c2)) for i in range(4)]
def card(p, m, w, h, img=None, col='#f7eed6'):
    p.sheet(w, h, 'paper', m @ R('x', -90), nx=10, ny=10, bend=lambda u, v: (0, 0, .004 + .02 * abs(u - .5) ** 2 + .02 * max(0, v - .7) ** 2), col=lin(col))
    if img: p.sheet(w - .05, h - .07, f'img:public/painted/plates/{img}.webp', m @ T(0, .0035, -.012) @ R('x', -90), nx=10, ny=10, bend=lambda u, v: (0, 0, .004 + .02 * abs(u - .5) ** 2 + .02 * max(0, v - .7) ** 2))

def desk():
    p = Part('Desk top', 5); r = p.r; z = -2.2; p.box((6, .02, 5), 'black', T(0, -.1, 0), bevel=0)
    while z < 2.2: h = r.uniform(.36, .5); p.box((5, .08, h - .006), 'oak', T(r.uniform(-.2, .2), -.042, z + h / 2), bevel=.008, wob=.0015, cuts=6, axis=0); z += h
    x0 = W + .05
    if not TALL:
        with p.at(T(-1.13, 0, -.5) @ S(3.3)): mug(p, T(0, 0, 0) @ R('y', 200), lin('#7fa3a0')); p.lathe([(0, .079), (.034, .079)], 'seedcoat', n=30, col=lin('#6b3a1e'))
        pencil(p, T(-1.03, .03, .26) @ R('y', 12) @ S(3.4), lin('#d9a441'), .18); pencil(p, T(-1.12, .03, .32) @ R('y', -5) @ S(3.4), lin('#4d7564'), .16)
        tape_roll(p, T(-1.09, 0, .62), '#e8b9a0', '#fbe9d8'); tape_roll(p, T(.98, 0, -.68), '#9db98a', '#dfe8c8'); clip(p, T(-.98, .006, -.02) @ R('y', 40)); clip(p, T(1.17, .006, .1) @ R('y', -30)); clip(p, T(1.1, .006, .62) @ R('y', 75))
        card(p, T(-.62, .004, -.72) @ R('y', 8), .3, .24, 'stream'); card(p, T(-.3, .008, -.75) @ R('y', -11), .27, .22, 'meadow')
        card(p, T(1.12, .004, .42) @ R('y', 14), .26, .2, None, '#cfe0d6')
        for x, z_, a in ((1.02, -.25, 20), (-.96, -.68, 60)): p.lathe([(0, .03), (.02, .026), (.026, .012), (.02, 0)], 'seedcoat', T(x, 0, z_) @ R('y', a), n=18, col=lin('#8d5a30'))
    else:
        tape_roll(p, T(.75, 0, -.84), '#e8b9a0', '#fbe9d8'); card(p, T(.26, .004, -.86) @ R('y', -8), .34, .26, 'stream'); pencil(p, T(.62, .03, .92) @ R('y', 80) @ S(3.2), lin('#d9a441'), .2); clip(p, T(.86, .006, .8) @ R('y', 30))
    return p.finish()

def lights():
    s = bpy.context.scene; w = s.world.node_tree.nodes['Background']; w.inputs[0].default_value = (*lin('#fff1de'), 1); w.inputs[1].default_value = .5
    sun = bpy.data.lights.new('Sun', 'SUN'); sun.energy = 2.3; sun.angle = .06; sun.color = lin('#ffecca'); o = bpy.data.objects.new('Sun', sun); s.collection.objects.link(o); o.rotation_euler = (b3((0, 0, 0)) - b3((-2.6, 3.6, -1.7))).to_track_quat('-Z', 'Y').to_euler()
    light('AREA', (2.5, 3, 2), (0, 0, 0), 26, '#ffd9b0', 2.5)
    # What stands between the sun and the desk: window bars, and leaves outside them.
    d = Vector((-2.6, 3.6, -1.7)).normalized(); g = Part('Window bars', 3)
    for i in range(-3, 4): a = d * 4 + Vector((i * 2.36 + (1.2 if not TALL else 1.1), 0, 0)); g.beam(a + Vector((0, 0, -3)), a + Vector((0, 0, 3)), .05, .03, 'black'); a = d * 4 + Vector((0, 0, i * 1.72 + .8)); g.beam(a + Vector((-4, 0, 0)), a + Vector((4, 0, 0)), .05, .03, 'black')
    for i in range(150):
        a = i * 2.4; x, z = (-1.12 + g.r.gauss(0, .4), -.62 + g.r.gauss(0, .26)) if i % 2 else (1.2 + g.r.gauss(0, .26), .72 + g.r.gauss(0, .34)); g.leaf(Matrix.Translation(d * 4.5 + Vector((x, 0, z))) @ R('y', a * 57) @ R('x', 80), .2, .09, 'black')
    g = g.finish(); g.visible_camera = g.visible_diffuse = g.visible_glossy = False

if __name__ == '__main__':
    s = reset(); (shut if SHUT else book)(); lights()
    if not HOUSE: desk()
    if not TALL and not HOUSE: # one of the seedlings has dropped off in the sun beside the book, face up
        o = assemble('tender', look='asleep', arms=((-60, 30), (60, 30)), name='Napping'); o.matrix_world = Matrix.Translation(b3((1.07, .045, -.36))) @ Matrix.Rotation(math.radians(-24), 4, 'Z') @ Matrix.Rotation(math.radians(-90), 4, 'X') @ Matrix.Scale(.2, 4)
    cam = bpy.data.cameras.new('C'); o = bpy.data.objects.new('C', cam); s.collection.objects.link(o); s.camera = o; high = 9
    px, vw, vh, cx = (1190, 1200, 2320, .46) if TALL else (952, 2400, 1500, 0)
    if HOUSE: px, vw, vh, cx = (900, 900, 1080, 0) if SHUT else (1190, 1130, 2060, W / 2) if TALL else (952, 1820, 1150, 0)
    s.render.film_transparent = HOUSE
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = vw, vh, 40 if DRAFT else 100
    o.location = b3((cx, high, 0)); cam.sensor_fit = 'HORIZONTAL'; cam.angle = 2 * math.atan(vw / px / 2 / (high - TOP * .85))
    look(f'{args[1]}/journal-{args[0]}.png', 48 if DRAFT else 220)
