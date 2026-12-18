import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {gloopWall} from '../floor/gloop-wall.js'
import feature,{wet,dry,gooBank,atlas,columns,tiers,kit,counter} from '../floor/goowells-feature.js'
import {cartEye} from '../floor/shot-framing.js'
import {basket,shelfPitch,shopTarget} from '../floor/shop.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Matrix4,Mesh,Raycaster,Vector3}=await import('three')
const {default:show}=await import('../floor/goowells-live.js')
hooks.deregister()

const source=name=>readFileSync(new URL(name,import.meta.url))
const study=JSON.parse(source('../studies/neon/vendor-art/structural/goo-wells-kit/dimensions.json'))
const near=(a,b,delta=.0001)=>assert(Math.abs(a-b)<delta,a+' should be near '+b)
function bench({fixed=false,reduced=false}={}){
  const scene=new Group(),banks=[],sounds=[],cart=basket()
  const shop=fixed?null:{register(bank,items,update){
    banks.push(bank)
    for(const item of items)cart.stock(item.id,item,n=>update(item.id,n))
  }}
  const draw=show({scene,track(){},shop,reduced,bus:{emit:(type,notes)=>{
    assert.equal(type,'sound')
    sounds.push(notes)
  }}})
  const get=key=>scene.getObjectByName(key)
  return {scene,get,draw,cart,banks,sounds,press:n=>banks[0].slots[n].demo()}
}

test('the two real windows open onto separate wells behind the low apron',()=>{
  const {get}=bench(),body=get('Twin wells'),ink=get('Wink seals')
  const box=new Mesh(body.geometry,body.material),art=new Mesh(ink.geometry,ink.material)
  const size=new Box3().setFromObject(box).getSize(new Vector3())
  const spec=study.outer_kit_envelope
  near(size.x,spec.width_mm,.35) // colored edge tape
  near(size.y,spec.total_height_mm)
  near(size.z,spec.depth_mm)
  const front=(target,u,h)=>new Raycaster(new Vector3(u,h,44),new Vector3(0,0,-1))
    .intersectObject(target)[0]?.point.z
  const wetX=study.wet_well_left.center_x_from_outer_left_mm-71
  const dryX=study.dry_well_right.center_x_from_outer_left_mm-71
  for(const target of [box,art]){
    for(const x of [wetX,dryX]){
      near(front(target,x,spec.front_apron_height_mm-.1),40,.1)
      near(front(target,x,35),target===box&&x===dryX?27.3:32,.6)
      near(front(target,x,64),-38.4,.12)
    }
    for(const x of [1.1,10.9])near(front(target,x,38),40,.1)
    for(const x of [.9,11.1])assert((front(target,x,38)??0)<36)
  }
  // The capped moisture break should be hollow across the full 7 mm.
  const gap=study.center_moisture_divider
  for(const dir of [-1,1]){
    const ray=new Raycaster(new Vector3(6,34,0),new Vector3(dir,0,0))
    near(ray.intersectObject(box)[0].distance,gap.air_gap_moisture_channel_mm/2)
  }
})

test('both tear strips turn over the rim and meet the parting line at the printed perforation',()=>{
  const {position:p,uv}=bench().get('Wink seals').geometry.attributes
  const {top_edge_to_perf_mm:fold,seal_cut_length_mm:height}=study.astra_wink_seal_alignment
  const {lid_parting_line_and_perf_z_mm:seam}=study.shared_shelf_lip_visibility
  for(const name of ['tex_seal_lime','tex_seal_pink']){
    const [a,b,w,h]=atlas.tiles[name],wrap=new Set()
    for(let i=0;i<p.count;i++){
      const u=(uv.getX(i)*atlas.width-a)/w,t=((1-uv.getY(i))*atlas.height-b)*height/h
      if(u<-.001||u>1.001||t<-.001||t>height+.001)continue
      if(Math.abs(t-16)<.01){near(p.getY(i),54,.41);wrap.add('lid')}
      if(Math.abs(t-fold)<.01){near(p.getY(i),seam);wrap.add('perf')}
      if(Math.abs(t-height)<.01){near(p.getY(i),0);wrap.add('tail')}
    }
    assert.equal(wrap.size,3)
  }
  const image=source('../prints/vendors/goowells-kit.webp')
  assert.equal(image.toString('ascii',8,16),'WEBPVP8L')
  const packed=image.readUInt32LE(21)
  assert.equal((packed&16383)+1,atlas.width)
  assert.equal(((packed>>>14)&16383)+1,atlas.height)
  assert.equal((packed>>>28)&1,1,'transparent seal edges')
})

test('the existing bench keeps its printed stock and labels all three actions',()=>{
  const art=[],labels=[]
  gloopWall.build({put(){},box(){},ball(){},logo(){},label:t=>labels.push(t),art:key=>art.push(key)})
  const count=id=>art.filter(s=>s===id).length
  assert.equal(count('020-14'),3)
  assert.equal(count('020-21'),4)
  for(const text of ['MIX YOUR OWN!','WET  ·  POP','DRY  ·  POUR','TWIN WELL KIT    $'+kit.price])
    assert.ok(labels.includes(text),text)
  const {stop}=feature,{world}=buildFloor()
  for(const s of world.solids)if(s.maxY>0&&s.minY<PLAYER.height)
    assert.ok(stop.x<s.minX-.71||stop.x>s.maxX+.71||stop.z<s.minZ-.71||stop.z>s.maxZ+.71,s.area)
  assert.equal(gooBank.x,gloopWall.x)
  assert.equal(gooBank.z,gloopWall.z)
})

test('both loose samples and the package are separate E targets from standing and cart height',()=>{
  const {banks}=bench(),eye=PLAYER.eyeHeight,{stop}=feature
  assert.equal(shopTarget(banks,stop,eye).u,wet)
  for(const slot of gooBank.slots){
    const dx=gooBank.x-slot.u-stop.x,dz=gooBank.z-gooBank.front-stop.z
    const p={...stop,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(slot.h-eye,Math.hypot(dx,dz))}
    const hit=shopTarget(banks,p,eye)
    assert.equal(hit.u,slot.u)
    assert.equal(typeof hit.demo==='function',!slot.id)
    const pitch=shelfPitch(banks,p,eye,cartEye)
    assert.equal(shopTarget(banks,{...p,pitch},cartEye).u,slot.u)
    assert.equal(shopTarget(banks,{...p,z:stop.z-2.5},eye),undefined)
    assert.equal(shopTarget(banks,{...p,z:stop.z+2},eye),undefined)
  }
})

test('the whole kit leaves its step with the customer and returns on undo or restock',()=>{
  const {cart,get}=bench()
  const body=get('Twin wells'),ink=get('Wink seals')
  const first=new Matrix4(),second=new Matrix4()
  let i=0
  for(const {y,z} of tiers)for(const x of columns){
    body.getMatrixAt(i,first)
    ink.getMatrixAt(i,second)
    assert.ok(first.equals(second))
    const p=new Vector3().setFromMatrixPosition(first)
    near(p.x,x);near(p.y,y);near(p.z,z)
    near(new Vector3().setFromMatrixScale(first).x,.001,1e-8)
    i++
  }
  assert.equal(i,kit.capacity)
  while(i>0){
    assert.ok(cart.take(kit.id))
    assert.equal(body.count,--i)
    assert.equal(ink.count,i)
  }
  assert.equal(cart.take(kit.id),false)
  assert.equal(cart.undo().name,kit.name)
  assert.equal(body.count,1)
  assert.equal(ink.count,1)
  assert.equal(cart.pay().total,(kit.capacity-1)*kit.price)
  cart.restock()
  assert.equal(body.count,kit.capacity)
  assert.equal(ink.count,kit.capacity)
})

test('the spout pours onto the wet side, the second control pops the mixture and neither spends money',()=>{
  const {press,draw,cart,get,scene,sounds}=bench()
  const spout=get('Dry beads'),drop=get('Mix-ins'),toy=get('Wink plush')
  const low=toy.position.y,home=spout.position.clone()
  for(const [k,button] of [1,0].entries()){
    draw(k*3)
    press(button)
    press(button)
    for(let i=0;i<=145;i++){
      draw(3*k+i*.02)
      drop.computeBoundingBox()
      const {min,max}=new Box3().setFromObject(scene)
      assert(min.x>gooBank.x-6.04&&max.x<gooBank.x-4.17)
      assert(min.y>=counter&&max.y<2.23)
      assert(min.z>=gooBank.z-1.63&&max.z<gooBank.z-.85)
      if(!k&&i===56){
        assert(spout.rotation.z>Math.PI/2)
        assert(get('Pour flap').rotation.x< -2.7)
        assert(drop.count>7&&drop.visible)
        assert(drop.boundingBox.min.x>wet-.19&&drop.boundingBox.max.x<dry-.22)
        assert.ok(get('Wink smile').visible)
      }
      if(k&&i===20){
        assert(toy.position.y>low+.13)
        assert(drop.count>6)
      }
    }
    assert(spout.position.distanceTo(home)<1e-6)
    assert.equal(drop.count,k?0:12)
    assert.equal(cart.size,0)
    assert.equal(sounds.length,k+1)
    for(const note of sounds[k])assert.ok(note.length===5&&note.every(Number.isFinite)&&note[3]<.3)
  }
})

test('the fixed view holds a clear pour and reduced motion changes only on input',()=>{
  const photo=bench({fixed:true,reduced:true})
  assert.ok(photo.get('Mix-ins').visible)
  assert.deepEqual(photo.sounds,[])
  const {get,draw,press,cart}=bench({reduced:true})
  const toy=get('Wink plush'),spout=get('Dry beads')
  const ready=toy.position.clone()
  press(1)
  assert.equal(get('Mix-ins').count,12)
  assert.equal(spout.rotation.z,0)
  assert.ok(get('Wink smile').visible)
  draw(12)
  assert.ok(toy.position.equals(ready))
  press(0)
  assert.equal(get('Mix-ins').count,0)
  assert.ok(toy.position.y>ready.y)
  const end=toy.position.clone()
  draw(60)
  assert.ok(toy.position.equals(end))
  assert.equal(cart.size,0)
})
