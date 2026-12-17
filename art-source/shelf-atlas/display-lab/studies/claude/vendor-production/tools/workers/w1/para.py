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
import sys; sys.path.insert(0,'.')
from fx import *
job='toys/parasite-picnic-pack-comparison'
t,m,p,im=load(job); d=outdir(job)
A=rgba_of(im); bg=np.array([145.6,92.9,112.8])
# card (right): straight-on, flat; rounded die corners, punched hanger slot
q=[[797,58],[1440,58],[1440,969],[797,969]]
f,M=warp(A,q); H,W=f.shape[:2]
al=rounded_alpha(W,H,34).astype(np.float32)
dist=np.linalg.norm(f[:,:,:3].astype(float)-bg,axis=2)
hole=(dist<38); hole[160:]=False
hole=cv2.morphologyEx(hole.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8)).astype(bool)
al[hole]=0
f[:,:,3]=al.clip(0,255).astype(np.uint8)
save(f,d+'/face.png')
prov(job,d+'/face.png',m,p,'cv2.getPerspectiveTransform on the blister card corners (card is dead straight-on) + 34 px rounded-corner mask + hanger slot punched where pixels match the plum sweep',quad=q,
     extra={'face':'blister card (right package), with toy in the blister'})
# pouch (left): crinkled edges -> grabcut
c=im.crop((80,40,640,985)); tmp=(_SCR + '/w1/para-pouch.png'); c.save(tmp)
rep=cutout(tmp,d+'/face-2.png','--mode','grabcut','--rect','12,12,540,925','--shadow','drop','--holes','punch','--pad','2')
prov(job,d+'/face-2.png',m,p,'axis-aligned crop (pouch hangs straight-on) + tools/cutout.py grabcut --rect, shadow drop, holes punch',quad=[[80,40],[640,40],[640,985],[80,985]],
     extra={'face':'foil mystery pouch (left package)','cutout_confidence':rep.get('confidence')})
# mark: header lockup from the card, keyed off the flat dark card
c=im.crop((840,105,1395,430)); tmp=(_SCR + '/w1/para-mark.png'); c.save(tmp)
rep=cutout(tmp,d+'/mark.png','--mode','flat','--pad','4')
prov(job,d+'/mark.png',m,p,'crop of the card header + tools/cutout.py flat (dark card as backdrop)',quad=[[840,105],[1395,105],[1395,430],[840,430]],extra={'cutout_confidence':rep.get('confidence'),'cutout_mode':rep.get('mode')})
print(f.shape, rep.get('mode'), rep.get('confidence'))
