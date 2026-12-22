"""Level 1, the Loop: Canopy Market, Clockwork Row, Collectors' Quarter, the Showground, and the Grin hall. Owner of this file: the Loop seat."""
import plankit
from plankit import *
N,E_,S_,W_=NORTH,EAST,SOUTH,WEST
def gone(where):
    """Take away old fixtures that belong to a room."""
    keep=[q for i,q in enumerate(solids) if not where(q)]
    plankit.ITEMS0-=len(solids)-len(keep);solids[:]=keep
def rooms_():
    # The canyon hole gives way to the corner deck and the balcony; the Sky bridge joins the floor.
    holes['1']=[h for h in holes['1'] if h[:2] not in ([14,56],[-13,38])]+[[18.6,56,21.4,2.9],[16.1,58.9,23.9,11.1],[14,70,26,10],[-16.5,39.4,2,2]]
    floor['1'].append([-14,80,28,8])
    gone(lambda q:q['l']=='1' and q['k']=='park' and q['b'][0]>-40)
    for i,b in enumerate(([24.7,23.6,3,2.4],[-27,31.8,2.8,2.2])):cluster(f'PAD{i}','1',b,None,y=(5.9,6.2))
    # Collectors' Quarter. Cast Parade is a new room; only its three runs of stock come along.
    room('PARADE','Cast Parade','1',[-2.4,63,9.4,13.1],3.3,'L5')
    room('NOOK','Figure Nook','1',[5,56,8.8,4],3.2,'L6')
    cluster('CP-W','1',[34.4,40.4,.9,6.2],('1',6.05,64.6,0),runs=('L5/W',),y=(6.1,8.4))
    cluster('CP-I','1',[30.2,42.8,1.1,6.2],('1',2.6,64.4,0),runs=('L5/I',),y=(6.1,8.2))
    cluster('CP-E','1',[29.65,35.6,2.2,.8],('1',.6,75.2,0),runs=('L5/E',),y=(6.1,8.2))
    drop('L5',into='PARADE')
    cluster('NK-W','0',[-6.1,54.8,2.2,.8],('1',6.2,56.55,2),runs=('S4/W',),y=(.1,2.5))
    cluster('NK-I','0',[-2.6,54.35,1.2,1.1],('1',9.2,57.4,2),runs=('S4/I',),y=(.1,2.2))
    cluster('NK-E','0',[-2.6,52.4,1.2,.8],('1',12,56.55,2),runs=('S4/E',),y=(.1,2.2))
    drop('S4',into='NOOK')
    # Showground. The bandstand goes 8 m north, its host to the concourse, the cabinets stay in the arcade.
    cluster('BAND','1',[25.7,29.8,14.7,5.8],('1',25.7,37.8,0))
    cluster('BANDTOP','1',[25.7,23.9,14.7,5.9],('1',25.7,31.9,0),y=(8.75,12))
    cluster('HOST','1',[28,25.4,4.3,3.3],('1',19.2,36.2,0),y=(5.9,8.75))
    for q in solids:
        if q['room']=='SHOW' and q['k']=='screen':q['b'][1]+=8;q['room']='STAGE'
    rooms['SHOW']['b']=[26,24,14,5.4]
    room('STAGE','Backstage','1',[26,43.05,9.4,8.9],3.6,'SHOW')
    # Pantry Row opens to three rows and two aisles.
    cluster('PR-MID','1',[-26.75,14.15,10.8,3.1],('1',-26.75,15.75,0))
    cluster('PR-SNACK','1',[-26.75,17.95,7.9,1.35],('1',-26.75,20.95,0))
    room('HATCHN','Crew hatch','1',[-2.4,76.1,10.4,2.1],3.3,'WORK')
    room('LANE1','Crew lane','1',[-40,20.6,2.9,18],4,'WORK')
    for k in ('L2','L3','L4','L6','SHOW','REST1','WC1','REED1'):strip(k,'fascia','sign','crest')
    strip('L6','floor');strip('REST1','floor','strips');strip('SHOW','floor','back','lid','strips');strip('REED1','back');strip('L3','back')
    for k in ('PARADE','NOOK','STAGE','LANE1','HATCHN'):strip(k,'back')
    solid('1','pantry',[-26.2,12.4,7,.85],2.9,'cold');solid('1','pantry',[-26.1,15.8,9.9,2.85],2.6,'middle')
    solid('1','pantry',[-25.2,21.4,5.7,.6],1.6,'snack');solid('1','pantry',[-26.6,13.25,.6,1.5],2.4,'grown')
    solid('1','stage',[27.6,39.1,7.6,3.75],1,'band');[solid('1','rail',b,1.1,'marble') for b in ([-16.7,39.2,2.4,.2],[-14.5,39.4,.2,2.2])]
def lay():
    rooms_()
    open_=guest('1')
    def take(name,shape,**k):
        nonlocal open_
        g=open_.intersection(shape);open_=open_.difference(shape);land(name,'1',g,**k)
    take('tide',Point(0,28).buffer(16.4,quad_segs=16),ceil=11.64,drop=.7)
    take('collect',box(-15,80,15,90))
    take('collect',box(-19.1,56,19,80),ceil=9.98,drop=.55)
    take('collect',box(-7,42.5,16.3,56),ceil=11.64,drop=.8)
    take('market',unary_union([box(-40,0,22,12.2),box(-40,12.2,-13.6,24.8)]),ceil=11.64,drop=.8)
    take('clock',box(-40,24.8,-7,56),ceil=11.64,drop=.8)
    take('clock',box(-40,56,-19,60),ceil=9.98,drop=.5)
    take('midway',box(-40,0,40,56),ceil=11.64,drop=.8)
    land('midway','1',B(rooms['SHOW']['b']),ceil=11.64,drop=.8)
    land('collect','1',B(rooms['PARADE']['b']));land('collect','1',B(rooms['L6']['b']));land('clock','1',B(rooms['REST1']['b']));land('collect','1',B(rooms['NOOK']['b']),ceil=9.98,drop=.55)
    land('crew','1',B(rooms['LANE1']['b']),ceil=11.64,drop=.5);land('crew','1',B(rooms['HATCHN']['b']),ceil=9.98,drop=.4);land('crew','1',B(rooms['STAGE']['b']),ceil=11.64,drop=.6)
    dress('market','1','ST-SW','FL-SW','DW-SW','MEP0','GREASE')
    dress('clock','1','PL-W','ST-NW','GR');dress('clock','1','FL-NW',door='S')
    dress('collect','1','PL-N','MEP2','FL-N','ST-N2')
    dress('midway','1','PL-E','MEP1','ST-P','ST-SE','ST-NE','MEP3');dress('midway','1','FL-NE',door='S');dress('midway','1','FL-SE',door='N')
    walls_();rails_();small_();signs_();people_();jobs_()
def walls_():
    f=lambda land,a,b,h,kind:face(land,'1',a,b,h,kind)
    f('market',(-13.7,12.1),(-19,12.1),5.45,'niche')                         # Canteen north side, east of the cold wall
    f('clock',(-26,39),(-26,42),5.45,'works');f('clock',(-25.6,42),(-14,42),5.45,'works')   # Reed baths behind the marble run
    f('clock',(-14,52),(-16.3,52),5.45,'relief');f('clock',(-18.7,52),(-26,52),5.45,'relief');f('clock',(-28.1,35),(-30.8,35),5.45,'relief');f('clock',(-26,52),(-35.5,52),5.45,'shop')
    f('clock',(-14,42),(-14,47.9),5.45,'living')
    f('midway',(-32,60),(-19,60),3.3,'relief')                            # Grin side of the foyer, until the playbill arcade stands
    f('collect',(5,56),(5,48),5.45,'relief');f('collect',(5,60),(5,56.05),3.3,'niche');f('collect',(16,51.3),(16,56),5.45,'niche')
    f('collect',(-7,60.2),(-7,69.4),3.3,'shop');f('collect',(-7,72.6),(-7,80),3.3,'shop')
    f('collect',(-2.4,76.1),(-2.4,71.5),3.3,'shop');f('collect',(-2.4,67.5),(-2.4,63),3.3,'shop')
    f('collect',(-2.4,63),(7,63),3.3,'niche');f('collect',(7,63),(7,71.2),3.3,'shop');f('collect',(7,74.2),(7,76.1),3.3,'plain')
    f('collect',(-2.4,78.25),(-2.4,76.1),3.3,'plain');f('collect',(4.75,78.25),(-2.4,78.25),3.3,'relief')
    f('collect',(13.8,56),(5,56),3.3,'plain');f('collect',(-7,80),(-19,80),3.3,'relief')
    f('midway',(26,51.95),(26,51.05),5.45,'works');f('midway',(26,47.95),(26,46.7),5.45,'plain');f('midway',(26,44.6),(26,43.05),5.45,'plain')
    f('midway',(35.4,51.95),(26,51.95),5.45,'relief')
    f('market',(-40,20.6),(-37.1,20.6),5.45,'plain');f('clock',(-37.1,38.6),(-40,38.6),5.45,'plain')
    f('clock',(-31,20),(-31,36),5.45,'relief');f('crew',(-37,36),(-37,20),5.45,'works')
    # The Sluice shaft in the floor's upper half: dressed outside until its portholes are cut.
    f('market',(-37,20),(-31,20),5.45,'works');f('clock',(-31,36),(-37,36),5.45,'works')
    gates.append({'from':'tide','to':'collect','level':'1','x':-7.95,'z':49.6,'ang':0,'w':3.6,'h':3.3,'depth':1.4})
def rails_():
    rail('collect','1',[(14,88),(14,70),(16.1,70),(16.1,58.9),(18.6,58.9),(18.6,56)])
    rail('collect','1',[(-14,80),(-14,88)])
    rail('midway','1',[(18.6,55.9),(39.8,55.9)]);rail('midway','1',[(39.8,43),(39.8,9)]);rail('midway','1',[(39.8,56),(39.8,52)])
    rail('clock','1',[(-16.65,39.25),(-14.35,39.25),(-14.35,41.55)])
def small_():
    M,C,Q,G='market','clock','collect','midway'
    def p(kind,land,x,z,ang=0,**k):put(kind,land,'1',x,z,ang,**k)
    # Collectors' Quarter
    for x in (-12,12):p('bin',Q,x,84.5,N)
    p('map',Q,4.4,83.3,N);p('clock',Q,-7.8,84.6,N);p('bench',Q,-10.4,82.6,N);p('bench',Q,9.6,84.6,N);p('planter',Q,-13,86.6,N);p('planter',Q,13,86.6,N)
    p('safety',Q,3.6,78.95,N);p('bench',Q,1,79.1,N);p('bin1',Q,2.6,79)
    p('tree',Q,-1,56.4);p('perch',Q,.7,56.4,E_);p('perch',Q,-2.7,56.4,W_);p('perch',Q,-1,54.7,S_);p('perch',Q,-1,58.1,N)
    p('bin',Q,-6.1,53.2,E_);p('clock',Q,-4.3,52.5,N);p('map',Q,0,52.65,N)
    p('water',Q,2.6,52.7,N)
    for z in (62.8,65.4,68):p('bench',Q,14.5,z,E_)
    p('bin',Q,8.2,69.6);p('tree',Q,10.4,67.6);p('perch',Q,8.8,67.6,W_);p('perch',Q,10.4,69.2,N);p('lamp',Q,12.8,71.6);p('planter',Q,12.9,60.6,E_);p('bin1',Q,17.4,58.4,S_)
    p('lamp',Q,18.2,58.4)
    # Cast Parade: three of the cast stand out on the floor, each closing one line of sight, under their own lamps
    for who,x,z,a,k in (('snorkmaw',-1.1,74.5,pi/4,1),('drizzle_bead',4.9,63.95,N,1),('dahl_ironbloom',-1.2,64.4,3*pi/4,1)):
        p('plinth',Q,x,z,a);p('fig_'+who,Q,x,z,a,y=.45,s=k)
    for x,z in ((-.2,65.6),(-.2,69.5),(.4,73),(4.9,65.4),(4.9,69),(4.6,72.6)):p('pendant',Q,x,z,y=3.55)
    # Hushed Cove: low lanterns in place of ceiling tubes
    for x,z in ((-29.4,26.8),(-26.4,28.2),(-28.6,31),(-26.2,33.6)):p('pendant',C,x,z,y=3.1)
    # Clockwork Row
    p('bin1',C,-21.1,59.4);p('bin',C,-31.2,59.1,S_);p('map',C,-26,59.2,S_)
    p('safety',C,-19.9,59.3,S_);p('clock',C,-11,51.6,N);p('water',C,-12.5,51.7,N)
    p('bench',C,-24,41.1);p('bench',C,-20.6,41.1);p('bin',C,-18.3,41.1);p('planter',C,-27,37.6,E_)
    p('bin',C,-31.2,37.4,S_)
    p('lamp',C,-18,36.6)
    p('bench',C,-22.6,59.1,S_);p('tree',C,-21.6,36.6);p('safety',C,-35,37.4,S_);p('water',C,-33.2,38.4,S_);p('map',C,-20,33.2,E_)
    # Canopy Market
    p('tray',M,-12.6,8.1,N);p('wash',M,-10.7,8.15,N);p('water',M,-9.2,8.15,N);p('bin1',M,-7,8.1);p('bin',M,19.4,8.2,N)
    p('bin',M,-16.6,19.6,E_);p('planter',M,-13.8,14.6,E_);p('perch',M,-16.7,21.3,E_);p('bench',M,-27.6,24.3,S_)
    p('bin',M,-30.2,16.9,S_);p('safety',M,-14.6,12.75,N);p('cartbay',M,-35.4,18.2);p('perch',M,-38.6,14.9);p('perch',C,-36.6,53);p('clock',M,-17.4,22.6)
    for x in (-8,-1,6,13.2):p('lamp',M,x,8)
    p('bench',M,-4.4,8.1,N);p('bench',M,2.6,8.1,N);p('bin',M,4.6,8.1,N);p('planter',M,.6,8.1,N);p('bench',M,9.4,8.1,N);p('planter',M,11.4,8.1,N)
    p('map',M,15.7,12.4,N);p('tree',M,18.6,13.6)
    # Showground
    p('bin',G,21.2,12.6,N);p('safety',G,29.7,15.5,N);p('bin',G,38.9,20.6,W_)
    p('bench',G,38.9,12.4,W_);p('bin1',G,38.9,10.6,W_);p('bench',G,33,20.8,S_);p('planter',G,36,20.8);p('tree',G,28.2,21.4)
    p('bin',G,25.5,32.4,W_);p('map',G,20.2,32.2,N);p('clock',G,18.6,41.6);p('tree',G,17.4,33.6);p('lamp',G,24.9,34.4);p('bin1',G,17.4,23.6);p('lamp',G,24.9,37)
    p('water',G,24.9,40.6,W_);p('bin',G,24.6,43.6,S_)
    p('cartbay',G,37.6,38.6,W_);p('bin',G,17.8,43.4);p('bin1',G,38.9,35);p('perch',G,16.8,36);p('perch',G,16.8,37.6);p('safety',G,25.4,38.8,W_)
    p('bin',G,33.4,53)
    p('bench',G,29,55.1,S_);p('bench',G,36,55.1,S_);p('lamp',G,32.4,55.2);p('map',G,37.4,52.9)
    p('aed',Q,-6.3,47.7);p('aed',G,25.1,42.2,W_);p('aed',M,-25.2,24.4,S_);p('water',Q,8.6,86.4,N);p('bin1',Q,-1.9,68);p('map',M,-30.3,20.9,E_);p('safety',M,-30.3,22.6,E_);p('water',G,25.1,22.8,W_);p('safety',Q,4.3,47.6);p('bin',Q,4.6,46.7);p('bin1',C,-18.2,72);p('clock',G,24.4,14.2)
def signs_():
    s=lambda kind,land,x,y,z,ang,text='',**k:signs.append(dict(kind=kind,land=land,level='1',x=x,y=y,z=z,ang=ang,text=text,**k))
    s('shop','market',-24,4.15,12.2,N,'Sky Canteen')
    s('shop','clock',-30.7,4.3,38.95,0,'Clock Garden');s('shop','clock',-17.5,3.9,52.1,N,'Reed Baths')
    s('shop','collect',-7.95,4.13,48.46,0,'Vault Cross',w=2.2);s('shop','tide',-7.95,4.13,50.74,N,'The Spring',w=2.2)
    s('shop','collect',9.4,2.95,60.1,N,'Figure Nook')
    s('shop','collect',-2.5,2.95,69.5,-pi/2,'Cast Parade')
    s('shop','midway',33,4.3,29.5,N,'Pulse Arcade');s('shop','midway',33,4.3,29.3,0,'Pulse Arcade');s('shop','midway',30.4,3.9,11.6,N,'Pond Baths')
    hang=lambda land,x,z,ang,lines,y=2.85:signs.append(dict(kind='hang',land=land,level='1',x=x,y=y,z=z,ang=ang,drop=.5,lines=[dict(text=t,arrow=a,icon=i) for t,a,i in lines]))
    hang('collect',-4.7,79.6,N,[('The Spring',0,'info'),('Cast Parade',-pi/2,'show'),('Listening Room',pi/2,'music')])
    hang('collect',-4.7,60.6,0,[('Sky Train',0,'train'),('Canyon Balcony',pi/2,'info')])
    s('exit','collect',10.25,2.7,74.95,0)
def people_():
    walk=lambda path,n,seed,**k:walks.append(dict(level='1',path=[list(p) for p in path],n=n,seed=seed,**k))
    ringp=[(16.2*cos(a),28+16.2*sin(a)) for a in [tau*i/24 for i in range(24)]]
    walk([(round(x,2),round(z,2)) for x,z in ringp],22,11,closed=True)
    walk([(-4.7,82),(-4.7,58),(-7.95,53.8),(-7.95,46.4)],14,12,closed=False)
    walk([(-34,54),(-12,54)],8,14,closed=False)
    walk([(20,18.85),(37,18.85)],6,15,closed=False)
    g=lambda x,z,ang,kind,seed:groups.append(['1',x,z,ang,kind,seed])
    g(-1,56.4,E_,dict(type='watching',n=5,r=2.6),21);g(9,58.3,S_,'pair',22)
    g(5,82.4,N,'family',25);g(-9,83,N,'friends',26);g(30.5,37.8,S_,dict(type='watching',n=9,r=3.6),27)
    g(21.4,37.8,W_,dict(type='watching',n=5,r=2.9),28);g(-28,54.9,E_,'family',29);g(-15.5,40.4,S_,dict(type='watching',n=5,r=2.4),30)
    g(-16.9,6.4,E_,dict(type='queue',n=5),31);g(37,27,E_,'pair',32);g(-22,14.5,S_,'pair',33);g(-23,20,N,'family',34);g(16.4,66,E_,'pair',35)
def jobs_():
    j=lambda kind,x,z,ang,note,level='1',**k:job(kind,level,x,z,ang,note,**k)
    j('face',10.5,50.6,N,'Square up the Vault edition case');j('face',-13,78.3,N,'Hang the headphones straight');j('face',-22,14.1,S_,'Turn the drink labels forward')
    j('face',5.2,68,E_,'Face up the hero wall');j('face',-28.1,45.5,E_,'Face up the wind-up toys')
    j('fill',7.6,58,S_,'Fill the Figure Nook pegs');j('fill',-13,71.3,S_,'Fill the rhythm table');j('fill',-22.5,15,S_,'Fill the chilled drinks, oldest in front')
    j('face',-20.9,19.4,S_,'Face up the cookie bay');j('face',3.1,71.4,S_,'Face up the villain island');j('face',11,54.3,N,'Face up the lunette wall')
    j('fetch',5.6,77.2,N,'Bring totes from the north freight lift');j('fetch',-30.2,14.6,W_,'Bring chilled totes from the freight lift');j('fetch',18.1,47.2,N,'Bring prizes from the east freight lift')
    j('tray',-12.6,9,S_,'Empty the tray station');j('wipe',-6,3.4,S_,'Wipe a dining table');j('mop',-14.8,4.6,W_,'Mop up a melted scoop')
    j('wind',-31.2,45.4,N,'Wind the big clock');j('wind',-13.4,40.4,W_,'Free a stuck marble');j('fix',1.6,71.8,N,'Thread the picture drum')
    j('fix',31,27.4,E_,'Restart a games cabinet');j('fill',28.6,27,E_,'Refill the prize counter');j('host',20.6,34.8,N,'Walk Jinglebop to his ring')
    j('host',34,33,N,'Seat a guest in the wheelchair bay');j('host',30.6,47.4,S_,'Call the show from backstage');j('host',4,85.4,N,'Meet the train with a transfer order')
    # Every bin, fountain and tray station can be served: stand in front of it, facing it.
    for name,l,x,z,a,y,q in list(props):
        what,_,land=name.partition('_')
        note=dict(bin='Change the bags',bin1='Change the bag',water='Clean the fountain',wash='Refill the soap')
        if l=='1' and what in note:job('bin' if what.startswith('bin') else what,'1',x+.95*sin(a),z-.95*cos(a),a+pi,note[what])
    # One light switch for each land, on the crew side's wall, and the spot to stand at.
    for land,x,z,a,name in (('market',-38.5,20.25,0,'Canopy Market lights'),('clock',-38.5,38.95,N,'Clockwork Row lights'),('collect',-2.75,77.2,W_,"Collectors' Quarter lights"),('midway',25.65,47.35,W_,'Showground lights')):
        put('switch',land,'1',x,z,a);job('power','1',x+.7*sin(a),z-.7*cos(a),a+pi,name,land=land)
    j('fix',-30,69.8,N,'Oil the chattering teeth','G');j('fix',-22.2,70.5,N,'Close the exit drape','G')
tau=2*pi
