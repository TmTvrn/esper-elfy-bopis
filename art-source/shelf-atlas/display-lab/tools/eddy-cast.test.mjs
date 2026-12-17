import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'

const {dimensions,shells,supports,surface,points,indices}=castStudy('galaxy_stirrer','collectibles')
test('Eddy Spiral keeps the packed bounds with fewer triangles',dimensions)
test('the collar, rolled cuffs, arched neck and spoon bowls are closed solids',shells)
test('both planted feet stand on the bench, sample discs and Pocket Pals seam',supports)
test('the luminous spiral joins the spoon with no crossed surfaces or loose stars',()=>{
  const {groups,crossings}=castContacts({pos:points.map(v=>v.toArray()),indices})
  assert.equal(groups.length,1)
  assert.deepEqual(crossings,[])
})
test('the two pearl eyes look down over a bright hub and an open spiral',()=>{
  for(const [x,y] of [[.145,.811],[.225,.758]]){
    const eye=surface(x,y)
    assert.ok(eye.point.z>.11&&eye.color.r>.6&&eye.color.g>.4)
  }
  const core=surface(.167,.502),bowl=surface(.105,.4)
  assert.ok(core.color.r>.95&&core.color.g>.84)
  assert.ok(bowl.point.z>core.point.z+.2)
  for(const x of [.03,.318])assert.equal(surface(x,.5),undefined)
  for(const x of [.08,.375]){
    const trail=surface(x,.5).color
    assert.ok(trail.r>trail.g&&trail.b>trail.g)
  }
})
