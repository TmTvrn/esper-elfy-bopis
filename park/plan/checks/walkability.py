"""Writes the plan and checks that the park can be walked: python3 -B -m plan.checks.walkability [--strict]
Every room is reached from two exits by a body a metre wide; the distances go to docs/reports/access.tsv."""
import sys
from math import hypot
import numpy as np
import shapely
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
from shapely.geometry import box
from shapely.ops import unary_union
from .. import railway
from ..build_layout import lay_out_park
from ..layout_kit import write
from ..modelled_rooms import LEVEL_HEIGHT, exits, floor_slab, rooms, spring
from ..paths import DOCS
from ..shapes import box_shape
from .back_of_house import check_back_of_house
from .collisions import check_collisions
from .floors import obstacles_on
from .small_things import check_small_things

def walk_level(l,crew=False):
    # Do not allow through paths across the public / back-of-house boundary.
    space=floor_slab(l)
    if l in '01':space=space.intersection(box(-70,0,-40,84) if crew else box(-40,0,40,84))
    if l=='0':space=space.difference(spring)
    obstacles=obstacles_on(l)
    floor=space.difference(unary_union(obstacles))
    # Every 25 cm on a clear floor, including corners, a 1.0 m diameter body.
    x,z,X,Z=floor.bounds
    xs,zs=np.meshgrid(np.arange(x,X+.01,.25),np.arange(z,Z+.01,.25))
    ok=shapely.contains_xy(floor.buffer(-.50),xs,zs)
    pts=np.stack([xs[ok],zs[ok]],axis=1)
    ids=np.full(ok.shape,-1);ids[ok]=np.arange(len(pts))
    edges=[]
    for a,b in [(0,1),(1,0),(1,1),(-1,1)]:
        twin=np.roll(ids,(a,b),(0,1))
        yes=ok&(twin>=0)
        edges.append([ids[yes],twin[yes],np.full(yes.sum(),hypot(a,b)/4)])
    a,b,c=np.hstack(edges)
    targets=[(k,(x,z)) for k,(x,z,w) in exits[l].items() if (x < -40)==crew or l=='B']
    begin=[]
    for k,p in targets:
        v=np.linalg.norm(pts-p,axis=1)
        assert min(v)<.75,(l,k,min(v))
        begin.append(v.argmin())
    walks=dijkstra(csr_matrix((c,(a,b)),shape=(len(pts),)*2),indices=begin,directed=False)
    order=np.sort(walks,axis=0)
    rows=[]
    for k,r in rooms.items():
        if r['level']!=l or (l in '01' and (r['b'][0]<-40)!=crew):continue
        inside=shapely.contains_xy(box_shape(r['b']),*pts.T)
        hit=inside&np.isfinite(order[0])
        if (inside&~hit).any():print(k,pts[inside&~hit].min(axis=0),pts[inside&~hit].max(axis=0))
        if not hit.any():
            print('NO ROUTE',l,k)
            continue
        worst=np.argmax(np.where(hit,order[0],-1))
        rows.append([l,k,inside.sum(),(inside&~hit).sum(),*pts[worst],targets[walks[:,worst].argmin()][0],
            round(order[0,worst]+1.3,2),round(order[1,hit].max()+1.3,2)])
    return rows

if __name__=='__main__':
    assert __debug__
    lay_out_park();write()
    count=check_collisions()
    check_back_of_house()
    railway.verify()
    check_small_things('--strict' in sys.argv)
    rows=sum([walk_level(l) for l in LEVEL_HEIGHT]+[walk_level(l,True) for l in '01'],[])
    with open(DOCS/'reports/access.tsv','w') as f:
        print('level','room','samples','disconnected','x','z','nearest','max_m','worst_alternative_m',sep='\t',file=f)
        for row in rows:print(*row,sep='\t',file=f)
    print(count,'disjoint pairs',len(rows),'rooms of',len(rooms))
    for r in rows:
        if r[3]>0:print('check',r)
    assert len(rows)==len(rooms)
    assert not any(r[3] for r in rows)
    print('areas',[(l,round(floor_slab(l).area,1)) for l in LEVEL_HEIGHT])
