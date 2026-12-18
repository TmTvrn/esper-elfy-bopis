import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Matrix4,Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {buildFloor} from '../floor/plan.js'
import {castStudy} from './loft-check.mjs'
import {checkViews} from './cast-sightlines.mjs'
import {approved,cabinetPair,vendorSculpts14} from '../floor/cabinet-casts.js'
import {study} from './vendor-study.mjs'
import {checkMounts} from './loft-mount.mjs'

const hashes={
  dispensary_kiosk:'9daa76fd1280904a',hark_ninefold:'c81d3b3bc1e61298',trice_fulgur:'0a0985963d35eb3d',
  bijou_elytra:'e4e3e3185c53ce91',dame_thornveil:'2050a93ab66e74a5',frizz_carder:'bb125f04962501e8',
  plumb_deepwell:'5ec8520b2765de85',wickwarden_tallow:'c3a848fe72a1a953',yolk:'21f05bbe73aa674c'
}

test('the vendor14 comparison changes only these nine studies',()=>{
  assert.deepEqual(Object.keys(vendorSculpts14).sort(),Object.keys(hashes).sort())
  const others=['matron_clutch','mab_milktooth','seam_stalker','lurkgrin']
  const kept=Object.fromEntries(others.map(id=>[id,approved[id]]))
  assert.deepEqual(cabinetPair('vendor14',false,others),{...kept,...vendorSculpts14})
  assert.deepEqual(cabinetPair(null,false,['hark_ninefold']),{hark_ninefold:approved.hark_ninefold})
})

const sightlines={
  dispensary_kiosk:[[768,792],[960,1090],[1090,1220],[1220,1350],[1350,1480],[1480,1610],[1706,1730],
    [3496,3522],[4184,4244],[4244,4304],[4304,4364],[4364,4424]],
  hark_ninefold:[[118,151],[151,184],[229,299],[655,709],[709,763],[1349,1428]],
  trice_fulgur:[[0,102],[2341,2546],[3498,3701],[3701,3776],[3776,3851],[3851,3926]],
  bijou_elytra:[[0,133],[418,451],[511,544],[672,705],[1325,1382],
    [2833,2896],[2896,2959],[2959,3022],[3022,3085],[3085,3148]],
  dame_thornveil:[[0,115],[1499,1523],[1867,1891],[2683,3031],[3533,3877],
    [6749,6809],[6809,6869],[6869,6929],[6929,6989],[6989,7049]],
  frizz_carder:[[178,264],[264,350],[1297,1332],[1520,1557],[1686,1726],[1910,1951],
    [4424,4448],[4880,4904],[4928,4952],[5360,5384]],
  plumb_deepwell:[[257,279],[279,301],[301,323],[323,345],[1371,1424],[2948,3008],[3008,3068]],
  wickwarden_tallow:[[1492,1562],[1562,1632],[1632,1702],[1702,1772],[2320,2590],
    [2952,3012],[3012,3072],[3072,3132]],
  yolk:[[185,249],[249,313],[313,377],[377,403],[737,798],[798,859],[859,920],[920,981],[1902,1962],[1962,2022]]
}

// Extra islands for the frame rivets, necklace, spark strips, harness
// buckles, three embers and Yolk's two sculpted nostrils.
const additions={
  dispensary_kiosk:[[240,1]],dame_thornveil:[[60,16],[240,1]],frizz_carder:[[960,19]],
  plumb_deepwell:[[120,1]],wickwarden_tallow:[[180,24]],yolk:[[120,26]]
}

for(const id of Object.keys(hashes))test(id+' keeps its source UVs and mounts all three editions',async()=>{
  const {g,m,source}=study('vendor14',id,hashes[id])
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
  const pack=({hark_ninefold:'station',plumb_deepwell:'station',bijou_elytra:'attic',
    dame_thornveil:'attic',wickwarden_tallow:'attic'})[id]??'loop'
  await checkMounts(id,pack,{points:source.pos.map(p=>new Vector3(...p)),indices:source.indices,includeGlass:true})
  const points=Array.from({length:position.count},(_,i)=>new Vector3().fromBufferAttribute(position,i))
  await checkMounts(id,pack,{points,indices:g.index.array,includeGlass:true})
})

// Both the packed and the new hatchling used to cross the lower tip of
// the hanging cocoon. Include the packed eggshell and both silhouettes
// of Chrysalis. The gap faces the aisle along the world's negative X.
test('Yolk clears Chrysalis and stays behind the edge of the nursery',async()=>{
  const {accents,world}=buildFloor()
  const cocoon=accents.find(a=>a.model==='chrysalis')
  const egg=accents.find(a=>a.model==='yolk'&&a.display===cocoon.display)
  const stand=world.solids.find(s=>s.area==='Hatchwood'&&s.minY<egg.y&&s.maxY>egg.y
    &&s.minX<egg.x&&s.maxX>egg.x&&s.minZ<egg.z&&s.maxZ>egg.z)
  const vectors=p=>Array.from({length:p.count},(_,i)=>new Vector3().fromBufferAttribute(p,i))
  async function packed(pack,id){
    const b=readFileSync(new URL('../scenery/'+pack+'.glb',import.meta.url))
    const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')
    const parts=scene.children.filter(m=>m.userData.model===id)
    if(id==='yolk')assert.ok(parts.some(m=>m.userData.glass))
    return parts.flatMap(m=>vectors(m.geometry.attributes.position))
  }
  function bounds({x,y,z,ry,size},points){
    assert.ok(points.length)
    const matrix=new Matrix4().makeRotationY(ry).scale(new Vector3().setScalar(size)).setPosition(x,y,z)
    return new Box3().setFromPoints(points.map(p=>p.clone().applyMatrix4(matrix)))
  }
  const {g,source}=study('vendor14','yolk',hashes.yolk)
  const sets=[await packed('loop','yolk'),source.pos.map(p=>new Vector3(...p)),vectors(g.attributes.position)]
  const behind=[await packed('attic','chrysalis'),castStudy('chrysalis','attic').points]
  const limit=Math.min(...behind.map(points=>bounds(cocoon,points).min.x))
  for(const points of sets){
    const box=bounds(egg,points)
    assert.ok(box.max.x<limit-.01)
    assert.ok(box.min.x>stand.minX&&box.min.z>stand.minZ&&box.max.z<stand.maxZ)
  }
})
