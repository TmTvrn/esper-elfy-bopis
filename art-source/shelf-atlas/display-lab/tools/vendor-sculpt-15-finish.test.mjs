import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {checkViews} from './cast-sightlines.mjs'
import {approved,cabinetPair,vendorSculpts15} from '../floor/cabinet-casts.js'
import {study} from './vendor-study.mjs'
import {checkMounts} from './loft-mount.mjs'

const hashes={
  clover_dell:'0b8b67bc0af76011',mimeograph:'8789a3c33479c72b',prism_heddle:'e0f2be2da18c03ee',
  kindlejaw:'cef0bc289427f6e1',knotwright_belay:'196109192fbf8f45',pledge_link:'1d034a2c7f896532',
  dune_riddle:'282f795580e9b004',lord_gullet:'33c3c4e5d44051f2',murk_peddle:'fc4186ee153e002e'
}

test('the vendor15 comparison changes only these nine studies',()=>{
  assert.deepEqual(Object.keys(vendorSculpts15).sort(),Object.keys(hashes).sort())
  const others=['matron_clutch','mab_milktooth','seam_stalker','hark_ninefold']
  const kept=Object.fromEntries(others.map(id=>[id,approved[id]]))
  assert.deepEqual(cabinetPair('vendor15',false,others),{...kept,...vendorSculpts15})
  assert.deepEqual(cabinetPair(null,false,['mimeograph']),{mimeograph:approved.mimeograph})
})

const sightlines={
  clover_dell:[[77,145],[222,290],[1162,1188],[1278,1380],[2634,2706],[2706,2778],[2778,2850],
    [2850,2922],[2922,2994],[2994,3066],[3392,3452],[3452,3512],[3512,3572],[3572,3632],
    [3632,3692],[3692,3752],[3752,3812]],
  mimeograph:[[0,178],[472,542],[876,937],[937,1006],[1373,1458],[1630,1691],[2449,2537],
    [2930,3018]],
  prism_heddle:[[414,542],[542,679],[1653,1693],[1693,1733],[1733,1773],[1773,1813],[2293,2323],
    [2323,2353],[2353,2383],[2383,2413],[2413,2445],[2445,2475],[2475,2505],[2505,2535],
    [2535,2565],[2565,2595],[2595,2625],[2625,2657],[2837,2873],[2945,2981],[3233,3269],
    [3413,3449]],
  kindlejaw:[[990,1040],[2484,2545],[2545,2606],[2883,2917],[2917,2951],[2951,2985],[2985,3019],
    [3019,3053],[6449,6509],[6509,6569],[6569,6629],[6629,6689],[6689,6749],[6749,6809]],
  knotwright_belay:[[89,132],[422,474],[544,605],[633,694],[818,879],[952,980],[980,1008],
    [1008,1069],[1476,1565]],
  pledge_link:[[716,780],[930,1005],[1048,1105],[1438,1495],[1495,1552],[1552,1609],[1950,2007],
    [2052,2109],[2154,2211]],
  dune_riddle:[[223,249],[249,275],[298,321],[321,344],[344,367],[413,436],[1010,1050],
    [1050,1090],[1090,1130]],
  lord_gullet:[[822,844],[844,866],[866,930],[964,998],[2076,2148],[2148,2220],[2220,2292],
    [2292,2364],[2364,2428],[2428,2500],[2500,2572],[2572,2644],[2644,2716],[2716,2788],
    [2788,2860],[2860,2932],[2932,3004],[3004,3068],[3068,3140],[3140,3212],[3212,3284],
    [3284,3356],[3356,3416],[3416,3476]],
  murk_peddle:[[519,634],[1581,1642],[1756,1794],[2023,2100],[2100,2177],[2177,2254],[2545,2605],
    [2605,2665],[2665,2725],[2725,2785]]
}

// Each of the twenty woven strands has its own color and UV margin.
const additions={
  clover_dell:[[420,5]],prism_heddle:Array.from({length:20},(_,i)=>[36,30+i%10]),
  kindlejaw:[[360,15]],lord_gullet:[[120,5]],murk_peddle:[[240,5]]
}

for(const id of Object.keys(hashes))test(id+' keeps its source UVs and mounts all three editions',async()=>{
  const {g,m,source}=study('vendor15',id,hashes[id])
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
  let end=source.uv.length
  for(const [count,tag] of additions[id]??[]){
    assert.ok(source.uv.every(([u])=>u>.009))
    for(let i=end;i<end+count;i++){
      assert.ok(uv.getX(i)>0&&uv.getX(i)<.008)
      assert.equal(finish.getX(i),tag)
    }
    end+=count
  }
  assert.equal(uv.count,end)
  assert.equal(g.index.count,source.indices.length+end-source.uv.length)
  const pack=({kindlejaw:'station',clover_dell:'attic',prism_heddle:'attic',murk_peddle:'attic'})[id]??'loop'
  await checkMounts(id,pack,{points:source.pos.map(p=>new Vector3(...p)),indices:source.indices,includeGlass:true})
  const points=Array.from({length:position.count},(_,i)=>new Vector3().fromBufferAttribute(position,i))
  await checkMounts(id,pack,{points,indices:g.index.array,includeGlass:true})
})
