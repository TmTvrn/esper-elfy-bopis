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
import json,sys
from PIL import Image,ImageDraw,ImageFont
J=json.load(open('w7/jobs.json'))
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
for i,x in J.items():
    im=Image.open(_MASTERS + '/' +x['master']).convert('RGB'); d=ImageDraw.Draw(im)
    for X in range(0,im.width,100):
        d.line([(X,0),(X,im.height)],fill=(255,0,255),width=1); d.text((X+2,2),str(X),fill=(255,255,0),font=f)
    for Y in range(0,im.height,100):
        d.line([(0,Y),(im.width,Y)],fill=(255,0,255),width=1); d.text((2,Y+2),str(Y),fill=(255,255,0),font=f)
    im.save('w7/g_'+i.replace('/','__')+'.jpg',quality=80)
