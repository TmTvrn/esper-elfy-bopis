import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {makeEyeCamera,resizeCamera} from '../../../../game/src/render/cameras.js'
import {cartEye} from '../floor/shot-framing.js'
import {shuttleStop} from '../floor/site.js'
import {arrival} from '../floor/arrival.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Matrix4,Raycaster,Scene,Vector3}=await import('three')
const {lunaLine}=await import('../floor/luna-line.js')
const {windows}=await import('../floor/windows.js')
hooks.deregister()

const mooring=new Box3(new Vector3(-6,0,-41),new Vector3(6,12.5,-31))

test('Veyro draws air toward the horn, fills, then releases the three vents in order',()=>{
  const scene=new Scene(),tick=lunaLine(scene)
  const intake=scene.getObjectByName('Intake'),vents=scene.getObjectByName('Pressure vents')
  const chamber=scene.getObjectByName('Chamber'),needle=scene.getObjectByName('Needle')
  const sample=()=>{
    const gust=new Matrix4()
    intake.getMatrixAt(1,gust)
    return [chamber.scale.y,needle.rotation.z,gust.elements[14],...vents.instanceMatrix.array]
  }
  const still=sample()
  tick(1.75)
  const filled=sample()
  assert.ok(filled[0]>still[0]&&filled[1]<still[1]&&filled[2]<still[2])
  const peaks=Array.from({length:vents.count},()=>({height:-Infinity}))
  for(let i=0;i<=70;i++){
    tick(i/10)
    peaks.forEach((peak,j)=>{
      const height=vents.instanceMatrix.array[j*16+13]
      if(height>peak.height)Object.assign(peak,{height,i})
    })
  }
  assert.ok(peaks[0].i>17&&peaks[0].i<peaks[1].i&&peaks[1].i<peaks[2].i)
  // The initial pose is also the one seen with reduced motion.
  tick(0)
  assert.deepEqual(sample(),still)
  tick(1.75)
  assert.deepEqual(sample(),filled)
})

test('the four fixed cabin stays meet the living chamber through a full breath',()=>{
  const stays=[],noop=()=>{}
  arrival({box:noop,ball:noop,label:noop,solid:noop,put(type,x,y,z,w,h,d,c,rx,ry,rz){
    if(type!=='rod'||z>-36||z<-39||Math.abs(x)>4||y<4||h<3)return
    const axis=new Vector3(-Math.sin(rz),Math.cos(rz),0)
    stays.push(new Raycaster(new Vector3(x,y,z).addScaledVector(axis,-h/2),axis,0,h))
  }})
  assert.equal(stays.length,4)
  const scene=new Scene(),tick=lunaLine(scene),chamber=scene.getObjectByName('Chamber')
  for(let i=0;i<=35;i++){
    tick(i*.2)
    scene.updateMatrixWorld()
    for(const stay of stays)assert.ok(stay.intersectObject(chamber,false).length,'detached at '+i)
  }
})

test('the full moving silhouette clears the cabin and fits both Luna Line views in portrait',()=>{
  const scene=new Scene(),tick=lunaLine(scene)
  const cameras=[cartEye,1.62].map(h=>{
    const camera=makeEyeCamera()
    camera.position.set(shuttleStop.x,h,shuttleStop.z)
    camera.rotation.set(shuttleStop.pitch,shuttleStop.yaw,0,'YXZ')
    resizeCamera(camera,9/16)
    camera.updateMatrixWorld()
    return camera
  })
  const bounds=new Box3(),screen=new Box3(),v=new Vector3(),projected=new Vector3(),m=new Matrix4()
  for(let i=0;i<=56;i++){
    tick(i*.125)
    scene.updateMatrixWorld()
    scene.traverse(o=>{
      if(!o.isMesh)return
      const p=o.geometry.attributes.position
      for(let j=0;j<(o.isInstancedMesh?o.count:1);j++){
        if(o.isInstancedMesh)o.getMatrixAt(j,m)
        else m.identity()
        m.premultiply(o.matrixWorld)
        for(let k=0;k<p.count;k++){
          v.fromBufferAttribute(p,k).applyMatrix4(m)
          bounds.expandByPoint(v)
          for(const camera of cameras)screen.expandByPoint(projected.copy(v).project(camera))
        }
      }
    })
  }
  assert.ok(bounds.min.y>3.55&&mooring.containsBox(bounds),'lost cabin clearance')
  assert.ok(screen.min.x>-.99&&screen.max.x<.99&&screen.min.y>-.99&&screen.max.y<.99,JSON.stringify(screen))
})

test('the town towers and hanging lanterns leave the whole mooring clear',t=>{
  // The painted sky and the town share a random seed, so run both.
  const noop=()=>{},ctx={fillRect:noop,beginPath:noop,moveTo:noop,lineTo:noop,fill:noop,
    createLinearGradient:()=>({addColorStop:noop})}
  const old=Object.getOwnPropertyDescriptor(globalThis,'document')
  const value={createElement:()=>({getContext:()=>ctx})}
  Object.defineProperty(globalThis,'document',{value,configurable:true})
  t.after(()=>{if(old)Object.defineProperty(globalThis,'document',old);else delete globalThis.document})
  let roofs=0,lanterns=0
  function put(type,x,y,z,w,h,d){
    if(z>-30)return
    const volume=new Box3().setFromCenterAndSize(new Vector3(x,y,z),new Vector3(w,h,d))
    assert.ok(!mooring.intersectsBox(volume),type+' intrudes at '+[x,y,z])
    if(type==='spire')roofs++
    if(type==='bead')lanterns++
  }
  windows(new Scene(),{put,box:(...args)=>put('box',...args),
    ball:(x,y,z,d)=>put('ball',x,y,z,d,d,d)})
  assert.ok(roofs&&lanterns)
})
