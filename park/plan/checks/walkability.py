"""Repeatable geometry and walking checks for the coloured massing model."""
from ..build_layout import *
from ..paths import DOCS,SRC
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
    src=(SRC/'build-steps.mjs').read_text()
    for k,v in BOH.items():
        m=re.search(k+r':\[([^\]]*)\]',src)
        if m:assert [float(x) for x in m.group(1).split(',')]==[float(x) for x in v],('ANCHOR differs from the plan',k)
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

def standing(l):
    """Everything a body has to go round on a level: shelves, room backs, tucked chairs, the Grin's shell and placed things."""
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
    # Lamps, seats, bins and planters from the plan.
    obstacles+=[g for g in (foot(p) for p in props if p[1]==l) if g]
    return obstacles

def walk(l,crew=False):
    # Do not allow through paths across the public / back-of-house boundary.
    space=plate(l)
    if l in '01':space=space.intersection(box(-70,0,-40,84) if crew else box(-40,0,40,84))
    if l=='0':space=space.difference(spring)
    obstacles=standing(l)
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

REACH=dict(bin=12,seat=18,water=36,map=30,safety=22.9,aed=45,clock=40)  # walked, round walls and shelves, through guest doors only
RAIL=dict(bin=12,seat=18,clock=40)                                      # open ground at the Rail station, straight
KINDS=dict(bin=('bin','bin1'),seat=('bench','perch'),water=('water',),map=('map',),safety=('safety','aed'),aed=('aed',),clock=('clock',))  # the defibrillator cabinet holds an extinguisher too
HALLS={'S3','L1','PARADE','NOOK','REST','DIN'}      # courts and halls: their whole floor counts as street
BACK={'STAGE','HATCHN','LANE1'}                      # crew only
STAFF={'1':((-35.6,10.9,-22.2,12.3),(-22.3,0,-17.7,12.3))}        # behind the chilled cases and the counter of the Canopy Market: cooks only
def street(l):
    """The floor where every limit must hold. A shop with a front and a floor of its own counts from its door."""
    shops=[B(r['b']) for k,r in rooms.items() if r['level']==l and (k in BACK or k not in HALLS and 'floor' not in r.get('off',()))]
    shops+=[box(*b) for b in STAFF.get(l,())]
    return plate(l).intersection(box(-40,0,40,90)).difference(unary_union(shops).buffer(.05)) if shops else plate(l)
SEATS=('bench','seats','settee','seat')          # built seats count as well as placed ones
STEP=.25
def field(l,body=.7):
    """The guest floor of one level as a net of points a body can stand on, and the walls and shelves between them."""
    space=plate(l).intersection(box(-40,0,40,90))
    if l=='0':space=space.difference(spring)
    # Land fronts and party walls; openings are the gaps between them. A tower is shut to the floor beside it.
    fixed=[LineString([w['a'],w['b']]).buffer(.12,cap_style=2) for w in walls if w['level']==l and w.get('y',0)<1.2]
    fixed+=[B(b) for (a,k),b in shafts.items() if a==l]
    fixed+=[B(q['b']) for q in solids if q['l']==l and q['solid'] and q['h']>1.6]
    hard=unary_union(fixed+standing(l));fixed=unary_union(fixed);free=space.difference(hard).buffer(-body/2)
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
    from scipy.sparse.csgraph import connected_components
    _,part=connected_components(net,directed=False);real=np.zeros(n,bool)
    for k,(u,v,_) in exits[l].items():
        d=np.hypot(*(pts-(u,v)).T)
        if d.min()<1.5:real|=part==part[d.argmin()]
    return pts,net,real,fixed

def starts(pts,real,fixed,x,z,own,ang=None,arm=1.6):
    """Where a guest stands to use a thing at (x, z): the nearest free floor with no wall between, and in front of it if it hangs on a wall."""
    dx,dz=(pts-(x,z)).T;d=np.hypot(dx,dz);ok=(d<arm+(own.length/8 if own else 0))&real
    if ang is not None:ok&=dx*np.sin(ang)-dz*np.cos(ang)>.1
    near=np.flatnonzero(ok);walls_=fixed.difference(own.buffer(.05)) if own is not None and ang is None else fixed
    for i in near[np.argsort(d[near])][:60]:
        if LineString([(x,z),pts[i]]).intersection(walls_).length<.06:return [int(i)]
    return []

def reach(show=False):
    """How far a guest walks to each needed thing. The floor is flooded from every such thing."""
    faults=[];far_from={}
    for l in '012G':
        pts,net,real,fixed=field(l);count=real&shapely.contains_xy(street(l),*pts.T)
        if not real.any():faults.append(('no guest floor found on level '+l,));continue
        for need,limit in REACH.items():
            at=[(p[2],p[3],foot(p) or Point(p[2],p[3]).buffer(.15),p[4] if need in ('safety','aed') else None) for p in props if p[1]==l and p[0].rsplit('_',1)[0] in KINDS[need]]
            if need=='seat':at+=[(*B(q['b']).centroid.coords[0],B(q['b']),None) for q in solids if q['l']==l and q['k'] in SEATS]
            src=sorted({i for x,z,own,ang in at for i in starts(pts,real,fixed,x,z,own,ang)})
            if l=='G' and need in ('water','map','clock'):              # one short flight down to the Station
                src+=[int(np.hypot(*(pts-exits['G'][k][:2]).T).argmin()) for k in exits['G']]
            d=dijkstra(net,directed=False,indices=src,min_only=True)[count] if src else np.full(int(count.sum()),np.inf)
            far_from[l,need]=(pts[count],d)
            if show:print(f"{dict(zip('012G',('Station','Loop','Attic','Grin')))[l]:8}{need:7} limit {limit:5} m: {(d<=limit).mean():6.1%} of the floor inside, farthest {d.max():.0f} m, {len(src)} usable")
            left=d>limit
            while left.any():                                          # one line for each separate patch outside the limit
                q=pts[count];k=np.where(left,d,-1).argmax();patch=left&(np.hypot(*(q-q[k]).T)<limit/2);left&=~patch
                if patch.sum()<8 and np.isfinite(d[k]) and d[k]<limit+1:continue      # half a square metre, less than a step too far
                name=dict(zip('012G',('Station','Loop','Attic','Grin')))[l]
                faults.append((f'{name}: {need} '+('is missing' if np.isinf(d[k]) else f'{d[k]:.1f} m away on foot')+f', limit {limit}',[round(float(v),1) for v in q[k]],f'{patch.sum()*STEP**2:.0f} m2'))
    return faults if not show else (faults,far_from)

WAY=.9            # metres free on the whole way from the doors to every stop, and past every thing put down later
CORNER=5          # square metres: a smaller piece of floor with nothing to use on it is a corner, not a way
def ways(width=WAY,show=False):
    """Walks a body this wide from the doors, lifts and stairs of each level. Finds guest floor it cannot get to, shelves and
    things it cannot come up to, and things put down later that close a way through."""
    from shapely.ops import nearest_points
    from shapely.prepared import prep
    level=dict(zip('012G',('Station','Loop','Attic','Grin')));found=[];spot=lambda p:[round(p.x,1),round(p.y,1)]
    parts=lambda g:[q for q in getattr(g,'geoms',[g]) if q.area>1e-4]
    for l in '012G':
        space=plate(l).intersection(box(-40,0,40,90))
        if l=='0':space=space.difference(spring)
        fixed=[LineString([w['a'],w['b']]).buffer(.12,cap_style=2) for w in walls if w['level']==l and w.get('y',0)<1.2]
        fixed+=[B(b) for (a,k),b in shafts.items() if a==l]+[B(q['b']) for q in solids if q['l']==l and q['solid'] and q['h']>1.6]
        free=space.difference(unary_union(fixed+standing(l)));guests=street(l)
        doors=[Point(u,v) for u,v,_ in exits[l].values() if u>-40.5]
        def reached(w):                                                # the floor a body of width w walks on, joined to a door
            ok=parts(free.buffer(-w/2,quad_segs=4));main=[q for q in ok if any(q.distance(d)<1.5 for d in doors)]
            return main,[q for q in ok if not any(q is m for m in main)]
        main,rest=reached(width);all_=unary_union(main)
        def tight(p):                                                  # how wide the way there really is, and where a wide body has to stop
            at=nearest_points(p,all_);at=spot(LineString([at[0],at[1]]).centroid if at[0].distance(at[1])>.01 else at[0])
            for w in np.arange(width-.05,.25,-.05):
                if any(q.distance(p)<w/2+.3 for q in reached(w)[0]):return f'{w:.2f} m',at
            return 'less than 0.30 m',at
        for q in rest:                                                 # floor cut off
            whole=q.buffer(width/2).intersection(guests)
            if whole.area<(.5 if show else CORNER):continue
            w,at=tight(q);found.append((f'{level[l]}: {whole.area:.0f} m2 of guest floor lie behind a gap of {w}, needed {width} m',at)+((spot(q.representative_point()),) if show else ()))
        for q in solids:                                               # shelves nobody that wide can come up to
            if q['l']!=l or q['k']!='run' or not B(q['b']).intersects(space):continue
            if all_.distance(B(q['b']))>width/2+.3:w,at=tight(B(q['b']));found.append((f"{level[l]}: shelf {q['tag']} can only be reached through {w}, needed {width} m",at))
        for p in props:                                                # placed things a guest uses
            k=p[0].rsplit('_',1)[0]
            if p[1]!=l or not any(k in v for v in KINDS.values()) or k=='clock' or not (g:=foot(p) or Point(p[2],p[3]).buffer(.15)).intersects(guests):continue
            if all_.distance(g)>width/2+.3:w,at=tight(g);found.append((f'{level[l]}: {p[0]} can only be reached through {w}, needed {width} m',at))
    found+=[(f'leaves less than {width} m to pass',p) for _,p in pinch(width)]
    return found

def small(strict=False):
    """Every placed thing stands on real floor, clear of walls, shelves and its neighbours, and nothing needed is far away."""
    faults=[]
    for l in '012':
        slab=plate(l).buffer(.02);if_solid=[(q['k']+' '+q['tag'],B(q['b'])) for q in solids if q['l']==l and q['solid']]
        placed=[(p,foot(p)) for p in props if p[1]==l and p[5]>=0 and p[3]>-14]          # things set below the floor finish, or south of the front walk, stand outdoors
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
    found,_=reach(True);faults+=found
    # The Rail station and its gardens stand off the slab, and guests wait there.
    # walk, the two terraces, the path beside them and the platform
    pts=np.array([(x,z) for x0,x1,z0,z1 in ((41,60,13,19),(45,57,22,31),(45,57,37,50),(58,60,19,52),(61,67,2,34)) for x in range(x0,x1+1) for z in range(z0,z1+1)],float)
    for need,limit in RAIL.items():
        at=np.array([[p[2],p[3]] for p in props if p[1]=='0' and p[0].rsplit('_',1)[0] in KINDS[need]])
        d=np.sqrt(((pts[:,None]-at[None])**2).sum(-1)).min(1)
        if d.max()>limit:faults.append((f'Rail: {need} up to {d.max():.0f} m away, limit {limit}',[float(v) for v in pts[d.argmax()]],f'{(d>limit).mean():.0%} of the ground'))
    faults+=pinch()+ways()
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
    with open(DOCS/'reports/access.tsv','w') as f:
        print('level','room','samples','disconnected','x','z','nearest','max_m','worst_alternative_m',sep='\t',file=f)
        for row in rows:print(*row,sep='\t',file=f)
    print(count,'disjoint pairs',len(rows),'rooms of',len(rooms))
    for r in rows:
        if r[3]>0:print('check',r)
    assert len(rows)==len(rooms)
    assert not any(r[3] for r in rows)
    print('areas',[(l,round(plate(l).area,1)) for l in Y])
