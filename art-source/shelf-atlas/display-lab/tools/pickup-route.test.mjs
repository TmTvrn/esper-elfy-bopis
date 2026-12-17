import assert from 'node:assert/strict'
import test from 'node:test'
import { existsSync } from 'node:fs'
import { EventBus } from '../../../../game/src/core/events.js'
import { CollisionWorld } from '../../../../game/src/game/collision-world.js'
import { PLAYER, PlayerState } from '../../../../game/src/game/player-state.js'
import { distance } from '../../../../game/src/game/stations.js'
import { MovementSystem } from '../../../../game/src/game/systems/movement-system.js'
import { assetUrl } from '../lab/api.js'
import { inspectionTarget } from '../floor/inspect.js'
import { floorPlanner } from '../floor/levels.js'
import { presentStock } from '../floor/presentation.js'
import { buildFloor } from '../floor/plan.js'
import { goal, items, scan, stops } from '../floor/pickup-route.js'
import { guide } from '../floor/pickup-walk.js'

const {world,bays,extras,job}=presentStock(buildFloor())
const displays=[...bays,...extras]
const aim=(p,turning=true)=>scan(p,world.solids,displays,turning)

test('the optional guide stops within scanning reach and faces each target',()=>{
  const player=new PlayerState({spawn:[-16.1,0,6.2],facing_degrees:90})
  const walker=guide(world),route=floorPlanner(world)
  for(const key of ['30','21','17','stage','retrieve','bay']){
    const target=goal(key)
    walker.start(player,route(player,target),target)
    for(let n=0;walker.active;n++){
      assert.ok(n<1000,'Guide stuck en route to '+key)
      assert.equal(walker.step(player,1/60),undefined)
    }
    assert.ok(distance(player,target)<.005,key)
    assert.equal(aim(player),key)
  }
})

test('pickup walks the three adjacent counters, stage, retrieve and front doors to the curb',()=>{
  // Use the real baseline movement and collisions, with no timed-order display.
  const player=new PlayerState(world.spawn)
  const collision=new CollisionWorld(world.solids.map(s=>({...s})))
  const controls={active:true,intent:()=>({x:0,z:-1,run:true})}
  const move=new MovementSystem({player,collision,controls,bus:new EventBus(),onMove:world.onMove})
  const route=floorPlanner(world)
  let enteredLot=false
  for(const key of ['30','21','17','stage','retrieve','bay','wrongBay','bay']){
    const target=goal(key), path=route(player,target)
    assert.ok(path.length,'No route to '+key)
    for(const point of path){
      for(let n=0;distance(player,point)>.0001;n++){
        assert.ok(n<1200,'Stuck en route to '+key)
        player.yaw=Math.atan2(player.x-point.x,player.z-point.z)
        move.fixedUpdate(Math.min(1/60,distance(player,point)/PLAYER.runSpeed))
        assert.equal(player.y,0)
        if(!enteredLot&&player.z<0){
          assert.equal(key,'bay')
          assert.ok(Math.abs(player.x)<2.15-PLAYER.halfWidth)
          enteredLot=true
        }
      }
    }
    assert.ok(distance(player,target)<.001)
    player.yaw=target.yaw
    player.pitch=target.pitch
    for(const turning of [true,false])assert.equal(aim(player,turning),key)
  }
  assert.ok(enteredLot)
  assert.equal(job.stations.bay.z,1.1,'Timed order stays indoors')
  assert.equal(stops.bay.z,-3.19)
})

test('the HUD crops and print markers match the exact stocked items in either render mode',()=>{
  assert.deepEqual(items.map(item=>item.key),['30','21','17'])
  for(const item of items){
    assert.ok(existsSync(assetUrl(item.source)))
    for(const turning of [true,false]){
      const {bay,p}=inspectionTarget(displays,item.pose,PLAYER.eyeHeight,turning)
      assert.equal(item.section,bay.id+' · '+bay.title)
      assert.equal(p.img,item.source)
      assert.deepEqual(p.uv,item.uv)
      assert.ok(Math.abs(item.print.x-(bay.x+p.z+p.d/2))<.002)
      assert.ok(Math.abs(item.print.y-(p.y+p.h/2))<.002)
      assert.ok(Math.abs(item.print.z-(bay.z-p.x))<.002)
      const pose=goal(item.key)
      assert.equal(aim({...pose,yaw:pose.yaw+.04,pitch:pose.pitch+.03},turning),item.key)
      assert.equal(aim({...pose,pitch:pose.pitch-.31},turning),'wrongItem')
      assert.equal(aim(pose,turning),item.key)
    }
  }
})

test('a shared texture is not a SKU, but another facing of the same SKU counts',()=>{
  const nearby=goal('30')
  nearby.yaw+=.262
  const {p}=inspectionTarget(displays,nearby,PLAYER.eyeHeight,true)
  assert.equal(p.img,items[0].source)
  assert.notDeepEqual(p.uv,items[0].uv)
  assert.equal(aim(nearby),'wrongItem')
  const duplicate=goal('21')
  duplicate.yaw+=.262
  assert.equal(aim(duplicate),'21')
})

test('scans respect the level, the shelf front, distance and solid obstructions',()=>{
  for(const item of items){
    const p=item.pose
    assert.equal(aim({...p,y:5.4}),null)
    assert.equal(aim({...p,yaw:p.yaw+Math.PI}),null)
    assert.equal(aim({...p,x:item.station.x+2.7}),null)
    const obstruction={minX:p.x-.4,maxX:p.x-.3,minY:0,maxY:3,minZ:p.z-.8,maxZ:p.z+.8}
    assert.equal(scan(p,[obstruction],displays),null)
  }
  assert.equal(aim({...goal('bay'),z:-3.93,yaw:Math.PI}),null)
  assert.equal(aim({...goal('stage'),yaw:Math.PI}),null)
})
