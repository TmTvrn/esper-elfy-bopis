import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {addArcade} from '../floor/arcade.js'
import {STEP} from '../floor/levels.js'
import feature,{bank,dock,packs,stamps,trials} from '../floor/powerbay-feature.js'
import {cartEye} from '../floor/shot-framing.js'
import {basket,shelfPitch,shopTarget} from '../floor/shop.js'
import {guideAim,guideIndex,guideMatches} from '../floor/product-guide.js'

const three=new URL('../../../../game/node_modules/three/',import.meta.url)
const hooks=registerHooks({resolve(id,ctx,next){
  const path=id==='three'?'build/three.module.js':id.startsWith('three/addons/')?'examples/jsm/'+id.slice(13):null
  return path?{url:new URL(path,three).href,shortCircuit:true}:next(id,ctx)
}})
const {Box3,Group,Matrix4,Mesh,Raycaster,Vector3}=await import('three')
const {default:build}=await import('../floor/powerbay-live.js')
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

test('eleven repeated game cases give way to the power rail while all titles and three podiums stay',()=>{
  const cases=[],figures=[],signs=[],solids=[]
  addArcade({box(){},put(){},ball(){},solid:(...p)=>solids.push(p),figure:(...p)=>figures.push(p),
    face:(x,y,z,ry,w,h,id)=>cases.push({x,y,z,id}),label:s=>signs.push(s)})
  assert.equal(cases.length,93)
  assert.deepEqual(Array.from(new Set(cases.map(o=>o.id%12))),Array.from({length:12},(_,i)=>i))
  assert.deepEqual(cases.filter(o=>o.id>=43&&o.id<=55).map(o=>o.id),[43,55])
  for(const side of [-1,1]){
    const end=cases.find(o=>o.id===49+6*side)
    near(end.x,4.75+6*side*.289)
    near(end.y,STEP+.933)
  }
  assert.deepEqual(figures.slice(0,3).map(f=>f[0]),['pipkin_wisp','scoreblaze','voltkin'])
  for(const label of ['VIDEO GAMES','PHASE CORE  $13','POWER DUO  $12','TURN','FLIP','RETURN'])
    assert(signs.includes(label),label)
  assert(solids.some(([name,x0,x1,z0,z1])=>name==='Game kiosks'&&x0<bank.x-1.6&&x1>bank.x+1.6&&z1===31.99))
})

test('fitted peg-card artwork, windows and the RESET lid agree with the actual source layouts',()=>{
  const {get,part}=display(),webp=read('../prints/vendors/powerbay.webp')
  assert.equal(webp.toString('ascii',8,16),'WEBPVP8L')
  const size=webp.readUInt32LE(21)
  assert.deepEqual([(size&16383)+1,((size>>>14)&16383)+1],[2048,1024])
  const regions=[]
  function register([l,t,w,h]){
    assert(l>0&&t>0&&l+w<2048&&t+h<1024)
    assert(regions.every(([x,y,a,b])=>x+a<l||x>l+w||y+b<t||y>t+h))
    regions.push([l,t,w,h])
  }
  for(const [i,pack] of [...packs,dock].entries()){
    const path='../studies/claude/vendor-production/derivatives/flats/jobs/'+pack.source+'/'
    const atlas=JSON.parse(read(path+'atlas.json')),flat=JSON.parse(read(path+'flat.json'))
    assert.deepEqual(flat.package_mm,[pack.w,pack.h,pack.d])
    if(pack===dock){
      assert.deepEqual(pack.top,atlas.faces.top.rect_px)
      continue
    }
    if(pack===packs[1]){
      const mark=JSON.parse(read('../studies/claude/vendor-production/derivatives/faces/'+pack.source+'/mark-459x93.json'))
      assert.equal(mark.brand,'Voltwink')
      assert.equal(flat.brand,mark.brand)
      assert.equal(pack.name,mark.product)
      assert.deepEqual(mark.output_size,stamps.cell.slice(2))
      assert.equal(pack.id,'chargepoint-duo')
    }
    assert.deepEqual(pack.slot,flat.dieline.hang[0].bbox)
    if(pack.window)assert.deepEqual(pack.window,flat.window_spec.split(',').map(Number))
    for(const side of ['front','back']){
      assert.deepEqual(pack[side],atlas.faces[side].rect_px)
      const [x,y,w,h]=pack[side]
      register([i*1024+x/2,y/2,w/2,h/2])
    }
    const card=part(pack.name+' card')
    assert.deepEqual(box(card).getSize(new Vector3()).toArray(),[pack.w,pack.h,pack.d])
    const {position:p,uv:t}=card.geometry.attributes
    for(let j=0;j<p.count;j++){
      const positive=p.getZ(j)>0
      const [x,y,w,h]=positive?pack.front:pack.back
      near(t.getX(j)*4096-i*2048,x+(.5+(positive?1:-1)*p.getX(j)/pack.w)*w)
      near((1-t.getY(j))*2048,y+(1-p.getY(j)/pack.h)*h)
    }
  }
  for(const [label,rect] of Object.entries(stamps)){
    register(rect)
    const t=get(label+' badge').geometry.attributes.uv
    const [x,y,w,h]=rect
    for(let j=0;j<t.count;j++){
      const u=t.getX(j)*2048,v=(1-t.getY(j))*1024
      assert(u>=x&&v>=y&&u<=x+w&&v<=y+h)
    }
  }
})

test('pins pass through both layers of the hanger and two separate modules sit under the clear window',()=>{
  const {part}=display(),film=part('Power Duo film')
  function hit(o,x,y){
    return new Raycaster(new Vector3(x,y,40),new Vector3(0,0,-1)).intersectObject(o)[0]?.point.z
  }
  for(const pack of packs){
    const card=part(pack.name+' card'),insert=part(pack.name+' insert')
    for(const u of [-9,0,9]){
      const y=1000*(pack.peg-pack.bottom)
      assert.equal(hit(card,u,y),undefined)
      assert.equal(hit(insert,u,y),undefined)
    }
    near(hit(card,32,pack.h-12),pack.d/2)
    if(!pack.window)continue
    const [x,y,w,h]=pack.window,cover=box(film)
    near(cover.min.x,x-pack.w/2)
    near(cover.max.y,pack.h-y)
    near(cover.max.x-cover.min.x,w)
    near(cover.max.y-cover.min.y,h)
    for(const u of [-34.5,34.5]){
      assert.equal(hit(card,u,128),undefined)
      near(hit(film,u,128),19.88)
      const depth=hit(insert,u,128)
      assert(depth>9&&depth<19)
    }
    near(hit(insert,0,128),-18.5)
    const seals=part('Power Duo seals')
    near(hit(seals,-34.5,112.9),14.91)
    near(hit(seals,34.5,138),12.3)
  }
})

test('five guide destinations hit at both heights on The Loop and no other floor',()=>{
  const {banks,guide}=display(),{stop}=feature
  assert.equal(stop.y,STEP)
  for(const s of buildFloor().world.solids)if(s.maxY>STEP+.05&&s.minY<STEP+PLAYER.height)
    assert(stop.x<s.minX-.71||stop.x>s.maxX+.71||stop.z<s.minZ-.71||stop.z>s.maxZ+.71,s.area)
  const {groups}=guide()
  assert.equal(groups[0].rows.length,5)
  assert.equal(shopTarget(banks,stop,PLAYER.eyeHeight).label,'Flip the power packs')
  assert.equal(guideMatches(groups,'RESET','stock').length,0)
  assert.equal(guideMatches(groups,'RESET','demo')[0].rows[0].slot.u,trials[2].u)
  for(const [i,key] of ['Fuzion','Voltwink'].entries())
    assert.equal(guideMatches(groups,key,'stock')[0].rows[0].id,packs[i].id)
  for(const row of groups[0].rows)for(const eye of [PLAYER.eyeHeight,cartEye]){
    const p={...stop,...guideAim(row,eye)},hit=shopTarget(banks,p,eye)
    assert.equal(hit.u,row.slot.u)
    assert.equal(hit.id,row.id)
    assert.equal(typeof hit.demo==='function',row.demo)
    const pitch=shelfPitch(banks,p,eye,cartEye)
    assert.equal(shopTarget(banks,{...p,pitch},cartEye).u,row.slot.u)
    for(const y of [0,2*STEP])assert.equal(shopTarget(banks,{...p,y},eye),undefined)
    assert.equal(shopTarget(banks,{...p,z:31.8},eye),undefined)
  }
})

test('taking the sealed packs never empties RESET, and its return never adds a pack to the basket or stock',()=>{
  const {play,cart,get}=display({reduced:true})
  const units=[]
  let bill=0
  for(const pack of packs){
    const {id,name,capacity,copies,price}=pack
    const pieces=['card','insert',...(pack.window?['film','seals']:[])].map(layer=>get(name+' '+layer))
    const count=n=>{for(const mesh of [...pieces,get(name+' count')])assert.equal(mesh.count,n)}
    for(const [i,p] of copies.entries()){
      const pose=new Matrix4(),unit=new Box3()
      for(const mesh of pieces){
        mesh.getMatrixAt(i,pose)
        const pos=new Vector3().setFromMatrixPosition(pose).toArray()
        p.forEach((v,k)=>near(v,pos[k]))
        mesh.geometry.computeBoundingBox()
        unit.union(mesh.geometry.boundingBox.clone().applyMatrix4(pose))
      }
      assert(unit.min.z>.7&&unit.max.z<bank.front&&unit.min.y>.77&&unit.max.y<1.10)
      assert(units.every(b=>!b.intersectsBox(unit)))
      units.push(unit)
    }
    for(let n=capacity;n>0;n--){count(n);assert(cart.take(id))}
    count(0)
    assert(!cart.take(id))
    bill+=price*capacity
  }
  assert.equal(units.length,10)
  for(const state of [-152,4]){
    play(2)
    near(get('Demo pack').position.z,state)
    assert.equal(cart.ticket().total,bill)
    assert.equal(cart.available(packs[1].id),0)
  }
  assert.equal(cart.undo().id,packs[1].id)
  assert.equal(cart.pay().total,bill-12)
  cart.restock()
  for(const p of packs)assert.equal(get(p.name+' card').count,p.capacity)
})

test('the quarter turn joins the amber seam to the eyes, and the paired cells turn about their own pins',()=>{
  const {scene,get,play,draw,sounds}=display(),rack=scene.children[0]
  rack.position.set(0,0,0)
  const dial=get('Split dial'),a=get('Ring pack'),b=get('Rail pack')
  near(dial.rotation.z,-Math.PI/2)
  const dark=get('Veyr eyes').material.emissive.r
  for(let turn=0;turn<2;turn++){
    draw(turn*2)
    for(let i=0;i<3;i++)play(i)
    for(let i=0;i<=30;i++){
      draw(turn*2+i*.05)
      scene.updateMatrixWorld(true)
      assert(!box(a).intersectsBox(box(b)))
      near(a.rotation.y+b.rotation.y,Math.PI)
      near(a.position.y,b.position.y)
      for(const [j,name] of ['Fuzion','Voltwink','RESET'].entries()){
        const {min,max}=box(get(name)),{u,w}=trials[j]
        assert(min.x>u-w/2&&max.x<u+w/2)
        assert(min.y>.755&&max.y<1.144)
        assert(min.z>.582&&max.z<.985)
      }
    }
    near(dial.rotation.z,turn?-Math.PI/2:0)
    near(get('Lift cover').position.y,turn?130:161)
    assert.equal(get('Veyr eyes').material.emissive.r>dark,!turn)
    near(a.rotation.y,turn?0:-Math.PI)
  }
  assert.equal(sounds.length,6)
  for(const seq of sounds)for(const note of seq)assert(note.length===5&&note.every(Number.isFinite)&&note[3]<.3)
})

test('the contact end enters first, leaving the ring exposed until the pack fully clears the shutter',()=>{
  const {scene,play,get,draw,cart,part}=display()
  const pack=get('Demo pack'),gate=get('Intake shutter'),housing=part('Demo return')
  const contact=new Vector3(0,-32,-12.7),ring=new Vector3(0,22,14),latch=new Vector3(0,-43,15.3)
  pack.updateMatrix()
  const point=v=>v.clone().applyMatrix4(pack.matrix)
  assert(point(ring).z>0&&point(ring).y>0)
  assert(point(contact).z<0&&point(latch).z<0&&point(latch).z<point(contact).z)
  for(const x of [-60,0,60]){
    const ray=new Raycaster(new Vector3(x,-10,25),new Vector3(0,0,-1))
    assert(ray.intersectObject(housing).every(hit=>hit.point.z< -33))
  }
  for(let pass=0;pass<2;pass++){
    draw(pass*2)
    play(2)
    for(let i=0;i<=30;i++){
      draw(2*pass+.05*i)
      scene.updateMatrixWorld(true)
      assert(!box(gate).intersectsBox(box(pack)))
    }
    assert.equal(get('Return lights').visible,!pass)
    near(gate.position.y,pass?81:-10)
    near(pack.position.z,pass?4:-152)
  }
  assert.equal(cart.size,0)
})

test('a fixed view keeps the lit display while reduced motion changes poses immediately',()=>{
  const a=display({fixed:true}),b=display({reduced:true})
  a.draw(55)
  near(a.get('Split dial').rotation.z,0)
  near(a.get('Demo pack').position.z,4)
  assert.equal(a.banks.length,0)
  assert.equal(a.sounds.length,0)
  for(let i=0;i<3;i++)b.play(i)
  near(b.get('Split dial').rotation.z,0)
  near(b.get('Ring pack').rotation.y,-Math.PI)
  near(b.get('Demo pack').position.z,-152)
})
