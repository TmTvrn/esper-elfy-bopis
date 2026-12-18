import {test} from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {flights,notes,song,trace} from './sky.mjs'
import {page} from './build.mjs'
import {nightInks,constellation} from '../../../art-source/shelf-atlas/display-lab/floor/moonmilk-press.js'

const url=new URL('../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Vector3}=await import('three')
const {pantryPrints}=await import('../../../art-source/shelf-atlas/display-lab/floor/pantry.js')
const {nightShake,duration}=await import('../../../art-source/shelf-atlas/display-lab/floor/dipper-wash.js')
hooks.deregister()

test('three different tunes use the five printed stars without losing progress after a wrong note',()=>{
  assert.equal(flights.length,3)
  assert.equal(new Set(flights.map(f=>f.order.join())).size,3)
  assert.equal(constellation.length,5)
  for(const [x,y] of constellation)assert.ok(x>0&&x<1&&y>0&&y<1)
  for(const [round,{order}] of flights.entries()){
    const chart=trace(round)
    assert.deepEqual([...order].sort(),[0,1,2,3,4])
    for(const [i,k] of order.entries()){
      assert.equal(chart.next,k)
      assert.equal(chart.tap((k+1)%5),false)
      assert.equal(chart.count,i)
      assert.equal(chart.complete,false)
      assert.equal(chart.tap(k),true)
    }
    assert.equal(chart.complete,true)
    assert.equal(chart.tap(undefined),false)
    assert.equal(chart.count,5)
    assert.deepEqual(song(order).map(([n,t])=>[n,t]),order.map((k,i)=>[notes[k],.34*i]))
  }
})

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' vs '+b)
function stage(){
  const root=new Group(),pour=nightShake(root,pantryPrints(nightInks))
  const item=k=>root.getObjectByName('Moonmilk • '+k)
  return {root,pour,stream:item('stream'),surface:item('level'),cup:item('tasting cup')}
}

test('a moving spout pours into the fixed cup, the last drop lands and the next cup starts low',()=>{
  const {root,pour,stream,surface,cup}=stage()
  const body=root.getObjectByName('Little Dipper')
  const leg=new Vector3(),up=new Vector3(0,1,0)
  const bounds=new Box3()
  const middle=root.getObjectByName('Pocket sky • middle fold')
  const leaf=root.getObjectByName('Pocket sky • eastern fold')
  const far=root.getObjectByName('Pocket sky • western fold')
  let level=0,contact=0,flight=0
  for(let i=0;i<=120;i++){
    const age=i*duration/120,tip=pour(age+.5,age)
    root.updateMatrixWorld(true)
    assert.ok(surface.position.y>=level&&surface.position.y<=332)
    level=surface.position.y
    close(cup.parent.position.x,-311)
    close(cup.parent.rotation.z,0)
    assert.ok(body.rotation.z>0)
    // The inactive droplets are parked at the origin until the first splash.
    if(i%10===0)root.traverseVisible(o=>{if(o.isMesh)bounds.expandByObject(o,true)})
    if(age<=.67||age>=2.47)assert.equal(stream.visible,false)
    if(!stream.visible)continue
    flight++
    let end
    for(const segment of stream.children.slice(0,-1)){
      leg.copy(up).applyQuaternion(segment.quaternion).multiplyScalar((segment.scale.y-2.9)*.5)
      const start=segment.position.clone().sub(leg)
      if(end)close(start.distanceTo(end),0)
      else if(age<2.105)close(start.distanceTo(tip),0)
      end=segment.position.clone().add(leg)
      assert.ok(end.y<start.y)
    }
    if(age>=1.017){
      contact++
      close(end.x,-311)
      close(end.y,level)
      close(end.z,0)
    }
  }
  assert.ok(contact>42&&flight>55)
  assert.equal(level,332)
  assert.ok(bounds.max.y<1350&&bounds.min.y>=-.001)
  assert.ok(middle&&Math.abs(leaf.parent.rotation.y)<.04&&Math.abs(far.parent.rotation.y)<.04)
  pour(0,-1)
  close(surface.position.y,314)
  assert.ok(leaf.parent.rotation.y>1&&far.parent.rotation.y< -1)
})

test('each leaf uses its own third of the chart print and opens toward the shopper',()=>{
  const {pour,root}=stage()
  pour(1,duration)
  root.updateMatrixWorld(true)
  let x=-Infinity
  for(const [k,name] of ['western','middle','eastern'].entries()){
    const leaf=root.getObjectByName('Pocket sky • '+name+' fold')
    const center=leaf.getWorldPosition(new Vector3())
    assert.ok(center.x>x&&center.z>120)
    x=center.x
    const uv=leaf.geometry.attributes.uv
    const visible=[]
    for(let j=0;j<uv.count;j++)if(uv.getX(j)<.9)visible.push(uv.getX(j))
    const start=388+376*k/3
    assert.ok(Math.abs(Math.min(...visible)*1536-start)<.001)
    assert.ok(Math.abs(Math.max(...visible)*1536-start-376/3)<.001)
  }
})

test('one offline file includes the poster, the model, motion control and the star chart',async()=>{
  const html=await page()
  assert.ok(html.includes('data:image/webp;base64,'))
  for(const id of ['scene','poster','main','chart','audio'])assert.ok(html.includes('id="'+id+'"'))
  assert.ok(html.includes('prefers-reduced-motion'))
  assert.ok(!/@@PRINT@@|<script[^>]*\bsrc=|<link[^>]*\bhref="https?:|file:\/\/\/|\/workspace\//i.test(html))
})
