import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'
import {gardenWall} from '../floor/garden-wall.js'

const flower=castStudy('potbloom','collectibles')
test('Potbloom fits the packed bounds with fewer triangles and vertices',flower.dimensions)
test('the leaf relief, folded leaves and seeds keep closed outward surfaces',flower.shells)
test('the pot sits on the greenhouse stand and both window trays',flower.supports)

test('the raised veins and the seeds belong to a single connected toy',()=>{
  const {groups,crossings}=castContacts({pos:flower.points.map(p=>p.toArray()),indices:flower.indices})
  assert.equal(groups.length,1)
  assert.deepEqual(crossings,[])
})

test('the glowing diamonds flank a recessed smile with a single row of seeds',()=>{
  for(const [x,y] of [[-.16,.76],[.115,.83]]){
    const eye=flower.surface(x,y)
    assert.ok(eye.color.r>.9&&eye.color.g>.2)
  }
  const seed=flower.surface(.02,.68),mouth=flower.surface(.02,.733)
  assert.ok(seed.color.r>.9&&mouth.color.r<.14)
  assert.ok(seed.point.z>mouth.point.z+.06)
  const leaf=flower.surface(-.01,.115),clay=flower.surface(-.061,.12)
  assert.ok(leaf.point.z>clay.point.z&&leaf.color.g>clay.color.g+.2)
})

test('both window cartons clear the elbows, seedpod and leaf tips',()=>{
  const copies=[]
  gardenWall.build({put(){},box(){},art(){},logo(){},label(){},ball(){},
    figure(id,x,y,z,size,angle){
      if(id==='potbloom'&&size<1)copies.push({y,z,size,angle})
    }})
  assert.equal(copies.length,2)
  // Clear the inner folds, the scenery at the back, the front label
  // and the top of the display window, in the greenhouse’s local frame.
  for(const {y,z,size,angle} of copies){
    const c=Math.cos(angle),s=Math.sin(angle)
    for(const p of flower.points){
      const u=size*(p.x*c+p.z*s),d=z+size*(p.z*c-p.x*s)
      assert.ok(Math.abs(u)<.3455&&d>.759&&d<1.3835&&y+size*p.y<1.611)
    }
  }
})
