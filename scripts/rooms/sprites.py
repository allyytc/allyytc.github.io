"""The seedlings: the small people who look after the cottage. One species, four callings. Original design.
blender -b -P scripts/rooms/sprites.py -- sheet <folder>   turnaround and expressions for approval
blender -b -P scripts/rooms/sprites.py -- build <folder>   sprites.glb for the site
A seedling stands 1 unit tall here (about 17 cm in the rooms), feet at y = 0, looking toward +z."""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from kit import *
import kit
KINDS = dict(guide=('#8fae4c', '#5f8a43', '#d3dc86'), gardener=('#d98a80', '#b25f5a', '#f3c0ae'), cleaner=('#a3937c', '#7c6c58', '#d8cab0'), tender=('#b0713c', '#7c4626', '#dca367'))
CREAM = lin('#f8ebcf')
WEB = False  # the site's copies carry fewer points, with their light painted on

def r_at(y): # plump at the bottom, narrowing into a soft crown
    k = (y - .4) / (.52 if y > .4 else .4); return .43 * math.sqrt(max(0, 1 - abs(k) ** 2.25))
def on(y, a, out=0): r = r_at(y) + out; return Vector((math.sin(a) * r, .1 + y, math.cos(a) * r * .95))

def body(p):
    b = bmesh.new(); n, m = (34, 24) if WEB else (56, 40); rows = []
    for j in range(m + 1):
        y = .92 * (1 - math.cos(j / m * math.pi)) / 2; rows.append([b.verts.new(on(y, i / n * TAU)) for i in range(n)] if 0 < j < m else [b.verts.new((0, .1 + y, 0))])
    for q, s in zip(rows, rows[1:]):
        for i in range(n): k = (i + 1) % n; f = [q[i % len(q)], q[k % len(q)], s[k % len(s)], s[i % len(s)]]; f = [v for x, v in enumerate(f) if v not in f[:x]]; b.faces.new(f)
    bmesh.ops.recalc_face_normals(b, faces=b.faces); p.add(b, 'seedskin', col=CREAM, smooth=True)

def husk(p, kind):
    """The seed coat it never quite climbed out of: open at the face, wrapped round the back, pointed at the tip."""
    base, deep, light = (lin(c) for c in KINDS[kind]); nu, nv = (46, 30) if WEB else (120, 92); b = bmesh.new(); rows = []; col = b.verts.layers.float_color.new('c')
    for j in range(nv + 1):
        t = j / nv; y = .035 + .895 * t; gap = 1.02 * (max(0, 1 - ((t - .5) / .43) ** 2) ** .5 if t > .5 else 1 - .1 * ((.5 - t) / .5) ** 2) if t < .93 else 0
        if kind == 'cleaner': gap *= 1.04
        row = []
        for i in range(nu + 1):
            u = i / nu * 2 - 1; a = math.pi + u * (math.pi - gap); edge = 1 - abs(u); q = on(min(y, .9199), a, .032 + .02 * (1 - min(1, edge * 9)) * (gap > .05) + .006 * math.cos(u * 26) * min(1, t * 4))
            tip = max(0, t - .84) / .16; q.y += tip ** 1.5 * .15; q.z -= tip ** 2 * .05; q.x += 0; low = max(0, 1 - t * 7); q.x *= 1 + .1 * low; q.z = q.z * (1 + .1 * low); q.y += .016 * low * math.cos(u * 14)
            v = b.verts.new(q); fleck = noise.noise(Vector((u * 9, t * 14, len(kind)))); c = mixc(deep, base, min(1, .15 + t * 1.3)); c = mixc(c, light, min(1, max(0, tip * .9 + (.55 if edge < .05 and gap > .05 else 0) + max(0, math.cos(u * 26)) * .16))); c = mixc(c, deep, .4 * min(1, max(0, (fleck - .3) * 5))); v[col] = (*c, 1); row.append(v)
        rows.append(row)
    for q, s in zip(rows, rows[1:]):
        for i in range(nu): b.faces.new((q[i], q[i + 1], s[i + 1], s[i]))
    bmesh.ops.remove_doubles(b, verts=b.verts, dist=.002); bmesh.ops.recalc_face_normals(b, faces=b.faces); bmesh.ops.solidify(b, geom=b.faces[:], thickness=.03); bmesh.ops.smooth_vert(b, verts=b.verts, factor=.35, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    paint_add(p, b, col)

def paint_add(p, b, layer, mat='seedcoat'):
    """Add a shape whose colour is painted per point."""
    start = len(p.bm.faces); order = [[v[layer][:3] for v in f.verts] for f in b.faces]; p.add(b, mat, smooth=True); p.bm.faces.ensure_lookup_table()
    for k, cs in enumerate(order):
        for l, c in zip(p.bm.faces[start + k].loops, cs): l[p.col] = (*c, .5)

def blob(p, m, size, mat, col, n=18): p.lathe([(math.sin(i / n * math.pi) * .5, -math.cos(i / n * math.pi) * .5) for i in range(n + 1)], mat, m @ S(*size), n=22, col=col)
def face(p, look='calm', eyes=True, rest=True):
    ink = lin('#2a1a16')
    for s in (-1, 1):
        if not eyes: break
        a = s * .37; q = on(.5, a, -.004); m = Matrix.Translation(q) @ R('y', math.degrees(a))
        if look in ('calm', 'glad', 'wonder'):
            big = 1.18 if look == 'wonder' else 1; blob(p, m, (.074 * big, .1 * big, .04), 'seedeye', ink); blob(p, m @ T(-.014, .024, .018), (.026, .03, .012), 'glow:#fffaf0:1', (1, 1, 1), 10); blob(p, m @ T(.015, -.022, .018), (.012, .014, .008), 'glow:#d8e6d0:0.6', (1, 1, 1), 8)
        else: arc = [(-.042 + .084 * i / 10, (.026 if look == 'happy' else -.02) * math.sin(i / 10 * math.pi), .012) for i in range(11)]; p.tube([m @ Vector(v) for v in arc], lambda t: .0045 + .006 * math.sin(t * math.pi), 'seedeye', n=8, col=ink)
    if not rest: return
    for s in (-1, 1):
        q = on(.4, s * .62, .003); blob(p, Matrix.Translation(q) @ R('y', math.degrees(s * .62)), (.095, .055, .012), 'seedblush', lin('#f0a08a'), 12)
    if look == 'wonder': blob(p, Matrix.Translation(on(.4, 0, .001)), (.036, .046, .012), 'seedeye', lin('#7a3528'))
    elif look != 'asleep':
        w = .036 if look == 'calm' else .05; p.tube([on(.425 - (.02 if look != 'calm' else .012) * math.sin(i / 10 * math.pi), (-1 + i / 5) * w * 2, .004) for i in range(11)], lambda t: .003 + .005 * math.sin(t * math.pi), 'seedeye', n=6, col=lin('#5a2c22'))
    else: blob(p, Matrix.Translation(on(.41, 0, .001)), (.024, .018, .01), 'seedeye', lin('#7a3528'))

def round_off(prof, k=4):
    out = []
    for i in range(len(prof) - 1):
        a, b, c, d = (Vector((*prof[min(len(prof) - 1, max(0, i + j))], 0)) for j in (-1, 0, 1, 2))
        for q in range(k): t = q / k; v = .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); out.append((max(0, v.x) if i + q else 0, v.y))
    return out + [prof[-1]]
def arm(p, s): p.lathe(round_off([(0, -.2), (.036, -.19), (.052, -.155), (.049, -.11), (.038, -.05), (.034, 0), (.0, .02)]), 'seedskin', n=18, col=mixc(CREAM, lin('#f2d4b4'), .35))
def foot(p, s): p.lathe(round_off([(0, -.1), (.058, -.1), (.082, -.085), (.085, -.06), (.062, -.02), (.05, .03), (0, .05)]), 'seedskin', S(1, 1, 1.25) @ T(0, 0, .012), n=20, col=mixc(CREAM, lin('#ecc7a2'), .5))
def stalk(p, h, lean=.0, col='#6f9440'): p.tube([(0, -.05, 0), (0, h * .4, -.012), (lean * .6, h * .8, -.004), (lean, h, .016)], lambda t: .017 - .006 * t, 'seedcoat', n=10, col=lin(col))
def leafy(p, m, L, W, c): p.leaf(m, L, W, 'seedcoat', col=lin(c), droop=.45, fold=.2, n=8)
def topper(p, kind):
    """Set on the tip of the coat; (0,0,0) is the tip itself."""
    if kind == 'guide': # a bud with a light in it
        stalk(p, .17, .03); leafy(p, T(.005, .06, 0) @ R('z', 60) @ R('x', 20), .15, .075, '#7f9f43'); leafy(p, T(0, .045, 0) @ R('z', -64) @ R('x', 18), .12, .065, '#94b04e')
        with p.at(T(.032, .165, .018) @ R('z', -8)):
            blob(p, T(0, .062, 0), (.112, .14, .112), 'glow:#ffe58f:1.6', (1, 1, 1))
            for i in range(5): p.leaf(R('y', i * 72) @ T(0, .0, .03) @ R('x', 6), .13, .075, 'seedcoat', col=lin('#b9c860' if i % 2 else '#a5bb50'), droop=-.5, fold=-.12, n=7)
    if kind == 'gardener': # one open flower
        stalk(p, .13, .02); leafy(p, T(.0, .05, 0) @ R('z', 66) @ R('x', 20), .13, .07, '#7f9f43')
        with p.at(T(.02, .135, .016) @ R('x', 24)):
            for ring, (n, L, W, c, up) in enumerate(((7, .15, .1, '#fdf1e0', 80), (6, .11, .08, '#fbe0cf', 56))): [p.leaf(R('y', 360 / n * i + ring * 24) @ R('x', up), L, W, 'seedcoat', col=lin(c), droop=-.18, fold=.14, n=6) for i in range(n)]
            blob(p, T(0, .018, 0), (.09, .06, .09), 'seedcoat', lin('#e9b03f')); [blob(p, T(math.cos(i * 2.4) * .032 * math.sqrt(i / 12), .043, math.sin(i * 2.4) * .032 * math.sqrt(i / 12)), (.016, .016, .016), 'seedcoat', lin('#c98426'), 6) for i in range(13)]
    if kind == 'cleaner': # a dandelion clock
        stalk(p, .13, -.02, '#8a9a58'); c = Vector((-.02, .235, .016)); blob(p, Matrix.Translation(c), (.05, .05, .05), 'seedcoat', lin('#b79d6d'), 10)
        many = 44 if WEB else 74
        for i in range(many):
            y = 1 - 2 * (i + .5) / many; a = i * 2.39996; d = Vector((math.cos(a) * math.sqrt(1 - y * y), y, math.sin(a) * math.sqrt(1 - y * y)));
            if d.y < -.82: continue
            e = c + d * (.122 + .008 * math.sin(i * 5)); p.tube([c + d * .02, e], .0017, 'seedtuft', n=4, col=lin('#f3ead4')); s = d.orthogonal().normalized(); t = d.cross(s)
            for k in range(4 if WEB else 6): q = (s * math.cos(k * (1.571 if WEB else 1.047)) + t * math.sin(k * (1.571 if WEB else 1.047))) * .022 + d * .012; p.tube([e, e + q], .0016, 'seedtuft', n=3, col=lin('#fffaf0'))
    if kind == 'tender': # an acorn cap pulled well down
        with p.at(T(0, -.205, .012) @ R('x', 4)):
            prof = [(.31, .0), (.335, .012), (.335, .04), (.315, .085), (.265, .14), (.185, .185), (.09, .21), (0, .215)]; p.lathe(prof + [(0, .19), (.17, .165), (.25, .12), (.295, .07), (.31, .0)][0:0], 'seedcoat', n=44, col=lin('#8d5a30')); p.lathe([(.31, 0), (.24, .02), (0, .03)], 'seedcoat', n=44, col=lin('#5a361c'))
            for j in range(6):
                f = j / 6; k = f * (len(prof) - 3) + 1; i0 = int(k); q0, q1 = prof[i0], prof[min(i0 + 1, len(prof) - 1)]; rr = q0[0] + (q1[0] - q0[0]) * (k - i0); yy = q0[1] + (q1[1] - q0[1]) * (k - i0); n = max(6, int(rr * 62))
                for i in range(n): a = (i + (j % 2) * .5) / n * TAU; blob(p, T(math.cos(a) * rr, yy, math.sin(a) * rr) @ R('y', -math.degrees(a)) @ R('z', 62 * f), (.022, .046, .052), 'seedcoat', mixc(lin('#a87040'), lin('#c98f52'), ((i * 7 + j * 3) % 5) / 5), 6)
            p.tube([(0, .2, 0), (.005, .25, 0), (.022, .29, .004)], lambda t: .021 - .004 * t, 'seedcoat', n=10, col=lin('#6b4024')); leafy(p, T(.012, .255, 0) @ R('z', -70) @ R('x', 10), .13, .07, '#c08a3a')

def tools():
    """Things to hold, each gripped at (0,0,0)."""
    out = {}
    p = Part('broom', 5); p.tube([(0, -.42, 0), (.005, 0, 0), (0, .42, 0)], .017, 'pale', n=9); p.lathe([(.022, -.42), (.05, -.45), (.05, -.48), (.028, -.49)], 'seedcoat', n=14, col=lin('#b0432e')); r = p.r
    for i in range(46): a = i * 2.4; d = .046 * math.sqrt(i / 46); p.tube([(math.cos(a) * d * .7, -.46, math.sin(a) * d * .5), (math.cos(a) * d * 2.5, -.66 + r.uniform(-.02, .02), math.sin(a) * d * 1.5)], .0065, 'seedcoat', n=4, col=mixc(lin('#c99a4e'), lin('#ecca82'), r.random()))
    out['broom'] = p
    p = Part('can', 6); p.lathe([(0, -.2), (.11, -.2), (.118, -.19), (.1, -.03), (.106, -.02), (.09, -.02), (.09, -.05), (0, -.05)], 'copper', n=26); p.tube([(.1, -.15, 0), (.18, -.09, 0), (.25, .02, 0)], lambda t: .019 - .007 * t, 'copper', n=10); p.lathe([(.01, 0), (.034, .028), (0, .034)], 'copper', T(.25, .02, 0) @ R('z', -48), n=14); p.tube([(-.09, -.04, 0), (-.05, .04, 0), (.05, .04, 0), (.09, -.04, 0)], .009, 'copper', n=8); out['can'] = p
    p = Part('duster', 7); p.tube([(0, -.16, 0), (0, .16, 0)], .015, 'pale', n=8); [p.leaf(T(0, .13, 0) @ R('y', i * 137.5) @ R('x', 14 + (i % 9) * 8), .26, .085, 'seedcoat', col=mixc(lin('#8cb1ea'), lin('#fdf8e8'), (i * 5 % 7) / 7), droop=.5, n=6) for i in range(34)]; out['duster'] = p
    p = Part('match', 8); p.tube([(0, -.2, 0), (0, .3, 0)], .013, 'pale', n=6); blob(p, T(0, .33, 0), (.05, .09, .05), 'glow:#ffb040:2', (1, 1, 1), 10); blob(p, T(0, .315, .008), (.03, .05, .034), 'glow:#fff0a8:3', (1, 1, 1), 8); out['match'] = p
    return out

_base = kit.make
def make(name):
    if name.startswith('seed'):
        k = N(name); g = k.g
        if name == 'seedeye': return k.finish(k.col, .12, spec=.7)
        if name == 'seedblush': k.b.inputs['Alpha'].default_value = .5; return k.finish(k.col, .9, spec=0)
        if name == 'seedtuft': k.b.inputs['Emission Color'].default_value = (1, .96, .86, 1); k.b.inputs['Emission Strength'].default_value = .18; return k.finish(k.col, .9, spec=0)
        s = k.noise(g, 9, 4, .6); f = k.noise(g, 120, 3, .6); c = k.mix(k.math('MULTIPLY', s, .16 if name == 'seedskin' else .3), k.col, (.9, .62, .36) if name == 'seedskin' else (.35, .2, .1)); m = k.finish(c, .82, f, .12, .004, spec=.12, sheen=.25)
        if name == 'seedskin': k.b.inputs['Subsurface Weight'].default_value = .22; k.b.inputs['Subsurface Radius'].default_value = (.12, .06, .03); k.b.inputs['Subsurface Scale'].default_value = .5
        return m
    if name == 'copper': k = N(name); return k.finish(k.mix(k.ramp(k.noise(k.g, 20, 5, .6), [(.42, 0.0), (.68, .7)]), lin('#d07a45'), lin('#5b7a63')), .3, metal=.4, spec=.5)
    return _base(name)
kit.make = make
TIP = Vector((0, 1.175, -.05)); SHOULDER = lambda s: Vector((s * .45, .5, .09)); HIP = lambda s: Vector((s * .17, .1, .03))

def assemble(kind, at=(0, 0, 0), turn=0, look='calm', arms=((-28, 0), (28, 0)), hold=None, lean=0, name=None):
    p = Part(name or kind, 3 + len(kind))
    with p.at(T(*at) @ R('y', turn) @ R('z', lean)):
        body(p); face(p, look); husk(p, kind)
        with p.at(Matrix.Translation(TIP)): topper(p, kind)
        for s, (out, fwd) in zip((-1, 1), arms):
            with p.at(Matrix.Translation(SHOULDER(s)) @ R('x', -fwd) @ R('z', out)): arm(p, s)
        for s in (-1, 1):
            with p.at(Matrix.Translation(HIP(s))): foot(p, s)
    return p.finish()

if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:]; reset(); s = bpy.context.scene; w = s.world.node_tree.nodes['Background']
    if args[0] == 'sheet':
        w.inputs[0].default_value = (*lin('#efeadd'), 1); w.inputs[1].default_value = .5; what = args[2] if len(args) > 2 else 'family'
        floor = Part('Paper'); floor.sheet(30, 14, 'card', T(0, 0, -3) @ R('x', -90), nx=1, ny=1); floor.sheet(30, 12, 'card', T(0, 6, -6.0), nx=1, ny=1)
        def card(name): 
            if name == 'card': k = N(name); return k.finish(lin('#e9e0c8'), 1, spec=0)
            return make(name)
        kit.make = card; floor.finish()
        light('AREA', (-4, 6, 5), (0, .6, 0), 360, '#fff4e0', 3); light('AREA', (5, 3, 3), (0, .6, 0), 90, '#cfe3ea', 3); light('AREA', (1, 4, -5), (0, .8, 0), 130, '#ffe2b4', 2)
        if what == 'family':
            for i, k in enumerate(KINDS): assemble(k, ((i - 1.5) * 1.35, 0, 0), 0, 'calm')
            camera((0, 1.0, 9), (0, .74, 0), 14.5, 2000, 760)
        elif what == 'turn':
            for i, a in enumerate((0, 45, 90, 180)): assemble('guide', ((i - 1.5) * 1.35, 0, 0), a, 'calm', name=f't{i}')
            camera((0, 1.0, 9), (0, .74, 0), 14.5, 2000, 760)
        elif what == 'looks':
            for i, (k, l, arms, lean) in enumerate((('guide', 'glad', ((-28, 0), (150, 20)), 6), ('gardener', 'happy', ((-70, 40), (70, 40)), 0), ('cleaner', 'wonder', ((-120, 10), (120, 10)), 0), ('tender', 'asleep', ((-12, 10), (12, 10)), -9))): assemble(k, ((i - 1.5) * 1.35, 0, 0), (-12, 10, 0, 14)[i], l, arms, lean=lean, name=f'l{i}')
            camera((0, 1.0, 9), (0, .74, 0), 14.5, 2000, 760)
        look(f'{args[1]}/sprites-{what}.png', 96)

    if args[0] == 'build':
        WEB = True; w.inputs[0].default_value = (*lin('#fff3dc'), 1); w.inputs[1].default_value = .7
        light('AREA', (-3, 5, 4), (0, .5, 0), 210, '#fff0d4', 3); light('AREA', (4, 2, -3), (0, .7, 0), 80, '#ffcf96', 2)
        floor = Part('Ground'); floor.sheet(6, 6, 'pale', R('x', -90), nx=1, ny=1); ground = floor.finish(); made = []
        def piece(name, draw, at=(0, 0, 0)):
            p = Part(name, 3); draw(p); ob = p.finish(); ob.location = b3(at); made.append(ob); return ob
        def light_up(obs, hide=()): # paint the light on: each point keeps the colour it was lit with
            for o in made: o.hide_render = o in hide
            for o in obs:
                me = o.data; me.color_attributes.new('lit', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = me.color_attributes['lit']
                bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
                bpy.ops.object.bake(type='COMBINED', target='VERTEX_COLORS')
        s.render.engine = 'CYCLES'; s.cycles.samples = 96; s.view_settings.view_transform = 'Standard'
        piece('body', body); piece('arm', lambda p: arm(p, 1), SHOULDER(1)); piece('foot', lambda p: foot(p, 1), HIP(1)); piece('eyes', lambda p: face(p, 'calm', True, False)); piece('mouth', lambda p: face(p, 'calm', False, True)); shut_ = piece('shut', lambda p: face(p, 'happy', True, False)); common = made[:]
        for i, k in enumerate(KINDS):
            coat = piece(f'{k}-coat', lambda p: husk(p, k)); top = piece(f'{k}-top', lambda p: topper(p, k), TIP); others = [o for o in made if o not in common + [coat, top]]
            light_up([coat, top] + ([o for o in common if o is not shut_] if i == 0 else []), others + [shut_])
        light_up([shut_], [o for o in made if o.name in ('eyes', 'gardener-coat', 'gardener-top', 'cleaner-coat', 'cleaner-top', 'tender-coat', 'tender-top')])
        for k, p in tools().items(): ob = p.finish(); ob.name = k; ob.location = b3((3 + len(made) * .1, .7, 0)); made.append(ob); light_up([ob], [o for o in made if o is not ob])
        bpy.ops.object.select_all(action='DESELECT')
        for o in made:
            o.select_set(True); o.hide_render = False
            for a in [a.name for a in o.data.color_attributes if a.name != 'lit']: o.data.color_attributes.remove(o.data.color_attributes[a])
            while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
            o.data.materials.clear(); print('PART', o.name, len(o.data.vertices), [round(v, 2) for v in o.data.color_attributes['lit'].data[len(o.data.vertices) // 2].color])
        os.makedirs('assets/blender/rooms', exist_ok=True); bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('assets/blender/rooms/sprites.blend'), copy=True)
        bpy.ops.export_scene.gltf(filepath=os.path.join(args[1], 'sprites.glb'), export_format='GLB', use_selection=True, export_yup=True, export_normals=False, export_materials='NONE', export_vertex_color='ACTIVE', export_animations=False, export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7, export_draco_color_quantization=10)
