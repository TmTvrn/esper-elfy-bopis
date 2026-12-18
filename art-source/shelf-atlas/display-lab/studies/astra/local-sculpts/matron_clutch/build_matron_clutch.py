"""Gallery 701 — Matron Clutch. Execute with Python and NumPy to rebuild here."""
from cabinet import Studio, rgb, mix, cut, ellipse, point
from math import tau, sin, cos, pi
from pathlib import Path
import numpy as np

PALETTE={
    'velvet':('612a38',.58,.02,'skin'), 'breast':('bd7965',.60,0,'skin'),
    'blush':('dd9279',.53,0,'skin'), 'arm':('be7263',.59,0,'arm'),
    'lip':('ba4f64',.39,0,'skin'), 'grin':('3a101d',.51,0,'plain'),
    'bud':('ff8623',.21,.04,'lens'), 'pearl':('f8d298',.26,.21,'pearl'),
    'bone':('e8bb83',.41,.18,'pearl'), 'cord':('a85a26',.69,.03,'plain'),
    'tassel':('df9b45',.74,.04,'strand'), 'shawl':('cd8133',.75,.03,'mesh'),
    'ochre':('ebad57',.69,.05,'mesh'),'rust':('a83825',.79,.015,'quilt'),
    'bow':('b9432a',.68,.015,'ribbon'),'edge':('e99b4c',.44,.25,'strand'),
    'shoe':('763043',.71,0,'shoe'),'sole':('482236',.85,0,'felt'),
    'pod':('e48932',.2,.07,'pod'),'amber':('f89d32',.23,.17,'candy'),
    'core':('6b2724',.35,.02,'skin'),'pale':('ffe8b1',.20,.06,'lens'),
    'ink':('28111e',.20,.02,'plain'),'glint':('fff5dc',.17,.02,'shine'),
}

def pigment(ink,family,u,v,index,color,rough,metal):
    # Hand-placed seams, lamp reflections and patina in the shell's own UV space.
    x=tau*(u-.5)
    a,b=np.sin(x),np.cos(x)
    j=tau*v
    rng=np.random.default_rng(70100+index)
    small=rng.standard_normal(u.shape)
    moss=np.sin(4*x+np.sin(3*j))*np.sin(4*j+np.cos(7*x))
    wash=1+.061*moss-.17*v**3+.05*b-.05*a+.047*np.sin(j*.5)
    relief=small*.015
    ao=.995-.115*v**3
    gloss=np.zeros_like(u)
    emission=np.zeros(u.shape+(3,))
    paint=color[None,None,:]*wash[:,:,None]
    def brush(value,alpha):
        nonlocal paint
        paint=mix(paint,value,alpha)
    if family in ('skin','arm','felt','shoe'):
        seed=np.sin(15*x+2*np.sin(3*j))*np.sin(10*j+1.4*np.cos(9*x))
        mist=cut(.32-.28*moss+.32*seed+.08*small)
        brush('64243e',.32*mist)
        if family=='arm':
            brush('632238',.9*cut(1.68-2.65*v+.36*seed+.34*moss))
            brush('f3be92',.64*cut((v-.60)*3))
        if ink=='breast':
            brush('75293c',cut(.1+.9*(1-b)+.59*moss)*.64)
        if ink=='velvet':
            brush('ed9b70',cut((mist-.46)*4)*.23)
        if family in ('shoe','felt'):
            seam=ellipse(0,v-.62,1,.025)*(.72+.25*np.sin(21*x))
            brush('f6c17d',seam)
            relief+=.24*seam
            if family=='shoe':
                px=.65*np.sin(x)
                py=(v-.32)*1.8
                rad=np.hypot(px,py)
                flower=cut(1-(rad-.11-.042*np.cos(6*np.arctan2(py,px)))*28)*(b>0)
                brush('ffcf7d',flower*.92)
                brush('733022',cut(2-rad*42)*flower)
        relief+=small*.024+.08*mist
    elif family in ('mesh','strand','quilt','ribbon'):
        interlace=np.cos(28*x+2*np.sin(5*j))*np.sin(22*j+np.cos(6*x))
        relief+=.071*interlace+.038*small
        if family=='quilt':
            s=22*(u-.5)
            t=5.5*v+.13*np.cos(12*x)
            h=np.sin((s+t)*pi)*np.sin((s-t)*pi)
            quilt=np.abs(h)**.64
            seam=1-cut(np.abs(h)*8)
            brush('552031',.55*(1-quilt))
            brush('f08f4d',.18*quilt)
            stroke=np.maximum(0,np.cos(s*2*pi*12))
            brush('fbab62',seam*(.17+.65*stroke))
            stripe=ellipse(0,v-.845,1,.009)+ellipse(0,v-.86,1,.006)
            brush('ec9b46',stripe*.8)
            relief+=1.15*quilt+.18*stripe
            ao-=.13*(1-quilt)
        elif family=='mesh':
            i=np.cos((20 if ink=='shawl' else 11)*x+.83*np.sin(6*j))
            k=np.cos(9*j)
            lace=cut(1.3*(i+k-.25))
            rib=np.sin(13*j+np.sin(x))
            brush('552718',lace*.65+.11*(1-rib))
            brush('ffd375',.21*cut(interlace+.2))
            relief+=.16*rib-.34*lace
            ao-=.1*lace
        elif family=='ribbon':
            lines=np.sin(5*x+.35*np.sin(3*j))
            stitch=ellipse(0,np.abs(a)-.66,1,.065)
            brush('581322',cut(lines)*.36)
            brush('f9b96c',stitch*(.75+.2*np.cos(14*j)))
            relief+=.17*lines+.14*stitch
        else:
            braid=np.sin(6*x+j*.6)
            brush('713423',.28*(1-braid))
            relief+=.13*braid
    elif family in ('pearl','candy','lens','shine'):
        spec=ellipse(a+.36,v-.32,.34,.16)*cut(2*b)
        brush('fff6d9',.56*spec)
        brush('803413',.26*cut(2.3*v-1.38))
        if family in ('candy','lens','shine'):
            emission=paint*({'candy':.33,'lens':.63,'shine':.91}[family])
    elif family=='pod':
        # Conserved amber. The dark curled interior and the streaks on its meniscus
        # are painted in one opaque coat. The relief eye lives above that coat.
        t=(v-.5)*pi
        f=np.maximum(0,np.cos(t)*b)
        px=a*np.cos(t)
        py=np.sin(t)
        inside=np.hypot(px+.05,py+.045)
        embryo=cut((.79-inside-.084*np.cos(3*np.arctan2(py,px)))*9)*cut(4*f)
        back=np.sin(2*x+.66*np.sin(4*j))*np.cos(2*j)
        brush('8f391a',.39*cut(2.1*back+.42)+.2*v)
        brush('4b1f28',.92*embryo)
        curl=ellipse(0,py-.28+.13*np.cos(4*px),1,.061)*cut(1-abs(px)*1.28)*embryo
        brush('c97948',curl*.68)
        vein1=cut(1-abs(np.sin(6*x+1.4*np.sin(2.2*j)+.5*np.sin(5*j)))*10)
        vein2=cut(1-abs(np.sin(9*x-1.25*np.sin(2*j+2*x)))*18)
        vein=(vein1+.56*vein2)*cut(1.1-.9*f**2)
        brush('9c2330',vein*.83)
        edge=ellipse(0,f-.42,1,.125)
        halo=ellipse(px-.14,py-.82,.64,.19)*cut(4*f)
        brush('ffd069',.43*edge+halo*.46)
        reflection=(ellipse(px+.51,py+.53,.14,.19)+ellipse(px+.24,py+.73,.072,.067)+
                    .84*ellipse(px-.74,py-.20,.08,.29))*cut(6*f)
        brush('fff6de',reflection*1.3)
        relief+=.07*vein+.025*back
        gloss=reflection*.075
        emission=paint*cut(.12+.18*edge+.15*halo+.52*reflection)[:,:,None]
    if family not in ('lens','shine','pearl','candy','pod'):
        paint*=.865
    paint*=1+(.027*small)[:,:,None]
    return paint,relief,ao,rough+.016*moss-gloss,metal,emission

s=Studio(PALETTE,pigment,'matron_clutch',11212,.475,depth=.91)
egg,sweep,ring,body=s.egg,s.sweep,s.ring,s.body

# A low, wide silhouette. The felt hem conceals six short legs.
def flounce(p,a,i):
    x,y,z=p
    k=(.012+.026*i/7)*cos(12*a)+.012*cos(7*a)
    return x+(x-314)*k, y+4*cos(9*a+i*.25),z*(1+k)
body([(311,198,0,0,0),(311,214,0,106,83),(313,257,0,164,116),
      (314,327,0,199,157),(314,403,0,224,168),(314,476,0,241,177),
      (314,527,0,250,179),(314,543,0,241,173),(314,549,0,192,135),(314,549,0,0,0)],
     'rust',36,(472,214),.66,flounce)
for j,a in enumerate([-1.44,-.91,-.34,.34,.91,1.44]):
    x=308+203*sin(a)
    z=134*cos(a)
    sweep([(x,512,z-14,28),(x,555,z,21),(x+7*sin(a),578,z+15,22)],'breast',6,(34,29))
    egg((x+6*sin(a),576,z+24),(31,20,42),'shoe',8,4,(78,43),-.16*sin(a))
    egg((x+6*sin(a),589,z+24),(30,8,41),'sole',7,3,(39,19))
# Velvet mantle and curved throat.
body([(282,54,-7,0,0),(281,79,-6,84,71),(287,114,-4,120,88),
      (302,157,2,147,108),(307,191,7,150,116),(310,229,0,145,114),
      (313,282,0,154,119),(317,336,0,112,106),(317,341,0,0,0)],'velvet',16,(214,128))
egg((305,142,49),(89,84,68),'breast',12,6,(154,106),-.23)
# Broad open hands and thumb silhouettes cast a distinct shadow across the body.
sweep([(206,162,-7,54),(170,166,21,67),(148,194,53,65),(122,210,93,53),
       (107,217,126,36),(90,218,148,33)],'arm',10,(140,91))
egg((84,211,154),(35,31,24),'blush',9,5,(63,40),.23)
sweep([(392,146,-14,49),(432,133,-2,59),(467,111,19,48),(488,97,34,35),
       (507,91,51,29),(516,88,66,21)],'arm',9,(141,100))
egg((515,79,62),(27,35,23),'blush',8,5,(56,41),.14)
def fingers(base, tips, radius):
    for i,(x,y,z) in enumerate(tips):
        p=np.array(base)
        q=np.array((x,y,z))
        c=q-p
        r=radius*(1 if i<3 else .85)
        sweep([(*(p+.23*c),r),(*(p+.66*c+(1,0,-2)),r*1.06),
               (*(p+.91*c),r*.81),(*q,0)],'blush',6,(21,26))
fingers((90,210,156),[(65,160,182),(23,199,182),(38,224,195),(67,238,199)],12)
fingers((513,76,64),[(512,23,61),(542,40,43),(559,71,44),(548,100,53)],9.4)

# Knotted seed-pearl cap, triple piercings and the lifted smile.
head=(275,80,67)
roll=-.235
def h(x,y,z):
    return point(head,x,y,z,roll)
egg(head,(88,55,67),'breast',17,9,(195,128),roll)
egg(h(0,-15,-6),(91,51,61),'velvet',13,6,(140,80),roll)
egg(h(-29,-55,-27),(35,29,25),'cord',10,5,(57,37),roll)
for r,(count,w,y,d,off) in enumerate([(10,35,-47,38,.11),(8,29,-60,29,0),(5,17,-70,22,.35)]):
    for j in range(count):
        a=tau*j/count+off
        egg(h(-29+w*sin(a),y,-12+d*cos(a)),(10,10.5,10),'pearl',6,3,(20,16))
egg(h(-29,-75,-19),11,'pearl',7,4,(19,15))
for side in (-1,1):
    sweep([(*h(side*44,-34,2),23),(*h(side*69,-21,17),28),
           (*h(side*77,6,24),23),(*h(side*81,35,34),21),
           (*h(side*79,57,45),13),(*h(side*70,62,46),0)],
          'velvet',8,(80,80))
    for i in range(3):
        p=h(side*(89+3*i),11+15*i,43+5*i)
        ring(p,(9,11),3.3,'bone',8,4,(15,37),roll)
    # Slanted inset sockets and four-part orange eyes.
    eye=h(side*21,-18,59)
    egg(eye,(11,8,5),'grin',9,4,(43,25),roll)
    egg(h(side*21,-18,63),(6.8,6.5,4),'bud',8,4,(32,22),roll)
    egg(h(side*20,-18,66),(2.8,4,2.1),'ink',6,4,(14,12))
    egg(h(side*20-1.4,-20,68),1.47,'glint',5,3,(10,10))
    sweep([(*h(side*8,-23,57),0),(*h(side*18,-28,57),4.5),
           (*h(side*29,-25,53),4),(*h(side*42,-17,46),0)],'velvet',6,(15,39))
# Accent, shadow and a softly upturned lower gum.
def smile(start,end,lower,depth,width,ink):
    path=[]
    for i in range(11):
        t=i/5-1
        path.append((*h(t*start,end+lower*(1-t*t),depth-18*t*t),width*(1-abs(t)**3)))
    sweep(path,ink,7,(28,110))
smile(56,0,20,62,6.3,'grin')
smile(55,5,23,60,5.9,'lip')
egg(h(0,0,60),(31,17,12),'blush',12,6,(91,49),roll)
for side in (-1,1):
    sweep([(*h(side*13,-8,70),0),(*h(side*11,-3,72),3.3),
           (*h(side*12,2,72),2.9),(*h(side*15,5,70),0)],'grin',6,(20,26))

# Shawl passing behind the neck, then crossing low at the pin.
def mantle(p,a,i):
    x,y,z=p
    return x, y+(max(0,cos(a))**2)*(52+6*i)-33*sin(a)+3*cos(15*a),z
body([(298,88,0,0,0),(298,98,0,125,85),(299,112,0,147,105),
      (300,135,1,162,126),(301,151,2,166,131),(302,168,3,169,135),
      (302,177,3,154,121),(302,174,3,0,0)],'shawl',24,(376,91),.78,mantle)
for i in range(2):
    path=[]
    for j in range(18):
        a=-1.53+.175*j
        path.append((302+(164+i*3)*sin(a),143+18*i-33*sin(a)+(70+6*i)*cos(a)**2,
                     (128+8*i)*cos(a)+2,5.8-i))
    sweep(path,'ochre',5,(20,259))
# Draped sash from shoulder to lower hip, with a fine fringe of weighted knots.
def drape(t,side):
    return (333+side*(204 if side==-1 else 169)*t,207+(118 if side==-1 else 89)*sin(t*1.62),
            147+12*sin(t*pi)-67*t**3)
for side in (-1,1):
    path=[(*drape(i/11,side),23+(4 if side<0 else 0)*sin(i*pi/11),17) for i in range(12)]
    sweep(path,'shawl',7,(98,201))
    for k in (-1,1):
        path=[(*np.add(drape(i/11,side),(0,15*k,13)),5.2) for i in range(12)]
        sweep(path,'ochre',4,(17,146))
    for j in range(12):
        t=(j+.8)/13
        x,y,z=drape(t,side)
        length=28+9*sin(j*2.1)
        sweep([(x,y+9,z+15,3),(x,y+24,z+20,2.5),(x+1,y+29,z+21,5),
               (x+3,y+23+length,z+24,7),(x+3,y+26+length,z+23,0)],'tassel',4,(17,37))
for j in range(11):
    a=-1.2+.224*j
    x,y,z=303+165*sin(a),160+81*cos(a)**2-33*sin(a),136*cos(a)
    sweep([(x,y-9,z,3.6),(x,y+13,z+8,2),(x+1,y+29,z+12,5.8)],'tassel',4,(14,30))
pin=(334,192,153)
egg(pin,(29,29,12),'bone',13,5,(72,48))
ring((334,192,158),24,3.8,'pearl',15,4,(21,110))
for i in range(7):
    a=tau*i/7
    egg((334+14*sin(a),192-14*cos(a),164),(3.4,6.9,1.8),'cord',6,3,(13,20),a)
egg((334,192,165),6.4,'pearl',7,4,(25,20))

# Eleven amber reliquaries. Each has an iris, pupil, catchlight and a caramel meniscus.
for j,a in enumerate([.41,.99,1.54,2.11,2.65,pi,-2.63,-2.14,-1.63,-1.12,-.69]):
    outer=j==0
    w=65 if outer else 54+(j%3)*2
    x,y,z=315+228*sin(a),292+49*cos(a)+13*cos(3*a),166*cos(a)
    # Front vitrine stands proud of the bow and sash.
    if outer:
        x,y,z=427,328,192
    elif j==10:
        x,y,z=144,386,150
    elif j==9:
        x,y,z=95,357,96
    r=a*.045
    def on(dx,dy,dz):
        return x+dx*cos(a)+dz*sin(a), y+dy,z+dz*cos(a)-dx*sin(a)
    def revolve(p,alpha,i):
        X,Y,Z=p
        return on(X-x,Y-y,Z-z)
    egg((x,y,z),(w,1.13*w,.99*w),'pod',13 if outer else 11,7 if outer else 6,
        (224,142) if outer else (151,94),bias=.05,design=revolve)
    # Iris looks slightly forward rather than pointing with the normal of the hip.
    angle=a-.33*sin(a)
    if outer:
        angle=.055
    def face(dx,dy,dz):
        return x+dx*cos(angle)+dz*sin(angle), y+dy,z+dz*cos(angle)-dx*sin(angle)
    egg(face(0,-7,.886*w),(12,7.9,10.4),'pale',7,4,(44,26),r)
    egg(face(.15,-7,1.028*w),(4.6,4.8,3),'ink',6,3,(22,16))
    egg(face(-1.6,-9,1.065*w),1.98,'glint',4,3,(12,12))
    if outer:
        # The split in the first pod leads directly into the jointed amber arm.
        for side in (-1,1):
            sweep([(428+side*14,268,200,1),(426+side*35,293,236,3.7),
                   (428+side*22,337,253,2.5),(428+side*.7,382,230,0)],'amber',5,(18,84))
    else:
        egg(on(0,1.08*w,.13*w),(4,7,4),'amber',5,3,(15,19))
# Thin, high-reaching amber arm with articulated knuckles and needle tips.
joints=[(394,307,225,11),(430,267,242,7),(457,225,224,6.5),(494,196,195,6),
        (504,145,174,5),(538,82,149,8)]
sweep(joints,'amber',6,(43,214))
for x,y,z,r in joints[1:]:
    egg((x,y,z),(1.65*r,1.57*r,1.65*r),'amber',7,4,(30,21))
for path in [
    [(535,87,150,6),(545,49,141,4),(552,22,130,2.9),(574,1,116,0)],
    [(538,83,152,6),(563,50,149,4.2),(587,35,141,2.6),(621,34,132,0)],
    [(538,82,153,6),(572,73,156,4.2),(604,75,158,2.5),(627,91,153,0)],
    [(539,87,150,6),(568,102,159,4),(585,121,168,3),(590,150,176,0)]]:
    sweep(path,'amber',5,(22,69))
    egg(path[1][:3],5.8,'amber',6,3,(20,15))
# The broad front bow has visible returns and two weighted, embroidered tails.
for side in (-1,1):
    sweep([(276,337,184,13),(275+side*48,329,188,14),
           (276+side*78,349,192,13.2),(276+side*76,380,196,11),
           (275+side*49,390,202,12),(275,350,210,12)],'bow',7,(87,154))
    x=276+side*35
    sweep([(276+side*7,344,194,17,12),(276+side*16,396,204,24,11),
           (x,448,205,30,10),(x+side*10,484+(side<0)*12,203,33,9)],'bow',8,(109,161))
    for j in range(7):
        xx=x+side*10+(j-3)*8
        y=479+(side<0)*12
        sweep([(xx,y,203,2.6),(xx,y+11,207,2),(xx-4,y+25+4*cos(j),212,4)],'tassel',3,(11,21))
egg((276,342,206),(20,24,19),'bow',10,6,(70,46),-.06)
if __name__=='__main__':
    s.export(Path(__file__).parent)
