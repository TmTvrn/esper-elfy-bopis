import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import feature,{prisms,cradleBank,sample} from '../floor/cradle-feature.js'
import {listeningSite,listeningPrints} from '../floor/listening-table.js'
import {shopTarget,shelfPitch,basket} from '../floor/shop.js'
import {cartEye} from '../floor/shot-framing.js'
import {buildFloor} from '../floor/plan.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'

const spec=JSON.parse(readFileSync(new URL('../studies/neon/vendor-art/structural/crystal-cradle/dimensions.json',import.meta.url)))
const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Group,Box3,Mesh,Matrix4,Raycaster,Vector3}=await import('three')
const {default:cradle}=await import('../floor/cradle-live.js')
hooks.deregister()

function setup(reduced=false){
  const scene=new Group(),sounds=[],banks=[],cart=basket()
  const shop={register(bank,items,show){
    banks.push(bank)
    for(const item of items)cart.stock(item.id,item,n=>show(item.id,n))
  }}
  const draw=cradle({scene,shop,track(){},reduced,bus:{emit:(key,notes)=>sounds.push([key,notes])}})
  const get=name=>scene.getObjectByName(name)
  return {scene,draw,get,sounds,banks,cart,demo:banks[0].slots.at(-1).demo}
}

function check(actual,value,error=.01){
  assert(Math.abs(actual-value)<error,actual+' expected near '+value)
}

// Intersect the flat parts and the board individually. A texture with a
// transparent rectangle or an opaque collision box cannot pass this test.
test('three chamfered openings and two register punches go through the board',()=>{
  const {get}=setup(),body=get('Crystal Cradle'),label=get('Calyx Orbit')
  const {width,height,depth}=spec.finished_carton
  const model=new Mesh(body.geometry,body.material),print=new Mesh(label.geometry,label.material)
  const size=new Box3().setFromObject(model).getSize(new Vector3())
  check(size.x,width,.3)
  check(size.y,height,.2)
  check(size.z,depth,.2)
  const hit=(x,y,z,dx,dy,dz,mesh=model)=>new Raycaster(new Vector3(x,y,z),
    new Vector3(dx,dy,dz),0,6).intersectObject(mesh).length>0
  const portal=spec.light_through_apertures.front_portal
  const side=portal.width/2,[lo,hi]=portal.z_range
  for(const [mesh,direction] of [[model,1],[model,-1],[print,1]]){
    const blocked=(x,y)=>hit(x,y,60*direction,0,0,-direction,mesh)
    for(const [x,y] of [[0,lo+.1],[0,hi-.1],[side-.1,85],[-side+.1,85],[34,43]])assert(!blocked(x,y))
    for(const [x,y] of [[0,lo-.1],[0,hi+.1],[side+.1,85],[-side-.1,85],[36,43]])assert(blocked(x,y))
  }
  const tag=spec.duet_tag_compatibility
  for(const [y,r] of [[tag.rear_register_hole_z,tag.rear_register_hole_diameter/2],
    [tag.rear_cord_slot_z,tag.rear_cord_slot_width/2]]){
    assert(!hit(r-.1,y,-60,0,0,1))
    assert(hit(r+.1,y,-60,0,0,1))
  }
  const sky=spec.light_through_apertures.top_skylight.width/2
  assert(!hit(0,160,sky-.1,0,-1,0))
  assert(hit(0,160,sky+.1,0,-1,0))
  assert(hit(sky-2,160,sky-2,0,-1,0))
  assert(!hit(sky-6,160,sky-6,0,-1,0))
})

test('the true folded V, clear seat and tip support follow the study heights',()=>{
  const {get}=setup(),body=get('Crystal Cradle')
  const {seat_geometry:seat}=spec.internal_v_cradle
  const model=new Mesh(body.geometry,body.material)
  const height=(x,z,top=62)=>new Raycaster(new Vector3(x,top,z),new Vector3(0,-1,0))
    .intersectObject(model)[0].point.y
  // The top of each flap sits one board thickness above its score line.
  const sheet=spec.board_and_finishing.assumed_caliper_mm
  check(height(0,24),seat.center_valley_z+sheet)
  const w=seat.assembled_crystal_aperture_width/2
  for(const s of [-1,1]){
    check(height(43*s,24),40+43*18/44+sheet)
    check(height((w+1.5)*s,7),40+(w+1.5)*18/44+sheet)
    assert(height((w+.1)*s,7)>49.6) // copper edge over the seat
    check(height((w-.1)*s,7),sheet)
    check(height(10,(w-.1)*s),sheet)
    check(height(10,(w+.1)*s),40+10*18/44+sheet)
  }
  const pack=spec.finished_carton
  check(height(0,0),pack.crystal_display_zone_z_min,.15)
  const pose=new Matrix4()
  for(const [i,p] of prisms.entries()){
    const cuts=get(p.id),{geometry:g}=cuts
    g.computeBoundingBox()
    check(g.boundingBox.min.y,pack.crystal_display_zone_z_min)
    check(g.boundingBox.max.y,pack.crystal_display_zone_z_max)
    check(g.boundingBox.max.x,26.5)
    assert.equal(g.attributes.position.count,48*3)
    for(let j=0;j<cuts.count;j++){
      cuts.getMatrixAt(j,pose)
      const frame=new Matrix4()
      body.getMatrixAt(i*cuts.count+j,frame)
      assert(pose.equals(frame))
      check(pose.elements[12],1000*p.u)
      check(pose.elements[13],888+54*j)
      check(pose.elements[14],533-133*j)
    }
  }
})

test('the tray stays within its table, clear of the flower and cabinet lettering',()=>{
  const {scene,draw,demo}=setup(),{x,z}=listeningSite
  assert.equal(listeningPrints.length,24)
  assert.equal(feature.prints,undefined)
  assert.equal(feature.build,undefined)
  demo()
  for(let i=0;i<28;i++){
    draw(i*.1)
    const b=new Box3().setFromObject(scene)
    assert(b.min.x>=x-1.345&&b.max.x<x-.60)
    assert(b.min.z>=z-.616&&b.max.z<z-.195)
    assert(b.min.y>=.854-1e-6&&b.max.y<1.155)
  }
  const stop=feature.stop
  for(const s of buildFloor().world.solids)if(s.maxY>0&&s.minY<PLAYER.height)
    assert(stop.x<s.minX-.71||stop.x>s.maxX+.71||stop.z<s.minZ-.71||stop.z>s.maxZ+.71,s.area)
})

test('the sample and each colour are separately reachable from both eye heights',()=>{
  const {banks}=setup(),eye=PLAYER.eyeHeight,{stop}=feature
  assert.equal(shopTarget(banks,stop,eye).id,'calyx-tide')
  for(const slot of [...cradleBank.slots,sample]){
    const dx=cradleBank.x-slot.u-stop.x,dz=cradleBank.z-cradleBank.front-stop.z
    const player={...stop,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(slot.h-eye,Math.hypot(dx,dz))}
    const hit=shopTarget(banks,player,eye)
    assert.equal(hit.u,slot.u)
    const pitch=shelfPitch(banks,player,eye,cartEye)
    assert.equal(shopTarget(banks,{...player,pitch},cartEye).u,slot.u)
    assert.equal(shopTarget(banks,{...player,z:stop.z-2},eye),undefined)
    assert.equal(shopTarget(banks,{...player,z:stop.z+1},eye),undefined)
  }
})

test('the full carton, artwork, jewel and glint leave the shelf together',()=>{
  const {cart,get,draw}=setup()
  for(const p of prisms){
    assert.equal(get(p.id).count,3)
    for(let left=2;left>=0;left--){
      assert(cart.take(p.id))
      assert.equal(get(p.id).count,left)
      for(const name of ['Crystal Cradle','Calyx Orbit'])assert.equal(get(name).count,9-cart.size)
    }
    assert.equal(cart.take(p.id),false)
  }
  draw(2)
  assert.equal(get('Glints').count,0)
  cart.undo()
  assert.equal(get('calyx-dusk').count,1)
  const bill=cart.pay()
  assert.equal(bill.total,144)
  assert.equal(bill.count,8)
  assert.equal(cart.available('calyx-dawn'),0)
  cart.restock()
  for(const p of prisms)assert.equal(get(p.id).count,3)
  draw(0)
  assert(get('Glints').count>0)
})

test('six resonators play once on command, with a static reduced-motion version',()=>{
  for(const reduced of [true,false]){
    const {demo,get,draw,sounds,cart}=setup(reduced)
    const ring=get('Orbit'),bloom=get('Prism bloom')
    draw(0)
    const start=ring.rotation.y
    demo()
    demo()
    draw(1.25)
    assert.equal(sounds.length,1)
    assert.equal(sounds[0][0],'sound')
    assert.equal(sounds[0][1].length,6)
    assert.equal(ring.rotation.y===start,reduced)
    assert.equal(bloom.visible,!reduced)
    assert.equal(cart.size,0)
    if(reduced)assert.equal(get('Glints').count,0)
    draw(2.6)
    assert.equal(bloom.visible,false)
  }
})
