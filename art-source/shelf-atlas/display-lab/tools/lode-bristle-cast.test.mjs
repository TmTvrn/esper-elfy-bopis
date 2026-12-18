import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'
import {relayWall} from '../floor/relay-wall.js'

const cast=castStudy('lode_bristle','loop')
test('Lode Bristle keeps the packed size with fewer triangles and vertices',cast.dimensions)
test('the bent crest and both sprays of filings have outward, closed surfaces',cast.shells)
test('Bristle stands on both the winner’s podium and the carton',cast.supports)

test('the chain, fingertips and curved tips meet the body with no self-crossings',()=>{
  const {groups,crossings}=castContacts({pos:cast.points.map(p=>p.toArray()),indices:cast.indices})
  assert.equal(groups.length,1)
  assert.deepEqual(crossings,[])
})

test('the two pole shoes keep separate colors below the exposed teeth',()=>{
  const red=cast.surface(-.176,.3),blue=cast.surface(.12,.53),tooth=cast.surface(-.06,.68)
  assert.ok(red.color.r>.7&&red.color.b<.18)
  assert.ok(blue.color.b>.65&&blue.color.r<.16)
  assert.ok(tooth.color.r>.43&&tooth.color.g>.4)
})

test('the smaller casting clears both side folds, the rear insert and the baton clip',()=>{
  let toy
  relayWall.build({put(){},box(){},art(){},logo(){},label(){},
    figure(id,x,y,z,size,angle){
      if(id==='lode_bristle'&&size<1)toy={x,y,z,size,angle}
    }})
  // The second carton is centred at −1.161. The clip extends to
  // 241 mm left of center, so the whole casting stays to its right.
  const {size,angle}=toy,c=Math.cos(angle),s=Math.sin(angle)
  for(const p of cast.points){
    const x=toy.x+1.161+size*(p.x*c+p.z*s)
    const y=toy.y+size*p.y
    const z=toy.z+size*(p.z*c-p.x*s)
    assert.ok(x>-.241&&x<.338&&z>.778&&z<1.379&&y<1.437)
  }
})
