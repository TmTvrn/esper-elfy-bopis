import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {EventBus} from '../../../../game/src/core/events.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {guideAim,guideIndex,guideMatches} from '../floor/product-guide.js'
import {basket,shelfPitch,shopTarget} from '../floor/shop.js'
import {cartEye} from '../floor/shot-framing.js'
import {tour} from '../floor/tour.js'
import station,{dock,laneX,marks,turboshift} from '../floor/ridecharge-feature.js'
import glide,{bank as scooters} from '../floor/glidebay-feature.js'
import vitra from '../floor/vitratrack-feature.js'

const three=new URL('../../../../game/node_modules/three/',import.meta.url)
const hooks=registerHooks({resolve(id,ctx,next){
  const path=id==='three'?'build/three.module.js':id.startsWith('three/addons/')?'examples/jsm/'+id.slice(13):null
  return path?{url:new URL(path,three).href,shortCircuit:true}:next(id,ctx)
}})
const {Group,Box3,Vector3,Raycaster}=await import('three')
const {default:build}=await import('../floor/ridecharge-live.js')
const {deckY,pads,forkY,forkZ}=await import('../floor/ridecharge-scooter.js')
const {plywood,ride,rideTime,takeoff,landing}=await import('../floor/ridecharge-board.js')
const {default:tile}=await import('../floor/vitratrack-live.js')
hooks.deregister()
const near=(a,b,d=.0001)=>assert(Math.abs(a-b)<d,a+' should be close to '+b)
const box=o=>new Box3().setFromObject(o,true)

function setup(reduced=false){
  const scene=new Group(),bus=new EventBus(),cues=[],banks=[],stops=new Map(),arrivals=[]
  const shop={register(bank,items,show,stop){
    assert.deepEqual(items,[])
    banks.push(bank)
    stops.set(bank,stop)
  }}
  bus.on('sound',notes=>cues.push(notes))
  bus.on('vitra-charge',()=>arrivals.push(1))
  const ctx={scene,bus,shop,reduced,track(){}}
  const paving=tile(ctx),sculpture=build(ctx)
  const draw=t=>{sculpture(t);paving(t);scene.updateMatrixWorld(true)}
  const get=name=>scene.getObjectByName(name)
  const slots=place=>banks.find(b=>stops.get(b)===place).slots
  const [left,right,plug]=slots(station.stop),[board]=slots(turboshift.stop),[corner]=slots(vitra.stop)
  const guide=()=>guideIndex({banks,stops,catalog:new Map(),cart:basket()}).groups
  draw(0)
  return {bus,arrivals,cues,scene,draw,get,left,right,plug,corner,board,banks,guide}
}

test('the Vitra tile, two forks, power emblem and board resolve at both heights without taking over Zoomkin stock',()=>{
  const {banks,guide}=setup(),groups=guide()
  assert.equal(groups.length,3)
  assert.equal(guideMatches(groups,'Power Pro','demo')[0].rows.length,3)
  assert.equal(guideMatches(groups,'Turbo Shift','demo')[0].rows.length,1)
  assert.equal(guideMatches(groups,'','stock').length,0)
  banks.push(scooters)
  const offers=groups.flatMap(g=>g.rows)
  for(const slot of scooters.slots)offers.push({bank:scooters,slot,stop:glide.stop})
  for(const row of offers)for(const eye of [PLAYER.eyeHeight,cartEye]){
    const p={...row.stop,...guideAim(row,eye)}
    const hit=shopTarget(banks,p,eye)
    assert.equal(hit.bank,row.bank)
    assert.equal(hit.u,row.slot.u)
    const pitch=shelfPitch(banks,p,eye,cartEye)
    assert.equal(shopTarget(banks,{...p,pitch},cartEye).bank,row.bank)
    assert.equal(shopTarget(banks,{...p,y:5.4},eye),undefined)
  }
  assert.match(shopTarget(banks,station.stop,PLAYER.eyeHeight).label,/Release/)
  assert.match(shopTarget(banks,turboshift.stop,PLAYER.eyeHeight).label,/Turbo Shift/)
})

test('the decal, medallion, grip, underside and matching badge all use their original die cuts',()=>{
  const {get}=setup(),sheet=readFileSync(new URL('../prints/vendors/ridecharge.webp',import.meta.url))
  assert.equal(sheet.toString('ascii',8,16),'WEBPVP8L')
  const size=sheet.readUInt32LE(21)
  assert.deepEqual([(size&16383)+1,((size>>>14)&16383)+1],[768,384])
  const paint=get('Turbo Shift badge').material
  for(const [name,tag] of [['Power Pro’s medallion','power'],['Zoomkin stem decal','zoom'],
    ['Turbo Shift badge','turbo'],['Turbo Shift grip','turbo'],['Turbo Shift underside','turbo']]){
    const [x,y,w,h]=marks[tag],layer=get(name)
    assert.equal(paint,layer.material)
    const uv=layer.geometry.attributes.uv
    for(let i=0;i<4;i++){
      near(uv.getX(i)*768,x+(i%2)*w)
      near((1-uv.getY(i))*384,y+Math.floor(i/2)*h)
    }
  }
})

test('the painted seams reach the copper. The return wall stays short of Fold City and the board clears the old hoop',()=>{
  const {get}=setup(),{world}=buildFloor()
  const obstacle=world.solids.find(o=>o.area===station.stop.name)
  assert(obstacle)
  const fold=tour.find(p=>p.key==='fold')
  assert(fold.x-obstacle.maxX>PLAYER.halfWidth+.08)
  // Fold City's low camera backs 47 cm toward the return wall.
  assert(fold.x-.47-obstacle.maxX>.75)
  for(const place of [station.stop,turboshift.stop,glide.stop,vitra.stop]){
    for(const s of world.solids)if(s.maxY>.05&&s.minY<PLAYER.height)
      assert(Math.hypot(Math.max(0,s.minX-place.x,place.x-s.maxX),Math.max(0,s.minZ-place.z,place.z-s.maxZ))>.76,s.area)
  }
  const b=box(get('Fingerboard halfpipe'))
  assert(b.min.z>40.99&&b.max.z<42.27&&b.max.x<7.116)
  assert(b.min.y>.626&&b.min.x>7.04-PLAYER.halfWidth)
  const panel=get('Power Pro’s return wall'),ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
  for(const x of laneX){
    const z=dock.z-x*.001
    near(z,x<0?42.76:41.98)
    for(const u of [4.6498,4.59,4.53,4.42,4.11,dock.x+1.104]){
      ray.ray.origin.set(u,.032,z)
      near(ray.intersectObject(panel)[0].point.y,.0066)
    }
    for(const target of pads){
      ray.ray.origin.set(dock.x+target/1000,.08,z)
      near(ray.intersectObject(panel)[0].point.y,.0115)
    }
  }
})

test('release opens both cushions before the stem moves. It clears the centre bumper and docks on the other plates',()=>{
  const {draw,get,left,right,plug,cues}=setup()
  const car=get('Zoomkin return'),jaw=get('Grip 1 right'),nearRight=get('Grip 2 left')
  const level=i=>get('Charge indicator '+i).material.color.r
  near(jaw.position.z,forkZ)
  near(jaw.position.y,forkY)
  near(jaw.position.x-car.position.x,65)
  assert(level(1)>.41&&level(2)<.05)
  left.demo()
  draw(.184)
  near(jaw.position.x-car.position.x,112)
  near(car.position.y,deckY)
  draw(.696)
  assert(car.position.z>118&&car.position.y>deckY+101)
  assert(get('Smoked plug lens').visible)
  assert(level(1)<.05&&level(2)<.05)
  right.demo()
  for(let i=0;i<=101;i++){
    draw(.7+i*.01)
    const bounds=box(car)
    assert(bounds.min.y>.118&&bounds.max.x<dock.x+1.122)
    assert(bounds.min.z>41.54&&bounds.max.z<43.2)
  }
  draw(2.226)
  near(car.position.y,deckY)
  near(car.position.x,390)
  near(car.position.z,0)
  assert(car.position.x-nearRight.position.x>108)
  draw(3.61)
  near(car.position.x-nearRight.position.x,65)
  assert(level(2)>1&&level(1)<.05)
  assert(!get('Smoked plug lens').visible)
  assert(box(car).min.y>.033)
  plug.demo()
  draw(3.75)
  assert(level(2)<.38)
  draw(4.66)
  assert(level(2)>1)
  assert.equal(cues.length,3)
})

test('a real Vitra pulse returns the scooter to the left charger without adding a second sound',()=>{
  for(const reduced of [false,true]){
    const {bus,left,right,corner,draw,get,cues,arrivals}=setup(reduced)
    const car=get('Zoomkin return')
    right.demo()
    draw(4)
    near(car.position.x,390)
    corner.demo()
    draw(4.7)
    assert.equal(arrivals.length,0)
    assert(!get('Dock current').visible)
    corner.demo()
    if(!reduced){
      draw(6.25)
      assert.equal(arrivals.length,0)
      draw(6.32)
    }
    assert.equal(arrivals.length,1)
    assert(get('Dock current').visible)
    assert.equal(cues.length,4)
    if(!reduced)draw(10)
    near(car.position.x,-390)
    assert(get('Charge indicator 1').material.color.r>1)
    assert.match(left.label,/Release/)
    corner.demo()
    assert(!get('Dock current').visible)
    left.demo()
    bus.emit('start')
    draw(12)
    near(car.position.y,deckY)
    near(car.position.z,0)
    near(get('Charge indicator 1').material.color.r,.47)
  }
})

test('wheel contact is preserved in both directions and the kickflip lands on the level section',()=>{
  const {board,draw,get,bus,cues}=setup()
  const deck=get('Turbo Shift fingerboard'),lamps=get('Trick lamps')
  const halfway=(takeoff+landing)/2
  for(const side of [-1,1])for(let i=0;i<300;i++){
    const t=rideTime*i/299,p=ride(t,side,true)
    if(t>takeoff&&t<landing)continue
    for(const hub of [-46,46]){
      const x=p.x+hub*Math.cos(p.angle),y=p.y+hub*Math.sin(p.angle)
      near(y-plywood(x),10/Math.cos(p.angle),.006)
    }
  }
  board.demo()
  draw(.34)
  board.demo()
  draw(halfway)
  near(deck.position.x,0)
  near(deck.rotation.x,Math.PI)
  near(deck.position.y,36+4905*((landing-takeoff)/2)**2)
  draw(2)
  near(deck.position.x,420)
  assert(lamps.material.emissive.getHex()>0)
  board.demo()
  draw(2+halfway)
  near(deck.rotation.x,0)
  draw(4)
  near(deck.position.x,-420)
  assert.equal(cues.length,3)
  bus.emit('start')
  assert.equal(lamps.material.emissive.getHex(),0)
})

test('fixed views show a continuous solved circuit. A calm board trial still flips its trick lights on',()=>{
  const scene=new Group(),cameras={fixed:true}
  const tick=build({scene,cameras,track(){}})
  tick(4)
  scene.updateMatrixWorld(true)
  const wire=scene.getObjectByName('Dock current')
  assert(wire.visible)
  near(box(wire).max.x,4.65)
  near(box(wire).max.y,.0072)
  const {get,board,draw}=setup(true)
  board.demo()
  draw(.12)
  const deck=get('Turbo Shift fingerboard')
  near(deck.position.x,420)
  board.demo()
  draw(.4)
  near(deck.position.x,420)
  assert(get('Trick lamps').material.emissive.getHex()>0)
  draw(1)
  board.demo()
  near(deck.position.x,-420)
  assert.equal(get('Trick lamps').material.emissive.getHex(),0)
})
