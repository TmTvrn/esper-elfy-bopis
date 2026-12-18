"""Stock Still · binocular naturalist and petrifying seed.

Local frame in thousandths of the packed height, +Y up, +Z front.
The seed and lamp are arranged along the viewing axis in three dimensions.
Their optical path is a separate translucent pass.
"""
from pathlib import Path
import sys
from math import pi, tau, cos, sin, radians
from functools import lru_cache
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import common as c

X, Y, Z = np.eye(3)
A = np.asarray

def unit(p):
    p=A(p, float)
    return p/max(1.e-12,np.linalg.norm(p))

def basis(axis, guide):
    z=unit(axis)
    x=A(guide)-np.dot(guide,z)*z
    if np.linalg.norm(x)<.0001:
        return basis(z, Y if abs(z[1])<.9 else Z)
    x=unit(x)
    return x,np.cross(x,z)

@lru_cache(None)
def pigment(code):
    return c.srgb(code)[:3]

key=unit((-.58,.82,.69))
rim=unit((.84,.4,-.44))
sheen=unit((-.36,.70,.86))

class Mesh:
    """Faceted baked paint. Share vertices only where position and paint agree."""
    def __init__(self):
        self.vertices={}
        self.tri=[]
    def vertex(self,p,rgba):
        key=tuple(np.round(p,6))+tuple(np.rint(np.clip(rgba,0,1)*255))
        if key not in self.vertices:self.vertices[key]=len(self.vertices)
        return self.vertices[key]
    def face(self,ps,code,metal=0.,reverse=False,flat=False):
        ps=A(ps,float)
        if reverse:ps=ps[::-1]
        n=unit(np.cross(ps[1]-ps[0],ps[-1]-ps[0]))
        if isinstance(code,str):
            base=pigment(code)
            if flat:
                rgb=base
            else:
                spec=max(0,np.dot(n,sheen))**19
                gloss=max(0,np.dot(n,rim))**13
                k=.365+.72*max(0,n@key)+.23*max(0,n@rim)+.11*max(0,n[2])
                rgb=k*base+(spec+.59*gloss)*metal*np.array([1,.95,.82])
            colors=[np.r_[rgb,1.]]*len(ps)
        else:
            colors=A(code)
            if colors.ndim==1:colors=[colors]*len(ps)
            elif reverse:colors=colors[::-1]
        iset=[self.vertex(p,q) for p,q in zip(ps,colors)]
        self.tri.extend((iset[0],iset[j],iset[j+1]) for j in range(1,len(ps)-1))
    def loft(self,rows,paint,metal=0.,caps=(True,True),closed=True,reverse=False):
        # Rings run from +X toward +Z for a loft rising along +Y.
        n=len(rows[0])
        def at(i,j):
            if callable(paint):return paint(i,j)
            if isinstance(paint,list):return paint[i]
            return paint
        for i,(a,b) in enumerate(zip(rows,rows[1:])):
            for j in range(n if closed else n-1):
                h=(j+1)%n
                col=at(i,j)
                if col is not None:
                    self.face([a[j],b[j],b[h],a[h]],col,metal,reverse)
        if caps[0]:self.face(rows[0],at(0,0),metal,reverse)
        if caps[1]:self.face(rows[-1],at(len(rows)-2,0),metal,not reverse)
    def tube(self,points,radii,paint,n=8,guide=X,metal=0.,caps=(True,True),phase=0):
        ps=A(points,float)
        tangents=[unit(b-a) for a,b in zip(ps,ps[1:])]
        normals=[tangents[0]]+[unit(a+b) for a,b in zip(tangents,tangents[1:])]+[tangents[-1]]
        rings=[]
        for p,r,d in zip(ps,radii,normals):
            u,v=basis(d,guide)
            guide=u
            a,b=(r,r) if np.isscalar(r) else r
            rings.append([p+a*cos(t)*u+b*sin(t)*v for t in np.arange(n)*tau/n+phase])
        self.loft(rings,paint,metal,caps)
        return rings
    def spin(self,o,axis,sections,paint,n=8,guide=X,metal=0.,caps=(True,True),phase=0):
        # A turned profile can step back on itself to make a rolled lip.
        u,v=basis(axis,guide)
        d=unit(axis)
        rings=[]
        for q,r in sections:
            a,b=(r,r) if np.isscalar(r) else r
            rings.append([A(o)+d*q+a*cos(t)*u+b*sin(t)*v for t in np.arange(n)*tau/n+phase])
        self.loft(rings,paint,metal,caps)
        return rings
    def band(self,path,width,thick,guide,paint,metal=0.):
        # Rectangular ribbon. Guide points toward its visible face.
        path=A(path,float)
        rings=[]
        for i,p in enumerate(path):
            d=unit(path[min(i+1,len(path)-1)]-path[max(0,i-1)])
            front,side=basis(d,guide)
            corners=[(1,-1),(1,1),(-1,1),(-1,-1)]
            rings.append([p+.5*(f*thick*front+s*width*side) for f,s in corners])
        self.loft(rings,paint,metal)
    def finish(self):
        v=np.array(list(self.vertices),float)
        return v[:,:3]/1000.,v[:,3:]/255.,A(self.tri,np.int32)

def bevel(w,d,b):
    return np.array([(w,d-b),(w-b,d),(-w+b,d),(-w,d-b),
                     (-w,-d+b),(-w+b,-d),(w-b,-d),(w,-d+b)])


# A three-quarter turn of the square plinth brings a pale corner forward.
U=unit((.90,0,-.435))
V=np.cross(U,Y)
B=A([-134.,0.,-35.])
def at(u,y,v):
    return B+u*U+y*Y+v*V

leather='673c2e'
lining='301c20'
piping='956143'
gold='d5a055'
skin='c8cd94'

def field_coat(m):
    def row(y,w,d,b):
        return [at(x,y,z) for x,z in bevel(w,d,b)]
    m.loft([row(*s) for s in [(0,114,120,10),(8,116,122,10),
             (39,104,109,10),(49,94,98,8),(97,85,88,8),(354,79,78,6),
             (569,88,82,8)]],
            ['898557','cbcd9f','eaebc3','bdc591','c8cc9d','c5c999'],.025)
    # The dark back skirt wraps the wearer's right side. One edge reaches
    # diagonally below the light front column and forms the button placket.
    seam=[(-25,103,117),(-18,103,120),(57,102,154),(93,100,171),
          (108,84,176),(112,1,166),(108,-89,149),(94,-105,147),
          (-2,-107,136),(-91,-103,123),(-111,-86,116),(-114,-4,119)]
    def skirt(t,lift,scale):
        return [at(x*scale,h if lift is None else lift,z*scale)
                for x,z,h in seam]
    hem=skirt(0,None,1.08)
    coat=[hem,[p+5*Y for p in hem],skirt(0,377,.95),skirt(0,550,1.00)]
    m.loft(coat,lambda i,j: '9a6749' if i==0 or j==0 else
           ('563025' if j==1 else '663929' if j==2 else '583124'),
           .03,(False,False),False,True)
    # Backing is seen through the open left side of the garment.
    m.loft([coat[0],coat[2],coat[3]],lining,0,(False,False),False)
    # Short, structured shoulder cape with an asymmetric opening for each arm.
    a=[(-21,105,475),(-72,101,498),(-98,88,511),(-129,48,516),
       (-138,2,475),(-122,-68,457),(-90,-107,454),(0,-116,472),
       (92,-102,468),(123,-67,471),(137,-9,486),(134,44,502),
       (105,89,493),(90,100,486),(54,104,476),(-14,108,460)]
    low=[at(x,y,z) for x,z,y in a]
    high=[at(x*.90,596-.20*abs(z),z*.89) for x,z,y in a]
    m.loft([low,[p+5*Y for p in low],high,
            [at(.50*x,603,.53*z) for x,z,y in a]],
           [piping,leather,'774835'],.032,(False,False),False)
    m.loft([low,high],lining,0,(False,False),False,True)
    m.face([b for b in [at(.50*x,603,.53*z) for x,z,y in a]][::-1],lining)
    # A stiff hollow collar with an uneven rolled top, and daylight at the V.
    stops=np.linspace(radians(107),radians(429),15)
    def edge(t):
        return 724+24*(-cos(t))-19*sin(t)
    def funnel(w,d,height):
        return [at(w*cos(t),height(t) if callable(height) else height,d*sin(t)) for t in stops]
    c0=funnel(79,74,576)
    c1=funnel(94,87,640)
    c2=funnel(127,111,lambda t:edge(t)-5)
    c3=funnel(128,112,edge)
    c4=funnel(121,105,edge)
    c5=funnel(87,80,640)
    c6=funnel(72,67,576)
    layers=[c0,c1,c2,c3,c4,c5,c6]
    m.loft(layers,['512b22','693c2c','a26a48','b88462','3e2421','341b1c'],
           .025,(False,False),False)
    for j in (0,-1):
        for i in range(3):
            m.face([layers[i][j],layers[i+1][j],layers[-2-i][j],layers[-1-i][j]],
                   '925d45',.04,reverse=(j==0))
    # A narrow piping edge anchors the six cast-brass fasteners.
    m.band([at(-21,120,113),at(-20,378,99),at(-21,460,110),at(-20,573,101)],
           4,4,V,'a36d4b',.04)
    for j,(y,z) in enumerate([(207,108),(276,105),(349,101),(417,101),
                              (489,108),(553,103)]):
        o=at(5,y,z)
        m.spin(o,V,[(-8,14),(2,15),(9,12),(13,6)],
               ['765025',gold,'f4d380'],8,guide=U,metal=.28,caps=(False,True))


def survey_case(m):
    # The sling passes behind the cape and around the back skirt.
    path=[at(-32,520,90),at(-47,444,95),at(-78,351,96),
          at(-122,283,85),A([-226,268,114])]
    m.band(path,22,8,V,lambda i,j:'7d4a31' if j==0 else '422824')
    m.band([p+5*V+3*U for p in path],2,1.8,V,'b48055')
    m.band([at(-65,547,-92),at(-133,467,-50),at(-139,320,38),(-262,269,107)],
           18,8,-U,'553120')
    u=unit((.93,-.20,-.31))
    n=unit((.31,0,.93))
    v=np.cross(n,u)
    def p(x,y,z):return A([-246,219,111])+x*u+y*v+z*n
    def ring(y,w,d,b,v=0):
        return [p(x,y,z+v) for x,z in bevel(w,d,b)]
    m.loft([ring(-53,34,17,5),ring(-48,39,22,4),ring(42,38,21,4),ring(51,32,16,5)],
           ['a56f42','744331','8c593f'],.022)
    m.loft([ring(-1,33,5,3,24),ring(6,38,6,3,24),ring(42,39,5,2,22),ring(53,31,4,2,16)],
           ['bc8050','8a5035','a67150'],.04)
    # A press-stud through the flap, and the little brass strap keeper.
    m.spin(p(0,19,29),n,[(0,10),(4,10),(8,7)],['885328','e8ba65'],8,u,.28,(False,True))
    m.band([p(9,38,2),p(8,66,2)],16,7,n,'6a3c28')
    m.tube([p(-4,60,6),p(-4,71,6),p(21,71,6),p(21,60,6),p(-4,60,6)],
           [3]*5,'d1994e',5,n,.16,(False,False))

def arms(m):
    # The finger on the left admonishes the visitor. The other hand is under
    # the tray, with three articulated fingers curving across its stem.
    def finger(q,r=9.3):
        m.tube(q,[r*1.14]+[r]*(len(q)-3)+[r*.86,r*.52],
               'd1d7a2',6,X,.033,(False,True),.24)
    m.tube([(-207,511,37),(-224,493,39),(-301,419,76),(-313,415,83),
            (-321,434,97),(-320,498,122),(-317,563,133)],
           [24,20,15.5,16.5,15.7,14,15],skin,8,Y,.024,(False,False))
    m.tube([(-320,483,117),(-320,488,119),(-318,531,129),(-318,537,130)],
           [16,20,19.5,16],['a16a47',leather,'a16a47'],8,X,.035)
    m.tube([(-317,528,129),(-316,549,134),(-313,581,134),(-311,593,134)],
           [(14,13),(20,15),(28,17),(21,13)],skin,8,X,.03,(False,True))
    finger([(-302,579,132),(-295,609,130),(-288,654,124),
            (-291,693,120),(-294,716,118),(-295,722,118)],9.5)
    finger([(-307,580,129),(-309,606,135),(-318,613,149),
            (-324,598,160),(-320,579,163)],9)
    finger([(-326,574,129),(-334,594,135),(-337,593,147),
            (-335,576,156),(-328,564,157)],8)
    finger([(-300,556,146),(-291,566,157),(-278,573,153),
            (-274,583,144),(-278,588,140)],9.5)
    m.tube([(-57,509,-64),(-26,454,-42),(42,375,-1),(64,366,8),
            (125,367,47),(179,372,77),(215,377,90)],
           [22,18,16,16,14.5,14,15],skin,8,Y,.03,(False,False))
    m.tube([(145,369,58),(151,370,61),(187,374,81),(191,375,82)],
           [17,20,20,17],['9b6849',leather,'a27654'],8,Y,.034)
    m.tube([(185,374,80),(209,378,84),(234,382,83),(249,386,86)],
           [(15,14),(27,18),(36,17),(28,13)],skin,8,Y,.025,(False,True))
    for i in range(3):
        y=352+21*i
        finger([(232,y+8,84),(252,y+4,91),(260,y+2,102),
                (253,y,116),(231,y,118),(220,y+4,111)],9.7 if i else 9.1)
    finger([(206,386,91),(214,412,97),(223,418,106),
            (232,404,117),(234,397,116)],10.2)


P=A([238.,0.,99.])
def specimen(m):
    # Brass specimen tray and handle. One spun profile includes its dish.
    m.spin(P,Y,[(287,10.3),(291,11.6),(297,8.2),(453,9.2),
                (463,13),(467,30),(470,76),(486,96),(491,97),(491,88),
                (480,74),(479,45)],
           ['efce86','ad6a32','b88952','d5a86c','6b4523','885628',
            'b47b39','e1b76b','ffda8d','a4733d','d6ab64'],
           n=12,metal=.34)
    # Alternate shallow ridges on one continuous volume. Change paint along
    # two exact meridians, so the side facing the first beam is petrified.
    rings=[]
    for y,r,dy in ((478,36,0),(485,51,0),(509,65,1),(540,69,1),
                   (567,57,2),(582,35,2),(588,18,3)):
        ring=[]
        for j in range(16):
            t=j*tau/16
            w=r*(1.025 if j%2 else .936)
            ring.append(P+[w*cos(t),y+dy*(j%2),.96*w*sin(t)])
        rings.append(ring)
    def rind(i,j):
        if 4<=j<12:
            return ['737579','88888b','a3a5a3','b2b4b1','b6bdb4','acb4ad'][i] if j%2 else \
                   ['63615e','817f80','929595','a3a6a2','d0cfc5','a4a7a0'][i]
        return ['872118','b72917','dc3220','ef3929','ef412a','ce2516'][i] if j%2 else \
               ['651813','961c17','c62919','e72e22','fe5132','c62d1b'][i]
    m.loft(rings,rind,.16)
    # Eight curled points radiate from the calyx. Their ridges are solid,
    # unlike the deliberately translucent optical cones above.
    for i in range(8):
        t=(i+.5)*tau/8
        u=cos(t)*X+sin(t)*Z
        v=-sin(t)*X+cos(t)*Z
        a=P+581*Y+9*u
        b=P+(603+i%3)*Y+14*u
        tip=P+(601+6*(i%2))*Y+32*u
        paint='703227' if u[0]>0 else '696d67'
        m.tube([a,b,tip],[(6,7),(5,5),(1.4,1.3)],paint,4,v,.035,(False,True))

def telescope(m,g):
    # Nested tubes lean into the turn. Each collar is a step in the same
    # turning, keeping the pale edge independent of the darker segment.
    root=A([-132.,579.,-35.])
    pivot=A([-99.,967.,-119.])
    axis=unit(pivot-root)
    neck=[(0,52),(65,47)]
    bands=['78814e']
    for q,r in [(68,48),(126,44),(184,40),(240,36),(295,32),(346,27)]:
        neck.extend([(q,r+3),(q+6,r+3),(q+9,r-2),(q+50,r-5)])
        bands.extend(['69733e','cace90','888950','a5ab72'])
    m.spin(root,axis,neck,bands,9,X,.115)
    m.spin(pivot,Z,[(-25,16),(-16,27),(12,28),(20,19),(23,11)],
           ['5b6539','a3a86a','d3d38e','926d3b'],10,X,.17)
    # A true stereo pair on one tilted axle. Thin bright lens rings and
    # recessed stops make the optical faces visible from across the aisle.
    d=unit([.465,-.563,.682])
    u=unit(np.cross(Y,d))
    top=unit(np.cross(d,u))
    center=A([-4.,859.,-23.])
    m.tube([pivot,center-126*d,center-85*d],
           [20,25,28],['949d63','818952'],8,u,.12)
    spine=center-86*d
    m.tube([spine-45*u,spine+45*u],[(36,32),(36,32)],'a5a76d',8,top,.15)
    for i,s in enumerate((-1,1)):
        o=center+43*s*u
        m.spin(o,d,[(-124,25),(-120,32),(-110,36),(-77,39),
                    (-67,42),(-62,42),(-59,37),(-56,33)],
               ['5d633d','98a467','b0b77c','a4a76b','d2cd8e','7a7d47','545632'],
               12,u,.18,(True,False))
        m.spin(o,d,[(-63,33),(-57,35),(-51,35),(-49,33),(-15,33),
                    (-11,36),(-5,36),(0,33),(0,29),(-5,26)],
               ['5b3e25','cc9e61','875930','be945e','815226','ddb777',
                'c29051','fedda2','513920'],12,u,.38,(False,False))
        lens=m.spin(o,d,[(-7,27),(-1,25),(3,21),(6,14),(7,7)],
                    [c.srgb('59c67a'),c.srgb('92ff9c'),c.srgb('cdffbc'),c.srgb('f4ffde')],
                    12,u,0,(False,True))
        # The cones emerge from inside each convex lens and end inside
        # different halves of the same seed. Alpha decreases along the ray.
        h=P+[s*24,546,0]
        origin=o+d
        guide=unit(h-origin)
        xx,yy=basis(guide,u)
        def beamrow(q,r,xx,yy):
            return [q+r*(cos(t)*xx+sin(t)*yy) for t in np.arange(12)*tau/12]
        first=beamrow(origin,18,u,np.cross(u,d))
        mid=beamrow(.78*origin+.22*h,21.8,xx,yy)
        end=beamrow(h,34,xx,yy)
        for a,b,al,be in [(first,mid,.64,.436),(mid,end,.436,.245)]:
            for j in range(12):
                k=(j+1)%12
                hot=c.srgb('c5ffac',al)
                cool=c.srgb('9bff9c',be)
                g.face([a[j],b[j],b[k],a[k]],[hot,cool,cool,hot])
    # Bridge screw and short brow between the two matching barrels.
    m.spin(spine+20*top,top,[(0,14),(14,16),(20,11)],
           ['86663e','d2a960'],8,u,.3,(False,True))

def build(source):
    body=Mesh()
    glass=Mesh()
    field_coat(body)
    survey_case(body)
    arms(body)
    specimen(body)
    telescope(body,glass)
    return [body.finish(),glass.finish()]

if __name__=='__main__':
    c.run('stock_still',build)
