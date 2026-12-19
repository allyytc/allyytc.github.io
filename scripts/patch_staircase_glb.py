"""Swap one staircase mesh into both existing web variants; retain every other node/byte.
Run after Blender's scripts/repair_staircase.py. Historical inputs are never overwritten.
"""
from pathlib import Path
import copy, json, struct, hashlib
ROOT=Path(__file__).resolve().parents[1]
def read(path):
 b=path.read_bytes();jlen=struct.unpack_from('<I',b,12)[0];return json.loads(b[20:20+jlen]),b[28+jlen:]
def write(path,g,binary):
 g['buffers'][0]['byteLength']=len(binary)
 j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4);binary+=b'\0'*(-len(binary)%4)
 data=struct.pack('<4sII',b'glTF',2,28+len(j)+len(binary))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(binary),b'BIN\0')+binary
 path.write_bytes(data);return hashlib.sha256(data).hexdigest()
def patch(source,destination):
 old,original=read(source);g=copy.deepcopy(old);add,blob=read(ROOT/'assets/optimized/staircase-repair/staircase.glb')
 assert len(add['nodes'])==1 and len(add['meshes'])==1, 'Export must contain only the repaired staircase'
 assert all(k not in add['nodes'][0] for k in ['matrix','rotation','translation','scale']), 'Replacement must be in the existing mesh coordinate system'
 node=next(n for n in g['nodes'] if n.get('extras',{}).get('stable_id')=='Staircase');mesh_index=node['mesh']
 offsets={key:len(g.get(key,[])) for key in ['bufferViews','accessors','images','textures','samplers','materials']}
 binary=original+b'\0'*(-len(original)%4);start=len(binary);binary+=blob
 for key in ['bufferViews','accessors','images','textures','samplers','materials']:g.setdefault(key,[])
 for view in add['bufferViews']:
  v=copy.deepcopy(view);v['buffer']=0;v['byteOffset']=start+v.get('byteOffset',0);g['bufferViews'].append(v)
 for accessor in add['accessors']:
  a=copy.deepcopy(accessor);assert 'sparse' not in a
  if 'bufferView' in a:a['bufferView']+=offsets['bufferViews']
  g['accessors'].append(a)
 for image in add.get('images',[]):
  image=copy.deepcopy(image);image['bufferView']+=offsets['bufferViews'];g['images'].append(image)
 g['samplers'].extend(copy.deepcopy(add.get('samplers',[])))
 for texture in add.get('textures',[]):
  t=copy.deepcopy(texture)
  if 'source' in t:t['source']+=offsets['images']
  if 'sampler' in t:t['sampler']+=offsets['samplers']
  g['textures'].append(t)
 def texture_indices(value):
  if isinstance(value,dict):
   for k,v in value.items():
    if k.endswith('Texture') and isinstance(v,dict) and 'index' in v:v['index']+=offsets['textures']
    else:texture_indices(v)
  elif isinstance(value,list):
   for v in value:texture_indices(v)
 for material in add.get('materials',[]):
  m=copy.deepcopy(material);texture_indices(m);g['materials'].append(m)
 mesh=copy.deepcopy(add['meshes'][0]);mesh['name']=old['meshes'][mesh_index].get('name','Staircase')
 for p in mesh['primitives']:
  p['attributes']={k:v+offsets['accessors'] for k,v in p['attributes'].items()}
  if 'indices' in p:p['indices']+=offsets['accessors']
  if 'material' in p:p['material']+=offsets['materials']
  draco=p.get('extensions',{}).get('KHR_draco_mesh_compression')
  if draco:draco['bufferView']+=offsets['bufferViews']
 g['meshes'][mesh_index]=mesh
 for key in ['extensionsUsed','extensionsRequired']:
  if key in add:g[key]=list(dict.fromkeys(g.get(key,[])+add[key]))
 assert g['nodes']==old['nodes'] and g['scenes']==old['scenes']
 assert all(m==g['meshes'][i] for i,m in enumerate(old['meshes']) if i!=mesh_index)
 assert binary[:len(original)]==original
 for key in offsets:assert g[key][:offsets[key]]==old.get(key,[])
 sha=write(destination,g,binary)
 return {'source':str(source.relative_to(ROOT)),'output':str(destination.relative_to(ROOT)),'bytes':destination.stat().st_size,'sha256':sha,'changedMesh':mesh_index,'allNodesUnchanged':True,'allOtherMeshesUnchanged':True,'originalBinaryPrefixIdentical':True,'originalMaterialsAndTexturesRetained':True,'replacementTriangles':sum(add['accessors'][p['indices']]['count']//3 for p in add['meshes'][0]['primitives'])}
reports=[]
for suffix in ['', '-compact']:
 reports.append(patch(ROOT/f'public/models/loft-studio-v7g{suffix}.glb',ROOT/f'public/models/loft-studio-stairs-repaired{suffix}.glb'))
(ROOT/'docs/portfolio/evidence/staircase-repair/glb-patch.json').write_text(json.dumps(reports,indent=2)+'\n');print(json.dumps(reports,indent=2))
