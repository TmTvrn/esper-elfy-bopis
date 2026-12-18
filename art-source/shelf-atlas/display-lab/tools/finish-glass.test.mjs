import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {gooPrints,lidPair,mixSite} from '../floor/goo-shelf.js'
import {buildFloor} from '../floor/plan.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {cartEye} from '../floor/shot-framing.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Raycaster,Vector3}=await import('three')
const {default:grins}=await import('../floor/grins-live.js')
const {gooMix}=await import('../floor/goo-mix.js')
const {default:lamps}=await import('../floor/pillowforts-live.js')
const {cuts,swatch}=await import('../floor/finish-gel.js')
hooks.deregister()

const bounds=m=>new Box3().setFromObject(m,true)
function setup(make,reduced=false){
  const scene=new Group(),stops=new Map()
  let bank
  const play=make({scene,track:(m,d)=>stops.set(m,d),reduced,shop:{register:b=>{bank=b}},bus:{emit(){}}})
  scene.updateMatrixWorld(true)
  return {get:name=>scene.getObjectByName(name),bank,play,stops}
}

test('the luminous zipper sits on the crest, between the two words and entirely above the carton fronts',()=>{
  const {get,stops}=setup(grins)
  const header=buildFloor().accents.find(e=>e.logo==='grins'&&e.w>1)
  const imp=get('Split Grins • marquee'),badge=bounds(imp)
  const teeth=bounds(get('Split Grins • opal zipper'))
  const halo=bounds(get('Split Grins • lime spill'))
  const x=u=>header.x+(627-u)*header.w/1254
  assert(badge.min.x>x(720)&&badge.max.x<x(466))
  assert(badge.min.y>header.y-.3&&badge.max.y<header.y+.3)
  assert(teeth.min.x>x(620)&&teeth.max.x<x(565))
  assert(teeth.max.y-teeth.min.y>.31&&teeth.max.z<header.z)
  assert(teeth.min.x>halo.min.x&&teeth.max.x<halo.max.x)
  assert(halo.min.z<teeth.min.z)
  const shelf=get('Split Grins • Box office')
  assert(bounds(shelf).max.y<badge.min.y)
  assert(stops.get(imp)>stops.get(shelf))
})

test('the side-facing lids clear the shelf above and keep all three sleeve fronts at 4:3',()=>{
  const {get,stops}=setup(gooMix)
  const prints=gooPrints.filter(p=>p.vendor==='slime-division-tubs')
  assert.equal(prints.length,3)
  for(const p of prints)assert(Math.abs(p.w/p.h-4/3)<.0001)
  const caps=get('Slime Division • closed caps'),pair=caps.parent
  const b=bounds(pair),core=get('Quiver Glop • violet core'),film=get('Slime Division • lime coating and key')
  assert.equal(caps.count,2)
  assert(b.min.y>prints[1].y+prints[1].h*.5&&b.max.y<.631)
  assert(b.max.z<mixSite.z+.63&&b.min.z>mixSite.z+.58)
  assert(stops.get(pair)<stops.get(pair.parent))
  assert(bounds(film).max.z>bounds(core).max.z+.005)
  const target=new Vector3(mixSite.x+lidPair.x+.135,lidPair.y,mixSite.z+lidPair.z)
  for(const eye of [PLAYER.eyeHeight,cartEye]){
    const origin=new Vector3(target.x,eye,target.z+1.47)
    const direction=target.clone().sub(origin).normalize()
    const cast=new Raycaster(origin,direction)
    assert(cast.intersectObject(caps).length>0)
    const lip=cast.ray.at((mixSite.z+.65-origin.z)/direction.z,new Vector3())
    assert(lip.y<.631)
  }
})

test('three separate gel drops stay inside the warm lamp and leave a clear bore through the middle',()=>{
  const {get}=setup(lamps)
  const glass=get('BlobLight • amber'),liquid=get('BlobLight • suspended drops')
  const {position,ink}=liquid.geometry.attributes
  assert(glass.material.transparent&&!glass.material.depthWrite)
  assert.deepEqual([...new Set(ink.array)],[0,1,2])
  const b=bounds(glass)
  assert(b.containsBox(bounds(liquid)))
  const centers=[0,1,2].map(()=>new Box3())
  const p=new Vector3()
  for(let j=0;j<position.count;j++){
    p.fromBufferAttribute(position,j)
    const clearance=Math.hypot((p.x-10.887)/75.827,(p.y-190.503)/67.161)
    assert(clearance>1.1)
    centers[ink.getX(j)].expandByPoint(p)
  }
  const [bean,lower,upper]=centers
  assert(bean.max.x<lower.min.x&&bean.max.y<upper.min.y)
  assert(lower.max.y<upper.min.y)
  const through=glass.localToWorld(new Vector3(10.887,190.503,140))
  const direction=new Vector3(0,0,-1).transformDirection(glass.matrixWorld)
  assert.equal(new Raycaster(through,direction,0,.3).intersectObject(glass,true).length,0)
  const base=new URL('../floor/finish-gel.js',import.meta.url)
  for(const k of Object.keys(cuts))assert(existsSync(new URL(swatch(k),base)))
})

test('the glass rim, suspended drops and reflected pool follow the amber switch independently of the blue one',()=>{
  for(const reduced of [true,false]){
    const {get,bank,play}=setup(lamps,reduced)
    const [amber,blue]=bank.slots.slice(-2)
    const warm=get('BlobLight • amber').material.uniforms.level
    const drops=get('BlobLight • suspended drops').material.uniforms.level
    const pool=get('BlobLight • amber pool').material
    assert.equal(warm,drops)
    assert.equal(warm.value,1)
    blue.demo()
    play(1)
    assert.equal(warm.value,1)
    amber.demo()
    if(!reduced){
      play(1.28)
      assert(warm.value>0&&warm.value<1)
      assert.equal(warm.value,pool.opacity)
    }
    play(1.6)
    assert.equal(warm.value,0)
    assert.equal(get('BlobLight • blue pool').material.opacity,1)
    amber.demo()
    play(2.2)
    assert.equal(warm.value,1)
  }
})
