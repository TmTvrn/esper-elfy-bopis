import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {checkViews} from './cast-sightlines.mjs'
import {approved,cabinetPair,vendorSculpts19} from '../floor/cabinet-casts.js'
import {study} from './vendor-study.mjs'
import {checkMounts} from './loft-mount.mjs'

const hashes={
  gildgrin:'ddabe9ad81e94f37',boss_glower:'5a750ce10bb97219',quillon_hush:'27b733f2716ba6b4',
  truffle_dot:'7697a99842310598',nod_corker:'053c23fb245aa2bc',cinder_voe:'fb330e30edadfeec',
  brother_null:'971efc3d8a4ae576',polisher:'13ca1da67570d1fc',silt_mender:'cf00643440139c46'
}

test('the vendor19 comparison changes only these nine studies',()=>{
  assert.deepEqual(Object.keys(vendorSculpts19).sort(),Object.keys(hashes).sort())
  const others=['matron_clutch','mab_milktooth','seam_stalker','encore']
  const kept=Object.fromEntries(others.map(id=>[id,approved[id]]))
  assert.deepEqual(cabinetPair('vendor19',false,others),{...kept,...vendorSculpts19})
  assert.deepEqual(cabinetPair(null,false,['polisher']),{polisher:approved.polisher})
})

const sightlines={
  gildgrin:[[0,178],[178,328],[328,463],[463,517],[517,559],[673,743],[1125,1188],
    [1188,1233],[1233,1296],[1296,1341],[2129,2171],[2171,2213],[2293,2331],[2569,2629],
    [2629,2689],[2689,2749],[2749,2809],[2809,2869],[2869,2929],[2929,2989],[2989,3049]],
  boss_glower:[[164,211],[211,258],[258,306],[306,354],[354,402],[402,450],[703,799],
    [799,871],[1204,1234],[1234,1267],[1612,1640],[2036,2074],[2074,2132],[2132,2170],
    [2170,2228],[2228,2270],[2270,2312],[2312,2354],[2354,2396],[2396,2438],[2438,2480],
    [2480,2540],[2540,2600],[2600,2660],[2660,2720],[2720,2780],[2780,2840],[2840,2900]],
  quillon_hush:[[0,115],[162,208],[478,512],[573,611],[611,649],[649,687],[687,725],
    [725,763],[763,796],[824,852],[852,880],[1003,1036],[1405,1483],[1483,1561],
    [1561,1621],[1621,1681],[1681,1741],[1741,1801],[1801,1861],[1921,1981],[1981,2041],
    [2041,2101]],
  truffle_dot:[[188,290],[290,353],[483,587],[731,757],[757,783],[783,825],[825,865],
    [865,1046],[1334,1377],[1484,1510],[1510,1553],[1553,1596],[1596,1639],[1682,1725],
    [1881,1965],[1965,2040],[2040,2124],[2208,2283],[2283,2367],[2367,2427],[2427,2487],
    [2487,2547],[2547,2607],[2607,2667],[2667,2727],[2727,2787]],
  nod_corker:[[0,108],[108,196],[196,282],[662,759],[759,838],[838,892],[892,939],
    [939,972],[972,1005],[1005,1059],[1059,1120],[1374,1416],[1472,1515],[1569,1613],
    [1613,1667],[1667,1709],[1709,1828],[2051,2111],[2111,2171],[2171,2231],[2231,2291],
    [2291,2351],[2351,2411],[2411,2471]],
  cinder_voe:[[63,105],[105,209],[518,610],[610,702],[702,794],[1212,1326],[1326,1361],
    [1410,1445],[1445,1487],[1487,1522],[1670,1748],[2052,2112],[2112,2172],[2172,2232],
    [2232,2292],[2292,2352]],
  brother_null:[[0,89],[290,342],[615,637],[637,659],[782,839],[887,930],[930,987],
    [1192,1214],[1214,1236],[1236,1293],[1293,1350],[1350,1398],[1473,1548],[1548,1623],
    [1623,1698],[1899,1981],[1981,2083],[2185,2275],[2275,2347],[2452,2512],[2512,2572],
    [2572,2632],[2632,2692]],
  polisher:[[460,510],[510,560],[810,860],[1144,1272],[1272,1610],[1610,1724],[1724,1750],
    [1750,1788],[1814,1840],[1840,1878],[1904,1930],[1930,1968],[1968,1994],[1994,2020],
    [2020,2060],[2089,2115],[2115,2153],[2153,2179],[2179,2205],[2205,2243],[2243,2269],
    [2397,2508],[2633,2662],[2662,2691],[2691,2723],[2723,2752],[2752,2784],[2784,2816],
    [2816,2847],[2944,3022],[3022,3080],[3080,3106],[3106,3168],[3194,3252],[3373,3475],
    [3475,3535],[3535,3595],[3595,3655],[3655,3715],[3715,3775],[3775,3835],[3835,3895],
    [3895,3955]],
  silt_mender:[[502,710],[710,736],[940,980],[1020,1060],[1220,1283],[1337,1370],[1370,1403],
    [1403,1436],[1436,1490],[1490,1544],[1544,1592],[1592,1640],[1666,1708],[1826,1856],
    [1886,1952],[1952,2018],[2018,2084],[2084,2144],[2144,2204],[2204,2264],[2264,2324],
    [2324,2384],[2384,2444],[2444,2504]]
}

const additions={
  gildgrin:[[240,25],[240,26]],boss_glower:[[120,6],[120,28],[180,27]],quillon_hush:[[480,30],[60,28]],
  truffle_dot:[[360,25],[60,26]],nod_corker:[[120,25],[180,26],[120,25]],cinder_voe:[[120,26],[180,6]],
  brother_null:[[120,25],[60,27],[60,6]],polisher:[[480,25]],silt_mender:[[120,6],[300,26]]
}

for(const id of Object.keys(hashes))test(id+' keeps its source UVs and mounts all three editions',async()=>{
  const {g,m,source}=study('vendor19',id,hashes[id])
  const {position,uv,finish}=g.attributes
  const shader={vertexShader:'#include <begin_vertex>',fragmentShader:'#include <opaque_fragment>'}
  m.onBeforeCompile(shader)
  assert.match(shader.vertexShader,/shine=finish/)
  assert.match(shader.fragmentShader,/reflect\(-sight,nonPerturbedNormal\)/)
  assert.equal(finish.count,position.count)
  checkViews(id,g,sightlines[id],id==='nod_corker'?{oddle:2}:{})
  for(let i=0;i<g.index.count;i+=3){
    const value=finish.getX(g.index.getX(i))
    assert.equal(value,finish.getX(g.index.getX(i+1)))
    assert.equal(value,finish.getX(g.index.getX(i+2)))
  }
  assert.deepEqual(Array.from(g.index.array.slice(0,source.indices.length)),source.indices)
  let end=source.uv.length
  for(const [count,tag] of additions[id]??[]){
    assert.ok(source.uv.every(([u])=>u>.0069))
    for(let i=end;i<end+count;i++){
      assert.ok(uv.getX(i)>0&&uv.getX(i)<.006)
      assert.equal(finish.getX(i),tag)
    }
    end+=count
  }
  assert.equal(uv.count,end)
  assert.equal(g.index.count,source.indices.length+end-source.uv.length)
  const pack=({gildgrin:'attic',truffle_dot:'attic',nod_corker:'attic',quillon_hush:'loop',cinder_voe:'loop'})[id]??'station'
  // The incoming wisp balances on a single point at the curl.
  // Check the flat tip on the finished tail in all three displays.
  await checkMounts(id,pack,{points:source.pos.map(p=>new Vector3(...p)),indices:source.indices,includeGlass:true},
    {minimumAnchors:id==='nod_corker'?1:2})
  const points=Array.from({length:position.count},(_,i)=>new Vector3().fromBufferAttribute(position,i))
  const base=new Set(points.filter(p=>p.y<1e-6).map(p=>p.x+','+p.z))
  assert.ok(base.size>=3,id+' needs a contact patch')
  await checkMounts(id,pack,{points,indices:g.index.array,includeGlass:true})
})
