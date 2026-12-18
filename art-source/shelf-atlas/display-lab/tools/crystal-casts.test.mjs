import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'
import {checkMounts} from './loft-mount.mjs'

const blush=castStudy('blush','attic')
const rime=castStudy('rime','attic')
for(const [name,id,pack,study] of [
  ['Blush','blush','attic',blush],
  ['Rime','rime','attic',rime]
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

test('nine rose quartz points fan out behind two bright stars',()=>{
  for(const p of [[-.112,.814],[-.133,.828],[-.152,.849],[-.159,.875],[-.151,.905],
    [-.131,.933],[-.100,.938],[-.076,.936],[-.045,.949]]){
    const {point,color:{r,g,b}}=blush.surface(...p)
    assert.ok(point.z<0&&r>g&&r>b)
  }
  for(const p of [[-.041,.84],[.013,.857]]){
    const {point,color}=blush.surface(...p)
    assert.ok(point.z>.05&&color.r>.9&&color.g>.85)
  }
})

test('the fine pink stream spreads into a cone of sand',()=>{
  for(const p of [[.206,.613],[.206,.445],[.218,.46]]){
    const {r,g,b}=blush.surface(...p).color
    assert.ok(r>b&&b>g&&r>.6)
  }
  assert.equal(blush.surface(.214,.614),undefined)
})

test('each icicle has a separate silhouette above the open hand',()=>{
  for(const p of [[-.236,.536],[-.217,.541],[-.198,.549],[-.179,.557],[-.16,.568],[-.141,.58]]){
    const {point,color:{r,g,b}}=rime.surface(...p)
    assert.ok(point.z>.09&&b>g&&g>r)
  }
  for(const x of [-.226,-.207,-.188,-.169,-.15])assert.equal(rime.surface(x,.535),undefined)
})

test('pink and golden blossoms glint on both arms, the chest and the forehead',()=>{
  for(const p of [[.121,.689],[.176,.694],[.232,.617],[-.034,.56],[.046,.947]]){
    const {r,g,b}=rime.surface(...p).color
    assert.ok(r>.9&&r>b&&b>g)
  }
  for(const p of [[.158,.657],[.221,.573],[-.071,.522],[.105,.96]]){
    const {r,g,b}=rime.surface(...p).color
    assert.ok(r>.9&&r>g&&g>2*b)
  }
})
