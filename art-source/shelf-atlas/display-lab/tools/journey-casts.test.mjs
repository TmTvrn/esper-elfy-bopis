import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'
import {checkMounts} from './loft-mount.mjs'

const map=castStudy('meridian_ask','station')
const gate=castStudy('gatemaw','attic')
const lamp=castStudy('papier','station')
for(const [name,id,pack,study] of [
  ['Meridian Ask','meridian_ask','station',map],
  ['Gatemaw','gatemaw','attic',gate],
  ['Papier','papier','station',lamp]
]){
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

test('the dividers open below the brass pivot and the lens has a white glint',()=>{
  for(const p of [[-.083,.866],[-.146,.745],[-.031,.753]]){
    const {point,color:{r,g,b}}=map.surface(...p)
    assert.ok(r>g&&g>2*b&&point.z>.11)
  }
  assert.equal(map.surface(-.087,.742),undefined)
  assert.ok(map.surface(.043,.930).color.b>.6)
  assert.ok(map.surface(.05,.914).color.r<.01)
  for(const p of [[.057,.772],[.04,.693],[.033,.561],[.023,.475]]){
    assert.ok(map.surface(...p).color.r>.7)
  }
})

test('a dark passage extends from the smiling lip to the sill between two raised jambs',()=>{
  for(const x of [-.074,.075])assert.ok(gate.surface(x,.533).color.r<.01)
  const lip=gate.surface(0,.445)
  assert.ok(lip.color.r>.6)
  for(const y of [.4,.3,.2,.07]){
    const passage=gate.surface(0,y)
    assert.ok(passage.color.r<.03&&lip.point.z-passage.point.z>.14)
  }
  for(const x of [-.079,.079])assert.ok(gate.surface(x,.3).color.r>.5)
  for(const p of [[-.395,.49],[.395,.284]])assert.ok(gate.surface(...p).point.z>lip.point.z+.05)
})

test('two red eyes, blossom fans and six golden flames survive the lantern pose',()=>{
  for(const p of [[-.011,.81],[.107,.851],[-.257,.732],[.208,.523]]){
    const {r,g}=lamp.surface(...p).color
    assert.ok(r>.3&&r>8*g)
  }
  for(const p of [[.117,.759],[.147,.768],[.182,.757],[.223,.74],[.272,.721],[.331,.699]]){
    const {r,g,b}=lamp.surface(...p).color
    assert.ok(r>.9&&g>.24&&b<.08)
  }
})
