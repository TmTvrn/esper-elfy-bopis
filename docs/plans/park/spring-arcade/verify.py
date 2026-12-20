"""Repeatable geometry and walking checks for the coloured massing model."""
from plan import *
import shapely, numpy as np
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
from shapely.affinity import scale

def collision():
    pairs=0
    for l in Y:
        slab=plate(l)
        for pieces in [
            {k:B(r['b']) for k,r in rooms.items() if r['level']==l} | {k:B(b) for (a,k),b in shafts.items() if a==l},
            {str(i)+q['k']+q['tag']:B(q['b']) for i,q in enumerate(solids) if q['l']==l and q['solid']}]:
            for k,g in pieces.items():
                assert g.difference(slab).area<.00001,(l,k)
            for (k,g),(j,f) in combinations(pieces.items(),2):
                assert g.intersection(f).area<.00001,(l,k,j)
                pairs+=1
    for item in solids:
        if item['k']=='run':
            assert B(rooms[item['p']]['b']).buffer(.001).covers(B(item['b']))
        if item['tag'].startswith('PL-'):
            assert B(item['b']).distance(Point(0,28))-14.2>=6.0
    for a,b in [('G1','S5'),('S4','L1'),('L1','L6'),('L6','S4'),('S3','S7'),('L5','CARE')]:
        assert abs(light(palette[a][0])-light(palette[b][0]))>=20
    assert B(size(train.rect(train.SITE['Air']))).distance(Point(34,-68))>18
    for item in solids:
        if item['k']=='bay':
            # Service passing bays stay clear of hard fixtures, shafts and the strip's cart width.
            g=B(item['b']);assert min(item['b'][2:])>=3.6
            assert not any(g.intersects(B(q['b'])) for q in solids if q['l']==item['l'] and q['solid']),item
    track=LineString([s[:2] for s in train.TRACK])
    for x,z,w,d,h in terrain:
        hill=scale(Point(x,z).buffer(1,quad_segs=128),w,d)
        assert hill.distance(track)>2.26,(x,z,hill.distance(track))
    return pairs

def walk(l,crew=False):
    # Do not allow through paths across the public / back-of-house boundary.
    space=plate(l)
    if l in '01':space=space.intersection(box(-70,0,-40,84) if crew else box(-40,0,40,84))
    if l=='0':space=space.difference(spring)
    obstacles=[B(s['b']) for s in solids if s['l']==l and s['solid']]
    # Model the same end returns, recessed stage sides and tucked seating as the WebGL pass.
    for k,r in rooms.items():
        if r['level']!=l or k in ('S7','SD','L4','CAFE','DOCK','BACK','DIN','S3','L1'):continue
        x,z,w,d=r['b']
        obstacles.append(box(x,z+d-.18,x+w*.45,z+d-.02))
    for s in solids:
        if s['l']!=l or s['k']!='table' or s['p']=='PLAY':continue
        x,z,w,d=s['b']
        tuck=.2 if s['p']=='CAFE' else .24
        obstacles.append(box(x,z-tuck,x+w,z+d+tuck))
    if l=='G':obstacles += [box(-40,60,-39.88,78),box(-40,81,-39.88,82),box(-40,81.88,-20,82),
                           box(-20.12,60,-20,69.7),box(-20.12,72.3,-20,82)]
    if l=='G':obstacles += [box(-40,60,-32,60.3),box(-28,60,-20,60.3)]
    if l=='1':obstacles.append(box(-32,56,-28,59.6))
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
    dist=[]
    for k,p in targets:
        v=np.linalg.norm(pts-p,axis=1)
        assert min(v)<.75,(l,k,min(v))
        dist.append(v.argmin())
    walks=dijkstra(csr_matrix((c,(a,b)),shape=(len(pts),)*2),indices=dist,directed=False)
    order=np.sort(walks,axis=0)
    rows=[]
    for k,r in rooms.items():
        if r['level']!=l or (l in '01' and (r['b'][0]<-40)!=crew):continue
        inside=shapely.contains_xy(B(r['b']),*pts.T)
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
    write()
    count=collision()
    train.verify()
    rows=sum([walk(l) for l in Y]+[walk(l,True) for l in '01'],[])
    with open(HERE/'access.tsv','w') as f:
        print('level','room','samples','disconnected','x','z','nearest','max_m','worst_alternative_m',sep='\t',file=f)
        for row in rows:print(*row,sep='\t',file=f)
    print(count,'disjoint pairs',len(rows),'rooms of',len(rooms))
    for r in rows:
        if r[3]>0:print('check',r)
    assert len(rows)==len(rooms)
    assert not any(r[3] for r in rows)
    print('areas',[(l,round(plate(l).area,1)) for l in Y])
