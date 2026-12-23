import math
"""Level 0 from the front door to the spring and the west plaza. Owner of this file: the Front seat.
Four places: the Keel (the way in, under the hull of the sixth boat), the Post Office (tills, collection, guest care),
Pipe Row (the Sluice and its water works) and the Lagoon (reeds, baths, the clean pool). What is modelled new for them
is in park/land-front.mjs and park/front-*.mjs."""
from ..layout_kit import *
from shapely.geometry import Polygon
W_=box(-40,0,13,41).union(box(-40,41,-14,52.5))

def lay():
    floors();care();tills();plaza();little();people();outside();lagoon();creatures();serve();signage();wayfinding();stamps();seedlings();grin();tryits();lastrooms()

def floors():
    # One floor in one place: the crew's freight rooms and the care court are taken out before the streets are cut.
    crew_=unary_union([Polygon(q['outline'],q['holes']) for q in lands if q['level']=='0' and q['land']=='crew'])
    area0=guest('0').difference(crew_);area=area0.intersection(W_)
    hub=Point(0,28).buffer(17,quad_segs=24)
    keel=box(-7,0,3.65,12.2)
    core=box(-40,12.5,-26.6,18.8)
    west=box(-40,16.3,-14,38.6).union(core)
    tide=area.intersection(hub).difference(keel)
    pipe=area.intersection(west).difference(hub)
    star=area.difference(unary_union([hub,keel,west,box(-40,38.6,-14,52.5),box(-14,34,40,57)]))
    calm=area.difference(unary_union([hub,keel,west,star]))
    land('tide','0',keel)
    land('tide','0',tide,ceil=5.62,drop=.5)
    land('tide','0',calm,ceil=5.62,drop=.5)
    land('pipe','0',pipe,ceil=5.62,drop=.6)
    # The care court and Collect share one starry ceiling, from the glass to the ring round the spring.
    care_=box(3.65,0,22,8).union(area0.intersection(box(13,8,26.6,15.4))).difference(hub)
    land('star','0',star.union(care_),ceil=5.62,drop=.45)
    for k,parts in dict(S1=('floor','back','fascia','sign','crest','lid','strips'),S1F=('floor','back','fascia','sign','crest','lid','strips'),
            HELP=('floor','back','fascia','sign','crest','lid','strips'),REED0=('sign','fascia','crest')).items():strip(k,*parts)
    land('star','0',box(-35.5,0,-7,12.5),ceil=4.98,drop=.34)
    # Brass lines where one place hands over to the next.
    arc=lambda r,a,b,n=14:[[round(r*cos(radians(a+(b-a)*i/n)),3),round(28+r*sin(radians(a+(b-a)*i/n)),3)] for i in range(n+1)]
    borders.append(dict(land='tide',level='0',path=arc(17,222,293),w=.36))
    borders.append(dict(land='pipe',level='0',path=arc(17,143,220),w=.36))
    borders.append(dict(land='pipe',level='0',path=[[-28,38.6],[-14.6,38.6]],w=.36))
    borders.append(dict(land='star',level='0',path=[[-26.4,16.3],[-14.4,16.3]],w=.36))
    borders.append(dict(land='star',level='0',path=[[26.4,9.2],[26.4,15.2]],w=.3))
    # The water line runs in from the plaza, under the boat, to the spring.
    streams.append(dict(level='0',path=[[-3,.1],[-2.72,2],[-2.72,11],[-2.9,13.6]],w=.44))
    medals.append(dict(land='tide',level='0',x=.4,z=12.6,r=1.0))
    medals.append(dict(land='star',level='0',x=-17.3,z=11.5,r=1.15))
    medals.append(dict(land='pipe',level='0',x=-17.4,z=28,r=1.2))
    # Half-rounds of other paving beside the way in, for people who stop to watch the spring.
    for s in (-1,1):courts.append(dict(land='tide',level='0',x=s*10.9,z=17.1,ang=s*.7854,r=2.3,rows=3))
    dress('star','0','ST-SW','ST-P',door='N')
    dress('pipe','0','FL-SW','DW-SW','MEP0','GREASE')
    dress('pipe','0','PL-W')
    dress('tide','0','ST-NW')

def wall(b,h=2.9,tag=''):solid('0','screen',b,h,tag=tag)

def care():
    """The Keel, Collect and guest care."""
    # The way in: 6.4 m clear. West a cart cove and one long toy window, east the opening to Collect and a second window.
    wall([-6.95,6.4,3.3,5.0],tag='Window block');face('tide','0',(-3.65,6.4),(-3.65,11.4),2.85,'shop');face('tide','0',(-3.65,11.4),(-6.95,11.4),4.9,'plain')
    face('tide','0',(-6.9,6.4),(-3.7,6.4),2.85,'niche')
    wall([3.65,6.1,.6,5.3],tag='Window wall');face('tide','0',(3.65,11.4),(3.65,6.1),2.85,'shop')
    face('star','0',(4.25,6.3),(4.25,7.7),3.6,'plain')
    for x in (-3.65,3.2):
        for z in (.35,6.0):solid('0','post',[x,z,.45,.4],2.9)
    # Collect: straight in from the door, one long counter that faces it.
    cluster('pickupdesk','0',[7.3,4.9,5.2,1.3],('0',8.15,1.1,3));shift('0','help','Pickup',[8.4,1.2,.8,4.85])
    # The two care rooms turn round and open on the court.
    cluster('carerooms','0',[13.9,1.0,8.0,6.72],('0',13.9,2.5,2))
    shift('0','suite','First aid',[14.0,2.52,3.8,5.2]);shift('0','suite','Calm',[18.0,2.52,3.8,5.2])
    # Thirty lockers by the court, thirty by the Rail door, the parcel hold in the store behind the counter.
    cluster('lockersA','0',[8.15,.1,3.05,.95],('0',4.27,8.2,3))
    cluster('lockersB','0',[11.2,.1,3.05,.95],('0',39.05,12.0,1))
    shift('0','locker','60',[4.27,8.2,.62,3.0]);retire('0','locker','12')
    solid('0','locker',[39.37,11.3,.6,3.0],2,'Guest lockers','HELP','')
    wall([4.25,7.7,4.15,.2],3.6,'Hall north');wall([12.0,6.5,.12,1.4],3.6,'Staff door jamb')
    solid('0','counter',[8.4,7.32,3.6,.6],1.05,'Guest care hatch','CARE','HELP')
    face('star','0',(8.4,7.9),(4.3,7.9),4.9,'relief');face('star','0',(4.3,7.7),(8.4,7.7),3.6,'niche')
    put('orderboard','','0',6.35,8.5,NORTH);put('orderboard','','0',6.2,7.1,SOUTH)
    job('hand','0',9.55,3.7,WEST,'Collect: scan the code, find the slot, check the bag, hand it over')
    job('fetch','0',11.4,2.4,EAST,'Hold racks: find the order by number')
    job('restock','0',11.4,5.9,EAST,'Shelve parcels from the crew lift by pickup time')
    job('sort','0',13.2,4.0,EAST,'Late, wrong or cancelled orders')
    job('hand','0',10.5,6.7,NORTH,'Guest care hatch: returns, lost guests, chair hire')
    job('scan','0',31.05,13.4,EAST,'Take parcels off the crew lift')
    # Goods waiting for their owners: number bands on the racks match the ticket.
    for i,z in enumerate((1.5,3.62)):put('stagerack','','0',11.34,z+.2,WEST)
    put('lockers_pick','','0',15.6,.66,NORTH);put('totestack','','0',17.5,.62,NORTH);put('totestack','','0',18.3,.62,NORTH);put('pickcart','','0',20.6,.95,WEST)
    put('chillhold','','0',9.9,.72,NORTH);put('frozenhold','','0',11.2,.72,NORTH);put('radiorack','','0',12.5,.62,NORTH)
    for b in ([10.98,1.3,.7,3.65],[14.3,.3,4.4,.7],[9.25,.31,3.75,.7]):solid('0','rack',b,2)
    put('scanner','','0',7.55,1.5,WEST);put('ticket','','0',4.15,7.25,0)
    put('bench','star','0',5.75,7.3,SOUTH);solid('0','kiosk',[5.4,3.35,1.9,.2],1,'Lane rail');solid('0','kiosk',[4.5,4.9,.9,.9],.8,'Try it table');solid('0','screen',[3.95,.5,2.6,.16],3.7,'Seat corner');put('perch','star','0',6.2,1.0)
    put('clock','star','0',7.9,7.35,0)

def tills():
    """Six staffed tills, a ring of self-pay points and an open way out for anyone with nothing to pay for."""
    for t in ('6','7','9','10'):retire('0','counter',t)
    retire('0','queue',where=lambda q:q['room']=='S1' and (q['b'][0]>-22 or q['b'][1]>8))
    retire('0','park','12')
    cluster('till8','0',[-18.95,2.0,2.9,8.85],('0',-23.75,2.0,0),y=(-1,3.35));shift('0','counter','8',[-23.2,3,.7,3])
    # The kiosk that showed sweets is retired with the food; the pins move nearer the way out.
    cluster('sweetkiosk','0',[-18.2,13.4,5.4,2.0],None,y=(-1,3.6))
    cluster('pins','0',[-10.6,8.9,1.2,2.2],('0',-11.85,8.4,0),y=(-1,3),runs=('S1/I',))
    cluster('oldposts','0',[-13.8,11.6,2.8,1.5],None,y=(-1,5.6));cluster('scarfling','0',[-10.9,12.6,3,2.8],('0',-22.0,12.6,0))
    solid('0','kiosk',[-20.4,5.35,.5,.5],1.2,'Helper post')
    solid('0','kiosk',[-18.35,5.15,2.1,2.1],1.5,'Self pay ring')
    solid('0','kiosk',[-21.8,13.6,2.2,2.2],2,'Scarfling')
    solid('0','screen',[-18,14,5,1.3],3.3,'Send home desk');face('pipe','0',(-13,15.3),(-18,15.3),3.3,'relief')
    for z in (3.7,5.2,6.7):put('queue','star','0',-14.0,z,EAST)
    for x in (-20.6,-19.1):put('queue','star','0',x,9.4,0)
    solid('0','screen',[30.35,14.26,1.4,.6],2.9,'Bag pegs')
    # South-east stair hall: relief on the outer wall, a map by the door and one bin.
    face('star','0',(39.9,11.9),(39.9,9.05),5.2,'relief');put('map','star','0',39.62,10.1,WEST);put('bin','star','0',36.1,10.05,EAST)
    face('star','0',(-35.5,.5),(-35.5,12.4),4.0,'relief')
    job('till','0',-33.75,4.5,EAST,'Checkout lanes 1 to 6: scan, bag, wrap')
    job('help','0',-20.0,5.6,EAST,'Self pay: help, check a wrong scan')
    job('fetch','0',-13.6,1.0,SOUTH,'Load forgotten items and take them back across the park')
    job('fill','0',-8.9,6,EAST,'Refill the capsule wall');job('fill','0',-12.7,9.5,EAST,'Refill pins and stickers')
    job('wrap','0',-15.5,13.4,NORTH,'Send home desk: wrap, label, drop in the tube')
    job('open','0',0,1.4,SOUTH,'Open up: doors, ribs, checkouts, orrery. Last thing at night the other way round')
    job('open','0',-17.25,1.4,SOUTH,'Unlock the pay doors')

def plaza():
    """Pipe Row: the Sluice opens at its corner, the lift tower becomes the filter house."""
    q,=[q for q in solids if q['room']=='S3' and q['b']==[-31.8,18.8,3.65,.24]]
    retire('0','screen',where=lambda p:p is q)
    cluster('sluicepane','0',[-31.85,18.75,3.75,.35],None,y=(-1,5.7))
    solid('0','trough',[-28.0,20.4,.92,8.6],.5,'Settling run')
    face('pipe','0',(-28.0,18.85),(-28.0,29.2),5.0,'works');face('tide','0',(-28,38.7),(-28,41.95),4.6,'living')
    gates.append(dict(**{'from':'star','to':'pipe'},level='0',x=-23.9,z=17.0,ang=0,w=4.6,h=3.3,depth=1.2,names=['Pipe Row','Star Post']))
    for x in (-27.0,-21.6):solid('0','gate',[x if x<-25 else -21.6,16.3,.8,1.4],4)
    solid('0','wheel',[-24.0,23.75,3.2,.85],3.4,'Filter wheel')
    # Clean water lands in a jade pool at the Lagoon arch.
    # The way from the ring to the Reed baths and the Lagoon stays open, 2 m wide: the pool lies along the reed wall instead.
    solid('0','pool',[-25.65,40.25,2.7,1.55],.5,'Jade pool')
    cluster('lagoon end shelf','0',[-27.25,43.45,.7,2.1],('0',-28.6,43.45,2),y=(-1,3),runs=('S7/E',))
    # The Pond: the riser is the wall of the way in, and a short screen beside it. 1.4 m from there to the first cabin.
    for q in solids:
        if q['b'][:2]==[26.8,8.2] and q['l']=='0':q['b']=[26.8,8.2,2.2,2.28]      # 1.3 m past the first cabin
    strip('WC0','back');solid('0','screen',[28.62,11.9,1.93,.12],2.56,'Pond screen')
    face('tide','0',(-26,42),(-14,42),4.6,'living');wall([-26,41.9,12,.1],4.6)
    face('tide','0',(-14,42),(-14,51.9),4.6,'relief')
    job('mop','0',-26.3,24,WEST,'Goo splashes at the Settling Run');job('wind','0',-26.4,20.9,WEST,'Turn the inlet valve')
    job('mop','0',-24,47,0,'Reed baths: soap, rolls, sign the card, three floors');job('fill','0',-30.0,14.6,WEST,'Receipt rolls and bags off the freight lift')

def little():
    """Bins, seats, water, clocks, maps, lamps, safety points."""
    P=lambda k,l,x,z,a=0,**o:put(k,l,'0',x,z,a,**o)
    # Keel
    for x,z in ((-6.45,2.1),(-5.6,2.1)):put('cartrow','','0',x,z,NORTH)
    for z in (4.5,5.1,5.7):put('basketstack','','0',-6.5,z,EAST)
    solid('0','carts',[-6.9,.75,1.75,2.7],1);solid('0','baskets',[-6.9,4.2,.8,1.9],1)
    P('wash','tide',-4.4,.66,NORTH)
    P('map','tide',-4.95,11.72,NORTH);P('safety','tide',4.65,11.75,NORTH)
    # Post Office
    P('bin','star',-22.6,1.0,NORTH);P('bin1','star',-12.6,1.0,NORTH);P('bin1','star',7.95,.95,WEST)
    P('safety','star',-21.35,.86,NORTH)
    solid('0','kiosk',[-11.35,11.5,.9,.24],1.9,'Show board');P('clock','star',-12.6,1.7,0)
    P('bench','star',-10.8,13.0,0);P('planter','star',-13.0,13.0,0)
    P('bin','star',-26.2,14.5,EAST)
    # The care court: somewhere to sit in sight of the counter, round the guest care mascot under his lantern.
    P('aed','star',8.22,8.4,NORTH);P('bench','star',6.6,8.95,NORTH);P('planter','star',9.4,11.5,0);P('bench','star',9.4,12.3,NORTH);P('tree','star',7.6,11.6)
    
    for b in ([15.05,10.6,1.3,3.7],[17.45,10.6,1.3,3.7],[16.35,10.6,1.1,1.3],[16.35,13.0,1.1,1.3]):solid('0','kiosk',b,2,'Meeting star')
    P('plinth','star',16.9,12.45);P('fig_ollo','star',16.9,12.45,SOUTH,y=.45)
    P('map','star',13.3,13.6,WEST);P('clock','star',13.2,11.0,SOUTH);P('water','star',26.05,13.6,WEST);P('planter','star',21.0,12.2,EAST)
    P('safety','star',22.4,9.75,NORTH);P('lamp','star',20.6,10.4);P('lamp','star',12.0,14.6);P('perch','star',12.0,11.6);P('perch','star',11.9,12.6);P('perch','star',13.0,12.3)
    P('bench','star',17.9,8.42,NORTH)
    for x,z in ((15.9,9.6),(19.9,9.6),(11.2,10.2),(23.4,11.6)):P('pendant','star',x,z,y=5.1)
    for x in (-30.2,-25.4,-15.8,-10.6):P('pendant','star',x,10.6,y=4.5)
    for x in (-24.0,-19.4):P('pendant','tide',x,40.3,y=4.3)     # the pendulum of park/big-tick.mjs swings at x -15.5
    for x,z in ((6.0,2.6),(6.0,5.2),(11,2.6),(11,5.2)):P('pendant','star',x,z,y=4.6)
    # Pipe Row
    P('lamp','pipe',-20.75,18.2);P('lamp','pipe',-20.3,34.6);P('lamp','pipe',-14.9,37.4)
    P('bin','pipe',-22.4,31.8,NORTH)
    P('water','pipe',-20.25,31.0,EAST);P('safety','pipe',-24.55,29.6,WEST)
    P('bench','pipe',-14.9,34.2,WEST)
    P('planter','pipe',-19.2,17.3,0)
    P('tree','pipe',-22.4,35.9);P('perch','pipe',-24.4,35.6);P('perch','pipe',-23.6,37.0);P('perch','pipe',-21.2,36.9)
    P('clock','pipe',-19.2,36.2) ;P('bin1','pipe',-29.2,16.9,0)
    # Lagoon and baths
    P('bin','tide',-14.7,41.35,SOUTH);P('bench','tide',-18.2,41.2,SOUTH);P('water','tide',-20.2,41.3,SOUTH);P('lamp','tide',-25.85,41.68)
    P('lamp','tide',-9.4,16.4);P('bin1','tide',-6.3,11.72,NORTH);P('bin1','tide',4.0,49.1,EAST);P('bin1','tide',13.75,24,1.287);P('bin1','tide',-14,24.5,-1.326)
    # Paper towels: a can on the way out of both bathroom blocks, on every floor, and one by the way out of the Cloud Room.
    for l,reed,pond in (('0','tide','star'),('1','clock','midway'),('2','cloud','orchard')):
        put('bin1',reed,l,-18.36,47.9,WEST);put('bin1',pond,l,29.36,9.35,EAST)
    put('bin1','cloud','2',-27.36,34.0,WEST);job('bin','0',30.31,9.35,WEST,'Change the bag')

    # One light switch for each place, where its crew come in.
    put('switch','tide','0',-3.86,11.56,NORTH,wall=True);job('power','0',-3.86,12.2,SOUTH,'The Keel and Lagoon lights',land='tide')
    put('switch','star','0',13.83,4.75,WEST,wall=True);job('power','0',13.3,4.75,EAST,'Star Post lights',land='star')
    put('switch','pipe','0',-29.06,14.5,WEST,wall=True);job('power','0',-29.7,14.5,EAST,'Pipe Row lights',land='pipe')

def people():
    G=lambda x,z,a,k,s:groups.append(['0',x,z,a,k,s])
    walks.append(dict(level='0',path=[[1.85,1.5],[1.85,12.6]],closed=False,n=5,seed=5))
    walks.append(dict(level='0',path=[[-17.4,20.2],[-17.4,37.0]],closed=False,n=9,seed=8))
    G(-17.35,8.6,SOUTH,{'type':'queue','n':4},3);G(-33.0,6.5,SOUTH,{'type':'queue','n':3},4);G(-28.15,6.5,SOUTH,{'type':'queue','n':4},6);G(-23.35,6.5,SOUTH,{'type':'queue','n':2},9)
    G(-8.9,5.4,EAST,'family',7);G(-25.7,20.05,0,'family',12)
    G(7.5,3.4,EAST,{'type':'queue','n':3},14);G(14.0,12.4,EAST,'family',15);G(20.9,8.9,WEST,'pair',16)
    G(-22.4,23.2,SOUTH,{'type':'watching','n':5,'r':2.6},17)
    G(-19.0,40.0,0,'friends',19)
    crowds.append(dict(level='0',seed=21,spots=[dict(x=5.4,z=1.0,ang=NORTH,pose='sit'),dict(x=6.2,z=1.0,ang=NORTH,pose='sit',age='child'),dict(x=5.3,z=7.2,ang=SOUTH,pose='sit'),dict(x=6.15,z=7.2,ang=SOUTH,pose='sit',age='child')]))

def lastrooms():
    """First aid and the Drive Up bays: the crew at work there. Bays, hand-over spots and the cart path stay as the crew plan has them."""
    put('crew_stocker_kneel','','0',16.4,4.4,-.75)
    put('crew_stocker_lift','','0',-75.72,9.0,WEST,y=-.02);put('crew_picker_reach','','0',-75.5,18.35,WEST,y=-.02);put('crew_host_wave','','0',-75.3,31.0,WEST,y=-.02)
    # The pack room keeps its people where they stood, now in the park's own crew uniforms.
    for k,x,z,a in (('picker_reach',-60.9,11.6,NORTH),('clerk_stand',-62.5,16.0,WEST),('host_stand',-62.0,22.3,NORTH),('stocker_stand',-52.0,12.0,EAST)):put('crew_'+k,'','0',x,z,a)
def stamps():
    """The passport's fourteen posts, each where a guest pauses: by a map or a bench. The arm is its own part, so it can move."""
    for land,level,x,z,ang in (('tide','0',12.8,49.01,0),('star','0',38.02,10.1,-pi/2),('pipe','0',-27.0,36.4,pi),('dig','0',-37.2,54.4,pi),
            ('yard','0',16.4,53.09,pi),('market','1',14.9,11.01,pi),('clock','1',-26.41,57.65,0),('collect','1',0.8,54.04,pi),('midway','1',19.4,30.81,pi),
            ('paper','2',13.5,12.5,pi),('cloud','2',-21.75,33.22,pi),('orchard','2',11.7,42.89,0),('crew','0',-41.0,26.0,-pi/2),('under','B',-49.15,34.6,pi/2)):
        put('stamp',land,level,x,z,ang);put('stamparm',land,level,x,z,ang)
def seedlings():
    """One plant in every land: a sprout below, a bush on the Station and the Loop, a young tree in the Attic."""
    for land,level,x,z in (('tide','0',11.14,50.12),('star','0',38.02,12.1),('pipe','0',-26.61,34.44),('dig','0',-35.24,54.79),('yard','0',14.4,53.09),('market','1',14.9,9.21),
            ('clock','1',-26.41,55.85),('collect','1',2.65,54.81),('midway','1',19.4,29.01),('paper','2',13.5,14.3),('cloud','2',-19.53,36.55),('orchard','2',13.66,43.28),
            ('under','B',-50.26,36.26),('crew','0',-41.0,35.3)):
        put('seedling',land,level,x,z)
    put('seedling','grin','G',-20.5,65.3)
def grin():
    """The theatre's side door, named for someone sitting in the seats. It hangs on the drape that covers the door."""
    solid('G','plant',[-39.62,73.58,.66,.8],2.4,'Understudy')
    signs.append(dict(kind='hang',land='midway',level='G',x=-23.45,y=2.45,z=71.0,ang=-pi/2,drop=.3,lines=[dict(text='Side door',arrow=0,icon='exit')]))
def tryits():
    """Something to try in every room that had nothing (park/tryit.mjs): a stand with a rail to lean on beside it."""
    for key,level,x,z,ang in (('post','0',-16.1,11.8,0),('collect','0',3.6,2.6,pi/2),('ink','0',17.4,60.8,-pi/2),('game','0',-3.55,78.9,pi/2),('cycle','0',17.6,74.9,pi),('canyon','0',27.6,74.9,pi),('skiff','0',27.4,56.6,pi),('skyway','0',32.8,50.6,0),('grin','G',-21.4,62.2,-pi/2),('canteen','1',-13.9,6.0,-pi/2),('dining','1',-13.1,3.8,pi/2),('listen','1',-7.5,61.8,-pi/2),('vault','1',6.2,48.8,pi/2),('midway','1',38,28.6,0),('cove','1',-26.2,34.6,0),('opal','2',-9.55,4.8,-pi/2),('orchard','2',33,35.4,pi),('stage','1',26.8,45.05,pi),('quiet','2',-25.2,12.35,0),('nook','1',13.85,59.05,pi)):
        put('try',key,level,x,z,ang)
    put('trytop','help','0',4.95,5.35,pi/2)
def wayfinding():
    """Map boards at the forks that had neither a sign nor a map in sight (redesign/signs/cover.mjs)."""
    for level,land,x,z,ang in (('0','star',-16,13,-pi/2),('0','tide',16.5,37.5,0),('0','pipe',-37.6,18.45,0),('0','pipe',-23.5,22.5,pi),('0','pipe',-27,38,pi),('0','tide',18,28,-pi/2),):put('map',land,level,x,z,ang)

def signage():
    def hang(land,x,z,ang,lines,y=2.95,drop=.6):
        signs.append(dict(kind='hang',land=land,level='0',x=x,y=y,z=z,ang=ang,drop=drop,lines=[dict(text=t,arrow=a,icon=i) for t,a,i in lines]))
    def sign(kind,land,x,y,z,ang,text='',**k):signs.append(dict(kind=kind,land=land,level='0',x=x,y=y,z=z,ang=ang,text=text,**k))
    LEFT,RIGHT,AHEAD=-pi/2,pi/2,0
    # Coming in: the spring ahead, tills left, the pickup counter right. Going out: the door ahead.
    hang('star',-9.4,14.0,EAST,[('Checkout',-pi/4,'cart'),('Pipe Row',AHEAD,None)],drop=2.0)
    hang('star',-13.0,9.0,WEST,[('Way out',3*pi/4,'exit')],y=3.2,drop=1.2)
    hang('star',10.4,9.6,WEST,[('Guest care',RIGHT,'firstaid'),('Lockers',pi,None)],y=2.8,drop=.8)
    hang('pipe',-19.0,30.2,NORTH,[('Star Post',AHEAD,'cart'),('Way out',AHEAD,'exit')],drop=2.0)
    hang('tide',-20.0,39.8,SOUTH,[('Reed Baths',LEFT,'wc'),('Agate Lagoon',LEFT,None)],drop=2.0)
    # Upstairs: the same board at the four corners of each ring and opposite each public lift, and the two bathroom
    # names over their doors in the Attic. Arrows follow the walk (redesign/r5/touch/gen.mjs).
    for level,land,x,z,ang,lines in (
        ('1','market',-10,14,-3*pi/4,[('Bathrooms',-pi/4,'wc'),('Lifts',pi,'lift'),('Checkout',pi,'cart'),('Way out',pi,'exit')]),
        ('1','midway',10,14,-pi/4,[('Bathrooms',pi/4,'wc'),('Lifts',0,'lift'),('Checkout',-3*pi/4,'cart'),('Way out',0,'exit')]),
        ('1','clock',-10,42,-pi/4,[('Bathrooms',-pi/4,'wc'),('Lifts',0,'lift'),('Checkout',pi,'cart'),('Way out',pi,'exit')]),
        ('1','collect',10,42,-3*pi/4,[('Bathrooms',pi,'wc'),('Lifts',pi,'lift'),('Checkout',3*pi/4,'cart'),('Way out',0,'exit')]),
        ('2','paper',-10,14,-3*pi/4,[('Bathrooms',pi,'wc'),('Lifts',pi,'lift'),('Checkout',pi,'cart'),('Way out',pi,'exit')]),
        ('2','orchard',10,14,-pi/4,[('Bathrooms',0,'wc'),('Lifts',0,'lift'),('Checkout',-3*pi/4,'cart'),('Way out',0,'exit')]),
        ('2','cloud',-10,42,-pi/4,[('Bathrooms',0,'wc'),('Lifts',0,'lift'),('Checkout',pi,'cart'),('Way out',pi,'exit')]),
        ('2','orchard',10,42,-3*pi/4,[('Bathrooms',pi,'wc'),('Lifts',pi,'lift'),('Checkout',3*pi/4,'cart'),('Way out',0,'exit')]),
        ('1','market',-18.4,28,-pi/2,[('Bathrooms',-pi/4,'wc'),('Checkout',pi/2,'cart'),('Way out',pi/2,'exit')]),
        ('1','midway',18.4,28,pi/2,[('Bathrooms',-3*pi/4,'wc'),('Checkout',-pi/2,'cart'),('Way out',-pi/2,'exit')]),
        ('1','collect',0,46.4,pi,[('Bathrooms',pi/2,'wc'),('Checkout',pi/2,'cart'),('Way out',pi/4,'exit')]),
        ('2','cloud',-18.4,28,-pi/2,[('Bathrooms',-pi/4,'wc'),('Checkout',pi/2,'cart'),('Way out',pi/2,'exit')]),
        ('2','orchard',18.4,28,pi/2,[('Bathrooms',-3*pi/4,'wc'),('Checkout',-pi/2,'cart'),('Way out',-pi/2,'exit')]),
        ('2','orchard',0,46.4,pi,[('Bathrooms',pi/2,'wc'),('Checkout',pi/2,'cart'),('Way out',pi/4,'exit')]),):
        signs.append(dict(kind='hang',land=land,level=level,x=x,y=2.95,z=z,ang=ang,drop=1.2,lines=[dict(text=t,arrow=a_,icon=i) for t,a_,i in lines]))
        way={t:math.atan2(math.sin(a_-ang),math.cos(a_-ang)) for t,a_,i in lines}      # the same arrows, painted underfoot
        signs.append(dict(kind='disc',land=land,level=level,x=x,y=.02,z=z,ang=0,shell=way['Bathrooms'],till=way['Checkout'],out=way['Way out']))
    signs.append(dict(kind='shop',land='cloud',level='2',x=-17.5,y=3.66,z=52.1,ang=pi,text='Reed Baths'))
    signs.append(dict(kind='shop',land='orchard',level='2',x=30.4,y=3.9,z=11.6,ang=pi,text='Pond Baths'))
    # Beside every public stair door on every landing: where the flight goes. One name per place, as on the big signs.
    for x0,z0,door,names,lands_ in ((-40,0,1,('Star Post','Canopy Market','Cloud Garden'),('star','market','cloud')),(-40,43,-1,('Tide Court','Clockwork Garden','Cloud Garden'),('tide','clock','cloud')),
            (35.5,0,1,('Star Post','The Midway','Orchard Trail'),('star','midway','orchard')),(35.5,43,-1,('Tumble Yard','The Midway','Orchard Trail'),('yard','midway','orchard')),
            (22,0,1,('Star Post','The Midway','Paper Lane'),('star','midway','paper'))):
        for l in range(3):
            z,ang=(z0+9.2,pi) if door>0 else (z0-.2,0)
            signs.append(dict(kind='stairs',land=lands_[l],level=str(l),crest=lands_[min(l+1,2)],x=x0+2.25+(-1.68 if (x0,l)==(35.5,0) else 1.68),y=2.45 if (x0,l)==(22,2) else 1.62,z=z,ang=ang,   # clear of the map board and the switch panel
                              up=names[l+1] if l<2 else None,down=names[l-1] if l else None))
            if l:signs.append(dict(kind='refuge',land=lands_[l],level=str(l),x=x0+2.25-1.68,y=0,z=z,ang=ang))
    sign('door','tide',-4.42,2.05,5.94,SOUTH,'Crew only')
    for i,x in enumerate((-33.72,-31.32,-28.92,-26.52,-24.12,-21.72)):sign('floor','star',x,0,9.7,0,str(i+1))

def lagoon():
    """Outside of the paint shop, where people choose between the scary show and the quiet way round: half painted, still wet."""
    put('stepladder','','0',-27.2,52.75,NORTH);put('mopset','','0',-26.35,52.55,NORTH)
    job('fix','0',-28.6,53.2,SOUTH,'Finish the mural: match the blue, no drips on the floor')

def creatures():
    """The figures of the Sluice and the Lagoon: a row along the goo tank, three inside the paint shop, three on the reed wall."""
    for slug,land,x,z,a,s in (('geyser','pipe',-35.55,23,EAST,1),('wrack','pipe',-35.55,27.2,EAST,1),('plasmo','pipe',-35.55,31.4,EAST,1),
        ('isolde_coldfire','tide',-33.05,48.05,EAST,1),('tidebauble','tide',-33.05,49.15,EAST,1),
        ('drainspout','tide',-22.05,41.05,SOUTH,.958),('brine','tide',-16.05,41.1,SOUTH,.925)):
        put('plinth',land,'0',x,z,a);put('fig_'+slug,land,'0',x,z,a,.45,s)
    put('fig_countess_driftbell','tide','0',-23.95,41.02,SOUTH,.5,.8)   # she dances over the jade pool
    put('podium','pipe','0',-34.8,20.2,EAST);put('fig_big_gloop','pipe','0',-34.8,20.2,EAST,.4,.913)
    put('case','tide','0',-33.25,50.35,EAST)
    for slug,y,s in (('polyp',1.05,.336),('lagoon',1.55,.323),('puddle',.55,.35)):put('fig_'+slug,'tide','0',-33.25,50.35,EAST,y,s)

def outside():
    """The road front, the open fire lane and the paved way from the pay doors to the cars."""
    face('star','0',(10.6,0),(22,0),4.4,'shop')
    # Glass from the ground to the band over it, toys standing in the windows, and one pair of pay doors.
    for b in ([-35.5,.05,16,.6],[-15,.05,8.1,.6]):solid('0','screen',b,4.4,'Shopfront')
    solid('0','screen',[6.2,.05,4.3,.24],4.4,'Shopfront');solid('0','screen',[10.6,.05,11.3,.2],4.4,'Shopfront')
    # Pay doors to the cars: crossing on the open lane, then a path through stall G17 with the cart shelter in G18.
    put('trolleys_out','','0',-20.5,-18.2,0);put('cartrow','','0',-21.1,-17.6,0);put('cartrow','','0',-20.3,-17.6,0);put('bin_out','','0',-20.4,-14.4,EAST,y=-.01)
    for z in (-12,-19.6):put('lamp_out','','0',-15.2,z,0,y=-.01)
    for x in (-19.0,-15.5):put('bollard_out','','0',x,-9.6,0)
    job('fetch','0',-4.55,3.0,WEST,'Nest the carts from the lot, wipe the handles')
    job('face','0',-26,1.3,SOUTH,'Turn the window toys to the road')

def serve():
    # Every bin, fountain and wash stand can be served: stand in front of it, facing it.
    note=dict(bin='Change the bags',bin1='Change the bag',water='Clean the fountain',wash='Refill the soap')
    mine=box(-40,0,13,41).union(box(-40,41,-14,52.5))
    for name,l,x,z,a,y,q in list(props):
        what=name.partition('_')[0]
        if l=='0' and what in note and mine.contains(Point(x,z)):job('bin' if what.startswith('bin') else what,'0',x+.95*sin(a),z-.95*cos(a),a+pi,note[what])
