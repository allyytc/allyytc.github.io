"""Phase 7G: swap the repaired baked atlas into new GLB copies. Geometry, materials and every other buffer view are copied byte-for-byte; originals stay untouched.
Inputs : public/models/loft-studio-v7d.glb + assets/optimized/phase7g/baked-repaired.jpg (from repair_floor_phase7g.py)
Outputs: public/models/loft-studio-v7g.glb (4096 atlas) and loft-studio-v7g-compact.glb (2048 atlas via macOS sips, same method as build_compact_glb.py)
"""
from pathlib import Path
import json, struct, hashlib, subprocess, copy
root = Path(__file__).resolve().parents[1]; work = root / 'assets/optimized/phase7g'
def patch(src: Path, jpeg: bytes, out: Path):
    data = src.read_bytes(); jlen = struct.unpack_from('<I', data, 12)[0]; g = json.loads(data[20:20 + jlen]); binary = data[20 + jlen + 8:]
    image = next(i for i in g['images'] if i['name'] == 'loft7d-static-baked'); idx = image['bufferView']; updated = copy.deepcopy(g); combined = bytearray(); unchanged = 0
    for i, v in enumerate(g['bufferViews']):
        combined.extend(b'\0' * ((-len(combined)) % 4)); old = binary[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]; chunk = jpeg if i == idx else old
        updated['bufferViews'][i]['byteOffset'] = len(combined); updated['bufferViews'][i]['byteLength'] = len(chunk); combined.extend(chunk)
        if i != idx: assert hashlib.sha256(chunk).digest() == hashlib.sha256(old).digest(); unchanged += 1
    updated['buffers'][0]['byteLength'] = len(combined); combined.extend(b'\0' * ((-len(combined)) % 4))
    js = json.dumps(updated, separators=(',', ':')).encode(); js += b' ' * ((-len(js)) % 4)
    result = struct.pack('<4sII', b'glTF', 2, 12 + 8 + len(js) + 8 + len(combined)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(combined), b'BIN\0') + bytes(combined)
    assert g['nodes'] == updated['nodes'] and g['meshes'] == updated['meshes'] and g['materials'] == updated['materials'] and g['accessors'] == updated['accessors']
    out.write_bytes(result); return {'out': out.name, 'bytes': len(result), 'sha256': hashlib.sha256(result).hexdigest(), 'unchangedBufferViews': unchanged, 'changedBufferView': idx}
full = patch(root / 'public/models/loft-studio-v7d.glb', (work / 'baked-repaired.jpg').read_bytes(), root / 'public/models/loft-studio-v7g.glb')
subprocess.run(['sips', '-z', '2048', '2048', str(work / 'baked-repaired.jpg'), '--out', str(work / 'baked-repaired-2048.jpg')], check=True, capture_output=True)
compact = patch(root / 'public/models/loft-studio-v7d-compact.glb', (work / 'baked-repaired-2048.jpg').read_bytes(), root / 'public/models/loft-studio-v7g-compact.glb')
(root / 'docs/portfolio/evidence/phase7g/glb-patch.json').write_text(json.dumps({'full': full, 'compact': compact}, indent=2) + '\n'); print(full, compact)
