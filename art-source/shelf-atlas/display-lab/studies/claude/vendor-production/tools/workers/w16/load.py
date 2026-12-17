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
import csv, json, glob
from pathlib import Path
S=Path(_SCR)
V=Path('/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives')
Q={t['id']:t for t in json.load(open(S/'queue.json'))['tasks']}
def tsv(p): return list(csv.DictReader(open(p), delimiter='\t'))
status={}
for f in sorted(glob.glob(str(V/'faces/_status/*.tsv'))):
    for r in tsv(f):
        if 'job_id' in r and 'status' in r: status[r['job_id']]=r
specs={r['job_id']:r for r in tsv(V/'faces/face-specs.tsv')}
plan=tsv(V/'shelf/plan.tsv')
def planrow(job):
    t=Q[job]; p=t.get('prompt','')
    for r in plan:
        if r['prompt_path' if 'prompt_path' in r else 'board']==p: return r
    return None
rows=[]
for j,r in status.items():
    if r['status']!='ready': continue
    face=V/'faces'/j.replace('/','__')/'face.png'
    if not face.exists(): continue
    t=Q.get(j,{})
    sp=specs.get(j,{})
    rows.append(dict(job=j,title=t.get('title'),board=t.get('board'),owner=t.get('owner'),pkg=sp.get('package_mm_WxHxD'),facemm=sp.get('face_mm_WxH'),fmt=sp.get('package_format'),fix=sp.get('fixture_id'),px=r['face_px'],role=sp.get('face_role'),note=r['note'][:70]))
