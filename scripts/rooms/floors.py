"""Both floors of the house as an inked, painted plan, seen from above with the roof lifted off. The rooms are the real ones, so the map always matches the house.
blender -b -P scripts/rooms/floors.py -- <ground|upper> <folder> [width] [samples]
Writes <folder>/floor-<name>.png (with see-through surroundings) and floor-<name>.json (where each room lies, in shares of the picture)."""
import sys, os, json, random
A = sys.argv[sys.argv.index('--') + 1:]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.argv = ['floors', '--', 'none']
import numpy as np
import living as L, study as U, community as C, art as D, sitting as B, bake
import kit
from kit import *
U.cottage = L
NAME, OUT = A[0], A[1]; WIDE = int(A[2]) if len(A) > 2 else 1000; SAMPLES = int(A[3]) if len(A) > 3 else 24
GROUND = NAME == 'ground'; CUT = 2.2 if GROUND else 2.12
HOUSE = [(-4.25, -3.2, 4.25, 6.5 if GROUND else 5.36), (-4.6, 1.35, -1.5, 7.0)]
if GROUND: ROOMS = [(L.X0, L.Z0, L.X1, L.WZ), (L.WX, L.WZ, L.X1, L.Z1), (B.X0, B.Z0, B.X1, B.Z1)]; WAYS = [(B.X1, L.ARCH['z'] - .62, L.WX, L.ARCH['z'] + .62), (L.DOOR['x'] - .58, L.Z1, L.DOOR['x'] + .58, 7.4)]
else: ROOMS = [(U.X0 - 1.09, U.Z0 - .6, U.X1 - 1.09, U.Z1 - .6), (L.UX, L.Z0, L.X1, L.UZ), (C.X0, C.Z0, C.X1, C.Z1), (D.X0, D.Z0, D.X1, D.Z1)]; WAYS = [(U.X1 - 1.09, L.UPDOOR['z'] - .43, L.UX, L.UPDOOR['z'] + .43), (C.WAY['x'] - .43, L.UZ, C.WAY['x'] + .43, C.Z0), (D.X1, C.ART['z'] - .42, C.X0, C.ART['z'] + .42)]
LABELS = dict(living=(L.X0, L.Z0, L.X1, L.Z1), sitting=(B.X0, B.Z0, B.X1, B.Z1)) if GROUND else dict(study=ROOMS[0], hall=ROOMS[1], community=ROOMS[2], art=ROOMS[3])

s = reset(); s.render.film_transparent = True; s.cycles.transparent_max_bounces = 40; hidden = []
def move(objs, x=0, y=0, z=0):
    for o in objs: o.location = o.location + Vector((x, -z, y))
def bring(makers, lights, seal, at=(0, 0, 0), low=None, room=None):
    """One room: its pieces, its light, and what must be out of the way when you look down into it."""
    made_of = L if makers[0] is L.shell else None; old = set(s.objects); made = []
    for f in makers: q = f(); q = q if isinstance(q, tuple) else (q,); made += [o.finish() if isinstance(o, Part) else o for o in q]
    lights(); new = [o for o in s.objects if o not in old]   # lamps and fire keep their glow; the daylight comes from above instead
    for o in new:
        if o.type == 'LIGHT' and o.data.type != 'POINT': bpy.data.objects.remove(o)
    for o in made:
        if True: # cut under the roof, and lower away from the walls so that no hanging lamp is sliced through
            me = o.data; slot = {}
            for p in me.polygons:
                x, y, z = p.center[0], p.center[2], -p.center[1]
                inner = min(min(x - a, c - x, z - b, d - z) if a < x < c and b < z < d else 0 for a, b, c, d in [room]) > .42 and not (made_of is L and x > 1.9)
                if y > (low(x, z) if low else CUT + .02 - at[1]) or (inner and y + at[1] > 1.66):
                    if p.material_index not in slot: m = me.materials[p.material_index].copy(); m['gone'] = 1; me.materials.append(m); slot[p.material_index] = len(me.materials) - 1
                    p.material_index = slot[p.material_index]
    move([o for o in s.objects if o not in old], *at); return made
if GROUND:
    made = bring((L.shell, L.furniture, L.things), L.lights, L.seal, room=(L.X0, L.Z0, L.X1, L.Z1)); made += bring((B.shell, B.furniture, B.details), B.lights, B.seal, low=lambda x, z: 2.05, room=(B.X0, B.Z0, B.X1, B.Z1))
else:
    made = bring((L.shell, L.upstairs), L.lights, L.seal, at=(0, -3, 0), room=(L.UX, L.Z0, L.X1, L.UZ)); made += bring((U.shell, U.furniture, U.details), U.lights, U.seal, at=(-1.09, 0, -.6), room=(U.X0, U.Z0, U.X1, U.Z1))
    made += bring((C.shell, C.furniture, C.details), C.lights, C.seal, low=lambda x, z: min(2.0, C.ceil(z) - .26 if not any(abs(x - q) < C.HW for q in C.DORMERS) else 1.95 if z > 4.2 else C.ceil(z) - .26), room=(C.X0, C.Z0, C.X1, C.Z1)); made += bring((D.shell, D.furniture, D.details), D.lights, D.seal, low=lambda x, z: min(1.95, max(D.over(x - D.XR), D.main(z)) - .22), room=(D.X0, D.Z0, D.X1, D.Z1))

# The thickness of the walls: everything inside the house that is not a room or a way through.
def slab():
    p = Part('Walls', 5); xs = sorted({v for r in HOUSE + ROOMS + WAYS for v in (r[0], r[2])}); zs = sorted({v for r in HOUSE + ROOMS + WAYS for v in (r[1], r[3])}); inside = lambda x, z, rs: any(a < x < c and b < z < d for a, b, c, d in rs)
    solid = lambda i, j: 0 <= i < len(xs) - 1 and 0 <= j < len(zs) - 1 and inside((xs[i] + xs[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2, HOUSE) and not inside((xs[i] + xs[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2, ROOMS + WAYS)
    g = bmesh.new(); top, foot = CUT - .02, -.4; face = lambda *v: g.faces.new([g.verts.new(q) for q in v])
    for i in range(len(xs) - 1):
        for j in range(len(zs) - 1):
            if not solid(i, j): continue
            a, c, b, d = xs[i], xs[i + 1], zs[j], zs[j + 1]; face((a, top, b), (a, top, d), (c, top, d), (c, top, b))
            for on, u, v in ((solid(i - 1, j), (a, b), (a, d)), (solid(i + 1, j), (c, d), (c, b)), (solid(i, j - 1), (c, b), (a, b)), (solid(i, j + 1), (a, d), (c, d))):
                if not on: face((u[0], foot, u[1]), (v[0], foot, v[1]), (v[0], top, v[1]), (u[0], top, u[1]))
    p.add(g, 'beam', None, axis=0); return p.finish()
def around():
    """The step and path below, the tiles in front above. (Until 2026-12-22 hedges and flowers grew about the walls; the owner asked for a plain drawing.)"""
    p = Part('Around', 9); r = random.Random(12)
    if GROUND:
        p.box((1.5, .16, .62), 'stone', T(L.DOOR['x'], -.16, 7.0), bevel=.04, wob=.02, cuts=5)
        for i in range(9): q = r.uniform(.17, .27); p.lathe([(0, -.02), (q, 0), (q * .8, .045), (0, .05)], 'stone', T(L.DOOR['x'] + (-1) ** i * r.uniform(.12, .3) - i * .04, -.3, 7.45 + i * .17) @ R('y', r.uniform(0, 90)) @ S(1, 1, r.uniform(.6, .9)), n=9, wob=.02)
    else: # the front slope of the roof, under the two dormers
        for j in range(8):
            z = 5.44 + j * .2; y = CUT - .1 - j * .19; x = -1.42 - (j % 2) * .12
            while x < 4.42: w = r.uniform(.19, .27); p.box((w - .012, .03, .27), 'clay', T(x + w / 2, y + r.uniform(-.008, .008), z) @ R('x', 43 + r.uniform(-3, 3)) @ R('y', r.uniform(-1.5, 1.5)), bevel=.008, col=mixc(lin('#a2442c'), lin(r.choice(('#b9583a', '#8a3524', '#c26a45', '#77663a'))), r.random() * .8)); x += w
    return p.finish()
rim, grow = slab(), around()
for m in bpy.data.materials: # the dark wool rug needs more light on paper than in a sunny room
    if m.name.split('.')[0] == 'rug:rug':
        t = m.node_tree; k = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color']; h = t.nodes.new('ShaderNodeHueSaturation'); h.inputs['Value'].default_value = 2.6; q = k.links[0].from_socket; t.links.new(q, h.inputs['Color']); t.links.new(h.outputs[0], k)
light('SUN', (-5, 9, -3.5), (0, 0, 0), 2.6, '#ffe2ae', .12)            # afternoon light from the top left, as on an old map
b = s.world.node_tree.nodes['Background']; b.inputs[0].default_value = (.98, .9, .76, 1); b.inputs[1].default_value = .72

MID, HIGH, SPAN = (-.17, 2.05), 21, 10.4; DEEP = 12.0
cam = camera((MID[0], HIGH, MID[1]), (MID[0], 0, MID[1] - .001), 30, WIDE, round(WIDE * DEEP / SPAN)); cam.rotation_euler = (0, 0, 0); cam.data.angle_y = 2 * math.atan(DEEP / 2 / (HIGH - CUT)); cam.data.clip_start = HIGH - CUT; cam.data.clip_end = 60
def seen(x, y, z): k = (HIGH - CUT) / (HIGH - y); return (.5 + (x - MID[0]) * k / SPAN, .5 + (z - MID[1]) * k / DEEP)
json.dump(dict(size=[s.render.resolution_x, s.render.resolution_y], rooms={k: [round(v, 4) for v in (*seen(a, CUT, b), *seen(c, CUT, d))] for k, (a, b, c, d) in LABELS.items()}, floor={k: [round(v, 4) for v in (*seen(a, 0, b), *seen(c, 0, d))] for k, (a, b, c, d) in LABELS.items()}), open(f'{OUT}/floor-{NAME}.json', 'w'), indent=1)

def through(kind=None):
    """Let the eye, and only the eye, pass the backs of boards and whatever was cut away. `kind` turns the picture into measurements for the ink."""
    for i, m in enumerate(bpy.data.materials):
        if not m.use_nodes or not m.users: continue
        t = m.node_tree; out = next((n for n in t.nodes if n.type == 'OUTPUT_MATERIAL' and n.is_active_output), None)
        if not out or not out.inputs[0].links: continue
        N_ = t.nodes.new; two = m.name.split('.')[0] in bake.TWO_SIDED or m.name.split(':')[0] in ('cc0', 'print')
        if kind:
            mix = out.inputs[0].links[0].from_node; geo = N_('ShaderNodeNewGeometry'); e = N_('ShaderNodeEmission'); sep, com = N_('ShaderNodeSeparateXYZ'), N_('ShaderNodeCombineXYZ')
            t.links.new(geo.outputs['Normal' if kind == 'form' else 'Position'], sep.inputs[0])
            if kind == 'form': t.links.new(sep.outputs[0], com.inputs[0]); t.links.new(sep.outputs[1], com.inputs[1]); com.inputs[2].default_value = (i * .618) % 1
            else: t.links.new(sep.outputs[2], com.inputs[0]); com.inputs[1].default_value = 1 if m.name.split('.')[0] in ('leaf',) or two else 0
            t.links.new(com.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], mix.inputs[1]); continue
        mix, clear, path = N_('ShaderNodeMixShader'), N_('ShaderNodeBsdfTransparent'), N_('ShaderNodeLightPath'); f = N_('ShaderNodeMath'); f.operation = 'MULTIPLY'; f.inputs[0].default_value = f.inputs[1].default_value = 1.0 if m.get('gone') else 0.0
        if not m.get('gone'): t.links.new(path.outputs['Is Camera Ray'], f.inputs[0])
        if not m.get('gone') and not two: t.links.new(N_('ShaderNodeNewGeometry').outputs['Backfacing'], f.inputs[1])
        t.links.new(f.outputs[0], mix.inputs[0]); t.links.new(out.inputs[0].links[0].from_socket, mix.inputs[1]); t.links.new(clear.outputs[0], mix.inputs[2]); t.links.new(mix.outputs[0], out.inputs[0])
def shot(tag, samples, clean):
    s.cycles.samples = samples; s.cycles.use_denoising = clean; path = f'{OUT}/{NAME}-{tag}.exr'; s.render.filepath = path; s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_mode = 'RGBA'; s.render.image_settings.color_depth = '32'; bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(path); im.colorspace_settings.name = 'Non-Color'; w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); return a.reshape(h, w, 4)
through(); paint = shot('paint', SAMPLES, True); through('form'); form = shot('form', 6, False); through('deep'); deep = shot('deep', 6, False)
np.savez_compressed(f'{OUT}/{NAME}.npz', paint=paint.astype(np.float16), form=form.astype(np.float16), deep=deep.astype(np.float16)); print('RENDERED', NAME, flush=True)
import ink; ink.finish(NAME, OUT)
