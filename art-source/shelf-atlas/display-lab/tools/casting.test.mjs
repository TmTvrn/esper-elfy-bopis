import assert from 'node:assert/strict'
import test from 'node:test'
import { casting, totals } from './casting.mjs'
import { tour, walks } from '../floor/tour.js'

const rows=casting()
test('themed walks have unique stops and an existing tour camera at every step',()=>{
  const links=new Set(tour.map(t=>t.key))
  for(const [title,keys] of Object.values(walks)){
    assert.equal(new Set(keys).size,keys.length,title)
    assert.ok(keys.length>1&&keys.every(key=>links.has(key)),title)
  }
})
test('every original sheet has a unique record and every placed figure has a store stop',()=>{
  assert.equal(new Set(rows.map(r=>r.id)).size,454)
  assert.equal(rows.length,454)
  assert.equal(rows.filter(r=>r.review==='part').length,15)
  assert.equal(rows.filter(r=>r.source==='companion').length,93)
  const links=new Set(tour.map(t=>t.key))
  for(const row of rows){
    assert.ok(row.name && row.reason && row.suggestion,row.id)
    for(const site of row.sites){
      assert.ok(links.has(site.key) && [0,1,2].includes(site.level),row.id)
      assert.ok(site.count>0 && site.max>0,row.id)
    }
  }
  assert.ok(totals(rows).copies>totals(rows).placed)
})
test('the original Shardling and the toothy Cabinet 13 family retain their identities',()=>{
  const shop=new Map(rows.map(r=>[r.id,r]))
  assert.ok(shop.get('amethyst_crawler').sites.some(s=>s.key==='geode'))
  for(const id of ['seam_stalker','flesh_cabinet','ribcage_brute','mab_milktooth','murmur','apron_ghoul']){
    assert.ok(shop.get(id).sites.some(s=>s.key==='cabinet'),id)
  }
})

test('the name shared by an island and wall leads to the right fixture',()=>{
  for(const [id,shot] of [['jellykeep','island-gloop'],['scrivenfang','island-crayons'],['orbitot','plush'],
    ['festival_herald','prize-acts'],['sporelight_drifter','story-end']]){
    assert.ok(rows.find(r=>r.id===id).sites.some(s=>s.key===shot),id)
  }
})
