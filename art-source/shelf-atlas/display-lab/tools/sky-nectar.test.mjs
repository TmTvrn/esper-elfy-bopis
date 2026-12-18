import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import test from 'node:test'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {cartEye} from '../floor/shot-framing.js'
import {buildFloor} from '../floor/plan.js'
import {panels,W,H} from '../floor/sky-nectar-layout.js'
import {splashWall} from '../floor/splash-wall.js'
import sipzip,{bottleBank,catcher,rainSite} from '../floor/sipzip-feature.js'
import {tastingCounter,tastingStop,vendorPrints,pollinator} from '../floor/vendor-counter.js'

const hooks=registerHooks({resolve(id,ctx,next){
  const file=id==='three'?'build/three.module.js':id==='three/addons/utils/BufferGeometryUtils.js'?'examples/jsm/utils/BufferGeometryUtils.js':null
  if(file)return {url:new URL('../../../../game/node_modules/three/'+file,import.meta.url).href,shortCircuit:true}
  return next(id,ctx)
}})
const {skywell}=await import('../floor/skywell.js')
const {nectarFan}=await import('../floor/nectar-fan.js')
const {nectarOrgan}=await import('../floor/vendor-live.js')
hooks.deregister()

const scene=new T.Group(),mounts=[]
const track=o=>mounts.push(o)
const fan=nectarFan(scene,track),cistern=skywell(scene,track)
const {root:organ,pose}=nectarOrgan()
scene.add(organ)
scene.updateMatrixWorld(true)
const bounds=o=>new T.Box3().setFromObject(o,true)
const {solids}=buildFloor().world

test('both uncut scenes share one print, with the full arc length and eight-pixel bleed',()=>{
  const file=readFileSync(new URL('../prints/vendors/sky-nectar.webp',import.meta.url))
  assert.equal(file.toString('ascii',8,16),'WEBPVP8 ')
  assert.deepEqual([file.readUInt16LE(26),file.readUInt16LE(28)],[W,H])
  const ink=cistern.getObjectByName('skywell').material
  for(const [slug,[job,x,y,w,h]] of Object.entries(panels)){
    const file='../studies/claude/vendor-production/derivatives/surfaces/'+slug+'/plate.json'
    const plate=JSON.parse(readFileSync(new URL(file,import.meta.url)))
    assert.equal(plate.parent_job,job)
    assert.equal(plate.status,'ready')
    assert.deepEqual(plate.plate_crop_px,[0,42,1344,672])
    assert.equal(w,2*h)
    assert.ok(x>=8&&y>=8&&W-x-w>=8&&H-y-h>=8)
    const pane=scene.getObjectByName(slug)
    assert.equal(pane.material,ink)
    const {position:p,uv}=pane.geometry.attributes
    const at=i=>new T.Vector3().fromBufferAttribute(p,i)
    let width=0
    for(let i=0;i<25;i++){
      if(i)width+=at(i-1).distanceTo(at(i))
      for(const k of [0,1]){
        const j=k*25+i
        assert.ok(Math.abs(uv.getX(j)*W-x-i*w/24)<.001)
        assert.ok(Math.abs((1-uv.getY(j))*H-y-k*h)<.001)
      }
    }
    assert.ok(Math.abs(width/at(0).distanceTo(at(25))-2)<.001)
  }
})

test('fittings stay in the existing footprints with the ceiling and the cross aisles clear',()=>{
  for(const [root,area,minimum] of [[fan,tastingStop.name,3.5],[cistern,splashWall.name,2.4]]){
    const box=bounds(root),site=solids.find(s=>s.area===area)
    assert.ok(box.min.x>=site.minX&&box.max.x<=site.maxX)
    assert.ok(box.min.z>=site.minZ&&box.max.z<=site.maxZ)
    assert.ok(box.min.y>minimum&&box.max.y<4.89)
    assert.ok(mounts.includes(root))
    let draws=0,triangles=0
    root.traverse(o=>{
      if(!o.isMesh)return
      draws++
      triangles+=o.geometry.index.count/3
    })
    assert.equal(draws,2)
    assert.ok(triangles<11000)
  }
})

// Replay the actual counter, arms, tap and downpipe in their local frames.
function fixture(root){
 const shapes={box:new T.BoxGeometry(),rod:new T.CylinderGeometry(.5,.5,1,12),bead:new T.SphereGeometry(.5,12,8),gem:new T.OctahedronGeometry(.5),bulb:new T.SphereGeometry(.5,8,5)}
 const put=(shape,x,y,z,w,h,d,color,rx=0,ry=0,rz=0)=>{
  const mesh=new T.Mesh(shapes[shape],new T.MeshBasicMaterial())
  mesh.position.set(x,y,z)
  mesh.rotation.set(rx,ry,rz,'YXZ')
  mesh.scale.set(w,h,d)
  root.add(mesh)
 }
 const skip=()=>{}
 return {put,box:(...a)=>put('box',...a),ball:(x,y,z,w,c)=>put('bulb',x,y,z,w,w,w,c),
   label:skip,solid:skip,logo:skip,rotor:skip,art:skip,figure:skip}
}

const taps=new T.Group()
taps.position.set(rainSite.x,rainSite.y,rainSite.z)
taps.rotation.y=rainSite.yaw
scene.add(taps)
splashWall.build(fixture(taps))
tastingCounter(fixture(scene))
scene.updateMatrixWorld(true)
const ray=new T.Raycaster()

for(const [slug,stop] of [['skywell',sipzip.stop],['three-chambers',tastingStop]]){
  test(slug+' is legible through the installed brackets from the cart and upright',()=>{
    const face=scene.getObjectByName(slug),coords=face.geometry.attributes.position
    const point=i=>face.localToWorld(new T.Vector3().fromBufferAttribute(coords,i))
    for(const height of [cartEye,PLAYER.eyeHeight]){
      const eye=new T.Vector3(stop.x,height,stop.z)
      for(let i=1;i<24;i++)for(let j=1;j<20;j++){
        const target=point(i).lerp(point(i+25),j/20)
        ray.set(eye,target.sub(eye).normalize())
        assert.ok(ray.intersectObject(scene,true)[0]?.object===face,
          [height,i,j].join(', '))
      }
    }
  })
}

test('the curling hoses miss every singer, bottle, sample, sign and package ray',()=>{
  for(const [root,stop,targets] of [
    [cistern,sipzip.stop,[...bottleBank.slots,catcher].map(({u,h})=>taps.localToWorld(new T.Vector3(u,h,bottleBank.front)))],
    [fan,tastingStop,vendorPrints.map(p=>new T.Vector3(p.x,p.y,p.z))]
  ])for(const height of [cartEye,PLAYER.eyeHeight]){
    const eye=new T.Vector3(stop.x,height,stop.z)
    for(const target of targets){
      ray.set(eye,target.clone().sub(eye).normalize())
      assert.equal(ray.intersectObject(root,true).length,0)
    }
  }
})

test('the moving wings have a clear space beneath the fan at every phase',()=>{
  let highest=-Infinity
  for(let i=0;i<36;i++){
    pose(i*Math.PI/32.4)
    organ.updateMatrixWorld(true)
    highest=Math.max(highest,bounds(organ).max.y)
  }
  const inside=new T.Box3()
  fan.traverse(o=>{
    if(!o.isMesh)return
    const p=o.geometry.attributes.position
    for(let i=0;i<p.count;i++){
      const point=o.localToWorld(new T.Vector3().fromBufferAttribute(p,i))
      if(Math.abs(point.x-pollinator.x)<.64&&point.z>.664)inside.expandByPoint(point)
    }
  })
  assert.ok(!inside.isEmpty()&&inside.min.y>highest+.032)
})
