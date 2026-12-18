import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'
import {checkMounts} from './loft-mount.mjs'

const selene=castStudy('selene','attic')
const glim=castStudy('glim','attic')
const foxfire=castStudy('foxfire','attic')
for(const [id,study] of [['selene',selene],['glim',glim],['foxfire',foxfire]]){
  const name=id[0].toUpperCase()+id.slice(1)
  test(name+' keeps the original pivot and span with fewer triangles and vertices',study.dimensions)
  test(name+' is made of closed, outward-facing shells',study.shells)
  test(name+' is one assembly without folded surfaces',()=>{
    const {points,indices}=study
    const {groups,crossings}=castContacts({indices,pos:points.map(p=>p.toArray())})
    assert.equal(groups.length,1)
    assert.deepEqual(crossings,[])
  })
  test('both editions of '+name+' stand in the lamp and clear the shade',()=>checkMounts(id,'attic',study))
}

test('Selene closes her eyes beneath a blue orb and a strand of eight moons',()=>{
  for(const p of [[-.107,.852],[.018,.889]])assert.ok(selene.surface(...p).color.r<.1)
  assert.ok(selene.surface(-.06,.945).color.b>.5)
  let depth=-.02
  for(const p of [[.099,.894],[.137,.904],[.174,.907],[.208,.898],
    [.24,.885],[.263,.866],[.279,.843],[.274,.825]]){
    const {point,color:{r,g,b}}=selene.surface(...p)
    assert.ok(point.z>depth&&b>g&&g>r&&b>.6)
    depth=point.z
  }
})

test('Glim spins a loop of nine lights with a clear centre',()=>{
  assert.equal(glim.surface(.193,.527),undefined)
  for(const p of [[.031,.654],[.063,.639],[.138,.634],[.227,.616],
    [.304,.567],[.32,.484],[.268,.416],[.185,.376],[.1,.372]]){
    const {point,color:{r,g,b}}=glim.surface(...p)
    assert.ok(point.z>.09&&r>.9&&g>.9&&b<.5)
  }
})

test('Foxfire has two blue eyes and three lines of glowing spores above one palm',()=>{
  for(const p of [[.008,.752],[.121,.725]]){
    const {r,g,b}=foxfire.surface(...p).color
    assert.ok(r<.02&&g>.35&&b>.35)
  }
  assert.ok(foxfire.surface(.059,.707).color.b<.05)
  let depth=.18
  for(const p of [[.352,.61],[.474,.546],[.482,.467]]){
    const {point,color:{r,g,b}}=foxfire.surface(...p)
    assert.ok(point.z>depth&&r<.01&&g<.015&&b<.02)
    depth=point.z
  }
})
