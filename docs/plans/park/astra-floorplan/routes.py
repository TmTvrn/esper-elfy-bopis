"""Independent planar routing. Department edges are thresholds, not wall geometry."""
import numpy as np
import shapely
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
from plan import *
import json, math

closed=B(-21,-15,38,46)
# Walkable public commons. Model pads as hard limits, even those open on all sides.
def commons(l):
    return public[l].difference(union([eye,*rooms[l].values(),*cores[l].values()]))
class Grid:
    def __init__(self,space,r=.9):
        self.space=space
        x,z,X,Z=space.bounds
        xs,zs=np.meshgrid(np.arange(x,X+.01,.25),np.arange(z,Z+.01,.25))
        mask=shapely.contains_xy(space.buffer(-r-.03),xs,zs)
        self.xy=np.stack([xs[mask],zs[mask]],axis=1)
        ids=np.full(mask.shape,-1);ids[mask]=np.arange(len(self.xy))
        edges=[]
        for d,e in ((1,0),(0,1),(1,1),(1,-1)):
            twin=np.roll(ids,(d,e),(0,1))
            ok=mask&(twin>=0)
            edges.append(np.array([ids[ok],twin[ok],np.full(ok.sum(),math.hypot(d,e)/4)]))
        a,b,c=np.hstack(edges)
        self.graph=csr_matrix((c,(a,b)),shape=(len(self.xy),)*2)
        self.cache={}
    def idx(self,pt):
        k=np.sum((self.xy-pt)**2,axis=1).argmin()
        if math.dist(self.xy[k],pt)>.5: raise ValueError((pt,self.xy[k]))
        return k
    def tree(self,pt):
        start=self.idx(pt)
        if start not in self.cache:
            self.cache[start]=dijkstra(self.graph,indices=start,directed=False,return_predecessors=True)
        return self.cache[start]
    def run(self,a,b):
        costs,prev=self.tree(a);i=self.idx(b)
        if not np.isfinite(costs[i]):raise ValueError(('unreachable',a,b))
        trace=[]
        while i!=-9999:
            trace.append(self.xy[i]);i=prev[i]
        path=LineString(trace[::-1]).simplify(.001)
        assert self.space.covers(path.buffer(.9)),(a,b)
        return path

def paths():
    G={l:Grid(commons(l)) for l in (0,1,2)}
    G[3]=Grid(commons(1).difference(closed))
    G[-1]=Grid(slabs[-1].difference(union([*cores[-1].values(),*rooms[-1].values(),B(-48,-38.8,14,16),B(-36.2,-30,14,16)])))
    W,E,N=(-19.5,24.5),(19.5,24.5),(0,44.25)
    t=(-11,14.5);h=(-27,56);m=(24,20.5)
    G[4]=Grid(commons(0).difference(closed))
    specs={'rail_till':(0,(39,16),t),'w_till':(0,W,t),'n_till':(0,N,t),'e_till':(0,E,t),
           'grin_w':(1,h,W),'grin_n':(1,h,N),'show_e':(1,m,E),
           'entry_wc':(0,(0,1),(24,14)),'wc_e':(0,(24,14),E),'e_show':(1,E,m),
           'show_grin':(1,m,h),'entry_till':(0,(0,1),t),'express':(0,(0,1),(-5.5,6)),
           'stock_trunk':(-1,(-46,42),(-17.25,48.5)),'stock_floor':(0,(-17.25,54.75),(-23,70)),
           'pick_trunk':(-1,(-46,42),(18.5,48.5)),'pick_floor':(2,(21.5,51.5),(20,46)),
           'upper':(2,W,(0,52.5)),'home':(2,(0,52.5),E),
           'grin_train':(1,h,(0,79)),
           'rail_lift':(0,(39,16),E),'goo':(0,(0,1),(-20,35))}
    for k in ['grin_w','grin_n','show_grin','w_till']:
        l,a,b=specs[k];specs[k+'_closed']=(l+2 if l==1 else 4,a,b)
    out={}
    for k,(l,a,b) in specs.items():
        try: out[k]=(1 if l==3 else 0 if l==4 else l,G[l].run(a,b))
        except ValueError as e:print(k,e)
    assert len(out)==len(specs)
    return G,out
if __name__=='__main__':
    G,P=paths()
    print({k:round(v.length,1) for k,(_,v) in P.items()})

# Horizontal legs from dispatch and inspection to the west face of FL-OPS.
# The spine is staff-only. No trolley can shortcut across a public pad.
ops_paths={
   'dispatch':[(-58,23),(-58,28),(-56.5,28),(-56.5,39),(-46,39),(-46,42)],
   'receiving':[(-52,58),(-52,39),(-46,39),(-46,42)],
   'handoff':[(-58,23),(-61,23),(-61,10.5),(-70,10.5),(-73,10.5)]}
def distances(P):
    d={key:round(g.length,2) for key,(_,g) in P.items()}
    d.update({k:LineString(v).length for k,v in ops_paths.items()})
    d['runner']=round(d['dispatch']+d['pick_trunk']+d['pick_floor'],2)
    d['stocker']=round(d['receiving']+d['stock_trunk']+d['stock_floor'],2)
    (HERE/'routes.json').write_text(json.dumps(d,indent=2)+'\n')
    return d

if __name__=='__main__':distances(P)

def exits(G,write=True):
    """Threshold to designated stair approach via common paths. Include final 1.25m."""
    records=[]
    for l in (0,1,2):
        g=G[l]
        sources=[(k,o) for k,o in stairs.items() if k in cores[l]]
        if l==0:sources.extend([('P0',(0,1.25)),('EAST',(38.75,16)),('NORTH',(16.5,80.75))])
        depots=[(k,o) for k,o in freight.items() if k in cores[l]]
        for k,v in doors[l].items():
            def ranked(ls):
                out=[]
                for j,u in ls:
                    try:line=g.run(u,v)
                    except ValueError:continue
                    out.append((round(line.length,2),j,line))
                return sorted(out)
            opts=ranked(sources)
            loads=ranked(depots)
            assert len(opts)>=2 and len(loads)>0,(l,k,v)
            d,t,q=opts[0]
            a,b,c,e=rooms[l][k].bounds
            reserve=max(abs(X-v[0])+abs(Z-v[1]) for X in (a,c) for Z in (b,e))
            records.append((l,k,*v,t,round(d+1.25,2),opts[1][1],round(opts[1][0]+1.25,2),
                            round(reserve+d+1.25,2),loads[0][1],loads[0][0],q,loads[0][2]))
    if write:
        with (HERE/'access.tsv').open('w') as f:
            print('level','zone','x','z','exit','approach_m','alternative','alternative_m','rectilinear_screen_m','freight','push_m',sep='\t',file=f)
            for row in records:print(*row[:-2],sep='\t',file=f)
    return records
