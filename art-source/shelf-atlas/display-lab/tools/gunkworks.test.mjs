import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {gooCrew,gooPrints,mixSite} from '../floor/goo-shelf.js'
import feature,{gunkBank,columns,deck,rows,kit,pump,tiles,opening,edges} from '../floor/gunkworks-feature.js'
import {cartEye} from '../floor/shot-framing.js'
import {basket,shelfPitch,shopTarget} from '../floor/shop.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Matrix4,Mesh,Raycaster,Vector3}=await import('three')
const {default:show}=await import('../floor/gunkworks-live.js')
const {mixingSet}=await import('../floor/gunkworks-pump.js')
hooks.deregister()

const read=path=>readFileSync(new URL(path,import.meta.url))
const flats='../studies/claude/vendor-production/derivatives/flats/'
const fit=JSON.parse(read(flats+'fits/gunkworks/fit.json'))
const atlas=JSON.parse(read(flats+'jobs/toys__gunkworks-mixing-kit/atlas.json'))
const near=(a,b,delta=.001)=>assert(Math.abs(a-b)<delta,a+' should be near '+b)
const layers=['Gunkworks tray','Gunkworks print','Gunkworks hose','Gunkworks film','Kits left']

function display({fixed=false,reduced=false}={}){
  const scene=new Group(),banks=[],sounds=[],cart=basket()
  const shop=fixed?null:{register(bank,items,update){
    banks.push(bank)
    for(const item of items)cart.stock(item.id,item,n=>update(item.id,n))
  }}
  const draw=show({scene,track(){},shop,reduced,bus:{emit:(type,notes)=>{
    assert.equal(type,'sound')
    sounds.push(notes)
  }}})
  const get=key=>scene.getObjectByName(key)
  return {scene,get,draw,cart,banks,sounds,press:n=>banks[0].slots[n].demo()}
}

test('all six panels have their own fitted artwork around a physical window',()=>{
  const {get}=display()
  const [paper,ink,,film]=layers.map(n=>new Mesh(get(n).geometry,get(n).material))
  const box=new Box3().setFromObject(ink)
  assert.deepEqual(box.getSize(new Vector3()).toArray(),fit.package.carton_mm)
  assert.deepEqual(box.min.toArray(),[-210,0,-200])
  assert.deepEqual(atlas.source_dieline.params.window.split(',').map(Number),fit.package.window_front_local_xywh)
  for(const [name,rect] of Object.entries(tiles))assert.deepEqual(atlas.faces[name].rect_px,rect)
  const uv=ink.geometry.attributes.uv,seen=new Set()
  for(let i=0;i<uv.count;i++){
    const x=2048*uv.getX(i),y=2048*(1-uv.getY(i))
    const hit=Object.entries(tiles).find(([, [a,b,w,h]])=>x>=a-.01&&x<=a+w+.01&&y>=b-.01&&y<=b+h+.01)
    assert.ok(hit)
    seen.add(hit[0])
  }
  assert.equal(seen.size,6)
  const webp=read('../prints/vendors/gunkworks-kit.webp')
  assert.equal(webp.toString('ascii',8,12),'WEBP')
  const front=(target,u,h)=>new Raycaster(new Vector3(u,h,12),new Vector3(0,0,-1))
    .intersectObject(target)[0]?.point.z
  const [l,b,r,t]=edges
  assert.ok(t>fit.package.window_package_frame[3]+100)
  near(r-l,opening.w)
  near(t-b,opening.h)
  for(const [x,y] of [[l-.1,89],[r+.1,89],[0,b-.1],[0,t+.1],[l+1,t-1],[r-1,b+1]]){
    near(front(ink,x,y),0)
    near(front(paper,x,y),-.3)
    assert.equal(front(film,x,y),undefined)
  }
  for(const [x,y] of [[l+.1,89],[r-.1,89],[0,b+.1],[0,t-.1],[-36,89],[119,109]]){
    assert.equal(front(ink,x,y),undefined)
    assert(front(paper,x,y)<-5)
    near(front(film,x,y),-1.73)
  }
})

test('the upright window, dieline, inset film and live ink agree',()=>{
  const v3='../studies/astra/production/gunkworks/v3/'
  const spec=JSON.parse(read(v3+'dieline.json'))
  const {x,y,w,h,r}=opening
  const [left,top]=spec.panels.find(p=>p.name==='front').rect
  assert.equal(spec.params.window,[x,y,w,h].join(','))
  assert.deepEqual(spec.windows[0].bbox,[left+x,top+y,w,h])
  assert.equal(spec.windows[0].radius_mm,r)
  assert.equal(spec.atlas.sha256,createHash('sha256').update(read('../'+spec.atlas.file)).digest('hex'))
  assert.deepEqual(spec.atlas.tiles,tiles)
  assert.ok(y>spec.params.tuck+spec.safe)
  for(const path of ['carton.svg','dieline.svg']){
    const svg=read(v3+path).toString()
    const window=svg.split('id="layer-window">')[1].split('</g>')[0]
    assert.ok(window.includes(`x="${left+x}" y="${top+y}" width="${w}" height="${h}" rx="${r}"`))
  }
  const {get}=display()
  const film=new Mesh(get('Gunkworks film').geometry,get('Gunkworks film').material)
  const ink=new Mesh(get('Gunkworks print').geometry,get('Gunkworks print').material)
  // A line from the highest point of the projected crown passes right
  // through the old 144.3 mm header. It now meets clear film only.
  const rays=JSON.parse(read(v3+'sightlines.json'))
  for(const view of [...rays.frontal,...rays.between_both_front_boxes,...rays.nearest_box_from_pump]){
    assert.equal(view.new_outside,0)
    assert.ok(view.minimum_clearance_mm>6)
    const high=view.parts.body.highest_mm
    assert.ok(high>fit.package.window_package_frame[3])
    const ray=new Raycaster(new Vector3(-36,high,12),new Vector3(0,0,-1))
    assert.equal(ray.intersectObject(ink).length,0)
    near(ray.intersectObject(film)[0].point.z,-1.73)
  }
})

test('Bubblepox, cup and paddle retain the printed fit with one hose that unfolds on the bench',()=>{
  const {body,cup,whisk,line}=mixingSet()
  const loose=mixingSet(true)
  const items=fit.proxy_tray.items
  for(const [set,key] of [
    [[body],'Bubblepox squeeze pump (proxy)'],
    [[cup,whisk],'lime mixing cup + paddle (proxy)']
  ]){
    const box=new Box3()
    for(const m of set)box.expandByObject(m)
    for(const axis of ['min','max'])box[axis].toArray().forEach((n,i)=>near(n,items[key][axis][i]))
  }
  near(line.getLength(),loose.line.getLength(),.01)
  near(loose.cup.position.x-cup.position.x,41)
  for(const p of line.getPoints(80))assert(p.z+7.3<-5&&p.y>25)
  // The rotating blade and grip stay inside the rolled rim.
  const coords=whisk.geometry.attributes.position
  for(let i=0;i<coords.count;i++){
    assert(coords.getY(i)>8&&coords.getY(i)<=140)
    assert(Math.hypot(coords.getX(i),coords.getZ(i))<37)
  }
})

test('the kit shares bay 31 with the original signs, figures, sets, double tubs and tins',()=>{
  const signs=[],figures=[],art=[]
  gooCrew({box(){},put(){},ball(){},label:text=>signs.push(text),logo(){},
    figure:id=>figures.push(id),art:id=>art.push(id)})
  assert.deepEqual(figures,['mudmaw','spout_tortoise','bubblepox','tar_glutton','fangvial','swarmhusk'])
  assert.equal(art.length,6)
  for(const tag of ['SQUISH  PRESS','MINI LAB','GUNKWORKS','SLIME DIVISION','BLACK LAGOON','PUMP','STIR','KIT 01   $'+kit.price])
    assert(signs.includes(tag),tag)
  for(const [name,count] of [
    ['gunkworks-mixing-kit',1],['slime-division-tubs',3],['black-lagoon-ooze-tin',2]
  ])assert.equal(gooPrints.filter(p=>p.vendor===name).length,count)
  assert.equal(mixSite.x,gunkBank.x)
  assert.equal(mixSite.z,gunkBank.z)
})

test('both sample controls and the sale bank work from the front at either eye height',()=>{
  const {banks}=display(),eye=PLAYER.eyeHeight,{stop}=feature
  assert.equal(shopTarget(banks,stop,eye).u,pump)
  for(const slot of gunkBank.slots){
    const dx=stop.x-gunkBank.x-slot.u,dz=stop.z-gunkBank.z-gunkBank.front
    const p={...stop,yaw:Math.atan2(dx,dz),pitch:Math.atan2(slot.h-eye,Math.hypot(dx,dz))}
    const hit=shopTarget(banks,p,eye)
    assert.equal(hit.u,slot.u)
    assert.equal(typeof hit.demo==='function',!slot.id)
    const pitch=shelfPitch(banks,p,eye,cartEye)
    assert.equal(shopTarget(banks,{...p,pitch},cartEye).u,slot.u)
    assert.equal(shopTarget(banks,{...p,z:stop.z+3},eye),undefined)
    assert.equal(shopTarget(banks,{...p,z:stop.z-3},eye),undefined)
  }
})

test('four complete boxes feed forward with the lamps and return on undo or restock',()=>{
  const {cart,get}=display()
  const m=new Matrix4(),p=new Vector3()
  let i=0
  for(const z of rows)for(const x of columns){
    for(const key of layers.slice(0,-1)){
      get(key).getMatrixAt(i,m)
      p.setFromMatrixPosition(m)
      near(p.x,x);near(p.y,deck);near(p.z,z)
      near(p.setFromMatrixScale(m).x,.001,1e-8)
    }
    i++
  }
  const check=n=>{for(const key of layers)assert.equal(get(key).count,n)}
  assert.equal(i,4)
  check(i)
  while(i>0){
    assert.ok(cart.take(kit.id))
    check(--i)
  }
  assert.equal(cart.take(kit.id),false)
  assert.equal(cart.undo().name,kit.name)
  check(1)
  assert.equal(cart.pay().total,3*kit.price)
  cart.restock()
  check(4)
})

test('two free actions compress the bulb, fill the cup and turn the paddle inside the bay',()=>{
  const {press,draw,cart,get,scene,sounds}=display()
  const bulb=get('Bubblepox pump'),drops=get('Goo and foam'),juice=get('Swirl'),paddle=get('Purple paddle')
  const fill=juice.scale.y,initial=juice.material.color.clone()
  for(const mode of [0,1]){
    draw(3*mode)
    press(mode)
    press(mode)
    for(let i=0;i<=90;i++){
      draw(3*mode+i*.02)
      drops.computeBoundingBox()
      const {min,max}=new Box3().setFromObject(scene)
      assert(min.x>mixSite.x-2.02&&max.x<mixSite.x-.535)
      assert(min.y>.124&&max.y<.631)
      assert(min.z>mixSite.z+.046&&max.z<26.87)
      assert(drops.count<=drops.instanceMatrix.count)
      if(!mode&&i===10)assert(bulb.scale.y<.8)
      if(!mode&&i===21){
        assert(drops.count>20)
        assert.equal(juice.scale.y,fill)
      }
      if(mode&&i===41){
        assert(paddle.rotation.y<-Math.PI*2)
        assert(drops.count>18)
      }
    }
    assert(juice.scale.y>fill)
    assert(!juice.material.color.equals(initial))
    assert.equal(cart.size,0)
    assert.equal(sounds.length,mode+1)
    for(const note of sounds[mode])assert.ok(note.length===5&&note.every(Number.isFinite)&&note[3]<.3)
  }
})

test('the catalogue captures an active stir and reduced motion lands on each result without playback',()=>{
  const fixed=display({fixed:true,reduced:true})
  const angle=fixed.get('Purple paddle').rotation.y
  assert(angle<0)
  fixed.draw(18)
  assert.equal(fixed.get('Purple paddle').rotation.y,angle)
  assert.deepEqual(fixed.sounds,[])
  const {press,get,draw}=display({reduced:true})
  const juice=get('Swirl'),paddle=get('Purple paddle')
  const colors=new Set()
  for(let i=0;i<5;i++){
    for(const n of [0,1]){
      press(n)
      const angle=paddle.rotation.y,c=juice.material.color.getHex()
      draw(9*i+2*n)
      assert.equal(paddle.rotation.y,angle)
      assert.equal(juice.material.color.getHex(),c)
      assert.equal(get('Bubblepox pump').scale.y,1)
      assert.equal(get('Goo and foam').count,15)
      colors.add(c)
    }
  }
  assert.equal(colors.size,10)
})
