"""Things that need real cloth or real scans: stuffed cushions, and the CC0 models from Poly Haven (see docs/portfolio/ASSET_REGISTER.md).
Everything ends up inside a kit Part, so it is lit and baked with the rest."""
import bpy, bmesh, hashlib, math, os
import numpy as np
from mathutils import Matrix, Vector, noise
import kit
from kit import ROOT, T, R, S
CC0 = os.path.join(ROOT, 'assets/blender/cc0')

def _run(ob, frames, **set_):
    m = ob.modifiers.new('c', 'CLOTH'); s = m.settings; s.quality = set_.pop('quality', 6); s.mass = .25; s.tension_stiffness = s.compression_stiffness = 18; s.shear_stiffness = 8; s.bending_stiffness = .6; s.air_damping = 2
    m.collision_settings.use_collision = False; m.collision_settings.use_self_collision = False;
    for k, v in set_.items():
        if k == 'gravity': s.effector_weights.gravity = v
        else: setattr(s, k, v)
    m.point_cache.frame_start = 1; m.point_cache.frame_end = frames; sc = bpy.context.scene; sc.frame_start, sc.frame_end = 1, frames
    for f in range(1, frames + 1): sc.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); return me
def _drop(ob): me = ob.data; bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)

_shapes = {}
def stuffed(size, press=6, grow=.12, n=34, seed=0, box=0.0, frames=26):
    """A sewn cover, a little too big, blown up from inside: the creases are the cloth's own. size = (width, thickness, depth); box = height of the side strip."""
    key = (size, press, grow, n, seed, box) + (() if box else ('out',))
    if key in _shapes: return _shapes[key]
    keep = os.path.join(CC0, 'cloth', hashlib.md5(repr(key).encode()).hexdigest() + '.npz') # sewn once, then remembered
    if os.path.exists(keep):
        z = np.load(keep); me = bpy.data.meshes.new('s'); me.from_pydata(z['co'], [], z['q'].tolist() if 'q' in z else []); lay = me.uv_layers.new(name='a'); lay.data.foreach_set('uv', z['uv']); _shapes[key] = me; return me
    w, h, d = size; b = bmesh.new(); uv = b.loops.layers.uv.new('a'); nx = n; ny = max(8, int(n * d / w)); rows = max(1, round(box / (w / nx))) if box else 1
    def ring(y, k=1): return [(x, y, z) for x, z in edge]
    top = {}; bot = {}
    for j in range(ny + 1):
        for i in range(nx + 1):
            u, v = i / nx, j / ny; x, z = (u - .5) * w, (v - .5) * d; c = 1 - .035 * (abs(2 * u - 1) * abs(2 * v - 1)) ** 4; rim = i in (0, nx) or j in (0, ny); q = noise.noise(Vector((u * 5 + seed, v * 5, seed))) * .006
            if box or not rim: top[i, j] = b.verts.new((x * c, box / 2 + (0 if rim else .012 + q), z * c)); bot[i, j] = b.verts.new((x * c, -box / 2 - (0 if rim else .012 + q), z * c))
            else: top[i, j] = bot[i, j] = b.verts.new((x * c, 0, z * c))
    def face(vs, us):
        f = b.faces.new(vs); f.smooth = True
        for l, t in zip(f.loops, us): l[uv].uv = t
    for j in range(ny):
        for i in range(nx):
            q = [(i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j)]; us = [(a / nx, c / ny) for a, c in q]; face([top[k] for k in q], us); face([bot[k] for k in q[::-1]], us[::-1])
    if box:
        loop = [(i, 0) for i in range(nx)] + [(nx, j) for j in range(ny)] + [(i, ny) for i in range(nx, 0, -1)] + [(0, j) for j in range(ny, 0, -1)]; m = len(loop); prev = [top[k] for k in loop]
        for r in range(1, rows + 1):
            cur = [bot[k] for k in loop] if r == rows else [b.verts.new(top[k].co.lerp(bot[k].co, r / rows)) for k in loop]
            for a in range(m): z = (a + 1) % m; face([prev[a], prev[z], cur[z], cur[a]], [(a / m * 3, r / rows * .2)] * 4)
            prev = cur
    bmesh.ops.recalc_face_normals(b, faces=b.faces); b.normal_update(); b.faces.ensure_lookup_table()
    if b.faces[0].normal.y < 0: bmesh.ops.reverse_faces(b, faces=b.faces[:]) # the air pushes along the normals: facing in, the cover blows up through itself and twists at the corners
    me = bpy.data.meshes.new('s'); b.to_mesh(me); b.free(); ob = bpy.data.objects.new('s', me); bpy.context.scene.collection.objects.link(ob)
    out = _run(ob, frames, use_pressure=True, uniform_pressure_force=press, shrink_min=-grow, gravity=0); _drop(ob)
    co = np.empty(len(out.vertices) * 3); out.vertices.foreach_get('co', co); co = co.reshape(-1, 3); co -= (co.max(0) + co.min(0)) / 2; ext = np.ptp(co, axis=0); co *= np.array([w, h + (box and 0), d]) / ext; out.vertices.foreach_set('co', co.ravel()); 
    q = [list(f.vertices) for f in out.polygons]; uvs = np.empty(len(out.loops) * 2); out.uv_layers.active.data.foreach_get('uv', uvs); os.makedirs(os.path.dirname(keep), exist_ok=True); np.savez(keep, co=co, q=np.array(q), uv=uvs); _shapes[key] = out; return out
def pattern(b, size, n, box):
    """The pieces a cover is sewn from, laid flat in metres: 1 its top, 2 its underside, 3 the strip round its side. Faces are in the order stuffed() makes them."""
    w, _, d = size; nx, ny = n, max(8, int(n * d / w)); sew, piece = b.loops.layers.uv.new('sew'), b.faces.layers.int.new('sewn'); uv = b.loops.layers.uv['a']; m = 2 * (nx + ny); b.faces.ensure_lookup_table(); flat = 2 * nx * ny
    rows = max(1, (len(b.faces) - flat) // m)
    for k, f in enumerate(b.faces):
        if k < flat:
            f[piece] = 1 + k % 2
            for l in f.loops: l[sew].uv = (10 * (k % 2) + l[uv].uv.x * w, l[uv].uv.y * d)
        else:
            r, a = divmod(k - flat, m); f[piece] = 3 # corners: here, next along, next along and below, below
            for l, (i, j) in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[sew].uv = (20 + (a + i) / m * 2 * (w + d), (r + j) / rows * box)
def put(p, me, mat, m, col=(1, 1, 1), sub=0, sewn=None):
    b = bmesh.new(); b.from_mesh(me)
    if sewn:
        pattern(b, *sewn)
    if sub: bmesh.ops.subdivide_edges(b, edges=b.edges, cuts=sub, use_grid_fill=True, smooth=1)
    p.add(b, mat, m, axis=0, col=col, smooth=True)
def stuff(p, m, size, mat, col=(1, 1, 1), **k): put(p, stuffed(size, **k), mat, m, col, sewn=(size, k.get('n', 34), k.get('box', 0)))

# ---------------------------------------------------------------- models
_lib = {}
def model(name, parts=None, tris=6000, cut=False, thin=None):
    """Load a CC0 model once: joined, thinned to about `tris`, with clear parts of leaf cards cut away. Returned in the site's axes, standing on y = 0."""
    key = (name, tuple(parts or ()), tris)
    if key in _lib: return _lib[key]
    f = f'{CC0}/mod/{name}/{name}.gltf'; before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f); new = [o for o in bpy.data.objects if o not in before]; obs = [o for o in new if o.type == 'MESH']; use = [o for o in obs if not parts or any(o.name.split('.')[0].endswith(q) or q == o.name.split('.')[0] for q in parts)]
    if cut:
        for o in use: _cut(o)
    total = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in use); out = []
    for o in use:
        me = o.data; mw = o.matrix_world.copy(); k = min(1, tris / max(1, total))
        if k < .97: d = o.modifiers.new('d', 'DECIMATE'); d.ratio = k; d.use_collapse_triangulate = True; bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        else: me = me.copy()
        me.transform(Matrix.Rotation(-math.pi / 2, 4, 'X') @ mw); out.append(me)
    lo = [min(min(v.co[i] for v in me.vertices) for me in out) for i in range(3)]; hi = [max(max(v.co[i] for v in me.vertices) for me in out) for i in range(3)]; mv = T(-(lo[0] + hi[0]) / 2, -lo[1], -(lo[2] + hi[2]) / 2)
    for me in out:
        me.transform(mv)
        for mt in me.materials: tidy(mt)
    for o in new: bpy.data.objects.remove(o)
    print('MODEL', name, parts or '', [round(b - a, 2) for a, b in zip(lo, hi)], sum(sum(len(p.vertices) - 2 for p in me.polygons) for me in out), flush=True); _lib[key] = out; return out
def _cut(o):
    """Cut the leaf shapes out of their see-through cards."""
    img = None
    for m in o.data.materials:
        for n in m.node_tree.nodes:
            if n.type == 'BSDF_PRINCIPLED' and n.inputs['Alpha'].is_linked:
                x = n.inputs['Alpha'].links[0].from_node
                while x.type != 'TEX_IMAGE': x = next(i for i in x.inputs if i.is_linked).links[0].from_node
                img = x.image
    if not img: return
    W, H = img.size; px = np.empty(W * H * 4, np.float32); img.pixels.foreach_get(px); a = px.reshape(H, W, 4)[..., 3]
    if a.min() > .5: return
    at = lambda u: a[min(H - 1, int((u.y % 1) * H)), min(W - 1, int((u.x % 1) * W))]
    b = bmesh.new(); b.from_mesh(o.data); uv = b.loops.layers.uv.active
    for _ in range(4): # only split faces that the outline runs through
        es = set()
        for f in b.faces:
            q = [l[uv].uv for l in f.loops]; c = sum(q, Vector((0, 0))) / len(q); s = [at(x) > .5 for x in q + [c] + [x.lerp(c, .5) for x in q]]
            if any(s) and not all(s): es |= {e for e in f.edges if e.calc_length() > .004}
        if not es: break
        bmesh.ops.subdivide_edges(b, edges=list(es), cuts=1); bmesh.ops.triangulate(b, faces=[f for f in b.faces if len(f.verts) > 3])
    bmesh.ops.delete(b, geom=[f for f in b.faces if at(sum((l[uv].uv for l in f.loops), Vector((0, 0))) / len(f.loops)) < .5], context='FACES'); b.to_mesh(o.data); b.free()
def tidy(m):
    """Read pictures from our own 'art' coordinates, and keep only what can be baked."""
    if m.get('tidy'): return
    m['tidy'] = 1; t = m.node_tree; bs = next((n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'), None); u = t.nodes.new('ShaderNodeUVMap'); u.uv_map = 'art'
    for n in t.nodes:
        if n.type == 'TEX_IMAGE' and not n.inputs[0].is_linked: t.links.new(u.outputs[0], n.inputs[0])
        elif n.type == 'TEX_IMAGE' and n.inputs[0].links[0].from_node.type == 'UVMAP': n.inputs[0].links[0].from_node.uv_map = 'art'
        elif n.type == 'MAPPING': t.links.new(u.outputs[0], n.inputs[0])
        elif n.type == 'NORMAL_MAP': n.uv_map = 'art'; n.inputs[0].default_value = .8
    if bs:
        for l in list(bs.inputs['Alpha'].links): t.links.remove(l)
        bs.inputs['Alpha'].default_value = 1
        if bs.inputs['Metallic'].is_linked: # bare metal bakes black: keep a third of it
            s = bs.inputs['Metallic'].links[0].from_socket; k = t.nodes.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; k.inputs[1].default_value = .35; t.links.new(s, k.inputs[0]); t.links.new(k.outputs[0], bs.inputs['Metallic'])
def tint(name, me, col=None, gain=1.0, leaf=False):
    """A recoloured copy of a model's material, registered with the kit."""
    if name in kit._made: return name
    m = me.copy(); m.name = name; t = m.node_tree; bs = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); src = bs.inputs['Base Color']
    if src.is_linked and (col or gain != 1):
        s = src.links[0].from_socket; x = t.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; t.links.new(s, x.inputs[6]); c = col or (1, 1, 1); x.inputs[7].default_value = (*(v * gain for v in c), 1); t.links.new(x.outputs[2], src)
    if leaf: # daylight through the leaf
        out = next(n for n in t.nodes if n.type == 'OUTPUT_MATERIAL'); tr = t.nodes.new('ShaderNodeBsdfTranslucent'); mx = t.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .35; t.links.new(src.links[0].from_socket, tr.inputs[0]); t.links.new(bs.outputs[0], mx.inputs[1]); t.links.new(tr.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], out.inputs[0])
    kit._made[name] = m; return name
def place(p, m, name, col=None, gain=1.0, leaf=False, sway=0, **k):
    """Set a CC0 model down in a Part."""
    for me in model(name, **k):
        b = bmesh.new(); b.from_mesh(me); uv = b.loops.layers.uv.active
        for i, mt in enumerate(me.materials):
            sub = b.copy(); bmesh.ops.delete(sub, geom=[f for f in sub.faces if f.material_index != i], context='FACES')
            if not sub.faces: sub.free(); continue
            tag = f"cc0:{mt.name}:{col}:{gain}"; tint(tag, mt, col, gain, leaf); n0 = len(p.bm.verts); p.add(sub, tag, m, axis=1, smooth=True)
            if sway: p.bm.verts.ensure_lookup_table(); [p.bm.verts[j].__setitem__(p.swing, (sway, p.tag / 4, 0, 1)) for j in range(n0, len(p.bm.verts))]
        b.free()
