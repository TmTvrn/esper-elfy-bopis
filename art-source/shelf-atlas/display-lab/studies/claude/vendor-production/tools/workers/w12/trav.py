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
import cv2, numpy as np, sys
from PIL import Image
A=(_MASTERS + '/art-source/shelf-atlas/display-lab/studies/astra/production/quantum-cookies/quantum-cookies-face.png')
img=cv2.imread(A)
P=[(460,255),(470,230),(520,220),(552,187),(615,178),(672,200),(740,250),(765,310),(750,360),(805,395),(875,350),(923,360),(968,418),(945,480),(940,540),(890,575),(860,570),(865,660),(800,665),(805,600),(750,590),(700,600),(660,630),(570,740),(530,755),(500,740),(430,720),(350,760),(290,680),(250,670),(180,660),(140,570),(130,440),(178,410),(225,365),(280,410),(330,330),(400,305),(460,290)]
P=np.int32(P)
poly=np.zeros(img.shape[:2],np.uint8); cv2.fillPoly(poly,[P],255)
k=lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
inner=cv2.erode(poly,k(41)); outer=cv2.dilate(poly,k(41))
m=np.full(img.shape[:2],cv2.GC_BGD,np.uint8)
m[outer>0]=cv2.GC_PR_BGD; m[poly>0]=cv2.GC_PR_FGD; m[inner>0]=cv2.GC_FGD
bg=np.zeros((1,65)); fg=np.zeros((1,65))
cv2.grabCut(img,m,None,bg,fg,6,cv2.GC_INIT_WITH_MASK)
a=np.where((m==1)|(m==3),255,0).astype(np.uint8)
# keep largest component, fill holes
n,l,st,_=cv2.connectedComponentsWithStats(a); a=np.where(l==1+np.argmax(st[1:,4]),255,0).astype(np.uint8)
cs,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); f=np.zeros_like(a); cv2.drawContours(f,cs,-1,255,-1); a=f
a=cv2.morphologyEx(a,cv2.MORPH_OPEN,k(7)); a=cv2.GaussianBlur(a,(3,3),0)
np.save('trav_alpha.npy',a); cv2.imwrite('poly.png',poly)
rgb=cv2.cvtColor(img,cv2.COLOR_BGR2RGB)
o=Image.fromarray(np.dstack([rgb,a])); o.save('trav_full.png')
v=Image.new('RGBA',o.size,(0,255,0,255)); v.alpha_composite(o); v.crop((100,160,1000,780)).save('trav_view.png')
