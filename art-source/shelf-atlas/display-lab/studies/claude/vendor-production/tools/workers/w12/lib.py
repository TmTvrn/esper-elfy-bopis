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
import sys, json, hashlib, subprocess, shutil
from pathlib import Path
import numpy as np, cv2
from PIL import Image
sys.path.insert(0,(_SCR + '/w5'))
import pipe as W5
from pipe import VP, SRC, COMMIT, Q, sha, relrepo, warp, do_type, CU
A='art-source/shelf-atlas/display-lab/studies/astra/production/'
SCR=Path((_SCR + '/w12'))
PY=sys.executable
def jdir(job):
    d=VP/'derivatives/faces'/job.replace('/','__'); d.mkdir(parents=True,exist_ok=True); return d
def rec(path, job, master, extra, status='ready'):
    m=SRC/master
    with Image.open(m) as im: msz=list(im.size)
    out={'job_id':job,'output':relrepo(path),'master':master,'master_commit':COMMIT,'master_sha256':sha(m),'master_size':msz}
    p=Path(path)
    if p.suffix in ('.png','.jpg'):
        with Image.open(p) as o: out['output_size']=list(o.size); out['alpha']=o.mode=='RGBA'
    t=Q.get(job,{})
    out['placement']={'board':t.get('board'),'note':t.get('note'),'title':t.get('title')}
    out['status']=status; out.update(extra)
    p.with_name(p.stem+'.json').write_text(json.dumps(out,indent=2,ensure_ascii=False)+'\n')
def rgba(path):
    return Image.open(SRC/path).convert('RGBA')
def proof(job, master, face, mark=None, typ=None, nb=None):
    d=jdir(job)
    if nb is None:
        own={job.replace('/','__')}
        nb=[str(p) for p in sorted((VP/'derivatives/faces').glob('*/face.png')) if p.parent.name not in own and p.parent.name.startswith(('toys__','gear__'))][:3]
    cmd=[PY,str(VP/'tools/face_proof.py'),'--job',job,'--master',str(SRC/master),'--face',str(face),'--neighbors',*nb,'--out',str(d/'proof.jpg')]
    if mark: cmd+=['--mark',str(mark)]
    if typ: cmd+=['--type',str(typ)]
    subprocess.run(cmd,check=True,capture_output=True)
    rec(d/'proof.jpg',job,master,{'method':'tools/face_proof.py','neighbors':[relrepo(n) for n in nb]})
def trim(im,pad=8):
    a=np.array(im)[...,3]; ys,xs=np.where(a>8)
    return im.crop((max(0,xs.min()-pad),max(0,ys.min()-pad),min(im.width,xs.max()+pad+1),min(im.height,ys.max()+pad+1))), (int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max()))
