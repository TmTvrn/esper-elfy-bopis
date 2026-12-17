import test from 'node:test'
import assert from 'node:assert/strict'
import { PlayerState } from '../../../../game/src/game/player-state.js'
import { CollisionWorld } from '../../../../game/src/game/collision-world.js'
import { MovementSystem } from '../../../../game/src/game/systems/movement-system.js'
import { EventBus } from '../../../../game/src/core/events.js'
import { sitePlaces,visitRooms } from '../floor/site.js'
import { tour } from '../floor/tour.js'
import { buildFloor } from '../floor/plan.js'
import { liftRide, inCar } from '../floor/lift.js'
import { shaft, liftStop, mouth } from '../floor/lift-shaft.js'
import { rampPoint,run } from '../floor/curve.js'
import { STEP, floorPlanner } from '../floor/levels.js'

const {world,rails}=buildFloor()
const tick=1/60

function rider(level=0){
  const player=new PlayerState({spawn:[shaft.x,level*STEP,level?5.38:liftStop.z],facing_degrees:level?180:0})
  const intent={x:0,z:-1,turn:0,tilt:0}
  const movement=new MovementSystem({player,bus:new EventBus(),
    controls:{active:true,intent:()=>intent},onMove:world.onMove,
    collision:new CollisionWorld(world.solids.map(s=>({...s})))})
  return {player,intent,step(){movement.fixedUpdate(tick)}}
}

for(const [from,to] of [[0,1],[0,2],[1,0],[1,2],[2,0],[2,1]]){
  test('take the lift from '+(from+1)+' to '+(to+1)+' using normal walking controls',()=>{
    const {player,intent,step}=rider(from)
    const ride=liftRide(player)
    assert.equal(ride.begin(to),false,'cannot board from the landing')
    for(let n=0;n<39;n++)step()
    assert.ok(inCar(player),'enter on foot')
    const {x,z}=player
    assert.equal(ride.begin(from),false)
    assert.equal(ride.begin(to),true)
    assert.equal(ride.begin(from),false)
    // Keep pushing sideways and ahead and turn the camera as the car rises.
    Object.assign(intent,{x:-1,z:-1,turn:.4,run:true})
    let n=0
    while(ride.target!==undefined){
      assert.ok(n++<430)
      const prev=player.y
      step()
      ride.fixedUpdate(tick)
      const [y,near,far]=ride.pose(player)
      assert.equal(player.x,x)
      assert.equal(player.z,z)
      assert.equal(y,player.y)
      assert.ok((y-prev)*Math.sign(to-from)>=-1e-9)
      assert.ok(Math.abs(y-prev)<.05)
      if(y!==from*STEP&&y!==to*STEP)assert.ok(near===0&&far===0,'doors open in flight')
    }
    assert.ok(n>300)
    assert.equal(player.y,to*STEP)
    assert.equal(ride.pose(player)[to?2:1],1)
    assert.notEqual(player.yaw,from?Math.PI:0,'look remains live')
    player.yaw=to?0:Math.PI
    Object.assign(intent,{x:0,z:-1,turn:0,run:false})
    for(let n=0;n<38;n++)step()
    assert.ok(to?player.z<5.75:player.z>9,'leave on foot')
    assert.equal(player.y,to*STEP)
  })
}

test('the nearest rail posts leave a 1.60 m opening on each balcony',()=>{
  for(const i of [1,2]){
    const posts=rails.filter(r=>r.level===i && r.z===6 && r.Z===6)
    assert.ok(posts.some(r=>Math.abs(r.X+.1-mouth.left)<1e-6))
    assert.ok(posts.some(r=>Math.abs(r.x-.1-mouth.right)<1e-6))
    assert.ok(mouth.right-mouth.left>=1.60)
  }
})

test('reduced motion closes the gates and changes floor without a vertical camera sweep',()=>{
  const {player,step}=rider()
  for(let n=0;n<39;n++)step()
  const ride=liftRide(player,true)
  for(const bad of [-1,3,1.5,NaN])assert.equal(ride.begin(bad),false)
  assert.ok(ride.begin(2))
  for(let i=0;i<430;i++){
    ride.fixedUpdate(tick)
    const [y]=ride.pose(player,.5)
    assert.ok(y===0||y===2*STEP)
  }
  assert.equal(ride.target,undefined)
  assert.equal(player.y,2*STEP)
})

test('the ramp guide can route out of the car on each floor',()=>{
  const plan=floorPlanner(world)
  for(const y of [0,STEP,2*STEP]){
    const inside={x:shaft.x,z:shaft.z,y},outside={x:shaft.x,z:y?4.6:9.42,y}
    assert.deepEqual(plan(inside,outside),[outside])
    assert.deepEqual(plan(outside,inside),[inside])
  }
})

test('walk all the way to the opposite gate before choosing a floor',()=>{
  for(const level of [0,1,2]){
    const {player,step}=rider(level)
    for(let i=0;i<110;i++)step()
    assert.ok(inCar(player))
    assert.ok(liftRide(player).begin(level?0:2))
  }
})

test('the car moves continuously when called from a ramp with both doors shut',()=>{
  const {player}=rider()
  const ride=liftRide(player)
  for(let i=1;i<40;i++){
    player.prevY=rampPoint(0,run*(i-1)/40).y
    Object.assign(player,rampPoint(0,run*i/40))
    const [y,near,far]=ride.pose(player,.5)
    assert.ok(y>player.prevY&&y<player.y)
    assert.equal(near+far,0)
  }
})

test('Lantern Lift and Lift Crew retain independent visits and camera stops',()=>{
  assert.equal(visitRooms.lanternLift,liftStop)
  assert.equal(tour.find(t=>t.key==='lift').name,'Lift Crew')
  assert.deepEqual(tour.filter(t=>Object.hasOwn(sitePlaces,t.key)),[])
  assert.ok(Object.values(sitePlaces).every(stop=>stop?.name))
})
