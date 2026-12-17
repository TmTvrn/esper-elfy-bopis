# --- provenance paths (added by the provenance audit) -------------------------------------------
# This script first ran from a session scratchpad. Paths now resolve from the environment:
#   VP_MASTERS  checkout holding the masters (codex/vendor-production @ 3fc7db0; default: this repo)
#   VP_QUEUE    vendor queue JSON (default: <repo>/coordination/vendor/queue/queue.json)
#   VP_SCRATCH  working folder for intermediates (default: <vendor-production>/_scratch, untracked)
import os as _os, sys as _sys
from pathlib import Path as _Path
def _repo_root():
    p = _os.path.dirname(_os.path.abspath(__file__))
    while p != _os.path.dirname(p) and not _os.path.exists(_os.path.join(p, '.git')):
        p = _os.path.dirname(p)
    return p
_VP = _os.path.join(_repo_root(), 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production')
_MASTERS = _os.environ.get('VP_MASTERS', _repo_root())
_QUEUE = _os.environ.get('VP_QUEUE', _os.path.join(_repo_root(), 'coordination/vendor/queue/queue.json'))
_SCR = _os.environ.get('VP_SCRATCH', _os.path.join(_VP, '_scratch'))
# -------------------------------------------------------------------------------------------------
from build import *
NEON_COMMIT = '82bc214d51dd84eedf54e01e42ae947cbe89b23d'
NP = 'art-source/shelf-atlas/display-lab/studies/neon/vendor-art/structural/crystal-cradle'
neon = subprocess.check_output(['git', '-C', REPO, 'show', f'{NEON_COMMIT}:{NP}/crystal-cradle-dieline.svg']).decode()
dims = json.loads(subprocess.check_output(['git', '-C', REPO, 'show', f'{NEON_COMMIT}:{NP}/dimensions.json']))
OUT = f'{JOBS}/_neon-crystal-cradle'; os.makedirs(OUT, exist_ok=True)
job = 'toys/ghoul-patrol-searchlight'; jd = job.replace('/', '__'); fdir = f'{FACES}/{jd}'; rel = f'../../../faces/{jd}'
dom = dominant(f'{fdir}/face.png')
# aspect pick among groups 1-2 front faces vs the 116x156 side panel
cands = {}
for r in SPECS:
    if r['job_id'] in json.load(open(f'{FACES}/worker-jobs.json'))['1'] + json.load(open(f'{FACES}/worker-jobs.json'))['2'] and r['face_file'] == 'face.png':
        w, h = map(int, r['px_WxH'].split('x')); cands[r['job_id']] = round(abs((w / h) / (116 / 156) - 1), 3)
tsym, tw, th = symbol_from_svg(f'{fdir}/type.svg', 'brand-type')
ssym, sw, sh = symbol_from_svg(STUDY, 'study-mark')
# Neon geometry (flat mm, from the dieline's tooling layer and dimensions.json)
P = {'left': (19, 135, 116, 156), 'front': (135, 135, 116, 156), 'right': (251, 135, 116, 156), 'rear': (367, 135, 116, 156), 'lid': (367, 19, 116, 116)}
portal_f = 'M163 159 H223 L233 169 V243 L223 253 H163 L153 243 V169 Z'
portal_r = 'M395 159 H455 L465 169 V243 L455 253 H395 L385 243 V169 Z'
sky = 'M397 39 H453 L463 49 V105 L453 115 H397 L387 105 V49 Z'
KEEP = 1.5   # mm of Neon's copper frame kept visible round each aperture
def box(x, y, w, h): return f'M{x} {y} H{x + w} V{y + h} H{x} Z'
def use(sym, sw_, sh_, x, y, w, h):
    k = min(w / sw_, h / sh_); W, H = sw_ * k, sh_ * k
    return f'<use href="#{sym}" xlink:href="#{sym}" x="{x + (w - W) / 2:.2f}" y="{y + (h - H) / 2:.2f}" width="{W:.2f}" height="{H:.2f}"/>'
iw, ih = Image.open(f'{fdir}/face.png').size
art = []
# sides: full panel flood + Ghoul Patrol face, contained inside a 6 mm margin above the mulberry plinth band (y 269)
for side in ('left', 'right'):
    x, y, w, h = P[side]
    bw, bh = w - 12, (269 - y) - 12
    cx, cy, cw, ch = contain(bw, bh, iw, ih)
    art.append(f'<g id="dress-{side}"><rect x="{x}" y="{y}" width="{w}" height="{134}" fill="{dom}"/>'
               f'<image href="{rel}/face.png" xlink:href="{rel}/face.png" x="{x + 6 + cx:.2f}" y="{y + 6 + cy:.2f}" width="{cw:.2f}" height="{ch:.2f}" preserveAspectRatio="xMidYMid meet"/></g>')
side_mm_per_px = cw / iw
# front: flood the crown lintel, pillars and plinth (portal punched out with a frame margin), brand lettering on the plinth
x, y, w, h = P['front']
art.append(f'<g id="dress-front"><path fill="{dom}" fill-rule="evenodd" d="{box(x, y, w, 134)} M{163 - KEEP * 0.6} {159 - 6} H{223 + KEEP * 0.6} L{233 + 6} {169 - KEEP * 0.6} V{243 + KEEP * 0.6} L{223 + KEEP * 0.6} {253 + 6} H{163 - KEEP * 0.6} L{153 - 6} {243 + KEEP * 0.6} V{169 - KEEP * 0.6} Z"/>'
           + use('brand-type', tw, th, x + 8, 259.5, w - 16, 9.5)
           + use('brand-type', tw, th, x + 10, y + 7.5, w - 20, 15) + '</g>')
# rear: flood, keep portal + duet hole/slot clear, blurb on plinth, study mark in the mulberry band
x, y, w, h = P['rear']
art.append(f'<g id="dress-rear"><path fill="{dom}" fill-rule="evenodd" d="{box(x, y, w, 134)} M{395 - 1} {159 - 6} H{455 + 1} L{465 + 6} {169 - 1} V{243 + 1} L{455 + 1} {253 + 6} H{395 - 1} L{385 - 6} {243 + 1} V{169 - 1} Z M417 137 H433 V153 H417 Z"/>'
           f'<text id="blurb" x="{x + w / 2}" y="{265}" text-anchor="middle" font-family="Inter, sans-serif" font-size="5" font-weight="600" fill="#f4f1ea">{{{{BLURB}}}}</text>'
           + use('study-mark', sw, sh, x + 28, 274, w - 56, 12) + '</g>')
# lid: flood the 20 mm rim only, skylight clear; small lettering on the front-edge rim (lid is printed rotated 180)
x, y, w, h = P['lid']
art.append(f'<g id="dress-lid"><path fill="{dom}" fill-rule="evenodd" d="{box(x, y, w, h)} M396 33 H454 L469 48 V106 L454 121 H396 L381 106 V48 Z"/>'
           f'<g transform="rotate(180 {x + w / 2} {y + 10})">' + use('brand-type', tw, th, x + 20, y + 3, w - 40, 14) + '</g></g>')
layer = ('<g id="layer-bopis-dressing" inkscape:groupmode="layer" inkscape:label="01b · BOPIS dressing (F1, Ghoul Patrol): art over Neon ink, under tooling">'
         f'<defs>{tsym}{ssym}</defs>' + '\n'.join(art) + '</g>\n')
svg = neon.replace('<svg xmlns="http://www.w3.org/2000/svg"', '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"', 1)
i = svg.index('<g id="layer-tooling"')
svg = svg[:i] + layer + svg[i:]
svg = svg.replace('<title>', f'<!-- Dressed by BOPIS F1 over Neon crystal-cradle-dieline.svg @ {NEON_COMMIT[:7]} (geometry, Neon ink and tooling layers copied unchanged). -->\n<title>', 1)
open(f'{OUT}/dressed.svg', 'w').write(svg)
open((_SCR + '/f1/tmp-cradle.svg'), 'w').write(svg.replace(f'href="{rel}/', f'href="{fdir}/'))
png = cairosvg.svg2png(url=(_SCR + '/f1/tmp-cradle.svg'), output_width=486 * 3, output_height=428 * 3, unsafe=True)
im = Image.open(io.BytesIO(png)).convert('RGBA'); bg = Image.new('RGBA', im.size, (255, 255, 255, 255)); bg.alpha_composite(im)
bg.convert('RGB').save(f'{OUT}/dressed.png', optimize=True)
fj = json.load(open(f'{fdir}/face.json'))
prov = {'kind': 'dressed structural flat', 'status': 'ready', 'worker': 'F1', 'output': f'{ROOT}/derivatives/flats/jobs/_neon-crystal-cradle/dressed.svg',
        'preview': 'dressed.png', 'preview_px_per_mm': 3,
        'neon_source': {'branch': 'neon/vendor-art', 'commit': NEON_COMMIT, 'path': f'{NP}/crystal-cradle-dieline.svg', 'sha256': hashlib.sha256(neon.encode()).hexdigest(),
                        'dimensions_json': f'{NP}/dimensions.json', 'finished_mm': [dims['finished_carton']['width'], dims['finished_carton']['depth'], dims['finished_carton']['height']],
                        'flat_mm': [dims['flat_master']['sheet_width'], dims['flat_master']['sheet_height']], 'note': "Neon's ink (01) and tooling (02) layers are copied verbatim; nothing of Neon's was edited."},
        'face_job': job, 'face_pick': {'rule': 'closest face.png aspect to the 116x156 side panel among face-groups 1-2', 'aspect_error': cands, 'chosen': job},
        'master_path': fj.get('master_path') or fj.get('master'), 'master_sha256': fj.get('master_sha256'), 'master_commit': MCOMMIT,
        'sources': {os.path.relpath(p, REPO): {'sha256': sha(p)} for p in (f'{fdir}/face.png', f'{fdir}/type.svg', STUDY)},
        'placement_mm': {'left_right': {'panel': '116x156', 'face_mm_per_px': round(side_mm_per_px, 4), 'kept_above_plinth_y': 269},
                         'front': 'flood on lintel/pillars/plinth; portal 80x94 (10 chamfer) left clear with ~6 mm of Neon copper frame showing; type on lintel (15 mm, below the 6 mm thumb notch) and plinth (9.5 mm)',
                         'rear': 'flood with portal, duet hole and cord slot clear; {{BLURB}} on plinth, study mark in mulberry band',
                         'lid': 'flood on 20 mm rim only; 76x76 skylight and its frame clear; type on the front rim'},
        'dominant_colour': dom, 'layer': 'layer-bopis-dressing between Neon layer-artwork and layer-tooling',
        'tool': 'tools/workers/f1/j_cradle.py'}
json.dump(prov, open(f'{OUT}/dressed.json', 'w'), indent=1)
print(cands, dom)
