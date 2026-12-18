import assert from 'node:assert/strict'
import test from 'node:test'
import {registerHooks} from 'node:module'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {CollisionWorld} from '../../../../game/src/game/collision-world.js'
import {STEP} from '../floor/levels.js'
import {cartEye} from '../floor/shot-framing.js'
import {buildFloor} from '../floor/plan.js'
import {guideAim} from '../floor/product-guide.js'
import {basket,shopTarget} from '../floor/shop.js'
import dishes,{board,meals,stand} from '../floor/foodline-feature.js'
import coffee,{cafeItems,center} from '../floor/pour-feature.js'
const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve(id,ctx,next){
  if(id==='three')return {url,shortCircuit:true}
  if(id.startsWith('three/addons/'))return {url:new URL(id.replace('three/addons/','../examples/jsm/'),url).href,shortCircuit:true}
  return next(id,ctx)
}})
const {Group,Box3,Matrix4,Mesh}=await import('three')
const {default:serve}=await import('../floor/foodline-live.js')
const {default:pour}=await import('../floor/pour-live.js')
hooks.deregister()

function service(reduced=false){
  const cart=basket(),scene=new Group(),banks=[],events=[]
  const bus={on(){},emit(...args){events.push(args)}}
  const shop={register(bank,items,show,stop){
    banks.push({...bank,stop})
    for(const item of items)cart.stock(item.id,item,n=>show(item.id,n))
  }}
  const args={player:coffee.stop,cameras:{},controls:{},bus,scene,track(){},shop,reduced}
  const next=[serve(args),pour(args)]
  return {scene,banks,cart,events,find:name=>scene.getObjectByName(name),run:t=>next.forEach(f=>f(t))}
}
test('the food line fits between the lantern mural and Hero Hall with a two-way cart route',()=>{
  const {world}=buildFloor()
  const solid=name=>world.solids.find(s=>s.area===name)
  const burger=solid(dishes.stop.name),sign=solid('Jelly Milk • menu'),cafe=solid(coffee.stop.name)
  assert(burger.minX>=9.3)
  assert.equal(sign.minX,stand.x+board.x-.305)
  // From the ordinary visit point the board must not mask the first
  // price. This also clears the sightline to the leftmost front tray.
  const left=stand.x+meals[0].u-.186
  const angle=(dishes.stop.x-left)/(dishes.stop.z-1.399)
  assert(left+(sign.minZ-1.399)*angle>sign.maxX)
  // The right edge of the lift mural stays visible from the landing.
  assert(6.35+(9.3-6.35)*(1-sign.minZ/5.165)<sign.minX)
  assert(sign.minZ-burger.maxZ>.24)
  assert(sign.maxZ<2.36)
  assert(burger.maxX<cafe.minX&&cafe.maxX<17.6)
  assert(stand.x<center-1.507)
  const collision=new CollisionWorld(world.solids.map(s=>({...s})))
  for(const z of [3.24,4.46])for(let j=0;j<=36;j++){
    const here={x:2+j*.44,y:STEP,z}
    const before={...here}
    collision.slide(here,0,0,.492,PLAYER.height)
    assert.deepEqual(here,before)
  }
  for(const stop of [dishes.stop,coffee.stop]){
    const here={x:stop.x,z:stop.z,y:STEP}
    const before={...here}
    collision.slide(here,0,0,.502,PLAYER.height)
    assert.deepEqual(here,before)
  }
})
test('all pickup slots, demos and the till resolve on the balcony from both eye heights',()=>{
  const {banks}=service()
  for(const bank of banks){
    const {stop}=bank
    for(const slot of bank.slots)for(const eye of [cartEye,PLAYER.eyeHeight]){
      const player={...stop,...guideAim({stop,bank,slot},eye)}
      const hit=shopTarget(banks,player,eye)
      assert.equal(hit?.bank,bank,slot.id??slot.label)
      assert.equal(hit.u,slot.u)
      assert.equal(shopTarget(banks,{...player,y:0},eye),undefined)
    }
  }
  for(const [i,stop] of [dishes.stop,coffee.stop].entries())
    assert.match(shopTarget(banks,stop,PLAYER.eyeHeight).label,i?/Pour blue/:/plant burger/)
})
test('all 24 packed meals stay between the cold-rail dividers, below the counter and on their feet',()=>{
  const {find}=service(),loaded=[]
  for(const p of meals){
    const lane=find(p.name),copy=new Mesh(lane.geometry)
    for(let i=0;i<lane.count;i++){
      const transform=new Matrix4()
      lane.getMatrixAt(i,transform)
      copy.position.setFromMatrixPosition(transform)
      const box=new Box3().setFromObject(copy,true)
      const {min,max}=box
      assert(min.x>p.u-.19&&max.x<p.u+.19,p.name)
      assert(Math.abs(min.y-.249)<.0001&&max.y<.728,p.name)
      assert(min.z>.35&&max.z<1.327,p.name)
      for(const other of loaded)assert(!box.intersectsBox(other),p.name+' stock overlap')
      loaded.push(box)
    }
  }
  assert.equal(loaded.length,24)
})
test('the three samples and coffee valve do not take food. A return restores the same front cup',()=>{
  for(const reduced of [false,true]){
    const {run,find,banks,cart,events}=service(reduced)
    const free=banks.flatMap(b=>b.slots.filter(s=>s.demo))
    assert.equal(free.length,4)
    const crown=find('Stack • crown'),low=crown.position.y
    run(0)
    for(const slot of free)slot.demo()
    run(1.3)
    assert(crown.position.y>low+.15)
    assert.equal(find('Cinderpip • arch').rotation.y,0)
    assert.equal(events.length,4)
    assert.equal(cart.ticket().total,0)
    for(const [i,p] of cafeItems.entries()){
      assert(i<3?p.u<0:p.u>0)
      assert(cart.take(p.id))
      assert(!find(p.name+' • front').visible)
      assert(find(p.name+' • reserve').visible)
      assert(cart.take(p.id))
      assert(!cart.take(p.id))
      assert(!find(p.name+' • reserve').visible)
      cart.undo()
      assert(find(p.name+' • reserve').visible)
      assert(!find(p.name+' • front').visible)
      cart.undo()
      assert(find(p.name+' • front').visible)
    }
    assert.equal(events.length,4)
    for(const p of [...cafeItems,...meals])assert(cart.take(p.id))
    const ticket=cart.pay()
    assert.equal(ticket.count,14)
    assert.equal(ticket.total,58)
    cart.restock()
    assert.equal(cart.size,0)
    for(const slot of free)slot.demo()
    run(3.5)
    assert.equal(crown.position.y,low)
  }
})
