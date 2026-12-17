import {test} from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {pressure,journey,gates,start,distance,judge,span} from './current.mjs'
import {page,print} from './build.mjs'
import {tideStock} from '../../../art-source/shelf-atlas/display-lab/floor/tide-feature.js'

const url=new URL('../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Vector3,Triangle}=await import('three')
const {openCarton,dims,pump}=await import('./product.js')
const {lagoon}=await import('./lagoon.js')
hooks.deregister()
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-8,x+' vs '+y)

test('the gauge, scoring and resting position agree on every pass',()=>{
  assert.equal(gates.length,5)
  for(const gate of gates){
    for(const cycle of [0,2,4]){
      const p=pressure((cycle+gate.center)*gate.seconds,gate)
      close(p,gate.center)
      assert.equal(judge(gate,p).points,100)
      assert.equal(judge(gate,gate.center+gate.band*.95).points,53)
      assert.equal(judge(gate,gate.center-gate.band*1.01).points,0)
      close(pressure((cycle+2-gate.center)*gate.seconds,gate),p)
    }
    for(const power of [0,gate.center,1]){
      let last=start
      for(let n=0;n<250;n++){
        const {x,v,t,done}=journey(power,n/100)
        assert.ok(x>=last-1e-7&&x<=start+span)
        assert.ok(v>=0&&Number.isFinite(v))
        if(n&&n<125){
          const delta=(journey(power,n/100+.00001).x-journey(power,n/100-.00001).x)/.00002
          assert.ok(Math.abs(v-delta)<1e-7)
        }
        assert.equal(t===1,done)
        last=x
      }
      close(last,distance(power))
    }
  }
})

test('the printed carton and the opening tray use real shelf dimensions',()=>{
  const {uv}=print()
  assert.equal(Object.keys(uv).length,6)
  const {root,shell,tray,racer,bulb,flags,hinge,open}=openCarton(null,uv)
  const {w,h,d}=tideStock.find(p=>p.id==='tide-racer')
  assert.deepEqual([dims.w,dims.h,dims.d],[w,h,d])
  const bounds=obj=>new Box3().setFromObject(obj,true)
  const pack=bounds(root)
  const size=pack.getSize(new Vector3())
  assert.ok(size.distanceTo(new Vector3(w,h,d))<1e-6)
  const cavity=pack.clone().expandByScalar(-.004)
  assert.ok(cavity.containsBox(bounds(tray)))
  const all=[racer,bulb,...flags]
  for(const obj of all){
    const b=bounds(obj)
    assert.ok(cavity.containsBox(b),obj.name)
    if(obj===racer)continue
    for(const other of [bulb,...flags]){
      if(other===obj)continue
      assert.ok(!b.intersectsBox(bounds(other)),obj.name+' and '+other.name)
    }
    // The flags fit in the corner over the bow. An enclosing cuboid for
    // the entire hull and mast would wrongly occupy that empty space.
    const gap=b.clone().expandByScalar(.003)
    racer.traverse(o=>{
      if(!o.geometry)return
      const {index,attributes:{position}}=o.geometry
      const face=new Triangle()
      for(let i=0;i<index.count;i+=3){
        face.setFromAttributeAndIndices(position,index.getX(i),index.getX(i+1),index.getX(i+2))
        for(const v of [face.a,face.b,face.c])v.applyMatrix4(o.matrixWorld)
        assert.ok(!gap.intersectsTriangle(face),obj.name+' near '+o.name)
      }
    })
  }
  const fitted=bounds(racer)
  assert.ok(fitted.min.z>-.09095&&fitted.max.z<.091)
  assert.ok(fitted.max.x<.1235&&fitted.max.y<.1865)
  for(let i=0;i<=100;i++){
    open(i/100)
    if(i<28)assert.equal(tray.position.x,0)
    if(i>=28)assert.ok(bounds(hinge).max.z<bounds(tray).min.z)
  }
  assert.ok(tray.position.x-shell.position.x>w)
  open(0)
  assert.ok(pack.equals(bounds(root)))
  const grip=pump()
  const high=bounds(grip.group).max.y
  grip.press(1)
  assert.ok(bounds(grip.group).max.y<high-.03)
})
test('all animated surfaces are finite and refer to existing vertices',()=>{
  const {pool,pose}=lagoon()
  for(const target of gates)for(const t of [0,.4,.8,1.1]){
    const {x,v}=journey(target.center,t)
    pose({time:t,x,v,p:.6,target,still:false,hit:false})
    pool.updateMatrixWorld(true)
    pool.traverse(o=>{
      assert.ok(o.matrixWorld.elements.every(Number.isFinite),o.name)
      if(!o.geometry)return
      const {index,attributes:{position,normal}}=o.geometry
      assert.ok(position.array.every(Number.isFinite))
      if(normal)assert.ok(normal.array.every(Number.isFinite))
      if(index)assert.ok(index.array.every(k=>k<position.count),o.name)
    })
  }
})
test('one offline page contains the approved logo, die and Three license',async()=>{
  const html=await page()
  assert.equal((html.match(/data:image\/webp;base64,/g)||[]).length,2)
  assert.ok(html.includes('Permission is hereby granted'))
  assert.ok(!/\/\*TOY\*\/|@@LOGO@@|\/\*PRINT\*\/|<script[^>]+src=|<link[^>]+href=/.test(html))
})

test('the 14 second film uses the working toy and its landing rule',async()=>{
  const {seconds,storyboard,target}=await import('./spot-times.mjs')
  const html=await page(true)
  assert(html.includes('<canvas id="frame"'))
  assert(html.includes('Permission is hereby granted'))
  assert(!html.includes('/*PRINT*/'))
  const sample=t=>storyboard(t/seconds)
  assert.equal(seconds*24,336)
  assert.equal(sample(0).unpack,0)
  assert.equal(sample(4.63).unpack,1)
  assert.equal(sample(7.91).p,target.center)
  assert.equal(sample(8).surge.x,start)
  assert.equal(sample(10).surge.x,distance(target.center))
  assert.equal(sample(10).surge.v,0)
  for(const t of [5.6,12.86])close(sample(t).wave,.5)
  for(const name of ['unpack','hero','push','scale','a'])close(sample(0)[name],sample(seconds)[name])
})
