// Run with Node 22.15+ and the game's normal dependencies.
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
const three=new URL('../../../game/node_modules/three/build/three.module.js',import.meta.url)
const hook=registerHooks({resolve(id,ctx,next){
 return id==='three'?{url:three.href,shortCircuit:true}:next(id,ctx)
}})
const T=await import('three')
const {nearbyLights}=await import('../../src/render/nearby-lights.mjs')
hook.deregister()

const root=new T.Scene(),station=new T.Group(),loop=new T.Group(),sun=new T.DirectionalLight()
station.name='night0'
loop.name='night1'
loop.visible=false
root.add(station,loop,sun)
const cam=new T.PerspectiveCamera()
for(let i=0;i<40;i++){
 const bulb=new T.PointLight(0xffcc77,2,5)
 bulb.position.set(i*4,0,-6)
 const spot=new T.SpotLight(0xffffff,4,12)
 spot.position.set(i*4,8,-6)
 spot.target.position.copy(bulb.position)
 station.add(bulb,spot,spot.target)
}
station.children[9].visible=false
loop.add(new T.PointLight())
const snapshot=()=>station.children.map(o=>[o.visible,o.intensity])
const original=snapshot()
const render=nearbyLights({station,loop})
for(let x=0;x<=156;x+=.25){
 cam.position.x=x
 render(cam,()=>{
   const lights=[]
   root.traverseVisible(o=>{if(o.isLight)lights.push(o)})
   assert.ok(lights.includes(sun))
   assert.equal(lights.filter(o=>o.isSpotLight).length,6)
   assert.equal(lights.filter(o=>o.isPointLight).length,12)
   assert.ok(lights.every(o=>o.intensity>=0&&o.parent!==loop))
   assert.ok(lights.some(o=>o.isSpotLight&&Math.abs(o.position.x-x)<=2&&o.intensity===4))
 })
 assert.deepEqual(snapshot(),original)
}
assert.throws(()=>render(cam,()=>{throw Error('draw failure')}),/draw failure/)
assert.deepEqual(snapshot(),original)
station.visible=false
loop.visible=true
render(cam,()=>assert.ok(loop.children[0].visible))
console.log('625 camera positions, cutaways, disabled fixtures and restoration after failed draw passed')
