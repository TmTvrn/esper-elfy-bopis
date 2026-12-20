"""Two possible floor patterns over Study 02. Dimensions are in Station metres."""
from layout import GATES, remnants
from math import ceil, hypot
from itertools import pairwise
from plates import start, finish, text, label, rect, circle, path, put, north_fixtures, ink, mint, gold, paper, faint

# Both start at a proposed opening in the old wall. Both end under Sky Hall.
# The inlays guide the eye. The whole walk stays level and open.
WEST = [(-18.3,46), (-18.3,51.5), (-15.5,54.3), (-12.9,54.3),
        (-12.9,60.8), (-11.8,61.9), (-2.55,61.9), (-1.15,60.5), (-1.15,49)]


def curve(a, b, c):
    # A polyline approximation shared by the drawing and the clearance check.
    for i in range(1, 33):
        t = i/32
        yield tuple((1-t)**2*u + 2*(1-t)*t*v + t*t*w for u,v,w in zip(a,b,c))


EAST = [(18.3,46), (18.3,49),
        *curve((18.3,49), (18.3,52.6), (15.6,53.4)),
        *curve((15.6,53.4), (12.9,54.2), (12.9,56.4)), (12.9,59.7),
        *curve((12.9,59.7), (12.9,61.9), (10.7,61.9)), (3.85,61.9),
        *curve((3.85,61.9), (1.15,61.9), (1.15,59.2)), (1.15,49)]


def clearance():
    # Use the cart's circumscribed circle, as in express.mjs. Keep the outer
    # bypass untouched. People, queues, actual walls and scenery need a blockout.
    radius = hypot(.45, .76)
    obstacles = [(-30,65,30,70)]
    for sign in (-1,1):
        for _,_,a,z,b,h in north_fixtures(sign):
            obstacles.append((a,z,b,z+h))
        a,b = sorted((sign*14.5,sign*18.9))
        obstacles.append((a,56.4,b,60.4))  # table and its protected outer bypass
    for side, route in [('West',WEST), ('East',EAST)]:
        gap = float('inf')
        for (x,z),(u,v) in pairwise(route):
            length = hypot(u-x,v-z)
            steps = max(1,ceil(length/.05))
            for k in range(steps+1):
                px, pz = x+(u-x)*k/steps, z+(v-z)*k/steps
                # A point between samples is at most half a step from one of them.
                distance = min(hypot(max(a-px,0,px-b),max(c-pz,0,pz-d)) for a,c,b,d in obstacles)
                gap = min(gap, distance - length/(2*steps) - radius)
        assert gap > 0, (side, gap)
        print(f'{side} inlay · static clearance beyond cart radius ≥ {int(gap*100)} cm')
    assert 2*1.15 > 2*radius  # side-by-side returns only


def draw():
    start('05    /    SKY HALL', 'Two walks home to the water', 'STATION    /    FLOOR INLAY STUDY     •     NORTH ↑')
    def X(x): return 800 + 24*x
    def Y(z): return 202 + 24*(65-z)
    def box(a,z,b,t,color,edge='none'):
        rect(X(a),Y(t),24*(b-a),24*(t-z),color,edge,4,1.5)

    violet, cyan, rust = '#c8adff', '#88ccff', '#ffb55d'
    text(80,175,'WEST    /    RELAY WORKS',21,cyan,700,ls=1)
    text(800,175,'STAFF CORRIDOR BEYOND',16,faint,600,'middle',1)
    text(1520,175,'EAST    /    DRY CANYON',21,rust,700,'end',1)
    box(-30,46,30,65,'#112439','#425671')
    box(-30,46.5,30,51.5,'#163b43')
    box(-2.5,51.5,2.5,65,'#163b43')
    for z in (46,51.5,58,65):
        text(62,Y(z)+6,str(z),16,faint,500,'end')
    for sign,col,fill in [(-1,cyan,'#233f66'), (1,rust,'#623923')]:
        for i,name,a,z,b,h in north_fixtures(sign):
            box(a,z,b,z+h,fill,col)
            x,y=X((a+b)/2), Y(z+h/2)
            put(f'<g transform="translate({x} {y}) rotate({-90 if i==8 else 0})">')
            text(0,6,name,16,paper,600,'middle')
            put('</g>')
        a,b = sorted((sign*11.3,sign*18.9))
        box(a,56.4,b,60.4,'#133b42',mint)
        x,y = X(sign*15.8),Y(58)
        rect(x-31.2,y-31.2,62.4,62.4,mint,'none',6)
        text(x,y+7,'B' if sign<0 else 'C',21,ink,700,'middle')
        text(X(sign*18),y+6,'1.8',15,mint,600,'middle')
        text(X(sign*24),Y(60.9),'3 m behind the lift',17,faint,500,'middle')
        text(X(sign*24),Y(54.75),'4.1 m between rows',17,faint,500,'middle')
    # A flush stream below the public walk. The train follows this axis far above.
    path('M82 584H1518', '#0e2431',24)
    path('M82 578H1518 M82 590H1518', mint,1.6)
    for x in range(93,1500,72):
        path(f'M{x} 584q15 -6 30 0t30 0','#54c1c5',1.6)
    for sign,route,col in [(-1,WEST,cyan), (1,EAST,rust)]:
        stroke='M'+' '.join(f'{X(x):.2f},{Y(z):.2f}' for x,z in route)
        path(stroke,ink,15)
        path(stroke,col,10)
        if sign<0:
            path(stroke,ink,4)
        else:
            path(stroke,ink,3,dash='1 15')
        for px,pz,angle in [(sign*18.3,49,0),(sign*12.9,58.25,0),(sign*7,61.9,-90*sign),(sign*1.15,55.4,180)]:
            put(f'<g transform="translate({X(px)} {Y(pz)}) rotate({angle})">')
            path('M-9 6L0 -6L9 6',ink,9)
            path('M-9 6L0 -6L9 6',paper,4)
            put('</g>')
        circle(X(sign*1.15),Y(49),10,violet,ink,3)
    for a,b in remnants(-30,30,GATES):
        box(a,46,b,46.5,faint)
    for x,cap in [(-18.3,'S5    /    GARAGE'),(18.3,'S8    /    SKYWAY')]:
        text(X(x),697,cap,18,paper,700,'middle',1)
    text(X(-9),555,'5 m public crossing',18,paper,600,'middle')
    text(X(9),555,'5 m public crossing',18,paper,600,'middle')
    text(800,635,'SKY HALL ABOVE    /    WATER UNDER GLASS',17,mint,700,'middle',1)
    text(800,697,'RETURN TO THE SPRING VIA EITHER GATE',16,violet,700,'middle',1)
    path('M80 728H1520','#385063')
    label(80,777,cyan,'01    /    Follow the contacts',
          'Two traces turn at the robot elbow.',
          'Hear them click at the game table.',
          'Keep the demo off the through lane.')
    label(568,777,mint,'02    /    Meet beneath the train',
          'Walk back down the shared middle.',
          'The glass line is flush. Either gate',
          'leads south to the spring and tills.')
    label(1060,777,rust,'03    /    Bank under the skiff',
          'Tire marks widen into a smooth bend.',
          'Look past the ladder to the mesas.',
          'Leave the full height open above.')
    finish('crossing-walks','Inlays show direction only    /    lift bypasses 1.8 m    •    test the old wall openings, queues and sightlines in 3D')


if __name__ == '__main__':
    clearance()
    draw()
