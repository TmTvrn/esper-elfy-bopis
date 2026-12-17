import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {sportsWall} from '../floor/sports-wall.js'
import {STEP} from '../floor/levels.js'
import feature,{bank,packs,stamps,trials} from '../floor/glidebay-feature.js'
import {cartEye} from '../floor/shot-framing.js'
import {basket,shelfPitch,shopTarget} from '../floor/shop.js'
import {guideAim,guideIndex,guideMatches} from '../floor/product-guide.js'

const three=new URL('../../../../game/node_modules/three/',import.meta.url)
const hooks=registerHooks({resolve(id,ctx,next){
  const path=id==='three'?'build/three.module.js':id.startsWith('three/addons/')?'examples/jsm/'+id.slice(13):null
  return path?{url:new URL(path,three).href,shortCircuit:true}:next(id,ctx)
}})
const {Box3,Group,Matrix4,Mesh,Raycaster,Vector3}=await import('three')
const {default:build}=await import('../floor/glidebay-live.js')
hooks.deregister()
const near=(a,b,d=.001)=>assert.ok(Math.abs(a-b)<d,a+' should be near '+b)
const read=path=>readFileSync(new URL(path,import.meta.url))
const box=o=>new Box3().setFromObject(o,true)
function display({fixed=false,reduced=false}={}){
  const scene=new Group(),banks=[],sounds=[],cart=basket(),catalog=new Map()
  const shop=fixed?null:{register(bank,items,update){
    banks.push(bank)
    for(const item of items){
      cart.stock(item.id,item,n=>update(item.id,n))
      catalog.set(item.id,item)
    }
  }}
  const draw=build({scene,track(){},shop,reduced,bus:{emit(type,notes){
    assert.equal(type,'sound')
    sounds.push(notes)
  }}})
  const get=name=>scene.getObjectByName(name)
  const part=name=>new Mesh(get(name).geometry,get(name).material)
  const guide=()=>guideIndex({banks,stops:new Map(),catalog,cart})
  return {scene,get,part,draw,banks,cart,guide,sounds,play:i=>banks[0].slots[i].demo()}
}

test('five repeated box fronts give way to the trial. All 031 subjects, the court and the overhead game remain',()=>{
  const prints=[],figures=[],labels=[]
  sportsWall.build({box(){},put(){},ball(){},logo(){},figure:id=>figures.push(id),
    art:(id,u,h)=>prints.push({id,u,h}),label:title=>labels.push(title.replace('\n',' '))})
  assert.equal(sportsWall.x,bank.x)
  assert.equal(sportsWall.z,bank.z)
  assert.deepEqual(prints.map(p=>p.id),['031-08','031-06','031-17','031-11','031-16'])
  assert(prints.slice(0,3).every(({u})=>u<-2.25||u>1.5))
  assert.deepEqual(figures,['mitt_bolide','orbit_raver','mitt_bolide','orbit_raver'])
  for(const label of ['GRAB  A  BALL','PLAY  BEYOND  GRAVITY','GALACTIC  SHOWDOWN','BANK','CLIP','LIFT',
    ...packs.map(p=>p.name.toUpperCase()+'  $'+p.price)])assert(labels.includes(label))
})

test('each full six-sided carton, window card and emblem retains its own artwork and geometry',()=>{
  const {part}=display(),webp=read('../prints/vendors/glidebay.webp')
  assert.equal(webp.toString('ascii',8,16),'WEBPVP8L')
  const size=webp.readUInt32LE(21)
  assert.deepEqual([(size&16383)+1,((size>>>14)&16383)+1],[2048,1728])
  const regions=[]
  function register([x,y,w,h]){
    assert(x>0&&y>0&&x+w<2048&&y+h<1728)
    assert(regions.every(([a,b,c,d])=>a+c<x||a>x+w||b+d<y||b>y+h))
    regions.push([x,y,w,h])
  }
  for(const p of packs){
    const folder='../studies/claude/vendor-production/derivatives/flats/jobs/'+p.source+'/'
    const {faces}=JSON.parse(read(folder+'atlas.json')),flat=JSON.parse(read(folder+'flat.json'))
    const skin=part(p.name+(p.slot?' card':' carton'))
    assert.deepEqual(flat.package_mm,[p.w,p.h,p.d])
    assert.deepEqual(flat.package_mm,box(skin).getSize(new Vector3()).toArray())
    assert.deepEqual(p.slot,flat.dieline.hang[0]?.bbox)
    assert.deepEqual(p.window,flat.window_spec?.split(',').map(Number))
    const {uv}=skin.geometry.attributes
    for(const [side,meta] of Object.entries(faces)){
      assert.deepEqual(p[side],meta.rect_px)
      const [l,t,w,h]=p[side],x=p.ox+l/2,y=(p.oy??0)+t/2
      register([x,y,w/2,h/2])
      let found=0
      for(let j=0;j<uv.count;j++){
        const u=uv.getX(j)*2048,v=(1-uv.getY(j))*1728
        if(u>=x-.001&&u<=x+w/2+.001&&v>=y-.001&&v<=y+h/2+.001)found++
      }
      assert(found>=4,p.name+' '+side)
    }
  }
  for(const [key,rect] of Object.entries(stamps)){
    register(rect)
    const {uv}=part(key+' badge').geometry.attributes
    near(uv.getX(0)*2048,rect[0]);near((1-uv.getY(0))*1728,rect[1])
  }
  assert.equal(regions.length,17)
})

test('the guard card is punched through both layers. Both shell faces sit just behind the film',()=>{
  const {part}=display(),p=packs[1]
  const card=part('Glide Shells card'),film=part('Glide Shells film'),inside=part('Glide Shells insert')
  const ray=(o,x,y)=>new Raycaster(new Vector3(x,y,36),new Vector3(0,0,-1)).intersectObject(o)[0]?.point.z
  near(ray(card,29,286),20)
  assert.equal(ray(card,0,1000*(p.peg-p.base)),undefined)
  const window=box(film),[x,y,w,h]=p.window
  near(window.min.x,x-p.w/2);near(window.max.y,p.h-y)
  near(window.max.x-window.min.x,w);near(window.max.y-window.min.y,h)
  for(const y of [134,165]){
    assert.equal(ray(card,0,y),undefined)
    near(ray(film,0,y),19.88)
    assert(ray(inside,0,y)>6&&ray(inside,0,y)<19)
  }
})

test('both heights hit all six guide stops from the clear space between Flick court and the stadium',()=>{
  const {banks,guide}=display(),{stop}=feature
  for(const s of buildFloor().world.solids)if(s.maxY>.05&&s.minY<PLAYER.height)
    assert(stop.x<s.minX-.71||stop.x>s.maxX+.71||stop.z<s.minZ-.71||stop.z>s.maxZ+.71,s.area)
  const {groups}=guide()
  assert.equal(groups[0].rows.length,6)
  assert.equal(shopTarget(banks,stop,PLAYER.eyeHeight).label,trials[1].label)
  for(const [i,key] of ['carving','gloss garage','scooter'].entries())
    assert.equal(guideMatches(groups,key,'stock')[0].rows[0].id,packs[i].id)
  for(const row of groups[0].rows)for(const eye of [PLAYER.eyeHeight,cartEye]){
    const p={...stop,...guideAim(row,eye)},hit=shopTarget(banks,p,eye)
    assert.equal(hit.u,row.slot.u)
    assert.equal(hit.id,row.id)
    assert.equal(typeof hit.demo==='function',row.demo)
    assert(Math.abs(p.pitch)<PLAYER.maxPitch)
    const pitch=shelfPitch(banks,p,eye,cartEye)
    const bent=shopTarget(banks,{...p,pitch},cartEye)
    assert.equal(bent.u,row.slot.u);assert.equal(bent.id,row.id)
    assert.equal(shopTarget(banks,{...p,y:STEP},eye),undefined)
    assert.equal(shopTarget(banks,{...p,z:45.6},eye),undefined)
  }
})

test('the eleven take-home packs fit their stacks and every part disappears, returns and restocks together',()=>{
  const {cart,get,play}=display({reduced:true}),units=[]
  for(const {id,name,slot,capacity,copies} of packs){
    const parts=(slot?['card','insert','film']:['carton']).map(key=>get(name+' '+key))
    for(const [i,origin] of copies.entries()){
      const unit=new Box3(),pose=new Matrix4()
      for(const mesh of parts){
        mesh.getMatrixAt(i,pose)
        const pos=new Vector3().setFromMatrixPosition(pose).toArray()
        origin.forEach((v,k)=>near(v,pos[k]))
        mesh.geometry.computeBoundingBox()
        unit.union(mesh.geometry.boundingBox.clone().applyMatrix4(pose))
      }
      assert(unit.min.z>.48&&unit.max.z<bank.front&&unit.min.y>.225&&unit.max.y<.84)
      assert(units.every(b=>!b.intersectsBox(unit)))
      units.push(unit)
    }
    parts.push(get(name+' count'))
    for(let n=capacity;n>0;n--){
      for(const mesh of parts)assert.equal(mesh.count,n)
      assert(cart.take(id))
    }
    assert(!cart.take(id))
    for(const mesh of parts)assert.equal(mesh.count,0)
  }
  assert.equal(units.length,11)
  for(const i of [0,1,2])play(i)
  near(get('Zoomkin lift').position.y,142)
  near(get('Nose shell').position.x,-121)
  assert(get('Lime tip').material.emissive.g>.9)
  assert.equal(cart.ticket().total,284)
  assert.equal(cart.undo().id,'zoomkin')
  assert.equal(cart.pay().total,245)
  cart.restock()
  for(const p of packs)assert.equal(get(p.name+' count').count,p.capacity)
})

test('the board banks over its shadow, the rear guard turns before it seats and the rings leave the plinth',()=>{
  const {scene,draw,play,get,sounds,cart}=display(),shelf=scene.children[0]
  shelf.position.set(0,0,0);shelf.rotation.y=0
  const board=get('Carving board'),glow=get('Lime tip').material.emissive
  const nose=get('Nose shell'),tail=get('Tail shell'),ride=get('Zoomkin lift')
  const ring=get('Lift pads and lamp'),reflection=get('Pad reflections'),shadow=get('Scooter shadow')
  const gap=()=>box(ring).min.y-box(reflection).max.y
  scene.updateMatrixWorld(true)
  const floor=box(shadow).min.y,dark=glow.g,air=gap()
  assert(air>.016)
  near(ride.position.y,77)
  near(board.rotation.x,-1.249)
  near(tail.rotation.y,Math.PI)
  for(const i of [0,1,2]){play(i);play(i)}
  draw(.355)
  near(nose.position.x,-174);near(tail.position.x,174)
  assert(tail.rotation.y<Math.PI/2&&tail.rotation.y>0)
  for(let i=0;i<=28;i++){
    draw(.38+i*.061)
    scene.updateMatrixWorld(true)
    for(const {label,u,w} of trials){
      const {min,max}=box(get(label))
      assert(min.x>u-w/2+.01&&max.x<u+w/2-.01,label)
      assert(min.y>.269&&max.y<.847,label)
      assert(min.z>1.15&&max.z<1.536,label)
    }
    assert(box(get('Arc Forge deck')).min.y>.58)
    assert(gap()>.016)
    near(box(shadow).min.y,floor)
  }
  assert.equal(sounds.length,3)
  assert.equal(cart.ticket().total,0)
  near(nose.position.x,-121);near(tail.position.x,121);near(tail.rotation.y,0)
  near(board.rotation.x,-.841)
  assert(glow.g>dark+.8)
  assert(gap()>air+.06)
  for(const i of [0,1,2])play(i)
  draw(4.31)
  scene.updateMatrixWorld(true)
  near(board.rotation.x,-1.249);near(tail.rotation.y,Math.PI);near(gap(),air)
  near(glow.g,dark)
})

test('the fixed tableau holds its bank and the reduced-motion switch moves each part on the first press',()=>{
  const still=display({fixed:true}),quiet=display({reduced:true})
  const shelf=still.get('Hover scooter'),before=box(shelf)
  still.draw(1.4)
  assert(before.equals(box(shelf)))
  near(still.get('Zoomkin lift').position.y,142)
  for(const i of [0,1,2])quiet.play(i)
  near(quiet.get('Zoomkin lift').position.y,142)
  near(quiet.get('Nose shell').position.x,-121)
  near(quiet.get('Carving board').rotation.x,-.841)
  for(const i of [0,1,2])quiet.play(i)
  near(quiet.get('Zoomkin lift').position.y,77)
  near(quiet.get('Nose shell').position.x,-174)
  near(quiet.get('Carving board').rotation.x,-1.249)
})
