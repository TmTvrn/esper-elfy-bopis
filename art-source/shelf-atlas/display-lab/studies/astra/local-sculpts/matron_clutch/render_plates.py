"""Render newly authored local cabinet GLBs with Blender in background mode.
Usage: blender -b -t 5 -P render_plates.py -- path/to/id.glb output_dir [pixels] [yaw,...]
"""
from math import pi, cos, sin, radians
from pathlib import Path
import sys
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

args=sys.argv[sys.argv.index('--')+1:]
source=Path(args[0]).resolve()
out=Path(args[1]).resolve()
size=int(args[2]) if len(args)>2 else 640
views=[int(n) for n in (args[3] if len(args)>3 else '0,36,90,-154').split(',')]
out.mkdir(exist_ok=True,parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=10 if size>500 else 5
scene.cycles.use_denoising=True
scene.render.resolution_x=size
scene.render.resolution_y=size
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGB'
scene.render.image_settings.compression=54
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.render.film_transparent=False
world=bpy.data.worlds.new('Stone')
world.use_nodes=True
world.node_tree.nodes['Background'].inputs[0].default_value=(.52,.56,.73,1)
world.node_tree.nodes['Background'].inputs[1].default_value=.52
scene.world=world
bpy.ops.import_scene.gltf(filepath=str(source),merge_vertices=False,import_pack_images=True)
model=next(ob for ob in scene.objects if ob.type=='MESH')
# The sheet shows the actual exported material. Check touching shells during import
# so small disconnected pieces (e.g., a pupil detached behind the meniscus) are visible.
points=[model.matrix_world@v.co for v in model.data.vertices]
faces=[tuple(p.vertices) for p in model.data.polygons]
def inspect():
    import collections
    lookup={}
    keys=[lookup.setdefault(tuple(p),i) for i,p in enumerate(points)]
    tree=BVHTree.FromPolygons(points,faces,all_triangles=True)
    welded=[tuple(keys[j] for j in f) for f in faces]
    adj=collections.defaultdict(set)
    for j,f in enumerate(welded):
        for v in f:
            adj[v].add(j)
    owner={}
    shells=[]
    for i in range(len(faces)):
        if i in owner:
            continue
        stack=[i]
        shell=[]
        while stack:
            j=stack.pop()
            if j in owner:
                continue
            owner[j]=len(shells)
            shell.append(j)
            for k in welded[j]:
                stack.extend(adj[k]-owner.keys())
        shells.append(shell)
    connectivity=collections.defaultdict(set)
    selfs=set()
    for i,j in tree.overlap(tree):
        a,b=owner[i],owner[j]
        if a!=b:
            connectivity[a].add(b)
            connectivity[b].add(a)
        elif i<j and not set(welded[i])&set(welded[j]):
            selfs.add(a)
    visit=set()
    groups=[]
    for i in range(len(shells)):
        if i in visit:
            continue
        stack=[i]
        group=[]
        while stack:
            j=stack.pop()
            if j in visit:
                continue
            visit.add(j)
            group.append(j)
            stack.extend(connectivity[j]-visit)
        groups.append(group)
    groups.sort(key=len,reverse=True)
    print('PLATE',source.stem,'shells',len(shells),'separate',groups[1:],'self-overlap candidates',sorted(selfs),flush=True)
    for g in groups[1:][:30]:
        ps=[points[c] for j in shells[g[0]] for c in faces[j]]
        p=sum(ps,Vector())/len(ps)
        print('PIECE',g[0],*[round(k,4) for k in p])
inspect()
if not size:
    sys.exit(0)
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.002))
floor=bpy.context.object
stone=bpy.data.materials.new('Dusk')
stone.use_nodes=True
stone.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.17,.185,.235,1)
stone.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.88
floor.data.materials.append(stone)
target=Vector((0,0,max(v.z for v in points)*.5))
def area(name,location,color,power,width,height=None):
    light=bpy.data.lights.new(name,'AREA')
    light.energy=power
    light.color=color
    light.shape='RECTANGLE' if height else 'DISK'
    light.size=width
    if height:
        light.size_y=height
    ob=bpy.data.objects.new(name,light)
    scene.collection.objects.link(ob)
    ob.location=location
    ob.rotation_euler=(target-ob.location).to_track_quat('-Z','Y').to_euler()
    return ob
area('Paper lantern',(-1.8,-2.4,3.1),(1,.885,.78),167,2.3)
area('Ceiling strip',(2.5,-1.1,1.65),(.74,.80,1.),97,1,2)
area('Back edge',(.7,2.4,2.8),(1,.72,.47),201,1.6)
area('Reflected window',(-1.8,.45,1.4),(.66,.79,1),52,.47,1.9)
area('Eye light',(-.02,-2.1,1.02),(1,.94,.88),17,.45,.88)
camera=bpy.data.cameras.new('Shelf')
camera.type='ORTHO'
camera.ortho_scale=1.189
ob=bpy.data.objects.new('Shelf',camera)
scene.collection.objects.link(ob)
scene.camera=ob
for degrees in views:
    yaw=radians(degrees)
    pitch=radians(10 if not degrees else 8)
    ob.location=target+Vector((sin(yaw)*cos(pitch),-cos(yaw)*cos(pitch),sin(pitch)))*3.2
    ob.rotation_euler=(target-ob.location).to_track_quat('-Z','Y').to_euler()
    scene.render.filepath=str(out/(str(degrees)+'.png'))
    bpy.ops.render.render(write_still=True)
