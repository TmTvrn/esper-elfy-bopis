import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {CollisionWorld} from '../../../../game/src/game/collision-world.js'
import {cartEye} from '../floor/shot-framing.js'
import {guideAim} from '../floor/product-guide.js'
import {basket,shopTarget,shelfPitch} from '../floor/shop.js'
import {buildFloor} from '../floor/plan.js'
import {editions} from '../floor/reelroom-edition.js'
import feature,{kit,bank,ratchets} from '../floor/reelroom-feature.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url)
const hooks=registerHooks({resolve(id,ctx,next){
  if(id==='three')return {url:url.href,shortCircuit:true}
  if(id.startsWith('three/addons/'))return {url:new URL(id.replace('three/addons/','../examples/jsm/'),url).href,shortCircuit:true}
  return next(id,ctx)
}})
const {Group,Box3,Vector3}=await import('three')
const {default:live}=await import('../floor/reelroom-live.js')
hooks.deregister()
function counter(reduced=false){
  const cart=basket(),scene=new Group(),sounds=[],registered=[],dialogs=[]
  let start
  const bus={on(k,fn){if(k==='start')start=fn},emit(k,data){if(k==='sound')sounds.push(data)}}
  const shop={register(b,items,show,stop){
    assert.equal(stop,feature.stop)
    registered.push(b)
    for(const p of items)cart.stock(p.id,p,n=>show(p.id,n))
  }}
  const tick=live({scene,shop,bus,reduced,track(){}},(context,options)=>dialogs.push(options))
  assert.equal(registered.length,1)
  const [shelf]=registered
  return {cart,scene,sounds,dialogs,shelf,slots:shelf.slots,tick,start}
}

test('the wall cabinet clears both adjoining displays and leaves 1.86 m to the projecting Cuddle Corner window',()=>{
  const {world}=buildFloor()
  const others=world.solids.filter(s=>s.area!==feature.stop.name)
  let fixture
  feature.build({box(){},label(){},solid(area,minX,maxX,minZ,maxZ,minY,maxY){
    fixture={area,minX,maxX,minZ,maxZ,minY,maxY}
  }})
  const across=others.filter(s=>s.area==='Cuddle Corner'&&s.minY===bank.y&&s.maxX>fixture.minX&&s.minX<fixture.maxX)
  assert.ok(Math.min(...across.map(s=>s.minZ))-fixture.maxZ>1.85)
  for(const s of others){
    if(s.maxY<=fixture.minY||s.minY>=fixture.maxY)continue
    assert.ok(s.minX>=fixture.maxX||s.maxX<=fixture.minX||s.minZ>=fixture.maxZ||s.maxZ<=fixture.minZ,s.area)
  }
  const collision=new CollisionWorld([...others,fixture].map(s=>({...s})))
  function clear(u,z){
    const here={x:bank.x+u,y:bank.y,z},before={...here}
    collision.slide(here,0,0,.492,PLAYER.height)
    assert.deepEqual(here,before)
  }
  // Pass the end of Cuddle Corner's projecting window before
  // turning toward Archways. Also roll straight up to both wheels.
  for(let j=-15;j<=6;j++)clear(j*.091,1.9)
  for(let j=0;j<=8;j++)clear(.38,1.9+j*.061)
  for(let j=0;j<=16;j++)clear(.38+j*.091,2.388)
  for(const {u} of [...ratchets,{u:0}])for(let j=0;j<=12;j++)clear(u,feature.stop.z-j*.064)
})

test('direct visit and the four guide targets work both standing and in the cart',()=>{
  const {shelf,slots}=counter()
  const stop=feature.stop
  for(const eye of [cartEye,PLAYER.eyeHeight]){
    const pitch=shelfPitch([shelf],stop,PLAYER.eyeHeight,eye)
    assert.equal(shopTarget([shelf],{...stop,pitch},eye)?.label,slots[0].label)
  }
  // The price must clear the Explore action prompt in the standing view.
  // Project its lower edge onto the 75° vertical field.
  let priceEdge
  feature.build({box(){},solid(){},label(text,x,y,z,yaw,w,h){
    if(!text.startsWith('BOXED'))return
    const angle=Math.atan2(y-h/2-stop.y-PLAYER.eyeHeight,stop.z-z)
    priceEdge=.5-.5*Math.tan(angle-stop.pitch)/Math.tan(75*Math.PI/360)
  }})
  assert.ok(priceEdge<.82)
  for(const eye of [cartEye,PLAYER.eyeHeight])for(const slot of slots){
    const here={...stop,...guideAim({bank:shelf,slot,stop},eye)}
    const target=shopTarget([shelf],here,eye)
    assert.equal(target?.u,slot.u)
    assert.equal(target?.h,slot.h)
    assert.equal(shopTarget([shelf],{...here,y:0},eye),undefined)
  }
})

test('shelf and dialog hand off matching progress independently of the three boxed kits',()=>{
  const {cart,slots,dialogs,sounds,start,scene}=counter(true)
  slots[2].demo()
  slots[2].demo()
  for(let i=3;i<editions;i++)slots[2].demo()
  slots[0].demo()
  assert.deepEqual(dialogs[0].start,{furniture:0,window:0,found:[0]})
  dialogs[0].change({furniture:1,window:1,found:[0,1]})
  slots[0].demo()
  assert.deepEqual(dialogs[1].start,{furniture:1,window:1,found:[0,1]})
  assert.ok(sounds.length>1)
  for(let i=0;i<3;i++)assert.equal(cart.take(kit.id),true)
  assert.equal(cart.take(kit.id),false)
  assert.equal(cart.ticket().total,114)
  assert.equal(scene.getObjectByName('Rooms on a Reel • boxed set').count,0)
  slots[0].demo()
  assert.equal(dialogs.length,3)
  start()
  slots[0].demo()
  assert.deepEqual(dialogs.at(-1).start,{furniture:0,window:1,found:[]})
  assert.equal(cart.pay().total,114)
  cart.restock()
  assert.equal(scene.getObjectByName('Rooms on a Reel • boxed set').count,3)
})

test('the two spinning mechanisms and open resident never extend into the aisle',()=>{
  const {scene,slots,tick}=counter()
  const total=new Box3(),step=.05
  let now=0
  for(let i=0;i<editions;i++){
    if(i)slots[1].demo()
    for(let n=0;n<(i?1:editions-1);n++){
      slots[2].demo()
      if(!i&&n<editions-2)for(let j=0;j<12;j++)tick(now+=step)
    }
    for(let j=0;j<17;j++){
      tick(now+=step)
      scene.updateMatrixWorld(true)
      scene.traverseVisible(o=>{if(o.isMesh)total.expandByObject(o,true)})
    }
  }
  assert.ok(total.min.x>=bank.x-.77&&total.max.x<=bank.x+.77)
  assert.ok(total.min.y>=bank.y&&total.max.y<=bank.y+2.133)
  assert.ok(total.min.z>=bank.z&&total.max.z<=bank.z+.67)
  const wheel=scene.getObjectByName('Window ratchet')
  assert.equal(wheel.getWorldPosition(new Vector3()).z,bank.z+.583)
})
