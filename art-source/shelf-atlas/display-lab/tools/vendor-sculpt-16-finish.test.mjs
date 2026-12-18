import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {checkViews} from './cast-sightlines.mjs'
import {approved,cabinetPair,vendorSculpts16} from '../floor/cabinet-casts.js'
import {study} from './vendor-study.mjs'
import {checkMounts} from './loft-mount.mjs'

const hashes={
  tendril_plait:'81030edad199b0bf',gloamstitch:'1edf88dfb1290faa',thunder_yob:'286f2b7adb859cdf',
  nova_twinkle:'f8bdbe849459e41c',senna_prick:'2f1bc7dca587e59b',cram_yearn:'76b5e451029fd2b7',
  tollmaster:'bc91cc9d3af407c6',gorm_the_guzzler:'baa2268c4135f90d',lumi_velvet:'c7b6cb3e91e9b194'
}

test('the vendor16 comparison changes only these nine studies',()=>{
  assert.deepEqual(Object.keys(vendorSculpts16).sort(),Object.keys(hashes).sort())
  const others=['matron_clutch','mab_milktooth','seam_stalker','mimeograph']
  const kept=Object.fromEntries(others.map(id=>[id,approved[id]]))
  assert.deepEqual(cabinetPair('vendor16',false,others),{...kept,...vendorSculpts16})
  assert.deepEqual(cabinetPair(null,false,['tollmaster']),{tollmaster:approved.tollmaster})
})

const sightlines={
  tendril_plait:[[66,109],[175,218],[530,706],[1261,1336],[1374,1416],[1458,1500],[1614,1689],
    [1769,1833],[1887,1961],[2685,2759],[2759,2833],[2833,2893],[2893,2953],[2953,3013],
    [3013,3073],[3073,3133]],
  gloamstitch:[[314,336],[336,358],[358,380],[380,402],[402,424],[424,517],[661,679],
    [679,697],[697,715],[715,733],[793,815],[1079,1101],[1369,1391],[1607,1664],
    [1904,1926],[1966,1988],[2030,2052],[2094,2116],[2156,2178],[2248,2320],[2507,2573],
    [2692,2807],[2807,2878]],
  thunder_yob:[[343,471],[607,654],[654,744],[834,924],[924,1016],[1641,1718],[1718,1784],
    [1784,1850],[1850,1916],[2097,2174],[2174,2240],[2240,2306],[2306,2372],[2447,2485],
    [2485,2523],[2523,2561],[2890,2928],[2928,2966],[3110,3146],[3182,3242],[3242,3302],
    [3302,3362],[3362,3422],[3422,3482]],
  nova_twinkle:[[103,146],[146,189],[311,371],[371,431],[587,633],[633,679],[765,867],
    [1145,1185],[1330,1370],[1370,1398],[1398,1426],[1426,1454],[1631,1657],[1657,1683],
    [1763,1841],[1895,1973],[2048,2091],[2091,2134],[2134,2177],[2177,2237],[2237,2297],
    [2297,2357],[2357,2417]],
  senna_prick:[[784,836],[836,888],[1096,1194],[1194,1292],[1342,1544],[1544,1591],[1886,1919],
    [1919,1953],[2398,2445],[2590,2630],[2663,2703],[2736,2776],[2809,2849],[2882,2922],
    [2955,2995],[3089,3141],[3141,3201],[3201,3261],[3261,3321],[3321,3381],[3381,3441],
    [3441,3501]],
  cram_yearn:[[372,436],[474,535],[535,593],[631,692],[692,750],[750,814],[1294,1390],
    [1390,1494],[1578,1631],[1713,1736],[1841,1864],[2890,2933],[3009,3052]],
  tollmaster:[[0,24],[48,72],[1019,1062],[1107,1150],[1150,1174],[1198,1222],[1222,1246],
    [1294,1337],[1337,1380],[1380,1423],[1423,1466],[1466,1509],[1813,1899],[1899,1985],
    [3124,3148],[3148,3172],[3172,3196],[3220,3248],[3565,3601]],
  gorm_the_guzzler:[[185,228],[519,559],[599,639],[679,719],[759,799],[839,879],[919,959],
    [999,1039],[1039,1079],[1119,1159],[1199,1239],[1346,1368],[1368,1390],[1509,1548],
    [1548,1587],[1587,1626],[1626,1665],[1784,1823],[1823,1862],[1862,1901],[1901,1940],
    [2296,2336],[2336,2376],[2456,2533],[2533,2610],[2764,2824],[2824,2884],[2884,2944],
    [2944,3004],[3004,3064],[3064,3124],[3124,3184],[3184,3244],[3244,3304],[3304,3364]],
  lumi_velvet:[[0,50],[50,100],[142,184],[184,287],[687,733],[733,779],[868,922],
    [922,976],[1120,1166],[1212,1312],[1420,1482],[1482,1529],[1529,1591],[1591,1638],
    [1638,1698],[1698,1758]]
}

const additions={
  tendril_plait:[[120,5],[180,6]],thunder_yob:[[480,13]],nova_twinkle:[[240,16]],
  senna_prick:[[300,5],[60,16]],
  tollmaster:[[36,25],[72,26]],gorm_the_guzzler:[[120,5],[120,6],[360,32]],lumi_velvet:[[120,5]]
}

for(const id of Object.keys(hashes))test(id+' keeps its source UVs and mounts all three editions',async()=>{
  const {g,m,source}=study('vendor16',id,hashes[id])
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
  const pack=({tollmaster:'station',tendril_plait:'attic',thunder_yob:'attic',
    nova_twinkle:'attic',senna_prick:'attic',lumi_velvet:'attic'})[id]??'loop'
  // These three studies arrive on one vertex. Require a flat patch after fitting.
  const point=['tendril_plait','nova_twinkle','lumi_velvet'].includes(id)
  await checkMounts(id,pack,{points:source.pos.map(p=>new Vector3(...p)),indices:source.indices,includeGlass:true},
    {minimumAnchors:point?1:2})
  const points=Array.from({length:position.count},(_,i)=>new Vector3().fromBufferAttribute(position,i))
  if(point){
    const base=new Set(points.filter(p=>p.y<1e-6).map(p=>p.x+','+p.z))
    assert.ok(base.size>=3,id+' needs a contact patch')
  }
  await checkMounts(id,pack,{points,indices:g.index.array,includeGlass:true})
})
