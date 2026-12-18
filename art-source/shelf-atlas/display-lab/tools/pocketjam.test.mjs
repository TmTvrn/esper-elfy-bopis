import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {addParade} from '../floor/parade.js'
import {STEP} from '../floor/levels.js'
import feature,{bank,packs,stamps,stages,controls} from '../floor/pocketjam-feature.js'
import {beatNotes,beats,chimeNotes,drumNotes,noiseBand,patchChord,tapWave,turnMix} from '../floor/noise-band.js'
import {cartEye} from '../floor/shot-framing.js'
import {basket,shelfPitch,shopTarget} from '../floor/shop.js'
import {guideAim,guideIndex,guideMatches} from '../floor/product-guide.js'

const three=new URL('../../../../game/node_modules/three/',import.meta.url)
const hooks=registerHooks({resolve(id,ctx,next){
  const path=id==='three'?'build/three.module.js':id.startsWith('three/addons/')?'examples/jsm/'+id.slice(13):null
  return path?{url:new URL(path,three).href,shortCircuit:true}:next(id,ctx)
}})
const {Box3,Group,Matrix4,Mesh,Vector3}=await import('three')
const {default:build}=await import('../floor/pocketjam-live.js')
hooks.deregister()
const near=(a,b,d=.001)=>assert.ok(Math.abs(a-b)<d,a+' should be near '+b)
const read=path=>readFileSync(new URL(path,import.meta.url))
const box=o=>new Box3().setFromObject(o,true)

function display({reduced=false}={}){
  const scene=new Group(),cart=basket(),catalog=new Map(),banks=[],cues=[],events=new Map()
  const shop={register(bank,items,show){
    banks.push(bank)
    for(const p of items){
      catalog.set(p.id,p)
      cart.stock(p.id,p,n=>show(p.id,n))
    }
  }}
  const eyes={position:{y:PLAYER.eyeHeight}},cameras={active:eyes,eyes}
  const player={...feature.stop}
  const bus={
    on(name,fn){
      if(!events.has(name))events.set(name,[])
      events.get(name).push(fn)
    },
    emit(name,data){for(const fn of events.get(name)??[])fn(data)}
  }
  bus.on('sound',notes=>cues.push(notes))
  const ctx={scene,track(){},player,cameras,shop,bus,reduced,controls:{active:true}}
  const rack=build(ctx)
  bus.emit('start',{mode:'browse'})
  const get=name=>scene.getObjectByName(name),band=noiseBand(bus)
  const draw=t=>{rack(t);scene.updateMatrixWorld(true)}
  const slot=i=>banks[0].slots[i]
  const guide=()=>guideIndex({banks,stops:new Map(),catalog,cart}).groups
  draw(0)
  return {get,band,draw,bus,cues,eyes,slot,banks,cart,guide,player,play:i=>slot(i).demo()}
}

test('the two cabinet footprints, all 21 white keys, both figures in the band and the nine originals remain',()=>{
  const solids=[],signs=[],keys=[],figures=[]
  addParade({box:(x,y,z,w)=>{if(w===.135&&y===2.657)keys.push(x)},put(){},ball(){},logo(){},
    solid:(...p)=>solids.push(p),figure:(...p)=>figures.push(p),label:text=>signs.push(text)})
  assert.equal(keys.length,21)
  assert.equal(figures.filter(f=>f.at(-1)==='orchestra').length,2)
  assert.deepEqual(solids,[5.3,-5.3].map(x=>['Noise Parade',x-1.737,x+1.737,31.13,33.715,0,3.3]))
  for(const stage of stages)assert(signs.includes(stage.title))
  const {extras,world}=buildFloor(),{stop}=feature
  const old=extras.filter(p=>p.title==='Noise Parade')
  const original=old.flatMap(p=>p.prims.filter(m=>m.kind==='pack').map(m=>m.source))
  assert.deepEqual(original.sort(),Array.from({length:9},(_,i)=>'003-0'+(i+1)))
  assert(old.find(p=>p.x>0).prims.filter(m=>m.kind==='pack').every(m=>m.y>=1.59))
  for(const s of world.solids)if(s.maxY>.05&&s.minY<PLAYER.height)
    assert(stop.x<s.minX-.71||stop.x>s.maxX+.71||stop.z<s.minZ-.71||stop.z>s.maxZ+.71,s.area)
})

test('each instrument and its four packs are reachable in either stance',()=>{
  const {banks,guide}=display(),groups=guide()
  assert.equal(groups.length,1)
  assert.equal(guideMatches(groups,'Pocket ensemble','demo')[0].rows.length,20)
  for(const [i,q] of ['mallets two player','sound vase','Jireh','Taffy Circuit'].entries())
    assert.equal(guideMatches(groups,q,'stock')[0].rows[0].id,packs[i].id)
  for(const row of groups[0].rows)for(const eye of [PLAYER.eyeHeight,cartEye]){
    const p={...feature.stop,...guideAim(row,eye)},hit=shopTarget(banks,p,eye)
    assert.equal(hit.u,row.slot.u)
    assert.equal(hit.h,row.slot.h)
    assert.equal(hit.id,row.id)
    const pitch=shelfPitch(banks,p,eye,cartEye)
    assert.equal(shopTarget(banks,{...p,pitch},cartEye).u,row.slot.u)
    assert.equal(shopTarget(banks,{...p,y:STEP},eye),undefined)
    assert.equal(shopTarget(banks,{...p,z:32.4},eye),undefined)
  }
})

test('all 24 panels use fitted master UVs and the 16 cartons recede as the basket fills',()=>{
  const {get,cart}=display(),webp=read('../prints/vendors/pocketjam.webp')
  const size=webp.readUInt32LE(21)
  assert.equal(webp.toString('ascii',8,16),'WEBPVP8L')
  assert.deepEqual([(size&16383)+1,((size>>>14)&16383)+1],[2048,2048])
  const rects=[]
  for(const p of packs){
    const folder='../studies/claude/vendor-production/derivatives/flats/jobs/'+p.source+'/'
    const atlas=JSON.parse(read(folder+'atlas.json')),flat=JSON.parse(read(folder+'flat.json'))
    const layer=get(p.name+' carton'),lights=get(p.name+' count')
    assert.deepEqual(flat.package_mm,[p.w,p.h,p.d])
    assert.deepEqual(box(new Mesh(layer.geometry)).getSize(new Vector3()).toArray(),flat.package_mm)
    const {uv}=layer.geometry.attributes
    for(const [key,face] of Object.entries(atlas.faces)){
      assert.deepEqual(face.rect_px,p[key])
      const [u,v,w,h]=p[key],x=p.ox+u/2,y=p.oy+v/2
      rects.push([x,y,w/2,h/2])
      let points=0
      for(let j=0;j<uv.count;j++){
        const a=uv.getX(j)*2048,b=(1-uv.getY(j))*2048
        if(a>=x-.001&&a<=x+w/2+.001&&b>=y-.001&&b<=y+h/2+.001)points++
      }
      assert.equal(points,4,key)
    }
    for(const [i,origin] of p.copies.entries()){
      const m=new Matrix4()
      layer.getMatrixAt(i,m)
      new Vector3().setFromMatrixPosition(m).toArray().forEach((v,j)=>near(v,origin[j]))
      assert(origin[2]-p.d/2000>-.79&&origin[2]+p.d/2000<.015)
      if(i)assert(origin[2]-p.copies[i-1][2]>p.d/1000)
    }
    for(let i=0;i<p.capacity;i++){
      assert(cart.take(p.id))
      assert.equal(layer.count,p.capacity-i-1)
      assert.equal(layer.count,lights.count)
    }
    assert(!cart.take(p.id))
    cart.undo()
    assert.equal(layer.count,1)
  }
  assert.equal(rects.length,24)
  for(const [x,y,w,h] of Object.values(stamps))
    assert(rects.every(([a,b,c,d])=>a+c<x||b+d<y||a>x+w||b>y+h))
})

test('Blue and Gold take turns matching three strikes. A miss clears progress and replay preserves the phrase',()=>{
  const {play,slot,cues,draw,get,band,cart}=display()
  play(0)
  const blue=cues.at(-1)
  assert.deepEqual(blue.filter((_,i)=>i%2===0).map(n=>n[0]),[2,7,0])
  draw(.119)
  near(get('Blue mallet').position.x,-180)
  assert(get('Chime plate 2').rotation.x!==0)
  draw(1.43)
  play(2)
  assert.match(slot(0).label,/Blue · Violet/)
  play(3)
  assert.match(slot(0).label,/Blue · Aqua/)
  assert.equal(cues.at(-1).length,3)
  play(0)
  assert.deepEqual(cues.at(-1),blue)
  for(const n of [2,4,1])play(n)
  assert.match(slot(0).label,/Gold · Amber/)
  const gold=cues.at(-1).slice(2)
  assert.deepEqual(gold.filter((_,i)=>i%2===0).map(n=>n[0]),[4,9,2])
  draw(2.29)
  near(get('Gold mallet').position.x,360)
  draw(3.01)
  for(const n of [3,5,2])play(n)
  assert.match(slot(0).label,/Both matched/)
  assert.deepEqual(band.crown,[2,4,1])
  assert.equal(cues.at(-1).length,4)
  play(0)
  assert.notDeepEqual(cues.at(-1),blue)
  assert.equal(cart.ticket().count,0)
})

test('ribbons bow without detaching. The struck membrane moves inside a fixed rim and answers left, then right',()=>{
  const {play,get,draw,band,cues}=display()
  function tip(o,sign){
    const v=new Vector3(0,o.scale.y*sign*.5,0)
    return v.applyQuaternion(o.quaternion).add(o.position)
  }
  const string=get('String 3 end 0'),base=tip(string,-1),mid=tip(string,1)
  play(8)
  draw(.039)
  assert(tip(string,1).distanceTo(mid)>31)
  near(base.distanceTo(tip(string,-1)),0)
  near(tip(string,1).distanceTo(tip(get('String 3 end 1'),1)),0)
  draw(1)
  near(tip(string,1).distanceTo(mid),0)
  assert.deepEqual(band.strings,[1,2,2])
  const skin=get('Rift membrane 2').geometry.attributes.position
  play(11)
  const cue=cues.at(-1)
  assert.deepEqual(cue.map(n=>n[1]),[0,.019,.13,.248])
  draw(1.045)
  assert(skin.getZ(0)<-23)
  near(skin.getZ(skin.count-1),0)
  for(const [i,t] of [[1,1.144],[3,1.263]]){
    draw(t)
    assert(get('Lime ripple '+i).scale.x<.3)
  }
  draw(2)
  near(skin.getZ(0),-3)
  play(13)
  draw(2.118)
  assert(get('Rift bass rail').position.z<74)
  assert.equal(cues.at(-1)[0][0],drumNotes[3])
  draw(2.32)
  near(get('Rift bass rail').position.z,90)
})

test('the fourth bead threads on and fills the outline. The dial changes playback, the cross repeats exactly four taps',()=>{
  const {draw,get,play,band,cues}=display()
  const violet=get('Sound bead 4'),dial=get('Blue tempo dial'),dots=get('Pixel sequence')
  const inside=()=>dots.instanceColor.getX(53)
  const dark=inside(),open=violet.position.x
  play(17)
  draw(.196)
  assert(inside()>dark)
  assert(violet.position.x<open&&violet.position.x>277.5)
  draw(.51)
  near(violet.position.x,277.5)
  for(const k of [14,17,16])play(k)
  assert.deepEqual(band.pods,[3,0,3,2])
  let t=.51
  for(const rate of [1,2,0]){
    play(19)
    draw(t+=.25)
    near(dial.rotation.z,[0,-.821,.821][rate])
    assert.equal(band.speed,rate)
    const pattern=cues.at(-1)
    for(const [i,n] of band.pods.entries()){
      const [pitch,at]=pattern[2*i]
      assert.equal(pitch,beatNotes[n])
      near(at,beats[rate]*i)
    }
    play(18)
    draw(t+=.112)
    assert.deepEqual(cues.at(-1),pattern)
    assert(get('Lime rhythm cross').position.z<110)
    draw(t+=1.7)
  }
})

test('the whole band fits in one mixer cue and honors the other bench, the latest hits and the selected tempo',()=>{
  const {play,band,bus,cues,get,draw,cart}=display({reduced:true})
  patchChord(band,5,2)
  turnMix(band)
  tapWave(band,1)
  for(const n of [1,2,4,8,7,6,10,14,15,16,17,19])play(n)
  play(9)
  assert.equal(cues.length,13)
  const music=cues.at(-1),d=beats[1]
  assert.equal(music.length,37)
  assert.equal(music[0][0],11)
  assert.equal(music[1][0],9)
  for(const [pitch,t,...rest] of music)assert([pitch,t,...rest].every(Number.isFinite)&&t>=0&&t<4)
  for(const [i,key] of band.crown.entries()){
    assert(music.some(([s,t])=>s===chimeNotes[key]&&t===(i+1)*d))
    assert(music.some(([s,t])=>s===[16,12,7][i]&&t===(i+5)*d))
  }
  for(const [i,key] of band.pods.entries())
    assert(music.some(([s,t])=>s===beatNotes[key]&&t===(i+4)*d))
  assert(music.some(([s,t])=>s===drumNotes[0]&&t===4*d))
  assert.equal(cart.ticket().count,0)
  const x=get('Sound bead 4').position.x
  draw(4)
  near(x,277.5)
  near(get('Lime rhythm cross').position.z,126)
  assert.equal(get('Chime plate 4').rotation.x,0)
  bus.emit('start')
  assert.deepEqual(band.pods,[0,1,2])
  assert.deepEqual(band.wave,[0,1,2])
  assert.deepEqual(band.sockets,[0,15])
  assert(get('Sound bead 4').position.x>x)
  for(const name of ['Sound bead 4','Ribbon bow 1','Rift membrane 1','Chime plate 4'])
    assert.equal(get(name).material.emissive.getHex(),0)
})

test('four dynamic samples stay on their own shelves, including both mallet swings, the latch and the turn',()=>{
  const {play,get,draw}=display()
  let t=0
  for(let i=0;i<controls.length;i++){
    play(i)
    for(const dt of [.11,.09,.42]){
      draw(t+=dt)
      for(const [j,p] of packs.entries()){
        const b=box(get(p.name+' trial')),{u,w,y}=stages[j]
        const center=bank.x-u
        assert(b.min.x>center-w*.5+.01&&b.max.x<center+w*.5-.01,p.id+' width '+i)
        assert(b.min.y>=y-.0001&&b.max.y<y+.56,p.id+' height '+i)
        assert(b.min.z>bank.z-.045&&b.max.z<bank.z+.31,p.id+' depth '+i)
      }
    }
  }
  const scene=new Group()
  const pose=build({scene,track(){}})
  pose(10)
  assert(scene.getObjectByName('Pixel sequence'))
})
