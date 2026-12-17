import test from 'node:test'
import assert from 'node:assert/strict'
import {buildFloor} from '../floor/plan.js'
import {exhibits} from '../floor/islands.js'

const {extras,accents,world}=buildFloor()
for(const [name,key,toys,racks,legend] of [
  ['claw','ladder',['busling'],3,'BUS'],
  ['drums','cozy',['lustre_wane','mendmoss'],2],
  ['hatch','hatch',['cinderling','garden_sentry'],3,'ORCHARD DRAGONS']
]){
  const island=exhibits.find(e=>e.name===name)
  const {x,z,level,title}=island
  const items=accents.filter(a=>a.display===[level,x,z].join('/'))
  test(title+' keeps its toys over the original racks and a crest on both sides',()=>{
    const signs=items.filter(a=>a.logo)
    assert.deepEqual(signs.map(a=>a.logo),[key,key])
    assert.ok(Math.cos(signs[0].ry-signs[1].ry)<-.999)
    const figures=items.filter(a=>a.model)
    assert.deepEqual(figures.map(a=>a.model).sort(),toys)
    const solids=world.solids.filter(s=>s.area===title)
    assert.equal(solids.length,racks)
    for(const p of figures){
      assert.ok(solids.some(s=>p.x>=s.minX&&p.x<=s.maxX&&p.z>=s.minZ&&p.z<=s.maxZ&&p.y>=s.maxY),p.model)
    }
    if(legend){
      const fixture=extras.find(e=>e.title===title)
      assert.ok(fixture.prims.some(p=>p.kind==='label'&&p.text===legend))
    }
  })
}

test('Rollergeist still has a Motor Pool sample after leaving Ladder Track',()=>{
  const pit=extras.find(e=>e.title==='Motor Pool • Pit Lane')
  assert.ok(accents.some(a=>a.model==='rollergeist'&&a.display===[pit.level,pit.x,pit.z].join('/')))
})
