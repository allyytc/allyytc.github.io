"""Fetches the CC0 textures and plant models the rooms are built with, from Poly Haven, into assets/blender/cc0 (not in git).
python3 -I scripts/rooms/fetch-cc0.py    Files already there are kept. Every item is listed in docs/portfolio/ASSET_REGISTER.md."""
import json, os, urllib.request as web
from concurrent.futures import ThreadPoolExecutor
HOME = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'assets/blender/cc0'); WHO = {'User-Agent': 'room-builder/1.0'}
TEXTURES = 'beige_wall_001 clay_plaster curly_teddy_natural hessian_230 knitted_fleece oak_veneer_01 plastered_wall_04 rough_linen rough_wood sandstone_cracks velour_velvet walnut_veneer'.split()
MODELS = 'calathea_orbifolia_01 fern_02 flower_empodium pachira_aquatica_01 planter_pot_clay potted_plant_01 potted_plant_02'.split()

def files(name): return json.load(web.urlopen(web.Request('https://api.polyhaven.com/files/' + name, headers=WHO), timeout=40))
def pull(url, path):
    if os.path.exists(path): return
    os.makedirs(os.path.dirname(path), exist_ok=True); data = web.urlopen(web.Request(url, headers=WHO), timeout=90).read(); open(path, 'wb').write(data)
def texture(name):
    f = files(name)
    for kind, end in (('Diffuse', 'd'), ('Displacement', 'h')):
        if kind in f: pull(f[kind]['1k']['jpg']['url'], f'{HOME}/tex/{name}_{end}.jpg')
def model(name):
    g = files(name)['gltf']['1k']['gltf']; base = f'{HOME}/mod/{name}'; pull(g['url'], f'{base}/{name}.gltf')
    for part, x in g['include'].items():
        path = os.path.normpath(os.path.join(base, part)); assert path.startswith(base + os.sep); pull(x['url'], path)
def job(x):
    try: x[0](x[1]); return x[1] + ' ok'
    except Exception as e: return f'{x[1]} FAILED {e!r}'
with ThreadPoolExecutor(8) as pool: print('\n'.join(pool.map(job, [(texture, n) for n in TEXTURES] + [(model, n) for n in MODELS])))
