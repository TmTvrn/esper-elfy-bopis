import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {cartEye} from '../floor/shot-framing.js'
import {shopTarget,shelfPitch,basket} from '../floor/shop.js'
import {guideIndex,guideAim} from '../floor/product-guide.js'
import workshop from '../floor/workshop-feature.js'
import {portal,recesses} from '../floor/workshop-passage-site.js'
import {castContacts} from './cast-contacts.mjs'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,BoxGeometry,Group,Matrix4,Mesh,Raycaster,Vector3}=await import('three')
const {nooks}=await import('../floor/workshop-nook.js')
const {passage}=await import('../floor/workshop-passage.js')
const {makeRiftwick}=await import('../floor/riftwick.js')
hooks.deregister()

function build(options={},maker){
  const scene=new Group(),banks=[],stops=new Map(),sounds=[],poses=[],cart=basket()
  const shop={register(bank,stock,show,stop){
    assert.deepEqual(stock,[])
    assert.equal(stop,workshop.stop)
    banks.push(bank)
    stops.set(bank,stop)
  }}
  // Check the full allowable envelope, even where the final sculpture
  // has empty space between the key, fingers and tines of the crown.
  const geometry=new BoxGeometry(1,.98,.52).translate(0,.49,0)
  const mini=maker?.()??{root:new Mesh(geometry),pose:p=>poses.push(p)}
  const bus={emit:(event,notes)=>{assert.equal(event,'sound');sounds.push(notes)}}
  const tick=nooks({scene,shop,bus,track(){},...options},()=>mini)
  const keys=Object.keys(recesses)
  const [west,east]=keys.map(k=>scene.getObjectByName('Workshop • '+k))
  const [peek,latch]=banks.map(b=>b.slots[0])
  const groups=guideIndex({banks,stops,catalog:new Map(),cart}).groups
  return {banks,tick,cart,west,east,peek,latch,groups,sounds,poses,mini:mini.root}
}

test('two free guide entries work from the entrance and at both showcases',()=>{
  const {groups,banks,cart,peek,latch,sounds}=build({reduced:true})
  assert.equal(groups.length,1)
  const rows=groups[0].rows
  assert.equal(rows.length,2)
  assert.ok(rows.every(r=>r.demo&&!r.id))
  assert.match(peek.label,/Load the mine cart/)
  assert.match(latch.label,/Open the Latch/)
  assert.deepEqual(sounds,[])
  for(const row of rows){
    const {slot,bank}=row
    for(const stop of [workshop.stop,{x:portal.x,y:0,z:bank.z}]){
      for(const eye of [cartEye,PLAYER.eyeHeight]){
        const player={...stop,...guideAim({...row,stop},eye)}
        assert.equal(shopTarget(banks,player,eye)?.demo,slot.demo)
        const other=eye===cartEye?PLAYER.eyeHeight:cartEye
        player.pitch=shelfPitch(banks,player,eye,other)
        assert.equal(shopTarget(banks,player,other)?.demo,slot.demo)
        assert.equal(shopTarget(banks,{...player,yaw:player.yaw+Math.PI},other),undefined)
      }
    }
  }
  for(const eye of [cartEye,PLAYER.eyeHeight])
    assert.equal(shopTarget(banks,workshop.stop,eye),undefined,'clear view of the hero')
  for(const slot of [peek,latch])slot.demo()
  assert.match(peek.label,/Hoist/)
  assert.match(latch.label,/Close/)
  assert.equal(sounds.length,2)
  assert.deepEqual(cart.ticket(),{lines:[],count:0,total:0})
})

function cast(root){
  const pos=[],indices=[]
  root.updateMatrixWorld(true)
  root.traverse(mesh=>{
    if(!mesh.isMesh)return
    for(let i=0;i<(mesh.count??1);i++){
      const mat=new Matrix4()
      if(mesh.isInstancedMesh)mesh.getMatrixAt(i,mat)
      mat.premultiply(mesh.matrixWorld)
      const {index,attributes:{position}}=mesh.geometry,base=pos.length
      for(let j=0;j<position.count;j++)
        pos.push(new Vector3().fromBufferAttribute(position,j).applyMatrix4(mat).toArray())
      for(const k of index.array)indices.push(base+k)
    }
  })
  return {pos,indices}
}

test('every part touches the assembly at rest, during handoff and after loading',()=>{
  const {west,east,tick,peek,latch}=build()
  peek.demo()
  latch.demo()
  for(const time of [0,1.15,2.31]){
    tick(time)
    for(const root of [west,east]){
      const model=cast(root),{groups,crossings}=castContacts(model)
      assert.equal(groups.length,1,root.name+' separated at '+time)
      assert.deepEqual(crossings,[])
      assert.ok(model.indices.length/3<9500)
    }
  }
})

test('the returning crane, shutter, wings and toy stay within the two apertures',()=>{
  const tracked=new Map()
  const {west,east,tick,peek,latch,poses}=build({track(root,range,margin){
    tracked.set(root,new Box3().setFromObject(root).expandByScalar(margin))
  }})
  assert.equal(poses.at(-1).blink,1)
  peek.demo()
  latch.demo()
  for(let j=0;j<=120;j++){
    tick(.02*j)
    for(const [root,{x,y,z,w,h,d}] of [[west,recesses.peek],[east,recesses.latch]]){
      root.traverse(m=>{if(m.isInstancedMesh)m.computeBoundingBox()})
      const volume=new Box3().setFromCenterAndSize(new Vector3(x,y+h/2,z),new Vector3(d,h,w))
      const box=new Box3().setFromObject(root,true)
      assert.ok(volume.expandByScalar(.00001).containsBox(box),root.name+' outside at '+j)
      assert.ok(tracked.get(root).containsBox(box),'outside renderer bounds at '+j)
      assert.ok(Math.abs(box.min.y-y)<1e-6)
    }
  }
  assert.equal(poses.at(-1).blink,0)
  assert.equal(poses.at(-1).wind,0)
  assert.equal(poses.at(-1).turn,1)
})

test('the guide points to the actual hopper and shutter through the slate reveals',()=>{
  const {west,mini,groups,peek,latch}=build({reduced:true},makeRiftwick)
  const scene=west.parent
  passage({scene,track(){}})
  for(const opened of [false,true]){
    if(opened){peek.demo();latch.demo()}
    scene.updateMatrixWorld(true)
    for(const {bank,slot,stop} of groups[0].rows){
      const target=new Vector3(bank.x,slot.h,bank.z)
      for(const eye of [cartEye,PLAYER.eyeHeight]){
        const origin=new Vector3(stop.x,eye,stop.z)
        const ray=new Raycaster(origin,target.clone().sub(origin).normalize())
        const [hit]=ray.intersectObject(scene)
        if(slot===peek)assert.equal(hit.object.name,'Mine cart • brass hopper')
        else if(opened)assert.ok(mini.getObjectById(hit.object.id),hit.object.name)
        else assert.equal(hit.object.name,'Latch workshop • red roller')
      }
    }
  }
})

test('both gems, the thumb tab and either opened leaf are reachable from the centreline',()=>{
  const {banks,peek,latch}=build()
  for(const [slot,{x,y,z,side},targets] of [
    [peek,recesses.peek,[[-271,130,112],[-190,266,66],[249,387,65]]],
    [latch,recesses.latch,[[0,43,191],[0,420,133],[0,330,68],[-495,422,-17],[498,422,-18]]]
  ])for(const [u,v,w] of targets)for(const eye of [cartEye,PLAYER.eyeHeight]){
    const dx=portal.x-x-side*w*.001,dz=side*u*.001
    const player={x:portal.x,y:0,z,yaw:Math.atan2(dx,dz),
      pitch:Math.atan2(y+v*.001-eye,Math.hypot(dx,dz))}
    assert.equal(shopTarget(banks,player,eye)?.demo,slot.demo)
  }
})

test('the cart only takes the geode after the collar is released, even on reversal',()=>{
  const {west,east,peek,latch,tick,poses}=build()
  const cart=west.getObjectByName('Mine cart • brass hopper')
  const gem=west.getObjectByName('Mine cart • violet key geode')
  const head=west.getObjectByName('Gem hoist • head')
  const coil=east.getObjectByName('Latch workshop • return spring')
  const roller=east.getObjectByName('Latch workshop • red roller')
  const m=new Matrix4()
  const check=(x,y,angle)=>{
    assert.ok(Math.abs(cart.position.x-x)<1e-5)
    assert.ok(Math.abs(gem.position.y-y)<1e-5)
    assert.ok(Math.abs(gem.rotation.y-angle)<1e-5)
  }
  check(-271,387,Math.PI)
  tick(43)
  peek.demo()
  latch.demo()
  tick(44.15)
  check(249,266,Math.PI)
  assert.equal(head.position.y,gem.position.y)
  assert.equal(gem.position.x,cart.position.x)
  roller.getMatrixAt(13,m)
  assert.ok(Math.abs(m.elements[5])<1e-6,'rear slat is horizontal under the roof')
  assert.ok(m.elements[14]<-145)
  assert.ok(coil.scale.x<.5)
  const pose=poses.at(-1)
  peek.demo()
  latch.demo()
  tick(44.15)
  assert.deepEqual(poses.at(-1),pose)
  check(249,266,Math.PI)
  tick(46)
  check(-271,387,Math.PI)
  assert.equal(coil.scale.x,1)
  roller.getMatrixAt(13,m)
  assert.equal(m.elements[5],1)
  peek.demo()
  tick(49)
  check(-190,266,0)
  assert.equal(gem.position.x,cart.position.x)
  assert.equal(head.position.y,387)
})

test('a fixed preview and reduced motion use mechanical end positions without autonomous play',()=>{
  for(const fixed of [true,false]){
    const {west,east,peek,latch,tick,sounds}=build({cameras:{fixed},reduced:true})
    const tab=east.getObjectByName('Latch workshop • finger tab')
    const cart=west.getObjectByName('Mine cart • brass hopper')
    tick(350)
    assert.deepEqual(sounds,[])
    assert.equal(tab.position.x,fixed?4:-108)
    assert.equal(cart.position.x,fixed?-190:-271)
    for(const slot of [peek,latch])slot.demo()
    assert.equal(tab.position.x,fixed?-108:4)
    assert.equal(cart.position.x,fixed?-271:-190)
    assert.equal(sounds.length,2)
  }
})

test('Riftwick clears the roller and all three soles ride the oval plinth',()=>{
  const {mini,east,latch,tick}=build({},makeRiftwick)
  east.position.set(0,0,0)
  east.rotation.set(0,0,0)
  east.scale.setScalar(1)
  const p=new Vector3(),limit=Math.cos(Math.PI/12)
  const normals=Array.from({length:12},(_,i)=>{
    const a=(i+.5)*Math.PI/6
    return [Math.cos(a)/166,Math.sin(a)/115]
  })
  latch.demo()
  for(let i=0;i<=15;i++){
    tick(i*.09)
    east.updateMatrixWorld(true)
    const {min,max}=new Box3().setFromObject(mini,true)
    assert.ok(Math.abs(min.y-222.5)<.001)
    assert.ok(min.x>-220&&max.x<220&&max.y<555)
    assert.ok(min.z>-143&&max.z<125)
    mini.traverse(m=>{
      if(!m.isMesh)return
      const {position}=m.geometry.attributes
      for(let j=0;j<position.count;j++){
        p.fromBufferAttribute(position,j).applyMatrix4(m.matrixWorld)
        if(p.y>222.501)continue
        for(const [x,z] of normals)assert.ok(p.x*x+p.z*z<=limit,'overhanging sole '+p.toArray())
      }
    })
  }
})
