import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'
import {checkMounts} from './loft-mount.mjs'

const phial=castStudy('phial','station',{includeGlass:true})
const leaf=castStudy('mirageleaf','station',{includeGlass:true})
const lull=castStudy('hypnia_lull','attic',{includeGlass:true})
for(const [id,pack,study] of [
  ['phial','station',phial],
  ['mirageleaf','station',leaf],
  ['hypnia_lull','attic',lull]
]){
  const name=id.split('_').map(s=>s[0].toUpperCase()+s.slice(1)).join(' ')
  test(name+' keeps the combined span and restores both original parts on request',study.dimensions)
  test(name+' is made of closed, outward-facing shells',study.shells)
  test(name+' is one connected assembly without folded surfaces',()=>{
    const {points,indices}=study
    const {groups,crossings}=castContacts({indices,pos:points.map(p=>p.toArray())})
    assert.equal(groups.length,1)
    assert.deepEqual(crossings,[])
  })
  test('both editions of '+name+' stand on every base and clear the display',()=>checkMounts(id,pack,study))
}

test('Phial carries three glass canes and raises an orange gather on the blowpipe',()=>{
  for(const [i,cane] of [
    [[-.102,.541],[-.13,.432]],
    [[-.069,.536],[-.097,.425]],
    [[-.036,.531],[-.064,.42]]
  ].entries()){
    for(const p of cane){
      const {r,g,b}=phial.surface(...p).color
      if(i===0)assert.ok(r>.45&&g<.02&&b<.02)
      if(i===1)assert.ok(r<.02&&b>.5)
      if(i===2)assert.ok(r>.6&&g>.25&&b<.02)
    }
  }
  for(const p of [[-.242,.852],[-.111,.913]])assert.ok(phial.surface(...p).color.b>.5)
  const {point,color:{r,g,b}}=phial.surface(.39,.926)
  assert.ok(point.z>.31&&r>.7&&g>.18&&b<.02)
})

test('Mirageleaf has a pointed smile, three raised fingers and open space inside the bent arm',()=>{
  for(const p of [[.096,.859],[.205,.851],[.124,.804],[.15,.795]]){
    assert.ok(leaf.surface(...p).color.r<.02)
  }
  for(const p of [[.377,.877],[.332,.853],[.3,.806]]){
    assert.ok(leaf.surface(...p).point.z>.02)
  }
  assert.equal(leaf.surface(.232,.78),undefined)
  assert.ok(leaf.surface(-.222,.252).point.z>.23)
  assert.ok(leaf.surface(.185,.446).point.z<-.15)
})

test('Hypnia wears two white slippers and a gold visor to match the swinging gem',()=>{
  for(const p of [[-.332,.293],[-.325,.065]])assert.ok(lull.surface(...p).color.g>.82)
  for(const p of [[-.324,.245],[-.318,.018],[-.112,.731],[.195,.815],[.235,.807]]){
    const {r,g,b}=lull.surface(...p).color
    assert.ok(r>.78&&g>.4&&b<.36)
  }
  assert.ok(lull.surface(.219,.81).color.r<.03)
  assert.ok(lull.surface(-.113,.825).color.g>.23)
})
