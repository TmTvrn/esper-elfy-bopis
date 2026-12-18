import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {registerHooks} from 'node:module'
import {buildFloor} from '../floor/plan.js'
import {tour} from '../floor/tour.js'
import {packs} from '../floor/cast-packs.js'
import {rearShelf} from '../floor/rear-shelves.js'
import {buildWindow} from '../floor/show-windows.js'
import {cartEye} from '../floor/shot-framing.js'
import {inspectionTarget,nearestExhibit} from '../floor/inspect.js'
import {casting} from './casting.mjs'

const three=new URL('../../../../game/node_modules/three/',import.meta.url)
const hook=registerHooks({resolve(id,ctx,next){
  if(id==='three')return {url:new URL('build/three.module.js',three).href,shortCircuit:true}
  return next(id,ctx)
}})
const T=await import('three')
const {GLTFLoader}=await import(new URL('examples/jsm/loaders/GLTFLoader.js',three))
const {createAim}=await import('../floor/figure-aim.js')
hook.deregister()

const {bays,extras,accents}=buildFloor()
const roster=casting(),aim=createAim(extras)
const stock=[
  // Display, boxed figure, matching preview, pickable copies, print count
  ['runway','tundra_belle','front46',2,4],
  // Soft Courses occupies the four repeated facings between the originals.
  ['guild','plumb_deepwell','front28',1,2],
  ['vaultgame','midas_jinn_3d','front44',1,14],
  ['front7','loungelev','front7',2,0],
  ['front27','silt_mender','front27',2,0]
]
const shapes={
  box:new T.BoxGeometry(),rod:new T.CylinderGeometry(.5,.5,1,12),
  bead:new T.SphereGeometry(.5,12,8),bulb:new T.SphereGeometry(.5,8,5),
  spire:new T.CylinderGeometry(.04,.5,1,12),gem:new T.OctahedronGeometry(.5)
}
// Draw the stock fixtures with the same world transforms as the floor.
// Include the neighboring toys in the ray test, even for a paired sample.
function inspect([key,id,preview,copies,prints]){
  const stop=tour.find(t=>t.key===key)
  const shelf=extras.find(f=>f.title===stop.name&&f.level===stop.level)
  const bay=bays.find(b=>b.id===shelf.id)
  const details=[],parts=[]
  const fixture=()=>({fixture:{},face(){},label(){}})
  const build=key.startsWith('front')?buildWindow:rearShelf
  build({details,accents:[],fixture,source:()=>({})},bay)
  for(const draw of details)draw({put(type,x,y,z,w,h,d,tint,rx,ry,rz){
    const mesh=new T.Mesh(shapes[type])
    mesh.position.set(x,y,z)
    mesh.scale.set(w,h,d)
    mesh.rotation.set(rx,ry,rz,'YXZ')
    mesh.updateMatrixWorld()
    parts.push(mesh)
  }})
  const items=accents.filter(a=>a.model&&a.display===[shelf.level,shelf.x,shelf.z].join('/'))
  const pack=items.filter(a=>a.model===id).sort((a,b)=>a.size-b.size)[0]
  return {key,id,preview,copies,prints,items,stop,shelf,pack,parts,window:[]}
}
const shelves=stock.map(inspect)
const items=shelves.flatMap(s=>s.items)
const loader=new GLTFLoader(),material=new T.MeshBasicMaterial()
for(const pack of packs){
  const b=await readFile(new URL('../scenery/'+pack+'.glb',import.meta.url))
  const {scene}=await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
  for(const {userData:{model},geometry} of scene.children){
    const copies=items.filter(a=>a.model===model)
    if(!copies.length)continue
    const mesh=new T.InstancedMesh(geometry,material,copies.length)
    for(const [i,p] of copies.entries()){
      const m=new T.Matrix4().makeRotationY(p.ry).scale(new T.Vector3().setScalar(p.size))
      mesh.setMatrixAt(i,m.setPosition(p.x,p.y,p.z))
    }
    aim.register(mesh,model,copies)
    for(const s of shelves)if(s.items.some(a=>a.model===model))s.parts.push(mesh)
    for(const s of shelves)if(s.id===model){
      const pose=new T.Matrix4()
      mesh.getMatrixAt(copies.indexOf(s.pack),pose)
      const p=geometry.attributes.position
      for(let i=0;i<p.count;i++)s.window.push(new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(pose))
    }
  }
}

test('five window toys keep their previews, matching named stock and original printed fronts',()=>{
  for(const {key,id,preview,copies,prints,shelf,pack,parts,stop} of shelves){
    const {name,sites}=roster.find(r=>r.id===id)
    assert.equal(sites.find(s=>s.key===key)?.pickable,copies,id)
    assert.ok(sites.some(s=>s.key===preview&&s.pickable>0),id)
    const fronts=shelf.prims.filter(p=>p.source).map(p=>p.source)
    assert.equal(fronts.length,prints,key)
    if(key==='guild')assert.deepEqual(fronts,['007-01','007-02'])
    const label=shelf.prims.find(p=>p.text===name.toUpperCase())
    assert.ok(label,name)
    const world=new T.Matrix4().makeRotationY(shelf.ry).setPosition(shelf.x,shelf.y,shelf.z)
    const local=new T.Vector3(pack.x,pack.y,pack.z).applyMatrix4(world.clone().invert())
    const c=Math.cos(label.ry),s=Math.sin(label.ry)
    const offset=(local.x-label.x)*c-(local.z-label.z)*s
    assert.ok(local.y>label.y&&Math.abs(offset)<.01&&local.z<label.z,name)
    for(const eye of [cartEye,1.65]){
      const from=new T.Vector3(stop.x,stop.y+eye,stop.z)
      for(const f of [-.4,0,.4]){
        const to=new T.Vector3(label.x+f*label.w*c,label.y+label.h/2,label.z-f*label.w*s).applyMatrix4(world)
        const ray=new T.Raycaster(from,to.clone().sub(from).normalize(),0,from.distanceTo(to)-.002)
        const block=ray.intersectObjects(parts,false)[0]
        if(block)assert.fail(name+' at '+eye+' m obscured by '+block.object.position.toArray())
      }
    }
  }
})

test('boxed miniatures stand on their inserts and clear the carton sides and lids',()=>{
  const v=new T.Vector3()
  for(const {id,pack,parts,window} of shelves){
    const feet=window.filter(p=>Math.abs(p.y-pack.y)<.0001)
    assert.ok(feet.length,id)
    let supported=false
    const bounds=new T.Box3().setFromPoints(window)
    for(const p of parts){
      const box=p.geometry===shapes.box
      if(!box&&p.geometry!==shapes.rod)continue
      const inv=p.matrixWorld.clone().invert()
      if(!p.rotation.x&&!p.rotation.z&&Math.abs(p.position.y+p.scale.y/2-pack.y)<.001){
        if(feet.every(point=>{
          const {x,z}=v.copy(point).applyMatrix4(inv)
          return box?Math.max(Math.abs(x),Math.abs(z))<.501:Math.hypot(x,z)<.501
        }))supported=true
      }
      if(!box||!bounds.intersectsBox(new T.Box3().setFromObject(p)))continue
      assert.ok(!window.some(point=>{
        const {x,y,z}=v.copy(point).applyMatrix4(inv)
        return Math.max(Math.abs(x),Math.abs(y),Math.abs(z))<.499
      }),id+' clips carton at '+p.position.toArray())
    }
    assert.ok(supported,id)
  }
})

test('each individual sample and boxed copy is directly selectable at both heights',()=>{
  const displays=[...bays,...extras]
  for(const {key,items,stop} of shelves)for(const eye of [cartEye,1.65])for(const p of items){
    const pose=aim.focus(stop,p.model,eye,(view,h)=>h.placement===p&&
      nearestExhibit(inspectionTarget(displays,view,eye,true),h)===h)
    assert.ok(pose,[key,p.model,p.size,eye].join(' '))
  }
})
