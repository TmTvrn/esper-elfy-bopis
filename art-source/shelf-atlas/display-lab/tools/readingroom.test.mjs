import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {guideAim} from '../floor/product-guide.js'
import feature,{goods} from '../floor/readingroom-feature.js'
import gardenbench from '../floor/gardenbench-feature.js'
import {tour} from '../floor/tour.js'
import {basket,shelfPitch,shopTarget} from '../floor/shop.js'
import {cartEye} from '../floor/shot-framing.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Matrix4,Vector3}=await import('three')
const {default:live}=await import('../floor/readingroom-live.js')
const {editions}=await import('../floor/readingroom-art.js')
hooks.deregister()

const {stop}=feature
function setup(reduced=false,fixed=false){
  const scene=new Group(),cart=basket(),sounds=[]
  let bank
  const shop={register(b,items,show,place){
    bank=b
    assert.equal(place,stop)
    for(const p of items)cart.stock(p.id,p,n=>show(p.id,n))
  }}
  const tick=live({scene,track(){},bus:{emit:(...a)=>sounds.push(a)},shop,reduced,cameras:{fixed}})
  const get=name=>scene.getObjectByName(name)
  scene.updateMatrixWorld(true)
  return {get,root:get(stop.name),cart,sounds,bank,tick,actions:bank.slots.filter(s=>s.demo)}
}

test('the armchair clears Pocket Pals and the opposite face of Cuddle Corner',()=>{
  const {world}=buildFloor(),seat=world.solids.filter(s=>s.area===stop.name)
  assert.equal(seat.length,2)
  const front=tour.find(p=>p.key==='front43')
  for(const visitor of [front,stop,gardenbench.stop,{x:24.5,z:9.7}]){
    for(const s of world.solids){
      if(s.minY>=stop.y+PLAYER.height||s.maxY<=stop.y)continue
      const dx=Math.max(0,s.minX-visitor.x,visitor.x-s.maxX)
      const dz=Math.max(0,s.minZ-visitor.z,visitor.z-s.maxZ)
      assert(Math.hypot(dx,dz)>.72,s.area)
    }
  }
  const {root}=setup(true,true)
  let triangles=0
  const at=new Matrix4(),p=new Vector3()
  root.traverse(o=>{
    if(!o.isMesh)return
    const pos=o.geometry.attributes.position
    const n=o.isInstancedMesh?o.count:1
    triangles+=o.geometry.index.count/3*n
    for(let j=0;j<n;j++){
      if(o.isInstancedMesh){
        o.getMatrixAt(j,at)
        at.premultiply(o.matrixWorld)
      }else at.copy(o.matrixWorld)
      for(let i=0;i<pos.count;i++){
        p.fromBufferAttribute(pos,i).applyMatrix4(at)
        assert(p.y>=stop.y-1e-5&&p.x<=24.22&&p.z>=7.52)
        // Only the floor rug and the path stitch can cross the footway.
        if(p.y<=stop.y+.021)continue
        assert(seat.some(s=>p.x>=s.minX&&p.x<=s.maxX&&p.z>=s.minZ&&p.z<=s.maxZ&&p.y<=s.maxY),o.name+' at '+p.toArray())
      }
    }
  })
  assert(triangles<28000)
})

test('each turn seats a separate ring and the reset conceals the spiral',()=>{
  const {get,tick,sounds,actions:[fern]}=setup()
  const rings=[1,2,3].map(i=>get('Glowcurl ring '+i))
  for(let i=0;i<3;i++){
    assert.notEqual(rings[i].rotation.z,0)
    assert(!get('Amber spiral').visible)
    fern.demo()
    tick(i+.31)
    fern.demo()
    assert.notEqual(rings[i].rotation.z,0)
    tick(i+1)
    assert.equal(Math.abs(rings[i].rotation.z),0)
  }
  assert(get('Amber spiral').visible)
  assert.equal(sounds.length,3)
  fern.demo()
  tick(4)
  assert(!get('Amber spiral').visible)
  assert(rings.every(o=>o.rotation.z))
})

test('the copper drop aligns at the inner flame and both rugs trace the chosen root from tip to leaf',()=>{
  const {get,tick,actions:[,flame,rug]}=setup()
  assert(get('Inner amber glass').material.transparent)
  assert(get('Outer amber glass').geometry.parameters.radiusTop>get('Inner amber glass').geometry.parameters.radiusTop)
  const drop=get('Copper drop'),wick=get('Golden wick')
  assert(drop.rotation.y<0&&!wick.visible)
  flame.demo()
  tick(.92)
  assert.equal(Math.abs(drop.rotation.y),0)
  assert(wick.visible)
  flame.demo()
  tick(2)
  assert(drop.rotation.y<0&&!wick.visible)
  for(let j=1;j<=3;j++){
    const path=get('Root path '+j)
    rug.demo()
    tick(j*2+.613)
    assert(path.visible&&path.count===2)
    assert(path.geometry.drawRange.count>0&&path.geometry.drawRange.count<path.geometry.index.count)
    const a=new Matrix4(),b=new Matrix4()
    path.getMatrixAt(0,a)
    path.getMatrixAt(1,b)
    assert(a.elements[13]>2400&&b.elements[13]<20)
    tick(j*2+2)
    assert.equal(path.geometry.drawRange.count,path.geometry.index.count)
  }
})

test('all nine plates are the approved game prints and the three shelf prices map to physical stock',()=>{
  for(const [job,kind,crop] of editions){
    const path='../studies/claude/vendor-production/derivatives/game/faces/'+job+'/'+kind+'.json'
    const {status,job_id,outputs}=JSON.parse(readFileSync(new URL(path,import.meta.url)))
    assert.equal(status,'ready')
    assert(goods.some(g=>g.job===job_id))
    assert.deepEqual(outputs.find(p=>p.file===kind+'-512.webp').content_px,crop)
  }
  const {bank,get,actions,cart}=setup(true)
  assert.equal(shopTarget([bank],stop,PLAYER.eyeHeight).label,actions[0].label)
  for(const slot of bank.slots){
    const eye=PLAYER.eyeHeight,pose={...stop,...guideAim({bank,slot,stop},eye)}
    const pitch=shelfPitch([bank],pose,eye,cartEye)
    const field=slot.demo?'label':'id'
    assert.equal(shopTarget([bank],pose,eye)?.[field],slot[field])
    assert.equal(shopTarget([bank],{...pose,pitch},cartEye)?.[field],slot[field])
    assert.equal(shopTarget([bank],{...pose,y:0},eye),undefined)
  }
  const at=new Matrix4()
  for(const [i,{id,name,capacity}] of goods.entries()){
    const lane=get(name),bounds=new Box3().setFromBufferAttribute(lane.geometry.attributes.position)
    let edge=50
    for(let j=0;j<capacity;j++){
      lane.getMatrixAt(j,at)
      const z=at.elements[14],y=at.elements[13]
      assert(z+bounds.min.z>edge)
      assert(y+bounds.min.y>=(i===2?106:274)&&y+bounds.max.y<(i===2?244:630))
      edge=z+bounds.max.z
      assert(cart.take(id))
      assert.equal(lane.count,capacity-j-1)
    }
    assert(edge<692)
  }
  assert.equal(cart.undo().id,goods[2].id)
  assert(cart.take(goods[2].id))
  assert.equal(cart.pay().total,232)
  for(const a of actions)a.demo()
  assert(get('Golden wick').visible)
  assert(get('Root path 1').visible)
  cart.restock()
  for(const item of goods)assert.equal(get(item.name).count,item.capacity)
})
