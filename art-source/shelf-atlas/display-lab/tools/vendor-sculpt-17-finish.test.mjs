import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {checkViews} from './cast-sightlines.mjs'
import {approved,cabinetPair,vendorSculpts17} from '../floor/cabinet-casts.js'
import {study} from './vendor-study.mjs'
import {checkMounts} from './loft-mount.mjs'

const hashes={
  tollmother_gong:'9355e931ae2bdeed',whorl_soot:'3baf001ba07a48c5',deepvein_kol:'8dbca10887eb88e7',
  captain_brine_maw:'91fdcea467c9153d',festival_herald:'32907644f676a2ac',knuckle_vesper:'c79fd54354625b85',
  wheelward:'e591d36ca45290c5',lantern_vow:'f4ac7dc208b6b439',swarmhusk:'27b1675825eccf32'
}

test('the vendor17 comparison changes only these nine studies',()=>{
  assert.deepEqual(Object.keys(vendorSculpts17).sort(),Object.keys(hashes).sort())
  const others=['matron_clutch','mab_milktooth','seam_stalker','lumi_velvet']
  const kept=Object.fromEntries(others.map(id=>[id,approved[id]]))
  assert.deepEqual(cabinetPair('vendor17',false,others),{...kept,...vendorSculpts17})
  assert.deepEqual(cabinetPair(null,false,['knuckle_vesper']),{knuckle_vesper:approved.knuckle_vesper})
})

const sightlines={
  tollmother_gong:[[279,319],[319,359],[359,399],[476,516],[516,556],[556,596],[910,1036],
    [1611,1737],[1879,1940],[1995,2110],[2171,2241],[2602,2662],[2662,2722],[2722,2782],
    [2782,2842],[2842,2902]],
  whorl_soot:[[452,482],[512,545],[830,853],[853,876],[876,899],[958,991],[1673,1706],
    [1706,1744],[1744,1777],[1777,1815],[1815,1875],[1875,1935],[1935,1995],[1995,2055]],
  deepvein_kol:[[59,118],[184,243],[243,302],[368,443],[1002,1040],[1040,1088],[1331,1395],
    [1470,1545],[1638,1713],[1713,1788],[1831,1888],[1963,1987],[1987,2083],[2083,2179],
    [2747,2807],[2807,2867],[2867,2927],[2927,2987],[2987,3047]],
  captain_brine_maw:[[370,439],[439,507],[507,581],[581,655],[655,729],[729,803],[803,877],
    [877,951],[1296,1393],[1714,1775],[1775,1836],[1870,1904],[1938,1999],[1999,2039],
    [2039,2079],[2079,2119],[2302,2342],[2342,2382],[2382,2452],[2452,2522],[2597,2667],
    [2667,2721],[2721,2795],[2795,2832],[2832,2877],[2877,2932],[3088,3148],[3148,3208],
    [3208,3268],[3268,3328],[3328,3388],[3388,3448],[3448,3508]],
  festival_herald:[[0,257],[1165,1405],[1405,1517],[1517,1629],[2189,2301],[2301,2357],[2357,2413],
    [2637,2693],[2693,2749],[2749,2805],[2805,2863],[3205,3265],[3265,3321],[3321,3379],
    [3379,3437],[3437,3493],[3725,3781],[3781,3839],[3839,3899],[4173,4213],[4415,4457],
    [4497,4537],[4537,4643],[4643,4704],[4812,4882]],
  knuckle_vesper:[[0,192],[192,280],[280,368],[695,735],[855,895],[895,935],[1043,1076],
    [1076,1109],[1109,1142],[1222,1262],[1296,1350],[1350,1404],[1404,1437],[1437,1470],
    [1510,1544],[1643,1681],[1681,1721],[1721,1761],[1801,1844],[1844,1906],[1906,1939],
    [1939,1972],[1972,2034],[2034,2067],[2067,2100],[2100,2160],[2160,2220],[2220,2280],
    [2280,2340],[2340,2400]],
  wheelward:[[326,366],[366,406],[406,446],[446,486],[526,566],[606,646],[1221,1261],
    [1261,1301],[1301,1341],[1501,1541],[1541,1605],[1709,1770],[1770,1834],[1938,1999],
    [1999,2063],[2167,2228],[2228,2292],[2396,2457],[2457,2521],[2625,2686],[2686,2750],
    [2854,2915],[2915,2979],[3083,3144],[3144,3208],[3312,3373],[3373,3437],[3541,3602],
    [3602,3662],[3662,3722],[3722,3782]],
  lantern_vow:[[136,208],[269,341],[474,744],[912,946],[946,980],[980,1014],[2191,2257],
    [2320,2346],[2346,2372],[2372,2398],[2398,2452],[2452,2492],[2492,2548],[2668,2706],
    [2736,2769],[2845,2868],[2868,2928]],
  swarmhusk:[[0,478],[1410,1794],[1932,2056],[2056,2186],[2186,2231],[3092,3226],[3226,3356],
    [3493,3538],[4190,4250],[4250,4310],[4310,4370],[4370,4430],[4430,4490],[4730,4790],
    [4790,4850]]
}

const additions={
  tollmother_gong:[[300,5],[300,6]],whorl_soot:[[240,26]],deepvein_kol:[[180,26],[120,27]],
  captain_brine_maw:[[420,25]],festival_herald:[[480,25]],knuckle_vesper:[[120,28],[180,26]],
  wheelward:[[120,26],[60,25]],lantern_vow:[[120,25]],swarmhusk:[[540,25],[120,6]]
}

for(const id of Object.keys(hashes))test(id+' keeps its source UVs and mounts all three editions',async()=>{
  const {g,m,source}=study('vendor17',id,hashes[id])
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
  const pack=({tollmother_gong:'attic',deepvein_kol:'station',wheelward:'station',lantern_vow:'station'})[id]??'loop'
  await checkMounts(id,pack,{points:source.pos.map(p=>new Vector3(...p)),indices:source.indices,includeGlass:true})
  const points=Array.from({length:position.count},(_,i)=>new Vector3().fromBufferAttribute(position,i))
  const point=['whorl_soot','captain_brine_maw','wheelward'].includes(id)
  if(point){
    const base=new Set(points.filter(p=>p.y<1e-6).map(p=>p.x+','+p.z))
    assert.ok(base.size>=3,id+' needs a contact patch')
  }
  await checkMounts(id,pack,{points,indices:g.index.array,includeGlass:true})
})
