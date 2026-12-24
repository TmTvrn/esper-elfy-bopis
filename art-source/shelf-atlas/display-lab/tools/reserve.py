"""Bake the rest of the NVIDIA register as bottom-centered, Y-up props in meters."""
from functools import lru_cache
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory
import numpy as np
from pxr import Usd, UsdGeom
import operations as op

@lru_cache(None)
def pixels(name):
    raw = subprocess.check_output(['ffmpeg','-v','error','-i',str(op.sources/'Textures'/name),
        '-vf','scale=64:64:flags=area','-frames:v','1','-pix_fmt','rgb24','-f','rawvideo','-'])
    return np.frombuffer(raw, np.uint8).reshape(64,64,3)

def material(prim):
    targets = prim.GetRelationship('material:binding').GetTargets()
    if not targets:
        return None
    mat = prim.GetStage().GetPrimAtPath(targets[0])
    if mat:
        for child in mat.GetChildren():
            asset = child.GetAttribute('inputs:file').Get()
            if asset and 'emi' not in Path(asset.path).name.lower():
                return Path(asset.path).name
    return None

def paint(mesh, faces, folder):
    prim = mesh.GetPrim()
    default = material(prim)
    maps = list(op.shared_maps[folder].values())
    fallback = next((x for x in maps if 'emi' not in x.lower()), None)
    colors = np.full((len(mesh.GetPointsAttr().Get()),3),[147,170,197],dtype='f')
    st = UsdGeom.PrimvarsAPI(prim).GetPrimvar('st')
    uv = np.asarray(st.ComputeFlattened()) if st else None
    if uv is None or uv.ndim != 2:
        uv = np.zeros((len(faces),2))
    elif st.GetInterpolation() in ('vertex','varying'):
        uv = uv[faces]
    counts = np.asarray(mesh.GetFaceVertexCountsAttr().Get())
    ids = np.zeros(len(counts),dtype=int)
    textures = [default or fallback]
    for child in prim.GetChildren():
        if child.IsA(UsdGeom.Subset) and child.GetAttribute('elementType').Get() == 'face':
            ids[np.asarray(child.GetAttribute('indices').Get(),dtype=int)] = len(textures)
            textures.append(material(child) or default or fallback)
    groups = np.repeat(ids,counts)
    for i,name in enumerate(textures):
        if not name:
            continue
        idx = np.flatnonzero(groups == i)
        u,v = uv[idx,:2].T
        tile = 1001 + np.floor(u).astype(int) + 10*np.floor(v).astype(int) if '<UDIM>' in name else np.full(len(idx),1001)
        for t in np.unique(tile):
            file = name.replace('<UDIM>',str(t))
            if not (op.sources/'Textures'/file).exists():
                file = name.replace('<UDIM>','1001')
            mask = tile == t
            colors[faces[idx[mask]]] = pixels(file)[((1-v[mask])%1*64).astype(int)%64,(u[mask]%1*64).astype(int)%64]
    return colors

def convert(folder,row,tmp):
    stage = Usd.Stage.Open(str(op.sources/folder/row['usd_entry']))
    cache = UsdGeom.XformCache()
    points, colors, triangles = [], [], []
    offset = 0
    for prim in Usd.PrimRange.Stage(stage,Usd.TraverseInstanceProxies()):
        if not prim.IsA(UsdGeom.Mesh):
            continue
        mesh = UsdGeom.Mesh(prim)
        transform = np.asarray(cache.GetLocalToWorldTransform(prim))
        xyz = np.asarray(mesh.GetPointsAttr().Get()) @ transform[:3,:3] + transform[3,:3]
        faces = np.asarray(mesh.GetFaceVertexIndicesAttr().Get())
        counts = np.asarray(mesh.GetFaceVertexCountsAttr().Get())
        start = np.cumsum(counts)-counts
        flip = (np.linalg.det(transform[:3,:3]) < 0) != (mesh.GetOrientationAttr().Get()=='leftHanded')
        for j in range(2,counts.max()):
            tri = faces[start[counts>j,None]+[0,j-1,j]] + offset
            triangles.append(tri[:,::-1] if flip else tri)
        points.append(xyz)
        colors.append(paint(mesh,faces,folder))
        offset += len(xyz)
    xyz = np.vstack(points)*UsdGeom.GetStageMetersPerUnit(stage)
    if UsdGeom.GetStageUpAxis(stage)=='Z':
        xyz = xyz[:,[0,2,1]]*[1,1,-1]
    xyz -= (xyz.max(0)+xyz.min(0))/2
    xyz[:,1] -= xyz[:,1].min()
    tri = np.vstack(triangles)
    goal = 700
    if re.search('forklift|rack_bulk|rack_composition|beverageStation|angle_bin|vending|shelf|shopFan',folder):
        goal = 5000
    elif re.search('chair|cart_|ladder|kiosk|desk|cabinet|cooler|counter|pallet|bucket|basket',folder,re.I):
        goal = 2100
    elif re.search('box_|marble|pen_|marker|pastel',folder):
        goal = 240
    xyz.astype('f').tofile(tmp/'vertices')
    tri.astype('I').tofile(tmp/'tri')
    subprocess.run(['node','--input-type=module','-e',op.simplify,str(tmp),str(goal),'3'],cwd=op.repo,check=True)
    keep,indices = np.unique(np.fromfile(tmp/'out',dtype='I'),return_inverse=True)
    assert 0 < len(keep) < 65535,folder
    pos = xyz[keep].astype('f')
    assert np.all(np.ptp(pos,axis=0) > .75*np.ptp(xyz,axis=0)),folder
    pos[:,1] -= pos[:,1].min()
    pos[:,[0,2]] -= (pos.min(0)+pos.max(0))[[0,2]]/2
    rgb = np.vstack(colors)[keep]/255
    rgb = np.clip(rgb*1.06 + [.035,.045,.065],0,1)**2.2
    rgb *= .72+.28*pos[:,1,None]/pos[:,1].max()
    attrs = dict(POSITION=op.attr(pos,'VEC3',min=pos.min(0).tolist(),max=pos.max(0).tolist()),
                 COLOR_0=op.attr(np.rint(np.column_stack((rgb,np.ones(len(rgb))))*255).astype('B'),'VEC4',normalized=True))
    n = len(op.doc['nodes'])
    op.doc['meshes'].append(dict(name=folder,primitives=[dict(attributes=attrs,indices=op.attr(indices.astype('H'),'SCALAR'),material=0)]))
    op.doc['nodes'].append(dict(name=folder,mesh=n,extras=dict(package=row['package_id'],area=row['area'])))
    op.doc['scenes'][0]['nodes'].append(n)
    print(folder,len(tri),len(indices)//3,flush=True)

if __name__=='__main__':
    for key in ('images','textures'):
        del op.doc[key]
    op.doc['materials'].append(dict(doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.83)))
    with TemporaryDirectory() as work:
        for folder,row in op.entries.items():
            if folder not in op.models.values():
                assert row['license']=='CC-BY-4.0'
                convert(folder,row,Path(work))
    assert len(op.doc['nodes'])==77
    op.save(op.lab/'scenery/reserve.glb')
