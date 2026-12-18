"""Lumen Dabb G536, drawn in the frame of the square Gallery portrait.

Tapered finger sweeps grip a lifted horn dish. Liquid runs down the forearms,
while a separate clear flask hangs from the cross-body strap. The garment
has a folded hood, heavy linen pleats and a ragged, turned hem.
"""
from pathlib import Path
from math import cos, sin, pi, tau, sqrt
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
        swatches=np.asarray(self.swatches)
        assert swatches.min()>=0 and swatches.max()<1.000001
        full=np.column_stack((p,np.rint(swatches*255)/255))
        data,new=np.unique(full,axis=0,return_inverse=True)
        return data[:,:3],data[:,3:],new.reshape(-1)[np.asarray(self.faces,int)]

def oval(pos,rx,rz,sides=8,phase=0,across=X,back=Z):
    return np.array([np.asarray(pos)+cos(t)*rx*across+sin(t)*rz*back
                    for t in phase+np.arange(sides)*tau/sides])

def strip(m,left,right,paint,out=Z):
    for j in range(len(left)-1):
        m.face([left[j],left[j+1],right[j+1],right[j]],out,paint)

def rim(m,outside,inside,paint,out=Z):
    m.band(outside,inside,paint,hints=[out]*len(outside))


PALETTE={
 'linen':('463834','68513f','907860','b39b7e','ccb697','e4d2b7','f4e7d3'),
 'lining':('322b2b','4c3a33','635043','846952','9e8060','bfa082','d7bd9d'),
 'leather':('2c1c1b','43271c','5c3828','7c4c32','936244','b68259','d29e73'),
 'cork':('57321e','784425','9b5e35','ac7143','c78751','d59966','edb988'),
 'honey':('78411b','b46313','d98c16','ecab28','ffcb49','fbe792','fff6c8'),
 'horn':('5f3b22','825334','a87443','cb9860','e7be84','f4d9aa','fff3ce'),
 'metal':('432920','764425','906034','bb894b','e4b268','f7d594','fff3c9'),
 'ink':('0b0e19','101627','161f32','212e45','2b3a57','445473','687798'),
 'light':('087183','0798ab','01bfcb','04e5e7','40fffb','92ffff','e8ffff'),
 'glass':('284855','36596c','507e87','82b9bb','b1deda','d4ffff','ffffff'),
}

def skin(p,n):
    # Warm bounced light near the smock, cold water light on the wrists
    # and a narrow blue edge on the rounded charcoal silhouette.
    d=max(0,n@SUN)
    rim=max(0,1-abs(n[2]))**3
    base=tint('101523')*.58 + tint('3b4963')*(.08+.87*d*d)
    base+=rim*tint('506785')*(.32+.54*d)
    if p[1]<190:
        a=max(0,1-max(0,p[1]-58)/132)*max(0,-.5*n[1]+.22)
        base+=tint('12788d')*(.10*a)
    base[3]=1
    return np.minimum(base,1)

def liquid(p,n):
    k=max(0,.4+.49*(n@SUN))
    return tint('0096b0')*(1-k)+tint('48ffff')*k

def loft(m,loops,col,close=(None,None),soft=.68,reverse=False):
    # Compute a normal per vertex from the two parameter directions, and
    # retain part of the facet lighting for the faceted shelf style.
    points=np.asarray(loops)
    mid=points.mean(1,keepdims=True)
    rad=points-mid
    lateral=np.roll(points,-1,axis=1)-np.roll(points,1,axis=1)
    along=np.gradient(points,axis=0)
    normals=np.cross(lateral,along)
    normals*=np.where((normals*rad).sum(2,keepdims=True)<0,-1,1)
    normals/=np.maximum(1e-9,np.linalg.norm(normals,axis=-1,keepdims=True))
    if reverse:normals*=-1
    count=len(loops[0])
    for i,(a,b) in enumerate(zip(loops,loops[1:])):
        mat=col[i] if isinstance(col,list) else col
        for j in range(count):
            k=(j+1)%count
            indices=((i,j),(i,k),(i+1,k),(i+1,j))
            outer=rad[i,j]+rad[i+1,k]
            if reverse:outer=-outer
            face_dir=unit(np.cross(a[k]-a[j],b[k]-a[j]))
            if face_dir@outer<0:face_dir=-face_dir
            colors=[]
            for r,s in indices:
                n=unit(face_dir*(1-soft)+normals[r,s]*soft)
                value=mat(points[r,s],n) if callable(mat) else light(n,mat)
                colors.append(value)
            m.face([a[j],a[k],b[k],b[j]],outer,colors)
    for j,k,mat in [(0,1,close[0]),(-1,-2,close[1])]:
        if mat is not None:m.face(points[j],mid[j,0]-mid[k,0],mat)

def puff(m,center,radii,dye=skin,sides=10,rings=5,phase=0):
    w,h,d=radii
    loops=[]
    for a in np.linspace(.24,pi-.24,rings):
        loops.append(oval(np.asarray(center)-Y*h*cos(a),w*sin(a),d*sin(a),sides,phase))
    loft(m,loops,dye,(dye,dye))

def sweep(m,steps,paint,segments=8,axis=Z,closed=(True,True),soft=.68):
    """Carry an elliptical section around the knuckles and bent limbs."""
    pts=np.array([q[:3] for q in steps],float)
    rings=[]
    along=np.gradient(pts,axis=0)
    for i,p in enumerate(pts):
        t=unit(along[i])
        # Parallel transport avoids a sudden half turn around a curled fingertip.
        if i==0:
            f=unit(np.cross(t,axis))
        else:
            f=unit(f-t*(f@t))
        g=unit(np.cross(f,t))
        r=steps[i][3]
        d=r if len(steps[i])<5 else steps[i][4]
        rings.append(oval(p,r,d,segments,0,f,g))
    caps=tuple((paint[i] if isinstance(paint,list) else paint) if on else None for i,on in zip([0,-1],closed))
    loft(m,rings,paint,caps,soft)
    return np.array(rings)

def face(m):
    # The luminous discs are sculpted into the upturned dome. The small
    # charcoal crescent between them remains unlit, even in a close view.
    C=vec(309,245,2)
    U=unit(vec(.969,-.209,-.27))
    N=unit(vec(.16,-.455,.87))
    V=unit(np.cross(N,U))
    U=unit(np.cross(V,N))
    def summit(x,y,lift=0):
        w=sqrt(max(0,65**2-x*x-y*y))
        return C+U*x+V*y+N*(w+lift)
    # Orient the gores towards the face, including the full surface behind
    # the eyes. This preserves a rounded profile when the figure turns.
    loops=[]
    for angle in np.linspace(.13,pi-.13,10):
        loops.append(oval(C+N*(65*cos(angle)),65*sin(angle),65*sin(angle),16,0,U,V))
    loft(m,loops,skin,(skin,skin),.77)
    for sign in [-1,1]:
        cx,cy=sign*27,-1.5
        def contour(r,h):
            return [summit(cx+r*cos(a),cy+r*sin(a),h) for a in np.arange(12)*pi/6]
        socket=[contour(r,d) for r,d in [(23,-2.8),(20,.5),(17,2.4),(13,3.9),(7,5.4)]]
        # Radial color stops keep a white-hot center without an extra
        # material and keep the dark annular recess behind the lens.
        colors=['122538','125563','00bbc7','21f7f8','8cffff']
        for k,(a,b) in enumerate(zip(socket,socket[1:])):
            rim(m,a,b,np.array([tint(colors[k]),tint(colors[k]),tint(colors[k+1]),tint(colors[k+1])]),N)
        center=summit(cx,cy,5.9)
        for i in range(12):
            m.face([socket[-1][i-1],socket[-1][i],center],N,
                   [tint('8cffff'),tint('8cffff'),tint('ddffff')])
    lip=[(-16,18,.72),(-11,13,1.8),(-5,10,2.4),(0,9,2.6),(6,10,2.4),(12,14,1.9),(17,18,.68)]
    bottom=[summit(x,y+w+2,1.2) for x,y,w in lip]
    lower=[summit(x,y+w,1.55) for x,y,w in lip]
    upper=[summit(x,y-w,1.3) for x,y,w in lip]
    strip(m,lower,bottom,'#405469',N)
    strip(m,upper,lower,'#080915',N)


def arms(m):
    # Charcoal shoulder masses emerge directly through the scooped armholes.
    # The near arm travels forward, while its mate passes behind the dish.
    for rows in [
        [(245,303,-7,57,58),(209,302,0,66,63),(177,269,19,68,66),
         (152,238,35,70,62),(146,216,43,61,55),(146,200,46,48,42)],
        [(380,259,-24,49,50),(416,269,-44,57,61),(453,251,-52,59,59),
         (473,224,-55,60,56),(481,205,-56,50,50),(481,188,-55,41,40)],
        [(128,258,36,24,24),(141,244,39,54,50),(154,222,44,71,65),
         (169,196,48,74,67),(188,166,51,71,65),(211,141,52,57,56),
         (222,125,53,48,48),(229,106,52,45,43)],
        [(469,261,-60,22,21),(472,239,-58,54,47),(477,215,-56,65,60),
         (477,184,-47,62,61),(480,157,-37,58,53),(485,127,-28,47,43),
         (484,107,-26,44,36)]
    ]:
        # End caps buried inside the elbow masses would be invisible.
        upper=rows[0][3]>40
        sweep(m,rows,skin,12,closed=(upper,not upper),soft=.74)
    # The palms span the horn tips. Three independent, broad fingers wrap
    # each end, one under the belly and two reaching over the outer rim.
    puff(m,[236,103,39],[55,51,57],skin,11,6)
    puff(m,[487,103,-26],[47,47,52],skin,11,6)
    digits=[
        [(222,107,51,25),(235,111,70,29),(254,114,80,28),(279,110,83,26),
         (301,101,83,23),(314,96,82,15),(319,95,80,7)],
        [(225,109,53,26),(218,87,67,25),(221,65,71,24),(239,51,69,23),
         (257,41,65,22),(271,35,58,18),(279,32,53,9)],
        [(212,96,23,23),(199,72,23,24),(204,48,22,23),(219,35,20,21),
         (236,28,15,18),(244,26,12,9)],
        [(492,111,-8,25),(485,110,13,27),(474,103,24,26),(463,91,31,23),
         (452,81,34,19),(444,77,34,10)],
        [(499,108,-5,21),(515,87,0,22),(517,65,6,21),(506,49,3,19),
         (498,40,-3,16),(488,35,-9,9)],
        [(511,103,-40,22),(526,78,-44,21),(524,54,-48,21),(511,40,-49,19),
         (496,34,-48,17),(484,34,-45,10)]
    ]
    for rows in digits:sweep(m,rows,skin,8,closed=(False,True),soft=.79)

def feet(m):
    for side,ankle,knee,thigh in [
        (-1,vec(163,582,14),vec(202,544,8),vec(237,471,-4)),
        (1,vec(329,582,-17),vec(352,544,-17),vec(365,471,-19))]:
        # Bowed shins, swollen calves and a heel that rests on the same
        # plane as the toes. The large near foot leads by half a step.
        points=[thigh,thigh*.60+knee*.4,knee,knee*.44+ankle*.56,ankle,ankle+Y*18]
        sizes=[49,50,48,44,34,30]
        sweep(m,[(*p,r,r*.99) for p,r in zip(points,sizes)],skin,10,closed=(False,True))
        foot=ankle+vec(3,0,9)
        loops=[oval(foot+vec(k,y,z),w,d,10,.2) for k,y,z,w,d in [
            (-2,-17,-8,26,30),(-3,4,0,38,43),(0,22,3,45,47),
            (4,39,8,43,50),(6,46,10,35,40)]]
        loft(m,loops,skin,(skin,skin))
        for j,(dx,dz,r) in enumerate([(-26,41,17),(3,46,18),(30,36,16)]):
            pos=foot+vec(dx,0,dz)
            toes=[oval(pos+vec(0,y,z),r*w,r*d,7,.1) for y,z,w,d in
                  [(14,-6,.42,.66),(24,-2,.92,1.17),(39,3,1,1.10),(47,4,.76,.81)]]
            loft(m,toes,skin,(skin,skin))

def bowl(m):
    # The long tips lift above the central pool. A rolled ivory lip leads
    # inward to the dipped water surface and out to the striped horn.
    n=24
    def profile(t,rx,rz,low,rise,sag):
        x=rx*sin(t)
        return vec(372+x,low-rise*sin(t)**2+sag*cos(t)+.027*x,4+rz*cos(t)-.18*x)
    def ring(*p):
        return np.asarray([profile(t,*p) for t in np.arange(n)*tau/n])
    rings=[ring(*q) for q in [(124,61,48,30,14),(130,65,43,28,15),(134,69,46,29,15),
           (133,68,55,30,14),(124,60,77,33,11),(103,47,98,29,8),
           (71,35,111,19,6),(35,16,119,6,3)]]
    # On the inside bevel the top surface is visible looking down.
    rim(m,rings[0],rings[1],'horn',-Y)
    rim(m,rings[1],rings[2],'#ffe1a0',-Y)
    for i in range(2,len(rings)-1):
        a,b=rings[i],rings[i+1]
        mats=[]
        for j in range(n):
            flute=(cos(.4+j*1.51+i*.30)+.6*sin(j*2.9+i*.32))
            value=1 if flute>.9 else -1 if flute<-.82 else 0
            def color(p,n,off=value):
                base=light(n,'horn',off)
                # Reflected light pools at the wet edge and beneath the lip.
                glint=.11*max(0,1-abs(p[0]-377)/133)
                return base*(1-glint)+tint('23cdcf')*glint
            mats.append(color)
        m.band(a,b,mats if i!=2 else 'honey')
    m.face(rings[-1],Y,'horn')
    # Slightly concave pool with a bright water line and a broken glint.
    pool=[rings[0],ring(116,57,46,25,14),ring(95,43,44,17,12),
          ring(63,26,43,8,8),ring(28,11,41,1,3)]
    for i in range(len(pool)-1):
        a,b=pool[i],pool[i+1]
        t=['#83fffd','#09e5e6','#14c8d2','#02bdcc'][i]
        for j in range(n):
            k=(j+1)%n
            col='#e6ffff' if (i==1 and j in (3,4,19,20)) or (i==2 and j in (9,11,12)) else t
            m.face([a[j],a[k],b[k],b[j]],-Y,col)
    m.face(pool[-1],-Y,'#28e6e1')


def smock(m):
    # A dark body is visible inside both armholes. The scoop, arm openings
    # and back of the smock form one continuous folded edge.
    torso=[oval([x,y,z],w,d,12,.10) for x,y,z,w,d in [
        (309,233,-7,64,42),(302,270,-7,102,52),(293,319,-10,130,69),
        (283,396,-14,115,73),(277,462,-16,110,71),(277,506,-16,94,57)]]
    loft(m,torso,skin,(None,skin))
    def point(a,t,extra=0):
        u,v=sin(a),cos(a)
        side=u**10
        y0=259+(39 if v>0 else 4)*v**6-58*sin(2*a)**2+76*side-15*u
        y0+=2.1*cos(13*a+.2)
        bottom=527+29*v-8*u+8*sin(3*a+1)+4.4*sin(11*a-1)+3.6*sin(19*a)
        # The front cloth gathers into shallow slanted ridges below the
        # neck, then opens out into wider pleats at the hem.
        fall=(1-t)*y0+t*bottom
        y=fall+9.5*sin(pi*t)*sin(a*2-.1)
        ripple=.48*sin(6*a+.4+t*.35)+.39*cos(9*a+.75-t*.59)+.26*sin(12*a-.2+t*.2)
        gather=(6.5+10.5*t)*ripple
        y+=ripple*4*t*sin(3*a+1.7)
        grow=(8*cos(t*16.5-.6+a*1.7)*max(0,1-1.25*t)+2.0*cos(12*a+1))*(1-abs(u)**2)
        width=110+46*t+9*sin(pi*t)+gather+extra+side*15*(1-t)
        depth=76+23*t+6*sin(pi*t)+grow+gather+extra
        x=299-22*t+width*u+12*v
        z=-14+depth*v-12*u
        return vec(x,y,z)

    n=36
    def roundrow(t,extra=0):
        return np.asarray([point(a,t,extra) for a in np.arange(n)*tau/n])
    times=[0,.031,.119,.189,.255,.352,.49,.67,.885,.973,1]
    loops=[roundrow(t,off) for t,off in zip(times,[1,2,0,3,-1,2,0,0,0,1,.8])]
    def fabric(p,n):
        # The upward edges catch light while the inner folds stay warm.
        d=.44+.53*float(n@SUN)
        a=np.arctan2((p[0]-289)*.66,p[2]+14)
        wrinkle=.57*sin(6*a+.4)+.44*cos(9*a+.35)+.23*sin(12*a)
        d+=wrinkle*.13
        f=max(0,min(1,d))
        idx=f*(len(PALETTE['linen'])-1)
        lo=int(idx);hi=min(6,lo+1)
        return tint(PALETTE['linen'][lo])*(1+lo-idx)+tint(PALETTE['linen'][hi])*(idx-lo)
    loft(m,loops,['linen']+[fabric]*8+['linen'],soft=.40)
    # Thick returned hem and inner lining, visible below the hanging folds.
    inner=roundrow(1,-5)
    rim(m,loops[-1],inner,'lining',Y)
    loft(m,[inner,roundrow(.76,-7),roundrow(.60,-9)],'lining',reverse=True)
    rim(m,loops[0],roundrow(0,-5),'linen',-Y)
    loft(m,[roundrow(0,-5),roundrow(.25,-9),roundrow(.54,-9),roundrow(.60,-9)],'lining',reverse=True)
    # Short torn tabs grow from the hem, pointing down rather than floating.
    for j in [0,1,3,4,7,11,16,18,21,23,27,29,32,34]:
        a,b=loops[-1][j],loops[-1][(j+1)%n]
        root=a*.67+b*.33
        tip=root+vec(sin(j*5)*3,5+(j*7)%13,cos(j*3)*2)
        outside=unit((a+b)*.5-vec(277,(a[1]+b[1])*.5,-14))
        m.face([a*.86+b*.14,tip,a*.48+b*.52],outside,'linen')
        m.face([a*.86+b*.14,tip,a*.48+b*.52],-outside,'lining')
    # The broad rolled edge follows the exact dips of the armholes.
    for j in range(n):
        k=(j+1)%n
        a,b=loops[0][j],loops[0][k]
        d,e=loops[1][j],loops[1][k]
        edge=unit((a+b)*.5-vec(299,(a[1]+b[1])*.5,-14))
        m.face([a+edge,b+edge,e+edge*1.2,d+edge*1.2],edge,
               '#ddc6a1' if j%4==0 else 'linen')

    # Fold the hood down behind the head. It narrows into a soft point
    # across the shoulder blades instead of hiding the little face.
    hood=[oval([x,y,z],w,d,12,.08) for x,y,z,w,d in [
         (310,193,-34,43,18),(308,201,-43,68,33),(304,216,-48,83,45),
         (299,250,-58,91,50),(295,284,-65,78,49),(289,317,-72,59,41),
         (283,345,-79,34,29),(277,362,-89,10,18)]]
    loft(m,hood,['linen','lining','linen',fabric,'linen','lining','linen'],('linen','lining'),soft=.40)
    # A gathered front fold spans the lifted shoulder points. Keep the
    # upper lip low enough that the mouth can be read from the aisle.
    arcs=[]
    for row in range(4):
        arc=[]
        for i in range(13):
            a=(i-6)*pi/24
            t=[0,.047,.11,.20][row];extra=[-1,9,8,0][row]
            p=point(a,t,extra)
            p[1]+=sin(i*.65)*2
            arc.append(p)
        arcs.append(arc)
    strip(m,arcs[0],arcs[1],'#ead7b5',Z)
    strip(m,arcs[1],arcs[2],'linen',Z)
    strip(m,arcs[2],arcs[3],'lining',Z)

def harness(m):
    # The leather sling runs continuously around the garment, emerging
    # over the raised shoulder. It bends over the folds towards the flask.
    # Both painted edges follow the same cut as the central strip.
    path=[(386,210,19),(387,232,49),(375,260,61),(365,285,68),
          (350,311,71),(332,339,77),(313,368,84),(289,396,88),
          (264,423,85),(235,436,80),(201,437,78),(176,434,75),(160,430,57),
          (145,416,18),(143,397,-33),(148,390,-55),(171,380,-72),(212,354,-98),
          (255,333,-112),(298,308,-120),(334,283,-113),(359,260,-99),
          (375,228,-83),(379,208,-61),(383,197,-36),(384,202,-12)]
    sections=[]
    for j,p in enumerate(path):
        p=vec(*p)
        f=unit(np.subtract(path[(j+1)%len(path)],path[j-1]))
        n=unit(vec((p[0]-282)*.65,(p[1]-245)*.36 if p[1]<245 else 0,p[2]+15))
        if j==0 or j>=20:
            n=unit(n+vec(-.44,-.88,0))
        u=unit(np.cross(n,f))
        n=unit(np.cross(f,u))
        sections.append(np.array([p+w*u+d*n for w,d in
                           [(-15,0),(-12,3.3),(12,3.3),(15,0),(15,-2),(-15,-2)]]))
    for j,sec in enumerate(sections):
        m.band(sec,sections[(j+1)%len(path)],['#ab764c','leather','#b88459','lining','leather','lining'])
    for j in [5,7]:
        a,b=sections[j],sections[j+1]
        pts=[a[1],a[2],b[2],b[1]]
        center=np.mean(pts,0)
        m.face([center+(p-center)*.97+Z*1.2 for p in pts],Z,'#885238')
        m.face([center+(p-center)*.77+Z*1.5 for p in pts],Z,'#6e3e24')


def jar(m,g):
    # The strap passes behind a real leather collar on the neck of a
    # separate glass vial. The liquid has its own level meniscus.
    U=unit(vec(.945,.327,0))
    V=unit(vec(-.327,.945,.04))
    N=unit(np.cross(U,V))
    center=vec(267,424,101)
    def at(y):return center+y*V
    def ring(y,r,n=12):
        return oval(at(y),r,r,n,0,U,N)
    glass=[ring(*q) for q in [(-17,21),(-15,26),(-10,25),(-8,20),
          (10,20),(22,30),(100,31),(108,26),(110,18)]]
    # Dark side facets outline the wall against pale linen. Keep the
    # front pane low in opacity, with a highlight and a solid return.
    for i,(a,b) in enumerate(zip(glass,glass[1:])):
        color=[]
        for j in range(12):
            if i in (0,1,2,7):mat=tint('c0fff7',.45)
            elif j in (0,5,6,11):mat=tint('2d7087',.56)
            elif j in (4,10):mat=tint('a1eff2',.27)
            elif i in (4,6):mat=tint('b8f4ff',.27)
            else:mat=tint('97e9f6',.093)
            color.append(mat)
        g.band(a,b,color)
    g.face(glass[-1],V,tint('8cfffc',.33))
    for j in [1,4]:
        a,b=glass[5:7]
        for t0,t1 in ((.06,.30),(.36,.93)):
            def edge(k,t):
                p=a[j]*(1-t)+b[j]*t
                q=a[j+1]*(1-t)+b[j+1]*t
                return p*(1-k)+q*k+N*.24
            width=.062 if j==1 else .124
            g.face([edge(.38-width,t0),edge(.38+width,t0),edge(.38+width,t1),edge(.38-width,t1)],
                   N,tint('f0ffff',.76))

    # The meniscus stays level in world space while the bottle leans
    # beneath the shoulder. Slight cyan/white lip above the deeper fill.
    pool=[ring(53,26),ring(56,27),ring(96,27),ring(102,22)]
    for j,row in enumerate(pool[:2]):
        for k,p in enumerate(row):
            row[k]=p+V*((474+3*j-p[1])/V[1])
    def potion(p,n):
        a=.42+.58*max(0,n@SUN)
        b=np.clip((p[1]-482)/38,0,1)
        return (1-b)*((1-a)*tint('007d94')+a*tint('00cad6'))+b*tint('18ffff')
    m.sweep(pool,['#b7ffff',potion,'#1df7f5'],('#46fff6','#84ffff'))
    # Heavy cork, edge of the stopper, and strap loop wrap all the way around.
    cork=[ring(y,r,10) for y,r in [(-28,18),(-25,21),(-15,20),(-7,17)]]
    m.sweep(cork,['#d9955b','cork','leather'],('#ba7240','cork'))
    collar=[ring(y,r) for y,r in [(0,23),(2,28),(10,29),(13,23)]]
    m.sweep(collar,['metal','leather','leather'])
    # A pair of small square studs and the catch on the strap side.
    for j in (1,4):
        a,b=collar[1],collar[2]
        mid=(a[j]+a[j+1]+b[j]+b[j+1])*.25
        n=unit(mid-at(6))
        u=unit(a[j+1]-a[j])
        m.face([mid+d*u+h*V+n*.55 for d,h in [(-3,-2.5),(3,-2.5),(3,2.5),(-3,2.5)]],n,'#eabc71')

def drip(m,x,y,z,r,height=None,gold=False):
    h=height or r*3.8
    pts=[(x,y-h,z,0),(x,y-r,z,r),(x,y-.36*r,z,.76*r),(x,y,z,0)]
    loops=[oval([x,y,z],r,r,5) for x,y,z,r in pts]
    m.sweep(loops,['honey' if gold else liquid]*3)

def overflow(m):
    # Four turquoise trickles and two short amber drips pick up the
    # streaks in the horn. Each starts inside the pool or at its rim.
    for x,end,r,warm in [(318,99,4,True),(335,123,4,False),(352,154,5,False),
                         (389,125,4,False),(413,162,5.4,False),(427,109,4.1,True)]:
        q=(x-372)/134
        c=sqrt(1-q*q)
        y=46-29*q*q+15*c+.027*(x-372)
        z=4+69*c-.18*(x-372)
        dx=2 if warm else -1.4
        loops=[]
        for p in [(x,y-4,z-11,r*1.25),(x,y-2,z+1,r*1.17),
                  (x,y+8,z+3,r*.57),(x+dx,end-13,z+3,r*.32),
                  (x+dx,end-6,z+3,r),(x+dx,end-2,z+3,r*.81),(x+dx,end,z+3,0)]:
            loops.append(oval(p[:3],p[3],p[3],5,0,X,Y if len(loops)==0 else Z))
        mats=['honey' if warm else liquid]*6
        m.sweep(loops,mats)
        m.face([loops[2][1]+Z*.25,loops[3][1]+Z*.22,loops[3][2]+Z*.22,loops[2][2]+Z*.25],
               Z,'#ffe892' if warm else '#b6ffff')

def spill(m,triangles):
    # Sample the frontmost skin facets of the actual limbs. A shallow
    # ridged trail sits on that surface before turning into a hanging bead.
    a,b,c=np.moveaxis(triangles,1,0)
    ab=b-a;ac=c-a
    denominator=ab[:,0]*ac[:,1]-ab[:,1]*ac[:,0]
    valid=np.abs(denominator)>1e-8
    denominator[~valid]=1
    def surface(x,y):
        dx=x-a[:,0];dy=y-a[:,1]
        u=(dx*ac[:,1]-dy*ac[:,0])/denominator
        v=(dy*ab[:,0]-dx*ab[:,1])/denominator
        hit=(u>=-1e-7)&(v>=-1e-7)&(u+v<=1.000001)&valid
        if not np.any(hit):return None
        return np.max((a[:,2]+ab[:,2]*u+ac[:,2]*v)[hit])
    for path,tail in [
        ([(226,44),(208,64),(200,91),(191,114),(176,135),(164,154),
          (157,180),(159,201),(148,218),(137,238),(133,262)],306),
        ([(158,185),(145,204),(132,215),(119,231),(116,253)],320),
        ([(511,55),(512,71),(510,93),(506,112),(513,132),(516,160),
          (520,179),(513,198),(508,225),(498,245),(492,255)],295),
        ([(515,158),(529,184),(530,213),(525,229),(519,244)],278)]:
        left=[];ridge=[];right=[]
        for k,(x,y) in enumerate(path):
            z=surface(x,y)
            if z is None:continue
            s=3.3 if k in (0,len(path)-1) else 2.25
            vals=[surface(x+dx,y) for dx in (-s,s)]
            left.append(vec(x-s,y,z if vals[0] is None else vals[0]+.69))
            ridge.append(vec(x,y,z+2.18))
            right.append(vec(x+s,y,z if vals[1] is None else vals[1]+.59))
        strip(m,left,ridge,'#118499')
        strip(m,ridge,right,'#47fafa')
        x,y,z=ridge[-1]
        # Droplets deliberately break away beneath the elbow, as in the art.
        drip(m,x,tail,z,5,tail-y+4)
        for k in range(1,4):
            drip(m,x+sin(k*3+x)*1.4,tail+29*k,z,4.3-k*.40)

def build(source):
    m,g=Sculpt(),Sculpt()
    arms(m)
    limb=np.asarray(m.points)[np.asarray(m.faces)]
    face(m)
    feet(m)
    smock(m)
    harness(m)
    bowl(m)
    jar(m,g)
    overflow(m)
    spill(m,limb)
    return [m.finish(),g.finish()]

if __name__=='__main__':
    c.run('lumen_dabb',build)
