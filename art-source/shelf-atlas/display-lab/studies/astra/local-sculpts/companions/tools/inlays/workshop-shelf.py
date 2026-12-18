"""Build the Workshop shelf models from the two original BOPIS scenery packs.
Python 3 with NumPy. Pass a hydrated BOPIS checkout and optionally --out DIRECTORY.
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
    'zip_zephyr_3d': ('station', 64.262221773, [3.07492765, 2.153796292, -19.341343901], {
        1: ([0.6544248, 33.1458886, -0.0588162], [[0.8830152, -0.0002863, 0.4693444], [0.0140663, 0.9995668, -0.0258543], [-0.4691336, 0.0294317, 0.8826366]]),
        27: ([0.8233097, 55.804533, -2.234359], [[0.3171201, 0.1734088, 0.932397], [0.049133, 0.9788173, -0.1987528], [-0.9471118, 0.10884, 0.3018826]])}),
    'ouroboros_engine_3d': ('station', 29.572237901, [3.786118951, -6.920481322, -0.074215191], {}),
    'ouroboros_engine_rail_3d': ('station', 105.301279827, [0.0, -52.650639913, 0.0], {
        0: ([0.0, 0.0, 0.0], [[1.0, 0.0, 0.0], [0.0, 1.0164216, 0.0], [0.0, 0.0, 1.0]])}),
    'lady_nimbus_3d': ('station', 97.704178335, [-3.303476647, -0.108762178, -1.647678493], {
        6: ([0, 74, -0.08153949269567703], [[1, 0, 0], [0, 0.9800665778412416, -0.19866933079506122], [0, 0.19866933079506122, 0.9800665778412416]])}),
    'ion_gremlin_3d': ('loop', 77.916476647, [-1.744218762, -0.026194371, 0.290913493], {}),
    'thunderbell_3d': ('station', 92.183183096, [2.16302614, -26.034267026, 0.387775723], {
        0: ([-0.7504273, 42.2357377, 19.1319524], [[0.9992316, -0.0, 0.0391936], [0.0142686, 0.9313775, -0.3637751], [-0.0365041, 0.3640548, 0.9306619]]),
        1: ([12.3462772, 42.2357377, 14.6343493], [[0.7643289, -0.0, -0.6448265], [-0.2347522, 0.9313775, -0.2782576], [0.600577, 0.3640548, 0.7118788]])}),
    'ronin_rewind_3d': ('loop', 73.341481111, [-4.079432836, 1.4, 6.341299222], {
        18: ([-2.3477855, 46.2158985, -1.5398256], [[0.9234493, -0.0731628, -0.376681], [0.0452713, 0.9955718, -0.0823855], [0.3810405, 0.0590259, 0.9226723]]),
        19: ([0.6192028, 46.2158985, -2.7385667], [[0.9228592, 0.116281, -0.3671643], [-0.1296651, 0.9914863, -0.0119066], [0.3626539, 0.0585966, 0.9300799]]),
        32: ([0.0388482, 58.2018004, 0.6300462], [[1.2873426, 0.0045378, 0.1809103], [-0.0033998, 1.2999683, -0.0084148], [-0.1809353, 0.0078597, 1.2873231]])}),
    'frostbyte_3d': ('station', 62.663558228, [0.503121898, 0.417743649, -1.822235809], {
        1: ([0.2207224, 24.6891166, -0.2662344], [[0.9939161, -0.0348995, 0.1044648], [0.0436865, 0.9955878, -0.0830442], [-0.1011057, 0.0871026, 0.9910554]]),
        27: ([1.0029595, 43.2331813, -1.5135397], [[0.8066706, -0.0122453, 0.5908744], [0.1088679, 0.9857549, -0.1281993], [-0.5808875, 0.1677419, 0.7965126]]),
        28: ([-1.7782238, 47.9016302, 2.3801224], [[0.8066706, -0.0122453, 0.5908744], [0.1088679, 0.9857549, -0.1281993], [-0.5808875, 0.1677419, 0.7965126]])}),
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
    doc=dict(asset=dict(version='2.0',generator='BOPIS • Save Sparky • workshop repairs'),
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
        field=(t,tuple(round(v,6) for v in unit)) if flat else None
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

def shelf_inlays(packed,indices,cut):
    """Simplify the newly painted part only, using the same vertices on both sides.

    An ink cut often leaves redundant points in a plane or along a line.
    Keep open edges, color junctions and folds. A point may move to an
    existing neighbor only along its seam, by at most three packed units
    normal to any old face and two across a seam. Never introduce colors.
    """
    from collections import defaultdict
    xyz=[tuple(v) for v in packed[:,:3].tolist()]
    sw=[tuple(v) for v in packed[:,3:].tolist()]
    vert={(p,t):i for i,(p,t) in enumerate(zip(xyz,sw))}
    fixed={xyz[v] for f in indices[:cut] for v in f}
    touch=defaultdict(set)
    faces={}
    dup={}
    # Both sides of the moth's wing are in the same material. Mirror all
    # cuts on the back by retaining the winding of each paired face.
    for i,f in enumerate(indices[cut:],cut):
        assert sw[f[0]]==sw[f[1]]==sw[f[2]]
        p=tuple(xyz[v] for v in f)
        for k in range(3):
            q=p[k:]+p[:k]
            if (q,sw[f[0]]) in dup:break
        else:
            faces[i]=(p,sw[f[0]],False)
            dup[(p[::-1],sw[f[0]])]=i
            for a in p:touch[a].add(i)
            continue
        n=dup.pop((q,sw[f[0]]))
        faces[n]=(*faces[n][:2],True)

    def sub(a,b):return (a[0]-b[0],a[1]-b[1],a[2]-b[2])
    def dot(a,b):return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
    def cross(a,b):return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
    def mag(a):return dot(a,a)
    def neighbors(a):
        return {b for i in touch[a] for b in faces[i][0] if b!=a}
    def dist2(a,b):return mag(sub(a,b))
    def shortest(a):return min(dist2(a,b) for b in neighbors(a))
    # Prefer eliminating the tiny slivers left where successive stamps met.
    for a in sorted(touch.keys()-fixed,key=lambda p:(shortest(p),p)):
        own=touch[a]
        if not own:continue
        edges=defaultdict(list)
        normals=[]
        double=set()
        for i in sorted(own):
            poly,t,two=faces[i]
            j=poly.index(a)
            b,d=poly[j-2],poly[j-1]
            edges[b].append((t,d))
            edges[d].append((t,b))
            normals.append(cross(sub(b,a),sub(d,a)))
            double.add(two)
        if len(double)>1 or len(edges)<4 or any(len(e)!=2 for e in edges.values()):continue
        seam=[b for b,e in edges.items() if e[0][0]!=e[1][0]]
        if seam:
            if len(seam)!=2:continue
            u,v=[sub(p,a) for p in seam]
            if dot(u,v)>=0 or mag(cross(u,v))>4*dist2(*seam):continue
        for b in sorted(seam or edges,key=lambda p:(dist2(a,p),p)):
            u=sub(b,a)
            if any(dot(u,n)**2>9*mag(n) for n in normals):continue
            # The link condition protects holes and disconnected sheets.
            if (neighbors(b) & edges.keys()) != {d for _,d in edges[b]}:continue
            patch={}
            for i in sorted(own):
                poly,t,two=faces[i]
                if b in poly:continue
                if (b,t) not in vert:break
                j=poly.index(a)
                x,y=poly[j-2],poly[j-1]
                old=cross(sub(x,a),sub(y,a))
                new=cross(sub(x,b),sub(y,b))
                if dot(old,new)<=0 or dot(old,new)**2<.99*mag(old)*mag(new):break
                patch[i]=((b,x,y),t,two)
            else:
                for i in sorted(own):
                    for q in faces.pop(i)[0]:touch[q].remove(i)
                for i,e in patch.items():
                    faces[i]=e
                    for q in e[0]:touch[q].add(i)
                break
    compact=indices[:cut]
    for i in sorted(faces):
        p,t,two=faces[i]
        v=[vert[q,t] for q in p]
        compact.append(v)
        if two:compact.append(v[::-1])
    keep,idx=np.unique(np.array(compact),return_inverse=True)
    return packed[keep],idx.reshape(-1,3)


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
        self.reduce=False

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
        if self.reduce:
            cut=int(self.keep.sum())
            packed,indices=shelf_inlays(packed,indices,cut)
        p=packed[:,:3]
        for bound in (np.min,np.max):
            assert np.array_equal(bound(p,0),bound(self.p,0)),(self.meta[0]['name'],bound(p,0),bound(self.p,0))
        return p,packed[:,3:],np.array(indices),*self.meta

def rail(c):
    # The six spokes are screen dots in railFrame. Let each rod reach
    # into the hub and the back rail so they remain connected from behind.
    c.local(0)
    for k in range(6):
        ang=-k*pi/3
        x,y=cos(ang),sin(ang)
        def pt(t,j):
            a=2*pi*j/5
            return (x*t-.54*sin(a)*y,y*t+.54*sin(a)*x,-2.02+.54*cos(a))
        f=[]
        for j in range(5):
            light=cos(2*pi*(j+.5)/5)*.7+sin(2*pi*(j+.5)/5)*(.58*x+.44*y)
            ink0=color('e6ad4b' if light>.6 else 'b16b26' if light>.1 else '603917')
            f.append(([pt(6.15,j),pt(48.45,j),pt(48.45,j+1),pt(6.15,j+1)],ink0))
        c.put(f)

def engine(c):
    c.reduce=True
    # Three gill slots on each side of the cab, positioned by the
    # 1.9-unit rib pitch. The triangular black centroid samples were
    # empty in one entire half of the cab panel.
    f=c.take(0,260,lambda p:abs(p[:,2].mean())>2 and p[:,0].min()<-1.35)
    for i,(p,t) in enumerate(f):
        if t[:3]==(4,2,7):
            f[i]=(p,(161,175,218,255) if p[0][2]>0 else (76,85,128,255))
    for x in (-6.1,-4.2,-2.3):
        ink(f,box(x,.6,x+.55,5.4),'22162e')
        ink(f,box(x+.55,.6,x+.71,5.4),'f1f5ff')
    c.put(f)
    # Sweep the narrow iron band all the way around the vent-horn.
    f=c.take(284,424)
    f=[(p,(76,85,128,255) if 10.5<np.mean(p,0)[1]<12.8 else t) for p,t in f]
    ink(f,box(-6,11.7,0,12.7),'75451f')
    ink(f,box(-6,12.49,0,12.7),'eac56f')
    c.put(f)

def cliptop(path,slope,intercept):
    f,_=split([(x,y,0) for x,y in path],(slope,-1,intercept))
    return [(x,y) for x,y,z in f]

def zephyr(c):
    c.reduce=True
    # Zip's long forked tail and the shorter ribbon were authored as
    # two-sided cloth. Keep the exact folded edges and reverse only cloth.
    # Four original centroid rejections left a checkerboard at the fork.
    # Reconnect each tine to its own edge, keeping the open V between them.
    c.keep[3203:3207]=False
    tip=c.world[c.t[3203:3207]]
    for points in [[tip[0,0],tip[0,1],tip[1,0]],[tip[0,1],tip[2,1],tip[1,0]],
                   [tip[1,0],tip[3,1],tip[3,2]],[tip[1,0],tip[3,2],tip[1,2]]]:
        for p in [points,points[::-1]]:c.new.append((list(map(tuple,p)),color('da263b')))
    for tri in [*c.t[3115:3203],*c.t[3207:3251]]:
        c.new.append(([tuple(p) for p in c.world[tri[::-1]]],tuple(c.c[tri[0]])))
    c.local(27)
    f=c.take(2432,2648,lambda p:p[:,2].mean()>1.5)
    shades={(10,25,100),(20,48,147),(37,80,206),(4,9,50)}
    for j,(p,t) in enumerate(f):
        if t[:3] not in shades:
            f[j]=(p,((37,80,206,255) if np.mean(p,0)[1]>1 else (20,48,147,255)))
    for s in (-1,1):
        def arch(x,y,w,h,dy,col):
            v=cliptop(oval(x,y,w,h,12),.81,dy-.81*x)
            ink(f,[(s*u,b) for u,b in v],col)
        arch(4.65,1.21,2.72,3.23,2.95,'101331')
        arch(4.65,1.22,2.27,2.79,2.51,'ffcf44')
        eye(f,3.98*s,.62,.47,1.65,'101331',8)
        eye(f,4.85*s,1.78,.38,.44,'fff4b8',6)
    ink(f,[(-2.5,-3.5),(.4,-3.45),(.4,-2.86),(-2.5,-3.02)],'101331')
    ink(f,[(.4,-3.45),(2.35,-2.25),(2.7,-1.55),(.4,-2.86)],'101331')
    ink(f,[(-1.50,-3.4),(-.93,-4.40),(-.65,-3.39)],'ffffff')
    c.put(f)
    c.local(1)
    f=c.take(80,204,lambda p:p[:,2].mean()>1.0 and p[:,1].max()>5)
    f=[(p,color('ffffff') if t[:3]==(255,37,37) else t) for p,t in f]
    for path in [box(-1.8,5.35,1.8,6.18),box(-1.8,10.82,1.8,11.65),
                 [(-1.8,6.12),(-.61,6.12),(1.98,8.5),(.68,8.5)],
                 [(.68,8.5),(1.98,8.5),(-.61,10.86),(-1.8,10.86)]]:
        ink(f,path,'e8404a')
    c.put(f)

def thunderbell(c):
    # Ring spacing follows the original shader's cosine thresholds. Keep the
    # dimensional bulge, raised brows, downcast gaze and two slant angles.
    for j,(a,b,angle) in enumerate([(3686,3906,-10),(3962,4182,12)]):
        c.local(j)
        c.keep[a:b]=False
        def pt(u,k):
            th=k*pi/7
            x=sqrt(1-u*u)*cos(th);y=sqrt(1-u*u)*sin(th)
            return (x*5.8,(y*cos(.025)-u*sin(.025))*6.8,(u*cos(.025)+y*sin(.025))*4.8)
        levels=[1,.90,.80,.60,.20,-.34,-.80,-1]
        f=[]
        for k in range(14):
            for i,(u,v) in enumerate(zip(levels,levels[1:])):
                pts=[pt(u,k),pt(v,k),pt(v,k+1),pt(u,k+1)]
                shade=['0a1023','225cb2','5ca7ed' if k>=7 else '3573d8',
                       'd4e2ff','b1bee5','626b96','303657'][i]
                f.append((pts,color(shade)))
        eye(f,1.58,.60,.72,.69,'ffffff',7)
        eye(f,-.96,-1.44,.29,.30,'90cfff',5)
        # Local X points opposite the artist's tangent.
        slope=-math.tan(radians(angle))*(1 if j==0 else -1)*.9*6.8/5.8
        for level,sw in [(1.72,'0d1238'),(3.30,'fec034' if j==0 else '4acafa')]:
            ink(f,[(-7,level-7*slope),(7,level+7*slope),(7,8),(-7,8)],sw)
        c.put(f)
    # Recover the source's asymmetrical smile on the outside of the bell.
    # The original coarse paint captured only six isolated triangles.
    c.local();c.keep[3680:3686]=False
    def pt(u,dy):
        y=7+2*(u/10)**2+2.2*(u/10)+dy
        r=24*sqrt(1-(y/31)**(2/.86))
        a=.33080-u/r
        return ((r+.31)*sin(a),24.981675+y,(r+.31)*cos(a))
    sections=[]
    for i in [0,1,2,4,6,8,10,12,14,16,18,20,21,22,23]:
        u=-10+19.3*i/23;h=.60*(.4+.6*min(1,i/2,(23-i)/2))
        d=max(0,u-8.6)*.28-.85
        sections.append((pt(u,d-h),pt(u,d+h)))
    for (a,b),(p,q) in zip(sections,sections[1:]):
        c.new.append(([a,b,q,p],color('1b102e')))


def frost(c):
    c.reduce=True
    # Four of the old broad cheek facets had taken an entire iris color.
    # Restore the fur on those samples and fit the half-lidded eyes to it.
    c.local(27)
    f=c.take(2857,3073,lambda p:p[:,2].mean()>1.7 and p[:,1].max()>4.0)
    for k,(p,t) in enumerate(f):
        if t[:3] in [(1,1,2),(3,3,11),(26,100,206),(100,206,255)]:
            f[k]=(p,(175,206,235,255) if np.mean(p,0)[0]>0 else (111,151,202,255))
    for s in (-1,1):
        def lid(x,y,w,h,high,sw):
            points=cliptop(oval(x,y,w,h,10),.12,high-x*.12)
            ink(f,[(u*s,v) for u,v in points],sw)
        lid(3.66,8.13,2.22,3.03,9.47,'486898')
        lid(3.66,8.13,2.18,2.91,8.96,'11152b')
        lid(3.65,8.12,1.83,2.11,7.97,'51adf1')
        eye(f,3.22*s,7.01,.50,.96,'11152b',6)
        eye(f,2.77*s,7.60,.28,.24,'efffff',6)
    c.put(f)
    c.local(28)
    f=c.take(3073,3167,lambda p:p[:,2].mean()>.75)
    f=[(p,(222,255,255,255) if t[:3]==(1,1,2) else t) for p,t in f]
    ink(f,[(-2.7,.29),(-2.37,-.23),(0,-1.01),(0,-.39)],'0e1430')
    ink(f,[(0,-1.01),(2.13,-1.14),(2.02,-.55),(0,-.39)],'0e1430')
    c.put(f)
    c.local(1)
    f=c.take(87,281,lambda p:p[:,2].mean()>3 and p[:,1].max()>6)
    f=[(p,(9,17,53,255) if t[:3]==(255,255,255) else t) for p,t in f]
    # Six pale arms and two barbs on each. Center y=10.4, radius 3.3.
    for k in range(6):
        a=pi/6+k*pi/3
        def pt(x,y):
            return (x*cos(a)-y*sin(a),10.4+x*sin(a)+y*cos(a))
        ink(f,[pt(x,y) for x,y in [(.40,-.37),(3.0,-.31),(3.3,0),(3,.31),(.4,.37)]],'d4efff')
        for s in (-1,1):
            ink(f,[pt(x,s*y) for x,y in [(1.18,.23),(1.86,.23),(2.56,.96),(2.16,1.08)]],'8ed4ff')
    eye(f,0,10.4,.95,.95,'ffffff',6)
    c.put(f)

ARC = [
    [[1.37, -0.75], [1.7, -0.71], [3.52, -1.06], [4.87, -2.28], [6.21, -4.0], [8.38, -4.43], [9.84, -5.41]],
    [[1.18, -1.07], [0.91, -1.88], [2.27, -3.18], [3.58, -4.59], [5.86, -5.07], [6.93, -6.65], [8.48, -7.7]],
    [[1.5, -0.13], [1.54, -0.06], [3.6, -0.42], [5.21, 0.56], [6.78, -1.17], [8.79, -1.05], [10.79, -0.93]],
    [[1.14, -0.89], [1.16, -0.89], [3.29, -2.21], [4.93, -2.74], [5.44, -4.33], [6.83, -5.13], [8.18, -6.41]],
    [[1.57, -0.22], [1.84, -0.04], [3.77, 0.41], [5.36, -2.06], [7.39, -0.95], [9.27, -1.99], [11.26, -1.55]],
    [[1.41, 0.76], [1.46, 1.33], [3.39, 1.82], [4.52, 3.79], [6.21, 4.65], [8.22, 4.98], [10.11, 5.47]]
]

def nimbus(c):
    c.reduce=True
    # The six polylines above are the original seed-1 filament knots
    # transformed to the source artist's ray plane. There are no human eyes.
    c.local(6)
    f=c.take(5792,6268,lambda p:p[:,2].mean()>1.0)
    for i,(p,t) in enumerate(f):
        x,y,z=np.mean(p,0)
        if t[:3] in [(255,255,255),(72,231,255),(4,73,136)]:
            f[i]=(p,color('24487c' if x>0 else '282146'))
    for j,path in enumerate(ARC):
        width=.37 if j<4 else .24
        for i,((x,y),(u,v)) in enumerate(zip(path,path[1:])):
            dist=hypot(u-x,v-y)
            if dist<.23:continue
            dx=(v-y)/dist;dy=(x-u)/dist
            w=width*(.91-.045*i)
            ink(f,[(x+dx*w+dy*.18,y+dy*w-dx*.18),(x-dx*w+dy*.18,y-dy*w-dx*.18),
                   (u-dx*w-dy*.18,v-dy*w+dx*.18),(u+dx*w-dy*.18,v+dy*w+dx*.18)],
                'adfaff' if j<4 else '67d1f7')
    eye(f,0,0,2.35,2.35,'7ce6ff',12)
    eye(f,0,0,1.84,1.84,'ffffff',12)
    eye(f,-5.62,6.65,2.31,.87,'d6f7ff',10,.56)
    eye(f,-8.18,4.67,.57,.62,'ffffff',6)
    c.put(f)
    # Omit the same zero-area facets as the archive cleanup.
    q=c.p[c.t].astype(np.int64)
    c.keep&=np.any(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]),axis=1)

def contour(f,field,ink,needs=None):
    """Clip the dense face patches using the original curved paint chart."""
    out=[]
    for poly,base in f:
        if needs is not None and base!=needs:out.append((poly,base));continue
        d=[field(x,y,z) for x,y,z in poly]
        if min(d)>=0:out.append((poly,ink));continue
        if max(d)<=0:out.append((poly,base));continue
        inside=[];outside=[]
        for i,q in enumerate(poly):
            a,b=d[i-1],d[i]
            if a*b<0:
                r=poly[i-1];k=a/(a-b)
                p=tuple(x+(y-x)*k for x,y in zip(r,q))
                inside.append(p);outside.append(p)
            if b>=0:inside.append(q)
            if b<=0:outside.append(q)
        if len(inside)>2:out.append((inside,ink))
        if len(outside)>2:out.append((outside,base))
    f[:]=out

def rewind(c):
    c.reduce=True
    # Two-sided folded wings. Preserve the base surfaces and hem, and
    # reconstruct each dial using coordinates along/across the local wing.
    for j,a,b,s in [(18,1594,2446,-1),(19,2446,3298,1)]:
        c.local(j)
        f=c.take(a,b,lambda p:p[:,1].min()<-12.7 and p[:,1].max()>-21.3)
        def dial(x,y,z):
            return ((y+17.18)/3.53)**2+((x*s-5.84+.13*(y+17.18))/2.77)**2
        contour(f,lambda x,y,z:1.01-dial(x,y,z),color('31132f'))
        contour(f,lambda x,y,z:.61-dial(x,y,z),color('ff65ae'))
        contour(f,lambda x,y,z:.21-dial(x,y,z),color('ff9eda'))
        # From the center, one hand up the wing, one out to the hem.
        def xy(u,v):return (s*(5.84+v-.13*u),-17.18+u)
        for path in [[(.0,-.205),(2.20,-.12),(2.25,.16),(.0,.205)],
                     [(-.20,0),(-.14,1.70),(.15,1.78),(.20,0)]]:
            ink(f,[xy(u,v) for u,v in path],'2d132c')
        eye(f,5.84*s,-17.18,.32,.36,'ffdf8c',6)
        c.put(f)
    # Her forehead scales already obscure the small upper pair in the
    # artist's resting pose. Keep the narrow visible eyes under the fringe.
    c.local(32)
    f=c.take(4402,5923,lambda p:p[:,2].mean()>3.2 and -2.4<p[:,1].mean()<.62)
    for s in (-1,1):
        eye(f,2.60*s,.07,.29,.23,'ffdbf0',6)
    c.put(f)
def gremlin(c):
    # Restore the alternating chitin and charged coils. The artist's pitch
    # and phase are measured along each leg segment, not around it.
    hot=[(107,3,52),(204,15,100),(255,43,134),(255,93,144)]
    cool=[(1,1,1),(4,3,6),(8,5,11),(37,26,53)]
    for i in range(4):
        for start,pitch,phase in [(4170+224*i,5.4,1.2),(4324+224*i,6.2,.4)]:
            # Sample every boundary of the original bands against the two
            # tapers, then join only at those boundaries. The intermediate
            # control profile sits just inside a single uninterrupted stripe.
            old=c.t[start:start+28]
            rings=[c.world[old[0:14:2,0]],c.world[old[14::2,0]],c.world[old[15::2,2]]]
            axis=np.mean(rings,1)
            length=np.linalg.norm(axis-axis[0],axis=1)
            c.keep[start:start+28]=False
            cuts=[0]+[k*pitch/2-phase for k in range(20) if 0<k*pitch/2-phase<length[2]]+[length[2]]
            def cross_section(s):
                j=int(s>length[1])
                lo,hi=length[j:j+2]
                w=(s-lo)/(hi-lo)
                return rings[j]*(1-w)+rings[j+1]*w
            for u,v in zip(cuts,cuts[1:]):
                a,b=map(cross_section,[u,v])
                active=((u+v)/2+phase)%pitch<pitch/2
                for k in range(7):
                    m=(k+1)%7
                    n=.5*(a[m]+a[k])-a.mean(0)
                    lv=np.dot(n,[-.52,.63,.55])/np.linalg.norm(n)
                    tone=(hot if active else cool)[int(lv>-.42)+int(lv>.16)+int(lv>.69)]
                    c.new.append(([tuple(q) for q in [a[k],a[m],b[m],b[k]]],tone+(255,)))

JOBS={
    'zip_zephyr_3d':zephyr,
    'ouroboros_engine_3d':engine,
    'ouroboros_engine_rail_3d':rail,
    'lady_nimbus_3d':nimbus,
    'ion_gremlin_3d':gremlin,
    'thunderbell_3d':thunderbell,
    'ronin_rewind_3d':rewind,
    'frostbyte_3d':frost,
}

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('bopis',type=Path,help='Local BOPIS checkout with hydrated scenery packs')
    parser.add_argument('--out',type=Path,required=True)
    args=parser.parse_args()
    root=args.bopis/'art-source/shelf-atlas/display-lab/scenery'
    for name,digest in HASH.items():
        if sha256((root/(name+'.glb')).read_bytes()).hexdigest()!=digest:
            raise ValueError(f'Check the selected components again. {name}.glb differs from the original pack.')
    args.out.mkdir(parents=True,exist_ok=True)
    for ident,edit in JOBS.items():
        pack=POSES[ident][0]
        rows=read(root/(pack+'.glb'),ident)
        assert len(rows)==1 and rows[0][3]['extras']['glass'] is False
        original=rows[0]
        c=Cast(original,ident)
        edit(c)
        target=args.out/(ident+'.glb')
        save(target,[c.finish()])
        p,colors,t,node,material=read(target,ident)[0]
        assert node==dict(original[3],mesh=0)
        assert len(np.unique(t))==len(p)
        assert material==original[4] and len(colors)==len(p) and t.max()<len(p)
        assert all(np.array_equal(fn(p,0),fn(original[0],0)) for fn in (np.min,np.max))
        print(ident, len(original[2]), 'to',len(t),'triangles')

if __name__=='__main__':main()
