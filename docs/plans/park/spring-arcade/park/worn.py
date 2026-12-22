"""Where the floor is worn. Guests and crew walk from every way in to every counter, shelf, seat and doorway by the
easiest path, each with small whims of their own; the paths are counted and saved as one small picture that the floor
shader reads (park/worn.mjs). Run again after the plan changes:  python3 plan.py && python3 park/worn.py
Picture: three columns (feet, scuffs, dust along the edges) by four floors (Underway, 0, 1, 2), four pixels to the metre."""
import sys,json
from pathlib import Path
HERE=Path(__file__).resolve().parent.parent;sys.path.insert(0,str(HERE));sys.dont_write_bytecode=True
import numpy as np,shapely
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter as blur
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
from shapely.geometry import box
from shapely.ops import unary_union
import verify as V

X0,X1,Z0,Z1,PX=-72,42,-2,90,4
W,H=(X1-X0)*PX,(Z1-Z0)*PX
xs,zs=np.meshgrid(X0+(np.arange(W)+.5)/PX,Z0+(np.arange(H)+.5)/PX)
P=json.loads((HERE/'layout.json').read_text());rng=np.random.default_rng(4471)

def cells(l):
    """Free floor, and every place somebody has a reason to stand, with how often."""
    levels=[l,'G'] if l=='0' else [l]
    free=np.zeros((H,W),bool);goals=[]
    for v in levels:
        slab=V.plate(v)
        if v=='0':slab=slab.difference(V.spring).difference(V.plate('G'))
        solid=[V.B(s['b']) for s in V.solids if s['l']==v and s['solid']]+[g for g in (V.foot(p) for p in V.props if p[1]==v) if g]
        free|=shapely.contains_xy(slab.difference(unary_union(solid)).buffer(-.12),xs,zs)
        for k,(x,z,w) in V.exits[v].items():goals.append((x,z,9))
        for g in P['gates']:
            if g['level']==v:goals.append((g['x'],g['z'],5))
        for s in V.solids:
            if s['l']!=v or not s['solid']:continue
            x,z,w,d=s['b'];n=dict(counter=6,till=6,table=2,run=2.4,pantry=1.4).get(s['k'],.7)
            for q in ((x+w/2,z-.7),(x+w/2,z+d+.7),(x-.7,z+d/2),(x+w+.7,z+d/2)):goals.append((*q,n/2))
        for p in V.props:
            if p[1]==v and p[0].rsplit('_',1)[0] in ('bench','perch','water','map','bin','bin1','safety'):goals.append((p[2]+.9*np.sin(p[4]),p[3]-.9*np.cos(p[4]),1))
        for j in P['jobs']:
            if j['level']==v:goals.append((j['x'],j['z'],1.5))
    return free,goals

def feet(free,goals,trips=26):
    ids=np.full(free.shape,-1);ids[free]=np.arange(free.sum());n=free.sum();near=edt(free)/PX
    pts=np.argwhere(free);want=np.zeros(n);starts=[]
    for x,z,w in goals:
        i,j=int((z-Z0)*PX),int((x-X0)*PX)
        if not(0<=i<H and 0<=j<W):continue
        k=ids[i,j]
        if k<0:
            a=free[max(0,i-4):i+5,max(0,j-4):j+5]
            if not a.any():continue
            u=np.argwhere(a)[0];k=ids[max(0,i-4)+u[0],max(0,j-4)+u[1]]
        want[k]+=w;starts.append((k,w))
    if not starts:return np.zeros(free.shape)
    ks,ws=np.array([s[0] for s in starts]),np.array([s[1] for s in starts]);total=np.zeros(n)
    big=np.argsort(-ws)[:14];pick=np.concatenate([big,rng.choice(len(ks),trips,p=ws/ws.sum())])
    for s in pick:
        whim=blur(rng.standard_normal(free.shape),6);whim/=whim.std()
        cost=np.exp(.16*whim)*(1+2.6*np.exp(-near/.38));cost=cost[free]
        A,B,C=[],[],[]
        for a,b in ((0,1),(1,0),(1,1),(1,-1),(1,2),(2,1),(1,-2),(2,-1)):
            twin=np.full(free.shape,-1);i0,j0=a,b
            sl=ids[i0:, max(j0,0):W+min(j0,0)];dst=ids[:H-i0, max(-j0,0):W-max(j0,0)]
            yes=(sl>=0)&(dst>=0);u,v=dst[yes],sl[yes];A.append(u);B.append(v);C.append(np.hypot(a,b)*(cost[u]+cost[v])/2)
        d,pre=dijkstra(csr_matrix((np.hstack(C),(np.hstack(A),np.hstack(B))),shape=(n,n)),directed=False,indices=ks[s],return_predecessors=True)
        flow=want*rng.uniform(.4,1.6,n)*np.isfinite(d)
        for k in np.argsort(-np.where(np.isfinite(d),d,-1)):
            if pre[k]>=0:flow[pre[k]]+=flow[k]
        total+=flow*ws[s]/ws.sum()
    out=np.zeros(free.shape);out[free]=total
    return out

col=[]
for l in 'B012':
    free,goals=cells(l);f=feet(free,goals)
    lane=blur(f,1.1*PX/4)*.5+blur(f,2.2)*1.5+blur(f,4.2)*2                     # a lane is about 1.5 m wide with soft sides
    busy=np.percentile(lane[free],96);lane=np.clip(lane/busy,0,1)**.62*free
    scuff=np.zeros(free.shape)
    for x,z,w in goals:
        if w>=1.2 or w==9:
            r=np.hypot(xs-x,zs-z);scuff=np.maximum(scuff,np.clip(w/6,.25,1)*np.exp(-(r/.75)**2))
    near=edt(free)/PX;dust=np.exp(-near/.3)*free*(1-.85*lane)
    col.append(np.hstack([blur(lane,.6),scuff*free,dust]))
    print(l,int(free.sum()),'cells',len(goals),'places, worn',round(float((lane[free]>.4).mean()),2))
im=Image.fromarray((np.clip(np.vstack(col),0,1)*255).astype('uint8'),'L');im.save(HERE/'park/worn.webp',quality=82,method=6)
print(im.size,(HERE/'park/worn.webp').stat().st_size)
