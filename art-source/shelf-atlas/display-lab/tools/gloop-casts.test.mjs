import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'
import {checkMounts} from './loft-mount.mjs'

const globule=castStudy('globule','station')
const plasmo=castStudy('plasmo','station',{includeGlass:true})
const chew=castStudy('chew','station')
for(const [id,pack,study] of [
  ['globule','station',globule],
  ['plasmo','station',plasmo],
  ['chew','station',chew]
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

test('fourteen brown tips crown Plasmo’s fan and thirteen gold drops pull the left hand forward',()=>{
  for(const p of [[.49,.686],[.492,.717],[.453,.745],[.414,.772],[.378,.81],
    [.316,.833],[.246,.838],[.18,.864],[.107,.884],[.045,.87],
    [-.012,.863],[-.081,.867],[-.12,.847],[-.129,.818]]){
    const {point,color:{r,g,b}}=plasmo.surface(...p)
    assert.ok(point.z<0&&r<.2&&r>g&&g>b)
  }
  for(const p of [[-.466,.613],[-.443,.53],[-.486,.491],[-.41,.482],[-.413,.267],
    [-.351,.482],[-.419,.388],[-.237,.351],[-.276,.302],[-.203,.412],
    [-.14,.445],[-.132,.369],[-.101,.471]]){
    const {point,color:{r,g,b}}=plasmo.surface(...p)
    assert.ok(point.z>.06&&r>.8&&g>.45&&b<.1)
  }
})

test('Globule holds a white-hot core below three amber fingers',()=>{
  for(const p of [[-.212,.866],[-.122,.902]])assert.ok(globule.surface(...p).color.g<.15)
  const core=globule.surface(.199,.678)
  assert.ok(core.point.z>.19&&core.color.r>.96&&core.color.g>.85)
  let depth=0
  for(const p of [[.101,.785],[.136,.796],[.147,.754]]){
    const {point,color:{r,g,b}}=globule.surface(...p)
    assert.ok(point.z>depth&&r>.5&&r>g&&g>b)
    depth=point.z
  }
})

test('Chew stretches three cherry knuckles past the eyes and the three sweets on the belt',()=>{
  for(const p of [[-.251,.775],[-.10,.837]]){
    const {point,color:{r,g,b}}=chew.surface(...p)
    assert.ok(point.z<-.13&&r>.2&&g<.02&&b<.03)
  }
  const lime=chew.surface(-.142,.206).color
  const orange=chew.surface(-.096,.16).color
  const vanilla=chew.surface(-.038,.183).color
  assert.ok(lime.g>lime.r&&lime.b<.01)
  assert.ok(orange.r>.7&&orange.g<.2&&orange.b<.01)
  assert.ok(vanilla.r>.8&&vanilla.g>.6&&vanilla.b>.5)
  let depth=.42
  for(const p of [[.288,.809],[.316,.6],[.336,.706]]){
    const {point,color:{r,g,b}}=chew.surface(...p)
    assert.ok(point.z>depth&&r>.25&&g<.03&&b<.02)
    depth=point.z
  }
})
