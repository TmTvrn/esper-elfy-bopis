import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'

const key=castStudy('keybrat','collectibles')
const mime=castStudy('stumbleshanks','collectibles')
const pet=castStudy('twitchbit','collectibles')
for(const [name,study] of [['Keybrat',key],['Stumbleshanks',mime],['Twitchbit',pet]]){
  test(name+' keeps the packed origin and spans with fewer vertices and triangles',study.dimensions)
  test(name+' has closed, outward-facing shells',study.shells)
  test(name+' holds together with no folded or floating parts',()=>{
    const {points,indices}=study
    const {groups,crossings}=castContacts({indices,pos:points.map(p=>p.toArray())})
    assert.equal(groups.length,1)
    assert.deepEqual(crossings,[])
  })
}
// Keybrat hangs from the lock. Only the two walkers have level seats.
test('the balancing shoe reaches each wire carriage and shelf',mime.supports)
test('both peach feet sit on every portal ledge',pet.supports)

test('Keybrat has an open bow, opal eyes, brass tooth on the left and a tag on the right',()=>{
  assert.equal(key.surface(-.089,.775),undefined)
  for(const p of [[-.175,.755],[-.002,.802]]){
    const {r,g,b}=key.surface(...p).color
    assert.ok(g>2*r&&b>.5)
  }
  const tooth=key.surface(-.337,.185),opal=key.surface(0,.154),tag=key.surface(.223,.772)
  assert.ok(tooth.color.r>10*tooth.color.b&&opal.color.b>2*opal.color.r)
  assert.ok(tag.color.r>tag.color.g&&tag.color.g>tag.color.b)
})

test('Stumbleshanks looks down through cream eyes with an open mouth and three spiral patches',()=>{
  for(const p of [[-.072,.777],[.042,.811],[.036,.7]])assert.ok(mime.surface(...p).color.r<.04)
  for(const p of [[-.072,.811],[.045,.831],[.056,.541],[.23,.246],[.023,.056]]){
    const {r,g,b}=mime.surface(...p).color
    assert.ok(r>.8&&g>.65&&b>.35)
  }
  const spiral=mime.surface(.049,.58)
  assert.ok(spiral.point.z>.18&&spiral.color.g<.01)
})

test('Twitchbit keeps two ear spirals, glassy tear rims, clenched teeth and a purple tail tip',()=>{
  for(const p of [[-.376,.55],[.358,.408],[.273,.224,-1]]){
    const {r,g,b}=pet.surface(...p).color
    assert.ok(b>2*g&&r>2*g)
  }
  for(const p of [[-.134,.375],[.108,.325]]){
    const {r,g,b}=pet.surface(...p).color
    assert.ok(g>r&&b>g)
  }
  for(const p of [[-.095,.46],[.08,.43],[-.02,.32],[.011,.3]]){
    const {r,g,b}=pet.surface(...p).color
    assert.ok(Math.min(r,g,b)>.78)
  }
  const mint=pet.surface(0,.164)
  assert.ok(mint.color.g>3*mint.color.r)
})
