import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {advance,gates,length,newLap,road} from '../floor/zoomkin-lap.js'
import {shopTarget,shelfPitch} from '../floor/shop.js'
import {cartEye} from '../floor/shot-framing.js'
import zoomkin from '../floor/zoomkin-feature.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'

const three=new URL('../../../../game/node_modules/three/',import.meta.url)
const hooks=registerHooks({resolve(id,ctx,next){
  const path=id==='three'?'build/three.module.js':id.startsWith('three/addons/')?'examples/jsm/'+id.slice(13):null
  return path?{url:new URL(path,three).href,shortCircuit:true}:next(id,ctx)
}})
const {Group}=await import('three')
const {sampleRack}=await import('../floor/sample-rack.js')
const {default:glidebay}=await import('../floor/glidebay-live.js')
const {scooterModel}=await import('../floor/glidebay-scooter.js')
const {circuit}=await import('../floor/zoomkin-course.js')
hooks.deregister()

const near=(a,b,tolerance=.00001)=>assert(Math.abs(a-b)<tolerance,a+' should be near '+b)
const start=()=>({...newLap(),phase:'running'})
function lapAt(controls={},dt=1/60){
  const lap=start()
  while(lap.time<60&&lap.phase==='running'){
    const lane=gates[lap.results.length]?.lane
    advance(lap,{left:lane<0,right:lane>0,...controls},dt)
  }
  assert.equal(lap.phase,'finished')
  return lap
}

test('the bank joins the straight and closes the lap at all three lane centres',()=>{
  for(const lane of [-1,0,1]){
    for(const d of [0,4.2,length/2-4.2,length/2+4.2,length-4.2,length]){
      const a=road(d-.000001,lane),b=road(d+.000001,lane)
      for(const key of ['x','y','z','bank'])near(a[key],b[key])
      near(Math.sin(a.heading),Math.sin(b.heading))
      near(Math.cos(a.heading),Math.cos(b.heading))
    }
  }
  for(let i=0;i<144;i++){
    const d=length*i/144,a=road(d,-1),b=road(d,1)
    near(Math.hypot(a.x-b.x,a.z-b.z),2)
    assert.ok(a.y<=b.y)
    assert.ok(a.bank>=0&&b.bank<=.341)
  }
})

test('boost, coast and brake can all light a full set with the same steering',()=>{
  const slow=lapAt({brake:true}),cruise=lapAt(),fast=lapAt({boost:true})
  for(const lap of [slow,cruise,fast]){
    assert.equal(lap.distance,length)
    assert.equal(lap.hits,8)
    assert.equal(lap.streak,8)
    assert.equal(lap.lane,0)
    assert.equal(lap.speed,0)
    assert.equal(lap.points,lap.results.reduce((a,b)=>a+b))
  }
  assert.ok(slow.time>cruise.time&&cruise.time>fast.time)
  assert.equal(fast.points-cruise.points,8*30)
  assert.equal(fast.points,1520)
  for(const fps of [10,28,120]){
    const lap=lapAt({boost:true},1/fps)
    near(lap.time,fast.time,.002)
    assert.deepEqual(lap.results,fast.results)
  }
})

test('waiting, pausing and completing stay still, releasing the bars centres the scooter',()=>{
  const lap=newLap()
  for(const phase of ['ready','paused','finished']){
    lap.phase=phase
    const copy=structuredClone(lap)
    advance(lap,{left:true,boost:true},1)
    assert.deepEqual(lap,copy)
  }
  lap.phase='running'
  advance(lap,{left:true},1)
  near(lap.lane,-1,.01)
  advance(lap,{},25)
  assert.equal(lap.hits,2)
  assert.deepEqual(lap.results,[0,0,125,0,125,0,0,0])
  assert.equal(lap.phase,'finished')
})

test('a direct visit targets one demo at both heights and leaves the three packs alone',()=>{
  const {stop}=zoomkin
  for(const s of buildFloor().world.solids)if(s.maxY>.05&&s.minY<PLAYER.height){
    const clearance=Math.hypot(Math.max(0,s.minX-stop.x,stop.x-s.maxX),Math.max(0,s.minZ-stop.z,stop.z-s.maxZ))
    assert.ok(clearance>.71,s.area)
  }
  for(const reduced of [true,false]){
    const scene=new Group(),banks=[],stock=[],shop={register(b,p){banks.push(b);stock.push(...p)}}
    const draw=glidebay({scene,shop,reduced,track(){}})
    const eye=PLAYER.eyeHeight
    const target=h=>shopTarget(banks,{...stop,pitch:shelfPitch(banks,stop,eye,h)},h)
    const plinth=target(eye)
    assert.match(plinth.label,/^Lift/)
    assert.equal(plinth.demo,target(cartEye).demo)
    draw(0)
    plinth.demo()
    draw(2)
    assert.match(target(cartEye).label,/Ride Zoomkin/)
    target(cartEye).demo()
    draw(4)
    assert.equal(target(eye).label,plinth.label)
    assert.deepEqual(stock.map(({id,capacity})=>[id,capacity]),
      [['arc-forge',3],['gloss-garage',5],['zoomkin',3]])
    assert.equal(banks.length,1)
  }
})

test('the course and shelf mould use finite vertices, independent lamps and one shared print',t=>{
  const scene=new Group(),gatesUpdate=circuit(scene)
  const shelf=scooterModel(),ride=scooterModel()
  assert.deepEqual(shelf.machine.geometry.attributes.position.array,ride.machine.geometry.attributes.position.array)
  assert.notEqual(shelf.rings.material,ride.rings.material)
  scene.add(ride.rings,ride.machine)
  const lap=start()
  const frames=scene.children.filter(o=>o.name.startsWith('Kickturn • gate '))
  assert.equal(frames.length,gates.length)
  assert.ok(scene.getObjectByName('Kickturn • arena print'))
  gatesUpdate(lap,true)
  for(const [i,frame] of frames.entries()){
    const {at,lane}=gates[i],p=road(at,lane)
    for(const key of ['x','y','z'])near(frame.position[key],p[key])
    assert.ok(frame.visible)
  }
  advance(lap,{left:true},2.7)
  gatesUpdate(lap,true)
  assert.equal(frames[0].visible,false)
  assert.equal(frames[1].visible,true)
  gatesUpdate(lap,false)
  assert.equal(frames[0].visible,true)
  assert.ok(frames[0].scale.x<frames[1].scale.x)
  let meshes=0,triangles=0
  scene.traverse(({geometry:g})=>{
    if(!g)return
    meshes++
    triangles+=(g.index?.count??g.attributes.position.count)/3
    for(const attr of ['position','normal'])assert.ok(g.attributes[attr].array.every(Number.isFinite))
  })
  t.diagnostic(meshes+' course and scooter meshes, '+triangles+' triangles')
  assert.ok(meshes<=24&&triangles<100000)
})

test('a ride can start mid-lift without a jump or a second launch on the way down',()=>{
  let slot,height=0,trips=0
  const shop={register(b){slot=b.slots[0]}}
  const draw=sampleRack({scene:new Group(),shop,track(){}},{
    name:'Lift',bank:{x:0,y:0,z:0,yaw:0,slots:[{u:0,label:'Lift'}]},
    stock:()=>({}),samples:[{duration:2,y:0,z:0,next:'Ride',ride:()=>trips++,
      build:()=>({root:new Group(),pose:f=>{height=f}})}]
  })
  draw(0)
  slot.demo()
  draw(.5)
  near(height,.25)
  slot.demo()
  near(height,.25)
  assert.equal(trips,1)
  draw(.75)
  slot.demo()
  near(height,.125)
  draw(1.1)
  near(height,0)
  assert.equal(slot.label,'Lift')
  assert.equal(trips,1)
})
