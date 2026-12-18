import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import {gallery} from '../floor/cabinet-casts.js'
import {buildFloor} from '../floor/plan.js'
import {batchMesh} from './batch-mesh.mjs'

const hook=registerHooks({resolve(id,ctx,next){
  if(id==='three')return {url:new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href,shortCircuit:true}
  return next(id,ctx)
}})
const {finishGallery}=await import('../floor/gallery-finish.js')
hook.deregister()

function load(id){
  const file=readFileSync(new URL('../studies/neon/'+gallery[id],import.meta.url))
  const {pos,normals,indices,uv}=batchMesh(file,id,{emissive:id==='crinkleton'})
  const geometry=new T.BufferGeometry().setIndex(indices)
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos.flat(),3))
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normals.flat(),3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2))
  const material=new T.MeshStandardMaterial()
  finishGallery(id,geometry,material)
  assert.deepEqual(Array.from(geometry.index.array),indices)
  assert.deepEqual(Array.from(geometry.attributes.uv.array),uv.flat())
  return {geometry,material,pos}
}

test('Crinkleton keeps its foil grin, broad waist and three short feet below the red antennae',()=>{
  const {geometry,material,pos}=load('crinkleton')
  const shader={fragmentShader:T.ShaderLib.standard.fragmentShader}
  material.onBeforeCompile(shader)
  assert.match(shader.fragmentShader,/diffuseColor\.rgb \+= .*mouthPatch/)
  assert.match(shader.fragmentShader,/#include <emissivemap_fragment>/)
  assert.ok(material.metalness<.2)
  const {position,uv,color}=geometry.attributes
  const legs=[0,0,0],footHeights=[0,0,0]
  let before=0,after=0
  for(let i=0;i<position.count;i++){
    const u=uv.getX(i),v=1-uv.getY(i)
    if(u<.59&&v<.11){
      const leg=Math.floor(u/.2)
      legs[leg]=Math.max(legs[leg],pos[i][1])
      footHeights[leg]=Math.max(footHeights[leg],position.getY(i))
    }
    if(u>.59&&v>.635&&Math.abs(pos[i][1]-.37)<.02){
      before=Math.max(before,Math.abs(pos[i][0]))
      after=Math.max(after,Math.abs(position.getX(i)))
    }
    if(v>.23&&v<.45&&u<.44)assert.ok(color.getY(i)>1)
    if(v>.23&&v<.45&&u>.44&&u<.83)assert.equal(position.getY(i),pos[i][1])
  }
  for(const [i,h] of footHeights.entries())assert.ok(h>0&&h<legs[i]*.8)
  assert.ok(after>before*1.4)
})

test('the largest Crinkleton clears the entire wind-up button by at least 3 mm',()=>{
  // Front and back corners can pass even if an edge runs through the key.
  // Intersect every triangle with an expanded box enclosing the cylinder.
  const {accents,decorate}=buildFloor()
  const p=accents.filter(a=>a.model==='crinkleton').sort((a,b)=>b.size-a.size)[0]
  const prize=new T.Matrix4().makeRotationY(p.ry).scale(new T.Vector3().setScalar(p.size)).setPosition(p.x,p.y,p.z)
  let key,box
  function put(type,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
    if(type!=='rod'||w!==.198||h!==.112||Math.hypot(x-p.x,y-p.y,z-p.z)>.6)return
    key=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z)
    box=new T.Box3().setFromCenterAndSize(new T.Vector3(),new T.Vector3(w,h,d)).expandByScalar(.003)
  }
  decorate({put,box(){},ball(){},label(){}})
  assert.ok(key)
  const relative=key.invert().multiply(prize)
  const {geometry}=load('crinkleton')
  const points=geometry.attributes.position
  const local=Array.from({length:points.count},(_,i)=>new T.Vector3().fromBufferAttribute(points,i).applyMatrix4(relative))
  const indices=geometry.index.array,triangle=new T.Triangle()
  for(let i=0;i<indices.length;i+=3){
    triangle.set(local[indices[i]],local[indices[i+1]],local[indices[i+2]])
    assert.ok(!box.intersectsTriangle(triangle),'wind-up key at triangle '+i/3)
  }
})

test('Moplurk keeps two long corner fangs, small teeth, a low cap and an untouched tail and pack',()=>{
  const {geometry,pos}=load('ranger_gecko')
  const {position,color}=geometry.attributes
  const point=i=>new T.Vector3().fromBufferAttribute(position,i)
  // Compare maximum distances within a part, independent of the new pose.
  function span(from,to){
    let size=0
    for(let i=from;i<to;i++)for(let j=i+1;j<to;j++)size=Math.max(size,point(i).distanceTo(point(j)))
    return size
  }
  for(const base of [1737,1908]){
    const fang=span(base,base+31)
    for(let i=0;i<5;i++){
      const tooth=base+31+28*i
      assert.ok(fang>2.5*span(tooth,tooth+28))
    }
  }
  for(const iris of [2145,2385]){
    assert.ok(color.getX(iris)>color.getY(iris)&&color.getY(iris)>color.getZ(iris))
    assert.equal(color.getY(iris+66),1) // pupils
  }
  const cap=new T.Box3()
  for(let i=2727;i<2891;i++)cap.expandByPoint(point(i))
  assert.ok(cap.getSize(new T.Vector3()).y<.11)
  for(let i=0;i<position.count;i++)if(i<1343||i>=2891){
    assert.ok(point(i).distanceTo(new T.Vector3(...pos[i]))<1e-6)
  }
})

test('unknown releases are left alone and unexpected source topology blocks the edit',()=>{
  const geometry=new T.BoxGeometry(),material=new T.MeshStandardMaterial()
  finishGallery('vitreel',geometry,material)
  assert.equal(material.vertexColors,false)
  for(const id of ['crinkleton','ranger_gecko']){
    assert.throws(()=>finishGallery(id,geometry,material),/Unexpected Gallery mesh/)
    assert.equal(material.vertexColors,false)
  }
})
