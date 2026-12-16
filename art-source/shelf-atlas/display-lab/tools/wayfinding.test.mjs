import test from 'node:test'
import assert from 'node:assert/strict'
import { buildFloor } from '../floor/plan.js'
import { PLAYER } from '../../../../game/src/game/player-state.js'

const { bays, extras, world }=buildFloor()
const ends=bays.map(b=>extras.find(e=>e.x===b.x && e.z===b.z && e.id===b.id))

test('each department has a directory number and name on all four approaches',()=>{
  for(const b of ends)for(const a of [0,Math.PI/2,-Math.PI/2,Math.PI]){
    const labels=b.prims.filter(p=>p.kind==='label'&&p.ry===a).map(p=>p.text)
    assert.ok(labels.includes(b.id)&&labels.includes(b.title.toUpperCase()),b.title)
  }
})

test('Discovery Lab and its neighbours have only one upper header',()=>{
  for(const id of ['21','22','23','24']){
    const b=bays.find(b=>b.id===id)
    assert.equal(b.prims.filter(p=>p.kind==='label'&&p.y>=2.35).length,0,b.title)
  }
})

function envelope(b,p){
  const c=Math.cos(b.ry),s=Math.sin(b.ry),a=b.ry+p.ry
  const x=b.x+p.x*c+p.z*s,z=b.z-p.x*s+p.z*c
  const w=(Math.abs(Math.cos(a))*p.w+Math.abs(Math.sin(a))*p.d)/2
  const d=(Math.abs(Math.sin(a))*p.w+Math.abs(Math.cos(a))*p.d)/2
  return {x0:x-w,x1:x+w,z0:z-d,z1:z+d}
}

test('all projecting endcap parts fit inside the collision footprint',()=>{
  assert.equal(ends.filter(Boolean).length,47)
  for(const b of ends){
    const solids=world.solids.filter(s=>s.area===b.title && s.minY===b.y)
    for(const p of b.prims){
      if(p.kind==='label'||p.y>=PLAYER.height||Math.abs(p.x)<3.04)continue
      const q=envelope(b,p)
      for(const x of [q.x0,q.x1])for(const z of [q.z0,q.z1])
        assert.ok(solids.some(s=>Math.min(x-s.minX,s.maxX-x,z-s.minZ,s.maxZ-z)>-1e-6),b.title)
    }
  }
})

test('Science and Little Inventors do not intersect and the Attic cross aisles stay open',()=>{
  const edges=id=>ends.find(b=>b.id===id)
  for(const [a,b,gap] of [['16','29',.3],['45','23',.8],['23','19',.8],['19','44',.8]]){
    const span=id=>edges(id).prims.filter(p=>p.y<PLAYER.height&&p.kind!=='label').map(p=>envelope(edges(id),p))
    const width=Math.min(...span(b).map(p=>p.x0))-Math.max(...span(a).map(p=>p.x1))
    assert.ok(width>=gap,a+'–'+b+' clearance '+width)
  }
})
