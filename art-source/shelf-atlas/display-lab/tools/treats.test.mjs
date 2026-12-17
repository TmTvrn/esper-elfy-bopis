import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {basket} from '../floor/shop.js'
import {takeHome,samples,decks,center} from '../floor/treats-feature.js'
const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Matrix4,Mesh}=await import('three')
const {default:diningCar}=await import('../floor/treats-live.js')
hooks.deregister()

function car(reduced=false){
  const scene=new Group(),cart=basket(),events=[]
  let bank
  const run=diningCar({scene,track(){},reduced,bus:{emit:(...v)=>events.push(v)},
    shop:{register(b,items,show){
      bank=b
      for(const p of items)cart.stock(p.id,p,n=>show(p.id,n))
    }}})
  const root=scene.children[0]
  assert.equal(root.position.x,center)
  return {root,scene,run,cart,events,bank,find:name=>root.getObjectByName(name)}
}
function bounds(box,p){
  const {row,u,w}=p
  const {min,max}=box
  const name=p.name??p.key
  assert(min.x>=u-w/2-.001&&max.x<=u+w/2+.001,name+' edges '+[min.x,max.x])
  assert(min.y>=decks[row]-.001&&max.y<=[.851,1.308,1.973][row],name+' height '+[min.y,max.y])
  assert(min.z>=.354&&max.z<=.938,name+' depth '+[min.z,max.z])
}

test('all the take-home treats fit their lanes and have a clear place on the shelf',()=>{
  const {find}=car()
  const occupied=[]
  for(const item of takeHome){
    const lane=find(item.name)
    const copy=new Mesh(lane.geometry)
    for(let i=0;i<item.capacity;i++){
      const matrix=new Matrix4()
      lane.getMatrixAt(i,matrix)
      copy.position.setFromMatrixPosition(matrix)
      const box=new Box3().setFromObject(copy,true)
      bounds(box,item)
      assert(Math.abs(item.base-box.min.y)<.002,item.name+' base '+box.min.y)
      for(const earlier of occupied)assert(!earlier.box.intersectsBox(box),earlier.name+' touches '+item.name)
      occupied.push({name:item.name,box})
    }
  }
  assert.equal(occupied.length,31)
  for(const p of [...samples,...takeHome])for(const q of [...samples,...takeHome]){
    if(p===q||p.row!==q.row)continue
    assert(Math.abs(p.u-q.u)>=(p.w+q.w)/2,p.key+' overlaps '+q.key)
  }
})
test('a sample can open while all 31 servings remain on sale',()=>{
  const {root,find,bank,cart,run,events}=car()
  const free=bank.slots.filter(s=>s.demo)
  assert.equal(free.length,5)
  root.position.x=0
  for(const at of [0,2]){
    run(at)
    for(const sample of free){sample.demo();sample.demo()}
    for(let i=0;i<39;i++){
      run(at+i*.04)
      for(const s of samples){
        const sample=find('Try • '+s.tag)
        bounds(new Box3().setFromObject(sample,true),s)
      }
    }
    assert.equal(find('Curlcrop • first curl').visible,!at)
    assert.equal(find('Star Popcorn • glaze').visible,true)
    assert.equal(find('Zoomchews • pupil').position.y,at?230:132)
    assert(Math.abs(find('Mycelia • book lid').rotation.x-(at?.42:-1.15))<1e-8)
  }
  assert.equal(events.length,10)
  assert.equal(cart.size,0)
  for(const item of takeHome){
    const lane=find(item.name)
    assert.equal(lane.count,item.capacity)
    for(let i=0;i<item.capacity;i++){
      assert(cart.take(item.id))
      assert.equal(lane.count,item.capacity-1-i)
    }
    assert(!cart.take(item.id))
  }
  assert.equal(cart.ticket().total,77)
  assert.equal(cart.undo().id,'express-spark')
  assert.equal(find('Sparktwist').count,1)
  assert.equal(cart.pay().count,30)
  cart.restock()
  for(const p of takeHome)assert.equal(find(p.name).count,p.capacity)
})
test('reduced motion changes only the final pose and does not need a running animation',()=>{
  const {bank,find,run}=car(true)
  for(const s of bank.slots.filter(s=>s.demo))s.demo()
  assert(!find('Sunspill • ribbon').visible)
  assert.equal(find('Curlcrop • split seal').position.y,295)
  assert.equal(find('Zoomchews • pupil').position.y,132)
  run(1.3)
  assert.equal(find('Zoomchews • pupil').position.y,132)
})
