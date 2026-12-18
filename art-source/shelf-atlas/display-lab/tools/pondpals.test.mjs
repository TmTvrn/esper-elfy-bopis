import {test} from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {tour} from '../floor/tour.js'
import {basket,shopTarget,shelfPitch} from '../floor/shop.js'
import {cartEye} from '../floor/shot-framing.js'
import pond,{pondBank,pondEditions,pondTrays} from '../floor/pondpals-feature.js'
import {tideBank,raceDemo} from '../floor/tide-feature.js'
import {bottleBank,catcher} from '../floor/sipzip-feature.js'
import {vendorSculpts2} from '../floor/cabinet-casts.js'
import {batchMesh} from './batch-mesh.mjs'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Group,Box3,BufferGeometry,Float32BufferAttribute,InstancedMesh,Vector3,Matrix4}=await import('three')
const {default:exhibit}=await import('../floor/pondpals-live.js')
const {castGeometry}=await import('../floor/drippet.js')
const {createAim}=await import('../floor/figure-aim.js')
hooks.deregister()

const read=file=>readFileSync(new URL(file,import.meta.url))
function setup(){
  const banks=[{...tideBank,slots:[...tideBank.slots,raceDemo]},{...bottleBank,slots:[...bottleBank.slots,catcher]}]
  const cart=basket(),scene=new Group(),shop={register(bank,items,update){
    banks.push(bank)
    for(const p of items)cart.stock(p.id,p,n=>update(p.id,n))
  }}
  exhibit({scene,shop,track(){}})
  return {banks,cart,scene}
}

test('two square Gallery portraits and a distinct boss token share one run of six trays',()=>{
  const {scene}=setup()
  const bounds=new Box3().setFromObject(scene)
  assert.ok(bounds.min.y>1.015&&bounds.max.y<1.674)
  for(const p of pondEditions){
    const cards=scene.getObjectByName(p.name+' • Gallery card')
    if(!p.portrait){
      assert.equal(cards,undefined)
      assert.equal(p.model,'drowned_bather_3d')
      continue
    }
    assert.equal(cards.count,p.capacity)
    const {width,height}=cards.geometry.parameters
    assert.equal(width,height)
    assert.equal(read('../casting/refs/'+p.model+'.jpg').readUInt16BE(0),0xffd8)
  }
  assert.equal(pondTrays.length,6)
})

test('each strip draws from its own shared stock, restores lamps on undo and survives changes in eye height',()=>{
  const {banks,cart,scene}=setup()
  for(const {id,u,h} of pondBank.slots){
    const {stop}=pond,dx=pondBank.x-pondBank.front-stop.x,dz=pondBank.z+u-stop.z
    const p={...stop,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(h-PLAYER.eyeHeight,Math.hypot(dx,dz))}
    const hit=shopTarget(banks,p,PLAYER.eyeHeight)
    assert.equal(hit?.id,id)
    assert.equal(hit.u,u)
    const pitch=shelfPitch(banks,p,PLAYER.eyeHeight,cartEye)
    assert.equal(shopTarget(banks,{...p,pitch},cartEye)?.id,id)
    assert.ok(cart.take(id))
    const name=pondTrays.find(t=>t.id===id).name
    const lamps=scene.getObjectByName(name+' • Drops')
    assert.equal(lamps.count,cart.available(id)*pondTrays.filter(t=>t.id===id).length)
  }
  for(const {id} of pondEditions)assert.ok(!cart.take(id))
  const last=cart.undo()
  assert.equal(last.model,'drowned_bather_3d')
  assert.equal(scene.getObjectByName(last.name+' • Drops').count,1)
  cart.take(last.id)
  const ticket=cart.pay()
  assert.equal(ticket.total,96)
  assert.equal(ticket.lines.length,3)
  cart.restock()
  for(const p of pondEditions)assert.equal(cart.available(p.id),p.capacity)
})

test('all six sample casts can still be picked up over the ticket strip, on foot and with a cart',async()=>{
  const {banks}=setup()
  const plan=buildFloor(),packs=new Map()
  for(const file of ['collectibles','station']){
    const bytes=read('../scenery/'+file+'.glb')
    const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
    for(const m of scene.children)if(m.userData.model&&!m.userData.glass)packs.set(m.userData.model,m)
  }
  const harp='drip_harpist'
  const {pos,indices}=batchMesh(read('../studies/neon/'+vendorSculpts2[harp]),harp)
  const harpStudy=new BufferGeometry().setIndex(indices)
  harpStudy.setAttribute('position',new Float32BufferAttribute(pos.flat(),3))
  for(const slot of pondTrays){
    const item=plan.accents.find(a=>a.model===slot.model&&Math.abs(a.z-pondBank.z-slot.u)<1e-6&&a.size===.416)
    assert.ok(item,slot.name)
    const original=packs.get(slot.model)
    const both=new Set([castGeometry(original,true),slot.model===harp?harpStudy:castGeometry(original)])
    for(const geometry of both){
      const aim=createAim(plan.extras)
      const mesh=new InstancedMesh(geometry,undefined,1)
      const transform=new Matrix4().makeRotationY(item.ry)
      transform.scale(new Vector3().setScalar(item.size)).setPosition(item.x,item.y,item.z)
      mesh.setMatrixAt(0,transform)
      aim.register(mesh,item.model,[item])
      for(const eye of [cartEye,PLAYER.eyeHeight]){
        const customer={...tour.find(s=>s.key==='splash'),...pond.stop,name:'Splashworks'}
        const angle=aim.focus(customer,item.model,eye)
        assert.ok(angle,slot.name)
        const view={...customer,...angle}
        assert.equal(aim.hit(view,eye).model,item.model)
        assert.equal(shopTarget(banks,view,eye),undefined,slot.name)
      }
    }
  }
})
