"""Small glTF sculpting tools for the Split Grins cabinet.
Coordinates during construction match the Gallery plate (right, down, toward camera).
One chart per shell; caps use non-collapsing UV fans. Export to glTF Y-up.
Requires Python 3.10+ and NumPy. No external image or model dependencies.
"""
import json, struct, zlib
from math import sin, cos, pi, tau, ceil, floor
from pathlib import Path
import numpy as np

def norm(a):
    return a / max(1e-12, np.linalg.norm(a))

def rgb(c):
    return np.array(list(bytes.fromhex(c)) if isinstance(c, str) else c, dtype=float)

def cut(a):
    return np.clip(a, 0, 1)

def mix(a, b, f):
    return rgb(a) * (1-cut(f)[..., None]) + rgb(b) * cut(f)[..., None]

def ellipse(x, y, w, h):
    return np.exp(-((x / w)**2 + (y / h)**2))

def point(origin, dx, dy, dz, angle=0):
    x, y, z = origin
    return x+dx*cos(angle)-dy*sin(angle), y+dx*sin(angle)+dy*cos(angle), z+dz

def uv_stream(grid, loop, n, lowpole, highpole):
    m = len(grid) if loop else len(grid) - 1
    # Two rings per strip. The last ring on a loop points to the first ring.
    for i in range(m):
        a, b = i/m, (i+1)/m
        for j in range(n):
            k = (j+1) % n
            s, t = j/n, (j+1)/n
            l, r = grid[i], grid[(i+1) % len(grid)]
            if lowpole and not i:
                yield [(l[0],(s+t)*.5,a), (r[k],t,b),(r[j],s,b)]
            elif highpole and i == m-1:
                yield [(l[j],s,a), (l[k],t,a), (r[0],(s+t)*.5,b)]
            else:
                yield [(l[j],s,a),(l[k],t,a),(r[j],s,b)]
                yield [(l[k],t,a),(r[k],t,b),(r[j],s,b)]

class Studio:
    def __init__(self, palette, paint, name, original, metres, depth=1.):
        self.depth = depth
        self.palette = palette
        self.paint = paint
        self.parts = []
        self.name, self.original, self.metres = name, original, metres

    def skin(self, rings, ink, size=(40,28), smooth=.78, loop=False):
        pts = np.array([p for ring in rings for p in ring], dtype=float)
        pts[:, 1] *= -1
        pts[:, 2] *= self.depth
        grid, index = [], 0
        n = max(map(len, rings))
        for row in rings:
            grid.append(list(range(index,index+len(row))))
            index += len(row)
        triangles = list(uv_stream(grid, loop, n, len(rings[0])==1, len(rings[-1])==1))
        idx = np.array([[p[0] for p in t] for t in triangles])
        uv = np.array([[p[1:] for p in t] for t in triangles])
        pa,pb,pc = np.transpose(pts[idx],(1,0,2))
        face = np.cross(pb-pa,pc-pa)
        if (face*pa).sum() < 0:
            face, idx, uv = -face, idx[:,::-1], uv[:,::-1]
        lengths = np.linalg.norm(face,axis=1,keepdims=True)
        if lengths.min() < 1e-8:
            raise ValueError((ink,'zero area',len(self.parts)))
        face = face / lengths
        avg = np.zeros_like(pts)
        for i in range(3):
            p = pts[idx[:,i]]
            a,b = [pts[idx[:,(i+k)%3]]-p for k in (1,2)]
            angles = np.arctan2(lengths[:,0],np.sum(a*b,axis=1))
            np.add.at(avg, idx[:,i], face*angles[:,None])
        avg /= np.maximum(1e-7,np.linalg.norm(avg,axis=1,keepdims=True))
        corner = avg[idx]
        fn = face[:,None,:]
        weight = (1 if smooth >= .78 else smooth) * cut((np.sum(corner*fn,axis=2,keepdims=True)+.02)*2.6)
        corner = fn*(1-weight)+corner*weight
        corner /= np.linalg.norm(corner,axis=2,keepdims=True)
        self.parts.append((ink,size,pts[idx],corner,uv))

    def body(self, rows, ink, sides=16, size=(140,108), smooth=.85, design=None, tilt=0, pivot=(0,0)):
        """Horizontal sections from top to bottom. Each row is x,y,z,rx,rz."""
        rings=[]
        for i,(x,y,z,w,d) in enumerate(rows):
            ring=[]
            for j in range(sides if w else 1):
                a=tau*(j/sides-.5)
                p=(x+w*sin(a),y,z+d*cos(a))
                if w and design:
                    p=design(p,a,i)
                X,Y,Z=p
                if tilt:
                    X,Y,Z=point((*pivot,0),X-pivot[0],Y-pivot[1],Z,tilt)
                ring.append((X,Y,Z))
            rings.append(ring)
        self.skin(rings,ink,size,smooth)

    def egg(self, p, rad, ink, n=9, m=5, size=(42,28), tilt=0, smooth=.9, bias=0, design=None):
        x,y,z=p
        w,h,d=rad if isinstance(rad,(tuple,list,np.ndarray)) else (rad,rad,rad)
        rows=[]
        for i in range(m+1):
            a=i*pi/m
            r=sin(a)*(1-bias*cos(a)) if i and i<m else 0
            rows.append((x,y-h*cos(a),z,w*r,d*r))
        self.body(rows,ink,n,size,smooth,design,tilt,(x,y))

    def sweep(self, trail, ink, n=6, size=(25,56), smooth=.8, loop=False, phase=0):
        """One variable-radius tube with rotation-minimizing section frames."""
        nodes=np.array([r[:3] for r in trail],dtype=float)
        radii=[(r[3],r[4] if len(r)>4 else r[3]) for r in trail]
        tangents=[]
        for j,pt in enumerate(nodes):
            a=norm(pt-nodes[j-1]) if j or loop else np.zeros(3)
            b=norm(nodes[(j+1)%len(nodes)]-pt) if j+1<len(nodes) or loop else np.zeros(3)
            tangents.append(norm(a+b))
        pole = [0,0,1] if abs(tangents[0][2])<.92 else [0,1,0]
        rings=[]
        for i,(p,(w,d),t) in enumerate(zip(nodes,radii,tangents)):
            lateral=norm(np.cross(t,pole))
            pole=norm(np.cross(lateral,t))
            ring=[]
            for j in range(n if w else 1):
                a=tau*(j/n-.5)+phase
                ring.append(p+w*sin(a)*lateral+d*cos(a)*pole)
            rings.append(ring)
        if not loop:
            if radii[0][0]:
                rings.insert(0,[nodes[0]-.12*radii[0][0]*tangents[0]])
            if radii[-1][0]:
                rings.append([nodes[-1]+.12*radii[-1][0]*tangents[-1]])
        self.skin(rings,ink,size,smooth,loop)

    def ring(self, p, rad, r, ink, m=14, n=5, size=(20,70), tilt=0, smooth=.82):
        w,h=rad if isinstance(rad,(tuple,list)) else (rad, rad)
        self.sweep([(*point(p,w*cos(a),h*sin(a),0,tilt),r)
                    for a in (i*tau/m for i in range(m))],ink,n,size,smooth,True)

    def pack(self):
        # Height-ordered strips. The reserved margin is filled by edge extension.
        patches=sorted(enumerate(self.parts),key=lambda e:-e[1][1][1])
        gutter=4
        def place(scale):
            x=y=row=0
            spots={}
            for i,(_,sz,*_) in patches:
                w,h=[max(8,round(k*scale)) for k in sz]
                if max(w,h)+2*gutter>1024:
                    return None
                if x+w+2*gutter>1024:
                    x,y,row=0,y+row,0
                if y+h+2*gutter>1024:
                    return None
                spots[i]=(x+gutter,y+gutter,w,h)
                x+=w+2*gutter
                row=max(row,h+2*gutter)
            return spots
        a,b=0,4
        for _ in range(15):
            c=(a+b)*.5
            if place(c):
                a=c
            else:
                b=c
        return place(a),gutter

    def export(self, target):
        target=Path(target)
        target.mkdir(exist_ok=True,parents=True)
        spots,g=self.pack()
        atlas=np.zeros((4,1024,1024,3),np.uint8)
        atlas[:,:,:]=np.array([[56,31,40],[128,128,255],[255,163,0],[0,0,0]])[:,None,None,:]
        pts=[]; normals=[]; charts=[]
        for i,(ink,sz,p,n,uv) in enumerate(self.parts):
            x,y,w,h=spots[i]
            v,u=np.mgrid[0:h,0:w]/np.array([h-1,w-1])[:,None,None]
            base,rough,metal,family = self.palette[ink]
            albedo,relief,ao,rough,metal,emission=self.paint(
                ink,family,u,v,i,rgb(base),rough,metal)
            dx,dy=np.gradient(relief)
            gradient=np.stack([-dy,dx,np.ones_like(u)],axis=2)
            normal=gradient/np.linalg.norm(gradient,axis=2,keepdims=True)
            orm=np.stack([np.broadcast_to(k,u.shape) for k in (ao,rough,metal)],axis=2)*255
            layers=np.stack([albedo,(normal+1)*127.5,orm,emission])
            block=np.clip(layers.round(),0,255).astype(np.uint8)
            atlas[:,y-g:y+h+g,x-g:x+w+g]=np.pad(block,((0,0),(g,g),(g,g),(0,0)),mode='edge')
            pts.append(p.reshape(-1,3))
            normals.append(n.reshape(-1,3))
            charts.append((uv.reshape(-1,2)*(w-1,h-1)+(x+.5,y+.5))/1024)
        pos=np.vstack(pts)
        lo,hi=pos.min(axis=0),pos.max(axis=0)
        pivot=(lo+hi)*.5
        pivot[1]=lo[1]
        pos=(pos-pivot)/max(hi-lo)
        packed=np.hstack([pos,np.vstack(normals),np.vstack(charts)]).astype('<f4')
        verts,idx=np.unique(packed,axis=0,return_inverse=True)
        verts=verts.astype('<f4')
        idx=idx.ravel().astype('<u2' if len(verts)<65536 else '<u4')
        a,b=verts[:,:3].min(axis=0),verts[:,:3].max(axis=0)
        data=bytearray()
        views=[]
        def put(blob,**opt):
            while len(data)%4:
                data.append(0)
            views.append({'buffer':0,'byteOffset':len(data),'byteLength':len(blob),**opt})
            data.extend(blob)
            return len(views)-1
        attrs=[]
        for k,z in [(0,3),(3,6),(6,8)]:
            accessor=dict(bufferView=put(verts[:,k:z].tobytes(),target=34962),componentType=5126,
                          count=len(verts),type='VEC2' if k==6 else 'VEC3')
            if not k:
                accessor.update(min=a.tolist(),max=b.tolist())
            attrs.append(accessor)
        attrs.append(dict(bufferView=put(idx.tobytes(),target=34963),componentType=5123 if idx.itemsize==2 else 5125,
                          count=len(idx),type='SCALAR'))
        images=[dict(name=self.name+'_'+label,mimeType='image/png',bufferView=put(png(buf)))
                for label,buf in zip(('albedo','normal','orm','emissive'),atlas)]
        mat=dict(name='Cabinet porcelain • '+self.name.replace('_',' ').title(),
                 pbrMetallicRoughness=dict(baseColorTexture={'index':0},metallicRoughnessTexture={'index':2}),
                 normalTexture={'index':1,'scale':.78},occlusionTexture={'index':2,'strength':.76},
                 emissiveTexture={'index':3},emissiveFactor=[.55,.49,.43],alphaMode='OPAQUE')
        doc=dict(asset={'generator':'BOPIS • Cabinet studio','version':'2.0'},
                 scenes=[{'nodes':[0]}],scene=0,
                 nodes=[dict(name=self.name,mesh=0,extras={'model':self.name,'study':'astra-local-sculpts','expected_assemblies':1})],
                 meshes=[dict(name=self.name,primitives=[dict(material=0,indices=3,attributes={
                     'POSITION':0,'NORMAL':1,'TEXCOORD_0':2})])],materials=[mat],images=images,
                 textures=[{'source':j,'sampler':0} for j in range(4)],
                 samplers=[dict(magFilter=9729,minFilter=9987,wrapS=33071,wrapT=33071)],
                 accessors=attrs,bufferViews=views,buffers=[dict(byteLength=len(data))])
        info=json.dumps(doc,separators=(',',':'),ensure_ascii=False).encode()
        info+=b' '*(-len(info)%4)
        data.extend(b'\0'*(-len(data)%4))
        out=(struct.pack('<4sIII4s',b'glTF',2,28+len(info)+len(data),len(info),b'JSON')+
             info+struct.pack('<I4s',len(data),b'BIN\0')+data)
        (target/(self.name+'.glb')).write_bytes(out)
        stats=dict(model=self.name,packed_triangles=self.original,triangles=len(idx)//3,
                   vertices=len(verts),shells=len(self.parts),bytes=len(out),
                   bounds=[a.tolist(),b.tolist()],size=[round(float(x),5) for x in (b-a)],
                   largest_extent_m=self.metres,display_mm=[round(float(x)*self.metres*1000,1) for x in b-a],
                   charts=len(spots),gutter_px=g,draw_calls=1)
        (target/'metrics.json').write_text(json.dumps(stats,indent=2)+'\n')
        print(self.name,stats['triangles'],'triangles,',len(self.parts),'shells,',stats['display_mm'],'mm,',len(out),'bytes')

def png(arr):
    def chunk(tag,payload):
        return struct.pack('>I',len(payload))+tag+payload+struct.pack('>I',zlib.crc32(tag+payload))
    h,w=arr.shape[:2]
    rows=np.diff(arr,axis=1,prepend=np.zeros_like(arr[:,:1])).tobytes()
    stride=w*3
    scan=b''.join(b'\x01'+rows[s:s+stride] for s in range(0,len(rows),stride))
    return (b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))+
            chunk(b'IDAT',zlib.compress(scan,8))+chunk(b'IEND',b''))
