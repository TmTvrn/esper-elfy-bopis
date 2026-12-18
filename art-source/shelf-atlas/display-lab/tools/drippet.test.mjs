import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Vector3,Raycaster,Mesh,MeshBasicMaterial}=await import('three')
const {drippet,castGeometry}=await import('../floor/drippet.js')
hooks.deregister()

const g=drippet(),{position,color}=g.attributes
test('Gallery 14 fits the original shelf envelope at less than a third of the triangles',()=>{
  const {min,max}=g.boundingBox
  assert.equal(min.y,0)
  assert.equal(max.y,1)
  assert.equal(min.x,-max.x)
  assert.equal(min.z,-max.z)
  assert.ok(max.x<=.420607 && max.z<=.355877)
  assert.ok(g.index.count<23189)
  assert.equal(position.count,color.count)
  assert.ok(position.array.every(Number.isFinite))
  assert.ok(color.array.every(c=>c>=0 && c<=1))
})

test('every shell closes with consistently wound, nondegenerate triangles',()=>{
  const edges=new Map()
  const point=i=>new Vector3().fromBufferAttribute(position,i)
  for(let k=0;k<g.index.count;k+=3){
    const [a,b,c]=g.index.array.subarray(k,k+3)
    assert.ok(Math.max(a,b,c)<position.count)
    assert.ok(point(b).sub(point(a)).cross(point(c).sub(point(a))).lengthSq()>1e-17,'thin at '+k/3)
    for(const [u,v] of [[a,b],[b,c],[c,a]]){
      const key=Math.min(u,v)+'/'+Math.max(u,v)
      if(!edges.has(key))edges.set(key,[])
      edges.get(key).push(u<v?1:-1)
    }
  }
  const incorrect=Array.from(edges).filter(([,v])=>v.length!==2||v[0]===v[1])
  assert.equal(incorrect.length,0,JSON.stringify(incorrect.slice(0,12)))
})

test('face has a solid surface through the eyes, nose and mouth from three angles',()=>{
  const toy=new Mesh(g,new MeshBasicMaterial())
  const ray=new Raycaster()
  for(const angle of [-.3,0,.3]){
    toy.rotation.y=angle
    toy.updateMatrixWorld()
    for(let j=0;j<36;j++)for(let i=-8;i<=8;i++){
      const y=.4+j*.0095,x=.245*(y-.345)-.022+i*.011
      ray.set(new Vector3(x,y,1),new Vector3(0,0,-1))
      assert.ok(ray.intersectObject(toy).length,'hole at '+[x,y,angle])
    }
  }
})

test('original mode returns the imported mesh and Skewshade retains its packed cast',()=>{
  const toy={userData:{model:'wax_wailer'},geometry:{}}
  assert.equal(castGeometry(toy,true),toy.geometry)
  assert.equal(castGeometry(toy).index.count,g.index.count)
  toy.userData.model='stripe_grinner'
  assert.equal(castGeometry(toy),toy.geometry)
})

test('a painted cast replaces both parts only in the custom edition, independent of pack order',()=>{
  const model='wax_wailer'
  const shell={userData:{model,glass:true},geometry:{}}
  const body={userData:{model},geometry:{}}
  for(const pair of [[body,shell],[shell,body]]){
    const sculpt=pair.map(part=>castGeometry(part)).filter(Boolean)
    assert.equal(sculpt.length,1)
    assert.equal(sculpt[0].index.count,g.index.count)
    for(const part of pair)assert.equal(castGeometry(part,true),part.geometry)
  }
  const untouched={userData:{model:'uncast',glass:true},geometry:{}}
  assert.equal(castGeometry(untouched),untouched.geometry)
})
