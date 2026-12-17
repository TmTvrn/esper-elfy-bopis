import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'
import {checkMounts} from './loft-mount.mjs'

const wrack=castStudy('wrack','loop')
const pith=castStudy('pith','attic')
const puff=castStudy('puffclock','attic')
for(const [name,id,pack,study] of [
  ['Wrack','wrack','loop',wrack],
  ['Pith','pith','attic',pith],
  ['Puffclock','puffclock','attic',puff]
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

test('Wrack carries five green floats below the smile and three pebbles above it',()=>{
  for(const p of [[-.007,.449],[.046,.422],[.099,.403],[.149,.403],[.181,.412]]){
    const {r,g,b}=wrack.surface(...p).color
    assert.ok(g>r&&g>b)
  }
  for(const p of [[.039,.818],[.107,.849],[.083,.796]])assert.ok(wrack.surface(...p).color.r<.025)
  for(const p of [[.271,.868],[.334,.800],[.368,.733]]){
    const {point,color:{r,g,b}}=wrack.surface(...p)
    assert.ok(point.z>.075&&r>g&&g>b)
  }
})

test('six separate golden pips ride a spray of lime juice',()=>{
  for(const p of [[.263,.720],[.297,.656],[.315,.567],[.282,.459],[.214,.349],[.141,.331]]){
    const {point,color:{r,g,b}}=pith.surface(...p)
    assert.ok(point.z>.08&&r>.85&&r>g&&b>.25&&b<.5)
  }
  assert.ok(pith.surface(-.116,.72).color.r>.9)
  assert.ok(pith.surface(-.087,.647).color.g>.7)
})

test('Puffclock peers through the globe as five silver tufts drift away',()=>{
  for(const p of [[-.062,.761],[-.029,.780]]){
    const {point,color}=puff.surface(...p)
    assert.ok(point.z>.05&&color.r<.02)
  }
  for(const p of [[.086,.823],[.141,.885],[.146,.757],[.24,.867],[.25,.697]]){
    const {point,color}=puff.surface(...p)
    assert.ok(point.z<-.09&&color.r>.7&&color.b>.6)
  }
})
