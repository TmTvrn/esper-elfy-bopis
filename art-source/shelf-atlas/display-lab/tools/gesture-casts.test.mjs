import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'

const jester=castStudy('springjeer','collectibles')
const valet=castStudy('valet_sine','attic')
for(const [name,study] of [['Springjeer',jester],['Valet Sine',valet]]){
  test(name+' retains the packed origin and spans with fewer vertices and triangles',study.dimensions)
  test(name+' has closed, outward-facing shells',study.shells)
  test(name+' holds together with no folded or floating parts',()=>{
    const {points,indices}=study
    const {groups,crossings}=castContacts({indices,pos:points.map(p=>p.toArray())})
    assert.equal(groups.length,1)
    assert.deepEqual(crossings,[])
  })
  test(name+' sits on every display base',study.supports)
}

test('a high wink and sleepy pupil flank the grin below two golden bells',()=>{
  for(const p of [[-.19,.902],[.315,.88]]){
    const {r,g,b}=jester.surface(...p).color
    assert.ok(r>.65&&g>.17&&b<.065)
  }
  for(const p of [[-.141,.626],[.153,.551]])assert.ok(jester.surface(...p).color.r<.05)
  const tooth=jester.surface(0,.448),tongue=jester.surface(-.09,.346)
  assert.ok(tooth.color.g>.52&&tongue.point.z>tooth.point.z+.08)
  assert.ok(tongue.color.r>4*tongue.color.g)
})

test('the halo extends to either side of the fingertip opposite the silver coat pin',()=>{
  for(const p of [[-.166,.866],[-.124,.872],[-.078,.868],[-.12,.84],[.077,.787],[.095,.786]]){
    const {r,g,b}=valet.surface(...p).color
    assert.ok(Math.min(r,g,b)>.43)
  }
  assert.equal(valet.surface(-.09,.844),undefined)
  assert.ok(valet.surface(.082,.703).color.r<.05)
})
