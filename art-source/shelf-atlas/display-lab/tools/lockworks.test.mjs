import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {inspectionTarget} from '../floor/inspect.js'
import feature,{deck,kits,lockBank,rooms} from '../floor/lockworks-feature.js'
import {buildFloor} from '../floor/plan.js'
import {basket,shelfPitch,shopTarget} from '../floor/shop.js'
import {cartEye} from '../floor/shot-framing.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Matrix4,Mesh,Raycaster,Vector3}=await import('three')
const {default:live}=await import('../floor/lockworks-live.js')
const {editions}=await import('../floor/lockworks-art.js')
hooks.deregister()

const {stop}=feature
function setup(reduced=false,source){
  const scene=new Group(),cart=basket(),banks=[]
  if(source)scene.add(source)
  const shop={register(bank,stock,show){
    banks.push(bank)
    for(const p of stock)cart.stock(p.id,p,n=>show(p.id,n))
  }}
  const tick=live({scene,track(){},bus:{emit(){}},shop,reduced})
  const get=name=>scene.getObjectByName(name)
  const {slots}=banks[0]
  return {get,scene,tick,cart,banks,slots,games:slots.slice(kits.length)}
}
function aim(u,h,v,eye){
  const dx=lockBank.x-u-stop.x,dz=lockBank.z-v-stop.z
  return {...stop,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(h-eye,Math.hypot(dx,dz))}
}

test('the stepped back clears the three original cases and leaves every title selectable',()=>{
  const {extras,world}=buildFloor(),{scene,banks,slots}=setup()
  const wall=extras.find(b=>b.title==='Puzzle Palace'&&b.z===lockBank.z)
  const cards=wall.prims.filter(p=>p.img&&Math.abs(p.x)<1.36)
  const repeated=cards.filter(p=>p.source==='019-08')
  assert.equal(repeated.length,3)
  const bounds=new Box3().setFromObject(scene,true)
  assert(bounds.min.z>wall.z-1.65)
  // Check the back of every mesh against the nearest original print in
  // its column, including the two elevated shelf steps in the same mesh.
  const point=new Vector3()
  scene.traverse(m=>{
    if(!m.isMesh||m.isInstancedMesh)return
    const a=m.geometry.attributes.position
    for(let j=0;j<a.count;j++){
      point.fromBufferAttribute(a,j).applyMatrix4(m.matrixWorld)
      for(const p of repeated)if(Math.abs(wall.x-p.x-point.x)<p.w/2)
        assert(wall.z-point.z>p.z+p.d/2,m.name)
    }
  })
  for(const solid of world.solids)if(solid.maxY>stop.y&&solid.minY<stop.y+PLAYER.height)
    for(const {u} of slots)assert(lockBank.x-u<solid.minX-.71||lockBank.x-u>solid.maxX+.71||
      stop.z<solid.minZ-.71||stop.z>solid.maxZ+.71,solid.area)
  for(const eye of [PLAYER.eyeHeight,cartEye]){
    const origin=new Vector3(stop.x,stop.y+eye,stop.z)
    const exposed=cards.filter(p=>!repeated.slice(1).includes(p))
    assert.equal(new Set(exposed.map(p=>p.source)).size,6)
    for(const p of exposed){
      const h=p.y+p.h/2
      const player=aim(p.x+lockBank.x-wall.x,h,p.z,eye)
      assert.equal(inspectionTarget([wall],player,eye,false)?.p,p)
      assert.equal(shopTarget(banks,player,eye),undefined)
      const ray=new Vector3(wall.x-p.x,wall.y+h,wall.z-p.z).sub(origin)
      const limit=ray.length()
      const cast=new Raycaster(origin,ray.normalize(),0,limit)
      assert.equal(cast.intersectObject(scene,true).length,0,p.source)
    }
  }
})

test('the seven controls and prices resolve from both eye heights, on this floor only',()=>{
  const {banks,slots}=setup(),eye=PLAYER.eyeHeight
  assert.match(shopTarget(banks,stop,eye).label,/Turn left/)
  for(const slot of slots){
    for(const h of [slot.h,(deck-34)/1000]){
      const player=aim(slot.u,h,lockBank.front,eye)
      assert.equal(shopTarget(banks,player,eye)?.u,slot.u)
      const pitch=shelfPitch(banks,player,eye,cartEye)
      assert.equal(shopTarget(banks,{...player,pitch},cartEye)?.u,slot.u)
      assert.equal(shopTarget(banks,{...player,y:0},eye),undefined)
      assert.equal(shopTarget(banks,{...player,z:stop.z-2},eye),undefined)
    }
  }
})

test('five fronts follow four dielines in three two-high stock lanes',()=>{
  const {get}=setup()
  for(const [i,[key]] of editions.entries()){
    const path='../studies/claude/vendor-production/derivatives/flats/jobs/'+key+'/flat-dieline.json'
    const {units,params:{W,H,D}}=JSON.parse(readFileSync(new URL(path,import.meta.url)))
    const p=kits[i<2?0:i===2?1:2]
    assert.equal(units,'mm')
    for(let n=0;n<p.capacity;n++){
      const pack=get(p.id+' • '+(n+1))
      const b=new Box3().setFromBufferAttribute(pack.geometry.attributes.position)
      const size=b.getSize(new Vector3())
      assert(size.distanceTo(new Vector3(W,H,D))<.01)
      assert.equal(pack.position.y+b.min.y,n*H)
      assert.equal(pack.position.z+b.max.z,1637)
      assert.equal(pack.position.x,p.u*1000)
    }
  }
})

test('the shutter rolls off the workshop and reuses Mab in either loading order',()=>{
  for(const late of [true,false]){
    const source=new Mesh()
    source.name='mab_milktooth'
    const {get,scene,games:[shutter]}=setup(true,late?undefined:source)
    if(late)scene.add(source)
    const mab=get('Latch • Mab Milktooth')
    assert.equal(mab.geometry,source.geometry)
    assert.equal(mab.material,source.material)
    assert.equal(source.parent,scene)
    const panel=get('Latch • shutter'),m=new Matrix4()
    panel.getMatrixAt(0,m)
    assert.equal(m.elements[13],111.5)
    shutter.demo()
    for(let i=0;i<panel.count;i++){
      panel.getMatrixAt(i,m)
      assert(m.elements[13]>262&&m.elements[14]>1430)
    }
    assert.equal(get('Latch • slider').position.x,48)
    shutter.demo()
    assert.equal(get('Latch • slider').position.x,-48)
  }
})

test('the same prize moves from behind the amber lens to the open safe only on 13',()=>{
  const {get,scene,games:[,left,right],cart}=setup(true)
  const door=get('Sector • door'),prize=get('Sector • prize'),lens=get('Sector • amber glass')
  function glimpse(){
    scene.updateMatrixWorld(true)
    const ray=new Raycaster(lens.getWorldPosition(new Vector3()),new Vector3(0,0,1),.01,.15)
    return ray.intersectObject(prize).length>0
  }
  assert(glimpse())
  for(let i=0;i<4;i++)right.demo()
  assert.match(left.label,/01/)
  right.demo()
  right.demo()
  assert.match(right.label,/03/)
  assert.equal(Math.abs(door.rotation.x),0)
  left.demo()
  assert.match(left.label,/unlocked/)
  assert(door.rotation.x<-.7)
  assert(!glimpse())
  assert.equal(prize.position.y,0)
  right.demo()
  assert.equal(Math.abs(door.rotation.x),0)
  assert(glimpse())
  assert.equal(cart.size,0)
})

test('the shutter, vault and two-sided drum reverse independently without entering the aisle',()=>{
  const {get,scene,tick,games:[house,left,right,gate]}=setup()
  const drum=get('Renewal • drum'),collar=get('Renewal • collar')
  const door=get('Sector • door')
  scene.updateMatrixWorld(true)
  const initial=collar.matrixWorld.clone()
  house.demo()
  left.demo()
  right.demo()
  right.demo()
  gate.demo()
  for(let i=0;i<=90;i++){
    if(i===10||i===16)house.demo()
    if(i===18||i===24)gate.demo()
    tick(i/30)
    scene.updateMatrixWorld(true)
    assert(collar.matrixWorld.equals(initial))
    for(const [mesh,u] of [[door,rooms.sector],[drum,rooms.renewal]]){
      const b=new Box3().setFromObject(mesh,true),x=lockBank.x-u/1000
      assert(b.min.z>lockBank.z-1.65&&b.max.z<lockBank.z-1.38,mesh.name)
      assert(b.min.x>x-.125&&b.max.x<x+.125)
    }
  }
  assert.equal(drum.rotation.y,Math.PI)
  assert.equal(get('Latch • slider').position.x,48)
  assert.equal(door.rotation.x,-.73)
  gate.demo()
  tick(5)
  assert.equal(drum.rotation.y,0)
  assert.equal(door.rotation.x,-.73)
})

test('one box disappears per sale, undo restores it and checkout leaves the samples operating',()=>{
  const {cart,get,games}=setup(true)
  function layers(p,n){
    assert.equal(cart.available(p.id),n)
    for(let i=0;i<p.capacity;i++)assert.equal(get(p.id+' • '+(i+1)).visible,i<n)
  }
  for(const p of kits){
    layers(p,2)
    assert(cart.take(p.id))
    layers(p,1)
    assert(cart.take(p.id))
    layers(p,0)
    assert.equal(cart.take(p.id),false)
    assert.equal(cart.undo().id,p.id)
    layers(p,1)
    assert(cart.take(p.id))
  }
  const bill=cart.pay()
  assert.equal(bill.total,164)
  assert.equal(bill.count,6)
  assert.equal(bill.lines.length,3)
  games[3].demo()
  assert.equal(get('Renewal • drum').rotation.y,Math.PI)
  for(const p of kits)layers(p,0)
  cart.restock()
  for(const p of kits)layers(p,2)
})
