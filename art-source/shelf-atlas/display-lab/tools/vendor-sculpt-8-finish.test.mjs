import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import {approved,cabinetPair,vendorSculpts8} from '../floor/cabinet-casts.js'
import {castContacts} from './cast-contacts.mjs'
import {study} from './vendor-study.mjs'

const hashes={
  horned_hulk:'63b78a6ccfa0a243',tar_glutton:'f81819cd0cdaed02',scrollforge:'254d353a97df50de',
  star_gloom:'5310420409b1e21d',maw_maiden:'2a36e085f8743107',barbel_sage:'c4395a1f81ca8b80',
  grin_sack:'cfa9cde35ff0c022',nightgrin:'33ade701682e736c',shalegrin:'6a0dfdd73a6f4a22'
}

test('the vendor8 comparison leaves other installed figures in place',()=>{
  assert.deepEqual(Object.keys(vendorSculpts8).sort(),Object.keys(hashes).sort())
  assert.deepEqual(cabinetPair('vendor8',false,['bell_jester']),{...vendorSculpts8,bell_jester:approved.bell_jester})
  assert.deepEqual(cabinetPair(null,false,['maw_maiden']),{maw_maiden:approved.maw_maiden})
})

for(const id of Object.keys(hashes))test(id+' keeps its authored maps and fits its Gallery pose',()=>{
  const {g,m,source}=study('vendor8',id,hashes[id])
  const {position,uv,tar}=g.attributes
  const vertex=i=>new T.Vector3().fromBufferAttribute(position,i)
  if(id==='tar_glutton'||id==='horned_hulk'){
    assert.equal(g.index.count,(id==='tar_glutton'?3796:3284)*3)
    assert.ok(source.uv.every(([u])=>u>.008))
    for(let i=source.uv.length;i<uv.count;i++)assert.ok(uv.getX(i)>0&&uv.getX(i)<.008)
    const pos=Array.from({length:position.count},(_,i)=>vertex(i).toArray())
    const {groups}=castContacts({pos,indices:Array.from(g.index.array)})
    assert.equal(groups.filter(parts=>parts.length>1).length,1)
    assert.equal(groups.filter(parts=>parts.length===1).length,id==='tar_glutton'?7:0)
    if(id==='tar_glutton'){
      // The tar and the six knuckles use different shading within one draw.
      assert.equal(tar.count,position.count)
      assert.equal(tar.array.filter(v=>v===2).length,6*60)
      const shader={vertexShader:'#include <begin_vertex>',fragmentShader:'#include <opaque_fragment>'}
      m.onBeforeCompile(shader)
      assert.match(shader.vertexShader,/gloss=tar/)
      assert.match(shader.fragmentShader,/reflect\(-sight,normal\)/)
    }
  }else assert.deepEqual(Array.from(g.index.array),source.indices)
  if(id==='maw_maiden'){
    // All eighteen tooth tips move toward the window, while the tongue stays put.
    for(const i of [501,541,581,625,669,713,755,795,835,875,915,957,999,1041,1085,1125,1165,1205]){
      assert.ok(position.getZ(i+4)>source.pos[i+4][2]+.02)
    }
    for(let i=1245;i<1363;i++)assert.deepEqual(vertex(i).toArray(),source.pos[i])
  }
  if(id==='star_gloom'){
    // Look through the real star at the front pickup angle. Adjacent rays
    // must hit the torso, so an off-screen or missing body cannot pass.
    const center=new T.Vector3()
    for(let i=0;i<20;i++)center.add(vertex(907+Math.ceil(4.5*i)))
    center.divideScalar(20)
    const body=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}))
    body.rotation.set(.105,-.31,0)
    body.updateMatrixWorld()
    center.applyMatrix4(body.matrixWorld)
    function hits(x,y){
      const origin=center.clone().add(new T.Vector3(x,y,2))
      return new T.Raycaster(origin,new T.Vector3(0,0,-1)).intersectObject(body,false).length
    }
    assert.equal(hits(0,0),0)
    for(const x of [-.108,.108])assert.ok(hits(x,0)>0)
  }
})
