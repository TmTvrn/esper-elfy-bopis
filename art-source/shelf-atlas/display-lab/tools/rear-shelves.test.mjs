import test from 'node:test'
import assert from 'node:assert/strict'
import { buildFloor } from '../floor/plan.js'
import { rearDisplays } from '../floor/rear-shelves.js'
import { tour } from '../floor/tour.js'

test('themed gondolas keep stock, samples and a shopper view on the correct side',()=>{
  const {bays,extras,accents}=buildFloor()
  assert.equal(new Set(rearDisplays.map(r=>r[0])).size,rearDisplays.length)
  for(const [id,key,title,ref,level] of rearDisplays){
    const bay=bays.find(b=>+b.id===id)
    assert.equal(bay.level,level,key)
    assert.ok(!bay.wall,key)
    const stand=extras.find(e=>e.title===title&&+e.id===id&&e.ry===bay.ry+Math.PI)
    assert.ok(stand,key)
    assert.ok(stand.prims.some(p=>p.kind==='pack'&&p.img),key+' has no boxed stock')
    const position=level+'/'+stand.x+'/'+stand.z
    const pieces=accents.filter(a=>a.display===position)
    assert.ok(pieces.some(a=>a.logo),key+' needs a sign')
    assert.ok(pieces.some(a=>a.model),key+' needs a cast')
    const c=Math.cos(stand.ry),s=Math.sin(stand.ry)
    const depth=p=>(p.x-stand.x)*s+(p.z-stand.z)*c
    const view=tour.find(t=>t.key===key)
    assert.ok(view && view.ref===ref && view.level===level && depth(view)>1,key+' view')
    for(const p of pieces){
      const u=(p.x-stand.x)*c-(p.z-stand.z)*s, v=depth(p)
      assert.ok(Math.abs(u)<3 && v>0 && v<.71 && p.y>=bay.y && p.y<=bay.y+2.8,
        key+' '+(p.model??p.logo)+' is outside the shelf')
    }
  }
})
