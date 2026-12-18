"""Build six lightweight face variants from the unmodified BOPIS source packs.

Run python3 face.py PATH_TO_BOPIS --out NEW_OUTPUT_DIRECTORY.
Requires Python 3 and NumPy. Geometry is saved in the original shelf space.
Adapted from Face Repairs/repair.py. Source hashes protect the face ranges.
"""
from pathlib import Path
from hashlib import sha256
from math import pi, sin, cos, sqrt, atan2, radians, hypot
import argparse, json, struct
import numpy as np

IDS = ['acolyte_nil_3d', 'captain_sump_3d', 'chochin_3d',
       'grinning_pyrocumulus_3d', 'icebox_gran_3d', 'copycat_marcel_3d']
HASH = {'loop':'fafb61fc1be64ac5daa557b33c89962692731e831cfe1fc66cb5a9e45b87369c',
        'station':'e8ec32536028fcc809dd5ac4141a18cc0dcbde3bc2b86a65f4dd1020f338e31a'}
# Origin and three axes of each original artist's head / lens frame, in
# normalized shelf space. Rows are right, up, outward. One step = one art unit.
FRAMES = [
 ([.032016525,.516327293,.004896229],[[.009792458,0,-.021928034],[0,.024015223,0],[.021928034,0,.009792458]]),
 ([.060083961,.572172684,.270332584],[[.015030757,0,-.003747589],[-.001107428,.015366722,-.004441652],[.003580227,.004753200,.014359506]]),
 ([0,.632829860,.138449423],[[.014986805,0,0],[0,.014983169,.000330127],[0,-.000330127,.014983169]]),
 ([.018191983,.772262737,.050328925],np.eye(3)*.00698928854),
 ([-.004217141,.792090997,-.021426255],[[.017131201,0,-.002589128],[0,.017325750,0],[.002589128,0,.017131201]]),
 ([.045754480,.801504990,.004860130],[[.01213636,-.001037344,.002149994],[.001044737,.012324606,.000049092],[-.002146412,.000133430,.012180514]])]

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
    doc=dict(asset=dict(version='2.0',generator='BOPIS - Save Sparky - shelf face inlays'),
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
    # Convex ink shape in head space. Only facets crossing its boundary split.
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
        # Start with the nearest clipping plane so remote tangents leave
        # fewer cuts in the original facet outside the paint.
        sx,sy=sum(xx),sum(yy)
        local=sorted(lines,key=lambda t:t[0]*sx+t[1]*sy+t[2]*len(poly))
        for line in local:
            if not part:break
            part,other=split(part,line)
            if other and len(other)>2:result.append((other,old))
        if part and len(part)>2:result.append((part,ink))
    facets[:]=result

def ink(facets,path,swatch):stamp(facets,path,color(swatch))
def eye(f,x,y,a,b,swatch,n=28,angle=0):ink(f,oval(x,y,a,b,n,angle),swatch)

def conform(faces):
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
        if len(ring)==len(p):yield p,t
        else:
            center=tuple(sum(values)/len(p) for values in zip(*p))
            for a,b in zip(ring,ring[1:]+ring[:1]):
                yield [center,a,b],t


# The clipping passes leave temporary vertices where cuts meet the same
# underlying surface. Collapse only on that surface. Respect every ink border
# and test the winding in both continuous and packed integer coordinates.
def sub(p,q): return (p[0]-q[0],p[1]-q[1],p[2]-q[2])
def dot(p,q): return p[0]*q[0]+p[1]*q[1]+p[2]*q[2]
def normal(a,b,c):
    x,y,z=sub(b,a);i,j,k=sub(c,a)
    return (y*k-z*j,z*i-x*k,x*j-y*i)

def simplify(patches,cast):
    points=[];ids={};around=[];groups=[];triangles=[];inks=[]
    def add(q):
        key=tuple(round(v,8) for v in q)
        if key not in ids:
            ids[key]=len(points);points.append(q);around.append(set());groups.append([])
        return ids[key]
    for poly,ink in patches:
        p=[add(q) for q in poly]
        for k in range(1,len(poly)-1):
            a,b,c=p[0],p[k],p[k+1]
            if a==b or a==c or b==c:continue
            n=normal(points[a],points[b],points[c])
            if dot(n,n)<1.e-20:continue
            j=len(triangles)
            for v in [a,b,c]:around[v].add(j)
            triangles.append((a,b,c));inks.append(ink)

    packed=np.rint((np.asarray(points)@cast.axes+cast.o)*32767).astype(int).tolist()
    fixed=set(map(tuple,cast.p.tolist()))
    # Measured in the artist’s local units. Each limit is less than
    # one third of a pixel on a 320 px shelf thumbnail.
    tolerance=(.033,.052,.045,.124,.032,.034)[cast.i]
    def between(p,a,b,tol):
        d=sub(b,a);r=sub(p,a)
        length=dot(d,d);run=dot(r,d)
        return 0<run<length and dot(r,r)*length-run*run <= tol*tol*length
    def collapse(i):
        if not 3<=len(around[i])<=20 or tuple(packed[i]) in fixed:return False
        adjacent={}
        for j in around[i]:
            for v in triangles[j]:
                if v!=i:adjacent.setdefault(v,[]).append(inks[j])
        seam=[];edge=[]
        for v,col in adjacent.items():
            if len(col)==1:edge.append(v)
            elif len(col)>2:return False
            elif col[0]!=col[1]:seam.append(v)
        if edge:return False
        if seam:
            if len(seam)!=2:return False
            if any(not between(points[k],points[seam[0]],points[seam[1]],tolerance)
                   for k in [i]+groups[i]):return False
        def priority(v):
            delta=sub(points[v],points[i])
            return dot(delta,delta),v
        choices=sorted(seam or adjacent,key=priority)
        for v in choices:
            shared=around[i]&around[v]
            # Link condition. A vertex collapse cannot weld a second ring.
            if len(shared)!=2 or len(set(adjacent).intersection(
                    z for j in around[v] for z in triangles[j] if z!=v))!=2:continue
            valid=True
            for j in around[i]-shared:
                tri=triangles[j]
                a,b,c=(v if k==i else k for k in tri)
                old=normal(*(points[k] for k in tri))
                new=normal(points[a],points[b],points[c])
                d=dot(old,new)
                if d<=0 or d*d<.97*dot(old,old)*dot(new,new):
                    valid=False;break
                packed_normal=normal(packed[a],packed[b],packed[c])
                if dot(new,packed_normal)<=0:valid=False;break
            if not valid:continue
            if seam:groups[v].extend([i]+groups[i])
            for j in shared:
                for k in triangles[j]:around[k].discard(j)
                triangles[j]=None
            for j in around[i]:
                triangles[j]=tuple(v if k==i else k for k in triangles[j])
                around[v].add(j)
            around[i].clear()
            return True
        return False

    # Each success removes two triangles. Repeat until no local move is safe.
    changed=True
    while changed:
        changed=False
        for i in range(len(points)):
            if collapse(i):changed=True
    for tri,ink in zip(triangles,inks):
        if tri:yield [points[v] for v in tri],ink

class Cast:
    def __init__(self,source,i):
        self.i=i
        self.p,self.c,self.t,*self.meta=source
        self.o,self.axes=map(np.array,FRAMES[i])
        self.q=(self.p/32767.-self.o)@np.linalg.inv(self.axes)
        self.keep=np.ones(len(self.t),bool)
        self.new=[]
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
        patches=conform(self.new)
        if not self.meta[0]['extras']['glass']:
            patches=simplify(patches,self)
        for poly,ink in patches:
            q=np.array(poly)
            x=np.rint((q@self.axes+self.o)*32767).astype(int)
            v=[tuple(z) for z in x.tolist()]
            cs=[ink(*p) if callable(ink) else ink for p in poly]
            # Quantization can collapse a sub-pixel corner of a stamp.
            for k in range(1,len(poly)-1):
                ix=[0,k,k+1]
                a,b,c=x[ix];u=b-a;w=c-a
                area=(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0])
                if not any(area):continue
                # Preserve the source orientation even on a thin paint
                # boundary whose rounded endpoints cross by one unit.
                before=normal(poly[0],poly[k],poly[k+1])
                if dot(before@self.axes,area)<0:ix=[0,k+1,k]
                indices.append([vert(v[i],cs[i]) for i in ix])
        packed=np.array(list(verts),int)
        p=packed[:,:3]
        for bound in (np.min,np.max):
            assert np.array_equal(bound(p,0),bound(self.p,0)),(self.meta[0]['name'],bound(p,0),bound(self.p,0))
        return p,packed[:,3:],np.array(indices),*self.meta
def tones(dark,light,amount):
    a,b=color(dark),color(light)
    def tint(x,y,z):
        f=max(0,min(1,amount(x,y,z)))
        return tuple(round((1-f)*m+f*n) for m,n in zip(a,b))
    return tint

def nil(c):
    # The cowl uses the original hood's own ellipse. Catch the robed facets
    # whose old centroid sample put a triangle of gold outside the trim.
    f=c.take(1724,1972,lambda q:q[:,2].mean()>1.05)
    for i,(p,rgb) in enumerate(f):
        if rgb[1]>=8 or rgb[0]==rgb[2]==0:
            f[i]=(p,tones('19082a','57207d',lambda x,y,z:.39+.084*y-.095*x))
    eye(f,0,-.30,3.78,3.90,'241132',20)
    stamp(f,oval(0,-.30,3.63,3.75,20),tones('865018','ffdf79',lambda x,y,z:.48+.105*y-.055*x))
    eye(f,0,-.30,3.30,3.40,'60391d',20)
    stamp(f,oval(0,-.30,3.17,3.28,20),tones('06030b','210c30',lambda x,y,z:.31-.17*y))
    for s in (-1,1):
        x=s*1.25
        eye(f,x,.2,.84,1.12,'6f498a',16,.085*s)
        stamp(f,oval(x,.22,.68,.97,16,.085*s),tones('baa1ea','fffaff',lambda x,y,z:.63+.48*y))
        eye(f,x-.12,.54,.26,.34,'ffffff',9)
    c.new.extend(f)

def sump(c):
    # Existing porthole, artist's iris center, 9-unit shutter and idle gaze.
    f=c.take(3624,3732)
    glass=tones('0d2033','5b91aa',lambda x,y,z:.26-.065*x+.05*y)
    f=[(p,glass) for p,_ in f]
    # Crop the blue iris to the opening *before* cutting its nested rings.
    pane=[]
    exposed=[]
    for p,t in f:
        top,bottom=split(p,(0,1,-2.52))
        if top: pane.append((top,color('1c100d')))
        if bottom: exposed.append((bottom,t))
    f=exposed
    x,y=1.615,-.765
    eye(f,x,y,6.76,6.76,'0d263d',24)
    stamp(f,oval(x,y,6.50,6.50,24),tones('b3b9c3','fff8e9',lambda x,y,z:.74+.077*y-.018*x))
    eye(f,x,y,4.25,4.25,'18345c',24)
    stamp(f,oval(x,y,3.94,3.94,24),tones('254a89','71b7eb',lambda x,y,z:.25-.145*y))
    eye(f,x,y,2.82,2.82,'5a9ad0',18)
    eye(f,x,y,1.93,1.93,'112347',18)
    eye(f,x,y,1.66,1.66,'06080e',18)
    eye(f,x-1.20,y+1.30,.99,.99,'ffffff',12)
    eye(f,x+1.31,y-.96,.37,.37,'d0eeff',7)
    eye(f,-5.71,1.00,.43,1.38,'d8f6ff',12,-.37)
    eye(f,-6.27,-.75,.27,.34,'a7d5ea',6)
    c.new.extend(f)
    f=pane
    for k in range(4):
        h=3.24+1.6*k
        stamp(f,box(-10,h,10,h+1.48),tones('65411f','ffd071',lambda x,y,z:.47-.052*x))
        ink(f,box(-10,h+1.27,10,h+1.48),'b17a3f')
    c.new.extend(f)

def lantern(c):
    # Chochin's 16-spoke eye was collapsed to eight. Rebuild only its ball
    # and eyelids, matching the original center and three independent radii.
    c.keep[1990:2118]=False
    def pt(i,j):
        u=2*pi*i/16;v=pi*(j/10-.5)
        return (7.6*cos(v)*sin(u),6.6*sin(v),6.4*cos(v)*cos(u))
    bg=tones('cec4aa','fffef3',lambda x,y,z:.83+.071*y-.045*x)
    f=[]
    for j in range(10):
        for i in range(16):
            a,b,d,e=pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)
            for face in ([a,b,d],[a,d,e]):
                (f if sum(v[2] for v in face)>0 else c.new).append((face,bg))
    # 8 degree downward gaze, projected onto the actual ellipsoid.
    def iris(cosine,tint):
        r=sqrt(1-cosine**2)
        path=oval(0,-6.6*sin(radians(8))*cosine,7.6*r,6.6*r*cos(radians(8)),24)
        stamp(f,path,tint)
    iris(.83,color('0c302c'))
    iris(.86,tones('176151','86efcc',lambda x,y,z:.36-.15*y))
    iris(.935,color('268475'))
    iris(.955,color('0c0308'))
    eye(f,-1.93,.81,.87,.79,'fffcf2',12)
    eye(f,1.65,-2.28,.32,.31,'d9fff4',6)
    # A curved chitin edge and the two soft membrane lids.
    for y,swatch in [(4.34,'171625'),(4.95,'827053'),(5.26,'d8c898')]:
        path=[(x,y+.026*x*x) for x in np.linspace(-8,8,9)]+[(8,8),(-8,8)]
        ink(f,path,swatch)
    for y,swatch in [(-4.88,'4e3a24'),(-5.26,'baaa7b')]:
        path=[(x,y-.013*x*x) for x in np.linspace(-8,8,9)]+[(8,-8),(-8,-8)]
        ink(f,path,swatch)
    c.new.extend(f)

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

def pyro(c):
    # Original cap's spherical face chart. In this casting the 26 degree
    # heading has already canceled the 26 degree rotation of the face.
    def uv(x,y,z):return atan2(x,z)*30,atan2(y*31/23,hypot(x,z))*22
    def grin(x,y,z):
        u,v=uv(x,y,z);s=u/30
        return u,v+7-7*s*s,5.2*max(0,1-s*s)**.7
    face=c.take(5712,12584,lambda q:q[:,2].mean()>13 and -15<q[:,1].mean()<12)
    arches=[];mouth=[]
    for p,t in face:
        x,y,z=np.mean(p,0)
        if y>2:
            # Replace only the old ember samples under the retraced eyes.
            if t[:3] in [(255,231,175),(255,82,11)]:
                t=color('c7bdbf' if x<-13 else 'a1959e' if x<0 else '716979' if x<12 else '575166')
            arches.append((p,t))
        else:mouth.append((p,t))
    def arch(x,y,z):
        u,v=uv(x,y,z);d=u-(-11.5 if u<0 else 12.5)
        t=abs(d)/5.35
        return v-(8.25-3.4*t*t),t
    # Eased tips, a soot edge and a fine white-hot line on the upper lid.
    for offset,weight,span,sw in [(-.32,2.04,1.19,'421e21'),(-.3,1.57,1.1,'ff6b17'),
                                  (.14,1.16,1.02,'ffdf84'),(.37,.76,.94,'fff8d6')]:
        def f(x,y,z):
            d,t=arch(x,y,z)
            return 1-((d-offset)/weight)**2-(t/span)**6
        contour(arches,f,color(sw))
    c.new.extend(arches)
    # Preserve the opposite-phase rows of little square teeth, inlaid on the
    # original cloud surface. Limit the repaint to the inside of the smile.
    def gradient(x,y,z):
        u,d,h=grin(x,y,z)
        a=max(0,1-abs(u)/27-abs(d)*.11)
        b=max(0,1-abs(u)/10-abs(d)*.18)
        return (round(72+183*min(1,1.9*a)),round(4+91*a+102*b),round(1+8*a+65*b),255)
    def lip(x,y,z):
        u,d,h=grin(x,y,z)
        return min(31.6-abs(u),h+1.18-abs(d))
    contour(mouth,lip,color('241322'))
    contour(mouth,lambda x,y,z:grin(x,y,z)[2]-abs(grin(x,y,z)[1]),gradient)
    # Slice one tooth at a time so both walls stay straight where an
    # original triangle happened to span the gap between two teeth.
    for side in (-1,1):
        value=tones('bf8851','fffce4',
                    lambda x,y,z,side=side:1.2-.4*(grin(x,y,z)[2]-side*grin(x,y,z)[1])+.13*side)
        for k in range(-9,10):
            u0=3*k+(1 if side>0 else 0)
            if abs(u0)>26:continue
            region=[];other=[]
            for p,t in mouth:
                if t is gradient and any(abs(30*atan2(x,z)-u0)<2.9 for x,y,z in p):region.append((p,t))
                else:other.append((p,t))
            contour(region,lambda x,y,z:30*atan2(x,z)-u0+1.04,1,gradient)
            contour(region,lambda x,y,z:u0+1.04-30*atan2(x,z),2,1)
            contour(region,lambda x,y,z:1.92-grin(x,y,z)[2]+side*grin(x,y,z)[1],value,2)
            mouth=other+[(p,gradient if t in (1,2) else t) for p,t in region]
    c.new.extend(mouth)

def wire(c,path,r,closed=False):
    # Hollow wire sweep. The darker underside outlines the rim against ice.
    path=np.array(path,float)
    rings=[];n=len(path);sides=6
    for i,p in enumerate(path):
        t=path[(i+1)%n if closed else min(i+1,n-1)]-path[i-1 if closed else max(0,i-1)]
        t=t/np.linalg.norm(t)
        up=[0,0,1] if abs(t[2])<.93 else [0,1,0]
        a=np.cross(t,up);a/=np.linalg.norm(a);b=np.cross(a,t)
        ring=[]
        for k in range(sides):
            v=a*cos(k*2*pi/sides)+b*sin(k*2*pi/sides)
            ring.append((p+r*v,v))
        rings.append(ring)
    metals=['4d2630','875129','c78a43','f1bb65','ffdc85','fff5cf']
    for i in range(n if closed else n-1):
        for k in range(sides):
            q=[rings[j%n][m%sides] for j,m in [(i,k),(i+1,k),(i+1,k+1),(i,k+1)]]
            nx,ny,nz=np.mean([a for p,a in q],0)
            light=-.31*nx+.57*ny+.73*nz
            index=sum(light>m for m in [.04,.26,.50,.71,.89])
            c.new.append(([tuple(p) for p,a in q],color(metals[index])))

def gran(c):
    # Six-sided crystal. Restore only old paint samples to the underlying
    # facet, keeping all intentional straight facet breaks and glints.
    f=c.take(975,1378,lambda q:q[:,2].mean()>2.4 and -6.1<q[:,1].mean()<5)
    for j,(p,t) in enumerate(f):
        x,y,z=np.mean(p,0)
        if t[0] not in [0,255] or y>4.15:continue
        az=atan2(x,z)
        f[j]=(p,((17,53,116,255) if az>pi/6 else (95,164,231,255) if az<-pi/6 else (168,218,255,255)))
    for s in [-1,1]:
        # The artist's two slanting fissures, with a white slash in each.
        def slash(pts,col):
            ink(f,[(s*(2.7+x),2.6+y-.35*x) for x,y in pts],col)
        slash([(-1.8,.04),(-.72,.70),(.82,.57),(1.66,.16),(1.37,-.48),(-.85,-.63)],'17364f')
        slash([(-1.6,.03),(-.57,.52),(.68,.48),(1.48,.08),(1.06,-.36),(-.68,-.47)],'071329')
        slash([(-.66,.32),(.10,.49),(.57,-.23),(.02,-.41)],'80e2ff')
        slash([(-.49,.40),(.03,.49),(.34,-.29),(-.12,-.38)],'ffffff')
    # A short angular kink at her raised right corner.
    pts=[(-3.26,-2.54,.03),(-2.56,-2.82,.36),(-.18,-3.36,.53),
         (1.23,-3.06,.48),(1.68,-2.52,.40),(2.95,-2.22,.29),(3.34,-1.88,0)]
    for (x,y,a),(u,v,b) in zip(pts,pts[1:]):
        ink(f,[(x,y-a),(u,v-b),(u,v+b),(x,y+a)],'0a203e')
    c.new.extend(f)
    # Preserve both knitting needles and their tips. Give each shaft a
    # distinguishable lit face on the light shop backdrop.
    for p,t in c.take(1378,1410):
        x,y,z=np.mean(p,0)
        c.new.append((p,color('f8dc9d' if y>-5.2 else 'a77342' if z>2.08+(y+8)*.025 else '68465a')))
    c.keep[1410:1678]=False
    for s in [-1,1]:
        ring=[]
        for angle in np.arange(20)*pi/10:
            x=s*2.8+2.10*cos(angle)
            ring.append((x,2.5+2*sin(angle),6.32-.35*abs(x)))
        wire(c,ring,.285,True)
        wire(c,[(4.85*s,2.50,4.63),(5.17*s,2.56,4.30),(5.30*s,2.70,2.70),(5.1*s,2.78,.88)],.19)
    wire(c,[(x,3.34-.53*x*x,6.33-.50*x*x) for x in np.linspace(-.84,.84,7)],.20)

def hands(c):
    # Both hands are already present in this particular flared pose.
    # Work entirely in the translucent node. Keep the arm and tail untouched.
    for s,(start,end) in zip((-1,1),[(456,550),(630,724)]):
        for p,t in c.take(start,end):
            x,y,z=np.mean(p,0)
            col=('e1faff' if y>-11.68 else '95d4f3' if z>2.42 else
                 '4b83b9' if y<-12.98 else '70adc8')
            c.new.append((p,color(col,210)))
        # Small mitten thumb curling in toward the needle, inside the same
        # shell bounds. The base intersects the artist's faceted palm.
        def point(a,h):
            lat=(h/6-.5)*pi;lon=a*pi/5
            u,v,w=cos(lat)*sin(lon),sin(lat),cos(lat)*cos(lon)
            return (s*(14.72+.63*u-.22*v),-11.87+.63*v+.24*u,2.65+.39*w)
        for j in range(6):
            for i in range(10):
                face=[point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)]
                if s<0:face.reverse()
                c.new.append((face,color('bceaff' if j>=3 else '598cb9',208)))

def mirro(c):
    # Use the head lathe's azimuth instead of a flat projection. Its sockets
    # get narrower as the chin tapers. The off-center grin follows that lathe.
    f=c.take(3163,5216,lambda q:q[:,2].mean()>2.75 and -5.75<q[:,1].mean()<5.9)
    def az(x,z):return atan2(x,z)*180/pi
    def socket(x,y,z):
        return ((abs(az(x,z))-24)/13.5)**2+((y-1)/3.2)**2
    for i,(p,t) in enumerate(f):
        x,y,z=np.mean(p,0)
        if t[0] in (1,2,255,26) or socket(x,y,z)<1.60:
            f[i]=(p,(235,235,248,255) if x<.86 and y>-3.5 else (183,179,206,255))
    # A few large forehead polygons cross both pits. Split at the
    # centerline before evaluating the even function of azimuth.
    f=[(half,t) for p,t in f for half in split(p,(1,0,0)) if half and len(half)>=3]
    contour(f,lambda x,y,z:1.39-socket(x,y,z),tones('807993','e3dff2',lambda x,y,z:.49-.09*x-.074*y))
    contour(f,lambda x,y,z:1.055-socket(x,y,z),color('423851'))
    contour(f,lambda x,y,z:.960-socket(x,y,z),tones('0e0d18','362753',lambda x,y,z:.17-.29*y))
    # A cut-glass reflection on the inner edge of each eye, as in the sprite.
    for s in [-1,1]:
        def glint(path,col):ink(f,[(s*x,y) for x,y in path],col)
        glint([(1.47,2.75),(1.69,3.03),(2.07,2.98),(2.31,2.74),
               (2.22,1.99),(1.95,1.70),(1.52,1.90)],'b6dfff')
        glint([(1.58,2.73),(1.76,2.95),(2.10,2.85),(2.15,2.42),
               (2.04,1.98),(1.60,2.09)],'ffffff')
        eye(f,2.48*s,1.52,.135,.20,'e1d2ff',6)
    def smile(x,y,z):
        t=az(x,z)/15
        d=y+4.30-.45*t-.50*t*t
        return 1-((t-.08)/1.01)**4-((d+.045)/.399)**2
    contour(f,smile,tones('48082e','ac376a',lambda x,y,z:.54+.19*x+.28*(y+4)))
    c.new.extend(f)

REPAIRS=[(nil,),(sump,),(lantern,),(pyro,),(gran,hands),(mirro,)]

def verify(source,dest,ident):
    """Round-trip the GLB. Keep the baked pivot, node order and layer bounds."""
    rebuilt=read(dest,ident)
    assert len(rebuilt)==len(source)
    for index,(row,out) in enumerate(zip(source,rebuilt)):
        p,_,t,node,mat=row
        q,col,tri,n,m=out
        assert n==dict(node,mesh=index) and m==mat
        assert np.array_equal(p.min(0),q.min(0)) and np.array_equal(p.max(0),q.max(0))
        assert len(tri)>0 and tri.max()<len(q)
        if n['extras']['glass']:
            assert np.all((col[:,3]>0)&(col[:,3]<255))
        else:
            assert np.all(col[:,3]==255)
        a,b,c=q[tri].astype(np.int64).transpose(1,0,2)
        assert np.all(np.any(np.cross(b-a,c-a),axis=1))
        # The old eight-spoke eye and the thin wire frames are deliberately
        # replaced. All other original locations remain in the packed mesh.
        keep=np.ones(len(t),bool)
        if ident=='chochin_3d':keep[1990:2118]=False
        if ident=='icebox_gran_3d' and index==0:keep[1410:1678]=False
        assert set(map(tuple,p[np.unique(t[keep])].tolist())) <= set(map(tuple,q.tolist()))

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('bopis',type=Path,help='Root of the BOPIS checkout')
    parser.add_argument('--out',type=Path,required=True)
    args=parser.parse_args()
    root=args.bopis/'art-source/shelf-atlas/display-lab/scenery'
    for pack,digest in HASH.items():
        if sha256((root/(pack+'.glb')).read_bytes()).hexdigest()!=digest:
            raise ValueError(f'{pack}.glb has changed. Recheck surface ranges before rebuilding.')
    args.out.mkdir(parents=True,exist_ok=True)
    for i in (1, 0, 2, 3, 4, 5):
        ident=IDS[i]
        rows=read(root/('station.glb' if i in (3,4) else 'loop.glb'),ident)
        source=rows.copy()
        assert len(rows)==len(REPAIRS[i])
        for j,fn in enumerate(REPAIRS[i]):
            cast=Cast(rows[j],i)
            fn(cast)
            rows[j]=cast.finish()
        dest=args.out/(ident+'.glb')
        save(dest,rows)
        verify(source,dest,ident)
        print(dest.name,sum(len(r[2]) for r in rows),'triangles')

if __name__=='__main__':
    main()
