import assert from 'node:assert/strict'
import test from 'node:test'
import { buildFloor } from '../floor/plan.js'
import { endcaps } from '../floor/endcaps.js'
import { tour } from '../floor/tour.js'
import { STEP } from '../floor/levels.js'

test('feature endcaps fit their reserved floor space and keep matching boxed stock',()=>{
  const {bays,world,extras,accents}=buildFloor()
  assert.equal(new Set(endcaps.map(e=>e.dept+'/'+e.side)).size,endcaps.length)
  for(const {dept,mount,shot:[key]} of endcaps){
    const {x,z,level,ry,name}=mount
    const bay=bays.find(b=>+b.id===dept),stall=extras.find(e=>e.title===name)
    const camera=tour.find(t=>t.key===key)
    assert.equal(camera.level,level,name)
    assert.ok((camera.x-x)*Math.sin(ry)+(camera.z-z)*Math.cos(ry)>1.3,name)
    assert.ok(stall && stall.prims.some(p=>p.kind==='pack'&&p.source),name)
    const cast=accents.filter(a=>a.model&&a.display===level+'/'+x+'/'+z)
    assert.ok(cast.length>0,name)
    const clearance=world.solids.filter(s=>s.area===bay.title&&s.minY===level*STEP)
    for(const a of cast){
      const covered=clearance.some(s=>a.x>=s.minX&&a.x<=s.maxX&&a.z>=s.minZ&&a.z<=s.maxZ)
      assert.ok(covered&&a.y>=bay.y&&a.y<bay.y+2.14,name+' / '+a.model)
    }
  }
})
