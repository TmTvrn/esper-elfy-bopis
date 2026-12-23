import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {PLAYER} from '../../../archive/gray-store/src/game/player-state.js'
import {cartEye} from '../../../art-source/shelf-atlas/display-lab/floor/shot-framing.js'
import {shopTarget} from '../../../art-source/shelf-atlas/display-lab/floor/shop.js'
import {guideIndex,guideAim} from '../../../art-source/shelf-atlas/display-lab/floor/product-guide.js'
import {inventory,reports,vendorJob} from './build.mjs'

const ledger=inventory()
const {rows,sites,state,groups}=ledger
const get=id=>rows.find(row=>row.id===id)

test('the separate mixer contributes exactly one free tin to the guide',()=>{
  const entries=sites.filter(site=>site.demos.includes('Open Black Lagoon tin'))
  assert.equal(entries.length,1)
  const [entry]=entries
  assert.equal(entry.key,'goo')
  assert.equal(entry.stock.length,0)
  assert.ok(entry.files.includes('lagoon-chart.js'))
  assert.ok(entry.files.includes('goo-mix.js'))
})

test('the ledger has one row per stock pool and links its real data and display modules',()=>{
  assert.equal(rows.length,state.catalog.size)
  assert.deepEqual(new Set(rows.map(r=>r.id)),new Set(state.catalog.keys()))
  for(const row of rows){
    assert.equal(row.capacity,state.catalog.get(row.id).capacity)
    assert.equal(row.points,state.banks.flatMap(b=>b.slots).filter(s=>s.id===row.id).length)
    for(const link of [row.source,row.live]){
      assert.ok(existsSync(new URL('../../../art-source/shelf-atlas/display-lab/'+link,import.meta.url)),link)
    }
  }
  const stars=get('stars'),pond=get('pond-dewdrop_minnow')
  assert.deepEqual([stars.points,stars.capacity,stars.value],[2,4,8])
  assert.deepEqual([pond.points,pond.capacity,pond.value],[3,3,45])
  assert.equal(pond.model,'dewdrop_minnow')
})

test('declared jobs and unique product slugs are precise and similar words are left unlinked',()=>{
  for(const row of rows){
    const item=state.catalog.get(row.id)
    if(item.job)assert.equal(row.job,item.job)
    if(row.basis==='id')assert.equal(row.job.split('/').at(-1),row.id)
  }
  assert.equal(get('car-wave-1').job,'retail/flowstate-tideglass')
  assert.equal(get('crush-protocol-heart-lock').job,'toys/crush-protocol-heart-lock')
  assert.equal(vendorJob({id:'heart-lock'}).job,'')
  assert.throws(()=>vendorJob({job:'missing/product'}),/Unknown job/)
})

test('all initial shelf and free prompts are reachable standing and from a cart',()=>{
  const slots=state.banks.flatMap(bank=>bank.slots)
  assert.equal(sites.flatMap(site=>site.demos).length,slots.filter(slot=>slot.demo&&!slot.hideInGuide).length)
  assert.equal(sites.flatMap(site=>site.demos).filter(d=>d.startsWith('Stamp ')).length,9)
  assert.equal(sites.flatMap(site=>site.tills).length,slots.filter(slot=>slot.till).length)
  for(const group of groups)for(const row of group.rows){
    assert.ok(row.name&&row.name.trim().length>0)
    for(const eye of [PLAYER.eyeHeight,cartEye]){
      const target=shopTarget(state.banks,{...group.stop,...guideAim(row,eye)},eye)
      assert.equal(target?.bank,row.bank,row.name)
      if(row.demo)assert.equal(target.demo,row.slot.demo,row.name)
      else assert.equal(target.id,row.id,row.name)
    }
  }
})

test('taking every unit drains the physical stock once, then payment and restocking restore it',t=>{
  const {cart}=state
  t.after(()=>cart.reset())
  assert.deepEqual(guideIndex(state).tills,[])
  for(const {id,capacity} of rows){
    for(let n=capacity;n>0;n--){
      assert.equal(cart.available(id),n,id)
      assert.ok(cart.take(id),id)
    }
    assert.equal(cart.take(id),false,id)
  }
  const {bill,tills}=guideIndex(state)
  assert.equal(bill.count,rows.reduce((sum,r)=>sum+r.capacity,0))
  assert.equal(bill.total,rows.reduce((sum,r)=>sum+r.value,0))
  assert.equal(bill.lines.length,rows.length)
  assert.deepEqual(tills.map(till=>till.name),sites.flatMap(site=>site.tills))
  for(const till of tills)for(const eye of [PLAYER.eyeHeight,cartEye]){
    const target=shopTarget(state.banks,{...till.stop,...guideAim(till,eye)},eye)
    assert.equal(target.till,till.name)
  }
  assert.deepEqual(cart.pay(),bill)
  for(const row of rows)assert.equal(cart.available(row.id),0)
  cart.restock()
  for(const row of rows)assert.equal(cart.available(row.id),row.capacity)
})

test('the checked-in stock and per-visit reports match the live floor',()=>{
  for(const [name,contents] of Object.entries(reports(ledger))){
    assert.ok(readFileSync(new URL(name,import.meta.url),'utf8').replaceAll('\r\n','\n')===contents,
      'Refresh '+name+' with node coordination/vendor/stock/build.mjs')
  }
})
