import test from 'node:test'
import assert from 'node:assert/strict'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'
import {titanWall} from '../floor/titans-wall.js'

const {dimensions,shells,supports,surface,points,indices}=castStudy('globbo_prime','collectibles')
test('Globbo Prime stays inside the original dimensions and triangle budget',dimensions)
test('the domes, eyes, teeth, spikes and tripod have closed surfaces',shells)
test('the three rubber feet land on the arena, sample stands and game board',supports)
test('the thirteen spikes and seven teeth stay attached through every turn',()=>{
  const {groups,crossings}=castContacts({pos:points.map(v=>v.toArray()),indices})
  assert.equal(groups.length,1)
  assert.equal(groups[0].length,36)
  assert.deepEqual(crossings,[])
})
test('both pupils glance right above the chrome grin and golden points',()=>{
  for(const [x,y] of [[-.115,.868],[.245,.808]]){
    const eye=surface(x,y),white=surface(x-.05,y)
    assert.ok(eye.color.r<.025&&white.color.r>.75)
  }
  const tooth=surface(.009,.526),point=surface(-.025,.415),shell=surface(.05,.415)
  assert.ok(tooth.color.b>.55&&tooth.color.r>.6)
  assert.ok(point.color.r>.5&&point.color.g>.35&&point.color.b<.05)
  assert.ok(point.point.z>shell.point.z+.025&&shell.color.b>shell.color.g)
})
test('the four smaller champions fit under the Tiny Titans ring',t=>{
  const cards=[],panels=[]
  titanWall.build({
    figure(id,x,y,z,size){if(id==='globbo_prime'&&y<1)cards.push({x,y,z,size})},
    box(x,y,z,w,h,d){panels.push({x,z,w,d,bottom:y-h/2})},
    put(){},label(){},art(){},ball(){},logo(){}
  })
  assert.equal(cards.length,4)
  const height=Math.max(...points.map(p=>p.y))
  let gap=Infinity
  for(const {x,y,z,size} of cards){
    const ceilings=panels.filter(p=>p.bottom>y&&Math.abs(p.x-x)<p.w/2&&Math.abs(p.z-z)<p.d/2)
    assert.ok(ceilings.length)
    gap=Math.min(gap,Math.min(...ceilings.map(p=>p.bottom))-y-size*height)
  }
  assert.ok(gap>0,'eye domes intersect ring')
  t.diagnostic('Ring clearance '+(gap*1000).toFixed(2)+' mm')
})
