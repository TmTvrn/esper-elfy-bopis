import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Euler,Matrix4,Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {buildFloor} from '../floor/plan.js'
import {buildWindow} from '../floor/show-windows.js'
import {checkViews} from './cast-sightlines.mjs'
import {approved,cabinetPair,vendorSculpts13} from '../floor/cabinet-casts.js'
import {study} from './vendor-study.mjs'
import {checkMounts} from './loft-mount.mjs'

const hashes={
  keening_slab:'ec334ec3167b5fba',kilnmouth:'48d1b16645023aac',polewrack:'c9a1b820f02e74c5',
  leechbloom:'b857c3c67fcd6535',stitchmirth:'8c60fd4e6762469d',strutcrest:'fdd976f14904a2f3',
  lurkgrin:'a6f79d0083fc8bd3',smogtusk:'68f72c9673e5a76e',rimebellow:'4c1d59e8f9d73c37'
}

test('the vendor13 comparison changes only these nine studies',()=>{
  assert.deepEqual(Object.keys(vendorSculpts13).sort(),Object.keys(hashes).sort())
  const others=['smoulderjaw','mab_milktooth','seam_stalker']
  const kept=Object.fromEntries(others.map(id=>[id,approved[id]]))
  assert.deepEqual(cabinetPair('vendor13',false,others),{...kept,...vendorSculpts13})
  assert.deepEqual(cabinetPair(null,false,['keening_slab']),{keening_slab:approved.keening_slab})
})

// Check each membrane, both poles, the furnace grilles, individual fangs,
// pupils and fingertips from the aisle as well as the pickup view.
const sightlines={
  keening_slab:[[690,766],[856,932],[1022,1098],[1188,1264],[1354,1430],[1520,1596]],
  kilnmouth:[[962,1010],[1010,1058],[1058,1106],[1106,1154],[1154,1202],[1202,1430],
    [3554,3614],[3614,3674],[3674,3734]],
  polewrack:[[183,295],[295,407],[1379,1403],[1763,1787]],
  leechbloom:[[150,211],[333,394],[805,839],[839,873],[873,907],[907,941],[941,975],[975,1009]],
  stitchmirth:[[422,465],[4644,4884],[3686,3774],[4382,4470]],
  strutcrest:[[0,524],[836,992],[1067,1142],[4574,4684]],
  lurkgrin:[[3992,4232],[4232,4472],[1323,1442],[2464,2517],[3317,3398]],
  smogtusk:[[727,1037],[1037,1347],[2079,2113],[2113,2147],[2147,2181],[2181,2215],
    [2215,2249],[2249,2283],[2283,2317]],
  rimebellow:[[1500,1524],[1524,1548],[1548,1572],[1572,1596],[1596,1620],[1620,1644],[1644,1668],[1668,1692]]
}

for(const id of Object.keys(hashes))test(id+' retains the Neon maps and seats all editions',async()=>{
  const {g,m,source}=study('vendor13',id,hashes[id])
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
  // Three brass rivets, a wide pupil and two slit pupils occupy the
  // free strip along the left of their respective source atlases.
  const extra=({kilnmouth:180,stitchmirth:240,lurkgrin:480})[id]??0
  assert.equal(g.index.count,source.indices.length+extra)
  assert.equal(uv.count,source.uv.length+extra)
  if(extra){
    assert.ok(source.uv.every(([u])=>u>.01))
    for(let i=source.uv.length;i<uv.count;i++){
      assert.ok(uv.getX(i)>0&&uv.getX(i)<.01)
      assert.equal(finish.getX(i),id==='kilnmouth'?3:13)
    }
  }
  const pack=({kilnmouth:'station',smogtusk:'station',leechbloom:'attic'})[id]??'loop'
  await checkMounts(id,pack,{points:source.pos.map(p=>new Vector3(...p)),indices:source.indices})
  const points=Array.from({length:position.count},(_,i)=>new Vector3().fromBufferAttribute(position,i))
  await checkMounts(id,pack,{points,indices:g.index.array})
})

// No wider collision boxes. Check the transformed corners of the new
// stages and each toy vertex against the existing walkable boundary.
test('the open book, curtain stages and bubble stand stay inside their footprints',async()=>{
  const {bays,world}=buildFloor()
  const bytes=readFileSync(new URL('../scenery/loop.glb',import.meta.url))
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  const measured=[]
  for(const id of [10,20,39]){
    const bay=bays.find(b=>+b.id===id)
    const solids=world.solids.filter(v=>v.area===bay.title&&v.minY===bay.y)
    const details=[],accents=[]
    buildWindow({details,accents,fixture:()=>({fixture:{},label(){}})},bay)
    function check({x,z},part){
      assert.ok(solids.some(b=>x>=b.minX&&x<=b.maxX&&z>=b.minZ&&z<=b.maxZ),part+' overhangs '+bay.title)
    }
    const point=new Vector3(),matrix=new Matrix4(),edge=[-.5,.5]
    for(const build of details)build({put(kind,x,y,z,w,h,d,tint,rx=0,ry=0,rz=0){
      matrix.makeRotationFromEuler(new Euler(rx,ry,rz,'YXZ')).scale(point.set(w,h,d)).setPosition(x,y,z)
      for(const i of edge)for(const j of edge)for(const k of edge)check(point.set(i,j,k).applyMatrix4(matrix),kind)
    }})
    for(const {model,x,y,z,ry,size} of accents){
      if(!(model in hashes))continue
      measured.push(model)
      matrix.makeRotationY(ry).scale(point.setScalar(size)).setPosition(x,y,z)
      const {g,source}=study('vendor13',model,hashes[model])
      const packed=scene.children.find(p=>p.userData.model===model)
      for(const v of source.pos)check(point.fromArray(v).applyMatrix4(matrix),model)
      for(const g0 of [packed.geometry,g]){
        const pos=g0.attributes.position
        for(let i=0;i<pos.count;i++)check(point.fromBufferAttribute(pos,i).applyMatrix4(matrix),model)
      }
    }
  }
  assert.deepEqual(measured.sort(),['keening_slab','lurkgrin','rimebellow','stitchmirth'])
})
