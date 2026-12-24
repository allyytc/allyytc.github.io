"""Building kit for the painted rooms: shapes, materials and light. Runs inside Blender (blender -b -P study.py).
Everything is placed in the site's own space (x right, y up, z toward the viewer) and turned to Blender's axes at the end."""
import bpy, bmesh, json, math, os, random
from mathutils import Matrix, Vector, Euler, noise

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PAL = json.load(open(os.path.join(ROOT, 'src/theme/palette.json')))
TAU = math.tau

def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c)
def mixc(a, b, t): return tuple(x + (y - x) * t for x, y in zip(a, b))
def T(x=0, y=0, z=0): return Matrix.Translation((x, y, z))
def R(axis, deg): return Matrix.Rotation(math.radians(deg), 4, axis.upper())
def S(x, y=None, z=None): return Matrix.Diagonal((x, x if y is None else y, x if z is None else z, 1))

# How much each material answers the light as one walks past (0 = none, 1 = polished metal). The site draws that part live; everything else is in the painting.
GLOSS = dict(brass=.9, copper=.85, gilt=.75, glaze=.7, ceramic=.66, globe=.5, wax_red=.5, lampshade=.6, iron=.42, leather=.4, black=.34, plastic=.3, floor=.36, wax=.3, walnut=.26, oak=.22, greenwood=.24, bluewood=.24, redwood=.24, creamwood=.22, sagewood=.22, pale=.16, leaf=.2)
def turned(p):
    """A thrown pot has no flat bands: ease the outline between points that are far apart, and leave tight rims as drawn."""
    out = []
    for i, (a, b) in enumerate(zip(p, p[1:])):
        out.append(a); z, w = p[max(0, i - 1)], p[min(len(p) - 1, i + 2)]
        if math.dist(a, b) < .018: continue
        ta, tb = [((b[k] - z[k]) / 2 if math.dist(z, a) > .012 else b[k] - a[k]) for k in (0, 1)], [((w[k] - a[k]) / 2 if math.dist(b, w) > .012 else b[k] - a[k]) for k in (0, 1)]
        for t in (.25, .5, .75): h = (2 * t ** 3 - 3 * t * t + 1, t ** 3 - 2 * t * t + t, -2 * t ** 3 + 3 * t * t, t ** 3 - t * t); out.append(tuple(max(0, h[0] * a[k] + h[1] * ta[k] + h[2] * b[k] + h[3] * tb[k]) for k in (0, 1)))
    return out + [p[-1]]
class Part:
    """One exported piece. Every shape carries its own grain direction, tint and colour, so materials never look stamped."""
    def __init__(self, name, seed=1):
        self.name, self.bm, self.mats, self.r = name, bmesh.new(), [], random.Random(seed)
        self.grain = self.bm.loops.layers.float_vector.new('grain'); self.col = self.bm.loops.layers.float_color.new('col'); self.uvs = self.bm.loops.layers.uv.new('art')
        self.sew, self.sewn, self.sewing = self.bm.loops.layers.uv.new('sew'), self.bm.faces.layers.int.new('sewn'), 0 # cloth brings its own pattern pieces, in metres, so bake.py never cuts it into scraps
        self.stack = [Matrix()]; self.tag = 0; self.swing = self.bm.verts.layers.float_color.new('sway')  # sway: r = moves in the breeze, g = which door leaf this is (quarters), b = shine (GLOSS)
    @property
    def m(self): return self.stack[-1]
    def at(self, m): self.stack.append(self.m @ m); return self
    def __enter__(self): return self
    def __exit__(self, *a): self.stack.pop()
    def slot(self, mat):
        if mat not in self.mats: self.mats.append(mat)
        return self.mats.index(mat)
    def add(self, src, mat, m=None, axis=0, col=(1, 1, 1), smooth=False, uv=None, flat_uv=None):
        """Take a small bmesh into the piece. axis = grain direction in the shape's own space."""
        M = self.m @ (m or Matrix()); flip = M.determinant() < 0
        off = Vector((self.r.uniform(-40, 40), self.r.uniform(-40, 40), self.r.uniform(-40, 40))); tint = self.r.random(); order = [(0, 1, 2), (1, 2, 0), (2, 0, 1)][axis]
        idx, new = self.slot(mat), {}
        for v in src.verts: new[v] = w = self.bm.verts.new(M @ v.co); w[self.swing] = (1 if mat == 'leaf' else 0, self.tag / 4, GLOSS.get(mat, 0), 1)
        suv = src.loops.layers.uv.active; pattern = src.loops.layers.uv.get('sew'); piece = src.faces.layers.int.get('sewn'); self.sewing += 1 if piece else 0
        for f in src.faces:
            vs = [new[v] for v in f.verts]
            try: g = self.bm.faces.new(vs[::-1] if flip else vs)
            except ValueError: continue
            g.material_index = idx; g.smooth = smooth if isinstance(smooth, bool) else f.smooth
            loops = list(f.loops)[::-1] if flip else list(f.loops)
            for a, b in zip(g.loops, loops):
                c = b.vert.co; a[self.grain] = Vector((c[order[0]], c[order[1]], c[order[2]])) + off; a[self.col] = (*col, tint)
                if suv: a[self.uvs].uv = b[suv].uv
                if piece: a[self.sew].uv = b[pattern].uv
            if piece and f[piece]: g[self.sewn] = self.sewing * 4 + f[piece]
        src.free()
    # ---- shapes
    def box(self, size, mat, m=None, bevel=.006, col=(1, 1, 1), axis=None, wob=0, seg=2, cuts=0):
        x, y, z = size; b = bmesh.new(); bmesh.ops.create_cube(b, size=1); bmesh.ops.scale(b, vec=size, verts=b.verts)
        long = axis if axis is not None else max(range(3), key=lambda i: size[i])
        if cuts: bmesh.ops.subdivide_edges(b, edges=[e for e in b.edges if abs((e.verts[0].co - e.verts[1].co).normalized()[long]) > .9], cuts=cuts, use_grid_fill=True)
        if bevel: bmesh.ops.bevel(b, geom=[e for e in b.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > .5], offset=min(bevel, min(size) * .45), segments=seg, profile=.6, affect='EDGES', clamp_overlap=True)
        if wob:
            o = Vector((self.r.uniform(0, 99), self.r.uniform(0, 99), 0))
            for v in b.verts: v.co += noise.noise_vector(v.co * 2.3 + o) * wob
        for f in b.faces: f.smooth = True
        self.add(b, mat, m, axis=long, col=col, smooth=None)
    def beam(self, a, b, w, h, mat, up=(0, 1, 0), **k):
        a, b, up = Vector(a), Vector(b), Vector(up); d = (b - a); L = d.length; x = d.normalized(); z = x.cross(up).normalized(); y = z.cross(x)
        self.box((L, h, w), mat, Matrix.Translation((a + b) / 2) @ Matrix((x, y, z)).transposed().to_4x4(), axis=0, **k)
    def lathe(self, profile, mat, m=None, n=28, col=(1, 1, 1), smooth=True, wob=0, sq=1):
        b = bmesh.new(); rows = []
        if mat in ('ceramic', 'glaze') and len(profile) > 5: n, profile = max(n, 44), turned(profile)
        for (r, y) in profile: rows.append([b.verts.new((math.cos(i / n * TAU) * r, y, math.sin(i / n * TAU) * r * sq)) for i in range(n)] if r > 1e-5 else [b.verts.new((0, y, 0))])
        for p, q in zip(rows, rows[1:]):
            for i in range(n):
                j = (i + 1) % n; f = [p[i % len(p)], q[i % len(q)], q[j % len(q)], p[j % len(p)]]; f = [v for k, v in enumerate(f) if v not in f[:k]]
                if len(f) > 2: b.faces.new(f)
        if wob:
            o = Vector((self.r.uniform(0, 99), 0, 0))
            for v in b.verts: v.co += noise.noise_vector(v.co * 9 + o) * wob
        self.add(b, mat, m, axis=1, col=col, smooth=smooth)
    def tube(self, pts, r, mat, n=8, col=(1, 1, 1), closed=False):
        pts = [Vector(p) for p in pts]; b = bmesh.new(); rows = []; up = Vector((.13, .97, .21)); N = len(pts)
        for i, p in enumerate(pts):
            d = (pts[(i + 1) % N if closed else min(i + 1, N - 1)] - pts[(i - 1) % N if closed else max(i - 1, 0)]).normalized(); s = d.cross(up); s = s.normalized() if s.length > 1e-4 else Vector((1, 0, 0)); t = s.cross(d); up = t
            rr = r(i / max(1, N - 1)) if callable(r) else r; rows.append([b.verts.new(p + (s * math.cos(k / n * TAU) + t * math.sin(k / n * TAU)) * rr) for k in range(n)])
        for i in range(N if closed else N - 1):
            for k in range(n): b.faces.new((rows[i][k], rows[i][(k + 1) % n], rows[(i + 1) % N][(k + 1) % n], rows[(i + 1) % N][k]))
        if not closed: b.faces.new(rows[0][::-1]); b.faces.new(rows[-1])
        bmesh.ops.recalc_face_normals(b, faces=b.faces); self.add(b, mat, None, axis=1, col=col, smooth=True)
    def sheet(self, w, h, mat, m=None, nx=8, ny=8, bend=None, col=(1, 1, 1), thick=0, smooth=True, sewn=None):
        """A flat sheet in its own xy plane, facing +z, optionally bent: bend(u, v) -> (dx, dy, dz)."""
        b = bmesh.new(); uv = b.loops.layers.uv.new('a'); g = []
        for j in range(ny + 1):
            row = []
            for i in range(nx + 1):
                u, v = i / nx, j / ny; d = bend(u, v) if bend else (0, 0, 0); row.append((b.verts.new(((u - .5) * w + d[0], (v - .5) * h + d[1], d[2])), u, v))
            g.append(row)
        for j in range(ny):
            for i in range(nx):
                q = [g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]]; f = b.faces.new([t[0] for t in q])
                for l, t in zip(f.loops, q): l[uv].uv = (t[1], t[2])
        if thick: bmesh.ops.solidify(b, geom=b.faces[:], thickness=thick); bmesh.ops.recalc_face_normals(b, faces=b.faces)
        if sewn: # its two faces as whole pieces of cloth, `sewn` = (width, length)
            sew, piece = b.loops.layers.uv.new('sew'), b.faces.layers.int.new('sewn'); uv = b.loops.layers.uv['a']; ways = {}
            for f in b.faces:
                q = [l[uv].uv for l in f.loops]; lo, hi = [min(t[i] for t in q) for i in (0, 1)], [max(t[i] for t in q) for i in (0, 1)]
                if hi[0] - lo[0] < .4 / nx or hi[1] - lo[1] < .4 / ny: continue
                turn = sum(q[i].x * q[(i + 1) % len(q)].y - q[(i + 1) % len(q)].x * q[i].y for i in range(len(q))) > 0; f[piece] = 1 if turn else 2
                for l in f.loops: l[sew].uv = ((0 if turn else 10) + l[uv].uv.x * sewn[0], l[uv].uv.y * sewn[1])
        self.add(b, mat, m, axis=0, col=col, smooth=smooth)
    def poly(self, pts, depth, mat, m=None, bevel=.004, col=(1, 1, 1), axis=0):
        b = bmesh.new(); f = b.faces.new([b.verts.new((x, y, 0)) for x, y in pts]); r = bmesh.ops.extrude_face_region(b, geom=[f]); bmesh.ops.translate(b, vec=(0, 0, depth), verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)])
        bmesh.ops.recalc_face_normals(b, faces=b.faces)
        if bevel: bmesh.ops.bevel(b, geom=[e for e in b.edges if e.calc_face_angle(0) > .7], offset=bevel, segments=2, affect='EDGES', clamp_overlap=True)
        self.add(b, mat, m, axis=axis, col=col, smooth=False)
    def cushion(self, size, mat, m=None, col=(1, 1, 1), puff=.5, n=12):
        w, h, d = size; b = bmesh.new(); bmesh.ops.create_grid(b, x_segments=n, y_segments=n, size=.5); top = b.verts[:]
        r = bmesh.ops.extrude_face_region(b, geom=b.faces[:]); up = [v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)]; upset = set(up)
        for v in b.verts:
            x, y = v.co.x * 2, v.co.y * 2; e = max(0, (1 - abs(x) ** 3) * (1 - abs(y) ** 3)) ** .5; rim = 1 - .1 * (abs(x * y)) ** 2
            v.co = Vector((x * w / 2 * rim, (h / 2) * (e * puff * 2 * .7 + .16) * (1 if v in upset else -1), y * d / 2 * rim))
        bmesh.ops.recalc_face_normals(b, faces=b.faces); self.add(b, mat, m, col=col, smooth=True)
    # ---- things
    def book(self, h, w, t, col, m, paper=(.86, .78, .6), lean=0):
        """Upright, spine toward +z. h tall, w deep, t thick."""
        M = m @ R('z', lean); c = .0028
        with self.at(M):
            self.box((c, h, w), 'cloth', T(-t / 2 + c / 2, h / 2, -w / 2), bevel=.0012, col=col, axis=1, seg=1); self.box((c, h, w), 'cloth', T(t / 2 - c / 2, h / 2, -w / 2), bevel=.0012, col=col, axis=1, seg=1)
            self.box((t - .001, h, .006), 'cloth', T(0, h / 2, 0), bevel=.0028, col=col, axis=1); self.box((t - 2 * c, h - .01, w - .008), 'pages', T(0, h / 2, -w / 2 - .001), bevel=0, col=paper, axis=2)
            if t > .016 and self.r.random() < .7:
                g = (.75, .55, .22) if self.r.random() < .7 else (.85, .8, .66)
                for y in ([.14, .86] if self.r.random() < .5 else [.72, .78]): self.box((t + .0006, .0035, .002), 'cloth', T(0, h * y, .003), bevel=0, col=g)
    def shelf_books(self, a, b, y, depth, m=None, tall=(.17, .25), palette=None, gap=.12):
        """Fill a shelf from x=a to x=b with books, leaning and stacked here and there."""
        palette = palette or BOOKS; x = a; r = self.r
        with self.at(m or Matrix()):
            while x < b - .03:
                k = r.random()
                if k < .07 and x < b - .24: # a flat pile
                    yy = y; w = r.uniform(.17, .22)
                    for _ in range(r.randint(2, 4)):
                        t = r.uniform(.018, .036); self.book(w, r.uniform(.13, .16), t, r.choice(palette), T(x + w / 2 + .01, yy + t / 2, -.02) @ R('y', r.uniform(-7, 7)) @ T(-w / 2, 0, 0) @ R('z', -90)); yy += t
                    x += w + .025
                elif k < gap + .07: x += r.uniform(.04, .12)
                else:
                    t = r.uniform(.014, .046); h = r.uniform(*tall); w = r.uniform(.12, min(.18, depth - .03)); lean = r.choice([0, 0, 0, 0, 0, r.uniform(4, 11)]); c = r.choice(palette); c = tuple(max(0, v * r.uniform(.8, 1.15)) for v in c)
                    self.book(h, w, t, c, T(x + t / 2 + math.sin(math.radians(lean)) * h, y, r.uniform(-.03, -.005)), lean=lean); x += t + .0012 + math.sin(math.radians(lean)) * h
    def leaf(self, m, L, W, mat='leaf', col=(.2, .4, .12), droop=.35, fold=.25, n=5):
        b = bmesh.new(); rows = []
        for i in range(n + 1):
            t = i / n; w = W * math.sin(min(1, t * 1.08 + .04) * math.pi) ** .75 * (1 - t * .25); y = L * t; z = -droop * L * t * t; rows.append([b.verts.new((-w / 2, y, z + abs(w) * fold)), b.verts.new((0, y, z)), b.verts.new((w / 2, y, z + abs(w) * fold))])
        for p, q in zip(rows, rows[1:]): b.faces.new((p[0], p[1], q[1], q[0])); b.faces.new((p[1], p[2], q[2], q[1]))
        self.add(b, mat, m, axis=1, col=col, smooth=True)
    def pot(self, m, r=.09, h=.15, col=None, mat='clay'):
        with self.at(m): self.lathe([(0, .004), (r * .7, 0), (r * .74, .01), (r * .93, h * .78), (r * .94, h * .8), (r * 1.06, h * .8), (r * 1.08, h * .82), (r * 1.08, h), (r * .97, h), (r * .93, h * .86), (0, h * .86)], mat, col=col or (.55, .22, .11), wob=.0015); self.lathe([(r * .94, h * .87), (0, h * .9)], 'soil', col=(.05, .03, .02))
    def bush(self, m, n=26, L=.16, W=.06, spread=1.0, col=(.16, .34, .1), stem=.12, up=.6):
        r = self.r
        with self.at(m):
            for i in range(n):
                a = i * 2.39996 + r.uniform(-.3, .3); k = (i + .5) / n; tilt = (18 + 74 * k * spread) + r.uniform(-9, 9); h = stem * (1 - k * up) * r.uniform(.6, 1.3); d = Matrix.Rotation(a, 4, 'Y'); p = d @ R('x', tilt * .55) @ Vector((0, h, 0)); c = mixc(col, (.42, .55, .16), r.random() * .55 * (1 - k * .5))
                self.tube([(0, -.01, 0), p * .5 + Vector((0, .01, 0)), p], .0022, 'leaf', n=4, col=mixc(col, (.3, .3, .1), .4)); self.leaf(T(*p) @ d @ R('x', tilt), L * r.uniform(.65, 1.15), W * r.uniform(.7, 1.15), col=c, droop=r.uniform(.15, .6))
    def trail(self, start, length, col=(.13, .3, .1), out=(0, 0, 1), sway=.04, leaf=.05, step=.03):
        """A hanging vine."""
        r = self.r; p = Vector(start); o = Vector(out).normalized(); pts = []; n = max(4, int(length / step)); ph = r.uniform(0, 6)
        for i in range(n + 1):
            t = i / n; pts.append(p + Vector((math.sin(ph + t * 5) * sway * t, -length * t, 0)) + o * (.05 * math.sin(min(1, t * 6) * 1.57) + math.cos(ph + t * 4) * sway * .4 * t))
        self.tube(pts, .002, 'leaf', n=4, col=mixc(col, (.2, .14, .06), .5))
        for i, q in enumerate(pts[1:]):
            s = leaf * (1.1 - .55 * i / n) * r.uniform(.75, 1.2); a = math.degrees(math.atan2(o.x, o.z)) + (55 if i % 2 else -55) + r.uniform(-30, 30)
            self.leaf(T(*q) @ R('y', a) @ R('x', r.uniform(95, 135)), s, s * .85, col=mixc(col, (.4, .52, .16), r.random() * .6), droop=.3, n=3)
    def art(self, w, h, image, m, frame='oak', edge=.03, mount=.0):
        """A framed picture."""
        with self.at(m):
            for (sx, sy, px, py) in [(w + 2 * edge, edge, 0, h / 2 + edge / 2), (w + 2 * edge, edge, 0, -h / 2 - edge / 2), (edge, h, w / 2 + edge / 2, 0), (edge, h, -w / 2 - edge / 2, 0)]: self.box((sx, sy, .026), frame, T(px, py, .012), bevel=.005)
            self.sheet(w, h, 'paper', T(0, 0, .004), nx=1, ny=1, col=(.86, .8, .66)); self.sheet(w - 2 * mount, h - 2 * mount, image, T(0, 0, .006), nx=1, ny=1)
    def words(self, text, size, mat, m, font='public/fonts/Cormorant.ttf', depth=.004, col=(1, 1, 1), spacing=1.05):
        """Raised or painted lettering, centred."""
        c = bpy.data.curves.new('t', 'FONT'); c.body = text; c.font = bpy.data.fonts.load(font if font.startswith('/') else os.path.join(ROOT, font), check_existing=True); c.size = size; c.align_x = 'CENTER'; c.align_y = 'CENTER'; flat = depth < .002; c.extrude = 0 if flat else depth; c.bevel_depth = 0 if flat else depth * .25; c.resolution_u = 3 if flat else 4; c.space_character = spacing
        o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update(); me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); b = bmesh.new(); b.from_mesh(me); bpy.data.objects.remove(o)
        if flat: # ink: one flat face a letter, without the hundreds of tiny sides nobody can see
            bmesh.ops.remove_doubles(b, verts=b.verts, dist=size * .012); bmesh.ops.dissolve_limit(b, angle_limit=math.radians(9), verts=b.verts, edges=b.edges); bmesh.ops.triangulate(b, faces=b.faces[:]); b.normal_update()
            for f in b.faces:
                if f.normal.z < 0: f.normal_flip()
            bmesh.ops.translate(b, vec=(0, 0, depth), verts=b.verts)
        self.add(b, mat, m, col=col)
    # ---- finish
    def finish(self, collection=None):
        self.bm.transform(Matrix.Rotation(math.pi / 2, 4, 'X')); me = bpy.data.meshes.new(self.name); self.bm.to_mesh(me); self.bm.free()
        for n in self.mats: me.materials.append(material(n))
        ob = bpy.data.objects.new(self.name, me); (collection or bpy.context.scene.collection).objects.link(ob); return ob

BOOKS = [lin(c) for c in ['#7a2e24', '#2f4a3a', '#1f3b57', '#a8763a', '#5b2a3c', '#d8c39a', '#3f5c6e', '#8a4a2a', '#54622f', '#c08a4a', '#27343d', '#b7a07a', '#6d3a52', '#4d7564', '#94352b', '#ded0ae']]

# ---------------------------------------------------------------- materials
_made = {}
class N:
    """Tiny node helper."""
    def __init__(self, name):
        self.mat = bpy.data.materials.new(name); self.mat.use_nodes = True; self.t = self.mat.node_tree; self.t.nodes.clear()
        self.out = self.n('ShaderNodeOutputMaterial'); self.b = self.n('ShaderNodeBsdfPrincipled'); self.link(self.b.outputs[0], self.out.inputs[0])
        self.g = self.attr('grain').outputs['Vector']; c = self.attr('col'); self.col, self.tint = c.outputs['Color'], c.outputs['Alpha']
    def n(self, kind, **k):
        x = self.t.nodes.new(kind)
        for a, v in k.items(): setattr(x, a, v)
        return x
    def link(self, a, b): self.t.links.new(a, b)
    def put(self, sock, v):
        if hasattr(v, 'is_output'): self.link(v, sock)
        elif isinstance(v, tuple) and len(v) == 3 and sock.type == 'RGBA': sock.default_value = (*v, 1)
        else: sock.default_value = v
    def attr(self, name): return self.n('ShaderNodeAttribute', attribute_name=name)
    def map(self, v, scale, loc=(0, 0, 0)):
        x = self.n('ShaderNodeMapping'); self.link(v, x.inputs[0]); x.inputs['Scale'].default_value = scale; x.inputs['Location'].default_value = loc; return x.outputs[0]
    def noise(self, v, scale=5, detail=5, rough=.55, dist=0):
        x = self.n('ShaderNodeTexNoise'); self.link(v, x.inputs['Vector']); x.inputs['Scale'].default_value = scale; x.inputs['Detail'].default_value = detail; x.inputs['Roughness'].default_value = rough; x.inputs['Distortion'].default_value = dist; return x.outputs[0]
    def voro(self, v, scale, feature='F1', out='Distance', rand=1):
        x = self.n('ShaderNodeTexVoronoi', feature=feature); self.link(v, x.inputs['Vector']); x.inputs['Scale'].default_value = scale; x.inputs['Randomness'].default_value = rand; return x.outputs[out]
    def ramp(self, f, stops):
        x = self.n('ShaderNodeValToRGB'); self.put(x.inputs[0], f); e = x.color_ramp.elements
        while len(e) < len(stops): e.new(.5)
        for q, (p, c) in zip(e, stops): q.position = p; q.color = (*c, 1) if isinstance(c, tuple) else (c, c, c, 1)
        return x.outputs[0]
    def math(self, op, a, b=0, c=None, clamp=False):
        x = self.n('ShaderNodeMath', operation=op, use_clamp=clamp); self.put(x.inputs[0], a); self.put(x.inputs[1], b)
        if c is not None: self.put(x.inputs[2], c)
        return x.outputs[0]
    def mix(self, f, a, b, mode='MIX'):
        x = self.n('ShaderNodeMix', data_type='RGBA', blend_type=mode); self.put(x.inputs[0], f); self.put(x.inputs[6], a); self.put(x.inputs[7], b); return x.outputs[2]
    def wear(self, radius=.012):
        """1 on corners and edges, 0 on open faces."""
        b = self.n('ShaderNodeBevel', samples=6); b.inputs[0].default_value = radius; g = self.n('ShaderNodeNewGeometry'); d = self.n('ShaderNodeVectorMath', operation='DOT_PRODUCT'); self.link(b.outputs[0], d.inputs[0]); self.link(g.outputs['Normal'], d.inputs[1])
        return self.math('MULTIPLY', self.math('SUBTRACT', 1, d.outputs['Value']), 7, clamp=True)
    def dirt(self, dist=.12):
        a = self.n('ShaderNodeAmbientOcclusion', samples=6); a.inputs['Distance'].default_value = dist; return self.math('SUBTRACT', 1, a.outputs['AO'])
    def world(self): return self.n('ShaderNodeNewGeometry').outputs['Position']
    def uneven(self, rough):
        """No surface is equally smooth all over: handled patches are smoother, dusty corners and scuffs duller. This is what keeps things from looking moulded."""
        P = self.world(); smear = self.noise(self.map(P, (1, 1.7, 1)), 7, 5, .62, .8); scuff = self.noise(P, 58, 3, .6); spread = .34 if not isinstance(rough, (int, float)) or rough < .75 else .16
        r = self.math('ADD', rough, self.math('MULTIPLY', self.math('SUBTRACT', smear, .5), spread * 1.5)); r = self.math('ADD', r, self.math('MULTIPLY', self.math('SUBTRACT', scuff, .5), spread * .7)); return self.math('MINIMUM', self.math('MAXIMUM', self.math('ADD', r, self.math('MULTIPLY', self.dirt(.08), .3)), .14), 1)
    def finish(self, color, rough=.7, bump=None, height=.3, dist=.01, spec=.3, metal=0, sheen=0, sub=0):
        self.put(self.b.inputs['Base Color'], color); self.put(self.b.inputs['Roughness'], self.uneven(rough)); self.b.inputs['Specular IOR Level'].default_value = spec; self.b.inputs['Metallic'].default_value = metal
        if sheen: self.b.inputs['Sheen Weight'].default_value = sheen
        if sub: self.b.inputs['Subsurface Weight'].default_value = sub; self.b.inputs['Subsurface Radius'].default_value = (1, .5, .25); self.b.inputs['Subsurface Scale'].default_value = .03
        if bump is not None:
            x = self.n('ShaderNodeBump'); x.inputs['Strength'].default_value = height; x.inputs['Distance'].default_value = dist; self.link(bump, x.inputs['Height']); self.link(x.outputs[0], self.b.inputs['Normal'])
        return self.mat

def wood(name, dark, mid, light, rough=.55, ring=1.0, worn=None, paint=None, scale=1):
    k = N(name); g = k.g; warp = k.noise(k.map(g, (.9, 5, 5)), 1.4, 3, .5)
    v = k.n('ShaderNodeVectorMath', operation='ADD'); k.link(k.map(g, (.55 * scale, 9 * scale, 9 * scale)), v.inputs[0]); s = k.n('ShaderNodeVectorMath', operation='SCALE'); k.link(warp, s.inputs[0]); s.inputs[3].default_value = 1.1 * ring; k.link(s.outputs[0], v.inputs[1])
    big = k.noise(v.outputs[0], 1.6, 4, .55, .6); fine = k.noise(k.map(g, (3.2 * scale, 160 * scale, 160 * scale)), 1, 4, .6); lines = k.noise(k.map(g, (1.1 * scale, 46 * scale, 46 * scale)), 1, 3, .5, .4)
    f = k.math('ADD', k.math('MULTIPLY', big, .62), k.math('ADD', k.math('MULTIPLY', lines, .3), k.math('MULTIPLY', fine, .16)))
    f = k.math('ADD', f, k.math('MULTIPLY', k.math('SUBTRACT', k.tint, .5), .2))
    c = k.ramp(f, [(.36, dark), (.52, mid), (.7, light)]); c = k.mix(k.math('MULTIPLY', k.ramp(fine, [(.36, 1.0), (.47, 0.0)]), .32), c, mixc(dark, (0, 0, 0), .45))
    knot = k.voro(k.map(g, (1.2, 6, 6)), 1.1); c = k.mix(k.ramp(knot, [(.03, .85), (.12, 0.0)]), c, mixc(dark, (0, 0, 0), .35))
    w = k.wear(.014)
    if paint: # brushed paint over the boards, rubbed through on the corners
        brush = k.noise(k.map(g, (2.2, 90, 90)), 1, 4, .6); p = k.ramp(k.math('ADD', k.math('MULTIPLY', brush, .5), k.math('MULTIPLY', big, .5)), [(.35, mixc(paint, (0, 0, 0), .22)), (.55, paint), (.72, mixc(paint, (1, .95, .8), .16))])
        rub = k.math('MULTIPLY', w, k.ramp(k.noise(k.map(g, (5, 26, 26)), 1, 5, .7), [(.44, 0.0), (.6, 1.0)])); c = k.mix(rub, p, mixc(light, (1, 1, 1), .05))
    else: c = k.mix(k.math('MULTIPLY', w, .5), c, worn or mixc(light, (1, .9, .7), .3))
    c = k.mix(k.math('MULTIPLY', k.dirt(), .55), c, mixc(dark, (.02, .01, .01), .6))
    return k.finish(c, rough, k.math('ADD', k.math('MULTIPLY', fine, .5), lines), .35 if not paint else .2, .004)

def image_mat(name, path):
    k = N(name); i = k.n('ShaderNodeTexImage'); i.image = bpy.data.images.load(path, check_existing=True); u = k.n('ShaderNodeUVMap', uv_map='art'); k.link(u.outputs[0], i.inputs[0]); return k.finish(i.outputs[0], .8, spec=.15)

def material(name):
    if name in _made: return _made[name]
    _made[name] = m = make(name); return m
def make(name):
    if name.startswith('img:'): return image_mat(name, os.path.join(ROOT, name[4:]))
    if name.startswith('view:'):
        k = N(name); i = k.n('ShaderNodeTexImage'); i.image = bpy.data.images.load(os.path.join(ROOT, name[5:]), check_existing=True); k.link(k.n('ShaderNodeUVMap', uv_map='art').outputs[0], i.inputs[0]); k.link(i.outputs[0], k.b.inputs['Emission Color']); k.b.inputs['Emission Strength'].default_value = 1.25; k.finish((0, 0, 0), 1, spec=0); lp, tr, mx = k.n('ShaderNodeLightPath'), k.n('ShaderNodeBsdfTransparent'), k.n('ShaderNodeMixShader'); k.link(lp.outputs[0], mx.inputs[0]); k.link(tr.outputs[0], mx.inputs[1]); k.link(k.b.outputs[0], mx.inputs[2]); k.link(mx.outputs[0], k.out.inputs[0]); return k.mat
    if name.startswith('glow:'):
        _, h, power = name.split(':'); k = N(name); k.b.inputs['Emission Color'].default_value = (*lin(h), 1); k.b.inputs['Emission Strength'].default_value = float(power); return k.finish(lin(h), .6)
    if name == 'floor': return wood(name, lin('#4a2a18'), lin('#8c5a32'), lin('#c08a52'), .42, 1.2)
    if name == 'oak': return wood(name, lin('#5a3219'), lin('#9c6030'), lin('#cb8f4e'), .45)
    if name == 'walnut': return wood(name, lin('#2c170e'), lin('#59331d'), lin('#8a5a36'), .4)
    if name == 'beam': return wood(name, lin('#2e1a10'), lin('#5d3a22'), lin('#8d6240'), .75, 1.5)
    if name == 'pale': return wood(name, lin('#94703f'), lin('#c79f66'), lin('#e6c896'), .6)
    if name == 'greenwood': return wood(name, lin('#5a3219'), lin('#9c6030'), lin('#c08a52'), .5, paint=lin('#3c6a50'))
    if name == 'bluewood': return wood(name, lin('#5a3219'), lin('#9c6030'), lin('#c08a52'), .5, paint=lin('#3f6b80'))
    if name == 'redwood': return wood(name, lin('#4a2514'), lin('#8c5a32'), lin('#c08a52'), .5, paint=lin('#8f3f2c'))
    if name == 'creamwood': return wood(name, lin('#6a452a'), lin('#9c6a3c'), lin('#c08a52'), .55, paint=lin('#e4d5b0'))
    k = N(name); g = k.g; P = k.world()
    if name == 'plaster':
        big = k.noise(P, 1.1, 5, .6, .5); trowel = k.noise(k.map(P, (3, 3, 5)), 1.6, 6, .62, 1.4); f = k.math('ADD', k.math('MULTIPLY', big, .55), k.math('MULTIPLY', trowel, .45))
        c = k.ramp(f, [(.32, lin('#c9ab7c')), (.48, lin('#e6d2a6')), (.66, lin('#f6e9c8'))]); c = k.mix(k.math('MULTIPLY', k.dirt(.35), .75), c, lin('#8f6a44'))
        jag = k.n('ShaderNodeVectorMath', operation='ADD'); k.link(P, jag.inputs[0]); kick = k.n('ShaderNodeTexNoise'); k.link(P, kick.inputs['Vector']); kick.inputs['Scale'].default_value = 5; kick.inputs['Detail'].default_value = 6; push = k.n('ShaderNodeVectorMath', operation='SCALE'); k.link(kick.outputs[1], push.inputs[0]); push.inputs[3].default_value = .55; k.link(push.outputs[0], jag.inputs[1])
        crack = k.voro(jag.outputs[0], 1.1, 'DISTANCE_TO_EDGE'); c = k.mix(k.math('MULTIPLY', k.ramp(crack, [(.0015, 1.0), (.006, 0.0)]), k.ramp(k.noise(P, .9, 3), [(.5, 0.0), (.6, .6)])), c, lin('#8f6c44'))
        return k.finish(c, .92, trowel, .5, .02, spec=.1)
    if name == 'stone':
        n1 = k.noise(g, 9, 7, .65); n2 = k.noise(g, 2.2, 4, .6); base = k.mix(k.tint, lin('#a79a83'), lin('#7f7a70')); base = k.mix(k.math('MULTIPLY', n2, .7), base, lin('#c9b48c')); c = k.mix(k.ramp(n1, [(.38, .6), (.6, 0.0)]), base, lin('#5b5148'))
        c = k.mix(k.math('MULTIPLY', k.wear(.02), .45), c, lin('#dccdaa')); c = k.mix(k.math('MULTIPLY', k.dirt(.1), .8), c, lin('#3e3228')); return k.finish(c, .9, n1, .8, .02, spec=.12)
    if name == 'cloth':
        weave = k.noise(k.map(g, (420, 420, 420)), 1, 2, .5); wash = k.noise(g, 12, 4, .6); c = k.mix(k.math('MULTIPLY', wash, .45), k.col, (0, 0, 0)); c = k.mix(.6, c, k.col); c = k.mix(k.math('MULTIPLY', weave, .1), c, (1, .95, .85)); c = k.mix(k.math('MULTIPLY', k.wear(.003), .3), c, (.75, .6, .4)); return k.finish(c, .85, weave, .25, .002, spec=.1, sheen=.05)
    if name == 'pages':
        l = k.noise(k.map(g, (2, 900, 2)), 1, 1, .4); c = k.mix(k.ramp(l, [(.4, .5), (.55, 0.0)]), k.col, lin('#8d6f48')); return k.finish(c, .9, spec=.05)
    if name == 'paper':
        s = k.noise(g, 14, 5, .6); fib = k.noise(g, 220, 3, .6); c = k.mix(k.ramp(s, [(.5, 0.0), (.78, .5)]), k.col, lin('#c69a5c')); c = k.mix(k.math('MULTIPLY', fib, .12), c, (.4, .3, .2)); return k.finish(c, .92, fib, .12, .002, spec=.08)
    if name == 'linen':
        a = k.n('ShaderNodeTexWave', bands_direction='X'); k.link(g, a.inputs[0]); a.inputs[1].default_value = 190; a.inputs[2].default_value = 1.5; b = k.n('ShaderNodeTexWave', bands_direction='Y'); k.link(g, b.inputs[0]); b.inputs[1].default_value = 190; b.inputs[2].default_value = 1.5
        w = k.math('MULTIPLY', a.outputs[1], b.outputs[1]); s = k.noise(g, 5, 4, .6); c = k.mix(k.math('MULTIPLY', w, .3), k.col, (0, 0, 0)); c = k.mix(k.math('MULTIPLY', k.ramp(s, [(.45, 0.0), (.75, 1.0)]), .16), c, (1, .85, .6)); m = k.finish(c, .95, w, .3, .003, spec=.04, sheen=.08); k.b.inputs['Transmission Weight'].default_value = 0; return m
    if name == 'wool':
        s = k.noise(g, 130, 4, .75); w = k.noise(g, 7, 3, .5); c = k.mix(k.ramp(s, [(.35, .55), (.6, 0.0)]), k.col, (.03, .02, .015)); c = k.mix(k.math('MULTIPLY', w, .25), c, (1, .9, .7)); return k.finish(c, .98, s, .9, .008, spec=.03, sheen=.1)
    if name == 'leather':
        s = k.voro(g, 160, out='Distance'); w = k.noise(g, 8, 5, .6); c = k.mix(k.math('MULTIPLY', w, .6), k.col, mixc(lin('#2a120a'), (0, 0, 0), .2)); c = k.mix(k.math('MULTIPLY', k.wear(.02), .5), c, lin('#b98756')); return k.finish(c, .42, s, .2, .002, spec=.4)
    if name == 'brass':
        s = k.noise(g, 18, 5, .6); c = k.mix(k.ramp(s, [(.4, 0.0), (.68, .75)]), lin('#d9a441'), lin('#6a4a1e')); c = k.mix(k.math('MULTIPLY', k.dirt(.03), .7), c, lin('#3a2812')); return k.finish(c, .32, metal=.55, spec=.5)
    if name == 'iron':
        s = k.noise(g, 30, 5, .6); return k.finish(k.mix(s, lin('#1b1f22'), lin('#4a4a48')), .5, s, .3, .003, spec=.4)
    if name == 'ceramic':
        s = k.noise(g, 26, 4, .6); drip = k.noise(k.map(g, (9, 3, 9)), 1, 3, .5); c = k.mix(k.ramp(drip, [(.45, 0.0), (.65, .35)]), k.col, (.95, .88, .72)); c = k.mix(k.ramp(s, [(.62, 0.0), (.74, .4)]), c, lin('#5a3a22')); return k.finish(c, .24, k.noise(g, 17, 3, .5), .22, .003, spec=.5)
    if name == 'clay':
        s = k.noise(g, 22, 6, .65); c = k.mix(k.ramp(s, [(.45, 0.0), (.75, .6)]), k.col, lin('#e0b48a')); c = k.mix(k.math('MULTIPLY', k.dirt(.05), .5), c, lin('#3b1d10')); return k.finish(c, .85, s, .3, .004, spec=.12)
    if name == 'plastic':
        s = k.noise(g, 40, 3, .5); return k.finish(k.mix(k.math('MULTIPLY', s, .12), k.col, (.3, .22, .15)), .6, s, .15, .001, spec=.25)
    if name == 'soil': return k.finish(k.mix(k.noise(g, 60, 5, .7), (.02, .012, .008), (.12, .075, .045)), .98, k.noise(g, 60, 5, .7), 1, .01)
    if name == 'leaf':
        s = k.noise(k.map(g, (30, 6, 6)), 1, 3, .5); c = k.mix(k.math('MULTIPLY', s, .5), k.col, (.55, .62, .2)); m = k.finish(c, .5, s, .2, .003, spec=.3); t = k.n('ShaderNodeBsdfTranslucent'); k.put(t.inputs[0], k.mix(.4, c, (.5, .65, .1))); x = k.n('ShaderNodeMixShader'); x.inputs[0].default_value = .42; k.link(k.b.outputs[0], x.inputs[1]); k.link(t.outputs[0], x.inputs[2]); k.link(x.outputs[0], k.out.inputs[0]); return m
    if name == 'wicker':
        a = k.n('ShaderNodeTexWave', bands_direction='Y'); k.link(g, a.inputs[0]); a.inputs[1].default_value = 34; a.inputs[2].default_value = .4; s = k.noise(g, 60, 4, .6); c = k.ramp(k.math('ADD', k.math('MULTIPLY', a.outputs[1], .16), k.math('MULTIPLY', s, .84)), [(.2, lin('#4f2f16')), (.5, lin('#a5743c')), (.8, lin('#d9b071'))]); return k.finish(c, .8, a.outputs[1], .9, .01, spec=.15)
    if name == 'cork': return k.finish(k.ramp(k.noise(g, 90, 6, .75), [(.35, lin('#6d4522')), (.5, lin('#b07c45')), (.65, lin('#d6a66a'))]), .95, k.noise(g, 90, 6, .75), .5, .004, spec=.05)
    if name == 'black': return k.finish(lin('#14161a'), .35, spec=.4)
    raise KeyError(name)

# ---------------------------------------------------------------- scene, light, camera
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'
    p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices()
    for d in p.devices: d.use = d.type == 'METAL'
    s.cycles.device = 'GPU'; s.cycles.max_bounces = 8; s.cycles.diffuse_bounces = 5; s.cycles.glossy_bounces = 2; s.cycles.caustics_reflective = s.cycles.caustics_refractive = False; s.cycles.sample_clamp_indirect = 4
    s.view_settings.view_transform = 'Standard'; w = bpy.data.worlds.new('W'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.35, .5, .75, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .5; return s
def outlook(at, w, h, image, turn=0, power=1.6):
    """The painted view beyond a window (only for test pictures; the site draws its own)."""
    p = Part('Outlook'); p.sheet(w, h, 'view:' + image, T(*at) @ R('y', turn), nx=1, ny=1); o = p.finish(); o.visible_diffuse = o.visible_glossy = o.visible_shadow = False
    return o
def b3(p): return Vector((p[0], -p[2], p[1]))
def light(kind, at, to=None, power=10, color='#ffffff', size=1, size_y=None, name='L'):
    l = bpy.data.lights.new(name, kind); l.energy = power; l.color = lin(color); o = bpy.data.objects.new(name, l); bpy.context.scene.collection.objects.link(o); o.location = b3(at)
    o.visible_camera = False
    if kind == 'AREA': l.size = size; l.shape = 'RECTANGLE' if size_y else 'SQUARE'; l.size_y = size_y or size
    elif kind == 'SUN': l.angle = size
    else: l.shadow_soft_size = size
    if to is not None: o.rotation_euler = (b3(to) - b3(at)).to_track_quat('-Z', 'Y').to_euler()
    return o
def camera(at, to, fov, w, h):
    c = bpy.data.cameras.new('C'); o = bpy.data.objects.new('C', c); bpy.context.scene.collection.objects.link(o); o.location = b3(at); o.rotation_euler = (b3(to) - b3(at)).to_track_quat('-Z', 'Y').to_euler()
    c.sensor_fit = 'VERTICAL'; c.angle_y = math.radians(fov); c.clip_start = .02; s = bpy.context.scene; s.camera = o; s.render.resolution_x, s.render.resolution_y = w, h; return o
def look(path, samples=48):
    s = bpy.context.scene; s.cycles.samples = samples; s.cycles.use_denoising = True; s.render.filepath = path; s.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)
