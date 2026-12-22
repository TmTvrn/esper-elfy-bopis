"""Repeatable geometry and walking checks for the coloured massing model."""
from plan import *
import sys, shapely, numpy as np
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
            assert B(rooms[item['room']]['b']).buffer(.001).covers(B(item['b']))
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

def boh():
    """Back-of-house overhaul: freight basin, utilidor lanes, crew zoning and quick ways down."""
    import re
    src=(HERE/'boh.mjs').read_text()
    for k,v in BOH.items():
        m=re.search(k+r':\[([^\]]*)\]',src)
        if m:assert [float(x) for x in m.group(1).split(',')]==[float(x) for x in v],('ANCHOR differs from plan.py',k)
    S=train.SITE
    basin,quay,apron=[train.rect(S[k]) for k in ('Basin','Quay','Apron')]
    assert size(basin)==BOH['basin'] and size(quay)==BOH['basinQuay'] and quay.distance(basin)==0 and quay.distance(apron)==0
    assert train.rect(S['Shore']).distance(train.rect(S['Freight']))==0
    for k,a in S.items():
        if k not in ('Basin','Quay','Shore'):assert basin.intersection(train.rect(a)).area==0,k
    track=LineString([p[:2] for p in train.TRACK])
    assert basin.distance(track)>10,basin.distance(track)
    for x,z,w,d,h in terrain:
        gap=scale(Point(x,z).buffer(1,quad_segs=128),w,d).distance(basin)
        assert gap>.25*min(w,d),('terrain bands reach the basin',x,z,gap)
    hl,hh,hw=BOH['hull']
    wx,wy,wz=BOH['water']
    assert basin.buffer(-4).covers(box(wx-hl/2,wz-hw/2,wx+hl/2,wz+hw/2)),'water-landed hull needs 4 m of open water'
    hx,hy,hz=BOH['hover']
    air=box(hx-hl/2,hz-hw/2,hx+hl/2,hz+hw/2)
    assert apron.covers(air),'hover hull stays over the apron'
    bad=[p for p in train.TRACK if air.buffer(2.3).contains(Point(p[:2])) and hy-hh/2<p[2]+3.7+.5]
    if bad:print('NOTE hover hull at y',hy,'is inside the train envelope for',len(bad),'track points at y',round(min(p[2] for p in bad),1),'-',round(max(p[2] for p in bad),1),'; raise hover to y >=',round(max(p[2] for p in bad)+3.7+.5+hh/2,1))
    # Lanes: widths, inside the slab, clear of every solid, room and shaft on the level.
    slab=plate('B')
    lanes=[q for q in solids if q['k']=='lane']
    assert {q['tag'] for q in lanes}=={'Tugger south','Walk south','Tugger north','Walk north','Tugger west','Walk west'}
    for q in lanes:
        g=B(q['b'])
        assert g.difference(slab).area<1e-5,q
        assert min(q['b'][2:])>=(3 if q['p']=='TUG' else 1.8)-1e-9,q
        assert not any(g.intersection(B(o['b'])).area>1e-6 for o in solids if o['l']=='B' and o['solid']),q
        assert not any(g.intersection(B(r['b'])).area>1e-6 for r in rooms.values() if r['level']=='B'),q
        assert not any(g.intersection(B(b)).area>1e-6 for (l,_),b in shafts.items() if l=='B'),q
    assert sum(1 for r in rooms if r.startswith('NICHE'))==3
    # Zoning: games keep 18 m from the sleepers (HUSH and CAFE share a wall that crew.mjs buffers).
    assert B(rooms['HUSH']['b']).distance(B(rooms['PLAY']['b']))>=18
    assert B(rooms['CAFE']['b']).covers(box(-52.5,11.5,-40.2,16.3)),'CAFE annex'
    assert B(rooms['CAFE']['b']).distance(B(shafts['1','WL-W']))>0
    # Every crew room is within 15 m of a lift or stair that reaches the Underway.
    links={l:[B(b) for (a,k),b in shafts.items() if a==l and ('B',k) in shafts] for l in '01'}
    for k,r in rooms.items():
        if r['level'] in '01' and r['b'][0]<-40:
            d=min(B(r['b']).distance(g) for g in links[r['level']])
            assert d<=15,('no quick way down',k,d)
    for need in ('LAUN','MAINT','BRIEF','PLAZ'):assert need in rooms,need

def walk(l,crew=False):
    # Do not allow through paths across the public / back-of-house boundary.
    space=plate(l)
    if l in '01':space=space.intersection(box(-70,0,-40,84) if crew else box(-40,0,40,84))
    if l=='0':space=space.difference(spring)
    obstacles=[B(s['b']) for s in solids if s['l']==l and s['solid']]
    # Model the same end returns, recessed stage sides and chair backs as the WebGL pass.
    for k,r in rooms.items():
        if r['level']!=l or k in ('S7','SD','L4','CAFE','DOCK','BACK','DIN','S3','L1') or 'back' in r.get('off',()) or r.get('new'):continue
        obstacles.append(B(back(k)))
    for s in solids:
        if s['l']!=l or s['k']!='table' or s['p']=='PLAY':continue
        x,z,w,d=s['b']
        tuck=.60
        obstacles.append(box(x,z-tuck,x+w,z+d+tuck))
    if l=='G':obstacles += [box(-40,60,-39.88,78),box(-40,81,-39.88,82),box(-40,81.88,-20,82),
                           box(-20.12,60,-20,69.7),box(-20.12,72.3,-20,82)]
    if l=='G':obstacles += [box(-40,60,-32,60.3),box(-28,60,-20,60.3)]
    if l=='1':obstacles.append(box(-32,56,-28,59.6))
    # Lamps, seats, bins and planters from the plan.
    obstacles+=[g for g in (foot(p) for p in props if p[1]==l) if g]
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

# Small things: what every stretch of guest floor needs within reach, in metres. Extinguisher and defibrillator
# distances follow NFPA 10 (22.9 m) and a three-minute round trip.
PASS=1.2          # metres left beside every thing for a cart, a pram or a wheelchair
def pinch(width=PASS,near=4.5,far=11):
    """Things that close a way through: a body this wide passed here before the thing stood there, and now has no way round within `far` metres."""
    from shapely.strtree import STRtree
    parts=lambda g:[q for q in getattr(g,'geoms',[g]) if q.area>.05]
    found=[]
    for l in Y:
        slab=plate(l).difference(spring) if l=='0' else plate(l)
        fixed=[B(q['b']) for q in solids if q['l']==l and q['solid']]
        placed=[(p,g) for p,g in ((p,foot(p)) for p in props if p[1]==l and p[5]>=0) if g and g.within(slab.buffer(.3))]
        every=fixed+[g for _,g in placed];tree=STRtree(every)
        for i,(p,g) in enumerate(placed):
            c=Point(p[2],p[3]);big=c.buffer(far)
            free=slab.intersection(big).difference(unary_union([every[j] for j in tree.query(big) if j!=len(fixed)+i]))
            rim=c.buffer(near-width/2-.12).exterior.buffer(.1);after=parts(free.difference(g).buffer(-width/2+.001))
            for a in parts(free.intersection(c.buffer(near)).buffer(-width/2+.001)):
                sides=[s for s in ({n for n,q in enumerate(after) if q.intersection(w).area>.01} for w in parts(a.intersection(rim))) if s]
                if len(sides)>1 and not set.intersection(*sides):found.append((f'leaves less than {width} m to pass',p));break
    return found

REACH=dict(bin=12,seat=18,water=36,map=30,safety=22.9,aed=45,clock=40)
KINDS=dict(bin=('bin','bin1'),seat=('bench','perch'),water=('water',),map=('map',),safety=('safety',),aed=('aed',),clock=('clock',))
def small(strict=False):
    """Every placed thing stands on real floor, clear of walls, shelves and its neighbours, and nothing needed is far away."""
    faults=[]
    for l in '012':
        slab=plate(l).buffer(.02);if_solid=[(q['k']+' '+q['tag'],B(q['b'])) for q in solids if q['l']==l and q['solid']]
        placed=[(p,foot(p)) for p in props if p[1]==l and p[5]>=0]          # things set below the floor finish stand outdoors
        placed=[(p,g) for p,g in placed if g]
        for p,g in placed:
            if g.difference(slab).area>.02 and not(p[2]>40.3 and p[3]<55):faults.append(('off the floor',p))    # the Rail gardens
            for n,b in if_solid:
                if g.intersection(b).area>.02:faults.append(('stands in '+n,p));break
        for (p,g),(q,f) in combinations(placed,2):
            if g.intersection(f).area>.02:faults.append(('stands in '+q[0],p))
        for w in walks:
            if w['level']!=l:continue
            path=LineString(w['path']+([w['path'][0]] if w.get('closed',True) else []))
            lane=path.buffer(1.3,join_style=2)
            for n,b in if_solid:
                if lane.intersection(b).area>.05:faults.append((f'{n} blocks a walk',l,[round(v,1) for v in lane.intersection(b).centroid.coords[0]]))
            for p,g in placed:
                if lane.intersection(g).area>.05:faults.append(('blocks a walk',p))
            if lane.difference(slab).area>.05:faults.append(('walk leaves the floor',l,[round(v,1) for v in lane.difference(slab).centroid.coords[0]]))
        open_=guest(l) if l!='0' else guest(l)
        x,z,X,Z=open_.bounds;xs,zs=np.meshgrid(np.arange(x+.5,X,1),np.arange(z+.5,Z,1))
        ok=shapely.contains_xy(open_,xs,zs);pts=np.stack([xs[ok],zs[ok]],axis=1)
        for need,far in REACH.items():
            at=np.array([[p[2],p[3]] for p in props if p[1]==l and p[0].rsplit('_',1)[0] in KINDS[need]] or [[1e3,1e3]])
            d=np.sqrt(((pts[:,None]-at[None])**2).sum(-1)).min(1)
            if d.max()>far:faults.append((f'level {l}: {need} up to {d.max():.0f} m away, limit {far}',[float(v) for v in pts[d.argmax()]],f'{(d>far).mean():.0%} of the floor'))
    # The Rail station and its gardens stand off the slab, and guests wait there.
    # walk, the two terraces, the path beside them and the platform
    pts=np.array([(x,z) for x0,x1,z0,z1 in ((41,60,13,19),(45,57,22,31),(45,57,37,50),(58,60,19,52),(61,67,2,34)) for x in range(x0,x1+1) for z in range(z0,z1+1)],float)
    for need in ('bin','seat','clock'):
        at=np.array([[p[2],p[3]] for p in props if p[1]=='0' and p[0].rsplit('_',1)[0] in KINDS[need]])
        d=np.sqrt(((pts[:,None]-at[None])**2).sum(-1)).min(1)
        if d.max()>REACH[need]:faults.append((f'Rail: {need} up to {d.max():.0f} m away, limit {REACH[need]}',[float(v) for v in pts[d.argmax()]],f'{(d>REACH[need]).mean():.0%} of the ground'))
    faults+=pinch()
    for f in faults:print('small things:',*f)
    print(len(props),'small things,',len(faults),'faults')
    if strict:assert not faults
    return faults

if __name__=='__main__':
    assert __debug__
    write()
    count=collision()
    boh()
    train.verify()
    small('--strict' in sys.argv)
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
