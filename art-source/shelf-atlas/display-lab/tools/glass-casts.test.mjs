import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'
import {checkMounts} from './loft-mount.mjs'

const geyser=castStudy('geyser','station',{includeGlass:true})
const silica=castStudy('silica','loop',{includeGlass:true})
const lumen=castStudy('lumen','attic',{includeGlass:true})
for(const [id,pack,study] of [
  ['geyser','station',geyser],
  ['silica','loop',silica],
  ['lumen','attic',lumen]
]){
  const name=id[0].toUpperCase()+id.slice(1)
  test(name+' replaces both packed parts, keeps their combined span and restores both on request',study.dimensions)
  test(name+' is made of closed, outward-facing shells',study.shells)
  test(name+' is one assembly without folded surfaces',()=>{
    const {points,indices}=study
    const {groups,crossings}=castContacts({indices,pos:points.map(p=>p.toArray())})
    assert.equal(groups.length,1)
    assert.deepEqual(crossings,[])
  })
  test('both editions of '+name+' stand on every base and clear the display',()=>checkMounts(id,pack,study))
}

test('Geyser grins below an arcing jet that breaks into five drops',()=>{
  for(const p of [[-.05,.72],[.095,.751]])assert.ok(geyser.surface(...p).color.g<.02)
  for(const p of [[.028,.645],[.039,.666],[.053,.666],[.067,.666],
    [-.014,.881],[.134,.96],[.217,.958],[.296,.908],
    [.321,.822],[.35,.88],[.382,.838],[.42,.792],[.394,.745]]){
    const {r,g,b}=geyser.surface(...p).color
    assert.ok(b>g&&g>r&&b>.5)
  }
})

test('Silica watches four spires of sand rise from one hand',()=>{
  for(const p of [[.007,.815],[.112,.768]])assert.ok(silica.surface(...p).color.r<.04)
  let depth=0
  for(const p of [[-.291,.714],[-.263,.728],[-.229,.743],[-.198,.757]]){
    const {point,color:{r,g,b}}=silica.surface(...p)
    assert.ok(point.z>depth&&r>.75&&g>.4&&b<.22)
    depth=point.z
  }
  for(const p of [[.23,.761],[.267,.737],[.294,.814]]){
    const {r,g,b}=silica.surface(...p).color
    assert.ok(g>b&&b>r&&g>.4)
  }
})

test('Lumen has a hollow winding loop, three lamps and eleven stars above the fingers',()=>{
  assert.equal(lumen.surface(-.111,.91),undefined)
  assert.ok(lumen.surface(-.09,.91).color.b<.1)
  for(const p of [[-.058,.373],[.004,.362],[.051,.383]])assert.ok(lumen.surface(...p).color.g>.96)
  for(const p of [[.135,.69],[.159,.661],[.184,.693],[.161,.724],[.21,.717],
    [.188,.748],[.159,.773],[.178,.801],[.205,.839],[.176,.873],[.217,.908]]){
    const {point,color:{r,g,b}}=lumen.surface(...p)
    assert.ok(point.z>.14&&r>.97&&g>.8&&b>.4)
  }
})
