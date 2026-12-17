import assert from 'node:assert/strict'
import test from 'node:test'
import {terrace,terraceStop} from '../floor/terrace.js'
import {STEP} from '../floor/levels.js'
import {cartEye} from '../floor/shot-framing.js'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import {firstChord,tastingPlate,duet} from '../floor/picnic-family.js'
import {EventBus} from '../../../../game/src/core/events.js'
import {registerHooks} from 'node:module'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {picnicSong}=await import('../floor/picnic-song.js')
hooks.deregister()

// The unit primitives and transform order used by hall.js.
const material=new T.MeshBasicMaterial()
const shapes={
  box:new T.BoxGeometry(),gem:new T.OctahedronGeometry(.5),bead:new T.SphereGeometry(.5,12,8),
  bulb:new T.SphereGeometry(.5,8,5),rod:new T.CylinderGeometry(.5,.5,1,12)
}
function capture(make){
  const parts=[]
  make((kind,x,y,z,w,h,d,color,rx=0,ry=0,rz=0)=>{
    const mesh=new T.Mesh(shapes[kind],material)
    mesh.position.set(x,y,z)
    mesh.scale.set(w,h,d)
    mesh.rotation.set(rx,ry,rz,'YXZ')
    mesh.updateMatrixWorld()
    parts.push({kind,mesh,x,y,z,w,h,d,color,bounds:new T.Box3().setFromObject(mesh,true)})
  },0)
  return parts
}
const staticParts=capture(firstChord),lunch=capture(tastingPlate)
const performers=capture(put=>duet(()=>put))
const family=[...staticParts,...performers]

// Transform all the existing furniture into left booth coordinates.
const seatX=terraceStop.x-2.61
const all=capture(p=>{
  const put=(kind,x,y,...args)=>p(kind,x-seatX,y-STEP,...args)
  duet(()=>p)
  terrace({put,box:(...args)=>put('box',...args),label(){},solid(){}})
})

test('the family fits on the original cushions with space for carts and the hanging chimes',()=>{
  const booth=new T.Box3(new T.Vector3(-.915,.5,.245),new T.Vector3(.915,2.36,2.055))
  const knees=new T.Box3(new T.Vector3(-.72,.03,1.268),new T.Vector3(.72,.802,2.055))
  for(const p of [...family,...lunch]){
    assert.ok(booth.containsBox(p.bounds))
    assert.ok(!knees.intersectsBox(p.bounds))
  }
  // The second bench stays free for another group.
  assert.ok(lunch.every(p=>p.bounds.min.z>1.73))
  const seats=all.filter(p=>p.w===.916&&p.h===.166&&p.x<1)
  assert.equal(seats.length,2)
  for(const seat of seats){
    const guests=family.filter(p=>Math.abs(p.x-seat.x)<.25)
    const base=Math.min(...guests.map(p=>p.bounds.min.y))
    assert.ok(base<=seat.bounds.max.y&&base>seat.bounds.max.y-.02)
  }
})

test('both tasting dishes rest fully on their table and clear the serving tray',()=>{
  const dishes=all.filter(p=>p.kind==='rod'&&p.h===.028&&p.z>1.74)
  assert.equal(dishes.length,2)
  const ray=new T.Raycaster()
  for(const dish of dishes){
    const nearby=p=>Math.abs(p.x-dish.x)<.45
    const table=all.find(p=>nearby(p)&&p.w===1.43&&p.d===.78)
    const tray=all.find(p=>nearby(p)&&p.w===.49&&p.d===.336)
    assert.ok(dish.bounds.min.z>tray.bounds.max.z)
    assert.ok(Math.abs(dish.bounds.min.y-table.bounds.max.y)<1e-6)
    // Ray-test the corners against the actual twelve-sided tabletop.
    const pos=dish.mesh.geometry.attributes.position,point=new T.Vector3()
    for(let i=0;i<pos.count;i++){
      point.fromBufferAttribute(pos,i).applyMatrix4(dish.mesh.matrixWorld)
      point.y+=.01
      ray.set(point,new T.Vector3(0,-1,0))
      assert.ok(ray.intersectObject(table.mesh).length,'overhang at '+point.toArray())
    }
  }
})

test('both pairs of eyes clear the organ, drinks and counter at visitor and cart heights',()=>{
  const pupils=all.filter(p=>p.kind==='bulb'&&p.color==='#221336'&&p.x<1&&p.w<.08)
  const highlights=all.filter(p=>p.color==='#ffffef'&&p.x<1&&p.y<1.5)
  assert.equal(highlights.length,4)
  assert.equal(pupils.length,4)
  const meshes=all.map(p=>p.mesh),ray=new T.Raycaster()
  const views=[[terraceStop.x-seatX,terraceStop.z],[0,4.6],[0,3.47],[0,2.47]]
  for(const h of [1.62,cartEye])for(const [x,z] of views){
    const from=new T.Vector3(x,h,z)
    for(const p of [...pupils,...highlights]){
      ray.set(from,p.mesh.position.clone().sub(from).normalize())
      const hit=ray.intersectObjects(meshes,false)[0]
      assert.ok(hit?.object===p.mesh,'eye hidden from '+from.toArray())
    }
  }
})

function performance(){
  const scene=new T.Scene(),bus=new EventBus(),controls={active:true},player={...terraceStop}
  const cameras={eyes:{}}
  cameras.active=cameras.eyes
  const tracked=[],sounds=[]
  bus.on('sound',cue=>sounds.push(...cue))
  const tick=picnicSong({scene,track:m=>tracked.push(m),bus,player,controls,cameras})
  const mesh=scene.getObjectByName('Tirri duet')
  scene.updateMatrixWorld()
  function pose(t){
    tick(t)
    scene.updateMatrixWorld()
  }
  const bone=name=>mesh.getObjectByName(name)
  return {tracked,mesh,bone,pose,bus,sounds,controls,cameras,player}
}

test('the original still fits in two moving draws and 15k triangles with sweets and tasting plate',()=>{
  const {mesh,tracked,bone}=performance()
  assert.deepEqual(tracked,[mesh])
  assert.equal(mesh.geometry.groups.length,2)
  assert.equal(mesh.position.x,seatX)
  assert.equal(mesh.position.y,STEP)
  // Even with the life loop disabled the full family is visible. All
  // sculpted parts must have the same transform as in the static plan.
  let vertex=0
  const v=new T.Vector3(),w=new T.Vector3()
  for(const part of performers){
    const p=part.mesh.geometry.attributes.position
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(part.mesh.matrixWorld)
      mesh.getVertexPosition(vertex++,w)
      assert.ok(v.distanceTo(w)<1e-6)
    }
  }
  for(const name of ['note','spark1','spark2'])assert.equal(bone(name).scale.x,0)
  let triangles=mesh.geometry.index.count/3
  for(const {mesh} of [...staticParts,...lunch]){
    const g=mesh.geometry
    triangles+=(g.index??g.attributes.position).count/3
  }
  assert.ok(triangles<15000,triangles+' triangles')
})

test('mallet meets the first pipe, all three strings vibrate, and the child catches the high note',()=>{
  const {mesh,bone,pose}=performance()
  const scale=name=>bone(name).scale.x
  const point=new T.Vector3(),bounds=new T.Box3()
  const still=()=>mesh.skeleton.bones.flatMap(b=>b.matrixWorld.toArray())
  const start=still()
  const hit=[.72,1.16,1.6]
  for(const [i,t] of hit.entries()){
    pose(t)
    assert.ok(bone('pipe'+i).scale.y<1)
    if(!i){
      // The mint head stays in its socket over the left pink cap.
      const tip=new T.Vector3(-.462,1.202,1.554)
      const id=mesh.skeleton.bones.indexOf(bone('mallet'))
      const q=tip.applyMatrix4(mesh.skeleton.boneInverses[id]).applyMatrix4(bone('mallet').matrixWorld)
      const cap=bone('pipe0').localToWorld(new T.Vector3(0,.177+.0165,0))
      const edge=Math.max(0,Math.hypot(q.x-cap.x,q.z-cap.z)-.057/2)
      assert.ok(Math.abs(Math.hypot(edge,q.y-cap.y)-.055)<.003)
    }
    pose(t+.148)
    assert.ok(bone('pipe'+i).scale.y>1)
    assert.ok(scale(['string1','string0','string2'][i])>1.3)
    if(i<2)assert.equal(scale('note'),0)
  }
  pose(1.6)
  assert.ok(bone('note').position.distanceTo(new T.Vector3(-.323,1.057,1.61))<.04)
  pose(2.35)
  assert.ok(scale('note')>.95&&bone('note').position.y>1.78)
  pose(2.96)
  const arrival=bone('note').getWorldPosition(point)
  assert.ok(arrival.distanceTo(bone('answer').getWorldPosition(new T.Vector3()))<.05)
  pose(3.14)
  assert.ok(scale('answer')>1.4&&bone('child').rotation.z<-.16)
  for(let i=0;i<=112;i++){
    pose(i/25)
    for(let j=0;j<mesh.geometry.attributes.position.count;j++){
      bounds.expandByPoint(mesh.getVertexPosition(j,point))
    }
  }
  assert.ok(mesh.boundingBox.containsBox(bounds))
  assert.deepEqual(still(),start)
  pose(2.35)
  const flight=still()
  pose(8)
  assert.deepEqual(still(),start)
  pose(10.35)
  still().forEach((x,i)=>assert.ok(Math.abs(x-flight[i])<1e-8))
})

test('the quiet call and answer plays once nearby in Explore, never on a jump, pause or hidden tab',t=>{
  const {pose,bus,sounds,player,controls,cameras}=performance()
  const previous=Object.getOwnPropertyDescriptor(globalThis,'document')
  Object.defineProperty(globalThis,'document',{configurable:true,value:{hidden:false}})
  t.after(()=>{if(previous)Object.defineProperty(globalThis,'document',previous);else delete globalThis.document})
  const sample=()=>{for(let i=0;i<=100;i++)pose(i/25)}
  sample()
  bus.emit('start',{mode:'order'})
  sample()
  bus.emit('start',{mode:'browse'})
  document.hidden=true
  sample()
  document.hidden=false
  controls.active=false
  sample()
  controls.active=true
  cameras.active={}
  sample()
  cameras.active=cameras.eyes
  for(const state of [{y:0},{yaw:Math.PI},{z:10}]){
    Object.assign(player,terraceStop,state)
    sample()
  }
  Object.assign(player,terraceStop)
  pose(0);pose(.85);pose(.86)
  pose(1.12)
  player.x=seatX
  pose(1.17)
  pose(1.55)
  bus.emit('control:active',false)
  bus.emit('control:active',true)
  pose(1.61)
  assert.deepEqual(sounds,[])
  sample()
  assert.deepEqual(sounds.map(n=>n[0]),[7,3,10,10])
  for(const note of sounds)assert.ok(note[1]===0&&note[3]>0&&note[3]<.22)
})
