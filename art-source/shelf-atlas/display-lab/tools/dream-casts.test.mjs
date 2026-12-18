import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'
import {checkMounts} from './loft-mount.mjs'

const sillage=castStudy('sillage','attic',{includeGlass:true})
const dozer=castStudy('dozer','attic',{includeGlass:true})
for(const [id,pack,study] of [
  ['sillage','attic',sillage],
  ['dozer','attic',dozer]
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

test('Sillage presents a round atomizer above the violet perfume',()=>{
  for(const p of [[-.272,.751],[-.342,.649]]){
    const {point,color:{r,g,b}}=sillage.surface(...p)
    assert.ok(point.z>.2&&r>.35&&g<.1&&b<.13)
  }
  for(const p of [[-.195,.765],[-.168,.718],[.057,.666],[.161,.662]]){
    const {r,g,b}=sillage.surface(...p).color
    assert.ok(r>.5&&r>g&&g>b)
  }
  assert.ok(sillage.surface(-.17,.611).point.z>.22)
  for(const p of [[-.038,.236],[.03,.276],[.043,.285]]){
    const {r,g,b}=sillage.surface(...p).color
    assert.ok(b>r&&r>g&&g<.05)
  }
})

test('Dozer yawns under the floating moon, with two more on his cuffs',()=>{
  for(const p of [[-.047,.647],[.058,.698]])assert.ok(dozer.surface(...p).color.r<.04)
  assert.ok(dozer.surface(.051,.623).color.r<.15)
  assert.ok(dozer.surface(.051,.611).color.r>.65)
  for(const p of [[-.259,.304],[.255,.552]]){
    const {r,g,b}=dozer.surface(...p).color
    assert.ok(r>.8&&g>.6&&g>b)
  }
  const {r,g,b}=dozer.surface(.148,.848).color
  assert.ok(r>b&&b>g&&g>.25)
  for(const p of [[.056,.343],[.06,.282],[.138,.272],[.097,.242]]){
    const {r,g,b}=dozer.surface(...p).color
    assert.ok(b>r&&r>g&&b>.4)
  }
})
