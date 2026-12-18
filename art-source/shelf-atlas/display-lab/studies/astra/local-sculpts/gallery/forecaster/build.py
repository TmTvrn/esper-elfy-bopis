"""Forecaster G312. A storm under cut glass, built on the reference pose.

The ring clamps, four-pane weather book and pointed boots follow the
Forecaster painting and the corresponding Gallery drawing. The clear
bulb and its highlights occupy the original glass pass.
"""
from pathlib import Path
from math import cos, sin, radians, pi, tau, sqrt
from functools import lru_cache
import sys
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import common as c

# All sculpt coordinates are measured on the square art, +x right, +y down.
# Positive depth comes out of the page. The export flips the vertical axis.
def unit(v):
    v=np.asarray(v,float)
    return v/np.linalg.norm(v)

def vec(*p):
    return np.array(p,float)

@lru_cache(None)
def tint(s,a=1.0):
    return np.array(c.srgb(s.lstrip('#'),a),float)

X,Y,Z=np.eye(3)
SUN=unit([-.54,-.82,.58])

def light(normal,mat,offset=0):
    if not isinstance(mat,str):
        return mat
    if mat.startswith('#'):
        return tint(mat)
    ramp=PALETTE[mat]
    a=max(0,min(len(ramp)-1,int(.5+(len(ramp)-1)*(.45+.51*float(normal@SUN)))+offset))
    return tint(ramp[a])

class Sculpt:
    def __init__(self):
        self.points=[]
        self.swatches=[]
        self.faces=[]

    def face(self,loop,out,paint):
        """Use the outward side in drawing space, accounting for export's Y flip."""
        points=np.asarray(loop,float)
        nn=np.cross(points[1]-points[0],points[2]-points[0])
        front=nn@out>0
        nn=unit(nn if front else -nn)
        if callable(paint):
            color=np.array([paint(p,nn) for p in points])
        else:
            color=np.asarray(light(nn,paint))
        if color.ndim==1:
            color=np.tile(color,(len(points),1))
        a=len(self.points)
        self.points.extend(points)
        self.swatches.extend(color)
        for i in range(1,len(points)-1):
            self.faces.append((a,a+i+1,a+i) if front else (a,a+i,a+i+1))

    def band(self,start,end,paint,hints=None):
        """Connect corresponding contour edges. Repeated apex points form triangles."""
        mid=(np.mean(start,0)+np.mean(end,0))*.5
        for j in range(len(start)):
            k=(j+1)%len(start)
            loop=[start[j],start[k],end[k],end[j]]
            if np.array_equal(loop[0],loop[1]):loop.pop(0)
            if np.array_equal(loop[-1],loop[-2]):loop.pop()
            normal=np.mean(loop,0)-mid if hints is None else hints[j]
            mat=paint[j] if isinstance(paint,list) else paint
            self.face(loop,normal,mat)

    def sweep(self,loops,mats,caps=(None,None)):
        for a,b,m in zip(loops,loops[1:],mats):self.band(a,b,m)
        for j,k,mat in [(0,1,caps[0]),(-1,-2,caps[1])]:
            if mat is not None:self.face(loops[j],np.mean(loops[j],0)-np.mean(loops[k],0),mat)

    def finish(self):
        # Share positions only where the entire paint record matches.
        # Retain separate copies across the intentional facet color breaks.
        p=np.asarray(self.points)*[1,-1,1]
        full=np.column_stack((p,np.asarray(self.swatches)))
        data,new=np.unique(full,axis=0,return_inverse=True)
        return data[:,:3],data[:,3:],new.reshape(-1)[np.asarray(self.faces,int)]

def oval(pos,rx,rz,sides=8,phase=0,across=X,back=Z):
    return np.array([np.asarray(pos)+cos(t)*rx*across+sin(t)*rz*back
                    for t in phase+np.arange(sides)*tau/sides])

def bevel(pos,w,d,corner=.28,across=X,back=Z):
    k=1-corner
    return np.array([np.asarray(pos)+across*(u*w)+back*(v*d)
                     for u,v in [(-k,1),(k,1),(1,k),(1,-k),(k,-1),(-k,-1),(-1,-k),(-1,k)]])

def axis(a,b,hint=Z):
    along=unit(np.subtract(b,a))
    across=unit(np.cross(along,hint))
    return across,unit(np.cross(across,along))

def beam(m,a,b,ra,rb,paint,sides=6,hint=Z,phase=0,ends=True):
    u,v=axis(a,b,hint)
    loops=[oval(p,r,r,sides,phase,u,v) for p,r in ((a,ra),(b,rb))]
    m.sweep(loops,[paint],(paint,paint) if ends else (None,None))

def block(m,center,u,v,w,mat,top=None):
    center=np.asarray(center)
    corners=np.array([center-u-v,center+u-v,center+u+v,center-u+v])
    m.sweep([corners-w,corners+w],[mat],(mat,mat if top is None else top))

def pearl(m,center,radii,paint,n=7,rings=4,phase=0):
    r,h,d=radii
    loops=[]
    for j in range(rings+1):
        a=pi*j/rings
        f=sin(a) if 0<j<rings else 0
        loops.append(oval(np.asarray(center)-Y*h*cos(a),r*f,d*f,n,phase))
    m.sweep(loops,[paint]*rings)

def strip(m,left,right,paint,out=Z):
    for j in range(len(left)-1):
        m.face([left[j],left[j+1],right[j+1],right[j]],out,paint)

def rim(m,outside,inside,paint,out=Z):
    m.band(outside,inside,paint,hints=[out]*len(outside))

def banded(m,outer,inner,edge,center,out=Z):
    rim(m,outer,inner,edge,out)
    m.face(inner,out,center)

PALETTE={
    'steel':('202035','303047','444559','585a75','71748e','9094aa','b6b8c8'),
    'indigo':('161626','1c1c32','2b2c44','39384f','53526b','71728a','8987a2'),
    'brass':('64401b','8a5920','ae7a2e','cf9942','eabf5e','ffdf8c','fff2be'),
    'ivory':('685441','866f52','a7906d','cab48b','e0cba1','f1dfb7','fff4d4'),
    'gold':('8e5504','b67c00','deab00','f4cd10','ffed39','fff568','fffaa2'),
    'storm':('151226','1b1831','28263e','37344f','48455e','69617a','8f8498'),
    'leaf':('856b48','a08f74','b5a78d','d4c4a1','f0e3c8','fff2d8','fff8df')
}

def sky(m,g):
    # The brow is pitched with the collar, lifting the far eye. The cloud
    # has its own back and scalloped flanks, clear of the outer glass.
    def h(u,v,w):
        return vec(302+u+.105*v,113+v-.105*u,w)
    # Deep, uneven rolls of thunder on the back, with warm reflected light.
    def cloud(p,n):
        return light(n,'storm',-1 if p[1]>133 else (1 if p[1]<73 else 0))
    def glow(p,n):
        a=np.clip((p[1]-138)/44,0,1)
        return (1-a)*light(n,'storm')+a*tint('f4c114')
    # A dark central mass with a broad, shallow relief for the lamps.
    core=[oval(h(0,y,z),r,d,8,.14) for y,z,r,d in
          [(-80,-3,0,0),(-58,-6,48,50),(-27,-8,73,69),
           (9,-7,82,74),(41,-9,77,60),(59,-4,56,40),(75,0,27,23),(80,1,0,0)]]
    m.sweep(core,[cloud,cloud,cloud,glow,glow,glow,'gold'])
    for p,r,phase in [
        ((-63,-8,-3),(34,33,42),.3),((-38,-38,-1),(36,27,47),.4),
        ((6,-51,-7),(39,31,43),.1),((43,-34,-4),(36,32,48),.5),
        ((69,-3,-2),(31,28,42),.2),((-75,15,0),(25,22,28),.2),
        ((-11,-48,30),(31,26,30),.1),((35,-41,23),(27,25,32),.3)]:
        pearl(m,h(*p),r,cloud,6,3,phase)

    # Facet the transition between the projecting storm rolls and the face.
    # Every glass-facing edge stays inside the shell, even at the grin tips.
    outline=[(-79,6),(-65,-23),(-43,-37),(-7,-42),(32,-39),(63,-24),(78,1),
             (73,24),(48,43),(18,52),(-20,51),(-53,41),(-74,26)]
    border=np.array([h(x,y,35) for x,y in outline])
    edge=np.array([h(.91*x,.92*y,61) for x,y in outline])
    m.band(border,edge,glow)
    # The center of the face uses a shallow convex ridge. Its near plane
    # is shared with the relief below so neither eye floats in side view.
    def face(x,y,depth=0):
        return h(x,y,76-.18*abs(x)+depth)
    center=face(0,0,0)
    face_outline=np.array([face(.91*x,.92*y) for x,y in outline])
    m.band(edge,face_outline,cloud)
    for j,(a,b) in enumerate(zip(face_outline,np.roll(face_outline,-1,axis=0))):
        shade=['39354f','413c55','4e485e','554d64','39364f','2e2b4a',
               '262441','28233b','302937','312937','383042','373349','36354d'][j]
        color=[tint(shade),tint(shade),tint('272337')]
        m.face([a,b,center],Z,color)

    # Two pointed-top hexagonal lamps. Dark amber outer wall, gold
    # reveal and a warm ivory core mimic light without an emissive slot.
    for x,y in [(-31,-1),(31,-7)]:
        def hexagon(r,d):
            return [face(x+r*sin(i*pi/3),y-r*cos(i*pi/3),d) for i in range(6)]
        m.sweep([hexagon(17,-1),hexagon(16,1),hexagon(13,2.2),hexagon(9,3.4)],
                ['#70511e','#e89b00','#ffea0c'],(None,'#fff99a'))
    # The jagged line of the smile sweeps up into points at both ends.
    path=[(-63,19,1),(-45,30,4.4),(-29,25,5),(-12,39,5.9),
          (8,24,6),(23,35,5.6),(37,20,4.9),(49,23,4.4),(64,4,.75)]
    def ribbon(extra,d):
        return [[face(x,y+sign*(w+extra),d) for x,y,w in path] for sign in [-1,1]]
    strip(m,*ribbon(2.4,.75),'#9b620a')
    strip(m,*ribbon(1,1.4),'#ffe309')
    strip(m,*ribbon(-.55,2.15),'#fffd79')

    # A cut-glass bell. The pale upper facets and bottom lip carry more
    # tint than the front windows. Glass never writes an opaque pupil.
    prof=[(-103,12),(-88,59),(-51,98),(-15,114),(25,113),(56,94),(83,73)]
    # Keep a stable front facet with a sloped upper edge and a golden foot.
    rings=[]
    for y,r in prof:
        rings.append(np.asarray([h(r*sin(a),y,r*.97*cos(a)) for a in np.arange(12)*tau/12+pi/12]))
    for i,(a,b) in enumerate(zip(rings,rings[1:])):
        for j in range(12):
            k=(j+1)%12
            front=j in [10,11,0]
            side=j in [2,3,8,9]
            alpha=[.34,.18,.061,.048,.073,.19][i]
            col='b7c7de'
            if not front:alpha+=.058
            if side:
                alpha+=.18
                col='657698' if j in (2,9) else '798cb3'
            if i==0:col='fdecc5'
            if i==1 and j in (9,10):alpha=.52;col='fff8db'
            if i==5:col='f6ce5f'
            g.face([a[j],a[k],b[k],b[j]],np.mean([a[j],b[k]],0)-h(0,0,0),tint(col,alpha))
    g.face(rings[0],-Y,tint('fff3d8',.51))
    g.face(rings[-1],Y,tint('f1ce61',.22))
    # Thin cut edges catch a hard reflection. These share the facet corners.
    for j in [2,3,9,10]:
        pts=[q[j] for q in rings]
        inner=[q[j]*.935+q[(j+(1 if j>6 else -1))%12]*.065 for q in rings]
        strip(g,pts,inner,tint('fffadd',.66),Z+(1 if j<6 else -1)*X)
    # The bottom spring of the dome is picked out in warm glass, above
    # the collar. A blue-gray horizontal arris follows the upper facets.
    for i in [1,4,5]:
        a,b=rings[i],rings[i+1]
        for j in [9,10,11,0,1]:
            k=(j+1)%12
            tone=tint('fff0a3',.41) if i==5 else tint('95a1c2',.31)
            g.face([a[j],a[k],a[k]+(b[k]-a[k])*.048,a[j]+(b[j]-a[j])*.048],Z,tone)
    for i,j in [(0,10),(1,9),(1,1)]:
        a,b=rings[i],rings[i+1]
        k=(j+1)%12
        g.face([a[j],a[k],a[k]+(b[k]-a[k])*.09,a[j]+(b[j]-a[j])*.09],Z,tint('ffffed',.68))


def jacket(m):
    # The torso has a wide flat chest for the shield and inset lapels.
    # The beveled sides and back taper down to a heavy fitted belt.
    torso=[bevel([x,y,-5],w,d,k) for x,y,w,d,k in [
        (299,212,59,41,.27),(300,238,81,59,.22),
        (308,291,69,57,.24),(313,328,44,39,.35),(315,346,41,36,.36)]]
    m.sweep(torso,['steel','steel','steel','indigo'],(None,None))
    # Draw the lapels as shaped metal inserts, folded over the chest break.
    def panel(positions,mat):
        pts=[[vec(x,y,z) for x,z in pairs] for y,pairs in positions]
        for a,b in zip(pts,pts[1:]):
            for j,p in enumerate(mat):
                m.face([a[j],b[j],b[j+1],a[j+1]],Z,p)
    for side in (-1,1):
        rows=[]
        for y,cx,inner,outer,z in [(237,300,25,51,54.5),(291,308,16,39,52.6),(326,313,9,23,35.9)]:
            rows.append((y,[(cx+side*v,z+dz) for v,dz in
                        [(inner,0),(inner+2,3),(outer-3,3),(outer,0)]]))
        panel(rows,['brass','#f0dab0' if side<0 else '#d5ba88','ivory'])
    def inset(x,y,z,edge,inner):
        return [vec(x-w,y,z+d) for w,d in [(edge,0),(inner,2)]]+[
                vec(x+w,y,z+d) for w,d in [(inner,2),(edge,0)]]
    shield=[inset(306,263,54.4,25,20.5),inset(309,291,53.4,17,13),inset(312,314,42.8,10.5,7)]
    for j,(a,b) in enumerate(zip(shield,shield[1:])):
        for k,mat in enumerate(['#96631a','#fff34b' if not j else '#ffc704','#d7951a']):
            m.face([a[k],a[k+1],b[k+1],b[k]],Z,mat)
    m.face(shield[0],-Y,'brass')
    m.face(shield[-1],Y,'brass')

    # Brass cords at the belt edges and a depressed central clasp.
    belt=[bevel([315,y,-5],w,d,.37) for y,w,d in
          [(323,44,39),(326,48,42),(330,48,42),(351,46,42),(355,45,41)]]
    m.sweep(belt,['indigo','brass','steel','indigo'],('indigo','indigo'))
    block(m,vec(315,340,38),X*13,Y*7,Z*1.7,'brass')
    block(m,vec(315,340,39.5),X*9,Y*4,Z,'indigo','#373246')

    # A flared undercoat between individual stiff, gold-edged panels.
    waist=vec(315,344,-6)
    def flare(a,r,h):
        return waist+vec(r*sin(a),h,r*.76*cos(a))
    start=[flare(a,42,5) for a in np.arange(8)*tau/8]
    end=[flare(a,82,83) for a in np.arange(8)*tau/8]
    m.sweep([start,end],['indigo'],(None,'indigo'))
    for j in range(8):
        a=j*pi/4+.049
        b=(j+1)*pi/4-.049
        bias=6*cos(a+.3)
        L=[flare(a,44,7),flare(b,44,7),flare(b,41,7),flare(a,41,7)]
        M=[flare(a,67,40),flare(b,67,40),flare(b,61,40),flare(a,61,40)]
        B=[flare(a,100,84+bias),flare(b,100,80+bias),flare(b,94,80+bias),flare(a,94,84+bias)]
        H=[flare(a,102,89+bias),flare(b,102,85+bias),flare(b,95,85+bias),flare(a,95,89+bias)]
        # Only panels with a second paint need the intermediate bend.
        surfaces=[['ivory','steel','indigo','brass'],['steel','steel','indigo','steel']]
        if j in [1,3,4,6]:
            m.sweep([L,M,B,H],[['steel','indigo','indigo','brass']]+surfaces,(None,'indigo'))
        else:
            m.sweep([L,B,H],surfaces,(None,'indigo'))

    # Neck and twelve light boxes with metal faces. The facets run at
    # a slight cant to match the dome's tilt.
    def neck(y,r):
        return np.array([vec(306+r*sin(a),y-r*.085*sin(a),r*.87*cos(a)) for a in np.arange(12)*tau/12-pi/12])
    collar=[neck(y,r) for y,r in [(192,80),(197,84),(201,83),(231,73),(237,68),(242,64)]]
    m.sweep(collar,['brass','steel','indigo','steel','brass'],('indigo','indigo'))
    for j in range(12):
        def window(x,y):
            a,b=collar[2],collar[3]
            k=(j+1)%12
            return (a[j]*(1-x)+a[k]*x)*(1-y)+(b[j]*(1-x)+b[k]*x)*y
        n=unit(vec(sin(j*pi/6),.27,cos(j*pi/6)))
        def frame(x,y,d):
            return [window(p,q)+d*n for p,q in [(x,y),(1-x,y),(1-x,1-y),(x,1-y)]]
        banded(m,frame(.15,.17,.13),frame(.217,.258,1.25),'#95631c','#ffdf04',n)

def shoulders(m):
    # Asymmetric oversized cream pauldrons with a shadowed under-rim.
    for side,center in [(-1,vec(166,257,14)),(1,vec(392,231,-30))]:
        u=unit(vec(1,-.12 if side<0 else -.49,.02))
        v=unit(np.cross(Z,u))
        def pad(y,w,d):
            return bevel(center+v*y,w,d,.31,u,Z)
        loops=[pad(-34,33,30),pad(-20,54,42),pad(5,76 if side<0 else 53,53),pad(11,75 if side<0 else 52,52),pad(23,57 if side<0 else 45,43)]
        m.sweep(loops,['ivory','ivory','brass','steel'],('ivory','indigo'))
        if side>0:
            # Triangular enamel inset follows the rise of the visible panel.
            m.face([center+v*(-19)+u*9+Z*43.1,center+v*(-19)+u*31+Z*43.1,
                    center+u*22+Z*51.7],Z,'#ffdf00')
    # Vane pedestal and windowed cap are planted directly in the pauldron.
    axis0=vec(151,219,18)
    base=[oval(axis0+vec(dx,dy,0),r,r,8,pi/8) for dx,dy,r in
          [(2,17,38),(0,11,39),(-5,-9,30),(-7,-14,22),(-8,-17,13)]]
    m.sweep(base,['steel','indigo','steel','indigo'],('indigo','steel'))
    for j in range(8):
        a,b=base[1],base[2]
        k=(j+1)%8
        def p(w,h):
            return ((1-w)*a[j]+w*a[k])*(1-h)+((1-w)*b[j]+w*b[k])*h
        n=unit((a[j]+a[k])*.5-axis0)
        m.face([p(w,h)+n*1.2 for w,h in [(.24,.23),(.69,.23),(.69,.78),(.24,.78)]],n,'#ffda06')
    beam(m,[143,207,18],[120,171,40],6,5,'steel')
    # A true hollow vane with two fittings, pitched to be readable in profile.
    cen=vec(109,147,0)
    U=unit(vec(1,-.245,0))
    V=unit(vec(.112,.455,.88))
    W=unit(np.cross(U,V))
    loops=[]
    for a in np.arange(14)*tau/14:
        v=U*cos(a)+V*sin(a)
        loops.append([cen+v*r+W*z for r,z in [(49,-3),(56,-3),(56,3),(49,3)]])
    m.sweep(loops+loops[:1],['gold']*14)
    for side in [-1,1]:
        pos=cen+V*52*side
        block(m,pos,U*8,V*11,W*9,'ivory')
        block(m,pos,U*3,V*12,W*9.35,'brass')


def guard(m,elbow,wrist,width):
    # An angular flared gauntlet with recessed contrast and wrist binding.
    a,b=map(np.asarray,(elbow,wrist))
    u,v=axis(a,b)
    def r(k,w):
        return bevel(a*(1-k)+b*k,w,w*.85,.36,u,v)
    loops=[r(*q) for q in [(-.05,18),(.14,21),(.79,width),(.87,width+1),(1,width-3)]]
    m.sweep(loops,['indigo','steel','brass','indigo'],('steel','indigo'))
    def patch(across,lo,hi,d):
        result=[]
        for i,s in [(lo,-1),(hi,-1),(hi,1),(lo,1)]:
            rad=21*(1-i)+width*i
            c=(a*.86+b*.14)*(1-i)+(a*.21+b*.79)*i
            result.append(c+u*s*across+v*(.85*rad+d))
        return result
    banded(m,patch(11,.16,.86,.15),patch(8,.20,.82,1.15),'#9a6514','#ffe61a',v)

def present(m):
    # A bent arm leads from the raised plate into a broad palm. Four
    # tapered digits in a fan turn upward toward the lifted thumb.
    sh,el,wr=vec(395,240,-32),vec(457,212,-26),vec(523,171,-11)
    beam(m,sh,el,23,18,'indigo')
    pearl(m,el,[19,18,18],'steel',6,3)
    guard(m,el,wr,37)
    u=unit(vec(1,-.23,.08))
    v=unit(vec(.21,1,.2))
    hand=[bevel(wr+u*t+v*dy,h,d,.32,v,Z) for t,h,d,dy in
          [(-6,14,12,0),(11,23,17,2),(34,23,15,3),(45,20,12,3)]]
    m.sweep(hand,['ivory','ivory','ivory'],(None,'ivory'))
    for j,(dia,t,y,depth) in enumerate([(5.25,79,-13,-6),(5.9,88,-1.8,1),(5.8,90,10,6),(5.2,81,21,6)]):
        start=wr+u*32+v*(y*.91)+Z*depth
        mid=wr+u*(t-16)+v*y+Z*(depth+2)
        end=wr+u*t+v*(y+4)+Z*(depth+1)
        rings=[oval(pt,d*1.07,d*1.63,4,.68,v,Z) for pt,d in [(start,dia*1.09),(mid,dia),(end,dia*.72)]]
        m.sweep(rings,['ivory','ivory'],(None,'ivory'))
    thumb=[vec(533,162,1),vec(529,145,4),vec(534,128,4),vec(547,114,3)]
    m.sweep([oval(p,r,r,6,.13,unit(vec(.93+s,.45+s,0)),Z) for p,r,s in
             zip(thumb,[12,11,9.5,6],[-.34,-.16,.18,.31])],['ivory']*3,(None,'ivory'))

def almanac(m):
    # The four-panel weather book, turned toward the viewer. One hand
    # reaches around the real page block and closes over the slate binding.
    el=vec(99,322,16)
    beam(m,[148,258,6],el,20,19,'ivory')
    pearl(m,el,[21,23,20],'indigo',6,3)
    wr=vec(110,358,64)
    guard(m,el,wr,34)
    u=unit(vec(1,.36,-.046))
    v=unit(vec(-.354,1,.13))
    n=unit(np.cross(u,v))
    v=unit(np.cross(n,u))
    def p(x,y,z):return vec(185,345,69)+x*u+y*v+z*n
    def cover(w,d,z):
        return bevel(p(0,0,z),w,d,.09,u,v)
    layers=[cover(57,65,-12),cover(54,62,-7),cover(54,62,4),cover(57,65,9),cover(54,62,12)]
    m.sweep(layers,['indigo','leaf','brass','steel'],('steel','steel'))
    # The back board has a brass perimeter and a small fixed binder.
    rim(m,cover(48,57,-12.6),cover(46,55,-12.8),'#bf9854',-n)
    block(m,p(-54,0,-1),u*4,v*60,n*12,'indigo','steel')
    block(m,p(-2,-65,2),u*23,v*10,n*13,'ivory','#e5c98c')
    block(m,p(-2,-69,2),u*18,v*3,n*13.6,'brass')
    def shape(coords,z,mat):
        m.face([p(x,y,z) for x,y in coords],n,mat)
    def skyrect(lo,top,hi,bottom,z,mat):
        shape([(lo,top),(hi,top),(hi,bottom),(lo,bottom)],z,mat)
    skyrect(-46,-47,46,50,12.28,'#b8ab83')
    for x in [-45,1]:
        for y in [-46,3]:skyrect(x,y,x+44,y+46,12.63,'#43465d' if y<0 else '#373b55')
    # Half sun with five rays in the upper left.
    half=[(-23+14*cos(a),-9-14*sin(a)) for a in np.linspace(0,pi,9)]
    shape(half,13.2,'#ffe227')
    for i in range(5):
        a=.22+i*.67
        x,y=cos(a),sin(a)
        shape([(-23+x*r+y*d,-9-y*r+x*d) for r,d in [(14,-2.6),(23,-2.5),(23,2.5),(14,2.6)]],
              13.37,'#ffec55')
    # Overlapping lobes are single solid shapes, triangulated to the center.
    for x,y,s in [(23,-16,1),(23,33,1.08)]:
        outline=[(-15,5),(-15,-1),(-11,-6),(-7,-6),(-4,-11),(4,-11),
                 (8,-6),(12,-5),(15,-1),(15,5)]
        path=[p(x+dx*s,y+dy*s,13.35) for dx,dy in outline]
        for a,b in zip(path,path[1:]+path[:1]):
            m.face([p(x,y,13.35),a,b],n,'#f2deb4')
    # The back of the glove sinks into the gauntlet. Each curved finger
    # has a visible root at the edge, a knuckle and a tapered tip.
    pearl(m,p(-60,17,-4),[20,26,14],'ivory',7,3)
    for j in range(4):
        y=1+j*11.3
        steps=[(-65,y,-4,6),(-66,y,14,7),(-56,y-1,23,7.2),
               (-22+abs(1-j)*3,y-7,17,5.5)]
        rings=[]
        for k,(x,dy,z,r) in enumerate(steps):
            cross=unit(-u+n*.15) if k==0 else unit(-u+n) if k==1 else n
            rings.append(oval(p(x,dy,z),r,r*1.19,5,.18,v,cross))
        m.sweep(rings,['ivory']*3,(None,'ivory'))

def boots(m):
    # Each pointed tip follows the line of the hanging shin. The left
    # leg kicks back into the silhouette, the far toe marks the base.
    for hip,knee,ankle,tip in [
        ((285,391,3),(225,465,7),(185,506,-9),(130,561,-53)),
        ((345,390,-19),(324,486,-10),(290,560,-21),(281,632,-32))]:
        hip,knee,ankle,tip=map(np.array,(hip,knee,ankle,tip))
        u,v=axis(hip,knee)
        m.sweep([oval(pt,r,r*.89,7,.21,u,v) for pt,r in
                 [(hip,33),(hip*.43+knee*.57,29),(knee,17)]],['steel','indigo'],('indigo','steel'))
        pearl(m,knee,[18,19,17],'indigo',5,3)
        u,v=axis(knee,ankle)
        def row(k,w,d):
            return bevel(knee*(1-k)+ankle*k,w,d,.38,u,v)
        # The cuff opens wider than the shin, with a little gold lip.
        loops=[row(-.03,19,18),row(.10,33,30),row(.19,32,29),row(.91,21,20),row(1,19,19)]
        m.sweep(loops,['ivory','brass',['steel']+['ivory']*7,'indigo'],('indigo','steel'))
        def lamp(w1,w2,f,g,d):
            result=[]
            for t,w in [(f,-w1),(f,w1),(g,w2),(g,-w2)]:
                k=.19+.72*t
                result.append(knee*(1-k)+ankle*k+u*w+v*(29-9*t+d))
            return result
        banded(m,lamp(13,8,.05,.95,.2),lamp(9,5,.14,.88,1.3),'#333046','#ffe11d',v)
        u,v=axis(ankle,tip)
        loops=[oval(p,r,r,5,.27,u,v) for p,r in
               [(ankle+(ankle-tip)*.10,16),(ankle*.71+tip*.29,23),(tip,0)]]
        m.sweep(loops,['steel','steel'],('indigo',None))

def build(source):
    body,glass=Sculpt(),Sculpt()
    sky(body,glass)
    jacket(body)
    shoulders(body)
    present(body)
    almanac(body)
    boots(body)
    return [body.finish(),glass.finish()]

if __name__=='__main__':
    c.run('forecaster',build)
