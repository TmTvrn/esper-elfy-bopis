import test from 'node:test'
import assert from 'node:assert/strict'
import {Triangle,Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'
import {sportsWall} from '../floor/sports-wall.js'

const mitt=castStudy('mitt_bolide','collectibles')
const nacre=castStudy('nacre','attic')
for(const [name,cast,holes] of [['Mitt Bolide',mitt,4],['Nacre',nacre,1]]){
  test(name+' fits the packed envelope and uses fewer triangles and vertices',cast.dimensions)
  test(name+' has closed, outward-facing shells',cast.shells)
  test(name+' stays in one piece and preserves the openings',()=>{
    const {points,indices}=cast
    const {groups,crossings}=castContacts({pos:points.map(v=>v.toArray()),indices})
    assert.deepEqual(crossings,[])
    assert.equal(groups.length,1)
    // In a closed triangulation V − E + F = V − F/2. Each through-hole
    // subtracts two from the sum over the individual shells.
    assert.equal(points.length-indices.length/6,2*(groups[0].length-holes))
  })
}

test('the four glove ports stay open above the white visor and gold sash',()=>{
  for(const [x,y] of [[.176,.634],[.208,.602],[.176,.571],[.218,.54]]){
    assert.equal(mitt.surface(x,y),undefined)
    assert.ok(mitt.surface(x-.018,y)&&mitt.surface(x+.018,y))
  }
  const eye=mitt.surface(-.095,.502).color,belt=mitt.surface(-.198,.205).color
  assert.ok(eye.r>.8&&eye.g>.8&&eye.b>.8)
  assert.ok(belt.r>.7&&belt.g>.35&&belt.b<.07)
})

test('the collector lands on its ledge and the airborne catch clears the striped ball',()=>{
  const figures=[],decks=[],balls=[]
  sportsWall.build({
    figure(id,x,y,z,size,ry){if(id==='mitt_bolide')figures.push({x,y,z,size,ry})},
    box(x,y,z,w,h,d){decks.push({x,z,w,d,top:y+h/2})},
    put(type,x,y,z,w){if(type==='bead')balls.push({center:new Vector3(x,y,z),radius:w/2})},
    label(){},art(){},ball(){},logo(){}
  })
  assert.equal(figures.length,2)
  const [sample,catcher]=figures.sort((a,b)=>a.size-b.size)
  const placed=({x,y,z,size,ry})=>mitt.points.map(p=>p.clone().multiplyScalar(size)
    .applyAxisAngle(new Vector3(0,1,0),ry).add(new Vector3(x,y,z)))
  const feet=placed(sample).filter(p=>p.y===sample.y)
  assert.ok(feet.length>2)
  for(const p of feet)assert.ok(decks.some(({x,z,w,d,top})=>Math.abs(p.y-top)<.008&&
    Math.abs(p.x-x)<w/2&&Math.abs(p.z-z)<d/2))
  const {center,radius}=balls.sort((a,b)=>b.center.y-a.center.y)[0]
  const points=placed(catcher),tri=new Triangle(),near=new Vector3()
  let distance=Infinity
  for(let i=0;i<mitt.indices.length;i+=3){
    const [a,b,c]=mitt.indices.subarray(i,i+3)
    tri.set(points[a],points[b],points[c]).closestPointToPoint(center,near)
    distance=Math.min(distance,near.distanceTo(center))
  }
  assert.ok(distance>radius*1.013&&distance<radius+.03)
})

test("Nacre's webbed foot lands on both Palace Charms stands",nacre.supports)
test("Nacre's largest pearl hangs in front of the fingertips with the loop open",()=>{
  assert.equal(nacre.surface(.185,.809),undefined)
  const large=nacre.surface(.132,.724),upper=nacre.surface(.154,.916),side=nacre.surface(.252,.815)
  assert.ok(large.point.z>side.point.z&&side.point.z>upper.point.z)
  assert.ok(large.point.z>nacre.surface(.122,.83).point.z)
  assert.ok(large.color.b>.4&&upper.color.r>.38)
})
