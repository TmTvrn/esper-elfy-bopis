// Verify design assignments against the same source data as Explore.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {buildFloor} from '../../../art-source/shelf-atlas/display-lab/floor/plan.js'
import {presentStock} from '../../../art-source/shelf-atlas/display-lab/floor/presentation.js'
import {STOCK} from '../../../art-source/shelf-atlas/display-lab/catalog/catalog.js'
import {canTurn} from '../../../art-source/shelf-atlas/display-lab/lab/api.js'
import {rows} from './sketch.mjs'
import './check-cast.mjs'
import './check-sets.mjs'

const unique=(items,key)=>{
  const result=new Map(items.map(row=>[row[key],row]))
  assert.equal(result.size,items.length,'Duplicate '+key)
  return result
}
const total=(items,key)=>items.reduce((sum,r)=>sum+Number(r[key]),0)
const zones=unique(rows('zones'),'zone')
const products=rows('products'), bays=rows('bays'), checkout=rows('checkout')
const product=unique(products,'product_id'),bay=unique(bays,'bay_id')
const inventory=rows('../../../coordination/vendor/stock/inventory')
assert.equal(product.size,inventory.length)
for(const item of inventory){
  const r=product.get(item.id)
  assert.deepEqual([r.current_units,r.current_stop,r.current_floor],[item.capacity,item.stop,item.floor],item.id)
  assert.equal(zones.get(r.zone).name,r.proposed_home)
}
const before=buildFloor(),pads=unique(before.bays,'id')
assert.equal(bay.size,pads.size)
unique(bays,'address')
for (const r of bays) {
  const b=pads.get(r.bay_id),slot=pads.get(r.address)
  assert.deepEqual([r.title,+r.current_x,+r.current_y,+r.current_z],[b.title,b.x,b.y,b.z])
  assert.equal(zones.get(r.zone).name,r.proposed_family_home)
  assert.equal(+r.proposed_y,'SLA'.indexOf(r.zone[0])*5.4)
  const flip=r.address==='31'
  assert.deepEqual([+r.proposed_x,+r.proposed_y,+r.proposed_z],[slot.x,slot.y,flip?26.4:slot.z])
  assert.ok(Math.abs(+r.proposed_ry-(flip?0:slot.ry))<1e-6)
  assert.ok(Math.hypot(r.proposed_x-r.room_x,r.proposed_z-r.room_z)<=10,r.title+' room')
}
const floor={'The Station':'S','The Loop':'L','The Attic':'A'}
console.log(products.length,'IDs,',total(products,'current_units'),'units,',
  products.filter(r=>floor[r.current_floor]!==r.zone[0]).length,'floor changes')
console.log(bays.length,'bays,',bays.filter(r=>r.bay_id!==r.address).length,'new addresses,',
  bays.filter(r=>r.current_y!==r.proposed_y).length,'floor changes')

const slots=checkout.filter(r=>/^\d\d$/.test(r.slot)),active=checkout.filter(r=>r.product_id)
assert.equal(slots.length,20)
assert.equal(unique(active,'product_id').size,products.filter(p=>p.zone==='S1').length)
for(const r of active) {
  const p=product.get(r.product_id)
  assert.equal(p.zone,'S1')
  assert.equal(p.fixture,slots.includes(r)?'checkout '+r.slot:r.fixture,r.product_id)
  assert.equal(+p.current_units,+r.visible_units + +r.behind_units + +r.reserve_units)
  assert.equal(r.current_units,p.current_units)
}
for(let i=0;i<20;i+=5){
  let edge=20
  for(const [j,r] of slots.slice(i,i+5).entries()){
    assert.equal(+r.slot,i+j+1)
    assert.equal(+r.center_mm,edge+r.pitch_mm/2)
    assert.ok(+r.width_mm+4<=+r.pitch_mm&&+r.depth_mm<=390)
    assert.ok(+r.height_mm<=(r.fixture.endsWith('upper')?410:330))
    edge+=+r.pitch_mm
  }
  assert.equal(edge,1180)
}
console.log('Checkout',active.length,'IDs,',...['visible_units','behind_units','reserve_units'].map(k=>total(active,k)+' '+k))

const photos=new Map(STOCK.filter(p=>p.kind==='research').map(p=>[p.id,p.img]))
function counts(layout){
  const map=new Map()
  for(const e of [...layout.bays,...layout.extras])for(const p of e.prims){
    const path=photos.get(p.source)??(/^\d\d-.*\.webp$/.test(p.img)?'research/photos/'+p.img:null)
    if(!path)continue
    const file='art-source/shelf-atlas/'+path
    if(!map.has(file))map.set(file,[0,0,0])
    map.get(file)[p.bill>0?1:canTurn(p)?0:2]++
  }
  return map
}
const raw=counts(before), live=counts(presentStock(before))
const views=rows('research')
assert.equal(unique(views,'repository_path').size,raw.size)
const families=unique(views.filter(r=>r.view==='index'),'family')
const fileExists=path=>assert.ok(existsSync(new URL('../../../'+path,import.meta.url)),path)
for(const r of views){
  fileExists(r.repository_path)
  assert.deepEqual(raw.get(r.repository_path),[+r.can_turn,+r.explicit_bill,+r.fixed],r.repository_path)
  const [turn,bill,fixed]=live.get(r.repository_path)??[0,0,0]
  assert.deepEqual([turn+bill,fixed],[+r.live_turning,+r.live_fixed],r.repository_path)
  const f=families.get(r.family)
  assert.deepEqual([f.zone,f.handling,f.target_bay],[r.zone,r.handling,r.target_bay])
  assert.equal(zones.get(r.zone).name,r.proposed_home)
  assert.ok(bay.get(r.target_bay)?.zone===r.zone || products.some(p=>p.zone===r.zone&&p.current_stop===r.target_bay),r.family)
  if(r.handling==='study') r.approved_art.split('|').forEach(fileExists)
  if(r.handling==='reuse') assert.ok(product.has(r.approved_art),r.family)
}
console.log(raw.size,'research images,',families.size,'families,',live.size,'live images,',
  total(views,'live_turning'),'turning +',total(views,'live_fixed'),'fixed placements')
