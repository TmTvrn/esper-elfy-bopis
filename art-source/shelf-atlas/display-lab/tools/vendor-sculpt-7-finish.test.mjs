import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {shadowShow} from '../floor/shadow-shelf.js'
import {batchMesh,checkMesh} from './batch-mesh.mjs'
import {castContacts} from './cast-contacts.mjs'
import {approved,cabinetPair,vendorSculpts7} from '../floor/cabinet-casts.js'

const hook=registerHooks({resolve(id,ctx,next){
  if(id==='three')return {url:new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href,shortCircuit:true}
  return next(id,ctx)
}})
const {finishCast}=await import('../floor/cast-finish.js')
hook.deregister()

const hashes={
  bell_jester:'3a34372f65e162b1',cinder_imp:'a5360e429166b53a',spiral_stitcher:'d2ca6bb6e55153d1',
  gear_widow:'783b9ac92d7dd889',tracewalker:'85e711a05e4bd7f1',shadow_twin:'c539b7ad4d2d6264',
  scythe_dancer:'dd8565ac8bab20c1',lantern_jackal:'f297dade7706b22f',spore_piper:'79ed1f7941a4d578'
}
const rows=a=>Array.from({length:a.count},(_,i)=>Array.from(a.array.subarray(i*a.itemSize,(i+1)*a.itemSize)))

test('the vendor7 option includes just these nine inputs over the installed floor',()=>{
  assert.deepEqual(Object.keys(vendorSculpts7).sort(),Object.keys(hashes).sort())
  assert.deepEqual(cabinetPair('vendor7',false,['apron_ghoul']),{...vendorSculpts7,apron_ghoul:approved.apron_ghoul})
  assert.deepEqual(cabinetPair(null,false,['spore_piper']),{spore_piper:approved.spore_piper})
})

function load(id){
  const file=vendorSculpts7[id]
  assert.equal(approved[id],file)
  const bytes=readFileSync(new URL('../studies/neon/'+file,import.meta.url))
  assert.equal(createHash('sha256').update(bytes).digest('hex').slice(0,16),hashes[id])
  const source=batchMesh(bytes,id)
  if(id==='gear_widow')assert.throws(()=>checkMesh(source),/duplicate directed edge at triangle 1998/)
  else checkMesh(source)
  const g=new T.BufferGeometry().setIndex(source.indices)
  g.setAttribute('position',new T.Float32BufferAttribute(source.pos.flat(),3))
  g.setAttribute('normal',new T.Float32BufferAttribute(source.normals.flat(),3))
  g.setAttribute('uv',new T.Float32BufferAttribute(source.uv.flat(),2))
  const m=new T.MeshStandardMaterial()
  finishCast(id,file,g,m,'vendor7')
  assert.equal(m.vertexColors,false)
  assert.deepEqual(Array.from(g.attributes.position.array),source.pos.flat())
  assert.deepEqual(Array.from(g.index.array),source.indices)
  finishCast(id,file,g,m)
  const {position,color,uv}=g.attributes
  assert.equal(m.vertexColors,true)
  assert.equal(color.count,position.count)
  assert.ok(color.array.every(v=>v>0&&Number.isFinite(v)))
  assert.deepEqual(Array.from(uv.array.subarray(0,source.uv.length*2)),source.uv.flat())
  return {g,m,source}
}

for(const id of Object.keys(vendorSculpts7))test(id+' preserves the raw study and limits the finish to the selected parts',()=>{
  const {g,m,source}=load(id)
  const {position,normal,uv,inlay}=g.attributes
  if(id==='spore_piper'){
    assert.equal(g.index.count,3*3598)
    const {groups}=castContacts({pos:rows(position),indices:Array.from(g.index.array)})
    // Two detached puffs and ten new motes share a single draw.
    assert.equal(groups.filter(parts=>parts.length===1).length,12)
    assert.equal(groups.filter(parts=>parts.length>1).length,1)
    assert.ok(source.uv.every(([u])=>u>.008))
    for(let i=source.uv.length;i<uv.count;i++)assert.ok(uv.getX(i)>0&&uv.getX(i)<.008)
  }else if(id==='gear_widow'){
    const reversed=[]
    for(let i=0;i<g.index.count;i+=3)if(g.index.getX(i)!==source.indices[i])reversed.push(i/3)
    const expected=[]
    for(const [first,last] of [[1998,2050],[2134,2394]])for(let j=first;j<=last;j+=4)expected.push(j,j+1)
    assert.deepEqual(reversed,expected)
    const ends=new Set(expected.flatMap(j=>source.indices.slice(3*j,3*j+3)))
    assert.equal(ends.size,174)
    for(const [i,n] of rows(normal).entries())assert.deepEqual(n,ends.has(i)?source.normals[i].map(v=>-v):source.normals[i])
  }else assert.deepEqual(Array.from(g.index.array),source.indices)
  if(id==='gear_widow'||id==='tracewalker'){
    assert.equal(inlay.count,position.count)
    const shader={vertexShader:'#include <begin_vertex>',fragmentShader:'#include <opaque_fragment>'}
    m.onBeforeCompile(shader)
    assert.match(shader.vertexShader,/alloy=inlay/)
    assert.match(shader.fragmentShader,/reflect\(-sight, normal\)/)
    for(let i=0;i<g.index.count;i+=3){
      const alloy=inlay.getX(g.index.getX(i))
      for(const j of [1,2])assert.equal(inlay.getX(g.index.getX(i+j)),alloy)
    }
  }
})

test('the three marionette lines reach both editions of Gallowsprig at the tips',async t=>{
  const data=readFileSync(new URL('../scenery/attic.glb',import.meta.url))
  const {scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
  const original=scene.children.find(o=>o.userData.model==='bell_jester')
  const lines=[]
  let placement
  shadowShow({
    box(){},ball(){},art(){},rotor(){},logo(){},
    figure(id,x,y,z,size,yaw){if(id==='bell_jester')placement={x,y,z,size,yaw}},
    put(type,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
      if(type!=='rod'||color!=='#dc276d'||x<=0)return
      const axis=new T.Vector3(0,1,0).applyEuler(new T.Euler(rx,ry,rz,'YXZ'))
      const from=new T.Vector3(x,y,z).addScaledVector(axis,-h*.5)
      lines.push({axis,from,h})
    }
  })
  assert.equal(lines.length,3)
  const {x,y,z,size,yaw}=placement
  for(const [name,g] of [['packed',original.geometry],['finished',load('bell_jester').g]]){
    const mesh=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}))
    mesh.position.set(x,y,z)
    mesh.rotation.y=yaw
    mesh.scale.setScalar(size)
    mesh.updateMatrixWorld()
    for(const {from,axis,h} of lines){
      const hit=new T.Raycaster(from,axis,0,h+.0001).intersectObject(mesh,false)[0]
      assert.ok(hit,name+' loose string')
      t.diagnostic(name+' string meets the surface '+((h-hit.distance)*1000).toFixed(2)+' mm from the end')
      assert.ok(Math.abs(h-hit.distance)<.006)
    }
  }
})
