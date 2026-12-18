import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {guideAim} from '../floor/product-guide.js'
import feature,{trellis} from '../floor/lunarvine-feature.js'
import terrain from '../floor/terrain-feature.js'
import bench from '../floor/gardenbench-feature.js'
import games from '../floor/seedgames-feature.js'
import house from '../floor/stillgrove-feature.js'
import {tour} from '../floor/tour.js'
import {basket,shelfPitch,shopTarget} from '../floor/shop.js'
import {cartEye} from '../floor/shot-framing.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Matrix4,Raycaster,Vector3}=await import('three')
const {default:live,editions}=await import('../floor/lunarvine-live.js')
const {canopyView}=await import('../floor/garden-canopy.js')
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
  return {get,root:get(stop.name),scene,cart,sounds,bank,tick,control:bank.slots[0]}
}

test('the single pier leaves a through-route, two cart turns and the original nursery stops',()=>{
  const {world}=buildFloor()
  const solids=world.solids.filter(s=>s.maxY>stop.y&&s.minY<stop.y+PLAYER.height)
  assert.equal(solids.filter(s=>s.area===stop.name).length,1)
  function room(x,z,r){
    for(const s of solids){
      const span=Math.hypot(Math.max(0,s.minX-x,x-s.maxX),Math.max(0,s.minZ-z,z-s.maxZ))
      assert(span>r,s.area+' beside '+x+', '+z)
    }
  }
  for(let i=0;i<=52;i++)room(22.02+i*.1,6,.72)
  for(const x of [22.02,26.8])room(x,6,1.02)
  for(const {stop:p} of [bench,games,house,terrain,feature])room(p.x,p.z,.72)
  for(const p of tour.filter(p=>['front43','garden'].includes(p.key)))room(p.x,p.z,.72)
})

test('the greenhouse and canopy sightlines and both nursery games stay clear at the two eye heights',()=>{
  const {root}=setup(true,true)
  const garden=tour.find(t=>t.key==='garden')
  const {from,to}=canopyView
  function clear(a,b){
    const line=b.clone().sub(a),length=line.length()
    const hits=new Raycaster(a,line.normalize(),0,length).intersectObject(root,true)
    assert.equal(hits.length,0,hits[0]?.object.name)
  }
  for(const eye of [PLAYER.eyeHeight,cartEye]){
    const y=stop.y+eye
    const drop=from[1]-y
    clear(new Vector3(from[0],y,from[2]),new Vector3(to[0],to[1]-drop,to[2]))
    clear(new Vector3(garden.x,y,garden.z),new Vector3(29.34,y+1.6,3.4))
    // The Little Wild wordmark is a separate 4.282 × 1.376 m sign
    // above the shelf. Include both edges and the exhibit centre.
    for(const h of [4.36,5.048,5.736])for(let j=-8;j<=8;j++){
      const panel=new Vector3(28.456,stop.y+h,3.173+2.141*j/8)
      clear(new Vector3(from[0],y,from[2]),panel)
      clear(new Vector3(garden.x,y,garden.z),panel)
    }
    for(const kit of games.kits){
      const target=new Vector3(games.bank.x+games.bank.front,stop.y+1.24,games.bank.z-kit.u)
      clear(new Vector3(27.3,y,6),target)
    }
  }
})

test('all low growth stays rooted on the pier and the six linked sections meet during the entire turn',()=>{
  const {root,get,tick,sounds,control}=setup()
  root.position.set(0,0,0)
  root.rotation.y=0
  root.scale.setScalar(1)
  root.updateMatrixWorld(true)
  const chain=get('Trailing vine'),wheel=get('Moon wheel')
  let triangles=0
  const at=new Matrix4(),p=new Vector3()
  function check(o){
    const a=o.geometry.attributes.position
    for(let n=0;n<(o.count??1);n++){
      if(o.isInstancedMesh){
        o.getMatrixAt(n,at)
        at.premultiply(o.matrixWorld)
      }else at.copy(o.matrixWorld)
      for(let i=0;i<a.count;i++){
        p.fromBufferAttribute(a,i).applyMatrix4(at)
        assert(p.y>=0&&p.y<4500)
        if(p.y<2400)assert(p.x>=-1520&&p.x<=-940&&Math.abs(p.z)<=460,o.name)
      }
    }
  }
  for(const o of root.children){
    check(o)
    triangles+=o.geometry.index.count/3*(o.count??1)
  }
  assert(root.children.length<=5&&triangles<25000)
  control.demo()
  const next=new Matrix4(),q=new Vector3()
  for(let i=1;i<=42;i++){
    tick(i/30)
    if(i===10)control.demo()
    root.updateMatrixWorld(true)
    check(chain)
    check(wheel)
    for(const j of [0,6])for(let k=0;k<5;k++){
      chain.getMatrixAt(k+j,at)
      chain.getMatrixAt(k+j+1,next)
      p.set(111,0,0).applyMatrix4(at)
      q.setFromMatrixPosition(next)
      assert(p.distanceTo(q)<.001)
    }
  }
  assert.equal(sounds.length,1)
  assert.equal(wheel.rotation.z,-4.19)
  assert.match(control.label,/Curl/)
  control.demo()
  tick(3)
  assert.equal(Math.abs(wheel.rotation.z),0)
  assert.match(control.label,/Unfurl/)
})

test('both sides of the blade sign and the cartons use the approved Lunar Vine art',()=>{
  for(const [job,kind,crop] of editions){
    const path='../studies/claude/vendor-production/derivatives/game/faces/'+job+'/'+kind+'.json'
    const {status,job_id,outputs}=JSON.parse(readFileSync(new URL(path,import.meta.url)))
    assert.equal(status,'ready')
    assert.equal(job_id,trellis.job)
    assert.deepEqual(outputs.find(p=>p.file===kind+'-512.webp').content_px,crop)
  }
})

test('the lower shelf carries three separate trellis boxes and the wheel remains usable after checkout',()=>{
  const {bank,get,control,cart,tick}=setup(true)
  for(const slot of bank.slots){
    const eye=PLAYER.eyeHeight,pose={...stop,...guideAim({bank,slot,stop},eye)}
    assert.equal(shopTarget([bank],pose,eye)?.h,slot.h)
    const pitch=shelfPitch([bank],pose,eye,cartEye)
    assert.equal(shopTarget([bank],{...pose,pitch},cartEye)?.h,slot.h)
    assert.equal(shopTarget([bank],{...pose,y:0},eye),undefined)
  }
  const boxes=get(trellis.name),at=new Matrix4()
  const bounds=new Box3().setFromBufferAttribute(boxes.geometry.attributes.position)
  let end=-191
  for(let i=0;i<3;i++){
    boxes.getMatrixAt(i,at)
    const v=at.elements[14],y=at.elements[13]
    assert(v+bounds.min.z>end)
    assert(y+bounds.min.y>=200&&y+bounds.max.y<652)
    end=v+bounds.max.z
    assert(cart.take(trellis.id))
    assert.equal(boxes.count,2-i)
  }
  assert(end<435)
  assert.equal(cart.undo().id,trellis.id)
  assert.equal(boxes.count,1)
  assert(cart.take(trellis.id))
  assert.equal(cart.pay().total,84)
  control.demo()
  tick(10)
  assert.equal(get('Moon wheel').rotation.z,-4.19)
  cart.restock()
  assert.equal(boxes.count,3)
})
