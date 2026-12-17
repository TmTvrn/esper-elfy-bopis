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
import cv2, numpy as np, json, hashlib, subprocess, shutil, glob, os, io, sys
from pathlib import Path
from PIL import Image
REPO=Path('/home/user/esper-elfy-bopis')
VP=REPO/'art-source/shelf-atlas/display-lab/studies/claude/vendor-production'
SRC=Path(_MASTERS)
PY=_sys.executable
COMMIT='3fc7db071575e55bfbefeb4265289b87067fab58'
Q=json.load(open(_QUEUE))
TASKS={t['id']:t for t in Q['tasks']}
def sha(p): return hashlib.sha256(open(p,'rb').read()).hexdigest()

class Job:
    def __init__(s, jid):
        s.id=jid; s.t=TASKS[jid]; s.mrel=s.t['masters'][0]['image']; s.mpath=SRC/s.mrel
        s.out=VP/'derivatives/faces'/jid.replace('/','__'); s.out.mkdir(parents=True,exist_ok=True)
        s.img=cv2.imread(str(s.mpath), cv2.IMREAD_COLOR); s.H,s.W=s.img.shape[:2]
        s.msha=sha(s.mpath); s.outputs=[]
    def base(s):
        return {'job_id':s.id,'title':s.t['title'],'master':s.mrel,'master_commit':COMMIT,'master_sha256':s.msha,
                'master_px':[s.W,s.H],'master_prompt':s.t['masters'][0]['prompt'],
                'placement':{'board':s.t.get('board'),'note':s.t.get('note'),'stage':s.t.get('stage')},'status':'ready',
                'worker':'W4'}
    def prov(s, name, **kw):
        rec=s.base(); rec['output']=str((s.out/name).relative_to(REPO)); rec.update(kw)
        p=s.out/name
        if p.suffix=='.png':
            im=Image.open(p); rec['output_px']=list(im.size); rec['alpha']=im.mode=='RGBA'
        (s.out/(p.stem+'.json')).write_text(json.dumps(rec,indent=2,ensure_ascii=False)+'\n')
        s.outputs.append(name)
    def warp(s, quad, w=None, h=None):
        q=np.float32(quad)
        if w is None:
            top=np.linalg.norm(q[1]-q[0]); bot=np.linalg.norm(q[2]-q[3]); l=np.linalg.norm(q[3]-q[0]); r=np.linalg.norm(q[2]-q[1])
            w=int(round(max(top,bot))); h=int(round(max(l,r)))
        M=cv2.getPerspectiveTransform(q, np.float32([[0,0],[w,0],[w,h],[0,h]]))
        o=cv2.warpPerspective(s.img,M,(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        rgba=cv2.cvtColor(o,cv2.COLOR_BGR2RGBA); return Image.fromarray(rgba), [list(map(float,p)) for p in quad]
    def save(s, im, name, **kw):
        im.save(s.out/name); s.prov(name, **kw)
    def cutout(s, src_im, name, args, **kw):
        tmp=s.out/'_tmp_in.png'; src_im.save(tmp)
        rep=s.out/'_tmp_rep.json'
        r=subprocess.run([PY,str(VP/'tools/cutout.py'),str(tmp),str(s.out/name),'--report',str(rep)]+args,capture_output=True,text=True)
        print(r.stdout[-400:],r.stderr[-800:])
        report=json.load(open(rep)); tmp.unlink(); rep.unlink()
        for k in ('input','input_sha256'): report.pop(k,None)
        s.prov(name, method='tools/cutout.py '+' '.join(args), cutout_report=report, **kw)
    def type(s, spec):
        spec=dict(spec); spec['name']='type'
        sp=s.out/'_type_spec.json'; sp.write_text(json.dumps(spec,indent=2))
        tmpd=Path((_SCR + '/w4/let_')+s.id.replace('/','__'))
        shutil.rmtree(tmpd,ignore_errors=True)
        r=subprocess.run([PY,str(VP/'tools/lettering.py'),'build',str(sp),'--out',str(tmpd)],capture_output=True,text=True)
        print(r.stdout[-300:],r.stderr[-1500:])
        shutil.copy(tmpd/'type-live.svg', s.out/'type.svg'); shutil.copy(tmpd/'type-outlined.svg', s.out/'type-outlined.svg')
        for fl,name in (('live','type.svg'),('outlined','type-outlined.svg')):
            lrec=json.load(open(tmpd/f'type-{fl}.json'))
            s.prov(name, method='tools/lettering.py build', svg_size=lrec['output_size'], fonts=lrec['fonts'], text=lrec['text'],
                   lettering_spec=spec)
        sp.unlink()
        import cairosvg
        png=cairosvg.svg2png(url=str(s.out/'type-outlined.svg'),output_height=300)
        p=(_SCR + '/w4/type_')+s.id.replace('/','__')+'.png'; open(p,'wb').write(png); s.typepng=p
    def proof(s):
        neigh=[p for p in sorted(glob.glob(str(VP/'derivatives/faces/*/face.png'))) if Path(p).parent!=s.out and 'tumbletub' not in p]
        own=('blue-basin','blueberry','three-aces','sunclub','tumbletub','fuzion','night-owl')
        other=[p for p in neigh if not any(o in p for o in own)]
        def ok(p):
            try:
                im=Image.open(p); im.load(); return im.size[0]>20
            except Exception: return False
        other=[p for p in other if ok(p)]; neigh=[p for p in neigh if ok(p)]
        pick=(other or neigh)[:4]
        if len(pick)<2:
            R=REPO/'art-source/shelf-atlas/display-lab/studies/astra/packaging/references'
            pick=[str(R/'bloom-tonic/bloom-tonic-pack.png'), str(R/'black-lagoon')]
            pick=[str(R/'bloom-tonic/bloom-tonic-pack.png')]+sorted(glob.glob(str(R/'black-lagoon/*.png')))[:1]
        args=[PY,str(VP/'tools/face_proof.py'),'--job',s.id,'--master',str(s.mpath),'--face',str(s.out/'face.png'),
              '--neighbors',*pick,'--out',str(s.out/'proof.jpg')]
        if (s.out/'mark.png').exists(): args+=['--mark',str(s.out/'mark.png')]
        if hasattr(s,'typepng'): args+=['--type',s.typepng]
        r=subprocess.run(args,capture_output=True,text=True); print(r.stdout,r.stderr[-500:])
        s.prov('proof.jpg', method='tools/face_proof.py', neighbors=[str(Path(p).relative_to(REPO)) if p.startswith(str(REPO)) else p for p in pick])

def lightkey(im, bg=None, fg_l=None, extra_sat=True):
    """Light (and saturated) artwork on a dark ground: one-sided alpha from lightness above the ground,
    so darker-than-ground shadow rims become transparent. Colour unmixed against the ground."""
    a=np.asarray(im.convert('RGB')).astype(float)
    if bg is None:
        ring=np.concatenate([a[:3].reshape(-1,3),a[-3:].reshape(-1,3),a[:,:3].reshape(-1,3),a[:,-3:].reshape(-1,3)])
        bg=np.median(ring,0)
    d=np.linalg.norm(a-bg,axis=2)
    L=a.mean(2); Lb=bg.mean()
    if fg_l is None: fg_l=np.percentile(L,99)
    al=np.clip((L-Lb-8)/(fg_l-Lb-8),0,1)
    if extra_sat:
        s=a.max(2)-a.min(2); sb=bg.max()-bg.min()
        al=np.maximum(al,np.clip((d-40)/60,0,1)*(np.abs(a[...,0]-a[...,2])>abs(bg[0]-bg[2])+30))
    al3=np.maximum(al,1e-3)[...,None]
    col=np.clip(bg+(a-bg)/al3,0,255)
    col=np.where(al[...,None]>0.05,col,a)
    out=np.dstack([col,al*255]).astype(np.uint8)
    o=Image.fromarray(out,'RGBA'); bb=o.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox()
    if bb: o=o.crop((max(0,bb[0]-6),max(0,bb[1]-6),min(o.width,bb[2]+6),min(o.height,bb[3]+6)))
    return o, [float(x) for x in bg]

def rimfill(im, thr=160, close=5, feather=1.2, erode=0):
    """Badge with a light outer rim on a busy/similar ground: bright pixels -> close -> fill enclosed holes -> largest blob."""
    a=np.asarray(im.convert('RGB')); L=a.mean(2)
    m=(L>thr).astype(np.uint8)*255
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((close,close),np.uint8))
    h,w=m.shape; ff=m.copy(); mask=np.zeros((h+2,w+2),np.uint8)
    cv2.floodFill(ff,mask,(0,0),255); filled=m|cv2.bitwise_not(ff)
    n,lab,st,_=cv2.connectedComponentsWithStats(filled)
    k=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); f=(lab==k).astype(np.uint8)*255
    if erode: f=cv2.erode(f,np.ones((erode,erode),np.uint8))
    f=cv2.GaussianBlur(f,(0,0),feather)
    o=Image.fromarray(np.dstack([a,f]),'RGBA'); bb=Image.fromarray(f).point(lambda v:255 if v>8 else 0).getbbox()
    return o.crop((max(0,bb[0]-4),max(0,bb[1]-4),min(w,bb[2]+4),min(h,bb[3]+4)))

def polycut(img_bgr, poly, inner=6, outer=8, iters=5, feather=1.0, clip_y=None):
    """Hand-traced outline refined by GrabCut (inside eroded = sure fg, ring = probable, beyond = sure bg)."""
    h,w=img_bgr.shape[:2]; pm=np.zeros((h,w),np.uint8); cv2.fillPoly(pm,[np.int32(poly)],255)
    gm=np.full((h,w),cv2.GC_BGD,np.uint8)
    gm[cv2.dilate(pm,np.ones((2*outer+1,)*2,np.uint8))>0]=cv2.GC_PR_BGD
    gm[pm>0]=cv2.GC_PR_FGD
    gm[cv2.erode(pm,np.ones((2*inner+1,)*2,np.uint8))>0]=cv2.GC_FGD
    bg=np.zeros((1,65),np.float64); fg=np.zeros((1,65),np.float64)
    cv2.grabCut(img_bgr,gm,None,bg,fg,iters,cv2.GC_INIT_WITH_MASK)
    a=np.where((gm==cv2.GC_FGD)|(gm==cv2.GC_PR_FGD),255,0).astype(np.uint8)
    a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(a); k=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); a=((lab==k)*255).astype(np.uint8)
    ff=a.copy(); mk=np.zeros((h+2,w+2),np.uint8); cv2.floodFill(ff,mk,(0,0),255); a=a|cv2.bitwise_not(ff)
    if clip_y: a[clip_y:]=0
    a=cv2.GaussianBlur(a,(0,0),feather)
    rgb=cv2.cvtColor(img_bgr,cv2.COLOR_BGR2RGB)
    o=Image.fromarray(np.dstack([rgb,a]),'RGBA'); x,y,bw,bh=cv2.boundingRect((a>8).astype(np.uint8))
    return o.crop((max(0,x-6),max(0,y-6),min(w,x+bw+6),min(h,y+bh+6))), [max(0,x-6),max(0,y-6)]
