import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'
import { buildFloor } from '../floor/plan.js'
import { walls } from '../floor/walls.js'

// Mirror the display lab's browser import map just while loading the renderer.
const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hook=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const { Scene }=await import('three')
const { addRotors }=await import('../floor/rotors.js')
hook.deregister()

test('each working demo uses one tracked draw at a fixed axle',()=>{
  const {accents,world}=buildFloor(), scene=new Scene(), tracked=[]
  const spin=addRotors(scene,accents,m=>tracked.push({mesh:m,bounds:m.geometry.boundingBox.clone()}))
  const rotors=accents.filter(p=>p.rotor)
  assert.deepEqual(rotors.map(p=>p.rotor).sort(),['lens','orrery','paddle','paddle','paddle','paddle'])
  assert.equal(tracked.length,rotors.length)
  assert.equal(scene.children.length,rotors.length)
  for(const [i,{rotor,x,y,z,ry,radius,speed}] of rotors.entries()){
    const {mesh,bounds}=tracked[i], key=rotor==='lens'?'prism':'splash'
    assert.equal(scene.children[i],mesh)
    const name=rotor==='orrery'?'Puzzle Palace':radius<.25?'Plush Theater':walls.find(w=>w.key===key).name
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
