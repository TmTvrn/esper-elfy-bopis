"""G718. A coat full of motes, a hand reaching out of the swarm."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'lank'))
from stitches import *

PAL={
 'hive':('241e25',.39,.3,'scale'),'face':('211c26',.42,.26,'scale'),
 'grain':('4b3a38',.28,.42,'plain'),'seed':('20171a',.24,.26,'plain'),
 'spark':('ff8d22',.2,.2,'spark'),'pupil':('352129',.21,.2,'onyx'),
 'plume':('ab8e77',.7,0,'frayed'),'collar':('c2aa8e',.75,.04,'wool'),
 'gold':('d99b30',.79,0,'wool'),'black':('3a2e2a',.83,.01,'wool'),
 'belt':('995935',.67,.03,'tweed'),'buckle':('e4ab58',.34,.58,'brass'),
 'shoe':('aa754d',.63,.01,'tweed'),'button':('e5d39e',.66,0,'plain'),
 'leather':('cd9a61',.7,0,'plain')
}
def glitter(ink,family,u,v,i,base,rough,metal):
    if family=='scale':
        u=u+.0037*np.sin(35*u+51*v)+.0019*np.cos(64*v-29*u)
        v=v+.0044*np.cos(47*u+19*v)+.0025*np.sin(65*v-62*u)
    c,h,ao,r,m,e=finish(ink,family,u,v,i,base,rough,metal)
    a=tau*(u-.5)
    x,y=np.sin(a),np.sin(pi*(v-.5))
    if family=='scale':
        f=round(c.shape[0]/8)*v
        g=round(c.shape[1]/6)*u+.5*np.floor(f)+.24*np.sin(f*3)
        speck=ellipse(g%1-.31,f%1-.24,.118,.089)
        c=mix(c,'e1cec0',.83*speck)
        h+=.34*speck
        if ink=='face':
            # Grin and fine vertical interruptions travel around the lower face.
            y0=y-.46+.15*x*x
            front=cut(np.cos(a)*6)*cut(12*(.84-abs(x)))
            arc=cut((.115-np.abs(y0))*40)*front
            c=mix(c,'07050e',arc)
            h-=.85*arc
            comb=cut((np.cos(59*a)-.2)*2)*cut((abs(y0)-.044)*18)*cut((.185-abs(y0))*24)*front
            c=mix(c,'b39174',.48*comb)
            h+=.72*comb
            for t in (-1,1):
                g=ellipse(x-.46*t,y-.095,.22,.2)*front
                c=mix(c,'0e0810',.96*g)
                h-=1.7*g
                e=mix(e,'f77a19',.25*g)
    if ink=='gold':
        # Painted leather binding follows the hem even as it slopes in depth.
        border=np.maximum(cut(35*(abs(x)-.65)),cut(70*(v-.758)))
        c=mix(c,'372935',border*cut(np.cos(a)*15))
        h+=.35*border
    if ink=='collar':
        grid=np.maximum(np.cos(30*a),np.cos(5*tau*v))
        relief=cut((grid-.83)*6)
        c=mix(c,'564235',.47*relief)
        h-=.46*relief
    return c,h,ao,r,m,e
s=Studio(PAL,glitter,'murmur',3230,.442)
egg,sweep,body=s.egg,s.sweep,s.body
def drift(p,a,i):
    x,y,z=p
    g=1.6*cos(13*a+1.4*i)
    return x+g*sin(a),y+g,z+g*cos(a)
# Trousers and long boots. One leg is placed well behind the reaching hand.
for j in (0,1):
    x=282+77*j
    z=21-73*j
    shoeX=x-39+37*j
    y=517-34*j
    knee=426-28*j
    body([(x+6,269,z*.39,0,0),(x+5,313,z*.62,32,33),(x+5,356,z,37,36),
          (x,knee-24,z,40,32),(x,knee-6,z,31,25),(x,knee,z,24,18),
          (x,knee+3,z,0,0)],'black',9,(133,125),.64,drift)
    sweep([(x+4,knee-20,z,18),(x,knee-1,z,23),(shoeX,knee+67,z+18,16),
           (shoeX,y,z+26,13)],'shoe',7,(98,134))
    step=1 if j else -1
    body([(shoeX,y-28,z+16,0,0),(shoeX,y-19,z+25,17,19),
          (shoeX+step*6,y-7,z+35,20,33),(shoeX+step*11,y+11,z+40,24,42),
          (shoeX+step*10,y+18,z+41,22,40),(shoeX+step*10,y+19,z+41,0,0)],'shoe',8,(111,104))
    egg((shoeX+step*3,y-10,z+45),(12,8,19),'hive',6,3,(117,59))
    for k in range(5):
        a=(k+.6)/5.5
        q=line((x,knee,z+24),(shoeX,knee+67,z+35),a)
        sweep([(q[0]-13,q[1]-4,q[2]-11,3.2),(q[0],q[1]+1,q[2]+1,2.9),
               (q[0]+12,q[1]+4,q[2]-11,2.6)],'button',3,(13,32),.5)
# Split riding coat and belt. One pocket swallows the far hand.
def cloth(p,a,i):
    x,y,z=p
    f=cos(9*a+.28*i)
    fall=max(0,(i-5)/2)
    return x+5*f*sin(a),y-29*sin(a)*fall+5*f*fall,z+8*f*cos(a)
body([(337,81,0,0,0),(337,102,0,65,59),(337,147,0,59,59),
      (331,201,0,48,42),(326,235,0,53,51),(323,283,0,72,61),
      (324,333,0,82,76),(322,354,0,85,74),(322,340,0,0,0)],
     'gold',16,(352,341),.74,cloth)
for t in (-1,1):
    sweep([(336+t*46,108,30,9),(336+t*39,158,48,9),(332+t*32,208,35,7.5),
           (330+t*40,269,57,8),(326+t*53,342-15*t,57,8)],'black',5,(43,142))
sweep([(329+52*cos(a),209-5*cos(a),48*sin(a),7,11) for a in np.arange(12)*tau/12],
      'belt',5,(40,194),.71,True)
sweep([(342,195,48,3),(366,193,46,3),(368,215,47,3),(346,220,50,3)],
      'buckle',4,(16,54),.62,True)
sweep([(355,210,44,8,5),(360,252,63,8,4),(363,292,74,7,4),(357,318,85,0)],'belt',5,(51,103))
sweep([(383,104,3,21),(408,126,2,15),(414,166,10,12),
       (407,201,11,9),(396,250,10,8),(390,264,5,13)],'hive',7,(115,212))
sweep([(384,239,-4,15),(394,254,8,16),(389,283,14,13)],'black',6,(44,71))
# The folded collar is a flared cup, with a cut-down front lip under the chin.
def bib(p,a,i):
    x,y,z=p
    lift=max(0,1-i*.17)
    return x, y+lift*(40*cos(a)-5*sin(a)+5*cos(3*a)), z
body([(345,95,2,0,0),(345,91,8,53,54),(340,82,10,76,80),
      (338,92,10,77,78),(338,125,8,70,74),(332,137,8,50,54),
      (332,142,0,0,0)],'collar',14,(314,121),.61,bib)
sweep([(331,115,0,34),(372,87,29,41),(386,64,43,35)],'hive',8,(116,88))
egg((388,62,41),(49,49,48),'face',16,10,(339,227),tilt=-.31,design=drift)
for side in (-1,1):
    p=(390+22*side,69-7*side,82)
    egg(p,(10.8,8.5,7.1),'pupil',8,4,(65,45),tilt=-.27)
    egg((p[0]+1,p[1],88),(4.65,4.35,3.5),'spark',6,4)
# A strongly foreshortened black arm spreads into a five-pronged palm.
sweep([(305,112,-5,34),(266,123,7,35),(211,156,51,26),
       (163,194,86,35),(149,222,119,37),(142,264,163,30),
       (143,289,187,39)],'hive',10,(226,338))
egg((137,291,185),(58,56,42),'hive',11,6,(236,185),design=drift)
paths=[
 [(121,276,187,27),(97,264,190,23),(75,259,196,17),(48,261,212,0)],
 [(99,307,185,21),(72,322,199,17),(41,361,219,18),(27,389,222,0)],
 [(127,322,192,21),(116,365,199,20),(127,423,206,19),(138,452,211,0)],
 [(155,319,195,22),(182,357,204,18),(214,398,202,18),(228,419,208,0)],
 [(174,308,179,18),(219,310,171,13),(252,312,175,13),(284,315,182,0)]]
for path in paths:
    mid=line(path[-2],path[-1],.49)
    tip=line(path[-2],path[-1],.79)
    sweep(path[:-1]+[(*mid[:3],path[-2][3]*.87),(*tip[:3],path[-2][3]*.56),path[-1]],'hive',7,(130,163))
# Actual black particles along the silhouette, on top of the procedural scale field.
def mote(p,r):
    x,y,z=p
    s.skin([[(x-r*.46,y-r*1.25,z)],[(x+r*cos(a),y,z+r*sin(a)) for a in np.arange(3)*tau/3],
            [(x+r*.7,y+r*1.49,z+.12*r)]],'grain' if int(x)%4==1 else 'seed',(9,12),.7)
rng=np.random.default_rng(7118)
for idx,(ink,sz,tri,_,_) in enumerate(s.parts.copy()):
    if ink not in ('hive','face') or sz[0]<125:continue
    normal=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])
    area=np.linalg.norm(normal,axis=1)
    cent=tri.mean(1)*np.array([1,-1,1])
    axis=normal[:,2]/area
    weights=area*(.042+(1.-abs(axis))**6)
    total=27 if ink=='face' else 26 if sz[1]>300 else 24 if sz[0]>200 else 7
    for k in rng.choice(len(area),total,replace=False,p=weights/weights.sum()):
        q=cent[k].copy()
        # Place the core of each solid grain into exactly one outer facet.
        q+=.6*normal[k]*np.array([1,-1,1])/area[k]
        if ink=='face' and 310<q[0]<442 and q[2]>65 and 48<q[1]<95:continue
        mote(q,rng.uniform(2.6,5.15))
publish(s,__file__)
