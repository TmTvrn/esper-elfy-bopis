import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {page} from './build.mjs'

const root=new URL('../../../',import.meta.url)
const lab=new URL('art-source/shelf-atlas/display-lab/',root)
const hooks=registerHooks({resolve(id,ctx,next){
  if(id==='three')return {url:new URL('game/node_modules/three/build/three.module.js',root).href,shortCircuit:true}
  if(id.startsWith('floor/'))return {url:new URL(id,lab).href,shortCircuit:true}
  return next(id,ctx)
}})
const {Box3,Vector3}=await import('three')
const {station,unboxed}=await import('./package.js')
hooks.deregister()

test('the opening toy packs the fitted art, original mark, controls and licensed renderer into one offline file',async()=>{
  const html=await page()
  const embedded=path=>readFileSync(new URL(path,lab),'base64')
  assert.ok(html.includes(readFileSync(new URL('game/node_modules/three/LICENSE',root),'utf8')))
  assert.ok(html.includes('data:image/png;base64,'+embedded('studies/claude/vendor-production/derivatives/faces/toys__gunkworks-mixing-kit/mark.png')))
  assert.match(html,/default-src 'none'; img-src data:/)
  assert.doesNotMatch(html,/<script[^>]* src=|(?:src|href)=["']https?:|research\/photos|media\/scenes|file:\/\/|\/workspace\/|\/Users\//i)
  const scripts=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g))
  assert.equal(scripts.length,1)
  const code=scripts[0][1]
  assert.doesNotThrow(()=>new Function(code))
  assert.ok(code.includes('data:image/webp;base64,'+embedded('prints/vendors/gunkworks-kit.webp')))
  for(const s of ['Reverse tuck carton','Bubblepox pump','Purple paddle','Swirl','AudioContext'])assert.ok(code.includes(s),s)
})

test('the carton opens before the lift, the hose unfolds and the tray can be repacked',()=>{
  const {root,pose}=station(),get=n=>root.getObjectByName(n)
  const bounds=o=>new Box3().setFromObject(o)
  const center=o=>bounds(o).getCenter(new Vector3())
  const carton=get('Reverse tuck carton'),tray=get('Standing insert'),cup=get('Lime mixing cup'),pump=get('Bubblepox pump')
  root.updateMatrixWorld(true)
  const rest=bounds(carton)
  assert.deepEqual(rest.getSize(new Vector3()).toArray(),[420,320,200])
  const packed=center(cup).x-center(pump).x
  assert.equal(packed,155)
  for(let i=0;i<=100;i++){
    const t=i/100
    pose(t)
    root.updateMatrixWorld(true)
    if(t<.344)assert.equal(bounds(tray).min.y,2)
    if(t>=.345&&t<unboxed){
      assert(bounds(get('Left flap')).max.x<bounds(tray).min.x)
      assert(bounds(get('Right flap')).min.x>bounds(tray).max.x)
      assert(bounds(get('Lid')).max.z<bounds(tray).min.z)
    }
    if(t>=unboxed&&t<.625)assert(bounds(tray).min.y>bounds(carton).min.y+320)
    const spacing=center(cup).x-center(pump).x
    assert(spacing>=154.999&&spacing<=196.001)
    if(i===100)assert.equal(spacing,196)
  }
  pose(0)
  root.updateMatrixWorld(true)
  assert(rest.equals(bounds(carton)))
  assert.equal(center(cup).x-center(pump).x,packed)
})
