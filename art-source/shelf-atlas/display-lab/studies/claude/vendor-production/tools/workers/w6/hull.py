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
import sys, cv2, numpy as np
S=(_MASTERS + '/art-source/shelf-atlas/display-lab/studies/astra/production/series/')
j=sys.argv[1]; thr=float(sys.argv[2])
im=cv2.imread(S+j+'.png'); h,w=im.shape[:2]
b=np.concatenate([im[:5].reshape(-1,3),im[-5:].reshape(-1,3),im[:,:5].reshape(-1,3),im[:,-5:].reshape(-1,3)]).astype(float)
bg=np.median(b,0); d=np.linalg.norm(im.astype(float)-bg,axis=2)
m=(d>thr).astype(np.uint8)*255
m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
n,l,st,_=cv2.connectedComponentsWithStats(m); k=1+np.argmax(st[1:,4]); m=(l==k).astype(np.uint8)*255
cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE); c=max(cs,key=cv2.contourArea)
for eps in (0.005,0.01,0.02):
    print(eps, cv2.approxPolyDP(c,eps*cv2.arcLength(c,True),True).reshape(-1,2).tolist())
print('bbox',cv2.boundingRect(c))
cv2.imwrite('mask_'+j.split('/')[-1]+'.png',m)
