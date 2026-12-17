import csv, json, glob
from pathlib import Path
S=Path('/tmp/claude-0/s/188646723268/scratchpad')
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
