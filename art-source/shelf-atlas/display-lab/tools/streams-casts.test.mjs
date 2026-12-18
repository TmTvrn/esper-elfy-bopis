import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'
import {checkMounts} from './loft-mount.mjs'

const fulgur=castStudy('fulgur','attic')
const lagoon=castStudy('lagoon','attic',{includeGlass:true})
const lac=castStudy('lac','station')
for(const [id,pack,study] of [
  ['fulgur','attic',fulgur],
  ['lagoon','attic',lagoon],
  ['lac','station',lac]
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

test('violet light runs across Fulgur’s chest and out to five lightning tips',()=>{
  for(const p of [[-.18,.717],[-.108,.743]])assert.ok(fulgur.surface(...p).color.g<.02)
  for(const p of [[-.235,.478],[-.169,.507],[-.159,.543],[-.134,.557],
    [.381,.584],[.42,.576],[.367,.558],[.376,.545],[.367,.541]]){
    const {point,color:{r,g,b}}=fulgur.surface(...p)
    assert.ok(b>.95&&r>g&&b>r)
    if(p[0]>0)assert.ok(point.z>.15)
  }
})

test('Lagoon holds a drop with blue, clear, gold, pink and violet bands',()=>{
  for(const p of [[-.031,.879],[.047,.848]])assert.ok(lagoon.surface(...p).color.r<.02)
  const [blue,clear,gold,pink,violet]=[.84,.785,.73,.692,.65].map(y=>lagoon.surface(-.23,y).color)
  assert.ok(blue.b>blue.g&&blue.g>blue.r)
  assert.ok(clear.g>.7&&clear.r>.5)
  assert.ok(gold.r>.8&&gold.g>.5&&gold.b<.2)
  assert.ok(pink.r>.65&&pink.b>pink.g)
  assert.ok(violet.b>violet.r&&violet.g<.04)
})

test('Lac’s five red threads end in droplets, with the middle drop lowest',()=>{
  for(const p of [[-.042,.854],[.037,.873]])assert.ok(lac.surface(...p).color.g<.01)
  for(const [x,thread,drop] of [[.137,.67,.624],[.161,.659,.575],[.187,.605,.501],
    [.218,.636,.556],[.244,.669,.608]]){
    const top=lac.surface(x,thread),bottom=lac.surface(x,drop)
    assert.ok(top.color.r>.09&&top.color.g<.06)
    assert.ok(bottom.color.r>.12&&bottom.color.g<.06)
    assert.ok(bottom.point.z>top.point.z)
    assert.equal(lac.surface(x,drop-.03),undefined)
  }
})
