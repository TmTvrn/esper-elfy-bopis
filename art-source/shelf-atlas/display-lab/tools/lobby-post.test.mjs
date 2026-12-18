import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {checkout,checkoutStop,till} from '../floor/checkout.js'
import {terrace,terraceStop} from '../floor/terrace.js'
import {liftStop,shaft} from '../floor/lift-shaft.js'
import {liftLandings,liftTower} from '../floor/lift.js'
import {STEP} from '../floor/levels.js'
import {cartEye} from '../floor/shot-framing.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {postcardRect,rowHeight,sheetWidth} from '../floor/luna-postcard-layout.js'
import {lobbyCards} from '../floor/lobby-post-layout.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,PerspectiveCamera,Raycaster,Vector3}=await import('three')
const {lobbyPost}=await import('../floor/lobby-post.js')
const {addLanternCar}=await import('../floor/lantern-car.js')
hooks.deregister()

const scene=new Group(),tracked=[]
lobbyPost({scene,track:o=>tracked.push(o)})
scene.updateMatrixWorld()
const [stamp,glass,ticket,song]=tracked
const box=o=>new Box3().setFromObject(o,true)
const eyes=[PLAYER.eyeHeight,cartEye]

test('the three Luna Line postcards and the return ticket share one registered sheet',()=>{
  assert.equal(tracked.length,4)
  let ink,cost=0
  for(const root of tracked){
    const [fittings,face]=root.children
    assert.equal(root.children.length,2)
    if(!ink)ink=face.material
    assert.equal(face.material,ink)
    const [x,y,w,h]=postcardRect(lobbyCards,face.name)
    const {position,uv}=face.geometry.attributes
    const near=(a,b)=>assert(Math.abs(a-b)<.001)
    near(uv.getX(0)*sheetWidth,x)
    near(uv.getX(3)*sheetWidth,x+w)
    near((1-uv.getY(0))*rowHeight*lobbyCards.length,y)
    near((1-uv.getY(3))*rowHeight*lobbyCards.length,y+h)
    near(position.getX(1)-position.getX(0),2*(position.getY(0)-position.getY(2)))
    cost+=(face.geometry.index.count+fittings.geometry.index.count)/3
  }
  assert.deepEqual(tracked.map(g=>g.children[1].name),
    ['post-rush','noon-lantern','noon-lantern','picnic-geysers'])
  assert(cost<12000)
})

test('the stamp and the picnic card keep their existing footprints',()=>{
  const a=box(stamp),b=box(song)
  assert(a.min.x>till.x-till.width/2&&a.max.x<till.x+till.width/2)
  assert(a.min.z>till.z-till.depth/2&&a.max.z<till.z+till.depth/2)
  assert(a.min.y>3.4&&a.max.y<4.8)
  assert(b.min.x>terraceStop.x+1.695&&b.max.x<terraceStop.x+3.525)
  assert(b.min.y>STEP+.9&&b.max.y<STEP+2.5)
  assert(b.min.z>.12&&b.max.z<.4)
})

test('both lift signs stay clear of the doors, car, thresholds and wheel view',()=>{
  const lower=box(glass),upper=box(ticket)
  assert(lower.min.z>shaft.front&&lower.max.z<shaft.front+.08)
  assert(lower.min.x>shaft.left&&lower.max.x<shaft.right&&lower.max.y<STEP)
  assert(upper.max.x<shaft.left&&upper.min.y>STEP&&upper.min.y<STEP+1.09&&upper.max.y<STEP+1.68)
  assert(upper.min.z>5.93&&upper.max.z<6.07)
  // Leave the whole face above the brass finial on the guardrail.
  assert(box(ticket.children[1]).min.y>STEP+1.225)
  const lift=new Group(),pose=addLanternCar(lift)
  for(let i=0;i<=10;i++){
    const f=i/10
    for(const state of [[0,f,0],[STEP,0,f],[2*STEP*f,0,0]]){
      pose(...state)
      lift.updateMatrixWorld()
      const car=box(lift)
      assert(car.min.z-lower.max.z>.025)
      assert(!car.intersectsBox(upper))
    }
  }
  for(const eye of eyes){
    const from=new Vector3(shaft.x,STEP+eye,shaft.z)
    const direction=new Vector3(0,6.42,20).sub(from)
    const ray=new Raycaster(from,direction.normalize())
    assert.equal(ray.intersectObjects([glass,ticket],true).length,0)
  }
})

test('checkout lettering, picnic instructions and both lift lintels stay readable',()=>{
  const labels=[]
  const api={put(){},box(){},ball(){},solid(){},label(text,x,y,z,yaw,w,h){
    labels.push({text,x,y,z,yaw,w,h})
  }}
  for(const build of [checkout,terrace,liftTower,liftLandings])build(api)
  function clear(stop,words,yaw=0){
    const found=labels.filter(l=>words.includes(l.text)&&l.y>(stop.y||0)&&
      l.y<(stop.y||0)+5&&l.yaw===yaw)
    assert.deepEqual(new Set(found.map(l=>l.text)),new Set(words))
    for(const eye of eyes){
      const from=new Vector3(stop.x,(stop.y||0)+eye,stop.z)
      for(const {x,y,z,w,h,text} of found)for(const i of [-.5,0,.5])for(const j of [-.5,.5]){
        const delta=new Vector3(x+i*w,y+j*h,z).sub(from)
        const far=delta.length()
        const ray=new Raycaster(from,delta.normalize(),0,far)
        assert.equal(ray.intersectObject(scene,true).length,0,text)
      }
    }
  }
  clear(checkoutStop,['STAR POST','CHECKOUT','01','02','EXPRESS','FAMILY'])
  clear(liftStop,['LANTERN LIFT','01    •    02    •    03'])
  clear({x:shaft.x,y:STEP,z:2.31},['LANTERN LIFT','01    •    02    •    03'],Math.PI)
  clear(terraceStop,['CHIMEPUFF PICNIC','CHIME BUN   $4','ORDER HERE','TAP','TRAY','RETURN','WASTE'])
})

test('the Loop ticket fits beside the lift in both wide and 4:3 desktop menus',()=>{
  // The visitor menu offsets the view beside its copy. Keep the art
  // inside the frame and above the visitor badge on a 4:3 screen too.
  const eye=new PerspectiveCamera(61,1,.1,500)
  eye.position.set(shaft.x,STEP+1.62,2.31)
  eye.lookAt(shaft.x,STEP+1.86,6.4)
  eye.updateMatrixWorld()
  const face=ticket.getObjectByName('noon-lantern')
  for(const [w,h] of [[1024,768],[1280,800],[1920,1080]]){
    eye.setViewOffset(w,h,-Math.round(w*.208),0,w,h)
    for(let i=0;i<4;i++){
      const p=new Vector3().fromBufferAttribute(face.geometry.attributes.position,i)
      face.localToWorld(p).project(eye)
      assert(p.x>.5&&p.x<1&&p.y>-.35&&p.y<.2)
    }
  }
})
