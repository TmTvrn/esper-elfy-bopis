import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {checkViews} from './cast-sightlines.mjs'
import {approved,cabinetPair,vendorSculpts20} from '../floor/cabinet-casts.js'
import {study} from './vendor-study.mjs'
import {checkMounts} from './loft-mount.mjs'

const hashes={
  kaiser_unbroken:'87a3b1a8c289e449',mudmaw:'aa572273cc8f86cf',maul_granite:'cd395d428202e152',
  old_fathom:'685ffa9c662c952e',proof:'6bce65b4c0fbdee9',perfumoan:'e17a1fbc01e9236a',
  tonguesling:'3c5914441d35e9cd',antennarch:'f666cce038ff0e22',hoarfrost_pane:'f37017ca5079d10b'
}

test('the vendor20 comparison changes only these nine studies',()=>{
  assert.deepEqual(Object.keys(vendorSculpts20).sort(),Object.keys(hashes).sort())
  const others=['matron_clutch','mab_milktooth','seam_stalker','polisher']
  const kept=Object.fromEntries(others.map(id=>[id,approved[id]]))
  assert.deepEqual(cabinetPair('vendor20',false,others),{...kept,...vendorSculpts20})
  assert.deepEqual(cabinetPair(null,false,['tonguesling']),{tonguesling:approved.tonguesling})
})

const sightlines={
  kaiser_unbroken:[[181,296],[296,404],[404,475],[611,683],[1046,1121],[1355,1439],[1583,1655],
    [2003,2109],[2184,2274],[2274,2349],[2496,2560],[2560,2632],[2707,2797],[2797,2872],
    [2947,3019],[3019,3083],[3083,3155],[3545,3605],[3605,3665],[3725,3785],[3785,3845]],
  mudmaw:[[0,602],[602,716],[716,830],[830,946],[946,1062],[1398,1628],[2338,2460],
    [2460,2582],[2834,2882],[2882,2930],[2978,3026],[3026,3074],[3122,3280],[3280,3438],
    [3438,3509],[3509,3571],[3571,3653],[3653,3741],[3741,3823],[3823,3910],[3910,3992],
    [3992,4074],[4074,4156],[4156,4238],[4238,4298],[4298,4358],[4358,4418],[4418,4478],
    [4478,4538],[4538,4598],[4598,4658]],
  maul_granite:[[79,140],[140,201],[201,371],[432,509],[509,735],[872,933],[933,1003],
    [1073,1143],[1143,1213],[1260,1390],[1624,1694],[1694,1808],[1874,1949],[1949,2019],
    [2391,2452],[2452,2513],[2513,2546],[2546,2579],[2579,2612],[2612,2645],[2743,2841],
    [2841,2931],[2931,2981],[2981,3031],[3031,3081],[3081,3131],[3131,3191],[3191,3251],
    [3251,3311],[3311,3371],[3371,3431],[3431,3491],[3491,3551],[3551,3611]],
  old_fathom:[[0,198],[621,664],[823,862],[1072,1120],[1120,1168],[1168,1216],[1216,1264],
    [1476,1518],[1518,1560],[1560,1602],[1644,1746],[1746,1821],[1878,1935],[2136,2178],
    [2178,2220],[2277,2334],[2451,2493],[2493,2535],[2619,2679],[2679,2739],[2739,2799]],
  proof:[[0,54],[54,108],[174,310],[310,355],[355,400],[808,846],[846,889],
    [889,1025],[1219,1273],[1273,1327],[1327,1362],[1362,1407],[1407,1461],[1461,1515],
    [1515,1550],[1585,1697],[1697,1757],[1757,1817],[1817,1877],[1877,1937],[1937,1997],
    [1997,2057],[2057,2117],[2117,2177],[2177,2237]],
  perfumoan:[[0,628],[628,876],[876,1104],[1104,1352],[1488,1740],[1740,2006],[2230,2414],
    [3314,3494],[3602,3674],[3674,3746],[3746,3818],[3962,4104],[4104,4212],[4428,4488],
    [4488,4548],[4548,4608],[4608,4668]],
  tonguesling:[[458,556],[556,650],[854,986],[986,1118],[1250,1390],[1560,1612],[2520,2602],
    [2739,2825],[2933,2963],[2963,2993],[2993,3079],[3157,3190],[3190,3220],[3220,3250],
    [3504,3590],[3668,3698],[3698,3728],[3728,3758],[3758,3818],[3818,3878],[3878,3938],
    [3938,3998],[3998,4058],[4058,4118]],
  antennarch:[[0,163],[577,634],[634,691],[691,746],[746,801],[801,856],[856,909],
    [909,966],[966,1019],[1019,1074],[1074,1108],[1108,1232],[1431,1497],[1497,1590],
    [1590,1656],[1656,1722],[1722,1858],[1858,1989],[2203,2293],[2751,2847],[3126,3219],
    [3336,3370],[3487,3521],[3521,3581],[3581,3641],[3641,3701],[3701,3761],[3761,3821],
    [3821,3881],[3881,3941],[3941,4001]],
  hoarfrost_pane:[[0,50],[202,228],[671,781],[1119,1220],[1220,1319],[1319,1415],[1415,1501],
    [1501,1611],[1611,1697],[1697,1785],[1785,1896],[1957,2018],[2144,2232],[2232,2340],
    [2340,2428],[2428,2534],[2750,2788],[2788,2826],[2826,2884],[2884,2982],[2982,3060],
    [3060,3202],[3434,3494],[3494,3554],[3554,3614],[3614,3674],[3674,3734],[3734,3794],
    [3794,3854],[3854,3914]]
}

const additions={
  kaiser_unbroken:[[180,26],[60,28],[60,26]],mudmaw:[[420,25]],maul_granite:[[60,29],[300,30],[120,26]],
  old_fathom:[[60,25],[120,26]],proof:[[480,26],[60,30]],perfumoan:[[120,25],[120,26]],
  tonguesling:[[300,25],[60,26]],antennarch:[[420,25],[60,26]],hoarfrost_pane:[[480,29]]
}

for(const id of Object.keys(hashes))test(id+' keeps its source UVs and mounts all three editions',async()=>{
  const {g,m,source}=study('vendor20',id,hashes[id])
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
  const pack=({mudmaw:'station',proof:'attic',perfumoan:'attic',antennarch:'attic'})[id]??'loop'
  await checkMounts(id,pack,{points:source.pos.map(p=>new Vector3(...p)),indices:source.indices,includeGlass:true})
  const points=Array.from({length:position.count},(_,i)=>new Vector3().fromBufferAttribute(position,i))
  const base=new Set(points.filter(p=>p.y<1e-6).map(p=>p.x+','+p.z))
  assert.ok(base.size>=3,id+' needs a contact patch')
  await checkMounts(id,pack,{points,indices:g.index.array,includeGlass:true})
})
