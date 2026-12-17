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
import sys
from PIL import Image, ImageDraw
S=(_MASTERS + '/art-source/shelf-atlas/display-lab/studies/astra/production/series/')
for j in sys.argv[1:]:
    im=Image.open(S+j+'.png').convert('RGB'); d=ImageDraw.Draw(im)
    step=100
    for x in range(0,im.width,step):
        d.line([(x,0),(x,im.height)],fill=(255,0,255) if x%500==0 else (0,255,255),width=1); d.text((x+2,2),str(x),fill=(255,255,0))
    for y in range(0,im.height,step):
        d.line([(0,y),(im.width,y)],fill=(255,0,255) if y%500==0 else (0,255,255),width=1); d.text((2,y+2),str(y),fill=(255,255,0))
    im.save(j.replace('/','__')+'_grid.jpg',quality=85)
