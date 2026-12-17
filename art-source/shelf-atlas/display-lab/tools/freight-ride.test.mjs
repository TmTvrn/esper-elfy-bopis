import test from 'node:test'
import assert from 'node:assert/strict'
import { PlayerState, PLAYER } from '../../../../game/src/game/player-state.js'
import { EventBus } from '../../../../game/src/core/events.js'
import { MovementSystem } from '../../../../game/src/game/systems/movement-system.js'
import { CollisionWorld } from '../../../../game/src/game/collision-world.js'
import { freightShaft, inFreightCar } from '../floor/freight.js'
import { liftRide } from '../floor/lift.js'
import { buildFloor } from '../floor/plan.js'
import { STEP, floorPlanner } from '../floor/levels.js'
import { guide, distance } from '../floor/pickup-walk.js'

const {world}=buildFloor()
const route=floorPlanner(world), tick=1/60
const {x,z}=freightShaft
const floorPoint=(level,x,z,yaw=0)=>({x,y:level*STEP,z,yaw,pitch:0})
const aisle=level=>floorPoint(level,-23,40.7,-Math.PI/2)

function walk(player,goal){
  const walker=guide(world), points=route(player,goal)
  assert.ok(points.length,'No route to '+JSON.stringify(goal))
  walker.start(player,points,goal)
  for(let i=0;walker.active;i++){
    assert.ok(i<600,'Stalled at '+[player.x,player.z])
    assert.equal(walker.step(player,tick),undefined)
    assert.equal(player.y,goal.y)
    assert.ok(player.z>=39 && player.z<45.6,'detour outside the rear corridor')
  }
  assert.ok(distance(player,goal)<.005)
}

// The car and each landing share one opening toward -Z. The two pose
// channels identify the deck, so the shutter uses their sum on every trip.
function gate(ride,player){
  const [height,lower,upper]=ride.pose(player)
  assert.equal(height,player.y)
  const open=lower+upper
  assert.ok(open>=0 && open<=1)
  if(Math.abs(player.z-42.7)<.1+PLAYER.halfWidth)
    assert.ok(open*2.598>PLAYER.height,'shutter clips rider')
  return open
}

for(const [from,to] of [[0,1],[0,2],[1,0],[1,2],[2,0],[2,1]]){
  test('walk from sales floor '+(from+1)+' through freight to sales floor '+(to+1),()=>{
    const start=aisle(from)
    const player=new PlayerState({spawn:[start.x,start.y,start.z],facing_degrees:90})
    const ride=liftRide(player,false,freightShaft,inFreightCar)
    const intent={x:0,z:-1,turn:0,tilt:0}
    const movement=new MovementSystem({player,bus:new EventBus(),onMove:world.onMove,
      controls:{active:true,intent:()=>intent},collision:new CollisionWorld(world.solids.map(s=>({...s})))})
    walk(player,floorPoint(from,x,40.7,Math.PI))
    assert.equal(ride.begin(to),false)
    for(let i=0;i<66;i++){
      movement.fixedUpdate(tick)
      gate(ride,player)
    }
    assert.ok(inFreightCar(player))
    const boarded={x:player.x,z:player.z}
    assert.equal(ride.begin(from),false)
    assert.ok(ride.begin(to))
    assert.equal(ride.begin(from),false)
    Object.assign(intent,{x:1,turn:.4,run:true})
    for(let i=0;ride.target!==undefined;i++){
      assert.ok(i<430)
      const prev=player.y
      movement.fixedUpdate(tick)
      ride.fixedUpdate(tick)
      assert.equal(distance(player,boarded),0)
      assert.ok((player.y-prev)*Math.sign(to-from)>=-1e-9)
      assert.ok(Math.abs(player.y-prev)<.05)
      const open=gate(ride,player)
      if(player.y!==from*STEP && player.y!==to*STEP)assert.equal(open,0)
    }
    assert.equal(player.y,to*STEP)
    assert.equal(gate(ride,player),1)
    player.yaw=0
    Object.assign(intent,{x:0,turn:0,run:false})
    for(let i=0;i<66;i++){
      movement.fixedUpdate(tick)
      gate(ride,player)
    }
    assert.ok(Math.abs(player.z-40.7)<.1,'exit through the same sill')
    walk(player,aisle(to))
  })
}

test('pickup guide walks to the freight car and back on every floor',()=>{
  for(const level of [0,1,2]){
    const player=new PlayerState({spawn:[x,level*STEP,z],facing_degrees:0})
    walk(player,aisle(level))
    walk(player,floorPoint(level,x,z))
    assert.ok(inFreightCar(player))
  }
})

test('reduced motion changes deck once with the shutter closed',()=>{
  const player=new PlayerState({spawn:[x,0,z],facing_degrees:0})
  const ride=liftRide(player,true,freightShaft,inFreightCar)
  assert.ok(ride.begin(2))
  let jumps=0
  for(let i=0;ride.target!==undefined;i++){
    assert.ok(i<430)
    const prev=player.y
    ride.fixedUpdate(tick)
    if(prev!==player.y){
      jumps++
      assert.equal(gate(ride,player),0)
    }
    assert.equal(ride.pose(player,.5)[0],player.y)
  }
  assert.equal(jumps,1)
  assert.equal(player.y,2*STEP)
})

// Walk in through the open door, move to either wall, then into the
// rear corner or forward against the jamb. The central front is an exit.
test('all three decks accept riders at the side walls, rear wall and all four corners',()=>{
  const collision=new CollisionWorld(world.solids.map(s=>({...s})))
  for(const level of [0,1,2])for(const side of [-1,0,1])for(const end of [-1,0,1]){
    if(!side&&end!==1)continue
    const player=new PlayerState({spawn:[x,level*STEP,40.7],facing_degrees:180})
    const intent={x:0,z:-1,turn:0,tilt:0}
    const movement=new MovementSystem({player,bus:new EventBus(),onMove:world.onMove,
      controls:{active:true,intent:()=>intent},collision})
    for(let i=0;i<66;i++)movement.fixedUpdate(tick)
    intent.x=-side
    intent.z=0
    for(let i=0;i<60;i++)movement.fixedUpdate(tick)
    intent.z=-end
    for(let i=0;i<60;i++)movement.fixedUpdate(tick)
    const at=[player.x,player.y,player.z].join(',')
    if(side)assert.ok(Math.abs((player.x-x)*side+PLAYER.halfWidth-1.55)<.002,at)
    if(end)assert.ok(Math.abs((player.z-z)*end+PLAYER.halfWidth-1.4)<.002,at)
    const ride=liftRide(player,false,freightShaft,inFreightCar)
    const target=(level+1)%3
    assert.ok(ride.begin(target),'board at '+at)
    assert.equal(ride.target,target)
  }
})

test('a full player fits exactly against each collision face but never across it',()=>{
  const walls=world.solids.filter(s=>s.area===freightShaft.name&&s.minY===0)
  const sides=walls.filter(s=>s.minZ<z&&s.maxZ>z)
  const left=sides.find(s=>s.maxX<x).maxX+PLAYER.halfWidth
  const right=sides.find(s=>s.minX>x).minX-PLAYER.halfWidth
  const front=sides[0].minZ+PLAYER.halfWidth
  const back=sides[0].maxZ-PLAYER.halfWidth
  for(const u of [left,x,right])for(const v of [front,z,back]){
    assert.ok(inFreightCar({x:u,z:v}),'contact at '+[u,v])
  }
  for(const [u,v] of [[left-.0001,z],[right+.0001,z],[x,back+.0001],[x,front-.0001],[x,42.7],[x,42.5]]){
    const player=new PlayerState({spawn:[u,0,v],facing_degrees:180})
    const ride=liftRide(player,false,freightShaft,inFreightCar)
    assert.equal(ride.begin(1),false,'outside at '+[u,v])
    assert.equal(ride.target,undefined)
  }
})
