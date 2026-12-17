// The four Mineral Case samples share the tray height but have distinct
// packed dimensions. Keep the original footprint and spend fewer triangles
// across the tray, allowing extra detail in the small slate sample's face.
import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'

const jade=castStudy('gazestone','station')
const lava=castStudy('quakebelly','station')
const calcite=castStudy('corona','station')
const slate=castStudy('sulkstone','station',{maxTriangles:760})
const samples={jade,lava,calcite,slate}

for(const [name,cast] of Object.entries(samples)){
  test(name+' keeps its packed footprint, fallback and footing on the mineral tray',t=>{
    cast.dimensions(t)
    cast.supports()
  })
  test(name+' forms one connected assembly of closed, outward surfaces',t=>{
    cast.shells(t)
    const {groups,crossings}=castContacts({pos:cast.points.map(p=>p.toArray()),indices:cast.indices})
    assert.equal(groups.length,1)
    assert.deepEqual(crossings,[])
  })
}

test('the dark pupil stays visible inside the jade iris and both eyes peek under the slate brow',()=>{
  const pupil=jade.surface(0,.41),iris=jade.surface(-.095,.41)
  assert.ok(iris.color.g>.58 && pupil.color.g<.03)
  assert.ok(pupil.point.z>iris.point.z)
  for(const x of [-.073,.15]){
    const eye=slate.surface(x,.555),brow=slate.surface(x,.633)
    assert.ok(eye.color.r>.85 && eye.color.g>.7)
    assert.ok(brow.color.r<.32 && brow.point.z>eye.point.z)
  }
})

test('the lava seam lights the grin below the teeth and the calcite face glows above the beads',()=>{
  const teeth=lava.surface(.015,.4),mouth=lava.surface(0,.382),lip=lava.surface(-.038,.355)
  assert.ok(teeth.color.g>.4 && mouth.color.r<.04 && lip.color.r>.95)
  const eye=calcite.surface(.131,.904)
  assert.ok(eye.color.r>.9 && eye.color.g>.8)
  for(const [x,y] of [[-.15,.65],[-.085,.63],[.095,.63],[.21,.63],[.334,.67]]){
    const bead=calcite.surface(x,y)
    assert.ok(bead.point.z>eye.point.z && bead.color.g>.7)
  }
})
