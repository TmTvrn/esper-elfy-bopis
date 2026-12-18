import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'
import {checkMounts} from './loft-mount.mjs'

const brine=castStudy('brine','loop')
const curdle=castStudy('curdle','attic')
for(const [id,pack,study] of [
  ['brine','loop',brine],
  ['curdle','attic',curdle]
]){
  const name=id[0].toUpperCase()+id.slice(1)
  test(name+' keeps the original pivot and span with fewer triangles and vertices',study.dimensions)
  test(name+' is made of closed, outward-facing shells',study.shells)
  test(name+' is one assembly without folded surfaces',()=>{
    const {points,indices}=study
    const {groups,crossings}=castContacts({indices,pos:points.map(p=>p.toArray())})
    assert.equal(groups.length,1)
    assert.deepEqual(crossings,[])
  })
  test('both editions of '+name+' stand on every base and clear the display',()=>checkMounts(id,pack,study))
}

test('two open channels through Brine’s chest admit the shelf light',()=>{
  const through=(x,y)=>brine.surface(x,y,1,.207,.08)
  for(const [x,y] of [[-.104,.438],[.163,.426]]){
    assert.equal(through(x,y),undefined)
    assert.equal(through(x-.01,y),undefined)
    assert.equal(through(x+.01,y),undefined)
    assert.ok(through(x-.072,y))
    assert.ok(through(x+.072,y))
  }
})

test('seven drops of brine form three chains below the fist',()=>{
  for(const p of [[-.388,.484],[-.324,.508],[-.273,.506],[-.366,.397],
    [-.301,.431],[-.251,.41],[-.3,.364]]){
    const {point,color:{r,g,b}}=brine.surface(...p)
    assert.ok(point.z>.27&&b>g&&g>r&&b>.45)
  }
})

test('Curdle balances a ten-point crown of milk above the raised hand',()=>{
  for(const p of [[.014,.734],[.175,.806]]){
    const {r,g,b}=curdle.surface(...p).color
    assert.ok(r>g&&g>b&&b<.13)
  }
  const seal=curdle.surface(-.365,.376).color
  assert.ok(seal.r>.32&&seal.g<.05)
  for(const p of [[.374,.845],[.447,.851],[.487,.868],[.481,.889],[.429,.906],
    [.352,.913],[.279,.906],[.239,.889],[.245,.868],[.297,.851]]){
    const {r,g,b}=curdle.surface(...p).color
    assert.ok(r>.5&&b>.6&&b>g)
  }
})

test('all four wooden clogs meet the stand',()=>{
  const soles=curdle.points.filter(p=>p.y===0)
  for(const [x,z] of [[-.403,-.051],[-.151,.249],[.043,-.27],[.247,.008]]){
    assert.ok(soles.some(p=>Math.hypot(p.x-x,p.z-z)<.04))
    const {r,g,b}=curdle.surface(x,.054).color
    assert.ok(r>.55&&r>g&&g>b)
  }
})
