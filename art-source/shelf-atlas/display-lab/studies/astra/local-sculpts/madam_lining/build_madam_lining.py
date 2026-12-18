"""G717. Twelve settings, a stolen eye and the opened velvet mantle."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'lank'))
from stitches import *

PAL={
 'head':('aa89ad',.52,.025,'pale'),'lilac':('947698',.55,.01,'joint'),
 'crease':('492234',.65,.01,'plain'),'carnelian':('b8555f',.34,.08,'gem'),
 'fruit':('7f3349',.69,0,'tweed'),'berry':('b25662',.4,.07,'gem'),
 'mink':('332937',.91,0,'velvet'),'sable':('241e2a',.83,0,'velvet'),
 'plum':('46354a',.69,0,'tweed'),'shoe':('261b25',.22,.19,'onyx'),
 'bead':('231d2e',.21,.25,'onyx'),'gold':('e5b544',.32,.68,'brass'),
 'pipe':('ae722e',.54,.47,'brass'),'thread':('edbd71',.64,.05,'thread'),
 'lining':('ca8623',.73,.04,'quilt'),'silk':('803e28',.76,.03,'velvet'),
 'shadow':('512718',.87,0,'plain'),'pore':('251627',.69,.01,'plain'),
 'snow':('ffe9c7',.26,.07,'eye'),'amber':('f3a933',.26,.13,'eye'),
 'lime':('9fbc42',.26,.07,'eye'),'scarlet':('db4d41',.26,.07,'eye'),
 'lake':('4f88c8',.23,.12,'eye'),'high':('ffebc4',.16,.11,'spark')
}
PAL['train']=('281f2c',.89,0,'velvet')
def tailored(ink,family,u,v,i,base,rough,metal):
    paint,h,ao,r,m,e=finish(ink,family,u,v,i,base,rough,metal)
    if ink=='train':
        x=np.sin((u-.5)*tau)
        a=np.abs(x)
        y=(v-.45)*2
        rim=np.minimum(abs(y-.24+.46*x*x),abs(y+.24-.46*x*x))
        thread=cut(1-(rim/.015)**2)*cut((.72-a)*45)
        ir=np.hypot(2.4*x,y)
        trace=cut(1-((ir-.18)/.019)**2)
        seed=ellipse(x,y,.021,.115)
        motif=np.maximum(trace,np.maximum(seed,thread))
        motif*=cut(-np.cos((u-.5)*tau)*5)
        paint=mix(paint,'b48151',motif*.71)
        h+=.23*motif
    if ink=='lining':
        # The stitching on the lining belongs to the cloth, behind the settings.
        gx=(np.sin((u-.5)*tau)+1)*.5
        check=np.minimum(abs(np.sin((gx-.12)*4*pi)),abs(np.sin((v-.015)*6*pi)))
        seams=cut(1-(check/.115)**2)*cut(np.cos((u-.5)*tau)*8)
        paint=mix(paint,'6f401a',.6*seams)
        h-=.41*seams
    return paint,h,ao,r,m,e
s=Studio(PAL,tailored,'madam_lining',8820,.4807)
sweep,egg,body,ring=s.sweep,s.egg,s.body,s.ring
# The onion-purple dress runs in a curve behind the open coat.
body([(284,85,3,0,0),(273,126,0,62,40),(283,157,0,81,56),
      (299,200,0,80,70),(290,236,0,57,48),(288,276,0,47,46),
      (271,313,1,57,65),(268,353,1,55,52),(257,455,-3,28,32),
      (258,479,-3,25,28),(258,482,0,0,0)],'fruit',15,(240,367),.89)
linefront=[(285,108,38,2),(298,150,56,2),(318,193,70,2),
           (311,230,49,2),(295,268,45,2),(291,318,64,2),
           (285,352,51,2),(268,465,28,2)]
sweep(linefront,'berry',5,(17,170))
for a,b in zip(linefront,linefront[1:]):
    for t in ([.27,.7] if a[1]<352 else []):
        x,y,z,_=line(a,b,t)
        egg((x-5,y,z-2),(4,4,9.6),'berry',6,3,(26,25))
# Black heeled shoes, both soles grounded.
for i in (-1,1):
    x=259+17*i
    z=-i*28
    sweep([(x,425,0,15),(x,479,z*.6,13),(x+4,533,z,10)],'plum',7,(57,83))
    sweep([(x+4,520,z,12),(x+6,541,z,14),(x+10,561,z+7,15),
           (x+25,576,z+20,12),(x+41,585,z+29,6),(x+46,587,z+31,0)],'shoe',8,(75,95))
    sweep([(x+1,548,z,8),(x+2,569,z+2,4.5),(x,587,z+1,3.4)],'pipe',5)
# Velvet hangs behind both shoulders and folds under the left hand.
def fold(p,a,i):
    x,y,z=p
    k=(8*cos(10*a+.43*i)+5*sin(7*a-.13*i))*(.68 if i<4 else 1)
    return x+k*sin(a),y+k*.55,z+1.1*k*cos(a)
body([(276,59,-47,0,0),(261,65,-51,93,48),(260,102,-55,147,58),
      (260,173,-77,183,52),(254,266,-92,165,52),(246,383,-104,140,38),
      (262,451,-97,109,31),(258,462,-96,0,0)],'train',19,(386,294),.83,fold)
body([(159,112,-4,0,0),(158,126,1,57,74),(155,159,13,78,95),
      (151,271,10,88,83),(158,366,1,82,75),(156,448,0,80,67),
      (150,491,1,66,53),(159,544,20,39,30),(193,579,37,16,17),
      (201,587,44,0,0)],'mink',19,(232,319),.72,fold)
sweep([(232,149,26,49),(216,219,52,54),(221,304,51,46),
       (201,401,34,45),(192,504,35,32),(189,555,36,21),(200,583,42,9)],'sable',9,(133,284))
# Open lining. The eye panel is a single tapered, upholstered two-sided volume.
def limits(y):
    return np.interp(y,[140,218,325,464],[366,345,316,284]),np.interp(y,[140,218,325,464],[515,550,531,539])
def plane(x,y):
    return 3+(x-416)*.23+(y-300)*.055+6*sin(.018*y)
def wing(x,y,z,w):
    l,r=limits(y)
    return (x, y+(10-26*w)*max(0,1-(y-139)/94)+(18*w+8*sin(10*w))*max(0,(y-360)/101), z)
def layer(col,amount,zoff,height):
    loops=[]
    for j,y in enumerate((131,142,166,222,293,368,422,461,469)):
        l,r=limits(y)
        if j in (0,8):
            x=(l+r)/2
            loops.append([wing(x,y,plane(x,y)+zoff,.5)])
            continue
        rr=[]
        for i in range(16):
            a=tau*(i/16-.5)
            w=(sin(a)+1)/2
            x=l-amount+w*(r-l+amount*2)
            d=cos(a)
            bump=(0 if abs(d)<1e-5 else np.sign(d)*abs(d)**.29)*height
            rr.append(wing(x,y,plane(x,y)+zoff+bump,w))
        loops.append(rr)
    s.skin(loops,col,(412,285),.77)
layer('mink',11,-18,13)
layer('lining',0,0,11)
for side in (0,1):
    trail=[]
    for y in (141,169,216,282,338,404,460):
        x=limits(y)[side]
        trail.append((*wing(x,y,plane(x,y)-1,side),10))
    sweep(trail,'sable',7,(47,167))
for y in (143,461):
    a,b=limits(y)
    sweep([(*wing(x:=a+(b-a)*w,y,plane(x,y),w),9)
           for w in np.arange(10)/9],'mink',7,(52,144))
# Three columns by four rows. One socket is vacant, with the twelfth eye on the chain.
for j,colors in enumerate([['lime','scarlet','snow'],['lake',None,'amber'],
                           ['scarlet','lime','lake'],['amber','snow','scarlet']]):
    for i,c in enumerate(colors):
        x=399+48*i-5*j
        y=236+51*j-6*i
        z=plane(x,y)+15
        p=(x,y,z)
        egg((x,y,z-3),(19,16,7),'shadow',8,3,(48,45))
        ring((x,y,z+3),(16.8,14),2.85,'gold',11,4,(20,81),-.1)
        if c:egg((x,y,z+4),(14.7,12.4,9.5),c,10,6,(121,79),tilt=-.07)
        egg((x-1,y-19,z),(3.5,5.5,6.3),'gold',5,3)
# Right arm caught in a long sleeve, one gloved hand gripping the collar.
sweep([(331,108,-53,60),(399,103,-46,57),(454,109,-19,46),
       (487,131,11,33),(513,141,30,22)],'mink',11,(149,184))
sweep([(493,121,10,21),(517,134,23,19),(527,145,42,14)],'plum',7,(80,66))
for i in range(4):
    sweep([(517+i*4,129+i*5,36,6),(510+i*5,141+i*5,54,5.4),
           (501+i*5,149+i*5,50,4),(497+i*6,149+i*5,46,0)],'plum',5)
# A deep cuff folds around the hand holding the chain.
sweep([(157,161,-12,71),(124,182,12,77),(102,234,49,65),
       (90,285,61,56),(107,326,49,43),(124,352,43,33)],'mink',11,(123,208))
egg((134,278,77),(52,89,37),'sable',11,6,(73,85),tilt=.35)
ring((139,276,100),(48,91),15,'mink',16,6,(50,160),.32)
sweep([(122,293,85,25),(132,253,103,22),(156,232,119,15)],'plum',8)
egg((162,224,121),(19,23,15),'plum',8,5,tilt=.32)
for j in range(3):
    sweep([(151+j*5,239-j*9,128,7),(165+j*5,248-j*9,133,6),
           (179+j*5,253-j*9,123,5),(180+j*5,260-j*9,119,0)],'plum',6)
sweep([(170,216,130,7),(180,200,129,6),(202,194,125,6),(215,196,121,0)],'plum',7)
sweep([(174,219,112,7),(184,230,117,7),(190,238,121,5)],'plum',6)
sweep([(207,195,124,2.1),(273,242,122,1.4)],'gold',5,(20,92))
ring((274,248,121),(13,15),3.1,'gold',13,5,(20,89))
egg((274,248,121),(12,14,7),'amber',10,6,(99,67),tilt=.44)
# Raised collar on two sides, toggle and thread.
sweep([(240,109,-10,44),(208,121,21,46),(190,146,52,52),(207,174,69,52),
       (226,201,68,37),(251,237,61,24),(258,291,60,0)],'sable',11,(116,175))
sweep([(300,78,-1,30),(343,90,11,32),(364,121,16,35),
       (372,168,15,33),(354,211,19,19),(348,264,26,0)],'mink',11,(116,174))
sweep([(210,304,91,12),(219,311,95,7),(247,323,94,7),(258,325,91,5)],'thread',7)
sweep([(234,274,81,7),(229,295,97,6),(232,320,100,6),(229,335,87,5)],'plum',6)
# Asymmetrical hammer-shaped head. The tilt comes from the original plate.
sweep([(265,137,17,34),(262,110,55,28),(263,85,90,22)],'fruit',7,(91,94))
def head(p,a,i):
    x,y,z=p
    f=(abs(sin(a))**3)*min(1,(i-1)/3)*11
    return x,y-f,z+9*sin(a)**2
egg((251,72,99),(141,42,45),'head',28,11,(442,228),tilt=-.18,design=head)
tri=s.parts[-1][2]*np.array([1,-1,1])
def boundary(x,y,top=False):
    # Barycentric attachment on the actual facets instead of the ideal ellipsoid.
    uv=[0,2] if top else [0,1]
    points=tri[:,:,uv]
    delta=np.transpose(points[:,1:]-points[:,:1],(0,2,1))
    live=abs(np.linalg.det(delta))>1e-6
    st=(np.linalg.inv(delta[live])@([x,y]-points[live,0])[:,:,None])[:,:,0]
    weights=np.c_[1-st.sum(1),st]
    vals=(weights*tri[live,:,1 if top else 2]).sum(1)[np.min(weights,axis=1)>-1e-6]
    return vals.min() if top else vals.max()
for side in (-1,1):
    x=251+117*side
    y=64-22*side
    z=boundary(x,y)+2
    egg((x,y,z),(21,22,13),'crease',11,6,(80,64))
    egg((x,y,z+10),(14.6,17,11),'snow',12,7,(152,101),tilt=.22*side)
    sweep([(x-19,y-7,z+1,4.6),(x-9,y-20,z+3,5),(x+4,y-23,z+2,5),
           (x+18,y-13,z+2,3.6)],'lilac',6)
for j in range(8):
    x=198+14*j
    y=87-2.5*j
    egg((x,y,boundary(x,y)),(2.35,2.65,3.3),'pore',5,3)
sweep([(x,y,boundary(x,y),r) for x,y,r in
       [(265,96,2),(285,94,4.7),(295,90,5.8),(307,80,2)]],'carnelian',6)
sweep([(x,y,boundary(x,y)+r,r*.37) for x,y,r in
       [(269,96,2.3),(286,94,4.6),(296,90,5.5),(306,81,2)]],'crease',5)
for j in range(19):
    x=251+(j-9)*13
    y=boundary(x,105,True)
    egg((x,y,105),4.9+2*cos((j-9)/6),'bead',6,3,(35,25))
publish(s,__file__)
