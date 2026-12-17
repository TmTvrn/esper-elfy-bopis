import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import feature,{clasp,deck,deepBank,minerals,products,reserve,stage} from '../floor/deep-glow-feature.js'
import {stationWalls} from '../floor/station-walls.js'
import {basket,shelfPitch,shopTarget} from '../floor/shop.js'
import {buildFloor} from '../floor/plan.js'
import {cartEye} from '../floor/shot-framing.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'

const die=JSON.parse(readFileSync(new URL('../studies/claude/vendor-production/derivatives/flats/jobs/retail__plume-shard-makers/dieline.json',import.meta.url)))
const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Group,Box3,Mesh,Vector3,Raycaster,Matrix4}=await import('three')
const {default:deepGlow}=await import('../floor/deep-glow-live.js')
const {mounted}=await import('../floor/deep-glow-pack.js')
hooks.deregister()

function setup(reduced=false){
  const scene=new Group(),banks=[],cart=basket(),notes=[]
  const shop={register(bank,stock,show){
    banks.push(bank)
    for(const p of stock)cart.stock(p.id,p,n=>show(p.id,n))
  }}
  const tick=deepGlow({scene,track(){},shop,bus:{emit:(e,t)=>notes.push([e,t])},reduced})
  const get=key=>scene.getObjectByName(key)
  const unit=key=>new Mesh(get(key).geometry,get(key).material)
  return {scene,get,unit,tick,banks,notes,cart,demo:banks[0].slots.at(-1).demo}
}
function near(actual,value,tolerance=.01){
  assert(Math.abs(actual-value)<tolerance,actual+' expected near '+value)
}
function blocked(unit,x,y){
  return new Raycaster(new Vector3(x,y,9),new Vector3(0,0,-1),0,14).intersectObject(unit).length>0
}

test('each lidded case and spine sits on the upper shelf below the Cave Creatures sign',()=>{
  const {unit,get,cart}=setup()
  const upper=unit('Deep Glow • sealed stock')
  const print=get('Deep Glow • sealed stock').children[0]
  const {position}=print.geometry.attributes
  const y=reserve[0].bottom
  const bounds=new Box3().setFromObject(upper)
  assert(bounds.min.z>=775)
  assert(bounds.max.z<1300)
  assert(bounds.max.y+deck<2332)
  assert.equal(position.count,4*4*4)
  for(let j=0;j<4;j++){
    const {p,face,spine,z}=reserve[j],first=j*16
    assert.equal(p,minerals[j])
    assert(Math.abs(face-spine)>165+102)
    near((position.getX(first)+position.getX(first+1))/2,face)
    near((position.getX(first+8)+position.getX(first+9))/2,spine)
    near(position.getX(first+1)-position.getX(first),position.getY(first+2)-position.getY(first))
    assert(position.getY(first)>y)
    assert(position.getZ(first)>z)
    assert.equal(cart.available(p.id),3)
  }
})

test('the counter rests on the four scoop dividers clear of the stone bins and original prints',()=>{
  const {scene}=setup(),bounds=new Box3().setFromObject(scene)
  const geode=stationWalls.find(w=>w.key==='geode')
  const {x,z}=deepBank,skip=()=>{}
  const partitions=[],gems=[],packages=[]
  geode.build({figure:skip,ball:skip,logo:skip,label:skip,
    box(u,h,v,w,b,d){if(b===.342&&d===.823)partitions.push([u,h+b/2,v,w,d])},
    put(kind,u,h,v,w,b){if(kind==='gem'&&u>2.9&&h<1.2)gems.push(h+b/2)},
    art(id,u,h,v){if(id==='002-05'&&h>1)packages.push(v)}
  })
  assert.equal(partitions.length,5)
  assert.equal(gems.length,48)
  near(bounds.min.y,partitions[0][1],1e-5)
  assert(bounds.min.z>=geode.z-partitions[4][0]-partitions[4][3]/2)
  assert(bounds.max.z<=geode.z-partitions[0][0]+partitions[0][3]/2)
  assert(deck/1000-.036>Math.max(...gems)+.09)
  assert.equal(packages.length,10)
  assert(bounds.min.x>x+Math.max(...packages))
  assert(bounds.max.x<x+1.65)
  assert.equal(feature.build,undefined)
  assert.equal(feature.prints,undefined)
  const plan=buildFloor()
  for(const u of [...products,stage].map(p=>p.u)){
    for(const s of plan.world.solids)if(s.maxY>0&&s.minY<PLAYER.height)
      assert(feature.stop.x<s.minX-.71||feature.stop.x>s.maxX+.71||z-u<s.minZ-.71||z-u>s.maxZ+.71,s.area)
  }
})

test('four actual casts sit inside open agate dies, each with an uncropped square insert',()=>{
  const {unit,get}=setup()
  for(const p of minerals){
    const pack=unit(p.id),cast=mounted(p)
    const box=cast.boundingBox
    assert(box.min.z>=-183.01&&box.max.z<=-20.99)
    assert(box.min.x>-114&&box.max.x<68)
    assert(box.min.y>81&&box.max.y<285)
    for(const x of [-107,-15,96]){
      for(const y of [111,185,248])assert(!blocked(pack,x,y))
      assert(blocked(pack,x,38))
    }
    for(const x of [-154,154])assert(blocked(pack,x,188))
    const panel=get(p.id+' • print')
    const {position,uv}=panel.geometry.attributes
    for(const k of [0,4]){
      near(Math.abs(position.getZ(k+1)-position.getZ(k)),126)
      near(position.getY(k+2)-position.getY(k),126)
      near(2048*(uv.getX(k+1)-uv.getX(k)),1536*(uv.getY(k+2)-uv.getY(k)))
    }
    const bounds=new Box3().setFromObject(pack)
    let last
    for(let j=0;j<p.capacity;j++){
      const pose=new Matrix4(),art=new Matrix4()
      get(p.id).getMatrixAt(j,pose)
      panel.getMatrixAt(j,art)
      assert(pose.equals(art))
      const edge=bounds.clone().applyMatrix4(pose)
      assert(edge.min.z>844&&edge.max.z<1540)
      assert(edge.max.x<p.u*1000+199&&edge.min.x>p.u*1000-199)
      if(last){
        const relative=last.clone().invert().multiply(pose)
        assert(relative.elements[14]<-(bounds.max.z-bounds.min.z))
      }
      last=pose
    }
  }
})

test('Plume Shard follows the blister, seal, hanging tab and cut-through slot in the die',()=>{
  const {unit}=setup(),pack=unit(clasp.id),casework=unit('Plume Shard • blister')
  const card=new Box3().setFromObject(pack),bubble=new Box3().setFromObject(casework)
  const {W,H,bubble_depth,flange}=die.params
  near(card.min.x,-W/2)
  near(card.max.x,W/2)
  near(card.max.y,H+36)
  const [x,y,w,h]=die.guides[0].bbox
  near(bubble.min.x,x-W/2)
  near(bubble.max.x,x+w-W/2)
  near(bubble.max.y,H-y)
  near(bubble.min.y,H-y-h)
  near(bubble.max.z,bubble_depth)
  const [,top,span,height]=die.hang[0].bbox
  for(const side of [-1,1]){
    assert(!blocked(pack,(span/2-.1)*side,H+18))
    assert(blocked(pack,(span/2+.1)*side,H+18))
    assert(!blocked(pack,(w/2-.1)*side,H-y-60))
    assert(blocked(pack,(w/2+.1)*side,H-y-60))
  }
  assert(!blocked(pack,0,H-top-.1))
  assert(blocked(pack,0,H-top+.1))
  assert(!blocked(pack,0,H-top-height+.1))
  assert(blocked(pack,0,H-top-height-.1))
  const flangeHit=new Raycaster(new Vector3(w/2+flange-.2,81,5),new Vector3(0,0,-1))
    .intersectObject(pack)[0]
  near(flangeHit.point.z,.55)
})

test('one visit reaches all five SKUs, the demo and their price strips from both heights',()=>{
  const {banks}=setup(),{stop}=feature,eye=PLAYER.eyeHeight
  assert.equal(shopTarget(banks,stop,eye).label,stage.label)
  for(const slot of banks[0].slots){
    const dx=deepBank.x+deepBank.front-stop.x,dz=deepBank.z-slot.u-stop.z
    for(const h of [slot.h,1.271]){
      const player={...stop,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(h-eye,Math.hypot(dx,dz))}
      assert.equal(shopTarget(banks,player,eye)?.u,slot.u)
      const pitch=shelfPitch(banks,player,eye,cartEye)
      assert.equal(shopTarget(banks,{...player,pitch},cartEye)?.u,slot.u)
      assert.equal(shopTarget(banks,{...player,y:5.4},eye),undefined)
      assert.equal(shopTarget(banks,{...player,x:stop.x+2},eye),undefined)
    }
    if(slot.id){
      for(const h of [.95,1.86])
        assert.equal(shopTarget(banks,{...stop,z:deepBank.z-slot.u,pitch:Math.atan2(h-eye,-dx)},eye),undefined)
    }
  }
})

test('each sale removes one figure, its print and any clear bubble as a unit',()=>{
  const {cart,get}=setup()
  const see=(p,n)=>{
    assert.equal(cart.available(p.id),n)
    assert.equal(get(p.id).count,n)
    assert.equal(get(p.id+' • print').count,n)
    if(!p.model)assert.equal(get('Plume Shard • blister').count,n)
  }
  for(const product of products){
    see(product,3)
    for(let n=2;n>=0;n--){
      assert(cart.take(product.id))
      see(product,n)
    }
    assert.equal(cart.take(product.id),false)
  }
  const order=cart.ticket()
  assert.equal(order.lines.length,5)
  assert.equal(order.count,15)
  assert.equal(order.total,390)
  assert.equal(cart.undo().id,clasp.id)
  see(clasp,1)
  assert.equal(cart.pay().total,372)
  for(const p of minerals)see(p,0)
  cart.restock()
  for(const p of products)see(p,3)
})

test('two halves slide clear before the pin comes through and fans out beyond the stone',()=>{
  const {tick,notes,get,cart,demo,scene}=setup()
  const sample=get('Plume Shard • silver frame'),fan=get('Plume Shard • vanes')
  const left=get('Agate • left'),right=get('Agate • right')
  const center=deepBank.z-stage.u
  const span=new Vector3()
  tick(0)
  demo()
  demo()
  let unfolded=false
  for(let i=0;i<=60;i++){
    tick(i/10)
    scene.updateMatrixWorld(true)
    fan.computeBoundingBox()
    const a=new Box3().setFromObject(sample),b=new Box3().setFromObject(left),c=new Box3().setFromObject(right)
    assert(b.max.z<=center+stage.w/2)
    assert(c.min.z>=center-stage.w/2)
    assert(a.min.z>center-stage.w/2&&a.max.z<center+stage.w/2)
    assert(!a.intersectsBox(b)&&!a.intersectsBox(c))
    assert(a.max.x<deepBank.x+deepBank.front)
    assert(a.min.y>deck/1000+.036)
    if(a.getSize(span).z>.54){
      assert(a.min.x>b.max.x&&a.min.x>c.max.x)
      unfolded=true
    }
  }
  assert.equal(unfolded,true)
  near(sample.position.z,1116)
  near(right.position.x,2)
  assert.equal(fan.count,26)
  assert.equal(notes.length,1)
  assert.equal(notes[0][0],'sound')
  assert.equal(notes[0][1].length,9)
  assert.equal(cart.size,0)
  demo()
  assert.equal(notes.length,2)
})

test('reduced motion exhibits the complete clasp and plays the notes without moving',()=>{
  const {tick,get,demo,notes}=setup(true)
  const fan=get('Plume Shard • vanes')
  const sample=get('Plume Shard • silver frame')
  tick(0)
  const start=fan.instanceMatrix.array.slice()
  demo()
  tick(1.33)
  demo()
  tick(5.67)
  assert.deepEqual(fan.instanceMatrix.array,start)
  assert.equal(sample.position.z,1447)
  assert.equal(get('Agate • right').position.x,166)
  assert.equal(notes.length,1)
})
