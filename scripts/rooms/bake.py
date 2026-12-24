"""Turns a modelled room into something a browser can draw cheaply: one picture of the finished light per piece, and only the faces a visitor can see.
Used by study.py and hall.py. Nothing here touches the older room files."""
import bpy, bmesh, math, os, random, subprocess, sys, time
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
from kit import b3, S
TWO_SIDED = {'leaf', 'paper', 'linen', 'wool', 'shade', 'lampshade', 'cloth'}

def eyes(views):
    """Every place the visitor may look from: each view, turned a little and stepped a little, for wide and tall windows."""
    out = []
    for v in views:
        p, t = b3(v['at']), b3(v['to']); arm = p - t; turn = v.get('turn', .4); near = v.get('near', .72)
        for a in (-1, -.5, 0, .5, 1):
            for tilt in (-.5, .4):
                for k in ((1,) if abs(a) == .5 else (1, near)):
                    q = arm * k; q.rotate(Matrix.Rotation(a * turn, 3, 'Z')); q.rotate(Matrix.Rotation(tilt * v.get('tilt', .22), 3, Vector((q.y, -q.x, 0)).normalized())); e = t + q
                    b = v.get('box');
                    if b: e = Vector((min(max(e.x, b[0]), b[3]), min(max(e.y, -b[5]), -b[2]), min(max(e.z, b[1]), b[4])))
                    out.append((e, (t - e).normalized(), v['fov'], v.get('weight', 1)))
    return out

def visible(ob, tree, eye, most=26):
    """For each face: the sharpest pixels-per-metre it is ever seen at, or 0 when it never is."""
    me = ob.data; n = len(me.polygons); names = [m.name for m in me.materials]; two = np.array([k in TWO_SIDED or k.split(':')[0] in ('cc0', 'print') for k in names]); get = lambda a, w, t=np.float32, src=me.polygons: (lambda x: (src.foreach_get(a, x), x.reshape(-1, w) if w > 1 else x)[1])(np.empty(len(src) * w, t))
    C, N, A, M = get('center', 3), get('normal', 3), get('area', 1), get('material_index', 1, np.int32); size = np.sqrt(A); vs = [v.co.copy() for v in me.vertices]; tags = None
    if 'sway' in me.color_attributes: tags = np.empty(len(vs) * 4, np.float32); me.color_attributes['sway'].data.foreach_get('color', tags); tags = tags.reshape(-1, 4)[:, 1]
    want = np.zeros((n, len(eye)), np.float32)
    for i, (e, d, f, w) in enumerate(eye):
        r = C - np.array(e, np.float32); L = np.linalg.norm(r, axis=1); u = r / np.maximum(L, 1e-6)[:, None]; cone = math.cos(min(1.45, math.radians(f) * .95 + .12)); ok = (L > .05) & (u @ np.array(d, np.float32) > cone - size / np.maximum(L, .05)); ok &= (-(u * N).sum(1) > .01) | two[M]; want[:, i] = np.where(ok, 900 / (2 * math.tan(math.radians(f) / 2)) * w / np.maximum(.45, L), 0)
    order = np.argsort(-want, axis=1); count = (want > 0).sum(1); need = np.zeros(n); keep = np.zeros(n, bool)
    if tags is not None: keep = tags[get('loop_start', 1, np.int32) * 0 + np.array([p.vertices[0] for p in me.polygons])] > .1
    for p in me.polygons:
        k = p.index; m = count[k]
        if keep[k]: need[k] = max(want[k].max(), 60); continue       # door leaves turn, so all their sides are kept
        if not m: continue
        c, nn, ring = p.center, p.normal, list(p.vertices); pts = [c + nn * .0015]
        if len(ring) == 4 and p.area > .0012: # long boards may show only a sliver past what stands in front of them
            q0, q1, q2, q3 = (vs[i] for i in ring); nu, nv = (max(2, min(12, int(x / .08) + 2)) for x in ((q1 - q0).length, (q3 - q0).length)); pts += [(q0.lerp(q1, (i + .15) / (nu - .7)).lerp(q3.lerp(q2, (i + .15) / (nu - .7)), (j + .15) / (nv - .7))) + nn * .0015 for i in range(nu) for j in range(nv)]
        elif p.area > .0004: pts += [c.lerp(vs[i], .8) + nn * .0015 for i in (ring if len(ring) < 5 else ring[::max(1, len(ring) // 4)])]
        for i in order[k, :m][::max(1, m // most)]:
            e = eye[i][0]; face = (e - c).dot(nn) > 0
            for q in pts:
                qq = q if face else q - nn * .003; r = qq - e; L = r.length; hit = tree.ray_cast(e, r / L, L + .01)
                if hit[0] is None or hit[3] > L - .004 - L * .001: need[k] = want[k, i]; break
            if need[k]: break
    # A wide surface in plain sight of any place the camera stands is kept, softly, whichever way it was looking: on a walk it may turn there.
    spots = [e for e, *_ in eye][::max(1, len(eye) // 90)]
    for p in me.polygons:
        k = p.index
        if need[k] > 0 or p.area < .0025: continue
        c, nn = p.center, p.normal; pts = [c + nn * .0015] + [c.lerp(vs[i], .8) + nn * .0015 for i in list(p.vertices)[:4]]
        for e in spots:
            if (e - c).dot(nn) <= .01: continue
            if any(h[0] is None or h[3] > L - .004 - L * .001 for q in pts for r in [q - e] for L in [r.length] for h in [tree.ray_cast(e, r / L, L + .01)]): need[k] = 110; break
    # Neighbours of what is seen are kept too, so a face that only just peeps out is never missing.
    touch = np.zeros(len(vs))
    for p in me.polygons:
        if need[p.index] > 0:
            for i in p.vertices: touch[i] = max(touch[i], need[p.index])
    for p in me.polygons:
        if need[p.index] <= 0 and p.area > 6e-6 and count[p.index]: need[p.index] = max(touch[i] for i in p.vertices) * .5
    return need

def islands(bm, uv, need):
    """Groups of faces joined in the unwrapped picture. Only faces that are seen: a hidden neighbour must never decide whether a piece gets its own place."""
    seen, groups = {f for f in bm.faces if need[f.index] <= 0}, []
    for f in bm.faces:
        if f in seen: continue
        g, stack = [], [f]; seen.add(f)
        while stack:
            x = stack.pop(); g.append(x)
            for l in x.loops:
                for m in l.edge.link_loops:
                    y = m.face
                    if y in seen or y is x: continue
                    a, b = (m, m.link_loop_next) if m.vert is l.vert else (m.link_loop_next, m)
                    if (a[uv].uv - l[uv].uv).length_squared < 1e-10 and (b[uv].uv - l.link_loop_next[uv].uv).length_squared < 1e-10: seen.add(y); stack.append(y)
        groups.append(g)
    return groups

def unwrap(ob, need, size, margin=2, top=620):
    me = ob.data; layer = me.uv_layers.new(name='atlas'); me.uv_layers.active = layer; cloth = np.zeros(len(me.polygons), np.int32)
    if 'sewn' in me.attributes: me.attributes['sewn'].data.foreach_get('value', cloth)
    for c in np.unique(cloth[cloth > 0]): # a side of a cushion that shows is kept whole, so its painting has no holes
        on = cloth == c; seen = on & (need > 0)
        if seen.sum() > on.sum() * .1: need[on & ~seen] = need[on].max()
    for o in bpy.context.view_layer.objects: o.select_set(False)
    ob.select_set(True); bpy.context.view_layer.objects.active = ob
    for p in me.polygons: p.select = bool(need[p.index] > 0)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_mode(type='FACE'); bpy.ops.uv.smart_project(angle_limit=math.radians(68), island_margin=0, area_weight=.4, correct_aspect=False, scale_to_bounds=False)
    bm = bmesh.from_edit_mesh(me); uv = bm.loops.layers.uv['atlas']; bm.faces.ensure_lookup_table(); shown = [f for f in bm.faces if need[f.index] > 0]
    sew, piece = bm.loops.layers.uv.get('sew'), bm.faces.layers.int.get('sewn')
    if piece: # cloth is laid out by the pieces it is sewn from; cut by angle, every crease would become its own scrap with a torn edge
        for f in shown:
            if f[piece]:
                for l in f.loops: l[uv].uv = l[sew].uv
    sub = islands(bm, uv, need)
    for g in sub: # give each island the detail its closest look deserves
        w = max(need[f.index] for f in g); a3 = sum(f.calc_area() for f in g); a2 = 0
        for f in g:
            q = [l[uv].uv for l in f.loops]; a2 += abs(sum(q[i].x * q[(i + 1) % len(q)].y - q[(i + 1) % len(q)].x * q[i].y for i in range(len(q)))) / 2
        k = min(top, w) * math.sqrt(a3 / max(a2, 1e-12)) / 4096
        for f in g:
            for l in f.loops: l[uv].uv *= k
    pack(sub, uv, size, margin if size > 2000 else 1)
    used, ratio = 0, []
    for f in bm.faces:
        if need[f.index] <= 0:
            for l in f.loops: l[uv].uv = (-2, -2)
            continue
        q = [l[uv].uv for l in f.loops]; a = abs(sum(q[i].x * q[(i + 1) % len(q)].y - q[(i + 1) % len(q)].x * q[i].y for i in range(len(q)))) / 2; used += a; ratio.append(math.sqrt(a / max(1e-12, f.calc_area())) * size / min(top, need[f.index]))
    bmesh.update_edit_mesh(me); bpy.ops.object.mode_set(mode='OBJECT'); print(f'UNWRAP {ob.name}: {len(shown)}/{len(me.polygons)} faces kept, {len(sub)} islands, {used:.0%} filled, sharpness {np.median(ratio):.2f} of ideal', flush=True)

def pack(groups, uv, size, gap):
    """Turn every island to its tightest box, then stand the boxes in rows, tallest first, at the largest scale that fits."""
    boxes = []
    for g in groups:
        loops = [l for f in g for l in f.loops]; pts = np.array([l[uv].uv[:] for l in loops]); f = max(g, key=lambda f: f.calc_area()); q = [l[uv].uv for l in f.loops]; best = None
        dirs = {round(math.atan2(*(q[(i + 1) % len(q)] - q[i]).yx) % (math.pi / 2), 3) for i in range(len(q))} | {i * math.pi / 24 for i in range(12)}
        for a in dirs:
            c, s = math.cos(a), math.sin(a); r = pts @ np.array([[c, -s], [s, c]]); lo, hi = r.min(0), r.max(0); area = float(np.prod(hi - lo + .0006))
            if best is None or area < best[0]: best = (area, r - lo, hi - lo)
        r, wh = best[1], best[2]
        if wh[1] > wh[0]: r = np.stack([wh[1] - r[:, 1], r[:, 0]], 1); wh = wh[::-1]
        boxes.append((float(wh[0]), float(wh[1]), r, loops))
    boxes.sort(key=lambda b: (-b[1], -b[0]))
    def place(k):
        rows, spots, top = [], [], 0 # each row: [y, height, x so far]
        for w, h, _, _ in boxes:
            w, h = max(1.5, w * k) + 2 * gap, max(1.5, h * k) + 2 * gap
            if w > size: return None
            for row in rows:
                if row[1] >= h and row[2] + w <= size: break
            else:
                if top + h > size: return None
                row = [top, h, 0]; rows.append(row); top += h
                if len(rows) > 60 and rows[0][2] > size * .985: rows.pop(0)
            spots.append((row[2] + gap, row[0] + gap)); row[2] += w
        return spots
    lo, hi = .01, size * 40
    for _ in range(34):
        k = (lo * hi) ** .5
        if place(k): lo = k
        else: hi = k
    for (x, y), (w, h, r, loops) in zip(place(lo), boxes):
        for l, p in zip(loops, r): l[uv].uv = ((x + p[0] * lo) / size, (y + p[1] * lo) / size)

def expose(ob, size, samples, cam):
    """Bake the finished light into a new image."""
    s = bpy.context.scene; img = bpy.data.images.new(ob.name + ' light', size, size, float_buffer=True, alpha=True); img.generated_color = (0, 0, 0, 0)
    for m in ob.data.materials:
        n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = img; n.name = 'BAKE'; m.node_tree.nodes.active = n; n.select = True
    for o in bpy.context.view_layer.objects: o.select_set(False)
    ob.select_set(True); bpy.context.view_layer.objects.active = ob; s.cycles.samples = samples; b = s.render.bake; b.use_pass_direct = b.use_pass_indirect = b.use_pass_emit = True; b.margin = 0; b.use_clear = True; b.view_from = 'ACTIVE_CAMERA' if cam else 'ABOVE_SURFACE'
    t = time.time(); bpy.ops.object.bake(type='COMBINED'); a = np.empty(size * size * 4, np.float32); img.pixels.foreach_get(a); print(f'BAKED {ob.name} in {time.time() - t:.0f}s', flush=True)
    for m in ob.data.materials: m.node_tree.nodes.remove(m.node_tree.nodes['BAKE'])
    a = a.reshape(size, size, 4); return a[..., :3].copy(), a[..., 3] > .5

# ---- paint
def box(a, r):
    """Mean over a (2r+1) square, by running sums."""
    for ax in (0, 1):
        p = np.pad(a, [(r + 1, r) if i == ax else (0, 0) for i in range(a.ndim)]); c = np.cumsum(p, axis=ax, dtype=np.float64); n = a.shape[ax]; k = 2 * r + 1
        a = (np.take(c, range(k, k + n), ax) - np.take(c, range(0, n), ax)).astype(np.float32)
    return a
def brush(rgb, mask, r):
    """Lay the picture down in small dabs: every point takes the calmest of the four patches around it (a Kuwahara filter that respects piece edges)."""
    m = mask[..., None].astype(np.float32); h = max(1, r // 2 + r % 2); data = np.concatenate([rgb * m, (rgb * rgb).sum(-1, keepdims=True) * m, m], -1); sums = box(data, h); del data
    best = np.full(mask.shape, 1e9, np.float32); out = rgb.copy(); weight = np.zeros(mask.shape, np.float32); acc = np.zeros_like(rgb)
    for dy in (-h, h):
        for dx in (-h, h):
            q = np.roll(sums, (dy, dx), (0, 1)); n = np.maximum(q[..., 4], 1e-4); mean = q[..., :3] / n[..., None]; var = np.maximum(0, q[..., 3] / n - (mean * mean).sum(-1)); w = (q[..., 4] > (2 * h + 1) ** 2 * .25) / (1e-5 + var) ** 1.6; acc += mean * w[..., None]; weight += w
    ok = mask & (weight > 0); out[ok] = acc[ok] / weight[ok][:, None]; return out
def srgb(a): return np.where(a <= .0031308, a * 12.92, 1.055 * np.maximum(a, 1e-9) ** (1 / 2.4) - .055)
def grade(a, warm=1.0):
    """Lift the shadows toward a warm umber, keep the lights creamy, a touch more colour: gouache, not photography."""
    a = np.clip(a, 0, None) * 1.28; a = np.where(a > .82, .82 + (1 - np.exp(-(a - .82) / .22)) * .18, a); l = (a @ np.array([.3, .59, .11], np.float32))[..., None]; a = l + (a - l) * 1.1; sh = np.clip(1 - l / .42, 0, 1) ** 2; a = a * (1 - sh * .09) + sh * .09 * np.array([.30, .19, .15], np.float32) * warm; return np.clip(a, 0, 1)
def fill(rgb, mask):
    """Spread colour into the gaps between pieces so edges never show the background when seen from afar."""
    levels = [(rgb * mask[..., None], mask.astype(np.float32))]
    while levels[-1][1].shape[0] > 4:
        c, w = levels[-1]; n = c.shape[0] // 2; c = c.reshape(n, 2, n, 2, 3).sum((1, 3)); w = w.reshape(n, 2, n, 2).sum((1, 3)); k = np.maximum(w, 1e-6); on = w > 0; levels.append(((c / k[..., None]) * on[..., None], on.astype(np.float32)))
    c, w = levels[-1]
    for cc, ww in levels[-2::-1]: up = c.repeat(2, 0).repeat(2, 1); c = np.where(ww[..., None] > 0, cc, up)
    return c
def save(a, path, sizes, quality):
    size = a.shape[0]; img = bpy.data.images.new('out', size, size, alpha=False); img.colorspace_settings.name = 'Non-Color'; px = np.ones((size, size, 4), np.float32); px[..., :3] = a; img.pixels.foreach_set(px.ravel()); tmp = path + '.png'; img.filepath_raw = tmp; img.file_format = 'PNG'; img.save(); bpy.data.images.remove(img)
    for n, q, suffix in sizes: subprocess.run(['cwebp', '-quiet', '-q', str(q), '-m', '6', '-sharp_yuv', *(['-resize', str(n), str(n)] if n != size else []), tmp, '-o', f'{path}{suffix}.webp'], check=True); print('SAVED', f'{path}{suffix}.webp', os.path.getsize(f'{path}{suffix}.webp') // 1024, 'KB', flush=True)
    os.remove(tmp)

def plain(ob):
    """Swap the working materials for one flat one that only names its picture; keep leaf movement as a vertex colour."""
    me = ob.data
    bm = bmesh.new(); bm.from_mesh(me); uv = bm.loops.layers.uv['atlas']
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.loops[0][uv].uv.x < -1], context='FACES')
    for f in bm.faces: f.material_index = 0
    for n in ('art', 'sew'):
        if n in bm.loops.layers.uv: bm.loops.layers.uv.remove(bm.loops.layers.uv[n])
    if 'sewn' in bm.faces.layers.int: bm.faces.layers.int.remove(bm.faces.layers.int['sewn'])
    bm.loops.layers.float_vector.remove(bm.loops.layers.float_vector['grain']); bm.loops.layers.float_color.remove(bm.loops.layers.float_color['col']); bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=1e-5); bm.to_mesh(me); bm.free()
    me.materials.clear(); m = bpy.data.materials.new(ob.name); me.materials.append(m); print('KEPT', ob.name, sum(len(p.vertices) - 2 for p in me.polygons), 'triangles', flush=True)

def room(name, objs, views, out, web, samples=192, moving=(), dabs=4, extra=(), backing=None, only=None):
    """objs: {object: atlas size}. Writes <name>.glb and one picture per object (large, and half size for phones)."""
    os.makedirs(web, exist_ok=True); bpy.context.view_layer.update(); parts = list(objs); extra = [o for o in extra if o not in parts]; verts, faces, base = [], [], 0
    for o in parts + list(extra):
        verts += [o.matrix_world @ v.co for v in o.data.vertices]; faces += [[i + base for i in p.vertices] for p in o.data.polygons]; base = len(verts)
    tree = BVHTree.FromPolygons(verts, faces); eye = eyes(views); t = time.time()
    for o in parts: need = visible(o, tree, eye); print('SEEN', o.name, f'{time.time() - t:.0f}s', flush=True); unwrap(o, need, objs[o])
    for o in parts:
        size = objs[o]; rgb, mask = expose(o, size, samples, True); np.nan_to_num(rgb, copy=False, posinf=1); rgb = np.minimum(rgb, 4)
        rgb = srgb(grade(rgb)).astype(np.float32); soft = brush(rgb, mask, dabs); soft = soft * .82 + rgb * .18; rgb = fill(soft, mask); slug = o.name.lower().replace(' ', '-')
        save(rgb, os.path.join(web, slug), [(size, 82, ''), (size // 2, 78, '-small')], 82)
    if not only: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out, f'{name}-room.blend'), compress=True)
    for o in parts: plain(o)
    if only: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out, f'{name}-{only}.part.blend')); return
    if backing: backing.name = 'Backing'; backing.data.materials.clear()
    for o in bpy.context.view_layer.objects: o.select_set(o in parts or o == backing)
    export(name, web)
def export(name, web):
    bpy.ops.export_scene.gltf(filepath=os.path.join(web, f'{name}.glb'), export_format='GLB', use_selection=True, export_yup=True, export_materials='EXPORT', export_image_format='NONE', export_normals=False, export_vertex_color='NAME', export_vertex_color_name='sway', export_all_vertex_colors=False, export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7, export_draco_position_quantization=14, export_draco_texcoord_quantization=14, export_animations=False)
    print('GLB', os.path.getsize(os.path.join(web, f'{name}.glb')) // 1024, 'KB', flush=True)

def join(name, parts, out, web, backing=()):
    """Gather parts that were baked apart into one file for the site."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for n in parts:
        with bpy.data.libraries.load(os.path.join(out, f'{name}-{n}.part.blend')) as (src, dst): dst.objects = [o for o in src.objects if o.lower().endswith(n)]
        for o in dst.objects: bpy.context.scene.collection.objects.link(o)
    if backing: # plain dark sheets just behind the boards and plaster, so a crack shows shadow and never the garden
        me = bpy.data.meshes.new('Backing'); me.from_pydata([b3(p) for sheet in backing for p in sheet], [], [tuple(range(i * 4, i * 4 + 4)) for i in range(len(backing))]); bpy.context.scene.collection.objects.link(bpy.data.objects.new('Backing', me))
    for o in bpy.context.view_layer.objects: o.select_set(True)
    export(name, web)
