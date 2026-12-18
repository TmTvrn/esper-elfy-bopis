import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'
import {checkMounts} from './loft-mount.mjs'

const cinderling=castStudy('cinderling','station')
const stamen=castStudy('stamen','attic')
const blot=castStudy('blot','station')
for(const [id,pack,study] of [
  ['cinderling','station',cinderling],['stamen','attic',stamen],['blot','station',blot]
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

test('Cinderling has an ember eye and a fan of eleven sparks advancing in depth',()=>{
  assert.ok(cinderling.surface(.078,.839).color.g>.85)
  let depth=.15
  for(const p of [[.269,.733],[.302,.719],[.343,.71],[.383,.677],[.422,.642],
    [.452,.604],[.466,.552],[.447,.5],[.396,.445],[.305,.423],[.249,.471]]){
    const {point,color:{r,g,b}}=cinderling.surface(...p)
    assert.ok(point.z>depth&&r>.9&&g>.9&&b>.7)
    depth=point.z
  }
})

test('Stamen has dark eyes and eight golden grains arcing upwards from one finger',()=>{
  for(const p of [[-.194,.845],[-.156,.857]])assert.ok(stamen.surface(...p).color.r<.02)
  let depth=.1
  for(const p of [[.252,.79],[.304,.815],[.346,.838],[.381,.861],
    [.408,.885],[.429,.906],[.45,.924],[.466,.94]]){
    const {point,color:{r,g,b}}=stamen.surface(...p)
    assert.ok(point.z>depth&&r>.72&&g>.4&&b<.2)
    depth=point.z
  }
})

test('Blot has two ink stains on the face and a bright reflection on each of seven drops',()=>{
  for(const p of [[-.039,.718],[.086,.692]])assert.ok(blot.surface(...p).color.b<.01)
  for(const [x,y,u,v] of [[-.488,.602,-.493,.608],[-.469,.515,-.474,.521],
    [-.456,.41,-.462,.419],[-.424,.5,-.431,.509],[-.42,.321,-.429,.333],
    [-.339,.555,-.343,.561],[-.372,.418,-.378,.427]]){
    assert.ok(blot.surface(x,y).color.b<.01)
    assert.ok(blot.surface(u,v).color.b>.6)
  }
})
