import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {GLTFLoader} from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import {puzzleEnd} from '../floor/play-ends.js'
import {approved,cabinetPair,vendorSculpts9} from '../floor/cabinet-casts.js'
import {study} from './vendor-study.mjs'
import {castContacts} from './cast-contacts.mjs'

const hook=registerHooks({resolve(id,ctx,next){
  if(id==='three')return {url:new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href,shortCircuit:true}
  return next(id,ctx)
}})
const {castGeometry}=await import('../floor/drippet.js')
hook.deregister()

const hashes={
  frill_gulper:'8a71c47ceea96973',chitinarch:'0c3ff7f33ec0b8fc',arc_welder:'a721d47ad45b1e91',
  cube_savant:'a106188ce87fb714',strawhollow:'a09ed55b7396b326',scrapjaw:'e2b6b9e9c2018477',
  shield_hulk:'2fbc8f801c3fb68e',flesh_cabinet:'296ef5ef7d63bdf1',rope_pudding:'f706dd047753bc01'
}

test('the vendor9 comparison keeps other installed figures in place',()=>{
  assert.deepEqual(Object.keys(vendorSculpts9).sort(),Object.keys(hashes).sort())
  assert.deepEqual(cabinetPair('vendor9',false,['nightgrin']),{...vendorSculpts9,nightgrin:approved.nightgrin})
  assert.deepEqual(cabinetPair(null,false,['chitinarch']),{chitinarch:approved.chitinarch})
})

// From the real front pickup angle, each eye, jewel or arc must be the
// first surface hit by a ray aimed at the center of that part.
function visible(g,first,end){
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}))
  mesh.rotation.set(.105,-.31,0)
  mesh.updateMatrixWorld()
  const bounds=new T.Box3(),point=new T.Vector3()
  for(let i=first;i<end;i++)bounds.expandByPoint(point.fromBufferAttribute(g.attributes.position,i))
  const origin=bounds.getCenter(point).applyMatrix4(mesh.matrixWorld)
  origin.z+=2
  const [hit]=new T.Raycaster(origin,new T.Vector3(0,0,-1)).intersectObject(mesh,false)
  const i=hit?.face.a
  assert.ok(i>=first&&i<end,'range '+first+'–'+end+' hidden by '+i)
}

for(const id of Object.keys(hashes))test(id+' keeps its authored maps and fits its Gallery pose',()=>{
  const {g,m,source}=study('vendor9',id,hashes[id])
  const {position,uv,polish}=g.attributes
  const shader={vertexShader:'#include <begin_vertex>',
    fragmentShader:['map_fragment','normal_fragment_maps','emissivemap_fragment','aomap_fragment','opaque_fragment']
      .map(key=>'#include <'+key+'>').join('\n')}
  m.onBeforeCompile(shader)
  if(polish){
    assert.equal(polish.count,position.count)
    assert.match(shader.vertexShader,/glaze=polish/)
    assert.match(shader.fragmentShader,/reflect\(-sight,nonPerturbedNormal\)/)
    // Avoid interpolating incompatible finishes on a single triangle.
    for(let i=0;i<g.index.count;i+=3){
      const a=polish.getX(g.index.getX(i))
      assert.equal(a,polish.getX(g.index.getX(i+1)))
      assert.equal(a,polish.getX(g.index.getX(i+2)))
    }
  }
  if(id==='arc_welder'){
    assert.equal(g.index.count,3196*3)
    assert.ok(source.uv.every(([u])=>u>.008))
    for(let i=source.uv.length;i<uv.count;i++)assert.ok(uv.getX(i)>0&&uv.getX(i)<.008)
    const pos=Array.from({length:position.count},(_,i)=>new T.Vector3().fromBufferAttribute(position,i).toArray())
    const {groups}=castContacts({pos,indices:Array.from(g.index.array)})
    assert.equal(groups.filter(parts=>parts.length>1).length,1)
    assert.equal(groups.filter(parts=>parts.length===1).length,9)
    assert.equal(polish.array.filter(v=>v===4).length,9*60)
    visible(g,590,623)
  }else assert.deepEqual(Array.from(g.index.array),source.indices)
  if(id==='frill_gulper'){
    for(const i of [1181,1224,1310,1353])visible(g,i,i+43)
  }
  if(id==='chitinarch'){
    for(const i of [1754,1944,2134]){
      for(let j=i;j<i+70;j++)assert.ok(position.getY(j)>.23)
    }
  }
  if(id==='cube_savant')visible(g,2110,2317)
  if(id==='shield_hulk')for(const i of [3309,3352,3395])visible(g,i,i+43)
  if(id==='flesh_cabinet')visible(g,996,1129)
  if(id==='rope_pudding'){
    for(const map of ['map','normalMap','emissiveMap','aoMap']){
      assert.ok(shader.fragmentShader.includes('texture2D('+map+',clothUv),cheekMix)'),map)
    }
  }
})

test('Vessa keeps one hand-held wire frame without disturbing the interleaved packed cast',async()=>{
  const bytes=readFileSync(new URL('../scenery/attic.glb',import.meta.url))
  const data=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
  const {scene}=await new GLTFLoader().parseAsync(data,'')
  const toy=scene.children.find(o=>o.userData.model==='cube_savant')
  const original=castGeometry(toy,true)
  assert.equal(original,toy.geometry)
  const fitted=castGeometry(toy)
  assert.notEqual(fitted,original)
  original.computeBoundingBox()
  fitted.computeBoundingBox()
  assert.deepEqual(fitted.boundingBox,original.boundingBox)
  assert.equal(original.attributes.position.count,5141)
  assert.equal(original.attributes.position.data.stride,4)
  assert.equal(original.index.count,5268*3)
  // Twelve six-sided bars and eight octahedral corners.
  assert.equal(fitted.index.count,(5268+12*12+8*8)*3)
  assert.equal(fitted.attributes.position.count,5141+12*24+8*24)
  assert.equal(fitted.attributes.position.count,fitted.attributes.color.count)
  for(const key of ['position','color']){
    const a=original.attributes[key],b=fitted.attributes[key]
    assert.equal(a.itemSize,b.itemSize)
    assert.equal(a.normalized,b.normalized)
    for(let i=0;i<5141;i++)for(let j=0;j<a.itemSize;j++){
      assert.equal(b.getComponent(i,j),a.getComponent(i,j),key+' at '+i)
    }
  }
  for(let i=0;i<original.index.count;i++)assert.equal(fitted.index.getX(i),original.index.getX(i))
  for(let i=original.index.count;i<fitted.index.count;i++){
    const j=fitted.index.getX(i)
    assert.ok(j>=5141&&j<fitted.attributes.position.count)
  }
  // Any remaining shelf cage would render through the one in the GLB.
  let figures=0
  puzzleEnd({
    put(){},art(){},ball(){},label(){},logo(){},
    figure(model){if(model==='cube_savant')figures++},
    box(x,y,z,w,h,d){
      if(x>.4&&x<.73&&y>1.5&&y<1.74&&z>.19)assert.ok(Math.min(w,h,d)>.012)
    }
  })
  assert.equal(figures,1)
})
