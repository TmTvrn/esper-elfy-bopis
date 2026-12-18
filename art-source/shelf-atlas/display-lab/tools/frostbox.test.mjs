import {test} from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {basket,shopTarget,shelfPitch} from '../floor/shop.js'
import {cartEye} from '../floor/shot-framing.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import cooler from '../floor/cooler-feature.js'
import frost,{deck,express,ghosts,pops,payCar,serve,tray,treats} from '../floor/frostbox-feature.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Group,Box3,Matrix4,Vector3}=await import('three')
const {default:desserts}=await import('../floor/frostbox-live.js')
const {default:drinks}=await import('../floor/cooler-live.js')
hooks.deregister()

function load(reduced=false){
  const cart=basket(),banks=[],scene=new Group(),events=[]
  const shop={register(bank,items,show,stop){
    banks.push(bank)
    for(const p of items)cart.stock(p.id,p,n=>show(p.id,n))
    assert(stop)
  }}
  const bus={emit:(...args)=>events.push(args)}
  const inputs={scene,bus,shop,reduced,track(){}}
  drinks(inputs)
  const run=desserts(inputs)
  const root=scene.getObjectByName('Snack Express • Frost chest')
  assert.ok(root,'Frost chest remains installed alongside the cooler')
  const sample=root.getObjectByName('Ghost Cream • try a swirl')
  const [,ice,spark]=sample.children
  return {root,sample,ice,spark,run,cart,events,banks}
}

test('the same till accepts drinks and dessert and tracks the real empty lanes',()=>{
  const {cart,root,banks}=load()
  const choice=shopTarget(banks,cooler.stop,PLAYER.eyeHeight)
  assert(cart.take(choice.id))
  assert(cart.take(pops.id))
  assert(cart.take(ghosts.id))
  assert.equal(cart.ticket().total,6)
  assert(cart.take(ghosts.id))
  assert(!cart.take(ghosts.id))
  assert.equal(root.getObjectByName(ghosts.name).count,0)
  assert.equal(cart.undo().id,ghosts.id)
  assert.equal(root.getObjectByName(ghosts.name).count,1)
  assert.equal(cart.pay().total,6)
  assert(!cart.pay())
  assert.equal(root.getObjectByName(pops.name).count,2)
  cart.restock()
  assert.equal(root.getObjectByName(pops.name).count,3)
  assert.equal(root.getObjectByName(ghosts.name).count,2)
})

test('the sample, the stock and the payment terminal have independent reachable targets',()=>{
  const {banks}=load(),{stop}=frost,eye=PLAYER.eyeHeight
  assert.equal(shopTarget(banks,stop,eye).label,serve.label)
  for(const s of banks[1].slots){
    const d=stop.z-treats.front,dx=stop.x-express-s.u
    const pose={...stop,yaw:Math.atan2(dx,d),pitch:Math.atan2(s.h-eye,Math.hypot(dx,d))}
    const pitch=shelfPitch(banks,pose,eye,cartEye)
    assert.equal(shopTarget(banks,pose,eye)?.u,s.u)
    assert.equal(shopTarget(banks,{...pose,pitch},cartEye)?.u,s.u)
    assert.equal(shopTarget(banks,{...pose,y:5.4},eye),undefined)
  }
  assert.equal(payCar.till,'Snack Express')
  assert.equal(banks[1].slots.filter(s=>s.till).length,1)
})

test('the frozen stock sits on the tray and clears the swinging prism, sample and till',()=>{
  const {root,sample,run,banks}=load()
  const matrix=new Matrix4(),boxes=[]
  root.traverse(m=>{
    if(!m.geometry)return
    for(const a of Object.values(m.geometry.attributes))assert(a.array.every(Number.isFinite),m.name)
    if(!m.isInstancedMesh)return
    m.geometry.computeBoundingBox()
    for(let j=0;j<m.count;j++){
      m.getMatrixAt(j,matrix)
      const box=m.geometry.boundingBox.clone().applyMatrix4(matrix)
      assert(Math.abs(box.min.y-deck)<.0001,m.name)
      assert(box.min.x>tray-.332&&box.max.x<tray+.332,m.name)
      assert(box.min.z>.59&&box.max.z<.944,m.name)
      for(const testBox of boxes)assert(!box.intersectsBox(testBox))
      boxes.push(box)
    }
  })
  assert.equal(boxes.length,5)
  const prism=root.getObjectByName('Prismelt • twin ice')
  const offset=new Vector3(-express,0,0)
  root.updateMatrixWorld(true)
  banks[1].slots.find(s=>s.demo).demo()
  for(let i=0;i<=60;i++){
    run(i/20)
    const pendant=new Box3().setFromObject(prism,true).translate(offset)
    const cup=new Box3().setFromObject(sample,true).translate(offset)
    for(const box of boxes)assert(!box.intersectsBox(cup)&&!box.intersectsBox(pendant))
  }
})

test('the star curls up four times, stays on the cup and never enters the basket',()=>{
  const {banks,ice,run,cart,events,spark}=load()
  const cue=banks[1].slots.find(s=>s.demo),colors=new Set()
  for(let i=0;i<4;i++){
    run(2*i)
    cue.demo()
    assert(ice.scale.y<.01)
    colors.add(ice.material.color.getHex())
    run(2*i+.54)
    cue.demo()
    assert(ice.scale.y>.48&&ice.scale.y<.6)
    run(2*i+1.08)
    assert(spark.visible)
    assert.equal(ice.scale.y,1)
    assert.equal(ice.position.y,.135)
    run(2*i+1.7)
    assert.equal(spark.visible,false)
  }
  assert.equal(colors.size,4)
  assert.equal(cart.size,0)
  assert.equal(events.length,4)
})

test('with motion reduced the entire sample stays visible between choices',()=>{
  const {banks,ice,run,events,spark}=load(true)
  const demo=banks[1].slots.find(s=>s.demo).demo
  const old=ice.material.color.getHex()
  demo()
  run(.42)
  assert.notEqual(ice.material.color.getHex(),old)
  assert.equal(ice.scale.y,1)
  assert.equal(ice.rotation.y,0)
  assert(!spark.visible)
  demo()
  assert.equal(events.length,2)
})
