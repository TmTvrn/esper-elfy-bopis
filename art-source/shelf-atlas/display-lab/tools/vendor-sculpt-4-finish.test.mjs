import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {registerHooks} from 'node:module'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {batchMesh,checkMesh} from './batch-mesh.mjs'
import {approved,cabinetPair,vendorSculpts4} from '../floor/cabinet-casts.js'
import {buildFloor} from '../floor/plan.js'

const hook=registerHooks({resolve(id,ctx,next){
  if(id==='three')return {url:new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href,shortCircuit:true}
  return next(id,ctx)
}})
const {finishCast}=await import('../floor/cast-finish.js')
hook.deregister()

const hashes={
  maestro:'9156fbcd5e574f68',storm_imp:'9cf9106a2c495a4b',dome_mech:'5a1b99afd3936126',
  gem_grinner:'420d699da499736d',petal_piper:'ecf59a5cd7f9e0d3',chromadrift:'ee40a996c603d77e',
  rift_brute:'688293c77d21c395',jellykeep:'f71affb28d0ff9f9',tail_twins:'481b9ce842eefa34'
}
const read=path=>readFileSync(new URL(path,import.meta.url))

function load(id){
  const data=read('../studies/neon/'+vendorSculpts4[id])
  assert.equal(createHash('sha256').update(data).digest('hex').slice(0,16),hashes[id])
  const model=batchMesh(data,id)
  const geometry=new T.BufferGeometry().setIndex(model.indices)
  geometry.setAttribute('position',new T.Float32BufferAttribute(model.pos.flat(),3))
  geometry.setAttribute('normal',new T.Float32BufferAttribute(model.normals.flat(),3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(model.uv.flat(),2))
  return {model,geometry,material:new T.MeshStandardMaterial()}
}

test('the vendor4 comparison isolates the nine new inputs and leaves their original meshes available',()=>{
  assert.deepEqual(Object.keys(vendorSculpts4).sort(),Object.keys(hashes).sort())
  assert.deepEqual(cabinetPair('vendor4',false),vendorSculpts4)
  assert.deepEqual(cabinetPair('vendor4',false,['ice_maw']),{...vendorSculpts4,ice_maw:approved.ice_maw})
  assert.deepEqual(cabinetPair(null,false,['jellykeep']),{jellykeep:vendorSculpts4.jellykeep})
})

for(const [id,file] of Object.entries(vendorSculpts4))test(id+' uses its own source and preserves the texture coordinates',()=>{
  assert.equal(approved[id],file)
  const {model,geometry:g,material:m}=load(id)
  checkMesh(model)
  finishCast(id,file,g,m,'vendor4')
  assert.equal(m.vertexColors,false)
  assert.deepEqual(Array.from(g.attributes.position.array),model.pos.flat())
  assert.deepEqual(Array.from(g.index.array),model.indices)
  finishCast(id,file,g,m)
  assert.equal(m.vertexColors,true)
  assert.ok(g.attributes.color.array.every(v=>v>0&&Number.isFinite(v)))
  assert.deepEqual(Array.from(g.attributes.uv.array).slice(0,model.uv.length*2),model.uv.flat())
  assert.deepEqual(Array.from(g.index.array).slice(0,model.indices.length),model.indices)
  const posed=id==='tail_twins'||id==='jellykeep'
  const points=Array.from(g.attributes.position.array).slice(0,model.pos.length*3)
  if(posed)assert.notDeepEqual(points,model.pos.flat())
  else assert.deepEqual(points,model.pos.flat())
  if(id==='dome_mech'){
    assert.equal(g.index.count,4344*3)
    assert.ok(model.uv.every(([u])=>u>.006))
    for(let i=model.uv.length;i<g.attributes.uv.count;i++){
      const u=g.attributes.uv.getX(i),p=new T.Vector3().fromBufferAttribute(g.attributes.position,i)
      assert.ok(u>0&&u<.006)
      assert.ok(Math.abs(p.x+.021)<.18&&Math.abs(p.z)<.18&&p.y>.62&&p.y<.841)
    }
    const shader={fragmentShader:'#include <opaque_fragment>'}
    m.onBeforeCompile(shader)
    assert.match(shader.fragmentShader,/gl_FrontFacing/)
    assert.match(shader.fragmentShader,/discard/)
  }else assert.equal(g.index.count,model.indices.length)
})

// The hangers are narrower than the distance between two vertices of
// the fins. Test the actual surfaces under their lower rims as well as the
// vertex clearances in batch-casts.
test('both hanging Chromadrift editions meet the rail without a wire piercing the hull',async t=>{
  const data=read('../scenery/collectibles.glb')
  const {scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
  const {geometry}=load('chromadrift')
  const {accents,decorate}=buildFloor()
  const p=accents.find(item=>item.model==='chromadrift'&&item.size>1)
  const wires=[]
  decorate({put(type,x,y,z,w,h,d){
    if(type==='rod'&&w===.017&&d===w&&Math.hypot(x-p.x,z-p.z)<.4)wires.push({x,y:y-h/2,z,r:w/2})
  },box(){},ball(){},label(){}})
  assert.equal(wires.length,2)
  for(const g of [geometry,scene.getObjectByName('chromadrift').geometry]){
    const mesh=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}))
    mesh.position.set(p.x,p.y,p.z)
    mesh.rotation.y=p.ry
    mesh.scale.setScalar(p.size)
    mesh.updateMatrixWorld()
    for(const {x,y,z,r} of wires){
      let gap=Infinity
      for(let i=0;i<24;i++){
        const a=i*Math.PI/12
        const ray=new T.Raycaster(new T.Vector3(x+r*Math.cos(a),y+1,z+r*Math.sin(a)),new T.Vector3(0,-1,0))
        const hit=ray.intersectObject(mesh,false)[0]
        if(hit)gap=Math.min(gap,hit.distance-1)
      }
      t.diagnostic('Hanger clearance '+(gap*1000).toFixed(2)+' mm')
      assert.ok(gap>=0&&gap<.005)
    }
  }
})
