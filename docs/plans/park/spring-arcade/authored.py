"""The Sixth Berth as it was modelled. Do not edit: the room modules draw at these coordinates.
The park people walk through is plan.py, which starts from this file and moves, adds and removes.
Each box is [west,south,width,depth]. North is positive z, height is y.
"""
from math import *
from pathlib import Path
import sys,json
from itertools import combinations
from shapely.geometry import box,Point,LineString
from shapely.ops import unary_union
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent/'astra-floorplan'))
import transit as train

def B(b):
    x,z,w,d=b
    return box(x,z,x+w,z+d)
def size(g):
    x,z,X,Z=g.bounds
    return [x,z,X-x,Z-z]
def center(b):return (b[0]+b[2]/2,b[1]+b[3]/2)
def light(c):
    f=[int(c[i:i+2],16)/255 for i in (1,3,5)]
    y=sum(w*(v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4) for v,w in zip(f,(.2126,.7152,.0722)))
    return round(116*y**(1/3)-16 if y>.008856 else 903.3*y,1)
# Palette keys are material groups. Grey review: S1F, S7, S2 and L5 swap floor and wall; A4 and G1 walls lifted. Individual districts override field, frame and focal colour.
palette={}
for row in """PLAZA e6d5b2 744dac ffbd49
CREW b5cfd2 365876 ff964d
WORK 64758b 334059 ffd54a
CARE a4e9d9 297990 ffab6b
NIGHT 39274d 8063b8 ffc96c
RIDGE 585378 9987a7 f8af63
WATER 17618a 3ebcc4 f6de9b
S1 523271 e57350 ffda63
S1F b84853 fdd893 86dada
S2 863e75 f6bfa6 65fce3
S3 18404a bd5738 c1f734
S4 9d6886 9478b0 f4aa69
S5 29283b 95634f ffc06a
S6 f5c858 00838b fd695e
S7 2e788d 86d4c3 ffe2a2
S8 404273 9684c9 f97f56
S9 65469c 1e8693 ffd65e
SD d99764 74364a dcff81
G1 a1dbea 5279b3 ff602e
GX 5e347d d880c8 f5db47
R1 5692a3 343e5b f7e773
R2 7a3844 dd8054 89e8dc
R3 ecba75 934866 147c9f
L1 541635 b0743d ffe9b8
L2 2b3759 886999 e6ff9a
L3 d9ba71 6b3c6c 74ffec
L4 ffdcb5 9b4964 36ae97
DIN 53747f 7c9898 ffd587
L5 899bb5 48405c ffe06c
L6 ebb999 824858 b22251
SHOW 5e2878 dc4191 66ffe4
A1 f6aabc 96376c 82fff0
A2 374979 4eb8c4 fff4a1
A3 e3c4f8 9f6dac ffd878
A3S ae4b62 eb9a77 e0ff85
A4 387568 a77a95 ffda6f
HUSH 433c6e 658591 fbc19e
PLAY fab06d 7c3683 a2ffce
CAFE cce4a9 49736f f6aa53
PERF 6e3863 c993af f6db83
BRIEF d9deea 3b4f7c ffc247
TUG ffd23f 3d3d4d ffc21f
WALK 9be7dc 2a5f66 2fd0c0
SECW b9efe7 1d6a73 2fd0c0
SECS ffe6a8 8a5a14 ffb21e
SECN f4c6ea 7a2f6a e56bd0""".splitlines():
    key,*cols=row.split()
    palette[key]=['#'+c for c in cols]
rooms={}; solids=[]; floor={}; holes={}; shafts={}; exits={}; clearings=[]
# Entries are per deck, retaining all room IDs across the move.
Y={'0':0,'1':6,'2':12,'B':-4.5,'G':1.5}
floor['0']=[[-40,0,80,82],[-70,0,30,84]]
floor['1']=[[-40,0,80,80],[-70,0,30,56]]
floor['2']=[[-40,0,80,55.5]]
floor['G']=[[-40,56,20,26],[-44,56,4,26]]
floor['B']=[[-48,11,10,44],[-38,11,78,7],[-38,47,78,8],[-40,0,6,11],
            [34,0,6,11],[-38,42,6,5],[34,42,6,5],[8,55,6,27],[-29,18,21,10],[-38,18,9,10],
            # Utilidor overhaul. The south corridor gains a 3 m tugger lane south of its lift islands (z 9-12) and
            # the north corridor grows 2 m north, so each carries a 3 m tugger lane beside a 1.8 m walking lane.
            [-34,9,68,2],[-38,55,78,2],[-17,43,10,4],[13,43,10,4],
            # West utilidor under the crew campus: tugger depot, corridor, laundry, maintenance and the crew lift.
            [-70,17,22,24],
            # Plaza bulge east of the spine, the dock lift lobby north-west and three break niches.
            [-38,28,10,12],[-53,50,15,14],[0,18,6,5.2],[-14,57,6,5.2],[24,57,6,5.2]]
holes={'0':[[-40,60,20,22]],'1':[[-40,60,20,20],[14,56,26,24],[-37,20,6,16],[-13,38,3,3]],'2':[],'B':[],'G':[]}
spring=Point(0,28).buffer(14.2,quad_segs=100)
def plate(l):
    return unary_union(list(map(B,floor[l]))).difference(unary_union(list(map(B,holes[l]))+([spring] if l in '12' else [])))
def room(l,k,name,b,h=5.4,p=None):
    assert k not in rooms
    rooms[k]=dict(level=l,name=name,b=b,h=h,p=p or k)
def add(l,k,b,h=1,p='WORK',tag='',solid=True,y=0):
    solids.append(dict(l=l,k=k,b=[round(x,3) for x in b],h=h,p=p,tag=tag,solid=solid,y=y))
def shaft(l,k,b,typ='lift'):
    shafts[l,k]=b
    add(l,typ,b,4.1 if l=='B' else 3.2 if b[1]>=56 or l=='G' else 5.5,
        'S9' if k.startswith('PL') else 'CARE' if typ=='stair' else 'WORK',k)
def exitpoint(l,k,x,z,w):exits.setdefault(l,{})[k]=[x,z,w]
for l in '012':
    # Stairs with adjoining protected refuge allowances and independent escape doors.
    for x,t in [(-40,'W'),(35.5,'E')]:
        for z,n in [(0,'S'),(43,'N')]:
            k='ST-'+n+t
            shaft(l,k,[x,z,4.5,9],'stair')
            add(l,'refuge',[x+.45,z+9 if z==0 else z-2.4,3.6,2.4],.03,'CARE',k,False)
            exitpoint(l,k,x+2.25,z+10.3 if z==0 else z-1.3,2)
    for x,t in [(-24.2,'W'),(20.6,'E')]:
        for i in (0,1):shaft(l,'PL-'+t+str(i),[x,24.6+3.4*i,3.6,3.4])
    for i in (0,1):shaft(l,'PL-N'+str(i),[-3.4+i*3.4,48.6,3.4,3.4])
    for x,z,k in [(-35,13,'SW'),(31.8,12,'SE'),(-13.7,48,'NW'),(16.5,48,'NE')]:
        shaft(l,'FL-'+k,[x,z,3.2,3])
        add(l,'stage',[x+(3.2 if k in ['SW','NW','NE'] else -3.2),z,3.2,3],.04,'WORK',k,False)
    for i,(x,z) in enumerate([(-28.6,13),(26.6,12),(-7.3,48),(23,48)]):shaft(l,'MEP'+str(i),[x,z,2,3],'riser')
    # Pond stair. A protected south stair beside the baths shortens Canopy and Paper houses travel
    # and discharges straight through the facade onto the south fire lane at Station.
    shaft(l,'ST-P',[22,0,4.5,9],'stair')
    add(l,'refuge',[22.45,9,3.6,2.4],.03,'CARE','ST-P',False)
    exitpoint(l,'ST-P',24.25,10.3,2)
    if l!='0':exitpoint(l,'ST-P west',21.25,4.5,1.2)
    for t,x,z,w,d in [('SE',26.5,0,9,11.5),('NW',-26,42,12,10)]:
        key=('WC' if t=='SE' else 'REED')+l
        room(l,key,'Pond' if t=='SE' else 'Reed baths',[x,z,w,d],4,'CARE')
        if t=='SE':
            # Two rows in the narrower court: five stalls on the facade, two wet rooms behind a clear aisle.
            # Wet room and changing place flank a 2.3 m central link from the open frontage to the stall aisle.
            for i in range(5):add(l,'stall',[x+.3+i*1.38,z+.25,1.35,2.4],2.3,'CARE')
            add(l,'stall',[x+.3,z+3.9,2.2,2.4],2.3,'CARE')
            add(l,'change',[x+5,z+3.9,3.8,3.5],2.5,'CARE')
            add(l,'stall',[x+.3,z+8.2,2.2,2.4],2.3,'CARE')   # door at z 10.6: 1.4 m clear of the MEP riser (z 12)
            add(l,'basins',[x+5,z+9,4,.75],1,'CARE')   # 1.6 m in front of the family-change door (z 7.4)
            continue
        for i in range(7):add(l,'stall',[x+.3+min(i,5)*1.38+max(i-5,0)*2.25,z+.25,1.35 if i<5 else 2.2,2.4],2.3,'CARE')
        add(l,'basins',[x+.5,z+4.8,4,.75],1,'CARE')
        add(l,'change',[x+w-4,z+4,3.8,3.5],2.5,'CARE')
    add(l,'help',[-5.25,46,1.65,1.2],1.2,'S2','Reunion')
    for j,(x,z) in enumerate([(-18,13),(-18,41),(15,12.1),(13,43),(-24,35),(23,35),(-5,11.7),(10,9)]):
        add(l,'bench',[x-1.2,z,2.4,.62],.6,'PLAZA')
    # Hover-cart bays sit in lee of lift cores, off the Rail to north-lift and checkout routes.
    for x,z in [(-27.8,18),(-26.8,32),(25,24),(25,21.8),(-14,43),(12,46)]:
        add(l,'park',[x,z,2.4,1.8],.04,'CREW','2',False)
    for x,z,n in [(-14,15,'Spindle'),(14,15,'Sundial'),(0,44,'Seed')]:
        clearings.append([l,x,z,n])
for l in '01':
    for x,t in [(-70,'S'),(-70,'N')]:
        z=0 if t=='S' else 46
        shaft(l,'ST-C'+t,[x,z,4.5,9],'stair')
        exitpoint(l,'ST-C'+t,x+2.25,z+10.3 if not z else z-1.3,2)
        add(l,'refuge',[x+.45,9 if not z else 43.6,3.6,2.4],.03,'CARE',t,False)
    shaft(l,'ST-N2',[8,71,4.5,9],'stair')
    exitpoint(l,'ST-N2',10.25,69.7,2)
    add(l,'refuge',[8.45,68.6,3.6,2.4],.03,'CARE','N2',False)
    shaft(l,'FL-N',[8.5,63,3.2,3])
    add(l,'stage',[8.5,66,3.2,3],.04,'WORK','N',False)
    for i in range(2):shaft(l,'GR'+str(i),[-39+3.4*i,56,3.4,3.6])
    shaft(l,'CREW',[-63,31,3.4,3.6])
    shaft(l,'GREASE',[-40,11.6,2,2.8],'riser')
for l in '01B':
    for i,z in enumerate([40.3,45.5]):shaft(l,'OPS'+str(i),[-44.15,z,3.8,3.4])
    shaft(l,'WL-W',[-47.9,16.5,3,3])
    shaft(l,'DW-SW',[-38,13,2.8,3])
# Crew links down: two freight lifts in a 4 m lift tower on the dock's south face, outside the DOCK room (the Underway twin is added below) and the crew lift to the Underway.
for i,x in enumerate([-51.8,-48]):shaft('0','FL-DK'+str(i),[x,56.2,3.4,3.6])
shaft('B','CREW',[-63,31,3.4,3.6])
for k,b in list(shafts.items()):
    l,t=k
    if l=='0' and t.startswith(('FL-','ST-S','ST-N')):shaft('B',t,b,'stair' if t.startswith('ST') else 'lift')
for t,x,z in [('SW',-37.7,10.2),('SE',37.7,10.2),('NW',-37,53.3),('NE',37,53.3),('N2',10,69.7)]:
    exitpoint('B',t,x,z,2)
exitpoint('0','Main',0,1.4,6)
exitpoint('0','Rail',38.6,18,4)
exitpoint('0','Pay',-17,1.4,6)
exitpoint('0','North yard',-46,82.7,2)
exitpoint('0','Fire lane',-44,1.3,2)
add('0','stairs',[-20,69.7,3,2.6],1.5,'L1','Side')
exitpoint('0','Canyon',38.6,75,3)
exitpoint('G','Return',-30,58.3,4)
exitpoint('G','Side',-21.4,71,2)
# Station. A long west gallery with an opaque return. A north workbench, workshop and dig.
for k,n,b,h in [
 ('S1','Star Post',[-35.5,0,28.5,12.5],4.6),('S1F','Collect',[3,0,4,7.9],3.3),
 ('HELP','Guest care',[7,0,15,8],4),('S3','Goo Sluice',[-40,18,12,24],10.8),
 ('S7','Agate Lagoon',[-35.5,42,9.5,10],4.7),('S2','Print Shop',[-14,52,7,4],3.5),
 ('S4','Figure Nook',[-7,52,7,4],3.2),('S5','Understone',[-4,57,11,13],5.1),
 ('SD','Fossil Dig',[-18,57,14,13],5.4),('G1','Relay Works',[-20,70,16,12],5.3),
 ('GX','Game Night',[-4,70,12,12],4.6),('R1','Cycles',[15,70,8,12],8.3),
 ('R2','Crawler Canyon',[23,70,17,12],8.3),('R3','Skiff Works',[15,56,25,14],8.3),
 ('S6','Tumble Yard',[26,24,14,16],5.2),('S8','Skyway',[26,40,9.5,12],4.4)]:
    room('0',k,n,b,h,'CARE' if k=='HELP' else None)
room('G','L1','Grin Theatre',[-40,60,20,22],7.6)
for k,n,b,h in [
 ('L4','Sky Canteen',[-35.5,0,22,12],4.8),('DIN','Canopy dining',[-13.5,0,34,7.5],4),
 ('L2','Listening Room',[-19,60,12,20],3.2),('L3','Clock Garden',[-35.5,39,9.5,13],4.7),
 ('L5','Cast Parade',[26,35,9.5,17],4.6),('L6','Figure Vault',[5,48,11,8],4.8),
 ('SHOW','Midway',[26,24,14,11],5.3),('REST1','Hushed cove',[-30.8,25,6,10],3.8)]:
    room('1',k,n,b,h,'CARE' if k=='REST1' else None)
for k,n,b,h in [
 ('REST','Quiet garden',[-35.5,0,17,12],4.3),('A3S','Paper houses',[-18.5,0,38,7.5],3.7),
 ('A3','Cloud Room',[-40,17,14,19],5.8),('A2','Crystal Choir',[-35.5,36,9.5,16],6),
 ('A1','Opal Atelier',[26,23,14,12],5.2),('A4','High Orchard',[26,35,9.5,17],6.3)]:
    room('2',k,n,b,h,'CARE' if k=='REST' else None)
add('2','holding',[-14,52.1,28,3],.04,'S9','TREE',False)
# Back of house and underground plant.
for l,k,n,b in [
 ('0','DUG','Drive up',[-65.5,0,16,26]),('0','FIRE','Fire pumps',[-49.5,0,9.5,11]),
 ('0','CRW0','Clock in',[-70,27,7,15]),('0','OPS','Stock control',[-57,29,12.8,26]),
 ('0','MEP','Power',[-70,14,4,12]),('0','DOCK','Air freight',[-65,60,21,24]),
 ('0','SWV','Waste bay',[-70,62,5,10]),('0','BACK','Stage service',[-44,56,4,26]),
 ('0','BRIEF','Team briefing',[-65.5,44,8.5,11.5]),
 ('1','HUSH','Sleep garden',[-65.5,0,13,18]),
 # CAFE takes the annex strip (micro-kitchen, coffee bar, hydration) up to z 16.3, just short of lift WL-W at z 16.5.
 ('1','CAFE','Free kitchen',[-52.5,0,12.5,16.3]),
 ('1','LOCK','Changing',[-70,19.6,28,11.4]),('1','PLAY','Crew games',[-65.5,37,11,19]),
 ('1','PERF','Wardrobe',[-54,32,9.8,24]),('1','CTRL','Show control',[-57.5,31,3.5,6]),
 ('B','PUMP','Tide pumps',[-20,18,12,10]),('B','GOO','Goo plant',[-29,18,9,10]),
 ('B','WET','Lagoon plant',[-38,18,9,10]),
 # Utilidor rooms. Every one fronts its corridor on the south edge, where model.mjs prints the room sign.
 ('B','LAUN','Laundry',[-70,31,6.4,10]),('B','MAINT','Maintenance',[-59.4,31,11.4,10]),
 ('B','PLAZ','Utilidor plaza',[-48,28.3,20,11.5]),
 ('B','NICHE1','Break niche',[0,18.2,6,4.8]),('B','NICHE2','Break niche',[-14,57.2,6,4.8]),
 ('B','NICHE3','Break niche',[24,57.2,6,4.8])]:
    # Rooms on level B use WORK or CREW so model.mjs crest() (which assumes a deck 6 m above) never fires there.
    room(l,k,n,b,8.1 if k=='DOCK' else 4 if l=='B' else 5.2,k if k in palette else 'CREW' if k in ['LAUN','NICHE1','NICHE2','NICHE3'] else 'WORK' if l=='B' or k in ['OPS','DOCK','SWV','DUG'] else 'CREW')

stock=json.loads((HERE/'stock.json').read_text())
for k,runs in stock.items():
    # Art-rendered fixtures (run['art'], merch.py ART_FIXTURES) hold inventory faces only. An art module draws the
    # display, so no `run` solid is emitted and fittings.mjs never shelves it. Zone PR (Pantry Row) has no room here.
    runs=[run for run in runs if not run.get('art')]
    if not runs:continue
    R=rooms[k]; l=R['level']
    x,z,w,d=R['b']
    for i,run in enumerate(runs):
        a,t=run['length'],run['depth']
        # North perimeter, single-sided island then a short return. Long rooms rotate the comb.
        u,v=[(x+w/2,z+d-.65),(x+w/2,z+d*.50),(x+w-.9,z+d*.25)][i]
        vertical=i==2
        if k in ['A4','L5','L3','A2','S8','S6','R1','R2','R3']:
            u,v=[(x+w-.65,z+d/2),(x+w*.5,z+d*.64),(x+w*.5,z+1)][i]
            vertical=i!=2
        # Clock Garden: L3/E stood dead centre in the open south frontage. It now stands against the east wall, just south of L3/W.
        if k=='L3' and i==2:u,v,vertical=x+w-.65,z+2.15,True
        # Crawler Canyon: the pit cabinet and its cast cards stand back in the Pop Ops bay, clear of the Radbug.
        if k=='R2' and i==1:u,v=31.8,79.3
        if k=='S3':u,v,vertical=-28.7,[23,28,31.5][i],True
        if k=='L1':u,v,vertical=-39.45,[66,71,73][i],True
        if k=='S1':u,v,vertical=[-7.5,-10,-10][i],[6,10,3][i],True
        if k=='L4':u,v,vertical=[-20.5,-15,-15][i],[6,11.1,2][i],True
        if k in ('S2','S4'):u,v,vertical=[x+2,x+5,x+5][i],[z+3.2,z+2.9,z+.8][i],False
        if k=='A3S':u+=[-10,6,0][i]
        if k=='L6' and i==2:v=z+2
        if vertical:a,t=t,a
        run['vertical']=vertical
        add(l,'run',[u-a/2,v-t/2,a,t],run['height'],k,run['id'])
add('0','villa',[-34,43,2.1,.7],1.45,'S7')
add('2','mat',[-35,20,2.5,1.45],.07,'A3','Pogoform',False)
for i in range(10):
    add('0','counter',[-35.2+2.4*i,3,.7,3],1.05,'S1',str(i+1))
    for j in range(2):add('0','queue',[-34.4+2.4*i,6+2.4*j,1.35,2.4],.035,'S1','',False)
for x in (-35.4,-25.5):
    add('0','park',[x,.2,4.8,2.55],.05,'S1','12',False)
add('0','locker',[8.2,.2,6,.55],2,'HELP','60')
add('0','locker',[15,.2,3,.55],1.4,'HELP','12')
add('0','help',[7.4,5.1,5,.8],1.05,'CARE','Pickup')
for x,name in [(14,'Calm'),(18,'First aid')]:add('0','suite',[x,2.5,3.8,5.2],3,'CARE',name)
for l in '01':
    add(l,'stairs',[-32,56,4,3.6],1.5 if l=='0' else 0,'L1','Grin',l=='0')
# The curtain plane closes when leaving, withholding views along the bypass.
add('G','screen',[-40,60,8,.3],7.6,'L1')
add('G','screen',[-28,60,8,.3],7.6,'L1')
add('G','curtain',[-32,60,4,.15],5,'L1','',False)
for i in (0,1):add('G','lift',[-39+3.4*i,56,3.4,3.6],4.2,'S9','GR'+str(i))
for x in (-34.7,-28.5):
    # wheelchair places: three chairs fewer at the front of the east bank, one at the back of the west bank
    for i in range(4):add('G','seats',[-26.1,68.55,.8,.9] if x>-30 and i==3 else [x,64.05,2.4,.9] if x<-30 and i==0 else [x,64.05+i*1.5,3.2,.9],1.1,'L1')
add('G','stageMass',[-39.95,74.4,19.9,7.55],.6,'L1')
add('0','tank',[-39.85,20,3.75,16],4.6,'S3')
add('0','screen',[-39.85,39.9,6.85,.35],5.4,'S3')
for x in [-40,-28.15]:add('0','screen',[x,18.8,.15,23.2],5.4,'S3')
# Sluice mouth set back 0.8 m: a 2.8 m cart band clears the freight lift and riser fronts.
add('0','screen',[-39.85,18.8,3.65,.24],5.4,'S3')
add('0','screen',[-31.8,18.8,3.65,.24],5.4,'S3')
# Individual chairs project 0.60 m from the tabletop on both long sides.
for i in range(2):
    for j in range(9):add('1','table',[-12.1+3.7*j,1.3+i*4.1,1.6,.8],.76,'DIN')
    for j in range(4):add('1','table',[-51.9+2.85*j,.9+i*3.4,1.4,.8],.76,'CAFE')
add('1','prep',[-35.5,.4,13.3,10.6],1.7,'L4','Plant kitchen')
add('1','prep',[-50.4,7.1,10,4.3],1.6,'CAFE','Free meals')
for i in range(5):
    for j in range(2):add('0','bulk',[-57+i*2.42,43.4+5*j,1,5],2.7,'WORK',str(i*2+j+1))
for i,n in enumerate(['Cold','QA','Totes']):add('0','prep',[-56.8+i*4.1,29,4,8.6],2,'WORK',n)
for i,n in enumerate(['Ambient','Chill','Frozen']):add('0','prep',[-55,1+i*8,5,7],2.1,'CREW',n)
for i in range(12):add('0','park',[-64.8+1.3*(i%6),2+3*(i//6),1.2,1.8],.05,'CREW','1',False)
# The inspection line sits north of the new freight lifts (x -51.8 to -44.6, z 56.2 to 59.8), whose doors open south onto the 2.8 m lobby.
for i,n in enumerate(['Reject','Unpack','Inspection']):add('0','prep',[-64+i*6.6,61,4.6,3.4],1.8,'CREW',n)
add('0','cage',[-57,66,13,16],8,'WORK','Aerial')
# Passing bay at the drive-up to stock-control corner: 4.5 m clear beside the 1.8 m cart strip, so oncoming carts wait off the line.
add('0','bay',[-61.6,37.6,4.5,5.6],.04,'CREW','Passing',False)
add('0','compactor',[-69,63,3.4,8],3,'WORK')
for i in range(6):add('1','locker',[-68+i*2.9,21,.72,8.8],2.1,'CREW',str(i))
add('1','suite',[-50,20,7.8,10],3.1,'CARE','Showers')
for i in range(3):add('1','pod',[-65.3+i*4.15,1.75,3.5,3.1],2.7,'HUSH')
for i in range(2):add('1','locker',[-53+i*4.5,36,.8,6.4],2.2,'PERF','Costume')
add('1','table',[-62,45,3,1.6],.85,'PLAY')
# Crew campus overhaul. HUSH, its three pods and the eight CAFE tables stay put; the crew seat dresses the quiet lounge
# inside HUSH's freed space (zones below) and the CAFE annex. This plan adds the briefing room and the Underway.
# Team briefing at Station beside Clock in: radio charging on the west wall, three rows of bench, a briefing board.
add('0','locker',[-65.4,45.5,.7,6.5],2.2,'BRIEF','Radios')
for j in range(3):
    for x in (-64.2,-59.7):add('0','bench',[x,47.4+2.2*j,2.4,.62],.6,'BRIEF')
add('0','prep',[-63.6,54.4,5.4,.6],1.9,'BRIEF','Briefing board')
# Underway. Lane paint: tugger lanes 3 m, walking lanes 1.8 m, one sector colour per corridor. Non-solid, so verify.py
# can prove they stay clear of every lift, stair and room.
add('B','lane',[-38,9,76,3],.03,'TUG','Tugger south',False)
add('B','lane',[-38,16.2,76,1.8],.03,'WALK','Walk south',False)
add('B','stripe',[-31.5,12.1,63,.25],.03,'SECS','South sector',False)
add('B','lane',[-35.5,51.8,71,3],.03,'TUG','Tugger north',False)
add('B','lane',[-35.5,55.2,71,1.8],.03,'WALK','Walk north',False)
add('B','stripe',[-35.5,54.9,71,.25],.03,'SECN','North sector',False)
add('B','lane',[-70,24,22,3],.03,'TUG','Tugger west',False)
add('B','lane',[-70,28,22,1.8],.03,'WALK','Walk west',False)
add('B','stripe',[-70,27.2,22,.25],.03,'SECW','West sector',False)
# Tugger depot on the south side of the west corridor: six charging berths.
for i in range(3):
    for j in range(2):add('B','park',[-69.4+4.6*i,18+2.8*j,4.2,1.6],.03,'CREW','Tugger',False)
# Laundry (washers, dryers, a folding table), maintenance (benches, parts wall, a machine) and the plaza (desk, planters).
for n,z in [('Washers',39.2),('Dryers',36.8)]:add('B','prep',[-69.6,z,5.6,1.2],1.6,'CREW',n)
add('B','prep',[-68.6,33,4,1.4],1.0,'CREW','Folding')
for x in (-58.6,-53.4):add('B','prep',[x,37.4,4.4,1.4],1.1,'WORK','Bench')
add('B','locker',[-59.2,32,.7,5],2.2,'WORK','Parts')
add('B','machine',[-55.5,32.6,4,2],1.8,'WORK')
add('B','help',[-39.6,35.4,2.4,1.2],1.05,'WORK','Crew desk')
for x,z in [(-35.5,29.4),(-35.5,37.2)]:add('B','grove',[x,z,4.2,1.8],1.6,'WORK')
add('B','bench',[-34,32.5,2.4,.62],.6,'WORK')
for x,z in [(0,18.2),(-14,57.2),(24,57.2)]:
    for dx in (.5,3.1):add('B','bench',[x+dx,z+3.9,2.4,.62],.6,'CREW')
    for dx in (.3,3.9):add('B','grove',[x+dx,z+.5,1.8,1.4],1.6,'CREW')

# Lined galleries and solid returns. The coil stays inside radius 14.2.
for l in '012':
    walls=[(-18,14,5,.6),(11,13.5,7,.55),(-22,37,1,3),(19.8,36,.65,4),
           (-13,44,4,.55),(6,45,6,.55)]
    for i,(x,z,w,d) in enumerate(walls):
        add(l,'screen',[x+int(l)*.4,z,w,d],3.3+i%2,'RIDGE' if i%2 else 'S9')
    for i in range(12):
        a=radians(i*30+7)
        x,z=14.5*cos(a),28+14.5*sin(a)
        if i==8:x-=.6  # clears the Tidekeeper's left eye from a standing guest at x -6 (story seat)
        add(l,'root',[x-.18,z-.18,.36,.36],6,'RIDGE',str(i))
    for tag,x,z in [('S',-3,8.6),('W',-28,16),('E',24,19),('N',-3,42.6)]:
        if tag=='S' and l!='0':continue
        add(l,'lintel',[x,z,6,2.8],1,'RIDGE',tag,False,2.85 if tag=='S' else 3.15)
# On the street the back of a shop becomes the edge of the next land.
for l,k,b,p in [('0','screen',[-25,42,11,.25],'CARE'),('0','screen',[-4.1,60,.2,9],'S5'),
                ('0','screen',[15,59,.45,8],'R3'),('1','screen',[-31,24.8,6.6,.2],'NIGHT'),
                ('1','screen',[26,34.9,9.5,.12],'SHOW'),('2','screen',[-26.1,21,.2,8],'A3'),
                ('2','screen',[26,34.8,10,.2],'A1'),('2','screen',[-.2,1,.3,4.2],'A3S')]:
    add(l,k,b,4.7,p)

add('G','palm',[-34.8,72,1.2,1.2],2.4,'L1')
# Step-free Grin. A 1:13 house-side ramp to the 0.6 m stage and a lift-lobby refuge beside the descent.
add('G','ramp',[-24.5,66.6,1.3,7.8],.6,'L1','Stage',False)
# Story seat (theatre.mjs): the east exit lock baffle, its north return and the admission reveal flat are solid.
add('G','screen',[-22.98,68.0,.16,5.9],7.6,'L1','Exit lock')
add('G','screen',[-22.82,73.74,2.7,.16],7.6,'L1','Exit lock return')
add('G','screen',[-32.7,62.15,5.4,.14],3,'L1','Reveal flat')
add('G','refuge',[-27.6,56.4,3.6,2.4],.03,'CARE','GR',False)
# Off-axis planted islands close the long diagonals, never across a lift mouth.
for l in '012':
    for i,(x,z,w,d) in enumerate([(-22.6,19,3.6,2.4),(19,16,4.6,2.8),(-11,41.2,3,1.7),(11,39.75,3.4,2.7)]):
        add(l,'grove',[x+(int(l)-1)*.85,z,w,d],4.3,'S7' if i%2 else 'A4')
    add(l,'screen',[-21.5,49.15,3.1,.16],3,'CARE')
add('0','rock',[16,59,3.6,6],6.4,'RIDGE')
add('0','play',[31,26,4,3.5],1.5,'S6')
add('0','machine',[-16,71,4,2],1.8,'G1')
add('0','machine',[1,71,3,1.6],1.6,'GX')
add('0','screen',[2,57,4,.4],4.4,'S5')
add('0','screen',[-19.8,61,.35,8.5],5.3,'RIDGE')
add('1','screen',[-19,64,.35,14],3.3,'L2')
add('1','screen',[13.5,57,.4,18],3.3,'RIDGE')
add('2','screen',[-27,30,.35,7.5],4.9,'A2')
add('2','screen',[22,19,.3,3.5],4.2,'A1')
# Real walls with interruptions into lift courts and exits.
for l in '01':
    # Loop leaves a 2 m crew door into ST-SW so the free kitchen no longer walks round the sleep pods.
    for a,c in ([(0,9)] if l=='0' else [(0,3.5),(5.5,9)])+[(16,31),(36,42),(43,52)]:
        add(l,'partition',[-40.15,a,.15,c-a],5.55,'RIDGE')
exitpoint('1','ST-SW crew',-41,4.5,2)

# Retain the three-level track. Widen the shelf, protect the south lane, relocate flight.
train.SITE.update(Shelf=(40,62,0,55),Air=(55,71,-70,-54),Fire=(-40,40,-9,0),Drop=(-63,-40,-13,-6),Cage=(-57,-44,66,82))
train.SITE.update(Walk=(-8,8,-36,-9))
# Freight basin and shore. Same numbers as ANCHOR in boh.mjs (verify.py compares them). Site tuples are (x0,x1,z0,z1):
# the water basin, the 2 m quay link to the apron at x -112, and a 5 m shore walk joining the freight road to both.
BOH=dict(basin=[-150,80,36,32],basinQuay=[-114,80,2,4],hover=[-91,23,70],water=[-132,-.6,96],hull=[26,11,13],surface=-.6)
ZONES=dict(quiet=['HUSH'],lounge=[-65.5,6,13,12],social=['CAFE','PLAY'],noisy=['LAUN','MAINT','DUG','DOCK'],
           note='HUSH and CAFE share a wall (the crew seat buffers it); PLAY stays 19 m north of the pods.')
train.SITE.update(Basin=(-150,-114,80,112),Quay=(-114,-112,80,84),Shore=(-150,-114,75,80))
# The programmed terraces are cuts in the new rock shelf. Check its outer edges separately.
shelf=train.SITE.pop('Shelf')
terrain=[ # [x,z,radius x,radius z,summit]
 (50,74,10,9,36),(37,102,21,9,46),(14,107,18,11,31),(83,29,9,18,34),
 (78,6,5,10,22),(82,80,7,12,24),(53,55,8,2,14),(-65,122,40,8,23),(-55,-3,14,2.5,6)]
def owner(q):
    """The room an item belongs to, so it travels with that room. Cores and street pieces have none."""
    if (q['l'],q['tag']) in shafts or q['k'] in ('partition','root','lintel','refuge','stage','lane','stripe'):return ''
    if q['l']=='G':return 'L1'
    x,z=center(q['b'])
    inside=[k for k,r in rooms.items() if r['level']==q['l'] and B(r['b']).buffer(.01).covers(Point(x,z))]
    return min(inside,key=lambda k:B(rooms[k]['b']).area) if inside else ''
for q in solids:q['room']=q['p'] if q['k']=='run' else owner(q)
def write(name='authored.json'):
    D=dict(rooms=rooms,items=solids,palette=palette,floors=floor,holes=holes,levels=Y,exits=exits,clearings=clearings,
        terrain=terrain,boh=BOH,zones=ZONES,site=train.SITE|{'Shelf':shelf},stops=train.STOPS,platforms=train.PLATFORMS,
        stalls=train.STALLS,track=[[round(v,4) for v in p] for p in train.TRACK])
    (HERE/name).write_text(json.dumps(D,separators=(',',':'))+'\n')
    with open(HERE/'palette.tsv','w') as f:
        print('area','material','field60','frame30','accent10','L_field','L_frame','L_accent',sep='\t',file=f)
        for k,p in {**{a:a for a in palette},**{a:r['p'] for a,r in rooms.items()}}.items():
            col=palette[p]
            print(k,p,*col,*map(light,col),sep='\t',file=f)
if __name__=='__main__':write()
