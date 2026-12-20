"""Draw the committee set from the same numeric source as the walk."""
from plan import *
from html import escape
from textwrap import wrap
navy='#132036'; paper='#f4eddc'; brass='#ffc76b'; mint='#8ce7d8'; gray='#9eb5ce'
path=HERE/'sheets'
path.mkdir(exist_ok=True)
out=[]
def text(x,y,s,size=20,c=paper,an='start',bold=True):
    out.append(f'<text x="{x}" y="{y}" fill="{c}" font-size="{size}" font-family="DejaVu Sans" font-weight="{700 if bold else 400}" text-anchor="{an}">{escape(s)}</text>')
def rect(x,y,w,h,c,edge=navy,t=1):
    out.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}" stroke="{edge}" stroke-width="{t}"/>')
def ellipse(x,y,w,h,c,edge=navy,t=1):
    out.append(f'<ellipse cx="{x}" cy="{y}" rx="{w}" ry="{h}" fill="{c}" stroke="{edge}" stroke-width="{t}"/>')
def line(ps,c,t=2):
    v=' '.join('%.2f,%.2f'%p for p in ps)
    out.append(f'<polyline fill="none" points="{v}" stroke="{c}" stroke-width="{t}"/>')
def start(i,title,sub):
    out.clear()
    out.append('<svg xmlns="http://www.w3.org/2000/svg" width="1720" height="1210" viewBox="0 0 1720 1210">')
    rect(0,0,1720,1210,navy)
    text(56,57,'W O N D E R   W H E E L      /      T H E   S I X T H   B E R T H      +      R O U N D   0 3',16,mint)
    text(53,117,title,48)
    text(1662,111,f'{i:02}   /   06',29,brass,'end')
    text(1660,57,sub,19,gray,'end')
    rect(55,145,1610,1,gray)
    rect(55,1142,1610,1,gray)
    text(55,1181,'SPRING ARCADE      /      ASTRA     •     COLOUR MASSING      /      ALL DISTANCES IN METRES',16,gray)
    text(1664,1181,'SCHEMATIC    •    FOR REVIEW',16,brass,'end')
def finish(name):(path/(name+'.svg')).write_text('\n'.join(out)+'\n</svg>\n')
def P(x,z):return X+x*S,Z-z*S
def block(b,c,edge=navy,t=1):
    x,z,w,d=b
    rect(*P(x,z+d),w*S,d*S,c,edge,t)
def label(b,s,sz=14,fg=paper):
    x,y=P(*center(b))
    w=len(s)*sz*.73+10
    rect(x-w/2,y-sz*.78,w,sz*1.48,navy)
    text(x,y+sz*.35,s,sz,fg,'middle')
def axis():
    for i in range(4):rect(76+5*i*S,1090,5*S,8,paper if i%2==0 else gray)
    text(76,1121,'0',14)
    text(76+20*S,1121,'20 m',14,paper,'end')
    text(129+20*S,1109,'↑  N',17,mint)
def notes(lines,x=1220):
    for i,(h,s) in enumerate(lines):
        y=216+i*225
        text(x,y,h,21,[mint,brass,paper,mint][i])
        for j,t in enumerate(wrap(s,41)):text(x,y+34+26*j,t,18,paper,'start',False)
start(1,'The mountain comes to the door','Site    /    Night Circuit    /    arrival')
X,Z,S=638,723,3.84
for x,z,w,d,h in terrain:
    for t,c in [(1,'#49657c'),(.79,'#708198'),(.54,'#938dab'),(.31,'#d4bdd5')]:ellipse(*P(x,z),w*S*t,d*S*t,c,navy,.8)
    if w>=9 and h>8:text(*P(x,z),'+'+str(h),13,navy,'middle')
for k,b in (train.SITE|{'Shelf':shelf}).items():
    x,u,z,v=b
    block([x,z,u-x,v-z],brass if k=='Fire' else gray if k!='Shelf' else 'none')
for b in floor['0']:block(b,paper)
for b in floor['2']:block(b,'#d5c8f0')
for k,b in train.STALLS.items():
    x,u,z,v=b
    block([x,z,u-x,v-z],paper)
for k,(x,z,r) in train.CIRCLES.items():
    ellipse(*P(x,z),r*S,r*S,'none',mint,3)
    text(*P(x,z),k,15,paper,'middle')
line([P(x,z) for x,z,y in train.TRACK],navy,14)
for i in range(0,len(train.TRACK)-1,9):
    pts=train.TRACK[i:i+10]
    line([P(x,z) for x,z,y in pts],[brass,'#fa8dbc',mint][round(pts[0][2]/6)],6)
for k,(x,z,y) in train.STOPS.items():
    ellipse(*P(x,z),10,10,brass)
    label([x+16,z,0,0],k)
for x,z,n in [(-110,44,'42 crew'),(-125,72,'Freight'),(-122,23,'8 + 4 pickup'),(-33,-23,'30 cars'),(-7,-4,'Fire lane'),(-50,73,'Cage'),(63,-62,'Flight'),(0,28,'Spring'),(-94,-11,'Drop'),(29,-33,'Dock')]:label([x,z,0,0],n)
axis()
notes([('01    Ride through the ridge','A 36 m shoulder meets the canyon. The basalt rib at the entry holds the rail over the arrival walk. Follow the stream back to the spring.'),('02    Three platforms','Saffron at RAIL, rose at SKY, mint at TREE. Plan length 884.2 m. Max grade 6.9043%, radius 20 m minimum. Enclose TREE inside a hollow ridge.'),('03    West work yard','Four berths, separate waste return, guarded aerial cage and two cart lifts. Use the staff gate for shuttle calls. Book the 30 guest spaces.'),('04    Emergency approach','Keep the south frontage open for a 9 m response lane. The aircraft pad moves clear to the south-east. Validate fire access and vehicle turns separately.')])
finish('01-site')
for n,l in enumerate('012BG'):
    if l=='G':continue
    start(n+2,['Station   /   under the hand','Loop   /   the bright bypass','Attic   /   orchard windows','Underway   /   the recessed stage'][n],
          ['Ground    +0.0','Dining and staff    +6.0','Canopy    +12.0','Service    −4.5     •     Theatre    +1.5'][n])
    X,Z,S=[(757,1040,9.8),(757,1040,9.8),(625,989,13.45),(580,1040,9.8)][n]
    def deck(a):
        for b in floor[a]:block(b,paper)
        for b in holes[a]:block(b,navy,gray)
        for k,r in rooms.items():
            if r['level']==a:block(r['b'],palette[r['p']][0])
        if a in '012':
            ellipse(*P(0,28),14.2*S,14.2*S,navy)
            for r,c,t in [(12.5,brass,2.65*S),(8,mint,2),(4.7,mint,1)]:ellipse(*P(0,28),r*S,r*S,'none',c,t)
            label([0,28,0,0],'S9')
        for q in solids:
            if q['l']!=a:continue
            k=q['k'];b=q['b']
            block(b,{'stage':'#fa9761','lift':brass,'stair':'#147264','refuge':mint,'grove':'#248e7b','screen':navy,'run':navy,'lintel':'none'}.get(k,gray if q['solid'] else 'none'),navy,.75)
            if k in ['stair','lift']:text(*P(*center(b)),q['tag'].replace('ST-',''),10,paper if k=='stair' else navy,'middle')
        for k,r in rooms.items():
            if r['level']==a:label(r['b'],k,13)
        for x,z,w in exits[a].values():ellipse(*P(x,z),5,5,mint,navy,1.4)
    deck(l)
    if l=='B':
        # Inset is an independent coordinate frame, with the same scale.
        X+=92;Z-=14
        deck('G')
        text(285,218,'+1.5     GRIN',15,brass)
        X-=92;Z+=14
    axis()
    text(500,1106,'Gold   lift      /      Green   stair      /      Mint   exit approach      /      Ink   run or screen',15)
    y=202
    text(1210,y,'ROOM KEY      /      PEAK HEIGHT',17,mint)
    for k,r in rooms.items():
        if r['level']!=l and not (l=='B' and k=='L1'):continue
        y+=28
        rect(1210,y-13,13,13,palette[r['p']][0])
        text(1235,y,k,15,brass)
        text(1324,y,r['name'],16)
        text(1657,y,str(r['h']),16,gray,'end')
    for i,t in enumerate(wrap(['Pipe Row opens into Agate Lagoon. Take the dry crosswalk at z 52 to the Switchyard. G1 and GX share the north shop wall.','Backstage crosses behind Grin. The bright bypass stays above the audience. Two central slots admit the giant hand and marble chute.','Aisles tighten at Paper Houses and open at the lift courts. Gate TREE in the 28 × 3 m pen behind the north bank.','The +1.5 inset shows the 32 seats and northern stage. Its west crew door opens behind the scenery. Five basement stair connections include a second way off the north spur.'][n],41)):
        text(1210,y+55+i*25,t,17,gray,'start',False)
    finish(['02-station','03-loop','04-attic','05-service'][n])
start(6,'The height budget','Four cuts    /    south or west at left')
for j,(title,along,v) in enumerate([('A    Spring and TREE',True,0),('B    Sluice and Grin',True,-34),('C    Clock and coil',False,28),('D    Backstage to canyon',False,68)]):
    X,Z,S=(88 if along else 755),392+225*j,9.55
    text(1100,Z-136,title,16,mint,'end')
    for l in ['B','0','G','1','2']:
        y=Y[l]
        section=plate(l).intersection(LineString([(v,0),(v,84)] if along else [(-70,v),(40,v)]))
        for f in getattr(section,'geoms',[section]):
            if f.is_empty:continue
            p=[a[1 if along else 0] for a in f.coords]
            block([min(p),y-.34,max(p)-min(p),.34],paper,paper)
        for k,r in rooms.items():
            x,z,w,d=r['b']
            if r['level']==l and (x<v<x+w if along else z<v<z+d):
                block([z if along else x,y,d if along else w,r['h']],palette[r['p']][0])
                if (d if along else w)>6:label([z if along else x,y,d if along else w,min(r['h'],5)],k,11)
    if j in (0,2):
        t=28 if along else 0
        block([t-3,0,6,16.9],'#28a09f')
        for side in (-1,1):
            for i in range(3):
                y=(i*4.6+(4.2 if side<0 else 2))
                if y<12:block([t+side*12.5-1.4,y,2.8,.34],brass,brass)
    if j<2:
        block([56,9.35,26,1.15],gray)
        block([58,12,4,3.5],brass)
    for y in (0,6,12):text(1160,Z-y*S+4,str(y),14,gray,'end')
notes([('A    x 0','Threshold at 2.85 m, drop at 9.10, first little roof above 16. Move full-scale heads below the miniatures. Coil positions diagrammatic.'),('B    x −34','Six metres across the high slot, 16 m along it. Below the railway the audience floor drops 4.5 m from Loop to +1.5. Keep a 1.4 m roof zone.'),('C    z 28','Hold the three paired lift courts beyond radius 20.6. Vary the overhead plane on the way to the window and the ridge.'),('D    z 68','Recess the stage-side service connection. Keep the receiving roof independent. Reserve the right side for the 8.3 m skiff hangar.')])
finish('06-cuts')
