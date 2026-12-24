"""Build the small private SimReady pack with OpenUSD, NumPy, Node and ffmpeg.
Run with Blender's bundled Python or any interpreter with pxr and numpy.
"""
import csv
import json
import re
import struct
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np
from pxr import Usd, UsdGeom

lab = Path(__file__).resolve().parents[1]
repo = lab.parents[2]
sources = Path(sys.argv[1]) if len(sys.argv) > 1 else repo/'art-source/simready/NVIDIA'
map_index = sources/'textures.json'
shared_maps = json.loads(map_index.read_text()) if map_index.exists() else {}
entries = {r['folder']:r for r in csv.DictReader((repo/'art-source/nvidia.csv').open())}
models = dict(re.findall(r'^\| `(\w+)` \| `(\w+)` \|$', (lab/'scenery/operations.md').read_text(), re.M))

# Approximate triangle targets. Keep enough structure for the open racks.
limits = dict(shelf=5600,cart=3200,tote=760,bag=650,fridge=2700,box=190,scanner=1500,
              bottle=488,drink=248,can=292,chips=430,chocolate=360,pos=1200,kettle=900,
              toaster=900,mug=450,pallet=270,printer=1200,keyboard=1300,mouse=460,
              paper=132,dispenser=540,dryer=950,bin=490,jack=3400)
assert models.keys() == limits.keys()
textures = dict(bag=256,box=256,bottle=256,drink=384,can=256,chips=384,chocolate=128,
                scanner=256,keyboard=384,pallet=256,pos=256)
# Positive Z faces the aisle. Each signed index selects a source axis.
orient = {name:(2,3,1) for name in 'shelf bag fridge dryer chocolate drink can bottle kettle'.split()}
orient.update(chips=(2,-1,3), jack=(-1,3,2), paper=(2,3,1))

def tint(key, part):
    part = part.lower()
    if key in textures:
        return 'ffffff'
    if 'tire' in part or 'wheel' in part or 'button' in part:
        return '283452'
    if key == 'tote' and 'lid' in part:
        return '5b8ec7'
    if key == 'fridge' and 'body' in part:
        return '637c99'
    if key == 'bin' and 'lid' in part:
        return '243556'
    return dict(shelf='587294',cart='ff7533',fridge='c0d7e1',tote='285894',mug='ffb861',
                toaster='ffe1a2',kettle='6bd1bf',printer='9eafcc',mouse='24315c',paper='fff1d4',
                dispenser='4ad9bf',dryer='c3dae6',bin='24858e',jack='ffb127')[key]

# Use the game's existing WASM simplifier. Only the final pack leaves the work folder.
simplify = """
import fs from 'node:fs'
import {MeshoptSimplifier as S} from './archive/gray-store/node_modules/three/examples/jsm/libs/meshopt_simplifier.module.js'
await S.ready
const [dir,target,stride]=process.argv.slice(1)
const read=(file,T)=>{ const buf=fs.readFileSync(dir+'/'+file); return new T(buf.buffer,buf.byteOffset,buf.length/4) }
const v=read('vertices',Float32Array), tri=read('tri',Uint32Array)
const goal=Math.min(tri.length,3*Number(target))
// Give package art a separate error bound so its UV seams survive.
let out
if (+stride===5) {
  const uv=new Float32Array(v.length/5*2)
  for(let i=0,j=0;i<v.length;i+=5,j+=2){ uv[j]=v[i+3]; uv[j+1]=v[i+4] }
  out=S.simplifyWithAttributes(tri,v,5,uv,2,[.25,.25],null,goal,.035,['Prune'])[0]
} else out=S.simplify(tri,v,3,goal,.04,['Prune','Permissive'])[0]
fs.writeFileSync(dir+'/out',out)
"""
def read_model(key, entry):
    stage = Usd.Stage.Open(str(entry))
    data, triangles, colors = [], [], []
    offset = 0
    axes = np.asarray(orient.get(key,(1,3,-2)))
    for prim in Usd.PrimRange.Stage(stage,Usd.TraverseInstanceProxies()):
        if not prim.IsA(UsdGeom.Mesh):
            continue
        name = prim.GetName().lower()
        if key == 'fridge' and 'refrigerator' not in name:
            continue
        if key == 'mouse' and 'mousepad' in name:
            continue
        m = UsdGeom.Mesh(prim)
        transform = np.asarray(m.ComputeLocalToWorldTransform(Usd.TimeCode.Default()))
        raw = np.asarray(m.GetPointsAttr().Get())
        points = (raw @ transform[:3,:3] + transform[3,:3])[:,abs(axes)-1] * np.sign(axes)
        fv = np.asarray(m.GetFaceVertexIndicesAttr().Get())
        counts = np.asarray(m.GetFaceVertexCountsAttr().Get())
        start = np.cumsum(counts)-counts
        if key in textures:
            uv = UsdGeom.PrimvarsAPI(prim).GetPrimvar('st')
            coords = np.array(uv.ComputeFlattened())
            if uv.GetInterpolation() == 'vertex':
                coords = coords[fv]
            coords[:,1] = 1-coords[:,1]
            points,fv = np.unique(np.column_stack((points[fv],coords)).astype('f'),axis=0,return_inverse=True)
            fv = fv.ravel()
        for i in range(2,counts.max()):
            corners = start[counts>i,None]+[0,i-1,i]
            triangles.append(fv[corners].astype('I')+offset)
        data.append(points)
        offset += len(points)
        c = np.asarray(list(bytes.fromhex(tint(key,name))))/255
        colors.append(np.tile(c,(len(points),1)))
    return np.vstack(data).astype('f'),np.vstack(triangles).astype('I'),np.vstack(colors)

# Compose a GLB with a single indexed, bottom-centred mesh for each alias.
doc = dict(asset=dict(version='2.0',copyright='NVIDIA SimReady, CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ · modified for BOPIS, see operations.md'),
           scenes=[dict(nodes=[])],scene=0,nodes=[],meshes=[],materials=[],textures=[],images=[],accessors=[],bufferViews=[])
blob = bytearray()

def view(b):
    doc['bufferViews'].append(dict(buffer=0,byteOffset=len(blob),byteLength=len(b)))
    blob.extend(b)
    blob.extend(bytes(-len(blob)%4))
    return len(doc['bufferViews'])-1

def attr(data,kind,**props):
    types={'f':5126,'H':5123,'B':5121}
    doc['accessors'].append(dict(bufferView=view(data.tobytes()),componentType=types[data.dtype.char],
                                 type=kind,count=len(data),**props))
    return len(doc['accessors'])-1

def build(key, folder, tmp):
    row=entries[folder]
    assert row['license']=='CC-BY-4.0'
    entry=sources/folder/row['usd_entry']
    data,faces,colors=read_model(key,entry)
    data.tofile(tmp/'vertices')
    faces.tofile(tmp/'tri')
    subprocess.run(['node','--input-type=module','-e',simplify,str(tmp),str(limits[key]),str(data.shape[1])],cwd=repo,check=True)
    keep,indices=np.unique(np.fromfile(tmp/'out',dtype='I'),return_inverse=True)
    assert 0 < len(keep) < 65535
    xyz=data[keep,:3].copy()
    # Keep the wrap outside the opaque, tinted bottle proxy. The source
    # has a transparent glass material directly on top of the printed band.
    if key=='bottle':
        label = data[keep,4]<.13
        xyz[label,:]*=np.array([1.045,1,1.045])
    xyz=(xyz-xyz.min(0))/np.ptp(xyz,axis=0)
    xyz[:,[0,2]]-=.5
    # A gentle baked gradient holds the silhouettes together under the hall lights.
    rgb=np.power(colors[keep],2.2) * (.72+.28*xyz[:,1,None])
    if key=='bottle':
        rgb[~label]*=[.084,.59,.64]
    color=np.column_stack((rgb,np.ones(len(rgb))))
    attrs=dict(POSITION=attr(xyz,'VEC3',min=xyz.min(0).tolist(),max=xyz.max(0).tolist()),
               COLOR_0=attr(np.rint(color*255).astype('B'),'VEC4',normalized=True))
    pbr=dict(metallicFactor=0,roughnessFactor=.83)
    if key in textures:
        if folder in shared_maps:
            maps = shared_maps[folder]
            image = sources/'Textures'/maps[next(n for n in sorted(maps) if '_alb' in n.lower())]
        else:
            image=next(f for f in sorted((entry.parent/'Textures').iterdir()) if '_alb' in f.name.lower())
        size=textures[key]
        jpeg=subprocess.check_output(['ffmpeg','-loglevel','error','-threads','1','-i',str(image),'-vf',f'scale={size}:{size}:flags=lanczos','-pix_fmt','yuvj444p','-q:v','3','-frames:v','1','-f','image2pipe','-c:v','mjpeg','-'])
        attrs['TEXCOORD_0']=attr(data[keep,3:],'VEC2')
        pbr['baseColorTexture']=dict(index=len(doc['textures']))
        doc['textures'].append(dict(source=len(doc['images'])))
        doc['images'].append(dict(bufferView=view(jpeg),mimeType='image/jpeg'))
    n=len(doc['nodes'])
    doc['materials'].append(dict(pbrMetallicRoughness=pbr))
    doc['meshes'].append(dict(primitives=[dict(attributes=attrs,indices=attr(indices.astype('H'),'SCALAR'),material=n)]))
    doc['nodes'].append(dict(name=key,mesh=n,extras=dict(package=row['package_id'])))
    doc['scenes'][0]['nodes'].append(n)
    print(key, len(faces), '->', len(indices)//3, flush=True)

def chunk(tag,b):
    return struct.pack('<I',len(b))+tag+b

def save(path):
    doc['buffers']=[dict(byteLength=len(blob))]
    meta=json.dumps(doc,separators=(',',':')).encode()
    chunks=chunk(b'JSON',meta+b' '*(-len(meta)%4))+chunk(b'BIN\0',blob)
    path.write_bytes(b'glTF'+struct.pack('<II',2,len(chunks)+12)+chunks)

if __name__ == '__main__':
    with TemporaryDirectory(prefix='bopis-usd-') as work:
        for key,folder in models.items():
            build(key,folder,Path(work))
    save(lab/'scenery/operations.glb')
