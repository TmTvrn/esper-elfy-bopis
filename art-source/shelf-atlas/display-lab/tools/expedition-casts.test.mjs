import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'

const cloud=castStudy('thunderbud','collectibles')
const robot=castStudy('overcharge','loop')
const bus=castStudy('busling','collectibles')
for(const [name,study] of [['Thunderbud',cloud],['Overcharge',robot],['Busling',bus]]){
  test(name+' keeps its packed origin and spans with fewer vertices and triangles',study.dimensions)
  test(name+' has closed, outward-facing shells',study.shells)
  test(name+' holds together with no folded or floating parts',()=>{
    const {points,indices}=study
    const {groups,crossings}=castContacts({indices,pos:points.map(p=>p.toArray())})
    assert.equal(groups.length,1)
    assert.deepEqual(crossings,[])
  })
  test(name+' plants both feet on every mount',study.supports)
}

test('two lightning bolts light the eyes beneath seven icy hailstones',()=>{
  for(const p of [[.07,.543],[-.075,.545]]){
    const {r,g,b}=cloud.surface(...p).color
    assert.ok(Math.min(r,g,b)>.9)
  }
  for(const p of [[.113,.9],[.218,.94],[0,.84],[.295,.797],[.1,.724],[.187,.826],[.341,.882]]){
    const {r,g,b}=cloud.surface(...p).color
    assert.ok(g>.29&&b>r)
  }
  const buckle=cloud.surface(0,.24),toggle=cloud.surface(0,.35)
  assert.ok(buckle.color.r>4*buckle.color.b)
  assert.ok(toggle.color.b>3*toggle.color.r&&toggle.point.z>buckle.point.z+.1)
})

test('Overcharge glows at the visor, both fists, belly gauge and rear power pack',()=>{
  for(const p of [[-.056,.91],[.06,.9],[.05,.69],[-.054,.69],[0,.464],[.025,.755,-1]]){
    const {r,g,b}=robot.surface(...p).color
    assert.ok(r>.47&&g>.1&&b<.065)
  }
  const hands=robot.surface(.05,.69)
  assert.ok(hands.point.z>robot.surface(0,.464).point.z+.1)
  assert.ok(robot.surface(0,.61,-1).color.r<.05)
})

test('Busling shows seven burgundy pupils in profile, cream enamel teeth and a red tail lamp',()=>{
  for(const x of [-.22,-.08,.06,.18,.27,.33,.38]){
    const {r,g,b}=bus.surface(x,.41).color
    assert.ok(r>.04&&g<.03&&b<.04)
  }
  const teeth=bus.surface(.293,.217),lamp=bus.surface(-.426,.464,-1)
  assert.ok(teeth.color.r>.6&&teeth.color.g>.45&&teeth.point.z>.25)
  assert.ok(lamp.color.r>.55&&lamp.color.g<.18)
})
