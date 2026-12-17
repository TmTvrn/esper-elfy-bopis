import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {atRegister,basket,cashier,shopTarget,ticketPage,shelfPitch} from '../floor/shop.js'
import {assortment,starPost} from '../floor/post-stock.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {cartEye} from '../floor/shot-framing.js'
import chill from '../floor/chill-feature.js'
import {buildFloor} from '../floor/plan.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {shelfGoods}=await import('../floor/post-packs.js')
hooks.deregister()

test('mixed rack selection matches the printed positions at both heights',()=>{
  const start=chill.stop
  assert.equal(shopTarget([starPost],start,PLAYER.eyeHeight).id,'cookies')
  for(const {u,h,id} of starPost.slots){
    const z=starPost.z-u,x=starPost.x+starPost.front
    const dx=start.x-x,dz=start.z-z
    const yaw=Math.atan2(dx,dz)
    for(const eye of [PLAYER.eyeHeight,cartEye]){
      const pitch=Math.atan2(h-eye,Math.hypot(dx,dz))
      const before={...start,yaw,pitch}
      assert.equal(shopTarget([starPost],before,eye).id,id)
      const change=eye===cartEye?PLAYER.eyeHeight:cartEye
      const after={...before,pitch:shelfPitch([starPost],before,eye,change)}
      assert.equal(shopTarget([starPost],after,change).id,id)
      for(const player of [{...start,yaw:yaw+Math.PI,pitch},{...start,yaw,pitch,y:5.4},
        {...start,x:starPost.x-.1,yaw,pitch},{...start,x:starPost.x+3,yaw,pitch}])
        assert.equal(shopTarget([starPost],player,eye),undefined)
    }
  }
})

test('one atlas backs the stock, shopping removes physical pieces and reverses exactly',()=>{
  const {geometry,show}=shelfGoods()
  const before=geometry.index.array.slice()
  const cart=basket()
  for(const p of assortment)cart.stock(p.id,p,n=>show(p.id,n))
  for(const a of Object.values(geometry.attributes))assert(a.array.every(Number.isFinite))
  assert([...geometry.attributes.uv.array].every(n=>n>=0&&n<=1))
  assert(Math.max(...before)<geometry.attributes.position.count)
  assert.equal(cart.pay(),undefined)
  assert.equal(cart.take('no item'),false)
  for(const {id,capacity} of assortment){
    let count=geometry.drawRange.count
    for(let i=0;i<capacity;i++){
      assert.equal(cart.take(id),true)
      assert(geometry.drawRange.count<count)
      count=geometry.drawRange.count
    }
    assert.equal(cart.available(id),0)
    assert.equal(cart.take(id),false)
  }
  assert.equal(geometry.drawRange.count,0)
  assert.equal(cart.size,36)
  assert.equal(cart.undo().id,'stars')
  assert.equal(cart.available('stars'),1)
  const bill=cart.pay()
  assert.equal(bill.count,35)
  assert.equal(bill.total,76)
  assert.equal(bill.lines.length,11)
  assert.equal(cart.available('stars'),1)
  assert.equal(cart.size,0)
  assert.equal(cart.undo(),undefined)
  cart.restock()
  assert.deepEqual(geometry.index.array,before)
  assert.equal(geometry.drawRange.count,before.length)
  cart.take('cookies')
  cart.take('mints')
  cart.take('cookies')
  assert.equal(cart.ticket().total,8)
  assert.equal(cart.ticket().lines[0].quantity,2)
  assert.equal(cart.undo().id,'cookies')
  assert.equal(cart.ticket().total,5)
  cart.reset()
  assert.equal(cart.size,0)
  assert.deepEqual(geometry.index.array,before)
})

test('Star Post register faces the belt without colliding with a fixture',()=>{
  assert.equal(atRegister(cashier),'02')
  assert.equal(atRegister({...cashier,x:-10.45}),'01')
  assert.equal(atRegister({...cashier,yaw:Math.PI}),undefined)
  assert.equal(atRegister(chill.stop),undefined)
  for(const s of buildFloor().world.solids){
    if(s.minY>=PLAYER.height||s.maxY<=0)continue
    for(const {x,z} of [cashier,chill.stop])assert(x<s.minX-.25||x>s.maxX+.25||z<s.minZ-.25||z>s.maxZ+.25,s.area)
  }
})

test('a long basket keeps a complete set of itemized pages at every size',()=>{
  for(const [w,h] of [[320,640],[620,360],[720,820],[1600,975]]){
    const {page,pages}=ticketPage(assortment,'stars',w,h)
    assert.equal(page,pages-1)
    const shown=Array.from({length:pages},(_,i)=>ticketPage(assortment,i,w,h).lines).flat()
    assert.deepEqual(shown,assortment)
    assert.equal(ticketPage(assortment.slice(0,1),page,w,h).page,0)
  }
})
