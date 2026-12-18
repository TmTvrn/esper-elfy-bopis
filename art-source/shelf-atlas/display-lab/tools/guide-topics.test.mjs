import test from 'node:test'
import assert from 'node:assert/strict'
import {featureStops as stops} from '../floor/features.js'
import {guideIndex,guideMatches} from '../floor/product-guide.js'
import {basket} from '../floor/shop.js'
import {levels,levelOf} from '../floor/levels.js'

function shelf(key,...rows){return {stop:stops[key],rows}}
const demo=name=>({name,demo:true})
const product=(name,price)=>({name,price,id:name})
const find=(groups,query,filter,options)=>guideMatches(groups,query,filter,options).flatMap(g=>g.rows)

test('a dollar query matches the amount on the ticket, including when qualified',()=>{
  const groups=[shelf('chill',product('Licoria',2),product('Cookies',3),product('Box',20),demo('Taste test'))]
  for(const exact of ['$2','  $2.00 ','Cold Snap $2']){
    assert.deepEqual(find(groups,exact).map(r=>r.name),['Licoria'])
  }
  assert.deepEqual(find(groups,'$20').map(r=>r.name),['Box'])
  assert.deepEqual(find(groups,'below $3').map(r=>r.name),['Licoria'])
  assert.deepEqual(find(groups,'under 5').map(r=>r.name),['Licoria','Cookies'])
  assert.deepEqual(find(groups,'$2','demo'),[])
})

test('topic tickets lead with authored shelves, preserving named editions and free stamp presses',()=>{
  const chime=product('Music box charm',12),wave=demo('Tap Echo Pulse')
  const stamp=demo('Stamp Track Flare'),scooter=product('Zoomkin',31),book=demo('Open Finders and Keepers')
  const groups=[shelf('charmbar',chime),shelf('patchjam',wave),shelf('glidebay',scooter,stamp),shelf('finders',book)]
  assert.deepEqual(find(groups,'Music'),[wave,chime])
  assert.deepEqual(find(groups,'instruments'),[wave])
  assert.deepEqual(find(groups,'toy'),[scooter])
  assert.deepEqual(find(groups,'Toys','demo'),[])
  assert.deepEqual(find(groups,'stamps'),[stamp])
  assert.deepEqual(find(groups,'keepsakes'),[stamp])
  assert.deepEqual(find(groups,'Free Games'),[book])
  assert.deepEqual(find(groups,'free trial'),[wave,stamp,book])
  assert.deepEqual(find(groups,'try','stock'),[])
  assert.equal(groups[0].rows[0],chime)
})

test('floor, search and basket filters intersect on the actual three storeys',()=>{
  const groups=[shelf('monstermaker',product('Mutation Station',21)),shelf('foodline',product('Burger',6)),shelf('inkmaze',demo('Tilt up'))]
  groups[1].rows[0].held=2
  for(const [i,level] of levels.entries()){
    assert.equal(levelOf(groups[i].stop),i)
    assert.deepEqual(find(groups,level.name.slice(4)),groups[i].rows)
    assert.deepEqual(find(groups,'','',{floor:i}),groups[i].rows)
  }
  assert.deepEqual(find(groups,'Mutation Station'),groups[0].rows)
  assert.deepEqual(find(groups,'Treats','held',{floor:1}),groups[1].rows)
  assert.deepEqual(find(groups,'Treats','held',{floor:2}),[])
  assert.deepEqual(find(groups,'Attic free trial'),groups[2].rows)
})

test('stars follow a changing free action and an item id without changing stock',()=>{
  let prompt='Open the book'
  const pad={get label(){return prompt},demo(){}}
  const pack=product('Keepsake book',8)
  const bank={slots:[pad,{id:pack.id},{...demo('Same book'),label:prompt}]}
  const cart=basket()
  cart.stock(pack.id,{...pack,capacity:2},()=>{})
  const fixture={banks:[bank],stops:new Map([[bank,stops.finders]]),catalog:new Map([[pack.id,pack]]),cart}
  const read=()=>guideIndex(fixture).groups
  const saved=new Set([pad,pack.id])
  assert.deepEqual(find(read(),'','',{saved}).map(r=>r.name),[prompt,pack.name])
  prompt='Turn to page 3'
  assert.deepEqual(find(read(),'','demo',{saved}).map(r=>r.name),[prompt])
  assert.equal(cart.ticket().count,0)
  cart.take(pack.id)
  const held=find(read(),'','held',{saved})
  assert.equal(held.length,1)
  assert.equal(held[0].held,1)
  assert.equal(held[0].left,1)
})
