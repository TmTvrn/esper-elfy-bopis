#!/usr/bin/env python3
"""W13: game derivatives for every ready face job; family sheets; README; status. Idempotent; re-run as jobs finish."""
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
import json, os, subprocess, glob, hashlib, re
from pathlib import Path
REPO=Path('/home/user/esper-elfy-bopis')
VP=REPO/'art-source/shelf-atlas/display-lab/studies/claude/vendor-production'
FACES=VP/'derivatives/faces'; OUT=VP/'derivatives/game/faces'
PY=_sys.executable; TOOL=str(VP/'tools/game_derivative.py')
SRC=Path(_MASTERS)
Q={t['id']:t for t in json.load(open(_QUEUE))['tasks']}
WJ=json.load(open(FACES/'worker-jobs.json'))
FAM={'1':'cabinet-portal','2':'cabinet-portal','3':'ooze','4':'water','5':'salvage-construction','6':'ride',
     '7':'botany','8':'music','9':'plush','10':'gifts','11':'signs','12':'kiosk'}
job2fam={j:FAM[w] for w,js in WJ.items() for j in js}
import re as _re
for _f in glob.glob((_SCR + '/face-w*.txt')):
    for _m in _re.finditer(r'^W(\d+): (.+)$', open(_f).read(), _re.M):
        for _j in _m.group(2).split(','): job2fam[_j.strip()]=FAM.get(_m.group(1),'?')
for _f in glob.glob(str(FACES/'_status/W*.tsv')):
    _n=_re.search(r'W(\d+)\.tsv',_f).group(1)
    if _n not in FAM: continue
    for _line in open(_f).read().splitlines()[1:]:
        _j=_line.split('\t')[0]
        if _j and _j not in job2fam: job2fam[_j]=FAM[_n]
def sha(p): return hashlib.sha256(open(p,'rb').read()).hexdigest()

def finished_ids():
    ids=set()
    for f in glob.glob(str(FACES/'_status/W*.tsv')):
        for line in open(f).read().splitlines()[1:]:
            if line.strip(): ids.add(line.split('\t')[0])
    return ids

done_status=finished_ids()
rows=[]; state={}
if (OUT/'_state.json').exists(): state=json.load(open(OUT/'_state.json'))
for d in sorted(FACES.iterdir()):
    if not d.is_dir() or d.name.startswith('_'): continue
    fj=d/'face.json'
    if not fj.exists() or not (d/'proof.jpg').exists(): continue
    rec=json.load(open(fj)); jid=rec.get('job_id') or d.name.replace('__','/',1)
    if rec.get('status')!='ready': continue
    srcs=sorted(d.glob('face*.png'))+([d/'mark.png'] if (d/'mark.png').exists() else [])
    key=';'.join(f'{p.name}:{sha(p)}' for p in srcs)
    od=OUT/d.name
    if state.get(d.name)!=key or not od.exists():
        od.mkdir(parents=True,exist_ok=True)
        t=Q.get(jid,{})
        mp=t.get('masters',[{}])[0].get('prompt') if t else None
        try: ttl=' '.join(json.load(open(d/'type.json')).get('text') or [])
        except Exception: ttl=''
        title=(ttl or t.get('title') or d.name).strip()
        for p in srcs:
            kind='logo' if p.stem=='mark' else 'face'
            cmd=[PY,TOOL,str(p),'--kind',kind,'--out',str(od),'--name',p.stem,'--status','ready','--title',title]
            if kind=='logo':
                cmd+=['--brief',f"Brand mark for {title} ({jid}), cut from the approved master {rec.get('master')} at {str(rec.get('master_commit'))[:7]}. Placement is Astra's call."]
                if mp and (SRC/mp).exists(): cmd+=['--prompt-file',str(SRC/mp)]
            r=subprocess.run(cmd,capture_output=True,text=True)
            if r.returncode: print('FAIL',jid,p.name,r.stderr[-400:]); continue
            gj=od/(p.stem+'.json'); g=json.load(open(gj))
            prov=json.load(open(d/(p.stem+'.json'))) if (d/(p.stem+'.json')).exists() else {}
            g.update({'job_id':jid,'family':job2fam.get(jid),'status':'ready','wired':False,
                      'upstream':{'face_file':str(p.relative_to(REPO)),'face_provenance':str((d/(p.stem+'.json')).relative_to(REPO)),
                                  'master':rec.get('master'),'master_commit':rec.get('master_commit'),'master_sha256':rec.get('master_sha256'),
                                  'master_px':rec.get('master_px'),'quad':prov.get('quad')},
                      'placement':rec.get('placement')})
            g.pop('note',None)
            json.dump(g,open(gj,'w'),indent=2,ensure_ascii=False)
        state[d.name]=key
    for gj in od.glob('*.json'):
        g=json.load(open(gj))
        if g.get('family')!=job2fam.get(jid): g['family']=job2fam.get(jid); json.dump(g,open(gj,'w'),indent=2,ensure_ascii=False)
    # summary row
    outs=[];byt=0;gpu=0
    for gj in sorted(od.glob('*.json')):
        g=json.load(open(gj))
        for o in g.get('outputs',[]):
            outs.append(o['file']); byt+=o['bytes']
            if o['file']==g['name']+'.webp': gpu+=o['gpu_bytes_rgba8_mips']
    rows.append(dict(job=jid,dir=d.name,family=job2fam.get(jid,'?'),outputs=outs,bytes=byt,gpu=gpu,
                     faces=[p.stem for p in srcs if p.stem!='mark'],logo=(d/'mark.png').exists(),in_status=jid in done_status))
json.dump(state,open(OUT/'_state.json','w'),indent=1)

# sheets per family: every face/face-N of ready jobs (from our face pngs, which carry the aspect)
sheets={}
(OUT/'_sheets').mkdir(parents=True,exist_ok=True)
for fam in sorted(set(FAM.values())):
    items=[(r['job'],r['dir'],f) for r in rows if r['family']==fam for f in r['faces']]
    if not items: continue
    items=items[:64]
    paths=[str(FACES/dd/(f+'.png')) for _,dd,f in items]
    k=hashlib.sha256('|'.join(paths+[sha(p) for p in paths]).encode()).hexdigest()
    if state.get('_sheet_'+fam)!=k or not (OUT/'_sheets'/(fam+'.webp')).exists():
        r=subprocess.run([PY,TOOL,'--sheet',*paths,'--out',str(OUT/'_sheets'),'--name',fam,'--status','ready'],capture_output=True,text=True)
        if r.returncode: print('SHEET FAIL',fam,r.stderr[-400:]); continue
        sj=OUT/'_sheets'/(fam+'.json'); s=json.load(open(sj))
        for c,(jid,dd,f) in zip(s['cells'],items):
            c['job_id']=jid; c['face']=f; c['game_derivative_dir']=str((OUT/dd).relative_to(REPO))
            fr=json.load(open(FACES/dd/(f+'.json'))) if (FACES/dd/(f+'.json')).exists() else {}
            c['master']=fr.get('master'); c['master_commit']=fr.get('master_commit'); c['master_sha256']=fr.get('master_sha256')
        s.update({'family':fam,'wired':False,'status':'ready'}); s.pop('note',None)
        json.dump(s,open(sj,'w'),indent=2,ensure_ascii=False)
        state['_sheet_'+fam]=k
    s=json.load(open(OUT/'_sheets'/(fam+'.json')))
    sheets[fam]=dict(cells=len(s['cells']),bytes=sum(o['bytes'] for o in s['outputs'] if o['file'].endswith('.webp')),
                     gpu=[o for o in s['outputs'] if o['file'].endswith('.webp')][0]['gpu_bytes_rgba8_mips'])
json.dump(state,open(OUT/'_state.json','w'),indent=1)

# README
MB=lambda b: f'{b/1048576:.1f}'
L=['# Game derivatives of extracted pack faces','',
 'Runtime textures made with `tools/game_derivative.py` from the approved-master faces in `derivatives/faces/`. They follow `derivatives/game/CONVENTIONS.md`: lossy WebP q92, sRGB, straight alpha with 16 px colour bleed for logos, power-of-two canvases, 1024 px drop-in plus `-512`, PNG fallback. **Not wired in** (`"wired": false`); Astra decides placement.','',
 '- `<job>/face*.webp`: `--kind face`, opaque, aspect kept, edge-extended to a power-of-two canvas. `content_px` in the JSON is the crop for `api.pack` / `api.art`.',
 '- `<job>/mark.webp` + `mark.txt`: `--kind logo`, in the `prints/logos` format. The `.txt` carries the master\'s generation prompt.',
 '- Every JSON points at our face file (`source`) and, through `upstream`, at the master path, commit and sha256. Status is `ready` because the sources are approved masters.',
 '- `_sheets/<family>.webp`: 1536 px, 8 × 8 cells of 192 px on the sheet cream, row-major; `<family>.json` maps each cell to its job, face and master. The crop is `[192*(i%8)+4, 192*floor(i/8)+4, 184, 184]`; restore the aspect from `source_aspect_w_over_h`.',
 '- GPU MB = RGBA8 with the full mip chain for the 1024 px drop-ins (the loader shrinks individual images to 512 px by default, about a quarter of that). Bytes = all files on disk for the job.',
 '- Only jobs whose `face.json` says `ready` are included, so partial jobs (for example the unboxed Veyr Scout) are left out. `_state.json` records source hashes, so re-runs only redo jobs whose faces changed.','',
 '## Sheets','','| Family | Cells | WebP bytes | GPU MB (1536²) |','|---|---|---|---|']
for f,s in sheets.items(): L.append(f'| [{f}](_sheets/{f}.webp) | {s["cells"]} | {s["bytes"]:,} | {MB(s["gpu"])} |')
L+=['','## Jobs','','| Job | Family | Outputs | Bytes | GPU MB |','|---|---|---|---|---|']
for r in sorted(rows,key=lambda r:(r['family'],r['job'])):
    names=sorted({re.sub(r'(-512)?\.(webp|png|txt)$','',o) for o in r['outputs']})
    L.append(f"| [{r['job']}]({r['dir']}/) | {r['family']} | {', '.join(names)} (webp, -512, png{', txt' if r['logo'] else ''}) | {r['bytes']:,} | {MB(r['gpu'])} |")
L+=['',f"{len(rows)} jobs, {sum(r['bytes'] for r in rows):,} bytes, {MB(sum(r['gpu'] for r in rows))} GPU MB at 1024 px.",'']
(OUT/'README.md').write_text('\n'.join(L))
# status
S=['job_id\tstatus\toutputs\tface_px\tnote']
for r in sorted(rows,key=lambda r:r['job']):
    S.append(f"{r['job']}\tready\t{len(r['outputs'])} files in derivatives/game/faces/{r['dir']}/\t-\tfamily {r['family']}; {MB(r['gpu'])} GPU MB; wired false")
for f,s in sheets.items(): S.append(f"_sheet/{f}\tready\t_sheets/{f}.webp,_sheets/{f}.json\t1536x1536\t{s['cells']} cells")
(FACES/'_status/W13.tsv').write_text('\n'.join(S)+'\n')
print(len(rows),'jobs;',{f:s['cells'] for f,s in sheets.items()})
