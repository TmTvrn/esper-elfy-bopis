"""Proctor Ashlar · the stone tutor and its projected hand.

A mirrored portrait pose preserves the packed right-hand reach. Coordinates
are thousandths of the local fit unit. +Y is up and +Z faces the viewer.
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

# The same continuous hand mesh is used for stone and for the larger spell.
# Shared roots keep the glass palm from stacking five independent shells.
def gesture(m,spirit):
    def pos(p):
        if spirit:return p
        x,y,z=p
        return A([79+.455*x,576+.50*(y-745)+.08*(z-220),-.5+.565*(z-127)])
    # Four arched knuckles share the junctions between adjacent digits.
    row=A([[105,852,158],[172,892,209],[253,907,218],
           [330,891,173],[388,850,112]],float)
    # Order is from upper viewer left toward the little finger on the right.
    goals=A([[31,775,279],[146,812,469],[335,793,425],[491,749,234]],float)
    control=A([[38,920,220],[169,953,364],[299,936,335],[471,893,198]],float)
    widths=[37,45,43,34]
    top=[];lower=[];digits=[]
    for j,(p,r) in enumerate(zip(row,row[1:])):
        ctr=(p+r)/2
        w=(r-p)/2
        origin=[p-Y*21,p+Y*21,ctr-w*.47+Y*48,ctr+w*.47+Y*48,
                r+Y*21,r-Y*21,ctr+w*.47-Y*39,ctr-w*.47-Y*39]
        top.extend(origin[1:4])
        lower.extend([origin[0],origin[7],origin[6]])
        if j==3:
            top.append(origin[4])
            lower.append(origin[5])
        path=[A(origin)]
        colors=[[(.48,.0)]*8]
        # The bends and occasional slight flares mark the knuckles.
        for t,radius in ((.22,1),(.47,.97),(.69,.97),(.862,.89),(.957,.74)):
            u=1-t
            c0=ctr*u*u+2*t*u*control[j]+t*t*goals[j]
            axis=unit(u*(control[j]-ctr)+t*(goals[j]-control[j]))
            right,down=basis(axis,X)
            up=-down
            angle=pi+pi/8
            # Ring order is clockwise in the plane of the palm.
            ring=[]
            for i in range(8):
                a=angle-i*pi/4
                ring.append(c0+widths[j]*radius*(right*cos(a)+up*sin(a)))
            path.append(A(ring))
        digits.append((path,goals[j]))
    outline=A(top+lower[::-1])
    center=A([205.,870.,23.])
    t=np.arange(len(outline))*tau/len(outline)
    # Build the heel from the same outline, gradually rounding the gathers.
    norm=(outline[:,0]-246.)/142.
    high=np.where(np.arange(len(norm))<len(top),1.,-1.)
    heel1=np.column_stack([205+norm*80,862+high*(38-12*norm*norm),-18+norm*19])
    heel2=np.column_stack([226+norm*126,882+high*(63-19*norm*norm)-21*norm*norm,58+norm*39])
    heel3=.54*heel2+.46*outline
    heel3[:,1]+=13
    palm=[heel1,heel2,heel3,outline]

    def finish(rows,heel=False,tip=None):
        for i,(a,b) in enumerate(zip(rows,rows[1:])):
            centerA=np.mean(a,axis=0)
            centerB=np.mean(b,axis=0)
            count=len(a)
            for j in range(count):
                k=(j+1)%count
                pts=[a[j],b[j],b[k],a[k]]
                if spirit:
                    colors=[]
                    for q,center0,stage in zip(pts,[centerA,centerB,centerB,centerA],
                                               [i,i+1,i+1,i]):
                        u=unit(q-center0)
                        frost=.14+.51*abs(u[0])**3+.24*max(0,u[1])
                        if not heel and stage in (2,4):frost+=.16
                        if heel and stage==0:frost+=.30
                        edge=min(.97,frost)
                        color=c.srgb('6736e6')*(1-edge)+c.srgb('b395ff')*edge
                        color[3]=.46+.39*edge
                        colors.append(color)
                    paint=colors
                else:paint='908997' if (j+3*i)%6==0 else '827d88'
                m.face([pos(p) for p in pts],paint,.052)
        if heel:
            # The root turns away from the hand. Close the back of the spell.
            p=A([196.,862.,-39.])
            row=rows[0]
            for j,a in enumerate(row):
                b=row[(j+1)%len(row)]
                m.face([pos(a),pos(b),pos(p)],
                       c.srgb('9473ff',.55) if spirit else '514f5d')
        else:
            # Rounded luminous tip with a narrow light rim.
            row=rows[-1]
            for j,a in enumerate(row):
                b=row[(j+1)%len(row)]
                if spirit:
                    paint=[c.srgb('dccdff',.91),c.srgb('dccdff',.91),c.srgb('8655fb',.65)]
                else:paint='98909c'
                m.face([pos(b),pos(a),pos(tip)],paint,.035)
    finish(palm,True)
    for finger,tip in digits:finish(finger,False,tip)


evergreen='244d3f'
pine='18392f'
lining='12282b'
brass='baa05e'
stone='827d88'
def mantle(m):
    # The pleats progressively relax up the body. The quiet front panel
    # supports the fastenings and the two hanging grey stoles.
    sections=[(0,254,177,26),(10,254,177,26),(124,224,166,24),
              (322,172,142,12),(476,181,144,9),(617,206,145,5),
              (676,165,126,1),(704,104,94,0)]
    body=[]
    for j,(height,w,d,ridge) in enumerate(sections):
        row=[]
        for i in range(24):
            t=i*tau/24
            a=t+(.115 if j<2 else .07 if j==2 else 0)*cos(t)**2
            flat=max(.0,min(1.,abs(cos(a))*2.1-.63))
            r=flat*ridge*(1.00 if i%2 else -.30)
            lift=(1.0 if j<2 else .4 if j==2 else 0)*(6+6*cos(4*t)+8*(i%2))
            row.append([-169+(w+r)*cos(a),height+lift,-274+(d+r)*sin(a)])
        body.append(A(row))
    def cloth(i,j):
        if i==0:return '8d8552'
        if i>=5:return ['295342','2a5144','224238'][j%3]
        return ['234b3a','224333','28513e','264b3c'][j%4]
    m.loft(body,cloth,.022)
    # The open green collar rises behind the stone head. The inside of the
    # turn is visibly lined and the piping follows the upper lip.
    arc=np.linspace(radians(122),radians(420),13)
    def neck(y,w,d,offset=0):
        return [A([-168+w*cos(t),y+offset*(-sin(t)),-247+d*sin(t)]) for t in arc]
    edges=[neck(635,103,103),neck(718,107,102,19),neck(795,140,134,26),
           neck(801,140,134,26),neck(802,132,126,26),neck(712,99,95,19),neck(641,94,92)]
    m.loft(edges,[pine,evergreen,'816d43','d8c482','294441','0e241e'],.043,
           (False,False),False)
    for j in (0,-1):
        m.band([edges[i][j] for i in range(4)],6,7,Z,'b49c64',.12)
    # A gently displaced inset follows the exact height of the robe front.
    def front(y):
        return np.interp(y,[s[0] for s in sections],[s[2]-274 for s in sections])
    seam=[A([-169,y,front(y)+5]) for y in (9,124,322,476,530)]
    m.band(seam,8,7,Z,'a48e56',.12)
    for sign in (-1,1):
        m.band([seam[-1],(-169+sign*9,554,-120),(-169+sign*66,598,-122),
                (-169+sign*88,643,-132),(-169+sign*101,692,-144)],9,8,Z,brass,.125)
        # Stoles with a shallow center ridge hang clear of the green front.
        layers=[]
        for y,x,width,depth in [(94,137,73,-103),(105,137,72,-103),
                                  (272,118,71,-108),(455,101,66,-117),
                                  (609,100,69,-114),(674,103,71,-146),
                                  (705,111,72,-211),(700,115,70,-285),
                                  (656,100,59,-370)]:
            base=A([-169+sign*x,y,depth])
            edge=A([width*.5*.975,-5,sign*(-10)])
            up=A([0,0,1]) if y<650 and depth>-224 else unit([0,1, .51 if depth>-251 else -.64])
            layers.append([base+edge-6*up,base+edge+6*up,base+10*up,
                           base-edge+6*up,base-edge-6*up])
        m.loft(layers,lambda i,j:'9f9793' if i==0 else
               ['5d5355','8a8085','80767b','554d54','4b454d'][j],.028)
    # Five square, pressed jade buttons on small antique brass tabs.
    for y in (172,258,344,430,516):
        o=A([-169,y,front(y)+9])
        m.band([o-X*31,o+X*31],13,8,Z,'74663c',.14)
        m.spin(o,Z,[(-4,25),(6,27),(11,21),(12,15),(16,11)],
               ['37634a','82b690','477b5e','add6ac'],4,X,.13,(False,True),pi/4)


def ashlar(m):
    # A stone voussoir tilts away from the chin and into the high collar.
    up=unit([-.194,.971,-.138])
    right,front=basis(up,[.97,.15,-.208])
    o=A([-132.,562.,-151.])
    def pt(x,y,z):return o+x*right+y*up+z*front
    m.tube([(-167,625,-221),(-184,754,-214)],[(69,59),(56,50)],
           '56535c',8,right,caps=(False,False))
    # Recessing the top two courses places the light well back under the brow.
    rings=[]
    for y,w,d,b in ((0,56,43,11),(11,68,53,14),(37,70,58,15),
                    (129,66,58,15),(220,66,58,12),(255,67,54,12),
                    (273,66,35,13),(305,71,34,13),(321,74,53,15),
                    (340,71,55,13),(352,59,41,11)):
        ring=[]
        for j,(x,z) in enumerate(bevel(w,d,b)):
            # Uneven chisel planes on the exposed stone edges.
            bump=1.9*sin(13*j+.07*y) if j not in (1,2) else 0.
            ring.append(pt(x+bump,y,z+bump))
        rings.append(ring)
    def masonry(i,j):
        if i in (5,6,7) and j in (0,1,2):
            return '201f2e' if i==6 else '403946'
        if j==1:return ['726977','928997','958d9a','968d99','908792',
                         '4b4149','211f2d','756e79','948d9b','9b95a1'][i]
        return ['807786','878091','6d6774','74717e','7e7982'][(2*i+j)%5]
    m.loft(rings,masonry,.036)
    # A chipped overhanging ledge makes the two small, deep eyes readable.
    for s in (-1,1):
        m.tube([pt(-4*s,308,58),pt(14*s,316,58),pt(44*s,332,54),
                pt(72*s,334,37),pt(85*s,322,17)],
               [(17,21),(23,25),(25,29),(22,23),(12,12)],
               ['7d7683','928b99','80798b','746a7b'],8,up,.052)
        m.tube([pt(s*70,327,22),pt(s*74,306,25),pt(s*64,255,30),
                pt(s*55,221,46)],[(14,14),(16,16),(9,11),(3,4)],
               ['797082','6c6874','918993'],6,right,.026,(False,False))
        m.spin(pt(s*35,287,32),front,
               [(-3,14.6),(4,14.8),(6,10),(10,8.4),(13,5.1)],
               ['161524','211d2c',c.srgb('cbbefe'),c.srgb('fffde5')],
               8,right,0,(False,True))
    # A downturned dark chisel groove and the raised plane above it.
    arc=[(-54,223),(-36,241),(-17,249),(0,250),(20,247),(40,238),(54,220)]
    def depth(y):
        return np.interp(y,[220,255,273],[58,54,35])
    m.band([pt(x,y,depth(y)+2) for x,y in arc],8,5,front,'292532')
    m.tube([pt(x,y+9,depth(y)+2) for x,y in arc],
           [2.8,6,8,8,7,5,2.8],'aaa0a4',6,up,.05)
    # Hairline fracture on the broad blank chin, cut into the flat face.
    lines=[[(41,34),(18,66),(8,75),(14,104)],[(8,75),(-12,88),(-21,111)],
           [(8,75),(-1,57),(-3,40)],[(-12,88),(-30,80),(-42,84)]]
    for path in lines:
        for i,((x,y),(a,b)) in enumerate(zip(path,path[1:])):
            normal=unit([y-b,a-x])
            radius=.95 if i==0 else .69
            s=A([x,y])+normal*radius
            t=A([x,y])-normal*radius
            v=A([a,b])-normal*.33
            w=A([a,b])+normal*.33
            m.face([pt(*p,58.4) for p in (s,t,v,w)],'423a49')


def sleeves(m):
    # A suspended sleeve with a gold rim, a long lower fold and a dark
    # hollow lining. The forearm is visible inside the broad opening.
    heading=unit([.52,0,.86])
    right=unit(np.cross(Y,heading))
    def hem(origin,width,above,below,pleat):
        outline=[]
        for t in np.arange(16)*tau/16:
            u,v=cos(t),sin(t)
            drape=max(0.,v)
            spread=(1-.40*drape)*width
            fold=pleat*cos(8*t)
            x=u*(spread+fold)
            y=-v*((above if v<0 else below)+fold)
            outline.append(A(origin)+x*right+y*Y+heading*(.10*y))
        return outline
    shoulder=hem((-49,615,-254),84,66,80,2)
    high=hem((-13,620,-214),99,84,97,5)
    gather=hem((6,608,-177),91,78,108,6)
    fold=hem((19,608,-158),103,91,127,6)
    elbow=hem((36,593,-134),90,84,146,6)
    bell=hem((69,580,-93),108,98,208,6)
    welt=hem((96,580,-43),111,107,273,3)
    rim=hem((101,580,-36),113,108,279,3)
    inside=hem((102,580,-34),104,98,266,3)
    shadow=hem((69,580,-101),95,86,191,5)
    end=hem((21,591,-148),77,72,126,4)
    m.loft([shoulder,high,gather,fold,elbow,bell,welt,rim,inside,shadow,end],
           ['315946','274b40','335a48','193e33','23473c',
            '2d5343','71805a','dcc689','152e29','102320'],.05,(True,True))
    m.tube([(30,546,-165),(77,558,-123),(107,574,-91),(136,603,-65),
            (173,625,-32),(189,631,-6)],
           [49,52,58,53,46,38],['464556','5d5769','777182','837d8c','8f8795'],
           9,Y,.04,(False,False))
    # Folds stack over the bent elbow where the far sleeve ends.
    m.tube([(-285,634,-283),(-341,615,-277),(-352,603,-268),
            (-379,591,-265),(-393,577,-259),(-429,551,-250),
            (-431,539,-244),(-446,515,-237),(-441,485,-222)],
           [74,86,74,83,71,82,67,75,61],
           ['315642','17372e','315644','1d4034','2a4e40','1b362d','284c3c','19372c'],
           11,Z,.034)
    start=A([-439.,505.,-239.])
    wrist=A([-344.,397.,-205.])
    d=unit(wrist-start)
    m.tube([start,(-434,464,-232),(-391,430,-222),wrist,(-309,384,-214)],
           [47,49,44,38,32],['676574','88808c','7b7481','615a69'],
           8,Z,.027,(False,False))
    # Smooth prayer beads are turned around two small, offset cords.
    u,v=basis(d,Z)
    for j in (0,1):
        ctr=wrist-(15+j*27)*d
        for i in range(9):
            t=(i+j*.43)*tau/9
            n=cos(t)*u+sin(t)*v
            q=ctr+(43+j*3)*n
            side=unit(np.cross(n,d))
            m.spin(q,side,[(-15,8),(-6,15.8),(6,15.6),(15,8)],
                   ['844425','ac622e','74351d'],5,d,.19,(False,False),.1)
    # The tucked hand disappears behind the waist. Its knuckles can be seen
    # in the rear view beneath the double strand of beads.
    m.tube([wrist,(-322,373,-236),(-306,371,-271)],
           [35,(44,31),(35,21)],['766e78','686373'],8,Y,.028,(False,True))
    for k in (-1,0,1):
        m.tube([(-307+11*k,365,-266+12*k),(-302+10*k,342,-280+13*k),
                (-287+7*k,323+4*k,-294+13*k)],[14,13,10],
               '726d7b',6,X,.025,(False,True))

def build(source):
    rock=Mesh()
    cloud=Mesh()
    mantle(rock)
    ashlar(rock)
    sleeves(rock)
    gesture(rock,False)
    gesture(cloud,True)
    return [rock.finish(),cloud.finish()]

if __name__=='__main__':
    c.run('proctor_ashlar',build)
