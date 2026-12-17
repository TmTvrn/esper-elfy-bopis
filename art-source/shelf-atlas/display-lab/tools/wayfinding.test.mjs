import test from 'node:test'
import assert from 'node:assert/strict'
import { buildFloor, viewPoint } from '../floor/plan.js'
import { presentStock } from '../floor/presentation.js'
import { items } from '../floor/pickup-route.js'
import { PLAYER } from '../../../../game/src/game/player-state.js'

const { bays, extras, world }=presentStock(buildFloor())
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

test('tight shortcut views clear the corner of the opposite fixture at widescreen',()=>{
  // For a 75° vertical field at 16:9, each metre forward exposes 1.36 m
  // to either side. Project each neighbouring footprint into the view.
  for(const id of ['03','14','19']){
    const b=bays.find(b=>b.id===id),{x,y,z}=viewPoint(b)
    const c=Math.round(Math.cos(b.ry)),s=Math.round(Math.sin(b.ry))
    for(const p of world.solids){
      if(p.area===b.title||p.minY>=y+2||p.maxY<=y+.5)continue
      const u=[],v=[]
      for(const X of [p.minX-x,p.maxX-x])for(const Z of [p.minZ-z,p.maxZ-z]){
        u.push(X*c-Z*s)
        v.push(-X*s-Z*c)
      }
      if(Math.min(...v)>2||Math.max(...v)<=0)continue
      const half=Math.min(2,Math.max(...v))*Math.tan(75*Math.PI/360)*16/9
      assert.ok(Math.min(...u)>=half||Math.max(...u)<=-half,b.title+' faces '+p.area)
    }
  }
})

test('each pilot item has its exact name and department in the close-up view',()=>{
  for(const {key,label,pose} of items){
    const b=bays.find(b=>b.id===key)
    for(const text of [label,key+'   '+b.title.toUpperCase()]){
      const ticket=b.prims.find(p=>p.kind==='label'&&p.text===text)
      assert.ok(ticket,text)
      const d=pose.x-b.x-ticket.z
      const pitch=Math.atan2(ticket.y+ticket.h/2-PLAYER.eyeHeight,d)
      assert.ok(Math.abs(pitch-pose.pitch)<.6,text+' vertical')
      assert.ok(Math.abs(b.z-ticket.x-pose.z)+ticket.w/2<d,text+' horizontal')
    }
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
