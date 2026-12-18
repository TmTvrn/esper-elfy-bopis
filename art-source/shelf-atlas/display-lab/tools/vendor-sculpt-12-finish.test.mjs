import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {checkViews} from './cast-sightlines.mjs'
import {approved,cabinetPair,vendorSculpts12} from '../floor/cabinet-casts.js'
import {study} from './vendor-study.mjs'
import {checkMounts} from './loft-mount.mjs'

const hashes={
  slyburrow:'6d76b8068f06f080',nebulurk:'6d34ea0e98458385',gutterwick:'7c89f981bc4b265c',
  ricketback:'1d539986f34e5f9e',palmseer:'2794758050896c9f',voidwell:'c202f6f0438f72e4',
  hornwhisper:'ceb037aaa8df1da8',quillbreach:'1738930b8ed33161',smoulderjaw:'fe4f2d97f840e1b3'
}

test('the vendor12 comparison changes only these nine studies',()=>{
  assert.deepEqual(Object.keys(vendorSculpts12).sort(),Object.keys(hashes).sort())
  const others=['snickerling','mab_milktooth','seam_stalker']
  const kept=Object.fromEntries(others.map(id=>[id,approved[id]]))
  assert.deepEqual(cabinetPair('vendor12',false,others),{...kept,...vendorSculpts12})
  assert.deepEqual(cabinetPair(null,false,['palmseer']),{palmseer:approved.palmseer})
})

// Keep the eyes, fingertips, quills, fangs and other expressions visible
// past the hats, sleeves and instruments at the pickup camera angle.
const sightlines={
  slyburrow:[[920,972],[1226,1315],[4432,4672],[4672,4912]],
  nebulurk:[[0,457],[457,665],[665,1051],[1051,1437]],
  gutterwick:[[620,738],[738,858],[1270,1304],[1892,2132],[2132,2372]],
  ricketback:[[1568,1616],[1616,1664],[2616,2684],[5016,5256],[5256,5496]],
  palmseer:[[0,133],[978,1067],[1373,1462],[1834,2074]],
  voidwell:[[1296,1404],[1646,1754],[2634,2742],[3272,3380],[3906,4014],[4540,4648]],
  hornwhisper:[[1966,2008],[3266,3506],[4706,4946],[4946,5186]],
  quillbreach:[[704,754],[912,962],[1122,1172],[1330,1380],[1536,1588],
    [1746,1796],[1952,2002],[2158,2208],[2364,2414],[2572,2624]],
  smoulderjaw:[[1033,1103],[1201,1262],[1360,1421],[1852,1918],[2187,2253]]
}

for(const id of Object.keys(hashes))test(id+' retains the Neon maps and seats all editions',async()=>{
  const {g,m,source}=study('vendor12',id,hashes[id])
  const {position,uv,finish}=g.attributes
  const shader={vertexShader:'#include <begin_vertex>',fragmentShader:'#include <opaque_fragment>'}
  m.onBeforeCompile(shader)
  assert.match(shader.vertexShader,/shine=finish/)
  assert.match(shader.fragmentShader,/reflect\(-sight,nonPerturbedNormal\)/)
  assert.equal(finish.count,position.count)
  checkViews(id,g,sightlines[id])
  for(let i=0;i<g.index.count;i+=3){
    const value=finish.getX(g.index.getX(i))
    assert.equal(value,finish.getX(g.index.getX(i+1)))
    assert.equal(value,finish.getX(g.index.getX(i+2)))
  }
  assert.deepEqual(Array.from(g.index.array.slice(0,source.indices.length)),source.indices)
  const extra=({slyburrow:2,gutterwick:2,ricketback:2,palmseer:1,hornwhisper:8})[id]??0
  assert.equal(g.index.count,source.indices.length+240*extra)
  if(extra){
    assert.ok(source.uv.every(([u])=>u>.007))
    for(let i=source.uv.length;i<uv.count;i++){
      assert.ok(uv.getX(i)>0&&uv.getX(i)<.007)
      assert.equal(finish.getX(i),id==='hornwhisper'&&i<4706?3:id==='palmseer'?6:1)
    }
  }
  // Check the floor counters as well as the cabinet fixtures. The
  // comparison and installed poses use different parts of the stands.
  const pack=({smoulderjaw:'station',ricketback:'loop',nebulurk:'loop',quillbreach:'loop'})[id]??'attic'
  await checkMounts(id,pack,{points:source.pos.map(p=>new Vector3(...p)),indices:source.indices})
  const points=Array.from({length:position.count},(_,i)=>new Vector3().fromBufferAttribute(position,i))
  await checkMounts(id,pack,{points,indices:g.index.array})
})
