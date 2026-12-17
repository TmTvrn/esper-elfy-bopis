import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {conflicts,report} from './check-vendor-mesh.mjs'

const shape={pos:[[0,0,0],[1,0,0],[0,1,0],[0,0,1],[0,0,0],[1,0,0]],
  indices:[0,2,1,4,5,3,1,2,3,2,4,3]}
test('weld split UV vertices, then identify equally directed, open and shared edges',()=>{
  assert.deepEqual(conflicts(shape),[])
  const indices=shape.indices.slice()
  indices[1]=1;indices[2]=2
  const wrong=conflicts({...shape,indices})
  assert.equal(wrong.length,3)
  assert.ok(wrong.every(e=>e.kind==='same direction'&&e.faces.includes(0)))
  const missing=conflicts({...shape,indices:indices.slice(3)})
  assert.equal(missing.length,3)
  assert.ok(missing.every(e=>e.kind==='open'))
  const extra=conflicts({...shape,indices:[...shape.indices,0,2,1]})
  assert.equal(extra.length,3)
  assert.ok(extra.every(e=>e.kind==='non-manifold'))
})
const file=id=>readFileSync(new URL('../studies/neon/vendor-art/sculpts/'+id+'/'+id+'.glb',import.meta.url))
test('show the untouched zipper failure and pass its healthy batch mate',()=>{
  assert.throws(()=>report(file('zippermaw'),'zippermaw'),/same direction · triangles [^\n]*1952/)
  assert.ok(report(file('mercury_juggler'),'mercury_juggler').triangles>0)
})
