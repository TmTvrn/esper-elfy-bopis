import os
VP_SCRATCH = os.environ.get('VP_SCRATCH', '.')   # working folder for configs, temporary rasters and renders
VP_MASTERS = os.environ.get('VP_MASTERS', '')    # read-only checkout of codex/vendor-production @ 3fc7db0 (masters, loop.glb)
import json, hashlib, subprocess
from publish import *
VP = '/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/claude/vendor-production'
REPO = '/home/user/esper-elfy-bopis'
SRCREPO = VP_MASTERS + ''
NAMES = {'mab': 'Mab Milktooth', 'hushlurk': 'Hushlurk', 'tallowgob': 'Tallowgob'}
FIGID = {'mab': 'mab_milktooth', 'hushlurk': 'seam_stalker', 'tallowgob': 'apron_ghoul'}
head = subprocess.check_output(['git', '-C', REPO, 'rev-parse', 'HEAD'], text=True).strip()
out = {'product': 'Split Grins (Cabinet 13 upper row)', 'units': 'game mm; package frame origin = bottom centre of the FRONT face, x right, y up, z toward shoppers',
       'fail_rule': 'any clearance under 5 mm', 'renderer': {'engine': 'three.js r' + json.load(open(f'{REPO}/archive/gray-store/node_modules/three/package.json'))['version'],
       'browser': 'headless Chromium (Playwright 1.63), --use-gl=angle --use-angle=swiftshader', 'size_px': [1400, 1050],
       'views': {'front_eye_1620': 'eye 1.62 m, 1.4 m from the pack face', 'front_cart_950': 'eye 0.95 m, 1.4 m', 'three_quarter': '3/4 from front right',
                 'top_cutaway': 'orthographic straight down, lid and PET hidden'}, 'shelf_y_m': 0.959, 'shelf_note': 'cabinet-wall.js upper-row carton bottom'},
       'sources': {'measure': {'script': 'art-source/shelf-atlas/display-lab/studies/astra-kit/measure.mjs', 'run_at_commit': '3fc7db071575e55bfbefeb4265289b87067fab58'},
                   'figures_glb': {'path': 'art-source/shelf-atlas/display-lab/scenery/loop.glb', 'sha256': sha(f'{SRCREPO}/art-source/shelf-atlas/display-lab/scenery/loop.glb'), 'commit': '3fc7db071575e55bfbefeb4265289b87067fab58'},
                   'dielines': 'derivatives/flats/split-grins/*.json (unchanged)', 'lettering': 'derivatives/lettering/split-grins/<fig>/<fig>-placement.json',
                   'grins_mark': 'art-source/shelf-atlas/display-lab/studies/astra/finishing/grins/split-grins.svg @ 3fc7db0', 'repo_head': head},
       'figures': {}}
for fig in NAMES:
    rec = {'model_id': FIGID[fig]}
    for kind, var in (('carton', 'window-carton'), ('blister', 'blister-card')):
        files, m = publish(f'out/{fig}-{kind}', f'split-grins/{fig}/{var}')
        p = m['meas']['products'][0]
        vals = {}
        if kind == 'carton':
            vals = {**{f'wall_{k}': v for k, v in p['walls'].items() if k != 'bottom'}, **{f'window_{k}': p['window'][k] for k in ('left', 'right', 'top')}}
        else:
            vals = {'bubble_plan': p['bubble']['plan_min'], 'bubble_front': p['bubble']['front'], 'bubble_back_to_card': p['bubble']['back_to_card'],
                    **{f'card_{k}': v for k, v in p['card'].items()}}
        mn = min(vals, key=vals.get)
        rec[var] = {'atlas': f'{var}/atlas.png', 'dressed_svg': f'{var}/dressed.svg', 'renders': [f'{var}/{f}' for f in files], 'figure_bounds_mm': {'min': p['min'], 'max': p['max'], 'size': p['size']},
                    'clearances_mm': vals, 'min_clearance': {'where': mn, 'mm': vals[mn]}, 'pass': vals[mn] >= 5, 'raw': p}
    pl = json.load(open(f'{VP}/derivatives/lettering/split-grins/{fig}/{fig}-placement.json'))
    nb = next(i for i in pl['packaging']['blister-card']['items'] if i['element'] == 'front name plate')['box']
    base = rec['blister-card']['raw']['min'][1]; H = 735
    rec['blister-card']['issue'] = {'name_plate_mm_above_card_bottom': [round(H - nb[1] - nb[3], 1), round(H - nb[1], 1)], 'plinth_height': base,
        'hidden_fraction': round(max(0, min(base, H - nb[1]) - (H - nb[1] - nb[3])) / nb[3], 2),
        'note': 'The existing 561 mm plinth stands in front of the card bottom, so the blister front name plate is hidden behind it from every front view.'}
    out['figures'][NAMES[fig]] = rec
json.dump(out, open(f'{FITS}/split-grins/fit.json', 'w'), indent=1)
for n, r in out['figures'].items():
    print(n, {v: (r[v]['min_clearance'], r[v]['pass']) for v in ('window-carton', 'blister-card')}, r['blister-card']['issue']['hidden_fraction'])
