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
j=sys.argv[1]; pts=[tuple(map(int,p.split(','))) for p in sys.argv[2:]]
im=Image.open(S+j+'.png').convert('RGB')
R=60; tiles=[]
for (x,y) in pts:
    c=im.crop((x-R,y-R,x+R,y+R)).resize((360,360),Image.NEAREST); d=ImageDraw.Draw(c)
    for k in range(-R,R+1,10):
        col=(255,0,0) if k==0 else (0,255,255)
        p=(k+R)*3; d.line([(p,0),(p,360)],fill=col); d.line([(0,p),(360,p)],fill=col)
    d.text((4,4),f'{x},{y} grid10',fill=(255,255,0))
    tiles.append(c)
out=Image.new('RGB',(360*len(tiles),360))
for i,t in enumerate(tiles): out.paste(t,(360*i,0))
out.save('zoom.jpg',quality=90)
