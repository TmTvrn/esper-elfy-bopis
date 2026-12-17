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
import sys, json
from PIL import Image, ImageDraw
S=_SCR
q={t['id']:t for t in json.load(open(S+'/queue.json'))['tasks']}
out=sys.argv[1]; ids=sys.argv[2:]
T=780; cols=2; rows=(len(ids)+1)//2
W=Image.new('RGB',(cols*T,rows*(T*3//4+20)),(60,60,60)); d=ImageDraw.Draw(W)
for i,j in enumerate(ids):
    im=Image.open(_MASTERS + '/'+q[j]['masters'][0]['image']).convert('RGB')
    print(j, im.size)
    im.thumbnail((T,T*3//4)); x=(i%2)*T; y=(i//2)*(T*3//4+20)
    W.paste(im,(x,y+20)); d.text((x+4,y+4),f'{j} {im.size}',fill=(255,255,0))
W.save(out)
