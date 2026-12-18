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
import feature,{stand,sku,tiles,till} from '../floor/moonmilk-feature.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url)
const hooks=registerHooks({resolve(id,ctx,next){
  if(id==='three')return {url:url.href,shortCircuit:true}
  if(id.startsWith('three/addons/'))
    return {url:new URL(id.replace('three/addons/','../examples/jsm/'),url).href,shortCircuit:true}
  return next(id,ctx)
}})
const {Group,Box3,Mesh,Matrix4}=await import('three')
const {default:serve}=await import('../floor/moonmilk-live.js')
hooks.deregister()
const {stop}=feature
function counter(reduced=false,fixed=false){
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

test('the balcony has a wide two-way route past the five samples and the dining area',()=>{
  const {world}=buildFloor()
  const block=world.solids.find(s=>s.area===stop.name)
  assert.equal(block.maxZ,1.462)
  assert.equal(block.minY,STEP)
  for(const s of world.solids){
    if(s===block||s.minY>=block.maxY||s.maxY<=block.minY)continue
    assert.ok(s.minX>=block.maxX||s.maxX<=block.minX||s.minZ>=block.maxZ||s.maxZ<=block.minZ,s.area)
  }
  const collision=new CollisionWorld(world.solids.map(s=>({...s})))
  for(const z of [3.24,4.46])for(let k=0;k<45;k++){
    const here={x:-12.95+.345*k,y:STEP,z},before={...here}
    collision.slide(here,0,0,.492,PLAYER.height)
    assert.deepEqual(here,before)
  }
})
test('each cup, free action and till is reachable while standing or seated',()=>{
  const {bank}=counter()
  for(const eye of [cartEye,PLAYER.eyeHeight]){
    for(const slot of bank.slots){
      const player={...stop,...guideAim({bank,slot,stop},eye)}
      const target=shopTarget([bank],player,eye)
      assert.equal(target?.u,slot.u,slot.id??slot.label??slot.till)
      assert.equal(target?.h,slot.h,slot.id??slot.label??slot.till)
      assert.equal(shopTarget([bank],{...player,y:0},eye),undefined)
    }
  }
  assert.equal(shopTarget([bank],stop,PLAYER.eyeHeight)?.label,'Pour a night shake')
  assert.equal(bank.slots.filter(s=>s.till).length,1)
  assert.equal(till.till,'Moonmilk')
})
test('the full 24-order run fits below the stone lip, and the exhibit stays when all orders sell',()=>{
  const {find,cart,run,samples}=counter()
  const occupied=[]
  for(const item of sku){
    const lane=find(item.name),copy=new Mesh(lane.geometry)
    assert.equal(lane.count,item.capacity)
    for(let j=0;j<lane.count;j++){
      const m=new Matrix4()
      lane.getMatrixAt(j,m)
      copy.position.setFromMatrixPosition(m)
      const box=new Box3().setFromObject(copy,true)
      const {min,max}=box
      assert.ok(Math.abs(min.y-.206)<.0001&&max.y<.722,item.name+' height '+[min.y,max.y])
      assert.ok(min.x>item.u-item.w*.5&&max.x<item.u+item.w*.5,item.name)
      assert.ok(min.z>.38&&max.z<1.408,item.name)
      for(const other of occupied)assert.equal(other.intersectsBox(box),false,item.name)
      occupied.push(box)
    }
    for(let j=item.capacity;j>0;j--)assert.equal(cart.take(item.id),true)
    assert.equal(lane.count,0)
    assert.equal(cart.take(item.id),false)
  }
  assert.equal(occupied.length,24)
  assert.equal(cart.ticket().total,132)
  cart.pay()
  samples[2].demo()
  run(1.44)
  assert.equal(find('Moonmilk • stream').visible,true)
  cart.restock()
  for(const item of sku)assert.equal(find(item.name).count,item.capacity)
})
test('the cocoa steam, ruby whirl, pitcher, ice mark and folding spoon move inside the counter',()=>{
  const {scene,run,find,samples,sounds}=counter()
  const spot=find('Moonmilk • Night shakes')
  assert.equal(samples.length,5)
  samples.forEach(s=>s.demo())
  assert.equal(sounds.length,5)
  const bounds=new Box3()
  for(let i=0;i<=52;i++){
    run(i/13)
    scene.updateMatrixWorld(true)
    spot.traverseVisible(o=>{if(o.isMesh&&!o.isInstancedMesh)bounds.expandByObject(o,true)})
  }
  const {min,max}=bounds
  assert.ok(min.x>=stand.x-2.76&&max.x<=stand.x+2.76,[min.x,max.x])
  assert.ok(min.z>=.124&&max.z<=1.462,[min.z,max.z])
  assert.ok(min.y>=stand.y+.974&&max.y<stand.y+3.66,[min.y,max.y])
  assert.equal(find('Embercup • three curls').visible,true)
  assert.equal(find('Brightseed • ruby whirl').visible,true)
  assert.equal(find('Icespore • cup mark').visible,true)
  assert.ok(find('Petalwhip • folding scoop').rotation.y>.5)
  samples.forEach(s=>s.demo())
  run(8)
  assert.equal(find('Embercup • three curls').visible,false)
  assert.equal(find('Brightseed • ruby whirl').visible,false)
  assert.equal(find('Icespore • cup mark').visible,false)
  assert.equal(find('Petalwhip • folding scoop').rotation.y,0)
})
test('Still holds the open chart and the fixed camera catches the stream mid-pour',()=>{
  const {samples,run,find}=counter(true)
  const leaf=find('Pocket sky • eastern fold')
  assert.ok(leaf.parent.rotation.y>1)
  samples.forEach(s=>s.demo())
  assert.ok(leaf.parent.rotation.y<.04)
  const pose=find('Little Dipper').position.clone()
  run(38)
  assert.equal(find('Moonmilk • stream').visible,false)
  assert.ok(pose.equals(find('Little Dipper').position))
  const shot=counter(true,true)
  assert.equal(shot.find('Moonmilk • stream').visible,true)
})
test('the seven menu prints have their own cells on one 2K sheet',()=>{
  const bytes=readFileSync(new URL('../prints/vendors/moonmilk.webp',import.meta.url))
  assert.equal(bytes.toString('ascii',8,12),'WEBP')
  assert.equal(bytes.readUIntLE(24,3)+1,2048)
  assert.equal(bytes.readUIntLE(27,3)+1,1024)
  const cells=Object.values(tiles)
  assert.equal(cells.length,7)
  for(const [i,[,,u,v,w,h]] of cells.entries()){
    assert.ok(u>=0&&v>=0&&u+w<=2048&&v+h<=1024)
    for(const [,,x,y,a,b] of cells.slice(0,i))
      assert.ok(x>=u+w||y>=v+h||x+a<=u||y+b<=v)
  }
})
