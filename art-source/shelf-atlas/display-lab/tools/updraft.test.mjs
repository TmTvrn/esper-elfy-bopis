import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {inspectionTarget} from '../floor/inspect.js'
import {buildFloor} from '../floor/plan.js'
import {guideAim} from '../floor/product-guide.js'
import {basket,shelfPitch,shopTarget} from '../floor/shop.js'
import {cartEye} from '../floor/shot-framing.js'
import feature,{base,kits,updraftBank} from '../floor/updraft-feature.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Matrix4,Raycaster,Vector3}=await import('three')
const {default:live}=await import('../floor/updraft-live.js')
const {plates}=await import('../floor/updraft-art.js')
const {pegY}=await import('../floor/updraft-stock.js')
hooks.deregister()

const {stop}=feature
const bounds=m=>new Box3().setFromObject(m,true)
function setup(reduced=false){
  const scene=new Group(),cart=basket(),banks=[]
  const shop={register(bank,stock,show){
    banks.push(bank)
    for(const p of stock)cart.stock(p.id,p,n=>show(p.id,n))
  }}
  const tick=live({scene,track(){},bus:{emit(){}},shop,reduced})
  const get=name=>scene.getObjectByName(name)
  const {slots}=banks[0]
  return {get,scene,tick,cart,banks,slots,games:slots.slice(kits.length)}
}

test('both decks clear the old prints and ten launch wall facings are still inspectable',()=>{
  const {extras,world}=buildFloor(),{scene,banks,slots}=setup()
  const wall=extras.find(b=>b.title==='Moon Buddies')
  const cards=wall.prims.filter(p=>p.source==='134-01'||p.source==='134-06')
  const box=bounds(scene)
  assert(box.min.z>wall.z-1.65)
  assert(box.max.y<wall.y+1.615)
  const exposed=cards.filter(p=>Math.abs(wall.x-p.x-stop.x)>1.4)
  assert.equal(exposed.length,10)
  const point=new Vector3()
  scene.traverse(m=>{
    if(!m.isMesh||m.isInstancedMesh)return
    const a=m.geometry.attributes.position
    for(let j=0;j<a.count;j++){
      point.fromBufferAttribute(a,j).applyMatrix4(m.matrixWorld)
      const h=point.y-wall.y
      const front=h>.9815?1.278:h>.8645?1.3855:1.322
      assert(wall.z-point.z>front,m.name+' at '+h+' m')
    }
  })
  for(const solid of world.solids)if(solid.maxY>stop.y&&solid.minY<stop.y+PLAYER.height)
    for(const {u} of slots)assert(stop.x-u<solid.minX-.71||stop.x-u>solid.maxX+.71||
      stop.z<solid.minZ-.71||stop.z>solid.maxZ+.71,solid.area)
  for(const eye of [PLAYER.eyeHeight,cartEye])for(const p of exposed){
    const x=wall.x-p.x,h=p.y+p.h/2,d=wall.z-p.z-stop.z
    const player={...stop,x,yaw:wall.ry,pitch:Math.atan2(h-eye,d)}
    assert.equal(inspectionTarget([wall],player,eye,false)?.p,p)
    assert.equal(shopTarget(banks,player,eye),undefined)
    const ray=new Vector3(0,h-eye,d),limit=ray.length()
    const cast=new Raycaster(new Vector3(x,wall.y+eye,stop.z),ray.normalize(),0,limit)
    assert.equal(cast.intersectObject(scene,true).length,0,p.source)
  }
})

test('all five controls and four stock lanes work at standing and cart height',()=>{
  const {banks,slots}=setup(),eye=PLAYER.eyeHeight
  assert.match(shopTarget(banks,stop,eye).label,/Roll the rock/)
  assert.equal(slots.length,9)
  for(const slot of slots)for(const h of [slot.h,slot.demo?.945:.387]){
    const player={...stop,...guideAim({bank:banks[0],slot:{...slot,h},stop},eye)}
    assert.equal(shopTarget(banks,player,eye)?.u,slot.u)
    const pitch=shelfPitch(banks,player,eye,cartEye)
    assert.equal(shopTarget(banks,{...player,pitch},cartEye)?.u,slot.u)
    assert.equal(shopTarget(banks,{...player,y:0},eye),undefined)
    assert.equal(shopTarget(banks,{...player,z:stop.z-2},eye),undefined)
  }
})

test('seven print plates follow three box dielines and two slotted pilot cards per peg position',()=>{
  const {get}=setup(),matrix=new Matrix4()
  assert.equal(plates.length,7)
  for(const [i,p] of kits.entries()){
    const {key}=plates.find(plate=>plate.i===i)
    const path='../studies/claude/vendor-production/derivatives/flats/jobs/'+key+'/flat-dieline.json'
    const {units,params,windows}=JSON.parse(readFileSync(new URL(path,import.meta.url)))
    assert.equal(units,'mm')
    const shape=get(p.id),face=get(p.id+' • print')
    const b=new Box3().setFromBufferAttribute(shape.geometry.attributes.position)
    b.union(new Box3().setFromBufferAttribute(face.geometry.attributes.position))
    const {W,H,D,bubble_depth}=params
    if(D)assert(b.getSize(new Vector3()).distanceTo(new Vector3(W,H,D))<.01)
    else{
      assert.equal(b.max.x-b.min.x,2*W+6)
      assert.equal(b.max.y-b.min.y,H+36)
      assert(Math.abs(pegY-base-(H+25.2-11.7/2))<.01)
      const clear=get(p.id+' • bubble').geometry.attributes.position
      const bubble=new Box3().setFromBufferAttribute(clear)
      const [,y,w,h]=windows[0].bbox
      assert(Math.abs(bubble.min.y-(H-y-h))<.01)
      assert(Math.abs(bubble.max.x-(149+w/2))<.01)
      assert.equal(bubble.max.z-bubble.min.z,bubble_depth)
    }
    for(let j=0;j<p.capacity;j++){
      shape.getMatrixAt(j,matrix)
      const [x,y,z]=new Vector3().setFromMatrixPosition(matrix).toArray()
      assert.equal(y,base)
      assert(Math.abs(x-p.u*1000)+b.max.x<348)
      assert(z+b.min.z>1339&&z+(D?b.max.z:bubble_depth)<1650)
    }
  }
})

test('a wheel and blower catch three hollow seeds, then reject spirals out of order',()=>{
  const {games:[wheel,lift],get,cart}=setup(true)
  const seed=get('Updraft • red seed'),spiral=get('Updraft • red spiral')
  wheel.demo()
  assert.match(lift.label,/blue seed/)
  for(let i=0;i<3;i++)lift.demo()
  assert.match(lift.label,/Try the spirals/)
  for(const c of ['red','blue','lime'])assert.equal(get('Updraft • '+c+' seed').parent.position.y,329)
  lift.demo()
  assert(spiral.visible&&!seed.visible)
  lift.demo()
  assert.match(lift.label,/red spiral.*Match lime/)
  assert(spiral.parent.position.y<300)
  wheel.demo()
  wheel.demo()
  lift.demo()
  assert.match(lift.label,/Match blue/)
  wheel.demo()
  lift.demo()
  lift.demo()
  assert.match(lift.label,/Spirals matched/)
  assert.equal(spiral.parent.position.y,329)
  wheel.demo()
  assert(seed.visible&&!spiral.visible)
  assert.match(lift.label,/red seed.*1 of 3/)
  assert.equal(cart.size,0)
})

test('a rolling star or a tossed hoop fires the same bellows after impact, and both reset',()=>{
  const {games:[,,rock,hoop],get,tick}=setup()
  const axle=get('Rock Drop • star axle'),socket=get('Rock Drop • star socket')
  const link=get('Pop Ops • throw arm'),crown=get('Cloud Stack • foam crown')
  const key=get('Cloud Stack • star key'),ring=get('Cloud Stack • throw hoop')
  const start=axle.position.clone(),park=ring.position.clone()
  const closed=crown.position.y,rest=link.rotation.z
  rock.demo()
  let previous=start
  for(let i=1;i<=24;i++){
    tick(i/30)
    assert(axle.position.x>previous.x&&axle.position.y<previous.y)
    assert.equal(crown.position.y,closed)
    previous=axle.position.clone()
  }
  tick(2)
  const high=crown.position.y
  assert(high-closed>200)
  assert.equal(axle.position.x,socket.position.x)
  assert(Math.abs(axle.rotation.z)<.001)
  assert(link.rotation.z>rest)
  assert(park.equals(ring.position))
  hoop.demo()
  tick(2.92)
  assert(start.equals(axle.position))
  assert(ring.position.y>park.y+120)
  assert.equal(crown.position.y,closed)
  tick(4.1)
  assert.equal(crown.position.y,high)
  assert.equal(key.position.x,ring.position.x)
  assert.equal(key.position.z,ring.position.z)
  assert.match(hoop.label,/Return/)
  hoop.demo()
  tick(5)
  assert.equal(crown.position.y,closed)
  assert(park.equals(ring.position))
})

test('pilots cross at different depths, exchange places and stay inside the bay during the loop',()=>{
  const {games:[,,,,flight],scene,tick,get}=setup()
  const pair=['Scout','Ace'].map(name=>get('Wingman • '+name))
  const seats=pair.map(m=>m.parent)
  const left=seats[0].position.x,right=seats[1].position.x
  flight.demo()
  for(let i=0;i<=76;i++){
    tick(i*.05)
    scene.updateMatrixWorld(true)
    const [a,b]=pair.map(bounds)
    assert(!a.intersectsBox(b))
    for(const box of [a,b]){
      assert(box.max.z<updraftBank.z-1.30&&box.min.z>updraftBank.z-1.65)
      assert(box.min.x>updraftBank.x-1.39&&box.max.x<updraftBank.x-.70)
    }
    if(i===38){
      assert.equal(seats[0].position.x,right)
      flight.demo()
    }
  }
  assert.equal(seats[0].position.x,left)
  assert.equal(seats[1].position.x,right)
})

test('each paired set leaves both pegs together, including undo, checkout and restock',()=>{
  const {get,cart,games:[,,rock]}=setup(true)
  function count(p,n){
    assert.equal(cart.available(p.id),n)
    assert.equal(get(p.id).count,n)
    assert.equal(get(p.id+' • print').count,n)
    if(p===kits[3]){
      assert.equal(get(p.id+' • bubble').count,n)
      const badges=get(p.id+' • badges')
      assert.equal(badges.visible,n>0)
      assert.equal(badges.position.z,1596-(4-n)*59)
    }
  }
  for(const p of kits){
    count(p,p.capacity)
    for(let n=p.capacity-1;n>=0;n--){
      assert(cart.take(p.id))
      count(p,n)
    }
    assert.equal(cart.take(p.id),false)
    assert.equal(cart.undo().id,p.id)
    count(p,1)
    assert(cart.take(p.id))
  }
  const bill=cart.pay()
  assert.equal(bill.total,216)
  assert.equal(bill.lines.length,4)
  assert.equal(bill.count,10)
  rock.demo()
  assert.match(rock.label,/Reset/)
  for(const p of kits)count(p,0)
  cart.restock()
  for(const p of kits)count(p,p.capacity)
})
