import sys, json, os, hashlib, cairosvg
from PIL import Image
REPO=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), *['..'] * 9)); VP='art-source/shelf-atlas/display-lab/studies/claude/vendor-production'
for job in sys.argv[1:]:
    d=f'{REPO}/{VP}/derivatives/faces/{job.replace("/","__")}'
    p=f'{d}/mark-small.png'
    cairosvg.svg2png(url=f'{d}/type-outlined.svg', write_to=p, output_height=192)
    fj=json.load(open(f'{d}/face.json'))
    rec={k:fj[k] for k in ('job_id','master','master_path','master_commit','master_branch','master_sha256','master_size','placement')}
    rec.update(output=f'{VP}/derivatives/faces/{job.replace("/","__")}/mark-small.png', output_size=list(Image.open(p).size), alpha=True,
               method='type-outlined.svg rendered at 192 px high (cairosvg): small-label lockup for one facing, because the name on the face is too small to read at 96 px',
               source=f'{VP}/derivatives/faces/{job.replace("/","__")}/type-outlined.svg', status='ready', worker='N7-A', tool=f'{VP}/tools/workers/n7-a/small.py')
    json.dump(rec,open(p[:-4]+'.json','w'),indent=2)
    print(job, Image.open(p).size)
