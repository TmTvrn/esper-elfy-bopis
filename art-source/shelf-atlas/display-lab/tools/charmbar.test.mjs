import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {CollisionWorld} from '../../../../game/src/game/collision-world.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import feature,{back,kits} from '../floor/charmbar-feature.js'
import {buildFloor} from '../floor/plan.js'
import {guideAim,guideIndex} from '../floor/product-guide.js'
import {basket,shelfPitch,shopTarget} from '../floor/shop.js'
import {cartEye} from '../floor/shot-framing.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Matrix4,Raycaster,Vector3}=await import('three')
const {default:live}=await import('../floor/charmbar-live.js')
const {plates}=await import('../floor/charmbar-art.js')
hooks.deregister()

const {world,extras}=buildFloor(),{stop}=feature,eyes=[PLAYER.eyeHeight,cartEye]
const bounds=m=>new Box3().setFromObject(m,true)
function setup(reduced=false){
  const scene=new Group(),banks=[],stops=new Map(),cart=basket(),catalog=new Map(),sounds=[]
  const bus={emit:(type,data)=>{if(type==='sound')sounds.push(data)}}
  const shop={register(bank,items,show,stop){
    banks.push(bank)
    stops.set(bank,stop)
    for(const p of items){
      catalog.set(p.id,p)
      cart.stock(p.id,p,n=>show(p.id,n))
    }
  }}
  const play=live({scene,shop,track(){},bus,reduced})
  const tick=t=>{play(t);scene.updateMatrixWorld(true)}
  const get=name=>scene.getObjectByName(name)
  const bank=banks[0],games=bank.slots.slice(kits.length)
  tick(0)
  return {root:scene.children[0],get,tick,bank,games,cart,sounds,guide:()=>guideIndex({banks,stops,catalog,cart}).groups}
}

test('the rear uses the existing ledges and leaves the original Palace Charms fronts and aisle clear',()=>{
  const wall=extras.find(e=>e.title==='Palace Charms')
  assert.equal(world.solids.filter(s=>s.area===wall.title).length,5)
  const front=wall.prims.filter(p=>p.ry===0&&Math.abs(p.z-.3235)<.09&&p.x<1.116)
  assert.equal(front.length,13)
  assert.deepEqual([...new Set(front.map(p=>p.source))],['036-03','036-04','036-05','036-06','036-08','036-13','036-14'])
  const rear=wall.prims.filter(p=>p.ry===Math.PI&&p.z<-.94)
  assert.equal(rear.length,5)
  assert(rear.every(p=>p.x>1.116))
  const sim=new CollisionWorld(world.solids.map(s=>({...s})))
  const c=Math.cos(back.yaw),s=Math.sin(back.yaw)
  for(const z of [1.7,2.8]){
    const at=u=>({x:back.x+u*c+z*s,y:back.y,z:back.z-u*s+z*c})
    const p=at(-1.65)
    for(const d of [1,-1]){
      for(let j=0;j<165;j++)sim.slide(p,d*.02*c,-d*.02*s,.49,PLAYER.height)
      const end=at(d*1.65)
      assert(Math.hypot(p.x-end.x,p.z-end.z)<.001)
    }
  }
})

test('fronts, tickets, controls and moving parts resolve at both eye heights',()=>{
  const {bank,get,tick,games}=setup()
  assert.equal(shopTarget([bank],stop,eyes[0]).demo,games[2].demo)
  for(const slot of bank.slots)for(const h of [slot.h,slot.demo?.662:.149]){
    const stand={...stop,...guideAim({bank,slot:{...slot,h},stop},eyes[0])}
    for(const eye of eyes){
      const pitch=shelfPitch([bank],stand,eyes[0],eye)
      const hit=shopTarget([bank],{...stand,pitch},eye)
      assert.equal(hit?.u,slot.u,slot.id??slot.label)
      assert.equal(hit.id,slot.id)
    }
  }
  const names=['blinkcase • planet','Static Bloom • dial','Clink Club • hearts',
    'Charmstorm • glitter ring','Loopie • crystal heart','Velvet Comet • slider']
  for(let j=0;j<9;j++){
    if(j===1)games.forEach(g=>g.demo())
    tick(j*.185)
    for(const [i,name] of names.entries()){
      const p=bounds(get(name)).getCenter(new Vector3())
      const dx=stop.x-p.x,dz=stop.z-p.z,yaw=Math.atan2(dx,dz)
      for(const eye of eyes){
        const pitch=Math.atan2(p.y-stop.y-eye,Math.hypot(dx,dz))
        assert.equal(shopTarget([bank],{...stop,pitch,yaw},eye)?.demo,games[i].demo,name)
      }
    }
  }
  assert.equal(shopTarget([bank],{...stop,y:0},eyes[0]),undefined)
})

test('each action stays on its own 175 mm ledge, even with repeated taps',()=>{
  const {root,tick,games,get}=setup()
  root.scale.setScalar(1)
  root.rotation.y=0
  root.position.set(0,0,0)
  const toys=root.children.filter(m=>!m.geometry)
  assert.equal(toys.length,kits.length)
  function fit(p,node,min,max){
    const b=bounds(node)
    assert(b.min.x>p.x-p.span/2&&b.max.x<p.x+p.span/2,p.name)
    assert(b.min.y>min&&b.max.y<max,p.name)
    assert(b.min.z>0&&b.max.z<175,p.name)
  }
  for(let j=0;j<68;j++){
    if([0,9,17,37,48].includes(j))games.forEach(g=>g.demo())
    tick(j/15)
    for(const [i,p] of kits.entries())fit(p,toys[i],696.5,1142.5)
  }
  for(const p of kits)fit(p,get(p.id),183.5,629.5)
})

test('the euro slots clear the pegs and the printed faces use the approved cuts',()=>{
  const {root,get,tick}=setup()
  root.scale.setScalar(1)
  root.rotation.y=0
  root.position.set(0,0,0)
  tick(0)
  for(const [i,p] of kits.slice(0,4).entries()){
    const path='../studies/claude/vendor-production/derivatives/flats/jobs/'+p.key+'/dieline.json'
    const {params}=JSON.parse(readFileSync(new URL(path,import.meta.url)))
    assert.deepEqual([p.w,p.h,p.d],[params.W,params.H,params.bubble_depth??params.D])
    if(!params.hang)continue
    const body=get(p.id),seal=get(p.id+' • seal'),pos=new Matrix4()
    assert.equal(params.flange,8)
    for(let n=0;n<p.capacity;n++){
      body.getMatrixAt(n,pos)
      const [x,y]=pos.elements.slice(12)
      const h=y+(params.hang==='hole'?187.35:219.35)
      assert(Math.abs(h-532)<.001)
      const cast=dx=>new Raycaster(new Vector3(x+dx,h,175),new Vector3(0,0,-1))
      assert.equal(cast(0).intersectObject(body).length,0)
      assert.equal(cast(0).intersectObject(seal).length,0)
      assert(cast(19).intersectObject(body).length>0)
    }
  }
  const base=new URL('../floor/charmbar-art.js',import.meta.url)
  for(const {path} of plates)assert(existsSync(new URL(path,base)),path)
  const cuffs=plates.filter(p=>p.i===1)
  assert.deepEqual(cuffs.map(p=>p.kind),['face','face-2'])
  for(const {path} of cuffs){
    const metadata=JSON.parse(readFileSync(new URL(path.replace('-512.webp','.json'),base)))
    assert.match(metadata.title,/Comet/)
  }
  assert.deepEqual(plates.filter(p=>p.i===3).map(p=>p.kind),['face','mark-small-outlined'])
  assert.equal(get('Charmstorm • sixteen letters').geometry.attributes.uv.count,64)
})

test('one turn lights one fin, and each chime wears a different pair and plays a different interval or pitch',()=>{
  for(const reduced of [false,true]){
    const {tick,get,games,sounds,cart}=setup(reduced)
    const fins=[1,2,3].map(i=>get('Static Bloom • light '+i).material)
    const bells=['stars','hearts','bolts'].map(k=>get('Clink Club • '+k).parent)
    const lit=()=>fins.filter(m=>m.emissive.g>.1).length
    const dial=get('Static Bloom • dial')
    const initial=games.map(g=>g.label)
    assert.equal(lit(),0)
    for(let n=1;n<=4;n++){
      games[1].demo()
      if(n<4)games[2].demo()
      tick(1.3*n)
      assert.equal(lit(),n%4)
      assert.equal(Math.abs(dial.rotation.z),n*Math.PI/2)
      assert(bells[Math.min(n,3)%3].position.y>0)
      assert.equal(bells.filter(m=>m.position.y<0).length,2)
    }
    assert.deepEqual(games.map(g=>g.label),initial)
    assert.equal(new Set([1,3,5].map(i=>sounds[i][0][0])).size,3)
    assert.equal(cart.size,0)
  }
})

test('loose foil falls downhill while the glitter ring, chain and hidden star travel independently',()=>{
  for(const reduced of [false,true]){
    const {tick,get,games,sounds,cart}=setup(reduced)
    const stars=get('blinkcase • foil stars'),ring=get('Charmstorm • glitter ring')
    const clip=get('Loopie • pink spring clip'),star=get('Velvet Comet • hidden star')
    const foilX=()=>{
      const m=new Matrix4()
      stars.getMatrixAt(3,m)
      return m.elements[12]
    }
    const foil=foilX(),start=ring.position.x
    assert(foil>0&&clip.position.x<0&&!star.visible)
    for(const i of [0,3,4,5])games[i].demo()
    tick(1.5)
    assert(foilX()<0&&ring.position.x<start&&clip.position.x>0&&star.visible)
    assert.equal(sounds.length,4)
    for(const cue of sounds)for(const note of cue){
      assert.equal(note.length,5)
      assert(note.every(Number.isFinite))
    }
    const revision=stars.instanceMatrix.version
    tick(1.8)
    assert.equal(stars.instanceMatrix.version,revision)
    for(const i of [0,3,4,5])games[i].demo()
    tick(3.5)
    assert(foilX()===foil&&ring.position.x===start&&clip.position.x<0&&!star.visible)
    assert.equal(cart.size,0)
  }
})

test('boxes, clear shells and prints share stock counts for undo, payment and replenishment',()=>{
  const {cart,guide,get}=setup()
  assert.equal(guide()[0].rows.length,12)
  for(const [i,p] of kits.entries()){
    const pieces=[get(p.id),get(p.id+' • print')]
    if(i<3)pieces.push(get(p.id+' • seal'))
    for(let n=p.capacity;n>0;n--){
      assert(cart.take(p.id))
      for(const m of pieces)assert.equal(m.count,n-1)
    }
    assert.equal(cart.take(p.id),false)
    for(let n=1;n<p.capacity;n++){
      assert.equal(cart.undo().id,p.id)
      for(const m of pieces)assert.equal(m.count,n)
    }
  }
  const bill=cart.pay()
  assert.equal(bill.total,102)
  assert.equal(bill.lines.length,6)
  cart.restock()
  for(const p of kits)assert.equal(cart.available(p.id),p.capacity)
})
