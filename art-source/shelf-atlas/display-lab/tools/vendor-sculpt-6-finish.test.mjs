import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import {batchMesh,checkMesh} from './batch-mesh.mjs'
import {castContacts} from './cast-contacts.mjs'
import {approved,cabinetPair,vendorSculpts6} from '../floor/cabinet-casts.js'

const hook=registerHooks({resolve(id,ctx,next){
  if(id==='three')return {url:new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href,shortCircuit:true}
  return next(id,ctx)
}})
const {finishCast}=await import('../floor/cast-finish.js')
hook.deregister()

const hashes={
  mercury_juggler:'df8095025f518b5e',zippermaw:'3b063d900cd77454',gullet_chemist:'202cb341eea995cc',
  keg_bruiser:'4de238dc035ec94d',rivet_brute:'ee4c7e586ed08969',tide_reeler:'d762a65d0e9cad0e',
  bubble_wisp:'4636898bda383a7b'
}
const detached={
  mercury_juggler:{count:8,triangles:3404,uvPrefix:2018},
  tide_reeler:{count:9,triangles:3138},
  bubble_wisp:{count:3,triangles:3516}
}
const rows=a=>Array.from({length:a.count},(_,i)=>Array.from(a.array.subarray(i*a.itemSize,(i+1)*a.itemSize)))

test('the vendor6 option includes just these seven inputs over the installed floor',()=>{
  assert.deepEqual(Object.keys(vendorSculpts6).sort(),Object.keys(hashes).sort())
  assert.deepEqual(cabinetPair('vendor6',false,['apron_ghoul']),{...vendorSculpts6,apron_ghoul:approved.apron_ghoul})
  assert.deepEqual(cabinetPair(null,false,['tide_reeler']),{tide_reeler:approved.tide_reeler})
})

for(const [id,file] of Object.entries(vendorSculpts6))test(id+' retains the raw study and accounts for each airborne part',()=>{
  assert.equal(approved[id],file)
  const bytes=readFileSync(new URL('../studies/neon/'+file,import.meta.url))
  assert.equal(createHash('sha256').update(bytes).digest('hex').slice(0,16),hashes[id])
  const source=batchMesh(bytes,id)
  if(id==='zippermaw')assert.throws(()=>checkMesh(source),/duplicate directed edge at triangle 1952/)
  else checkMesh(source)
  const g=new T.BufferGeometry().setIndex(source.indices)
  g.setAttribute('position',new T.Float32BufferAttribute(source.pos.flat(),3))
  g.setAttribute('normal',new T.Float32BufferAttribute(source.normals.flat(),3))
  g.setAttribute('uv',new T.Float32BufferAttribute(source.uv.flat(),2))
  const m=new T.MeshStandardMaterial()
  finishCast(id,file,g,m,'vendor6')
  assert.equal(m.vertexColors,false)
  assert.deepEqual(Array.from(g.attributes.position.array),source.pos.flat())
  assert.deepEqual(Array.from(g.index.array),source.indices)
  finishCast(id,file,g,m)
  const {position,color,uv}=g.attributes
  assert.equal(m.vertexColors,true)
  assert.equal(color.count,position.count)
  assert.ok(color.array.every(v=>v>0&&Number.isFinite(v)))
  const effect=detached[id]
  const prefix=effect?.uvPrefix??source.uv.length
  assert.deepEqual(Array.from(uv.array.subarray(0,prefix*2)),source.uv.slice(0,prefix).flat())
  if(effect){
    assert.equal(g.index.count,3*effect.triangles)
    const {groups}=castContacts({pos:rows(position),indices:Array.from(g.index.array)})
    assert.equal(groups.filter(parts=>parts.length===1).length,effect.count)
    assert.equal(groups.filter(parts=>parts.length>1).length,1)
    const shader={fragmentShader:'#include <opaque_fragment>'}
    m.onBeforeCompile(shader)
    assert.match(shader.fragmentShader,/nonPerturbedNormal/)
    if(id==='bubble_wisp')assert.match(shader.fragmentShader,/discard/)
  }else if(id==='zippermaw'){
    const reversed=[]
    for(let i=0;i<g.index.count;i+=3)if(g.index.getX(i)!==source.indices[i])reversed.push(i/3)
    assert.deepEqual(reversed,[1952,2016,2688,2940].flatMap(first=>Array.from({length:16},(_,i)=>first+i)))
  }else assert.deepEqual(Array.from(g.index.array),source.indices)
  // On all three sets of jaws the crowns now extend beyond the lips.
  const rowsById={zippermaw:[857,993,1129],gullet_chemist:[861,1013,1133],keg_bruiser:[1175,1311,1481]}
  if(rowsById[id]){
    const [first,middle,last]=rowsById[id]
    for(const [a,b] of [[first,middle],[middle,last]]){
      const front=Math.max(...source.pos.slice(a,b).map(p=>p[2]))
      assert.ok(Math.max(...Array.from({length:b-a},(_,i)=>position.getZ(a+i)))>front+.002)
    }
  }
})
