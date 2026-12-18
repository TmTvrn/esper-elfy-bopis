import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {CollisionWorld} from '../../../../game/src/game/collision-world.js'
import {cartEye} from '../floor/shot-framing.js'
import {guideAim} from '../floor/product-guide.js'
import {basket,shopTarget,shelfPitch} from '../floor/shop.js'
import {buildFloor} from '../floor/plan.js'
import {stop} from '../floor/riftwick-feature.js'
import {workbench} from '../floor/workshop-feature.js'
import {opening} from '../floor/riftwick-lock.js'
import {page} from '../../../../coordination/vendor/riftwick/build.mjs'

const module=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url)
const hooks=registerHooks({resolve(id,ctx,next){
  if(id==='three')return {url:module.href,shortCircuit:true}
  return next(id,ctx)
}})
const {Group,Box3}=await import('three')
const {default:live}=await import('../floor/riftwick-live.js')
hooks.deregister()
function mount(reduced=true){
  const scene=new Group(),banks=[],dialogs=[],notes=[],cart=basket(),events={}
  const shop={register(bank,items,show,point){
    assert.equal(point,stop)
    banks.push(bank)
    for(const p of items)cart.stock(p.id,p,n=>show(p.id,n))
  }}
  const bus={on(k,fn){events[k]=fn},emit(k,data){if(k==='sound')notes.push(data)}}
  const tick=live({scene,shop,bus,reduced,track(){}},(_,options)=>dialogs.push(options))
  assert.equal(banks.length,2)
  return {scene,banks,dialogs,notes,cart,tick,start:events.start}
}

test('four sale boxes and five free actions are reachable from one clear stop at both heights',()=>{
  const {banks}=mount()
  const {world}=buildFloor()
  const player={...stop}
  const collision=new CollisionWorld(world.solids)
  collision.slide(player,0,0,.492,PLAYER.height)
  assert.deepEqual(player,stop)
  const primary=shopTarget(banks,stop,PLAYER.eyeHeight)
  assert.match(primary.label,/Play Riftwick/)
  const seated={...stop,pitch:shelfPitch(banks,stop,PLAYER.eyeHeight,cartEye)}
  assert.equal(shopTarget(banks,seated,cartEye).demo,primary.demo)
  assert.equal(banks.flatMap(b=>b.slots).length,9)
  for(const bank of banks)for(const slot of bank.slots)for(const eye of [PLAYER.eyeHeight,cartEye]){
    const aim=guideAim({bank,slot,stop},eye)
    const hit=shopTarget(banks,{...stop,...aim},eye)
    assert.equal(hit?.bank,bank)
    assert.equal(hit.u,slot.u)
    assert.equal(hit.demo,slot.demo)
  }
})

test('the swing of the key and the brass catches stays inside the reserved workshop',()=>{
  const {scene,banks,tick}=mount(false)
  const {x,z,w,d}=workbench
  banks[0].slots[3].demo()
  for(const t of [0,.12,.25,.345,.5,1.1,3,5]){
    tick(t)
    const {min,max}=new Box3().setFromObject(scene,true)
    assert.ok(min.x>=x-w/2&&max.x<=x+w/2,JSON.stringify({min,max}))
    assert.ok(min.y>=-.001&&max.y<=3.24,JSON.stringify({min,max}))
    assert.ok(min.z>=z&&max.z<=z+d,JSON.stringify({min,max}))
  }
})

test('the four catches and pocket game share one lock, independent of paid copies',()=>{
  const {scene,banks,dialogs,notes,start,cart}=mount()
  const [play,...switches]=banks[0].slots
  const [stock]=banks[1].slots
  const boxes=scene.getObjectByName('Riftwick • Window carton')
  assert.equal(boxes.count,4)
  assert.equal(cart.take(stock.id),true)
  assert.equal(boxes.count,3)
  for(const turn of [0,0,1])switches[turn].demo()
  play.demo()
  assert.deepEqual(dialogs[0].pins,[0,0,1,1])
  for(const turn of [2,2,2,3,3])switches[turn].demo()
  assert.equal(notes.at(-1).length,6)
  for(let i=1;i<=4;i++)assert.ok(scene.getObjectByName('Lamp '+i).visible)
  play.demo()
  assert.deepEqual(dialogs.at(-1).pins,[0,0,0,0])
  dialogs.at(-1).changed({pins:[0,2,0,2],index:2})
  play.demo()
  assert.deepEqual(dialogs.at(-1).pins,[0,2,0,2])
  assert.equal(boxes.count,3)
  start()
  play.demo()
  assert.deepEqual(dialogs.at(-1).pins,opening)
  assert.equal(boxes.count,3)
  cart.undo()
  assert.equal(boxes.count,4)
})

test('the private edition carries all illustrated scenes and no external scripts',async()=>{
  const html=await page()
  assert.equal((html.match(/data:image\/webp;base64,/g)||[]).length,9)
  assert.ok(!/<(?:script|img|link)\b[^>]*(?:href|src)=["']https?:/i.test(html))
  assert.ok(html.includes('The heart of the mountain'))
  assert.ok(!html.includes('/*SKIN*/'))
})
