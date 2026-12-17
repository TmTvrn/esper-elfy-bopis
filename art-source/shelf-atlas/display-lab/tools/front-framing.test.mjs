import test from 'node:test'
import assert from 'node:assert/strict'
import {Euler,Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {FIELD_OF_VIEW,makeShotCamera,resizeCamera} from '../../../../game/src/render/cameras.js'
import {buildFloor} from '../floor/plan.js'
import {cartEye,frontShot} from '../floor/shot-framing.js'
import {tour} from '../floor/tour.js'

const {bays,extras}=buildFloor()
const windows=bays.map(bay=>{
  const key='front'+Number(bay.id)
  const sign=extras.find(e=>e.level===bay.level&&e.x===bay.x&&e.z===bay.z&&e.title===bay.title)
  const {x,y,z,yaw,pitch}=tour.find(stop=>stop.key===key)
  const view={from:[x,y+1.62,z],to:[x-Math.sin(yaw),y+1.62+Math.tan(pitch),z-Math.cos(yaw)]}
  return {key,bay,view,sign}
})

// Project the actual eight corners of each part, including the diagonals
// on the crest. Use the game's camera to check the result independently.
function corners(bay,p){
  const points=[]
  const rotation=new Euler(p.rx,p.ry,p.rz,'YXZ')
  const center=new Vector3(p.x,p.y+p.h/2,p.z)
  const origin=new Vector3(bay.x,bay.y,bay.z)
  const up=new Vector3(0,1,0)
  for(const i of [-1,1])for(const j of [-1,1])for(const k of [-1,1])
    points.push(new Vector3(i*p.w/2,j*p.h/2,k*(p.d||0)/2)
      .applyEuler(rotation).add(center).applyAxisAngle(up,bay.ry).add(origin))
  return points
}

test('all 47 cart window shots fit the full sign and floor under the closest shelf',()=>{
  assert.equal(windows.length,47)
  for(const {key,bay,view,sign} of windows){
    const shot=frontShot(bay,view,sign,FIELD_OF_VIEW,true)
    const camera=makeShotCamera({shot},'shot')
    resizeCamera(camera,16/10)
    // Lowering both ends of the camera ray preserves its rotation.
    camera.position.y=bay.y+cartEye
    camera.updateMatrixWorld(true)
    const face=sign.prims.filter(p=>p.z>0&&!p.ry&&p.y+p.h>cartEye)
    const shelf=bay.prims.filter(p=>p.y<cartEye&&p.y+p.h>.05&&['box','card','pack'].includes(p.kind))
    const edges=face.flatMap(p=>corners(bay,p).map(q=>q.project(camera)))
    const floor=shelf.flatMap(p=>corners(bay,p).map(q=>q.setY(bay.y).project(camera)))
    assert.ok(edges.length&&floor.length,key)
    assert.ok(edges.every(q=>Math.abs(q.x)<=1&&Math.abs(q.y)<=1&&Math.abs(q.z)<=1),key+' sign')
    const half=FIELD_OF_VIEW/2
    const angle=y=>Math.atan(y*Math.tan(half*Math.PI/180))*180/Math.PI
    const sky=half-angle(Math.max(...edges.map(q=>q.y)))
    const base=half+angle(Math.min(...floor.map(q=>q.y)))
    assert.ok(base>=.4999,key+' floor')
    // Aim just high enough for the normal border. Only the three close
    // stops need to give some of that space back to the floor.
    assert.ok(sky>=1 && sky<=3.5001,key+' crest')
    assert.ok(sky>=3.4999 || base<.55,key+' unused headroom')
  }
})

test('framing preserves authored poses, including the offset Prize Claw stop',()=>{
  for(const {key,bay,view,sign} of windows){
    const original=structuredClone(view)
    assert.equal(frontShot(bay,view,sign,FIELD_OF_VIEW,false),view,key)
    assert.equal(frontShot(bay,view,sign,115,true),view,key)
    const shot=frontShot(bay,view,sign,FIELD_OF_VIEW,true)
    assert.deepEqual(view,original,key)
    assert.deepEqual(shot.from,view.from,key)
    assert.equal(shot.to[0],view.to[0],key)
    assert.equal(shot.to[2],view.to[2],key)
    assert.ok(shot.to[1]>=view.to[1],key)
  }
})

test('a missing stop, missing board or vertical camera leaves the shot alone',()=>{
  const {bay,view,sign}=windows[0]
  const vertical={from:view.from,to:[view.from[0],view.from[1]+1,view.from[2]]}
  assert.equal(frontShot(bay,undefined,sign,FIELD_OF_VIEW,true),undefined)
  assert.equal(frontShot(bay,view,undefined,FIELD_OF_VIEW,true),view)
  assert.equal(frontShot(bay,vertical,sign,FIELD_OF_VIEW,true),vertical)
})
