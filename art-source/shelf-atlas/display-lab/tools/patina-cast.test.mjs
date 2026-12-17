import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'
import {abyssWall} from '../floor/abyss-wall.js'

// Allow 334 extra faces here for the grilles, rolled cuffs and copperwork.
// The packed bounds, vertex reduction and original switch still apply.
const {dimensions,shells,supports,surface,points,indices}=castStudy('patinaut','collectibles',{maxTriangles:3860})
test('Patinaut keeps the packed envelope within the copperwork budget',dimensions)
test('the captain’s castings are closed solids',shells)
test('both boots stay on the Abyss Club plinth and sample disc',supports)
test('the vents, studs and crossed arms all connect with no pierced shells',()=>{
  const {groups,crossings}=castContacts({pos:points.map(v=>v.toArray()),indices})
  assert.equal(groups.length,1)
  assert.deepEqual(crossings,[])
})
test('the eye sockets sit inside their raised brass rims and beneath the slatted stacks',()=>{
  for(const s of [-1,1]){
    const socket=surface(s*.119,.613),rim=surface(s*.064,.613),grille=surface(s*.21,.935)
    assert.ok(socket.color.r<.02&&grille.color.r<.02)
    assert.ok(rim.point.z>socket.point.z+.01&&rim.color.r>rim.color.g)
  }
  assert.equal(surface(0,.85),undefined)
  const arm=surface(0,.288),lip=surface(0,.475)
  assert.ok(arm.point.z>lip.point.z+.08&&arm.color.g>arm.color.r)
})
test('the inspection plate clears the ship’s recessed porthole',t=>{
  const discs=[]
  let captain
  abyssWall.build({
    figure(id,x,y,z,size,yaw){if(id==='patinaut'&&size>1)captain={x,y,z,size,yaw}},
    put(type,x,y,z,w,h,d,c,rx){
      if(type==='rod'&&rx===Math.PI/2&&w>1.5)discs.push({x,y,front:z+h/2})
    },
    box(){},label(){},ball(){},art(){},logo(){}
  })
  const {x,y,z,size,yaw}=captain
  const frame=discs.filter(p=>Math.abs(p.x-x)<.5&&Math.abs(p.y-y-size/2)<.5)
  assert.ok(frame.length)
  const back=z+size*Math.min(...points.map(p=>p.z*Math.cos(yaw)-p.x*Math.sin(yaw)))
  const gap=back-Math.max(...frame.map(p=>p.front))
  assert.ok(gap>0,'inspection plate intersects porthole')
  t.diagnostic('Porthole clearance '+(1000*gap).toFixed(2)+' mm')
})
