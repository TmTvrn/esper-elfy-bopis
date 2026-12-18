"""Hatchlantern G259, sculpted against casting/refs/hatchlantern.jpg."""
from pathlib import Path
from functools import lru_cache
from math import sin,cos,pi,sqrt,radians
import sys
import numpy as np
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import common as c

# All local points use the reference's picture coordinates. The last step
# converts down to up, keeps +Z forward, and accounts for winding once.
def arr(x): return np.asarray(x,dtype=float)
def norm(x): return x/max(np.linalg.norm(x),1.e-9)
def lerp(a,b,u): return a+(b-a)*u
@lru_cache(None)
def swatch(code):
    return arr(c.srgb(code))
def rgba(t):
    return swatch(t) if isinstance(t,str) else arr(t)
def mix(a,b,u): return lerp(rgba(a),rgba(b),u)
def fade(col,alpha):
    v=rgba(col).copy()
    v[3]=alpha
    return v
def scale(col,gain):
    v=rgba(col).copy()
    v[:3]=np.minimum(1,v[:3]*gain)
    return v

SUN=norm(arr([-.48,-.62,.76]))
def light(col,normal,gloss=0):
    n=norm(normal)
    d=np.dot(n,SUN)
    rgb=rgba(col).copy()
    # Soft wrap and a cool edge keep the silhouette readable on dark shelves.
    rgb[:3]*=.49+.57*max(0,(d+.30)/1.3)+.08*max(0,n[1])
    rgb[:3]+=(.055*max(0,-n[0])**4+.046*max(0,n[0])**6)*arr([.6,.84,1])
    rgb[:3]+=gloss*max(0,np.dot(n,HALF))**18
    return np.minimum(1,rgb)
HALF=norm(SUN+arr([0,0,1]))
EYE=arr([0,0,1])

class Mesh:
    def __init__(self):
        self.p=[];self.rgba=[];self.faces=[]
    def add(self,point,col):
        self.p.append(arr(point));self.rgba.append(rgba(col))
        return len(self.p)-1
    def tri(self,a,b,d,n=EYE,reverse=False):
        u=self.p[b]-self.p[a];v=self.p[d]-self.p[a]
        if np.dot(np.cross(u,v),n)<0:b,d=d,b
        self.faces.append((a,b,d))
        if reverse:self.faces.append((a,d,b))
    def quad(self,a,b,d,e,n=EYE,reverse=False):
        self.tri(a,b,d,n,reverse);self.tri(a,d,e,n,reverse)
    def result(self):
        xyz=arr(self.p)*arr([1,-1,1])
        return xyz,arr(self.rgba),np.asarray(self.faces,dtype=np.int32)[:,[0,2,1]]

    def skin(self,rings,caps=True):
        # rings contain triples (point, outward normal, shaded color).
        ids=[[self.add(p,k) for p,n,k in row] for row in rings]
        for j in range(len(ids)-1):
            for i in range(len(ids[j])):
                k=(i+1)%len(ids[j])
                n=sum(rings[l][m][1] for l in (j,j+1) for m in (i,k))
                self.quad(ids[j][i],ids[j][k],ids[j+1][k],ids[j+1][i],n)
        if caps:
            for j,l in [(0,1),(-1,-2)]:
                if isinstance(caps,tuple) and not caps[j]:continue
                axis=np.mean([x[0] for x in rings[j]],axis=0)-np.mean([x[0] for x in rings[l]],axis=0)
                for k in range(1,len(ids[j])-1):
                    self.tri(ids[j][0],ids[j][k],ids[j][k+1],axis)
        return ids

    def lathe(self,rows,n=12,point=arr,gloss=0,paint=None,phase=0,caps=True):
        # Each row = center x,y,z, horizontal and depth radii, base color.
        rings=[]
        for j,(x,y,z,w,d,tint) in enumerate(rows):
            a=rows[max(0,j-1)];b=rows[min(len(rows)-1,j+1)]
            dy=max(1.e-4,b[1]-a[1])
            ring=[]
            for i in range(n):
                angle=(i+phase)*2*pi/n;u=sin(angle);v=cos(angle)
                p=point([x+w*u,y,z+d*v])
                tangent=point([x+w*u+d*u,y,z+d*v+w*v])-p
                slope=((b[0]-a[0])*u+(b[2]-a[2])*v+(b[3]-a[3])*u*u+(b[4]-a[4])*v*v)/dy
                normal=norm(tangent-(point([x,y+1,z])-point([x,y,z]))*slope*(w+d)*.5)
                if w+d < 1.e-6:
                    normal=norm(point([x,y+(-1 if j==0 else 1),z])-point([x,y,z]))
                color=light(tint,normal,gloss)
                if paint:color=paint(j,i,p,normal,color)
                ring.append((p,normal,color))
            rings.append(ring)
        return self.skin(rings,caps)

    def ball(self,center,r,col,n=8,m=5,gloss=0,point=arr,paint=None):
        x,y,z=center;w,h,d=r if np.ndim(r) else (r,r,r)
        rows=[]
        for a in np.linspace(-pi/2,pi/2,m+1):
            rows.append((x,y+h*sin(a),z,w*cos(a),d*cos(a),col))
        return self.lathe(rows,n,point,gloss,paint,caps=False)

    def tube(self,path,radii,tint,n=6,gloss=0,paint=None,caps=True):
        # Parallel transport keeps the section stable through bends and curls.
        path=arr(path)
        if np.ndim(radii)==0:radii=[radii]*len(path)
        assert len(path)==len(radii)
        rings=[];side=None
        for j,(p,r) in enumerate(zip(path,radii)):
            a=max(j-1,0);b=min(j+1,len(path)-1)
            axis=norm(path[b]-path[a])
            if side is None:
                side=norm(np.cross(axis,EYE if abs(axis[2])<.91 else arr([0,1,0])))
            else:
                side=norm(side-axis*np.dot(side,axis))
            up=norm(np.cross(side,axis))
            slope=(np.mean(radii[b])-np.mean(radii[a]))/max(.01,np.linalg.norm(path[b]-path[a]))
            ring=[]
            w,d=(r,r) if np.ndim(r)==0 else r
            for i in range(n):
                angle=2*pi*i/n;u=sin(angle);v=cos(angle)
                q=p+side*(u*w)+up*(v*d)
                normal=norm(side*u*d+up*v*w-axis*(w+d)*.50*slope)
                color=light(tint,normal,gloss)
                if paint:color=paint(j,i,q,normal,color)
                ring.append((q,normal,color))
            rings.append(ring)
        return self.skin(rings,caps)

    def ribbon(self,points,widths,tint,reverse=False):
        """A narrow, tapered stroke modeled in the front plane of a part."""
        p=arr(points)
        if np.ndim(widths)==0:widths=[widths]*len(p)
        assert len(p)==len(widths)
        rows=[]
        for j,(center,w) in enumerate(zip(p,widths)):
            tangent=p[min(j+1,len(p)-1)]-p[max(j-1,0)]
            off=norm(np.cross(tangent,EYE))*w*.5
            rows.append([self.add(center+s*off,tint) for s in [-1,1]])
        for (a,b),(d,e) in zip(rows,rows[1:]):self.quad(a,b,e,d,EYE,reverse)
        return [a[0] for a in rows]+[a[-1] for a in rows[::-1]]

class Portrait:
    """Model small reliefs on the front of a custom head profile."""
    def __init__(self,m,center,angle,rows,n=18):
        self.m=m;self.center=arr(center);self.rows=rows
        self.cs=cos(radians(angle));self.sn=sin(radians(angle))
        self.profile=[arr(q) for q in list(zip(*rows))[:5]]
        m.lathe(rows,n,self.world,.04)
    def world(self,p):
        x,y,z=p
        return self.center+arr([self.cs*x-self.sn*y,self.sn*x+self.cs*y,z])
    def surface(self,x,y,d=0):
        X,Y,Z,W,D=self.profile
        t=np.interp(y,Y,X);z=np.interp(y,Y,Z)
        w=np.interp(y,Y,W);r=np.interp(y,Y,D)
        return self.world((x,y,z+r*sqrt(max(0,1-((x-t)/w)**2))+.76*d))
    def seat(self,ids,col):
        # Short walls join prominent enamel features to the skin in profile.
        m=self.m
        center=np.mean([m.p[k] for k in ids],0)
        seats=[m.add(m.p[k]-EYE*10,scale(col,.65)) for k in ids]
        for j,v in enumerate(ids):
            axis=(m.p[ids[j-1]]+m.p[v])*.5-center
            m.quad(ids[j-1],v,seats[j],seats[j-1],axis)
    def line(self,path,w,col,d,seat=False):
        ids=self.m.ribbon([self.surface(x,y,d) for x,y in path],w,col)
        if seat:self.seat(ids,col)
    def band(self,path,top,bottom,d,raise_mid=0,seat=False):
        ids=[]
        for x,a,b in path:
            row=[self.m.add(self.surface(x,a,d),top)]
            if raise_mid:
                row.append(self.m.add(self.surface(x,(a+b)/2,d+raise_mid),mix(top,bottom,.46)))
            row.append(self.m.add(self.surface(x,b,d),bottom))
            ids.append(row)
        for a,b in zip(ids,ids[1:]):
            for j in range(len(a)-1):self.m.quad(a[j],b[j],b[j+1],a[j+1])
        if seat:self.seat([p[0] for p in ids]+[p[-1] for p in ids[::-1]],top)
    def oval(self,x,y,w,h,col,d,n=10,angle=0,bottom=None,seat=False):
        center=self.m.add(self.surface(x,y,d+.15),mix(col,bottom or col,.50))
        loop=[]
        for a in np.arange(n)*2*pi/n:
            u=w*cos(a);v=h*sin(a)
            p=self.surface(x+u*cos(angle)-v*sin(angle),y+u*sin(angle)+v*cos(angle),d)
            loop.append(self.m.add(p,mix(col,bottom or col,.5+.5*sin(a))))
        for i,k in enumerate(loop):self.m.tri(center,loop[i-1],k)
        if seat:self.seat(loop,col)


# Cream enamel over burnished root wood, with warm amber accents.
BONE='d3ae8d'
MAPLE='b48164'
RUSSET='835040'
FIRE='fd781c'

def mask(m):
    # The nose and lips sit right of the skull axis. The outer shell of
    # the skull is also the back of the folded ears and cheek crests.
    p=Portrait(m,[358,98,35],-6,[
        (-7,-44,-6,14,19,'8d5b49'),(-5,-38,-5,31,33,'ab7256'),
        (-3,-25,-3,44,39,'c7926c'),(0,-10,-1,48,42,'d6b494'),
        (2,1,0,50,42,'d1a585'),(4,10,0,51,45,'e4c5a6'),
        (6,19,2,45,43,'e8c4a2'),(7,28,4,37,39,'c79270'),
        (9,38,6,31,36,'dbb58e'),(11,46,5,19,26,'bd805c'),
        (10,48,1,12,15,'835046')],16)

    # Two long, half-lidded eyes. Each tips up towards the outside.
    for s,x,w in [(-1,-9,16),(1,30,12)]:
        def band(rows,col,base,h,bulge=0,seat=False):
            p.band([(x+w*u,-4+a,-4+b) for u,a,b in rows],
                   col,base,h,bulge,seat)
        # Upper lids fade into the warm socket.
        band([(-1.3,1,1.3),(-1,-6,4),(-.60,-10,6),(-.12,-11,8),
              (.44,-10,8),(.9,-5,5),(1.19,1,1.4)],'7b433f','cc8460',1.6,1.05)
        band([(-1.26,1.4,2),(-.74,-1.4,4.95),(-.14,-3.55,5.25),
              (.37,-3.5,5.15),(.89,-1.9,3.95),(1.17,.35,1)],
              '2a1420','623438',3.2,.55,True)
        band([(-1,1.5,1.8),(-.48,-.65,3.25),(-.13,-1.3,3.65),
              (.39,-1.45,3.45),(.79,-.8,2.5),(1,.62,1.2)],
              'ffeac8','fff1cd',4.1,.45)
        p.oval(x+1.6,-3.25,4.2,4.25,'421c22',5.15,11,0,'bc541f')
        p.oval(x+1.95,-3.5,2.9,3.5,'271325',5.65,9)
        p.oval(x+.65,-4.8,1.2,1.3,'ffffc9',6.5,6)
        p.line([(x-w*1.28,-1.9),(x-w*.62,-5.42),(x,-6.66),
                (x+w*.52,-6.25),(x+w,-4.7),(x+w*1.21,-2.5)],
               [.2,2.35,2.5,2.1,2.2,.35],'341621',6.4)
        p.line([(x-w*.98,1),(x-w*.53,2.8),(x,3.58),(x+w*.57,2.6),(x+w*.92,1.6)],
               [.16,1.85,2.05,1.65,.12],'f2c69b',3.85)
    # Swept brows and two high cheek ridges make the smirk visible in shadow.
    p.line([(-34,-8),(-26,-20),(-15,-26),(-6,-27),(4,-21)],
           [.4,4.2,4.1,3,.6],'59312e',2.9,True)
    p.line([(19,-21),(23,-27),(32,-25),(37,-20),(42,-11)],
           [.5,3.5,4.15,3.1,.3],'63322c',2.8,True)
    p.line([(-46,5),(-34,.5),(-27,-1.8),(-23,-1.4)],[2.2,3.8,2.45,.2],'623832',3.5)
    p.line([(-42,10),(-31,6),(-24,4.7),(-18,5)],[.3,3,2.7,.25],'e8b383',2.3)
    p.line([(44,-3),(48,0),(50,5)],[.5,2.2,.2],'6c3635',3.6)
    # A compact carved bridge with a turned-up tip and dark nostrils.
    ridge=[(8,-12,1),(11,-6,5),(14,0,10),(17,4,12),(18,7.3,8)]
    m.tube([p.surface(x,y,d) for x,y,d in ridge],
           [3.2,4.5,5.6,6.5,4.4],'e9bd92',7,.04)
    m.ball(p.surface(16.5,6.4,8.6),(9.2,3.85,4.5),'e6ae88',8,4,.08)
    for x in [11.6,21.8]:p.oval(x,7.3,2.3,1.15,'4d2723',14.4,6)
    p.oval(15.3,3.8,2.65,1.06,'ffe0ad',17.7,6)
    # Thin upper lip, upward corners and a heavier lower lip.
    p.band([(-17,14.7,15.2),(-13,17.1,19.4),(-5,19.6,23),
            (4,19.5,24.5),(11,17.9,26.7),(17,17.6,27.7),(23,17.3,26.3),
            (30,18.8,22.4),(35,17.2,19.5),(39,14.5,15.1)],
           '733027','8e3b27',2.8,1.15,True)
    p.band([(-9,19.8,20),(-1,20.4,22.4),(7,18.35,21.6),
            (13,16.9,21),(17,17.7,21.5),(22,16.6,20.85),(30,18.5,19.4),(36,16.8,17)],
           'ba472b','ec8146',4.4,.5)
    p.band([(-4,22.1,22.5),(5,22.3,24.4),(13,22,26.2),(21,21.3,26),
            (28,20.7,23.9),(34,18.15,18.5)],'ee7451','cb4e2a',4.05,.93)
    p.line([(-18,14.4),(-12,18.8),(-4,21.45),(6,21.84),(15,21.15),(25,20.96),
            (33,18.57),(39,14.36)],[.2,2.05,2.35,2.13,1.85,1.7,2.15,.18],'3d1521',5.83)
    p.line([(-18,20),(-17,15),(-13,12)],[.1,2.15,.1],RUSSET,3.37)
    p.line([(9,23.45),(15,23.5),(19,23.4)],[.16,1.3,.18],'ffd693',6.3)
    p.line([(5,30.1),(14,30.8),(25,28.3)],[.1,2.35,.25],'8e5037',3)
    p.line([(-5,11),(-14,11.9),(-23,14.2),(-31,19.7)], [.2,2.3,2.6,.2],'ba815e',2.3)
    return p


def fold(m,rows,palette):
    # Six-point sections fold back around a narrow ridge and meet at a tip.
    rings=[]
    for j,(a,b,d) in enumerate(rows):
        a,b,d=map(arr,(a,b,d))
        width=np.linalg.norm(d-a)
        v=[a,lerp(a,b,.67)+EYE*width*.06,b,
           lerp(b,d,.59)-EYE*width*.095,d,lerp(a,d,.5)-EYE*width*.26]
        ctr=np.mean(v,0)
        row=[]
        for k,u in enumerate(v):
            n=norm(u-ctr)
            row.append((u,n,scale(palette[k],[1,.72,1.09,.67][j%4])))
        rings.append(row)
    m.skin(rings)

def fins(m):
    # Folded rear fans and smaller forward cheek points.
    outer=['a3492e','bc774c','d49e73','713428','642c22','754332']
    inner=['bd8567','c89574','edbb83','784330','794632','774531']
    fold(m,[
        ((343,46,7),(340,75,19),(320,124,-1)),
        ((326,25,-1),(319,63,17),(301,118,-4)),
        ((309,30,-9),(301,58,8),(285,106,-11)),
        ((291,41,-8),(288,66,7),(273,103,-19)),
        ((272,70,-12),(268,76,0),(252,102,-24)),
        ((228,100,-25),(226,101,-24),(228,102,-26))],outer)
    fold(m,[
        ((331,84,20),(318,102,27),(312,120,20)),
        ((304,62,8),(293,79,24),(292,113,2)),
        ((283,65,-2),(276,77,16),(271,104,-7)),
        ((260,77,-8),(249,87,3),(249,102,-15)),
        ((228,100,-23),(226,101,-22),(228,102,-24))],inner)
    fold(m,[
        ((380,70,14),(391,87,29),(387,123,19)),
        ((398,55,4),(399,82,23),(407,117,10)),
        ((407,73,2),(409,92,16),(411,115,1)),
        ((417,107,-8),(418,110,-6),(416,112,-8))],outer)
    fold(m,[
        ((340,102,71),(334,112,69),(336,128,58)),
        ((321,104,65),(318,115,65),(319,133,50)),
        ((300,114,48),(302,122,55),(307,132,40)),
        ((288,145,36),(287,147,38),(289,147,36))],
        ['975643','bf876e','cd9a76','8f5447','633738','895a50'])
    fold(m,[
        ((399,99,60),(400,111,57),(399,123,48)),
        ((408,96,43),(407,106,46),(406,119,37)),
        ((417,108,23),(418,110,24),(415,111,22))],inner)
    # Forehead band rises from the ear fold.
    m.tube([(309,96,43),(316,75,51),(328,62,49),(344,56,46),(359,59,53)],
           [3,5.5,6,5,1.2],'a85938',5,.02)
    m.tube([(376,62,55),(387,65,54),(396,71,51),(402,81,44)],
           [1,4,4.6,1],'9e583b',5,.02)


# Each section records center and two radii. The ribs share this profile.
SAC=arr([[340,224,-10,24,23],
         [349,242,-10,57,48],
         [353,264,-9,87,76],
         [351,293,-9,113,97],
         [346,328,-7,132,114],
         [342,364,-5,135,116],
         [337,395,-5,127,109],
         [335,423,-4,107,87],
         [332,445,-3,79,65],
         [324,462,-5,46,38],
         [319,472,-8,16,16]])
EGGS=[(357,280,28,25),
      (406,307,16,27),
      (293,310,34,27),
      (348,332,57,29),
      (405,356,54,32),
      (301,371,61,28),
      (256,351,12,28),
      (348,403,44,31),
      (288,406,0,24),
      (392,408,-4,26),
      (426,351,-39,26),
      (367,328,-45,33),
      (304,326,-40,29),
      (346,391,-51,31),
      (271,376,-48,23),
      (322,276,-30,21)]

def shell(y,a,extra=0):
    x,_,z,w,d=[np.interp(y,SAC[:,1],k) for k in SAC.T]
    return arr([x+(w+extra)*sin(radians(a)),y,z+(d+extra)*cos(radians(a))])

def egg(m,center,r,k=0,held=False):
    # Painted highlight and hot core leave each orange distinct in the cluster.
    def amber(j,i,p,n,col):
        t=np.dot(n,SUN)
        warm=mix(['bc3d10','a52f12','c3440b'][k%3],['ff8017','ff971f','ff6810'][k%3],
                 min(1,max(0,.72+.39*t-.32*n[1])))
        warm=mix(warm,'ffbe48',max(0,t)**3*.56)
        return mix(warm,'fff1bd',max(0,np.dot(n,HALF))**19*.80)
    m.ball(center,(r,r*1.015,r*.975),FIRE,10 if held else 7,6 if held else 4,paint=amber)

def pouch(m,g):
    for i,(x,y,z,r) in enumerate(EGGS):
        egg(m,(x,y,z),r,i)
    # A narrow central cradle fills the spaces between the front and rear
    # clutches. Its warm recesses keep the individual eggs easy to count.
    m.lathe([(350,255,-4,41,13,'67312b'),(351,312,-5,91,25,'763227'),
             (342,364,-6,103,30,'8e3921'),(335,411,-4,79,18,'72231f'),
             (327,445,-3,38,10,'6f3427')],7)
    def glass(j,i,p,n,col):
        edge=(1-abs(n[2]))**.78
        tint=mix('8e4026','6b3528',edge)
        tint=mix(tint,'ffc68f',max(0,np.dot(n,HALF))**15*.68)
        return fade(tint,.26+.54*edge+.12*max(0,np.dot(n,HALF))**14)
    g.lathe([(*row,'ffc196') for row in SAC],16,paint=glass)
    for path,width in [
        ([(289,-41),(304,-46),(328,-49),(342,-50)], [.5,7.6,5.6,.2]),
        ([(351,-51),(360,-51),(367,-51)],[1,3,.5]),
        ([(275,14),(286,19),(303,23)],[.1,3,.4]),
        ([(292,56),(310,61),(345,63)],[.4,5,.2]),
        ([(376,65),(392,63),(404,61)],[.4,2.8,.1])]:
        g.ribbon([shell(y,a,1) for y,a in path],width,fade('fff6db',.78))


def wood(m,points,widths,col=MAPLE,n=5,caps=False):
    def grain(j,i,p,n,col):
        shine=(.80,1.18,.56,1.13,.66,1.05,1,.81)[i%8]
        return scale(col,shine*(.72 if j%4==0 else 1))
    m.tube(points,widths,col,n,.025,grain,caps)

def rosette(m,x,y,z,r):
    # A deep central well, eight low flutes and a short backward collar.
    rings=[]
    for s,h,hi,lo in [(1.,-10,'995743','824737'),(.90,2,'d68b60','994b38'),
                      (.49,8,'e79963','793627'),(.19,2,'8d3b22','4e1f1e')]:
        ring=[]
        for i in range(16):
            a=2*pi*i/16
            u,v=sin(a),cos(a)
            rad=s*r*(.88 if i%2 else 1.)
            p=arr([x+u*rad,y+v*rad,z+h-(3.5 if i%2 else 0)])
            n=norm(arr([u*(s-.55),v*(s-.55),.22]))
            ring.append((p,n,light(hi if i%2==0 else lo,n)))
        rings.append(ring)
    ids=m.skin(rings,False)
    pit=m.add((x,y,z-2),'31101d')
    for j,k in enumerate(ids[-1]):m.tri(ids[-1][j-1],k,pit)

def torso(m):
    # Open struts leave daylight between the jaw and the swept shoulders.
    wood(m,[(341,124,1),(342,150,-10),(330,176,-16),(313,200,-16)],
         [15,12,14,21],RUSSET,6)
    for path,widths in [
        ([(338,127,28),(332,152,16),(317,174,14),(288,202,4)],[7,4,5,11]),
        ([(340,139,28),(341,158,9),(329,184,16),(313,209,25)],[4,3,4,8]),
        ([(351,135,38),(350,158,25),(339,181,31),(334,209,39)],[6,3.5,4,7]),
        ([(369,132,39),(362,159,24),(353,185,21),(358,215,36)],[8,4.5,5,9]),
        ([(385,130,21),(372,150,4),(362,173,-5),(388,211,5)],[7,5,5,11]),
        ([(348,133,-1),(331,157,-21),(296,172,-24),(264,202,-13)],[8,7,7,12])]:
        wood(m,path,widths,'b47958',4)
    m.lathe([(333,181,-11,27,21,RUSSET),(333,197,-11,64,37,MAPLE),
             (333,219,-9,79,51,'be8762'),(339,242,-10,67,56,RUSSET),
             (348,261,-10,59,47,'633327')],9)
    # Swept shoulder blades and the tall arch behind the left arm.
    wood(m,[(294,215,-43),(279,174,-59),(258,140,-71),(242,144,-76),
            (222,195,-78),(239,240,-77),(219,268,-61),(222,316,-49),(245,359,-41)],
         [12,8,12,9,9,11,9,12,12],'a36c50',5)
    wood(m,[(223,303,-49),(237,263,-56),(230,207,-65),(256,192,-56),(282,196,-26)],
         [5,4,4,5,8],'844333')
    wood(m,[(274,230,-12),(269,211,0),(277,201,12),(289,206,20),
            (298,230,34),(312,257,47),(307,281,60)],
         [18,24,20,17,12,6,3],'bf8966',7)
    wood(m,[(300,243,26),(284,207,24),(265,195,13),(240,188,8)],
         [6,15,13,.8],BONE,6,(False,True))
    wood(m,[(384,233,9),(396,211,6),(407,194,-3),(415,182,-9)],
         [18,24,17,4],BONE,7,(False,True))
    wood(m,[(398,197,2),(402,224,24),(393,244,33),(397,273,53)],
         [6,8,6,3],'ac7252')
    for path,w in [
        ([(284,200,17),(308,219,33),(345,242,50)], [6,4,8]),
        ([(302,194,14),(318,210,31),(341,220,45),(356,231,48)],[6,4,5,8]),
        ([(349,238,48),(333,248,48),(314,265,58),(299,283,66)],[9,7,6,4]),
        ([(399,200,17),(384,219,35),(381,235,44)],[7,4.5,6])]:
        wood(m,path,w,'c5906e',4)
    # A pair of star-shaped knots anchor the chest and the pointed roots.
    rosette(m,366,235,49,23)
    m.lathe([(318,447,-8,39,34,RUSSET),(318,468,-6,40,36,MAPLE),
             (316,486,-6,26,20,RUSSET)],9)
    rosette(m,319,469,34,27)
    wood(m,[(293,455,10),(299,484,6),(291,510,11),(302,528,9)],
         [12,10,9,.6],MAPLE,6,(False,True))
    wood(m,[(340,454,9),(332,484,9),(335,508,14),(324,527,3)],
         [10,11,9,.6],MAPLE,6,(False,True))


def ribs(m):
    # Curves tighten near the lower knot. The two front rails splay to
    # leave a clear view of the orange eggs through the full glass volume.
    for a,b,d,r in [(-94,-82,-53,5.5),(-69,-60,-34,4),(-32,-30,-17,4),
                    (-13,-4,2,2.6),(16,31,30,3.2),(46,65,54,4),
                    (82,91,101,4.5),(136,131,122,4),(196,187,192,5),(225,233,241,4)]:
        ys=[238,265,294,328,364,395,423,445,468]
        ang=[a,(2*a+b)/3,(a+3*b)/4,b,b,(b+d)/2,(b+3*d)/4,d,d]
        path=[shell(y,u,1) for y,u in zip(ys,ang)]
        wood(m,path,[r*s for s in (1.69,1.38,1,.87,.76,.9,.92,1.08,1.35)],
             'b07b5a' if a!=16 else 'c4895d',4)
    # One fork pushes across the front. The other reaches down off the rim.
    wood(m,[shell(y,a,1) for y,a in [(293,-30),(324,-14),(350,6),(376,27),(396,34)]],
         [5,3.3,2.9,3.8,3.2],'c79170')
    wood(m,[(282,223,-1),(289,280,28),(262,295,24),(213,315,11),
            (202,344,21),(223,362,26),(244,396,30),(269,431,23),(274,472,18),
            (262,488,12),(259,507,13)],
         [13,9,7,10,11,9,8,6,6,6,.7],'a87051',5,(False,True))
    wood(m,[(212,315,8),(234,310,21),(249,295,18),(251,255,14),(246,212,9)],
         [4,6,6,4,7],RUSSET)
    wood(m,[(268,431,22),(286,444,44),(305,455,41),(315,472,30)],
         [6,5,6,7],'ba8264')


def arms(m):
    # The upward hand cups a single egg with independent, hooked digits.
    wood(m,[(278,216,-5),(241,205,-8),(196,189,-12),(154,170,-9),
            (121,158,-6),(126,138,0),(141,87,14),(146,65,25)],
         [21,14,10,11,18,13,10,13],'b77d5e',6)
    wood(m,[(246,204,4),(200,189,-2),(158,172,-1),(118,159,8),(132,128,8)],
         [5,3.8,3,4,2],'cf976a')
    wood(m,[(144,76,17),(149,53,24),(160,32,29),(173,22,32)],
         [11,13,11,8],'ad7152',6)
    egg(m,(203,43,34),28.5,0,True)
    for path,w in [
        ([(151,61,18),(169,62,10),(183,57,8),(194,44,10)], [8,8,5,.75]),
        ([(156,36,20),(177,19,16),(201,10,26),(221,20,37),(229,27,38)],[8,6,5,4,.6]),
        ([(150,57,32),(160,34,40),(172,17,46),(188,21,54),(202,36,62)],[7,7,7,5,.5]),
        ([(151,56,34),(159,38,41),(170,31,50),(183,36,57),(195,43,63)],[6,5,4,4,.6])]:
        wood(m,path,w,'ad684b',4,(False,True))

    # Opposite elbow flares outward, fingers wrapping the near glass wall.
    wood(m,[(399,208,-12),(421,236,0),(451,262,11),(478,287,28),
            (490,301,37),(484,323,49),(463,360,68),(445,388,88)],
         [18,13,9,11,17,14,10,12],'b77f62',6)
    wood(m,[(447,380,84),(440,391,88),(422,398,97),(405,400,100)],
         [10,15,14,9],'b47a58',6)
    for path,w in [
        ([(435,394,97),(411,383,103),(396,376,109),(383,376,112),(364,383,115)],
         [9,7,6,4.5,.6]),
        ([(432,394,97),(407,402,105),(377,413,103),(357,416,96),(337,412,93)],
         [8,7,5.5,4,.8]),
        ([(436,400,92),(409,413,99),(371,430,85),(354,434,80),(337,431,78)],
         [7,7,5.3,4,.7]),
        ([(433,400,87),(410,421,85),(381,440,68),(367,445,67),(353,445,64)],
         [6,6,5,4,.8]),
        ([(435,394,84),(421,419,74),(393,442,59),(376,452,52),(366,453,45)],
         [7,6,5,4,.6])]:
        wood(m,path,w,'be8164',4,(False,True))


def legs(m):
    wood(m,[(233,349,-36),(211,382,-32),(199,415,-30),(179,445,-24),
            (168,462,-13),(174,483,-4),(176,527,0),(175,544,2),
            (167,575,13),(159,594,21)],
         [17,15,9,11,21,13,6.5,10,10,14],'aa7156',6)
    wood(m,[(428,394,-32),(451,433,-42),(464,452,-46),(442,471,-37),
            (414,504,-29),(414,515,-19),(434,538,-8),(445,554,9)],
         [13,13,20,10,7,11,7,15],'a97056',6)
    # Flattened feet and spread, tapering claws. The nearer knee is lower.
    for q,w in [
        ([(165,578,15),(151,591,29),(126,598,33),(108,617,42)],[8,10,9,.72]),
        ([(165,581,22),(158,595,35),(149,609,47),(142,633,63)],[8,10,11,.85]),
        ([(164,580,20),(169,595,29),(178,606,37),(183,626,45)],[7,9,8,.7]),
        ([(435,540,-3),(441,557,16),(449,568,38),(454,589,53)],[8,12,8,.76]),
        ([(440,546,-2),(458,561,13),(481,573,27),(497,592,36)],[9,10,10,.8]),
        ([(444,550,-5),(468,556,2),(497,560,6),(516,573,14)],[9,8,7,.75])]:
        wood(m,q,w,'b78266',4,(False,True))


def build(source):
    m=Mesh()
    g=Mesh()
    mask(m)
    fins(m)
    pouch(m,g)
    torso(m)
    ribs(m)
    arms(m)
    legs(m)
    return [m.result(),g.result()]

if __name__=='__main__':
    c.run('hatchlantern',build)
