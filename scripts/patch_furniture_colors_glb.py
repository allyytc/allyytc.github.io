"""Append six clean meshes and one atlas to each prior GLB, preserving unrelated payloads."""
from pathlib import Path
import copy,json,struct,hashlib,subprocess
ROOT=Path(__file__).resolve().parents[1];WORK=ROOT/'assets/optimized/color-repair'
EXPECTED={'Desk','ExperienceShelf','FloorBoards','SkillsCabinet','WallClock','WindowBench'}
def read(path):
 data=path.read_bytes();length=struct.unpack_from('<I',data,12)[0];return json.loads(data[20:20+length]),data[28+length:]
def write(path,g,binary):
 g['buffers'][0]['byteLength']=len(binary);binary+=b'\0'*(-len(binary)%4);j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
 data=struct.pack('<4sII',b'glTF',2,28+len(j)+len(binary))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(binary),b'BIN\0')+binary;path.write_bytes(data);return hashlib.sha256(data).hexdigest()
def donor(compact=False):
 g,binary=read(WORK/'clean-furniture.glb');assert len(g['images'])==1
 image_view=g['images'][0]['bufferView'];view=g['bufferViews'][image_view];jpeg=binary[view.get('byteOffset',0):view.get('byteOffset',0)+view['byteLength']]
 if compact:
  (WORK/'clean-furniture.jpg').write_bytes(jpeg);subprocess.run(['sips','-z','1024','1024',str(WORK/'clean-furniture.jpg'),'--out',str(WORK/'clean-furniture-1024.jpg')],check=True,capture_output=True);jpeg=(WORK/'clean-furniture-1024.jpg').read_bytes()
 combined=bytearray()
 for i,v in enumerate(g['bufferViews']):
  combined.extend(b'\0'*(-len(combined)%4));chunk=jpeg if i==image_view else binary[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']];v['byteOffset']=len(combined);v['byteLength']=len(chunk);combined.extend(chunk)
 # Blender's plain emission shader exports a PBR emissive material. These textures
 # already contain illumination, so explicitly use glTF unlit rather than lighting them twice.
 for mat in g['materials']:
  texture=copy.deepcopy(mat.get('emissiveTexture') or mat['pbrMetallicRoughness']['baseColorTexture'])
  mat.clear();mat.update({'name':'Clean furniture baked colors','doubleSided':True,'pbrMetallicRoughness':{'baseColorTexture':texture,'metallicFactor':0,'roughnessFactor':1},'extensions':{'KHR_materials_unlit':{}}})
 return g,bytes(combined)
def patch(compact=False):
 suffix='-compact' if compact else '';src=ROOT/f'public/models/loft-studio-stairs-repaired{suffix}.glb';dest=ROOT/f'public/models/loft-studio-colors-repaired{suffix}.glb'
 old,original=read(src);g=copy.deepcopy(old);add,blob=donor(compact);assert {n.get('extras',{}).get('stable_id') for n in add['nodes']}==EXPECTED
 offsets={k:len(g.get(k,[])) for k in ['bufferViews','accessors','images','textures','samplers','materials']};binary=original+b'\0'*(-len(original)%4);start=len(binary);binary+=blob
 for key in offsets:g.setdefault(key,[])
 for value in add['bufferViews']:
  v=copy.deepcopy(value);v['buffer']=0;v['byteOffset']=start+v.get('byteOffset',0);g['bufferViews'].append(v)
 for value in add['accessors']:
  a=copy.deepcopy(value);assert 'sparse' not in a
  if 'bufferView' in a:a['bufferView']+=offsets['bufferViews']
  g['accessors'].append(a)
 for value in add['images']:
  a=copy.deepcopy(value);a['bufferView']+=offsets['bufferViews'];g['images'].append(a)
 g['samplers'].extend(copy.deepcopy(add.get('samplers',[])))
 for value in add['textures']:
  a=copy.deepcopy(value)
  if 'source' in a:a['source']+=offsets['images']
  if 'sampler' in a:a['sampler']+=offsets['samplers']
  g['textures'].append(a)
 for value in add['materials']:
  a=copy.deepcopy(value);a['pbrMetallicRoughness']['baseColorTexture']['index']+=offsets['textures'];g['materials'].append(a)
 changed=[]
 for node in add['nodes']:
  assert all(k not in node for k in ['matrix','rotation','translation','scale'])
  stable=node['extras']['stable_id'];oldnode=next(n for n in g['nodes'] if n.get('extras',{}).get('stable_id')==stable);index=oldnode['mesh'];mesh=copy.deepcopy(add['meshes'][node['mesh']]);mesh['name']=old['meshes'][index].get('name',stable)
  for p in mesh['primitives']:
   p['attributes']={k:v+offsets['accessors'] for k,v in p['attributes'].items()}
   if 'indices' in p:p['indices']+=offsets['accessors']
   if 'material' in p:p['material']+=offsets['materials']
   draco=p.get('extensions',{}).get('KHR_draco_mesh_compression')
   if draco:draco['bufferView']+=offsets['bufferViews']
  g['meshes'][index]=mesh;changed.append(index)
 g['extensionsUsed']=list(dict.fromkeys(g.get('extensionsUsed',[])+add.get('extensionsUsed',[])+['KHR_materials_unlit']))
 assert g['nodes']==old['nodes'] and g['scenes']==old['scenes'];assert binary[:len(original)]==original
 assert all(mesh==g['meshes'][i] for i,mesh in enumerate(old['meshes']) if i not in changed)
 for key in offsets:assert g[key][:offsets[key]]==old.get(key,[])
 sha=write(dest,g,binary)
 return {'source':str(src.relative_to(ROOT)),'output':str(dest.relative_to(ROOT)),'bytes':dest.stat().st_size,'sha256':sha,'changedMeshes':changed,'groups':sorted(EXPECTED),'allNodesUnchanged':True,'otherMeshesAndMaterialsUnchanged':True,'originalBinaryPrefixIdentical':True,'atlas':[1024,1024] if compact else [2048,2048],'sharedAdditionalMaterials':len(add['materials'])}
reports=[patch(False),patch(True)];(ROOT/'docs/portfolio/evidence/color-repair/glb-patch.json').write_text(json.dumps(reports,indent=2)+'\n');print(json.dumps(reports,indent=2))
