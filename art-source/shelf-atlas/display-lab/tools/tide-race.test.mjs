import {test} from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {basket,shopTarget,shelfPitch} from '../floor/shop.js'
import {buildFloor} from '../floor/plan.js'
import {cartEye} from '../floor/shot-framing.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import tide,{tideBank,tideStock,raceDemo,tideFront} from '../floor/tide-feature.js'
import {tideUV} from '../floor/tide-uv.js'
import {bottleBank,drinkware,catcher} from '../floor/sipzip-feature.js'
const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Vector3,Group,Matrix4}=await import('three')
const {default:launch,pondSample,sailDuration}=await import('../floor/tide-live.js')
const {carton,hanger}=await import('../floor/tide-packs.js')
hooks.deregister()

function setup(reduced=false){
  const cart=basket(),banks=[],sounds=[],scene=new Group()
  const shop={register(bank,items,show){
    banks.push(bank)
    for(const p of items)cart.stock(p.id,p,n=>show(p.id,n))
  }}
  shop.register({...bottleBank,slots:[...bottleBank.slots,catcher]},drinkware,()=>{})
  const run=launch({scene,shop,bus:{emit:(...args)=>sounds.push(args)},track(){},reduced})
  return {cart,banks,sounds,scene,run,root:scene.children[0]}
}

test('each product matches its measured die and six face crops share a single sheet',()=>{
  assert.equal(tideStock.length,6)
  for(const p of tideStock){
    const net=new URL('../studies/claude/vendor-production/derivatives/flats/jobs/'+p.job.replace('/','__')+'/flat.json',import.meta.url)
    const {package_mm:dimensions,job_id:id}=JSON.parse(readFileSync(net,'utf8'))
    assert.equal(p.job,id)
    assert.deepEqual(dimensions.map(v=>v/1000),[p.w,p.h,p.d])
    const m=p.id==='tide-stencil'?hanger(p):carton(p)
    const {uv}=m.attributes
    assert.equal(uv.count,m.attributes.position.count)
    const rects=Object.values(tideUV[p.id])
    for(let i=0;i<uv.count;i++){
      const u=uv.getX(i),v=uv.getY(i)
      assert.ok(rects.some(([x,y,X,Y])=>x-1e-6<=u&&y-1e-6<=v&&X+1e-6>=u&&Y+1e-6>=v))
    }
  }
})

test('no package or sale control depends on another department or a particular eye height',()=>{
  const {banks}=setup(),{stop}=tide
  const eye=PLAYER.eyeHeight
  assert.equal(shopTarget(banks,stop,eye).u,raceDemo.u)
  for(const slot of [...tideBank.slots,raceDemo]){
    const dx=tideBank.x-tideFront-stop.x,dz=tideBank.z+slot.u-stop.z
    const pose={...stop,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(slot.h-eye,Math.hypot(dx,dz))}
    assert.equal(shopTarget(banks,pose,eye)?.u,slot.u)
    const pitch=shelfPitch(banks,pose,eye,cartEye)
    assert.equal(shopTarget(banks,{...pose,pitch},cartEye)?.u,slot.u)
    assert.equal(shopTarget(banks,{...pose,y:5.4},eye),undefined)
  }
})

test('the rack and sample fit beneath Pond Pals, leaving room for a loaded cart',()=>{
  const {scene,root}=setup()
  const bounds=new Box3().setFromObject(scene)
  const {solids}=buildFloor().world
  const wall=solids.find(s=>s.area==='Splashworks')
  assert.ok(bounds.min.x>=wall.minX&&bounds.max.x<=wall.maxX,JSON.stringify({bounds,wall}))
  assert.ok(bounds.min.z>=wall.minZ&&bounds.max.z<=wall.maxZ)
  assert.ok(bounds.min.y>=.199&&bounds.max.y<.881)
  const {x,z}=tide.stop
  for(const s of solids)if(s.maxY>0&&s.minY<PLAYER.height)
    assert(x<s.minX-.71||x>s.maxX+.71||z<s.minZ-.71||z>s.maxZ+.71,s.area)
  const cases=[]
  for(const m of root.children.filter(o=>o.isInstancedMesh)){
    m.geometry.computeBoundingBox()
    const box=m.geometry.boundingBox
    for(let i=0;i<m.count;i++){
      const t=new Matrix4()
      m.getMatrixAt(i,t)
      const b=box.clone().applyMatrix4(t)
      assert.ok(b.min.z>.768&&b.max.z<=1.481,m.name)
      if(!m.name.endsWith('Carton'))continue
      for(const other of cases)assert.ok(!other.intersectsBox(b),m.name)
      cases.push(b)
    }
  }
  assert.equal(cases.length,16)
})

test('each sale removes the front copy and its contents, and receipts include the other wall',()=>{
  const {cart,root}=setup()
  cart.take('sip-blue')
  let expected=12
  for(const p of tideStock){
    const stock=root.children.filter(m=>m.name.startsWith(p.name+' • '))
    assert.equal(stock.length,p.id==='tide-stencil'?3:1)
    for(let i=0;i<p.capacity;i++){
      assert.ok(cart.take(p.id))
      expected+=p.price
      for(const layer of stock)assert.equal(layer.count,p.capacity-i-1)
    }
    assert.ok(!cart.take(p.id))
    assert.equal(cart.undo().id,p.id)
    assert.ok(stock.every(layer=>layer.count===1))
    cart.take(p.id)
  }
  const receipt=cart.pay()
  assert.equal(receipt.total,expected)
  assert.equal(receipt.count,21)
  cart.restock()
  for(const p of tideStock)assert.equal(cart.available(p.id),p.capacity)
})

test('the sailboat fits its actual carton and stays clear of both ends over two trips',()=>{
  const pulses=[]
  const {racer,push,pose}=pondSample({bus:{emit:(...args)=>pulses.push(args)},reduced:false})
  const extents=new Box3(),size=new Vector3()
  racer.rotation.set(0,0,0)
  extents.setFromObject(racer,true).getSize(size)
  const p=tideStock.find(p=>p.id==='tide-racer')
  assert.ok(size.x+.01<=p.w&&size.y+.01<=p.h&&size.z+.01<=p.d,JSON.stringify(size))
  for(let i=0;i<2;i++){
    const t=i*3
    pose(t)
    const start=racer.position.x
    assert.ok(push())
    assert.ok(!push())
    for(let j=0;j<=120;j++){
      pose(t+sailDuration*j/120)
      extents.setFromObject(racer,true)
      const {min,max}=extents
      assert.ok(min.x>-.393&&max.x<.393,JSON.stringify(extents))
      assert.ok(min.y>.34&&max.y<.737)
      assert.ok(min.z>1.017&&max.z<1.391)
    }
    assert.ok(Math.abs(racer.position.x+start)<1e-7)
  }
  assert.equal(pulses.length,2)
})

test('reduced motion gives an instant result, one chime and a steady toy',()=>{
  const {scene,banks,sounds,run,cart}=setup(true)
  const toy=scene.getObjectByName('Blueberry Current • Sail racer')
  run(0)
  const x=toy.position.x
  banks[1].slots.at(-1).demo()
  assert.equal(sounds.length,1)
  assert.equal(cart.size,0)
  assert.equal(toy.position.x,-x)
  const result=toy.position.clone()
  run(.25)
  assert.ok(result.equals(toy.position))
})

test('the boatyard and other new rooms preserve every existing display link',async()=>{
  const {tour}=await import('../floor/tour.js')
  const {featureStops}=await import('../floor/features.js')
  assert.equal(featureStops.boatyard,tide.stop)
  assert.ok(tour.some(s=>s.key==='tide'&&s.name.includes('Bubbleform')))
  for(const s of tour)assert.ok(!Object.hasOwn(featureStops,s.key),'Duplicate visit key '+s.key)
})

test('all 18 upper sail panels terminate on a single, finite masthead',()=>{
  const {racer}=pondSample({bus:{emit(){}},reduced:false})
  const cloth=racer.getObjectByName('Violet spinnaker').geometry
  const {position,normal}=cloth.attributes
  const indices=[...cloth.index.array]
  assert.equal(indices.length,3*18*31)
  for(let i=0;i<indices.length;i+=3){
    const triangle=indices.slice(i,i+3)
    assert.ok(triangle.every(k=>k>=0&&k<position.count))
    assert.equal(new Set(triangle).size,3)
  }
  assert.equal(indices.filter(k=>k===position.count-1).length,18)
  assert.ok(normal.array.every(Number.isFinite))
  assert.ok(position.array.every(Number.isFinite))
})
