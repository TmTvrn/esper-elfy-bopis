import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {CollisionWorld} from '../../../../game/src/game/collision-world.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import feature,{kits,rail,samples} from '../floor/knitrail-feature.js'
import {buildFloor} from '../floor/plan.js'
import {guideAim,guideIndex,guideMatches} from '../floor/product-guide.js'
import {basket,shelfPitch,shopTarget} from '../floor/shop.js'
import {cartEye} from '../floor/shot-framing.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Matrix4,Raycaster,Vector3}=await import('three')
const {default:live}=await import('../floor/knitrail-live.js')
const {plates}=await import('../floor/knitrail-art.js')
hooks.deregister()

const {world}=buildFloor(),{stop}=feature,eyes=[PLAYER.eyeHeight,cartEye]
const solid=world.solids.find(s=>s.area===stop.name)
const bounds=m=>new Box3().setFromObject(m,true)
function setup(reduced=false,fixed=false){
  const scene=new Group(),banks=[],stops=new Map(),cart=basket(),catalog=new Map(),sounds=[],ranges=[]
  const bus={emit:(type,data)=>{if(type==='sound')sounds.push(data)}}
  const shop={register(bank,items,show,stop){
    banks.push(bank)
    stops.set(bank,stop)
    for(const p of items){
      catalog.set(p.id,p)
      cart.stock(p.id,p,n=>show(p.id,n))
    }
  }}
  const play=live({scene,shop,track:(node,max)=>ranges.push([node,max]),bus,reduced,cameras:{fixed}})
  const tick=t=>{play(t);scene.updateMatrixWorld(true)}
  const get=name=>scene.getObjectByName(name)
  const bank=banks[0],games=bank.slots.slice(kits.length)
  tick(0)
  return {scene,get,tick,ranges,bank,games,cart,sounds,guide:()=>guideIndex({banks,stops,catalog,cart}).groups}
}

test('Dress Circle has two cart lanes and the Odd Orchid mark faces the long approach',()=>{
  const sim=new CollisionWorld(world.solids.map(s=>({...s})))
  for(const z of [1.68,2.83]){
    const p={x:-18.8,y:rail.y,z}
    for(const dx of [.02,-.02]){
      for(let i=0;i<341;i++)sim.slide(p,dx,0,.49,PLAYER.height)
      assert(Math.abs(p.x-(dx>0?-11.98:-18.8))<.002)
      assert.equal(p.z,z)
    }
  }
  const {ranges,get}=setup()
  const header=get('Knit rail • campaign and tickets')
  const opaque=world.solids.filter(s=>s!==solid).map(s=>new Box3(
    new Vector3(s.minX,s.minY,s.minZ),new Vector3(s.maxX,s.maxY,s.maxZ)))
  for(const eye of eyes){
    const from=new Vector3(-17.17,rail.y+eye,21.4),to=new Vector3(rail.x-.289,rail.y+2.738,.427)
    const run=from.distanceTo(to),cast=new Raycaster(from,to.clone().sub(from).normalize(),0,run+.01)
    assert(ranges.find(([m])=>m===header.parent.parent)[1]>run)
    assert.equal(cast.intersectObject(header).length,1)
    const p=new Vector3()
    for(const box of opaque)assert(!cast.ray.intersectBox(box,p)||from.distanceTo(p)>run)
  }
})

test('only the wordmark supplies the two Odd Orchid knits',()=>{
  assert.equal(kits[2].key,kits[3].key)
  assert.notEqual(kits[2].id,kits[3].id)
  assert.deepEqual(plates.filter(p=>p.key===kits[2].key).map(p=>p.kind),['mark'])
  assert.deepEqual(plates.filter(p=>p.key===kits[6].key).map(p=>p.kind),['packier-card','packier'])
  for(const p of kits)assert(plates.some(plate=>plate.key===p.key))
  for(let i=0;i<plates.length;i++){
    const [x,y,w,h]=plates[i].dest
    assert(x>=0&&x+w<=2048&&y>=0&&y+h<=1200)
    for(const {dest:[a,b,u,v]} of plates.slice(0,i))assert(x+w<a||a+u<x||y+h<b||b+v<y)
  }
})

test('all seven garments and each price resolve at both eye heights',()=>{
  const {bank,get,tick,games}=setup()
  assert.equal(shopTarget([bank],stop,eyes[0]).u,samples[3].u)
  function point(slot,aim){
    const standing={...stop,...guideAim({bank,slot:aim,stop},eyes[0])}
    for(const eye of eyes){
      const pitch=shelfPitch([bank],standing,eyes[0],eye)
      const hit=shopTarget([bank],{...standing,pitch},eye)
      assert.equal(hit?.u,slot.u,slot.label??slot.id)
      assert.equal(hit.id,slot.id)
    }
  }
  for(const [i,slot] of bank.slots.entries()){
    point(slot,slot)
    point(slot,{u:kits[i%kits.length].x/1000,h:slot.demo?.825:.156})
  }
  // Work from the actual moving parts, which sit at different depths.
  const names=['Basement UFO • star','Cloudberry Rain • drop','Sorbet • tassel',
    'Cobalt • split collar','Bohemian Blends • lining','Velvet Zip • spare V','Packier • trail pouch']
  for(let j=0;j<3;j++){
    if(j===1)games.forEach(g=>g.demo())
    tick(j*.62)
    for(const [i,name] of names.entries()){
      const p=bounds(get(name)).getCenter(new Vector3())
      const dx=stop.x-p.x,dz=stop.z-p.z,yaw=Math.atan2(dx,dz)
      for(const eye of eyes){
        const pitch=Math.atan2(p.y-stop.y-eye,Math.hypot(dx,dz))
        assert.equal(shopTarget([bank],{...stop,pitch,yaw},eye)?.u,games[i].u,name)
      }
    }
  }
  assert.equal(shopTarget([bank],{...stop,y:0},eyes[0]),undefined)
})

test('the knit rail stays inside its case while the garments reverse mid-move',()=>{
  const {scene,tick,games}=setup()
  for(let i=0;i<43;i++){
    if([0,5,11,26,29,36].includes(i))games.forEach(g=>g.demo())
    tick(i/12)
    const b=bounds(scene)
    assert(b.min.x>solid.minX&&b.max.x<solid.maxX&&b.min.z>solid.minZ&&b.max.z<solid.maxZ)
    assert(b.min.y>=solid.minY-.001&&b.max.y<solid.maxY)
  }
})

test('the star, rain, braids, collar, cuff, V and buckle move independently of sale stock',()=>{
  for(const reduced of [false,true]){
    const {games,get,tick,sounds,cart}=setup(reduced)
    const star=get('Basement UFO • star'),trail=get('Cloudberry Rain • trail')
    const braid=get('Sorbet • braid'),flap=get('Cobalt • split collar').parent,cuff=get('Bohemian Blends • lining')
    const letter=get('Velvet Zip • spare V'),pouch=get('Packier • trail pouch')
    const down=get('Packier • webbing').geometry.attributes.position
    const before=down.array.slice()
    assert(star.position.y>200&&!trail.visible&&braid.scale.y<1)
    assert(flap.rotation.z===0&&cuff.rotation.x>3&&letter.position.x<0&&pouch.position.x<-200)
    const labels=games.map(g=>g.label)
    games.forEach(g=>g.demo())
    if(!reduced){
      tick(.49)
      assert(cuff.rotation.x>0&&cuff.rotation.x<3&&trail.visible&&trail.scale.y<1)
      tick(1.3)
    }
    assert(star.position.y<65&&trail.visible&&trail.scale.y===1&&braid.scale.y>1)
    assert(Math.abs(flap.rotation.z)>.7&&cuff.rotation.x===0&&letter.position.x>0&&pouch.position.x===-90)
    assert.notDeepEqual(down.array,before)
    assert.deepEqual(down.array.slice(0,6),before.slice(0,6))
    assert.equal(sounds.length,7)
    for(const cue of sounds)for(const note of cue){
      assert.equal(note.length,5)
      assert(note.every(Number.isFinite))
    }
    assert.equal(cart.size,0)
    games.forEach(g=>g.demo())
    tick(2.6)
    assert.deepEqual(games.map(g=>g.label),labels)
    assert.deepEqual(down.array,before)
  }
})

test('folded stock, price, maker stamp, undo and receipt use the same pool',()=>{
  const {cart,guide,get}=setup()
  const groups=guide()
  assert.equal(groups[0].rows.length,14)
  assert.equal(guideMatches(groups,'Odd Orchid','stock')[0].rows.length,2)
  const m=new Matrix4(),back=new Matrix4()
  for(const p of kits){
    const stock=get(p.id),label=get(p.id+' • print'),mark=get(p.id+' • restock')
    for(let n=p.capacity;n>0;n--){
      stock.getMatrixAt(n-1,m)
      label.getMatrixAt(n-1,back)
      assert.deepEqual(back,m)
      assert(cart.take(p.id))
      mark.getMatrixAt(p.capacity-n,back)
      assert.equal(back.elements[12],m.elements[12])
      assert.equal(mark.count,p.capacity-n+1)
      assert.equal(stock.count,n-1)
      assert.equal(label.count,n-1)
    }
    assert.equal(cart.take(p.id),false)
    assert.equal(cart.undo().id,p.id)
    assert.equal(stock.count,1)
    assert.equal(mark.count,1)
  }
  const bill=cart.pay()
  assert.equal(bill.total,208)
  assert.equal(bill.lines.length,7)
  cart.restock()
  for(const p of kits)assert.equal(cart.available(p.id),2)
})
