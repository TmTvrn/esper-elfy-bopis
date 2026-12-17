import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import feature,{bench,bottles} from '../floor/atomizers-feature.js'
import {buildFloor} from '../floor/plan.js'
import {guideAim} from '../floor/product-guide.js'
import {basket,shelfPitch,shopTarget} from '../floor/shop.js'
import {cartEye} from '../floor/shot-framing.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Matrix4,Raycaster,Vector3}=await import('three')
const {default:live}=await import('../floor/atomizers-live.js')
const {editions}=await import('../floor/atomizers-art.js')
hooks.deregister()

const {stop}=feature
function setup(reduced=false){
  const scene=new Group(),cart=basket(),sounds=[]
  let bank
  const shop={register(b,items,show,place){
    bank=b
    assert.equal(place,stop)
    for(const p of items)cart.stock(p.id,p,n=>show(p.id,n))
  }}
  const tick=live({scene,track(){},bus:{emit:(...a)=>sounds.push(a)},shop,reduced})
  const stage=scene.getObjectByName(stop.name)
  stage.position.set(0,0,0)
  stage.rotation.y=0
  stage.scale.setScalar(1)
  const get=name=>stage.getObjectByName(name)
  return {get,stage,cart,sounds,bank,tick,controls:bank.slots.filter(p=>p.demo)}
}

test('the 06 end keeps seven original print IDs, the department board and cart clearance',()=>{
  const {world,extras}=buildFloor(),{bank}=setup()
  const shelf=extras.find(p=>p.title==='Fashion Dolls')
  const face=shelf.prims.filter(p=>p.x>3.01)
  const old=face.filter(p=>p.source)
  assert.deepEqual(old.map(p=>p.source),['010-03','010-04','010-05','010-06','010-07','010-08','010-09'])
  assert(old.every(p=>p.y+p.h<.944&&p.x+p.d/2<3.35))
  assert(face.some(p=>p.text==='06'&&p.y>=1.782))
  assert(face.some(p=>p.text==='FASHION DOLLS'&&p.y>=1.782))
  const deck=face.find(p=>p.y===.944)
  assert.equal(deck.y+deck.h,1)
  assert.equal(shelf.x+deck.z,bank.x)
  assert(Math.abs(shelf.z-deck.x+deck.d/2-bank.z)<.001)
  for(const slot of bank.slots){
    const [x,y,z]=bench(slot.u,0,1.914)
    for(const s of world.solids)if(s.minY<y+PLAYER.height&&s.maxY>y)
      assert(Math.hypot(Math.max(0,s.minX-x,x-s.maxX),Math.max(0,s.minZ-z,z-s.maxZ))>.72,s.area)
  }
})

test('four gold controls and four prices can be aimed from either height',()=>{
  const {bank}=setup(),eye=PLAYER.eyeHeight
  assert.equal(bank.slots.length,8)
  assert.match(shopTarget([bank],stop,eye).label,/six cells/)
  for(const slot of bank.slots)for(const h of [slot.h,1.038]){
    const pose={...stop,...guideAim({bank,slot:{...slot,h},stop},eye)}
    assert.equal(shopTarget([bank],pose,eye)?.u,slot.u)
    const pitch=shelfPitch([bank],pose,eye,cartEye)
    assert.equal(shopTarget([bank],{...pose,pitch},cartEye)?.u,slot.u)
    assert.equal(shopTarget([bank],{...pose,y:0},eye),undefined)
  }
})

test('campaigns and matching bottle labels share a single sheet with the unlettered portrait',()=>{
  const {stage,controls}=setup(true)
  assert.equal(editions.length,9)
  assert.deepEqual(editions[8],['retail__sunpogo-portrait','face-2',[0,6,512,499]])
  for(const [i,[job,kind,crop]] of editions.entries()){
    const path='../studies/claude/vendor-production/derivatives/game/faces/'+job+'/'+kind+'.json'
    const {status,job_id,outputs}=JSON.parse(readFileSync(new URL(path,import.meta.url)))
    assert.equal(status,'ready')
    assert.equal(job_id,i===8?'retail/sunpogo-portrait':bottles[Math.floor(i/2)].job)
    assert.deepEqual(outputs.find(p=>p.file===kind+'-512.webp').content_px,crop)
  }
  for(const c of controls)c.demo()
  let calls=0,triangles=0
  stage.traverse(m=>{
    if(!m.isMesh)return
    calls++
    triangles+=m.geometry.index.count/3*(m.count??1)
    if(m.name==='Six cells')return
    assert.equal(m.material,stage.children[0].material)
    const {position,uv,glaze}=m.geometry.attributes
    assert.equal(uv.count,position.count)
    assert.equal(glaze.count,position.count)
  })
  assert(calls<=17&&triangles<17000)
})

test('the portrait stays on the blank 06 return and leaves the department number clear',()=>{
  const {get}=setup()
  const {position}=get('Pocket campaigns').geometry.attributes
  let points=0
  for(let i=0;i<position.count;i++){
    const x=position.getX(i)
    if(x<1010)continue
    points++
    assert(x>1010&&x<=2020)
    assert(position.getZ(i)<=0&&position.getZ(i)>=-100)
    assert(position.getY(i)>-200&&position.getY(i)<1280)
  }
  assert(points>100)
})

test('press, tip, twist and reveal reverse inside the existing 27 cm shelf',()=>{
  const {controls,get,sounds,tick,stage}=setup()
  const dial=get('Pressure dial'),stem=get('Green leaf'),glass=get('Plum glass')
  const cells=get('Six cells'),button=get('Pocket pump'),ring=get('Triangular collar')
  const left=get('Left arch'),right=get('Right arch')
  const opened=()=>[stem.position.y,dial.rotation.z,glass.rotation.z,cells.count,
    button.position.y,ring.rotation.y,left.rotation.y,right.rotation.y]
  const closed=opened()
  assert.equal(cells.count,0)
  for(const c of controls)c.demo()
  tick(.19)
  for(const c of controls)c.demo()
  assert.equal(sounds.length,4)
  assert(stem.position.y<237&&glass.rotation.z<0&&left.rotation.y<0)
  assert.equal(button.position.y,223)
  const bays=['Bite gauge','Charging axle','Pocket lock','Arch cabinet']
  const seen=new Set()
  for(let j=6;j<=63;j++){
    tick(j/30)
    if(j===31){
      assert.equal(cells.count,6)
      assert.equal(button.position.y,285)
      assert.equal(Math.abs(ring.rotation.y),0)
      assert(Math.abs(left.rotation.y)>1.8&&right.rotation.y>1.8)
      assert.match(controls[0].label,/Release/)
      for(const c of controls)c.demo()
    }
    seen.add(cells.count)
    stage.updateMatrixWorld(true)
    for(const [i,key] of bays.entries()){
      const b=new Box3().setFromObject(get(key),true),x=bottles[i].center-85
      assert(b.min.x>x-154&&b.max.x<x+154,key)
      assert(b.min.y>=79&&b.max.y<407,key)
      assert(b.min.z>49&&b.max.z<266,key)
    }
    assert(new Box3().setFromObject(glass,true).min.y>79+28)
    if(button.position.y>223)assert.equal(Math.abs(ring.rotation.y),0)
  }
  assert.equal(seen.size,7)
  assert.deepEqual(opened(),closed)
})

test('the three holes really open over the enamel, and the arch doors reveal the bottle',()=>{
  const {get,stage,controls:[,,lock,arch]}=setup(true)
  const ring=get('Triangular collar'),bottle=get('Amber bottle')
  const doors=[get('Left arch'),get('Right arch')]
  const tap=new Raycaster(new Vector3(648,253,270),new Vector3(0,0,-1))
  for(const opened of [false,true,false]){
    stage.updateMatrixWorld(true)
    assert.equal(tap.intersectObjects([...doors,bottle])[0].object===bottle,opened)
    for(const k of [-1,0,1]){
      const a=k*Math.PI/4+.02,d=new Vector3(Math.sin(a),0,Math.cos(a))
      const ray=new Raycaster(ring.getWorldPosition(new Vector3()).addScaledVector(d,100),d.negate(),0,48)
      assert.equal(ray.intersectObject(ring).length===0,opened)
      assert(ray.intersectObject(get('Silver pocket')).length>0)
    }
    lock.demo()
    arch.demo()
  }
})

test('all eight bottles can be taken, replaced, sold and restocked independently of the testers',()=>{
  const {cart,get,controls}=setup(true)
  const at=new Matrix4()
  for(const p of bottles){
    const shelf=get(p.name)
    const bounds=new Box3().setFromBufferAttribute(shelf.geometry.attributes.position)
    assert.equal(shelf.count,2)
    shelf.getMatrixAt(1,at)
    const front=at.elements[14]
    assert(front+bounds.max.z<265)
    shelf.getMatrixAt(0,at)
    assert(at.elements[14]+bounds.min.z>49)
    assert(front+bounds.min.z>at.elements[14]+bounds.max.z)
    assert(bounds.min.x>-73.5&&bounds.max.x<73.5)
    assert(cart.take(p.id))
    assert.equal(shelf.count,1)
    assert(cart.take(p.id))
    assert.equal(shelf.count,0)
    assert.equal(cart.take(p.id),false)
    assert.equal(cart.undo().id,p.id)
    assert.equal(shelf.count,1)
    assert(cart.take(p.id))
  }
  const {count,total,lines}=cart.pay()
  assert.deepEqual([count,total,lines.length],[8,142,4])
  for(const c of controls)c.demo()
  assert.equal(get('Six cells').count,6)
  for(const p of bottles)assert.equal(get(p.name).count,0)
  cart.restock()
  for(const p of bottles)assert.equal(get(p.name).count,2)
})
