import assert from 'node:assert/strict'
import test from 'node:test'
import {BufferGeometry,Float32BufferAttribute,Group,Mesh} from '../../../../game/node_modules/three/build/three.module.js'
import {audit,measure} from './mesh-audit.mjs'

test('the Loop baselines decode their normalized coordinates without generating normals or UVs',async()=>{
  const reports=await audit(new URL('../scenery/loop.glb',import.meta.url),['mab_milktooth','seam_stalker'])
  assert.deepEqual(reports.map(r=>r.triangles),[7024,1630])
  for(const r of reports){
    assert.equal(r.bounds.max[1],1)
    assert.equal(r.floorOffset,0)
    assert.equal(r.invalidIndices+r.zeroArea+r.nonfinitePositions,0)
    assert.equal(r.parts[0].normals,false)
    assert.equal(r.parts[0].uv,false)
    assert.ok(r.parts[0].attributes.color)
  }
})

function triangle(){
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute([0,0,0,1,0,0,0,1,0],3))
  return new Mesh(geometry)
}

test('mesh bounds and pivot include ancestor transforms and exclude unreferenced vertices',()=>{
  const root=new Group(),part=triangle()
  root.add(part)
  root.position.set(2,-5,1)
  root.scale.set(2,3,4)
  part.position.set(1,2,3)
  part.geometry.setAttribute('position',new Float32BufferAttribute([0,0,0,1,0,0,0,1,0,77,88,99],3))
  part.geometry.setIndex([0,1,2])
  const result=measure(part)
  assert.deepEqual(result.pivot,[4,1,13])
  assert.deepEqual(result.bounds,{min:[4,1,13],max:[6,4,13]})
  assert.equal(result.floorOffset,1)
  assert.equal(result.triangles,1)
  assert.equal(result.zeroArea,0)
})

test('invalid indices, collapsed faces and attribute faults stay separate',()=>{
  const part=triangle(),g=part.geometry
  g.setIndex([0,0,1,0,1,7,1,2,0,0])
  g.setAttribute('normal',new Float32BufferAttribute([0,0,0,NaN,1,0,0,1,0],3))
  g.setAttribute('uv',new Float32BufferAttribute([0,0,1,0],2))
  const result=measure(part),p=result.parts[0]
  assert.equal(result.zeroArea,1)
  assert.equal(result.invalidIndices,1)
  assert.equal(p.trailingIndices,1)
  assert.ok(p.normals&&p.uv)
  assert.equal(p.attributes.normal.zeroVectors,1)
  assert.equal(p.attributes.normal.nonfinite,1)
  assert.equal(p.attributes.uv.countMismatch,true)
  g.attributes.position.setX(0,Infinity)
  assert.equal(measure(part).nonfinitePositions,1)
})

test('non-indexed triangles collapse when the transform flattens an axis',()=>{
  const part=triangle()
  part.scale.y=0
  assert.equal(measure(part).zeroArea,1)
})
