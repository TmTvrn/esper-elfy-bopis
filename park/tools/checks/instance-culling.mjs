// Run with Node 22.15+ and the game's normal dependencies. No browser required.
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'

const three=new URL('../../../game/node_modules/three/build/three.module.js',import.meta.url)
const hook=registerHooks({resolve(id,ctx,next){
 return id==='three'?{url:three.href,shortCircuit:true}:next(id,ctx)
}})
const T=await import('three')
const {visibleInstances}=await import('../../src/render/visible-instances.mjs')
hook.deregister()

// A reflected group exercises the coordinate convention in both show rooms.
// Encode the original index as a color to detect any mix-up of props and paint.
const scene=new T.Scene(), group=new T.Group(), kit=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),512)
scene.add(group);group.add(kit);group.position.set(0,1.5,-13);group.scale.z=-1
const dummy=new T.Object3D()
for(let i=0;i<kit.count;i++){
 dummy.position.set(i%16-7.5,i%7-3,(i>>4)-12)
 dummy.scale.set(.2,.5,.4)
 dummy.rotation.y=i*.03
 dummy.updateMatrix()
 kit.setMatrixAt(i,dummy.matrix);kit.setColorAt(i,new T.Color().setRGB(i,.2,.9))
}
scene.updateMatrixWorld(true)
const visible=visibleInstances([kit]),fr=new T.Frustum(),cam=new T.PerspectiveCamera(62,16/9,.045,64)
const M=kit.instanceMatrix,C=kit.instanceColor
function restored(){
 assert.equal(kit.instanceColor,C);assert.equal(kit.instanceMatrix,M);assert.equal(kit.count,512);assert(kit.visible)
}
for(let i=0;i<64;i++){
 cam.position.set(i%2*8,2,10-i*.42)
 cam.lookAt(15*Math.sin(i*.249),i%6,-10)
 cam.updateMatrixWorld()
 fr.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 const expected=[]
 for(let j=0;j<kit.count;j++){
  const local=new T.Matrix4()
  kit.getMatrixAt(j,local)
  const sp=kit.geometry.boundingSphere.clone().applyMatrix4(local).applyMatrix4(kit.matrixWorld)
  if(fr.intersectsSphere(sp))expected.push(j)
 }
 for(let k=0;k<2;k++){
  visible(cam,()=>{
   if(!kit.visible)return assert.equal(expected.length,0)
   assert.equal(kit.count,expected.length)
   expected.forEach((id,n)=>{
    assert.equal(kit.instanceColor.getX(n),id)
    assert.equal(kit.instanceMatrix.array[n*16+14],M.array[id*16+14])
   })
  })
  restored()
 }
}
assert.throws(()=>visible(cam,()=>{throw new Error('test')}),/test/)
restored()

// Stand on either side of a slab with a central opening. Rays to every
// sampled point of every rejected sphere must cross a solid rectangle.
const slab=new T.Mesh()
slab.position.y=-.18
slab.userData.slab=[[-13,-2,11,32],[2,-2,11,32]]
scene.add(slab)
const leaf=new T.Mesh(new T.BoxGeometry(.25,.25,.25))
leaf.position.set(-6,-2,-10)
scene.add(leaf)
scene.updateMatrixWorld(true)
const masked=visibleInstances([kit],scene)
let rejected=0
for(const y of [6,-5,.06]){
 for(const x of [-5,0,5]){
  cam.position.set(x,y,1)
  cam.lookAt(0,0,-10)
  cam.updateMatrixWorld()
  const ids=()=>kit.visible?Array.from(kit.instanceColor.array.subarray(0,kit.count*3)).filter((_,j)=>j%3===0):[]
  const baseline=visible(cam,ids)
  slab.visible=false
  masked(cam,()=>{assert.deepEqual(ids(),baseline);assert(leaf.visible)})
  slab.visible=true
  masked(cam,()=>{
   const shown=new Set(ids())
   if(y===.06)assert.deepEqual([...shown],baseline)
   if(y===6&&x===-5)assert(!leaf.visible)
   for(const j of baseline){
    if(shown.has(j))continue
    rejected++
    const local=new T.Matrix4().fromArray(M.array,j*16)
    const s=kit.geometry.boundingSphere.clone().applyMatrix4(local).applyMatrix4(kit.matrixWorld)
    for(let a=0;a<32;a++){
     const point=new T.Vector3().setFromSphericalCoords(s.radius,Math.acos((a+.5)/16-1),a*2.4).add(s.center)
     const t=y/(y-point.y)
     assert(t>0&&t<1)
     const hit=cam.position.clone().lerp(point,t)
     assert(Math.abs(hit.x)>=2 && Math.abs(hit.x)<=13 && hit.z>=-30 && hit.z<=2)
    }
   }
  })
  assert(leaf.visible);restored()
 }
}
assert(rejected>100)
assert.throws(()=>masked(cam,()=>{throw new Error('interrupted')}),/interrupted/)
assert(leaf.visible);restored()
console.log('64 frusta, 9 slab views, '+rejected+' occluded spheres and all post-render state checks passed.')

// Kit detail is chosen for the largest visible member. Whether the draw
// finishes or throws, subsequent pick tests must see the authored mesh.
const beads=new T.InstancedMesh(new T.SphereGeometry(1,16,12),kit.material,64)
beads.name='seed'
const full=beads.geometry
const parent=new T.Group()
parent.add(beads)
for(let i=0;i<beads.count;i++){
 beads.setMatrixAt(i,new T.Matrix4().makeScale(.1,.1,.1).setPosition(0,0,i?-24:6))
 beads.setColorAt(i,new T.Color(0xffae43))
}
const detail=visibleInstances([beads])
const detailAt=(z,h)=>{
 cam.position.set(0,0,z)
 cam.lookAt(0,0,z-1)
 cam.updateMatrixWorld()
 const width=detail(cam,()=>beads.geometry.parameters.widthSegments,h)
 assert.equal(beads.geometry,full)
 return width
}
assert.equal(detailAt(0,720),8)
assert.equal(detailAt(0,2160),12)
assert.equal(detailAt(-18,720),12)
assert.equal(detailAt(7,720),16)
parent.scale.setScalar(2)
parent.updateMatrixWorld(true)
assert.equal(detailAt(14,720),16)
detailAt(0,720)
assert.throws(()=>detail(cam,()=>{assert.notEqual(beads.geometry,full);throw new Error('abort detail')}),/abort detail/)
assert.equal(beads.geometry,full)
assert.equal(beads.count,64)
console.log('Distant kit, foreground protection, display resolution, scaled parents and detail restoration passed.')
