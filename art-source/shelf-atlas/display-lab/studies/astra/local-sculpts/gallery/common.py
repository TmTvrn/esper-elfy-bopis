"""Build a grounded Gallery figure with independent paint and transparent passes."""
import argparse
import copy
import hashlib
import json
import struct
from pathlib import Path
import numpy as np

PACKS = {
    'station': 'e8ec32536028fcc809dd5ac4141a18cc0dcbde3bc2b86a65f4dd1020f338e31a',
    'attic': '8e9b88694fcec82c8960ee950b87c4e4e618efb4577db2ab42e69e0e53285c8c',
    'loop': 'fafb61fc1be64ac5daa557b33c89962692731e831cfe1fc66cb5a9e45b87369c',
}
HOME = {'stock_still':'station', 'forecaster':'attic', 'mira_shoal':'attic',
        'lumen_dabb':'station', 'hatchlantern':'attic', 'proctor_ashlar':'loop'}
LAB = Path('art-source/shelf-atlas/display-lab')


def srgb(code, alpha=1):
    """Convert an sRGB six-digit hex color and linear opacity to linear RGBA."""
    if isinstance(code, (int,np.integer)):
        code = format(code, '06x')
    val = code.strip().lstrip('#')
    if len(val)==3:
        val=''.join(ch+ch for ch in val)
    if len(val)!=6:
        raise ValueError(code)
    v = np.frombuffer(bytes.fromhex(val),np.uint8).astype(np.float64)/255
    return np.r_[np.where(v <= .04045, v/12.92, ((v+.055)/1.055)**2.4), alpha]


def decode(path):
    raw=Path(path).read_bytes()
    if raw[:4]!=b'glTF':
        raise ValueError(f'{path} is not a hydrated GLB')
    _,version,n,j,t=struct.unpack_from('<4sIII4s',raw)
    assert version==2 and len(raw)==n and t==b'JSON'
    return json.loads(raw[20:20+j]),memoryview(raw)[28+j:],hashlib.sha256(raw).hexdigest()


def select(doc, data, name=None):
    def attr(i):
        a=doc['accessors'][i]
        b=doc['bufferViews'][a['bufferView']]
        dt=np.dtype({5122:'<i2',5123:'<u2',5121:'u1'}[a['componentType']])
        cols={'VEC3':3,'VEC4':4,'SCALAR':1}[a['type']]
        return np.ndarray((a['count'],cols),dtype=dt,buffer=data,
             offset=b.get('byteOffset',0)+a.get('byteOffset',0),
             strides=(b.get('byteStride',dt.itemsize*cols),dt.itemsize))
    nodes=[node for node in doc['nodes'] if 'mesh' in node and
           (not name or node.get('extras',{}).get('model')==name)]
    nodes.sort(key=lambda node:node['extras']['glass'])
    if name:
        assert [node['name'] for node in nodes]==[name,name+'_shell'],name
    out=[]
    for node in nodes:
        p,=doc['meshes'][node['mesh']]['primitives']
        assert p.get('mode',4)==4
        pos=attr(p['attributes']['POSITION']).astype(np.float64)/32767.
        col=attr(p['attributes']['COLOR_0']).astype(np.float64)/255.
        face=attr(p['indices']).reshape(-1,3).astype(np.int32)
        out.append((pos,col,face))
    return out, nodes


def read(path):
    doc,data,_=decode(path)
    return select(doc,data)[0]


def source_model(repo,name):
    file=Path(repo)/LAB/'scenery'/(HOME[name]+'.glb')
    doc,data,digest=decode(file)
    if PACKS[HOME[name]]!=digest:
        raise ValueError(f'{file} does not match the pinned pack')
    layers,nodes=select(doc,data,name)
    return doc,nodes,layers


def bounds(parts):
    pos=np.vstack([m[0] for m in parts])
    return pos.min(0),pos.max(0)


def quantize(generated,source):
    """Fit the union in the original local frame, then remove collapsed faces."""
    if len(generated)!=2:raise ValueError('Expected opaque and glass layers')
    parts=[]
    for p,c,f in generated:
        p=np.array(p,dtype=float).reshape(-1,3)
        c=np.array(c,dtype=float).reshape(-1,4)
        f=np.array(f,dtype=np.int64).reshape(-1,3)
        assert len(c)==len(p) and len(f)>0 and f.min()>=0 and f.max()<len(p)
        assert np.isfinite(p).all() and np.isfinite(c).all()
        assert c.min()>=-1e-6 and c.max()<=1.000001,'Colors must be linear RGBA between 0 and 1'
        ids,new=np.unique(f.ravel(),return_inverse=True)
        parts.append((p[ids],c[ids],new.reshape(-1,3)))
    lo,hi=bounds(parts)
    assert np.all(hi>lo)
    a,b=bounds(source)
    result=[]
    for index,(p,c,f) in enumerate(parts):
        points=np.rint((a+(p-lo)*((b-a)/(hi-lo)))*32767).astype(np.int64)
        colors=np.rint(255*c).astype(np.uint8)
        if index==0:
            assert np.all(colors[:,3]==255),'All body vertices must be opaque'
        else:
            assert np.any(colors[:,3]<255),'Glass must admit light'
        v=points[f]
        live=(np.cross(v[:,1]-v[:,0],v[:,2]-v[:,0])!=0).any(1)
        ids,new=np.unique(f[live].ravel(),return_inverse=True)
        assert 0<len(ids)<65535
        result.append((points[ids].astype('<i2'),colors[ids],new.astype('<u2').reshape(-1,3)))
    assert np.array_equal(np.rint(np.array([a,b])*32767),bounds(result)),'A bounding vertex had only collapsed faces'
    return result


def encode(src,nodes,layers):
    doc=dict(asset=dict(version='2.0',generator='BOPIS Gallery glass'),
             scene=0,scenes=[dict(nodes=[0,1])],nodes=copy.deepcopy(nodes),
             buffers=[],bufferViews=[],accessors=[],meshes=[],
             materials=copy.deepcopy(src['materials']),
             extensionsRequired=['KHR_mesh_quantization'],extensionsUsed=['KHR_mesh_quantization'])
    buf=bytearray()
    def store(a,kind,component,**extra):
        buf.extend(b'\0'*(-len(buf)%4))
        view=dict(buffer=0,byteOffset=len(buf),byteLength=a.nbytes)
        if kind=='VEC3':view['byteStride']=8
        doc['bufferViews'].append(view)
        buf.extend(a.tobytes())
        i=len(doc['accessors'])
        doc['accessors'].append(dict(bufferView=i,type=kind,componentType=component,count=len(a),**extra))
        return i
    for i,(p,c,f) in enumerate(layers):
        node=doc['nodes'][i]
        mat=src['meshes'][node['mesh']]['primitives'][0]['material']
        node['mesh']=i
        xyz=store(np.pad(p,((0,0),(0,1))), 'VEC3',5122,normalized=True,
                  min=p.min(0).tolist(),max=p.max(0).tolist())
        rgba=store(c,'VEC4',5121,normalized=True)
        tri=store(f.ravel(),'SCALAR',5123)
        doc['meshes'].append(dict(primitives=[dict(attributes=dict(POSITION=xyz,COLOR_0=rgba),indices=tri,material=mat)]))
    doc['buffers'].append(dict(byteLength=len(buf)))
    buf.extend(b'\0'*(-len(buf)%4))
    desc=json.dumps(doc,separators=(',',':'),ensure_ascii=False).encode()
    desc+=b' '*(-len(desc)%4)
    return (struct.pack('<4sIII4s',b'glTF',2,28+len(desc)+len(buf),len(desc),b'JSON')+
            desc+struct.pack('<I4s',len(buf),b'BIN\0')+buf)


def run(name,build):
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('repo',type=Path)
    parser.add_argument('--out',required=True,type=Path)
    parser.add_argument('--preview',type=Path)
    args=parser.parse_args()
    for path in (args.out,args.preview):
        if path and (path.resolve().is_relative_to((args.repo/LAB/'scenery').resolve()) or
                     (path.exists() and path.is_symlink())):
            parser.error('Choose a separate output path outside scenery')
    if args.out.suffix!='.glb':parser.error('--out must be a .glb')
    doc,nodes,source=source_model(args.repo,name)
    raw=build(copy.deepcopy(source))
    layers=quantize(raw,source)
    payload=encode(doc,nodes,layers)
    if args.out.is_file() and not args.out.read_bytes().startswith(b'glTF'):
        parser.error('Refusing to replace non-GLB output')
    args.out.parent.mkdir(exist_ok=True,parents=True)
    args.out.write_bytes(payload)
    print(name,len(payload),'bytes · triangles by layer',*[len(f) for _,_,f in layers])
    if args.preview:
        from preview import sheet
        sheet(args.repo,name,source,read(args.out),args.preview)
