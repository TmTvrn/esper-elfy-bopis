import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'
import {checkMounts} from './loft-mount.mjs'

const opaline=castStudy('opaline','attic')
const resin=castStudy('resin','attic')
for(const [name,id,study] of [['Opaline','opaline',opaline],['Resin','resin',resin]]){
  test(name+' keeps the original pivot and span with fewer triangles and vertices',study.dimensions)
  test(name+' is made of closed, outward-facing shells',study.shells)
  test(name+' is one assembly without folded surfaces',()=>{
    const {points,indices}=study
    const {groups,crossings}=castContacts({indices,pos:points.map(p=>p.toArray())})
    assert.equal(groups.length,1)
    assert.deepEqual(crossings,[])
  })
  test('both editions of '+name+' stand on every base and clear the display',()=>{
    checkMounts(id,'attic',study)
    const feet=study.points.filter(p=>p.y===0)
    for(const x of [-1,0,1]){
      assert.ok(feet.some(p=>x?x*p.x>.1:Math.abs(p.x)<.095))
    }
  })
}

test('Opaline smiles under two fire opals and a fan of eight spectral shards',()=>{
  for(const p of [[-.009,.761],[.223,.725]])assert.ok(opaline.surface(...p).color.r>.78)
  assert.ok(opaline.surface(.086,.698).color.g>.8)
  const colors=[[-.343,.783],[-.324,.815],[-.291,.845],[-.254,.868],
    [-.185,.92],[-.14,.916],[-.075,.903],[-.005,.866]].map(p=>opaline.surface(...p).color)
  let prev=0
  for(const {r,g,b} of colors.slice(0,4)){
    assert.ok(r>.7&&g>prev&&b<.1)
    prev=g
  }
  assert.ok(colors[4].g>.52&&colors[4].b<.2)
  assert.ok(colors[5].b>.6&&colors[5].g>.4)
  assert.ok(colors[6].b>.6&&colors[6].g<.34)
  assert.ok(colors[7].b>.6&&colors[7].r>.55)
})

test('Resin carries six amber fragments, five trapped seeds and a black feather',()=>{
  for(const p of [[-.379,.84],[-.314,.904],[-.214,.917],[.253,.919],[.33,.883],[.38,.833]]){
    const {r,g,b}=resin.surface(...p).color
    assert.ok(r>.5&&g>.23&&b<.05)
  }
  for(const p of [[-.108,.523],[-.03,.459],[-.131,.381],[.107,.418],[.217,.473]]){
    const {point,color:{r,g,b}}=resin.surface(...p)
    assert.ok(point.z>.11&&r>.3&&r>g&&b<.025)
  }
  assert.ok(resin.surface(.002,.347).color.r<.1)
})
