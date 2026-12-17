import assert from 'node:assert/strict'
import test from 'node:test'
import { guest, guestStop } from '../floor/guest.js'
import { buildFloor } from '../floor/plan.js'

const room=[], parts=[]
guest({
  solid:(area,minX,maxX,minZ,maxZ,minY,maxY)=>room.push({area,minX,maxX,minZ,maxZ,minY,maxY}),
  box:(...p)=>parts.push(p),put:(_, ...p)=>parts.push(p),label:()=>{}
})
const shop=buildFloor().world.solids.filter(b=>b.area!==guestStop.name)
const intersects=(a,b)=>a.minX<b.maxX && a.maxX>b.minX && a.minZ<b.maxZ && a.maxZ>b.minZ &&
  a.minY<b.maxY && a.maxY>b.minY

test('family room fits beneath Speedway and off the front windows',()=>{
  for(const [x,y,z,w,h,d] of parts){
    assert.ok(x-w/2>=13.3 && x+w/2<=17.2 && y+h/2<=3.5 && z-d/2>=.19 && z+d/2<=4.53)
  }
  for(const a of room)for(const b of shop)assert.ok(!intersects(a,b),b.area)
})

test('stroller turn, two-way cross aisle and Snack Express approach stay clear',()=>{
  // A 1.6 m square contains every orientation of a 70 × 120 cm stroller.
  for(const [minX,maxX,minZ,maxZ] of [
    [guestStop.x-.8,guestStop.x+.8,1.5,guestStop.z+.8],
    [11.5,19,4.6,7.4],
    [8.5,12.75,1.05,4.6],
    [17.2,19,.3,5],
  ]){
    const sweep={minX,maxX,minZ,maxZ,minY:.04,maxY:2.2}
    for(const b of [...room,...shop])assert.ok(!intersects(sweep,b),b.area+' in '+JSON.stringify(sweep))
  }
})
