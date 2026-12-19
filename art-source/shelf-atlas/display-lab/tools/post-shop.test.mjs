import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {atRegister,basket,cashier,shopTarget,ticketPage,shelfPitch} from '../floor/shop.js'
import {assortment,starPost} from '../floor/post-stock.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {cartEye} from '../floor/shot-framing.js'
import chill from '../floor/chill-feature.js'
import {buildFloor} from '../floor/plan.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {shelfGoods}=await import('../floor/post-packs.js')
hooks.deregister()

test('mixed rack selection matches the printed positions at both heights',()=>{
  const start=chill.stop
  assert.equal(shopTarget([starPost],start,PLAYER.eyeHeight).id,'cookies')
  for(const {u,h,id} of starPost.slots){
    const z=starPost.z-u,x=starPost.x+starPost.front
    const dx=start.x-x,dz=start.z-z
    const yaw=Math.atan2(dx,dz)
    for(const eye of [PLAYER.eyeHeight,cartEye]){
      const pitch=Math.atan2(h-eye,Math.hypot(dx,dz))
      const before={...start,yaw,pitch}
      assert.equal(shopTarget([starPost],before,eye).id,id)
      const change=eye===cartEye?PLAYER.eyeHeight:cartEye
      const after={...before,pitch:shelfPitch([starPost],before,eye,change)}
      assert.equal(shopTarget([starPost],after,change).id,id)
      for(const player of [{...start,yaw:yaw+Math.PI,pitch},{...start,yaw,pitch,y:5.4},
        {...start,x:starPost.x-.1,yaw,pitch},{...start,x:starPost.x+3,yaw,pitch}])
        assert.equal(shopTarget([starPost],player,eye),undefined)
    }
  }
})

test('one atlas backs the stock, shopping removes physical pieces and reverses exactly',()=>{
  const {geometry,show}=shelfGoods()
  const before=geometry.index.array.slice()
  const cart=basket()
  for(const p of assortment)cart.stock(p.id,p,n=>show(p.id,n))
  for(const a of Object.values(geometry.attributes))assert(a.array.every(Number.isFinite))
  assert([...geometry.attributes.uv.array].every(n=>n>=0&&n<=1))
  assert(Math.max(...before)<geometry.attributes.position.count)
  assert.equal(cart.pay(),undefined)
  assert.equal(cart.take('no item'),false)
  for(const {id,capacity} of assortment){
    let count=geometry.drawRange.count
    for(let i=0;i<capacity;i++){
      assert.equal(cart.take(id),true)
      assert(geometry.drawRange.count<count)
      count=geometry.drawRange.count
    }
    assert.equal(cart.available(id),0)
    assert.equal(cart.take(id),false)
  }
  assert.equal(geometry.drawRange.count,0)
  assert.equal(cart.size,36)
  assert.equal(cart.undo().id,'stars')
  assert.equal(cart.available('stars'),1)
  const bill=cart.pay()
  assert.equal(bill.count,35)
  assert.equal(bill.total,76)
  assert.equal(bill.lines.length,11)
  assert.equal(cart.available('stars'),1)
  assert.equal(cart.size,0)
  assert.equal(cart.undo(),undefined)
  cart.restock()
  assert.deepEqual(geometry.index.array,before)
  assert.equal(geometry.drawRange.count,before.length)
  cart.take('cookies')
  cart.take('mints')
  cart.take('cookies')
  assert.equal(cart.ticket().total,8)
  assert.equal(cart.ticket().lines[0].quantity,2)
  assert.equal(cart.undo().id,'cookies')
  assert.equal(cart.ticket().total,5)
  cart.reset()
  assert.equal(cart.size,0)
  assert.deepEqual(geometry.index.array,before)
})

test('Star Post register faces the belt without colliding with a fixture',()=>{
  assert.equal(atRegister(cashier),'02')
  assert.equal(atRegister({...cashier,x:-10.45}),'01')
  assert.equal(atRegister({...cashier,yaw:Math.PI}),undefined)
  assert.equal(atRegister(chill.stop),undefined)
  for(const s of buildFloor().world.solids){
    if(s.minY>=PLAYER.height||s.maxY<=0)continue
    for(const {x,z} of [cashier,chill.stop])assert(x<s.minX-.25||x>s.maxX+.25||z<s.minZ-.25||z>s.maxZ+.25,s.area)
  }
})

test('a long basket keeps a complete set of itemized pages at every size',()=>{
  for(const [w,h] of [[320,640],[620,360],[720,820],[1600,975]]){
    const {page,pages}=ticketPage(assortment,'stars',w,h)
    assert.equal(page,pages-1)
    const shown=Array.from({length:pages},(_,i)=>ticketPage(assortment,i,w,h).lines).flat()
    assert.deepEqual(shown,assortment)
    assert.equal(ticketPage(assortment.slice(0,1),page,w,h).page,0)
  }
})

// ---------------------------------------------------------------------------
// W0-2 characterization for Star Post price selection (#27, plan M56).
// Poses come from the live Explore probes in the Phase 1 pair 7 audit
// (headless Chromium, real E and Backspace, main 21cf5f31). Pure replay of
// shopTarget matched the live basket on 112/112 probes.

// Frozen copy of shopTarget as of main 91bad73c. Displays without the new
// Star Post data must keep resolving exactly as before (M56 is data-gated).
function legacyShopTarget(banks,player,eye){
  let best
  for(const bank of banks){
    const x=player.x-bank.x,z=player.z-bank.z,y=player.y-(bank.y??0)
    if(Math.abs(y)>.25)continue
    const c=Math.cos(bank.yaw),s=Math.sin(bank.yaw)
    const depth=x*s+z*c-bank.front,angle=player.yaw-bank.yaw
    if(depth<.04||Math.cos(angle)<.45)continue
    const d=depth/Math.cos(angle)
    if(d>bank.reach)continue
    const u=x*c-z*s-Math.sin(angle)*d,h=y+eye+Math.tan(player.pitch)*d
    for(const slot of bank.slots){
      const dx=Math.max(0,Math.abs(u-slot.u)-slot.w/2)
      const dy=Math.max(0,Math.abs(h-slot.h)-slot.height/2)
      const miss=Math.hypot(dx,dy)
      if(miss>.018+d*.009)continue
      const score=miss*20+d
      if(!best||score<best.score)best={...slot,score,distance:d,bank}
    }
  }
  return best
}

const featureHooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const otherBanks=[]
for(const [file,name] of [['atomizers-feature','bottleBank'],['canal-feature','canalBank'],['cradle-feature','cradleBank'],
  ['curio-feature','curioBank'],['deep-glow-feature','deepBank'],['goowells-feature','gooBank'],['grins-feature','grinsBank'],
  ['gunkworks-feature','gunkBank'],['lockworks-feature','lockBank'],['pocket-feature','pocketBank'],['pondpals-feature','pondBank'],
  ['scentbar-feature','scentBank'],['sipzip-feature','bottleBank']])
  otherBanks.push([file,(await import('../floor/'+file+'.js'))[name]])
featureHooks.deregister()

const ray=(eye3,[px,py,pz])=>{
  const dx=px-eye3[0],dy=py-eye3[1],dz=pz-eye3[2]
  return {x:eye3[0],y:0,z:eye3[2],yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(dy,Math.hypot(dx,dz))}
}

function seeded(seed){
  return ()=>{
    seed=seed+0x6d2b79f5|0
    let t=Math.imul(seed^seed>>>15,1|seed)
    t=t+Math.imul(t^t>>>7,61|t)^t
    return ((t^t>>>14)>>>0)/4294967296
  }
}

test('W0-2a other displays and plain banks resolve exactly as the frozen shopTarget',()=>{
  const synthetic={x:3,y:0,z:-2,yaw:.7,front:.4,reach:2,slots:[
    {id:'a',u:-.2,w:.18,h:1.1,height:.2},{id:'b',u:0,w:.18,h:1.1,height:.2},{id:'c',u:.2,w:.18,h:.8,height:.25},
    {id:'d',u:.05,w:.5,h:1.45,height:.06}]}
  // A Star Post-shaped bank without ticket, rail or strict data must also stay on
  // the legacy path. Freeze today's slot boxes here, since M56 tightens the
  // real Star Post stock boxes.
  const plainPost={x:starPost.x,y:starPost.y,z:starPost.z,yaw:starPost.yaw,front:.25,reach:2.12,slots:[]}
  for(let tile=0;tile<11;tile++){
    if(tile<8){
      const base=[.8,1.053][tile<4?1:0]
      plainPost.slots.push({id:'t'+tile,u:.342+((tile%4)-1.5)*.159,base,w:.157,h:base+.093,height:.225})
    }else for(const base of [.8,1.053])plainPost.slots.push({id:'t'+tile+'@'+base,u:-.342+(tile-9)*.208,base,w:.207,h:base+.09,height:.222})
  }

  const banks=[...otherBanks.map(([file,b])=>[file,b]),['synthetic',synthetic],['plain Star Post',plainPost]]
  const random=seeded(27)
  let hits=0
  for(let i=0;i<10000;i++){
    const [file,bank]=banks[i%banks.length]
    const eye=random()<.5?PLAYER.eyeHeight:cartEye
    const dist=bank.front+.05+random()*(bank.reach+.4),side=(random()-.5)*2.4
    const c=Math.cos(bank.yaw),s=Math.sin(bank.yaw)
    const player={x:bank.x+dist*s+side*c,y:(bank.y??0)+(random()<.95?0:.3),z:bank.z+dist*c-side*s,
      yaw:bank.yaw+(random()-.5)*2.4,pitch:(random()-.5)*1.6}
    if(random()<.7){
      // Aim near a random slot so most poses land on or beside a product.
      const slot=bank.slots[Math.floor(random()*bank.slots.length)]
      const u=slot.u+(random()-.5)*(slot.w+.12),h=(bank.y??0)+slot.h+(random()-.5)*(slot.height+.12)
      const px=bank.x+(slot.front??bank.front)*s+u*c,pz=bank.z+(slot.front??bank.front)*c-u*s
      Object.assign(player,ray([player.x,player.y+eye,player.z],[px,h,pz]),{y:player.y})
    }
    const expected=legacyShopTarget([bank],player,eye),actual=shopTarget([bank],player,eye)
    assert.equal(actual?.id,expected?.id,file+' pose '+i)
    if(expected){
      hits++
      assert.equal(actual.distance,expected.distance,file+' pose '+i)
    }
  }
  assert(hits>2000,'the sample must exercise real hits, got '+hits)
  // All displays together, as shopView registers them.
  const all=[...otherBanks.map(([,b])=>b),synthetic]
  for(let i=0;i<500;i++){
    const [,bank]=banks[i%(banks.length-1)]
    const player={x:bank.x+(bank.front+.6)*Math.sin(bank.yaw),y:bank.y??0,z:bank.z+(bank.front+.6)*Math.cos(bank.yaw),
      yaw:bank.yaw+(random()-.5),pitch:(random()-.5)}
    assert.equal(shopTarget(all,player,PLAYER.eyeHeight)?.id,legacyShopTarget(all,player,PLAYER.eyeHeight)?.id)
  }
})

const dry=starPost.slots.filter(s=>s.w<.2)
const ticket={front:.289,offset:-.016,w:.14,height:.024}
const local=(u,h,v)=>[starPost.x+v,h,starPost.z-u]

test('W0-2b pack faces at the default stop resolve to the pack behind the crosshair',()=>{
  const stop=chill.stop
  let checked=0,covered=0
  for(const eye of [PLAYER.eyeHeight,cartEye]){
    const eye3=[stop.x,eye,stop.z]
    for(const slot of dry)for(const fu of [-.45,-.15,.15,.45])for(let k=0;k<7;k++){
      const player=ray(eye3,local(slot.u+fu*slot.w,slot.base+.02+k*.03,starPost.front))
      // Skip rays that cross a printed ticket or the brass lip in front of the pack.
      // The band mirrors the agreed M56 rail occluder: per row, front .289,
      // u 0 with w 1.38 (|u| <= .69), h base-.015 with height .032. Keep it in
      // step with starPost.rails once M56 lands.
      const angle=player.yaw-starPost.yaw,d=(stop.x-starPost.x-ticket.front)/Math.cos(angle)
      const u=(starPost.z-stop.z)-Math.sin(angle)*d,h=eye+Math.tan(player.pitch)*d
      if(Math.abs(u)<=.69&&dry.some(s=>Math.abs(h-(s.base-.015))<=.016)){covered++;continue}
      assert.equal(shopTarget([starPost],player,eye)?.id,slot.id,slot.id+' '+fu+' '+k+' eye '+eye)
      checked++
    }
  }
  assert.equal(checked+covered,448)
  assert.equal(covered,16)
})

// Live poses: eye position, yaw and pitch exactly as probed. `today` is what the
// basket received on main. M56 makes the printed ticket select its own product.
// Agreed #27 scope: strict:true on Star Post only, stock boxes tightened to
// [base, base+.206] dry and [base, base+.204] cold, a single-span w:1.38 rail
// occluder per shelf lip, and the R12 prompt clear.
const S=[-9.19,PLAYER.eyeHeight,13.322],C=[-9.19,cartEye,13.322]
// Canonical right-side stop agreed with Neon (pair review 5-7-9, Pair 7 Q2),
// poses from docs/plans/starpost-price-selection-diagnosis.md section 5.2.
const NS=[-9.19,PLAYER.eyeHeight,12.6662],NC=[-9.19,cartEye,12.6662]
// Extra right-side stop reached by the pair 7 live strafe.
const RS=[-8.961,PLAYER.eyeHeight,12.536],RC=[-8.961,cartEye,12.536]
const cases=[
  ['R1 Quantum Cookies $3 price, standing',S,1.5200,-.5579,'cookies','crisps'],
  ['R2 Rings $2 price, standing',S,1.2120,-.5294,'rings','mints'],
  ['R3 Rings ticket right edge, standing',S,1.1955,-.5266,'rings','moons'],
  ['R4 Chromabyte $3 price, standing',S,1.5200,-.7226,'crisps',undefined],
  ['R5 Crescents $2 price, standing',S,1.0779,-.6610,'moons',undefined],
  ['R6 Rings ticket right edge, cart',C,1.1955,.0823,'rings','solar'],
  ['R7 Mintkind ticket right edge, cart',C,1.1955,-.1562,'mints','moons'],
  ['R8 seam Cookies|Licoria, standing',S,1.4894,-.5570,undefined,'wedges'],
  ['R8 seam Licoria|Rings, standing',S,1.3318,-.5456,undefined,'mints'],
  ['R8 seam Rings|Solarchew, standing',S,1.1854,-.5249,undefined,'moons'],
  ['R8 seam Chromabyte|Wedges, standing',S,1.4894,-.7216,undefined,undefined],
  ['R8 seam Wedges|Mintkind, standing',S,1.3318,-.7089,undefined,undefined],
  ['R8 seam Mintkind|Crescents, standing',S,1.1854,-.6856,undefined,undefined],
  ['R8 seam Cookies|Licoria, cart',C,1.4894,.0882,undefined,'ribbons'],
  ['R8 seam Licoria|Rings, cart',C,1.3318,.0860,undefined,'rings'],
  ['R8 seam Rings|Solarchew, cart',C,1.1854,.0820,undefined,'solar'],
  ['R8 seam Chromabyte|Wedges, cart',C,1.4894,-.1671,undefined,'wedges'],
  ['R8 seam Wedges|Mintkind, cart',C,1.3318,-.1629,undefined,'mints'],
  ['R8 seam Mintkind|Crescents, cart',C,1.1854,-.1555,undefined,'moons'],
  ['R10a Licoria left edge, canonical right stop, standing',NS,2.0925,-.4955,'ribbons','crisps'],
  ['R10a Rings left edge, canonical right stop, standing',NS,1.9632,-.5238,'rings','wedges'],
  ['R10a Wedges left edge, canonical right stop, standing',NS,2.0925,-.6532,'wedges',undefined],
  ['R10a Mintkind left edge, canonical right stop, standing',NS,1.9632,-.6855,'mints',undefined],
  ['R10b Licoria left edge, canonical right stop, cart',NC,2.0925,.0764,'ribbons','cookies'],
  ['R10b Rings left edge, canonical right stop, cart',NC,1.9632,.0825,'rings','ribbons'],
  ['R10b Wedges left edge, canonical right stop, cart',NC,2.0925,-.1459,'wedges','crisps'],
  ['R10b Mintkind left edge, canonical right stop, cart',NC,1.9632,-.1540,'mints','wedges'],
  ['R10a Licoria left edge, right-side stop, standing',RS,2.0917,-.4141,'ribbons','crisps'],
  ['R10a Rings left edge, right-side stop, standing',RS,1.9872,-.4339,'rings','wedges'],
  ['R10a Wedges left edge, right-side stop, standing',RS,2.0917,-.5557,'wedges','crisps'],
  ['R10a Mintkind left edge, right-side stop, standing',RS,1.9872,-.5797,'mints','wedges'],
  ['R10b Licoria left edge, right-side stop, cart',RC,2.0917,.0623,'ribbons','cookies'],
  ['R10b Rings left edge, right-side stop, cart',RC,1.9872,.0657,'rings','ribbons'],
  ['R10b Wedges left edge, right-side stop, cart',RC,2.0917,-.1185,'wedges','crisps'],
  ['R10b Mintkind left edge, right-side stop, cart',RC,1.9872,-.1248,'mints','wedges'],
]
const at=([x,eye,z],yaw,pitch)=>shopTarget([starPost],{x,y:0,z,yaw,pitch},eye)?.id

// Delete this test with the M56 fix. It proves the poses still reproduce #27.
test('W0-2c today the live #27 poses still buy the neighbour recorded in Explore',()=>{
  // The W0-2a frozen Star Post slot boxes equal main's until M56 tightens them.
  assert.deepEqual(starPost.slots.map(({u,h,w,height})=>[u,h,w,height]),starPost.slots.map(({u,base,w})=>
    w<.2?[u,base+.093,w,.225]:[u,base+.09,w,.222]))
  for(const [name,eye3,yaw,pitch,,today] of cases)assert.equal(at(eye3,yaw,pitch),today,name)
})
for(const [name,eye3,yaw,pitch,intended] of cases)
  test('W0-2c '+name+(intended?' selects '+intended:' selects nothing'),{todo:'M56'},()=>{
    assert.equal(at(eye3,yaw,pitch),intended)
  })

test('W0-2d sold-out stock never changes which product is under the crosshair',()=>{
  const cart=basket(),counts=new Map()
  for(const p of assortment)cart.stock(p.id,p,n=>counts.set(p.id,n))
  const [,eye3,yaw,pitch]=cases[0]
  const before=at(eye3,yaw,pitch)
  for(let i=0;i<3;i++)assert.equal(cart.take(before),true)
  assert.equal(cart.available(before),0)
  assert.equal(counts.get(before),0)
  assert.equal(cart.take(before),false)
  assert.equal(at(eye3,yaw,pitch),before)
  for(let i=0;i<3;i++)cart.undo()
  assert.equal(cart.size,0)
  assert.equal(counts.get(before),3)
})
test('W0-2d R9 Cookies $3 price buys Quantum Cookies at full, nearly empty and sold-out Chromabyte stock',{todo:'M56'},()=>{
  const cart=basket()
  for(const p of assortment)cart.stock(p.id,p,()=>{})
  const [,eye3,yaw,pitch]=cases[0]
  for(let i=0;i<=3;i++){
    assert.equal(at(eye3,yaw,pitch),'cookies')
    cart.take('crisps')
  }
})
test.todo('W0-2 R11 the front pouch stays flush (maxZ >= 0.248) at counts 2 and 1, with 0 wrong picks on the #15 grid (#15)')
test.todo('W0-2 R12 the Explore prompt and touch-scan text clear on a miss and on close (#27 scope, M56; inspect.js also touched by M70)')
