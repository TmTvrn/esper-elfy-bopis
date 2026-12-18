import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {gloopWall} from '../floor/gloop-wall.js'
import feature,{deck,letter,maker,products,tiles,cartonTiles} from '../floor/monster-feature.js'
import {cartEye} from '../floor/shot-framing.js'
import {basket,shelfPitch,shopTarget} from '../floor/shop.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Matrix4,Mesh,Raycaster,Vector3}=await import('three')
const {default:show}=await import('../floor/monster-live.js')
const {letterToy,crest}=await import('../floor/monster-letters.js')
const {doughWord}=await import('../floor/monster-mold.js')
const {inhabitants}=await import('../floor/monster-marsh.js')
hooks.deregister()

const read=p=>readFileSync(new URL(p,import.meta.url))
const path='../studies/claude/vendor-production/derivatives/flats/jobs/toys__'
const atlas=JSON.parse(read(path+'mutation-station-letter-kit/atlas.json'))
const near=(a,b,d=.001)=>assert.ok(Math.abs(a-b)<d,a+' should be near '+b)
function shelf({fixed=false,reduced=false}={}){
  const scene=new Group(),banks=[],sounds=[],cart=basket()
  const shop=fixed?null:{register(bank,items,onCount){
    banks.push(bank)
    for(const item of items)cart.stock(item.id,item,n=>onCount(item.id,n))
  }}
  const draw=show({scene,track(){},shop,reduced,bus:{emit(type,notes){
    assert.equal(type,'sound')
    sounds.push(notes)
  }}})
  const get=n=>scene.getObjectByName(n)
  const part=n=>new Mesh(get(n).geometry,get(n).material)
  return {scene,get,part,draw,banks,cart,sounds,play:i=>banks[0].slots[i].demo()}
}

test('the existing monster maker shelf retains the dome kit, bell jar, labels and upper stock',()=>{
  const art=[],signs=[],parts=[]
  gloopWall.build({put(...a){parts.push(a)},box(){},ball(){},logo(){},label:t=>signs.push(t),
    art:(id,x,y)=>art.push({id,x,y})})
  const stock=art.filter(p=>p.x< -2.32)
  assert.deepEqual(stock.filter(p=>p.y<.74).map(p=>p.id),['020-04'])
  assert.deepEqual(stock.filter(p=>p.y>.74).map(p=>p.id.slice(-2)),
    ['05','05','01','01','01','02','02','03','03','03'])
  assert.ok(parts.some(p=>p[0]==='bead'&&p[1]===-4.209&&p[2]===2.487))
  for(const word of ['MONSTER  MAKER','SNAP','PRESS','CATCH','MIX YOUR OWN!',
    ...products.map(p=>p.tag+'  $'+p.price)])assert(signs.includes(word),word)
  assert.equal(gloopWall.x,maker.x)
  assert.equal(gloopWall.z,maker.z)
})

test('the six printed panels follow the cut, revealing an eye, inverted crest and red peg',()=>{
  const {part}=shelf()
  const print=part('Mutation Station print'),sheet=part('Mutation Station film'),body=part('Mutation Station parts')
  for(const [k,v] of Object.entries(cartonTiles))assert.deepEqual(v,atlas.faces[k].rect_px)
  const [x,y,w,h]=atlas.source_dieline.params.window.split(',').map(Number)
  const box=new Box3().setFromObject(sheet)
  near(box.min.x,x-208.5)
  near(box.max.y,538-y)
  near(box.max.x-box.min.x,w)
  near(box.max.y-box.min.y,h)
  const hit=(m,u,v)=>new Raycaster(new Vector3(u,v,60),new Vector3(0,0,-1)).intersectObject(m)[0]?.point.z
  for(const [u,v] of [[-58,155],[-58,255],[119,205],[119,93]]){
    assert.equal(hit(print,u,v),undefined)
    near(hit(sheet,u,v),-1.84)
    const z=hit(body,u,v)
    assert(z< -6&&z> -122)
  }
  for(const [u,v] of [[0,24.4],[0,304.4],[-192.5,80],[195.1,80]]){
    near(hit(print,u,v),0)
    assert.equal(hit(sheet,u,v),undefined)
  }
})

test('the matching D socket accepts the connector after the crest snaps down',()=>{
  const c=crest(),tip=(x,z)=>new Raycaster(new Vector3(x,-8,z),new Vector3(0,1,0)).intersectObject(c)[0].point.y
  const {root,pose}=letterToy()
  pose(63)
  const spring=root.getObjectByName('Keyed bellows'),cap=root.getObjectByName('Cobalt crest')
  const insertion=new Box3().setFromObject(spring).max.y-cap.position.y
  assert(insertion>10)
  for(const [x,z] of [[0,0],[9,4],[-9,8],[-9,-8]])assert(tip(x,z)>insertion)
  for(const x of [-23,23])near(tip(x,0),0)
})

test('the correct Mondomold spelling, all panels and each physical package fit one 2048 texture',()=>{
  assert.equal(doughWord,'Mondomold')
  const image=read('../prints/vendors/monster-maker.webp')
  assert.equal(image.toString('ascii',8,16),'WEBPVP8L')
  const n=image.readUInt32LE(21)
  assert.deepEqual([(n&16383)+1,((n>>>14)&16383)+1],[2048,2048])
  const {part}=shelf()
  const sizes=[[417,538,227],[300,200,300],[120,160,40]]
  for(const [i,{name}] of products.entries()){
    const model=part(name+' print')
    const box=new Box3().setFromObject(model)
    if(i===1)box.expandByObject(part(name+' tub'))
    assert.deepEqual(box.getSize(new Vector3()).toArray(),sizes[i])
    const uv=model.geometry.attributes.uv
    for(let j=0;j<uv.count;j++){
      const x=2048*uv.getX(j),y=2048*(1-uv.getY(j))
      assert(Object.values(tiles).some(([u,v,w,h])=>x>=u-.01&&x<=u+w+.01&&y>=v-.01&&y<=v+h+.01))
    }
  }
})

test('one visit reaches all six separate controls standing or from the cart',()=>{
  const {banks}=shelf(),eye=PLAYER.eyeHeight,{stop}=feature
  for(const s of buildFloor().world.solids)if(s.maxY>0&&s.minY<PLAYER.height)
    assert.ok(stop.x<s.minX-.71||stop.x>s.maxX+.71||stop.z<s.minZ-.71||stop.z>s.maxZ+.71,s.area)
  assert.equal(shopTarget(banks,stop,eye).u,letter)
  for(const slot of maker.slots){
    const dx=maker.x-slot.u-stop.x,dz=maker.z-maker.front-stop.z
    const p={...stop,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(slot.h-eye,Math.hypot(dx,dz))}
    const hit=shopTarget(banks,p,eye)
    assert.equal(hit.u,slot.u)
    assert.equal(typeof hit.demo==='function',!slot.id)
    const pitch=shelfPitch(banks,p,eye,cartEye)
    assert.equal(shopTarget(banks,{...p,pitch},cartEye).u,slot.u)
    assert.equal(shopTarget(banks,{...p,z:stop.z+2.4},eye),undefined)
    assert.equal(shopTarget(banks,{...p,z:stop.z-3},eye),undefined)
  }
})

test('each package, print layer and inventory light leaves with its purchase',()=>{
  const {cart,get}=shelf()
  let total=0
  for(const [i,{id,name,capacity,price,copies,u}] of products.entries()){
    const parts=[['parts','film'],['tub'],['seals']][i]
    const print=get(name+' print')
    const check=n=>{
      for(const k of ['print','stock',...parts])assert.equal(get(name+' '+k).count,n)
    }
    for(const [j,[dx,y,z]] of copies.entries()){
      const a=new Matrix4(),b=new Matrix4()
      print.getMatrixAt(j,a)
      const p=new Vector3().setFromMatrixPosition(a)
      near(p.x,u+dx);near(p.y,y);near(p.z,z)
      for(const k of parts){
        get(name+' '+k).getMatrixAt(j,b)
        assert(a.equals(b))
      }
    }
    check(capacity)
    for(let j=1;j<=capacity;j++){assert(cart.take(id));check(capacity-j)}
    assert.equal(cart.take(id),false)
    assert.equal(cart.undo().id,id)
    check(1)
    total+=(capacity-1)*price
  }
  assert.equal(cart.pay().total,total)
  cart.restock()
  for(const {name,capacity} of products)assert.equal(get(name+' print').count,capacity)
})

test('simultaneous presses extend the letter, close the spiral lid and catch a drop inside the shelf',()=>{
  const {scene,get,draw,play,sounds,cart}=shelf()
  for(let i=0;i<3;i++){play(i);play(i)}
  assert.equal(sounds.length,3)
  for(const score of sounds)for(const note of score)assert(note.length===5&&note.every(Number.isFinite)&&note[3]<.3)
  const cap=get('Cobalt crest'),height=cap.position.y
  for(let i=0;i<=100;i++){
    draw(i*.016)
    // Rotating a square bounding box overestimates the circular stage
    // by up to 82 mm. Check the actual moving vertices against the lip.
    const {min,max}=new Box3().setFromObject(scene,true)
    assert(min.x>maker.x+2.335&&max.x<maker.x+5.14)
    assert(min.y>=deck-.001&&max.y<.762)
    assert(min.z>maker.z-1.443&&max.z<maker.z-.61)
    if(i===32){
      assert(cap.position.y>height+80)
      assert(get('Spiral press lid').parent.rotation.x>1.55)
      assert(!get('Three stems').visible)
    }
    if(i===57)assert(get('Caught mist').visible)
  }
  near(cap.position.y,height+63)
  assert.equal(get('Spiral press lid').parent.rotation.x,0)
  assert(get('Three stems').visible)
  assert.equal(cart.size,0)
})

test('the four original marsh inhabitants take turns with reduced motion, and the catalogue stays still',()=>{
  const {get,draw,play,banks,cart}=shelf({reduced:true})
  const casts=inhabitants.map(get)
  for(let i=0;i<4;i++){
    play(2)
    const front=casts[(i+3)%4]
    assert(banks[0].slots[2].label.includes(front.name))
    for(const actor of casts)if(actor!==front)assert(front.position.y>actor.position.y+95)
    const y=front.position.y
    draw(100+i)
    assert.equal(front.position.y,y)
  }
  assert.equal(cart.size,0)
  const fixed=shelf({fixed:true})
  fixed.draw(15)
  assert(fixed.get('Cobalt crest').position.y>210)
  assert.equal(fixed.banks.length,0)
  assert.equal(fixed.sounds.length,0)
})
