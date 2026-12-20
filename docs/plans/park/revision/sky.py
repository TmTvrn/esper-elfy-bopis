"""A section through the proposed east-west crossing, looking north."""
from plates import start, finish, rect, path, circle, text, label, ink, paper, faint, mint, gold, pink, red


def section(rail):
    sky=next(p for p in rail['platforms'] if p['name']=='Sky Hall')
    assert (sky['x'],sky['z'],sky['y'])==(0,49,10.8)
    assert round(sky['z']-2.1-46.5,2)==.4
    start('08    /    SKY HALL','Where the train appears','SECTION    /    LOOKING NORTH AT z 49')
    X=lambda x:800+24*x
    Y=lambda y:580-24*y
    rect(80,Y(16),1440,384,'#11263b','#344b62')
    rect(80,Y(16),1440,384,'url(#g)')
    rect(80,Y(8.6),624,76.8,'#392535')
    text(157,Y(7.2),'GRIN THEATRE    /    QUIET SIDE',18,pink,700,ls=1)
    path(f'M80 {Y(5.4)}H704',pink,7)
    path(f'M704 {Y(5.4)}V{Y(8.6)}',pink,3)
    path(f'M80 {Y(10.8)}H1520',mint,3)
    for i,col in enumerate([gold,pink,'#8acfff']):
        rect(584+146*i,Y(13.5),140,61,col,ink,25,3)
        for j in range(3):
            rect(598+146*i+39*j,Y(12.95),32,31,'#173651',paper,9,1.6)
    path('M1040 286H1145 M1051 276L1040 286L1051 296',mint,4)
    text(1170,292,'WESTBOUND',17,mint,700,ls=1)
    text(105,Y(11.6),'ATTIC    /    +10.8 m',20,mint,700)
    text(105,Y(9.3),'+8.6 m ceiling target',16,faint)
    text(104,Y(4.2),'LOOP    /    +5.4 m',17,pink,700)
    path('M80 580H1520',mint,4)
    for i in range(80,1519,60):
        path(f'M{i} 598q15 -8 30 0t30 0',mint,2)
    for x,caption in [(-18.3,'GARAGE'),(-4,'DECK ENDS'),(0,'STOP'),(18.3,'SKYWAY')]:
        text(X(x),634,caption,16,paper,700,'middle')
        text(X(x),661,f'x {x:g}',16,faint,500,'middle')
    for eye in (.95,1.65):
        hit=-18.3+18.3*(5.4-eye)/(10.8-eye)
        assert -30<hit<-4
        for x,tip,level,col in [(-18.3,hit,5.4,red),(18.3,0,10.8,gold)]:
            path(f'M{X(x)} {Y(eye)}L{X(tip)} {Y(level)}',col,3,dash='5 5' if eye<1 else 'none')
            circle(X(x),Y(eye),6,col,ink)
            circle(X(tip),Y(level),6,col,ink)
    text(800,190,'Three car silhouettes for scale only',16,faint,500,'middle')
    text(1239,472,'Open to the roof',19,gold,700)
    path('M80 695H1520','#385063')
    label(80,750,red,'01    /    Hear it first','At the west gate both eye lines','meet the Loop slab. Let a chime','travel under the gallery before','the cars come into view.')
    label(568,750,mint,'02    /    Keep the crossing','Centre the train and stream at z 49.','A 2.1 m half-width leaves 0.40 m','to the old wall. Boarding will need','its own opening and platform.')
    label(1060,750,gold,'03    /    Watch it pass','Both east sightlines clear the slab.','Check the skiff, canopy and bridge','structure against this view before','placing any scenery.')
    finish('sky','Eyes at 0.95 and 1.65 m    •    target at guideway centre    /    no platform or supports modelled')
