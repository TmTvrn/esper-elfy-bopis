import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {motorWall} from '../floor/motor-wall.js'
import feature,{bank,controls,deck,kits} from '../floor/traildeck-feature.js'
import {faces,windowRect,slotRect,stamps} from '../floor/traildeck-prints.js'
import {cartEye} from '../floor/shot-framing.js'
import {basket,shelfPitch,shopTarget} from '../floor/shop.js'
import {guideAim,guideIndex,guideMatches} from '../floor/product-guide.js'

const three=new URL('../../../../game/node_modules/three/',import.meta.url)
const hooks=registerHooks({resolve(id,ctx,next){
  const path=id==='three'?'build/three.module.js':id.startsWith('three/addons/')?'examples/jsm/'+id.slice(13):null
  return path?{url:new URL(path,three).href,shortCircuit:true}:next(id,ctx)
}})
const {Box3,Group,Matrix4,Mesh,Raycaster,Vector3}=await import('three')
const {default:build}=await import('../floor/traildeck-live.js')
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

test('the track, collector stalls and all five original Motor Pool prints survive',()=>{
  const prints=[],figures=[],signs=[]
  motorWall.build({box(){},put(){},ball(){},logo(){},art:(id,x,y)=>prints.push({id,x,y}),
    figure:(...pose)=>figures.push(pose),label:title=>signs.push(title)})
  assert.equal(motorWall.z,bank.z)
  assert.equal(motorWall.level,0)
  assert.deepEqual(prints.filter(p=>p.y<.81).map(p=>p.id),['046-04','046-05','046-08','046-07'])
  assert(prints.filter(p=>p.y<.81).every(p=>Math.abs(p.x)-.33>2.014))
  assert.equal(prints.filter(p=>p.id==='046-01').length,15)
  assert.deepEqual(figures.slice(0,2),[
    ['busling',-2.207,2.683,.831,1.561,.089],['rollergeist',2.345,1.8,.829,1.444,-.204]])
  assert.deepEqual(figures.slice(2).map(f=>f[0]),['busling','busling','rollergeist','rollergeist'])
  for(const label of ['LOAD','LAUNCH','PEDAL','LOOP HAULER  $26','DIRT ANGEL  $16','LOOPWOOD CYCLE  $24'])
    assert(signs.includes(label),label)
})

test('the Hauler carton and two card sides use their original fitted panels, leaving space for the sign and badges',()=>{
  const webp=read('../prints/vendors/traildeck.webp')
  assert.equal(webp.toString('ascii',8,16),'WEBPVP8L')
  const size=webp.readUInt32LE(21)
  assert.deepEqual([(size&16383)+1,((size>>>14)&16383)+1],[2048,1024])
  const {part,get}=display(),regions=[]
  function register(rect){
    const [l,t,w,h]=rect
    assert(l>=0&&t>=0&&l+w<=2048&&t+h<=1024)
    assert(regions.every(([x,y,a,b])=>x+a<l||x>l+w||y+b<t||y>t+h))
    regions.push(rect)
  }
  for(const [i,id] of ['toys__to-gt-loop-hauler','toys__dirt-angel-trail-racer'].entries()){
    const root='../studies/claude/vendor-production/derivatives/flats/jobs/'+id+'/'
    const atlas=JSON.parse(read(root+'atlas.json')),flat=JSON.parse(read(root+'flat.json'))
    const {w,h,d}=kits[i]
    assert.deepEqual(flat.package_mm,[w,h,d])
    if(i===1){
      assert.deepEqual(slotRect,flat.dieline.hang[0].bbox)
      assert.deepEqual(windowRect,flat.window_spec.split(',').map(Number))
    }
    for(const face of Object.values(atlas.faces)){
      assert.deepEqual(faces[i][face.box_group],face.rect_px)
      const [x,y,w,h]=face.rect_px
      register([i*1024+x/2,y/2,w/2,h/2])
    }
    const print=part(i?'Dirt Angel card':'Loop Hauler pack')
    assert.deepEqual(box(print).getSize(new Vector3()).toArray(),[w,h,d])
    const {position:p,uv:t}=print.geometry.attributes,found=new Set()
    for(let j=0;j<p.count;j++){
      const u=t.getX(j)*4096-i*2048,v=(1-t.getY(j))*2048
      const face=faces[i].findIndex(f=>f&&u>=f[0]-.01&&v>=f[1]-.01&&u<=f[0]+f[2]+.01&&v<=f[1]+f[3]+.01)
      assert(face>=0)
      near([p.getX(j),p.getY(j),p.getZ(j)][face>>1],[w/2,-w/2,h,0,d/2,-d/2][face])
      found.add(face)
    }
    assert.equal(found.size,i?2:6)
  }
  for(const [key,rect] of Object.entries(stamps)){
    register(rect)
    const t=get(key+' print').geometry.attributes.uv
    const [x,y,w,h]=rect
    for(let j=0;j<t.count;j++){
      const u=t.getX(j)*2048,v=(1-t.getY(j))*1024
      assert(u>=x&&v>=y&&u<=x+w&&v<=y+h)
    }
  }
})

test('a real peg hole and film window frame the little racer and the stepped rock insert',()=>{
  const {part}=display()
  const card=part('Dirt Angel card'),film=part('Racer cover'),insert=part('Racer in tray')
  const bounds=box(film),[x,y,w,h]=windowRect
  near(bounds.min.x,x-150)
  near(bounds.max.y,280-y)
  near(bounds.max.x-bounds.min.x,w)
  near(bounds.max.y-bounds.min.y,h)
  const hit=(o,x,y)=>new Raycaster(new Vector3(x,y,80),new Vector3(0,0,-1)).intersectObject(o)[0]?.point.z
  for(const u of [-10,0,10]){
    assert.equal(hit(card,u,267.35),undefined)
    assert.equal(hit(insert,u,267.35),undefined)
  }
  for(const [u,v] of [[0,153],[-52,97],[58,118],[-85,178],[120,153]]){
    assert.equal(hit(card,u,v),undefined)
    near(hit(film,u,v),14.95)
    assert(hit(insert,u,v)>-14)
  }
  for(const [u,v] of [[-141,137],[144,79],[0,236],[43,28]]){
    near(hit(card,u,v),15)
    assert.equal(hit(film,u,v),undefined)
  }
  const tray=box(insert)
  assert(tray.min.z>-15&&tray.max.z<14.95)
})

test('the shop guide lands on all six separate targets from standing or cart height',()=>{
  const {banks,guide}=display(),{stop}=feature
  for(const s of buildFloor().world.solids)if(s.maxY>0&&s.minY<PLAYER.height)
    assert(stop.x<s.minX-.71||stop.x>s.maxX+.71||stop.z<s.minZ-.71||stop.z>s.maxZ+.71,s.area)
  assert.equal(shopTarget(banks,stop,PLAYER.eyeHeight).label,'Launch number 14')
  const {groups}=guide()
  assert.equal(groups[0].rows.length,6)
  for(const [i,term] of ['TO/GT','pull-back','Ponderosa'].entries())
    assert.equal(guideMatches(groups,term,'stock')[0].rows[0].id,kits[i].id)
  for(const row of groups[0].rows)for(const eye of [PLAYER.eyeHeight,cartEye]){
    const p={...stop,...guideAim(row,eye)},hit=shopTarget(banks,p,eye)
    assert.equal(hit.u,row.slot.u)
    assert.equal(hit.id,row.id)
    assert.equal(typeof hit.demo==='function',row.demo)
    const pitch=shelfPitch(banks,p,eye,cartEye)
    assert.equal(shopTarget(banks,{...p,pitch},cartEye).u,row.slot.u)
    assert.equal(shopTarget(banks,{...p,x:29.2},eye),undefined)
    assert.equal(shopTarget(banks,{...p,x:23},eye),undefined)
  }
})

test('twelve take-home units include their wraps, trays and stands through sell-out, undo and restock',()=>{
  const {cart,get}=display()
  const layers=[['Loop Hauler pack','Load diagram'],['Dirt Angel card','Racer in tray','Racer cover'],['Cycle stand']]
  let total=0
  const units=[]
  for(const [i,{capacity,id,name,price}] of kits.entries()){
    const meshes=layers[i].map(get)
    const count=n=>{for(const item of [...meshes,get(name+' count')])assert.equal(item.count,n)}
    let last=0
    for(let j=0;j<capacity;j++){
      const pose=new Matrix4(),unit=new Box3()
      for(const mesh of meshes){
        mesh.getMatrixAt(j,pose)
        mesh.geometry.computeBoundingBox()
        unit.union(mesh.geometry.boundingBox.clone().applyMatrix4(pose))
      }
      assert(unit.min.z>last&&unit.min.z>.73&&unit.max.z<bank.front)
      assert(unit.min.y>=deck-.001&&unit.max.y<.628)
      assert(units.every(b=>!b.intersectsBox(unit)))
      units.push(unit)
      last=unit.max.z
    }
    for(let j=capacity;j>0;j--){count(j);assert(cart.take(id))}
    count(0)
    assert(!cart.take(id))
    assert.equal(cart.undo().id,id)
    count(1)
    total+=(capacity-1)*price
  }
  assert.equal(units.length,12)
  assert.equal(cart.pay().total,total)
  cart.restock()
  for(const [i,kit] of kits.entries())for(const name of layers[i])assert.equal(get(name).count,kit.capacity)
})

test('the ramp opens before either pallet wheel arrives, then returns clear of both wheels',()=>{
  const {play,draw,get}=display(),gate=get('Folding ramp'),pallet=get('Slotted pallet')
  near(gate.rotation.z,-Math.PI/2)
  const walk=(n,t)=>draw(n*3+2.03*t)
  for(let turn=0;turn<2;turn++){
    draw(turn*3)
    play(0)
    for(let frame=0;frame<=50;frame++){
      walk(turn,frame/50)
      const a=gate.rotation.z,ax=pallet.rotation.z
      const {x,y}=pallet.position
      if(x> -400){
        near(gate.position.y-193*Math.sin(a),8)
        for(const s of [-1,1]){
          const u=x+s*36*Math.cos(ax),v=y+s*36*Math.sin(ax)-8/Math.cos(ax)
          near(v,Math.min(98,Math.max(8,98+(u+155)*Math.tan(a))),.04)
        }
      }else near(y,16)
    }
    near(pallet.position.x,turn?-401:-78)
    near(pallet.rotation.z,0)
  }
  near(gate.rotation.z,-Math.PI/2)
})

test('the wheelie, skids and geared pedals stay within their own samples on both passes',()=>{
  const {scene,get,play,draw,cart,sounds}=display()
  const rack=scene.children[0],crank=get('Pedal crank'),drive=get('Drive spokes')
  rack.position.set(0,0,0)
  rack.rotation.y=0
  const {PI}=Math,initial=crank.rotation.z
  for(let turn=0;turn<2;turn++){
    draw(turn*3)
    for(let j=0;j<3;j++)play(j)
    for(let frame=0;frame<=40;frame++){
      draw(turn*3+frame/16)
      scene.updateMatrixWorld(true)
      near((crank.rotation.z-initial)*17/7,drive.rotation.z)
      for(const k of ['Near pedal','Far pedal'])near(crank.rotation.z+get(k).rotation.z,0)
      for(const [i,name] of ['Loop Hauler','Dirt Angel','Loopwood Cycle'].entries()){
        const {min,max}=box(get(name)),{u,w}=controls[i]
        assert(min.x>u-w/2&&max.x<u+w/2)
        assert(min.y>deck-.0001&&max.y<.78)
        assert(min.z>.8&&max.z<bank.front)
      }
      if(!turn&&frame===8)assert(get('Rear knobblies').parent.position.x < -302)
    }
    if(!turn){
      near(get('Rear knobblies').parent.rotation.z,.451)
      assert(get('Front knobblies').getWorldPosition(new Vector3()).y>.47)
      for(const key of ['Near skid','Far skid'])near(box(get(key)).min.y,deck+.008*.971,.0001)
    }
    near(crank.rotation.z,initial-7*PI*(turn+1))
  }
  assert.equal(cart.size,0)
  assert.equal(sounds.length,6)
  for(const seq of sounds)for(const note of seq)assert(note.length===5&&note.every(Number.isFinite)&&note[3]<.3)
})

test('fixed shots hold a part-loaded ramp, while reduced motion jumps straight to each working pose',()=>{
  const fixed=display({fixed:true}),normal=display({reduced:true})
  const x=fixed.get('Slotted pallet').position.x
  fixed.draw(10)
  assert(x> -336&&x< -155)
  near(fixed.get('Slotted pallet').position.x,x)
  assert.equal(fixed.banks.length,0)
  assert.equal(fixed.sounds.length,0)
  for(let j=0;j<3;j++)normal.play(j)
  near(normal.get('Slotted pallet').position.x,-78)
  near(normal.get('Rear knobblies').parent.rotation.z,.451)
  near(normal.get('Drive spokes').rotation.z,-17*Math.PI)
  assert.equal(normal.cart.size,0)
})
