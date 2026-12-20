"""Check the proposed cuts against the earlier park proxy, in world metres."""
import json
import subprocess
from itertools import pairwise
from math import hypot
from layout import GARAGE, SKYWAY, GATES, DOORS, LOOP, TERRACE, SCREENS, ROOMS, remnants
from crossing import WEST, EAST
from plates import (HERE, start, finish, rect, path, circle, text, label, put,
                    mint, gold, faint, ink, paper, pink, red)

RADIUS = hypot(.45,.76)
CASE = (-22.97,19.10,-22.27,21.20)
FIN = (-22.96,19.90,-22.27,19.94)
VIEWS = [(-20.45,22),(-21.45,19.50)]
HOUSE = (-22.72,19.50)
VIEW_BAY = (-22.25,18.25,-21.05,21.1)
PASS = (-21.05,18.25,-19.45,22.45)


def bounds(s):
    return tuple(s[k] for k in ('minX','minZ','maxX','maxZ'))


def overlap(a,b):
    return all(a[i]<b[i+2]-1e-6 and b[i]<a[i+2]-1e-6 for i in (0,1))


def proxy(solids,y):
    # Check only the indicated 2.3 m guest band. Upper lintels are design targets.
    result=[]
    for s in solids:
        if s['maxY']<=y or s['minY']>=y+2.3:
            continue
        name=s['area']
        a,z,b,t=bounds(s)
        if name=='Rear' or (y==0 and z>44 and name in ('Ink Parade','Gloop Lab')):
            for l,r in remnants(a,b,DOORS if y else GATES):
                result.append((name,(l,z,r,t)))
        elif y and z>44 and name=='Windwonder':
            result.append(('Music',(a-2.4,z,b-2.4,t)))
        elif y and z>44 and name=='Cabinet 13 • Split Grins':
            continue  # Rehang the six cards inside H3.
        else:
            result.append((name,(a,z,b,t)))
    return result


def gap(p,q,box):
    # Exact shortest distance from a line segment to an axis-aligned rectangle.
    # Slab intersection first. For disjoint shapes a nearest pair includes
    # either a segment endpoint or a box corner.
    x,z=p
    dx,dz=q[0]-x,q[1]-z
    a,b,c,d=box
    lo,hi=0.,1.
    for v,w,l,r in [(x,dx,a,c),(z,dz,b,d)]:
        if w==0:
            if not l<=v<=r:
                break
        else:
            u,t=sorted(((l-v)/w,(r-v)/w))
            lo,hi=max(lo,u),min(hi,t)
    else:
        if lo<=hi:
            return 0.
    dist=min(hypot(max(a-i,0,i-c),max(b-j,0,j-d)) for i,j in (p,q))
    if dx or dz:
        for i,j in [(a,b),(a,d),(c,b),(c,d)]:
            k=max(0,min(1,((i-x)*dx+(j-z)*dz)/(dx*dx+dz*dz)))
            dist=min(dist,hypot(i-x-k*dx,j-z-k*dz))
    return dist


def clear(name,route,blocks):
    dist,near=min((gap(p,q,box),n) for p,q in pairwise(route) for n,box in blocks)
    print(f'{name} · {int((dist-RADIUS)*100)} cm beyond cart radius · {near}')
    assert dist>RADIUS, (name,near,dist)
    return dist-RADIUS


def villa(blocks):
    host,=[b for n,b in blocks if n=='Bubbleform']
    assert all(host[i]<=CASE[i]<=FIN[i]<FIN[i+2]<=CASE[i+2]<=host[i+2] for i in (0,1))
    for n,b in blocks:
        assert not overlap(VIEW_BAY,b) and not overlap(PASS,b),n
    # Sight to the front of the model. The rest of the east case is cleared.
    for p in VIEWS:
        assert all(gap(p,HOUSE,b)>0 for n,b in blocks if n!='Bubbleform')
    assert gap(VIEWS[1],HOUSE,FIN)>0
    assert gap(VIEWS[0],HOUSE,FIN)==0
    for eye in (.95,1.65):
        for z in (FIN[1],FIN[3]):
            t=(VIEWS[0][1]-z)/(VIEWS[0][1]-HOUSE[1])
            assert FIN[0]<VIEWS[0][0]+t*(HOUSE[0]-VIEWS[0][0])<FIN[2]
            assert .90<=eye+t*(.90-eye)<1.12<eye+t*(1.45-eye)
    print('Villa · base hidden, roof visible, then both visible at both eye heights')


def validate():
    solids=json.loads(subprocess.check_output(['node',str(HERE/'site.mjs')]))
    station,upper=proxy(solids,0),proxy(solids,5.4)
    assert sum(n=='Rear' for n,b in station)==3
    for name in ['Ink Parade','Gloop Lab']:
        assert sorted(round(c-a,2) for n,(a,z,c,t) in station if n==name and z>44)==[1.5,6.1]
    # Join the two inlay tests at z 46 and at their common return line.
    clear('P2 to P1', GARAGE+[(-18.3,49),(18.3,49)]+SKYWAY[::-1],station)
    for route in (WEST,EAST):
        clear('Inlay to old shell',route,station)
    assert not any(overlap(b,(-29.7,40,-4,44)) for n,b in upper)
    music,=[b for n,b in upper if n=='Music']
    assert not any(overlap(music,b) for n,b in upper if n!='Music')
    extra=[('screen',b) for b in SCREENS]+[('show',b) for b in ROOMS]
    extra.extend([('west edge',(-30,46.5,-29.885,65)),('east edge',(-4,46.5,-3.9,65))])
    for i,(n,b) in enumerate(extra):
        assert not any(overlap(b,r) for _,r in extra[:i]),(n,b)
        if not n.endswith('edge'):
            assert not any(overlap(b,r) for _,r in upper),(n,b)
    clear('Loop from terrace',TERRACE+[LOOP[0]],upper)
    clear('H1 to H8',LOOP,upper+extra)
    # A ray through the west door can bypass the first screen only to
    # the west (the spine closes its east end). Its x must decrease, so
    # the second screen or the side wall catches it. Mirror at the exit.
    w,e,left,right,spine1,spine2=SCREENS
    assert left[0]==-29.885 and left[2]>=w[0]<DOORS[0][0] and w[2]==spine1[0]
    assert right[2]==-4 and right[0]<=e[2]>DOORS[1][1] and e[0]==spine2[2]
    assert all(s[1]<=46.5 and s[3]>=53.1 for s in (spine1,spine2))
    assert all(0<eye<3.2 for eye in (.95,1.65))
    villa(station)
    return station


def gates(blocks):
    start('06    /    STATION', 'Turn before the old wall', 'GATE APPROACHES    /    NORTH ↑')
    X=lambda x:615+18*x
    Y=lambda z:176+18*(52-z)
    cyan='#89d3ff'
    def box(a,b,c,d,fill,edge='none'):
        rect(X(a),Y(d),18*(c-a),18*(d-b),fill,edge,0,1.2)
    box(-30,21,30,52,'#11263b','#71899c')
    box(-30,21,30,52,'url(#g)')
    box(-30,46.5,30,51.5,'#143e43')
    box(-4,51.5,4,52,'#143e43')
    box(-30,48.5,30,49.5,'#195966',mint)
    for z in [21,25,30,35,40,46,52]:
        text(65,Y(z)+5,str(z),15,faint,500,'end')
    for x in range(-30,31,10):
        text(X(x),161,str(x),15,faint,500,'middle')
    for name,(a,b,c,d) in blocks:
        if not overlap((a,b,c,d),(-30,21,30,52)):
            continue
        tone='#8d5165' if name in ('Ink Parade','Gloop Lab') and b>44 else '#354d65'
        box(max(a,-30),max(b,21),min(c,30),min(d,52),faint if name=='Rear' else tone,'#172735')
    for a,b in GATES:
        box(a,44.33,b,46.5,'#1d5351',mint)
        text(X((a+b)/2)+13,Y(45.25)+4,'5 m',14,paper,700)
    for x,name in [(-12.75,'INK'),(12.75,'GLOOP')]:
        text(X(x),Y(45.15)+5,name,15,paper,700,'middle')
    for x,z,n in [(-20.5,36.15,'13  KITS'),(14.65,37.1,'BRICKS'),(0,35.9,'STAGE')]:
        text(X(x),Y(z)+5,n,15,paper,700,'middle')
    put(f'<g transform="translate({X(21.5)} {Y(36)}) rotate(-90)">')
    text(0,4,'PLAYSETS',14,paper,700,'middle')
    put('</g>')
    for route,col in [(GARAGE,cyan),(SKYWAY,gold)]:
        x,z=route[0]
        x1=route[-1][0]
        line='M'+' '.join(f'{X(a)} {Y(b)}' for a,b in route+[(x1,49),(0,49)])
        path(line,ink,13)
        path(line,col,6)
        circle(X(x),Y(z),8,col,ink,3)
        circle(X(x1),Y(49),8,col,ink,3)
        text(X(x1),Y(50.45),'RELAY WORKS' if x<0 else 'DRY CANYON',16,col,700,'middle',1)
    text(X(-23.7),Y(33.7),'P2   /   GARAGE',17,cyan,700)
    text(X(24.6),Y(22.35),'P1   /   SKYWAY',17,gold,700,'end')
    text(X(0),Y(50.45),'GLASS STREAM    /    z 49',16,mint,700,'middle',1)
    circle(X(0),Y(49),8,mint,ink,3)
    text(1210,194,'Two cuts',32,paper,700)
    label(1210,248,mint,'Crossing',
          'Allow 0.5 m for the wall.',
          'Keep z 46.5–51.5 open.',
          'Turn at the water. There is',
          'no central door south.')
    label(1210,425,pink,'Old displays',
          'Reuse 6.1 m on the inside',
          'and 1.5 m at either end.',
          'Move the rollers to Print',
          'and the pump to Goo.')
    label(1210,602,faint,'Cart sweep',
          '0.90 × 1.52 m cart.',
          '36 cm beyond its bounding',
          'circle at P2. Test queues',
          'and turning speed next.')
    path('M75 758H1525','#385063')
    label(75,806,cyan,'01    /    Garage to the elbow','Keep left of Model Kits at P2.','Turn above the shelf at z 38.6.','Follow brass contacts to the gate.')
    label(566,806,mint,'02    /    Look up at the seam','Walk east past the gallery edge at','x −4. Here the train can come into','view above the water.')
    label(1070,806,gold,'03    /    Skiff to Skyway','Turn east before the bricks. Pass','outside Playsets. Follow the tread','south to the Tideworks portal.')
    finish('gates','Metres   /   grey = earlier plan    •    rose = cut-back display    •    lines = cart centres')


def reveal():
    start('07    /    GOO FALLS','A house behind a sliver of stone','S3    /    BUBBLEFORM EAST FACE')
    X=lambda x:75+145*(x+23.5)
    Y=lambda z:166+145*(22.6-z)
    def box(a,b,c,d,fill,edge):
        rect(X(a),Y(d),145*(c-a),145*(d-b),fill,edge,2,2)
    box(-23.5,18,-18.75,22.6,'#122a3b','#40576c')
    box(-23.5,18,-18.75,22.6,'url(#g)','none')
    box(-23.5,18.44,-22.27,21.86,'#394a61',faint)
    box(*CASE,'#662844',pink)
    box(*VIEW_BAY,'#3b2945','#a378be')
    box(*PASS,'#13433e',mint)
    box(-19.4,21.15,-18.85,22.45,'#48536e',faint)
    box(-23.5,22.2,-22.85,22.6,'#48536e',faint)
    box(-21.07,18,-19.19,18.18,'#48536e',faint)
    text(X(-19.12),Y(21.8),'P3',18,paper,700,'middle')
    text(X(-23.18),Y(22.32),'LEDGE',15,paper,700,'middle')
    for i,(x,z) in enumerate(VIEWS):
        col=[gold,mint][i]
        path(f'M{X(x)} {Y(z)} L{X(HOUSE[0])} {Y(HOUSE[1])}',col,4,dash='8 6')
        circle(X(x),Y(z),18,col,ink)
        text(X(x),Y(z)+7,str(i+1),20,ink,700,'middle')
    box(*FIN,gold,gold)
    circle(X(HOUSE[0]),Y(HOUSE[1]),21,pink,paper)
    path(f'M{X(-20.45)} {Y(21.75)}V{Y(20.15)}Q{X(-20.45)} {Y(19.5)} {X(-21.24)} {Y(19.5)}',paper,3)
    path(f'M{X(-21.16)} {Y(19.5)-9}l-12 9 12 9',paper,3)
    for x,z,v,col in [(-22.62,20.75,'CASE',pink),(-22.62,20.53,'0.70 m',paper),(-21.65,18.91,'VIEW',pink),(-21.65,18.69,'1.20 m',paper),(-20.25,18.91,'PASS',mint),(-20.25,18.69,'1.60 m',paper)]:
        text(X(x),Y(z),v,18,col,700,'middle')
    text(75,872,'PLAN    /    NORTH ↑',18,faint,700)
    text(75,907,'Follow the white turn. Keep the P3 frame and the well ledge clear.',18,paper)
    text(830,189,'01    /    Hide the base',29,gold,700)
    text(830,228,'Diagonal section from the approach to the shell',19,faint)
    length=hypot(VIEWS[0][0]-HOUSE[0],VIEWS[0][1]-HOUSE[1])
    scale=190
    right=845+scale*length
    level=lambda h:613-scale*h
    fin=845+scale*length*(22-FIN[1])/(22-HOUSE[1])
    path(f'M830 613H1520',faint)
    for eye,col in [(.95,mint),(1.65,gold)]:
        for target in (.90,1.45):
            path(f'M845 {level(eye)}L{right} {level(target)}',col,3,dash='5 6' if target==.90 else 'none')
        circle(845,level(eye),8,col)
        text(843,level(eye)-20,f'{eye:.2f} m',17,col,700)
    rect(fin-7,level(1.12),10,.22*scale,gold)
    rect(fin-7,level(.90),right-fin+23,.90*scale,'#602946',pink)
    path(f'M{right} {level(.90)}V{level(1.45)}',pink,6)
    text(right-9,level(1.45)-17,'Roof   1.45 m',17,pink,700,'end')
    text(1190,533,'1.12 m fin',19,gold,700,'end')
    path(f'M1200 527L{fin-6} {level(1.06)}',gold,2)
    text(1190,569,'0.90 m table',18,paper,600,'end')
    label(830,687,mint,'02    /    Turn toward the villa',
          'Turn at the case to reveal the tabletop. Put the red sofa',
          'beside the shell and paint the distant lagoon on the backing.',
          'Keep the 2.10 m display inside the case. Rehang its east stock.')
    text(830,852,'Both eyes see the roof first. Dashed rays hit the fin.',19,paper,600)
    text(830,886,'Test the full model, hands and shelf lighting next.',19,faint)
    finish('villa','Two eye heights    /    fixed target points    •    no garden footprint added')


if __name__=='__main__':
    gates(validate())
    reveal()
