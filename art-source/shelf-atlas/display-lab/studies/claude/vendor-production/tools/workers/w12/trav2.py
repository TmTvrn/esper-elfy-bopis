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
import cv2, numpy as np
from PIL import Image
A=(_MASTERS + '/art-source/shelf-atlas/display-lab/studies/astra/production/quantum-cookies/quantum-cookies-face.png')
img=cv2.imread(A); a=np.load('trav_alpha.npy')
hsv=cv2.cvtColor(img,cv2.COLOR_BGR2HSV)
dark=((hsv[...,2]<95)&(a>0)).astype(np.uint8)
dark=cv2.morphologyEx(dark,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
n,l,st,_=cv2.connectedComponentsWithStats(dark)
edge=cv2.dilate((a==0).astype(np.uint8),np.ones((5,5),np.uint8))
rm=np.zeros_like(a)
for i in range(1,n):
    if st[i,4]>30 and (edge[l==i]>0).any(): rm[l==i]=255
rm=cv2.dilate(rm,np.ones((3,3),np.uint8))
a2=a.copy(); a2[rm>0]=0
a2[635:720,565:640]=0  # cookie crumb below the left tentacle
n,l,st,_=cv2.connectedComponentsWithStats((a2>127).astype(np.uint8)); keep=1+np.argmax(st[1:,4]); a2[l!=keep]=0
a2=cv2.morphologyEx(a2,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))
a2=cv2.GaussianBlur(a2,(3,3),0)
np.save('trav_alpha2.npy',a2)
rgb=cv2.cvtColor(img,cv2.COLOR_BGR2RGB)
o=Image.fromarray(np.dstack([rgb,a2]))
v=Image.new('RGBA',o.size,(0,255,0,255)); v.alpha_composite(o); v.crop((100,160,1000,780)).save('trav_view.png')
