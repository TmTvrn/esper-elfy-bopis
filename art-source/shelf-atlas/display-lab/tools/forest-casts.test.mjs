import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'

const sprouts=castStudy('twinsprout','collectibles')
const bark=castStudy('ragebark','loop')
for(const [name,study] of [['Twinsprout',sprouts],['Ragebark',bark]]){
  test(name+' keeps the packed origin and spans while reducing vertices and triangles',study.dimensions)
  test(name+' has closed, outward-facing shells',study.shells)
  test(name+' stands on both the large plinth and the small pack bases',study.supports)
  test(name+' holds together without folded or floating parts',()=>{
    const {points,indices}=study
    const {groups,crossings}=castContacts({indices,pos:points.map(p=>p.toArray())})
    assert.equal(groups.length,1)
    assert.deepEqual(crossings,[])
  })
}

test('Twinsprout shows the wink, pucker and open smile on two separate buds',()=>{
  const {surface}=sprouts
  for(const [x,y] of [[-.205,.7],[-.132,.722],[-.123,.711],[-.157,.67],[.16,.68],[.238,.65],[.195,.62]]){
    const {r,g,b}=surface(x,y).color
    assert.ok(r<.05&&g<.08&&b<.06)
  }
  assert.equal(surface(0,.45),undefined)
  const husk=surface(-.21,.7,-1).color
  assert.ok(husk.r>3*husk.g)
})

test('the paired turquoise seeds remain distinct on the copper pod',()=>{
  for(const x of [.013,.047]){
    const c=sprouts.surface(x,.3).color
    assert.ok(c.g>.6&&c.b>.3&&c.r<.15)
  }
  const copper=sprouts.surface(.03,.3).color
  assert.ok(copper.r>.4&&copper.g<.2)
})

test('Ragebark has bright eyes, a jagged mouth and branching fire down both legs',()=>{
  const {surface}=bark
  for(const [x,y] of [[.043,.67],[-.043,.66],[0,.61],[.04,.61],
    [-.045,.4],[.045,.4],[-.135,.22],[.135,.22],[-.39,.54],[.388,.54]]){
    const c=surface(x,y).color
    assert.ok(c.r>.8&&c.g>.5&&c.b<.25)
  }
  assert.ok(surface(0,.61,-1).color.g<.15)
  for(const s of [-1,1])assert.equal(surface(s*.45,.63),undefined)
})
