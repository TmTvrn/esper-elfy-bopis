import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {guideAim} from '../floor/product-guide.js'
import feature,{goods} from '../floor/windveil-feature.js'
import loom from '../floor/orbitloom-feature.js'
import maze from '../floor/inkmaze-feature.js'
import {basket,shelfPitch,shopTarget} from '../floor/shop.js'
import {cartEye} from '../floor/shot-framing.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Matrix4,Vector3}=await import('three')
const {default:live}=await import('../floor/windveil-live.js')
const {editions}=await import('../floor/windveil-art.js')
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

test('the maker aisle and the approaches on both sides of Orbit Loom remain open',()=>{
  const {world}=buildFloor()
  const solids=world.solids.filter(s=>s.maxY>stop.y&&s.minY<stop.y+PLAYER.height)
  assert.equal(solids.filter(s=>s.area===stop.name).length,1)
  function clear(x,z,r){
    for(const s of solids){
      const dx=Math.max(0,s.minX-x,x-s.maxX),dz=Math.max(0,s.minZ-z,z-s.maxZ)
      assert(Math.hypot(dx,dz)>r,s.area+' at '+x+', '+z)
    }
  }
  for(const {stop,view} of [feature,loom,maze]){
    clear(stop.x,stop.z,.88)
    clear(view.from[0],view.from[2],.72)
  }
  for(let i=0;i<=60;i++){
    clear(-18.63,29.33+.103*i,1.318)
    clear(-11.162,29.33+.103*i,.67)
    clear(-18.83+.163*i,29.55,.918)
  }
})

test('the pleats preserve all six edges of each pair of silk triangles during the entire sweep',()=>{
  const {get,tick,sounds,actions:[fan]}=setup()
  const silk=get('Pleated silk'),motif=get('Turquoise spiral')
  const {position}=silk.geometry.attributes
  const p=new Vector3(),q=new Vector3()
  function lengths(){
    const edges=[]
    for(let i=0;i<position.count;i+=4){
      for(let a=0;a<3;a++)for(let b=a+1;b<4;b++){
        p.fromBufferAttribute(position,i+a)
        q.fromBufferAttribute(position,i+b)
        edges.push(p.distanceTo(q))
      }
    }
    return edges
  }
  const closed=lengths()
  fan.demo()
  for(let i=1;i<28;i++){
    tick(i/30)
    if(i===10)fan.demo()
    const edges=lengths()
    assert(edges.every((v,j)=>Math.abs(v-closed[j])<.0002))
    assert(!motif.visible)
  }
  tick(1)
  assert(motif.visible)
  assert.equal(sounds.length,1)
  const box=new Box3().setFromBufferAttribute(position)
  assert(box.max.x>568&&box.min.x< -568)
  fan.demo()
  tick(2)
  assert(!motif.visible)
  assert.deepEqual(lengths(),closed)
  assert.match(fan.label,/Open/)
})

test('each quarter-turn of the knurled bezel lights a matching pair of rings',()=>{
  const {get,tick,actions:[,brooch]}=setup()
  const traces=get('Paired traces'),dial=get('Brooch bezel')
  assert.equal(traces.count,0)
  const at=new Matrix4()
  for(let i=0;i<4;i++){
    brooch.demo()
    tick(i+.314)
    assert(traces.count>=0&&traces.count<=120)
    tick(i+1)
    assert.equal(traces.count,(i+1)%4*40)
    assert.equal(dial.rotation.z,-Math.PI*(i+1)/2)
    for(let j=0;j<traces.count;j++){
      traces.getMatrixAt(j,at)
      assert(j%2?at.elements[13]>1600:at.elements[13]<1310)
    }
  }
  assert.match(brooch.label,/inner/)
})

test('the opened fan, brooch and all stock fit inside the 2.37 m cabinet',()=>{
  const {root}=setup(true,true),p=new Vector3(),at=new Matrix4()
  let triangles=0
  for(const o of root.children){
    const pos=o.geometry.attributes.position
    const n=o.isInstancedMesh?o.count:1
    triangles+=o.geometry.index.count/3*n
    for(let j=0;j<n;j++){
      if(o.isInstancedMesh)o.getMatrixAt(j,at)
      else at.copy(o.matrix)
      for(let i=0;i<pos.count;i++){
        p.fromBufferAttribute(pos,i).applyMatrix4(at)
        assert(Math.abs(p.x)<1185&&Math.abs(p.z)<620&&p.y>=0&&p.y<=2524,o.name)
      }
    }
  }
  assert(root.children.length<=9&&triangles<28000)
})

test('the two editions use six approved prints and ten independently pickable cases',()=>{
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
  const at=new Matrix4(),boxes=[]
  for(const {id,name,capacity} of goods){
    const shelf=get(name)
    for(let i=0;i<capacity;i++){
      shelf.getMatrixAt(i,at)
      const box=new Box3().setFromBufferAttribute(shelf.geometry.attributes.position).applyMatrix4(at)
      assert(box.min.y>=134&&box.max.y<669&&box.max.z<598)
      assert(!boxes.some(b=>b.intersectsBox(box)))
      boxes.push(box)
      assert(cart.take(id))
      assert.equal(shelf.count,capacity-i-1)
    }
  }
  assert.equal(cart.undo().id,goods[1].id)
  assert(cart.take(goods[1].id))
  assert.equal(cart.pay().total,240)
  for(const a of actions)a.demo()
  assert(get('Turquoise spiral').visible)
  assert.equal(get('Paired traces').count,40)
  cart.restock()
  for(const p of goods)assert.equal(get(p.name).count,p.capacity)
})
