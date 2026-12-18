import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {checkViews} from './cast-sightlines.mjs'
import {approved,cabinetPair,vendorSculpts21} from '../floor/cabinet-casts.js'
import {study} from './vendor-study.mjs'
import {checkMounts} from './loft-mount.mjs'

const hashes={
  dame_clast:'de9fcceb5c672a90',hexbloom:'71fd4e6d5c92d77b',longsight:'d5e5be74a49d6745',
  kuro_one_stroke:'3fe8ad056f33008c',dinner_server:'40997cb225b11a1f',abbess_sere:'18cdd510aa08c9c8',
  prisma_donna:'505211a85837ce28',collarvent:'d1ba3c1f69a63c3a',triplicant:'5b7651129780c51a'
}

test('the vendor21 comparison changes only these nine studies',()=>{
  assert.deepEqual(Object.keys(vendorSculpts21).sort(),Object.keys(hashes).sort())
  const others=['matron_clutch','mab_milktooth','seam_stalker','hoarfrost_pane']
  const kept=Object.fromEntries(others.map(id=>[id,approved[id]]))
  assert.deepEqual(cabinetPair('vendor21',false,others),{...kept,...vendorSculpts21})
  assert.deepEqual(cabinetPair(null,false,['longsight']),{longsight:approved.longsight})
})

const sightlines={
  dame_clast:[[0,134],[1034,1074],[1074,1114],[1114,1156],[1198,1238],[1278,1318],[1318,1358],
    [1398,1470],[1994,2118],[2118,2208],[2296,2371],[2371,2435],[2655,2767],[2767,2851],
    [2937,3023],[3023,3109],[3109,3195],[3463,3538],[3538,3600],[3600,3690],[3690,3730],
    [3730,3772],[3772,3812],[3812,3872],[3872,3932],[3932,3992],[3992,4052],[4052,4112],
    [4112,4172],[4172,4232]],
  hexbloom:[[114,168],[298,383],[1061,1235],[1893,1954],[1954,2012],[2012,2073],[2194,2326],
    [2326,2408],[2408,2466],[2723,2784],[2842,2900],[2900,3032],[3032,3164],[3164,3222],
    [3222,3280],[3280,3338],[3338,3396],[3396,3454],[3512,3572],[3572,3632],[3632,3692],
    [3692,3752],[3752,3812],[3812,3872],[3872,3932],[3932,3992]],
  longsight:[[580,641],[829,917],[966,1013],[1013,1057],[1057,1101],[1194,1238],[1238,1285],
    [1381,1425],[1774,1834],[1834,1894],[1894,1954],[1954,2014],[2014,2074]],
  kuro_one_stroke:[[63,154],[261,365],[605,687],[787,822],[822,876],[994,1053],[1053,1111],
    [1160,1201],[1201,1262],[1262,1316],[1316,1358],[1358,1396],[1396,1454],[1454,1552],
    [1552,1597],[1597,1681],[1681,1741],[1741,1801],[1801,1861],[1861,1921],[1921,1981],
    [1981,2041]],
  dinner_server:[[0,302],[302,326],[326,350],[350,374],[374,398],[398,422],[422,446],
    [470,494],[610,668],[668,726],[1138,1254],[1289,1403],[1591,1773],[1983,2009],
    [2009,2095],[2095,2121],[2121,2179],[2265,2293],[2383,2412],[2412,2438],[2438,2464],
    [2464,2490],[2490,2548],[2548,2608],[2608,2668],[2788,2848],[2848,2908],[2908,2968]],
  abbess_sere:[[110,214],[468,522],[522,557],[557,592],[592,620],[620,651],[651,676],
    [1190,1248],[1538,1599],[1711,1817],[1817,1923],[2089,2149],[2149,2209],[2209,2269],
    [2269,2329],[2329,2389]],
  prisma_donna:[[0,90],[90,210],[210,300],[554,698],[698,770],[842,900],[1048,1096],
    [1096,1168],[1168,1216],[1216,1264],[1332,1404],[1404,1476],[1476,1548],[1548,1620],
    [1760,1832],[1904,1976],[2120,2192],[2336,2408],[2480,2552],[2552,2624],[2624,2696],
    [2696,2784],[2784,2872],[2872,2920],[2920,2960],[2960,3004],[3004,3044],[3044,3086],
    [3174,3264],[3264,3312],[3312,3354],[3354,3394],[3394,3454],[3454,3514],[3514,3574],
    [3574,3634],[3634,3694]],
  collarvent:[[0,258],[514,540],[566,708],[1038,1114],[1114,1220],[1220,1296],[1296,1338],
    [1338,1396],[1452,1510],[1510,1596],[1795,1853],[1853,1911],[1911,1972],[1972,2030],
    [2194,2304],[2304,2414],[2414,2474],[2474,2534],[2534,2594],[2594,2654],[2654,2714],
    [2714,2774],[2774,2834],[2834,2894],[2894,2954]],
  triplicant:[[0,314],[314,377],[377,435],[501,559],[733,791],[971,1103],[1103,1235],
    [1235,1367],[1367,1549],[1549,1735],[1735,1919],[1919,2075],[2075,2233],[2405,2463],
    [2463,2521],[2521,2579],[2579,2639],[2639,2699],[2699,2759],[2759,2819],[2819,2879]]
}

const additions={
  dame_clast:[[300,25],[120,26]],hexbloom:[[60,6],[60,25],[360,28]],longsight:[[120,25],[180,26]],
  kuro_one_stroke:[[300,26],[60,25]],dinner_server:[[240,25],[180,26]],abbess_sere:[[240,27],[180,26]],
  prisma_donna:[[120,25],[180,26]],collarvent:[[540,29]],triplicant:[[300,26]]
}

for(const id of Object.keys(hashes))test(id+' keeps its source UVs and mounts all three editions',async()=>{
  const {g,m,source}=study('vendor21',id,hashes[id])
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
  const pack=({dinner_server:'attic',abbess_sere:'attic',prisma_donna:'attic',triplicant:'attic'})[id]??'loop'
  await checkMounts(id,pack,{points:source.pos.map(p=>new Vector3(...p)),indices:source.indices,includeGlass:true})
  const points=Array.from({length:position.count},(_,i)=>new Vector3().fromBufferAttribute(position,i))
  const base=new Set(points.filter(p=>p.y<1e-6).map(p=>p.x+','+p.z))
  assert.ok(base.size>=3,id+' needs a contact patch')
  await checkMounts(id,pack,{points,indices:g.index.array,includeGlass:true})
})
