import assert from 'node:assert/strict'
import test from 'node:test'
import {registerHooks} from 'node:module'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {addArcade} from '../floor/arcade.js'
import {cartEye} from '../floor/shot-framing.js'
import {STEP} from '../floor/levels.js'
import {shelfScreens} from '../floor/visibility.js'
import power from '../floor/powerbay-feature.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const T=await import('three')
const {watchStore}=await import('../floor/renderer.js')
hooks.deregister()

const point=(x,y,z)=>({x,y,z})
const bounds=(p,r=0)=>({min:point(p.x-r,p.y-r,p.z-r),max:point(p.x+r,p.y+r,p.z+r)})
const capture=record=>{
  const boxes=[],backs=[]
  const draw={box:(...args)=>boxes.push(args),put(){},ball(){},solid(){},face(){},label(){},figure(){}}
  if(record)draw.opaqueBack=(x,y,z,w,h,d,c)=>{
    draw.box(x,y,z,w,h,d,c)
    backs.push({x,y,z,w,h,d})
  }
  addArcade(draw)
  return {boxes,backs}
}
const {backs,boxes}=capture(true)
const eyes=[PLAYER.eyeHeight,cartEye]

test('only the two fully solid kiosk backs participate and registration leaves the rendered boxes unchanged',()=>{
  assert.deepEqual(boxes,capture(false).boxes)
  assert.deepEqual(backs,[-4.75,4.75].map(x=>({x,y:STEP+1.397,z:31.26,w:4.09,h:2.412,d:.61})))
  const empty=shelfScreens([]),eye=point(4.75,STEP+cartEye,33.67)
  empty.prepare(eye)
  assert(!empty.hides(eye,bounds(point(4.75,eye.y,29.6))))
})

test('both heights and both approaches preserve visible tops, toes, corners, the power rail and the central aisle',()=>{
  const racks=shelfScreens([],backs)
  for(const back of backs)for(const side of [-1,1])for(const h of eyes){
    const eye=point(back.x,STEP+h,back.z+2.5*side)
    racks.prepare(eye)
    const plane=back.z+side*(back.d*.5-.04)
    const aim=(u,y,r=.01)=>racks.hides(eye,bounds(point(
      eye.x+2*u,2*(STEP+y)-eye.y,2*plane-eye.z
    ),r))
    assert(aim(0,1.2))
    assert(aim(1.87,2.45))
    assert(!aim(2.08,h),'past side')
    assert(!aim(2.002,h,.08),'corner exposed')
    assert(!aim(0,2.62),'above panel')
    assert(!aim(0,.18),'beneath panel')
    assert(!aim(0,2.546,.08),'tip exposed')
    assert(!aim(0,.252,.08),'foot exposed')
    assert(!racks.hides(eye,bounds(point(0,eye.y,2*plane-eye.z),.4)),'central lane')
    assert(!racks.hides(eye,bounds(point(back.x,eye.y,plane),.1)),'straddling')
    assert(!racks.hides(eye,bounds(point(back.x,eye.y,back.z+.59*side),.11)),'near face')
    const near=point(back.x,eye.y,back.z+side*.46)
    racks.prepare(near)
    assert(!racks.hides(near,bounds(point(back.x,eye.y,back.z-1.5*side),.1)),'inside cutoff')
  }
  for(const h of eyes){
    const eye=point(power.stop.x,STEP+h,power.stop.z)
    racks.prepare(eye)
    assert(!racks.hides(eye,{min:point(3.18,STEP+.72,31.582),max:point(6.33,STEP+1.153,31.983)}))
  }
})

test('every culled corner projects onto the opaque slab even from oblique and elevated positions',()=>{
  let hidden=0
  for(const b of backs){
    const racks=shelfScreens([],[b])
    for(const dx of [-3.2,-1.2,0,1.8,3])for(const side of [-1,1])for(const h of [...eyes,3.5]){
      const eye=point(b.x+dx,STEP+h,b.z+side*2.5)
      racks.prepare(eye)
      for(const x of [-7,-3.5,0,2,6])for(const y of [-2,.5,1.7,3,5.5])for(const d of [1,3,8]){
        const target=bounds(point(b.x+x,STEP+y,b.z-side*d),.151)
        if(!racks.hides(eye,target))continue
        hidden++
        const a=target.min,e=target.max
        for(const u of [a.x,e.x])for(const v of [a.y,e.y])for(const z of [a.z,e.z]){
          const t=(b.z+side*(b.d*.5-.04)-eye.z)/(z-eye.z)
          assert(t>0&&t<1)
          assert(Math.abs(eye.x+(u-eye.x)*t-b.x)<b.w*.5)
          assert(Math.abs(eye.y+(v-eye.y)*t-b.y)<b.h*.5)
        }
      }
    }
  }
  assert(hidden>0)
})

test('the store batch pass restores the far side after walking to it at either eye height',()=>{
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(75,1.6,.01,50)
  scene.userData.opaqueBacks=backs
  const track=watchStore(scene,{bays:[]},new URLSearchParams())
  const sides=[-1,1].map(s=>{
    const model=new T.Mesh(new T.BoxGeometry(.12,.12,.12),new T.MeshBasicMaterial())
    model.position.set(4.75,STEP+1.09,31.26+s*.68)
    scene.add(model)
    track(model)
    return model
  })
  for(const h of eyes)for(const s of [1,-1,1]){
    camera.position.set(4.75,STEP+h,31.26+s*2.5)
    camera.lookAt(4.75,STEP+1.09,31.26)
    camera.updateMatrixWorld()
    scene.onBeforeRender(null,scene,camera)
    assert.deepEqual(sides.map(o=>o.visible),[s<0,s>0])
  }
})
