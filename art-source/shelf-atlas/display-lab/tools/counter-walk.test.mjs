import test from 'node:test'
import assert from 'node:assert/strict'
import {CollisionWorld} from '../../../../game/src/game/collision-world.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {buildSite} from '../floor/site.js'
import {counterWalk,crossX,cartZ,markCounterWalk} from '../floor/counter-walk.js'
import {shopperFlow,avoidShoppers} from '../floor/shopper-route.js'
import {guide} from '../floor/pickup-walk.js'

const {world}=buildFloor()
const collision=new CollisionWorld(world.solids.map(s=>({...s})))
const dt=1/60, {hypot,abs}=Math

test('the four parcel seals and seven steps follow the crossing on the shop floor',()=>{
  const ink=[],floor=[]
  const collect=list=>({box(...p){list.push(p)},put(shape,...p){list.push(p)}})
  markCounterWalk(collect(ink))
  buildSite(collect(floor))
  const all=new Set(floor.map(p=>JSON.stringify(p)))
  for(const p of ink){
    assert.ok(all.has(JSON.stringify(p)))
    assert.ok(p[1]-p[4]/2>=0&&p[1]+p[4]/2<.05)
  }
  assert.deepEqual(ink.filter(p=>p[1]===.039).map(p=>[p[0],p[2]]),counterWalk.slice(1))
  const bars=ink.filter(p=>p[3]===1.06)
  assert.equal(bars.length,7)
  assert.ok(bars.every(p=>p[0]===crossX))
  assert.equal(bars[3][2],cartZ)
})

// In the live game the F guide and shopper traffic belong to separate
// modes. Here the guide is also a fast walker for checking the markings.
function travel(sim,points,speed){
  const [[x,z],...rest]=points
  const p={x,y:0,z,yaw:Math.PI,pitch:0,stop(){}}
  const way=rest.map(([x,z])=>({x,y:0,z}))
  const walker=guide(world)
  if(!speed)walker.start(p,way,{yaw:0,pitch:0})
  let least=Infinity
  for(let step=0;step<20/dt;step++){
    if(speed){
      while(way.length&&hypot(way[0].x-p.x,way[0].z-p.z)<.001)way.shift()
      if(!way.length)return least
    }else if(!walker.active){
      assert.ok(hypot(p.x-way.at(-1).x,p.z-way.at(-1).z)<.006)
      return least
    }
    p.prevX=p.x;p.prevZ=p.z
    if(speed){
      const dx=way[0].x-p.x,dz=way[0].z-p.z
      const t=Math.min(1,speed*dt/hypot(dx,dz))
      collision.slide(p,dx*t,dz*t,PLAYER.halfWidth,PLAYER.height)
    }else assert.equal(walker.step(p,dt),undefined)
    avoidShoppers(p,sim.carts)
    sim.step(dt,p)
    for(const {pose:c} of sim.carts){
      const x=p.x-c.x,z=p.z-c.z
      if(abs(x)>1.4||abs(z)>1.4)continue
      const half=PLAYER.halfWidth*(abs(c.fx)+abs(c.fz))
      least=Math.min(least,Math.max(abs(x*c.fx+z*c.fz)-half-.60,
        abs(x*c.fz-z*c.fx)-half-.35))
    }
  }
  assert.fail('stalled at '+[p.x,p.z]+' heading for '+points.at(-1)+' at '+speed)
}

test('walk to pickup and return against live traffic at 60 start times and four walking speeds',()=>{
  const clock=shopperFlow()
  let least=Infinity
  for(let phase=0;phase<60;phase++){
    while(clock.time<20+4*phase)clock.step(dt)
    for(const [speed,offset] of [[0,0],[PLAYER.walkSpeed,.22],[PLAYER.precisionSpeed,-.22],[PLAYER.runSpeed,.08]]){
      const points=counterWalk.map(([x,z])=>[x===crossX?x+offset:x,z])
      for(const path of [points,points.toReversed()]){
        const sim=shopperFlow()
        clock.carts.forEach((c,j)=>Object.assign(sim.carts[j],c))
        least=Math.min(least,travel(sim,path,speed))
      }
    }
  }
  assert.ok(least>.045,'minimum gap '+least)
})
