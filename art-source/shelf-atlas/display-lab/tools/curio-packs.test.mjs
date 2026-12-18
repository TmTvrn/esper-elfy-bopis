import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {inspectionTarget} from '../floor/inspect.js'
import {cartEye} from '../floor/shot-framing.js'
import {basket,shopTarget,shelfPitch} from '../floor/shop.js'
import feature,{blister,boxes,curioBank,deck,pouch,puzzles,tub} from '../floor/curio-feature.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Matrix4,Mesh,Raycaster,Vector3}=await import('three')
const {default:live}=await import('../floor/curio-live.js')
const {pegHeight}=await import('../floor/curio-packs.js')
hooks.deregister()

function setup(reduced=false){
  const scene=new Group(),cart=basket(),banks=[]
  const shop={register(bank,stock,show){
    banks.push(bank)
    for(const p of stock)cart.stock(p.id,p,n=>show(p.id,n))
  }}
  const tick=live({scene,track(){},bus:{emit(){}},shop,reduced})
  const get=name=>scene.getObjectByName(name)
  const unit=name=>new Mesh(get(name).geometry,get(name).material)
  return {get,unit,scene,tick,cart,banks,slots:banks[0].slots}
}

const {stop}=feature
function aim(u,h,v,eye){
  const dx=curioBank.x-u-stop.x,dz=curioBank.z-v-stop.z
  return {...stop,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(h-eye,Math.hypot(dx,dz))}
}
function pass(unit,x,y){
  const ray=new Raycaster(new Vector3(x,y,100),new Vector3(0,0,-1),0,190)
  return ray.intersectObject(unit).length===0
}

test('the shelf rests on the desk rails and leaves all fourteen original cards inspectable',()=>{
  const plan=buildFloor(),bay=plan.bays.find(b=>b.id==='20'),{scene,banks,slots}=setup()
  const archive=bay.prims.filter(p=>p.img&&Math.abs(p.x)<1.2&&p.z>0)
  assert.equal(archive.length,14)
  const bounds=new Box3().setFromObject(scene)
  assert(bounds.min.x>=bay.x-1.2&&bounds.max.x<=bay.x+1.2)
  assert(bounds.min.z>bay.z-1.066&&bounds.max.z<bay.z)
  assert(Math.abs(bounds.min.y-bay.y-.628)<1e-6)
  for(const s of plan.world.solids)if(s.maxY>bay.y&&s.minY<bay.y+PLAYER.height)
    for(const {u} of slots)assert(bay.x-u<s.minX-.71||bay.x-u>s.maxX+.71||
      stop.z<s.minZ-.71||stop.z>s.maxZ+.71,s.area)
  for(const eye of [PLAYER.eyeHeight,cartEye]){
    const origin=new Vector3(stop.x,stop.y+eye,stop.z)
    for(const p of archive){
      const h=p.y+(p.face==='top'?p.h:p.h/2)
      const player=aim(p.x,h,p.z,eye)
      assert.equal(inspectionTarget([bay],player,eye,false)?.p,p)
      assert.equal(shopTarget(banks,player,eye),undefined)
      const ray=new Vector3(bay.x-p.x,bay.y+h,bay.z-p.z).sub(origin)
      const limit=ray.length()
      const cast=new Raycaster(origin,ray.normalize(),0,limit)
      assert.equal(cast.intersectObject(scene,true).length,0)
    }
  }
})

test('both eye heights can aim at every sample, each independent pack and the price strips',()=>{
  const {banks,slots}=setup(),eye=PLAYER.eyeHeight
  assert.match(shopTarget(banks,stop,eye).label,/Twist/)
  for(const slot of slots){
    for(const h of [slot.h,(deck-37)/1000]){
      const player=aim(slot.u,h,curioBank.front,eye)
      assert.equal(shopTarget(banks,player,eye)?.u,slot.u)
      const pitch=shelfPitch(banks,player,eye,cartEye)
      assert.equal(shopTarget(banks,{...player,pitch},cartEye)?.u,slot.u)
      assert.equal(shopTarget(banks,{...player,y:0},eye),undefined)
      assert.equal(shopTarget(banks,{...player,z:player.z-2},eye),undefined)
    }
  }
})

test('the two cartons, tub and crimped pouch match the dies and share no space in the lanes',()=>{
  const {get}=setup(),limits=[]
  for(const p of boxes){
    const id=p===blister?pouch.id:p.id
    const spec=new URL('../studies/claude/vendor-production/derivatives/flats/jobs/toys__'+id+'/flat-dieline.json',import.meta.url)
    const {params,units}=JSON.parse(readFileSync(spec))
    assert.equal(units,'mm')
    if(p===tub){
      assert(Math.abs(params.circumference-Math.PI*p.width)<.01)
      assert.equal(params.dia,p.width)
      assert.equal(params.H,p.height-40)
    }else{
      assert.equal(p.width,params.W)
      assert.equal(p.height,params.H)
      if(p!==blister)assert.equal(p.depth,params.D??params.gusset)
    }
    const bounds=new Box3(),tags=['',' • print']
    if(p===blister)tags.push(' • PET')
    for(const tag of tags){
      const o=get(p.id+tag)
      bounds.union(new Box3().setFromBufferAttribute(o.geometry.attributes.position))
    }
    const size=bounds.getSize(new Vector3())
    assert(size.distanceTo(new Vector3(p.width,p.height,p.depth))<.01)
    for(let n=0;n<p.capacity;n++){
      const m=new Matrix4()
      get(p.id).getMatrixAt(n,m)
      const here=bounds.clone().applyMatrix4(m)
      assert(here.min.z>335&&here.max.z<987)
      assert(!limits.some(b=>b.intersectsBox(here)))
      limits.push(here)
    }
  }
})

test('both header slots go through the ink and paper, with enough clearance for the mounting pin',()=>{
  const {unit}=setup()
  for(const pack of [pouch,blister]){
    const y=pegHeight-pack.base
    for(const tag of ['',' • print']){
      const m=unit(pack.id+tag)
      for(const p of [-2.65,0,2.65])assert(pass(m,0,y+p))
      assert(!pass(m,19,y)&&!pass(m,-19,y))
    }
  }
})

test('at rest, the three slides, the expanding coil and the pixel puzzle reset independently',()=>{
  const {get,unit,cart,slots}=setup(true),[casefile,pulse,glitch]=slots.slice(-3)
  const lid=get('Cryptid • crown'),hinge=get('Pulse • coil'),card=get('Glitch • match card')
  const body=unit('Glitch • circuit')
  assert(pass(body,19,158)&&!pass(body,-29,158))
  casefile.demo()
  assert.equal(get('Cryptid • strip 1').position.x,-45)
  assert.match(casefile.label,/2 of 3/)
  pulse.demo()
  assert.equal(hinge.morphTargetInfluences[0],1)
  assert.equal(get('Pulse • wink').position.y,102)
  casefile.demo()
  assert.equal(lid.position.y,334)
  glitch.demo()
  assert.match(glitch.label,/restored/)
  assert.equal(card.position.y,63)
  casefile.demo()
  assert.equal(lid.position.y,358)
  assert.match(casefile.label,/gaze/)
  pulse.demo()
  assert.equal(get('Pulse • wink').position.y,0)
  assert.equal(lid.position.y,358)
  assert.equal(card.position.y,63)
  casefile.demo()
  glitch.demo()
  assert.equal(card.position.y,234)
  assert.equal(lid.position.y,334)
  assert.equal(cart.size,0)
})

test('the release and recoil stay inside the sample lane, including mid-flight reversals',()=>{
  const {scene,get,tick,slots}=setup(),spring=slots[boxes.length+1],center=curioBank.x-puzzles[1].u
  const body=get('Pulse • coil')
  let high=0
  for(let i=0;i<=110;i++){
    if([0,34,39,52].includes(i))spring.demo()
    tick(i/32)
    scene.updateMatrixWorld(true)
    const bounds=new Box3().setFromObject(body.parent,true)
    assert(bounds.min.x>center-.152&&bounds.max.x<center+.152)
    assert(bounds.max.y<curioBank.y+deck/1000+.417)
    high=Math.max(high,body.morphTargetInfluences[0])
  }
  assert(high>=1)
  assert.equal(body.morphTargetInfluences[0],0)
})

test('five price pools consume and replenish each physical layer, including the detachable blister',()=>{
  const {cart,get}=setup()
  function verify(p,n){
    assert.equal(cart.available(p.id),n)
    assert.equal(get(p.id).count,n)
    assert.equal(get(p.id+' • print').count,n)
    if(p===blister)assert.equal(get(p.id+' • PET').count,n)
  }
  for(const p of boxes){
    verify(p,p.capacity)
    for(let i=p.capacity;i;i--){
      assert(cart.take(p.id))
      verify(p,i-1)
    }
    assert.equal(cart.take(p.id),false)
    assert.equal(cart.undo().id,p.id)
    verify(p,1)
    assert(cart.take(p.id))
  }
  const ticket=cart.pay()
  assert.equal(ticket.count,19)
  assert.equal(ticket.lines.length,5)
  assert.equal(ticket.total,314)
  cart.restock()
  for(const p of boxes)verify(p,p.capacity)
})
