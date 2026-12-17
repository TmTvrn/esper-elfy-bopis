import assert from 'node:assert/strict'
import test from 'node:test'
import { registerHooks } from 'node:module'
import { rampPoint,run } from '../floor/curve.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const { Scene,Raycaster,Vector3 }=await import('three')
const { addPromenade }=await import('../floor/promenade.js')
hooks.deregister()

test('rendered promenade meets the walking surface through both bends',()=>{
  const scene=new Scene()
  addPromenade(scene,{put(){},ball(){}})
  assert.equal(scene.children.length,2)
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0),0,.05)
  // Look through the arrows for the deck itself. A visible gap to the curved
  // walk, or a ray that only hits the underside, is a failure.
  for(const i of [0,1])for(const u of [-.83,0,.83])for(let j=0;j<=100;j++){
    const {x,y,z}=rampPoint(i,run*(j+.5)/101,u)
    ray.ray.origin.set(x,y+.023,z)
    const hits=ray.intersectObject(scene.children[i])
    assert.ok(hits.some(hit=>Math.abs(hit.point.y-y)<.001),'miss at '+[i,u,j])
  }
})
