import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {T,V} from '../facets.mjs'
import {rows} from '../../sketch.mjs'
import {shelves} from './batches.mjs'
import {cabinet} from './case.mjs'

const three=new URL('../../../../../archive/gray-store/node_modules/three/build/three.module.js',import.meta.url)
const hook=registerHooks({resolve(id,c,next){
  return next(id,id.startsWith('three')?{...c,parentURL:three.href}:c)
}})
const {makeStock,pick,aim}=await import('./stock.mjs')
hook.deregister()
const {cart,data,bank}=makeStock(rows('checkout'))
const material=new T.MeshBasicMaterial({side:T.DoubleSide})
const {goods,tickets,refresh}=shelves(data,{post:material,treats:material,sample:material,tickets:material})
const frame=cabinet(data),visible=[tickets,...goods,frame]
const active=data.filter(d=>d.id),samples=data.filter(d=>!d.id)
assert.equal(data.length,22)
assert.equal(active.length,16)
assert.equal(bank.slots.length,active.length)
assert.equal(samples.length,6)
assert.equal(new Set(active.map(d=>d.id)).size,16)
let count=0
for(const d of data){
  const r=d.row
  const size=[d.w,d.height,d.depth].map(m=>Math.round(m*1000))
  const declared=[+r.width_mm,+r.height_mm,+r.depth_mm]
  if(d.sample)assert.ok(size.every((s,i)=>s<=declared[i]))
  else{
    assert.deepEqual(size,declared,d.name)
    assert.equal(d.remaining,+r.current_units)
    count+=d.remaining
  }
  assert.ok(d.w+.004<=d.pitch&&d.ticket.w+.020<=d.pitch)
  assert.ok(d.base+d.height<=(d.base===1.2?1.61:d.base===.84?1.17:.81))
  assert.ok(Math.abs(d.geo.boundingBox.max.z+.03)<1e-6)
  for(const other of data)if(other!==d)assert.ok(!d.geo.boundingBox.intersectsBox(other.geo.boundingBox))
}
assert.equal(count,55)
console.log(count,'units,',active.length,'real packs and',samples.length,'samples fit. Stock and tickets in',goods.length+1,'draws.')

const raycaster=new T.Raycaster()
function aimAt(x,h,z,u,y,depth=0){
  raycaster.set(V(x,h,z),V(u-x,y-h,depth-z).normalize())
  return pick(bank,raycaster,visible)
}
let checked=0,products=0
for(const h of [.95,1.1,1.65])for(const d of data){
  for(const x of [d.u,d.u+.43,d.u-.43]){
    for(const dx of [0,-.44,.44])for(const dy of [0,-.36,.36]){
      const test=aimAt(x,h,1.13,d.u+dx*d.ticket.w,d.ticket.h+dy*d.ticket.height)
      assert.equal(test?.item.slot,d.slot,'Ticket '+d.name)
      assert.equal(test.accepted,!!d.id,d.name)
      checked++
    }
  }
  const test=aimAt(d.u,h,1.16,d.u,d.h,-.03)
  assert.equal(test?.item.slot,d.slot,'Front '+d.name+' from '+h)
  assert.equal(test.accepted,!!d.id)
  products++
}
console.log(checked,'ticket rays and',products,'body centres at three heights')

// Check both sides of every divider. Collect raw conflicts separately from
// the rehearsal outcome, even if either side is blank or a sample.
let seams=0,rejected=0,wrong=0,overhang=0,recovered=0,visibleReal=0
for(const d of data){
  const boundary=d.u+d.pitch/2
  for(const h of [.95,1.1,1.65])for(const dx of [-.535,.535]){
    for(const mm of [-27,-11,-4,0,4,11,27])for(const y of [-.015,.012,.038,.09,.154,.215]){
      const p=aimAt(boundary+dx,h,.85,boundary+mm/1000,d.base+y)
      const intent=aim(bank,raycaster.ray)
      if(intent&&!p)overhang++
      if(intent&&p?.item.id&&intent.id!==p.item.id)wrong++
      if(p?.item.id){
        visibleReal++
        if(!p.accepted){
          rejected++
          if(process.argv.includes('--details')&&rejected<=8){
            console.log(d.slot,h,dx,mm,y,p.item.slot,p.hit.point.toArray(),p.intent?.id,
              'overflow',Math.abs(p.item.u-p.hit.point.x)-p.item.w/2,
              Math.abs(p.item.h-p.hit.point.y)-p.item.height/2)
          }
        }
        else if(!intent)recovered++
      }
      if(p?.accepted)assert.equal(p.item.id,p.intent.id)
      seams++
    }
  }
}
console.log(seams,'divider rays',wrong,'raw neighbour conflicts,',overhang,'unbacked planar hits,',visibleReal,'actual targets,',recovered,'restored,',rejected,'visible real pack hits refused.')
assert.equal(rejected,0)
assert.ok(visibleReal>1500&&overhang>0&&recovered>0)
for(const d of active){
  assert.ok(!aimAt(d.u,1.10,2.18,d.u,d.h)?.accepted,'Out of reach')
  assert.ok(!aimAt(d.u,1.10,-.70,d.u,d.h)?.accepted,'Behind shelf')
}
for(const show of [false,true]){
  refresh(show)
  for(const d of samples){
    const p=aimAt(d.u,.95,1.12,d.u,d.ticket.h)
    assert.equal(!!p,show)
    assert.ok(!p?.accepted)
  }
}
for(const d of active){
  for(let i=0;i<+d.row.current_units;i++)assert.ok(cart.take(d.id))
  assert.ok(!cart.take(d.id))
  refresh(true)
  const t=aimAt(d.u,1.1,1.10,d.u,d.ticket.h)
  assert.equal(t?.item.id,d.id)
  assert.ok(!t.accepted)
  assert.ok(!aimAt(d.u,1.1,1.10,d.u,d.h)?.accepted)
}
assert.equal(cart.ticket().count,55)
const total=active.reduce((a,d)=>a+d.price*Number(d.row.current_units),0)
assert.equal(cart.ticket().total,total)
while(cart.size)cart.undo()
refresh(true)
for(const d of active)assert.equal(d.remaining,+d.row.current_units)
console.log('All',count,'units taken for $'+total+', then returned. Samples never enter the basket.')
