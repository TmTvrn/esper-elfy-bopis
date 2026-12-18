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
from w4lib import *
j=Job('gear/blue-basin-tide-puzzle')
face=Image.open(j.out/'face.png'); fw,fh=face.size
box=(int(fw*0.285),int(fh*0.80),int(fw*0.715),int(fh*0.985))
m,bg=lightkey(face.crop(box))
j.save(m,'mark.png',method='lightkey: one-sided lightness matte above the navy ground plus saturation matte for the coral diamond; colour unmixed against ground',ground_rgb=bg,crop_in_face=list(box),mark='BLUE BASIN lockup with coral diamond and rules')
j.typepng=(_SCR + '/w4/type_gear__blue-basin-tide-puzzle.png')
j.proof()
