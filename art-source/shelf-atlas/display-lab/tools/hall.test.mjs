import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hook=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const T=await import('three')
const {watchStore}=await import('../floor/renderer.js')
const {LabScene}=await import('../lab/render.js')
hook.deregister()

test('cells share draws, preserve color pairs and restore close-up details after a distant view',()=>{
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(75,1.6,.1,100)
  const geometry=new T.BoxGeometry(),far=new T.OctahedronGeometry(.5),material=new T.MeshBasicMaterial()
  for(const x of [-1,1,80]){
    const m=new T.InstancedMesh(geometry,material,2)
    m.userData={cell:'at'+x,distant:far}
    for(const [i,r] of [.025,.7].entries()){
      m.setMatrixAt(i,new T.Matrix4().makeScale(r,r,r).setPosition(x,1,20))
      m.setColorAt(i,new T.Color(i?0xff0000:0x00ff00))
    }
    scene.add(m)
  }
  watchStore(scene,{bays:[]},new URLSearchParams())
  const draw=z=>{
    camera.position.set(0,1,z)
    camera.lookAt(0,1,20)
    camera.updateMatrixWorld()
    scene.onBeforeRender(null,scene,camera)
    const visible=scene.children.filter(m=>m.visible)
    assert.equal(visible.length,1)
    return visible[0]
  }
  const close=draw(15)
  assert.equal(close.geometry,geometry)
  assert.equal(close.count,4)
  const version=close.instanceMatrix.version
  assert.equal(draw(14).instanceMatrix.version,version)
  const distant=draw(2)
  assert.equal(distant.geometry,far)
  assert.equal(distant.count,2)
  assert.deepEqual([...distant.instanceColor.array.slice(0,6)],[1,0,0,1,0,0])
  assert.equal(distant.instanceMatrix.array[12],-1)
  assert.equal(distant.instanceMatrix.array[28],1)
  assert.equal(draw(15).count,4)
})

test('trimming fine labels retains the marquee, backing and full fixture',()=>{
  const lab=Object.create(LabScene.prototype)
  lab.bays=[]
  lab.atlas={add:()=>({page:0,uv:[0,0,1,1]})}
  const tag={kind:'label',x:0,y:1,z:0,w:1,h:.06}
  lab.addBay({x:0,z:0,ry:0,prims:[tag,{...tag,h:.4},{...tag,kind:'box',d:1,color:'#fff'}]})
  const {solid,labels}=lab.bays[0]
  assert.equal(solid.distantCount,36+30)
  assert.equal(labels.get(0).distantCount,6)
  assert.equal(labels.get(0).idx.length,12)
})
