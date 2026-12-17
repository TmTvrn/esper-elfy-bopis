import assert from 'node:assert/strict'
import test from 'node:test'
import { CollisionWorld } from '../../../../game/src/game/collision-world.js'
import { PLAYER, PlayerState } from '../../../../game/src/game/player-state.js'
import { checkoutStop, lanes, till } from '../floor/checkout.js'
import { presentStock } from '../floor/presentation.js'
import { buildFloor } from '../floor/plan.js'
import { buildSite, stops } from '../floor/site.js'
import { floorPlanner } from '../floor/levels.js'
import { goal, scan } from '../floor/pickup-route.js'
import { distance, guide } from '../floor/pickup-walk.js'

const {world,bays,extras}=presentStock(buildFloor())
const queues=lanes.map(({x,number})=>({
  area:'Occupied lane '+number,minX:x-.6,maxX:x+.6,minZ:8.15,maxZ:10.65,minY:0,maxY:PLAYER.height
}))
const busy={...world,solids:[...world.solids,...queues]}

test('the checkout stop faces the installed counter and both lanes have a solid belt edge',()=>{
  assert.deepEqual(stops.filter(s=>s.name===checkoutStop.name),[checkoutStop])
  const {x,z,yaw}=checkoutStop
  assert.ok(z>till.z && Math.cos(yaw)>0)
  assert.ok(Math.abs(x-(z-till.z)*Math.tan(yaw)-till.x)<.05)
  const collision=new CollisionWorld(busy.solids.map(s=>({...s})))
  const here={x,y:0,z}
  collision.slide(here,0,0,PLAYER.halfWidth,PLAYER.height)
  assert.deepEqual(here,{x,y:0,z})
  const counter=world.solids.filter(s=>s.area===checkoutStop.name)
  assert.equal(counter.length,1)
  assert.deepEqual(lanes.map(l=>l.number),['01','02'])
  const markings=[]
  buildSite({box:(x,y,z,w,h,d)=>{
    if(y+h/2<=.05 && w>=1 && d>=2)markings.push({x,z,w,d})
  }})
  const clear=new CollisionWorld(world.solids.map(s=>({...s})))
  for(const lane of lanes){
    const mark=markings.find(m=>Math.abs(m.x-lane.x)<.01)
    assert.ok(mark && mark.w<=1.2 && mark.z+mark.d/2<=10.65+1e-6,lane.name+' queue bounds')
    assert.ok(mark.z+mark.d/2-(till.z+till.depth/2)>=2*halfLength-1e-6,lane.name+' waiting space')
    const body={x:lane.x,y:0,z:till.z}
    clear.slide(body,-lane.side*.5,0,PLAYER.halfWidth,PLAYER.height)
    const edge=till.x+lane.side*(till.width/2+PLAYER.halfWidth)
    assert.ok(Math.abs(body.x-edge)<.002,lane.name)
  }
})

// A loaded 70 × 120 cm cart, as long as one waiting space. Allow a full
// turn at every bend by enclosing all headings in the half-diagonal circle.
// Beside the belts it rolls straight, so use its actual rectangular footprint.
// Samples are at most 2 cm apart. Inflate by 1 cm to cover all intervening
// positions. This tests reserved space, not wheel steering or crowd behavior.
const halfWidth=.35, halfLength=.60, radius=Math.hypot(halfWidth,halfLength)
function sweep(route,solids,straight=-1){
  const collision=new CollisionWorld(solids.map(s=>({...s})))
  const obstacles=solids.filter(s=>s.minY<PLAYER.height && s.maxY>.05)
  const body={x:route[0][0],y:0,z:route[0][1]}
  for(let i=1;i<route.length;i++){
    const [a,b]=route[i-1], [u,v]=route[i]
    if(i===straight)assert.equal(a,u)
    const steps=Math.ceil(Math.hypot(u-a,v-b)/.02)
    for(let j=0;j<=steps;j++){
      const x=a+(u-a)*j/steps,z=b+(v-b)*j/steps
      collision.slide(body,x-body.x,z-body.z,PLAYER.halfWidth,PLAYER.height)
      world.onMove(body)
      assert.ok(body.y===0 && Math.hypot(body.x-x,body.z-z)<1e-6,'Blocked walker at '+[x,z])
      for(const s of obstacles){
        const dx=Math.max(s.minX-x,0,x-s.maxX), dz=Math.max(s.minZ-z,0,z-s.maxZ)
        const free=i===straight ? dx>halfWidth+.01 || dz>halfLength+.01 : Math.hypot(dx,dz)>radius+.01
        if(!free)assert.fail(s.area+' clips cart at '+[x,z])
      }
    }
  }
}

const doors=[[-3,2.45],[0,1.65],[0,-1.5]]
test('a loaded cart bypasses both occupied queues and clears the pickup counter and front doors',()=>{
  sweep([[-8,15],[-8,12.1],[-6.3,11.15],[-6.3,8.3],[-7.65,6],[-7.65,3.2],...doors],busy.solids)
})

for(const [i,lane] of lanes.entries()){
  test(lane.name+' takes a loaded cart from the queue through the belt and past the front column',()=>{
    const x=lane.x
    const approach=i ? [[x,14]] : [[-9.4,14],[-9.4,12.3]]
    const exit=i ? [[x,3.25]] : [[-12.2,6.85],[-12.2,3.65],[-8,3.3]]
    sweep([...approach,[x,10.25],[x,7.4],...exit,...doors],[...world.solids,queues[1-i]],approach.length+1)
  })
}

test('the guide reaches checkout and scans the pickup order with both queues full',()=>{
  const route=floorPlanner(busy), walker=guide(busy), player=new PlayerState(world.spawn)
  for(const key of ['checkout','30','21','17','stage','retrieve','bay']){
    const target=key==='checkout'?checkoutStop:goal(key)
    const path=route(player,target)
    assert.ok(path.length,'Missing route to '+key)
    walker.start(player,path,target)
    for(let n=0;walker.active;n++){
      assert.ok(n<1800,'Stuck approaching '+key)
      assert.equal(walker.step(player,1/60),undefined,key)
    }
    assert.ok(distance(player,target)<.005,key)
    if(key!=='checkout')assert.equal(scan(player,busy.solids,[...bays,...extras]),key)
  }
})
