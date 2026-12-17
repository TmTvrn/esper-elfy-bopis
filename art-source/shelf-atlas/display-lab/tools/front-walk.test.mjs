// Follow the real Explore update order. A stationary-player throughput
// check cannot catch a stride blocked forever at the corner of a cart.
import assert from 'node:assert/strict'
import test from 'node:test'
import {EventBus} from '../../../../game/src/core/events.js'
import {CollisionWorld} from '../../../../game/src/game/collision-world.js'
import {PLAYER,PlayerState} from '../../../../game/src/game/player-state.js'
import {MovementSystem} from '../../../../game/src/game/systems/movement-system.js'
import {buildFloor} from '../floor/plan.js'
import {shopperFlow,avoidShoppers} from '../floor/shopper-route.js'

const {world}=buildFloor()
const collision=new CollisionWorld(world.solids.map(s=>({...s})))
const dt=1/60

test('the whole centre strip clears fixed walls, including the exit turn',()=>{
  for(const s of world.solids){
    if(s.minY>=PLAYER.height||s.maxY<=.05)continue
    assert.ok(s.maxX<=-1||s.minX>=1||s.minZ>=11.4||s.maxZ<=-28.4,s.area)
  }
})

for(const time of [0,60,180])test('two-way walking and running through the crowd after '+time+' seconds',()=>{
  const sim=shopperFlow()
  for(let i=0;i<time*60;i++)sim.step(dt)
  const snap=sim.carts.map(c=>({...c}))
  for(const x of [-.6,-.47,-.42,-.14,0,.1,.14,.2,.4,.42,.47,.5,.55,.6]){
    for(const run of [false,true])for(const z of [-1,1]){
      const player=new PlayerState({spawn:[x,0,z<0?11:-2],facing_degrees:0})
      const controls={active:true,intent:()=>({x:0,z,run})}
      const move=new MovementSystem({player,collision,controls,bus:new EventBus(),onMove:world.onMove})
      snap.forEach((c,i)=>Object.assign(sim.carts[i],c))
      const speed=run?PLAYER.runSpeed:PLAYER.walkSpeed
      const end=z<0?-2:11
      for(let k=0;z*(end-player.z)>0;k++){
        assert.ok(k*dt<13/speed+.33,'blocked '+[time,x,run,z,player.z])
        move.fixedUpdate(dt)
        avoidShoppers(player,sim.carts)
        assert.ok(Math.abs(player.x)<=Math.abs(x)+1e-8)
        assert.ok(Math.hypot(player.x-player.prevX,player.z-player.prevZ)<=speed*dt+1e-8)
        sim.step(dt,player)
      }
    }
  }
})

test('an idle visitor or someone walking straight into the cart never gets pushed sideways',()=>{
  const p={x:1.13,z:3,prevX:1.13,prevZ:3.05,y:0}
  const carts=[{pose:{x:1.13,z:2.1,fx:0,fz:1}}]
  avoidShoppers(p,carts)
  assert.equal(p.x,p.prevX)
  assert.equal(p.z,p.prevZ)
  p.x=p.prevX=.59
  avoidShoppers(p,carts)
  assert.equal(p.x,.59)
  assert.equal(p.z,p.prevZ)
})
