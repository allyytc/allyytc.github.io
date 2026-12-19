"""Align the retained licensed easel with its real owner flyer; focused source and mesh export."""
from pathlib import Path
import bpy,math,json
from mathutils import Matrix,Vector
ROOT=Path(__file__).resolve().parents[1];WORK=ROOT/'assets/optimized/easel-alignment';EVID=ROOT/'docs/portfolio/evidence/easel-alignment'
WORK.mkdir(parents=True,exist_ok=True);EVID.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'assets/blender/midnight-spruce-phase7e.blend'))
source=bpy.data.scenes['MidnightSpruceWorld7E'];bpy.context.window.scene=source;bpy.context.view_layer.update()
stand=next(o for o in source.objects if o.name.startswith('Plaggy sculpted wooden easel'))
frame=next(o for o in source.objects if o.name.startswith('Canvas wooden stretcher'))
art=next(o for o in source.objects if o.name.startswith('Cookies and Clubs actual canvas'))
pose=stand.parent.matrix_world.copy();rotation=Matrix.Rotation(-math.pi/2,4,'Z');centre=Vector((-4.55,-3.8,0))
turn=Matrix.Translation(centre)@rotation@Matrix.Translation(-centre)
lean=math.atan(.3);tilt=Matrix.Rotation(-lean,4,'X');up=tilt.to_3x3()@Vector((0,0,1));front=tilt.to_3x3()@Vector((0,-1,0))
scale=.82;height=1.35*scale;depth=.055*scale
contact=Vector((-4.55,-3.91,.84));frame_centre=contact+up*(height/2)+front*(depth/2)
edit=bpy.data.scenes.new('Aligned easel editable');copies=[]
for original in [stand,frame,art]:
 cp=original.copy();cp.data=original.data.copy();cp.parent=None;edit.collection.objects.link(cp);copies.append(cp)
 if original==stand:cp.matrix_world=pose@turn@pose.inverted()@original.matrix_world
 else:
  at=frame_centre if original==frame else frame_centre+front*(depth/2+.001)
  cp.matrix_world=pose@Matrix.Translation(at)@tilt@Matrix.Scale(scale,4)
# Extend the existing narrow tray forward so the frame's back edge is supported
# after bringing its rear plane flush with the easel's upright faces.
verts=[(-.43,-.07,-.02),(.43,-.07,-.02),(.43,.07,-.02),(-.43,.07,-.02),(-.43,-.07,.02),(.43,-.07,.02),(.43,.07,.02),(-.43,.07,.02)]
mesh=bpy.data.meshes.new('Canvas resting ledge geometry');mesh.from_pydata([pose@(Vector(v)+Vector((-4.55,-3.93,.82))) for v in verts],[],[(0,3,2,1),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)])
ledge=bpy.data.objects.new('Canvas resting ledge',mesh);edit.collection.objects.link(ledge);mesh.materials.append(stand.data.materials[0]);copies.append(ledge)
bevel=ledge.modifiers.new('Resting ledge edge finish','BEVEL');bevel.width=.004;bevel.segments=2
bpy.context.window.scene=edit;bpy.context.view_layer.update()
# Save the separate meshes before producing a joined, stable scene target.
web=bpy.data.scenes.new('Aligned easel web export');web_copies=[]
for original in copies:
 cp=original.copy();cp.data=original.data.copy();web.collection.objects.link(cp);cp.matrix_world=original.matrix_world.copy();web_copies.append(cp)
bpy.context.window.scene=web;bpy.context.view_layer.update();bpy.ops.object.select_all(action='DESELECT')
for cp in web_copies:cp.select_set(True)
bpy.context.view_layer.objects.active=web_copies[0];bpy.ops.object.convert(target='MESH');bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);bpy.ops.object.join()
obj=bpy.context.object;obj.name='ArtEasel';obj['stable_id']='ArtEasel'
bpy.ops.export_scene.gltf(filepath=str(WORK/'easel-aligned.glb'),export_format='GLB',use_selection=True,use_active_scene=True,export_apply=True,export_extras=True,export_yup=True,export_cameras=False,export_lights=False,export_texcoords=True,export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=6,export_draco_position_quantization=16,export_draco_normal_quantization=12,export_draco_texcoord_quantization=14)
report={'standTurnDegrees':-90,'backwardLeanDegrees':math.degrees(lean),'artworkScale':scale,'artworkAspectUnchanged':True,'supportContactLocal':list(contact),'frameHeight':height,'frameDepth':depth,'frameCentreLocal':list(frame_centre),'poseMatrix':list(map(list,pose))}
(EVID/'alignment.json').write_text(json.dumps(report,indent=2)+'\n')
path=ROOT/'assets/blender/easel-aligned.blend';bpy.data.libraries.write(str(path),{edit,web},fake_user=True,compress=True)
bpy.ops.wm.open_mainfile(filepath=str(path));bpy.context.window.scene=bpy.data.scenes['Aligned easel editable']
for s in list(bpy.data.scenes):
 if s.name not in {'Aligned easel editable','Aligned easel web export'}:bpy.data.scenes.remove(s)
bpy.context.preferences.filepaths.save_version=0;bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
print('EASEL_ALIGNED',report,flush=True)
