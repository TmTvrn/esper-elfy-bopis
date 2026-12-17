import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import {cartEye} from '../floor/shot-framing.js'
import {terrace,terraceStop} from '../floor/terrace.js'
import {picnicCrest} from '../floor/picnic-crest.js'

const shapes={
  box:new T.BoxGeometry(),bulb:new T.SphereGeometry(.5,8,5),bead:new T.SphereGeometry(.5,12,8),
  rod:new T.CylinderGeometry(.5,.5,1,12),gem:new T.OctahedronGeometry(.5)
}
const material=new T.MeshBasicMaterial(),labels=[],parts=[],crest=[]
const collect=list=>(type,x,y,z,w,h,d,c,rx=0,ry=0,rz=0)=>{
  const mesh=new T.Mesh(shapes[type],material)
  mesh.position.set(x,y,z)
  mesh.rotation.set(rx,ry,rz,'YXZ')
  mesh.scale.set(w,h,d)
  mesh.updateMatrixWorld()
  list.push({mesh,c,w,h,d,x,y,z,box:new T.Box3().setFromObject(mesh,true)})
}
const record=collect(parts)
const put=(type,x,y,...p)=>record(type,x-terraceStop.x,y-terraceStop.y,...p)
terrace({put,box:(...p)=>put('box',...p),solid(){},
  label(text,x,y,z,ry,w,h,bg,fg){
    labels.push({text,x:x-terraceStop.x,y:y-terraceStop.y,z,w,h,bg,fg})
  }})
picnicCrest(collect(crest),()=>{})
const others=parts.slice(0,-crest.length)
const title=labels.filter(l=>l.text==='CHIMEPUFF PICNIC')

test('the wheel badge and lanterns sit on the roof, clear of both booths and their low chimes',()=>{
  const roof=others.find(p=>p.w===2.32&&p.h===.177)
  const lamps=others.filter(p=>Math.abs(p.x)>1.3&&p.y>2.4)
  assert.ok(lamps.length>0)
  const envelope=new T.Box3(new T.Vector3(-1.68,2.18,.39),new T.Vector3(1.68,4.68,1.399))
  let triangles=0
  const mounted=parts.slice(-crest.length)
  for(const [i,{mesh,box}] of crest.entries()){
    assert.ok(envelope.containsBox(box))
    assert.ok(box.min.distanceTo(mounted[i].box.min)<1e-6)
    assert.ok(box.max.distanceTo(mounted[i].box.max)<1e-6)
    for(const p of lamps)assert.ok(!p.box.intersectsBox(box),'clipped a chime')
    if(box.min.y<2.2)assert.ok(box.intersectsBox(roof.box))
    triangles+=(mesh.geometry.index??mesh.geometry.attributes.position).count/3
  }
  assert.ok(crest.some(p=>p.box.intersectsBox(roof.box)))
  assert.ok(triangles<16000,triangles+' triangles')
})

test('the editable cream title clears the new trim from both lanes at both eye heights',()=>{
  assert.equal(title.length,1)
  const {x,y,z,w,h,bg,fg}=title[0]
  const brightness=c=>{
    const {r,g,b}=new T.Color(c)
    return .2126*r+.7152*g+.0722*b
  }
  assert.ok((brightness(fg)+.05)/(brightness(bg)+.05)>12)
  assert.equal(x,0)
  assert.ok(w>=2.19&&h>=.338)
  const ray=new T.Raycaster(),meshes=parts.map(p=>p.mesh)
  for(const height of [cartEye,1.62]){
    for(const [u,v] of [[0,terraceStop.z],[-.51,2.5],[.51,2.5],[-2.32,3.94],[2.32,3.94]]){
      const eye=new T.Vector3(u,height,v)
      for(const a of [-.47,-.24,0,.24,.47])for(const b of [-.414,0,.414]){
        const point=new T.Vector3(x+w*a,y+h*b,z)
        ray.set(eye,point.clone().sub(eye).normalize())
        ray.far=eye.distanceTo(point)-.0001
        const hit=ray.intersectObjects(meshes,false)[0]
        if(hit)assert.fail('title from '+eye.toArray()+' blocked at '+hit.point.toArray())
      }
    }
  }
})

test('even the top curl and flanking lanterns fit a portrait view at the terrace stop',()=>{
  for(const height of [cartEye,1.62]){
    const camera=new T.PerspectiveCamera(75,9/16,.1,500)
    camera.position.set(0,height,terraceStop.z)
    camera.rotation.set(terraceStop.pitch,terraceStop.yaw,0,'YXZ')
    camera.updateMatrixWorld()
    const point=new T.Vector3(),screen=new T.Box3()
    for(const {mesh} of crest){
      const positions=mesh.geometry.attributes.position
      for(let i=0;i<positions.count;i++){
        point.fromBufferAttribute(positions,i).applyMatrix4(mesh.matrixWorld)
        screen.expandByPoint(point.project(camera))
      }
    }
    assert.ok(screen.min.x>-1&&screen.max.x<1&&screen.min.y>-1&&screen.max.y<1,JSON.stringify(screen))
  }
})
