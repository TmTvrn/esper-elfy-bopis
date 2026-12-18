"""Mira Shoal, G661. Sculpted against casting/refs/mira_shoal.jpg."""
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

    def dot(self,x,y,z,w,h,col,n=6,angle=0):
        ids=[]
        for t in np.arange(n)*2*pi/n:
            u=w*cos(t);v=h*sin(t)
            ids.append(self.add((x+u*cos(angle)-v*sin(angle),y+u*sin(angle)+v*cos(angle),z),col))
        for j in range(1,len(ids)-1):self.tri(ids[0],ids[j],ids[j+1])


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
    def spike(self,a,b,end,col,d):
        ia,ib,ic=[self.m.add(self.surface(x,y,d),col) for x,y in [a,b,end]]
        self.m.tri(ia,ib,ic)


def expression(m):
    # Turn the skull on the neck. The magazine smile, wink and open eye
    # are registered in this local frame, not printed on a billboard.
    head=Portrait(m,[321,103,22],17,[
        (0,-62,-4,12,18,'4e9a9f'),(0,-48,-5,40,39,'65b7b6'),
        (0,-31,-4,53,50,'73cccc'),(0,-12,-2,55,53,'85dcd2'),
        (1,3,-1,54,54,'83dcca'),(1,17,0,51,52,'94e2cc'),
        (2,30,1,44,48,'a3e0ca'),(3,42,1,34,42,'99d9c9'),
        (3,52,3,21,32,'79c8bf'),(3,57,4,8,20,'5fadae')],20)
    dark='26162e'
    # Brows and blush
    for s in [-1,1]:
        head.oval(2+31*s,13,12,7,'eba590',1.30,10,.04*s,'a4dbbe')
    head.line([(-42,-14),(-38,-19),(-31,-24),(-25,-25),(-15,-23),(-8,-19)],
              [.4,3,4.5,4.8,4,1],'22505c',2.4,True)
    head.line([(11,-14),(17,-19),(25,-23),(31,-24),(38,-21),(44,-16)],
              [.5,3,4.6,4.8,3,0.4],'22505c',2.4,True)
    # The open eye looks across her swirling bubbles. The sweep of the
    # upper rim and three lashes give it a different contour from the wink.
    head.band([(-42,-6,-5),(-38,-12,-1),(-31,-16,3),(-23,-16,3),(-14,-12,4),(-8,-5,5),(-6,3,6)],
              'bd4b58','ffad94',1.85)
    head.band([(-41,-4,-3),(-36,-9,4),(-30,-12,7),(-23,-12,9),(-16,-9,9),(-10,-5,8),(-6,5,7)],
              dark,'5b2b3a',2.8,1.1,True)
    head.band([(-38,-3,-2),(-34,-7,2),(-29,-9,5),(-23,-9,7),(-16,-6.5,7),(-11,-2,6.6),(-7,5.5,6)],
              'fff5ea','fbffdd',4.0,1.1)
    head.oval(-24,-1.65,9.4,9.8,'0e2538',5.75,16,seat=True)
    head.oval(-24,-1.8,7.7,8.2,'115075',6.5,16,0,'49dfcf')
    head.oval(-24.6,-2.8,5.9,6.4,'090e22',7.15,14)
    head.oval(-27.65,-6.3,2.75,2.8,'ffffff',7.9,9)
    head.oval(-21,1.0,1.25,1.28,'bcffff',7.95,6)
    head.line([(-43,-7),(-37,-7),(-31,-10.6),(-24,-11.6),(-16,-9),(-10,-4),(-6,6)],
              [.1,3,4.3,4.5,3.6,2.5,.4],dark,7.4)
    for x,y in [(-36,-6),(-32,-9),(-28,-10.7)]:
        head.spike((x-3,y),(x+.8,y+1),(x-7,y-7.8),dark,7.65)
    # Crescent of closed coral lid and upturned lashes
    head.band([(10,5,6),(14,-1,4),(19,-5,3),(25,-7,2),(31,-6,2),(37,-3,2),(42,0,1)],
              'e66070','ffb197',2.55,1.05,True)
    head.line([(10,7),(16,3),(23,1),(30,.7),(37,1.6),(43,-.6),(47,-5)],
              [.8,3.3,4.5,5,4.7,2.8,.2],dark,4.75)
    for x,y in [(32,1),(36,1.5),(40,1)]:
        head.spike((x-2,y),(x+2,y+.4),(x+5.4,y-6.3),dark,5)
    head.line([(16,7),(25,5.7),(31,6.7),(37,5.5)],[.2,1.3,1.1,.1],'dcf3ce',3.1)
    # Tiny raised nose and warm, three-beat cheek freckles.
    nose=head.surface(3.3,16.3,2.2)
    m.ball(nose,(7,4.5,4),'eda58d',8,3,.12)
    for x in [-.4,7]:head.oval(x,18,1.55,.95,'8d4556',6.9,5)
    head.oval(1.6,14.2,2.1,.9,'ffedd4',7.4,6)
    for s in [-1,1]:
        for k,(u,v,w) in enumerate([(12,12,1.25),(17,15,1.35),(21,12.5,1.8),(26,15.5,1.45),(31,11.5,1.7),(34,15,1.1),(38,10,1.2)]):
            head.oval(2+s*u,v+.6*s,w,w*.86,'ffe89b' if k%2 else 'fff3c3',3.05,5)
    # Sculpt the coral lip, dark pocket, two little pointed teeth and tongue.
    head.band([(-17,27,27.4),(-12,28,34),(-5,28.6,39.6),(3,28,42),(11,28.2,40),(18,25,35),(22,23,23.4)],
              '9b3a52','ff8a82',2.9,1.75,True)
    head.band([(-18,25,26),(-12,28,32),(-5,29.7,36),(3,30,39),(10,29,37),(17,25.6,32),(23,22,22.3)],
              '2c1220','761a34',4.9,1,True)
    head.band([(-6,29.8,30.2),(0,30,33),(7,29,32.5),(14,27,28.5),(16,26,26.2)],
              'fff3d2','fff8eb',6.3)
    head.spike((-12,28.5),(-6,30),(-8,34.3),'fff9ed',6.55)
    head.spike((11.5,28.3),(16.4,26.4),(14.8,31.7),'fff9ed',6.55)
    head.band([(-6,36,36.3),(-2,35,37),(4,35,39),(10,36.4,36.6)],'ff6a79','fda597',6.7)
    head.line([(0,40.5),(4,41),(9,39.5)],[.3,1.4,.2],'ffdbb6',5.35)
    return head


def hair(m,head):
    # Curled locks ride over a continuous cap. Dark roots, a lighter leading
    # edge, and a pink turn at each tip make the waves read from the aisle.
    def glaze(j,i,q,n,col):
        if q[1]>103:col=mix(col,'d7769c',min(1,(q[1]-103)/65))
        return col
    m.lathe([(307,15,-2,15,20,'54baca'),(312,23,-7,43,37,'348e9d'),
             (313,53,-9,70,51,'30778d'),(311,94,-15,82,55,'376d85'),
             (301,133,-20,78,49,'2d617b'),(300,160,-22,60,28,'9b547a'),
             (302,169,-26,33,21,'db7d94')],12,paint=glaze)
    def lock(path,widths,shade='26879b',tips='f597a6',n=6):
        def tint(j,i,q,v,col):
            level=j/(len(path)-1)
            base=mix(shade,tips,max(0,(level-.51)*1.91))
            if i==0:base=mix(base,'c0f8ef',.55)
            if q[2]<-40 and i==3:base=mix(base,'aaf1e1',.31)
            if i==1:base=mix(base,'79d8d6',.16)
            if i==n-2 and q[2]>-40:base=scale(base,.54)
            return light(base,v,.36)
        m.tube(path,widths,shade,n,paint=tint,caps=(False,True))
    # Part and crest
    lock([(353,51,20),(349,35,23),(334,25,25),(311,24,26),(290,39,27),(265,44,21),(244,55,10)],
         [9,14,16,15,13,11,2],'32849a','66b4dc')
    lock([(352,65,50),(353,44,49),(338,32,50),(321,32,55),(303,42,60),(292,55,63),
          (275,63,59),(255,63,54),(243,55,40),(246,46,27)],
         [2,12,14,15,14,12,11,9,6,1],'257f92','70c2da',7)
    lock([(354,73,38),(361,54,46),(372,51,44),(381,61,33),(385,79,30),
          (398,89,31),(407,85,30),(410,77,22)],[2,10,12,12,10,7,4,.6],'2c8099','adccf2')
    # Locks around the ears and temples
    lock([(273,52,36),(249,73,46),(250,88,52),(267,102,51),(269,118,51),(258,130,49),
          (243,127,46),(242,118,43),(249,114,45)],[11,12,9,8,6,5,4,2,.4],'4b9fc1')
    lock([(248,59,-9),(228,84,-6),(226,108,-4),(218,122,4),(224,138,5),
          (238,146,10),(243,137,16),(236,130,13)],[12,14,14,10,8,6,3,.4],'458eac')
    lock([(248,83,5),(254,104,6),(244,123,12),(246,144,17),(257,152,11),(268,147,10),(267,140,13)],
         [14,13,12,10,6,3,.6],'306682')
    lock([(376,83,30),(368,106,35),(374,127,41),(387,137,38),(390,151,36),
          (380,160,38),(368,158,36),(366,151,34)],[10,10,8,7,6,5,3,.6],'348694')
    lock([(374,87,0),(393,105,-3),(390,124,-3),(398,140,6),(394,156,9),(382,166,11),(379,176,12)],
         [12,14,14,12,8,5,.6],'265475')
    lock([(363,106,6),(356,133,11),(367,151,17),(361,167,18),(345,169,15),(339,161,14),(341,153,11)],
         [10,12,9,7,5,3,.6],'316287')
    # Rear silhouette continues the curl pattern around the back.
    for k in range(4):
        x=241+k*39
        z=-60+abs(1.5-k)*11
        lock([(312,24,-27),(x+20,41,z+8),(x+3,68,z-8),(x+6,95,z-11),
              (x-9,123,z-10),(x-5,149,z-4),(x+12,163,z+1),(x+24,157,z+9)],
             [9,16,19,20,18,13,8,1.5],['517f9c','35768a'][k%2],n=5)
    # Enamel glints on the forelock
    m.ribbon([(279,27,41),(296,18,41),(315,18,42),(326,23,43)],[.1,2,3,.1],'adf6ec')
    m.ribbon([(293,51,75),(305,39,75),(320,32,71),(334,33,66)],[.1,2.5,2,.2],'a5e4df')
    m.ribbon([(366,52,56),(376,54,52),(382,66,47)],[.2,2,.2],'c4e4ff')

def fin(m,root,edge,spines):
    # Two curved surfaces meet on the scalloped edge. Each ray grows out
    # of a shared root, with a pale hard spine over a rose-coloured web.
    root=arr(root);edge=arr(edge)
    for side in [1,-1]:
        origin=m.add(root+[0,0,side*2.8],'52aea9' if side>0 else '417c8d')
        prev=None
        for i,p in enumerate(edge):
            peak=i in spines
            a=lerp(root,p,.62)+arr([0,0,side*(6 if peak else 2)])
            col=('c6d9c2' if peak else 'd9a3ae') if side>0 else ('aeacc1' if peak else '8f779c')
            b=m.add(a,col)
            d=m.add(p,'ffa990' if peak else 'ff7d89')
            if prev:
                f,g=prev
                m.tri(origin,f,b,EYE*side)
                m.quad(f,g,d,b,EYE*side)
            prev=b,d
            if peak and side==1:
                m.ribbon([root+[0,0,3.5],a+[0,0,1],p+[0,0,.4]],[2.9,1.6,.2],'fff2bd')

def ears(m):
    fin(m,(273,101,33),[(262,75,27),(246,54,24),(233,19,17),(225,48,16),
             (204,57,17),(216,69,21),(202,92,23),(220,92,25),(217,109,25),
             (234,102,27),(252,99,28),(268,114,35)],{2,4,6,8,10})
    fin(m,(368,123,30),[(373,106,31),(399,104,29),(429,87,15),(423,109,19),
             (431,124,21),(416,131,22),(413,151,19),(399,150,21),(392,168,20),
             (385,148,22),(375,137,27)],{2,4,6,8})


SEA='72cebd'
IVORY='ffe5bd'
HEM='dfb988'
SHADOW='bf8d69'
ROSE='f2585b'
CLOTH='385681'
TRIM='80a1c5'
BRASS='eab452'

def torso(m):
    # A shortened coral vest under an open knitted shrug.
    m.lathe([(296,135,-2,18,16,'66b7aa'),(292,157,1,21,19,'67bda9'),
             (282,177,2,24,22,SEA),(277,187,4,44,28,SEA),
             (271,207,7,49,36,'8fdbca'),(263,225,8,49,38,SEA),
             (259,245,8,45,36,'7dbfad')],10,caps=False)
    m.lathe([(269,206,3,49,33,ROSE),(265,221,8,54,41,'ff7968'),(261,241,9,56,45,ROSE),
             (260,257,6,53,39,'d74348'),(261,272,3,45,33,'f46254'),
             (266,287,1,42,31,'ec5046'),(269,306,0,42,30,'cd403d'),
             (269,310,0,41,29,'ff6d59')],12,caps=False)
    # Rounded neckline inset. A raised binding follows the rolled edge.
    m.lathe([(264,201,21,35,13,SEA),(262,211,32,35,14,'9fdac1'),
             (259,222,40,31,12,'96d6be'),(259,228,43,21,9,'89c9ae')],10,caps=False)
    m.ribbon([(221,211,38),(234,222,47),(245,228,54),(259,231,55),(276,228,53),(291,217,47),(300,205,43)],
             [2,4,4,4,4,4,3],'ff9b79')
    m.lathe([(270,291,0,39,24,SEA),(272,309,0,42,30,SEA),(273,326,1,47,34,SEA)],9,caps=False)
    # Body of the cardigan and two rolled front edges.
    m.lathe([(280,164,-17,42,23,IVORY),(278,182,-14,68,31,'eccda2'),
             (268,229,-19,68,29,'eeceaa'),(268,259,-15,56,29,IVORY),
             (269,284,-15,49,28,'eabf8e'),(271,303,-11,47,24,HEM)],10)
    def weave(j,i,p,n,col):
        return scale(col,.86 if i%2==1 else 1.06)
    m.tube([(266,164,0),(237,177,7),(222,201,14),(208,230,22),(208,253,19),
            (221,282,11),(229,295,4)],[18,24,19,17,15,13,10],IVORY,8,paint=weave,caps=False)
    m.tube([(315,172,-1),(327,196,12),(316,217,22),(308,242,23),
            (302,271,21),(300,289,16),(304,297,10)],[25,28,25,23,20,18,14],IVORY,8,paint=weave,caps=False)
    right=[(324,175,19),(311,194,36),(294,218,44),(278,243,50),(273,266,46),(275,290,37),(278,307,33)]
    left=[(255,160,12),(233,179,27),(214,206,36),(203,230,43),(203,253,38),(213,274,33),(227,297,24)]
    m.tube(right,[11,12,12,11,11,10,9],'ffebc5',7)
    m.tube(left,[8,8,8,7,7,6,6],'ffe7be',6)
    # Little knitted ridges on the shawl collar.
    for path,w,d in [(right,9,11),(left,6,7)]:
        for u,v in zip(path,path[1:]):
            a,b=arr(u),arr(v)
            cross=norm(np.cross(b-a,EYE))*w
            for k in range(4):
                p=lerp(a,b,.05+k*.24)+arr([0,0,d+.2])
                m.ribbon([p-cross,p+cross],1.4,'d2a779')
    for x,y,z in [(276,255,59),(274,277,54),(276,299,47)]:
        m.dot(x,y,z,6.3,6.1,'ad754b',9)
        m.dot(x,y,z+.6,5.3,5.2,'f5d3a8',9)
        for a in [-1.4,1.4]:m.dot(x+a,y,z+1,.85,1.3,'976543',4)
    # Sleeves, then a coiled cuff made of two padded rolls.
    for s,path in [(1,[(328,184,-9),(342,192,0),(346,211,6),(345,233,8),(343,248,6),(344,266,2)]),
                   (-1,[(248,173,-11),(229,179,-8),(215,201,-5),(207,224,0),(202,243,-2),(200,262,-4)])]:
        m.tube(path,[16,25,29,26,22,17],'f3d3a9',10,paint=weave)
        for t in [0,1]:
            x,y,z=path[-2]
            a=arr([x,y+13*t,z])
            m.tube([a+(-3*s,-8,0),a,a+(3*s,8,0)],
                   [23-2*t,30-2*t,23-2*t],'ffdeb0',9,paint=weave)

def arms(m):
    # One hand tucked behind the hip. The other balances the five bubbles.
    m.tube([(344,248,-4),(347,279,-12),(348,304,-20),(340,321,-30),
            (322,329,-28),(307,316,-20)],[17,18,15,13,11,6],SEA,7,caps=False)
    fin(m,(351,304,-18),[(355,263,-19),(380,277,-25),(376,288,-22),(391,306,-23),
            (378,313,-16),(371,335,-20),(362,327,-20),(349,340,-19),(339,326,-23)],{1,3,5,7})
    m.tube([(203,242,0),(201,267,6),(192,281,12),(182,278,20),
            (170,259,31),(162,237,41),(155,216,48)],[16,17,16,16,16,13,9],SEA,8,caps=False)
    fin(m,(175,267,23),[(157,233,32),(141,251,24),(147,263,26),(134,283,21),
            (151,290,23),(162,310,17),(176,308,18),(194,320,14),(189,288,19)],{1,3,5,7})
    m.ball([143,208,51],(23,14,11),'80d4c4',8,4,.09)
    digits=[[(151,213,53),(151,196,54),(146,179,50),(141,167,50),(136,164,49)],
            [(142,203,52),(124,197,53),(109,185,51),(96,183,48)],
            [(137,209,53),(117,207,55),(100,198,56),(85,195,51)],
            [(140,212,55),(123,217,57),(108,214,57),(95,217,58)]]
    for finger in digits:
        def tips(j,i,p,n,col):
            return light(mix('8dddc9','ff8f88',(j/(len(finger)-1))**1.5),n)
        m.tube(finger,np.linspace(6,1.45,len(finger)),SEA,5,paint=tips,caps=(False,True))
    # Membranes between the spread fingers
    for finger,other in zip(digits,digits[1:]):
        a,b,d,e=[m.add(arr(p)+[0,0,1],k) for p,k in zip(
            [finger[0],finger[2],other[2],other[0]],['83d6cd','ffa299','ffb3af','85dfcf'])]
        m.quad(a,b,d,e,EYE,True)


def shorts(m):
    # Slightly tipped waist, cut-off legs, curved pockets and brass rivets.
    def lean(p):
        x,y,z=p
        return arr([x,y+.09*(x-267),z])
    m.lathe([(269,310,0,42,32,'253b61'),(269,317,0,51,38,CLOTH),
        (269,330,0,62,40,'324972'),(268,354,0,77,45,'48658e'),
        (265,374,0,64,42,'304475'),(266,382,0,48,35,'283559')],12,lean,caps=False)
    m.lathe([(268,309,0,45,35,TRIM),(269,313,0,51,38,'3b5781'),(268,325,0,62,41,'314974'),
             (268,328,0,62,41,TRIM)],12,lean)
    for x,y,z,r,s in [(227,371,5,36,-1),(306,380,7,44,1)]:
        def slope(p):
            U,V,W=p
            return arr([U,V-.17*s*(U-x),W])
        m.lathe([(x,y-37,z,28,35,CLOTH),(x,y-17,z,r+3,43,CLOTH),
                 (x+3*s,y+4,z,r+2,42,'2e426a'),(x+4*s,y+9,z,r,41,CLOTH)],9,slope,caps=False)
        m.lathe([(x+2*s,y-3,z,r+3,44,'5c82af'),(x+3*s,y,z,r+4,45,TRIM),
                 (x+5*s,y+13,z,r+2,43,'7196b7'),(x+5*s,y+15,z,r,41,'47698c')],10,slope)
    m.dot(250,321,42,5.2,5.1,'bd8147',8)
    m.dot(249,320,43,4.2,4.2,'ffe093',8)
    m.ribbon([(250,327,43),(251,353,50),(261,363,51),(267,366,49)],[1.5,1.3,1.3,.8],'bf915f')
    m.ribbon([(271,316,43),(275,332,45)],7,'6984ac')
    m.ribbon([(271,328,45),(285,343,52),(305,349,51),(327,344,44),(333,334,37)],
             [1.8,2,2,1.5,.7],'b58f68')
    m.ribbon([(199,330,33),(211,333,44),(220,331,46),(230,322,41)],1.4,'ceb487')
    for p in [(211,333,45),(286,342,53),(326,343,45),(229,316,41)]:
        m.dot(*p,2,2,BRASS,6)
    for x,y,z in [(206,348,40),(218,361,48),(231,350,49),(292,363,53),(311,357,53),(322,367,54),(334,352,43)]:
        m.dot(x,y,z,1.5,1.6,'b9d1e3',4)

def legs(m):
    # Curved, crossed hip line. Left knee is further from the viewer.
    m.tube([(218,360,0),(223,382,0),(232,410,5),(247,433,10),
            (251,446,8),(256,465,1),(264,497,-11),(270,516,-16)],
           [24,32,29,20,19,22,15,14],'90d1bd',9,.03,caps=False)
    m.tube([(298,369,7),(310,391,12),(324,419,17),(347,454,22),
            (364,470,18),(379,493,14),(396,532,9),(400,553,8)],
           [31,37,32,20,24,23,15,14],'94cfbd',9,.03,caps=False)
    def boot(ankle,direction):
        x,y,z=ankle
        def pose(p):
            i,j,k=p
            return arr([x+.86*i+direction*.51*k,y+j,z+.86*k-direction*.51*i])
        yel='f3ad30'
        m.lathe([(0,-28,-2,19,20,'a66631'),(0,-23,-2,21,22,'ffce59'),
                 (0,-20,-2,20,21,'ffb72e'),(0,-5,-1,16,18,yel),
                 (0,8,2,18,20,'f5bb43'),(0,19,12,20,33,'ef9b1c'),
                 (0,31,23,23,43,'ffbd33'),(0,44,23,24,44,'ffc546')],10,pose,.14,caps=False)
        m.lathe([(0,41,24,24,44,'fed762'),(0,45,24,25,45,'e79620'),
                 (0,55,24,24,45,'b67025')],10,pose,caps=(False,True),paint=lambda j,i,p,n,k:scale(k,.73 if j==2 and i%2 else 1))
        m.lathe([(0,-28.8,-2,20,21,'ffe07d'),(0,-24,-2,22,22,'f9c53f')],10,pose)
        # A long side tab, piped toe and segmented sole
        m.ribbon([pose((16*direction,-25,8)),pose((14*direction,-4,6)),
                  pose((17*direction,18,10)),pose((20*direction,34,16))],3.2,'976136')
        m.ribbon([pose((-18,24,44)),pose((-8,19,42)),pose((7,19,42)),pose((18,24,44))],
                 [1,2.3,2.3,1],'ffdb74')
        for u in [-.75,-.27,.27,.75]:
            m.ribbon([pose((23*u,48,25+45*sqrt(1-u*u))),pose((23*u,55,25+45*sqrt(1-u*u)))],2.3,'9d5b23')
    boot((267,513,-14),-1)
    boot((397,566,8),1)


def tail(m):
    path=[(302,334,-24),(333,349,-43),(367,370,-57),(401,385,-59),
          (438,389,-55),(472,382,-46),(501,364,-36),(521,339,-24),
          (530,310,-13),(528,284,-5),(519,263,0),(507,249,4)]
    radius=[23,25,26,28,28,24,20,15,11,9,8,8]
    def gradient(j,i,p,n,col):
        return light(mix('4dbfaf','dfedc1',max(0,n[1])**2),n,.17)
    m.tube(path,radius,SEA,9,paint=gradient,caps=False)
    for j in range(2,10):
        p=arr(path[j]);q=arr(path[j+1]);r=radius[j]
        d=norm(np.cross(q-p,EYE))
        for i,t in enumerate([.19,.48,.8]):
            off=([.14,.42,.18] if j%2 else [.34,.10,.46])[i]
            v=lerp(p,q,t)-d*r*off+EYE*(1+r*sqrt(1-off**2))
            m.dot(*v,1.45 if i==1 else 1.05,1.95 if i==1 else 1.1,
                  'fff09c' if i==1 else 'b6fff1',4)
    fin(m,(510,254,5),[(518,242,4),(527,223,5),(520,198,6),(503,182,5),
            (496,164,4),(487,177,5),(465,170,8),(475,154,13),(456,157,15),
            (441,172,16),(440,192,12),(450,205,10),(442,212,12),(459,225,12),
            (458,244,12),(470,253,11),(493,258,9),(516,272,3)],{1,4,7,10,12,14,16})
    m.ribbon([(521,271,10),(509,248,16),(489,222,23),(461,199,23),(448,174,18)],
             [1,4,3,2,0.3],'aef3e7')

def bubbles(g):
    # The shell comes last. Iridescent outer rings and a small inner funnel
    # share one transparent pass. The tallest globe defines the total height.
    for k,(x,y,z,r,n,levels) in enumerate([
            (155,45,-15,40,12,6),(110,98,0,28,10,5),(86,136,15,17,9,4),
            (106,160,24,11.5,8,4),(122,176,34,7,7,3)]):
        def pearl(j,i,p,N,col):
            u=abs(N[2])
            a=.10+.46*(1-u)**2
            cold=mix('c1edfe','65b7d6',.24+.34*u)
            rim=mix('edb1da','aaf9ff',max(0,min(1,.54-.47*N[0]+.54*N[1])))
            return fade(mix(rim,cold,u),a)
        g.ball((x,y,z),r,'a5dffd',n,levels,paint=pearl)
        def at(a,b):
            return arr([x+a*r,y+b*r,z+r*(.022+sqrt(max(0,1-a*a-b*b)))])
        # A visible whorl suspended in each bubble, wide end up
        spiral=[]
        for i in range(13 if k<2 else 8):
            t=i/(12 if k<2 else 7)
            width=.66*(1-t)**1.2
            angle=4.8*pi*t-1
            spiral.append((x+r*width*cos(angle),y+r*(-.24+.84*t*t+.16*(1-t)*sin(angle)),z+r*.65*width*sin(angle)))
        g.ribbon(spiral,np.linspace(.18*r,.026*r,len(spiral)),fade('357f9a',.68),True)
        g.ribbon([at(a,b) for a,b in [(-.85,-.28),(-.73,-.57),(-.51,-.74),(-.25,-.86),(.16,-.92)]],
                 np.array([.05,.10,.107,.07,.01])*r,fade('ffffff',.96))
        g.ribbon([at(a,b) for a,b in [(.84,.15),(.78,.4),(.52,.72),(.25,.84)]],
                 np.array([.015,.08,.06,.01])*r,fade('c3faff',.90))
        g.dot(*at(-.49,-.46),r*.092,r*.087,fade('ffffff',.96),7)
        g.dot(*at(.48,.52),r*.056,r*.050,fade('f6e9f2',.92),5)
        if k<3:
            g.ribbon([at(a,b) for a,b in [(-.58,-.20),(-.34,-.31),(.09,-.34),(.45,-.30),(.54,-.20)]],
                     arr([.02,.05,.05,.04,.01])*r,fade('d3eeff',.76))

def build(source):
    # Positions are in the source-art frame. Common fits the two passes
    # together once to the pinned shelf bounds, including the highest bubble.
    m=Mesh();g=Mesh()
    tail(m)
    legs(m)
    torso(m)
    shorts(m)
    arms(m)
    head=expression(m)
    hair(m,head)
    ears(m)
    bubbles(g)
    return [m.result(),g.result()]

if __name__=='__main__':
    c.run('mira_shoal',build)
