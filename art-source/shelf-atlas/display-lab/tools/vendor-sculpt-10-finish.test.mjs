import test from 'node:test'
import assert from 'node:assert/strict'
import {approved,cabinetPair,vendorSculpts10} from '../floor/cabinet-casts.js'
import {study,visibleAtPickup} from './vendor-study.mjs'
import {castContacts} from './cast-contacts.mjs'

const hashes={
  plank_surveyor:'3691767e3cc2618f',slate_porter:'04e8150656ea6cbc',hexblight_totem:'38ce3143311bc705',
  cap_ronin:'0dcf498adc50fcab',kintsuga:'4b2ac0a61e629a94',rivet_warden:'04521fc6beb4b696',
  ribcage_brute:'a46119f6adf8a89c',hivelancer:'4d5b1a2ecc6ed3c4',vertex_bruiser:'8f7e3aee97873421'
}

test('the vendor10 comparison keeps earlier finishes and the Cabinet pair installed',()=>{
  assert.deepEqual(Object.keys(vendorSculpts10).sort(),Object.keys(hashes).sort())
  const others=['frill_gulper','mab_milktooth','seam_stalker']
  const kept=Object.fromEntries(others.map(id=>[id,approved[id]]))
  assert.deepEqual(cabinetPair('vendor10',false,others),{...kept,...vendorSculpts10})
  assert.deepEqual(cabinetPair(null,false,['ribcage_brute']),{ribcage_brute:approved.ribcage_brute})
})

// Check the sightlines to the lights and eyes, including the two behind
// Batten's shield, the three under Capblade's hat and both of Gorehusk's.
const sightlines={
  plank_surveyor:[[194,346],[346,500],[500,650],[650,802],[802,954]],
  slate_porter:[[3974,4072],[4072,4172]],
  hexblight_totem:[[1030,1063],[1063,1096],[1480,1513],[1513,1546],[1810,1857],[1857,1904]],
  cap_ronin:[[1068,1092],[1092,1116],[1116,1140]],
  kintsuga:[[1636,1688],[1712,1764]],
  rivet_warden:[[606,709],[1151,1263],[1361,1473]],
  ribcage_brute:[[1532,1607],[2038,2113]],
  hivelancer:[[1004,1166],[1166,1227]],
  vertex_bruiser:[[260,390],[520,724],[867,1075]]
}

for(const id of Object.keys(hashes))test(id+' keeps its authored maps and fits its Gallery pose',()=>{
  const {g,m,source}=study('vendor10',id,hashes[id])
  const {position,uv,finish}=g.attributes
  for(const [start,end] of sightlines[id])visibleAtPickup(g,start,end)
  if(finish){
    const shader={vertexShader:'#include <begin_vertex>',fragmentShader:'#include <opaque_fragment>'}
    m.onBeforeCompile(shader)
    assert.match(shader.vertexShader,/shine=finish/)
    assert.match(shader.fragmentShader,/reflect\(-sight,nonPerturbedNormal\)/)
    assert.equal(finish.count,position.count)
    for(let i=0;i<g.index.count;i+=3){
      const value=finish.getX(g.index.getX(i))
      assert.equal(value,finish.getX(g.index.getX(i+1)))
      assert.equal(value,finish.getX(g.index.getX(i+2)))
    }
  }
  if(id==='ribcage_brute'||id==='plank_surveyor'){
    const ribs=id==='ribcage_brute'
    assert.deepEqual(Array.from(g.index.array.slice(0,source.indices.length)),source.indices)
    assert.equal(g.index.count-source.indices.length,(ribs?8*20:4*8)*3)
    assert.ok(source.uv.every(([u])=>u>.008))
    for(let i=source.uv.length;i<uv.count;i++){
      assert.ok(uv.getX(i)>0&&uv.getX(i)<.008)
      assert.equal(finish.getX(i),ribs?9:1)
    }
    const pos=Array.from({length:position.count},(_,i)=>[position.getX(i),position.getY(i),position.getZ(i)])
    const {groups,links}=castContacts({pos,indices:Array.from(g.index.array)})
    assert.equal(groups.length,1)
    assert.equal(links.length,ribs?54:51)
  }else assert.deepEqual(Array.from(g.index.array),source.indices)
})
