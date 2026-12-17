import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { scanTarget } from '../../../../game/src/game/stations.js'
import { buildFloor,job } from '../floor/plan.js'
import { cartEye } from '../floor/shot-framing.js'
import { goal,stops } from '../floor/pickup-route.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Raycaster,Scene,Triangle,Vector3}=await import('three')
const {counterDispatch}=await import('../floor/counter-porters.js')
const {createTumbo}=await import('../../../../game/src/render/tumbo.js')
hooks.deregister()

const {world}=buildFloor(),station=world.solids.find(s=>s.area==='Pick up')
const desks=[job.stations.bay,job.stations.wrongBay]
const scene=new Scene(),tick=counterDispatch(scene,job)

test('both desks stay over the existing counter and leave the whole handoff clear',()=>{
  const tumbo=createTumbo()
  const berth=new Box3()
  tumbo.object.position.set(0,job.counterHeight,job.stations.bay.z-.47)
  for(let i=0;i<=40;i++){
    tumbo.pose(i/10)
    berth.expandByObject(tumbo.object,true)
  }
  berth.expandByVector(new Vector3(.023,0,.006))
  const triangle=new Triangle()
  let draws=0,triangles=0
  scene.traverse(o=>{
    if(!o.isMesh)return
    draws++
    triangles+=o.geometry.index.count/3
  })
  assert.ok(draws<=10&&triangles<9000)
  for(let i=0;i<=56;i++){
    tick(i/10)
    scene.updateMatrixWorld()
    for(const {x,label} of desks){
      const group=scene.getObjectByName('Dispatch • '+label)
      const {min,max}=new Box3().setFromObject(group,true)
      assert.ok(min.x>=station.minX&&max.x<=station.maxX)
      assert.ok(min.z>=station.minZ&&max.z<=station.maxZ)
      assert.ok(min.y>=0&&max.y<2.82,'Canopy clearance')
      const dock=berth.clone().translate(new Vector3(x,0,0))
      for(const mesh of group.children){
        if(!dock.intersectsBox(new Box3().setFromObject(mesh,true)))continue
        // The stationary parcel tray and the opposite inkwell share a
        // batch, so a bounding box alone would close the central hatch.
        const {index,attributes:{position}}=mesh.geometry
        const point=(v,k)=>v.fromBufferAttribute(position,index.getX(k)).applyMatrix4(mesh.matrixWorld)
        for(let j=0;j<index.count;j+=3){
          point(triangle.a,j)
          point(triangle.b,j+1)
          point(triangle.c,j+2)
          assert.ok(!dock.intersectsTriangle(triangle),label+' dock intruded at '+i+' by '+mesh.name)
        }
      }
    }
  }
})

test('the chamber compresses under the rising slip, then the receiver retracts',()=>{
  for(const [i,desk] of scene.children.entries()){
    const horn=desk.getObjectByName('Quire'),fold=desk.getObjectByName('Bellows')
    const tube=desk.getObjectByName('Receiver'),slip=desk.getObjectByName('Slip')
    const sample=t=>{
      tick(t+(i?5.6-2.62:0))
      assert.ok(Math.abs(horn.position.y-fold.position.y-.3*fold.scale.y)<1e-6)
      assert.equal(slip.position.x,tube.position.x)
      assert.equal(slip.position.z,tube.position.z)
      return [horn.position.y,tube.position.y,slip.position.y,slip.visible]
    }
    const rest=sample(0),high=sample(1.5),launch=sample(1.88),sent=sample(2.13)
    assert.ok(high[0]>rest[0]&&launch[0]<rest[0])
    assert.ok(launch[1]<rest[1]&&launch[2]>high[2]&&launch[3])
    assert.ok(sent[2]>sent[1]&&!sent[3])
    assert.deepEqual(sample(4.71),rest,'ready for another receipt')
  }
})

test('the indoor and curbside targets and overhead numbers stay visible from both heights',()=>{
  for(const id of ['bay','wrongBay']){
    const {x}=job.stations[id]
    assert.equal(scanTarget({x,z:1.94,yaw:0},world.solids,job.stations),id)
    assert.equal(scanTarget(goal(id),world.solids,stops),id)
    for(const y of [cartEye,1.62]){
      const inside=new Vector3(-8,y,5.6),curb=new Vector3(x,y,-2.37)
      const clear=(eye,end)=>{
        const d=end.clone().sub(eye)
        return !new Raycaster(eye,d.clone().normalize(),0,d.length()).intersectObject(scene).length
      }
      for(let i=0;i<28;i++){
        tick(i*.2)
        scene.updateMatrixWorld()
        for(const u of [-.31,0,.31]){
          assert.ok(clear(inside,new Vector3(x+u,2.73,-3.284)),id+' curb number')
          assert.ok(clear(inside,new Vector3(x+u,2.75,job.stations[id].z+job.pickupSignZ)),id+' pickup sign')
          assert.ok(clear(curb,new Vector3(x+u,1.62,1)),id+' handoff')
        }
      }
    }
  }
})
