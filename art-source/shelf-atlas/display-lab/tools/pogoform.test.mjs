import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {CollisionWorld} from '../../../../game/src/game/collision-world.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {inspectionTarget} from '../floor/inspect.js'
import {buildFloor} from '../floor/plan.js'
import sofa,{demo,furniture,mat,platform,ticket} from '../floor/pogoform-feature.js'
import shelf,{controls,cozy,kits,wall} from '../floor/pillowforts-feature.js'
import {guideAim,guideIndex,guideMatches} from '../floor/product-guide.js'
import {basket,shelfPitch,shopTarget} from '../floor/shop.js'
import {cartEye} from '../floor/shot-framing.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Matrix4,Raycaster,Vector3}=await import('three')
const {default:island}=await import('../floor/pogoform-live.js')
const {default:counter}=await import('../floor/pillowforts-live.js')
const {badge}=await import('../floor/pogoform-cards.js')
const {plates}=await import('../floor/pillowforts-art.js')
hooks.deregister()

const eyes=[PLAYER.eyeHeight,cartEye],floor=buildFloor()
const bounds=m=>new Box3().setFromObject(m,true)
function setup(reduced=false,fixed=false){
  const scene=new Group(),banks=[],cart=basket(),catalog=new Map(),stops=new Map(),sounds=[]
  const shop={register(bank,stock,show,stop){
    banks.push(bank)
    stops.set(bank,stop)
    for(const p of stock){
      catalog.set(p.id,p)
      cart.stock(p.id,p,n=>show(p.id,n))
    }
  }}
  const bus={emit(type,data){if(type==='sound')sounds.push(data)}}
  const opt={scene,shop,track(){},bus,reduced,cameras:{fixed}}
  const pose=island(opt),perform=counter(opt)
  const tick=t=>{pose(t);perform(t);scene.updateMatrixWorld(true)}
  const get=name=>scene.getObjectByName(name)
  const samples=banks[1].slots.slice(kits.length)
  tick(0)
  return {get,banks,scene,cart,tick,sounds,samples,change:banks[0].slots[1],
    guide:()=>guideIndex({banks,stops,catalog,cart}).groups}
}

test('two carts can pass in front and circle Pogoform on separate paths',()=>{
  const {solids}=floor.world
  const hall=new CollisionWorld(solids.map(s=>({...s})))
  const board=solids.find(s=>s.area===shelf.stop.name)
  const rug=solids.find(s=>s.area===sofa.stop.name)
  assert(rug.minZ-board.maxZ>=2.099)
  // Test the full decks of two 98 cm square carts, wider than two
  // player bodies each. Leave a small break at the closest return.
  for(const [l,r,b,f] of [[11.7,18.5,1.4,6.04],[12.97,17.07,2.42,4.98]]){
    for(const dir of [1,-1]){
      const path=[[l,b],[r,b],[r,f],[l,f],[l,b]]
      if(dir<0)path.reverse()
      const p={x:l,y:mat.y,z:b}
      for(const [x,z] of path){
        const dx=(x-p.x)/180,dz=(z-p.z)/180
        for(let j=0;j<180;j++)hall.slide(p,dx,dz,.49,PLAYER.height)
        assert(Math.hypot(x-p.x,z-p.z)<.0001)
      }
    }
  }
  for(const {stop} of [sofa,shelf]){
    const p={...stop}
    hall.slide(p,0,0,.71,PLAYER.height)
    assert.deepEqual(p,stop)
  }
})

test('the two displays and all moving pieces stay inside their own solids',()=>{
  const {scene,tick,samples,change}=setup()
  const sites=scene.children.map(root=>[root,floor.world.solids.find(s=>s.area===root.name)])
  let peak=0
  for(let n=0;n<75;n++){
    if([0,29,33,36,45].includes(n))for(const game of [change,...samples])game.demo()
    tick(n/14)
    for(const [root,s] of sites){
      const b=bounds(root)
      assert(b.min.x>s.minX&&b.max.x<s.maxX&&b.min.z>s.minZ&&b.max.z<s.maxZ,root.name)
      assert(b.min.y>=s.minY-.001&&b.max.y<s.maxY,root.name)
      if(root.name===sofa.stop.name)peak=Math.max(peak,b.max.y-s.minY)
    }
  }
  assert(peak>1.52&&peak<1.545)
})

test('every demo, price and claim card stays reachable at both heights',()=>{
  const {banks}=setup()
  const [a,b]=banks
  assert.equal(shopTarget(banks,sofa.stop,eyes[0]).u,demo.u)
  assert.equal(shopTarget(banks,shelf.stop,eyes[0]).u,controls[2].u)
  for(const [bank,stop] of [[a,sofa.stop],[b,shelf.stop]])for(const slot of bank.slots){
    const rail=slot.demo?{u:slot.cue??0,h:bank===a?.105:.865}:{u:slot.u,h:bank===a?.286:.143}
    for(const point of [slot,rail]){
      const player={...stop,...guideAim({bank,slot:point,stop},eyes[0])}
      for(const eye of eyes){
        const pitch=shelfPitch(banks,player,eyes[0],eye)
        const hit=shopTarget(banks,{...player,pitch},eye)
        assert.equal(hit?.u,slot.u,slot.label??slot.id)
        assert.equal(hit.id,slot.id)
        assert.equal(shopTarget(banks,{...player,pitch,y:0},eye),undefined)
      }
    }
  }
})

test('oblique aim selects the visible saucer and the correct lamp from the aisle',()=>{
  const {scene,banks,samples,change}=setup()
  const labels=[
    [change,'Pogoform • arch','Pogoform • seat','Pogoform • wedge','Pogoform • pouf'],
    [ticket,'Pogoform • claim rack'],
    [samples[0],'Picnic • first saucer','Picnic • top saucer','Picnic • zipper'],
    [samples[1],'Plushtosh • left','Plushtosh • right'],
    [samples[2],'Snugbug • three eyelids'],
    [samples[3],'Peppermoon • pull star','Peppermoon • pleats'],
    [samples[4],'BlobLight • amber'],[samples[5],'BlobLight • blue']
  ]
  for(const [slot,...items] of labels)for(const name of items)for(const eye of eyes){
    const stop=name.startsWith('Pogoform')?sofa.stop:shelf.stop
    const point=bounds(scene.getObjectByName(name)).getCenter(new Vector3())
    const dx=stop.x-point.x,dz=stop.z-point.z
    const player={...stop,yaw:Math.atan2(dx,dz),pitch:Math.atan2(point.y-stop.y-eye,Math.hypot(dx,dz))}
    assert.equal(shopTarget(banks,player,eye)?.u,slot.u,name)
  }
})

test('the Cozy Construct top row remains visible and inspectable above all five lanes',()=>{
  const {banks,scene}=setup()
  const bay=floor.extras.find(b=>b.title==='Pillow Forts')
  assert.deepEqual(bay.prims.map(p=>p.source),cozy.map(([id])=>id))
  for(const eye of eyes)for(const p of bay.prims){
    const player={...shelf.stop,x:bay.x+p.x,yaw:0}
    const d=player.z-bay.z,h=p.y+p.h/2-eye
    player.pitch=Math.atan2(h,d)
    assert.equal(inspectionTarget([bay],player,eye,false)?.p,p,p.source)
    assert.equal(shopTarget(banks,player,eye),undefined)
    const ray=new Vector3(0,h,-d),limit=ray.length()
    const cast=new Raycaster(new Vector3(player.x,player.y+eye,player.z),ray.normalize(),0,limit)
    assert.equal(cast.intersectObject(scene,true).length,0,p.source)
  }
  assert(floor.accents.find(p=>p.logo==='cozy'&&p.y>mat.y&&p.z<1))
})

test('a quarter turn frees both arms and carries the same six cushions into the fort',()=>{
  for(const reduced of [true,false]){
    const {change,get,tick}=setup(reduced)
    const pieces=['seat','arch','left arm','right arm','wedge','pouf'].map(name=>get('Pogoform • '+name))
    const [seat,arch,left,right,wedge,pouf]=pieces
    const first=pieces.map(m=>m.position.clone())
    const top=mat.y+platform/1000
    assert.equal(seat.rotation.y,0)
    assert(Math.abs(bounds(arch).min.y-bounds(seat).max.y)<.002)
    assert(Math.abs(bounds(left).min.y-bounds(seat).max.y)<.004)
    assert(pouf.position.x<seat.position.x&&wedge.position.x>seat.position.x)
    change.demo()
    if(!reduced){
      tick(.96)
      assert(arch.position.y>620&&pouf.position.y>510&&wedge.position.y>200)
    }
    tick(2)
    assert.match(change.label,/sofa/)
    assert.equal(seat.rotation.y,Math.PI/2)
    assert(wedge.position.x<seat.position.x&&pouf.position.x>seat.position.x)
    for(const m of [seat,left,right,wedge,pouf])assert(Math.abs(bounds(m).min.y-top)<.003,m.name)
    for(const arm of [left,right])assert(Math.abs(bounds(arm).max.y-bounds(arch).min.y)<.004)
    assert(Math.abs(bounds(wedge).min.z-bounds(seat).max.z)<.009)
    const ray=new Raycaster(new Vector3(mat.x-.11,top+.36,mat.z+.72),new Vector3(0,0,-1),0,1.45)
    assert.equal(ray.intersectObjects(pieces).length,0)
    change.demo()
    tick(4.2)
    assert.deepEqual(pieces.map(m=>m.position),first)
  }
})

test('the five nursery lanes match their production dies and the approved marks',()=>{
  const {get}=setup(),m=new Matrix4()
  assert.equal(plates.length,16)
  assert.match(badge.pathname,/gear__pogoform-play-furniture\/mark-512.webp$/)
  for(const p of kits){
    assert.deepEqual(plates.filter(a=>a.key===p.key).map(a=>a.kind),['face','face-2','mark'])
    const path='../studies/claude/vendor-production/derivatives/flats/jobs/'+p.key+'/dieline.json'
    const {params:{W,H,D,gusset}}=JSON.parse(readFileSync(new URL(path,import.meta.url)))
    const body=get(p.id),print=get(p.id+' • print')
    const b=new Box3().setFromBufferAttribute(body.geometry.attributes.position)
    assert(b.getSize(new Vector3()).distanceTo(new Vector3(W,H,D??gusset))<.001,p.id)
    for(let i=0;i<p.capacity;i++){
      body.getMatrixAt(i,m)
      const face=new Matrix4()
      print.getMatrixAt(i,face)
      assert(m.equals(face))
      const [x,y,z]=new Vector3().setFromMatrixPosition(m).toArray()
      assert(Math.abs(x-p.x)+W/2<p.span/2)
      assert(y+H<806&&z-p.d>229)
    }
  }
})

test('the guest appears when two saucers meet and both travel home in the closed pouch',()=>{
  const {get,samples:[picnic],tick}=setup()
  const a=get('Picnic • first saucer').parent,b=get('Picnic • top saucer').parent
  const fold=get('Picnic • folding mat')
  assert(b.position.x-a.position.x>290)
  picnic.demo()
  tick(.31)
  assert(b.position.z>55)
  tick(1)
  assert.equal(b.position.x,a.position.x)
  assert(Math.abs(b.position.y-a.position.y)<.001)
  assert(b.position.z>a.position.z)
  assert.match(picnic.label,/Zip the picnic/)
  picnic.demo()
  tick(2)
  assert.equal(fold.rotation.y,-Math.PI)
  assert.match(picnic.label,/Unzip/)
  picnic.demo()
  tick(2.34)
  assert.equal(a.position.x,b.position.x)
  tick(4)
  assert(Math.abs(fold.rotation.y)<.001)
  assert(b.position.x-a.position.x>290)
})

test('the heart, nap cushion, star medallion and lamps work independently with motion reduced',()=>{
  const {get,samples:[,heart,peek,star,amber,blue],sounds}=setup(true)
  const arms=['left','right'].map(n=>get('Plushtosh • '+n))
  const cushion=get('Snugbug • three eyelids'),drop=get('Peppermoon • pull star')
  const shade=get('Peppermoon • pleats'),start=drop.position.y
  const warm=get('BlobLight • amber pool').material,cold=get('BlobLight • blue pool').material
  assert(arms.every(m=>Math.abs(m.rotation.y)>.4))
  heart.demo()
  assert(arms.every(m=>!m.rotation.y))
  assert.equal(cushion.position.y,241)
  peek.demo()
  assert(cushion.position.y>488)
  assert.equal(drop.position.y,start)
  star.demo()
  assert(drop.position.y<start-40)
  assert.equal(shade.userData.open,1)
  assert.equal(warm.opacity,1)
  assert.equal(cold.opacity,0)
  blue.demo()
  assert.equal(cold.opacity,1)
  assert.equal(warm.opacity,1)
  amber.demo()
  assert.equal(cold.opacity,1)
  assert.equal(warm.opacity,0)
  assert.equal(sounds.length,5)
})

test('the shared guide, claim cards and packages survive sellout, undo and payment',()=>{
  const {get,cart,guide,samples,change}=setup(true)
  const search=(q,filter)=>guideMatches(guide(),q,filter).flatMap(g=>g.rows)
  const products=[furniture,...kits]
  assert.equal(guide().length,2)
  assert.equal(search('','demo').length,7)
  assert.equal(search('claim','stock')[0].price,furniture.price)
  for(const p of products){
    const check=n=>{
      assert.equal(get(p.id).count,n)
      assert.equal(get(p.id+' • print').count,n)
      assert.equal(cart.available(p.id),n)
    }
    for(let i=p.capacity;i>0;i--){
      check(i)
      assert(cart.take(p.id))
    }
    check(0)
    assert(!cart.take(p.id))
    while(cart.available(p.id)<p.capacity-1)assert.equal(cart.undo().id,p.id)
  }
  const bill=cart.pay()
  assert.equal(bill.lines.length,6)
  assert.equal(bill.total,206)
  for(const game of [change,...samples]){
    const label=game.label
    game.demo()
    assert.notEqual(game.label,label)
  }
  cart.restock()
  for(const p of products)assert.equal(cart.available(p.id),p.capacity)
})
