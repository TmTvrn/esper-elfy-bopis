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
import sys, traceback
from build import *
R = {}
def carton(job, w, h, d, back_imgs=None, top_img=None, right_img=None, window=None, wr=None, front_kw=None, back_size=None, flags=(), extra=None):
    args = ['--w', w, '--h', h, '--d', d] + (['--window', window] if window else []) + (['--window-r', wr] if wr else [])
    F = Flat(job, 'carton', args); F.flood_all()
    kw = dict(front_kw or {})
    if kw.get('flood') == 'dom': kw['flood'] = F.dom
    F.front('face.png', **kw)
    if right_img: F.panel_image('right', [right_img], frac=(0, 1), flood=F.dom)
    else: F.panel_type('right')
    F.panel_type('left')
    if top_img: F.panel_image('top', [top_img], frac=(0.05, 0.95), flood=F.dom)
    else: F.panel_type('top', (0.15, 0.85))
    F.back(images=back_imgs, size_mm=back_size)
    F.flags |= set(flags); return F.write(extra), 'carton'
def label(job, dia, h, front_img=None, wrap=None, lid=None, name='flat', flags=(), extra=None, retext=None):
    F = Flat(job, 'label', ['--dia', dia, '--h', h], name); F.flood_all()
    if retext: F.defs[0] = F.defs[0].replace(*retext)
    if not F.tw: F.flags.add('no-type')
    if wrap: F.wrap(*wrap)
    else: F.front(front_img or 'face.png')
    if not wrap: F.panel_type('left'); F.panel_type('right')
    F.back('back_b' if 'back_b' in F.panels else 'back')
    F.panel_type('back_a') if 'back_a' in F.panels else None
    F.add_lid(lid, dia)
    F.flags |= set(flags); return F.write(extra), 'label wrap + lid disc'
def pouch(job, w, h, d, front='face.png', back_imgs=None, flags=(), front_kw=None, extra=None):
    F = Flat(job, 'pouch', ['--w', w, '--h', h, '--d', d]); F.flood_all(); F.front(front, **(front_kw or {}))
    F.panel_type('bottom', (0.15, 0.85)); F.back(images=back_imgs)
    F.flags |= set(flags); return F.write(extra), 'stand-up pouch'
def blister(job, w, h, depth, bubble, back_imgs=None, band=(0.03, 0.38), flags=(), extra=None):
    F = Flat(job, 'blister', ['--w', w, '--h', h, '--bubble', bubble, '--depth', depth]); F.flood_all()
    F.front('face.png', band=band, align='center', flood=F.dom); F.back(images=back_imgs)
    F.flags |= set(flags); return F.write(extra), 'blister card'

JOBS_CFG = {
 'studies/matts-latch-hideout': lambda j: carton(j, 300, 300, 150, back_imgs=['face-2.png'], flags=['aspect']),
 'toys/cryptid-department-evidence': lambda j: carton(j, 300, 250, 150, front_kw={'align': 'top', 'pad': 0.08}),
 'toys/hazard-berry-charm-set': lambda j: blister(j, 250, 330, 40, '64x52%@50,68', back_imgs=['face-2.png', 'face-3.png', 'face-4.png']),
 'toys/parasite-picnic-pack-comparison': lambda j: pouch(j, 130, 181, 25, front='face-2.png', back_imgs=['face.png'], flags=['front-is-face-2'],
        extra={'front_note': 'face.png is the blister-card comparison; the plan format is a pouch, so FRONT carries face-2.png (the foil pouch) and the blister card goes on BACK.'}),
 'toys/rotten-cherry-arcade-mystery-pack': lambda j: carton(j, 300, 330, 100, back_imgs=['face-2.png'], back_size=(63, 88), flags=['aspect']),
 'toys/wingman-pilot-duo': lambda j: blister(j, 292, 278, 30, '80x50%@50,70', band=(0.03, 0.40)),
 'retail/sector-13-puzzle-vault': lambda j: carton(j, 300, 300, 120, flags=['aspect']),
 'studies/fort-collins-turn-gate': lambda j: carton(j, 300, 330, 200),
 'studies/jireh-updraft': lambda j: carton(j, 258, 330, 250, top_img='face-2.png'),
 'studies/junk-ops-cloud-stack': lambda j: carton(j, 258, 330, 250, flags=['aspect']),
 'studies/junk-ops-rock-drop': lambda j: carton(j, 258, 330, 250, front_kw={'align': 'top', 'pad': 0.06}, flags=['aspect']),
 'toys/crush-protocol-heart-lock': lambda j: carton(j, 200, 200, 80, flags=['aspect', 'face-is-card']),
 'toys/ghoul-patrol-searchlight': lambda j: carton(j, 300, 300, 100, flags=['aspect', 'face-is-card']),
 'toys/renewal-portal': lambda j: carton(j, 300, 330, 200),
 'toys/black-lagoon-ooze-tin': lambda j: label(j, 200, 120, front_img='mark.png', lid='face.png',
        extra={'front_note': 'The printed face is the lid (face.png on the TOP disc); the wrap FRONT carries the lettering mark.png.'}),
 'toys/slime-division-tubs': None,
 'toys/sludge-bunny-local-creature': lambda j: label(j, 300, 200, lid=None, flags=['aspect']),
 'toys/swamp-club-local-life': lambda j: pouch(j, 120, 160, 40, front_kw={'align': 'top', 'pad': 0.06}),
 'toys/mondomold-spiral-mold': lambda j: carton(j, 300, 300, 150, front_kw={'flood': 'dom'}, flags=['aspect', 'wrap-on-carton']),
 'toys/mutation-station-letter-kit': lambda j: carton(j, 417, 538, 227, window='16.1,233.7,387.4,279.8', wr=30,
        extra={'window_note': 'Window measured on face.png (PET flange px x 44-937, y 550-1195, r ~70 px) through the FRONT fill fit (0.4338 mm/px, origin -3.0, -4.86 mm).'}),
}
def slime(j):
    p1, t = label(j, 428, 222, wrap=('face.png', 522.9), lid='face-3.png', extra={'variant': 'JELLYKEEP (lime tub)'})
    p2, _ = label(j, 428, 222, wrap=('face-2.png', 522.9), lid='face-4.png', name='flat-quiver-glop', retext=('>JELLYKEEP<', '>QUIVER GLOP<'), extra={'variant': 'QUIVER GLOP (violet tub); tab line of the inline brand-type symbol set to QUIVER GLOP'})
    p1['flags'] = sorted(set(p1['flags']) | set(p2['flags'])); return p1, t
JOBS_CFG['toys/slime-division-tubs'] = slime
todo = sys.argv[1:] or list(JOBS_CFG)
for j in todo:
    try:
        p, t = JOBS_CFG[j](j); R[j] = (p, t); print('OK', j, p['flags'], p.get('atlas_size'))
    except SystemExit as e:
        print('FAIL', j, e)
    except Exception:
        print('FAIL', j); traceback.print_exc()
json.dump({j: {'template': t, 'pkg': p['package_mm_WxHxD'], 'flags': p['flags'], 'fmt': p['package_format']} for j, (p, t) in R.items()},
          open(f'{_SCR}/f1/results-{len(todo)}-{todo[0].split("/")[-1]}.json', 'w'), indent=1)
