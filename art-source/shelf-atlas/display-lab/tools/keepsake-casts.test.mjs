import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'
import {checkMounts} from './loft-mount.mjs'

const dribble=castStudy('dribble','loop')
const maud=castStudy('cinder_maud','loop')
const sniffle=castStudy('sniffle','loop')
for(const [id,name,study] of [
  ['dribble','Dribble',dribble],['cinder_maud','Cinder Maud',maud],['sniffle','Sniffle',sniffle]
]){
  test(name+' keeps the original pivot and span with fewer triangles and vertices',study.dimensions)
  test(name+' is made of closed, outward-facing shells',study.shells)
  test(name+' is one assembly without folded surfaces',()=>{
    const {points,indices}=study
    const {groups,crossings}=castContacts({indices,pos:points.map(p=>p.toArray())})
    assert.equal(groups.length,1)
    assert.deepEqual(crossings,[])
  })
  test('both editions of '+name+' stand on the plinth and clear the carton',()=>checkMounts(id,'loop',study))
}

test('Dribble has two misted eyes, an open hook and amber drops under the arm and wick',()=>{
  for(const p of [[.072,.734],[.299,.843]]){
    const {r,g,b}=dribble.surface(...p).color
    assert.ok(b>g&&g>r&&b>.4)
  }
  assert.equal(dribble.surface(-.315,.824),undefined)
  for(const p of [[-.465,.718],[-.403,.787],[-.369,.612],[-.189,.644],[.477,.923]]){
    const {r,g,b}=dribble.surface(...p).color
    assert.ok(r>g&&g>b&&r>.8)
  }
})

test('Cinder Maud has two hot eyes and six cooling drops below one fist',()=>{
  for(const p of [[-.035,.907],[.061,.915]])assert.ok(maud.surface(...p).color.r>.92)
  let heat=3,depth=.09
  for(const p of [[.3,.856],[.301,.796],[.302,.736],[.303,.676],[.304,.616],[.305,.556]]){
    const {point,color:{r,g,b}}=maud.surface(...p)
    assert.ok(point.z>depth&&r+g+b<heat&&r>g)
    heat=r+g+b
    depth=point.z
  }
})

test('Sniffle has hollow eyes, a trembling mouth and three tears rising to the silver pool',()=>{
  for(const p of [[-.01,.585],[.134,.62],[.066,.534]])assert.ok(sniffle.surface(...p).color.b<.02)
  for(const p of [[-.056,.703],[.068,.69],[.169,.723],[.065,.874]]){
    const {point,color:{r,g,b}}=sniffle.surface(...p)
    assert.ok(point.z>.1&&b>g&&g>r&&b>.3)
  }
})
