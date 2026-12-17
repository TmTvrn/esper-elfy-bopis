import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {cartEye} from '../floor/shot-framing.js'
import {basket,shopTarget,shelfPitch} from '../floor/shop.js'
import {guideAim,guideIndex,guideMatches} from '../floor/product-guide.js'
import {deck} from '../floor/fieldclub-site.js'
import club from '../floor/fieldclub-feature.js'
import map from '../floor/trailmap-feature.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Group,Box3,Matrix4,Vector3}=await import('three')
const {default:fieldclub}=await import('../floor/fieldclub-live.js')
const {default:trailmap}=await import('../floor/trailmap-live.js')
hooks.deregister()

const sections=[club,map],kits=sections.flatMap(s=>s.kits)
const near=(a,b)=>assert(Math.abs(a-b)<.0001,a+' near '+b)
function visit({fixed=false,reduced=false}={}){
  const scene=new Group(),catalog=new Map(),stops=new Map(),cart=basket(),sounds=[],banks=[]
  const shop=fixed?null:{register(bank,items,show,stop){
    banks.push(bank)
    stops.set(bank,stop)
    for(const item of items){
      cart.stock(item.id,item,n=>show(item.id,n))
      catalog.set(item.id,item)
    }
  }}
  const callbacks=[fieldclub,trailmap].map(make=>make({shop,scene,reduced,track(){},bus:{
    emit(type,notes){assert.equal(type,'sound');sounds.push(notes)}
  }}))
  const demos=banks.flatMap(b=>b.slots.filter(s=>s.demo))
  return {scene,get:name=>scene.getObjectByName(name),play:i=>demos[i].demo(),demos,banks,cart,sounds,
    guide:()=>guideIndex({banks,catalog,cart,stops}),draw:t=>callbacks.forEach(draw=>draw(t))}
}

test('the two wall cabinets fit together and both tour stops remain clear',()=>{
  const {world}=buildFloor(),{solids}=world
  const cabinets=sections.map(({stop})=>solids.find(o=>o.area===stop.name))
  near(cabinets[0].minX,21.45)
  near(cabinets[0].maxX,cabinets[1].minX)
  near(cabinets[1].maxX,26.79)
  for(const [i,{stop,build}] of sections.entries()){
    const b=cabinets[i]
    function check(x,y,z,w,h,d){
      assert(x-w/2>b.minX-.0001&&x+w/2<b.maxX+.0001)
      assert(z-d/2>b.minZ-.0001&&z+d/2<b.maxZ+.0001)
      assert(y-h/2>b.minY-.0001&&y+h/2<b.maxY+.0001)
    }
    build({solid(){},box:check,label(text,x,y,z,a,w,h){check(x,y,z,w,h,0)}})
    for(const o of solids)if(o.maxY>stop.y&&o.minY<stop.y+PLAYER.height){
      assert(stop.x<o.minX-.71||stop.x>o.maxX+.71||stop.z<o.minZ-.71||stop.z>o.maxZ+.71,o.area)
      if(o!==b)assert(b.minX>=o.maxX||b.maxX<=o.minX||b.minZ>=o.maxZ||b.maxZ<=o.minZ,o.area)
    }
  }
})

test('all fourteen guide entries resolve from the stop and at cart height',()=>{
  const {guide,banks}=visit(),{groups}=guide()
  assert.deepEqual(groups.map(g=>g.rows.length),[8,6])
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
      for(const where of [{y:0},{z:.53},{z:5.67}])assert(!shopTarget(banks,{...aim,...where},eye))
    }
  }
  for(const [i,q] of ['Arrowhead','Campoodle','Flipstone','Bunker Boy','Ravine','Field Office','Nightcrawler'].entries())
    assert.equal(guideMatches(groups,q,'stock')[0].rows[0].id,kits[i].id)
})

test('all 36 carriers match their masters and sell, undo and restock as whole units',()=>{
  const {scene,cart}=visit(),boxes=[]
  let total=0
  const read=path=>JSON.parse(readFileSync(new URL('../studies/claude/vendor-production/derivatives/flats/'+path,import.meta.url)))
  for(const {id,job,folder,format,name,mm:[w,h,d],copies,capacity,price} of kits){
    assert.equal(job.replace('/','__'),folder)
    const layers=scene.children.flatMap(g=>g.children.filter(o=>o.isInstancedMesh&&o.name.startsWith(name+' ')))
    if(format==='hang'){
      const flat=read('hang/'+folder+'/flat.json')
      assert.equal(flat.package_format_spec,'hang '+[w,h,d].join('x'))
      assert.deepEqual(flat.carrier_mm,{W:64,H:100})
    }else{
      const {params:p}=read('jobs/'+folder+'/dieline.json')
      assert.deepEqual([p.W,p.H,p.D??p.bubble_depth],[w,h,d])
      if(p.hang)assert.equal(p.hang,format)
    }
    assert.equal(layers.length,{hang:3,window:3,box:1,hole:2,tab:2}[format])
    for(const [j,copy] of copies.entries()){
      const b=new Box3()
      for(const layer of layers){
        const m=new Matrix4()
        layer.getMatrixAt(j,m)
        layer.geometry.computeBoundingBox()
        b.union(layer.geometry.boundingBox.clone().applyMatrix4(m))
      }
      const size=b.getSize(new Vector3())
      near(size.x,w/1000)
      near(size.y,h/1000+(format==='tab'?.032:0))
      near(size.z,d/1000)
      assert(b.min.z>.37&&b.max.z<club.bank.front&&b.min.y>.185&&b.max.y<.662,name)
      if(j)assert(copy[2]>=copies[j-1][2])
      b.translate(layers[0].parent.position)
      assert(boxes.every(other=>!b.intersectsBox(other)),name)
      boxes.push(b)
    }
    const check=n=>layers.forEach(o=>assert.equal(o.count,n))
    for(let n=capacity;n;n--){check(n);assert(cart.take(id))}
    check(0)
    assert(!cart.take(id))
    assert.equal(cart.undo().id,id)
    check(1)
    assert(cart.take(id))
    total+=capacity*price
  }
  assert.equal(boxes.length,36)
  assert.equal(cart.pay().total,total)
  cart.restock()
  for(const kit of kits)assert.equal(cart.available(kit.id),kit.capacity)
})

test('moving parts clear the ledge, backboard, aisle and neighboring samples',()=>{
  const {scene,get,play,draw,cart}=visit()
  for(const s of scene.children)s.position.set(0,0,0)
  for(let cycle=0;cycle<4;cycle++){
    kits.forEach((_,i)=>play(i))
    for(const dt of [0,.19,.33,.47,.59,.71,.846,.997,1.12,1.33,1.52]){
      draw(2*cycle+dt)
      scene.updateMatrixWorld()
      for(const {name,u,width} of kits){
        const {min,max}=new Box3().setFromObject(get(name+' sample'),true)
        assert(min.x>u-width/2&&max.x<u+width/2,name+' sides')
        assert(min.y>=deck-.0001&&max.y<1.949,name+' ledge')
        assert(min.z>.237&&max.z<club.bank.front,name+' lip')
      }
    }
  }
  assert.equal(cart.size,0)
})

test('the shelter pivots, the trail lines up and the stone cook takes all four props',()=>{
  const {get,play,draw,sounds}=visit()
  const canvas=get('Arrowhead • stretched canvas').geometry.attributes.position
  const foot=canvas.getX(0),peak=canvas.getZ(canvas.count-9)
  const mug=get('Campoodle • twist mug')
  assert(mug.rotation.y>.6)
  for(const i of [0,1,1,2])play(i)
  assert.equal(sounds.length,3)
  draw(.47)
  assert(mug.rotation.y>0&&mug.rotation.y<.6)
  assert(canvas.getZ(canvas.count-9)>peak)
  draw(1.28)
  near(canvas.getX(0),foot)
  near(mug.rotation.y,0)
  assert(canvas.getZ(canvas.count-9)>230)
  for(const [i,prop] of ['jar','loaf','skillet','spoon'].entries()){
    if(i){play(2);draw(1.28+i*1.16)}
    assert(get('Flipstone • '+prop).visible)
    assert.equal(get('Flipstone • stone wedge').position.y<490,i===2)
  }
})

test('the beacon connects three symbols before trading its blue and orange route plates',()=>{
  const {get,play,draw}=visit()
  const line=get('Bunker Boy • through route'),a=get('Bunker Boy • blue route'),b=get('Bunker Boy • orange route')
  assert(!line.visible)
  play(3);draw(.338)
  assert(!line.visible)
  draw(1.12)
  assert(line.visible)
  for(let i=1;i<=3;i++)near(get('Bunker Boy • symbol '+i).position.x,-53)
  assert(a.position.x<b.position.x)
  play(3);draw(1.633)
  assert(b.position.z>a.position.z+89)
  draw(2.29)
  assert(a.position.x>b.position.x)
  play(3);draw(3.56)
  assert(a.position.x<b.position.x&&!line.visible)
})

test('the zipper opens before the guide rises and the lamp reveals pairs in order',()=>{
  const {get,play,draw}=visit()
  const book=get('Ravine • pocket insert'),zip=get('Ravine • brass slider')
  const one=get('Nightcrawler • lime tracks 1'),four=get('Nightcrawler • lime tracks 4')
  assert(!one.visible&&!four.visible)
  play(4);play(6);draw(.738)
  assert(zip.position.x<0&&book.position.y<180)
  assert(one.visible&&!four.visible)
  draw(1.6)
  assert(book.position.y>411&&get('Ravine • canyon pocket').rotation.x>.2)
  assert(four.visible&&get('Nightcrawler • floating double loop').position.z>52)
  play(4);play(6);draw(3.3)
  assert(zip.position.x>200&&book.position.y<180&&!one.visible)
})

test('reduced motion seats each map fold immediately and never advances the sale',()=>{
  const {get,demos,play,sounds,cart}=visit({reduced:true})
  const eye=get('Vitreel • glass eye'),fold=get('Vitreel • folded corner')
  assert(!eye.visible)
  play(5)
  near(fold.quaternion.w,0)
  assert(eye.visible&&eye.scale.x<.4)
  play(5)
  assert(eye.scale.x>.9&&get('Vitreel • shard 6').scale.x>1)
  play(5)
  near(fold.quaternion.w,1)
  assert(!eye.visible)
  for(const [i,{actions}] of kits.entries())for(const [j] of actions.entries()){
    assert.equal(demos[i].label,actions[j])
    play(i)
  }
  assert.equal(sounds.length,kits.reduce((n,k)=>n+k.actions.length,3))
  assert.equal(cart.size,0)
})
