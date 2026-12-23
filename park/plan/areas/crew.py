"""Crew side (x < -40, levels 0 and 1), the roof garden, the Underway, the freight dock and Drive Up."""
from math import cos, hypot, pi, sin
from shapely.geometry import Point, box
from shapely.ops import unary_union
from .. import railway
from ..layout_kit import (
    EAST, NORTH, SOUTH, WEST, add_job, built_area, dress_towers, drop_room, land_wall, leave_out, move_group,
    move_room, new_solid, parts, put, railing, remove_solids, retire_piece, signs, street, walks,
)
from ..modelled_rooms import exits, floor, floor_slab, rooms, shafts, solids
from ..shapes import box_shape

N,E_,S_,W_=NORTH,EAST,SOUTH,WEST
RACKS=(-57,-53.8,-52.8,-49.6,-48.6,-45.4)          # west edge of each rack column in stock control
def lay_out():
    cut_slabs();lay_ground_floor();lay_loop();lay_underway();lay_attic();place_doors();place_hatches()
    place_small_things();place_rooms();place_power();place_cast();lay_yard();place_signs();place_people();place_jobs();reach_groups()

def part(kind,level,x,z,ang=0,**k):
    parts.append(dict(kind=kind,level=level,x=x,z=z,ang=ang,**k))
    if kind=='partition' and not k.get('y'):new_solid(level,'partition',[x,z,k['w'],k['d']],k['h'])
def crew_floor(l,ceil,less=None):
    g=floor_slab(l).intersection(box(-70,0,-40.15,90)).difference(built_area(l))
    if less:g=g.difference(less)
    street('crew',l,g,ceil=ceil,drop=.45)

def cut_slabs():
    # Underway landings of the two north cores, which move with the station.
    for tag,at in (('ST-N2',[8,75]),('FL-N',[4.8,78.2])):
        shafts[('B',tag)]=[*at,*shafts[('B',tag)][2:]]
        for q in solids:
            if q['l']=='B' and q['tag']==tag:q['b']=list(shafts[('B',tag)])
    exits['B']['N2'][1]=73.7
    # The spur follows them, and an east link turns the Underway into a ring.
    floor['B']+=[[8,82,6,5],[4,72,4,10.5],[34,18,6,24]]
    # Drive Up: bays 1 to 8 stand 1.5 m further out, so runners have a 4.6 m walk. Four more bays across the lane.
    for k in [k for k in railway.STALLS if k.startswith(('Bay','Hold','Berth'))]:railway.STALLS.pop(k)
    for i in range(8):railway.STALLS[f'Bay{i+1:02}']=(-80.5,-74.5,i*4,i*4+4)
    for i in range(4):railway.STALLS[f'Bay{i+9:02}']=(-94,-88,8.5+i*3.5,12+i*3.5)
    for n,z in ((1,62.5),(2,71),(3,78)):railway.STALLS[f'Berth{n}']=(-84,-70,z,z+5)

def lay_ground_floor():
    # The hall slides over the empty strip so its doors meet the berths. A new 5 m bay opens on the east.
    drop_room('SWV')
    move_room('DOCK',-70,60);rooms['DOCK']['b']=[-70,60,26,24]
    move_group('dockwest','0',[-67.2,62,2.2,10],('0',-72.2,62,0))
    street('crew','0',box(-49.4,60,-44.4,84))
    for z in (73.4,76.4,79.4):new_solid('0','rack',[-45.75,z-1.45,1.3,2.9],5,'buffer','WORK','DOCK')
    new_solid('0','post',[-62.47,77.09,.42,.42],3.3,'drop lamp','WORK','DOCK')      # the second one stands on the open apron
    for x,z in ((-62.4,3.9),(-58.4,3.9),(-61,8.4),(-61,16.5),(-57.6,9.4),(-57.4,15.6),(-61,24.4),(-57,24.4)):put('pendant','crew','0',x,z,0,y=3.7)
    part('hall','0',0,0);part('packroom','0',0,0)
    for z in (10.2,14.9,18.05):new_solid('0','bench',[-63.7,z-.55,5.4,1.1],2.5,'pack','WORK','DUG')
    for z in (15.7,18.55):new_solid('0','shelf',[-65.34,z-1.35,.7,2.7],2.3,'ready','WORK','DUG')
    floor['0'].append([-70,84,13,6.4])
    part('waste','0',-70,85);new_solid('0','waste',[-69.9,85.1,8.1,3.3],3.4,'compactor');new_solid('0','waste',[-59.8,86.2,2.6,2.5],3,'baler');new_solid('0','waste',[-62.3,89.3,5.1,.9],1.2,'sorting');new_solid('0','waste',[-67.6,89.3,2.4,.9],1.6,'bales')
    next(q for q in solids if q['tag']=='Inspection')['b']=[-57.5,61,4,3.4]
    part('door','0',-59,84.12,N,land='crew',W=2.76,w=2.1,H=3)
    # Stock control: six columns of racks with three 2.2 m aisles, and working rooms where three sealed blocks stood.
    move_group('opsblocks','0',[-57.6,28.7,13.6,8.2],None)
    for q in solids:
        if q['tag']=='Aerial' and q['k']=='cage':q['b']=[-62,66,13,15.2]    # room for a cart between the frame and the floor machines
    move_group('opsracks','0',[-57.6,43.2,13.3,10.5],None)
    remove_solids(lambda q:q['room']=='OPS' and q['k'] in ('bulk','prep'))
    for i,x in enumerate(RACKS):
        for j,z in enumerate((43.4,48.4)):new_solid('0','bulk',[x,z,1,5],4.9,str(i*2+j+1),'WORK','OPS')
    for b,t in (([-56.9,30.1,4.1,.2],'south'),([-56.9,37.2,1.3,.2],'north'),([-53.65,37.2,.85,.2],'north'),([-56.9,30.3,.2,6.9],'west'),([-53,30.3,.2,6.9],'east')):
        new_solid('0','cold',b,3,t,'WORK','OPS')
    new_solid('0','cold',[-56.6,30.4,.7,6.6],2.3,'shelves','WORK','OPS')
    new_solid('0','returns',[-52.4,30.4,2.9,1],2,'','WORK','OPS');new_solid('0','returns',[-52.6,33,.95,3.9],1.6,'bench','WORK','OPS')
    crew_floor('0',5.62)
    f=lambda a,b,kind,h=5.4:land_wall('crew','0',a,b,h,kind)
    # Crew street, shop side: one long wall, a new picture every few steps.
    f((-40.2,40.1),(-40.2,34.8),'relief');f((-40.2,34.8),(-40.2,24),'works');f((-40.2,24),(-40.2,18.1),'relief');f((-40.2,15.9),(-40.2,11.8),'plain')
    f((-43.8,11.05),(-49.5,11.05),'works')                      # fire pump room
    f((-49.45,11.2),(-49.45,26),'works')                        # pack room, back of the cold stores
    f((-58.4,26.05),(-65.5,26.05),'plain')                     # pack room, north side
    f((-65.5,43.95),(-63,43.95),'plain') if False else None
    f((-57,55.55),(-65.5,55.55),'relief')                       # briefing room, seen from the dock
    f((-40.2,52),(-40.2,49.2),'plain')
    f((-44.4,71.7),(-44.4,69.6),'niche');f((-44.4,65.3),(-44.4,60.1),'works')      # clean bay in the dock hall

def lay_loop():
    # Show control: the wall of the day, the desk with two chairs, the low rail to the crew street.
    part('cueroom','1',-59.43,34,E_)
    put('crew_driver_sit','','1',-56.9,32.81,W_+.62);put('crew_technician_reach','','1',-58.5,31.75,W_+.25);put('crew_clerk_stand','','1',-58.42,36.3,W_-.3)
    for b,h,t in (([-59.5,31.05,.45,5.9],4.2,'cue wall'),([-58.7,32.8,1.05,2.4],1.1,'cue desk'),([-58.15,31.5,1.5,1.3],1.1,'cue desk'),([-58.15,35.2,1.5,1.3],1.1,'cue desk'),([-56.1,31.05,.16,1.6],1,'rail'),([-56.1,35.35,.16,1.6],1,'rail')):new_solid('1','fitting',b,h,t)
    move_room('CTRL',-59.5,31);part('costumes','1',-50.8,55.7,W=6.4);new_solid('1','costumes',[-54,54.9,6.4,.95],5)
    part('wardrobe','1',0,0)
    for b,h in (([-45.1,36.2,.68,11.4],2.5),([-49.3,50.2,2.55,.98],1.4),([-52.7,51.9,3.4,1.1],1),([-53.55,49.95,.4,2.1],2.4),*(([-53.4,z-.2,7,.4],2.1) for z in (44,45.8,47.6))):new_solid('1','costumes',b,h)
    for z in (45,51.6):put('pendant','crew','1',-50,z,0,y=5.1)
    part('scope','1',-68.8,20.9,W_)
    crew_floor('1',11.62)
    f=lambda a,b,kind,h=5.4:land_wall('crew','1',a,b,h,kind)
    # South of the stage walk the crew street joins the lane along the Sluice, so it is 4.9 m wide with one long wall.
    f((-42,19.7),(-42,30.7),'relief');f((-40.2,42),(-40.2,39),'plain');f((-40.2,52),(-40.2,49.2),'plain')
    f((-42.1,16.35),(-46.8,16.35),'works')                      # back of the crew kitchen
    # Crew square by the lift: a tree with a round seat, and the harbour behind six metres of glass. A door leads into the changing hall.
    leave_out('LOCK','back')
    part('door','1',-66.2,31.1,N,land='crew',W=2.6,w=1.7,H=5.4);part('partition','1',-70,30.85,w=2.5,d=.15,h=5.5);part('partition','1',-64.9,30.85,w=7.5,d=.15,h=5.5)
    f((-67.55,31.05),(-69.8,31.05),'niche');f((-63.1,31.05),(-64.85,31.05),'plain')

def place_rooms():
    """Backstage of Grin, the fire pumps, the east street, the shore, the portholes and the backs of the dock lifts."""
    for z in (20.4,26.6,34.9,41.2):put('sconce','under','B',39.68,z,W_,y=2.55)
    part('wear','0',0,0,at=[['stand',-49.2,28.9,.045],['stand',-61,11.4,.045],['stand',-60.1,60.4,.13],['turn',-63.4,81.6,.13,3.4,2.2],['turn',-52,57.6,.13,.2,2.4],['path',-72.2,3,.0]])
    part('wear','B',0,0,at=[['turn',35.2,16.2,.05,0,2],['turn',-41.6,38.6,.09,3.2,2.2],['stand',37,30,.045]])
    part('corners','0',0,0);new_solid('0','board',[-69.85,70.55,.5,.9],1.3);put('otree_d','','0',-97.5,28.3,.6,y=-.07)
    part('backstage','G',0,0);part('shiftwall','0',0,0);part('partsrack','B',0,0);part('boardback','B',0,0);part('cabsides','1',0,0);part('pumppair','0',0,0)
    for z in (2.6,6.2):new_solid('0','pumps',[-46.5,z-1.2,1.2,2.4],2);part('pumproom','0',0,0)
    for b,h in (([-41.4,60.3,1.2,3.5],3.9),([-41.3,64.3,.8,4.4],2),([-41.65,69.6,1.45,2.2],2.4),([-41.3,72,1.1,2.5],1.6),([-41.3,74.7,1.1,2.7],1.3),([-44,78.8,.65,1.4],2),([-43.8,81,.7,.7],2)):new_solid('G','stage',b,h)
    for z in (60,66.5,73,79):put('pendant','crew','G',-42.2,z,0,y=4.4)
    new_solid('0','pumps',[-49.5,.1,.6,10.7],4)
    for x,z in ((-47,3),(-47,8)):put('pendant','crew','0',x,z,0,y=4.4)
    for k in ('eaststreet','tideend','ports','liftbacks','spurend'):part(k,'B',0,0)
    for z,w in ((24,5.2),(30,4.4),(36,3.3)):new_solid('B','window',[34,z-w/2,.95,w],3.2)
    new_solid('B','rack',[8.3,86.1,1.9,.8],1.7);new_solid('B','rack',[-51.75,59.8,3.3,.6],2.5);new_solid('B','bench',[-47.95,59.8,3.3,.7],2.5)
    for x,z in ((-48,62.6),(-41.5,57.5)):put('pendant','under','B',x,z,0,y=3.6)
    place_hour_things()
def place_hour_things():
    # What happens when the tide turns, the signs that hang in the yard, the lamps over the bays, and the real goods on the racks.
    part('docktops','0',0,0)
    # The kitchen's west pair of tables made room for the linen closet: supper corner by the games, near the coffee bar.
    for q,b in zip([q for q in solids if q['k']=='table' and q['l']=='1' and -52<q['b'][0]<-51 and q['b'][1]<5],([-69.6,43.3,1.4,.8],[-69.6,44.95,1.4,.8])):q['b']=b
    part('porch','0',0,0);part('photowall','0',-64.45,39.12);part('basedesk','0',0,0);part('recvbacks','0',0,0);part('screens','1',0,0);part('showers','1',0,0);part('wells','1',0,0);part('halls','1',0,0);part('suppertables','1',0,0);part('overdoors','0',0,0);part('linen','1',0,0);new_solid('1','linen',[-52.5,.1,1.95,5.6],4.8);new_solid('1','planter',[-65.5,0,12.95,1.75],1.2);part('washwall','1',0,0)
    part('nookbacks','1',0,0,at=[[-62.75,7.45],[-60.2,7.45],[-54.45,7.45]])
    part('shows','0',0,0,at=[['night',-63.5,36.5,E_],['kind',-62.25,44.06,0],['racks',-57.0,54.5,E_],['thanks',-59.65,25.72,0],['end',-57.76,62.75,E_]])
    part('shows','1',0,0,at=[['glass',-46.2,30.25,pi],['back',-48.21,32.94,.588],['drip',-49.4,22.24,0],['lockers',-54.6,20.54,0],['row',-53.15,20.86,0]])
    # Underway: one big picture for each street, painted or hung there by the crew.
    part('murals','B',0,0,at=[['house',8.22,66.6,E_,8.2,1.32,2.36,'#8a6ad0','#ffd54a'],['odd',-38.22,60.1,W_,5.2,1.32,2.36,'#1c5a4a','#e2b45c'],['fleet',-42.25,11.22,pi,4.2,1.3,2.36,'#23407a','#ff9a52'],['wheels',-44.55,63.78,0,3.9,1.2,2.38,'#ffd54a','#23407a'],['signs',18.74,59.42,0,4.0,.825,2.62,'#5a2a5e','#c4935c'],['cut',39.78,54.2,W_,4.2,1.7,1.95,'#c9a6e6','#8a5b3a']])
    part('stacks','0',0,0,at=[[-86.4,86.9,0,[2,0,3]],[-86.2,89.6,.04,[4,1]]])
    part('whistle','B',0,0);part('horn','0',0,0);part('wakes','2',0,0);part('stock','0',0,0);part('yardsigns','0',0,0);part('baylamps','0',0,0);part('hallmap','0',0,0);part('signpost','B',0,0);part('streetlight','B',0,0)
    for i in range(6):put('basket','under','B',37.25,20.6+i*4,0,y=2.72)
    for i in range(7):put('basket','under','B',3+i*5,54.6 if i%2 else 49.6,0,y=2.72)
    for i in range(6):put('basket','under','B',9.2 if i%2 else 12.8,59+i*4.1,0,y=2.72)
    part('worksmarks','B',0,0);part('rootcorner','B',0,0)
    # Laundry: machine wall north, dirty side west, the island, clean shelves and the rail for the lift east.
    for t in ('Washers','Dryers','Folding'):retire_piece('B','prep',t)
    part('laundry','B',0,0)
    for b,h,t in (([-69.9,39.3,6.3,1.6],3,'drums'),([-69.9,31.75,.95,1.1],1.7,'chute'),([-69.9,33.5,1.0,3.4],1.2,'nets'),([-69.9,37.6,.5,1.5],1.7,'soap'),([-67.05,32.2,1.3,4.75],1.0,'press and table'),([-63.85,35.35,.6,2.8],2.2,'names'),([-63.75,31.9,.5,1.9],1.9,'rail')):new_solid('B','laundry',b,h,t)
    put('pendant','under','B',-66.4,37.9,0,y=3.6)
    # Workshop: the cabin on its lift, the hoist bay, benches and tools on the north wall, mended things and parts in the west.
    retire_piece('B','prep','Bench');retire_piece('B','machine');retire_piece('B','locker','Parts')
    part('workshop','B',0,0)
    for b,h,t in (([-55.65,32.65,4.3,2.6],3.4,'cabin on the lift'),([-54.75,36.5,2.5,.9],1.5,'swing boat'),([-56.7,33.1,.95,.75],1.1,'tool chest'),([-50.45,32.3,.9,1.6],1.7,'hoist'),([-58.4,39.8,8.6,1.1],2.9,'benches'),([-49.7,39.6,1.6,1.3],2.7,'spray corner'),([-59.45,36,.7,4.8],2.9,'parts'),([-59.5,31.6,.6,2.7],2.6,'mended'),([-48.5,36.8,.4,1.9],2.4,'safety')):new_solid('B','workshop',b,h,t)
    for x in (-55.5,-50.9):put('pendant','under','B',x,38.2,0,y=3.6)
    for x,z in ((-57.4,34.6),(-53.4,36.2)):put('pendant','under','B',x,z,0,y=3.6)
    for x,z in ((-12.5,59.3),(25.2,59.9),(28.8,59.9)):put('pendant','crew','B',x,z,0,y=3.6)   # two break corners: faces stay readable after dark
    new_solid('B','lost',[-22.6,47.1,5.2,.65],2.9,'lost property');new_solid('B','tray',[-35.4,48.5,1.95,2.05],2.4,'note tray');new_solid('B','rack',[2.2,47.1,3.2,.6],1.5,'wet shoes')
    new_solid('B','float',[30.7,47.7,4.7,2.1],2.2,'float at rest');new_solid('B','sign',[29.4,50.3,1.2,.4],1.2,'float card');new_solid('B','chair',[12.75,62.25,1.2,5.0],1.2,'root corner')
    part('bayrings','0',0,0);part('backs0','0',0,0);part('backs1','1',0,0);part('orders','B',0,0);part('supper','2',0,0,y=-.05)
    part('front','0',0,0);part('kitchenbay','1',0,0);part('baytops','0',0,0);new_solid('B','post',[-35.7,34.1,.6,.6],3.6,'signpost')
    for k in ('DUG','FIRE','HUSH','CAFE'):leave_out(k,'sign')
    part('flip','0',-57.4,79.4,W_,h=5.0,rod=3);part('flip','0',-62.6,43.6,W_,h=3.55,rod=1.4)
    new_solid('0','board',[-64.4,83.4,3.6,.35],3.2,'hall map');new_solid('0','post',[-64.6,8.7,.55,.5],1.4,'check')
    new_solid('2','shed',[-54.1,51.6,2.9,.95],2.3,'garden tools');new_solid('2','barrel',[-51.15,51.6,1,.95],1.2,'rain')
def lay_underway():
    # Plant gallery: three empty rooms become one window on the works under the Goo Sluice.
    for k in ('WET','GOO','PUMP'):leave_out(k,'floor','back','fascia','sign','crest','lid','strips')
    part('plant','B',0,0);part('lifts','B',0,0);part('roots','B',0,0)
    for x,z in ((-59.2,30.55),(-40,39.9),(-44.6,45.1),(-44.4,16.1),(-35,12.55),(-31.3,12.55),(35.5,12.4),(-13.95,47.6),(16.2,47.6),(4.35,77.8),(-52.2,55.8),(-44.1,55.8)):new_solid('B','post',[x-.17,z-.17,.34,.34],3.6,'liftsign')
    for x in (-33.4,-23.2,-13.4):new_solid('B','tank',[x-2.4,20.3,4.8,4.8],3.4,'','WORK')
    for x in (-28.3,-18.3):new_solid('B','pump',[x-1.2,21.7,2.4,1.5],1.6)

def lay_attic():
    """The roof garden is level with the Attic. Both crew stairs now come up to it, and two staff doors lead in."""
    floor['2']+=[[-44.4,3.4,4.4,52],[-65.7,3.4,21.3,3],[-65.7,49.6,21.3,3]]
    path=unary_union([box(-65.7,3.4,-40.2,6.4),box(-44.4,3.4,-40.2,55.4),box(-65.7,49.6,-40.2,52.6)])
    street('crew','2',path,y=.03)
    for z in (4.9,51.1):part('door','2',-65.75,z,E_,land='crew',W=3,w=1.9,H=3.4)
    part('door','2',-40.12,13,E_,land='cloud',W=3,w=2,H=5.4);part('door','2',-40.12,54,E_,land='paper',W=3,w=2,H=5.4)
    for z0,z1 in ((9,11.5),(14.5,52.5),(55.45,55.6)):part('partition','2',-40.15,z0,w=.15,d=round(z1-z0,2),h=7.55)
    for z in (11.5,52.5):part('partition','2',-40.15,z,w=.15,d=3,h=2.15,y=5.4)
    railing('crew','2',[(-40.3,.5),(-69.6,.5)]);part('garden','2',0,0,y=-.05);part('gardenwall','2',0,0,y=-.05)
    for z0,z1 in ((21.6,31.8),(33,43.6)):new_solid('2','bed',[-40.85,z0,.6,z1-z0],2.8)
    new_solid('2','herbs',[-40.95,11.95,.75,4.3],1.7)

    c=lambda kind,x,z,ang=0,**k:put(kind,'crew','2',x,z,ang,y=-.03,**k)
    p=lambda kind,x,z,ang=0,**k:put(kind,'','2',x,z,ang,y=-.03,**k)
    for z in (9.5,18,26.5,35,43.5):c('bench',-44.9,z,E_);c('lamp',-44.8,z+2.4)
    for z in (13.6,30.4,47.2):c('bin' if z!=30.4 else 'planter',-44.9,z,E_)
    c('tree',-46.4,22.2);c('tree',-46.4,39.2);c('water',-41,17.4,W_);c('safety',-40.9,20.4,W_);c('stall',-52,3.4,N)
    for x in (-62,-56):c('lamp',x,7.2)
    for x,z in ((-46.6,8.2),(-46.8,30.2)):p('crewtable',x,z,.4)
    c('clock',-41.2,47.6,W_);p('noticeboard',-41,10.2,W_)
    q=lambda pose,x,z,ang:put(pose,'','2',x,z,ang,y=-.03)
    q('crew_clerk_stand',-52,2.6,N);q('crew_picker_stand',-49.2,4,S_);q('crew_host_stand',-43,24.6,WEST);q('crew_stocker_push',-42.4,46,S_);q('crew_technician_stand',-43.4,30,E_)

def place_doors():
    dress_towers('crew','0','CREW',door='S');dress_towers('crew','0','ST-CS','ST-CN');dress_towers('crew','0','OPS0','OPS1',door='W');dress_towers('crew','0','WL-W',door='E')
    dress_towers('crew','1','CREW',door='W');dress_towers('crew','1','ST-CS','ST-CN');dress_towers('crew','1','OPS0','OPS1',door='W');dress_towers('crew','1','WL-W',door='E')
    # Dirty loads leave by DK0, clean ones by DK1; both now open onto the dock floor.
    dress_towers('crew','0','FL-DK0','FL-DK1',door='N',h=3.3)
    side=dict(CREW='S',OPS0='S',OPS1='W')
    side.update({'WL-W':'S','DW-SW':'S','FL-SW':'S','FL-SE':'S','FL-NW':'S','FL-NE':'S','FL-N':'S','FL-DK0':'S','FL-DK1':'S','ST-SW':'N','ST-SE':'N','ST-NW':'N','ST-NE':'N','ST-N2':'S'})
    for t in dict.fromkeys(k for (a,k) in shafts if a=='B'):dress_towers('under','B',t,h=3.95,door=side.get(t))
    # Staff doors in the long partition. Front looks at the shop. The old line of partitions is replaced by this one.
    remove_solids(lambda q:q['k']=='partition' and abs(q['b'][0]+40.15)<.01 and q['l'] in '012')
    line=lambda l,z0,z1,h=5.55:part('partition',l,-40.15,z0,w=.15,d=round(z1-z0,2),h=h)
    door=lambda l,z,land,W=3,w=2,H=5.4,**k:part('door',l,-40.12,z,E_,land=land,W=W,w=w,H=H,**k)
    door('0',10.2,'tide',W=2.4,w=1.7);line('0',0,9);line('0',11.4,16.02);line('0',17.98,52.4)
    door('0',54,'dig',W=3.2)
    door('1',18.2,'market');line('1',0,3.5);line('1',5.5,16.7);line('1',19.7,20.6)
    door('1',4.5,'market',W=2,w=1.3)
    part('door','1',-38.55,38.7,N,land='clock',W=2.9,w=2,H=5.4);line('1',38.6,52.5)
    door('1',54.1,'clock',W=3.2);line('1',55.7,56)
    # Vestibules: the inner door is never in line with the outer one, so nobody sees through.
    part('door','0',-42.4,11.05,N,land='crew',W=2.8,w=1.9,H=5.4);part('door','0',-43.84,9.85,W_,land='crew',W=2.3,w=1.3,H=5.4);part('partition','0',-43.78,8.7,w=3.6,d=.12,h=5.5)
    part('door','0',-43.6,53.6,W_,land='crew',W=2.6,w=1.8,H=5.4);part('partition','0',-42.25,52.2,w=2.05,d=.12,h=5.5);part('partition','0',-43.6,55.8,w=2.15,d=.12,h=5.5)
    part('partition','0',-43.73,54.9,w=.12,d=.9,h=5.5)

def place_hatches():
    """The room between every freight lift and the riser beside it: cage bays, bin store, empties and a mop behind the land's own front."""
    def nook(tag,l,skin,side,other,x0,x1,z0,z1,kind='relief',H=5.4):
        xm=(x0+x1)/2;w=x1-x0
        part('door',l,xm,z1 if side=='N' else z0,N if side=='N' else S_,land=skin,W=round(w-.04,2),w=2.1,H=H)
        far=[(x0,z0),(x1,z0)] if side=='N' else [(x1,z1),(x0,z1)]          # the other long side is a wall of its street
        if other:land_wall(other,l,*far,H,kind)
        plan_=[x0,z0,w,z1-z0];new_solid(l,'hatch',[x0+.05,z0+.05 if side=='N' else z1-.2,w-.1,.15],H,tag)
        street('crew',l,box_shape(plan_),ceil={'0':5.62,'1':11.62,'2':16.6}[l],drop=.4)
        back=z0+.55 if side=='N' else z1-.55;a=N if side=='N' else S_
        put('rollcage','',l,x1-.5,back,a);l=='0' and tag!='FL-SW' or put('totestack','',l,x1-.5,(z0+z1)/2+.2,W_);put('bin1','crew',l,x1-1.2,back,a);put('mopset','',l,x0+1.1,back,a)
    nook('FL-SW','0','tide','N','star',-31.8,-28.6,13,16)
    nook('FL-SW','1','market','N','market',-31.8,-28.6,13,16,'shop');nook('FL-SW','2','cloud','N','cloud',-31.8,-28.6,13,16)
    nook('FL-NW','0','dig','N',None,-10.5,-7.3,48,51,H=4.6);nook('FL-NE','0','tide','S',None,19.7,23,48,51,H=4.6)
    # On the Loop the gaps beside these two lifts are the ways north, so their hatch rooms stand in front of the lift doors instead.
    for tag,x,land_ in (('FL-NW',-12,'clock'),('FL-NE',18.1,'midway')):
        part('hatch','1',x,48,S_,land=land_,W=3.9,D=2.35,H=3.7);[new_solid('1','hatch',[x+u,z,w,d],3.7,tag) for u,z,w,d in ((-1.95,45.65,.4,2.35),(1.55,45.65,.4,2.35),(-1.55,45.65,.45,.6),(1.1,45.65,.45,.6))]
        put('rollcage','','1',x-1.1,47.4,S_);put('totestack','','1',x-1.25,46.6,E_);put('bin1','crew','1',x+1.25,47.3,W_)
    nook('FL-NW','2','orchard','S','orchard',-10.5,-7.3,48,51);nook('FL-NE','2','orchard','S','orchard',19.7,23,48,51)
    for l,land_ in (('1','midway'),('2','orchard')):
        part('hatch',l,33.4,15,N,land=land_,W=4.6,D=2.35,H=3.7);[new_solid(l,'hatch',b,3.7,'FL-SE') for b in ([31.1,15,.4,2.35],[35.3,15,.4,2.35],[31.5,16.75,.7,.6],[34.6,16.75,.7,.6])]
        put('rollcage','',l,34.9,15.8,N);put('totestack','',l,34.9,16.35,W_);put('bin1','crew',l,31.9,15.9,E_)
    part('door','0',6.4,74.5,S_,land='yard',W=3.2,w=2.4,H=4.9)
    # Way through from the crew street to the dumbwaiter and the south-west freight lift, behind the Star Post wall.
    part('door','0',-40.12,17,E_,land='tide',W=1.96,w=1.6,H=5.4)

def place_small_things():
    p=lambda kind,l,x,z,ang=0,**k:put(kind,'',l,x,z,ang,**k)
    c=lambda kind,l,x,z,ang=0,**k:put(kind,'crew',l,x,z,ang,**k)
    # ---- Dock
    for i,z in enumerate((73.4,76.4,79.4)):p('rack_full_'+'abc'[i],'0',-45.1,z,W_)
    for x,z in ((-47,63),(-47,70),(-47,77),(-57,63),(-63,63),(-67.5,73),(-67.5,80.5)):c('pendant','0',x,z,0,y=6.2)
    p('dockdoor','0',-44.55,67.4,W_)                         # through to the Grin stage dock
    for x,z,k in ((-53,58,'pallet_a'),(-48.35,79.5,'pallet_c'),(-48.35,77.8,'floatpallet')):p(k,'0',x,z,.05)
    p('lifttruck','0',-48.4,75,S_);p('pallettruck','0',-68.7,74.2,S_)
    p('wrapper','0',-51.6,82.6,S_);p('scale','0',-46.2,61.6,W_)
    c('bin','0',-45.5,64.4,W_);p('bale','0',-55.6,60.5);c('safety','0',-69.55,69.3,E_);part('office','0',-48.9,80.6)
    # ---- Stock control
    for i,x in enumerate(RACKS):
        for j,z in enumerate((45.05,48.05,51.05)):p('rack_full_'+'abc'[(i+j)%3],'0',x+.5,z,W_ if i in (1,3,5) else E_,s=[1,1,.86])
    for x,k in ((-56.5,0),(-52.8,1),(-48.6,2),(-44.9,3)):
        for z,a in ((43.45,S_),(52.72,N)):p('rackend','0',x,z,a,s=[.8 if k in (0,3) else 1.5,1.1,1])
    p('stepladder','0',-52.8,53.95);p('stepladder','0',-48.6,53.95);p('scanner','0',-52.8,42.55)
    # cold room: glass panels, a wide door, a wall of shelves inside
    for z in (31,32.2,33.4,34.6,35.8,36.6):
        p('coldpanel','0',-56.85,z,W_);p('coldpanel','0',-52.85,z,E_)
    for x in (-56.2,-55,-53.8,-53.4):p('coldpanel','0',x,30.15,S_)
    p('colddoor','0',-55.1,37.25,N,s=[1.4,1,1]);p('coldpanel','0',-53.1,37.25,N,s=[.42,1,1])
    for i,z in enumerate((31.6,33.7,35.8)):p('shelfbay_full_'+'abc'[i],'0',-56.3,z,E_)
    p('chillhold','0',-53.4,31.4,W_);p('frozenhold','0',-53.4,32.7,W_)
    # returns bench
    p('returns','0',-51.1,30.75,N);p('workbench_crew','0',-52.05,34,E_);p('workbench_crew','0',-52.05,35.95,E_);p('partsbins','0',-49.4,36.6,S_)
    # pick carts, order board, controller
    for i in range(3):p('pickcart','0',-48+i*1.1,31.2,N);p('pickcart','0',-48+i*1.1,33.1,N)
    p('cartrow','0',-45.2,36,N);p('orderboard','0',-46.6,29.95,S_);p('timeclock','0',-49.2,30.25,S_)
    p('showdesk','0',-61.3,35.42,N);c('bin','0',-58,54.4,E_) if False else None
    # ---- Crew street and strip
    c('bin','0',-40.95,21.2,W_);c('water','0',-40.95,28.4,W_);c('aed','0',-40.9,31.8,W_);c('bin','0',-40.95,37.2,W_)
    p('noticeboard','0',-41,25.4,W_);c('bench','0',-41,23.2,W_);c('clock','0',-41.2,33.4,W_);c('map','0',-64,30.5,S_)
    c('bin','0',-64.5,26.95,N) if False else c('bin','0',-62.4,30.6,S_)
    for z in (13.5,18.5,23.5,28.5,33.5,38.5):c('pendant','0',-42.6,z,0,y=5.1)
    for x in (-47,-52,-57,-61):c('pendant','0',x,28.1,0,y=5.1)
    new_solid('1','table',[4.2,54.04,.5,1.26],.92,'mended')  # the console on books
    p('mopset','0',-40.75,49.4,W_);p('cleancart','0',-41.25,51.75);c('bin1','0',-40.8,50.45,W_)
    p('rollcage','0',-41,53,W_);p('cartonstack','0',-41.4,55.2,W_) if False else None
    # ---- Loop
    c('tree','1',-66.5,34,0,s=1.1)
    for a in (-.35,.42,1.2,1.97,2.75):c('perch','1',-66.5+1.6*cos(a),34+1.6*sin(a),pi/2+a)   # all on the north side: the way in from the door in the south stays open
    c('clock','1',-69.4,31.4,E_);c('bin','1',-69.4,36.7,E_);c('map','1',-69.4,33.2,E_);p('noticeboard','1',-61.9,36.6,S_);c('water','1',-60.3,36.6,S_);p('coffeebar','1',-69.4,39,E_)
    for z in (13.2,17.2):c('bench','1',-68.8,z,W_)
    c('planter','1',-68.9,15.2,W_)
    for z in (41.65,):c('bench','1',-68.1,z,W_)
    c('bin1','1',-66,12.2,W_);c('safety','1',-65.9,18.9,W_) if False else None
    c('bin','1',-43.1,16.8,N);c('safety','1',-41.25,29.4,E_);c('water','1',-41.2,27.4,E_);c('bench','1',-41.15,24.4,E_);c('clock','1',-40.95,39.6,W_);p('costumerail','1',-41.3,46.6,W_) if False else None
    p('mirror_crew','1',-41,31.2,0,y=5.1);p('mirror_crew','0',-43,42.2,0,y=5.1)
    for z in (18,22.5,27,31.5,36):c('pendant','1',-39.4,z,0,y=5.1)
    for x,z in ((-66.6,31.8),(-66.6,37),(-68,14),(-68,42)):c('pendant','1',x,z,0,y=5.1)
    p('toolwall','1',-41,53.2,W_) if False else p('rollcage','1',-41,51.6,W_)
    # ---- Underway
    u=lambda kind,x,z,ang=0,**k:put(kind,'under','B',x,z,ang,**k)
    u('bin',-36,39.4,S_);u('water',-47.6,37.2,E_);u('map',-47.55,34.6,E_);u('bench',-47.6,29.2,E_);u('bin',-56.8,23.4,S_);u('safety',-47.7,22.4,E_)
    for z in (21.5,38.6):u('bench',39.5,z,W_)
    u('bin1',39.5,24,W_);u('safety',39.6,36,W_);u('map',34.5,40.4,E_);u('water',39.5,34,W_)
    # Work light first: one lamp every six metres over every path, colour only as an accent.
    seen=[]
    for x,z,w,d in floor['B']:
        nx=max(1,round(w/6.2));nz=max(1,round(d/6.2))
        for i in range(nx):
            for k in range(nz):
                a,b=x+w*(i+.5)/nx,z+d*(k+.5)/nz;q=Point(a,b).buffer(.7)
                if any(hypot(a-e,b-g)<4.6 for e,g in seen) or any(q.intersects(box_shape(s_['b'])) for s_ in solids if s_['l']=='B' and s_['solid']) or (-38<a<-8 and 18<b<28):continue
                seen.append((a,b));u('pendant',round(a,2),round(b,2),0,y=3.6)
    u('bin1',5.45,18.2,W_)   # outside the break niche, whose way in is narrow
    for x in (-13.4,24.6):u('bin1',x+5,61.4,S_)
    u('bench',4.5,76.4,E_);u('bin',12.6,86.55,S_);u('map',13.6,72.6,W_);u('safety',13.75,85.2,W_)
    for x in (-12,18):p('rollcage','B',x+2.6,50.4,N);p('totestack','B',x-2.5,50.5)

def place_power():
    """The opening shift starts at the all-lands board, opposite the time clock. Crew side and Underway have a switch of their own."""
    part('power','0',-61.9,26.55,N);add_job('power','0',-61.9,27.9,S_,'Wake the whole park',land='all')
    put('switch','crew','0',-40.66,13.1,W_);add_job('power','0',-41.3,13.1,E_,'Crew campus lights',land='crew')
    put('switch','crew','1',-41.52,22.9,E_);add_job('power','1',-40.9,22.9,W_,'Crew campus lights',land='crew')
    put('switch','under','B',-47.8,20.6,E_);add_job('power','B',-47.2,20.6,W_,'Underway lights',land='under')

def place_cast():
    """Retired pieces of the collection live in the crew rooms, each on a stand with its own lamp."""
    p=lambda kind,l,x,z,ang=0,**k:put(kind,'',l,x,z,ang,**k)
    p('fig_big_windup','0',-68.6,30.2,2.4)
    p('fig_puddle','1',-69.2,29.9,E_)

def lay_yard():
    part('layby','0',-95.5,15.5,E_,y=-.12);put('crew_host_stand','','0',-94.95,14.1,E_,y=-.07)
    p=lambda kind,x,z,ang=0,**k:put(kind,'','0',x,z,ang,y=-.07,**k)
    # Lay-by for guests who come early or late, beside the way in.
    for i in range(3):p('bay_out',-111+i*6,31.7,W_) if False else None
    for x in (-114,-108,-102,-96):p('kerb',x+1,33.15,0)
    p('lotsign_out',-114.8,32.6,S_);p('lotsign_out',-95,32.4,S_);p('bin1_out',-95.6,33.8);p('charger_out',-104.9,33.4,S_);p('charger_out',-110.9,33.4,S_)
    # The dry garden between the way in and the crew wing.
    for x,z,k in ((-72.6,-3,'boulder_a'),(-70.4,-4.4,'boulder_b'),(-74.4,-1.8,'shrub_a'),(-76.4,-3.2,'shrub_c'),(-79,-2.4,'boulder_c'),(-71.4,-1.6,'shrub_b')):p(k,x,z,x*.7)
    # Runner walk: seats, bins, a place to be handed your order on foot.
    p('bin_out',-70.75,13.9,W_) if False else p('bin_out',-70.7,26.4,W_);p('bench_out',-70.7,8.2,W_) if False else p('bench_out',-70.6,6.4,W_)
    p('handoff',-70.9,2.6,W_);p('lockerwall_out',-70.75,24.4,W_) if False else None
    p('bin1_out',-74.2,15.9);p('bin1_out',-95.2,23.6)
    for x,z in ((-95.6,8.6),(-95.6,22.4)):p('planter_out',x,z)
    # Dock apron: refuge island between berths 1 and 2, driver shelter, bins.
    for z in (68.6,69.9):
        for x in (-82,-80,-76,-74):p('kerb',x,z,0)
    p('bin_out',-73.4,58.4,S_);p('bench_out',-76,58.4,S_);p('bench_out',-79,58.4,S_);p('planter_out',-81.4,58.6)

def place_signs():
    s=lambda kind,level,x,y,z,ang,text='',land='crew',**k:signs.append(dict(kind=kind,land=land,level=level,x=x,y=y,z=z,ang=ang,text=text,**k))
    hang=lambda level,x,z,ang,*lines,land='crew',y=3.5,drop=1.4:signs.append(dict(kind='hang',land=land,level=level,x=x,y=y,z=z,ang=ang,drop=drop,lines=[dict(text=t,arrow=a,**({'icon':i} if i else {})) for t,a,i in lines]))
    R,L=pi/2,-pi/2
    hang('0',-43.2,28,E_,('Stock control',R,None),('Pack room',L,None),('Clock in',0,None))        # over the way in, so it never hangs before the order boards
    hang('0',-42.4,14.6,N,('Drive Up',3*pi/4,None),('Kitchen lift',R,'lift'))
    hang('0',-61.4,57.8,N,('Stock control',L,None),('Briefing',L,None))
    hang('1',-67.6,29.2+.9,N,('Changing',0,None),('Crew lift',L,'lift')) if False else None
    hang('1',-39.2,21.6,S_,('Stage walk',0,'show'),('Wardrobe',0,None),y=3.4)
    hang('B',34.2,50.6,S_,('Workshops',pi,None),('Seed spur',pi,None),land='under',y=2.9,drop=.6);signs[-1]['w']=1.9    # at the north end of the passage
    hang('B',37,16.8,N,('Tide Way',R,None),('Orchard Row',pi,None),land='under',y=2.9,drop=.6)
    for l,x,z,ang,t in (('0',-39.72,11.6+.05,E_,''),):pass
    s('level','B',34.1,2.2,33.4,E_,land='under')

def place_people():
    q=lambda pose,l,x,z,ang:put(pose,'',l,x,z,ang)
    q('crew_picker_push','0',-42.1,20.6,N);q('crew_picker_reach','0',-56.5,42.55,N);q('crew_picker_stand','0',-46.6,28.2,N);q('crew_stocker_lift','0',-48.7,42.5,N)
    q('crew_stocker_stand','0',-48.5,72.4,S_);q('crew_technician_reach','0',-51.3,34,W_);q('crew_clerk_stand','0',-61.3,36.35,S_);q('crew_cleaner_mop','0',-42.2,50.1,W_)
    q('crew_picker_walk1','0',-52.2,27.6,W_);q('crew_picker_walk2','0',-57.4,28.6,E_);q('crew_host_stand','0',-42.5,8.9+1.2,E_) if False else None
    q('crew_picker_stand','1',-65,32.6,-2.4);q('crew_host_wave','1',-66.9,36.9,2.2);q('crew_cleaner_stand','1',-67.1,40.1,E_);q('crew_picker_walk1','1',-39,22.4,N);q('crew_host_stand','1',-39.4,35.6,N);q('crew_technician_stand','1',-60.7,35.7,S_)
    q('crew_clerk_serve','B',-65.4,35.3,W_);q('crew_technician_reach','B',-53.45,33.45,0);q('crew_stocker_push','B',36.4,27,N);q('crew_picker_walk2','B',37.9,34,S_);q('crew_stocker_stand','B',5.8,75.6,E_);q('crew_stocker_push','B',-12,52.6,S_)
    walks.append(dict(level='0',path=[[-42.9,13.5],[-42.9,28.45],[-60.8,28.45]],closed=False,n=5,crew=True,seed=71))

def place_jobs():
    """Every spot the shift needs, in the order an order walks: clock in, cart, shelf or reserve, pack, stage, bay."""
    j=add_job
    j('start','0',-49.2,29.2,N,'Clock in and take a radio')
    for x in (-48,-46.9,-45.8):j('cart','0',x,34.6,S_,'Take a pick cart')
    j('cart','0',-59.6,7.6,S_,'Take a pick cart')
    j('pack','0',-61,11.3,S_,'pack and label the order');j('pack','0',-61,16.1,S_,'pack and label the order')
    for z,t in ((4.5,'ambient'),(12.5,'chilled'),(20.5,'frozen')):j('stage','0',-56.6,z,E_,f'Stage {t} totes by bay number',temp=t)
    for i in range(8):j('bay','0',-73.7,i*4+2,W_,f'Hand the order to bay {i+1}',tag=str(i+1),car=[-77.5,i*4+2])
    j('receive','0',-60.1,60.2,N,'Open and count the delivery');j('aside','0',-64.3,68.2,W_,'Set a damaged load aside in quarantine');j('compactor','0',-62.2,84.95,N,'Press the cardboard')
    j('counter','0',-71.6,2.6,E_,'Hand an order to a guest on foot');j('return','0',-51,32.4,S_,'Return a kept item to stock')
    j('count','0',-55.4,46.4,W_,'Count the reserve lane');j('fill','0',-51.2,49,E_,'Refill the reserve lane');j('tray','0',-55,34.6,W_,'Check the cold room: door shut in 90 seconds')
    j('fix','0',-50.9,35.6,W_,'Mend a toy at the returns bench');j('fetch','0',-46.8,76.4,E_,'Bring a clean pallet to the lifts');j('valve','0',-45,12.2,S_,'Test the fire pump')
    j('dirty','0',-60.9,88.6,N,'Sort the bags by stream');j('scan','0',-66.8,60.75,N,'Scan the van in at berth 1')
    j('till','1',-56.6,34.6,W_,'Watch the park from the control room');j('call','1',-39.3,37.2,N,'Jumpsuit check, then step on stage');j('host','1',-67.6,31.9,S_,'Point a new starter to the changing hall')
    j('wipe','1',-46.6,12.95,S_,'Set out the crew meal');j('fetch','1',-45.6,46.6,W_,'Send costumes down for washing')
    j('fix','B',-58,29.6,N,'Swap a tugger battery');j('valve','B',-24,26.6,N,'Open the pump valve before the Sluice drops');j('return','B',-62,29.6,N,'Hang washed jumpsuits')
    j('fetch','B',37,30,N,'Take the tote train to Orchard Row');j('mop','2',-52,5.4,S_,'Water the roof garden')
    for l,x,z,a in (('0',-41.9,21.2,E_),('1',-40.2,21.4,W_),('B',-36,38.4,N),('0',-71.7,26.4,E_)):j('bin',l,x,z,a,'Change the crew bags')

def reach_groups():
    """Safety gear, bins and seats where the walked distance was too long. Each stands flat against a wall."""
    for land,l,x,z,ang,kinds in (
        # Goo Sluice, on its free east wall
        ('tide','0',-28.5,35.6,W_,('bin1',)),('tide','0',-28.55,34.3,W_,('perch',)),
        # foot of the southwest stairs, Station and Loop, and the pocket behind the Market stalls
        ('tide','0',-39.6,11.6,E_,('safety',)),('tide','0',-39.35,17.5,E_,('perch',)),
        ('market','1',-39.62,11.57,E_,('safety',)),('','1',-34.9,11.5,E_,('totestack',)),
        # inside the Grin, beside the side exit
        ('midway','G',-20.3,67.5,W_,('aed',)),('midway','G',-20.45,66.4,W_,('bin1',)),
        # Station
        ('tide','0',21.4,31.82,N,('safety',)),('yard','0',36,86.25,S_,('safety',)),
        ('yard','0',15.26,75.9,E_,('safety',)),('star','0',19.1,.5,N,('safety',)),('tide','0',-13.64,44.65,E_,('aed',)),('tide','0',-27.8,16.38,N,('aed',)),('tide','0',-27.66,39.5,E_,('safety',)),('','0',-35.05,44.3,E_,('totestack',)),('','0',-35.05,45.3,E_,('totestack',)),('','0',-35.05,46.3,E_,('totestack',)),
        # Loop
        ('collect','1',.76,62.64,S_,('safety',)),('collect','1',3.82,50.4,E_,('aed',)),('market','1',21.58,3.3,W_,('aed',)),('midway','1',24.8,47.58,S_,('safety',)),
        # Attic
        ('cloud','2',-35.08,3.8,E_,('aed',)),('cloud','2',-31.2,52.55,N,('aed',)),
        ('orchard','2',27.4,15.42,N,('safety',)),('orchard','2',21.4,31.82,N,('safety',))):
        for k in kinds:put(k,land,l,x,z,ang)
    # found with the walking check: the wall spot that brings the most floor inside its limit
    for land,l,x,z,ang,k in (
        ('dig','0',-38.75,52.62,N,'aed'),
        ('market','1',-22.02,10.75,E_,'safety'),
        ('dig','0',-4.38,59.8,E_,'safety'),
        ('dig','0',-4.25,60.7,E_,'clock'),
        ('tide','0',-35.03,6.8,E_,'clock'),
        ('dig','0',5.85,69.3,S_,'bin'),
        ('yard','0',18.6,65.62,S_,'bin1'),
        ('tide','0',-35.02,1.3,E_,'bin1'),
        ('tide','0',-5.6,5.92,S_,'bin1'),
        ('tide','0',-33.2,16.54,N,'bin1'),
        ('yard','0',15.38,76.9,E_,'bin1'),
        ('yard','0',34.96,49.8,W_,'bin1'),
        ('tide','0',-35.01,11.75,E_,'perch'),
        ('tide','0',-7.6,50.2,E_,'perch'),
        ('clock','1',-39.2,52.41,N,'safety'),
        ('market','1',-29.11,14.8,W_,'water'),
        ('market','1',21.59,6.8,W_,'map'),
        ('clock','1',-38.2,52.54,N,'bin1'),
        ('market','1',-30.52,21.8,E_,'bin1'),
        ('market','1',-39.2,20.12,S_,'bin1'),
        ('midway','1',21.9,31.94,N,'bin1'),
        ('market','1',21.46,1.8,W_,'perch'),
        ('collect','1',-7.48,76.9,W_,'perch'),
        ('collect','1',5.48,49.2,E_,'perch'),
        ('tide','2',-5.91,49.9,W_,'water'),
        ('cloud','2',-39.61,39.2,E_,'map'),
        ('orchard','2',-14.47,45.3,W_,'clock'),
        ('cloud','2',-34.96,5.8,E_,'bin1'),
        ('orchard','2',24.74,25.4,E_,'bin1'),
        ('paper','2',-25.47,23.3,E_,'bin1'),
        ('cloud','2',-29.5,12.52,S_,'bin1'),
        ('cloud','2',-32.8,52.48,N,'bin1'),
        ('midway','G',-27.2,59.49,S_,'safety'),
        ('midway','G',-39.36,63.2,E_,'bin1'),
        ('midway','G',-26.2,59.36,S_,'bin1'),
        ('midway','G',-20.64,62.3,W_,'bin1'),
        # by hand, in the narrow ends
        ('collect','1',7.9,59.6,S_,'bin1'),        ('yard','0',-14.4,70.34,N,'map'),('star','0',20.5,.75,N,'bin1'),('yard','0',39.4,42.4,W_,'bin1'),('yard','0',31.6,70.6,0,'bin1'),('tide','0',-39.35,9.7,E_,'bin1'),('pipe','0',-39.4,40.8,E_,'bin1'),('tide','0',6.2,10.7,S_,'bin1'),
        ('market','1',-12.4,.62,N,'bin1'),('market','1',-8.25,.6,N,'map'),('market','1',8.25,.62,N,'bin1'),('market','1',-24.0,13.95,N,'bin1'),('market','1',-23.2,13.95,N,'perch'),
        ('cloud','2',-22.55,.62,N,'bin1'),('collect','1',-18.1,77.4,E_,'bin1'),('midway','G',-32.8,73.6,S_,'bin1'),
        ):put(k,land,l,x,z,ang)
