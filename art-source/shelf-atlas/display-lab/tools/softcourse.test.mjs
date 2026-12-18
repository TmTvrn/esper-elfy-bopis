import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {marbleGuild,marblePath} from '../floor/marble-shelf.js'
import {STEP} from '../floor/levels.js'
import feature,{bank,packs,stamps,trials} from '../floor/softcourse-feature.js'
import {cartEye} from '../floor/shot-framing.js'
import {basket,shelfPitch,shopTarget} from '../floor/shop.js'
import {guideAim,guideIndex,guideMatches} from '../floor/product-guide.js'

const three=new URL('../../../../game/node_modules/three/',import.meta.url)
const hooks=registerHooks({resolve(id,ctx,next){
  const path=id==='three'?'build/three.module.js':id.startsWith('three/addons/')?'examples/jsm/'+id.slice(13):null
  return path?{url:new URL(path,three).href,shortCircuit:true}:next(id,ctx)
}})
const {Box3,Group,Matrix4,Mesh,Raycaster,Vector3}=await import('three')
const {default:build}=await import('../floor/softcourse-live.js')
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

test('the two original cartons frame the lower bench without changing the rails, marbles or figures',()=>{
  const art=[],figures=[],runs=[],signs=[]
  marbleGuild({box(){},put(){},ball(){},logo(){},marbles:(...p)=>runs.push(p),
    art:(id,u)=>art.push([id,u]),figure:id=>figures.push(id),label:title=>signs.push(title)})
  assert.deepEqual(art,[['007-01',-1.8425],['007-02',1.8425]])
  assert.deepEqual(figures,['phial','tithe_magnate','brother_null','plumb_deepwell','roe'])
  assert.equal(runs[0][0],marblePath)
  assert.equal(runs[0][1],.081)
  assert.equal(runs[0][2].length,12)
  for(const title of ['PEEL','PAIR','ROLL',...packs.map(p=>p.name.toUpperCase()+'  $'+p.price)])
    assert(signs.includes(title))
  const bay=buildFloor().bays.find(({id})=>id==='29')
  near(bank.x,bay.x);near(bank.z,bay.z+bay.rear+.087);near(Math.cos(bank.yaw),-Math.cos(bay.ry))
})

test('fourteen package panels and three marks fit one lossless sheet with no shared pixels',()=>{
  const {part}=display(),webp=read('../prints/vendors/softcourse.webp')
  assert.equal(webp.toString('ascii',8,16),'WEBPVP8L')
  const size=webp.readUInt32LE(21)
  assert.deepEqual([(size&16383)+1,((size>>>14)&16383)+1],[2048,1024])
  const regions=[]
  function region([x,y,w,h]){
    assert(x>0&&y>0&&x+w<2048&&y+h<1024)
    assert(regions.every(([l,t,a,b])=>l+a<x||x+w<l||t+b<y||y+h<t))
    regions.push([x,y,w,h])
  }
  for(const [i,p] of packs.entries()){
    const path='../studies/claude/vendor-production/derivatives/flats/jobs/'+p.source+'/'
    const {faces}=JSON.parse(read(path+'atlas.json')),flat=JSON.parse(read(path+'flat.json'))
    assert.deepEqual(flat.package_mm,[p.w,p.h,p.d])
    assert.deepEqual(p.slot,flat.dieline.hang[0]?.bbox)
    assert.deepEqual(p.window,flat.window_spec?.split(',').map(Number))
    const panel=part(p.name+(p.slot?' card':' carton'))
    assert.deepEqual(box(panel).getSize(new Vector3()).toArray(),flat.package_mm)
    const {position:v,uv:t,normal:n}=panel.geometry.attributes
    const used=new Set()
    for(let j=0;j<t.count;j++){
      const x=v.getX(j),y=v.getY(j),z=v.getZ(j)
      const [side,u,w]=n.getZ(j)>.9?['front',x/p.w,y/p.h]:
        n.getZ(j)<-.9?['back',-x/p.w,y/p.h]:
        n.getX(j)>.9?['right',-z/p.d,y/p.h]:n.getX(j)<-.9?['left',z/p.d,y/p.h]:
        n.getY(j)>.9?['top',x/p.w,.5-z/p.d]:['bottom',x/p.w,.5+z/p.d]
      assert.deepEqual(p[side],faces[side].rect_px)
      const [l,a,b,c]=p[side]
      const rect=i===1&&side==='bottom'?stamps.sole:[p.ox+l/2,a/2,b/2,c/2]
      if(!used.has(side))region(rect)
      used.add(side)
      near(t.getX(j)*2048,rect[0]+(.5+u)*rect[2])
      near((1-t.getY(j))*1024,rect[1]+(1-w)*rect[3])
    }
    assert.equal(used.size,Object.keys(faces).length)
  }
  for(const key of ['jelly','bramble','foam'])region(stamps[key])
  assert.equal(regions.length,17)
})

test('the peg passes through the hanger and the foam channels and ball sit behind the window',()=>{
  const {part}=display(),pack=packs[0]
  const hit=(o,x,y)=>new Raycaster(new Vector3(x,y,210),new Vector3(0,0,-1)).intersectObject(o)[0]?.point.z
  const card=part('Asphalt Jelly card'),y=(pack.peg-pack.base)*1000
  for(const x of [-9,0,9])assert.equal(hit(card,x,y),undefined)
  near(hit(card,24,y),15)
  const body=part('Foamline carton'),film=part('Foamline film'),tray=part('Foamline tray')
  const [l,t,w,h]=packs[2].window
  const b=box(film)
  near(b.min.x,l-150);near(b.max.y,271-t);near(b.max.x-b.min.x,w);near(b.max.y-b.min.y,h)
  assert(box(tray).max.z<b.min.z)
  for(const [x,y] of [[-61,198],[39,133],[60,195]]){
    assert.equal(hit(body,x,y),undefined)
    near(hit(film,x,y),184.88)
    assert(hit(tray,x,y)>140)
  }
  near(hit(body,-115,161),185)
})

test('both shopper heights reach the six samples and products from the new stop and cannot buy through the bay',()=>{
  const {banks,guide}=display(),{stop}=feature
  for(const s of buildFloor().world.solids)if(s.maxY>.05&&s.minY<PLAYER.height)
    assert(stop.x<s.minX-.71||stop.x>s.maxX+.71||stop.z<s.minZ-.71||stop.z>s.maxZ+.71,s.area)
  const {groups}=guide()
  assert.equal(groups[0].rows.length,6)
  assert.equal(shopTarget(banks,stop,PLAYER.eyeHeight).label,trials[1].label)
  for(const [i,key] of ['gel','stepping','roll track'].entries())
    assert.equal(guideMatches(groups,key,'stock')[0].rows[0].id,packs[i].id)
  for(const row of groups[0].rows)for(const eye of [PLAYER.eyeHeight,cartEye]){
    const p={...stop,...guideAim(row,eye)},hit=shopTarget(banks,p,eye)
    assert.equal(hit.u,row.slot.u)
    assert.equal(hit.id,row.id)
    assert.equal(typeof hit.demo==='function',row.demo)
    assert(Math.abs(p.pitch)<PLAYER.maxPitch)
    const pitch=shelfPitch(banks,p,eye,cartEye)
    assert.equal(shopTarget(banks,{...p,pitch},cartEye).u,row.slot.u)
    assert.equal(shopTarget(banks,{...p,y:STEP},eye),undefined)
    assert.equal(shopTarget(banks,{...p,z:37.15},eye),undefined)
  }
})

test('taking every kit clears its separate packaging layers and marks while the samples still work',()=>{
  const {play,cart,get}=display({reduced:true})
  const units=[]
  for(const p of packs){
    const {id,name,capacity,copies}=p
    const keys=p.slot?['card','rim']:p.window?['carton','tray','film']:['carton']
    const pieces=keys.map(key=>get(name+' '+key))
    const count=n=>{for(const mesh of [...pieces,get(name+' count')])assert.equal(mesh.count,n)}
    for(const [i,origin] of copies.entries()){
      const pose=new Matrix4(),unit=new Box3()
      for(const mesh of pieces){
        mesh.getMatrixAt(i,pose)
        const pos=new Vector3().setFromMatrixPosition(pose).toArray()
        origin.forEach((v,j)=>near(v,pos[j]))
        mesh.geometry.computeBoundingBox()
        unit.union(mesh.geometry.boundingBox.clone().applyMatrix4(pose))
      }
      assert(unit.min.z>.13&&unit.max.z<bank.front&&unit.min.y>.1&&unit.max.y<.65)
      assert(units.every(b=>!b.intersectsBox(unit)))
      units.push(unit)
    }
    for(let n=capacity;n>0;n--){count(n);assert(cart.take(id))}
    count(0)
    assert(!cart.take(id))
  }
  assert.equal(units.length,8)
  for(const i of [0,1,2])play(i)
  near(get('Splat 1').position.y,-167);near(get('Violet stone').position.x,-97)
  near(get('Roll Track ball').position.x,238)
  assert.equal(cart.ticket().total,120)
  assert.equal(cart.undo().id,packs[2].id)
  assert.equal(cart.pay().total,102)
  cart.restock()
  for(const p of packs)assert.equal(get(p.name+' count').count,p.capacity)
})

test('all five splats bend and land in their own wells, then return to their original road positions',()=>{
  const {draw,get,play}=display()
  const gels=Array.from({length:5},(_,i)=>get('Splat '+(i+1)))
  const from=gels.map(g=>g.position.clone())
  const shape=g=>Array.from(g.geometry.attributes.position.array)
  const flat=shape(gels[0])
  play(0)
  draw(.474)
  assert(gels[4].position.y<0)
  near(gels[0].position.y,from[0].y)
  draw(1.697)
  assert.notDeepEqual(shape(gels[0]),flat)
  draw(2.3)
  for(const [i,g] of gels.entries()){
    near(g.position.x,(i-2)*97)
    near(g.position.y,-167)
    near(g.position.z,19)
  }
  assert.deepEqual(shape(gels[0]),flat)
  play(0)
  draw(4.65)
  assert.deepEqual(gels.map(g=>g.position),from)
})

test('the violet stone lifts clear before the clasp swings, and the orange dovetail joins before release',()=>{
  const {get,draw,play}=display()
  const stone=get('Violet stone'),latch=get('Bramble clasp')
  const ball=get('Roll Track ball'),ramp=get('Orange channel')
  near(stone.position.x,145)
  near(latch.rotation.z,-Math.PI/2)
  near(ramp.position.x,43)
  play(1);play(2)
  draw(.427)
  near(ramp.position.x,0);near(ramp.position.y,0);near(ball.position.x,-231)
  draw(.56)
  assert(stone.position.z>73&&stone.position.x<32)
  near(latch.rotation.z,-Math.PI/2)
  draw(.98)
  near(stone.position.x,-97);near(stone.position.y,78)
  near(latch.rotation.z,-Math.PI/2)
  draw(1.221)
  assert(ball.position.x>19&&ball.position.x<158)
  assert(ball.rotation.z<-7)
  draw(1.9)
  near(latch.rotation.z,0)
  near(ball.position.x,238);near(ball.position.y,-162)
  play(1);play(2)
  draw(3.91)
  near(stone.position.x,145)
  near(ramp.position.x,43)
  near(ball.position.x,-231)
})

test('all animated poses stay inside the lower bench and repeated presses wait for their own sample',()=>{
  const {draw,get,scene,play,sounds}=display()
  scene.children[0].position.set(0,0,0)
  for(const i of [0,1,2]){play(i);play(i)}
  for(let i=0;i<=32;i++){
    draw(i*.072)
    scene.updateMatrixWorld(true)
    for(const {label,u,w} of trials){
      const {min,max}=box(get(label))
      assert(min.x>u-w/2+.01&&max.x<u+w/2-.01,label)
      assert(min.y>.114&&max.y<.633,label)
      assert(min.z>.32&&max.z<.648,label)
    }
  }
  assert.equal(sounds.length,3)
  for(const notes of sounds)for(const note of notes)assert(note.length===5&&note.every(Number.isFinite)&&note[3]<.3)
  const fixed=display({fixed:true})
  const x=fixed.get('Roll Track ball').position.x
  fixed.draw(4)
  assert(x>-231&&x<158)
  near(fixed.get('Roll Track ball').position.x,x)
})
