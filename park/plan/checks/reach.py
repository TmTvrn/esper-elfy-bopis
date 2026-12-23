"""How far a guest walks to a bin, a seat, water, a map, the safety cabinet or a clock. Extinguisher and defibrillator
distances follow NFPA 10 (22.9 m) and a three-minute round trip."""
from math import hypot
import numpy as np
import shapely
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import connected_components, dijkstra
from shapely.geometry import LineString, Point
from shapely.ops import unary_union
from ..layout_kit import footprint, props
from ..modelled_rooms import exits, solids
from ..shapes import box_shape
from .floors import KINDS, LEVEL_NAMES, guest_side, guest_street, obstacles_on, shut_solids

REACH=dict(bin=12,seat=18,water=36,map=30,safety=22.9,aed=45,clock=40)  # walked, round walls and shelves, through guest doors only
RAIL_REACH=dict(bin=12,seat=18,clock=40)                                      # open ground at the Rail station, straight
SEATS=('bench','seats','settee','seat')          # built seats count as well as placed ones
STEP=.25
def guest_net(l,body=.7):
    """The guest floor of one level as a net of points a body can stand on, and the walls and shelves between them."""
    space=guest_side(l);fixed=shut_solids(l)
    hard=unary_union(fixed+obstacles_on(l));fixed=unary_union(fixed);free=space.difference(hard).buffer(-body/2)
    x,z,X,Z=space.bounds;xs,zs=np.meshgrid(np.arange(x+.125,X,STEP),np.arange(z+.125,Z,STEP));ok=shapely.contains_xy(free,xs,zs)
    ids=np.full(ok.shape,-1);ids[ok]=np.arange(ok.sum());edges=[]
    for i,j in ((0,1),(1,0),(1,1),(-1,1),(1,2),(2,1),(-1,2),(-2,1)):
        to=np.full(ids.shape,-1);h,w=ids.shape
        to[max(0,-i):h-max(0,i),:w-j]=ids[max(0,i):h-max(0,-i),j:]
        yes=ok&(to>=0)
        if abs(i)+j==3:                                                # a knight's step needs the two points it passes between
            for u,v in (((i>0)-(i<0),1),(i-((i>0)-(i<0)),j-1)):
                mid=np.zeros_like(ok);mid[max(0,-u):h-max(0,u),:w-v]=ok[max(0,u):h-max(0,-u),v:];yes&=mid
        edges.append([ids[yes],to[yes],np.full(yes.sum(),hypot(i,j)*STEP)])
    a,b,c=np.hstack(edges);n=int(ok.sum());pts=np.stack([xs[ok],zs[ok]],axis=1)
    net=csr_matrix((c,(a.astype(int),b.astype(int))),shape=(n,n))
    # Only floor that a guest can really get to: joined to a door, a lift or a stair of this level.
    _,part=connected_components(net,directed=False);real=np.zeros(n,bool)
    for k,(u,v,_) in exits[l].items():
        d=np.hypot(*(pts-(u,v)).T)
        if d.min()<1.5:real|=part==part[d.argmin()]
    return pts,net,real,fixed

def standing_points(pts,real,fixed,x,z,own,ang=None,arm=1.6):
    """Where a guest stands to use a thing at (x, z): the nearest free floor with no wall between, and in front of it if it hangs on a wall."""
    dx,dz=(pts-(x,z)).T;d=np.hypot(dx,dz);ok=(d<arm+(own.length/8 if own else 0))&real
    if ang is not None:ok&=dx*np.sin(ang)-dz*np.cos(ang)>.1
    near=np.flatnonzero(ok);walls_=fixed.difference(own.buffer(.05)) if own is not None and ang is None else fixed
    for i in near[np.argsort(d[near])][:60]:
        if LineString([(x,z),pts[i]]).intersection(walls_).length<.06:return [int(i)]
    return []

def check_reach(show=False):
    """How far a guest walks to each needed thing. The floor is flooded from every such thing."""
    faults=[];far_from={}
    for l in '012G':
        pts,net,real,fixed=guest_net(l);count=real&shapely.contains_xy(guest_street(l),*pts.T)
        if not real.any():faults.append(('no guest floor found on level '+l,));continue
        for need,limit in REACH.items():
            at=[(p[2],p[3],footprint(p) or Point(p[2],p[3]).buffer(.15),p[4] if need in ('safety','aed') else None) for p in props if p[1]==l and p[0].rsplit('_',1)[0] in KINDS[need]]
            if need=='seat':at+=[(*box_shape(q['b']).centroid.coords[0],box_shape(q['b']),None) for q in solids if q['l']==l and q['k'] in SEATS]
            src=sorted({i for x,z,own,ang in at for i in standing_points(pts,real,fixed,x,z,own,ang)})
            if l=='G' and need in ('water','map','clock'):              # one short flight down to the Station
                src+=[int(np.hypot(*(pts-exits['G'][k][:2]).T).argmin()) for k in exits['G']]
            d=dijkstra(net,directed=False,indices=src,min_only=True)[count] if src else np.full(int(count.sum()),np.inf)
            far_from[l,need]=(pts[count],d)
            if show:print(f"{LEVEL_NAMES[l]:8}{need:7} limit {limit:5} m: {(d<=limit).mean():6.1%} of the floor inside, farthest {d.max():.0f} m, {len(src)} usable")
            left=d>limit
            while left.any():                                          # one line for each separate patch outside the limit
                q=pts[count];k=np.where(left,d,-1).argmax();patch=left&(np.hypot(*(q-q[k]).T)<limit/2);left&=~patch
                if patch.sum()<8 and np.isfinite(d[k]) and d[k]<limit+1:continue      # half a square metre, less than a step too far
                faults.append((f'{LEVEL_NAMES[l]}: {need} '+('is missing' if np.isinf(d[k]) else f'{d[k]:.1f} m away on foot')+f', limit {limit}',[round(float(v),1) for v in q[k]],f'{patch.sum()*STEP**2:.0f} m2'))
    return faults if not show else (faults,far_from)
def check_rail_station():
    """The Rail station and its gardens stand off the slab, and guests wait there."""
    faults=[]
    # walk, the two terraces, the path beside them and the platform
    pts=np.array([(x,z) for x0,x1,z0,z1 in ((41,60,13,19),(45,57,22,31),(45,57,37,50),(58,60,19,52),(61,67,2,34)) for x in range(x0,x1+1) for z in range(z0,z1+1)],float)
    for need,limit in RAIL_REACH.items():
        at=np.array([[p[2],p[3]] for p in props if p[1]=='0' and p[0].rsplit('_',1)[0] in KINDS[need]])
        d=np.sqrt(((pts[:,None]-at[None])**2).sum(-1)).min(1)
        if d.max()>limit:faults.append((f'Rail: {need} up to {d.max():.0f} m away, limit {limit}',[float(v) for v in pts[d.argmax()]],f'{(d>limit).mean():.0%} of the ground'))
    return faults
