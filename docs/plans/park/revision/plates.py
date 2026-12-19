"""Draw the review plates in plan coordinates. Only the north fixture rectangles are fit-tested."""
from pathlib import Path
from html import escape
import math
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
    for z in (0,10,20,30,40,46,51,65,70):
        text(97,Y(z)+5,str(z),15,faint,400,'end')
        path(f'M104 {Y(z)}h10',faint)
    rect(114,146,660,55,'url(#crew)')
    text(444,180,'5 m    /    SEALED REPLENISHMENT WALK',17,paper,700,'middle',1)
    box(-29.6,51,-2.5,65,'#243996',blue,'')
    box(2.5,51,29.6,65,'#903e20',gold,'')
    for x,l in [(-16,'G1   RELAY WORKS'),(16,'R   DRY CANYON')]:
        text(X(x),Y(61.7),l,20,paper,700,'middle')
        text(X(x),Y(52.6),'Robots   +   games' if x<0 else 'Cycles    /    4×4    /    Hover',17,paper,400,'middle')
    path('M114 410H774',gold,2,dash='5 6')
    text(444,389,'5 m    /    CROSS WALK    •    OLD WALL BELOW',16,gold,700,'middle',1)
    box(-29.6,33,-4.3,45.4,'#623d29','#e0a463','S5   Rock garage')
    box(2.4,33,11,45.4,'#813873',pink,'S2')
    box(13,33,29.6,45.4,'#476076','#c8ebff','S8   Skyway')
    box(-29.6,17.6,-18.5,31.1,'#314826',lime,'')
    box(-29.6,5.4,-20.2,16.1,'#415943','#e2d172','')
    box(19,12.7,29.6,29.6,'#135675','#77dffe','')
    for x,z,cap,col in [(-24,27,'S3  GOO',lime),(-24,25,'FALLS',lime),(-25,11,'S6',gold),(-25,9,'Tumble',gold),(24,23,'S7',mint),(24,21,'Tideworks',mint),(6.7,37,'Print',pink)]:
        text(X(x),Y(z),cap,16,col,700,'middle')
    box(-18,0.7,-11.6,6.8,'#304738','#8fd798','Cozy')
    box(-10.6,0.7,-4.3,10.4,'#914836',gold,'S1')
    box(12.6,.7,18.3,5.5,'#205166',mint,'Pond')
    box(5.3,5.8,9.5,9.2,'#473867','#b1a5eb','Lift')
    for x in [-18.3,18.3]:
        path(f'M{X(x)} 399V540L{X(x*.72)} 632V786',mint,2,dash='4 8')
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
    text(845,893,'A–D   /   CART LIFTS       •       DASHED   /   MAIN WALKS',16,mint,700,ls=1)
    finish('station','District diagram   /   z in metres   •   see 02 for fixture footprints')

# Rectangles are x min/max and z min/max in metres. Rows can be mirrored across x = 0.
def north():
    start('02    /    NORTH WING','Two ends of the same controller','1 GRID SQUARE   /   1 m       •       NORTH ↑')
    X=lambda x:800+24*x
    Y=lambda z:177+24*(70-z)
    def box(a,b,c,d,color,stroke,r=0):
        rect(X(a),Y(d),(c-a)*24,(d-b)*24,color,stroke,r,1.7)
    box(-30,46,30,70,'#172a3e',faint)
    box(-30,65,30,70,'url(#crew)',faint)
    box(-30,46,30,51,'#214344','none')
    box(-2.5,51,2.5,65,'#214344','none')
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
    for z in [70,65,58,51,46]:
        text(63,Y(z)+6,str(z),16,faint,500,'end')
    text(800,226,'STAFF    /    5 m SEALED CORRIDOR    •    REAR ACCESS TO BOTH WALLS',21,paper,700,'middle',1)
    text(800,264,'West feed from freight lift via an enclosed link outside the public shell   •   no pallet turns in guest aisles',18,faint,400,'middle')
    # Preserve two direct 4.6 m cross aisles. Each fixture face is 6.16 × 1.6 m.
    blocks = [(3.6,63.4),(10.1,63.4),(16.6,63.4),(23.1,63.4),
              (3.3,57.2),(20.45,57.2),(3.3,51),(20.45,51),(28.4,54)]
    sets = [
        ['12  •  Tech','09  •  Decks','10  •  Games','24  •  Studio','44  •  Table','05  •  Mechs','11  •  Pocket','34  •  Pixels','33  •  Bits'],
        ['R1  •  Trail','R1  •  Cycles','R2  •  Ladder','25  •  4×4','R1  •  Odd','R2  •  Trucks','R3  •  Boards','R3  •  Skiffs','R3  •  Pods']]
    for sign,names in zip([-1,1],sets):
        regions=[]
        for i,((x,z),cap) in enumerate(zip(blocks,names)):
            w,h=(6.16,1.6) if i!=8 else (1.6,6.16)
            a,b=sorted((sign*x,sign*(x+w)))
            regions.append((a,z,b,z+h))
            col=('#283e96',blue) if sign<0 else ([('#7a4728',gold),('#8c361e','#ff945a'),('#155265',mint)][int(cap[1])-1] if i!=3 else ('#8c361e','#ff945a'))
            box(a,z,b,z+h,*col,6)
            mx,my=X((a+b)/2),Y(z+h/2)
            if i==8:put(f'<g transform="rotate(-90 {mx} {my})">')
            text(mx,my+6,cap,16,paper,700,'middle')
            if i==8:put('</g>')
        a,b=sorted((sign*11.3,sign*18.9))
        regions.append((a,56.4,b,60.4))
        regions.append((-2.5,51,2.5,65))
        for (x1,z1,x2,z2),(x3,z3,x4,z4) in combinations(regions,2):
            assert x2<=x3 or x4<=x1 or z2<=z3 or z4<=z1
        assert all(-30<=a<c<=30 and 51<=b<d<=65 for a,b,c,d in regions)
        box(a,56.4,b,60.4,'#143f48',mint,4)
        px=X(sign*15.8)
        rect(px-31.2,Y(58)-31.2,62.4,62.4,mint,'none',7)
        text(px,Y(58)+9,'B' if sign<0 else 'C',25,ink,700,'middle')
        text(X(sign*12.9),Y(58.25),'3.2',17,mint,700,'middle')
        text(X(sign*18),Y(58.25),'1.8',16,mint,700,'middle')
        text(X(sign*15.8),Y(61.7),'←    4.6 m    /    REAR WALK    →',16,faint,600,'middle',1)
        text(X(sign*15.8),Y(54.55),'←    4.6 m    /    FRONT WALK    →',16,faint,600,'middle',1)
        text(X(sign*15.8),Y(48.8),'G1     /     RELAY WORKS' if sign<0 else 'R1 – R3     /     DRY CANYON',22,paper,700,'middle',1)
        text(X(sign*15.8),Y(47.5),'↑    Enter under the elbow' if sign<0 else '↑    Enter under the skiff',18,mint,500,'middle')
    text(800,Y(58),'5 m',22,mint,700,'middle')
    text(800,Y(48),'↔   5 m',22,paper,700,'middle')
    for x,y in [(80,338),(80,641),(80,753)]:
        path(f'M{x} {y}H1520',faint,1,dash='3 6')
    label(77,809,blue,'West    /    Nine families',
          'Robot kits face the table game across B.',
          'Table demos share an edge. Keep the',
          'electronics wall clear of game queues.')
    label(564,809,mint,'B + C    /    Two ways past',
          'Each lift has a 3.2 m inner through lane',
          'and a 1.8 m outer bypass. Reserve the',
          'full 7.6 × 4 m approach on both sides.')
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
    def room(x,z,w,d,cap,sub,col):
        rect(X(x),Y(z+d),29*w,29*d,'#331d2a',col,12,2)
        text(X(x+w/2),Y(z+d/2)+(-3 if sub else 6),cap,18,col,700,'middle')
        text(X(x+w/2),Y(z+d/2)+22,sub,16,paper,400,'middle')
    rect(90,191,754,551,'#211b2a','#a3877a',0,3)
    rect(90,191,754,551,'url(#g)')
    rect(90,155,754,36,'url(#crew)')
    text(467,179,'SCENIC SERVICE     /     LOCKED',16,paper,700,'middle',2)
    rect(90,742,754,145,'#15393b',mint)
    text(467,831,'←     QUIET LOOP     /     5 m CLEAR     →',20,mint,700,'middle',1)
    text(467,862,'Music   •   Vinyl windows   •   Lift connection',17,paper,400,'middle')
    room(.25,8.95,4.75,4.35,'H3   •   TEETH','Mab + five',red)
    room(.25,14,7.7,4.7,'H4   /   Cabinet 13','Tessel faces Mab',pink)
    room(8.4,15,9.25,3.7,'H5   /   Play yard','Window + drain',gold)
    room(18,14,7.7,4.7,'H6   /   Bridge den','Two silhouettes',gold)
    room(21,8.95,4.7,4.35,'H7   •   ICE','Rimejaw','#82dcff')
    room(.25,7.6,4.75,1.15,'H2   •   STUB','',pink)
    room(21,7.6,4.7,1.15,'H8   •   BUD','',lime)
    room(9.3,6,7.4,3.5,'PROP CELLAR','Closed to guests','#a3877a')
    for x in [0,17]:
        path(f'M{X(x)} 742h116 M{X(x+8.6)} 742h12',paper,9)
    path('M340 625H190 M595 625H744',paper,9)
    path('M340 625V486 M595 625V486 M340 742H595',paper,9)
    path('M265 797 V685 H140 V582 H284 V403 Q284 363 324 363 H611 Q650 363 650 404 V582 H792 V685 H670 V797',gold,3,dash='6 7')
    for x,y in [(265,757),(284,440),(465,363),(650,452),(670,787)]:
        d='M-7 6L0 -6L7 6'
        angle=0 if x<420 else 90 if x<490 else 180
        put(f'<g transform="translate({x} {y})rotate({angle})">')
        path(d,gold,4)
        put('</g>')
    text(122,780,'H1   /   IN',18,gold,700)
    text(711,780,'OUT',18,gold,700)
    text(467,681,'LIGHT LOCK',17,faint,700,'middle',2)
    text(467,706,'Test both views',16,faint,400,'middle')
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
    finish('theatre','26 × 19 m gross theatre    /    entrance and sight baffles require a two-height test')


if __name__ == '__main__':
    theatre()
