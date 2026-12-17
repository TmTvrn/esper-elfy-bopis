import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {basket,shopTarget,shelfPitch} from '../floor/shop.js'
import sipzip,{rail,well,drinkware,bottleBank,catcher} from '../floor/sipzip-feature.js'
import {starPost,assortment} from '../floor/post-stock.js'
import {buildFloor} from '../floor/plan.js'
import {cartEye} from '../floor/shot-framing.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Group,Box3}=await import('three')
const {default:showcase}=await import('../floor/sipzip-live.js')
hooks.deregister()

function setup(reduced=false){
  const scene=new Group(),sounds=[],banks=[],cart=basket()
  const shop={register(bank,items,show){
    banks.push(bank)
    for(const item of items)cart.stock(item.id,item,n=>show(item.id,n))
  }}
  shop.register(starPost,assortment,()=>{})
  const draw=showcase({scene,track(){},shop,bus:{emit:(key,notes)=>sounds.push([key,notes])},reduced})
  const root=scene.children[0]
  return {scene,root,draw,cart,banks,sounds}
}

test('the existing wall contains the portrait, price rail and all nine bottles',()=>{
  const {scene,root}=setup()
  const bounds=new Box3().setFromObject(scene)
  const wall=buildFloor().world.solids.find(s=>s.area==='Splashworks')
  assert(bounds.min.x>=wall.minX&&bounds.max.x<=wall.maxX)
  assert(bounds.min.z>=wall.minZ&&bounds.max.z<=wall.maxZ)
  assert(bounds.min.y>0&&bounds.max.y<1.68)
  assert.equal(root.children.filter(b=>b.name.startsWith('sip-')).length,9)
  assert(Math.abs(rail-well)>1.19)
  const {x,z}=sipzip.stop
  for(const s of buildFloor().world.solids)if(s.maxY>0&&s.minY<PLAYER.height)
    assert(x<s.minX-.71||x>s.maxX+.71||z<s.minZ-.71||z>s.maxZ+.71,s.area)
})

test('the wall origin is remote but the products stay within reach at both heights',()=>{
  const {banks}=setup(),eye=PLAYER.eyeHeight
  assert.equal(shopTarget(banks,sipzip.stop,eye).id,'sip-blue')
  for(const slot of [...bottleBank.slots,catcher]){
    const dx=bottleBank.x-bottleBank.front-sipzip.stop.x
    const dz=bottleBank.z+slot.u-sipzip.stop.z
    const player={...sipzip.stop,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(slot.h-eye,Math.hypot(dx,dz))}
    const hit=shopTarget(banks,player,eye)
    assert.equal(hit.u,slot.u)
    assert.equal(shopTarget(banks,{...player,x:24.2},eye),undefined)
    const pitch=shelfPitch(banks,player,eye,cartEye)
    assert.equal(shopTarget(banks,{...player,pitch},cartEye).u,slot.u)
  }
})

test('the front flask goes first and a mixed cart returns to its starting stock',()=>{
  const {root,cart}=setup()
  const blue=drinkware[0].id,first=root.getObjectByName(blue+' / 1')
  cart.take(blue)
  assert.equal(first.visible,false)
  assert.equal(root.getObjectByName(blue+' / 2').visible,true)
  cart.take('cookies')
  cart.take(blue)
  cart.take(blue)
  assert(!cart.take(blue))
  cart.undo()
  const bill=cart.pay()
  assert.equal(bill.total,27)
  assert.equal(bill.count,3)
  assert.equal(cart.available(blue),1)
  cart.restock()
  assert(first.visible)
  assert.equal(cart.available(blue),3)
  assert.equal(cart.available('cookies'),3)
})

test('the five drops land above the pool and the accessible version only plays sound',()=>{
  for(const reduced of [true,false]){
    const {banks,draw,sounds,root,cart}=setup(reduced)
    const song=banks.at(-1).slots.at(-1)
    const beads=root.children.slice(-10)
    draw(0)
    song.demo()
    song.demo()
    assert.equal(sounds.length,1)
    draw(.4)
    assert.equal(beads.filter(b=>b.visible).length,reduced?0:2)
    for(let k=0;k<200;k++){
      draw(k*.01)
      for(const b of beads)if(b.visible){
        assert(b.position.y>.4&&b.position.y<1.68)
        assert(b.position.z<1.58)
      }
    }
    assert(beads.every(b=>!b.visible))
    assert.equal(cart.size,0)
  }
})
