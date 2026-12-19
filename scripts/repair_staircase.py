"""Repair only the staircase, using the retained licensed editable source.
Run with local Blender in background mode. No download or full-room rebake.
Outputs a focused editable .blend and a single-mesh unlit glTF replacement.
"""
from pathlib import Path
import bpy, bmesh, math, json
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[1]
WORK=ROOT/'assets/optimized/staircase-repair';WORK.mkdir(parents=True,exist_ok=True)
EVID=ROOT/'docs/portfolio/evidence/staircase-repair';EVID.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'assets/blender/studio-phase7d.blend'))
source=bpy.data.scenes['PortfolioLoft7D'];bpy.context.window.scene=source;bpy.context.view_layer.update()
root=next(o for o in source.objects if o.get('stable_id')=='Staircase')
parts=[o for o in root.children_recursive if o.type=='MESH' and not o.name.startswith('Stair rail post')]
removed=[o.name for o in root.children_recursive if o.name.startswith(('Stair handrail','Stair rail post'))]
edit=bpy.data.scenes.new('Staircase editable repair');copies=[]
for o in parts:
 cp=o.copy();cp.data=o.data.copy();cp.parent=None;cp.matrix_world=o.matrix_world.copy();edit.collection.objects.link(cp);copies.append(cp)
bpy.context.window.scene=edit;bpy.context.view_layer.update()
bpy.ops.object.select_all(action='DESELECT')
for o in copies:o.select_set(True)
bpy.context.view_layer.objects.active=copies[0]
bpy.ops.object.convert(target='MESH');bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);bpy.ops.object.join()
stair=bpy.context.object;stair.name='Staircase';stair['stable_id']='Staircase';stair['baked']=True;stair['phase5_target']=True
# Imported tread surfaces had split coincident vertices and reversed underside normals.
# Weld the box surfaces before orienting each closed shell outwards.
bm=bmesh.new();bm.from_mesh(stair.data);v0=len(bm.verts)
bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.00001)
bmesh.ops.dissolve_degenerate(bm,edges=list(bm.edges),dist=.000001)
bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));v1=len(bm.verts)
bm.to_mesh(stair.data);bm.free();stair.data.update()
if stair.data.has_custom_normals:stair.data.normals_split_custom_set([(0,0,0)]*len(stair.data.loops))
for p in stair.data.polygons:p.use_smooth=False
# Keep the source oak materials and a clean, dedicated UV set.
for layer in list(stair.data.uv_layers):stair.data.uv_layers.remove(layer)
stair.data.uv_layers.new(name='StaircaseRepairUV')
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.025);bpy.ops.object.mode_set(mode='OBJECT')
# A small isolated bake avoids the shared room atlas and its black underside texels.
edit.render.engine='CYCLES';edit.cycles.samples=48;edit.cycles.use_denoising=True
edit.world=bpy.data.worlds.new('Staircase soft ambient');edit.world.use_nodes=True
bg=next(n for n in edit.world.node_tree.nodes if n.type=='BACKGROUND');bg.inputs['Color'].default_value=(.78,.82,.9,1);bg.inputs['Strength'].default_value=.8
for name,at,power,size in [('Stair key',(-3,-4,7),350,5),('Stair fill',(4,1,5),180,4)]:
 data=bpy.data.lights.new(name,'AREA');data.energy=power;data.shape='DISK';data.size=size
 light=bpy.data.objects.new(name,data);edit.collection.objects.link(light);light.location=at;light.rotation_euler=(Vector((.7,-.2,1.2))-light.location).to_track_quat('-Z','Y').to_euler()
image=bpy.data.images.new('staircase-repaired-oak',width=512,height=512,alpha=False)
# Copy materials so no material in the historical room is changed.
for i,mat in enumerate(list(stair.data.materials)):
 mat=mat.copy();stair.data.materials[i]=mat
 # Discard disconnected targets from historical room bakes, not the oak shader.
 for node in list(mat.node_tree.nodes):
  if node.type=='TEX_IMAGE' and not any(socket.is_linked for socket in node.outputs):mat.node_tree.nodes.remove(node)
 tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=image;mat.node_tree.nodes.active=tex
edit.render.bake.use_pass_color=True;edit.render.bake.use_pass_direct=True;edit.render.bake.use_pass_indirect=True;edit.render.bake.margin=8
bpy.ops.object.select_all(action='DESELECT');stair.select_set(True);bpy.context.view_layer.objects.active=stair
bpy.ops.object.bake(type='DIFFUSE',uv_layer='StaircaseRepairUV')
image.filepath_raw=str(WORK/'staircase-oak.png');image.file_format='PNG';image.save();image.pack()
web=bpy.data.scenes.new('Staircase web export');out=stair.copy();out.data=stair.data.copy();web.collection.objects.link(out);out.name='Staircase'
mat=bpy.data.materials.new('Staircase repaired baked oak');mat.use_nodes=True;nodes=mat.node_tree.nodes;nodes.clear()
tex=nodes.new('ShaderNodeTexImage');tex.image=image;emit=nodes.new('ShaderNodeEmission');output=nodes.new('ShaderNodeOutputMaterial');mat.node_tree.links.new(tex.outputs['Color'],emit.inputs['Color']);mat.node_tree.links.new(emit.outputs[0],output.inputs['Surface'])
out.data.materials.clear();out.data.materials.append(mat)
for p in out.data.polygons:p.material_index=0
bpy.context.window.scene=web;bpy.ops.object.select_all(action='DESELECT');out.select_set(True);bpy.context.view_layer.objects.active=out
bpy.ops.export_scene.gltf(filepath=str(WORK/'staircase.glb'),export_format='GLB',use_selection=True,use_active_scene=True,export_apply=True,export_extras=True,export_yup=True,export_cameras=False,export_lights=False,export_image_format='JPEG',export_jpeg_quality=92,export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=6,export_draco_position_quantization=16,export_draco_normal_quantization=12,export_draco_texcoord_quantization=14)
# Source-space preview; the actual website is checked separately.
bpy.context.window.scene=edit;bpy.ops.object.camera_add(location=(5,-9,7));cam=bpy.context.object;cam.rotation_euler=(Vector((.7,-.23,1.25))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=3.6;edit.camera=cam
edit.render.resolution_x=800;edit.render.resolution_y=1000;edit.render.resolution_percentage=100;edit.render.film_transparent=True;edit.render.image_settings.file_format='PNG';edit.view_settings.view_transform='AgX';edit.render.filepath=str(EVID/'blender-repaired.png');bpy.ops.render.render(write_still=True)
out.data.calc_loop_triangles();report={'removed':removed,'retainedSourceParts':[o.name for o in parts],'weldedVertices':v0-v1,'triangles':len(out.data.loop_triangles),'texture':[512,512],'source':'assets/blender/studio-phase7d.blend','editableRepair':'assets/blender/staircase-repaired.blend'}
(EVID/'source-repair.json').write_text(json.dumps(report,indent=2)+'\n');print('RESULT',report)

# Save only the focused scenes, then make it a normal file opening in the editable scene.
editable_path=ROOT/'assets/blender/staircase-repaired.blend'
bpy.data.libraries.write(str(editable_path),{edit,web},fake_user=True,compress=True)
bpy.ops.wm.open_mainfile(filepath=str(editable_path))
bpy.context.window.scene=bpy.data.scenes['Staircase editable repair']
for scene in list(bpy.data.scenes):
 if scene.name not in {'Staircase editable repair','Staircase web export'}:bpy.data.scenes.remove(scene)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(editable_path),compress=True)
