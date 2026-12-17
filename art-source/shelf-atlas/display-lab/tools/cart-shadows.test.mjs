import assert from 'node:assert/strict'
import test from 'node:test'
import {registerHooks} from 'node:module'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hook=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Matrix4,Scene}=await import('three')
const {starPostTraffic}=await import('../floor/shopper-parade.js')
hook.deregister()

function setup(reduced){
  const scene=new Scene(),parked=[]
  const traffic=starPostTraffic(scene,reduced,g=>parked.push(g))
  const shadow=scene.getObjectByName('Cart shadows')
  const rolling=shadow.parent.children.filter(o=>o.userData.gift)
  return {traffic,shadow,parked,carts:[...parked,...rolling]}
}

test('one transparent batch has four feathered tire contacts and no opaque floor patch',()=>{
  const {shadow,traffic,carts}=setup(true)
  assert.ok(shadow.isInstancedMesh && shadow.material.transparent)
  assert.equal(shadow.material.depthWrite,false)
  assert.equal(shadow.count,0)
  traffic.enable(true)
  traffic.draw(.5)
  assert.equal(shadow.count,carts.length)
  const {attributes:{position,color},index}=shadow.geometry
  assert.equal(color.itemSize,4)
  assert.ok(index.count/3<=150)
  const contacts=[]
  for(let i=0;i<position.count;i++){
    const alpha=color.getW(i)
    assert.ok(alpha>=0 && alpha<.6)
    assert.ok(position.getY(i)>0 && position.getY(i)<.003)
    if(alpha>.5)contacts.push([position.getX(i),position.getZ(i)])
  }
  assert.equal(contacts.length,4)
  for(const x of [-.26,.26])for(const z of [-.34,.34]){
    assert.ok(contacts.some(([u,v])=>Math.hypot(u-x,v-z)<1e-6))
  }
})

test('shadows follow every deck, turn and interpolated checkout step, including culling and the traffic switch',()=>{
  const {traffic,shadow,carts,parked}=setup(false)
  traffic.enable(true)
  const m=new Matrix4()
  for(let i=0;i<1800;i++){
    traffic.step(1/60)
    if(i%17)continue
    parked[1].visible=i<600 || i>1200
    traffic.draw((i%11)/10)
    let count=0
    for(const cart of carts)if(cart.visible){
      shadow.getMatrixAt(count++,m)
      cart.updateMatrix()
      assert.ok(m.elements.every((v,j)=>Math.abs(v-cart.matrix.elements[j])<2e-6))
    }
    assert.equal(shadow.count,count)
  }
  traffic.enable(false)
  assert.equal(shadow.parent.visible,false)
  const last=shadow.instanceMatrix.version
  traffic.step(1/60)
  traffic.draw(.5)
  assert.equal(shadow.instanceMatrix.version,last)
})
