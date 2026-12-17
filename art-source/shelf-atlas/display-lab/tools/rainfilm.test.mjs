import {test} from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {setImmediate} from 'node:timers/promises'
import {theatre} from '../floor/moonfilm-feature.js'
import {marquee} from '../floor/rainfilm-feature.js'
import {STEP} from '../floor/curve.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,MeshBasicMaterial,Vector3}=await import('three')
const {cinema,filmPlayer}=await import('../floor/rainfilm-live.js')
const {lounge,inView}=await import('../floor/moonfilm-live.js')
hooks.deregister()

test('the two fronts share one silent reel, face opposite traffic and leave clear headroom',()=>{
  const frame=cinema(new MeshBasicMaterial())
  const bounds=new Box3().setFromObject(frame)
  assert.ok(bounds.min.y>2.6)
  assert.ok(bounds.max.y<=STEP-.4775+.00001)
  const entry=frame.getObjectByName('SipZip • Entry screen')
  const back=frame.getObjectByName('SipZip • Return screen')
  assert.equal(entry.material,back.material)
  assert.equal(entry.geometry,back.geometry)
  assert.equal(entry.geometry.parameters.width/entry.geometry.parameters.height,8/5)
  for(const [panel,side] of [[entry,-1],[back,1]]){
    assert.equal(panel.getWorldDirection(new Vector3()).z,side)
    assert.ok((panel.getWorldPosition(new Vector3()).z-marquee.z)*side>.1)
  }
  assert.equal(frame.children.length,3)
})

function screening(regatta=false,first){
  const play=[],clip=Object.assign(new EventTarget(),{
    pauses:0,pause(){this.pauses++},
    play(){return new Promise((resolve,reject)=>play.push({resolve,reject}))}
  })
  const still={},texture={},material=new MeshBasicMaterial()
  material.map=still
  const tick=filmPlayer({clip,still,material,texture,regatta,first})
  return {tick,play,clip,still,texture,material}
}
test('load once on first view and use the correct color conversion for each texture',()=>{
  const {tick,play,clip,still,texture,material}=screening()
  tick(false)
  assert.equal(clip.src,undefined)
  tick(true)
  tick(true)
  assert.match(clip.src,/prints\/motion\/sipzip\.webm$/)
  assert.equal(material.map,still)
  assert.equal(play.length,1)
  const version=material.version
  clip.dispatchEvent(new Event('playing'))
  assert.equal(material.map,texture)
  assert.equal(material.version,version+1)
  tick(false)
  tick(false)
  assert.equal(clip.pauses,1)
  tick(true)
  assert.equal(play.length,2)
  clip.dispatchEvent(new Event('playing'))
  assert.equal(material.version,version+1)
  clip.dispatchEvent(new Event('error'))
  assert.equal(material.map,still)
  assert.equal(material.version,version+2)
  tick(false)
  tick(true)
  assert.equal(play.length,2)
})
test('an interrupted request cannot blank a later screening',async()=>{
  const {tick,play,clip,texture,material}=screening()
  tick(true)
  tick(false)
  tick(true)
  play[1].resolve()
  clip.dispatchEvent(new Event('playing'))
  play[0].reject(new DOMException('Leaving','AbortError'))
  await setImmediate()
  assert.equal(material.map,texture)
  assert.equal(clip.pauses,1)
})
test('blocked autoplay stays on the print, even after a later playing event',async()=>{
  const {tick,play,clip,still,material}=screening()
  tick(true)
  play[0].reject(new DOMException('Blocked','NotAllowedError'))
  await setImmediate()
  clip.dispatchEvent(new Event('playing'))
  tick(false)
  tick(true)
  assert.equal(play.length,1)
  assert.equal(material.map,still)
})
test('both private assets are present and the playback file uses VP9',()=>{
  const clip=readFileSync(new URL('../prints/motion/sipzip.webm',import.meta.url))
  assert.equal(clip.readUInt32BE(0),0x1a45dfa3)
  assert.ok(clip.includes('V_VP9'))
  const poster=readFileSync(new URL('../prints/vendors/rain-sign.webp',import.meta.url))
  assert.equal(poster.subarray(8,12).toString(),'WEBP')
})

test('the two films share a screen, alternate on their last frames and pause out of sight',()=>{
  const {tick,play,clip,still,texture,material}=screening(true)
  tick(true)
  assert.match(clip.src,/sipzip\.webm$/)
  assert.equal(clip.loop,false)
  clip.dispatchEvent(new Event('playing'))
  clip.dispatchEvent(new Event('ended'))
  assert.equal(play.length,2)
  assert.match(clip.src,/blueberry\.webm$/)
  assert.equal(material.map,still)
  clip.dispatchEvent(new Event('playing'))
  assert.equal(material.map,texture)
  tick(false)
  clip.dispatchEvent(new Event('ended'))
  assert.equal(play.length,2)
  tick(true)
  clip.dispatchEvent(new Event('ended'))
  assert.match(clip.src,/sipzip\.webm$/)
  assert.equal(play.length,4)
})

test('a missing second film leaves the original running',async()=>{
  const {tick,play,clip,material,texture}=screening(true)
  tick(true)
  clip.dispatchEvent(new Event('ended'))
  clip.dispatchEvent(new Event('error'))
  assert.equal(clip.loop,true)
  assert.match(clip.src,/sipzip\.webm$/)
  clip.dispatchEvent(new Event('playing'))
  play[1].reject(new DOMException('Decoding','NotSupportedError'))
  await setImmediate()
  assert.equal(material.map,texture)
  const clipBytes=readFileSync(new URL('../prints/motion/blueberry.webm',import.meta.url))
  assert.equal(clipBytes.readUInt32BE(0),0x1a45dfa3)
  assert(clipBytes.includes('V_VP9'))
})

test('four moons suspend a silent two-sided film between the picnic table and the night counter',()=>{
  const sign=lounge(new MeshBasicMaterial())
  const b=new Box3().setFromObject(sign)
  assert.ok(b.min.y>STEP+2.62)
  assert.ok(Math.abs(b.max.y-(2*STEP-.4775))<.001)
  assert.ok(b.min.z>2.05&&b.max.z<5.93)
  const a=sign.getObjectByName('Moonmilk • Western screen')
  const c=sign.getObjectByName('Moonmilk • Eastern screen')
  assert.equal(a.material,c.material)
  assert.equal(a.geometry,c.geometry)
  assert.ok(Math.abs(a.geometry.parameters.width/a.geometry.parameters.height-8/5)<1e-9)
  assert.ok(a.getWorldDirection(new Vector3()).x<-.9999)
  assert.ok(c.getWorldDirection(new Vector3()).x>.9999)
  for(const y of [1.65,2*STEP+1.65,STEP+.97,STEP+1.65]){
    for(const d of [-1,1])assert.equal(inView({x:theatre.x+d*2,y}),y>STEP&&y<STEP*2)
    assert.equal(inView({x:theatre.x,y}),false)
  }
})

test('the balcony has its own print and a single Moonmilk loop, independent of the water aisle',()=>{
  const film=new URL('../prints/motion/moonmilk.webm',import.meta.url)
  assert.ok(readFileSync(film).includes('V_VP9'))
  const card=readFileSync(new URL('../prints/vendors/moon-sign.webp',import.meta.url))
  assert.equal(card.toString('ascii',8,12),'WEBP')
  const {tick,clip,still,material,texture}=screening(false,film.href)
  tick(false)
  assert.equal(clip.src,undefined)
  tick(true)
  assert.equal(clip.loop,true)
  assert.equal(clip.src,film.href)
  clip.dispatchEvent(new Event('playing'))
  assert.equal(material.map,texture)
  clip.dispatchEvent(new Event('error'))
  assert.equal(material.map,still)
  assert.equal(clip.src,film.href)
})
