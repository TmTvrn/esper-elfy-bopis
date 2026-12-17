import assert from 'node:assert/strict'
import test from 'node:test'
import { registerHooks } from 'node:module'
import { shaft } from '../floor/lift-shaft.js'
import { STEP } from '../floor/levels.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const { Scene,Box3,Vector3,Raycaster }=await import('three')
const { addLanternCar }=await import('../floor/lantern-car.js')
hooks.deregister()

test('the glazed gates roll into their pockets and clear both thresholds',()=>{
  const scene=new Scene(),update=addLanternCar(scene)
  const car=scene.getObjectByName('Luna lantern')
  const gates=car.children.filter(o=>o.isGroup)
  assert.equal(gates.length,2)
  const bounds=new Box3()
  for(const gate of gates){
    let previous=0
    for(let i=0;i<=100;i++){
      const t=i/100, upper=gate.position.z<0, height=upper?STEP:0
      update(height,upper?0:t,upper?t:0)
      scene.updateMatrixWorld(true)
      bounds.setFromObject(car,true)
      assert.ok(bounds.min.x>=shaft.left && bounds.max.x<=shaft.right)
      assert.ok(bounds.min.z>=shaft.front && bounds.max.z<=shaft.back)
      assert.ok(bounds.min.y>=height-.1 && bounds.max.y<=height+3.5)
      let edge=Infinity
      for(const m of gate.children){
        const p=m.geometry.attributes.position
        for(let j=0;j<p.count;j++)edge=Math.min(edge,Math.abs(p.getX(j)))
      }
      assert.ok(edge>=previous-1e-5)
      if(i===0)assert.ok(edge<.003)
      previous=edge
    }
    assert.ok(2*previous>=1.60)
  }
})

test('the wheel is visible through the shut gates at cart and adult eye height',()=>{
  const scene=new Scene(),update=addLanternCar(scene)
  update(STEP,0,0)
  scene.updateMatrixWorld(true)
  const opaque=[]
  scene.traverse(o=>{if(o.isMesh&&!o.material.transparent)opaque.push(o)})
  for(const height of [.95,1.65]){
    const from=new Vector3(shaft.x,STEP+height,shaft.z)
    const direction=new Vector3(0,6.42,20).sub(from).normalize()
    const ray=new Raycaster(from,direction)
    assert.equal(ray.intersectObjects(opaque,false).length,0)
  }
})
