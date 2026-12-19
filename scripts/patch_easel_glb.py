"""Replace only ArtEasel geometry, preserving the world's nodes/materials/other meshes."""
from pathlib import Path
import copy,json,struct,hashlib
ROOT=Path(__file__).resolve().parents[1]
def read(path):
 b=path.read_bytes();size=struct.unpack_from('<I',b,12)[0];return json.loads(b[20:20+size]),b[28+size:]
source=ROOT/'public/models/midnight-cabin-world-7e.glb';destination=ROOT/'public/models/midnight-cabin-world-easel-aligned.glb'
old,original=read(source);add,blob=read(ROOT/'assets/optimized/easel-alignment/easel-aligned.glb');g=copy.deepcopy(old)
assert len(add['nodes'])==1 and len(add['meshes'])==1
assert all(k not in add['nodes'][0] for k in ['matrix','rotation','translation','scale'])
assert not add.get('images'), 'The existing runtime flyer texture must remain authoritative'
node=next(n for n in g['nodes'] if n.get('extras',{}).get('stable_id')=='ArtEasel');index=node['mesh']
vbase=len(g['bufferViews']);abase=len(g['accessors']);binary=original+b'\0'*(-len(original)%4);start=len(binary);binary+=blob
for value in add['bufferViews']:
 v=copy.deepcopy(value);v['buffer']=0;v['byteOffset']=start+v.get('byteOffset',0);g['bufferViews'].append(v)
for value in add['accessors']:
 a=copy.deepcopy(value);assert 'sparse' not in a
 if 'bufferView' in a:a['bufferView']+=vbase
 g['accessors'].append(a)
mesh=copy.deepcopy(add['meshes'][0]);mesh['name']=old['meshes'][index].get('name','ArtEasel')
for p in mesh['primitives']:
 p['attributes']={k:v+abase for k,v in p['attributes'].items()}
 if 'indices' in p:p['indices']+=abase
 name=add['materials'][p['material']]['name'];p['material']=next(i for i,m in enumerate(g['materials']) if m['name']==name)
 ext=p.get('extensions',{}).get('KHR_draco_mesh_compression')
 if ext:ext['bufferView']+=vbase
 assert 'TEXCOORD_0' in p['attributes']
g['meshes'][index]=mesh;g['buffers'][0]['byteLength']=len(binary)
assert g['nodes']==old['nodes'] and g['materials']==old['materials'] and g['scenes']==old['scenes']
assert all(m==g['meshes'][i] for i,m in enumerate(old['meshes']) if i!=index)
assert binary[:len(original)]==original
js=json.dumps(g,separators=(',',':')).encode();js+=b' '*(-len(js)%4);binary+=b'\0'*(-len(binary)%4)
result=struct.pack('<4sII',b'glTF',2,28+len(js)+len(binary))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(binary),b'BIN\0')+binary;destination.write_bytes(result)
report={'source':str(source.relative_to(ROOT)),'output':str(destination.relative_to(ROOT)),'changedMesh':index,'allNodesAndMaterialsIdentical':True,'allOtherMeshesIdentical':True,'originalBinaryPrefixIdentical':True,'bytes':len(result),'sha256':hashlib.sha256(result).hexdigest()}
(ROOT/'docs/portfolio/evidence/easel-alignment/glb-patch.json').write_text(json.dumps(report,indent=2)+'\n');print(report)
