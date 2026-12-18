import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import feature,{base,controls,deck,kits,nursery} from '../floor/firstcrack-feature.js'
import {inspectionTarget} from '../floor/inspect.js'
import {buildFloor} from '../floor/plan.js'
import {guideAim,guideIndex,guideMatches} from '../floor/product-guide.js'
import {basket,shelfPitch,shopTarget} from '../floor/shop.js'
import {cartEye} from '../floor/shot-framing.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Matrix4,Raycaster,Vector3}=await import('three')
const {default:live}=await import('../floor/firstcrack-live.js')
const {plates}=await import('../floor/firstcrack-art.js')
hooks.deregister()

const {stop}=feature
const bounds=m=>new Box3().setFromObject(m,true)
function setup(reduced=false){
  const scene=new Group(),cart=basket(),banks=[],sounds=[]
  const shop={register(bank,stock,show){
    banks.push(bank)
    for(const p of stock)cart.stock(p.id,p,n=>show(p.id,n))
  }}
  const bus={emit(type,notes){if(type==='sound')sounds.push(notes)}}
  const tick=live({scene,track(){},bus,shop,reduced})
  const get=name=>scene.getObjectByName(name)
  const {slots}=banks[0]
  scene.updateMatrixWorld(true)
  return {get,scene,tick,cart,banks,slots,games:slots.slice(kits.length),sounds}
}

test('the two returns fit the Oddle ledges and keep all five original nursery titles in reach',()=>{
  const {scene,banks,slots}=setup(),{world,extras}=buildFloor()
  const wall=extras.find(b=>b.title==='Oddle')
  const cards=wall.prims.filter(p=>p.img),exposed=cards.filter(p=>p.x> -2.44)
  assert.equal(cards.length-exposed.length,10)
  assert.deepEqual(new Set(exposed.map(p=>p.source)),new Set(cards.map(p=>p.source)))
  assert.equal(new Set(exposed.map(p=>p.source)).size,5)
  const shelf=bounds(scene)
  assert(shelf.min.x>wall.x-1.65)
  assert(shelf.max.y<wall.y+1.724)
  const point=new Vector3()
  scene.traverse(m=>{
    if(!m.isMesh||m.isInstancedMesh)return
    const a=m.geometry.attributes.position
    for(let i=0;i<a.count;i++){
      point.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld)
      const h=point.y-wall.y,front=h>=.92&&h<=1.048?1.402:1.296
      assert(wall.x-point.x>front,m.name)
    }
  })
  for(const solid of world.solids)if(solid.maxY>stop.y&&solid.minY<stop.y+PLAYER.height)
    for(const {u} of slots)assert(stop.x<solid.minX-.71||stop.x>solid.maxX+.71||
      stop.z+u<solid.minZ-.71||stop.z+u>solid.maxZ+.71,solid.area)
  for(const eye of [PLAYER.eyeHeight,cartEye])for(const p of exposed){
    const z=wall.z+p.x,h=p.y+p.h/2,d=wall.x-p.z-stop.x
    const player={...stop,z,yaw:wall.ry,pitch:Math.atan2(h-eye,d)}
    assert.equal(inspectionTarget([wall],player,eye,false)?.p,p)
    assert.equal(shopTarget(banks,player,eye),undefined)
    const ray=new Vector3(d,h-eye,0),limit=ray.length()
    const cast=new Raycaster(new Vector3(stop.x,stop.y+eye,z),ray.normalize(),0,limit)
    assert.equal(cast.intersectObject(scene,true).length,0,p.source)
  }
})

test('the ten grips, every price and the guide agree from both eye heights',()=>{
  const {get,banks,slots}=setup(),eye=PLAYER.eyeHeight
  assert.match(shopTarget(banks,stop,eye).label,/loop rattle/)
  assert.equal(slots.length,14)
  for(const slot of slots)for(const h of [slot.h,slot.demo?(deck-48)/1000:(base-51)/1000]){
    const player={...stop,...guideAim({bank:banks[0],slot:{...slot,h},stop},eye)}
    assert.equal(shopTarget(banks,player,eye)?.u,slot.u)
    const pitch=shelfPitch(banks,player,eye,cartEye)
    assert.equal(shopTarget(banks,{...player,pitch},cartEye)?.u,slot.u)
    assert.equal(shopTarget(banks,{...player,y:0},eye),undefined)
    assert.equal(shopTarget(banks,{...player,x:player.x-2},eye),undefined)
  }
  const parts=['Fuzzy Theory • velvet tip','Fuzzy Theory • clip','Baby Muscles • loop',
    'Nibbin • rings','Nibbin • dot','Nibbin • dome','Oddbean • orange pearl',
    'Oddbean • d plunger','Oddbean • b slider','Oddbean • e grip']
  for(const height of [eye,cartEye]){
    for(const [i,name] of parts.entries()){
      const center=bounds(get(name)).getCenter(new Vector3())
      const dx=stop.x-center.x,dz=stop.z-center.z
      const player={...stop,yaw:Math.atan2(dx,dz),pitch:Math.atan2(center.y-stop.y-height,Math.hypot(dx,dz))}
      assert.equal(shopTarget(banks,player,height)?.u,controls[i].u,name)
    }
  }
})

test('the four stock lanes fit their production dies and use the ten approved plates',()=>{
  const {get}=setup(),m=new Matrix4()
  assert.equal(plates.length,10)
  for(const [i,p] of kits.entries()){
    const {key}=plates.find(plate=>plate.i===i)
    const path='../studies/claude/vendor-production/derivatives/flats/jobs/'+key+'/dieline.json'
    const {units,params:{W,H,D}}=JSON.parse(readFileSync(new URL(path,import.meta.url)))
    assert.equal(units,'mm')
    const carton=get(p.id),print=get(p.id+' • print')
    const b=new Box3().setFromBufferAttribute(carton.geometry.attributes.position)
    assert(b.getSize(new Vector3()).distanceTo(new Vector3(W,H,D))<.01)
    const layers=[]
    for(let j=0;j<p.capacity;j++){
      carton.getMatrixAt(j,m)
      const [x,y,z]=new Vector3().setFromMatrixPosition(m).toArray()
      assert.equal(y,base)
      assert(Math.abs(x-p.x)+W/2<p.span/2)
      assert(z-D>1323&&z<1650)
      layers.push(b.clone().applyMatrix4(m))
      const face=new Matrix4()
      print.getMatrixAt(j,face)
      assert(face.equals(m))
    }
    assert(!layers[0].intersectsBox(layers[1]))
  }
})

test('guide searches return the working controls and current prices in the same nursery stop',()=>{
  const {banks,cart,games}=setup(true)
  const catalog=new Map(kits.map(p=>[p.id,p]))
  const index=()=>guideIndex({banks,cart,catalog,stops:new Map()}).groups
  assert.equal(index().length,1)
  const [{stop:found,rows}]=index()
  assert.equal(found,stop)
  assert.equal(rows.filter(row=>row.demo).length,10)
  const search=(query,filter)=>guideMatches(index(),query,filter).flatMap(g=>g.rows)
  assert.equal(search('Oddle slider panel','stock')[0].id,kits[3].id)
  assert.equal(search('pink tip','demo').length,0)
  games[0].demo()
  assert.equal(search('pink tip','demo').length,1)
  assert(cart.take(kits[2].id))
  const [held]=search('Rock & Roll','held')
  assert.equal(held.price,30)
  assert.equal(held.held,1)
  assert.equal(held.left,1)
})

test('the velvet tab retracts behind the wrap and the clip swings on its own peg',()=>{
  const {get,tick,games:[tuck,clip]}=setup()
  const tip=get('Fuzzy Theory • velvet tip'),body=get('Fuzzy Theory • plush')
  const small=get('Fuzzy Theory • clip'),hinge=small.position.clone()
  const old=small.rotation.z
  tuck.demo()
  tick(.7)
  assert(tip.scale.x<.4)
  assert(tip.position.z<90)
  assert.equal(small.rotation.z,old)
  clip.demo()
  let swing=0
  for(let i=0;i<40;i++){
    tick(.7+i/20)
    assert(small.position.equals(hinge))
    swing=Math.max(swing,Math.abs(small.rotation.z))
    const a=bounds(body),b=bounds(small)
    assert(!a.intersectsBox(b))
    assert(b.max.z<nursery.z-1.0845)
    assert(a.min.y>=nursery.y+deck/1000)
  }
  assert(swing>.14)
  assert.match(tuck.label,/Pull the pink/)
  tuck.demo()
  tick(4)
  assert.equal(tip.scale.x,1)
})

test('shaking the rattle swaps one lid, with or without motion',()=>{
  for(const reduced of [false,true]){
    const {get,tick,sounds,games:[,,shake]}=setup(reduced)
    const lid=get('Baby Muscles • wink'),pupil=get('Baby Muscles • pupil')
    const grip=get('Baby Muscles • loop')
    assert(lid.visible&&!pupil.visible)
    shake.demo()
    if(reduced)assert(pupil.visible)
    else{
      tick(.51)
      assert(Math.abs(grip.parent.rotation.y)>.08)
    }
    tick(1.5)
    assert(pupil.visible&&!lid.visible)
    assert.equal(sounds.length,1)
    assert.equal(sounds[0].length,6)
    shake.demo()
    tick(3)
    assert(lid.visible&&!pupil.visible)
  }
})

test('the N rings and i dot latch independently while the blue ball circles inside the b',()=>{
  const {get,tick,games:[,,,slide,press,rock]}=setup()
  const rings=get('Nibbin • rings'),dot=get('Nibbin • dot')
  const lens=get('Nibbin • dome'),ball=get('Nibbin • ball')
  const rest=dot.position.y,low=rings.position.y
  slide.demo()
  tick(1)
  assert(rings.position.y>low+30)
  assert.equal(dot.position.y,rest)
  press.demo()
  tick(1.5)
  assert(dot.position.y<rest-20)
  const initial=ball.parent.rotation.z
  rock.demo()
  let high=false
  for(let j=0;j<=60;j++){
    tick(1.5+j/30)
    const offset=ball.position.clone().sub(lens.position)
    assert(Math.hypot(offset.x,offset.y)+26<lens.scale.x)
    if(offset.y>40)high=true
  }
  assert(high)
  assert(ball.parent.rotation.z*initial<0)
  assert.equal(rings.position.y,low+37)
  assert.equal(dot.position.y,rest-27)
})

test('each Oddbean grip reveals its own visitor and reverses without moving the others',()=>{
  const {get,games}=setup(true)
  const names=['orange pearl','d plunger','b slider','e grip']
  const residents=names.map((_,i)=>get('Oddbean • visitor '+(i+1)))
  for(const [j,name] of names.entries()){
    const grip=get('Oddbean • '+name),start=grip.position.clone()
    games[6+j].demo()
    assert(!grip.position.equals(start))
    for(const [k,face] of residents.entries())assert.equal(face.position.y,j===k?507:418)
    games[6+j].demo()
    assert(grip.position.equals(start))
  }
})

test('the last carton exposes the lane stamp and checkout leaves all ten controls working',()=>{
  const {cart,get,games}=setup(true)
  const check=(p,n)=>{
    assert.equal(get(p.id).count,n)
    assert.equal(get(p.id+' • print').count,n)
    assert.equal(cart.available(p.id),n)
  }
  for(const p of kits){
    check(p,2)
    assert(cart.take(p.id))
    check(p,1)
    assert(cart.take(p.id))
    check(p,0)
    assert(!cart.take(p.id))
    assert.equal(cart.undo().id,p.id)
    check(p,1)
    assert(cart.take(p.id))
  }
  const bill=cart.pay()
  assert.equal(bill.count,8)
  assert.equal(bill.lines.length,4)
  assert.equal(bill.total,216)
  for(const game of games){
    const initial=game.label
    game.demo()
    assert.notEqual(initial,game.label)
  }
  assert.equal(cart.size,0)
  for(const p of kits)check(p,0)
  cart.restock()
  for(const p of kits)check(p,2)
})

test('concurrent reversals stay clear of the original shelves and of the aisle',()=>{
  const {games,tick,scene}=setup()
  for(let j=0;j<=60;j++){
    if([0,3,9,16,21,29].includes(j))for(const game of games)game.demo()
    tick(j/15)
    const b=bounds(scene)
    assert(b.min.x>nursery.x-1.65&&b.max.x<nursery.x-1.296)
    assert(b.min.z>nursery.z-1.845&&b.max.z<nursery.z+1.845)
    assert(b.max.y<nursery.y+1.724)
  }
})
