import {test} from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {setImmediate} from 'node:timers/promises'
const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {LabScene}=await import('../lab/render.js')
const {MeshBasicMaterial}=await import('three')
hooks.deregister()

// Exercise the real request and texture pipeline without a WebGL context.
// Each fetch must be acknowledged individually, and there is no frame loop.
function fixture(t,maxTex){
  const requests=[],bitmaps=[],images=new Map(),bays=[]
  const old=Object.getOwnPropertyDescriptor(globalThis,'createImageBitmap')
  t.after(()=>{
    if(old)Object.defineProperty(globalThis,'createImageBitmap',old)
    else delete globalThis.createImageBitmap
  })
  globalThis.createImageBitmap=async()=>{
    const image={width:92,height:81,closed:false,close(){this.closed=true}}
    bitmaps.push(image)
    return image
  }
  t.mock.method(globalThis,'fetch',url=>new Promise(resolve=>{
    requests.push({id:url.pathname.split('/').at(-1),respond:(ok=true)=>resolve({ok,status:ok?200:404,blob:async()=>({})})})
  }))
  const scene=Object.assign(Object.create(LabScene.prototype),{maxTex,range:10,loading:0,loadQueue:[],bays,images})
  function add(id,x){
    const bay={x,z:0,id,far:[]}
    bays.push(bay)
    images.set(id,{img:id,state:'none',locations:[bay],region:[0,0,1,1],side:[1,1,1],
      mat:new MeshBasicMaterial(),billMat:new MeshBasicMaterial()})
  }
  return {add,scene,requests,bitmaps}
}
for(const [size,limit] of [[512,3],[1024,6]])test('keep '+limit+' slots busy across successes and a bad file, independent of frame rate',async t=>{
  const {add,scene,requests,bitmaps}=fixture(t,size)
  t.mock.method(console,'warn',()=>{})
  for(let i=9;i>=0;i--)add(String(i),i)
  scene.update({x:0,z:0})
  assert.equal(requests.length,limit)
  for(let i=0;i<10;i++){
    assert.equal(requests[i].id,String(i))
    assert.equal(scene.loading,Math.min(limit,10-i))
    requests[i].respond(i!==2)
    await setImmediate()
  }
  assert.deepEqual(scene.stats(),{images:10,ready:9,failed:['2']})
  assert.equal(scene.loading+scene.loadQueue.length,0)
  assert.equal(bitmaps.filter(b=>!b.closed).length,9)
  scene.update({x:40,z:0})
  assert.ok(bitmaps.every(b=>b.closed))
})
test('walking far away releases late images and reprioritizes pending requests',async t=>{
  const {add,requests,scene,bitmaps}=fixture(t,512)
  for(let i=0;i<8;i++)add(String(i),i)
  add('new A',32)
  add('new B',30)
  scene.update({x:0,z:0})
  scene.update({x:30,z:0})
  for(let i=0;i<5;i++){
    requests[i].respond()
    await setImmediate()
  }
  assert.deepEqual(requests.map(r=>decodeURIComponent(r.id)),['0','1','2','new B','new A'])
  assert.equal(scene.stats().ready,2)
  assert.equal(bitmaps.filter(b=>!b.closed).length,2)
  assert.equal(scene.loading+scene.loadQueue.length,0)
  for(let i=0;i<8;i++)assert.equal(scene.images.get(String(i)).state,'none')
})
