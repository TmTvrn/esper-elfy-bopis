"""Level 1, the Loop: Canopy Market, Clockwork Row, Collectors' Quarter, the Showground, and the Grin hall."""
from math import atan2, cos, pi, sin, tau
from shapely.geometry import Point, Polygon, box
from shapely.ops import unary_union
from ..layout_kit import (
    EAST, NORTH, SOUTH, WEST, add_job, courts, crowds, dress_towers, drop_room, gates, groups, land_wall, lands,
    leave_out, move_group, new_room, new_solid, open_guest_floor, parts, props, put, railing, remove_solids,
    retire_piece, routes, signs, street, walks,
)
from ..modelled_rooms import floor, holes, rooms, solids
from ..shapes import box_shape

N,E_,S_,W_=NORTH,EAST,SOUTH,WEST
def band_seats():
    """Places on the curved benches before the band, as the band draws them: x, z and the way a guest looks."""
    out=[]
    for r_,a0,a1 in ((3.75,.35,1.14),(5,.3,1.12)):
        for s in (-1,1):
            for i in range(5):
                a=-pi/2+s*(a0*.62+(a1-a0*.62)*(i+.5)/5);out.append((31.4+r_*cos(a),39.1+r_*sin(a),atan2(-cos(a),sin(a))))
    return out
def along_the_fans(shape,area):
    """shape with its edge run along the fans of the market floor: each fan belongs wholly to one side."""
    x0,z0,x1,z1=area;out=shape
    for r in range(int(-z1/.375)-2,int(-z0/.375)+3):          # rows from north to south; a later row lies on top
        z=-.375*r
        for i in range(int(x0/1.5)-2,int(x1/1.5)+3):
            p=Point(i*1.5+(r&1)*.75,z)
            if x0-1<p.x<x1+1:c=p.buffer(.75,quad_segs=5);out=out.union(c) if shape.contains(p) else out.difference(c)
    return out
def place_rooms():
    # The canyon hole gives way to the corner deck and the balcony; the Sky bridge joins the floor.
    holes['1']=[h for h in holes['1'] if h[:2] not in ([14,56],[-13,38])]+[[18.6,56,21.4,2.9],[16.1,58.9,23.9,11.1],[14,70,26,10],[-16.5,39.4,2,2]]
    floor['1'].append([-14,80,28,8])
    remove_solids(lambda q:q['l']=='1' and q['k']=='park' and q['b'][0]>-40)
    for i,b in enumerate(([24.7,23.6,3,2.4],[-27,31.8,2.8,2.2])):move_group(f'PAD{i}','1',b,None,y=(5.9,6.2))
    # Collectors' Quarter. Cast Parade is a new room; only its three runs of stock come along.
    new_room('PARADE','Cast Parade','1',[-2.4,63,9.4,13.1],3.3,'L5')
    new_room('NOOK','Figure Nook','1',[5,56,8.8,4],3.2,'L6')
    move_group('CP-W','1',[34.4,40.4,.9,6.2],('1',6.05,64.6,0),runs=('L5/W',),y=(6.1,8.4))
    move_group('CP-I','1',[30.2,42.8,1.1,6.2],('1',2.6,65.9,0),runs=('L5/I',),y=(6.1,8.2))
    move_group('CP-E','1',[29.65,35.6,2.2,.8],('1',3.4,75.2,0),runs=('L5/E',),y=(6.1,8.2))
    drop_room('L5',into='PARADE')
    move_group('NK-W','0',[-6.1,54.8,2.2,.8],('1',6.2,56.55,2),runs=('S4/W',),y=(.1,2.5))
    move_group('NK-I','0',[-2.6,54.35,1.2,1.1],('1',9.2,57.4,2),runs=('S4/I',),y=(.1,2.2))
    move_group('NK-E','0',[-2.6,52.4,1.2,.8],('1',12,56.55,2),runs=('S4/E',),y=(.1,2.2))
    drop_room('S4',into='NOOK')
    # Showground. The bandstand goes 8 m north, its host to the concourse, the cabinets stay in the arcade.
    move_group('BAND','1',[25.7,29.8,14.7,5.8],('1',25.7,37.8,0))
    move_group('BANDTOP','1',[25.7,23.9,14.7,5.9],('1',25.7,31.9,0),y=(8.75,12))
    move_group('HOST','1',[28,25.4,4.3,3.3],('1',19.2,36.2,0),y=(5.9,8.75))
    for q in solids:
        if q['room']=='SHOW' and q['k']=='screen':q['b'][1]+=8;q['room']='STAGE'
    rooms['SHOW']['b']=[26,24,14,5.4]
    new_room('STAGE','Backstage','1',[26,43.05,9.4,8.9],3.6,'SHOW')
    # Pantry Row opens to three rows and two aisles.
    move_group('PR-MID','1',[-26.75,14.15,10.8,3.1],('1',-26.75,15.75,0))
    move_group('PR-SNACK','1',[-26.75,17.95,7.9,1.35],('1',-26.75,20.95,0))
    new_room('HATCHN','Crew hatch','1',[-2.4,76.1,10.4,2.1],3.3,'WORK')
    new_room('LANE1','Crew lane','1',[-40,20.6,2.9,18],4,'WORK')
    for k in ('L2','L3','L4','L6','SHOW','REST1','WC1','REED1'):leave_out(k,'fascia','sign','crest')
    leave_out('L6','floor');leave_out('L4','floor');leave_out('DIN','floor');leave_out('REST1','floor','strips');leave_out('SHOW','floor','back','lid','strips');leave_out('REED1','back');leave_out('L3','back')
    for k in ('PARADE','NOOK','STAGE','LANE1','HATCHN'):leave_out(k,'back')
    # The Showground's islands
    for b in ([19.55,17.1,6.1,3.2],[21,15.65,3.2,1.45],[21,20.3,3.2,1.45]):new_solid('1','ride',b,4.4,'carousel')
    new_solid('1','stall',[30.6,20.1,5.4,2.5],3,'toss');new_solid('1','cart',[27.7,30.4,1.2,2.5],2.4,'sweets')
    new_solid('1','games',[27.45,25.75,8.0,1.8],2.1,'cabinets')
    for x,z in ((38.2,33.2),(36.6,31)):new_solid('1','table',[x-.45,z-.45,.9,.9],1.1,'high')
    for x,z,a in band_seats():new_solid('1','bench',[x-.23,z-.23,.46,.46],.9,'house')
    new_solid('1','table',[-22.7,33.8,3,2.2],.85,'windup');new_solid('1','table',[-22.1,33.4,1.8,.4],.85,'windup');new_solid('1','table',[-22.1,36,1.8,.4],.85,'windup')
    new_solid('1','fill',[-35.5,12.02,9.3,.36],5,'slot');new_solid('1','seat',[5.1,57.8,1.9,1.9],.5,'nook');new_solid('1','table',[11.65,58.4,1.5,.6],.85,'paint')
    for q in solids:
        if q['l']=='G' and q['k']=='lift':q['door']='n'
    for x in (-35.1,-25.06):new_solid('G','rail',[x,63.45,.16,6.1],.75,'house')
    for x in (-34.9,-28.4):new_solid('G','rail',[x,63.45,3.3,.2],.75,'house')
    new_solid('0','rock',[-5.75,63.3,1.65,5.74],1.5,'dig');new_solid('0','rock',[-4.59,69.04,.49,.58],2,'dig')   # fallen rock: the slot behind the Fossil Dig outcrop
    # Goo Sluice: Gunkworks and Mondomold face each other across a short aisle, open past the end of the sluice.
    new_solid('0','fitting',[-39.84,36.88,2.12,2.44],.9,'Mondomold');new_solid('0','fitting',[-35.22,37.18,1.44,2.54],.8,'Gunkworks')
    # The Reed baths washroom row stands off the fern shelves: 1.4 m between them.
    for q in solids:
        x,z,w,d=q['b']
        if q['k']=='stall' and q['l'] in '12' and z==42.25 and x<-13:
            q['b']=[round(-24.95+round((x+25.7)/1.38)*1.3,2),z,1.27,d] if x<-18.9 else [-18.45 if x<-17 else -16.22,z,w,d]
    new_solid('1','bench',[-18.35,37.5,1.5,.85],1,'mender');new_solid('1','post',[18.95,16.8,.4,.4],1.7,'height');new_solid('1','easel',[-13.55,12.4,.8,.6],1.3,'pot')
    new_solid('1','settee',[-30.75,25.9,.62,8],.75,'cove');new_solid('1','settee',[-29.65,25.15,3.4,.68],1.1,'cove')
    # the orchard trunks on the dining room's south wall are solid to the glass
    for x in (-10.5,-6,6,10.5,15,19.5):new_solid('1','trunk',[x-1.05,0,min(2.1,20.5-x+1.05),1.25],4,'orchard')
    new_solid('1','oven',[-19,12.0,3.1,.3],5,'window');new_solid('1','oven',[-18.65,10.24,2.65,.2],2.5,'back');new_solid('1','oven',[-16,10.24,.1,1.75],2.5,'end');new_solid('1','booth',[33.8,45.3,1.3,1.3],2.6,'backstage');new_solid('1','worklight',[26.5,49.35,.5,.5],2.2,'backstage');new_solid('1','counter',[28.0,43.1,3.8,.6],1,'backstage');new_solid('1','desk',[-30.15,58.45,2.7,.75],1.1,'tickets');new_solid('1','rail',[-25.15,59.1,1.4,.5],1.7,'coats');new_solid('1','basin',[-25.65,40.9,.85,.85],1,'marble')
    new_solid('1','screen',[-20,60,1,20],3.3,'dead strip')      # between the Grin's wall and the Listening Room's screen: closed at both ends
    for x,z in ((35.34,14.4),):new_solid('1','stool',[x-.22,z-.22,.44,.44],.45,'puppets')
    new_solid('G','stand',[-27.6,60.4,4.75,1.4],2.8,'Split Grins')
    new_solid('G','stand',[-22.8,72.3,2.6,1.4],3.4,'Exit window')
    for z,h in ((64.95,.45),(66.45,.3)): # the steps between the raised rows
        for x in (-34.9,-28.5):new_solid('G','rail',[x,z,3.4,.6],h,'house')
    new_solid('1','vitrine',[-2.3,63.05,8.25,1.4],3,'parade');new_solid('1','plinth',[-1.95,72.65,2.5,2.45],.4,'parade')
    new_solid('1','pantry',[-26.2,12.4,7,.85],2.9,'cold');new_solid('1','pantry',[-26.1,15.8,9.9,2.85],2.6,'middle')
    new_solid('1','pantry',[-25.2,21.4,5.7,.6],1.6,'snack');new_solid('1','pantry',[-26.6,13.25,.6,1.5],2.4,'grown')
    # Pick shelves for the online pantry lines: gondola, chilled case, freezer.
    new_solid('1','pantry',[-28.8,19.2,.9,3.2],1.9,'gondola');new_solid('1','pantry',[-28.5,16.07,1.7,.66],1.75,'chilled');new_solid('1','pantry',[-29.4,18.43,1.3,.68],1.1,'frozen')
    for l,b,h in (('2',[35.17,36.15,.36,1.2],1.6),('2',[-10.19,8.95,.45,1.1],2),('0',[-28.66,29.51,.18,.98],1.6)):new_solid(l,'pantry',b,h,'rack')
    new_solid('1','stage',[27.6,39.1,7.6,3.75],1,'band');[new_solid('1','rail',b,1.1,'pendulum') for b in ([-16.7,39.2,2.4,.2],[-14.5,39.4,.2,2.5],[-16.7,39.4,.2,2.5])]   # the big clock
def lay_out():
    place_rooms()
    open_=open_guest_floor('1')
    def take(name,shape,**k):
        nonlocal open_
        g=open_.intersection(shape);open_=open_.difference(shape);k.setdefault('lid',g)
        street(name,'1',g.difference(box(-31.8,13,-28.6,16)),**k)      # the freight cabin lays its own crew plate
    take('tide',Point(0,28).buffer(16.4,quad_segs=16),ceil=11.64,drop=.7)
    take('collect',box(-15,80,15,90))
    take('collect',box(-19.1,56,19,80),ceil=9.98,drop=.55)
    take('collect',box(-7,42.5,16.3,56),ceil=11.64,drop=.8)
    # Canteen and Canopy dining share the market's fans in a paler tone; the change follows the fans, so there is no straight seam
    eat=unary_union([box_shape(rooms['L4']['b']),box_shape(rooms['DIN']['b'])])
    pale=along_the_fans(eat,(-36,0,21,12.4)).intersection(unary_union([eat,open_.intersection(box(-13.6,7,20.6,13))]))
    n=len(lands);street('market','1',pale)
    for q in lands[n:]:q['tone']='pale'
    lid=open_.intersection(unary_union([box(-40,0,22,12.2),box(-40,12.2,-13.6,24.8)]));open_=open_.difference(pale)
    street('market','1',eat.difference(pale))
    take('market',unary_union([box(-40,0,22,12.2),box(-40,12.2,-13.6,24.8)]),ceil=11.64,drop=.8,lid=lid)
    take('clock',box(-40,24.8,-7,56),ceil=11.64,drop=.8)
    take('clock',box(-40,56,-19,60),ceil=9.98,drop=.5)
    take('midway',box(-40,0,40,56),ceil=11.64,drop=.8)
    street('midway','1',box_shape(rooms['SHOW']['b']),ceil=11.64,drop=.8)
    street('collect','1',box_shape(rooms['PARADE']['b']),ceil=9.98,drop=.55);street('collect','1',box_shape(rooms['L6']['b']));street('clock','1',box_shape(rooms['REST1']['b']));street('collect','1',box_shape(rooms['NOOK']['b']),ceil=9.98,drop=.55)
    street('crew','1',box_shape(rooms['LANE1']['b']),ceil=11.64,drop=.5);street('crew','1',box_shape(rooms['HATCHN']['b']),ceil=9.98,drop=.4);street('crew','1',box_shape(rooms['STAGE']['b']),ceil=11.64,drop=.6)
    dress_towers('market','1','ST-SW','FL-SW','DW-SW','MEP0','GREASE')
    dress_towers('clock','1','PL-W','ST-NW','GR');dress_towers('clock','1','FL-NW',door='S')
    dress_towers('collect','1','PL-N','MEP2','ST-N2');dress_towers('collect','1','FL-N',door='S')
    dress_towers('midway','1','PL-E','MEP1','ST-P','ST-SE','ST-NE','MEP3');dress_towers('midway','1','FL-NE',door='S');dress_towers('midway','1','FL-SE',door='N')
    place_walls();place_railings();place_courts();place_small_things();place_signs();place_maps();place_people();place_jobs();place_crew_breaks()
def place_walls():
    f=lambda land,a,b,h,kind:land_wall(land,'1',a,b,h,kind)
    f('market',(-13.7,12.1),(-15.9,12.1),5.45,'niche')                       # Canteen north side; the open oven fills x -19 to -15.9
    f('clock',(-26,39),(-26,42),5.45,'works');f('clock',(-25.6,42),(-14,42),5.45,'works')   # Reed baths behind the marble run
    f('clock',(-14,52),(-16.3,52),5.45,'relief');f('clock',(-18.7,52),(-26,52),5.45,'relief');f('clock',(-28.1,35),(-30.8,35),5.45,'relief');f('clock',(-26,52),(-35.5,52),5.45,'shop')
    f('clock',(-14,42),(-14,47.9),5.45,'living')
    f('midway',(-32,60),(-19,60),3.3,'relief')                            # Grin side of the foyer, until the playbill arcade stands
    f('collect',(5,56),(5,48),5.45,'relief');f('collect',(5,60),(5,56.05),3.3,'niche');f('collect',(16,51.3),(16,56),5.45,'niche')
    f('collect',(-7,60.2),(-7,69.4),3.3,'shop');f('collect',(-7,72.6),(-7,80),3.3,'gallery')
    f('collect',(-2.4,76.1),(-2.4,71.5),3.3,'gallery');f('collect',(-2.4,67.5),(-2.4,63),3.3,'shop')
    f('collect',(-2.4,63),(7,63),3.3,'niche');f('collect',(7,63),(7,71.2),3.3,'shop');f('collect',(7,74.2),(7,76.1),3.3,'plain')
    f('collect',(-2.4,78.25),(-2.4,76.1),3.3,'plain');f('collect',(4.75,78.25),(-2.4,78.25),3.3,'relief')
    f('collect',(13.8,56),(5,56),3.3,'plain');f('collect',(-7,80),(-19,80),3.3,'relief')
    f('midway',(26,51.95),(26,51.05),5.45,'works');f('midway',(26,47.95),(26,46.7),5.45,'plain');f('midway',(26,44.6),(26,43.05),5.45,'plain')
    f('midway',(35.4,51.95),(26,51.95),5.45,'relief')
    f('market',(-40,20.6),(-37.1,20.6),5.45,'plain');f('clock',(-37.1,38.6),(-40,38.6),5.45,'plain')
    f('clock',(-31,20),(-31,36),5.45,'plain');f('crew',(-37,36),(-37,20),5.45,'plain')
    # The Sluice shaft in the floor's upper half: quiet panels, with the portholes set in them.
    f('market',(-39.98,9.1),(-39.98,16.5),4.4,'relief')                   # passage from the south-west stair to the market corner
    f('market',(-37,20),(-31,20),5.45,'plain');f('clock',(-31,36),(-37,36),5.45,'plain')
    gates.append({'from':'tide','to':'collect','level':'1','x':-7.95,'z':49.6,'ang':0,'w':3.6,'h':3.3,'depth':1.4})
    land_wall('crew','G',(-40.36,84.1),(-40.36,82),3.85,'works')              # east side of the scene dock behind the Grin stage; the mountain stands right behind it
def place_courts():
    # In front of the Strike: a place to stop that leaves the street free.
    courts.append(dict(land='clock',level='1',x=-21.6,z=39.9,ang=0,r=3))
    # In front of the chime post, where people stop to pull and to watch the marbles go.
    courts.append(dict(land='clock',level='1',x=-32.9,z=40.5,ang=E_,r=1.9,rows=3))

def place_railings():
    railing('collect','1',[(14,88),(14,70),(16.1,70),(16.1,58.9),(18.6,58.9),(18.6,56)])
    railing('collect','1',[(-14,80),(-14,88)])
    railing('midway','1',[(18.6,55.9),(39.8,55.9)]);railing('midway','1',[(39.8,43),(39.8,9)]);railing('midway','1',[(39.8,56),(39.8,52)])
def place_small_things():
    M,C,Q,G='market','clock','collect','midway'
    def p(kind,land,x,z,ang=0,**k):put(kind,land,'1',x,z,ang,**k)
    # Collectors' Quarter
    for x in (-12,12):p('bin',Q,x,84.5,N)
    p('map',Q,4.4,83.3,N);p('clock',Q,-13,83,N);p('bench',Q,-10.7,82.6,N);p('bench',Q,1.3,82.6,N);p('bench',Q,9.6,84.6,N);p('planter',Q,-13,86.6,N);p('planter',Q,13,86.6,N)
    p('aed',Q,3.6,78.95,N);p('bench',Q,1.35,79.1,N);p('bin1',Q,2.85,79,N)
    p('tree',Q,-1,56.4);p('perch',Q,.7,56.4,E_);p('perch',Q,-2.7,56.4,W_);p('perch',Q,-1,54.7,S_);p('perch',Q,-1,58.1,N)
    p('bin',Q,-6.1,53.2,E_);p('clock',Q,-1.2,52.5,N);p('map',Q,0,52.65,N)
    p('water',Q,2.6,52.7,N)
    p('bench',Q,14.5,62.8,E_);[p('bench',Q,14.6,z,W_) for z in (65.4,68)]    # two face the walk, so a wheelchair can stop beside them
    p('bin',Q,8.2,69.6);p('tree',Q,10.4,67.6);p('perch',Q,10.4,66,S_);p('perch',Q,10.4,69.2,N);p('lamp',Q,12.8,71.6);p('planter',Q,12.5,60.6,E_);p('bin1',Q,17.4,58.4,S_)
    p('lamp',Q,18.2,58.4)
    # Cast Parade: a lamp for every aisle
    # the cast behind the long window, walking toward the painted sun
    for i,(who,k) in enumerate((('dahl_ironbloom',.95),('chalkfiend',.95),('drizzle_bead',.95),('boggleflop',1),('quillbreach',.95))):
        p('fig_'+who,Q,-1.35+1.58*i,63.93,N-.5,y=.64+(.14 if i>1 else 0)+(.14 if i>3 else 0),s=k)
    for x,z in ((-.2,65.6),(-.2,69.5),(.4,73),(4.9,65.4),(4.9,69),(4.6,72.6)):p('pendant',Q,x,z,y=3.55)
    # Hushed Cove: low lanterns in place of ceiling tubes
    for x,z in ((-29.4,26.8),(-26.4,28.2),(-28.6,31),(-28.2,33.4)):p('pendant',C,x,z,y=3.1)
    # Clockwork Row
    p('bin1',C,-21.1,59.4);p('bin',C,-31.2,59.3,S_);put('crew_clerk_serve','','1',-28.9,59.35,S_);p('map',C,-26,59.2,S_)
    p('safety',C,-19.9,59.3,S_);p('clock',C,-11,51.6,N);p('water',C,-12.5,51.7,N)
    p('bench',C,-23.55,41.1);p('bench',C,-20.6,41.1);p('bin',C,-18.3,41.1);p('planter',C,-28.6,38.2,S_)
    p('bin',C,-31.2,37.4,S_)
    p('lamp',C,-24.4,33.2)
    for x,z in ((-24.9,39.9),(-17.6,40),(-26.6,36.6),(-18.3,38.2),(-24.6,37.8),(-15.8,37.6),(-21.4,53.6),(-29,54),(-35,53.4),(-38,45)):p('pendant',C,x,z,y=3.5)
    p('bench',C,-22.6,59.1,S_);p('tree',C,-30.8,43.2);p('safety',C,-35,37.4,S_);p('water',C,-34.95,45.6,E_);p('map',C,-23.2,31.85,N)
    # Canopy Market
    p('tray',M,-12.6,8.1,N);p('wash',M,-10.7,8.15,N);p('water',M,-9.2,8.15,N);p('bin1',M,-7,8.1);p('bin',M,19.4,8.2,N)
    p('bin',M,-16.6,19.6,E_);p('planter',M,-13.8,14.6,E_);p('perch',M,-16.7,21.3,E_);p('bench',M,-27.6,24.3,S_)
    p('bin',M,-31.9,19.4,S_);p('safety',M,-13.8,15.84,N);p('cartbay',M,-35.4,19.05);p('sconce',M,-39.85,11.57,E_,y=2.2);p('sconce',M,-39.85,14.03,E_,y=2.2);p('perch',M,-33.4,19.55,S_);p('perch',C,-36.6,53);p('clock',M,-19.2,22.8)
    for x in (-8,-1,6,13.2):p('lamp',M,x,8)
    p('bench',M,-4.4,8.1,N);p('bench',M,2.6,8.1,N);p('bin',M,4.6,8.1,N);p('planter',M,.6,8.1,N);p('bench',M,9.4,8.1,N);p('planter',M,11.4,8.1,N)
    p('map',M,15.7,12.4,N);p('tree',M,18.6,13.6)
    put('fig_big_oven','','1',-17.4,11.22,N,s=.85);put('crew_picker_reach','','1',-18.62,11.1,N+.5)
    # Showground
    p('bin',G,21.2,12.6,N);p('safety',G,27.6,15.4,N);p('bin',G,38.9,20.6,W_)
    p('bench',G,38.9,18.75,W_);p('bin1',G,38.9,10.6,W_);p('tree',G,28.1,21.9);p('planter',G,38.9,23,W_)
    p('bin',G,25.5,32.4,W_);p('map',G,20.2,32.2,N);p('clock',G,18.6,41.6);p('tree',G,17.4,33.6);p('lamp',G,24.9,34.4);p('bin1',G,17.4,23.6);p('lamp',G,24.9,37)
    p('water',G,24.9,40.6,W_);p('bin',G,24.6,43.6,S_)
    p('cartbay',G,39.05,38.6,W_);p('bin',G,17.8,43.4);p('bin1',G,38.9,35.2,W_);p('perch',G,16.8,36);p('perch',G,16.8,37.6);
    p('bench',G,38.9,31.2,W_)
    p('fig_wander_stage',G,38.75,15.3,W_)                      # puppet stage beside the south-east stair
    # figures with floor of their own
    for who,kind,land,l,x,z,ang,y,k in (('big_harp','podium','clock','1',-14.2,73.4,S_,.4,.913),('orbitot','dome','clock','1',-28.9,49.6,S_,.93,.35),('hush_behind','plinth','midway','G',-20.75,63.4,W_,.45,.777)):
        put(kind,land,l,x,z,ang);put('fig_'+who,'',l,x,z,ang,y=y,s=k)
    # Backstage
    q=lambda k,x,z,a=0,**o:put(k,'','1',x,z,a,**o)
    q('costumerail',33.4,43.9,N);q('sofa_crew',30.6,50.9,S_);[put('pendant','crew','1',x,z,0,y=4.4) for x,z in ((28.4,45.6),(32.4,45.6),(28.4,49.6),(32.4,49.6))]
    p('bin',G,33.4,53,N)
    p('bench',G,29,55.1,S_);p('bench',G,36,55.1,S_);p('lamp',G,32.4,55.2);p('map',G,37.4,52.9)
    p('aed',Q,-6.3,47.7);p('aed',G,25.1,42.2,W_);p('aed',M,-25.2,24.4,S_);p('water',Q,8.6,86.4,N);p('bin1',Q,-1.9,68);p('map',M,-22.2,24.15,S_);p('water',G,24.6,29.6,E_);p('bin',Q,4.6,46.7);p('bin1',C,-18.2,72);p('clock',G,25.9,13.2)
def place_signs():
    s=lambda kind,land,x,y,z,ang,text='',**k:signs.append(dict(kind=kind,land=land,level='1',x=x,y=y,z=z,ang=ang,text=text,**k))
    s('shop','market',-24,4.5,12.75,N,'Sky Canteen')
    s('shop','market',-17.45,4.5,12.36,N,'Open Oven',w=2.2)
    s('shop','clock',-30.7,4.3,38.95,0,'Clock Garden');s('shop','clock',-17.5,3.66,52.1,N,'Reed Baths')
    s('shop','collect',-7.95,4.13,48.46,0,'Vault Cross',w=2.2);s('shop','tide',-7.95,4.13,50.74,N,'The Spring',w=2.2)
    s('shop','collect',-4.7,3.42,82.5,N,'Sky Gate',w=4.6);s('shop','collect',-4.7,3.42,81.8,0,'Sky Train',w=4.6)
    s('shop','midway',22.6,4.75,55.05,0,'The Grin on tour',w=3.6);s('shop','collect',-13,3.36,58.98,0,'Listening Room',w=4);s('shop','collect',9.4,2.95,60.1,N,'Figure Nook')
    s('shop','collect',-2.5,2.95,69.5,-pi/2,'Cast Parade')
    s('shop','midway',33.3,3.05,19.8,0,'Ring Toss',w=2.6);s('shop','midway',33.3,2.66,22.9,N,'Moon Hoops',w=2.6);s('shop','midway',27.6,2.35,31.5,W_,'Candy',w=1.6)
    s('shop','midway',33,4.3,29.5,N,'Pulse Arcade');s('shop','midway',33,4.3,29.3,0,'Pulse Arcade');s('shop','midway',30.4,3.9,11.6,N,'Pond Baths')
    hang=lambda land,x,z,ang,lines,y=2.85:signs.append(dict(kind='hang',land=land,level='1',x=x,y=y,z=z,ang=ang,drop=.5,lines=[dict(text=t,arrow=a,icon=i) for t,a,i in lines]))
    # the brass line once round the ring, bulging with the walk in the south
    ring=[]
    for k in range(73):
        a=pi/2-k*pi*2/72;x,z=16.38*cos(a),28+16.38*sin(a)        # on the join between the court and the lands
        if z<16.2 and abs(x)<11:x,z=x*1.055,28+(z-28)*1.055
        ring.append([round(x,2),round(z,2)])
    routes.append(dict(level='1',path=ring))
    hang('collect',-4.7,76.6,N,[('The Spring',0,'info'),('Cast Parade',-pi/4,'show'),('Listening Room',pi/4,'music')])
    hang('collect',-4.7,60.6,0,[('Sky Train',0,'train'),('Canyon Balcony',pi/2,'info')])
    s('exit','collect',10.25,2.7,74.95,0,arrow=0)
def place_maps():
    """Map boards at the forks that had neither a sign nor a map in sight: level, land, x, z, turn."""
    for level,land,x,z,ang in (('1','clock',-10.5,43.5,pi/2),('1','clock',-17.5,34.5,pi),):put('map',land,level,x,z,ang)

def place_crew_breaks():
    # The crew's own rooms: games, tea kitchen and three break corners under the streets.
    part=lambda kind,level:parts.append(dict(kind=kind,level=level,x=0,z=0,ang=0))
    part('crewgames','1');part('crewtea','1');part('breakcorners','B')
    for l,b,h,t in (('1',[-61.9,38.54,2.6,1.42],.95,'Glide table'),('1',[-65.3,39.25,.6,1.4],2.05,'Snacks'),('1',[-65.25,42.05,.65,3.5],2.7,'League board'),('1',[-65.3,47.4,2.6,3.6],.3,'Stage'),
            ('1',[-62,41.2,3,1.6],.85,'Rally table'),('1',[-50.4,11.52,5.1,.88],2.1,'Tea kitchen'),('1',[-50.25,14.2,4.6,1.4],1.05,'Long table')):new_solid('1','fitting',b,h,t)
    old=lambda q:q['room'].startswith('NICHE')
    retire_piece('B','bench',where=old);retire_piece('B','grove',where=old)
    for k,x,z in (('NICHE1',3,18.2),('NICHE2',-11,57.2),('NICHE3',27,57.2)):leave_out(k,'back')
    new_solid('B','bench',[1.65,19.8,2.7,.75],1.0,'Window settee');new_solid('B','bench',[-12.7,60.7,2.7,.95],1.0,'Sofa');new_solid('B','bench',[-13.25,58.4,.95,1.0],1.0,'Armchair');new_solid('B','fitting',[26.3,58.9,1.2,1.2],.76,'Game table');new_solid('B','shelf',[24.5,61.3,4.35,.5],2.8,'Bookshelf')
    q=lambda name,l,x,z,a,y=0:put(name,'',l,x,z,a,y=y)
    at=lambda x,z,cx,cz:round(atan2(cx-x,-(cz-z)),3)
    # Games: a glide match, a rally, one at the machines, one on the breath organ, one on the wall
    q('crew_technician_reach','1',-62.5,39.25,E_);q('crew_picker_reach','1',-62.75,42.0,E_);q('crew_clerk_stand','1',-56.45,41.8,E_)
    q('crew_host_stand','1',-63.7,49.2,W_,.3);q('crew_picker_reach','1',-62.7,54.55,N,.3)
    away=[dict(x=-58.7,z=39.25,ang=W_,pose='carry'),dict(x=-58.1,z=42.0,ang=W_,pose='look'),dict(x=-60.5,z=43.65,ang=S_,pose='wave'),dict(x=-61.6,z=53.0,ang=N+.4,pose='look')]
    away+=[dict(x=x,z=z,ang=a,pose='sit') for x,z,a in ((-61.75,48.25,-1.95),(-61.35,49.3,-1.6),(-62.6,47.35,-2.3))]
    away+=[dict(x=round(-58.4+cos(a),2),z=round(50.1+sin(a),2),ang=at(cos(a),sin(a),0,0),pose='sit') for a in (.4,.4+pi/2,.4+pi)]
    crowds.append(dict(level='1',seed=61,spots=away))
    # Tea kitchen: one at the kettles, two on the bench, two with a tray at the counter
    q('crew_technician_reach','1',-48.9,12.72,S_);q('crew_stocker_stand','1',-47.9,5.95,N)
    crowds.append(dict(level='1',seed=62,spots=[dict(x=-49.2,z=15.13,ang=S_,pose='sit'),dict(x=-48.2,z=15.13,ang=S_+.3,pose='sit'),dict(x=-45.3,z=5.95,ang=N,pose='carry')]))
    q('crew_driver_sit','B',3.9,20.45,N-.36);q('crew_driver_sit','B',27.88,59.5,W_)
    crowds.append(dict(level='B',seed=63,spots=[dict(x=2.1,z=20.45,ang=N+.36,pose='sit'),dict(x=-11.7,z=61.05,ang=S_,pose='sit'),dict(x=25.92,z=59.5,ang=E_,pose='sit'),dict(x=26.9,z=60.48,ang=S_,pose='sit')]))
def place_people():
    walk=lambda path,n,seed,**k:walks.append(dict(level='1',path=[list(p) for p in path],n=n,seed=seed,**k))
    ringp=[(16.2*cos(a),28+16.2*sin(a)) for a in [tau*i/24 for i in range(24)]]
    walk([(round(x,2),round(z,2)) for x,z in ringp],22,11,closed=True)
    walk([(-4.7,82),(-4.7,58),(-7.95,53.8),(-7.95,46.4)],14,12,closed=False)
    walk([(-34,54),(-12,54)],8,14,closed=False)
    g=lambda x,z,ang,kind,seed:groups.append(['1',x,z,ang,kind,seed])
    g(-1,56.4,E_,dict(type='watching',n=5,r=2.6),21);g(9,58.3,S_,'pair',22)
    g(5,82.4,N,'family',25);g(-9,83,N,'friends',26);g(26.9,31.5,E_,dict(type='queue',n=4),27);g(18.9,20.6,E_,'family',41);g(13,13.2,N,'friends',42);g(7.6,54.9,N,'pair',43);g(20.2,54.6,N,'pair',44)
    g(21.4,37.8,W_,dict(type='watching',n=5,r=2.9),28);g(-29,56.9,N,'family',29);g(-15.5,40.4,S_,dict(type='watching',n=5,r=2.4),30)
    g(-16.9,6.4,E_,dict(type='queue',n=5),31);g(37,27,E_,'pair',32);g(-10.4,14,W_,'pair',33);g(-23,20.2,N,'pair',34);g(16.4,66,E_,'pair',35)
    # Guests on the benches, at the games and at the high tables
    sit=[dict(x=round(x,2),z=round(z,2),ang=round(a,3),pose='sit',age='child' if i in (3,12) else 'adult') for i,(x,z,a) in enumerate(band_seats()) if i not in (1,4,7,10,14,18)]
    crowds.append(dict(level='1',seed=51,spots=sit))
    crowds.append(dict(level='1',seed=52,spots=[dict(x=28.75+1.13*i,z=26.65+k*1.36,ang=0 if k>0 else pi,pose='stand',age='child' if i==4 else 'adult') for k,i in ((-1,0),(-1,1),(-1,3),(-1,4),(1,1),(1,2),(1,5))]))
    crowds.append(dict(level='1',seed=53,spots=[dict(x=35.7,z=30.6,ang=pi/2,pose='stand'),dict(x=37.5,z=30.4,ang=-pi/2-.5,pose='stand')]))
    # A few early guests in the Grin, each row on its own step
    for z,y,l in ((66.0,.3,((-34.3,0,'adult'),(-31.9,1,'child'),(-26.5,2,'adult'))),(67.5,.15,((-33.5,1,'adult'),(-28.1,0,'adult'),(-27.3,0,'child'))),(69.0,0,((-33.5,2,'adult'),(-25.7,1,'adult')))):
        crowds.append(dict(level='G',seed=int(z),y=y,spots=[dict(x=x,z=z,ang=N,pose='sit',age=a,species=('finn','shell','pod')[k]) for x,k,a in l]))
    crowds.append(dict(level='1',seed=54,spots=[dict(x=x,z=z,ang=E_+a,pose='sit',age='child') for x,z,a in ((36.85,14.45,-.2),(36.75,15.4,0),(36.9,16.3,.25),(36.05,15.85,.1))]+[dict(x=36,z=17.4,ang=E_+.5,pose='stand')]))
def place_jobs():
    j=lambda kind,x,z,ang,note,level='1',**k:add_job(kind,level,x,z,ang,note,**k)
    j('face',10.5,50.6,N,'Square up the Vault edition case');j('face',-13,78.3,N,'Hang the headphones straight');j('face',-22,14.1,S_,'Turn the drink labels forward')
    j('face',5.2,68,E_,'Face up the hero wall');j('face',-28.1,45.5,E_,'Face up the wind-up toys')
    j('fill',7.6,58,S_,'Fill the Figure Nook pegs');j('fill',-13,71.3,S_,'Fill the rhythm table');j('fill',-22.5,15,S_,'Fill the chilled drinks, oldest in front')
    j('face',-20.9,19.4,S_,'Face up the cookie bay');j('face',3.1,72.7,S_,'Face up the villain island');j('face',11,54.3,N,'Face up the lunette wall')
    j('fetch',5.6,77.2,N,'Bring totes from the north freight lift');j('fetch',-30.2,14.6,W_,'Bring chilled totes from the freight lift');j('fetch',18.1,47.2,N,'Bring prizes from the east freight lift')
    j('tray',-12.6,9,S_,'Empty the tray station');j('wipe',-6,3.4,S_,'Wipe a dining table');j('mop',-14.8,4.6,W_,'Mop up a melted scoop')
    j('wind',-31.2,45.4,N,'Wind the big clock');j('wind',-13.4,40.4,W_,'Free a stuck marble');j('fix',-.4,72.1,N,'Oil the turntable')
    j('fix',31,25.2,N,'Restart a games cabinet');j('fill',34.6,19.6,N,'Refill the prize rail');j('host',20.6,34.8,N,'Walk Jinglebop to his ring')
    j('host',31.4,36.7,N,'Seat a guest in the wheelchair bay');j('host',30.6,47.4,S_,'Call the show from backstage');j('host',4,85.4,N,'Meet the train with a transfer order')
    # Every bin, fountain and tray station can be served: stand in front of it, facing it.
    for name,l,x,z,a,y,q in list(props):
        what,_,land=name.partition('_')
        note=dict(bin='Change the bags',bin1='Change the bag',water='Clean the fountain',wash='Refill the soap')
        if l=='1' and what in note:add_job('bin' if what.startswith('bin') else what,'1',x+.95*sin(a),z-.95*cos(a),a+pi,note[what])
    # One light switch for each land, on the crew side's wall, and the spot to stand at.
    for land,x,z,a,name in (('market',-38.5,20.25,0,'Canopy Market lights'),('clock',-38.5,38.95,N,'Clockwork Garden lights'),('collect',-2.75,77.2,W_,"Collectors' Quarter lights"),('midway',25.65,47.35,W_,'The Midway lights')):
        put('switch',land,'1',x,z,a);add_job('power','1',x+.7*sin(a),z-.7*cos(a),a+pi,name,land=land)
    j('wind',-21.2,33.05,N,'Wind the parade table');j('fix',-30,69.8,N,'Oil the chattering teeth','G');j('fix',-22.2,70.5,N,'Close the exit drape','G')
def place_corner_bins():
    """Bins for the shop corners, on every floor, that were more than 12 m from one. They come first in the list of props."""
    for ld,level,x,z,a in (('dig','0',-32.1,47.9,N),('dig','0',-6.15,68.65,S_),('cloud','2',-34.6,49.55,E_)):
        put('bin1',ld,level,x,z,a)

def cut_openings():
    """Beside the south-east stair one can look a floor up and a floor down: the same opening in the Loop's floor and the Attic's. Runs after every
    area is laid, because it also cuts the Station's ceiling and must leave the Attic's roof whole."""
    b=[37.9,11.55,1.8,1.8];x,z,w,d=b;cut=[[x,z],[x+w,z],[x+w,z+d],[x,z+d]];mid=Point(x+w/2,z+d/2)
    parts.append(dict(kind='opening',level='2',x=x+w/2,z=z+d/2,ang=0,b=b))
    for q in lands:
        if not Polygon(q['outline'],q['holes']).buffer(0).contains(mid):continue
        floor,lid=q.get('floor',True),q.get('ceil')
        if floor and q['level'] in '12':
            old=list(q['holes']);q['holes'].append(cut)
            if lid and q['level']=='2':lid['holes']=old
        elif lid and q['level'] in '01':lid['holes']=q['holes']+[cut]
    # The acrobats hang before the east side of the stair front, so both signs stand on the west side, the way up and down above the refuge.
    for q in signs:
        if q['kind']=='stairs' and q['level'] in '12' and q['x']==39.43 and q['z']==9.2:q['x'],q['y']=36.07,2.36
    for l in '12':
        holes[l].append(b)
        for r in ([x-.1,z-.1,w+.2,.1],[x-.1,z+d,w+.2,.1],[x-.1,z,.1,d]):new_solid(l,'rail',[round(v,2) for v in r],1.1,'opening')
    # The Clockwork Garden's pendulum goes down through the opening beside the marble run: the Station's ceiling is cut there too.
    b=[-16.5,39.4,2,2];x,z,w,d=b;mid=Point(x+w/2,z+d/2)
    parts.append(dict(kind='pendulum',level='1',x=x+w/2,z=z+d/2,ang=0,b=b))
    for q in lands:
        if q['level']=='0' and q.get('ceil') and Polygon(q['outline'],q['holes']).buffer(0).contains(mid):q['ceil']['holes']=q['holes']+[[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]]
