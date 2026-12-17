import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import {batchMesh,checkMesh} from './batch-mesh.mjs'
import {approved,vendors} from '../floor/cabinet-casts.js'

const hook=registerHooks({resolve(id,ctx,next){
  if(id==='three')return {url:new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href,shortCircuit:true}
  return next(id,ctx)
}})
const {finishCast}=await import('../floor/cast-finish.js')
hook.deregister()

// The hash binds the per-shell finish to the export it was reviewed on.
// Exercise both paths before testing any details specific to one character.
export function study(query,id,hash,expectedIssue){
  const file=vendors[query][id]
  assert.equal(approved[id],file)
  const bytes=readFileSync(new URL('../studies/neon/'+file,import.meta.url))
  assert.equal(createHash('sha256').update(bytes).digest('hex').slice(0,16),hash)
  const source=batchMesh(bytes,id)
  if(expectedIssue)assert.throws(()=>checkMesh(source),expectedIssue)
  else checkMesh(source)
  const g=new T.BufferGeometry().setIndex(source.indices)
  g.setAttribute('position',new T.Float32BufferAttribute(source.pos.flat(),3))
  g.setAttribute('normal',new T.Float32BufferAttribute(source.normals.flat(),3))
  g.setAttribute('uv',new T.Float32BufferAttribute(source.uv.flat(),2))
  const m=new T.MeshStandardMaterial()
  finishCast(id,file,g,m,query)
  assert.equal(m.vertexColors,false)
  assert.deepEqual(Array.from(g.attributes.position.array),source.pos.flat())
  assert.deepEqual(Array.from(g.index.array),source.indices)
  assert.deepEqual(Array.from(g.attributes.uv.array),source.uv.flat())
  assert.deepEqual(Array.from(g.attributes.normal.array),source.normals.flat())
  finishCast(id,file,g,m)
  const {position,color,uv}=g.attributes
  assert.equal(m.vertexColors,true)
  assert.equal(color.count,position.count)
  assert.ok(color.array.every(v=>v>0&&Number.isFinite(v)))
  assert.deepEqual(Array.from(uv.array.subarray(0,source.uv.length*2)),source.uv.flat())
  return {g,m,source}
}
