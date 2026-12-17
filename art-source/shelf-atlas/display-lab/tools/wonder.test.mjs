import assert from 'node:assert/strict'
import test from 'node:test'
import { registerHooks } from 'node:module'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Scene,Vector3}=await import('three')
const {addWonder}=await import('../floor/wonder.js')
hooks.deregister()

const scene=new Scene(), tick=addWonder(scene,0,20)
const find=name=>scene.getObjectByName(name)
const gems=find('Passenger colors'), lamps=find('Rim lights'),stars=find('Tread stars')
const pods=lamps.parent.children.filter(c=>!c.isInstancedMesh)
const start=(Math.PI/2-.185)*54/(2*Math.PI)
const color=(mesh,i)=>mesh.instanceColor.array.slice(i*3,i*3+3)
function lit(){
  return Array.from({length:8},(_,i)=>Math.max(...color(gems,i))>.45)
}

test('each rider meets the mint wave and adds its own light on both faces',()=>{
  const colors=new Set()
  for(let i=0;i<8;i++){
    const time=start+i*54/8, rider=(8-i)%8
    tick(time)
    const pos=pods[rider].getWorldPosition(new Vector3())
    assert.ok(Math.abs(pos.x)<1e-6 && pos.y>10)
    const [r,g,b]=color(lamps,rider*6)
    assert.ok(r<.2 && g>.99 && b>.86)
    for(let k=0;k<48;k++)assert.deepEqual(color(lamps,k),color(lamps,k+48))
    tick(time+1.9)
    assert.deepEqual(lit(),Array.from({length:8},(_,k)=>k<=i))
    colors.add(color(gems,i).join(','))
    for(let k=0;k<8;k++)assert.deepEqual(color(gems,k),color(gems,k+8))
  }
  assert.equal(colors.size,8)
  tick(start+54)
  assert.ok(!lit().some(Boolean))
})

test('seeking or reducing motion never depends on earlier frames',()=>{
  function pose(t,reduce){
    tick(t,reduce)
    return [lamps.parent.rotation.z,...pods.map(o=>o.rotation.z),
      ...gems.instanceColor.array,...lamps.instanceColor.array,...stars.instanceMatrix.array]
  }
  const finished=pose(6,false),mid=pose(33,false)
  assert.notDeepEqual(mid,finished)
  assert.deepEqual(pose(0,true),finished)
  assert.ok(lit().every(Boolean))
  assert.deepEqual(pose(497.3,true),finished)
  assert.deepEqual(pose(33,false),mid)
})

test('Thumbsquish rides above the seat on both faces, inside the wheel envelope',()=>{
  assert.equal(pods.length,8)
  for(const rider of [2,6]){
    const pod=pods[rider]
    assert.match(pod.name,/^Thumbsquish/)
    const {position:p,color:c}=pod.geometry.attributes
    const half=p.count/2
    let crown=0
    for(let i=0;i<half;i++){
      assert.equal(p.getX(i),p.getX(i+half))
      assert.equal(p.getY(i),p.getY(i+half))
      assert.equal(p.getZ(i),-p.getZ(i+half))
      if(p.getY(i)>.05){
        assert.ok(p.getZ(i)>1.12 && p.getZ(i)<2.08)
        assert.ok(Math.abs(p.getX(i))<.53 && p.getY(i)<.34)
        assert.ok(Number.isFinite(c.getX(i)))
        crown++
      }
    }
    assert.ok(crown>100,'three raised eyes clear the axle')
  }
})
