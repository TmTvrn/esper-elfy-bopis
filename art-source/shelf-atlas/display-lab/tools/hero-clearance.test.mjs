import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { registerHooks } from 'node:module'
import { buildFloor } from '../floor/plan.js'
import { gallery } from '../floor/cabinet-casts.js'
import { packs } from '../floor/cast-packs.js'
import { tour } from '../floor/tour.js'

const three=new URL('../../../../game/node_modules/three/',import.meta.url)
const hook=registerHooks({resolve(id,ctx,next){
  if(id==='three')return {url:new URL('build/three.module.js',three).href,shortCircuit:true}
  return next(id,ctx)
}})
const T=await import('three')
const {GLTFLoader}=await import(new URL('examples/jsm/loaders/GLTFLoader.js',three))
const {shardling}=await import('../floor/shardling.js')
hook.deregister()

// Keep the real silhouettes, including the thin raised fingers and the
// gatehouse door. Texture decoding is unnecessary for mesh contacts.
const loader=new GLTFLoader().register(()=>({name:'geometryOnly',loadTexture:async()=>null}))
async function load(path){
  const b=await readFile(new URL('../'+path,import.meta.url))
  return (await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')).scene
}
const models=new Map([['shardling',shardling().geometry]])
for(const pack of packs){
  const scene=await load('scenery/'+pack+'.glb')
  for(const m of scene.children)if(!m.userData.glass)models.set(m.userData.model,m.geometry)
}
const {accents,extras,poses,decorate}=buildFloor()
function sample(key,id,geometry=models.get(id)){
  const stop=tour.find(t=>t.key===key)
  const f=extras.find(b=>b.title===stop.name&&b.level===stop.level)
  const copies=accents.filter(a=>a.model===id&&a.display===[f.level,f.x,f.z].join('/'))
  const p=copies.sort((a,b)=>b.size-a.size)[0]
  const matrix=new T.Matrix4().makeRotationY(p.ry).scale(new T.Vector3().setScalar(p.size)).setPosition(p.x,p.y,p.z)
  const pos=geometry.attributes.position
  const points=Array.from({length:pos.count},(_,i)=>new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(matrix))
  return {geometry,points,box:new T.Box3().setFromPoints(points)}
}

// Snow and foliage are faceted. The smooth enclosing sphere can report
// false positives at the tips of the icicles and along the snow line.
function planes(shape){
  const pos=shape.attributes.position,idx=shape.index.array
  const vertex=i=>new T.Vector3().fromBufferAttribute(pos,idx[i])
  const result=[]
  for(let i=0;i<idx.length;i+=3){
    result.push(new T.Plane().setFromCoplanarPoints(vertex(i),vertex(i+1),vertex(i+2)))
  }
  return result
}
const facets={
  bead:planes(new T.SphereGeometry(.5,12,8)),
  bulb:planes(new T.SphereGeometry(.5,8,5))
}
function checkClearance(specimens){
  const cases=specimens.map(([key,id,geometry])=>({id,...sample(key,id,geometry)}))
  const unit=new T.Box3(new T.Vector3(-.5,-.5,-.5),new T.Vector3(.5,.5,.5))
  const point=new T.Vector3()
  function put(type,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
    if(!['box','rod','bead','bulb','spire','gem'].includes(type))return
    const center=new T.Vector3(x,y,z)
    for(const {id,points,box} of cases){
      if(box.distanceToPoint(center)>Math.hypot(w,h,d)/2)continue
      const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
      m.scale(new T.Vector3(w,h,d)).setPosition(center)
      if(!unit.clone().applyMatrix4(m).intersectsBox(box))continue
      m.invert()
      // A tangent base may rest on its shelf.
      for(const p of points){
        const {x:u,y:v,z:t}=point.copy(p).applyMatrix4(m)
        if(Math.max(Math.abs(u),Math.abs(v),Math.abs(t))>=.49999)continue
        if(type==='rod'&&u*u+t*t>=.25)continue
        if(type==='spire'&&u*u+t*t>=(.5-.46*(v+.5))**2)continue
        if(type==='gem'&&Math.abs(u)+Math.abs(v)+Math.abs(t)>=.5)continue
        // Only the soles may sink into the wet slime on the press.
        if(id==='mudmaw'&&type==='bead'&&color==='#bafa15'&&p.y-box.min.y<.011)continue
        if(facets[type]?.some(plane=>plane.distanceToPoint(point)>=-1e-6))continue
        assert.fail(id+' inside '+type+' at '+[x,y,z])
      }
    }
  }
  decorate({put,box:(...a)=>put('box',...a),ball:(x,y,z,r,c)=>put('bulb',x,y,z,r,r,r,c),label(){}})
}

test('tree trunks, the crystal recess, the vault and the castle backboard clear their feature figures',()=>{
  checkClearance([
    ['thimble','mountain_pell'],['thimble','amber_spile'],['geode','shardling'],
    ['puzzle','maw_chest'],['rampart','bastion_wall_3d']
  ])
})

test('ice, the pearl chest, the hoist and the bottling line clear the cast',()=>{
  checkClearance([
    ['frost','thunderbud'],['abyss','aegis_maru'],['divers','anchor_annie_ball_3d'],
    ['goo','mudmaw'],['goo','bubblepox'],['goo','tar_glutton'],['dollhouse','sidelong']
  ])
})

test('the rose mirror accommodates both editions of Thornwail',async()=>{
  const study=await load('studies/neon/'+gallery.thornwail)
  const mesh=study.getObjectByName('thornwail')
  checkClearance([['dollhouse','thornwail'],['dollhouse','thornwail',mesh.geometry]])
})

test('Lustre Wane and its moon sit clear of the real Cozy Construct doorway',async()=>{
  const {geometry,points,box}=sample('island-drums','lustre_wane')
  const castle=await load('scenery/drums.glb'),p=poses.find(v=>v.name==='drums')
  const bounds=new T.Box3().setFromObject(castle)
  const scale=p.size/Math.max(...bounds.getSize(new T.Vector3()).toArray())
  castle.scale.setScalar(scale)
  castle.position.set(p.x,p.y-bounds.min.y*scale,p.z)
  castle.rotation.y=p.ry
  castle.updateMatrixWorld()
  // Keep only the faces near the door. Check both sets of edges so a
  // narrow fold can’t pass through a broad triangle undetected.
  function faces(geo,pts){
    const indices=geo.index?.array??pts.map((_,i)=>i)
    const result=[]
    for(let i=0;i<indices.length;i+=3){
      const tri=new T.Triangle(pts[indices[i]],pts[indices[i+1]],pts[indices[i+2]])
      const bounds=new T.Box3().setFromPoints([tri.a,tri.b,tri.c])
      if(bounds.intersectsBox(box))result.push({tri,bounds})
    }
    return result
  }
  const gate=[]
  castle.traverse(m=>{
    if(!m.isMesh)return
    const pos=m.geometry.attributes.position
    const pts=Array.from({length:pos.count},(_,i)=>new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld))
    gate.push(...faces(m.geometry,pts))
  })
  const ray=new T.Ray(),point=new T.Vector3()
  function crosses(tri,face){
    for(const [a,b] of [[tri.a,tri.b],[tri.b,tri.c],[tri.c,tri.a]]){
      ray.origin.copy(a)
      ray.direction.subVectors(b,a).normalize()
      if(ray.intersectTriangle(face.a,face.b,face.c,false,point)&&a.distanceToSquared(point)<=a.distanceToSquared(b))return true
    }
    return false
  }
  for(const a of faces(geometry,points))for(const b of gate)if(a.bounds.intersectsBox(b.bounds)){
    assert.ok(!crosses(a.tri,b.tri)&&!crosses(b.tri,a.tri),'door cuts through the gatekeeper')
  }
  assert.ok(box.max.y-box.min.y>.39,'keep the gatekeeper visible')
})
