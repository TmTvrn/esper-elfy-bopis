import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {STEP} from '../floor/curve.js'
import {abyssWindow} from '../floor/abyss-window.js'
import {moonPalace} from '../floor/moon-palace.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Euler,Matrix4,Quaternion,Scene,Vector3}=await import('three')
const {skyRay}=await import('../floor/sky-ray.js')
hooks.deregister()

test('gallery fittings stay on the walls or clear the rolling aisle overhead',()=>{
  for(const [level,build,roof] of [[1,abyssWindow,10.48],[2,moonPalace,18.5]]){
    const put=(_,x,y,z,w,h,d,c,rx=0,ry=0,rz=0)=>{
      const q=new Quaternion().setFromEuler(new Euler(rx,ry,rz,'YXZ'))
      const m=new Matrix4().compose(new Vector3(x,y,z),q,new Vector3(w,h,d))
      const {min,max}=new Box3(new Vector3(-.5,-.5,-.5),new Vector3(.5,.5,.5)).applyMatrix4(m)
      assert.ok(min.y>level*STEP && max.y<=roof+.001,'floor or ceiling strike '+[x,y,z])
      assert.ok(max.x<=-42.18 || max.z<37.53 || min.y>level*STEP+3.1,'head strike '+[x,y,z])
    }
    build({put,box:(...args)=>put('box',...args),ball:(x,y,z,r,c)=>put('bulb',x,y,z,r,r,r,c)})
  }
})

test('the sky ray keeps clear of the freight tower, port, stock and ceiling lamps',()=>{
  const scene=new Scene(),tick=skyRay(scene)
  const ray=scene.getObjectByName('Abyss sky ray')
  const initial=ray.geometry.attributes.position.array.slice()
  let low=Infinity,high=-Infinity
  const box=new Box3()
  for(let i=0;i<=440;i++){
    tick(i*.05)
    box.setFromObject(ray,true)
    const {min,max}=box
    assert.ok(min.x>-42.1 && max.x<-33.65 && min.z>38.97 && max.z<45.51,
      'out of bay at '+i+' '+JSON.stringify(box))
    low=Math.min(low,min.y-STEP)
    high=Math.max(high,max.y-STEP)
  }
  assert.ok(low>3 && high<4.625,'altitude ranges from '+low+' to '+high)
  assert.deepEqual(ray.geometry.attributes.position.array,initial)
})
