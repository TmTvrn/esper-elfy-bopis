import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {cartEye} from '../floor/shot-framing.js'
import {basket,shopTarget,shelfPitch} from '../floor/shop.js'
import {guideIndex,guideAim} from '../floor/product-guide.js'
import {puzzleWall} from '../floor/puzzle-wall.js'
import lockworks,{lockBank,controls} from '../floor/lockworks-feature.js'
import {inspectionTarget} from '../floor/inspect.js'
import feature,{book,buttons,pages} from '../floor/finders-feature.js'
import {slugs,plates,sheetWidth,sheetHeight} from '../floor/finders-shelf-layout.js'

const three=new URL('../../../../game/node_modules/three/',import.meta.url)
const hooks=registerHooks({resolve(id,ctx,next){
  const path=id==='three'?'build/three.module.js':id.startsWith('three/addons/')?'examples/jsm/'+id.slice(13):null
  return path?{url:new URL(path,three).href,shortCircuit:true}:next(id,ctx)
}})
const {Box3,Group,Raycaster,Vector3}=await import('three')
const {default:build}=await import('../floor/finders-live.js')
hooks.deregister()

function shopFloor(reduced=false){
  const scene=new Group(),banks=[],catalog=new Map(),stops=new Map(),cart=basket()
  const opened=[],events=new Map(),bus={on:(event,fn)=>events.set(event,fn)}
  const shop={register(b,goods,show,stop){
    banks.push(b)
    stops.set(b,stop)
    for(const good of goods){
      catalog.set(good.id,good)
      cart.stock(good.id,good,n=>show(good.id,n))
    }
  }}
  const tick=build({scene,shop,reduced,bus,track(){}},(_,options)=>opened.push(options))
  const root=scene.getObjectByName(feature.stop.name)
  root.updateMatrixWorld(true)
  const guide=()=>guideIndex({banks,stops,catalog,cart})
  const get=name=>root.getObjectByName(name)
  return {root,banks,tick,get,cart,opened,guide,slots:banks[0].slots,start:()=>events.get('start')()}
}

test('the desk stays in the old five facing opening with both original prints and the vault above intact',t=>{
  const art=[]
  puzzleWall.build({box(){},put(){},ball(){},logo(){},figure(){},label(){},art:(id,u)=>art.push([id,u])})
  const remaining=art.filter(([id])=>['019-10','019-11'].includes(id))
  assert.deepEqual(remaining.map(([id])=>id),['019-10','019-10','019-11','019-10'])
  for(const [,u] of remaining)assert.ok(Math.abs(u-3.071)>1.09)
  const {root}=shopFloor()
  root.position.set(0,0,0)
  root.rotation.y=0
  const bounds=new Box3().setFromObject(root,true)
  assert.ok(bounds.min.x>-.911&&bounds.max.x<.911)
  assert.ok(bounds.min.y>=.24&&bounds.max.y<1.19)
  assert.ok(bounds.max.z<1.65)
  let triangles=0
  root.traverse(o=>{if(o.geometry)triangles+=(o.geometry.index.count/3)*(o.isInstancedMesh?o.instanceMatrix.count:1)})
  let draws=0
  root.traverse(o=>{if(o.isMesh)draws++})
  t.diagnostic(draws+' shelf meshes, '+triangles+' triangles at full stock and nine lamps')
})

test('every key, the open spread and the collector edition are reachable at both eye heights',()=>{
  const {banks,guide,slots}=shopFloor()
  const {stop}=feature,eye=PLAYER.eyeHeight
  const player={...stop,pitch:shelfPitch(banks,stop,eye,cartEye)}
  assert.equal(shopTarget(banks,stop,eye).demo,slots[0].demo)
  assert.equal(shopTarget(banks,player,cartEye).demo,slots[0].demo)
  const {groups}=guide()
  assert.equal(groups.length,1)
  assert.equal(groups[0].rows.length,11)
  for(const row of groups[0].rows)for(const height of [eye,cartEye]){
    const aimed={...stop,...guideAim(row,height)}
    const hit=shopTarget(banks,aimed,height)
    assert.equal(hit.id,row.id)
    assert.equal(hit.demo,row.slot.demo)
    assert.ok(Math.abs(aimed.pitch)<PLAYER.maxPitch)
  }
  assert.equal(shopTarget(banks,{...stop,y:0},eye),undefined)
  for(const s of buildFloor().world.solids)if(s.maxY>stop.y+.05&&s.minY<stop.y+PLAYER.height){
    const d=Math.hypot(Math.max(0,s.minX-stop.x,stop.x-s.maxX),Math.max(0,s.minZ-stop.z,stop.z-s.maxZ))
    assert.ok(d>1,s.area)
  }
})

test('the shelf remembers discoveries through a close and another visit during the same run',()=>{
  for(const reduced of [false,true]){
    const {slots,tick,start,get,opened,cart}=shopFloor(reduced)
    const ring=get('Finders • travelling magnifier'),lights=get('Keepers • lit keys')
    assert.equal(lights.count,0)
    slots[0].demo()
    assert.deepEqual(opened[0].found,[])
    assert.equal(opened[0].index,undefined)
    opened[0].finished({index:4,found:[4],complete:false})
    assert.equal(lights.count,1)
    assert.match(slots[5].label,/Found/)
    const destination=buttons[4].u*1000
    tick(.285)
    if(reduced)assert.equal(ring.position.x,destination)
    else assert.ok(ring.position.x>buttons[1].u*1000&&ring.position.x<destination)
    tick(.6)
    assert.equal(ring.position.x,destination)
    slots[7].demo()
    assert.deepEqual(opened[1].found,[4])
    assert.equal(opened[1].index,6)
    opened[1].finished({index:6,found:[4,6],complete:false})
    assert.equal(lights.count,2)
    for(let i=0;i<pages.length;i++){
      slots[i+1].demo()
      const call=opened.at(-1)
      assert.equal(call.index,i)
      call.finished({index:i,found:[...call.found,i]})
    }
    assert.match(slots[0].label,/complete collection/)
    assert.equal(lights.count,9)
    assert.equal(cart.size,0)
    start()
    slots[0].demo()
    assert.equal(lights.count,0)
    assert.deepEqual(opened.at(-1).found,[])
    assert.equal(ring.position.x,buttons[1].u*1000)
  }
})

test('all four copies can sell, return or restock independently of a solved page',()=>{
  const {cart,get,slots,opened}=shopFloor()
  const shelf=get('Finders and Keepers • collector books')
  for(let i=4;i>0;i--){
    assert.equal(i,shelf.count)
    assert.ok(cart.take(book.id))
  }
  assert.equal(shelf.count,0)
  assert.ok(!cart.take(book.id))
  slots[4].demo()
  opened.at(-1).finished({index:3,found:[3]})
  assert.equal(cart.ticket().total,56)
  assert.equal(cart.undo().id,book.id)
  assert.equal(shelf.count,1)
  assert.equal(cart.pay().total,42)
  cart.restock()
  assert.equal(shelf.count,4)
  assert.match(slots[4].label,/Found/)
})

test('the open print and all nine matching clues fit the shelf atlas with their declared aspect',()=>{
  const file=readFileSync(new URL('../prints/vendors/finders-shelf.webp',import.meta.url))
  assert.equal(file.toString('ascii',8,12),'WEBP')
  assert.equal(slugs.length,buttons.length+1)
  for(const [i,[x,y,w,h]] of plates.entries()){
    assert.equal(w/h,i?1:2)
    assert.ok(x>=8&&y>=8&&x+w<=sheetWidth-8&&y+h<=sheetHeight-8)
    for(const [a,b,c,d] of plates.slice(0,i))assert.ok(x>=a+c+16||y>=b+d+16||x+w+16<=a||y+h+16<=b)
  }
})

test('the moving magnifier enlarges one unbroken picture and never samples a button',()=>{
  const {get,slots}=shopFloor(true)
  const glass=get('Finders • reading glass'),{position,uv}=glass.geometry.attributes
  const [x,y,w,h]=plates[0]
  let last=-Infinity
  for(let i=0;i<buttons.length;i++){
    slots[i+1].demo()
    const center=uv.getX(0)
    assert.ok(center>last)
    last=center
    for(let j=0;j<position.count;j++){
      const u=uv.getX(j)*sheetWidth,v=(1-uv.getY(j))*1024
      assert.ok(u>=x&&u<=x+w&&v>=y&&v<=y+h)
      const distance=(uv.getX(j)-center)*sheetWidth/w*1200
      assert.ok(Math.abs(distance*1.8-position.getX(j))<.001)
    }
  }
})

test('the four flanking prints can still be examined and the working locks keep their controls',()=>{
  const {root,banks}=shopFloor()
  const wall=buildFloor().extras.find(b=>b.title===puzzleWall.name&&b.z===puzzleWall.z)
  const prints=wall.prims.filter(p=>['019-10','019-11'].includes(p.source))
  assert.equal(prints.length,4)
  const locks={...lockBank,slots:[...lockBank.slots,...controls]}
  for(const eye of [PLAYER.eyeHeight,cartEye]){
    const {stop}=feature
    const viewer=new Vector3(stop.x,stop.y+eye,stop.z)
    for(const p of prints){
      const aim=new Vector3(wall.x-p.x,wall.y+p.y+p.h/2,wall.z-p.z).sub(viewer)
      const player={...stop,yaw:Math.atan2(-aim.x,-aim.z),pitch:Math.atan2(aim.y,Math.hypot(aim.x,aim.z))}
      assert.equal(inspectionTarget([wall],player,eye,false).p,p)
      assert.equal(shopTarget(banks,player,eye),undefined)
      const distance=aim.length()
      const ray=new Raycaster(viewer,aim.normalize(),0,distance)
      assert.equal(ray.intersectObject(root,true).length,0,p.source)
    }
    for(const slot of locks.slots){
      const {stop}=lockworks
      const aimed={...stop,...guideAim({bank:locks,stop,slot},eye)}
      assert.equal(shopTarget([...banks,locks],aimed,eye).u,slot.u)
    }
  }
})

test('the game opens on the scene printed on each physical key',async()=>{
  const {hunt,firstPage}=await import('../floor/finders-pages.js')
  assert.deepEqual(pages,hunt.map(p=>p.title))
  assert.deepEqual(slugs,[hunt[0].place,...hunt.map(p=>p.token)])
  const {slots,opened}=shopFloor()
  for(const {i} of hunt){
    slots[i+1].demo()
    const {index,found,finished}=opened.at(-1)
    assert.equal(firstPage(index,new Set(found)),i)
    finished({index,found:[...found,index]})
    slots[0].demo()
    const resume=opened.at(-1)
    assert.equal(firstPage(resume.index,new Set(resume.found)),(i+1)%hunt.length)
  }
})
