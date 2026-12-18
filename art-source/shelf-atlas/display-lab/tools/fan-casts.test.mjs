import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'
import {checkMounts} from './loft-mount.mjs'

const vitra=castStudy('vitra','loop')
const brittle=castStudy('brittle','attic')
const mistral=castStudy('mistral','attic')
for(const [id,pack,study] of [
  ['vitra','loop',vitra],
  ['brittle','attic',brittle],
  ['mistral','attic',mistral]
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

test('Vitra carries a fan of ten glass blades beneath two glowing eyes',()=>{
  for(const p of [[.184,.863],[.227,.843]]){
    const {r,g,b}=vitra.surface(...p).color
    assert.ok(r>.5&&r>g&&b<.03)
  }
  for(const p of [[-.221,.659],[-.228,.638],[-.213,.619],[-.211,.593],[-.2,.562],
    [-.185,.533],[-.154,.5],[-.131,.483],[-.088,.468],[-.038,.417]]){
    const {point,color}=vitra.surface(...p)
    assert.ok(point.z>.16&&color.r<.1)
  }
})

test('Brittle pulls five strings of caramel, one with a hanging drop',()=>{
  for(const p of [[-.091,.794],[.006,.834]])assert.ok(brittle.surface(...p).color.r>.95)
  let depth=0
  for(const y of [.582,.55,.519,.49,.46]){
    const {point,color:{r,g,b}}=brittle.surface(.085,y)
    assert.ok(point.z>depth&&r>.75&&g>.4&&b<.05)
    depth=point.z
  }
  const {r,g,b}=brittle.surface(.205,.505).color
  assert.ok(r>.75&&g>.28&&b<.05)
})

test('Mistral wears a bone clasp and whistle and spreads five frost plumes',()=>{
  for(const p of [[-.06,.719],[.053,.745]])assert.ok(mistral.surface(...p).color.b>.95)
  for(const p of [[-.011,.581],[-.169,.29]]){
    const {r,g,b}=mistral.surface(...p).color
    assert.ok(r>.75&&r>g&&g>b)
  }
  for(const p of [[.317,.718],[.367,.623],[.37,.522],[.328,.425],[.21,.383]]){
    const {point,color:{r,g,b}}=mistral.surface(...p)
    assert.ok(point.z>.15&&b>.7&&b>g&&g>r)
  }
})
