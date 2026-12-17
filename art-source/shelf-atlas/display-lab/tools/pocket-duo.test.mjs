import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {basket,shopTarget,shelfPitch} from '../floor/shop.js'
import {loopWalls} from '../floor/loop-walls.js'
import {buildFloor} from '../floor/plan.js'
import {cartEye} from '../floor/shot-framing.js'
import feature,{bay,deck,games,pocketBank} from '../floor/pocket-feature.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Group,Box3,Vector3,Matrix4}=await import('three')
const {default:live}=await import('../floor/pocket-live.js')
const {stops}=await import('../floor/pocket-map.js')
hooks.deregister()

function setup(reduced=false){
  const scene=new Group(),banks=[],cart=basket()
  const shop={register(bank,stock,show){
    banks.push(bank)
    for(const p of stock)cart.stock(p.id,p,n=>show(p.id,n))
  }}
  const tick=live({scene,track(){},shop,bus:{emit(){}},reduced})
  const get=name=>scene.getObjectByName(name)
  return {scene,get,banks,cart,tick,slots:banks[0].slots}
}

test('three spare lanes keep one of every original handheld exposed and the walk clear',()=>{
  const {scene,slots}=setup(),arcade=loopWalls.find(w=>w.key==='arcadewall')
  const {x,y,z}=pocketBank,limits=new Box3().setFromObject(scene)
  assert(limits.min.y>y+1.23&&limits.max.y<y+1.821)
  assert(limits.min.x>x+1.19&&limits.max.x<x+1.65)
  const row=[],nothing=()=>{}
  arcade.build({box:nothing,put:nothing,ball:nothing,label:nothing,logo:nothing,
    art(id,u,h,d,a,w){
      if(u>1.47&&Math.abs(h-1.574)<.001)row.push({id,u,w})
    }})
  const visible=row.filter(p=>Math.abs(p.u-bay)>p.w/2+(limits.max.z-limits.min.z)/2)
  assert.equal(row.length,6)
  assert.equal(visible.length,3)
  assert.deepEqual(new Set(visible.map(p=>p.id)),new Set(row.map(p=>p.id)))
  const {world}=buildFloor()
  for(const s of world.solids)if(s.maxY>y&&s.minY<y+PLAYER.height)
    for(const {u} of slots)assert(feature.stop.x<s.minX-.71||feature.stop.x>s.maxX+.71||
      z-u<s.minZ-.71||z-u>s.maxZ+.71,s.area)
})

test('each printed sleeve fits its own millimetre dieline and clears the original pegs',()=>{
  const {get}=setup()
  for(const p of games){
    const die=JSON.parse(readFileSync(new URL('../studies/claude/vendor-production/derivatives/flats/jobs/toys__'+p.id+'/flat-dieline.json',import.meta.url)))
    const {W,H,D}=die.params
    assert.equal(die.units,'mm')
    const pack=get(p.id),paper=get(p.id+' • print')
    const bounds=new Box3().setFromBufferAttribute(pack.geometry.attributes.position)
    bounds.union(new Box3().setFromBufferAttribute(paper.geometry.attributes.position))
    assert.deepEqual(bounds.getSize(new Vector3()).toArray(),[W,H,D])
    for(let j=0;j<p.capacity;j++){
      const m=new Matrix4()
      pack.getMatrixAt(j,m)
      const item=bounds.clone().applyMatrix4(m)
      assert(item.min.z>1267.5&&item.max.z<=1598)
      assert(item.min.y>=0&&item.max.y<330)
      if(j)assert(item.max.z<=1598-j*(D+3))
    }
  }
})

test('both trials and both sales use the same sightline at eye and cart height',()=>{
  const {banks,slots}=setup(),eye=PLAYER.eyeHeight,{stop}=feature
  assert.match(shopTarget(banks,stop,eye).label,/Tap left/)
  for(const slot of slots){
    const dx=pocketBank.x+pocketBank.front-stop.x,dz=pocketBank.z-slot.u-stop.z
    for(const h of slot.id?[slot.h,(deck-34)/1000]:[slot.h]){
      const user={...stop,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(h-eye,Math.hypot(dx,dz))}
      assert.equal(shopTarget(banks,user,eye)?.u,slot.u)
      const pitch=shelfPitch(banks,user,eye,cartEye)
      assert.equal(shopTarget(banks,{...user,pitch},cartEye)?.u,slot.u)
      assert.equal(shopTarget(banks,{...user,y:0},eye),undefined)
      assert.equal(shopTarget(banks,{...user,x:stop.x+2},eye),undefined)
    }
  }
})

test('the pads depress separately, then the latch lifts and the bolt swings clear of the shelf',()=>{
  const {get,tick,slots,cart,scene}=setup(),[,,left,right]=slots
  const latch=get('Crush • latch'),charm=get('Crush • lightning heart')
  tick(0)
  left.demo()
  tick(.12)
  assert(get('Crush • left').position.z<get('Crush • right').position.z)
  assert.equal(latch.position.y,143)
  tick(.5)
  right.demo()
  tick(1)
  left.demo()
  let low=Infinity,high=-Infinity
  for(let i=0;i<61;i++){
    tick(1+i/30)
    scene.updateMatrixWorld(true)
    const {min}=new Box3().setFromObject(charm)
    high=Math.max(high,min.y)
    low=Math.min(low,min.y)
  }
  assert(high-low>.052)
  assert(low>pocketBank.y+deck/1000)
  assert.equal(latch.position.y,165)
  assert.equal(cart.size,0)
})

test('with time stopped and sound off, cues survive a miss and both games replay independently',()=>{
  const {get,slots,cart}=setup(true),[,,left,right,dial]=slots
  const cue=get('Crush • cue'),eye=get('Ghoul • eye')
  assert.equal(cue.scale.x,-1)
  right.demo()
  assert.match(left.label,/Tap left.*1 of 3/)
  left.demo()
  left.demo()
  assert.equal(cue.scale.x,1)
  assert.match(right.label,/Tap right.*2 of 3/)
  dial.demo()
  assert.equal(eye.rotation.z,stops[1])
  right.demo()
  left.demo()
  assert.match(left.label,/unlocked/)
  assert.equal(cue.visible,false)
  dial.demo()
  assert.match(dial.label,/Wisp caught/)
  assert.equal(eye.rotation.z,stops[2])
  right.demo()
  assert.equal(cue.visible,true)
  assert.match(right.label,/Tap right.*1 of 3/)
  assert.equal(get('Crush • latch').position.y,143)
  for(const i of [3,0,1,2,3,0,1]){
    dial.demo()
    assert(Math.abs(eye.rotation.z-stops[i])<1e-9)
  }
  assert.match(dial.label,/Wisp caught/)
  assert.equal(cart.size,0)
})

test('both finite lanes feed forward together with their prints, undo and restock',()=>{
  const {get,cart}=setup()
  function stock(id,n){
    assert.equal(cart.available(id),n)
    assert.equal(get(id).count,n)
    assert.equal(get(id+' • print').count,n)
  }
  for(const {id,capacity} of games){
    stock(id,capacity)
    for(let i=capacity;i;i--){
      assert(cart.take(id))
      stock(id,i-1)
    }
    assert.equal(cart.take(id),false)
    assert.equal(cart.undo().id,id)
    stock(id,1)
    assert(cart.take(id))
  }
  assert.equal(cart.pay().total,166)
  for(const p of games)stock(p.id,0)
  cart.restock()
  for(const p of games)stock(p.id,p.capacity)
})
