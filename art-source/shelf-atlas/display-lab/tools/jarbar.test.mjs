import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {CollisionWorld} from '../../../../game/src/game/collision-world.js'
import {STEP} from '../floor/levels.js'
import {cartEye} from '../floor/shot-framing.js'
import {buildFloor} from '../floor/plan.js'
import {guideAim} from '../floor/product-guide.js'
import {basket,shopTarget} from '../floor/shop.js'
import feature,{counter,jars} from '../floor/jarbar-feature.js'
import {panels,width,height} from '../floor/jarbar-layout.js'
import moonmilk from '../floor/moonmilk-feature.js'
const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url)
const hooks=registerHooks({resolve(id,ctx,next){
  if(id==='three')return {url:url.href,shortCircuit:true}
  if(id.startsWith('three/addons/'))
    return {url:new URL(id.replace('three/addons/','../examples/jsm/'),url).href,shortCircuit:true}
  return next(id,ctx)
}})
const {Group,Box3,Mesh,Matrix4}=await import('three')
const {default:serve}=await import('../floor/jarbar-live.js')
hooks.deregister()
const {stop}=feature
function setup(reduced=false,fixed=false){
  const cart=basket(),scene=new Group(),banks=[],sounds=[]
  const bus={emit(type,data){if(type==='sound')sounds.push(data)}}
  const shop={register(bank,items,show,place){
    assert.equal(place,stop)
    banks.push(bank)
    for(const p of items)cart.stock(p.id,p,n=>show(p.id,n))
  }}
  const run=serve({scene,shop,bus,cameras:{fixed},reduced,track(){}})
  assert.equal(banks.length,1)
  const [bank]=banks
  return {scene,find:key=>scene.getObjectByName(key),cart,bank,sounds,run,
    samples:bank.slots.filter(s=>s.demo)}
}

test('two cart lanes and the turn into the Moonmilk checkout remain open',()=>{
  const {world}=buildFloor()
  const block=world.solids.find(s=>s.area===stop.name)
  assert.equal(block.minY,STEP)
  for(const s of world.solids){
    if(s===block||s.minY>=block.maxY||s.maxY<=block.minY)continue
    assert.ok(s.minX>=block.maxX||s.maxX<=block.minX||s.minZ>=block.maxZ||s.maxZ<=block.minZ,s.area)
  }
  const collision=new CollisionWorld(world.solids.map(s=>({...s})))
  for(const z of [3.01,4.37])for(let x=block.minX-.75;x<moonmilk.stop.x+.75;x+=.13){
    const here={x,y:STEP,z},before={...here}
    collision.slide(here,0,0,.56,PLAYER.height)
    assert.deepEqual(here,before)
  }
})
test('all six take-home lanes and tastings work at cart and adult eye heights',()=>{
  const {bank}=setup()
  assert.equal(bank.slots.length,12)
  for(const eye of [cartEye,PLAYER.eyeHeight]){
    for(const slot of bank.slots){
      const player={...stop,...guideAim({bank,slot,stop},eye)}
      const target=shopTarget([bank],player,eye)
      assert.equal(target?.u,slot.u,slot.id??slot.label)
      assert.equal(target?.h,slot.h,slot.id??slot.label)
      assert.equal(shopTarget([bank],{...player,y:0},eye),undefined)
    }
  }
  assert.equal(shopTarget([bank],stop,PLAYER.eyeHeight)?.label,'Dip a pink chip')
})
test('36 sealed jars retain individual inventory and clear each side of the bay',()=>{
  const {find,cart,samples}=setup()
  const occupied=[]
  for(const p of jars){
    const lane=find(p.name),copy=new Mesh(lane.geometry)
    assert.equal(lane.count,6)
    for(let j=0;j<lane.count;j++){
      const m=new Matrix4()
      lane.getMatrixAt(j,m)
      copy.position.setFromMatrixPosition(m)
      const box=new Box3().setFromObject(copy,true)
      const {min,max}=box
      assert.ok(Math.abs(min.y-.204)<.0001&&max.y<.636,p.name+' height '+[min.y,max.y])
      assert.ok(min.x>p.u-.421&&max.x<p.u+.421,p.name)
      assert.ok(min.z>.351&&max.z<1.406,p.name)
      for(const other of occupied)assert.equal(other.intersectsBox(box),false,p.name)
      occupied.push(box)
    }
    for(let j=p.capacity;j>0;j--)assert.equal(cart.take(p.id),true)
    assert.equal(lane.count,0)
    assert.equal(cart.take(p.id),false)
  }
  assert.equal(occupied.length,36)
  assert.equal(cart.ticket().total,240)
  for(const s of samples)s.demo()
  assert.equal(cart.ticket().total,240)
})
test('one sample lifts exactly its own spoon and each working part can be reset',()=>{
  const {samples,run,find,sounds}=setup()
  const fruit=find('Six Spoons • Sipfruit')
  const spoons=samples.map((_,i)=>find('Sipfruit • spoon '+(i+1)).parent)
  let t=10
  for(const [i,s] of samples.entries()){
    run(t)
    s.demo()
    run(t+.7)
    assert.equal(s.label,jars[i].again)
    assert.equal(spoons.filter(o=>o.scale.x>1.02).length,1)
    assert.ok(spoons[i].scale.x>1.05)
    for(let j=0;j<=10;j++){
      run(t+.72+j*.074)
      fruit.updateWorldMatrix(true,true)
      const body=new Box3().setFromObject(fruit,true)
      assert.ok(body.max.y-counter.y<3.77&&body.min.y-counter.y>2.12,JSON.stringify(body))
    }
    run(t+1.63)
    s.demo()
    run(t+3.4)
    assert.equal(s.label,jars[i].label)
    assert.equal(spoons.filter(o=>o.scale.x>1.01).length,0)
    t+=4
  }
  assert.equal(sounds.length,12)
  assert.equal(new Set(sounds.map(set=>set[0][0])).size,6)
})
test('motion reduction shows each result immediately and stock art has separate cells',()=>{
  const {samples,find}=setup(true)
  const visible=()=>find('Rootkind • dip').visible
  assert(!visible())
  samples[2].demo()
  assert(visible())
  samples[2].demo()
  assert(!visible())
  const img=readFileSync(new URL('../prints/vendors/jarbar.webp',import.meta.url))
  assert.equal(img.toString('ascii',8,12),'WEBP')
  const entries=Object.entries(panels)
  for(const [name,[x,y,w,h]] of entries){
    assert(x>0&&y>0&&x+w<width&&y+h<height)
    for(const [other,[X,Y,W,H]] of entries)if(other!==name)
      assert(x+w<=X||y+h<=Y||X+W<=x||Y+H<=y,name+' and '+other)
  }
})
