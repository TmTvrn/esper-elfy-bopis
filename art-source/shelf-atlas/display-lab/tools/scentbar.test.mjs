import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {GLTFLoader} from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {buildFloor} from '../floor/plan.js'
import {guideAim} from '../floor/product-guide.js'
import feature,{counter,scents,top} from '../floor/scentbar-feature.js'
import {basket,shelfPitch,shopTarget} from '../floor/shop.js'
import {cartEye} from '../floor/shot-framing.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Matrix4,Raycaster,Triangle,Vector3}=await import('three')
const {default:live}=await import('../floor/scentbar-live.js')
const {editions}=await import('../floor/scentbar-art.js')
hooks.deregister()

const {stop}=feature
function setup(reduced=false){
  const scene=new Group(),cart=basket(),sounds=[]
  let bank
  const shop={register(b,items,show,place){
    assert.equal(place,stop)
    bank=b
    for(const p of items)cart.stock(p.id,p,n=>show(p.id,n))
  }}
  const tick=live({scene,track(){},bus:{emit:(...a)=>sounds.push(a)},shop,reduced})
  const stage=scene.getObjectByName(stop.name)
  stage.updateMatrixWorld(true)
  const local=stage.matrixWorld.clone().invert()
  stage.position.set(0,0,0)
  stage.rotation.y=0
  stage.scale.setScalar(1)
  const get=name=>stage.getObjectByName(name)
  return {get,stage,local,cart,sounds,bank,tick,controls:bank.slots.filter(p=>p.demo)}
}

test('the bar uses four release prints, one material for bottles and cases, and six stocked gifts',()=>{
  const {stage}=setup()
  for(const [job,kind,crop] of editions){
    const file='../studies/claude/vendor-production/derivatives/game/faces/'+job+'/'+kind+'.json'
    const {status,outputs,job_id}=JSON.parse(readFileSync(new URL(file,import.meta.url)))
    assert.equal(status,'ready')
    assert(scents.some(p=>p.job===job_id))
    assert.deepEqual(outputs.find(p=>p.file===kind+'-512.webp').content_px,crop)
  }
  let calls=0,triangles=0
  stage.traverse(m=>{
    if(!m.isMesh)return
    calls++
    const {index,attributes:a}=m.geometry
    triangles+=(index?.count??a.position.count)/3*(m.count??1)
    if(m.name==='Aqua mist')return
    assert.equal(m.material,stage.children[0].material)
    assert.equal(a.uv.count,a.position.count)
    assert.equal(a.glaze.count,a.position.count)
  })
  assert(calls<=18&&triangles<27000)
})

test('every price and control is reachable from the guide at both eye heights',()=>{
  const {world}=buildFloor(),{bank}=setup(),eye=PLAYER.eyeHeight
  assert.equal(bank.slots.length,6)
  assert.match(shopTarget([bank],stop,eye).label,/Turn the Drainlight/)
  for(const slot of bank.slots){
    const [x,y,z]=counter(slot.u,0,2.536)
    for(const s of world.solids)if(s.maxY>y&&s.minY<y+PLAYER.height)
      assert(Math.hypot(Math.max(0,s.minX-x,x-s.maxX),Math.max(0,s.minZ-z,z-s.maxZ))>.72,s.area)
    for(const h of [slot.h,top+.039]){
      const pose={...stop,...guideAim({bank,slot:{...slot,h},stop},eye)}
      assert.equal(shopTarget([bank],pose,eye)?.u,slot.u)
      const pitch=shelfPitch([bank],pose,eye,cartEye)
      assert.equal(shopTarget([bank],{...pose,pitch},cartEye)?.u,slot.u)
      assert.equal(shopTarget([bank],{...pose,y:0},eye),undefined)
    }
  }
})

test('the real compact clears the deck, raised wave guides and overhead signs',async()=>{
  const {get,local,stage,tick,controls}=setup()
  const p=buildFloor().poses.find(v=>v.name==='compact')
  const data=readFileSync(new URL('../scenery/compact.glb',import.meta.url))
  const loader=new GLTFLoader().register(()=>({name:'geometryOnly',loadTexture:async()=>null}))
  const {scene}=await loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'')
  const bounds=new Box3().setFromObject(scene)
  const factor=p.size/Math.max(...bounds.getSize(new Vector3()).toArray())
  scene.scale.setScalar(factor)
  scene.position.set(p.x,p.y-bounds.min.y*factor,p.z)
  scene.rotation.y=p.ry
  scene.applyMatrix4(local)
  scene.updateMatrixWorld(true)
  const zones=[
    new Box3(new Vector3(-1087,0,580),new Vector3(1087,430,985)),
    new Box3(new Vector3(-950,430,790),new Vector3(-710,560,810)),
    new Box3(new Vector3(-1087,430,860),new Vector3(1087,780,985))
  ]
  const triangle=new Triangle()
  scene.traverse(({geometry,matrixWorld})=>{
    if(!geometry)return
    const {index,attributes:{position}}=geometry
    const vertex=(v,i)=>v.fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(matrixWorld)
    for(let i=0;i<(index?.count??position.count);i+=3){
      vertex(triangle.a,i)
      vertex(triangle.b,i+1)
      vertex(triangle.c,i+2)
      for(const zone of zones)assert(!zone.intersectsTriangle(triangle))
    }
  })
  // The celestial inlay sits against the pink back, above the brass
  // frames. No facet pierces the shell to reach the original mirror.
  const cameo=get('Moon and pendant')
  stage.updateMatrixWorld(true)
  const b=new Box3().setFromObject(cameo,true)
  assert(b.min.y>800&&b.max.y<1560&&b.max.z<1060)
  const ray=new Raycaster(new Vector3(),new Vector3(0,0,-1))
  let raised=0
  for(let y=890;y<1540;y+=83)for(let x=-530;x<540;x+=81){
    ray.ray.origin.set(x,y,1200)
    const face=ray.intersectObject(cameo)[0]
    if(!face)continue
    const base=ray.intersectObject(scene)[0]
    assert(base&&base.distance-face.distance<68&&face.distance<base.distance)
    ray.ray.origin.set(x,y,500)
    ray.ray.direction.z=1
    const mirror=ray.intersectObject(scene)[0]
    assert(mirror&&mirror.point.z+20<face.point.z)
    ray.ray.direction.z=-1
    raised++
  }
  assert(raised>40)
  for(const c of controls)c.demo()
  const v=new Vector3(),at=new Matrix4()
  for(let j=0;j<=15;j++){
    tick(j/10)
    stage.updateMatrixWorld(true)
    stage.traverseVisible(m=>{
      if(!m.isMesh||m===cameo)return
      for(let n=0;n<(m.count??1);n++){
        if(m.isInstancedMesh){
          m.getMatrixAt(n,at)
          at.premultiply(m.matrixWorld)
        }else at.copy(m.matrixWorld)
        const a=m.geometry.attributes.position
        for(let i=0;i<a.count;i++){
          v.fromBufferAttribute(a,i).applyMatrix4(at)
          assert(zones.some(zone=>zone.containsPoint(v)),m.name)
        }
      }
    })
  }
})

test('caps lift clear of the heads, the valve unlocks first and the tray tilts inside its sleeve',()=>{
  const {get,controls,tick,sounds,stage}=setup()
  const a=get('Aqua cap'),b=get('Blush cap'),lid=get('Flocked lid'),tray=get('Heart pull')
  const vials=get('Blush, crimson and violet'),spark=get('Aqua mist'),pump=get('Silver pump')
  for(const c of controls)c.demo()
  tick(.28)
  assert(lid.rotation.x<0&&tray.position.z>-46)
  assert.equal(vials.rotation.x,-Math.PI/2)
  assert.equal(a.position.x,-83)
  assert(get('Orange release').rotation.z<0)
  assert.equal(pump.position.y,288)
  for(const c of controls)c.demo()
  assert.equal(sounds.length,3)
  for(let i=9;i<=45;i++){
    tick(i/30)
    stage.updateMatrixWorld(true)
    const v=new Box3().setFromObject(vials,true)
    assert(v.min.z>800+tray.position.z-105&&v.max.z<800+tray.position.z+95.5)
    assert(v.min.y>=82+24-.001)
    assert(new Box3().setFromObject(lid,true).max.y<411)
    if(a.position.x>-83)assert(a.position.y>245)
    if(i===18)assert(spark.visible&&pump.position.y<288)
  }
  assert.equal(b.position.x-a.position.x,80)
  assert.equal(vials.position.z,105)
  assert(!spark.visible)
  assert.match(controls[2].label,/Close/)
  for(const c of controls)c.demo()
  tick(2.2)
  assert(!spark.visible)
  tick(3)
  assert.equal(a.position.y,203)
  assert.equal(b.position.x,83)
  assert.equal(tray.position.z,-46)
  assert.equal(vials.rotation.x,-Math.PI/2)
  assert.match(controls[2].label,/Pull/)
})

test('stock empties from the front, undo restores a kit and sold-out samples work with reduced motion',()=>{
  const {cart,get,controls,tick}=setup(true)
  const at=new Matrix4()
  for(const p of scents){
    const shelf=get(p.name)
    assert.equal(shelf.count,2)
    shelf.getMatrixAt(1,at)
    const front=at.elements[14]
    shelf.getMatrixAt(0,at)
    assert(front-at.elements[14]>new Box3().setFromBufferAttribute(shelf.geometry.attributes.position).getSize(new Vector3()).z)
    assert(cart.take(p.id))
    assert.equal(shelf.count,1)
    assert(cart.take(p.id))
    assert.equal(shelf.count,0)
    assert.equal(cart.take(p.id),false)
    assert.equal(cart.undo().id,p.id)
    assert.equal(shelf.count,1)
    assert(cart.take(p.id))
  }
  const bill=cart.pay()
  assert.equal(bill.total,114)
  assert.equal(bill.count,6)
  assert.equal(bill.lines.length,3)
  for(const c of controls)c.demo()
  tick(30)
  assert.equal(get('Blush cap').position.x,40)
  assert(get('Aqua mist').visible)
  assert.equal(get('Heart pull').position.z,48)
  controls[1].demo()
  assert(!get('Aqua mist').visible)
  for(const p of scents)assert.equal(get(p.name).count,0)
  cart.restock()
  for(const p of scents)assert.equal(get(p.name).count,2)
})
