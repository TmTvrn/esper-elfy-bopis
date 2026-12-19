#!/usr/bin/env node
// casting() reads the original roster and counts each live stop in buildFloor().
import assert from 'node:assert/strict'
import {casting} from '../../../art-source/shelf-atlas/display-lab/tools/casting.mjs'
import {toyHomes} from '../../../art-source/shelf-atlas/display-lab/tools/toy-homes.mjs'
import {rows} from './sketch.mjs'

function index(items,key) {
  const map=new Map(items.map(r=>[r[key],r]))
  assert.equal(map.size,items.length,'Duplicate '+key)
  return map
}
const cast=index(rows('cast'),'model'), inventory=index(rows('../../../coordination/vendor/roster/inventory'),'model')
const stock=index(rows('../../../coordination/vendor/stock/inventory').filter(r=>r.model),'model')
const products=index(rows('products'),'product_id'), bays=index(rows('bays'),'bay_id'), zones=index(rows('zones'),'zone')
const roster=casting(), {ledger,summary}=toyHomes(roster), live=index(ledger,'id')
assert.deepEqual(new Set(cast.keys()),new Set(index(roster,'id').keys()))
assert.deepEqual(new Set(inventory.keys()),new Set(cast.keys()))
const used=new Set()
for(const {id,name,source,review,sites} of roster){
  const r=cast.get(id), v=inventory.get(id), entry=live.get(id), home=entry?.home
  const stops=sites.map(s=>s.key+'='+s.count).join(',')
  const part=review==='part', status=part?(entry?'part':'held part'):(entry?'active':'reserve')
  assert.deepEqual([r.name,r.source,r.status,r.asset],[name,source,status,v.state],id)
  assert.deepEqual([r.current_home,r.current_bay,r.current_stops,r.placements],
    [home?.key??'-',home?.department??'-',stops||'-',String(entry?.copies??0)],id)
  assert.deepEqual([v.name,v.source,v.home,v.stops,+v.displays + +v.windows],[name,source,home?.key??'',stops,+r.placements],id)
  for(const s of entry?.secondary??[]) assert.ok(r.secondary.includes(s.key+' → '),id+' cameo '+s.key)
  if(!part) assert.equal(r.parent,id,id)
  else if(id==='drain_wyrm_3d') assert.equal(r.parent,'set-splashworks-drain')
  else {
    const parent=cast.get(r.parent)
    assert.ok(parent?.status==='active'&&parent.target_bay===r.target_bay,id+' part')
  }
  const target=r.target_bay==='S5-G'?'deepglow':r.target_bay
  assert.equal(zones.get(r.zone)?.name,r.proposed_home,id)
  assert.ok(bays.get(target)?.zone===r.zone || [...products.values()].some(p=>p.current_stop===target&&p.zone===r.zone),id+' home')
  assert.ok((r.zone==='L1'?['opt-in']:['open','conceal']).includes(r.access),id+' access')
  if(status==='active') used.add(target)
}
for(const bay of bays.keys()) assert.ok(used.has(bay),'Empty cast bay '+bay)
const offers=[...cast.values()].filter(r=>r.product_id!=='-')
assert.equal(offers.length,stock.size)
for(const {model,id,stop} of stock.values()){
  const r=cast.get(model), p=products.get(id)
  assert.deepEqual([r.product_id,r.status,r.target_bay,r.zone],[id,'active',stop==='deepglow'?'S5-G':stop,p.zone],model)
}
console.log(cast.size,'cast models,',summary.placed-summary.parts,'active designs,',summary.copies,'placements,',stock.size,'stock links')
