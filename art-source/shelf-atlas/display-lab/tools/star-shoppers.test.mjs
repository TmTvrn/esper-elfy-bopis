import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Triangle,Vector3}=await import('three')
const {makeShopper}=await import('../floor/star-shoppers.js')
hooks.deregister()

const kinds=[0,1,2]
for(const kind of kinds){
  const customer=makeShopper(kind)
  test(customer.name+' stays inside the 70 × 120 cm cart at all sampled wheel and head angles',()=>{
    const box=new Box3()
    for(let step=0;step<=96;step++){
      const t=step*.25
      customer.userData.pose(t*.81,t)
      box.setFromObject(customer,true)
      assert.ok(box.min.x>=-.35 && box.max.x<=.35)
      assert.ok(box.min.z>=-.6 && box.max.z<=.6)
      assert.ok(box.max.y>=1.25 && box.max.y<=1.65)
      assert.ok(Math.abs(box.min.y)<.001,'tire tread left the ground at '+t)
    }
  })

  test(customer.name+' has low-poly indexed paint with five rigid parts',()=>{
    assert.equal(customer.children.length,5)
    let triangles=0
    for(const mesh of customer.children){
      assert.ok(mesh.isMesh && mesh.material.vertexColors)
      const {attributes:{position,color,normal},index}=mesh.geometry
      assert.equal(position.count,color.count)
      assert.equal(position.count,normal.count)
      for(const attr of [position,color,normal])assert.ok(attr.array.every(Number.isFinite))
      assert.ok(index.array.every(i=>i<position.count))
      assert.equal(index.count%3,0)
      triangles+=index.count/3
    }
    assert.ok(triangles>0 && triangles<10000,triangles+' triangles')
  })
}

test('the wheel arc matches translation, the head glances independently and reduced motion holds still',()=>{
  const o=makeShopper(0)
  const pose=(d,t,pause)=>{
    o.userData.pose(d,t,pause)
    o.updateMatrixWorld()
    return o.children.map(c=>c.matrixWorld.toArray())
  }
  const start=pose(0,0), moved=pose(.116*Math.PI/2,0)
  for(const i of [2,3]){
    const p=new Vector3(0,-1,0).applyQuaternion(o.children[i].quaternion)
    assert.ok(Math.abs(p.z+1)<1e-6)
  }
  assert.deepEqual(moved[0],start[0])
  assert.deepEqual(moved[1],start[1])
  assert.notDeepEqual(pose(0,1)[1],start[1])
  assert.deepEqual(pose(4,26,true),pose(0,0,true))
  assert.deepEqual(pose(.116*Math.PI/2,0),moved)
})

test('duplicate customers reuse geometry without sharing joints or moving their world roots',()=>{
  const a=makeShopper(2),b=makeShopper(2)
  a.position.set(2,0,-7)
  a.rotation.y=1
  const angles=b.children.map(c=>c.rotation.toArray())
  a.userData.pose(3,4)
  assert.deepEqual(a.position.toArray(),[2,0,-7])
  assert.equal(a.rotation.y,1)
  assert.deepEqual(b.children.map(c=>c.rotation.toArray()),angles)
  a.children.forEach((c,i)=>{
    assert.notEqual(c,b.children[i])
    assert.equal(c.geometry,b.children[i].geometry)
  })
})

test('the wrapped gift can rise clear of the cart and move sideways above the smaller passenger',()=>{
  for(const kind of kinds){
    const customer=makeShopper(kind)
    const {gift,pose}=customer.userData
    const rest=gift.position.clone()
    const lift=new Box3().setFromObject(gift,true)
    assert.ok(Math.abs(lift.min.y-.42)<1e-6)
    // Include the entire swept box at every height to the top of the
    // lift, then extend it across both sides of a checkout lane.
    lift.min.y+=1e-6 // The floor of the basket is the intended contact.
    lift.max.y+=.53
    const pass=lift.clone()
    pass.min.y=.95
    pass.min.x=-1
    pass.max.x=1
    customer.updateMatrixWorld()
    const triangle=new Triangle()
    for(const part of customer.children){
      if(part===gift)continue
      const {index,attributes:{position}}=part.geometry
      for(let i=0;i<index.count;i+=3){
        triangle.setFromAttributeAndIndices(position,index.getX(i),index.getX(i+1),index.getX(i+2))
        triangle.a.applyMatrix4(part.matrixWorld)
        triangle.b.applyMatrix4(part.matrixWorld)
        triangle.c.applyMatrix4(part.matrixWorld)
        assert.ok(!lift.intersectsTriangle(triangle),customer.name+' lift hits '+part.name+' face '+i/3)
        assert.ok(!pass.intersectsTriangle(triangle),customer.name+' belt transfer hits '+part.name+' face '+i/3)
      }
    }
    gift.position.y+=.53
    gift.position.x=.78
    pose(7.3,11)
    assert.equal(gift.position.y,rest.y+.53)
    assert.equal(gift.position.x,.78)
    assert.deepEqual(makeShopper(kind).userData.gift.position,rest)
  }
})

test('the three visitors have different local forms and Pellune springs back to rest',()=>{
  const party=kinds.map(makeShopper)
  assert.deepEqual(party.map(o=>o.name),['Pellune','Vellu','Lumae'])
  assert.equal(new Set(party.map(o=>o.children.find(c=>c.name==='Head').geometry)).size,3)
  const {pose}=party[0].userData
  const head=party[0].getObjectByName('Head')
  pose(0,0,true)
  const rest=head.position.y
  pose(1,.5)
  assert.ok(head.position.y>rest+.01)
  pose(4,1.6)
  assert.ok(head.position.y<rest)
  pose(4,1.6,true)
  assert.equal(head.position.y,rest)
})
