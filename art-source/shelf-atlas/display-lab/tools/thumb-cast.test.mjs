import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'

const {dimensions,shells,supports,surface,points,indices}=castStudy('thumbsquish','collectibles')
test('Thumbsquish keeps the pack dimensions with fewer triangles',dimensions)
test('the pear, eye cups, fingers and spiral are closed solids',shells)
test('all four Odd Squad bases support the seated figure',supports)
test('the bent stalks and coiled tail join without folding through themselves',()=>{
  const {groups,crossings}=castContacts({pos:points.map(v=>v.toArray()),indices})
  assert.equal(groups.length,1)
  assert.deepEqual(crossings,[])
})
test('three worried pupils, opposing teeth and the striped curl read from the front',()=>{
  for(const [x,y] of [[-.318,.69],[-.14,.875],[.024,.69]]){
    const ink=surface(x,y).color
    assert.ok(Math.max(ink.r,ink.g,ink.b)<.08)
  }
  for(const [x,y] of [[-.214,.45],[-.154,.45],[-.051,.375]]){
    const enamel=surface(x,y)
    assert.ok(enamel.color.g>.65&&enamel.point.z>.198)
  }
  const curl=surface(.337,.45),stripe=surface(.394,.27)
  assert.ok(curl.color.b>curl.color.g&&stripe.color.g>stripe.color.b)
})
