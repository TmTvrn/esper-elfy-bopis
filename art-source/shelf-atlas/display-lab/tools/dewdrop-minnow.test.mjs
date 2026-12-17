import test from 'node:test'
import assert from 'node:assert/strict'
import { castStudy } from './loft-check.mjs'
import { castContacts } from './cast-contacts.mjs'
import { casting } from './casting.mjs'

const {dimensions,shells,supports,surface,points,indices}=castStudy('dewdrop_minnow','collectibles')

test('Dewdrop Minnow keeps the packed dimensions and original fallback',dimensions)
test('the drop, reed cape, belt and fingers close around solid volumes',shells)
test('both feet land on the lock, three stock trays and Canal Races sample',()=>{
  const {sites}=casting().find(r=>r.id==='dewdrop_minnow')
  assert.deepEqual(Object.fromEntries(sites.map(s=>[s.key,s.pickable])),{splash:4,splashAisle:1})
  supports()
})
test('the largest water bead connects to the cupped hands without a crossed surface',()=>{
  const {groups,crossings}=castContacts({pos:points.map(p=>p.toArray()),indices})
  assert.deepEqual(crossings,[])
  assert.equal(groups.length,1)
  for(const [x,y] of [[.132,.633],[.165,.645],[.202,.66],[.275,.686],[.389,.729]]){
    assert.ok(surface(x,y).point.z>.15)
  }
})
test('the eye rims, smile, woven belt and swimming gold shapes read from the front',()=>{
  for(const [x,y] of [[-.27,.702],[-.01,.736],[-.14,.673]]){
    const {color}=surface(x,y)
    assert.ok(color.b>color.r&&color.g<.05)
  }
  for(const [x,y] of [[-.181,.23],[-.106,.226],[-.039,.221]]){
    const {color}=surface(x,y)
    assert.ok(color.g>color.r&&color.r>color.b)
  }
  for(const [x,y] of [[-.152,.385],[-.244,.332],[.389,.729]]){
    const {color}=surface(x,y)
    assert.ok(color.r>.7&&color.g>.53&&color.b<.25)
  }
  assert.equal(surface(-.355,.905),undefined,'air below the curl')
  assert.equal(surface(.37,.56),undefined,'air below the final bead')
})
