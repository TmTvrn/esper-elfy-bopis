import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'
import {checkMounts} from './loft-mount.mjs'

const must=castStudy('must','attic')
const verdigris=castStudy('verdigris','loop')
for(const [name,id,pack,study] of [
  ['Must','must','attic',must],
  ['Verdigris','verdigris','loop',verdigris]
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

test('seven ruby beads arc away from Must’s hand and the two largest carry pips',()=>{
  let previous=Infinity
  for(const p of [[.208,.834],[.218,.844],[.232,.852],[.251,.862],
    [.277,.872],[.31,.873],[.361,.86]]){
    const {point,color:{r,g,b}}=must.surface(...p)
    assert.ok(r>.32&&r>3*b&&b>g)
    assert.ok(point.z<previous)
    previous=point.z
  }
  for(const p of [[.322,.874],[.378,.862]]){
    const {r,g,b}=must.surface(...p).color
    assert.ok(r>g&&g>b)
  }
  for(const p of [[-.088,.876],[-.014,.911]])assert.ok(must.surface(...p).color.r<.02)
  const {point,color}=must.surface(-.058,.491)
  assert.ok(point.z>.15&&color.g>.4)
})

test('the seven blades in the open palm repeat the green of both eye slits',()=>{
  for(const p of [[.073,.824],[.154,.814]]){
    const {point,color:{r,g,b}}=verdigris.surface(...p)
    assert.ok(point.z<0&&g>.45&&g>b&&b>r)
  }
  for(const p of [[-.406,.559],[-.358,.516],[-.307,.476],[-.241,.449],
    [-.152,.452],[-.096,.476],[-.05,.505]]){
    const {point,color:{r,g,b}}=verdigris.surface(...p)
    assert.ok(point.z>.12&&g>.48&&g>b&&b>r)
  }
})
