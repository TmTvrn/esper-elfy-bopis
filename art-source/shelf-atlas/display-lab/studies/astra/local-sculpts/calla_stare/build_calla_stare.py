"""G719. A cabinet archivist, frost quills and three wandering pupils."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'lank'))
from stitches import *

PAL={
 'face':('aad7dd',.28,.19,'frost'),'plume':('78b2bd',.23,.22,'frost'),
 'haze':('5b899e',.32,.24,'frost'),'tip':('ff8d7d',.25,.07,'gem'),
 'eye':('da5c4e',.23,.04,'eye'),'socket':('c0dfd9',.3,.12,'frost'),
 'scarlet':('a22c33',.25,.22,'gem'),'ash':('272432',.82,.0,'tweed'),
 'black':('211d2b',.81,.02,'velvet'),'charcoal':('39303c',.72,.01,'wool'),
 'shoe':('392e3a',.46,.04,'tweed'),'heel':('ac7b5a',.56,.14,'plain'),
 'book':('231b24',.5,.1,'wool'),'pages':('a0463a',.76,.02,'thread'),
 'edge':('654042',.67,.12,'plain'),'white':('fae9ca',.76,0,'wool'),
 'shadow':('251a2b',.71,0,'plain'),'glint':('fff4e6',.19,.11,'spark')
}
def pearlescent(ink,family,u,v,i,base,rough,metal):
    c,h,ao,r,m,e=finish(ink,family,u,v,i,base,rough,metal)
    a=tau*(u-.5)
    x,y=np.sin(a),np.sin(pi*(v-.5))
    if ink in ('plume','haze'):
        crest=cut(v*5.45-3.32)
        c=mix(c,'ff877b',crest*.91)
        spine=cut((np.cos(a*2)-.9)*13)
        c=mix(c,'defafa',.57*spine)
        h+=.21*spine
        e+=rgb('f65638')*crest[...,None]*.17
    if ink=='face':
        cloud=.38*ellipse(x+.39,y+.1,.22,.48)*cut(np.cos(a))
        c=mix(c,'e3fff5',cloud)
    if ink=='ash':
        sheen=np.sin(13*a+.52*np.sin(v*9))
        c*= (1+.094*sheen)[...,None]
        seam=np.exp(-((a+.265)/.027)**2)
        c=mix(c,'0d0d17',seam*.89)
        h-=.42*seam
        c=mix(c,'6a6170',.37*np.exp(-((a+.31)/.022)**2))
    if ink=='pages':
        k=2*pi*v*18
        c=mix(c,'f4ab77',.29*cut(np.sin(k)))
        h+=.054*np.sin(k)
    return c,h,ao,r,m,e
s=Studio(PAL,pearlescent,'calla_stare',5278,.407)
egg,sweep,body,ring=s.egg,s.sweep,s.body,s.ring
def bell(p,a,i):
    x,y,z=p
    fold=(cos(a*8)+.3*cos(a*13))*max(0,min(1,(i-5)/3))*5
    return x+fold*sin(a),y+max(0,i-6)*2.53*cos(a),z+fold*cos(a)
body([(314,105,1,0,0),(314,118,1,42,35),(316,141,1,56,50),
      (315,177,2,52,50),(310,213,1,44,40),(305,252,0,41,39),
      (302,306,0,60,53),(301,381,0,80,73),(302,404,0,82,77),
      (302,409,0,71,62),(302,399,0,0,0)],'ash',21,(391,402),.75,bell)
# Lapels and five oxblood fasteners.
sweep([(316,110,6,23),(317,115,8,25),(313,135,7,20)],'white',10,(112,83))
sweep([(315,113,-2,28),(315,126,-2,32),(314,143,0,32)],'black',11,(132,86))
sweep([(301,111,25,6),(302,130,36,5),(300,146,44,2)],'white',5)
for j,(x,y,z) in enumerate([(296,153,50),(291,175,49),(288,197,43),(285,220,35),(284,242,34)]):
    sweep([(x-5,y,z-3,4),(x+16,y+4,z-1,4)],'charcoal',5,(47,36))
    egg((x,y,z+4),(6.6,7.1,6.4),'scarlet',7,4,(63,46))
    egg((x-2,y-1,z+9),(1.85,1.85,1.65),'glint',4,3)
# Tapered trousers, ankle studs and split-toe dress shoes.
for side in (-1,1):
    x=319+side*35
    z=side*22
    sweep([(300+side*26,329,z*.66,25),(304+side*27,398,z*.75,23),
           (309+side*32,443,z*.92,20),(x,505,z,14),(x,528,z,12)],'black',9,(105,229))
    sweep([(x,510,z,16.4),(x,526,z,15.6),(x,542,z,15)],'shoe',8,(92,61))
    for a in (-1,1):egg((x+a*12,523,z+7),6.2,'scarlet',7,4,(49,39))
    dx=side*32-(19 if side==-1 else 14)
    toe=(x+dx,572,z+48)
    body([(x,515,z,0,0),(x,533,z,17,19),(x+dx*.14,553,z+5,22,24),
          (x+dx*.43,569,z+19,21+abs(dx)*.21,29),(x+dx*.49,580,z+19,18+abs(dx)*.24,27),
          (x+dx*.5,586,z+19,0,0)],'shoe',9,(104,105))
    for j in (-1,1):
        xx=x+dx+j*8
        p0=(x+dx*.43+j*7,562,z+15,11)
        sweep([p0,(xx-dx*.09,574,z+44,11),(xx,578,z+56,9),
               (xx+dx*.06,581,z+66,0)],'shoe',7,(72,58))
        body([(x+dx*.45+j*7,574,z+18,0,0),(x+dx*.72+j*8,582,z+34,abs(dx)*.38+10,30),
              (x+dx*.72+j*8,588,z+34,abs(dx)*.38+10,30),(x+dx*.72+j*8,589,z+34,0,0)],
              'heel',7,(52,34))
# Closed volume with a broad leather binding, red fore edge and two boards.
def codex(z,thick,ink,delta):
    X,Y=347,278
    rings=[]
    for v,w,d in [(-1,0,0),(-.96,.93,.72),(-.88,1,1),(.9,1,1),(.98,.94,.87),(1,0,0)]:
        y=v*(56+delta)
        a=33+delta
        rings.append([point((X,Y,z),w*a*x,y,d*thick*depth,-.285)
             for x,depth in ([(-1,-.77),(-.88,-1),(.88,-1),(1,-.77),(1,.77),(.88,1),(-.88,1),(-1,.77)] if w else [(0,0)])])
    s.skin(rings,ink,(123,142),.41)
codex(46,13,'pages',0)
for z in (31,61):codex(z,4,'book',2)
sweep([(299,234,48,7),(328,338,49,6)],'edge',6,(54,131))
sweep([(303,239,54,2),(329,332,54,2)],'heel',4)
# Pressed brass registration marks on the front cover.
for k in (-1,1):
    x=347+16*k
    y=277-5*k
    sweep([(x-5,y-17,65,1.6),(x-1,y-10,65,1.3),(x+6,y+12,65,1.7)],'heel',4)
ring((346,271,65),(9,15),1.8,'heel',10,4,(19,58),-.285)
# One hand holds the folio and the other carries three free eyes.
sweep([(354,145,0,23),(365,170,0,23),(380,215,10,17),(391,244,32,23),
       (379,275,61,24),(374,296,75,29)],'ash',10,(114,196))
sweep([(380,278,69,12),(366,303,82,11),(341,326,85,9)],'face',8,(70,120))
egg((337,324,84),(16,15,8),'face',8,4,tilt=.76)
for j in range(4):
    sweep([(330+j*6,319+j*2,86,4.3),(323+j*6,332+j*2,90,3.6),
           (322+j*6,337+j*2,87,0)],'plume',5,(24,55))
sweep([(330,318,81,5),(318,320,80,4.5),(310,330,79,0)],'face',5)
sweep([(281,145,-3,20),(268,161,-1,19),(258,195,-4,16),
       (251,224,13,24),(248,225,37,20),(240,217,55,24)],'ash',9,(111,176))
sweep([(242,224,43,12),(239,201,61,10),(231,180,68,8),
       (216,171,75,8)],'face',8,(82,114))
egg((213,171,73),(21,10,14),'face',8,5,tilt=.13)
for j in range(4):
    x=170+j*9
    sweep([(202+j*2,171,63+j*7,5),(187+j*4,167,63+j*7,4.5),
           (x+4,157-j%2*4,64+j*7,3.6),(x,153-j%2*4,64+j*7,0)],'face',5,(38,63))
sweep([(221,169,84,6),(210,163,93,4.8),(193,166,88,0)],'face',5)
# Capsule and floating quills. Relocate the neck eyes on the bottle-shaped throat.
sweep([(316,128,5,16),(314,100,10,16),(313,75,15,17)],'face',9,(99,97))
body([(309,13,9,0,0),(309,17,9,15,13),(309,28,10,28,27),(308,44,11,33,32),
      (306,67,15,28,33),(301,86,18,21,25),(300,100,18,12,16),
      (299,103,19,0,0)],'face',15,(315,232),.9)
for j in range(14):
    a=-1.13+j*.154
    dx=85*cos(a)
    dy=61*sin(a)
    tip=(323+dx,57+dy,.1+4*sin(j))
    root=(316+dx*.1,51+dy*.37,0)
    pp=[(*root,7.1,5.1),(*line(root,tip,.3),7.2,4.5),
        (root[0]+(tip[0]-root[0])*.74,root[1]+(tip[1]-root[1])*.74-7,-8-4*cos(j),5.6,3.8),
        (*line(root,tip,.945),3.1,2.2),(*tip,0)]
    sweep(pp,['haze','plume','plume'][j%3],6,(90,144),.75)
# Smooth coral watching beads. The three over the palm are separate by design.
for x,y,z,r in [(306,41,42,4.6),(319,44,41,6),(330,50,34,4.6),
                (307,56,45,6),(325,59,39,6),(315,71,46,5.9),
                (329,72,32,4.4),(319,83,37,5),(322,96,25,4.1),(315,108,26,3.9),
                (210,115,73,8.2),(193,133,68,7.5),(224,134,74,7.9)]:
    egg((x,y,z-1),(r,r*1.12,r),'eye',8,5,(103,70))
    if y<=83 or x<250:
        ring((x,y,z+r*.24),(r*.94,r*1.04),.162*r,'tip',10,3,(16,53))
sweep([(289,87,40,1.1),(296,90,42,1.4),(305,87,41,1.3)],'shadow',5)
publish(s,__file__,4)
