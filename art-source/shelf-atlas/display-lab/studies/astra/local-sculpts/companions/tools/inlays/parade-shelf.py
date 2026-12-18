"""Standalone shelf repairs built from the original packed poses.
Python 3 and NumPy. Pass the hydrated BOPIS root followed by --out DIRECTORY.
"""
from pathlib import Path
from hashlib import sha256
from math import pi, sin, cos, sqrt, atan2, radians, hypot
import argparse, json, struct, math
import numpy as np

HASH = {'attic':'8e9b88694fcec82c8960ee950b87c4e4e618efb4577db2ab42e69e0e53285c8c',
        'loop':'fafb61fc1be64ac5daa557b33c89962692731e831cfe1fc66cb5a9e45b87369c',
        'station':'e8ec32536028fcc809dd5ac4141a18cc0dcbde3bc2b86a65f4dd1020f338e31a'}
# Pose frames sampled from the sibling art. Each origin uses the artist's
# object space. Numeric keys select original component frames.
POSES = {
    'el_dorado_3d': ('station', 85.706004782, [-5.581084682, 0.0, 1.911667296], {
        13: ([1.2483544, 50.6146015, 1.4885913], [[0.8519217, 0.0493154, 0.3437985], [-0.0434767, 0.9186576, -0.0240407], [-0.3445856, 0.0060148, 0.8530091]])}),
    'lucky_bull_3d': ('loop', 103.424880948, [-0.961554511, -0.324778901, 1.019980841], {
        35: ([-2.5947379, 70.7448861, 21.1708292], [[1.1737771, -0.0174038, 0.2488863], [0.0, 1.1970769, 0.0837078], [-0.249494, -0.0818786, 1.1709179]]),
        39: ([-7.7094584, 81.8509457, 20.6116575], [[1.1737771, -0.0174038, 0.2488863], [0.0, 1.1970769, 0.0837078], [-0.249494, -0.0818786, 1.1709179]]),
        41: ([2.6197802, 81.6977921, 22.8018567], [[1.1737771, -0.0174038, 0.2488863], [0.0, 1.1970769, 0.0837078], [-0.249494, -0.0818786, 1.1709179]])}),
    'idol_hand_3d': ('attic', 64.652901428, [1.442414701, -39.547904584, 1.831395811], {
        0: ([-0.9309224, -9.1873208, 0.0], [[0.8408377, -0.1327277, -0.5247621], [0.0690776, 0.9878558, -0.1391731], [0.5368614, 0.0807727, 0.839795]])}),
    'idol_head_3d': ('attic', 208.000000000, [0.0, 2.375028391, -4.0403398], {
        0: ([0.0, 6.0512383, -7.9448398], [[1.0, 0.0, 0.0], [0.0, 0.9876883, 0.1564345], [0.0, -0.1564345, 0.9876883]])}),
    'brunhilde_3d': ('station', 85.238854346, [-0.088379296, 8.188458001, -1.595070451], {
        28: ([1.2819403, 69.05, 1.3199352], [[0.8100103, -0.0371513, -0.9709419], [-0.0277681, 1.2626736, -0.0714795], [0.9712555, 0.0670833, 0.8077051]])}),
    'pompom_pyra_3d': ('loop', 57.805856142, [0.0, 1.201684375, -9.784460617], {
        80: ([-0.4982316, 47.7488708, 1.1515127], [[1.0276387, 0.0212424, 0.414624], [0.0, 1.0820151, -0.0580062], [-0.415193, 0.0525769, 1.0262303]]),
        82: ([-6.7833774, 51.5424387, 3.1934049], [[1.0276387, 0.0212424, 0.414624], [0.0, 1.0820151, -0.0580062], [-0.415193, 0.0525769, 1.0262303]]),
        83: ([2.4653705, 51.7336207, 6.9250205], [[1.0276387, 0.0212424, 0.414624], [0.0, 1.0820151, -0.0580062], [-0.415193, 0.0525769, 1.0262303]])}),
    'sphinxrechaun_3d': ('attic', 79.946096298, [2.613380385, 5.257737707, -0.323048149], {
        0: ([0, 6, 0], [[1, 0, 0], [0, 1, 0], [0, 0, 1]]),
        2: ([-4.6, 17.2, -18.0], [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]]),
        3: ([4.6, 17.2, -18.0], [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]]),
        31: ([-3.5070747, 49.4850736, 33.3270742], [[0.809017, 0.0, 0.5877853], [-0.0496647, 0.9964239, 0.0683576], [-0.5856833, -0.0844946, 0.8061239]]),
        34: ([-6.2097175, 53.6954025, 31.4326475], [[0.809017, 0.0, 0.5877853], [-0.0496647, 0.9964239, 0.0683576], [-0.5856833, -0.0844946, 0.8061239]]),
        36: ([-0.8702053, 53.6954025, 35.3120302], [[0.809017, 0.0, 0.5877853], [-0.0496647, 0.9964239, 0.0683576], [-0.5856833, -0.0844946, 0.8061239]])}),
    'ser_aurelian_3d': ('loop', 104.345493036, [17.973789646, -0.354301517, -0.901446878], {
        25: ([-0.1728812, -2.4330808, 2.9855751], [[0.339946, -0.057571, -0.9386811], [0.0199407, 0.9983413, -0.0540085], [0.9402335, -0.000358, 0.3405302]]),
        33: ([26.4802015, 44.7625963, -1.7002838], [[-0.0709786, 0.0, 0.9974778], [0.9923773, 0.1009986, 0.0706156], [-0.1007438, 0.9948866, -0.0071687]])}),
    'scrivener_3d': ('station', 90.936284462, [-0.077620149, -0.221952635, 0.202517879], {
        63: ([0.0, 0.0, 0.0], [[0.8775826, 0.0, 0.4794255], [0.0, 1.0, 0.0], [-0.4794255, 0.0, 0.8775826]])}),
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
    doc=dict(asset=dict(version='2.0',generator='BOPIS • Save Sparky • parade repairs'),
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

def normal(poly):
    v=np.array(poly)
    return np.cross(v[1]-v[0],v[2]-v[0])

def stroke(f,points,w,swatch):
    # Y-thickness of a curve in its component's original paint chart.
    for (x,y),(u,v) in zip(points,points[1:]):
        ink(f,[(x,y-w/2),(u,v-w/2),(u,v+w/2),(x,y+w/2)],swatch)

def minstrel(c):
    # Original H chart. The blank area is one long gold course of the head.
    c.local(13)
    f=c.take(2152,2596,lambda a:a[:,2].mean()>7.55)
    # Clean the surviving flecks from the old word at the chamfer.
    f=[(p,color('d39922') if t in (color('0d0d16'),color('d9cbad')) else t) for p,t in f]
    f=c.panels(f)
    for x in (-4.5,4.5):
        eye(f,x,9.9,3.42,3.90,'6d400d',12)
        eye(f,x,9.9,2.80,3.20,'fff6e0',12)
        eye(f,x-.353,10.028,1.4,1.6,'150c1a',10)
    stroke(f,[(x,3.7+.09*x*x) for x in [-3,-1.6,0,1.6,3]],.95,'361e30')
    # Four source glyphs in a recessed band above the brows. The first ring
    # is still lit in the original hum pose.
    ink(f,box(-10,14.4,10,18),'a46d16')
    slate='332643';gold='fff8d0'
    ink(f,box(-9.5,14.9,9.5,17.65),slate)
    eye(f,-6.9,16.25,1.59,1.30,gold,10)
    eye(f,-6.9,16.25,.78,.6,slate,10)
    ink(f,box(-2.72,14.96,-1.88,16.25),gold)
    eye(f,-2.30,17.06,.51,.5,gold,6)
    stroke(f,[(.86,17.05),(2.30,15.61),(3.74,17.05)],.89,gold)
    ink(f,box(5.53,15.14,8.27,15.85),gold)
    ink(f,box(5.53,16.66,8.27,17.37),gold)
    ink(f,box(6.5,15.85,7.3,16.66),gold)
    c.put(f)

def bull(c):
    # Gaze and glint from the original happy, waving pose. Work on both
    # curved eye surfaces so the pupils turn naturally in profile.
    for j,a,b in ((39,3721,3815),(41,3951,4045)):
        f=c.local(j).take(a,b)
        f=[(p,color('ffffff') if t==color('120810') else t) for p,t in f]
        front=[(p,t) for p,t in f if np.mean(p,0)[2]>0]
        c.put([(p,t) for p,t in f if np.mean(p,0)[2]<=0])
        front=c.panels(front)
        eye(front,1.22,.52,1.62,1.89,'120810',12,-.17)
        eye(front,.49,1.53,.48,.52,'ffffff',8)
        c.put(front)
    # Restore the nose pad, nostrils and gold tooth without changing the
    # orientation of the original septum ring.
    f=c.local(35).take(3285,3379,lambda a:a[:,2].mean()>0)
    keep={color(h) for h in ('4e2814','8a5630','b88454','dcb282','f0d4a8')}
    f=[(p,t if t in keep else color('dcb282' if np.mean(p,0)[0]>0 else 'f0d4a8')) for p,t in f]
    f=c.panels(f)
    for s in [-1,1]:
        ink(f,[(0,.57),(s*5.72,0),(s*5.15,2.10),(s*2.8,3.65),(0,3.96)],'7a4440' if s==-1 else '5a2c2e')
        eye(f,s*2.8,1.8,.95,.96,'160408',9)
        ink(f,[(0,-1.20),(s*5.6,-.12),(s*5.6,-1.15),(0,-2.9)],'36101a')
        ink(f,[(0,-1.20),(s*4.6,-.31),(s*4.6,-1.01),(0,-1.90)],'ececf4')
    ink(f,[(.62,-1.08),(2,-.81),(2,-2.11),(.62,-2.38)],'ffe07a')
    c.put(f)

# Retain the full repair here to keep the fine eye contours.
def clarion(c):
    # Work in ellipse-normalized coordinates, projected along each eye's
    # outward gaze. The old centroid samples split both pupils into triangles.
    c.local(28)
    for s,a in [(-1,1820),(1,2014)]:
        ctr=np.array([s*3.7,1.3,4.0]);r=np.array([1.5,2.5,1.9])
        g=np.array([s*.6,0,1.04]);g/=np.linalg.norm(g)
        frame=np.array([[g[2],0,-g[0]],[0,1,0],g])
        patch=[]
        for p,t in c.take(a,a+136):
            q=((np.array(p)-ctr)/r)@frame.T
            u=q.mean(0)
            if u[2]<0:
                c.put([(p,t)]);continue
            if t in (color('1c0d0d'),color('160d0d'),color('ffffff')):
                t=color('f8f4ee' if u[1]>-.24 else 'e4dcd4')
            patch.append((list(map(tuple,q)),t))
        ink(patch,box(-1.2,.75,1.2,1.15),'2e1420')
        eye(patch,0,0,.60,.60,'1a0a10',14)
        eye(patch,-.12,.245,.226,.189,'ffffff',9)
        c.put([(list(map(tuple,(np.array(p)@frame)*r+ctr)),t) for p,t in patch])

def duelist(c):
    # The original glare is a single arc from -62 to +62 degrees around
    # the helmet. The pink light is restricted to -8 through +30.
    f=c.local(25).take(2994,3150,lambda q:q[:,2].mean()>1.6)
    def restore(p,t):
        x,y,z=np.mean(p,0)
        if t not in (color('ff5ab0'),color('0d000d'),color('1c0d22')):return t
        if x>2.8 and z<4.7:return t
        return color('f0c84f' if x<-.4 else 'c8962a' if y>71.2 else '8a6016')
    f=c.panels([(p,restore(p,t)) for p,t in f])
    for s in (-1,1):
        ink(f,[(0,72.38),(s*4.96,72.65),(s*4.96,73.90),(0,73.62)],'0d000d')
    ink(f,[(-.78,72.42),(2.95,72.54),(2.95,73.79),(-.78,73.66)],'ff5ab0')
    ink(f,[(.14,72.05),(-.44,72.05),(-.53,68.4),(.05,68.4)],'25132d')
    ink(f,[(-.53,68.4),(.05,68.4),(.49,65.5),(-.08,65.5)],'25132d')
    c.put(f)

    # The blade is a needle. Restore the source's five pink transverse marks
    # without widening it or moving the point and the gilt guard.
    c.local(33)
    f=c.panels(c.take(3872,3896))
    for y in (7,14,21,28,35):
        ink(f,box(-1,y,1,y+.9),'c0287a')
    c.put(f)

def frieze(c,first,xs,y,rx,ry,stone,incision,light,seat=False):
    # A single two-triangle course of chiseled stone. Replace only its face.
    # Nested rings trace each ripple and its central bore. Adjacent
    # marks share their side edges. The course's four original corners remain.
    q=c.q[c.t[first:first+2]]
    front=normal(q[0])[2]>0
    corners=sorted(set(map(tuple,q.reshape(-1,3))),key=lambda t:t[1])
    assert len(corners)==4
    a,b=sorted(corners[:2]);d,e=sorted(corners[2:])
    c.keep[first:first+2]=False
    def point(u,v):
        r=(u+1)/2;s=(v+1)/2
        return tuple(((1-r)*i+r*j)*(1-s)+((1-r)*k+r*l)*s for i,j,k,l in zip(a,b,d,e))
    def at(x,v):
        l=point(-1,v);r=point(1,v)
        return point((x-l[0])/(r[0]-l[0])*2-1,v)
    def disk(x,h,n):
        p=[]
        for i in range(n):
            t=2*i*pi/n
            v=2*(y+ry*h*sin(t)-a[1])/(d[1]-a[1])-1
            p.append(at(x+rx*h*cos(t),v))
        return p
    out=[]
    def add(poly,paint):
        out.append((poly if front else poly[::-1],color(paint)))
    for j,x in enumerate(xs):
        def edge(sign,h):
            k=j+sign
            return point(sign,h) if not 0<=k<len(xs) else at((x+xs[k])/2,h)
        # Each quarter arc fans into the adjacent corner of the rectangular
        # field. Adjacent stamps share a single straight edge on that field.
        rect=[edge(1,1),edge(-1,1),edge(-1,-1),edge(1,-1)]
        n=12 if seat else 8
        rim=disk(x,1,n)
        for h,a0 in enumerate(rect):
            for i in range(h*n//4,(h+1)*n//4):
                add([a0,rim[(i+1)%n],rim[i]],stone)
            add([a0,rect[(h+1)%4],rim[((h+1)*n//4)%n]],stone)
        # The smaller bore needs fewer sides than its surrounding ripple.
        steps=[(.898,incision,12),(.772,light,12)] if seat else [(.69,incision,6),(.425,light,6)]
        for width,paint,count in steps:
            layer=disk(x,width,count)
            i=k=0
            while i<n or k<count:
                if (i+1)*count<=(k+1)*n:
                    add([rim[i%n],rim[(i+1)%n],layer[k%count]],paint)
                    i+=1
                else:
                    add([rim[i%n],layer[(k+1)%count],layer[k%count]],paint)
                    k+=1
            rim=layer
            n=count
        add(rim,incision if not seat else '160d0d')
    c.put(out)

def palm(c):
    c.local(0)
    # Replace the coarse square shadow with the round seat's own footprint.
    frieze(c,16,[0],-1,11.30,9.98,'ae9870','3d3226','cfbd90',True)
    frieze(c,24,[0],-1,11.30,9.98,'8a7555','2a2119','ae9870',True)
    frieze(c,512,[-9,0,9],-23,3.4,2.85,'8a7555','3d3226','cfbd90')
    frieze(c,520,[-9,0,9],-23,3.4,2.85,'63533d','231911','ae9870')

def idol(c):
    c.local(0)
    f=c.take(0,176,lambda q:normal(q)[2]>0 and q[:,2].mean()>10)
    # Limit the cavity shadow to the lamp's round socket. Six channels
    # splay from the sockets down to just above the top row of teeth.
    f=[(p,color('ae9870' if np.mean(p,0)[0]<0 else '63533d') if t[0]<=4 else t) for p,t in f]
    f=c.panels(f)
    for s in (-1,1):
        x=s*34
        eye(f,x,60.5,17.55,17.55,'382b20',12)
        eye(f,x,60.5,16.45,16.45,'8a7555' if s<0 else '63533d',12)
        eye(f,x,60.5,12.50,12.50,'160d0d',10)
        for k in (-1,0,1):
            u=s*(34+7*k);v=s*(40+11*k);t=44.5+abs(k)*1.5
            ink(f,[(u-1.1,t),(u+1.1,t),(v+1.1,32),(v-1.1,32)],'261c15')
            ink(f,[(u+1.1,t),(u+1.9,t),(v+1.9,32),(v+1.1,32)],'ae9870' if s<0 else '8a7555')
    c.put(f)
    # Repeat the hand's makers' mark on the low crown tier and lower jaw.
    for j,s in [(1608,-1),(1618,1)]:
        frieze(c,j,sorted(s*u for u in (11,22,33,44)),91,3.75,2.4,
               '8a7555' if s<0 else '63533d','36271c','cfbd90' if s<0 else 'ae9870')
    for j,xs in [(2702,[12,24]),(2704,[36]),(2720,[-36]),(2722,[-24,-12])]:
        frieze(c,j,xs,9,3.95,3.95,'63533d','241811','ae9870')
def pyra(c):
    # Both overlapping shells use the same head-centered smile and blush.
    f=c.local(80).take(4134,4406,lambda q:q[:,2].mean()>0)
    def blue(p,old):
        if old not in (color('0d0d16'),color('ff9a8a')):return old
        x,y,z=np.mean(p,0)
        return color('86a4bc' if x<0 else '62809a')
    f=[(p,blue(p,t)) for p,t in f]
    f=c.panels(f)
    for s in [-1,1]:
        eye(f,s*4.725,-.9,1.55,.84,'ff807a',9)
    stroke(f,[(x,-1.2+1.1*(x/6.4)**2) for x in (-6.55,-3.3,0,3.3,6.55)],.76,'0d0d16')
    c.put(f)
    for s,k,a in [(-1,82,4406),(1,83,4542)]:
        f=c.local(k).take(a,a+136,lambda q:q[:,2].mean()>0)
        def amber(p,old):
            x,y,z=np.mean(p,0)
            if old not in (color('0d0d16'),color('ffffff')):return old
            if y>2.05:return color('62809a')
            return color('ffd070' if x<0 else 'ffb030')
        f=c.panels([(p,amber(p,t)) for p,t in f])
        ink(f,[(s*x,y) for x,y in [(.29,1.48),(1.09,1.48),(1.36,.05),(1.07,-1.27),(.34,-1.27),(.27,-.16)]],'0d0d16')
        eye(f,-s*.62,.89,.42,.36,'ffffff',7)
        ink(f,box(-2.5,1.35,2.5,2.05),'0d0d16')
        c.put(f)

def chart(facets,uv,xyz):
    # Barycentric chart for the painted trunk. Each part of a marking
    # inherits the exact plane of its own original packed triangle.
    uv=np.column_stack([np.array(uv)[:,:2],np.ones(3)])
    frame=np.linalg.solve(uv,np.array(xyz))
    return [(list(map(tuple,np.array([(x,y,1) for x,y,z in p])@frame)),t) for p,t in facets]

def flanks(c):
    # Arc length of each surviving tube station from the source spline.
    dist=[0,1.647861,4.078236,7.049520,10.679271,14.866822,19.052112,23.130393,27.215227,
          31.080226,34.686264,38.073078,41.130857,43.848255,46.240056,48.234631,49.808421,50.991406,51.780807]
    rings=[(12,1.25,3.1),(21,1.55,2.4),(29,1.2,3.3),(38,1.5,2.6),(45,1.15,2)]
    c.local(0)
    for j in range(2,16):
        for side in [-1,1]:
            hide='f2c272' if side<0 else '8e4c22'
            indigo='363a80' if side<0 else '24265a'
            for h in range(3):
                ang=h if side<0 else 7-h
                v,w=(9.5*x*pi/4 for x in ([h,h+1] if side<0 else [h+1,h]))
                a,b=dist[j:j+2]
                A=(a,v,0);B=(a,w,0);C=(b,w,0);D=(b,v,0)
                for k,uv in enumerate(([A,B,C],[A,C,D])):
                    start=16*j+2*ang+k
                    xyz,base=c.take(start,start+1)[0]
                    # Remove only stray indigo and cyan centroid samples.
                    if base[2]>base[0]:
                        base=color(hide if h!=0 or side<0 else 'bc7434')
                    f=[(uv,base)]
                    if h==0:
                        for pos in (8.2,14.7,21.2,27.7,34.2,40.7):
                            if a-1<=pos<=b+1:eye(f,pos,0,1,2,indigo,4)
                    for pos,t,r in rings:
                        if not a-r-.8<=pos<=b+r+.8:continue
                        for radius,paint in ((r+.75,color(indigo)),(r-.75,base),(r*.38,color('7ae6ff'))):
                            stamp(f,oval(pos,t*9.5,radius,radius,8 if radius>2.7 else 6 if radius>1.3 else 4),paint)
                    c.put(chart(f,uv,xyz))
    # The rear haunches are distinct meshes and each carries a larger ring.
    for k,a,s in [(2,464,-1),(3,628,1)]:
        f=c.local(k).take(a,a+164,lambda q:s*q[:,0].mean()>.5)
        patch=[]
        for p,t in f:
            if t[2]>t[0]:t=color('dc9a4c' if s<0 else '8e4c22')
            patch.append(([(z,y,x) for x,y,z in p],t))
        patch=c.panels(patch)
        eye(patch,-.5,1.5,4.35,4.35,'363a80' if s<0 else '24265a',10)
        eye(patch,-.5,1.5,2.85,2.85,'dc9a4c' if s<0 else '8e4c22',10)
        c.put([([(x,y,z) for z,y,x in p],t) for p,t in patch])

def riddle(c):
    flanks(c)
    # Original sly pose, eyes looking toward camera. Clip slits at the lid.
    for j,a in [(34,4474),(36,4704)]:
        f=c.local(j).take(a,a+94,lambda q:q[:,2].mean()>0)
        def restore(p,old):
            x,y,z=np.mean(p,0)
            if old in (color('ffffff'),color('fde6cc'),color('efc6a2')):
                return color('ffe070' if x<.48 else 'f0bc28')
            return old
        f=c.panels([(p,restore(p,t)) for p,t in f])
        ink(f,[(1.15,1.40),(1.97,1.40),(2.02,.28),(1.67,-1.62),(1.24,-1.91),(.91,-1.54)],'0a0610')
        eye(f,.93,1.02,.53,.51,'ffffff',8)
        ink(f,box(-3.4,1.29,3.4,1.90),'d09a78')
        ink(f,box(-3.4,1.90,3.4,3.5),'fde6cc')
        c.put(f)
    f=c.local(31).take(4052,4146,lambda q:q[:,2].mean()>.18)
    f=[(p,color('efc6a2') if t in (color('3b0d16'),color('353b80')) else t) for p,t in f]
    f=c.panels(f)
    ink(f,[(-1.9,1.01),(0,1.20),(1.9,1.01),(1.48,2.47),(-1.48,2.47)],'363a80')
    stroke(f,[(x,-.95+.17*x+.05*x*x) for x in (-3.35,-1.5,0,1.6,3.35)],.70,'3a0c18')
    c.put(f)

def scroll(c):
    # The source deliberately leaves daylight above the collar. Re-ink only
    # the two-sided hanging strip. Do not alter the roll or the coil below.
    c.local(63)
    q=c.p[c.t].astype(np.int64)
    c.keep&=np.any(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]),axis=1)
    def hash3(x,y,z):
        h=(x*374761393+y*668265263+z*1440662683)&0xffffffff
        h=((h^(h>>13))*1274126177)&0xffffffff
        return (h^(h>>16))/4294967296
    # The three columns of each original row are collinear across the page.
    # Use the two outside edges, and interpolate along each original crease.
    for j in range(13):
        a=6908+12*j
        v=c.q[c.t[a:a+12]].reshape(-1,3)
        upper=v[v[:,1]>v[:,1].mean()];lower=v[v[:,1]<v[:,1].mean()]
        def pair(v):return v[np.argmin(v[:,0])],v[np.argmax(v[:,0])]
        left,right=pair(upper);bot,end=pair(lower)
        c.keep[a:a+12]=False
        y0=j*35.47884155/13;y1=(j+1)*35.47884155/13
        f=[([(-1,y0,0),(1,y0,0),(1,y1,0),(-1,y1,0)],color('cdbb97'))]
        ink(f,box(.74,y0,.86,y1),'72192d')
        for r in range(12):
            if r%6==5 or r*3+2.16<=y0 or r*3+.9>=y1:continue
            length=.45+.75*hash3(r,3,17)
            for cell in range(4):
                x=-.62+.3*cell
                width=min(.24,length-cell*.30)
                if width<.045:continue
                k=int(hash3(r,cell,31)*3)
                # Preserve the same glyph runs and line breaks on both
                # faces. Stepped nib heights replace sub-pixel counters.
                u=r*3+(.90 if k!=1 else 1.15)
                v=r*3+(2.16 if k!=2 else 1.88)
                ink(f,box(x,u,x+width,v),'1a132d')
        out=[]
        for p,t in f:
            poly=[]
            for x,y,z in p:
                u=(x+1)/2;v=(y-y0)/(y1-y0)
                poly.append(tuple((1-v)*((1-u)*left+u*right)+v*((1-u)*bot+u*end)))
            out.extend([(poly,t),(poly[::-1],t)])
        c.put(out)
JOBS={
    'el_dorado_3d':minstrel,
    'lucky_bull_3d':bull,
    'idol_hand_3d':palm,
    'idol_head_3d':idol,
    'brunhilde_3d':clarion,
    'pompom_pyra_3d':pyra,
    'sphinxrechaun_3d':riddle,
    'ser_aurelian_3d':duelist,
    'scrivener_3d':scroll,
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
