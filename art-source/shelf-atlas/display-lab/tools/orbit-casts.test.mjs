import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'
import {checkMounts} from './loft-mount.mjs'

const polyp=castStudy('polyp','loop')
const coma=castStudy('coma','attic')
for(const [name,id,pack,study] of [
  ['Polyp','polyp','loop',polyp],
  ['Coma','coma','attic',coma]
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

test('Polyp blows eight blue bubbles and a ninth encircled by a coral crown',()=>{
  for(const p of [[-.066,.72],[.02,.784]])assert.ok(polyp.surface(...p).color.r<.02)
  for(const p of [[.04,.685],[.06,.696],[.079,.71],[.099,.723],
    [.121,.741],[.149,.762],[.185,.795],[.232,.835]]){
    const {point,color:{r,g,b}}=polyp.surface(...p)
    assert.ok(point.z>.12&&b>.4&&b>r&&b>g)
  }
  const {r,g,b}=polyp.surface(.31,.893).color
  assert.ok(r>.7&&r>g&&g>b)
})

test('eleven ice crystals drift toward the viewer below two pinpoints of light',()=>{
  for(const p of [[.024,.757],[.125,.788]])assert.ok(coma.surface(...p).color.b>.95)
  let depth=0
  for(const p of [[.124,.72],[.135,.716],[.144,.713],[.155,.707],[.168,.699],
    [.182,.689],[.197,.684],[.215,.675],[.24,.662],[.272,.652],[.317,.633]]){
    const {point,color:{r,g,b}}=coma.surface(...p)
    assert.ok(point.z>depth&&b>g&&g>r)
    depth=point.z
  }
})
