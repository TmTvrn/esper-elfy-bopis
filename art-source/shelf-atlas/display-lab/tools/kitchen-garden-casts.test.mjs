import test from 'node:test'
import assert from 'node:assert/strict'
import {castContacts} from './cast-contacts.mjs'
import {castStudy} from './loft-check.mjs'

const kettle=castStudy('kettle_sen','collectibles')
const sentry=castStudy('garden_sentry','collectibles')
const sage=castStudy('seedsage','collectibles')

for(const [name,cast,x,z] of [
  ['Kettle Sen',kettle,-.037,-.078],
  ['Garden Sentry',sentry,-.081,-.026],
  ['Seedsage',sage,-.14,.174]
]){
  test(name+' fits the packed envelope with fewer triangles and vertices',cast.dimensions)
  test(name+' has closed surfaces and no duplicate poles',cast.shells)
  test(name+' stays assembled without folded surfaces',()=>{
    const {groups,crossings}=castContacts({pos:cast.points.map(v=>v.toArray()),indices:cast.indices})
    assert.equal(groups.length,1)
    assert.deepEqual(crossings,[])
  })
  test(name+' balances on the original contact at every placement',()=>{
    cast.supports()
    const feet=cast.points.filter(p=>p.y===0)
    for(const [axis,origin] of [['x',x],['z',z]]){
      const values=feet.map(p=>p[axis])
      assert.ok(Math.min(...values)<origin&&Math.max(...values)>origin)
    }
  })
}

test('Kettle Sen has two warm lights, open whisk tines and a hollow bowl',()=>{
  for(const [x,y] of [[-.04,.81],[.155,.849]]){
    const {color}=kettle.surface(x,y)
    assert.ok(color.r>.85&&color.g>.65&&color.b<.55)
  }
  const reed=kettle.surface(.1,.574),gap=kettle.surface(.084,.564)
  const clay=kettle.surface(.101,.464),inside=kettle.surface(.106,.502)
  assert.ok(reed.point.z-gap.point.z>.11&&reed.color.r>gap.color.r)
  assert.ok(clay.point.z-inside.point.z>.12)
})

test('the carved eyes and grin share Garden Sentry’s green glow',()=>{
  for(const [x,y] of [[-.046,.751],[.126,.771],[.056,.613]]){
    const {color}=sentry.surface(x,y)
    assert.ok(color.g>.84&&color.g>color.r&&color.g>color.b)
  }
})

test('Seedsage shows indigo seeds both above and below the crossed arms',()=>{
  const arm=sage.surface(.056,.484)
  assert.ok(arm.color.r>arm.color.b)
  for(const [x,y] of [[.037,.841],[.039,.607],[.035,.382]]){
    const {point,color}=sage.surface(x,y)
    assert.ok(color.b>color.r*1.8&&point.z<arm.point.z-.1)
  }
})
