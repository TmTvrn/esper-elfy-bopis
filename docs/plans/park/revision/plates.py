"""Draw the review plates in plan coordinates. See connections.py for the fixture and walk tests."""
from pathlib import Path
from html import escape
from layout import GARAGE, SKYWAY, GATES, DOORS, LOOP, SCREENS, ROOMS, remnants
from itertools import combinations

HERE = Path(__file__).resolve().parent
out = []
put = out.append
ink, paper, faint = '#091421', '#f4f0dc', '#a6bdcc'
mint, gold, red = '#68f9db', '#ffcc69', '#ff735d'
blue, lime, pink = '#779cff', '#bbfa3b', '#ff84bd'

def text(x,y,s,size=20,c=paper,b=400,a='start',ls=0):
    put(f'<text x="{x}" y="{y}" font-weight="{b}" font-size="{size}" text-anchor="{a}" letter-spacing="{ls}" fill="{c}">{escape(s)}</text>')

def rect(x,y,w,h,f,s='none',r=0,sw=1):
    put(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}" stroke="{s}" stroke-width="{sw}"/>')

def path(d,c,w=2,f='none',dash='none'):
    put(f'<path d="{d}" stroke="{c}" stroke-width="{w}" fill="{f}" stroke-dasharray="{dash}"/>')

def circle(x,y,r,f,c='none',w=2):
    put(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" stroke="{c}" stroke-width="{w}"/>')

def start(no,title,sub):
    out.clear()
    put(f'<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000" stroke-linejoin="round" stroke-linecap="round" font-family="DejaVu Sans,sans-serif"><title>{escape(title)}</title>')
    put('<defs><pattern id="g" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M26 0H0V26" fill="none" stroke="#aecad9" opacity=".09"/></pattern><pattern id="crew" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(42)"><rect width="12" height="12" fill="#344250"/><path d="M2 0V12" stroke="#44596c" stroke-width="4"/></pattern></defs>')
    rect(0,0,1600,1000,ink)
    text(54,50,'MOUNTAIN PARK    /    02     +     '+no,17,mint,700,ls=2)
    text(54,104,title,46,paper,700)
    text(1546,100,sub,18,faint,600,'end',1)
    path('M54 126H1546','#385063')
    path('M54 942H1546','#385063')
    text(54,978,'ESPER ELFY     /     EXPLORE      •      PROPOSAL ONLY',16,faint,700,ls=1)

def finish(name,note):
    text(1546,978,note,17,faint,400,'end')
    put('</svg>')
    (HERE / (name+'.svg')).write_text('\n'.join(out)+'\n')

def label(x,y,c,title,*lines):
    rect(x,y-19,6,23,c)
    text(x+19,y,title,24,c,700)
    for i,s in enumerate(lines):
        text(x,y+36+27*i,s,19,paper)

def station():
    start('01    /    STATION','Follow the machinery north','GROUND LEVEL    /    +24 m BEYOND THE OLD WALL')
    # 11 px per metre. z increases up the sheet.
    X=lambda x:444+11*x
    Y=lambda z:916-11*z
    def box(a,b,c,d,color,stroke,cap):
        rect(X(a),Y(d),11*(c-a),11*(d-b),color,stroke,11,2)
        if cap:
            text(X((a+c)/2),Y((b+d)/2)+6,cap,17,paper,700,'middle')
    rect(114,146,660,770,'#15283b',faint,4,2)
    rect(114,146,660,770,'url(#g)')
    for z in (0,10,20,30,40,46,51.5,65,70):
        text(97,Y(z)+5,str(z),15,faint,400,'end')
        path(f'M104 {Y(z)}h10',faint)
    rect(114,146,660,55,'url(#crew)')
    text(444,180,'5 m    /    SEALED REPLENISHMENT WALK',17,paper,700,'middle',1)
    box(-29.6,51.5,-2.5,65,'#243996',blue,'')
    box(2.5,51.5,29.6,65,'#903e20',gold,'')
    for x,l in [(-16,'G1   RELAY WORKS'),(16,'R   DRY CANYON')]:
        text(X(x),Y(61.7),l,20,paper,700,'middle')
        text(X(x),Y(52.6),'Robots   +   games' if x<0 else 'Cycles    /    4×4    /    Hover',17,paper,400,'middle')
    for a,b in remnants(-30,30,GATES):
        rect(X(a),Y(46.5),11*(b-a),5.5,gold)
    text(444,389,'5 m    /    CROSSING    /    TWO GATES',16,gold,700,'middle',1)
    box(-29.6,33,-4.3,45.4,'#623d29','#e0a463','')
    box(2.4,33,11,45.4,'#813873',pink,'S2')
    box(13,33,29.6,45.4,'#476076','#c8ebff','')
    box(-29.6,17.6,-18.5,31.1,'#314826',lime,'')
    box(-29.6,5.4,-20.2,16.1,'#415943','#e2d172','')
    box(19,12.7,29.6,29.6,'#135675','#77dffe','')
    for x,z,cap,col in [(-24,27,'S3  GOO',lime),(-24,25,'FALLS',lime),(-25,11,'S6',gold),(-25,9,'Tumble',gold),(24,23,'S7',mint),(24,21,'Tideworks',mint),(6.7,37,'Print',pink)]:
        text(X(x),Y(z),cap,16,col,700,'middle')
    box(-18,0.7,-11.6,6.8,'#304738','#8fd798','Cozy')
    box(-10.6,0.7,-4.3,10.4,'#914836',gold,'S1')
    box(12.6,.7,18.3,5.5,'#205166',mint,'Pond')
    box(5.3,5.8,9.5,9.2,'#473867','#b1a5eb','Lift')
    text(X(-16.7),Y(35),'S5   Rock garage',17,paper,700,'middle')
    text(X(19),Y(35),'S8   Skyway',17,paper,700,'middle')
    for walk in [GARAGE,SKYWAY]:
        path('M'+' '.join(f'{X(x)},{Y(z)}' for x,z in walk),mint,3,dash='4 6')
    circle(444,696,109,'#182336','#615383',13)
    circle(444,696,83,'#172d40','#ae91ed',2)
    for r,col in [(61,'#317fb0'),(44,'#45a9c6'),(29,'#72d9db')]:
        circle(444,696,r,'none',col,2)
    path('M445 805A109 109 0 1 1 550 718 Q536 784 466 782','#9b76ed',6)
    circle(444,696,12,mint)
    text(444,656,'TIDEKEEPER',17,paper,700,'middle')
    text(444,745,'SPIRAL',16,paper,700,'middle',2)
    text(444,581,'S9  •  TERRACE',16,faint,700,'middle')
    text(444,892,'↑  IN',18,paper,700,'middle')
    for j in range(4):
        x=240+j*9
        path(f'M{x} 657v-39',lime,5)
    path('M281 606V670',mint,2,dash='3 6')
    for x,z,l in [(-15.8,10,'A'),(-15.8,58,'B'),(15.8,58,'C'),(15.8,10,'D')]:
        circle(X(x),Y(z),17,mint,ink,3)
        text(X(x),Y(z)+7,l,19,ink,700,'middle')
    path('M791 146h11v264h-11',gold)
    text(845,180,'60 × 70 m',41,paper,700)
    text(845,216,'4,200 m² shell    /    +1,440 m² gross    /    north ↑',21,mint,600)
    label(845,274,blue,'01    The robot swallows the arcade',
          'Cut two openings in the old back wall. Through the left,',
          'watch a giant robot join two controller halves overhead.',
          'The right opening frames a skiff banking past red rock.')
    label(845,423,lime,'02    Take the wet route',
          'Four leaking ribs cut across the west walk. A black hand',
          'catches a drip above the dry grating. An exposed fork',
          'leads around the effect. Keep the well and S4 arches.')
    label(845,574,gold,'03    Keep the useful shortcuts',
          'Enter between the tills and Pond. Turn for A or D, or take',
          'the spiral past the spring. Lift and family room stay put.',
          'The canopy stays open above the central show.')
    label(845,723,pink,'04    Leave the mountain close',
          'Cut the new room into the slope. Keep the parking, skiffs',
          'and dock approach. Test the retaining wall, drainage and',
          'west freight elbow before accepting the larger footprint.')
    text(845,893,'A–D   /   CART LIFTS       •       DASHED   /   GATE APPROACHES',16,mint,700,ls=1)
    finish('station','District diagram   /   z in metres   •   see 02 for fixture footprints')

# Rectangles are x min/max and z min/max in metres. Rows can be mirrored across x = 0.
def north_fixtures(sign):
    blocks = [(3.6,63.4),(10.1,63.4),(16.6,63.4),(23.1,63.4),
              (3.3,57.2),(20.45,57.2),(3.3,51.5),(20.45,51.5),(28.4,54)]
    sets = [
        ['12  •  Tech','09  •  Decks','10  •  Games','24  •  Studio','44  •  Table','05  •  Mechs','11  •  Pocket','34  •  Pixels','33  •  Bits'],
        ['R1  •  Trail','R1  •  Cycles','R2  •  Ladder','25  •  4×4','R1  •  Odd','R2  •  Trucks','R3  •  Boards','R3  •  Skiffs','R3  •  Pods']]
    names = sets[0 if sign<0 else 1]
    for i, ((x,z),cap) in enumerate(zip(blocks,names,strict=True)):
        w,h=(6.16,1.6) if i!=8 else (1.6,6.16)
        a,b=sorted((sign*x,sign*(x+w)))
        yield i,cap,a,z,b,h


def north():
    start('02    /    NORTH WING','Two ends of the same controller','1 GRID SQUARE   /   1 m       •       NORTH ↑')
    X=lambda x:800+24*x
    Y=lambda z:177+24*(70-z)
    def box(a,b,c,d,color,stroke,r=0):
        rect(X(a),Y(d),(c-a)*24,(d-b)*24,color,stroke,r,1.7)
    box(-30,46,30,70,'#172a3e',faint)
    box(-30,65,30,70,'url(#crew)',faint)
    box(-30,46.5,30,51.5,'#214344','none')
    box(-2.5,51.5,2.5,65,'#214344','none')
    for j in range(-29,30):
        path(f'M{X(j)} 297V753','#314453',.8)
    for j in range(47,65):
        path(f'M80 {Y(j)}H1520','#314453',.8)
    put('<g opacity=".50">')
    for x in [-15.8,15.8]:
        path(f'M{X(x)} 743V356',mint,2,dash='4 8')
    put('</g>')
    for x in range(-30,31,5):
        text(X(x),165,str(x),15,faint,500,'middle')
    for z in [70,65,58,51.5,46]:
        text(63,Y(z)+6,str(z),16,faint,500,'end')
    text(800,226,'STAFF    /    5 m SEALED CORRIDOR    •    REAR ACCESS TO BOTH WALLS',21,paper,700,'middle',1)
    text(800,264,'West feed from freight lift via an enclosed link outside the public shell   •   no pallet turns in guest aisles',18,faint,400,'middle')
    # The fixture rows are 4.1 and 4.6 m apart, but lift approaches occupy part of each band.
    for sign in (-1,1):
        regions=[]
        for i,cap,a,z,b,h in north_fixtures(sign):
            regions.append((a,z,b,z+h))
            col=('#283e96',blue) if sign<0 else ([('#7a4728',gold),('#8c361e','#ff945a'),('#155265',mint)][int(cap[1])-1] if i!=3 else ('#8c361e','#ff945a'))
            box(a,z,b,z+h,*col,6)
            mx,my=X((a+b)/2),Y(z+h/2)
            if i==8:put(f'<g transform="rotate(-90 {mx} {my})">')
            text(mx,my+6,cap,16,paper,700,'middle')
            if i==8:put('</g>')
        a,b=sorted((sign*11.3,sign*18.9))
        regions.append((a,56.4,b,60.4))
        regions.append((-2.5,51.5,2.5,65))
        for (x1,z1,x2,z2),(x3,z3,x4,z4) in combinations(regions,2):
            assert x2<=x3 or x4<=x1 or z2<=z3 or z4<=z1
        assert all(-30<=a<c<=30 and 51.5<=b<d<=65 for a,b,c,d in regions)
        box(a,56.4,b,60.4,'#143f48',mint,4)
        px=X(sign*15.8)
        rect(px-31.2,Y(58)-31.2,62.4,62.4,mint,'none',7)
        text(px,Y(58)+9,'B' if sign<0 else 'C',25,ink,700,'middle')
        text(X(sign*12.9),Y(58.25),'3.2',17,mint,700,'middle')
        text(X(sign*18),Y(58.25),'1.8',16,mint,700,'middle')
        text(X(sign*15.8),Y(61.7),'REAR    /    3.0 m AT RESERVE',16,faint,600,'middle',1)
        text(X(sign*15.8),Y(54.55),'FRONT    /    4.1 m ROW GAP',16,faint,600,'middle',1)
        text(X(sign*15.8),Y(48.8),'G1     /     RELAY WORKS' if sign<0 else 'R1 – R3     /     DRY CANYON',22,paper,700,'middle',1)
        text(X(sign*15.8),Y(47.5),'↑    Enter under the elbow' if sign<0 else '↑    Enter under the skiff',18,mint,500,'middle')
    text(800,Y(58),'5 m',22,mint,700,'middle')
    text(800,Y(48),'↔   5 m',22,paper,700,'middle')
    for a,b in remnants(-30,30,GATES):
        box(a,46,b,46.5,faint,ink)
    for x,y in [(80,338),(80,Y(51.5))]:
        path(f'M{x} {y}H1520',faint,1,dash='3 6')
    label(77,809,blue,'West    /    Nine families',
          'Robot kits face the table game across B.',
          'Table demos share an edge. Keep the',
          'electronics wall clear of game queues.')
    label(564,809,mint,'B + C    /    Two ways past',
          'Keep 3.2 m through and 1.8 m outside.',
          'The rear walk narrows from 4.6 to 3 m',
          'along each 7.6 × 4 m lift reserve.')
    label(1050,809,gold,'East    /    Three terrains',
          'Angle one crawler on a fixed ladder.',
          'Keep large backstock behind the wall.',
          'Test rides stay outside the public aisle.')
    finish('north','18 fixture envelopes    /    6.16 × 1.60 m each    •    schematic placement, clear of both lift reserves')

if __name__ == '__main__':
    station()
    north()


def theatre():
    start('03    /    LOOP','The theatre under the theatre','+5.4 m    /    WEST EXTENSION    •    NORTH ↑')
    # West 26 x 19 m, x -30..-4, z 46..65.
    X=lambda x:90+29*x
    Y=lambda z:742-29*z
    rooms = iter(ROOMS)
    def room(cap,sub,col):
        a,b,c,e=next(rooms)
        x,z,w,d=a+30,b-46,c-a,e-b
        rect(X(x),Y(z+d),29*w,29*d,'#331d2a',col,12,2)
        text(X(x+w/2),Y(z+d/2)+(-3 if sub else 6),cap,18,col,700,'middle')
        text(X(x+w/2),Y(z+d/2)+22,sub,16,paper,400,'middle')
    rect(90,191,754,551,'#211b2a','#a3877a',0,3)
    rect(90,191,754,551,'url(#g)')
    rect(90,155,754,36,'url(#crew)')
    text(467,179,'SCENIC SERVICE     /     LOCKED',16,paper,700,'middle',2)
    rect(90,Y(-2),754,116,'#15393b',mint)
    text(467,860,'←     QUIET LOOP     /     4 m CLEAR     →',20,mint,700,'middle',1)
    text(467,897,'z 40–44   •   Retain bay 39 south of the walk',17,paper,400,'middle')
    room('H3   •   TEETH','Mab + five',red)
    room('H4   /   Cabinet 13','Tessel faces Mab',pink)
    room('H5   /   Play yard','Window + drain',gold)
    room('H6   /   Bridge den','Two silhouettes',gold)
    room('H7   •   ICE','Rimejaw','#82dcff')
    room('H2   •   STUB','',pink)
    room('H8   •   BUD','',lime)
    room('PROP CELLAR','Closed to guests','#a3877a')
    def block(a,z,b,t,col):
        rect(X(a+30),Y(t-46),29*(b-a),29*(t-z),col)
    for a,b in remnants(-30,-4,DOORS):
        block(a,46,b,46.5,paper)
    for bounds in SCREENS:
        block(*bounds,paper)
    block(-24.7,44.33,-12.1,45.98,'#3c495e')
    block(-9.55,44.33,-4,45.98,'#3c495e')
    text(426,773,'MUSIC   /   12.6 m',17,paper,700,'middle')
    text(760,773,'ODD SQUAD',16,paper,700,'middle')
    path('M'+' '.join(f'{X(x+30)},{Y(z-46)}' for x,z in LOOP),gold,4,dash='6 7')
    for x,z,angle in [(-26.1,46,0),(-23.3,55,0),(-17,58.2,90),(-10.8,54,180),(-10.8,46,180)]:
        put(f'<g transform="translate({X(x+30)} {Y(z-46)})rotate({angle})">')
        path('M-7 6L0 -6L7 6',gold,4)
        put('</g>')
    text(113,778,'IN',18,gold,700)
    text(584,778,'OUT',18,gold,700)
    text(467,681,'LIGHT LOCK',17,faint,700,'middle',2)
    text(467,706,'2.2 m doors',16,faint,400,'middle')
    text(467,411,'3.2 m headroom',16,paper,400,'middle')
    text(910,192,'A theatre with a secret yard',34,paper,700)
    label(910,254,red,'H1 – H2     /     The ticket bites back',
          'Enter past two opaque returns. A tongue uncurls',
          'inside the ticket shutter. The bell stirs a heckler',
          'in the balcony. The public path stays quiet.')
    label(910,419,pink,'H3 – H4     /     Match the two seams',
          'Mab spins her tooth ring opposite Tessel. Six',
          'blister cards stay in view. Three paired windows',
          'rotate through 26 curios over repeat visits.')
    label(910,584,gold,'H5 – H6     /     Follow the missing ball',
          'Sillfang watches. Tanglegrin reaches down the',
          'slide. Goop Gasp and Tarbelly wait in the grate.',
          'Under the bridge a single shadow splits in two.')
    label(910,749,lime,'H7 – H8     /     Thaw the spore orchard',
          'The ice drips. A bud unzips into a molar. A little',
          'flame picks out the way back to the music. Keep',
          'all moving parts inside the display boundary.')
    finish('theatre','26 × 19 m gross theatre    /    opaque screens block direct views    •    check spill light in 3D')


if __name__ == '__main__':
    theatre()
