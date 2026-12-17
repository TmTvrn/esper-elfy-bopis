import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'

const bubbles=castStudy('bubblepox','station')
const fangs=castStudy('fangvial','station')
for(const [name,cast] of [['Bubblepox',bubbles],['Fangvial',fangs]]){
  test(name+' stays within the packed dimensions and costs fewer triangles',cast.dimensions)
  test(name+' has closed outward-facing surfaces',cast.shells)
  test(name+' stands on the mini lab shelf',cast.supports)
  test(name+' turns as one assembly with no self-crossings',()=>{
    const {indices,points}=cast
    const {groups,crossings}=castContacts({indices,pos:points.map(p=>p.toArray())})
    assert.equal(groups.length,1)
    assert.deepEqual(crossings,[])
  })
}

test('Bubblepox has a turquoise crown, two open eye slits and a tongue ahead of both cheeks',()=>{
  const {surface}=bubbles
  const crest=surface(.011,.921).color
  assert.ok(crest.g>.5&&crest.b>.5&&crest.r<.2)
  for(const [x,y,iris] of [[-.104,.485,-.08],[.098,.481,.12]]){
    const pupil=surface(x,y).color
    assert.ok(pupil.g<.04&&surface(iris,.48).color.g>.15)
  }
  const tongue=surface(.016,.294)
  assert.ok(tongue.color.r>.4&&tongue.color.b<.12)
  for(const x of [-.21,.2])assert.ok(tongue.point.z>surface(x,.316).point.z+.025)
})

test('both violet reservoirs and the bores behind the two luminous rims face the aisle',()=>{
  const {surface}=fangs
  for(const [bulb,x] of [[-.163,.09],[.265,.192]]){
    const chamber=surface(bulb,.36).color
    assert.ok(chamber.b>.25&&chamber.r>.25&&chamber.g<.2)
    const bore=surface(x,.06),rim=surface(x,.08)
    assert.ok(rim.point.z>bore.point.z+.02)
    assert.ok(rim.color.b>.4&&bore.color.b<.05)
  }
})
