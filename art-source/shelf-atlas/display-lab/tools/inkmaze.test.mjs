import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {CollisionWorld} from '../../../../game/src/game/collision-world.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {basket,shopTarget} from '../floor/shop.js'
import {cartEye} from '../floor/shot-framing.js'
import {guideIndex,guideAim} from '../floor/product-guide.js'
import feature,{bank,kits,site} from '../floor/inkmaze-feature.js'
import {board,eye,route,slide,start} from '../floor/inkmaze-route.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Vector3}=await import('three')
const {default:inkmaze}=await import('../floor/inkmaze-live.js')
hooks.deregister()
const near=(a,b)=>assert(Math.abs(a-b)<.0001,a+' near '+b)

function visit({fixed=false,reduced=false}={}){
  const scene=new Group(),catalog=new Map(),banks=[],stops=new Map(),sounds=[],cart=basket()
  const shop=fixed?null:{register(b,items,show,stop){
    banks.push(b)
    stops.set(b,stop)
    for(const k of items){
      catalog.set(k.id,k)
      cart.stock(k.id,k,n=>show(k.id,n))
    }
  }}
  const draw=inkmaze({scene,shop,reduced,track(){},bus:{emit(type,chord){
    assert.equal(type,'sound')
    sounds.push(chord)
  }}})
  const slots=banks[0]?.slots
  return {scene,get:key=>scene.getObjectByName(key),slots,cart,draw,sounds,banks,
    play:i=>slots[i].demo(),guide:()=>guideIndex({banks,catalog,cart,stops})}
}

test('a cart can turn both ways beside the maker table and sight every control from the stop',()=>{
  const {world}=buildFloor()
  const obstacles=world.solids.filter(o=>o.minY<site.y+PLAYER.height&&o.maxY>site.y+.05)
  const table=obstacles.find(o=>o.area===feature.stop.name)
  assert(table)
  const physics=new CollisionWorld(obstacles.map(o=>({...o})))
  const pivot=Math.hypot(.35,.6),{x,z}=feature.stop
  for(const side of [-11.17,-7.018]){
    const body={x,y:site.y,z}
    const path=[[x,z],[side,z],[side,35.21],[-8.16,35.21]]
    for(const [u,v] of [...path,...path.slice(0,-1).reverse()]){
      for(const o of obstacles){
        assert(u<o.minX-pivot||u>o.maxX+pivot||v<o.minZ-pivot||v>o.maxZ+pivot,o.area)
        const w=body.x===u?.35:.60,d=body.x===u?.60:.35
        assert(Math.min(u,body.x)-w>=o.maxX||Math.max(u,body.x)+w<=o.minX||
          Math.min(v,body.z)-d>=o.maxZ||Math.max(v,body.z)+d<=o.minZ,o.area)
      }
      const n=Math.max(1,Math.ceil(Math.hypot(u-body.x,v-body.z)/.045)),dx=(u-body.x)/n,dz=(v-body.z)/n
      for(let i=0;i<n;i++)physics.slide(body,dx,dz,PLAYER.halfWidth,PLAYER.height)
      near(body.x,u);near(body.z,v)
      body.x=u;body.z=v
    }
  }
  const {guide,banks}=visit()
  const [{rows,stop}]=guide().groups
  assert.equal(rows.length,11)
  assert.equal(stop,feature.stop)
  assert.equal(shopTarget(banks,stop,PLAYER.eyeHeight).key,'maze')
  for(const row of rows)for(const h of [cartEye,PLAYER.eyeHeight]){
    const aim={...stop,...guideAim(row,h)}
    const hit=shopTarget(banks,aim,h)
    assert.equal(hit.label,row.slot.label)
    assert.equal(hit.id,row.id)
    // Trace to the label before reaching the face of the table.
    for(let k=0;k<24;k++)for(const b of obstacles){
      const u=x-k*row.slot.u/24,v=z+(site.z-bank.front-z)*k/24
      assert(u<b.minX||u>b.maxX||v<b.minZ||v>b.maxZ,b.area)
    }
  }
})

test('all 28 reachable maze positions have a way back to the eye, including wrong turns',()=>{
  assert.deepEqual(route(start),[3,2,3,2,0,1])
  const seen=new Set([start])
  for(const cell of seen){
    assert.equal(board[Math.floor(cell/9)][cell%9],'.')
    assert.equal(route(cell).reduce(slide,cell),eye)
    for(let d=0;d<4;d++)seen.add(slide(cell,d))
  }
  assert.equal(seen.size,28)
})

test('the paper sleeve exposes a working flap and only one bead can be in flight',()=>{
  const {scene,get,draw,play,slots,sounds}=visit()
  const board=get('Think Drip • sealed circuit').parent,ball=get('Think Drip • ink bead')
  const paper=get('Think Drip • paper sleeve'),flap=get('Think Drip • solution flap')
  near(paper.position.y,0)
  play(0);play(0);draw(.47)
  assert(paper.position.y<0&&paper.position.y>-1001)
  assert.equal(sounds.length,1)
  draw(1.09)
  near(flap.rotation.x,Math.PI)
  play(5);draw(1.439)
  assert(ball.position.x>-468&&ball.position.x<0&&board.rotation.z<0)
  draw(1.93)
  near(ball.position.x,0)
  play(2);draw(2.711)
  near(ball.position.x,-468)
  const group=scene.children[0]
  group.position.set(0,0,0)
  group.rotation.y=0
  for(let k=0;k<6;k++){
    play(0)
    draw(3.54+k*.82)
    const {min,max}=new Box3().setFromObject(group,true)
    assert(min.x>-1.35&&max.x<1.35&&min.z>-.63&&max.z<.63&&min.y>=0&&max.y<2.373)
  }
  assert.equal(slots[0].label,'Reset the ink maze')
  assert(get('Think Drip • lit eye').visible)
  near(ball.position.x,0);near(ball.position.y,0)
  play(0);draw(9.12)
  near(paper.position.y,0)
  assert.equal(slots[0].label,'Slide off the sleeve')
})

test('a guide visitor can choose a tilt as the very first press',()=>{
  const {play,get,draw}=visit()
  const ball=get('Think Drip • ink bead')
  play(5)
  draw(.81)
  near(ball.position.x,-468)
  draw(1.47)
  assert(ball.position.x>-468&&ball.position.x<0)
  draw(1.93)
  near(ball.position.x,0)
  near(ball.position.y,321)
})

test('three transparent disks turn independently and the solved vortex can be scrambled',()=>{
  const {play,get,slots}=visit({reduced:true})
  const glow=get('Tideform • living vortex')
  for(let i=1;i<=3;i++)assert(get('Tideform • clear disk '+i).material.transparent)
  const rings=[1,2,3].map(i=>get('Tideform • wheel '+i))
  const before=rings.map(o=>o.rotation.z)
  play(6)
  near(rings[0].rotation.z-before[0],Math.PI/2)
  for(const i of [1,2])near(rings[i].rotation.z,before[i])
  assert(!glow.visible)
  for(const i of [8,7,7,8,8])play(i)
  assert(glow.visible)
  assert.equal(slots[1].label,'Scramble the wheels')
  play(1)
  assert(!glow.visible)
  for(let i=0;i<6;i++)play(1)
  assert(glow.visible)
  const fixed=visit({fixed:true})
  assert(fixed.get('Tideform • living vortex').visible&&fixed.get('Think Drip • lit eye').visible)
})

test('both games survive selling, undoing and restocking all sixteen boxes',()=>{
  const {cart,get,play}=visit({reduced:true})
  for(const {id,folder,job,name,capacity} of kits){
    assert.equal(job.replace('/','__'),folder)
    const file=new URL('../studies/claude/vendor-production/derivatives/flats/jobs/'+folder+'/dieline.json',import.meta.url)
    const {W,H,D}=JSON.parse(readFileSync(file)).params
    const boxes=get(name+' cartons')
    boxes.geometry.computeBoundingBox()
    assert.deepEqual(boxes.geometry.boundingBox.getSize(new Vector3()).toArray(),[W,H,D])
    for(let n=capacity;n;n--){assert(cart.take(id));assert.equal(boxes.count,n-1)}
    assert(!cart.take(id))
    assert.equal(cart.undo().id,id)
    assert.equal(boxes.count,1)
    assert(cart.take(id))
  }
  assert.equal(cart.pay().total,216)
  for(let i=0;i<7;i++)play(0)
  assert(get('Think Drip • lit eye').visible)
  cart.restock()
  assert.equal(cart.size,0)
  for(const k of kits)assert.equal(get(k.name+' cartons').count,k.capacity)
})
