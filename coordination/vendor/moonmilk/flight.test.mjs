import {test} from 'node:test'
import assert from 'node:assert/strict'
import {constellation} from '../../../art-source/shelf-atlas/display-lab/floor/moonmilk-press.js'
import {seconds,flight,leafAt,starTrip} from './flight.mjs'
import {page} from './build.mjs'

test('the looping sky releases each star from its actual third of the open sleeve',()=>{
  assert.deepEqual(flight(0),flight(1))
  assert.deepEqual(flight(.25),flight(10.25))
  assert.equal(seconds*24,384)
  assert.equal(flight(0).title,1)
  assert.equal(flight(10/seconds).message,1)
  assert.deepEqual(constellation.map(p=>leafAt(p)[0]),[0,0,1,2,2])
  for(const [i,point] of constellation.entries()){
    const [k,x,y,z]=leafAt(point)
    assert.ok(Math.abs(x)<61.5&&Math.abs(y)<45.5&&z===1)
    assert.ok(Math.abs((x+61.5+k*123)/369-point[0])<1e-10)
    const start=[362+140*i,567],end=[1124,355]
    const trip=t=>starTrip(flight(t/seconds),i,point,start,end)
    const a=trip(6.5),b=trip(10.5),c=trip(15.5)
    assert.deepEqual([a.x,a.y,a.alpha],start.concat(0))
    assert.ok(b.y<start[1]&&b.x>=80&&b.x<1370&&b.alpha===1)
    assert.ok(Math.hypot(c.x-end[0],c.y-end[1])<1e-9&&c.alpha===0)
  }
})
test('the film template has a keyboard control and works offline without the reference plate',async()=>{
  const html=await page(true)
  assert.match(html,/id="frame" role="button" tabindex="0"/)
  assert.match(html,/studioFrame/)
  assert.match(html,/prefers-reduced-motion/)
  assert(!html.includes('data:image/')&&!html.includes('@@PRINT@@'))
  assert.ok(html.includes('Permission is hereby granted'))
})
