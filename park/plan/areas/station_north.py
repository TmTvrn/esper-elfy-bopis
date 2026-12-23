"""Level 0 north of the spring and east of x 13: Seed Court, Bright Street, the Diggings, the Switchyard with its lane and
turntable court, Ink Arcade, the canyon, Tumble Grove and East Gate. Owner of this file: the North seat."""
from ..layout_kit import *
from shapely.geometry import Polygon
from .. import layout_kit
L='0'
MADE={q['tag']:list(q['b']) for q in solids if q['k']=='run'}      # shelves as modelled
def lift(id,b,to,y=None,runs=()):
    """cluster() for things inside a room that itself moves: the shelf is carried once, from its modelled place."""
    cluster(id,L,b,to and (L,*to),y)
    for q in solids:
        if q['tag'] in runs:q['b']=carried(MADE[q['tag']],b,to);q['turned']=bool(to[2]%2)
def lose(hit):
    """Take plan solids away whose models this seat has rebuilt."""
    n=len(solids);old=solids[:layout_kit.ITEMS0];keep=[q for q in old if not hit(q)]
    solids[:]=keep+solids[layout_kit.ITEMS0:];layout_kit.ITEMS0-=n-len(solids)
def slabs():
    # The Station floor runs 4.5 m further north, under the Sky platform. Train envelope starts at z 87.75.
    floor['0'].append([-20,82,60,4.5])
    under=list(exits['B']['N2']);core_to('ST-N2',8,75);core_to('FL-N',4.8,78.2);exits['B']['N2']=under   # moved by the crew seat
    # Only until the seats below and above carry their floors up to the moved towers.
    for l,b in (('1',[4.8,80,7.7,4]),('B',[4,74,4,8]),('B',[8,82,6,5])):
        if B(b).difference(plate(l)).area>.01:floor[l].append(b)
    # Roof openings over the canyon hall, a little wider than the ovals in park/north-canyon.mjs.
    skylights.extend([x-a-.35,z-d-.35,2*a+.7,2*d+.7] for x,z,a,d in ((21.4,65,3.6,3.3),(32.2,63.4,5.2,4),(30.6,78.4,5.8,3.4),(19,79.4,2.6,3.4)))
    exits['0']['Canyon']=[38.6,72.25,3]
def lay():
    slabs();shops();clear_();streets_();small_();wayfinding();people_();play_();extras_();marks_()

def shops():
    move('G1',-20,74.5);move('GX',-4,74.5);move('R1',15,74.5,2);move('R2',23,74.5)
    # The Grin show exit stays on its old spot while Relay Works slides away from under it.
    lift('grin side stair',[-20.6,69.5,3.8,2.9],(-20.6,69.5,0),y=(0,2.2))
    for q in solids:
        if q['k']=='stairs' and q['tag']=='Side':q['b']=[-20,69.7,3,2.6];q['room']='';q['fixed']=True
    # Game Night gives its east third to the freight lift.
    rooms['GX']['b']=[-4,74.5,8.8,12]
    lift('games wall',[-2.3,80.7,8.7,1.25],(-3.95,85.2,0),runs=('GX/W',))
    lift('games table',[-.4,75.1,4.8,1.8],(-2.7,80.2,0),runs=('GX/I',))
    lift('games bin',[6.4,71.7,1.4,2.6],(3.35,81.3,0),runs=('GX/E',))
    lose(lambda q:q['room']=='GX' and q['k']=='machine')
    lift('sector demo',[.7,70.7,3.8,2.2],(.7,75.4,0))
    solid(L,'machine',[1,75.7,3,1.6],1.6,'','GX','GX')
    # The strata counter moves 1.2 m east so the west passage opens into the lane.
    lift('strata counter',[-16.5,68.7,11.1,1.3],(-15.35,68.7,0),y=(0,3.6),runs=('SD/W',))
    # Understone: the front rock panel goes, the kiosk turns its face to the street.
    lose(lambda q:q['room']=='S5' and q['k']=='screen')
    lift('stone panel',[1.9,56.8,4.2,.8],None,y=(0,4.8))
    lift('stone kiosk',[5.5,59,1.2,2.6],(5.7,65.6,0),runs=('S5/E',))
    # Skiff Works keeps its stage and skiffs, and gives the bare west third to the Ink Arcade.
    rooms['R3']['b']=[23,56,17,14]
    lose(lambda q:q['room']=='R3' and q['k'] in ('rock','screen'))
    lift('old rock',[14.3,58.8,5.5,8.5],None,y=(0,4))
    lift('skiff kiosk',[26.2,56.4,2.6,1.2],(24.4,56.4,2),runs=('R3/E',))
    lift('crawler crates',[30.2,70.4,2.6,1.2],(30.2,75.3,2),runs=('R2/E',))
    # Ink Arcade: the press, stamps and paper stock of the old Print Shop in a tall bay with two street fronts.
    move('S2',15.4,56.5);rooms['S2'].update(b=[15,56,8,10],h=8.2,name='Ink Arcade')
    lift('print wall',[-14,54.2,4,1.8],(18.9,64.15,0),y=(0,2.95),runs=('S2/W',))
    lift('doodle case',[-12.75,54.15,1.5,.32],(22.5,62.72,3),y=(.5,1.62))   # onto the cabinet of the ink wall
    lift('ink tray',[-10,54.2,2,1.4],(18.55,58.65,0),runs=('S2/I',))
    lift('stamp bin',[-9.8,52.2,1.6,1.2],(21.1,56.4,2),runs=('S2/E',))
    # Tumble Yard: nest shelves go to the padded north wall, the floor clears for play.
    lift('nest table',[32.3,30.4,1.4,7.6],(31.2,37.65,1),runs=('S6/I',))
    lift('plush bin',[31.7,24.4,2.6,1.2],(28.0,38.6,2),runs=('S6/E',))
    lose(lambda q:q['room']=='S6' and q['k']=='play')
    lift('soft tunnel',[30.8,25.8,4.4,3.9],(33.75,24.6,1));solid(L,'play',[33.95,24.8,3.5,4],1.5,'','S6','S6')   # 1.6 m of aisle to the wall run, for a cart
    for k in ('GX','R3','S2','S6'):strip(k,'floor','back','fascia','sign','crest','lid','strips')
    strip('S5','floor','back','fascia','sign','crest','lid','strips');strip('G1','fascia','sign','crest','back')
    strip('R1','fascia','sign','crest','back','lid','strips');strip('R2','fascia','sign','crest','back','lid','strips');strip('S8','back','fascia','sign','crest')
    strip('SD','fascia','sign','crest')

def clear_():
    # The Seed Court vault opens to the north, so the court sees the street and the Switchyard behind it.
    lift('vault curtain',[5.6,44.6,7,1.3],None,y=(0,3.4))
    lift('old cart pad',[23.9,23.6,2.2,2.8],None,y=(0,.5))

def streets_():
    laid=unary_union([Polygon(q['outline'],q['holes']).buffer(0) for q in lands if q['level']==L and q.get('floor',True)])   # what the front and the crew have laid
    open_=guest(L).union(box(-7,52,0,56)).difference(unary_union([box(-40,0,13,41),box(-40,41,-14,52.5),laid]))   # the Figure Nook stood on that bit of street
    def take(name,shape,**k):
        nonlocal open_
        g=open_.intersection(shape);open_=open_.difference(shape);land(name,L,g,**k)
    take('star',box(24.2,8,40,24),ceil=5.62,drop=.45)
    take('yard',box(-20,69.95,14,86.5),ceil=5.62,drop=.5)
    take('yard',box(7,57,14,70),ceil=5.62,drop=.5)
    take('yard',box(14,57,40,86.5))                       # under the open void: ceiling in land-north.mjs
    take('dig',box(-40,52.5,-14,70),ceil=5.62,drop=.5)
    take('dig',box(-20,52,3.4,70),ceil=5.62,drop=.5)
    take('yard',box(23,52,40,57),ceil=5.62,drop=.5)
    take('tide',box(-40,0,40,57),ceil=5.62,drop=.5)
    # Floors inside the rebuilt shops
    land('dig',L,B(rooms['S5']['b']),ceil=5.1,drop=.45)
    land('yard',L,B(rooms['R3']['b']))
    land('paper',L,B(rooms['S2']['b']))
    land('orchard',L,B(rooms['S6']['b']),floor=False,ceil=5.3,drop=.3)
    land('midway',L,B(rooms['GX']['b']),ceil=4.95,drop=.4)
    # towers
    dress('tide',L,'PL-N','PL-E')
    dress('dig',L,'FL-NW','MEP2')
    dress('yard',L,'FL-NE',door='E');dress('yard',L,'MEP3','ST-NE')
    dress('yard',L,'ST-N2',door='S');dress('yard',L,'FL-N',door='S')
    dress('star',L,'FL-SE',door='W');dress('star',L,'MEP1','ST-SE')
    # walls
    face('dig',L,(-4.1,70),(-15.2,70),4.6,'shop')
    face('dig',L,(6.9,70),(-3.9,70),4.6,'works')
    face('dig',L,(7,57.3),(7,69.9),4.6,'niche')
    face('yard',L,(22.9,66.1),(15.1,66.1),5.4,'works')
    face('yard',L,(14.9,86.2),(14.9,74.9),5.4,'works')
    face('dig',L,(-10.55,51.05),(-13.7,51.05),4.6,'niche')            # north side of the freight lift; crew come out at the east end
    face('tide',L,(3.4,52.05),(-3.4,52.05),4.6,'relief');face('dig',L,(-14.1,52.55),(-25.9,52.55),4.6,'relief')
    face('yard',L,(26,51.05),(23.05,51.05),4.6,'works');face('yard',L,(19.7,51.05),(16.5,51.05),4.6,'works')
    face('tide',L,(16.5,47.95),(19.65,47.95),4.6,'living');face('tide',L,(23.05,47.95),(25,47.95),4.6,'living')
    face('tide',L,(-13.7,47.95),(-5.3,47.95),4.6,'living')
    # thresholds
    gates.append(dict({'from':'tide'},to='yard',level=L,x=11,z=57.4,ang=0,w=5.4,h=3.5,depth=1.3,names=['The Switchyard','The Spring']))
    gates.append(dict({'from':'dig'},to='dig',level=L,x=-19,z=54.6,ang=WEST,w=3.6,h=3.3,depth=1.2,names=['The Diggings','Grin Theatre']))
    gates.append(dict({'from':'tide'},to='star',level=L,x=24.4,z=20.8,ang=WEST,w=4.2,h=3.5,depth=1.2,names=['East Gate','The Spring']))
    solid(L,'gate',[7.3,56.75,.95,1.3],3.5);solid(L,'gate',[13.75,56.75,.95,1.3],3.5)
    solid(L,'gate',[-19.6,52.05,1.2,.75],3.5);solid(L,'gate',[-19.6,56.4,1.2,.75],3.5)
    solid(L,'gate',[23.8,17.95,1.2,.75],3.5);solid(L,'gate',[23.8,22.9,1.2,.75],3.5)
    for p in ([(-13.9,56.7),(-7,56.7)],[(-16.6,70.35),(22.9,70.35)],[(-16.6,74.25),(4.7,74.25)],[(23,56),(40,56)],[(23,70.1),(23,74.4)]):
        borders.append(dict(land='yard',level=L,path=[list(q) for q in p],w=.3))
    borders.append(dict(land='tide',level=L,path=[[3.6,52.2],[7,56.4],[15,56.4]],w=.34))
    medals.append(dict(land='tide',level=L,x=8.6,z=49.6,r=1.5));medals.append(dict(land='dig',level=L,x=-16.6,z=54.6,r=1.1))
    medals.append(dict(land='star',level=L,x=31,z=20.8,r=1.2));medals.append(dict(land='yard',level=L,x=-15.2,z=72.3,r=.9))
    routes.append(dict(level=L,path=[[8.4,45],[8.4,72.4],[36.8,72.4]]))
    # East Gate: four tills and the claim desk stand along the freight stage.
    solid(L,'counter',[27,17.05,2.6,.8],1.05,'Claim','S1');
    for x in (30.4,32.6):solid(L,'counter',[x,17.05,1.5,.8],1.05,'East checkout','S1')
    for x in (34.7,35.9):solid(L,'counter',[x,17.2,.7,.6],1.4,'East self pay','S1')
    solid(L,'partition',[30.35,14.9,1.4,.14],5,'hatch wall','S1')
    # Turntable, robot arch legs, build table, play figures
    solid(L,'desk',[16.75,61.5,3.3,1.2],1.05,'Ink counter','S2','S2')
    solid(L,'cabinet',[22,62.72,.86,1.42],1.3,'Ink wall','S2','S2');solid(L,'cabinet',[22.46,64.16,.4,.64],.8,'Blotting press','S2','S2')
    solid(L,'basket',[38.45,39.05,1.15,.65],.75,'Sewing corner','S6','S6')
    solid(L,'playtable',[.5,59.1,2.4,2.4],.9,'Build table','S5','S5')
    solid(L,'playtable',[-1,77.4,2.4,2.4],.95,'Hex table','GX','GX')
    for x in (-3.65,1.7):solid(L,'dice',[x,74.55,1.15,1.1],2.8,'dice door','GX','GX')
    for x in (26.75,32.72):solid(L,'arch',[x,25.2,1.05,1.6],3,'keystone arch','S6','S6')
    solid(L,'keeper',[35.2,30.4,1.7,1.7],2.4,'Mendmoss','S6','S6');solid(L,'ballrun',[26.5,30.7,1.9,5.3],1.9,'ball run','S6','S6')
    solid(L,'turntable',[11.1,64.6,3.4,3.4],1.4,'','R3')
    for z in (69.05,74.45):solid(L,'rock',[22.45,z,1.5,1],5,'lane arch')
    for x in (-11.7,-5.6):solid(L,'arch',[x,74.55,1.2,1.5],5,'relay arch','G1','G1')

def small_():
    P=lambda *a,**k:put(*a,**k)
    # Seed Court and the ring
    P('bench','tide',L,13,43,0);P('bench','tide',L,-11.6,44.4,0);P('bench','tide',L,19.4,35.8,WEST)
    P('bin','tide',L,16.2,43.4,0);P('bin','tide',L,-8.6,44.4,0);P('bin','tide',L,19.4,38.4,WEST);P('bin','tide',L,19.6,14.2,WEST)
    P('water','tide',L,4.35,50.4,EAST);P('map','tide',L,13.6,50.4,0)
    P('tree','tide',L,21.8,38.2,0);P('planter','tide',L,14.8,46.6,0);P('planter','tide',L,-12.4,46.6,0)
    for x,z in ((15.6,38.6),(18.6,31.6),(19,22.4),(15.8,16.6),(6.6,52.6),(-5.6,46.6)):P('lamp','tide',L,x,z,0)
    P('clock','tide',L,14.2,41,0);P('post','tide',L,4.6,52.6,0);P('stall','tide',L,22.4,42.6,0)
    # Bright Street
    P('bin1','dig',L,-4.3,51.98,NORTH)
    P('bench','dig',L,-24,55.55,0);P('bin','dig',L,-21.4,55.6,0)
    solid(L,'kiosk',[6.12,60.12,.6,1.76],.9,'Survey table')
    P('aed','dig',L,6.45,64.95,WEST);P('map','dig',L,-1.21,63.5,WEST);P('perch','dig',L,6.4,68.4,WEST)   # inside Understone: help and a plan without walking back out
    P('map','dig',L,-26.8,55.55,0);P('bench','dig',L,-37.2,52.8,NORTH);P('water','dig',L,-19.6,58.5,EAST)
    P('safety','dig',L,-19.75,60.4,EAST);P('lamp','dig',L,-28.8,55.4,0);P('lamp','dig',L,-35.6,52.7,0);P('bin','dig',L,-34.4,52.7,NORTH)
    for x in (-11.5,-7.5):P('pendant','dig',L,x,54.4,0,y=5.05)
    for z in (59.5,64,68):P('pendant','dig',L,-18.4,z,0,y=5.05)
    # spur, court and lane
    P('bench','yard',L,14.35,61.5,WEST);P('map','yard',L,14.6,58.5,NORTH)
    P('bench','yard',L,19.3,69.5,0);P('bin','yard',L,17.1,69,0)
    P('water','yard',L,15.8,66.9,NORTH);P('wash','yard',L,17.6,66.95,NORTH);P('aed','yard',L,19.2,66.75,NORTH)
    P('bin1','midway',L,10.1,85.75,0);P('bin1','yard',L,-19.45,80.7,EAST)
    P('bin1','yard',L,-6.88,70.95,NORTH);P('safety','yard',L,-9.66,70.7,NORTH);P('bin1','yard',L,13.6,74.1,0)
    P('bench','yard',L,-1,71,NORTH);P('planter','yard',L,2,70.9,NORTH);P('bin1','yard',L,39.2,76.6,WEST);P('bin1','yard',L,24.35,80.28,EAST)
    P('perch','yard',L,5.3,71,NORTH);P('perch','yard',L,6.2,71,NORTH)
    for x in (-15.6,-10,-4.4,1.2,6.8,12.4):P('pendant','yard',L,x,72.3,0,y=5.05)
    for z in (60,64.4):P('pendant','yard',L,8.9,z,0,y=5.05)
    for x,z in ((27.2,70.5),(33.4,70.5)):P('lamp','yard',L,x,z,0)
    P('post','yard',L,7.7,70.4,0)
    # canyon street
    P('bin','yard',L,25.1,51.85,NORTH)
    P('bench','yard',L,29.6,52.5,NORTH);P('bench','yard',L,33.2,52.5,NORTH);P('bin','yard',L,39.4,54.6,WEST)
    P('map','yard',L,17.2,51.7,NORTH);P('safety','yard',L,23.7,51.75,NORTH);P('water','yard',L,22.45,51.8,NORTH)
    for x in (14.8,19.2,23.8,28.4,37.4):P('pendant','yard',L,x,54,0,y=5.05)
    # Skyway, Tumble Grove
    P('bin1','yard',L,25.4,44.6,WEST)
    P('bin1','midway',L,-3.55,81.4,EAST)
    P('bench','orchard',L,28.6,36.7,0);P('bin1','orchard',L,26.6,29.3,EAST)
    P('bin1','orchard',L,35.1,33.4,WEST)
    P('water','tide',L,24.6,33,0)
    for x,z in ((29.2,28),(34.8,28.6),(29.2,33.6),(35,33)):P('pendant','orchard',L,x,z,0,y=5.0)
    # East Gate and the Rail door
    P('map','star',L,28.6,23.4,0)
    P('bench','star',L,37.6,23.2,0);P('bin','star',L,34.6,24.45,0)
    P('clock','star',L,35.7,23.3,0)
    P('planter','star',L,26.3,23.4,0)
    for x in (27,33.4,38):P('pendant','star',L,x,20.6,0,y=5.05)
    for i in range(3):
        P('queue','star',L,25.4+i*1.5,18.9,0)
    P('safety','star',L,35.42,12.7,EAST)
    signs.append(dict(kind='hang',land='tide',level=L,x=8.6,y=3.9,z=52.6,ang=0,lines=[dict(text='Switchyard',arrow=0),dict(text='Diggings',arrow=-pi/2),dict(text='Ink Arcade',arrow=pi/4)]))
    # the north lifts open into the Seed Court, so a guest who finds it closed for a show reads here where to go instead
    signs.append(dict(kind='times',land='tide',level=L,x=-4.4,y=1.62,z=47.95,ang=0,stand=True,text='Court closed for a show?',rows=[['Lifts','West side','1 min'],['Lifts','East side','1 min'],['Stairs','Reed Baths','1 min']]))
    signs.append(dict(kind='hang',land='yard',level=L,x=8.8,y=3.9,z=69.8,ang=0,lines=[dict(text='Relay Works',arrow=-pi/2),dict(text='Crawler Canyon',arrow=pi/2)]))
    signs.append(dict(kind='hang',land='star',level=L,x=31,y=4,z=21,ang=WEST,lines=[dict(text='Pay and claim',arrow=pi/2),dict(text='Rail',arrow=0,icon='train')]))
    signs.append(dict(kind='hang',land='dig',level=L,x=-26,y=3.9,z=54.6,ang=WEST,lines=[dict(text='Scary show',arrow=-3*pi/4),dict(text='Family route',arrow=0)]))
    signs.append(dict(kind='shop',land='dig',level=L,x=1.5,y=4.75,z=57,ang=0,text='Understone',sub='Robots and build kits'))
    signs.append(dict(kind='shop',land='dig',level=L,x=-11,y=4.95,z=57,ang=0,text='Fossil Dig'))
    signs.append(dict(kind='shop',land='yard',level=L,x=33,y=5.1,z=56,ang=0,text='Skiff Works',sub='Ride-ons'))
    signs.append(dict(kind='shop',land='yard',level=L,x=26,y=3.9,z=46,ang=WEST,text='Skyway'))
    signs.append(dict(kind='shop',land='yard',level=L,x=19,y=5.3,z=74.6,ang=0,text='Cycles',sub='Hover bikes'));signs.append(dict(kind='shop',land='yard',level=L,x=31.5,y=5.3,z=74.6,ang=0,text='Crawler Canyon',sub='Trikes and buggies'))
    signs.append(dict(kind='shop',land='paper',level=L,x=19,y=4.6,z=56,ang=0,text='Ink Arcade',sub='Print, stamp, draw'))
    signs.append(dict(kind='shop',land='paper',level=L,x=15,y=4.6,z=61,ang=WEST,text='Ink Arcade'))
    signs.append(dict(kind='exit',level=L,x=39.7,y=3.3,z=72.2,ang=WEST,arrow=0));signs.append(dict(kind='exit',level=L,x=10.25,y=3.4,z=74.9,ang=0,arrow=0))
    signs.append(dict(kind='exit',level=L,x=39.44,y=3.04,z=18,ang=WEST))
    for i,x in enumerate((31.2,33.4)):signs.append(dict(kind='till',land='star',level=L,x=x+.55,z=17.45,y=0,ang=NORTH,n=11+i,open=i==0))
    signs.append(dict(kind='floor',land='yard',level=L,x=-6,y=0,z=72.3,ang=0,text='Switchyard'));signs.append(dict(kind='floor',land='star',level=L,x=27.4,y=0,z=20.8,ang=NORTH,text='East Gate'))

    figures_();crew_();switches_()

def figures_():
    F=lambda slug,stand,k,x,z,ang,y,s=1:(put(stand,k,L,x,z,ang),put('fig_'+slug,k,L,x,z,ang,y=y,s=s))
    F('big_drums','podium','midway',-8.05,78.2,0,.4);F('buzzglow','plinth','midway',-17.6,82.8,EAST,.45);F('scoreblaze','plinth','midway',-6.3,83.4,WEST,.45,.97)
    F('shardling','plinth','dig',5.7,58.9,-.5,.45);put('fig_the_forgotten','dig',L,-6.8,66.2,WEST)
    put('case','dig',L,6.3,63.4,WEST);put('fig_periscout','dig',L,6.25,63.2,WEST,y=1.05,s=.3);put('fig_vug','dig',L,6.25,63.6,WEST,y=.55,s=.32);put('fig_vug','dig',L,6.25,63.2,WEST,y=1.55,s=.32)
    put('fig_big_crayons','paper',L,16.8,64.8,0);F('big_tread','podium','yard',26.2,77.7,.35,.4,.913)
    F('big_windup','podium','yard',33.4,58,-.4,.4,.917);F('big_rail','podium','yard',21.2,76.3,-.35,.4,.913);F('big_skate','podium','yard',28.0,49.58,2.8,.4,.913)
    put('fig_sighing_arch','dig',L,-9.4,58.6,-.55)

def extras_():
    # Solids for the things drawn in park/north-extras.mjs, and what fills the last long gaps.
    solid(L,'photo',[20,14,2.6,2.6],2.9,'Moon photo spot');solid(L,'photo',[19,16.9,.7,.7],1.5,'camera')
    solid(L,'cart',[30.1,22.5,1.8,1.1],2.4,'Pin cart');solid(L,'cart',[36.2,13.7,1.6,.9],2,'Loot wagon')
    solid(L,'basin',[38.1,68.2,1.9,1.9],.45,'Canyon spring')
    # Drawn in park/north-rooms.mjs, and the closed rock between Bright Street and Understone.
    solid(L,'rock',[23.02,75.5,.62,10.8],5.2,'Cycles back wall');solid(L,'bench',[23.64,80.6,.85,3.4],1.1,'Wheel bench')
    solid(L,'rack',[35.85,83.5,.85,1.75],1.8,'Pit wall','R2','R2');solid(L,'rack',[-19.95,73.8,.72,5.8],1.9,'Left luggage');solid(L,'rock',[-7.25,56,6.25,.99],4.75,'Street bank')
    solid(L,'deck',[-28,56,8,3.9],1.5,'Bright Bypass')
    # Drawn in park/north-far.mjs: the signal bridge, the climbing hill with its slide, the low tray in Relay Works, two cart places.
    for z in (69.25,74.81):solid(L,'post',[15.38,z-.25,.44,.5],3.3,'signal bridge')
    solid(L,'play',[30.15,29.3,3.2,3.1],1.3,'climbing hill','S6','S6');solid(L,'play',[32.15,32.4,.95,1.6],.9,'slide','S6','S6')
    solid(L,'rock',[25.96,30.4,.36,6.9],5.1,'climbing wall','S6','S6');solid(L,'rock',[25.96,39.7,.36,.3],5.1,'climbing wall','S6','S6')
    solid(L,'rack',[-16.66,75.92,.62,1.16],1.2,'low tray','G1','G1');P=put;P('bench','yard',L,-10.0,77.6,WEST)
    for x,z,a in ((-22.9,54.95,''),(13.35,69.75,'')):add(L,'park',[x-1.15,z-.55,2.3,1.1],.04,'CREW','2',False);layout_kit.solids[-1].update(room='',new=True)
    P=put;P('bin1','dig',L,-19.6,66.4,EAST);P('bin1','star',L,24.6,26.4,0);P('bench','yard',L,-19.4,83.6,EAST);P('bin1','tide',L,6.75,56.0,0);P('bench','yard',L,8.3,85.55,0);P('clock','yard',L,11.6,85.7,0)
    for x,z in ((6.3,83.4),(11.4,85.2),(13.7,80.4)):P('pendant','yard',L,x,z,0,y=5.05)
    put('perch','yard',L,39.4,67.4,WEST);put('safety','midway',L,4.4,81.3,WEST);put('clock','midway',L,-3.3,83.9,0);put('map','midway',L,-3.6,82.6,EAST);put('clock','yard',L,30.3,70.6,0)

def marks_():
    # Drawn in park/north-marks.mjs: the big piece, the type cabinet behind the press, a plant to remember and a seedling in three rooms.
    solid(L,'play',[2.15,77.95,.94,1.6],2,'big piece','GX','GX');solid(L,'rack',[22.33,58.1,.42,3.0],1.8,'type cabinet','S2','S2')
    for kind,k,x,z in (('brushbloom','ink',15.55,61.9),('seedling','ink',15.55,61.05),('dicebush','games',.52,76.95),('seedling','games',.62,76.2),
            ('pompalm','tumble',36.5,33.9),('seedling','tumble',26.0,27.6)):
        put(kind,k,L,x,z)
    # Collectors' Quarter, one floor up: the collectible that has outgrown its box, and its twin at the Sky Gate.
    solid('1','play',[-4.55,53.2,2,1.9],3.6,'too big for the box');solid('1','play',[-1.65,78.7,1.8,1.4],3.1,'too big for the box, Sky Gate')

def crew_():
    # Crew at work and the things they use, each beside its own job.
    for n,x,z,a in (('crew_host_wave',27.7,16.25,NORTH),('crew_clerk_serve',31.15,16.75,NORTH),('crew_clerk_stand',33.35,16.75,NORTH),('crew_stocker_kneel',33.2,75.0,NORTH),
            ('crew_picker_push',18.8,73.9,EAST),('crew_cleaner_mop',21.55,60.9,WEST),('crew_technician_reach',11.2,63.7,0),('crew_stocker_lift',5.9,77.2,WEST),('crew_host_stand',-4.95,58.68,SOUTH)):
        put(n,None,L,x,z,a)
    for n,x,z,a in (('pickcart',18.8,74.7,EAST),('mopset',22.4,61.4,0),('wetsign',21.0,61.7,.4),('restock',34.6,75.0,EAST),('cartonstack',5.3,77.6,0),('stepladder',-17.9,79.3,.5),
            ('totestack',31.2,15.5,0),('cleancart',-12.4,51.9,EAST),('basketstack',26.4,17.6,0),('basketstack',14.5,62.95,0),('restock',24.7,42.3,0)):
        put(n,None,L,x,z,a)

def switches_():
    # One lever for each land, beside a lift the crew arrive by, and the spot to throw it from.
    for k,name,x,z,a,jx,jz,b in (('yard','Switchyard',21.7,66.72,NORTH,21.7,67.45,SOUTH),('dig','Diggings',-5.55,50.2,WEST,-6.25,50.2,EAST),
            ('star','East Gate',28.8,13.6,EAST,29.5,13.6,WEST),('paper','Ink Arcade',19.1,51.22,NORTH,19.1,51.95,SOUTH),
            ('midway','Game Night',4.62,79.6,WEST,3.92,79.6,EAST),('orchard','Tumble Yard',24.4,28.2,EAST,25.1,28.2,WEST)):
        put('switch',k,L,x,z,a);job('power',L,jx,jz,b,name+' lights',land=k)

def wayfinding():
    """Map boards at the forks that had neither a sign nor a map in sight (redesign/signs/cover.mjs)."""
    for level,land,x,z,ang in (('0','tide',25,47,pi/2),('0','yard',22.5,67,pi/2),('0','tide',-8.3,47.6,0),('0','tide',36.8,42,-pi/2),):put('map',land,level,x,z,ang)

def people_():
    G=lambda *a:groups.append([L,*a])
    G(7.2,47.6,NORTH,'family',11);G(-9,49.4,EAST,'pair',12);G(16.8,20,WEST,'friends',13);G(18.8,27.8,WEST,'family',14)
    G(-22.8,54.2,EAST,'pair',15);G(-9.6,54.9,SOUTH,'pair',16);G(-11.2,62,0,dict(type='watching',n=5,r=1.9),17)
    G(12.8,66.3,NORTH,dict(type='watching',n=5,r=2.9),18);G(-9.5,73.5,SOUTH,dict(type='watching',n=4,r=1.25),19)
    G(2.4,74.9,SOUTH,dict(type='watching',n=4,r=1.6),20);G(31,54.8,EAST,'family',21);G(33,63.8,SOUTH,dict(type='watching',n=6,r=4.2),22)
    G(18.6,72.6,EAST,'family',23);G(34.4,78,SOUTH,dict(type='watching',n=5,r=3),24)
    G(31.2,18.7,SOUTH,dict(type='queue',n=4),25);G(36.4,20.6,EAST,'family',26);G(28.3,18.6,SOUTH,'pair',27)
    walks.append(dict(level=L,path=[[11.2,54.9],[11.2,60.8],[9.55,63],[9.55,72.4],[36.7,72.4],[36.7,54.9]],closed=True,n=12,seed=41))
    walks.append(dict(level=L,path=[[-31,53.6],[-21.4,53.6],[-19.8,54.3],[-15,54.3],[-9,54.4],[5.4,54.4]],closed=False,n=9,seed=42))
    crowds.append(dict(level=L,seed=31,spots=[dict(x=20.1,z=68.9,ang=SOUTH,pose='sit'),dict(x=20.6,z=68.9,ang=SOUTH,pose='sit',age='child'),
        dict(x=28.2,z=36.7,ang=SOUTH,pose='sit'),dict(x=13.4,z=43,ang=SOUTH,pose='sit')]))

def play_():
    job('pick',L,-12,84.4,NORTH,'Relay Works kit wall');job('pick',L,-5.6,82.4,EAST,'last boxed Ghoul Patrol');job('fill',L,6.4,75.6,NORTH,'games from the freight recess')
    job('face',L,37.6,32,EAST,'Tumble Yard nests');job('fill',L,25.4,63.6,NORTH,'skiff rack');job('claim',L,28,81.4,NORTH,'check the ride-on, tie its claim tag')
    job('hand',L,28.2,16.3,NORTH,'claim desk, East Gate');job('scan',L,31.1,16.3,NORTH,'East Gate checkout');job('bin',L,7.6,68.2,WEST,'court bins');job('bin',L,-4.3,52.6,SOUTH,'Bright Street bins')
    job('mop',L,20.3,60.55,EAST,'ink on the floor');job('wind',L,10.2,74,NORTH,'tower clock');job('reset',L,13.1,63.7,NORTH,'turn the table for the next engine')
    job('collect',L,29.7,45.4,WEST,'racers off the track');job('wipe',L,31.4,35.9,NORTH,'soft floor');job('pick',L,20,63.9,NORTH,'print wall');job('pick',L,-9.5,67.8,NORTH,'strata counter')
