import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {cartEye} from '../floor/shot-framing.js'
import {basket,shopTarget} from '../floor/shop.js'
import {guideIndex,guideAim} from '../floor/product-guide.js'
import {benchY} from '../floor/coatroom-site.js'
import paint from '../floor/coatroom-feature.js'
import wax from '../floor/waxworks-feature.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Matrix4,Vector3}=await import('three')
const {default:coatroom}=await import('../floor/coatroom-live.js')
const {default:waxworks}=await import('../floor/waxworks-live.js')
hooks.deregister()
const kits=[...paint.kits,...wax.kits]
const near=(a,b)=>assert(Math.abs(a-b)<.0001,a+' near '+b)
function studio(reduced=false){
  const banks=[],stops=new Map(),catalog=new Map(),cart=basket(),scene=new Group(),sounds=[]
  const shop={register(bank,items,show,stop){
    banks.push(bank)
    stops.set(bank,stop)
    for(const item of items){
      catalog.set(item.id,item)
      cart.stock(item.id,item,n=>show(item.id,n))
    }
  }}
  const callbacks=[coatroom,waxworks].map(fn=>fn({scene,shop,reduced,track(){},
    bus:{emit(type,notes){assert.equal(type,'sound');sounds.push(notes)}}}))
  const demos=banks.flatMap(b=>b.slots.filter(s=>s.demo))
  return {scene,cart,banks,sounds,demos,get:n=>scene.getObjectByName(n),
    play:i=>demos[i].demo(),draw:t=>callbacks.forEach(fn=>fn(t)),guide:()=>guideIndex({banks,stops,catalog,cart})}
}

test('Vinyl Vault retains its aisle, endcaps, stock and both precise guide positions',()=>{
  const {world,bays,extras}=buildFloor(),bay=bays.find(b=>b.id==='38')
  const body=world.solids.find(o=>o.area===bay.title)
  assert(extras.find(e=>e.title===bay.title).prims.some(o=>o.source))
  for(const {stop,build} of [paint,wax]){
    near(stop.y,bay.y)
    const check=(x,y,z,w,h,d)=>{
      assert(x-w/2>body.minX&&x+w/2<body.maxX)
      assert(z-d/2>bay.z+bay.rear+.08&&z+d/2<body.maxZ)
      assert(y-h/2>=body.minY&&y+h/2<body.maxY)
    }
    build({box:check,label(title,x,y,z,a,w,h){check(x,y,z,w,h,0)}})
    for(const o of world.solids)if(o.minY<stop.y+PLAYER.height&&o.maxY>stop.y)
      assert(stop.x<o.minX-.71||stop.x>o.maxX+.71||stop.z<o.minZ-.71||stop.z>o.maxZ+.71,o.area)
  }
  const {banks,guide}=studio(),{groups}=guide()
  assert.deepEqual(groups.map(g=>g.rows.length),[6,6])
  for(const [i,{rows,stop}] of groups.entries()){
    assert.equal(shopTarget(banks,stop,PLAYER.eyeHeight).label,kits[3*i+1].label)
    for(const row of rows)for(const eye of [PLAYER.eyeHeight,cartEye]){
      const aim={...stop,...guideAim(row,eye)}
      const hit=shopTarget(banks,aim,eye)
      assert.equal(hit.bank,row.bank)
      assert.equal(hit.id,row.id)
      assert.equal(hit.label,row.slot.label)
      assert.equal(!!hit.demo,row.demo)
      for(const where of [{y:0},{z:39.1},{z:43.6}])assert(!shopTarget(banks,{...aim,...where},eye))
    }
  }
})

test('three cutouts follow the flat masters and their inserts travel with the box',()=>{
  const {cart,scene}=studio(),boxes=[]
  for(const {id,job,folder,name,copies,capacity,w,h,d,window} of kits){
    const path=new URL('../studies/claude/vendor-production/derivatives/flats/jobs/'+folder+'/dieline.json',import.meta.url)
    const {params:p}=JSON.parse(readFileSync(path))
    assert.equal(job.replace('/','__'),folder)
    assert.deepEqual([w,h,d],[p.W,p.H,p.D])
    assert.deepEqual(window,p.window?.split(',').map(Number))
    const layers=scene.children.flatMap(g=>g.children.filter(o=>o.isInstancedMesh&&o.name.startsWith(name+' ')))
    assert.equal(layers.length,window?3:1)
    const label=k=>layers.find(o=>o.name===name+' '+k)
    if(window){
      const t=label('window').geometry.attributes.position,bounds=new Box3()
      for(let i=4;i<t.count;i++)bounds.expandByPoint(new Vector3().fromBufferAttribute(t,i))
      near(bounds.min.x+w/2,window[0])
      near(h-bounds.max.y,window[1])
      near(bounds.max.x-bounds.min.x,window[2])
      near(bounds.max.y-bounds.min.y,window[3])
      assert.equal(label('carton').geometry.index.count,30)
    }
    for(const [j] of copies.entries()){
      const box=new Box3()
      for(const m of layers){
        const pose=new Matrix4()
        m.getMatrixAt(j,pose)
        m.geometry.computeBoundingBox()
        box.union(m.geometry.boundingBox.clone().applyMatrix4(pose))
      }
      const size=box.getSize(new Vector3())
      near(size.x,w/1000);near(size.y,h/1000);near(size.z,d/1000)
      assert(box.min.z>.061&&box.max.z<.647&&box.max.y<.667)
      box.translate(layers[0].parent.position)
      assert(boxes.every(b=>!box.intersectsBox(b)))
      boxes.push(box)
    }
    for(let n=capacity;n;n--){
      assert(cart.take(id))
      for(const m of layers)assert.equal(m.count,n-1)
    }
    assert(!cart.take(id))
    assert.equal(cart.undo().id,id)
    for(const m of layers)assert.equal(m.count,1)
    assert(cart.take(id))
  }
  assert.equal(boxes.length,36)
  assert.equal(cart.pay().total,550)
  cart.restock()
  for(const k of kits)assert.equal(cart.available(k.id),k.capacity)
})

test('all five cycles stay in their own studio, clear of the front lip and the top shelf',()=>{
  const {scene,get,play,draw,cart}=studio()
  for(const s of scene.children)s.position.set(0,0,0)
  for(let cycle=0;cycle<5;cycle++){
    kits.forEach((_,i)=>play(i))
    for(const dt of [0,.143,.262,.385,.554,.701,.859,.971,1.127,1.45]){
      draw(2*cycle+dt)
      scene.updateMatrixWorld()
      for(const {name,u,width} of kits){
        const {min,max}=new Box3().setFromObject(get(name+' sample'),true)
        assert(min.x>u-width/2&&max.x<u+width/2,name+' sides')
        assert(min.y>=benchY-.0001&&max.y<2.031,name+' shelf')
        assert(min.z>.06&&max.z<.646,name+' lip')
      }
    }
  }
  assert.equal(cart.size,0)
})

test('one wall at a time sits in the arch and the airbrush leaves progressive ribbons',()=>{
  const {get,play,draw,sounds}=studio()
  play(0);play(0);play(1)
  assert.equal(sounds.length,2)
  draw(.563)
  const coat=get('Precision • lacquer 1').geometry
  assert(coat.drawRange.count>0&&coat.drawRange.count<coat.index.count)
  assert(get('Precision • spray').visible)
  for(let i=1;i<=5;i++){
    if(i>1)play(0)
    draw(1.55*i)
    for(let j=0;j<5;j++)near(get('Coat Field • finish '+(j+1)).position.x,i%5===j?0:280)
  }
  assert(!get('Precision • spray').visible)
  assert.equal(coat.drawRange.count,coat.index.count)
  play(1);draw(10)
  assert(!get('Precision • lacquer 1').visible)
})

test('the lantern layers cross, then the drawing kit pairs each tool with its own stroke',()=>{
  const {get,play}=studio(true)
  const amber=get('Kiln & Line • amber band'),blue=get('Kiln & Line • cobalt band')
  play(2)
  assert(amber.visible&&!blue.visible)
  play(2)
  assert(blue.visible)
  play(2)
  assert(amber.rotation.z>0&&blue.rotation.z<0)
  play(2)
  assert(!amber.visible&&!blue.visible)
  for(let n=1;n<=4;n++){
    play(3)
    for(let j=1;j<=3;j++){
      assert.equal(get('Doodlevolt • mark '+j+'.0').visible,n<4&&j<=n)
      near(get('Doodlevolt • tool '+j).position.y,401)
    }
  }
})

test('the ribbed lid rolls seven stripes and the orange star seats before hatching',()=>{
  const {get,play,draw}=studio(),mark=get('Scribblepop • inner star'),hatch=get('Scribblepop • hatching')
  play(4);play(5);draw(1.26)
  const wheel=get('Paintpuddle • ribbed wheel')
  assert(!mark.visible&&!hatch.visible)
  play(4);play(5);draw(1.63)
  assert(wheel.rotation.x>0&&!mark.visible)
  draw(2.68)
  assert(mark.visible&&!hatch.visible)
  for(let j=1;j<=7;j++){
    const line=get('Paintpuddle • rib '+j)
    assert(line.visible&&line.geometry.drawRange.count===line.geometry.index.count)
  }
  play(5);play(4);draw(3.32)
  assert(hatch.visible&&hatch.geometry.drawRange.count<hatch.geometry.index.count)
  draw(4.12)
  assert.equal(hatch.geometry.drawRange.count,hatch.geometry.index.count)
  assert(!get('Paintpuddle • rib 1').visible)
  play(5);draw(5.22)
  assert(!mark.visible&&!hatch.visible)
})
