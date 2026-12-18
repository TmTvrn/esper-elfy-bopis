import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import feature,{loopBank} from '../floor/patchbay-loop-feature.js'
import {packs} from '../floor/patchjam-feature.js'
import {cartEye} from '../floor/shot-framing.js'
import {basket,shopTarget,shelfPitch} from '../floor/shop.js'
import {guideAim,guideIndex,guideMatches} from '../floor/product-guide.js'
import {phrase,rewire,hit} from '../floor/patchbay-notes.js'

const three=new URL('../../../../game/node_modules/three/',import.meta.url)
const hooks=registerHooks({resolve(id,ctx,next){
  const path=id==='three'?'build/three.module.js':id.startsWith('three/addons/')?'examples/jsm/'+id.slice(13):null
  return path?{url:new URL(path,three).href,shortCircuit:true}:next(id,ctx)
}})
const {Group,Box3,Color}=await import('three')
const {default:build}=await import('../floor/patchjam-live.js')
const {patchbaySynth}=await import('../floor/patchbay-synth.js')
hooks.deregister()

function studio(){
  const scene=new Group(),stops=new Map(),banks=[],cart=basket(),catalog=new Map(),events=new Map(),sounds=[],opens=[]
  const shop={register(bank,items,show,stop){
    banks.push(bank)
    if(stop)stops.set(bank,stop)
    for(const p of items){
      catalog.set(p.id,p)
      cart.stock(p.id,p,n=>show(p.id,n))
    }
  }}
  const bus={
    on(name,f){if(!events.has(name))events.set(name,[]);events.get(name).push(f)},
    emit(name,value){for(const fn of events.get(name)??[])fn(value)}
  }
  bus.on('sound',cue=>sounds.push(cue))
  const eyes={position:{y:PLAYER.eyeHeight}},player={...feature.stop}
  const ctx={scene,track(){},bus,shop,player,cameras:{active:eyes,eyes},controls:{active:true},reduced:true}
  const original=patchbaySynth(ctx)
  const animate=build(ctx,(c,options)=>{assert.equal(c,ctx);opens.push(options)})
  bus.emit('start',{mode:'browse'})
  original(.4)
  animate(.4)
  scene.updateMatrixWorld(true)
  return {scene,banks,player,eyes,opens,sounds,bus,cart,guide:guideIndex({banks,cart,catalog,stops}).groups}
}
test('the sequencer is a separate free stop at either height, in front of the original poster',()=>{
  const {scene,banks,guide,player,cart}=studio()
  const groups=guideMatches(guide,'Patchbay Loop','demo')
  assert.equal(groups.length,1)
  assert.equal(groups[0].rows.length,1)
  const row=groups[0].rows[0]
  assert.equal(row.stop,feature.stop)
  const first=shopTarget(banks,player,PLAYER.eyeHeight)
  assert.equal(first.label,loopBank.slots[0].label)
  const pitch=shelfPitch(banks,player,PLAYER.eyeHeight,cartEye)
  assert.equal(shopTarget(banks,{...player,pitch},cartEye).label,first.label)
  for(const eye of [PLAYER.eyeHeight,cartEye]){
    const p={...player,...guideAim(row,eye)}
    assert.equal(shopTarget(banks,p,eye).demo,first.demo)
  }
  assert.equal(guide.flatMap(g=>g.rows).filter(s=>s.id).length,packs.length)
  for(const p of packs)assert.equal(cart.available(p.id),p.capacity)
  for(const name of ['feet','E','lights','leads']){
    const mesh=scene.getObjectByName('Patchbay Loop · '+name)
    const {min,max}=new Box3().setFromObject(mesh,true)
    assert.ok(min.x>=loopBank.x+.189&&max.x<=loopBank.x+1.319,name)
    assert.ok(min.y>=.85499&&max.y<1.07,name)
    assert.ok(min.z>=loopBank.z-.569&&max.z<loopBank.z-.08,name)
  }
})
test('opening the sampler stays silent and returns the edited pattern and new cable paths until a fresh visit',()=>{
  const {scene,banks,player,eyes,bus,opens,sounds,cart}=studio()
  const open=()=>{
    bus.emit('action','scan')
    shopTarget(banks,player,eyes.position.y).demo()
    assert.deepEqual(sounds,[])
    assert.equal(cart.size,0)
    return opens.at(-1)
  }
  // Stand where the original free-playing arc would also hear the E key.
  player.x-=.47
  const start=open()
  assert.equal(start.muted,false)
  assert.deepEqual(start.start,phrase())
  const lamps=scene.getObjectByName('Patchbay Loop · lights')
  const lead=()=>scene.getObjectByName('Patchbay Loop · leads')
  const original=lead()
  const color=()=>{const c=new Color();lamps.getColorAt(0,c);return c.getHex()}
  const lit=color()
  assert.equal(lamps.count,64)
  const muted=hit(start.start,0,0,0)
  start.change(muted)
  assert.equal(lead(),original)
  assert.notEqual(color(),lit)
  const next=rewire(muted,2,4)
  start.change(next)
  assert.notEqual(lead(),original)
  bus.emit('action','mute')
  assert.equal(open().muted,true)
  assert.equal(opens.at(-1).start,next)
  bus.emit('start',{mode:'browse'})
  assert.equal(color(),lit)
  assert.deepEqual(open().start,phrase())
})
