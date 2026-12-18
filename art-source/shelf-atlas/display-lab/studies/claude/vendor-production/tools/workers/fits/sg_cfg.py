import os
VP_SCRATCH = os.environ.get('VP_SCRATCH', '.')   # working folder for configs, temporary rasters and renders
VP_MASTERS = os.environ.get('VP_MASTERS', '')    # read-only checkout of codex/vendor-production @ 3fc7db0 (masters, loop.glb)
import json
VP = '/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/claude/vendor-production'
F = f'{VP}/derivatives/flats'
meas = {r['id']: r for r in json.load(open('measure.json')) if r['edition'] == 'original'}
cs = {f['model']: f for f in json.load(open(f'{F}/split-grins/clearance-summary.json'))['figures']}
FIG = {'mab': 'mab_milktooth', 'hushlurk': 'seam_stalker', 'tallowgob': 'apron_ghoul'}
LOOP = VP_MASTERS + '/art-source/shelf-atlas/display-lab/scenery/loop.glb'
for fig, mid in FIG.items():
    m = meas[mid]; c = cs[mid]
    prod = {'kind': 'figure', 'id': mid, 'url': LOOP, 'model': mid, 'size': m['size'] / 1000, 'yaw': m['yaw'], 'base': m['base']}
    dl = json.load(open(f'{F}/split-grins/{fig}-window-carton.json'))
    cfg = {'shelfY': 0.959, 'viewDist': 1.4,
           'package': {'type': 'carton', 'W': dl['params']['W'], 'H': dl['params']['H'], 'D': dl['params']['D'], 'board': '#65195f', 'inside': '#2a1530',
                       'atlas': f'{F}/fits/split-grins/{fig}/window-carton/atlas.png', 'atlasJson': f'{F}/fits/split-grins/{fig}/window-carton/atlas.json',
                       'window': c['carton']['window_rect_front_local']},
           'products': [dict(prod, centerZ=-dl['params']['D'] / 2)]}
    json.dump(cfg, open(f'cfg-{fig}-carton.json', 'w'), indent=1)
    bl = json.load(open(f'{F}/split-grins/{fig}-blister-card.json'))
    depth = bl['params']['bubble_depth']
    cfg = {'shelfY': 0.959, 'viewDist': 1.4,
           'package': {'type': 'blister', 'W': bl['params']['W'], 'H': bl['params']['H'], 'board': '#65195f', 'thick': 1.5,
                       'atlas': f'{F}/fits/split-grins/{fig}/blister-card/atlas.png', 'atlasJson': f'{F}/fits/split-grins/{fig}/blister-card/atlas.json',
                       'bubble': {'points': bl['windows'][0]['points'], 'depth': depth}, 'plinth': [561, m['base']]},
           'products': [dict(prod, centerZ=depth / 2)]}
    json.dump(cfg, open(f'cfg-{fig}-blister.json', 'w'), indent=1)
print('ok')
