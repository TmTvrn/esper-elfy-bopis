import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {checkViews} from './cast-sightlines.mjs'
import {approved,cabinetPair,vendorSculpts18} from '../floor/cabinet-casts.js'
import {study} from './vendor-study.mjs'
import {checkMounts} from './loft-mount.mjs'

const hashes={
  lintel_ajar:'a02c39122d0d4b09',tithe_magnate:'d359ded5816e91a6',encore:'df8b7100c55ee899',
  ossuary_vane:'4db809ef3ae3a381',hushblade:'e39afc744b78f548',pell_gutterlight:'d579469368bc2f28',
  kiki_voltage:'460179ae3fcdc103',tessel_morrow:'9744ef9eaa111b90',hollow_dray:'f30fa6ba44f5481f'
}

test('the vendor18 comparison changes only these nine studies',()=>{
  assert.deepEqual(Object.keys(vendorSculpts18).sort(),Object.keys(hashes).sort())
  const others=['matron_clutch','mab_milktooth','seam_stalker','swarmhusk']
  const kept=Object.fromEntries(others.map(id=>[id,approved[id]]))
  assert.deepEqual(cabinetPair('vendor18',false,others),{...kept,...vendorSculpts18})
  assert.deepEqual(cabinetPair(null,false,['tithe_magnate']),{tithe_magnate:approved.tithe_magnate})
})

const sightlines={
  lintel_ajar:[[196,260],[260,362],[706,763],[763,810],[810,867],[867,914],[914,971],
    [971,1018],[1018,1075],[1075,1122],[1283,1417],[1686,1712],[1868,1925],[2044,2119],
    [2238,2313],[2313,2373],[2373,2433],[2433,2493],[2493,2553],[2553,2613]],
  tithe_magnate:[[646,688],[1216,1240],[1279,1303],[1342,1366],[1405,1429],[1864,1966],[2189,2239],
    [2265,2304],[2513,2563],[2563,2589],[2628,2667],[2706,2749],[2749,2792],[2792,2835],
    [2835,2878],[2878,2921],[2990,3050],[3050,3110],[3110,3170],[3170,3230],[3230,3290],
    [3290,3350],[3350,3410],[3410,3470],[3470,3530],[3530,3590],[3590,3650],[3650,3710]],
  encore:[[66,108],[108,166],[166,224],[224,250],[250,276],[483,517],[615,649],
    [649,683],[831,864],[926,978],[1011,1044],[1449,1501],[1501,1541],[1574,1626],
    [1626,1666],[1699,1759],[1759,1819],[1819,1879]],
  ossuary_vane:[[849,1013],[1013,1177],[1212,1330],[1365,1426],[1426,1487],[1487,1550],[1643,1770],
    [1770,1848],[2344,2379],[2437,2579],[2672,2814],[3164,3220],[3284,3345],[3403,3459],
    [3573,3631],[3687,3745],[3963,4023],[4023,4083],[4083,4143],[4143,4203],[4203,4263]],
  hushblade:[[158,251],[303,399],[663,735],[885,929],[929,973],[1111,1219],[1411,1504],
    [1749,1821],[1977,2052],[2052,2078],[2150,2222],[2591,2648],[3023,3089],[3089,3146],
    [3290,3362],[3362,3422],[3422,3482],[3482,3542],[3542,3602],[3602,3662]],
  pell_gutterlight:[[79,207],[995,1173],[1305,1352],[1352,1380],[1380,1408],[1408,1436],[1708,1736],
    [1736,1764],[1764,1792],[1792,1853],[2301,2371],[2418,2488],[2596,2629],[2883,2943],
    [2943,3003],[3003,3063],[3063,3123],[3123,3183]],
  kiki_voltage:[[697,739],[739,779],[779,819],[819,859],[859,901],[901,941],[941,981],
    [981,1021],[1021,1061],[1061,1101],[1101,1141],[1141,1181],[1181,1221],[1221,1263],
    [1537,1814],[2001,2019],[2019,2037],[2213,2235],[2455,2497],[2641,2671],[2713,2743],
    [2799,2857],[2857,2887],[2929,2989],[2989,3049],[3049,3109],[3109,3169],[3169,3229]],
  tessel_morrow:[[0,89],[146,236],[236,356],[356,476],[476,596],[596,689],[1265,1329],
    [1329,1355],[1355,1394],[1604,1668],[1668,1694],[1733,1772],[1772,1811],[1982,2119],
    [2119,2185],[2349,2391],[2391,2433],[2705,2747],[2747,2789],[2831,2891],[2891,2951],
    [2951,3011],[3011,3071]],
  hollow_dray:[[141,194],[227,281],[281,335],[405,429],[721,767],[767,813],[859,905],
    [1088,1110],[1187,1209],[1307,1340],[1427,1541],[1541,1657],[1657,1709],[1709,1795],
    [1875,1935],[1935,1995],[1995,2055],[2055,2115],[2115,2175]]
}

const additions={
  lintel_ajar:[[300,25]],tithe_magnate:[[120,6],[600,25]],encore:[[120,29],[60,25]],
  ossuary_vane:[[120,29],[180,26]],hushblade:[[120,25],[180,30]],pell_gutterlight:[[120,25],[180,29]],
  kiki_voltage:[[120,25],[180,26]],tessel_morrow:[[60,25],[60,28],[120,30]],hollow_dray:[[120,30],[180,27]]
}

for(const id of Object.keys(hashes))test(id+' keeps its source UVs and mounts all three editions',async()=>{
  const {g,m,source}=study('vendor18',id,hashes[id])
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
    assert.ok(source.uv.every(([u])=>u>.0069))
    for(let i=end;i<end+count;i++){
      assert.ok(uv.getX(i)>0&&uv.getX(i)<.006)
      assert.equal(finish.getX(i),tag)
    }
    end+=count
  }
  assert.equal(uv.count,end)
  assert.equal(g.index.count,source.indices.length+end-source.uv.length)
  const pack=({lintel_ajar:'attic',kiki_voltage:'attic',tithe_magnate:'station',encore:'station'})[id]??'loop'
  // The untouched comparison has a single exact toe vertex. The
  // installed heart has flat tips under both shoes.
  await checkMounts(id,pack,{points:source.pos.map(p=>new Vector3(...p)),indices:source.indices,includeGlass:true},
    {minimumAnchors:id==='encore'?1:2})
  const points=Array.from({length:position.count},(_,i)=>new Vector3().fromBufferAttribute(position,i))
  const base=new Set(points.filter(p=>p.y<1e-6).map(p=>p.x+','+p.z))
  assert.ok(base.size>=3,id+' needs a contact patch')
  await checkMounts(id,pack,{points,indices:g.index.array,includeGlass:true})
})
