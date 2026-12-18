import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'
import {checkMounts} from './loft-mount.mjs'

const spume=castStudy('spume','station')
const wick=castStudy('ember_wick','attic')
for(const [id,name,pack,study] of [
  ['ember_wick','Ember Wick','attic',wick],
  ['spume','Spume','station',spume]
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

test('Ember Wick carries a pale flame over a blue heart and six drops of honey in flight',()=>{
  const fire=wick.surface(-.086,.934).color
  const heart=wick.surface(-.084,.901).color
  assert.ok(fire.r>.8&&fire.g>.8&&fire.b<fire.r)
  assert.ok(heart.b>.8&&heart.r<.4)
  let depth=0
  for(const p of [[.073,.746],[.098,.718],[.128,.69],[.169,.66],[.219,.616],[.283,.563]]){
    const {point,color:{r,g,b}}=wick.surface(...p)
    assert.ok(point.z>depth&&r>.9&&g>.4&&b<.2)
    depth=point.z
  }
})

test('Spume balances on two claws per paw and curls a fifth paw over the ears',()=>{
  assert.equal(spume.points.filter(p=>p.y===0).length,8)
  // Sight along the open side of the crest, as in the Bubbleworks carton.
  const shot=(x,y)=>spume.surface(x,y,1,.507)
  assert.equal(shot(.037,.566),undefined)
  for(const p of [[.103,.381],[.229,.362]])assert.ok(shot(...p).color.r<.025)
  let depth=.4
  for(const p of [[.147,.656],[.262,.661],[.341,.668]]){
    const {point,color:{r,g,b}}=shot(...p)
    assert.ok(point.z>0&&point.z<depth&&b>g&&g>r&&b>.7)
    depth=point.z
  }
  for(const p of [[-.023,.187],[.02,.151],[.067,.129],[.115,.142],[.155,.161],[.182,.192]]){
    const {r,g,b}=shot(...p).color
    assert.ok(r>.75&&r>g&&g>b)
  }
})
