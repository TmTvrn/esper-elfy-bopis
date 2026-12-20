"""Draw all eight orthographic sheets, in metres unless the panel says otherwise."""
from verify import *
from html import escape
import textwrap
OUT=HERE/'sheets'
OUT.mkdir(exist_ok=True)
G,P=paths()
A=exits(G,False)
ink='#102638'; night='#0c1e2e'; edge='#335467'; paper='#fbf6e7'; mute='#abc2d1'
sun='#ffce68'; sea='#63e4cd'; red='#ff796b'; fog='#c5d6da'; blue='#61b8ff'
violet='#c39ff5'; pink='#ffa9c5'; lime='#caf385'; orange='#ffae69'
colors={}
for c,keys in [(sea,'S7 S9 S2 WC0 WC1 WC2 REST REST1'),(blue,'G1 L2 A2 S8 L3'),
               (orange,'R1 R2 R3 SD S5 L4 S1F'),(red,'L1'),(pink,'A1 A3S SHOW L5'),
               (violet,'GX L6 S4 A3'),(lime,'S3 A4 S6'),(sun,'HELP IMP S1 DIN')]:
    colors.update(dict.fromkeys(keys.split(),c))
out=[]
def emit(s):out.append(s)
def boxp(x,y,w,h,c,r=0,b='none',t=1):
    emit(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{c}" stroke="{b}" stroke-width="{t}"/>')
def text(x,y,s,size=18,c=paper,b=False,a='start',font='DejaVu Sans',halo='none'):
    emit(f'<text x="{x}" y="{y}" font-family="{font}" font-size="{size}" font-weight="{700 if b else 400}" text-anchor="{a}" fill="{c}" stroke="{halo}" stroke-width="{3 if halo!="none" else 0}" paint-order="stroke">{escape(str(s))}</text>')
def dot(x,y,r,c,b='none',t=1):
    emit(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" stroke="{b}" stroke-width="{t}"/>')
def line(pts,c,w=2,d='none'):
    pts=' '.join(f'{x:.2f},{y:.2f}' for x,y in pts)
    emit(f'<polyline points="{pts}" fill="none" stroke="{c}" stroke-width="{w}" stroke-dasharray="{d}" stroke-linejoin="round" stroke-linecap="round"/>')
def rule(x,y,X,Y,c=edge,w=1):line([(x,y),(X,Y)],c,w)
def start(n,title,kicker):
    out.clear()
    emit(f'<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="1240" viewBox="0 0 1800 1240"><title>{escape(title)}</title>')
    boxp(0,0,1800,1240,night)
    for j in range(3):dot(88,78,40-j*10,'none',[sun,sea,pink][j],4)
    dot(88,78,9,sun)
    text(158,54,'W O N D E R   W H E E L      /      '+kicker.upper(),17,sea,True)
    text(155,113,title,48,paper,True,'start','DejaVu Serif')
    text(1750,99,f'{n:02d}   /   08',30,sun,True,'end')
    rule(50,145,1750,145)
    rule(50,1175,1750,1175)
    text(50,1212,'THE SPRING ARCADE      •      ASTRA    /    ROUND  02      •      SCHEMATIC REVIEW',16,mute,True)
    text(1750,1212,'METRES     /     +X  EAST     +Z  NORTH      •      NO CONSTRUCTION RELEASE',16,mute,True,'end')
def end(k):
    emit('</svg>')
    (OUT/(k+'.svg')).write_text('\n'.join(out)+'\n')
def note(x,y,h,s,w=39,c=sea,sz=18):
    text(x,y,h,sz+3,c,True)
    for i,t in enumerate(textwrap.wrap(s,w)):
        text(x,y+32+25*i,t,sz,paper)
def bar(x,y,S,n=10):
    for i in range(4):boxp(x+i*S*n/4,y-7,S*n/4,7,[paper,edge][i%2])
    text(x,y+18,'0',14,mute)
    text(x+S*n,y+18,str(n)+' m',14,mute,True,'end')
    x+=S*n+55
    line([(x-6,y),(x,y-23),(x+6,y),(x,y-6),(x-6,y)],sea,2)
    text(x,y+18,'N',14,sea,True,'middle')
class Map:
    def __init__(self,x,y,s):self.x,self.y,self.s=x,y,s
    def xy(self,x,z):return self.x+x*self.s,self.y-z*self.s
    def line(self,pts,c,w=2,d='none'):line([self.xy(*q) for q in pts],c,w,d)
    def mark(self,p,c,r=6,b=night,t=2):dot(*self.xy(*p),r,c,b,t)
    def label(self,p,s,size=14,c=ink,b=True,halo='none'):
        x,y=self.xy(*p)
        text(x,y+size*.34,s,size,c,b,'middle','DejaVu Sans',halo)
    def poly(self,g,c,b=ink,t=1.5):
        if g.is_empty:return
        if hasattr(g,'geoms'):
            for piece in g.geoms:self.poly(piece,c,b,t)
            return
        paths=[]
        for path in [g.exterior,*g.interiors]:
            paths.append('M'+' '.join('%.2f,%.2f'%self.xy(*p) for p in path.coords)+'Z')
        emit(f'<path d="{" ".join(paths)}" fill-rule="evenodd" fill="{c}" stroke="{b}" stroke-width="{t}"/>')
    def dim(self,x,X,z,txt):
        for a in [x,X]:self.line([(a,z-.6),(a,z+.6)],mute,1)
        self.line([(x,z),(X,z)],mute,1)
        self.label(((x+X)/2,z),txt,15,paper,True,night)
def center(g):return g.centroid.coords[0]
def core(k):
    return 'F' if k.startswith('FL') else 'L' if k.startswith('PL') else {'DW-SW':'D','WL-W':'W','CREW':'C'}.get(k,'')
def plate(m,l,mode='full'):
    full=mode=='full'
    m.poly(slabs[l],paper,mute,2)
    if l!=-1:
        m.poly(eye,ink,night)
        for k,g in lobbies.items():m.poly(g,'#ffe1ab',orange)
        for s in range(2):
            m.line([polar((0,28),11.1+2.8*s,i) for i in range(361)],sun,2)
        for i in range(20):
            a=CLOCK+math.degrees(STEP*i/INNER)
            m.line([polar((0,28),r,a) for r in (11.1,13.9)],sun,1)
        a=CLOCK+math.degrees(STEP*10*l/INNER)
        m.line([polar((0,28),r,a) for r in (11.2,14.25)],sea,1.8*m.s)
    for k,g in rooms[l].items():m.poly(g,colors.get(k,fog) if mode!='routes' else '#ced8dc',ink,1.6)
    if l!=-1:
        for r in [4.6,7.3,9.9]:m.mark((0,28),'none',r*m.s,ink if l==0 else edge,1)
        for i in range(6):m.mark(polar((0,28),8.8,i*60+30),sun if i==5 else paper,m.s*.65,ink,1.5)
    for k,g in cores[l].items():
        ident=core(k)
        c={'F':orange,'C':violet,'L':blue,'W':red,'D':lime}.get(ident,ink)
        m.poly(g,c,ink,1)
        if ident and full:m.label(center(g),ident,16)
        if not ident:
            a,b,u,v=g.bounds
            for j in range(1,12):m.line([(a+.5,b+j*.74),(u-.5,b+j*.74)],paper,1)
            m.line([((a+u)/2,b+.4),((a+u)/2,v-.4)],ink,3)
    if mode=='routes':return
    if full:
        for k,(h,g) in fittings[l].items():
            c=ink if k.startswith(('rack','baffle','backstock','counter','bank','screen')) else '#8399a2'
            if k.startswith(('park','q','cart')):c=paper
            if k in ('stage','return'):c='#983951'
            if k.startswith(('table','demo ','board ','circuit ','fit ')) or k in ['workshop','brief','dig','reading']:c=paper
            m.poly(g,c,ink,1)
            if k.startswith('circuit '):m.poly(g.buffer(-min(1.6,(g.bounds[3]-g.bounds[1])*.33)),colors[h],ink,1)
            if k.startswith('park'):m.label(center(g),'P',9)
        from shapely.ops import nearest_points
        for k,p in list(doors.get(l,{}).items())+([extra[l][:2]] if l in extra else []):
            x,z=nearest_points(rooms[l][k],Point(p))[0].coords[0]
            dx,dz=(0,1) if abs(x-p[0])>abs(z-p[1]) else (1,0)
            m.line([(x-dx,z-dz),(x+dx,z+dz)],paper,4)
            m.mark(p,sun if p==extra[l][1] else night,5,ink,1.5)
        for k,r in cores[l].items():
            if not k.startswith('ST'):continue
            x,z=center(r)
            if k=='ST-CN' and l==1 or k=='ST-NE' and l==-1:
                xx=x+(2.3 if l==1 else -2.3)
                m.line([(xx,z-1),(xx,z+1)],sun,5)
            else:
                zz=z+(4.5 if z<9 else -4.5)
                m.line([(x-1,zz),(x+1,zz)],sun,5)
    if l==0:
        if full:
            for k,v in ops_paths.items():m.line(v,'#994786',4,'7 4')
            m.line(goo,'#117260',4)
            m.line([(-3,9.5),(3,9.5)],ink,4)
            m.label((0,-2),'ENTRY   ↑',16,sun)
            m.label((44,16),'→  RAIL',14,sun)
    if l==1:
        m.poly(B(-39,-20,54,58),'#ffeb92',ink,1)
        if full:
            m.line(grin,'#85283f',4)
            m.label((-29.5,56),'4 m   •   BYPASS',14)
            m.label((0,77),'↑  SKY',17)
            m.label((27,65),'OPEN TO SKIFFS',16,mute)
            m.label((27,61.5),'26 × 24',15,mute)
    if l==2 and full:m.label((0,51.8),'↑  TREE',17)
    offsets={'L1':(-29,68.8),'S3':(-31,32),'S1':(-22,1.5),'DUG':(-58,14),'DOCK':(-49,74),'OPS':(-50,34),
             'LOCK':(-60,43),'CAFE':(-46,22),'L4':(-27,8),'HELP':(13,8.5),'DIN':(-5,1.6),'S2':(-10,47.15),'S4':(-9,52.05),'SHOW':(30.5,28),
             'HUSH':(-59,10),'S7':(-28.5,48.3),'L3':(-28.5,45.5),'A2':(-28.5,45.5),'A4':(28.5,45.5),'S8':(28,37.5),
             'L5':(28.5,35.4),'PERF':(-46,49),'A3':(-30.5,30)}
    for k,g in rooms[l].items():
        p=offsets.get(k,center(g))
        if k.startswith('WC'):p=(28,6.8)
        w=(g.bounds[2]-g.bounds[0])*m.s
        name=names[k]
        shade=colors.get(k,fog)
        if k=='PUMP':continue
        if full and w>80 and k not in ('S1','DIN','S2','S4','HELP','DUG','S7','S8','L3','L5','A2','A4','SHOW','HUSH','CAFE','L1') and not k.startswith('WC'):
            x,z=p
            m.label((x,z+.75),k,16,ink,True,shade)
            m.label((x,z-1.05),name,min(15,w/(len(name)*.69)),ink,False,shade)
        else:m.label(p,k,15 if w>40 else 11,ink,True,shade)
    if l in (1,2):m.label((0,28),'OPEN',15,paper)
def key():
    x=1320
    rule(1290,174,1290,1140)
    for i,(c,s) in enumerate([(blue,'L   Public lift     /     C   Crew'),(orange,'F   Freight     /     D   Food     /     W   Waste'),
                            (ink,'Dark bars   •   fixtures and stair treads'),(paper,'P   Cart pocket     /     •   approach point')]):
        boxp(x,970+i*36,20,20,c,3,mute)
        text(x+35,986+i*36,s,16,paper)
    text(x,1144,'Gold ring    /    mint marks each landing',16,sun)
def opening():
    start(1,'The Spring Arcade','Director’s recommendation    •    Two-dimensional plan')
    text(60,206,'01    A shorter store with a longer working basement',26,sun,True)
    m=Map(617,932,7.56)
    plate(m,0,'mini')
    m.dim(-70,40,89,'110 m   /   9,080 m² at grade')
    bar(96,1008,7.56,20)
    text(382,1008,'STATION     /     0 m      •      Arrival from the south',19,paper,True)
    text(60,1091,'Start at the five boats. Find the empty berth. Follow the seed upstairs.',22,sea,True)
    text(60,1127,'The train circles the property. The lifts do the short trips. The clock brings you home.',18,mute)
    rule(986,185,986,1135)
    for x,h in [(1020,'MEASURE'),(1400,'STUDY 03'),(1570,'NEON R2'),(1740,'ASTRA')]:
        text(x,208,h,16,mute,True,'start' if x==1020 else 'end')
    for i,row in enumerate([('Footprint   m²','17,064','9,240','9,080'),('Plates¹   m²','32,448','20,824.4','21,189.1'),('Tunnel   m²','1,148','1,221','1,600'),('Train in plan   m','1,006.2','860.1','884.2')]):
        y=257+46*i
        for x,s in zip([1020,1400,1570,1740],row):text(x,y,s,21,sea if x==1740 else paper,x==1740,'start' if x==1020 else 'end')
    text(1020,445,'¹ Full voids removed. Add 575 m² of projected ramp here.',18,mute)
    for j,(a,b) in enumerate([('Keep the compass. Change the cuts.','Three lift courts, a clear 3.8 m south pinch and two new stair connections below. The tighter footprint costs 364.7 m² more in plates than corrected Round 1.'),('Fit the products to the pitch.','204 IDs, 690 units on 25 runs with reserve. Keep 32 cart pockets and 20 checkout cells. The direct entry to till approach measures 18.64 m.'),('Hold the next show when the lifts fill.','Timed calls keep the tested line to one party per lift. With two outages, a party waits up to 276 s at source. Do not promise a five-minute family trip.')]):
        note(1020,520+185*j,a,b,65,[sea,sun,pink][j],20)
    text(1020,1102,'02   Site       03–06   Decks       07   Reveals       08   Stress',20,sun,True)
    text(1020,1136,'Approve the layout for review only. See approvals.md for holds.',17,paper)
    end('01-opening')

def site():
    start(2,'Night Circuit','Property    /    graded guideway    /    gate separation')
    m=Map(720,694,4.14)
    for i in range(8):
        m.line([(-150+j*2,108+i*2+4*math.sin(j*.2+i*.3)+4*math.sin(j*.4)) for j in range(145)],edge,1)
    m.label((-107,101),'BASALT RIDGE',16,mute)
    for k,b in transit.SITE.items():m.poly(B(*b),fog if k not in ('Walk','Bridge','Veranda') else sun)
    m.poly(slabs[0],paper)
    m.poly(slabs[1], '#bad7d6')
    m.poly(slabs[2], '#83bcbc')
    m.poly(eye,sun)
    for k,b in transit.STALLS.items():m.poly(B(*b),paper,ink,.8)
    for k,(x,z,r) in transit.CIRCLES.items():
        for a in (1,.78,.45):m.mark((x,z),'none',r*m.s*a,sea,1.5)
        m.label((x,z),k.upper(),17,sea,True,night)
    m.poly(B(*transit.SITE['Cage']),red)
    for k,b in transit.PLATFORMS.items():m.poly(B(*b),sun)
    pts=transit.TRACK
    for i in range(0,len(pts)-1,12):
        sec=pts[i:i+13]
        m.line([(x,z) for x,z,y in sec],ink,14)
    for i in sorted(range(0,len(pts)-1,12),key=lambda j:pts[j][2]):
        sec=pts[i:i+13]
        m.line([(x,z) for x,z,y in sec],(sun,pink,sea)[round(pts[i][2]/6)],6)
    for k,(x,z,y) in transit.STOPS.items():
        m.mark((x,z),[sun,pink,sea][int(y/6)],13)
        m.label((x+19,z+1),k,17,paper,True,night)
    for p,s in [((-131,70),'FREIGHT'),((-105,44),'42 CREW'),((-118,26),'PICKUP   →'),((-118,5),'←   RETURN'),((-110,-9),'DROP'),((-111,-25),'MOTOR'),((-33,-25),'30 GUEST'),((-49,74),'CAGE'),((0,28),'S9'),((20,-9),'AIR'),((29,-34),'DOCK'),((52,44),'MOON'),((52,27),'CORAL')]:m.label(p,s,14,ink,True,paper)
    for p,s in [((96,65),'GRADE CROSSING'),((91,-68),'TIDAL GARDEN'),((-83,-61),'ARRIVAL GROVE')]:m.label(p,s,15,mute)
    bar(75,1110,m.s,50)
    for j,(a,b) in enumerate([('01   RAIL    /    0 m','Cross the 22 m veranda under the rock shelf. Hold carts on the veranda until alighting ends.'),('02   SKY    /    +6 m','A 28 × 4 m bridge lands on Loop. Screen the freight yard. Open the view over the skiff court.'),('03   TREE    /    +12 m','Board at the orchard edge. Keep the 28 × 4 m platform clear with reserved calls.'),('884.2 m    /    R20 minimum','6.9043% peak grade. At the crossing leave 5.05 m beyond both trains. Only 0.39 m remains above the north roofs.'),('Ground control','Eight active pickup bays plus four holds. Book guest cars. Stage crew shuttles separately. See apron.svg for the gate layout.')]):
        note(1310,207+193*j,a,b,39,[sun,pink,sea,sun,mute][j])
    end('02-site')

decknotes=[
 [('01   Entry and care','S1 has six hosted and four self lanes. IMP shares 9 m of food shelving. S1F collects sealed orders. HELP shelters the map, returns, CALM-0 and aid.'),
  ('02   Two different speeds','Take S3 into S7 for slime and the villa. Cut across to S8 for pull-backs. G1 robots share the north aisle with GX games and the R1–R3 vehicle trials.'),
  ('03   West service door','The plum line takes stock from inspection to the OPS lift. DUG keeps twelve carts west of three temperature holds. Gate the shared approach.'),
  ('04   The crossing','Keep z 40–43.6 open at both edges. Neither the park bays nor the impulse run may spread into the public route.')],
 [('01   Leave the light on','L1 is Grin. The 4 m bright bypass runs under the curtain line. Cross to L6 for collector vinyl. Use L5 for casts, SHOW for games.'),
  ('02   Wait in the seats','Retain 32 Grin and 28 Midway places plus a four-person pocket. Keep the west fork clear of the landing queue.'),
  ('03   Crew deck','182 personal lockers, 16 costume places, eight sleep pods. Take the east door into PLAY from the north crew stair. Keep the kitchen beside the crew spine.'),
  ('04   The tray test','L4 holds 140 m² of production. DIN tests 22 tables. The gap to the spring is 3.8 m. No tray return or waiting in that gap.')],
 [('01   A small home','A3S gives 21 miniature portraits their own frontage. Carry the thread from Opal to the soft toys in A3. The dark bar is a 10 m run.'),
  ('02   Two ceilings','The crystal gallery breaks at the 3.6 m stair walk. Across the void, hanging seed lanterns frame the train. A4 holds 123 units including reserve.'),
  ('03   The missing passenger','Find the first roof at +13.64 m across the ring. Keep the rail and landing transparent. The brass seam returns to the lifts.'),
  ('04   Controlled boarding','TREE meets the cut at z 54. Hold inside by reservation. The train provides no exit credit. Keep the cross-aisle clear.')]]
def decks():
    for l,(name,kicker,x,y,s) in enumerate([('Station','Ground    /    0 m    /    9,080 m²',811,1070,10.15),('Loop','Dining and crew    /    +6 m    /    6,822.55 m²',811,1070,10.15),('Attic','Canopy    /    +12 m    /    3,686.55 m²',666,1040,14.25)]):
        start(3+l,name,kicker)
        m=Map(x,y,s)
        plate(m,l)
        top=[87,84,57][l]
        m.dim(-40,40,top,'80 m   •   public plate')
        if l!=2:m.dim(-70,-40,top,'30 m   •   staff')
        for a in range(0,top,10):
            m.label((-73 if l<2 else -42,a),str(a),13,mute)
        bar(115,1127,s,10)
        text(520,1136,['Public depth 82 m    /    service depth 84 m','North cut 26 × 24 m    /    staff depth 56 m','Plate depth 54 m    /    opening Ø 28.4 m'][l],18,mute)
        for i,(h,b) in enumerate(decknotes[l]):note(1320,205+188*i,h,b,41,[sun,sea,pink,mute][i],17)
        key()
        end(f'0{l+3}-L{l}')
def underway():
    start(6,'Underway','Staff only    /    −4.5 m    /    1,600 m²')
    m=Map(725,1110,12.1)
    m.poly(slabs[0].intersection(B(-48,40,0,73)),'none',edge,1)
    plate(m,-1)
    for k,c in [('pick_trunk','#7351a8'),('stock_trunk','#007666')]:
        m.line(P[k][1].coords,c,6,'10 7' if k=='stock_trunk' else 'none')
    m.line([(-29,17.2),(-30.75,17.2),(-30.75,15),(-46,15)],'#d1432f',5)
    m.dim(-48,40,76,'88 m overall    /    72 m north spur')
    m.label((-13,26),'PUMP',16)
    m.label((4,19),'SOUTH   •   6 m',16)
    m.label((0,48),'4 m',14,ink,True,paper)
    for p,h in [((-46,54),'OPS'),((10.5,74),'FL-N'),((-17,56),'FL-NW'),((18.5,56),'FL-NE'),((-29,24),'FL-SW'),((29,24),'FL-SE'),((-24,11),'SEALED WASTE   ←'),((24,64),'5 m   /   NORTH')]:
        m.label(p,h,16,paper)
    for p in [(-37.5,10.25),(37.5,10.25),(-37.5,43.25),(34,48)]:m.mark(p,ink,4,orange)
    text(245,388,'TO  G1',20,sea,True)
    text(245,419,'35.19 m  ·  stock trunk',17,paper)
    text(945,388,'TO  A4',20,violet,True)
    text(945,419,'70.94 m  ·  pick trunk',17,paper)
    text(770,719,'SOUTH LOOP',18,sun,True)
    text(770,750,'Keep both stair connections.',17,paper)
    bar(550,1050,m.s,20)
    rule(1290,170,1290,1140)
    for i,(a,b) in enumerate([('01   Dispatch','One cart at a time through FL-OPS. Release the runner first. The dashed green stock trip shares the first leg with the violet pick trip.'),('02   Dirty window','Red goes under the south curb to W. Close the clean gate at FL-SW and the stair crossing to loads during transfer. Emergency access takes priority.'),('03   Four stairs below','Descending both south stairs adds 204 m² including the links. FL-N still has a long, single approach. Fire review must establish a second way out.'),('04   Plant and freight','Seal the 8 × 8 m pump vault. F = stock, W = waste, D = food shaft. No baggage, battery charging or overnight storage in the tunnel.')]):
        note(1320,215+230*i,a,b,39,[sea,red,sun,mute][i])
    end('06-underway')
def details():
    start(7,'Control the first glimpse','Two plans and two sightline sections')
    for i,(k,title) in enumerate([('L1','Devoura’s curtain'),('S3','Goo Sluice')]):
        l=1-i
        x=60+i*865
        text(x,202,'0'+str(i+1)+'   /   '+title,26,[red,lime][i],True)
        m=Map(x+704,1631,17.6) if not i else Map(x+936,1146,23.6)
        m.poly(rooms[l][k],colors[k],paper)
        for tag,(host,q) in fittings[l].items():
            if host==k:m.poly(q,ink if tag.startswith(('rack','baffle')) or tag=='return' else paper)
        if not i:
            m.poly(B(-39,-20,54,58),sun)
            m.label((-29.5,56),'4 m   /   bright family bypass',17)
            m.label((-29,73),'MAB',19)
            m.label((-29,68.8),'32   /   retain here',16)
            m.line([(-39,58),(-29,58)],ink,6)
            m.line([(-25,58),(-20,58)],ink,6)
            m.line(grin,'#64328e',5)
            m.line([(-31,63),(-29,73)],'#157265',3,'6 6')
            m.mark((-31,63),sun,7)
            note(x+398,265,'A    /    Shut out the stage','Opaque returns at z 58 and two staggered baffles screen the full mouth from the walk. A four-seat fork stays in the light.',37,red)
            note(x+398,473,'B    /    Turn into the teeth','At (−31, 63) the sleeve edge becomes the upper jaw. First clear sampled view of Mab. Keep the teeth legible when motors stop.',37,sun)
        else:
            m.line(goo,paper,4*m.s)
            m.line(goo,'#126c74',4)
            m.line([goo[0],goo[-1]],'#aa2441',3,'5 6')
            m.mark(goo[-1],red,7)
            m.line([(-30.1,30),(-25,30)],'#3a9b70',10,'9 6')
            m.label((-34,31.2),'R 9.5 m',17)
            m.label((-34,29.7),'52°',17)
            note(x+462,265,'C    /    Block the chord','A 52° arc alone leaks the view. Turn back behind a solid fin. The red chord now hits it. Keep the dry walk 4 m wide.',34,lime)
            note(x+462,470,'D    /    Cross overhead','At z 30 twin lips carry slime across a clear lidded tray. Catch leaks at the side. Keep 3.4 m below. Resume the bead in S7.',34,sea)
    rule(55,744,1745,744)
    text(60,794,'03   /   Tidekeeper      •      approach section',23,sun,True)
    m=Map(75,1070,16)
    m.line([(0,0),(28,0),(28,15)],mute,2)
    m.line([(9.5,2.85),(9.5,6),(0,6)],paper,5)
    m.line([(14.1,4.12),(16.9,4.12)],sun,5.6)
    for e in [.95,1.65]:
        m.line([(1.6,e),(28,9.1)],red,2,'5 6')
        m.line([(12.2,e),(28,9.1)],sea,2)
    for y,h in [(13.64,'Village   +13.64'),(9.1,'Drop   +9.10'),(6.17,'Boat   +6.17')]:
        m.mark((28,y),sun,5)
        text(541,1077-16*y,h,16,paper)
    m.label((5,7.4),'2.85 m brow',16,paper)
    m.label((16,6.3),'first coil',15,sun)
    text(60,1110,'Red is blocked at z 1.6. Mint clears at z 12.2. Intermediate views vary by eye height.',17,paper)
    text(60,1140,'The boat meets Loop near floor level. Minimum calculated coil clearance is 4.186 m.',17,mute)
    text(929,794,'04   /   Bubble Villa      •      detail section',23,sea,True)
    m=Map(959,1081,118)
    m.line([(0,0),(3.2,0)],mute)
    m.line([(2.15,0),(2.15,1.18)],sun,7)
    for e in [.95,1.15,1.65]:
        m.line([(0,e),(3,.9)],red,2,'6 6')
        m.line([(0,e),(3,1.45)],sea,2)
    m.label((1.55,.36),'fin 1.18 m',16,sun)
    note(1355,863,'Table or tiny roof?','A 1.65 m eye misses the table by 67.5 mm. At 0.95 m the roof clears by 128 mm. Turn around the end of the fin to find the sofa.',34,sea)
    text(930,1139,'3 m to case    /    2.15 m to fin    •    Validate oblique views and reflections.',17,mute)
    end('07-reveals')
def stress():
    start(8,'One train. Two shows.','Simultaneous release    /    150 seconds into a 600 second test')
    for i,(x,z,s) in enumerate([(471,652,5.1),(1058,652,5.1),(1520,585,5.2)]):
        m=Map(x,z,s)
        plate(m,i,'routes')
        if i==1:m.poly(closed,red)
        for row in A:
            if row[0]!=i:continue
            m.line(row[-1].coords,'#ae561c',1.6,'4 4')
            m.line(row[-2].coords,'#0e7661',1.9)
        tag,door,st=extra[i]
        m.line(G[i].run(stairs[st],door).coords,'#0e7661',2.3)
        m.mark(door,sun,4)
        for k,c in [('grin_w_closed','#763667'),('grin_n_closed','#763667'),('entry_wc','#214fb7'),('e_show','#214fb7'),('show_grin_closed','#214fb7'),('home','#214fb7'),('rail_till','#763667')]:
            l,p=P[k]
            if l==i:m.line(p.coords,c,3.5)
        for k,p in doors[i].items():m.mark(p,night,2.5,paper,1)
        m.label((0,28),['L0','L1','L2'][i],22,ink if not i else sun)
        for k in [['S1','HELP','WC0','G1'],['L1','SHOW','DIN','REST1'],['A3S','A3','REST']][i]:m.label(center(rooms[i][k]),k,13)
        if i==1:m.label((-19.6,28),'×',19,'#b21827')
        bar(120+i*590,696,s,20)
    for x,c,h in [(65,'#46c791','To exit'),(324,orange,'From freight'),(630,blue,'Family / TREE'),(955,violet,'Diversion / train'),(1355,red,'Closure / failed lift')]:
        rule(x,758,x+41,758,c,6)
        text(x+55,764,h,18,paper,True)
    rule(55,802,1745,802)
    for j,h in enumerate(['600 s test','Paid','Last sale','Lobby¹','Source²']):
        text([60,362,475,650,817][j],852,h,18,mute,True)
    for i,row in enumerate([('All open','43','686 s','239 s','—'),('Walk shut','43','686 s','239 s','—'),('PL-W out or both','41','786 s','286 s','—'),('Timed open','43','680 s','10 s','229 s'),('Timed both','41','786 s','10 s','276 s')]):
        for j,h in enumerate(row):text([60,362,475,650,817][j],900+42*i,h,20,[paper,paper,pink,sea,sea][i],j==0)
    text(60,1135,'¹ Longest down wait.    ² Longest scheduled hold.    46 purchase attempts in every row.',17,mute)
    note(1000,852,'Where it breaks','Without timed release, PL-N runs six parties over its two cells during the combined outage. Hold in the room. A separate 45 s till burst overflows self-check by five.',65,red,19)
    note(1000,1016,'Do not use the show plan on alarm','DIN to the nearest stair approach measures 35.51 m. The second A3S door cuts its corner estimate from 70.01 to 52.01 m. Verify escape after fit-out.',65,sun,19)
    end('08-stress')
if __name__=='__main__':
    opening()
    site()
    decks()
    underway()
    details()
    stress()
