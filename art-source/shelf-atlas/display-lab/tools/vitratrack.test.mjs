import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {guideAim} from '../floor/product-guide.js'
import {shelfPitch,shopTarget} from '../floor/shop.js'
import {cartEye} from '../floor/shot-framing.js'
import feature,{corner} from '../floor/vitratrack-feature.js'
import glide,{bank as scooters} from '../floor/glidebay-feature.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Raycaster,Vector3}=await import('three')
const {default:live}=await import('../floor/vitratrack-live.js')
const {editions,route}=await import('../floor/vitratrack-stone.js')
hooks.deregister()

const {stop}=feature
function setup(reduced=false,fixed=false){
  const scene=new Group(),events=[]
  let bank
  const shop={register(b,items,show,place){
    bank=b
    assert.equal(place,stop)
    assert.deepEqual(items,[])
  }}
  const tick=live({scene,track(){},shop,reduced,cameras:{fixed},bus:{emit:(...a)=>events.push(a)}})
  const get=name=>scene.getObjectByName(name)
  scene.updateMatrixWorld(true)
  const arrivals=()=>events.filter(e=>e[0]==='vitra-charge').length
  const breaks=()=>events.filter(e=>e[0]==='vitra-open').length
  return {get,tick,arrivals,breaks,bank,slot:bank.slots[0],root:get(stop.name)}
}

test('the Vitra inlay uses the tileable swatch and the silver VF mark',()=>{
  assert.equal(editions.length,2)
  for(const [job,kind,crop] of editions){
    const file='../studies/claude/vendor-production/derivatives/game/faces/'+job+'/'+kind+'.json'
    const {status,job_id,outputs}=JSON.parse(readFileSync(new URL(file,import.meta.url)))
    assert.equal(status,'ready')
    assert.equal(job_id,'retail/vitra-floor-track-tiles')
    assert.deepEqual(outputs.find(p=>p.file===kind+'-512.webp').content_px,crop)
  }
})

test('the solved copper line connects both dock seams through a pair of ninety degree turns',()=>{
  const {get,root,arrivals}=setup(false,true)
  const [x,z,a]=route(0),[u,v,b]=route(1)
  assert(Math.abs(corner.x+x/1000-4.65)<1e-8&&Math.abs(x-u)<1e-7)
  assert(Math.abs(corner.z+z/1000-41.98)<1e-8&&Math.abs(corner.z+v/1000-42.76)<1e-8)
  assert.equal(a,0)
  assert.equal(b,Math.PI)
  root.scale.setScalar(1)
  root.position.set(0,0,0)
  root.updateMatrixWorld(true)
  // Sample the actual track, ignoring the bright seam that lights on completion.
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0),0,16)
  const paving=[get('Vitra inlay'),get('Copper corner')]
  for(let i=1;i<300;i++){
    const [x,z]=route(i/300)
    ray.ray.origin.set(x,13,z)
    const hit=ray.intersectObjects(paving)[0]
    assert(hit&&hit.point.y>6,'copper gap along the route at '+i)
  }
  assert.equal(arrivals(),0)
})

test('one pulse reaches the occupied cradle after the second turn, with instant reduced motion',()=>{
  const {root,get,tick,slot,arrivals,breaks}=setup()
  const wheel=get('Copper corner'),current=get('Copper current'),pulse=get('Charge pulse')
  assert(!current.visible&&!pulse.visible)
  slot.demo()
  tick(.26)
  assert(wheel.rotation.y>Math.PI/2&&wheel.rotation.y<Math.PI)
  slot.demo()
  tick(.59)
  assert.equal(wheel.rotation.y,Math.PI/2)
  assert(!current.visible)
  slot.demo()
  tick(1.138)
  assert.equal(Math.abs(wheel.rotation.y),0)
  for(let i=1;i<53;i++){
    tick(1.138+i*.02)
    assert(current.visible&&pulse.visible)
    assert.equal(arrivals(),0)
    const bounds=new Box3().setFromObject(root,true)
    assert(bounds.min.y>=0&&bounds.max.y<=.008001)
    assert(bounds.min.x>4.64999&&bounds.max.x<6.21001&&bounds.min.z>41.58999&&bounds.max.z<43.15001)
  }
  tick(2.41)
  tick(7)
  assert(current.visible&&!pulse.visible)
  assert.equal(current.geometry.drawRange.count,current.geometry.index.count)
  assert.equal(arrivals(),1)
  assert.equal(breaks(),0)
  slot.demo()
  assert.equal(breaks(),1)
  assert(!current.visible)
  const calm=setup(true)
  calm.slot.demo()
  calm.slot.demo()
  assert(calm.get('Copper current').visible)
  assert.equal(calm.arrivals(),1)
  assert.equal(calm.breaks(),0)
  calm.slot.demo()
  calm.slot.demo()
  assert.equal(calm.breaks(),1)
})

test('the flat track has its own aim at both heights and preserves the original Glide Bay controls',()=>{
  const {bank,slot}=setup(),banks=[bank,scooters]
  const pose={...stop,...guideAim({bank,slot,stop},PLAYER.eyeHeight)}
  const pitch=shelfPitch(banks,pose,PLAYER.eyeHeight,cartEye)
  assert.equal(shopTarget(banks,stop,PLAYER.eyeHeight).bank,bank)
  assert.equal(shopTarget(banks,{...pose,pitch},cartEye).bank,bank)
  assert.equal(shopTarget(banks,{...stop,y:5.4},PLAYER.eyeHeight),undefined)
  for(const slot of scooters.slots)for(const eye of [PLAYER.eyeHeight,cartEye]){
    const p={...glide.stop,...guideAim({bank:scooters,slot,stop:glide.stop},eye)}
    assert.equal(shopTarget(banks,p,eye).bank,scooters)
  }
  const {world}=buildFloor()
  for(const s of world.solids){
    if(s.minY>=PLAYER.height||s.maxY<=0)continue
    assert(s.maxX<=4.65||s.minX>=6.21||s.maxZ<=41.59||s.minZ>=43.15,s.area)
    assert(Math.hypot(Math.max(0,s.minX-stop.x,stop.x-s.maxX),Math.max(0,s.minZ-stop.z,stop.z-s.maxZ))>.82,s.area)
  }
})
