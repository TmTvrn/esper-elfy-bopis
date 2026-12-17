import os
VP_SCRATCH = os.environ.get('VP_SCRATCH', '.')   # working folder for configs, temporary rasters and renders
VP_MASTERS = os.environ.get('VP_MASTERS', '')    # read-only checkout of codex/vendor-production @ 3fc7db0 (masters, loop.glb)
"""Split Grins v2b (Astra 20:53/20:57): front plate as the second reading position, no plinth overhang, explicit origins."""
import json, os, io, hashlib, re
import cairosvg
from PIL import Image

VP = '/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/claude/vendor-production'
REPO = '/home/user/esper-elfy-bopis'
FITS = f'{VP}/derivatives/flats/fits/split-grins/v2'
SG = f'{VP}/derivatives/flats/split-grins'
LET = f'{VP}/derivatives/lettering/split-grins'
CFG = VP_SCRATCH + '/fits/v2'
G = json.load(open(f'{CFG}/gen.json'))
W = 658.67
PLATE = {'w': 515.0, 'h': 105.0, 'y': 57.0, 'z': 63.0}     # Astra: new surrounds; Mab keeps its plate at +59
PLINTH = {'centre_z': -209.0, 'front_z': 50.0}            # round plinth, centred 209 behind the carton datum, foremost +50
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
def rel(p): return os.path.relpath(p, REPO)

for slug, g in G.items():
    od = f'{FITS}/{slug}'; H = g['H']; base = g['base']; D = g['D']; depth = g['bubble_depth']
    pz = 59.0 if slug == 'mab' else PLATE['z']
    # ---- front plate artwork (editable SVG + render PNG)
    nsvg = f'{LET}/{slug}/{slug}-name-outlined.svg'
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{PLATE["w"]}mm" height="{PLATE["h"]}mm" viewBox="0 0 {PLATE["w"]} {PLATE["h"]}">'
           f'<title>Split Grins · {g["name"]} · front plate print 515 x 105 (game mm)</title>'
           f'<rect width="{PLATE["w"]}" height="{PLATE["h"]}" fill="#2a1530"/>'
           f'<rect x="3" y="3" width="{PLATE["w"] - 6}" height="{PLATE["h"] - 6}" rx="8" fill="none" stroke="#efb555" stroke-width="2"/>'
           f'<image href="{os.path.relpath(nsvg, od)}" x="20" y="14" width="{PLATE["w"] - 40}" height="{PLATE["h"] - 28}" preserveAspectRatio="xMidYMid meet"/></svg>')
    open(f'{od}/front-plate.svg', 'w').write(svg)
    tmp = f'{CFG}/tmp-plate-{slug}.svg'; open(tmp, 'w').write(svg.replace(os.path.relpath(nsvg, od), nsvg))
    Image.open(io.BytesIO(cairosvg.svg2png(url=tmp, output_width=1030, unsafe=True))).convert('RGB').save(f'{od}/front-plate.png', optimize=True)
    json.dump({'status': 'ready', 'kind': 'front plate print (second reading position)', 'size_mm': [PLATE['w'], PLATE['h']], 'png_px_per_mm': 2,
               'sources': [{'path': rel(nsvg), 'sha256': sha(nsvg)}], 'svg': 'front-plate.svg', 'png': 'front-plate.png',
               'placement': {'origin': 'base', 'frame': 'shelf: x from the carton centre line, y up from the local carton base, z forward from the carton front datum',
                             'center_mm': [0, PLATE['y'], pz], 'note': 'Mab keeps the existing plate at +59' if slug == 'mab' else 'new surround plate per Astra'},
               'tool': 'tools/workers/fits/v2b.py'}, open(f'{od}/front-plate.json', 'w'), indent=1)
    # ---- v3 placement JSON: drop the lip strip, add the plate, explicit origins
    pj = f'{SG}/{slug}-blister-placement-v3.json'; v3 = json.load(open(pj))
    items = [i for i in v3['items'] if i['panel'] != 'lip']
    for i in items:
        if 'box' in i: i['origin'] = 'top'; i['frame'] = 'die: card panel, x from the left edge, y down from the card top'
    items.insert(2, {'element': 'second reading: separate vertical front plate (Astra cabinet surround)', 'file': f'derivatives/flats/fits/split-grins/v2/{slug}/front-plate.svg',
                     'panel': 'front plate', 'size_mm': [PLATE['w'], PLATE['h']], 'origin': 'base',
                     'frame': 'shelf: x from the carton centre line, y up from the local carton base, z forward from the carton front datum', 'center_mm': [0, PLATE['y'], pz]})
    v3['items'] = items
    v3['coords'] = 'Every position states its origin. origin "top" = die layout (card panel, y down from the card top). origin "base" = shelf (y up from the local carton base, z forward from the carton front datum).'
    v3['head_bbox_mm'] = {'origin': 'base', 'x_min': v3['head_bbox_mm'][0] if isinstance(v3['head_bbox_mm'], list) else v3['head_bbox_mm']['x_min'],
                          'y_min': v3['head_bbox_mm'][1] if isinstance(v3['head_bbox_mm'], list) else v3['head_bbox_mm']['y_min'],
                          'x_max': v3['head_bbox_mm'][2] if isinstance(v3['head_bbox_mm'], list) else v3['head_bbox_mm']['x_max'],
                          'y_max': v3['head_bbox_mm'][3] if isinstance(v3['head_bbox_mm'], list) else v3['head_bbox_mm']['y_max']}
    for k, newk in (('plinth_occlusion_line_from_card_top', 'plinth_occlusion_line'), ('bubble_top_from_card_top', 'bubble_top')):
        if k in v3:
            v = v3.pop(k); v3[newk] = {'origin': 'top', 'mm_from_card_top': v, 'mm_above_card_base': round(H - v, 2)}
    v3['blister_status'] = 'provisional: needs continuous fascia'
    v3['blister_status_reason'] = ('The blister card hides only what is behind its bubble. With the bubble front on the carton datum, the round plinth (foremost +50) and the '
                                  'gap down to the front plate at +%g stay exposed beside and below the bubble, so the blister alternative needs a continuous fascia from card to plate. '
                                  'The open live display (lower row and Hushlurk) and the cartons do not.' % pz)
    v3.pop('lip', None)
    json.dump(v3, open(pj, 'w'), indent=1)
    # ---- render configs: blister card behind the bubble so the bubble front sits on the carton datum
    for kind in ('carton', 'blister'):
        c = json.load(open(f'{CFG}/cfg-{slug}-{kind}.json'))
        c['package']['atlas'] = f'{od}/{kind}-atlas.png'; c['package']['atlasJson'] = f'{od}/{kind}-atlas.json'
        zshift = depth if kind == 'blister' else 0.0     # renderer frame: card (blister) or carton front (carton) at z = 0
        c['viewDist'] = 1.4 + zshift / 1000
        plate = {'id': 'front_plate', 'texture': f'{od}/front-plate.png', 'center': [0, PLATE['y'], zshift + pz], 'size': [PLATE['w'], PLATE['h']], 'bg': '#2a1530', 'full': True, 'occluder': True}
        c['planes'] = [plate]
        c['probes'] = [p for p in c['probes'] if p['id'] != 'name_lip'] + [{'id': 'name_front_plate', 'center': [0, PLATE['y'], zshift + pz + 0.6], 'size': [PLATE['w'] - 40, PLATE['h'] - 28]}]
        if kind == 'blister':
            r = PLINTH['front_z'] - PLINTH['centre_z']
            c['package']['plinth'] = None
            c['package']['roundPlinth'] = {'r': r, 'h': base, 'centre_z': zshift + PLINTH['centre_z']}
        json.dump(c, open(f'{CFG}/cfgb-{slug}-{kind}.json', 'w'), indent=1)
    print(slug, 'plate z', pz, 'blister card at z', -depth, 'from datum')
