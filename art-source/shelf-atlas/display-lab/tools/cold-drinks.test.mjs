import {test} from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {buildFloor} from '../floor/plan.js'
import {cartEye} from '../floor/shot-framing.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {basket,shopTarget,shelfPitch} from '../floor/shop.js'
import cooler,{bottles,coolerBank,shelves} from '../floor/cooler-feature.js'
const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Group,Matrix4}=await import('three')
const {default:drinks}=await import('../floor/cooler-live.js')
hooks.deregister()

function dining(){
  const cart=basket(),scene=new Group()
  const shop={register(bank,items,show,stop){
    assert.equal(stop,cooler.stop)
    assert.equal(bank,coolerBank)
    for(const p of items)cart.stock(p.id,p,n=>show(p.id,n))
  }}
  drinks({scene,shop,track(){}})
  return {cart,lanes:scene.children[0].children}
}

test('five brands, seventeen flavors, one $2 menu price and a finite supply of each',()=>{
  const {lanes,cart}=dining()
  assert.equal(new Set(bottles.map(p=>p.job)).size,5)
  assert.equal(new Set(bottles.map(p=>p.name)).size,17)
  assert.equal(lanes.length,bottles.length)
  assert.equal(new Set(lanes.map(l=>l.material)).size,1)
  for(const [i,p] of bottles.entries()){
    const lane=lanes[i]
    assert.equal(lane.name,p.name)
    assert.equal(p.price,2)
    assert.equal(lane.count,2)
    assert(cart.take(p.id))
    assert.equal(lane.count,1)
    assert.equal(cart.undo().id,p.id)
    assert.equal(lane.count,2)
    assert(cart.take(p.id))
    assert(cart.take(p.id))
    assert(!cart.take(p.id))
    assert.equal(lane.count,0)
  }
  const ticket=cart.pay()
  assert.equal(ticket.lines.length,17)
  assert.equal(ticket.count,34)
  assert.equal(ticket.total,68)
  assert.equal(cart.pay(),undefined)
  assert(lanes.every(l=>l.count===0))
  cart.restock()
  assert(lanes.every(l=>l.count===2))
})

test('every printed bottle is supported, separate, below the next shelf and clear of both side rails',()=>{
  const {lanes}=dining()
  const cases=[],matrix=new Matrix4()
  for(const [i,{row,base}] of bottles.entries()){
    const lane=lanes[i],g=lane.geometry
    const {uv,position}=g.attributes
    assert.equal(uv.count,position.count)
    assert(uv.array.every(x=>Number.isFinite(x)&&x>=0&&x<=1))
    assert(position.array.every(Number.isFinite))
    g.computeBoundingBox()
    for(let j=0;j<lane.count;j++){
      lane.getMatrixAt(j,matrix)
      const box=g.boundingBox.clone().applyMatrix4(matrix)
      assert(Math.abs(box.min.y-base)<.0001,lane.name)
      assert(box.max.y<(shelves[row+1]-.05||1.8175),lane.name)
      assert(box.min.x>-.3805&&box.max.x<.3805,lane.name)
      assert(box.min.z>.358&&box.max.z<.865,lane.name)
      for(const existing of cases)assert(!box.intersectsBox(existing),lane.name)
      cases.push(box)
    }
  }
})

test('the cooler leaves a clear cart stop and every flavor is available at both heights',()=>{
  const {stop}=cooler,eye=PLAYER.eyeHeight,banks=[coolerBank]
  for(const s of buildFloor().world.solids)if(s.maxY>0&&s.minY<PLAYER.height)
    assert(stop.x<s.minX-.71||stop.x>s.maxX+.71||stop.z<s.minZ-.71||stop.z>s.maxZ+.71,s.area)
  assert.equal(shopTarget(banks,stop,eye).id,'car-wave-1')
  for(const {u,h,id} of coolerBank.slots){
    const d=stop.z-coolerBank.front
    const pose={...stop,yaw:Math.atan2(-u,d),pitch:Math.atan2(h-eye,Math.hypot(u,d))}
    assert.equal(shopTarget(banks,pose,eye)?.id,id)
    const pitch=shelfPitch(banks,pose,eye,cartEye)
    assert.equal(shopTarget(banks,{...pose,pitch},cartEye)?.id,id)
    assert.equal(shopTarget(banks,{...pose,y:5.4},eye),undefined)
  }
})
