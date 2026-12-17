import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'
import {checkMounts} from './loft-mount.mjs'

const chrysalis=castStudy('chrysalis','attic')
const puddle=castStudy('puddle','attic')
const veil=castStudy('veil','attic')
for(const [name,id,study] of [
  ['Chrysalis','chrysalis',chrysalis],
  ['Puddle','puddle',puddle],
  ['Veil','veil',veil]
]){
  test(name+' keeps the original pivot and span with fewer triangles and vertices',study.dimensions)
  test(name+' is made of closed, outward-facing shells',study.shells)
  test(name+' is one assembly without folded surfaces',()=>{
    const {points,indices}=study
    const {groups,crossings}=castContacts({indices,pos:points.map(p=>p.toArray())})
    assert.equal(groups.length,1)
    assert.deepEqual(crossings,[])
  })
  test('both editions of '+name+' meet their support and clear the display',()=>
    checkMounts(id,'attic',study,{hanging:id==='chrysalis'}))
}

test('Chrysalis hangs by two feelers with nine drops of gold under the brooch',()=>{
  const tips=chrysalis.points.filter(p=>p.y>1-1e-6)
  assert.equal(tips.length,2)
  assert.ok(tips[0].distanceTo(tips[1])>.01)
  for(const p of [[.064,.626],[.067,.577],[.045,.509],[.064,.455],[.034,.411],
    [.057,.367],[.045,.31],[.062,.258],[.048,.202]]){
    const {point,color:{r,g,b}}=chrysalis.surface(...p)
    assert.ok(point.z>.05&&r>g&&g>.4&&b<.2)
  }
})

test('Puddle wears a bright raincoat, a three-hole pipe and a crown of water',()=>{
  const {r,g,b}=puddle.surface(.171,.389).color
  assert.ok(r>g&&g>.5&&b<.2)
  for(const p of [[.069,.33],[.083,.306],[.097,.281]]){
    const {point,color}=puddle.surface(...p)
    assert.ok(point.z>.12&&color.r<.03)
  }
  for(const p of [[-.398,.571],[-.342,.636],[-.372,.714],[-.302,.813],
    [.031,.817],[.068,.861],[.142,.84],[.174,.811]]){
    const {r,g,b}=puddle.surface(...p).color
    assert.ok(b>g&&g>r)
  }
})

test('four distinct folds of light fall from Veil’s fingers in green, cyan, violet and pink',()=>{
  const stripes=[[-.295,.619],[-.256,.592],[-.207,.59],[-.158,.569]]
    .map(p=>veil.surface(...p))
  const [green,cyan,violet,pink]=stripes.map(hit=>hit.color)
  assert.ok(green.g>green.b&&green.b>green.r)
  assert.ok(cyan.g>.5&&cyan.b>.5&&cyan.r<.2)
  assert.ok(violet.b>violet.r&&violet.r>violet.g)
  assert.ok(pink.r>pink.b&&pink.b>pink.g)
  for(let i=1;i<stripes.length;i++)assert.ok(stripes[i].point.z>stripes[i-1].point.z)
})
