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
import sys, json, hashlib, subprocess, os
from pathlib import Path
import numpy as np, cv2
from PIL import Image, ImageDraw
VP = Path('/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/claude/vendor-production')
sys.path.insert(0, str(VP/'tools'))
import cutout as CU, lettering as LT
SRC = Path(_MASTERS)
COMMIT = '3fc7db071575e55bfbefeb4265289b87067fab58'
SCR = Path((_SCR + '/w5'))
Q = {t['id']: t for t in json.load(open(_QUEUE))['tasks']}
REFS = Path('/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/astra/packaging/references')

def sha(p): return hashlib.sha256(open(p,'rb').read()).hexdigest()
def relrepo(p):
    p=str(p)
    for root in (str(SRC)+'/', '/home/user/esper-elfy-bopis/'):
        if p.startswith(root): return p[len(root):]
    return p

def measure(q):
    q=np.float32(q)
    w=(np.linalg.norm(q[1]-q[0])+np.linalg.norm(q[2]-q[3]))/2
    h=(np.linalg.norm(q[3]-q[0])+np.linalg.norm(q[2]-q[1]))/2
    return int(round(w)), int(round(h))

def warp(img, quad, size=None, ext=(0,0,0,0)):
    w,h = size or measure(quad)
    l,t,r,b = [int(round(e*(w if i%2==0 else h))) for i,e in enumerate(ext)]
    dst=np.float32([[l,t],[l+w,t],[l+w,t+h],[l,t+h]])
    H=cv2.getPerspectiveTransform(np.float32(quad),dst)
    W,HH=w+l+r,h+t+b
    out=cv2.warpPerspective(img,H,(W,HH),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
    return out,H,(W,HH)

def poly_alpha(H, poly, size):
    pts=cv2.perspectiveTransform(np.float32(poly).reshape(-1,1,2),H).reshape(-1,2)
    m=np.zeros((size[1],size[0]),np.uint8)
    # supersample for AA
    s=4; big=np.zeros((size[1]*s,size[0]*s),np.uint8)
    cv2.fillPoly(big,[np.int32(pts*s)],255)
    return cv2.resize(big,size,interpolation=cv2.INTER_AREA)

def run_cutout(rgb_or_rgba_pil, rect=None, pad=0, tag='tmp', **kw):
    p=SCR/f'_{tag}.png'; rgb_or_rgba_pil.save(p)
    out,rep=CU.cutout(str(p),rect=rect,pad=pad,**kw)
    return out,rep

def record(path, job, master, extra):
    m=SRC/master
    with Image.open(m) as im: msz=list(im.size)
    with Image.open(path) as o: osz=list(o.size); alpha=o.mode=='RGBA'
    t=Q[job]
    rec={'job_id':job,'output':relrepo(path),'master':master,'master_commit':COMMIT,'master_sha256':sha(m),
         'master_size':msz,'output_size':osz,'alpha':alpha,
         'placement':{'board':t.get('board'),'note':t.get('note'),'title':t.get('title')},
         'status':'ready'}
    rec.update(extra)
    Path(path).with_suffix('.json').write_text(json.dumps(rec,indent=2,ensure_ascii=False)+'\n')

def bolt_lines(product, pfill='#ffffff', poutline='#1b2a5c', italic=False, pfont='Inter Display', pweight=800, ptrack=0.04):
    return [{'text':'BOLT CREW','font':'Inter Display','weight':900,'size':120,'tracking':0.01,'case':'upper',
             'fill':'#f6c612','outline':{'color':'#1f3fae','width':14}},
            {'text':product,'font':pfont,'weight':pweight,'italic':italic,'size':64,'tracking':ptrack,'case':'upper',
             'fill':pfill,'outline':{'color':poutline,'width':8}}]

def do_type(job, outdir, master, spec):
    spec=dict(spec); spec['name']='type'
    spec.setdefault('source',{})
    spec['source'].update({'board':Q[job].get('board'),'proposed_use':Q[job].get('title'),'master':master,'master_commit':COMMIT})
    sp=SCR/f'spec-{job.replace("/","__")}.json'; sp.write_text(json.dumps(spec,indent=2))
    LT.write(spec, sp, outdir, 'type', status='ready', params={'command':'build','from':'tools/lettering.py write()'})
    live=outdir/'type-live.svg'; live.rename(outdir/'type.svg')
    j=json.loads((outdir/'type-live.json').read_text()); j['output']=relrepo(outdir/'type.svg'); j['job_id']=job
    (outdir/'type.json').write_text(json.dumps(j,indent=2,ensure_ascii=False)+'\n'); (outdir/'type-live.json').unlink()
    j=json.loads((outdir/'type-outlined.json').read_text()); j['job_id']=job
    (outdir/'type-outlined.json').write_text(json.dumps(j,indent=2,ensure_ascii=False)+'\n')
    png=SCR/f'type-{job.replace("/","__")}.png'
    LT.render_png(outdir/'type-outlined.svg',220).save(png)
    return png

def neighbors(job):
    own=job.replace('/','__')
    c=sorted(p for p in (VP/'derivatives/faces').glob('*/face.png') if p.parent.name!=own and not p.parent.name.startswith(('toys__c-and-b','toys__bedrock','toys__romeos','toys__lift-load','toys__men-over','toys__recycling','toys__to-gt','gear__break-form','toys__clickle','toys__lk-auto','toys__mobile-mech','toys__noco')))
    return [str(p) for p in c[:3]]

def run(job, cfg):
    outdir=VP/'derivatives/faces'/job.replace('/','__'); outdir.mkdir(parents=True,exist_ok=True)
    master=cfg['master']; img=cv2.imread(str(SRC/master))
    h0,w0=img.shape[:2]
    faces=[]
    for i,f in enumerate(cfg['faces']):
        name='face.png' if i==0 else f'face-{i+1}.png'
        quad=f.get('quad',[[0,0],[w0,0],[w0,h0],[0,h0]])
        wimg,H,size=warp(img,quad,f.get('size'),f.get('ext',(0,0,0,0)))
        rgb=Image.fromarray(cv2.cvtColor(wimg,cv2.COLOR_BGR2RGB))
        method=f'cv2.getPerspectiveTransform + warpPerspective (Lanczos), quad from visible face corners'
        rep=None
        if f.get('direct'):
            out,rep=CU.cutout(str(SRC/master),pad=0,**f.get('ckw',{}))
            method='no warp (object photographed straight on); tools/cutout.py cutout() on the master, which already carries a source alpha'
        elif f.get('mask')=='poly':
            a=poly_alpha(H,f['poly'],size); out=rgb.convert('RGBA'); out.putalpha(Image.fromarray(a))
            method+='; polygon die-cut mask (source coords, warped)'
        elif f.get('mask')=='cutout':
            out,rep=run_cutout(rgb,rect=f.get('rect'),pad=0,tag='f',**f.get('ckw',{}))
            method+=f"; tools/cutout.py cutout() rect={f.get('rect')} {f.get('ckw',{})}"
        else:
            out=rgb.convert('RGBA'); method+='; full rectangle opaque'
        p=outdir/name; out.save(p,optimize=True); faces.append(p)
        ex={'crop_quad_TL_TR_BR_BL':quad,'extension_fraction_LTRB':list(f.get('ext',(0,0,0,0))),'method':method,'face':f.get('label','front panel')}
        if rep: ex['cutout_report']={k:rep[k] for k in ('mode','alpha_coverage_pct','fringe_score','halo_ratio','confidence','bbox')}
        record(p,job,master,ex)
    # mark
    mk=cfg['mark']; x,y,w,h=mk['box']; m=mk.get('margin',24)
    src = cv2.cvtColor(img,cv2.COLOR_BGR2RGB)
    X0,Y0=max(0,x-m),max(0,y-m); X1,Y1=min(w0,x+w+m),min(h0,y+h+m)
    crop=Image.fromarray(src[Y0:Y1,X0:X1])
    if mk.get('method','grabcut')=='grabcut':
        out,rep=run_cutout(crop,rect=[x-X0,y-Y0,w,h],pad=8,tag='m',**mk.get('ckw',{}))
        meth=f"tools/cutout.py cutout() grabcut, rect={[x,y,w,h]} on source crop {[X0,Y0,X1,Y1]}"
    elif mk['method']=='poly':
        a=np.zeros((h0*4,w0*4),np.uint8); cv2.fillPoly(a,[np.int32(np.float32(mk['poly'])*4)],255)
        a=cv2.resize(a,(w0,h0),interpolation=cv2.INTER_AREA)[Y0:Y1,X0:X1]
        ys,xs=np.where(a>8); pad=8
        bx0,by0,bx1,by1=max(0,xs.min()-pad),max(0,ys.min()-pad),min(a.shape[1],xs.max()+pad+1),min(a.shape[0],ys.max()+pad+1)
        out=Image.fromarray(np.dstack([np.array(crop),a])[by0:by1,bx0:bx1]); rep=None
        meth=f"hand-traced polygon mask in source pixels: {mk['poly']}"
    elif mk['method']=='cobalt':
        from cobalt import cobalt_mask
        a=cobalt_mask(np.array(crop),**mk.get('ckw',{}))
        for cx0,cy0,cx1,cy1 in mk.get('clip',[]):
            a[max(0,cy0-Y0):max(0,cy1-Y0),max(0,cx0-X0):max(0,cx1-X0)]=0
        ys,xs=np.where(a>8); pad=8
        bx0,by0,bx1,by1=max(0,xs.min()-pad),max(0,ys.min()-pad),min(a.shape[1],xs.max()+pad+1),min(a.shape[0],ys.max()+pad+1)
        out=Image.fromarray(np.dstack([np.array(crop),a])[by0:by1,bx0:bx1]); rep=None
        meth=f"filled outer contour of the cobalt logo outline (HSV key, scratch helper cobalt.py) on source crop {[X0,Y0,X1,Y1]}, params {mk.get('ckw',{})}, clipped boxes {mk.get('clip',[])}"
    else:
        out=crop.convert('RGBA'); rep=None; meth='rectangular crop'
    mp=outdir/'mark.png'; out.save(mp,optimize=True)
    ex={'crop_box_xywh':[x,y,w,h],'method':meth,'face':mk.get('label','brand mark')}
    if rep: ex['cutout_report']={k:rep[k] for k in ('mode','alpha_coverage_pct','fringe_score','halo_ratio','confidence')}
    record(mp,job,master,ex)
    tpng=do_type(job,outdir,master,cfg['type'])
    nb=cfg.get('neighbors') or neighbors(job)
    subprocess.run([sys.executable,str(VP/'tools/face_proof.py'),'--job',job,'--master',str(SRC/master),'--face',str(faces[0]),
                    '--mark',str(mp),'--type',str(tpng),'--neighbors',*nb,'--out',str(outdir/'proof.jpg')],check=True)
    record(outdir/'proof.jpg',job,master,{'method':'tools/face_proof.py','neighbors':[relrepo(n) for n in nb]})
    return [str(p.relative_to(outdir)) for p in sorted(outdir.iterdir())], [Image.open(f).size for f in faces]
