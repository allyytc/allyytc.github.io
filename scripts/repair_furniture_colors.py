"""Isolated color repair for six groups; preserve source UVs and pack one shared atlas.
Run with Blender --background --python scripts/repair_furniture_colors.py.
"""
from pathlib import Path
import bpy,bmesh,math,json,numpy as np
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[1];WORK=ROOT/'assets/optimized/color-repair';WORK.mkdir(parents=True,exist_ok=True)
EVID=ROOT/'docs/portfolio/evidence/color-repair';EVID.mkdir(parents=True,exist_ok=True)
TILES={'FloorBoards':(0,0,1024,1536),'Desk':(1024,0,1024,1024),'WindowBench':(1024,1024,1024,512),'SkillsCabinet':(0,1536,512,512),'ExperienceShelf':(512,1536,512,512),'WallClock':(1024,1536,1024,512)}
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'assets/blender/studio-phase7d.blend'))
source=bpy.data.scenes['PortfolioLoft7D'];bpy.context.window.scene=source;bpy.context.view_layer.update()
edit=bpy.data.scenes.new('Furniture editable color repair');prepared={};reports=[]
for stable,tile in TILES.items():
 root=next(o for o in source.objects if o.get('stable_id')==stable)
 originals=[o for o in [root]+list(root.children_recursive) if o.type in {'MESH','CURVE','FONT'}]
 bpy.context.window.scene=source;bpy.context.view_layer.update();copies=[]
 for original in originals:
  cp=original.copy();cp.data=original.data.copy();cp.parent=None;cp.matrix_world=original.matrix_world.copy();edit.collection.objects.link(cp);copies.append(cp)
  if cp.type=='MESH' and cp.data.uv_layers:cp.data.uv_layers[0].name='SurfaceUV'
  for i,material in enumerate(list(cp.data.materials)):
   if not material:continue
   mat=material.copy();cp.data.materials[i]=mat
   if not mat.use_nodes:continue
   for node in list(mat.node_tree.nodes):
    if node.type=='TEX_IMAGE':
     if not any(socket.is_linked for socket in node.outputs):mat.node_tree.nodes.remove(node);continue
     if not node.inputs['Vector'].is_linked and cp.type=='MESH' and cp.data.uv_layers:
      uv=mat.node_tree.nodes.new('ShaderNodeUVMap');uv.uv_map='SurfaceUV';mat.node_tree.links.new(uv.outputs['UV'],node.inputs['Vector'])
 bpy.context.window.scene=edit;bpy.context.view_layer.update();bpy.ops.object.select_all(action='DESELECT')
 for cp in copies:cp.select_set(True)
 bpy.context.view_layer.objects.active=copies[0];bpy.ops.object.convert(target='MESH');bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);bpy.ops.object.join()
 obj=bpy.context.object;obj.name=f'Clean {stable}';obj['stable_id']=stable;obj['baked']=True;obj['phase5_target']=True
 bm=bmesh.new();bm.from_mesh(obj.data);before=len(bm.verts);bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.000001);bmesh.ops.dissolve_degenerate(bm,edges=list(bm.edges),dist=.0000001);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));welded=before-len(bm.verts);bm.to_mesh(obj.data);bm.free();obj.data.update()
 if obj.data.has_custom_normals:obj.data.normals_split_custom_set([(0,0,0)]*len(obj.data.loops))
 tri=obj.modifiers.new('Identical bake and export triangles','TRIANGULATE');bpy.ops.object.modifier_apply(modifier=tri.name)
 for polygon in obj.data.polygons:polygon.use_smooth=False
 obj.data.uv_layers.new(name='CleanBakeUV');obj.data.uv_layers.active_index=len(obj.data.uv_layers)-1;obj.data.uv_layers.active.active_render=True
 bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.025);bpy.ops.object.mode_set(mode='OBJECT')
 prepared[stable]=obj;reports.append({'stableId':stable,'sourceParts':len(originals),'weldedVertices':welded,'triangles':len(obj.data.polygons),'tile':tile})
# One broad ambient/key setup, with no surrounding furniture casting stale stains.
edit.render.engine='CYCLES';edit.cycles.samples=48;edit.cycles.use_denoising=True
edit.world=bpy.data.worlds.new('Clean furniture ambient');edit.world.use_nodes=True
bg=next(n for n in edit.world.node_tree.nodes if n.type=='BACKGROUND');bg.inputs['Color'].default_value=(.78,.82,.9,1);bg.inputs['Strength'].default_value=.8
for name,at,power,size in [('Clean soft key',(-3,-4,7),350,5),('Clean soft fill',(4,1,5),180,4)]:
 data=bpy.data.lights.new(name,'AREA');data.energy=power;data.shape='DISK';data.size=size;light=bpy.data.objects.new(name,data);edit.collection.objects.link(light);light.location=at;light.rotation_euler=(Vector((0,0,1))-light.location).to_track_quat('-Z','Y').to_euler()
edit.render.bake.use_pass_color=True;edit.render.bake.use_pass_direct=True;edit.render.bake.use_pass_indirect=True;edit.render.bake.margin=8
atlas_px=np.zeros((2048,2048,4),np.float32);atlas_px[:,:,3]=1
for stable,obj in prepared.items():
 for other in prepared.values():other.hide_render=other!=obj
 x,y,w,h=TILES[stable];iw,ih=w-16,h-16;image=bpy.data.images.new(f'Clean bake {stable}',width=iw,height=ih,alpha=False)
 targets=[]
 for mat in obj.data.materials:
  if mat and mat.use_nodes:
   node=mat.node_tree.nodes.new('ShaderNodeTexImage');node.image=image;mat.node_tree.nodes.active=node;targets.append((mat,node))
 bpy.ops.object.select_all(action='DESELECT');obj.select_set(True);bpy.context.view_layer.objects.active=obj
 # Floor gaps retain the wood foundation color, without crushed self-occlusion.
 edit.render.bake.use_pass_direct=stable!='FloorBoards';edit.render.bake.use_pass_indirect=stable!='FloorBoards'
 bpy.ops.object.bake(type='DIFFUSE',uv_layer='CleanBakeUV')
 pixels=np.empty(iw*ih*4,np.float32);image.pixels.foreach_get(pixels);pixels=pixels.reshape(ih,iw,4)
 if stable=='FloorBoards':
  crushed=pixels[:,:,:3].mean(axis=2)<.015
  pixels[crushed,:3]=(.12,.06,.025)
 # Extend texture border into the 8px tile gutter for mip/filter safety.
 atlas_px[y:y+h,x:x+w]=np.pad(pixels,((8,8),(8,8),(0,0)),mode='edge')
 for mat,node in targets:mat.node_tree.nodes.remove(node)
 print('BAKED',stable,iw,ih,flush=True)
for obj in prepared.values():obj.hide_render=False
atlas=bpy.data.images.new('clean-furniture-atlas',width=2048,height=2048,alpha=False);atlas.pixels.foreach_set(atlas_px.reshape(-1));atlas.update();atlas.filepath_raw=str(WORK/'clean-furniture.png');atlas.file_format='PNG';atlas.save();atlas.pack()
mat=bpy.data.materials.new('Clean furniture baked colors');mat.use_nodes=True;nodes=mat.node_tree.nodes;nodes.clear();tex=nodes.new('ShaderNodeTexImage');tex.image=atlas;emit=nodes.new('ShaderNodeEmission');out=nodes.new('ShaderNodeOutputMaterial');mat.node_tree.links.new(tex.outputs['Color'],emit.inputs['Color']);mat.node_tree.links.new(emit.outputs[0],out.inputs['Surface'])
web=bpy.data.scenes.new('Clean furniture web export')
for stable,obj in prepared.items():
 cp=obj.copy();cp.data=obj.data.copy();cp.name=stable;web.collection.objects.link(cp);cp.data.materials.clear();cp.data.materials.append(mat)
 for p in cp.data.polygons:p.material_index=0
 for layer in list(cp.data.uv_layers):
  if layer.name!='CleanBakeUV':cp.data.uv_layers.remove(layer)
 x,y,w,h=TILES[stable]
 for uv in cp.data.uv_layers[0].data:uv.uv=((x+8+uv.uv.x*(w-16))/2048,(y+8+uv.uv.y*(h-16))/2048)
 cp.data.uv_layers.active_index=0;cp.data.uv_layers[0].active_render=True
bpy.context.window.scene=web;bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=str(WORK/'clean-furniture.glb'),export_format='GLB',use_selection=True,use_active_scene=True,export_apply=True,export_extras=True,export_yup=True,export_cameras=False,export_lights=False,export_image_format='JPEG',export_jpeg_quality=92,export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=6,export_draco_position_quantization=16,export_draco_normal_quantization=12,export_draco_texcoord_quantization=14)
(EVID/'source-repair.json').write_text(json.dumps(reports,indent=2)+'\n')
# Focused editable derivative retains the real procedural/palette materials and source UVs.
path=ROOT/'assets/blender/furniture-color-repaired.blend';bpy.data.libraries.write(str(path),{edit,web},fake_user=True,compress=True)
bpy.ops.wm.open_mainfile(filepath=str(path));bpy.context.window.scene=bpy.data.scenes['Furniture editable color repair']
for scene in list(bpy.data.scenes):
 if scene.name not in {'Furniture editable color repair','Clean furniture web export'}:bpy.data.scenes.remove(scene)
bpy.data.orphans_purge(do_recursive=True);bpy.context.preferences.filepaths.save_version=0;bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
print('RESULT',reports,flush=True)
