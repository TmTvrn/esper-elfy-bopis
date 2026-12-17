import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {FIELD_OF_VIEW,makeShotCamera,resizeCamera} from '../../../../game/src/render/cameras.js'
import {buildFloor} from '../floor/plan.js'
import {bayHalf} from '../floor/anchors.js'
import {rearDisplays} from '../floor/rear-shelves.js'
import {tour} from '../floor/tour.js'
import {walls} from '../floor/walls.js'
import {cartEye,rearShot} from '../floor/shot-framing.js'

const {bays,extras,world,accents}=buildFloor()
function authored(key){
  const {x,y,z,yaw,pitch}=tour.find(t=>t.key===key)
  return {from:[x,y+1.62,z],to:[x-Math.sin(yaw),y+1.62+Math.tan(pitch),z-Math.cos(yaw)]}
}
function cameraFor(shot){
  const camera=makeShotCamera({shot},'shot')
  camera.position.y+=cartEye-1.62
  resizeCamera(camera,1.6)
  camera.updateMatrixWorld(true)
  return camera
}
const shelves=rearDisplays.map(([id,key])=>{
  const bay=bays.find(b=>+b.id===id)
  const sign=extras.find(e=>e.level===bay.level&&e.title===bay.title&&e.x===bay.x&&e.z===bay.z)
  return {bay,sign,key,view:authored(key)}
})

test('back plates, both numbers and titles, and the full lower rack fit at cart height',()=>{
  assert.equal(shelves.length,26)
  for(const {bay,sign,key,view} of shelves){
    const camera=cameraFor(rearShot(bay,view,sign,FIELD_OF_VIEW,true))
    const origin=new Vector3(bay.x,bay.y,bay.z)
    const project=(x,y,z)=>new Vector3(x,y,z)
      .applyAxisAngle(new Vector3(0,1,0),bay.ry).add(origin).project(camera)
    const board=sign.prims.filter(p=>p.z< -bay.back+.25&&p.y>2.7&&Math.abs(p.x)<bayHalf)
    assert.ok(board.some(p=>p.text===bay.id)&&board.some(p=>p.text===bay.title.toUpperCase()),key)
    const points=[]
    for(const p of board){
      for(const i of [-1,1])for(const j of [0,1])for(const k of [-1,1])
        points.push(project(p.x+i*p.w/2,p.y+j*p.h,p.z+k*(p.d||0)/2))
    }
    for(const side of [-1,1])for(const y of [0,2.72])
      points.push(project(side*bayHalf,y,-bay.back))
    assert.ok(points.every(q=>Math.abs(q.x)<=1&&Math.abs(q.z)<=1),key+' side')
    const half=FIELD_OF_VIEW/2
    const angles=points.map(q=>Math.atan(q.y*Math.tan(half*Math.PI/180))*180/Math.PI)
    assert.ok(half-Math.max(...angles)>=(key==='fold'?1.8:3.4999),key+' top')
    assert.ok(half+Math.min(...angles)>=.4999,key+' floor')
  }
})

test('rear framing keeps the authored site and yaw, allowing a half step at Fold City',()=>{
  for(const {bay,sign,key,view} of shelves){
    const original=structuredClone(view)
    assert.equal(rearShot(bay,undefined,sign,FIELD_OF_VIEW,true),undefined)
    assert.equal(rearShot(bay,view,undefined,FIELD_OF_VIEW,true),view)
    assert.equal(rearShot(bay,view,sign,FIELD_OF_VIEW,false),view)
    assert.equal(rearShot(bay,view,sign,130,true),view)
    const shot=rearShot(bay,view,sign,FIELD_OF_VIEW,true)
    assert.deepEqual(view,original,key)
    for(const i of [0,2])assert.ok(Math.abs(shot.to[i]-shot.from[i]-(view.to[i]-view.from[i]))<1e-8,key)
    if(key!=='fold'){
      assert.deepEqual(shot.from,view.from,key)
      continue
    }
    // The right edge of the display is partly behind Flick Court.
    // Moving parallel to that edge's viewing ray preserves its tangent.
    const table=world.solids.find(s=>s.area==='Orbit League · Flick court')
    const ray=([x,,z])=>Math.atan2(table.minX-x,z-table.minZ)
    assert.ok(Math.abs(ray(view.from)-ray(shot.from))<.001)
    const [x,y,z]=shot.from
    assert.ok(Math.hypot(x-view.from[0],z-view.from[2])<.55)
    assert.ok(!world.solids.some(b=>b.minY<y&&b.maxY>y&&
      x>b.minX-.3&&x<b.maxX+.3&&z>b.minZ-.3&&z<b.maxZ+.3))
  }
})

test('the full-height wall sets already fit their principal logo at cart height',()=>{
  for(const wall of walls){
    const camera=cameraFor(authored(wall.key))
    const rack=extras.find(e=>e.title===wall.name&&e.level===wall.level&&e.z===wall.z)
    const [logo]=accents.filter(a=>a.logo&&a.display===rack.level+'/'+rack.x+'/'+rack.z)
      .sort((a,b)=>b.w-a.w)
    const {x,y,z,ry,w,h}=logo
    for(const i of [-1,1])for(const j of [-1,1]){
      const clip=new Vector3(x+i*w*Math.cos(ry)/2,y+j*h/2,z-i*w*Math.sin(ry)/2).project(camera)
      assert.ok(Math.abs(clip.x)<=1&&Math.abs(clip.y)<=1&&Math.abs(clip.z)<=1,wall.key)
    }
  }
})
