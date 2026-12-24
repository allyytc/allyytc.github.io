"""Builds the portfolio bunny: sculpted from soft forms, painted with vertex colours, rigged with a full skeleton.

Run: /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P scripts/build_bunny.py
Writes assets/blender/bunny-painted.blend (editable) and public/models/bunny.glb. Original work, no outside assets.
The bunny faces -Y in Blender (+Z on the web). Web code poses the bones, so no animation is stored here.
"""
import bpy, math, os
from mathutils import Vector, Euler, noise

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def ball(at, r, rot=(0, 0, 0), seg=24):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, location=at, rotation=rot)
    o = bpy.context.object; o.scale = r if hasattr(r, '__len__') else (r, r, r); return o

def limb(a, b, ra, rb, flat=1.0, n=7):
    a, b = Vector(a), Vector(b)
    return [ball(a.lerp(b, i / (n - 1)), (ra + (rb - ra) * i / (n - 1), ra + (rb - ra) * i / (n - 1), (ra + (rb - ra) * i / (n - 1)) * flat), seg=16) for i in range(n)]

parts = [
    ball((0, .135, .245), (.158, .185, .18)), ball((0, .02, .235), (.142, .2, .15)), ball((0, -.13, .25), (.118, .135, .14)),
    ball((0, -.205, .335), (.08, .095, .1)), ball((0, -.29, .435), (.107, .125, .108)), ball((0, -.385, .405), (.066, .066, .056)), ball((0, -.425, .398), (.044, .04, .04)),
    ball((0, .322, .285), (.052, .05, .054)),
]
for s in (-1, 1):
    parts += [ball((s * .046, -.345, .402), (.058, .07, .056))]
    parts += [ball((s * .108, .115, .185), (.074, .135, .125), (math.radians(-18), 0, 0))]
    parts += limb((s * .122, .015, .12), (s * .118, .165, .055), .052, .034)
    parts += limb((s * .118, .17, .036), (s * .116, -.075, .03), .032, .036, .82, 9)
    parts += limb((s * .076, -.165, .22), (s * .078, -.125, .125), .054, .036)
    parts += limb((s * .078, -.125, .125), (s * .07, -.185, .05), .035, .028)
    parts += [ball((s * .069, -.212, .03), (.031, .044, .028))]
    # Ears: long leaf shapes, a little cupped, leaning back and out.
    for i in range(15):
        t = i / 14; w = .012 + .036 * math.sin(math.pi * min(1, .16 + t * .84)) ** .8
        parts.append(ball((s * (.043 + t * .05 + t * t * .012), -.245 + t * .055 + t * t * .035, .505 + t * .285), (w, .0165, .03), (math.radians(-14), math.radians(s * 9), math.radians(-s * 24)), 14))
bpy.ops.object.select_all(action='DESELECT')
for p in parts: p.select_set(True)
bpy.context.view_layer.objects.active = parts[0]
bpy.ops.object.join(); body = bpy.context.object; body.name = 'BunnyBody'
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
m = body.modifiers.new('Skin', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .0095; m.use_smooth_shade = True
bpy.ops.object.modifier_apply(modifier=m.name)
m = body.modifiers.new('Soften', 'SMOOTH'); m.factor = .5; m.iterations = 7; bpy.ops.object.modifier_apply(modifier=m.name)
m = body.modifiers.new('Lighten', 'DECIMATE'); m.ratio = .34; bpy.ops.object.modifier_apply(modifier=m.name)
bpy.ops.object.shade_smooth()

def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return Vector([(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in c])
BACK, SIDE, CREAM, PINK, DARK = lin('#9a6b45'), lin('#c69a6a'), lin('#f8ead0'), lin('#e6a79a'), lin('#6d4a35')
def step(a, b, v): t = max(0, min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t)
colors = body.data.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
for i, v in enumerate(body.data.vertices):
    p, n = v.co, v.normal; j = noise.noise(p * 9) * .5 + noise.noise(p * 23) * .25
    c = SIDE.lerp(BACK, step(.24, .42, p.z + n.z * .06 + j * .07) if p.y > -.22 else step(.44, .54, p.z + j * .04) * .75)
    ear = p.z > .53
    if not ear:
        belly = step(.2, .11, p.z + n.z * .05 + abs(p.x) * .25 + j * .05) if -.2 < p.y < .3 else 0
        chest = step(-.1, -.2, p.y + j * .05) * step(.36, .27, p.z + j * .04)
        chin = step(-.33, -.4, p.y + j * .03) * step(.43, .395, p.z + j * .02)
        tail = step(.315, .345, p.y + j * .02) * step(.33, .29, p.z)
        feet = step(.075, .045, p.z + j * .02)
        around = max(0, 1 - (Vector((abs(p.x), p.y, p.z)) - Vector((.09, -.335, .46))).length / .056) * .8
        blaze = step(.03, .012, abs(p.x) + j * .01) * step(-.33, -.4, p.y) * .85
        c = c.lerp(CREAM, max(belly, chest, chin, tail, feet, around, blaze))
    else:
        front = -n.y + n.x * (1 if p.x > 0 else -1) * .1
        c = c.lerp(DARK, step(.72, .8, p.z + j * .02) * .7)
        c = c.lerp(PINK, step(.45, .8, front) * step(.8, .74, p.z) * step(.52, .57, p.z))
    colors.data[i].color = (*c, 1)

# Eyes and nose: separate small forms carried by the head bones.
details = []
for s in (-1, 1):
    e = ball((s * .0855, -.347, .46), (.0145, .0235, .0255), (0, 0, math.radians(s * 20)), 20); e.name = 'EyeL' if s > 0 else 'EyeR'; details.append((e, 'eye.L' if s > 0 else 'eye.R', '#1b1512'))
nose = ball((0, -.462, .411), (.017, .0105, .0115), seg=14); nose.name = 'Nose'; details.append((nose, 'nose', '#c97f78'))
for o, _, h in details:
    bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); bpy.ops.object.shade_smooth()
    a = o.data.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    for d in a.data: d.color = (*lin(h), 1)

rig = bpy.data.objects.new('BunnyRig', bpy.data.armatures.new('BunnyRig')); scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT')
def bone(name, a, b, parent=None, deform=True):
    e = rig.data.edit_bones.new(name); e.head, e.tail = a, b; e.use_deform = deform
    if parent: e.parent = rig.data.edit_bones[parent]
bone('root', (0, 0, 0), (0, 0, .08), None, False)
bone('hips', (0, .17, .25), (0, .05, .25), 'root'); bone('spine', (0, .05, .25), (0, -.07, .26), 'hips'); bone('chest', (0, -.07, .26), (0, -.185, .3), 'spine')
bone('neck', (0, -.185, .3), (0, -.25, .39), 'chest'); bone('head', (0, -.25, .39), (0, -.42, .42), 'neck'); bone('tail', (0, .27, .27), (0, .37, .3), 'hips')
for s, k in ((1, 'L'), (-1, 'R')):
    bone(f'thigh.{k}', (s * .1, .15, .24), (s * .122, .0, .125), 'hips'); bone(f'shin.{k}', (s * .122, .0, .125), (s * .118, .165, .05), f'thigh.{k}')
    bone(f'foot.{k}', (s * .118, .165, .05), (s * .116, -.02, .028), f'shin.{k}'); bone(f'toe.{k}', (s * .116, -.02, .028), (s * .116, -.1, .026), f'foot.{k}')
    bone(f'arm.{k}', (s * .076, -.165, .22), (s * .078, -.125, .125), 'chest'); bone(f'forearm.{k}', (s * .078, -.125, .125), (s * .07, -.185, .05), f'arm.{k}'); bone(f'paw.{k}', (s * .07, -.185, .05), (s * .069, -.245, .025), f'forearm.{k}')
    at = lambda t: (s * (.043 + t * .05 + t * t * .012), -.245 + t * .055 + t * t * .035, .505 + t * .285)
    bone(f'ear1.{k}', at(-.04), at(.33), 'head'); bone(f'ear2.{k}', at(.33), at(.67), f'ear1.{k}'); bone(f'ear3.{k}', at(.67), at(1.04), f'ear2.{k}')
    bone(f'eye.{k}', (s * .0905, -.347, .462), (s * .0905, -.347, .49), 'head', False)
bone('nose', (0, -.45, .41), (0, -.48, .41), 'head', False)
bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.object.select_all(action='DESELECT'); body.select_set(True); rig.select_set(True); bpy.context.view_layer.objects.active = rig
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
# Keep limbs from borrowing each other's side, and at most four bones per vertex.
for v in body.data.vertices:
    for g in list(v.groups):
        name = body.vertex_groups[g.group].name
        if (name.endswith('.L') and v.co.x < -.012) or (name.endswith('.R') and v.co.x > .012): body.vertex_groups[g.group].remove([v.index])
bpy.context.view_layer.objects.active = body; bpy.ops.object.mode_set(mode='WEIGHT_PAINT')
bpy.ops.object.vertex_group_limit_total(group_select_mode='ALL', limit=4); bpy.ops.object.vertex_group_normalize_all(group_select_mode='ALL', lock_active=False)
bpy.ops.object.mode_set(mode='OBJECT')
for o, b, _ in details:
    o.vertex_groups.new(name=b).add(list(range(len(o.data.vertices))), 1, 'REPLACE'); o.parent = rig; o.modifiers.new('Armature', 'ARMATURE').object = rig
bpy.ops.object.select_all(action='DESELECT')
for o, _, _ in details: o.select_set(True)
bpy.context.view_layer.objects.active = details[0][0]; bpy.ops.object.join(); bpy.context.object.name = 'BunnyFace'
unweighted = sum(1 for v in body.data.vertices if not v.groups)
mat = bpy.data.materials.new('Bunny fur'); body.data.materials.clear(); body.data.materials.append(mat)
face = bpy.data.objects['BunnyFace']; face.data.materials.clear(); face.data.materials.append(bpy.data.materials.new('Bunny face'))
print('BUNNY verts', len(body.data.vertices), 'polys', len(body.data.polygons), 'unweighted', unweighted)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, 'assets/blender/bunny-painted.blend'))
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=os.path.join(ROOT, 'public/models/bunny.glb'), export_format='GLB', use_selection=True, export_animations=False, export_yup=True, export_def_bones=False,
    export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_texcoords=False, export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7)
