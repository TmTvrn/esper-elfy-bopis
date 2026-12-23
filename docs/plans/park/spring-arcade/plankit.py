"""Tools for plan.py: carry finished rooms to new places and lay streets, walls and small things between them.
Boxes are [west,south,width,depth]; north is positive z. A turn counts quarter turns anticlockwise seen from above:
a room that opened south faces east after one turn, north after two, west after three."""
from authored import *
import authored
ROOMS0={k:dict(r,b=list(r['b'])) for k,r in rooms.items()}      # as modelled
ITEMS0=len(solids)
MOVES={};CLUSTERS=[]
for i,q in enumerate(solids):q['i']=i          # place in authored.json, so a retired piece is not drawn
retired=[]
lands=[];borders=[];routes=[];streams=[];medals=[];courts=[];walls=[];cores=[];gates=[];edges=[];rails=[];props=[];signs=[];groups=[];crowds=[];walks=[];icons=[];jobs=[];skylights=[[26,37,7,10]]
parts=[]          # doors, hatch rooms and machines a seat draws itself: dict(kind,level,x,z,ang,...), read by its land file
SOUTH,EAST,NORTH,WEST=0,pi/2,pi,-pi/2

def carried(b,home,to):
    """Box b, drawn in room box `home`, after the room moves to (x,z,turn)."""
    x,z,turn=to
    w,d=home[2:]
    tw,td=(d,w) if turn%2 else (w,d)
    u,v=b[0]+b[2]/2-home[0]-w/2,b[1]+b[3]/2-home[1]-d/2
    for _ in range(turn%4):u,v=-v,u
    bw,bd=(b[3],b[2]) if turn%2 else (b[2],b[3])
    return [round(x+tw/2+u-bw/2,3),round(z+td/2+v-bd/2,3),bw,bd]
def move(k,x,z,turn=0,level=None,**more):
    """Send room k to a new south-west corner. Its shelves and fixtures go along."""
    R=ROOMS0[k];l=level or R['level'];MOVES[k]=[l,x,z,turn]
    rooms[k]['b']=carried(R['b'],R['b'],(x,z,turn));rooms[k]['level']=l;rooms[k]['turn']=turn;rooms[k].update(more)
    for q in solids[:ITEMS0]:
        if q['room']==k:
            q['b']=carried(q['b'],R['b'],(x,z,turn));q['l']=l
            if q['k']=='run' and turn%2:q['turned']=True
def core_to(tag,x,z,exit=None):
    """Move a stair, lift or riser on every level it serves. Its door point moves along unless `exit` gives a new (x,z)."""
    moved=[k for k in shafts if k[1]==tag];assert moved,tag
    x0,z0=shafts[moved[0]][:2]
    for k in moved:shafts[k]=[x,z,*shafts[k][2:]]
    for q in solids:
        if q['tag']==tag and q['k'] in ('lift','stair','riser'):q['b'][:2]=[x,z]
    short=tag.replace('ST-','')
    for l,_ in moved:
        for name in (tag,short):
            if name in exits.get(l,{}):
                e=exits[l][name];e[:2]=exit or [round(e[0]+x-x0,3),round(e[1]+z-z0,3)]
def cluster(id,level,b,to,y=None,runs=()):
    """A named group of models that is not a room. to: (level,x,z,turn), or None to take it away. runs: stock runs that go with it."""
    CLUSTERS.append(dict(id=id,l=level,b=list(b),to=to and list(to),cluster=True,**({'y':list(y)} if y else {})))
    for q in solids[:ITEMS0]:
        if q['tag'] in runs:q['b']=carried(q['b'],b,to[1:]);q['l']=to[0]
def drop(k,into=None):
    """Retire a room with everything drawn in it. Lift out what should live on with cluster() first. Stock runs pass to room `into`."""
    global ITEMS0
    MOVES[k]=None;rooms.pop(k);n=len(solids)
    assert into or not any(q['room']==k and q['k']=='run' for q in solids),('stock would be lost',k)
    for q in solids:
        if q['room']==k and q['k']=='run':q['room']=into
    solids[:]=[q for q in solids if q['room']!=k];ITEMS0-=n-len(solids)
def room(k,name,level,b,h,p):
    """A room that did not exist before. Its floor, walls and lid are drawn by the seat's own module. p is a palette key."""
    rooms[k]=dict(level=level,name=name,b=list(b),h=h,p=p,new=True)
def strip(k,*parts):
    """Leave out parts of a room's old shell once something better stands there: floor, back, fascia, sign, crest, lid, strips."""
    assert set(parts)<={'floor','back','fascia','sign','crest','lid','strips'};rooms[k].setdefault('off',[]).extend(parts)
def solid(level,kind,b,h=1,tag='',p='WORK',room=''):
    """Something new a person cannot walk through (counter, wall, planter, plinth), so the walking check knows about it."""
    add(level,kind,b,h,p,tag);solids[-1]['room']=room;solids[-1]['new']=True
def clear(*kinds,where=lambda q:True):
    """Take away the old street pieces."""
    global ITEMS0
    keep=[q for q in solids if q['room'] or q['k'] not in kinds or not where(q)]
    ITEMS0-=len(solids)-len(keep);solids[:]=keep
def retire(l,k,tag=None,where=lambda q:True):
    """Take single pieces out of a room for good (a till, a cart bay). Shelf runs are stock and cannot go."""
    global ITEMS0
    out=[q for q in solids[:ITEMS0] if q['l']==l and q['k']==k and (tag is None or q['tag']==tag) and where(q)]
    assert out and k!='run',(l,k,tag)
    retired.extend(q['i'] for q in out);ids={id(q) for q in out}
    solids[:]=[q for q in solids if id(q) not in ids];ITEMS0-=len(out)
def shift(l,k,tag,to):
    """New box for one fixture whose drawing a cluster carries."""
    q,=[q for q in solids[:ITEMS0] if q['l']==l and q['k']==k and q['tag']==tag];q['b']=list(to)
def back(k):
    """The solid end return each room carries on its back wall, wherever that wall now faces."""
    R=ROOMS0.get(k) or rooms[k];x,z,w,d=R['b'];m=MOVES.get(k)
    b=[x,z+d-.18,w*(.37 if k=='WC1' else .45),.16]
    return carried(b,R['b'],m[1:]) if m else b

# ---- shapes -----------------------------------------------------------------------------------------------------------
def ring(g):
    """Corner list of a polygon's outer edge, without the closing point."""
    return [[round(x,3),round(z,3)] for x,z in list(g.exterior.coords)[:-1]]
def polys(g):return [p for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>.05]
def land(name,level,shape,ceil=None,drop=.6,lid=None,y=None,floor=True):
    """A stretch of street: one floor and one ceiling. shape and lid are shapely areas; ceil is the height the ceiling hangs from."""
    for p in polys(shape.simplify(.01)):
        q=dict(land=name,level=level,outline=ring(p),holes=[ring_of(h) for h in p.interiors])
        if y is not None:q['y']=y
        if not floor:q['floor']=False
        if ceil is not None and lid is None:q['ceil']=dict(y=ceil,drop=drop)
        lands.append(q)
    if ceil is not None and lid is not None:
        for p in polys(lid.simplify(.01)):
            lands.append(dict(land=name,level=level,outline=ring(p),holes=[ring_of(h) for h in p.interiors],floor=False,ceil=dict(y=ceil,drop=drop)))
def ring_of(line):return [[round(x,3),round(z,3)] for x,z in list(line.coords)[:-1]]

def seams(least=1.2):
    """A thin metal strip wherever the floors of two lands meet and nothing else marks the join: no wall, room front, tower or
    strip laid by hand. The spring's ring wins every join it is part of; otherwise the quieter of the two lands gives the metal."""
    from shapely.geometry import Polygon
    from shapely.ops import linemerge
    rank=['tide','star','collect','market','cloud','paper','clock','midway','orchard','dig','pipe','yard','crew','under']
    made=[]
    for level in '012':
        floors={}
        for q in lands:
            if q['level']==level and q.get('floor',True):floors.setdefault(q['land'],[]).append(Polygon(q['outline'],q['holes']).buffer(0))
        floors={k:unary_union(v) for k,v in floors.items()}
        near=lambda b,m:box(b[0],b[1],b[0]+b[2],b[1]+b[3]).buffer(m)
        marked=unary_union([LineString([*q['path'],*([q['path'][0]] if q.get('closed') else [])]).buffer(.6) for q in borders if q['level']==level]
            +[LineString([q['a'],q['b']]).buffer(.45) for q in walls if q['level']==level]
            +[LineString(q['path']).buffer(.3) for q in routes if q['level']==level]      # where the way home runs along a join it marks it
            +[near(q['box'],.05) for q in cores if q['level']==level]+[near(r['b'],.12) for r in rooms.values() if r['level']==level])
        for a,b in combinations(sorted(floors,key=rank.index),2):
            first=floors[a].boundary.intersection(floors[b].buffer(.08))            # the other land's own edge counts too, where one floor lies on the other
            join=unary_union([first,floors[b].boundary.intersection(floors[a].buffer(.08)).difference(first.buffer(.3))]).difference(marked)
            lines=[g for g in getattr(join,'geoms',[join]) if g.geom_type=='LineString' and g.length>.01]
            if not lines:continue
            join=linemerge(lines) if len(lines)>1 else lines[0]
            for g in getattr(join,'geoms',[join]):
                g=g.simplify(.02);path=[[round(x,2),round(z,2)] for x,z in g.coords]
                if g.length<least:continue
                q=dict(land=a,level=level,path=path,w=.26 if 'crew' in (a,b) else .34)
                if path[0]==path[-1]:q['path']=path[:-1];q['closed']=True
                made.append(q)
    borders.extend(made)
    return made

# ---- small things -----------------------------------------------------------------------------------------------------
# Footprint of each kit part, width along its front and depth, for the clearance checks. Taken from the models.
SIZE=dict(smell_post=(.3,.3),songstone=(.54,.54),bin=(1.55,.66),bin1=(.62,.62),bench=(2.1,.72),perch=(.62,.62),lamp=(.5,.5),planter=(1.7,.75),tree=(1.5,1.5),stall=(2.9,1.6),
    water=(1.1,.55),wash=(1.5,.6),tray=(1.6,.7),clock=(.6,.6),map=(1.7,.35),post=(.5,.5),safety=(.9,.35),aed=(.5,.3),cartbay=(2.4,1.8),bell=(.5,.5),switch=(.6,.3),
    pendant=None,basket=None,sconce=None,arm=None,rail=(2,.12),railpost=(.12,.12),queue=(1.5,.35),
    plinth=(1,1),case=(1.1,.8),dome=(.65,.65),podium=(2.4,2.4),stamp=(.55,.5),seedling=(.55,.55),brushbloom=(.8,.8),dicebush=(.8,.8),pompalm=(.8,.8),**{'try':(1.2,.6)})
def put(kind,land,level,x,z,ang=0,y=0,s=1,wall=False):
    """One kit part. Anything that stands on the floor is checked against routes, doors and its neighbours in verify.py."""
    props.append([f'{kind}_{land}' if land else kind,level,round(x,3),round(z,3),round(ang,4),y,s])
def foot(p):
    """Floor area of a placed part, or None for things that hang."""
    name,l,x,z,a,y,s=p
    if name.startswith('fig_') and y>.15:return None          # standing on a plinth or in a case
    if name.startswith('fig_') and name not in SIZE:
        import json
        from pathlib import Path
        for k,v in json.loads((Path(__file__).parent/'park/figures.sizes.json').read_text()).items():
            SIZE[k]=tuple(v)
            for land in ('tide','star','pipe','dig','yard','market','clock','collect','midway','paper','cloud','orchard','crew','under'):SIZE[f'{k}_{land}']=tuple(v)
    size=SIZE.get(name.rsplit('_',1)[0]) or SIZE.get(name)
    if not size or y>1.9:return None
    w,d=(v*(s if isinstance(s,(int,float)) else 1) for v in size)
    from shapely.affinity import rotate
    return rotate(box(x-w/2,z-d/2,x+w/2,z+d/2),a,origin=(x,z),use_radians=True)
def job(kind,level,x,z,ang=0,note='',**more):
    """A spot where the player does something: pick, fill, face, bin, mop, wind, hand, tray, fetch, scan... ang is the way they look."""
    jobs.append(dict(kind=kind,level=level,x=round(x,2),z=round(z,2),ang=round(ang,3),note=note,**more))
def rail(land,level,path,closed=False):rails.append(dict(land=land,level=level,path=[list(p) for p in path],closed=closed))
def face(land,level,a,b,h,kind='plain',y=0):walls.append(dict(land=land,level=level,a=list(a),b=list(b),h=h,kind=kind,**({'y':y} if y else {})))
def built(l):
    """Everything on a level that a street floor must run around: rooms, towers and the ring round the spring."""
    return unary_union([B(r['b']) for r in rooms.values() if r['level']==l]+[B(b) for (a,k),b in shafts.items() if a==l])
def guest(l):
    """Open guest floor on a level, without rooms, towers, voids and the spring."""
    g=plate(l).intersection(box(-40,0,40,90)).difference(built(l))
    return g.difference(spring) if l=='0' else g
SIDES={'PL-W':'E','PL-E':'W','PL-N':'S','FL-SW':'E','FL-SE':'N','FL-NW':'E','FL-NE':'E','FL-N':'N','GR':'S'}
def dress(land,level,*tags,**k):
    """Dress lift, stair, freight and riser towers by tag: dress('market','1','PL-W','ST-SW'). Twin lifts share one tower."""
    for t in tags:
        pair=[b for (l,q),b in shafts.items() if l==level and (q==t or t in ('PL-W','PL-E','PL-N','GR') and q in (t+'0',t+'1'))]
        assert pair,(level,t)
        b=size(unary_union(list(map(B,pair))))
        kind='riser' if t.startswith(('MEP','GREASE')) else 'stair' if t.startswith('ST') else 'freight' if t.startswith(('FL','DW')) else 'lift'
        side=k.get('door') or SIDES.get(t) or ('N' if b[1]<20 else 'S')
        tower(land,level,b,kind,None if kind=='riser' else [side],t,h=k.get('h') or (5.5 if level!='1' or b[1]<55 else 3.9),crown=k.get('crown'))
def tower(land,level,b,kind,doors=None,tag='',h=None,crown=None):
    """A lift, stair, freight or riser tower dressed for its land."""
    q=dict(land=land,level=level,box=list(b),kind=kind,tag=tag,h=h or {'0':5.5,'1':5.5,'2':5.5,'B':4.0}[level])
    if doors:q['doors']=doors
    q['crown']=bool(crown) if crown is not None else level=='2'
    cores.append(q)

wells={}      # shallow recesses: cut out of the slab, still walked on
def write(streets=True):
    authored_rooms={k:r for k,r in ROOMS0.items()}
    moves=[]
    for k,r in authored_rooms.items():
        m=MOVES.get(k,[r['level'],r['b'][0],r['b'][1],0])
        moves.append(dict(id=k,l=r['level'],b=r['b'],to=m))
    D=dict(rooms=rooms,items=solids,palette=palette,floors=floor,holes=holes,levels=Y,exits=exits,clearings=clearings,
        terrain=terrain,boh=BOH,zones=ZONES,site=train.SITE|{'Shelf':shelf},stops=train.STOPS,platforms=train.PLATFORMS,
        stalls=train.STALLS,track=[[round(v,4) for v in p] for p in train.TRACK],moves=CLUSTERS+moves,retired=retired)
    if streets:
        D.update(streets=True,lands=lands,borders=borders,routes=routes,streams=streams,medals=medals,courts=courts,walls=walls,cores=cores,gates=gates,
            edges=edges,rails=rails,props=props,signs=signs,groups=groups,crowds=crowds,walks=walks,icons=icons,jobs=jobs,skylights=skylights,wells=wells)
    D['parts']=parts
    (HERE/'layout.json').write_text(json.dumps(D,separators=(',',':'))+'\n')
    return D
