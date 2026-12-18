import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {cut,height,trails,width} from '../floor/three-trails-layout.js'
import route from '../floor/trailmap-feature.js'
import sofa from '../floor/pogoform-feature.js'
import {cartEye} from '../floor/shot-framing.js'
import {shopTarget,shelfPitch} from '../floor/shop.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Raycaster,Vector3}=await import('three')
const {FIELD_OF_VIEW}=await import('../../../../game/src/render/cameras.js')
const {gardenCanopy}=await import('../floor/garden-canopy.js')
const {default:trailmap}=await import('../floor/trailmap-live.js')
const {default:pogoform}=await import('../floor/pogoform-live.js')
hooks.deregister()

function install(build){
  const scene=new Group()
  let bank
  const tick=build({scene,track(){},bus:{emit(){}},shop:{register(b){bank=b}}})
  const [root]=scene.children
  root.position.set(0,0,0)
  root.rotation.set(0,0,0)
  scene.updateMatrixWorld()
  return {get:key=>scene.getObjectByName(key),bank,tick}
}
const garden=install(gardenCanopy),club=install(trailmap),fort=install(pogoform)
const rooms=[garden,club,fort]
const near=(a,b)=>assert(Math.abs(a-b)<1e-3,a+' vs '+b)
const box=o=>new Box3().setFromObject(o,true)

test('each scene has one rigid fitting and one correctly folded two-to-one print',()=>{
  let paper
  for(const [i,[key]] of trails.entries()){
    const print=rooms[i].get(key)
    if(!paper)paper=print.material
    assert.equal(print.material,paper)
    const parts=print.parent.children
    assert.equal(parts.length,2)
    assert(parts.reduce((n,p)=>n+p.geometry.index.count,0)<24000)
    const {position:p,uv}=print.geometry.attributes
    const sides=i===2?2:1,N=p.count/sides
    const at=j=>new Vector3().fromBufferAttribute(p,j)
    const [x,y,w,h]=cut(key)
    for(let side=0;side<sides;side++){
      const start=side*N
      near(uv.getX(start)*width,x+side*w)
      near(uv.getX(start+N-1)*width,x+(1-side)*w)
      let length=0
      for(let k=start;k<start+N;k+=2){
        if(k>start)length+=at(k).distanceTo(at(k-2))
        near((1-uv.getY(k))*height,y+h)
        near((1-uv.getY(k+1))*height,y)
        assert(at(k+1).y>at(k).y)
      }
      near(length,2*at(start).distanceTo(at(start+1)))
    }
  }
})

test('the bronze frieze clears the opening pods and the Attic ceiling',()=>{
  const scenic=garden.get('lantern-delta').parent
  const {min,max}=box(scenic)
  assert(min.y>4.9&&max.y<7.45)
  assert(min.x>-2.5&&max.x<2.5&&max.z<2.62)
  const pods=scenic.parent.children.filter(o=>o!==scenic&&o.isGroup)
  assert.equal(pods.length,4)
  for(let n=0;n<15;n++){
    garden.tick(n*.5)
    for(const pod of pods)assert(!box(scenic).intersectsBox(box(pod)))
  }
})

test('the travel case stays over its own cabinet, with the whole map visible at both heights',()=>{
  const {stop,view,bank,kits}=route
  const print=club.get('saddle-of-glass')
  const {min,max}=box(print.parent)
  assert(min.y>=2.014&&max.y<3.72)
  assert(min.x>-1.145&&max.x<1.145&&min.z>.13&&max.z<1.19)
  const [,eyeY,z]=view.from
  const tilt=Math.atan2(view.to[1]-eyeY,z-view.to[2])
  const half=FIELD_OF_VIEW*Math.PI/360
  for(const eye of [eyeY-bank.y,cartEye]){
    assert(Math.atan2(max.y-eye,z-max.z)<tilt+half)
    assert(Math.atan2(-eye,z-1.19)>tilt-half)
  }
  for(const eye of [PLAYER.eyeHeight,cartEye]){
    const pitch=shelfPitch([club.bank],stop,PLAYER.eyeHeight,eye)
    const hit=shopTarget([club.bank],{...stop,pitch},eye)
    assert.equal(hit.u,kits[1].u)
    const bounds=box(print)
    assert(Math.atan2(bounds.max.y-eye,stop.z-bounds.max.z)<pitch+half)
    assert((bounds.min.y-eye)/(stop.z-bounds.min.z)>(2.28-eye)/(stop.z-1.046))
  }
})

test('the turning seat passes under the fabric and the jumping arch stays in front',()=>{
  const cloth=box(fort.get('quilt-fault'))
  const pieces=['seat','arch','left arm','right arm','pouf','wedge'].map(name=>fort.get('Pogoform • '+name))
  fort.bank.slots[1].demo()
  for(let n=0;n<=32;n++){
    fort.tick(n/16)
    for(const piece of pieces){
      const b=box(piece)
      assert(b.max.y+.012<cloth.min.y||b.min.z>cloth.max.z+.012,piece.name)
    }
  }
})

test('the tiny stitched arch is visible through the full-size fort',()=>{
  const scene=new Group()
  pogoform({scene,track(){},cameras:{fixed:true}})
  scene.updateMatrixWorld()
  const print=scene.getObjectByName('quilt-fault')
  const eye=new Vector3(...sofa.view.from)
  const {position}=print.geometry.attributes
  // Read positions from the actual bent hem, interpolating between
  // its paired vertices. Landmarks use the uncropped 1344 × 756 art.
  const N=position.count/4-1
  for(const [x,y] of [[601,541],[650,457],[672,437],[740,540],[670,551],[672,492],[630,464],[710,468],[673,470]]){
    const u=N*x/1344,i=Math.floor(u),v=(714-y)/672
    const edge=j=>new Vector3().fromBufferAttribute(position,2*j)
      .lerp(new Vector3().fromBufferAttribute(position,2*j+1),v)
    const aim=print.localToWorld(edge(i).lerp(edge(i+1),u-i))
    const ray=new Raycaster(eye,aim.sub(eye).normalize())
    assert.equal(ray.intersectObject(scene,true)[0]?.object,print)
  }
})
