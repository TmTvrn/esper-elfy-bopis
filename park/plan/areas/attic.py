"""Level 2, the Attic: Cloud Garden, Paper Lane and Orchard Trail round the open spring."""
from math import cos, pi, sin, tau
from shapely.geometry import Point, box
from shapely.ops import unary_union
from ..layout_kit import (
    EAST, NORTH, SOUTH, WEST, add_job, courts, dress_towers, drop_room, gates, groups, land_wall, leave_out,
    move_group, move_room, new_room, new_solid, open_guest_floor, put, railing, remove_solids, retire_piece, routes,
    signs, skylights, street, walks,
)
from ..modelled_rooms import rooms, solids
from ..shapes import box_shape

N,E_,S_,W_=NORTH,EAST,SOUTH,WEST
def ring_point(deg,r):a=deg*pi/180;return round(r*cos(a),2),round(28+r*sin(a),2)
ARCHES={'0':[(7,1),(33,-1),(33,1),(67,-1),(67,1),(97,1),(127,-1),(127,1),(162,-1),(162,1),(187,1),(217,-1),(217,1),(337,-1),(337,1)],'1':[(33,-1),(67,1),(127,-1),(162,-1),(217,1),(244,-1),(307,1),(337,-1)]}
# Root columns stand round the well on every floor. One left the arrival view and two left the ramp landings.
ROOTS=[7,33,67,97,127,162,187,217,244,307,337]
def place_rooms():
    # Opal Atelier turns to face the spring. Quiet garden shrinks and is built new. Paper houses open to the street.
    move_room('A1',-23.3,0,2)
    move_group('TIDEFORM','2',[36.55,35.75,1.5,1.2],('2',-14.6,10.75,2))
    move_group('STRAY','2',[39.3,37.6,.85,.8],('2',-19.4,4.9,2))
    drop_room('REST');new_room('REST','Quiet garden','2',[-35.5,0,12.1,12],4.3,'CARE')
    move_group('PH-W','2',[-16.6,6.2,14.2,1.25],('2',-7.05,.35,2),runs=('A3S/W',))
    move_group('PH-SHELL','2',[-18.5,0,10,6.1],None);move_group('PH-LAMPS','2',[-17,2,34,4.4],None,y=(14.6,16.2))
    rooms['A3S']['b']=[-9.1,0,28.9,7.5]
    # Orchard Trail: the peak slides east, the old lava path is laid again, the camp gathers round Twinmoon Ridge.
    move_group('PEAK','2',[14.1,18.7,6.3,6.2],('2',27.4,16.9,0))
    move_group('OLDPATH','2',[14.2,24.9,11.4,8.8],None)
    move_group('CUBE','2',[16.6,32.3,3.9,3.7],('2',16.6,32.3,0))
    move_group('TWIN','2',[19.05,35.95,2.25,4.2],('2',36.5,23.3,0))
    move_group('LAVABAY','2',[20.4,35.4,1.05,.65],('2',37.85,22.75,0))      # the lava cube bay stays on the south end of the Twinmoon screen
    move_group('TALLY','2',[19.85,36.05,.95,.9],('2',35.2,27.9,0))
    move_group('PACKS','2',[21.3,36.2,1.7,2.4],('2',33.4,23.8,0))
    move_group('PEPPER','2',[24.3,35.5,1,.8],('2',33.6,30.3,0))
    move_group('BRAMBLE','2',[15.9,36,1.4,4],('2',24.55,37.6,0))
    move_group('MUDBERRY','2',[14.5,40.35,9.6,7.2],('2',14.5,37.6,0))
    move_group('A4-TENT','2',[31.9,35.7,2.6,2.4],('2',37.05,28.1,0))
    move_group('A4-POT','2',[34.1,36.35,1.2,1.25],('2',38.3,37.2,0))
    move_group('SCR-A3S','2',[-.25,.95,.4,4.3],None);move_group('SCR-A4','2',[25.95,34.75,10.1,.3],None);move_group('SCR-A3','2',[-27.05,29.95,.45,7.6],None)
    for q in solids:
        if q['l']=='2' and q['k']=='screen' and q['b'][:2]==[-27,30]:q['b']=[-27,33.4,.35,4.1]
    for k in ('A1','A2','A3','A3S','A4','WC2','REED2'):leave_out(k,'fascia','sign','crest')
    leave_out('A3S','floor','back','lid','strips');leave_out('REED2','back');leave_out('WC2','back');leave_out('A1','lid')
    retire_piece('2','park','2',where=lambda q:q['room']=='A1') # no carts stand in the gate
    remove_solids(lambda q:q['l']=='2' and q['k']=='screen' and q['room'] in ('A3S','A4',''))
    # New solid things.
    new_solid('2','post',[33.69,28.01,.3,.3],4.5,'High Orchard fruit')
    new_solid('2','giant',[26.6,28.3,4.4,4.6],4.8,'giant');new_solid('2','peak',[27.9,17.4,5.2,5.4],7,'peak')
    new_solid('2','cube',[17,32.7,3.1,3],3,'cube');new_solid('2','camp',[36.6,23.4,1.4,4],4.3,'ridge');new_solid('2','camp',[33.5,24.1,1.5,1.6],2.3,'packs')
    new_solid('2','letters',[15,38.65,8.4,2.2],2.6,'berry');new_solid('2','rock',[14.6,13.2,1,2],4,'gate W');new_solid('2','rock',[19.4,13.2,1.1,2],4,'gate E')
    new_solid('1','falls',[-2.36,12.6,4.72,.98],1.1,'falls table')
    for a in (-104,-76):new_solid('1','falls',[round(14.95*cos(a*pi/180)-1.0,2),round(28+14.95*sin(a*pi/180)-.4,2),2,.8],.6,'falls wing')
    for l,arr in ARCHES.items():
        for d,q in arr:
            x,z=ring_point(d+q*3.7,14.75-.09*int(l));r=.33-.11*int(l);new_solid(l,'arch',[round(x-r,2),round(z-r,2),2*r,2*r],2.5,f'arch{d}')
    new_solid('2','table',[-34.6,39.7,2.3,1.9],.95,'conductor');new_solid('2','weaver',[-22.95,12.03,2,1.9],2.4,'weaver');new_solid('2','plinths',[-19.3,8.9,8.9,1.5],1.2,'perfume row')
    new_solid('2','theatre',[6.6,44.9,6.3,.6],4.2,'root theatre')
    new_solid('2','table',[-5.1,4.85,.9,.62],.8,'folding table')
    new_solid('2','terrace',[4.4,46,9.2,5.6],1.6,'terrace')
    new_solid('2','dune',[-35.2,1.05,2.4,2.2],1.5,'dune W');new_solid('2','dune',[-26.4,1,2.6,2.6],1.9,'dune E');new_solid('2','dune',[-35,8.2,2.2,2],1,'dune N')
    for x,z in ((-30.9,9.9),(-28.9,10.1),(-24.8,5)):new_solid('2','pod',[x-.8,z-.8,1.6,1.6],2,'pod')
    new_solid('2','bench',[-32.7,.27,3.3,.7],.5,'window seat')
    for x,z in ((-6.4,3.95),(-2.9,2.95)):
        for q in (-1.2,.75):new_solid('2','house',[x+q,z,.45,1.9],2.8,'paper house')
    for l in '012':
        for d in ROOTS:
            x,z=ring_point(d,14.62);new_solid(l,'root',[round(x-.17,2),round(z-.17,2),.34,.34],6,f'root{d}')
def lay_out():
    place_rooms()
    open_=open_guest_floor('2').difference(Point(0,28).buffer(14.2,quad_segs=24))
    sky=box(27,24,36,33)
    cabins=unary_union([box(-31.8,13,-28.6,16),box(-10.5,48,-7.3,51),box(19.7,48,23,51)])      # the freight cabins lay their own crew plates
    def take(name,shape,ceil=None,drop=.8,**k):
        nonlocal open_
        g=open_.intersection(shape);open_=open_.difference(shape)
        street(name,'2',g.difference(cabins),ceil=ceil,drop=drop,lid=g.difference(sky) if name=='orchard' else g,**k)
    take('tide',Point(0,28).buffer(17.2,quad_segs=16),ceil=19.6,drop=.9)
    take('paper',box(-9.1,7.5,22,12.6),ceil=17.1,drop=.8)
    take('orchard',unary_union([box(-13.7,18,40,56),box(12,0,40,18),box(7.5,12.6,40,18),box(-20,52,40,56)]),ceil=19.62,drop=.9)
    take('cloud',box(-40,0,40,56),ceil=18.2,drop=.9)
    street('paper','2',box_shape(rooms['A3S']['b']),ceil=17.1,drop=.8)
    street('cloud','2',box_shape(rooms['REST']['b']),floor=True,ceil=18.2,drop=.9)
    dress_towers('cloud','2','PL-W','FL-SW','MEP0','ST-SW','ST-NW')
    dress_towers('orchard','2','PL-E','PL-N','MEP1','MEP2','MEP3','ST-SE','ST-NE','FL-NW','FL-NE')
    dress_towers('orchard','2','FL-SE',door='N');dress_towers('paper','2','ST-P')
    # The sun falls on the Trail through the first opening, and on the spring through the second.
    skylights.extend([[27,24,9,9],[-9,19,18,18]])
    place_walls();place_railings();place_small_things();place_signs();place_maps();place_people();place_jobs()
def place_walls():
    f=lambda land,a,b,h,kind:land_wall(land,'2',a,b,h,kind)
    f('cloud',(-39.95,17),(-39.95,14.1),5.4,'relief');f('cloud',(-39.95,11.9),(-39.95,9),5.4,'relief')
    f('cloud',(-39.95,43),(-39.95,36),5.4,'plain')
    f('cloud',(-25.95,18),(-25.95,29.6),5.4,'shop');f('cloud',(-25.95,33.6),(-25.95,37.45),5.4,'niche');f('cloud',(-25.95,40.05),(-25.95,42),5.4,'relief');f('cloud',(-25.95,48.2),(-25.95,52),5.4,'relief');f('cloud',(-26.05,52),(-26.05,48.2),5.4,'niche');f('cloud',(-26.05,37.45),(-26.05,33.6),5.4,'relief');f('cloud',(-26.05,42),(-26.05,40.05),5.4,'plain')
    f('cloud',(-25.6,42),(-14,42),5.4,'living');f('cloud',(-14,42),(-14,47.9),5.4,'niche')
    f('cloud',(-14,52),(-16.3,52),5.4,'relief');f('cloud',(-18.7,52),(-26,52),5.4,'shop');f('cloud',(-26,52),(-35.5,52),5.4,'niche')
    f('paper',(19.8,.35),(-9.1,.35),5,'living')
    f('orchard',(26.4,11.5),(26.4,9),5.4,'plain');f('orchard',(35.5,11.5),(26.5,11.5),5.4,'living')
def place_railings():
    railing('orchard','2',[(39.8,43),(39.8,9)])
    railing('cloud','2',[(-39.8,55.25),(-20.8,55.25)]);railing('orchard','2',[(20.8,55.25),(39.8,55.25)]);railing('orchard','2',[(39.8,55.2),(39.8,52.1)])
def place_small_things():
    def p(kind,land,x,z,ang=0,**k):put(kind,land,'2',x,z,ang,**k)
    C,P,O,T='cloud','paper','orchard','tide'
    # Tide ring, facing the spring
    p('bench',T,-18.6,33.9,E_);p('bench',T,8.6,44.2,S_);p('bench',T,19.3,19.6,W_);p('bin',T,-19.2,30.4,E_);p('bench',T,-18.6,21.6,E_)
    p('bin',T,3.62,46.4,S_);p('aed',T,3.72,47.4,S_);p('map',T,-5,47.7,S_);p('clock',T,-3.4,47.9,S_)
    p('map',T,-19.4,23.4,E_);p('map',T,19.2,23.5,W_);p('clock',T,-18.4,30.4,E_);p('clock',T,19.8,32.2,W_)
    # Cloud Garden
    p('bin',C,-25.2,18.6,E_);p('safety',C,-24.9,21.2,E_);p('bench',C,-21.05,17.6,W_)
    p('tree',C,-19.6,17.6);p('tree',C,-16.6,37.0);p('lamp',C,-18.6,12.9);p('lamp',C,-23.6,33.8);p('lamp',C,-23.3,35.6);p('planter',C,-13.2,40.8,E_)
    p('cartbay',C,-18.6,40.55,E_);p('bin',C,-24.25,41.15,S_);p('bench',C,-22.2,41.1,S_);p('bin',C,-36.6,16.4,S_);p('bin',C,-19.6,19.9,E_);p('water',C,-24.9,34.4,E_)
    p('bench',C,-37.6,36.05,N);p('bin1',C,-36.0,36.05,N);p('aed',C,-39.5,40.6,E_);p('bin1',C,-39.3,11.4,E_);p('perch',C,-38.4,16.2,S_);p('map',C,-34.4,52.6,N);p('planter',C,-27.9,16.6,S_);p('bin',C,-28,54.6,S_);p('bench',C,-32,54.6,S_);p('bench',C,-24,54.6,S_);p('lamp',C,-21,54.7)
    # Paper Lane
    p('bin',P,-8.6,8.1,N);p('bin',P,-.9,8.1,N);p('lamp',P,-4.4,8.1);p('lamp',P,.4,8.1);p('lamp',P,6.4,8.1);p('lamp',P,12.4,8.1);p('bench',P,3.4,7.95,N);p('bench',P,9.4,7.95,N);p('planter',P,-2.6,7.95,N)
    p('bin',P,14.9,8.2,N);p('tree',P,17,8.1);p('water',P,21.6,9.55,N);p('safety',P,-7.4,.95,N);p('aed',P,20.7,9.45,N);p('stall',P,14.6,4.2,W_)
    # Orchard Trail
    p('tree',O,24,14.6);p('bin',O,25.8,12.7,N);p('lamp',O,21.7,13);p('bench',O,23.4,17.6,E_);p('lamp',O,25.4,20.6);p('planter',O,39,40.4,W_)
    p('cartbay',O,22.1,21.6);p('bin',O,21.2,23.9,S_)
    p('perch',O,34.4,22.7);p('perch',O,34.8,21.2);p('bench',O,38.1,33.8,E_);p('perch',O,38.4,31.4,E_);p('bin',O,36.7,34.4,E_);p('lamp',O,36.4,30.4);p('map',O,35.75,18.7,E_);p('map',O,26.6,54.9,S_);p('aed',O,37.2,52.4,N)
    p('safety',O,37.6,9.55,N);p('bench',O,38.8,20.4,E_);p('bin1',O,38.9,18.6,E_);p('water',O,30.6,11.95,N);p('bench',O,38.35,16.7,E_)
    p('perch',O,18.4,30.6);p('lamp',O,25.35,37.3);p('bench',O,24.9,34,E_);p('bin',O,24.7,46.2,W_)
    p('tree',O,21.4,45.4);p('water',O,23.75,47.5,S_);p('safety',O,26.6,52.5,N);p('bench',O,30,54.6,S_);p('bin',O,33,54.6,S_);p('lamp',O,23.6,54.6)
    p('tree',O,-9.8,44.6);p('planter',O,-7.6,46.2,S_);p('bin',O,-13.3,45.4,E_);p('bin',O,14.45,39.3,W_);p('safety',O,-11,47.4,S_)
    for x in (-12.6,12.6):p('bin',O,x,53.9,S_)
    p('bench',O,16.4,54.6,S_);p('bench',O,-16.4,54.6,S_)
    for q,h in (((-21,13.4),4.3),((-27.6,30.6),4.2),((-20,37.6),4.4),((-30,14.6),4.4),((-13,14),4.3)):p('pendant',C,*q,y=h)
    for i,(x,z) in enumerate(((-6,5.6),(-2,5.9),(2,5.5),(6,5.9),(10,5.5),(14,5.9),(18,5.6),(-7.6,3.3),(-3.4,2.6),(12.6,2.6),(16.4,3.1))):p('pendant',P,x,z,y=3.5+.35*(i%3))
    for x,z in ((22.6,15.6),(24.6,26.6),(31.6,35),(37.6,28.6),(22,34.8),(10.4,44.4),(-6.4,46)):p('pendant',O,x,z,y=4.6)
    # second paving before the way into the Crystal Choir
    courts.append(dict(land='cloud',level='2',x=-25.4,z=38.75,ang=E_,r=2.2,rows=3))
    place_figures()
def place_figures():
    # Finished characters on stands, by land; the small ones share a glass case.
    def stand(kind,land,x,z,ang,*who):
        put(kind,land,'2',x,z,ang)
        for name,y,scale in who:put('fig_'+name,'','2',x,z,ang,y=y,s=scale)
    put('fig_hushery','','2',-29.4,3.1,N,y=.16);new_solid('2','plinth',[-30.45,2.15,2.1,1.9],3,'figure');new_solid('2','stage',[-17.36,13.14,4.92,1.92],1.6,'dress runway')
    stand('plinth','paper',13.4,6.3,N,('sporelight_drifter',.45,1));stand('plinth','paper',17.2,5.6,N,('thornwail',.45,.874))
    stand('plinth','cloud',-28.4,20,E_,('lullabane',.45,1));stand('plinth','cloud',-28.4,27,E_,('lanterngrin',.45,.976))
    stand('case','cloud',-23.55,31.9,N,('crinkleton',1.05,.3),('nova_twinkle',1.55,.29),('pluvia_grey',.55,.262))
    stand('case','tide',-26.8,49.65,W_,('vitreel',1.55,.262),('puffpet',1.05,.35),('trunkle',.55,.336))
    stand('case','cloud',-34.6,50.7,E_,('bow_spectra',1.05,.233));stand('podium','cloud',-17.3,18.4,N,('big_compact',.4,.938))
def place_signs():
    s=lambda kind,land,x,y,z,ang,text='',**k:signs.append(dict(kind=kind,land=land,level='2',x=x,y=y,z=z,ang=ang,text=text,**k))
    hang=lambda land,x,z,ang,lines,y=2.95:signs.append(dict(kind='hang',land=land,level='2',x=x,y=y,z=z,ang=ang,drop=1.2,lines=[dict(text=t,arrow=a,icon=i) for t,a,i in lines]))
    # the brass line once round the ring, bulging with the walk in the south
    ring=[]
    for k in range(73):
        a=pi/2-k*pi*2/72;x,z=16.2*cos(a),28+16.2*sin(a)
        if z<16.2 and abs(x)<11:x,z=x*1.055,28+(z-28)*1.055
        ring.append([round(x,2),round(z,2)])
    routes.append(dict(level='2',path=ring))
    hang('orchard',4.6,46.9,S_,[('Sky Train',-pi/2,'train'),('High Orchard',3*pi/4,'info')])
    hang('cloud',-20.4,14.4,E_,[('Quiet Garden',0,'info'),('Cloud Room',pi/4,'info')])
    s('shop','star',-16.3,4.35,12.2,N,'Opal Atelier');s('shop','cloud',-25.72,4.55,31.6,E_,'Cloud Room');s('shop','cloud',-25.42,4.3,38.75,E_,'Crystal Choir');s('shop','tide',-26.3,4.3,38.75,W_,'The Spring',w=2.2);s('shop','orchard',30.7,4.75,34.55,S_,'High Orchard')
    gates.append({'from':'cloud','to':'paper','level':'2','x':-9.3,'z':10,'ang':-pi/2,'w':3.6,'h':3.6,'depth':1.2,'names':['Paper Lane','Cloud Garden']})
    s('exit','cloud',-39.6,2.7,10.3,E_,arrow=0);s('exit','orchard',37.75,2.9,42.7,S_,arrow=0)
def place_maps():
    """Map boards at the forks that had neither a sign nor a map in sight: level, land, x, z, turn."""
    for level,land,x,z,ang in (('2','paper',-4,8,pi/2),('2','cloud',-14.5,40.5,pi/2),('2','orchard',12.5,41.5,0),('2','orchard',23,37,pi),('2','cloud',-20.3,32.55,pi),('2','orchard',30,26,pi/2),('2','paper',15.5,12.5,pi),):put('map',land,level,x,z,ang)

def place_people():
    for w in walks: # the Loop's lane steps out behind the Falls table
        if w['level']=='1' and w.get('closed') and len(w['path'])>12:w['path']=[[round(x*k,2),round(28+(z-28)*k,2)] for x,z in w['path'] for k in [1+.055*(z<16.2 and abs(x)<11)]]
    walk=lambda path,n,seed,**k:walks.append(dict(level='2',path=[list(p) for p in path],n=n,seed=seed,**k))
    walk([(round(16.3*cos(tau*i/28),2),round(28+16.3*sin(tau*i/28),2)) for i in range(28)],18,41,closed=True)
    walk([(-7,10.6),(19,10.6)],8,42,closed=False)
    walk([(-25.2,15.25),(-19.2,15.25)],3,43,closed=False)
    g=lambda x,z,ang,kind,seed:groups.append(['2',x,z,ang,kind,seed])
    g(30.5,20.1,W_,dict(type='watching',n=8,r=4.2),44);g(28.3,30.6,S_,dict(type='watching',n=5,r=3.9),45);g(18.6,33.8,E_,dict(type='watching',n=3,r=2.6),46)
    g(-30.9,22.4,S_,dict(type='watching',n=5,r=3.2),47);g(-16.9,16.9,S_,dict(type='friends',n=3),48);g(-18.6,15.6,E_,'pair',49)
    g(9.3,2.1,N,'pair',50);g(18.6,11.9,N,'family',51);g(0,53.6,N,dict(type='friends',n=4),52);g(-6,53.7,N,'family',53);g(7,53.8,N,'pair',54)
    g(-20.2,36.6,E_,'pair',55);g(34.6,33.2,E_,'family',56);g(24.6,51,W_,'pair',57);g(-29,40.6,N,'pair',58);g(10.4,42.9,N,'pair',59)
def place_jobs():
    # One light switch for each land, by the staff way in, with the job spot in front of it.
    for land,x,z,ang,name,dx,dz in (('cloud',-34.2,16.2,N,'Cloud Garden lights',0,.55),('orchard',18.95,47.8,S_,'Orchard Trail lights',0,-.55),('paper',25.7,9.2,N,'Paper Lane lights',0,.55),('tide',-20.4,31,E_,'Upper spring lights',.55,0)):
        put('switch',land,'2',x,z,ang);add_job('power','2',x+dx,z+dz,ang,name,land=land)
    j=lambda kind,x,z,ang,note,**k:add_job(kind,'2',x,z,ang,note,**k)
    j('fill',33.9,43.5,E_,'Fill the trail wall from the freight landing');j('fill',35.3,26.2,E_,'Hang packs at base camp');j('fill',0,1.9,S_,'Fill the paper shelf')
    j('face',5.2,2.25,N,'Fold three display boxes');j('face',-29.4,25,W_,'Straighten the plush at the pit');j('mop',-21.5,6.5,W_,'Polish the jewel glass')
    j('hand',30.7,37.6,N,'Water the orchard bed');j('mop',6,53.4,N,'Sweep blossom off the platform');j('hand',30.5,24.1,S_,'Top up the ore cart at Ember Peak')
    j('wind',-3.4,46.8,N,'Wind the platform clock');j('bin',3.6,46.3,N,'Empty the sorting bins');j('bin',25.8,13.7,S_,'Empty the sorting bins')
    j('fetch',22.1,19.3,N,'Bring back the stray carts');j('hand',33,43.1,S_,'Reset the lifting toy');j('scan',-31,40,N,'Find a puzzle box for an order');j('pick',34.0,45.5,E_,'Pick a day pack')
