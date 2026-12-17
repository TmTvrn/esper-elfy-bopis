import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'
import { makeEyeCamera, resizeCamera } from '../../../../game/src/render/cameras.js'
import { arrival } from '../floor/arrival.js'
import { cartEye } from '../floor/shot-framing.js'
import { shuttleStop } from '../floor/site.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const { Box3, Color, Raycaster, Scene, Triangle, Vector3 }=await import('three')
const { lunaCrest }=await import('../floor/luna-crest.js')
const { lunaLine }=await import('../floor/luna-line.js')
hooks.deregister()

const crest=lunaCrest()
crest.updateMatrixWorld()
const {index,attributes:{position,color}}=crest.geometry
const world=(x,y,z)=>new Vector3(x,y,z).applyMatrix4(crest.matrixWorld)
const points=Array.from({length:position.count},(_,i)=>
  new Vector3().fromBufferAttribute(position,i).applyMatrix4(crest.matrixWorld))

test('the complete low-poly crest sits above the boarding aisle and lands on both jambs',()=>{
  assert.equal(position.count,color.count)
  assert.ok(!Array.isArray(crest.material)&&index.count/3<5000)
  const bounds=new Box3().setFromPoints(points)
  assert.ok(bounds.min.x>-2.1&&bounds.max.x<2.1&&bounds.max.z<-34.8)
  for(let i=0;i<index.count;i+=3){
    const triangle=new Triangle(...[i,i+1,i+2].map(j=>points[index.getX(j)]))
    assert.ok(triangle.getArea()>1e-10,'Collapsed triangle '+i/3)
  }
  const jambs=[],windows=[],noop=()=>{}
  arrival({solid:noop,ball:noop,label:noop,
    box(x,y,z,w,h,d){
      if(Math.abs(x)===1.224&&z<-35)jambs.push({x,y:y+h/2,z,d})
    },
    put(type,x,y,z,w,h){
      if(type==='bulb'&&Math.abs(x)===.58&&z<-35)windows.push(y+h/2)
    }})
  assert.equal(windows.length,2)
  assert.ok(bounds.min.y>Math.max(...windows)+.03)
  assert.equal(jambs.length,2)
  for(const {x,y,z,d} of jambs){
    const ray=new Raycaster(new Vector3(x,y-.15,z+d/4),new Vector3(0,1,0),0,.15)
    assert.ok(ray.intersectObject(crest).length,'No mounting on jamb '+x)
  }
})

test('the gauges and rear pins clear Veyro throughout a breath',()=>{
  const scene=new Scene(),tick=lunaLine(scene),bellows=scene.getObjectByName('Chamber')
  // A plane sloping back over the cabin separates ALL the triangles,
  // including the roof braces. Axis-aligned bounding boxes overlap here.
  const normal=new Vector3(0,1,-.68).normalize()
  const high=Math.max(...points.map(p=>p.dot(normal)))
  const surface=bellows.geometry.attributes.position,v=new Vector3()
  const glass=scene.getObjectByName('Pressure glass'),dial=glass.geometry.attributes.position
  const views=[cartEye,1.62].map(eye=>{
    const elevation=p=>Math.atan2(p.y-eye,shuttleStop.z-p.z)
    return {elevation,top:Math.max(...points.map(elevation))}
  })
  for(let frame=0;frame<=28;frame++){
    tick(frame*.25)
    scene.updateMatrixWorld()
    let low=Infinity
    for(let k=0;k<surface.count;k++){
      v.fromBufferAttribute(surface,k).applyMatrix4(bellows.matrixWorld)
      low=Math.min(low,v.dot(normal))
    }
    assert.ok(low-high>.25,'Chamber clearance on frame '+frame)
    for(const {elevation,top} of views){
      let bottom=Infinity
      for(let k=0;k<dial.count;k++){
        v.fromBufferAttribute(dial,k).applyMatrix4(glass.matrixWorld)
        bottom=Math.min(bottom,elevation(v))
      }
      assert.ok(bottom-top>3*Math.PI/180,'Blocked pressure glass on frame '+frame)
    }
  }
})

test('both Luna Line views frame all four anchors and read every raised letter',()=>{
  for(const y of [cartEye,1.62]){
    const camera=makeEyeCamera()
    camera.position.set(shuttleStop.x,y,shuttleStop.z)
    camera.rotation.set(shuttleStop.pitch,shuttleStop.yaw,0,'YXZ')
    resizeCamera(camera,9/16)
    camera.updateMatrixWorld()
    for(const p of points){
      const screen=p.clone().project(camera)
      assert.ok(Math.abs(screen.x)<.95&&Math.abs(screen.y)<.95)
    }
    const cap=v=>world(0,v,.14).project(camera).y
    assert.ok((cap(.195)-cap(-.195))*540>=24,'Cap height at 1080p')
    for(const eye of [camera.position,new Vector3(0,y,-32.71),new Vector3(-2.4,y,-31.35)]){
      function light(x,v,z){
        const hit=new Raycaster(eye,world(x,v,z).sub(eye).normalize()).intersectObject(crest)[0]
        assert.ok(hit)
        const c=new Color().fromBufferAttribute(color,hit.face.a)
        return .2126*c.r+.7152*c.g+.0722*c.b
      }
      const enamel=light(.166,0,.093)
      for(const x of [-1.343,-1.034,-.658,-.214,.317,.626,.775,1.162]){
        assert.ok((light(x,0,.14)+.05)/(enamel+.05)>12,'Letter at '+x+' from '+eye.toArray())
      }
    }
  }
})
