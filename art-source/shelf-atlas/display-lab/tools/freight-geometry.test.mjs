import assert from 'node:assert/strict'
import test from 'node:test'
import { registerHooks } from 'node:module'
import { buildFloor } from '../floor/plan.js'
import { freightShaft } from '../floor/freight.js'
import { STEP } from '../floor/curve.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const { Scene,Box3,Vector3,Raycaster }=await import('three')
const { addFreightCar }=await import('../floor/freight-car.js')
hooks.deregister()

const {x,z,name}=freightShaft
const floors=[0,STEP,2*STEP]

test('freight openings and standing space match on all three floors',()=>{
  const {world}=buildFloor()
  for(const y of floors){
    const obstacles=world.solids.filter(s=>s.minY<y+2.59 && s.maxY>y+.05)
    function clear(w,front,rear){
      for(const s of obstacles){
        if(s.maxX>x-w+1e-6&&s.minX<x+w-1e-6&&s.minZ<rear&&s.maxZ>front)
          assert.fail(s.area+' blocks freight lift at '+y)
      }
    }
    clear(1.2,42,42.8)
    clear(1.55,z-1.4,z+1.4)
    const walls=obstacles.filter(s=>s.area===name)
    assert.equal(walls.length,5)
    for(const u of [x-1.21,x+1.21])
      assert.ok(walls.some(s=>s.minX<u && s.maxX>u && s.minZ<=42.6 && s.maxZ>=42.8))
  }
})

test('telescoping gates open only at the car and seal the cabin in transit',()=>{
  const scene=new Scene(),update=addFreightCar(scene)
  const car=scene.getObjectByName('Scarab freight car')
  const bounds=new Box3()
  const ray=new Raycaster()
  function blocked(objects,u,y,inside){
    ray.set(new Vector3(x+u,y,inside?43:42.4),new Vector3(0,0,inside?-1:1))
    ray.far=.58
    return ray.intersectObjects(objects,true).length>0
  }
  for(const deck of floors)for(const open of [0,.25,.5,.75,1]){
    update(deck,open)
    scene.updateMatrixWorld(true)
    bounds.setFromObject(car,true)
    assert.ok(bounds.min.x>=x-1.75 && bounds.max.x<=x+1.75)
    assert.ok(bounds.min.z>=42.6 && bounds.max.z<=45.8)
    for(const floor of floors)for(const u of [-1.195,0,1.195])for(const h of [.1,.8,1.5,2.2,2.58]){
      const closed=floor!==deck || h>2.6*open
      assert.equal(blocked(scene.children,u,floor+h,false),closed,'landing '+[deck,open,u,floor,h])
      if(floor===deck)assert.equal(blocked([car],u,floor+h,true),closed,'car '+[open,u,h])
    }
  }
  update(STEP/2,0)
  scene.updateMatrixWorld(true)
  for(const y of floors)assert.ok(blocked(scene.children,0,y+1.6,false))
  assert.ok(blocked([car],0,STEP/2+1.6,true))
})
