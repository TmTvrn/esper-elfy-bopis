"""Gallery 711 — Granny Tatter. Openwork, floss, lens glaze. Python + NumPy."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'matron_clutch'))
from cabinet import Studio, rgb, mix, cut, ellipse, point
from math import tau, sin, cos, pi
import numpy as np

PALETTE={
  'skin':('c08462',.63,.01,'lines'),'joint':('e6a879',.58,.02,'lines'),
  'socket':('c07954',.56,.03,'lines'),'lobe':('cb7057',.45,.015,'lines'),
  'lip':('cb5460',.44,.06,'pink'),'berry':('60233b',.41,0,'plain'),
  'grin':('401324',.76,0,'plain'),'lens':('b38cca',.19,.13,'lens'),
  'pupil':('36163a',.28,.03,'pupil'),'gleam':('ffefe6',.19,.12,'gleam'),
  'floss':('e0cdb8',.79,.015,'floss'),'snow':('ffedda',.76,0,'floss'),
  'needle':('f7cf8c',.39,.29,'bone'),'thread':('decabc',.65,.23,'yarn'),
  'iron':('e6d5ca',.38,.47,'bone'),'patch':('b57952',.81,0,'wool'),
  'cardigan':('a83b48',.81,0,'quilt'),'bind':('7f3039',.71,.02,'wool'),
  'mustard':('d59a3b',.83,.05,'shawl'),'saffron':('eba045',.69,.05,'yarn'),
  'frog':('f6b858',.48,.15,'yarn'),'moss':('72703b',.82,0,'rib'),
  'skirt':('674033',.88,0,'wool'),'shoes':('724330',.79,.02,'wool'),
  'knit':('a58b79',.79,.02,'yarn'),'fray':('c4ac98',.76,.04,'yarn')
}

def pigment(ink,family,u,v,i,color,rough,metal):
    rng=np.random.default_rng(7110+i)
    grain=rng.standard_normal(u.shape)
    a=(u-.5)*tau
    x=np.sin(a)
    y=np.sin(pi*(v-.5))
    b=np.cos(a)
    j=tau*v
    ripple=np.cos(9*a+1.7*np.sin(3*j)+sin(i))*np.sin(5*j+.8*np.cos(6*a))
    shade=1.01+.042*ripple-.076*x-.17*v**3+.028*grain
    paint=shade[:,:,None]*color
    relief=.012*grain
    emission=np.zeros_like(paint)
    ao=.987-.16*v**3
    def dye(value,alpha):
        nonlocal paint
        paint=mix(paint,value,alpha)
    if family=='lens':
        # Smoky lavender starburst inside a spherical, rose-periwinkle lens.
        px=x*np.cos((v-.5)*pi)
        py=y
        f=cut(b*np.cos((v-.5)*pi))
        phase=np.arctan2(py,px)
        r=np.hypot(px,py)
        iris=np.cos(36*phase+np.sin(54*phase)+5*r)
        hemi=cut(2*(v-.22)+.35*px)
        paint=mix('624078','e7a598',hemi)
        dye('9570c3',cut(1.36-r)*.8)
        dye('533269',ellipse(0,r-.86,1,.09)*.7)
        dye('602d62',.38*cut(1.25-r*1.7)+.17*cut(iris)*f)
        dye('ffdae6',.37*ellipse(0,r-.68,1,.038))
        caustic=ellipse(px-.16,py-.53,.56,.21)*f
        dye('ffd199',caustic*.9)
        gleam=ellipse(px+.32,y+.53,.20,.115)+.85*ellipse(px+.57,y+.29,.055,.08)
        dye('fff8f4',cut(gleam*1.6))
        emission=paint*(.23+.45*caustic+.68*gleam)[:,:,None]
        relief=.023*iris*f
    elif family in ('wool','yarn','quilt','shawl','rib'):
        warp=np.sin(24*a+.4*np.sin(3*j)+i*.2)
        thread=np.sin(29*j+2*np.sin(32*a))
        fibre=.27*grain+.42*warp+.31*thread
        relief=.12*fibre
        dye('562131',.17*(1-fibre))
        dye('ffe1ab',cut(fibre)*.19)
        if family=='rib':
            ridge=np.cos(14*a+np.sin(2*j))
            dye('292720',.31*(1-ridge))
            relief+=.53*ridge+.3*np.sin(4*j+np.sin(3*a))
        elif family=='wool':
            hem=ellipse(0,v-.826,1,.017)
            stitch=hem*cut(2*np.cos(28*a))
            dye('42162a',.47*hem)
            dye('ffd28e',.93*stitch)
            relief+=.14*stitch
        elif family=='yarn':
            cord=np.cos(4*a-5*j+.65*np.sin(2*a))
            dye('fff1da',.22*cut(cord))
            dye('4d2030',.27*cut(-cord))
            relief+=.21*cord
        elif family=='quilt':
            scale=16 if i==0 else 11
            s=scale*(u-.5)+.07*np.cos(5*j)
            t=4*v+.06*np.sin(3*a)
            tile=np.abs(np.sin(pi*(s+t))*np.cos(pi*(s-t)))
            seam=cut(1.17-7*tile)
            dye('421732',cut((1-tile)*.76))
            dye('e16a5c',.31*cut(tile*2))
            dye('ffbe7f',.63*seam*cut(.45+np.sin(160*a)))
            ao-=seam*.23
            relief+=1.36*tile**.7
        else:
            grid=np.maximum(np.cos(14*a+np.sin(3*j)),np.sin(9*j+.83*np.cos(4*a)))
            dye('552416',cut(.5-grid)*.86)
            dye('ffd682',.45*cut(grid))
            relief+=.64*grid
            ao-=.13*cut(.65-grid)
    elif family=='floss':
        tangle=np.sin(7*a+3*j+.52*np.cos(12*a))
        whorl=np.cos(14*a+2.4*np.sin(2*j)+1.95*tangle)
        dye('60423c',.12*(1-tangle)+.13*(1-whorl))
        dye('fff9e8',cut(.43*whorl+.22*grain+.22*tangle))
        relief+=.20*whorl+.063*grain
    elif family=='lines':
        wrinkles=np.sin(14*j+.84*np.sin(5*a)+.51*np.cos(22*a))
        stain=np.cos(3*a+2*np.sin(3*j))*np.sin(4*j+.76*np.cos(4*a))
        dye('621d29',.27*cut(-wrinkles)+.31*cut(stain))
        dye('ffdfa3',cut(.17*ripple+.19*wrinkles+.1*grain))
        relief+=.15*wrinkles+.025*grain
    elif family=='bone':
        dye('fff1db',.66*ellipse(0,x+.28,1,.29))
        dye('8f5934',.34*cut(1-x))
    elif family=='gleam':
        emission=paint*.96
    elif family=='pink':
        emission=paint*.23
    return paint,relief,ao,rough,metal,emission

class Granny(Studio):
    def skin(self,rings,*args,**kwargs):
        super().skin([[(x*.88,y,z) for x,y,z in row] for row in rings],*args,**kwargs)

s=Granny(PALETTE,pigment,'granny_tatter',5959,.475,depth=.85)
egg,sweep,ring,body=s.egg,s.sweep,s.ring,s.body

# Humped shoulders fill the tilted red jacket. The tail ends hang over a
# scalloped underskirt. Fold accents are placed at the two creases of the lap.
def hem(p,a,i):
    x,y,z=p
    flutter=sin(8*a+i*.18)
    return x+6*flutter*sin(a),y+max(i-3,0)*(6*flutter-4*cos(5*a)),z+5*flutter*cos(a)
body([(402,117,-28,0,0),(404,137,-28,89,66),(389,192,-21,129,87),
      (362,274,0,156,102),(365,335,4,173,109),(374,394,-4,193,111),
      (372,421,-9,161,95),(372,412,-12,0,0)],'cardigan',18,(345,284),.83,hem)
body([(353,303,-12,0,0),(357,321,5,140,103),(357,387,16,161,119),
      (355,444,0,166,135),(360,494,-18,157,128),(362,523,-27,143,114),
      (363,532,-27,137,91),(361,537,-33,0,0)],'skirt',18,(284,161),.72,hem)
# Net mantle saddled over the hunched shoulder, weighted fringe on the far edge.
sweep([(394,119,-86,51,42),(454,116,-72,69,61),(495,159,-53,75,76),
       (523,236,-51,57,83),(546,314,-36,47,68),
       (555,390,-36,27,53),(553,427,-23,9,44)],'mustard',12,(295,264),.76)
for j in range(8):
    x=540+27*sin(j*.47)
    z=-68+j*13
    y=383-9*cos(2*j)
    sweep([(x-3,y-9,z+2,4),(x+10,y+27,z+2,3),(x+12,y+56+13*cos(j),z+3,0)],'saffron',3,(17,56))
# Warm cloth tabs held by three knotted frogs.
for j in range(3):
    x,y,z=449+5*j,207+34*j,56+12*j
    sweep([(x-15,y+2,z-13,5),(x-9,y+3,z+10,6),(x+12,y-3,z+11,5),
           (x+21,y-3,z-9,5)],'frog',5,(23,54))
    egg((x+6,y,z+12),(7,7,6),'frog',6,3,(27,19))
# The two projecting knees and patched felt are visible under the knitting.
for side in (-1,1):
    x=331+side*74
    dx=-18 if side==-1 else 6
    dy=-9 if side==-1 else 10
    sweep([(x+12,344,33,46,48),(x+8,364,78,61,59),(x+2,389,95,60,63),
           (x,435+dy,105,55,58),(x-7,455+dy,104,50,52)],'skirt',10,(161,129))
    if side==-1:
        egg((x-11,401+dy,154),(26,29,8),'patch',7,4,(95,58),-.24)
    for j in (-1,0,1):
        sweep([(x+j*23-4,433+dy,151-2*abs(j),2.3),
               (x+j*23-5,466+dy+5*cos(j*3),159-3*abs(j),0)],'fray',3,(12,14))
    sweep([(x,441+dy,111,30),(x+dx*.3,467+dy,115,27),(x+dx*.6,477+dy,115,32),
           (x+dx*.8,489+dy,118,26),(x+dx,501+dy,119,31),
           (x+dx,516+dy,119,20)],'moss',10,(154,106))
    sweep([(x+dx,506+dy,120,17),(x+dx-6,541+dy,130,12),
           (x+dx-12,562+dy,143,18)],'joint',6,(45,60))
    egg((x+dx-17,555+dy,148),(32,31,44),'shoes',9,5,(107,73),.46)
    egg((x+dx-25,549+dy,180),(21,18,18),'snow',7,4,(65,48),.19)

# Thick, turned sleeves. The cuff rims are intentionally larger than her wrists.
for side in (-1,1):
    sx=240 if side==-1 else 481
    sy=311 if side==-1 else 297
    sweep([(sx-side*18,199,3,40),(sx+side*19,243,17,44),
           (sx+side*43,294,45,44),(sx+side*44,sy+9,79,40),
           (sx+side*26,sy+25,95,39),(sx+side*20,sy+24,108,30)],
          'cardigan',9,(171,145),.78)
    sweep([(sx+side*38,sy+21,95,37),(sx+side*24,sy+21,102,40),
           (sx+side*14,sy+22,109,36)],'bind',8,(131,47),.75)
    sweep([(sx+side*38,sy+24,102,15),(sx+side*13,sy+23,124,11),
           (sx-side*8,sy+15,137,8),(sx-side*15,sy-5,144,10)],'joint',6,(55,111))
# The face, lilac lens domes and hair follow a common roll around the tilted brow.
origin=(321,166,69)
roll=-.403
def head(x,y,z):
    return point(origin,x,y,z,roll)
egg(head(-35,-39,-50),(154,103,89),'floss',13,6,(196,136),roll)
egg(origin,(119,93,94),'skin',15,7,(250,191),roll)
# Catch an unruly mass of cream curls with five pin-headed bone needles.
for i,(dx,dy,dz,r) in enumerate([(-141,-61,-40,39),(-120,-93,-26,38),(-91,-112,-18,35),
  (-56,-125,-35,36),(-16,-119,-34,37),(30,-101,-34,39),(74,-81,-24,33),
  (-147,-25,-10,39),(-144,8,-11,34),(-124,39,-5,35),(-115,-46,26,30),
  (-84,-63,32,31),(-46,-83,31,30),(-6,-88,32,23),(37,-85,10,27)]):
    egg(head(dx,dy,dz),(r,1.11*r,.97*r),'snow' if i%3==0 else 'floss',7,4,(78,54),i*.8)
for j,(x,y,dx,dy,z) in enumerate([(180,147,95,117,37),(192,104,128,43,28),
                                   (268,88,231,2,36),(314,90,345,8,27),
                                   (343,106,390,44,43)]):
    sweep([(x,y,z,4.3),(dx,dy,z+18,2.75)],'needle',4,(23,59))
    egg((dx,dy,z+18),(11,8,8),'needle',6,3,(41,25),.34*j)
# Pulled creases and soft rings hug each crystalline eye. Relief pupils have
# four sides and remain legible if the glints are lost at a distance.
for side in (-1,1):
    x=side*59
    y=-14
    egg(head(x,y,66),(57,57,36),'socket',11,5,(147,95),roll)
    ring(head(x,y,83),(51,47),6,'joint',13,4,(52,172),roll)
    egg(head(x,y,82),(48,46,31),'lens',14,7,(212,126),roll)
    q=head(x-3,y-2,112)
    sweep([(*point(q,0,0,-3),9.8),(*point(q,0,0,1),9.6)],'pupil',4,(24,26),0,False,.49)
    egg(head(x-17,y-20,108),(6.4,4,3.5),'gleam',6,3,(21,16),roll)
    egg(head(x-7,y-26,106),2.8,'gleam',4,3,(12,12))
    sweep([(*head(x-50,-28,75),0),(*head(x-33,-54,73),6),(*head(x,-68,69),7.5),
           (*head(x+32,-57,71),5),(*head(x+46,-39,76),0)],'skin',5,(46,116))
# A single peg tooth seen around the nose and its drooping pink-tipped lobe.
egg(head(0,45,78),(46,14,13),'grin',10,4,(100,49),roll)
sweep([(*head(-47,36,74),0),(*head(-26,54,82),6.5),(*head(1,58,79),8),
       (*head(31,54,80),6.5),(*head(50,31,70),0)],'socket',6,(33,101))
sweep([(*head(-24,34,88),6),(*head(-23,46,89),5)],'needle',4,(26,26),.3)
sweep([(*head(0,-27,82),7),(*head(0,4,95),12),(*head(3,22,114),15),
       (*head(4,39,125),10),(*head(1,42,124),0)],'lobe',7,(80,87))
sweep([(*head(1,29,88),8),(*head(6,45,102),13),(*head(8,65,112),12),
       (*head(5,85,118),9.5),(*head(0,96,117),7)],'lobe',7,(60,102))
egg(head(0,96,117),(10,11,9),'lip',7,4,(43,36),roll)
for x in (-32,-27):
    sweep([(*head(x,52,62),2.3),(*head(x-3,75,84),1.2),(*head(x-9,84,81),0)],'snow',3,(13,26))

# Long angular digits, crossed knitting pins and a five-ended thread stretching
# out of frame in the portrait, brought fully inside the sculpt's bounds here.
for side in (-1,1):
    root=(255,310,141) if side==-1 else (464,296,142)
    for j in range(3):
        dx=1 if side==-1 else -1
        x,y,z=root
        sweep([(*root,9),(x+dx*15,y-22+14*j,z+8,7.6),
               (x+dx*(39-4*j),y-30+14*j,z+15,5.4),
               (x+dx*69,y-10+14*j,z+24,4.2),
               (350-12*side,328+j*8,169+j*2,2.3)],'joint',5,(48,106))
sweep([(282,301,155,3),(333,335,165,2.9),(393,366,174,1)],'iron',4,(15,112))
sweep([(427,296,157,3),(362,331,167,2.9),(288,363,180,1)],'iron',4,(15,112))
sweep([(368,325,168,2.8),(231,356,160,2.45),(123,389,161,3.6)],'thread',4,(19,172))
for i in range(5):
    sweep([(124,388,161,2.74),(90-i*4,393+14*i,162+i,2.9),
           (50+i*6,393+22*i,156+i,2.4),(26+11*i,402+19*i,152+i,2),
           (18+12*i,414+18*i,151+i,0)],'thread',4,(21,71))
# Open lace, with actual gaps that show the skirt and legs through the work.
def stitch(j,i):
    t=i/10
    return (312+22*j-54*t+4*sin(j*2+i*1.7),335+28*i+4*sin(i+j*.8),170+21*t+6*sin(i*.75))
for j in range(4):
    sweep([(*stitch(j,i),6.8 if j in (0,3) else 5.5) for i in range(11)],'knit',4,(35,179))
for i in range(11):
    sweep([(*stitch(j,i),6+sin(i+j)) for j in range(4)],'fray' if i%4==0 else 'knit',4,(32,97))
for j,i in [(0,0),(0,4),(1,3),(2,1),(2,5),(0,8),(2,8),(0,9)]:
    sweep([(*stitch(j,i),4),(*stitch(j+1,i+1),4.4)],'fray',3,(17,34))
if __name__=='__main__':
    s.export(Path(__file__).parent)
