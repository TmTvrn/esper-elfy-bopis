import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {buildFloor} from '../floor/plan.js'
import {boltCrew} from '../floor/bolt.js'
import {robotShop} from '../floor/showtime-shelves.js'
import {liftCrew} from '../floor/construction-shelves.js'
import {tour} from '../floor/tour.js'
import {cartEye} from '../floor/shot-framing.js'
import {casting} from './casting.mjs'

const {extras,accents}=buildFloor()
const crane=extras.find(e=>e.title===tour.find(t=>t.key==='crane').name)
const garage=extras.find(e=>e.title==='Lift Crew')
const shop=extras.find(e=>e.title==='Robot Commander • Workshop')
const display=f=>[f.level,f.x,f.z].join('/')
const local=f=>new T.Matrix4().makeRotationY(f.ry).setPosition(f.x,f.y,f.z).invert()

test('the foundry, paired city sets and rescue crew each hold their own figures',()=>{
  const rows=casting()
  for(const [id,stop] of [
    ['arc_welder','forge'],['static_prefect','metal'],['collarvent','metal'],
    ['dream_physician','lift'],['the_ladder_3d','crane']
  ]){
    assert.deepEqual(rows.find(r=>r.id===id).sites.map(s=>[s.key,s.pickable]),[[stop,1]],id)
  }
  for(const [f,prefix,n,models] of [[crane,'023-',16,1],[garage,'034-',9,1],[shop,'133-',6,10]]){
    assert.equal(f.prims.filter(p=>p.source?.startsWith(prefix)).length,n,f.title)
    assert.equal(accents.filter(a=>a.display===display(f)&&a.model&&!a.motion).length,models,f.title)
  }
  assert.ok(accents.some(a=>a.model==='hazard_ogre'&&a.display===display(garage)&&a.motion?.lift>0))
})

test('the actual copper legs, outstretched fingers and green helmet clear their fittings',async()=>{
  const bytes=await readFile(new URL('../scenery/loop.glb',import.meta.url))
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  for(const [id,f,left,right,feet,top,back,front] of [
    ['the_ladder_3d',crane,1,1.51,2.753,3.43,.004,.54],
    ['dream_physician',garage,2.036,2.704,.948,1.458,.257,.609],
    ['verdigris',shop,.203,1.06,1.325,2.146,.103,.65]
  ]){
    const toy=accents.find(a=>a.model===id&&a.display===display(f))
    const {geometry}=scene.children.find(m=>m.userData.model===id)
    const model=new T.Mesh(geometry)
    model.position.set(toy.x,toy.y,toy.z)
    model.rotation.y=toy.ry
    model.scale.setScalar(toy.size)
    model.applyMatrix4(local(f))
    const {min,max}=new T.Box3().setFromObject(model,true)
    assert.ok(min.x>left&&max.x<right,id+' side walls')
    assert.ok(Math.abs(min.y-feet)<.001&&max.y<top,id+' height')
    assert.ok(min.z>back&&max.z<front,id+' depth')
  }
})

function sample(draw){
  const parts=[],labels=[]
  const shape={box:new T.BoxGeometry(),rod:new T.CylinderGeometry(.5,.5,1,12),
    bulb:new T.SphereGeometry(.5,8,5),gem:new T.OctahedronGeometry(.5)}
  const put=(type,x,y,z,w,h,d,color,rx=0,ry=0,rz=0)=>{
    const mesh=new T.Mesh(shape[type])
    mesh.position.set(x,y,z)
    mesh.scale.set(w,h,d)
    mesh.rotation.set(rx,ry,rz,'YXZ')
    mesh.userData={type,color}
    mesh.updateMatrixWorld()
    parts.push(mesh)
  }
  draw({put,box:(...p)=>put('box',...p),ball:(x,y,z,d,c)=>put('bulb',x,y,z,d,d,d,c),
    label:(...p)=>labels.push(p),figure(){},logo(){},art(){}})
  return {parts,labels}
}

test('the named kits and both words on the tower can be read from the two shopper heights',()=>{
  const details=[]
  boltCrew({details,fixture:()=>({face(){}}),solid(){},source(){},accents:[]})
  // The crane builder emits world coordinates. The rescue bay uses local +Z.
  for(const [draw,key,name,frame] of [
    [details.at(-1),'crane','THE LADDER',new T.Matrix4()],
    [details.at(-1),'crane','BOLT',new T.Matrix4()],
    [details.at(-1),'crane','CREW',new T.Matrix4()],
    [liftCrew,'lift','DREAM PHYSICIAN',local(garage)]
  ]){
    const {parts,labels}=sample(draw)
    const [,x,y,z,a,w]=labels.find(([id])=>id===name)
    const view=tour.find(t=>t.key===key)
    const ray=new T.Raycaster()
    for(const height of [cartEye,1.62]){
      const eye=new T.Vector3(view.x,view.y+height,view.z).applyMatrix4(frame)
      for(const u of [-.4,0,.4]){
        const point=new T.Vector3(x+u*w*Math.cos(a),y,z-u*w*Math.sin(a))
        ray.set(eye,point.clone().sub(eye).normalize())
        ray.far=eye.distanceTo(point)-.001
        const hit=ray.intersectObjects(parts,false)[0]
        if(hit)assert.fail(name+' hidden at '+height+' m by '+hit.object.position.toArray())
      }
    }
  }
})

test('the loose turbine vane matches the angle of the empty socket',()=>{
  const {parts}=sample(robotShop)
  const vanes=parts.filter(p=>p.userData.type==='box'&&p.scale.x===.105&&p.scale.y===.165)
  assert.equal(vanes.length,8)
  const bench=vanes.find(v=>v.position.y<1.8)
  const seen=new Set(vanes.map(v=>v.rotation.z))
  assert.equal(seen.size,8)
  const angle=bench.rotation.z-.37
  assert.ok(Math.abs(Math.sin(angle)-Math.SQRT1_2)<1e-5&&Math.cos(angle)<0)
})
