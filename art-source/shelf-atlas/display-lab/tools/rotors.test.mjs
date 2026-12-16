import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'
import { buildFloor } from '../floor/plan.js'
import { loopPose } from '../floor/clockwork.js'

// Mirror the display lab's browser import map just while loading the renderer.
const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hook=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const { Scene, Object3D, Vector3 }=await import('three')
const { addRotors }=await import('../floor/rotors.js')
hook.deregister()

test('each working demo uses one tracked draw at a fixed axle',()=>{
  const {accents,world,extras,bays}=buildFloor(), scene=new Scene(), tracked=[]
  const spin=addRotors(scene,accents,m=>tracked.push({mesh:m,bounds:m.geometry.boundingBox.clone()}))
  const rotors=accents.filter(p=>p.rotor)
  assert.deepEqual(rotors.map(p=>p.rotor).sort(),['lens','orrery','paddle','paddle','paddle','paddle','paddle'])
  assert.equal(tracked.length,rotors.length)
  assert.equal(scene.children.length,rotors.length)
  for(const [i,{rotor,x,y,z,ry,radius,speed}] of rotors.entries()){
    const {mesh,bounds}=tracked[i]
    assert.equal(scene.children[i],mesh)
    const stand=extras.find(b=>rotors[i].display===b.level+'/'+b.x+'/'+b.z)
    const name=world.solids.some(b=>b.area===stand.title)?stand.title:bays.find(b=>b.id===stand.id).title
    assert.ok(world.solids.some(b=>b.area===name && b.minX<=x && x<=b.maxX &&
      b.minY<=y && y<=b.maxY && b.minZ<=z && z<=b.maxZ),name)
    assert.ok(mesh.isMesh && mesh.material.isMaterial && !mesh.children.length)
    assert.ok(radius>0 && Number.isFinite(speed) && speed!==0)
    assert.deepEqual(mesh.scale.toArray(),[radius,radius,radius])
    assert.ok(mesh.rotation.z===0)
    assert.deepEqual(mesh.position.toArray(),[x,y,z])
    for(const time of [1.25,4,4,0]){
      spin(time)
      assert.deepEqual(mesh.position.toArray(),[x,y,z])
      assert.ok(mesh.rotation.x===0 && mesh.rotation.y===ry && mesh.rotation.z===time*speed)
    }
    // Every vertex sweeps a circle about local Z. Check its full extrema
    // against the box captured at rest, including angles between frames.
    const {min,max}=bounds
    const limit=Math.min(-min.x,-min.y,max.x,max.y)
    const p=mesh.geometry.attributes.position
    assert.ok(p.count>0)
    for(let j=0;j<p.count;j++){
      assert.ok(Math.hypot(p.getX(j),p.getY(j))<=limit && min.z<=p.getZ(j) && p.getZ(j)<=max.z,name)
    }
  }
})

test('the looping locomotive runs on its wheels through the whole circuit',()=>{
  const engine=buildFloor().accents.find(a=>a.motion&&a.model==='ouroboros_engine_3d')
  assert.ok(engine)
  const {x,y,z,ry,motion:{radius,speed}}=engine
  const centre=new Vector3(x,y,z),mesh=new Object3D()
  for(const yaw of [0,ry,Math.PI/2,-Math.PI/2]){
    for(let i=0;i<=64;i++){
      const a=Math.PI*i/32
      loopPose(mesh,{...engine,ry:yaw},a/speed)
      const spoke=centre.clone().sub(mesh.position)
      assert.ok(Math.abs(spoke.length()-radius)<1e-6)
      assert.ok(spoke.normalize().dot(new Vector3(0,1,0).applyQuaternion(mesh.quaternion))>.999999)
      assert.ok(Math.abs(spoke.dot(new Vector3(1,0,0).applyQuaternion(mesh.quaternion)))<1e-6)
    }
  }
})
