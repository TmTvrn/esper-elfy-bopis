"""Gallery 705 — Dame Pitch, gold coins and running pitch. Python + NumPy."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'matron_clutch'))
from cabinet import Studio, rgb, mix, cut, ellipse, point
from math import tau, sin, cos, pi
import numpy as np

PALETTE={
    'tar':('181521',.205,.28,'lacquer'), 'flow':('16121f',.18,.31,'flow'),
    'black':('090617',.24,.095,'solid'),'bruised':('22182b',.22,.19,'lacquer'),
    'drop':('181321',.2,.3,'bead'),'bubble':('837584',.12,.45,'pearl'),
    'white':('fff9df',.22,.18,'light'),'smile':('7a1029',.31,.02,'mouth'),
    'carmine':('ff3652',.27,.09,'silk'),'floss':('ebe0d9',.76,.01,'plume'),
    'fur':('e1d5d3',.71,.01,'stole'),'bone':('eed4b9',.46,.09,'bone'),
    'gold':('f4b646',.33,.79,'leaf'),'coin':('ffd862',.29,.72,'coin'),
    'button':('fff7a0',.23,.61,'shine'),'brass':('c88b32',.37,.77,'bell'),
    'gilt':('f6be53',.35,.71,'gilt'),'corset':('d69e48',.38,.72,'hammered'),
    'shoes':('cca043',.29,.69,'shoe')
}

def pigment(ink,family,u,v,i,color,rough,metal):
    a=tau*(u-.5)
    x=np.sin(a)
    b=np.cos(a)
    j=tau*v
    t=np.sin(j*.5)
    rng=np.random.default_rng(3050+i)
    speckle=rng.standard_normal(u.shape)
    light=.96-.14*v**3+.065*b-.03*x+.016*speckle
    paint=light[:,:,None]*color
    relief=np.zeros_like(x)
    emission=np.zeros(paint.shape)
    ao=.99-.13*v**4
    def daub(value,alpha):
        nonlocal paint
        paint=mix(paint,value,alpha)
    if family in ('lacquer','flow','bead','pearl'):
        # Long curved studio strips reflected in the molasses, at a warmer grazing angle.
        p=.085*np.sin(j*1.4)+.14*t+.1*sin(5*i)
        k=ellipse(0,a+.64+p,1,.109)*(.4+.6*t)
        h=ellipse(0,a-1.14-.1*np.sin(j),1,.075)
        broad=ellipse(0,a+1.1,1,.49)
        daub('443551',broad*.47)
        daub('cbcaff',k**2*.60)
        daub('ffce93',h*.39)
        if family=='flow':
            flutes=np.cos(13*a+2.4*j+1.4*np.sin(j*2+a))
            daub('514264',.20*(1+flutes))
            relief+=.23*flutes
            rough+=.033*flutes
        if family=='pearl':
            daub('f7f3ff',ellipse(x+.31,v-.24,.25,.14))
        if family=='bead':
            daub('f4e2d3',ellipse(a+.46,v-.75,.42,.075)*.71)
        rough-=.049*k
    elif family in ('leaf','coin','shine','bell','shoe','hammered','gilt'):
        hammered=np.sin(25*a+1.3*np.sin(7*j))*np.sin(j*17+np.sin(23*a))*.66+.37*speckle
        reflected=ellipse(0,x+.28+.2*np.sin(j),1,.21)
        daub('8f4f20',.33*(x+1)+.10*hammered)
        daub('fffba1',.44*reflected+.13*hammered)
        if family=='hammered':
            # Cross-laced back panels. Narrow-gauge brass ribs bound the repoussé.
            row=v*6.0
            phase=14*a+.27*np.cos(j)
            damask=np.cos(phase*2+1.7*np.sin(7*j))*np.cos(j*6)
            rib=np.abs(np.sin(.5*phase))
            stitch=cut((.13-rib)*16)
            daub('60351b',.41*cut(.9-damask)+.45*stitch)
            daub('fff28b',.55*cut((rib-.14)*19)*cut((.3-rib)*11))
            arch=cut((.045-abs(v-.11))*45)+cut((.05-abs(v-.88))*35)
            daub('ffce60',.55*arch)
            lace=(abs(u-.5)>.429)*cut(.9-np.abs(np.sin((row+7*np.abs(x))*pi))*1.3)
            daub('281321',lace*.55)
            relief+=.11*hammered+.34*damask-.45*stitch+.32*arch
        else:
            relief+=.074*hammered
        if family=='coin':
            mark=ellipse(0,v-.48,1,.44)
            daub('ffe673',mark*.39)
            emission=paint*.52
        elif family=='shine':
            emission=paint*.26
        elif family in ('gilt','leaf'):
            emission=paint*.11
        rough+=.036*hammered
    elif family in ('stole','plume'):
        wind=a+.9*j+.26*np.sin(7*a+2*j)
        feather=np.sin(wind*7)
        plumes=12*a+2.6*j+1.1*np.cos(2*j+5*a)
        fibre=np.sin(67*a+2.2*wind)
        bristle=.28*speckle+.24*fibre+.52*feather
        daub('877a8a',cut(.42+.15*bristle+.36*(1-np.cos(plumes))))
        daub('fff7dc',cut(.38+.21*bristle+.38*np.cos(plumes)))
        soil=cut((v-.7+.07*np.sin(13*a)+.034*fibre)*3.7)
        if family=='stole':
            daub('221825',soil*.92)
        relief=.13*bristle+.16*feather+.27*np.cos(plumes)
        ao-=.09*(1-np.cos(plumes))
    elif family in ('mouth','silk'):
        daub('4c061d',cut(1.4-2*v))
        daub('ec2546',.44*cut((v-.4)*1.8))
        emission=paint*.27
    elif family=='light':
        emission=paint*.58
    return paint,relief,ao,rough,metal,emission

# The original blister is shallow. Compress the depth of the sculpted portrait
# during construction, leaving the shelf footprint and Y origin explicit.
class Pitch(Studio):
    def skin(self,rings,*args,**kwargs):
        super().skin([[(x*.918,y,z) for x,y,z in row] for row in rings],*args,**kwargs)

s=Pitch(PALETTE,pigment,'dame_pitch',10488,.481,depth=.694)
egg,sweep,ring,body=s.egg,s.sweep,s.ring,s.body

# A fluted curtain at her back gathers under the right elbow and pools outwards.
def train(p,a,i):
    x,y,z=p
    r=(cos(12*a+.28*i)+.47*sin(7*a+.17*i))*(1 if i<9 else .31)
    return x+4*r*sin(a),y+min(1.55,max(0,(i-6)))*1.05*r,z+7*r*cos(a)
body([(419,8,-26,0,0),(420,15,-25,32,28),(422,49,-28,53,36),
      (432,89,-37,61,38),(450,155,-43,78,37),(439,235,-51,89,33),
      (441,314,-56,81,31),(455,405,-65,69,28),(456,475,-65,81,32),
      (455,503,-61,111,36),(454,518,-55,136,38),(454,524,-55,90,24),
      (451,527,-60,0,0)],'flow',28,(382,417),.7,train)
for side in (-1,1):
    sweep([(421+side*15,16,-20,11),(421+side*46,64,-27,13),
           (435+side*53,110,-19,16),(436+side*77,157,-24,15),
           (442+side*64,257,-31,14),(450+side*52,390,-44,12),
           (450+side*72,485,-43,12),(454+side*102,506,-40,9),
           (452+side*128,504,-42,0)],'flow',7,(51,222))

def drip(p,h,r=3.2):
    x,y,z=p
    sweep([(x,y,z,r*1.36),(x+.1,y+h*.25,z,r*.53),
           (x,y+h*.76,z+.4,r*.36),(x,y+h*.9,z+.7,r*.89),
           (x,y+h,z+.6,0)],'drop',3,(13,29))
for j in range(8):
    x=361+25*j
    drip((x,504-3*cos(j),-57+7*sin(2*j)),36+10*(j%3),2.7)
# An unbroken hollow-looking tar mass from the shoulders into the hip and thigh.
body([(402,53,-6,0,0),(402,72,-6,55,37),(402,88,-3,81,49),
      (406,117,6,83,54),(406,144,9,69,51),(404,187,5,47,40),
      (398,222,4,69,53),(390,265,0,92,61),(390,294,-4,92,55),
      (393,328,-7,75,42),(392,354,-11,34,20),(392,354,-14,0,0)],
     'tar',18,(225,255),.9)
egg((346,106,-1),(45,44,51),'tar',10,6,(98,83))
egg((472,135,-2),(38,40,43),'tar',9,5,(112,64))
for side in (-1,1):
    egg((407+side*34,125,47),(40,30,33),'tar',11,6,(122,83),-.13*side)
# Three bone pins caught in the black shoulder, each with a distinct double end.
for j in range(3):
    p=(303+10*j,96-10*j,22+4*j)
    q=point(p,14,16,9)
    sweep([(*p,4),(*point(p,2,3,2),2.6),(*point(q,-2,-2,-1),2.1),(*q,4)],'bone',5,(15,34))

# The dome leans forward into a tilted double-coin mask. The chainlike smile is
# a red channel and five individual, taut strands of pitch.
head=(415,47,17)
roll=.265
def h(dx,dy,dz):
    return point(head,dx,dy,dz,roll)
egg(head,(44,47,39),'tar',15,9,(211,157),roll)
for sign in (-1,1):
    tilt=roll+(.12 if sign==1 else -.31)
    x,y=sign*20,-14+sign*1.4
    egg(h(x,y,32.5),(12.8,12.8,4.2),'coin',12,5,(82,52))
    ring(h(x,y,33.6),11.2,1.85,'button',14,4,(18,86))
    # A flat four-sided pupil recessed inside the minted rim.
    center=h(x,y,36.6)
    sweep([(*point(center,0,0,-2),5.45),(*point(center,0,0,1.2),5.35)],'black',4,(20,16),
          smooth=0,phase=pi*.25+tilt)
    egg(h(x-5,y-5.8,36.6),1.7,'white',5,3,(14,11))
    sweep([(*h(x-14,y-6,27),0),(*h(x-6,y-13,27),2.9),
           (*h(x+3,y-15-4*(sign==-1),24),3.8),(*h(x+12,y-8,19),0)],'bruised',6,(26,60))
egg(h(0,2,38),(7.3,7.3,6.8),'bubble',10,5,(38,34))
egg(h(-1.7,.2,44),1.75,'white',5,3,(12,10))
# Crescent grin with a slightly deeper red lower edge.
def smile(t):
    return -30*t,20-13*t*t,35-9*t*t
path=[]
for i in range(11):
    t=i/5-1
    path.append((*h(*smile(t)),(1-t*t)*10,(1-t*t)*5))
sweep(path,'smile',8,(70,95))
sweep([(*h(-30*t,28-19*t*t,33-8*t*t),2.3*(1-t*t)) for t in [j/5-1 for j in range(11)]],
      'carmine',5,(17,90))
for t in (-.71,-.46,-.11,.25,.57,.74):
    x,y,z=smile(t)
    sweep([(*h(x-.8,y-12*(1-t*t),z+1),1.25),(*h(x,y,z+5.45),1.23),
           (*h(x+.5,y+10*(1-t*t),z+1),1.65)],'black',4,(11,20))
for j in range(2):
    drip(h(-11+17*j,26,30),18-2*j,1.55)

# Gold-waisted coat, pointed at the front, with a brass rail at each seam.
def stays(a,t):
    x=410-12*t
    w=61-24*sin(pi*t)+24*t
    d=52-13*sin(pi*t)+13*t
    cup=(9-16*cos(5*a))*max(0,cos(a))**3
    point=51*max(0,cos(a))**9
    return x+w*sin(a),144+77*t+(1-t)*cup+t*point,13+d*cos(a)
def cut_gilt(p,a,i):
    return stays(a,(i-1)/6)
body([(409,147,9,0,0)]+[(404,156+9*i,10,66,47) for i in range(7)]+
     [(397,228,7,0,0)],'corset',26,(315,160),.62,cut_gilt)
for t in (0,1):
    sweep([(*stays(j*tau/26,t),3.6) for j in range(26)],'gilt',5,(24,240),loop=True)
for a in (0,-.66,.66,-1.25,1.25):
    sweep([(*stays(a,j/6),2.4 if a else 3.25) for j in range(7)],'gilt',5,(22,103))
# Broad stanced hip, anchored leg and the crossed golden foot.
sweep([(440,264,2,39,47),(436,309,0,48,47),(407,386,-2,32),
       (402,405,-9,28),(415,457,-15,33),(424,501,-11,16),
       (424,524,-5,14)],'tar',10,(128,227))
sweep([(344,246,8,38),(344,282,37,55,49),(366,331,68,50,42),
       (387,374,91,34,31),(393,398,87,26),
       (384,437,77,32),(370,512,67,21),(363,552,69,15),
       (364,577,80,16)],'tar',11,(152,313))
for x,y,z,k in [(365,572,80,1),(425,518,-5,.9)]:
    egg((x+7*k,y+24*k,z+18*k),(23*k,29*k,38*k),'tar',9,5,(67,58),-.13)
    body([(x+7*k,y+32*k,z+20*k,0,0),(x+7*k,y+33*k,z+20*k,24*k,41*k),
          (x+7*k,y+38*k,z+20*k,25*k,42*k),(x+7*k,y+51*k,z+21*k,24*k,40*k),
          (x+7*k,y+54*k,z+21*k,21*k,38*k),(x+7*k,y+54*k,z+21*k,0,0)],'shoes',10,(104,39),.5)
    sweep([(x-7*k,y+25*k,z-8*k,7*k),(x-4*k,y+53*k,z-12*k,4*k)],'gilt',6,(17,41))
    for yy,zz,r in [(-4,0,18),(26,22,24)]:
        sweep([(x+(6 if yy>0 else 0),y+(yy-5)*k,z+zz*k,r*k,(40 if yy>0 else 18)*k),
               (x+(7 if yy>0 else 0),y+(yy+5)*k,z+zz*k,r*k,(39 if yy>0 else 19)*k)],'gold',10,(93,32))
# An embedded bell, its clapper, and a corner of a gilt picture frame.
sweep([(389,364,118,6),(393,377,130,14),(395,389,134,17),
       (396,399,138,23)],'brass',9,(86,63))
egg((396,401,138),(21,5,14),'black',8,4,(39,27))
egg((397,404,142),6,'coin',6,4,(22,16))
for i in (0,1):
    sweep([(309+8*i,305,81,3.3),(306+9*i,291,79,4.6),
           (338,266+9*i,86,4.4),(356-6*i,295,97,3.4)],'gilt',5,(18,82),.38)
for x,y,z,hgt in [(310,294,48,65),(340,331,64,36),(458,303,28,59),
                   (355,468,71,44),(400,472,-2,53)]:
    drip((x,y,z),hgt,3.1)

# Upper limbs, elbow wraps and hanging plume stole.
sweep([(345,106,-6,36),(317,133,-5,35),(278,170,1,32),
       (250,164,11,29),(234,105,23,19),(217,62,26,15),
       (207,52,34,13)],'tar',9,(89,173))
sweep([(463,135,-4,29),(509,166,-15,30),(544,188,2,29),
       (538,207,42,22),(501,221,61,17),(461,217,79,13)],'tar',9,(96,173))
def stole(x,y,z,side,width,height):
    def tuft(p,a,i):
        X,Y,Z=p
        f=cos(a*10-.75*i)
        return X+6*f*sin(a),Y+f*3*i/6,Z+6*f*cos(a)
    body([(x-side*7,y-height*.34,z,0,0),(x,y-height*.28,z,width*.56,36),
          (x,y-height*.13,z,width*.89,42),(x,y+6,z,width,47),
          (x-side*7,y+.27*height,z,width*.83,46),(x-side*10,y+.48*height,z,width*.58,36),
          (x-side*16,y+.57*height,z,width*.31,21),(x-side*21,y+.69*height,z,0,0)],
         'fur',20,(232,192),.7,tuft)
    for j in range(11):
        a=tau*j/11
        xx=x+(width*.83)*sin(a)
        zz=z+38*cos(a)
        endy=y+height*(.31+.25*(.5+.5*cos(2.3*j))-.11*sin(a)*side)
        sweep([(x+width*.2*sin(a),y-height*.25,z+28*cos(a),0),
               (xx+side*4,y-.07*height,zz,15,10),
               (xx+side*11,y+.105*height,zz+1,14,9),
               (xx-side*8,endy-13,zz-6,7),(xx-side*15,endy,zz-6,0)],
              'floss' if j%3 else 'fur',5,(40,103))
        if j%2==0:
            drip((xx-side*9,endy-21,zz-6),30+6*(j%5),3.25)
    for j in (-1,0,1):
        drip((x-15*side+j*13,y+height*.51,z+11),height*(.21-.04*j),3.1)
stole(270,161,4,-1,48,164)
stole(548,200,2,1,64,193)
# Her hand rests on the waist in front of the fur, fingertips in hammered gold.
egg((455,217,83),(25,17,12),'tar',9,5,(50,38),.29)
for j in range(5):
    start=(457+4*j,208+j*4,85+j)
    bend=(445+2*j,201+8*j,91+j)
    end=(421+3*j,208+10*j,86+j)
    p=np.add(end,(-8,5,1))
    sweep([(*start,5),(*bend,5),(*end,4)],'tar',6,(21,47))
    sweep([(*end,4.7),(*p,4.5),(*np.add(p,(-4,2,-1)),0)],'coin',6,(19,27))

# Five complete hands to the left. Four strands are separated at the wrist so
# the negative spaces read immediately, even as a cabinet silhouette.
def hand(x,y,z,side,size,anchor=False):
    k=size
    egg((x,y,z),(33*k,17*k,29*k),'tar',9,5,(77,45),.11*side)
    distal=[(-39,-27),(-54,-2),(-60,12),(-54,24),(-40,32)]
    for i,(dx,dy) in enumerate(distal):
        start=(x-k*(6+5*min(i,2)),y+k*(i-2)*4,z+k*(i-2)*8)
        bend=(x+dx*k*.67,y+dy*k*.79-(5 if i!=0 else 0),z+k*(i-2)*12)
        end=(x+dx*k,y+dy*k,z+k*(i-2)*14)
        sweep([(*start,8*k),(*bend,7*k),(*end,5.9*k)],'tar',5,(19,46))
        nail=(end[0]-8*k,end[1]-2.1*k,end[2]+k)
        sweep([(*end,6.2*k),(*nail,5.1*k),(*np.add(nail,(-5*k,-2*k,k)),0)],'gold',5,(20,23))
        if i in (2,4):
            drip((bend[0],bend[1]+2,bend[2]),17+3*i,1.81*k)
    if not anchor:
        drip((x+15*k,y+10*k,z+12*k),24*k,2.4*k)
hand(190,51,38,1,1,True)
for j,(x,y,z,k) in enumerate([(73,174,25,.91),(78,285,24,1),
                               (111,378,37,1),(150,470,47,.96)]):
    xx=173+10*j
    yy=56+3*j
    zz=31+6*j
    trail=[]
    for step in range(9):
        a=pi*step/16
        fraction=1-cos(a)
        trail.append((xx+(x+12-xx)*fraction,yy+(y-yy)*sin(a),zz+(z-zz)*fraction,
                      3.8+10.3*fraction**1.56))
    sweep(trail,'tar',6,(53,165))
    hand(x,y,z,-1,k)
    drip((trail[6][0]+3,trail[6][1],z),28+6*j,2.25)
for p in [(212,63,36),(216,77,39),(231,108,39)]:
    drip(p,42+(p[0]%11)*3,2.35)
if __name__ == '__main__':
    s.export(Path(__file__).parent)
