import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import bench from '../floor/gardenbench-feature.js'
import games from '../floor/seedgames-feature.js'
import grove from '../floor/stillgrove-feature.js'
import {demoY,stockY} from '../floor/gardenbench-site.js'
import {cartEye} from '../floor/shot-framing.js'
import {guideAim,guideIndex,guideMatches} from '../floor/product-guide.js'
import {basket,shelfPitch,shopTarget} from '../floor/shop.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Matrix4,Vector3}=await import('three')
const sections=[bench,games,grove],makers=[]
for(const key of ['gardenbench','seedgames','stillgrove'])
  makers.push((await import('../floor/'+key+'-live.js')).default)
hooks.deregister()

const kits=sections.flatMap(s=>s.kits)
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
  const callbacks=makers.map(make=>make({scene,shop,reduced,track(){},bus:{emit(type,notes){
    assert.equal(type,'sound')
    sounds.push(notes)
  }}}))
  const demos=banks.flatMap(b=>b.slots.filter(s=>s.demo))
  return {get:name=>scene.getObjectByName(name),draw:t=>callbacks.forEach(cb=>cb(t)),banks,cart,sounds,
    scene,demos,play:i=>demos[i].demo(),guide:()=>guideIndex({banks,stops,catalog,cart})}
}

test('the nursery fits inside bay 40, preserving its end stock and all three stopping spaces',()=>{
  const {world,bays,extras}=buildFloor(),bay=bays.find(b=>b.id==='40')
  const corner=world.solids.find(s=>s.area===bay.title)
  const ids=new Set(extras.find(e=>e.title===bay.title).prims.map(p=>p.source))
  for(const id of ['008-02','008-03','008-04','008-05'])assert(ids.has(id))
  for(const section of sections){
    const {stop,bank}=section
    assert.equal(bank.y,bay.y)
    assert.equal(bank.yaw,bay.ry+Math.PI)
    const check=(x,z,w,d)=>{
      assert(x-w/2>bay.x+bay.rear+.08&&x+w/2<corner.maxX)
      assert(z-d/2>corner.minZ&&z+d/2<corner.maxZ)
    }
    section.build({box:(x,y,z,w,h,d)=>check(x,z,w,d),
      label:(name,x,y,z,angle,w)=>{assert.equal(angle,bank.yaw);check(x,z,0,w)}})
    for(const s of world.solids)if(s.maxY>bank.y&&s.minY<bank.y+PLAYER.height)
      assert(stop.x<s.minX-.71||stop.x>s.maxX+.71||stop.z<s.minZ-.71||stop.z>s.maxZ+.71,s.area)
  }
})

test('each of 20 guide targets resolves within its own bank, also after crouching',()=>{
  const {guide,banks}=exhibit(),{groups}=guide()
  assert.deepEqual(groups.map(g=>g.rows.length),[8,4,8])
  for(const [i,{rows,stop}] of groups.entries()){
    assert.equal(stop,sections[i].stop)
    assert.equal(shopTarget(banks,stop,PLAYER.eyeHeight).label,sections[i].kits[1].label)
    for(const row of rows)for(const eye of [PLAYER.eyeHeight,cartEye]){
      const aim={...stop,...guideAim(row,eye)}
      const slot=shopTarget(banks,aim,eye)
      assert.equal(slot.bank,row.bank)
      assert.equal(slot.id,row.id)
      assert.equal(slot.label,row.slot.label)
      assert.equal(!!slot.demo,row.demo)
      const pitch=shelfPitch(banks,aim,eye,cartEye)
      assert.equal(shopTarget(banks,{...aim,pitch},cartEye).u,row.slot.u)
      for(const where of [{x:19},{x:24},{y:0}])assert(!shopTarget(banks,{...aim,...where},eye))
    }
  }
  for(const [i,term] of ['Juanitos','Terrace','Mudberry','roller','Vibrance','seed race','GE terrace',
    'keyed bowl','Plant Room','mist'].entries())
    assert.equal(guideMatches(groups,term,'stock')[0].rows[0].id,kits[i].id)
})

test('all 32 cartons match their dielines, sell out, undo and restock independently',()=>{
  const {get,cart}=exhibit(),boxes=[]
  let total=0
  for(const {id,folder,job,name,copies,capacity,price} of kits){
    assert.equal(job.replace('/','__'),folder)
    const path=new URL('../studies/claude/vendor-production/derivatives/flats/jobs/'+folder+'/dieline.json',import.meta.url)
    const {W,H,D}=JSON.parse(readFileSync(path)).params
    const mesh=get(name+' cartons')
    mesh.geometry.computeBoundingBox()
    assert.deepEqual(mesh.geometry.boundingBox.getSize(new Vector3()).toArray(),[W,H,D])
    for(const [j,p] of copies.entries()){
      const m=new Matrix4()
      mesh.getMatrixAt(j,m)
      const b=mesh.geometry.boundingBox.clone().applyMatrix4(m)
      near(b.min.y,stockY)
      near(b.getCenter(new Vector3()).x,p[0])
      assert(b.min.z>.024&&b.max.z<bench.bank.front&&b.max.y<.728)
      if(j)assert(p[2]>=copies[j-1][2])
      assert(boxes.every(other=>!other.intersectsBox(b)))
      boxes.push(b)
    }
    for(let n=capacity;n;n--){assert.equal(mesh.count,n);assert(cart.take(id))}
    assert.equal(mesh.count,0)
    assert(!cart.take(id))
    assert.equal(cart.undo().id,id)
    assert.equal(mesh.count,1)
    assert(cart.take(id))
    total+=capacity*price
  }
  assert.equal(boxes.length,32)
  assert.equal(cart.pay().total,total)
  cart.restock()
  for(const kit of kits)assert.equal(get(kit.name+' cartons').count,kit.capacity)
})

test('the moving samples keep clear of their neighbours, stock, shelf back and aisle',()=>{
  const {scene,get,play,draw,cart}=exhibit()
  for(const section of scene.children){
    section.position.set(0,0,0)
    section.rotation.y=0
  }
  for(let cycle=0;cycle<4;cycle++){
    kits.forEach((_,i)=>play(i))
    for(const dt of [0,.156,.31,.46,.625,.81,1.07,1.35,1.56,1.95]){
      draw(2*cycle+dt)
      scene.updateMatrixWorld()
      for(const {name,u,width} of kits){
        const {min,max}=new Box3().setFromObject(get(name+' sample'),true)
        assert(min.x>u-width/2&&max.x<u+width/2,name+' sides')
        assert(min.y>=demoY-.0001&&max.y<1.913,name+' shelf')
        assert(min.z>.061&&max.z<bench.bank.front,name+' lip')
      }
    }
  }
  assert.equal(cart.size,0)
})

test('the tiller presses three grooves, the terrace opens, and eight dotted letters seat',()=>{
  const {get,draw,play,sounds}=exhibit()
  for(const i of [0,1,2,0])play(i)
  assert.equal(sounds.length,3)
  draw(.54)
  assert(get('Furrow • three grooves').visible)
  assert(get('Furrow • silver crescents').rotation.x>2)
  assert(get('Terrace • crescent case').parent.position.y>74)
  assert(get('Mudberry • letter 1').scale.z<get('Mudberry • letter 8').scale.z)
  draw(1.2)
  near(get('Furrow • three grooves').scale.z,1)
  for(let j=1;j<=8;j++)near(get('Mudberry • letter '+j).scale.z,.493)
  play(1)
  draw(2.5)
  near(get('Terrace • folding wall').rotation.x,Math.PI/2)
  near(get('Terrace • tabbed bowl').position.z,157)
})

test('the flock roller flips to erase and draws a different route on the next pass',()=>{
  const {get,draw,play}=exhibit()
  play(3)
  draw(1.2)
  const a=get('Flock Roller • trail 1'),b=get('Flock Roller • trail 2')
  assert(a.visible&&!b.visible)
  assert.equal(a.geometry.drawRange.count,a.geometry.index.count)
  play(3)
  draw(1.99)
  near(get('Flock Roller • soft brush').parent.rotation.x,Math.PI)
  assert(a.geometry.drawRange.count>0&&a.geometry.drawRange.count<a.geometry.index.count)
  draw(2.9)
  assert(!a.visible&&!b.visible)
  play(3)
  draw(4.2)
  assert(!a.visible&&b.visible)
  assert.notEqual(a.geometry.attributes.position.getX(16),b.geometry.attributes.position.getX(16))
})

test('the gold trunk reacts to matching weights and the seed race alternates winners',()=>{
  const {get,play,draw}=exhibit()
  play(4)
  play(5)
  draw(.161)
  assert(get('Bloom Turbo • heart tab').position.y<61)
  draw(1.87)
  assert(get('Balance Tree • weighted trunk').rotation.z>.16)
  const check=first=>{
    assert.equal(get('Bloom Turbo • coral flag').visible,first)
    assert.equal(get('Bloom Turbo • violet flag').visible,!first)
  }
  check(true)
  play(4)
  play(5)
  draw(3.1)
  near(get('Balance Tree • weighted trunk').rotation.z,0)
  assert(!get('Bloom Turbo • coral flag').visible&&!get('Bloom Turbo • violet flag').visible)
  play(5)
  draw(5)
  check(false)
})

test('reduced motion seats the key before the mist, opens each bough and grows both specimens',()=>{
  const {get,play,demos}=exhibit({reduced:true})
  const tree=get('Garden Eden • canopy'),drop=get('Specimen • dew bead')
  assert(tree.scale.x<.5)
  play(6)
  near(tree.scale.x,1)
  assert.equal(get('Garden Eden • path light').position.x,153)
  for(let i=1;i<=3;i++){
    const limb=get('Turning Tree • collar '+i)
    const was=limb.rotation.z
    play(7)
    assert.notEqual(limb.rotation.z,was)
  }
  assert.equal(demos[7].label,'Raise the boughs')
  play(8)
  near(drop.position.y,296)
  const mist=get('Misting Alcove • mist')
  play(9)
  assert(!mist.visible)
  assert.deepEqual(get('Misting Alcove • tile key').position.toArray(),[0,467,-36])
  play(9)
  assert(mist.visible)
  assert(new Box3().setFromObject(mist).max.z<get('Misting Alcove • dry window').position.z)
  play(9)
  assert(!mist.visible)
})
