"""The Spring Arcade. Plan coordinates in metres, east x, north z.
Boundaries are net allocations. A department may have a bevel on its walking face.
"""
from shapely.geometry import box, Point, Polygon, LineString
from shapely.ops import unary_union as union
from stock import RACKS
from pathlib import Path

HERE=Path(__file__).resolve().parent
def B(x,X,z,Z): return box(x,z,X,Z)
def rect(x,z,w,d): return B(x-w/2,x+w/2,z-d/2,z+d/2)
def disk(x,z,r): return Point(x,z).buffer(r,quad_segs=128)
def chamfer(x,X,z,Z,c=0):
    return Polygon([(x+c,z),(X-c,z),(X,z+c),(X,Z-c),(X-c,Z),(x+c,Z),(x,Z-c),(x,z+c)])
floors=[0,1,2,-1]
eye=disk(0,28,14.2)
canyon=B(14,40,56,80)
under=[(-40,-35,0,14),(31,40,16,22),(35,40,0,16),(-48,-40,14,46),(-40,31,16,22),(-40,-27,14,16),(-40,35,46,50),
       (8,13,50,72),(-17,-9,22,30),(-40,-35,44,54),(35,40,44,54),
       (-40,-32,36,46),(-19.2,-15.2,50,54),(16.5,20.5,50,54),(-48,-40,46,50)]
slabs={0:union([B(-70,-40,0,84),B(-40,40,0,82)]),
       1:union([B(-70,-40,0,56),B(-40,40,0,80)]).difference(canyon).difference(eye),
       2:B(-40,40,0,54).difference(eye),-1:union([B(*p) for p in under])}
rooms={i:{} for i in floors}
cores={i:{} for i in floors}
names={}
def add(l,k,name,x,X,z,Z,c=0):
    names[k]=name
    rooms[l][k]=chamfer(x,X,z,Z,c)
def shaft(k,x,z,w,d,ls):
    for l in ls: cores[l][k]=rect(x,z,w,d)
for hand,dx in [('W',-1),('E',1)]:
    shaft('ST-S'+hand,37.5*dx,4.5,4.6,9,floors)
    shaft('ST-N'+hand,37.5*dx,49,4.6,9,floors)
    shaft('PL-'+hand,19.6*dx,28,3.2,3.2,[0,1,2])
    shaft('FL-S'+hand,29*dx,20,3.2,3,floors)
    shaft('FL-N'+hand,(17.2 if dx<0 else 18.5)*dx,51.75,3.4,3.5,floors)
shaft('ST-N2',-17.5,75.5,4.6,9,[0,1])
shaft('ST-CS',-67.5,4.5,4.6,9,[0,1])
shaft('ST-CN',-67.5,51.5,4.6,9,[0,1])
shaft('PL-N',0,47.85,3.2,3.2,[0,1,2])
shaft('FL-N',10.5,69,3.2,3,[0,1,-1])
shaft('FL-OPS',-42.25,42,3.8,3.4,[-1,0,1])
shaft('WL-W',-46,18,2.8,2.8,[-1,0,1])
shaft('DW-SW',-33,20,3,3.4,[-1,0,1])
shaft('CREW',-60,34,3,3,[0,1])
for l in (0,1,2):add(l,'WC'+str(l),'Pond WC',22,34,1,12)
for line in [
('S1','Star Post',-34,-10,0,13),('IMP','Impulse',-10,-7,0,9),
('S1F','Takeaway',3,7,1,7),('HELP','Guest help',7,21,1,11),
('S3','Goo Sluice',-39,-22,22,38,1.6),('S7','Lagoon',-35,-22,38,52,1.8),
('S5','Matt’s Garage',-39,-22,56,68,1),('SD','Fossil Dig',-18,-4,56,68,1.8),
('G1','Relay Works',-39,-21,72,81,1),('GX','Game Night',-15,4,72,81,1),
('R1','Cycles',5,15,73,81,1),('R2','Crawlers',18,39,70,81,1),
('R3','Skiffs',14,39,56,69,2),
('S2','Print Shop',-15,-5,46,50.5,1),('S4','Vinyl',-13,-5,51,55,1),
('S6','Tumble Yard',22,39,22,34,2.5),('S8','Skyway',22,35,35,49,2),
('DUG','Drive Up & Go',-65,-50,1,26),('MEP','Plant',-49,-40.5,1,14),
('SWV','Waste + power',-48,-40.5,22,27),
('CRW0','Staff entry',-69.5,-62,30,41),
('MEP2','Air + water',-69.5,-62,41,46.5),
('OPS','Stock control',-55,-44.5,30,55),
('DOCK','Air freight',-69.5,-40.5,56,84)]:add(0,*line)
rooms[0]['S9']=disk(0,28,10.5)
names['S9']='Tidekeeper'
for line in [
('L4','Plant kitchen',-34,-14,0,13),('DIN','Canopy dining',-13,10,0,10),
('SHOW','Midway',22,39,22,32,2),('L2','Listening',-39,-22,22,34,2),
('L3','Clock Garden',-35,-22,35,49,1.5),('L5','Cast Parade',22,35,33,44,1),
('REST1','Quiet cove',22,35,45,53,1),('L1','Grin Theatre',-39,-20,58,79,1.2),
('L6','Vinyl Vault',-12,8,53,66,2),
('HUSH','Sleep garden',-65,-54,1,19),('LOCK','Changing',-69.5,-54,20,46.5),
('PLAY','Crew games',-65,-54,47,55.5),('CAFE','Free kitchen',-51,-40.5,1,24),
('PERF','Backstage',-51,-40.5,25,55.5)]:add(1,*line)
for line in [
('REST','Quiet garden',-34,-19,0,12),('A3S','Paper houses',-18,18,0,10,1),
('A3','Cloud Room',-39,-22,22,35,2.5),('A2','Crystal Choir',-35,-22,36,49,2),
('A1','Opal Atelier',22,39,22,33,1.6),('A4','High Orchard',22,35,34,49,1),
]:add(2,*line)
# A shaft belongs only to its core. These tenant envelopes wrap the core wall.
for key,core in [('CAFE','WL-W'),('LOCK','CREW'),('PERF','FL-OPS')]:
    rooms[1][key]=rooms[1][key].difference(cores[1][core].buffer(.15,join_style=2))
add(-1,'PUMP','Pump vault',-17,-9,22,30)
# Service rooms use internal through aisles. The drawings reserve their net envelopes.
public={l:slabs[l].intersection(B(-40,40,0,84)) for l in (0,1,2)}
racks={}
for l in (0,1,2):
    for k,g in rooms[l].items():
        if k not in RACKS:continue
        a,b,c,d=g.bounds
        length,depth=RACKS[k]
        if k=='S1':q=rect(-7.35,4.5,depth,length)
        elif k=='L4':q=rect(-18.7,7,depth,length)
        elif k=='L1':q=rect(-38.4,69,depth,length)
        else:q=rect((a+c)/2,d-1.45,length,depth)
        racks[k]=q
# Landings are clear, uses are superimposed on circulation, never on a tenant.
lobbies={'PL-W':rect(-19.6,24.4,4,4),'PL-E':rect(19.6,24.4,4,4),'PL-N':rect(0,44.25,4,4)}
stairs={'ST-SW':(-37.5,10.25),'ST-SE':(37.5,10.25),
        'ST-NW':(-37.5,43.25),'ST-NE':(37.5,43.25),'ST-N2':(-17.5,69.75)}
freight={'FL-SW':(-29,17),'FL-SE':(29,17),'FL-NW':(-17.25,48.5),
         'FL-NE':(18.5,48.5),'FL-N':(10.5,66)}
# Threshold centres on the common side of open-front departments.
doors={
0:{'S1':(-11,14.5),'IMP':(-5.5,6),'S1F':(1.5,4),'HELP':(13,12.5),'WC0':(24,14),
'S3':(-20,34),'S7':(-20,42),'S5':(-20,61),'SD':(-2,60),'G1':(-23,70),
'GX':(-6,70),'R1':(7,71),'R2':(17,71),'R3':(12.5,60),'S2':(-8,44.5),'S4':(-3.5,53),'S6':(24,20.5),'S8':(20.5,39)},
1:{'L4':(-19,14.5),'DIN':(5,11.5),'WC1':(25,14),'SHOW':(24,20.5),'L2':(-20.5,32),
'L3':(-20,40),'L5':(20,38),'REST1':(21,46),'L1':(-27,56),'L6':(-1,51.5)},
2:{'REST':(-22,13.5),'A3S':(12,11.5),'A3':(-20.5,32),'A2':(-20,41),
'WC2':(25,14),'A1':(24,20.5),'A4':(20,41)}}

# East and west cut-throughs to the outboard stairs. Tenant spill areas
# south of the walk become paired window displays or seating.
for l,gates in enumerate([('S7','S8'),('L3','L5'),('A2','A4')]):
    for k in gates:
        g=rooms[l][k]
        rooms[l][k]=g.difference(B(-40,40,40,43.6))
        if k=='L5':
            rooms[l][k]=g.intersection(B(20,40,31,40))
            racks[k]=rect(28.5,38.5,6,.6)
# Separate the cross-aisle from the sales front
for l,k,z in [(0,'S7',45.5),(0,'S8',38.5),(1,'L3',38.5),(1,'L5',38.5),(2,'A2',46),(2,'A4',46)]:
    doors[l][k]=(-20 if k in ['S7','L3','A2'] else 20,z)

# Plan fixtures, set within the tenant allocations. These are exclusive areas.
fittings={l:{} for l in floors}
def fit(l,k,host,g): fittings[l][k]=(host,g)
for k,g in racks.items():
    l=next(i for i in floors if k in rooms[i])
    fit(l,'rack '+k,'IMP' if k=='S1' else k,g)
for i in range(10):
    size=2.6 if i<6 else 2.1
    xx=-34+min(i,6)*2.6+max(i-6,0)*2.1
    fit(0,'counter '+str(i+1),'S1',B(xx,xx+size-1.60,3,6))
    for j in range(2):fit(0,f'q{i}-{j}','S1',rect(xx+size/2,7.2+j*2.4,1.2,2.4))
fit(1,'hot kitchen','L4',B(-34,-20,3,13))
fit(1,'stage','L1',rect(-29,73,10,4.8))
fit(1,'seats 32','L1',rect(-29,68.85,13,3.2))
fit(1,'seats 28','SHOW',rect(30.5,28,11.5,4))
fit(1,'fork 4','L1',rect(-35,59.7,4.5,2))
fit(0,'villa','S7',rect(-29,46,2.1,.7))
fit(2,'Pogoform','A3',rect(-28,27,2.5,1.45))
for j in range(4):
    fit(0,'backstock '+str(j),'OPS',rect([-54.4,-50.4,-49.4,-45.1][j],48.2,1,10))
# Cart stalls face the host's interior. Future detailed plans must add manoeuvring space.
parking={
0:{'HELP':(18,9),'WC0':(31,10),'GX':(-12,74),'S6':(26,24),'S3':(-35.5,24)},
1:{'WC1':(31,10),'L2':(-35,24),'L1':(-35.25,76.55),'SHOW':(31,24),'DIN':(6,2)},
2:{'WC2':(31,10),'A3':(-35,24),'A4':(30,36)}}
for l,entries in parking.items():
    for key,(x,z) in entries.items():
        n=4 if key in ('DIN','SHOW','L1') else 2
        for j in range(n):fit(l,'park '+key+str(j),key,rect(x+1.2*(j-(n-1)/2),z,1.2,1.8))
# Baffles run from wall to wall except at alternate ends. The public gap is 3.0 m.
baffles=[B(-39,-24,60.9,61.1),B(-28,-20,64.7,64.9)]
for i,g in enumerate(baffles):fit(1,'baffle '+str(i),'L1',g)
grin=[(-27,56),(-27,59.5),(-22,59.5),(-22,63),(-31,63),(-31,66),(-29,66)]
# Sluice bend plus return. At the deepest turn the outside wall flares.
import math
def polar(at,r,a):
    return (at[0]+r*math.cos(math.radians(a)),at[1]+r*math.sin(math.radians(a)))
goo=[polar((-37,30),9.5,26-i) for i in range(53)]
goo+= [(-30,24),(-32,24)]
sluice_fin=B(-34.5,-30.8,26.2,26.6)
fit(0,'return','S3',sluice_fin)

# Fixed reservations within departments. No deductions for partitions yet.
for l in range(3):
    for a,b,k in [(22,26.2,'change'),(26.2,30.4,'access'),(30.4,32.6,'nurse'),(32.6,34,'janitor')]:
        fit(l,k,'WC'+str(l),B(a,b,1,5.5))
    fit(l,'screen','WC'+str(l),B(22,26,8,8.3))
for a,b,k in [(7,11,'CALM-0'),(11,15,'reunite'),(15,21,'aid')]:
    fit(0,k,'HELP',B(a,b,1,5))
for k,q in [('ambient',(-56,-51,3,9)),('chilled',(-56,-51,12,17)),
            ('frozen',(-56,-51,18,24)),('pack',(-65,-63,15,21)),
            ('returns',(-65,-63,22,25))]:
    fit(0,k,'DUG',B(*q))
for i in range(12):
    fit(0,'cart'+str(i),'DUG',rect(-64+i%6*1.4,2.5+3.6*(i//6),1.2,1.8))
fit(0,'cage','DOCK',B(-57,-41,66,82))
fit(0,'reject','DOCK',B(-48,-41,57,61))
fit(0,'inspect','DOCK',B(-60,-54,57,61))
fit(0,'unpack','DOCK',B(-48,-41,62,65))
fit(0,'oversize','DOCK',B(-65,-59,74,82))
for i in range(4):
    fit(1,'bank'+str(i),'LOCK',rect(-68+i*3.8,26,.82,11))
    fit(1,'bank return'+str(i),'LOCK',rect([-68,-64.2,-57.65,-55][i],36.2,.7,2.15))
fit(1,'wash','LOCK',B(-65,-54,37.77,46.5))
for i in range(8):
    fit(1,'pod'+str(i),'HUSH',rect(-63.5+8*(i//4),3+4*(i%4),3,3))
for i in range(2):
    fit(1,'costume'+str(i),'PERF',rect(-49.8+i*3.7,30,.8,6.4))
    fit(1,'meal line'+str(i),'L4',rect(-17.5+1.7*i,6,1.6,4.8))
for i in range(22):
    fit(1,'table'+str(i),'DIN',rect(-12+2.05*(i%11),3.9+3.9*(i//11),1.2,1.1))
for i in range(12):
    fit(1,'staff table'+str(i),'CAFE',rect(-49+(i%3)*3,3+3.4*(i//3),1.2,1.1))
fit(1,'crew food','CAFE',B(-51,-40.5,20,24))
fit(1,'crew prep','CAFE',B(-51,-48.5,14.2,20))
fit(1,'crew cold','CAFE',B(-43,-40.5,16.6,20))

# Secondary approaches selected after screening each single entrance.
extra={0:('R3',(29,54.75),'ST-NE'),1:('DIN',(-10,11.5),'ST-SW'),2:('A3S',(-12,11.5),'ST-SW')}

# Fixed 2D test footprints. Keep moving demonstrations inside the closed ovals.
for i in range(3):
    fit(0,'demo '+str(i),'G1',rect(-36+i*5.8,75.5,4.7,4.8))
for i in range(2):
    fit(0,'board '+str(i),'GX',rect(-5.5+5.7*i,75.6,4.4,4.8))
for k,x,z,w,d in [('R1',10,76.1,7,3.6),('R2',30,74.4,15,6.7),
                  ('R3',28,62.2,18,8.4),('S8',28.5,45.3,9,2.4),
                  ('A1',30.5,26.8,11,5.5)]:
    r=d/2
    fit(0 if k!='A1' else 2,'circuit '+k,k,LineString([(x-w/2+r,z),(x+w/2-r,z)]).buffer(r))
for k,x,z in [('R2',20.5,74.5),('R3',16.8,62.2)]:
    fit(0,'fit '+k,k,rect(x,z,3,5.5))
fit(0,'workshop','S5',B(-38,-33,57,64.7))
fit(0,'dig','SD',disk(-11,61,4))
fit(2,'reading','REST',B(-32,-25,2,9))
fit(1,'brief','PLAY',rect(-59,51,7,4))
fit(1,'wash return','DIN',B(-13,-9,0,2.5))
fit(0,'cold','OPS',B(-55,-48.75,30,37.68))
fit(0,'tote','OPS',B(-48.75,-44.55,30,37.62))
