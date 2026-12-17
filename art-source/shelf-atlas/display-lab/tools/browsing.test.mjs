import assert from 'node:assert/strict'
import test from 'node:test'
import {registerHooks} from 'node:module'
import {approach} from '../../../../game/src/game/stations.js'
import {PLAYER,PlayerState} from '../../../../game/src/game/player-state.js'
import {floorPlanner,STEP} from '../floor/levels.js'
import {buildFloor} from '../floor/plan.js'
import {goal} from '../floor/pickup-route.js'
import {cartEye} from '../floor/shot-framing.js'
import {tour} from '../floor/tour.js'
import {circuits} from '../floor/shopper-route.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hook=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Ray,Scene,Vector3}=await import('three')
const {browsingStops}=await import('../floor/browsing.js')
const {starPostTraffic}=await import('../floor/shopper-parade.js')
hook.deregister()

const {world,job}=buildFloor()
const solids=world.solids.map(s=>new Box3(new Vector3(s.minX,s.minY,s.minZ),new Vector3(s.maxX,s.maxY,s.maxZ)))
const radius=Math.hypot(.35,.6)

for(const {level,x,z,angle,make} of browsingStops){
  const {group,pose}=make()
  test(group.name+' and purchases stay inside the trolley at every phase',()=>{
    let draws=0,triangles=0
    group.traverse(mesh=>{
      if(!mesh.isMesh)return
      const {index,attributes}=mesh.geometry
      assert.ok(mesh.material.vertexColors)
      for(const a of Object.values(attributes))assert.ok(a.array.every(Number.isFinite))
      triangles+=index.count/3
      draws++
    })
    assert.ok(triangles<10000&&draws<=(level===2?5:3),[triangles,draws])
    const sweep=new Box3()
    for(let i=0;i<=100;i++){
      pose(i*.062)
      const box=new Box3().setFromObject(group,true)
      assert.ok(Math.abs(box.min.y)<.001 && box.max.y<1.65)
      assert.ok(box.min.x>=-.35 && box.max.x<=.35)
      assert.ok(box.min.z>=-.6 && box.max.z<=.6)
      sweep.union(box)
    }
    const y=level*STEP
    // The full turning circle of a second trolley can pass on the open
    // side even when the parked family has its purchase raised.
    const u=x-1.5*Math.sign(x),r=radius+.1
    const lane=new Box3(new Vector3(u-r,y+.01,z-.8-r),new Vector3(u+r,y+1.65,z+.8+r))
    group.position.set(x,y,z)
    group.rotation.y=angle
    group.updateMatrix()
    sweep.applyMatrix4(group.matrix).expandByVector(new Vector3(.1,0,.1))
    assert.ok(!sweep.intersectsBox(lane))
    for(const b of solids)assert.ok(!sweep.intersectsBox(b)&&!lane.intersectsBox(b))
    for(const t of tour){
      if(t.level!==level||Math.hypot(t.x-x,t.z-z)>9)continue
      assert.ok(Math.hypot(t.x-x,t.z-z)>2)
      const aim=new Vector3(-Math.sin(t.yaw),Math.tan(t.pitch),-Math.cos(t.yaw)).normalize()
      for(const eye of [cartEye,PLAYER.eyeHeight]){
        const ray=new Ray(new Vector3(t.x,t.y+eye,t.z),aim)
        assert.ok(!ray.intersectsBox(sweep),group.name+' blocks '+t.key)
      }
    }
  })
}

test('the toy winks before the small passenger answers, then both settle',()=>{
  const {group,pose}=browsingStops.find(s=>s.level===2).make()
  const wink=group.getObjectByName('Wink'),little=group.getObjectByName('Passenger')
  pose(0)
  const y=little.position.y
  assert.ok(wink.scale.y>.9)
  pose(.23)
  assert.ok(wink.scale.y<.1)
  const waiting=little.position.y
  pose(.8)
  assert.ok(wink.scale.y>.9 && little.position.y>waiting+.015)
  pose(5.8)
  assert.ok(Math.abs(y-little.position.y)<1e-6)
})

for(const reduced of [false,true]){
  test('one shopper switch governs visibility, animation and deck-specific collisions, reduced='+reduced,()=>{
    const scene=new Scene(),tracked=[]
    const traffic=starPostTraffic(scene,reduced,(node,range)=>tracked.push({node,range}))
    assert.deepEqual(tracked.map(t=>t.range),[14,14,14])
    const snapshot=()=>tracked.map(({node})=>{
      const frames=[]
      node.updateMatrixWorld()
      node.traverse(o=>frames.push(o.matrixWorld.toArray()))
      return frames
    })
    const start=snapshot()
    traffic.enable(true)
    for(let i=0;i<60;i++)traffic.step(1/60)
    traffic.draw(1)
    const after=snapshot()
    for(let i=0;i<after.length;i++){
      if(reduced)assert.deepEqual(after[i],start[i])
      else assert.notDeepEqual(after[i],start[i])
    }
    for(const {node} of tracked){
      const {x,y,z}=node.position,sign=Math.sign(x)
      function walk(height){
        const p={x:x-sign*1.25,y:height,z,prevZ:z}
        for(let i=0;i<25;i++){
          p.prevX=p.x
          p.x+=sign*.05
          traffic.step(1/60,p)
        }
        return Math.abs(p.x-x)
      }
      assert.ok(node.parent.visible)
      assert.ok(walk(y)>.35+PLAYER.halfWidth)
      assert.ok(walk(y?0:STEP)<.001)
      traffic.enable(false)
      assert.ok(!node.parent.visible)
      assert.ok(walk(y)<.001)
      traffic.enable(true)
    }
  })
}

test('all three pickup walks and both Star Post circuits stay outside browsing space',()=>{
  const plan=floorPlanner(world)
  function clear({x,y=0,z}){
    for(const stop of browsingStops){
      if(Math.abs(stop.level*STEP-y)>PLAYER.height)continue
      assert.ok(Math.hypot(stop.x-x,stop.z-z)>2*radius+.1)
    }
  }
  for(const first of ['shelf','reserve','30']){
    let from=new PlayerState(world.spawn)
    const pickup=first==='30'
    for(const id of pickup?['30','21','17','stage','retrieve','bay']:[first,'stage','bay']){
      const target=pickup?goal(id):approach(id,job.stations)
      const path=plan(from,target)
      assert.ok(path.length)
      for(const p of path){
        const end={x:p.x,y:p.y??target.y??0,z:p.z}
        const steps=Math.ceil(Math.hypot(end.x-from.x,end.z-from.z)*20)
        for(let i=0;i<steps;i++){
          const t=i/steps
          clear({x:from.x+t*(end.x-from.x),y:from.y+t*(end.y-from.y),z:from.z+t*(end.z-from.z)})
        }
        from=end
      }
      clear(target)
    }
  }
  for(const path of circuits)for(let d=0;d<path.length;d+=.05)clear(path.at(d))
})
