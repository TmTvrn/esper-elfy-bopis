import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import feature,{bank,demoY,kits,stockY} from '../floor/sproutlab-feature.js'
import {cartEye} from '../floor/shot-framing.js'
import {guideAim,guideIndex,guideMatches} from '../floor/product-guide.js'
import {basket,shelfPitch,shopTarget} from '../floor/shop.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Matrix4,Vector3}=await import('three')
const {default:build}=await import('../floor/sproutlab-live.js')
hooks.deregister()

const near=(a,b)=>assert.ok(Math.abs(a-b)<.0001,a+' should be near '+b)
function exhibit({fixed=false,reduced=false}={}){
  const scene=new Group(),cart=basket(),catalog=new Map(),banks=[],stops=new Map(),sounds=[]
  const shop=fixed?null:{register(bank,items,update,stop){
    banks.push(bank)
    stops.set(bank,stop)
    for(const item of items){
      cart.stock(item.id,item,n=>update(item.id,n))
      catalog.set(item.id,item)
    }
  }}
  const draw=build({scene,shop,reduced,track(){},bus:{emit(type,notes){
    assert.equal(type,'sound')
    sounds.push(notes)
  }}})
  const get=name=>scene.getObjectByName(name)
  return {get,draw,banks,cart,sounds,group:get(feature.stop.name),play:i=>banks[0].slots[i].demo(),
    guide:()=>guideIndex({banks,stops,catalog,cart})}
}

test('the Attic tour aims at the guard and the six guide entries work at both eye heights',()=>{
  const {banks,guide}=exhibit(),{stop}=feature
  const {world,extras}=buildFloor(),wall=extras.find(e=>e.title==='Little Wild')
  assert.deepEqual([bank.x,bank.y,bank.z,bank.yaw],[wall.x,wall.y,wall.z,wall.ry])
  for(const s of world.solids)if(s.maxY>bank.y&&s.minY<bank.y+PLAYER.height)
    assert(stop.x<s.minX-.71||stop.x>s.maxX+.71||stop.z<s.minZ-.71||stop.z>s.maxZ+.71,s.area)
  assert.equal(shopTarget(banks,stop,PLAYER.eyeHeight).label,'Press the shield')
  const {groups}=guide()
  assert.equal(groups[0].rows.length,6)
  for(const [i,term] of ['Earth Love','Seed Duty','Relax'].entries())
    assert.equal(guideMatches(groups,term,'stock')[0].rows[0].id,kits[i].id)
  for(const row of groups[0].rows)for(const eye of [PLAYER.eyeHeight,cartEye]){
    const aim={...stop,...guideAim(row,eye)}
    const slot=shopTarget(banks,aim,eye)
    assert.equal(slot.id,row.id)
    assert.equal(slot.label,row.slot.label)
    assert.equal(!!slot.demo,row.demo)
    const pitch=shelfPitch(banks,aim,eye,cartEye)
    assert.equal(shopTarget(banks,{...aim,pitch},cartEye).h,row.slot.h)
    for(const where of [{x:30},{x:25},{y:0}])assert(!shopTarget(banks,{...aim,...where},eye))
  }
})

test('twelve cartons fit the dielines and come off the sales shelf front first',()=>{
  const {get,cart}=exhibit(),boxes=[]
  let total=0
  for(const {id,name,w,h,d,copies,capacity,price} of kits){
    const die=new URL('../studies/claude/vendor-production/derivatives/flats/jobs/toys__'+id+'/dieline.json',import.meta.url)
    const {W,H,D}=JSON.parse(readFileSync(die)).params
    const mesh=get(name+' cartons')
    mesh.geometry.computeBoundingBox()
    assert.deepEqual(mesh.geometry.boundingBox.getSize(new Vector3()).toArray(),[W,H,D])
    assert.deepEqual([w,h,d],[W,H,D])
    for(const [j,p] of copies.entries()){
      const matrix=new Matrix4()
      mesh.getMatrixAt(j,matrix)
      const box=mesh.geometry.boundingBox.clone().applyMatrix4(matrix)
      near(box.min.y,stockY)
      near(box.getCenter(new Vector3()).x,p[0])
      assert(box.min.z>1.02&&box.max.z<bank.front&&box.max.y<.837)
      if(j)assert(p[2]>=copies[j-1][2])
      assert(boxes.every(other=>!other.intersectsBox(box)))
      boxes.push(box)
    }
    for(let n=capacity;n;n--){assert.equal(mesh.count,n);assert(cart.take(id))}
    assert.equal(mesh.count,0)
    assert(!cart.take(id))
    assert.equal(cart.undo().id,id)
    assert.equal(mesh.count,1)
    total+=(capacity-1)*price
  }
  assert.equal(boxes.length,12)
  assert.equal(cart.pay().total,total)
  cart.restock()
  for(const kit of kits)assert.equal(get(kit.name+' cartons').count,kit.capacity)
})

test('all poses stay between the shelf lips with the other two samples running',()=>{
  const {group,draw,play,get,cart}=exhibit()
  group.position.set(0,0,0)
  group.rotation.y=0
  for(let i=0;i<4;i++){
    for(let j=0;j<3;j++)play(j)
    for(const dt of [.03,.16,.28,.53,.86,1.28]){
      draw(1.3*i+dt)
      group.updateMatrixWorld()
      for(const {name,u,width} of kits){
        const {min,max}=new Box3().setFromObject(get(name+' sample'),true)
        assert(min.x>u-width/2&&max.x<u+width/2,name+' sides')
        assert(min.y>=demoY-.0001&&max.y<1.634,name+' shelf')
        assert(min.z>1.005&&max.z<bank.front,name+' lip')
      }
    }
  }
  assert.equal(cart.size,0)
})

test('each trowel detent unfolds one petal and reveals one branch, then resets',()=>{
  const {get,draw,play,sounds}=exhibit(),tool=get('Rootlight • trowel')
  for(let i=1;i<=4;i++){
    play(0)
    play(0)
    draw(i*.56)
    assert.equal(sounds.length,i)
    near(tool.position.y,374-80*(i%4))
    for(let j=1;j<=3;j++){
      assert.equal(get('Rootlight • branch '+j).visible,j<=i%4)
      near(get('Rootlight • petal '+j).scale.y,j<=i%4?1:.66)
    }
  }
})

test('shield drives a spring kick and opens the crest as the seed lands in cup two',()=>{
  const {get,draw,play}=exhibit()
  const seed=get('Pod Guard • startled seed'),fan=get('Pod Guard • crest 8')
  play(1)
  draw(.128)
  assert(get('Pod Guard • push shield').position.z<74)
  draw(.24)
  assert(get('Pod Guard • spring paddle').scale.x>.78)
  draw(.58)
  assert(seed.position.y>319&&fan.rotation.z< -1.2)
  draw(1.28)
  assert.deepEqual(seed.position.toArray(),[143,145,-22])
  play(1)
  draw(2.1)
  assert.deepEqual(seed.position.toArray(),[2,106,88])
  assert(fan.rotation.z>0)
})

test('the dry tap slides before pressing, raises a peg and three loops, then folds',()=>{
  const {get,play,draw,banks}=exhibit()
  const tap=get('Ripple • sliding tap'),peg=get('Ripple • rising peg'),label=()=>banks[0].slots[2].label
  assert.equal(tap.position.x,218)
  play(2)
  draw(.7)
  assert.equal(label(),'Press the glass drop')
  assert.equal(tap.position.x,0)
  assert.equal(peg.position.y,181)
  play(2)
  draw(.85)
  assert(get('Ripple • glass drop').position.y<446)
  draw(1.8)
  assert.equal(peg.position.y,269)
  assert.equal(label(),'Fold the leaves')
  for(let i=1;i<=3;i++)near(get('Ripple • leaf '+i).rotation.x,0)
  play(2)
  draw(3)
  assert.equal(peg.position.y,181)
  assert.equal(tap.position.x,218)
  assert.equal(label(),kits[2].label)
})

test('reduced motion settles every press immediately and the fixed show holds mid-flight',()=>{
  const {get,play}=exhibit({reduced:true})
  for(const i of [0,0,0,1,2,2])play(i)
  assert(get('Rootlight • branch 3').visible)
  assert.equal(get('Pod Guard • startled seed').position.x,143)
  assert.equal(get('Ripple • rising peg').position.y,269)
  const fixed=exhibit({fixed:true})
  fixed.draw(30)
  assert(fixed.get('Pod Guard • startled seed').position.y>319)
  assert(fixed.get('Rootlight • branch 3').visible)
  assert.equal(fixed.get('Ripple • rising peg').position.y,269)
})
