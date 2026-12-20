"""Project train alignment and outdoor walk alternatives over Explore terrain."""
import json
import math
import subprocess
import tempfile
from pathlib import Path
from sky import section
from plates import HERE, put, text, rect, path, circle, start, finish, mint, paper, red, gold, blue, faint, ink, pink


def sample():
    with tempfile.TemporaryDirectory() as tmp:
        target = Path(tmp) / 'ride.json'
        subprocess.run(['node', HERE / 'train.mjs', target], check=True)
        return json.loads(target.read_text())


def draw(data):
    section(data)
    start('04    /    LANDSCAPE', 'A railway through the forest', 'HOVER TRAIN     /     TERRAIN STUDY    •    NORTH ↑')
    # 3.25 px per metre. The animated marker uses the same projection.
    X = lambda x: 448+3.25*x
    Y = lambda z: 534-3.25*z
    rect(61,153,774,762,'#103b38')
    put('<defs><clipPath id="grounds"><rect x="61" y="153" width="774" height="762" rx="9"/></clipPath></defs><g clip-path="url(#grounds)">')
    for i,row in enumerate(data['heights']):
        prev=None
        for j,h in enumerate(row+[None]):
            color=None if h is None else ['#12444a','#19473f','#255449','#33604c','#376a59','#406877','#565871','#735875','#926675','#be8878','#fccea1'][sum(h>=n for n in [-.3,.2,2,5,9,15,28,50,90,155])]
            if color!=prev:
                if prev:
                    rect(61.25+lo*6.5,153.75+6.5*i,(j-lo)*6.5+.35,6.85,prev)
                lo=j
                prev=color
    def points(coords):
        return 'M'+' '.join(f'{X(x):.1f},{Y(z):.1f}' for x,z,*_ in coords)
    for w,col in [(24,'#092d45'),(17,'#156287'),(3,'#67c2ec')]:
        path(points(data['stream']),col,w)
    for j in range(-100,111,20):
        path(f'M{X(j)} 153V915 M61 {Y(j)}H835','#749ba2',.7,dash='1 7')
    # Arrival, apron, parking, store and protected orbit.
    def footprint(a,b,c,d,color,stroke):
        rect(X(a),Y(d),3.25*(c-a),3.25*(d-b),color,stroke,3,1.4)
    footprint(-78,-31,-34,0,'#2a3e41','#a0b998')
    footprint(-30,-31,30,0,'#263647','#728b94')
    footprint(-52,0,-30,46,'#302e3d',faint)
    footprint(-30,0,30,70,'#171828','#fcdd99')
    footprint(-30,46,30,70,'#372e54','#fcdd99')
    footprint(-105,42,-60,63,'url(#crew)',faint)
    circle(X(34),Y(-68),58.5,'#211e38',gold,1.5)
    circle(X(34),Y(-68),31,'none','#857245',2)
    text(X(34),Y(-68)+6,'Skiffs',16,gold,700,'middle')
    text(X(0),Y(22),'STORE',18,paper,700,'middle',2)
    text(X(0),Y(15),'60 × 70',16,faint,400,'middle')
    text(X(-15),Y(-18),'Cars',15,faint,400,'middle')
    text(X(-56),Y(-16),'Garden',16,faint,400,'middle')
    text(X(-41),Y(21),'Crew',15,faint,400,'middle')
    text(X(-85),Y(55),'Freight',14,paper,600,'middle')
    for i,z in enumerate(range(-37,46,7)):
        circle(X(47+i%3*2),Y(z),19,'#4c4162','#736b8b',2)
    # Walk studies share the same coordinate system as the railway.
    for coords in [[(-24,-46),(-24,-37),(-10,-37),(-6,-31),(0,-31),(0,0)],
                   [(-9,96),(-33,86),(-43,79),(-12,77),(14,85),(-9,96)],
                   [(97,-27),(87,-18),(77,-14),(76,-4),(84,3),(95,-4),(97,-27)],
                   [(0,-98),(-18,-89),(-28,-72),(-17,-52),(-24,-46)]]:
        path(points(coords),ink,9)
        path(points(coords),pink,4)
    poly=points(data['route'])
    path(poly,'#061727',12)
    path(poly,mint,5)
    samples=[r for i,r in enumerate(data['route']) if i>0 and r[:3]!=data['route'][i-1][:3]]
    assert len(samples)==len(data['profile'])
    for (a,b),(_,h,y) in zip(zip(samples,samples[1:]),data['profile']):
        if h>y-1:
            path(points([a,b]),gold,6)
    for x,z in data['risk']:
        circle(X(x),Y(z),3.4,red,'none',0)
    # Fixed landings and hover direction.
    for i,p in enumerate(data['platforms']):
        x,z=p['x'],p['z']
        circle(X(x),Y(z),18,paper,ink,3)
        text(X(x),Y(z)+6,str(i+1),18,ink,700,'middle')
    for x,z,d in [(-89,-98,180),(-50,96,0),(65,-6,270),(97,-53,90),(-42,49,180),(25,-46,0)]:
        put(f'<g transform="translate({X(x)} {Y(z)}) rotate({d})">')
        path('M-6 -8L4 0L-6 8',paper,4)
        put('</g>')
    rect(76,165,215,40,ink,'none',4)
    text(88,192,'0',16,paper,600)
    path('M111 185h65 M111 179v12 M176 179v12',paper,2)
    text(187,192,'20 m',16,paper,600)
    rect(74,405,151,126,ink,'none',6)
    for i,(c,n) in enumerate([(mint,'Train'),(gold,'Terrain'),(red,'Cliff test'),(pink,'Walk')]):
        path(f'M87 {428+i*27}h28',c,4)
        text(123,434+i*27,n,16,paper,600)
    put('</g>')
    text(874,188,'Five stops   /   one circuit',35,paper,700)
    text(875,228,f'{data["total"]:.0f} m in plan    •    {data["clock"]:.0f} s with stops    •    {100*data["grade"]:.1f}% peak grade',19,mint,600)
    for i,(p,desc) in enumerate(zip(data['platforms'],[
        'A fern walk skirts the airship. Take the lift to board.',
        'The train crosses above the new arcade entrance.',
        'Look back over the glass roof before the long bore.',
        'Step into a spray garden beneath giant seed cups.',
        'The bridge frames five skiffs above a dark stream.'])):
        y=284+90*i
        text(875,y,f'{i+1}    {p["name"]}',24,gold,700)
        text(1538,y,f'+{p["y"]} m    /    {p["t"]:.0f} s',19,mint,500,'end')
        text(875,y+31,desc,19,paper)
    path('M875 714H1540','#375365')
    text(875,751,'The ground rises through the guideway.',23,gold,700)
    text(875,788,f'Allow about {data["cut"]:.0f} m of cut or tunnel on the terrain sample.',19,paper)
    text(875,817,f'Starfall adds {data["rockRun"]:.0f} m of possible overlap at two red portals.',19,paper)
    text(875,846,'Keep the west freight road open beneath a clear span.',19,paper)
    finish('rail','Arrival times from Luna    •    allow 6 s at each platform    /    single-train study')


if __name__ == '__main__':
    draw(sample())
