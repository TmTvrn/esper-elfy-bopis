import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {page} from './build.mjs'

const root=new URL('../../../',import.meta.url)
const lab=new URL('art-source/shelf-atlas/display-lab/',root)
const hooks=registerHooks({resolve(id,context,next){
  if(id==='three')return {url:new URL('game/node_modules/three/build/three.module.js',root).href,shortCircuit:true}
  if(id.startsWith('floor/'))return {url:new URL(id,lab).href,shortCircuit:true}
  return next(id,context)
}})
const {Box3,Vector3}=await import('three')
const {workshop,seconds,riders}=await import('./workshop.js')
const {inhabitants}=await import('floor/monster-marsh.js')
hooks.deregister()
const bounds=o=>new Box3().setFromObject(o,true)
const near=(a,b)=>assert.ok(Math.abs(a-b)<.001,a+' should be near '+b)
function perform(w,i){
  assert.equal(w.begin(i),true)
  w.advance(seconds)
}

test('the private one-file build carries the shelf artwork, Three license and no remote dependencies',async()=>{
  const html=await page()
  assert.ok(html.includes(readFileSync(new URL('game/node_modules/three/LICENSE',root),'utf8')))
  assert.match(html,/default-src 'none'; img-src data:/)
  assert.doesNotMatch(html,/<script[^>]* src=|(?:src|href)=["']https?:|research\/photos|media\/scenes|file:\/\/|\/workspace\/|\/Users\//i)
  const scripts=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g))
  assert.equal(scripts.length,1)
  const code=scripts[0][1]
  assert.doesNotThrow(()=>new Function(code))
  const image='data:image/webp;base64,'+readFileSync(new URL('prints/vendors/monster-maker.webp',lab),'base64')
  assert.ok(code.includes(image))
  assert.equal(code.indexOf(image),code.lastIndexOf(image))
  for(const s of ['Monster Maker','Mutation Station','Mondomold','Swamp Club','The Hitchhiker',
    'AudioContext','prefers-reduced-motion','pointerdown','pointercancel','escape'])assert.ok(html.includes(s),s)
})

test('single packages use the actual material layers and keep the six-face print and size',()=>{
  const {packages}=workshop()
  const sizes=[[417,538,227],[300,200,300],[120,160,40]]
  const names=['Mutation Station','Mondomold','Swamp Club']
  const paper=packages[0].getObjectByName('Mutation Station print').material
  for(const [i,p] of packages.entries()){
    assert.equal(p.name,names[i])
    assert.equal(p.children.length,i===0?3:2)
    // The carton print defines its six faces. Only the front's two
    // enamel marks extend beyond them. Check their relief separately.
    const outer=bounds(p)
    const shell=i===0?bounds(p.getObjectByName('Mutation Station print')):outer
    assert.deepEqual(shell.getSize(new Vector3()).toArray(),sizes[i])
    assert.equal(shell.min.y,0)
    if(i===0){
      assert.deepEqual(outer.min.toArray(),shell.min.toArray())
      assert.equal(outer.max.x,shell.max.x)
      assert.equal(outer.max.y,shell.max.y)
      near(outer.max.z-shell.max.z,.4216)
    }
    const center=shell.getCenter(new Vector3())
    near(center.z,0)
    near(center.x,0)
    assert.ok(p.children.every(m=>m.isMesh&&!m.isInstancedMesh))
    assert.equal(p.getObjectByName(p.name+' print').material,paper)
  }
  assert.equal(packages[0].getObjectByName('Mutation Station film').material.transparent,true)
})

test('held controls pause the real shelf mechanism and the three distinct actions unlock Mix',()=>{
  const calls=[]
  const w=workshop(cue=>calls.push(cue))
  const [crest,press,carousel]=w.samples
  const cap=crest.getObjectByName('Cobalt crest')
  const stems=press.getObjectByName('Three stems')
  const drop=carousel.getObjectByName('Catch a drop')
  assert.equal(w.begin(3),false)
  assert.equal(cap.position.y,170)
  assert.equal(w.begin(0),true)
  w.advance(.494)
  assert.equal(cap.position.y,257)
  assert.equal(w.begin(1),false)
  w.advance(.494)
  assert.equal(cap.position.y,257)
  w.advance(seconds)
  assert.equal(cap.position.y,233)
  perform(w,0)
  assert.equal(cap.position.y,170)
  assert.equal(w.begin(1),true)
  w.advance(.537)
  assert.equal(stems.visible,false)
  w.advance(seconds)
  assert.equal(stems.visible,true)
  assert.equal(stems.material.color.getHex(),0xff5499)
  assert.equal(w.unlocked(),false)
  assert.equal(w.begin(2),true)
  w.advance(.66)
  assert.ok(drop.position.y>241&&drop.position.y<402)
  w.advance(seconds)
  assert.equal(drop.position.y,402)
  assert.equal(w.unlocked(),true)
  assert.deepEqual(w.count,[2,1,1,0])
  assert.equal(calls.length,4)
  assert.ok(calls.every(notes=>Array.isArray(notes)&&notes.length>=5))
  for(let i=0;i<riders.length;i++){
    if(i)perform(w,2)
    const highest=inhabitants.map(n=>carousel.getObjectByName(n)).sort((a,b)=>b.position.y-a.position.y)[0]
    assert.equal(highest.name,riders[i])
    assert.equal(inhabitants[w.passenger],riders[i])
  }
})

test('the sixteen combinations have one seated passenger each and leave the shelf toys untouched',()=>{
  const w=workshop()
  for(let i=0;i<3;i++)perform(w,i)
  const [,press,carousel,newToy]=w.samples
  const seat=newToy.getObjectByName('Rider socket'),wing=newToy.getObjectByName('Right wing')
  const tint=wing.getObjectByName('Three stems').material
  const colors=new Set(),pairs=new Set()
  assert.equal(w.color,1)
  assert.equal(w.passenger,3)
  for(let i=0;i<4;i++){
    for(let j=0;j<4;j++){
      const on=inhabitants.map(n=>seat.getObjectByName(n)).filter(o=>o.visible)
      assert.equal(on.length,1)
      const rider=on[0],original=carousel.getObjectByName(rider.name)
      assert.equal(rider.name,inhabitants[w.passenger])
      assert.equal(rider.geometry,original.geometry)
      assert.notEqual(rider,original)
      near(rider.position.y,16)
      colors.add(tint.color.getHex())
      pairs.add(rider.name+' '+tint.color.getHexString())
      w.swapColor()
    }
    w.swapRider()
  }
  assert.equal(pairs.size,16)
  assert.equal(colors.size,4)
  assert.equal(press.getObjectByName('Three stems').material.color.getHex(),0xff5499)
  const y=seat.position.y
  w.lift(true)
  assert.ok(seat.position.y>y+50)
  w.lift(false)
  near(seat.position.y,y)
  const x=wing.rotation.z
  assert.equal(w.begin(3),true)
  w.advance(.382)
  assert.notEqual(wing.rotation.z,x)
  assert.ok(seat.position.y>y)
  w.advance(seconds)
  near(seat.position.y,y)
  near(wing.rotation.z,x)
  assert.equal(carousel.getObjectByName('Tangerine fan').position.y,150)
})
