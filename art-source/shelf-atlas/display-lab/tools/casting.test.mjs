import { cabinetWall } from '../floor/cabinet-wall.js'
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
  for(const [id,shot] of [['jellykeep','island-gloop'],['blot','island-crayons'],['orbitot','plush'],
    ['festival_herald','prize-acts'],['sporelight_drifter','story-end']]){
    assert.ok(rows.find(r=>r.id===id).sites.some(s=>s.key===shot),id)
  }
})

test('the Split Grins stage matches the cartons below and Yolk hatches at the nursery and First hatch',()=>{
  const figures=[],logos=[]
  const ignore=()=>{}
  cabinetWall.build({
    box:ignore,put:ignore,ball:ignore,label:ignore,art:ignore,
    figure:(id,x,y)=>figures.push({id,x,y}),
    logo:(brand,x,y,z,width)=>logos.push({brand,x,y,width})
  })
  const grins=logos.filter(l=>l.brand==='grins')
  const crest=grins.reduce((a,b)=>a.y>b.y?a:b)
  const trio=['seam_stalker','mab_milktooth','apron_ghoul']
  const upperBox=grins.filter(l=>l!==crest).sort((a,b)=>b.y-a.y).slice(0,3).sort((a,b)=>a.x-b.x)
  const stage=figures.filter(f=>f.y>upperBox[0].y && Math.abs(f.x-crest.x)<crest.width/2)
  assert.deepEqual(stage.sort((a,b)=>a.x-b.x).map(f=>f.id),trio)
  for(const [i,id] of trio.entries()){
    const copies=figures.filter(f=>f.id===id)
    assert.equal(copies.length,2,id)
    assert.ok(copies.some(f=>f.x===upperBox[i].x && f.y<upperBox[i].y),id)
  }
  assert.deepEqual(rows.find(r=>r.id==='yolk').sites.map(s=>s.key).sort(),['front23','nursery'])
})

for(const [id,homes,front,neighbor] of [
  ['scrivenfang',{fold:1,front14:1},'island-crayons','blot'],
  ['silt_mender',{front27:2},'island-fort','kintsuga'],
  ['knuckle_vesper',{titans:1,front36:1},'island-gamepad','cram_yearn'],
  ['vertex_bruiser',{'island-gamepad':2},'replay','grin_sack'],
  ['crinkleton',{'island-clawbox':4,'prize-acts':3},'front14','scrivenfang'],
  ['tidebauble',{tide:5,front31:1},'front11','neon_box'],
  ['slate_porter',{quarry:1},'lift','dream_physician'],
  ['quakewright_3d',{quarry:1,front22:1},'lift','hazard_ogre'],
  ['globbo_prime',{titans:10,games:1},'caps','dispensary_kiosk'],
  ['snickerling',{circus:5,tricks:2},'caps','dispensary_kiosk']
]){
  test(`${id} keeps its home displays and ${neighbor} stays at ${front}`,()=>{
    const sites=model=>rows.find(r=>r.id===model).sites
    assert.deepEqual(Object.fromEntries(sites(id).map(s=>[s.key,s.count])),homes)
    assert.equal(sites(neighbor).find(s=>s.key===front)?.count,1)
  })
}

test('the weather study keeps Stock Still beside the canal and the toy boat',()=>{
  const cast=rows.filter(r=>r.sites.some(s=>s.key==='front21'))
  assert.deepEqual(cast.map(r=>r.id),['stock_still'])
})

test('the Manor has one sample and one box per doll, including the night usher',()=>{
  const dolls=rows.flatMap(r=>r.sites.filter(s=>s.key==='dollhouse'))
  assert.equal(dolls.length,10)
  for(const doll of dolls){
    assert.equal(doll.count,2)
    assert.equal(doll.pickable,2)
  }
})

test('all four Odd Squad pieces have one large sample above matching small stock',()=>{
  const odd=rows.filter(r=>r.sites.some(s=>s.key==='odd'))
  assert.equal(odd.length,4)
  for(const [id,count] of Object.entries({springjeer:3,thumbsquish:4,boggleflop:4,quillbreach:2})){
    const site=odd.find(r=>r.id===id).sites.find(s=>s.key==='odd')
    assert.equal(site.count,count,id)
    assert.equal(site.pickable,count,id)
    assert.ok(site.max>1,id)
  }
})
