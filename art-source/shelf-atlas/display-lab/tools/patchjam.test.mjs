import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {patchbay,patchbayPrints,patchbayStop} from '../floor/patchbay.js'
import {STEP} from '../floor/levels.js'
import feature,{bank,packs,stamps} from '../floor/patchjam-feature.js'
import {effects,noiseBand,patchChord,playWave,tapWave,turnMix} from '../floor/noise-band.js'
import {waveBeat,waveColors,wavePhrase} from '../floor/echo-pulse.js'
import {cartEye} from '../floor/shot-framing.js'
import {basket,shelfPitch,shopTarget} from '../floor/shop.js'
import {guideAim,guideIndex,guideMatches} from '../floor/product-guide.js'

const three=new URL('../../../../game/node_modules/three/',import.meta.url)
const hooks=registerHooks({resolve(id,ctx,next){
  const path=id==='three'?'build/three.module.js':id.startsWith('three/addons/')?'examples/jsm/'+id.slice(13):null
  return path?{url:new URL(path,three).href,shortCircuit:true}:next(id,ctx)
}})
const {Box3,Group,Matrix4,Mesh,Raycaster,Vector3}=await import('three')
const {default:build}=await import('../floor/patchjam-live.js')
const {patchbaySynth,jackAim}=await import('../floor/patchbay-synth.js')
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
  const instrument=patchbaySynth(ctx),rack=build(ctx)
  bus.emit('start',{mode:'browse'})
  const get=name=>scene.getObjectByName(name),band=noiseBand(bus)
  const draw=t=>{instrument(t);rack(t);scene.updateMatrixWorld(true)}
  const slot=i=>banks[0].slots[i]
  const aim=i=>Object.assign(player,guideAim({bank,slot:slot(i),stop:feature.stop},eyes.position.y))
  const guide=()=>guideIndex({banks,stops:new Map(),catalog,cart}).groups
  draw(0)
  return {get,band,draw,bus,cues,eyes,slot,aim,banks,cart,guide,player,play:i=>slot(i).demo()}
}
function pointJack(player,eye,index){
  const j=Math.floor(index/4),x=(index%4-1.5)*.186,y=(1.5-j)*.186
  const c=Math.cos(-.211),s=Math.sin(-.211)
  const u=.661+x,h=1.521+c*y-s*.104,front=-.06+s*y+c*.104
  Object.assign(player,guideAim({bank:{...bank,front},slot:{u,h},stop:player},eye))
}

test('both original posters, the six reverse packs and the old bend stop remain on the same cabinet',()=>{
  const signs=[],solid=[]
  patchbay({box(){},put(){},solid:(...p)=>solid.push(p),label:title=>signs.push(title)})
  assert.equal(patchbayPrints.length,8)
  assert.equal(patchbayPrints.filter(p=>p.w>1).length,2)
  assert.equal(patchbayPrints.filter(p=>p.w<1&&p.z>bank.z).length,6)
  assert.equal(solid[0][0],patchbayStop.name)
  for(const name of ['E  PLAY    •    STEP TO BEND','TAP  3','MIX       PLAY',
    ...packs.map(p=>p.name.toUpperCase()+'  $'+p.price)])assert(signs.includes(name))
  const {banks}=display()
  assert.equal(shopTarget(banks,{y:0,...patchbayStop},PLAYER.eyeHeight).u,.661)
})

test('the three packages keep all master panels, stock layers and hanger. The capsule encloses the controller and lead',()=>{
  const {get,cart}=display(),webp=read('../prints/vendors/patchjam.webp')
  const size=webp.readUInt32LE(21)
  assert.equal(webp.toString('ascii',8,16),'WEBPVP8L')
  assert.deepEqual([(size&16383)+1,((size>>>14)&16383)+1],[1536,2048])
  const rects=[]
  for(const p of packs){
    const directory='../studies/claude/vendor-production/derivatives/flats/jobs/'+p.source+'/'
    const layout=JSON.parse(read(directory+'atlas.json'))
    const flat=JSON.parse(read(directory+'flat.json'))
    assert.deepEqual(flat.package_mm,[p.w,p.h,p.d])
    const layers=(p.slot?['card','insert','film']:['carton']).map(name=>get(p.name+' '+name))
    const shape=new Box3()
    for(const layer of layers)shape.union(box(new Mesh(layer.geometry)))
    assert.deepEqual(shape.getSize(new Vector3()).toArray(),flat.package_mm)
    const {uv}=layers[0].geometry.attributes
    for(const [key,face] of Object.entries(layout.faces)){
      assert.deepEqual(face.rect_px,p[key])
      const [u,v,w,h]=p[key],x=p.ox+u/2,y=p.oy+v/2
      rects.push([x,y,w/2,h/2])
      let points=0
      for(let j=0;j<uv.count;j++){
        const a=uv.getX(j)*1536,b=(1-uv.getY(j))*2048
        if(a>=x-.001&&a<=x+w/2+.001&&b>=y-.001&&b<=y+h/2+.001)points++
      }
      assert(points>=4,key)
    }
    for(const [i,origin] of p.copies.entries()){
      const m=new Matrix4()
      for(const layer of layers){
        layer.getMatrixAt(i,m)
        new Vector3().setFromMatrixPosition(m).toArray().forEach((v,j)=>near(v,origin[j]))
      }
      assert(origin[2]-p.d/2000>.156&&origin[2]+p.d/2000<.6)
      if(i)assert(origin[2]-p.copies[i-1][2]>p.d/1000)
    }
    if(p.slot){
      const ray=new Raycaster(new Vector3(0,(p.peg-p.base)*1000,100),new Vector3(0,0,-1))
      assert(layers.every(layer=>!ray.intersectObject(new Mesh(layer.geometry)).length))
      assert(box(new Mesh(layers[2].geometry)).containsBox(box(new Mesh(layers[1].geometry))))
    }
    for(let i=0;i<p.capacity;i++)assert(cart.take(p.id))
    for(const m of [...layers,get(p.name+' count')])assert.equal(m.count,0)
    cart.undo()
    for(const m of layers)assert.equal(m.count,1)
  }
  for(const [x,y,w,h] of Object.values(stamps))
    assert(rects.every(([a,b,c,d])=>a+c<x||b+d<y||a>x+w||b>y+h))
})

test('three drum zones, two mixer controls, the socket panel and three products resolve at both heights',()=>{
  const {banks,guide}=display(),{stop}=feature
  const groups=guide()
  assert.equal(groups[0].rows.length,9)
  assert.equal(guideMatches(groups,'Wave studio','demo')[0].rows.length,6)
  for(const [i,q] of ['red striker','Fix Flow','pocket mini synth'].entries())
    assert.equal(guideMatches(groups,q,'stock')[0].rows[0].id,packs[i].id)
  for(const s of buildFloor().world.solids)if(s.maxY>.05&&s.minY<PLAYER.height)
    assert(stop.x<s.minX-.71||stop.x>s.maxX+.71||stop.z<s.minZ-.71||stop.z>s.maxZ+.71,s.area)
  for(const row of groups[0].rows)for(const eye of [PLAYER.eyeHeight,cartEye]){
    const p={...stop,...guideAim(row,eye)},hit=shopTarget(banks,p,eye)
    assert.equal(hit.u,row.slot.u)
    assert.equal(hit.id,row.id)
    const pitch=shelfPitch(banks,p,eye,cartEye)
    assert.equal(shopTarget(banks,{...p,pitch},cartEye).u,row.slot.u)
    assert.equal(shopTarget(banks,{...p,y:STEP},eye),undefined)
    assert.equal(shopTarget(banks,{...p,z:32.51},eye),undefined)
  }
})

test('every socket changes the real lead without changing the standing or cart target, and the ends stay distinct',()=>{
  const {get,band,draw,play,banks,player,eyes}=display({reduced:true})
  let t=0
  for(const eye of [PLAYER.eyeHeight,cartEye])for(let i=0;i<16;i++){
    eyes.position.y=eye
    pointJack(player,eye,i)
    assert.equal(jackAim(player,eye).socket,i)
    assert.equal(shopTarget(banks,player,eye).u,.661)
    play(5);draw(t+=.222)
    assert(band.sockets.includes(i))
    assert.notEqual(band.sockets[0],band.sockets[1])
    const path=get('Patch lead').geometry.parameters.path
    for(const [j,key] of ['Patch in','Patch out'].entries()){
      const jack=get(key).position,index=band.sockets[j]
      near(jack.x,(index%4-1.5)*.186);near(jack.y,(1.5-Math.floor(index/4))*.186)
      near(jack.distanceTo(path.getPointAt(j)),0)
    }
    for(const p of path.getPoints(12))assert(p.z>.1&&p.z<.229)
  }
})

test('a hit on a pack or demo silences the old catch-all chord, and stepping beside the grid still bends the wheel',()=>{
  const {player,eyes,draw,band,aim,bus,cues,play,cart}=display()
  for(let i=0;i<9;i++){
    aim(i);draw(i*.5)
    const n=cues.length
    bus.emit('action','scan')
    assert.equal(cues.length,n)
    if(i<6){play(i);assert.equal(cues.length,n+1)}
  }
  assert.equal(cart.ticket().count,0)
  for(const s of [-1,1]){
    player.x=bank.x-.661-s*.705
    pointJack(player,eyes.position.y,5)
    play(5)
    assert.equal(band.bend,3*s)
  }
  const pitches=cues.slice(-2).map(cue=>cue[1][0])
  assert.equal(pitches[1]-pitches[0],6)
})

test('the three visible memory lamps and the recorded wave agree when notes repeat or replace an earlier beat',()=>{
  const {get,band,cues,play,draw}=display({reduced:true})
  for(const i of [0,2,2,1])play(i)
  assert.deepEqual(band.wave,[2,2,1])
  assert.deepEqual([1,2,3].map(k=>'#'+get('Wave memory '+k).material.color.getHexString()),
    [waveColors[2],waveColors[2],waveColors[1]])
  play(4)
  const cue=cues.at(-1)
  assert.deepEqual(cue.slice(0,6),wavePhrase(band.wave))
  near(cue[6][1],waveBeat*2)
  near(get('Red wave striker').position.x,16)
  draw(4)
  near(get('Red wave striker').position.x,16)
  for(let i=1;i<=4;i++){
    play(3)
    assert.equal(band.mode,i%4)
    near(get('Grooved dial').rotation.z,[1.72,.55,-.62,-1.79][band.mode])
    assert.equal(cues.at(-1).length,band.mode%2?7:3)
  }
})

test('all effects return finite notes through the shared mute path. Separate visits keep separate music',()=>{
  const a={},b=noiseBand(a),other=noiseBand({})
  assert.equal(b,noiseBand(a))
  assert.deepEqual(wavePhrase().map(n=>n[0]),[12,19,-24,-12,7,14])
  for(const [i,title] of effects.entries()){
    const chord=patchChord(b,6,-3)
    const setting=b.mode
    assert.equal(setting,i)
    assert.equal(chord[0][2]>.7,setting>=2,title)
    assert.equal(chord.length===7,!!(setting%2),title)
    for(const cue of [chord,tapWave(b,2),playWave(b),turnMix(b)])for(const note of cue){
      const [pitch,delay,ring,gain,filter]=note
      assert(note.every(Number.isFinite)&&pitch>=-24&&pitch<=32&&delay>=0)
      assert(ring>.038&&gain<.5&&gain>0&&filter>0)
    }
  }
  assert.deepEqual(other.wave,[0,1,2])
  assert.deepEqual(other.sockets,[0,15])
})

test('the silver dial turns, the beater crosses the three zones and the amber switch returns after playback',()=>{
  const {draw,get,play,band}=display()
  const knob=get('Grooved dial'),cap=get('Playback switch'),head=get('Red wave striker')
  near(knob.rotation.z,1.72)
  play(3);draw(.218)
  assert(knob.rotation.z>.55&&knob.rotation.z<1.72)
  draw(.49)
  near(knob.rotation.z,.55)
  for(const i of [0,1,2])play(i)
  assert.deepEqual(band.wave,[0,1,2])
  play(4);draw(.605)
  assert(cap.position.z<65)
  for(let i=0;i<3;i++){
    draw(.644+i*waveBeat)
    assert(Math.abs(head.position.x-(i-1)*145)<4)
    assert(head.position.z>51&&head.position.z<81)
  }
  draw(2)
  near(cap.position.z,75)
  near(head.position.x,161)
})
