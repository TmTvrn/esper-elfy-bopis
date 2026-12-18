"""Standalone shelf repairs built from the original packed poses.
Python 3 and NumPy. Pass the hydrated BOPIS root followed by --out DIRECTORY.
"""
from pathlib import Path
from hashlib import sha256
from math import pi, sin, cos, sqrt, atan2, radians, hypot
import argparse, json, struct, math
import numpy as np

HASH = {'loop':'fafb61fc1be64ac5daa557b33c89962692731e831cfe1fc66cb5a9e45b87369c',
        'station':'e8ec32536028fcc809dd5ac4141a18cc0dcbde3bc2b86a65f4dd1020f338e31a'}
# Pose frames sampled from the sibling art. Each origin uses the artist's
# object space. Numeric keys select original component frames.
POSES = {
    'ash_cartographer_3d': ('station', 74.105993704, [-6.879361728, -0.141137212, -19.902076717], {
        12: ([-15.6205026, 31.0, -23.0395309], [[-0.112315, -0.9931506, -0.0322058], [0.9546776, -0.1168412, 0.2737494], [-0.2756374, 0.0, 0.9612617]]),
        19: ([1.4418925, 36.0, -18.1469678], [[0.9612617, 0.0, 0.2756374], [0.0, 1.0, 0.0], [-0.2756374, 0.0, 0.9612617]])}),
    'brazier_knight_3d': ('station', 96.124295051, [7.067805092, 0.0, 3.401419685], {
        24: ([39.1446848, 17.5706075, 20.1914252], [[0.4175945, 0.0, -0.9086335], [-0.2807832, -0.9510565, -0.1290438], [-0.8641618, 0.309017, -0.397156]])}),
    'kiln_cantor_3d': ('station', 80.134870854, [0.0, -0.476952076, -3.62724585], {
        0: ([0.0, 27.0, 0.0], [[1.12, 0.0, 0.0], [0.0, 1.1197109, 0.025448], [0.0, -0.025448, 1.1197109]]),
        6: ([0.0, 60.1434413, 0.75326], [[1.12, 0.0, 0.0], [0.0, 1.1197109, 0.025448], [0.0, -0.025448, 1.1197109]]),
        7: ([0.0, 68.2053595, 0.9364854], [[1.12, 0.0, 0.0], [0.0, 1.1197109, 0.025448], [0.0, -0.025448, 1.1197109]])}),
    'hollow_courier_3d': ('loop', 73.160195355, [0.0, 19.800139608, 0.0], {
        0: ([0.0, 0.0, 0.0], [[0.5, 0.0, -0.8660254], [0.0, 1.0, 0.0], [0.8660254, 0.0, 0.5]]),
        2: ([0.6928203, 84.0, 0.4], [[0.8829476, 0.0, -0.4694716], [0.0, 1.0, 0.0], [0.4694716, 0.0, 0.8829476]])}),
    'the_ladder_3d': ('loop', 119.414932093, [-2.831558971, -0.398554043, -1.755235496], {
        4: ([8.5733648, 67.5106606, 15.5482304], [[-0.6887495, 0.0, 0.7249994], [0.0428714, 0.9982501, 0.0407278], [0.7237308, -0.059133, 0.6875442]])}),
}

def read(path,ident):
    b=path.read_bytes()
    n=struct.unpack_from('<I',b,12)[0]
    doc=json.loads(b[20:20+n])
    def attr(i):
        a=doc['accessors'][i]
        v=doc['bufferViews'][a['bufferView']]
        ty={5122:'<i2',5123:'<u2',5121:'u1'}[a['componentType']]
        ncol={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']]
        offset=28+n+v.get('byteOffset',0)+a.get('byteOffset',0)
        return np.frombuffer(b,ty,count=v['byteLength']//np.dtype(ty).itemsize,
                             offset=offset).reshape(a['count'],-1)[:,:ncol].copy()
    out=[]
    for nd in doc['nodes']:
        if nd.get('extras',{}).get('model')!=ident: continue
        m=doc['meshes'][nd['mesh']]['primitives'][0]
        out.append((attr(m['attributes']['POSITION']),attr(m['attributes']['COLOR_0']),
                    attr(m['indices']).reshape(-1,3),nd,doc['materials']))
    return out

def save(path,rows):
    # Preserve the pack's normalized signed shorts, byte RGBA, 16-bit indices,
    # named nodes and separate alpha shell. Never recenter an individual layer.
    doc=dict(asset=dict(version='2.0',generator='BOPIS • Save Sparky • lantern repairs'),
             scene=0,scenes=[dict(nodes=list(range(len(rows))))],meshes=[],nodes=[],
             materials=[],bufferViews=[],accessors=[],buffers=[],
             extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'])
    data=bytearray()
    def attr(a,ct,ty,**metadata):
        j=len(doc['accessors'])
        doc['bufferViews'].append(dict(buffer=0,byteOffset=len(data),byteLength=a.nbytes))
        doc['accessors'].append(dict(bufferView=j,componentType=ct,count=len(a),type=ty,**metadata))
        data.extend(a.tobytes())
        data.extend(bytes(-len(data)%4))
        return j
    for i,(p,c,t,node,mat) in enumerate(rows):
        assert 0<len(p)<=65535 and len(c)==len(p) and t.max()<len(p)
        a=attr(np.pad(p.astype('<i2'),((0,0),(0,1))),5122,'VEC3',normalized=True,
               min=p.min(0).tolist(),max=p.max(0).tolist())
        doc['bufferViews'][a]['byteStride']=8
        col=attr(c.astype('u1'),5121,'VEC4',normalized=True)
        f=attr(t.astype('<u2').ravel(),5123,'SCALAR')
        doc['nodes'].append(dict(node,mesh=i))
        doc['materials']=mat
        doc['meshes'].append(dict(primitives=[dict(attributes=dict(POSITION=a,COLOR_0=col),indices=f,material=i)]))
    doc['buffers'].append({'byteLength':len(data)})
    meta=json.dumps(doc,separators=(',',':')).encode()
    meta+=b' '*(-len(meta)%4)
    if path.exists(): raise FileExistsError(path)
    path.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(data)+len(meta),len(meta),b'JSON')
                     +meta+struct.pack('<I4s',len(data),b'BIN\0')+data)

def color(hexcode,alpha=255):
    # Artist swatches are sRGB. The pack's vertex attributes are linear.
    rgb=bytes.fromhex(hexcode)
    return tuple(round(255*((x/255+.055)/1.055)**2.4 if x>10 else x/12.92) for x in rgb)+(alpha,)

def oval(x,y,a,b,n=28,angle=0):
    return [(x+a*cos(t)*cos(angle)-b*sin(t)*sin(angle),
             y+a*cos(t)*sin(angle)+b*sin(t)*cos(angle)) for t in np.arange(n)*2*pi/n]

def box(x,y,r,t): return [(x,y),(r,y),(r,t),(x,t)]

def split(poly,line):
    # Split an existing facet along a painted edge. Both sides reuse the same
    # 3D intersection, including depth. There is no decal plane or back cap.
    a,b,c=line
    d=[a*x+b*y+c for x,y,z in poly]
    if min(d)>=-1e-9:return poly,None
    if max(d)<=1e-9:return None,poly
    inside=[];outside=[]
    for j,r in enumerate(poly):
        f=d[j-1];g=d[j]
        if (f<0<g or g<0<f) and min(abs(f),abs(g))>1e-9:
            l=poly[j-1];k=f/(f-g)
            v=tuple(x+(y-x)*k for x,y in zip(l,r))
            inside.append(v);outside.append(v)
        if g>=-1e-9:inside.append(r)
        if g<=1e-9:outside.append(r)
    return inside,outside

def stamp(facets,path,ink):
    # Convex ink shape in component space. Only facets crossing its boundary split.
    x,y=np.array(path).T
    lo,hi,bot,top=min(x),max(x),min(y),max(y)
    lines=[(v-q,p-u,u*q-v*p) for (u,v),(p,q) in zip(path[-1:]+path[:-1],path) if u!=p or v!=q]
    if sum(row[2] for row in lines)<0:lines=[(-a,-b,-c) for a,b,c in lines]
    result=[]
    for poly,old in facets:
        xx,yy,_=zip(*poly)
        if min(xx)>=hi or max(xx)<=lo or min(yy)>=top or max(yy)<=bot:
            result.append((poly,old));continue
        # A fully rejected polygon must remain unsplit.
        if any(all(a*x+b*y+c<=1e-9 for x,y,z in poly) for a,b,c in lines):
            result.append((poly,old));continue
        part=poly
        for line in lines:
            if not part:break
            part,other=split(part,line)
            if other and len(other)>2:result.append((other,old))
        if part and len(part)>2:result.append((part,ink))
    facets[:]=result

def ink(facets,path,swatch):stamp(facets,path,color(swatch))
def eye(f,x,y,a,b,swatch,n=28,angle=0):ink(f,oval(x,y,a,b,n,angle),swatch)

def linked(faces):
    # A painted edge can terminate within a neighboring triangle's edge.
    # Reuse that same split point on both sides *before* rounding positions
    # to signed shorts. Only collinear segments of edited polygons qualify.
    # This cannot bridge a gap, fill a hole or connect distant surfaces.
    def key(a,b):
        x,y,z=(v-u for u,v in zip(a,b))
        d=max((x,y,z),key=abs)
        if abs(d)<1e-9:return None
        i,j,k=x/d,y/d,z/d
        u,v,w=a
        return tuple(round(r,7) for r in (i,j,k,v*k-w*j,w*i-u*k,u*j-v*i))
    lines={}
    for p,t in faces:
        for a,b in zip(p,p[1:]+p[:1]):
            h=key(a,b)
            if h:lines.setdefault(h,set()).update((a,b))
    for p,t in faces:
        ring=[]
        for a,b in zip(p,p[1:]+p[:1]):
            ring.append(a)
            strip=lines.get(key(a,b),())
            if len(strip)<=2:continue
            k=max(range(3),key=lambda j:abs(a[j]-b[j]))
            l,r=sorted([a[k],b[k]])
            interior=sorted(q for q in strip if l+1e-8<q[k]<r-1e-8)
            ring.extend(sorted(interior,key=lambda q:q[k],reverse=a[k]>b[k]))
        ring=[tuple(round(float(v),8) for v in q) for q in ring]
        ring=[q for i,q in enumerate(ring) if q!=ring[i-1]]
        if len(ring)>2:yield ring,t

def conform(faces):
    # Consolidate artificial paint splits only when the swatch and plane
    # match exactly. Never weld sheets or erase a geometric or color edge.
    def normal(a,b,c):
        u,v,w=[q-p for p,q in zip(a,b)]
        x,y,z=[q-p for p,q in zip(b,c)]
        return (v*z-w*y,w*x-u*z,u*y-v*x)
    def dot(a,b):return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
    def convex(p,n):
        return len(p)==len(set(p)) and all(dot(normal(p[i-2],p[i-1],p[i]),n)>-1e-9 for i in range(len(p)))
    pieces={};edges={}
    for index,(p,t) in enumerate(linked(faces)):
        ns=[normal(p[i-2],p[i-1],p[i]) for i in range(len(p))]
        n=max(ns,key=lambda k:dot(k,k));d=sqrt(dot(n,n))
        if d<1e-10:continue
        unit=tuple(v/d for v in n)
        flat=all(abs(dot(a,unit)-dot(p[0],unit))<1e-7 for a in p)
        field=(t,tuple(round(v,5) for v in unit)) if flat else None
        if field:
            while True:
                for j,a in enumerate(p):
                    b=p[j-1];idx=edges.get((field,a,b))
                    if idx is None or idx not in pieces:continue
                    q=pieces[idx][0]
                    k=q.index(a)
                    if q[(k+1)%len(q)]!=b:continue
                    r=p[j:]+p[:j]+(q[k:]+q[:k])[2:]
                    if convex(r,unit):
                        del pieces[idx];p=r
                        break
                else:break
            for j,a in enumerate(p):edges[field,p[j-1],a]=index
        pieces[index]=(p,t,unit,flat)
    corners=set()
    for p,t,n,flat in pieces.values():
        for i,a in enumerate(p):
            if not flat or abs(dot(normal(p[i-1],a,p[(i+1)%len(p)]),n))>1e-9:corners.add(a)
    for p,t,n,flat in pieces.values():
        p=[a for a in p if a in corners]
        if len(p)<3:continue
        if not flat:yield p,t;continue
        # Peel the broadest ear first. Retain any collinear points needed
        # by a neighbor, without adding a new center vertex to the face.
        while len(p)>3:
            area=[dot(normal(p[i-1],p[i],p[(i+1)%len(p)]),n) for i in range(len(p))]
            i=max(range(len(p)),key=lambda j:area[j])
            if sum(a>1e-9 for a in area)==3 and len(p)>3:
                cand=[j for j,a in enumerate(area) if a>1e-9 and (area[j-1]<1e-9 or area[(j+1)%len(p)]<1e-9)]
                if cand:i=max(cand,key=lambda j:area[j])
            yield [p[i-1],p[i],p[(i+1)%len(p)]],t
            p.pop(i)
        yield p,t

class Cast:
    def __init__(self,source,identifier):
        self.p,self.c,self.t,*self.meta=source
        _,self.scale,self.origin,self.frames=POSES[identifier]
        self.o=-np.array(self.origin)/self.scale
        self.axes=np.eye(3)/self.scale
        self.world=(self.p/32767.-self.o)*self.scale
        self.keep=np.ones(len(self.t),bool)
        self.new=[]
        self.local()

    def local(self,k=None):
        pos,axes=self.frames[k] if k is not None else ([0,0,0],np.eye(3))
        self.loc=np.array(pos)
        self.transform=np.array(axes)
        self.q=(self.world-self.loc)@np.linalg.inv(self.transform)
        return self

    def put(self,f):
        for poly,t in f:
            p=(np.array(poly)@self.transform+self.loc).tolist()
            self.new.append((list(map(tuple,p)),t))

    def take(self,start,end,filter_face=None):
        out=[]
        for j in range(start,end):
            ids=self.t[j]
            q=self.q[ids]
            if filter_face and not filter_face(q):continue
            self.keep[j]=False
            out.append((list(map(tuple,q.tolist())),tuple(self.c[ids[0]].tolist())))
        return out
    def panels(self,facets):
        # Original revolution strips use [a,c,d], [a,b,c] per sector.
        # Clip the color once on each near-planar four-corner panel, skipping
        # its internal diagonal. Keep the four packed corner positions and
        # retain any diagonal that changes paint, orientation or curvature.
        out=[]
        tol=2.5*self.scale/32767
        for tri,swatch in facets:
            if (out and len(out[-1][0])==3 and len(tri)==3
                    and out[-1][1]==swatch and tri[0]==out[-1][0][0]
                    and tri[2]==out[-1][0][1]):
                a,c,d=out[-1][0]
                b=tri[1]
                v=np.array([a,b,c,d])
                e=np.roll(v,-1,axis=0)-v
                ns=np.cross(e,np.roll(e,-1,axis=0))
                n=ns[2]
                if np.all(ns@n>0) and abs((v[1]-v[0])@n)<tol*np.linalg.norm(n):
                    out[-1]=([a,b,c,d],swatch)
                    continue
            out.append((tri,swatch))
        return out

    def finish(self):
        verts={};indices=[]
        def vert(p,c):
            key=(*p,*c)
            if key not in verts:verts[key]=len(verts)
            return verts[key]
        for face in self.t[self.keep]:
            indices.append([vert(self.p[k],self.c[k]) for k in face])
        for poly,ink in conform(self.new):
            q=np.array(poly)
            x=np.rint((q@self.axes+self.o)*32767).astype(int)
            v=[tuple(z) for z in x.tolist()]
            cs=[ink(*p) if callable(ink) else ink for p in poly]
            # Quantization can collapse a sub-pixel corner of a stamp.
            for k in range(1,len(poly)-1):
                ix=[0,k,k+1]
                a,b,c=x[ix];u=b-a;w=c-a
                area=(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0])
                if any(area):indices.append([vert(v[i],cs[i]) for i in ix])
        packed=np.array(list(verts),int)
        p=packed[:,:3]
        for bound in (np.min,np.max):
            assert np.array_equal(bound(p,0),bound(self.p,0)),(self.meta[0]['name'],bound(p,0),bound(self.p,0))
        return p,packed[:,3:],np.array(indices),*self.meta

def cartographer(c):
    # Two straps across the abdomen and one continuous piece of reflective
    # tape on each flank. The leather is behind the edge of the tape.
    f=c.local(12).take(1072,1266)
    ext=[color(h) for h in ('58606d','9aa4b1','2a1616','452a1c')]
    f=[(q,color('86471c' if np.mean(q,0)[2]>0 else '5f2e16') if t in ext else t) for q,t in f]
    f=c.panels(f)
    for y in (-5.8,1.2):ink(f,box(-10,y-.8,2,y+.8),'452a1c')
    for s in (-1,1):
        strip=[(q,t) for q,t in f if (1 if np.mean(q,0)[2]>=0 else -1)==s]
        ink(strip,[(-.3,-11.45),(.69,-11.45),(1.39,-3.9),(1.35,4.2),(.74,11.45),
                   (-.31,11.45),(-.48,3.6),(-.48,-3.6)],'dfe6ee' if s>0 else '9aa4b1')
        c.put(strip)
    # Brass clasp faces along the thorax's local +X axis.
    f=c.local(19).take(1778,1934)
    for front in (True,False):
        half=[]
        for p,t in f:
            x,y,z=np.mean(p,0)
            if (x>0)!=front:continue
            if t[2]>t[0] or t==color('86561c'):t=color('ad632a' if z>0 else '86471c')
            half.append(([(z,y,x) for x,y,z in p],t))
        half=c.panels(half)
        ink(half,box(-8,-1.7,8,.5),'dfe6ee' if front else '9aa4b1')
        if front:
            ink(half,box(-2.24,-1.47,2.24,.27),'86561c')
            ink(half,box(-1.70,-1.07,1.7,-.12),'f3cd73')
            ink(half,box(-.50,-9,.50,-1.70),'5f2e16')
        c.put([([(x,y,z) for z,y,x in p],t) for p,t in half])

def knight(c):
    # A direct three-ring layout on each existing four-corner iron panel.
    # There are no decal planes. Opposite brass halves share a straight rim.
    c.local(24)
    for a,swap,light in ((3421,False,'1c2035'),(3423,True,'424a65'),
                         (3425,False,'2a3049'),(3427,True,'424a65')):
        old=c.take(a,a+2)
        if swap:old=[([(z,y,x) for x,y,z in p],t) for p,t in old]
        sign=1 if np.mean(old[0][0],0)[2]>0 else -1
        tri=np.array(old[0][0])
        front=np.cross(tri[1]-tri[0],tri[2]-tri[0])[2]>0
        corners=sorted({v for p,t in old for v in p},key=lambda x:x[1])
        assert len(corners)==4
        bl,br=sorted(corners[:2])
        tl,tr=sorted(corners[2:])
        box=[bl,br,tr,tl]
        def point(x,y):
            u=.5+.5*x/7.353
            v=.5+.5*y/7.4
            return tuple((1-v)*((1-u)*p+u*q)+v*((1-u)*r+u*s)
                         for p,q,r,s in zip(bl,br,tl,tr))
        def diamond(r):
            return [point(0,-r/.86),point(r,0),point(0,r/.86),point(-r,0)]
        f=[]
        def add(poly,t):
            f.append((poly if front else poly[::-1],color(t)))
        rim,well,core=map(diamond,(6.3,4.4,2.7))
        for j in range(4):
            k=(j+1)%4
            add([box[j],box[k],rim[j]],light)
            add([box[k],rim[k],rim[j]],light)
            half=1 if j in (1,2) else -1
            add([rim[j],rim[k],well[k],well[j]],'ffdf87' if half*sign<0 else 'e39940')
            add([well[j],well[k],core[k],core[j]],'080915')
        add(core,'ffb22f')
        if swap:f=[([(z,y,x) for x,y,z in p],t) for p,t in f]
        c.put(f)

def cantor(c):
    # Cut two fire-lit rectangular spyholes under the lip of the horn.
    f=c.local(7).take(682,808,lambda q:q[:,1].mean()<7.05)
    f=[(p,color('844126' if np.mean(p,0)[0]>0 else 'ab5c35') if t in
        (color('ffe46e'),color('634f5a')) else t) for p,t in f]
    f=c.panels(f)
    ink(f,box(-7,-.08,7,.89),'86561c')
    for y in (2.3,5.0):ink(f,box(-7,y,7,y+.46),'5c2a18')
    for s in (-1,1):
        half=[(p,t) for p,t in f if (1 if np.mean(p,0)[2]>=0 else -1)==s]
        if s>0:
            for x in (-2.1,2.1):
                ink(half,box(x-1.7,3.1,x+1.7,6.3),'30272f')
                ink(half,box(x-.95,3.8,x+.95,5.6),'ffe46e')
            ink(half,box(-.22,.9,.22,2.3),'5c2a18')
        c.put(half)
    c.local(6)
    f=c.panels(c.take(664,682))
    ink(f,box(-7,.4,7,1.3),'86561c')
    for y in (1.6,4.3):ink(f,box(-7,y,7,y+.5),'5c2a18')
    c.put(f)
    # Refit the warm center to the brass arch's own axis, -0.38 radians.
    # The sill, raised trim and keystone retain their original geometry.
    v=cos(.38);w=sin(.38)
    orient=np.array([[v,0,w],[0,1,0],[-w,0,v]])
    f=c.local(0).take(0,282,lambda p:p[:,1].mean()>6 and p[:,1].mean()<24 and (p@orient.T)[:,2].mean()>6)
    old={color(h) for h in ('8c1a12','e0391a','ff7420','f3cd73')}
    shell=[(list(map(tuple,np.array(p)@orient.T)),color('ab5c35' if np.mean(p,0)[0]<-4 else '844126') if t in old else t) for p,t in f]
    shell=c.panels(shell)
    def arch(half,sill,spring,rise):
        return [(-half,sill),(half,sill)]+[(half*cos(k*pi/6),spring+rise*sin(k*pi/6)) for k in range(7)]
    ink(shell,arch(4.61,10.49,15.7,4.6),'8c1a12')
    ink(shell,arch(3.99,11.1,15.45,4.14),'e0391a')
    ink(shell,arch(2.63,11.91,15.23,2.81),'ff7420')
    c.put([(list(map(tuple,np.array(p)@orient)),t) for p,t in shell])
# Retain the full repair here to keep the fine eye contours.
def courier(c):
    # With the original mask facing +Z, artist 'side' is -X. Keep the
    # deliberate hairline fracture that runs through the left socket.
    f=c.local(2).take(1480,1764,lambda q:q[:,2].mean()>0)
    def porcelain(p,t):
        if t[0]>1 and not (t[0]==255 and t[1]<90):return t
        x,y,z=np.mean(p,0)
        if y< -2:return color('ada8bd' if x<0 else '605c76')
        return color('cecbd9' if x<0 else '87829b')
    f=[(q,porcelain(q,t)) for q,t in f]
    cracks=[(-1.3,6),(-2.1,4),(-1.5,2.4),(-2.9,.7),(-3.3,-1.5),(-2.4,-3.1),(-3.8,-5.1)]
    for (x,y),(u,v) in zip(cracks,cracks[1:]):
        ink(f,[(x-.36,y),(x+.36,y),(u+.36,v),(u-.36,v)],'080612')
    for s in (-1,1):
        for scale,swatch in [(1,'080612'),(.67,'ff7cda')]:
            path=oval(s*2.4,.50,1.60*scale,1.1*scale,12)
            ink(f,[(x,y+s*.30*(x-2.4*s)) for x,y in path],swatch)
    c.put(f)
    # Brass studs follow the curved edge of the coat. The lower and upper
    # rows have different spacing across the flare of the bell.
    f=c.local(0).take(0,1340,lambda q:q[:,2].mean()>2.6 and 26<q[:,1].mean()<68)
    f=[(p,color('1c1626' if np.mean(p,0)[0]<0 else '100b18') if
        t[0]>55 and t[1]>20 and t[2]<22 and np.mean(p,0)[1]>=28 else t) for p,t in f]
    for j,r in enumerate([14.2,12.77,11.61,10.08,9.13,8.80,8.86,9.45]):
        y=30+5*j
        u=(70-y)/48
        edge=-.08-.22*u*u*(3-2*u)
        for a in [edge-.4,edge+.46]:
            x=-sin(a)*r
            ink(f,box(x-.92,y-.99,x+.92,y+.99),'b68732' if x>0 else 'd9ab45')
    c.put(f)

def ladder(c):
    # The seven aperture blades are painted on the existing lens. The sight
    # frame follows its posed gaze vector. Preserve the gate.
    f=c.local(4).take(3968,4284,lambda q:q[:,2].mean()>2.2)
    f=[(p,color('142640') if t[0]>t[2] else t) for p,t in f]
    eye(f,0,0,4.40,4.40,'5a3410',16)
    eye(f,0,0,3.85,3.85,'a8702a',16)
    eye(f,0,0,2.91,2.91,'f3cd73',14)
    def pt(a,r):return (r*cos(a),r*sin(a))
    for k in range(7):
        a=k*2*pi/7
        ink(f,[pt(a-.08,1.68),pt(a+.08,1.68),pt(a-.25,3.9),pt(a-.38,3.9)],'5a3410')
    eye(f,0,0,1.9325,1.9325,'1a0c04',14)
    c.put(f)
JOBS={
    'ash_cartographer_3d':cartographer,
    'brazier_knight_3d':knight,
    'kiln_cantor_3d':cantor,
    'hollow_courier_3d':courier,
    'the_ladder_3d':ladder,
}

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('bopis',type=Path,help='Local BOPIS checkout with hydrated scenery packs')
    parser.add_argument('--out',type=Path,required=True,help='Directory for the standalone GLBs')
    parser.add_argument('--only',nargs='+',choices=sorted(JOBS),help='Only build specified IDs')
    args=parser.parse_args()
    root=args.bopis/'art-source/shelf-atlas/display-lab/scenery'
    for name,digest in HASH.items():
        if sha256((root/(name+'.glb')).read_bytes()).hexdigest()!=digest:
            raise ValueError(f'Check the selected components again. {name}.glb differs from the original pack.')
    args.out.mkdir(parents=True,exist_ok=True)
    for ident in (args.only or list(JOBS)):
        edit=JOBS[ident]
        pack=POSES[ident][0]
        rows=read(root/(pack+'.glb'),ident)
        assert len(rows)==1 and rows[0][3]['extras']['glass'] is False
        original=rows[0]
        c=Cast(original,ident)
        edit(c)
        target=args.out/(ident+'.glb')
        save(target,[c.finish()])
        p,colors,t,node,material=read(target,ident)[0]
        assert node['name']==original[3]['name'] and node['extras']==original[3]['extras']
        assert material==original[4] and len(colors)==len(p) and t.max()<len(p)
        assert all(np.array_equal(fn(p,0),fn(original[0],0)) for fn in (np.min,np.max))
        print(ident, len(original[2]), 'to',len(t),'triangles')

if __name__=='__main__':main()
