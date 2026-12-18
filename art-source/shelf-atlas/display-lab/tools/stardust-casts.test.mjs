import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'
import {checkMounts} from './loft-mount.mjs'

const fume=castStudy('fume','attic')
const nebula=castStudy('nebula','attic')
for(const [id,study] of [['fume',fume],['nebula',nebula]]){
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

test('Fume has two ember eyes, five open rings and one little curl below the fingertip',()=>{
  for(const p of [[.104,.799],[.201,.784]]){
    const {r,g,b}=fume.surface(...p).color
    assert.ok(r>.8&&g<.4&&b<.05)
  }
  for(const [x,y,u,h] of [[-.27,.236,-.139,.243],[-.267,.433,-.156,.438],
    [-.258,.558,-.188,.563],[-.244,.636,-.199,.64],[-.228,.684,-.2,.686],[-.216,.716,-.197,.717]]){
    assert.equal(fume.surface(x,y),undefined)
    const {point,color}=fume.surface(u,h)
    assert.ok(point.z>.09&&color.r>.3)
  }
})

test('Nebula has star eyes, a warm core and ten gold points in orbit around the wrist',()=>{
  for(const p of [[-.007,.941],[.052,.955],[.083,.693]]){
    const {r,g,b}=nebula.surface(...p).color
    assert.ok(r>.8&&g>.75&&b<.7)
  }
  for(const p of [[-.113,.585],[-.129,.58],[-.16,.589],[-.194,.608],[-.219,.632],
    [-.224,.649],[-.208,.654],[-.177,.645],[-.142,.626,-1],[-.118,.603]]){
    const {r,g,b}=nebula.surface(...p).color
    assert.ok(r>.7&&r>g&&g>b)
  }
})
