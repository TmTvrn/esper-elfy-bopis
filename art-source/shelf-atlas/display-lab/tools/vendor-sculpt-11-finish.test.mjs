import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {approved,cabinetPair,vendorSculpts11} from '../floor/cabinet-casts.js'
import {study,visibleAtPickup} from './vendor-study.mjs'
import {checkMounts} from './loft-mount.mjs'

const hashes={
  tidebauble:'fb701f7d57dcf260',nacrelle:'2b3ee53f767d944d',dreamdoor:'f4afa1586a41f4f8',
  wardenmoss:'783b3a26861df610',snickerling:'9012ff709a1d588b',boggleflop:'074baef5acb84dab'
}

test('the vendor11 comparison changes just the six new studies',()=>{
  assert.deepEqual(Object.keys(vendorSculpts11).sort(),Object.keys(hashes).sort())
  const others=['plank_surveyor','mab_milktooth','seam_stalker']
  const kept=Object.fromEntries(others.map(id=>[id,approved[id]]))
  assert.deepEqual(cabinetPair('vendor11',false,others),{...kept,...vendorSculpts11})
  assert.deepEqual(cabinetPair(null,false,['tidebauble']),{tidebauble:approved.tidebauble})
})

// Test the nose, eyes, pearls, smile, door, hands and tongue against
// their own silhouettes from the actual front inspection angle.
const sightlines={
  tidebauble:[[135,239],[239,330],[330,421]],
  nacrelle:[[346,421],[421,496],[496,543],[543,676]],
  dreamdoor:[[1033,1101],[1101,1153],[1303,1471]],
  wardenmoss:[[289,322],[322,355],[1361,1387],[1523,1661],[1661,1789],[1789,1919],[1919,2059]],
  snickerling:[[0,1310],[1310,1680],[1680,2050],[3092,3322],[4956,5180]],
  boggleflop:[[491,755],[873,1137],[1255,1409]]
}

for(const id of Object.keys(hashes))test(id+' preserves the study and clears every display',async()=>{
  const {g,m,source}=study('vendor11',id,hashes[id])
  const {position,uv,finish}=g.attributes
  const shader={vertexShader:'#include <begin_vertex>',fragmentShader:'#include <opaque_fragment>'}
  m.onBeforeCompile(shader)
  assert.match(shader.vertexShader,/shine=finish/)
  assert.match(shader.fragmentShader,/reflect\(-sight,nonPerturbedNormal\)/)
  assert.equal(finish.count,position.count)
  for(const [start,end] of sightlines[id])visibleAtPickup(g,start,end)
  for(let i=0;i<g.index.count;i+=3){
    const value=finish.getX(g.index.getX(i))
    assert.equal(value,finish.getX(g.index.getX(i+1)))
    assert.equal(value,finish.getX(g.index.getX(i+2)))
  }
  assert.deepEqual(Array.from(g.index.array.slice(0,source.indices.length)),source.indices)
  const extra=({nacrelle:7*160,wardenmoss:8*20})[id]??0
  assert.equal(g.index.count,source.indices.length+3*extra)
  if(extra){
    const edge=id==='nacrelle' ? .016 : .02
    assert.ok(source.uv.every(([u])=>u>edge))
    for(let i=source.uv.length;i<uv.count;i++){
      assert.ok(uv.getX(i)>0&&uv.getX(i)<edge)
      assert.equal(finish.getX(i),id==='nacrelle'?6:8)
    }
  }
  // Keep the flat underside of every foot and the lowest tip of
  // Nacrelle's ribbon over a stand. Test entire faces against the decor.
  const pack=({wardenmoss:'loop',dreamdoor:'attic',nacrelle:'attic'})[id]??'collectibles'
  const points=Array.from({length:position.count},(_,i)=>new Vector3().fromBufferAttribute(position,i))
  await checkMounts(id,pack,{points,indices:g.index.array})
})
